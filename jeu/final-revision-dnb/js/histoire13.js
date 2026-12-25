'use strict';
/* ---------- L'Abîme d'Euclide : l'histoire et le déroulé d'un palier ----------
   On arrive sur l'île, le jeu commence (paliers13.js). Le jeu gagné, l'encre remonte : on combat l'ombre, ou on l'apaise avec des questions.
   Puis la grille descend et la partie est sauvegardée. Quatre fois, on s'approche un peu de celle qui tient la plume. */
const pas13 = () => G.m13 || 0, ici13 = () => { const p = player.root.position; return Abime.ile(p.x, p.z - dz13); }, REPRISE13 = I => I.i === 5 ? [9.6, 4.6] : I.i ? [-8.8, -5.8] : [0, 6], CRI13 = I => I.i === 5 ? [10.6, 7] : [-10.4, -8];
const trappeXZ = () => [byId('trappe12').x, -2];
const Descente13 = {
  vus: {}, S: null, si: -1, plume: 6,
  ferme() { const J = Abime.jeu; if (!J) return; Abime.jeu = null; if (G.focus && G.focus.jeu) G.focus = null; if (J.def.fin) J.def.fin(J); J.range(); },
  /* L'ombre qui attend sur l'île, tant qu'elle n'est ni vaincue ni apaisée */
  cache() { if (!this.S) return; this.S.forEach(m => { scene.remove(m.root); libere(m.root); }); this.S = null; this.si = -1; },
  montre(i) { if (this.S && this.si === i) return; this.cache(); const I = ILES13[i], L = I.o || ['copienoire', 'chronofou']; this.si = i; this.S = L.map((k, j) => { const m = I.o ? Ombres.modele(k) : makeAny(k); m.root.position.set(I.x + (j - (L.length - 1) / 2) * 3.4, I.y, I.z + dz13 - 1.6); m.root.scale.multiplyScalar(I.o ? .8 : 1.2); scene.add(m.root); return m; }); },
  maj(dt, p, z) {
    if (z !== 'abime') { this.ferme(); this.cache(); return; } const m = pas13(), I = ici13(), i = I ? I.i : -1, J = Abime.jeu, vit = G.mode === 'map';
    if (J && J.g.parent) { J.maj(dt); if (!G.busy && !J.fini) G.focus = { x: J.I.x + (p.x - J.I.x) * (innerWidth < innerHeight ? .92 : .6), z: J.I.z + dz13 - 1.6 + (p.z - dz13 - J.I.z) * .55, zoom: innerWidth < innerHeight ? 1.3 : 1.36, jeu: 1 }; if (i !== J.i && !G.busy && !J.fini) this.ferme(); } if (this.S) this.S.forEach(o => o.update(dt)); if (G.donjon.Ae && m > 0 && m < 17) { if (Math.abs(p.z - dz13 - ILES13[m].z) < 40) this.montre(m); } else if (!G.busy) this.cache();
    const v = byId('val13'); v.x = p.x; v.z = p.z; if (!vit || G.busy) return; if (I && i === m && i < 17 && i > 0 && !Abime.jeu && !G.donjon.Ae && Math.abs(p.x - I.x) < HX13 - 1.6 && Math.abs(p.z - dz13 - I.z) < HZ13 - 1.4) return event(() => this.commence(i));
    if (m < NFIN13 && (this.plume -= dt) < 0) { this.plume = rand(9, 16); Son.joue('plume'); }
  },
  acteurs(J) { const k = J && J.def.prof; return equipeA(k ? { [k.replace('13', '')]: byId(k).model } : i15() ? { craie: byId('craie13').model } : {}); },
  async commence(i, rejoue) {
    const I = ILES13[i], D = JEUX13[i], A = this.acteurs({ def: D }); this.ferme(); player.speed = 0; if (!rejoue && !this.vus[i]) { G.focus = { x: I.x, z: I.z + dz13 - 1, zoom: 1.02 }; toast(`<b>Palier ${i}</b><br>${I.nom}`, 2.6); await wait(.7); if (typeof D.intro !== 'function') await talk(D.intro, A); else if (!(G.stats[FAM13[I.f][0]] || [0, 0])[1]) await D.intro(A); this.vus[i] = 1; G.focus = null; }
    if (I.derniere) { G.donjon.Ae = 1; return this.ombre(i); } const J = Abime.jeu = new Jeu13(i); J.rejoue = rejoue; D.debut(J); Son.joue('page');
  },
  async reussi(J) {
    const i = J.i, I = J.I; Son.joue('niveau'); await wait(.5); if (J.def.apres && !J.rejoue) await J.def.apres(this.acteurs(J)); this.ferme(); if (J.rejoue) { G.gold += 150; toast('Palier refait. Reçu : <b>150 écus</b>.'); return void save(); } if (I.repos) return this.termine(i); G.donjon.Ae = 1; save(); await this.ombre(i);
  },
  async ombre(i) {
    const I = ILES13[i], neuf = I.k === 'neuf', X = I.x, Z = I.z + dz13, A = equipeA(), n = neuf ? 3 : 4; G.focus = { x: X, z: Z - .6, zoom: .96, y: .8 }; const la = this.S && this.si === i; this.montre(i);
    if (!la) { Son.joue('sort'); const L = this.S; await tween(1.1, u => { L.forEach(m => { m.root.position.y = I.y - 4 * (1 - u); }); if (Math.random() < .6) fx.add({ x: X + rand(-2, 2), y: I.y + .2, z: Z - 1.6 + rand(-1, 1), vy: rand(1, 3), s: .5, life: .9, c: new THREE.Color(pick(['#1a1440', '#6a5aff'])) }); }, E.out); this.S.forEach(m => { m.root.position.y = I.y; }); }
    if (!this.vus['o' + i]) { this.vus['o' + i] = 1; await talk(neuf ? [[null, 'L’encre remonte entre les pierres. {Elle n’aime pas qu’on apprenne du nouveau.}']] : I.derniere ? [[null, 'Il lève la tête. Il n’a pas de visage. {Il y a des fils à ses poignets, à ses épaules, et dans son dos.}'], [null, I.mot], ['pip', '…Ce n’est pas lui. {Il est au village. Il goûte.}', 'normal'], ['mira', 'Alors on ne s’excuse pas.', 'confiant']] : [[null, `L’encre remonte, et prend une forme. {${I.on}.}`], [null, I.mot], ...(i === 1 ? [['fen', 'Il parle {à l’envers}.', 'surprise'], ['mira', 'Narcisse est au village. Il se coiffe. {Ça, c’est de l’encre.}', 'normal'], ['fen', 'Et il a un fil dans le dos.', 'normal']] : [])], A); }
    const c = await ask(neuf ? 'L’encre barre le chemin.' : `${I.on} barre le chemin.`, ['Combattre', `L’apaiser : ${n} questions`, 'Plus tard']); if (c === 2) { G.focus = null; return; }
    if (c === 0) { const r = neuf ? await this.combatNeuf() : await Ombres.combat(I.o, I.m, I.b, I.on, I.on); if (r !== 'win') return lost(); G.wins++; } else { let k = 0; while (k < n) if (await Maths.pose(neuf ? MONDE13.gen[pick(FAM13[I.f])](2) : I.m > 12 ? qMonde12(ri(1, 12), 3) : qMonde12(I.m, 2 + (k > 1)), { fait: k, total: n, titre: neuf ? 'Apaiser l’encre' : 'Apaiser l’ombre' }) === 'ok') { k++; Son.joue('juste'); } }
    const L = this.S; if (c === 0) { Son.musique(ambiance()); await iris(false); }
    if (I.derniere) await this.fils(L[0], X, Z, I.y, A); else if (L) { await talk(c ? [[null, neuf ? 'L’encre s’étale, et devient une flaque très calme.' : 'L’ombre s’arrête. Elle range sa chaise, qui n’existe pas. {Puis elle salue.}']] : [[null, 'Le fil casse. {L’encre retombe, et coule vers le bas.}']], A); await tween(.8, u => L.forEach(m => { m.root.position.y = I.y - 4 * u; })); } this.cache(); await this.termine(i);
  },
  async combatNeuf() { Maths.force = 13; try { return await fight(['copienoire', 'chronofou'], { biome: 'cahier12', music: 'boss', noflee: true }); } finally { Maths.force = 0; } },
  /* L'ombre de Navré : on croit que c'est la fin */
  async fils(m, X, Z, y, A) {
    m.pose = 'ko'; await wait(.8); await talk([['fen', 'C’est fini ?', 'normal']], A); Son.joue('plume'); m.pose = 'hurt'; await tween(1.6, u => { m.root.position.y = y + 2.4 * u; m.root.rotation.z = Math.sin(u * 14) * .12; }, E.io); await talk([[null, 'Les fils se tendent, tous ensemble. {Ils le relèvent.}'], ['mira', 'Il ne tient pas debout. {On le tient.}', 'surprise']], A); m.pose = 'ko'; await tween(.5, u => { m.root.position.y = y + 2.4 - 7 * u * u; }); Son.joue('boum'); G.quake = .5; await wait(.6);
    await talk([[null, 'Les fils se relâchent. De l’autre côté du pont, quelqu’un parle. {La voix est calme, et très polie.}'], [null, '« Il écrivait trop vite. Entrez. Il reste toujours une place. »']], A);
  },
  async termine(i) {
    const I = ILES13[i], g = 400 + i * 60, X = I.x, Z = I.z + dz13; G.m13 = i + 1; G.donjon.Ae = 0; G.gold += g; G.items.potion = (G.items.potion || 0) + 1; if (i % 3 === 0) G.items.ether = (G.items.ether || 0) + 1; soigneEquipe(); const E13 = Suite.cartes[13].portes[i]; G.focus = { x: X + (ILES13[i + 1].x - I.x) * .22, z: Z + (ILES13[i + 1].z - I.z) * .22, zoom: 1.05 }; await wait(.5); Son.joue('porte'); await tween(1.1, u => { E13.position.y = -4.4 * u; }); applyState(); const ok = save(); toast(`Palier ${i} terminé. <b>${ok ? 'Partie sauvegardée.' : 'Sauvegarde impossible dans ce navigateur.'}</b><br>Équipe soignée, ${g} écus`, 3.4); await wait(.6); if (APPAR13[i]) await APPAR13[i](X, Z, I.y); G.focus = null;
  }
};
const i15 = () => { const I = ici13(); return I && I.i === 15; };

/* ----- Les quatre apparitions ----- */
const objet13 = (L, x, y, z) => { const m = mesh(L); m.position.set(x, y, z); scene.add(m); return m; }, retire13 = (...L) => L.forEach(m => { scene.remove(m); libere(m, 1); });
const APPAR13 = {
  async 3(X, Z, y) { const f = objet13([part(tube([[0, 2.4, 0], [.4, .4, .2], [-.3, -2, .3], [.4, -8, .2], [0, -24, 0]], .06, () => 1, 40), '#0a0612'), part(tore(.24, .06, 16), '#0a0612', { p: [0, 2.6, 0] })], X + 5.5, y, Z + HZ13 + .3), l = glow('#6a4aff', 3, .4); f.add(l); G.focus = { x: X + 4, z: Z + 8.4, zoom: .9 }; await talk([[null, 'Le fil noir est resté. Il passe par-dessus le bord, et descend dans le gouffre.'], ['mira', 'Elle n’est pas tombée. {On l’a lâchée.}', 'normal'], [null, 'Tout en bas, une voix. Elle ne crie pas.'], [null, '« Pas encore. Recommence. »'], ['pip', '…C’est à nous qu’elle parle ?', 'surprise']], equipeA()); await tween(.9, u => { f.position.y = y - 26 * u * u; }); retire13(f); },
  async 7(X, Z, y) {
    const t = canvasTex(1024, 512, (x, W, H) => { x.fillStyle = '#e8e0cc'; x.fillRect(0, 0, W, H); const R = seeded(77); x.font = 'italic 600 25px Georgia,serif'; for (let j = 0; j < 17; j++) for (let k = 0; k < 4; k++) { const a = k * 262 - 30 + (j % 2) * 40, b = 24 + j * 30; x.fillStyle = '#2a2450'; x.fillText('Donc le triangle est rectangle.', a - 60, b, 250); x.strokeStyle = 'rgba(10,6,30,.85)'; x.lineWidth = 3; x.beginPath(); x.moveTo(a - 62, b - 8 + R() * 6 - 3); x.lineTo(a + 188, b - 8 + R() * 6 - 3); x.stroke(); } }), g = objet13([part(rbox(13, 6.6, .5, .1), ['#3a3050', '#7a6aa0'], { p: [0, 3.3, 0] })], X, y - 7, Z - 7.6), p = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 6.2), new THREE.MeshBasicMaterial({ map: t })); p.position.set(0, 3.3, .28); g.add(p); G.focus = { x: X, z: Z - 4.6, zoom: .84, y: 1.6 }; Son.joue('porte'); await tween(1.6, u => { g.position.y = y - 7 + 7 * u; }, E.out);
    await talk([[null, 'Un mur sort de l’encre. {Une seule phrase, recopiée et rayée des milliers de fois.}'], ['fen', 'Elle était juste {dès la première fois}.', 'normal'], [null, '« Presque juste. »'], ['fen', 'Non. {Juste.}', 'confiant'], [null, 'La plume s’arrête. {Une seconde.} Puis elle recommence.']], equipeA()); Descente13.plume = .1; await tween(.9, u => { g.position.y = y - 8 * u; }); retire13(g);
  },
  async 11(X, Z, y) {
    const t = canvasTex(512, 380, (x, W, H) => { x.fillStyle = '#f4e8c8'; x.fillRect(0, 0, W, H); x.fillStyle = '#4a3420'; x.font = '700 22px Georgia,serif'; const N = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII']; N.forEach((n, i) => { const c = i < 7 ? 30 : 280, l = 44 + (i % 7) * 46; x.fillStyle = i === 12 ? '#c8203f' : '#4a3420'; x.fillText(n, c, l); x.fillStyle = '#6a5238'; if (i < 12) x.fillText('rendue', c + 90, l); }); x.fillStyle = '#c8b48a'; x.fillRect(W / 2 - 3, 0, 6, H); }), g = objet13([part(cyl(.5, .8, 1.2, 18), ['#4a3a6a', '#9a88c8'], { p: [0, .6, 0] }), part(rbox(3, .2, 2.2, .06), ['#5a2a20', '#a85a40'], { p: [0, 1.4, 0], r: [.5, 0, 0] })], X, y - 4, Z - 2), p = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2), new THREE.MeshBasicMaterial({ map: t })); p.position.set(0, 1.52, .06); p.rotation.x = .5 - H1; g.add(p); G.focus = { x: X, z: Z - 1.6, zoom: .5, y: .7 }; Son.joue('page'); await tween(1.2, u => { g.position.y = y - 4 + 4 * u; }, E.out);
    await talk([[null, 'Un vieux registre. Douze numéros, et douze fois le mot « {rendue} ». En face du XIII, rien.'], [null, 'Pip fouille dans sa poche. Il en sort le bouchon d’un flacon d’encre.'], ['pip', 'Treize. {C’est le même.}', 'surprise'], [null, '« Ne lisez pas ça. Ce n’est pas fini. »'], ['fen', 'J’arrache la page ? {Non. Je la recopie.} C’est plus poli.', 'normal']], equipeA()); await tween(.7, u => { g.position.y = y - 5 * u; }); retire13(g);
  },
  async 15() { const A = equipeA({ craie: byId('craie13').model }); await talk([[null, 'Fenouil montre la page du registre. Madame Craie met ses lunettes. Elle la lit longtemps.'], ['craie', 'Je t’ai dit qu’il n’y avait personne. {Je me suis trompée.}', 'sad'], ['pip', 'C’est qui ?', 'normal'], ['craie', 'Une élève. {Elle attend depuis très longtemps.}', 'sad'], ['craie', 'Ne lui faites pas peur. Et ne la laissez pas vous faire peur.', 'doux']], A); }
};

/* ----- Descendre, remonter ----- */
async function trappe13() {
  const b = byId('craie2'), A = equipeA({ craie: b.model }); Son.joue('page'); if (!pas13()) {
    await talk([[null, 'Une vieille trappe, avec un anneau. Dessous, il fait froid. {Quelque chose tourne une page.}'], ['pip', '…Il y a quelqu’un ?', 'surprise'], ['craie', 'Quelque chose, oui. {Pas quelqu’un.}', 'normal'], ['craie', 'On l’appelle l’Abîme d’Euclide. Tout en bas, il y a un livre. {Et dans le livre, un brevet entier.}', 'normal'], ['mira', 'On l’a déjà eu, le brevet.', 'normal'], ['craie', 'Oui. {Celui-là, c’est le premier.} Personne ne l’a jamais fini.', 'normal'], ['fen', 'Et c’est obligatoire ?', 'normal'], ['craie', 'Pas du tout. Vous pouvez aussi aller goûter. {La trappe ne bouge pas, et le goûter non plus.}', 'doux']], A);
    if (await ask('<b>L’Abîme d’Euclide</b><br>Seize paliers pour tout réviser, trois notions nouvelles, et un brevet complet au fond.<br>La partie est sauvegardée à chaque palier.', ['Descendre', 'Aller goûter d’abord']) !== 0) return talk([['craie', 'Bon goûter, mon grand.', 'doux']], A); await talk([['craie', 'Prends la lampe. {Et remonte quand tu veux.} Il y a un monte-charge à chaque étage.', 'doux']], A); G.m13 = 1; await warp('abime', ILES13[0].x, ILES13[0].z + 6 + dz13); applyState(); save(); G.focus = { x: ILES13[0].x, z: ILES13[0].z + dz13 - 3, zoom: 1.15 }; await wait(.6);
    return talk([[null, 'L’escalier s’arrête dans le vide. Des îles descendent dans le noir, attachées par des règles.'], ['fen', 'Le fond bouge. {Ce sont des chiffres.}', 'surprise'], [null, 'Quelque part en dessous, une plume gratte. {Elle ne s’arrête pas.}'], ['mira', 'Quelqu’un fait ses devoirs.', 'espiegle'], ['pip', 'On descend un étage à la fois.', 'normal']], equipeA());
  }
  if (await ask(fini13() ? 'La trappe est ouverte. Il ne fait plus froid.' : 'Descendre dans l’Abîme d’Euclide ?', ['Descendre', 'Rester en haut']) !== 0) return; const [x, z] = M13.reprise(); await warp('abime', x, z);
}
/* La galerie se construit quand on y entre : on ne sait qu'après où est la trappe */
async function remonte13() { await fondu(true); setZone('galerie', ...trappeXZ()); setZone('galerie', ...trappeXZ()); await wait(.12); await fondu(false); }
async function monte13b() {
  const m = Math.min(17, fini13() ? 17 : pas13()), w = $('panel'), L = ILES13.slice(0, m + 1); w.innerHTML = '<header><h2>Le monte-charge</h2></header><p class="desc">À quel étage ?</p>'; w.classList.add('on'); const i = await choose(el('div', 'list monte13', '', w), [{ html: '<b>Croustillac</b>' }, ...L.map(I => ({ html: `<small>${I.i ? I.i < 17 ? 'Palier ' + I.i : 'Le fond' : 'Départ'}</small>${I.nom}` })), { html: 'Rester ici' }], { cols: 2 }); w.classList.remove('on'); if (i < 0 || i > L.length) return; Son.joue('porte'); if (!i) return remonte13(); const I = L[i - 1], [x, z] = REPRISE13(I); await warp('abime', I.x + x, I.z + z + dz13);
}
async function stele13(i) {
  const I = ILES13[i], M = I.k === 'neuf' ? MONDE13 : LES_MATHS()[I.m - 1] || MONDE13, d = I.k === 'neuf' ? { premiers: 0, scratch: 3, vecteurs: 6 }[I.f] : 0, L = I.k === 'neuf' ? M.lecons.slice(d, d + 3) : M.lecons, refaire = pas13() > i && !I.repos && !I.derniere; for (; ;) { const c = await ask(`<b>${I.nom}</b><br>Que veux-tu revoir ?`, [...L.map(l => l[0]), ...(refaire ? ['Refaire ce palier'] : []), 'Fermer']); if (c >= 0 && c < L.length) await lecon(d + c, M); else if (refaire && c === L.length) return Descente13.commence(i, 1); else return; }
}
async function nouveauProf13(k, i) {
  const n = byId(k + '13'), A = equipeA({ [k]: n.model }), f = ILES13[i].f, d = { premiers: 0, scratch: 3, vecteurs: 6 }[f]; if (Abime.jeu && Abime.jeu.i === i) return talk([[k, { eloi: 'Un diviseur, et la dalle tombe. {C’est la règle. Je ne l’ai pas inventée.}', boris: 'Si ça ne marche pas, on recommence. Si ça ne marche pas, on recommence. {Pardon.}', vera: 'Compte les carreaux. {Le vent, lui, sait compter.}' }[k], 'normal']], A);
  await talk([[k, pick({ eloi: ['Je tamise. Il reste toujours des premiers. {Il en restera toujours.} C’est démontré.', 'Sept est venu me voir. {Il se sentait seul.} Je lui ai présenté onze.'], boris: ['Zut dort. {Il ronfle en boucle.}', 'J’ai demandé à Zut de ranger. Il a tout avancé de dix pas.'], vera: ['Le vent s’est levé. {Il est poli, aujourd’hui : il prévient.}', 'Je suis allée de A à C. {En passant par B. C’était plus joli.}'] }[k]), 'happy']], A); const c = await ask('', ['S’entraîner : 3 questions', 'Revoir les leçons', 'Au revoir']); if (c === 0) { await exercices(() => MONDE13.gen[pick(FAM13[f])](ri(1, 3)), 3, 'Entraînement'); G.gold += 60; toast('Bien joué. Reçu : <b>60 écus</b>.'); save(); } else if (c === 1) for (const q of [0, 1, 2]) await lecon(d + q, MONDE13);
}

/* ----- Les habitants et les objets ----- */
const Suite13P = []; /* les treize pupitres, ajoutés à la carte quand elle s'ouvre */
function addMonde13() {
  const { objet, cristal } = habite(M13), P = (id, k, i, x, z, o) => npc(id, k, ILES13[i].x + x, ILES13[i].z + z + dz13, Object.assign({ zone: 'abime' }, o)); byId('trappe12').talk = trappe13;
  npcs.push({ id: 'val13', x: 0, z: 0, zone: 'abime', r: 2, h: 3, prompt: 'Valider', on: () => { const J = Abime.jeu; return !!(J && J.def.valide && !J.fini); }, talk: async () => { const J = Abime.jeu, [x, z] = J.ou(); await J.def.valide(J, x, z); } });
  ILES13.forEach((I, i) => { cristal(I.x + CRI13(I)[0], I.z + CRI13(I)[1]); objet(I.x + 10.3, I.z - 6.6, 1.7, 2.4, 'Monte-charge', monte13b); if (I.k === 'pal' && !I.repos && !I.derniere || I.k === 'neuf') objet(I.x - 10.2, I.z + 7.9, 1.8, 2.4, 'La stèle', () => stele13(i)); if (i && i < 17 && !I.repos) objet(I.x, I.z - .8, 3, 3.6, 'L’ombre', () => Descente13.ombre(i), { on: () => !!G.donjon.Ae && pas13() === i }); });
  P('eloi13', 'eloi', 5, 9.4, -2.8, { face: -.4, talk: () => nouveauProf13('eloi', 5) }); P('boris13', 'boris', 10, -3.6, -2.6, { face: .5, talk: () => nouveauProf13('boris', 10) }); P('vera13', 'vera', 14, -11.2, 2.8, { face: .7, talk: () => nouveauProf13('vera', 14) });
  PROFS13.forEach(([id, , x, z, a], k) => { P('p13' + id, id, 15, x, z, { face: a, talk: () => prof13(k) }); }); P('craie13', 'craie', 15, 0, -3.4, { face: 0, talk: () => { const b = byId('craie13'); return lines(b, [pas13() > 15 ? 'Descendez doucement. {Et si vous avez peur, vous remontez, et on en parle.}' : 'Chacun son tour. {Et on ne souffle pas.} Sauf sur le thé.'])(); } });
  objet(ILES13[17].x, ILES13[17].z + .2, 3, 3, 'Le Livre', () => livreTalk13(), { on: () => pas13() >= 17 });
  P('regine13', 'regine', 17, 0, .7, { face: 0, r: 0, talk: null, solid: 0, on: () => pas13() === 17 }); { const L = [[0, 1.4, Math.PI]]; for (const x of [4.4, 6.9, 9.4]) for (const z of [1.6, 5]) L.push([x, z, 0], [-x, z, 0]); for (const [x, z, a] of L) { const q = mesh(pupitre13()); q.position.set(ILES13[17].x + x, ILES13[17].y, ILES13[17].z + z + dz13); q.rotation.y = a; Suite13P.push(q); circ(q.position.x, q.position.z, .7, 'abime'); } }
  apres13();
}

const QUEST13 = [
  ['Le brevet est terminé', 'Balade libre. Dans la Salle des profs, chez Madame Craie, il y a une trappe'], ...ILES13.slice(1, 17).map(I => [`Palier ${I.i} : ${I.nom}`, I.k === 'neuf' ? 'Une notion toute nouvelle, avec son professeur' : I.repos ? 'Cinq professeurs, cinq questions, et du thé' : I.derniere ? 'Quelqu’un range des feuilles' : 'Un jeu, puis une ombre. Il y a un monte-charge à chaque étage']), ['Le brevet complet', 'Le Livre est tout au fond de l’Abîme. Trois sujets, notés sur 20'], ['Tout est fini', 'Balade libre, partout. Même en bas']
];
const M13 = {
  n: 13, id: 'abime', nom: 'L’Abîme d’Euclide', W: 124, D: 236, terre: { calcule() { }, haut: (x, z) => Abime.haut(x, z), libre: (x, z) => Abime.libre(x, z) }, quest: QUEST13,
  cible(m, z) { if (z !== 'abime' || m >= NFIN13 || Abime.jeu) return null; const I = ici13(), i = I ? I.i : m, V = i < m ? i + 1 : i > m ? i - 1 : i, C = ILES13[V]; return m === 17 && i === 17 ? [C.x, C.z + dz13 - .4, 4] : [C.x, C.z + dz13, 3.6]; },
  acces(z) { if (z === 'galerie') return [trappeXZ()[0], -3.4, 2]; return QUAND13[z] ? QUAND13[z]() : null; }, reprise() { const I = ILES13[clamp(pas13(), 0, 17)], [x, z] = REPRISE13(I); return [I.x + x, I.z + z + dz13]; },
  construit() { const T = buildAbime(); Suite13P.forEach(q => T.group.add(q)); return T; }, peuple: addMonde13, arrivee: async () => { }, biome: () => 'abime13', biomes: { abime13: 5 }, meca: 'rature', maths: MONDE13, notions: { premier13: [5, 0], diviseur13: [5, 0], decompo13: [5, 1], pgcd13: [5, 2], scratchLit13: [10, 3], scratchBoucle13: [10, 4], scratchFig13: [10, 4], scratchSi13: [10, 5], vecTrans13: [14, 6], vecPara13: [14, 7], vecSomme13: [14, 7], chasles13: [14, 7], vecK13: [14, 8] },
  rodeurs: [], reperes: [], echelle: 1.5, zoom: 1.12, musique: () => 'abime13',
  consigne() { const J = Abime.jeu, m = pas13(); return J && !J.fini ? J.aide() : G.donjon.Ae && m < 17 ? `<small>Palier ${m}</small>${ILES13[m].on || 'L’encre'} attend au milieu de l’île.` : ''; },
  ciel: { soleil: '#dfe0ff', hemi: '#c8c4ff', brume: '#12103a', pres: 30, loin: 95 }, maj: (dt, p, z) => Descente13.maj(dt, p, z), declenche() { }, roi: (a, b) => roiMonde12(a, b), chefs: [], secours: 'Le monte-charge vous a remontés près du cristal',
  etat() { byId('craie2').on = () => fini12() && !(pas13() === 15 || pas13() === 16); for (const [id] of PROFS13) byId('p13' + id).on = () => pas13() >= 15; byId('craie13').on = () => pas13() === 15 || pas13() === 16; if (!G.donjon.Ae) Descente13.cache(); }, raz() { Descente13.ferme(); Descente13.cache(); Descente13.vus = {}; },
  code: { gear: ['plume13g', 'diplome13'], donjon: ['Ae', 'br10', 'br16', 'brS1', 'brS2', 'brS3', 'bonus13', 'Av'], stats: Object.keys(MONDE13.familles) }
};
/* La flèche, de la place de Croustillac jusqu'à la trappe */
const QUAND13 = { ext: () => { const [x, z] = SALLES.profs.sortie(); return [x, z - .6, 3]; }, profs: () => [PROFS + 4.3, .8, 2.6] };
Object.assign(GEAR, { plume13g: { n: 'Plume blanche', slot: 'accessoire', who: TOUS, b: { atk: 26, mag: 26, spd: 5 }, principal: 'mag', monde: 12, d: 'Elle ne gratte plus. Elle écrit, et elle s’arrête.' }, diplome13: { n: 'Diplôme signé', slot: 'accessoire', who: TOUS, b: { def: 26, hp: 160 }, principal: 'def', monde: 12, d: 'Signé par une poule. Parfaitement valable.' } });
Suite.ajoute(M13);
