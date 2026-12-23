'use strict';
/* ---------- Aventure : exploration, sauvegarde, commandes (le scénario est dans histoire1.js) ---------- */
const SAVE = 'roi-pas-content-2';
const G = { mode: 'load', zone: 'ext', q: 0, team: [], items: {}, gear: [], gold: 0, chests: [], x: -34, z: 2, busy: 0, safe: 0, steps: 0, wins: 0, focus: null, stats: {}, mat: {}, prof: {}, photos: [], lus: [], quetes: {}, donjon: {}, m2: 0 };
const newHero = (id, lvl) => { const h = { id, lvl, xp: 0, hp: 0, mp: 0, eq: {} }; h.hp = stat(h, 'hp'); h.mp = stat(h, 'mp'); return h; };
let R3, scene, cam, world, throne, salles, hemi, sun, fx, player, followers = [], npcs = [], roam = [], trail = [], arrow, crystals = [], chests = {}, cp = { x: -34, z: 0, zoom: 1, y: 0 }, mini, joy = null, mouse = null, keys = {}, zoneNow = 0, blob0;

function save() { try { localStorage.setItem(SAVE, JSON.stringify({ q: G.q, team: G.team, items: G.items, gear: G.gear, gold: G.gold, chests: G.chests, stats: G.stats, tuto: G.tuto, mat: G.mat, prof: G.prof, photos: G.photos, lus: G.lus, quetes: G.quetes, donjon: G.donjon, m2: G.m2 || 0, diff: niveauJeu(), ...ouSuisJe(), ville: 1, wins: G.wins })); return true; } catch (e) { return false; } }
/* On reprend dehors : devant la porte de la salle où l'on était */
function ouSuisJe() { const p = player.root.position, d = dehors(G.zone), s = d ? [p.x, p.z] : SALLES[G.zone] ? SALLES[G.zone].sortie() : [-34, -9]; return { x: s[0], z: s[1], place: dehorsDe(G.zone) }; }
const load = () => { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.team && s.team.length ? s : null; } catch (e) { return null; } };

/* ---------- Mise en place ---------- */
function setup() {
  R3 = new THREE.WebGLRenderer({ canvas: $('game'), antialias: true }); renderPortraits(R3);
  R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(33, 1, .5, 260);
  hemi = new THREE.HemisphereLight('#ffffff', '#dcc6ee', .72); sun = new THREE.DirectionalLight('#fff2d8', .38); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 18, bottom: -18, near: 1, far: 70 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; scene.add(hemi, sun, sun.target); scene.fog = new THREE.Fog('#a8e2ff', 30, 90);
  world = buildWorld(); throne = buildThrone(); salles = { profs: buildProfs(), boutique: buildBoutique(), hotel: buildHotel(), ...buildMaisons(), ...buildDonjon(), auberge: buildAuberge(), magasin: buildMagasin(), grotte: buildGrotte() }; scene.add(world.group, throne.group, ...Object.values(salles).map(s => s.group)); fx = new Particles(scene); scene.skyDay = skyTex('#7f9fb8', '#f0cfa4', '#fff0d2'); scene.skyDark = new THREE.Color('#5a3a86');
  arrow = mesh([part(new THREE.ConeGeometry(.32, .55, 4), ['#ff9a2e', '#ffe066'], { r: [Math.PI, 0, 0] }), part(rbox(.24, .4, .24, .05), '#ffe066', { p: [0, .42, 0] })], { mat: toonMat({ emissive: '#ffb02e', emissiveIntensity: .35 }), receive: false }); scene.add(arrow);
  [[22.4, -2], [36.2, -10]].forEach(([x, z]) => { const c = makeCrystal(); c.position.set(x, ground(x, z), z); scene.add(c); crystals.push(c); circ(x, z, .5); npcs.push({ x, z, zone: 'ext', r: 2.1, h: 2.7, prompt: 'Cristal', talk: () => useCrystal(c) }); });
  CHESTS.forEach(([id, dx, z, c, zone = 'ext']) => { if (zone === 'monts') z += OZ; const x = dx + (SALLES[zone] ? SALLES[zone].x : 0), m = makeChest(); m.position.set(x, heightAt(x, z), z); scene.add(m); chests[id] = m; m.zone = zone; circ(x, z, .6, zone); npcs.push({ x, z, zone, r: 1.8, h: 1.3, prompt: 'Ouvrir', on: () => !G.chests.includes(id), talk: () => openChest(id, m, c) }); });
  world.steles.forEach(([x, z], i) => npcs.push({ x, z, zone: 'ext', r: 2, h: 2.4, prompt: 'Lire la stèle', talk: () => lecon(i) })); world.machines.forEach(([id, m]) => npcs.push({ x: m.position.x, z: m.position.z, zone: 'ext', r: 2.3, h: 2.6, prompt: 'Essayer la machine', talk: () => machine(id, m) }));
  addNpcs(); addMaisons(); addVapeur(); addDonjon(); addMonde2(); addFarfelus(); addFort(); spawnRoamers(); mini = $('mini').getContext('2d'); addEventListener('resize', resize); resize();
}
function npc(id, kind, x, z, o = {}) {
  const model = makeAny(kind), n = Object.assign({ id, kind, model, x, z, zone: 'ext', r: 1.9, h: model.h + .35, prompt: 'Parler', face: 0, solid: 1 }, o); model.root.rotation.y = n.face; if (o.pose) model.pose = o.pose; scene.add(model.root); if (n.solid) n.col = circ(x, z, .4, n.zone); n.place = (X, Z) => { n.x = X; n.z = Z; model.root.position.set(X, heightAt(X, Z) + (n.up || 0), Z); if (n.col) { n.col.x = X; n.col.z = Z; } }; n.place(x, z); npcs.push(n); return n;
}
const byId = id => npcs.find(n => n.id === id);
const lines = (n, L, solo) => async () => { await talk(L.map(l => typeof l === 'string' ? [n.kind, l] : l), { [n.kind]: n.model, pip: player }); };
function followersSync() {
  followers.forEach(f => scene.remove(f.root)); followers = G.team.slice(1).map(h => { const m = makeHero(h); m.root.traverse(o => { if (o.isMesh) o.renderOrder = 3; }); scene.add(m.root); return m; }); const p = player.root.position; trail = Array.from({ length: 60 }, (_, i) => ({ x: p.x, z: p.z + i * .06, r: Math.PI })); followers.forEach((f, i) => f.root.position.set(p.x, heightAt(p.x, p.z), p.z + 1 + i));
}
function applyState() { // remet le monde en accord avec l'avancement
  const op = G.q >= 1; byId('pont').place(op ? -14.4 : -13.4, op ? 9.2 : 7); byId('pont').model.root.rotation.y = op ? Math.PI : -Math.PI / 2; const open = G.q >= 4; world.gate.position.y = open ? -3 : .3; world.gate.visible = !open; world.gateCol.off = open; throne.crystal.visible = G.q >= 6; throne.crystal2.visible = G.m2 >= 11; if (monts) monts.applique(); placeTheo(); world.lieux.applique(); byId('ada').place(LIEU.machines[0], G.q >= 3 ? 1 : LIEU.machines[1]);
  for (const n of npcs) { const v = !n.on || n.on(); if (n.model) n.model.root.visible = v && n.zone === G.zone; if (n.col) n.col.off = !v; } for (const [id] of CHESTS) chests[id].lid.rotation.x = G.chests.includes(id) ? -1.7 : 0;
  if (G.q >= 6) { const r = byId('roi').model; r.mood = 'happy'; r.pose = 'idle'; } else byId('roi').model.pose = 'angry'; majTel(); posesDeDepart(); $('hq').innerHTML = `<b>${mission()[0]}</b><span>${mission()[1]}</span>`; hudTeam(); appliqueDonjon(); appliqueFort();
}
/* Après « Quitter » puis « Nouvelle partie », ceux qui étaient battus ou libérés reprennent leur rôle */
function posesDeDepart() {
  const m = byId('mira').model, s = byId('serg').model, n = byId('narcisse').model; if (G.q <= 1) { m.pose = 'hurt'; m.mood = 'normal'; } if (G.q <= 3) s.pose = 'idle'; if (G.q <= 4) { n.pose = 'idle'; n.setWeapon('miroir'); } if (G.q < 6) byId('roi').model.mood = 'angry'; const h = byId('hypotenie').model; if ((G.m2 || 0) <= 9) { h.pose = 'idle'; h.setWeapon('equerre'); } const y = byId('hypo').model; if ((G.m2 || 0) <= 8) { y.pose = 'idle'; y.mood = 'angry'; }
}
function hudTeam() { $('hteam').innerHTML = G.team.map(h => `<div><img src="${PORTRAIT[h.id]}" alt="${heroName(h.id)}"><span><small>N${h.lvl}</small>${bar(h.hp, stat(h, 'hp'), 'hp')}${bar(h.mp, stat(h, 'mp'), 'mp')}</span></div>`).join('') + `<p>${G.gold} écus</p>`; }
/* Les monstres visibles du lieu où l'on est : la carte du monde, ou un étage du fort */
function spawnRoamers() {
  roam.forEach(r => scene.remove(r.model.root)); const lieu = dansFort(G.zone) ? G.zone : mondeIci() === 2 ? 'monts' : 'ext', L = dansFort(lieu) ? PATROUILLES(lieu) : lieu === 'monts' ? ROAMERS2.map(([x, z, ids]) => [x, z + OZ, ids]) : ROAMERS; roam.lieu = lieu;
  roam = L.map(([x, z, ids]) => { const model = makeAny(ids[0]); model.root.scale.multiplyScalar(.95); const r = { x, z, hx: x, hz: z, ids, model, zone: lieu, t: rand(0, 3), dx: 0, dz: 0, a: rand(0, 6), boo: 0 }; scene.add(model.root); model.root.position.set(x, heightAt(x, z), z); model.root.visible = G.zone === lieu; return r; }); roam.lieu = lieu;
}
/* Un monstre qui voit Pip s'arrête d'abord (1), le poursuit (2), puis se fatigue et l'oublie quelques secondes (0) */
function guette(r, dt, voit) {
  r.las = Math.max(0, (r.las || 0) - dt); if (!voit || r.las > 0) { r.boo = 0; return 0; }
  if (!r.boo) { r.boo = 1; r.vu = 0; Son.joue('voix'); const v = project(r.x, r.model.root.position.y + r.model.h + .3, r.z), e = el('div', 'dmg tag', '!', $('float')); e.style.left = v[0] + 'px'; e.style.top = v[1] + 'px'; tween(1.1).then(() => e.remove()); }
  r.vu += dt; if (r.vu > 5) { r.las = 4; r.boo = 0; return 0; } return r.vu < 1.2 ? 1 : 2;
}
function setZone(z, x, zz) { if (mondeIci(z) === 2) ouvreMonts(); G.zone = z; world.group.visible = z === 'ext'; if (monts) monts.group.visible = z === 'monts'; if (roam.lieu !== (dansFort(z) ? z : mondeIci(z) === 2 ? 'monts' : 'ext')) spawnRoamers(); throne.group.visible = z === 'trone'; for (const k in salles) salles[k].group.visible = z === k; for (const n of npcs) if (n.model) n.model.root.visible = n.zone === z && (!n.on || n.on()); crystals.forEach(c => c.visible = z === (c.zone || 'ext')); for (const k in chests) chests[k].visible = z === chests[k].zone; roam.forEach(r => r.model.root.visible = z === r.zone && !r.dead); player.root.position.set(x, heightAt(x, zz), zz); player.root.rotation.y = dehors(z) ? 0 : Math.PI; followersSync(); cp.x = x; cp.z = zz; $('mini').hidden = !dehors(z) && !(dansFort(z) && z !== 'fort5'); cp.y = heightAt(x, zz); world.mmZ = null; Son.musique(ambiance()); }
/* Musique du lieu. Dehors, on ne change de région qu'après l'avoir nettement quittée, pour ne pas couper le morceau à la frontière. */
const REGIONS = ['ville', 'foret', 'sombre'], FRONTIERES = [-2, 27.5]; // la ville s'entend jusqu'au bout du pont
function ambiance() {
  if (G.zone.startsWith('studio')) return 'sombre'; if (dansFort(G.zone)) return 'fort'; if (mondeIci() === 2) return 'monts'; if (G.zone === 'trone') return 'palais'; if (G.zone !== 'ext') return 'ville'; const x = player.root.position.x, de = d => FRONTIERES.filter(f => x + d > f).length;
  if (G.region === undefined || G.region < de(-1.5) || G.region > de(1.5)) G.region = de(0); return REGIONS[G.region];
}

/* ---------- Événements ---------- */
async function event(f) { if (G.busy) return; G.busy++; keys = {}; mouse = null; if (joy) joyEnd(); player.speed = 0; try { await f(); } catch (e) { console.error(e); } G.busy--; G.focus = null; Dlg.close(); hudTeam(); majTel(); }
async function warp(z, x, zz) { await iris(true); setZone(z, x, zz); await wait(.1); await iris(false); }
const look = (m, x, z) => { const p = m.root.position; m.want = Math.atan2(x - p.x, z - p.z); };
async function lost() { const M2 = mondeIci() === 2; { const [x, z] = SALLES[M2 ? 'auberge' : 'hotel'].sortie(); setZone(M2 ? 'monts' : 'ext', x, z + .6); } applyState(); Son.musique(ambiance()); await iris(false); toast(M2 ? 'Edmée vous a réchauffés avec une fondue. Pour cette fois, c’est gratuit.' : 'Berthe vous a prêté un lit de secours. Pour cette fois, c’est gratuit.', 3.4); save(); }
async function ask(q, o) { $('ask').innerHTML = `<p>${q}</p>`; const l = el('div', 'list', '', $('ask')); $('ask').classList.add('on'); const i = await choose(l, o.map(html => ({ html })), { cancel: false }); $('ask').classList.remove('on'); return i; }
async function useCrystal(c) { soigneEquipe(); Son.joue('soin'); const p = c.position; fx.burst(new V3(p.x, p.y + 1.5, p.z), { n: 36, color: ['#a8f3ff', '#fff', '#5fd0ff'], shape: 1, s: .4, speed: 3.5, up: 2, g: 2, life: 1 }); spawnRoamers(); hudTeam(); const ok = save(); toast(ok ? 'Équipe soignée, partie sauvegardée.' : 'Équipe soignée. (Sauvegarde impossible dans ce navigateur.)'); await wait(.5); }
async function openChest(id, m, c) {
  Son.joue('coffre'); G.chests.push(id); await tween(.45, u => m.lid.rotation.x = -1.7 * u, E.back); fx.burst(m.position.clone().setY(m.position.y + .8), { n: 26, color: ['#ffd75e', '#fff'], shape: 1, s: .35, speed: 3, up: 3 }); let t; if (c.item) { G.items[c.item] = (G.items[c.item] || 0) + c.q; t = `${ITEMS[c.item].n} ×${c.q}`; } else if (c.gold) { G.gold += c.gold; t = c.gold + ' écus'; } else { for (let i = 0; i < c.q; i++) G.gear.push(c.gear); t = `${GEAR[c.gear].n} ×${c.q}</b> (${texteBonus(c.gear)}). À équiper dans Équipe<b>`; } toast(`Trouvé : <b>${t}</b>`); await wait(.4); save();
}
/* Réussite par notion : le professeur (ou l'élève) voit d'un coup d'œil ce qui reste à revoir */
function carnet(M = [MONDE1, MONDE2]) { const F = Object.assign({}, ...M.map(m => m.familles)), S = G.stats || {}, L = Object.keys(F).filter(k => S[k] && S[k][1]); return L.length ? `<div class="carnet">${L.map(k => `<p><span>${F[k]}</span>${bar(S[k][0], S[k][1], S[k][0] / S[k][1] < .6 ? 'boss' : 'hp')}<b>${S[k][0]}/${S[k][1]}</b></p>`).join('')}</div>` : ''; }
async function lecon(i, M = MONDE1) { const w = $('panel'), [t, h] = M.lecons[i]; w.innerHTML = `<header><h2>${t}</h2></header><div class="feuille cours">${typeof h === 'function' ? h() : h}</div>`; w.classList.add('on'); const c = choose(el('div', 'list', '', w), [{ html: 'Compris' }]); w.scrollTop = 0; await c; w.classList.remove('on'); }
/* Machine à fonction : on y met un nombre, elle rend son image */
const MACHINES = { m1: ['f', 0, 2, 1], m2: ['g', 0, 3, -4], m3: ['h', 1, 0, -2] };
async function machine(id, m) {
  const [f, a, b, c] = MACHINES[id], w = $('panel'), marche = G.q >= (id === 'm2' ? 3 : 6);
  if (!marche) { // sans le cristal, elle avale le nombre et rend une fiche
    w.className = 'win on'; w.innerHTML = '<header><h2>Machine à fonction</h2></header><p class="desc">Elle fait un drôle de bruit. Quel nombre lui donnes-tu ?</p>'; const n = await choose(el('div', 'list quatre', '', w), [1, 2, 3, 4].map(k => ({ html: k })), { cols: 4 }); w.classList.remove('on'); if (n < 0) return;
    Son.joue('non'); await tween(.8, u => { m.scale.set(1 + Math.sin(u * 50) * .07, 1 + Math.cos(u * 50) * .08, 1); }); m.scale.set(1, 1, 1); fx.burst(m.position.clone().setY(m.position.y + 1.2), { n: 14, color: ['#fffbe8', '#fff'], shape: 1, s: .4, speed: 3 }); await page('Elle a mangé le ' + (n + 1), `<p>À la place, elle recrache une fiche de révision.</p>${FICHE}<p>Sans le Cristal des Fonctions, elle ne sait plus rien faire d’autre.</p>`, 'Dommage'); return;
  }
  for (; ;) {
    w.innerHTML = `<header><h2>Machine à fonction</h2></header><p class="desc">Quel nombre mets-tu dans la machine <i>${f}</i> ?</p>`; w.classList.add('on'); const N = [-2, -1, 0, 1, 2, 3, 4, 5], l = el('div', 'list quatre', '', w), i = await choose(l, [...N.map(n => ({ html: fr(n) })), { html: 'Partir' }], { cols: 4 }); w.classList.remove('on'); if (i < 0 || i === N.length) return;
    const x = N[i], y = a * x * x + b * x + c; Son.joue('swing'); await tween(.7, u => { m.scale.set(1 + Math.sin(u * 40) * .05, 1 + Math.cos(u * 40) * .06, 1); }); m.scale.set(1, 1, 1); fx.burst(m.position.clone().setY(m.position.y + 1.2), { n: 16, color: ['#ffd75e', '#8fd8ff'], shape: 1, s: .3, speed: 3 }); Son.joue('juste');
    w.innerHTML = `<header><h2>${fDe(f, x)} = ${fr(y)}</h2></header><div class="feuille cours"><p class="ex"><b class="an">${fr(x)}</b> → <i>${f}</i> → <b class="im">${fr(y)}</b></p><p>L’image de ${fr(x)} est ${fr(y)}, et ${fr(x)} est un antécédent de ${fr(y)}.</p><p>Devine la formule ! ${id === 'm3' ? 'Essaie donc 2 puis −2…' : 'Regarde ce qui change quand tu ajoutes 1 au départ.'}</p></div>`; w.classList.add('on'); const j = await choose(el('div', 'list', '', w), [{ html: 'Un autre nombre' }, { html: 'Voir la formule' }, { html: 'Partir' }]);
    if (j === 1) { w.innerHTML = `<header><h2>${fDe(f, X)} = ${expr(a, b, c)}</h2></header><div class="feuille cours"><p class="ex">${fDe(f, x)} = ${etapes(a, b, c, x)} = <b class="im">${fr(y)}</b></p></div>`; await choose(el('div', 'list', '', w), [{ html: 'D’accord' }]); } w.classList.remove('on'); if (j === 2 || j < 0) return;
  }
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
  marcheTheo(dt, p); // Monstres visibles
  for (const r of roam) { if (r.zone !== zone) continue;
    if (r.dead) { r.dead -= dt; if (r.dead <= 0 && Math.hypot(r.hx - p.x, r.hz - p.z) > 16) { r.dead = 0; r.x = r.hx; r.z = r.hz; r.model.root.visible = true; } else r.dead = Math.max(r.dead, .01); continue; } const d = Math.hypot(r.x - p.x, r.z - p.z); if (d > 34) continue; if (dansFort(zone)) Fort.patrouille(r, dt, p); else { if (!G.busy) { r.t -= dt; const chase = guette(r, dt, d < (r.boo ? 5.4 : 3.8) && G.safe <= 0 && G.q > 0); if (chase) { r.a = Math.atan2(p.x - r.x, p.z - r.z); r.go = chase > 1 ? 2.3 * diff().vit : 0; r.t = 0; } else { if (r.t < 0) { r.t = rand(1, 3); r.go = Math.random() < .6 ? 1.2 : 0; r.a = Math.hypot(r.x - r.hx, r.z - r.hz) > 4 ? Math.atan2(r.hx - r.x, r.hz - r.z) : rand(0, 6.28); } } const q = { x: r.x, z: r.z }; if (r.go && !(zone === 'ext' && Math.abs(q.x + 7.6) < 7 && r.hx > -4 && Math.sin(r.a) < 0)) moveEntity(q, Math.sin(r.a) * r.go * dt, Math.cos(r.a) * r.go * dt, zone); r.x = q.x; r.z = q.z; } }
    r.model.speed = G.busy ? 0 : r.go || 0; const g = r.model.root; g.position.set(r.x, heightAt(r.x, r.z), r.z); g.rotation.y = dampAngle(g.rotation.y, r.a, 7, dt); r.model.update(dt);
    if (d < .95 && !G.busy && G.safe <= 0) { event(async () => { const b = dansFort(zone) ? 'fort' : zone === 'monts' ? biomeMonts(r.x, r.z) : r.x > 27 ? 'sombre' : r.x > 4 ? 'foret' : 'plaine', res = await fight(r.ids, { biome: b }); if (res === 'lose') return lost(); if (res === 'win') { G.wins++; r.dead = dansFort(zone) ? 1e9 : 75; g.visible = false; } G.safe = res === 'flee' ? 5 : 2.5; Son.musique(ambiance()); await iris(false); save(); }); break; }
  }
  // Déclencheurs du scénario
  if (!G.busy) {
    const at = (x, z, d) => Math.hypot(p.x - x, p.z - z) < d; if (zone === 'ext') { if (Math.abs(p.x + 34) < 1.3 && p.z < -12.6) event(() => warp('trone', TX, 8.2)); else if (G.q === 1 && at(10.5, 8, 4.4)) event(miraEvent); else if (G.q === 2 && at(LIEU.machines[0], .9, 2.5)) event(adaEvent); else if (G.q === 3 && at(25.7, -.9, 3.2)) event(gateEvent); else Son.musique(ambiance()); } else if (zone === 'monts') declencheMonts(p); else if (SALLES[zone]) { if (p.z > SALLES[zone].z1 - .5) event(() => warp(...(SALLES[zone].vers ? SALLES[zone].vers() : [dehorsDe(zone), ...SALLES[zone].sortie()]))); } else if (p.z > 9.1) event(() => warp('ext', -34, -10.8));
  }
  scintille(p, dt); Donjon.maj(dt, p, zone); Fort.maj(dt, p, zone); Marques.maj(dt); const P = $('prompt'); if (near && !G.busy) { const v = project(near.x, heightAt(near.x, near.z) + near.h + (near.up || 0), near.z); P.hidden = false; P.textContent = near.prompt; P.style.left = v[0] + 'px'; P.style.top = v[1] + 'px'; } else P.hidden = true;
  const T = questTarget(); arrow.visible = !!T && !G.busy; if (T) { arrow.position.set(T[0], heightAt(T[0], T[1]) + T[2] + Math.sin(TIME.value * 4) * .16, T[1]); arrow.rotation.y = TIME.value * 2; } if (zone === 'ext') { if (world.anims) world.anims.forEach(f => f(TIME.value, dt, fx)); crystals.forEach(c => c.update(TIME.value)); } else if (zone === 'monts') { Monts.anims.forEach(f => f(TIME.value, dt, fx)); crystals.forEach(c => c.zone && c.update(TIME.value)); } else if (salles[zone]) { if (salles[zone].anime) salles[zone].anime(dt); } else throne.anime(dt);
}
const project = (x, y, z) => { const v = new V3(x, y, z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
function interact() { if (!near || G.busy) return; const n = near; event(async () => { if (n.model && n.kind !== 'poule' && n.kind !== 'objet' && n.id !== 'roi') { n.old = n.model.root.rotation.y; look(n.model, player.root.position.x, player.root.position.z); n.want = n.model.want; } look(player, n.x, n.z); if (n.id !== 'roi' && n.id !== 'fen') G.focus = { x: (n.x + player.root.position.x) / 2, z: (n.z + player.root.position.z) / 2, zoom: .72 }; await n.talk(); if (n.old !== undefined && !n.walk) n.want = n.old; }); }
function camera(dt) {
  const as = innerWidth / innerHeight, base = (as < 1 ? 1.12 : 1) * (G.zone === 'trone' ? 1.12 : SALLES[G.zone] ? SALLES[G.zone].zoom : 1), t = TIME.value;
  if (G.mode === 'title') { const a = Math.sin(t * .07) * .5 + .25, r = as < 1 ? 38 : 30; cam.position.set(-34 + Math.sin(a) * r, 10.5 + Math.sin(t * .1), -6 + Math.cos(a) * r); cam.lookAt(-34 + (as < 1 ? 0 : -5), as < 1 ? 6 : 4.6, -9); light(-34, -4, 0, 1.5); return; }
  const p = player.root.position, F = G.focus, k = G.busy ? 3.6 : 7; cp.x = damp(cp.x, F ? F.x : p.x, k, dt); cp.z = damp(cp.z, F ? F.z : p.z, k, dt); cp.y = damp(cp.y, F ? heightAt(F.x, F.z) : p.y, 4, dt); cp.zoom = damp(cp.zoom, F ? F.zoom * (as < 1 ? 1.15 : 1) : 1, 3, dt); G.quake = damp(G.quake || 0, 0, 4, dt);
  const d = 17.5 * cp.zoom * base, q = CALM ? 0 : G.quake; cam.position.set(cp.x + rand(-q, q) * .4, cp.y + 1 + d * .6 + rand(-q, q) * .4, cp.z + d * .79); cam.lookAt(cp.x, cp.y + (F ? .55 : .9), cp.z - .2);
  zoneNow = damp(zoneNow, G.zone === 'ext' ? smooth(25.5, 31, cp.x) : 0, 3, dt); light(cp.x, cp.z, zoneNow, G.zone === 'monts' ? 1.15 : 1);
}
const cA = new THREE.Color(), cB = new THREE.Color();
function light(x, z, k, s) {
  const hy = G.zone === 'monts' ? cp.y : 0; sun.position.set(x - 9, 22 + hy, z + 11); sun.target.position.set(x, hy, z - 1); const c = sun.shadow.camera; if (c.right !== 20 * s) { c.right = c.top = 20 * s; c.left = c.bottom = -20 * s; c.updateProjectionMatrix(); }
  sun.color.copy(cA.set('#fff2d8')).lerp(cB.set('#ffb0e0'), k); hemi.color.copy(cA.set('#ffffff')).lerp(cB.set('#d8b8ff'), k); hemi.intensity = lerp(.72, .68, k); const tr = !dehors(G.zone) && G.mode !== 'title'; scene.fog.color.copy(cA.set(tr ? (SALLES[G.zone] || SALLES.profs).fond : G.zone === 'monts' ? '#c4e0ff' : '#a8e2ff')).lerp(cB.set('#7a54a8'), k); scene.fog.near = lerp(G.mode === 'title' ? 50 : 26, 20, k); scene.fog.far = lerp(G.mode === 'title' ? 130 : 80, 58, k); scene.background = tr || k > .02 ? scene.fog.color : scene.skyDay; world.water.uniforms.tint.value.copy(cA.set('#fff')).lerp(cB.set('#b08ae0'), k);
}
/* Un coffre fermé scintille quand on passe à côté : de quoi mettre sur la piste de ceux qui sont cachés */
function scintille(p, dt) { if (Math.random() > dt * 5) return; for (const [id] of CHESTS) { const m = chests[id], q = m.position; if (m.zone === G.zone && !G.chests.includes(id) && Math.hypot(q.x - p.x, q.z - p.z) < 8) fx.add({ x: q.x + rand(-.5, .5), y: q.y + rand(.5, 1.3), z: q.z + rand(-.2, .5), vy: .5, s: rand(.25, .5), life: .7, shape: 1, c: new THREE.Color(pick(['#ffe066', '#fff'])) }); } }
function miniDraw() {
  if (G.mode !== 'map') return; if (G.zone === 'monts') return miniMonts(); if (dansFort(G.zone)) return miniFort(); if (G.zone !== 'ext') return; const c = mini, W = c.canvas.width, H = c.canvas.height, X = x => (x / MW + .5) * W, Z = z => (z / MD + .5) * H; c.fillStyle = '#5cc4ea'; c.fillRect(0, 0, W, H); if (!world.mm) { const m = document.createElement('canvas'); m.width = W; m.height = H; const x = m.getContext('2d'); x.drawImage(world.map, 0, 0, W, H); const im = x.getImageData(0, 0, W, H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (ground((i / W - .5) * MW, (j / H - .5) * MD) < -.3 && !onBridge((i / W - .5) * MW, (j / H - .5) * MD)) im.data[(j * W + i) * 4 + 3] = 0; x.putImageData(im, 0, 0); x.fillStyle = '#2f6a68'; x.fillRect(X(-39), Z(-20), 20, 10); x.fillStyle = '#4a2f7a'; x.fillRect(X(38.5), Z(-21), 10, 9); x.fillStyle = '#6a5a88'; for (let z = -30; z < 30; z += 2) if (Math.abs(z + .9) > 3) x.fillRect(X(26), Z(z), 5, 4); x.strokeStyle = '#5a3b48'; x.lineWidth = 3; x.setLineDash([4, 2]); x.beginPath(); x.moveTo(X(GARE.est), Z(GARE.z)); x.lineTo(0, Z(GARE.z)); x.stroke(); world.mm = m; } c.drawImage(world.mm, 0, 0);
  const dot = (x, z, r, f) => { c.beginPath(); c.arc(X(x), Z(z), r, 0, 7); c.fillStyle = f; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); }; crystals.forEach(k => { c.fillStyle = '#18a0f0'; c.save(); c.translate(X(k.position.x), Z(k.position.z)); c.rotate(.785); c.fillRect(-4, -4, 8, 8); c.restore(); }); Marques.points.forEach(([x, z, s]) => dot(x, z, 3.6, s === '!' ? '#d8304a' : '#ffcf3f')); const t = questTarget(); if (t) dot(t[0], t[1], 5 + Math.sin(TIME.value * 5) * 1.5, '#ffb02e'); const p = player.root.position; dot(p.x, p.z, 5, '#e8384f');
}
/* Carte des monts, et plan du labyrinthe qui se dessine au fur et à mesure */
const pastille = (c, x, z, r, f) => { c.beginPath(); c.arc(x, z, r, 0, 7); c.fillStyle = f; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); };
function miniMonts() {
  const c = mini, W = c.canvas.width, H = c.canvas.height, p = player.root.position, k = 1.55, w = W / k, h = H / k, ox = clamp(p.x + MW2 / 2 - w / 2, 0, MW2 - w), oz = clamp(p.z - OZ + MD2 / 2 - h / 2, 0, MD2 - h), X = x => (x + MW2 / 2 - ox) * k, Z = z => (z - OZ + MD2 / 2 - oz) * k, s = monts.map.width / MW2; c.drawImage(monts.map, ox * s, oz * s, w * s, h * s, 0, 0, W, H);
  PONTS.forEach(q => { c.fillStyle = G.m2 >= q.q ? '#8a5238' : '#e8384f'; c.fillRect(X(q.x0), Z(q.z + OZ) - 2, (q.x1 - q.x0) * k, 4); }); for (const [q, f] of [[LM.hall, '#2f9a90'], [LM.magasin, '#f0a848'], [LM.auberge, '#c8405a'], [LM.manoir, '#34508a'], [LM.refuge, '#1f6a64'], [LM.fort, '#22326e']]) { c.fillStyle = f; c.fillRect(X(q[0]) - 6, Z(q[1] + OZ) - 5, 12, 9); }
  crystals.forEach(q => { if (!q.zone) return; c.fillStyle = '#18a0f0'; c.save(); c.translate(X(q.position.x), Z(q.position.z)); c.rotate(.785); c.fillRect(-4, -4, 8, 8); c.restore(); }); Marques.points.forEach(([x, z, m]) => pastille(c, X(x), Z(z), 3.6, m === '!' ? '#d8304a' : '#ffcf3f')); const t = questTarget(); if (t) pastille(c, clamp(X(t[0]), 9, W - 9), clamp(Z(t[1]), 9, H - 9), 5 + Math.sin(TIME.value * 5) * 1.5, '#ffb02e'); pastille(c, X(p.x), Z(p.z), 5, '#e8384f');
}
function miniFort() {
  const n = +G.zone.slice(4); if (n > 4) return; const c = mini, W = c.canvas.width, H = c.canvas.height, F = traceLaby(FORT[n]), V = Fort.vu[n] || new Set(), u = Math.min(W / (FC + .6), H / (FR + .6)), ox = (W - FC * u) / 2, oz = (H - FR * u) / 2, p = player.root.position; c.fillStyle = '#1a2348'; c.fillRect(0, 0, W, H); for (const k of V) { const [x, y] = k.split(',').map(Number); c.fillStyle = '#93a5da'; c.fillRect(ox + x * u, oz + y * u, u + .5, u + .5); }
  c.strokeStyle = '#fff6dc'; c.lineWidth = 3; c.beginPath(); F.murs.forEach(k => { const [a, b, s] = k.split(','), x = +a, y = +b; if (!V.has(x + ',' + y) && !V.has(s === 'h' ? x + ',' + (y + 1) : (x + 1) + ',' + y)) return; if (s === 'h') { c.moveTo(ox + x * u, oz + (y + 1) * u); c.lineTo(ox + (x + 1) * u, oz + (y + 1) * u); } else { c.moveTo(ox + (x + 1) * u, oz + y * u); c.lineTo(ox + (x + 1) * u, oz + (y + 1) * u); } }); c.stroke();
  F.gates.forEach(g => { if (!V.has(g.c + ',' + g.r) && !V.has(g.s === 'h' ? g.c + ',' + (g.r + 1) : (g.c + 1) + ',' + g.r)) return; c.fillStyle = g.ouverte ? '#6fe3a4' : '#ffb02e'; g.s === 'h' ? c.fillRect(ox + g.c * u + 3, oz + (g.r + 1) * u - 3, u - 6, 6) : c.fillRect(ox + (g.c + 1) * u - 3, oz + g.r * u + 3, 6, u - 6); }); const X = x => ox + ((x - xF(n)) / CEL + 4.5) * u, Z = z => oz + (z / CEL + 3.5) * u;
  if (V.has(F.esc + ',0')) { c.fillStyle = '#e8b84a'; c.fillRect(ox + F.esc * u + 5, oz - 3, u - 10, 7); } pastille(c, X(p.x), clamp(Z(p.z), 5, H - 5), 5, '#e8384f');
}
let last = 0, frame = 0;
function step(dt) {
  TIME.value += dt; Tw.update(dt); Dlg.update(dt); Apercu.update(dt); if (G.mode === 'battle' && Battle.on) { Battle.update(dt); return [Battle.scene, Battle.cam, Battle.scene.fx]; }
  if (G.mode === 'title') { world.anims.forEach(f => f(TIME.value, dt, fx)); crystals.forEach(c => c.update(TIME.value)); npcs.forEach(n => n.model && n.zone === 'ext' && n.x < -10 && n.model.update(dt)); } else updateMap(dt); fx.update(dt); camera(dt); return [scene, cam, fx];
}
function draw(s) { s[2].m.uniforms.k.value = R3.domElement.height / (2 * Math.tan(s[1].fov * Math.PI / 360)); R3.render(s[0], s[1]); if (frame++ % 4 === 0) miniDraw(); }
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; draw(step(dt)); }
function resize() { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.6 : 2); R3.setPixelRatio(pr); R3.setSize(w, h, false); cam.aspect = w / h; cam.fov = 33; cam.updateProjectionMatrix(); if (Battle.cam) { Battle.cam.aspect = w / h; Battle.cam.setViewOffset(w, h, 0, h * (w < 700 ? .14 : .07), w, h); Battle.cam.updateProjectionMatrix(); } }

/* ---------- Commandes ---------- */
const KEY = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'ok', NumpadEnter: 'ok', Space: 'ok', KeyE: 'ok', Escape: 'menu', KeyX: 'back', Backspace: 'back' };
addEventListener('keydown', e => { const top = UI.stack[UI.stack.length - 1]; if (top && top.raw && !e.metaKey && !e.ctrlKey && !e.altKey && top.raw(e)) { e.preventDefault(); return; } const k = KEY[e.code]; if (!k || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); Son.init(); if (UI.open) { if (!e.repeat || k !== 'ok') UI.key(k); return; } if (k === 'ok') { if (!e.repeat) interact(); } else if (k === 'menu' || k === 'back') openMenu(); else keys[k] = 1; });
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) keys[k] = 0; }); addEventListener('blur', () => { keys = {}; mouse = null; });
const openMenu = async () => { if (G.mode !== 'map' || G.busy) return; let r; await event(async () => { r = await telephone(); }); if (r === 'quitter') await quitte(); };
/* Quitter : la partie est gardée, puis on revient à l'écran titre */
async function quitte() {
  G.busy++; const ok = save(); await iris(true); setZone('ext', -34, 7.4); G.mode = 'title'; G.busy--; $('hud').classList.add('off'); $('prompt').hidden = true; if ($('enigme')) $('enigme').hidden = true; $('toasts').innerHTML = ''; Marques.cache(); [arrow, player.root, ...followers.map(f => f.root)].forEach(o => { o.visible = false; });
  title(); await iris(false); toast(ok ? 'Partie sauvegardée. Tu peux fermer la page.' : 'La sauvegarde est bloquée dans ce navigateur. Garde ton code de sauvegarde.', 5);
}
function joyEnd() { joy = null; $('joy').hidden = true; }
{
  const c = $('game'); c.addEventListener('pointerdown', e => { Son.init(); if (UI.open) { if (Dlg.on) Dlg.h.key('ok'); return; } if (G.mode !== 'map' || G.busy) return; try { c.setPointerCapture(e.pointerId); } catch (_) { } if (e.pointerType === 'mouse') mouse = { x: e.clientX, y: e.clientY }; else { joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; const j = $('joy'); j.hidden = false; j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.firstElementChild.style.transform = ''; } });
  c.addEventListener('pointermove', e => { if (mouse) { mouse.x = e.clientX; mouse.y = e.clientY; } if (joy && e.pointerId === joy.id) { joy.dx = e.clientX - joy.x; joy.dy = e.clientY - joy.y; const l = Math.hypot(joy.dx, joy.dy), m = Math.min(1, 44 / (l || 1)); $('joy').firstElementChild.style.transform = `translate(${joy.dx * m}px,${joy.dy * m}px)`; if (l < 7) joy.dx = joy.dy = 0; } }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { mouse = null; if (joy) joyEnd(); });
  $('prompt').onclick = interact; $('bmenu').onclick = () => { Son.init(); openMenu(); }; $('bson').onclick = () => { Son.init(); Son.coupe(!Son.muet); $('bson').setAttribute('aria-pressed', Son.muet); $('bson').textContent = Son.muet ? 'Son coupé' : 'Son'; }; for (const b of document.querySelectorAll('button')) b.addEventListener('mousedown', e => e.preventDefault());
}

/* ---------- Départ ---------- */
/* Le héros sur la carte, avec sa silhouette bleue quand un mur le cache */
function creeJoueur() {
  if (player) scene.remove(player.root); player = makeHero(G.team[0]); const sil = new THREE.MeshBasicMaterial({ color: '#4a6ae8', depthFunc: THREE.GreaterDepth, depthWrite: false }); const L = []; player.root.traverse(o => { if (o.isMesh && !o.isOutline && o.material === player.mat) L.push(o); }); player.root.traverse(o => { if (o.isMesh && o.renderOrder === 0) o.renderOrder = 2; }); L.forEach(o => { const m = new THREE.Mesh(o.geometry, sil); m.renderOrder = 1; o.add(m); }); scene.add(player.root);
}
function start(s, d = 1) {
  Object.assign(G, { zone: 'ext', q: 0, team: [], items: { potion: 2 }, gear: [], gold: 30, chests: [], wins: 0, stats: {}, tuto: 0, mat: {}, prof: {}, photos: [], lus: [], quetes: {}, donjon: {}, m2: 0, diff: d }, s ? { mat: s.mat || {}, prof: s.prof || {}, photos: s.photos || [], lus: s.lus || [], quetes: s.quetes || {}, donjon: s.donjon || {}, m2: s.m2 || 0, diff: s.diff === undefined ? 1 : s.diff, stats: s.stats || {}, tuto: s.tuto || 0, q: s.q, items: s.items, gear: s.gear, gold: s.gold, chests: s.chests, wins: s.wins || 0, team: s.team } : {}); if (!s) G.team = [newHero('pip', 1)];
  if (s) G.gear = reprendEquipement(G.team, G.gear); creeJoueur();
  Fort.vu = {}; Fort.q4 = []; FORT[3].choisie = {}; G.mode = 'map'; if (s && s.place === 'monts') { const ok = walkable(s.x, s.z, 'monts'), [x, z] = ok ? [s.x, s.z] : SALLES.auberge.sortie(); setZone('monts', x, z); } else { const garde = s && (s.ville || s.x > -13) && walkable(s.x, s.z, 'ext'); setZone('ext', garde ? s.x : -34, garde ? s.z : 7.4); } /* la ville a changé : une ancienne partie y reprend sur la place */ player.want = Math.PI; applyState(); if (s) verifieQuetes(); spawnRoamers(); $('hud').classList.remove('off'); cp.zoom = 1;
}
async function title() {
  G.mode = 'title'; Son.musique('titre'); const s = load(), l = $('tmenu'); $('title').classList.add('on'); const o = [...(s ? [['suite', 'Continuer'], ['neuf', 'Nouvelle partie']] : [['neuf', 'Commencer l’aventure']]), ['code', 'J’ai un code'], ['options', 'Options'], ['carte', 'Carte des mondes']]; let k, code = null, d = 0, niv = 1;
  for (; ;) { d = await choose(l, o.map(q => ({ html: q[1] })), { cancel: false, start: d }); k = o[d][0]; Son.init(); if (k === 'carte') { await carteMondes(); continue; } if (k === 'suite') break; const P = panneauTitre(); if (k === 'neuf') { niv = await choixDifficulte(P.page, P.w, true); P.ferme(); if (niv < 0) continue; break; } if (k === 'options') await pageOptions(P.page, P.retour, P.w, false); else code = await demandeCode(P.page, P.w); P.ferme(); if (code) break; }
  await iris(true, .6); $('title').classList.remove('on'); const cont = k !== 'neuf'; if (code) lanceCode(code); else start(cont ? s : null, niv); await iris(false, .6);
  if (!cont) await event(async () => { Son.joue('boum'); G.quake = .8; await talk([[null, 'Royaume de Croustillac, plaines de Fonctia. Troisième jour de la Grande Révision. Les machines sont arrêtées et plus personne ne sourit.'], ['roi', '…JE NE SUIS PAS CONTENT !!!'], ['noe', 'Pip ! T’as entendu ? Le roi crie si fort que les poules ont pondu des omelettes !'], ['pip', 'Et toi, tu joues à quoi ?', 'normal'], ['noe', 'À la brique. C’est tout ce qu’ils nous ont laissé.'], ['pip', 'Je vais voir ce qui se passe au château.', 'normal']], { pip: player, noe: byId('noe').model }); toast('Flèches ou ZQSD pour marcher, Entrée pour parler.', 5); save(); });
}
function boot() {
  if (!window.THREE) { $('load').textContent = 'La bibliothèque 3D n’a pas pu se charger. Vérifiez la connexion, puis rechargez la page.'; return; }
  appliqueOptions(); try { setup(); } catch (e) { console.error(e); $('load').textContent = 'Ce jeu a besoin de WebGL, qui n’est pas disponible dans ce navigateur.'; return; }
  $('load').remove(); requestAnimationFrame(loop); title();
}
document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(() => setTimeout(boot, 30)) : setTimeout(boot, 30);
