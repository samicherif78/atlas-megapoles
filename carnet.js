// Carnet : captures d'écran, frise de photos à glisser, commentaires et diaporama. Tout reste sur cet ordinateur.
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let photos = [], choix = null, base = null, flux = null, video = null, outils = {};
const ouvre = () => base ??= new Promise((ok, ko) => { const r = indexedDB.open('atlas-carnet', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error) });
const ecrit = async f => { try { const b = await ouvre(), t = b.transaction('photos', 'readwrite'); f(t.objectStore('photos')); await new Promise((ok, ko) => { t.oncomplete = ok; t.onerror = t.onabort = () => ko(t.error) }) } catch (e) { console.warn('Carnet non enregistré', e); return false } return true };
const range = () => { photos.forEach((p, i) => p.ordre = i); return ecrit(s => photos.forEach(({ url, ...p }) => s.put(p))) };
let tt = 0; function dit(m, bouton, action) { const t = $('toast'); t.innerHTML = `<span>${esc(m)}</span>${bouton ? `<button>${esc(bouton)}</button>` : ''}`; t.hidden = false; if (bouton) t.querySelector('button').onclick = () => { t.hidden = true; action() }; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 6500) }
const compteur = () => { $('nbp').textContent = photos.length || ''; $('nbp').hidden = !photos.length };

async function ajoute(blob, m) {
  const i = await createImageBitmap(blob), k = Math.min(1, 1920 / i.width), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
  const img = await new Promise(r => c.toBlob(r, 'image/jpeg', .88)), p = { id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), img, t: m.t || '', date: m.date || '', note: '', src: m.src || '' };
  p.url = URL.createObjectURL(img); photos.push(p); choix = p.id; compteur(); const garde = await range(); if (!$('carnet').hidden) dessine();
  dit(garde ? `Photo ajoutée au carnet : ${p.t || 'sans titre'}` : 'Photo ajoutée, mais elle disparaîtra à la fermeture de la page', $('carnet').hidden ? 'Commenter' : '', () => { location.hash = 'carnet' });
}
// les pages qui montrent YouTube ou Street View ne peuvent être photographiées qu'avec le partage d'onglet du navigateur
async function onglet(zone) {
  if (!navigator.mediaDevices?.getDisplayMedia) throw Error('indisponible');
  if (!flux?.active) { flux = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'browser' }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include' }); video = document.createElement('video'); video.muted = true; video.srcObject = flux; await video.play() }
  $('toast').hidden = true; await new Promise(r => setTimeout(r, 700));
  const b = zone.getBoundingClientRect(), k = video.videoWidth / innerWidth, x = Math.max(0, b.left), y = Math.max(0, b.top), w = Math.min(innerWidth, b.right) - x, h = Math.min(innerHeight, b.bottom) - y, c = document.createElement('canvas'); c.width = w * k; c.height = h * k; c.getContext('2d').drawImage(video, x * k, y * k, w * k, h * k, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
async function capture() {
  const m = outils.contexte(); $('capt').disabled = true;
  try { await ajoute(m.canvas ? await Promise.resolve(m.canvas()).then(c => new Promise(r => c.toBlob(r, 'image/png'))) : await onglet(m.zone), m) }
  catch (e) { console.warn('Capture', e.name, e.message); dit(e.name == 'NotAllowedError' && navigator.mediaDevices?.getDisplayMedia ? 'Pour photographier cette page, autorisez le partage de cet onglet. Sinon, faites une capture d’écran et collez-la ici avec Ctrl + V' : 'Faites une capture d’écran avec le clavier, puis collez-la ici avec Ctrl + V') }
  $('capt').disabled = false;
}
/* ---------- page ---------- */
function dessine() {
  const v = !photos.length; $('cvide').hidden = !v; $('cplein').hidden = v; for (const b of ['cdiapo', 'cexport', 'cdate2']) $(b).hidden = v; compteur(); if (v) return;
  if (!photos.some(p => p.id == choix)) choix = photos[0].id;
  $('cfrise').innerHTML = photos.map((p, i) => `<li data-id="${p.id}"><button aria-pressed="${p.id == choix}" aria-label="Photo ${i + 1}, ${esc(p.t || 'sans titre')}, ${esc(p.date || 'sans date')}. Flèches gauche et droite pour la déplacer."><img src="${p.url}" alt="" draggable="false"><i></i><b>${esc(p.date || 'Sans date')}</b><span>${esc(p.t)}</span></button></li>`).join('');
  const p = photos.find(p => p.id == choix); $('cimg').src = p.url; $('cimg').alt = p.t; $('ct').value = p.t; $('cd').value = p.date; $('cn').value = p.note;
}
let te = 0; function saisie() { const p = photos.find(p => p.id == choix); if (!p) return; p.t = $('ct').value; p.date = $('cd').value; p.note = $('cn').value; const l = [...$('cfrise').children].find(l => l.dataset.id == choix); if (l) { l.querySelector('b').textContent = p.date || 'Sans date'; l.querySelector('span').textContent = p.t } clearTimeout(te); te = setTimeout(range, 400) }
function deplace(id, j) { const i = photos.findIndex(p => p.id == id), [p] = photos.splice(i, 1); photos.splice(Math.max(0, Math.min(photos.length, j)), 0, p); choix = id; range(); dessine() }
function glisse() {
  const f = $('cfrise'); let d = null;
  f.onpointerdown = e => { const l = e.target.closest('li'); if (!l || e.button) return; d = { l, x: e.clientX, s: f.scrollLeft, id: l.dataset.id, on: 0 } };
  f.onpointermove = e => { if (!d) return; const dx = e.clientX - d.x + f.scrollLeft - d.s; if (!d.on) { if (Math.abs(e.clientX - d.x) < 7) return; d.on = 1; f.setPointerCapture(e.pointerId); d.l.classList.add('glisse'); d.pas = d.l.offsetWidth + 14; d.i = [...f.children].indexOf(d.l) }
    const b = f.getBoundingClientRect(); if (e.clientX > b.right - 60) f.scrollLeft += 12; if (e.clientX < b.left + 60) f.scrollLeft -= 12;
    d.l.style.transform = `translateX(${dx / ZOOM}px)`; d.j = Math.max(0, Math.min(photos.length - 1, d.i + Math.round(dx / d.pas)));
    [...f.children].forEach((l, k) => { if (l != d.l) l.style.transform = k > d.i && k <= d.j ? `translateX(${-d.pas}px)` : k < d.i && k >= d.j ? `translateX(${d.pas}px)` : '' }) };
  const fin = e => { if (!d) return; const q = d; d = null; if (q.on) { const s = f.scrollLeft; deplace(q.id, q.j); f.scrollLeft = s } else if (e.type == 'pointerup') { choix = q.id; const s = f.scrollLeft; dessine(); f.scrollLeft = s } };
  f.onpointerup = fin; f.onpointercancel = fin;
  f.onkeydown = e => { const l = e.target.closest('li'), k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!l) return; if (k) { deplace(l.dataset.id, photos.findIndex(p => p.id == l.dataset.id) + k); e.preventDefault() } else if (e.key == 'Enter' || e.key == ' ') { choix = l.dataset.id; dessine(); e.preventDefault() } else return; [...f.children].find(x => x.dataset.id == choix)?.firstChild.focus() };
}
/* ---------- diaporama ---------- */
let di = 0; const an = p => +(p.date.match(/\d{4}/)?.[0] || 9999);
function montre() { const p = photos[di]; $('dimg').src = p.url; $('dimg').alt = p.t; $('ddate').textContent = p.date; $('dtit').textContent = p.t; $('dnote').textContent = p.note; $('dpts').innerHTML = photos.map((q, i) => `<button data-i="${i}" aria-label="Photo ${i + 1}" ${i == di ? 'aria-current="true"' : ''}><i></i><span>${esc(q.date.slice(0, 18))}</span></button>`).join(''); $('dprec').disabled = !di; $('dsuiv').disabled = di == photos.length - 1; $('dpts').children[di].scrollIntoView({ block: 'nearest', inline: 'center' }) }
const pas = k => { di = Math.max(0, Math.min(photos.length - 1, di + k)); montre() };
function lance() { di = Math.max(0, photos.findIndex(p => p.id == choix)); $('diapo').showModal(); montre(); $('dsuiv').focus(); $('diapo').requestFullscreen?.().catch(() => { }) }
function ferme() { if (document.fullscreenElement == $('diapo')) document.exitFullscreen(); $('diapo').close() }
async function exporte() {
  const l = await Promise.all(photos.map(async p => ({ t: p.t, d: p.date, n: p.note, i: await new Promise(r => { const f = new FileReader; f.onload = () => r(f.result); f.readAsDataURL(p.img) }) })));
  const h = `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Diaporama</title><style>body{margin:0;background:#101d38;color:#fff;font:500 20px/1.45 system-ui,sans-serif}section{min-height:100vh;box-sizing:border-box;padding:3vmin;display:grid;grid-template-columns:2.4fr 1fr;gap:3vmin;align-items:center;break-after:page}img{width:100%;max-height:90vh;object-fit:contain}b{display:block;font-size:2em;line-height:1.1;color:#ffd23f}h2{margin:.4em 0}p{white-space:pre-wrap}@media(max-width:800px){section{grid-template-columns:1fr}}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style>${l.map(p => `<section><img src="${p.i}" alt="${esc(p.t)}"><div><b>${esc(p.d)}</b><h2>${esc(p.t)}</h2><p>${esc(p.n)}</p></div></section>`).join('')}</html>`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([h], { type: 'text/html' })); a.download = 'diaporama-megapoles.html'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
}
export async function carnet(o) {
  outils = o; $('capt').onclick = capture; glisse(); for (const i of ['ct', 'cd', 'cn']) $(i).oninput = saisie;
  const fichiers = async l => { for (const f of l) if (f.type.startsWith('image/')) await ajoute(f, { t: f.name.replace(/\.\w+$/, '').replace(/^image$/, 'Capture'), date: '' }) };
  for (const i of document.querySelectorAll('.cimport input')) i.onchange = () => { fichiers([...i.files]).then(() => i.value = '') };
  addEventListener('paste', e => { const l = [...e.clipboardData?.files || []]; if (l.some(f => f.type.startsWith('image/'))) { e.preventDefault(); const m = o.contexte(); fichiers(l.map(f => new File([f], m.t || 'Capture', { type: f.type }))) } });
  $('carnet').ondragover = e => e.preventDefault(); $('carnet').ondrop = e => { e.preventDefault(); fichiers([...e.dataTransfer.files]) };
  $('cdate2').onclick = () => { photos = photos.map((p, i) => [p, i]).sort((a, b) => an(a[0]) - an(b[0]) || a[1] - b[1]).map(x => x[0]); range(); dessine() };
  $('csup').onclick = () => { const i = photos.findIndex(p => p.id == choix), [p] = photos.splice(i, 1); choix = photos[Math.min(i, photos.length - 1)]?.id; ecrit(s => s.delete(p.id)); range(); dessine(); dit('Photo supprimée', 'Annuler', () => { photos.splice(i, 0, p); choix = p.id; range(); dessine() }) };
  $('cdiapo').onclick = lance; $('cexport').onclick = exporte; $('dprec').onclick = () => pas(-1); $('dsuiv').onclick = () => pas(1); $('dfin').onclick = ferme; $('dpts').onclick = e => { const b = e.target.closest('button'); if (b) { di = +b.dataset.i; montre() } };
  $('diapo').onkeydown = e => { const k = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (k) { pas(k); e.preventDefault() } };
  try { const b = await ouvre(); photos = await new Promise((ok, ko) => { const r = b.transaction('photos').objectStore('photos').getAll(); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error) }); photos.sort((a, b) => a.ordre - b.ordre).forEach(p => p.url = URL.createObjectURL(p.img)) } catch (e) { console.warn(e) }
  compteur(); if (!$('carnet').hidden) dessine();
}
export { dessine as pageCarnet };
