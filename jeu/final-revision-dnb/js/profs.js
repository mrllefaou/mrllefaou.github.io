'use strict';
/* ---------- Derrière le placard des profs ----------
   Le placard d'Ada ne grandit pas : à chaque monde terminé, le professeur libéré le fouille, trouve une pièce secrète et s'y installe.
   La galerie les aligne côte à côte. Au bout, un mur fissuré cache la suivante. Construite quand on y entre, retirée quand on en sort. */
const PIECE_L = 4.6; // largeur d'une pièce
Object.assign(SALLES, { galerie: { x: 440, dx: 9, z0: -5.2, z1: 3.4, sortie: () => [LIEU.trappe[0], LIEU.trappe[1] + 1.5], vers: () => ['profs', PROFS + 4, .8], fond: '#3a2450', zoom: .86 } });
COL.galerie = { c: [], b: [] };
/* Une ligne par professeur, dans l'ordre des mondes. deco(x) : les meubles, x étant le milieu de la pièce. col : ce qu'on contourne. */
const PIECES_PROFS = [
  { id: 'theo2', nom: 'Théo Rhème', fini: () => (G.m2 || 0) >= 11, mur: ['#3f6fb8', '#cfe4fa'], tapis: ['#2f78e0', '#d6ecff'], tableau: ['BC² = AB² + AC²', 'Toujours vérifier l’angle droit.'],
    deco: (x, M) => [...M.table(x - 1.35, -4.3, 1.3, .8), part(tri3([[0, 0], [1.1, 0], [0, 1.5]], .08), ['#c98a4a', '#ffd9a0'], { p: [x + 1, .1, -5.1] }), part(tri3([[.18, .16], [.62, .16], [.18, .8]], .1), '#7a4a2a', { p: [x + 1, .1, -5.1] }), part(cyl(.012, .012, 1.3, 6), '#fff6e4', { p: [x - 1.75, 2.35, -5.2] }), part(new THREE.ConeGeometry(.1, .24, 12), LAITON, { p: [x - 1.75, 1.6, -5.2], r: [Math.PI, 0, 0], k: 2 }), ...[0, 1, 2].map(i => part(rbox(.42, .08, .3, .02), ['#e8574f', '#ffcf3f', '#5a78c9'][i], { p: [x - 1.4, .95 + i * .08, -4.3] }))], col: [[-2, -4.8, -.7, -3.9], [.95, -5.3, 2.1, -4.9]] },
  { id: 'devora2', nom: 'Dévora Lettres', fini: () => (G.m3 || 0) >= 11, mur: ['#8a3f5a', '#f4cfd6'], tapis: ['#d8405a', '#ffd9c8'], tableau: ['k(a + b) = ka + kb', 'Chaque terme a droit à son k.'],
    deco: (x, M) => [...M.biblio(x - 1.45, -4.95, 1.5), ...M.biblio(x + 1.5, -4.95, 1.4), ...[0, 1, 2].map(i => part(rbox(.4, .4, .4, .06), ['#ffcf3f', '#5a92dd', '#e8586e'][i], { p: [x + 1.25 + (i === 2 ? .22 : i * .46), i === 2 ? .62 : .2, -4], r: [0, i * .3, 0] }))], col: [[-2.25, -5.3, -.7, -4.6], [.8, -5.3, 2.2, -3.75]] },
  { id: 'angele2', nom: 'Angèle Degré', fini: () => (G.m4 || 0) >= 11, mur: ['#2a2a68', '#7a72c8'], tapis: ['#f0b020', '#fff3c0'], tableau: ['CAH  SOH  TOA', 'D’abord, repérer l’angle.'],
    deco: (x, M) => [...Array.from({ length: 12 }, (_, i) => part(sph(.04 + i % 3 * .02, 8, 6), '#ffe9a0', { p: [x - 2 + (i * 37 % 41) / 10, 2.3 + (i * 23 % 11) / 11, -5.28] })), ...[0, 1, 2].map(i => part(cyl(.03, .04, 1.3, 8), M_FONCE, { p: [x + 1.35 + Math.sin(i * 2.09) * .25, .6, -4.4 + Math.cos(i * 2.09) * .25], r: [Math.cos(i * 2.09) * -.35, 0, Math.sin(i * 2.09) * .35] })), part(cyl(.15, .22, 1.3, 18), LAITON, { p: [x + 1.35, 1.45, -4.4], r: [.9, .4, 0], k: 2 }), ...M.table(x - 1.4, -4.3, 1.3, .8), part(cyl(.05, .16, .34, 14), LAITON, { p: [x - 1.7, 1.08, -4.3], k: 2 }), part(sph(.14, 12, 10), '#ffe9a0', { p: [x - 1.7, 1.34, -4.3] })], col: [[-2.05, -4.8, -.75, -3.9], [.95, -4.8, 1.75, -4]] },
  { id: 'sonia2', nom: 'Sonia Sondage', fini: () => (G.m5 || 0) >= 11, mur: ['#1f7a6a', '#c4ecdc'], tapis: ['#2fa58f', '#ffe0a0'], tableau: ['Qui veut du café ? 100 %', 'Cinq personnes interrogées sur cinq.'],
    deco: (x, M) => [...[.7, 1.2, .9, 1.6, 1.3].map((h, i) => part(rbox(.26, h, .26, .04), ['#e8574f', '#ffcf3f', '#5a92dd', '#2fa58f', '#8a63d0'][i], { p: [x + .75 + i * .32, h / 2, -4.9] })), part(rbox(1.75, .08, .4, .02), M_FONCE, { p: [x + 1.4, .04, -4.9] }), ...M.table(x - 1.4, -4.3, 1.3, .8), ...[0, 1, 2, 3].map(i => part(cyl(.11, .11, .05 + i * .06, 14), LAITON, { p: [x - 1.8 + i * .26, .93 + i * .03, -4.3], k: 2 }))], col: [[-2.05, -4.8, -.75, -3.9], [.55, -5.3, 2.2, -4.6]] }
];
/* Une plaque en triangle, posée debout */
function tri3(P, ep) { const s = new THREE.Shape(); P.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: ep, bevelEnabled: false }); }
/* Un petit tableau accroché, plus ou moins droit */
const cadre = (x, y, z, a) => [part(rbox(.9, .7, .08, .03), LAITON, { p: [x, y, z], r: [0, 0, a], k: 2 }), part(rbox(.74, .54, .1, .02), ['#5a92dd', '#d6ecff'], { p: [x, y, z], r: [0, 0, a] })];
const Galerie = {
  la: 0, porte: null,
  ouvertes: () => PIECES_PROFS.filter(p => p.fini()),
  /* Appelée par setZone, avant de changer de lieu */
  passe(z) {
    if (this.porte) { const o = this.ouvertes().length > 0; this.porte.visible = o; this.tableau.rotation.x = o ? 0 : .3; this.tableau.position.y = o ? 3.2 : 1.9; }
    if (z === 'galerie' && !this.la) { this.la = 1; salles.galerie = this.construit(); scene.add(salles.galerie.group); }
    else if (z !== 'galerie' && this.la) { this.la = 0; scene.remove(salles.galerie.group); libere(salles.galerie.group, 1); delete salles.galerie; }
  },
  construit() {
    const O = this.ouvertes(), S = SALLES.galerie, n = O.length + (O.length < 12 ? 1 : 0), W = n * PIECE_L, g = new THREE.Group(), L = [], M = MEUBLE, mur = ['#6a4a78', '#cbb0d8'], X = i => (i - (n - 1) / 2) * PIECE_L; g.position.x = S.x; S.dx = W / 2 - .45;
    const B = COL.galerie.b = [], r = (a, b, c, d) => B.push({ x0: S.x + a, z0: b, x1: S.x + c, z1: d });
    const ft = canvasTex(512, 512, x => { for (let j = 0; j < 8; j++) for (let k = -1; k < 4; k++) { x.fillStyle = (k + j + 4) % 2 ? '#c98f62' : '#b97f55'; x.fillRect(k * 128 + (j % 2) * 64, j * 64, 128, 64); x.strokeStyle = 'rgba(70,30,20,.28)'; x.lineWidth = 3; x.strokeRect(k * 128 + (j % 2) * 64, j * 64, 128, 64); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(W / 9, 1);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(W, 9.6), new THREE.MeshToonMaterial({ map: ft, gradientMap })); f.rotation.x = -Math.PI / 2; f.position.z = -.8; f.receiveShadow = true; g.add(f);
    // murs du bout, puis une cloison entre deux pièces
    for (const s of [-1, 1]) L.push(part(box(.3, 3.6, 9.6), mur, { p: [s * (W / 2 + .1), 1.8, -.8] }), part(rbox(.44, .2, 9.7, .05), LAITON, { p: [s * (W / 2 + .1), 3.62, -.8], k: 2 }));
    for (let i = 1; i < n; i++) { const x = X(i) - PIECE_L / 2; L.push(part(box(.2, 3.4, 3.9), mur, { p: [x, 1.7, -3.55] }), part(rbox(.34, .18, 4, .04), LAITON, { p: [x, 3.45, -3.55], k: 2 }), part(rbox(.36, 3.5, .26, .06), M_FONCE, { p: [x, 1.75, -1.6] })); r(x - .1, -5.6, x + .1, -1.5); }
    O.forEach((p, i) => {
      const x = X(i); L.push(part(box(PIECE_L, 3.6, .3), p.mur, { p: [x, 1.8, -5.5] }), part(rbox(PIECE_L, .2, .44, .05), LAITON, { p: [x, 3.62, -5.5], k: 2 }), ...M.tapis(x, -2.9, ...p.tapis), part(rbox(2.3, 1.15, .1, .04), M_BOIS, { p: [x, 2.35, -5.32] }), ...p.deco(x, M));
      const t = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .98), new THREE.MeshBasicMaterial({ map: canvasTex(512, 240, c => { c.fillStyle = '#1f5a4a'; c.fillRect(0, 0, 512, 240); c.fillStyle = '#f4fff4'; c.textAlign = 'center'; let k = 50; do c.font = `italic 700 ${k}px Georgia,serif`; while (c.measureText(p.tableau[0]).width > 470 && --k > 20); c.fillText(p.tableau[0], 256, 104); k = 32; do c.font = `600 ${k}px Fredoka,sans-serif`; while (c.measureText(p.tableau[1]).width > 470 && --k > 14); c.fillText(p.tableau[1], 256, 176); }) })); t.position.set(x, 2.35, -5.25); g.add(t);
      const e = panneau(p.nom, 2.1); e.position.set(x, 3.2, -5.2); g.add(e); const l = glow('#ffcf6a', 4, .25); l.position.set(x, 3, -3.4); g.add(l); p.col.forEach(([a, b, c, d]) => r(x + a, b, x + c, d)); byId(p.id).place(S.x + x, -3.1); if (p.apres) p.apres(S.x + x);
    });
    // la pièce suivante : un mur qui sonne creux, une fissure et un cadre de travers
    if (O.length < 12) { const x = X(n - 1), z = -1.6, F = [[-.5, 2.9], [-.28, 2.3], [-.5, 1.8], [-.12, 1.2], [-.3, .7], [.02, .1]]; L.push(part(box(PIECE_L, 3.6, .3), mur, { p: [x, 1.8, z] }), part(rbox(PIECE_L, .2, .44, .05), LAITON, { p: [x, 3.62, z], k: 2 }), part(rbox(PIECE_L, .3, .12, .03), M_FONCE, { p: [x, .15, z + .18] }), part(tube(F.map(([a, y]) => [x + a, y, z + .15]), .035, u => 1 - u * .5, 24), '#3a2450'), part(tube([[x - .5, 1.8, z + .15], [x - .85, 1.5, z + .15], [x - .95, 1.15, z + .15]], .025, u => 1 - u * .7, 12), '#3a2450'), ...cadre(x + .95, 1.9, z + .2, .16)); r(x - PIECE_L / 2, -5.6, x + PIECE_L / 2, z + .2); this.fermee.x = S.x + x; }
    L.push(part(rbox(2.1, .06, 1, .02), '#c02f52', { p: [0, .03, 3.2] }), part(rbox(1.8, .07, .75, .02), '#e8586e', { p: [0, .035, 3.2] })); g.add(mesh(L, { cast: true })); return { group: g };
  },
  /* La petite porte, dans le mur droit du placard */
  portes() {
    const x = 5.12, z = .8; this.porte = mesh([part(rbox(.14, 2.5, 1.4, .05), M_BOIS, { p: [x, 1.25, z] }), ...[-1, 1].map(s => part(rbox(.24, 2.7, .2, .05), LAITON, { p: [x, 1.35, z + s * .8], k: 2 })), part(rbox(.26, .22, 1.8, .06), LAITON, { p: [x, 2.72, z], k: 2 }), part(sph(.08, 12, 10), LAITON, { p: [x - .14, 1.2, z + .45], k: 2 }), part(rbox(1.1, .04, 1.4, .02), '#5a3a92', { p: [x - .75, .02, z] })]); salles.profs.group.add(this.porte);
    // le cadre de travers : c'est lui qui ouvre le passage
    this.tableau = new THREE.Group(); { const m = mesh(cadre(0, 0, 0, 0)); m.rotation.y = -Math.PI / 2; this.tableau.add(m); } this.tableau.position.set(x, 1.9, z); salles.profs.group.add(this.tableau);
    npcs.push({ x: PROFS + 4.3, z, zone: 'profs', r: 1.4, h: 2.7, prompt: 'Cadre', on: () => !this.ouvertes().length, talk: () => talk([[null, 'Un cadre accroché de travers. Personne n’a l’air de vouloir le redresser.']]) });
    npcs.push({ x: PROFS + 4.3, z, zone: 'profs', dest: 'galerie', r: 1.4, h: 2.7, prompt: 'Passage secret', on: () => this.ouvertes().length > 0, talk: async () => { Son.joue('ok'); await warp('galerie', 440, 1.6); } });
    this.fermee = { x: 440, z: -1.2, zone: 'galerie', r: 1.6, h: 2.6, prompt: 'Mur fissuré', on: () => this.ouvertes().length < 12, talk: () => talk([[null, 'Toc, toc. Le mur sonne creux. Il faudrait un professeur de plus pour trouver comment l’ouvrir.']]) }; npcs.push(this.fermee);
  }
};
