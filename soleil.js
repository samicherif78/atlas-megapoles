// Ensoleillement en un point : on tire un rayon vers le soleil et on regarde s'il rencontre un bâtiment.
const R = Math.PI / 180;
export const SAISONS = { hiver: ['21 décembre', -23.44], equinoxe: ['21 septembre', 0], ete: ['21 juin', 23.44] };
// Direction du soleil : x vers l'est, y vers le haut, z vers le sud. Heure solaire.
export function soleilDir(c, h, dec = 0) {
  const la = (c == 'ny' ? 40.75 : 51.5) * R, d = dec * R, H = (h - 12) * 15 * R;
  return [-Math.cos(d) * Math.sin(H), Math.sin(la) * Math.sin(d) + Math.cos(la) * Math.cos(d) * Math.cos(H), -(Math.cos(la) * Math.sin(d) - Math.sin(la) * Math.cos(d) * Math.cos(H))];
}
export function lireBati(buf) {
  const d = new DataView(buf), l = []; let o = 0;
  while (o < buf.byteLength) { const n = d.getUint8(o), b = { k: d.getUint8(o + 1), t: d.getUint8(o + 2) / 100, h: d.getUint16(o + 4, true) / 10, b: d.getUint16(o + 6, true) / 10, an: d.getUint16(o + 8, true), fin: d.getUint16(o + 10, true), p: [], x: 0, z: 0, r: 0 }; o += 14;
    for (let i = 0; i < n; i++, o += 4) { const x = d.getInt16(o, true) / 4, z = -d.getInt16(o + 2, true) / 4; b.p.push([x, z]); b.x += x / n; b.z += z / n } for (const [x, z] of b.p) b.r = Math.max(b.r, Math.hypot(x - b.x, z - b.z)); l.push(b) }
  return l;
}
export const autour = (l, x, z, r = 2200) => l.filter(b => { const d = Math.hypot(b.x - x, b.z - z) - b.r; return d < r && b.h > d * .06 });
export const dedans = (b, x, z) => { let c = false; for (let i = 0, j = b.p.length - 1; i < b.p.length; j = i++) { const [a, e] = b.p[i], [f, g] = b.p[j]; if ((e > z) != (g > z) && x < (f - a) * (z - e) / (g - e) + a) c = !c } return c };
export function auSoleil(l, x, y, z, an, [dx, dy, dz]) {
  if (dy < .03) return false; const n = Math.hypot(dx, dz) || 1e-6, ux = dx / n, uz = dz / n, pente = dy / n;
  for (const b of l) {
    if (b.an > an || b.fin && b.fin <= an) continue; const X = b.x - x, Z = b.z - z, s = X * ux + Z * uz; if (s < -b.r || Math.abs(X * uz - Z * ux) > b.r || y + (s - b.r) * pente > b.h) continue;
    let t0 = 1e9, t1 = -1e9; for (let i = 0; i < b.p.length; i++) { const [ax, az] = b.p[i], [bx, bz] = b.p[(i + 1) % b.p.length], ex = bx - ax, ez = bz - az, D = ux * ez - uz * ex; if (Math.abs(D) < 1e-9) continue; const t = ((ax - x) * ez - (az - z) * ex) / D, q = ((ax - x) * uz - (az - z) * ux) / D; if (q >= 0 && q <= 1) { t0 = Math.min(t0, t); t1 = Math.max(t1, t) } }
    if (t1 < .05 || t0 > 1e8) continue; t0 = Math.max(0, t0); if (b.t > .5) { t0 = t1 = (t0 + t1) / 2 } if (y + t0 * pente < b.h && y + t1 * pente > b.b) return false;
  } return true;
}
// Une case tous les dixièmes d'heure : 0 nuit, 1 ombre, 2 soleil
export function journee(c, l, x, y, z, an, dec) { const o = []; for (let i = 40; i < 200; i++) { const d = soleilDir(c, i / 10 + .05, dec); o.push(d[1] < .03 ? 0 : auSoleil(l, x, y, z, an, d) ? 2 : 1) } return o }
