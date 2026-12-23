'use strict';
/* ---------- La carte : relief, chemins, décors, collisions ---------- */
const MW = 124, MD = 84, TX = 300; // taille du terrain, décalage de la salle du trône
const PATHS = [
  [[-34, -10], [-34, 3], [-24, 6], [-13, 7], [-2, 7], [3, 6], [9, 9], [15, 8], [20, 2], [27, -1], [33, -4], [39, -9], [41, -14]],
  [[2, 6], [0, -7], [4, -19]], [[15, 8], [18, 20]], [[-34, 3], [-43, 6]], [[-24, 6], [-21, 15], [-15, 16]], [[33, -4], [38, 8], [42, 14]]
];
const SEGS = PATHS.flatMap(p => p.slice(1).map((b, i) => [p[i][0], p[i][1], b[0], b[1]]));
function distPath(x, z) { let m = 1e9; for (const [a, b, c, d] of SEGS) { const X = c - a, Z = d - b, t = clamp(((x - a) * X + (z - b) * Z) / (X * X + Z * Z), 0, 1), u = x - a - X * t, v = z - b - Z * t; m = Math.min(m, u * u + v * v); } return Math.sqrt(m); }
const river = z => -10 + 2.6 * Math.sin(z * .11 + .6);
function ground(x, z) {
  const e = Math.pow(Math.abs(x) / 54, 3.2) + Math.pow(Math.abs(z) / 33, 3.2) + .05 * Math.sin(x * .35) + .05 * Math.sin(z * .4 + 1) + .03 * Math.sin(x * .8 + z * .6);
  const land = 1 - smooth(.72, 1.0, e), fl = smooth(1.8, 7, distPath(x, z)) * smooth(9, 15, Math.hypot(x + 34, (z - 0) * .8)) * smooth(6, 11, Math.hypot(x - 41, z + 14)) * smooth(9, 13, Math.hypot(x + 34, z + 17));
  const hill = (.75 + .75 * Math.sin(x * .19 + 1) * Math.cos(z * .21) + .35 * Math.sin(x * .33 - z * .27)) * fl;
  let h = lerp(.35 + hill, -1.8, 1 - smooth(1.5, 3.4, Math.abs(x - river(z)))); return lerp(-2.4, h, land);
}
const onBridge = (x, z) => Math.abs(z - 7) < 1.25 && x > -12.6 && x < -2.6;
function heightAt(x, z) { if (x > 150) return z < -3.6 ? .3 : z < -3 ? .15 : 0; if (onBridge(x, z)) { const t = (x + 7.6) / 5; return Math.max(ground(x, z), .4 + .6 * (1 - t * t)); } return ground(x, z); }
const WATER = -.42;
const COL = { ext: { c: [], b: [] }, trone: { c: [], b: [] } };
const circ = (x, z, r, zone = 'ext') => { const o = { x, z, r }; COL[zone].c.push(o); return o; };
const rect = (x0, z0, x1, z1, zone = 'ext') => { const o = { x0, z0, x1, z1 }; COL[zone].b.push(o); return o; };
function walkable(x, z, zone) {
  if (zone === 'trone') { if (Math.abs(x - TX) > 6.6 || z < -7 || z > 9.4) return false; }
  else if (!onBridge(x, z) && ground(x, z) < -.12) return false;
  for (const b of COL[zone].b) if (!b.off && x > b.x0 - .32 && x < b.x1 + .32 && z > b.z0 - .32 && z < b.z1 + .32) return false;
  return true;
}
function moveEntity(p, dx, dz, zone, r = .34) {
  if (walkable(p.x + dx, p.z, zone)) p.x += dx; if (walkable(p.x, p.z + dz, zone)) p.z += dz;
  for (const c of COL[zone].c) { if (c.off) continue; const X = p.x - c.x, Z = p.z - c.z, d = Math.hypot(X, Z), m = c.r + r; if (d < m && d > .001) { const nx = c.x + X / d * m, nz = c.z + Z / d * m; if (walkable(nx, nz, zone)) { p.x = nx; p.z = nz; } } }
}

/* ---------- Pièces de décor réutilisées ---------- */
const treePuff = (a, b, seed = 1) => [part(lathe([[.34, 0], [.2, .2], [.16, .8], [.2, 1.3], [0, 1.4]], 10), '#8f5f45'), part(blob(1, .07, seed), [a, b], { p: [0, 2.05, 0], s: [1.12, 1, 1.12] }), part(blob(.68, .07, seed + 2), [a, b], { p: [.72, 1.65, .28] }), part(blob(.62, .07, seed + 4), [a, b], { p: [-.7, 1.6, .22] }), part(blob(.6, .07, seed + 5), [a, b], { p: [.05, 2.8, -.05] })];
const treePine = (a, b) => [part(cyl(.14, .22, .8, 10), '#80543f', { p: [0, .4, 0] }), ...[[1.05, .55, 1.25], [.85, 1.3, 1.15], [.6, 2.05, 1.1]].map(([r, y, h]) => part(lathe([[0, 0], [r * .9, -.02], [r, .08], [r * .5, h * .5], [0.02, h]], 16), [a, b], { p: [0, y, 0] }))];
const treeDead = () => [part(tube([[0, 0, 0], [.08, .9, 0], [-.1, 1.7, .05], [.12, 2.7, 0]], .26, u => 1 - u * .8), ['#4d3b63', '#7b6595']), part(tube([[0, 1.1, 0], [.45, 1.6, .1], [.95, 1.75, 0], [1.05, 2.15, .1]], .13, u => 1 - u * .8), '#6a5585'), part(tube([[-.03, 1.5, 0], [-.5, 1.9, 0], [-.7, 2.5, .15]], .11, u => 1 - u * .8), '#6a5585'), part(tube([[0, 2, 0], [.1, 2.3, .4], [0, 2.8, .55]], .08, u => 1 - u * .8), '#6a5585')];
const rockParts = (a, b, s) => [part(blob(1, .13, s, 2), [a, b], { p: [0, .45, 0], s: [1.1, .85, 1] }), part(blob(.5, .13, s + 3, 2), [a, b], { p: [.85, .2, .45] })];
const windowP = (x, y, z, w = .5, h = .62, c = '#ffe9a0') => [part(rbox(w + .16, h + .16, .1, .04), '#fff6e4', { p: [x, y, z] }), part(rbox(w, h, .1, .03), c, { p: [x, y, z + .03] }), part(box(.05, h, .06), '#fff6e4', { p: [x, y, z + .07] }), part(box(w, .05, .06), '#fff6e4', { p: [x, y, z + .07] })];
function roof(w, h, d) { return deform(new THREE.BoxGeometry(w, h, d, 2, 6, 6), v => { const t = v.y / h + .5; v.x *= lerp(1, .06, Math.pow(t, .82)); v.z *= lerp(1, .9, t); v.y += Math.cos(v.z / d * Math.PI) * -.12 * t; }); }
function house(rc, wall, big) {
  const w = big ? 4.4 : 3.6, h = 2.1, d = 3.1, L = [part(rbox(w + .2, .4, d + .2, .1), '#b9b3c9', { p: [0, .12, 0] }), part(rbox(w, h, d, .16), wall, { p: [0, h / 2 + .15, 0] }), part(roof(w + 1, 2.1, d + .9), rc, { p: [0, h + 1.05, 0] }), part(cyl(.13, .13, d + .75, 10), '#fff6e4', { p: [0, h + 2.02, 0], r: [Math.PI / 2, 0, 0] })];
  L.push(part(deform(new THREE.CylinderGeometry(1.35, 1.35, .12, 3, 1), v => { v.x *= (w - .5) / 2.34; }), wall[1] || wall, { p: [0, h + .62, d / 2 - .02], r: [Math.PI / 2, Math.PI, 0], s: [1, 1, .8] }));
  L.push(part(rbox(.86, 1.35, .12, .05), '#8a5238', { p: [-.55, .85, d / 2] }), part(rbox(.7, 1.2, .12, .05), '#b87048', { p: [-.55, .83, d / 2 + .04] }), part(sph(.05), '#ffcf3f', { p: [-.3, .82, d / 2 + .13] }), part(rbox(1.1, .14, .5, .05), '#d6d0e0', { p: [-.55, .1, d / 2 + .3] }), ...windowP(.95, 1.25, d / 2), part(cyl(.3, .3, .1, 18), '#fff6e4', { p: [0, h + .75, d / 2 + .05], r: [Math.PI / 2, 0, 0] }), part(cyl(.21, .21, .1, 18), '#ffe9a0', { p: [0, h + .75, d / 2 + .09], r: [Math.PI / 2, 0, 0] }));
  L.push(part(rbox(.85, .2, .28, .05), '#b87048', { p: [.95, .78, d / 2 + .16] })); ['#ff6f91', '#ffd75e', '#ff6f91', '#fff'].forEach((c, i) => L.push(part(sph(.1, 8, 6), c, { p: [.65 + i * .2, .95, d / 2 + .2] })));
  for (const s of [-1, 1]) L.push(part(rbox(.16, h, .16, .04), '#a5684a', { p: [s * (w / 2 - .02), h / 2 + .2, d / 2 - .03] }));
  L.push(part(rbox(.5, 1.3, .5, .06), '#c98a74', { p: [w * .28, h + 1.7, -.5] }), part(rbox(.62, .16, .62, .04), '#fff6e4', { p: [w * .28, h + 2.35, -.5] })); return L;
}
function turret(r, h, rc, wall = ['#cfc6e2', '#f7f1ff'], win = '#ffe9a0') {
  const L = [part(lathe([[r * 1.15, 0], [r * 1.02, .5], [r, h * .5], [r, h - .5], [r * 1.18, h - .15], [r * 1.18, h + .15], [0, h + .16]], 26, false), wall), part(lathe([[0, 0], [r * 1.42, 0], [r * 1.36, .1], [r * .8, r * 1.05], [r * .32, r * 2.1], [.03, r * 2.95]], 26), rc, { p: [0, h + .1, 0] }), part(sph(.13), '#ffcf3f', { p: [0, h + r * 2.98 + .1, 0] })];
  L.push(...windowP(0, h - 1.15, r - .02, .42, .75, win)); return L;
}
const shift = (L, x, y, z, s = 1) => L.map(q => part(q.geo, q.color, { r: q.o.r, s: (q.o.s === undefined ? [s, s, s] : typeof q.o.s === 'number' ? [q.o.s * s, q.o.s * s, q.o.s * s] : q.o.s.map(k => k * s)), p: [(q.o.p || [0, 0, 0])[0] * s + x, (q.o.p || [0, 0, 0])[1] * s + y, (q.o.p || [0, 0, 0])[2] * s + z] }));
const flagP = (x, y, z, c) => [part(cyl(.035, .035, 1.5, 6), '#fff6e4', { p: [x, y + .7, z] }), part(deform(new THREE.BoxGeometry(1, .55, .03, 8, 1, 1), v => { v.z += Math.sin(v.x * 7) * .08; }), c, { p: [x + .52, y + 1.12, z] })];
function castleParts() {
  const W = ['#cbc1e0', '#fbf6ff'], R = ['#3f63c9', '#7aa6f5'], L = [part(rbox(11, 4.6, 5.5, .2), W, { p: [0, 2.3, -1] }), part(rbox(5.4, 7.6, 4.6, .2), W, { p: [0, 3.8, -2.2] }), part(roof(6.4, 3, 5.4), R, { p: [0, 9, -2.2] })];
  for (let i = -5; i <= 5; i++) if (Math.abs(i) > 2) L.push(part(rbox(.6, .6, .5, .08), '#fff', { p: [i, 4.85, 1.6] }));
  L.push(...shift(turret(1.35, 6.2, R, W), -5.6, 0, 1.2), ...shift(turret(1.35, 6.2, R, W), 5.6, 0, 1.2), ...shift(turret(1.1, 9.2, ['#d8425e', '#ff8a7a'], W), -3.4, 0, -3.6), ...shift(turret(.95, 10.4, R, W), 3.3, 0, -3.8));
  L.push(part(rbox(3.4, 4, 1.4, .18), W, { p: [0, 2, 1.9] })); for (const x of [-1.3, -.43, .43, 1.3]) L.push(part(rbox(.55, .5, 1.4, .07), '#fff', { p: [x, 4.2, 1.9] }));
  L.push(part(cyl(1.05, 1.05, .2, 26), '#8d83ab', { p: [0, 1.75, 2.56], r: [Math.PI / 2, 0, 0] }), part(box(2.1, 1.75, .2), '#8d83ab', { p: [0, .88, 2.56] }), part(cyl(.88, .88, .2, 26), '#7a4a35', { p: [0, 1.72, 2.62], r: [Math.PI / 2, 0, 0] }), part(box(1.76, 1.72, .2), '#7a4a35', { p: [0, .86, 2.62] }), part(box(.05, 2.5, .22), '#4d2c25', { p: [0, 1.28, 2.63] })); for (const y of [.6, 1.6]) L.push(part(box(1.74, .12, .24), '#ffcf3f', { p: [0, y, 2.63] }));
  for (const s of [-1, 1]) L.push(...windowP(s * 3, 2.7, 1.78, .6, 1.1), part(rbox(.85, 2.1, .08, .03), '#d8425e', { p: [s * 1.7, 5.6, .16] }), part(cyl(.22, .22, .06, 18), '#ffcf3f', { p: [s * 1.7, 5.8, .22], r: [Math.PI / 2, 0, 0] })); L.push(...windowP(0, 6, .12, .9, 1.3));
  L.push(...flagP(0, 10.4, -2.2, '#d8425e')); return L;
}
function evilParts() {
  const W = ['#3a2a5a', '#7b61a8'], R = ['#241540', '#5a3a92'], g = '#ff7ac0', L = [...shift(turret(2.3, 7, R, W, g), 0, 0, 0), ...shift(turret(1.1, 5, R, W, g), -3.1, 0, .6), ...shift(turret(1, 6.2, R, W, g), 3, 0, .2), part(rbox(6.5, 3, 2.6, .2), W, { p: [0, 1.5, .3] })];
  L.push(part(cyl(.95, .95, .2, 24), '#1c1030', { p: [0, 1.55, 2.2], r: [Math.PI / 2, 0, 0] }), part(box(1.9, 1.55, .2), '#1c1030', { p: [0, .78, 2.2] }));
  for (const s of [-1, 1]) { L.push(part(tube([[0, 3.35, 2.45], [s * .8, 3.0, 2.65], [s * 1.7, 3.3, 2.45], [s * 2.05, 4.1, 2.25], [s * 1.6, 4.35, 2.25], [s * 1.45, 3.95, 2.3]], .32, u => 1 - u * .75, 26, 10), '#150b26'), part(sph(.36, 16, 12), '#ffe26e', { p: [s * .8, 4.75, 2.0], s: [1, .8, .5] }), part(sph(.17), '#c02f52', { p: [s * .74, 4.72, 2.19], s: [.7, 1.2, .5] }), part(tube([[s * 2.2, 0, 2.2], [s * 2.7, 1.2, 2.8], [s * 2.2, 2.1, 3.1]], .35), '#5a3a92')); }
  L.push(...flagP(0, 13.6, 0, '#c02f52')); return L;
}
const crystalParts = (a, b) => [part(deform(new THREE.CylinderGeometry(.42, .42, 1, 6, 1), v => v), [a, b], { p: [0, 0, 0] }), part(new THREE.ConeGeometry(.42, .6, 6), [b, '#ffffff'], { p: [0, .8, 0] }), part(new THREE.ConeGeometry(.42, .6, 6), a, { p: [0, -.8, 0], r: [Math.PI, 0, 0] })];
function makeCrystal(color = ['#28a8f0', '#a8f3ff'], s = 1) { const g = new THREE.Group(), m = mesh(crystalParts(...color), { mat: toonMat({ emissive: color[0], emissiveIntensity: .35 }) }), gl = glow(color[0], 3.4 * s, .55); m.scale.setScalar(s); g.add(m, gl); g.update = t => { m.rotation.y = t * 1.2; m.position.y = 1.5 * s + Math.sin(t * 2) * .12; gl.position.y = m.position.y; }; g.update(0); return g; }
function makeChest() { const g = new THREE.Group(); g.add(mesh([part(rbox(1, .55, .7, .06), '#b5653c', { p: [0, .28, 0] }), part(rbox(1.04, .1, .74, .03), '#ffcf3f', { p: [0, .5, 0] }), part(rbox(.2, .24, .1, .03), '#ffe9a0', { p: [0, .46, .36] })])); const lid = new THREE.Group(); lid.position.set(0, .55, -.34); lid.add(mesh([part(deform(new THREE.CylinderGeometry(.36, .36, 1, 18, 1, false, 0, Math.PI), v => v), '#c97848', { r: [0, 0, Math.PI / 2], p: [0, 0, .34] }), ...[-.36, .36].map(x => part(new THREE.CylinderGeometry(.385, .385, .1, 18, 1, false, 0, Math.PI), '#ffcf3f', { r: [0, 0, Math.PI / 2], p: [x, 0, .34] }))])); g.add(lid); g.lid = lid; return g; }

/* ---------- Construction de l'extérieur ---------- */
const FOREST = (x, z) => x > 3 && x < 25;
function groundCanvas() {
  const W = 1488, H = 1008, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), D = im.data;
  const C = s => { const k = new THREE.Color(s); return [k.r * 255, k.g * 255, k.b * 255]; }, G1 = C('#8ddb62'), G2 = C('#7acc58'), G3 = C('#a5e874'), F1 = C('#66bd5e'), F2 = C('#57ab57'), P1 = C('#f3d99a'), P2 = C('#e2bd78'), S1 = C('#ffecb8'), D1 = C('#8a76ae'), D2 = C('#7a659f'), D3 = C('#9b87bd'), PD = C('#c7b3d6'), R1 = C('#c9b98a');
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const X = (i / W - .5) * MW, Z = (j / H - .5) * MD, n = Math.sin(X * .55 + 1.7 * Math.sin(Z * .33)) * Math.cos(Z * .5 + 1.3 * Math.sin(X * .27)), n2 = Math.sin(X * 1.9 + Z) * Math.sin(Z * 2.1 - X * .6);
    const wob = Math.sin(X * 1.3) * .14 + Math.sin(Z * 1.7 + X * .5) * .14, dk = X + 1.4 * Math.sin(Z * .5) + .5 * Math.sin(Z * 1.4) > 27.5, fo = !dk && X + 1.2 * Math.sin(Z * .6) > 4;
    let k = dk ? (n > .35 ? D3 : n < -.35 ? D2 : D1) : fo ? (n > .2 ? F1 : F2) : (n > .45 ? G3 : n < -.3 ? G2 : G1);
    const hd = Math.abs(X) > 34 || Math.abs(Z) > 20 || Math.abs(X - river(Z)) < 5; if (hd) { const h = ground(X, Z); if (h < .12 + n * .08) k = dk ? PD : S1; if (h < -.35) k = R1; }
    const pd = distPath(X, Z) + wob, pl = Math.hypot(X + 34, Z - 3) + wob; if (k !== R1) { const q = Math.min(pd, pl - 4.25); if (q < 1.68) { const e = dk ? D2 : P2, f = dk ? PD : n2 > .55 ? P2 : P1, a = 1 - smooth(1.54, 1.68, q), b = 1 - smooth(1.29, 1.42, q); k = k.map((v, n) => lerp(lerp(v, e[n], a), f[n], b)); } }
    const o = (j * W + i) * 4; D[o] = k[0]; D[o + 1] = k[1]; D[o + 2] = k[2]; D[o + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  // pavés de la place
  const R = seeded(5), px = X => (X / MW + .5) * W, pz = Z => (Z / MD + .5) * H; for (let r = .8; r < 5.4; r += .72) { const n = Math.round(r * 6.28 / .95); for (let i = 0; i < n; i++) { const a = (i + r * 3) / n * 6.283; x.fillStyle = pick2(R, ['#eccd8c', '#f9e4b0', '#e8c47e']); x.beginPath(); x.ellipse(px(-34 + Math.cos(a) * r), pz(3 + Math.sin(a) * r), 4.4, 3.2, a + 1.57, 0, 7); x.fill(); } }
  // champ quadrillé : un repère géant tracé dans l'herbe, avec une courbe fleurie
  x.save(); x.translate(px(.5), pz(17)); const u = W / MW; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1.6; for (let i = -6; i <= 6; i++) { x.beginPath(); x.moveTo(i * u, -5 * u); x.lineTo(i * u, 5 * u); if (Math.abs(i) < 6) { x.moveTo(-6 * u, i * u); x.lineTo(6 * u, i * u); } x.stroke(); }
  x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(-6.3 * u, 0); x.lineTo(6.5 * u, 0); x.lineTo(6.1 * u, -4); x.moveTo(6.5 * u, 0); x.lineTo(6.1 * u, 4); x.moveTo(0, 5.2 * u); x.lineTo(0, -5.5 * u); x.lineTo(-4, -5.1 * u); x.moveTo(0, -5.5 * u); x.lineTo(4, -5.1 * u); x.stroke(); x.strokeStyle = '#e8384f'; x.lineWidth = 5; x.beginPath(); for (let i = -56; i <= 56; i++) { const X = i / 10; x.lineTo(X * u, -champ(X) * u); } x.stroke(); x.restore();
  return c;
}
const champ = x => 3.6 * Math.sin(x * .75 + .5) + x * .12;
const pick2 = (R, a) => a[Math.floor(R() * a.length)];

function buildWorld() {
  const g = new THREE.Group(), R = seeded(11), anims = [], cv = groundCanvas(), tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(MW, MD, 248, 168); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, ground(P.getX(i), P.getZ(i))); geo.computeVertexNormals();
  const gm = new THREE.MeshToonMaterial({ map: tex, gradientMap }), gr = new THREE.Mesh(geo, gm); gr.receiveShadow = true; g.add(gr);
  // Mer
  const hw = 248, hh = 168, hd = new Uint8Array(hw * hh * 4); for (let j = 0; j < hh; j++) for (let i = 0; i < hw; i++) { const o = (j * hw + i) * 4; hd[o] = clamp((ground((i / hw - .5) * MW, (j / hh - .5) * MD) + 2.4) / 3 * 255, 0, 255); hd[o + 3] = 255; }
  const ht = new THREE.DataTexture(hd, hw, hh, THREE.RGBAFormat); ht.minFilter = ht.magFilter = THREE.LinearFilter; ht.needsUpdate = true;
  const wm = new THREE.ShaderMaterial({
    fog: true, transparent: true, uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uT: TIME, hm: { value: ht }, tint: { value: new THREE.Color('#fff') } }),
    vertexShader: `varying vec2 w;
      #include <fog_pars_vertex>
      void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xz;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying vec2 w;uniform float uT;uniform sampler2D hm;uniform vec3 tint;
      #include <fog_pars_fragment>
      void main(){vec2 u=w/vec2(${MW}.,${MD}.)+.5;float h=(u.x<0.||u.y<0.||u.x>1.||u.y>1.)?0.:texture2D(hm,u).r*3./1.-2.4;
      vec2 q=w*.75;q+=vec2(sin(q.y*1.3+uT*.7),cos(q.x*1.1-uT*.6))*.55;float c=sin(q.x*1.7)*sin(q.y*1.9);
      vec3 k=mix(vec3(.20,.60,.90),vec3(.38,.84,.93),smoothstep(-2.2,-.7,h));k+=.10*smoothstep(.70,.74,abs(c))*step(abs(c),.93);
      float e=h+.03*sin(w.x*2.+uT*1.5)+.03*sin(w.y*2.3-uT*1.2);float f=smoothstep(-.74,-.72,e);float l=smoothstep(-1.05+.1*sin(uT),-1.03+.1*sin(uT),e)*(1.-smoothstep(-.96+.1*sin(uT),-.94+.1*sin(uT),e));
      k=mix(k,vec3(1.),max(f,l*.55));gl_FragColor=vec4(k*tint,.93);
      #include <fog_fragment>
      }` });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(500, 400), wm); sea.rotation.x = -Math.PI / 2; sea.position.y = WATER; g.add(sea);
  // Château, village, tour
  const put = (L, x, z, ry = 0, y) => { const m = mesh(L); m.position.set(x, y === undefined ? ground(x, z) - .05 : y, z); m.rotation.y = ry; g.add(m); return m; };
  put(castleParts(), -34, -16); rect(-41.2, -21, -26.8, -13.4);
  [[-44.5, 1, ['#d8503f', '#ff9a6a'], ['#ffe9c9', '#fff8e8'], .25], [-24.6, -2.5, ['#3f8f8a', '#7fd8c4'], ['#ffeede', '#fffaf2'], -.12], [-41, 13, ['#7a55c0', '#b89af0'], ['#ffe4ea', '#fff6f8'], .12], [-29.5, 14.5, ['#d8503f', '#ff9a6a'], ['#fff0d0', '#fffaf0'], -.1], [-46, -9, ['#e09a2c', '#ffd070'], ['#e9f3ff', '#ffffff'], .2]].forEach(([x, z, rc, w, ry], i) => { put(house(rc, w, i === 3), x, z, ry); rect(x - 2.3, z - 1.8, x + 2.3, z + 1.7); });
  // Fontaine
  put([part(lathe([[2, 0], [2.05, .55], [1.75, .58], [1.7, .3], [0, .3]], 30, false), ['#b9b0cf', '#f1ecfb']), part(cyl(1.72, 1.72, .06, 30), '#7fe0f5', { p: [0, .42, 0] }), part(lathe([[.4, 0], [.22, .6], [.2, 1.1], [.9, 1.45], [.85, 1.5], [0, 1.42]], 24), ['#c9c0dd', '#ffffff']), part(sph(.24), '#ffcf3f', { p: [0, 1.7, 0] })], -34, 3.4); circ(-34, 3.4, 2.05);
  anims.push((t, dt, fx) => { if (Math.random() < dt * 26) { const a = rand(0, 6.28); fx.add({ x: -34, y: 2.1, z: 3.4, vx: Math.cos(a) * 1.3, vz: Math.sin(a) * 1.3, vy: 2.3, g: 7, life: .8, s: .13, c: new THREE.Color('#c9f6ff') }); } });
  // Étal du marchand
  put([part(rbox(2.6, .9, .9, .08), ['#a5684a', '#d09060'], { p: [0, .45, 0] }), ...[-1.25, 1.25].map(x => part(cyl(.07, .07, 2.5, 8), '#8a5238', { p: [x, 1.25, -.3] })), ...[-1, -.5, 0, .5, 1].map((x, i) => part(rbox(.54, .1, 1.7, .04), i % 2 ? '#fff' : '#e8384f', { p: [x * 1.08, 2.45, .05], r: [.28, 0, 0] })), ...[[-.8, '#ff5f7e'], [-.35, '#4fd3ff'], [.1, '#7df0c0'], [.55, '#ffd75e']].flatMap(([x, c]) => [part(sph(.14, 12, 10), c, { p: [x, 1.05, .1] }), part(cyl(.05, .05, .14, 8), '#fff', { p: [x, 1.2, .1] })])], -39.4, 5.2, .5); rect(-40.7, 4.6, -38.2, 5.8);
  // Pont
  const br = []; for (let i = 0; i < 17; i++) { const x = -5 + i * .625, y = .32 + .6 * (1 - (x / 5) ** 2); br.push(part(rbox(.56, .13, 2.7, .04), i % 2 ? '#c98a5c' : '#b87848', { p: [x, y, 0] })); if (i % 4 === 0) for (const s of [-1, 1]) br.push(part(rbox(.2, 1, .2, .05), '#8a5238', { p: [x, y + .42, s * 1.38] }), part(sph(.13), '#ffcf3f', { p: [x, y + .98, s * 1.38] })); }
  for (const s of [-1, 1]) br.push(part(tube(Array.from({ length: 9 }, (_, i) => { const x = -5 + i * 1.25; return [x, 1.0 + .6 * (1 - (x / 5) ** 2), s * 1.38]; }), .07, () => 1, 24, 6), '#a5684a')); put(br, -7.6, 7, 0, 0);
  // Tour du Baron
  put(evilParts(), 41, -18.5, 0); rect(36.6, -21.5, 45.4, -16.4);
  // Barrière rocheuse et porte
  const rocks = []; for (let z = -31; z < 31; z += 1.75) if (Math.abs(z + .9) > 3) { const x = 27 + Math.sin(z * .7) * .8, s = 1.5 + R() * 1; rocks.push({ x, z, y: ground(x, z) - .3, s, ry: R() * 6, sy: 1.2 + R() * .7, c: pick2(R, ['#fff', '#e8ddf5', '#d8cce8']) }); circ(x, z, s * 1.02); }
  g.add(instanced(rockParts('#7a6a98', '#c3b5da', 1), rocks));
  const gate = new THREE.Group(); { const L = []; for (let i = 0; i < 9; i++) { const z = -2.4 + i * .6; L.push(part(cyl(.24, .27, 2.4, 10), ['#6a4538', '#a5684a'], { p: [0, 1.2, z] }), part(new THREE.ConeGeometry(.24, .5, 10), '#d09a6a', { p: [0, 2.65, z] })); } for (const y of [.7, 1.8]) L.push(part(rbox(.2, .24, 5.4, .05), '#5a3b48', { p: [-.24, y, 0] })); gate.add(mesh(L)); } gate.position.set(27, .3, -.9); g.add(gate); const gateCol = rect(26.7, -4, 27.3, 2.2);
  // Végétation
  const t1 = [], t2 = [], t3 = [], pines = [], dead = [], stones = [], bush = [], far = (x, z, L, d) => L.every(q => Math.hypot(q.x - x, q.z - z) > d), all = [];
  const keep = [[-34, 0, 11.5], [-34, -17, 11], [-44.5, 1, 4.5], [-24.6, -2.5, 4.5], [-41, 13, 4.5], [-29.5, 14.5, 4.5], [-46, -9, 4.5], [41, -14, 9], [4, -19, 3.6], [18, 20, 3.6], [42, 14, 3.6], [10.5, 9, 4.2], [-15, 16, 3], [.5, 17, 7.6], [-31, -6, 2], [6, 3.4, 2.4], [0, 9.8, 2], [-18.5, 4, 2], [-3.4, 3.2, 2.4], [18.2, 1.6, 2.2], [36.8, 1.4, 2.4], [-22.6, 2, 2.4], [-21.5, -20, 2.5]];
  for (let i = 0; i < 5200 && all.length < 285; i++) {
    const x = -52 + R() * 104, z = -31 + R() * 62, h = ground(x, z); if (h < .22 || distPath(x, z) < 2.7 || Math.abs(x - 27) < 3.4 || keep.some(k => Math.hypot(k[0] - x, k[1] - z) < k[2])) continue;
    const fo = FOREST(x, z), dk = x > 27; if (!fo && R() > (dk ? .1 : .085)) continue; if (!far(x, z, all, fo ? 2.15 : 3.4)) continue; const p = { x, z, y: h - .08, s: .85 + R() * .5, ry: R() * 6.28, c: pick2(R, ['#ffffff', '#f2ffe0', '#e4f6e4']) }; all.push(p);
    if (dk) { dead.push(p); circ(x, z, .35); } else if (fo && R() < .42) { pines.push(p); circ(x, z, .4); } else { (x < -14 && R() < .3 ? t3 : R() < .5 ? t1 : t2).push(p); circ(x, z, .42 * p.s); }
  }
  g.add(instanced(treePuff('#3f9a55', '#a6e36a', 1), t1, { wind: true }), instanced(treePuff('#2f8a5c', '#86d86c', 3), t2, { wind: true }), instanced(treePuff('#e8709a', '#ffd0de', 5), t3, { wind: true }), instanced(treePine('#237058', '#6cc486'), pines, { wind: true }), instanced(treeDead(), dead));
  for (let i = 0; i < 420; i++) { const x = -50 + R() * 100, z = -30 + R() * 60, h = ground(x, z); if (h < .05 || distPath(x, z) < 1.9 || Math.hypot(x + 34, z) < 9 || Math.hypot(x + 34, z + 17) < 9 || Math.hypot(x - 41, z + 18) < 6) continue; if (R() < .22) stones.push({ x, z, y: h - .1, s: .25 + R() * .3, ry: R() * 6, c: x > 27 ? '#c8b4e0' : '#ffffff' }); else if (R() < .35 && x < 26) bush.push({ x, z, y: h - .1, s: .4 + R() * .3, ry: R() * 6 }); }
  g.add(instanced(rockParts('#9a93ad', '#e6e1f0', 2), stones), instanced([part(blob(1, .08, 2), ['#3f9a55', '#9be06a'], { p: [0, .6, 0] }), part(blob(.7, .08, 4), ['#3f9a55', '#9be06a'], { p: [.85, .4, .2] }), ...[[.3, 1.4, .6], [-.6, 1.1, .6], [.9, .9, .7], [0, .8, 1]].map(p => part(sph(.12, 8, 6), '#ff6f91', { p }))], bush, { wind: true }));
  // Herbes et fleurs
  const tuft = [], fl = [], shr = []; for (let i = 0; i < 6500; i++) { const x = -52 + R() * 104, z = -31 + R() * 62, h = ground(x, z); if (h < .2 || distPath(x, z) < 1.75 || Math.hypot(x + 34, z - 3) < 6 || Math.hypot(x + 34, z + 16) < 7.5) continue; const o = { x, z, y: h - .03, s: .7 + R() * .6, ry: R() * 6 }; if (x > 28) { if (tuft.length % 3 === 0) tuft.push(Object.assign(o, { c: '#c79be8' })); else if (R() < .05) shr.push(o); } else if (R() < .17 && fl.length < 520 && !FOREST(x, z)) fl.push(Object.assign(o, { c: pick2(R, ['#ffffff', '#ffe066', '#ff9ac0', '#ffb36b', '#c9b0ff']) })); else if (FOREST(x, z) && R() < .05) shr.push(o); else if (tuft.length < 1700) tuft.push(Object.assign(o, { c: FOREST(x, z) ? '#a8d8a0' : '#ffffff' })); }
  const blade = (x, l, h) => part(new THREE.ConeGeometry(.05, h, 4), ['#6cc452', '#c8f58a'], { p: [x, h / 2, 0], r: [0, 0, l] }); g.add(instanced([blade(-.09, .3, .3), blade(0, 0, .4), blade(.09, -.3, .28)], tuft, { wind: true, outline: false, cast: false, order: 3 }));
  g.add(instanced([part(cyl(.02, .02, .28, 5), '#8fd05a', { p: [0, .14, 0] }), ...[0, 1, 2, 3, 4].map(i => part(sph(.07, 7, 5), '#ffffff', { p: [Math.cos(i * 1.257) * .085, .3, Math.sin(i * 1.257) * .085], s: [1, .5, 1] })), part(sph(.055, 7, 5), '#ffe9a0', { p: [0, .33, 0] })], fl, { wind: true, outline: false, cast: false, order: 3 }));
  g.add(instanced([part(lathe([[.05, 0], [.07, .1], [.05, .25]], 8), '#fff6e4'), part(sph(.17, 12, 8), ['#e8384f', '#ff8f7a'], { p: [0, .25, 0], s: [1, .75, 1] }), part(sph(.035, 6, 5), '#fff', { p: [.06, .37, .06] })], shr, { cast: false }));
  // Clôtures, panneau, lanternes
  const post = [part(rbox(.14, .8, .14, .04), '#c98a5c', { p: [0, .4, 0] }), part(rbox(1.5, .1, .08, .03), '#e0a878', { p: [.75, .55, 0] }), part(rbox(1.5, .1, .08, .03), '#e0a878', { p: [.75, .28, 0] })], fen = []; for (let i = 0; i < 6; i++) fen.push({ x: -26.5 + i * 1.5, z: 10.4, y: .33 }); for (let i = 0; i < 5; i++) fen.push({ x: -47.5 + i * 1.5, z: 8.6, y: .33 }); g.add(instanced(post, fen)); rect(-26.6, 10.3, -23.9, 10.5); rect(-19, 10.3, -17.5, 10.5); rect(-47.6, 8.5, -40, 8.7); fen.length = 0;
  const lan = [[-31, -9], [-37, -9], [-27, 3.2], [-15.5, 4.6]]; g.add(instanced([part(cyl(.07, .11, 2.1, 10), '#5b5480', { p: [0, 1.05, 0] }), part(rbox(.36, .42, .36, .06), '#fff0a8', { p: [0, 2.25, 0] }), part(new THREE.ConeGeometry(.34, .3, 4), '#5b5480', { p: [0, 2.6, 0], r: [0, .785, 0] })], lan.map(([x, z]) => ({ x, z, y: ground(x, z) })))); lan.forEach(([x, z]) => { circ(x, z, .2); const s = glow('#ffcf6a', 1.7, .5); s.position.set(x, ground(x, z) + 2.25, z); g.add(s); });
  // Champignons lumineux et braseros violets devant la tour
  [[37.5, -13], [44.5, -13]].forEach(([x, z]) => { put([part(lathe([[.3, 0], [.14, .3], [.14, .9], [.42, 1.2], [.36, 1.22], [0, 1.1]], 16), ['#3a2a5a', '#7b61a8'])], x, z); circ(x, z, .4); const s = glow('#c06aff', 3, .7); s.position.set(x, 1.8, z); g.add(s); anims.push((t, dt, fx) => { if (Math.random() < dt * 14) fx.add({ x: x + rand(-.2, .2), y: 1.6, z: z + rand(-.2, .2), vy: 1.4, life: .8, s: .32, c: new THREE.Color(pick(['#d98aff', '#ff8ad0', '#a86aff'])) }); }); });
  // Nuages au large
  const cl = []; for (let i = 0; i < 16; i++) cl.push({ x: -90 + i * 13 + R() * 6, z: i % 2 ? -52 - R() * 16 : 46 + R() * 10, y: i % 2 ? 4 + R() * 7 : -6, s: 2.2 + R() * 2 }); const cg = instanced([part(blob(1, .05, 1), ['#dfeaff', '#ffffff']), part(blob(.75, .05, 2), ['#dfeaff', '#ffffff'], { p: [1.05, -.15, .1] }), part(blob(.65, .05, 3), ['#dfeaff', '#ffffff'], { p: [-1, -.2, .1] }), part(blob(.5, .05, 3), ['#dfeaff', '#ffffff'], { p: [1.8, -.35, 0] })], cl.filter(c => c.y > 0), { cast: false, outline: false }); g.add(cg); anims.push(t => { cg.position.x = Math.sin(t * .03) * 10; });
  // Stèles de cours et machines à fonction
  const steles = [[-31, -6], [6, 3.4], [0, 9.8], [-18.5, 4]], icone = [(x) => { x.fillText('f(3)', 64, 82); }, x => { x.fillText('x = ?', 64, 82); }, x => { x.beginPath(); x.moveTo(26, 16); x.lineTo(26, 108); x.lineTo(112, 108); x.stroke(); x.strokeStyle = '#e8384f'; x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(30 + i * 2, 66 - Math.sin(i * .16) * 32); x.stroke(); }, x => { x.strokeRect(14, 36, 100, 56); x.beginPath(); x.moveTo(14, 64); x.lineTo(114, 64); x.moveTo(48, 36); x.lineTo(48, 92); x.moveTo(81, 36); x.lineTo(81, 92); x.stroke(); }];
  steles.forEach(([x, z], i) => { const m = put([part(rbox(1.7, .3, .8, .08), '#a79cc4', { p: [0, .15, 0] }), part(deform(rbox(1.35, 1.8, .34, .12), v => { v.x *= 1 - (v.y + .9) * .06; }), ['#b7acd2', '#f3eefc'], { p: [0, 1.12, 0] }), part(sph(.16), '#ffcf3f', { p: [0, 2.08, 0] })], x, z); const t = canvasTex(128, 128, c => { c.fillStyle = '#fffbe9'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#a9cdf0'; for (let k = 0; k < 128; k += 16) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, 128); c.moveTo(0, k); c.lineTo(128, k); c.stroke(); } c.strokeStyle = c.fillStyle = '#2a2470'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.font = 'italic 700 46px Georgia,serif'; c.textAlign = 'center'; icone[i](c); }), p = new THREE.Mesh(new THREE.PlaneGeometry(.98, .98), new THREE.MeshBasicMaterial({ map: t })); p.position.set(0, 1.2, .19); m.add(p); circ(x, z, .75); });
  const machines = [['m1', -22.6, 2], ['m2', 18.2, 1.6], ['m3', 36.8, 1.4]].map(([id, x, z], i) => { const c = [['#e8574f', '#ff9a7a'], ['#2f8f8a', '#7fd8c4'], ['#5a3a92', '#a884e8']][i], m = put([part(rbox(1.7, 1.15, 1.1, .2), c, { p: [0, .85, 0] }), ...[-1, 1].map(s => part(rbox(.3, .35, .9, .08), '#5b5480', { p: [s * .6, .16, 0] })), part(lathe([[.16, 0], [.18, .2], [.55, .62], [.5, .64], [0, .4]], 22), ['#c99a2e', '#ffe08a'], { p: [-.35, 1.38, 0] }), part(tube([[.75, .95, 0], [1.15, .95, 0], [1.3, .6, .1], [1.3, .35, .15]], .19, () => 1), '#ffcf3f'), part(cyl(.36, .36, .1, 24), '#fffbe9', { p: [0, .92, .56], r: [Math.PI / 2, 0, 0] }), part(new THREE.TorusGeometry(.37, .055, 8, 26), '#ffcf3f', { p: [0, .92, .6] }), part(sph(.12), '#7dff9a', { p: [.45, 1.5, .1] })], x, z), t = canvasTex(96, 96, k => { k.fillStyle = '#2a2470'; k.font = 'italic 700 70px Georgia,serif'; k.textAlign = 'center'; k.fillText('fgh'[i], 48, 68); }), p = new THREE.Mesh(new THREE.PlaneGeometry(.56, .56), new THREE.MeshBasicMaterial({ map: t, transparent: true })); p.position.set(0, .92, .63); m.add(p); circ(x, z, 1); return [id, m]; });
  return { steles, machines, group: g, anims, gate, gateCol, map: cv, water: wm };
}

/* ---------- Salle du trône ---------- */
function buildThrone() {
  const g = new THREE.Group(); g.position.x = TX;
  const ft = canvasTex(1024, 1280, (x, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 20; j++) { x.fillStyle = (i + j) % 2 ? '#e9dff5' : '#d3c4e8'; x.fillRect(i * 64, j * 64, 64, 64); x.strokeStyle = 'rgba(120,90,160,.18)'; x.lineWidth = 3; x.strokeRect(i * 64, j * 64, 64, 64); } x.fillStyle = '#ffcf3f'; x.fillRect(w / 2 - 118, 0, 236, h); x.fillStyle = '#d8405a'; x.fillRect(w / 2 - 102, 0, 204, h); x.fillStyle = '#e8586e'; for (let j = 0; j < 20; j++) { x.save(); x.translate(w / 2, j * 64 + 32); x.rotate(.785); x.fillRect(-13, -13, 26, 26); x.restore(); } });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(16, 20), new THREE.MeshToonMaterial({ map: ft, gradientMap })); f.rotation.x = -Math.PI / 2; f.position.z = .5; f.receiveShadow = true; g.add(f);
  const W = ['#b7a4dc', '#efe6ff'], L = [part(box(16.6, 6, .5), W, { p: [0, 3, -9.4] }), part(box(.5, 6, 20), W, { p: [-8, 3, .5] }), part(box(.5, 6, 20), W, { p: [8, 3, .5] }), part(rbox(16.6, .4, .8, .08), '#fff6e4', { p: [0, 6, -9.4] }), part(rbox(.8, .4, 20, .08), '#fff6e4', { p: [-8, 6, .5] }), part(rbox(.8, .4, 20, .08), '#fff6e4', { p: [8, 6, .5] }), part(rbox(9, .16, 6.2, .05), '#d9c8ee', { p: [0, .07, -6.1] }), part(rbox(8, .16, 5.4, .05), '#e6d9f6', { p: [0, .22, -6.3] }), part(box(3.2, .02, 5.8), '#d8405a', { p: [0, .3, -6.2] })];
  for (const s of [-1, 1]) for (const z of [-5.4, -.6, 4.2]) { L.push(part(lathe([[.62, 0], [.62, .3], [.42, .45], [.36, 2.4], [.42, 4.4], [.66, 4.7], [.66, 5], [0, 5]], 20, false), ['#e4d8f5', '#fff'], { p: [s * 6.2, 0, z] }), part(rbox(.08, 2.4, 1.1, .03), '#3f63c9', { p: [s * 7.7, 3.6, z + 2.4] }), part(rbox(.1, .5, .5, .04), '#ffcf3f', { p: [s * 7.66, 3.8, z + 2.4], r: [.785, 0, 0] })); circ(TX + s * 6.2, z, .6, 'trone'); }
  for (const x of [-4.6, 4.6]) L.push(part(rbox(1.9, 3.2, .1, .05), '#fff6e4', { p: [x, 3.2, -9.12] }), part(cyl(.95, .95, .1, 24), '#fff6e4', { p: [x, 4.8, -9.12], r: [Math.PI / 2, 0, 0] }), part(rbox(1.5, 2.9, .1, .05), '#9fe4ff', { p: [x, 3.2, -9.05] }), part(cyl(.75, .75, .1, 24), '#ffe9a0', { p: [x, 4.75, -9.05], r: [Math.PI / 2, 0, 0] }), part(box(.09, 3.2, .08), '#fff6e4', { p: [x, 3.3, -8.98] }), part(box(1.5, .09, .08), '#fff6e4', { p: [x, 3.2, -8.98] }));
  // trône, brioche royale en or, socle vide du cristal
  L.push(part(rbox(1.7, .7, 1.1, .12), ['#a8213f', '#e04058'], { p: [0, .62, -7.6] }), part(rbox(1.9, 3, .35, .16), '#ffcf3f', { p: [0, 1.9, -8.2] }), part(rbox(1.5, 2.5, .3, .14), '#d8405a', { p: [0, 1.85, -8.08] }), ...[-1, 1].flatMap(s => [part(rbox(.26, .3, 1.1, .1), '#ffcf3f', { p: [s * .92, 1.15, -7.6] }), part(sph(.2), '#ffcf3f', { p: [s * .85, 3.45, -8.2] })]), part(sph(.42), ['#d98a3c', '#ffd27a'], { p: [0, 3.55, -8.2], s: [1.2, .75, .8] }), part(sph(.22), ['#e8a050', '#ffe09a'], { p: [0, 3.9, -8.2] }));
  L.push(part(lathe([[.6, 0], [.6, .15], [.35, .3], [.3, .8], [.55, 1], [.55, 1.1], [0, 1.1]], 20, false), ['#cbb8ea', '#fff'], { p: [3.4, .28, -6.4] })); circ(TX + 3.4, -6.4, .6, 'trone'); rect(TX - 1.1, -8.6, TX + 1.1, -6.6, 'trone');
  g.add(mesh(L)); for (const x of [-4.6, 4.6]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 9), new THREE.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); s.position.set(x, 2, -5.8); s.rotation.x = -.95; g.add(s); }
  const cry = makeCrystal(['#ffb02e', '#fff0a8'], .7); cry.position.set(3.4, 1, -6.4); cry.visible = false; g.add(cry); return { group: g, crystal: cry };
}

/* ---------- Décors de combat ---------- */
function buildArena(biome) {
  const s = new THREE.Scene(), R = seeded(biome.length * 7), pal = { plaine: ['#58b6f5', '#a8e2ff', '#f0fbff', '#8ddb62', '#7acc58', '#a5e874'], foret: ['#2f8f8a', '#7fd0a8', '#d8f5c8', '#66bd5e', '#57ab57', '#7acc6a'], sombre: ['#2a1a55', '#7a4aa8', '#ff9ac0', '#8a76ae', '#7a659f', '#9b87bd'] }[biome];
  s.background = skyTex(pal[0], pal[1], pal[2]); s.fog = new THREE.Fog(pal[1], 24, 62);
  const t = canvasTex(1024, 1024, (x, w) => { x.fillStyle = pal[3]; x.fillRect(0, 0, w, w); for (let i = 0; i < 130; i++) { x.fillStyle = pal[4 + (i % 2)]; x.beginPath(); x.ellipse(R() * w, R() * w, 20 + R() * 46, 9 + R() * 18, 0, 0, 7); x.fill(); } x.fillStyle = biome === 'sombre' ? '#c7b3d6' : '#f3d99a'; x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, r = 1 + .06 * Math.sin(a * 5) + .04 * Math.sin(a * 9); x.lineTo(w / 2 + Math.cos(a) * 170 * r, w / 2 + Math.sin(a) * 92 * r); } x.fill(); });
  const f = new THREE.Mesh(new THREE.CircleGeometry(30, 60), new THREE.MeshToonMaterial({ map: t, gradientMap })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f);
  const a = [], b = [], tf = [], st = []; for (let i = 0; i < 46; i++) { const an = -Math.PI * (.02 + .96 * (i + R() * .7) / 46), r = 11 + R() * 11; (R() < .5 ? a : b).push({ x: Math.cos(an) * r * 1.25, z: Math.sin(an) * r - 1, y: -.1, s: 1.1 + R() * .9, ry: R() * 6 }); }
  const less = biome === 'plaine' ? L => L.filter((_, i) => i % 3 === 0) : L => L; if (biome === 'sombre') s.add(instanced(treeDead(), a.concat(b).filter((_, i) => i % 2))); else s.add(instanced(biome === 'foret' ? treePine('#237058', '#6cc486') : treePuff('#3f9a55', '#a6e36a', 1), less(a), { wind: true }), instanced(treePuff('#2f8a5c', '#86d86c', 3), less(b), { wind: true }));
  for (let i = 0; i < 150; i++) { const x = (R() - .5) * 30, z = (R() - .6) * 18; if (Math.hypot(x, z * 1.8) > 5.6) tf.push({ x, z, y: 0, s: .8 + R() * .7, ry: R() * 6, c: biome === 'sombre' ? '#c79be8' : '#fff' }); } const blade = (x, l, h) => part(new THREE.ConeGeometry(.05, h, 4), ['#6cc452', '#c8f58a'], { p: [x, h / 2, 0], r: [0, 0, l] }); s.add(instanced([blade(-.09, .3, .3), blade(0, 0, .4), blade(.09, -.3, .28)], tf, { wind: true, outline: false, cast: false }));
  for (let i = 0; i < 9; i++) { const an = -Math.PI * (i + .3) / 9; st.push({ x: Math.cos(an) * 8.5, z: Math.sin(an) * 6.2 - .6, y: -.1, s: .4 + R() * .5, ry: R() * 6, c: biome === 'sombre' ? '#b09ad0' : '#fff' }); } s.add(instanced(rockParts('#9a93ad', '#e6e1f0', 2), st));
  const hl = []; for (let i = 0; i < 9; i++) hl.push({ x: -44 + i * 11, z: -30 - R() * 6, y: -3, s: 7 + R() * 5, c: '#fff' }); s.add(instanced([part(blob(1, .04, 2), biome === 'sombre' ? ['#4a3578', '#7a5aa8'] : ['#5fb08a', '#9adfa0'])], hl, { outline: false, cast: false }));
  if (biome === 'sombre') { const m = mesh(evilParts()); m.position.set(1, 0, -17); m.scale.setScalar(1.15); s.add(m); } if (biome === 'plaine') { const m = mesh(castleParts()); m.position.set(-9, 0, -27); s.add(m); }
  s.add(new THREE.HemisphereLight('#ffffff', biome === 'sombre' ? '#b48ad8' : '#dcc6ee', biome === 'sombre' ? .7 : .72)); const d = new THREE.DirectionalLight(biome === 'sombre' ? '#ffc8e8' : '#fff2d8', .38); d.position.set(-1, 11, 12); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -12, right: 12, top: 12, bottom: -10, near: 1, far: 40 }); d.shadow.bias = -.0006; d.shadow.normalBias = .03; s.add(d); s.fx = new Particles(s); return s;
}
