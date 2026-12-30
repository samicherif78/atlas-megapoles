/* Lire le paysage : une enquête au niveau du sol, dans les trois villes */
import { rue, ciel } from './vues.js';
const $ = i => document.getElementById(i);
const MOTS = ['Mur haut', 'Barrière', 'Arbres', 'Trottoir', 'Boutiques', 'Passants', 'Deux‑roues', 'Voitures', 'Câbles électriques', 'Brique ou parpaing nu'];
/* nom, panorama, latitude, longitude, cap, populaire ?, relevé, ce que l’on voit, question */
const V = {
  sp: { n: 'São Paulo', l: [
    ['Paraisópolis, une favela', 'yLknByxXE1dz3CS8-nz07w', -23.620534, -46.727478, 0, 1, [6, 8, 9], 'Des maisons de brique construites étage par étage. Les portes se touchent, des grilles protègent les fenêtres.', 'Pourquoi construire en hauteur, et pas à côté ?'],
    ['Jardim Europa, un quartier très riche', 'iN76vQduP7Jb7Iu5lJwOGg', -23.573872, -46.680381, 45, 0, [0, 2, 3, 7], 'Un mur couvert de feuilles, de grands arbres, une rue calme. La maison reste invisible.', 'Que veut cacher ce mur ? Que montre‑t‑il quand même ?'],
    ['Alphaville, l’entrée d’un quartier fermé', 'acCrUpMkWiE175xb0ouEZg', -23.492979, -46.853894, 270, 0, [1, 2, 7], 'Des guérites et des barrières sous un toit de tuiles. On entre en voiture, après un contrôle.', 'Qui entre sans s’arrêter ? Qui doit donner son nom ?'],
    ['Alphaville, le mur côté avenue', 'SFXwFs7gb8R5pRP7oBTQpg', -23.488626, -46.854952, 200, 0, [0, 6, 7, 8], 'Un long mur blanc avec une clôture au‑dessus. La ville continue dehors, sans porte ni boutique.', 'À quoi ressemble la rue pour celui qui marche ?'],
    ['Cidade Jardim, des villas derrière leurs portails', 'gqQQS7PQ6Ofl-cjkjPQQHA', -23.590466, -46.698393, 0, 0, [0, 2, 8], 'Des portails pleins, des haies, beaucoup d’arbres. Personne dehors.', 'Où sont les habitants ?']] },
  mu: { n: 'Mumbai', l: [
    ['Dharavi, une rue du bidonville', 'gWNvUN8S1ulDcwRZDSrFng', 19.0436, 72.854647, 0, 1, [2, 4, 5, 6], 'Une rue étroite, des ateliers et des boutiques au rez‑de‑chaussée, des logements au‑dessus.', 'Habiter et travailler au même endroit : quels avantages, quels dangers ?'],
    ['Dharavi, le long de 60 Feet Road', '_KD9RlrK2tsEthTaofji7Q', 19.040678, 72.850738, 45, 1, [4, 7], 'Des maisons à étage serrées, des bâches bleues contre la pluie, des camions de livraison.', 'À quoi voit‑on que Dharavi produit et vend ?'],
    ['Dharavi, une cour', '_bv7230OLcK_oc-qko21ZA', 19.046532, 72.852234, 90, 1, [2, 5, 7], 'Une cour de terre où l’on passe, où l’on range, où l’on se retrouve.', 'Quel espace public reste‑t‑il quand chaque mètre compte ?'],
    ['Bandra Est, Kherwadi Road', 'ZTAZ3Dd1AsZUdMSicp5jCw', 19.058026, 72.84199, 0, 1, [4, 5, 6, 8], 'La foule marche sur la chaussée. Boutiques en bas, logements ajoutés au‑dessus, câbles partout.', 'Le quartier d’affaires est à deux kilomètres. Qui y travaille, à votre avis ?'],
    ['Sakinaka, une rue du bidonville', 'H5yTIZ-xqhDZWXdN72e_tg', 19.096015, 72.890082, 0, 1, [4, 5, 6, 8], 'Des boutiques des deux côtés, des motos garées, juste la place de passer.', 'Comment les pompiers entreraient‑ils ici ?'],
    ['Altamount Road, une rue très chère', 'zdwjC_OR6SpE-PKZc5WHxw', 18.966426, 72.809084, 0, 0, [2, 5, 7], 'Un immense arbre, un portail, des voitures récentes. La rue reste étroite, mais ombragée.', 'Quels indices trahissent la richesse ? Sont‑ils tous visibles ?'],
    ['Altamount Road, au pied d’un immeuble', 'Y4P3JD4G9sEl11nfZjncnQ', 18.967951, 72.80994, 90, 0, [2, 7], 'Un muret de pierre, un jardin épais, de grands balcons.', 'Comparez les fenêtres et les balcons avec ceux de Dharavi.']] },
  mx: { n: 'Mexico', l: [
    ['Nezahualcóyotl, une banlieue populaire', 'yKJUPOahn5R8DxkDYvBSgg', 19.401075, -99.014059, 90, 1, [3, 8, 9], 'Des maisons bâties peu à peu : un mur peint, un étage en parpaing nu, un réservoir d’eau sur le toit.', 'Que raconte cet étage pas encore terminé ?'],
    ['Santa Fe, l’entrée d’une résidence fermée', 'FeaTLXBNEWcrsHpmM5OB3Q', 19.372853, -99.253407, 0, 0, [0, 1], 'Une barrière rouge et blanche. Un panneau sépare la file des visiteurs de celle des copropriétaires.', 'Pourquoi deux files ?'],
    ['Lomas de Chapultepec, un quartier très riche', 'E1GBv5xYhvMKg_AmPzgzvA', 19.42599, -99.213022, 0, 0, [0, 2, 7], 'Des garages fermés, des palmiers, des haies taillées. Peu de fenêtres sur la rue.', 'Pour qui cette rue est‑elle faite : le piéton ou la voiture ?'],
    ['Polanco, un quartier chic du centre', 'b_X1xwpVUlxonGGRDSD3Rw', 19.43297, -99.195706, 90, 0, [2, 3, 8], 'Un immeuble de verre à côté de maisons plus anciennes, sous de grands arbres.', 'Quels indices montrent que le quartier change ?']] } };
const HTML = `<div class="ohaut"><h1>Lire le paysage</h1><div class="kreg"><div class="seg" id="lville" role="group" aria-label="Ville">${Object.entries(V).map(([k, v]) => `<button data-v="${k}">${v.n}</button>`).join('')}</div></div></div>
<div class="fcorps"><div id="lscene" class="vuereelle"></div><aside><div id="lliste" role="group" aria-label="Lieux"></div><h2 id="lh"></h2><p id="lt"></p><div id="lmots" role="group" aria-label="Ce que je vois"></div><button class="go" id="lrev"></button><p id="lq" class="q"></p></aside></div>
<div class="seg" id="lou" role="group" aria-label="Point de vue"><button data-i="0">Au sol</button><button data-i="1">Depuis le satellite</button></div>`;
let v = 'sp', i = 0, haut = 0, vu = false, choix = new Set(), charge = '';
const lu = new Set();
function trace() {
  const L = V[v].l, l = L[i], k = v + i + haut; vu = lu.has(v + i);
  $('lville').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v == v)); $('lou').querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j == haut));
  $('lliste').innerHTML = L.map((x, j) => `<button data-i="${j}" aria-pressed="${j == i}" aria-label="Lieu ${j + 1}${lu.has(v + j) ? ', ' + x[0] : ''}" class="${lu.has(v + j) ? x[5] ? 'pop' : 'riche' : ''}">${j + 1}</button>`).join('');
  $('lh').textContent = vu ? l[0] : `Lieu ${i + 1} : quartier populaire ou privilégié ?`; $('lt').textContent = vu ? l[7] : 'Tournez la vue, puis touchez tout ce que vous voyez.';
  $('lmots').innerHTML = MOTS.map((m, j) => `<button data-i="${j}" aria-pressed="${choix.has(j)}" class="${vu && l[6].includes(j) ? 'oui' : ''}">${m}</button>`).join('');
  $('lrev').textContent = vu ? i < L.length - 1 ? 'Lieu suivant' : 'Revenir au premier lieu' : 'Comparer avec le relevé'; $('lq').textContent = vu ? l[8].replace(/ \?/g, '\u00a0?') : '';
  if (charge != k) { charge = k; $('lscene').replaceChildren((haut ? ciel(l[2], l[3], 1100) : rue(l[1], l[2], l[3], l[4]))(`${V[v].n}, lieu ${i + 1}`)) }
}
const va = (a, b) => { v = a; i = b; choix = new Set(); trace() };
export const vaPaysage = a => { if (V[a]) { v = a; i = 0; choix = new Set() } };
export function montrePaysage() { if (!$('lscene')) { $('paysage').innerHTML = HTML; $('lscene').after($('lou')); const s = document.createElement('div'); s.className = 'lboite'; $('lscene').before(s); s.append($('lscene'), $('lou'));
    $('lville').onclick = e => { const a = e.target.dataset.v; if (a) va(a, 0) }; $('lliste').onclick = e => { const b = e.target.dataset.i; if (b) va(v, +b) }; $('lou').onclick = e => { const b = e.target.dataset.i; if (b) { haut = +b; trace() } };
    $('lmots').onclick = e => { const b = e.target.dataset.i; if (!b) return; choix.has(+b) ? choix.delete(+b) : choix.add(+b); trace(); $('lmots').children[b].focus() }; $('lrev').onclick = () => { if (vu) va(v, (i + 1) % V[v].l.length); else { lu.add(v + i); trace() } } } trace() }
export function cachePaysage() { charge = ''; $('lscene')?.replaceChildren() }
export const contextePaysage = () => ({ t: `${lu.has(v + i) ? V[v].l[i][0] : 'Lieu ' + (i + 1)}, ${V[v].n}`, date: '', zone: $('lscene') });
