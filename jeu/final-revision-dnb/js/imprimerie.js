'use strict';
/* ---------- La Grande Imprimerie : le donjon du Monde 3 ----------
   Trois ateliers, puis Barnabé. On monte par l'escalier du fond, fermé par une grille tant que l'atelier n'est pas réglé.
     impr1  la casse      : porter six caractères dans le bon casier (x², x ou nombres), puis réduire l'expression obtenue
     impr2  les rouleaux  : trois machines, une seule imprime l'expression égale à celle de la commande (développer)
     impr3  les sceaux    : trois tampons à remettre en marche en factorisant ; ils libèrent la clé de l'escalier
     impr4  le bureau     : cristal de repos, puis Barnabé
   L'avancement est gardé dans G.donjon, avec des clés en « P ». */
const xI = n => 1860 + n * 60, dansImpr = z => z.startsWith('impr'), faitI = k => (G.m3 || 0) >= 10 || !!G.donjon[k], ESCALIER = -7.2;
[1, 2, 3, 4].forEach(n => { SALLES['impr' + n] = { x: xI(n), dx: n < 4 ? 8.4 : 7.8, z0: n < 4 ? -11.8 : -6.6, z1: 7.4, monde: 3, dehors: 'lettres', sortie: () => L3(LL.imprimerie[0], LL.imprimerie[1] + 8.4), fond: '#2a1a34', zoom: 1.06 }; if (n > 1) SALLES['impr' + n].vers = () => ['impr' + (n - 1), xI(n - 1), -5.4]; });
SALLES.auberge3 = { x: 1780, dx: 6.6, z0: -3.6, z1: 4.6, monde: 3, dehors: 'lettres', sortie: () => L3(LL.auberge[0], LL.auberge[1] + 3.4), fond: '#3a2430', zoom: .88 };
SALLES.librairie = { x: 1820, dx: 6, z0: -3.5, z1: 4.6, monde: 3, dehors: 'lettres', sortie: () => L3(LL.librairie[0], LL.librairie[1] + 3.3), fond: '#33263f', zoom: .86 };
const marchesImpr = (x, z) => z > ESCALIER || x > xI(3) + 20 ? 0 : clamp(Math.ceil((ESCALIER - z) / .42) * .27, 0, 2.7), ATELIERS = ['', 'REZ-DE-CHAUSSÉE', 'ÉTAGE 1', 'ÉTAGE 2', 'ÉTAGE 3'], nomAtelier = n => ATELIERS[n][0] + ATELIERS[n].slice(1).toLowerCase();
CHESTS.push(...LL.coffres.map(([x, z], i) => ['l' + (i + 1), x, z + OL, [{ item: 'potion', q: 4 }, { gear: 'virgule', q: 1 }, { gold: 320 }, { gear: 'lunettesor', q: 1 }, { gear: 'conteur', q: 3 }, { item: 'plume', q: 2 }, { gold: 180 }, { gear: 'parchemin', q: 1 }, { item: 'brioche', q: 3 }, { item: 'ether', q: 3 }][i], 'lettres']),
  ['p1', 7.2, 4.6, { item: 'potion', q: 5 }, 'impr1'], ['p2', -7.4, 4.8, { gear: 'tampon', q: 1 }, 'impr2'], ['p3', 7.4, -5, { gear: 'alphabet', q: 1 }, 'impr3'], ['p4', 6.4, 4.4, { item: 'ether', q: 3 }, 'impr4']);
const PATROUILLES3 = { impr1: [], impr2: [[4.6, 3.6, ['machoire', 'geloue']]], impr3: [[-5, 2.8, ['crochet', 'lettrevole']], [5.2, 1, ['majuscule', 'geloue']]], impr4: [] };

const CASIERS = [['x²', '#ff8fa8', -6.2], ['x', '#ffd75e', -3.6], ['1', '#8fd8ff', 4.6]], POSTES = [[-5, 3.6], [-2.4, 1.2], [.4, 3.8], [2.6, .8], [5.2, 2.4], [-5.8, -.6]];
const Impr = {
  tri: null, porte: null, rouleau: null, pas: 0, m: {},
  consigne(z) {
    if (z === 'impr1' && !faitI('P1')) { const r = this.tri ? this.tri.filter(t => !t.mis).length : 6; return `<small>La casse : ${6 - r} caractères rangés sur 6</small>${this.porte ? `Tu portes <b>${this.porte.t}</b>. Pose-le dans le bon casier : x², x ou nombres.` : r ? 'Prends un caractère, puis porte-le dans <b>le casier de sa famille</b>.' : 'Tout est rangé. Va à <b>la presse</b>, près de l’escalier, et réduis l’expression.'}`; }
    if (z === 'impr2' && !faitI('P2') && this.rouleau) return `<small>Commande ${this.pas + 1} sur 3</small>${this.rouleau.q}<em>Actionne la machine qui imprime la même chose.</em>`;
    if (z === 'impr3' && !faitI('P3')) { const n = [1, 2, 3].filter(i => faitI('P3s' + i)).length; return n < 3 ? `<small>Tampons réparés : ${n} sur 3</small>Factorise l’expression de chaque tampon.` : G.donjon.P3c ? 'Tu as <b>la clé</b>. Ouvre la grille de l’escalier.' : 'Une <b>clé</b> est tombée au milieu de l’atelier.'; } return '';
  },
  maj(dt, p, zone) {
    if (this.porte) { const m = this.porte.m; m.position.set(p.x - xI(1), p.y + 2.35 + Math.sin(TIME.value * 4) * .06, p.z); m.rotation.y = TIME.value; } if (!dansImpr(zone) || G.busy) return; const n = +zone.slice(4);
    if (n < 4 && p.z < ESCALIER - 1.4) event(() => monteImpr(n + 1, true)); else if (n === 4 && G.m3 === 9 && p.z < -1.2) event(bossImpr);
  }
};

/* ----- Monter, descendre ----- */
async function monteImpr(n, aPied) {
  Son.joue('ok'); if (aPied) { const p = player.root.position, x = p.x, z = p.z; player.want = Math.PI; player.speed = 4; G.focus = { x: xI(n - 1), z: ESCALIER + .8, zoom: .85 }; await tween(.8, u => { p.x = lerp(x, xI(n - 1), Math.min(1, u * 2)); p.z = lerp(z, ESCALIER - 4, u); }); player.speed = 0; G.focus = null; }
  G.donjon['Pv' + n] = 1; await warp('impr' + n, xI(n), 5.2); toast(`<b>${nomAtelier(n)}</b>`, 1.8); if (G.m3 === 9) await voixImpr(n); save();
}
async function voixImpr(n) {
  if ((G.donjon.Pvu || 0) >= n) return; G.donjon.Pvu = n; const A = equipeA(), N = [
    [['barnabe', 'Ici Barnabé Parenthèse (responsable de l’Écriture). Vous n’avez pas la parole.', 'angry'], [null, 'Trois ouvriers lèvent la tête. Leurs lèvres bougent, mais aucun son ne sort.'], ['mira', 'Ils n’ont plus de voix…', 'surprise'], ['barnabe', 'Ils faisaient des fautes (toute la journée). J’ai rayé leurs mots, un par un. Quel beau silence.', 'normal'], ['fen', 'Il a mis les caractères en vrac. Il faut les ranger {par famille} : les x² ensemble, les x ensemble, les nombres ensemble.', 'normal']],
    [['barnabe', 'Vous avez rangé ma casse. Je note vos trois noms (à l’encre rouge). Ce soir, je les raye.', 'angry'], ['mira', 'Il a rayé tous ces noms, sur le mur ?', 'surprise'], ['fen', 'Oui. On va les lui faire rendre. Trois machines, une seule imprime la bonne expression : il faut {développer}, puis comparer.', 'normal']],
    [['barnabe', 'Une petite fille m’a écrit pour récupérer sa voix. Il manquait une virgule. REFUSÉ.', 'angry'], ['pip', 'Il n’a pas le droit !', 'angry'], ['barnabe', 'J’ai tous les droits (et tous les tampons).', 'normal'], ['fen', 'Pour réparer un tampon, il faut {factoriser} : trouver ce que les termes ont en commun.', 'normal']],
    [['pip', 'C’est son bureau. Il y a un cristal de repos et un coffre.', 'normal'], ['mira', 'Ses mains sont toutes noires. On dirait que l’encre… bouge.', 'surprise']]][n - 1]; await talk(N, A); save();
}
async function entreImpr() { if (G.m3 < 9) return; Son.joue('ok'); await warp('impr1', xI(1), 5.2); if (G.m3 === 9) await voixImpr(1); }
async function treuilImpr() {
  const T = [2, 3, 4].filter(n => faitI('Pv' + n)); if (!T.length) { Son.joue('non'); return talk([[null, 'Un monte-charge pour les rouleaux de papier. Il ne va qu’aux étages déjà visités à pied.']]); } const i = await ask('Prendre le monte-charge ?', [...T.map(nomAtelier), 'Non']); if (i >= 0 && i < T.length) await monteImpr(T[i]);
}
async function ouvreImpr(n) { G.donjon['P' + n] = 1; const g = Impr.m['g' + n]; Son.joue('boum'); G.quake = .3; G.focus = { x: xI(n), z: ESCALIER + .5, zoom: .9 }; await wait(.5); await tween(1, u => { g.position.y = -3.2 * u; }, E.io); appliqueImpr(); await wait(.4); G.focus = null; save(); }

/* ----- Atelier 1 : la casse ----- */
/* Trois familles, deux termes par famille. Les coefficients dépendent de la difficulté. */
function tireCasse() {
  const v = n => { let k; do k = ri(facile() ? 1 : -n, n); while (!k); return k; }, a = [v(4), v(4)], b = [v(7), v(7)], c = [v(9), v(9)]; if (!(a[0] + a[1]) || !(b[0] + b[1]) || !(c[0] + c[1])) return tireCasse();
  Impr.somme = [c[0] + c[1], b[0] + b[1], a[0] + a[1]]; Impr.termes = [a, b, c]; Impr.tri = melange([...a.map(k => [k, 'x²', 0]), ...b.map(k => [k, 'x', 1]), ...c.map(k => [k, '', 2])]).map(([k, l, f], i) => ({ t: Expr.ecrit(f === 2 ? [k] : f ? [0, k] : [0, 0, k]), f, i, mis: 0 })); lacheCasse();
}
function lacheCasse() { Impr.porte = null; (Impr.m.blocs || []).forEach((m, i) => { const t = Impr.tri[i], [x, z] = POSTES[i]; m.visible = !faitI('P1'); if (!t) return; t.m = m; ecritBloc(m, t.t); m.rotation.y = 0; if (t.mis) poseCasier(t); else m.position.set(x, .42, z); }); }
const poseCasier = t => { const n = Impr.tri.filter(q => q.f === t.f && q.mis && q.mis < t.mis).length; t.m.rotation.y = 0; t.m.position.set(CASIERS[t.f][2] + (n ? .52 : -.52), 1.5, -5.6); };
function prendBloc(i) { const t = Impr.tri[i]; if (Impr.porte) { const [x, z] = POSTES[Impr.porte.i]; Impr.porte.m.position.set(x, .42, z); } Impr.porte = t; Son.joue('ok'); }
async function casier(f) {
  const t = Impr.porte; if (!t) return talk([[null, `Le casier des ${['termes en x²', 'termes en x', 'nombres'][f]}. ${Impr.tri.some(q => !q.mis) ? 'Il attend ses caractères.' : 'Il est complet.'}`]]);
  if (t.f !== f) { Impr.porte = null; const [x, z] = POSTES[t.i]; t.m.position.set(x, .42, z); Maths.note('reduire', false); peine(); return page('Pas dans la même famille', `<p class="ex">${t.t}</p><p>C’est ${['un terme en <b>x²</b>', 'un terme en <b>x</b>', 'un <b>nombre</b>, sans lettre'][t.f]}. Il ne va pas avec les ${['x²', 'x', 'nombres'][f]}.</p>`, 'J’ai compris'); }
  Impr.porte = null; t.mis = ++Impr.pasTri || (Impr.pasTri = 1); poseCasier(t); Son.joue('juste'); fx.burst(new V3(xI(1) + CASIERS[f][2], 1.7, -5.3), { n: 16, color: [CASIERS[f][1], '#fff'], shape: 1, s: .35, speed: 3, up: 2 });
}
async function presseCasse() {
  if (Impr.tri.some(t => !t.mis)) { Son.joue('non'); return talk([[null, 'La presse attend que {les six caractères} soient rangés dans leurs casiers.']]); }
  const [a, b, c] = Impr.termes, s = suite([[a[0], 'x²'], [a[1], 'x²'], [b[0], 'x'], [b[1], 'x'], [c[0], ''], [c[1], '']]), rep = Expr.ecrit(Impr.somme), q = { fam: 'reduire', lettre: 'x', type: 'expr', forme: 'reduite', q: `Voici ce que les casiers contiennent. Réduis :<br>${mth(s)}`, reste: '=', rep, dis: voisins(Impr.somme, 'x'), conf: [], indice: 'Additionne famille par famille : les x², puis les x, puis les nombres.', sol: () => `${s} = ${rge(rep)}.` };
  if (await Maths.pose(q, { fait: 0, total: 1, titre: 'La casse' }) !== 'ok') return peine(); await ouvreImpr(1);
}

/* ----- Atelier 2 : les rouleaux ----- */
function tireRouleau() {
  let q, L; do { q = MONDE3.gen[facile() ? 'dev' : pick(['dev', 'dev2', 'moins'])](facile() ? 2 : 3); L = q.type === 'expr' ? [...new Set([q.rep, ...q.conf.map(c => c[0]), ...q.dis])].filter((t, i) => !i || !Expr.egal(Expr.lire(t, q.lettre || 'x').p, Expr.lire(q.rep, q.lettre || 'x').p)) : []; } while (L.length < 3);
  Impr.rouleau = q; Impr.choix = melange(L.slice(0, 3)); (Impr.m.ecrans || []).forEach((m, i) => ecritBloc(m, Impr.choix[i]));
}
async function rouleau(i) {
  const q = Impr.rouleau, t = Impr.choix[i], c = await ask(`Machine ${'ABC'[i]} : ${t}`, ['Actionner cette machine', 'Relire la leçon', 'Chercher encore']); if (c === 1) return lecon(q.fam === 'dev2' ? 3 : 2, MONDE3); if (c !== 0) return; const ok = t === q.rep; Maths.note(q.fam, ok); const m = Impr.m.rouleaux[i];
  Son.joue(ok ? 'juste' : 'non'); await tween(.9, u => { m.rotation.x = u * 6.283 * (ok ? 2 : .4); }); if (!ok) { peine(); await solution(q, (q.conf.find(k => k[0] === t) || [])[1] || 'Cette machine imprime autre chose.'); return tireRouleau(); }
  fx.burst(new V3(m.position.x + xI(2), 1.8, m.position.z + 1), { n: 24, color: ['#fff8e0', '#ffd75e'], s: .4, speed: 3, up: 3 }); Impr.pas++; if (Impr.pas > 2) await ouvreImpr(2); else { toast(`Commande ${Impr.pas} imprimée. Encore ${3 - Impr.pas}.`); tireRouleau(); }
}

/* ----- Atelier 3 : les tampons, et la clé ----- */
async function tamponI(i) {
  if (await ask('Réparer ce tampon ?', ['Oui, je factorise', 'Relire la leçon', 'Plus tard']) === 1) return lecon(i === 2 ? 5 : 4, MONDE3); const n = facile() ? 2 : 3; let q; do q = i === 2 && !facile() ? qIdent(4) : qFact(n); while (q.forme !== 'produit');
  if (await Maths.pose(q, { fait: [1, 2, 3].filter(k => faitI('P3s' + k)).length, total: 3, titre: 'Les tampons' }) !== 'ok') return peine(); G.donjon['P3s' + i] = 1; Son.joue('coup'); G.quake = .3; appliqueImpr(); if ([1, 2, 3].every(k => faitI('P3s' + k))) { Son.joue('coffre'); G.focus = { x: xI(3), z: .6, zoom: .8 }; fx.burst(new V3(xI(3), 1, .4), { n: 30, color: ['#ffd75e', '#fff'], shape: 1, s: .4, speed: 4, up: 3 }); await wait(1.1); G.focus = null; } save();
}
async function cleImpr() { G.donjon.P3c = 1; Son.joue('coffre'); appliqueImpr(); toast('Reçu : <b>la clé de l’escalier</b>'); save(); }
async function grilleImpr(n) {
  if (n === 3 && G.donjon.P3c) return ouvreImpr(3); Son.joue('non'); await talk([[null, ['', 'La grille s’ouvrira quand {la presse} aura imprimé la bonne expression.', 'La grille s’ouvrira après {trois commandes} bien imprimées.', 'La grille est fermée à clé. Les {trois tampons} la gardent.'][n]]]);
}

/* ----- Construction ----- */
/* Une plaque sur laquelle on peut réécrire une expression */
function plaqueI(w, h, taille = 46) { const c = document.createElement('canvas'); c.width = 320; c.height = Math.round(320 * h / w); const t = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); m.c = c; m.t = t; m.taille = taille; return m; }
function ecritBloc(m, txt) { const q = m.plaque || m, k = q.c.getContext('2d'), W = q.c.width, H = q.c.height; k.fillStyle = '#fffbe9'; k.fillRect(0, 0, W, H); k.strokeStyle = LAITON; k.lineWidth = 12; k.strokeRect(6, 6, W - 12, H - 12); k.fillStyle = '#2a2470'; k.font = `700 ${q.taille}px Fredoka,sans-serif`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(txt, W / 2, H / 2 + 4, W - 40); q.t.needsUpdate = true; }
function salleImpr(n) {
  const g = new THREE.Group(), x0 = xI(n), zone = 'impr' + n, W = [0, ['#5a3a56', '#a87a92'], ['#3a4a72', '#8094c4'], ['#5a4a36', '#b89a6c'], ['#4a2a4a', '#9a6a94']][n], T = [0, ['#c8a8b8', '#b494a6'], ['#b8c0dc', '#a2abcc'], ['#dcc8a4', '#c8b28a'], ['#c4a0c0', '#ae88aa']][n], L = [], l = n < 4 ? 17.6 : 16.4; g.position.x = x0;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(l, 15.4), new THREE.MeshToonMaterial({ gradientMap, map: canvasTex(1100, 960, (k, w, h) => { for (let j = 0; j < 16; j++) for (let i = -1; i < 14; i++) { k.fillStyle = T[(i * 5 + j * 3 & 3) ? 0 : 1]; k.fillRect(i * 88 + (j % 2) * 44 + 1, j * 60 + 1, 86, 58); } k.save(); k.translate(w / 2, h * .52); k.fillStyle = '#fff3d6'; k.fillRect(-90, -h, 180, h * 2); k.strokeStyle = '#b9cdf0'; k.lineWidth = 2; for (let y = -h; y < h; y += 22) { k.beginPath(); k.moveTo(-90, y); k.lineTo(90, y); k.stroke(); } k.strokeStyle = '#f0a0a0'; k.lineWidth = 3; k.beginPath(); k.moveTo(-64, -h); k.lineTo(-64, h); k.stroke(); k.restore(); const R = seeded(n * 7); for (let i = 0; i < 26; i++) { k.fillStyle = 'rgba(50,50,130,.24)'; k.beginPath(); k.ellipse(R() * w, R() * h, 8 + R() * 30, 6 + R() * 18, R() * 3, 0, 7); k.fill(); } }) })); f.rotation.x = -H1; f.position.z = .2; f.receiveShadow = true; g.add(f);
  for (const s of [-1, 1]) L.push(part(box(.4, 4.6, 15.4), W, { p: [s * l / 2, 2.3, .2] }), part(rbox(.6, .24, 15.4, .05), LAITON, { p: [s * l / 2, 4.6, .2], k: 2 })); L.push(part(rbox(2.6, .06, 1, .02), '#c02f52', { p: [0, .03, 7] }));
  if (n < 4) {
    for (const s of [-1, 1]) { const w = l / 2 - 1.6, x = s * (1.6 + w / 2); L.push(part(box(w, 4.6, .4), W, { p: [x, 2.3, ESCALIER - .1] }), part(rbox(w, .8, .56, .04), '#3a2a4a', { p: [x, .4, ESCALIER - .05] }), part(rbox(w, .3, .6, .06), LAITON, { p: [x, 4.6, ESCALIER - .08], k: 2 }), part(rbox(.42, 3.4, .7, .08), LAITON, { p: [s * 1.6, 1.7, ESCALIER + .05], k: 2 }), part(box(.3, 5.8, 4.7), ['#2a1a34', '#6a4a6a'], { p: [s * 1.6, 2.9, ESCALIER - 2.65] })); rect(x0 + x - w / 2, ESCALIER - .4, x0 + x + w / 2, ESCALIER + .1, zone); rect(x0 + s * 1.6 - .1, ESCALIER - 5, x0 + s * 1.6 + .1, ESCALIER, zone); }
    L.push(part(box(3.6, 1.2, .4), W, { p: [0, 4.1, ESCALIER - .1] }), part(rbox(3.8, .7, .7, .08), LAITON, { p: [0, 3.5, ESCALIER + .05], k: 2 }), part(box(3.6, 7.2, .3), ['#2a1a34', '#6a4a6a'], { p: [0, 3.6, ESCALIER - 4.9] }), ...porteHaut(0, ESCALIER - 4.72)); for (let i = 0; i < 10; i++) L.push(part(rbox(2.9, .27 * (i + 1), .44, .03), W, { p: [0, .135 * (i + 1), ESCALIER - .25 - i * .42] }), part(rbox(1.4, .03, .46, .01), '#c02f52', { p: [0, .27 * (i + 1) + .01, ESCALIER - .25 - i * .42] }));
    const p = panneau(ATELIERS[n + 1], 2.6); p.position.set(0, 3.5, ESCALIER + .43); g.add(p); const t = panneau(['', 'LA CASSE', 'LES ROULEAUX', 'LES TAMPONS'][n], 3.6); t.position.set(-5, 3.9, ESCALIER + .14); g.add(t); const h = glow('#ffe0a0', 4, .45); h.position.set(0, 2, ESCALIER - 2); g.add(h);
    const B = []; for (let i = 0; i < 7; i++) B.push(part(cyl(.06, .06, 2.9, 10), '#6a6a80', { p: [-1.3 + i * .43, 1.45, 0], k: 2 })); for (const y of [.35, 2.3]) B.push(part(rbox(2.9, .14, .16, .03), LAITON, { p: [0, y, 0], k: 2 })); if (n === 3) B.push(part(rbox(.6, .7, .3, .08), LAITON, { p: [0, 1.3, .06], k: 2 }), part(cyl(.1, .1, .34, 14), '#2a1a34', { p: [0, 1.38, .08], r: [H1, 0, 0] })); const m = Impr.m['g' + n] = mesh(B); m.position.set(0, 0, ESCALIER + .1); g.add(m); m.col = rect(x0 - 1.6, ESCALIER - .1, x0 + 1.6, ESCALIER + .3, zone);
  }
  const met = (P, x, z, ry = 0) => { const m = mesh(P); m.position.set(x, 0, z); m.rotation.y = ry; g.add(m); return m; }, rouleauP = (c, w = 1.9) => [part(cyl(.62, .62, w, 28), c, { r: [0, 0, H1] }), part(cyl(.2, .2, w + .6, 14), LAITON, { r: [0, 0, H1], k: 2 }), ...[0, 1, 2, 3].map(i => part(rbox(w - .1, .05, .1, .02), '#5a5a8a', { p: [0, Math.cos(i * H1) * .62, Math.sin(i * H1) * .62] }))];
  if (n === 1) { // la casse : trois casiers, la presse, six caractères de plomb
    CASIERS.forEach(([t, c, x], f) => { L.push(part(rbox(2.3, 1.1, 1.1, .06), M_BOIS, { p: [x, .55, -5.9] }), part(rbox(2.3, 1.2, .2, .05), M_FONCE, { p: [x, 1.7, -6.3] }), part(rbox(2.1, .1, .9, .03), c, { p: [x, 1.12, -5.9] })); rect(x0 + x - 1.1, -6.6, x0 + x + 1.1, -5.4, zone); const q = plaqueI(1.5, .56, 62); q.position.set(x, .6, -5.33); ecritBloc(q, ['x²', 'x', 'nombres'][f]); g.add(q); });
    met([part(rbox(1.5, .8, 1, .06), ACIER, { p: [0, .4, 0], k: 2 }), ...[-1, 1].map(s => part(rbox(.2, 2, .3, .04), CUIVRE, { p: [s * .7, 1.4, 0], k: 2 })), part(rbox(1.7, .3, .5, .06), LAITON, { p: [0, 2.4, 0], k: 2 }), part(cyl(.14, .14, 1, 14), ACIER, { p: [0, 1.9, 0], k: 2 }), part(rbox(1.1, .24, .8, .04), COUV.rouge, { p: [0, 1.35, 0] }), part(tore(.4, .06, 22), LAITON, { p: [.95, 1.6, 0], r: [0, H1, 0], k: 2 })], 7.3, -5.6); circ(x0 + 7.3, -5.6, .9, zone);
    Impr.m.blocs = POSTES.map(([x, z], i) => { const m = mesh([part(rbox(1, .74, .5, .06), ['#6a6a86', '#b4b4d0'], { k: 2 }), part(rbox(1.04, .12, .54, .03), LAITON, { p: [0, -.34, 0], k: 2 })]), q = plaqueI(.9, .54, 92); q.position.set(0, .04, .262); m.add(q); m.plaque = q; m.position.set(x, .42, z); g.add(m); return m; });
    met([part(rbox(1.8, 2.6, .3, .08), LAITON, { p: [0, 1.3, -.6], k: 2 }), part(rbox(1.5, .16, 1.2, .04), W, { p: [0, .1, 0] }), ...[-1, 1].map(s => part(cyl(.05, .05, 2.4, 10), ACIER, { p: [s * .7, 1.2, .5], k: 2 }))], -7.3, 5.4, .5); circ(x0 - 7.3, 5.2, .6, zone);
  }
  if (n === 2) { // trois machines à rouleaux, avec leur écran
    Impr.m.rouleaux = []; Impr.m.ecrans = [-5.4, 0, 5.4].map((x, i) => { const z = i === 1 ? -1.6 : -3.4; met([part(rbox(2.8, .9, 1.4, .08), ACIER, { p: [0, .45, 0], k: 2 }), ...[-1, 1].map(s => part(rbox(.3, 1.9, .9, .06), CUIVRE, { p: [s * 1.3, 1.3, 0], k: 2 })), part(rbox(2.9, .2, .5, .05), LAITON, { p: [0, 2.3, -.2], k: 2 }), part(rbox(1.8, .04, 1.2, .01), '#fff8e0', { p: [0, .95, .9], r: [.35, 0, 0] })], x, z); const r = mesh(rouleauP([COUV.rouge, COUV.vert, COUV.bleu][i])); r.position.set(x, 1.5, z); g.add(r); Impr.m.rouleaux.push(r); rect(x0 + x - 1.5, z - .7, x0 + x + 1.5, z + .9, zone); const q = plaqueI(2.7, .8, 52); q.position.set(x, 2.8, z - .05); q.rotation.x = -.2; g.add(q); const a = panneau('ABC'[i], .7); a.position.set(x, .5, z + .72); g.add(a); return q; });
  }
  if (n === 3) { // trois tampons géants
    Impr.m.tampons = [[-5.6, -3.6], [5.6, -3.4], [0, -2.6]].map(([x, z]) => { met([part(rbox(1.8, .5, 1.5, .06), ACIER, { p: [0, .25, 0], k: 2 }), part(rbox(1.3, .06, 1, .01), '#fff8e0', { p: [0, .54, 0] }), ...[-1, 1].map(s => part(cyl(.09, .09, 3, 12), CUIVRE, { p: [s * .95, 1.5, -.3], k: 2 })), part(rbox(2.3, .24, .5, .05), LAITON, { p: [0, 3, -.3], k: 2 })], x, z); circ(x0 + x, z, 1.05, zone); const m = mesh([part(rbox(1.3, .5, 1.1, .06), COUV.rouge, { p: [0, 0, 0] }), part(rbox(1.2, .1, 1, .02), '#2a2f7a', { p: [0, -.28, 0] }), part(cyl(.2, .3, .7, 18), M_BOIS, { p: [0, .55, 0] }), part(sph(.28, 18, 12), LAITON, { p: [0, .95, 0], k: 2 })]); m.position.set(x, 1.7, z); g.add(m); const q = glow('#ffd75e', 3.4, .7); q.position.set(x, 1.6, z + .5); g.add(q); m.lueur = q; return m; });
    const c = Impr.m.cle = met([part(tore(.27, .08, 24), LAITON, { p: [0, 1.5, 0], k: 2 }), part(cyl(.07, .07, .95, 12), LAITON, { p: [0, .78, 0], k: 2 }), part(rbox(.32, .11, .1, .02), LAITON, { p: [.18, .38, 0], k: 2 }), part(rbox(.24, .11, .1, .02), LAITON, { p: [.14, .6, 0], k: 2 })], 0, .4), h = glow('#ffd75e', 3, .55); h.position.y = 1; c.add(h);
  }
  if (n === 4) { // le bureau de Barnabé : un mur de parenthèses et des piles de papier
    L.push(part(box(l, 5, .4), W, { p: [0, 2.5, -7.3] }), part(rbox(l, .3, .7, .06), LAITON, { p: [0, 5, -7.2], k: 2 }), part(rbox(l, .9, .56, .04), '#3a2a4a', { p: [0, .45, -7.2] }), part(rbox(3.6, 1, 1.1, .08), M_BOIS, { p: [0, .5, -6.1] }), part(rbox(3.9, .14, 1.3, .04), LAITON, { p: [0, 1.05, -6.1], k: 2 })); rect(x0 - 1.9, -6.8, x0 + 1.9, -5.5, zone);
    for (const [r, c] of [[1.5, LAITON], [2.2, CUIVRE], [2.9, LAITON]]) for (const s of [-1, 1]) L.push(parentheseP(s, r, .13, c, [s * (r - 1.5) * .5, 2.9, -7], { k: 2 })); for (const [x, z, h] of [[-6.6, -5.6, 2.2], [-5.6, -6, 1.3], [6.4, -5.8, 2.6], [5.4, -5.4, 1.1], [-1.3, -6, .5], [1.2, -6.1, .7]]) { const y0 = Math.abs(x) < 2 ? 1.1 : 0; for (let i = 0; i * .16 < h; i++) L.push(part(rbox(.8, .15, 1, .02), i % 4 ? '#fff8e0' : '#e0d0f0', { p: [x + Math.sin(i * 2.3) * .06, y0 + .08 + i * .16, z], r: [0, Math.sin(i * 1.7) * .16, 0] })); if (!y0) circ(x0 + x, z, .65, zone); }
    const t = panneau('SERVICE DE L’ÉCRITURE (ET DE LA RELECTURE)', 6.4); t.position.set(0, 4.45, -7); g.add(t); const r = Impr.m.cristal = makeCrystal(); r.position.set(-6.2, 0, 4.4); g.add(r); circ(x0 - 6.2, 4.4, .5, zone);
  }
  for (const s of [-1, 1]) for (const z of [-3.4, 3.4]) L.push(part(rbox(.36, 4.4, .6, .06), CUIVRE, { p: [s * (l / 2 - .2), 2.2, z], k: 2 }), part(sph(.24, 16, 12), '#ffe9a0', { p: [s * (l / 2 - .5), 3, z] })); L.push(tuyau([[-l / 2, 4.1, -6.9], [-3, 4.3, -6.85], [3, 4.3, -6.85], [l / 2, 4.1, -6.9]], .1)); g.add(mesh(L)); for (const s of [-1, 1]) lampe(g, s * 6, 3, -2, 5);
  return { group: g, anime: () => { if (n === 4) Impr.m.cristal.update(TIME.value); if (n === 3) { const c = Impr.m.cle; c.position.y = .12 + Math.sin(TIME.value * 2.4) * .1; c.rotation.y = TIME.value * 1.6; } } };
}
/* L'auberge du Point-Virgule et la librairie, vues de l'intérieur */
function buildAuberge3() {
  const { g, L, s } = piece('auberge3', ['#7a3f4a', '#d09a90'], ['#4a2f2a', '#a5744f', '#94623f', '#b08058']); L.push(part(rbox(3.2, 1, .9, .06), ['#5f3a86', '#a880d8'], { p: [-3, .5, -1.7] }), part(rbox(3.5, .12, 1.1, .04), LAITON, { p: [-3, 1.04, -1.7], k: 2 }), part(rbox(.6, .05, .42, .01), '#fffbe8', { p: [-3.6, 1.13, -1.6] }), ...MEUBLE.biblio(-4.6, -3.9), ...MEUBLE.biblio(-2.6, -3.9), ...MEUBLE.cheminee(.4, -3.9), ...MEUBLE.table(.2, 1.6, 2, 1.1), ...MEUBLE.tabouret(-1.2, 1.9), ...MEUBLE.tabouret(1.6, 1.8), ...MEUBLE.tapis(.2, 1.6, '#5f3a86', '#ffe2c0'), ...MEUBLE.brioche(.2, 1.02, 1.6), ...MEUBLE.plante(-5.8, 2.6));
  rect(s.x - 4.8, -2.2, s.x - 1.2, -1.2, 'auberge3'); rect(s.x - .7, -4.4, s.x + 1.5, -3.4, 'auberge3'); rect(s.x - .8, 1, s.x + 1.2, 2.2, 'auberge3'); circ(s.x - 5.8, 2.6, .4, 'auberge3'); for (const [x, c] of [[3.4, '#a880d8'], [5.6, '#5fbfa4']]) { L.push(...MEUBLE.lit(x, -2.7, c)); rect(s.x + x - .75, -3.9, s.x + x + .75, -1.5, 'auberge3'); } g.add(mesh(L)); const t = panneau('RÉCEPTION ;', 2.2); t.position.set(-3, 3.4, -4.04); g.add(t); lampe(g, .4, 1, -3, 4); lampe(g, -4, 3, -1, 3); lampe(g, 4, 3, -1, 3); return { group: g };
}
function buildLibrairie() {
  const { g, L, s } = piece('librairie', ['#2f5a58', '#7fbfae'], ['#5f3a28', '#a06c48', '#94623f', '#aa7650']); L.push(part(rbox(3.6, 1, .9, .06), ['#6a3f2c', '#a5684a'], { p: [0, .5, -1.6] }), part(rbox(3.9, .12, 1.1, .04), LAITON, { p: [0, 1.04, -1.6], k: 2 }), part(rbox(.7, .5, .5, .06), CUIVRE, { p: [1.3, 1.34, -1.6], k: 2 })); rect(s.x - 2, -2.1, s.x + 2, -1.1, 'librairie');
  for (const x of [-4.8, -3, 3, 4.8]) L.push(...MEUBLE.biblio(x, -3.95)); rect(s.x - 5.8, -4.4, s.x - 2.1, -3.5, 'librairie'); rect(s.x + 2.1, -4.4, s.x + 5.8, -3.5, 'librairie'); L.push(part(rbox(3.4, 1.5, .12, .05), '#4a2f28', { p: [0, 2.1, -4.14] }), ...MEUBLE.tapis(-3.6, 1.6, '#1f6f62', '#ffe2c0')); for (let i = 0; i < 8; i++) L.push(part(rbox(.9, .16, .7, .03), Object.values(COUV)[i % 5], { p: [4.5 + Math.sin(i * 2) * .07, .1 + i * .17, 1.6], r: [0, Math.sin(i * 1.9) * .2, 0] })); circ(s.x + 4.5, 1.6, .65, 'librairie'); g.add(mesh(L));
  ['coupepapier', 'livre', 'encrier'].forEach((w, i) => { const m = mesh(weaponParts(w), { mat: persoMat(), out: OUTP }); m.position.set(-1.1 + i * 1.1, 1.7, -3.98); m.rotation.x = -H1; m.scale.setScalar(1.15); g.add(m); }); [['pip', GEAR.reliure.look.pip, -5, .2, .8], ['mira', GEAR.toge.look.mira, 4.9, -.6, -.8]].forEach(a => { g.add(mannequin(...a)); circ(s.x + a[2], a[3], .4, 'librairie'); }); const u = panneau('CHEZ HONORINE', 2.6); u.position.set(0, 3.25, -4.04); g.add(u); lampe(g, 0, 3.4, -2); lampe(g, -4.4, 3, .6, 3); lampe(g, 4.4, 3, .6, 3); return { group: g };
}
function buildImpr() { const S = { auberge3: buildAuberge3(), librairie: buildLibrairie() }; for (let n = 1; n < 5; n++) S['impr' + n] = salleImpr(n); scene.add(...Object.values(S).map(s => s.group)); return S; }
function addImpr() {
  const o = (n, x, z, r, h, prompt, talk, on) => npcs.push({ x: xI(n) + x, z, zone: 'impr' + n, r, h, prompt, talk, on }); npcs.push({ x: LL.imprimerie[0], z: LL.imprimerie[1] + 3.5 + OL, zone: 'lettres', r: 1.7, h: 3, prompt: 'Entrer', talk: entreImpr, on: () => G.m3 >= 9 });
  POSTES.forEach(([x, z], i) => o(1, x, z, 1.4, 1.5, 'Prendre', () => prendBloc(i), () => !faitI('P1') && Impr.tri && !Impr.tri[i].mis && Impr.porte !== Impr.tri[i])); CASIERS.forEach(([, , x], f) => o(1, x, -5, 1.3, 2.3, 'Casier', () => casier(f), () => !faitI('P1'))); o(1, 7.3, -4.9, 1.6, 2.6, 'La presse', presseCasse, () => !faitI('P1')); o(1, -7.1, 5.2, 1.6, 2.8, 'Monte-charge', treuilImpr);
  [-5.4, 0, 5.4].forEach((x, i) => o(2, x, i === 1 ? -.6 : -2.4, 1.6, 3.1, 'Machine ' + 'ABC'[i], () => rouleau(i), () => !faitI('P2'))); [[-5.6, -3.6], [5.6, -3.4], [0, -2.6]].forEach(([x, z], i) => o(3, x, z + .8, 1.7, 3, 'Réparer', () => tamponI(i + 1), () => !faitI('P3s' + (i + 1)) && !faitI('P3'))); o(3, 0, .4, 1.5, 1.9, 'Prendre la clé', cleImpr, () => !faitI('P3') && !G.donjon.P3c && [1, 2, 3].every(k => faitI('P3s' + k)));
  for (const n of [1, 2, 3]) o(n, 0, ESCALIER + .6, 1.4, 2.6, n === 3 ? 'Ouvrir' : 'Grille', () => grilleImpr(n), () => !faitI('P' + n)); o(4, -6.2, 4.4, 1.8, 2.7, 'Cristal', () => useCrystal({ position: new V3(xI(4) - 6.2, 0, 4.4) })); npc('barnabe', 'barnabe', xI(4), -4.4, { zone: 'impr4', on: () => (G.m3 || 0) <= 9, talk: null });
}
/* Remet l'imprimerie en accord avec l'avancement */
function appliqueImpr() {
  if (!Impr.m.g1) return; if (!Impr.tri) tireCasse(); else lacheCasse(); if (!Impr.rouleau) tireRouleau(); for (const n of [1, 2, 3]) { const g = Impr.m['g' + n], o = faitI('P' + n); g.visible = !o; g.position.y = 0; g.col.off = o; } Impr.m.tampons.forEach((m, i) => { const o = faitI('P3s' + (i + 1)) || faitI('P3'); m.position.y = o ? .86 : 1.7; m.lueur.visible = o; }); Impr.m.cle.visible = !faitI('P3') && !G.donjon.P3c && [1, 2, 3].every(k => faitI('P3s' + k));
}
