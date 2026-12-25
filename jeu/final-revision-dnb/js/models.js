'use strict';
/* =====================================================================
   Personnages et monstres
   - EXPR      : catalogue d'expressions (yeux, bouche, sourcils)
   - makeChar  : petit personnage « chibi », décrit par une ligne de CAST
   - MONSTRES  : catalogue de monstres ; un monde ajoute les siens avec
                 MONSTRES.mon_monstre = kit => ({ h, anim })
   ===================================================================== */

/* ---------- Expressions ----------
   y : forme des yeux · b : bouche · s : sourcils [inclinaison, hauteur, dissymétrie] · j : ouverture de la mâchoire (barbus) */
const EXPR = {
  normal: { y: 'ouvert', b: 'sourire', s: [0, 0, 0] },
  confiant: { y: 'ouvert', b: 'coin', s: [.16, 0, .07] },
  malicieux: { y: 'mi', b: 'coin', s: [.12, .01, .1] },
  doux: { y: 'ouvert', b: 'petit', s: [-.14, .03, 0] },
  dort: { y: 'ferme', b: 'petit', s: [-.12, .02, 0] },
  cruel: { y: 'fache', b: 'coin', s: [.52, -.04, .12] },
  las: { y: 'mi', b: 'plat', s: [-.08, -.01, 0] },
  espiegle: { y: 'ouvert', b: 'dents', s: [-.05, .07, 0] },
  marchand: { y: 'mi', b: 'dents', s: [-.05, .05, .08] },
  hautain: { y: 'mi', b: 'coin', s: [.3, -.01, .1] },
  happy: { y: 'joie', b: 'rire', s: [-.1, .09, 0], j: 1 },
  angry: { y: 'fache', b: 'grogne', s: [.5, -.05, 0], j: .55 },
  sad: { y: 'triste', b: 'moue', s: [-.5, .05, 0], j: .15 },
  surprise: { y: 'rond', b: 'oh', s: [-.12, .15, 0], j: .8 },
  doute: { y: 'mi', b: 'biais', s: [-.12, .03, .13], j: .15 },
  hurt: { y: 'serre', b: 'aie', s: [-.42, .03, 0], j: .7 },
  ko: { y: 'ko', b: 'vague', s: [-.35, .06, 0], j: .4 },
  ready: { y: 'decide', b: 'coin', s: [.34, -.02, 0], j: .1 },
  effort: { y: 'fache', b: 'serre', s: [.5, -.06, 0], j: .2 },
  cri: { y: 'fache', b: 'cri', s: [.55, -.03, 0], j: 1 },
  sort: { y: 'decide', b: 'oh', s: [.3, .05, 0], j: .7 },
  garde: { y: 'serre', b: 'serre', s: [.4, -.05, 0], j: .1 },
  joie: { y: 'joie', b: 'rire', s: [-.12, .11, 0], j: 1 }
};
/* L'expression qu'impose une posture de combat */
const POSE_EXPR = { ko: 'ko', hurt: 'hurt', wind: 'effort', swing: 'cri', cast: 'sort', guard: 'garde', win: 'joie', cheer: 'joie', ready: 'ready' };
const PARLE = { calme: ['petit', 'a', 'oh', 'a', 'e'], fache: ['grogne', 'cri', 'serre', 'cri'], joie: ['rire', 'a', 'rire', 'e'] };
const YEUX_OUVERTS = { ouvert: 1, mi: 1, decide: 1, fache: 1, triste: 1, rond: 1 };

/* ---------- Visage dessiné (yeux, nez, bouche) ---------- */
const faceCache = {};
function faceTex(f, yeux, bouche) {
  const key = JSON.stringify(f) + yeux + '|' + bouche; if (faceCache[key]) return faceCache[key];
  const S = LEGER ? 256 : 384, t = canvasTex(S, S, x => {
    x.scale(S / 256, S / 256); x.lineCap = 'round'; x.lineJoin = 'round';
    const ink = f.ink || '#3a1c36', eye = f.eye || '#3a78c9', skin = new THREE.Color(f.skin || '#ffd9b8'), css = c => '#' + c.getHexString();
    const ombre = css(skin.clone().multiply(new THREE.Color('#eab0a8'))), clair = css(new THREE.Color(eye).lerp(new THREE.Color('#ffffff'), .55)), fonce = css(new THREE.Color(eye).lerp(new THREE.Color('#1c0c30'), .55));
    const ell = (cx, cy, a, b, c, r = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, a, b, r, 0, 7); x.fill(); };
    const line = (c, w, ...p) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(p[0], p[1]); if (p.length === 4) x.lineTo(p[2], p[3]); else for (let i = 2; i < p.length; i += 4) x.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); x.stroke(); };
    const D = f.dx || 47, Y = f.ey || 132, H = f.eh || 31, W = f.ew || 24;
    // joues
    if (!f.noBlush) for (const s of [-1, 1]) { const fort = yeux === 'joie' ? .55 : .36; ell(128 + s * (D + 27), Y + 41, 16, 8.5, `rgba(255,112,112,${fort})`); for (const k of [-6, 1]) line(`rgba(226,72,88,${fort})`, 2.4, 128 + s * (D + 27) + k + 4, Y + 37, 128 + s * (D + 27) + k, Y + 45); }
    if (f.rousseur) for (const s of [-1, 1]) for (const [a, b] of [[-9, -6], [0, -9], [8, -5]]) ell(128 + s * (D - 6) + a, Y + 40 + b, 2, 2, '#c97a4a');
    if (f.lueur) for (const s of [-1, 1]) { const g = x.createRadialGradient(128 + s * D, Y, 8, 128 + s * D, Y, 46); g.addColorStop(0, f.lueur); g.addColorStop(.5, f.lueur + '88'); g.addColorStop(1, f.lueur + '00'); x.fillStyle = g; x.fillRect(128 + s * D - 48, Y - 48, 96, 96); }
    for (const s of [-1, 1]) {
      const cx = 128 + s * D; let ty = yeux;
      if (ty === 'joie') { x.strokeStyle = ink; x.lineWidth = 8; x.beginPath(); x.ellipse(cx, Y + 13, 21, 22, 0, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); if (f.lash) line(ink, 4.5, cx + s * 20, Y + 4, cx + s * 28, Y - 1); continue; }
      if (ty === 'ferme') { x.strokeStyle = ink; x.lineWidth = 7; x.beginPath(); x.ellipse(cx, Y + 2, 21, 13, 0, Math.PI * .1, Math.PI * .9); x.stroke(); if (f.lash) line(ink, 4.5, cx + s * 19, Y + 8, cx + s * 27, Y + 11); continue; }
      if (ty === 'serre') { line(ink, 8, cx + s * 19, Y - 14, cx - s * 14, Y + 2); line(ink, 8, cx - s * 14, Y + 2, cx + s * 19, Y + 16); continue; }
      if (ty === 'ko') { x.strokeStyle = ink; x.lineWidth = 6; x.beginPath(); for (let a = 0; a < 15; a += .25) { const r = 2 + a * 1.35; x.lineTo(cx + Math.cos(a * s) * r, Y + 2 + Math.sin(a * s) * r); } x.stroke(); continue; }
      // œil ouvert : la paupière du haut découpe l'œil, c'est elle qui donne l'humeur
      const rond = ty === 'rond', w = W * (rond ? 1.1 : 1), h = H * (rond ? 1.12 : 1);
      const inn = { ouvert: -.86, mi: -.1, decide: -.28, fache: .02, triste: -.88, rond: -1.05 }[ty], out = { ouvert: -.74, mi: -.16, decide: -.72, fache: -.78, triste: -.02, rond: -1.05 }[ty], arc = { ouvert: -.5, mi: -.16, decide: -.12, fache: -.02, triste: -.14, rond: -.3 }[ty];
      const xi = cx - s * w, xo = cx + s * w, yi = Y + h * inn * .8, yo = Y + h * out * .8, yc = (yi + yo) / 2 + h * arc;
      x.save(); x.beginPath(); x.moveTo(xi, yi); x.quadraticCurveTo(cx, yc, xo, yo); x.lineTo(xo + s * 9, Y + 60); x.lineTo(xi - s * 9, Y + 60); x.closePath(); x.clip();
      x.beginPath(); x.ellipse(cx, Y, w, h, 0, 0, 7); x.clip();
      x.fillStyle = f.sclera || '#fff'; x.fillRect(cx - 40, Y - 50, 80, 100);
      const ix = cx - s * 3, k = rond ? .62 : 1, iy = Y + (rond ? 0 : 3);
      ell(ix, iy, w * .8 * k, h * .9 * k, fonce); ell(ix, iy + h * .16 * k, w * .66 * k, h * .7 * k, eye); ell(ix, iy + h * .52 * k, w * .46 * k, h * .28 * k, clair); ell(ix, iy + h * .02, w * .34 * k, h * .42 * k, ink);
      x.save(); x.beginPath(); x.moveTo(xi, yi + 9); x.quadraticCurveTo(cx, yc + 9, xo, yo + 9); x.lineTo(xo, Y - 60); x.lineTo(xi, Y - 60); x.fillStyle = 'rgba(60,20,80,.28)'; x.fill(); x.restore(); // ombre de la paupière
      ell(ix - 7 * k, Math.max(iy - h * .36 * k, yc + 14), 6.6 * k, 8 * k, '#fff'); ell(ix + 7 * k, iy + h * .42 * k, 3.4, 4, '#fff'); if (ty === 'triste') ell(ix + 1, iy + h * .72, 10, 4.5, 'rgba(255,255,255,.85)');
      x.restore();
      // cil du haut, plein et effilé vers l'intérieur
      const e = f.lash ? 1.25 : 1; x.fillStyle = ink; x.beginPath(); x.moveTo(xi - s * 1, yi + 3); x.quadraticCurveTo(cx - s * 2, yc - 5 * e, xo + s * 5 * e, yo - 1); x.quadraticCurveTo(xo + s * 3, yo + 6, xo - s * 1, yo + 9); x.quadraticCurveTo(cx, yc + 6 * e, xi - s * 1, yi + 3); x.fill();
      if (f.lash) { line(ink, 5, xo - s * 1, yo + 3, xo + s * 10, yo - 7); line(ink, 4, xo, yo + 9, xo + s * 9, yo + 4); }
      if (ty === 'mi' || ty === 'triste') line(ombre, 4, xi + s * 5, yi - 9, cx, yc - 13, xo, yo - 9);
      line(ombre, 3.2, cx - s * 9, Y + h + 3, cx + s * 3, Y + h + 5, cx + s * 13, Y + h - 2);
      if (ty === 'fache' && !f.noBlush) line(ombre, 4, xi - s * 7, yi - 8, xi - s * 10, yi + 5);
    }
    if (!f.noNose) { x.fillStyle = ombre; x.beginPath(); x.moveTo(125, Y + 33); x.quadraticCurveTo(133, Y + 34, 134, Y + 38); x.quadraticCurveTo(129, Y + 42, 123, Y + 39); x.fill(); }
    if (f.pansement) { x.save(); x.translate(128, Y + 34); x.rotate(-.12); x.fillStyle = '#fff3dc'; x.strokeStyle = '#c98a68'; x.lineWidth = 2; x.beginPath(); x.rect(-17, -6, 34, 12); x.fill(); x.stroke(); x.fillStyle = '#f0b48c'; x.fillRect(-7, -5, 14, 10); x.restore(); }
    if (f.noMouth) return;
    const X = 128, M = Y + (f.my || 60), lip = f.lip || '#8a2c40', gueule = '#8f2540', langue = '#ff8091';
    // bouche ouverte : contour, intérieur, dents, langue
    const ouvre = (w, h, { dents = 0, bas = 0, plat = 0, trou = 0 } = {}) => {
      const p = () => { x.beginPath(); x.moveTo(X - w, M - h * .35 + plat); x.quadraticCurveTo(X, M - h * .35 - plat, X + w, M - h * .35 + plat); x.quadraticCurveTo(X + w * .95, M + h * .85, X, M + h * .9); x.quadraticCurveTo(X - w * .95, M + h * .85, X - w, M - h * .35 + plat); x.closePath(); };
      p(); x.fillStyle = gueule; x.fill(); x.save(); p(); x.clip(); ell(X, M + h * .95, w * .7, h * .55, langue); if (dents) { x.fillStyle = '#fff'; x.fillRect(X - w * .82, M - h, w * 1.64, h * .65 + dents); if (trou) { x.fillStyle = gueule; x.fillRect(X + 2, M - h, 8, h * .65 + dents + 1); } } if (bas) { x.fillStyle = '#fff'; x.fillRect(X - w * .6, M + h * .62, w * 1.2, h); } x.restore(); p(); x.strokeStyle = lip; x.lineWidth = 4.5; x.stroke();
    };
    const B = {
      sourire: () => line(lip, 5.5, X - 14, M - 3, X, M + 9, X + 14, M - 3), petit: () => line(lip, 5, X - 9, M, X, M + 6, X + 9, M),
      coin: () => { line(lip, 5.5, X - 13, M + 3, X + 3, M + 8, X + 17, M - 6); line(lip, 4, X + 14, M - 9, X + 20, M - 4); }, plat: () => line(lip, 5, X - 11, M + 1, X, M, X + 11, M + 1), biais: () => line(lip, 5.5, X - 13, M - 2, X, M + 1, X + 13, M + 6),
      moue: () => { line(lip, 5.5, X - 12, M + 7, X, M - 6, X + 12, M + 7); line(ombre, 4, X - 5, M + 14, X + 5, M + 14); }, grogne: () => { x.beginPath(); x.moveTo(X - 19, M + 9); x.quadraticCurveTo(X, M - 13, X + 19, M + 9); x.quadraticCurveTo(X, M + 5, X - 19, M + 9); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = lip; x.lineWidth = 5; x.stroke(); },
      rire: () => ouvre(21, 21, { dents: 5, trou: f.trou }), dents: () => ouvre(18, 13, { dents: 6, trou: f.trou }), a: () => ouvre(13, 14, { dents: 3 }), e: () => ouvre(15, 9, { dents: 2 }), oh: () => { ell(X, M + 3, 9, 12, gueule); ell(X, M + 9, 6, 5, langue); x.strokeStyle = lip; x.lineWidth = 4.5; x.beginPath(); x.ellipse(X, M + 3, 9, 12, 0, 0, 7); x.stroke(); },
      cri: () => ouvre(20, 25, { dents: 6, bas: 1, plat: 3 }), aie: () => ouvre(15, 15, { dents: 4, plat: 5 }),
      serre: () => { x.beginPath(); x.ellipse(X, M + 2, 19, 9, 0, 0, 7); x.fillStyle = '#fff'; x.fill(); x.save(); x.clip(); for (const k of [-10, 0, 10]) line('#c9a9b8', 2.6, X + k, M - 9, X + k, M + 13); line('#c9a9b8', 2.6, X - 20, M + 2, X + 20, M + 2); x.restore(); x.strokeStyle = lip; x.lineWidth = 5; x.beginPath(); x.ellipse(X, M + 2, 19, 9, 0, 0, 7); x.stroke(); },
      vague: () => { x.strokeStyle = lip; x.lineWidth = 5.5; x.beginPath(); for (let i = -16; i <= 16; i += 2) x.lineTo(X + i, M + 3 + Math.sin(i * .55) * 4); x.stroke(); }
    };
    (B[bouche] || B.sourire)();
    if (f.crocs && bouche !== 'vague') for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X + s * 14, M - 5); x.lineTo(X + s * 5, M - 4); x.lineTo(X + s * 9.5, M + 13); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = lip; x.lineWidth = 2; x.stroke(); }
    if (f.fossette) for (const s of [-1, 1]) line(ombre, 4, 128 + s * 27, M - 9, 128 + s * 31, M - 2, 128 + s * 28, M + 5);
  });
  t.anisotropy = 8; return faceCache[key] = t;
}

/* ---------- Géométrie lisse ---------- */
const HEAD = .43, HC = .4; // rayon et hauteur du centre de la tête par rapport au cou
/* Tête : joues rondes, menton fin. Prend une direction, renvoie un point de la surface */
function crane(v, k = 1) {
  const n = v.clone().normalize(), b = Math.max(0, -n.y), jo = Math.exp(-Math.pow((n.y + .3) / .22, 2)) * .035 * Math.max(0, n.z + .2);
  return new V3(n.x * (1 - .27 * b * b + jo) * HEAD * k, n.y * .95 * HEAD * k, n.z * (.97 - .07 * b + jo * .5) * HEAD * k);
}
/* Point sur la tête : a = angle autour (0 devant, + à sa gauche), e = élévation, d = distance à la peau */
const surTete = (a, e, d = 0) => { const n = new V3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), p = crane(n).add(n.multiplyScalar(d)); return [p.x, p.y + HC, p.z]; };
function indexed(pos, idx) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
/* Grille fermée en rond : n anneaux de m points */
function anneaux(pos, n, m) { const I = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m, c = a + m, d = b + m; I.push(a, c, b, b, c, d); } return indexed(pos, I); }
const teteGeo = () => { const n = 22, m = 32, P = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const t = i / (n - 1) * Math.PI, a = j / m * 6.28319, p = crane(new V3(Math.sin(t) * Math.sin(a), -Math.cos(t), Math.sin(t) * Math.cos(a))); P.push(p.x, p.y, p.z); } const g = anneaux(P, n, m), N = g.attributes.normal; for (let j = 0; j < m; j++) { N.setXYZ(j, 0, -1, 0); N.setXYZ((n - 1) * m + j, 0, 1, 0); } return retourne(g); };
const retourne = g => { g.computeBoundingSphere(); const P = g.attributes.position, N = g.attributes.normal, c = g.boundingSphere.center; let s = 0; for (let i = 0; i < P.count; i++) s += (P.getX(i) - c.x) * N.getX(i) + (P.getY(i) - c.y) * N.getY(i) + (P.getZ(i) - c.z) * N.getZ(i); if (s < 0) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const q = I[i]; I[i] = I[i + 1]; I[i + 1] = q; } g.index.needsUpdate = true; g.computeVertexNormals(); } return g; };
/* Mèche : ruban bombé qui s'affine en pointe. ctr = centre vers lequel sa face plate est tournée */
function meche(pts, w, { th = .5, ctr = [0, HC, 0], seg = 12, rad = 8, prof } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), C = new V3(...ctr), P = [], T = new V3(), N = new V3(), B = new V3(), q = new V3();
  prof = prof || (u => u < .32 ? lerp(.55, 1, smooth(0, .32, u)) : Math.pow(1 - (u - .32) / .68, .75));
  for (let i = 0; i <= seg; i++) {
    const u = i / seg; c.getPointAt(u, q); c.getTangentAt(u, T); N.copy(q).sub(C); N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N); const r = Math.max(w * prof(u), .0015);
    for (let j = 0; j < rad; j++) { const a = j / rad * 6.28319, k = Math.cos(a) * r, l = Math.sin(a) * r * th; P.push(q.x + B.x * k + N.x * l, q.y + B.y * k + N.y * l, q.z + B.z * k + N.z * l); }
  }
  return anneaux(P, seg + 1, rad);
}
/* Calotte de cheveux ou de casque : bord net, qui rentre dans la peau. devant/cote/nuque = élévation du bord */
function calotte(devant, cote, nuque, ep = .06, k = [1, 1, 1]) {
  const n = 12, m = 36, tilt = .55, P = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const az = j / m * 6.28319, c = Math.cos(az), fin = c > 0 ? lerp(cote, devant, Math.pow(c, 1.4)) : lerp(cote, nuque, Math.pow(-c, 1.2)), last = i === n - 1, t = Math.min(i, n - 2) / (n - 2) * (Math.PI / 2 - fin + tilt * c);
    const d = new V3(Math.sin(t) * Math.sin(az), Math.cos(t), Math.sin(t) * c), y = d.y * Math.cos(tilt) + d.z * Math.sin(tilt), z = d.z * Math.cos(tilt) - d.y * Math.sin(tilt); d.y = y; d.z = z;
    const p = crane(d, last ? .97 : 1).add(d.multiplyScalar(last ? 0 : ep * (i === n - 2 ? .8 : 1))); P.push(p.x * k[0], p.y * k[1] + HC, p.z * k[2]);
  }
  return retourne(anneaux(P, n, m));
}
const bordCalotte = (az, devant, cote, nuque, ep) => { const c = Math.cos(az), fin = c > 0 ? lerp(cote, devant, Math.pow(c, 1.4)) : lerp(cote, nuque, Math.pow(-c, 1.2)), t = Math.PI / 2 - fin + .55 * c, d = new V3(Math.sin(t) * Math.sin(az), 0, 0), y = Math.cos(t), z = Math.sin(t) * c; d.y = y * Math.cos(.55) + z * Math.sin(.55); d.z = z * Math.cos(.55) - y * Math.sin(.55); const p = crane(d).add(d.multiplyScalar(ep)); return [p.x, p.y + HC, p.z]; };
/* Profil de révolution (spline) et rayon à une hauteur donnée */
const profil = pts => { const L = new THREE.SplineCurve(pts.map(v2)).getPoints(pts.length * 6); return y => { let b = L[0]; for (const p of L) { if (p.y >= y && p !== b) return lerp(b.x, p.x, clamp((y - b.y) / (p.y - b.y || 1), 0, 1)); b = p; } return b.x; }; };
/* Pièce de tissu posée sur un corps de révolution, bords fermés : tabliers, galons, revers.
   a0..a1 angles, y0/y1 hauteurs (nombres ou fonctions de u, de 0 à 1) */
function pan(R, a0, a1, y0, y1, ep = .018, nu = 14, nv = 8) {
  const F = v => typeof v === 'function' ? v : () => v, B = F(y0), H = F(y1), A0 = F(a0), A1 = F(a1), P = [], I = [], M = nu + 3;
  for (let j = 0; j <= nv + 2; j++) for (let i = 0; i <= nu + 2; i++) {
    const u = clamp((i - 1) / nu, 0, 1), v = clamp((j - 1) / nv, 0, 1), bord = i === 0 || j === 0 || i === nu + 2 || j === nv + 2, y = lerp(B(u), H(u), v), a = lerp(A0(v), A1(v), u), r = R(y) + (bord ? -.03 : ep); P.push(Math.sin(a) * r, y, Math.cos(a) * r);
  }
  for (let j = 0; j < nv + 2; j++) for (let i = 0; i < nu + 2; i++) { const a = j * M + i; I.push(a, a + 1, a + M, a + 1, a + M + 1, a + M); }
  return indexed(P, I);
}
const gal = (R, y0, y1, ep = .02) => pan(R, -Math.PI, Math.PI, y0, y1, ep, 32, 2); // galon qui fait le tour
const etoile = (r, ep = .03, n = 5, k = .48) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, q = i % 2 ? r * k : r; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } return new THREE.ExtrudeGeometry(s, { depth: ep, bevelEnabled: false }); };
const engrenage = (r, ep = .03, n = 9) => { const s = new THREE.Shape(), q = r * .78; for (let i = 0; i < n; i++) for (const [d, k] of [[-.3, q], [-.2, r], [.2, r], [.3, q]]) { const a = (i + d) / n * 6.28319; s[i || d !== -.3 ? 'lineTo' : 'moveTo'](Math.sin(a) * k, Math.cos(a) * k); } const h = new THREE.Path(); h.absarc(0, 0, r * .32, 0, 6.28319, true); s.holes.push(h); return new THREE.ExtrudeGeometry(s, { depth: ep, bevelEnabled: false }); };
const CUIVRE = '#d9824a', LAITON = '#e8b84a';
const tore = (r, t, s = 26) => new THREE.TorusGeometry(r, t, 8, s);
const OR = '#ffc93c', H1 = Math.PI / 2;

/* ---------- Cheveux, barbes ---------- */
function hairParts(o) {
  const c = o.hair, d = o.hair2 || c, L = [], add = (g, col) => L.push(part(g, col, { k: 1 }));
  // m : mèche définie par trois points [angle, élévation, distance au crâne]
  const cv = o.hat && o.hat !== 'hood' ? .5 : 1; // sous un chapeau, les mèches se plaquent
  const m = (a, b, e, w, col = c, opt) => add(meche([surTete(a[0], a[1], cv < 1 ? -.03 : a[2]), surTete(b[0], b[1], b[2] * cv), surTete(...e)], w, opt), col);
  const duo = f => [-1, 1].forEach(f);
  if (o.hs === 'spiky') {
    add(calotte(.7, .05, -.66, .05), d);
    // pics rejetés vers l'arrière, du plus bas au plus haut
    for (const [a, e, l, w] of [[2.2, -.35, .2, .13], [-2.2, -.35, .2, .13], [2.75, -.3, .24, .14], [-2.75, -.3, .24, .14], [1.75, .05, .22, .14], [-1.75, .05, .22, .14], [2.35, .2, .3, .16], [-2.35, .2, .3, .16], [3.14, .1, .32, .17], [1.5, .5, .26, .15], [-1.5, .5, .26, .15], [2.3, .75, .33, .17], [-2.3, .75, .33, .17], [3.14, .75, .36, .18]]) m([a * .85, e + .35, .0], [a, e + .2, .1], [a * 1.04, e - .02, l], w, e < 0 ? d : c, { th: .7 });
    add(meche([[-.05, HC + .36, .1], [-.2, HC + .52, -.05], [-.42, HC + .56, -.24]], .16, { th: .7 }), c); add(meche([[.05, HC + .36, .1], [.17, HC + .54, -.06], [.38, HC + .6, -.26]], .16, { th: .7 }), c); add(meche([[0, HC + .36, 0], [-.02, HC + .56, -.14], [-.06, HC + .62, -.42]], .17, { th: .7 }), c); add(meche([[.08, HC + .38, .14], [.12, HC + .55, .1], [.03, HC + .66, .1]], .07, { th: .7 }), c);
    // frange balayée sur le côté
    m([.55, 1.1, .02], [.15, .82, .12], [-.3, .33, .07], .13); m([.35, 1.15, .02], [-.35, .86, .12], [-.86, .24, .07], .135); m([.5, 1.1, .02], [.55, .8, .12], [.3, .4, .08], .11); m([.6, 1.1, .02], [.9, .78, .12], [.86, .2, .07], .125); m([-.4, 1.1, .02], [-1.1, .75, .11], [-1.28, .1, .06], .11, d); m([.7, 1.05, .02], [1.25, .7, .11], [1.32, .08, .06], .11, d);
  } else if (o.hs === 'undercut') { // côtés ras, grande mèche rejetée en arrière
    add(calotte(.6, .0, -.6, .03), d);
    if (!o.hat) for (const [x, h, z, w, col] of [[-.27, .5, -.2, .13, d], [.27, .5, -.2, .13, d], [-.15, .6, -.3, .16, c], [.17, .6, -.3, .16, c], [0, .66, -.38, .17, c]]) add(meche([[x * .9, HC + .27, .28], [x * 1.05, HC + h - .02, .24], [x * 1.1, HC + h, -.06], [x * 1.15 + .03, HC + h - .13, z - .14]], w, { th: .6, prof: u => u < .25 ? lerp(.5, 1, u * 4) : Math.pow(1 - (u - .25) / .75, .5) }), col);
    if (o.hat) { m([.3, .7, 0], [-.1, .6, .1], [-.62, .25, .08], .12); m([.3, .7, 0], [.6, .55, .1], [.9, .2, .07], .11); } else m([.1, .9, .06], [-.35, .8, .16], [-.62, .3, .1], .075); duo(s => m([s * 1.25, .35, .02], [s * 1.32, .05, .04], [s * 1.2, -.3, .02], .07, d));
  } else if (o.hs === 'boucles') { // boucles rondes
    add(calotte(.62, .05, -.66, .06), d);
    const H = o.hat && o.hat !== 'serretete' ? 0 : 1, B = [[.0, .78, .14], [.42, .7, .14], [-.42, .74, .15], [.86, .55, .14], [-.88, .56, .14], [1.25, .2, .13], [-1.25, .2, .13], [1.55, -.2, .12], [-1.55, -.2, .12], [2.1, -.05, .16], [-2.1, -.05, .16], [2.7, -.1, .16], [-2.7, -.1, .16], [2.0, -.5, .13], [-2.0, -.5, .13], [2.6, -.6, .14], [-2.6, -.6, .14], [3.14, -.5, .14]]; if (H) B.push([1.6, .5, .17], [-1.6, .5, .17], [2.4, .5, .18], [-2.4, .5, .18], [3.14, .4, .18], [.6, 1.1, .17], [-.6, 1.1, .17], [2.2, 1.05, .19], [-2.2, 1.05, .19], [0, 1.45, .17]);
    B.forEach(([a, e, q], i) => L.push(part(sph(H ? q : q * .82, 16, 12), i % 3 === 1 ? d : c, { p: surTete(a, H ? e : Math.min(e, .44), H ? .07 : .02), k: 1 })));
  } else if (o.hs === 'queue') { // tirés en arrière, noués haut
    add(calotte(.68, .12, -.6, .045), d); for (const a of [-1.0, -.5, 0, .5, 1.0]) m([a, .72, .0], [a * 1.3, 1.1, .08], [a > 0 ? 2.6 : -2.6, .75, .08], .15, Math.abs(a) > .8 ? d : c, { th: .45 });
    const y = o.hat ? -.12 : .3; L.push(part(tore(.085, .035), o.lien || LAITON, { p: [0, HC + y, -.47], r: [.5, 0, 0], k: 2 })); for (const [x, l, w, col] of [[0, .72, .16, c], [-.12, .55, .12, d], [.12, .5, .12, d]]) add(meche([[0, HC + y, -.42], [x * .8, HC + y + .1, -.62], [x * 1.4, HC + y - .2, -.76], [x * 1.8, HC + y - l, -.66]], w, { ctr: [0, HC - .2, 0], th: .7 }), col);
    m([.3, .95, .03], [-.2, .84, .14], [-.7, .22, .08], .075); duo(s => m([s * 1.0, .6, .02], [s * 1.18, .15, .06], [s * 1.05, -.42, .05], .06, c));
  } else if (o.hs === 'tresses') { // deux tresses, bagues de laiton
    add(calotte(.7, -.1, -.66, .055), d); duo(s => { m([s * .02, 1.1, .02], [s * .42, .84, .11], [s * .98, .22, .06], .15); m([s * .5, 1.1, .02], [s * 1.1, .6, .1], [s * 1.35, -.2, .07], .14, d); for (let i = 0; i < 6; i++) { const u = i / 5; L.push(part(sph(.105 - u * .035, 14, 10), i % 2 ? d : c, { p: [s * (.42 + .02 * Math.sin(i)), HC - .2 - i * .125, .14 + u * .1], s: [1, .82, .95], k: 1 })); } L.push(part(cyl(.062, .062, .055, 16), LAITON, { p: [s * .42, HC - .9, .25], k: 2 })); add(meche([[s * .42, HC - .91, .25], [s * .44, HC - .99, .27], [s * .42, HC - 1.09, .29]], .07), c); });
  } else if (o.hs === 'carre') { // carré net, frange droite
    add(calotte(.7, -.3, -.75, .055), d); const net = { th: .4, prof: u => u > .96 ? .02 : u < .3 ? lerp(.7, 1, u / .3) : 1 }; for (const a of [-.62, -.31, 0, .31, .62]) m([a * .7, 1.1, .02], [a * .95, .8, .11], [a, .42 - Math.abs(a) * .1, .075], .092, Math.abs(a) === .31 ? d : c, net);
    for (const a of [1.12, -1.12, 1.55, -1.55, 2.05, -2.05, 2.6, -2.6, 3.14]) m([a, .7, .02], [a, 0, .1], [a, Math.abs(a) < 1.3 ? -.66 : -.8, .1], .155, Math.abs(a) > 1.4 && Math.abs(a) < 1.6 ? d : c, net);
  } else if (o.hs === 'couettes') { // deux couettes bouclées
    add(calotte(.7, .0, -.68, .05), d); m([-.1, 1.1, .02], [.32, .86, .12], [.7, .3, .07], .13); m([.1, 1.1, .02], [-.3, .86, .12], [-.62, .34, .07], .13); m([0, 1.1, .02], [0, .82, .12], [.08, .46, .08], .1);
    duo(s => { m([s * 1.0, .7, .02], [s * 1.22, .1, .07], [s * 1.08, -.4, .06], .08); L.push(part(tore(.08, .035), LAITON, { p: [s * .43, HC + .06, -.16], r: [0, H1 - s * .3, 0], k: 2 })); for (const [q, w, col] of [[0, .17, c], [.12, .13, d]]) add(meche([[s * .4, HC + .06, -.16 - q], [s * .64, HC + .1, -.18 - q], [s * .74, HC - .22, -.12 - q], [s * .6, HC - .5, -.06 - q], [s * .76, HC - .7 + q, .02 - q]], w, { seg: 16, th: .75, ctr: [s * .4, HC - .3, 1] }), col); });
  } else if (o.hs === 'crete') { // crête d'inventeur
    add(calotte(.58, .0, -.6, .028), d); for (let i = o.goggles ? 1 : 0; i < 7; i++) { const e = .72 + i * .36, l = .34 - Math.abs(i - 2) * .035; add(meche([surTete(0, e, -.02), surTete(0, e + .1, .16), surTete(0, e + .32, l)], .15, { th: .75, ctr: [1, HC, 0] }), i % 2 ? d : c); } if (!o.goggles) m([.05, .85, .04], [-.12, .72, .14], [-.28, .3, .09], .07); duo(s => m([s * 1.25, .3, .02], [s * 1.3, 0, .035], [s * 1.2, -.35, .02], .06, d));
  } else if (o.hs === 'ondule') { // longs cheveux ondulés
    add(calotte(.72, -.1, -.7, .055), d); for (const a of [1.5, -1.5, 2.05, -2.05, 2.6, -2.6, 3.14]) { const x = Math.sin(a), z = Math.cos(a), k = a > 0 ? 1 : -1; add(meche([[x * .38, HC + .12, z * .38], [x * .56, HC - .16, z * .5], [x * .44, HC - .4, z * .44], [x * .6, HC - .62, z * .54], [x * .48 + k * .03, HC - .86, z * .5]], .19, { th: .5, seg: 16, ctr: [0, HC - .3, 0] }), Math.abs(a) > 1.9 && Math.abs(a) < 2.2 ? d : c); }
    m([.5, 1.1, .02], [-.1, .86, .13], [-.72, .3, .07], .15); m([.5, 1.1, .02], [.85, .7, .11], [1.08, .1, .07], .13); duo(s => add(meche([surTete(s * 1.1, .5, .04), surTete(s * 1.25, -.05, .1), [s * .36, HC - .34, .26], [s * .46, HC - .56, .24], [s * .36, HC - .74, .28]], .085, { seg: 14 }), d));
  } else if (o.hs === 'rideau') { // raie au milieu, mèches en rideau
    add(calotte(.74, -.05, -.72, .055), d); for (const a of [1.7, -1.7, 2.25, -2.25, 2.75, -2.75, 3.14]) m([a * .8, 1.2, .0], [a, .3, .12], [a * 1.02, -.72, .13], .17, Math.abs(a) === 2.25 || a > 3 ? d : c);
    duo(s => { m([s * .05, 1.2, .02], [s * .5, .86, .15], [s * .98, .08, .13], .15); m([s * .1, 1.2, .02], [s * .85, .8, .13], [s * 1.28, -.3, .1], .15, d); m([s * .03, 1.1, .03], [s * .28, .8, .13], [s * .62, .3, .09], .085); });
  } else if (o.hs === 'herisson') { // court, tout en petits pics
    add(calotte(.66, .08, -.56, .06), d); for (const [e, n, l, dec] of [[-.2, 7, .2, .5], [.18, 8, .24, 0], [.56, 8, .28, .5], [.95, 6, .32, 0], [1.3, 3, .34, .5]]) for (let i = 0; i < n; i++) { const a = ((i + dec) / n * 2 - 1) * Math.PI; if (Math.cos(a) > .35 && e < .6) continue; m([a, e + .1, .0], [a, e + .12, .1], [a + .08, e + (e < .3 ? .1 : .22), e < .3 ? l + .08 : l], e < .3 ? .092 : .115, e < .3 ? d : c, { th: .85, ctr: [.01, HC - 1.2, .02] }); }
    for (const [a, t, w] of [[-.75, .36, .09], [-.4, .4, .1], [0, .42, .1], [.4, .38, .1], [.78, .34, .09]]) m([a * .8 + .1, 1.0, .02], [a + .06, .74, .14], [a - .08, t, .12], w); duo(s => m([s * 1.2, .45, .02], [s * 1.3, .12, .06], [s * 1.2, -.2, .04], .08, d));
  } else if (o.hs === 'catogan') { // mi-long noué sur la nuque
    add(calotte(.7, -.05, -.66, .06), c); for (const a of [1.6, -1.6, 2.2, -2.2, 2.8, -2.8]) m([a * .7, 1.1, .02], [a, .4, .09], [a > 0 ? 2.95 : -2.95, -.45, .07], .15, Math.abs(a) > 2 && Math.abs(a) < 2.5 ? d : c, { th: .4 });
    L.push(part(tore(.075, .035), LAITON, { p: [0, HC - .24, -.45], r: [-.5, 0, 0], k: 2 })); for (const [x, l, w, col] of [[0, .66, .13, c], [.07, .5, .1, d]]) add(meche([[0, HC - .22, -.42], [x, HC - .34, -.56], [x * 1.5 + .03, HC - .52, -.52], [x * 2 + .1, HC - .24 - l, -.42]], w, { th: .75, ctr: [0, HC - .3, 0], seg: 14 }), col);
    m([.45, 1.15, .02], [-.05, .86, .15], [-.7, .26, .1], .14); m([.4, 1.15, .02], [-.6, .8, .13], [-1.12, -.02, .09], .12, d); m([.5, 1.15, .02], [.85, .78, .12], [1.05, .1, .09], .125); m([.45, 1.1, .02], [.42, .82, .13], [.3, .42, .1], .08);
  } else if (o.hs === 'dreads') { // tresses fines remontées, bagues de laiton
    add(calotte(.62, .0, -.62, .04), d); let i = 0; for (const [a, e, l] of [[.35, .95, .5], [-.35, .95, .5], [1.0, .75, .56], [-1.0, .75, .56], [1.5, .45, .56], [-1.5, .45, .56], [2.0, .8, .6], [-2.0, .8, .6], [2.2, .25, .5], [-2.2, .25, .5], [2.75, .55, .62], [-2.75, .55, .62], [3.14, .95, .66], [3.14, .1, .5]]) {
      const n = surTete(a, e, .06), x = Math.abs(a) < .5 ? Math.sign(a) * 1.25 : a, y = surTete(x * 1.02, e - .45, .16), z = [Math.sin(x) * .56, HC + .42 - l - (e < .5 ? .12 : 0), Math.cos(x) * .5]; add(meche([surTete(a, e + .1, .0), n, y, z], .062, { th: 1, seg: 14, prof: u => .92 + .12 * Math.sin(u * 40) - (u > .97 ? .8 : 0) }), i++ % 3 ? c : d); if (i >> 1 & 1) L.push(part(tore(.06, .024, 16), LAITON, { p: [lerp(y[0], z[0], .62), lerp(y[1], z[1], .62), lerp(y[2], z[2], .62)], r: [H1, 0, 0], k: 2 })); }
    m([.15, .8, .02], [-.2, .66, .13], [-.5, .12, .1], .06, c, { th: 1 });
  } else if (o.hs === 'rafale') { // tout soufflé d'un côté
    add(calotte(.7, .0, -.64, .055), d); for (const [a, e, da, de, l, w, col] of [[-1.5, .1, .5, -.3, .1, .12, d], [-2.2, .1, .7, -.1, .16, .15, d], [-2.9, .1, .8, -.05, .22, .16, d], [2.6, .1, -.8, .0, .3, .17, c], [1.9, .15, -.5, .0, .38, .17, c], [-1.9, .65, 1.0, .0, .16, .17, c], [-2.8, .7, 1.1, -.1, .3, .18, c], [2.5, .7, -.9, -.1, .42, .18, c], [1.6, .6, -.25, -.1, .46, .17, c]]) m([a, e + .15, .0], [a - Math.sign(a) * -da * (a > 0 ? 1 : -1) * .5 * (a > 0 ? 1 : 1), e + .22, .12], [a > 0 ? a + da : a - da * .9, e + de + .1, l], w, col, { th: .65 });
    for (const [a, e, t, l, w] of [[-.9, .9, .35, .12, .13], [-.5, 1.0, .75, .14, .14], [-.1, 1.05, 1.15, .22, .15]]) m([a - .4, e + .1, .02], [a + .2, e - .02, .18], [t, e - .5, l], w); add(meche([[-.2, HC + .4, .1], [.02, HC + .6, .06], [.34, HC + .66, .0], [.66, HC + .52, -.06]], .15, { th: .65 }), c); add(meche([[-.18, HC + .4, -.12], [.04, HC + .58, -.16], [.36, HC + .58, -.2], [.62, HC + .38, -.24]], .16, { th: .65 }), c); m([-1.0, .6, .02], [-1.2, .2, .06], [-1.02, -.18, .05], .07, d); m([1.0, .6, .02], [1.25, .3, .1], [1.55, .0, .22], .1);
  } else if (o.hs === 'ebouriffe') { // boucles souples en bataille
    add(calotte(.68, .0, -.68, .06), d); const g = { th: .75, seg: 14 }; [[1.5, .4, 1], [-1.5, .4, -1], [2.1, .1, -1], [-2.1, .1, 1], [2.7, .3, 1], [-2.7, .3, -1], [3.14, -.1, 1], [1.7, -.1, 1], [-1.7, -.1, -1], [2.0, .8, 1], [-2.0, .8, -1], [3.0, .9, -1]].forEach(([a, e, q], i) => add(meche([surTete(a, e + .3, .0), surTete(a + q * .2, e + .1, .13), surTete(a + q * .05, e - .2, .17), surTete(a - q * .22, e - .34, .1), surTete(a - q * .3, e - .16, .17)], .13, g), i % 3 ? c : d));
    for (const [a, q, t] of [[-.72, -1, .3], [-.25, 1, .4], [.25, -1, .42], [.7, 1, .32]]) add(meche([surTete(a * .8, 1.1, .02), surTete(a + q * .06, .86, .15), surTete(a + q * .12, .6, .13), surTete(a - q * .06, t, .1), surTete(a - q * .22, t + .08, .13)], .115, g), c); for (const [x, y, z] of [[-.18, .58, -.05], [.16, .62, -.1], [0, .56, -.28]]) add(meche([[x * .5, HC + .36, z * .5], [x, HC + y - .02, z], [x * 1.9, HC + y, z - .03], [x * 2.1, HC + y - .13, z]], .13, g), c);
  } else if (o.hs === 'long') {
    add(calotte(.72, -.1, -.7, .055), d);
    for (const a of [2.1, -2.1, 2.62, -2.62, 3.14]) { const x = Math.sin(a), z = Math.cos(a); add(meche([[x * .36, HC + .12, z * .38], [x * .52, HC - .3, z * .5 - .02], [x * .46, HC - .66, z * .46 - .06], [x * .36, HC - .86, z * .5 - .02]], .21, { th: .45, seg: 12, ctr: [0, HC - .3, 0] }), Math.abs(a) > 3 ? d : c); }
    duo(s => { add(meche([surTete(s * 1.0, .75, .04), surTete(s * 1.24, .1, .09), [s * .43, HC - .36, .2], [s * .33, HC - .68, .25]], .1, { seg: 12 }), c); add(meche([surTete(s * 1.45, .5, .04), surTete(s * 1.55, -.1, .08), [s * .49, HC - .42, .06], [s * .45, HC - .78, .12]], .12, { seg: 12 }), d); });
    m([-.1, 1.1, .02], [.32, .86, .12], [.66, .36, .07], .13); m([.1, 1.1, .02], [-.3, .86, .12], [-.52, .42, .07], .13); m([0, 1.1, .02], [-.04, .82, .13], [.1, .46, .08], .1); m([.3, 1.1, .02], [.85, .75, .1], [1.05, .2, .07], .11); m([-.3, 1.1, .02], [-.8, .75, .1], [-1.0, .24, .07], .12);
  } else if (o.hs === 'bob') {
    add(calotte(.72, -.3, -.75, .06), d);
    for (const a of [1.75, -1.75, 2.3, -2.3, 2.8, -2.8]) m([a, .6, .02], [a, -.1, .1], [a * .97, -.85, .1], .19, Math.abs(a) > 2.5 ? d : c, { prof: u => u < .5 ? lerp(.6, 1, u * 2) : Math.pow(1 - (u - .5) * 2, .5) });
    duo(s => m([s * .9, .8, .03], [s * 1.2, .15, .09], [s * 1.02, -.5, .07], .11)); m([.35, 1.1, .02], [-.2, .86, .12], [-.62, .4, .07], .14); m([.4, 1.1, .02], [.7, .8, .12], [.82, .32, .07], .13); m([.35, 1.1, .02], [.25, .84, .13], [.06, .5, .08], .11);
  } else if (o.hs === 'bun') {
    add(calotte(.62, .0, -.7, .05), c); add(new THREE.SphereGeometry(.17, 20, 14).translate(0, HC + .47, -.17), c); L.push(part(tore(.12, .03), o.hair2 || c, { p: [0, HC + .36, -.13], r: [H1 - .35, 0, 0], k: 1 }), part(cyl(.014, .014, .5, 8), '#ffb84a', { p: [0, HC + .47, -.17], r: [0, 0, 1.15] }), part(sph(.04, 10, 8), '#ff6f91', { p: [.23, HC + .57, -.17] }));
    duo(s => { m([s * .05, 1.1, .02], [s * .6, .84, .1], [s * 1.12, .28, .05], .15); m([s * 1.2, .3, .03], [s * 1.35, .0, .07], [s * 1.2, -.3, .1], .05, d); });
  } else if (o.hs === 'fringe') { m([-.2, .56, -.06], [.2, .5, .05], [.66, .28, .05], .11); m([.2, .56, -.06], [-.3, .5, .05], [-.7, .26, .05], .11); m([.1, .56, -.06], [.02, .5, .06], [.14, .38, .06], .085); duo(s => m([s * .8, .5, -.02], [s * 1.02, .25, .05], [s * 1.02, -.1, .04], .08, d)); }
  else if (o.hs === 'court') { add(calotte(.6, .1, -.6, .035), c); duo(s => m([s * 1.05, .5, .02], [s * 1.2, .15, .04], [s * 1.12, -.2, .03], .07)); }
  if (o.beard && o.barbe) {
    const b = o.beard, b2 = o.beard2 || b, B = (pts, w, col, opt) => add(meche(pts, w, Object.assign({ ctr: [0, HC - .2, -.1] }, opt)), col), bague = (x, y, z, r) => L.push(part(cyl(r, r, .06, 18), LAITON, { p: [x, y, z], k: 2 }));
    duo(s => B([[s * -.02, HC - .115, .47], [s * .14, HC - .15, .51], [s * .32, HC - .17, .45], [s * .46, HC - .02, .38], [s * .42, HC + .06, .39]], .07, b, { seg: 14, th: .8 }));
    if (o.barbe === 'tresse') { duo(s => { B([surTete(s * 1.2, .05, .02), surTete(s * 1.0, -.55, .08), [s * .2, HC - .42, .36]], .13, b2); for (let i = 0; i < 4; i++) L.push(part(sph(.1 - i * .014, 14, 10), i % 2 ? b2 : b, { p: [s * (.13 + i * .012), HC - .43 - i * .115, .4 + i * .006], s: [1, .85, .85], k: 1 })); bague(s * .17, HC - .87, .42, .058); B([[s * .17, HC - .88, .42], [s * .18, HC - .95, .43], [s * .17, HC - 1.03, .42]], .055, b); }); }
    if (o.barbe === 'ronde') for (const [x, y, z, q] of [[0, -.45, .38, .15], [.17, -.4, .35, .14], [-.17, -.4, .35, .14], [.31, -.26, .27, .13], [-.31, -.26, .27, .13], [.4, -.08, .15, .11], [-.4, -.08, .15, .11], [.1, -.56, .36, .12], [-.1, -.56, .36, .12]]) L.push(part(sph(q, 16, 12), q > .13 ? b : b2, { p: [x, HC + y, z], k: 1 }));
    if (o.barbe === 'favoris') duo(s => { B([surTete(s * 1.3, .2, .01), surTete(s * 1.12, -.15, .08), [s * .5, HC - .26, .3]], .15, b, { th: .7 }); B([surTete(s * 1.25, -.1, .01), surTete(s * 1.05, -.45, .07), [s * .44, HC - .42, .26]], .13, b2, { th: .7 }); });
  } else if (o.beard) {
    const b = o.beard, b2 = o.beard2 || b, B = (pts, w, col, opt) => add(meche(pts, w, Object.assign({ ctr: [0, HC - .2, -.1] }, opt)), col);
    // barbe en longues mèches superposées, creusée au centre pour laisser voir la bouche
    duo(s => { B([surTete(s * 1.2, .05, .02), surTete(s * 1.05, -.5, .09), [s * .26, HC - .5, .3], [s * .16, HC - .68, .34]], .15, b2, { seg: 11 }); B([surTete(s * .95, -.3, .02), [s * .27, HC - .33, .4], [s * .15, HC - .56, .42], [s * .06, HC - .76, .38]], .13, b, { seg: 11 }); });
    B([[0, HC - .27, .34], [0, HC - .42, .44], [0, HC - .62, .44], [.03, HC - .86, .36]], .15, b, { seg: 11 });
    duo(s => B([[s * -.02, HC - .115, .47], [s * .13, HC - .15, .5], [s * .27, HC - .19, .44], [s * .37, HC - .1, .38]], .062, b, { seg: 10, th: .8 }));
  }
  if (o.stache) { // moustache en guidon, cirée
    duo(s => add(meche([[s * -.03, HC - .13, .47], [s * .16, HC - .18, .54], [s * .38, HC - .16, .5], [s * .56, HC + .0, .44], [s * .53, HC + .17, .42], [s * .41, HC + .15, .43], [s * .43, HC + .05, .44]], .098, { th: .85, seg: 20, ctr: [0, HC, .1], prof: u => u < .25 ? lerp(.7, 1, u * 4) : Math.pow(1 - (u - .25) / .75, .62) }), o.stache));
  }
  return L;
}
/* ---------- Couvre-chefs ---------- */
function hatParts(o) {
  const goggles = (e, d, sangle = 1) => { if (sangle) { const V = []; for (let i = 0; i < 32; i++) { const a = i / 32 * 6.28319; V.push(new V3(...surTete(a, e - .04 - .25 * (1 - Math.cos(a)) / 2, sangle === 1 ? d - .02 : sangle))); } P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V, true), 40, .034, 8, true), '#6a3a2a'); } duo(s => { P(cyl(.125, .135, .09, 26), LAITON, { p: surTete(s * .33, e, d), r: [H1 - e + .04, 0, -s * .3], k: 2 }); P(cyl(.098, .098, .012, 26), o.verre || '#7fe6ff', { p: surTete(s * .33, e, d + .05), r: [H1 - e + .04, 0, -s * .3], k: 1 }); }); P(sph(.04, 12, 10), CUIVRE, { p: surTete(0, e, d + .02), k: 2 }); };
  const L = [], c = o.hatC, c2 = o.hatC2 || c, h = o.hat, duo = f => [-1, 1].forEach(f), P = (g, col, p) => L.push(part(g, col, p));
  if (h === 'witch') {
    const r = [-.2, 0, .05], y = HC + .27, band = o.band || OR;
    P(lathe([[0, .02], [.34, .02], [.6, -.05], [.8, .02], [.84, .06], [.8, .07], [.6, .01], [.4, .07], [0, .1]], 40), [c, c2], { p: [0, y, -.04], r }); P(tore(.825, .02, 40), band, { p: [0, y + .055, -.04], r: [H1 - .2, .05, 0] });
    P(meche([[0, y - .02, -.05], [0, y + .32, -.11], [.03, y + .6, -.2], [.2, y + .8, -.33], [.42, y + .74, -.4]], .42, { th: 1, seg: 16, rad: 20, ctr: [0, y, 9], prof: u => Math.pow(1 - u, .8) * .98 + .02 }), [c, c2]);
    P(cyl(.385, .41, .11, 32), band, { p: [0, y + .115, -.075], r: [-.2, 0, .05] }); if (!o.meca) P(etoile(.14, .05), '#fff6c9', { p: [.02, y + .16, .315], r: [-.35, 0, .1] }); P(o.meca ? engrenage(.09, .04) : etoile(.07, .04), band, { p: [.42, y + .74, -.4], r: [0, .4, .3] }); if (o.meca) { P(engrenage(.15, .035), CUIVRE, { p: [.36, y + .16, .12], r: [-.2, 1.2, 0], k: 2 }); P(engrenage(.09, .035, 8), LAITON, { p: [.4, y + .29, .0], r: [-.2, 1.4, 0], k: 2 }); }
  } else if (h === 'hood') {
    P(calotte(.6, -.55, -1.0, .1), c); const B = []; // le galon suit le bord du capuchon
    for (let i = 0; i <= 30; i++) { const az = lerp(-1.95, 1.95, i / 30); B.push(new V3(...bordCalotte(az, .6, -.55, -1.0, .085))); }
    P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(B), 44, .042, 8), o.trim); P(tore(.24, .075, 28), c, { p: [0, HC - .37, .0], r: [H1, 0, 0] });
    duo(s => { P(meche([[s * .22, HC + .32, -.08], [s * .31, HC + .54, -.08], [s * .37, HC + .78, -.1]], .17, { th: .55, ctr: [s * .3, HC + .5, -3], prof: u => Math.pow(1 - u, .7) }), c); P(meche([[s * .245, HC + .4, .0], [s * .315, HC + .55, .0], [s * .355, HC + .7, -.045]], .1, { th: .35, ctr: [s * .3, HC + .5, -3], prof: u => Math.pow(1 - u, .7) }), '#ff9fb2'); });
  } else if (h === 'crown') {
    const y = HC + .3, z = -.05, r = [-.1, 0, .05];
    P(sph(.335, 26, 18), ['#a8213f', '#e23f58'], { p: [0, y + .1, z], s: [1, .85, 1] }); P(lathe([[.35, 0], [.38, .01], [.395, .15], [.37, .16], [.35, .02]], 32, false), OR, { p: [0, y, z], r, k: 2 }); P(tore(.385, .03, 32), '#fff', { p: [0, y + .005, z], r: [H1 - .1, .05, 0] });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28319, X = Math.sin(a), Z = Math.cos(a), q = i % 2 ? .16 : .25; P(new THREE.ConeGeometry(.085, q, 4), OR, { p: [X * .385 - .01, y + .14 + q / 2 - Z * -.035, Z * .385 + z], r: [Z * .12 - .05, a, -X * .12], s: [1, 1, .45], k: 2 }); P(sph(.036, 10, 8), i % 2 ? '#fff' : '#ff5f7e', { p: [X * .41, y + .16 + q - Z * -.035, Z * .41 + z - .01] }); if (!(i % 2)) P(new THREE.OctahedronGeometry(.045), i % 4 ? '#5fe0a0' : '#4fc3ff', { p: [X * .4, y + .085 - Z * -.035, Z * .4 + z], s: [1, 1.2, 1] }); }
    P(sph(.055, 12, 10), OR, { p: [0, y + .42, z - .03], k: 2 }); if (o.meca) { P(engrenage(.14, .035), CUIVRE, { p: [0, y + .09, .345], r: [-.15, 0, 0], k: 2 }); P(sph(.045, 12, 8), '#7fe6ff', { p: [0, y + .09, .39] }); duo(s => { P(cyl(.05, .042, .3, 16), CUIVRE, { p: [s * .22, y + .42, -.22], r: [-.15, 0, -s * .18], k: 2 }); P(tore(.05, .02, 18), LAITON, { p: [s * .247, y + .57, -.243], r: [H1 - .15, 0, 0], k: 2 }); }); }
  } else if (h === 'helm') {
    const t = o.trim || OR; P(calotte(.5, -.12, -.6, .075), [c2, c], { k: 2 });
    const V = []; for (let i = 0; i <= 14; i++) V.push(surTete(lerp(-1.25, 1.25, i / 14), .5 - .16 * Math.pow(Math.abs(i / 7 - 1), 2), .085)); P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V.map(q => new V3(...q))), 24, .035, 8), t, { k: 2 });
    P(meche([surTete(0, .56, .07), surTete(0, .3, .085), surTete(0, -.02, .07)], .05, { th: .5, prof: u => 1 - u * .45 }), t, { k: 2 }); duo(s => { P(meche([surTete(s * 1.18, .3, .06), surTete(s * 1.1, -.2, .07), surTete(s * .86, -.62, .05)], .115, { th: .3 }), c, { k: 2 }); P(sph(.05, 10, 8), t, { p: surTete(s * 1.35, .28, .1), k: 2 }); });
    P(meche([surTete(0, .7, .08), surTete(0, 1.4, .1), [0, HC + .42, -.32]], .035, { th: 1.2, prof: () => 1 }), t, { k: 2 }); if (o.plume) for (const [x, k] of [[-.05, .85], [.05, .92], [0, 1]]) P(meche([[x * .3, HC + .46, -.02], [x, HC + .46 + .34 * k, -.12], [x * 1.8, HC + .5 + .2 * k, -.44 * k], [x * 2, HC + .16, -.66 * k]], .1, { th: .8, ctr: [0, HC, -.2] }), o.plume);
  } else if (h === 'casquette') { // casquette gavroche
    P(deform(sph(.5, 30, 20), v => { v.y = v.y > 0 ? v.y * .62 : v.y * .56; v.z *= v.z > 0 ? 1.2 : 1.05; v.x *= 1.04; }), [c2, c], { p: [0, HC + .3, -.07], r: [-.16, 0, .06] }); for (const a of [0, 1.05, 2.09]) P(new THREE.TorusGeometry(.5, .008, 6, 40, Math.PI), css2(c, '#1a0c1c', .4), { p: [0, HC + .305, -.07], r: [0, a + .3, 0], s: [1.02, .625, 1.03] });
    P(deform(cyl(.4, .4, .035, 34), v => { v.z = v.z > 0 ? v.z * .95 : 0; v.y -= v.x * v.x * .28; }), css2(c, '#1a0c1c', .25), { p: [0, HC + .27, .33], r: [.22, 0, .03] }); P(sph(.045, 12, 8), o.band || LAITON, { p: [.02, HC + .605, -.1], k: 2 }); P(engrenage(.085, .025), LAITON, { p: [.32, HC + .4, .36], r: [-.25, .7, 0], k: 2 });
  } else if (h === 'aviateur') { // bonnet d'aéronaute à oreillettes
    P(calotte(.6, -.1, -.75, .07), [c2, c]); P(meche([surTete(0, .62, .065), surTete(0, 1.5, .08), surTete(3.14, .3, .065)], .05, { th: .4, prof: () => 1 }), css2(c, '#1a0c1c', .3)); const V = []; for (let i = 0; i <= 26; i++) V.push(new V3(...bordCalotte(lerp(-1.6, 1.6, i / 26), .6, -.1, -.75, .06))); P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 36, .045, 8), o.trim2 || '#fff3dc');
    duo(s => { P(meche([surTete(s * 1.35, .15, .05), surTete(s * 1.25, -.3, .07), surTete(s * 1.0, -.8, .04)], .14, { th: .3 }), c); P(cyl(.075, .085, .05, 20), LAITON, { p: surTete(s * 1.45, -.06, .09), r: [0, 0, H1], k: 2 }); if (o.oreilles) { P(meche([[s * .22, HC + .34, -.06], [s * .31, HC + .55, -.06], [s * .37, HC + .76, -.08]], .16, { th: .5, ctr: [s * .3, HC + .5, -3], prof: u => Math.pow(1 - u, .7) }), c); P(meche([[s * .245, HC + .41, .015], [s * .315, HC + .55, .01], [s * .355, HC + .68, -.03]], .095, { th: .35, ctr: [s * .3, HC + .5, -3], prof: u => Math.pow(1 - u, .7) }), '#ff9fb2'); } });
  } else if (h === 'serretete') { // oreilles de chat mécaniques
    const V = []; for (let i = 0; i <= 20; i++) { const a = lerp(-1.5, 1.5, i / 20); V.push(new V3(Math.sin(a) * .54, HC + Math.cos(a) * .54, -.02)); } P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V), 30, .035, 8), LAITON, { k: 2 });
    duo(s => { P(meche([[s * .22, HC + .5, -.03], [s * .31, HC + .68, -.03], [s * .37, HC + .88, -.05]], .17, { th: .45, ctr: [s * .3, HC + .6, -3], prof: u => Math.pow(1 - u, .7) }), CUIVRE, { k: 2 }); P(meche([[s * .245, HC + .56, .04], [s * .315, HC + .69, .035], [s * .355, HC + .82, .0]], .1, { th: .35, ctr: [s * .3, HC + .6, -3], prof: u => Math.pow(1 - u, .7) }), '#7fe6ff'); P(sph(.03, 10, 8), LAITON, { p: [s * .37, HC + .88, -.05], k: 2 }); P(engrenage(.12, .05), LAITON, { p: [s * .55, HC + .02, -.02], r: [0, s * H1, 0], k: 2 }); P(sph(.045, 12, 8), '#7fe6ff', { p: [s * .6, HC + .02, -.02] }); });
  } else if (h === 'marine') { // casquette de capitaine
    P(lathe([[0, .0], [.475, -.02], [.475, .1], [.59, .2], [.55, .29], [0, .31]], 34), [css2(c, '#8a90b0', .2), c], { p: [0, HC + .24, -.05], r: [-.14, 0, .05] }); P(cyl(.485, .485, .1, 32), o.band2 || '#2f3f78', { p: [0, HC + .285, -.055], r: [-.14, 0, .05] }); P(deform(cyl(.38, .38, .03, 30), v => { v.z = v.z > 0 ? v.z * .8 : 0; v.y -= v.x * v.x * .25; }), '#2a2440', { p: [0, HC + .25, .35], r: [.3, 0, 0] }); P(engrenage(.09, .03), LAITON, { p: [.01, HC + .42, .455], r: [-.2, 0, 0], k: 2 }); P(sph(.03, 10, 8), '#7fe6ff', { p: [.01, HC + .42, .49] });
  } else if (h === 'top') {
    const p = [0, HC + .31, -.05], r = [-.14, 0, .07], R = profil([[.36, 0], [.335, .2], [.36, .42], [.44, .66]]);
    P(lathe([[0, .0], [.4, -.02], [.62, .03], [.68, .1], [.65, .11], [.55, .055], [.36, .04], [0, .05]], 40), [c2, c], { p, r }); P(lathe([[.36, .0], [.335, .2], [.36, .42], [.44, .66], [.42, .69], [0, .67]], 34), [c2, c], { p, r }); P(gal(R, .05, .19, .016), o.band, { p, r }); P(gal(R, .195, .225, .02), OR, { p, r, k: 2 }); P(new THREE.OctahedronGeometry(.075), '#7df0c0', { p: [-.26, HC + .44, .24], s: [.8, 1.2, .6] });
    for (const [x, k, q] of [[-.36, 1, o.band], [-.42, .82, '#ff8a6a']]) P(meche([[x, HC + .4, .02], [x - .2, HC + .4 + .4 * k, -.05], [x - .3, HC + .4 + .78 * k, -.25], [x - .12, HC + .4 + .9 * k, -.5]], .13, { th: .3, seg: 12, ctr: [0, HC + .5, 0], prof: u => .35 + .65 * Math.sin(Math.pow(u, .7) * 3.05) }), q);
  } else if (h === 'straw') {
    const p = [0, HC + .25, -.05], r = [-.16, 0, .03]; P(lathe([[0, .0], [.5, -.03], [.7, -.02], [.74, .02], [.7, .035], [.5, .02], [.37, .06], [.355, .24], [.27, .31], [0, .33]], 40), ['#e3ae4c', '#ffe08a'], { p, r }); for (const q of [.5, .62]) P(tore(q, .012, 40), '#c98d34', { p: [0, HC + .27, -.05], r: [H1 - .16, .03, 0] }); P(cyl(.368, .385, .085, 32), o.band || '#e4574f', { p: [0, HC + .355, -.067], r });
    if (o.brin) { P(meche([[.28, HC + .33, .2], [.42, HC + .55, .16], [.5, HC + .8, .02]], .07, { th: .3 }), o.brin); P(meche([[.3, HC + .33, .16], [.5, HC + .48, .08], [.66, HC + .62, -.06]], .06, { th: .3 }), '#fff'); }
  } else if (h === 'turban') { // étoffe enroulée, avec une broche
    P(sph(.46, 30, 20), [c2, c], { p: [0, HC + .24, -.06], s: [1.03, .72, 1.05], r: [-.16, 0, 0] }); for (const [y, r, t, a] of [[.16, .45, .1, .1], [.27, .44, .1, -.14], [.37, .38, .095, .12]]) P(tore(r, t, 34), css2(c, a > 0 ? '#ffffff' : '#1a0c1c', .12), { p: [0, HC + y, -.05], r: [H1 - .16, a, 0] }); P(engrenage(.09, .04), LAITON, { p: [0, HC + .3, .44], r: [-.2, 0, 0], k: 2 }); P(sph(.05, 12, 8), o.band || '#7fe6ff', { p: [0, HC + .3, .48] });
    if (o.pan) P(meche([[-.36, HC + .16, -.2], [-.52, HC - .1, -.2], [-.46, HC - .5, -.12], [-.5, HC - .74, -.02]], .13, { th: .3 }), c);
  } else if (h === 'cheche') { // long voile de désert, tenu par un cordon
    P(calotte(.62, -.5, -.95, .085), [c2, c]); for (const y of [.2, .27]) P(tore(.485, .032, 40), o.band || '#5f3424', { p: [0, HC + y, -.03], r: [H1 - .2, 0, 0] }); P(tore(.25, .1, 28), c, { p: [0, HC - .37, 0], r: [H1, 0, 0] }); duo(s => P(meche([[s * .4, HC - .1, .02], [s * .46, HC - .42, .1], [s * .34, HC - .7, .2]], .12, { th: .4 }), c));
  } else if (h === 'bouffon') { // bonnet à trois pointes, avec un grelot au bout de chacune
    P(calotte(.6, .02, -.7, .075), [c2, c]); [[-1, 0, c2], [1, 0, c], [0, -.75, o.band || c2]].forEach(([x, z, q]) => { P(meche([[x * .2, HC + .36, z * .3], [x * .52, HC + .72, z * .5], [x * .86, HC + .62, z * .8], [x * .92, HC + .26, z * .9]], .27, { th: 1, seg: 18, rad: 16, ctr: [0, HC, 0], prof: u => Math.pow(1 - u, .7) }), q); P(sph(.085, 14, 10), LAITON, { p: [x * .92, HC + .2, z * .9], k: 2 }); }); P(tore(.47, .06, 34), o.band || LAITON, { p: [0, HC + .13, -.02], r: [H1 - .16, 0, 0] });
  } else if (h === 'canotier') { // chapeau de forain, plat et rayé
    const p = [0, HC + .27, -.05], r = [-.16, 0, .05]; P(cyl(.64, .64, .045, 38), [c2, c], { p, r }); P(cyl(.385, .4, .26, 34), [c2, c], { p: [0, HC + .41, -.075], r }); P(cyl(.405, .41, .12, 34), o.band || ROUGE, { p: [0, HC + .355, -.066], r });
  } else if (h === 'mineur') { // casque de mineur et sa lampe
    P(calotte(.48, .1, -.35, .09), [c2, c], { k: 2 }); P(deform(cyl(.6, .6, .04, 36), v => { v.z *= v.z > 0 ? 1.12 : .96; v.y -= v.x * v.x * .1; }), css2(c, '#1a0c1c', .22), { p: [0, HC + .19, .0], r: [-.02, 0, 0] }); P(meche([surTete(0, .56, .1), surTete(0, 1.2, .13), surTete(3.14, .5, .1)], .06, { th: .6, prof: () => 1 }), css2(c, '#ffffff', .3), { k: 2 });
    P(cyl(.15, .12, .14, 22), LAITON, { p: [0, HC + .42, .52], r: [H1 - .16, 0, 0], k: 2 }); P(sph(.115, 16, 10), '#fffbd0', { p: [0, HC + .43, .585], s: [1, 1, .5] }); P(tore(.13, .03, 22), LAITON, { p: [0, HC + .43, .585], r: [-.16, 0, 0], k: 2 });
  } else if (h === 'kepi') { // képi très droit, visière vernie et cocarde
    const p = [0, HC + .42, -.07], r = [-.1, 0, 0]; P(cyl(.43, .47, .5, 36), [c2, c], { p, r }); P(cyl(.46, .46, .06, 36), o.band || LAITON, { p: [0, HC + .67, -.095], r, k: 2 }); P(tore(.465, .035, 36), o.band || LAITON, { p: [0, HC + .2, -.045], r: [H1 - .1, 0, 0], k: 2 }); P(cyl(.5, .5, .035, 30), '#1c1a34', { p: [0, HC + .17, .16], r: [.16, 0, 0], s: [.92, 1, .9] }); P(cyl(.13, .13, .05, 22), o.cocarde || '#e8485a', { p: [0, HC + .46, .4], r: [H1 - .1, 0, 0] }); P(cyl(.07, .07, .07, 18), '#ffffff', { p: [0, HC + .46, .405], r: [H1 - .1, 0, 0] }); if (o.plumet) P(meche([[0, HC + .62, .36], [0, HC + .95, .36], [.02, HC + 1.24, .3]], .13, { th: 1, prof: u => .6 + Math.sin(u * 3.1) * .5 }), o.plumet);
  } else if (h === 'pig') {
    const cs = o.hatC || '#7a84a6', sk = o.skin || '#ffa9b8', fo = css2(sk, '#e58aa0');
    duo(s => { P(meche([[s * .24, HC + .3, .06], [s * .4, HC + .54, .12], [s * .5, HC + .4, .3]], .15, { th: .4, ctr: [s * .3, HC, -.2] }), sk); P(meche([[s * .27, HC + .37, .135], [s * .39, HC + .51, .19], [s * .46, HC + .42, .315]], .085, { th: .2, ctr: [s * .3, HC, -.2] }), fo); P(meche([[s * .17, HC - .25, .36], [s * .21, HC - .245, .45], [s * .235, HC - .14, .465]], .042, { th: 1, prof: u => Math.pow(1 - u, .6) }), '#fffbe8'); });
    P(cyl(.13, .165, .17, 24), fo, { p: [0, HC - .075, .455], r: [H1, 0, 0], s: [1.15, 1, .9] }); duo(s => P(sph(.034, 10, 8), '#7a2846', { p: [s * .062, HC - .07, .537], s: [1, 1.45, .5] }));
    P(calotte(.52, .28, -.5, .07), [cs, css2(cs, '#ffffff', .35)], { k: 2 }); const V = []; for (let i = 0; i <= 14; i++) V.push(surTete(lerp(-1.4, 1.4, i / 14), .5 - .06 * Math.pow(Math.abs(i / 7 - 1), 2), .08)); P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(V.map(q => new V3(...q))), 24, .032, 8), o.trim || '#4a4468', { k: 2 }); for (const a of [-1, -.5, 0, .5, 1]) P(sph(.026, 8, 6), '#fff3c0', { p: surTete(a, .49, .115) });
    P(new THREE.ConeGeometry(.08, .26, 14), '#eef2ff', { p: [0, HC + .62, -.06], k: 2 }); P(tore(.085, .025, 18), o.trim || '#4a4468', { p: [0, HC + .495, -.06], r: [H1, 0, 0], k: 2 });
    if (o.crete) for (let i = 0; i < 5; i++) { const e = .85 + i * .38; P(meche([surTete(0, e, .05), surTete(0, e + .12, .2), surTete(0, e + .45, .3)], .09, { th: .8 }), o.crete); }
  }
  if (o.lunettes) { duo(s => { const q = surTete(s * .37, -.05, .05); P(tore(.112, .014, 28), o.lunettes, { p: q, r: [0, s * .37, 0], k: 2 }); P(meche([surTete(s * .66, -.02, .05), surTete(s * 1.0, .04, .05), surTete(s * 1.4, .05, .03)], .014, { th: 1, prof: () => 1 }), o.lunettes, { k: 2 }); }); P(meche([surTete(-.1, -.02, .06), surTete(0, .02, .07), surTete(.1, -.02, .06)], .014, { th: 1, prof: () => 1 }), o.lunettes, { k: 2 }); }
  if (o.goggles) goggles(...(o.goggles === 1 ? [.66, .15] : o.goggles)); // lunettes d'aéronaute : [élévation, distance, sangle]
  if (o.monocle) { P(tore(.125, .018, 28), OR, { p: surTete(.37, -.06, .05), r: [0, .37, 0], k: 2 }); P(meche([surTete(.62, -.2, .05), surTete(.85, -.7, .06), [.24, HC - .52, .24]], .009, { th: 1, prof: () => 1, seg: 12 }), OR, { k: 2 }); }
  if (o.nez) P(sph(.062, 16, 12), o.nez, { p: surTete(0, -.23, .025), s: [1.1 * (o.nezT || 1), .9 * (o.nezT || 1), o.nezT || 1], k: 3 });
  return L;
}
const css2 = (a, b, t = .5) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

/* ---------- Tenues ----------
   Chaque tenue reçoit un kit : R (rayon du corps selon la hauteur), add(géométrie, couleur, options), o (la fiche), dos(...) pour ce qui flotte derrière */
const boutons = (k, ys, col, a = 0, r = .022) => ys.forEach(y => k.add(sph(r, 10, 8), col, { p: [Math.sin(a) * (k.R(y) + .025), y, Math.cos(a) * (k.R(y) + .025)], k: 2 }));
const pose = (k, geo, col, a, y, d = .02, o = {}) => k.add(geo, col, Object.assign({ p: [Math.sin(a) * (k.R(y) + d), y, Math.cos(a) * (k.R(y) + d)], r: [o.i || -.12, a, o.z || 0] }, o.k ? { k: o.k } : {}, o.s ? { s: o.s } : {}));
const ceinture = (k, y, h, col, boucle = OR) => { k.add(gal(k.R, y - h / 2, y + h / 2, .022), col); if (boucle) { pose(k, rbox(.115, h + .035, .04, .018), boucle, 0, y, .025, { k: 2 }); pose(k, rbox(.05, h - .03, .05, .008), col, 0, y, .028); } };
const TENUES = {
  aventurier(k) {
    const { R, o, add } = k; add(gal(R, .285, .345, .014), o.trim || '#ffe7a8'); add(pan(R, -.42, .42, u => .71 - .17 * (1 - Math.abs(u * 2 - 1)), .8, .016), o.sleeve); add(pan(R, -.5, .5, u => .69 - .2 * (1 - Math.abs(u * 2 - 1)), u => .72 - .17 * (1 - Math.abs(u * 2 - 1)), .024), o.trim || '#ffe7a8');
    add(pan(R, v => lerp(1.25, -.62, v) - .1, v => lerp(1.25, -.62, v) + .13, .44, .74, .03, 3, 14), o.belt || '#7a4a35'); ceinture(k, .455, .075, o.belt || '#7a4a35'); pose(k, rbox(.13, .12, .08, .03), '#9a5f3c', -.95, .4, .04); pose(k, rbox(.14, .055, .09, .025), '#7a4a35', -.95, .445, .045); pose(k, sph(.016, 8, 6), OR, -.95, .415, .09, { k: 2 });
  },
  meca(k) { // aventurier steampunk : gilet de cuir, cuivre, cristal en pile
    const { R, o, add } = k; add(gal(R, .285, .34, .014), CUIVRE, { k: 2 }); add(pan(R, .3, 2 * Math.PI - .3, .34, .79, .022, 34), '#8a5236'); [-1, 1].forEach(s => { add(pan(R, s > 0 ? .28 : -.4, s > 0 ? .4 : -.28, .34, .78, .032, 3), '#5f3424'); for (const y of [.53, .62]) pose(k, sph(.019, 8, 6), LAITON, s * .5, y, .032, { k: 2 }); });
    ceinture(k, .44, .085, '#4a2a22', null); pose(k, engrenage(.09, .03), LAITON, 0, .44, .025, { k: 2 }); pose(k, new THREE.OctahedronGeometry(.034), '#6ff0ff', 0, .44, .06);
    pose(k, cyl(.062, .062, .03, 22), LAITON, .75, .42, .04, { i: H1 - .1, k: 2 }); add(pan(R, v => lerp(1.25, -.62, v) - .08, v => lerp(1.25, -.62, v) + .1, .47, .74, .04, 3, 14), '#4a2a22'); pose(k, rbox(.13, .13, .08, .03), '#6a3a2a', -.95, .4, .05); pose(k, engrenage(.04, .02, 7), CUIVRE, -.95, .41, .095, { k: 2 });
  },
  aviateur(k) { // blouson de cuir, col de fourrure
    const { R, o, add } = k, cu = o.cuir || '#8a5236'; add(pan(R, .1, 2 * Math.PI - .1, .36, .79, .03, 36), cu); add(gal(R, .33, .4, .036), css2(cu, '#1a0c1c', .3)); add(gal(R, .28, .3, .012), o.trim); [-1, 1].forEach(s => { add(pan(R, s > 0 ? .06 : -.16, s > 0 ? .16 : -.06, .4, .74, .042, 3), css2(cu, '#1a0c1c', .3)); pose(k, rbox(.13, .1, .03, .015), css2(cu, '#ffffff', .12), s * .72, .48, .035); pose(k, sph(.017, 8, 6), LAITON, s * .72, .51, .055, { k: 2 }); });
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28319; add(sph(.085, 14, 10), i % 2 ? '#fff3dc' : '#f4dfb8', { p: [Math.sin(a) * .2, .745, Math.cos(a) * .2] }); } pose(k, engrenage(.055, .02), LAITON, .5, .63, .035, { k: 2 }); pose(k, rbox(.05, .13, .02, .008), LAITON, 0, .37, .04, { k: 2 });
  },
  mecano(k) { // salopette, ceinture à outils, manomètre
    const { R, o, add } = k, t = o.toile || '#4a6a9a'; add(pan(R, -Math.PI, Math.PI, .275, .5, .016, 30), t); add(pan(R, -.6, .6, .48, .67, .02), t); [-1, 1].forEach(s => { add(pan(R, s * .46 - .11, s * .46 + .11, .64, .79, .026, 3), '#6a3a2a'); add(pan(R, Math.PI - s * .4 - .1, Math.PI - s * .4 + .1, .48, .79, .02, 3), '#6a3a2a'); pose(k, engrenage(.045, .02, 7), LAITON, s * .46, .65, .03, { k: 2 }); }); ceinture(k, .44, .08, '#5f3424', LAITON);
    pose(k, cyl(.08, .08, .03, 24), LAITON, 0, .575, .035, { i: H1 - .1, k: 2 }); pose(k, cyl(.062, .062, .01, 24), '#fffbe8', 0, .577, .055, { i: H1 - .1 }); pose(k, rbox(.01, .05, .008, .002), '#e8384f', .03, .59, .064, { z: -.6 }); pose(k, rbox(.12, .13, .07, .03), '#6a3a2a', .95, .39, .045); pose(k, cyl(.016, .016, .2, 8), LAITON, .9, .47, .06, { k: 2 }); pose(k, cyl(.02, .02, .18, 8), '#e4574f', 1.1, .47, .06); pose(k, rbox(.1, .11, .07, .03), '#6a3a2a', -1.0, .4, .045);
  },
  redingote(k) { // manteau long, gilet, montre à gousset
    const { R, o, add } = k, m = o.manteau || '#2f6a78', f = o.col2 || css2(m, '#1a0c1c', .3), bas = o.robe ? .07 : .275; add(pan(R, -.5, .5, bas + .05, .74, .01), o.gilet || '#c9763f'); boutons(k, [.5, .58, .66], LAITON, .0); add(pan(R, .34, 2 * Math.PI - .34, bas, .79, .032, 36, 12), m); [-1, 1].forEach(s => { add(pan(R, v => s > 0 ? .3 : lerp(-.36, -.85, v), v => s > 0 ? lerp(.36, .85, v) : -.3, .5, .77, .044), f); add(pan(R, s > 0 ? .32 : -.4, s > 0 ? .4 : -.32, bas, .5, .044, 3), LAITON, { k: 2 }); pose(k, sph(.024, 10, 8), LAITON, s * .62, .46, .045, { k: 2 }); });
    add(gal(R, bas, bas + .035, .04), LAITON, { k: 2 }); add(meche([[.0, .5, .27], [.08, .43, .32], [.17, .5, .28]], .012, { th: 1, prof: () => 1 }), LAITON, { k: 2 }); pose(k, cyl(.05, .05, .025, 20), LAITON, .52, .55, .05, { i: H1 - .1, k: 2 }); [-1, 1].forEach(s => add(meche([[0, .74, .2], [s * .07, .77, .26], [s * .13, .72, .25]], .05, { ctr: [0, .7, 0] }), o.noeud || '#e8384f')); add(sph(.032, 10, 8), LAITON, { p: [0, .74, .25], k: 2 });
  },
  corset(k) { // robe de mage : corset de cuir, engrenages, fioles
    const { R, o, add } = k; add(gal(R, .07, .13, .02), CUIVRE, { k: 2 }); for (let i = 0; i < 9; i++) pose(k, engrenage(i % 2 ? .045 : .07, .014, 8), i % 2 ? CUIVRE : LAITON, i / 9 * 6.28319, i % 2 ? .3 : .22, .01, { i: -.28, k: 2 }); add(gal(R, .4, .64, .022), '#6a3a2a'); for (const a of [-.75, -.3, .3, .75]) add(pan(R, a - .035, a + .035, .4, .64, .03, 2), LAITON, { k: 2 }); for (const y of [.45, .52, .59]) pose(k, rbox(.13, .025, .02, .008), '#fff3dc', 0, y, .035);
    add(pan(R, -H1 * 1.2, H1 * 1.2, u => .65 - .03 * Math.abs(Math.sin(u * 9.42)), .8, .035, 26), o.col || '#3a2566'); pose(k, engrenage(.085, .025), LAITON, 0, .69, .045, { k: 2 }); pose(k, new THREE.OctahedronGeometry(.045), '#7ff0ff', 0, .69, .08); for (const [a, q] of [[.95, '#7df0a0'], [1.2, '#ff8fb5'], [-1.05, '#ffd75e']]) { pose(k, capsule(.03, .07, 12), q, a, .42, .06); pose(k, cyl(.02, .02, .03, 10), '#8a5236', a, .455, .06); }
  },
  soigneur(k) { // mage blanc : robe claire, galons de cuivre, sacoche
    const { R, o, add } = k, n = 11, t = o.trim; add(gal(R, .07, .1, .02), CUIVRE, { k: 2 }); add(pan(R, -Math.PI, Math.PI, .1, u => .1 + .11 * Math.abs(((u * n) % 1) * 2 - 1), .014, n * 6, 3), t); add(pan(R, .34, 2 * Math.PI - .34, .24, .62, .02, 34), o.gilet || '#8a5236'); add(pan(R, -.17, .17, .2, .66, .013), t); add(pan(R, -.05, .05, .32, .5, .024, 3), '#fff'); add(pan(R, -.13, .13, .385, .435, .024), '#fff'); ceinture(k, .53, .07, '#5f3424', LAITON);
    add(pan(R, -Math.PI, Math.PI, u => .64 - .05 * Math.cos((u - .5) * 6.283), .8, .035, 30), '#fff'); add(pan(R, -Math.PI, Math.PI, u => .625 - .05 * Math.cos((u - .5) * 6.283), u => .65 - .05 * Math.cos((u - .5) * 6.283), .042, 30, 2), CUIVRE, { k: 2 }); add(engrenage(.065, .02), LAITON, { p: [0, .6, .285], k: 2 }); add(sph(.03, 12, 10), '#6fe3a4', { p: [0, .6, .31] }); pose(k, rbox(.16, .15, .09, .035), '#8a5236', 1.1, .36, .05); pose(k, rbox(.025, .08, .02, .005), '#e8384f', 1.1, .36, .1); pose(k, rbox(.08, .025, .02, .005), '#e8384f', 1.1, .36, .1);
  },
  chaudiere(k) { // plastron de cuivre avec hublot
    const { R, o, add } = k, q = o.plaque || CUIVRE; if (o.robe) { add(gal(R, .07, .14, .02), LAITON, { k: 2 }); for (let i = 0; i < 9; i++) pose(k, engrenage(i % 2 ? .05 : .075, .014, 8), i % 2 ? CUIVRE : LAITON, i / 9 * 6.28319, i % 2 ? .31 : .24, .01, { i: -.28, k: 2 }); } add(gal(R, .28, .345, .014), css2([].concat(o.top)[0], '#000000', .15)); add(pan(R, -1.25, 1.25, u => .48 - .05 * Math.sin(u * 3.14), .75, .03), [css2(q, '#4a2030', .25), q], { k: 2 }); for (const a of [-1.05, -.62, .62, 1.05]) for (const y of [.54, .7]) pose(k, sph(.02, 8, 6), '#fff0c0', a, y, .036);
    pose(k, tore(.09, .024, 26), LAITON, 0, .61, .05, { k: 2 }); pose(k, cyl(.082, .082, .02, 26), '#7fe6ff', 0, .61, .042, { i: H1 - .12, k: 1 }); pose(k, engrenage(.05, .012, 7), '#ffffff', 0, .61, .056); ceinture(k, .43, .08, '#5a3528', LAITON); add(tore(.18, .055), LAITON, { p: [0, .765, 0], r: [H1, 0, 0], k: 2 });
  },
  mage(k) {
    const { R, o, add } = k; add(gal(R, .075, .135, .018), o.trim); add(gal(R, .165, .18, .012), o.trim); for (let i = 0; i < 9; i++) pose(k, etoile(i % 2 ? .034 : .05, .012), o.trim, i / 9 * 6.28319, i % 2 ? .3 : .25, .012, { i: -.3, z: i });
    add(pan(R, -.3, .3, .13, .5, .012), o.pan || '#f4e9ff'); boutons(k, [.24, .32, .4], o.trim); ceinture(k, .53, .1, o.ceint || '#ff8fb5'); add(pan(R, -H1 * 1.2, H1 * 1.2, u => .63 - .035 * Math.abs(Math.sin(u * 9.42)), .8, .035, 26), o.col || '#3a2566'); pose(k, new THREE.OctahedronGeometry(.055), '#7ff0ff', 0, .7, .05, { s: [1, 1.2, .6] });
    [-1, 1].forEach(s => add(meche([[s * .02, .53, .27], [s * .12, .6, .3], [s * .2, .53, .27]], .055, { ctr: [0, .5, 0] }), o.ceint || '#ff8fb5'));
  },
  blanche(k) {
    const { R, o, add } = k, t = o.trim, n = 11; add(gal(R, .07, .1, .02), t); add(pan(R, -Math.PI, Math.PI, .1, u => .1 + .11 * Math.abs(((u * n) % 1) * 2 - 1), .014, n * 6, 3), t); // triangles du mage blanc
    add(pan(R, u => -.17, u => .17, .2, .72, .013), t); add(pan(R, -.075, .075, .24, .7, .02), '#fff'); ceinture(k, .53, .07, '#e7b95a', null); [-1, 1].forEach(s => add(meche([[s * .03, .53, .24], [s * .08, .4, .33], [s * .06, .28, .37]], .025, { ctr: [0, .4, 0] }), '#e7b95a')); add(sph(.04, 12, 10), '#e7b95a', { p: [0, .53, .245] });
    add(pan(R, -Math.PI, Math.PI, u => .64 - .05 * Math.cos((u - .5) * 6.283), .8, .035, 30), '#fff'); add(pan(R, -Math.PI, Math.PI, u => .625 - .05 * Math.cos((u - .5) * 6.283), u => .65 - .05 * Math.cos((u - .5) * 6.283), .042, 30, 2), t); add(tore(.05, .014, 20), OR, { p: [0, .6, .3], k: 2 }); add(sph(.034, 12, 10), '#6fe3a4', { p: [0, .6, .3] });
  },
  royale(k) {
    const { R, o, add } = k; add(pan(R, -.42, .42, .1, .72, .013), '#fff1d6'); boutons(k, [.24, .34, .44], OR); [-1, 1].forEach(s => add(pan(R, s > 0 ? .4 : -.56, s > 0 ? .56 : -.4, .1, .72, .026), OR, { k: 2 }));
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28319, q = [Math.sin(a), Math.cos(a)]; add(sph(.075, 12, 10), '#fff', { p: [q[0] * .37, .09, q[1] * .37] }); } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28319; add(sph(.1, 14, 10), '#fff', { p: [Math.sin(a) * .25, .71 - .03 * Math.cos(a), Math.cos(a) * .25], s: [1.15, .9, 1] }); if (i % 2) add(sph(.022, 8, 6), '#3a2348', { p: [Math.sin(a) * .345, .71 - .03 * Math.cos(a), Math.cos(a) * .345], s: [.8, 1.6, .8] }); }
    ceinture(k, .5, .085, '#7a1f45'); 
  },
  tricot(k) { // gilet tricoté à grosses rayures, sur la tenue du héros
    const { R, o, add } = k, [c1, c2] = o.laine, bas = o.robe ? .3 : .34; if (o.robe) add(gal(R, .07, .13, .02), LAITON, { k: 2 }); add(gal(R, bas - .02, bas + .05, .045), css2(c1, '#1a0c1c', .25));
    for (let i = 0; i < 5; i++) { const h = (.74 - bas) / 5, y = bas + .04 + i * h; add(gal(R, y, y + h, .034), i % 2 ? c2 : c1); } add(tore(.17, .045), css2(c1, '#1a0c1c', .25), { p: [0, .765, 0], r: [H1, 0, 0] });
    add(pan(R, -.045, .045, bas + .04, .74, .046, 3), css2(c1, '#1a0c1c', .25)); boutons(k, [.42, .52, .62], LAITON, 0, .026); pose(k, rbox(.13, .1, .03, .015), c2, .7, .43, .045);
  },
  garde(k) {
    const { R, o, add } = k; add(gal(R, .28, .34, .012), '#2f4688'); add(pan(R, -.6, .6, u => .3 - .1 * (1 - Math.abs(u * 2 - 1)), .72, .02), o.tabard || '#f3f6ff'); add(pan(R, -.6, .6, u => .27 - .1 * (1 - Math.abs(u * 2 - 1)), u => .31 - .1 * (1 - Math.abs(u * 2 - 1)), .028), OR);
    ceinture(k, .46, .07, '#7a4a35'); pose(k, etoile(.075, .02, 3, .5), OR, 0, .6, .024, { k: 2 }); pose(k, sph(.03, 10, 8), o.plume, 0, .6, .05); add(tore(.17, .05), o.pauldron, { p: [0, .765, 0], r: [H1, 0, 0], k: 2 });
  },
  marchand(k) {
    const { R, o, add } = k; add(gal(R, .285, .33, .012), '#d9822a'); add(pan(R, u => -.78, u => .78, u => .31 - .03 * Math.sin(u * 3.14), .52, .018), o.apron); add(pan(R, -.45, .45, .5, .69, .018), o.apron); add(pan(R, -.38, .38, .33, .42, .03), '#6fcca6'); ceinture(k, .505, .045, '#3a8a6a', null);
    [-1, 1].forEach(s => add(pan(R, s * .36 - .06, s * .36 + .06, .66, .79, .022, 3), '#3a8a6a')); add(tore(.165, .06), '#e4574f', { p: [0, .77, .01], r: [H1 - .15, 0, 0] }); [-1, 1].forEach(s => add(meche([[0, .74, .21], [s * .06, .69, .26], [s * .11, .62, .27]], .05, { ctr: [0, .6, 0] }), '#e4574f')); pose(k, cyl(.012, .012, .14, 8), '#ffd75e', .2, .44, .045); pose(k, rbox(.12, .13, .09, .04), '#9a5f3c', 1.2, .4, .05);
  },
  mamie(k) {
    const { R, o, add } = k, f = u => .025 * Math.abs(Math.sin(u * 15.7)); add(gal(R, .075, .13, .02), o.trim); add(pan(R, -.72, .72, u => .17 - f(u), .5, .016, 32), '#fff'); add(pan(R, -.72, .72, u => .165 - f(u), u => .2 - f(u), .024, 32, 2), '#ffb9d0'); add(pan(R, -.3, .3, .5, .66, .016), '#fff'); add(pan(R, -.3, .3, .3, .4, .026), '#ffe0ec'); ceinture(k, .5, .05, '#ffb9d0', null);
    add(pan(R, -Math.PI, Math.PI, u => .62 - .1 * Math.pow(Math.abs(u * 2 - 1), 2) - .02 * Math.abs(Math.sin(u * 31.4)), .8, .035, 40), '#ff9fb8'); add(sph(.045, 14, 10), OR, { p: [0, .68, .27], k: 2 }); add(sph(.026, 10, 8), '#c6f0ff', { p: [0, .68, .305] });
  },
  gamin(k) {
    const { R, o, add } = k; add(pan(R, -Math.PI, Math.PI, .275, .47, .014, 30), o.pants); add(pan(R, -.46, .46, .46, .63, .016), o.pants); add(pan(R, -.25, .25, .5, .59, .026), css2(o.pants, '#ffffff', .22)); [-1, 1].forEach(s => { add(pan(R, s * .4 - .1, s * .4 + .1, .6, .79, .02, 3), o.pants); pose(k, sph(.027, 10, 8), OR, s * .4, .61, .03, { k: 2 }); }); for (const y of [.52, .68]) add(gal(R, y, y + .035, .008), '#fff6d8'); add(tore(.15, .035), '#fff6d8', { p: [0, .775, 0], r: [H1, 0, 0] });
  },
  pecheur(k) {
    const { R, o, add } = k; add(gal(R, .285, .32, .012), '#c99a22'); add(pan(R, .32, 2 * Math.PI - .32, .4, .78, .02, 34), '#7f9a5a'); [-1, 1].forEach(s => { add(pan(R, s * .72 - .26, s * .72 + .26, .43, .53, .034), '#97b56c'); pose(k, sph(.018, 8, 6), OR, s * .72, .5, .05, { k: 2 }); pose(k, meche([[0, .05, 0], [.03, 0, .03], [0, -.05, .01]], .025, { ctr: [0, 0, -1] }), s > 0 ? '#ff6f5a' : '#5ab8ff', s * .8, .63, .04); }); ceinture(k, .42, .06, '#6a4030');
  },
  groin(k) {
    const { R, o, add } = k, m = o.pauldron; add(gal(R, .28, .345, .014), css2(o.top, '#000000', .3)); add(pan(R, -1.15, 1.15, u => .5 - .05 * Math.sin(u * 3.14), .74, .028), [css2(m, '#3a3060', .25), m], { k: 2 }); add(pan(R, -.035, .035, .46, .74, .04, 2), css2(m, '#ffffff', .5), { k: 2 }); for (const a of [-.95, -.5, .5, .95]) for (const y of [.54, .69]) pose(k, sph(.02, 8, 6), '#fff3c0', a, y, .034);
    ceinture(k, .435, .085, '#5a3528'); if (o.medailles) o.medailles.forEach((c, i) => { pose(k, rbox(.045, .07, .02, .006), c, .3 + i * .22, .655, .045); pose(k, sph(.03, 12, 8), OR, .3 + i * .22, .6, .045, { s: [1, 1, .5], k: 2 }); });
    add(tore(.18, .06), css2(o.top, '#000000', .2), { p: [0, .765, 0], r: [H1, 0, 0] });
  }
};
/* ---------- Armes ---------- */
function weaponParts(w) {
  const lame = (L, l, c) => { const s = new THREE.Shape(); s.moveTo(-l, 0); s.lineTo(-l * .92, L * .82); s.lineTo(0, L); s.lineTo(l * .92, L * .82); s.lineTo(l, 0); const g = new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelThickness: .012, bevelSize: .008, bevelSegments: 1 }); return part(g, c, { r: [H1, 0, 0], p: [0, .012, .17], k: 2 }); };
  const manche = (c, l, z = .03, r = .032) => part(cyl(r, r, l, 10), c, { r: [H1, 0, 0], p: [0, 0, z] });
  if (w === 'sword') return [lame(.95, .062, '#e3edff'), part(rbox(.022, .045, .62, .008), '#a9c4f0', { p: [0, 0, .5] }), part(meche([[-.2, 0, .22], [-.1, 0, .15], [.1, 0, .15], [.2, 0, .22]], .045, { ctr: [0, -1, .2], th: .8, prof: u => .6 + .4 * Math.sin(u * 3.14) }), OR, { k: 2 }), part(sph(.048, 12, 10), '#4fd3ff', { p: [0, .02, .16] }), manche('#8a4b35', .22), part(sph(.05, 12, 10), OR, { p: [0, 0, -.1], k: 2 })];
  if (w === 'steel') return [lame(1.15, .09, '#d6f1ff'), part(rbox(.03, .05, .8, .01), '#6ab8f5', { p: [0, 0, .6] }), part(meche([[-.27, 0, .27], [-.13, 0, .16], [.13, 0, .16], [.27, 0, .27]], .06, { ctr: [0, -1, .2], th: .8, prof: u => .6 + .4 * Math.sin(u * 3.14) }), '#ff7a4f', { k: 2 }), part(new THREE.OctahedronGeometry(.06), '#ffe066', { p: [0, .02, .17] }), manche('#5a3b75', .24), part(sph(.055, 12, 10), '#ff7a4f', { p: [0, 0, -.11], k: 2 })];
  if (w === 'piston') return [lame(1.2, .11, '#cfd6e6'), part(rbox(.07, .07, .78, .015), CUIVRE, { p: [0, .02, .58], k: 2 }), manche('#eef2ff', .3, 1.02, .022), part(cyl(.075, .075, .3, 16), LAITON, { p: [0, .05, .4], r: [H1, 0, 0], k: 2 }), part(rbox(.44, .09, .09, .025), CUIVRE, { p: [0, 0, .17], k: 2 }), ...[-1, 1].map(s => part(engrenage(.095, .05), LAITON, { p: [s * .22, 0, .17], r: [H1, 0, 0], k: 2 })), manche('#5f3424', .26, .03, .038), part(sph(.06, 12, 10), '#6ff0ff', { p: [0, 0, -.12] })];
  if (w === 'crosse') return [manche('#8a5236', 1.05, .1), manche(LAITON, .07, .54, .048), part(engrenage(.22, .05, 11), CUIVRE, { p: [0, 0, .8], r: [H1, 0, 0], k: 2 }), part(tore(.12, .025, 24), LAITON, { p: [0, 0, .8], r: [H1, 0, 0], k: 2 }), part(sph(.085, 18, 14), '#7df0c0', { p: [0, 0, .8] }), part(engrenage(.1, .06), LAITON, { p: [.2, .02, .6], r: [H1, 0, 0], k: 2 })];
  if (w === 'lanterne') return [manche('#3f4a68', 1.05, .1), manche(LAITON, .06, .54, .05), part(cyl(.17, .17, .05, 18), LAITON, { p: [0, 0, .64], r: [H1, 0, 0], k: 2 }), part(sph(.13, 18, 14), '#6fffb0', { p: [0, 0, .8], s: [1, 1, 1.15] }), ...[0, 1, 2, 3].map(i => part(cyl(.018, .018, .32, 8), LAITON, { p: [Math.cos(i * H1) * .15, Math.sin(i * H1) * .15, .8], r: [H1, 0, 0], k: 2 })), part(new THREE.ConeGeometry(.19, .16, 18), CUIVRE, { p: [0, 0, 1.03], r: [H1, 0, 0], k: 2 }), part(tore(.05, .016, 18), LAITON, { p: [0, 0, 1.15], r: [H1, 0, 0], k: 2 })];
  if (w === 'braise') return [manche('#4a2a2a', 1, .1), manche(CUIVRE, .06, .5, .046), part(new THREE.OctahedronGeometry(.16), '#ff4a2e', { p: [0, 0, .78], s: [1, 1, 1.4] }), part(new THREE.OctahedronGeometry(.09), '#ffd75e', { p: [0, .09, .78], s: [1, 1, 1.4] }), ...[0, 1, 2, 3].map(i => { const a = i * H1, X = Math.cos(a), Y = Math.sin(a); return part(meche([[X * .03, Y * .03, .52], [X * .2, Y * .2, .64], [X * .22, Y * .22, .84], [X * .12, Y * .12, 1]], .045, { ctr: [0, 0, .7], th: .9 }), CUIVRE, { k: 2 }); })];
  if (w === 'chaudiere') return [manche('#5f3424', 1.05, .08), part(cyl(.17, .17, .36, 22), CUIVRE, { p: [0, 0, .76], r: [H1, 0, 0], k: 2 }), part(sph(.17, 18, 12), CUIVRE, { p: [0, 0, .94], s: [1, 1, .6], k: 2 }), ...[.62, .9].map(z => part(tore(.175, .025, 24), LAITON, { p: [0, 0, z], k: 2 })), part(cyl(.085, .085, .05, 18), '#ff7a2e', { p: [0, .16, .76] }), part(tore(.09, .02, 20), LAITON, { p: [0, .18, .76], r: [H1, 0, 0], k: 2 }), manche(LAITON, .22, 1.1, .045), manche(LAITON, .05, 1.21, .07)];
  if (w === 'rod') return [manche('#8a5a3c', .95, .1), manche(OR, .05, .5, .042), part(new THREE.OctahedronGeometry(.12), '#ff8a3c', { p: [0, 0, .74], s: [1, 1, 1.45] }), ...[0, 1, 2].map(i => { const a = i / 3 * 6.28319, X = Math.cos(a), Y = Math.sin(a); return part(meche([[X * .02, Y * .02, .54], [X * .15, Y * .15, .64], [X * .15, Y * .15, .78], [X * .07, Y * .07, .88]], .035, { ctr: [0, 0, .7], th: .9 }), OR, { k: 2 }); })];
  if (w === 'staff') return [manche('#f1d9ad', 1.05, .1), manche(OR, .06, .56, .045), part(tore(.16, .03, 28), OR, { p: [0, 0, .78], r: [H1, 0, 0], k: 2 }), part(sph(.085, 18, 14), '#7df0c0', { p: [0, 0, .78] }), ...[-1, 1].map(s => part(meche([[s * .1, 0, .9], [s * .2, 0, .97], [s * .31, 0, .92]], .05, { ctr: [0, 0, .5], th: .5 }), '#fff'))];
  if (w === 'miroir') return [manche(LAITON, .6, .15, .04), part(tore(.3, .05, 34), LAITON, { p: [0, 0, .76], r: [H1, 0, 0], k: 2 }), part(cyl(.28, .28, .03, 34), '#cfeaff', { p: [0, 0, .76], k: 1 }), part(rbox(.05, .036, .34, .01), '#ffffff', { p: [-.08, 0, .8], r: [0, .6, 0] }), ...[-1, 1].map(s => part(engrenage(.09, .05), CUIVRE, { p: [s * .22, 0, .5], r: [H1, 0, 0], k: 2 })), part(new THREE.OctahedronGeometry(.075), '#e8384f', { p: [0, 0, 1.12] })];
  if (w === 'craie') return [manche('#8a5a3c', .5, .12, .026), manche('#fffbe8', .16, .42, .036), manche(LAITON, .04, .34, .04)];
  if (w === 'marteau') return [manche('#8a5a3c', .8, .16, .036), part(rbox(.4, .2, .2, .04), '#7a7a90', { p: [0, 0, .56], k: 2 }), manche(LAITON, .24, .56, .05)];
  if (w === 'tartine') return [part(rbox(.24, .04, .3, .03), '#c98a4a', { p: [0, .02, .14] }), part(rbox(.19, .03, .25, .02), '#e8384f', { p: [0, .045, .14] })];
  if (w === 'brique') return [part(rbox(.38, .1, .2, .02), '#c9583a', { p: [.12, .02, .14] }), part(sph(.03, 8, 6), '#ffd75e', { p: [.0, .08, .14] }), part(sph(.03, 8, 6), '#ffd75e', { p: [.24, .08, .14] })];
  if (w === 'fiche') return [part(rbox(.32, .02, .4, .008), '#fffbe8', { p: [.03, .03, .16] }), ...[0, 1, 2, 3].map(i => part(rbox(.22, .012, .02, .004), '#5a78c9', { p: [.03, .046, .04 + i * .08] }))];
  if (w === 'tel') return [part(rbox(.15, .035, .28, .025), LAITON, { p: [0, .03, .14], k: 2 }), part(rbox(.115, .02, .2, .012), '#7fe6ff', { p: [0, .048, .15] })];
  if (w === 'spear') return [manche('#8a5a3c', 1.7, .1), part(new THREE.ConeGeometry(.09, .32, 4), '#eaf1ff', { p: [0, 0, 1.12], r: [H1, 0, 0], s: [1, 1, .45], k: 2 }), manche(OR, .09, .93, .048), part(meche([[0, .03, .9], [0, .1, .8], [0, .06, .66]], .045), '#e8384f')];
  if (w === 'fork') { const L = [manche('#8a63d0', 1.6, .15), manche(OR, .08, .88, .05), part(meche([[-.24, 0, 1.06], [-.18, 0, .95], [.18, 0, .95], [.24, 0, 1.06]], .05, { ctr: [0, -1, 1], th: .8, prof: () => 1 }), OR, { k: 2 })]; for (const x of [-.22, 0, .22]) L.push(part(new THREE.ConeGeometry(.05, x ? .42 : .52, 10), '#fff0b0', { p: [x, 0, x ? 1.24 : 1.24], r: [H1, 0, 0], k: 2 })); return L; }
  return ARMES[w] ? ARMES[w]({ lame, manche }) : [];
}
const ARMES = {}; // armes ajoutées par les autres mondes (perso2.js)
const POSES = {
  idle: { ar: 0, al: 0, az: .22, tx: 0, hx: 0 }, ready: { ar: -.75, al: -.35, az: .35, tx: .1, hx: -.05, crouch: .04 }, cast: { ar: -2.5, al: -2.3, az: .35, tx: -.08, hx: -.25 }, wind: { ar: -3.0, al: -.6, az: .3, tx: -.2, hx: .1 }, swing: { ar: -.25, al: .5, az: .3, tx: .38, hx: -.2 },
  hurt: { ar: .5, al: .5, az: .8, tx: -.35, hx: -.2 }, guard: { ar: -1.35, al: -1.35, az: -.25, tx: .15, hx: .15, crouch: .08 }, win: { ar: -2.9, al: 0, az: .3, tx: -.05, hx: -.15 }, cheer: { ar: -2.8, al: -2.8, az: .3, tx: 0, hx: -.15 }, angry: { ar: -1.2, al: -1.2, az: .5, tx: .15, hx: 0 }, sit: { ar: -.6, al: -.6, az: .25, tx: 0, hx: 0 }, luge: { ar: -.95, al: -.95, az: .1, tx: -.12, hx: .06, crouch: -.06 }, ko: { ar: -2.6, al: -2.6, az: .6, tx: 0, hx: 0 }
};
/* Visage animé, réutilisable sur un personnage comme sur un monstre.
   surf(a, e, d) donne un point de la surface ; renvoie { group, set(expression, bouche), update(dt) } */
function makeVisage(f, { surf = surTete, H = 1, V = 1, brows = true, R = .455, ey = .315, ex = .4, cy = HC } = {}) {
  const g = new THREE.Group(), n = 20, P = [], U = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n; P.push(...surf((u * 2 - 1) * H, (v * 2 - 1) * V, .006)); U.push(u, v); if (i < n && j < n) { const a = j * (n + 1) + i; I.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } }
  const geo = indexed(P, I); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), m = new THREE.Mesh(geo, mat); m.renderOrder = 3; g.add(m);
  const B = brows ? [-1, 1].map(s => { const a = new THREE.Group(), b = new THREE.Group(), w = (f.browW || 6) * .0031, l = f.browL || .098; a.position.y = cy; b.position.z = R; a.rotation.order = 'YXZ'; a.add(b); g.add(a); const M = mesh([part(meche([[-s * l, -.006, -.012], [-s * l * .3, .012, .004], [s * l * .4, .01, -.004], [s * l, -.014, -.03]], w, { ctr: [0, 0, -1], th: .6, seg: 14, prof: u => u < .15 ? lerp(.02, 1, Math.sqrt(u / .15)) : u < .2 ? 1 : Math.pow(1 - (u - .2) / .8, .45) }), f.brow || f.ink || '#3a1c36')], { mat: BROW, cast: false, receive: false, out: OUTP, outline: (f.browW || 6) > 9 }); M.renderOrder = 4; b.add(M); return { a, b, s }; }) : [];
  let y = '', b = '', E = EXPR.normal; const cur = [0, 0, 0];
  return { group: g, set(expr, yeux, bouche) { E = expr; yeux = yeux || E.y; bouche = bouche || E.b; if (yeux !== y || bouche !== b) { y = yeux; b = bouche; mat.map = faceTex(f, y, b); mat.needsUpdate = mat.needsUpdate || !mat.map; } }, update(dt, k = 0) { for (let i = 0; i < 3; i++) cur[i] = damp(cur[i], E.s[i], 16, dt); for (const q of B) { q.a.rotation.set(-(ey + cur[1] + k + (q.s > 0 ? cur[2] : -cur[2] * .4)), q.s * (ex - cur[0] * .05), 0); q.b.rotation.z = q.s * (cur[0] * .9 + (f.pente || 0)); } } };
}
const BROW = new THREE.MeshBasicMaterial({ vertexColors: true });
const DEBOUT = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
/* Buste habillé, sans tête ni bras : sert aux personnages et aux mannequins de la boutique */
function tenueParts(o) {
  const w = o.wide || 1, T = [], sc = [w, 1, w * .93];
  const forme = o.robe ? [[.3, .05], [.385, .06], [.39, .1], [.335, .26], [.255, .48], [.215, .62], [.19, .72], [.1, .81], [0, .82]] : [[.2, .27], [.29, .275], [.3, .31], [.255, .45], [.225, .58], [.2, .7], [.1, .8], [0, .81]];
  const kit = { R: profil(forme), o, w, add: (g, c, p = {}) => { const q = Object.assign({}, p), s = p.s || [1, 1, 1]; if (p.p) { q.p = [p.p[0] * w, p.p[1], p.p[2] * w * .93]; } else q.s = [s[0] * sc[0], s[1], s[2] * sc[2]]; T.push(part(g, c, q)); } };
  kit.add(lathe([[0, forme[0][1] + .01], ...forme], 32), o.top); if (o.tenue) TENUES[o.tenue](kit);
  return T;
}
function makeChar(o) {
  const haut = .76; // haut du buste
  const mat = persoMat(), M = l => mesh(l, { mat, out: OUTP }), root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skin = o.skin || '#ffd9b8', w = o.wide || 1, T = [], duo = f => [-1, 1].forEach(f);
  // corps
  T.push(...tenueParts(o));
  if (o.scarf) { T.push(part(tore(.18, .085, 28), o.scarf, { p: [0, .775, .015], r: [H1 - .15, 0, 0] }), part(tore(.2, .045, 28), css2(o.scarf, '#ffffff', .22), { p: [0, .745, .025], r: [H1 - .22, .1, 0] })); }
  if (o.appareil) T.push(part(rbox(.27, .19, .13, .03), '#5f3424', { p: [0, .56, .33] }), part(rbox(.28, .04, .14, .012), LAITON, { p: [0, .655, .33], k: 2 }), part(cyl(.075, .09, .1, 24), LAITON, { p: [0, .555, .43], r: [H1, 0, 0], k: 2 }), part(cyl(.058, .058, .02, 24), '#7fe6ff', { p: [0, .555, .482], r: [H1, 0, 0], k: 1 }), part(cyl(.028, .028, .05, 12), '#e8384f', { p: [-.08, .69, .33] }), part(cyl(.07, .04, .05, 20), '#fff6c9', { p: [.1, .72, .34], r: [H1, 0, 0] }));
  body.add(M(T));
  if (o.sac) { const y = haut - .22, z = -.3 * w; body.add(M([...[-1, 1].flatMap(s => [part(capsule(.1, .2, 18), CUIVRE, { p: [s * .11, y + .1, z], k: 2 }), part(tore(.102, .018, 22), LAITON, { p: [s * .11, y + .04, z], r: [H1, 0, 0], k: 2 }), part(tube([[s * .11, y + .16, z], [s * .13, y + .32, z - .05], [s * .22, y + .36, z - .08]], .03, () => 1, 12), LAITON, { k: 2 })]), part(rbox(.26, .1, .1, .03), '#6a3a2a', { p: [0, y - .02, z + .05] }), part(cyl(.06, .06, .03, 20), LAITON, { p: [0, y + .06, z - .09], r: [H1, 0, 0], k: 2 })])); }
  // tête
  const head = new THREE.Group(); head.position.y = haut; body.add(head);
  const headL = [part(teteGeo(), skin, { p: [0, HC, 0], k: 3 })]; if (o.hat !== 'pig' && o.hat !== 'hood') duo(s => headL.push(part(sph(.085, 14, 10), skin, { p: [s * .425, HC - .04, -.02], s: [.5, 1.1, .8], r: [0, s * -.3, s * -.12], k: 3 }), part(sph(.045, 10, 8), css2(skin, '#e07a70', .45), { p: [s * .452, HC - .04, .012], s: [.4, 1.1, .8], k: 3 })));
  const hm = M([...headL, ...hairParts(o), ...hatParts(o)]); hm.receiveShadow = false; head.add(hm); // visage toujours net, sans ombre portée
  const F = Object.assign({ skin }, o.face), vis = makeVisage(F); head.add(vis.group);
  let jaw = null; if (o.jaw) { jaw = new THREE.Group(); jaw.position.set(0, HC - .235, .425); jaw.add(M([part(sph(.1, 18, 12), '#8f2540', { s: [1, .62, .6] }), part(sph(.07, 14, 10), '#ff8091', { p: [0, -.024, .022], s: [1, .5, .6] }), part(rbox(.12, .03, .03, .01), '#fff', { p: [0, .038, .04] })])); head.add(jaw); }
  // membres
  const limb = (x, y, L) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.add(M(L)); body.add(g); return g; };
  const sl = o.sleeve || (Array.isArray(o.top) ? o.top[1] : o.top), gl = o.glove || skin, tr = o.cuff || o.trim || css2(sl, '#ffffff', .4);
  const arm = s => {
    const L = [part(sph(.1, 16, 12), gl, { p: [0, -.325, .005], s: [.92, 1, .92], k: o.glove ? 0 : 3 }), part(sph(.042, 10, 8), gl, { p: [-s * .05, -.3, .07], s: [.9, 1.3, .9], r: [.4, 0, 0], k: o.glove ? 0 : 3 })];
    if (o.ample) L.push(part(lathe([[0, -.24], [.135, -.27], [.145, -.26], [.1, -.12], [.092, 0], [.07, .06], [0, .08]], 22), sl), part(tore(.138, .02, 24), tr, { p: [0, -.26, 0], r: [H1, 0, 0] }));
    else L.push(part(lathe([[0, -.25], [.08, -.24], [.088, -.12], [.096, 0], [.07, .07], [0, .09]], 20), sl), part(lathe([[0, -.285], [.08, -.285], [.104, -.265], [.108, -.215], [.085, -.2], [0, -.2]], 20), o.glove && !o.cuff ? css2(gl, '#000000', .18) : tr));
    if (o.brasMeca && s < 0) { L.length = 0; L.push(part(lathe([[0, -.25], [.07, -.24], [.075, -.12], [.085, 0], [.06, .07], [0, .09]], 20), CUIVRE, { k: 2 }), part(sph(.085, 16, 12), LAITON, { p: [0, -.13, 0], k: 2 }), part(tore(.09, .024, 22), LAITON, { p: [0, -.24, 0], r: [H1, 0, 0], k: 2 }), part(sph(.095, 16, 12), CUIVRE, { p: [0, -.33, .005], k: 2 }), part(sph(.042, 10, 8), LAITON, { p: [.05, -.3, .07], s: [.9, 1.3, .9], k: 2 }), part(engrenage(.075, .03), LAITON, { p: [-.115, -.13, 0], r: [0, H1, 0], k: 2 }), part(sph(.03, 10, 8), '#7fe6ff', { p: [-.12, -.13, 0] })); }
    if (o.pauldron) { const c = o.pauldron, un = o.unePaule && s > 0; if (!un) { L.push(part(sph(.155, 20, 14), [css2(c, '#4a4080', .25), c], { p: [s * .02, .015, 0], s: [1.02, .82, 1.05], k: 2 }), part(tore(.145, .022, 26), o.bord || OR, { p: [s * .025, -.03, 0], r: [H1, 0, 0], s: [1.03, 1.06, 1], k: 2 })); if (o.rouage) { L.push(part(engrenage(.085, .03), LAITON, { p: [s * .13, .03, .0], r: [0, s * H1, 0], k: 2 }), part(sph(.028, 10, 8), '#6ff0ff', { p: [s * .165, .03, 0] })); } if (o.frange) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28319; L.push(part(capsule(.022, .06, 8), OR, { p: [Math.sin(a) * .145 + s * .025, -.045, Math.cos(a) * .15], k: 2 })); } } }
    return limb(s * .235 * w, haut - .07, L);
  };
  const boot = o.boots || '#7a4a35';
  const leg = s => limb(s * .125, .34, [part(capsule(.092, .13, 16), o.pants || '#5b6b9e'), part(cyl(.1, .105, .12, 18), boot, { p: [0, -.185, 0] }), part(tore(.1, .026, 22), o.revers || css2(boot, '#ffffff', .3), { p: [0, -.13, 0], r: [H1, 0, 0] }), part(deform(sph(.118, 18, 12), v => { v.y = Math.max(v.y * .78, -.062); v.z = v.z * 1.4 + (v.z > 0 ? .01 : 0); }), boot, { p: [0, -.262, .045] }), part(deform(sph(.122, 18, 8), v => { v.y = clamp(v.y, -.016, .016); v.z *= 1.4; }), css2(boot, '#1a0c1c', .5), { p: [0, -.322, .045] })]);
  const armL = arm(1), armR = arm(-1), legL = leg(1), legR = leg(-1); let weapon = null, cape = null, pans = null;
  const setWeapon = n => { if (weapon) armR.remove(weapon); weapon = null; if (n) { weapon = M(weaponParts(n)); weapon.position.y = -.32; armR.add(weapon); } };
  setWeapon(o.weapon);
  /* Arme rangée en travers du dos, pour l'exploration */
  if (o.cape) { cape = new THREE.Group(); cape.position.set(0, haut - .02, -.2 * w); const forme = z => deform(new THREE.BoxGeometry(1, 1, .05, 18, 10, 1), v => { const t = .5 - v.y, wd = lerp(.36, .86, t) * w + z * .03; v.z += -Math.cos(v.x * 3) * .1 + Math.sin(v.x * 14) * .03 * t - z * .02; v.x *= wd; v.y = -t * (.64 + z * .015) - (t > .95 ? .025 * Math.abs(Math.sin(v.x * 9)) : 0); }); cape.add(M([part(forme(0), [css2(o.cape, '#1a0830', .25), o.cape]), part(tube([[-.2 * w, .02, .02], [0, .05, -.06], [.2 * w, .02, .02]], .05, () => 1, 14), OR, { k: 2 })])); body.add(cape); }
  if (o.scarf) { pans = new THREE.Group(); pans.position.set(.06, haut + .01, -.15); pans.add(M([part(meche([[0, 0, .03], [.05, -.1, -.1], [.06, -.28, -.15], [.12, -.46, -.12]], .1, { th: .3, ctr: [0, -.2, 1], seg: 12, prof: u => .6 + u * .5 - (u > .97 ? .7 : 0) }), o.scarf), part(meche([[0, 0, .03], [-.05, -.1, -.08], [-.1, -.22, -.13], [-.09, -.36, -.13]], .085, { th: .3, ctr: [0, -.2, 1], seg: 12, prof: u => .6 + u * .5 - (u > .97 ? .7 : 0) }), css2(o.scarf, '#7a1030', .22))])); body.add(pans); }
  const c = { root, body, head, armL, armR, legL, legR, mat, o, pose: 'idle', mood: o.mood || 'normal', t: rand(0, 9), blink: rand(1, 4), h: 1.65 * (o.scale || 1), talkT: 0, speed: 0, weaponUp: o.weaponUp, setWeapon, hold: !!o.weaponUp, line: null };
  root.scale.setScalar(o.scale || 1);
  let cur = { ar: 0, al: 0, az: .22, tx: 0, hx: 0 }, cr = 0, jo = 0, sad = 0;
  /* Expression du moment : la réplique en cours, puis la posture, puis l'humeur */
  c.expression = () => { const p = c.talkT > 0 && c.pose !== 'ko' ? null : POSE_EXPR[c.pose]; let m = p || c.line || c.mood; if (m === 'talk') m = 'normal'; if (m === 'normal') m = o.expr || 'normal'; return m; };
  c.update = dt => {
    c.t += dt; c.blink -= dt; if (c.blink < -.13) c.blink = Math.random() < .2 ? .12 : rand(1.8, 5); if (c.talkT > 0) c.talkT -= dt;
    const nom = c.expression(), E = EXPR[nom] || EXPR.normal, parle = c.talkT > 0; let ye = E.y, bo = E.b;
    if (parle) { const S = PARLE[E.y === 'fache' ? 'fache' : E.y === 'joie' ? 'joie' : 'calme']; bo = S[Math.floor(c.t * 9) % S.length]; }
    if (c.blink < 0 && YEUX_OUVERTS[ye]) ye = 'ferme'; vis.set(E, ye, bo); vis.update(dt, parle ? Math.max(0, Math.sin(c.t * 5)) * .05 : c.blink < 0 ? -.03 : 0);
    if (jaw) { jo = damp(jo, parle ? .35 + .65 * Math.abs(Math.sin(c.t * 14)) : E.j || .12, 20, dt); jaw.scale.set(.75 + jo * .35, .22 + jo * .95, 1); }
    const mv = c.speed, P = POSES[c.pose] || POSES.idle, fast = c.pose === 'swing' ? 38 : c.pose === 'wind' ? 22 : 13, sw = Math.sin(c.t * (mv > 4 ? 15 : 10.5)), am = clamp(mv / 3, 0, 1) * .85;
    for (const k in cur) cur[k] = damp(cur[k], P[k], fast, dt);
    const br = Math.sin(c.t * 2.4), calme = c.pose === 'idle' && am < .05 && !parle; let ar = cur.ar - sw * am, al = cur.al + sw * am, az = 0;
    if (parle && c.pose === 'idle' && nom === 'surprise') az = .35; if (parle && c.pose === 'idle') al -= Math.max(0, Math.sin(c.t * 4.5)) * .55;
    if (c.pose === 'angry') { ar += Math.sin(c.t * 18) * .4; al -= Math.sin(c.t * 18) * .4; } if (c.hold) { ar = -.6; az = .6; }
    armR.rotation.set(ar, 0, -cur.az - br * .03 - az); armL.rotation.set(al, 0, cur.az + br * .03 + az);
    legL.rotation.x = c.pose === 'sit' || c.pose === 'luge' ? -1.4 : -sw * am * 1.05; legR.rotation.x = c.pose === 'sit' || c.pose === 'luge' ? -1.4 : sw * am * 1.05;
    cr = damp(cr, P.crouch || 0, 12, dt); sad = damp(sad, nom === 'sad' ? 1 : 0, 6, dt);
    let y = Math.abs(sw) * am * .07 - cr; if (c.pose === 'win' || c.pose === 'cheer') y += Math.abs(Math.sin(c.t * 6)) * .16; if (c.pose === 'angry') y += Math.abs(Math.sin(c.t * 9)) * .06;
    body.position.y = y; body.scale.y = 1 + br * .012; body.rotation.x = cur.tx + am * .1; head.rotation.x = cur.hx - am * .08 + br * .02 + sad * .2;
    head.rotation.z = parle ? Math.sin(c.t * 7) * .05 : calme && (nom === 'happy' || nom === 'joie') ? Math.sin(c.t * 2.2) * .07 : 0; head.rotation.y = damp(head.rotation.y, calme ? Math.sin(c.t * .55) * Math.sin(c.t * .23) * .22 : 0, 6, dt);
    body.rotation.z = damp(body.rotation.z, 0, 8, dt);
    if (cape) cape.rotation.x = damp(cape.rotation.x, .2 + am * .7 + Math.sin(c.t * 3) * .05, 8, dt); if (pans) { pans.rotation.x = damp(pans.rotation.x, .1 + am * 1.25 + Math.sin(c.t * (am > .1 ? 11 : 2.6)) * .07, 8, dt); pans.rotation.z = Math.sin(c.t * 1.9) * .06; }
    const lie = c.pose === 'ko' ? 1 : 0; c.lie = damp(c.lie || 0, lie, 9, dt); body.rotation.x -= c.lie * 1.45; body.position.y += c.lie * .28;
    if (weapon) { if (c.weaponUp) weapon.quaternion.copy(armR.quaternion).invert().multiply(DEBOUT); else weapon.rotation.set(0, 0, 0); weapon.position.set(0, -.32, 0); if (c.weaponUp) weapon.position.add(new V3(0, 0, .42).applyQuaternion(weapon.quaternion)); } // lance tenue droite, à côté de la tête
  };
  if (o.demon) demonise(c, M, haut, w); if (o.extra) o.extra(c, head, M); c.update(0); return c;
}

/* ---------- Monstres ----------
   MONSTRES.nom = kit => ({ h: hauteur, anim(c, s) }) ; kit fournit :
   M(pièces) → maillage, body (groupe animé), visage(fiche, options) → visage expressif, duo(f) → gauche/droite.
   L'humeur de base du monstre est kit.c.mood ; coups reçus, attaques et K.O. changent son visage tout seuls. */
const surRev = (R, cy, k) => (a, e, d) => { const y = cy + e * k, r = R(y) + d; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
const surBoule = (rx, ry, rz, cy) => (a, e, d) => [Math.sin(a) * Math.cos(e) * (rx + d), cy + Math.sin(e) * (ry + d), Math.cos(a) * Math.cos(e) * (rz + d)];
const gelou = (bas, haut, eil, fleur) => ({ c, body, M, visage, duo }) => {
  const F = [[.3, 0], [.46, .02], [.555, .13], [.52, .34], [.35, .6], [.13, .8], [.05, .95], [0, 1.02]], R = profil(F), clair = css2(haut, '#ffffff', .55);
  const L = [part(lathe([[0, .01], ...F], 36), [bas, haut], { k: 1 }), part(meche([[-.3, .5, .3], [-.27, .64, .22], [-.17, .77, .13]], .05, { ctr: [0, .4, 0], th: .4, prof: u => Math.sin(.4 + u * 2.6) }), clair), part(sph(.035, 10, 8), clair, { p: [-.35, .41, .33] })];
  for (const [a, y, r] of [[1.9, .3, .05], [2.6, .5, .035], [-2.2, .4, .045], [1.3, .16, .03]]) L.push(part(sph(r, 10, 8), clair, { p: [Math.sin(a) * R(y), y, Math.cos(a) * R(y)], s: .9 }));
  if (fleur) duo(s => L.push(part(meche([[0, .88, .04], [s * .13, .98, .07], [s * .22, .85, .1]], .085, { ctr: [0, .9, -1] }), fleur))); L.push(part(tore(.2, .045, 26), LAITON, { p: [0, .72, 0], r: [H1, 0, 0], k: 2 }));
  body.add(M(L)); const piston = new THREE.Group(); piston.add(M([part(cyl(.055, .055, .4, 12), '#c9d2e6', { p: [0, .1, 0], k: 2 }), part(cyl(.17, .17, .1, 22), CUIVRE, { p: [0, .33, 0], k: 2 }), part(tore(.17, .025, 22), LAITON, { p: [0, .33, 0], r: [H1, 0, 0], k: 2 })])); body.add(piston); visage({ eye: eil, ink: css2(bas, '#1a0a3a', .72), skin: haut, dx: 44, ey: 122, ew: 25, eh: 33, my: 52, noNose: 1, lash: fleur ? 1 : 0 }, { surf: surRev(R, .36, .3), H: .8 }); c.mood = 'espiegle';
  return { h: 1.3, anim: () => { const s = Math.sin(c.t * (c.speed > .1 ? 9 : 3.4)); piston.position.y = .92 + s * .09 - c.sq * .2; body.scale.set(1 - s * .07 + c.sq * .4, 1 + s * .1 - c.sq * .5, 1 - s * .07 + c.sq * .4); body.position.y = c.speed > .1 ? Math.max(0, s) * .3 : 0; } };
};
const MONSTRES = {
  gelou: gelou('#2b8fe6', '#8fe4ff', '#1f5fc8'), geloub: gelou('#ec4c98', '#ffb8d8', '#b0246e', '#ff5f7e'),
  champi: ({ c, body, M, visage, duo }) => {
    const F = [[.24, 0], [.33, .1], [.315, .25], [.28, .42], [.3, .52], [0, .54]], R = profil(F), ch = profil([[.62, 0], [.6, .12], [.5, .28], [.3, .41], [0, .46]]);
    const L = [part(lathe([[0, 0], ...F], 30), ['#ffe3bd', '#fffaf0'], { k: 3 }), part(lathe([[0, .03], [.4, -.03], [.6, -.05], [.66, .02], [.6, .14], [.48, .3], [.28, .43], [0, .48]], 40), ['#c9203c', '#ff6f58'], { p: [0, .48, 0] }), part(tore(.32, .05, 28), '#fff3da', { p: [0, .47, 0], r: [H1, 0, 0] })];
    for (const [a, y, r] of [[.25, .2, .105], [-.75, .12, .08], [1.25, .14, .1], [-.3, .35, .075], [2.2, .22, .1], [-1.9, .2, .11], [3.3, .12, .08], [.9, .36, .06]]) { const q = ch(y); L.push(part(sph(r, 16, 10), '#fff6dc', { p: [Math.sin(a) * q, .5 + y, Math.cos(a) * q], s: [1, 1, .38], r: [-(.25 + y * 2.2), a, 0] })); }
    duo(s => { L.push(part(sph(.115, 14, 10), '#8a5a3c', { p: [s * .16, .05, .2], s: [1, .62, 1.3] }), part(meche([[s * .28, .3, .04], [s * .4, .25, .08], [s * .47, .33, .13]], .06, { ctr: [0, .3, 0], th: .9 }), '#fff3da')); }); body.add(M(L));
    visage({ eye: '#c9541f', ink: '#5a2430', skin: '#ffe9cc', dx: 45, ey: 112, ew: 25, eh: 32, my: 56, noNose: 1 }, { surf: surRev(R, .275, .2), H: 1.0 }); c.mood = 'angry';
    return { h: 1.15, anim: () => { const s = Math.sin(c.t * (c.speed > .1 ? 11 : 3)); body.rotation.z = s * (c.speed > .1 ? .16 : .05); body.scale.set(1 + c.sq * .3, 1 + Math.sin(c.t * 3) * .04 - c.sq * .4, 1 + c.sq * .3); } };
  },
  chovni: ({ c, body, M, visage, duo }) => {
    const L = [part(sph(.36, 30, 22), ['#4b3390', '#9470e6'], { s: [1, .96, .92] }), part(sph(.25, 24, 16), '#cdb6ff', { p: [0, -.2, .085], s: [1, .66, .82] })];
    duo(s => L.push(part(meche([[s * .17, .24, 0], [s * .27, .45, .02], [s * .37, .68, -.03]], .14, { th: .45, ctr: [s * .25, .4, -2], prof: u => Math.pow(1 - u, .65) }), '#6d4fb8'), part(meche([[s * .19, .3, .06], [s * .275, .45, .075], [s * .345, .6, .02]], .08, { th: .3, ctr: [s * .25, .4, -2], prof: u => Math.pow(1 - u, .65) }), '#ff9fc4'), part(new THREE.ConeGeometry(.026, .1, 8), '#fff', { p: [s * .07, -.2, .315], r: [Math.PI + .25, 0, 0] }), part(sph(.05, 10, 8), '#ffb04a', { p: [s * .1, -.35, .05], s: [1, .6, 1.4] })));
    for (const x of [-.06, .02, .09]) L.push(part(meche([[x, .3, .1], [x * 1.4, .42, .12], [x * 2 + .03, .46, .19]], .05, { ctr: [0, .2, -.2] }), '#b79bff')); body.add(M(L));
    visage({ eye: '#ffb02e', sclera: '#fffbe0', ink: '#24123f', skin: '#8a68d8', dx: 45, ey: 118, ew: 27, eh: 33, my: 44, noNose: 1, noBlush: 1 }, { surf: surBoule(.36, .346, .332, 0), H: 1.05, V: 1.05 }); c.mood = 'malicieux';
    const wing = s => { const g = new THREE.Group(); g.position.set(s * .28, .08, 0); const sh = new THREE.Shape(); sh.moveTo(0, .08); sh.quadraticCurveTo(.4, .5, .85, .28); sh.quadraticCurveTo(.68, .1, .72, -.12); sh.quadraticCurveTo(.52, 0, .44, -.26); sh.quadraticCurveTo(.28, -.06, .16, -.24); sh.lineTo(0, -.12); const os = (x, y) => part(meche([[.02, .02, .0175], [x * .5, y * .5 + .09, .0175], [x, y, .0175]], .028, { ctr: [0, 0, -3], th: 1.1 }), '#cdb6ff'); g.add(M([part(new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: false, curveSegments: 10 }), '#6a48bd'), os(.8, .27), os(.68, -.08), os(.42, -.2)])); if (s < 0) g.rotation.y = Math.PI; const h = new THREE.Group(); h.add(g); g.position.set(0, 0, s < 0 ? .035 : 0); h.position.set(s * .28, .08, 0); body.add(h); return h; };
    const a = wing(1), b = wing(-1);
    return { h: 1.7, anim: () => { const s = Math.sin(c.t * 13); a.rotation.z = s * .6; b.rotation.z = -s * .6; body.position.y = 1.1 + Math.sin(c.t * 2.6) * .13 - c.sq * .3; body.scale.setScalar(1 + c.sq * .15); } };
  },
  /* Gobe-nombre : une petite machine à fonction sur pattes. Il avale par le haut, il recrache par le côté */
  gobe: ({ c, body, M, visage, duo }) => {
    const L = [part(rbox(.86, .72, .62, .16), ['#a8522f', CUIVRE], { p: [0, .72, 0], k: 2 }), part(lathe([[.13, 0], [.15, .1], [.38, .34], [.34, .36], [0, .2]], 26), LAITON, { p: [0, 1.04, 0], k: 2 }), part(tube([[.4, .68, 0], [.6, .68, 0], [.68, .52, .06], [.68, .4, .08]], .1, () => 1), LAITON, { k: 2 }), part(engrenage(.17, .05), LAITON, { p: [-.45, .74, 0], r: [0, H1, 0], k: 2 }), part(sph(.07, 14, 10), '#7dff9a', { p: [.3, 1.14, .16] }), part(rbox(.74, .5, .04, .03), '#ffe9c4', { p: [0, .73, .31] })];
    for (const x of [-.38, .38]) for (const y of [.46, .98]) L.push(part(sph(.032, 8, 6), '#fff3c0', { p: [x, y, .3], k: 2 })); body.add(M(L));
    visage({ eye: '#d9582a', ink: '#4a2018', skin: '#ffe9c4', dx: 44, ey: 116, ew: 25, eh: 31, my: 54, noNose: 1, noBlush: 1 }, { surf: (a, e, d) => [a * .3, .73 + e * .26, .335 + d], H: 1, V: 1 }); c.mood = 'espiegle';
    const P = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .24, .4, 0); g.add(M([part(cyl(.05, .05, .3, 10), '#8a5236', { p: [0, -.14, 0] }), part(sph(.14, 14, 10), '#5f3424', { p: [0, -.32, .06], s: [1, .6, 1.4] })])); body.add(g); return g; });
    return { h: 1.42, anim: () => { const v = c.speed > .1 ? 11 : 3, s = Math.sin(c.t * v); P[0].rotation.x = c.speed > .1 ? s * .7 : 0; P[1].rotation.x = c.speed > .1 ? -s * .7 : 0; body.rotation.z = s * (c.speed > .1 ? .07 : .025); body.scale.set(1 + c.sq * .2, 1 + s * .025 - c.sq * .25, 1 + c.sq * .2); } };
  },
  /* Reflet volant : un miroir ailé, très content de lui */
  reflet: ({ c, body, M, visage }) => {
    const L = [part(cyl(.42, .42, .1, 40), LAITON, { r: [H1, 0, 0], s: [1, 1, 1.2], k: 2 }), part(cyl(.345, .345, .12, 40), '#d9efff', { r: [H1, 0, 0], s: [1, 1, 1.2], k: 1 }), part(new THREE.OctahedronGeometry(.1), '#e8384f', { p: [0, .56, 0] }), part(rbox(.05, .34, .02, .008), '#ffffff', { p: [-.24, .12, .065], r: [0, 0, -.45] })];
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28319; L.push(part(sph(.05, 10, 8), i % 2 ? CUIVRE : '#fff0c0', { p: [Math.sin(a) * .42, Math.cos(a) * .5, 0], k: 2 })); } body.add(M(L));
    visage({ eye: '#8a4fe0', ink: '#2a1a5a', skin: '#d9efff', dx: 43, ey: 116, ew: 25, eh: 32, my: 52, noNose: 1, lash: 1 }, { surf: (a, e, d) => [a * .3, e * .34, .07 + d], H: 1, V: 1 }); c.mood = 'malicieux';
    const aile = s => { const g = new THREE.Group(); g.position.set(s * .38, .06, 0); g.add(M([0, 1, 2].map(i => part(meche([[0, .1 - i * .1, 0], [s * .3, .34 - i * .2, -.02], [s * (.68 - i * .14), .3 - i * .26, -.05]], .13 - i * .015, { th: .3, ctr: [0, 0, 5], prof: u => Math.sin(.5 + u * 2.5) }), i % 2 ? '#e4dcff' : '#ffffff')))); body.add(g); return g; }, a = aile(1), b = aile(-1);
    return { h: 1.75, anim: () => { const s = Math.sin(c.t * 10); a.rotation.y = s * .5; b.rotation.y = -s * .5; body.position.y = 1.12 + Math.sin(c.t * 2.2) * .12 - c.sq * .3; body.rotation.y = Math.sin(c.t * 1.3) * .3; body.rotation.z = Math.sin(c.t * 1.7) * .08; } };
  },
  poule: ({ c, body, M, duo }) => {
    const L = [part(sph(.24, 24, 18), ['#e9e4ff', '#ffffff'], { p: [0, .3, 0], s: [.92, .9, 1.15] }), part(sph(.155, 20, 16), '#fff', { p: [0, .53, .19] }), part(new THREE.ConeGeometry(.05, .13, 12), '#ffab2e', { p: [0, .515, .38], r: [H1, 0, 0] }), part(sph(.035, 10, 8), '#e8384f', { p: [0, .43, .335], s: [.8, 1.3, .7] })];
    for (const [z, y, r] of [[.27, .665, .042], [.19, .7, .052], [.11, .67, .042]]) L.push(part(sph(r, 12, 10), '#e8384f', { p: [0, y, z], s: [.6, 1.1, 1] })); for (const x of [-.09, 0, .09]) L.push(part(meche([[x * .6, .36, -.2], [x, .52, -.36], [x * 1.4, .66 - Math.abs(x), -.36]], .07, { ctr: [0, .3, 0] }), '#fff'));
    duo(s => { L.push(part(sph(.03, 12, 10), '#2b1836', { p: [s * .098, .555, .298], s: [.6, 1.25, .8] }), part(sph(.01, 6, 5), '#fff', { p: [s * .108, .572, .318] }), part(sph(.03, 10, 8), '#ffb3b8', { p: [s * .118, .505, .27], s: [.5, .7, 1] }), part(cyl(.018, .018, .16, 8), '#ffab2e', { p: [s * .09, .08, 0] }), part(meche([[s * .2, .4, .12], [s * .235, .3, -.06], [s * .2, .33, -.28]], .11, { ctr: [0, .33, 0], th: .3 }), '#eceaff')); for (const q of [-.5, 0, .5]) L.push(part(meche([[s * .09, .015, 0], [s * .09 + q * .06, .015, .05], [s * .09 + q * .12, .01, .1]], .016), '#ffab2e')); }); body.add(M(L));
    return { h: .8, anim: () => { body.rotation.x = c.speed > .1 ? Math.sin(c.t * 18) * .1 : Math.max(0, Math.sin(c.t * 1.7 + 2)) ** 6 * .7; } };
  }
};
function makeMonster(kind) {
  const mat = persoMat(), root = new THREE.Group(), body = new THREE.Group(), vis = []; root.add(body);
  const c = { root, body, mat, pose: 'idle', mood: 'normal', t: rand(0, 9), speed: 0, h: 1, sq: 0, blink: rand(1, 4), talkT: 0, line: null, setWeapon() { } };
  const visage = (f, o = {}) => { const v = makeVisage(f, Object.assign({ brows: false }, o)); (o.parent || body).add(v.group); vis.push(v); return v; };
  const d = MONSTRES[kind]({ c, body, visage, M: l => mesh(l, { mat, out: OUTP }), duo: f => [-1, 1].forEach(f) }); c.h = d.h; c.o = d.o || {};
  c.update = dt => {
    c.t += dt; c.blink -= dt; if (c.blink < -.13) c.blink = rand(1.8, 5); if (c.talkT > 0) c.talkT -= dt; c.sq = damp(c.sq, c.pose === 'hurt' ? 1 : 0, 14, dt); d.anim();
    if (vis.length) { const E = EXPR[POSE_EXPR[c.pose] || c.line || c.mood] || EXPR.normal, bo = c.talkT > 0 ? PARLE.calme[Math.floor(c.t * 9) % 5] : E.b; for (const v of vis) { v.set(E, c.blink < 0 && YEUX_OUVERTS[E.y] ? 'ferme' : E.y, bo); v.update(dt); } }
  };
  c.update(0); return c;
}

/* ---------- Distribution ----------
   expr : expression au repos · tenue : voir TENUES · jaw : bouche en volume, pour les barbus */
const CAST = {
  pip: { name: 'Pip', expr: 'confiant', hair: '#e28a46', hair2: '#b85a30', hs: 'rafale', face: { eye: '#2f8fe0', brow: '#8a4522', browW: 7 }, tenue: 'meca', top: '#3b7be0', trim: '#ffe7a8', sleeve: '#fff6e6', cuff: '#ffffff', pants: '#5a6488', boots: '#5f3424', revers: CUIVRE, glove: '#5f3424', pauldron: CUIVRE, unePaule: 1, sac: 1, goggles: [.74, .21, .1], bord: LAITON, rouage: 1 },
  mira: { name: 'Mirabelle', expr: 'malicieux', hair: '#ff8fb5', hair2: '#e35f98', hs: 'tresses', face: { eye: '#9a4fe0', lash: 1, brow: '#b04a7a' }, robe: 1, ample: 1, tenue: 'corset', top: ['#432c88', '#7a55cf'], trim: LAITON, hat: 'witch', hatC: '#432c88', hatC2: '#8a63e0', boots: '#3a2566', sleeve: '#6a48bd', meca: 1, band: LAITON, goggles: [.97, .22, 0], cuff: CUIVRE },
  fen: { name: 'Fenouil', expr: 'doux', hair: '#8a5238', hair2: '#6a3a2a', hs: 'boucles', face: { eye: '#2fae78', brow: '#5a3325' }, robe: 1, ample: 1, tenue: 'soigneur', top: '#fffaf0', trim: '#ff7a62', hat: 'serretete', hatC: '#fffaf0', boots: '#e07a5a', sleeve: '#fffaf0', cuff: CUIVRE },
  roi: { name: 'Roi Grognon IV', skin: '#ffc9ae', hair: '#ffffff', hair2: '#e4e8f8', hs: 'ondule', beard: '#ffffff', beard2: '#e4e8f8', nez: '#ff9d8a', jaw: 1, face: { eye: '#8a5232', brow: '#f4f6ff', browW: 15, browL: .115, noMouth: 1, noNose: 1, ink: '#4a2030' }, robe: 1, ample: 1, wide: 1.28, tenue: 'royale', top: ['#a01d3a', '#e23f58'], sleeve: '#d2334e', trim: '#ffffff', cape: '#7a1f45', hat: 'crown', mood: 'angry', scale: 1.12, meca: 1, barbe: 'tresse', cuff: LAITON },
  garde: { name: 'Garde', expr: 'las', hair: '#8a5a3c', hs: 'court', face: { eye: '#5a6b8a', brow: '#6a4028' }, tenue: 'chaudiere', top: '#4a68b8', sleeve: '#4a68b8', cuff: LAITON, glove: '#6a4a3c', pauldron: CUIVRE, pants: '#5b6b9e', boots: '#5a4a5e', hat: 'helm', hatC: '#eba46a', hatC2: '#b5623a', plume: '#e8384f', weapon: 'spear', weaponUp: 1, bord: LAITON, rouage: 1 },
  garde2: { name: 'Garde Robert', expr: 'doute', hair: '#8a5a3c', hs: 'court', nez: '#ffc4a4', nezT: .8, face: { eye: '#5a6b8a', brow: '#5a3325', browW: 11, noNose: 1 }, tenue: 'chaudiere', top: '#4a68b8', sleeve: '#4a68b8', cuff: LAITON, glove: '#6a4a3c', pauldron: CUIVRE, pants: '#5b6b9e', boots: '#5a4a5e', hat: 'helm', hatC: '#eba46a', hatC2: '#b5623a', plume: '#3fae6a', weapon: 'spear', weaponUp: 1, wide: 1.2, bord: LAITON, rouage: 1 },
  zeb: { name: 'Zébulon', expr: 'marchand', hair: '#3f8f74', hair2: '#2a6658', hs: 'undercut', face: { eye: '#d98a1f', brow: '#2a5f55', browW: 8, fossette: 1 }, tenue: 'mecano', top: '#fff3dc', sleeve: '#fff3e0', cuff: '#f0a03c', apron: '#4fae8a', pants: '#7a4a35', hat: 'casquette', hatC: '#c9763f', hatC2: '#94502f', toile: '#3f8f74' },
  mamie: { name: 'Mamie Clafoutis', expr: 'happy', hair: '#ece6f8', hair2: '#c4b8dc', hs: 'boucles', lunettes: CUIVRE, face: { eye: '#6a5a9a', lash: 1, brow: '#b0a4c8', fossette: 1 }, robe: 1, tenue: 'corset', top: ['#6a4fa0', '#a884d8'], trim: CUIVRE, scale: .92, wide: 1.1, col: '#ff9fb8' },
  noe: { name: 'Noé', expr: 'espiegle', hair: '#7a4630', hair2: '#56301f', hs: 'fringe', face: { eye: '#8a5232', brow: '#56301f', pansement: 1, rousseur: 1, trou: 1, noNose: 1 }, tenue: 'mecano', top: '#fff3dc', pants: '#4a78c8', boots: '#e4574f', weapon: 'brique', scale: .74, hat: 'aviateur', hatC: '#8a5236', hatC2: '#5f3424', goggles: [.82, .1], toile: '#5fa05a' },
  pecheur: { name: 'Marcel', expr: 'las', hair: '#a8b0c4', hair2: '#8a93aa', hs: 'bob', beard: '#c4ccde', beard2: '#a8b0c4', nez: '#ffa98e', jaw: 1, face: { eye: '#3a78c9', brow: '#a8b0c4', browW: 13, noMouth: 1, noNose: 1 }, tenue: 'redingote', top: '#f0ca48', sleeve: '#34508a', pants: '#4a68b8', boots: '#3f6a58', hat: 'marine', band: '#4a78c8', wide: 1.12, hatC: '#fffaf0', barbe: 'ronde', manteau: '#34508a', gilet: '#f0ca48', cuff: LAITON },
  groin: { name: 'Groin', skin: '#ffa9b8', hs: '', face: { eye: '#c0392b', noNose: 1, noBlush: 1, brow: '#8a3050', browW: 10, my: 72 }, tenue: 'chaudiere', top: '#6d5a86', sleeve: '#8a74a8', cuff: '#4a3a5e', pauldron: '#9aa3c2', bord: LAITON, pants: '#4a3a5e', hat: 'pig', weapon: 'spear', wide: 1.25, mood: 'angry', scale: 1.05, plaque: '#aab2cc', hatC: '#8a92b0', trim: '#5f3424', rouage: 1 },
  sergent: { name: 'Groin-Groin', skin: '#ff94a8', hs: '', face: { eye: '#c0392b', noNose: 1, noBlush: 1, brow: '#7a2440', browW: 14, browL: .11, my: 72 }, tenue: 'chaudiere', top: '#8a2f45', sleeve: '#a83e58', cuff: OR, pauldron: CUIVRE, bord: LAITON, frange: 0, pants: '#4a3a5e', hat: 'pig', hatC: CUIVRE, trim: '#5f3424', crete: '#e8384f', weapon: 'spear', wide: 1.4, mood: 'angry', scale: 1.5, cape: '#5a2040', rouage: 1 },
  narcisseD: { chez: 1, name: 'Narcisse Monreflet', expr: 'cruel', skin: '#9a86b8', hair: '#2a1244', hair2: '#160828', hs: 'ondule', monocle: 1, face: { eye: '#ff2f4f', noBlush: 1, sclera: '#1c0a24', lueur: '#ff2f5a', crocs: 1, lip: '#4a0a2a', brow: '#160828', browW: 11, browL: .11 }, demon: { corne: ['#160a24', '#ff4a6a'], forme: 'lyre', braise: '#ff4a6a', r: .09 }, tenue: 'redingote', top: ['#0e0818', '#2a1240'], sleeve: '#1a0c2c', cuff: '#c89a3a', bord: '#c0183a', frange: 1, glove: '#0e0818', pants: '#0e0818', boots: '#0e0818', revers: '#c89a3a', cape: '#8a0f2a', weapon: 'miroir', appareil: 1, mood: 'angry', scale: 1.68, manteau: '#1a0c2c', gilet: '#8a0f2a', noeud: '#0e0818' },
  narcisse: { name: 'Narcisse Monreflet', expr: 'hautain', skin: '#ead9f5', hair: '#5a3a86', hair2: '#432a68', hs: 'ondule', monocle: 1, face: { eye: '#e8384f', noBlush: 1, sclera: '#fff6cc', brow: '#33204a', browW: 9, browL: .11 }, tenue: 'redingote', top: ['#2f1f4f', '#553a8a'], sleeve: '#4a2f7a', cuff: LAITON, bord: '#e8384f', frange: 1, glove: '#fff6e6', pants: '#2b1836', boots: '#33204a', revers: OR, cape: '#c02f52', hat: 'top', hatC: '#4a3282', hatC2: '#2a1848', band: '#e8384f', weapon: 'miroir', appareil: 1, mood: 'angry', scale: 1.6, manteau: '#4a2f7a', gilet: '#e8384f', noeud: '#ffffff', goggles: [.9, .235, 0], verre: '#ff8a9a' },
  ada: { name: 'Ada Courbe', expr: 'doux', skin: '#d9a07a', hair: '#3a2440', hair2: '#24162c', hs: 'bun', lunettes: LAITON, face: { eye: '#1f9a8a', lash: 1, brow: '#2a1830', fossette: 1 }, robe: 1, tenue: 'redingote', top: ['#17706c', '#35b0a4'], sleeve: '#1f8a84', cuff: LAITON, manteau: '#1f8a84', gilet: '#fff3dc', noeud: '#ff9a3c', boots: '#5f3424', weapon: 'craie' },
  gaspard: { name: 'Gaspard Enclume', expr: 'las', skin: '#c98a66', hair: '#4a4a58', hair2: '#33333f', hs: 'court', beard: '#5a5a68', beard2: '#44444f', barbe: 'ronde', jaw: 1, nez: '#d08a6c', face: { eye: '#e07a2f', brow: '#33333f', browW: 14, noMouth: 1, noNose: 1 }, tenue: 'mecano', top: '#8a4a3a', sleeve: '#c98a66', cuff: '#5f3424', glove: '#5f3424', toile: '#4a3a36', pants: '#4a3a4e', wide: 1.35, scale: 1.12, goggles: [.72, .2, .1], weapon: 'marteau' },
  colette: { name: 'Colette', expr: 'las', hair: '#c9763f', hair2: '#94502f', hs: 'couettes', face: { eye: '#5a8a3a', lash: 1, brow: '#94502f' }, robe: 1, tenue: 'corset', top: ['#2f7a6a', '#6fc0a4'], trim: LAITON, col: '#fff3dc', weapon: 'tartine' },
  hector: { name: 'Hector', expr: 'las', hair: '#4a4a5a', hair2: '#33333f', hs: 'rideau', face: { eye: '#5a6b8a', brow: '#33333f' }, tenue: 'redingote', top: '#c98a5c', manteau: '#6a5a4a', sleeve: '#6a5a4a', gilet: '#e0b070', pants: '#4a4458', weapon: null },
  basile: { name: 'Basile', expr: 'doute', hair: '#e0b45a', hair2: '#b88a34', hs: 'herisson', lunettes: CUIVRE, face: { eye: '#3a78c9', brow: '#b88a34' }, tenue: 'mecano', top: '#fff3dc', toile: '#7a4a8a', pants: '#4a4458', weapon: 'fiche' },
  adele: { name: 'Adèle Aiguillage', expr: 'confiant', skin: '#e8b48e', hair: '#c04a3a', hair2: '#8f2f28', hs: 'carre', face: { eye: '#2f8f8a', lash: 1, brow: '#8f2f28', rousseur: 1 }, tenue: 'redingote', top: '#2a3f7a', manteau: '#2a3f7a', sleeve: '#2a3f7a', gilet: '#e8574f', noeud: '#ffd75e', cuff: LAITON, pants: '#33304a', boots: '#5f3424', hat: 'casquette', hatC: '#2a3f7a', hatC2: '#1c2a56', weapon: null },
  firmin: { name: 'Firmin', expr: 'las', hair: '#7a4630', hair2: '#56301f', hs: 'ebouriffe', face: { eye: '#5a8a3a', brow: '#56301f', browW: 10 }, tenue: 'mecano', top: '#fff3dc', toile: '#b5563f', pants: '#5a6488', wide: 1.12, weapon: null },
  pelote: { name: 'Tata Pelote', expr: 'doux', hair: '#d8dcea', hair2: '#a8b0c4', hs: 'bun', lunettes: LAITON, face: { eye: '#2f8f8a', lash: 1, brow: '#a8b0c4', fossette: 1 }, robe: 1, tenue: 'corset', top: ['#2f8f8a', '#7fd8c4'], trim: CUIVRE, col: '#ffd0de', scale: .94, wide: 1.08, weapon: null },
  octave: { name: 'Octave', expr: 'doute', hair: '#2f3a6a', hair2: '#1f2648', hs: 'catogan', face: { eye: '#8a63d0', brow: '#1f2648' }, tenue: 'redingote', top: '#7a55c0', manteau: '#5a3f9a', sleeve: '#5a3f9a', gilet: '#ffd75e', noeud: '#ffffff', cuff: LAITON, pants: '#33304a', weapon: null },
  anatole: { name: 'Anatole', expr: 'espiegle', skin: '#c98a66', hair: '#33262f', hair2: '#20161e', hs: 'court', face: { eye: '#8a5232', brow: '#20161e', fossette: 1 }, tenue: 'mecano', top: '#fffaf0', sleeve: '#fffaf0', toile: '#e0b070', pants: '#fff3dc', weapon: null },
  suie: { name: 'Zoé Enclume', expr: 'malicieux', skin: '#c98a66', hair: '#4a4a58', hair2: '#33333f', hs: 'couettes', face: { eye: '#e07a2f', lash: 1, brow: '#33333f', noNose: 1 }, tenue: 'mecano', top: '#ffd070', toile: '#4a78c8', pants: '#4a78c8', boots: '#e4574f', scale: .76, goggles: [.72, .2, .1], weapon: null },
  berthe: { name: 'Berthe Édredon', expr: 'doux', hair: '#6a4a8a', hair2: '#4a3266', hs: 'bun', face: { eye: '#5a7ac0', lash: 1, brow: '#4a3266', fossette: 1 }, robe: 1, tenue: 'redingote', top: ['#7a2f45', '#b85a6a'], manteau: '#8a3a50', sleeve: '#8a3a50', gilet: '#fff3dc', noeud: '#e8b84a', cuff: LAITON, wide: 1.12 },
  josette: { name: 'Josette', expr: 'las', hair: '#b04a5a', hair2: '#83303f', hs: 'bun', face: { eye: '#7a5232', lash: 1, brow: '#83303f' }, robe: 1, tenue: 'corset', top: ['#8a4a2a', '#d98a4a'], trim: LAITON, col: '#ffd9a0', scale: .96 }
};
const makeAny = k => CAST[k] ? makeChar(CAST[k]) : makeMonster(k);

/* ---------- Portraits, rendus depuis les vrais modèles ---------- */
const PORTRAIT = {}, FOND = { pip: '#8fd0ff', mira: '#ffd0e4', fen: '#bff0d0', roi: '#ffd98a', narcisse: '#8a5ab8', ada: '#bfeee4', gaspard: '#ffcf9a', reflet: '#e6dcff', gobe: '#ffe0b0', sergent: '#d8a0b8', groin: '#d8a0b8', gelou: '#d6f0ff', geloub: '#ffe0ee', champi: '#ffe6c4', chovni: '#d8c8f4' };
function studio(k) {
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 20), d = new THREE.DirectionalLight('#fff2d8', .38); d.position.set(-2, 3, 4); sc.add(new THREE.HemisphereLight('#fff', '#dcc6ee', .72), d); sc.background = new THREE.Color(FOND[k] || '#c8dcf8');
  const o = CAST[k], c = o ? makeChar(Object.assign({}, o, { weapon: null, weaponUp: 0, scale: 1 })) : makeMonster(k); c.blink = 2; c.root.rotation.y = .32; sc.add(c.root);
  if (o) { const h = o.hat, y = { witch: 1.36, top: 1.38, crown: 1.28, hood: 1.28, pig: 1.24, helm: 1.26 }[h] || 1.2, z = { witch: 4.3, top: 4.5, crown: 3.9, hood: 3.9, pig: 3.9, helm: 3.8 }[h] || 3.5; cam.fov = 21; cam.updateProjectionMatrix(); cam.position.set(0, y + .06, z); cam.lookAt(0, y, 0); } else { const grue = k === 'grue', y = grue ? 3.05 : k === 'caissier' ? 2.5 : k === 'chovni' || k === 'reflet' ? 1.15 : c.h * .47, z = grue || k === 'caissier' ? 6.4 : Math.max(3.3, c.h * 2.05); cam.position.set(0, y + .1, z); cam.lookAt(0, y, 0); }
  return { sc, cam, c };
}
function renderPortraits(renderer) {
  renderer.setPixelRatio(1); renderer.setSize(192, 192, false);
  for (const k of [...Object.keys(CAST).filter(k => !CAST[k].chez), ...Object.keys(MONSTRES)]) { const s = studio(k); for (let i = 0; i < 12; i++) { s.c.blink = 2; s.c.update(.05); } renderer.render(s.sc, s.cam); PORTRAIT[k] = renderer.domElement.toDataURL('image/png'); libere(s.sc); }
  for (const k in faceCache) faceCache[k].dispose();
}
/* Portrait animé des dialogues : le personnage parle, cligne et change d'expression */
const Vif = {
  st: {}, cur: null, vue: null,
  ouvre(canvas, k) { this.cur = null; if (!CAST[k]) return false; this.vue = canvas; const L = Object.keys(this.st); if (!this.st[k] && L.length > 4) { libere(this.st[L[0]].sc); delete this.st[L[0]]; } this.cur = this.st[k] = this.st[k] || studio(k); return true; },
  update(dt) { if (!this.cur) return; this.cur.c.update(dt); copieVue(this.vue, this.cur.sc, this.cur.cam); }
};
