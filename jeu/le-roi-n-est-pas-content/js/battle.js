'use strict';
/* ---------- Combat au tour par tour ---------- */
const Battle = { on: false, quiz: false, dome: null, units: [], arenas: {}, shake: 0 };
const stat = (h, k) => { const H = HEROES[h.id]; let v = H[k] + H.g[k] * (h.lvl - 1); for (const g of G.gear) if ((GEAR[g].who === h.id || GEAR[g].who === 'tous') && GEAR[g].k === k) v += GEAR[g].v; return Math.round(v); };
const skillsOf = h => Object.entries(HEROES[h.id].learn).filter(([l]) => h.lvl >= l).map(([, s]) => s);
const heroName = id => CAST[id].name;

Battle.screen = function (v) { const p = v.clone().project(this.cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
Battle.top = u => u.model.root.position.clone().setY(u.model.h * (u.side ? 1 : 1) + .25);
Battle.pop = function (u, txt, cls = '') { const [x, y] = this.screen(this.top(u)); const d = el('div', 'dmg ' + cls, txt, $('float')); d.style.left = x + rand(-8, 8) + 'px'; d.style.top = y + 'px'; tween(1.1).then(() => d.remove()); };
Battle.msg = function (t) { const m = $('bmsg'); m.innerHTML = t || ''; m.classList.toggle('on', !!t); };
Battle.alive = function (side) { return this.units.filter(u => u.side === side && u.hp > 0); };
Battle.status = function (cur) {
  $('bparty').innerHTML = this.units.filter(u => !u.side).map(u => `<div class="row${u === cur ? ' cur' : ''}${u.hp <= 0 ? ' ko' : u.hp < u.hpMax * .3 ? ' low' : ''}"><img src="${PORTRAIT[u.id]}" alt=""><span class="nm">${u.name}</span><span class="st"><em>PV</em><strong>${u.hp}</strong><small>/${u.hpMax}</small>${bar(u.hp, u.hpMax, 'hp')}</span><span class="st"><em>PM</em><strong>${u.mp}</strong>${bar(u.mp, u.mpMax, 'mp')}</span></div>`).join('');
  const b = this.units.find(u => u.side && u.f.boss); $('bboss').innerHTML = b ? `<span>${b.name}</span>${bar(b.hp, b.hpMax, 'boss')}` : ''; $('bboss').hidden = !b;
};
Battle.order = function () { // simule les prochains tours
  const l = this.units.filter(u => u.hp > 0).map(u => ({ u, ct: u.ct })), out = []; while (out.length < 7 && l.length) { l.sort((a, b) => (100 - a.ct) / a.u.spd - (100 - b.ct) / b.u.spd); const n = l[0], dt = Math.max(0, (100 - n.ct) / n.u.spd); l.forEach(e => e.ct += dt * e.u.spd); n.ct = 0; out.push(n.u); }
  $('border').innerHTML = out.map((u, i) => `<span class="${u.side ? 'foe' : ''}${i ? '' : ' now'}">${PORTRAIT[u.kind || u.id] ? `<img src="${PORTRAIT[u.kind || u.id]}" alt="${u.name}">` : `<b class="k-${u.kind}"></b>`}</span>`).join(''); return out[0];
};
Battle.advance = function () { const l = this.units.filter(u => u.hp > 0); l.sort((a, b) => (100 - a.ct) / a.spd - (100 - b.ct) / b.spd); const n = l[0], dt = Math.max(0, (100 - n.ct) / n.spd); l.forEach(u => u.ct += dt * u.spd); n.ct = 0; return n; };

Battle.calc = function (a, t, { p = 1, phys, el: e }) { let v = (phys ? a.atk : a.mag) * 2 * p * 20 / (20 + (phys ? t.def : t.def * .6)) * rand(.92, 1.08), crit = phys && !a.side && Math.random() < .1, weak = e && t.f && t.f.weak === e; if (crit) v *= 1.6; if (weak) v *= 1.6; if (t.guard) v *= .45; return { v: Math.max(1, Math.round(v)), crit, weak }; };
Battle.hurt = function (t, r) {
  t.hp = Math.max(0, t.hp - r.v); t.flash = 1; t.model.pose = t.guard ? 'guard' : 'hurt'; t.kick = t.side ? -.35 : .35; this.shake = Math.max(this.shake, r.crit || r.big ? .5 : .2);
  this.pop(t, r.v, (t.side ? '' : 'us') + (r.crit || r.weak ? ' big' : '')); if (r.crit) this.pop(t, 'Critique !', 'tag'); else if (r.weak) this.pop(t, 'Point faible !', 'tag');
  const c = t.model.root.position.clone().setY(t.model.h * .5); this.scene.fx.burst(c, { n: 9, color: ['#fff', '#ffe066'], shape: 1, s: .5, speed: 5, g: 2, life: .4 }); this.scene.fx.add({ x: c.x, y: c.y, z: c.z + .4, s: 2.6, life: .3, shape: 2, c: new THREE.Color('#fff') }); this.status(this.cur);
  wait(.35).then(() => { if (t.hp > 0) t.model.pose = t.guard ? 'guard' : t.rest(); else this.fall(t); });
};
Battle.fall = function (t) {
  if (t.fallen) return; t.fallen = true; if (!t.side) { t.model.pose = 'ko'; t.model.setWeapon(null); return; } Son.joue('mort'); const p = t.model.root.position.clone().setY(t.model.h * .4);
  if (t.f.boss) { t.model.pose = 'ko'; t.model.setWeapon(null); this.scene.fx.burst(p, { n: 40, color: ['#ffd75e', '#fff', '#ff7ac0'], shape: 1, s: .5, speed: 6, up: 4 }); return; }
  this.scene.fx.burst(p, { n: 22, color: ['#ffffff', '#e4d6ff', '#c9b0ff'], s: .6, speed: 3, up: 1, g: -1, life: .7 }); const s = t.model.root.scale.x; tween(.3, u => t.model.root.scale.setScalar(s * (1 - u) + .001), E.inn).then(() => t.model.root.visible = false);
};
Battle.revive = function (t, k) { t.fallen = false; t.hp = Math.round(t.hpMax * k); t.model.setWeapon(t.weapon); t.model.pose = 'ready'; t.ct = 0; };
Battle.heal = function (t, v) { if (t.hp <= 0) return; v = Math.min(Math.round(v), t.hpMax - t.hp); t.hp += v; this.pop(t, '+' + v, 'heal'); const p = t.model.root.position; for (let i = 0; i < 16; i++) this.scene.fx.add({ x: p.x + rand(-.5, .5), y: rand(0, .6), z: p.z + rand(-.4, .5), vy: rand(1.2, 2.6), life: rand(.5, 1), s: .28, shape: i % 2, c: new THREE.Color(pick(['#7df0a0', '#d8ffe0', '#fff6a8'])) }); this.status(this.cur); };

Battle.go = async function (u, x, z, d = .28, hop = .5) { const p = u.model.root.position, a = p.x, b = p.z; u.model.speed = 6; await tween(d, k => { p.x = lerp(a, x, k); p.z = lerp(b, z, k); p.y = Math.sin(k * Math.PI) * hop; }, E.io); u.model.speed = 0; p.y = 0; };
Battle.melee = async function (a, ts, o) {
  const t = ts[0], many = ts.length > 1, dir = a.side ? 1 : -1; this.focus = many ? null : t; await this.go(a, many ? -dir * -1.2 : t.home.x - dir * (1.05 + (a.model.h > 2 ? .6 : 0) + (t.model.h > 2 ? .5 : 0)), many ? 0 : t.home.z + .02);
  a.model.pose = 'wind'; await wait(.2); Son.joue('swing'); a.model.pose = 'swing'; if (many) { const r = a.model.root, s = r.rotation.y; tween(.4, u => r.rotation.y = s + u * Math.PI * 4).then(() => r.rotation.y = s); } if (!a.model.armR) tween(.25, u => a.lunge = Math.sin(u * Math.PI) * .7);
  await wait(.07); Son.joue('coup'); let sum = 0; for (const q of ts) { const r = this.calc(a, q, Object.assign({ phys: 1 }, o)); r.big = o.p > 1.6; this.hurt(q, r); sum += r.v; } this.stop = CALM ? 0 : .06; await wait(.38); a.model.pose = a.rest(); this.focus = null; await this.go(a, a.home.x, a.home.z, .3); return sum;
};
Battle.magic = async function (a, ts, s) {
  const fx = this.scene.fx, p = a.model.root.position, col = { feu: ['#ff7a2e', '#ffd75e', '#ff4a3c'], glace: ['#8fe8ff', '#fff', '#5fc0ff'], foudre: ['#fff27a', '#fff', '#ffcf3f'], lumiere: ['#fff6c0', '#fff', '#ffe066'], ombre: ['#b06aff', '#ff7ac0', '#5a3a92'], spores: ['#ff9a7a', '#ffe0a0'] }[s.el] || ['#7df0a0', '#fff'];
  a.model.pose = 'cast'; for (let i = 0; i < 26; i++) { const an = i / 26 * 6.283; fx.add({ x: p.x + Math.cos(an) * .9, y: .08, z: p.z + Math.sin(an) * .7, vy: rand(1, 2.6), s: .22, life: rand(.4, .8), shape: i % 2, c: new THREE.Color(pick(col)) }); } fx.add({ x: p.x, y: .3, z: p.z, s: 3.2, life: .5, shape: 2, c: new THREE.Color(col[0]) }); await wait(.55);
  if (s.heal) { Son.joue('soin'); for (const t of ts) this.heal(t, a.mag * 2 * s.heal * rand(.95, 1.05)); await wait(.7); }
  else if (s.revive) { Son.joue('soin'); this.revive(ts[0], s.revive); this.pop(ts[0], 'Debout !', 'heal'); this.status(a); await wait(.7); }
  else {
    this.focus = ts.length > 1 ? null : ts[0]; Son.joue({ feu: 'feu', glace: 'glace', foudre: 'foudre', lumiere: 'lumiere', ombre: 'boum', spores: 'feu' }[s.el]);
    const ps = ts.map(t => t.model.root.position.clone().setY(t.model.h * .5));
    if (s.el === 'feu' || s.el === 'spores' || s.el === 'ombre') { const top = s.meteor || s.p > 1.33 && ts.length > 1; await tween(.34, u => ps.forEach(q => { const sx = top ? q.x + 4 : p.x, sy = top ? 9 : 1.4; for (let i = 0; i < 2; i++) fx.add({ x: lerp(sx, q.x, u) + rand(-.1, .1), y: lerp(sy, q.y, u) + (top ? 0 : Math.sin(u * 3.14) * .8) + rand(-.1, .1), z: lerp(p.z, q.z, u), s: rand(.4, top ? 1.3 : .8), life: .35, c: new THREE.Color(pick(col)) }); })); ps.forEach(q => { fx.burst(q, { n: 30, color: col, s: .7, speed: 4, up: 2, g: -2, life: .7, spread: .3 }); }); }
    if (s.el === 'glace') { ps.forEach(q => { for (let i = 0; i < 26; i++) { const an = i / 26 * 6.283 * 2; fx.add({ x: q.x + Math.cos(an) * .9, y: i * .08, z: q.z + Math.sin(an) * .9, vx: -Math.cos(an) * 1.5, vz: -Math.sin(an) * 1.5, s: .6, life: .6, shape: 1, c: new THREE.Color(pick(col)) }); } }); await wait(.4); ps.forEach(q => fx.burst(q, { n: 26, color: col, shape: 1, s: .6, speed: 5, up: 2 })); }
    if (s.el === 'foudre') { for (let k = 0; k < 2; k++) { ps.forEach(q => { let x = q.x + rand(-.6, .6); for (let y = 8; y > .2; y -= .22) { x += (q.x - x) * .16 + rand(-.24, .24); fx.add({ x, y, z: q.z + .1, s: .45, life: .22, c: new THREE.Color(pick(col)) }); } }); this.flash('#fffbe0', .3); await wait(.13); } ps.forEach(q => fx.burst(q, { n: 20, color: col, shape: 1, s: .6, speed: 6 })); }
    if (s.el === 'lumiere') { ps.forEach(q => { for (let i = 0; i < 46; i++) fx.add({ x: q.x + rand(-.5, .5), y: rand(0, 6), z: q.z + rand(-.4, .4), vy: -3, s: .5, life: rand(.3, .8), shape: i % 2, c: new THREE.Color(pick(col)) }); }); this.flash('#fff', .35); await wait(.35); }
    ts.forEach(t => { if (t.hp > 0) { const r = this.calc(a, t, s); r.big = 1; this.hurt(t, r); } }); await wait(.65); this.focus = null;
  }
  a.model.pose = a.rest();
};
Battle.flash = function (c, o) { if (CALM) return; const f = $('flash'); f.style.background = c; tween(.25, u => f.style.opacity = o * (1 - u)); };

/* Choix de la cible : on clique dessus ou on navigue aux flèches */
Battle.target = async function (list) {
  if (!list.length) return -1; const i = await choose($('btargets'), list.map(u => ({ html: `<span>${u.name}${u.side ? '' : ` ${u.hp}/${u.hpMax}`}</span>${u.side ? bar(u.hp, u.hpMax, 'boss') : ''}<i class="hand"></i>` })), { place: (b, n) => { const u = list[n], [x, y] = this.screen(this.top(u)); const tel = innerWidth < 700; b.style.left = (tel ? innerWidth * (u.side ? .3 : .7) : clamp(x, 64, innerWidth - 64)) + 'px'; b.style.top = (tel ? 122 + n * 52 : Math.max(y, 74)) + 'px'; }, focus: n => this.focus = this.aimed = list[n] }); this.focus = this.aimed = null; return i;
};
Battle.heroTurn = async function (u) {
  u.guard = false; u.model.pose = 'ready'; const p = u.model.root.position; tween(.2, k => p.x = lerp(u.home.x, u.home.x - .6, k), E.out); let last = 0; const cmd = $('bcmd'), sub = $('bsub'), S = skillsOf(u.h);
  const close = () => { cmd.classList.remove('on'); sub.classList.remove('on'); };
  for (; ;) {
    cmd.classList.add('on'); sub.classList.remove('on'); const items = Object.keys(ITEMS).filter(k => G.items[k] > 0);
    const c = await choose(cmd, ['Attaque', u.id === 'pip' ? 'Techniques' : 'Magie', 'Objets', 'Défense', 'Fuite'].map((t, i) => ({ html: t, off: (i === 2 && !items.length) || (i === 4 && this.noflee) })), { cancel: false, start: last }); last = c; cmd.classList.remove('on');
    const targets = t => t === 'ennemi' ? this.alive(1) : t === 'allie' ? this.alive(0) : t === 'ko' ? this.units.filter(q => !q.side && q.hp <= 0) : t === 'ennemis' ? this.alive(1) : this.alive(0);
    const aim = async t => { const L = targets(t); if (!L.length) { Son.joue('non'); this.msg('Personne n’est K.O.'); wait(1).then(() => this.msg()); return null; } if (t === 'ennemis' || t === 'allies') return L; const i = await this.target(L); return i < 0 ? null : [L[i]]; };
    if (c === 0) { const t = await aim('ennemi'); if (t) { close(); await this.melee(u, t, { p: 1 }); return; } }
    if (c === 1) {
      sub.classList.add('on'); const list = el('div', 'list', '', sub); sub.innerHTML = ''; sub.appendChild(list); const d = el('p', 'desc', '', sub), i = await choose(list, S.map(k => ({ html: `<span>${SKILLS[k].n}</span><em>${SKILLS[k].mp} PM</em>`, off: u.mp < SKILLS[k].mp })), { focus: n => d.textContent = SKILLS[S[n]].d }); sub.classList.remove('on');
      if (i >= 0) { const s = SKILLS[S[i]], t = await aim(s.t); if (t) { close(); u.mp -= s.mp; this.status(u); this.msg(s.n); if (s.phys) await this.melee(u, t, s); else await this.magic(u, t, s); this.msg(); return; } }
    }
    if (c === 2) {
      sub.classList.add('on'); sub.innerHTML = ''; const list = el('div', 'list', '', sub), d = el('p', 'desc', '', sub), i = await choose(list, items.map(k => ({ html: `<span>${ITEMS[k].n}</span><em>×${G.items[k]}</em>` })), { focus: n => d.textContent = ITEMS[items[n]].d }); sub.classList.remove('on');
      if (i >= 0) { const s = ITEMS[items[i]], t = await aim(s.t); if (t) { close(); G.items[items[i]]--; this.msg(s.n); u.model.pose = 'cast'; await wait(.35); Son.joue('soin'); for (const q of t) { if (s.revive) { this.revive(q, s.revive); this.pop(q, 'Debout !', 'heal'); } if (s.hp) this.heal(q, s.hp); if (s.mp) { q.mp = Math.min(q.mpMax, q.mp + s.mp); this.pop(q, '+' + s.mp + ' PM', 'mana'); } } this.status(u); await wait(.7); this.msg(); return; } }
    }
    if (c === 3) { close(); u.guard = true; u.model.pose = 'guard'; Son.joue('ok'); this.pop(u, 'Défense', 'tag'); await wait(.4); return; }
    if (c === 4) { close(); this.msg('On se replie courageusement !'); await wait(.5); if (Math.random() < .75) { Son.joue('swing'); await Promise.all(this.alive(0).map(q => { q.model.root.rotation.y = Math.PI / 2; return this.go(q, 12, q.home.z, .7, 0); })); return 'flee'; } this.msg('Raté ! Les ennemis bloquent le passage.'); await wait(.9); this.msg(); return; }
  }
};
Battle.foeTurn = async function (u) {
  const al = this.alive(0), t = pick(al), k = u.f.sk; u.n = (u.n || 0) + 1; await wait(.18);
  if (u.kind === 'baron') {
    if (!u.rage && u.hp < u.hpMax * .5) { u.rage = 1; u.atk = Math.round(u.atk * 1.15); u.mag = Math.round(u.mag * 1.15); u.n = 2; u.model.pose = 'angry'; this.shake = .6; Son.joue('boum'); this.msg('« Ma moustache… vous l’avez DÉCOIFFÉE ! »'); this.scene.fx.burst(this.top(u), { n: 40, color: ['#ff4a6a', '#b06aff'], s: .6, speed: 5, up: 3 }); await wait(1.7); this.msg(); await this.barriere(3, { intro: 'Le Baron dresse une seconde barrière !' }); }
    const m = u.n % 4;
    if (m === 2) { this.msg('Ombre de moustache'); await this.magic(u, al, { el: 'ombre', p: .72 }); this.msg(); return; }
    if (m === 3) { u.model.pose = 'wind'; u.charge = 1; this.msg('Le Baron lève sa fourchette géante… Défendez-vous !'); Son.joue('lumiere'); await wait(1.5); this.msg(); return; }
    if (m === 0) { u.charge = 0; this.msg('Grand coup de fourchette !'); await this.melee(u, al, { p: 1.55 }); this.msg(); return; }
    await this.melee(u, [t], { p: 1 }); return;
  }
  if (k === 'charge') { if (u.charge) { u.charge = 0; this.msg('Charge du cochon !'); await this.melee(u, [t], { p: 1.9 }); this.msg(); return; } if (u.n % 3 === 2) { u.charge = 1; u.model.pose = 'angry'; this.msg('Le Sergent gratte le sol du pied… Défendez-vous !'); await wait(1.4); this.msg(); return; } }
  if (k === 'spores' && Math.random() < .35) { this.msg('Spores qui piquent'); await this.magic(u, al, { el: 'spores', p: .65 }); this.msg(); return; }
  if (k === 'morsure' && Math.random() < .4) { this.msg('Morsure gourmande'); const v = await this.melee(u, [t], { p: .9 }); this.msg(); if (u.hp > 0) this.heal(u, v * .5); return; }
  await this.melee(u, [t], { p: 1 });
};

async function fight(ids, { biome = 'plaine', music = 'combat', noflee = false, intro, barriere = 3 } = {}) {
  const B = Battle; $('toasts').innerHTML = ''; Son.joue('rencontre'); Son.musique(music); B.flash('#fff', .8); await iris(true, .6, true); $('hud').classList.add('off');
  const keep = JSON.stringify([G.team, G.items]);
  for (; ;) {
    const s = B.scene = B.arenas[biome] || (B.arenas[biome] = buildArena(biome)); if (B.units.length) B.units.forEach(u => u.model.root.parent && u.model.root.parent.remove(u.model.root)); B.units = []; B.noflee = noflee; s.fx.p = [];
    const n = G.team.length, m = ids.length;
    G.team.forEach((h, i) => { const model = makeAny(h.id), w = h.id === 'pip' && G.gear.includes('acier') ? 'steel' : HEROES[h.id].weapon; model.setWeapon(w); B.units.push({ side: 0, h, id: h.id, name: heroName(h.id), model, weapon: w, hp: h.hp, mp: h.mp, hpMax: stat(h, 'hp'), mpMax: stat(h, 'mp'), atk: stat(h, 'atk'), mag: stat(h, 'mag'), def: stat(h, 'def'), spd: stat(h, 'spd'), ct: rand(20, 60), home: new V3(2.4 + i * .85, 0, n === 1 ? .2 : (i - (n - 1) / 2) * 2.05), rest() { return this.hp < this.hpMax * .25 ? 'guard' : 'ready'; } }); });
    ids.forEach((k, i) => { const f = FOES[k], model = makeAny(k), same = ids.filter(q => q === k).length > 1 ? ' ' + 'ABCD'[ids.slice(0, i).filter(q => q === k).length] : ''; B.units.push({ side: 1, f, kind: k, name: f.n + same, model, hp: f.hp, hpMax: f.hp, mp: 0, atk: f.atk, mag: f.mag, def: f.def, spd: f.spd, ct: rand(0, 45), home: new V3(-3 - (m > 1 ? (i % 2) * 1.1 : 0), 0, m === 1 ? .1 : (i - (m - 1) / 2) * 1.8), rest() { return this.charge ? 'wind' : f.boss ? 'idle' : 'idle'; } }); });
    for (const u of B.units) { const r = u.model.root; r.position.copy(u.home); r.rotation.y = u.side ? Math.PI / 2 - .4 : -Math.PI / 2 + .45; s.add(r); u.model.pose = u.hp > 0 ? u.rest() : 'ko'; if (u.hp <= 0) { u.fallen = true; u.model.setWeapon(null); } }
    B.cam = new THREE.PerspectiveCamera(33, 1, .1, 120); B.intro = 1; B.on = true; G.mode = 'battle'; $('battle').classList.add('on'); B.cur = null; B.status(); B.order(); resize();
    B.units.forEach(u => { const p = u.model.root.position; p.x = u.home.x + (u.side ? -6 : 6); if (u.hp > 0) B.go(u, u.home.x, u.home.z, .7, .3); else p.x = u.home.x; }); tween(1.1, u => B.intro = 1 - u, E.out); await iris(false, .5); await wait(.35);
    B.msg(intro || [...new Set(ids)].map(k => { const c = ids.filter(q => q === k).length; return (c > 1 ? c + ' × ' : '') + FOES[k].n; }).join(' et ') + (m > 1 ? ' vous barrent la route !' : ' vous barre la route !')); await wait(1.1); B.msg();
    Maths.niveau = { plaine: 1, foret: 2, sombre: 3 }[biome]; const tuto = G.tuto || !barriere ? 0 : 1; let res = barriere ? await B.barriere(barriere, { fuite: !noflee, tuto }) === 'fuite' ? 'flee' : '' : ''; if (tuto && !res) { if (G.tuto !== 2) await tutoriel(2, 4); G.tuto = 1; } while (!res) {
      B.order(); const u = B.cur = B.advance(); B.status(u.side ? null : u); u.guard = false; const r = u.side ? await B.foeTurn(u) : await B.heroTurn(u); if (!u.side && u.hp > 0 && !u.guard) { u.model.pose = u.rest(); } if (!u.side && r !== 'flee') { const p = u.model.root.position, x = p.x; tween(.15, k => p.x = lerp(x, u.home.x, k)); }
      await wait(.32); if (r === 'flee') res = 'flee'; else if (!B.alive(1).length) res = 'win'; else if (!B.alive(0).length) res = 'lose';
    }
    B.units.filter(u => !u.side).forEach(u => { u.h.hp = Math.max(u.hp, 0); u.h.mp = u.mp; }); B.cur = null; $('border').innerHTML = '';
    if (res === 'win') { await B.victory(ids); }
    if (res === 'lose') { Son.musique('sombre'); await wait(.7); const w = $('bend'); w.innerHTML = '<h2>K.O. général</h2><p>Quelque part, au loin, on entend le roi crier encore plus fort.</p>'; const l = el('div', 'list', '', w); w.classList.add('on'); const c = await choose(l, [{ html: 'Réessayer le combat' }, { html: 'Rentrer au village se reposer' }], { cancel: false }); w.classList.remove('on'); [G.team, G.items] = JSON.parse(keep); await iris(true); if (c === 0) { Son.musique(music); continue; } G.team.forEach(h => { h.hp = stat(h, 'hp'); h.mp = stat(h, 'mp'); }); B.end(); return 'lose'; }
    G.team.forEach(h => { if (h.hp <= 0) h.hp = 1; }); await iris(true); B.end(); return res;
  }
}
Battle.end = function () { this.on = false; this.finDome(); this.units.forEach(u => u.model.root.parent && u.model.root.parent.remove(u.model.root)); this.units = []; $('battle').classList.remove('on'); $('hud').classList.remove('off'); this.msg(); G.mode = 'map'; };
Battle.victory = async function (ids) {
  await wait(.4); Son.musique('victoire'); this.win = 1; this.alive(0).forEach(u => { u.model.pose = u.id === 'pip' ? 'win' : 'cheer'; u.model.mood = 'happy'; u.model.root.rotation.y = -.25; });
  const xp = ids.reduce((a, k) => a + FOES[k].xp, 0), gold = ids.reduce((a, k) => a + FOES[k].gold, 0), loot = ids.filter(k => FOES[k].drop && Math.random() < .32).map(k => FOES[k].drop); G.gold += gold; loot.forEach(k => G.items[k] = (G.items[k] || 0) + 1); const ups = [];
  for (const h of G.team) { h.xp += xp; while (h.xp >= xpFor(h.lvl)) { h.xp -= xpFor(h.lvl); const a = stat(h, 'hp'), b = stat(h, 'mp'); h.lvl++; h.hp = Math.min(stat(h, 'hp'), Math.max(h.hp, 0) + stat(h, 'hp') - a + 12); h.mp += stat(h, 'mp') - b; const s = HEROES[h.id].learn[h.lvl]; ups.push(`<li><b>${heroName(h.id)}</b> passe niveau ${h.lvl} !${s ? ` Apprend <b>${SKILLS[s].n}</b>.` : ''}</li>`); } }
  if (ups.length) Son.joue('niveau'); const w = $('bend'); w.innerHTML = `<h2>Victoire !</h2><p class="gains"><span><b>${xp}</b> XP</span><span><b>${gold}</b> écus</span>${loot.map(k => `<span>${ITEMS[k].n}</span>`).join('')}</p><ul>${ups.join('') || G.team.map(h => `<li><b>${heroName(h.id)}</b> niveau suivant dans ${xpFor(h.lvl) - h.xp} XP</li>`).join('')}</ul>`; const l = el('div', 'list', '', w); w.classList.add('on'); await choose(l, [{ html: 'Continuer' }], { cancel: false }); w.classList.remove('on'); this.win = 0;
};
Battle.update = function (dt) {
  if (this.stop > 0) { this.stop -= dt; dt *= .1; } for (const u of this.units) { u.model.update(dt); u.flash = u === this.aimed ? .22 + .2 * Math.sin(TIME.value * 9) : damp(u.flash || 0, 0, 12, dt); u.model.mat.emissive.setScalar(u.flash * .8); u.kick = damp(u.kick || 0, 0, 10, dt); u.model.body.position.x = 0; u.model.body.position.z = -Math.abs(u.kick) + (u.lunge || 0); if (u.fallen && !u.side && !this.win) u.model.pose = 'ko'; }
  this.majDome(dt); this.scene.fx.update(dt); this.shake = damp(this.shake, 0, 7, dt); const c = this.cam, as = innerWidth / innerHeight, D = Math.max(12.4, (as < 1 ? 12.8 : 11.6) / (2 * Math.tan(33 * Math.PI / 360) * as)), t = TIME.value, F = this.focus, I = this.intro || 0, big = !this.win && this.units.some(u => u.side && u.model.h > 2.3) ? 1 : 0;
  this.look = this.look || new V3(0, 1, 0); const zoom = this.win ? .84 : this.quiz ? 1.06 : (F ? .9 : 1) * (1 + big * .16), tx = this.win ? 3 : F ? F.home.x * .32 : 0; this.z = damp(this.z || 1, zoom, 4, dt); this.look.x = damp(this.look.x, tx, 4, dt); this.look.y = this.win ? damp(this.look.y, .1, 4, dt) : damp(this.look.y, this.quiz ? (as < 1 ? -3.2 : -1.9) : .95 + big * .55, 4, dt);
  const an = Math.sin(t * .22) * .05 + I * .7, d = D * this.z * (1 + I * .35), sh = CALM ? 0 : this.shake; c.position.set(this.look.x + Math.sin(an) * d + rand(-sh, sh) * .3, 1.2 + d * (.3 + I * .15) + rand(-sh, sh) * .3, Math.cos(an) * d * .95); c.lookAt(this.look); this.scene.fog.near = d + 12; this.scene.fog.far = d + 50;
};
