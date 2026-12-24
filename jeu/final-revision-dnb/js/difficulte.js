'use strict';
/* ---------- Les trois niveaux de difficulté ----------
   Choisis au début de la partie (G.diff : 0 facile, 1 normal, 2 difficile), modifiables à tout moment dans les options du téléphone.
   Un nouveau monde n'a rien à prévoir : ses questions passent par reglesNiveau(), ses combats par DIFFICULTES.
   Ses générateurs peuvent lire dur() pour proposer des nombres décimaux.
   pv, coup : vie et force des ennemis · peine : pièges et ripostes · vit : vitesse des monstres · or : écus gagnés
   boss : gemmes en plus sur la barrière d'un boss · paliers : questions en cours de combat [part de vie restante, nombre] */
const DIFFICULTES = [
  { n: 'Facile', d: 'Des calculs simples. Après une erreur, tu as un indice et un deuxième essai. Les ennemis tapent moins fort et les pièges font peu de dégâts.', pv: .75, coup: .7, peine: .4, vit: .8, or: 1, boss: 0, paliers: [[.5, 1]] },
  { n: 'Normal', d: 'Des questions comme en classe, avec des combats équilibrés.', pv: 1, coup: 1, peine: 1, vit: 1, or: 1, boss: 0, paliers: [[.5, 2], [.25, 1]] },
  { n: 'Difficile', d: 'Plus de nombres décimaux et peu de choix multiples. Les ennemis sont plus solides, tapent plus fort et rapportent un peu plus d’écus.', pv: 1.3, coup: 1.25, peine: 1.6, vit: 1.15, or: 1.25, boss: 1, paliers: [[.6, 2], [.3, 2]] }
];
const niveauJeu = () => DIFFICULTES[G.diff] ? G.diff : 1, diff = () => DIFFICULTES[niveauJeu()], facile = () => niveauJeu() === 0, dur = () => niveauJeu() === 2;
/* Un nombre à virgule entre a et b, avec un chiffre après la virgule (jamais entier) */
const deci = (a, b) => { let v; do v = ri(a * 10, b * 10); while (v % 10 === 0); return v / 10; };
/* Le niveau demandé par le jeu devient plus simple ou plus exigeant, pour toutes les familles d'un monde */
function reglesNiveau(M) { for (const k in M.gen) { const g = M.gen[k]; M.gen[k] = (n, ...r) => g(facile() ? Math.max(1, n - 2) : dur() ? Math.min(n + 1, 4) : n, ...r); } }
[MONDE1, MONDE2, MONDE3, MONDE4, MONDE5].forEach(reglesNiveau);
const tauxQCM = t => facile() ? Math.max(t, .5) : dur() ? t * .3 : t;

/* Page de choix. debut : avant une nouvelle partie. Renvoie le niveau choisi, ou -1. */
async function choixDifficulte(page, w, debut) {
  page(debut ? 'Choisis ta difficulté' : 'Difficulté', debut ? '<p class="desc">Tu pourras changer quand tu veux pendant la partie : ouvre ton téléphone, puis Options.</p>' : '<p class="desc">Le changement compte dès la prochaine question et le prochain combat.</p>');
  const l = el('div', 'list niveaux', '', w), k = await choose(l, [...DIFFICULTES.map((q, i) => ({ html: `<span><b>${q.n}${!debut && i === niveauJeu() ? ' (en cours)' : ''}</b><small>${q.d}</small></span>` })), { html: '<span>Retour</span>' }], { start: debut ? 1 : niveauJeu() }); return k < 0 || k > 2 ? -1 : k;
}
