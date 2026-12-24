'use strict';
/* ---------- Les murs de part et d'autre d'un portail ----------
   Sans eux, on verrait le passage libre à côté de la grille. Le mur part de chaque pilier, suit la pente,
   et s'arrête plus loin dans le décor, ou avant l'eau et avant une autre clairière.
   o : put et h de la carte, M sa carte (Lettres, Angles, Bazar), dz son décalage, zone, x et z du portail, l demi-largeur,
   sens 'x' (mur d'ouest en est) ou 'z' (du nord au sud), mur et bord les couleurs. */
function mursPortail({ put, h, M, dz, zone, x, z, l, sens, mur, bord, loin = 9, H = 2.5 }) {
  const P = 2, ex = sens === 'x', libre = (a, b) => M.lis(M.d, a, b + dz) < -.15;
  for (const s of [-1, 1]) {
    const L = []; let hors = 0, y0;
    for (let i = 0, d = l; i < 24 && hors < loin; i++, d += P) {
      const at = k => ex ? [x + s * (d + k), z] : [x, z + s * (d + k)], [a, b] = at(P / 2), y = Math.min(h(...at(0)), h(a, b), h(...at(P))); if (y < -.4) break;
      const dedans = libre(a, b) || libre(...at(P)); if (dedans && hors) break; if (!dedans) hors += P; if (y0 === undefined) y0 = y;
      const p = [a - x, y - y0 + H / 2 - .3, b - z], T = (u, v, w) => ex ? rbox(u, v, w, .05) : rbox(w, v, u, .05), pose = (g, c, q, v, k) => L.push(part(g, c, { p: [p[0] + (ex ? q : 0), p[1] + v, p[2] + (ex ? 0 : q)], ...(k ? { k } : {}) }));
      pose(T(P + .1, H, .7), mur, 0, 0); pose(T(P + .16, .22, .95), bord, 0, H / 2); for (const q of [-.5, .5]) pose(T(.6, .42, .74), bord, q * P * .98, H / 2 + .3);
      if (dedans || hors <= P) { const m = .4, n = ex ? 1.5 : .4; if (ex) rect(a - P / 2, z + dz - n, a + P / 2, z + dz + m, zone); else rect(x - m, b + dz - P / 2, x + m, b + dz + P / 2, zone); }
    }
    if (L.length) put(L, x, z, 0, y0);
  }
}

/* ---------- Le perron d'un grand bâtiment posé sur sa butte ----------
   P : { M la carte, dz, x, z0 le seuil, z1 le pied de l'escalier, l demi-largeur, bat [x, z] du bâtiment, dy hauteur du seuil au-dessus de sa base }
   La carte appelle surPerron() dans libre() et hautPerron() dans haut() ; posePerron() dessine les marches et leurs murets. */
const PALIER = .8; // profondeur du palier devant la porte
const surPerron = (P, x, z) => Math.abs(x - P.x) < P.l && z > P.z0 - .1 && z < P.z1 + .3;
function mesurePerron(P) { if (P.n) return P; const h = (x, z) => P.M.sol(x, z + P.dz); P.y0 = h(P.x, P.z1 + .4); P.y1 = h(...P.bat) - .05 + P.dy; P.n = Math.max(2, Math.round((P.y1 - P.y0) / .24)); return P; }
function hautPerron(P, x, z, y) {
  if (Math.abs(x - P.x) > P.l + .1 || z < P.z0 - .4 || z > P.z1) return y; mesurePerron(P); const t = clamp((P.z1 - z) / (P.z1 - P.z0 - PALIER), 0, 1); return P.y0 + (P.y1 - P.y0) * Math.ceil(t * P.n) / P.n;
}
function posePerron(P, { put, zone, pierre = PIERRE, nez = LAITON }) {
  mesurePerron(P); const L = [], run = (P.z1 - P.z0 - PALIER) / P.n, pas = (P.y1 - P.y0) / P.n, bas = P.y0 - .5;
  for (let i = 1; i <= P.n; i++) {
    const zb = P.z1 - (i - 1) * run, za = i === P.n ? P.z0 - .3 : zb - run, y = P.y0 + i * pas, H = y - bas, p = zb - za, c = (za + zb) / 2;
    L.push(part(rbox(P.l * 2, H, p + .04, .03), pierre, { p: [0, bas + H / 2, c] }), part(rbox(P.l * 2 + .02, .06, .1, .02), nez, { p: [0, y - .01, zb - .03] }));
    for (const s of [-1, 1]) L.push(part(rbox(.42, H + .34, p + .06, .04), pierre, { p: [s * (P.l + .2), bas + (H + .34) / 2, c] }));
  }
  for (const s of [-1, 1]) L.push(part(rbox(.6, 1.25, .6, .06), pierre, { p: [s * (P.l + .2), P.y0 + .5, P.z1 + .1] }), part(sph(.27, 18, 14), LAITON, { p: [s * (P.l + .2), P.y0 + 1.36, P.z1 + .1], k: 2 }));
  put(L, P.x, 0, 0, 0);
  for (const s of [-1, 1]) { const a = P.x + s * (P.l + .2); rect(a - .2, P.z0 + P.dz, a + .2, P.z1 + .4 + P.dz, zone); }
}
/* Une feuille qui descend d'un rouleau, touche le sol et se couche sur la pente. l, e : largeur et épaisseur ; a, b : début et fin, en mètres de papier */
function feuillePente(h, x, z, y, l, a, b, ep, plus) {
  const chute = y - h(x, z) - .05, n = Math.max(2, Math.ceil((b - a) / .16)), g = new THREE.BoxGeometry(l, ep, b - a, 6, 1, n), q = g.attributes.position;
  for (let i = 0; i < q.count; i++) {
    const X = q.getX(i), d = a + (q.getZ(i) + (b - a) / 2), e = q.getY(i) + plus, r = clamp((d - chute + .5) / 1, 0, 1); // r : passage de la chute à la pente
    const dz = d < chute ? 0 : d - chute, Z = z + dz + r * r * .12, sol = Math.max(h(x + X, Z), h(x, Z) - .1) + .05;
    q.setXYZ(i, X, Math.max(y - d, sol) + e * r, Z + e * (1 - r));
  }
  g.computeVertexNormals(); return g;
}
