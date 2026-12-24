'use strict';
/* ---------- Toute maison se visite ----------
   Les bâtiments qui n'avaient pas d'intérieur : horloge, manoir, chalets, port de l'Encre, Pente-Douce et le bazar.
   Une ligne de PORTES par bâtiment : lieu, x, z (où l'on se place, coordonnées locales), nom affiché, pièce.
   La pièce et son habitant sont fabriqués quand on entre et rendus quand on sort : trente maisons ne coûtent rien de plus à l'iPhone.
   Une pièce : couleurs, tapis, et cinq places : g (fond gauche), m (fond milieu), d (fond droite), a (devant gauche), b (devant droite). */

/* ----- Les habitants. chez : pas de portrait préparé au chargement ----- */
{
  const H = (name, expr, hair, hs, eye, tenue, top, o = {}) => Object.assign({ chez: 1, name, expr, hair, hair2: hair, hs, face: { eye, brow: hair, lash: o.robe ? 1 : 0 }, tenue, top, laine: [Array.isArray(top) ? top[0] : top, '#fff3dc'], sleeve: Array.isArray(top) ? top[0] : top, manteau: Array.isArray(top) ? top[0] : top, gilet: '#fff3dc', noeud: '#ffd75e', toile: '#5a78a8', cuir: Array.isArray(top) ? top[0] : top, trim: LAITON, cuff: LAITON, pants: '#4a4458', weapon: null }, o);
  Object.assign(CAST, {
    eugene: H('Eugène', 'doux', '#d8d2e0', 'court', '#5a7ac0', 'mecano', '#fff3dc', { toile: '#7a4a3a', beard: '#d8d2e0', beard2: '#b8b0c4', barbe: 'ronde', jaw: 1 }),
    blanche: H('Blanche', 'happy', '#f0d890', 'tresses', '#3a8ac0', 'tricot', '#5a92dd', { robe: 1 }),
    gaston: H('Gaston', 'las', '#6a4a3a', 'court', '#6a5a3a', 'tricot', '#c8405a', { wide: 1.1, skin: '#f0b890' }),
    perrine: H('Perrine', 'confiant', '#b85a30', 'queue', '#3a9a6a', 'aviateur', '#fff3dc', { cuir: '#2f7a5a' }),
    leopold: H('Léopold', 'doute', '#3a3038', 'rideau', '#7a5a9a', 'mecano', '#ffe0b0', { toile: '#8a3a3a' }),
    fleur: H('Fleur', 'doux', '#f4f0f8', 'bun', '#8a5a9a', 'tricot', ['#5a3f7a', '#a080c8'], { robe: 1, lunettes: LAITON }),
    prosper: H('Prosper', 'normal', '#4a3a30', 'catogan', '#4a6a8a', 'redingote', '#fff3dc', { manteau: '#26262f', sleeve: '#26262f', gilet: '#5a92dd' }),
    corentin: H('Capitaine Corentin', 'confiant', '#e8e2dc', 'court', '#2f7fc0', 'redingote', '#fff3dc', { manteau: '#2a3a78', sleeve: '#2a3a78', hat: 'marine', hatC: '#fff6e4', beard: '#e8e2dc', beard2: '#c8c0bc', barbe: 'ronde', jaw: 1, skin: '#e8a880' }),
    maelle: H('Maëlle', 'happy', '#2a2030', 'boucles', '#3a9a8a', 'mecano', '#ffd75e', { toile: '#2a3a78', skin: '#9a6040' }),
    tanguy: H('Tanguy', 'doux', '#c8702a', 'ebouriffe', '#4a8a5a', 'tricot', '#e8606c', { skin: '#f4c8a8' }),
    lucie: H('Lucie', 'happy', '#5a3a7a', 'carre', '#8a5ac0', 'corset', ['#26327a', '#6a84dc'], { robe: 1 }),
    gregoire: H('Grégoire', 'las', '#8a8090', 'court', '#5a5a7a', 'redingote', '#fff3dc', { manteau: '#7a4a9a', sleeve: '#7a4a9a' }),
    apolline: H('Apolline', 'confiant', '#e8b850', 'bun', '#3a7ab0', 'corset', ['#1f6a72', '#6fc8c0'], { robe: 1 }),
    emile: H('Émile', 'espiegle', '#7a4a2a', 'herisson', '#5a8a3a', 'mecano', '#fff3dc', { toile: '#a5532f', scale: .82 }),
    farida: H('Farida', 'happy', '#2a1c24', 'tresses', '#7a4a2a', 'corset', ['#a8323f', '#e8705c'], { robe: 1, skin: '#c08058' }),
    karim: H('Karim', 'doux', '#241a20', 'boucles', '#5a4030', 'mecano', '#fff3dc', { toile: '#2f8f8a', skin: '#b07850' }),
    noemie: H('Noémie', 'malicieux', '#8a3a4a', 'couettes', '#4a8ac0', 'tricot', '#ffb04a', { robe: 1, scale: .82 }),
    bachir: H('Bachir', 'doute', '#e0d8d8', 'court', '#4a3a2a', 'redingote', '#fff3dc', { manteau: '#c0803a', sleeve: '#c0803a', beard: '#e0d8d8', beard2: '#c0b8b8', barbe: 'ronde', jaw: 1, skin: '#a87048' }),
    salome: H('Salomé', 'confiant', '#3a2430', 'ondule', '#3a9a7a', 'corset', ['#5a3f94', '#b098e8'], { robe: 1, skin: '#d8a078' }),
    victor: H('Victor', 'normal', '#c89a5a', 'fringe', '#4a6ab0', 'redingote', '#fff3dc', { manteau: '#2f7a72', sleeve: '#2f7a72' }),
    amina: H('Amina', 'doux', '#1c1620', 'bun', '#6a4a3a', 'corset', ['#1f7f7c', '#6fc8c0'], { robe: 1, skin: '#8a5438' }),
    gilles: H('Gilles', 'las', '#7a6a60', 'court', '#5a6a7a', 'mecano', '#dfe6f0', { toile: '#6a5a8a', wide: 1.1 }),
    iris: H('Iris', 'happy', '#e87a9a', 'bob', '#8a4ac0', 'aviateur', '#fff3dc', { cuir: '#d98a1f' })
  });
}

const Chez = {
  /* ----- Le mobilier : chaque meuble donne ses morceaux et la place qu'il prend au sol (demi-largeur, demi-profondeur) ----- */
  meubles: {
    lit: c => [(x, z) => MEUBLE.lit(x, z + .95, c), .85, 1.25, .95],
    biblio: () => [(x, z) => MEUBLE.biblio(x, z, 1.8), 1, .35],
    cheminee: () => [(x, z) => MEUBLE.cheminee(x, z), 1.15, .7],
    plante: () => [(x, z) => MEUBLE.plante(x, z), .4, .4],
    table: (c = '#b5703f') => [(x, z) => [...MEUBLE.table(x, z, 1.7, 1.1, c), part(cyl(.13, .1, .2, 14), '#ffffff', { p: [x - .4, 1.01, z] }), part(rbox(.5, .05, .36, .02), '#fff6dc', { p: [x + .3, .94, z + .1], r: [0, .3, 0] })], .95, .65],
    gouter: () => [(x, z) => [...MEUBLE.table(x, z, 1.7, 1.1), ...[-.4, 0, .4].flatMap(a => MEUBLE.brioche(x + a, 1.05, z)), part(sph(.17, 14, 10), CUIVRE, { p: [x + .1, 1.06, z - .35], k: 2 })], .95, .65],
    caisses: () => [(x, z) => [...shift(caisse(), x - .45, 0, z), ...shift(caisse(), x + .5, 0, z + .05), ...shift(caisse(), x, .78, z)], 1, .5],
    tonneaux: () => [(x, z) => [[-.75, 0], [.05, .1], [.8, -.05]].flatMap(([a, b]) => shift(tonneau(), x + a, 0, z + b)), 1.2, .5],
    futs: () => [(x, z) => [[-.8, 0, 0], [.1, .05, 0], [1, 0, 0], [-.35, .05, 1.06], [.55, 0, 1.06]].flatMap(([a, b, y]) => [part(lathe([[.32, 0], [.43, .5], [.32, 1.05], [0, 1.06]], 18), ['#3a4a9a', '#7a94e8'], { p: [x + a, y, z + b] }), ...[.24, .8].map(q => part(tore(.41, .04, 22), LAITON, { p: [x + a, y + q, z + b], r: [H1, 0, 0], k: 2 }))]), 1.35, .5],
    etagere: C => [(x, z) => [part(rbox(2, 2.3, .12, .04), M_FONCE, { p: [x, 1.15, z - .2] }), ...[.5, 1.2, 1.9].flatMap((y, j) => [part(rbox(2, .1, .5, .03), M_BOIS, { p: [x, y, z] }), ...[0, 1, 2, 3, 4].map(i => part(lathe([[.1, 0], [.17, .16], [.08, .36], [.1, .42], [0, .42]], 14), C[(i * 2 + j) % C.length], { p: [x - .76 + i * .38, y + .05, z] }))])], 1.05, .35],
    metier: () => [(x, z) => [...[-1, 1].flatMap(s => [part(rbox(.14, 2, .14, .04), M_BOIS, { p: [x + s * .9, 1, z] }), part(rbox(.14, .14, 1, .04), M_BOIS, { p: [x + s * .9, .1, z] })]), ...[.6, 1.95].map(y => part(cyl(.09, .09, 1.9, 14), LAITON, { p: [x, y, z], r: [0, 0, H1], k: 2 })), ...Array.from({ length: 9 }, (_, i) => part(rbox(.17, 1.3, .04, .01), ['#c0483a', '#ffd06a', '#2f9a94'][i % 3], { p: [x - .7 + i * .175, 1.28, z] }))], 1, .5],
    sacs: C => [(x, z) => [-.7, 0, .7].flatMap((a, i) => [part(lathe([[.3, 0], [.4, .3], [.32, .62], [.36, .7], [0, .66]], 18), ['#c49a72', '#ecd0a4'], { p: [x + a, 0, z + (i % 2) * .12] }), part(new THREE.ConeGeometry(.31, .34, 18), C[i % C.length], { p: [x + a, .8, z + (i % 2) * .12] })]), 1.15, .45],
    coussins: C => [(x, z) => [part(rbox(2, .3, .9, .12), C[0], { p: [x, .16, z] }), ...[-.65, 0, .65].map((a, i) => part(rbox(.56, .5, .2, .1), C[(i + 1) % C.length], { p: [x + a, .55, z - .3], r: [-.25, 0, 0] }))], 1.05, .5],
    lunette: () => [(x, z) => [...shift(piedLunette(), x, 0, z), lunetteP(1.7, .2, TOITS4.cuivre, [x, 1.95, z], [-.5, .5, 0])].flat(2), .65, .65],
    rouages: () => [(x, z) => [part(rbox(2.2, .3, .5, .05), BETON, { p: [x, .15, z] }), ...[[-.5, 1.2, .8, LAITON], [.55, 1.75, .5, CUIVRE], [.5, .75, .42, ACIER]].flatMap(([a, y, r, c]) => [part(engrenage(r, .14, Math.round(r * 18)), c, { p: [x + a, y, z], k: 2 }), part(sph(.1, 10, 8), '#5a4a50', { p: [x + a, y, z + .12] })]), part(cyl(.05, .05, 1.3, 8), LAITON, { p: [x + 1, .95, z + .1], k: 2 }), part(sph(.17, 14, 10), LAITON, { p: [x + 1, .35, z + .1], k: 2 })], 1.25, .4],
    etabli: () => [(x, z) => [...MEUBLE.table(x, z, 2, 1.1, '#a5754f'), part(engrenage(.24, .08, 10), LAITON, { p: [x - .6, .98, z], r: [H1, 0, 0], k: 2 }), part(rbox(.5, .3, .4, .05), CUIVRE, { p: [x + .1, 1.06, z - .1], k: 2 }), part(rbox(.5, .08, .1, .02), ACIER, { p: [x + .6, .96, z + .2], r: [0, .6, 0], k: 2 })], 1.1, .65],
    skis: C => [(x, z) => [part(rbox(1.7, .14, .16, .04), M_BOIS, { p: [x, 1.5, z - .15] }), ...[-.6, -.4, 0, .2, .6].map((a, i) => part(rbox(.14, 2.1, .06, .03), C[i >> 1], { p: [x + a, 1.06, z], r: [-.08, 0, 0] })), part(tore(.28, .05, 20), '#c98a5c', { p: [x + .62, 1.9, z - .12] })], .95, .35],
    cartes: () => [(x, z) => [...MEUBLE.table(x, z, 2, 1.2), part(rbox(1.5, .03, .9, .01), '#f4e2b4', { p: [x, .93, z], r: [0, .08, 0] }), part(blob(.3, .2, 5, 2), '#7fc4a0', { p: [x - .3, .95, z], s: [1.2, .08, .8] }), part(blob(.2, .2, 7, 2), '#e8a870', { p: [x + .4, .95, z + .1], s: [1.2, .08, .8] }), part(tore(.14, .03, 18), LAITON, { p: [x + .7, 1, z - .35], r: [H1, 0, 0], k: 2 })], 1.1, .7],
    barre: () => [(x, z) => [part(cyl(.32, .4, .7, 18), M_BOIS, { p: [x, .35, z] }), part(tore(.55, .07, 28), M_BOIS, { p: [x, 1.3, z] }), ...[0, 1, 2, 3].map(i => part(cyl(.035, .035, 1.5, 8), LAITON, { p: [x, 1.3, z], r: [0, 0, i * Math.PI / 4], k: 2 })), part(sph(.12, 12, 10), LAITON, { p: [x, 1.3, z + .06], k: 2 })], .6, .4],
    colimacon: () => [(x, z) => [part(cyl(.14, .14, 3.4, 14), LAITON, { p: [x, 1.7, z], k: 2 }), ...Array.from({ length: 12 }, (_, i) => part(rbox(1, .1, .42, .03), i % 2 ? '#e8606c' : '#fffaf0', { p: [x + Math.cos(i * .5) * .55, .2 + i * .27, z + Math.sin(i * .5) * .55], r: [0, -i * .5, 0] }))], 1, 1],
    balance: () => [(x, z) => [...MEUBLE.table(x, z, 1.8, 1.1, '#a5754f'), part(cyl(.05, .1, .9, 12), LAITON, { p: [x, 1.35, z], k: 2 }), part(rbox(1.2, .06, .06, .02), LAITON, { p: [x, 1.75, z], r: [0, 0, .08], k: 2 }), ...[-1, 1].flatMap(s => [part(cyl(.012, .012, .45, 5), ACIER, { p: [x + s * .55, 1.53 + s * .04, z] }), part(cyl(.26, .14, .08, 18), LAITON, { p: [x + s * .55, 1.3 + s * .04, z], k: 2 })])], 1, .65],
    toiles: C => [(x, z) => C.flatMap((c, i) => [part(cyl(.15, .15, 1.7, 14), c, { p: [x, .16 + (i > 2 ? .27 : 0), z - .3 + (i % 3) * .31 + (i > 2 ? .15 : 0)], r: [0, 0, H1] })]), .95, .55],
    tableau: () => [(x, z) => [...[-1, 1].map(s => part(cyl(.05, .06, 2.1, 10), M_FONCE, { p: [x + s * .8, 1.05, z] })), part(rbox(1.9, 1.3, .1, .04), LAITON, { p: [x, 1.5, z], k: 2 }), part(rbox(1.7, 1.1, .1, .02), '#1f5a4a', { p: [x, 1.5, z + .03] }), ...[.35, .7, .5, .9].map((q, i) => part(rbox(.22, q, .04, .01), ['#ffd06a', '#e8606c', '#7ac0f0', '#8ddb62'][i], { p: [x - .54 + i * .36, 1 + q / 2, z + .1] }))], 1, .3]
  },
  plan: { g: [-3.25, -3], m: [0, -3], d: [3.25, -3], a: [-3.3, 1.2], b: [3.3, 1.3] },
  /* Traduit une pièce courte (places et meubles) dans la description attendue par foyer(), dans maisons.js */
  piece(P) {
    const L = [], col = [], tout = Object.entries(P.meubles).map(([k, q]) => { const [nom, arg] = Array.isArray(q) ? q : [q], [x, z] = this.plan[k], [f, w, d, dz = 0] = this.meubles[nom](arg); col.push([x - w, z + dz - d, x + w, z + dz + d]); return () => f(x, z); });
    const F = Object.assign({ pos: [.7, -1], face: -.3 }, P, { col, parts: M => [...M.fenetre(-1.65), ...M.fenetre(1.65), ...M.tapis(0, .8, ...P.tapis), ...tout.flatMap(f => f())] }); for (const [k, q] of Object.entries(P.meubles)) if (q === 'cheminee') F.feu = this.plan[k][0];
    const [x, z] = this.plan[P.voir[0]], w = P.voir[0] === 'm' || P.meubles[P.voir[0]] && (P.meubles[P.voir[0]][0] || P.meubles[P.voir[0]]) !== 'lit' ? z : z + 1; F.objet = [x, z < 0 ? w + .5 : w, 2.3, P.voir[1], () => { const t = P.voir[2](); return Array.isArray(t) ? t : [[null, t]]; }]; F.r = 2.2; return F;
  },
  ici: null,
  async entre(i) { const zone = 'chez' + i; Son.joue('ok'); this.quitte(); const F = this.piece(PORTES[i][4]), n = npcs.length; COL[zone] = { c: [], b: [] }; salles[zone] = foyer(F, zone); salles[zone].group.visible = false; scene.add(salles[zone].group); peuple(F, zone); this.ici = { zone, gens: npcs.slice(n) }; return warp(zone, SALLES[zone].x, 2.6); },
  /* Appelée par setZone : la pièce qu'on vient de quitter disparaît */
  quitte(z) { const q = this.ici; if (!q || q.zone === z) return; this.ici = null; scene.remove(salles[q.zone].group); libere(salles[q.zone].group, 1); delete salles[q.zone]; COL[q.zone] = { c: [], b: [] }; for (const n of q.gens) if (n.model) { scene.remove(n.model.root); libere(n.model.root); } npcs = npcs.filter(n => !q.gens.includes(n)); if (near && q.gens.includes(near)) near = null; }
};

/* ----- Les pièces, monde par monde ----- */
const EPICES = ['#e8a22f', '#c0483a', '#8a9a3a', '#7a4a2a'], PORTES = [
  // --- Croustillac-ville
  ['ext', -19.6, 0, 'Horloge', { mur: ['#8a4f42', '#e0b090'], sol: ['#a8785a', '#98694d'], tapis: ['#2f7a72', '#ffe2b0'], meubles: { g: 'rouages', d: 'rouages', m: 'etabli', a: 'caisses', b: 'plante' }, qui: 'eugene', pos: [.7, -1.2],
    dit: () => fete() ? ['L’horloge tourne à nouveau ! Un petit peu vite, même. C’est la joie.', 'Je la règle chaque matin, en écoutant l’heure du goûter.'] : ['Je suis l’horloger. L’horloge s’est arrêtée le jour du décret.', 'La pièce qui manque n’est pas ici. Je crois que la ville a juste besoin d’une pause.'],
    voir: ['g', 'Rouages', () => fete() ? 'Les roues tournent tranquillement. La petite fait deux tours pendant que la grande en fait un.' : 'Les roues sont arrêtées. La petite fait deux tours pendant que la grande en fait un. Enfin, quand elles tournent.'] }],
  ['ext', -35.7, 26.4, 'Gare', { mur: ['#c08a70', '#ffe8d0'], sol: ['#b98a62', '#a87850'], tapis: ['#d8405a', '#fff3dc'], meubles: { g: 'caisses', m: 'tableau', d: 'cheminee', a: ['coussins', ['#d8405a', '#ffd75e', '#5a92dd']], b: 'plante' },
    voir: ['m', 'Affiche', () => [[null, '« Billets : le voyage est gratuit. Le retour aussi. Signé : Adèle. »'], ['pip', 'Voilà des tarifs faciles à calculer.', 'happy']]] }],
  // --- Haute-Pente
  ['monts', -74.9, 6.8, 'Chalet', { mur: ['#5a7ab0', '#dce8fa'], sol: ['#b98a62', '#a87850'], tapis: ['#34508a', '#e8f0ff'], meubles: { g: 'cheminee', m: ['skis', ['#e8606c', '#ffd75e', '#5a92dd']], d: ['lit', '#7a9ad8'], a: 'gouter', b: 'plante' }, qui: 'blanche',
    dit: () => [G.m2 >= 11 ? 'La ligne de train est rouverte. Ma cousine arrive demain de Croustillac !' : 'Entre vite, il fait froid dehors.', 'Je skie depuis que je sais marcher. J’ai commencé par tomber, comme tout le monde.', 'Prends une brioche. Elles sont encore tièdes.'], voir: ['m', 'Skis', () => 'Trois paires de skis moins un ski. Il en manque un. Il a dû descendre tout seul.'] }],
  ['monts', -69.1, 6.2, 'Chalet', { mur: ['#8a5238', '#e8c8a0'], sol: ['#a8785a', '#98694d'], tapis: ['#c8405a', '#fff3dc'], meubles: { g: ['lit', '#d8606a'], m: 'biblio', d: 'cheminee', a: 'tonneaux', b: 'table' }, qui: 'gaston', pos: [.8, -1.3],
    dit: () => ['Je fabrique le fromage du village. Il doit reposer trois mois.', 'Moi aussi, j’aimerais bien reposer trois mois.'], voir: ['a', 'Tonneaux', () => 'Une étiquette : « Fromage. Ne pas ouvrir près des gens. » L’odeur passe quand même.'] }],
  ['monts', -61, 6.8, 'Chalet', { mur: ['#3f8a78', '#d8f0e4'], sol: ['#c98f62', '#b97f55'], tapis: ['#1f6a64', '#e0f4ec'], meubles: { g: 'cartes', m: ['skis', ['#58b0a0', '#fff6e4', '#e8a83a']], d: ['lit', '#58b0a0'], a: 'caisses', b: 'etabli' }, qui: 'perrine', face: .3,
    dit: () => ['Je suis guide. Je mesure les chemins avant d’y emmener les gens.', 'Pour savoir si un mur est bien droit, je prends une ficelle avec douze nœuds. Je fais un triangle 3, 4, 5.', 'Si ça tombe juste, l’angle est droit. Pythagore n’avait pas de meilleure ficelle.'], voir: ['g', 'Carte', () => 'Une carte de la vallée. Un chemin en pointillé porte la note : « raccourci, plus long que prévu ».'] }],
  ['monts', -55.3, 6.5, 'Chalet', { mur: ['#7a5a4a', '#f0dcc0'], sol: ['#b08a6a', '#a07a5c'], tapis: ['#34508a', '#ffe2b0'], meubles: { g: 'etabli', m: 'cheminee', d: 'biblio', a: 'metier', b: 'caisses' }, qui: 'leopold', pos: [1.2, -1.2],
    dit: () => ['Je répare les luges. La duchesse me donne beaucoup de travail.', 'Elle dit que ce sont les sapins qui ne regardent pas où elle va.'], voir: ['a', 'Métier à tisser', () => 'Une écharpe commencée. Elle fait déjà deux mètres. Quelqu’un a oublié de s’arrêter.'] }],
  ['monts', -48.4, 6.5, 'Chalet', { mur: ['#a84a5a', '#ffe0dc'], sol: ['#c98f62', '#b97f55'], tapis: ['#5a3f7a', '#f0e4ff'], meubles: { g: 'biblio', m: 'gouter', d: ['lit', '#a080c8'], a: 'plante', b: 'plante' }, qui: 'fleur', pos: [1.35, -1],
    dit: () => ['Bonjour, mes petits. Vous montez au col ? Couvrez-vous bien.', 'Mon mari et moi, on y montait chaque été. Lui comptait les pas, et moi les fleurs.', 'J’en trouvais toujours plus que lui.'], voir: ['g', 'Bibliothèque', () => 'Un herbier. Chaque fleur séchée a sa date, et un petit dessin à côté.'] }],
  ['monts', -44.2, 14.3, 'Manoir', { r: 1.1, dehors: [-41.6, 16.9], mur: ['#34508a', '#c8d8f4'], sol: ['#8a5a44', '#7a4c38'], tapis: ['#c8405a', '#ffd75e'], meubles: { g: 'cheminee', m: 'biblio', d: 'gouter', a: ['coussins', ['#c8405a', '#ffd75e', '#5a92dd']], b: ['skis', ['#ffd75e', '#c8405a', '#5a92dd']] }, qui: 'prosper',
    dit: () => ['Madame la duchesse est sur le perron. Elle surveille sa piste de luge.', 'Je suis le majordome. J’ouvre la porte, je sers le thé et je cire les luges.'], voir: ['b', 'Skis de course', () => 'Une médaille pend au mur : « Première place ». Dessous, en tout petit : « Une seule participante ».'] }],
  // --- Le port de l'Encre
  ['lettres', 43.6, 1, 'Entrepôt', { mur: ['#33508f', '#bcd0f4'], sol: ['#9a7a62', '#8a6a54'], tapis: ['#2a3a78', '#dfe8ff'], meubles: { g: 'futs', m: 'caisses', d: 'futs', a: 'tonneaux', b: 'etabli' }, qui: 'maelle', pos: [1.4, -1],
    dit: () => fini3() ? ['On charge trois bateaux par jour ! Tout le monde veut de l’encre, depuis que les mots sont revenus.', 'Fais attention à tes manches. L’encre, ça ne part jamais.'] : ['L’encre est là, mais les étiquettes sont toutes blanches. Je ne sais plus ce qui est bleu ou noir.', 'Alors je trempe le doigt. Regarde ma main : bleu, noir, bleu, violet.'],
    voir: ['g', 'Tonneaux d’encre', () => fini3() ? 'Cinq tonneaux de {x} litres et 12 litres en réserve. L’étiquette dit : « 5x + 12 ».' : 'Cinq tonneaux d’encre. L’étiquette est blanche.'] }],
  ['lettres', 60.4, 2.4, 'Capitainerie', { mur: ['#b8702a', '#ffe8c0'], sol: ['#a8785a', '#98694d'], tapis: ['#2a3a78', '#ffd75e'], meubles: { g: 'barre', m: 'cartes', d: 'biblio', a: 'tonneaux', b: 'lunette' }, qui: 'corentin', pos: [1.5, -1.1],
    dit: () => fini3() ? ['Les bateaux ont retrouvé leur nom. On a fêté ça avec une tournée de chocolat chaud.', 'Si un jour vous prenez la mer, venez me voir. Je connais toutes les îles, même les carrées.'] : ['Je suis le capitaine du port. Je note chaque bateau qui entre et chaque bateau qui sort.', 'Mais ils n’ont plus de nom sur la coque. Alors j’écris « le rouge », « le bleu », et « l’autre bleu ».'],
    voir: ['b', 'Longue-vue', () => [[null, 'On voit les bateaux en papier, puis beaucoup de mer. Tout au fond, une forme bizarre, avec des angles droits.'], ['fen', 'Une île carrée ? Je dois mal voir.', 'normal']]] }],
  ['lettres', 71, 27.1, 'Phare', { r: 1.5, dehors: [70.6, 26.6], mur: ['#c84a58', '#fff0ec'], sol: ['#b9a48c', '#a8937c'], tapis: ['#fffaf0', '#e8606c'], meubles: { g: ['lit', '#e8606c'], m: 'colimacon', d: 'tonneaux', a: 'table', b: 'plante' }, qui: 'tanguy', pos: [-1.3, -1], face: .3,
    dit: () => ['Je suis le gardien du phare. La nuit, j’allume. Le matin, j’éteins. Entre les deux, je lis.', 'Il y a quatre-vingts marches. Je les monte quatre fois par jour, et je ne compte plus.', 'Moi, si. Ça fait 320.'].slice(0, 2), voir: ['m', 'Escalier', () => [[null, 'Un escalier en colimaçon. Une pancarte dit : « 80 marches ».'], ['pip', '80 marches, quatre fois par jour. Ça fait 320.', 'normal'], ['mira', 'On reste en bas ?', 'happy']]] }],
  // --- Pente-Douce
  ['angles', -55.4, 19.3, 'Maison', { r: 1.3, mur: ['#5a2f7a', '#e4d0f8'], sol: ['#8a6a8a', '#7a5a7a'], tapis: ['#5a2f7a', '#f0b020'], meubles: { g: 'lunette', m: 'biblio', d: ['lit', '#a878d0'], a: 'table', b: 'plante' }, qui: 'lucie',
    dit: () => fini4() ? ['Les étoiles sont revenues ! Je me couche beaucoup trop tard.'] : ['Je dessine les étoiles, mais on ne les voit plus. En attendant, je dessine le plafond.', 'Tout penche, ici. Mes dessins aussi. C’est assez joli.'], voir: ['g', 'Lunette', () => fini4() ? 'Une étoile brille plus fort que les autres. À côté, une étiquette : « celle de maman ».' : 'On ne voit que des nuages. Et une mouche, sur la lentille.'] }],
  ['angles', -46, 19.3, 'Maison', { mur: ['#26327a', '#ccd8fa'], sol: ['#a8785a', '#98694d'], tapis: ['#26327a', '#fff0c8'], meubles: { g: ['lit', '#6a84dc'], m: 'cheminee', d: 'biblio', a: 'caisses', b: 'table' }, qui: 'gregoire', pos: [1.35, -1],
    dit: () => fini4() ? ['Ma maison est droite ! J’ai pu ranger les cales.', 'Le lit me paraît bizarre. J’avais pris l’habitude de dormir au pied.'] : ['J’ai mis des cales sous la table, sous le lit et sous l’armoire.', 'La soupe reste dans l’assiette, maintenant. C’était le plus important.'], voir: ['a', 'Caisses de cales', () => 'Des petits bouts de bois, rangés par angle : 2°, 5°, 7°. La boîte de 7° est vide.'] }],
  ['angles', -36.6, 19.3, 'Maison', { mur: ['#a5532f', '#ffdcc0'], sol: ['#c98f62', '#b97f55'], tapis: ['#1f6a72', '#ffe2b0'], meubles: { g: 'etabli', m: 'tableau', d: 'rouages', a: 'plante', b: 'gouter' }, qui: 'apolline', pos: [1.3, -1.1],
    dit: () => ['Je suis architecte. Pour un toit, je choisis d’abord l’angle. La hauteur vient toute seule.', fini4() ? 'Maintenant que le sol est droit, mes plans marchent enfin.' : 'Mais si le sol penche aussi, je ne garantis rien.'], voir: ['m', 'Plan de maison', () => 'Le plan d’un toit : la base mesure 4 mètres, et l’angle est noté en rouge. Dans un coin, une liste de courses.'] }],
  ['angles', -27.8, 19.3, 'Maison', { mur: ['#7a4a9a', '#f0e0fa'], sol: ['#b08a6a', '#a07a5c'], tapis: ['#a5532f', '#ffe2b0'], meubles: { g: 'caisses', m: 'biblio', d: ['lit', '#f0a068'], a: ['coussins', ['#a5532f', '#ffd75e', '#6fc8c0']], b: 'etabli' }, qui: 'emile',
    dit: () => fini4() ? ['Mes billes ne roulent plus toutes seules. C’était pratique, pourtant.'] : ['Ici, quand je pose une bille, elle part toute seule. Je n’ai jamais besoin de la lancer !', 'Par contre, je dois toujours aller la chercher.'], voir: ['b', 'Établi', () => 'Une rampe de billes, construite avec des règles d’écolier. Elle finit dans une chaussure.'] }],
  // --- Mille-Étals et le souk
  ['bazar', 48.2, 24.8, 'Maison', { mur: ['#2f8f8a', '#d0f0e8'], sol: ['#d8a878', '#c99868'], tapis: ['#c0483a', '#ffe0a0'], meubles: { g: 'metier', m: ['toiles', ['#c0483a', '#ffd06a', '#2f9a94', '#7a5ac0', '#e8705c']], d: ['lit', '#e8705c'], a: 'table', b: 'plante' }, qui: 'farida', pos: [1.4, -1],
    dit: () => ['Je tisse les tapis du bazar. Celui de la rue mesure deux cents mètres. C’est mon plus long.', fini5() ? 'Je les vends au bon prix, maintenant. Ça me change.' : 'On m’a dit que mes tapis étaient « en moyenne » gratuits. Je n’ai pas compris non plus.'], voir: ['g', 'Métier à tisser', () => 'Un motif qui se répète : rouge, jaune, vert. Rouge, jaune, vert. La septième bande sera rouge.'] }],
  ['bazar', 29, 20.9, 'Maison', { mur: ['#c0483a', '#ffe0cc'], sol: ['#c98f62', '#b97f55'], tapis: ['#2f8f8a', '#ffe0a0'], meubles: { g: ['etagere', EPICES], m: ['sacs', EPICES], d: ['etagere', ['#5fd0d0', '#ffd06a', '#e8705c']], a: 'balance', b: 'plante' }, qui: 'karim', pos: [1.5, -1.1],
    dit: () => ['Je prépare les mélanges d’épices. Deux parts de cumin, une part de piment.', 'Une fois, j’ai fait l’inverse. Toute la rue s’en souvient.'], voir: ['m', 'Sacs d’épices', () => [[null, 'Ça sent bon, puis ça pique, puis ça sent bon.'], ['mira', 'Atchoum.', 'surprise']]] }],
  ['bazar', 58, -25.9, 'Maison', { mur: ['#7a5ac0', '#e8dcfa'], sol: ['#b98a62', '#a87850'], tapis: ['#7a5ac0', '#ffe0a0'], meubles: { g: ['lit', '#ffb04a'], m: 'biblio', d: ['lit', '#b098e8'], a: ['coussins', ['#7a5ac0', '#ffd06a', '#2f9a94']], b: 'gouter' }, qui: 'noemie', pos: [.4, -1],
    dit: () => ['Je collectionne les cartes de footballeurs. J’en ai quarante !', 'Mon frère dit qu’il en a plus que moi. Il compte les doubles.'], voir: ['a', 'Collection', () => 'Quarante cartes bien alignées. Dix sont brillantes. Ça fait une carte sur quatre.'] }],
  ['bazar', 59.2, 24.8, 'Maison', { mur: ['#d98a1f', '#fff0c8'], sol: ['#a8785a', '#98694d'], tapis: ['#1f7f7c', '#ffe0a0'], meubles: { g: 'cheminee', m: 'tableau', d: 'biblio', a: 'table', b: 'caisses' }, qui: 'bachir', pos: [1.4, -1.2],
    dit: () => ['J’habite à côté de la gare. Je note le retard de chaque train.', 'Lundi, 4 minutes. Mardi, 0. Mercredi, 5. En moyenne, 3 minutes. C’est honorable.'], voir: ['m', 'Graphique', () => 'Les retards de la semaine, en bâtons. L’axe commence bien à zéro. C’est du travail sérieux.'] }],
  ['bazar', 20.2, 20.9, 'Maison', { mur: ['#d98a1f', '#ffe8c0'], sol: ['#d8a878', '#c99868'], tapis: ['#e09a2f', '#fff3dc'], meubles: { g: 'tonneaux', m: ['etagere', ['#c0483a', '#ffd06a', '#5fd0d0']], d: 'caisses', a: ['sacs', EPICES], b: 'plante' },
    voir: ['m', 'Étagère', () => 'Une réserve. Quinze pots, et un mot : « Pour Amina, ne pas toucher. » Il y a une trace de doigt dans le premier.'] }],
  ['bazar', -11.8, 20.9, 'Maison', { mur: ['#c0483a', '#ffdcc8'], sol: ['#b08a6a', '#a07a5c'], tapis: ['#c0483a', '#ffd06a'], meubles: { g: ['lit', '#ffd06a'], m: 'gouter', d: 'cheminee', a: 'caisses', b: 'plante' },
    voir: ['m', 'Goûter', () => [[null, 'Trois brioches et un mot : « Servez-vous, je suis au souk. Une seule par personne. »'], ['fen', 'Trois brioches, et nous sommes trois. Tout tombe juste.', 'happy']]] }],
  ['bazar', 11.4, 20.9, 'Maison', { mur: ['#7a5ac0', '#ecdffa'], sol: ['#c98f62', '#b97f55'], tapis: ['#5a3f94', '#ffe0a0'], meubles: { g: 'metier', m: 'etabli', d: ['toiles', ['#7a5ac0', '#ffd06a', '#e8705c', '#2f9a94']], a: 'plante', b: 'table' }, qui: 'salome', pos: [1.5, -1.2],
    dit: () => ['Je couds les auvents des étals. Rouge, vert, orange ou violet.', fini5() ? 'On me paie le prix affiché. J’avais oublié que ça existait.' : 'Hier, on m’a proposé « moins 50 %, puis encore moins 50 % ». J’ai cru que c’était gratuit. Pas du tout, il restait un quart.'], voir: ['d', 'Rouleaux de toile', () => 'Quatre rouleaux de toile. Une étiquette dit : « 12 mètres chacun. »'] }],
  ['bazar', -3, 20.9, 'Maison', { mur: ['#c0483a', '#ffe4d0'], sol: ['#a8785a', '#98694d'], tapis: ['#2f9a94', '#fff3dc'], meubles: { g: 'balance', m: 'biblio', d: ['lit', '#2f9a94'], a: 'caisses', b: 'plante' }, qui: 'victor',
    dit: () => ['Je suis comptable. Toute la journée, j’additionne.', 'Le soir, je fais des mots croisés. Ça me repose les chiffres.'], voir: ['g', 'Balance', () => 'Une vieille balance. À gauche, un kilo de plumes. À droite, un kilo de plomb. Elle est bien droite.'] }],
  ['bazar', -20, 20.9, 'Maison', { mur: ['#2f8f8a', '#d8f0e4'], sol: ['#d8a878', '#c99868'], tapis: ['#1f7f7c', '#ffe0a0'], meubles: { g: ['etagere', ['#5fd0d0', '#ffe2a0', '#2f8f8a']], m: 'etabli', d: ['etagere', ['#e8705c', '#ffd06a']], a: ['sacs', ['#a5754f', '#c49a72', '#8a5a3c']], b: 'plante' }, qui: 'amina', pos: [1.5, -1.2],
    dit: () => ['Je fais des poteries. Sur dix vases, j’en casse un. Il faut bien que ça arrive.', 'Je garde les morceaux pour les mosaïques. Rien ne se perd.'], voir: ['g', 'Vases', () => 'Quinze vases. L’un d’eux a été recollé. On voit bien la ligne, et c’est plus joli comme ça.'] }],
  // --- La Criée
  ['bazar', -36, 13.9, 'Maison', { mur: ['#2f7a9a', '#d4ecf4'], sol: ['#b9a48c', '#a8937c'], tapis: ['#2f7a9a', '#fff3dc'], meubles: { g: 'tonneaux', m: 'barre', d: ['lit', '#7ac0f0'], a: 'cartes', b: 'caisses' }, qui: 'gilles', pos: [1.35, -1],
    dit: () => ['Je pêche dans le canal. Hier, j’ai pris six poissons. Aujourd’hui, zéro.', 'En moyenne, trois par jour. Le chat du quartier préfère quand même hier.'], voir: ['a', 'Carte du canal', () => 'Une carte du canal. Trois croix rouges : « bon coin », « très bon coin », « coin de Marine, ne pas y aller ».'] }],
  ['bazar', -63.4, 13.9, 'Maison', { r: 1.4, mur: ['#7a5ac0', '#e4d8f8'], sol: ['#a8785a', '#98694d'], tapis: ['#d98a1f', '#fff3dc'], meubles: { g: 'cheminee', m: 'gouter', d: 'biblio', a: 'plante', b: ['coussins', ['#d98a1f', '#7a5ac0', '#2f9a94']] },
    voir: ['b', 'Coussins', () => [[null, 'Un chat dort sur le coussin du milieu. Il ouvre un œil, puis le referme.'], ['mira', 'Je veux la même vie.', 'happy']]] }],
  // --- La place de la Gazette
  ['bazar', -28.8, -25.4, 'Maison', { r: 1.4, mur: ['#7a5ac0', '#ece0fa'], sol: ['#c98f62', '#b97f55'], tapis: ['#c0483a', '#ffe0a0'], meubles: { g: 'biblio', m: 'table', d: 'biblio', a: 'caisses', b: 'plante' },
    voir: ['g', 'Vieux journaux', () => 'Des piles de Gazettes. Sur chaque une, quelqu’un a corrigé les graphiques au crayon rouge.'] }],
  ['bazar', -46.8, -25.4, 'Maison', { mur: ['#2f8f8a', '#d0f0ea'], sol: ['#b98a62', '#a87850'], tapis: ['#d98a1f', '#fff3dc'], meubles: { g: 'etabli', m: 'tableau', d: ['lit', '#ffd06a'], a: 'plante', b: 'table' }, qui: 'iris', pos: [1.35, -1.1],
    dit: () => ['Je dessine les graphiques de la Gazette. Avant, je les faisais honnêtement.', fini5() ? 'Et maintenant, c’est reparti ! Tous mes axes commencent à zéro.' : 'Moyenne et Médiane veulent des courbes qui montent. J’en ai fait une de travers, exprès. Personne n’a rien vu.'], voir: ['m', 'Brouillon de graphique', () => 'Quatre bâtons de couleur. En bas, une note au crayon : « Le lecteur regarde les bâtons. Il faut aussi regarder l’axe. »'] }],
  ['bazar', -59.4, -25.4, 'Maison', { mur: ['#c0483a', '#ffdccc'], sol: ['#a8785a', '#98694d'], tapis: ['#c0483a', '#fff3dc'], meubles: { g: ['lit', '#e8705c'], m: 'cheminee', d: ['toiles', ['#fffbe8', '#ffe9b8', '#fffbe8', '#ffe9b8']], a: 'table', b: 'caisses' },
    voir: ['d', 'Rouleaux de papier', () => 'Le papier de la Gazette. Un rouleau fait mille journaux. Ou une seule très longue bande dessinée.'] }],
  // --- Devant la Chambre des Notes
  ['bazar', -4.8, -25.9, 'Maison', { mur: ['#d98a1f', '#ffecc4'], sol: ['#d8a878', '#c99868'], tapis: ['#5a3f94', '#ffe0a0'], meubles: { g: 'cheminee', m: 'biblio', d: ['lit', '#b098e8'], a: ['coussins', ['#5a3f94', '#ffd06a', '#e8705c']], b: 'plante' },
    voir: ['m', 'Carnet', () => [[null, '« Ma note du jour : 12. Hier : 14. J’ai pourtant souri pareil. »'], ['fen', 'Ils notent même les sourires ?', 'triste']]] }],
  ['bazar', 25, -25.9, 'Maison', { mur: ['#2f8f8a', '#d8f4ec'], sol: ['#c98f62', '#b97f55'], tapis: ['#1f7f7c', '#ffe0a0'], meubles: { g: ['sacs', EPICES], m: ['etagere', EPICES], d: 'cheminee', a: 'gouter', b: 'tonneaux' },
    voir: ['a', 'Cuisine', () => 'Une recette pour 4 personnes, recopiée pour 6. Les quantités ont été multipliées par 1,5. Même le sel.'] }],
  ['bazar', 36, -25.9, 'Maison', { mur: ['#c0483a', '#ffe0d0'], sol: ['#b08a6a', '#a07a5c'], tapis: ['#e09a2f', '#fff3dc'], meubles: { g: 'caisses', m: ['toiles', ['#e09a2f', '#c0483a', '#fff3dc', '#2f9a94']], d: 'caisses', a: 'balance', b: 'plante' },
    voir: ['g', 'Caisses', () => 'Trois caisses de tasses. « Fragile » est écrit partout, sauf sur celle qui est cassée.'] }],
  ['bazar', 47, -25.9, 'Maison', { mur: ['#7a5ac0', '#eadefa'], sol: ['#a8785a', '#98694d'], tapis: ['#7a5ac0', '#ffd06a'], meubles: { g: 'biblio', m: 'lunette', d: ['lit', '#7a5ac0'], a: 'cartes', b: 'plante' },
    voir: ['a', 'Carnet de voyage', () => 'Un carnet ouvert : « J’ai visité 7 villes sur 10. » Dans la marge : « 70 %. Je garde les meilleures pour la fin. »'] }]
];

{
  const D = { ext: [0, 1], monts: [OZ, 2], lettres: [OL, 3], angles: [OA, 4], bazar: [OB, 5] };
  const salle = ([lieu, x, z, , P], i) => { const zone = 'chez' + i, [dz, monde] = D[lieu], [a, b] = P.dehors || [x, z + .5]; COL[zone] = { c: [], b: [] }; SALLES[zone] = { x: 1120, dx: 4.1, z0: -2.9, z1: 3.9, monde, dehors: lieu, sortie: () => [a, b + dz], fond: '#2e2036', zoom: .74 }; }; PORTES.forEach(salle); Chez.ajoute = (L, lieu, dz, n) => { D[lieu] = [dz, n]; L.forEach(q => { PORTES.push([lieu, ...q]); salle(PORTES[PORTES.length - 1], PORTES.length - 1); }); };
  Chez.portes = () => PORTES.forEach(([lieu, x, z, nom, P], i) => npcs.push({ x, z: z + D[lieu][0], zone: lieu, r: P.r || 1.5, h: 2.3, prompt: nom, dest: 'chez' + i, talk: () => Chez.entre(i) }));
}
