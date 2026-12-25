'use strict';
/* ---------- Le tir, mécanique du Monde 9 ----------
   La commande « Tir » : les ennemis apparaissent sur un quadrillage. On règle la pente et le point de départ d'un rayon, puis on tire.
   Tous les ennemis sur la droite sont touchés. Plus il y en a, plus le coup est fort. Une étoile sur la ligne donne un bonus.
   Un ennemi derrière une barrière (u.barr) craint peu les coups ordinaires : le tir passe au travers et la brise.
   Les Horodateurs collent des amendes (u.amende) : le héros paie en points de vie à chaque tour, jusqu'au prochain tir réussi.
   Le même viseur sert à poser les rails du tramway (cite9.js) et les ponts de lumière du donjon (prefecture9.js). */
const TU9 = TUTO.length; TUTO.push(
  ['Le tir', `<p>Choisis <b>Tir</b>. Les ennemis sont placés sur un quadrillage, et tu règles une droite.</p>${repere9([[1, 1]], [[1, 2, '1', '#e0563f'], [4, 5, '2', '#e0563f']], { x0: 0, x1: 6, y0: 0, y1: 7, escalier: [0, 1, 1], L: 220 })}<p>Le <b>départ</b> est la hauteur à gauche. La <b>pente</b> dit de combien on monte à chaque pas. <b>Tous les ennemis sur la droite sont touchés.</b></p>`],
  ['Barrières et amendes', '<p>Un ennemi derrière une <b>barrière</b> craint à peine les coups ordinaires. Un <b>tir</b> la traverse et la casse.</p><p>Une <b>amende</b> fait perdre des points de vie à chaque tour. Un tir réussi la déchire.</p>']);

/* ----- Le viseur ----- */
const Viseur = {
  /* La droite y = ax + b touche-t-elle un mur ? murs : [x, bas, haut] */
  bloque: (a, b, murs) => (murs || []).findIndex(([x, u, v]) => { const y = a * x + b; return y > u + 1e-6 && y < v - 1e-6; }),
  passe: (a, b, p) => Math.abs(a * p.x + b - p.y) < 1e-6,
  dessin(o, a, b, tout, res) {
    const { x0, x1, y0, y1 } = o.cadre; return repere9(tout ? [[a, b, res === 'non' ? '#8a86a8' : '#e0563f']] : [], [], Object.assign({ L: 460, k: o.k || .82 }, o.cadre)).replace('</svg>', (() => {
      const W = 280, H = Math.min(300, Math.max(190, W * (y1 - y0) / (x1 - x0) * (o.k || .82))), X = v => (v - x0) / (x1 - x0) * W + 10, Y = v => H + 10 - (v - y0) / (y1 - y0) * H, F = v => v.toFixed(1), Q = [];
      (o.zones || []).forEach(([a0, b0, a1, b1, n]) => Q.push(`<rect x="${F(X(a0))}" y="${F(Y(b1))}" width="${F(X(a1) - X(a0))}" height="${F(Y(b0) - Y(b1))}" rx="6" style="fill:#1f8a9426;stroke:#1f8a94;stroke-width:1.5"/>${n ? `<text x="${F((X(a0) + X(a1)) / 2)}" y="${F(Y(b0) - 5)}" text-anchor="middle" style="font-size:11px;fill:#0f5a62">${n}</text>` : ''}`));
      (o.murs || []).forEach(([x, u, v]) => { const n = Math.max(1, Math.round((Y(u) - Y(v)) / 13)), h = (Y(u) - Y(v)) / n; for (let i = 0; i < n; i++) Q.push(`<rect x="${F(X(x) - 5)}" y="${F(Y(v) + i * h)}" width="10" height="${F(h + .3)}" style="fill:${i % 2 ? '#fff' : '#e0394a'};stroke:#2a2450;stroke-width:1"/>`); });
      (o.tours || []).forEach(([x, y, r]) => Q.push(`<rect x="${F(X(x) - 11)}" y="${F(Y(y) - 13)}" width="22" height="26" rx="3" style="fill:#5a6288;stroke:#2a2450;stroke-width:2"/><path d="M${F(X(x) - 14)} ${F(Y(y) - 12)}h28l-14 -13z" style="fill:#e0563f;stroke:#2a2450;stroke-width:2"/>`));
      const st = clamp(x0, 0, 99); Q.push(`<circle cx="${F(X(st))}" cy="${F(Y(clamp(a * st + b, y0, y1)))}" r="8" style="fill:#ffcf3f;stroke:#2a2450;stroke-width:2.5"/>`); if (!tout) { const n = a % 1 ? 2 : 1, y = b + a * n; Q.push(`<path d="M${F(X(0))} ${F(Y(b))}H${F(X(n))}V${F(Y(y))}" style="stroke:#d88a1f;stroke-width:4;stroke-dasharray:7 4;fill:none"/><circle cx="${F(X(n))}" cy="${F(Y(y))}" r="5" style="fill:#d88a1f;stroke:#fff;stroke-width:2"/>`); }
      (o.P || []).forEach(p => { const t = tout && this.passe(a, b, p), c = p.t === 'etoile' ? '#ffcf3f' : p.t === 'but' ? '#2f9a6a' : '#e0563f'; if (p.t === 'etoile') Q.push(`<path d="${Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 5 : 12, q = i * .6283; return (i ? 'L' : 'M') + F(X(p.x) + Math.sin(q) * r) + ' ' + F(Y(p.y) - Math.cos(q) * r); }).join('')}z" style="fill:${c};stroke:#2a2450;stroke-width:2"/>`); else Q.push(`<circle cx="${F(X(p.x))}" cy="${F(Y(p.y))}" r="${t ? 14 : 12}" style="fill:${t ? '#fff27a' : c};stroke:#2a2450;stroke-width:2.5"/><text x="${F(X(p.x))}" y="${F(Y(p.y) + 5)}" text-anchor="middle" style="font-size:15px;font-weight:700;fill:${t ? '#2a2450' : '#fff'}">${p.n}</text>`); });
      return `<g>${Q.join('')}</g></svg>`;
    })());
  },
  /* o : { titre, texte, a, b, fa, fb, pas, amin, amax, bmin, bmax, cadre, P, murs, tours, tout, bouton, retour, refus(a, b), legende, fam (pour la leçon) }. Renvoie [a, b], ou null si on renonce. */
  ouvre(o) {
    return new Promise(res => {
      let a = o.a || 0, b = o.b || 0, fini = 0, rang = o.fa ? 1 : 0; const pas = o.pas || 1, w = el('div', 'win viseur9', '', document.body), tout = o.tout !== undefined ? o.tout : facile();
      w.innerHTML = `<header><b>${o.titre}</b><output></output></header><p class="cons">${o.texte || ''}</p><div class="plan"></div>${o.legende ? `<p class="leg">${o.legende}</p>` : ''}<div class="regl"></div><p class="mot" aria-live="polite"></p><div class="acts"></div>`; const plan = w.querySelector('.plan'), eq = w.querySelector('output'), mot = w.querySelector('.mot');
      const fin = v => { UI.pop(H); w.remove(); res(v); }, bouton = (t, f, c, p) => { const q = el('button', c || '', t, p); q.type = 'button'; q.tabIndex = -1; q.onclick = f; return q; };
      const L = [['Pente', 'a', o.fa], ['Départ', 'b', o.fb]].map(([n, k, f], i) => { const d = el('div', 'bloc' + (f ? ' fixe' : ''), `<span>${n} <i>${k}</i></span>`, w.querySelector('.regl')), m = bouton('−', () => change(i, -1), '', d), v = el('b', '', '', d), p = bouton('+', () => change(i, 1), '', d); m.setAttribute('aria-label', n + ' moins'); p.setAttribute('aria-label', n + ' plus'); if (f) { m.disabled = p.disabled = true; } return [d, v]; });
      const peint = () => { plan.innerHTML = this.dessin(o, a, b, tout); eq.textContent = 'y = ' + expr9(a, b); L[0][1].textContent = signe9(a); L[1][1].textContent = signe9(b); L.forEach(([d], i) => d.classList.toggle('sel', i === rang)); };
      const change = (i, s) => { if (fini || (i ? o.fb : o.fa)) return Son.joue('non'); rang = i; if (i) b = clamp(b + s, o.bmin ?? 0, o.bmax ?? 9); else a = clamp(r3(a + s * pas), o.amin ?? -3, o.amax ?? 3); mot.textContent = ''; Son.joue('curseur'); peint(); };
      const tire = async () => { if (fini) return; const r = o.refus && o.refus(a, b); if (r) { Son.joue('non'); mot.innerHTML = r; if (o.montreRefus) { plan.innerHTML = this.dessin(o, a, b, true, 'non'); } return; } fini = 1; Son.joue('ok'); plan.innerHTML = this.dessin(o, a, b, true); w.classList.add('tire'); await wait(o.pause || .9); fin([a, b]); };
      const A = w.querySelector('.acts'); bouton(o.bouton || 'Tirer', tire, 'val', A); if (o.retour) bouton(o.retour, () => !fini && fin(null), '', A); if (o.aide) bouton('Aide', () => { mot.innerHTML = o.aide; Son.joue('ok'); }, '', A); bouton('Leçon', () => !fini && Aide.cours(o.fam || 'tirDroite'), '', A);
      const H = { key(k) { if (k === 'left' || k === 'right') change(rang, k === 'left' ? -1 : 1); else if (k === 'up' || k === 'down') { if (!o.fa && !o.fb) { rang = 1 - rang; Son.joue('curseur'); peint(); } } else if (k === 'ok') tire(); else if ((k === 'back' || k === 'menu') && o.retour && !fini) fin(null); }, raw(e) { const k = e.key; if (k === '+' || k === '-') { change(rang, k === '+' ? 1 : -1); return true; } return false; } };
      UI.push(H); peint();
    });
  }
};

/* ----- Le quadrillage d'un combat ----- */
/* Une droite cachée passe par le plus de cibles possible. n : le niveau, k : le nombre d'ennemis */
function tirage9(n, k) {
  const C = { x0: 0, x1: 7, y0: 0, y1: 8 }, half = n > 2 && Math.random() < .5; for (let e = 0; e < 400; e++) {
    const lin = n === 1 && Math.random() < .5, a = half ? pick([.5, -.5, 1.5, -1.5]) : pick(n === 1 ? [1, 2] : [1, 2, -1, -2, 1, -1]), b = lin ? 0 : ri(0, 8), X = [1, 2, 3, 4, 5, 6].filter(x => { const y = a * x + b; return y >= (lin ? 1 : 0) && y <= 8 && y % 1 === 0; }); const veut = k > 2 && Math.random() < (n > 2 ? .35 : .5) ? 3 : Math.min(k, 2), et = k < 2 || Math.random() < .3, m = veut + (et ? 1 : 0); if (X.length < m) continue;
    const S = trie(melange(X.slice()).slice(0, m)).map(x => ({ x, y: a * x + b })), T = melange(S.slice()); if (S.length > 1 && S[S.length - 1].x - S[0].x < 2) continue; const P = T.slice(0, veut); let g = 0; while (P.length < k && g++ < 80) { const p = { x: ri(1, 6), y: ri(0, 8) }; if (Math.abs(a * p.x + b - p.y) > .4 && ![...P, ...T].some(q => q.x === p.x && Math.abs(q.y - p.y) < 2)) P.push(p); } if (P.length < k) continue;
    const mel = melange(P.map((p, i) => i)), L = mel.map((i, j) => Object.assign({ n: j + 1 }, P[i])); if (et) L.push(Object.assign({ t: 'etoile' }, T[veut])); const murs = []; if (n > 3 || n > 2 && Math.random() < .4) { const xs = [1, 2, 3, 4, 5, 6].filter(x => !L.some(p => p.x === x)); if (xs.length) { const x = pick(xs), y = a * x + b; if (y > 2.2) murs.push([x, 0, Math.max(1, Math.floor(y - 1))]); else murs.push([x, Math.ceil(y + 1), 8]); } }
    const f = n === 1 ? lin ? 'b' : pick(['a', 'b']) : n === 2 ? pick(['a', 'b', '']) : '', best = maxi9(L); if (best > m) continue; return { a, b, C, L, murs, f, m, pas: half ? .5 : 1 };
  } return { a: 1, b: 1, C, L: Array.from({ length: k }, (_, i) => ({ n: i + 1, x: i * 2 + 1, y: i * 2 + 2 })).concat(k < 2 ? [{ t: 'etoile', x: 4, y: 5 }] : []), murs: [], f: '', m: Math.max(2, k), pas: 1 };
}
/* Le plus grand nombre de cibles alignées avec un réglage permis */
function maxi9(L) { let M = 0; for (let a = -3; a <= 3; a += .5) for (let b = 0; b <= 8; b++) M = Math.max(M, L.filter(p => Math.abs(a * p.x + b - p.y) < 1e-6).length); return M; }

/* Le rayon : une barre de lumière qui traverse les cibles l'une après l'autre */
Battle.rayonTir = async function (u, T, p, o = {}) {
  const P0 = u.model.root.position, dep = new V3(P0.x - .5, 1.5, P0.z), L = [...T].sort((a, b) => b.model.root.position.x - a.model.root.position.x), g = mesh([part(cyl(.1, .1, 1, 12), '#fff6c0')], { mat: new THREE.MeshBasicMaterial({ color: '#fff2a0' }), outline: false }), h = mesh([part(cyl(.26, .26, 1, 14), '#ff8a5a')], { mat: new THREE.MeshBasicMaterial({ color: '#ff8a5a', transparent: true, opacity: .4, depthWrite: false }), outline: false }), fx = this.scene.fx, Y = new V3(0, 1, 0); this.scene.add(g); this.scene.add(h); let a = dep; Son.joue('foudre');
  const pose = (A, B) => { const v = B.clone().sub(A), l = v.length() || .01; for (const m of [g, h]) { m.position.copy(A).addScaledVector(v, .5); m.quaternion.setFromUnitVectors(Y, v.normalize()); m.scale.set(1, l, 1); v.multiplyScalar(l); } };
  for (const t of L) { const b = t.model.root.position.clone(); b.y = (t.model.h || 2) * .5; await tween(.2, k => pose(a, a.clone().lerp(b, k))); this.shake = .5; Son.joue('coup'); fx.burst(b, { n: 30, color: ['#ffe066', '#fff', '#ff8a5a'], shape: 1, s: .5, speed: 6, up: 2 }); if (t.barr) { await this.oteBarr(t); this.pop(t, 'Barrière brisée !', 'tag'); } const e = this.calc(u, t, { p, phys: u.atk >= u.mag }); e.big = T.length > 1; this.hurt(t, e); await wait(.24); a = b; }
  await tween(.25, k => { g.scale.x = g.scale.z = 1 - k; h.scale.x = h.scale.z = 1 + k; h.material.opacity = .4 * (1 - k); }); this.scene.remove(g); this.scene.remove(h); libere(g); libere(h); if (o.mot) this.msg(o.mot);
};
/* Une barrière rayée se dresse devant un ennemi */
Battle.poseBarr = async function (u) { if (u.barr || u.hp <= 0) return; const g = mesh([...Array.from({ length: 7 }, (_, i) => part(rbox(.42, .34, .16, .03), i % 2 ? '#ffffff' : '#e0394a', { p: [(i - 3) * .42, 1, 0] })), ...[-1, 1].flatMap(s => [part(cyl(.08, .1, 1.3, 12), ARDOISE9, { p: [s * 1.3, .65, 0] }), part(sph(.14, 14, 10), '#ff4a5a', { p: [s * 1.3, 1.4, 0] })])]), P = u.model.root.position; g.position.set(P.x + 1.15, -1.6, P.z + .5); g.rotation.y = .8; this.scene.add(g); u.barr = g; Son.joue('boum'); await tween(.4, k => { g.position.y = -1.6 * (1 - k); }); this.pop(u, 'À l’abri', 'tag'); await wait(.4); };
Battle.oteBarr = async function (u, vite) { const g = u.barr; u.barr = null; if (!g) return; if (!vite) { this.scene.fx.burst(new V3(g.position.x, 1, g.position.z), { n: 26, color: ['#e0394a', '#fff'], shape: 1, s: .5, speed: 6, up: 3 }); Son.joue('boum'); } g.parent && g.parent.remove(g); libere(g); };
Battle.poseAmende = function (t) { if (t.hp <= 0) return; t.amende = 3; this.pop(t, 'Amende !', 'tag'); Son.joue('non'); };
Battle.oteAmendes = function () { let n = 0; for (const u of this.units) if (u.amende) { u.amende = 0; n++; this.pop(u, 'Amende déchirée', 'tag'); } return n; };

MECAS.tir = {
  cmd: () => '<span>Tir</span><em>viser</em>',
  async debut(B) { B.tirs = 0; B.units.forEach(u => { u.barr = null; u.vacc = 0; u.amende = 0; u.elan = 0; }); await wait(.2); await apprend('tir', TU9, TU9 + 2); },
  calc: (B, a, t) => t.barr && !B.enTir ? .4 : t.nu ? 1.25 : 1,
  fin(B) { B.units.forEach(u => B.oteBarr(u, 1)); document.querySelectorAll('.viseur9').forEach(d => d.remove()); },
  maj: () => 0,
  async action(B, u) {
    const E = B.alive(1); if (!E.length) return false; const n = Maths.niveau, D = tirage9(n, Math.min(E.length, 4)), S = facile() || !B.tirs++ && n < 3; $('bcmd').classList.remove('on'); u.model.pose = 'wind'; const ens = D.L.filter(p => !p.t), noms = ens.map((p, i) => `<b>${p.n}</b> ${E[i].name}`).join(' · ');
    B.quiz = true; $('battle').classList.add('quiz'); const r = await Viseur.ouvre({ titre: 'Le tir', texte: `Règle la droite pour toucher ${ens.length > 1 ? 'le plus d’ennemis possible' : 'l’ennemi et l’étoile'}.${D.f === 'a' ? ' La pente est bloquée.' : D.f === 'b' ? ' Le départ est bloqué.' : ''}`, legende: noms + (D.L.length > ens.length ? ' · <b>★</b> bonus' : ''), a: D.f === 'a' ? D.a : D.pas < 1 ? 0 : D.a > 0 ? D.a === 1 ? 2 : 1 : -1 === D.a ? 1 : -1, b: D.f === 'b' ? D.b : D.b > 3 ? 1 : 5, fa: D.f === 'a', fb: D.f === 'b', pas: D.pas, bmax: 8, cadre: D.C, P: D.L, murs: D.murs, tout: S, retour: 'Annuler', aide: `Choisis deux cibles. De l’une à l’autre, combien avances-tu ? De combien montes-tu ? <b>Pente = montée ÷ avancée.</b>` }); B.quiz = false; $('battle').classList.remove('quiz'); if (!r) { u.model.pose = u.rest(); $('bcmd').classList.add('on'); return false; }
    const [a, b] = r, mur = Viseur.bloque(a, b, D.murs), lim = mur < 0 ? 99 : D.murs[mur][0], H = D.L.filter(p => Viseur.passe(a, b, p) && p.x < lim), T = H.filter(p => !p.t).map(p => E[p.n - 1]).filter(t => t && t.hp > 0), et = H.some(p => p.t), ok = H.length >= Math.min(2, D.m); Maths.note('tirDroite', ok); await wait(.15);
    if (!T.length) { Son.joue('non'); B.msg(mur >= 0 ? 'Le rayon s’écrase sur une barrière.' : `Raté ! La bonne droite était y = ${expr9(D.a, D.b)}.`); await wait(1.9); B.msg(); if (u.hp > 0) u.model.pose = u.rest(); return true; }
    u.model.pose = 'cast'; B.enTir = 1; if (T.length > 1) B.msg(`${T.length} ennemis alignés !`); else if (et) B.msg('Avec l’étoile !'); await B.rayonTir(u, T, (T.length > 1 ? 1.55 + .2 * T.length : 1.6) * (et ? 1.45 : 1)); B.enTir = 0; B.oteAmendes(); await wait(.5); if (!ok && D.m > 1) { B.msg(`Touché. Mais avec y = ${expr9(D.a, D.b)}, tu en avais ${D.m} d’un coup.`); await wait(1.9); }
    if (T.length > 1) for (const t of T) if (t.hp > 0 && !(t.f.boss && t.vacc)) { t.ct = Math.max(0, t.ct - 40); } B.msg(); if (u.hp > 0) u.model.pose = u.rest(); return true;
  },
  /* Tour des ennemis. Renvoie vrai si l'action est faite. */
  async tour(B, u, al, t) {
    const k = u.f.sk, fini = () => { B.msg(); return true; }; if (u.nu) u.nu--; if (u.vacc) u.vacc--; if (u.sonne) { u.sonne = 0; B.msg(u.name + ' reprend ses esprits.'); await wait(1.1); u.model.pose = u.rest(); return fini(); }
    if (u.kind === 'tramfou') { if (u.file) { u.file = 0; B.msg('IL NE SAIT PAS TOURNER !'); await wait(.4); await B.melee(u, al, { p: 1.02 }); return fini(); } const m = u.n % 5; if (m === 2) { u.file = 1; u.model.pose = 'wind'; B.focus = u; Son.joue('swing'); B.msg('Le tramway recule. Il prend de l’élan…'); await wait(1.6); B.focus = null; return fini(); } if (m === 4) { B.msg('Des étincelles tombent du câble !'); await B.magic(u, al, { el: 'foudre', p: .78 }); return fini(); } await B.melee(u, [t], { p: 1.1 }); return true; }
    if (u.kind === 'toudroit') return B.tourToudroit(u, al, t);
    if (k === 'sifflet' && u.n % 3 === 1) { const L = B.alive(1).filter(q => !q.barr), q = L.find(q => q !== u) || L[0]; if (q) { u.model.pose = 'cast'; B.focus = u; B.msg('TRIIIT ! « Circulez derrière la barrière ! »'); await wait(1); await B.poseBarr(q); B.focus = null; return fini(); } }
    if (k === 'amende' && u.n % 2 === 1 && !t.amende) { u.model.pose = 'cast'; B.msg('Un ticket sort en crépitant.'); await B.melee(u, [t], { p: .62 }); B.poseAmende(t); await wait(.5); return fini(); } if (k === 'pique9' && Math.random() < .4) { B.msg('Il fond en ligne droite !'); await B.melee(u, melange(al.slice()).slice(0, 2), { p: .82 }); return fini(); } if (k === 'regle' && Math.random() < .4) { B.msg('« TRENTE CENTIMÈTRES ! »'); await B.melee(u, [t], { p: 1.4 }); return fini(); } if (k === 'flash') return false; await B.melee(u, [t], { p: 1 }); return fini();
  },
  async palier(B, u, n) {
    let rate = 0; u.sonne = 0; u.file = 0; await B.oteBarr(u, 1); if (u.kind === 'toudroit') return B.barrages(u, n);
    for (let i = 0; i < n;) {
      u.model.pose = 'cast'; B.shake = .4; Son.joue('lumiere'); B.focus = u; B.msg('Il fonce sur sa ligne. Où va-t-elle croiser la nôtre ?'); await wait(1.6); B.focus = null; B.msg(); let ok = await B.poseAngle(qPente9(3), 'La pente de sa ligne', { fait: 0, total: 2 }); if (ok) ok = await B.poseAngle(qCroise9(3), 'Le croisement', { fait: 1, total: 2 }); const h = B.alive(0).find(q => q.id === 'pip') || B.alive(0)[0];
      if (ok) { rate = 0; i++; B.enTir = 1; await B.rayonTir(h, [u], 1.25); B.enTir = 0; B.msg(i < n ? 'Un pare-chocs tombe. Il continue tout droit.' : 'Il freine enfin… Non. Il cale.'); u.sonne = u.hp > 1 ? 1 : 0; u.nu = 2; u.ct = 0; await wait(1.3); B.msg(); if (u.hp <= 0) return; } else { rate++; B.msg('Il passe avant nous. Tout droit.'); await B.melee(u, B.alive(0), { p: .6 }); B.msg(); if (!B.alive(0).length) return; if (rate > 2) { rate = 0; i++; } }
    } if (u.hp > 0) u.model.pose = u.rest();
  }
};
Battle.tourToudroit = async function (u, al, t) {
  const fini = () => { this.msg(); return true; }, m = u.n % 6; if (m === 1 && !u.barr) { u.model.pose = 'cast'; this.msg(u.encre ? '« Personne ne passe. PERSONNE. »' : '« Cette zone est fermée au public ! »'); await wait(.9); await this.poseBarr(u); return fini(); } if (m === 2) { this.msg(u.encre ? 'Des rails de feu traversent le sol !' : '« Rails de feu ! Alignement ! »'); await this.magic(u, al, { el: 'feu', p: u.encre ? .92 : .78 }); return fini(); }
  if (m === 4) { this.msg('« Amende pour tout le monde ! Vous respirez de travers ! »'); u.model.pose = 'cast'; await wait(.8); al.forEach(q => this.poseAmende(q)); await this.melee(u, [t], { p: .7 }); return fini(); } if (m === 5) { this.msg(u.encre ? 'Ses deux barrières s’abattent !' : '« Tout droit ! »'); await this.melee(u, melange(al.slice()).slice(0, 2), { p: .95 }); return fini(); } await this.melee(u, [t], { p: u.encre ? 1.25 : 1.08 }); return true;
};
/* Trois barrages, une ouverture dans chacun : une seule droite passe */
function barrage9(dure) {
  for (let e = 0; e < 600; e++) {
    const pas = dure && Math.random() < .6 ? .5 : 1, a = pas < 1 ? pick([.5, -.5, 1.5]) : pick([1, -1, 2, -2]), b = ri(0, 8), xs = pick([[1, 3, 5], [2, 3, 5], [1, 2, 4], [2, 4, 5]]), Y = xs.map(x => a * x + b); if (Y.some(y => y < 1 || y > 7)) continue; const X = 6, y = a * X + b; if (y < 0 || y > 8 || y % 1) continue; const murs = xs.flatMap((x, i) => [[x, 0, Y[i] - .6], [x, Y[i] + .6, 8]]).filter(([, p, q]) => q - p > .1); let n = 0; for (let A = -3; A <= 3; A += pas) for (let c = 0; c <= 8; c++) if (Math.abs(A * X + c - y) < 1e-6 && Viseur.bloque(A, c, murs) < 0) n++; if (n === 1) return { a, b, pas, murs, but: { x: X, y, n: '!' } };
  }
}
Battle.barrages = async function (u, n) {
  let rate = 0; for (let i = 0; i < n;) {
    u.model.pose = 'cast'; Son.joue('lumiere'); this.focus = u; this.msg(u.encre ? '« Trois barrages. Aucune issue. J’ai VÉRIFIÉ. »' : u.barrages ? '« Cette fois, je les ai alignés moi-même ! »' : '« Trois barrages. Rien ne passe. Rien ne dépasse. »'); u.barrages = 1; await wait(1.6); this.focus = null; this.msg(); let ok = u.encre ? await this.poseAngle(pick([() => qPoints9(4), () => qCroise9(4)])(), 'D’abord, le calcul', { fait: 0, total: 2 }) : true, r = null; const D = barrage9(u.encre && !facile());
    if (ok) { this.quiz = true; $('battle').classList.add('quiz'); r = await Viseur.ouvre({ titre: 'Les trois barrages', texte: '<b>Une seule droite</b> passe par les trois ouvertures et touche le préfet.', a: D.a > 0 ? -1 : 1, b: D.b > 4 ? 2 : 6, pas: D.pas, bmax: 8, cadre: { x0: 0, x1: 7, y0: 0, y1: 8 }, P: [D.but], murs: D.murs, tout: facile(), bouton: 'Tirer', aide: 'Regarde les hauteurs des ouvertures. De combien monte-t-on quand on avance de 1 ? Puis reviens jusqu’à x = 0.' }); this.quiz = false; $('battle').classList.remove('quiz'); ok = Viseur.bloque(r[0], r[1], D.murs) < 0 && Viseur.passe(r[0], r[1], D.but); Maths.note('tirDroite', ok); }
    const h = this.alive(0).find(q => q.id === 'pip') || this.alive(0)[0]; if (ok) { rate = 0; i++; this.enTir = 1; await this.rayonTir(h, [u], 1.2); this.enTir = 0; this.oteAmendes(); this.msg(u.encre ? 'Une de ses barrières se fend.' : pick(['« C’est passé ? Où ça ? OÙ ÇA ? »', '« Il y avait un trou ? Dans MON alignement ? »'])); u.sonne = u.hp > 1 ? 1 : 0; u.nu = 2; u.ct = 0; await wait(1.5); this.msg(); if (u.hp <= 0) return; }
    else { rate++; this.msg(r ? `La droite était y = ${expr9(D.a, D.b)}.` : '« Calcul irrégulier ! »'); await wait(1.4); await this.magic(u, this.alive(0), { el: 'feu', p: .55 }); this.msg(); if (!this.alive(0).length) return; if (rate > 2) { rate = 0; i++; } }
  } if (u.hp > 0) u.model.pose = u.rest();
};
/* Élan, la technique de Linéa ; les amendes, au début du tour ; le Carnet de pauses, après la victoire */
{ const av = Battle.heroTurn, ca = Battle.calc, vi = Battle.victory; Battle.heroTurn = async function (u) { if (u.amende) { u.amende--; const d = Math.max(1, Math.round(u.hpMax * .04)); u.hp = Math.max(1, u.hp - d); this.pop(u, '−' + d + ' (amende)', 'tag'); this.status(u); await wait(.35); } if (u.elan) { u.elan = Math.min(6, u.elan + 1); this.pop(u, `Élan : +${u.elan * 15} %`, 'tag'); } return av.call(this, u); };
  Battle.calc = function (a, t, o) { const r = ca.call(this, a, t, o); if (a.elan && !a.side) r.v = Math.round(r.v * (1 + .15 * a.elan)); return r; };
  Battle.victory = async function (...z) { for (const h of G.team) { const k = Object.values(h.eq || {}).reduce((s, g) => s + (GEAR[g] && GEAR[g].repos || 0), 0); if (k) h.mp = Math.min(stat(h, 'mp'), h.mp + Math.ceil(stat(h, 'mp') * k)); } return vi.apply(this, z); }; }
Battle.elan = async function (u) { u.elan = 1; u.model.pose = 'cast'; Son.joue('swing'); const P = u.model.root.position, fx = this.scene.fx; await tween(1, k => { for (let i = 0; i < 3; i++) fx.add({ x: P.x + 1.6 - 3.2 * k, y: .2 + 2.6 * k + rand(-.1, .1), z: P.z + .5, s: rand(.3, .6), life: .6, shape: 1, c: new THREE.Color(pick(['#ffe066', '#ff8a5a', '#fff'])) }); }); this.msg('Pip prend de l’élan : +15 % à chaque tour.'); await wait(1.2); this.msg(); u.model.pose = u.rest(); };
/* Linéa traverse le combat en tramway */
Battle.tramLinea = async function () { const g = tram9(1), fx = this.scene.fx; g.position.set(13, 0, -.4); g.rotation.y = -H1; this.scene.add(g); Son.joue('swing'); let n = 0; await tween(1.5, k => { g.position.x = lerp(13, -15, k); g.position.y = Math.abs(Math.sin(k * 30)) * .07; fx.add({ x: g.position.x + 2, y: .3, z: rand(-1.2, .6), vx: 2, vy: 1, s: rand(.4, .8), life: .5, c: new THREE.Color(pick(['#ffe066', '#9ae8ff', '#fff'])) }); if (k > .5 && !n) { n = 1; Son.joue('boum'); this.shake = 1; } }); this.scene.remove(g); libere(g); };
