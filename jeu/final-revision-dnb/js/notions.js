'use strict';
/* ---------- Ne jamais interroger sur une notion que personne n'a expliquée ----------
   NOTIONS : pour chaque famille de questions, l'étape de l'histoire à partir de laquelle elle peut tomber en combat,
   puis la page de cours (MONDEn.lecons) à montrer si le joueur ne l'a encore jamais vue. */
const NOTIONS = [
  { M: MONDE1, etape: () => G.q, f: { imgCalc: [0, 0], graImg: [0, 2], tabImg: [0, 3], vocab: [3, 0], antCalc: [3, 1], graAnt: [3, 2], tabAnt: [3, 3], prop: [1, 4] } },
  { M: MONDE2, etape: () => G.m2, f: { carre: [1, 0], vocabPyth: [3, 1], hyp: [3, 1], cote: [3, 1], vocabThales: [5, 3], thales: [5, 3], ombre: [5, 3], semblables: [5, 6], recPyth: [7, 2], recThales: [8, 4], vitesse: [4, 7] } },
  { M: MONDE3, etape: () => G.m3, f: { signes: [3, 0], valeur: [3, 0], vocabLit: [1, 0], reduire: [3, 1], dev: [5, 2], moins: [5, 7], prog: [5, 6], dev2: [7, 3], fact: [8, 4], ident: [8, 5] } },
  { M: MONDE4, etape: () => G.m4, f: { vocabTrig: [1, 0], ecrTrig: [2, 1], choixTrig: [5, 2], longTrig: [5, 2], hauteur: [5, 2], angTrig: [7, 3], echelle: [6, 6] } },
  { M: MONDE5, etape: () => G.m5, f: { effectif: [1, 0], frequence: [1, 0], pourcent: [3, 1], moyenne: [5, 2], etendue: [7, 3], mediane: [7, 3], vocabStat: [7, 3], evolution: [8, 4], coef: [8, 4], taux: [8, 5], depart: [8, 5], journal: [6, 6] } }
];
const notionDe = fam => NOTIONS.find(o => fam in o.f), estVue = fam => { const o = notionDe(fam); return !o || (o.etape() || 0) >= o.f[fam][0]; }, clefCours = (M, i) => NOTIONS.findIndex(o => o.M === M) + 1 + '-' + i;

Object.assign(Maths, {
  /* Les familles déjà apprises pour ce niveau, avec leur poids. Rien encore ? Un niveau plus bas, puis on révise le monde d'avant. */
  familles(n) {
    for (let k = NOTIONS.findIndex(o => o.M === this.monde); k >= 0; k--) { const P = NOTIONS[k].M.poids; for (let i = Math.min(n, Object.keys(P).length); i > 0; i--) { const L = Object.entries(P[i]).filter(([f]) => estVue(f)); if (L.length) return L; } n = 9; }
    return [['imgCalc', 1]];
  },
  /* Tire une question ; les familles ratées reviennent plus souvent */
  tire(n, force) {
    const S = G.stats || {}; let fam = force && estVue(force) ? force : ''; if (!fam) { const w = this.familles(n).map(([k, v]) => { const [ok, t] = S[k] || [0, 0]; return [k, v * (1 + (t ? 2 * (1 - ok / t) : .4)) * (k === this.last ? .12 : 1)]; }); let r = Math.random() * w.reduce((a, b) => a + b[1], 0); fam = (w.find(b => (r -= b[1]) <= 0) || w[0])[0]; } this.last = fam;
    const M = notionDe(fam).M, q = M.gen[fam](n); return Math.random() < tauxQCM(M.qcm[n] || 0) && !q.multi ? enQCM(q) : q;
  },
  /* Première rencontre avec une notion : sa page de cours s'affiche avant la question */
  async presente(fam) { const o = notionDe(fam), i = o && o.f[fam][1]; if (!o || (G.stats[fam] || [0, 0])[1] || (G.cours || []).includes(clefCours(o.M, i))) return; await lecon(i, o.M); }
});
{ const affiche = Maths.pose; Maths.pose = async function (q, o) { await this.presente(q.fam); return affiche.call(this, q, o); }; }
