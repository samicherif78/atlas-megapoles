import { Carte, EPOQUES, USAGES, INDIC, teinteInd } from './carte.js';
import { TERRES, P } from './monde.js';
import { SAISONS, lireBati, autour, journee, soleilDir, auSoleil } from './soleil.js';
import { carnet, pageCarnet } from './carnet.js';
const $ = i => document.getElementById(i), FR = new Intl.NumberFormat('fr-FR'), nb = x => FR.format(Math.round(x));
const INTEGRE = /github\.io$|^localhost$|^127\./.test(location.hostname);   // sur claude.ai, vidéos et rues s'ouvrent dans un onglet
const REDUIT = matchMedia('(prefers-reduced-motion:reduce)').matches;
const presse = (el, f) => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !!f(b.dataset)));
let tours = null; const compte = (c, a, k) => tours ? tours[c].filter(t => t[0] <= a && (!k || t[1] == k)).length : 0;
const chargeTours = fetch('data/tours.json').then(r => r.json()).then(d => tours = d);

/* ---------- accueil ---------- */
{ const f = $('face'), m = () => $('faces').style.setProperty('--f', `calc(14px + (100% - 28px) * ${f.value / 100})`); f.oninput = m; m() }

/* ---------- le monde dans une tour ---------- */
const MONDE = {
  lo: { nom: 'Londres', xy: [-.1, 51.5], q: 'The Shard, 310 m, terminée en 2012 au bord de la Tamise. À votre avis, d’où viennent l’argent, l’architecte et l’hôtel ?', l: [
    ['Argent', '#ffc21a', 'Qatar', [51.5, 25.3], 'L’État du Qatar possède 95 % de la tour.', '#08205a'], ['Idées', '#5ec8ff', 'Italie', [8.9, 44.4], 'L’architecte, Renzo Piano, est italien.', '#08205a'], ['Entreprises', '#ff7a5c', 'Hong Kong', [114.2, 22.3], 'L’hôtel des étages 34 à 52 est une enseigne de Hong Kong, Shangri-La.', '#08205a']] },
  ny: { nom: 'New York', xy: [-74, 40.7], q: 'One57, 306 m, terminée en 2014 au sud de Central Park. Qui l’a payée ? Qui l’a dessinée ? Qui y achète un appartement ?', l: [
    ['Argent', '#ffc21a', 'Abou Dhabi', [54.4, 24.5], 'Des fonds d’Abou Dhabi ont apporté 650 millions de dollars. Le promoteur new-yorkais, 50 millions.', '#08205a'], ['Idées', '#5ec8ff', 'France', [2.3, 48.8], 'L’architecte, Christian de Portzamparc, est français.', '#08205a'], ['Personnes', '#ff7a5c', 'Chine', [116.4, 39.9], 'Fin 2013, plus de la moitié des acheteurs étaient étrangers. 15 % venaient de Chine.', '#08205a']] } };
let mt = 'lo'; const mvu = { lo: new Set(), ny: new Set() };
function monde() {
  const m = MONDE[mt], [x, y] = P(...m.xy); presse($('mtour'), d => d.t == mt); $('mq').textContent = m.q;
  $('mliens').innerHTML = m.l.map((l, i) => `<button data-i="${i}" class="${mvu[mt].has(i) ? 'vu' : ''}" style="--c:${l[1]};--e:${l[5]}"><b>${l[0]}${mvu[mt].has(i) ? ' : ' + l[2] : ''}</b><span>${l[4]}</span></button>`).join('');
  $('mond').innerHTML = `<path d="${TERRES}" fill="#5f8bd6"/>` + m.l.map((l, i) => { if (!mvu[mt].has(i)) return ''; const [a, b] = P(...l[3]), h = Math.hypot(a - x, b - y) * .32 + 14;
    return `<path class="arc" pathLength="1" stroke="${l[1]}" d="M${a} ${b}Q${(a + x) / 2} ${Math.min(b, y) - h} ${x} ${y}"/><circle cx="${a}" cy="${b}" r="7" fill="${l[1]}"/><text x="${a}" y="${b + 24}" text-anchor="middle">${l[2]}</text>` }).join('') + `<circle cx="${x}" cy="${y}" r="9" fill="#fff"/><text x="${x - 14}" y="${y - 12}" text-anchor="end" style="font-size:18px">${m.nom}</text>`;
}
$('mtour').onclick = e => { const t = e.target.dataset.t; if (t) { mt = t; monde() } };
$('mliens').onclick = e => { const b = e.target.closest('button'); if (b) { const i = +b.dataset.i; mvu[mt].has(i) ? mvu[mt].delete(i) : mvu[mt].add(i); monde() } };
$('mdefb').onclick = () => { $('mdef').hidden = false; $('mdefb').hidden = true }; monde();

/* ---------- observer ---------- */
const yt = (i, si) => ({ src: `https://www.youtube.com/embed/${i}?si=${si}`, lien: `https://www.youtube.com/watch?v=${i}`, i });
const DOCS = [
  { b: 'Londres', n: 'La nouvelle folie londonienne', ...yt('I-PAcLQEoDk', 'uTcLebnuAP1JdEHW'), t: 'Un reportage de France Télévisions au milieu des chantiers de Londres.', q: ['Que construit-on\u00a0? Où\u00a0?', 'Qui parle dans le reportage\u00a0? Qui ne parle pas\u00a0?', 'Quels mots montrent une course à la hauteur\u00a0?'], s: 'Gratte-ciel : la nouvelle folie londonienne, chaîne France TV Londres.' },
  { b: 'New York', n: 'Quand les gratte-ciel des millionnaires se fissurent', ...yt('gt34UIMoxTQ', 'uDjRVkK67HCnQMwg'), t: 'Un reportage de franceinfo sur les tours très fines de Manhattan.', q: ['À quoi ressemblent ces tours\u00a0? À quoi servent-elles\u00a0?', 'Qui y habite\u00a0?', 'Quels problèmes apparaissent\u00a0?'], s: 'Quand les grattes-ciels des millionnaires se fissurent, chaîne franceinfo.' }];
let doc = 0;
function observer() {
  const d = DOCS[doc]; $('ovue').innerHTML = DOCS.map((d, i) => `<button data-i="${i}" aria-pressed="${i == doc}">${d.b}</button>`).join('');
  $('ocadre').innerHTML = INTEGRE ? `<iframe title="${d.n}" src="${d.src}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>` : `<a href="${d.lien}" target="_blank" rel="noopener" style="background-image:linear-gradient(#0006,#0006),url(img/${doc ? 'nuit' : 'londres'}.jpg)"><span>Lancer la vidéo</span></a>`;
  $('onom').textContent = d.n; $('otxt').textContent = d.t; $('oq').innerHTML = d.q.map(q => `<li>${q}</li>`).join(''); $('osrc').innerHTML = `${d.s} <a href="${d.lien}" target="_blank" rel="noopener">Ouvrir dans un onglet</a>`;
}
$('ovue').onclick = e => { const b = e.target.closest('button'); if (b) { doc = +b.dataset.i; observer() } };

/* ---------- carte 3D ---------- */
const VUES = { ny: { x: -500, z: -250, d: 6100, a: -128, i: 62 }, lo: { x: 900, z: -100, d: 6300, a: 14, i: 60 }, 'lo,ny': { x: -900, z: -1450, d: 8000, a: 0, i: 50 } };
const RECITS = {
  carte: [
    { v: 'ny', de: 1900, a: 1931, m: 0, n: 1, vue: { x: -900, z: 1500, d: 6600, a: -118, i: 64 }, t: 'New York ouvre la course', p: 'Dès 1900, Manhattan manque de place. Le terrain est cher : on construit vers le haut. En 1931, l’Empire State Building atteint 381 m.', q: 'Où les tours se regroupent-elles ?' },
    { v: 'lo', de: 1960, a: 1999, m: 0, n: 1, vue: { x: 1700, z: 0, d: 5600, a: 30, i: 62 }, t: 'Londres hésite, puis bâtit sur ses docks', p: 'La vue sur la cathédrale Saint-Paul est protégée : les tours restent rares. En 1991, One Canada Square s’élève à Canary Wharf, sur d’anciens docks du port.', q: 'Pourquoi construire ici, et pas dans le centre historique ?' },
    { v: 'lo,ny', de: 2000, a: 2026, m: 0, n: 1, vue: VUES['lo,ny'], t: 'Depuis 2000, tout s’accélère', p: () => `Londres passe de ${compte('lo', 2000)} à ${compte('lo', 2026)} tours d’au moins 100 m. New York en ajoute ${compte('ny', 2026) - compte('ny', 2000)}, dont les plus fines du monde.`, q: 'Dans quelle ville le changement est-il le plus brutal ?' },
    { v: 'lo,ny', de: 2026, a: 2026, m: 1, n: 0, vue: VUES['lo,ny'], t: 'Des bureaux ou des logements ?', p: 'Jusqu’aux années 1970, on construit surtout des bureaux. Depuis 2010, huit nouvelles tours sur dix sont des logements, à New York comme à Londres.', q: 'Pour qui sont ces appartements ? Formulez une hypothèse.' },
    { v: 'lo', de: 2026, a: 2026, m: 0, n: 1, pj: 1, vue: { x: -150, z: 0, d: 5000, a: -76, i: 62 }, t: 'Londres demain', p: () => `En blanc, ${carte.pj.lo.length} tours en projet. À la City, One London doit atteindre 294 m vers 2030. D’autres sont prévues à Canary Wharf, à Vauxhall et au sud de la Tamise.`, q: 'Où les projets se concentrent-ils ? Près de quels quartiers pauvres ?' },
    { v: 'ny', de: 2026, a: 2026, m: 0, n: 1, pj: 1, vue: { x: -300, z: -900, d: 5000, a: -140, i: 62 }, t: 'New York demain', p: () => `En blanc, ${carte.pj.ny.length} tours en projet d’environ 200 m et plus. Au 175 Park Avenue, l’une d’elles doit atteindre 482 m vers 2032.`, q: 'Qui décide de construire ? Pour qui ?' }],
  relief: [
    { v: 'ny', k: 'l', vue: { x: -300, z: -300, d: 7600, a: -132, i: 56 }, t: 'Le loyer soulève la ville', p: 'Chaque bloc est un quartier. Plus il est haut, plus le loyer est cher. Les tours blanches sont posées dessus.', q: 'Où les loyers montent-ils le plus entre 2010 et 2024 ?' },
    { v: 'ny', k: 'm', vue: { x: 900, z: -200, d: 7600, a: -38, i: 54 }, t: 'Où vivent les plus modestes ?', p: 'Même ville, autre relief. Ici, un bloc élevé signale beaucoup d’habitants pauvres.', q: 'Les blocs hauts et les tours blanches se superposent-ils ?' },
    { v: 'lo', k: 'm', vue: { x: 1500, z: -100, d: 7200, a: 12, i: 54 }, t: 'À Londres, des tours au milieu des quartiers pauvres', p: 'À l’est, le quartier d’affaires de Canary Wharf est entouré par des quartiers parmi les plus pauvres de la ville.', q: 'Pourquoi ces habitants ne profitent-ils pas des tours voisines ?' },
    { v: 'lo', k: 'r', vue: { x: 0, z: 0, d: 7800, a: 0, i: 50 }, t: 'Le revenu dessine une autre skyline', p: 'Les blocs les plus hauts sont les quartiers où les ménages gagnent le plus.', q: 'Quels quartiers restent en bas ?' }],
  lumiere: [
    { v: 'ny', pt: 'cherry', ans: [2007, 2026], sai: 'hiver', cap: 170, pit: 26, t: 'Cherry Street, New York', p: 'Au nord de cette rue, des logements sociaux. En 2019, une tour d’environ 250 m s’achève juste au sud. Placez-vous sur le trottoir et suivez le soleil.', q: 'Qui profite de la vue ? Qui perd le soleil ?' },
    { v: 'lo', pt: 'wandsworthrd', ans: [2008, 2026], sai: 'equinoxe', cap: 235, pit: 20, t: 'Vauxhall, Londres', p: 'Un ancien quartier d’entrepôts et de marchés, au bord de la Tamise. Des tours de logements y poussent depuis 2014.', q: 'À quel moment de la journée la rue passe-t-elle à l’ombre ?' },
    { v: 'lo', pt: 'marshwall', ans: [2008, 2026], sai: 'equinoxe', cap: 250, pit: 20, t: 'Marsh Wall, près de Canary Wharf', p: 'À deux pas du quartier d’affaires, une rue bordée d’arbres est devenue un couloir de tours.', q: 'Changez de saison : quand la rue est-elle la plus sombre ?' }] };
let pj3 = false, carte = null, mode = 'carte', chap = 0, ville = 'ny', an = 1900, fin = 1900, joue = false, usage = 0, nuit = 1, ik = 'l', rang = 0, heure = 12, sai = 'equinoxe', sol = 0, jeton = 0, touche = 0;
const NOMS = { ny: 'New York', lo: 'Londres' }, LIEUX = { ny: [{ n: 'Queensbridge', x: 2790, z: -1000 }, { n: 'Williamsburg', x: 1400, z: 3000 }, { n: 'Central Park', x: 700, z: -3700, h: 20 }], lo: [{ n: 'Poplar', x: 3500, z: -830 }, { n: 'Canary Wharf', x: 3380, z: 620 }, { n: 'Elephant and Castle', x: -2180, z: 1170 }, { n: 'La City', x: -1050, z: -1200, h: 330 }] };
async function ouvreCarte() {
  if (!carte) { carte = new Carte($('scene'), $('noms')); carte.tour = tic; carte.touche = () => { touche = 1 };
    carte.exclu = (X, Y, L) => [...document.querySelectorAll('#recit,#bas,#cle,#vt span')].some(e => { const r = e.getBoundingClientRect(), s = $('scene').getBoundingClientRect(); return X + L / 2 > r.left - s.left && X - L / 2 < r.right - s.left && Y + 4 > r.top - s.top && Y - 36 < r.bottom - s.top }) }
}
const POIDS = { ny: 1.93e6, lo: 1.72e6 };
async function assure(l, zones) {
  const manque = l.filter(c => !carte.villes[c]); if (manque.length) { let lu = 0; const tot = manque.reduce((s, c) => s + POIDS[c], 0); $('charge').hidden = false;
    await Promise.all(manque.map(c => carte.ville(c, n => { lu += n; $('pr').value = lu / tot }))); for (const c of manque) { carte.villes[c].u.uAn.value = carte.an; carte.repere(c, LIEUX[c]) } }
  if (zones) await Promise.all(l.map(c => carte.zones(c))); $('charge').hidden = true;
}
async function chapitre(i, vol = 1) {
  const R = RECITS[mode], r = R[chap = i]; arret(); await chargeTours; ville = r.v; const m0 = mode;
  $('chap').innerHTML = R.map((x, j) => `<button data-i="${j}" aria-label="Étape ${j + 1} : ${x.t}" ${j == i ? 'aria-current="step"' : ''}></button>`).join('');
  
  if (mode != 'lumiere') carte.pied(null); try { await assure(ville.split(','), mode == 'relief') } catch (e) { $('charge').hidden = false; $('charge').innerHTML = '<p>La maquette ne s’est pas chargée</p><button class="go" onclick="location.reload()">Réessayer</button>'; console.error(e); return }
  if (m0 != mode || chap != i) return;
  $('rt').textContent = r.t; $('rp').textContent = typeof r.p == 'function' ? r.p() : r.p; $('rq').textContent = r.q; carte.projets(pj3 = !!r.pj && mode == 'carte');
  if (mode == 'carte') { usage = r.m; nuit = r.n; carte.indic(null); carte.soleil(15); annee(r.de); fin = r.a; if (r.a > r.de) lance() }
  if (mode == 'relief') { ik = r.k; rang = 0; nuit = 0; annee(2026); carte.soleil(14.5); carte.indic(ik, 0); setTimeout(() => mode == 'relief' && chap == i && lance(), 1500) }
  if (mode == 'lumiere') { await descend(r); return }
  carte.affiche(ville.split(',')); carte.couleur(usage); carte.lumiere(nuit); carte.muet = mode == 'relief'; carte.va(cadre(r.vue), vol ? 2200 : 1); boutons();
}
const cadre = v => innerWidth < 900 ? { ...v, d: v.d * 1.35 } : v;
function boutons() {
  const M = m => mode == m; $('frise').hidden = !M('carte'); $('dates').hidden = !M('relief'); $('soleil').hidden = !M('lumiere'); for (const b of ['oniv', 'osais', 'ovraie']) $(b).hidden = !M('lumiere'); $('oville').hidden = M('lumiere'); presse($('oniv'), d => d.k == sol); presse($('osais'), d => d.s == sai); document.body.classList.toggle('lum', M('lumiere')); $('oind').hidden = !M('relief'); $('ocoul').hidden = !M('carte') || pj3; $('ojour').hidden = !M('carte'); $('oproj').hidden = !M('carte'); $('oproj').firstChild.setAttribute('aria-pressed', pj3);
  presse($('oville'), d => d.v == ville); presse($('oind'), d => d.k == ik); presse($('ocoul'), d => d.m == usage); presse($('ojour'), d => d.n == nuit);
  $('oville').querySelector('[data-v="lo,ny"]').hidden = M('relief'); $('cle').hidden = M('lumiere'); for (const b of ['lire', 'dlire', 'slire']) { $(b).classList.toggle('joue', joue); $(b).setAttribute('aria-label', joue ? 'Pause' : 'Lecture') }
  if (M('carte')) $('cle').innerHTML = usage ? `<b>À quoi servent les tours ?</b>${[1, 2, 3].map(k => `<div><i style="background:${USAGES[k][1]}"></i>${USAGES[k][0]}</div>`).join('')}<div><i style="background:#7d8bb0"></i>Autre ou non renseigné</div>` : `<b>Tours d’au moins 100 m</b>${EPOQUES.map(e => `<div><i style="background:${e[1]}"></i>${e[2]}</div>`).join('')}<small>En ${nuit ? 'sombre' : 'blanc'} : le reste de la ville.</small>`; if (M('carte') && pj3) $('cle').innerHTML = `<b>Tours en projet</b><div><i style="background:${nuit ? '#fff' : '#1f5bff'}"></i>Chantier commencé</div><div><i style="background:${nuit ? '#ffffff55' : '#1f5bff66'};outline:1px solid #fff"></i>Autorisée ou annoncée</div><small>${nuit ? 'En bleu' : 'En blanc'} : la ville de 2026. Emplacements approchés, formes simplifiées.</small>`;
  if (M('relief')) { const d = INDIC[ik], b = o => typeof o == 'object' ? o[ville] : o, u = ' ' + d.unite[ville];
    $('cle').innerHTML = `<b>${{ l: 'Loyer mensuel', m: ville == 'ny' ? 'Habitants sous le seuil de pauvreté' : 'Habitants aidés car à faibles revenus', r: ville == 'ny' ? 'Revenu annuel médian par ménage' : 'Revenu annuel net moyen par ménage' }[ik]}</b><div class="ramp" style="background:linear-gradient(90deg,${d.pal})"></div><div class="bouts"><span>${nb(b(d.min))}${u}</span><span>${nb(b(d.max))}${u} et plus</span></div><small>${{ l: ville == 'ny' ? 'Loyer médian, charges comprises. La statistique s’arrête à 2 000 $ en 2010 et à 3 500 $ ensuite.' : 'Loyer privé moyen, connu seulement par arrondissement. Pas de donnée pour la City.', m: 'La hauteur suit la valeur. En gris : pas de donnée.', r: 'La hauteur suit la valeur. En gris : pas de donnée.' }[ik]}</small>`; dates() }
  requestAnimationFrame(() => $('carte').style.setProperty('--basse', $('bas').offsetHeight + 26 + 'px')); titres(); courbes();
}
function titres() { const l = ville.split(','); if (mode == 'lumiere') return etat(1); $('vt').innerHTML = l.map(c => `<b>${NOMS[c]}${mode == 'carte' ? `<span>${nb(compte(c, an))} tours d’au moins 100 m${pj3 ? `<br>${carte.pj[c].length} en projet sur la carte` : ''}</span>` : ''}</b>`).join('') }
let anT = 0; function annee(a) { an = a; carte?.annee(a); $('ys').value = a; const e = Math.floor(a + .001); if (e != anT) { anT = e; $('an').textContent = e; titres() } marque() }
function arret() { joue = false; for (const b of ['lire', 'dlire', 'slire']) $(b).classList.remove('joue') }
function lance() { if (joue) { arret(); boutons(); return }
  if (mode == 'carte') { if (an >= 2025.9) annee(fin = RECITS.carte[chap].de == 2026 ? 1900 : RECITS.carte[chap].de); fin = an < RECITS.carte[chap].a - .1 ? RECITS.carte[chap].a : 2026 } if (mode == 'relief' && rang >= nd() - 1.01) rang = 0; if (mode == 'lumiere' && heure > 19.9) heure = 5; joue = true; attente = 0; boutons() }
const nd = () => carte.villes[ville]?.z?.dates[ik].length || 3; let attente = 0;
function tic(dt) { if (!joue) return; dt /= 1000;
  if (mode == 'carte') { const v = an < 1950 ? 5.2 : an < 2000 ? 4.2 : 2.5; annee(Math.min(fin, an + dt * v)); if (an >= fin) { arret(); boutons() } }
  if (mode == 'relief') { const e = Math.round(rang); if (Math.abs(rang - e) < .001 && attente < 1.1) { attente += dt; return } const x = Math.min(nd() - 1, rang + dt * .55); if (Math.floor(x) > Math.floor(rang + 1e-6)) { rang = Math.floor(x); attente = 0 } else rang = x; carte.indic(ik, rang); dates(); if (rang >= nd() - 1) { arret(); boutons() } }
  if (mode == 'lumiere') { soleil(Math.min(20, heure + dt * .85)); if (heure >= 20) { arret(); boutons() } } }
function dates() { const V = carte?.villes[ville]; if (!V?.z) return; const D = V.z.dates[ik], r = Math.round(rang), med = i => { const l = V.z.zones.map(z => z[ik][i]).filter(x => x != null).sort((a, b) => a - b); return l[l.length >> 1] };
  const h = D.map((a, i) => `<button data-i="${i}" aria-pressed="${i == r}">${a}</button>`).join(''); if ($('dl').innerHTML != h) $('dl').innerHTML = h; const u = ' ' + INDIC[ik].unite[ville];
  $('dtx').textContent = `La moitié des quartiers affichés dépasse ${nb(med(r))}${u}${r ? `, contre ${nb(med(0))}${u} en ${D[0]}` : ''}.${ik == 'm' ? '' : ' Prix de chaque époque, sans corriger l’inflation.'}` }
function soleil(h) { heure = h; $('hs').value = h; const H = Math.floor(h), m = Math.floor((h - H) * 4) * 15; $('hv').textContent = `${H} h ${String(m).padStart(2, '0')}`; carte?.soleil(h, SAISONS[sai][1]); if (mode == 'lumiere') etat() }
/* lumière au pied des tours : la même rue à deux dates */
let RUES = null, ici = null, etatT = ''; const rues = fetch('data/rues.json').then(r => r.json()).then(d => RUES = d), GEO = { ny: [40.7465, -73.9785, 110950], lo: [51.504, -.068, 111250] };
const place = (c, la, lo) => ({ x: (lo - GEO[c][1]) * 111320 * Math.cos(GEO[c][0] * Math.PI / 180), z: -(la - GEO[c][0]) * GEO[c][2] }), pause = ms => new Promise(r => setTimeout(r, ms));
async function descend(r) {
  const j = ++jeton; await rues; const V = carte.villes[r.v], q = RUES[r.pt].at(-1), { x, z } = place(r.v, q[3], q[4]); V.bati ??= lireBati(V.buf); ici = { c: r.v, x, z, l: autour(V.bati, x, z), ans: r.ans, pt: r.pt };
  nuit = 0; usage = 0; sai = r.sai; sol = 0; carte.indic(null); carte.ind = 0; carte.muet = true; carte.affiche([r.v]); carte.couleur(0); carte.lumiere(0); carte.nuit = 0; Object.assign(carte.vue, { x, z, d: 2900, a: -r.cap + 360, i: 52 }); carte.vol = null;
  carte.pied({ c: r.v, x, z, cap: r.cap, pit: r.pit, ans: r.ans }); barres(); soleil(12); boutons(); $('ovraie').href = '#rue-' + r.pt;
  await pause(2200); if (j != jeton || mode != 'lumiere') return; sol = 1; carte.niveau(1); boutons(); await pause(3000); if (j != jeton || mode != 'lumiere' || joue) return; heure = 7; lance() }
const duree = n => n ? `${Math.floor(n / 10)} h ${String(Math.round(n % 10 * 6)).padStart(2, '0')}` : '0 h';
function barres() { ici.ans.forEach((a, i) => { const l = journee(ici.c, ici.l, ici.x, 1.7, ici.z, a, SAISONS[sai][1]), T = ['#030f2e', '#4d78cc', '#ffd23f'], g = []; l.forEach((v, k) => { if (!k || v != l[k - 1]) g.push(`${T[v]} ${k / 1.6}%`); if (k == l.length - 1 || v != l[k + 1]) g.push(`${T[v]} ${(k + 1) / 1.6}%`) });
  $(`j${i + 1}`).style.background = `linear-gradient(90deg,${g})`; $(`j${i + 1}a`).textContent = a; $(`j${i + 1}h`).textContent = duree(l.filter(v => v == 2).length) }) }
function etat(force) { if (!ici || mode != 'lumiere') return; const d = soleilDir(ici.c, heure, SAISONS[sai][1]), n = d[1] < .03, e = ici.ans.map(a => n ? 'Soleil sous l’horizon' : auSoleil(ici.l, ici.x, 1.7, ici.z, a, d) ? 'Rue au soleil' : 'Rue à l’ombre'), k = e + sai; if (k == etatT && !force) return; etatT = k; $('vt').innerHTML = ici.ans.map((a, i) => `<b>${a}<br><em class="${e[i].endsWith('soleil') ? 's' : ''}">${e[i]}</em></b>`).join('') }
$('oniv').onclick = e => { const k = e.target.dataset.k; if (k) { jeton++; sol = +k; carte.niveau(sol); boutons() } };
$('osais').onclick = e => { const k = e.target.dataset.s; if (k) { sai = k; barres(); soleil(heure); boutons() } };
/* courbes de la frise */
let cg = null; function courbes() { if (!tours || $('frise').hidden) return; const s = $('co'), w = s.clientWidth, h = s.clientHeight; if (!w) return; const X = a => 14 + (a - 1900) / 126 * (w - 28), Y = n => h - n / 900 * (h - 18), as = [...Array(127).keys()].map(i => 1900 + i);
  s.setAttribute('viewBox', `0 0 ${w} ${h}`); const aire = c => 'M' + X(1900) + ' ' + h + as.map(a => `L${X(a).toFixed(1)} ${Y(compte(c, a)).toFixed(1)}`).join('') + `L${X(2026)} ${h}Z`;
  s.innerHTML = `<clipPath id="cp"><rect id="cr" x="0" y="-20" height="${h + 40}" width="0"/></clipPath><g opacity=".24"><path d="${aire('ny')}" fill="#fff"/></g><g clip-path="url(#cp)"><path d="${aire('ny')}" fill="#9fc3ff"/><path d="${aire('lo')}" fill="#ff4d2e"/></g><line id="cl" y1="-6" y2="${h}" stroke="#fff" stroke-width="2"/><text x="${X(1966)}" y="${Y(compte('ny', 1966)) - 26}" text-anchor="end">New York</text><text x="${X(2014)}" y="${h - 22}" text-anchor="end" style="paint-order:stroke;stroke:#08205a;stroke-width:4px">Londres</text>${w > 600 ? [1916, 1931, 1973, 2001, 2012].map(a => `<text x="${X(a)}" y="${h - 4}" text-anchor="middle" style="font-size:13px;paint-order:stroke;stroke:#08205a;stroke-width:4px">${a}</text>`).join('') : ''}`; cg = X; marque() }
function marque() { if (!cg || !$('cr')) return; const x = cg(an); $('cr').setAttribute('width', x); $('cl').setAttribute('x1', x); $('cl').setAttribute('x2', x) }
const rcf = new ResizeObserver(courbes); rcf.observe($('frise'));
$('chap').onclick = e => { const b = e.target.closest('button'); if (b) chapitre(+b.dataset.i) };
$('rplie').onclick = () => { const p = $('recit').classList.toggle('plie'); $('rplie').textContent = p ? 'Afficher le texte' : 'Masquer le texte'; $('rplie').setAttribute('aria-expanded', !p) };
const sansProjets = () => { if (pj3) { carte.projets(pj3 = false); boutons() } }; $('ys').oninput = e => { arret(); sansProjets(); annee(+e.target.value); $('lire').classList.remove('joue') }; for (const b of ['lire', 'dlire', 'slire']) $(b).onclick = () => { if (mode == 'carte') sansProjets(); lance() };
$('hs').oninput = e => { arret(); soleil(+e.target.value); $('slire').classList.remove('joue') };
$('dl').onclick = e => { const b = e.target.closest('button'); if (b) { arret(); rang = +b.dataset.i; carte.indic(ik, rang); boutons() } };
$('oville').onclick = async e => { const v = e.target.dataset.v; if (!v) return; ville = v; rang = 0; await assure(v.split(','), mode == 'relief'); carte.affiche(v.split(',')); if (mode == 'relief') carte.indic(ik, 0); carte.va(cadre(VUES[v])); boutons() };
$('oind').onclick = e => { const k = e.target.dataset.k; if (k) { arret(); ik = k; rang = Math.min(Math.round(rang), nd() - 1); carte.indic(ik, rang); boutons() } };
$('ocoul').onclick = e => { const m = e.target.dataset.m; if (m) { usage = +m; carte.couleur(usage); boutons() } }; $('oproj').onclick = () => { pj3 = !pj3; if (pj3) { arret(); annee(2026) } carte.projets(pj3); boutons() }; $('ojour').onclick = e => { const n = e.target.dataset.n; if (n) { nuit = +n; carte.lumiere(nuit); boutons() } };

/* ---------- profils ---------- */
let prof = null, pa = 2026, pj = false, pt = 0;
const coul = a => EPOQUES.find(e => a <= e[0])[1];
async function profil() { $('pys').value = pa; prof ??= Promise.all(['ny', 'lo'].map(c => fetch(`data/profil_${c}.json`).then(r => r.json()))); prof = await prof; trace() }
function trace() {
  if (!Array.isArray(prof) || $('profil').hidden) return; const c = $('pc'), dpr = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; if (c.width != Math.round(W * dpr) || c.height != Math.round(H * dpr)) { c.width = W * dpr; c.height = H * dpr } const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const L = W < 700 ? 9000 : 11400, sx = W / L, dem = H / 2, sy = Math.min((dem - 34) / 560, sx * 3.4), fs = Math.max(13, Math.min(22, W / 85));
  [['New York', 'vue depuis l’ouest', prof[0], W * .5, -1], ['Londres', 'vue depuis le sud', prof[1], W * .5 - 900 * sx, 1]].forEach(([n, s, l, ox], j) => {
    const base = dem * (j + 1) - 24; g.fillStyle = j ? '#e3eefc' : '#fff'; g.fillRect(0, dem * j, W, dem); g.strokeStyle = '#08205a2b'; g.lineWidth = 1; g.font = `600 ${Math.max(13, fs * .72)}px Red Hat Text,sans-serif`; g.fillStyle = '#33508f'; g.textAlign = 'left';
    for (const h of [100, 200, 300, 400, 500]) { const y = base - h * sy; if (y < dem * j + 10) continue; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.fillText(h + ' m', 8, y - 4) }
    for (const pas of [0, 1]) for (const [a, b, h, z, y, e, k, p] of l) { const t = h >= 100 || z > 0; if (t != !!pas) continue; let q = y ? Math.min(1, Math.max(0, (pa - y) / 1.4 + 1)) : 1; if (e && pa > e + 1) q = 0; if (q <= 0) continue; const w = Math.max(1.5, (b - a) * sx), x = ox + a * sx, h1 = h * sy * q, h0 = z * sy * q; if (x > W || x + w < 0) continue;
      g.fillStyle = t && y ? coul(y) : '#a5a9b6'; if (p) { g.beginPath(); g.moveTo(x, base - h0); g.lineTo(x + w / 2, base - h1); g.lineTo(x + w, base - h0); g.fill() } else { g.fillRect(x, base - h1, w, h1 - h0); if (t && w > 3) { g.fillStyle = '#08205a30'; g.fillRect(x + w - 1, base - h1, 1, h1 - h0) } } }
    g.fillStyle = '#08205a'; g.fillRect(0, base, W, 3);
    const ex = W * (j ? .585 : .685), eh = 330 * sy, ew = eh * .19; g.fillStyle = '#08205a'; g.beginPath(); g.moveTo(ex, base - eh); g.quadraticCurveTo(ex + ew * .1, base - eh * .4, ex + ew, base); g.lineTo(ex + ew * .55, base); g.quadraticCurveTo(ex, base - eh * .2, ex - ew * .55, base); g.lineTo(ex - ew, base); g.quadraticCurveTo(ex - ew * .1, base - eh * .4, ex, base - eh); g.fill(); g.textAlign = 'center'; if (!j) { g.fillText('Tour Eiffel', ex, base - eh - 20); g.fillText('330 m', ex, base - eh - 5) }
    g.textAlign = 'left'; g.fillStyle = '#08205a'; g.font = `900 ${fs * 1.6}px "Red Hat Display",sans-serif`; g.fillText(n, 60, dem * j + fs * 2.1); const nw = g.measureText(n).width; g.font = `600 ${fs * .85}px Red Hat Text,sans-serif`; g.fillText(`${nb(compte(j ? 'lo' : 'ny', pa))} tours d’au moins 100 m, ${s}`, 72 + nw, dem * j + fs * 2);
  }); $('pan').textContent = Math.floor(pa + .001);
  const p = $('ptxt'), t = pa < 1932 ? 'New York s’élance dès les années 1900. Londres ne bouge pas.' : pa < 1973 ? 'Les gratte-ciel de New York se multiplient. À Londres, les premières tours de 100 m arrivent dans les années 1960.' : pa < 2002 ? 'Les tours jumelles dominent New York de 1973 à 2001. Londres bâtit Canary Wharf.' : 'Londres rattrape son retard en nombre, pas en hauteur. New York pousse des tours toujours plus fines.'; if (p.textContent != t) p.textContent = t;
}
const pas = t => { if (!pj) return; const dt = Math.min(80, t - pt); pt = t; pa = Math.min(2026, pa + dt / 1000 * (pa < 1950 ? 5 : pa < 2000 ? 4.5 : 3)); $('pys').value = pa; trace(); if (pa >= 2026) { pj = false; $('plire').classList.remove('joue') } else requestAnimationFrame(pas) };
$('plire').onclick = () => { pj = !pj; if (pj) { if (pa > 2025.9) pa = 1900; pt = performance.now(); requestAnimationFrame(pas) } $('plire').classList.toggle('joue', pj); $('plire').setAttribute('aria-label', pj ? 'Pause' : 'Lecture') }; $('plire').setAttribute('aria-label', 'Lecture');
$('pys').oninput = e => { pj = false; $('plire').classList.remove('joue'); pa = +e.target.value; trace() }; const rpc = new ResizeObserver(trace); rpc.observe($('pc')); document.fonts?.ready.then(trace);

/* ---------- dans la rue : avant, après ---------- */
const LIEUXR = [
  { k: 'marshwall', v: 'lo', b: 'Marsh Wall, Londres', cap: 270, pit: 14, t: 'Près de Canary Wharf. Qu’est-ce qui a disparu ? Qu’est-ce qui attire maintenant le regard ?' },
  { k: 'nineelms2', v: 'lo', b: 'Nine Elms, Londres', cap: 345, pit: 14, t: 'Un quartier d’entrepôts au bord de la Tamise. À qui s’adressent les nouvelles constructions ?' },
  { k: 'wandsworthrd', v: 'lo', b: 'Vauxhall, Londres', cap: 262, pit: 16, t: 'Un grand carrefour. Quels éléments permettent d’être sûr que c’est bien le même endroit ?' },
  { k: 'blackfriars', v: 'lo', b: 'Blackfriars, Londres', cap: 0, pit: 16, t: 'Au sud de la Tamise. Comparez la part du ciel dans les deux images.' },
  { k: 'kent2', v: 'ny', b: 'Williamsburg, New York', cap: 182, pit: 12, t: 'Le bâtiment de brique est toujours là. Son usage a-t-il changé ? Et ses voisins ?' },
  { k: 'cherry', v: 'ny', b: 'Cherry Street, New York', cap: 190, pit: 22, t: 'Que voyait-on depuis ce trottoir ? Que voit-on aujourd’hui ?' }];
let rl = 0, rd = 0, rcap = 0;
const svRue = (q, cap, pit) => ({ src: `https://www.google.com/maps/embed?pb=!4v1700000000000!6m8!1m7!1s${q[2]}!2m2!1d${q[3]}!2d${q[4]}!3f${cap}!4f${pit}!5f0.8`, lien: `https://www.google.com/maps/@?api=1&map_action=pano&pano=${q[2]}&heading=${cap}&pitch=${pit}&fov=90` });
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
async function rue() { await rues; const L = LIEUXR[rl], l = RUES[L.k], cap = (L.cap + rcap + 720) % 360, vus = l.map((q, i) => i).filter(i => i < l.length - 1 && (!i || l[i][0] != l[i - 1][0]));
  $('rlieu').innerHTML = LIEUXR.map((x, i) => `<button data-i="${i}" aria-pressed="${i == rl}">${x.b}</button>`).join(''); $('rdates').innerHTML = vus.map(i => `<button data-i="${i}" aria-pressed="${i == rd}">${l[i][0]}</button>`).join('');
  $('ra1').textContent = l[rd][0]; $('ra2').textContent = l.at(-1)[0]; $('rtxt').textContent = L.t;
  for (const [v, q] of [[$('rv1'), l[rd]], [$('rv2'), l.at(-1)]]) { const s = svRue(q, Math.round(cap), Math.round(L.pit + rpit)), quand = `${MOIS[q[1] - 1]} ${q[0]}`; if (v.dataset.s == s.src && v.firstChild) continue; v.dataset.s = s.src;
    if (!INTEGRE) { v.innerHTML = `<a href="${s.lien}" target="_blank" rel="noopener"><span>${L.b}, ${quand}</span><b>Ouvrir la vue de ${q[0]}</b></a>`; continue }
    // la nouvelle image se charge derrière l'ancienne, puis la remplace
    const f = document.createElement('iframe'); f.title = `${L.b}, ${quand}`; f.referrerPolicy = 'no-referrer-when-downgrade'; f.src = s.src; const vieux = [...v.children]; v.prepend(f); let fait = 0; const pose = () => { if (fait++ || !f.isConnected) return; vieux.forEach(e => e.remove()) }; f.onload = () => setTimeout(pose, vieux.length ? 1100 : 0); setTimeout(pose, 6000) } }
let rpit = 0; const rideau = x => { $('rcurs').value = x; $('rscene').style.setProperty('--r', x + '%') };
$('rcurs').oninput = e => rideau(e.target.value);
$('rlieu').onclick = e => { const b = e.target.closest('button'); if (b) { rl = +b.dataset.i; rd = rcap = rpit = 0; rideau(50); rue() } }; $('rdates').onclick = e => { const b = e.target.closest('button'); if (b) { rd = +b.dataset.i; rue() } };
$('rtour').onclick = e => { const d = e.target.dataset.d; if (d) { rcap = +d ? rcap + +d : 0; if (!+d) rpit = 0; rue() } };
// une seule prise pour les deux images : elles bougent toujours ensemble
{ const p = $('rprise'); let d = null; const im = (x, y) => document.querySelectorAll('.rvue iframe').forEach(f => f.style.transform = x || y ? `translate(${x}px,${y}px)` : '');
  p.onpointerdown = e => { d = [e.clientX, e.clientY]; p.setPointerCapture(e.pointerId) }; p.onpointermove = e => { if (d) im(e.clientX - d[0], e.clientY - d[1]) };
  p.onpointercancel = () => { d = null; im(0, 0) }; p.onpointerup = e => { if (!d) return; const x = e.clientX - d[0], y = e.clientY - d[1]; d = null; if (Math.hypot(x, y) < 6) return im(0, 0); const k = 100 / $('rv1').clientWidth; rcap -= x * k; rpit = Math.min(60, Math.max(-30, rpit + y * k)); rue() } }
let ciel = null; $('rciel').onclick = () => { ciel = LIEUXR[rl] };

/* ---------- traverser la ville : une coupe ---------- */
const TRAJETS = [
  { k: 'ny', b: 'De Manhattan à Queensbridge', q: 'Queensbridge est la plus grande cité de logement social d’Amérique du Nord. De là, on voit les tours. Qu’est-ce qui sépare ses habitants de Billionaires’ Row : le fleuve, ou autre chose ?', g: 'Ouest', d: 'Est' },
  { k: 'lo', b: 'De Canary Wharf à Poplar', q: 'Moins d’un kilomètre sépare les banques des immeubles de Poplar. Les habitants de Poplar entrent-ils dans ces tours ? Pour quoi faire ?', g: 'Sud', d: 'Nord' },
  { k: 'wi', b: 'De l’East Village à Williamsburg', q: 'Avancez de 2010 à 2024. À Williamsburg, les pauvres se sont-ils enrichis, ou ont-ils dû partir ? Comment le savoir ?', g: 'Ouest', d: 'Est' }];
let CO = null, ct = 0, cd = 2, ck = 'r', cx = .16, cj = false, cv = null, cp = 0; const chC = fetch('data/coupes.json').then(r => r.json()).then(d => CO = d);
const DATES = { ny: { l: [2010, 2019, 2024], m: [2010, 2019, 2024], r: [2010, 2019, 2024] }, lo: { m: [2015, 2019], r: [2012, 2018, 2023] } }, NOMI = { l: 'Loyer mensuel', m: 'Habitants pauvres', r: 'Revenu annuel par ménage' };
const vmax = (k, c) => typeof INDIC[k].max == 'object' ? INDIC[k].max[c] : INDIC[k].max, texte = (k, c, v, i) => v == null ? 'pas de donnée' : (k == 'l' && (i ? v >= 3500 : v >= 2000 && c == 'ny') ? 'plus de ' + nb(i ? 3500 : 2000) : nb(v)) + ' ' + INDIC[k].unite[c];
async function coupe() { await chC; const c = CO[TRAJETS[ct].k].c, D = DATES[c]; if (!D[ck]) ck = 'r'; cd = Math.min(cd, D[ck].length - 1);
  $('clieu').innerHTML = TRAJETS.map((t, i) => `<button data-i="${i}" aria-pressed="${i == ct}">${t.b}</button>`).join(''); $('cind').innerHTML = ['r', 'l', 'm'].filter(k => D[k]).map(k => `<button data-k="${k}" aria-pressed="${k == ck}">${{ r: 'Revenus', l: 'Loyers', m: 'Pauvreté' }[k]}</button>`).join(''); $('cdate').innerHTML = D[ck].map((a, i) => `<button data-i="${i}" aria-pressed="${i == cd}">${a}</button>`).join(''); $('cq').textContent = TRAJETS[ct].q; anime() }
// les valeurs glissent d'une date à l'autre
function anime() { const C = CO[TRAJETS[ct].k], vise = C.zo.map(z => z[ck][cd] ?? 0), an = DATES[C.c][ck][cd]; if (!cv || cv.k != ct + ck || REDUIT) cv = { k: ct + ck, v: vise.slice(), an }; const de = cv.v.slice(), a0 = cv.an, t0 = performance.now(), n = ++cp; const f = t => { if (n != cp) return; const q = Math.min(1, Math.max(0, (t - t0) / 900)), e = q * q * (3 - 2 * q); cv.v = de.map((v, i) => v + (vise[i] - v) * e); cv.an = a0 + (an - a0) * e; dcoupe(); if (q < 1) requestAnimationFrame(f) }; requestAnimationFrame(f) }
function dcoupe() {
  if (!CO || !cv || $('coupe').hidden) return; const C = CO[TRAJETS[ct].k], T = TRAJETS[ct], c = $('cc'), dpr = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; if (c.width != Math.round(W * dpr) || c.height != Math.round(H * dpr)) { c.width = W * dpr; c.height = H * dpr } const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sol = Math.round(H * .56), sx = W / C.L, hm = Math.max(...C.bat.map(b => b[2])), sy = Math.min((sol - 76) / hm, sx * 2), bas = H - sol - 34, fs = Math.max(13, Math.min(20, W / 95)), pol = (w, t) => g.font = `${w} ${t}px "Red Hat Text",sans-serif`;
  const ci = g.createLinearGradient(0, 0, 0, sol); ci.addColorStop(0, '#8fc1f5'); ci.addColorStop(1, '#e8f3ff'); g.fillStyle = ci; g.fillRect(0, 0, W, sol); g.fillStyle = '#08205a'; g.fillRect(0, sol, W, H - sol);
  const x = cx * W, s = cx * C.L, zi = C.zo.findIndex(z => s >= z.a - 5 && s <= z.b + 5), M = vmax(ck, C.c);
  C.zo.forEach((z, i) => { const v = cv.v[i], a = z.a * sx, w = (z.b - z.a + 10) * sx - 2; if (z[ck][cd] == null && !v) return; const h = Math.min(1, v / M) * bas, t = teinteInd(ck, C.c, v), col = '#' + t.getHexString(); g.fillStyle = col; g.fillRect(a, sol + 5, w, h); if (i == zi) { g.strokeStyle = '#ffd23f'; g.lineWidth = 4; g.strokeRect(a + 2, sol + 7, w - 4, Math.max(4, h - 4)) }
    const lum = .3 * t.r + .59 * t.g + .11 * t.b, tx = texte(ck, C.c, z[ck][cd], cd); pol(700, fs); if (g.measureText(tx).width + 14 < w) { g.textAlign = 'center'; const de = h > fs * 2; g.fillStyle = de && lum > .28 ? '#08205a' : '#fff'; g.fillText(tx, a + w / 2, de ? sol + h - fs * .55 : sol + h + 8 + fs) } });
  for (const [a, b] of C.eau) { g.fillStyle = '#3f9be6'; g.fillRect(a * sx, sol - 2, (b - a) * sx, 12) }
  for (const b of C.bat) { let q = b[4] ? Math.min(1, Math.max(0, (cv.an - b[4]) / 1.5 + 1)) : 1; if (b[5] && cv.an > b[5]) q = 0; if (!q) continue; const X = b[0] * sx, w = Math.max(1.5, (b[1] - b[0]) * sx), h = b[2] * sy * q, h0 = b[3] * sy * q; g.fillStyle = b[6] == 5 ? '#ffb000' : b[2] >= 100 || b[3] ? (b[4] >= 2005 ? '#ff5a36' : '#2f62c9') : '#7f9fd8'; if (b[7]) { g.beginPath(); g.moveTo(X, sol - h0); g.lineTo(X + w / 2, sol - h); g.lineTo(X + w, sol - h0); g.fill() } else { g.fillRect(X, sol - h, w, h - h0); if (w > 4) { g.fillStyle = '#08205a26'; g.fillRect(X + w - 1, sol - h, 1, h - h0) } } }
  g.fillStyle = '#08205a'; g.fillRect(0, sol, W, 5);
  // noms, une fois par quartier, au pied du dessin
  const G = []; for (const z of C.zo) { const d = G.at(-1); d && d.n == z.n ? d.b = z.b : G.push({ ...z }) } pol(700, fs * .92); g.textAlign = 'center'; g.fillStyle = '#fff'; let fin = -9; for (const z of G) { if (z.n.startsWith('Berge')) continue; const w = g.measureText(z.n).width, m = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, (z.a + z.b) / 2 * sx)); if (m - w / 2 > fin + 12) { g.fillText(z.n, m, H - 11); fin = m + w / 2 } }
  // légende directe
  pol(600, fs * .9); g.textAlign = 'left'; let lx = 16, ly = 16; for (const [n, k] of [['Tours depuis 2005', '#ff5a36'], ['Tours plus anciennes', '#2f62c9'], ...(C.c == 'ny' ? [['Logement social', '#ffb000']] : [])]) { if (lx + 23 + g.measureText(n).width > W) { lx = 16; ly += 26 } g.fillStyle = k; g.fillRect(lx, ly, 16, 16); g.fillStyle = '#08205a'; g.fillText(n, lx + 23, ly + 14); lx += g.measureText(n).width + 46 } g.fillText(sy > sx * 1.15 ? `Hauteurs multipliées par ${FR.format(Math.round(sy / sx * 10) / 10)}` : 'Hauteurs à l’échelle', 16, ly + 16 + fs * 1.4);
  // le marcheur
  g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, sol); g.lineTo(x, H - 30); g.stroke(); g.fillStyle = '#fff'; g.strokeStyle = '#08205a'; g.lineWidth = 3; g.beginPath(); g.arc(x, sol - 41, 9, 0, 7); g.roundRect(x - 9, sol - 30, 18, 30, 7); g.stroke(); g.fill();
  const z = C.zo[zi], eau = C.eau.some(([a, b]) => s >= a && s <= b); const nom = eau ? { ny: 'East River', lo: 'Anciens docks', wi: 'East River' }[T.k] : z?.n || 'Berge'; if ($('cnom').textContent != nom) $('cnom').textContent = nom;
  const h = ['r', 'l', 'm'].filter(k => DATES[C.c][k]).map(k => { const D = DATES[C.c][k], i = Math.min(cd, D.length - 1); return `<p>${NOMI[k]}, ${D[i]}<b>${z ? texte(k, C.c, z[k][i], i) : '–'}</b></p>` }).join(''); if ($('cval').innerHTML != h) $('cval').innerHTML = h;
}
const bougeC = e => { const b = $('cc').getBoundingClientRect(); cx = Math.min(.995, Math.max(.005, (e.clientX - b.left) / b.width)); dcoupe() }; $('cc').onpointerdown = e => { arretC(); $('cc').setPointerCapture(e.pointerId); bougeC(e) }; $('cc').onpointermove = e => { if (e.buttons) bougeC(e) };
$('cc').onkeydown = e => { const d = { ArrowLeft: -.012, ArrowRight: .012 }[e.key]; if (d) { arretC(); cx = Math.min(.995, Math.max(.005, cx + d)); dcoupe(); e.preventDefault() } };
const arretC = () => { cj = false; $('clire').classList.remove('joue'); $('clire').setAttribute('aria-label', 'Traverser') }; let ctm = 0; const marche = t => { if (!cj || $('coupe').hidden) return; cx += Math.min(80, t - ctm) / 1000 / 17; ctm = t; if (cx >= .99) { cx = .99; arretC() } dcoupe(); if (cj) requestAnimationFrame(marche) };
$('clire').onclick = () => { if (cj) return arretC(); if (cx > .97) cx = .01; cj = true; ctm = performance.now(); $('clire').classList.add('joue'); $('clire').setAttribute('aria-label', 'Pause'); requestAnimationFrame(marche) };
$('clieu').onclick = e => { const b = e.target.closest('button'); if (b) { ct = +b.dataset.i; cd = ct == 2 ? 0 : 2; cx = [.16, .42, .5][ct]; coupe() } }; $('cind').onclick = e => { const k = e.target.dataset.k; if (k) { ck = k; coupe() } }; $('cdate').onclick = e => { const b = e.target.closest('button'); if (b) { cd = +b.dataset.i; coupe() } }; const rcc = new ResizeObserver(dcoupe); rcc.observe($('cc'));

/* ---------- bilan ---------- */
const GENS = [['L’investisseur étranger', 'Il achète des appartements et attend que les prix montent.'], ['La famille de la cité Heygate', 'Son logement social a été démoli.'], ['La mairie', 'Elle veut attirer des entreprises et percevoir des taxes.'], ['L’agent d’entretien', 'Il nettoie les bureaux la nuit et habite loin.'], ['Le cadre d’une banque', 'Il travaille au trentième étage.'], ['La locataire du quartier voisin', 'Son loyer augmente chaque année.'], ['Le touriste', 'Il monte au sommet pour photographier la ville.'], ['L’enfant de Cherry Street', 'L’hiver, le soleil n’atteint plus son trottoir.']], ETATS = ['À décider', 'Gagne', 'Perd', 'Ça dépend'], ge = GENS.map(() => 0);
$('cbil').innerHTML = `<h1>Qui gagne, qui perd ?</h1><p class="chapo">Débattez, puis touchez une carte pour voter : gagne, perd, ou ça dépend. Il n’y a pas toujours une seule bonne réponse, mais il faut un argument.</p><div class="cartes" id="cg">${GENS.map((g, i) => `<button data-i="${i}"><span>${g[0]}<br><span style="font-weight:500">${g[1]}</span></span><b>${ETATS[0]}</b></button>`).join('')}</div>
<p class="qq">À retenir : les tours ne créent pas à elles seules la pauvreté. Mais elles rendent visibles deux villes dans la ville, et peuvent faire monter les prix autour d’elles.</p>`;
$('cg').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; ge[i] = (ge[i] + 1) % 4; b.dataset.e = ge[i]; b.querySelector('b').textContent = ETATS[ge[i]] };

/* ---------- rédiger ---------- */
const TEXTES = [['Décrire', 'À Londres, de nombreuses tours sont en construction…', 'À Londres, de nombreuses tours sont en construction, dans la City, à Canary Wharf et au bord de la Tamise. La comparaison des cartes montre que presque toutes les tours de plus de 100 m datent d’après 2000.'], ['Comparer', 'À New York, la verticalisation commence…', 'À New York, la verticalisation commence dès les années 1900 et ne s’arrête plus. Londres commence plus tard, mais accélère très fort depuis 2000. Les tours de New York restent plus hautes.'], ['Expliquer', 'Cette course à la hauteur s’explique par la mondialisation, car…', 'Cette course s’explique par la mondialisation : des entreprises du monde entier veulent des bureaux dans ces villes et des investisseurs étrangers y placent leur argent. Le prix du terrain et les choix des mairies comptent aussi.'], ['Nuancer', 'Mais tous les habitants n’en profitent pas : …', 'Mais tous n’en profitent pas. Les loyers augmentent, des cités de logement social sont démolies et des quartiers pauvres restent à l’ombre des tours. La fracture sociale devient une fracture territoriale.']];
const MOTS = { 'verticalisation': 'La ville grandit en hauteur : on construit de plus en plus de tours.', 'skyline': 'La ligne que dessinent les immeubles sur le ciel.', 'mondialisation': 'La mise en relation de toutes les parties du monde.', 'quartier d’affaires': 'Un quartier où se regroupent des bureaux d’entreprises et des banques.', 'investisseur': 'Une personne ou une entreprise qui place son argent pour en gagner plus.', 'logement social': 'Un logement à loyer bas, réservé aux ménages modestes.', 'fracture sociale': 'Un écart très grand entre les plus riches et les plus pauvres.' };
const lit = k => { try { return localStorage.getItem('l2-' + k) || '' } catch { return '' } };
$('wl').innerHTML = TEXTES.map((t, i) => `<div><label for="w${i}">${t[0]}</label><textarea id="w${i}" placeholder="${t[1]}"></textarea><p hidden>${t[2]}</p></div>`).join('');
TEXTES.forEach((_, i) => { const e = $('w' + i); e.value = lit('w' + i); e.oninput = () => { try { localStorage.setItem('l2-w' + i, e.value) } catch { } } });
$('mots').innerHTML = Object.keys(MOTS).map(m => `<button>${m}</button>`).join('') + '<p id="md" aria-live="polite">Touchez un mot pour lire sa définition.</p>'; $('mots').onclick = e => { const m = e.target.textContent; if (e.target.tagName == 'BUTTON') $('md').textContent = `${m[0].toUpperCase() + m.slice(1)} : ${MOTS[m]}` };
$('wrep').onclick = () => { const o = $('wrep').getAttribute('aria-expanded') != 'true'; $('wrep').setAttribute('aria-expanded', o); $('wrep').textContent = o ? 'Masquer les éléments de réponse' : 'Afficher des éléments de réponse'; document.querySelectorAll('#wl p').forEach(p => p.hidden = !o) };

/* ---------- professeur ---------- */
$('papier').innerHTML = `<h1>Pour le professeur</h1><p class="chapo">Classe de 4e, deux heures, projection en plein écran devant la classe entière.</p>
<h2>Fil conducteur</h2><p>Partir de ce qui fait rêver, les tours et leurs lumières, puis retourner l’image : la même mondialisation accentue des fractures sociales et territoriales.</p>
<h2>Déroulé proposé</h2><div class="tab"><table><tr><th>Durée</th><th>Étape</th><th>Ce que font les élèves</th></tr>
<tr><td>10 min</td><td><a href="#accueil">Accueil</a></td><td>Comparent le côté lumière et le côté ombre, découvrent la question.</td></tr><tr><td>15 min</td><td><a href="#monde">Le monde dans une tour</a></td><td>Émettent des hypothèses, puis construisent la définition de la mondialisation.</td></tr><tr><td>15 min</td><td><a href="#observer">Observer</a></td><td>Regardent un extrait de chaque vidéo et prélèvent des informations.</td></tr><tr><td>15 min</td><td><a href="#carte">Voir pousser</a>, <a href="#rue">Dans la rue</a>, <a href="#profil">Comparer</a></td><td>Changent d’angle et d’échelle : la ville vue du ciel, la rue à hauteur d’homme, puis la ligne des toits.</td></tr><tr><td colspan="3"><b>Deuxième heure</b></td></tr><tr><td>30 min</td><td><a href="#relief">L’envers</a></td><td>Croisent tours, loyers et pauvreté, traversent la ville, mesurent la lumière au sol, débattent des gagnants et des perdants.</td></tr><tr><td>Au fil des étapes</td><td><a href="#carnet">Carnet</a></td><td>Photographient les vues utiles, les rangent sur la frise, les commentent, puis les présentent en diaporama.</td></tr><tr><td>25 min</td><td><a href="#ecrire">Rédiger</a></td><td>Écrivent un texte en quatre temps : décrire, comparer, expliquer, nuancer.</td></tr></table></div>
<h2>Sources</h2><ul><li>Bâtiments de New York, année et hauteur : NYC Open Data, <i>Building Footprints</i> et PLUTO.</li><li>Bâtiments de Londres, parcs et eau : Overture Maps et contributeurs d’OpenStreetMap.</li><li>Tours en projet : mêmes listes de Wikipédia, consultées en décembre 2026, et cadastre ouvert de New York.</li><li>Dates, hauteurs et usages des grandes tours de Londres, et des plus hautes de New York : listes de Wikipédia en anglais.</li><li>Loyers, revenus et pauvreté à New York : Census Bureau, enquêtes ACS 2006-2010, 2015-2019 et 2020-2024.</li><li>Londres : loyers et revenus de l’ONS, part des habitants à faibles revenus des indices de privation 2015 et 2019.</li><li>Vues de rue anciennes et récentes : Google Street View, 2007 à 2026.</li><li>The Shard, One57, Queensbridge et Heygate : articles de Wikipédia en anglais, qui citent la presse.</li></ul>
<h2>Limites à dire aux élèves</h2><ul><li>Tours en projet : emplacements approchés, volumes simplifiés. À Londres, les projets d’au moins 100 m ; à New York, ceux d’environ 200 m et plus. Les projets suspendus, ou impossibles à situer, ne sont pas montrés. Un projet peut changer ou être abandonné.</li><li>Les cartes montrent surtout les bâtiments encore debout. Beaucoup d’immeubles démolis manquent. Les tours jumelles ont été ajoutées.</li><li>À Londres, seules les tours d’au moins 100 m sont datées. Le reste de la ville est affiché dans son état actuel, avec des hauteurs parfois estimées d’après les étages.</li><li>New York compte toutes les tours de la ville ; la carte en montre la partie centrale. Même principe pour Londres.</li><li>Une mégapole compte plus de dix millions d’habitants. Pour Londres, il faut compter l’agglomération au sens large : la ville seule en a environ neuf millions.</li><li>Les années peuvent varier d’un ou deux ans selon qu’on retient la structure ou l’ouverture.</li><li>Pauvreté : la définition n’est pas la même dans les deux pays. On compare des quartiers d’une même ville, pas New York avec Londres.</li><li>À Londres, les loyers ne sont connus que par arrondissement : les plateaux larges viennent de là.</li><li>Certains quartiers de New York ont été redécoupés entre 2010 et 2020 : la valeur ancienne vient alors du quartier d’origine.</li><li>Tours et pauvreté se côtoient. La carte ne prouve pas que l’une cause l’autre.</li><li>Lumière au sol : le calcul suit la vraie course du soleil, à l’heure solaire, sans nuages, sans arbres ni relief. À Londres, seules les tours d’au moins 100 m apparaissent à leur date ; les immeubles plus bas construits depuis sont déjà présents dans la vue ancienne. Le soleil perdu y est donc sans doute sous-estimé.</li><li>La coupe retient les bâtiments situés à moins de 70 m du trajet (45 m pour Williamsburg).</li></ul>
<h2>La place de l’IA dans cet atlas</h2><p>Une IA a réuni les données publiques, écrit le programme et proposé les textes. Le professeur a choisi le sujet, la problématique, les villes, les vidéos et l’angle des perdants. Les chiffres se vérifient dans les sources ci-dessus : c’est la condition pour s’en servir en classe.</p>`;

/* ---------- navigation ---------- */
const ENV = ['relief', 'coupe', 'lumiere', 'bilan'], SOMBRE = ['monde', 'observer', 'carnet'], ORDRE = ['monde', 'observer', 'carte', 'rue', 'profil', ...ENV, 'ecrire', 'carnet'], TITRES = { carnet: 'Ouvrir le carnet', observer: 'Observer', carte: 'Voir pousser les tours', relief: 'Voir l’envers',  ecrire: 'Rédiger' };
function va() {
  $('toast').hidden = true;  let r = location.hash.slice(1); if (r.startsWith('rue-')) { const i = LIEUXR.findIndex(l => 'rue-' + l.k == r); if (i >= 0) { rl = i; rd = rcap = rpit = 0 } r = 'rue' } if (r != 'accueil' && r != 'prof' && !ORDRE.includes(r)) r = 'accueil'; const scene = ['carte', 'relief', 'lumiere'].includes(r), main = scene ? 'carte' : r;
  document.querySelectorAll('main').forEach(m => m.hidden = m.id != main); document.body.className = [SOMBRE.includes(r) ? 'sombre' : '', ENV.includes(r) ? 'envers' : ''].join(' ').trim();
  $('etapes').hidden = r == 'accueil' || r == 'prof'; $('sous').hidden = !ENV.includes(r); document.querySelectorAll('#etapes a,#sous a').forEach(a => { const h = a.hash.slice(1), o = h == r || h == 'relief' && ENV.includes(r) && a.closest('#etapes'); o ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current') });
  document.querySelectorAll('#etapes [aria-current],#sous [aria-current]').forEach(a => { const n = a.parentElement; n.scrollLeft = a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2 });
  if (r != 'observer') $('ocadre').replaceChildren(); else observer(); pj = false; $('plire').classList.remove('joue');
  const i = ORDRE.indexOf(r), s = ORDRE[i + 1]; $('suite').hidden = i < 0 || scene || r == 'rue' || r == 'coupe' || !TITRES[s]; if (s && TITRES[s]) { $('suite').href = '#' + s; $('suite').textContent = TITRES[s] }
  scrollTo(0, 0); if (r == 'carnet') pageCarnet(); $('capt').hidden = ['accueil', 'prof', 'carnet'].includes(r); if (r == 'profil') chargeTours.then(profil); if (r == 'coupe') coupe(); else arretC(); if (r == 'rue') rue(); else for (const v of ['rv1', 'rv2']) { $(v).replaceChildren(); $(v).dataset.s = '' }
  if (scene) { mode = r; jeton++; const lieu = r == 'carte' && ciel; ciel = null; ouvreCarte().then(async () => { if (!lieu) return chapitre(0); await chapitre(lieu.v == 'ny' ? 0 : 1); arret(); await rues; const q = RUES[lieu.k].at(-1); nuit = 0; annee(2026); carte.lumiere(0); carte.repere(lieu.v, [...LIEUX[lieu.v], { n: lieu.b.split(',')[0], ...place(lieu.v, q[3], q[4]), h: 20 }]); carte.va({ ...place(lieu.v, q[3], q[4]), d: 1900, a: -lieu.cap + 360, i: 56 }, 2600); $('recit').classList.add('plie'); $('rplie').textContent = 'Afficher le texte'; boutons() }) } else { arret(); jeton++; document.body.classList.remove('lum'); carte?.pied(null) }
}
/* ce que l'appareil photo voit selon la page */
function contexte() {
  const r = location.hash.slice(1).split('-')[0], v = ville.split(',').map(c => NOMS[c]).join(' et ');
  if (['carte', 'relief', 'lumiere'].includes(r) && carte) {
    const R = RECITS[r][chap], m = r == 'carte' ? { t: v + (pj3 ? ', tours en projet' : ', les tours'), date: pj3 ? 'Demain' : String(Math.floor(an + .001)) } : r == 'relief' ? { t: `${v}, ${{ l: 'loyers', m: 'habitants modestes', r: 'revenus' }[ik]}`, date: String(carte.villes[ville].z.dates[ik][Math.round(rang)]) } : { t: `${R.t}, ${SAISONS[sai][0]}, ${$('hv').textContent}`, date: ici.ans.join(' et ') };
    return { ...m, canvas: () => { const g3 = carte.photo(), k = g3.width / carte.w, c = document.createElement('canvas'); c.width = g3.width; c.height = g3.height; const g = c.getContext('2d'), fond = (l, a) => { const d = g.createLinearGradient(0, 0, 0, c.height); l.forEach(([p, q]) => d.addColorStop(p, q)); g.globalAlpha = a; g.fillStyle = d; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1 };
      fond([[0, '#7fb6ec'], [.46, '#dcebfa']], 1); if (!carte.pd) fond([[0, '#061a4a'], [.26, '#18428f'], [.44, '#4a78c8'], [.62, '#12306c']], carte.nuit); g.drawImage(g3, 0, 0); g.scale(k, k); const s = $('scene').getBoundingClientRect(); g.textBaseline = 'middle';
      for (const e of document.querySelectorAll('.nom:not([hidden])>i')) { const b = e.getBoundingClientRect(), y = getComputedStyle(e); g.fillStyle = y.backgroundColor; g.beginPath(); g.roundRect(b.left - s.left, b.top - s.top, b.width, b.height, 4); g.fill(); g.fillStyle = y.color; g.font = `700 ${y.fontSize} "Red Hat Text",sans-serif`; g.textAlign = 'center'; g.fillText(e.textContent, b.left - s.left + b.width / 2, b.top - s.top + b.height / 2 + 1) }
      [...$('vt').children].forEach((b, i, l) => { const x = (i + 1) * carte.w / l.length - 22, t = r == 'lumiere' ? ici.ans[i] : b.firstChild.textContent; g.textAlign = 'right'; g.font = '900 44px "Red Hat Display",sans-serif'; g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = '#08205a'; g.strokeText(t, x, 40); g.fillStyle = '#fff'; g.fillText(t, x, 40); const e = b.querySelector('em,span'); if (e) { g.font = '700 21px "Red Hat Text",sans-serif'; g.lineWidth = 6; const q = e.innerText.split('\n'); q.forEach((q, n) => { g.strokeText(q, x, 78 + n * 27); g.fillText(q, x, 78 + n * 27) }) } });
      return c } } }
  if (r == 'coupe') return { t: TRAJETS[ct].b, date: $('cdate').querySelector('[aria-pressed=true]')?.textContent || '', canvas: () => { dcoupe(); return $('cc') } };
  if (r == 'profil') return { t: 'Profils de New York et de Londres', date: $('pan').textContent, canvas: () => { const p = $('pc'), c = document.createElement('canvas'); c.width = p.width; c.height = p.height; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(p, 0, 0); return c } };
  if (r == 'rue') return { t: LIEUXR[rl].b, date: `${$('ra1').textContent} et ${$('ra2').textContent}`, zone: $('rscene') };
  if (r == 'observer') return { t: DOCS[doc].n, date: '', zone: $('ocadre') };
  return { t: TITRES[r] || '', date: '', zone: document.querySelector('main:not([hidden])') };
}
carnet({ contexte });
addEventListener('hashchange', va); va();
$('plein').onclick = () => { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen?.())?.catch?.(() => { }) }; if (!document.fullscreenEnabled) $('plein').hidden = true;
self.atlas = { get carte() { return carte }, annee, arret, get mode() { return mode } };
