'use strict';
/* ---------- L'analyse, mécanique du Monde 5 ----------
   Le combat remplit un relevé avec les derniers coups donnés et reçus. La commande « Analyse » offre deux choix :
     Bouclier     moyenne, médiane ou étendue du relevé. Bonne réponse : les coups reçus sont réduits pendant plusieurs tours ennemis.
     Vrai chiffre une question de pourcentage. Bonne réponse : un ennemi « gonflé » retrouve sa vraie taille, perd son tour et encaisse plus fort.
   Un ennemi gonflé affiche de faux chiffres : il tape plus fort, et les coups lui font moitié moins mal. u.gonfle vaut 1, u.plaque est son étiquette.
   Le Caissier et les deux sœurs imposent en plus leurs propres calculs (Battle.calcule5). */
const TAILLE_REL = () => facile() ? 3 : dur() ? 6 : 5, TENUE = () => facile() ? 4 : 3, gonfles = L => L.filter(u => u.gonfle), SOEURS = ['moyenne', 'mediane'];

/* ----- Gonfler, dégonfler ----- */
Battle.enfle = async function (u, muet) {
  if (u.gonfle || u.hp <= 0) return; u.gonfle = 1; const r = u.model.root, k0 = u.taille0 = r.scale.x, p = u.plaque = new THREE.Group(), q = plaqueI(1.25, .5, 128), h = glow('#b06aff', 2.4, .5); ecritBloc(q, '+50 %'); q.position.z = .1; p.add(h, q); this.scene.add(p); if (!muet) { Son.joue('swing'); u.model.sq = 1; }
  await tween(.4, k => r.scale.setScalar(k0 * (1 + .2 * k)), E.back);
};
Battle.degonfle = function (u) { if (u.plaque) { u.plaque.parent && u.plaque.parent.remove(u.plaque); libere(u.plaque); u.plaque = null; } if (u.gonfle && u.model.root && u.hp > 0) u.model.root.scale.setScalar(u.taille0); u.gonfle = 0; };
/* Le vrai chiffre tombe : l'ennemi reprend sa taille et perd son tour */
Battle.creve = async function (u, t, p = 1.15) {
  const r = t.model.root, a = r.scale.x, b = t.taille0 || a, c = r.position.clone().setY(t.model.h * .6); Son.joue('glace'); this.shake = .5; this.scene.fx.burst(c, { n: 34, color: ['#b06aff', '#fff', '#ffd75e'], shape: 1, s: .5, speed: 5, up: 2 }); t.model.pose = 'hurt'; await tween(.35, k => r.scale.setScalar(lerp(a, b, k) * (1 + .12 * Math.sin(k * 18) * (1 - k)))); this.degonfle(t); this.pop(t, 'Vrai chiffre !', 'tag');
  t.sonne = 1; t.ct = 0; const e = this.calc(u, t, { p, phys: u.atk >= u.mag }); e.big = 1; this.hurt(t, e); if (t.hp > 0) wait(.4).then(() => { if (t.hp > 0) t.model.pose = t.rest(); }); await wait(.8);
};

/* ----- Le relevé ----- */
Battle.debutAnalyse = async function () {
  this.refaire = null; this.egide = 0; this.rel = []; const L = this.alive(1), boss = L.some(u => u.f.boss), n = boss ? 0 : Math.ceil(L.length / 2), v = Math.round(L[0].atk * .8); while (this.rel.length < 3) { const x = ri(Math.round(v * .6), Math.round(v * 1.5)); if (!this.rel.includes(x)) this.rel.push(x); } this.montreRel(); await Promise.all(melange(L).slice(0, n).map((u, i) => this.enfle(u, i))); await wait(.3);
  if (n) await apprend('analyse', 11, 14);
};
Battle.noteRel = function (v) { if (this.meca !== 'analyse' || !this.rel || v < 1) return; this.rel.push(v); while (this.rel.length > TAILLE_REL()) this.rel.shift(); this.montreRel(); };
Battle.montreRel = function () {
  let b = $('releve'); if (!b) { b = el('div', '', '', $('bbar')); b.id = 'releve'; } const on = this.meca === 'analyse' && this.rel; b.hidden = !on; if (!on) return; b.style.setProperty('--haut', $('bparty').offsetHeight + 'px'); b.innerHTML = `<small>Relevé des coups</small>${this.rel.length ? this.rel.map(v => `<b>${v}</b>`).join('') : '<i>vide</i>'}${this.egide > 0 ? `<em>Bouclier : ${this.egide} tour${this.egide > 1 ? 's' : ''}</em>` : ''}`;
};

/* ----- Les questions posées sur le relevé ----- */
function qReleve(fam, L) {
  const T = trie(L), n = L.length, m = n >> 1, somm = somme(L), tete = `Voici le relevé des derniers coups :<br>${liste5(L)}<br>`;
  if (fam === 'etendue') { const rep = T[n - 1] - T[0]; return { fam, q: `${tete}Quelle est l’<b>étendue</b> ? <small>C’est l’écart entre la plus grande valeur et la plus petite.</small>`, type: 'num', reste: '=', ans: [rep], conf: autres(rep, [[T[n - 1], 'C’est la plus grande valeur. Enlève-lui la plus petite.'], [Math.abs(L[n - 1] - L[0]), 'Tu as pris la première et la dernière. Il faut la plus grande et la plus petite.'], [n, 'C’est le nombre de valeurs.']]), dis: [rep + 2, rep + 5, Math.max(1, rep - 3)], indice: `La plus grande valeur est ${T[n - 1]}, la plus petite est ${T[0]}.`, sol: () => `${T[n - 1]} − ${T[0]} = ${bon5(rep)}.` }; }
  if (fam === 'mediane') { const rep = med(L), brut = n % 2 ? L[m] : r3((L[m - 1] + L[m]) / 2); return { fam, q: `${tete}Quelle est la <b>médiane</b> ?`, type: 'num', reste: '=', ans: [rep], conf: autres(rep, [[brut, 'Tu as pris le milieu sans ranger la liste. <b>On range d’abord.</b>'], [Math.round(somm / n), 'C’est la moyenne. La médiane, c’est la valeur du milieu.'], ...(n % 2 ? [] : [[T[m - 1], 'Il y a deux valeurs au milieu : on prend la moyenne des deux.'], [T[m], 'Il y a deux valeurs au milieu : on prend la moyenne des deux.']])]), dis: [...T.filter(v => v !== rep), rep + 1], indice: `Range les ${n} valeurs dans l’ordre croissant, puis cherche ${n % 2 ? 'celle du milieu' : 'les deux du milieu'}.`, sol: () => `On range : ${T.map((v, i) => (n % 2 ? i === m : i === m || i === m - 1) ? bon5(v) : v).join(' ; ')}.<br>La médiane est ${bon5(fr(rep))}.` }; }
  const x = somm / n, rep = Math.round(x), juste = Number.isInteger(x); return { fam: 'moyenne', q: `${tete}Calcule la <b>moyenne</b>${juste ? '' : ', <b>arrondie à l’unité</b>'}.`, type: 'num', reste: juste ? '=' : '≈', ans: [rep], ...(juste ? {} : { exact: x, unite: 'entier' }), conf: autres(rep, [[somm, `C’est la somme. Il reste à diviser par ${n}.`], [med(L), 'C’est la médiane, la valeur du milieu. Ici, on veut la somme divisée par le nombre de valeurs.']]), dis: [rep + 3, rep - 4, rep + 7], indice: `Additionne les ${n} valeurs, puis divise par ${n}.`, sol: () => `(${L.join(' + ')}) ÷ ${n} = ${somm} ÷ ${n} ${juste ? '=' : '≈'} ${bon5(rep)}.` };
}
const PCT5 = { 1: ['pourcent', 'pourcent', 'evolution'], 2: ['pourcent', 'evolution', 'evolution'], 3: ['evolution', 'coef', 'evolution'], 4: ['taux', 'depart', 'coef', 'evolution'] };
/* La moyenne attend d'avoir été expliquée par Sonia, et la médiane aussi */
const famRel = () => G.m5 < 5 && !fini5() ? 'etendue' : G.m5 < 7 ? 'moyenne' : pick(['moyenne', 'mediane', 'mediane', 'etendue']);

/* ----- La commande « Analyse ». Renvoie false si le joueur revient en arrière. ----- */
Battle.analyse = async function (u) {
  const sub = $('bsub'), assez = this.rel.length > 2, G5 = gonfles(this.alive(1)); sub.classList.add('on'); sub.innerHTML = ''; const list = el('div', 'list', '', sub), d = el('p', 'desc', '', sub), D = [assez ? 'Une question sur le relevé. Bonne réponse : les coups reçus font beaucoup moins mal pendant quelques tours.' : `Il faut au moins trois valeurs dans le relevé. Il y en a ${this.rel.length}.`, G5.length ? 'Une question de pourcentage. Bonne réponse : un ennemi gonflé retrouve sa vraie force et perd son tour.' : 'Aucun ennemi n’est gonflé pour l’instant.'];
  const i = await choose(list, [{ html: '<span>Bouclier</span><em>relevé</em>', off: !assez }, { html: '<span>Vrai chiffre</span><em>%</em>', off: !G5.length }], { start: G5.length || !assez ? 1 : 0, focus: n => d.textContent = D[n] }); sub.classList.remove('on'); if (i < 0) return false;
  if (i === 0) {
    $('bcmd').classList.remove('on'); u.model.pose = 'wind'; const f = this.refaire && ['moyenne', 'mediane', 'etendue'].includes(this.refaire) ? this.refaire : famRel(), ok = await this.poseAngle(qReleve(f, this.rel), 'Analyse le relevé !'); this.rel = []; this.refaire = ok ? null : f;
    if (ok) await this.leveEgide(u); else { this.msg('Le calcul est faux, le bouclier ne se lève pas.'); Son.joue('non'); await wait(1.2); } this.montreRel(); this.msg(); if (u.hp > 0) u.model.pose = u.rest(); return true;
  }
  const n = await this.target(G5); if (n < 0) return false; const t = G5[n]; $('bcmd').classList.remove('on'); u.model.pose = 'wind'; const L = (PCT5[Maths.niveau] || PCT5[4]).filter(estVue), f = L.includes(this.refaire) ? this.refaire : L.length ? pick(L) : '', ok = await this.poseAngle(f ? MONDE5.gen[f](Maths.niveau) : Maths.tire(Maths.niveau), 'Le vrai chiffre !'); this.refaire = ok ? null : f; this.focus = t;
  if (ok) { u.model.pose = 'swing'; const A = u.model.root.position, B = t.model.root.position; Son.joue('swing'); await tween(.3, k => { for (let j = 0; j < 3; j++) this.scene.fx.add({ x: lerp(A.x, B.x, k), y: 1.2 + Math.sin(k * 3.14) * .8, z: lerp(A.z, B.z, k), s: j ? .4 : .8, life: .3, shape: j % 2, c: new THREE.Color(pick(['#ffd75e', '#fff', '#7dffb0'])) }); }); await this.creve(u, t); }
  else { this.msg(t.name + ' garde ses faux chiffres.'); Son.joue('non'); await wait(1.2); } this.focus = null; this.msg(); if (u.hp > 0) u.model.pose = u.rest(); return true;
};
/* Un dôme de tableaux et de courbes autour de l'équipe */
Battle.leveEgide = async function (u) {
  this.egide = TENUE(); Son.joue('lumiere'); this.flash('#bfffe8', .4); this.alive(0).forEach(h => { h.mp = Math.min(h.mpMax, h.mp + 2); }); this.status(u); if (!this.bulle) { const m = this.bulle = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24), new THREE.MeshBasicMaterial({ color: '#5fe0c0', transparent: true, opacity: .2, depthWrite: false })), H = this.units.filter(q => !q.side), X = H.map(q => q.home.x), Z = H.map(q => q.home.z); m.position.set((Math.min(...X) + Math.max(...X)) / 2, .7, 0); m.r = [(Math.max(...X) - Math.min(...X)) / 2 + 1.5, 2.1, (Math.max(...Z) - Math.min(...Z)) / 2 + 1.5]; this.scene.add(m); }
  const m = this.bulle; await tween(.5, k => m.scale.set(m.r[0] * k + .01, m.r[1] * k + .01, m.r[2] * k + .01), E.back); this.msg(`Bouclier levé pour ${this.egide} tours !`); this.scene.fx.burst(m.position.clone().setY(1.6), { n: 34, color: ['#5fe0c0', '#fff', '#ffd75e'], shape: 1, s: .45, speed: 5 }); await wait(1);
};
Battle.finEgide = function () { this.egide = 0; const m = this.bulle; if (m) { this.bulle = null; m.parent && m.parent.remove(m); libere(m); } };
/* Après chaque tour ennemi, le bouclier s'use */
Battle.useEgide = function () { if (!(this.egide > 0)) return; this.egide--; if (!this.egide) { this.finEgide(); if (this.alive(1).length) this.msg('Le bouclier s’efface.'); wait(.7).then(() => this.msg()); } this.montreRel(); };
Battle.majAnalyse = function (dt) {
  for (const u of this.units) if (u.plaque && u.model.root) { const p = u.model.root.position; u.plaque.position.set(p.x, u.model.h * 1.2 + .45 + Math.sin(TIME.value * 3 + u.home.z) * .06, p.z + .3); u.plaque.quaternion.copy(this.cam.quaternion); u.plaque.visible = !this.win; if (!CALM && Math.random() < dt * 9) this.scene.fx.add({ x: p.x + rand(-.7, .7), y: rand(.2, u.model.h * 1.2), z: p.z + rand(-.4, .6), vy: .9, s: .22, life: .7, c: new THREE.Color(pick(['#b06aff', '#e0c0ff'])) }); }
  if (this.bulle) this.bulle.material.opacity = .15 + .05 * Math.sin(TIME.value * 4) + (this.egide === 1 ? .05 * Math.sin(TIME.value * 14) : 0);
};
Battle.finAnalyse = function () { this.units.forEach(u => this.degonfle(u)); this.finEgide(); this.rel = null; const b = $('releve'); if (b) b.hidden = true; };

/* ----- Tour des ennemis du Monde 5. Renvoie true si l'action est faite. ----- */
Battle.tourAnalyse = async function (u, al, t) {
  const k = u.f.sk, fini = () => { this.msg(); return true; }; if (u.sonne) { u.sonne = 0; this.msg(u.name + ' recompte ses chiffres.'); await wait(1.1); u.model.pose = u.rest(); return fini(); }
  const seule = SOEURS.includes(u.kind) && !this.units.some(q => q !== u && SOEURS.includes(q.kind) && q.hp > 0); if (seule && !u.rage) { u.rage = 1; u.atk = Math.round(u.atk * 1.2); u.mag = Math.round(u.mag * 1.2); u.model.pose = 'angry'; this.shake = .5; Son.joue('boum'); this.msg(u.kind === 'moyenne' ? '« Médiane ! Zéro. Zéro pour vous trois ! »' : '« Vous avez touché ma sœur. Je vous mets en dernier. »'); await wait(2); this.msg(); }
  const libre = !u.gonfle && !SOEURS.includes(u.kind) && (u.f.boss ? u.n % 4 === 2 : u.n % 3 === 0 && gonfles(this.alive(1)).length < Math.max(1, Math.floor(this.alive(1).length / 2))); if (libre) { this.msg(u.kind === 'caissier' ? 'CLING ! Le Caissier augmente ses chiffres !' : u.name + ' gonfle ses chiffres !'); await this.enfle(u); await wait(.8); return fini(); }
  if (u.kind === 'caissier') { const m = u.n % 4; if (m === 1) { this.msg('Le tiroir s’ouvre d’un coup !'); await this.melee(u, [t], { p: 1.35 }); return fini(); } if (m === 3) { this.msg('Une pluie de pièces !'); await this.magic(u, al, { el: 'foudre', p: .78 }); return fini(); } await this.melee(u, [t], { p: 1 }); return true; }
  if (u.kind === 'moyenne') {
    const m = u.n % 5, s = this.units.find(q => q.kind === 'mediane' && q.hp > 0);
    if (m === 4 && s && Math.abs(s.hp - u.hp) > u.hpMax * .12) { const v = Math.round((s.hp + u.hp) / 2); this.msg(`« On partage. » (${u.hp} + ${s.hp}) ÷ 2 = ${fr((s.hp + u.hp) / 2)}`); u.model.pose = 'cast'; Son.joue('soin'); await wait(1.4); for (const q of [u, s]) { const d = v - q.hp; q.hp = v; this.pop(q, (d > 0 ? '+' : '−') + Math.abs(d), d > 0 ? 'heal' : ''); } this.status(); await wait(1); u.model.pose = u.rest(); return fini(); }
    if (m === 1) { this.msg(u.encre ? '« Zéro. Pour tout le monde. »' : '« Tout le monde aura la même note. La mauvaise. »'); await this.magic(u, al, { el: 'ombre', p: .72 }); return fini(); } await this.melee(u, [t], { p: 1 }); return true;
  }
  if (u.kind === 'mediane') { const m = u.n % 4; if (m === 2) { const L = al.slice().sort((a, b) => a.hp - b.hp), q = L[L.length >> 1]; this.msg(u.encre ? '« Toi. Au milieu. Ne bouge plus. »' : '« Toujours celui du milieu. »'); await this.melee(u, [q], { p: 1.4 }); return fini(); } if (m === 0) { this.msg(u.encre ? '« En rang. Les derniers seront enfermés. »' : '« Rangez-vous. Du plus petit au plus grand. »'); await this.melee(u, melange(al).slice(0, 2), { p: .95 }); return fini(); } await this.melee(u, [t], { p: 1 }); return true; }
  if (k === 'parts' && Math.random() < .45) { this.msg('Le camembert lance ses parts !'); await this.magic(u, al, { el: 'feu', p: .62 }); return fini(); }
  if (k === 'monte' && u.n % 3 === 2 && (u.barres || 0) < 3) { u.barres = (u.barres || 0) + 1; u.atk = Math.round(u.atk * 1.12); u.model.sq = 1; Son.joue('ok'); this.msg(u.name + ' gagne une barre : son attaque monte de 12 %.'); this.pop(u, '+12 %', 'tag'); await wait(1.3); return fini(); }
  if (k === 'colle' && Math.random() < .4) { this.msg('Elle colle une étiquette « −6 PM » !'); await this.melee(u, [t], { p: .8 }); if (t.hp > 0) { const v = Math.min(t.mp, 6); t.mp -= v; if (v) this.pop(t, `−${v} PM`, 'mana'); this.status(); } return fini(); }
  if (k === 'cri' && Math.random() < .4) { this.msg('« PROMOTION ! » Il crie dans son mégaphone.'); await this.magic(u, al, { el: 'spores', p: .62 }); return fini(); }
  if (k === 'brade' && u.n % 3 === 1) { u.def = Math.round(u.def * .8); this.pop(u, 'Défense −20 %', 'tag'); this.msg('« Tout doit disparaître ! » Elle brade sa défense.'); await wait(1.4); return fini(); }
  return false;
};

/* ----- Paliers des boss. Le Caissier : le coefficient, puis le prix. Moyenne et Médiane : la moyenne ou la médiane d'une série. ----- */
Battle.calcule5 = async function (u, n) {
  const C = u.kind === 'caissier', M = u.kind === 'moyenne'; let rate = 0; u.sonne = 0;
  for (let i = 0; i < n;) {
    u.model.pose = 'cast'; this.shake = .4; Son.joue('lumiere'); this.focus = u; if (C) await this.enfle(u); this.msg(C ? 'CLING ! Le Caissier affiche un nouveau prix !' : M ? pick(['« Voici vos notes. Elles se valent toutes. »', '« Additionnez. Divisez. Et taisez-vous. »']) : pick(['« Rangez-moi tout ça. »', '« Le milieu. Rien que le milieu. »'])); await wait(1.3); this.focus = null; let ok;
    if (C) { const d = donneEvol(Math.min(facile() ? 1 : dur() ? 4 : 3, Maths.niveau)); this.msg('Trouve le coefficient, puis le prix.'); await wait(.9); this.msg(); ok = await this.poseAngle(qCoef(3, d), 'Quel coefficient ?', { fait: 0, total: 2 }); if (ok) ok = await this.poseAngle(qEvolution(3, d), 'Le vrai prix !', { fait: 1, total: 2 }); }
    else { this.msg(M ? 'Il faut calculer <b>la moyenne</b>.' : 'Il faut trouver <b>la médiane</b>.'); await wait(.9); this.msg(); ok = await this.poseAngle(MONDE5.gen[M ? 'moyenne' : 'mediane'](3), M ? 'La moyenne de Moyenne' : 'La médiane de Médiane', { fait: i, total: n }); }
    const H = this.alive(0), h = H.find(q => q.id === (C ? 'pip' : M ? 'mira' : 'fen')) || H[0];
    if (ok) { rate = 0; i++; h.model.pose = 'swing'; this.focus = u; if (C) await this.creve(h, u, .9); else { this.flash('#fff6d0', .4); u.sonne = 1; u.ct = 0; const r = this.calc(h, u, { p: 1, phys: h.atk >= h.mag }); r.big = 1; this.hurt(u, r); await wait(.7); } this.focus = null; h.model.pose = h.rest(); this.msg(i < n ? 'Juste ! Mais ce n’est pas fini…' : C ? 'Le tiroir se bloque !' : M ? '« C’est… exact. »' : '« C’était bien celui du milieu. »'); await wait(1.4); this.msg(); if (u.hp <= 0) return; }
    else { rate++; this.msg(C ? 'Le Caissier compte des frais de retard !' : M ? '« En dessous de la moyenne ! »' : '« À côté ! »'); await this.magic(u, this.alive(0), { el: 'ombre', p: .6 }); this.msg(); if (!this.alive(0).length) return; if (rate > 2) { rate = 0; i++; if (C) this.degonfle(u); } }
  }
  if (u.hp > 0) u.model.pose = u.rest();
};

/* ----- Techniques de Fenouil ----- */
const NOM_EL = { feu: 'le feu', glace: 'la glace', foudre: 'la foudre', lumiere: 'la lumière', ombre: 'l’ombre' };
Battle.diagnostic = async function (u, t) {
  u.model.pose = 'cast'; this.focus = t; Son.joue('lumiere'); const p = t.model.root.position, h = t.model.h, y = t.perche || 0; await tween(.9, k => { for (let i = 0; i < 3; i++) this.scene.fx.add({ x: p.x + rand(-.8, .8), y: y + h * 1.1 * Math.abs(Math.sin(k * 6.28)), z: p.z + .5, s: .3, life: .3, shape: i % 2, c: new THREE.Color(pick(['#7dffb0', '#fff', '#5fe0c0'])) }); }); t.marque = 3; if (t.gonfle) { this.degonfle(t); this.pop(t, 'Dégonflé !', 'tag'); } else this.pop(t, 'Repéré !', 'tag');
  const e = NOM_EL[t.f.weak]; this.msg(`${t.name} : ${t.hp} PV sur ${t.hpMax}${e ? `, craint <b>${e}</b>` : ''}. Il encaisse 30 % de plus.`); await wait(2.4); this.focus = null; u.model.pose = u.rest();
};
/* Invocation de Sonia : un diagramme en barres jaillit sous les ennemis */
Battle.barres = async function () {
  const L = [], fx = this.scene.fx; for (let i = 0; i < 6; i++) { const m = mesh([part(rbox(.8, 1, .8, .06), C_BARRES[i], { p: [0, .5, 0] })]); m.position.set(-6 + i * 1.02, 0, -.2 + (i % 2) * .5); m.scale.y = .01; this.scene.add(m); L.push(m); } const H = [1.2, 2.1, 1.6, 2.9, 2.4, 3.6]; Son.joue('boum');
  await tween(.9, k => L.forEach((m, i) => { m.scale.y = Math.max(.01, H[i] * E.out(clamp(k * 2.4 - i * .24, 0, 1))); if (Math.random() < .3) fx.add({ x: m.position.x + rand(-.4, .4), y: m.scale.y, z: m.position.z + .4, vy: 1.4, s: .35, life: .5, shape: 1, c: new THREE.Color(pick(['#fff', '#ffd75e'])) }); })); wait(.7).then(() => tween(.4, k => L.forEach((m, i) => { m.scale.y = Math.max(.01, H[i] * (1 - k)); }))).then(() => L.forEach(m => { m.parent && m.parent.remove(m); libere(m); }));
};
