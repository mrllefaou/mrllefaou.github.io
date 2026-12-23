'use strict';
/* ---------- Règles du jeu : héros, sorts, objets, monstres ---------- */
const HEROES = {
  pip: { job: 'Épéiste', hp: 64, mp: 10, atk: 13, mag: 5, def: 7, spd: 9, g: { hp: 11, mp: 2, atk: 2.5, mag: 1, def: 1.5, spd: .5 }, learn: { 1: 'taillade', 3: 'tourbillon', 11: 'estoc' }, weapon: 'sword', arme: 'Épée de Pip' },
  fen: { job: 'Mage blanc', hp: 48, mp: 28, atk: 7, mag: 12, def: 5, spd: 10, g: { hp: 8, mp: 5, atk: 1.2, mag: 2.6, def: 1.2, spd: .5 }, learn: { 1: 'soin', 2: 'lumiere', 3: 'soinplus', 4: 'rappel', 10: 'aurore' }, weapon: 'staff', arme: 'Canne de Fenouil' },
  mira: { job: 'Mage noire', hp: 42, mp: 30, atk: 6, mag: 14, def: 4, spd: 8, g: { hp: 7, mp: 5, atk: 1, mag: 3, def: 1, spd: .5 }, learn: { 1: 'flamme', 2: 'eclair', 3: 'glacon', 5: 'meteorette', 10: 'blizzard' }, weapon: 'rod', arme: 'Baguette de Mirabelle' }
};
const SKILLS = {
  garde: { n: 'Garde d’équerre', mp: 6, t: 'soi', garde: 1, prof: 'theo', d: 'Pip prend les coups à la place de ses amis, et en renvoie une partie, jusqu’à son prochain tour.' }, theo: { n: 'Appeler Théo Rhème', mp: 10, t: 'ennemis', p: 2.7, el: 'equerre', invoc: 1, prof: 'theo', d: 'Théo pose une équerre géante sur tous les ennemis. Une seule invocation par combat.' },
  estoc: { n: 'Estoc', mp: 9, t: 'ennemi', p: 2.5, phys: 1, d: 'Pip met tout son poids derrière la pointe.' }, aurore: { n: 'Aurore', mp: 12, t: 'ennemis', p: 1.15, el: 'lumiere', d: 'Une pluie de lumière sur tous les ennemis.' }, blizzard: { n: 'Blizzard', mp: 13, t: 'ennemis', p: 1.3, el: 'glace', d: 'Une tempête de neige. Prévoir une écharpe.' },
  image: { n: 'Coup d’image', mp: 6, t: 'ennemi', p: 1.15, phys: 1, echo: .7, prof: 'ada', d: 'Pip frappe, puis son image répète le coup, en moins fort.' }, ada: { n: 'Appeler Ada Courbe', mp: 8, t: 'ennemis', p: 2.3, el: 'courbe', invoc: 1, prof: 'ada', d: 'Ada trace une courbe qui balaie tous les ennemis. Une fois par combat.' },
  taillade: { n: 'Taillade', mp: 4, t: 'ennemi', p: 1.75, phys: 1, d: 'Un gros coup d’épée bien senti.' }, tourbillon: { n: 'Tourbillon', mp: 6, t: 'ennemis', p: 1, phys: 1, d: 'Frappe tous les ennemis.' },
  flamme: { n: 'Flamme', mp: 4, t: 'ennemi', p: 1.3, el: 'feu', d: 'Magie de feu. Fait fondre les gélous.' }, glacon: { n: 'Glaçon', mp: 5, t: 'ennemi', p: 1.45, el: 'glace', d: 'Magie de glace. Les Groins détestent.' }, eclair: { n: 'Éclair', mp: 5, t: 'ennemi', p: 1.4, el: 'foudre', d: 'Magie de foudre. Parfait contre ce qui vole.' }, meteorette: { n: 'Météorette', mp: 12, t: 'ennemis', p: 1.35, el: 'feu', d: 'Une toute petite météorite. Mais quand même.' },
  soin: { n: 'Soin', mp: 4, t: 'allie', heal: 1.7, d: 'Rend des PV à un allié.' }, soinplus: { n: 'Soin général', mp: 9, t: 'allies', heal: 1.15, d: 'Rend des PV à toute l’équipe.' }, lumiere: { n: 'Lumière', mp: 5, t: 'ennemi', p: 1.35, el: 'lumiere', d: 'Magie sacrée. Éblouit ce qui aime trop son reflet.' }, rappel: { n: 'Rappel', mp: 10, t: 'ko', revive: .5, d: 'Relève un allié K.O.' }
};
const ITEMS = {
  potion: { n: 'Potion', t: 'allie', hp: 60, price: 20, d: 'Rend 60 PV.' }, ether: { n: 'Éther', t: 'allie', mp: 25, price: 45, d: 'Rend 25 PM.' }, plume: { n: 'Plume de poulet', t: 'ko', revive: .5, price: 50, d: 'Relève un allié K.O. Ça chatouille.' }, brioche: { n: 'Brioche tiède', t: 'allies', hp: 80, price: 0, d: 'Rend 80 PV à toute l’équipe.' }
};
/* Équipement. slot : arme, armure ou accessoire · who : qui peut le porter · b : bonus · principal : statistique mise en avant en boutique
   model : arme dessinée dans weaponParts (models.js) · look : ce que l'armure change dans la fiche CAST du héros */
const TOUS = ['pip', 'fen', 'mira'];
const GEAR = {
  piolet: { n: 'Piolet de guide', slot: 'arme', who: ['pip'], b: { atk: 14 }, principal: 'atk', price: 380, monde: 2, model: 'piolet', d: 'Fait pour la glace. Marche aussi sur les Groins.' },
  epeequerre: { n: 'Épée-équerre', slot: 'arme', who: ['pip'], b: { atk: 17, def: 1 }, principal: 'atk', monde: 2, model: 'epeequerre', d: 'Forgée par Gaspard. Quatre-vingt-dix degrés pile, vérifiés trois fois.' },
  cor: { n: 'Cor des alpages', slot: 'arme', who: ['fen'], b: { mag: 11, def: 1 }, principal: 'mag', price: 360, monde: 2, model: 'cor', d: 'Un souffle, et toute la vallée se sent mieux. Les vaches aussi.' },
  givre: { n: 'Sceptre de givre', slot: 'arme', who: ['mira'], b: { mag: 13 }, principal: 'mag', price: 390, monde: 2, model: 'givre', d: 'Un flocon qui refuse de fondre. Mirabelle l’admire beaucoup.' },
  anorak: { n: 'Anorak doublé', slot: 'armure', who: TOUS, b: { def: 9 }, principal: 'def', price: 230, monde: 2, d: 'Doublé en laine, triplé en largeur. On roule plus vite qu’on ne tombe.', look: { pip: { tenue: 'aviateur', cuir: '#c8405a', sleeve: '#c8405a' }, fen: { tenue: 'aviateur', cuir: '#2f7a6a', sleeve: '#2f7a6a' }, mira: { tenue: 'aviateur', cuir: '#5a3f9a', sleeve: '#5a3f9a' } } },
  glacier: { n: 'Plastron de glacier', slot: 'armure', who: ['pip'], b: { def: 12, spd: -1 }, principal: 'def', price: 340, monde: 2, d: 'Du métal bleu, froid même en été.', look: { pip: { tenue: 'chaudiere', plaque: '#9fd0f0', unePaule: 0, pauldron: '#9fd0f0', sleeve: '#34508a' } } },
  hiver: { n: 'Manteau de neige', slot: 'armure', who: ['fen', 'mira'], b: { def: 9, mag: 3 }, principal: 'def', price: 330, monde: 2, d: 'Blanc, long et chaud. Se cacher dans la neige devient très facile.', look: { fen: { tenue: 'redingote', manteau: '#e8f2ff', sleeve: '#e8f2ff', gilet: '#5a92dd', noeud: '#ffd75e' }, mira: { tenue: 'redingote', manteau: '#dfe4ff', sleeve: '#dfe4ff', gilet: '#7a55cf', noeud: '#7ff0ff' } } },
  luge: { n: 'Luge de poche', slot: 'accessoire', who: TOUS, b: { spd: 3 }, principal: 'spd', monde: 2, d: 'Offerte par la duchesse. Se porte dans le dos.' },
  echarpe: { n: 'Écharpe de laine', slot: 'accessoire', who: TOUS, b: { def: 4 }, principal: 'def', monde: 2, d: 'Tricotée par Églantine, validée par ses moutons.' },
  boussole: { n: 'Boussole d’équerre', slot: 'accessoire', who: TOUS, b: { atk: 4, mag: 4 }, principal: 'atk', monde: 2, d: 'Elle n’indique que quatre directions, mais elle en est très sûre.' },
  edelweiss: { n: 'Edelweiss en laiton', slot: 'accessoire', who: ['fen', 'mira'], b: { mag: 6 }, principal: 'mag', monde: 2, d: 'Une fleur mécanique qui s’ouvre quand on réfléchit fort.' },
  acier: { n: 'Épée d’azur', slot: 'arme', who: ['pip'], b: { atk: 6 }, principal: 'atk', price: 110, model: 'steel', d: 'Large, légère, bien aiguisée.' },
  piston: { n: 'Épée à piston', slot: 'arme', who: ['pip'], b: { atk: 10, spd: -2 }, principal: 'atk', price: 230, model: 'piston', d: 'Un piston pousse la lame. Elle cogne fort, mais elle est lourde.' },
  crosse: { n: 'Crosse à engrenages', slot: 'arme', who: ['fen'], b: { mag: 4 }, principal: 'mag', price: 100, model: 'crosse', d: 'Les engrenages ne servent à rien, mais ils sont très motivés.' },
  lanterne: { n: 'Lanterne d’aéronaute', slot: 'arme', who: ['fen'], b: { mag: 7, def: 1 }, principal: 'mag', price: 210, model: 'lanterne', d: 'Une flamme verte qui ne s’éteint jamais. Personne ne sait pourquoi.' },
  baton: { n: 'Bâton braisé', slot: 'arme', who: ['mira'], b: { mag: 5 }, principal: 'mag', price: 110, model: 'braise', d: 'Encore tiède. Ne pas poser sur une nappe.' },
  chaudiere: { n: 'Sceptre à chaudière', slot: 'arme', who: ['mira'], b: { mag: 9, spd: -1 }, principal: 'mag', price: 230, model: 'chaudiere', d: 'Une vraie petite chaudière au bout d’un bâton. Il faut la porter.' },
  gilet: { n: 'Gilet tricoté', slot: 'armure', who: TOUS, b: { def: 3 }, principal: 'def', price: 35, d: 'Tricoté par la tante de Zébulon. Ça gratte, mais ça protège.', look: { pip: { tenue: 'tricot', laine: ['#e4574f', '#fff3dc'] }, fen: { tenue: 'tricot', laine: ['#3f9a7a', '#fff3dc'] }, mira: { tenue: 'tricot', laine: ['#ff9a3c', '#fff3dc'] } } },
  plastron: { n: 'Plastron de cuivre', slot: 'armure', who: ['pip'], b: { def: 7, spd: -1 }, principal: 'def', price: 130, d: 'Un ancien couvercle de chaudière, avec un hublot.', look: { pip: { tenue: 'chaudiere', unePaule: 0, sleeve: '#8a5236', cuff: '#e8b84a' } } },
  manteau: { n: 'Manteau d’alchimiste', slot: 'armure', who: ['fen', 'mira'], b: { def: 5, mag: 1 }, principal: 'def', price: 120, d: 'Imperméable, ignifugé, et plein de poches secrètes.', look: { fen: { tenue: 'redingote', manteau: '#2f7a6a', sleeve: '#2f7a6a', gilet: '#fffaf0', noeud: '#ff7a62' }, mira: { tenue: 'redingote', manteau: '#8a2f55', sleeve: '#8a2f55', gilet: '#ffd9a0', noeud: '#7ff0ff' } } },
  anneau: { n: 'Anneau de menthe', slot: 'accessoire', who: ['fen'], b: { mag: 5 }, principal: 'mag', price: 90, d: 'Il sent bon et il éclaircit les idées.' },
  bottes: { n: 'Bottes à ressort', slot: 'accessoire', who: TOUS, b: { spd: 2 }, principal: 'spd', d: 'Forgées par Gaspard avec une mesure juste.' }
};
const FOES = {
  chamois: { n: 'Chamois-compas', hp: 145, atk: 23, mag: 8, def: 10, spd: 14, xp: 58, gold: 30, weak: 'feu', sk: 'cercle', drop: 'potion' }, equerrier: { n: 'Équerrier', mat: 'corne', hp: 205, atk: 29, mag: 8, def: 15, spd: 10, xp: 75, gold: 38, weak: 'foudre', sk: 'pique', drop: 'potion' },
  picpointe: { n: 'Pic-pointe', hp: 120, atk: 22, mag: 18, def: 7, spd: 17, xp: 55, gold: 28, weak: 'foudre', sk: 'pique', drop: 'ether' }, groinalpin: { n: 'Groin alpin', hp: 240, atk: 31, mag: 6, def: 14, spd: 11, xp: 88, gold: 46, weak: 'feu', sk: '', drop: 'potion' },
  hypo: { n: 'Hypo le Yéti', hp: 900, atk: 33, mag: 18, def: 13, spd: 12, xp: 420, gold: 260, weak: 'feu', boss: 1 }, hypotenie: { n: 'Hypoténie d’Angledroit', hp: 1300, atk: 34, mag: 23, def: 16, spd: 15, xp: 900, gold: 700, weak: 'foudre', boss: 2 },
  gelou: { n: 'Gélou à piston', mat: 'ressort', hp: 30, atk: 8, mag: 4, def: 3, spd: 6, xp: 9, gold: 9, weak: 'feu' }, geloub: { n: 'Gélou fraise', mat: 'ressort', hp: 44, atk: 10, mag: 6, def: 4, spd: 7, xp: 14, gold: 14, weak: 'feu', drop: 'potion' },
  champi: { n: 'Champirogne', hp: 46, atk: 10, mag: 8, def: 5, spd: 5, xp: 16, gold: 13, weak: 'feu', sk: 'spores', drop: 'potion' }, chovni: { n: 'Chovni', hp: 40, atk: 12, mag: 7, def: 3, spd: 13, xp: 18, gold: 15, weak: 'foudre', sk: 'morsure', drop: 'ether' },
  groin: { n: 'Groin de garde', hp: 82, atk: 15, mag: 4, def: 8, spd: 7, xp: 30, gold: 26, weak: 'glace', drop: 'potion' }, gobe: { n: 'Gobe-nombre', hp: 42, atk: 10, mag: 6, def: 7, spd: 6, xp: 16, gold: 16, weak: 'foudre', sk: 'gobe', drop: 'ether' }, reflet: { n: 'Reflet volant', hp: 48, atk: 11, mag: 10, def: 4, spd: 12, xp: 22, gold: 18, weak: 'glace', sk: 'flash', drop: 'potion' },
  sergent: { n: 'Groin-Groin', hp: 230, atk: 17, mag: 6, def: 9, spd: 8, xp: 90, gold: 100, weak: 'glace', boss: 1, sk: 'charge' },
  narcisse: { n: 'Narcisse Monreflet', hp: 680, atk: 20, mag: 15, def: 10, spd: 12, xp: 300, gold: 500, weak: 'lumiere', boss: 2 }
};
/* Matériaux de forge, ramassés sur les monstres */
const MATERIAUX = { ressort: 'Ressort de Gélou', corne: 'Corne d’Équerrier' };
const EL = { feu: 'Feu', glace: 'Glace', foudre: 'Foudre', lumiere: 'Lumière' };
const xpFor = l => Math.round(14 * Math.pow(l, 1.6));
const ROAMERS = [
  [-1, 14, ['gelou']], [2, -3, ['gelou', 'gelou']], [-3, -12, ['gelou', 'geloub']], [0, 21, ['gelou', 'gobe']], [6, -14, ['champi', 'gelou']],
  [15, 12, ['gobe', 'gelou']], [11, 16, ['champi', 'champi']], [21, -8, ['chovni', 'gelou']], [19, 14, ['chovni', 'champi']], [22, 7, ['gobe', 'geloub']],
  [33, 2, ['reflet', 'gobe']], [35, -7, ['groin', 'reflet']], [38, 5, ['groin']], [43, 8, ['reflet', 'reflet']], [32, -14, ['groin', 'gobe']]
];
const CHESTS = [ // identifiant, x, z, contenu, salle (dehors si rien)
  ['c1', -21.5, -20, { item: 'potion', q: 2 }], ['c2', 4, -20, { gear: 'gilet', q: 3 }], ['c3', 18, 21, { item: 'ether', q: 2 }], ['c4', 42, 15.5, { item: 'brioche', q: 2 }], ['c5', -47, 11.5, { gold: 40 }],
  ['d1', 6.4, -5.3, { gold: 50 }, 'studio1'], ['d2', -6.4, -5.3, { item: 'plume', q: 2 }, 'studio2'], ['d3', 6.4, -5.3, { gear: 'anneau', q: 1 }, 'studio3'], ['d4', 6.4, 4.4, { item: 'brioche', q: 2 }, 'studio4'],
  // bien cachés : derrière les immeubles, au fond des bois, au bout des plages
  ['c6', -39, 27, { gold: 60 }], ['c7', 24, -27.5, { item: 'ether', q: 2 }], ['c8', -50, -8.5, { item: 'potion', q: 2 }], ['c9', 33, 29, { item: 'plume', q: 1 }], ['c10', -.5, 31, { item: 'brioche', q: 2 }], ['c11', 50.5, 2, { gold: 120 }], ['c12', -22.5, -12, { item: 'potion', q: 2 }]
]; // dans une salle, x se compte depuis son milieu
/* Monde 2, en coordonnées de la carte des monts */
const ROAMERS2 = [
  [-26, 7, ['chamois']], [-20, 12, ['chamois', 'picpointe']], [-34, 14, ['picpointe']], [-27.5, -5, ['picpointe', 'picpointe']], [-9, 27, ['chamois', 'chamois']], [-4, 10, ['equerrier']], [-9, -4, ['equerrier', 'picpointe']],
  [20, 11, ['picpointe', 'chamois']], [36, 8, ['equerrier']], [34, 17, ['chamois', 'chamois', 'picpointe']], [26.5, -7, ['equerrier', 'chamois']], [38, 26, ['equerrier', 'picpointe']], [68, 0, ['groinalpin']], [73.4, -12, ['picpointe', 'picpointe', 'picpointe']], [52, -28, ['groinalpin', 'chamois']], [42, -35, ['groinalpin', 'picpointe']]
];
