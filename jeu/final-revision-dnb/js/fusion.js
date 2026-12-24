'use strict';
/* ---------- La fusion, mécanique du Monde 3 ----------
   Les ennemis se cachent entre parenthèses : les coups y perdent la moitié de leur force.
   La réserve d'encre (Battle.encre) se remplit à chaque tour de l'équipe. Pleine, elle permet une fusion :
   développer partage un sort entre tous les ennemis et ouvre leurs parenthèses ; factoriser réunit les attaques de l'équipe en une seule.
   Une question de calcul littéral décide du résultat. Les boss imposent en plus de choisir la bonne opération (Battle.phrase). */
const ENCRE_MAX = 2, amorti = () => facile() ? .65 : dur() ? .4 : .5;
const FUSION = {
  facto: { n: 'Factoriser', d: 'Réunit les attaques de toute l’équipe en une seule, très forte, sur un ennemi.', fam: [, ['reduire', 'vocabLit'], ['fact', 'fact', 'reduire'], ['fact'], ['fact', 'ident']] },
  dev: { n: 'Développer', d: 'Partage un sort entre tous les ennemis, et ouvre toutes les parenthèses.', fam: [, ['signes', 'valeur', 'reduire'], ['dev', 'dev', 'moins'], ['dev2', 'dev2', 'dev'], ['dev2', 'dev', 'ident']] }
};
/* Une question adaptée à l'opération choisie. Une famille ratée revient à la fusion suivante. */
Battle.questionFusion = function (op) { const n = Maths.niveau, F = FUSION[op].fam[n].filter(estVue), f = F.includes(this.refaire) ? this.refaire : F.length ? pick(F) : ''; this.refaire = null; let q; do q = Maths.tire(n, f); while (f === 'ident' && q.forme !== (op === 'facto' ? 'produit' : 'reduite')); return q; };
Battle.poseFusion = async function (op, titre) { const q = this.questionFusion(op); this.quiz = true; $('battle').classList.add('quiz'); const r = await Maths.pose(q, { total: 1, titre }); this.quiz = false; $('battle').classList.remove('quiz'); await wait(.25); if (r !== 'ok') this.refaire = q.fam; return r === 'ok'; };

/* ----- Les parenthèses en relief autour d'un ennemi ----- */
Battle.enferme = async function (u, n = 1) { this.ouvreParentheses(u, 1); u.par = n; const r = Math.max(.95, u.model.h * .6), g = new THREE.Group(); for (let i = 0; i < n; i++) { const k = r + i * .3; g.add(mesh([-1, 1].flatMap(s => [parentheseP(s, k, .075, LAITON, [s * i * .16, 0, 0], { k: 2 }), ...boutsP(s, k, .075, LAITON, [s * i * .16, 0, 0])]), { mat: toonMat({ emissive: '#c98a2f', emissiveIntensity: .25 }), receive: false })); } u.parM = g; this.scene.add(g); Son.joue('non'); await tween(.3, k => g.scale.setScalar(lerp(1.7, 1, k)), E.back); };
Battle.ouvreParentheses = function (u, muet) { if (!u.parM) { u.par = 0; return; } const p = u.model.root.position.clone().setY(u.model.h * .55); u.parM.parent && u.parM.parent.remove(u.parM); u.parM = null; u.par = 0; if (muet) return; Son.joue('glace'); this.scene.fx.burst(p, { n: 26, color: ['#ffd75e', '#fff', '#e8a03c'], shape: 1, s: .5, speed: 5, up: 2 }); this.pop(u, 'Ouvert !', 'tag'); };
Battle.majFusion = function () { for (const u of this.units) if (u.parM) { const p = u.model.root.position; u.parM.visible = u.hp > 0 && u.model.root.visible; u.parM.position.set(p.x, p.y + u.model.h * .55, p.z + .1); u.parM.rotation.y = Math.sin(TIME.value * 1.6) * .16 + .12; } };

/* ----- Début de combat ----- */
Battle.debutFusion = async function () {
  this.encre = ENCRE_MAX; this.refaire = null; const L = this.alive(1), n = Math.ceil(L.length / 2); for (const u of melange(L).slice(0, n)) this.enferme(u); await wait(.5);
  await apprend('fusion', 6, 9);
};

/* ----- La commande « Fusion ». Renvoie false si le joueur revient en arrière. ----- */
Battle.fusion = async function (u) {
  const sub = $('bsub'); sub.classList.add('on'); sub.innerHTML = ''; const list = el('div', 'list', '', sub), d = el('p', 'desc', '', sub), O = ['facto', 'dev'], i = await choose(list, O.map(k => ({ html: `<span>${FUSION[k].n}</span>` })), { focus: n => d.textContent = FUSION[O[n]].d }); sub.classList.remove('on'); if (i < 0) return false; const op = O[i];
  let ts = this.alive(1); if (op === 'facto') { const k = await this.target(ts); if (k < 0) return false; ts = [ts[k]]; } $('bcmd').classList.remove('on'); this.encre = 0; u.model.pose = 'cast'; const ok = await this.poseFusion(op, FUSION[op].n);
  if (!ok) { this.encre = 1; this.msg('La formule se brouille… La fusion n’a pas lieu.'); Son.joue('non'); await wait(1.3); this.msg(); return true; }
  await (op === 'facto' ? this.factorise(u, ts[0]) : this.developpe(u)); return true;
};
const COULEUR_H = { pip: ['#8fd8ff', '#fff'], mira: ['#ff9a3c', '#ffe066'], fen: ['#9bf5b0', '#fff'] };
Battle.formule = function (t) { const d = el('div', 'formule', t, $('float')); tween(1.5).then(() => d.remove()); };
/* Trois attaques deviennent une seule */
Battle.factorise = async function (u, t, k = 1) {
  const H = this.alive(0), fx = this.scene.fx, C = new V3(.5, 2.1, .2); this.msg(H.length > 1 ? 'Factoriser : l’équipe met tout en commun !' : 'Factoriser : un seul coup, très fort !'); this.formule('<b>k</b>a + <b>k</b>b = <b>k</b>(a + b)'); H.forEach(h => h.model.pose = 'cast'); Son.joue('lumiere'); this.focus = t;
  await tween(.7, v => H.forEach(h => { const p = h.model.root.position; for (let i = 0; i < 2; i++) fx.add({ x: lerp(p.x, C.x, v) + rand(-.1, .1), y: lerp(1.1, C.y, v) + Math.sin(v * 3.14) * .5, z: lerp(p.z, C.z, v), s: rand(.4, .8), life: .4, shape: i % 2, c: new THREE.Color(pick(COULEUR_H[h.id])) }); })); fx.burst(C, { n: 30, color: ['#ffd75e', '#fff'], shape: 1, s: .6, speed: 3 }); this.flash('#fff6c8', .4); await wait(.15);
  const q = t.model.root.position, y = t.model.h * .5; Son.joue('swing'); H.forEach(h => h.model.pose = 'swing'); await tween(.26, v => { for (let i = 0; i < 5; i++) fx.add({ x: lerp(C.x, q.x, v) + rand(-.2, .2), y: lerp(C.y, y, v) + rand(-.2, .2), z: lerp(C.z, q.z, v), s: rand(.8, 1.5), life: .35, shape: i % 2, c: new THREE.Color(pick(['#ffd75e', '#fff', '#ff9a3c', '#8fd8ff'])) }); });
  Son.joue('boum'); this.shake = .8; fx.burst(new V3(q.x, y, q.z), { n: 50, color: ['#ffd75e', '#fff', '#ff7ac0'], shape: 1, s: .7, speed: 7, up: 2 }); const v = H.reduce((a, h) => a + this.calc(h, t, { p: 1.3 * k, phys: h.id === 'pip' }).v, 0); this.hurt(t, { v, big: 1, crit: 0, par: t.par }); await wait(1); H.forEach(h => h.model.pose = h.rest()); this.focus = null; this.msg();
};
/* Un sort partagé entre tous les ennemis */
Battle.developpe = async function (u, k = 1) {
  const T = this.alive(1), fx = this.scene.fx, p = u.model.root.position; this.msg('Développer : le sort se partage entre tous les ennemis !'); this.formule('<b>k</b>(a + b) = <b>k</b>a + <b>k</b>b'); u.model.pose = 'cast'; Son.joue('lumiere'); fx.burst(new V3(p.x, 1.4, p.z), { n: 26, color: COULEUR_H[u.id], shape: 1, s: .6, speed: 3 }); await wait(.45);
  await tween(.45, v => T.forEach(t => { const q = t.model.root.position; for (let i = 0; i < 3; i++) fx.add({ x: lerp(p.x, q.x, v) + rand(-.12, .12), y: lerp(1.4, t.model.h * .5, v) + Math.sin(v * 3.14) * 1.1, z: lerp(p.z, q.z, v), s: rand(.5, 1), life: .4, shape: i % 2, c: new THREE.Color(pick([...COULEUR_H[u.id], '#ffd75e'])) }); })); for (const t of T) if (t.par) this.ouvreParentheses(t); this.shake = .5; Son.joue('boum'); T.forEach(t => { const r = this.calc(u, t, { p: 1.45 * k, phys: u.atk > u.mag }); r.big = 1; this.hurt(t, r); }); await wait(.9); u.model.pose = u.rest(); this.msg();
};

/* ----- Double distribution : deux sorts dans le même tour, différents ou identiques ----- */
Battle.choisitDouble = async function (u, S, aim) {
  const sub = $('bsub'), L = S.filter(k => !SKILLS[k].double && !SKILLS[k].invoc), C = []; let reste = u.mp - coutDe('double');
  for (let n = 0; n < 2; n++) { sub.classList.add('on'); sub.innerHTML = `<p class="desc"><b>${n ? 'Deuxième sort' : 'Premier sort'}</b>${n ? `, après ${SKILLS[C[0].k].n}` : ' sur deux'}</p>`; const list = el('div', 'list', '', sub), d = el('p', 'desc', '', sub), i = await choose(list, L.map(k => ({ html: `<span>${SKILLS[k].n}</span><em>${coutDe(k)} PM</em>`, off: coutDe(k) > reste - (n ? 0 : Math.min(...L.map(coutDe))) })), { focus: n => d.textContent = SKILLS[L[n]].d }); sub.classList.remove('on'); if (i < 0) return null; const t = await aim(SKILLS[L[i]].t); if (!t) return null; C.push({ k: L[i], t }); reste -= coutDe(L[i]); }
  return C;
};
Battle.lanceDouble = async function (u, C) { u.mp -= coutDe('double') + C.reduce((a, c) => a + coutDe(c.k), 0); this.status(u); this.formule('(a + b)(c + d)'); for (const { k, t } of C) { let T = t.filter(q => q.hp > 0); if (!T.length) T = this.alive(1).slice(0, 1); if (!T.length) return; this.msg(SKILLS[k].n); await this.magic(u, T, SKILLS[k]); await wait(.15); } this.msg(); };

/* ----- Tour des ennemis du Monde 3. Renvoie true si l'action est faite. ----- */
Battle.tourLettres = async function (u, al, t) {
  const k = u.f.sk; if (u.sonne) { u.sonne = 0; this.msg(u.name + ' retrouve ses mots.'); await wait(1.1); u.model.pose = u.rest(); this.msg(); return true; }
  if (u.kind === 'presse') {
    if (u.n % 4 === 3 && !u.par) { this.msg('La Presse se cale entre deux parenthèses.'); await this.enferme(u); await wait(.8); this.msg(); return true; }
    const T = melange(al).slice(0, 2); this.msg('La Presse imprime son attaque en deux exemplaires !'); if (T.length < 2) { await this.melee(u, [t], { p: .72 }); if (t.hp > 0 && u.hp > 0) await this.melee(u, [t], { p: .72 }); } else await this.melee(u, T, { p: .92 }); this.msg(); return true;
  }
  if (u.kind === 'barnabe') {
    const m = u.n % 5; if (m === 1) { this.msg(u.encre ? '« Chaque mot que vous dites, je le raye. »' : '« Je serai bref (enfin, presque (disons deux heures… »'); await this.magic(u, al, { el: 'ombre', p: .72 }); this.msg(); return true; }
    if (m === 3 && !u.par) { this.msg(u.encre ? '« Personne ne sort de ma parenthèse. »' : '« J’ouvre une parenthèse ! »'); await this.enferme(u); await wait(.9); this.msg(); return true; }
    if (m === 4) { this.msg(u.encre ? '« Je recommence. Jusqu’à ce que vous vous taisiez. »' : '« Et je le répète (pour ceux du fond ! »'); await this.melee(u, melange(al).slice(0, 2), { p: .95 }); this.msg(); return true; } await this.melee(u, [t], { p: m === 0 ? 1.4 : 1 }); return true;
  }
  if (!u.par && (k === 'referme' ? Math.random() < .5 : u.n % 4 === 0)) { this.msg(u.name + ' se cache entre parenthèses.'); await this.enferme(u); await wait(.7); this.msg(); return true; }
  if (k === 'pm' && Math.random() < .4) { this.msg('Elle s’envole avec des PM !'); await this.melee(u, [t], { p: .75 }); if (t.hp > 0) { const v = Math.min(t.mp, 6); t.mp -= v; if (v) this.pop(t, `−${v} PM`, 'mana'); this.status(); } this.msg(); return true; }
  if (k === 'deux' && Math.random() < .55) { this.msg('Le grimoire mord deux fois !'); await this.melee(u, [t], { p: .65 }); if (t.hp > 0 && u.hp > 0) await this.melee(u, [t], { p: .65 }); this.msg(); return true; }
  return false;
};

/* ----- Paliers des boss : parenthèses ou copies ? Il faut choisir la bonne opération, puis répondre. ----- */
Battle.phrase = async function (u, n) {
  const B = u.kind === 'barnabe', fx = this.scene.fx, D = Math.random() < .5 ? ['par', 'copies'] : ['copies', 'par']; let rate = 0; const cmd = $('bcmd'); u.sonne = 0; this.ouvreParentheses(u, 1);
  for (let i = 0; i < n;) {
    const type = D[i % 2], C = []; u.model.pose = 'cast'; this.focus = null; this.shake = .4; Son.joue('lumiere');
    if (type === 'par') { this.msg(u.encre ? '« Enfermez-vous dehors. Moi, je reste dedans. »' : B ? '« Une parenthèse (dans une parenthèse (dans une parenthèse… »' : 'La Presse s’enferme dans trois paires de parenthèses !'); await this.enferme(u, 3); }
    else { this.msg(u.encre ? '« Nous sommes trois. Vous n’êtes plus personne. »' : B ? '« Je me répète ! Je me répète ! Je me répète ! »' : 'La Presse s’imprime en trois exemplaires !'); this.galerie = 1; for (const [x, z] of [[-1.9, -.9], [1.5, -1.3]]) { const m = makeAny(u.encre ? u.kind + 'D' : u.kind); m.pose = 'angry'; m.root.position.set(u.home.x + x, 0, u.home.z + z); m.root.rotation.y = u.model.root.rotation.y; m.root.scale.setScalar(u.model.root.scale.x * .86); m.mat.transparent = true; m.mat.opacity = .85; this.scene.add(m.root); this.extras.push(m); C.push(m); fx.burst(m.root.position.clone().setY(1.4), { n: 24, color: ['#fffbe8', '#c8a4ff'], shape: 1, s: .5, speed: 3 }); } }
    await wait(1.5); this.msg(type === 'par' ? 'Il est enfermé dans des parenthèses. Que fait l’équipe ?' : 'Le même ennemi, trois fois. Que fait l’équipe ?'); cmd.classList.add('on'); const c = await choose(cmd, ['Factoriser', 'Développer'].map(html => ({ html })), { cancel: false }); cmd.classList.remove('on'); this.msg(); const bon = (type === 'par') === (c === 1); let ok = false;
    if (bon) ok = await this.poseFusion(type === 'par' ? 'dev' : 'facto', type === 'par' ? 'Ouvre les parenthèses !' : 'Mets en commun !'); else { this.msg(type === 'par' ? 'Pour ouvrir des parenthèses, il faut <b>développer</b>.' : 'Pour regrouper ce qui se répète, il faut <b>factoriser</b>.'); Son.joue('non'); await wait(2); }
    C.forEach(m => { fx.burst(m.root.position.clone().setY(1.4), { n: 24, color: ['#fffbe8', '#c8a4ff', '#fff'], shape: 1, s: .5, speed: 4 }); this.retire(m); }); this.galerie = 0; this.msg();
    if (ok) { rate = 0; i++; this.ouvreParentheses(u, type !== 'par'); this.formule(type === 'par' ? 'k(a + b) = ka + kb' : 'ka + kb = k(a + b)'); this.flash('#fff6c8', .5); Son.joue('glace'); this.shake = .6; u.sonne = 1; this.hurt(u, { v: Math.round(u.hpMax * .05), big: 1 }); u.ct = 0; this.msg(i < n ? 'Bien joué ! Mais il recommence…' : B ? u.encre ? 'L’encre se fend. Barnabé vacille.' : '« Où en étais-je ? » Barnabé a perdu le fil.' : 'La Presse se grippe !'); await wait(1.4); this.msg(); if (u.hp <= 0) return; }
    else { rate++; this.ouvreParentheses(u, 1); this.msg(u.encre ? '« Tais-toi. Tais-toi. Tais-toi. »' : B ? '« Je n’ai PAS fini (loin de là ! »' : 'Tous les rouleaux frappent en même temps !'); await this.magic(u, this.alive(0), { el: 'ombre', p: .62 }); this.msg(); if (!this.alive(0).length) return; if (rate > 2) { rate = 0; i++; } }
  }
  this.encre = ENCRE_MAX; if (u.hp > 0) u.model.pose = u.rest();
};
/* Invocation de Dévora : une pluie de lettres */
Battle.pluie = async function () { const L = 'abxyxnkz²'.split(''), D = Array.from({ length: 26 }, () => { const d = el('div', 'lettre', pick(L), $('float')); d.style.left = rand(12, 58) + '%'; d.style.color = pick(['#ffd75e', '#ff8fb5', '#c8a4ff', '#8fd8ff', '#fff']); return { d, t: rand(0, .5) }; }); await tween(1.3, k => D.forEach(({ d, t }) => { const u = clamp((k - t) * 2, 0, 1); d.style.top = u * 64 - 8 + '%'; d.style.opacity = u > 0 && u < 1 ? 1 : 0; })); D.forEach(({ d }) => d.remove()); };
