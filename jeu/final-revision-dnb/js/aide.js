'use strict';
/* ---------- L'aide qui s'adapte à l'élève ----------
   G.aide = { rate : erreurs de suite, serie : bonnes réponses de suite, fam : { famille : erreurs de suite dans cette famille }, lue : aide déjà proposée }
   Deux erreurs de suite dans une famille : question plus simple, puis deuxième essai avec l'indice, même en mode normal.
   Trois erreurs de suite : le jeu propose de relire la leçon. Rien n'est jamais imposé.
   Une série de bonnes réponses rend des PV et des PM à l'équipe, et les questions montent un peu. */
/* Les énigmes sans fenêtre de question : pour chaque lieu, la famille, ou [page, monde] */
const LECONS_ENIGME = {
  studio1: () => Donjon.q.fam, studio3: () => 'graAnt', fort2: () => 'ombre', fort3: () => 'recPyth', fort4: () => 'recThales', impr1: () => 'reduire', impr2: () => Impr.rouleau.fam, impr3: () => 'fact',
  tour1: () => 'angTrig', tour2: () => 'longTrig', tour3: () => [4, MONDE4], chambre1: () => 'mediane', chambre2: () => 'moyenne', chambre3: () => [4, MONDE5], iles: () => 'coord',
  temple2: () => Temple.rang > 1 ? 'eqMembres' : 'eqDeux', temple3: () => 'eqDeux', chap1: () => 'compareChance', pref2: () => 'penteF', pref3: () => 'deuxPoints', atelA: () => JUM10[Atl.phase()].fam, atelC: () => 'rotation',
  puits11: () => 'dix', gouttes11: () => 'dixNeg', noir11: () => 'dix', ressorts11: () => 'puissance', ombre11: () => 'ordre', horloge12: () => 'vitesse12'
};
for (const f of 'FRUDLB') LECONS_ENIGME['cube' + f] = () => 'patron';
const Aide = {
  get e() { return G.aide || (G.aide = { rate: 0, serie: 0, fam: {} }); },
  rates(fam) { return this.e.fam[fam] || 0; },
  soutien(fam) { return this.rates(fam) > 1 && !dur(); },
  /* Le niveau de la prochaine question, autour de celui que demande le lieu */
  niveau(n, fam) { if (dur()) return n; if (this.rates(fam) > 1) return Math.max(1, n - 1); return this.e.serie >= 8 && !facile() ? Math.min(3, n + 1) : n; },
  /* Après chaque réponse. Renvoie la phrase à ajouter sous la question. */
  note(fam, ok) {
    const e = this.e; if (!ok) { const s = e.serie; e.serie = 0; e.rate++; e.fam[fam] = this.rates(fam) + 1; return s > 4 ? `<small class="serie">Fin de ta série de ${s}. Tu en referas une autre.</small>` : ''; }
    e.serie++; e.rate = 0; e.lue = 0; const avant = this.rates(fam); delete e.fam[fam]; const p = e.serie % 10 === 0 ? .25 : e.serie % 5 === 0 ? .12 : 0;
    for (const [u, c] of this.calculs()) this.rend(u, 0, c);
    if (p) { this.equipe().forEach(u => this.rend(u, p, p)); return `<small class="serie">Série de ${e.serie} ! L’équipe récupère ${Math.round(p * 100)} % de ses PV et de ses PM.</small>`; }
    return avant > 1 ? '<small class="serie">Tu bloquais dessus, et tu viens d’y arriver.</small>' : '';
  },
  enCombat() { return G.mode === 'battle' && Battle.units.length; },
  equipe() { return this.enCombat() ? Battle.units.filter(u => !u.side && u.hp > 0) : G.team; },
  calculs() { return this.equipe().map(u => [u, talent(u.h || u, 'calcul')]).filter(q => q[1]); },
  rend(u, pv, pm) { const a = u.hpMax || stat(u, 'hp'), b = u.mpMax || stat(u, 'mp'); u.hp = Math.min(a, u.hp + Math.round(a * pv)); u.mp = Math.min(b, u.mp + Math.round(b * pm)); },
  badge() { return this.e.serie > 1 ? `<em class="chaine">Série ${this.e.serie}</em>` : ''; },
  /* La leçon de cette famille, par-dessus la question */
  async cours(fam) { const o = notionDe(fam); if (o) await this.devant(() => lecon(o.f[fam][1], o.M)); },
  async devant(f) { const w = $('panel'); w.style.zIndex = 8; try { await f(); } finally { w.style.zIndex = ''; } },
  /* Plusieurs notions dans la même question : on choisit la leçon, sans dire laquelle est la bonne */
  async coursParmi(F) {
    const L = [...new Set(F)].filter(notionDe); if (L.length < 2) return this.cours(L[0]);
    await this.devant(async () => { const w = $('panel'); w.innerHTML = '<header><h2>Quelle leçon ?</h2></header>'; w.classList.add('on'); const T = L.map(f => { const o = notionDe(f); return { html: o.M.lecons[o.f[f][1]][0] }; }), c = await choose(el('div', 'list', '', w), [...T, { html: 'Fermer' }]); w.classList.remove('on'); if (c >= 0 && c < L.length) { const o = notionDe(L[c]); await lecon(o.f[L[c]][1], o.M); } });
  },
  /* L'onglet « Leçon » des énigmes qui se jouent en marchant, à côté de la consigne */
  onglet(b, zone) {
    const f = zone === 'abime' ? Abime.jeu && !Abime.jeu.fini && Abime.jeu.i : LECONS_ENIGME[zone] && (b.querySelector('small') || zone === 'ombre11') && LECONS_ENIGME[zone](); if (!f) return;
    const o = el('button', 'onglet', 'Leçon', b); o.type = 'button'; o.tabIndex = -1; o.onclick = () => event(() => zone === 'abime' ? stele13(f) : typeof f === 'string' ? this.cours(f) : lecon(...f));
  },
  /* Trois erreurs de suite : on propose la leçon, une seule fois */
  async propose(fam) {
    const e = this.e; if (e.rate < 3 || e.lue || !notionDe(fam)) return; e.lue = 1; const w = $('panel'); w.className = 'win on'; w.innerHTML = '<header><h2>Une petite pause ?</h2></header><div class="feuille cours"><p>Cette notion résiste un peu. C’est normal, et ça ne fait perdre aucun point.</p><p>Relire la leçon aide souvent plus que de recommencer. Les prochaines questions seront aussi un peu plus simples.</p></div>';
    const c = await choose(el('div', 'list', '', w), [{ html: 'Relire la leçon' }, { html: 'Continuer sans relire' }]); w.classList.remove('on'); if (c === 0) await lecon(notionDe(fam).f[fam][1], notionDe(fam).M);
  }
};
{
  const tire = Maths.tire, pose = Maths.pose; let voulu = 0;
  /* Une famille ratée deux fois de suite revient un cran plus bas */
  Maths.tire = function (n, force) { const q = tire.call(this, n, force), m = Aide.niveau(n, q.fam); return m === n || voulu ? q : (voulu = 1, (() => { try { return tire.call(this, m, q.fam); } finally { voulu = 0; } })()); };
  Maths.pose = async function (q, o) { await Aide.propose(q.fam); return pose.call(this, q, o); };
}
