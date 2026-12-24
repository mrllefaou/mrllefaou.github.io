'use strict';
/* ---------- Le point faible, mécanique du Monde 6 ----------
   Les ennemis des Îles s'enferment dans des coques : un cube, un cône ou une boule transparente autour d'eux. u.coque compte les coques, u.boites les dessine.
   La commande « Solides » offre deux choix :
     Couper   une question de section, de patron ou de repérage. Bonne réponse : une coque s'ouvre en deux. La dernière laisse l'ennemi à découvert.
     Remplir  une question de volume. Bonne réponse : l'eau monte et touche tous les ennemis, coque ou pas. Les cuves se remplissent ensuite pendant trois tours.
   Le Poulpe demande un patron puis un volume. Le Commandant Pavé s'enferme dans des boîtes emboîtées. */
const TU6 = TUTO.length; TUTO.push(
  ['Bien à l’abri', '<p>Certains ennemis s’enferment dans <b>une coque</b> : un cube, un cône ou une boule transparente. Tes coups n’y font presque rien.</p><p>Choisis <b>Solides</b>, puis <b>Couper</b>, et réponds à une question. La coque s’ouvre en deux : l’ennemi perd son tour, et tes attaques lui font bien plus mal.</p>'],
  ['Faire monter l’eau', '<p>Choisis <b>Solides</b>, puis <b>Remplir</b>, et calcule un volume. <b>L’eau monte et touche tous les ennemis</b>, même dans leur coque.</p><p>Les cuves se vident d’un coup. Il faut <b>trois tours de héros</b> pour les remplir de nouveau.</p>']);
const COUPE6 = { 1: ['patron'], 2: ['patron', 'coord'], 3: ['section', 'section', 'coord'], 4: ['section', 'section', 'agrandir'] }, FLOT6 = { 1: ['volPave', 'convVol'], 2: ['volPrisme', 'volCyl', 'volPave'], 3: ['volPyr', 'volCone', 'volBoule', 'volCyl'], 4: ['volBoule', 'volCone', 'volCyl', 'aireSphere'] };
const FORME6 = { crabecube: 0, crabebronze: 0, medusecone: 1, medusenoire: 1, groinmarin: 0, poulpe: 0, pave: 0 }, coques6 = L => L.filter(u => u.coque > 0);
const tire6 = (T, n, force) => { const L = (T[n] || T[4]).filter(estVue), f = L.includes(force) ? force : L.length ? pick(L) : 'volPave'; return MONDE6.gen[f](n); };
/* Une coque : deux moitiés, pour pouvoir s'ouvrir */
function coque6(k, h, w) {
  const g = new THREE.Group(), col = ['#4fd0f0', '#c08aff', '#ffc45a'][k], mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide }), lig = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85 });
  g.moities = [-1, 1].map(s => { const q = new THREE.Group(), geo = k === 0 ? new THREE.BoxGeometry(w, h, w / 2) : k === 1 ? new THREE.ConeGeometry(w * .8, h * 1.35, 14, 1, true, s > 0 ? -H1 : H1, Math.PI) : new THREE.SphereGeometry(Math.max(w, h) * .58, 16, 12, s > 0 ? 0 : Math.PI, Math.PI); if (k === 0) geo.translate(0, 0, s * w / 4); q.add(new THREE.Mesh(geo, mat), new THREE.LineSegments(new THREE.EdgesGeometry(geo, 12), lig)); q.position.y = k === 1 ? h * .66 : h * .52; q.s = s; g.add(q); return q; }); g.mat = [mat, lig]; return g;
}
Battle.enferme = async function (u, n = 1, muet) {
  if (u.hp <= 0) return; u.boites = u.boites || []; u.nu = 0; const k = FORME6[u.kind] === undefined ? 2 : FORME6[u.kind];
  for (let i = 0; i < n; i++) { const e = 1 + u.boites.length * .2, b = coque6(k, (u.model.h + .25) * e, Math.max(1.9, u.model.h * .72) * e); b.dec = u.boites.length; this.scene.add(b); u.boites.push(b); u.coque = u.boites.length; if (!muet) { Son.joue('glace'); u.model.sq = 1; } await tween(muet ? .22 : .35, v => b.scale.setScalar(.01 + v), E.back); }
};
Battle.libereCoque = function (u) { for (const b of u.boites || []) { b.parent && b.parent.remove(b); libere(b); } u.boites = null; u.coque = 0; };
/* La coque extérieure s'ouvre en deux */
Battle.ouvreCoque = async function (u, t, p = 1.1) {
  const b = t.boites.pop(); t.coque = t.boites.length; Son.joue('glace'); this.shake = .5; const c = t.model.root.position.clone().setY(t.model.h * .6); this.scene.fx.burst(c, { n: 34, color: ['#7fdcec', '#fff', '#ffd75e'], shape: 1, s: .5, speed: 5, up: 2 });
  await tween(.45, k => { b.moities.forEach(q => { q.position.z = q.s * k * 1.7; q.rotation.x = q.s * k * .9; }); b.mat.forEach(m => { m.opacity = (m.isLineBasicMaterial ? .85 : .2) * (1 - k); }); }, E.out); this.scene.remove(b); libere(b);
  if (t.coque) { this.pop(t, `Encore ${t.coque} coque${t.coque > 1 ? 's' : ''}`, 'tag'); const e = this.calc(u, t, { p: p * .6, phys: u.atk >= u.mag }); this.hurt(t, e); await wait(.8); return; }
  this.pop(t, 'À découvert !', 'tag'); t.sonne = 1; t.nu = 2; t.ct = 0; const e = this.calc(u, t, { p, phys: u.atk >= u.mag }); e.big = 1; this.hurt(t, e); if (t.hp > 0) wait(.4).then(() => { if (t.hp > 0) t.model.pose = t.rest(); }); await wait(.8);
};
/* L'eau monte sur toute la scène, puis redescend */
Battle.maree = async function (u, ts, p) {
  const m = this.mer = new THREE.Mesh(new THREE.BoxGeometry(44, 3, 30), new THREE.MeshBasicMaterial({ color: '#2fb0d8', transparent: true, opacity: .42, depthWrite: false })); this.scene.add(m); Son.joue('swing'); await tween(.8, k => { m.position.y = -1.6 + k * 1.75 + Math.sin(k * 9) * .06; for (let i = 0; i < 4; i++) this.scene.fx.add({ x: rand(-6, 1), y: .1 + k * 1.4, z: rand(-2.5, 2.5), s: rand(.2, .5), life: .5, vy: 1, c: new THREE.Color(pick(['#d8fbff', '#8fe4f4'])) }); });
  this.shake = .6; Son.joue('boum'); for (const t of ts) if (t.hp > 0) { const r = this.calc(u, t, { p, el: 'eau', vise: 1, eau: 1 }); r.big = 1; this.hurt(t, r); } await wait(.5); await tween(.7, k => { m.position.y = .15 - k * 1.9; m.material.opacity = .42 * (1 - k * .5); }); this.scene.remove(m); libere(m); this.mer = null; await wait(.4);
};

MECAS.forme = {
  cmd: B => `<span>Solides</span>${B.cuve > 0 ? `<em>cuve ${3 - B.cuve}/3</em>` : ''}`, off: B => !coques6(B.alive(1)).length && B.cuve > 0,
  async debut(B) { B.cuve = 0; B.refaire = null; const L = B.alive(1), boss = L.find(u => u.f.boss), n = boss ? 1 : Math.ceil(L.length / 2); await Promise.all((boss ? [boss] : melange(L)).slice(0, n).map((u, i) => B.enferme(u, boss ? 2 : Maths.niveau > 2 && !facile() && i === 0 && L.length < 3 ? 2 : 1, i))); await wait(.3); await apprend('forme', TU6, TU6 + 2); },
  calc: (B, a, t, o) => o.eau ? 1 : t.coque > 0 ? amorti() * .55 : t.nu ? 1.3 : 1,
  touche(B, t) { if (t.side && t.coque > 0 && !B.mer) B.pop(t, 'Dans sa coque', 'tag'); },
  maj(B, dt) { for (const u of B.units) if (u.boites && u.model.root) { const p = u.model.root.position; if (u.hp <= 0) { B.libereCoque(u); continue; } u.boites.forEach((b, i) => { b.position.set(p.x, p.y, p.z); b.rotation.y = FORME6[u.kind] ? TIME.value * .3 * (i % 2 ? -1 : 1) : Math.PI / 2 - .4 + Math.sin(TIME.value * .9 + i) * .05; b.visible = !B.win; }); } },
  fin(B) { B.units.forEach(u => B.libereCoque(u)); if (B.mer) { B.mer.parent && B.mer.parent.remove(B.mer); libere(B.mer); B.mer = null; } },
  async action(B, u) {
    const sub = $('bsub'), C = coques6(B.alive(1)), plein = !(B.cuve > 0); sub.classList.add('on'); sub.innerHTML = ''; const list = el('div', 'list', '', sub), d = el('p', 'desc', '', sub), D = [C.length ? 'Une question de section, de patron ou de repérage. Bonne réponse : une coque s’ouvre en deux.' : 'Aucun ennemi n’est dans une coque.', plein ? 'Une question de volume. Bonne réponse : l’eau monte et touche tous les ennemis, même dans leur coque.' : `Les cuves se remplissent : encore ${B.cuve} tour${B.cuve > 1 ? 's' : ''} de héros.`];
    const i = await choose(list, [{ html: '<span>Couper</span><em>une coque</em>', off: !C.length }, { html: '<span>Remplir</span><em>tous</em>', off: !plein }], { start: C.length ? 0 : 1, focus: n => d.textContent = D[n] }); sub.classList.remove('on'); if (i < 0) return false;
    if (i === 1) { $('bcmd').classList.remove('on'); u.model.pose = 'wind'; const ok = await B.poseAngle(tire6(FLOT6, Maths.niveau, B.refaire), 'Remplis la cuve !'); B.cuve = 4; if (ok) { B.refaire = null; u.model.pose = 'cast'; B.msg('L’eau monte !'); await B.maree(u, B.alive(1), .95); } else { B.msg('La cuve déborde du mauvais côté.'); Son.joue('non'); await wait(1.2); } B.msg(); if (u.hp > 0) u.model.pose = u.rest(); return true; }
    const n = await B.target(C); if (n < 0) return false; const t = C[n]; $('bcmd').classList.remove('on'); u.model.pose = 'wind'; const q = tire6(COUPE6, Maths.niveau, B.refaire), ok = await B.poseAngle(q, 'Coupe la coque !'); B.refaire = ok ? null : q.fam; B.focus = t;
    if (ok) { u.model.pose = 'swing'; const P = t.model.root.position, h = t.model.h; Son.joue('swing'); await tween(.3, k => { for (let j = 0; j < 4; j++) B.scene.fx.add({ x: P.x + rand(-.05, .05) - 1.6 + k * 3.2, y: h * .55, z: P.z + 1.3, s: j ? .35 : .8, life: .35, shape: 1, c: new THREE.Color(pick(['#fff', '#7fdcec'])) }); }); await B.ouvreCoque(u, t); } else { B.msg('La lame glisse sur la coque.'); Son.joue('non'); await wait(1.2); }
    B.focus = null; B.msg(); if (u.hp > 0) u.model.pose = u.rest(); return true;
  },
  /* Tour des ennemis. Renvoie vrai si l'action est faite. */
  async tour(B, u, al, t) {
    const k = u.f.sk, fini = () => { B.msg(); return true; }; if (u.nu) u.nu--; if (u.sonne) { u.sonne = 0; B.msg(u.name + ' cherche les morceaux de sa coque.'); await wait(1.1); u.model.pose = u.rest(); return fini(); }
    const boss = u.f.boss, libre = !u.coque && (boss ? u.n % 5 === 3 : u.n % 3 === 0 && coques6(B.alive(1)).length < Math.max(1, Math.floor(B.alive(1).length / 2))); if (libre) { B.msg(u.kind === 'pave' ? u.encre ? '« JE FERME. »' : '« JE ME RANGE ! PROPREMENT ! »' : u.kind === 'poulpe' ? 'Le Poulpe replie ses patrons autour de lui !' : u.name + ' referme sa coque !'); await B.enferme(u, boss ? 2 : 1); await wait(.7); return fini(); }
    if (u.kind === 'poulpe') { const m = u.n % 4; if (m === 1) { B.msg('Huit bras, huit solides, une seule cible !'); await B.melee(u, [t], { p: 1.35 }); return fini(); } if (m === 3) { B.msg('Une pluie de cubes et de pyramides !'); await B.magic(u, al, { el: 'ombre', p: .8 }); return fini(); } await B.melee(u, [t], { p: 1 }); return true; }
    if (u.kind === 'pave') { const m = u.n % 5; if (m === 1) { B.msg(u.encre ? '« PLUS SERRÉ. »' : '« ON NE DÉPASSE PAS ! »'); await B.melee(u, melange(al).slice(0, 2), { p: 1.05 }); return fini(); } if (m === 4) { B.msg(u.encre ? 'Les murs avancent. Il fait noir.' : 'Une caisse géante tombe sur toute l’équipe !'); await B.magic(u, al, { el: 'ombre', p: .82 }); return fini(); } if (m === 2) { B.msg(u.encre ? '« IL RESTE UNE PLACE. POUR TOI. »' : '« JE N’AI PAS DE PROBLÈME DE VOLUME ! »'); await B.melee(u, [t], { p: 1.45 }); return fini(); } await B.melee(u, [t], { p: 1 }); return true; }
    if (u.kind === 'kraken') { const m = u.n % 5; if (m === 1) { B.msg('Un tourbillon parfaitement rond !'); await B.magic(u, al, { el: 'glace', p: .95 }); return fini(); } if (m === 4) { B.msg('Six bras s’abattent en même temps !'); await B.melee(u, al, { p: .85 }); return fini(); } await B.melee(u, [t], { p: m === 2 ? 1.5 : 1.05 }); return true; }
    if (k === 'pince' && Math.random() < .4) { B.msg('Coup de pince !'); await B.melee(u, [t], { p: 1.4 }); return fini(); }
    if (k === 'filament' && Math.random() < .45) { B.msg('Des filaments électriques !'); await B.magic(u, al, { el: 'foudre', p: .64 }); return fini(); }
    if (k === 'meche') { if (u.charge) { u.charge = 0; B.msg('BOUM ! Le boulet explose, et revient.'); await B.magic(u, al, { el: 'feu', p: .95 }); return fini(); } if (u.n % 3 === 2) { u.charge = 1; u.model.pose = 'wind'; B.msg('La mèche du boulet s’allume. Défendez-vous !'); Son.joue('lumiere'); await wait(1.3); return fini(); } }
    if (k === 'cri6' && Math.random() < .4) { B.msg('« TOUT LE MONDE DANS LA CALE ! »'); await B.melee(u, al, { p: .7 }); return fini(); } return false;
  },
  /* Paliers des boss */
  async palier(B, u, n) {
    const P = u.kind === 'pave', K = u.kind === 'kraken'; let rate = 0; u.sonne = 0;
    for (let i = 0; i < n;) {
      u.model.pose = 'cast'; B.shake = .4; Son.joue('lumiere'); B.focus = u; if (!u.coque) await B.enferme(u, 2); B.msg(P ? u.encre ? pick(['« UNE BOÎTE DANS UNE BOÎTE. DANS LE NOIR. »', '« PERSONNE NE SORT. »']) : pick(['« UNE BOÎTE DANS UNE BOÎTE ! ESSAYEZ DONC ! »', '« JE SUIS TRÈS BIEN, ICI ! IL Y A TOUTE LA PLACE ! »']) : K ? 'Le Kraken se roule en boule parfaite.' : 'Le Poulpe replie tous ses patrons !'); await wait(1.3); B.focus = null;
      B.msg(P ? 'Trouve la section, puis le volume.' : K ? 'Deux questions pour percer l’écaille.' : 'Reconnais le patron, puis calcule le volume.'); await wait(.9); B.msg(); const v = Math.max(Maths.niveau, 1), A = P ? qSection6(3) : K ? qAgr6(4) : qPatron6(), Z = P ? pick([qBoule6, qCone6, qCyl6])(3) : K ? qBoule6(4) : pick([qPyr6, qPrisme6, qCone6])(v > 2 ? 3 : 2);
      let ok = await B.poseAngle(A, P ? 'Ouvre la bonne boîte !' : 'Quel patron ?', { fait: 0, total: 2 }); if (ok) ok = await B.poseAngle(Z, 'Le bon volume !', { fait: 1, total: 2 }); const H = B.alive(0), h = H.find(q => q.id === 'pip') || H[0];
      if (ok) { rate = 0; i++; h.model.pose = 'wind'; B.focus = u; while (u.coque > 1) { const b = u.boites.pop(); u.coque--; B.scene.remove(b); libere(b); Son.joue('glace'); await wait(.25); } await B.ouvreCoque(h, u, 1); B.focus = null; h.model.pose = h.rest(); B.msg(i < n ? 'Ouvert ! Mais il se referme déjà…' : P ? u.encre ? 'Les faces du cube noir s’écartent.' : '« IL Y A UN COURANT D’AIR ! »' : K ? 'L’écaille se fend !' : 'Le Poulpe s’emmêle les bras !'); await wait(1.3); B.msg(); if (u.hp <= 0) return; }
      else { rate++; B.msg(P ? u.encre ? '« RESTE LÀ. »' : '« MAUVAISE BOÎTE ! »' : 'Il se resserre et frappe !'); await B.magic(u, B.alive(0), { el: 'ombre', p: .55 }); B.msg(); if (!B.alive(0).length) return; if (rate > 2) { rate = 0; i++; } }
    }
    if (u.hp > 0) u.model.pose = u.rest();
  }
};
/* Les cuves se remplissent à chaque tour de héros */
{ const tour = Battle.heroTurn; Battle.heroTurn = async function (u) { if (this.meca === 'forme' && this.cuve > 0) this.cuve--; return tour.call(this, u); }; }

/* ----- La Bulle sphérique de Fenouil : chaque bulle encaisse à la place de l'allié ----- */
Battle.bulles = async function (u, ts) {
  u.model.pose = 'cast'; Son.joue('lumiere'); await wait(.3); for (const t of ts) { t.ecran = Math.round(u.mag * 1.5 + 40); if (!t.sphere) { const m = t.sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 18), new THREE.MeshBasicMaterial({ color: '#7fe8ff', transparent: true, opacity: .2, depthWrite: false })); m.position.y = .85 / t.model.root.scale.y; t.model.root.add(m); const s = 1.25 / t.model.root.scale.x; await tween(.22, k => m.scale.setScalar(s * k + .01), E.back); } this.pop(t, `Bulle ${t.ecran}`, 'heal'); } await wait(.6); u.model.pose = u.rest();
};
Battle.creveBulle = function (t) { const m = t.sphere; t.sphere = null; t.ecran = 0; if (!m) return; m.parent && m.parent.remove(m); libere(m); const p = t.model.root.position; this.scene.fx.burst(new V3(p.x, 1, p.z), { n: 22, color: ['#d8fbff', '#7fe8ff'], s: .3, speed: 4 }); };
{ const coup = Battle.hurt; Battle.hurt = function (t, r) { if (t.ecran > 0 && r.v > 0) { const a = Math.min(t.ecran, r.v); t.ecran -= a; r.v -= a; if (t.ecran <= 0) this.creveBulle(t); if (!r.v) { this.pop(t, 'Bulle !', 'tag'); Son.joue('glace'); this.status(this.cur); wait(.35).then(() => { if (t.hp > 0) t.model.pose = t.guard ? 'guard' : t.rest(); }); return; } } return coup.call(this, t, r); }; }
/* Boniface fait rouler ses boules */
Battle.billes = async function () {
  const L = [CORAIL, MER6, ['#d98a1f', '#ffcf5a'], INDIGO6].map((c, i) => { const m = mesh([part(sph(.62, 26, 20), c, {}), part(tore(.63, .05, 30), '#fff6dc', { r: [H1, 0, 0] })]); m.z0 = (i - 1.5) * 1.1; this.scene.add(m); return m; }); Son.joue('boum'); await tween(1.35, k => L.forEach((m, i) => { const v = clamp(k * 1.3 - i * .1, 0, 1); m.position.set(3.4 - v * 13, .62 + Math.abs(Math.sin(v * 9)) * .5 * (1 - v), m.z0); m.rotation.z = v * 21; })); for (const m of L) { this.scene.remove(m); libere(m); }
};
/* Le Ruban d'Églantine : une question ratée par Mirabelle peut être recommencée, une fois par combat */
{ const pose = Battle.poseAngle; Battle.poseAngle = async function (q, titre, o) { const ok = await pose.call(this, q, titre, o), u = this.cur; if (ok || this.rubanPris === this.units || !u || u.side || u.id !== 'mira' || !Object.values(u.h.eq || {}).includes('ruban')) return ok; this.rubanPris = this.units; this.msg('Le ruban d’Églantine brille : Mirabelle recommence !'); Son.joue('lumiere'); await wait(1.4); this.msg(); return pose.call(this, q.fam && LES_MATHS().find(M => M.gen[q.fam]) ? LES_MATHS().find(M => M.gen[q.fam]).gen[q.fam](Maths.niveau) : q, titre, o); }; }
