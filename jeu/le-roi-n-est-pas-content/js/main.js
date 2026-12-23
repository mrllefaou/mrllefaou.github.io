'use strict';
/* ---------- Aventure : exploration, quêtes, scénario ---------- */
const SAVE = 'roi-pas-content-1';
const G = { mode: 'load', zone: 'ext', q: 0, team: [], items: {}, gear: [], gold: 0, chests: [], x: -34, z: 2, busy: 0, safe: 0, steps: 0, wins: 0, focus: null, stats: {} };
const newHero = (id, lvl) => { const h = { id, lvl, xp: 0, hp: 0, mp: 0 }; h.hp = stat(h, 'hp'); h.mp = stat(h, 'mp'); return h; };
let R3, scene, cam, world, throne, hemi, sun, fx, player, followers = [], npcs = [], roam = [], trail = [], arrow, crystals = [], chests = {}, cp = { x: -34, z: 0, zoom: 1, y: 0 }, mini, joy = null, mouse = null, keys = {}, zoneNow = 0, blob0;

const QUEST = [
  ['Le roi hurle. Allez voir ce qu’il a.', 'Entrez dans le château, au nord de la place'], ['Trouver la mage Mirabelle', 'Passez le pont à l’est et suivez le chemin jusqu’à la forêt'],
  ['Franchir la porte des cochons', 'À l’est de la forêt, au bout du chemin'], ['Donner une bonne leçon au Baron', 'Sa tour est tout au bout, vers le nord-est'], ['Rapporter le cristal au roi', 'Retournez au château'], ['Monde 1 terminé', 'Balade libre dans le royaume']
];
function questTarget() {
  if (G.zone === 'trone') return G.q === 0 || G.q === 4 ? [TX, -5.2, 3.6] : [TX, 9, 2]; const q = G.q; return q === 0 || q === 4 ? [-34, -12.2, 3.4] : q === 1 ? [10.5, 7, 2.9] : q === 2 ? [25.9, -.9, 3.4] : q === 3 ? [41, -14.6, 4] : null;
}
function save() { try { localStorage.setItem(SAVE, JSON.stringify({ q: G.q, team: G.team, items: G.items, gear: G.gear, gold: G.gold, chests: G.chests, stats: G.stats, tuto: G.tuto, x: G.zone === 'ext' ? player.root.position.x : -34, z: G.zone === 'ext' ? player.root.position.z : -9, wins: G.wins })); return true; } catch (e) { return false; } }
const load = () => { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.team && s.team.length ? s : null; } catch (e) { return null; } };

/* ---------- Mise en place ---------- */
function setup() {
  R3 = new THREE.WebGLRenderer({ canvas: $('game'), antialias: true }); renderPortraits(R3);
  R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(33, 1, .5, 260);
  hemi = new THREE.HemisphereLight('#ffffff', '#dcc6ee', .72); sun = new THREE.DirectionalLight('#fff2d8', .38); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 18, bottom: -18, near: 1, far: 70 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; scene.add(hemi, sun, sun.target); scene.fog = new THREE.Fog('#a8e2ff', 30, 90);
  world = buildWorld(); throne = buildThrone(); scene.add(world.group, throne.group); fx = new Particles(scene); scene.skyDay = skyTex('#58b6f5', '#a8e2ff', '#e8fbff'); scene.skyDark = new THREE.Color('#5a3a86');
  arrow = mesh([part(new THREE.ConeGeometry(.32, .55, 4), ['#ff9a2e', '#ffe066'], { r: [Math.PI, 0, 0] }), part(rbox(.24, .4, .24, .05), '#ffe066', { p: [0, .42, 0] })], { mat: toonMat({ emissive: '#ffb02e', emissiveIntensity: .35 }), receive: false }); scene.add(arrow);
  [[-28.6, .4], [22.4, -2], [36.2, -10]].forEach(([x, z]) => { const c = makeCrystal(); c.position.set(x, ground(x, z), z); scene.add(c); crystals.push(c); circ(x, z, .5); npcs.push({ x, z, zone: 'ext', r: 2.1, h: 2.7, prompt: 'Cristal', talk: () => useCrystal(c) }); });
  CHESTS.forEach(([id, x, z, c]) => { const m = makeChest(); m.position.set(x, ground(x, z), z); scene.add(m); chests[id] = m; circ(x, z, .6); npcs.push({ x, z, zone: 'ext', r: 1.8, h: 1.3, prompt: 'Ouvrir', on: () => !G.chests.includes(id), talk: () => openChest(id, m, c) }); });
  world.steles.forEach(([x, z], i) => npcs.push({ x, z, zone: 'ext', r: 2, h: 2.4, prompt: 'Lire la stèle', talk: () => lecon(i) })); world.machines.forEach(([id, m]) => npcs.push({ x: m.position.x, z: m.position.z, zone: 'ext', r: 2.3, h: 2.6, prompt: 'Essayer la machine', talk: () => machine(id, m) }));
  addNpcs(); spawnRoamers(); mini = $('mini').getContext('2d'); addEventListener('resize', resize); resize();
}
function npc(id, kind, x, z, o = {}) {
  const model = makeAny(kind), n = Object.assign({ id, kind, model, x, z, zone: 'ext', r: 1.9, h: model.h + .35, prompt: 'Parler', face: 0, solid: 1 }, o); model.root.rotation.y = n.face; if (o.pose) model.pose = o.pose; scene.add(model.root); if (n.solid) n.col = circ(x, z, .4, n.zone); n.place = (X, Z) => { n.x = X; n.z = Z; model.root.position.set(X, heightAt(X, Z) + (n.up || 0), Z); if (n.col) { n.col.x = X; n.col.z = Z; } }; n.place(x, z); npcs.push(n); return n;
}
const byId = id => npcs.find(n => n.id === id);
const lines = (n, L, solo) => async () => { await talk(L.map(l => typeof l === 'string' ? [n.kind, l] : l), { [n.kind]: n.model, pip: player }); };
function addNpcs() {
  const say = (id, f) => { const n = byId(id); n.talk = () => lines(n, f())(); };
  npc('g1', 'garde', -31.6, -11.3); npc('g2', 'garde', -36.4, -11.3); npc('pont', 'garde2', -13.4, 7, { face: -Math.PI / 2 }); npc('zeb', 'zeb', -37.5, 6.5, { face: .5, r: 2.2, prompt: 'Acheter' }); npc('mamie', 'mamie', -27.4, 8.6, { face: -.6 }); npc('noe', 'noe', -32, 8.2, { walk: 1 }); npc('peche', 'pecheur', -14.6, 16, { face: 1.4 });
  npc('roi', 'roi', TX, -6.0, { zone: 'trone', r: 3.4, up: .28 }); npc('fen', 'fen', TX + 2, -3.2, { zone: 'trone', face: -.5, on: () => G.q === 0 }); npc('t1', 'garde', TX - 4.4, 2, { zone: 'trone', face: Math.PI / 2 }); npc('t2', 'garde', TX + 4.4, 2, { zone: 'trone', face: -Math.PI / 2 });
  npc('mira', 'mira', 10.5, 6.8, { face: .1, on: () => G.q <= 1, talk: null }); byId('mira').model.pose = 'hurt'; ['gelou', 'geloub', 'gelou'].forEach((k, i) => npc('ge' + i, k, 9 + i * 1.5, 8.3 + (i === 1 ? .5 : 0), { face: Math.PI, on: () => G.q <= 1, talk: null }));
  npc('serg', 'sergent', 25.7, -.9, { face: -Math.PI / 2, on: () => G.q <= 2, talk: null }); npc('baron', 'baron', 41, -14.7, { on: () => G.q <= 3, talk: null });
  for (const [x, z] of [[-43, 7], [-44.4, 6.4], [-24, 11.6]]) npc('p' + x, 'poule', x, z, { walk: 1, prompt: 'Caresser', solid: 0, talk: async () => { Son.joue('cot'); await talk([[null, pick(['Cot.', 'Cot cot. (Elle vous juge.)', 'Cot ? (Elle n’a rien vu, rien entendu, et ne parlera qu’à son avocat.)'])]]); } });
  say('g1', () => G.q === 0 ? ['Ah, Pip ! Le roi hurle depuis l’aube. On a dû mettre du coton dans les armures.', 'Entre donc. Et surtout, ne prononce PAS le mot « brioche ».'] : G.q === 4 ? ['C’est le cristal du four ! Vite, entre, il a commencé à manger les rideaux !'] : G.q === 5 ? ['Il chantonne. C’est presque pire.'] : ['Courage ! Et si tu croises le Baron, vise la moustache.']);
  say('g2', () => ['Halte ! Ah non, c’est toi. Passe, passe.', 'Je ne sens plus mes jambes, mais je garde. Je garde très fort.']);
  say('mamie', () => G.q >= 5 ? ['Tu as sauvé le goûter, mon petit. On fera une statue. En pâte d’amande.'] : ['Sans le cristal, plus un four ne chauffe. J’en suis à ma troisième tarte crue.', 'Les gélous, ça craint le feu. Et ce qui vole, ça craint la foudre. C’est ma mère qui le disait.', 'Et les vieilles stèles de pierre, il faut les lire ! Tout le cours est dessus. Ça aussi, c’est ma mère.']);
  say('noe', () => pick([['Plus tard je serai chevalier ! Ou alors poule.'], ['Le cristal bleu de la place, il soigne tout ! Même les genoux !'], ['J’ai vu un coffre au nord, juste avant la rivière. Mais maman veut pas que j’y aille.']]));
  say('peche', () => ['Chut… Tu fais peur aux poissons.', G.q < 2 ? 'Au nord de la forêt, il y a une clairière avec un coffre. Je dis ça, je dis rien.' : 'Les Groins, là-bas, ils ont horreur du froid. Un glaçon dans le dos, et plus personne.']);
  say('t1', () => ['Sa Majesté n’a rien mangé de moelleux depuis trois jours.']); say('t2', () => ['Il a lancé son sceptre sur le conseiller. Le conseiller est allé s’acheter un casque.']);
  byId('pont').talk = () => { const n = byId('pont'); return lines(n, G.q === 0 ? ['On ne passe pas ! Ordre du roi : tout aventurier passe d’abord se faire crier dessus.', 'Le château, c’est au nord de la place. Bon courage.'] : ['Ordre du roi, ordre du roi… Allez, file. Et reviens entier, c’est moi qui remplis les formulaires.'])(); };
  byId('zeb').talk = shop; byId('roi').talk = kingTalk; byId('fen').talk = kingTalk;
}
function followersSync() {
  followers.forEach(f => scene.remove(f.root)); followers = G.team.slice(1).map(h => { const m = makeAny(h.id); scene.add(m.root); return m; }); const p = player.root.position; trail = Array.from({ length: 60 }, (_, i) => ({ x: p.x, z: p.z + i * .06, r: Math.PI })); followers.forEach((f, i) => f.root.position.set(p.x, heightAt(p.x, p.z), p.z + 1 + i));
}
function applyState() { // remet le monde en accord avec l'avancement
  const op = G.q >= 1; byId('pont').place(op ? -14.4 : -13.4, op ? 9.2 : 7); byId('pont').model.root.rotation.y = op ? Math.PI : -Math.PI / 2; const open = G.q >= 3; world.gate.position.y = open ? -3 : .3; world.gate.visible = !open; world.gateCol.off = open; throne.crystal.visible = G.q >= 5;
  for (const n of npcs) { const v = !n.on || n.on(); if (n.model) n.model.root.visible = v; if (n.col) n.col.off = !v; } for (const [id] of CHESTS) chests[id].lid.rotation.x = G.chests.includes(id) ? -1.7 : 0;
  if (G.q >= 5) { const r = byId('roi').model; r.mood = 'happy'; r.pose = 'idle'; } else byId('roi').model.pose = 'angry'; crystals.forEach(c => 0); $('hq').innerHTML = `<b>${QUEST[G.q][0]}</b><span>${QUEST[G.q][1]}</span>`; hudTeam();
}
function hudTeam() { $('hteam').innerHTML = G.team.map(h => `<div><img src="${PORTRAIT[h.id]}" alt="${heroName(h.id)}"><span><small>N${h.lvl}</small>${bar(h.hp, stat(h, 'hp'), 'hp')}${bar(h.mp, stat(h, 'mp'), 'mp')}</span></div>`).join('') + `<p>${G.gold} écus</p>`; }
function spawnRoamers() { roam.forEach(r => scene.remove(r.model.root)); roam = ROAMERS.map(([x, z, ids]) => { const model = makeAny(ids[0] === 'groin' ? 'groin' : ids[0]); model.root.scale.multiplyScalar(.95); const r = { x, z, hx: x, hz: z, ids, model, t: rand(0, 3), dx: 0, dz: 0, a: rand(0, 6), boo: 0 }; scene.add(model.root); model.root.position.set(x, heightAt(x, z), z); return r; }); }
function setZone(z, x, zz) { G.zone = z; world.group.visible = z === 'ext'; throne.group.visible = z === 'trone'; for (const n of npcs) if (n.model) n.model.root.visible = n.zone === z && (!n.on || n.on()); crystals.forEach(c => c.visible = z === 'ext'); for (const k in chests) chests[k].visible = z === 'ext'; roam.forEach(r => r.model.root.visible = z === 'ext' && !r.dead); player.root.position.set(x, heightAt(x, zz), zz); player.root.rotation.y = z === 'ext' ? 0 : Math.PI; followersSync(); cp.x = x; cp.z = zz; $('mini').hidden = z !== 'ext'; Son.musique(z === 'ext' ? ambiance() : 'chateau'); }
const ambiance = () => G.zone === 'trone' ? 'chateau' : player.root.position.x > 27.5 ? 'sombre' : 'champ';

/* ---------- Événements ---------- */
async function event(f) { if (G.busy) return; G.busy++; keys = {}; mouse = null; if (joy) joyEnd(); player.speed = 0; try { await f(); } catch (e) { console.error(e); } G.busy--; G.focus = null; Dlg.close(); hudTeam(); }
async function warp(z, x, zz) { await iris(true); setZone(z, x, zz); await wait(.1); await iris(false); }
const look = (m, x, z) => { const p = m.root.position; m.want = Math.atan2(x - p.x, z - p.z); };
async function kingTalk() {
  const roi = byId('roi'), fen = byId('fen'), A = { roi: roi.model, fen: fen.model, pip: player, mira: followers[1] }; G.focus = { x: TX + .4, z: -4.6, zoom: .7 };
  { const p = player.root.position, x = p.x, z = p.z, tx = G.q === 5 || G.q === 0 || G.q === 4 ? TX - 1.5 : p.x, tz = tx === p.x ? p.z : -3.3; player.want = Math.atan2(tx - x, tz - z); player.speed = tx === x ? 0 : 4; await tween(.4, u => { p.x = lerp(x, tx, u); p.z = lerp(z, tz, u); }); player.speed = 0; look(player, TX, -6); }
  if (G.q === 0) {
    Battle.shake = 0; Son.joue('boum'); G.quake = .6;
    await talk([['roi', 'JE NE SUIS PAS CONTENT !'], ['pip', 'Votre Majesté m’a fait demander ?'], ['roi', 'On m’a volé le Cristal du Four ! Le cristal sacré ! Celui qui chauffe tous les fours du royaume !'], ['roi', 'Trois jours, Pip. Trois jours sans brioche tiède. Je trempe du pain SEC dans mon chocolat. Comme un ANIMAL.'], ['pip', 'C’est affreux. Qui a fait ça ?', 'normal'], ['roi', 'Le Baron Noirmoustache, évidemment ! Il s’est installé dans sa tour ridicule, à l’est, avec sa bande de cochons !'], ['roi', 'Alors tu vas y aller, et tu vas lui donner une BONNE LEÇON !'], ['fen', 'Majesté… une leçon de maths, alors. Il protège ses monstres avec des barrières de fonctions.'], ['roi', 'Des FONCTIONS ?! Images, antécédents, tout ça ?'], ['fen', 'Tout juste. Une barrière ne cède qu’aux bonnes réponses. Ensuite, on peut se battre normalement.'], ['roi', 'Parfait ! Je viendrais bien, mais j’ai… un rendez-vous. Avec ma couronne.'], ['fen', 'Je l’accompagne. Fenouil, mage blanc et premier en calcul mental, enchanté.', 'happy'], ['roi', 'Prenez aussi la petite Mirabelle. Elle s’entraîne en forêt, on voit la fumée d’ici. Et rapportez-moi ce CRISTAL !']], A);
    G.q = 1; G.team.push(newHero('fen', G.team[0].lvl)); G.items.potion = (G.items.potion || 0) + 3; G.gold += 60; Son.joue('niveau'); applyState(); fen.model.root.visible = false; followersSync(); toast('<b>Fenouil</b> rejoint l’équipe !'); toast('Le roi vous jette 3 potions et 60 écus à la figure.', 3.4); save();
  } else if (G.q === 4) {
    await talk([['pip', 'Majesté ! Le Cristal du Four !', 'happy'], ['roi', '…'], ['roi', 'Pose-le là. Doucement. DOUCEMENT !']], A); throne.crystal.visible = true; const p = new V3(TX + 3.4, 2.1, -6.4); fx.burst(p, { n: 50, color: ['#ffd75e', '#fff', '#ff9a2e'], shape: 1, s: .5, speed: 5, up: 3, g: 3, life: 1.2 }); Son.joue('lumiere'); await wait(1.2);
    roi.model.mood = 'happy'; roi.model.pose = 'idle';
    await talk([['roi', 'Ça chauffe… Ça SENT… Une brioche ! Elle est tiède ! Elle est MOELLEUSE !', 'happy'], ['mira', 'Il pleure ?', 'normal'], ['fen', 'Il a quelque chose dans l’œil. Une miette, sûrement.', 'happy'], ['roi', 'Mes héros ! Je n’ai qu’une chose à dire : apportez-moi donc le beur…'], ['garde', 'MAJESTÉ ! Le beurre ! On a volé tout le beurre du royaume !'], ['roi', '…', 'angry'], ['roi', 'JE NE SUIS PAS CONTENT !!!']], A);
    G.quake = .9; Son.joue('boum'); await wait(.8); G.q = 5; applyState(); roi.model.mood = 'angry'; roi.model.pose = 'angry'; save(); await iris(true, .8); await ending(); await iris(false);
  } else if (G.q === 5) await talk([['roi', 'Le BEURRE, Pip. Trouvez-moi une piste. En attendant, brioche pour tout le monde.', 'angry']], A);
  else await talk([['roi', pick(['Vous êtes encore LÀ ?! Il n’est pas ici, le Baron !', 'Est-ce que je sens la brioche ? NON ! Alors en route !', 'Trois jours ! TROIS !'])]], A);
}
async function ending() {
  Son.musique('titre'); const w = $('fin'), lv = Math.max(...G.team.map(h => h.lvl)); w.innerHTML = `<div><h2>Monde 1 terminé !</h2><p>Le royaume a retrouvé ses brioches. Il lui manque le beurre.<br>Dans les Monts Triangles, quelqu’un ricane en tartinant.</p><ul><li><b>${lv}</b>niveau atteint</li><li><b>${G.wins}</b>combats gagnés</li><li><b>${G.chests.length}/${CHESTS.length}</b>coffres ouverts</li></ul><p class="port">${G.team.map(h => `<img src="${PORTRAIT[h.id]}" alt="${heroName(h.id)}">`).join('')}</p>${carnet()}</div>`; const l = el('div', 'list', '', w.firstChild); w.classList.add('on'); await choose(l, [{ html: 'Continuer à explorer' }, { html: 'Voir la carte des mondes' }], { cancel: false }).then(async i => { if (i === 1) await carteMondes(); }); w.classList.remove('on'); Son.musique('chateau');
}
async function miraEvent() {
  const m = byId('mira'), A = { mira: m.model, pip: player, fen: followers[0] }; G.focus = { x: 10.5, z: 7.8, zoom: .72 }; look(player, 10.5, 7);
  await talk([['mira', 'Reculez, bande de flans ! J’ai fait magie noire première langue !', 'angry'], ['fen', 'C’est Mirabelle ! Elle est encerclée !'], ['mira', 'Je ne suis PAS encerclée. J’ai juste des ennemis dans toutes les directions.'], ['pip', 'À l’attaque !', 'angry']], A); player.mood = 'normal';
  if (await fight(['gelou', 'geloub', 'gelou'], { biome: 'foret', noflee: true }) !== 'win') return lost(); G.wins++; G.q = 2; for (const n of npcs) if (n.on && !n.on() && n.model) n.model.root.visible = ['mira'].includes(n.id); Son.musique('champ'); await iris(false); m.model.pose = 'idle'; m.model.mood = 'happy'; m.want = 0;
  await talk([['mira', 'J’avais la situation parfaitement en main. Il me manquait juste un antécédent.', 'happy'], ['pip', 'Le roi veut qu’on donne une bonne leçon au Baron Noirmoustache.', 'normal'], ['mira', 'Je peux lancer des boules de feu ?'], ['pip', 'Beaucoup.', 'happy'], ['mira', 'Je prends mon chapeau. Ah non, je l’ai déjà.', 'happy']], A); player.mood = 'normal';
  G.team.push(newHero('mira', Math.max(...G.team.map(h => h.lvl)))); Son.joue('niveau'); applyState(); followersSync(); toast('<b>Mirabelle</b> rejoint l’équipe !'); save();
}
async function gateEvent() {
  const s = byId('serg'), A = { sergent: s.model, pip: player, fen: followers[0], mira: followers[1] }; G.focus = { x: 24.8, z: -.6, zoom: .78 }; look(player, 26, -.9);
  await talk([['sergent', 'Groin ! On ne passe pas ! Ici commence le domaine du grand Baron Noirmoustache !'], ['mira', 'Oh, un jambon qui parle.', 'happy'], ['sergent', 'JAMBON ?! Soldat ! On m’a traité de charcuterie !'], ['fen', 'Sa barrière est plus épaisse. Et quand il gratte le sol, protégez-vous. Et il a horreur de la glace.', 'normal']], A);
  if (await fight(['groin', 'sergent'], { biome: 'foret', barriere: 4, music: 'boss', noflee: true, intro: 'Le Sergent Groin-Groin garde la porte !' }) !== 'win') return lost(); G.wins++; Son.musique('champ'); await iris(false); s.model.pose = 'ko';
  await talk([['sergent', 'Groin… J’ouvre, j’ouvre… Dites au Baron que j’ai été très courageux…']], A); Son.joue('boum'); G.quake = .4; await tween(1.2, u => world.gate.position.y = .3 - u * 3.2); await wait(.2); G.q = 3; applyState(); toast('La porte est ouverte !'); save();
}
async function bossEvent() {
  const b = byId('baron'), A = { baron: b.model, pip: player, fen: followers[0], mira: followers[1] }; G.focus = { x: 41, z: -13.4, zoom: .85 }; look(player, 41, -14.7); Son.musique('sombre');
  await talk([['baron', 'Tiens, tiens. Le roi m’envoie ses marmots.'], ['pip', 'Rends le Cristal du Four, moustachu !', 'angry'], ['baron', 'Jamais ! Savez-vous le temps qu’il faut pour friser une moustache pareille ? Il me fallait un four à MA taille !'], ['mira', 'Il a volé le cristal… pour faire sa mise en plis ?'], ['baron', 'C’est un BRUSHING, inculte ! Et ma barrière à moi est la plus solide du royaume !'], ['fen', 'La lumière, ça marche bien sur les moustaches sombres. Je dis ça.', 'normal']], A); player.mood = 'normal';
  if (await fight(['baron'], { biome: 'sombre', barriere: 5, music: 'boss', noflee: true, intro: 'Le Baron Noirmoustache frise de colère !' }) !== 'win') return lost(); G.wins++; Son.musique('sombre'); await iris(false); b.model.pose = 'ko'; b.model.setWeapon(null);
  await talk([['baron', 'Ma moustache… Elle est toute… plate…'], ['pip', 'Et voilà la leçon. Avec corrigé détaillé.', 'happy'], ['baron', 'Reprenez votre cristal… Mais méfiez-vous… Ce n’est pas moi qui ai pris le b…'], ['mira', 'Le quoi ?', 'normal'], ['fen', 'Il s’est endormi. Ça ne devait pas être important.', 'happy']], A); player.mood = 'normal';
  const c = makeCrystal(['#ffb02e', '#fff0a8'], .7); c.position.set(41, 1, -13); scene.add(c); Son.joue('coffre'); fx.burst(new V3(41, 2, -13), { n: 40, color: ['#ffd75e', '#fff'], shape: 1, s: .45, speed: 4, up: 3 }); const p = player.root.position; await tween(1.6, u => { c.update(TIME.value); c.position.y = 1 + Math.sin(u * 3.14) * 1; c.position.x = lerp(41, p.x, u); c.position.z = lerp(-13, p.z, u); }, E.io); scene.remove(c); player.pose = 'win'; toast('<b>Cristal du Four</b> récupéré !'); await wait(1.3); player.pose = 'idle'; G.q = 4; applyState();
  const i = await ask('Rentrer au château tout de suite ?', ['Oui, en courant', 'Non, je me promène encore']); if (i === 0) { await iris(true); setZone('ext', -34, -8); await iris(false); } save();
}
async function lost() { setZone('ext', -29.5, 2.4); applyState(); Son.musique('champ'); await iris(false); toast('Un petit somme près du cristal, et ça repart.'); save(); }
async function ask(q, o) { $('ask').innerHTML = `<p>${q}</p>`; const l = el('div', 'list', '', $('ask')); $('ask').classList.add('on'); const i = await choose(l, o.map(html => ({ html })), { cancel: false }); $('ask').classList.remove('on'); return i; }
async function useCrystal(c) { G.team.forEach(h => { h.hp = stat(h, 'hp'); h.mp = stat(h, 'mp'); }); Son.joue('soin'); const p = c.position; fx.burst(new V3(p.x, p.y + 1.5, p.z), { n: 36, color: ['#a8f3ff', '#fff', '#5fd0ff'], shape: 1, s: .4, speed: 3.5, up: 2, g: 2, life: 1 }); spawnRoamers(); hudTeam(); const ok = save(); toast(ok ? 'Équipe soignée, partie sauvegardée.' : 'Équipe soignée. (Sauvegarde impossible dans ce navigateur.)'); await wait(.5); }
async function openChest(id, m, c) {
  Son.joue('coffre'); G.chests.push(id); await tween(.45, u => m.lid.rotation.x = -1.7 * u, E.back); fx.burst(m.position.clone().setY(m.position.y + .8), { n: 26, color: ['#ffd75e', '#fff'], shape: 1, s: .35, speed: 3, up: 3 }); let t; if (c.item) { G.items[c.item] = (G.items[c.item] || 0) + c.q; t = `${ITEMS[c.item].n} ×${c.q}`; } else if (c.gold) { G.gold += c.gold; t = c.gold + ' écus'; } else { G.gear.push(c.gear); t = `${GEAR[c.gear].n} (${GEAR[c.gear].d})`; } toast(`Trouvé : <b>${t}</b>`); await wait(.4); save();
}
async function shop() {
  const z = byId('zeb'); await talk([['zeb', pick(['Bienvenue chez Zébulon ! Tout est neuf, sauf ce qui ne l’est pas.', 'Des potions, des épées, des gilets tricotés par ma tante !'])]], { zeb: z.model }); const w = $('panel'); let last = 0;
  for (; ;) {
    const L = [...['potion', 'ether', 'plume'].map(k => [k, ITEMS[k], 0]), ...Object.keys(GEAR).filter(k => !G.gear.includes(k)).map(k => [k, GEAR[k], 1])]; w.innerHTML = `<header><h2>Chez Zébulon</h2><b>${G.gold} écus</b></header>`; const l = el('div', 'list', '', w), d = el('p', 'desc', '', w), f = el('div', 'list foot', '', w); w.classList.add('on'); const bk = el('button', 'opt', 'Quitter la boutique', f); bk.onclick = () => UI.stack[UI.stack.length - 1].key('back');
    const i = await choose(l, L.map(([k, o, g]) => ({ html: `<span>${o.n}</span><small>${g ? '' : 'en stock : ' + (G.items[k] || 0)}</small><em>${o.price}</em>`, off: G.gold < o.price })), { start: last, focus: n => d.textContent = L[n][1].d }); if (i < 0) break; last = i; const [k, o, g] = L[i]; G.gold -= o.price; Son.joue('coffre'); if (g) { G.gear.push(k); toast(`Équipé : <b>${o.n}</b>`); } else G.items[k] = (G.items[k] || 0) + 1;
  }
  w.classList.remove('on'); save(); await talk([['zeb', 'Ni repris, ni échangé, ni remboursé ! Bonne aventure !']], { zeb: z.model });
}
/* Réussite par notion : le professeur (ou l'élève) voit d'un coup d'œil ce qui reste à revoir */
function carnet() { const F = MONDE1.familles, S = G.stats || {}, L = Object.keys(F).filter(k => S[k] && S[k][1]); return L.length ? `<div class="carnet">${L.map(k => `<p><span>${F[k]}</span>${bar(S[k][0], S[k][1], S[k][0] / S[k][1] < .6 ? 'boss' : 'hp')}<b>${S[k][0]}/${S[k][1]}</b></p>`).join('')}</div>` : ''; }
async function lecon(i) { const w = $('panel'), [t, h] = MONDE1.lecons[i]; w.innerHTML = `<header><h2>${t}</h2></header><div class="feuille cours">${typeof h === 'function' ? h() : h}</div>`; w.classList.add('on'); w.scrollTop = 0; await choose(el('div', 'list', '', w), [{ html: 'Compris' }]); w.classList.remove('on'); }
async function rappels() { const w = $('panel'); for (; ;) { w.innerHTML = '<header><h2>Rappels de cours</h2></header>'; w.classList.add('on'); const i = await choose(el('div', 'list', '', w), [...MONDE1.lecons.map(l => ({ html: l[0] })), { html: 'Retour' }]); if (i < 0 || i === MONDE1.lecons.length) return; await lecon(i); } }
/* Machine à fonction : on y met un nombre, elle rend son image */
const MACHINES = { m1: ['f', 0, 2, 1], m2: ['g', 0, 3, -4], m3: ['h', 1, 0, -2] };
async function machine(id, m) {
  const [f, a, b, c] = MACHINES[id], w = $('panel'); for (; ;) {
    w.innerHTML = `<header><h2>Machine à fonction</h2></header><p class="desc">Quel nombre mets-tu dans la machine <i>${f}</i> ?</p>`; w.classList.add('on'); const N = [-2, -1, 0, 1, 2, 3, 4, 5], l = el('div', 'list quatre', '', w), i = await choose(l, [...N.map(n => ({ html: fr(n) })), { html: 'Partir' }], { cols: 4 }); w.classList.remove('on'); if (i < 0 || i === N.length) return;
    const x = N[i], y = a * x * x + b * x + c; Son.joue('swing'); await tween(.7, u => { m.scale.set(1 + Math.sin(u * 40) * .05, 1 + Math.cos(u * 40) * .06, 1); }); m.scale.set(1, 1, 1); fx.burst(m.position.clone().setY(m.position.y + 1.2), { n: 16, color: ['#ffd75e', '#8fd8ff'], shape: 1, s: .3, speed: 3 }); Son.joue('juste');
    w.innerHTML = `<header><h2>${fDe(f, x)} = ${fr(y)}</h2></header><div class="feuille cours"><p class="ex"><b class="an">${fr(x)}</b> → <i>${f}</i> → <b class="im">${fr(y)}</b></p><p>L’image de ${fr(x)} est ${fr(y)}, et ${fr(x)} est un antécédent de ${fr(y)}.</p><p>Devine la formule ! ${id === 'm3' ? 'Essaie donc 2 puis −2…' : 'Regarde ce qui change quand tu ajoutes 1 au départ.'}</p></div>`; w.classList.add('on'); const j = await choose(el('div', 'list', '', w), [{ html: 'Un autre nombre' }, { html: 'Voir la formule' }, { html: 'Partir' }]);
    if (j === 1) { w.innerHTML = `<header><h2>${fDe(f, X)} = ${expr(a, b, c)}</h2></header><div class="feuille cours"><p class="ex">${fDe(f, x)} = ${etapes(a, b, c, x)} = <b class="im">${fr(y)}</b></p></div>`; await choose(el('div', 'list', '', w), [{ html: 'D’accord' }]); } w.classList.remove('on'); if (j === 2 || j < 0) return;
  }
}
async function menu() {
  const w = $('panel'); let last = 0; Son.joue('ok');
  for (; ;) {
    w.innerHTML = `<header><h2>Équipe</h2><b>${G.gold} écus</b></header><div class="cards">${G.team.map(h => `<article><img src="${PORTRAIT[h.id]}" alt=""><div><h3>${heroName(h.id)}</h3><p>${HEROES[h.id].job}, niveau ${h.lvl}</p><p>PV ${h.hp}/${stat(h, 'hp')} ${bar(h.hp, stat(h, 'hp'), 'hp')}</p><p>PM ${h.mp}/${stat(h, 'mp')} ${bar(h.mp, stat(h, 'mp'), 'mp')}</p><p class="s">Att ${stat(h, 'atk')}, Mag ${stat(h, 'mag')}, Déf ${stat(h, 'def')}, Vit ${stat(h, 'spd')}</p><p class="s">Niveau suivant : ${xpFor(h.lvl) - h.xp} XP</p></div></article>`).join('')}</div>${G.gear.length ? `<p class="desc">Équipement : ${G.gear.map(g => GEAR[g].n).join(', ')}</p>` : ''}`;
    const l = el('div', 'list two', '', w); w.classList.add('on'); const c = await choose(l, [{ html: 'Utiliser un objet', off: !Object.values(G.items).some(v => v > 0) }, { html: 'Commandes' }, { html: Son.muet ? 'Remettre le son' : 'Couper le son' }, { html: 'Reprendre' }, { html: 'Rappels de cours' }, { html: 'Mes progrès en maths' }, { html: 'Comment se battre' }], { start: last, cols: 2 }); if (c < 0 || c === 3) break; last = c;
    if (c === 2) Son.coupe(!Son.muet);
    if (c === 4) await rappels();
    if (c === 6) await tutoriel(0, TUTO.length);
    if (c === 5) { w.innerHTML = `<header><h2>Mes progrès</h2></header>${carnet() || '<p class="desc">Brise ta première barrière pour remplir cette page.</p>'}`; await choose(el('div', 'list', '', w), [{ html: 'Retour' }]); }
    if (c === 1) { w.innerHTML = '<header><h2>Commandes</h2></header><dl><dt>Se déplacer</dt><dd>Flèches, ZQSD, ou garder la souris enfoncée</dd><dt>Parler, valider</dt><dd>Entrée, Espace ou E</dd><dt>Menu, retour</dt><dd>Échap ou X</dd><dt>Au doigt</dt><dd>Glisser pour marcher, toucher les bulles pour agir</dd></dl><p class="desc">Les monstres se voient sur la carte : on peut les contourner. Les cristaux bleus soignent et sauvegardent.</p>'; await choose(el('div', 'list', '', w), [{ html: 'Compris' }]); }
    if (c === 0) for (; ;) {
      const I = Object.keys(ITEMS).filter(k => G.items[k] > 0); if (!I.length) break; w.innerHTML = '<header><h2>Objets</h2></header>'; const li = el('div', 'list', '', w), d = el('p', 'desc', '', w), i = await choose(li, [...I.map(k => ({ html: `<span>${ITEMS[k].n}</span><em>×${G.items[k]}</em>`, off: ITEMS[k].t === 'ko' })), { html: 'Retour' }], { focus: n => d.textContent = I[n] ? ITEMS[I[n]].d : '' }); if (i < 0 || i === I.length) break; const o = ITEMS[I[i]]; let T = G.team;
      if (o.t === 'allie') { w.innerHTML = `<header><h2>${o.n} pour qui ?</h2></header>`; const j = await choose(el('div', 'list', '', w), G.team.map(h => ({ html: `<span>${heroName(h.id)}</span><small>PV ${h.hp}/${stat(h, 'hp')}</small><small>PM ${h.mp}/${stat(h, 'mp')}</small>` }))); if (j < 0) continue; T = [G.team[j]]; } T.forEach(h => { if (o.hp) h.hp = Math.min(stat(h, 'hp'), h.hp + o.hp); if (o.mp) h.mp = Math.min(stat(h, 'mp'), h.mp + o.mp); }); G.items[I[i]]--; Son.joue('soin'); toast(`${o.n} : ${T.map(h => heroName(h.id)).join(', ')} ${T.length > 1 ? 'vont' : 'va'} mieux.`);
    }
  }
  w.classList.remove('on');
}

/* ---------- Boucle d'exploration ---------- */
let near = null;
function input() {
  let x = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), z = (keys.down ? 1 : 0) - (keys.up ? 1 : 0), k = 1; if (joy) { x = joy.dx; z = joy.dy; } else if (mouse && !x && !z) { const p = player.root.position, v = p.clone().project(cam), mx = (mouse.x / innerWidth * 2 - 1 - v.x) * innerWidth, mz = -(-(mouse.y / innerHeight) * 2 + 1 - v.y) * innerHeight; if (Math.hypot(mx, mz) > 46) { x = mx; z = mz * 1.3; } } const l = Math.hypot(x, z); if (joy) k = Math.min(1, l / 34); return l > .01 ? [x / l * k, z / l * k] : [0, 0];
}
function updateMap(dt) {
  const p = player.root.position, zone = G.zone; if (!G.busy) {
    const [ix, iz] = input(), sp = 5.6; player.speed = Math.hypot(ix, iz) * sp; if (player.speed > .1) { const q = { x: p.x, z: p.z }; moveEntity(q, ix * sp * dt, iz * sp * dt, zone); p.x = q.x; p.z = q.z; player.want = Math.atan2(ix, iz); trail.unshift({ x: p.x, z: p.z, r: player.want }); trail.length = Math.min(trail.length, 400); G.steps += player.speed * dt; if (G.steps > 1.1) { G.steps = 0; fx.burst(new V3(p.x, p.y + .1, p.z), { n: 3, color: '#fff6e0', s: .22, speed: .7, up: .6, g: .5, life: .45, spread: .1 }); } }
    G.safe -= dt;
  }
  p.y = damp(p.y, heightAt(p.x, p.z), 18, dt); if (player.want !== undefined) player.root.rotation.y = dampAngle(player.root.rotation.y, player.want, 14, dt); player.update(dt);
  // Compagnons en file indienne, sur les traces du héros
  followers.forEach((f, i) => { let need = 1.25 * (i + 1), k = 0, ax = p.x, az = p.z; while (k < trail.length - 1) { const d = Math.hypot(trail[k].x - ax, trail[k].z - az); if (d >= need) break; need -= d; ax = trail[k].x; az = trail[k].z; k++; } const t = trail[k], q = f.root.position, ox = q.x, oz = q.z; q.x = damp(q.x, t.x, 12, dt); q.z = damp(q.z, t.z, 12, dt); q.y = damp(q.y, heightAt(q.x, q.z), 18, dt); f.speed = Math.min(6, Math.hypot(q.x - ox, q.z - oz) / Math.max(dt, .001)); if (f.speed < .4) f.speed = 0; else f.root.rotation.y = dampAngle(f.root.rotation.y, Math.atan2(q.x - ox, q.z - oz), 12, dt); f.update(dt); });
  // Habitants
  near = null; let nd = 9; for (const n of npcs) {
    if (n.zone !== zone || (n.on && !n.on())) continue; const d = Math.hypot(n.x - p.x, n.z - p.z); if (n.model) {
      if (n.walk && !G.busy) { n.wt = (n.wt || 0) - dt; if (n.wt < 0) { n.wt = rand(1, 3.5); const a = rand(0, 6.28); n.hx = n.hx || n.x; n.hz = n.hz || n.z; n.v = Math.random() < .5 && d > 2 ? [Math.sin(a), Math.cos(a)] : null; if (n.v && Math.hypot(n.x + n.v[0] * 2 - n.hx, n.z + n.v[1] * 2 - n.hz) > 3.4) n.v = null; } if (n.v) { const q = { x: n.x, z: n.z }; if (n.col) n.col.off = true; moveEntity(q, n.v[0] * dt * 1.6, n.v[1] * dt * 1.6, zone); if (n.col) n.col.off = false; n.place(q.x, q.z); n.want = Math.atan2(n.v[0], n.v[1]); n.model.speed = 1.6; } else n.model.speed = 0; } else n.model.speed = 0;
      if (n.want !== undefined) n.model.root.rotation.y = dampAngle(n.model.root.rotation.y, n.want, 9, dt); if (d < 24) n.model.update(dt);
    } if (n.talk && d < n.r && d < nd) { nd = d; near = n; }
  }
  // Monstres visibles
  if (zone === 'ext') for (const r of roam) {
    if (r.dead) { r.dead -= dt; if (r.dead <= 0 && Math.hypot(r.hx - p.x, r.hz - p.z) > 16) { r.dead = 0; r.x = r.hx; r.z = r.hz; r.model.root.visible = true; } else r.dead = Math.max(r.dead, .01); continue; } const d = Math.hypot(r.x - p.x, r.z - p.z); if (d > 26) continue; const chase = d < 4.6 && !G.busy && G.safe <= 0 && G.q > 0; if (!G.busy) { r.t -= dt; if (chase) { if (!r.boo) { r.boo = 1; const v = project(r.x, r.model.root.position.y + r.model.h + .3, r.z); const e = el('div', 'dmg tag', '!', $('float')); e.style.left = v[0] + 'px'; e.style.top = v[1] + 'px'; tween(.8).then(() => e.remove()); } r.a = Math.atan2(p.x - r.x, p.z - r.z); r.go = 2.7; } else { r.boo = 0; if (r.t < 0) { r.t = rand(1, 3); r.go = Math.random() < .6 ? 1.2 : 0; r.a = Math.hypot(r.x - r.hx, r.z - r.hz) > 4 ? Math.atan2(r.hx - r.x, r.hz - r.z) : rand(0, 6.28); } } const q = { x: r.x, z: r.z }; if (r.go && !(Math.abs(q.x + 7.6) < 7 && r.hx > -4 && Math.sin(r.a) < 0)) moveEntity(q, Math.sin(r.a) * r.go * dt, Math.cos(r.a) * r.go * dt, 'ext'); r.x = q.x; r.z = q.z; }
    r.model.speed = G.busy ? 0 : r.go || 0; const g = r.model.root; g.position.set(r.x, heightAt(r.x, r.z), r.z); g.rotation.y = dampAngle(g.rotation.y, r.a, 7, dt); r.model.update(dt);
    if (d < .95 && !G.busy && G.safe <= 0) { event(async () => { const b = r.x > 27 ? 'sombre' : r.x > 4 ? 'foret' : 'plaine', res = await fight(r.ids, { biome: b }); if (res === 'lose') return lost(); if (res === 'win') { G.wins++; r.dead = 75; g.visible = false; } G.safe = res === 'flee' ? 3 : 1.2; Son.musique(ambiance()); await iris(false); save(); }); break; }
  }
  // Déclencheurs du scénario
  if (!G.busy) {
    const at = (x, z, d) => Math.hypot(p.x - x, p.z - z) < d; if (zone === 'ext') { if (Math.abs(p.x + 34) < 1.3 && p.z < -12.6) event(() => warp('trone', TX, 8.2)); else if (G.q === 1 && at(10.5, 8, 4.4)) event(miraEvent); else if (G.q === 2 && at(25.7, -.9, 3.2)) event(gateEvent); else if (G.q === 3 && at(41, -14.7, 4)) event(bossEvent); else Son.musique(ambiance()); } else if (p.z > 9.1) event(() => warp('ext', -34, -10.8));
  }
  const P = $('prompt'); if (near && !G.busy) { const v = project(near.x, heightAt(near.x, near.z) + near.h + (near.up || 0), near.z); P.hidden = false; P.textContent = near.prompt; P.style.left = v[0] + 'px'; P.style.top = v[1] + 'px'; } else P.hidden = true;
  const T = questTarget(); arrow.visible = !!T && !G.busy; if (T) { arrow.position.set(T[0], heightAt(T[0], T[1]) + T[2] + Math.sin(TIME.value * 4) * .16, T[1]); arrow.rotation.y = TIME.value * 2; } if (zone === 'ext') { if (world.anims) world.anims.forEach(f => f(TIME.value, dt, fx)); crystals.forEach(c => c.update(TIME.value)); } else throne.crystal.update(TIME.value);
}
const project = (x, y, z) => { const v = new V3(x, y, z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
function interact() { if (!near || G.busy) return; const n = near; event(async () => { if (n.model && n.kind !== 'poule' && n.id !== 'roi') { n.old = n.model.root.rotation.y; look(n.model, player.root.position.x, player.root.position.z); n.want = n.model.want; } look(player, n.x, n.z); if (n.id !== 'roi' && n.id !== 'fen') G.focus = { x: (n.x + player.root.position.x) / 2, z: (n.z + player.root.position.z) / 2, zoom: .72 }; await n.talk(); if (n.old !== undefined && !n.walk) n.want = n.old; }); }
function camera(dt) {
  const as = innerWidth / innerHeight, base = (as < 1 ? 1.12 : 1) * (G.zone === 'trone' ? .88 : 1), t = TIME.value;
  if (G.mode === 'title') { const a = Math.sin(t * .07) * .5 + .25, r = as < 1 ? 38 : 30; cam.position.set(-34 + Math.sin(a) * r, 10.5 + Math.sin(t * .1), -6 + Math.cos(a) * r); cam.lookAt(-34 + (as < 1 ? 0 : -5), as < 1 ? 6 : 4.6, -9); light(-34, -4, 0, 1.5); return; }
  const p = player.root.position, F = G.focus, k = G.busy ? 3.6 : 7; cp.x = damp(cp.x, F ? F.x : p.x, k, dt); cp.z = damp(cp.z, F ? F.z : p.z, k, dt); cp.y = damp(cp.y, F ? heightAt(F.x, F.z) : p.y, 4, dt); cp.zoom = damp(cp.zoom, F ? F.zoom * (as < 1 ? 1.15 : 1) : 1, 3, dt); G.quake = damp(G.quake || 0, 0, 4, dt);
  const d = 17.5 * cp.zoom * base, q = CALM ? 0 : G.quake; cam.position.set(cp.x + rand(-q, q) * .4, cp.y + 1 + d * .6 + rand(-q, q) * .4, cp.z + d * .79); cam.lookAt(cp.x, cp.y + (F ? .55 : .9), cp.z - .2);
  zoneNow = damp(zoneNow, G.zone === 'ext' ? smooth(25.5, 31, cp.x) : 0, 3, dt); light(cp.x, cp.z, zoneNow, 1);
}
const cA = new THREE.Color(), cB = new THREE.Color();
function light(x, z, k, s) {
  sun.position.set(x - 9, 22, z + 11); sun.target.position.set(x, 0, z - 1); const c = sun.shadow.camera; if (c.right !== 20 * s) { c.right = c.top = 20 * s; c.left = c.bottom = -20 * s; c.updateProjectionMatrix(); }
  sun.color.copy(cA.set('#fff2d8')).lerp(cB.set('#ffb0e0'), k); hemi.color.copy(cA.set('#ffffff')).lerp(cB.set('#d8b8ff'), k); hemi.intensity = lerp(.72, .68, k); const tr = G.zone === 'trone' && G.mode !== 'title'; scene.fog.color.copy(cA.set(tr ? '#4a3578' : '#a8e2ff')).lerp(cB.set('#7a54a8'), k); scene.fog.near = lerp(G.mode === 'title' ? 50 : 26, 20, k); scene.fog.far = lerp(G.mode === 'title' ? 130 : 80, 58, k); scene.background = tr || k > .02 ? scene.fog.color : scene.skyDay; world.water.uniforms.tint.value.copy(cA.set('#fff')).lerp(cB.set('#b08ae0'), k);
}
function miniDraw() {
  if (G.zone !== 'ext' || G.mode !== 'map') return; const c = mini, W = c.canvas.width, H = c.canvas.height, X = x => (x / MW + .5) * W, Z = z => (z / MD + .5) * H; c.fillStyle = '#5cc4ea'; c.fillRect(0, 0, W, H); if (!world.mm) { const m = document.createElement('canvas'); m.width = W; m.height = H; const x = m.getContext('2d'); x.drawImage(world.map, 0, 0, W, H); const im = x.getImageData(0, 0, W, H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (ground((i / W - .5) * MW, (j / H - .5) * MD) < -.3 && !onBridge((i / W - .5) * MW, (j / H - .5) * MD)) im.data[(j * W + i) * 4 + 3] = 0; x.putImageData(im, 0, 0); x.fillStyle = '#5a77c9'; x.fillRect(X(-39), Z(-20), 20, 10); x.fillStyle = '#4a2f7a'; x.fillRect(X(38.5), Z(-21), 10, 9); x.fillStyle = '#6a5a88'; for (let z = -30; z < 30; z += 2) if (Math.abs(z + .9) > 3) x.fillRect(X(26), Z(z), 5, 4); world.mm = m; } c.drawImage(world.mm, 0, 0);
  const dot = (x, z, r, f) => { c.beginPath(); c.arc(X(x), Z(z), r, 0, 7); c.fillStyle = f; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); }; crystals.forEach(k => { c.fillStyle = '#18a0f0'; c.save(); c.translate(X(k.position.x), Z(k.position.z)); c.rotate(.785); c.fillRect(-4, -4, 8, 8); c.restore(); }); const t = questTarget(); if (t) dot(t[0], t[1], 5 + Math.sin(TIME.value * 5) * 1.5, '#ffb02e'); const p = player.root.position; dot(p.x, p.z, 5, '#e8384f');
}
let last = 0, frame = 0;
function step(dt) {
  TIME.value += dt; Tw.update(dt); Dlg.update(dt); if (G.mode === 'battle' && Battle.on) { Battle.update(dt); return [Battle.scene, Battle.cam, Battle.scene.fx]; }
  if (G.mode === 'title') { world.anims.forEach(f => f(TIME.value, dt, fx)); crystals.forEach(c => c.update(TIME.value)); npcs.forEach(n => n.model && n.zone === 'ext' && n.x < -10 && n.model.update(dt)); } else updateMap(dt); fx.update(dt); camera(dt); return [scene, cam, fx];
}
function draw(s) { s[2].m.uniforms.k.value = R3.domElement.height / (2 * Math.tan(s[1].fov * Math.PI / 360)); R3.render(s[0], s[1]); if (frame++ % 4 === 0) miniDraw(); }
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; draw(step(dt)); }
function resize() { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.6 : 2); R3.setPixelRatio(pr); R3.setSize(w, h, false); cam.aspect = w / h; cam.fov = 33; cam.updateProjectionMatrix(); if (Battle.cam) { Battle.cam.aspect = w / h; Battle.cam.setViewOffset(w, h, 0, h * (w < 700 ? .14 : .07), w, h); Battle.cam.updateProjectionMatrix(); } }

/* ---------- Commandes ---------- */
const KEY = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'ok', NumpadEnter: 'ok', Space: 'ok', KeyE: 'ok', Escape: 'menu', KeyX: 'back', Backspace: 'back' };
addEventListener('keydown', e => { const top = UI.stack[UI.stack.length - 1]; if (top && top.raw && !e.metaKey && !e.ctrlKey && !e.altKey && top.raw(e)) { e.preventDefault(); return; } const k = KEY[e.code]; if (!k || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); Son.init(); if (UI.open) { if (!e.repeat || k !== 'ok') UI.key(k); return; } if (k === 'ok') { if (!e.repeat) interact(); } else if (k === 'menu' || k === 'back') openMenu(); else keys[k] = 1; });
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) keys[k] = 0; }); addEventListener('blur', () => { keys = {}; mouse = null; });
const openMenu = () => { if (G.mode === 'map' && !G.busy) event(menu); };
function joyEnd() { joy = null; $('joy').hidden = true; }
{
  const c = $('game'); c.addEventListener('pointerdown', e => { Son.init(); if (UI.open) { if (Dlg.on) Dlg.h.key('ok'); return; } if (G.mode !== 'map' || G.busy) return; try { c.setPointerCapture(e.pointerId); } catch (_) { } if (e.pointerType === 'mouse') mouse = { x: e.clientX, y: e.clientY }; else { joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; const j = $('joy'); j.hidden = false; j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.firstElementChild.style.transform = ''; } });
  c.addEventListener('pointermove', e => { if (mouse) { mouse.x = e.clientX; mouse.y = e.clientY; } if (joy && e.pointerId === joy.id) { joy.dx = e.clientX - joy.x; joy.dy = e.clientY - joy.y; const l = Math.hypot(joy.dx, joy.dy), m = Math.min(1, 44 / (l || 1)); $('joy').firstElementChild.style.transform = `translate(${joy.dx * m}px,${joy.dy * m}px)`; if (l < 7) joy.dx = joy.dy = 0; } }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { mouse = null; if (joy) joyEnd(); });
  $('prompt').onclick = interact; $('bmenu').onclick = () => { Son.init(); openMenu(); }; $('bson').onclick = () => { Son.init(); Son.coupe(!Son.muet); $('bson').setAttribute('aria-pressed', Son.muet); $('bson').textContent = Son.muet ? 'Son coupé' : 'Son'; }; for (const b of document.querySelectorAll('button')) b.addEventListener('mousedown', e => e.preventDefault());
}

/* ---------- Départ ---------- */
function start(s) {
  Object.assign(G, { zone: 'ext', q: 0, team: [], items: { potion: 2 }, gear: [], gold: 30, chests: [], wins: 0, stats: {}, tuto: 0 }, s ? { stats: s.stats || {}, tuto: s.tuto || 0, q: s.q, items: s.items, gear: s.gear, gold: s.gold, chests: s.chests, wins: s.wins || 0, team: s.team } : {}); if (!s) G.team = [newHero('pip', 1)];
  if (!player) { player = makeAny('pip'); const sil = new THREE.MeshBasicMaterial({ color: '#4a6ae8', depthFunc: THREE.GreaterDepth, depthWrite: false }); const L = []; player.root.traverse(o => { if (o.isMesh && !o.isOutline && o.material === player.mat) L.push(o); }); player.root.traverse(o => { if (o.isMesh && o.renderOrder === 0) o.renderOrder = 2; }); L.forEach(o => { const m = new THREE.Mesh(o.geometry, sil); m.renderOrder = 1; o.add(m); }); scene.add(player.root); }
  G.mode = 'map'; setZone('ext', s ? s.x : -34, s ? s.z : 7.4); player.want = Math.PI; applyState(); spawnRoamers(); $('hud').classList.remove('off'); cp.zoom = 1;
}
async function title() {
  G.mode = 'title'; Son.musique('titre'); const s = load(), l = $('tmenu'); $('title').classList.add('on'); const o = [...(s ? [{ html: 'Continuer' }, { html: 'Nouvelle partie' }] : [{ html: 'Commencer l’aventure' }]), { html: 'Carte des mondes' }]; let i; while ((i = await choose(l, o, { cancel: false })) === o.length - 1) { Son.init(); await carteMondes(); } Son.init(); await iris(true, .6); $('title').classList.remove('on'); const cont = s && i === 0; start(cont ? s : null); await iris(false, .6);
  if (!cont) await event(async () => { Son.joue('boum'); G.quake = .8; await talk([[null, 'Royaume de Croustillac, plaines de Fonctia. Un matin comme les autres. Ou presque.'], ['roi', '…JE NE SUIS PAS CONTENT !!!'], ['noe', 'Pip ! T’as entendu ? Le roi crie si fort que les poules ont pondu des omelettes !'], ['pip', 'Je vais voir ce qui se passe au château.', 'normal']], { pip: player, noe: byId('noe').model }); toast('Flèches ou ZQSD pour marcher, Entrée pour parler.', 5); save(); });
}
function boot() {
  if (!window.THREE) { $('load').textContent = 'La bibliothèque 3D n’a pas pu se charger. Vérifiez la connexion, puis rechargez la page.'; return; }
  try { setup(); } catch (e) { console.error(e); $('load').textContent = 'Ce jeu a besoin de WebGL, qui n’est pas disponible dans ce navigateur.'; return; }
  $('load').remove(); requestAnimationFrame(loop); title();
}
document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(() => setTimeout(boot, 30)) : setTimeout(boot, 30);
