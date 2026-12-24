'use strict';
/* ---------- L'intérieur des gares, des Monts Triangles au Bazar ----------
   Une seule salle, dessinée pour chaque monde quand on y arrive : guichet, horaires, bancs, bagages et poêle.
   Le tableau des horaires sert aussi à prendre La Tangente. */
const GARES = {
  2: { lieu: 'monts', x: 1000, nom: 'HAUTE-PENTE', o: () => [LM.hall[0], LM.hall[1] + OZ], mur: ['#3f5a7a', '#9ab8d0'], tapis: ['#c8405a', '#fff3dc'], note: 'Une affiche : « Attention à la marche. Et à la suivante. »', bagage: 'Une valise avec une étiquette : « Fragile, contient de la neige. » Elle goutte.' },
  3: { lieu: 'lettres', x: 1030, nom: 'POINTE-VIRGULE', o: () => [LL.gare[0], LL.gare[1] + OL], mur: ['#5a3f6a', '#c0a4cc'], tapis: ['#5f3a86', '#ffe2c0'], note: 'Une affiche : « Silence, on lit. » Dessous, quelqu’un a ajouté : « à voix haute. »', bagage: 'Une malle pleine de livres. Quelqu’un part en vacances avec un dictionnaire.' },
  4: { lieu: 'angles', x: 1060, nom: 'PENTE-DOUCE', o: () => [LO.gare[0], LO.gare[1] + OA], mur: ['#2a3468', '#7a86c0'], tapis: ['#26327a', '#f0b020'], note: 'Une affiche : « Les bagages ronds sont interdits. Ils sont tous déjà partis. »', bagage: 'Une valise attachée au banc avec une corde. C’est plus prudent, ici.' },
  5: { lieu: 'bazar', x: 1090, nom: 'MILLE-ÉTALS', o: () => [LB.gare[0], LB.gare[1] + OB], mur: ['#8a4a2f', '#e0a880'], tapis: ['#1f7f7c', '#ffe0a0'], note: 'Une affiche : « 9 voyageurs sur 10 arrivent à l’heure. Le dixième est le conducteur. »', bagage: 'Trois valises, une étiquette : « Lot de trois pour le prix de quatre. »' }
};
function ajouteGare(n, q) { GARES[n] = q; const z = 'gare' + n; COL[z] = { c: [], b: [] }; SALLES[z] = { x: q.x, dx: 5.8, z0: -3.4, z1: 4.6, monde: +n, dehors: q.lieu, sortie: () => { const [a, b] = q.o(); return [a, b + 3.1]; }, fond: '#2a2038', zoom: .86 }; }
for (const n in GARES) ajouteGare(+n, GARES[n]);
function ouvreGare(n) { const k = 'gare' + n; if (salles[k]) return; salles[k] = salleGare(n); salles[k].group.visible = false; scene.add(salles[k].group); }
function salleGare(n) {
  const q = GARES[n], nom = 'gare' + n, { g, L, s } = piece(nom, q.mur, ['#4a3a34', '#8a6a50', '#7f6048', '#96765a']);
  // le guichet, sa vitre et son rideau baissé
  L.push(part(rbox(3, 1.05, .9, .06), ['#6a3f2c', '#a5684a'], { p: [-3.4, .52, -3.3] }), part(rbox(3.2, .12, 1.1, .04), LAITON, { p: [-3.4, 1.1, -3.3], k: 2 }), part(rbox(3, 1.7, .3, .05), '#5f3a2c', { p: [-3.4, 2, -3.9] }), part(rbox(1.9, 1.2, .12, .03), '#ffe9a0', { p: [-3.4, 1.9, -3.74] }), ...[-.9, -.45, 0, .45, .9].map(x => part(cyl(.03, .03, 1.2, 8), LAITON, { p: [-3.4 + x, 1.9, -3.64], k: 2 })), part(rbox(.7, .06, .4, .02), '#fff6dc', { p: [-4.2, 1.19, -3.1], r: [0, .2, 0] }), part(sph(.12, 14, 10), LAITON, { p: [-2.5, 1.22, -3.1], s: [1, .7, 1], k: 2 }));
  rect(s.x - 5, -4, s.x - 1.8, -2.7, nom);
  // les horaires, la grande horloge
  L.push(part(rbox(2.9, 1.9, .16, .05), M_FONCE, { p: [1.3, 2.15, -4.1] }), part(rbox(2.7, 1.7, .1, .03), '#2a2a44', { p: [1.3, 2.15, -4.03] })); for (let i = 0; i < 5; i++) L.push(part(rbox(1.3, .13, .04, .01), '#ffe9a0', { p: [.75, 2.7 - i * .28, -3.96] }), part(rbox(.5, .13, .04, .01), i === n - 1 ? '#7df0c0' : '#ffb06a', { p: [2.2, 2.7 - i * .28, -3.96] }));
  L.push(part(cyl(.62, .62, .14, 34), LAITON, { p: [4.3, 2.7, -4.06], r: [H1, 0, 0], k: 2 }), part(cyl(.5, .5, .14, 34), '#fffbe8', { p: [4.3, 2.7, -4.02], r: [H1, 0, 0] }), part(rbox(.05, .34, .03, .01), '#3a2a35', { p: [4.3, 2.85, -3.92] }), part(rbox(.26, .05, .03, .01), '#3a2a35', { p: [4.4, 2.7, -3.92] }));
  // le poêle, les bancs, les bagages
  L.push(part(cyl(.42, .5, 1, 22), ACIER, { p: [4.9, .55, -3] }), part(sph(.42, 20, 12), CUIVRE, { p: [4.9, 1.05, -3], s: [1, .5, 1], k: 2 }), part(rbox(.42, .34, .1, .04), '#ff9a3c', { p: [4.9, .6, -2.53] }), tuyau([[4.9, 1.2, -3], [4.9, 2.6, -3.1], [4.9, 3.75, -4.05]], .11)); circ(s.x + 4.9, -3, .55, nom);
  for (const [x, z] of [[-3.6, .9], [3.2, .9]]) { L.push(...shift(bancP(), x, 0, z)); rect(s.x + x - .85, z - .3, s.x + x + .85, z + .3, nom); } L.push(...MEUBLE.tapis(0, .9, ...q.tapis), ...MEUBLE.plante(-5.4, 3)); circ(s.x - 5.4, 3, .4, nom);
  [['#c8405a', 5, 2.4, .8, .5], ['#2f8a86', 5.1, 2.5, .6, 1], ['#e8a83a', 4.2, 2.8, .7, .45]].forEach(([c, x, z, l, y], i) => { const b = i === 1 ? .5 : 0; L.push(part(rbox(l, .5, .42, .06), c, { p: [x, .25 + b, z], r: [0, i * .3 - .2, 0] }), part(rbox(l + .03, .07, .44, .02), LAITON, { p: [x, .25 + b, z], r: [0, i * .3 - .2, 0], k: 2 }), part(tore(.1, .025, 14), '#5f3424', { p: [x, .54 + b, z] })); }); circ(s.x + 4.8, 2.6, .75, nom);
  g.add(mesh(L)); const t = panneau('GARE DE ' + q.nom, 3.2); t.position.set(1.3, 3.5, -3.98); g.add(t); const u = panneau('GUICHET FERMÉ', 1.7); u.position.set(-3.4, 3.1, -3.7); g.add(u); lampe(g, -3.4, 2.2, -2.6, 3); lampe(g, 4.9, 1, -2.2, 3); lampe(g, 1, 3.2, -1, 4); return { group: g };
}
function addGares() {
  for (const n in GARES) {
    const q = GARES[n], z = 'gare' + n, [a, b] = q.o(), o = (x, Z, r, h, prompt, talk) => npcs.push({ x: q.x + x, z: Z, zone: z, r, h, prompt, talk });
    npcs.push({ x: a, z: b + 2.3, zone: q.lieu, r: 1.5, h: 2.3, prompt: 'Gare', dest: z, talk: () => { Son.joue('ok'); return warp(z, q.x, 2.8); } });
    o(1.3, -3.1, 1.6, 2.7, 'Horaires', () => { const w = npcs.find(m => m.zone === q.lieu && m.prompt === 'Monter à bord'); return w.talk(); });
    o(-3.4, -2.3, 1.7, 2, 'Guichet', () => talk([[null, 'Un petit mot est collé sur la vitre : « Guichet fermé. Les billets sont gratuits depuis que plus personne ne sait calculer le prix. Signé : Adèle. »']])); o(4.8, 2, 1.4, 1.6, 'Bagages', () => talk([[null, q.bagage]])); o(-5.4, 2, 1.3, 1.8, 'Affiche', () => talk([[null, q.note]]));
  }
}
