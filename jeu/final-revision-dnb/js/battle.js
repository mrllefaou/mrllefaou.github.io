'use strict';
/* ---------- Combat au tour par tour ---------- */
const Battle = { on: false, quiz: false, dome: null, units: [], arenas: {}, shake: 0 };
const stat = (h, k, eq = h.eq) => { const H = HEROES[h.id]; return Math.round((H[k] + H.g[k] * (h.lvl - 1) + bonus(eq, k)) * (1 + talent(h, k))); };
/* Techniques des professeurs : rang 1 découverte, 2 maîtrise (moins chère), 3 excellence (invocation) */
const rangDe = p => (G.prof && G.prof[p] || { rang: 0 }).rang;
const skillsOf = h => [...Object.entries(HEROES[h.id].learn).filter(([l]) => h.lvl >= l).map(([, s]) => s), ...Object.keys(MAITRES).filter(p => (MAITRES[p].h || 'pip') === h.id).flatMap(p => [...(rangDe(p) ? [MAITRES[p].tech] : []), ...(rangDe(p) > 2 ? [p] : [])])];
const coutDe = k => SKILLS[k].prof && !SKILLS[k].invoc && rangDe(SKILLS[k].prof) > 1 ? SKILLS[k].mp - 2 : SKILLS[k].mp;
const heroName = id => CAST[id].name;

Battle.screen = function (v) { const p = v.clone().project(this.cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
Battle.top = u => u.model.root.position.clone().setY((u.perche || 0) + u.model.h + .25);
Battle.pop = function (u, txt, cls = '') { const [x, y] = this.screen(this.top(u)); const d = el('div', 'dmg ' + cls, txt, $('float')); d.style.left = x + rand(-8, 8) + 'px'; d.style.top = y + 'px'; tween(1.1).then(() => d.remove()); };
Battle.msg = function (t) { const m = $('bmsg'); m.innerHTML = t || ''; m.classList.toggle('on', !!t); };
Battle.alive = function (side) { return this.units.filter(u => u.side === side && u.hp > 0); };
Battle.status = function (cur) {
  $('bparty').innerHTML = this.units.filter(u => !u.side).map(u => `<div class="row${u === cur ? ' cur' : ''}${u.hp <= 0 ? ' ko' : u.hp < u.hpMax * .3 ? ' low' : ''}"><img src="${PORTRAIT[u.id]}" alt=""><span class="nm">${u.name}</span><span class="st"><em>PV</em><strong>${u.hp}</strong><small>/${u.hpMax}</small>${bar(u.hp, u.hpMax, 'hp')}</span><span class="st"><em>PM</em><strong>${u.mp}</strong>${bar(u.mp, u.mpMax, 'mp')}</span></div>`).join('');
  const B = this.units.filter(u => u.side && u.f.boss); $('bboss').innerHTML = B.map(b => `<div><span>${b.name}</span>${bar(b.hp, b.hpMax, 'boss')}</div>`).join(''); $('bboss').hidden = !B.length;
};
Battle.order = function () { // simule les prochains tours
  const l = this.units.filter(u => u.hp > 0).map(u => ({ u, ct: u.ct })), out = []; while (out.length < 7 && l.length) { l.sort((a, b) => (100 - a.ct) / a.u.spd - (100 - b.ct) / b.u.spd); const n = l[0], dt = Math.max(0, (100 - n.ct) / n.u.spd); l.forEach(e => e.ct += dt * e.u.spd); n.ct = 0; out.push(n.u); }
  $('border').innerHTML = out.map((u, i) => `<span class="${u.side ? 'foe' : ''}${i ? '' : ' now'}">${PORTRAIT[u.kind || u.id] ? `<img src="${PORTRAIT[u.kind || u.id]}" alt="${u.name}">` : `<b class="k-${u.kind}"></b>`}</span>`).join(''); return out[0];
};
Battle.advance = function () { const l = this.units.filter(u => u.hp > 0); l.sort((a, b) => (100 - a.ct) / a.spd - (100 - b.ct) / b.spd); const n = l[0], dt = Math.max(0, (100 - n.ct) / n.spd); l.forEach(u => u.ct += dt * u.spd); n.ct = 0; return n; };

/* Le poids de la défense dépend du niveau de l'équipe : les coups gardent la même force relative du début à la fin du jeu */
const poids = () => 20 + Math.max(0, Math.max(...G.team.map(h => h.lvl)) - 6) * 1.1;
Battle.calc = function (a, t, { p = 1, phys, el: e, vise }) { let v = (phys ? a.atk : a.mag) * 2 * p * poids() / (poids() + (phys ? t.def : t.def * .6)) * rand(.92, 1.08), crit = phys && !a.side && Math.random() < .1 + talent(a.h, 'crit'), weak = e && t.f && t.f.weak === e; if (crit) v *= 1.6; if (weak) v *= 1.6 + talent(a.h, 'faible'); if (t.guard) v *= .45; if (t.sonne) v *= t.chute ? 2 : 1.5; if (t.par) v *= amorti(); if (t.perche && !vise) v *= amorti() * .4; if (t.gonfle) v *= amorti(); if (a.gonfle) v *= 1.25; { const K = mecaB(); if (K && K.calc) v *= K.calc(this, a, t, { p, phys, el: e, vise }); } if (t.marque) v *= 1.3; if (!t.side && this.egide > 0) v *= .4; return { v: Math.max(1, Math.round(v)), crit, weak, par: t.par, faux: t.gonfle, haut: t.perche && !vise }; };
Battle.hurt = function (t, r) {
  this.noteRel(r.v); { const K = mecaB(); if (K && K.touche) K.touche(this, t, r); }   t.hp = Math.max(t.paliers && t.paliers.length ? 1 : 0, t.hp - r.v); t.flash = 1; t.model.pose = t.guard ? 'guard' : 'hurt'; t.kick = t.side ? -.35 : .35; this.shake = Math.max(this.shake, r.crit || r.big ? .5 : .2);
  this.pop(t, r.v, (t.side ? '' : 'us') + (r.crit || r.weak ? ' big' : '')); if (r.crit) this.pop(t, 'Critique !', 'tag'); else if (r.par) this.pop(t, 'Entre parenthèses', 'tag'); else if (r.haut) this.pop(t, 'Trop haut !', 'tag'); else if (r.faux) this.pop(t, 'Chiffres gonflés', 'tag'); else if (r.weak) this.pop(t, 'Point faible !', 'tag');
  const c = t.model.root.position.clone().setY((t.perche || 0) + t.model.h * .5); this.scene.fx.burst(c, { n: 9, color: ['#fff', '#ffe066'], shape: 1, s: .5, speed: 5, g: 2, life: .4 }); this.scene.fx.add({ x: c.x, y: c.y, z: c.z + .4, s: 2.6, life: .3, shape: 2, c: new THREE.Color('#fff') }); this.status(this.cur);
  wait(.35).then(() => { if (t.hp > 0) t.model.pose = t.guard ? 'guard' : t.rest(); else this.fall(t); });
};
Battle.fall = function (t) {
  if (t.fallen) return; t.fallen = true; const haut = t.perche || 0; if (haut) this.descend(t); if (t.parM) this.ouvreParentheses(t, 1); this.degonfle(t); if (!t.side) { t.model.pose = 'ko'; t.model.setWeapon(null); return; } Son.joue('mort'); const p = t.model.root.position.clone().setY(haut + t.model.h * .4);
  if (t.f.boss) { t.model.pose = 'ko'; t.model.setWeapon(null); this.scene.fx.burst(p, { n: 40, color: ['#ffd75e', '#fff', '#ff7ac0'], shape: 1, s: .5, speed: 6, up: 4 }); return; }
  this.scene.fx.burst(p, { n: 22, color: ['#ffffff', '#e4d6ff', '#c9b0ff'], s: .6, speed: 3, up: 1, g: -1, life: .7 }); const s = t.model.root.scale.x; tween(.3, u => t.model.root.scale.setScalar(s * (1 - u) + .001), E.inn).then(() => t.model.root.visible = false);
};
Battle.revive = function (t, k) { t.fallen = false; t.hp = Math.round(t.hpMax * k); t.model.setWeapon(t.weapon); t.model.pose = 'ready'; t.ct = 0; };
Battle.heal = function (t, v) { if (t.hp <= 0) return; v = Math.min(Math.round(v), t.hpMax - t.hp); t.hp += v; this.pop(t, '+' + v, 'heal'); const p = t.model.root.position; for (let i = 0; i < 16; i++) this.scene.fx.add({ x: p.x + rand(-.5, .5), y: rand(0, .6), z: p.z + rand(-.4, .5), vy: rand(1.2, 2.6), life: rand(.5, 1), s: .28, shape: i % 2, c: new THREE.Color(pick(['#7df0a0', '#d8ffe0', '#fff6a8'])) }); this.status(this.cur); };

Battle.go = async function (u, x, z, d = .28, hop = .5) { const p = u.model.root.position, a = p.x, b = p.z, y0 = u.perche ? p.y : 0, y1 = u.perche && x === u.home.x && z === u.home.z ? u.perche : 0; u.model.speed = 6; await tween(d, k => { p.x = lerp(a, x, k); p.z = lerp(b, z, k); p.y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * hop; }, E.io); u.model.speed = 0; p.y = y1; };
Battle.melee = async function (a, ts, o) {
  const t = ts[0], many = ts.length > 1, dir = a.side ? 1 : -1; this.focus = many ? null : t; await this.go(a, many ? -dir * -1.2 : t.home.x - dir * (1.05 + (a.model.h > 2 ? .6 : 0) + (t.model.h > 2 ? .5 : 0)), many ? 0 : t.home.z + .02);
  a.model.pose = 'wind'; await wait(.2); Son.joue('swing'); a.model.pose = 'swing'; if (many) { const r = a.model.root, s = r.rotation.y; tween(.4, u => r.rotation.y = s + u * Math.PI * 4).then(() => r.rotation.y = s); } if (!a.model.armR) tween(.25, u => a.lunge = Math.sin(u * Math.PI) * .7);
  await wait(.07); Son.joue('coup'); let sum = 0; for (const q of ts) { const r = this.calc(a, q, Object.assign({ phys: 1 }, o)); r.big = o.p > 1.6; this.hurt(q, r); sum += r.v; if (q.protege && a.side && q.hp > 0) { this.pop(q, 'Renvoi !', 'tag'); this.hurt(a, { v: Math.max(4, Math.round(q.atk * .9)) }); } } this.stop = CALM ? 0 : .06; await wait(.38); if (a.hp > 0) a.model.pose = a.rest(); this.focus = null; if (a.hp > 0) await this.go(a, a.home.x, a.home.z, .3); return sum;
};
Battle.magic = async function (a, ts, s) {
  const fx = this.scene.fx, p = a.model.root.position, col = { feu: ['#ff7a2e', '#ffd75e', '#ff4a3c'], glace: ['#8fe8ff', '#fff', '#5fc0ff'], foudre: ['#fff27a', '#fff', '#ffcf3f'], lumiere: ['#fff6c0', '#fff', '#ffe066'], ombre: ['#b06aff', '#ff7ac0', '#5a3a92'], spores: ['#ff9a7a', '#ffe0a0'] }[s.el] || ['#7df0a0', '#fff'];
  a.model.pose = 'cast'; for (let i = 0; i < 26; i++) { const an = i / 26 * 6.283; fx.add({ x: p.x + Math.cos(an) * .9, y: .08, z: p.z + Math.sin(an) * .7, vy: rand(1, 2.6), s: .22, life: rand(.4, .8), shape: i % 2, c: new THREE.Color(pick(col)) }); } fx.add({ x: p.x, y: .3, z: p.z, s: 3.2, life: .5, shape: 2, c: new THREE.Color(col[0]) }); await wait(.55);
  if (s.heal) { Son.joue('soin'); for (const t of ts) this.heal(t, a.mag * 2 * s.heal * rand(.95, 1.05) * (1 + talent(a.h, 'soin'))); await wait(.7); }
  else if (s.revive) { Son.joue('soin'); this.revive(ts[0], s.revive); this.pop(ts[0], 'Debout !', 'heal'); this.status(a); await wait(.7); }
  else {
    this.focus = ts.length > 1 ? null : ts[0]; Son.joue({ feu: 'feu', glace: 'glace', foudre: 'foudre', lumiere: 'lumiere', ombre: 'boum', spores: 'feu' }[s.el]);
    const ps = ts.map(t => t.model.root.position.clone().setY((t.perche || 0) + t.model.h * .5));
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
  u.guard = false; u.protege = 0; u.model.pose = 'ready'; const p = u.model.root.position; tween(.2, k => p.x = lerp(u.home.x, u.home.x - .6, k), E.out); let last = 0; const cmd = $('bcmd'), sub = $('bsub'), S = skillsOf(u.h);
  const close = () => { cmd.classList.remove('on'); sub.classList.remove('on'); };
  for (; ;) {
    cmd.classList.add('on'); sub.classList.remove('on'); const items = Object.keys(ITEMS).filter(k => G.items[k] > 0);
    const K = mecaB(), O = K ? [0, 1, 8, 2, 3, 4] : this.meca === 'fusion' ? [0, 1, 5, 2, 3, 4] : this.meca === 'grappin' ? [0, 1, 6, 2, 3, 4] : this.meca === 'analyse' ? [0, 1, 7, 2, 3, 4] : [0, 1, 2, 3, 4], N = ['Attaque', u.id === 'pip' ? 'Techniques' : 'Magie', 'Objets', 'Défense', 'Fuite', `<span>Fusion</span><i class="encre">${Array.from({ length: ENCRE_MAX }, (_, i) => `<b class="${i < this.encre ? 'k' : ''}"></b>`).join('')}</i>`, 'Grappin', 'Analyse', K && K.cmd(this)];
    if (!last && this.meca === 'grappin' && !this.alive(1).some(q => !q.perche)) last = O.indexOf(6); last = await choose(cmd, O.map(i => ({ html: N[i], off: (i === 2 && !items.length) || (i === 4 && this.noflee) || (i === 5 && this.encre < ENCRE_MAX) || (i === 6 && !perches(this.alive(1)).length) || (i === 7 && this.rel.length < 3 && !gonfles(this.alive(1)).length) || (i === 8 && K.off && K.off(this, u)) })), { cancel: false, start: last }); const c = O[last]; cmd.classList.remove('on');
    const targets = t => t === 'ennemi' ? this.alive(1) : t === 'allie' ? this.alive(0) : t === 'ko' ? this.units.filter(q => !q.side && q.hp <= 0) : t === 'ennemis' ? this.alive(1) : t === 'soi' ? [u] : this.alive(0);
    const aim = async (t, phys) => { const L = targets(t).filter(q => !phys || !q.perche); if (!L.length) { Son.joue('non'); this.msg(phys ? 'Ils sont tous perchés ! Utilise le <b>Grappin</b>.' : 'Personne n’est K.O.'); wait(1).then(() => this.msg()); return null; } if (t === 'ennemis' || t === 'allies' || t === 'soi') return L; const i = await this.target(L); return i < 0 ? null : [L[i]]; };
    if (c === 5) { if (await this.fusion(u)) { close(); return 'fusion'; } }
    if (c === 6) { if (await this.grappin(u)) { close(); return; } continue; }
    if (c === 7) { if (await this.analyse(u)) { close(); return; } continue; }
    if (c === 8) { const r = await K.action(this, u); if (r !== false) { close(); return r; } continue; }
    if (c === 0) { const t = await aim('ennemi', 1); if (t) { close(); await this.melee(u, t, { p: 1 }); return; } }
    if (c === 1) {
      sub.classList.add('on'); const list = el('div', 'list', '', sub); sub.innerHTML = ''; sub.appendChild(list); const d = el('p', 'desc', '', sub), i = await choose(list, S.map(k => ({ html: `<span${this.rature === k ? ' class="rature"' : ''}>${SKILLS[k].n}</span><em>${coutDe(k)} PM</em>`, off: u.mp < coutDe(k) || (SKILLS[k].invoc && this.appel) || (SKILLS[k].double && u.mp < 12) || this.rature === k })), { focus: n => d.textContent = SKILLS[S[n]].d }); sub.classList.remove('on');
      if (i >= 0 && SKILLS[S[i]].double) { const C = await this.choisitDouble(u, S, aim); if (C) { close(); await this.lanceDouble(u, C); return; } }
      else if (i >= 0) { const s = SKILLS[S[i]], t = await aim(s.t, s.phys && !s.invoc); if (t) { close(); this.tech = S[i]; u.mp -= coutDe(S[i]); this.status(u); this.msg(s.n); if (s.invoc) await this.invoque(u, t, s); else if (s.fait) await this[s.fait](u, t, s); else if (s.diag) await this.diagnostic(u, t[0]); else if (s.garde) await this.protege(u); else if (s.phys) { await this.melee(u, t, s); if (s.echo && t[0].hp > 0) await this.echo(u, t, s); } else await this.magic(u, t, s); this.msg(); return; } }
    }
    if (c === 2) {
      sub.classList.add('on'); sub.innerHTML = ''; const list = el('div', 'list', '', sub), d = el('p', 'desc', '', sub), i = await choose(list, items.map(k => ({ html: `<span>${ITEMS[k].n}</span><em>×${G.items[k]}</em>` })), { focus: n => d.textContent = ITEMS[items[n]].d }); sub.classList.remove('on');
      if (i >= 0) { const s = ITEMS[items[i]], t = await aim(s.t); if (t) { close(); G.items[items[i]]--; this.msg(s.n); u.model.pose = 'cast'; await wait(.35); Son.joue('soin'); for (const q of t) { if (s.revive) { this.revive(q, s.revive); this.pop(q, 'Debout !', 'heal'); } if (s.hp) this.heal(q, s.hp); if (s.mp) { q.mp = Math.min(q.mpMax, q.mp + s.mp); this.pop(q, '+' + s.mp + ' PM', 'mana'); } } this.status(u); await wait(.7); this.msg(); return; } }
    }
    if (c === 3) { close(); u.guard = true; u.model.pose = 'guard'; Son.joue('ok'); this.pop(u, 'Défense', 'tag'); await wait(.4); return; }
    if (c === 4) { close(); this.msg('On se replie courageusement !'); await wait(.5); if (facile() || Math.random() < .75) { Son.joue('swing'); await Promise.all(this.alive(0).map(q => { q.model.root.rotation.y = Math.PI / 2; return this.go(q, 12, q.home.z, .7, 0); })); return 'flee'; } this.msg('Raté ! Les ennemis bloquent le passage.'); await wait(.9); this.msg(); return; }
  }
};
Battle.foeTurn = async function (u) {
  const al = this.alive(0), garde = al.find(q => q.protege), t = garde || pick(al), k = u.f.sk; u.n = (u.n || 0) + 1; if (u.marque) u.marque--; await wait(.18);
  if (u.ebloui) { u.ebloui = 0; this.msg(u.name + ' cherche encore son bon profil…'); await wait(1.3); u.model.pose = u.rest(); this.msg(); return; }
  if (this.meca === 'contre') { // Monde 2 : le gros coup annoncé part au tour suivant de l'ennemi
    if (u.sonne) { u.sonne = 0; this.msg(u.name + ' retrouve son équilibre.'); await wait(1.1); u.model.pose = u.rest(); this.msg(); return; }
    if (u.charge) return this.contre(u, u.f.boss ? al : [t], `${u.name} frappe !`, u.f.boss ? 1.35 : 1.7);
    if (++this.depuis > 1 && !this.alive(1).some(q => q.charge)) return void await this.prepare(u);
  }
  if (this.meca === 'fusion' && await this.tourLettres(u, al, t)) return;
  if (this.meca === 'grappin' && await this.tourAngles(u, al, t)) return;
  if (this.meca === 'analyse' && await this.tourAnalyse(u, al, t)) return;
  { const K = mecaB(); if (K && await K.tour(this, u, al, t)) return; }
  if (u.kind === 'narcisse') {
    const m = u.n % 5;
    if (m === 2) return this.images(u);
    if (m === 3) { this.msg('Flash en pleine figure'); await this.magic(u, al, { el: 'lumiere', p: .72 }); this.msg(); return; }
    if (m === 4) { u.model.pose = 'wind'; u.charge = 1; this.msg('Narcisse lève son miroir géant… Défendez-vous !'); Son.joue('lumiere'); await wait(1.5); this.msg(); return; }
    if (m === 0) { u.charge = 0; this.msg('Grand coup de miroir !'); await this.melee(u, al, { p: 1.55 }); this.msg(); return; }
    await this.melee(u, [t], { p: 1 }); return;
  }
  if (u.kind === 'hypo') {
    const m = u.n % 4;
    if (m === 1) { this.msg('Boule de neige géante'); await this.magic(u, al, { el: 'glace', p: .95 }); this.msg(); return; } return void await this.melee(u, [t], { p: 1 });
  }
  if (u.kind === 'dragon') {
    const m = u.n % 5;
    if (m === 1) { this.msg('Souffle en triangle'); await this.magic(u, al, { el: 'glace', p: 1 }); this.msg(); return; } if (m === 3) { this.msg('Grand coup de queue'); await this.melee(u, al, { p: .8 }); this.msg(); return; } return void await this.melee(u, [t], { p: m === 4 ? 1.35 : 1 });
  }
  if (u.kind === 'hypotenie') {
    const m = u.n % 5;
    if (m === 1) { this.msg('« Votre ombre dépasse ! »'); await this.magic(u, al, { el: 'ombre', p: .8 }); this.msg(); return; } if (m === 4) { this.msg('« Quatre-vingt-dix degrés ! »'); await this.melee(u, [t], { p: 1.45 }); this.msg(); return; } return void await this.melee(u, [t], { p: 1 });
  }
  if (k === 'cercle' && Math.random() < .35) { this.msg('Le compas trace un grand cercle'); await this.melee(u, al, { p: .7 }); this.msg(); return; }
  if (k === 'pique' && Math.random() < .4) { this.msg(u.kind === 'groinposte' ? 'Grand coup de tampon !' : 'Piqué en pointe'); await this.melee(u, [t], { p: 1.35 }); this.msg(); return; }
  if (k === 'charge') { if (u.charge) { u.charge = 0; this.msg('Charge du cochon !'); await this.melee(u, [t], { p: 1.9 }); this.msg(); return; } if (u.n % 3 === 2) { u.charge = 1; u.model.pose = 'angry'; this.msg('Groin-Groin gratte le sol du pied… Défendez-vous !'); await wait(1.4); this.msg(); return; } }
  if (k === 'spores' && Math.random() < .35) { this.msg('Spores qui piquent'); await this.magic(u, al, { el: 'spores', p: .65 }); this.msg(); return; }
  if (k === 'morsure' && Math.random() < .4) { this.msg('Morsure gourmande'); const v = await this.melee(u, [t], { p: .9 }); this.msg(); if (u.hp > 0) this.heal(u, v * .5); return; }
  if (k === 'gobe' && Math.random() < .45) { const x = ri(3, 7), y = 2 * x + 3; this.msg(`Il avale ${x}… et recrache ${y} !`); u.model.sq = 1; await wait(.9); Son.joue('coup'); this.hurt(t, { v: t.guard ? Math.ceil(y / 2) : y }); await wait(.7); this.msg(); return; }
  if (k === 'flash' && Math.random() < .45) { this.msg('Éclat de miroir'); await this.magic(u, [t], { el: 'lumiere', p: .85 }); this.msg(); return; }
  await this.melee(u, [t], { p: 1 });
};
/* Le contre, mécanique du Monde 2 : l'ennemi annonce un gros coup, et la bonne réponse le lui renvoie.
   Un coup renvoyé le laisse déséquilibré : il passe son tour et encaisse une fois et demie les dégâts. */
Battle.prepare = async function (u, suite = '') { this.depuis = 0; u.charge = 1; u.model.pose = 'wind'; this.focus = u; Son.joue('lumiere'); this.pop(u, 'Gros coup !', 'tag'); this.msg(`${u.name} prépare un gros coup !${suite}`); await wait(1.4); this.msg(); this.focus = null; };
Battle.contre = async function (u, ts, annonce, p, fam) {
  u.model.pose = 'wind'; u.charge = 1; this.focus = u; Son.joue('lumiere'); this.msg(annonce); await wait(1.1); this.msg(); this.focus = null; const f = fam ? pick(fam) : this.refaire; this.refaire = null; const q0 = fam ? MONDE2.gen[f](Math.min(3, Maths.niveau)) : Maths.tire(Maths.niveau, f); this.quiz = true; $('battle').classList.add('quiz'); const r = await Maths.pose(q0, { total: 1, fuite: !this.noflee, titre: 'Renvoie le coup !' }); this.quiz = false; $('battle').classList.remove('quiz'); await wait(.25); u.charge = 0; this.depuis = 0; if (r === 'fuite') return 'flee';
  if (r === 'ok') {
    const q = this.alive(0).find(h => h.id === 'pip') || this.alive(0)[0], P = q.model.root.position, U = u.model.root.position; q.model.pose = 'guard'; u.model.pose = 'swing'; Son.joue('swing'); await tween(.3, k => { this.scene.fx.add({ x: lerp(U.x, P.x - .7, k), y: 1.2 + Math.sin(k * 3.14) * .5, z: lerp(U.z, P.z, k), s: 1, life: .3, shape: 2, c: new THREE.Color('#ff9a3c') }); }); Son.joue('glace'); this.shake = .5; this.flash('#dff4ff', .5); this.scene.fx.burst(new V3(P.x - .8, 1.2, P.z), { n: 24, color: ['#ffd75e', '#fff', '#8fd0ff'], shape: 1, s: .5, speed: 5 });
    await tween(.3, k => { for (let i = 0; i < 3; i++) this.scene.fx.add({ x: lerp(P.x - .7, U.x, k), y: 1.2 + rand(-.15, .15), z: lerp(P.z, U.z, k), s: .8, life: .35, shape: i % 2, c: new THREE.Color(pick(['#8fd0ff', '#fff', '#ffd75e'])) }); }); q.model.pose = q.rest(); this.msg('Contre parfait ! L’ennemi est déséquilibré.'); this.alive(0).forEach(h => { h.mp = Math.min(h.mpMax, h.mp + 2); }); u.sonne = 1; this.hurt(u, { v: Math.round((q.atk * 2.1 + 14) * p / 1.5 * rand(.95, 1.05)), big: 1 }); u.ct = 0; await wait(1); this.msg(); if (u.hp > 0) u.model.pose = u.rest(); return u.hp > 0 ? 'ok' : 'fin';
  }
  this.refaire = q0.fam in MONDE2.gen ? q0.fam : null; this.msg('Le coup passe !'); await this.melee(u, ts.filter(t => t.hp > 0), { p }); this.msg(); return this.alive(0).length ? '' : 'fin';
};
/* Garde d'équerre : Pip se met devant ses amis jusqu'à son prochain tour */
Battle.protege = async function (u) { u.guard = true; u.protege = 1; u.model.pose = 'guard'; Son.joue('lumiere'); const p = u.model.root.position; for (let i = 0; i < 30; i++) { const k = i / 30, [x, y] = k < .33 ? [-.8, 2 - k * 6] : k < .66 ? [-.8 + (k - .33) * 5, 0] : [.85 - (k - .66) * 5, (k - .66) * 6]; this.scene.fx.add({ x: p.x + x, y: y + .1, z: p.z + .5, s: .5, life: 1, shape: 1, c: new THREE.Color(pick(['#ffd75e', '#8fd0ff', '#fff'])) }); } this.pop(u, 'Garde d’équerre', 'tag'); await wait(.8); };
/* Paliers des boss : [part de vie restante, nombre de questions]. Un boss ne peut pas tomber avant de les avoir tous passés.
   Monde 1 : une nouvelle barrière. Monde 2 : un enchaînement de gros coups à renvoyer. Monde 3 : parenthèses ou copies. Monde 4 : un perchoir à atteindre. Monde 5 : un prix, une moyenne ou une médiane à calculer. Leur nombre dépend de la difficulté (voir difficulte.js). */
Battle.bouclierBoss = async function () {
  const u = this.alive(1).find(q => q.paliers.length && q.hp <= q.hpMax * q.paliers[0][0]); if (!u) return; const [, n] = u.paliers.shift(), dernier = !u.paliers.length; if (dernier) Son.tension(1);
  if (u.kind === 'narcisse' && !u.rage) { u.rage = 1; u.atk = Math.round(u.atk * 1.15); u.mag = Math.round(u.mag * 1.15); u.n = 2; u.charge = 0; u.model.pose = 'angry'; this.shake = .6; Son.joue('boum'); this.msg('« Mon reflet… Vous l’avez rayé. Je vais rayer le vôtre. »'); this.scene.fx.burst(this.top(u), { n: 40, color: ['#ff4a6a', '#e6dcff'], s: .6, speed: 5, up: 3 }); await wait(1.7); this.msg(); u.model.pose = u.rest(); }
  if (this.meca === 'contre') {
    const D = u.kind === 'dragon' ? [['Le dragon plonge !', ['hyp', 'cote']], ['Il remonte en flèche !', ['thales']], ['Il se pose, et réfléchit.', ['recPyth', 'recThales']]].slice(0, n + 1) : u.kind === 'hypotenie' && n > 1 ? [['Première équerre : celle de Pythagore !', ['hyp', 'cote']], ['Seconde équerre : celle de Thalès !', ['thales']]] : Array.from({ length: n }, (_, i) => [i ? 'Et encore un !' : dernier ? `${u.name} joue sa dernière carte !` : `${u.name} s’énerve : deux gros coups de suite !`]);
    u.sonne = 0; for (const [t, fam] of D) { const r = await this.contre(u, this.alive(0), t, 1.15, fam); if (r === 'fin' || u.hp <= 0 || !this.alive(0).length) return; } return;
  }
  if (this.meca === 'fusion') return this.phrase(u, n);
  if (this.meca === 'grappin') return this.vise(u, n);
  if (this.meca === 'analyse') return this.calcule5(u, n);
  if (mecaB()) return mecaB().palier(this, u, n);
  await this.barriere(n, { intro: `${u.name} dresse ${dernier ? 'une dernière' : 'une nouvelle'} barrière !` });
};
/* Coup d'image : une image bleutée de Pip répète l'attaque */
Battle.echo = async function (u, t, s) {
  const m = makeHero(u.h, true); m.mat.transparent = true; m.mat.opacity = .72; m.mat.emissive.set('#2f86c8'); m.root.position.copy(u.home).add(new V3(.5, 0, -.9)); m.root.rotation.y = u.model.root.rotation.y; this.scene.add(m.root); this.extras.push(m); Son.joue('lumiere'); this.scene.fx.burst(m.root.position.clone().setY(1), { n: 24, color: ['#8fd8ff', '#fff'], shape: 1, s: .5, speed: 3 }); this.msg('L’image de Pip attaque à son tour !'); await wait(.4);
  await this.melee(Object.assign({}, u, { model: m, home: m.root.position.clone(), rest: () => 'ready' }), t, { p: s.p * s.echo }); this.scene.fx.burst(m.root.position.clone().setY(1), { n: 24, color: ['#8fd8ff', '#fff'], shape: 1, s: .5, speed: 3 }); this.retire(m);
};
Battle.retire = function (m) { this.extras = this.extras.filter(q => q !== m); m.root.parent && m.root.parent.remove(m.root); libere(m.root); };
/* Invocation : Ada trace une courbe qui balaie le terrain */
Battle.invoque = async function (u, ts, s) {
  this.appel = 1; u.model.pose = 'cast'; Son.joue('lumiere'); this.flash('#c4fff0', .5); const m = makeAny(s.prof), E2 = s.prof === 'theo', E3 = s.prof === 'devora', E4 = s.prof === 'angele', E5 = s.prof === 'sonia', fx = this.scene.fx; m.root.scale.setScalar(1.75); m.root.position.set(1.2, 0, -2.6); m.root.rotation.y = -.7; m.pose = 'cast'; this.scene.add(m.root); this.extras.push(m); fx.burst(new V3(1.2, 1.4, -2.6), { n: 50, color: [...C_FONCTIONS, '#ffd75e'], shape: 1, s: .6, speed: 5, up: 3 }); this.msg('« Prends ton temps, on recommence. »'); await wait(1.3); m.pose = 'swing'; Son.joue('foudre');
  if (E2) await tween(1.2, k => { const [x, y] = k < .3 ? [-5, 4.6 - k * 14] : k < .65 ? [-5 + (k - .3) * 16, .4] : [.6 - (k - .65) * 16, .4 + (k - .65) * 12]; for (let i = 0; i < 6; i++) fx.add({ x: x + rand(-.12, .12), y: y + rand(-.12, .12), z: rand(-1.2, 1.2) * (i ? 1 : 0), s: i ? .35 : .6, life: i ? .6 : 1.2, shape: i % 2, c: new THREE.Color(i ? pick(['#fff', '#5a92dd', '#8fd0ff']) : '#ffd75e') }); });
  const f = x => 1.3 + Math.sin(x * 1.5) * .95; if (E3) await this.pluie(); else if (E4) await this.eventail(); else if (E5) await this.barres(); else if (s.scene) await this[s.scene](ts); else if (!E2) await tween(1.1, k => { const x = lerp(2.6, -6, k); for (let i = 0; i < 5; i++) { const X = x + rand(-.15, .15); fx.add({ x: X, y: f(X), z: .2 + rand(-1.2, 1.2) * (i ? 1 : 0), s: i ? .3 : .55, life: i ? .5 : 1.1, shape: i % 2, c: new THREE.Color(i ? pick(['#fff', C_FONCTIONS[1]]) : '#ffd75e') }); } });
  this.shake = .7; Son.joue('boum'); for (const t of ts) if (t.hp > 0) { const r = this.calc(u, t, { p: s.p, phys: 1, vise: s.vise }); r.big = 1; this.hurt(t, r); } if (E5 || s.soigne) { await wait(.5); this.alive(0).forEach(q => this.heal(q, q.hpMax * .3)); } await wait(.8); fx.burst(new V3(1.2, 1.4, -2.6), { n: 40, color: [...C_FONCTIONS, '#fff'], shape: 1, s: .5, speed: 4 }); this.retire(m); u.model.pose = u.rest(); this.msg();
};
/* Narcisse se multiplie : la bonne réponse désigne le vrai */
Battle.images = async function (u) {
  this.msg('Narcisse se multiplie ! Une seule image est la vraie…'); u.model.pose = 'cast'; Son.joue('lumiere'); await wait(.9); const q = enQCM(qAntecedentSimple(u.rage ? 3 : 2)), vrai = q.opts.findIndex(o => o.ok), P = [-5.7, -3.9, -2.1, -.3].map((x, i) => new V3(x, 0, i % 2 ? -.2 : -1.2)), taille = u.model.root.scale.x, fx = this.scene.fx, C = this.clones = this.clones || [0, 1, 2].map(() => makeAny(u.encre ? 'narcisseD' : 'narcisse')); let n = 0;
  this.galerie = 1; this.flash('#fff', .8); const L = P.map((p, i) => { const m = i === vrai ? u.model : C[n++]; m.root.position.copy(p); m.root.rotation.y = u.model.root.rotation.y; m.root.visible = true; m.root.scale.setScalar(taille * .66); m.pose = 'idle'; if (m !== u.model) { this.scene.add(m.root); this.extras.push(m); } fx.burst(p.clone().setY(1.3), { n: 16, color: ['#e6dcff', '#fff'], shape: 1, s: .5, speed: 3 }); return m; });
  const T = P.map((p, i) => el('div', 'etiq', q.opts[i].h, $('float'))); this.etiq = () => T.forEach((t, i) => { const [x, y] = this.screen(P[i].clone().setY(u.model.h * .66 + .25)); t.style.left = x + 'px'; t.style.top = y + 'px'; }); await wait(1.1); this.msg(); q.q = 'Chaque image porte un nombre. Le vrai Narcisse porte la bonne réponse.<br>' + q.q;
  this.quiz = true; $('battle').classList.add('quiz'); const r = await Maths.pose(q, { total: 1, titre: 'Où est le vrai ?' }); this.quiz = false; $('battle').classList.remove('quiz'); await wait(.3); T.forEach(t => t.remove()); this.etiq = null;
  Son.joue('glace'); L.forEach((m, i) => { if (i !== vrai) { fx.burst(P[i].clone().setY(1.3), { n: 30, color: ['#d9efff', '#fff', '#b9a4ff'], shape: 1, s: .6, speed: 5, up: 2 }); this.retire(m); } }); this.galerie = 0; u.model.root.scale.setScalar(taille);
  if (r === 'ok') { this.msg('Trouvé ! Narcisse est ébloui.'); this.flash('#fff', .5); this.hurt(u, { v: Math.round(u.hpMax * .07), big: 1, weak: 1 }); u.ebloui = u.hp > 0 ? 1 : 0; u.ct = 0; await wait(1.1); await this.go(u, u.home.x, u.home.z, .3); }
  else { this.msg('« Raté ! Admirez plutôt ceci ! »'); await this.go(u, u.home.x, u.home.z, .3); await this.magic(u, this.alive(0), { el: 'lumiere', p: .7 }); } this.msg();
};
function qAntecedentSimple(n) { let q; do q = qAntecedent(n); while (q.multi || q.ans.length > 1); return q; }

async function fight(ids, { biome = 'plaine', music = 'combat', noflee = false, intro, trophee, barriere = ids.length > 1 || ids.some(k => FOES[k].boss) ? 2 : 1 } = {}) {
  const B = Battle; $('toasts').innerHTML = ''; Son.joue('rencontre'); Son.musique(music); B.flash('#fff', .8); await iris(true, .6, true); $('hud').classList.add('off');
  const keep = JSON.stringify([G.team, G.items]);
  for (; ;) {
    for (const k in B.arenas) if (k !== biome) { libere(B.arenas[k], 1); delete B.arenas[k]; } const s = B.scene = B.arenas[biome] || (B.arenas[biome] = buildArena(biome)); if (mecaB() && mecaB().fin) mecaB().fin(B); B.finAnalyse(); if (B.units.length) B.units.forEach(u => { B.ouvreParentheses(u, 1); B.descend(u); u.model.root.parent && u.model.root.parent.remove(u.model.root); libere(u.model.root); }); B.units = []; B.noflee = noflee; s.fx.p = []; (B.extras || []).slice().forEach(m => B.retire(m)); B.extras = []; B.appel = B.galerie = 0; B.etiq = null;
    const n = G.team.length, m = ids.length;
    G.team.forEach((h, i) => { const model = makeHero(h, true), w = armeDe(h); B.units.push({ side: 0, h, id: h.id, name: heroName(h.id), model, weapon: w, hp: h.hp, mp: h.mp, hpMax: stat(h, 'hp'), mpMax: stat(h, 'mp'), atk: stat(h, 'atk'), mag: stat(h, 'mag'), def: stat(h, 'def'), spd: stat(h, 'spd'), ct: rand(20, 60), home: new V3(2.4 + i * .85, 0, n === 1 ? .2 : (i - (n - 1) / 2) * 2.05), rest() { return this.hp < this.hpMax * .25 ? 'guard' : 'ready'; } }); });
    ids.forEach((k, i) => { const f = FOES[k], model = Ombres.L.includes(k) ? Ombres.modele(k) : makeAny(k), same = ids.filter(q => q === k).length > 1 ? ' ' + 'ABCD'[ids.slice(0, i).filter(q => q === k).length] : ''; B.units.push({ side: 1, f, encre: Ombres.L.includes(k) ? 1 : 0, paliers: f.duo ? [[.5, facile() ? 1 : 2]] : f.boss ? diff().paliers.slice() : [], kind: k, name: f.n + same, model, hp: Math.round(f.hp * diff().pv), hpMax: Math.round(f.hp * diff().pv), mp: 0, atk: f.atk * diff().coup, mag: f.mag * diff().coup, def: f.def, spd: f.spd, ct: rand(0, 45), sonne: 0, home: new V3(-3 - (m > 1 ? (i % 2) * (f.duo ? 2 : 1.1) : 0), 0, m === 1 ? .1 : (i - (m - 1) / 2) * (f.duo ? 2.4 : 1.8)), rest() { return this.charge ? 'wind' : this.sonne ? 'hurt' : 'idle'; } }); });
    for (const u of B.units) { const r = u.model.root; r.position.copy(u.home); r.rotation.y = u.side ? Math.PI / 2 - .4 : -Math.PI / 2 + .45; s.add(r); u.model.pose = u.hp > 0 ? u.rest() : 'ko'; if (u.hp <= 0) { u.fallen = true; u.model.setWeapon(null); } }
    B.cam = new THREE.PerspectiveCamera(33, 1, .1, 120); B.intro = 1; B.on = true; G.mode = 'battle'; B.eclipse(false); $('battle').classList.add('on'); B.cur = null; B.status(); B.order(); resize();
    B.units.forEach(u => { const p = u.model.root.position; p.x = u.home.x + (u.side ? -6 : 6); if (u.hp > 0) B.go(u, u.home.x, u.home.z, .7, .3); else p.x = u.home.x; }); tween(1.1, u => B.intro = 1 - u, E.out); await iris(false, .5); await wait(.35);
    B.msg(intro || [...new Set(ids)].map(k => { const c = ids.filter(q => q === k).length; return (c > 1 ? c + ' × ' : '') + FOES[k].n; }).join(' et ') + (m > 1 ? ' vous barrent la route !' : ' vous barre la route !')); await wait(1.1); B.msg();
    Maths.niveau = { plaine: 1, foret: 2, sombre: 3, studio: 3, alpage: 1, dore: 2, col: 3, fort: 4, rue: 1, affiches: 2, port: 3, presse: 4, lunettes: 1, girouettes: 2, belvedere: 3, coupole: 4, souk: 1, criee: 2, gazette: 3, chambre: 4 }[biome] || Suite.niveau(biome) || 1; B.meca = mecaDe(biome); if (B.meca === 'fusion') { barriere = 0; await B.debutFusion(); } if (B.meca === 'grappin') { barriere = 0; await B.debutGrappin(); } if (B.meca === 'analyse') { barriere = 0; await B.debutAnalyse(); } if (mecaB()) { barriere = 0; await mecaB().debut(B, ids); } if (B.meca === 'contre') { barriere = 0; B.refaire = null; const u = B.alive(1)[0]; await B.prepare(u, u.f.boss ? '' : ' Renvoie-le-lui.'); u.ct = 100; B.units.forEach(q => { if (q !== u) q.ct = Math.min(q.ct, 70); }); B.order(); await apprend('contre', 4, 6); } const tuto = G.tuto || !barriere ? 0 : 1; if (barriere && facile() && !ids.some(k => FOES[k].boss)) barriere = 1; let res = barriere ? await B.barriere(barriere + (ids.some(k => FOES[k].boss) ? diff().boss : 0), { fuite: !noflee, tuto }) === 'fuite' ? 'flee' : '' : ''; if (tuto && !res) { await tutoriel(2, 4); G.tuto = 1; } while (!res) {
      B.order(); const u = B.cur = B.advance(); B.status(u.side ? null : u); u.guard = false; u.protege = 0; const r = u.side ? await B.foeTurn(u) : await B.heroTurn(u); if (u.side) B.useEgide(); if (!u.side && r !== 'fusion') B.encre = Math.min(ENCRE_MAX, (B.encre || 0) + 1); if (!u.side && u.hp > 0 && !u.guard) { u.model.pose = u.rest(); } if (!u.side && r !== 'flee') { const p = u.model.root.position, x = p.x; tween(.15, k => p.x = lerp(x, u.home.x, k)); }
      await wait(.32); if (r === 'flee') res = 'flee'; else if (!B.alive(1).length) res = 'win'; else if (!B.alive(0).length) res = 'lose'; else { await B.encreNoire(); await B.bouclierBoss(); if (!B.alive(1).length) res = 'win'; else if (!B.alive(0).length) res = 'lose'; }
    }
    B.units.filter(u => !u.side).forEach(u => { u.h.hp = Math.max(u.hp, 0); u.h.mp = u.mp; }); B.cur = null; $('border').innerHTML = '';
    if (res === 'win') { await B.victory(ids, trophee); }
    if (res === 'lose') { Son.musique('sombre'); await wait(.7); const w = $('bend'); w.innerHTML = '<h2>K.O. général</h2><p>Quelque part, au loin, on entend le roi crier encore plus fort.</p>'; const l = el('div', 'list', '', w); w.classList.add('on'); const c = await choose(l, [{ html: 'Réessayer le combat' }, { html: 'Rentrer au village se reposer' }], { cancel: false }); w.classList.remove('on'); [G.team, G.items] = JSON.parse(keep); await iris(true); if (c === 0) { if (facile()) G.team.forEach(h => { h.hp = stat(h, 'hp'); h.mp = stat(h, 'mp'); }); Son.musique(music); continue; } G.team.forEach(h => { h.hp = stat(h, 'hp'); h.mp = stat(h, 'mp'); }); B.end(); return 'lose'; }
    G.team.forEach(h => { if (h.hp <= 0) h.hp = 1; }); await iris(true); B.end(); return res;
  }
}
Battle.end = function () { this.on = false; { const K = mecaB(); if (K && K.fin) K.fin(this); } this.finAnalyse(); this.extras.slice().forEach(m => this.retire(m)); this.clones = null; this.finDome(); this.units.forEach(u => { this.ouvreParentheses(u, 1); this.descend(u); }); this.units.forEach(u => { u.model.root.parent && u.model.root.parent.remove(u.model.root); libere(u.model.root); }); this.units = []; if (LEGER) { for (const k in this.arenas) libere(this.arenas[k], 1); this.arenas = {}; } this.eclipse(false); $('battle').classList.remove('on'); $('hud').classList.remove('off'); this.msg(); G.mode = 'map'; };
Battle.victory = async function (ids, trophee) {
  await wait(.4); Son.musique('victoire'); this.win = 1; this.alive(0).forEach(u => { u.model.pose = u.id === 'pip' ? 'win' : 'cheer'; u.model.mood = 'happy'; u.model.root.rotation.y = -.25; });
  const xp = ids.reduce((a, k) => a + FOES[k].xp, 0), gold = Math.round(ids.reduce((a, k) => a + FOES[k].gold, 0) * diff().or * (G.team.some(h => Object.values(h.eq || {}).includes('bourse')) ? 1.3 : 1)), loot = ids.filter(k => FOES[k].drop && Math.random() < .32).map(k => FOES[k].drop); G.gold += gold; loot.forEach(k => G.items[k] = (G.items[k] || 0) + 1); const mats = ids.map(k => FOES[k].mat).filter(k => k && (k === 'corne' || Math.random() < .6)); mats.forEach(k => G.mat[k] = (G.mat[k] || 0) + 1); const ups = [], prix = trophee && !G.gear.includes(trophee) ? GEAR[trophee] : null; if (prix) G.gear.push(trophee);
  for (const h of G.team) { h.xp += xp; while (h.xp >= xpFor(h.lvl)) { h.xp -= xpFor(h.lvl); const a = stat(h, 'hp'), b = stat(h, 'mp'); h.lvl++; h.hp = Math.min(stat(h, 'hp'), Math.max(h.hp, 0) + stat(h, 'hp') - a + 12); h.mp += stat(h, 'mp') - b; const s = HEROES[h.id].learn[h.lvl]; ups.push(`<li><b>${heroName(h.id)}</b> passe niveau ${h.lvl} !${s ? ` Apprend <b>${SKILLS[s].n}</b>.` : ''}</li>`); } }
  if (ups.length) Son.joue('niveau'); const w = $('bend'), pr = maitrises(); ups.push(...pr); w.innerHTML = `<h2>Victoire !</h2><p class="gains"><span><b>${xp}</b> XP</span><span><b>${gold}</b> écus</span>${loot.map(k => `<span>${ITEMS[k].n}</span>`).join('')}${mats.map(k => `<span>${MATERIAUX[k]}</span>`).join('')}</p>${prix ? `<p class="trophee">Récompense : <b>${prix.n}</b><small>${texteBonus(trophee)}. ${prix.d}</small></p>` : ''}<ul>${ups.join('') || G.team.map(h => `<li><b>${heroName(h.id)}</b> niveau suivant dans ${xpFor(h.lvl) - h.xp} XP</li>`).join('')}</ul>`; const l = el('div', 'list', '', w); w.classList.add('on'); await choose(l, [{ html: 'Continuer' }], { cancel: false }); w.classList.remove('on'); if (prix) await proposeEquiper(trophee); this.win = 0;
};
Battle.update = function (dt) {
  if (this.stop > 0) { this.stop -= dt; dt *= .1; } for (const u of this.units) { u.model.update(dt); u.flash = u === this.aimed ? .22 + .2 * Math.sin(TIME.value * 9) : damp(u.flash || 0, 0, 12, dt); u.model.mat.emissive.setScalar(u.flash * .8); u.kick = damp(u.kick || 0, 0, 10, dt); u.model.body.position.x = 0; u.model.body.position.z = -Math.abs(u.kick) + (u.lunge || 0); if (u.fallen && !u.side && !this.win) u.model.pose = 'ko'; }
  if (this.meca === 'contre' && !CALM) for (const u of this.units) if (u.side && u.hp > 0 && (u.charge || u.sonne) && Math.random() < dt * (u.charge ? 26 : 12)) { const p = u.model.root.position, a = rand(0, 6.28); this.scene.fx.add(u.charge ? { x: p.x + Math.cos(a) * .8, y: .1, z: p.z + Math.sin(a) * .8, vy: rand(1.4, 3), s: .32, life: .7, c: new THREE.Color(pick(['#ff7a3c', '#ffd75e'])) } : { x: p.x + Math.cos(a) * .5, y: u.model.h + .2, z: p.z + Math.sin(a) * .5, s: .34, life: .6, shape: 1, c: new THREE.Color('#ffe066') }); }
  this.majFusion(); this.majAnalyse(dt); { const K = mecaB(); if (K && K.maj) K.maj(this, dt); } for (const m of this.extras || []) m.update(dt); if (this.etiq) this.etiq(); this.majDome(dt); this.scene.fx.update(dt); this.shake = damp(this.shake, 0, 7, dt); const c = this.cam, as = innerWidth / innerHeight, D = Math.max(12.4, (as < 1 ? 12.8 : 11.6) / (2 * Math.tan(33 * Math.PI / 360) * as)), t = TIME.value, F = this.focus, I = this.intro || 0, haut = this.win ? 0 : Math.max(0, ...this.units.map(u => u.side ? u.model.h + (u.perche || 0) : 0)), big = haut > 2.3 ? 1 + clamp((haut - 4.2) * .75, 0, 1.4) : 0;
  this.look = this.look || new V3(0, 1, 0); const zoom = this.win ? .84 : this.galerie ? (as < 1 ? 1.12 : 1.6) : this.quiz ? 1.06 : (F ? .9 : 1) * (1 + big * .16), tx = this.galerie ? -1.1 : this.win ? 3 : F ? F.home.x * .32 : 0; this.z = damp(this.z || 1, zoom, 4, dt); this.look.x = damp(this.look.x, tx, 4, dt); this.look.y = this.win ? damp(this.look.y, .1, 4, dt) : damp(this.look.y, this.quiz ? (as < 1 ? -3.2 : -1.9) : .95 + big * .55, 4, dt);
  const an = Math.sin(t * .22) * .05 + I * .7, d = D * this.z * (1 + I * .35), sh = CALM ? 0 : this.shake; c.position.set(this.look.x + Math.sin(an) * d + rand(-sh, sh) * .3, 1.2 + d * (.3 + I * .15) + rand(-sh, sh) * .3, Math.cos(an) * d * .95); c.lookAt(this.look); this.scene.fog.near = d + 12; this.scene.fog.far = d + 50;
};
