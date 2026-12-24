'use strict';
/* ---------- Le fort d'Angledroit : le donjon du Monde 2 ----------
   Quatre labyrinthes, puis Hypoténie. Des ennemis patrouillent dans les couloirs : on peut les éviter.
     fort1  rez-de-chaussée, les portes à clé : trouver une clé, puis calculer la barre en diagonale ou la hauteur de la porte (Pythagore)
     fort2  étage 1, les ombres           : allumer trois statues avec leur ombre (Thalès)
     fort3  étage 2, les portes à l'équerre : une seule porte sur trois a un vrai angle droit (réciproque de Pythagore)
     fort4  étage 3, les rails            : n'actionner que les aiguillages aux rails parallèles (réciproque de Thalès)
     fort5  étage 4 : cristal de repos, puis Hypoténie
   Un labyrinthe est décrit dans FORT : reg donne la région de chaque case (une lettre), et le couloir est tracé tout seul dans
   chaque région, toujours le même pour une graine donnée. On ne passe d'une région à l'autre que par une porte.
   L'avancement est gardé dans G.donjon, avec des clés en « F ». */
const CEL = 3.2, FC = 9, FR = 7, cX = c => (c - 4) * CEL, cZ = r => (r - 3) * CEL, FZ0 = -FR * CEL / 2, FZ1 = FR * CEL / 2;
const FORT = [null,
  { t: 'LES CLÉS PERDUES', seed: 5, boucles: 5, esc: 7, reg: ['CCCCCCCCC', 'CCCCCCCCC', 'BBBBBBCCC', 'BBBBBBBBB', 'BBBAABBBB', 'AAAAAAAAA', 'AAAAAAAAA'], portes: [[8, 4, 'h', 'F1g1'], [0, 1, 'h', 'F1g2']], pat: [[1, 5, ['picpointe', 'chamois']], [2, 3, ['equerrier']]] },
  { t: 'LA SALLE DES OMBRES', seed: 12, boucles: 7, esc: 7, reg: ['AAAAAABBB', 'AAAAAABBB', 'AAAAAAAAA', 'AAAAAAAAA', 'AAAAAAAAA', 'AAAAAAAAA', 'AAAAAAAAA'], portes: [[5, 1, 'v', 'F2g']], pat: [[1, 3, ['groinalpin']], [7, 3, ['equerrier', 'chamois']]] },
  { t: 'LES PORTES À L’ÉQUERRE', seed: 21, boucles: 4, esc: 4, reg: ['CCCCCCCCC', 'CCCCCCCCC', 'BBBBBBBBB', 'BBBBBBBBB', 'BBBBBBBBB', 'AAAAAAAAA', 'AAAAAAAAA'], portes: [[1, 4, 'h', 'F3g1'], [4, 4, 'h', 'F3g1'], [7, 4, 'h', 'F3g1'], [0, 1, 'h', 'F3g2'], [3, 1, 'h', 'F3g2'], [8, 1, 'h', 'F3g2']], pat: [[5, 3, ['groinalpin', 'picpointe']], [1, 2, ['equerrier']]] },
  { t: 'LES RAILS PARALLÈLES', seed: 34, boucles: 8, esc: 4, reg: ['AAABBBAAA', 'AAAAAAAAA', 'AAAAAAAAA', 'AAAAAAAAA', 'AAAAAAAAA', 'AAAAAAAAA', 'AAAAAAAAA'], portes: [[4, 0, 'h', 'F4g']], pat: [[1, 2, ['groinalpin', 'chamois']], [7, 3, ['equerrier', 'picpointe']]] }];
const SPOTF = { cles: [[0, 6], [5, 2]], statues: [[0, 0], [8, 6], [0, 5]], leviers: [[0, 0], [8, 0], [8, 6], [0, 4]] };
const ETAGEF = ['', 'REZ-DE-CHAUSSÉE', 'ÉTAGE 1', 'ÉTAGE 2', 'ÉTAGE 3', 'ÉTAGE 4'], TEINTEF = [0, ['#4f5a86', '#b4bfe4'], ['#6a5a3f', '#e0c890'], ['#3f6a7a', '#a4d4dc'], ['#6a4a62', '#d8b4cc'], ['#3a4680', '#93a5da']];
[1, 2, 3, 4, 5].forEach(n => { const s = SALLES['fort' + n] = { x: 1320 + n * 80, dx: n < 5 ? FC * CEL / 2 : 7.8, z0: n < 5 ? FZ0 - 4.6 : -7, z1: n < 5 ? FZ1 + 1 : 7.4, monde: 2, dehors: 'monts', sortie: () => [LM.fort[0], LM.fort[1] + 4.6 + OZ], fond: '#1a2348', zoom: n < 5 ? 1.12 : 1.05 }; if (n > 1) s.vers = () => ['fort' + (n - 1), SALLES['fort' + (n - 1)].x + cX(FORT[n - 1].esc), cZ(0) + .3]; });
SALLES.magasin = { x: 1160, dx: 5.6, z0: -3.4, z1: 4.6, monde: 2, dehors: 'monts', sortie: () => [LM.magasin[0] - 1.35, LM.magasin[1] + 3.1 + OZ], fond: '#3a2430', zoom: .84 };
SALLES.grotte = { x: 1240, dx: 6.4, z0: -4.2, z1: 4.8, monde: 2, dehors: 'monts', sortie: () => [LM.grotte[0], LM.grotte[1] + 3 + OZ], fond: '#1c1730', zoom: .88 };
SALLES.auberge = { x: 1200, dx: 7.2, z0: -3.6, z1: 4.6, monde: 2, dehors: 'monts', sortie: () => [LM.auberge[0], LM.auberge[1] + 3.2 + OZ], fond: '#3a2430', zoom: .9 };
CHESTS.push(['m1', ...LM.coffres[0], { item: 'potion', q: 3 }, 'monts'], ['m2', ...LM.coffres[1], { gear: 'poncho', q: 3 }, 'monts'], ['m3', ...LM.coffres[2], { gold: 180 }, 'monts'], ['m4', ...LM.coffres[3], { gear: 'cloche', q: 1 }, 'monts'], ['m5', ...LM.coffres[4], { gold: 150 }, 'monts'],
  // cachés derrière la rue du village, dans les recoins des vallées et des alpages
  ['m6', -58, 7.4, { gold: 120 }, 'monts'], ['m7', -79.5, 27.5, { item: 'potion', q: 3 }, 'monts'], ['m8', -44, 7.4, { item: 'ether', q: 2 }, 'monts'], ['m9', 18.5, -35.5, { gear: 'hiver', q: 2 }, 'monts'], ['m10', 75.5, -18, { item: 'plume', q: 2 }, 'monts'], ['m11', -29, 27.6, { gear: 'glacier', q: 1 }, 'monts'], ['m12', 26.5, 19.5, { item: 'ether', q: 2 }, 'monts'], ['m13', -36, -16.5, { item: 'brioche', q: 2 }, 'monts'],
  ['f1', cX(2) + .85, cZ(4) - .75, { item: 'potion', q: 4 }, 'fort1'], ['f2', cX(5) - .85, cZ(3) - .75, { gear: 'boussole', q: 1 }, 'fort2'], ['f3', cX(0) - .85, cZ(4) - .75, { gear: 'flambeau', q: 1 }, 'fort3'], ['f4', cX(7) + .8, cZ(1) - .75, { gold: 220 }, 'fort4'], ['f5', 6.4, 4.4, { gear: 'marteauglace', q: 1 }, 'fort5']);
const xF = n => SALLES['fort' + n].x, faitF = k => (G.m2 || 0) >= 10 || !!G.donjon[k], dansFort = z => z.startsWith('fort');
const marchesFort = (x, z) => { const n = Math.round((x - 1320) / 80); return n > 4 || z > FZ0 - .35 ? 0 : clamp(Math.ceil((FZ0 - .35 - z) / .42) * .27, 0, 2.7); };

/* ----- Tracé des couloirs ----- */
function traceLaby(F) { // murs : clé « c,r,h » (sous la case) ou « c,r,v » (à droite de la case)
  if (F.murs) return F; const R = seeded(F.seed), M = F.murs = new Set(), P = F.gates = new Map(F.portes.map(([c, r, s, k], i) => [`${c},${r},${s}`, { c, r, s, cle: k, i }])), reg = (c, r) => F.reg[r][c]; for (let r = 0; r < FR; r++) for (let c = 0; c < FC; c++) { if (c < FC - 1) M.add(`${c},${r},v`); if (r < FR - 1) M.add(`${c},${r},h`); }
  const cle = (c, r, d, e) => d ? `${Math.min(c, c + d)},${r},v` : `${c},${Math.min(r, r + e)},h`, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], V = new Set(), va = (c, r) => { V.add(c + ',' + r); const L = D4.slice(); while (L.length) { const [d, e] = L.splice(Math.floor(R() * L.length), 1)[0], x = c + d, y = r + e; if (x < 0 || y < 0 || x >= FC || y >= FR || V.has(x + ',' + y) || reg(x, y) !== reg(c, r)) continue; M.delete(cle(c, r, d, e)); va(x, y); } };
  for (let r = 0; r < FR; r++) for (let c = 0; c < FC; c++) if (!V.has(c + ',' + r)) va(c, r); let b = F.boucles; const T = [...M]; while (b > 0 && T.length) { const k = T.splice(Math.floor(R() * T.length), 1)[0], [c, r, s] = k.split(','), x = +c + (s === 'v' ? 1 : 0), y = +r + (s === 'h' ? 1 : 0); if (reg(+c, +r) === reg(x, y)) { M.delete(k); b--; } }
  P.forEach((_, k) => M.delete(k)); F.passe = (c, r, d, e) => { const x = c + d, y = r + e; if (x < 0 || y < 0 || x >= FC || y >= FR) return false; const k = cle(c, r, d, e); return !M.has(k) && !(P.has(k) && !P.get(k).ouverte); }; return F;
}
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], caseDe = (n, x, z) => [clamp(Math.floor((x - xF(n)) / CEL + 4.5), 0, FC - 1), clamp(Math.floor(z / CEL + 3.5), 0, FR - 1)];
/* Chemin le plus court entre deux cases, portes fermées comprises */
function cheminLaby(F, a, b, max = 99) { const K = p => p[0] + ',' + p[1], P = new Map([[K(a), null]]), Q = [[a, 0]]; while (Q.length) { const [q, n] = Q.shift(); if (K(q) === K(b)) { const L = []; let k = q; while (k) { L.unshift(k); k = P.get(K(k)); } return L; } if (n < max) for (const [d, e] of D4) if (F.passe(q[0], q[1], d, e)) { const x = [q[0] + d, q[1] + e]; if (!P.has(K(x))) { P.set(K(x), q); Q.push([x, n + 1]); } } } return null; }

const Fort = {
  g: null, anims: [], vu: {}, q3: {}, q4: [], faits4: 0, cristal: null,
  consigne(z) {
    const n = +z.slice(4), p = k => faitF(k); if (n === 1 && !p('F1g2')) { const i = p('F1g1') ? 2 : 1; return `<small>Porte ${i} sur 2</small>${G.donjon['F1p' + i] ? 'Tu as <b>une clé</b>. Trouve la porte fermée et ouvre-la.' : 'Trouve <b>une clé</b> dans le labyrinthe.'}`; }
    if (n === 2 && !p('F2g')) return `<small>Statues allumées : ${[0, 1, 2].filter(i => p('F2s' + i)).length} sur 3</small>Trouve les statues et calcule leur hauteur grâce à leur ombre.`;
    if (n === 3 && !p('F3g2')) return `<small>Passage ${p('F3g1') ? 2 : 1} sur 2</small>Trois portes, une seule a un <b>vrai angle droit</b>. Les autres sont piégées.`;
    if (n === 4 && !p('F4g')) return `<small>Aiguillages réglés : ${this.faits4} sur 2</small>N’actionne que les leviers dont les rails sont <b>parallèles</b>.`; return '';
  },
  maj(dt, p, zone) {
    if (!dansFort(zone)) return; const n = +zone.slice(4); if (n < 5) { const [c, r] = caseDe(n, p.x, p.z), V = this.vu[n] = this.vu[n] || new Set(), F = traceLaby(FORT[n]); V.add(c + ',' + r); for (const [d, e] of D4) if (F.passe(c, r, d, e)) V.add((c + d) + ',' + (r + e)); }
    if (G.busy) return; if (n < 5 && p.z < FZ0 - 1.5) event(() => monteFort(n + 1, true)); else if (n === 5 && G.m2 === 9 && p.z < -1.2) event(bossFort);
  },
  /* Les patrouilles suivent les couloirs. Quand elles voient Pip, elles s'arrêtent, le poursuivent un moment, puis abandonnent (guette, dans main.js). */
  patrouille(r, dt, p) {
    const n = +r.zone.slice(4), F = traceLaby(FORT[n]), a = caseDe(n, r.x, r.z), b = caseDe(n, p.x, p.z), d = Math.hypot(r.x - p.x, r.z - p.z), libre = G.safe <= 0 && !G.busy; r.pense = (r.pense || 0) - dt;
    const L = libre && d < 8 ? cheminLaby(F, a, b, 3) : null, vu = guette(r, dt, L && L.length <= (r.boo ? 4 : 2)); if (vu === 1) { r.a = Math.atan2(p.x - r.x, p.z - r.z); r.go = 0; r.but = null; return; }
    let tx, tz; if (vu) { if (L.length < 2) { tx = p.x; tz = p.z; } else { tx = xF(n) + cX(L[1][0]); tz = cZ(L[1][1]); } r.but = null; r.go = 2.7; }
    else { if (!r.but || r.pense < 0 && Math.hypot(xF(n) + cX(r.but[0]) - r.x, cZ(r.but[1]) - r.z) < .15) { const O = D4.filter(([d, e]) => F.passe(a[0], a[1], d, e)).map(([d, e]) => [a[0] + d, a[1] + e]), N = O.filter(o => !r.avant || o[0] !== r.avant[0] || o[1] !== r.avant[1]); r.avant = a; r.but = pick(N.length ? N : O.length ? O : [a]); r.pense = Math.random() < .25 ? 1.2 : 0; } tx = xF(n) + cX(r.but[0]); tz = cZ(r.but[1]); r.go = r.pense > 0 ? 0 : 1.9; }
    const X = tx - r.x, Z = tz - r.z, l = Math.hypot(X, Z); if (l > .05 && r.go) { r.a = Math.atan2(X, Z); const s = Math.min(l, r.go * dt); r.x += X / l * s; r.z += Z / l * s; } else r.go = 0;
  }
};
const PATROUILLES = z => { const n = +z.slice(4); return n < 5 ? FORT[n].pat.map(([c, r, ids]) => [xF(n) + cX(c), cZ(r), ids]) : []; };

/* ----- Passer d'un étage à l'autre ----- */
async function monteFort(n, aPied) {
  Son.joue('ok'); if (aPied) { const p = player.root.position, x = p.x, z = p.z, X = xF(n - 1) + cX(FORT[n - 1].esc); player.want = Math.PI; player.speed = 4; G.focus = { x: X, z: FZ0 + .6, zoom: .85 }; await tween(.8, u => { p.x = lerp(x, X, Math.min(1, u * 2)); p.z = lerp(z, FZ0 - 4, u); }); player.speed = 0; G.focus = null; }
  await warp('fort' + n, xF(n), n < 5 ? FZ1 - 1.3 : 5.2); toast(`<b>${ETAGEF[n][0] + ETAGEF[n].slice(1).toLowerCase()}</b>`, 1.8); if (n > 1) G.donjon['F' + n] = 1; if (G.m2 === 9) await voixFort(n);
}
async function voixFort(n) {
  if ((G.donjon.Fvu || 0) >= n) return; G.donjon.Fvu = n; const A = { pip: player, fen: followers[0], mira: followers[1] }, N = [
    [['hypotenie', 'Ici Hypoténie d’Angledroit, dans le porte-voix. Tenez-vous droits. Oui, je vous vois. Non, plus droit que ça.'], ['mira', 'Elle a construit un labyrinthe. Que des virages à quatre-vingt-dix degrés.', 'normal'], ['fen', 'Et des gardes qui font leur ronde. On peut {les contourner} : ils mettent un moment à réagir, et ils se fatiguent vite.', 'normal']],
    [['hypotenie', 'Mes statues sont parfaites. Leurs ombres aussi. J’en ai puni une qui dépassait.'], ['pip', 'Une ombre, ça ne se punit pas.', 'normal'], ['hypotenie', 'C’est exactement ce qu’elle a répondu.']],
    [['hypotenie', 'Trois portes. Une seule est d’équerre. Les autres vous renvoient à l’entrée, où l’on apprend à marcher droit.'], ['fen', 'C’est la {réciproque de Pythagore} ! On prend le plus grand côté, son carré, puis on compare.', 'normal']],
    [['hypotenie', 'Mes rails sont parallèles. Enfin, deux sur quatre. L’ingénieur a été muté sur un rond-point.'], ['mira', 'Un rond-point ? Pour elle, c’est la prison.', 'happy'], ['fen', 'Deux rapports égaux, des rails parallèles : {réciproque de Thalès}.', 'normal']],
    [['mira', 'Un cristal de repos et un coffre. Ils préparent tous leur salle pareil, au Comité ?', 'normal'], ['pip', 'C’est peut-être dans le règlement.', 'normal'], ['hypotenie', 'Article 90.']]][n - 1]; await talk(N, A); save();
}
async function entreFort() {
  if ((G.m2 || 0) < 9) return talk([[null, 'Une porte immense, fermée. « Interdit aux personnes penchées. »']]); Son.joue('ok'); await warp('fort1', xF(1), FZ1 - 1.3); if (G.m2 === 9) await voixFort(1);
}
async function treuilFort() {
  const T = [2, 3, 4, 5].filter(n => faitF('F' + n)); if (!T.length) { Son.joue('non'); return talk([[null, 'Un monte-charge. « Réservé au matériel et aux personnes déjà montées à pied. »']]); }
  const i = await ask('Prendre le monte-charge ?', [...T.map(n => ETAGEF[n][0] + ETAGEF[n].slice(1).toLowerCase()), 'Non']); if (i >= 0 && i < T.length) await monteFort(T[i]);
}
/* Ouvre toutes les portes d'une clé, sauf si « seule » n'en désigne qu'une */
async function ouvreF(n, cle, seule) {
  G.donjon[cle] = 1; const L = [...FORT[n].gates.values()].filter(g => g.cle === cle && (!seule || g === seule)), g = L[0]; Son.joue('boum'); G.quake = .3; G.focus = { x: xF(n) + g.m.position.x, z: g.m.position.z, zoom: .9 }; await wait(.6); await tween(1, u => { for (const q of L) q.m.position.y = -2.6 * u; }, E.io); if (seule) FORT[n].choisie = Object.assign(FORT[n].choisie || {}, { [cle]: seule.i }); appliqueFort(); await wait(.4); G.focus = null; save();
}

/* ----- Les énigmes ----- */
async function prendCle(i) { G.donjon['F1p' + (i + 1)] = 1; Son.joue('coffre'); appliqueFort(); toast('Reçu : <b>une clé</b>. Elle ouvre une porte de cet étage.'); save(); }
async function porteACle(g) { // il faut la clé, puis un calcul pour la serrure
  const i = g.i + 1; if (!G.donjon['F1p' + i]) { Son.joue('non'); return talk([[null, 'La porte est fermée à clé. {La clé} doit être quelque part dans le labyrinthe.']]); }
  if (await ask('La clé tourne ! Il reste à régler la barre en diagonale.', ['Faire le calcul', 'Plus tard']) !== 0) return; if (await Maths.pose(qPorte(), { fait: 0, total: 1, titre: 'La porte à clé' }) !== 'ok') return peine(); await ouvreF(1, g.cle);
}
const NOMS_STATUES = [['une statue', 'de la statue'], ['une statue', 'de la statue'], ['une statue', 'de la statue']];
async function statueF(i) {
  if (await ask('Mesurer cette statue grâce à son ombre ?', ['Oui, je calcule', 'Plus tard']) !== 0) return; if (await Maths.pose(i === 1 ? qThales(2) : qOmbre(2, NOMS_STATUES[i]), { fait: [0, 1, 2].filter(k => faitF('F2s' + k)).length, total: 3, titre: 'Les statues' }) !== 'ok') return peine();
  G.donjon['F2s' + i] = 1; Son.joue('lumiere'); const [c, r] = SPOTF.statues[i]; fx.burst(new V3(xF(2) + cX(c), 1.6, cZ(r)), { n: 34, color: ['#ffd75e', '#fff'], shape: 1, s: .4, speed: 3.5, up: 3 }); appliqueFort(); await wait(.5); if ([0, 1, 2].every(k => faitF('F2s' + k))) await ouvreF(2, 'F2g'); save();
}
/* Étage 2 : trois portes par passage, une seule bonne. Les mesures changent après chaque erreur. */
function tirePortes(cle) { const P = [...FORT[3].gates.values()].filter(g => g.cle === cle), b = ri(0, 2); P.forEach((g, i) => { g.d = donneRecPyth(2, i === b); if (g.ecrit) g.ecrit(); }); }
async function porteEquerre(g) {
  const d = g.d, q = qRecPyth(2, d); q.q = `L’encadrement de cette porte forme un triangle ${d.A}${d.B}${d.C}.<br><b>${d.texte}</b>.<br>A-t-il un angle droit ?`; const c = await ask(`Sur la porte : ${d.texte}. Que fais-tu ?`, ['Passer : cette porte a un angle droit', 'Voir la méthode', 'Chercher une autre porte']); if (c === 1) return lecon(2, MONDE2); if (c !== 0) return;
  Maths.note('recPyth', d.oui); if (d.oui) { Son.joue('juste'); await page('D’équerre !', `<p class="ex">${solRecPyth(d)}</p>`, 'Passer'); return ouvreF(3, g.cle, g); }
  peine(); await wait(.4); await page('La porte était piégée', `<p class="ex">${solRecPyth(d)}</p>${d.T.f([cm(d.b), cm(d.c), cm(d.a)], 2)}<p>Une trappe s’ouvre, et te voilà à l’entrée de l’étage.</p>`, 'Aïe'); tirePortes(g.cle); await warp('fort3', xF(3), FZ1 - 1.3); G.safe = 2;
}
/* Étage 3 : quatre leviers, deux bons */
function tireRails() { const o = melange([1, 1, 0, 0]); Fort.q4 = SPOTF.leviers.map((_, i) => ({ d: donneRecThales(2, !!o[i]), mis: 0 })); Fort.faits4 = 0; }
async function levier(i) {
  const l = Fort.q4[i], d = l.d, p = `(${d.M}${d.N}) et (${d.B}${d.C})`; const w = $('panel'); w.className = 'win on'; w.innerHTML = `<header><h2>Aiguillage ${i + 1}</h2></header><div class="feuille cours"><p>Les rails ${p} sont-ils parallèles ?</p><p>${mesuresTh(d)}</p>${figRecThales(d)}</div>`; const f = choose(el('div', 'list', '', w), [{ html: 'Parallèles : j’actionne le levier' }, { html: 'Pas parallèles : je n’y touche pas' }, { html: 'Voir la méthode' }]); w.scrollTop = 0; const c = await f; w.classList.remove('on'); if (c === 2) { await lecon(4, MONDE2); return levier(i); } if (c < 0) return;
  if (c === 1) { if (!d.oui) { if (!l.note) Maths.note('recThales', true); l.note = 1; Son.joue('juste'); return page('Bien vu', `<p class="ex">${solRecThales(d)}</p><p>Ce levier-là, on le laisse tranquille.</p>`, 'Continuer'); } Maths.note('recThales', false); return page('Pas tout à fait', `<p class="ex">${solRecThales(d)}</p><p>Celui-ci, tu peux l’actionner.</p>`, 'J’ai compris'); }
  Maths.note('recThales', d.oui); if (!d.oui) { peine(); await wait(.4); await page('Le wagonnet déraille', `<p class="ex">${solRecThales(d)}</p><p>Heureusement, il était vide. Les mesures de ce levier ont changé.</p>`, 'J’ai compris'); l.d = donneRecThales(2, false); l.note = 0; return; }
  l.mis = 1; Fort.faits4++; Son.joue('juste'); const m = Fort.leviers[i]; await tween(.5, u => { m.bras.rotation.z = lerp(.7, -.7, u); }, E.io); Son.joue('coup'); if (Fort.faits4 > 1) await ouvreF(4, 'F4g');
}

/* ----- Construction ----- */
function solFort(n, l, p, dec) { const T = [0, ['#c4cde8', '#a9b5d8', '#8f9cc6'], ['#e8dcc0', '#d6c49c', '#b8a272'], ['#d0e6ea', '#aed0d8', '#8ab4c0'], ['#ead6e2', '#d2b6c8', '#b090a8'], ['#c0caf0', '#98a6dc', '#2a3a80']][n], f = new THREE.Mesh(new THREE.PlaneGeometry(l, p), new THREE.MeshToonMaterial({ gradientMap, map: canvasTex(1440, Math.round(1440 * p / l), (k, w, h) => { const u = w / l * .8; for (let j = 0; j * u < h; j++) for (let i = 0; i * u < w; i++) { k.fillStyle = (i + j) % 2 ? T[0] : T[1]; k.fillRect(i * u, j * u, u + 1, u + 1); k.strokeStyle = 'rgba(30,40,90,.14)'; k.strokeRect(i * u, j * u, u, u); } if (dec) dec(k, w, h, w / l, T); }) })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; return f; }
/* La porte éclairée, en haut de l'escalier, qui mène à l'étage du dessus */
const porteHaut = (x, z) => [part(rbox(2.5, 3, .2, .06), LAITON, { p: [x, 4.2, z], k: 2 }), part(rbox(2, 2.6, .2, .04), ['#ffc860', '#fff3c4'], { p: [x, 4.1, z + .05] }), part(rbox(2.9, .34, .4, .06), CUIVRE, { p: [x, 5.75, z + .06], k: 2 }), part(rbox(3.7, .3, .5, .05), LAITON, { p: [x, 7.2, z - .1], k: 2 }), part(rbox(2.9, 2.7, .5, .03), ['#3a4680', '#93a5da'], { p: [x, 1.35, z + .05] })];
function etageFort(n) {
  const F = traceLaby(FORT[n]), g = new THREE.Group(), x0 = xF(n), zone = 'fort' + n, W = TEINTEF[n], H = 1.55, L = [], l = FC * CEL, X = cX(F.esc); g.position.x = x0; const f = solFort(n, l + .4, FR * CEL + .4); g.add(f);
  { const e = solFort(n, 3.2, 1.6); e.position.set(0, -.005, FZ1 + .8); g.add(e); L.push(part(rbox(2.4, .06, 1, .02), '#c02f52', { p: [0, .03, FZ1 + .5] })); }
  const mur = (x, z, s, long = CEL) => { const h = s === 'h'; L.push(part(rbox(h ? long + .4 : .4, H, h ? .4 : long + .4, .04), W, { p: [x, H / 2, z] }), part(rbox(h ? long + .46 : .5, .12, h ? .5 : long + .46, .03), LAITON, { p: [x, H + .02, z], k: 2 })); rect(x0 + x - (h ? long / 2 + .2 : .2), z - (h ? .2 : long / 2 + .2), x0 + x + (h ? long / 2 + .2 : .2), z + (h ? .2 : long / 2 + .2), zone); };
  F.murs.forEach(k => { const [c, r, s] = k.split(','); s === 'h' ? mur(cX(+c), cZ(+r) + CEL / 2, 'h') : mur(cX(+c) + CEL / 2, cZ(+r), 'v'); });
  for (const s of [-1, 1]) { mur(s * l / 2, 0, 'v', FR * CEL); const w = l / 2 - 1.6; mur(s * (1.6 + w / 2), FZ1, 'h', w - .4); } // bords, avec l'ouverture de l'entrée
  // mur du fond, haut, percé par l'escalier
  const a = -l / 2, b = X - 1.6, c = X + 1.6, d = l / 2, fond = (u, v) => { if (v - u < .3) return; L.push(part(box(v - u, 4.4, .4), W, { p: [(u + v) / 2, 2.2, FZ0 - .1] }), part(rbox(v - u, .8, .5, .04), CUIVRE, { p: [(u + v) / 2, .4, FZ0 - .05], k: 2 }), part(rbox(v - u, .3, .6, .06), LAITON, { p: [(u + v) / 2, 4.4, FZ0 - .08], k: 2 })); rect(x0 + u, FZ0 - .4, x0 + v, FZ0 + .1, zone); }; fond(a, b); fond(c, d);
  L.push(part(box(3.6, 1.2, .4), W, { p: [X, 3.9, FZ0 - .1] }), part(rbox(3.8, .7, .7, .08), LAITON, { p: [X, 3.35, FZ0 + .05], k: 2 }), part(box(3.6, 7.2, .3), ['#1a2040', '#4a5a90'], { p: [X, 3.6, FZ0 - 4.9] }), ...porteHaut(X, FZ0 - 4.72)); for (const s of [-1, 1]) { L.push(part(rbox(.42, 3.2, .7, .08), LAITON, { p: [X + s * 1.6, 1.6, FZ0 + .05], k: 2 }), part(box(.3, 5.6, 4.7), ['#1f2850', '#5a6aa0'], { p: [X + s * 1.6, 2.8, FZ0 - 2.65] }), part(rbox(.42, .16, 4.8, .04), LAITON, { p: [X + s * 1.6, 5.62, FZ0 - 2.65], k: 2 }), part(sph(.22, 16, 12), '#ffe9a0', { p: [X + s * 1.6, 3.9, FZ0 + .3] })); rect(x0 + X + s * 1.6 - .1, FZ0 - 4.8, x0 + X + s * 1.6 + .1, FZ0, zone); }
  for (let i = 0; i < 10; i++) L.push(part(rbox(2.9, .27 * (i + 1), .44, .03), W, { p: [X, .135 * (i + 1), FZ0 - .55 - i * .42] }), part(rbox(1.4, .03, .46, .01), '#3a6ac0', { p: [X, .27 * (i + 1) + .01, FZ0 - .55 - i * .42] }), part(rbox(2.92, .05, .06, .02), LAITON, { p: [X, .27 * (i + 1) - .02, FZ0 - .34 - i * .42], k: 2 }));
  { const p = panneau(ETAGEF[n + 1], 2.6); p.position.set(X, 3.36, FZ0 + .43); g.add(p); const h = glow('#ffe0a0', 4, .45); h.position.set(X, 2, FZ0 - 2); g.add(h); const t = panneau(F.t, 5); t.position.set(X > 4 ? X - 6 : X < -4 ? X + 6 : -8, 3.3, FZ0 + .14); g.add(t); const s = panneau(pick2(seeded(n), ['QUATRE-VINGT-DIX DEGRÉS, OU DEHORS', 'INTERDIT DE SE PENCHER']), 5.4); s.position.set(X > 4 ? X - 14.5 : 8, 3.3, FZ0 + .14); g.add(s); }
  for (let r = 0; r < FR; r += 2) for (const s of [-1, 1]) L.push(part(cyl(.12, .16, 2.3, 12), LAITON, { p: [s * (l / 2 - .05), 1.15, cZ(r)], k: 2 }), part(new THREE.OctahedronGeometry(.24), '#bfe6ff', { p: [s * (l / 2 - .05), 2.45, cZ(r)] }));
  g.add(mesh(L)); F.gates.forEach(q => { // les portes
    const h = q.s === 'h', x = cX(q.c) + (h ? 0 : CEL / 2), z = cZ(q.r) + (h ? CEL / 2 : 0), m = mesh([...(n === 1 ? [part(rbox(2.6, 2, .26, .05), ['#7a4a35', '#c98a5c'], { p: [0, 1, 0] }), ...[-.87, 0, .87].map(a => part(rbox(.05, 1.96, .3, .01), '#5f3424', { p: [a, 1, 0] })), ...[-1, 1].map(a => part(rbox(3.1, .2, .16, .03), ACIER, { p: [0, 1, a * .2], r: [0, 0, a * .62], k: 2 })), part(cyl(.2, .2, .56, 18), CUIVRE, { p: [0, 1, 0], r: [Math.PI / 2, 0, 0], k: 2 })] : n === 3 ? [part(rbox(2.6, 1.75, .26, .05), ['#7a4a35', '#c98a5c'], { p: [0, .87, 0] }), part(rbox(.3, .3, .32, .05), LAITON, { p: [.95, .8, 0], k: 2 })] : [0, 1, 2, 3, 4, 5].map(i => part(cyl(.06, .06, 1.7, 10), '#6a6a80', { p: [-1.25 + i * .5, .85, 0], k: 2 }))), ...[.3, 1.45].map(y => part(rbox(2.8, .13, .3, .03), LAITON, { p: [0, y, 0], k: 2 }))]); m.position.set(x0 + x, 0, z); m.rotation.y = h ? 0 : Math.PI / 2; q.m = m; q.col = rect(x0 + x - (h ? 1.6 : .2), z - (h ? .2 : 1.6), x0 + x + (h ? 1.6 : .2), z + (h ? .2 : 1.6), zone); m.position.x -= x0; g.add(m); const J = mesh([-1, 1].map(s => part(rbox(.5, 2.1, .56, .06), CUIVRE, { p: [s * 1.5, 1.05, 0], k: 2 }))); J.position.copy(m.position); J.rotation.y = m.rotation.y; g.add(J);
    if (n === 3) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const t = new THREE.CanvasTexture(cv), p = new THREE.Mesh(new THREE.PlaneGeometry(2.7, .675), new THREE.MeshBasicMaterial({ map: t })); p.position.set(m.position.x, 2.25, z + .1); p.rotation.x = -.35; g.add(p); q.pan = p; q.ecrit = () => { const k = cv.getContext('2d'); k.fillStyle = '#fffbe9'; k.fillRect(0, 0, 512, 128); k.strokeStyle = LAITON; k.lineWidth = 10; k.strokeRect(5, 5, 502, 118); k.fillStyle = '#2a2470'; k.font = '700 50px Fredoka,sans-serif'; k.textAlign = 'center'; k.fillText(q.d.L.map(([, v]) => fr(v)).join('  ·  '), 256, 82, 470); t.needsUpdate = true; }; }
  });
  return g;
}
function buildFort() {
  const S = {}, met = (g, L, x, z) => { const m = mesh(L); m.position.set(x, 0, z); g.add(m); return m; }; for (let n = 1; n < 5; n++) { const g = etageFort(n); S['fort' + n] = { group: g, anime: () => Fort.anims.forEach(f => f(n, TIME.value)) }; }
  const g1 = S.fort1.group, g2 = S.fort2.group, g4 = S.fort4.group;
  Fort.cles = SPOTF.cles.map(([c, r]) => { const m = met(g1, [part(tore(.27, .08, 24), LAITON, { p: [0, 1.5, 0], k: 2 }), part(cyl(.07, .07, .95, 12), LAITON, { p: [0, .78, 0], k: 2 }), part(rbox(.32, .11, .1, .02), LAITON, { p: [.18, .38, 0], k: 2 }), part(rbox(.24, .11, .1, .02), LAITON, { p: [.14, .6, 0], k: 2 })], cX(c), cZ(r)), h = glow('#ffd75e', 3, .55); h.position.y = 1; m.add(h); return m; });
  { const m = met(g1, [part(rbox(1.8, 2.6, .3, .08), LAITON, { p: [0, 1.3, -.6], k: 2 }), part(rbox(1.5, .16, 1.2, .04), ['#4a5a90', '#9fb0e0'], { p: [0, .1, 0] }), ...[-1, 1].map(s => part(cyl(.05, .05, 2.4, 10), ACIER, { p: [s * .7, 1.2, .5], k: 2 })), part(engrenage(.45, .14, 12), CUIVRE, { p: [0, 2.7, -.45], k: 2 })], cX(3), FZ1 - .8); m.rotation.y = 0; }
  // statues et leur ombre peinte au sol
  Fort.statues = SPOTF.statues.map(([c, r], i) => { const x = cX(c), z = cZ(r) - .5, o = makeAny(['groinalpin', 'groinalpin', 'garde'][i]), gr = new THREE.Color('#aab4d8'); o.root.traverse(q => { if (q.isMesh && q.material.isMeshToonMaterial) q.material = toonMat({ color: '#8f9ac4' }); }); o.update(0); o.root.position.set(x, .7, z); o.root.scale.multiplyScalar(.95); g2.add(o.root); met(g2, [part(rbox(1.1, .7, 1.1, .06), PIERRE, { p: [0, .35, 0] }), part(rbox(1.2, .12, 1.2, .03), LAITON, { p: [0, .7, 0], k: 2 })], x, z); circ(xF(2) + x, z, .65, 'fort2'); const om = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .7), new THREE.MeshBasicMaterial({ color: '#4a3a5a', transparent: true, opacity: .35, depthWrite: false })); om.rotation.x = -Math.PI / 2; om.position.set(x + (c ? -1 : 1) * .9, .02, z); g2.add(om); const h = glow('#ffd75e', 4, .8); h.position.set(x, 1.6, z); g2.add(h); return h; });
  // leviers et bouts de rails
  Fort.leviers = SPOTF.leviers.map(([c, r]) => { const x = cX(c), z = cZ(r) - .6, m = met(g4, [part(rbox(.9, .5, .7, .06), ACIER, { p: [0, .25, 0], k: 2 }), part(engrenage(.26, .1, 10), LAITON, { p: [0, .4, .36], k: 2 })], x, z), b = mesh([part(cyl(.05, .05, 1.1, 10), LAITON, { p: [0, .55, 0], k: 2 }), part(sph(.14, 14, 10), '#e8574f', { p: [0, 1.12, 0] })]); b.position.set(x, .45, z); g4.add(b); m.bras = b; circ(xF(4) + x, z, .5, 'fort4'); const T = []; for (const s of [-.5, .5]) T.push(part(box(2.4, .06, .08), '#a8a8bc', { p: [0, .04, 1.1 + s * .7] })); for (let i = -3; i <= 3; i++) T.push(part(rbox(.16, .05, 1.1, .02), '#8a5a42', { p: [i * .36, .02, 1.1] })); met(g4, T, x, z); return m; });
  S.fort5 = { group: salleBoss(), anime: () => Fort.cristal.update(TIME.value) }; Fort.anims.push((n, t) => { if (n === 1) Fort.cles.forEach((m, i) => { m.position.y = .15 + Math.sin(t * 2.4 + i) * .1; m.rotation.y = t * 1.6; }); }); scene.add(...Object.values(S).map(s => s.group)); return S;
}
/* Mur du dernier étage et décor du combat : équerre géante, bannières, mires */
function murFort(L, l, z, h = 5) {
  const W = TEINTEF[5]; L.push(part(box(l, h, .4), W, { p: [0, h / 2, z] }), part(rbox(l, .9, .6, .05), ['#22326e', '#4a62b0'], { p: [0, .45, z + .1] }), part(rbox(l, .16, .66, .03), LAITON, { p: [0, .95, z + .1], k: 2 }), part(rbox(l, .36, .7, .06), LAITON, { p: [0, h, z + .1], k: 2 })); const e = h / 5, y = h * .3;
  L.push(part(rbox(.3 * e, 2.8 * e, .2, .04), CUIVRE, { p: [-1.9 * e, y + 1.4 * e, z + .35], k: 2 }), part(rbox(4.1 * e, .3 * e, .2, .04), CUIVRE, { p: [0, y, z + .35], k: 2 }), part(rbox(.3 * e, 4.7 * e, .2, .04), CUIVRE, { p: [.02 * e, y + 1.38 * e, z + .35], r: [0, 0, .96], k: 2 }), part(rbox(.7 * e, .12, .24, .02), '#fff6dc', { p: [-1.4 * e, y + .62 * e, z + .38] }), part(rbox(.12, .55 * e, .24, .02), '#fff6dc', { p: [-1.1 * e, y + .36 * e, z + .38] }));
}
function salleBoss() {
  const g = new THREE.Group(), n = 5, x0 = xF(5), L = [], W = TEINTEF[5]; g.position.x = x0; g.add(solFort(5, 17, 16, (k, w, h, u) => { k.save(); k.translate(w / 2, h * .36); k.fillStyle = '#22326e'; k.beginPath(); k.arc(0, 0, u * 3.5, 0, 7); k.fill(); k.strokeStyle = '#e8b84a'; k.lineWidth = u * .12; k.stroke(); k.strokeStyle = '#dfe9ff'; k.lineWidth = u * .08; for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, r = i % 9 ? 3 : 2.5; k.beginPath(); k.moveTo(Math.cos(a) * r * u, Math.sin(a) * r * u); k.lineTo(Math.cos(a) * 3.3 * u, Math.sin(a) * 3.3 * u); k.stroke(); } k.strokeStyle = '#ffd75e'; k.lineWidth = u * .16; k.beginPath(); k.moveTo(0, -2.2 * u); k.lineTo(0, 0); k.lineTo(2.2 * u, 0); k.stroke(); k.restore(); k.fillStyle = '#3a6ac0'; k.fillRect(w / 2 - u, h * .58, u * 2, h); }));
  murFort(L, 17, -7.9); for (const s of [-1, 1]) { L.push(part(box(.4, 5, 16), W, { p: [s * 8.4, 2.5, 0] })); for (const z of [-5, 0, 5]) L.push(part(rbox(.6, 4.4, .6, .06), LAITON, { p: [s * 8, 2.2, z], k: 2 }), part(new THREE.OctahedronGeometry(.32), '#bfe6ff', { p: [s * 8, 4.8, z] })); L.push(part(rbox(1.3, 3, .1, .02), '#3a6ac0', { p: [s * 5.6, 3, -7.6] }), part(new THREE.ConeGeometry(.42, .7, 3), '#fff', { p: [s * 5.6, 3.3, -7.52], r: [H1, Math.PI / 6, 0], s: [1, .1, 1] })); } L.push(part(rbox(2.6, .06, 1, .02), '#c02f52', { p: [0, .03, 7] }));
  g.add(mesh(L)); const t = panneau('LE BUREAU DES HAUTEURS', 4.6); t.position.set(0, 4.55, -7.4); g.add(t); const r = Fort.cristal = makeCrystal(); r.position.set(-6.4, 0, 4.4); g.add(r); circ(x0 - 6.4, 4.4, .5, 'fort5'); for (const s of [-1, 1]) { const h = glow('#8fd0ff', 5, .35); h.position.set(s * 6, 3, -6); g.add(h); } return g;
}
ARENES.fort = () => {
  const s = new THREE.Scene(), L = []; s.background = new THREE.Color('#1a2348'); s.fog = new THREE.Fog('#1a2348', 24, 62); const f = solFort(5, 64, 40, (k, w, h, u) => { k.translate(w / 2, h / 2); for (const [r, c] of [[6.4, '#e8b84a'], [6.2, '#22326e'], [5.4, '#3a56a8'], [5.2, '#4a68c0']]) { k.fillStyle = c; k.beginPath(); k.ellipse(0, 0, r * u, r * u * .56, 0, 0, 7); k.fill(); } }); s.add(f); murFort(L, 64, -9, 9);
  for (const x of [-22, -15, -8.5, 8.5, 15, 22]) L.push(part(rbox(1, 8, 1, .08), LAITON, { p: [x, 4, -8.2], k: 2 }), part(new THREE.OctahedronGeometry(.6), '#bfe6ff', { p: [x, 8.9, -8] })); for (const x of [-18.5, -11.8, 11.8, 18.5]) L.push(part(rbox(2.6, 5, .14, .03), '#3a6ac0', { p: [x, 5, -8.6] }), part(new THREE.ConeGeometry(.9, 1.5, 3), '#fff', { p: [x, 5.4, -8.45], r: [H1, Math.PI / 6, 0], s: [1, .06, 1] })); s.add(mesh(L));
  for (const x of [-9, 9]) { const h = glow('#8fd0ff', 9, .3); h.position.set(x, 5, -6.5); s.add(h); } s.add(new THREE.HemisphereLight('#ffffff', '#93a5da', .72)); const d = new THREE.DirectionalLight('#eaf2ff', .38); d.position.set(-1, 11, 12); d.castShadow = true; d.shadow.mapSize.set(OMBRE, OMBRE); Object.assign(d.shadow.camera, { left: -12, right: 12, top: 12, bottom: -10, near: 1, far: 40 }); d.shadow.bias = -.0006; d.shadow.normalBias = .03; s.add(d); s.fx = new Particles(s); return s;
};
function addFort() {
  const o = (n, x, z, r, h, prompt, talk, on) => npcs.push({ x: xF(n) + x, z, zone: 'fort' + n, r, h, prompt, talk, on }); npcs.push({ x: LM.fort[0], z: LM.fort[1] + 3 + OZ, zone: 'monts', r: 2.2, h: 3, prompt: 'Entrer', talk: entreFort }); [1, 2, 3, 4].forEach(n => traceLaby(FORT[n]));
  SPOTF.cles.forEach(([c, r], i) => o(1, cX(c), cZ(r), 1.5, 1.9, 'Prendre la clé', () => prendCle(i), () => !faitF('F1p' + (i + 1)) && !faitF('F1g' + (i + 1)))); o(1, cX(3), FZ1 - .8, 1.7, 3, 'Monte-charge', treuilFort);
  for (const n of [1, 3]) FORT[n].gates.forEach(g => o(n, cX(g.c), cZ(g.r) + CEL / 2, 1.5, 2.2, n === 1 ? 'Ouvrir la porte' : 'Examiner', () => n === 1 ? porteACle(g) : porteEquerre(g), () => !faitF(g.cle)));
  FORT[2].gates.forEach(g => o(2, cX(g.c) + CEL / 2, cZ(g.r), 1.5, 2.2, 'Grille', () => talk([[null, 'Trois serrures en forme de statue. Il faut {allumer les trois statues} de l’étage.']]), () => !faitF('F2g'))); FORT[4].gates.forEach(g => o(4, cX(g.c), cZ(g.r) + CEL / 2, 1.5, 2.2, 'Grille', () => talk([[null, 'Un wagonnet bloque le passage. Il partira quand {deux aiguillages} seront bien réglés.']]), () => !faitF('F4g')));
  SPOTF.statues.forEach(([c, r], i) => o(2, cX(c), cZ(r) - .5, 1.9, 2.9, 'Mesurer', () => statueF(i), () => !faitF('F2s' + i) && !faitF('F2g'))); SPOTF.leviers.forEach(([c, r], i) => o(4, cX(c), cZ(r) - .6, 1.8, 2, 'Examiner', () => levier(i), () => !faitF('F4g') && Fort.q4[i] && !Fort.q4[i].mis));
  o(5, -6.4, 4.4, 1.8, 2.7, 'Cristal', () => useCrystal({ position: new V3(xF(5) - 6.4, 0, 4.4) })); npc('hypotenie', 'hypotenie', xF(5), -4.6, { zone: 'fort5', on: () => (G.m2 || 0) <= 9, talk: null });
}
/* Remet le fort en accord avec l'avancement */
function appliqueFort() {
  for (let n = 1; n < 5; n++) traceLaby(FORT[n]).gates.forEach(g => { const seul = n === 3 ? ((FORT[3].choisie || {})[g.cle] === undefined ? g.c === 4 || g.c === 3 : FORT[3].choisie[g.cle] === g.i) : true; g.ouverte = faitF(g.cle) && seul; if (g.m) { g.m.position.y = g.ouverte ? -2.6 : 0; g.m.visible = !g.ouverte; g.col.off = g.ouverte; if (g.pan) g.pan.visible = !faitF(g.cle); } }); if (!Fort.statues) return;
  if (!FORT[3].gates.values().next().value.d) ['F3g1', 'F3g2'].forEach(tirePortes); if (!Fort.q4.length) tireRails(); Fort.cles.forEach((m, i) => { m.visible = !faitF('F1p' + (i + 1)) && !faitF('F1g' + (i + 1)); }); Fort.statues.forEach((h, i) => { h.visible = faitF('F2s' + i) || faitF('F2g'); }); Fort.leviers.forEach((m, i) => { m.bras.rotation.z = Fort.q4[i].mis || faitF('F4g') ? -.7 : .7; });
}
