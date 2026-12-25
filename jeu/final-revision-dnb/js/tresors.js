'use strict';
/* ---------- Trésors : l'équipement qu'on ne trouve qu'en explorant ----------
   Armes, armures et accessoires des coffres, trophées des mini-boss, et la proposition d'équiper dès qu'on trouve quelque chose.
   Le contenu de chaque coffre reste dans CHESTS (data.js, fort.js, imprimerie.js, tour.js, chambre.js) ; rien d'ici n'est en vente. */
const veste = (tenue, p, f, m, cle = 'cuir') => ({ pip: { tenue, [cle]: p, sleeve: p }, fen: { tenue, [cle]: f, sleeve: f }, mira: { tenue, [cle]: m, sleeve: m } }), tricot = (a, b, c, d) => ({ pip: { tenue: 'tricot', laine: [a, d] }, fen: { tenue: 'tricot', laine: [b, d] }, mira: { tenue: 'tricot', laine: [c, d] } });
const redingote = (p, f, m) => { const l = (c, gilet, noeud) => ({ tenue: 'redingote', manteau: c, sleeve: c, gilet, noeud }); return { pip: l(p, '#fff0d0', '#e8384f'), fen: l(f, '#fff0d0', '#f0b020'), mira: l(m, '#fff0d0', '#ff8fb5') }; };
const TRESORS = {
  // Monde 1
  garde: { n: 'Épée de garde', slot: 'arme', who: ['pip'], b: { atk: 8 }, principal: 'atk', model: 'garde', d: 'Oubliée par un garde pendant sa sieste. Il ne l’a jamais réclamée.' },
  grelot: { n: 'Crosse à clochette', slot: 'arme', who: ['fen'], b: { mag: 6 }, principal: 'mag', model: 'grelot', d: 'Elle tinte à chaque soin. On sait toujours où est Fenouil.' },
  luciole: { n: 'Bâton à lucioles', slot: 'arme', who: ['mira'], b: { mag: 7 }, principal: 'mag', model: 'luciole', d: 'Trois lucioles y habitent. Elles sont d’accord pour prêter leur lumière.' },
  vesteplaine: { n: 'Veste des plaines', slot: 'armure', who: TOUS, b: { def: 5 }, principal: 'def', d: 'Légère, avec des poches assez grandes pour une brioche.', look: veste('aviateur', '#4f8a3a', '#c8803a', '#3f6ab0') },
  sifflet: { n: 'Sifflet de Groin-Groin', slot: 'accessoire', who: TOUS, b: { atk: 5 }, principal: 'atk', trophee: 1, d: 'Pris au surveillant-chef. Un coup de sifflet, et tout le monde se redresse.' },
  miroirpoche: { n: 'Redingote à miroirs', slot: 'armure', who: TOUS, b: { def: 5, mag: 2 }, principal: 'def', trophee: 1, d: 'Celle de Narcisse. Elle renvoie les coups, et quelques compliments.', look: redingote('#5a3a86', '#c8405a', '#3f6ab0') },
  // Monde 2
  marteauglace: { n: 'Marteau de glacier', slot: 'arme', who: ['pip'], b: { atk: 16, spd: -1 }, principal: 'atk', monde: 2, model: 'marteauglace', d: 'Trouvé tout en haut du fort. La tête est un vrai bloc de glace.' },
  cloche: { n: 'Crosse à cloche', slot: 'arme', who: ['fen'], b: { mag: 12, def: 1 }, principal: 'mag', monde: 2, model: 'cloche', d: 'Une cloche de vache des alpages. La vache est au courant.' },
  flambeau: { n: 'Flambeau des cimes', slot: 'arme', who: ['mira'], b: { mag: 14 }, principal: 'mag', monde: 2, model: 'flambeau', d: 'Sa flamme bleue ne s’éteint pas, même dans la neige.' },
  poncho: { n: 'Poncho des alpages', slot: 'armure', who: TOUS, b: { def: 10 }, principal: 'def', monde: 2, d: 'Tricoté serré. La neige glisse dessus.', look: tricot('#3f7fc0', '#c85a4a', '#7a55b0', '#ffffff') },
  mousqueton: { n: 'Veste du refuge', slot: 'armure', who: TOUS, b: { def: 10, spd: 1 }, principal: 'def', monde: 2, trophee: 1, d: 'Le Groin alpin l’a laissée en partant. Elle a douze mousquetons.', look: veste('aviateur', '#d8702a', '#3f8a6a', '#4a6ac0') },
  griffe: { n: 'Pull de yéti', slot: 'armure', who: TOUS, b: { def: 10, atk: 3 }, principal: 'def', monde: 2, trophee: 1, d: 'Offert par Hypo. Il est tricoté avec ses propres poils.', look: tricot('#eaf4ff', '#dcecff', '#f4f0ff', '#7ab8e8') },
  filplomb: { n: 'Manteau d’équerre', slot: 'armure', who: TOUS, b: { def: 10, atk: 2, mag: 3 }, principal: 'def', monde: 2, trophee: 1, d: 'Celui d’Hypoténie. Les coutures sont toutes à angle droit.', look: redingote('#34508a', '#5a78c9', '#6a4fa0') },
  // Monde 3
  virgule: { n: 'Sabre à virgule', slot: 'arme', who: ['pip'], b: { atk: 22, spd: 2 }, principal: 'atk', monde: 3, model: 'virgule', d: 'Une lame courbe, pour marquer une pause dans le combat.' },
  parchemin: { n: 'Crosse-parchemin', slot: 'arme', who: ['fen'], b: { mag: 17, def: 1 }, principal: 'mag', monde: 3, model: 'parchemin', d: 'Un parchemin qui se déroule tout seul à la bonne page.' },
  alphabet: { n: 'Sceptre-alphabet', slot: 'arme', who: ['mira'], b: { mag: 20 }, principal: 'mag', monde: 3, model: 'alphabet', d: 'Vingt-six lettres, et presque autant de sorts.' },
  conteur: { n: 'Gilet de conteur', slot: 'armure', who: TOUS, b: { def: 14 }, principal: 'def', monde: 3, d: 'Chaque maille raconte une histoire. Celle du coude est triste.', look: tricot('#8a2f55', '#2f6a5a', '#e8a83a', '#fff3dc') },
  kepi: { n: 'Veste de facteur', slot: 'armure', who: TOUS, b: { def: 14, spd: 2 }, principal: 'def', monde: 3, trophee: 1, d: 'Prise au Groin tamponneur. Elle est encore un peu humide.', look: veste('aviateur', '#2f5fd0', '#2f5fa0', '#3a4ab0') },
  rouage: { n: 'Pull de la Presse', slot: 'armure', who: TOUS, b: { def: 14, atk: 4 }, principal: 'def', monde: 3, trophee: 1, d: 'La Presse l’a imprimé elle-même, maille par maille.', look: tricot('#fff3dc', '#f0e0c0', '#ffe8d0', '#2a2f7a') },
  guillemets: { n: 'Manteau à guillemets', slot: 'armure', who: TOUS, b: { def: 14, mag: 5 }, principal: 'def', monde: 3, trophee: 1, d: 'Laissé par Barnabé. Tout ce qu’on dit a l’air plus important.', look: redingote('#8a2f55', '#2f6a5a', '#3a2a5a') },
  // Monde 4
  comete: { n: 'Épée comète', slot: 'arme', who: ['pip'], b: { atk: 29, spd: 1 }, principal: 'atk', monde: 4, model: 'comete', d: 'Elle laisse une traînée claire derrière chaque coup.' },
  telescope: { n: 'Crosse-télescope', slot: 'arme', who: ['fen'], b: { mag: 24, def: 2 }, principal: 'mag', monde: 4, model: 'telescope', d: 'On voit de loin qui a besoin d’un soin.' },
  croissant: { n: 'Sceptre de lune', slot: 'arme', who: ['mira'], b: { mag: 25 }, principal: 'mag', monde: 4, model: 'croissant', d: 'Un croissant de lune. Mirabelle a vérifié, ça ne se mange pas.' },
  cire: { n: 'Ciré de brume', slot: 'armure', who: TOUS, b: { def: 18 }, principal: 'def', monde: 4, d: 'La pluie de l’observatoire ne passe pas au travers.', look: veste('aviateur', '#e8b030', '#4a9ac0', '#c05a80') },
  crampons: { n: 'Veste de grimpe', slot: 'armure', who: TOUS, b: { def: 18, spd: 3 }, principal: 'def', monde: 4, trophee: 1, d: 'Le Groin de pente n’en a plus besoin, il a pris des vacances à plat.', look: veste('aviateur', '#c84a3a', '#5a8a3a', '#e07a2f') },
  casque: { n: 'Casque de chantier', slot: 'accessoire', who: TOUS, b: { def: 11 }, principal: 'def', monde: 4, trophee: 1, d: 'Posé par la Grue elle-même. Le port en est obligatoire.' },
  compasor: { n: 'Manteau de Cosima', slot: 'armure', who: TOUS, b: { def: 18, atk: 5, mag: 5 }, principal: 'def', monde: 4, trophee: 1, d: 'Coupé au compas. Tous les boutons sont parfaitement ronds.', look: redingote('#3a2f8a', '#1f6a72', '#7a3f9a') },
  // Monde 5
  cimeterre: { n: 'Cimeterre du souk', slot: 'arme', who: ['pip'], b: { atk: 36, spd: 1 }, principal: 'atk', monde: 5, model: 'cimeterre', d: 'Large, doré, et impossible à marchander.' },
  balance: { n: 'Crosse-balance', slot: 'arme', who: ['fen'], b: { mag: 29, def: 2 }, principal: 'mag', monde: 5, model: 'balance', d: 'Deux plateaux. Elle donne à chacun exactement ce qu’il lui faut.' },
  diagramme: { n: 'Sceptre à barres', slot: 'arme', who: ['mira'], b: { mag: 30 }, principal: 'mag', monde: 5, model: 'diagramme', d: 'Un petit diagramme en barres qui monte à chaque sort.' },
  burnous: { n: 'Tunique des sables', slot: 'armure', who: TOUS, b: { def: 22 }, principal: 'def', monde: 5, d: 'Fraîche le jour, chaude la nuit.', look: tricot('#e8c070', '#c86a3a', '#2f8a86', '#fff6e0') },
  badge: { n: 'Veste « Oui, ou oui »', slot: 'armure', who: TOUS, b: { def: 22, spd: 3 }, principal: 'def', monde: 5, trophee: 1, d: 'Le Groin vendeur l’a rendue. Il avait enfin répondu « non ».', look: veste('aviateur', '#e8a83a', '#d8604a', '#2fa58f') },
  sonnette: { n: 'Gilet du Caissier', slot: 'armure', who: TOUS, b: { def: 22, atk: 5, mag: 5 }, principal: 'def', monde: 5, trophee: 1, d: 'Cling. Le tour suivant est offert.', look: tricot('#c8405a', '#2f8a86', '#7a55c0', '#ffd75e') },
  broche: { n: 'Broche des deux sœurs', slot: 'accessoire', who: TOUS, b: { atk: 6, mag: 6, def: 6 }, principal: 'def', monde: 5, trophee: 1, d: 'Une moitié pour Moyenne, une moitié pour Médiane.' }
};
Object.assign(GEAR, TRESORS);
/* Qui laisse quoi : combat gagné → trophée. La condition sert à le rendre aux parties commencées avant. */
const TROPHEES = { sifflet: () => G.q >= 4, miroirpoche: () => G.q >= 5, mousqueton: () => G.m2 >= 3, griffe: () => G.m2 >= 9, filplomb: () => G.m2 >= 10, kepi: () => G.m3 >= 3, rouage: () => G.m3 >= 9, guillemets: () => G.m3 >= 10, crampons: () => G.m4 >= 3, casque: () => G.m4 >= 9, compasor: () => G.m4 >= 10, badge: () => G.m5 >= 3, sonnette: () => G.m5 >= 9, broche: () => G.m5 >= 10 };
/* Une partie d'avant garde ses coffres ouverts : on lui donne l'équipement qu'ils contiennent maintenant, et les trophées des boss déjà battus. */
function rattrapeTresors() {
  if (G.donjon.tresors) return 0; G.donjon.tresors = 1; // une seule fois : ensuite, un objet vendu ne revient pas
  const L = [...Object.keys(TROPHEES).filter(k => TROPHEES[k]() && !G.gear.includes(k)).map(k => [k, 1]), ...CHESTS.filter(c => c[3].gear && G.chests.includes(c[0]) && !G.gear.includes(c[3].gear)).map(c => [c[3].gear, c[3].q])];
  for (const [k, q] of L) for (let i = 0; i < q; i++) G.gear.push(k); return L.length;
}

/* Accessoires retirés du jeu le 24 décembre, quand il y en avait trop : une ancienne partie est remboursée.
   Les trophées devenus des armures restent dans la réserve, mais ne tiennent plus la place d'un accessoire. */
const RETIRES = { trefle: 25, montre: 35, edelweiss: 80, gourde: 65, marquepage: 55, sceau: 100, niveau: 155, poidslaiton: 200 };
function trieAnciens() {
  const rendu = G.gear.reduce((a, k) => a + (RETIRES[k] || 0), 0); G.gear = G.gear.filter(k => GEAR[k]); G.gold += rendu;
  for (const h of G.team) for (const s in h.eq || {}) { const o = GEAR[h.eq[s]]; if (!o || o.slot !== s) delete h.eq[s]; } return rendu;
}

/* ----- Équiper tout de suite ce qu'on vient de trouver ----- */
async function proposeEquiper(id) {
  const o = GEAR[id], court = { atk: 'Att', mag: 'Mag', def: 'Déf', spd: 'Vit' };
  for (; ;) {
    const n = libres(id), H = G.team.filter(h => peutPorter(h, id) && h.eq[o.slot] !== id); if (n < 1 || !H.length) return;
    const gain = h => { const eq = Object.assign({}, h.eq, { [o.slot]: id }); return STATS.map(([c]) => [stat(h, c, eq) - stat(h, c), c]).filter(([d]) => d).map(([d, c]) => ecart(d, ' ' + court[c])).join(' ') || ecart(0); }, tous = n >= H.length && H.length > 1;
    const i = await ask(`Équiper : ${o.n} ?`, [...(tous ? ['Toute l’équipe'] : []), ...H.map(h => `<span class="porteur">${heroName(h.id)}${h.eq[o.slot] ? `<small>à la place de : ${GEAR[h.eq[o.slot]].n}</small>` : ''}</span><span class="ecarts">${gain(h)}</span>`), 'Garder en réserve']), k = i - (tous ? 1 : 0);
    if (tous && i === 0) { H.forEach(h => equipe(h, o.slot, id)); toast(`Toute l’équipe porte : <b>${o.n}</b>`); return; } if (k < 0 || k >= H.length) return; equipe(H[k], o.slot, id); Son.joue('coffre'); toast(`${heroName(H[k].id)} porte : <b>${o.n}</b>`);
  }
}

/* ----- Les armes, tenues en main ----- */
Object.assign(ARMES, {
  garde: ({ lame, manche }) => [lame(1.02, .075, '#eef2ff'), part(rbox(.024, .046, .7, .008), '#ffd75e', { p: [0, 0, .52] }), part(rbox(.42, .06, .07, .025), LAITON, { p: [0, 0, .17], k: 2 }), ...[-1, 1].map(s => part(sph(.05, 12, 10), LAITON, { p: [s * .22, 0, .17], k: 2 })), manche('#2f4a8a', .22), part(sph(.05, 12, 10), '#e8384f', { p: [0, 0, -.1] })],
  grelot: ({ manche }) => [manche('#c98a4a', 1.05, .1), manche(LAITON, .06, .54, .05), part(tore(.17, .03, 26, 4.6), LAITON, { p: [0, 0, .78], r: [H1, 0, 0], k: 2 }), part(sph(.1, 16, 12), LAITON, { p: [0, 0, .76], k: 2 }), part(rbox(.14, .05, .03, .01), '#5a3424', { p: [0, .08, .76] }), part(sph(.05, 10, 8), '#7df0c0', { p: [0, 0, .98] })],
  luciole: ({ manche }) => [manche('#6a4a2a', 1, .1), ...[0, 1, 2].map(i => part(meche([[0, 0, .54], [Math.cos(i * 2.1) * .14, Math.sin(i * 2.1) * .14, .68], [Math.cos(i * 2.1) * .13, Math.sin(i * 2.1) * .13, .86]], .035, { ctr: [0, 0, .7], th: .9 }), '#5fae3a')), ...[0, 1, 2].map(i => part(sph(.065, 12, 10), '#ffe95e', { p: [Math.cos(i * 2.1) * .13, Math.sin(i * 2.1) * .13, .9] })), part(sph(.09, 14, 12), '#d8ff8a', { p: [0, 0, .76] })],
  marteauglace: ({ manche }) => [manche('#5a3b2a', 1.05, .3, .036), part(rbox(.62, .3, .32, .07), '#a8e4ff', { p: [0, 0, .86], k: 2 }), part(rbox(.66, .1, .1, .03), LAITON, { p: [0, 0, .86], k: 2 }), ...[-1, 1].map(s => part(new THREE.OctahedronGeometry(.13), '#dff6ff', { p: [s * .33, 0, .86], s: [1.2, 1, 1] })), part(sph(.05, 12, 10), LAITON, { p: [0, 0, -.2], k: 2 })],
  cloche: ({ manche }) => [manche('#8a5236', 1.05, .1), part(meche([[0, 0, .6], [.04, 0, .86], [.2, 0, .94], [.27, 0, .82]], .045, { ctr: [0, 1, .7], th: .9, prof: () => 1 }), '#8a5236'), part(lathe([[0, .2], [.08, .19], [.11, .06], [.17, 0], [0, 0]], 20, false), LAITON, { p: [.27, 0, .56], r: [H1, 0, 0], k: 2 }), part(sph(.045, 10, 8), CUIVRE, { p: [.27, 0, .54], k: 2 }), part(tore(.06, .02, 18), '#e8384f', { p: [0, 0, .6] })],
  flambeau: ({ manche }) => [manche('#4a4a62', 1, .1), part(cyl(.15, .08, .2, 16), ACIER, { p: [0, 0, .68], r: [H1, 0, 0], k: 2 }), part(new THREE.ConeGeometry(.13, .42, 12), '#4fb8ff', { p: [0, 0, .96], r: [H1, 0, 0] }), part(new THREE.ConeGeometry(.075, .28, 10), '#e8fbff', { p: [0, .05, .9], r: [H1, 0, 0] }), part(tore(.15, .025, 22), LAITON, { p: [0, 0, .78], k: 2 })],
  virgule: ({ manche }) => [part(meche([[0, 0, .16], [.05, 0, .5], [.02, 0, .85], [-.2, 0, 1.18]], .1, { ctr: [-1, 0, .6], th: .24, prof: u => u < .8 ? 1 : 1 - (u - .8) * 4.6 }), '#e4e8ff', { k: 2 }), part(sph(.09, 14, 12), '#2a2f7a', { p: [0, 0, .18] }), part(rbox(.3, .06, .06, .02), LAITON, { p: [0, 0, .14], k: 2 }), manche('#2a2f7a', .22), part(sph(.045, 12, 10), LAITON, { p: [0, 0, -.1], k: 2 })],
  parchemin: ({ manche }) => [manche('#8a5236', 1.05, .1), part(rbox(.34, .03, .4, .01), '#fff3d6', { p: [0, 0, .78] }), ...[.57, .99].map(z => part(cyl(.055, .055, .44, 14), '#f0dcae', { p: [0, 0, z], r: [0, 0, H1] })), ...[-1, 1].flatMap(s => [.57, .99].map(z => part(sph(.05, 10, 8), LAITON, { p: [s * .24, 0, z], k: 2 }))), ...[0, 1, 2, 3].map(i => part(rbox(.24, .04, .018, .004), '#5a78c9', { p: [0, 0, .67 + i * .075] }))],
  alphabet: ({ manche }) => [manche('#5a3a7a', 1, .1), manche(LAITON, .06, .54, .046), ...[['#e8606c', -.15, .7, .3], ['#ffcf5e', .13, .74, -.3], ['#5a92dd', 0, .94, .1]].map(([c, x, z, r]) => part(rbox(.2, .14, .2, .035), c, { p: [x, 0, z], r: [0, r, 0] })), ...[[-.15, .7], [.13, .74], [0, .94]].map(([x, z]) => part(rbox(.09, .16, .04, .01), '#fff', { p: [x, 0, z] }))],
  comete: ({ lame, manche }) => [lame(1.12, .085, '#fff3b0'), part(rbox(.03, .05, .76, .01), '#5a78f0', { p: [0, 0, .56] }), part(etoile(.17, .07), '#ffd75e', { p: [0, 0, .18], r: [H1, 0, 0] }), ...[-1, 1].map(s => part(meche([[s * .1, 0, .2], [s * .26, 0, .12], [s * .36, 0, -.06]], .05, { ctr: [0, 0, .5], th: .6 }), '#ffb03a')), manche('#26327a', .24), part(sph(.05, 12, 10), '#ffd75e', { p: [0, 0, -.11] })],
  telescope: ({ manche }) => [manche('#5a3b2a', 1.05, .1), part(cyl(.13, .1, .3, 18), '#26327a', { p: [.02, 0, .74], r: [0, 0, H1], k: 2 }), part(cyl(.1, .08, .24, 18), LAITON, { p: [-.22, 0, .74], r: [0, 0, H1], k: 2 }), part(tore(.13, .025, 22), LAITON, { p: [.17, 0, .74], r: [0, H1, 0], k: 2 }), part(cyl(.11, .11, .02, 18), '#a8f0ff', { p: [.18, 0, .74], r: [0, 0, H1] }), part(sph(.05, 10, 8), '#7df0c0', { p: [0, 0, .92] })],
  croissant: ({ manche }) => [manche('#3a2f6a', 1, .1), manche(LAITON, .06, .54, .046), part(meche([[.12, 0, .62], [-.12, 0, .68], [-.18, 0, .86], [-.08, 0, 1.02], [.14, 0, 1.06]], .09, { ctr: [.2, 0, .84], th: .7, prof: u => Math.sin(clamp(u, .03, .97) * 3.1416) }), '#fff0a0', { k: 2 }), part(etoile(.09, .04), '#ffffff', { p: [.08, 0, .85], r: [H1, 0, 0] })],
  cimeterre: ({ manche }) => [part(meche([[0, 0, .16], [.03, 0, .5], [-.06, 0, .9], [-.3, 0, 1.24]], .16, { ctr: [-1, 0, .6], th: .16, prof: u => u < .7 ? .7 + u * .45 : (1 - u) * 3.4 }), '#ffe9a8', { k: 2 }), part(rbox(.36, .07, .07, .025), LAITON, { p: [0, 0, .15], k: 2 }), part(sph(.05, 12, 10), '#e8384f', { p: [0, .04, .16] }), manche('#7a2f24', .24), part(tore(.05, .02, 16), LAITON, { p: [0, 0, -.12], r: [H1, 0, 0], k: 2 })],
  balance: ({ manche }) => [manche('#5a3b2a', 1.1, .14), part(rbox(.66, .04, .04, .015), LAITON, { p: [0, 0, .9], k: 2 }), part(sph(.08, 14, 12), '#7df0c0', { p: [0, 0, .98] }), ...[-1, 1].flatMap(s => [part(cyl(.012, .012, .2, 6), LAITON, { p: [s * .3, 0, .8], r: [H1, 0, 0] }), part(cyl(.13, .07, .05, 18), CUIVRE, { p: [s * .3, 0, .69], r: [H1, 0, 0], k: 2 })])],
  diagramme: ({ manche }) => [manche('#4a2f3a', 1, .1), part(rbox(.44, .08, .05, .02), LAITON, { p: [0, 0, .6], k: 2 }), ...[['#e8606c', .16], ['#ffcf5e', .26], ['#2fa58f', .38], ['#5a92dd', .5]].map(([c, l], i) => part(rbox(.09, .09, l, .02), c, { p: [-.165 + i * .11, 0, .62 + l / 2] }))]
});
