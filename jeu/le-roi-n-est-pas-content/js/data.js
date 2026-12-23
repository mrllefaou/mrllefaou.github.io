'use strict';
/* ---------- Règles du jeu : héros, sorts, objets, monstres ---------- */
const HEROES = {
  pip: { job: 'Épéiste', hp: 64, mp: 10, atk: 13, mag: 5, def: 7, spd: 9, g: { hp: 11, mp: 2, atk: 2.5, mag: 1, def: 1.5, spd: .5 }, learn: { 1: 'taillade', 3: 'tourbillon' }, weapon: 'sword' },
  fen: { job: 'Mage blanc', hp: 48, mp: 28, atk: 7, mag: 12, def: 5, spd: 10, g: { hp: 8, mp: 5, atk: 1.2, mag: 2.6, def: 1.2, spd: .5 }, learn: { 1: 'soin', 2: 'lumiere', 3: 'soinplus', 4: 'rappel' }, weapon: 'staff' },
  mira: { job: 'Mage noire', hp: 42, mp: 30, atk: 6, mag: 14, def: 4, spd: 8, g: { hp: 7, mp: 5, atk: 1, mag: 3, def: 1, spd: .5 }, learn: { 1: 'flamme', 2: 'eclair', 3: 'glacon', 5: 'meteorette' }, weapon: 'rod' }
};
const SKILLS = {
  taillade: { n: 'Taillade', mp: 4, t: 'ennemi', p: 1.75, phys: 1, d: 'Un gros coup d’épée bien senti.' }, tourbillon: { n: 'Tourbillon', mp: 6, t: 'ennemis', p: 1, phys: 1, d: 'Frappe tous les ennemis.' },
  flamme: { n: 'Flamme', mp: 4, t: 'ennemi', p: 1.3, el: 'feu', d: 'Magie de feu. Fait fondre les gélous.' }, glacon: { n: 'Glaçon', mp: 5, t: 'ennemi', p: 1.45, el: 'glace', d: 'Magie de glace. Les Groins détestent.' }, eclair: { n: 'Éclair', mp: 5, t: 'ennemi', p: 1.4, el: 'foudre', d: 'Magie de foudre. Parfait contre ce qui vole.' }, meteorette: { n: 'Météorette', mp: 12, t: 'ennemis', p: 1.35, el: 'feu', d: 'Une toute petite météorite. Mais quand même.' },
  soin: { n: 'Soin', mp: 4, t: 'allie', heal: 1.7, d: 'Rend des PV à un allié.' }, soinplus: { n: 'Soin général', mp: 9, t: 'allies', heal: 1.15, d: 'Rend des PV à toute l’équipe.' }, lumiere: { n: 'Lumière', mp: 5, t: 'ennemi', p: 1.35, el: 'lumiere', d: 'Magie sacrée. Brûle les moustaches sombres.' }, rappel: { n: 'Rappel', mp: 10, t: 'ko', revive: .5, d: 'Relève un allié K.O.' }
};
const ITEMS = {
  potion: { n: 'Potion', t: 'allie', hp: 60, price: 20, d: 'Rend 60 PV.' }, ether: { n: 'Éther', t: 'allie', mp: 25, price: 45, d: 'Rend 25 PM.' }, plume: { n: 'Plume de poulet', t: 'ko', revive: .5, price: 50, d: 'Relève un allié K.O. Ça chatouille.' }, brioche: { n: 'Brioche tiède', t: 'allies', hp: 80, price: 0, d: 'Rend 80 PV à toute l’équipe.' }
};
const GEAR = {
  acier: { n: 'Épée d’azur', who: 'pip', k: 'atk', v: 6, price: 110, model: 'steel', d: 'Attaque de Pip +6' }, baton: { n: 'Bâton braisé', who: 'mira', k: 'mag', v: 5, price: 110, d: 'Magie de Mirabelle +5' }, anneau: { n: 'Anneau de menthe', who: 'fen', k: 'mag', v: 5, price: 90, d: 'Magie de Fenouil +5' }, gilet: { n: 'Gilets tricotés', who: 'tous', k: 'def', v: 3, price: 100, d: 'Défense de toute l’équipe +3' }
};
const FOES = {
  gelou: { n: 'Gélou', hp: 30, atk: 8, mag: 4, def: 3, spd: 6, xp: 9, gold: 9, weak: 'feu' }, geloub: { n: 'Gélou fraise', hp: 44, atk: 10, mag: 6, def: 4, spd: 7, xp: 14, gold: 14, weak: 'feu', drop: 'potion' },
  champi: { n: 'Champirogne', hp: 46, atk: 10, mag: 8, def: 5, spd: 5, xp: 16, gold: 13, weak: 'feu', sk: 'spores', drop: 'potion' }, chovni: { n: 'Chovni', hp: 40, atk: 12, mag: 7, def: 3, spd: 13, xp: 18, gold: 15, weak: 'foudre', sk: 'morsure', drop: 'ether' },
  groin: { n: 'Groin de garde', hp: 82, atk: 15, mag: 4, def: 8, spd: 7, xp: 30, gold: 26, weak: 'glace', drop: 'potion' }, sergent: { n: 'Sergent Groin-Groin', hp: 230, atk: 17, mag: 6, def: 9, spd: 8, xp: 90, gold: 100, weak: 'glace', boss: 1, sk: 'charge' },
  baron: { n: 'Baron Noirmoustache', hp: 680, atk: 20, mag: 15, def: 10, spd: 12, xp: 300, gold: 500, weak: 'lumiere', boss: 2 }
};
const EL = { feu: 'Feu', glace: 'Glace', foudre: 'Foudre', lumiere: 'Lumière' };
const xpFor = l => Math.round(14 * Math.pow(l, 1.6));
const ROAMERS = [
  [-1, 14, ['gelou']], [2, -3, ['gelou', 'gelou']], [-3, -12, ['gelou', 'geloub']], [0, 21, ['gelou', 'gelou']], [6, -14, ['champi', 'gelou']],
  [16, 3, ['champi', 'gelou']], [13, 14, ['champi', 'champi']], [21, -8, ['chovni', 'gelou']], [19, 14, ['chovni', 'champi']], [22, 5, ['geloub', 'geloub']],
  [33, 2, ['chovni', 'chovni']], [35, -7, ['groin', 'chovni']], [38, 5, ['groin']], [43, 8, ['champi', 'groin']], [32, -14, ['groin', 'groin']]
];
const CHESTS = [['c1', -21.5, -20, { item: 'potion', q: 2 }], ['c2', 4, -20, { gear: 'gilet' }], ['c3', 18, 21, { item: 'ether', q: 2 }], ['c4', 42, 15.5, { item: 'brioche', q: 2 }], ['c5', -47, 11.5, { gold: 40 }]];
