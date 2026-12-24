'use strict';
/* ---------- Le mélange, mécanique du Monde 12 ----------
   Le jour du brevet, tout tombe en même temps. Les ennemis du cahier savent prendre sept postures, une par monde déjà traversé.
   La commande « Mélange » tend trois cartes. Chaque carte pose une question de son monde, et chaque posture se casse avec une seule carte.
   Trois mondes différents réussis d'affilée : le coup suivant est un « Mélange parfait ». */
const POST12 = {
  charge: { n: 'Gros coup', m: 2, dit: u => `${u.name} prépare un gros coup !` }, par: { n: 'Entre parenthèses', m: 3, dit: u => `${u.name} se met entre parenthèses.` }, perche: { n: 'Perché', m: 4, dit: u => `${u.name} grimpe hors de portée.` }, gonfle: { n: 'Gonflé', m: 5, dit: u => `${u.name} gonfle ses chiffres.` },
  coque: { n: 'Sous coque', m: 6, dit: u => `${u.name} s’enferme dans une coque.` }, vise: { n: 'Il vise le sol', m: 10, dit: u => `${u.name} vise le sol, <b>sous vos pieds</b> !` }, etin: { n: 'Étincelles', m: 11, dit: u => `${u.name} double ses étincelles.` }
};
const CARTE12 = {
  1: ['Image', 'Deux coups au lieu d’un', '#2f86c8', '#bfe8ff'], 2: ['Contrer', 'Casse un <b>gros coup</b>', '#3a6ad0', '#c4d8ff'], 3: ['Développer', 'Ouvre les <b>parenthèses</b>', '#c8702f', '#ffdcb0'], 4: ['Grappin', 'Fait tomber un <b>perché</b>', '#3a4ad0', '#c8d0ff'], 5: ['Vrai chiffre', 'Dégonfle les <b>gonflés</b>', '#b87a1f', '#ffe9b0'], 6: ['Couper', 'Fend une <b>coque</b>', '#1f8aa8', '#bff4ff'],
  7: ['Équilibre', 'Un coup, et des soins', '#c87a2f', '#ffe0b8'], 8: ['Pari', 'Coup énorme, ou petit', '#c83a5a', '#ffd0d8'], 9: ['Tir droit', 'Touche toujours le point faible', '#2f8a5a', '#c8f4d8'], 10: ['Déplacer', 'Évite un tir <b>au sol</b>', '#8a4a8a', '#f4d0f0'], 11: ['Surcharger', 'Éteint les <b>étincelles</b>', '#6a3ad0', '#e0d0ff']
};
const TU12 = TUTO.length, carteH12 = (m, o = {}) => { const [n, d, a, b] = CARTE12[m]; return `<span class="k12${o.bon ? ' bon' : ''}" style="--a:${a};--b:${b}"><i>${m}</i><b>${n}</b><small>${d}</small></span>`; };
TUTO.push(['Le mélange', `<p>Dans le Grand Cahier, tous les mondes se mélangent. La commande <b>Mélange</b> te donne <b>trois cartes</b>.</p><div class="cartes12 demo">${[2, 6, 8].map(m => carteH12(m)).join('')}</div><p>Chaque carte pose une question <b>de son monde</b>. Une bonne réponse, et le coup part.</p>`],
  ['Les postures', `<p>Les ennemis prennent des <b>postures</b>, écrites au-dessus d’eux. Tant qu’ils les gardent, tes coups leur font moins mal, ou ils préparent un sale coup.</p><p>Il y a toujours <b>une carte qui casse la posture</b> : elle est entourée d’or.</p>`],
  ['Le mélange parfait', '<p>Réussis des cartes de <b>trois mondes différents</b> à la suite, et ton prochain coup de mélange sera <b>presque deux fois plus fort</b>.</p>']);

/* ----- Prendre et casser une posture ----- */
Battle.etiq12 = function (u) { if (u.et12) { u.et12.remove(); u.et12 = null; } if (u.post && u.hp > 0) { u.et12 = el('div', 'post12', `${POST12[u.post].n}`, $('float')); u.et12.style.setProperty('--a', CARTE12[POST12[u.post].m][2]); } };
Battle.pose12 = async function (u, p, muet) {
  if (u.hp <= 0 || u.post) return; u.post = p; u.dep12 = 0; if (!muet) { this.focus = u; this.msg(POST12[p].dit(u)); }
  if (p === 'charge') { u.charge = 1; u.model.pose = 'wind'; Son.joue('lumiere'); }
  if (p === 'par') { u.par = 1; const r = Math.max(.95, u.model.h * .6), g = new THREE.Group(); g.add(mesh([-1, 1].flatMap(s => [parentheseP(s, r, .075, LAITON, [0, 0, 0], { k: 2 }), ...boutsP(s, r, .075, LAITON, [0, 0, 0])]), { mat: toonMat({ emissive: '#c98a2f', emissiveIntensity: .35 }) })); this.scene.add(g); u.parM = g; Son.joue('glace'); await tween(.3, k => g.scale.setScalar(.01 + k), E.back); }
  if (p === 'perche') await this.monte(u, muet); if (p === 'gonfle') await this.enfle(u, muet); if (p === 'coque') await this.enferme(u, 1, muet); if (p === 'etin') this.pose11(u, 2);
  if (p === 'vise') { u.model.pose = 'cast'; Son.joue('lumiere'); const g = this.zone12 = this.zone12 || new THREE.Group(); if (!g.children.length) { const m = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .5, depthWrite: false }), a = new THREE.Mesh(new THREE.CircleGeometry(2.7, 40), m('#ff5a6a')), b = new THREE.Mesh(new THREE.RingGeometry(2.5, 2.8, 44), m('#fff')); a.rotation.x = b.rotation.x = -H1; b.position.y = .01; g.add(a, b); g.position.set(3.1, .05, 0); } this.scene.add(g); }
  this.etiq12(u); if (!muet) { await wait(1.1); this.msg(); this.focus = null; }
};
Battle.lache12 = function (u) {
  const p = u.post; u.post = null; u.dep12 = 0; if (p === 'charge') u.charge = 0; if (p === 'par') this.ouvreParentheses(u, u.hp <= 0); if (p === 'gonfle') this.degonfle(u); if (p === 'coque') this.libereCoque(u); if (p === 'etin') this.eteint11(u); if (p === 'vise' && !this.units.some(q => q !== u && q.post === 'vise' && q.hp > 0) && this.zone12) this.scene.remove(this.zone12); if (p === 'perche' && u.perche) this.descend(u); this.etiq12(u);
};
Battle.casse12 = async function (u) { const p = u.post; if (!p) return; if (p === 'perche') await this.tombe(u); if (p === 'coque' && u.boites && u.boites.length) { const b = u.boites.pop(); Son.joue('glace'); await tween(.35, k => { b.moities.forEach(q => { q.position.z = q.s * k * 1.7; q.rotation.x = q.s * k * .9; }); }, E.out); this.scene.remove(b); libere(b); } if (p === 'vise') { const L = this.alive(0), k = L.map(h => h.model.root.position.z); Son.joue('swing'); await tween(.35, v => L.forEach((h, i) => { h.model.root.position.z = k[i] + Math.sin(v * 3.14) * 1.5; h.model.root.position.y = Math.sin(v * 3.14) * .7; })); } this.lache12(u); u.sonne = 1; u.ct = 0; this.shake = .5; Son.joue('glace'); const c = u.model.root.position; this.scene.fx.burst(new V3(c.x, Math.min(3, u.model.h * .6), c.z), { n: 34, color: ['#ffd75e', '#fff', CARTE12[POST12[p].m][2]], shape: 1, s: .5, speed: 6, up: 3 }); this.pop(u, 'Posture cassée !', 'tag'); };

/* ----- Les trois cartes ----- */
Battle.main12 = function (u) {
  if (u.main && u.main.cle === this.cle12()) return u.main; const P = [...new Set(this.alive(1).filter(q => q.post).map(q => POST12[q.post].m))], L = P.length ? [pick(P)] : [], U = melange([1, 7, 8, 9]), A = melange([2, 3, 4, 5, 6, 10, 11].filter(m => !L.includes(m)));
  L.push(U[0]); while (L.length < 3) L.push(P.length > 1 && L.length === 2 ? P.find(m => !L.includes(m)) || A.pop() : A.pop()); u.main = L.slice(0, 3); u.main = melange(u.main); u.main.cle = this.cle12(); return u.main;
};
Battle.cle12 = function () { return this.alive(1).map(q => q.post || '-').join() + (this.tour12 || 0); };
Battle.choix12 = async function (u) {
  const L = this.main12(u), S = this.serie12 || [], P = this.alive(1).filter(q => q.post).map(q => POST12[q.post].m), w = el('div', 'win melange12', `<h3>Quelle carte ?</h3><p class="serie">${[0, 1, 2].map(i => `<i class="${S[i] ? 'on' : ''}">${S[i] || ''}</i>`).join('')}<span>${S.length >= 3 ? 'Mélange parfait !' : 'Trois mondes différents : coup renforcé'}</span></p>`, $('battle')), l = el('div', 'list cartes12', '', w); const i = await choose(l, L.map(m => ({ html: carteH12(m, { bon: P.includes(m) }) }))); w.remove(); return i < 0 ? 0 : L[i];
};
/* Le coup d'une carte : une traînée aux couleurs du monde */
Battle.frappe12 = async function (u, t, m, p) {
  const [, , a, b] = CARTE12[m], fx = this.scene.fx, H = u.model.root.position, y = Math.min(4, t.model.h) * .5 + (t.perche || 0), phys = u.atk >= u.mag, T = t.model.root.position; this.focus = t; u.model.pose = 'swing'; Son.joue('swing');
  for (let k = 0; k < (m === 1 ? 2 : 1); k++) { await tween(.3, v => { for (let i = 0; i < 4; i++) fx.add({ x: lerp(H.x - .5, T.x, v) + rand(-.15, .15), y: lerp(1.2, y, v) + Math.sin(v * 3.14) * (k ? -.7 : .8), z: lerp(H.z, T.z, v) + rand(-.15, .15), s: .55, life: .4, shape: i % 2, c: new THREE.Color(pick([a, b, '#fff'])) }); }); if (t.hp <= 0) break; const r = this.calc(u, t, { p, phys, vise: 1, el: m === 9 && t.f.weak ? t.f.weak : undefined }); r.big = 1; r.haut = 0; Son.joue('coup'); fx.burst(new V3(T.x, y, T.z), { n: 22, color: [a, b, '#fff'], shape: 1, s: .5, speed: 6, up: 2 }); this.hurt(t, r); await wait(.35); }
  await wait(.35); this.focus = null; u.model.pose = u.rest();
};

/* Relecture (Madame Craie) : on respire, on relit, et personne ne tombe */
Battle.relecture12 = async function (u) { u.model.pose = 'cast'; Son.joue('lumiere'); const L = this.alive(0); await tween(.9, k => { L.forEach(h => { const p = h.model.root.position; this.scene.fx.add({ x: p.x - .6 + (k * 3 % 1) * 1.2, y: 2.1 - Math.floor(k * 3) * .5, z: p.z + .5, s: .3, life: .8, shape: 1, c: new THREE.Color(pick(['#fff', '#a8f0c8', '#ffe27a'])) }); }); }); L.forEach(h => this.heal(h, h.hpMax * .38)); this.relu = { qui: u, U: this.units }; this.msg('Tout est relu. Jusqu’à son prochain tour, <b>personne ne peut tomber</b>.'); await wait(1.3); this.msg(); u.model.pose = u.rest(); };
{ const h = Battle.hurt; Battle.hurt = function (t, r) { if (!t.side && this.relu && this.relu.U === this.units && t.hp > 0 && r.v >= t.hp) { r = Object.assign({}, r, { v: Math.max(0, t.hp - 1) }); this.pop(t, 'Relu !', 'tag'); } const v = h.call(this, t, r); if (t.side && t.hp <= 0 && t.post) this.lache12(t); return v; };
  const ht = Battle.heroTurn; Battle.heroTurn = async function (u) { if (this.relu && this.relu.qui === u) this.relu = null; return ht.call(this, u); }; }
/* Madame Craie écrit les ennemis au tableau, puis passe l'éponge */
Battle.dictee12 = async function (ts) {
  const g = new THREE.Group(), fx = this.scene.fx; g.add(mesh([part(rbox(6.4, 3.4, .2, .06), M_BOIS), part(rbox(6, 3, .24, .03), TABLEAU12), part(rbox(5, .14, .5, .03), M_BOIS, { p: [0, -1.76, .2] })])); const t = plaqueI(5.6, 2.6, 40); ecritBloc(t, ts.map(q => q.name).slice(0, 1)[0] || 'Fin'); t.position.z = .15; g.add(t); const e = mesh([part(rbox(1.1, .5, .4, .1), ['#e8b84a', '#ffe9a8']), part(rbox(1.1, .16, .44, .05), GOMME12, { p: [0, .3, 0] })]); e.position.set(-2.4, .8, .5); g.add(e); g.position.set(-3.4, 7, -2.2); this.scene.add(g);
  await tween(.5, k => { g.position.y = lerp(7, 2.9, k); }, E.back); Son.joue('page'); await wait(.5); Son.joue('swing'); await tween(1, k => { const x = Math.sin(k * 12) * 2.3; e.position.set(x, .9 - k * 1.8, .5); for (let i = 0; i < 3; i++) fx.add({ x: g.position.x + x + rand(-.4, .4), y: g.position.y + .9 - k * 1.8, z: -1.6, vx: rand(-.6, .6), vy: rand(-.4, .4), s: .7, life: .9, c: new THREE.Color(pick(['#fff', '#dcf0e4', '#a8f0c8'])) }); t.scale.y = Math.max(.02, 1 - k); }); Son.joue('explosion'); this.shake = 1; this.flash('#ffffff', .6); ts.forEach(q => fx.burst(new V3(q.home.x, 1.3, q.home.z), { n: 44, color: ['#fff', '#dcf0e4', '#7ae0a8'], s: .8, speed: 7, up: 3 })); await tween(.3, k => { g.position.y = 2.9 + k * 6; }); this.scene.remove(g); libere(g);
};

MECAS.melange = {
  cmd: B => `<span>Mélange</span><em>${(B.serie12 || []).length}/3</em>`,
  async debut(B) { B.serie12 = []; B.tour12 = 0; B.units.forEach(u => { u.post = null; u.et12 = null; u.main = null; u.ch = 0; u.etin = null; u.dep12 = 0; }); if (B.alive(1).some(u => u.kind === 'navre' || u.kind === 'navreD')) return B.debutNavre(); const L = B.alive(1).filter(u => postures12(u).length); if (L.length) { const u = pick(L); await B.pose12(u, pick(postures12(u))); } await apprend('melange', TU12, TU12 + 3); },
  calc(B, a, t) { return t.coque ? amorti() : 1; },
  maj(B) {
    B.maj11(); for (const u of B.units) { if (u.boites) u.boites.forEach(b => { const p = u.model.root.position; b.position.set(p.x, p.y, p.z); }); if (u.et12) { if (u.hp <= 0) { u.et12.remove(); u.et12 = null; continue; } const [x, y] = B.screen(B.top(u)); u.et12.style.left = clamp(x, 60, innerWidth - 60) + 'px'; u.et12.style.top = Math.max(u.f.boss ? 112 : 14, y - 26) + 'px'; u.et12.hidden = B.quiz || UI.dialogue; } }
    if (B.zone12 && B.zone12.parent) B.zone12.children[0].material.opacity = .3 + .2 * Math.sin(TIME.value * 7); if (B.scene.tourne12) B.scene.tourne12();
    if (!CALM) for (const u of B.units) if (u.side && u.hp > 0 && (u.post === 'charge' || u.post === 'vise') && Math.random() < .3) { const p = u.model.root.position, a = rand(0, 6.28); B.scene.fx.add({ x: p.x + Math.cos(a) * .8, y: .1, z: p.z + Math.sin(a) * .8, vy: rand(1.4, 3), s: .32, life: .7, c: new THREE.Color(pick(['#ff7a3c', '#ffd75e'])) }); }
    if (B.majNavre) B.majNavre();
  },
  fin(B) { B.units.forEach(u => { if (u.et12) u.et12.remove(); u.et12 = null; if (u.boites) B.libereCoque(u); if (u.etin) { B.scene.remove(u.etin); libere(u.etin); u.etin = null; } }); if (B.zone12) { B.zone12.parent && B.zone12.parent.remove(B.zone12); B.zone12 = null; } B.relu = null; document.querySelectorAll('.melange12,.post12').forEach(d => d.remove()); },
  async action(B, u) {
    const m = await B.choix12(u); if (!m) return false; const E = B.alive(1), L = E.filter(q => q.post && POST12[q.post].m === m); let t = (L.length ? L : E)[0]; if ((L.length || E.length) > 1) { const G = L.length ? L : E, i = G.length > 1 ? await B.target(G) : 0; if (i < 0) return false; t = G[i]; }
    $('bcmd').classList.remove('on'); u.model.pose = 'wind'; u.main = null; B.tour12++; const parfait = (B.serie12 || []).length >= 3, ok = await B.poseAngle(qMonde12(m, Maths.niveau), `${CARTE12[m][0]} : Monde ${m}`);
    if (!ok) { B.serie12 = []; B.msg(t.post && POST12[t.post].m === m ? 'La posture tient bon. Une autre carte, peut-être ?' : 'La carte se froisse. La série repart de zéro.'); Son.joue('non'); await wait(1.3); B.msg(); u.model.pose = u.rest(); return true; }
    const bon = t.post && POST12[t.post].m === m; if (parfait) { B.serie12 = []; B.msg('<b>Mélange parfait !</b>'); Son.joue('niveau'); B.flash('#ffe9a0', .5); await wait(.6); B.msg(); } B.serie12 = B.serie12.includes(m) ? [m] : [...B.serie12, m].slice(-3); if (bon) await B.casse12(t);
    let p = bon ? 1.35 : t.post ? 1.2 : 1.5; if (m === 1) p *= .72; if (m === 8) p *= Math.random() < .5 ? 1.75 : .8; if (parfait) p *= 1.8; await B.frappe12(u, t, m, p); if (m === 8) B.pop(u, p > 2 ? 'Gagné !' : 'Presque…', 'tag'); if (m === 7) B.alive(0).forEach(h => B.heal(h, h.hpMax * .16)); u.mp = Math.min(u.mpMax, u.mp + 3); B.status(); return true;
  },
  async tour(B, u, al, t) {
    B.tour12++; const fini = () => { B.msg(); return true; }; if (u.sonne) { u.sonne = 0; B.msg(`${u.name} retrouve ses marques.`); await wait(1); u.model.pose = u.rest(); return fini(); } const p = u.post, phys = u.atk >= u.mag;
    if (p) {
      if (p === 'charge') { B.msg('Le gros coup part !'); await B.melee(u, [t], { p: 1.7 }); B.lache12(u); return fini(); } if (p === 'vise') { B.msg('Le sol explose !'); Son.joue('boum'); B.shake = .9; al.forEach(h => B.scene.fx.burst(new V3(h.home.x, .3, h.home.z), { n: 24, color: ['#ff5a6a', '#ffd75e', '#fff'], s: .6, speed: 6, up: 4 })); for (const h of al) B.hurt(h, B.calc(u, h, { p: .95, phys })); B.lache12(u); await wait(.8); return fini(); }
      if (p === 'etin') { if (u.ch >= 3) { B.msg('Toutes ses étincelles partent d’un coup !'); await B.lache11(u, [t], u.ch, 1.75, { phys }); B.lache12(u); return fini(); } await B.ajoute11(u, u.ch + 1, 'Ses étincelles doublent. <b>Encore un tour, et il lâche tout.</b>'); return fini(); }
      if (p === 'par' && u.hp < u.hpMax && ++u.dep12 % 2 === 0) { B.msg('Bien au chaud entre ses parenthèses, il se repose.'); B.heal(u, u.hpMax * .08); await wait(1); return fini(); } if (p === 'perche') B.msg('Il pique depuis son perchoir !'); await B.melee(u, [t], { p: p === 'perche' ? 1.15 : 1 }); return fini();
    }
    if (u.nav !== undefined) return B.tourNavre(u, al, t);
    const Q = postures12(u); if (Q.length && Math.random() < (B.alive(1).filter(q => q.post).length ? .35 : .7)) { let k = pick(Q); if (u.last12 === k && Q.length > 1) k = Q.find(q => q !== k); u.last12 = k; await B.pose12(u, k); return true; }
    if (u.f.boss) { B.msg('Il tamponne tout ce qui bouge !'); await B.melee(u, al, { p: .85 }); return fini(); } await B.melee(u, [t], { p: 1 }); return fini();
  },
  async palier(B, u, n) {
    if (u.kind === 'navre' || u.kind === 'navreD') return B.palierNavre(u, n);
    /* Le Grand Tampon : une pile de copies à défendre. Chaque bonne réponse retire une copie de sous le tampon. */
    B.lache12(u); u.sonne = 0; B.focus = u; u.model.pose = 'cast'; B.msg('« REFUSÉ. REFUSÉ. REFUSÉ. » Il lève ses deux tampons au-dessus d’une pile de copies !'); Son.joue('boum'); B.shake = .8; await wait(1.9); B.msg(); B.focus = null; const M = melange([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]); let rate = 0;
    for (let i = 0; i < n + 1;) { const m = M[(i + rate) % 11], ok = await B.poseAngle(qMonde12(m, 3), `Sauve la copie : Monde ${m}`, { fait: i, total: n + 1 }), h = B.alive(0)[i % B.alive(0).length]; if (ok) { i++; rate = 0; B.msg('La copie est sauvée !'); await B.frappe12(h, u, m, 1.4); B.msg(); if (u.hp <= 0) return; } else { rate++; B.msg('BLAM ! « Refusé. »'); await B.melee(u, B.alive(0), { p: .55 }); B.msg(); if (!B.alive(0).length) return; if (rate > 2) { rate = 0; i++; } } }
    u.sonne = 1; u.ct = 0; B.msg('Il n’a plus rien à tamponner. Il cherche, il hésite…'); await wait(1.4); B.msg(); u.model.pose = u.rest();
  }
};
const TOUTES12 = Object.keys(POST12), postures12 = u => u.f.boss ? TOUTES12.filter(k => k !== 'perche' && k !== 'coque') : POSTURE12[u.kind] ? u.kind.startsWith('copie') || u.kind === 'chronofou' ? TOUTES12.filter(k => k !== 'coque') : [POSTURE12[u.kind]] : [];
