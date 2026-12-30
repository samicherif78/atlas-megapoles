// Moteur 3D de la leçon 2 : une seule scène WebGL, une ou deux villes côte à côte, même échelle, même année, même caméra.
import * as T from './lib/three.module.js';
import { soleilDir } from './soleil.js';

export const USAGES = { 1: ['Bureaux', '#10a5e0'], 2: ['Logements', '#ff4d2e'], 3: ['Hôtels et usages mixtes', '#ffc21a'], 5: ['Logement social', '#12a37f'] };
const EPOQUES = [[1945, '#8b5fd6', 'Avant 1945'], [1979, '#ff7fc0', '1945 à 1979'], [1999, '#19bfc6', '1980 à 1999'], [2009, '#ffc21a', '2000 à 2009'], [2100, '#ff4d2e', 'Depuis 2010']];
export { EPOQUES };

const JOUR = { ciel: '#dcebfa', sol: '#e6e4df', eau: '#74b3e0', parc: '#b3cba0', bati: '#fbfaf6' };
const NUIT = { ciel: '#3f6cbc', sol: '#1f3155', eau: '#071c4c', parc: '#144068', bati: '#5276bd' };

const lin = h => new T.Color(h);
const uniforms = () => ({ uAn: { value: 1900 }, uNuit: { value: 0 }, uMode: { value: 0 }, uSeuil: { value: 100 }, uSocial: { value: 0 }, uInd: { value: 0 }, uTex: { value: null }, uBat: { value: lin(JOUR.bati) },
  uE: { value: EPOQUES.map(e => lin(e[1])) }, uEA: { value: EPOQUES.map(e => e[0]) }, uU: { value: [1, 2, 3, 4, 5].map(k => lin(USAGES[k]?.[1] || '#8d93a6')) } });

const V_TETE = `attribute vec4 aB;attribute vec3 aI;uniform float uAn,uInd;uniform sampler2D uTex;varying float vH,vAn,vK,vU,vY,vPousse;
 float pousse(){float d=clamp((uAn-aB.x)/1.6+1.,0.,1.);d=1.-pow(1.-d,3.);if(aB.x<1.)d=1.;if(aB.y>1.)d*=1.-smoothstep(aB.y,aB.y+1.2,uAn);return d;}`;
const V_CORPS = `vPousse=pousse();vec3 transformed=vec3(position);transformed.y*=vPousse;if(uInd>.001){if(aI.x<100.)transformed.y*=max(0.,1.-uInd*1.6);transformed.y+=texelFetch(uTex,ivec2(int(aI.y+.5),0),0).a*uInd;if(aI.x<100.&&uInd>.6)vPousse=0.;}if(vPousse<.004)transformed=vec3(0.,-50.,0.);
 vH=aI.x;vAn=aB.x;vK=aB.z;vU=aB.w;vY=position.y*vPousse;`;

function materiau(u) {
  const m = new T.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V_TETE + 'varying vec3 vN2;varying vec3 vM;').replace('#include <begin_vertex>', V_CORPS + 'vN2=normal;vM=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uNuit,uMode,uSeuil,uAn,uSocial,uInd;uniform vec3 uBat,uE[5],uU[5];uniform float uEA[5];varying float vH,vAn,vK,vU,vY,vPousse;varying vec3 vN2,vM;
      float ha(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      vec3 teinte(){if(uMode<.5){for(int i=0;i<5;i++)if(vAn<=uEA[i]+.5)return uE[i];return uE[4];}int k=int(vK+.5);return k==0?vec3(.42,.45,.52):uU[k-1];}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      bool tour=vH>=uSeuil&&vAn>1.;vec3 c=uBat;
      if(tour)c=mix(mix(teinte(),vec3(1.),.06),mix(teinte(),vec3(1.),0.)*.34,uNuit);if(tour)c=mix(c,vec3(1.),uInd);else c*=.93+.07*smoothstep(0.,60.,vH);
      if(uSocial>.5&&vK>4.5)c=uU[4];
      float neuf=tour?1.-smoothstep(0.,5.,uAn-vAn):0.;
      float mur=1.-step(.5,vN2.y);
      vec2 f=vec2(vU/3.4,vY/3.7);vec2 g=fract(f),id=floor(f);float px=max(fwidth(f.x),fwidth(f.y));
      float vitre=step(.2,g.x)*step(g.x,.84)*step(.26,g.y)*step(g.y,.8)*mur;float net=1.-smoothstep(.35,1.1,px);
      c*=1.-(1.-uNuit)*mur*.16*mix(.36,vitre,net);
      c*=mix(1.,.72+.28*smoothstep(0.,26.,vY),mur);
      diffuseColor.rgb=c;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if(uNuit>.01){float al=step(tour?.42:.8,ha(id+floor(vM.xz/40.)));vec3 lum=tour?mix(teinte(),vec3(1.,.86,.62),.35):vec3(1.,.72,.42);
        float q=mix(tour?.42:.07,vitre*al,net);totalEmissiveRadiance+=(tour?mix(lum,teinte()*1.9,.6):lum)*q*uNuit*(tour?1.2:.6)*mur;
        if(tour)totalEmissiveRadiance+=teinte()*uNuit*mur*(.05+.85*smoothstep(.93,1.,vY/max(vH*vPousse,1.)));}
      if(tour)totalEmissiveRadiance+=teinte()*neuf*.28;`);
  };
  return m;
}
const VIDE = new T.DataTexture(new Float32Array(4), 1, 1, T.RGBAFormat, T.FloatType); VIDE.needsUpdate = true;
const matOmbre = u => { const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V_TETE).replace('#include <begin_vertex>', V_CORPS) }; return m };

// Lecture du fichier compact : contour, hauteur, base, année, fin, usage → murs et toits
function batir(buf) {
  const d = new DataView(buf), L = buf.byteLength; let o = 0, nm = 0, nb = 0;
  while (o < L) { const n = d.getUint8(o); nm += n; nb++; o += 14 + n * 4 }
  const maxV = nm * 5, P = new Float32Array(maxV * 3), N = new Int8Array(maxV * 3), B = new Float32Array(maxV * 4), I = new Float32Array(maxV * 3), ix = new Uint32Array(nm * 9);
  let v = 0, t = 0, zo = 0; o = 0;
  const pose = (x, y, z, nx, ny, nz, an, fin, k, u, h) => { P.set([x, y, z], v * 3); N.set([nx * 127, ny * 127, nz * 127], v * 3); B.set([an, fin, k, u], v * 4); I[v * 3] = h; I[v * 3 + 1] = zo; return v++ };
  while (o < L) {
    const n = d.getUint8(o), k = d.getUint8(o + 1), ta = d.getUint8(o + 2) / 100, h = d.getUint16(o + 4, true) / 10, b = d.getUint16(o + 6, true) / 10, an = d.getUint16(o + 8, true), fin = d.getUint16(o + 10, true); zo = d.getUint16(o + 12, true);
    o += 14; const p = []; let cx = 0, cz = 0;
    for (let i = 0; i < n; i++, o += 4) { const x = d.getInt16(o, true) / 4, z = -d.getInt16(o + 2, true) / 4; p.push([x, z]); cx += x / n; cz += z / n }
    // les morceaux hauts d'une tour (base > 0) comptent avec la tour entière
    const H = b > 0 ? Math.max(h, 101) : h; let u = 0;
    for (let i = 0; i < n; i++) {
      const [x, z] = p[i], [X, Z] = p[(i + 1) % n], l = Math.hypot(X - x, Z - z) || 1, nx = -(Z - z) / l, nz = (X - x) / l, r = 1 - ta, s = (a, c) => c + (a - c) * r;
      const a = pose(x, b, z, nx, 0, nz, an, fin, k, u, H), c = pose(X, b, Z, nx, 0, nz, an, fin, k, u + l, H), e = pose(s(X, cx), h, s(Z, cz), nx, 0, nz, an, fin, k, u + l, H), f = pose(s(x, cx), h, s(z, cz), nx, 0, nz, an, fin, k, u, H);
      ix.set([a, c, e, a, e, f], t); t += 6; u += l;
    }
    if (ta < .5) {
      const v0 = v; for (const [x, z] of p) pose(x, h, z, 0, 1, 0, an, fin, k, 0, H);
      for (const f of T.ShapeUtils.triangulateShape(p.map(([x, z]) => new T.Vector2(x, -z)), [])) { ix.set([v0 + f[0], v0 + f[1], v0 + f[2]], t); t += 3 }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P.subarray(0, v * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(N.subarray(0, v * 3), 3, true));
  g.setAttribute('aB', new T.BufferAttribute(B.subarray(0, v * 4), 4)); g.setAttribute('aI', new T.BufferAttribute(I.subarray(0, v * 3), 3)); g.setIndex(new T.BufferAttribute(ix.subarray(0, t), 1));
  g.boundingSphere = new T.Sphere(new T.Vector3(), 9000); return g;
}
const surface = (l, y, m) => { // anneaux [extérieur, trous…]
  const S = l.map(a => { const s = new T.Shape(a[0].map(p => new T.Vector2(...p))); s.holes = a.slice(1).map(h => new T.Path(h.map(p => new T.Vector2(...p)))); return s });
  const g = new T.ShapeGeometry(S); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); const o = new T.Mesh(g, m); o.receiveShadow = true; return o };

function blocs(zones) {
  const P = [], N = [], Z = [], ix = [], bord = [], bz = []; let v = 0;
  zones.forEach((zo, i) => { for (const p of zo.p) {
    const S = p.map(r => r.map(([x, y]) => new T.Vector2(x, y))), tous = S.flat(), v0 = v; for (const q of tous) { P.push(q.x, 1, -q.y); N.push(0, 1, 0); Z.push(i + 1); v++ }
    for (const f of T.ShapeUtils.triangulateShape(S[0], S.slice(1))) { const [a, b, c] = f.map(k => tous[k]); (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0 ? ix.push(v0 + f[0], v0 + f[1], v0 + f[2]) : ix.push(v0 + f[0], v0 + f[2], v0 + f[1]) }
    S.forEach((r, ri) => { const s = (T.ShapeUtils.isClockWise(r) ? -1 : 1) * (ri ? -1 : 1); r.forEach((a, k) => { const b = r[(k + 1) % r.length], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = s * (b.y - a.y) / l, nz = s * (b.x - a.x) / l;
      for (const [q, h] of [[a, 0], [b, 0], [b, 1], [a, 1]]) { P.push(q.x, h, -q.y); N.push(nx, 0, nz); Z.push(i + 1) } s > 0 ? ix.push(v, v + 1, v + 2, v, v + 2, v + 3) : ix.push(v, v + 2, v + 1, v, v + 3, v + 2); v += 4; bord.push(a.x, 1, -a.y, b.x, 1, -b.y); bz.push(i + 1, i + 1) }) });
  } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aZ', new T.Float32BufferAttribute(Z, 1)); g.setIndex(ix);
  const l = new T.BufferGeometry(); l.setAttribute('position', new T.Float32BufferAttribute(bord, 3)); l.setAttribute('aZ', new T.Float32BufferAttribute(bz, 1)); return [g, l];
}
const V_ZT = 'attribute float aZ;uniform sampler2D uTex;uniform float uInd;varying vec4 vZ;', V_ZC = 'vZ=texelFetch(uTex,ivec2(int(aZ+.5),0),0);vec3 transformed=position;transformed.y=position.y*vZ.a*uInd+.6;if(uInd<.004)transformed=vec3(0.,-60.,0.);';
const patch = (m, u, f) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V_ZT).replace('#include <begin_vertex>', V_ZC); if (f) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vZ;').replace('#include <color_fragment>', 'diffuseColor.rgb=vZ.rgb;') }; return m };
// Échelles communes aux deux villes ; hauteur proportionnelle à la valeur
export const INDIC = {
  l: { nom: 'Loyer', unite: { ny: '$', lo: '£' }, max: 3500, min: 800, haut: 430, pal: ['#fde9c9', '#fbb878', '#f0713f', '#c42a35', '#7a1238'] },
  m: { nom: 'Habitants modestes', unite: { ny: '%', lo: '%' }, max: 45, min: 3, haut: 430, pal: ['#fdebf6', '#f3b6da', '#dd6db4', '#a52a86', '#571054'] },
  r: { nom: 'Revenu', unite: { ny: '$', lo: '£' }, max: { ny: 220000, lo: 80000 }, min: { ny: 25000, lo: 25000 }, haut: 430, pal: ['#eef0ff', '#b9c3ff', '#7486f2', '#3c46c4', '#1e1f7a'] } };
const borne = (o, c) => typeof o == 'object' ? o[c] : o;
export const teinteInd = (k, c, v) => { const d = INDIC[k], t = Math.min(1, Math.max(0, (v - borne(d.min, c)) / (borne(d.max, c) - borne(d.min, c)))) * (d.pal.length - 1), i = Math.min(d.pal.length - 2, Math.floor(t)); return new T.Color(d.pal[i]).lerp(new T.Color(d.pal[i + 1]), t - i) };

async function charge(url, avance) {
  const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status);
  const l = r.body.getReader(), m = []; let n = 0; for (;;) { const { done, value } = await l.read(); if (done) break; m.push(value); n += value.length; avance(value.length) }
  const b = new Uint8Array(n); let o = 0; for (const c of m) { b.set(c, o); o += c.length } return b.buffer;
}

export class Carte {
  constructor(hote, noms) {
    this.hote = hote; this.noms = noms; this.villes = {}; this.ordre = ['lo', 'ny']; this.an = 1900; this.nuit = 1; this.nuitVisee = 1; this.mode = 0; this.heure = 15; this.dec = 0; this.pd = null; this.kp = 0; this.kv = 0;
    const r = this.r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; r.setScissorTest(true); r.toneMapping = T.NoToneMapping; hote.prepend(r.domElement);
    this.dpr = Math.min(devicePixelRatio || 1, 1.75);
    this.cam = new T.PerspectiveCamera(34, 1, 20, 60000);
    this.vue = { x: 0, z: 0, d: 9000, a: 0, i: 58 }; this.cible = null; this.sale = true; this.lent = 0;
    new ResizeObserver(() => this.taille()).observe(hote); this.taille(); this.gestes(); this.boucle = this.boucle.bind(this); requestAnimationFrame(this.boucle);
  }
  async ville(c, avance = () => {}) {
    if (this.villes[c]) return this.villes[c];
    const [buf, js] = await Promise.all([charge(`data/${c}.bin`, avance), charge(`data/${c}.json`, avance).then(b => JSON.parse(new TextDecoder().decode(b)))]);
    const u = uniforms(), s = new T.Scene(), m = {}; for (const k of ['sol', 'eau', 'parc']) m[k] = new T.MeshLambertMaterial({ color: JOUR[k] });
    const g = batir(buf), bat = new T.Mesh(g, materiau(u)); bat.customDepthMaterial = matOmbre(u); bat.castShadow = bat.receiveShadow = true; bat.frustumCulled = false; s.add(bat);
    const [x0, y0, x1, y1] = js.b, soc = new T.Mesh(new T.BoxGeometry(x1 - x0, 160, y1 - y0), m.sol); soc.position.set((x0 + x1) / 2, -81, -(y0 + y1) / 2); soc.receiveShadow = true;
    s.add(soc, surface(js.eau, .4, m.eau), surface(js.parcs, 0, m.parc));
    const amb = new T.HemisphereLight('#ffffff', '#b9c3c9', 1.9), sol = new T.DirectionalLight('#fff3df', 2.4); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); sol.shadow.bias = -.0006; sol.shadow.normalBias = 3; s.add(amb, sol, sol.target);
    s.fog = new T.Fog(0, 14000, 34000);
    const dq = new T.Mesh(new T.SphereGeometry(95, 24, 16), new T.MeshBasicMaterial({ color: '#fff6c9', fog: false })), k2 = document.createElement('canvas'); k2.width = k2.height = 128; const g2 = k2.getContext('2d'), gr = g2.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,225,120,.95)'); gr.addColorStop(.3, 'rgba(255,214,90,.42)'); gr.addColorStop(1, 'rgba(255,214,90,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
    const ha = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(k2), fog: false, transparent: true, depthWrite: false })); ha.scale.set(1500, 1500, 1); dq.visible = ha.visible = false;
    const pin = new T.Mesh(new T.ConeGeometry(26, 90, 20), new T.MeshBasicMaterial({ color: '#ffd23f', fog: false })); pin.rotation.x = Math.PI; pin.visible = false; s.add(dq, ha, pin);
    const V = this.villes[c] = { c, u, s, m, dq, ha, pin, buf, amb, sol, js, noms: [] };
    for (const t of js.tours) { const e = document.createElement('span'); e.className = 'nom'; e.append(Object.assign(document.createElement('i'), { textContent: t.n })); e.hidden = true; this.noms.append(e); V.noms.push({ ...t, e }) }
    if (!this.pj) this.pj = await charge('data/projets.json', () => {}).then(b => JSON.parse(new TextDecoder().decode(b)));
    // projets : volumes simples, pleins si le chantier a commencé, transparents sinon
    const G = V.proj = new T.Group(); G.visible = false; V.mp = [new T.MeshBasicMaterial({ transparent: true, opacity: .93 }), new T.MeshBasicMaterial({ transparent: true, opacity: .34, depthWrite: false }), new T.LineBasicMaterial({})];
    for (const p of this.pj[c]) { const l = c == 'ny' ? 44 : 38, g = new T.BoxGeometry(l, p.h, l), o = new T.Group(); o.add(new T.Mesh(g, V.mp[p.s == 'c' ? 0 : 1]), new T.LineSegments(new T.EdgesGeometry(g), V.mp[2])); o.position.set(p.x, p.h / 2 + .5, p.z); if (c == 'ny') o.rotation.y = -29 * Math.PI / 180; G.add(o);
      const e = document.createElement('span'); e.className = 'nom projet'; e.append(Object.assign(document.createElement('i'), { textContent: p.n + ', ' + p.h + ' m' })); e.hidden = true; this.noms.append(e); V.noms.push({ ...p, n: p.n + ', ' + p.h + ' m', y: 0, projet: 1, e }) } s.add(G);
    this.ombre(); this.sale = true; return V;
  }
  projets(v) { this.pjv = v; for (const c in this.villes) this.villes[c].u.uSeuil.value = v ? 9999 : 100; this.sale = true }
  photo() { this.pd ? this.dessinePied() : this.dessine(); return this.r.domElement }
  repere(c, l) { const V = this.villes[c]; if (!V) return; V.noms = V.noms.filter(n => !n.lieu || (n.e.remove(), 0)); for (const t of l) { const e = document.createElement('span'); e.className = 'nom lieu'; e.append(Object.assign(document.createElement('i'), { textContent: t.n })); this.noms.append(e); V.noms.push({ ...t, h: t.h || 60, y: 0, lieu: 1, e }) } this.sale = true }
  affiche(l) { this.ordre = l; for (const c in this.villes) if (!l.includes(c)) for (const n of this.villes[c].noms) n.e.hidden = true; this.ombre(); this.sale = true }
  annee(a) { if (a == this.an) return; const saut = Math.floor(a * 3) != Math.floor(this.an * 3); this.an = a; for (const c in this.villes) this.villes[c].u.uAn.value = a; if (saut) this.maj = true; this.sale = true }
  couleur(m) { this.mode = m; this.sale = true } social(v) { this.soc = v; this.sale = true }
  lumiere(n) { this.nuitVisee = n; this.sale = true }
  // Soleil vrai : heure solaire et déclinaison selon la saison
  soleil(h, dec = 0) { this.heure = h; this.dec = dec; this.ombre(); this.sale = true }
  ombre() {
    for (const c in this.villes) {
      const V = this.villes[c], [est, haut, sud] = soleilDir(c, this.heure, this.dec); V.dir = [est, haut, sud];
      const R = this.pd && this.kv ? 850 : Math.min(5600, Math.max(1100, this.vue.d * .62)), cx = this.vue.x, cz = this.vue.z, L = V.sol; L.target.position.set(cx, 0, cz); L.position.set(cx + est * 9000, Math.max(.05, haut) * 9000, cz + sud * 9000); L.shadow.normalBias = R < 900 ? .6 : 3; L.target.updateMatrixWorld();
      const k = L.shadow.camera; k.left = k.bottom = -R; k.right = k.top = R; k.near = 100; k.far = 19000; k.updateProjectionMatrix(); V.R = R; V.ox = cx; V.oz = cz;
    } this.maj = true;
  }
  async zones(c) {
    const V = this.villes[c]; if (V.z) return V.z; const b = await charge(`data/zones_${c}.json`, () => {}), z = JSON.parse(new TextDecoder().decode(b)), [g, l] = blocs(z.zones), n = z.zones.length + 1;
    V.tex = new Float32Array(n * 4); const t = V.u.uTex.value = new T.DataTexture(V.tex, n, 1, T.RGBAFormat, T.FloatType); t.needsUpdate = true;
    const m = new T.Mesh(g, patch(new T.MeshLambertMaterial(), V.u, 1)), k = new T.LineSegments(l, patch(new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55 }), V.u)); m.customDepthMaterial = patch(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), V.u); m.castShadow = m.receiveShadow = true; m.frustumCulled = k.frustumCulled = false; V.s.add(m, k); return V.z = z;
  }
  // k : 'l' loyer, 'm' modestes, 'r' revenu, null : bâti. i : rang de date, fractionnaire pendant la transition
  indic(k, i = 0) { if (k) { this.ik = k; this.ii = i } this.indVise = k ? 1 : 0; this.peint(); this.sale = this.maj = true }
  peint() { const k = this.ik; if (!k) return; const d = INDIC[k];
    for (const c in this.villes) { const V = this.villes[c]; if (!V.z) continue; const nd = V.z.dates[k].length, q = Math.min(nd - 1, this.ii), a = Math.floor(q), f = q - a;
      V.z.zones.forEach((z, j) => { const x = z[k][a], y = z[k][Math.min(nd - 1, a + 1)] ?? x, v = x == null ? (f > 0 ? y : null) : x + ((y ?? x) - x) * f, o = (j + 1) * 4; if (v == null) { V.tex.set([.62, .64, .66, 4], o); return }
        const t = teinteInd(k, c, v); V.tex[o] = t.r; V.tex[o + 1] = t.g; V.tex[o + 2] = t.b; V.tex[o + 3] = Math.max(4, v / borne(d.max, c) * d.haut) }); V.u.uTex.value.needsUpdate = true } }
  // Vue au sol : p = { c, x, z, cap, pit, ans } ; la même rue à deux dates, côte à côte
  pied(p) { this.pd = p && { fov: 72, ...p }; this.kp = 0; this.kv = 0; for (const c in this.villes) { const V = this.villes[c]; V.dq.visible = V.ha.visible = V.pin.visible = false; if (p) for (const n of V.noms) n.e.hidden = true; if (!p) V.u.uAn.value = this.an } this.ombre(); this.sale = true }
  niveau(k) { this.kv = k; this.ombre(); this.sale = true }
  va(v, ms = 1800) { this.vol = { de: { ...this.vue }, a: { ...this.vue, ...v }, t0: performance.now(), ms: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : ms }; const d = this.vol.a.a - this.vol.de.a; this.vol.a.a -= Math.round(d / 360) * 360; this.sale = true }
  taille() { const { clientWidth: w, clientHeight: h } = this.hote; if (!w || !h) return; this.w = w; this.h = h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h); this.sale = true }
  gestes() {
    const e = this.r.domElement, P = new Map(); let pince = 0; e.style.touchAction = 'none'; e.tabIndex = 0; e.setAttribute('aria-label', 'Maquette 3D. Glisser pour se déplacer, clic droit pour tourner, molette pour s’approcher.');
    const bouge = (dx, dy) => { if (this.pd && this.kv) return regarde(dx, dy); const v = this.vue, k = v.d * .62 / this.h, a = v.a * Math.PI / 180; v.x -= (dx * Math.cos(a) + dy * Math.sin(a) / .8) * k; v.z -= (-dx * Math.sin(a) + dy * Math.cos(a) / .8) * k; this.borne() };
    const regarde = (dx, dy) => { this.pd.cap -= dx * .14; this.pd.pit = Math.min(80, Math.max(-12, this.pd.pit + dy * .12)); this.sale = true };
    const tourne = (dx, dy) => { if (this.pd && this.kv) return regarde(dx, dy); this.vue.a -= dx * .3; this.vue.i = Math.min(86, Math.max(8, this.vue.i - dy * .22)); this.sale = true };
    e.addEventListener('contextmenu', q => q.preventDefault());
    e.addEventListener('pointerdown', q => { this.vol = null; this.touche?.(); P.set(q.pointerId, [q.clientX, q.clientY]); e.setPointerCapture(q.pointerId) });
    const fin = q => { P.delete(q.pointerId); pince = 0; this.ombre(); this.sale = true }; e.addEventListener('pointerup', fin); e.addEventListener('pointercancel', fin);
    e.addEventListener('pointermove', q => { const p = P.get(q.pointerId); if (!p) return; const dx = q.clientX - p[0], dy = q.clientY - p[1]; P.set(q.pointerId, [q.clientX, q.clientY]);
      if (P.size == 2) { const [a, b] = [...P.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pince) { this.zoome(pince / l); tourne(dx / 2, dy / 2) } pince = l } else (q.buttons & 2 || q.shiftKey || q.ctrlKey) ? tourne(dx, dy) : bouge(dx, dy); this.sale = true });
    e.addEventListener('wheel', q => { q.preventDefault(); this.vol = null; this.touche?.(); this.zoome(Math.exp(Math.max(-60, Math.min(60, q.deltaY)) * .0022)); clearTimeout(this.tz); this.tz = setTimeout(() => { this.ombre(); this.sale = true }, 180) }, { passive: false });
    e.addEventListener('keydown', q => { const k = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[q.key]; if (k) { q.shiftKey ? tourne(-k[0], -k[1]) : bouge(...k); q.preventDefault() } else if ('+='.includes(q.key)) this.zoome(.85); else if (q.key == '-') this.zoome(1.18) });
  }
  zoome(k) { if (this.pd && this.kv) { this.pd.fov = Math.min(95, Math.max(28, this.pd.fov * k)); this.sale = true; return } this.vue.d = Math.min(17000, Math.max(450, this.vue.d * k)); this.sale = true }
  borne() { this.vue.x = Math.min(5800, Math.max(-5800, this.vue.x)); this.vue.z = Math.min(5600, Math.max(-5600, this.vue.z)); this.sale = true }
  boucle(t) {
    requestAnimationFrame(this.boucle); if (!this.w || this.hote.hidden || !this.hote.offsetParent && getComputedStyle(this.hote).position != 'fixed') return;
    const dt = Math.min(100, t - (this.t || t)); this.t = t; this.tour?.(dt);
    if (this.vol) { const { de, a, t0, ms } = this.vol, k = Math.min(1, Math.max(0, t - t0) / ms), q = k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; for (const p in a) this.vue[p] = de[p] + (a[p] - de[p]) * q; if (k == 1) { this.vol = null; this.ombre() } this.sale = true }
    if (Math.abs(this.nuit - this.nuitVisee) > .002) { this.nuit += Math.sign(this.nuitVisee - this.nuit) * Math.min(Math.abs(this.nuitVisee - this.nuit), dt / 1100); this.sale = true }
    const iv = this.indVise || 0; this.ind ??= 0; if (Math.abs(this.ind - iv) > .001) { this.ind += Math.sign(iv - this.ind) * Math.min(Math.abs(iv - this.ind), dt / 1200); this.sale = this.maj = true }
    if (this.pd && this.kp != this.kv) { this.kp += Math.sign(this.kv - this.kp) * Math.min(Math.abs(this.kv - this.kp), dt / (matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 2600)); this.sale = true }
    if (!this.sale) return; this.sale = false; this.pd ? this.dessinePied() : this.dessine();
    // qualité adaptée à la machine : on baisse la finesse si l'image traîne
    if (dt > 45 && dt < 100) { if (++this.lent > 25 && this.dpr > .8) { this.dpr = Math.max(.75, this.dpr * .8); this.lent = 0; this.taille() } } else this.lent = Math.max(0, this.lent - 1);
  }
  dessine() {
    const l = this.ordre.filter(c => this.villes[c]), n = l.length, haut = this.w < this.h * .9 && n == 2, v = this.vue, a = v.a * Math.PI / 180, i = v.i * Math.PI / 180, q = this.nuit;
    const C = this.cam; C.position.set(v.x + Math.sin(a) * Math.sin(i) * v.d, Math.cos(i) * v.d, v.z + Math.cos(a) * Math.sin(i) * v.d); C.lookAt(v.x, 0, v.z); C.near = v.d / 60; C.far = v.d + 26000;
    this.hote.style.setProperty('--nuit', q.toFixed(3)); const mix = (k, o) => o.set(JOUR[k]).lerp(new T.Color(NUIT[k]), q);
    l.forEach((c, j) => {
      const V = this.villes[c], w = haut ? this.w : this.w / n, h = haut ? this.h / n : this.h, x = haut ? 0 : j * w, y = haut ? (n - 1 - j) * h : 0;
      C.aspect = w / h; C.fov = n == 2 && !haut ? 40 : 34; C.updateProjectionMatrix(); C.updateMatrixWorld();
      const u = V.u; u.uNuit.value = q; u.uInd.value = V.z ? (this.ind || 0) : 0; if (!u.uTex.value) u.uTex.value = VIDE; u.uMode.value = this.mode; u.uSocial.value = this.soc ? 1 : 0; mix('bati', u.uBat.value); for (const k of ['sol', 'eau', 'parc']) mix(k, V.m[k].color);
      if (V.proj) { V.proj.visible = !!this.pjv; for (const m of V.mp) m.color.set('#3a74b8').lerp(new T.Color('#ffffff'), q); V.mp[2].color.set('#101d38').lerp(new T.Color('#ffffff'), q); } mix('ciel', V.s.fog.color); V.s.fog.near = v.d + 2000; V.s.fog.far = v.d + 13000; V.amb.intensity = 1.75 - q * .25; V.sol.color.set('#fff3df'); V.sol.intensity = 1.9 * (1 - q) + .16 * q;
      this.r.setViewport(x, y, w, h); this.r.setScissor(x, y, w - (n == 2 && !haut && !j ? 3 : 0), h); if (this.maj) this.r.shadowMap.needsUpdate = true; this.r.render(V.s, C);
      this.place(V, x, haut ? j * h : 0, w, h);
    }); this.maj = false;
  }
  dessinePied() {
    const p = this.pd, V = this.villes[p.c]; if (!V) return; V.proj.visible = false; const v = this.vue, r = Math.PI / 180, a = v.a * r, i = v.i * r, k = this.kp, e = k * k * (3 - 2 * k), n = p.ans.length, haut = this.w < this.h * .9, C = this.cam;
    const O = new T.Vector3(v.x + Math.sin(a) * Math.sin(i) * v.d, Math.cos(i) * v.d, v.z + Math.cos(a) * Math.sin(i) * v.d), E = new T.Vector3(p.x, 1.7, p.z), D = new T.Vector3(Math.sin(p.cap * r) * Math.cos(p.pit * r), Math.sin(p.pit * r), -Math.cos(p.cap * r) * Math.cos(p.pit * r)), B = new T.Vector3(v.x, 0, v.z);
    // on descend d'abord vers la rue, puis on relève la tête
    C.position.lerpVectors(O, E, 1 - (1 - e) ** 1.6); const S = B.clone().sub(O).normalize().lerp(D, e ** 1.4).normalize(); C.lookAt(C.position.clone().add(S)); C.near = Math.max(.6, C.position.y / 60); C.far = 30000;
    this.hote.style.setProperty('--nuit', 0); const lum = Math.min(1, Math.max(0, V.dir[1] * 5)), u = V.u; u.uNuit.value = 0; u.uInd.value = 0; if (!u.uTex.value) u.uTex.value = VIDE; u.uMode.value = 0; u.uSocial.value = 0; u.uBat.value.set(JOUR.bati); for (const q of ['sol', 'eau', 'parc']) V.m[q].color.set(JOUR[q]);
    V.s.fog.color.set(JOUR.ciel); V.s.fog.near = 1800 + O.y * (1 - e); V.s.fog.far = 9000 + O.y * (1 - e) * 3; V.amb.intensity = .55 + .75 * lum; V.sol.intensity = 3.1 * lum; V.sol.color.set('#ffb26b').lerp(new T.Color('#fff3df'), Math.min(1, V.dir[1] * 2.4));
    const d = new T.Vector3(...V.dir); V.dq.visible = V.ha.visible = k > .6 && V.dir[1] > .02; V.dq.position.copy(C.position).addScaledVector(d, 5200); V.ha.position.copy(C.position).addScaledVector(d, 5150); V.pin.visible = k < .55; V.pin.position.set(p.x, 60 + v.d * .012, p.z); V.pin.scale.setScalar(v.d / 2600);
    p.ans.forEach((an, j) => { const w = haut ? this.w : this.w / n, h = haut ? this.h / n : this.h, x = haut ? 0 : j * w, y = haut ? (n - 1 - j) * h : 0; C.aspect = w / h; C.fov = 38 + (p.fov - 38) * e; C.updateProjectionMatrix(); C.updateMatrixWorld(); u.uAn.value = an;
      this.r.setViewport(x, y, w, h); this.r.setScissor(x, y, w - (!haut && j < n - 1 ? 4 : 0), h); this.r.shadowMap.needsUpdate = true; this.r.render(V.s, C) }); this.maj = false;
  }
  place(V, x, y, w, h) { // étiquettes : les plus hautes d'abord, sans chevauchement
    const p = new T.Vector3(), pris = [], max = w > 900 ? 9 : 6; let n = 0;
    for (const t of [...V.noms].sort((a, b) => (b.lieu || 0) - (a.lieu || 0) || (b.projet || 0) - (a.projet || 0) || b.h - a.h)) {
      let ok = t.lieu || (t.projet ? this.pjv : !this.pjv) && t.y <= this.an && !(t.fin && t.fin < this.an) && n < max && !this.muet;
      if (ok) { p.set(t.x, t.h + (this.ind || 0) * 250, t.z).project(this.cam); const X = x + (p.x + 1) / 2 * w, Y = y + (1 - p.y) / 2 * h, L = t.n.length * 7.8 + 22;
        ok = p.z < 1 && X - L / 2 > x + 8 && X + L / 2 < x + w - 8 && Y > y + 60 && Y < y + h - 40 && !pris.some(r => Math.abs(r[0] - X) < (r[2] + L) / 2 && Math.abs(r[1] - Y) < 30) && !(this.exclu?.(X, Y, L));
        if (ok) { pris.push([X, Y, L]); if (!t.lieu) n++; t.e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)` } }
      t.e.hidden = !ok;
    }
  }
}
