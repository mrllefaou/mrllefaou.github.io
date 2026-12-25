'use strict';
/* ---------- La Chambre des Notes : le donjon du Monde 5 ----------
   Trois étages, puis les deux sœurs.
     chambre1  les socles   : des nombres en désordre, un pilier par nombre ; il faut se placer devant la médiane
     chambre2  la balance   : porter la caisse qui donne la bonne moyenne aux quatre poids du plateau
     chambre3  les tiroirs  : un prix de départ, deux évolutions ; le bon tiroir contient une moitié de clé
     chambre4  le bureau    : cristal de repos, puis Moyenne et Médiane
   L'avancement est gardé dans G.donjon, avec des clés en « C ». */
const xC = n => 2700 + n * 60, dansChambre = z => z.startsWith('chambre'), faitC = k => (G.m5 || 0) >= 10 || !!G.donjon[k];
[1, 2, 3, 4].forEach(n => { SALLES['chambre' + n] = { x: xC(n), dx: n < 4 ? 8.4 : 7.8, z0: n < 4 ? -11.8 : -6.6, z1: 7.4, monde: 5, dehors: 'bazar', sortie: () => L5(LB.palais[0], LB.palais[1] + 6.6), fond: '#2a1220', zoom: 1.06 }; if (n > 1) SALLES['chambre' + n].vers = () => ['chambre' + (n - 1), xC(n - 1), -5.4]; });
SALLES.auberge5 = { x: 2690, dx: 6.6, z0: -3.6, z1: 4.6, monde: 5, dehors: 'bazar', sortie: () => L5(LB.auberge[0], LB.auberge[1] + 3.7), fond: '#3a1a24', zoom: .88 };
SALLES.comptoir = { x: 2724, dx: 6, z0: -3.5, z1: 4.6, monde: 5, dehors: 'bazar', sortie: () => L5(LB.comptoir[0], LB.comptoir[1] + 3.6), fond: '#1f3a3a', zoom: .86 };
const marchesChambre = (x, z) => z > ESCALIER || x > xC(3) + 20 || x < xC(1) - 20 ? 0 : clamp(Math.ceil((ESCALIER - z) / .42) * .27, 0, 2.7), PALIERS_C = ['', 'REZ-DE-CHAUSSÉE', 'ÉTAGE 1', 'ÉTAGE 2', 'BUREAU DES SŒURS'], nomPalierC = n => PALIERS_C[n][0] + PALIERS_C[n].slice(1).toLowerCase();
CHESTS.push(...LB.coffres.map(([x, z], i) => ['b' + (i + 1), x, z + OB, [{ item: 'ether', q: 4 }, { gear: 'sabliere', q: 1 }, { gold: 520 }, { gear: 'burnous', q: 3 }, { gear: 'cimeterre', q: 1 }, { gold: 280 }, { item: 'brioche', q: 3 }, { item: 'potion', q: 6 }, { gear: 'balance', q: 1 }, { gold: 360 }][i], 'bazar']),
  ['n1', 7.2, 4.8, { item: 'potion', q: 6 }, 'chambre1'], ['n2', -7.4, 4.8, { gear: 'tranchoir', q: 1 }, 'chambre2'], ['n3', 7.4, 4.6, { gear: 'diagramme', q: 1 }, 'chambre3'], ['n4', 6.4, 4.4, { item: 'plume', q: 3 }, 'chambre4']);
const PATROUILLES5 = { chambre1: [[4.4, 3.8, ['bleu', 'geloudore']]], chambre2: [[5.2, 3, ['camembert', 'histogrogne']]], chambre3: [[-5, 2.8, ['histogrand', 'bleu']]], chambre4: [] };

const SOCLES5 = [-6.3, -4.2, -2.1, 0, 2.1, 4.2, 6.3], CAISSES5 = [-5.4, -2.7, 2.7, 5.4], TIROIRS5 = [-6.7, -4.3, 4.3, 6.7];
const Chambre = {
  serie: null, poids: null, prix: null, porte: null, m: {}, penche: 0,
  rang(p, n) { let k = 0; while (k < n && G.donjon[p + (k + 1)]) k++; return k; },
  consigne(z) {
    if (z === 'chambre1' && !faitC('C1')) return `<small>Séries réussies : ${this.rang('C1s', 3)} sur 3</small>Un nombre par pilier, mais <b>en désordre</b>. Choisis celui de <b>la médiane</b>.`;
    if (z === 'chambre2' && !faitC('C2')) return `<small>Pesées réussies : ${this.rang('C2s', 3)} sur 3</small>${this.porte ? `Tu portes <b>${this.porte.v} kilos</b>. Pose la caisse sur la balance.` : `Sur le plateau : <b>${this.poids ? this.poids.L.join(' ; ') : ''}</b> kilos. Avec un dernier poids, la moyenne doit être <b>${this.poids ? this.poids.M : ''}</b>.`}`;
    if (z === 'chambre3' && !faitC('C3')) return G.donjon.C3s2 ? 'Les deux moitiés de la clé vont ensemble. <b>Ouvre la grille</b> de l’escalier.' : `<small>Moitiés de clé : ${this.rang('C3s', 2)} sur 2</small>Lis <b>le tableau</b>, calcule <b>le prix final</b>, puis ouvre le tiroir qui porte ce prix.`; return '';
  },
  maj(dt, p, zone) {
    if (this.porte) { const m = this.porte.m; m.position.set(p.x - xC(2), p.y + 2.1, p.z); m.rotation.y = player.root.rotation.y; } const n = dansChambre(zone) ? +zone.slice(7) : 0; if (n === 2 && this.m.fleau) { const f = this.m.fleau; f.rotation.z = damp(f.rotation.z, faitC('C2') ? 0 : this.penche, 4, dt); for (const q of this.m.plateaux) q.rotation.z = -f.rotation.z; } if (!n || G.busy) return;
    if (n < 4 && p.z < ESCALIER - 1.4) event(() => monteChambre(n + 1, true)); else if (n === 4 && G.m5 === 9 && p.z < -1.2) event(bossChambre);
  }
};

/* ----- Monter, descendre ----- */
async function monteChambre(n, aPied) {
  Son.joue('ok'); if (aPied) { const p = player.root.position, x = p.x, z = p.z; player.want = Math.PI; player.speed = 4; G.focus = { x: xC(n - 1), z: ESCALIER + .8, zoom: .85 }; await tween(.8, u => { p.x = lerp(x, xC(n - 1), Math.min(1, u * 2)); p.z = lerp(z, ESCALIER - 4, u); }); player.speed = 0; G.focus = null; }
  if (Chambre.porte) lacheCaisse(); G.donjon['Cv' + n] = 1; await warp('chambre' + n, xC(n), 5.2); toast(`<b>${nomPalierC(n)}</b>`, 1.8); if (G.m5 === 9) await voixChambre(n); save();
}
/* Les deux sœurs parlent par un tuyau de cuivre, d'étage en étage */
async function voixChambre(n) {
  if ((G.donjon.Cvu || 0) >= n) return; G.donjon.Cvu = n; await talk([
    [[null, 'Deux voix sortent d’un tuyau de cuivre.'], ['moyenne', 'Trois visiteurs. Tendez le front. On va vous noter.', 'angry'], [null, 'Derrière une grille, des habitants baissent la tête. Un chiffre est écrit à l’encre sur leur front : 2, 4, 3.'], ['mediane', 'Ceux-là sont en dessous du milieu. On les garde ici.', 'normal'], ['pip', 'On va vous sortir de là. Tous.', 'angry'], ['fen', 'Des nombres en désordre, et un pilier pour chacun. La {médiane}, c’est celui qui a autant de piliers plus petits que de piliers plus grands.', 'normal']],
    [['mediane', 'Ils ont trouvé le milieu. Enferme deux villageois de plus.', 'angry'], ['moyenne', 'Trois. Ça fera un compte rond.', 'normal'], ['mira', 'Vite, une balance ! Il faut que la {moyenne} tombe juste.', 'angry'], ['fen', 'Moyenne fois nombre de poids, ça donne {le total à atteindre}.', 'normal']],
    [['moyenne', 'Un boulanger a eu 9 sur 20. Il a pleuré. J’ai mis 8.', 'normal'], ['mediane', 'Quatre tiroirs. Trois mauvaises réponses. Une cage est prête.', 'angry'], ['fen', 'Deux évolutions de suite. {On ne les additionne pas}, on multiplie deux fois.', 'normal']],
    [['pip', 'Deux bureaux, deux chaises, deux tasses.', 'normal'], ['mira', 'Et un mur entier de noms, avec une note à côté. Il y a même des bébés.', 'surprise']]][n - 1], equipeA()); save();
}
async function entreChambre() { if (G.m5 < 9) return; Son.joue('ok'); await warp('chambre1', xC(1), 5.2); if (G.m5 === 9) await voixChambre(1); }
async function treuilChambre() {
  const T = [2, 3, 4].filter(n => faitC('Cv' + n)); if (!T.length) { Son.joue('non'); return talk([[null, 'Un ascenseur à contrepoids. Il ne va qu’aux étages déjà visités à pied.']]); } const i = await ask('Prendre l’ascenseur ?', [...T.map(nomPalierC), 'Non']); if (i >= 0 && i < T.length) await monteChambre(T[i]);
}
async function ouvreChambre(n) { G.donjon['C' + n] = 1; const g = Chambre.m['g' + n]; Son.joue('boum'); G.quake = .4; G.focus = { x: xC(n), z: ESCALIER + .5, zoom: .9 }; await wait(.5); await tween(1, u => { g.position.y = -3.2 * u; }, E.io); appliqueChambre(); await wait(.3); G.focus = null; toast('<b>L’escalier est ouvert.</b>', 2.6); save(); }
async function grilleChambre(n) { if (n === 3 && G.donjon.C3s2) return ouvreChambre(3); Son.joue('non'); await talk([[null, ['', 'La grille s’ouvrira quand tu auras trouvé {trois médianes}.', 'La grille s’ouvrira après {trois pesées justes}.', 'Une serrure en deux parties. Il faut {les deux moitiés de la clé}.'][n]]]); }

/* ----- Salle 1 : la médiane des piliers ----- */
function tireSerie() {
  const k = Math.min(7, 5 + 2 * Math.min(1, Chambre.rang('C1s', 3) + (facile() ? -1 : 0) > 0 ? 1 : 0)), c = k >> 1; let L; do L = Array.from({ length: k }, () => ri(3, 30)); while (new Set(L).size < k || L[c] === med(L) || Math.abs(moy(L) - med(L)) < .6); Chambre.serie = L; poseSerie();
}
function poseSerie() {
  const L = Chambre.serie, M = Chambre.m.piliers; if (!M) return; const d = (7 - L.length) / 2, ok = faitC('C1'); M.forEach((m, i) => { const v = L[i - d], on = v !== undefined; m.visible = on; m.col.off = !on; if (on) { m.barre.scale.y = .25 + v / 30 * 2.1; ecritBloc(m, String(v)); m.lueur.visible = ok && v === med(L); } });
}
async function choisitPilier(i) {
  const L = Chambre.serie, v = L[i - (7 - L.length) / 2], M = med(L), c = await ask(`Ce pilier porte le nombre ${v}. Est-ce la médiane ?`, [`Oui, la médiane est ${v}`, 'Relire la leçon', 'Non']); if (c === 1) return lecon(3, MONDE5); if (c !== 0) return; const ok = v === M, T = trie(L); Maths.note('mediane', ok);
  const q = { fam: 'mediane', q: `Les nombres des piliers : ${liste5(L)}<br>Quelle est la médiane ?`, type: 'num', ans: [M], conf: [], indice: '', sol: () => `On range : ${T.map(w => w === M ? bon5(w) : w).join(' ; ')}.<br>${T.length} nombres : celui du milieu est ${bon5(M)}.` };
  if (!ok) { Son.joue('non'); await peine(); await solution(q, `Avant ${v}, il y a ${T.indexOf(v)} nombre${T.indexOf(v) > 1 ? 's' : ''} plus petit${T.indexOf(v) > 1 ? 's' : ''}, et après, ${T.length - 1 - T.indexOf(v)}. Il en faut autant des deux côtés.`); return tireSerie(); }
  const n = Chambre.rang('C1s', 3) + 1; G.donjon['C1s' + n] = 1; Son.joue('juste'); fx.burst(new V3(xC(1) + SOCLES5[i], 1.6, -3.4), { n: 30, color: ['#ffd75e', '#fff'], shape: 1, s: .45, speed: 4, up: 3 }); if (n > 2) return ouvreChambre(1); toast(`Médiane trouvée : <b>${n} sur 3</b>`); await wait(.5); tireSerie(); save();
}

/* ----- Salle 2 : la balance ----- */
function tirePoids() {
  const d = donnePoids(Chambre.rang('C2s', 3) && !facile() ? 3 : 2), P = new Set([d.x]); for (const v of [d.M, d.x + 3, d.x - 3, d.M * d.k - somme(d.L), d.x + 5, d.x + 2, d.x + 7]) if (P.size < 4 && v > 0 && v < 40) P.add(v); Chambre.poids = d; Chambre.caisses = melange([...P]); lacheCaisse();
}
function lacheCaisse() {
  Chambre.porte = null; const d = Chambre.poids; (Chambre.m.caisses || []).forEach((m, i) => { ecritBloc(m, `${Chambre.caisses[i]} kg`); m.position.set(CAISSES5[i], 0, 1.7); m.rotation.y = 0; m.visible = !faitC('C2'); }); Chambre.penche = .16; if (Chambre.m.note) { ecritBloc(Chambre.m.note, `Moyenne : ${d.M} kg`); Chambre.m.charges.forEach((m, i) => { m.visible = i < d.L.length || i === 3 && faitC('C2'); ecritBloc(m, i < d.L.length ? `${d.L[i]}` : `${d.x}`); }); }
}
function prendCaisse(i) { lacheCaisse(); Chambre.porte = { v: Chambre.caisses[i], i, m: Chambre.m.caisses[i] }; Son.joue('ok'); }
async function balance5() {
  const d = Chambre.poids, e = Chambre.porte, q = qPoids(3, d), c = await ask(`Sur le plateau : ${d.L.join(' ; ')} kilos. Moyenne voulue pour ${d.k + 1} poids : ${d.M} kilos.`, [e ? `Poser la caisse de ${e.v} kilos` : 'Aucune caisse en main', 'Calculer le poids qui manque', 'Relire la leçon', 'Partir']); if (c === 2) return lecon(2, MONDE5);
  if (c === 1) { if (await Maths.pose(q, { total: 1, titre: 'La balance' }) === 'ok') toast(`Il faut la caisse de <b>${d.x} kilos</b>.`, 3); return; } if (c !== 0) return; if (!e) { Son.joue('non'); return toast('Prends d’abord une caisse, devant la balance.'); }
  const ok = e.v === d.x; Maths.note('moyenne', ok); e.m.visible = false; Chambre.porte = null; const h = Chambre.m.charges[3]; ecritBloc(h, String(e.v)); h.visible = true; Son.joue('coup'); Chambre.penche = ok ? 0 : e.v > d.x ? -.17 : .1; await wait(1);
  if (!ok) { Son.joue('boum'); G.quake = .3; await peine(); await solution(q, `Avec ${e.v} kilos, la moyenne serait ${fr(dix((somme(d.L) + e.v) / (d.k + 1)))} kilos${Number.isInteger((somme(d.L) + e.v) / (d.k + 1) * 10) ? '' : ' environ'}.`); return tirePoids(); }
  const n = Chambre.rang('C2s', 3) + 1; G.donjon['C2s' + n] = 1; Son.joue('juste'); fx.burst(new V3(xC(2), 2.4, -3.6), { n: 30, color: ['#ffd75e', '#fff'], shape: 1, s: .45, speed: 4, up: 2 }); await wait(.4); if (n > 2) return ouvreChambre(2); toast(`Pesée juste : <b>${n} sur 3</b>`); tirePoids(); save();
}

/* ----- Salle 3 : les tiroirs ----- */
function tirePrix() {
  let P, a, b, s, t, F, L; do { P = ri(2, 10) * 20; a = pick([10, 20, 25, 50]); b = pick([10, 20, 25, 50]); s = Chambre.rang('C3s', 2) ? -1 : 1; t = Math.random() < .6 ? -1 : 1; if (s < 0 && t < 0 && a + b > 90) t = 1; const A = P * (1 + s * a / 100), n = P * (1 + (s * a + t * b) / 100); F = A * (1 + t * b / 100); L = [F, n, A, P * (1 + t * b / 100), P].map(r3); } while (!L.every(v => rond5(v) && v > 0) || new Set(L.slice(0, 4)).size < 4); Chambre.prix = { P, a, b, s, t, F: L[0], L, T: melange(L.slice(0, 4)) }; posePrix();
}
const evol5 = (s, p) => `${s > 0 ? '+' : '−'} ${p} %`;
function posePrix() { const d = Chambre.prix, m = Chambre.m; if (!m.ardoise) return; ecritArdoise(m.ardoise, [`Prix de départ : ${d.P} écus`, `Le matin : ${evol5(d.s, d.a)}`, `Le soir : ${evol5(d.t, d.b)}`, 'Prix final ?']); m.tiroirs.forEach((q, i) => ecritBloc(q, `${d.T[i]} écus`)); m.cles.forEach((c, i) => { c.visible = Chambre.rang('C3s', 2) > i && !faitC('C3'); }); }
function qTiroir() {
  const { P, a, b, s, t, F, L } = Chambre.prix, x = r3(1 + s * a / 100), y = r3(1 + t * b / 100); return { fam: 'depart', q: `Le matin, un objet coûte <b>${ecus(P)}</b>. Son prix ${verbe5(s)} de <b>${a} %</b>, puis il ${verbe5(t)} de <b>${b} %</b>.<br>Quel est son prix final ?`, type: 'num', reste: '=', ans: [F], conf: autres(F, [[L[1], 'On n’additionne pas les pourcentages : le second se calcule sur le <b>nouveau</b> prix.'], [L[2], 'C’est le prix après la première évolution. Il reste la seconde.'], [L[3], 'Tu as oublié la première évolution.'], [P, 'Les deux évolutions ne s’annulent pas.']]), dis: [F + 10, F + 5], indice: `On multiplie par ${fr(x)}, puis par ${fr(y)}.`, sol: () => `${P} × ${fr(x)} = ${fr(L[2])}, puis ${fr(L[2])} × ${fr(y)} = ${bon5(ecus(F))}.` };
}
async function tableauChambre() { const c = await ask('Le tableau : que veux-tu faire ?', ['Relire l’énoncé', 'Revoir la leçon', 'Partir']); if (c === 1) return lecon(4, MONDE5); if (c === 0) await page('Le tableau', `<p>${qTiroir().q}</p><p><b>Ouvre le tiroir qui porte ce prix.</b></p>`, 'J’y vais'); }
async function tiroir5(i) {
  const d = Chambre.prix, v = d.T[i], c = await ask(`Tiroir « ${v} écus ». L’ouvrir ?`, ['Oui', 'Relire l’énoncé', 'Relire la leçon', 'Non']); if (c === 2) return lecon(4, MONDE5); if (c === 1) return page('Le tableau', `<p>${qTiroir().q}</p>`, 'J’y vais'); if (c !== 0) return; const q = qTiroir(), ok = v === d.F, m = Chambre.m.tiroirs[i]; Maths.note('depart', ok); Son.joue('coup'); await tween(.35, u => { m.position.z = m.z0 + .45 * u; }, E.out);
  if (!ok) { Son.joue('non'); fx.burst(new V3(xC(3) + TIROIRS5[i], 1.2, ESCALIER + 1.4), { n: 24, color: ['#c8b8a8', '#fff'], s: .5, speed: 3, up: 1 }); toast('Le tiroir est plein de vieilles factures.', 2); await peine(); const w = q.conf.find(k => k[0] === v); await solution(q, w ? w[1] : ''); m.position.z = m.z0; return tirePrix(); }
  const n = Chambre.rang('C3s', 2) + 1; G.donjon['C3s' + n] = 1; Son.joue('coffre'); fx.burst(new V3(xC(3) + TIROIRS5[i], 1.4, ESCALIER + 1.4), { n: 30, color: ['#ffd75e', '#fff'], shape: 1, s: .4, speed: 4, up: 3 }); toast(n > 1 ? 'Reçu : <b>la seconde moitié de la clé</b>' : 'Reçu : <b>une moitié de clé</b>'); await wait(.7); m.position.z = m.z0; if (n < 2) tirePrix(); else posePrix(); save();
}

/* ----- Construction ----- */
function salleChambre(n) {
  const g = new THREE.Group(), x0 = xC(n), zone = 'chambre' + n, W = [0, ['#9a4a34', '#d08a60'], ['#1f6a70', '#6fb8b4'], ['#8a5a1f', '#d8a860'], ['#6a2434', '#b0605a']][n], T = [0, ['#ecd2b0', '#dcbe98'], ['#d8e4d4', '#c2d4c6'], ['#efdcae', '#e0c892'], ['#e6c4ac', '#d6b098']][n], L = [], l = n < 4 ? 17.6 : 16.4; g.position.x = x0;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(l, 15.4), new THREE.MeshToonMaterial({ gradientMap, map: canvasTex(1100, 960, (k, w, h) => { const S = 60; for (let j = 0; j < 17; j++) for (let i = 0; i < 19; i++) { k.fillStyle = T[(i + j) % 2]; k.fillRect(i * S, j * S, S - 1, S - 1); } k.save(); k.translate(w / 2, h * .58); let a = -Math.PI / 2; for (const [q, c] of [[[1]], [[.25, '#e8b04a'], [.35, '#c0483a'], [.4, '#2f8f8a']], [[.5, '#2f8f8a'], [.5, '#e8b04a']], [[.2, '#c0483a'], [.3, '#e8b04a'], [.5, '#2f8f8a']], [[.5, '#e8a030'], [.5, '#2f94a0']]][n]) { k.globalAlpha = .55; k.beginPath(); k.moveTo(0, 0); k.arc(0, 0, 250, a, a + q * 6.2832); k.closePath(); k.fillStyle = c; k.fill(); k.globalAlpha = 1; k.strokeStyle = '#fff3d8'; k.lineWidth = 7; k.stroke(); a += q * 6.2832; } k.restore(); }) })); f.rotation.x = -H1; f.position.z = .2; f.receiveShadow = true; g.add(f);
  for (const s of [-1, 1]) L.push(part(box(.4, 4.6, 15.4), W, { p: [s * l / 2, 2.3, .2] }), part(rbox(.6, .24, 15.4, .05), LAITON, { p: [s * l / 2, 4.6, .2], k: 2 })); L.push(part(rbox(2.6, .06, 1, .02), '#c0483a', { p: [0, .03, 7] }));
  if (n < 4) {
    for (const s of [-1, 1]) { const w = l / 2 - 1.6, x = s * (1.6 + w / 2); L.push(part(box(w, 4.6, .4), W, { p: [x, 2.3, ESCALIER - .1] }), part(rbox(w, .8, .56, .04), '#4a1f28', { p: [x, .4, ESCALIER - .05] }), part(rbox(w, .3, .6, .06), LAITON, { p: [x, 4.6, ESCALIER - .08], k: 2 }), part(rbox(.42, 3.4, .7, .08), LAITON, { p: [s * 1.6, 1.7, ESCALIER + .05], k: 2 }), part(box(.3, 5.8, 4.7), ['#3a1420', '#8a4a50'], { p: [s * 1.6, 2.9, ESCALIER - 2.65] })); rect(x0 + x - w / 2, ESCALIER - .4, x0 + x + w / 2, ESCALIER + .1, zone); rect(x0 + s * 1.6 - .1, ESCALIER - 5, x0 + s * 1.6 + .1, ESCALIER, zone); }
    L.push(part(box(3.6, 1.2, .4), W, { p: [0, 4.1, ESCALIER - .1] }), part(rbox(3.8, .7, .7, .08), LAITON, { p: [0, 3.5, ESCALIER + .05], k: 2 }), part(box(3.6, 7.2, .3), ['#3a1420', '#8a4a50'], { p: [0, 3.6, ESCALIER - 4.9] }), ...porteHaut(0, ESCALIER - 4.72)); for (let i = 0; i < 10; i++) L.push(part(rbox(2.9, .27 * (i + 1), .44, .03), W, { p: [0, .135 * (i + 1), ESCALIER - .25 - i * .42] }), part(rbox(1.4, .03, .46, .01), '#c0483a', { p: [0, .27 * (i + 1) + .01, ESCALIER - .25 - i * .42] }));
    const p = panneau(PALIERS_C[n + 1], 2.8); p.position.set(0, 3.5, ESCALIER + .43); g.add(p); const h = glow('#ffd090', 4, .45); h.position.set(0, 2, ESCALIER - 2); g.add(h);
    const B = []; for (let i = 0; i < 7; i++) B.push(part(cyl(.06, .06, 2.9, 10), '#8a6a70', { p: [-1.3 + i * .43, 1.45, 0], k: 2 })); for (const y of [.35, 2.3]) B.push(part(rbox(2.9, .14, .16, .03), LAITON, { p: [0, y, 0], k: 2 })); if (n === 3) B.push(part(rbox(.6, .7, .3, .08), LAITON, { p: [0, 1.3, .06], k: 2 }), part(cyl(.1, .1, .34, 14), '#3a1420', { p: [0, 1.38, .08], r: [H1, 0, 0] })); const m = Chambre.m['g' + n] = mesh(B); m.position.set(0, 0, ESCALIER + .1); g.add(m); m.col = rect(x0 - 1.6, ESCALIER - .1, x0 + 1.6, ESCALIER + .3, zone);
  }
  const met = (P, x, z, ry = 0) => { const m = mesh(P); m.position.set(x, 0, z); m.rotation.y = ry; g.add(m); return m; }, titre = (t, x = -5) => { const q = panneau(t, 3.6); q.position.set(x, 4.1, ESCALIER + .14); g.add(q); };
  if (n === 1) { // sept piliers, dont la hauteur suit le nombre
    titre('LE MILIEU'); Chambre.m.piliers = SOCLES5.map((x, i) => { const m = met([part(cyl(.72, .84, .3, 28), PIERRE, { p: [0, .15, 0] }), part(tore(.72, .05, 28), LAITON, { p: [0, .31, 0], r: [H1, 0, 0], k: 2 })], x, -3.6), b = m.barre = mesh([part(rbox(.8, 1, .6, .06), C_BARRES[i % 6], { p: [0, .5, -.1] })]), q = plaqueI(.92, .56, 170), h = m.lueur = glow('#ffe066', 3, .8); b.position.y = .3; q.position.set(0, .62, .42); q.rotation.x = -.25; h.position.set(0, 1.6, .4); m.add(b, q, h); m.plaque = q; m.col = circ(x0 + x, -3.6, .8, zone); return m; });
    met([part(rbox(1.8, 2.8, .3, .08), LAITON, { p: [0, 1.4, -.6], k: 2 }), part(rbox(1.5, .16, 1.2, .04), W, { p: [0, .1, 0] }), ...[-1, 1].map(s => part(cyl(.05, .05, 2.6, 10), ACIER, { p: [s * .7, 1.3, .5], k: 2 }))], -7.3, 5.4, .5); circ(x0 - 7.3, 5.2, .6, zone);
  }
  if (n === 2) { // la grande balance et ses quatre caisses
    titre('LE PARTAGE'); met([part(cyl(1, 1.25, .34, 32), PIERRE, { p: [0, .17, 0] }), part(cyl(.16, .24, 2.7, 16), LAITON, { p: [0, 1.6, 0], k: 2 }), part(sph(.26, 18, 14), CUIVRE, { p: [0, 3, 0], k: 2 })], 0, -3.8); circ(x0, -3.8, 1.2, zone); const F = Chambre.m.fleau = new THREE.Group(); F.position.set(0, 2.9, -3.8); F.add(mesh([part(rbox(5.8, .16, .16, .05), LAITON, { k: 2 })])); g.add(F);
    Chambre.m.plateaux = [-1, 1].map(s => { const q = new THREE.Group(); q.position.x = s * 2.75; q.add(mesh([...[-1, 1].map(a => part(cyl(.02, .02, 1.5, 6), ACIER, { p: [a * .5, -.7, 0], r: [0, 0, a * .72] })), part(cyl(1.2, .9, .16, 32), LAITON, { p: [0, -1.4, 0], k: 2 })])); F.add(q); return q; });
    Chambre.m.charges = [[-.62, .3], [.05, -.25], [.66, .3], [0, .62]].map(([x, z], i) => { const m = mesh([part(cyl(.27, .33, .52, 20), i === 3 ? '#e8574f' : ACIER, { p: [0, .26, 0], k: 2 }), part(tore(.12, .035, 14), LAITON, { p: [0, .58, 0], k: 2 })]), q = plaqueI(.5, .32, 170); q.position.set(0, .28, .34); m.add(q); m.plaque = q; m.position.set(x, -1.32, z); Chambre.m.plateaux[0].add(m); return m; }); { const m = mesh([part(rbox(1, 1, 1, .1), CUIVRE, { p: [0, .5, 0], k: 2 })]), q = Chambre.m.note = plaqueI(3.2, .62, 64); m.position.set(0, -1.32, 0); Chambre.m.plateaux[1].add(m); q.position.set(4.9, 3, ESCALIER + .2); g.add(q); }
    Chambre.m.caisses = CAISSES5.map((x, i) => { const m = met([part(rbox(.9, .8, .8, .05), M_BOIS, { p: [0, .4, 0] }), ...[-1, 1].map(s => part(rbox(.1, .84, .86, .02), LAITON, { p: [s * .34, .4, 0], k: 2 }))], x, 1.7), q = plaqueI(.78, .42, 110); q.position.set(0, .42, .44); m.add(q); m.plaque = q; return m; });
  }
  if (n === 3) { // quatre meubles à tiroirs, le tableau et les deux moitiés de la clé
    titre('LES TIROIRS'); Chambre.m.tiroirs = TIROIRS5.map((x, i) => { const z = ESCALIER + .75; L.push(part(rbox(1.9, 2.1, 1, .06), ['#7a4a2a', '#c08a58'], { p: [x, 1.05, z] }), part(rbox(2.1, .14, 1.2, .04), LAITON, { p: [x, 2.14, z], k: 2 }), ...[.35, 1.75].flatMap(y => [part(rbox(1.6, .46, .1, .03), '#d8a878', { p: [x, y, z + .5] }), part(sph(.07, 10, 8), LAITON, { p: [x, y, z + .58], k: 2 })])); rect(x0 + x - 1, z - .6, x0 + x + 1, z + .6, zone); const m = met([part(rbox(1.7, .62, .5, .04), '#f0cc98', { p: [0, 1.06, .2] }), part(rbox(.4, .07, .1, .02), LAITON, { p: [0, .86, .5], k: 2 })], x, z), q = plaqueI(1.3, .4, 62); q.position.set(0, 1.14, .47); m.add(q); m.plaque = q; m.z0 = z; return m; });
    const a = Chambre.m.ardoise = plaqueI(3.6, 1.9); a.position.set(5.4, 3.35, ESCALIER + .24); g.add(a); L.push(part(rbox(3.9, 2.2, .12, .06), M_BOIS, { p: [5.4, 3.35, ESCALIER + .16] }));
    Chambre.m.cles = [-1, 1].map(s => { const c = met([part(new THREE.TorusGeometry(.27, .08, 10, 20, Math.PI), LAITON, { p: [0, 1.5, 0], r: [0, 0, s < 0 ? H1 : -H1], k: 2 }), part(rbox(.07, .95, .13, .02), LAITON, { p: [s * .04, .78, 0], k: 2 })], s * .22, -4.6), h = glow('#ffd75e', 2.4, .5); h.position.y = 1; c.add(h); return c; });
  }
  if (n === 4) { // le bureau des deux sœurs : tout y est coupé en deux
    L.push(part(box(l, 5, .4), W, { p: [0, 2.5, -7.3] }), part(rbox(l, .3, .7, .06), LAITON, { p: [0, 5, -7.2], k: 2 }), part(rbox(l, .9, .56, .04), '#4a1f28', { p: [0, .45, -7.2] })); for (let i = 0; i < 13; i++) { const x = -7.2 + i * 1.2, h = .6 + 3 * Math.exp(-Math.pow((i - 6) / 3, 2)); L.push(part(rbox(1, h, .16, .04), i < 6 ? '#e0a040' : i > 6 ? '#2f94a0' : '#c0483a', { p: [x, .9 + h / 2, -7.02] })); }
    const t = panneau('CHAMBRE DES NOTES', 4); t.position.set(0, 4.62, -6.9); g.add(t); for (const [s, c] of [[-1, '#e0a040'], [1, '#2f94a0']]) { met([part(rbox(2.6, .16, 1.2, .04), M_BOIS, { p: [0, 1, 0] }), ...[-1, 1].map(a => part(rbox(.16, 1, 1, .03), M_FONCE, { p: [a * 1.1, .5, 0] })), part(rbox(2.3, .5, .1, .03), c, { p: [0, .7, .5] }), part(rbox(.7, .06, .5, .01), '#fffbe8', { p: [-.3, 1.12, 0] }), part(cyl(.13, .1, .22, 14), c, { p: [.7, 1.2, .1] })], s * 5, -5.2); rect(x0 + s * 5 - 1.5, -5.9, x0 + s * 5 + 1.5, -4.5, zone); }
    const r = Chambre.m.cristal = makeCrystal(); r.position.set(-6.2, 0, 4.4); g.add(r); circ(x0 - 6.2, 4.4, .5, zone);
  }
  for (const s of [-1, 1]) for (const z of [-3.4, 3.4]) L.push(part(rbox(.36, 4.4, .6, .06), CUIVRE, { p: [s * (l / 2 - .2), 2.2, z], k: 2 }), part(sph(.24, 16, 12), '#ffe0a0', { p: [s * (l / 2 - .5), 3, z] })); g.add(mesh(L)); for (const s of [-1, 1]) lampe(g, s * 6, 3, -2, 5);
  return { group: g, anime: () => { if (n === 4) Chambre.m.cristal.update(TIME.value); if (n === 3) Chambre.m.cles.forEach((c, i) => { c.position.y = .1 + Math.sin(TIME.value * 2.4 + i) * .08; }); } };
}
/* L'auberge des Mille Étals et le magasin d’Ambroise, vus de l'intérieur */
function buildAuberge5() {
  const { g, L, s } = piece('auberge5', ['#a5503a', '#e8b080'], ['#5a3a2a', '#a5754f', '#94683f', '#b08458']); L.push(part(rbox(3.2, 1, .9, .06), ['#1f6a70', '#6fc8c0'], { p: [-3, .5, -1.7] }), part(rbox(3.5, .12, 1.1, .04), LAITON, { p: [-3, 1.04, -1.7], k: 2 }), ...MEUBLE.biblio(-4.6, -3.9), ...MEUBLE.cheminee(.4, -3.9), ...MEUBLE.table(.2, 1.6, 2, 1.1), ...MEUBLE.tabouret(-1.2, 1.9), ...MEUBLE.tabouret(1.6, 1.8), ...MEUBLE.tapis(.2, 1.6, '#c0483a', '#ffd98a'), ...MEUBLE.brioche(.2, 1.02, 1.6), ...MEUBLE.plante(-5.8, 2.6));
  rect(s.x - 4.8, -2.2, s.x - 1.2, -1.2, 'auberge5'); rect(s.x - .7, -4.4, s.x + 1.5, -3.4, 'auberge5'); rect(s.x - .8, 1, s.x + 1.2, 2.2, 'auberge5'); circ(s.x - 5.8, 2.6, .4, 'auberge5'); for (const [x, c] of [[3.4, '#2f9a94'], [5.6, '#e8a03a']]) { L.push(...MEUBLE.lit(x, -2.7, c)); rect(s.x + x - .75, -3.9, s.x + x + .75, -1.5, 'auberge5'); }
  g.add(mesh(L)); const t = panneau('RÉCEPTION', 2.2); t.position.set(-3, 3.7, -4.04); g.add(t); lampe(g, .4, 1, -3, 4); lampe(g, -4, 3, -1, 3); lampe(g, 4, 3, -1, 3); return { group: g };
}
function buildComptoir() {
  const { g, L, s } = piece('comptoir', ['#1f6f6a', '#8fd0bc'], ['#5a3a2a', '#a5754f', '#94683f', '#b08458']); L.push(part(rbox(3.6, 1, .9, .06), ['#7a4a2a', '#c08a58'], { p: [0, .5, -1.6] }), part(rbox(3.9, .12, 1.1, .04), LAITON, { p: [0, 1.04, -1.6], k: 2 }), part(rbox(1.2, .06, .08, .02), LAITON, { p: [1.2, 1.7, -1.6], k: 2 }), part(cyl(.05, .1, .6, 12), LAITON, { p: [1.2, 1.4, -1.6], k: 2 }), ...[-.55, .55].map(a => part(cyl(.24, .12, .1, 18), CUIVRE, { p: [1.2 + a, 1.46, -1.6], k: 2 }))); rect(s.x - 2, -2.1, s.x + 2, -1.1, 'comptoir');
  for (const x of [-4.4, 4.4]) { L.push(part(rbox(2.6, 2.6, .3, .06), M_BOIS, { p: [x, 1.5, -4] })); for (let j = 0; j < 3; j++) { L.push(part(rbox(2.4, .08, .5, .02), M_FONCE, { p: [x, .55 + j * .8, -3.8] })); for (let i = 0; i < 4; i++) L.push(part(cyl(.16 - i * .025, .19 - i * .025, .44 - i * .07, 16), j % 2 ? LAITON : Object.values(COUV)[(i + j) % 5], { p: [x - .8 + i * .54, .82 + j * .8 - i * .035, -3.8], k: j % 2 ? 2 : undefined })); } rect(s.x + x - 1.4, -4.4, s.x + x + 1.4, -3.5, 'comptoir'); } L.push(part(rbox(3.4, 1.5, .12, .05), '#1f3a3a', { p: [0, 2.1, -4.14] }), ...MEUBLE.tapis(-3.6, 1.6, '#c0483a', '#ffd98a')); g.add(mesh(L));
  ['rabais', 'boulier', 'camembaton'].forEach((w, i) => { const m = mesh(weaponParts(w), { mat: persoMat(), out: OUTP }); m.position.set(-1.1 + i * 1.1, 1.7, -3.98); m.rotation.x = -H1; m.scale.setScalar(1.1); g.add(m); }); [['pip', GEAR.cuirasse5.look.pip, -5, .2, .8], ['mira', GEAR.robecaravane.look.mira, 4.9, -.6, -.8]].forEach(a => { g.add(mannequin(...a)); circ(s.x + a[2], a[3], .4, 'comptoir'); }); const u = panneau('AU POIDS JUSTE', 2.6); u.position.set(0, 3.25, -4.04); g.add(u); lampe(g, 0, 3.4, -2); lampe(g, -4.4, 3, .6, 3); lampe(g, 4.4, 3, .6, 3); return { group: g };
}
function buildChambre() { const S = { auberge5: buildAuberge5(), comptoir: buildComptoir() }; for (let n = 1; n < 5; n++) S['chambre' + n] = salleChambre(n); scene.add(...Object.values(S).map(s => s.group)); return S; }
function addChambre() {
  const o = (n, x, z, r, h, prompt, talk, on) => npcs.push({ x: xC(n) + x, z, zone: 'chambre' + n, r, h, prompt, talk, on }); npcs.push({ x: LB.palais[0], z: LB.palais[1] + 5.2 + OB, zone: 'bazar', r: 2.2, h: 3, prompt: 'Entrer', talk: entreChambre, on: () => G.m5 >= 9 });
  SOCLES5.forEach((x, i) => o(1, x, -2.5, 1.15, 2.6, 'Choisir', () => choisitPilier(i), () => !faitC('C1') && !!Chambre.serie && Chambre.serie[i - (7 - Chambre.serie.length) / 2] !== undefined)); o(1, -7.1, 5.2, 1.6, 2.9, 'Ascenseur', treuilChambre);
  o(2, 0, -2.4, 2.1, 3.4, 'Balance', balance5, () => !faitC('C2')); CAISSES5.forEach((x, i) => o(2, x, 2.1, 1.3, 1.9, 'Prendre', () => prendCaisse(i), () => !faitC('C2') && !(Chambre.porte && Chambre.porte.i === i)));
  TIROIRS5.forEach((x, i) => o(3, x, ESCALIER + 2, 1.25, 2.4, 'Ouvrir', () => tiroir5(i), () => !faitC('C3') && !G.donjon.C3s2)); o(3, 2.6, -3.6, 1.2, 3, 'Le tableau', tableauChambre, () => !faitC('C3') && !G.donjon.C3s2);
  for (const n of [1, 2, 3]) o(n, 0, ESCALIER + .6, 1.4, 2.6, n === 3 ? 'Ouvrir' : 'Grille', () => grilleChambre(n), () => !faitC('C' + n)); o(4, -6.2, 4.4, 1.8, 2.7, 'Cristal', () => useCrystal({ position: new V3(xC(4) - 6.2, 0, 4.4) })); npc('moyenne', 'moyenne', xC(4) - 1.5, -4.4, { zone: 'chambre4', on: () => (G.m5 || 0) <= 9, talk: null }); npc('mediane', 'mediane', xC(4) + 1.5, -4.4, { zone: 'chambre4', on: () => (G.m5 || 0) <= 9, talk: null });
}
/* Remet la Chambre des Notes en accord avec l'avancement */
function appliqueChambre() {
  if (!Chambre.m.g1) return; if (!Chambre.serie) tireSerie(); else poseSerie(); if (!Chambre.poids) tirePoids(); else if (!Chambre.porte) lacheCaisse(); if (!Chambre.prix) tirePrix(); else posePrix();
  for (const n of [1, 2, 3]) { const g = Chambre.m['g' + n], o = faitC('C' + n); g.visible = !o; g.position.y = 0; g.col.off = o; }
}
