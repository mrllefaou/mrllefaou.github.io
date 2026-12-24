'use strict';
/* ---------- Le grappin, mécanique du Monde 4 ----------
   La moitié des ennemis se perche en haut d'un mât : les coups d'épée ne les atteignent plus, et la magie n'y fait presque rien.
   La commande « Grappin » pose une question de trigonométrie. Bonne réponse : l'ennemi tombe, perd son tour et encaisse deux fois les dégâts ; un voisin au sol prend aussi un coup.
   Un ennemi au sol finit par remonter. u.perche garde la hauteur du mât, 0 quand il est au sol.
   Les gardiens et les boss imposent en plus de choisir le bon rapport avant de calculer (Battle.vise). */
const HAUT_MAT = 1.35;
const matParts = h => [part(cyl(.5, .62, .16, 26), PIERRE, { p: [0, .06, 0] }), part(cyl(.07, .1, h, 14), LAITON, { p: [0, h / 2, 0], k: 2 }), ...[.35, .7].map(u => part(tore(.13, .035, 18), CUIVRE, { p: [0, h * u, 0], r: [H1, 0, 0], k: 2 })), part(cyl(.68, .5, .14, 28), M_BOIS, { p: [0, h - .07, 0] }), part(tore(.68, .05, 32), LAITON, { p: [0, h - .02, 0], r: [H1, 0, 0], k: 2 })];

/* ----- Monter, tomber ----- */
Battle.monte = async function (u, muet) {
  if (u.perche || u.hp <= 0) return; const big = u.model.h > 2.3 ? 1.5 : 1, h = HAUT_MAT * (u.model.h > 3 ? .5 : big > 1 ? .75 : 1), m = u.mat = mesh(matParts(h)), p = u.model.root.position; m.scale.set(big, 1, big); m.position.set(u.home.x, 0, u.home.z); this.scene.add(m); u.perche = h; if (!muet) Son.joue('swing'); const y = p.y; u.model.speed = 6;
  await tween(.45, k => { m.scale.y = Math.max(.01, k); p.y = lerp(y, h, k) + Math.sin(k * 3.14) * .5; }, E.out); p.y = h; u.model.speed = 0;
};
Battle.descend = function (u) { if (u.mat) { u.mat.parent && u.mat.parent.remove(u.mat); libere(u.mat); u.mat = null; } u.perche = 0; if (u.model.root) u.model.root.position.y = 0; };
Battle.tombe = async function (u) {
  const p = u.model.root.position, m = u.mat, y = p.y; u.model.pose = 'hurt'; await tween(.34, k => { p.y = y * (1 - k * k); if (m) { m.rotation.z = k * 1.2; m.scale.y = 1 - k * .5; } }, E.inn); this.descend(u); Son.joue('boum'); this.shake = .6; this.scene.fx.burst(p.clone().setY(.2), { n: 26, color: ['#fff6e0', '#d9cdf0', '#ffd75e'], s: .6, speed: 4, up: 1 });
};

/* ----- Début de combat ----- */
Battle.debutGrappin = async function () {
  this.refaire = null; const L = this.alive(1), n = L.length === 1 && L[0].f.boss ? 0 : Math.ceil(L.length / 2); await Promise.all(melange(L).slice(0, n).map((u, i) => this.monte(u, i))); await wait(.3);
  if (n) await apprend('grappin', 9, 11);
};
const perches = L => L.filter(u => u.perche);

/* ----- La commande « Grappin ». Renvoie false si le joueur revient en arrière. ----- */
Battle.poseAngle = async function (q, titre, o = {}) { this.quiz = true; $('battle').classList.add('quiz'); const r = await Maths.pose(q, Object.assign({ total: 1, titre }, o)); this.quiz = false; $('battle').classList.remove('quiz'); await wait(.2); return r === 'ok'; };
Battle.grappin = async function (u) {
  const L = perches(this.alive(1)), i = await this.target(L); if (i < 0) return false; const t = L[i]; $('bcmd').classList.remove('on'); u.model.pose = 'wind'; const f = this.refaire; this.refaire = null; const q = Maths.tire(Maths.niveau, f), ok = await this.poseAngle(q, 'Vise juste !');
  this.focus = t; if (!ok) this.refaire = q.fam; await this.lanceCrochet(u, t, ok); this.focus = null; this.msg(); if (u.hp > 0) u.model.pose = u.rest(); return true;
};
/* Le crochet part, attrape ou manque sa cible */
Battle.lanceCrochet = async function (u, t, ok, p = 1.15) {
  const A = u.model.root.position.clone().setY(1.2), y = t.model.root.position.y + t.model.h * .5, B = new V3(t.home.x + (ok ? 0 : .3), y + (ok ? 0 : 1.1), t.home.z), corde = mesh([part(cyl(.03, .03, 1, 8), '#fff0b0', { p: [0, .5, 0] })], { cast: false }), croc = mesh([part(tore(.2, .055, 18), LAITON, { k: 2 }), part(new THREE.ConeGeometry(.09, .3, 10), LAITON, { p: [0, .3, 0], k: 2 })]), S = this.scene, V = new V3(), haut = new V3(0, 1, 0), pose = P => { V.copy(P).sub(A); const l = Math.max(.01, V.length()); corde.position.copy(A); corde.scale.set(1, l, 1); corde.quaternion.setFromUnitVectors(haut, V.normalize()); croc.position.copy(P); croc.quaternion.copy(corde.quaternion); };
  S.add(corde, croc); u.model.pose = 'swing'; Son.joue('swing'); const P = new V3(); await tween(.32, k => { P.lerpVectors(A, B, k); P.y += Math.sin(k * 3.14) * .5; pose(P); }, E.out);
  if (ok) { Son.joue('glace'); S.fx.burst(B, { n: 20, color: ['#ffd75e', '#fff'], shape: 1, s: .5, speed: 4 }); await wait(.12); const f = this.tombe(t); await tween(.34, () => { P.copy(t.model.root.position); P.y += t.model.h * .5; pose(P); }); await f; }
  else { this.msg('Le grappin passe à côté.'); Son.joue('non'); await wait(.5); await tween(.3, k => { P.lerpVectors(B, A, k); pose(P); }); }
  for (const m of [corde, croc]) { S.remove(m); libere(m); } if (!ok) { await wait(.4); return; }
  const r = this.calc(u, t, { p, phys: u.atk >= u.mag }); r.big = 1; t.sonne = t.chute = 1; t.ct = 0; this.hurt(t, r); this.pop(t, 'Décroché !', 'tag'); { const v = this.alive(1).filter(q => q !== t && !q.perche).sort((a, b) => Math.hypot(a.home.x - t.home.x, a.home.z - t.home.z) - Math.hypot(b.home.x - t.home.x, b.home.z - t.home.z))[0]; if (v) { this.hurt(v, { v: Math.max(1, Math.round(r.v * .5)) }); this.pop(v, 'Aïe, ma tête !', 'tag'); } } if (t.hp > 0) wait(.4).then(() => { if (t.hp > 0) t.model.pose = t.rest(); }); await wait(.8);
};

/* ----- Tour des ennemis du Monde 4. Renvoie true si l'action est faite. ----- */
Battle.tourAngles = async function (u, al, t) {
  const k = u.f.sk; if (u.sonne) { u.sonne = u.chute = 0; this.msg(u.name + ' se relève et reprend ses esprits.'); await wait(1.1); u.model.pose = u.rest(); this.msg(); return true; }
  const boss = u.f.boss, libre = !u.perche && (boss ? u.n % 4 === 2 : u.n % 3 === 0 && perches(this.alive(1)).length < Math.max(1, Math.floor(this.alive(1).length / 2)));
  if (libre) { this.msg(u.kind === 'cosima' ? (u.encre ? 'Elle rampe jusqu’au plafond.' : '« Vous levez les yeux ? C’est interdit. »') : u.kind === 'grue' ? 'La Grue grognon se hisse sur son mât.' : u.name + ' remonte se percher !'); await this.monte(u); await wait(.7); this.msg(); return true; }
  if (u.kind === 'grue') { const m = u.n % 4; if (m === 1) { this.msg('La Grue laisse tomber une caisse !'); await this.melee(u, [t], { p: 1.3 }); this.msg(); return true; } if (m === 3) { this.msg('Elle balance son crochet au-dessus de l’équipe !'); await this.melee(u, al, { p: .78 }); this.msg(); return true; } await this.melee(u, [t], { p: 1 }); return true; }
  if (u.kind === 'cosima') { const m = u.n % 5; if (m === 1) { this.msg(u.encre ? '« Plus de sol. Plus de sommeil. »' : '« Une petite pente, pour commencer. »'); await this.magic(u, al, { el: 'ombre', p: .72 }); this.msg(); return true; } if (m === 4) { this.msg(u.encre ? '« Tombez. »' : '« Personne ne tient debout devant moi. »'); await this.melee(u, melange(al).slice(0, 2), { p: 1 }); this.msg(); return true; } await this.melee(u, [t], { p: m === 0 ? 1.4 : 1 }); return true; }
  if (k === 'souffle' && Math.random() < .45) { this.msg(u.name + ' tourne à toute vitesse !'); await this.magic(u, al, { el: 'foudre', p: .62 }); this.msg(); return true; }
  if (k === 'pm' && Math.random() < .4) { this.msg('Elle avale quelques PM en brillant !'); await this.melee(u, [t], { p: .75 }); if (t.hp > 0) { const v = Math.min(t.mp, 6); t.mp -= v; if (v) this.pop(t, `−${v} PM`, 'mana'); this.status(); } this.msg(); return true; }
  return false;
};

/* ----- Paliers des boss : choisir le rapport, puis calculer sur le même triangle ----- */
Battle.vise = async function (u, n) {
  const C = u.kind === 'cosima'; let rate = 0; u.sonne = u.chute = 0;
  for (let i = 0; i < n;) {
    u.model.pose = 'cast'; this.shake = .4; Son.joue('lumiere'); this.msg(C ? u.encre ? pick(['« Je suis au-dessus de vous. Toujours. »', '« Ne regardez pas en bas. »']) : pick(['« C’est une excellente question. Je prends la tangente ! »', '« Vous étiez presque droits. Corrigeons cela. »']) : 'La Grue grognon se replie tout en haut de son mât !'); if (u.perche) this.descend(u); if (C) { const z = u.home.z; u.home.z = z > .5 ? -.9 : z < -.5 ? .1 : 1.1; await this.go(u, u.home.x, u.home.z, .3); } await this.monte(u); await wait(1.1);
    this.msg('Choisis le bon rapport, puis calcule.'); await wait(.9); this.msg(); const d = donneTrig(Math.min(4, Maths.niveau)); let ok = await this.poseAngle(qChoixTrig(4, d), 'Quel rapport ?', { fait: 0, total: 2 }); if (ok) ok = await this.poseAngle(d.angle ? qAngTrig(4, d) : qLongTrig(4, d), 'Vise juste !', { fait: 1, total: 2 });
    const H = this.alive(0), h = H.find(q => q.id === 'pip') || H[0];
    if (ok) { rate = 0; i++; h.model.pose = 'wind'; this.focus = u; await this.lanceCrochet(h, u, true, .9); this.focus = null; h.model.pose = h.rest(); this.msg(i < n ? 'Touché ! Mais elle remonte déjà…' : C ? u.encre ? 'L’encre goutte du plafond. Cosima vacille.' : '« Vous m’avez remise… à l’horizontale. »' : 'La Grue est par terre, les roues en l’air !'); await wait(1.4); this.msg(); if (u.hp <= 0) return; }
    else { rate++; this.msg(C ? u.encre ? '« Trop bas. Beaucoup trop bas. »' : '« Raté ! Vous penchez du mauvais côté ! »' : 'La Grue lâche tout son chargement !'); await this.magic(u, this.alive(0), { el: 'ombre', p: .6 }); this.msg(); if (!this.alive(0).length) return; if (rate > 2) { rate = 0; i++; } }
  }
  if (u.hp > 0) u.model.pose = u.rest();
};
/* Invocation d'Angèle : des rayons tombent en éventail */
Battle.eventail = async function () { const fx = this.scene.fx; await tween(1.2, k => { const a = lerp(.25, 1.35, k); for (let i = 0; i < 12; i++) { const r = i / 11 * 9.5; fx.add({ x: 1.6 - Math.cos(a) * r, y: .25 + Math.sin(a) * r * .72, z: rand(-.9, .9), s: i ? .45 : .8, life: .32, shape: i % 3 ? 0 : 1, c: new THREE.Color(pick(['#fff3b0', '#ffffff', '#f0b020'])) }); } }); };
