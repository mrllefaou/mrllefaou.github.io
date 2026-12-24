'use strict';
/* ---------- Monde 4 : la carte de l'Observatoire des Angles ----------
   Une colline à part, la nuit, posée encore plus loin que l'Imprimerie (décalage OA en z) et construite au premier voyage.
   Tout monte vers le nord, de terrasse en terrasse : la gare et la Grand-Place, la rue Haute, la terrasse des Lunettes et son mirador,
   le jardin des Girouettes, la passerelle au-dessus du ravin, le belvédère, puis le parvis du grand observatoire et son toboggan.
   TERR4 : les terrasses [x1, x2, z nord, z sud, hauteur]. ESC4 : les escaliers entre elles, du pied (a) au sommet (b).
   Ce fichier : les mesures, le terrain, le sol peint, les pièces de décor et les décors de combat. La construction est dans pente-douce.js.
   Tout ce qui est dans M.penche s'incline du même côté tant que le Cristal des Angles n'est pas revenu. Les coordonnées sont locales. */
const OA = 3000, MW4 = 176, MD4 = 124;
const TERR4 = {
  gare: [-84, -14, 31.5, 45, .4], rue: [-62, -4, 15, 25.5, 3.8], lunettes: [-18, 30, -5, 9.5, 7.4], mirador: [-34, -23, -4, 7, 9.8], jardin: [34.5, 74, -1, 17, 9.2], creux: [49, 63, 23, 33, 6.2],
  belvedere: [26, 70, -27, -14.5, 15], balcon: [73.5, 83, -26.5, -16, 16.6], parvis: [-14, 36, -47, -37, 20.4], toit: [-31, -18, -47, -37.5, 22]
};
const ESC4 = [ // nom, sens, milieu, demi-largeur, pied, sommet, hauteurs
  { id: 'place', ax: 'z', c: -22, l: 2.3, a: 31.5, b: 25.5, y0: .4, y1: 3.8 }, { id: 'rue', ax: 'z', c: -10, l: 2.3, a: 15, b: 9.5, y0: 3.8, y1: 7.4 }, { id: 'mirador', ax: 'x', c: 1.5, l: 1.7, a: -18, b: -23, y0: 7.4, y1: 9.8 },
  { id: 'jardin', ax: 'x', c: 4, l: 2.4, a: 30, b: 34.5, y0: 7.4, y1: 9.2, ouvre: 4 }, { id: 'creux', ax: 'z', c: 56, l: 1.8, a: 23, b: 17, y0: 6.2, y1: 9.2 }, { id: 'pont', ax: 'z', c: 50, l: 1.45, a: -1, b: -14.5, y0: 9.2, y1: 15, ouvre: 6 },
  { id: 'balcon', ax: 'x', c: -21, l: 1.7, a: 70, b: 73.5, y0: 15, y1: 16.6 }, { id: 'grue', ax: 'z', c: 31, l: 2.4, a: -27, b: -37, y0: 15, y1: 20.4, ouvre: 9 }, { id: 'toit', ax: 'x', c: -42, l: 1.7, a: -14, b: -18, y0: 20.4, y1: 22 }
];
ESC4.forEach(e => { e.long = Math.abs(e.b - e.a); e.n = Math.round((e.y1 - e.y0) / .2); e.ang = Math.atan2(e.y1 - e.y0, e.long) * 180 / Math.PI; });
const escalier4 = id => ESC4.find(e => e.id === id), dansEsc = (x, z, m = 0, bout = 0) => ESC4.find(e => { const [s, k] = e.ax === 'z' ? [z, x] : [x, z], t = (s - e.a) / (e.b - e.a) * e.long; return Math.abs(k - e.c) < e.l + m && t > -bout && t < e.long + bout; }), tEsc = (e, x, z) => clamp(((e.ax === 'z' ? z : x) - e.a) / (e.b - e.a), 0, 1);
const CHEMINS4 = [[[-74, 38.4], [-22, 38.4], [-22, 32]], [[-22, 25], [-22, 21.8], [-59, 21.8]], [[-22, 21.8], [-10, 21.8], [-10, 15.4]], [[-10, 9], [-10, 4.4], [29, 4]], [[-10, 3.4], [-17.6, 1.5]], [[-23.4, 1.5], [-31, 1.5]], [[3, 4], [3, .4]], [[35, 4], [43, 6.4], [50, 5], [50, -.6]], [[50, 5], [56, 9], [56, 16.6]], [[43, 6.4], [68, 8]], [[56, 23.4], [56, 29], [60, 30]], [[50, -15], [50, -19.6], [31, -21], [31, -26.6]], [[50, -19.6], [69.6, -21]], [[73.8, -21], [79, -21]], [[31, -37.4], [31, -41.4], [4, -41.4], [4, -43]], [[4, -41.4], [-13.6, -42]], [[-18.4, -42], [-26, -42]]];
const SEG4 = CHEMINS4.flatMap(p => p.slice(1).map((b, i) => [...p[i], ...b])), chemin4 = (x, z) => SEG4.reduce((m, s) => Math.min(m, dSeg(x, z, ...s)), 1e9);
const LO = { // lieux
  wagon: [-72, 33.2], quai: [-72, 36], gare: [-61.4, 33.6], lunetier: [-42.4, 33.6], auberge: [-31.6, 33.8], portail1: [30.2, 4], sextant: [-46, 42.2], bras: [2, -2.6], pont: { x: 50, z0: -1, z1: -14.5 }, tour: [4, -52], praline: [79.4, -23.6],
  steles: [[-14.6, 24], [-14, 6.6], [24, 7.4], [39, 13.6], [44, -25], [24, -45], [-25.6, 5.4]], cristaux: [[-6.4, 23.4], [33.6 + 4.4, 1], [62, -25], [15, -45]], lunettes: [[-14.6, -2.4], [-29.6, 1.2], [20, -2.6]],
  coffres: [[-20, 43], [60.6, 25.4], [-29.4, -45], [-32, 5.4], [-81.6, 43], [-59.6, 23.6], [71.6, 14.4], [68, -16.4], [81.6, -18], [-12, -45.4]], plume: [51.4, 31], cordee: [40, -17.4], scie: [-9, -40], carte: [-27, -2.4], glisse: [-27.6, -39.4]
};
/* La pente naturelle de la colline, du sud au nord */
const PENTE4 = [[62, -5], [47, -3.6], [45, -1], [31.5, 1.9], [25.5, 2.4], [15, 4.4], [9.5, 5.4], [-5, 8.6], [-14.5, 12], [-27, 16], [-37, 18.6], [-47, 22.4], [-62, 27]];
const Angles = {
  pas: .5, h: null, d: null, anims: [],
  colline(x, z) { let y = PENTE4[PENTE4.length - 1][1]; for (let i = 1; i < PENTE4.length; i++) { const [a, u] = PENTE4[i - 1], [b, v] = PENTE4[i]; if (z >= b) { y = lerp(v, u, clamp((z - b) / (a - b), 0, 1)); break; } } y += .55 * Math.sin(x * .31 + z * .2) + .35 * Math.sin(z * .5 - x * .22); const bord = Math.max(smooth(-80, -87, x) * smooth(28, 20, z), smooth(80, 87, x)); return lerp(y, -5, bord); },
  /* La terrasse la plus proche et la distance à son bord, négative à l'intérieur */
  terrasse(x, z) { let m = 1e9, T = null; for (const k in TERR4) { const [a, b, c, d, y] = TERR4[k], u = Math.max(a - x, x - b), v = Math.max(c - z, z - d), q = u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v); if (q < m) { m = q; T = [y, k, z - d]; } } return [m, T]; },
  ravin: (x, z) => Math.abs(z + 7.7 - .5 * Math.sin(x * .3)) + 9 * smooth(38, 33, x),
  calcule() {
    if (this.h) return; const e = this.pas, w = this.w = MW4 / e + 1, n = this.n = MD4 / e + 1, D = this.d = new Float32Array(w * n), H = this.h = new Float32Array(w * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < w; i++) {
      const x = i * e - MW4 / 2, z = j * e - MD4 / 2, [m, [y]] = this.terrasse(x, z), N = this.colline(x, z); D[j * w + i] = m; let h = y;
      if (m > 0) h = N < y ? lerp(y, N, smooth(.1, .9, m)) : lerp(y, N + 1.1 * Math.sin(x * .7) * Math.sin(z * .6) * smooth(1, 4, m), smooth(0, 3, m));
      if (m > 0) h = lerp(h, 21.4, smooth(9.5, 7, Math.hypot(x - LO.tour[0], z - LO.tour[1]))); /* la butte de l'observatoire */ const c = this.ravin(x, z); if (m > 0 && c < 6) h = lerp(-4, h, smooth(4.4, 6, c));
      const s = dansEsc(x, z, .9); if (s && s.id !== 'pont') h = Math.min(m > 0 ? 1e9 : h, lerp(s.y0, s.y1, tEsc(s, x, z)) - .5); H[j * w + i] = h;
    }
  },
  lis(T, x, z) { const e = this.pas, u = clamp((x + MW4 / 2) / e, 0, this.w - 1.001), v = clamp((z - OA + MD4 / 2) / e, 0, this.n - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, w = this.w, k = j * w + i; return lerp(lerp(T[k], T[k + 1], a), lerp(T[k + w], T[k + w + 1], a), b); },
  sol(x, z) { this.calcule(); return this.lis(this.h, x, z); },
  haut(x, z) { const Z = z - OA, e = dansEsc(x, Z, .1); if (e) { const t = tEsc(e, x, Z); return e.id === 'pont' ? lerp(e.y0, e.y1, t) + .08 : e.y0 + (e.y1 - e.y0) * Math.ceil(t * e.n - .01) / e.n; } const [m, [y]] = this.terrasse(x, Z); return hautPerron(PERRON4, x, Z, quai4(x, Z, m < 0 ? y : this.sol(x, z))); },
  libre(x, z) { this.calcule(); const Z = z - OA, m = G.m4 || 0; if (surPerron(PERRON4, x, Z)) return true; const e = dansEsc(x, Z, 0, .9); if (e) { const ferme = e.ouvre && m < e.ouvre; if (!ferme) return true; if (dansEsc(x, Z, 0, .1)) return false; } return this.terrasse(x, Z)[0] < -.45; }
};
const PERRON4 = { M: Angles, dz: OA, x: LO.tour[0], z0: LO.tour[1] + 5.05, z1: LO.tour[1] + 9.2, l: 1.4, bat: LO.tour, dy: .92 };
const QUAI4 = { x0: -80, x1: -66, z0: 34.6, z1: 37.2, h: .3 }, quai4 = (x, z, y) => { const q = QUAI4; return x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 ? y + q.h * smooth(0, .4, Math.min(x - q.x0, q.x1 - x, q.z1 - z)) : y; };
['angles', 'auberge4', 'lunetier', 'tour1', 'tour2', 'tour3', 'tour4'].forEach(z => { COL[z] = { c: [], b: [] }; });
const circA = (x, z, r) => circ(x, z + OA, r, 'angles'), rectA = (a, b, c, d) => rect(a, b + OA, c, d + OA, 'angles'), L4 = (x, z) => [x, z + OA];
/* Quel décor de combat, et donc quel niveau de questions, selon l'endroit */
const biomeAngles = (x, z) => { const Z = z - OA; return Z < -31 ? 'coupole' : Z < -8 && x > 24 ? 'belvedere' : x > 32 && Z < 34 ? 'girouettes' : 'lunettes'; };

/* ----- Le sol peint ----- */
const TAPIS4 = { lunettes: ['#6fa8b8', '#6298aa', '#84bcc8'], girouettes: ['#8a9ad8', '#7a8acb', '#a0aee6'], belvedere: ['#a890c8', '#9a80bc', '#baa4d6'], coupole: ['#8a86b8', '#7c78aa', '#9c98c8'] }, REGIONS4 = Object.keys(TAPIS4);
const PAVEES4 = ['gare', 'rue', 'parvis', 'toit', 'balcon'];
function solAngles() {
  const K = 8, W = MW4 * K, H = MD4 * K, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), D = im.data, C = s => { const k = new THREE.Color(s); return [k.r * 255, k.g * 255, k.b * 255]; }, T = REGIONS4.map(k => TAPIS4[k].map(C));
  const PAV = ['#c4b8dc', '#b6aad0', '#d2c8e6', '#a99cc6'].map(C), JO = C('#7f749e'), CH = C('#efe6f6'), BRD = C('#b9a8d4'), GRA = C('#6a5aa0'), HAI = ['#3a6a86', '#4f62a8', '#6a5a9c', '#57528e'].map(C), ROC = [C('#6d6796'), C('#7f78aa'), C('#5e5886')], RAV = C('#2a2a5a'), mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const X = (i + .5) / K - MW4 / 2, Z = (j + .5) / K - MD4 / 2, n = Math.sin(X * .55 + 1.7 * Math.sin(Z * .33)) * Math.cos(Z * .5 + 1.3 * Math.sin(X * .27)), t = n > .42 ? 2 : n < -.32 ? 1 : 0, wob = Math.sin(X * 1.3) * .14 + Math.sin(Z * 1.7 + X * .5) * .14, [d, [, nom]] = Angles.terrasse(X, Z), r = REGIONS4.indexOf(biomeAngles(X + wob * 5, Z + OA + wob * 4)); let k = T[r][t];
    if (d > 0) { k = mix(HAI[r], k, .25 + .2 * t); if (d < 1.1) k = ROC[Math.floor(Z * 1.3 + X * .4 + 99) % 3]; }
    else if (PAVEES4.includes(nom)) { const v = Math.floor(Z * 1.1), dec = Math.abs(v % 2) * .5, u = Math.floor(X * 1.1 + dec), q = Math.abs(Math.sin(u * 12.99 + v * 78.23) * 43758.5) % 1, fx = X * 1.1 + dec - u, fz = Z * 1.1 - v; k = fx < .06 || fz < .06 ? JO : PAV[q * 4 | 0]; }
    if (d < 0) { const p = chemin4(X, Z) + wob * .5; if (p < 1.6) { const pav = PAVEES4.includes(nom); k = pav ? p < 1.3 ? mix(k, CH, .55) : k : p > 1.38 ? BRD : p > .95 && Math.floor((X + Z) * 3) % 3 === 0 ? GRA : CH; } if (d > -.5) k = BRD; } // un chemin gradué, comme une règle, et un bord de pierre
    const c2 = Angles.ravin(X, Z); if (d > 0 && c2 < 5.4) k = mix(RAV, k, smooth(3.4, 5.4, c2)); const o = (j * W + i) * 4; D[o] = k[0]; D[o + 1] = k[1]; D[o + 2] = k[2]; D[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); const px = X => (X + MW4 / 2) * K, pz = Z => (Z + MD4 / 2) * K; x.textAlign = 'center'; x.textBaseline = 'middle';
  /* un grand rapporteur peint sur la terrasse, au belvédère et sur le parvis */
  for (const [X, Z, R] of [[14, 8, 6.4], [56, -16, 5.6], [18, -38, 5.4]]) { const a0 = Math.PI; x.save(); x.translate(px(X), pz(Z)); x.strokeStyle = 'rgba(255,240,190,.85)'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, R * K, a0, a0 + Math.PI); x.closePath(); x.stroke(); x.beginPath(); x.arc(0, 0, R * K * .72, a0, a0 + Math.PI); x.stroke(); x.fillStyle = 'rgba(255,240,190,.95)'; x.font = '700 9px Fredoka,sans-serif'; for (let i = 0; i <= 36; i++) { const a = a0 + i / 36 * Math.PI, l = i % 3 ? .93 : .84; x.lineWidth = i % 3 ? 1 : 2; x.beginPath(); x.moveTo(Math.cos(a) * R * K, Math.sin(a) * R * K); x.lineTo(Math.cos(a) * R * K * l, Math.sin(a) * R * K * l); x.stroke(); if (i % 6 === 0 && i && i < 36) x.fillText(180 - i * 5, Math.cos(a) * R * K * .6, Math.sin(a) * R * K * .6); } x.restore(); }
  { const [X, Z] = LO.sextant; x.strokeStyle = 'rgba(255,240,190,.8)'; x.lineWidth = 3; for (const r of [4.4, 3.4]) { x.beginPath(); x.ellipse(px(X), pz(Z), r * K, r * K * .62, 0, 0, 7); x.stroke(); } }
  return c;
}

/* Des étoiles qui restent claires la nuit. La matière est copiée : les autres objets la partagent. */
const brille = e => e.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.fog = false; if (o.material.emissive) o.material.emissive.set('#fff0b0'); } });

/* ----- Constructions ----- */
const IVOIRE = ['#cfc4e4', '#fbf6ff'], TOITS4 = { nuit: ['#26327a', '#6a84dc'], cuivre: ['#a5532f', '#f0a068'], prune: ['#5a2f7a', '#a878d0'], vert: ['#1f6a72', '#6fc8c0'] };
const domeP = (r, y, col, p = [0, 0], fente = 1) => { const L = [part(new THREE.SphereGeometry(r, 36, 14, 0, 6.2832, 0, H1), col, { p: [p[0], y, p[1]] }), part(tore(r, r * .06, 40), LAITON, { p: [p[0], y, p[1]], r: [H1, 0, 0], k: 2 })]; for (let i = 0; i < 6; i++) { const g = new THREE.TorusGeometry(r * 1.005, r * .018, 6, 20, H1); g.rotateY(i / 6 * 6.283 + .5); L.push(part(g, LAITON, { p: [p[0], y, p[1]], k: 2 })); } if (fente) L.push(part(new THREE.SphereGeometry(r * 1.02, 10, 12, H1 - .17, .34, .1, 1.25), '#241c4a', { p: [p[0], y, p[1]] })); return L; };
/* Une maison ronde ou carrée, coiffée d'une coupole */
function maisonDome(w, h, d, col, { porte = 0, vitrine = 0 } = {}) {
  const r = Math.min(w, d) * .5, L = [part(rbox(w + .3, .8, d + .3, .08), PIERRE, { p: [0, .35, 0] }), part(rbox(w, h, d, .1), IVOIRE, { p: [0, .6 + h / 2, 0] }), part(rbox(w + .4, .3, d + .4, .08), LAITON, { p: [0, .7 + h, 0], k: 2 }), part(rbox(1.2, 2.05, .16, .06), LAITON, { p: [porte, 1.2, d / 2 + .04], k: 2 }), part(rbox(.96, 1.85, .16, .05), col, { p: [porte, 1.14, d / 2 + .09] }), part(sph(.07, 10, 8), LAITON, { p: [porte + .3, 1.1, d / 2 + .2], k: 2 }), part(rbox(1.6, .16, .7, .04), ['#a79cc4', '#efe8f8'], { p: [porte, .12, d / 2 + .3] }), part(cyl(r * .98, r * 1.02, .5, 32), IVOIRE, { p: [0, 1.05 + h, 0] }), ...domeP(r, 1.3 + h, col)];
  for (const s of [-1, 1]) { L.push(part(rbox(.3, h + .1, .3, .05), col, { p: [s * (w / 2 - .06), .6 + h / 2, d / 2 - .08] })); if (Math.abs(s * w * .3 - porte) > .95) L.push(...(vitrine ? [part(rbox(1.5, 1.35, .14, .05), LAITON, { p: [s * w * .28, 1.65, d / 2 + .02], k: 2 }), part(rbox(1.3, 1.15, .14, .03), '#ffe9a0', { p: [s * w * .28, 1.65, d / 2 + .06] }), part(tore(.24, .05, 22), LAITON, { p: [s * w * .28 - .3, 1.6, d / 2 + .2], k: 2 }), part(tore(.24, .05, 22), LAITON, { p: [s * w * .28 + .3, 1.6, d / 2 + .2], k: 2 })] : hublot(s * w * .3, 2, d / 2 + .02, .4))); }
  L.push(...cheminee(w * .38, .8 + h, -d * .3, 1.5, .16)); return L;
}
/* Une grande lunette sur trépied. Le tube est à part : il bascule. */
const piedLunette = () => [...[0, 1, 2].map(i => { const a = i * 2.094 + .5; return part(cyl(.07, .09, 1.9, 10), M_BOIS, { p: [Math.cos(a) * .5, .85, Math.sin(a) * .5], r: [Math.sin(a) * -.5, 0, Math.cos(a) * .5] }); }), part(cyl(.2, .24, .26, 18), LAITON, { p: [0, 1.74, 0], k: 2 }), part(cyl(.9, 1, .12, 28), PIERRE, { p: [0, .04, 0] })];
const lampadaire4 = () => [part(cyl(.16, .24, .3, 14), PIERRE, { p: [0, .15, 0] }), part(cyl(.05, .075, 2.7, 12), ACIER, { p: [0, 1.5, 0], k: 2 }), part(tore(.24, .035, 22), LAITON, { p: [0, 2.94, 0], k: 2 }), part(etoile(.2, .07), '#fff0a8', { p: [0, 2.94, -.03] }), part(new THREE.ConeGeometry(.3, .2, 18), TOITS4.nuit, { p: [0, 3.3, 0] })];
const treeEtoile = (a, b) => { const L = [part(lathe([[.3, 0], [.18, .25], [.13, 1.1], [.18, 1.7], [0, 1.8]], 10), ['#5a4a7a', '#8a78ac']), part(blob(.9, .06, 4), [a, b], { p: [0, 2.3, 0], s: [1.2, .85, 1.2] }), part(blob(.62, .06, 6), [a, b], { p: [.1, 2.95, 0] })]; for (let i = 0; i < 7; i++) { const u = i * 2.4; L.push(part(etoile(.15, .05), '#ffe89a', { p: [Math.cos(u) * 1.02, 1.95 + (i % 3) * .4, Math.sin(u) * .95 + .1] })); } return L; };
/* La girouette du jardin : pied et flèche séparés pour qu'elle tourne */
const piedGirouette = h => [part(cyl(.3, .42, .3, 16), PIERRE, { p: [0, .15, 0] }), part(cyl(.05, .09, h, 10), ACIER, { p: [0, h / 2, 0], k: 2 }), part(sph(.12, 14, 10), LAITON, { p: [0, h, 0], k: 2 })], tigeGirouette = col => [part(rbox(1.9, .08, .08, .02), LAITON, { k: 2 }), part(new THREE.ConeGeometry(.17, .42, 4), col, { p: [1.1, 0, 0], r: [0, 0, -H1] }), ...[-1, 1].map(s => part(rbox(.44, .22, .05, .02), col, { p: [-.9, s * .12, 0], r: [0, 0, -s * .5] })), part(etoile(.26, .06), '#ffe066', { p: [0, .3, -.03] })];
/* Le grand observatoire : une tour ronde, un escalier en spirale autour, une coupole et une lunette géante */
function observatoireParts() {
  const L = [part(cyl(5.4, 5.9, 1, 44), PIERRE, { p: [0, .4, 0] }), part(cyl(4, 4.7, 9.4, 44), IVOIRE, { p: [0, 5.4, 0] }), ...[2.6, 5.6, 8.6].map(y => part(cyl(lerp(4.74, 4.1, y / 10) + .12, lerp(4.74, 4.1, y / 10) + .12, .3, 44), LAITON, { p: [0, y, 0], k: 2 })), part(cyl(4.8, 4.3, .7, 44), TOITS4.nuit, { p: [0, 10.3, 0] }), ...domeP(4.2, 10.6, TOITS4.nuit), ...lunetteP(7, .85, TOITS4.cuivre, [0, 13, 2.6], [-.75, 0, 0])];
  for (let i = 0; i < 40; i++) { const u = i / 39, a = -2.6 + u * 8.6, r = lerp(4.95, 4.4, u); L.push(part(rbox(1.05, .16, .7, .03), i % 2 ? '#e0a058' : '#c98a4a', { p: [Math.cos(a) * r, 1.2 + u * 8.6, Math.sin(a) * r], r: [0, -a, 0] })); if (i % 3 === 0) L.push(part(cyl(.035, .035, .8, 6), LAITON, { p: [Math.cos(a) * (r + .45), 1.6 + u * 8.6, Math.sin(a) * (r + .45)], k: 2 })); }
  for (const [a, y] of [[-.55, 4], [.6, 4.6], [-.3, 7.2], [.4, 7.6]]) { const r = lerp(4.74, 4.1, y / 10) + .04; L.push(part(cyl(.6, .6, .16, 24), LAITON, { p: [Math.sin(a) * r, y, Math.cos(a) * r], r: [H1, 0, -a], k: 2 }), part(cyl(.46, .46, .2, 24), '#ffe08a', { p: [Math.sin(a) * r, y, Math.cos(a) * r], r: [H1, 0, -a] })); }
  L.push(part(rbox(3.2, 3.6, .7, .1), LAITON, { p: [0, 2, 4.55], k: 2 }), part(rbox(2.6, 3.2, .7, .08), '#1c1636', { p: [0, 1.8, 4.66] }), ...rapporteurP(1.7, .3, ['#c98a2f', '#ffe08a'], [0, 3.8, 4.6])); return L;
}

/* ----- Décors de combat du monde 4 ----- */
function areneAngles(biome) {
  const P = { lunettes: ['#1f2a6a', '#5a78c0', '#c8b8f0', ...TAPIS4.lunettes], girouettes: ['#2a2a78', '#7a78cc', '#ffc8d8', ...TAPIS4.girouettes], belvedere: ['#1a1a50', '#6a4a9a', '#f0a0b8', ...TAPIS4.belvedere], coupole: ['#120f30', '#2f2560', '#5a4a8a', '#a89cc8', '#978bb8', '#bab0d6'] }[biome], s = new THREE.Scene(), R = seeded(biome.length * 17 + 3); s.background = skyTex(P[0], P[1], P[2]); s.fog = new THREE.Fog(P[1], 28, 70);
  const t = canvasTex(1024, 1024, (x, w) => { x.fillStyle = P[3]; x.fillRect(0, 0, w, w); if (biome === 'coupole' || biome === 'belvedere') { for (let j = 0; j < 30; j++) for (let i = -1; i < 16; i++) { x.fillStyle = P[3 + ((i * 7 + j * 3) % 3 + 3) % 3]; x.fillRect(i * 68 + (j % 2) * 34 + 1, j * 34 + 1, 66, 32); } } else for (let i = 0; i < 130; i++) { x.fillStyle = P[4 + (i % 2)]; x.beginPath(); x.ellipse(R() * w, R() * w, 20 + R() * 46, 9 + R() * 18, 0, 0, 7); x.fill(); }
    x.save(); x.translate(w / 2, w / 2); x.scale(1, .56); x.strokeStyle = 'rgba(255,240,190,.9)'; x.lineWidth = 5; for (const r of [178, 126]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); } for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283, l = i % 6 ? .92 : .8; x.lineWidth = i % 6 ? 2 : 4; x.beginPath(); x.moveTo(Math.cos(a) * 178, Math.sin(a) * 178); x.lineTo(Math.cos(a) * 178 * l, Math.sin(a) * 178 * l); x.stroke(); } x.restore(); }), f = new THREE.Mesh(new THREE.CircleGeometry(30, 60), new THREE.MeshToonMaterial({ map: t, gradientMap })); f.rotation.x = -H1; f.receiveShadow = true; s.add(f);
  const met = (L, x, z, ry = 0, k = 1, rz = 0) => { const m = mesh(L); m.position.set(x, 0, z); m.rotation.y = ry; m.rotation.z = rz; m.scale.setScalar(k); s.add(m); return m; }, lun = (x, z, ry, k, c) => { const p = met(piedLunette(), x, z, 0, k), T = mesh(lunetteP(2.6, .32, c)); T.position.y = 2; T.rotation.order = 'YXZ'; T.rotation.set(-.6, ry, 0); p.add(T); }, cr = [], ar = []; for (let i = 0; i < 28; i++) { const an = -Math.PI * (.02 + .96 * (i + R() * .7) / 28), r = 12 + R() * 9; (i % 2 ? cr : ar).push({ x: Math.cos(an) * r * 1.25, z: Math.sin(an) * r - 1.5, y: -.1, s: 1.1 + R() * .8, ry: R() * 6, c: '#ffffff' }); }
  { const E = []; for (let i = 0; i < 46; i++) E.push({ x: -32 + R() * 64, y: 7 + R() * 14, z: -27 - R() * 4, s: .3 + R() * .6, c: pick2(R, ['#fff6c8', '#ffffff', '#c8dcff']) }); if (biome !== 'coupole') { const e = instanced([part(etoile(.36, .04), '#ffffff')], E, { outline: false, cast: false }); brille(e); s.add(e); } }
  if (biome === 'lunettes') { s.add(instanced(treePine('#1f5a6a', '#74ccc4'), cr), instanced(treePuff('#3f5a9a', '#93b4f0', 1), ar, { wind: true })); met(maisonDome(5, 3, 3.6, TOITS4.cuivre), -8.4, -11, .25, 1.1, .05); met(maisonDome(5, 3, 3.6, TOITS4.vert, { vitrine: 1 }), 8.6, -11.4, -.25, 1.1, -.06); lun(-2.6, -8.6, .5, 1.3, TOITS4.nuit); lun(3, -8.4, -.5, 1.2, TOITS4.cuivre); }
  if (biome === 'girouettes') { s.add(instanced(treeEtoile('#4a4a9e', '#a8a4ee'), cr, { wind: true }), instanced(treePuff('#7a4a94', '#d8a4e0', 3), ar, { wind: true })); [[-7.6, -8.4, 3.4, '#e8574f', .5], [-2.4, -9.6, 2.6, '#ffb02e', 2], [3.4, -9, 3.2, '#5fbfa4', 1], [8.2, -8.2, 2.6, '#c86ab0', 2.7]].forEach(([x, z, H, c, r]) => { met(piedGirouette(H), x, z); const m = met(tigeGirouette(c), x, z, r, 1.2, .15); m.position.y = H + .1; }); }
  if (biome === 'belvedere') { const B = []; for (let i = 0; i < 26; i++) B.push({ x: -13 + i * 1.04, z: -8.4, y: 0, s: 1.05 }); s.add(instanced([part(cyl(.08, .12, .8, 10), IVOIRE, { p: [0, .4, 0] }), part(rbox(1, .14, .26, .04), LAITON, { p: [0, .86, 0], k: 2 })], B)); lun(-6.4, -7.2, .6, 1.2, TOITS4.nuit); lun(7, -7, -.6, 1.2, TOITS4.prune); const T = met(observatoireParts(), 1, -23, 0, .9, .07); T.position.y = -1; for (const x of [-11, 12]) met(lampadaire4(), x, -7.6, 0, 1.3, x > 0 ? -.15 : .15); }
  if (biome === 'coupole') { const mur = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 10, 50, 1, true, H1 + .1, Math.PI - .2), new THREE.MeshToonMaterial({ color: '#8a80b4', gradientMap, side: THREE.BackSide })); mur.position.set(0, 5, 5); s.add(mur); const Q = []; for (let i = 0; i < 11; i++) { const a = Math.PI + (i + .5) / 11 * Math.PI; Q.push(part(rbox(.5, 10, .5, .06), LAITON, { p: [Math.cos(a) * 19.4, 5, 5 + Math.sin(a) * 19.4], r: [0, -a, 0], k: 2 })); if (i % 2) Q.push(part(cyl(1, 1, .3, 28), '#fff0b0', { p: [Math.cos(a + .14) * 19.6, 5.6, 5 + Math.sin(a + .14) * 19.6], r: [H1, 0, -a - H1 - .14] })); } for (const [x, y, r] of [[-7, 6.4, 1.8], [-4.4, 7.4, 1.1], [7.4, 6.8, 2]]) Q.push(part(engrenage(r, .3, 16), r > 1.5 ? CUIVRE : LAITON, { p: [x, y, -12.6], k: 2 })); s.add(mesh(Q)); lun(0, -9.4, .15, 3.1, TOITS4.nuit); for (const x of [-9, 9]) { const q = glow('#ffd890', 7, .4); q.position.set(x, 5, -9); s.add(q); } }
  s.add(new THREE.HemisphereLight('#f4f0ff', '#b8b0e8', .74)); const d = new THREE.DirectionalLight('#ffeedd', .36); d.position.set(-1, 11, 12); d.castShadow = true; d.shadow.mapSize.set(OMBRE, OMBRE); Object.assign(d.shadow.camera, { left: -12, right: 12, top: 12, bottom: -10, near: 1, far: 40 }); d.shadow.bias = -.0006; d.shadow.normalBias = .03; s.add(d); s.fx = new Particles(s); return s;
}
for (const b of REGIONS4) ARENES[b] = () => areneAngles(b);
