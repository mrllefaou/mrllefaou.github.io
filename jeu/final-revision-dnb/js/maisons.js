'use strict';
/* ---------- L'intérieur des maisons de la ville ----------
   Une pièce par maison, dans l'ordre de VILLE.maisons (ville.js). Pour en ajouter une : une ligne dans
   VILLE.maisons, une ligne dans FOYERS, et son nom de zone dans COL (world.js). */
const fete = () => G.q >= 6;

/* ----- Meubles, posés dans le repère de la pièce ----- */
const M_BOIS = ['#8a5238', '#c98a5c'], M_FONCE = '#6a4030';
const MEUBLE = {
  table: (x, z, w = 2, d = 1.1, c = '#b5703f') => [part(rbox(w, .14, d, .05), c, { p: [x, .84, z] }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => part(cyl(.07, .06, .8, 10), M_FONCE, { p: [x + a * (w / 2 - .15), .4, z + b * (d / 2 - .15)] }))],
  tabouret: (x, z, c = '#d98a4a') => [part(cyl(.3, .3, .12, 20), c, { p: [x, .5, z] }), part(cyl(.1, .2, .46, 12), M_FONCE, { p: [x, .23, z] })],
  lit: (x, z, c) => [part(rbox(1.5, .45, 2.3, .1), M_BOIS, { p: [x, .3, z] }), part(rbox(1.4, .3, 2.1, .12), '#fffaf0', { p: [x, .58, z] }), part(rbox(1.5, .3, 1.35, .13), c, { p: [x, .64, z + .4] }), part(rbox(1, .22, .5, .1), '#ffffff', { p: [x, .8, z - .72] }), part(rbox(1.6, 1.3, .16, .07), M_BOIS, { p: [x, .65, z - 1.16] })],
  biblio: (x, z, w = 1.6) => { const L = [part(rbox(w, 2.5, .5, .05), M_FONCE, { p: [x, 1.25, z] })], n = Math.floor((w - .25) / .17); for (let j = 0; j < 3; j++) { L.push(part(box(w - .16, .66, .06), '#3f2620', { p: [x, .5 + j * .76, z + .24] })); for (let i = 0; i < n; i++) if ((i * 5 + j * 3) % 7) L.push(part(rbox(.14, .42 + (i * 7 + j) % 4 * .05, .2, .02), ['#e8574f', '#2f8f8a', '#ffcf3f', '#5a78c9', '#8a63d0', '#fff3dc'][(i * 3 + j) % 6], { p: [x - w / 2 + .2 + i * .17, .42 + j * .76, z + .32] })); } return L; },
  cheminee: (x, z) => [part(rbox(2.1, 1.6, .8, .1), ['#8d83ab', '#c9c0dd'], { p: [x, .8, z] }), part(rbox(1.2, 1, .3, .06), '#2a1a24', { p: [x, .6, z + .34] }), part(rbox(2.4, .2, 1, .06), '#a5684a', { p: [x, 1.66, z] }), part(rbox(1.2, 1.9, .6, .08), ['#a79cc0', '#dcd6e8'], { p: [x, 2.6, z - .1] }), ...[-.2, .2].map(a => part(cyl(.1, .1, .8, 10), M_FONCE, { p: [x + a * .4, .22, z + .52 + a * .2], r: [0, a, Math.PI / 2] }))],
  fenetre: x => windowP(x, 2, -3.36, 1.05, 1.1, '#bfeaff'),
  tapis: (x, z, c, c2) => [part(cyl(1.55, 1.55, .04, 40), c, { p: [x, .02, z], s: [1.15, 1, .8] }), part(cyl(1.2, 1.2, .05, 40), c2, { p: [x, .03, z], s: [1.15, 1, .8] })],
  plante: (x, z) => [part(lathe([[.2, 0], [.3, .4], [.33, .45], [0, .42]], 16, false), '#d9703f', { p: [x, 0, z] }), part(blob(.42, .1, 3, 2), ['#3f9a55', '#9be06a'], { p: [x, .85, z] })],
  pelote: (x, y, z, c, r = .16) => [part(sph(r, 14, 10), c, { p: [x, y, z] }), part(tore(r * .98, .02, 18), '#ffffff', { p: [x, y, z], r: [.9, .5, 0] })],
  brioche: (x, y, z) => [part(sph(.16, 14, 10), ['#d98a3c', '#ffd27a'], { p: [x, y, z], s: [1.15, .8, 1] }), part(sph(.08, 10, 8), ['#d98a3c', '#ffd27a'], { p: [x, y + .14, z] })]
};

/* ----- Les cinq foyers : murs, sol, lumière, mobilier, collisions, habitant, objet à regarder ----- */
const FOYERS = [
  { mur: ['#d98a6a', '#ffd9b8'], sol: ['#c98f62', '#b97f55'], feu: -2.5, qui: 'firmin', pos: [.1, -1.1], face: -.9,
    parts: M => [...M.cheminee(-2.5, -3), ...M.fenetre(.6), ...M.tapis(-.6, .4, '#c04a3a', '#ffcf8a'), ...M.lit(3.4, -2, '#5a92dd'), ...M.tabouret(-1.1, -.5), ...M.table(-3.1, 1.6, 1.5, 1.1), part(cyl(.13, .1, .2, 14), '#fff', { p: [-3.3, 1.01, 1.6] }), ...M.plante(1.9, -3)],
    col: [[-3.6, -3.4, -1.4, -2.3], [2.6, -3.3, 4.3, -.8], [-3.9, 1, -2.3, 2.2]],
    dit: () => fete() ? ['La télé est revenue. J’ai regardé dix minutes, puis j’ai rallumé la cheminée.', 'Franchement, il y a plus de suspense dans la cheminée.'] : ['Chut, c’est la finale ! La bûche de gauche mène d’une étincelle.', 'Depuis qu’ils ont pris les écrans, je regarde le feu. Hier soir, il y a eu prolongations.', ...(G.q >= 2 ? [] : ['Si tu croises Noé, dis-lui de rentrer avec la brique. Elle manque au mur.'])],
    objet: [-2.5, -2.2, 2.3, 'Cheminée', () => [[null, 'Le feu crépite. Sur le rebord, une télécommande attend, bien rangée à côté d’une bougie.'], ['pip', 'Je vais essayer de changer de chaîne… Non. Toujours du feu.', 'normal']]] },
  { mur: ['#5fa8a0', '#d4f2ea'], sol: ['#d8a878', '#c99868'], qui: 'pelote', pos: [.6, -1.1], face: -.2,
    parts: M => [...M.fenetre(-1.6), ...M.fenetre(1.9), ...M.tapis(.2, .4, '#ff9fb8', '#fff0f4'), ...M.biblio(-3.7, -3.1, 1.6), ...M.table(3.3, -.6, 1.4, 1.8), ...M.pelote(3, 1.07, -1, '#e8574f'), ...M.pelote(3.45, 1.07, -.7, '#ffcf3f'), ...M.pelote(3.1, 1.07, -.2, '#5a92dd'), ...M.pelote(-1.4, .22, 1.3, '#8a63d0', .22), ...M.pelote(-2, .2, .9, '#ff7a8e', .2), part(rbox(.9, .06, .7, .02), '#8a63d0', { p: [3.4, .95, .02] }), ...M.tabouret(1.5, -1.8, '#ff9fb8'), ...M.plante(-2.3, -3), part(rbox(.7, .9, .08, .05), '#e8574f', { p: [.15, 2, -3.32] }), part(rbox(1.15, .28, .08, .05), '#e8574f', { p: [.15, 2.3, -3.32] })],
    col: [[-4.5, -3.4, -2.8, -2.7], [2.6, -1.5, 4, .3]],
    dit: () => fete() ? ['Le royaume a repris ses pauses, mon petit. Je vais pouvoir tricoter au soleil.', 'Si tu pars pour les Monts Triangles, prends un gilet. Il fait froid, là-haut.'] : ['Entre, entre ! Tu es un ami de Zébulon ? C’est mon neveu. Il vend mes gilets.', porteurs('gilet').length ? 'Mais tu en portes un ! Il te va très bien.' : 'Un bon gilet, ça protège des courants d’air et des Gélous. Demande-lui de te les montrer.', 'Pour x gilets, il me faut 3x + 2 pelotes. Les deux en plus, c’est pour le col.'],
    objet: [3.3, -.6, 1.7, 'Pelotes', () => [[null, 'Des pelotes de laine, et une étiquette : « 1 gilet : 5 pelotes. 2 gilets : 8 pelotes. 3 gilets : 11 pelotes. »'], ['pip', 'Trois de plus à chaque gilet. C’est une fonction qui tient chaud.', 'happy']]] },
  { mur: ['#8a6ac0', '#e8dcfa'], sol: ['#a8785a', '#98694d'], qui: 'octave', pos: [-1.2, -1.2], face: .4,
    parts: M => [...M.fenetre(-3.2), ...M.fenetre(1.2), ...M.tapis(0, .7, '#5a3f9a', '#ffd75e'), part(rbox(2.3, 1.5, .8, .08), ['#3a2a5a', '#5a4488'], { p: [-1.4, .75, -3] }), part(rbox(2.1, .1, .5, .03), '#3a2a5a', { p: [-1.4, .92, -2.45] }), part(rbox(1.95, .06, .34, .02), '#fffaf0', { p: [-1.4, .99, -2.4] }), ...[0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map(i => part(rbox(.07, .06, .2, .01), '#2a1c3a', { p: [-2.25 + i * .14, 1.04, -2.47] })), part(rbox(.7, .5, .04, .01), '#fffbe8', { p: [-1.4, 1.75, -2.75], r: [-.2, 0, 0] }), ...M.lit(3.4, -2, '#8a63d0'), ...M.biblio(-3.9, -3.1, 1.2), ...M.table(3.2, 1.7, 1.4, 1), part(cyl(.05, .05, .3, 10), '#fffbe8', { p: [3, 1.05, 1.7] }), part(sph(.06, 8, 6), '#ffb02e', { p: [3, 1.25, 1.7], s: [.8, 1.4, .8] })],
    col: [[-4.5, -3.4, -.2, -2.2], [2.6, -3.3, 4.3, -.8], [2.5, 1.2, 3.9, 2.2]],
    dit: () => fete() ? ['On peut refaire du bruit ! J’ai rejoué du piano toute la matinée.', 'Dimanche, je donne un petit concert sur la place. Tu viendras ?'] : ['La musique est interdite pendant la Grande Révision. Alors je m’entraîne sans appuyer sur les touches.', 'Ça me manque beaucoup. J’espère que ça ne va pas durer.', 'Tu joues d’un instrument, toi ? C’est jamais trop tard pour commencer.'],
    objet: [-2.6, -2, 1.9, 'Piano', async () => { if (fete()) { for (const s of ['juste', 'soin']) { Son.joue(s); await wait(.5); } return [['pip', 'J’ai appuyé sur deux touches. Je suis presque musicien.', 'happy']]; } return [[null, 'Un cadenas ferme le couvercle, avec un mot : « Loisir. À rouvrir après le brevet. Le Comité. »'], ['pip', 'Ils ont même confisqué les notes. Enfin, celles-là.', 'normal']]; }] },
  { mur: ['#d9a860', '#fff0c8'], sol: ['#e9dcc4', '#d6c4a6'], feu: 2.6, qui: 'anatole', r: 2.7, pos: [-1, -1.5], face: .2,
    parts: M => [...M.fenetre(-3.2), ...M.cheminee(2.6, -3), part(rbox(3.2, 1, .9, .08), M_BOIS, { p: [-1.6, .5, -.3] }), part(rbox(3.4, .12, 1.05, .04), '#fff6e4', { p: [-1.6, 1.04, -.3] }), ...[0, 1, 2, 3].map(i => part(rbox(.42, .04, .56, .01), i % 2 ? '#fffbe8' : '#f0f4ff', { p: [-2.8 + i * .5, 1.13, -.25], r: [0, i * .3 - .4, 0] })), part(rbox(2.4, .1, .5, .03), '#a5684a', { p: [-.9, 1.7, -3.2] }), part(rbox(2.4, .1, .5, .03), '#a5684a', { p: [-.9, 2.5, -3.2] }), ...[0, 1, 2, 3, 4].flatMap(i => M.brioche(-1.8 + i * .45, 1.88, -3.15)), ...[0, 1, 2, 3].map(i => part(capsule(.1, .45), ['#e0a050', '#c97f35'], { p: [-1.7 + i * .5, 2.64, -3.15], r: [0, 0, Math.PI / 2] })), ...M.table(3.4, 1.4, 1.3, 1.3), ...M.brioche(3.4, 1.05, 1.4), ...[-1, 0, 1].map(i => part(blob(.4, .08, 4 + i, 2), ['#d6c4a0', '#fff6e0'], { p: [-4 + (i + 1) * .25, .35, 1.6 + i * .7], s: [1, 1.15, 1] }))],
    col: [[-3.4, -.8, .2, .2], [1.5, -3.4, 3.7, -2.3], [2.7, .7, 4.1, 2.1], [-4.6, .6, -3.1, 2.7]],
    dit: () => fete() ? ['Le goûter est légal ! On a fait trois fournées ce matin, et tout est déjà parti.', 'Les professeurs du dessous passent nous acheter des croissants. Ils sont très polis.'] : ['Bienvenue à la boulangerie ! Désolé, on n’a plus le droit de vendre grand-chose en ce moment.', G.quetes.brioche ? 'Mamie m’a dit pour la recette. Tu nous as bien aidés, merci !' : 'Mamie Clafoutis est dehors, près de la place. Elle cherche quelqu’un de fort en proportions.', 'Dis, tu entends, sous le plancher ? Des voix, et une machine qui fait « pchhht ». Ça sent le café. Je n’ose pas descendre.'],
    objet: [2.6, -2.2, 2.3, 'Four', () => fete() ? [[null, 'Le four ronronne. Une fournée de pains au chocolat dore tranquillement.']] : [[null, 'Le four est tiède. Une pile de fiches cache très mal un plateau de chouquettes.'], ['pip', 'Je n’ai rien vu. Mais ça sent très bon, ce que je n’ai pas vu.', 'happy']]] },
  { mur: ['#c99a3a', '#ffe9b0'], sol: ['#b08a6a', '#a07a5c'], qui: 'suie', pos: [.7, -.9], face: -.3,
    parts: M => [...M.fenetre(-2.9), ...M.tapis(.4, .5, '#e09a2c', '#fff0c8'), ...M.lit(3.4, -2, '#ffb84a'), ...M.table(-3, -.9, 1.9, 1.2), part(engrenage(.26, .1, 10), LAITON, { p: [-3.4, .98, -.8], r: [Math.PI / 2, 0, 0], k: 2 }), part(engrenage(.18, .1, 9), CUIVRE, { p: [-2.95, .98, -1.1], r: [Math.PI / 2, 0, 0], k: 2 }), part(rbox(.5, .1, .1, .03), '#6a6a80', { p: [-2.5, .97, -.7], r: [0, .5, 0], k: 2 }), part(rbox(1.9, 1.5, .8, .04), ['#a87848', '#d0a068'], { p: [.2, 1.25, -3] }), part(rbox(1.4, 1, .1, .03), '#2a2438', { p: [.05, 1.3, -2.58] }), ...[-.1, .2].map(y => part(cyl(.09, .09, .1, 14), '#e8574f', { p: [.95, 1.4 + y, -2.57], r: [Math.PI / 2, 0, 0] })), part(rbox(1.5, .5, .8, .05), M_BOIS, { p: [.2, .25, -3] }), ...[-1, 1].map(s => part(cyl(.025, .025, .8, 6), '#8a8aa0', { p: [.2 + s * .22, 2.35, -3], r: [0, 0, -s * .5] })), ...M.tabouret(-1.4, -.3, '#5a92dd'), part(rbox(.8, .6, .6, .03), '#c99058', { p: [-3.8, .3, 1.8], r: [0, .3, 0] }), part(rbox(.55, .45, .5, .03), '#d8a570', { p: [-3.1, .23, 2.2], r: [0, -.4, 0] })],
    col: [[-4, -1.6, -2, -.2], [2.6, -3.3, 4.3, -.8], [-.9, -3.4, 1.3, -2.4], [-4.3, 1.3, -2.8, 2.6]],
    dit: () => fete() ? ['Papa a rallumé la forge ! Il est de bien meilleure humeur.', 'J’ai gardé ma télé en carton. On fait des spectacles avec les voisins.'] : ['Je suis Zoé, la fille de Gaspard. Ils ont pris les écrans, alors j’ai fabriqué une télé en carton.', 'Je passe la tête dedans et je présente la météo. Demain, il fera beau.', 'Papa trouve que je me débrouille bien.'],
    objet: [.2, -2.3, 2.3, 'Télé en carton', () => [[null, 'Un grand carton troué, deux boutons peints en rouge. Une affiche annonce : « Bientôt la saison 2, si je retrouve du carton. »'], ['pip', 'L’image est très nette. Il n’y a rien, mais c’est très net.', 'normal']]] }
];

function buildMaisons() {
  return Object.fromEntries(FOYERS.map((F, i) => {
    const zone = 'maison' + i, s = new THREE.Group(), X = SALLES[zone].x; let anime; s.position.x = X;
    const ft = canvasTex(512, 512, x => { for (let j = 0; j < 8; j++) for (let k = -1; k < 4; k++) { x.fillStyle = F.sol[(k + j + 4) % 2]; x.fillRect(k * 128 + (j % 2) * 64, j * 64, 128, 64); x.strokeStyle = 'rgba(70,30,20,.28)'; x.lineWidth = 3; x.strokeRect(k * 128 + (j % 2) * 64, j * 64, 128, 64); } });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 7.9), new THREE.MeshToonMaterial({ map: ft, gradientMap })); f.rotation.x = -Math.PI / 2; f.position.z = .45; f.receiveShadow = true; s.add(f);
    const L = [part(box(9.8, 3.4, .3), F.mur, { p: [0, 1.7, -3.6] }), ...[-1, 1].flatMap(k => [part(box(.3, 3.4, 8), F.mur, { p: [k * 4.8, 1.7, .4] }), part(rbox(.42, .22, 8.1, .05), '#fff6e4', { p: [k * 4.8, 3.45, .4] }), part(rbox(.12, .3, 7.8, .03), M_FONCE, { p: [k * 4.62, .15, .4] })]), part(rbox(9.9, .22, .42, .05), '#fff6e4', { p: [0, 3.45, -3.6] }), part(rbox(9.3, .3, .12, .03), M_FONCE, { p: [0, .15, -3.42] })];
    // Seuil et paillasson : on ressort par là
    L.push(part(rbox(2.1, .06, 1, .02), '#c02f52', { p: [0, .03, 3.75] }), part(rbox(1.8, .07, .75, .02), '#e8586e', { p: [0, .035, 3.75] }), ...F.parts(MEUBLE)); s.add(mesh(L, { cast: true }));
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(.55, .55), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(64, 64, c => { c.strokeStyle = '#fff6dc'; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(32, 10); c.lineTo(32, 52); c.moveTo(14, 35); c.lineTo(32, 53); c.lineTo(50, 35); c.stroke(); }) })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .085, 3.75); s.add(fl);
    F.col.forEach(([a, b, c, d]) => rect(X + a, b, X + c, d, zone));
    const l = glow('#ffcf6a', 5, .22); l.position.set(0, 3.2, -1); s.add(l);
    if (F.feu !== undefined) { const h = glow('#ff8a2e', 1.8, .9); h.position.set(F.feu, .6, -2.35); s.add(h); anime = dt => { h.scale.setScalar(1.7 + Math.sin(TIME.value * 9) * .18); if (Math.random() < dt * 9) fx.add({ x: X + F.feu + rand(-.35, .35), y: .4, z: -2.4, vy: 1.1, life: .6, s: .2, c: new THREE.Color(pick(['#ffb04a', '#ff7a2e', '#ffe066'])) }); }; }
    return [zone, { group: s, anime }];
  }));
}
function addMaisons() {
  const acteurs = n => ({ [n.kind]: n.model, pip: player });
  FOYERS.forEach((F, i) => {
    const zone = 'maison' + i, X = SALLES[zone].x, n = npc(F.qui, F.qui, X + F.pos[0], F.pos[1], { zone, face: F.face, r: F.r || 2 });
    n.talk = () => lines(n, F.dit())();
    const [ox, oz, h, prompt, f] = F.objet; npcs.push({ x: X + ox, z: oz, zone, r: 1.7, h, prompt, talk: async () => talk(await f(), acteurs(n)) });
  });
}
