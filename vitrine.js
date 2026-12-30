/* Partie 4, « la vitrine » : on retouche une vraie photo d’Echo Park, puis on regarde ce qu’elle cache */
import { REDUIT } from './orbite.js';
const $ = i => document.getElementById(i), nb = x => new Intl.NumberFormat('fr-FR').format(Math.round(x));
const C = [
  { k: 'lum', n: 'Lumière', t: 'Une lumière dorée rend désirable n’importe quel lieu. Le quartier, lui, n’a pas changé.' },
  { k: 'ciel', n: 'Ciel', t: 'Ce ciel vient d’une autre photo, prise un autre soir au‑dessus du même lac. Le lac le reflète : le montage devient crédible.' },
  { k: 'coul', n: 'Couleurs', t: 'Des couleurs plus vives attirent l’œil. Elles effacent aussi l’usure et la grisaille du quotidien.' },
  { k: 'tour', n: 'Tours', t: 'Le quartier d’affaires se trouve à 2,5 km. Étirées, ses tours semblent toutes proches : le lieu paraît plus central, donc plus cher.' },
  { k: 'gom', n: 'Gommer', t: 'Disparus : des maisons du coteau, des promeneurs, des voitures. Un paysage sans habitants se vend mieux.' },
  { k: 'cad', n: 'Cadrer', t: 'Le cadre choisit. Tout ce qui dépasse devient le hors‑champ. Faites glisser le cadre sur la photo.' }];
const LEG = ['Mon nouveau paradis. Et vous, vous attendez quoi ?', 'Le secret le mieux gardé de Los Angeles.', 'Vivre ici, c’est être en vacances toute l’année.'], TAGS = ['#quartierderêve', '#authentique', '#investir', '#palmiers', '#nouvellevie', '#bonplan'];
const COM = [[8, 'Inès', 'Joli.'], [24, 'Tom', 'Waouh, c’est où ?'], [40, 'Lou voyage', 'Le plus beau quartier du monde !'], [56, 'Max', 'On dirait un film. Je veux y vivre !'], [72, 'Sam immobilier', 'Il me reste deux maisons à vendre ici. Écrivez‑moi vite.'], [88, 'Zoé', 'Tellement authentique. Et surtout, zéro problème !']];
const LIRE = [
  { x: 31, y: 82, n: 'Le premier plan', t: 'Un lac artificiel, couvert de lotus. Au XIXe siècle, c’était un réservoir d’eau. C’est aujourd’hui un parc public et gratuit.' },
  { x: 87, y: 13, n: 'Les palmiers', t: 'Ils sont devenus le symbole de Los Angeles. Presque tous ont été plantés : ce décor est une construction.' },
  { x: 15, y: 50, n: 'Le coteau habité', t: 'Des maisons et de petits immeubles. À Echo Park, près de huit ménages sur dix sont locataires.' },
  { x: 41, y: 36, n: 'Le quartier d’affaires', t: 'À 2,5 km : banques, sièges d’entreprises, bureaux reliés au monde entier. Beaucoup de cadres y travaillent.' }];
let gl, pr, U = {}, pret = null, v = { lum: 0, ciel: 0, coul: 0, tour: 0, gom: 0, cad: 0 }, cx = .5, cy = .55, etape = 0, orig = false, dern = null, leg = 0, tags = new Set([0]), lu = null, anim = 0, vivant = false;
const W = 1487, H = 962, esp = n => { const w = document.createTreeWalker(n, 4); while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace(/ ([?!:;])/g, '\u00a0$1') };

/* ---------- la retouche, calculée en direct ---------- */
async function init() {
  const c = $('vphoto'); c.width = W; c.height = H; gl = c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }); if (!gl) throw Error('webgl');
  const I = await Promise.all(['la_lac', 'la_lac_g', 'la_masque', 'la_ciel'].map(async n => { const i = new Image(); i.src = `img/${n}.jpg`; await i.decode(); return i }));
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o) }; pr = gl.createProgram();
  sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0.,1.);}');
  sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 u;uniform sampler2D b,g,m,c;uniform float lum,ciel,coul,tour,gom;float L(vec3 q){return dot(q,vec3(.3,.59,.11));}
void main(){vec2 p=u;float w=smoothstep(.335,.385,u.x)*smoothstep(.73,.68,u.x),B=.60;if(p.y<B)p.y=B-(B-p.y)/(1.+tour*.95*w);
vec3 a=mix(texture2D(b,p).rgb,texture2D(g,p).rgb,gom);vec4 k=texture2D(m,p);float jet=smoothstep(.26,.29,u.x)*smoothstep(.355,.33,u.x)*smoothstep(.36,.46,u.y);float s=smoothstep(.15,.85,k.r)*(1.-.62*jet);
vec3 S=texture2D(c,vec2(u.x,clamp(u.y/.6,.01,.99))).rgb,R=texture2D(c,vec2(u.x,clamp((1.21-u.y)/.6,.01,.99))).rgb;S=pow(S,vec3(.86))*1.06;
vec3 q=mix(a,S,s*ciel);q=mix(q,R*(.35+L(a)*1.25),k.g*ciel*.82);q=mix(q,q*vec3(.80,.72,.86),(1.-s)*(1.-k.g)*ciel*.55);
q*=mix(vec3(1.),mix(vec3(1.22,1.03,.80),vec3(1.05,.99,.94),max(s,k.g)*ciel),lum);float d=length((u-vec2(.60,.56))*vec2(1.55,1.));q+=vec3(1.,.55,.20)*exp(-d*5.)*lum*(.46-.2*ciel);q=min(q,1.);q=mix(q,q*q*(3.-2.*q),lum*.4);
float l=L(q),sa=max(q.r,max(q.g,q.b))-min(q.r,min(q.g,q.b));q=mix(vec3(l),q,1.+coul*(1.3-1.05*smoothstep(.12,.55,sa)));gl_FragColor=vec4(clamp(q,0.,1.),1.);}`);
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  I.forEach((i, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, q] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, q); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); gl.uniform1i(gl.getUniformLocation(pr, 'bgmc'[n]), n) });
  for (const k of ['lum', 'ciel', 'coul', 'tour', 'gom']) U[k] = gl.getUniformLocation(pr, k); gl.viewport(0, 0, W, H)
}
const cote = () => 1 - .44 * v.cad, boite = () => { const h = cote() * H, w = h, x = Math.max(0, Math.min(W - w, cx * W - w / 2)), y = Math.max(0, Math.min(H - h, cy * H - h / 2)); return [x, y, w, h] };
function dessine() {
  if (!gl) return; const brut = orig || etape > 0; for (const k in U) gl.uniform1f(U[k], brut ? 0 : v[k]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  $('vfx').hidden = brut || exa() < 1; const [x, y, w, h] = boite(), t = $('vtel'), g = t.getContext('2d'); g.drawImage($('vphoto'), x, y, w, h, 0, 0, t.width, t.height); const m = $('vcad').style; m.left = x / W * 100 + '%'; m.top = y / H * 100 + '%'; m.width = w / W * 100 + '%'; m.height = h / H * 100 + '%'
}
const exa = () => C.reduce((s, c) => s + v[c.k], 0) / C.length * 100;
function textes() {
  const e = exa(); $('vexa').style.width = e + '%'; $('vexn').textContent = Math.round(e) + ' %'; $('vlike').textContent = nb(12 + 48000 * Math.pow(e / 100, 2.4)); const L = COM.filter(c => c[0] <= e + .5).slice(-3); $('vcom').innerHTML = L.length ? L.map(c => `<li><b>${c[1]}</b> ${c[2]}</li>`).join('') : '<li class="vide">Aucun commentaire. Trop ordinaire ?</li>';
  $('vtxt').textContent = dern ? dern.t : 'Voici la photo d’origine : un jour gris au bord du lac d’Echo Park. Rendez‑la irrésistible.'; $('vleg').innerHTML = `${LEG[leg]} <span>${[...tags].map(i => TAGS[i]).join(' ')}</span>`; $('vtags').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', tags.has(i)));
  for (const c of C) $('vc-' + c.k).value = v[c.k] * 100; esp($('vtxt')); esp($('vcom')); esp($('vleg')) }
function vers(b, dur = 2600) { const a = { ...v }, t0 = performance.now(), n = ++anim; if (REDUIT) dur = 1; const f = t => { if (n != anim) return; const q = Math.min(1, Math.max(0, (t - t0) / dur)); C.forEach((c, i) => { const r = Math.min(1, Math.max(0, q * 2.2 - i * .24)); v[c.k] = a[c.k] + (b[c.k] - a[c.k]) * r * r * (3 - 2 * r) }); dessine(); textes(); if (q < 1) requestAnimationFrame(f) }; requestAnimationFrame(f) }
function pose() {
  $('vseg').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i == etape)); $('vitrine').dataset.e = etape; $('vh1').textContent = ['Fabriquez la photo parfaite', 'La même photo, lue par un géographe', 'Ce que la photo ne montre pas'][etape]; $('vlire').hidden = etape != 1; $('vtentes').toggleAttribute('hidden', etape != 2); $('vcad').hidden = etape == 1;
  for (const [i, e] of [[0, 'vedit'], [0, 'vpost'], [0, 'vact'], [1, 'vgeo'], [2, 'vhors']]) $(e).hidden = i != etape; if (etape == 1) lecture(); dessine() }
function lecture() { $('vlire').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === lu)); const l = LIRE[lu]; $('vgeo').innerHTML = `${l ? `<h2>${l.n}</h2><p>${l.t}</p>` : '<h2>Quatre repères</h2><p>Un géographe décrit d’abord ce qu’il voit, plan par plan. Touchez les numéros sur la photo.</p>'}<p class="q">Un parc, des coteaux, et les bureaux tout près : pourquoi cet emplacement intéresse‑t‑il les investisseurs ?</p><p class="vmot"><b>Situation</b> La position d’un lieu par rapport à d’autres : le centre, les transports, les emplois.</p>`; esp($('vgeo')) }

export const HTML = `<div class="ohaut"><h1 id="vh1"></h1><div class="seg" id="vseg" role="group" aria-label="Étape"><button>Embellir</button><button>Lire le paysage</button><button>Hors champ</button></div></div>
<div class="vcorps"><div class="vgauche"><div id="vboite"><canvas id="vphoto" role="img" aria-label="Le lac d’Echo Park, avec les tours du centre de Los Angeles au loin"></canvas><div id="vcad"></div><p class="vfaux" id="vfx">Image retouchée pour le cours</p><div id="vlire">${LIRE.map((l, i) => `<button style="left:${l.x}%;top:${l.y}%" aria-label="${l.n}">${i + 1}</button>`).join('')}</div>
<svg id="vtentes" viewBox="0 0 1487 962" aria-hidden="true">${[[1120, 598, 1], [1185, 606, 1.1], [1262, 618, 1.25], [1350, 640, 1.5], [1440, 676, 1.8], [30, 652, 1.5], [104, 634, 1.2], [168, 620, 1], [1395, 760, 2]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-28 0L0-38 28 0zM0-38L8 0"/>`).join('')}<path class="grille" d="M0 575H1487M0 612H1487"/></svg></div>
<div id="vedit" class="vcurs">${C.map(c => `<label><span>${c.n}</span><input type="range" min="0" max="100" value="0" id="vc-${c.k}" data-k="${c.k}"></label>`).join('')}</div><div class="vact" id="vact"><button class="go" id="vtout">Tout embellir</button><button class="bout" id="vorig" aria-pressed="false">Voir l’original</button><p id="vtxt" aria-live="polite"></p></div></div>
<aside><section id="vpost"><header><i></i><div><b>Quartier de rêve</b><span>Compte inventé pour le cours</span></div></header><canvas id="vtel" width="640" height="640" role="img" aria-label="La photo telle qu’elle est publiée"></canvas><p class="vcoeur">♥ <b id="vlike"></b> <small>compteur inventé</small></p><button id="vleg" title="Changer la légende"></button><ul id="vcom"></ul><div id="vtags">${TAGS.map(t => `<button>${t}</button>`).join('')}</div><div class="vexag"><span>Exagération</span><i><u id="vexa"></u></i><b id="vexn"></b></div></section>
<section id="vgeo"></section>
<section id="vhors"><p class="vgr"><b>183</b> personnes sans abri vivaient autour de ce lac. Le 25 mars 2021, la police évacue leurs tentes et la ville pose des grilles.</p><div class="v183" role="img" aria-label="Sur 183 personnes, 17 avaient un logement durable un an plus tard">${Array.from({ length: 183 }, (_, i) => `<i class="${i < 17 ? 'x' : ''}" style="--i:${i}"></i>`).join('')}</div><p><b class="vor">17 avaient un logement durable</b> un an plus tard, selon une équipe de l’université UCLA. Le parc rouvre deux mois après l’évacuation, propre et photogénique.</p><p class="q">On a déplacé la pauvreté hors du cadre. L’a‑t‑on fait reculer ?</p><p class="vnote">Les tentes sont dessinées. La photo a été prise à une autre date.</p></section></aside></div>`;

let branche = false;
function brancher() {
  branche = true; $('vitrine').innerHTML = HTML; esp($('vitrine'));
  $('vseg').onclick = e => { const i = [...$('vseg').children].indexOf(e.target); if (i >= 0) { etape = i; orig = false; $('vorig').setAttribute('aria-pressed', false); pose() } };
  $('vedit').oninput = e => { const k = e.target.dataset.k; if (!k) return; anim++; orig = false; $('vorig').setAttribute('aria-pressed', false); v[k] = e.target.value / 100; dern = C.find(c => c.k == k); dessine(); textes() };
  $('vtout').onclick = () => { const plein = exa() > 97; orig = false; $('vorig').setAttribute('aria-pressed', false); dern = plein ? null : { t: 'Six réglages, quelques secondes. Le quartier est le même. Qu’est‑ce qui a changé, au fond ?' }; vers(Object.fromEntries(C.map(c => [c.k, plein ? 0 : 1]))) };
  $('vorig').onclick = () => { orig = !orig; $('vorig').setAttribute('aria-pressed', orig); dessine() };
  $('vleg').onclick = () => { leg = (leg + 1) % LEG.length; textes() }; $('vtags').onclick = e => { const i = [...$('vtags').children].indexOf(e.target); if (i >= 0) { tags.has(i) ? tags.delete(i) : tags.add(i); textes() } };
  $('vlire').onclick = e => { const i = [...$('vlire').children].indexOf(e.target); if (i >= 0) { lu = lu === i ? null : i; lecture() } };
  let d = null; const b = $('vcad'); b.onpointerdown = e => { d = [e.clientX, e.clientY, cx, cy]; b.setPointerCapture(e.pointerId) }; b.onpointerup = b.onpointercancel = () => d = null; b.onpointermove = e => { if (!d) return; const r = $('vboite').getBoundingClientRect(), m = cote() / 2, mx = m * H / W; cx = Math.min(1 - mx, Math.max(mx, d[2] + (e.clientX - d[0]) / r.width)); cy = Math.min(1 - m, Math.max(m, d[3] + (e.clientY - d[1]) / r.height)); dessine() } }
export async function montreVitrine() { vivant = true; if (!branche) brancher(); textes(); pose(); try { await (pret ??= init()); if (vivant) dessine() } catch (e) { console.warn(e); gl = null; $('vboite').style.background = 'url(img/la_lac.jpg) 50%/cover' } }
export const cacheVitrine = () => { vivant = false; anim++ };
export function contexteVitrine() { return { t: ['Ma photo retouchée, Echo Park', 'Lire le paysage, Echo Park', 'Hors champ, Echo Park'][etape], date: '', canvas: () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), f = (t, x, y, s) => { g.font = `800 ${s}px "Red Hat Display",sans-serif`; g.lineWidth = s / 4; g.lineJoin = 'round'; g.strokeStyle = '#101d38'; g.strokeText(t, x, y); g.fillStyle = '#fff'; g.fillText(t, x, y) }; dessine(); g.drawImage($('vphoto'), 0, 0);
  if (etape == 0) { const [x, y, w, h] = boite(); g.strokeStyle = '#ffd23f'; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, w - 6, h - 6); f(orig ? 'Photo d’origine' : `Image retouchée pour le cours, exagération ${Math.round(exa())} %`, 28, H - 30, 34) } else if (etape == 1) LIRE.forEach(l => f(l.n, Math.min(W - 330, l.x / 100 * W - 60), l.y / 100 * H + 10, 34)); else f('183 personnes évacuées en 2021, 17 relogées durablement', 28, H - 30, 40); return c } } }
