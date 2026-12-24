'use strict';
/* ---------- Les talents : un choix tous les dix niveaux ----------
   h.tal = [0, 1 ou 2] × 5. On change d'avis quand on veut, gratuitement.
   hp mp atk mag def spd : part en plus · crit : chance de coup critique · faible : dégâts sur un point faible · soin : soins donnés
   calcul : PM rendus à chaque bonne réponse · tenace : tient à 1 PV une fois par combat · repos : PV et PM rendus après une victoire */
const NIV_TAL = [10, 20, 30, 40, 50], TALENTS = {
  pip: [[['Œil vif', 'Deux fois plus de coups critiques.', { crit: .1 }], ['Peau dure', 'PV +12 %.', { hp: .12 }]],
    [['Bras d’acier', 'Force +10 %.', { atk: .1 }], ['Pied léger', 'Vitesse +12 %.', { spd: .12 }]],
    [['Ne jamais lâcher', 'Une fois par combat, Pip tient bon à 1 PV.', { tenace: 1 }], ['Calcul mental', 'Chaque bonne réponse lui rend 8 % de ses PM.', { calcul: .08 }]],
    [['Garde haute', 'Défense +15 %.', { def: .15 }], ['Coup d’éclat', 'Encore 15 % de coups critiques en plus.', { crit: .15 }]],
    [['Chevalier', 'Force et Défense +10 %.', { atk: .1, def: .1 }], ['Second souffle', 'Après une victoire, il récupère 25 % de ses PV et de ses PM.', { repos: .25 }]]],
  fen: [[['Mains douces', 'Ses soins rendent 20 % de PV en plus.', { soin: .2 }], ['Grand sac', 'PM +20 %.', { mp: .2 }]],
    [['Robe doublée', 'Défense +15 %.', { def: .15 }], ['Pas feutrés', 'Vitesse +12 %.', { spd: .12 }]],
    [['Calcul mental', 'Chaque bonne réponse lui rend 8 % de ses PM.', { calcul: .08 }], ['Vieux savoir', 'Magie +10 %.', { mag: .1 }]],
    [['Tisane', 'Après une victoire, il récupère 25 % de ses PV et de ses PM.', { repos: .25 }], ['Pas le moment', 'Une fois par combat, Fenouil tient bon à 1 PV.', { tenace: 1 }]],
    [['Grand guérisseur', 'Ses soins rendent encore 25 % de PV en plus, et PM +10 %.', { soin: .25, mp: .1 }], ['Vieux sage', 'Magie +12 % et Défense +10 %.', { mag: .12, def: .1 }]]],
  mira: [[['Petite flamme', 'Magie +8 %.', { mag: .08 }], ['Chapeau profond', 'PM +20 %.', { mp: .2 }]],
    [['Là où ça gratte', 'Les points faibles prennent encore plus de dégâts.', { faible: .3 }], ['Cape épaisse', 'PV +15 %.', { hp: .15 }]],
    [['Calcul mental', 'Chaque bonne réponse lui rend 8 % de ses PM.', { calcul: .08 }], ['Pressée', 'Vitesse +12 %.', { spd: .12 }]],
    [['Même pas mal', 'Une fois par combat, Mirabelle tient bon à 1 PV.', { tenace: 1 }], ['Pile au bon endroit', 'Les points faibles prennent encore plus de dégâts.', { faible: .4 }]],
    [['Archimage', 'Magie +15 %.', { mag: .15 }], ['Braises', 'Après une victoire, elle récupère 30 % de ses PV et de ses PM.', { repos: .3 }]]]
};
const talent = (h, k) => h && h.tal ? h.tal.reduce((a, c, i) => a + (c && h.lvl >= NIV_TAL[i] && TALENTS[h.id] ? TALENTS[h.id][i][c - 1][2][k] || 0 : 0), 0) : 0;
const talentsLibres = h => TALENTS[h.id] ? NIV_TAL.filter((n, i) => h.lvl >= n && !(h.tal && h.tal[i])).length : 0;
async function pageTalents(page, w, h) {
  let d = 0; h.tal = h.tal || [0, 0, 0, 0, 0]; for (; ;) {
    page(`Talents de ${heroName(h.id)}`, '<p class="desc">Un choix tous les dix niveaux. Tu peux changer d’avis quand tu veux.</p>'); const L = [];
    NIV_TAL.forEach((n, i) => TALENTS[h.id][i].forEach(([t, x], k) => L.push({ off: h.lvl < n, html: `<small>Niveau ${n}</small><span><b>${t}</b><small>${x}</small></span><em>${h.lvl < n ? '' : h.tal[i] === k + 1 ? 'Choisi' : ''}</em>` })));
    const l = el('div', 'list talents', '', w), c = choose(l, [...L, { html: 'Retour' }], { start: d }); NIV_TAL.forEach((n, i) => [0, 1].forEach(k => l.children[i * 2 + k].classList.toggle('pris', h.lvl >= n && h.tal[i] === k + 1)));
    const r = await c; if (r < 0 || r === L.length) return; d = r; const i = r >> 1; h.tal[i] = h.tal[i] === r % 2 + 1 ? 0 : r % 2 + 1; h.hp = Math.min(h.hp, stat(h, 'hp')); h.mp = Math.min(h.mp, stat(h, 'mp')); Son.joue(h.tal[i] ? 'niveau' : 'curseur');
  }
}

/* ---------- Le bestiaire : G.betes = { créature : nombre de victoires, _n : page du monde n récompensée } ---------- */
const BETES = [
  ['gelou', 'Il rebondit parce qu’il ne sait pas s’arrêter.', 'geloub', 'Goût fraise. Ne goûtez pas.', 'champi', 'Il ronchonne même quand il dort.', 'chovni', 'Personne n’a encore vu son petit pilote.', 'groin', 'Il garde des portes. Souvent les mauvaises.', 'gobe', 'Il avale un nombre et en recrache un autre.', 'reflet', 'Il cherche à qui il appartient.', 'sergent', 'Il a contrôlé 412 photos. Aucune n’était la bonne.', 'narcisse', 'Depuis qu’on lui a rendu un miroir normal, il se trouve très bien.'],
  ['chamois', 'Ses cornes tracent des cercles parfaits dans la neige.', 'equerrier', 'Il ne supporte pas les tapis de travers.', 'picpointe', 'Il plante des piquets, puis il oublie pourquoi.', 'groinalpin', 'Il a des moufles sous son armure.', 'hypo', 'Il a gardé son badge, en souvenir.', 'hypotenie', 'Elle s’est accoudée à un balcon, hier. Trois minutes.', 'dragon', 'Il souffle le froid et le chaud. Surtout le froid.'],
  ['lettrevole', 'Elle s’est échappée d’un mot. Le mot ne veut plus rien dire.', 'machoire', 'Tout ce qu’elle mord finit entre parenthèses.', 'geloue', 'Il tache. Beaucoup.', 'grimoire', 'Il se lit tout seul, à voix haute, la nuit.', 'crochet', 'Un cousin de la parenthèse, en plus raide.', 'majuscule', 'Elle veut toujours être la première.', 'groinposte', 'Il tamponne tout ce qui passe, même les mouches.', 'presse', 'Elle imprime désormais des histoires pour enfants.', 'barnabe', 'Il ouvre des parenthèses et, parfois, les referme.'],
  ['hibou', 'Il fait le guet, mais il est très myope.', 'gelouetoile', 'Tombé du ciel. Il attend qu’on le raccroche.', 'girouette', 'Elle change d’avis à chaque coup de vent.', 'escargot', 'Il trace un cercle par semaine.', 'tempete', 'Une girouette qui s’est vexée.', 'grandduc', 'Il a un titre de noblesse et il le rappelle.', 'groinpente', 'Il glisse un peu, mais avec dignité.', 'grue', 'Elle grogne quand on lui parle de vacances.', 'cosima', 'Elle ne rate plus jamais le coucher du soleil.'],
  ['etiquette', 'Une fois collée, impossible de la décoller.', 'camembert', 'Il se vexe quand on oublie une part.', 'solde', 'Moins 70 % sur tout, sauf sur les coups.', 'bleu', 'Plus fort que l’autre. L’odeur aussi.', 'histogrogne', 'Il range ses barres par ordre de mauvaise humeur.', 'histogrand', 'Il a une barre de plus que les autres, et il en parle.', 'geloudore', 'Il brille. Ce n’est pas de l’or.', 'groinvendeur', 'Satisfait ou grondé.', 'caissier', 'Il rend enfin la monnaie juste.', 'moyenne', 'Elle s’occupe de tout le monde à la fois.', 'mediane', 'Elle se met toujours au milieu sur les photos.'],
  ['crabecube', 'Il marche de côté, et il a six côtés.', 'medusecone', 'Pointue en haut, molle en bas.', 'boulet', 'Il roule jusqu’à ce qu’un mur l’arrête.', 'crabebronze', 'Il pèse le poids de trois crabes et d’une statue.', 'medusenoire', 'Au fond, elle croit que personne ne la voit.', 'gelouperle', 'Il a vécu dans une huître. Il en garde des manières.', 'groinmarin', 'Il a le mal de mer.', 'poulpe', 'Huit bras pour plier des boîtes.', 'pave', 'Il apprend à nager. Il coule encore, mais mieux.', 'kraken', 'Rond de partout. Aucun angle d’attaque.'],
  ['scorpionegal', 'Ses deux pinces portent toujours le même poids.', 'cactusx', 'On sait qu’il pique. On ne sait pas combien.', 'mirage', 'Il ressemble à Pip, en plus transpirant.', 'miragemira', 'Son chapeau ne fume pas. C’est comme ça qu’on le reconnaît.', 'scorpionor', 'Il vaut cher. Il le sait.', 'cactusnuit', 'Il fleurit à minuit et se plaint du bruit.', 'gelousable', 'Il crisse quand il rebondit.', 'groinsable', 'Il a du sable partout. Vraiment partout.', 'sphinx', 'Il pose des énigmes et attend toujours la réponse à la première.', 'mrx', 'Il s’est choisi un nom. Il hésite encore sur l’orthographe.', 'ver', 'Les deux têtes ne sont d’accord sur rien.'],
  ['depipe', 'Il tombe toujours sur 6. Bizarre.', 'peluche8', 'Un cadeau dans le ventre, et pas envie de le donner.', 'carteclown', 'Elle rit de ses propres blagues.', 'deor', 'Une chance sur mille d’en croiser un. Environ.', 'peluchenuit', 'Elle dort avec un humain en tissu.', 'cartejoker', 'Elle remplace qui elle veut.', 'geloufete', 'Il a mangé tous les confettis.', 'groinforain', 'Il a perdu à son propre stand.', 'croupier', 'Une tête distribue, l’autre triche.', 'felix', 'Il joue maintenant sans parier. Il perd avec plaisir.', 'roue8', 'Elle tourne enfin dans le bon sens.'],
  ['pigeon9', 'Il ne vole qu’en ligne droite. Les virages l’inquiètent.', 'horo9', 'Il réclame deux écus aux passants immobiles.', 'robot9', 'Il mesure tout, même les nuages.', 'pigeonor', 'Livré avant d’être parti.', 'horoluxe', 'Il accepte les compliments, pas la monnaie.', 'robotequerre', 'Il tourne toujours à 90 degrés.', 'geloubeton', 'Il rebondit une seule fois.', 'groinagent', 'Il siffle quand on respire trop fort.', 'tramfou', 'Il s’arrête maintenant à tous les arrêts.', 'toudroit', 'Il a fait un détour, exprès, pour voir un arbre.'],
  ['papillon', 'Une aile, un miroir, et le tour est joué.', 'cadre10', 'Il glisse dès qu’on regarde ailleurs.', 'toupie10', 'Elle tourne depuis 1874.', 'papillonnuit', 'Il se cogne aux lampes, des deux côtés à la fois.', 'cadreor', 'L’oncle de gauche n’a jamais souri.', 'toupiefer', 'Même chose, en plus lourd.', 'geloumarbre', 'Il pose très bien.', 'groin10', 'Il interdit de toucher, puis il touche.', 'armure10', 'Vide à l’intérieur. Elle dit que ça ne la gêne pas.', 'rosalie', 'Elle a peint une fleur ratée. Elle l’adore.'],
  ['taupezero', 'Elle creuse un trou, le rebouche et recommence.', 'chauvexpo', 'Elle double de volume quand on lui fait peur.', 'cristallin', 'Il tinte quand il est content.', 'taupefer', 'Elle a remplacé ses griffes par une perceuse.', 'chauvebraise', 'Elle dort la tête en bas, au-dessus du feu.', 'cristalnoir', 'L’encre l’a rendu triste.', 'geloulampe', 'Il éclaire, mais seulement derrière lui.', 'groin11', 'Il cherche la sortie depuis lundi.', 'golem11', 'Mille fois plus lourd qu’il n’en a l’air.', 'exponentia', 'Elle apprend à aimer les petites choses.', 'titan11', 'Il porte la montagne. Personne ne lui avait demandé.'],
  ['copie12', 'Elle attend qu’on écrive quelque chose. N’importe quoi.', 'copienoire', 'Raturée onze fois. La douzième était bonne.', 'chrono12', 'Il ne reste plus que… ah, trop tard.', 'chronofou', 'Il avance et recule en même temps.', 'gelou12', 'Dessiné dans une marge, un jour d’ennui.', 'equerrier12', 'Il n’est pas tout à fait droit. Chut.', 'grimoire12', 'Toutes ses pages parlent de la récréation.', 'hibou12', 'Un hibou, ou un pot de fleurs. On hésite.', 'histo12', 'La troisième barre dépasse de la feuille.', 'crabe12', 'Il manque une patte. L’heure a sonné.', 'scorpion12', 'Il a été effacé deux fois.', 'de12', 'Quelqu’un a dessiné sept points.', 'robot12', 'Ses boutons sont des taches.', 'toupie12', 'Elle tourne quand on tourne la feuille.', 'cristal12', 'Colorié en dépassant.', 'groin12', 'Il ramasse les copies avant la fin.', 'tampon12', 'Il ne sait dire que deux mots. Ce sont les mêmes.', 'courtisan', 'Il applaudit avant de savoir pourquoi.', 'gelimp', 'Empereur de tous les gélous. Il a une cape.', 'navre', 'Navré de vous avoir connus. Enfin, non.']
].map((L, i) => ({ n: i + 1, b: L.reduce((a, x, k) => (k % 2 ? a[a.length - 1].push(x) : a.push([x]), a), []) }));
const Betes = {
  get g() { if (!G.betes) { G.betes = {}; const m = this.finis(); BETES.forEach(p => p.n <= m && p.b.forEach(([k]) => { if (k !== 'dragon' && k !== 'kraken' && k !== 'ver' && k !== 'roue8' && k !== 'titan11' && k !== 'gelimp') G.betes[k] = 1; })); } return G.betes; },
  finis() { return Math.max(0, ...MONDES_BILAN.filter(o => o.vu() && o.fini()).map(o => o.n)); },
  vues(p) { return p.b.filter(([k]) => this.g[k]).length; }, prix: n => 60 + 60 * n,
  /* Après une victoire : on compte, et une page complète est récompensée */
  note(ids) {
    const g = this.g; for (const k of ids) g[k === 'navreD' ? 'navre' : k] = Math.min(99, (g[k] || 0) + 1);
    for (const p of BETES) if (!g['_' + p.n] && this.vues(p) === p.b.length) { g['_' + p.n] = 1; G.gold += this.prix(p.n); G.items.ether = (G.items.ether || 0) + 1; toast(`Bestiaire du monde ${p.n} complet ! Reçu : <b>${this.prix(p.n)} écus et un Éther</b>`, 4); }
  },
  async page(page, retour, w) {
    let d = 0; for (; ;) {
      const P = BETES.filter(p => this.vues(p) || p.n <= Math.max(1, this.finis() + 1)), tot = BETES.reduce((a, p) => a + this.vues(p), 0); page('Bestiaire', `<p class="desc"><b>${tot}</b> créature${tot > 1 ? 's' : ''} battue${tot > 1 ? 's' : ''}. Une page complète rapporte des écus et un Éther.</p>`);
      const c = await choose(el('div', 'list bilan', '', w), [...P.map(p => ({ html: `<div><h3>Monde ${p.n} : ${MONDES[p.n - 1].n}${this.g['_' + p.n] ? '<i class="etat f">Complet</i>' : ''}</h3><p><span>Battues</span>${bar(this.vues(p), p.b.length, 'hp')}<b>${this.vues(p)}/${p.b.length}</b></p></div>` })), { html: 'Retour' }], { start: d }); if (c < 0 || c === P.length) return; d = c; await this.monde(page, w, P[c]);
    }
  },
  async monde(page, w, p) {
    page(`Bestiaire, monde ${p.n}`); w.classList.add('large', 'porte'); const e = el('div', 'equip', '<div class="scene"></div><div class="fiche"></div>', w), l = el('div', 'list', '', w), M = { feu: 'le feu', glace: 'la glace', foudre: 'la foudre', lumiere: 'la lumière' };
    const f = n => { const q = p.b[n]; if (!q || !this.g[q[0]]) { Apercu.vide(); e.firstChild.replaceChildren(); e.lastChild.innerHTML = q ? '<p>Pas encore battue. Elle se cache quelque part dans ce monde.</p>' : ''; return; } const o = FOES[q[0]]; Apercu.bete(e.firstChild, q[0]); e.lastChild.innerHTML = `<h3>${o.n}</h3><p>${q[1]}</p><p>${o.weak ? `Craint <b>${M[o.weak] || o.weak}</b>. ` : ''}${o.drop ? `Laisse parfois : <b>${ITEMS[o.drop].n}</b>${o.mat ? ` ou <b>${MATERIAUX[o.mat]}</b>` : ''}. ` : ''}</p><p>Battue <b>${this.g[q[0]]}</b> fois.</p>`; };
    let d = 0; for (; ;) { l.replaceChildren(); const c = await choose(l, [...p.b.map(([k]) => ({ html: `<span>${this.g[k] ? FOES[k].n : '? ? ?'}</span><em>${FOES[k].boss ? 'boss' : ''}</em>` })), { html: 'Retour' }], { focus: f, start: d }); if (c < 0 || c === p.b.length) break; d = c; } Apercu.vide(); w.classList.remove('large', 'porte');
  }
};
Apercu.bete = function (boite, k) {
  if (!this.vue) this.montre(boite, G.team[0]); if (this.vue.parentNode !== boite) boite.replaceChildren(this.vue); if (this.cle === 'b' + k) return; this.vide(); this.cle = 'b' + k; const c = this.c = makeAny(k), b = new THREE.Box3().setFromObject(c.root), h = Math.max(b.max.y, (b.max.x - b.min.x) * 1.15, .5); c.root.scale.multiplyScalar(Math.min(1.5, 2.3 / h)); this.sc.add(c.root);
};
{
  const hurt = Battle.hurt, fin = Battle.victory;
  Battle.hurt = function (t, r) { if (!t.side && t.hp > 1 && t.hp <= r.v && !t.tenu && talent(t.h, 'tenace')) { t.tenu = 1; r.v = t.hp - 1; this.pop(t, 'Tient bon !', 'heal'); } return hurt.call(this, t, r); };
  Battle.victory = async function (ids, ...r) {
    const lv = G.team.map(h => h.lvl); await fin.call(this, ids, ...r); Betes.note(ids); const L = this.units.length ? this.units.filter(u => !u.side) : [];
    for (const h of G.team) { const p = talent(h, 'repos'), u = L.find(u => u.h === h) || h; if (p) { Aide.rend(u, p, p); if (u !== h) Aide.rend(h, p, p); } }
    const N = G.team.filter((h, i) => NIV_TAL.some(n => lv[i] < n && h.lvl >= n)); if (N.length) toast(`Nouveau <b>talent</b> à choisir pour ${N.map(h => heroName(h.id)).join(' et ')}. Ouvre Équipe, sur le téléphone.`, 4);
  };
}
