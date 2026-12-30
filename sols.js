/* Couches communes aux cartes de l’étalement : une valeur par carré de 100 m */
export const CADRE = { sh: { c: [121.42, 31.24], w: 140, h: 100, ox: 0, oy: 50 }, la: { c: [-117.95, 34.2], w: 170, h: 130, ox: 150, oy: 400 } };
export const pixels = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height) };
const S = {}; export const sol = c => S[c] ??= pixels(`img/sol_${c}.png`);   // rouge : année + 5 depuis 1985, 250 = eau ; vert : autoroutes ou zones industrielles
/* couleur d’un carré selon l’année où il a été bâti */
export const teinte = a => { if (a <= 1985) return [255, 210, 63]; const f = (a - 1986) / 29; return [255 - 31 * f, 106 - 96 * f, 60 - 26 * f] };
export const place = (c, lo, la) => ({ x: (lo - CADRE[c].c[0]) * Math.cos((la + CADRE[c].c[1]) / 2 * Math.PI / 180) * 111.32, z: -(la - CADRE[c].c[1]) * 110.95 });
