'use strict';
/* ---------- Règles du jeu : héros, sorts, objets, monstres ---------- */
const HEROES = {
  pip: { job: 'Épéiste', hp: 64, mp: 10, atk: 13, mag: 5, def: 7, spd: 9, g: { hp: 11, mp: 2, atk: 2.5, mag: 1, def: 1.5, spd: .5 }, learn: { 1: 'taillade', 3: 'tourbillon', 11: 'estoc' }, weapon: 'sword', arme: 'Épée de Pip' },
  fen: { job: 'Mage blanc', hp: 48, mp: 28, atk: 7, mag: 12, def: 5, spd: 10, g: { hp: 8, mp: 5, atk: 1.2, mag: 2.6, def: 1.2, spd: .5 }, learn: { 1: 'soin', 2: 'lumiere', 3: 'soinplus', 4: 'rappel', 10: 'aurore' }, weapon: 'staff', arme: 'Canne de Fenouil' },
  mira: { job: 'Mage noire', hp: 42, mp: 30, atk: 6, mag: 14, def: 4, spd: 8, g: { hp: 7, mp: 5, atk: 1, mag: 3, def: 1, spd: .5 }, learn: { 1: 'flamme', 2: 'eclair', 3: 'glacon', 5: 'meteorette', 10: 'blizzard' }, weapon: 'rod', arme: 'Baguette de Mirabelle' }
};
const SKILLS = {
  diagnostic: { n: 'Diagnostic', mp: 5, t: 'ennemi', diag: 1, prof: 'sonia', d: 'Fenouil observe un ennemi : PV, point faible. Il se dégonfle et encaisse 30 % de dégâts en plus pendant quelques tours.' }, sonia: { n: 'Appeler Sonia Sondage', mp: 12, t: 'ennemis', p: 5.4, el: 'barres', invoc: 1, vise: 1, prof: 'sonia', d: 'Un diagramme en barres jaillit sous tous les ennemis, et l’équipe récupère des PV. Une seule invocation par combat.' },
  garde: { n: 'Garde d’équerre', mp: 6, t: 'soi', garde: 1, prof: 'theo', d: 'Pip prend les coups à la place de ses amis, et en renvoie une partie, jusqu’à son prochain tour.' }, theo: { n: 'Appeler Théo Rhème', mp: 10, t: 'ennemis', p: 2.7, el: 'equerre', invoc: 1, prof: 'theo', d: 'Théo pose une équerre géante sur tous les ennemis. Une seule invocation par combat.' },
  double: { n: 'Double distribution', mp: 4, t: 'double', double: 1, prof: 'devora', d: 'Choisis deux sorts, différents ou identiques, et un ennemi pour chacun. Mirabelle les lance dans le même tour. Compte 4 PM, plus le prix des deux sorts.' }, devora: { n: 'Appeler Dévora Lettres', mp: 10, t: 'ennemis', p: 3, el: 'lettres', invoc: 1, prof: 'devora', d: 'Dévora fait pleuvoir des lettres sur tous les ennemis. Une seule invocation par combat.' },
  rayon: { n: 'Rayon incliné', mp: 7, t: 'ennemi', p: 1.75, el: 'lumiere', vise: 1, prof: 'angele', d: 'Un rayon de lumière réglé au degré près. Il touche les ennemis perchés sans perdre de force.' }, angele: { n: 'Appeler Angèle Degré', mp: 12, t: 'ennemis', p: 3.2, el: 'angle', invoc: 1, vise: 1, prof: 'angele', d: 'Angèle fait tourner un éventail de rayons sur tous les ennemis, même perchés. Une seule invocation par combat.' },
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
  rabais: { n: 'Lame de rabais', slot: 'arme', who: ['pip'], b: { atk: 34 }, principal: 'atk', price: 1280, monde: 5, model: 'rabais', d: 'Vendue à moins 20 %. Elle coupe à 100 %.' },
  tranchoir: { n: 'Tranchoir à camembert', slot: 'arme', who: ['pip'], b: { atk: 39, spd: 1 }, principal: 'atk', monde: 5, model: 'tranchoir', d: 'Trouvé dans la Chambre des Notes. Il fait des parts égales, toujours.' },
  boulier: { n: 'Crosse-boulier', slot: 'arme', who: ['fen'], b: { mag: 27, def: 3 }, principal: 'mag', price: 1240, monde: 5, model: 'boulier', d: 'Les boules comptent toutes seules les alliés à soigner.' },
  camembaton: { n: 'Camembâton', slot: 'arme', who: ['mira'], b: { mag: 28 }, principal: 'mag', price: 1290, monde: 5, model: 'camembaton', d: 'Un diagramme circulaire au bout d’un bâton. Chaque part est un sort.' },
  vestebazar: { n: 'Veste de marchand', slot: 'armure', who: TOUS, b: { def: 21 }, principal: 'def', price: 800, monde: 5, d: 'Douze poches, et on retrouve tout.', look: { pip: { tenue: 'aviateur', cuir: '#1f7f7c', sleeve: '#1f7f7c' }, fen: { tenue: 'aviateur', cuir: '#b8702a', sleeve: '#b8702a' }, mira: { tenue: 'aviateur', cuir: '#a83a4a', sleeve: '#a83a4a' } } },
  cuirasse5: { n: 'Cuirasse de balance', slot: 'armure', who: ['pip'], b: { def: 27, spd: -1 }, principal: 'def', price: 1120, monde: 5, d: 'Deux plateaux de cuivre, un devant, un derrière. Parfaitement équilibrée.', look: { pip: { tenue: 'chaudiere', plaque: '#c98a3a', unePaule: 0, pauldron: '#2fa58f', sleeve: '#7a2f24', cuff: '#ffd75e' } } },
  robecaravane: { n: 'Manteau de caravane', slot: 'armure', who: ['fen', 'mira'], b: { def: 21, mag: 6 }, principal: 'def', price: 1090, monde: 5, d: 'Il a traversé trois déserts. Il reste un peu de sable dans la doublure.', look: { fen: { tenue: 'redingote', manteau: '#1f7f7c', sleeve: '#1f7f7c', gilet: '#ffe0a0', noeud: '#e8703a' }, mira: { tenue: 'redingote', manteau: '#a83a4a', sleeve: '#a83a4a', gilet: '#ffd27a', noeud: '#2fa58f' } } },
  loupe: { n: 'Loupe', slot: 'accessoire', who: TOUS, b: { atk: 8, mag: 8 }, principal: 'atk', monde: 5, d: 'Offerte par La Gazette. On voit les petits caractères, et les gros mensonges.' },
  bourse: { n: 'Bourse percée à l’envers', slot: 'accessoire', who: TOUS, b: { def: 5, spd: 2 }, principal: 'def', monde: 5, d: 'Si un héros la porte, toute l’équipe gagne 30 % d’écus en plus après un combat.' },
  sabliere: { n: 'Sablier de marché', slot: 'accessoire', who: TOUS, b: { spd: 6 }, principal: 'spd', monde: 5, d: 'Le sable coule vite. Celui qui le porte aussi.' },
  sabreangle: { n: 'Sabre d’angle', slot: 'arme', who: ['pip'], b: { atk: 27 }, principal: 'atk', price: 980, monde: 4, model: 'sabreangle', d: 'La lame est graduée. On sait toujours sous quel angle on frappe.' },
  lamegrappin: { n: 'Lame-grappin', slot: 'arme', who: ['pip'], b: { atk: 31, spd: 1 }, principal: 'atk', monde: 4, model: 'lamegrappin', d: 'Trouvée dans l’observatoire. Un crochet au bout, une ficelle dans le manche.' },
  sextant: { n: 'Crosse-sextant', slot: 'arme', who: ['fen'], b: { mag: 22, def: 2 }, principal: 'mag', price: 960, monde: 4, model: 'sextant', d: 'Elle mesure les étoiles, et soigne ceux qui les regardent.' },
  sceptreetoile: { n: 'Sceptre à étoile', slot: 'arme', who: ['mira'], b: { mag: 23 }, principal: 'mag', price: 990, monde: 4, model: 'sceptreetoile', d: 'Une vraie petite étoile, tenue par trois pinces. Elle ronronne.' },
  blousedegre: { n: 'Veste d’observation', slot: 'armure', who: TOUS, b: { def: 17 }, principal: 'def', price: 620, monde: 4, d: 'Chaude et légère, pour les longues nuits à regarder le ciel.', look: { pip: { tenue: 'aviateur', cuir: '#26327a', sleeve: '#26327a' }, fen: { tenue: 'aviateur', cuir: '#1f6a72', sleeve: '#1f6a72' }, mira: { tenue: 'aviateur', cuir: '#5a2f7a', sleeve: '#5a2f7a' } } },
  armureciel: { n: 'Armure de coupole', slot: 'armure', who: ['pip'], b: { def: 22, spd: -1 }, principal: 'def', price: 860, monde: 4, d: 'Forgée dans un morceau de toit d’observatoire. Elle s’ouvre par-devant.', look: { pip: { tenue: 'chaudiere', plaque: '#4a62c0', unePaule: 0, pauldron: '#ffd75e', sleeve: '#26327a', cuff: '#ffd75e' } } },
  capeetoile: { n: 'Manteau étoilé', slot: 'armure', who: ['fen', 'mira'], b: { def: 17, mag: 5 }, principal: 'def', price: 840, monde: 4, d: 'Bleu nuit, avec des boutons en forme d’étoiles. Il en manque un.', look: { fen: { tenue: 'redingote', manteau: '#26327a', sleeve: '#26327a', gilet: '#fff3c0', noeud: '#f0b020' }, mira: { tenue: 'redingote', manteau: '#2a1f5a', sleeve: '#2a1f5a', gilet: '#f0b020', noeud: '#fff3c0' } } },
  capuche: { n: 'Capuche de guet', slot: 'armure', who: ['fen'], b: { def: 21, mag: 6 }, principal: 'def', monde: 4, d: 'Faite par Gaspard avec des plumes de hibou. On y voit la nuit.', look: { fen: { tenue: 'redingote', manteau: '#8a6a4a', sleeve: '#8a6a4a', gilet: '#fff0d0', noeud: '#f0b020' } } },
  longuevue: { n: 'Longue-vue', slot: 'accessoire', who: TOUS, b: { atk: 7, mag: 7 }, principal: 'atk', monde: 4, d: 'Offerte par Timéo. On voit les ennemis arriver, et leurs lacets défaits.' },
  etoilefil: { n: 'Étoile filante', slot: 'accessoire', who: TOUS, b: { spd: 5 }, principal: 'spd', monde: 4, d: 'En laiton. Elle file quand même.' },
  coupepapier: { n: 'Grand coupe-papier', slot: 'arme', who: ['pip'], b: { atk: 21 }, principal: 'atk', price: 640, monde: 3, model: 'coupepapier', d: 'Il ouvre les lettres, les colis et la plupart des boucliers.' },
  tampon: { n: 'Tampon « Refusé »', slot: 'arme', who: ['pip'], b: { atk: 25, spd: -2 }, principal: 'atk', monde: 3, model: 'tampon', d: 'Trouvé au tri postal. Très lourd, et sans appel.' },
  batonplume: { n: 'Bâton-plume', slot: 'arme', who: ['fen'], b: { mag: 19, def: 2 }, principal: 'mag', monde: 3, model: 'batonplume', d: 'Forgé avec l’encre vive. Il écrit les soins avant même qu’on les demande.' },
  cachet: { n: 'Crosse de libraire', slot: 'arme', who: ['fen'], b: { mag: 15, def: 1 }, principal: 'mag', price: 610, monde: 3, model: 'livre', d: 'Un gros livre au bout du bras. Il soigne, et il tient les portes.' },
  sceptreencre: { n: 'Sceptre à encre', slot: 'arme', who: ['mira'], b: { mag: 18 }, principal: 'mag', price: 650, monde: 3, model: 'encrier', d: 'Un encrier qui ne se vide jamais. Attention aux manches.' },
  tablier: { n: 'Tablier d’imprimeur', slot: 'armure', who: TOUS, b: { def: 13 }, principal: 'def', price: 390, monde: 3, d: 'Taché, solide, avec une poche pour chaque lettre.', look: { pip: { tenue: 'mecano', top: '#fff3dc', toile: '#3a4a7a', sleeve: '#fff3dc' }, fen: { tenue: 'mecano', top: '#fff3dc', toile: '#8a2f55', sleeve: '#fff3dc' }, mira: { tenue: 'mecano', top: '#fff3dc', toile: '#5a3a7a', sleeve: '#fff3dc' } } },
  reliure: { n: 'Armure de reliure', slot: 'armure', who: ['pip'], b: { def: 17, spd: -1 }, principal: 'def', price: 560, monde: 3, d: 'Du cuir épais, des coins en laiton, et un marque-page.', look: { pip: { tenue: 'chaudiere', plaque: '#8a2f55', unePaule: 0, pauldron: '#ffd75e', sleeve: '#5a1f3a', cuff: '#ffd75e' } } },
  toge: { n: 'Manteau de lettres', slot: 'armure', who: ['fen', 'mira'], b: { def: 13, mag: 4 }, principal: 'def', price: 540, monde: 3, d: 'Des lignes d’écriture courent sur le tissu. On peut lire son dos.', look: { fen: { tenue: 'redingote', manteau: '#fffbe8', sleeve: '#fffbe8', gilet: '#3a2a5a', noeud: '#e8384f' }, mira: { tenue: 'redingote', manteau: '#3a2a5a', sleeve: '#3a2a5a', gilet: '#fffbe8', noeud: '#ffd75e' } } },
  chapeaumage: { n: 'Chapeau du magicien', slot: 'accessoire', who: ['fen', 'mira'], b: { mag: 9 }, principal: 'mag', monde: 3, d: 'Offert par Magloire. Il reste un lapin dedans.' },
  lunettesor: { n: 'Lunettes de correcteur', slot: 'accessoire', who: TOUS, b: { atk: 6, mag: 6 }, principal: 'atk', monde: 3, d: 'On voit les fautes, et les points faibles.' },
  piolet: { n: 'Piolet de guide', slot: 'arme', who: ['pip'], b: { atk: 14 }, principal: 'atk', price: 380, monde: 2, model: 'piolet', d: 'Fait pour la glace. Marche aussi sur les Groins.' },
  epeequerre: { n: 'Épée-équerre', slot: 'arme', who: ['pip'], b: { atk: 17, def: 1 }, principal: 'atk', monde: 2, model: 'epeequerre', d: 'Forgée par Gaspard. Quatre-vingt-dix degrés pile, vérifiés trois fois.' },
  cor: { n: 'Cor des alpages', slot: 'arme', who: ['fen'], b: { mag: 11, def: 1 }, principal: 'mag', price: 360, monde: 2, model: 'cor', d: 'Un souffle, et toute la vallée se sent mieux. Les vaches aussi.' },
  givre: { n: 'Sceptre de givre', slot: 'arme', who: ['mira'], b: { mag: 13 }, principal: 'mag', price: 390, monde: 2, model: 'givre', d: 'Un flocon qui refuse de fondre. Mirabelle l’admire beaucoup.' },
  anorak: { n: 'Anorak doublé', slot: 'armure', who: TOUS, b: { def: 9 }, principal: 'def', price: 230, monde: 2, d: 'Doublé en laine, triplé en largeur. On roule plus vite qu’on ne tombe.', look: { pip: { tenue: 'aviateur', cuir: '#c8405a', sleeve: '#c8405a' }, fen: { tenue: 'aviateur', cuir: '#2f7a6a', sleeve: '#2f7a6a' }, mira: { tenue: 'aviateur', cuir: '#5a3f9a', sleeve: '#5a3f9a' } } },
  glacier: { n: 'Plastron de glacier', slot: 'armure', who: ['pip'], b: { def: 12, spd: -1 }, principal: 'def', price: 340, monde: 2, d: 'Du métal bleu, froid même en été.', look: { pip: { tenue: 'chaudiere', plaque: '#9fd0f0', unePaule: 0, pauldron: '#9fd0f0', sleeve: '#34508a' } } },
  hiver: { n: 'Manteau de neige', slot: 'armure', who: ['fen', 'mira'], b: { def: 9, mag: 3 }, principal: 'def', price: 330, monde: 2, d: 'Blanc, long et chaud. Se cacher dans la neige devient très facile.', look: { fen: { tenue: 'redingote', manteau: '#e8f2ff', sleeve: '#e8f2ff', gilet: '#5a92dd', noeud: '#ffd75e' }, mira: { tenue: 'redingote', manteau: '#dfe4ff', sleeve: '#dfe4ff', gilet: '#7a55cf', noeud: '#7ff0ff' } } },
  luge: { n: 'Luge à roulettes', slot: 'accessoire', who: TOUS, b: { spd: 3 }, principal: 'spd', monde: 2, d: 'Offerte par la duchesse. Dehors, garde Maj enfoncée, ou pousse le joystick à fond, et ça roule.' },
  echarpe: { n: 'Écharpe de laine', slot: 'accessoire', who: TOUS, b: { def: 4 }, principal: 'def', monde: 2, d: 'Tricotée par Marguerite, validée par ses moutons.' },
  boussole: { n: 'Boussole d’équerre', slot: 'accessoire', who: TOUS, b: { atk: 4, mag: 4 }, principal: 'atk', monde: 2, d: 'Elle n’indique que quatre directions, mais elle en est très sûre.' },
  acier: { n: 'Épée d’azur', slot: 'arme', who: ['pip'], b: { atk: 6 }, principal: 'atk', price: 110, model: 'steel', d: 'Large, légère, bien aiguisée.' },
  piston: { n: 'Épée à piston', slot: 'arme', who: ['pip'], b: { atk: 10, spd: -2 }, principal: 'atk', price: 230, model: 'piston', d: 'Un piston pousse la lame. Elle cogne fort, mais elle est lourde.' },
  crosse: { n: 'Crosse à engrenages', slot: 'arme', who: ['fen'], b: { mag: 4 }, principal: 'mag', price: 100, model: 'crosse', d: 'Les engrenages ne servent à rien, mais ils sont très motivés.' },
  lanterne: { n: 'Lanterne d’aéronaute', slot: 'arme', who: ['fen'], b: { mag: 7, def: 1 }, principal: 'mag', price: 210, model: 'lanterne', d: 'Une flamme verte qui ne s’éteint jamais. Personne ne sait pourquoi.' },
  baton: { n: 'Bâton braisé', slot: 'arme', who: ['mira'], b: { mag: 5 }, principal: 'mag', price: 110, model: 'braise', d: 'Encore tiède. Ne pas poser sur une nappe.' },
  chaudiere: { n: 'Sceptre à chaudière', slot: 'arme', who: ['mira'], b: { mag: 9, spd: -1 }, principal: 'mag', price: 230, model: 'chaudiere', d: 'Une vraie petite chaudière au bout d’un bâton. Il faut la porter.' },
  gilet: { n: 'Gilet tricoté', slot: 'armure', who: TOUS, b: { def: 3 }, principal: 'def', price: 35, d: 'Tricoté par la tante de Zébulon. Ça gratte, mais ça protège.', look: { pip: { tenue: 'tricot', laine: ['#e4574f', '#fff3dc'] }, fen: { tenue: 'tricot', laine: ['#3f9a7a', '#fff3dc'] }, mira: { tenue: 'tricot', laine: ['#ff9a3c', '#fff3dc'] } } },
  plastron: { n: 'Plastron de cuivre', slot: 'armure', who: ['pip'], b: { def: 7, spd: -1 }, principal: 'def', price: 130, d: 'Un ancien couvercle de chaudière, avec un hublot.', look: { pip: { tenue: 'chaudiere', unePaule: 0, sleeve: '#8a5236', cuff: '#e8b84a' } } },
  manteau: { n: 'Manteau d’alchimiste', slot: 'armure', who: ['fen', 'mira'], b: { def: 5, mag: 1 }, principal: 'def', price: 120, d: 'Imperméable, ignifugé, et plein de poches secrètes.', look: { fen: { tenue: 'redingote', manteau: '#2f7a6a', sleeve: '#2f7a6a', gilet: '#fffaf0', noeud: '#ff7a62' }, mira: { tenue: 'redingote', manteau: '#8a2f55', sleeve: '#8a2f55', gilet: '#ffd9a0', noeud: '#7ff0ff' } } },
  anneau: { n: 'Anneau de menthe', slot: 'accessoire', who: TOUS, b: { mag: 5 }, principal: 'mag', price: 90, d: 'Il sent bon et il éclaircit les idées.' },
  bottes: { n: 'Bottes à ressort', slot: 'accessoire', who: TOUS, b: { spd: 2 }, principal: 'spd', d: 'Forgées par Gaspard avec une mesure juste.' }
};
const FOES = {
  etiquette: { n: 'Étiquette collante', hp: 480, atk: 60, mag: 38, def: 18, spd: 21, xp: 330, gold: 112, weak: 'feu', sk: 'colle', drop: 'ether' }, camembert: { n: 'Camembert grognon', hp: 600, atk: 58, mag: 48, def: 21, spd: 15, xp: 350, gold: 118, weak: 'glace', sk: 'parts', drop: 'potion' },
  solde: { n: 'Solde sauvage', mat: 'etiquetteor', hp: 520, atk: 63, mag: 34, def: 26, spd: 25, xp: 420, gold: 260, weak: 'foudre', sk: 'brade', drop: 'plume' }, bleu: { n: 'Camembert bleu', hp: 700, atk: 66, mag: 54, def: 24, spd: 16, xp: 440, gold: 142, weak: 'lumiere', sk: 'parts', drop: 'potion' },
  histogrogne: { n: 'Histogrogne', hp: 760, atk: 64, mag: 30, def: 29, spd: 14, xp: 460, gold: 150, weak: 'foudre', sk: 'monte', drop: 'potion' }, histogrand: { n: 'Grand Histogrogne', hp: 940, atk: 72, mag: 34, def: 32, spd: 14, xp: 560, gold: 186, weak: 'foudre', sk: 'monte', drop: 'ether' },
  geloudore: { n: 'Gélou doré', hp: 640, atk: 66, mag: 58, def: 24, spd: 20, xp: 520, gold: 220, weak: 'glace', sk: 'flash', drop: 'ether' }, groinvendeur: { n: 'Groin vendeur', hp: 820, atk: 66, mag: 46, def: 26, spd: 16, xp: 520, gold: 200, weak: 'glace', sk: 'cri', drop: 'potion' },
  caissier: { n: 'Le Caissier mécanique', hp: 3500, atk: 66, mag: 46, def: 30, spd: 17, xp: 2700, gold: 1300, weak: 'foudre', boss: 1 }, moyenne: { n: 'Moyenne', hp: 2250, atk: 66, mag: 56, def: 27, spd: 19, xp: 2700, gold: 1500, weak: 'feu', boss: 2, duo: 1 }, mediane: { n: 'Médiane', hp: 2250, atk: 68, mag: 50, def: 27, spd: 18, xp: 2700, gold: 1500, weak: 'glace', boss: 2, duo: 1 },
  hibou: { n: 'Hibou de guet', mat: 'hibou', hp: 350, atk: 48, mag: 30, def: 15, spd: 19, xp: 236, gold: 84, weak: 'feu', sk: 'pique', drop: 'ether' }, gelouetoile: { n: 'Gélou-étoile', hp: 380, atk: 46, mag: 34, def: 16, spd: 15, xp: 228, gold: 80, weak: 'foudre', sk: 'pm', drop: 'potion' },
  girouette: { n: 'Girouette folle', hp: 420, atk: 50, mag: 34, def: 20, spd: 20, xp: 282, gold: 98, weak: 'foudre', sk: 'souffle', drop: 'potion' }, escargot: { n: 'Escargot-compas', hp: 560, atk: 54, mag: 16, def: 27, spd: 11, xp: 318, gold: 112, weak: 'glace', sk: 'cercle', drop: 'potion' },
  tempete: { n: 'Girouette tempête', hp: 520, atk: 55, mag: 42, def: 22, spd: 22, xp: 372, gold: 128, weak: 'glace', sk: 'souffle', drop: 'ether' }, grandduc: { n: 'Grand-duc', mat: 'hibou', hp: 540, atk: 57, mag: 36, def: 20, spd: 18, xp: 384, gold: 132, weak: 'feu', sk: 'pique', drop: 'ether' },
  groinpente: { n: 'Groin de pente', hp: 640, atk: 60, mag: 14, def: 24, spd: 14, xp: 410, gold: 150, weak: 'glace', sk: 'pique', drop: 'potion' },
  grue: { n: 'La Grue grognon', hp: 2600, atk: 54, mag: 34, def: 24, spd: 15, xp: 1900, gold: 900, weak: 'foudre', boss: 1 }, cosima: { n: 'Cosima Tangente', hp: 3400, atk: 58, mag: 46, def: 24, spd: 19, xp: 3600, gold: 2000, weak: 'glace', boss: 2 },
  lettrevole: { n: 'Lettre volante', hp: 215, atk: 33, mag: 22, def: 11, spd: 18, xp: 118, gold: 44, weak: 'foudre', sk: 'pm', drop: 'ether' }, machoire: { n: 'Mâchoire-parenthèse', hp: 280, atk: 38, mag: 12, def: 16, spd: 13, xp: 135, gold: 50, weak: 'glace', sk: 'referme', drop: 'potion' },
  geloue: { n: 'Gélou d’encre', mat: 'encre', hp: 250, atk: 34, mag: 20, def: 12, spd: 12, xp: 112, gold: 42, weak: 'feu', drop: 'potion' }, grimoire: { n: 'Grimoire-double', hp: 330, atk: 34, mag: 28, def: 17, spd: 14, xp: 168, gold: 62, weak: 'feu', sk: 'deux', drop: 'ether' },
  crochet: { n: 'Crochet', hp: 370, atk: 42, mag: 14, def: 21, spd: 14, xp: 190, gold: 70, weak: 'foudre', sk: 'referme', drop: 'potion' }, majuscule: { n: 'Majuscule', hp: 300, atk: 39, mag: 31, def: 14, spd: 20, xp: 182, gold: 68, weak: 'glace', sk: 'pm', drop: 'ether' },
  groinposte: { n: 'Groin tamponneur', hp: 430, atk: 45, mag: 10, def: 20, spd: 13, xp: 214, gold: 82, weak: 'glace', sk: 'pique', drop: 'potion' },
  presse: { n: 'La Presse distributive', hp: 1750, atk: 40, mag: 24, def: 20, spd: 13, xp: 900, gold: 520, weak: 'glace', boss: 1 }, barnabe: { n: 'Barnabé Parenthèse', hp: 2350, atk: 43, mag: 34, def: 20, spd: 17, xp: 1900, gold: 1200, weak: 'lumiere', boss: 2 },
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
const MATERIAUX = { ressort: 'Ressort de Gélou', corne: 'Corne d’Équerrier', encre: 'Encre vive', hibou: 'Plume de hibou', etiquetteor: 'Étiquette d’or' };
/* Monde 5, en coordonnées de la carte du Bazar */
const ROAMERS5 = [ // aucun dans les rues : les dunes du sud, le chemin et la dune de l'ouest, la palmeraie, le quai de l'est
  [-3.4, 40, ['etiquette']], [-8, 47, ['etiquette', 'camembert']], [6, 48, ['camembert', 'camembert']], [18, 48, ['solde', 'etiquette']], [29, 46, ['etiquette', 'etiquette', 'camembert']], [24.6, 39, ['camembert']],
  [-68, 30, ['histogrogne']], [-73, 36, ['solde', 'histogrogne']], [-60, 40.6, ['camembert', 'histogrogne']], [-50, 41, ['bleu', 'etiquette']], [-45, 34.6, ['etiquette', 'camembert']],
  [-66, -21.6, ['bleu', 'camembert']], [-73, -27, ['bleu', 'bleu']], [-28, -17.4, ['histogrogne', 'geloudore']],
  [63, -20.4, ['solde', 'bleu']], [66, -12.4, ['histogrand']], [70, -18.4, ['groinvendeur', 'geloudore']]
];
const EL = { feu: 'Feu', glace: 'Glace', foudre: 'Foudre', lumiere: 'Lumière' };
const xpFor = l => Math.round(14 * Math.pow(l, 1.6));
const ROAMERS = [
  [-1, 14, ['gelou']], [2, -3, ['gelou', 'gelou']], [-3, -12, ['gelou', 'geloub']], [0, 21, ['gelou', 'gobe']], [6, -14, ['champi', 'gelou']],
  [15, 12, ['gobe', 'gelou']], [11, 16, ['champi', 'champi']], [21, -14, ['chovni', 'gelou']], [19, 14, ['chovni', 'champi']], [26, 9, ['gobe', 'geloub']],
  [33, 2, ['reflet', 'gobe']], [48, -7, ['groin', 'reflet']], [38, 5, ['groin']], [43, 8, ['reflet', 'reflet']], [32, -21, ['groin', 'gobe']]
];
const CHESTS = [ // identifiant, x, z, contenu, salle (dehors si rien)
  ['c1', -21.5, -20, { item: 'potion', q: 2 }], ['c2', 4, -20, { gear: 'gilet', q: 3 }], ['c3', 18, 21, { gear: 'garde', q: 1 }], ['c4', 42, 15.5, { gold: 70 }], ['c5', -47, 11.5, { gold: 40 }],
  ['d1', 6.4, -5.3, { gear: 'vesteplaine', q: 3 }, 'studio1'], ['d2', -6.4, -5.3, { item: 'plume', q: 2 }, 'studio2'], ['d3', 6.4, -5.3, { gear: 'anneau', q: 2 }, 'studio3'], ['d4', 6.4, 4.4, { gear: 'luciole', q: 1 }, 'studio4'],
  // bien cachés : derrière les immeubles, au fond des bois, au bout des plages
  ['c6', -39, 27, { gold: 60 }], ['c7', 24, -27.5, { gear: 'grelot', q: 1 }], ['c8', -50, -8.5, { item: 'potion', q: 2 }], ['c9', 33, 29, { item: 'plume', q: 2 }], ['c10', -.5, 31, { item: 'brioche', q: 2 }], ['c11', 50.5, 2, { gold: 120 }], ['c12', -22.5, -12, { item: 'ether', q: 2 }]
]; // dans une salle, x se compte depuis son milieu
/* Monde 3, en coordonnées de la carte de l'Imprimerie */
const ROAMERS3 = [
  [-24, 5, ['lettrevole']], [-12.6, 8, ['geloue', 'lettrevole']], [-19, -2, ['lettrevole', 'lettrevole']], [-10, 22.4, ['geloue', 'geloue']],
  [9, 14.6, ['machoire', 'lettrevole']], [11, 8, ['grimoire', 'geloue']], [14.6, -5, ['machoire', 'geloue']], [13, 22, ['grimoire', 'lettrevole']],
  [42, 13, ['crochet', 'geloue']], [49, 14, ['majuscule', 'geloue']], [68, 7, ['crochet', 'machoire']], [53, -5.4, ['crochet', 'majuscule']],
  [43.6, -20.4, ['groinposte', 'geloue']], [54, 2, ['majuscule', 'crochet']], [36, -22, ['groinposte', 'machoire']]
];
/* Monde 4, en coordonnées de la carte de l'Observatoire */
const ROAMERS4 = [ // aucun dans le village ; ceux de la terrasse n'arrivent qu'une fois Angèle descendue (4e valeur : étape)
  [12, 5.4, ['hibou', 'gelouetoile'], 3], [25, 1, ['gelouetoile', 'hibou'], 3], [-31, 4.4, ['hibou', 'hibou'], 3],
  [48, 11, ['girouette', 'hibou']], [60, 8, ['girouette', 'gelouetoile']], [67, 13, ['escargot']], [57, 28.6, ['escargot', 'girouette']], [71, 6, ['girouette', 'girouette']],
  [40, -22, ['tempete', 'gelouetoile']], [57, -21, ['grandduc', 'girouette']], [63, -18, ['groinpente', 'hibou']],
  [24, -40, ['groinpente', 'tempete']], [-2, -44, ['grandduc', 'grandduc']], [-24, -44.4, ['tempete', 'escargot']]
];
/* Monde 2, en coordonnées de la carte des monts */
const ROAMERS2 = [
  [-27, 17, ['chamois']], [-10, 13, ['chamois', 'picpointe']], [-34, 14, ['picpointe']], [-27.5, -5, ['picpointe', 'picpointe']], [-10, 28, ['chamois', 'chamois']], [-4, 10, ['equerrier']], [-9, -4, ['equerrier', 'picpointe']],
  [14, 7, ['picpointe', 'chamois']], [36, 8, ['equerrier']], [34, 17, ['chamois', 'chamois', 'picpointe']], [26.5, -7, ['equerrier', 'chamois']], [38, 26, ['equerrier', 'picpointe']], [66, -8, ['groinalpin']], [73.4, -12, ['picpointe', 'picpointe', 'picpointe']], [56, -28, ['groinalpin', 'chamois']], [33, -34, ['groinalpin', 'picpointe']]
];
