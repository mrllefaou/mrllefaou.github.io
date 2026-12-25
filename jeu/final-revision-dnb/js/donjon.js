'use strict';
/* ---------- Le studio de Narcisse : le donjon du Monde 1 ----------
   Un rez-de-chaussée et trois étages. Les trois premiers niveaux ont chacun un mécanisme à résoudre avec les fonctions :
     studio1  rez-de-chaussée, la galerie des dalles : marcher jusqu'à la dalle qui porte la bonne image ou le bon antécédent
     studio2  étage 1, la salle des miroirs : tourner les miroirs pour guider la lumière ; deux sont verrouillés par une question
     studio3  étage 2, la courbe géante     : se placer sur les antécédents d'un nombre pour ouvrir le rideau
     studio4  étage 3, le plateau           : cristal de repos, puis Narcisse
   Un gardien barre l'escalier de studio1 et de studio2. Chaque niveau a un coffre (CHESTS, dans data.js).
   L'avancement est gardé dans G.donjon (sauvegardé) : dalles, garde1, miroirs, garde2, courbe, ascenseur, vu.
   Pour le donjon d'un autre monde : reprendre etageDonjon() et une énigme par étage. */
const PORTE_STUDIO = [41, -13.8];
const versEtage = (n, z) => () => ['studio' + n, SALLES['studio' + n].x, z];
[1, 2, 3, 4].forEach(n => { SALLES['studio' + n] = { x: 940 + n * 60, dx: 7.6, z0: -7, z1: 7, sortie: () => PORTE_STUDIO, vers: n > 1 ? versEtage(n - 1, -5.2) : null, fond: '#21163a', zoom: n === 3 ? 1.22 : 1.02 }; });
const ENTREE = 5.2, MUR = -3; // z d'arrivée, z de la cloison qui coupe la salle
const fait = k => G.q >= 5 || !!G.donjon[k];
const xEt = n => SALLES['studio' + n].x;
const NIVEAUX = ['', 'REZ-DE-CHAUSSÉE', 'ÉTAGE 1', 'ÉTAGE 2', 'ÉTAGE 3'];
/* Hauteur du sol dans les salles : tout est plat, sauf l'escalier au fond des niveaux du studio */
const marches = (x, z) => z > -6.9 || x < 990 || !SALLES.studio3 || x > xEt(3) + 2 ? 0 : clamp(Math.ceil((-6.9 - z) / .42) * .27, 0, 2.7);

const Donjon = { // énigmes en cours et morceaux de décor qui bougent
  dalles: [], miroirs: [], trouves: [], q: null, qc: null, pas: 0, grilles: {}, texte: null,
  /* Consigne affichée en haut de l'écran tant que l'énigme n'est pas résolue */
  consigne(z) {
    if (dansFort(z)) return Fort.consigne(z); if (dansImpr(z)) return Impr.consigne(z); if (dansTour(z)) return Tour.consigne(z); if (dansChambre(z)) return Chambre.consigne(z); { const M = Suite.de(z); if (M && M.consigne) { const t = M.consigne(z); if (t) return t; } if (Suite.donjon(z)) return M.donjon.consigne(z); }
    if (z === 'studio1' && !fait('dalles') && this.q) return `<small>Verrou ${this.pas + 1} sur 3</small>${this.q.q}<em>Va sur la bonne dalle.</em>`;
    if (z === 'studio2' && !fait('miroirs')) return '<small>La salle des miroirs</small>Tourne les miroirs pour guider la lumière jusqu’au cristal.';
    if (z === 'studio3' && !fait('courbe') && this.qc) return `<small>Projecteurs allumés : ${this.trouves.length} sur ${this.qc.ans.length}</small>Place-toi sur <b>tous</b> les ${ANS} de <b>${fr(this.qc.k)}</b> par <i>${this.qc.f}</i>.`;
    return '';
  },
  maj(dt, p, zone) {
    const t = G.busy || G.mode !== 'map' ? '' : this.consigne(zone); if (t !== this.texte) { this.texte = t; let b = $('enigme'); if (!b) { b = el('div', 'win', '', document.body); b.id = 'enigme'; b.setAttribute('aria-live', 'polite'); } b.innerHTML = t; b.hidden = !t; if (t) Aide.onglet(b, zone); b.classList.toggle('bas', dansImpr(zone) || dansTour(zone) || dansChambre(zone) || !!Suite.de(zone)); }
    if (G.busy || !zone.startsWith('studio')) return; const n = +zone.slice(6), dx = Math.abs(p.x - xEt(n));
    if (n < 3 && p.z < -3.9 && !fait('garde' + n)) event(() => gardien(n)); else if (n < 4 && p.z < -6.2 && dx < 1.3) event(() => monte(n + 1, true)); else if (n === 4 && G.q === 4 && p.z < -1.4) event(bossEvent);
  }
};
async function monte(n, aPied) {
  Son.joue('ok'); if (aPied) { const p = player.root.position, x = p.x, z = p.z; player.want = Math.PI; player.speed = 4; G.focus = { x: xEt(n - 1), z: -5.4, zoom: .8 }; await tween(.8, u => { p.x = lerp(x, xEt(n - 1), Math.min(1, u * 2)); p.z = lerp(z, -9.2, u); }); player.speed = 0; G.focus = null; }
  await warp('studio' + n, xEt(n), ENTREE); toast(`<b>${NIVEAUX[n][0] + NIVEAUX[n].slice(1).toLowerCase()}</b>`, 1.8); if (n > 2) G.donjon.ascenseur = 1; if (G.q === 4) await annonce(n); }
/* La voix de Narcisse dans les haut-parleurs, une seule fois par étage */
async function annonce(n) {
  if ((G.donjon.vu || 0) >= n) return; G.donjon.vu = n; const A = { pip: player, fen: followers[0], mira: followers[1] }, N = [
    [['narcisse', 'Ici Narcisse Monreflet, dans les haut-parleurs. Je suis au troisième étage. Je suis TOUJOURS au-dessus.'], ['mira', 'Il a fait installer des dalles à nombres. Dans son entrée. Chez lui.', 'normal'], ['fen', 'La consigne donne une fonction. Il faut appuyer sur la bonne dalle, et seulement celle-là.', 'normal']],
    [['narcisse', 'Vous avez abîmé mon entrée ! Tant pis. Personne ne ressort de ma salle des miroirs. Moi-même, j’y reste souvent.'], ['fen', 'La lumière part du projecteur. Si elle touche le cristal, la grille s’ouvre.', 'normal']],
    [['narcisse', 'Vous montez encore ? Derrière ce rideau, il y a mon escalier. Et derrière mon escalier, il y a MOI.'], ['fen', 'Le rideau s’ouvre avec les projecteurs, et ils obéissent à la courbe. Où faut-il se placer ?', 'normal']],
    [['narcisse', 'Mon plateau. Mes projecteurs. Mon meilleur profil. Entrez, puisque vous êtes là.'], ['mira', 'Il y a un cristal de repos dans le coin, et un coffre en face. Je dis ça, Pip.', 'normal']]][n - 1]; await talk(N, A); save();
}
async function entreStudio() {
  if (G.q < 4) return talk([[null, 'Une porte de théâtre, fermée. « Réservé aux gens photogéniques. »']]); Son.joue('ok'); await warp('studio1', xEt(1), ENTREE); if (G.q === 4) await annonce(1);
}
async function ascenseur() {
  if (!fait('ascenseur')) { Son.joue('non'); return talk([[null, 'Un ascenseur à vapeur. « Réservé aux personnes déjà montées à pied. »']]); }
  const n = fait('courbe') ? 4 : 3; if (await ask(`Prendre l’ascenseur jusqu’à l’étage ${n - 1} ?`, [`Oui, étage ${n - 1}`, 'Non']) === 0) await monte(n);
}
/* Une erreur coûte un peu de vie, jamais le K.O. */
function peine() { Son.joue('faux'); G.quake = .35; G.team.forEach(h => { if (h.hp > 0) h.hp = Math.max(1, h.hp - Math.round(stat(h, 'hp') * .07 * diff().peine)); }); hudTeam(); const p = player.root.position; fx.burst(new V3(p.x, .3, p.z), { n: 26, color: ['#ffffff', '#d8c8f0'], s: .6, speed: 2.4, up: 3, g: -.4, life: 1 }); }
const solution = (q, msg) => page('Pas tout à fait', `<p>${msg || ''}</p><p class="ex">${q.sol()}</p>${q.figSol || ''}`, 'J’ai compris');
async function ouvre(n, cle, cadeau) {
  G.donjon[cle] = 1; const g = Donjon.grilles[n]; Son.joue('boum'); G.quake = .3; G.focus = { x: xEt(n), z: MUR + .6, zoom: .85 }; await wait(.5); if (g) await tween(1.1, u => { g.m.position.y = -2.4 * u; }, E.io); appliqueDonjon(); if (cadeau) { G.items[cadeau[0]] = (G.items[cadeau[0]] || 0) + cadeau[1]; toast(`Trouvé derrière la grille : <b>${ITEMS[cadeau[0]].n} ×${cadeau[1]}</b>`); } await wait(.4); save();
}
const GARDIENS = { 1: [['gobe', 'reflet'], 'Un Gobe-nombre et un Reflet gardent l’escalier !'], 2: [['groin', 'reflet'], 'Le garde du corps de Narcisse vous barre l’escalier !'] };
async function gardien(n) {
  const [ids, intro] = GARDIENS[n], g = byId('gd' + n); look(player, g.x, g.z); look(g.model, player.root.position.x, player.root.position.z); g.want = g.model.want; G.focus = { x: g.x, z: g.z + .8, zoom: .75 }; Son.joue('rencontre'); await wait(.5);
  const r = await fight(ids, { biome: 'studio', intro }); if (r === 'lose') return lost(); if (r === 'win') { G.wins++; G.donjon['garde' + n] = 1; } else player.root.position.set(xEt(n), 0, MUR + 1.6); appliqueDonjon(); Son.musique(ambiance()); G.focus = null; await iris(false); save();
}

/* ----- Rez-de-chaussée : les dalles ----- */
const SPOTS = [0, 1, 2].flatMap(j => [-1, 0, 1].map(i => [i * 2.6, -.9 + j * 1.95]));
function tireDalles() {
  const q = Donjon.pas === 2 ? qAntecedentSimple(2) : qImage(Donjon.pas + 1), V = [q.ans[0]], rond = Number.isInteger(q.ans[0] * 2), put = v => { v = Math.round(v * 1000) / 1000; if (V.length < 9 && isFinite(v) && (!rond || Number.isInteger(v * 2)) && !V.includes(v)) V.push(v); }; q.conf.forEach(([v]) => put(v)); (q.dis || []).forEach(put); for (let d = 1; V.length < 9; d++) { put(q.ans[0] + d); put(q.ans[0] - d); }
  Donjon.q = q; melange(V).forEach((v, i) => { const d = Donjon.dalles[i]; d.v = v; d.dessine(); });
}
async function dalle(d) {
  if (fait('dalles')) return; const q = Donjon.q, ok = d.v === q.ans[0], [x, z] = d.p; player.want = Math.PI; await tween(.18, u => { d.m.position.y = -.09 * u; }); Maths.note(q.fam, ok);
  if (!ok) { peine(); const c = q.conf.find(([v]) => v === d.v); await wait(.5); await solution(q, c ? c[1] : `Cette dalle porte ${fr(d.v)}.`); await tween(.18, u => { d.m.position.y = -.09 * (1 - u); }); return tireDalles(); }
  Son.joue('juste'); fx.burst(new V3(xEt(1) + x, .4, z), { n: 26, color: ['#ffd75e', '#fff'], shape: 1, s: .4, speed: 3, up: 3 }); await wait(.4); await tween(.18, u => { d.m.position.y = -.09 * (1 - u); });
  if (++Donjon.pas < 3) return tireDalles(); Donjon.pas = 0; await ouvre(1, 'dalles', ['potion', 2]);
}

/* ----- Étage 1 : les miroirs. Grille de 7 colonnes sur 4 lignes ; la lumière part de la gauche, ligne 2 ----- */
const CX = c => (c - 3) * 1.95, LZ = l => -1.3 + l * 1.75, SENS = { '/': (a, b) => [-b, -a], '\\': (a, b) => [b, a] };
/* colonne, ligne, sens de départ, verrou (familles de questions) */
const MIROIRS = [[2, 2, '\\'], [2, 0, '\\', 'tabAnt'], [5, 0, '/'], [5, 3, '/', 'graImg'], [2, 3, '/']], CIBLE = [7, 3];
function trajet() { // suit la lumière de miroir en miroir ; renvoie les points et si le cristal est touché
  let c = -1, l = 2, d = [1, 0]; const P = [[-7.3, LZ(2)]]; for (let i = 0; i < 60; i++) { c += d[0]; l += d[1]; if (c === CIBLE[0] && l === CIBLE[1]) return { P: [...P, [7, LZ(l)]], ok: true }; if (c < 0 || c > 6) return { P: [...P, [c < 0 ? -7.6 : 7.6, LZ(l)]] }; if (l < 0 || l > 3) return { P: [...P, [CX(c), l < 0 ? MUR + .3 : 6.6]] }; const m = Donjon.miroirs.find(q => q.c === c && q.l === l); if (m) { P.push([CX(c), LZ(l)]); d = SENS[m.s](...d); } } return { P };
}
const RAYON = new THREE.MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false });
function traceRayon() {
  const g = Donjon.rayon; if (!g) return false; while (g.children.length) { const m = g.children[0]; g.remove(m); m.geometry.dispose(); } const t = trajet();
  for (let i = 1; i < t.P.length; i++) { const [a, b] = t.P[i - 1], [c, d] = t.P[i], L = Math.hypot(c - a, d - b); if (L < .01) continue; for (const e of [.1, .24]) { const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(c - a) + e, e, Math.abs(d - b) + e), RAYON); m.position.set((a + c) / 2, .95, (b + d) / 2); g.add(m); } } Donjon.halo.visible = !!t.ok; return t.ok;
}
async function tourneMiroir(m) {
  if (m.verrou && !m.libre && !fait('miroirs')) {
    if (await ask('Ce miroir est verrouillé par une question.', ['Répondre', 'Plus tard']) !== 0) return; if (await Maths.pose(MONDE1.gen[m.verrou](2), { fait: 0, total: 1, titre: 'Miroir verrouillé' }) !== 'ok') { peine(); return; } m.libre = 1; m.cadenas.visible = false; Son.joue('coffre'); toast('Le miroir est déverrouillé. Il tourne librement.'); }
  if (fait('miroirs')) return; Son.joue('swing'); m.s = m.s === '/' ? '\\' : '/'; const a = m.m.rotation.y, b = m.s === '/' ? Math.PI / 4 : -Math.PI / 4; Donjon.rayon.visible = false; await tween(.35, u => { m.m.rotation.y = lerp(a, b, u); }, E.io); Donjon.rayon.visible = true;
  if (traceRayon()) { Son.joue('lumiere'); fx.burst(new V3(xEt(2) + 7, 1.2, LZ(3)), { n: 40, color: ['#fff0a0', '#fff', '#8fd8ff'], shape: 1, s: .5, speed: 4, up: 3 }); await wait(.7); await ouvre(2, 'miroirs', ['ether', 1]); }
}

/* ----- Étage 2 : la courbe géante. Une unité de l'axe mesure 1,2 m au sol ----- */
const UX = 1.2, UY = .4, RAIL = .9, HAUT = [-4.7, 5.7], yT = y => .35 + (y - HAUT[0]) * UY;
function tireCourbe() {
  let q; do q = qGraAnt(2); while (q.ans.length !== 2); Donjon.qc = q; Donjon.trouves = []; const c = Donjon.ecran, k = c.getContext('2d'), W = c.width, H = c.height, px = x => (x / 11.8 + .5) * W, py = y => H - (y - HAUT[0]) / (HAUT[1] - HAUT[0]) * H;
  k.fillStyle = '#fffaf0'; k.fillRect(0, 0, W, H); k.strokeStyle = '#cfd8ec'; k.lineWidth = 3; k.beginPath(); for (let i = -5; i <= 5; i++) { k.moveTo(px(i), 0); k.lineTo(px(i), H); if (i > -5) { k.moveTo(0, py(i)); k.lineTo(W, py(i)); } } k.stroke(); k.strokeStyle = '#2a2450'; k.lineWidth = 6; k.beginPath(); k.moveTo(0, py(0)); k.lineTo(W, py(0)); k.moveTo(px(0), 0); k.lineTo(px(0), H); k.stroke();
  k.fillStyle = '#2a2450'; k.font = '700 34px Fredoka,sans-serif'; k.textAlign = 'center'; for (let i = -5; i <= 5; i++) if (i) k.fillText(fr(i), px(i), py(0) + 36); k.textAlign = 'right'; for (let i = -4; i <= 5; i++) if (i) k.fillText(fr(i), px(0) - 12, py(i) + 12);
  k.strokeStyle = '#d8304a'; k.lineWidth = 11; k.lineJoin = k.lineCap = 'round'; k.beginPath(); const P = q.c.p, a = P[0][0], b = P[P.length - 1][0]; for (let i = 0; i <= 160; i++) { const x = a + (b - a) * i / 160; k.lineTo(px(x), py(q.c.f(x))); } k.stroke(); Donjon.tex.needsUpdate = true; Donjon.lampes.forEach(l => { l.visible = false; });
}
async function choisitX(x) {
  const q = Donjon.qc; if (fait('courbe') || Donjon.trouves.includes(x)) return; const ok = q.ans.includes(x); player.want = Math.PI; if (!ok) { Maths.note(q.fam, false); peine(); const c = q.conf.find(([v]) => v === x); await wait(.5); await solution(q, c ? c[1] : `En ${X} = ${fr(x)}, la courbe n’est pas à la hauteur ${fr(q.k)}.`); return tireCourbe(); }
  Donjon.trouves.push(x); Son.joue('juste'); const l = Donjon.lampes[Donjon.trouves.length - 1]; l.position.x = x * UX; l.visible = true; await wait(.5); if (Donjon.trouves.length < q.ans.length) return; Maths.note(q.fam, true);
  G.donjon.courbe = 1; G.focus = { x: xEt(3), z: MUR + 1, zoom: 1.05 }; Son.joue('lumiere'); await wait(.6); const e = Donjon.panneau; await tween(1, u => { e.position.y = -7 * u; }, E.inn); Son.joue('boum'); await tween(1.3, u => Donjon.rideau(u), E.io); appliqueDonjon(); await wait(.3); save();
}

/* ----- Construction ----- */
function etageDonjon(n, titre) {
  const g = new THREE.Group(), zone = 'studio' + n, x0 = xEt(n), W = ['#33245a', '#7a5fb0'], or = '#ffe9a0', L = []; g.position.x = x0;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(16.6, 16), new THREE.MeshToonMaterial({ gradientMap, map: canvasTex(1024, 1024, (k, w) => { for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { k.fillStyle = (i + j) % 2 ? ['#e6dcf2', '#d8c8ea', '#d6e6e0', '#e8d8d8'][n - 1] : ['#8d78b4', '#6f86b8', '#5f9a94', '#a8687c'][n - 1]; k.fillRect(i * w / 12, j * w / 12, w / 12, w / 12); k.strokeStyle = 'rgba(50,30,80,.25)'; k.strokeRect(i * w / 12, j * w / 12, w / 12, w / 12); } k.fillStyle = '#a82440'; k.fillRect(w / 2 - 80, 0, 160, w); k.fillStyle = '#d8b04a'; k.fillRect(w / 2 - 80, 0, 8, w); k.fillRect(w / 2 + 72, 0, 8, w); }) })); f.rotation.x = -Math.PI / 2; f.position.z = -.2; f.receiveShadow = true; g.add(f);
  L.push(...(n < 4 ? cageEscalier(W) : [part(box(16.8, 5, .4), W, { p: [0, 2.5, -8.1] })]), ...[-1, 1].map(s => part(box(.4, 5, 16), W, { p: [s * 8.3, 2.5, -.2] })), part(rbox(16.8, .4, .7, .08), LAITON, { p: [0, 5, -8], k: 2 }), ...(n < 4 ? [-1, 1].map(s => part(rbox(6.6, .3, .5, .05), CUIVRE, { p: [s * 5, .15, -7.9], k: 2 })) : [part(rbox(16.6, .3, .5, .05), CUIVRE, { p: [0, .15, -7.9], k: 2 })]));
  for (const s of [-1, 1]) for (const z of [-5.5, .5, 5]) L.push(part(cyl(.22, .28, 4.4, 16), LAITON, { p: [s * 7.95, 2.2, z], k: 2 }), part(sph(.3, 16, 12), or, { p: [s * 7.95, 4.6, z] }));
  if (n < 3) { // cloison basse, grille au milieu, escalier derrière
    for (const s of [-1, 1]) { L.push(part(rbox(6.4, 1.15, .5, .06), ['#4a3578', '#8d72bd'], { p: [s * 4.9, .57, MUR] }), part(rbox(6.5, .16, .64, .04), LAITON, { p: [s * 4.9, 1.2, MUR], k: 2 }), part(rbox(.6, 2, .7, .08), LAITON, { p: [s * 1.75, 1, MUR], k: 2 }), part(engrenage(.36, .12, 10), CUIVRE, { p: [s * 1.75, 2.2, MUR + .1], k: 2 })); rect(x0 + (s < 0 ? -8.1 : 1.5), MUR - .25, x0 + (s < 0 ? -1.5 : 8.1), MUR + .25, zone); }
    const m = mesh([...[0, 1, 2, 3, 4, 5].map(i => part(cyl(.06, .06, 1.9, 10), '#6a6a80', { p: [-1.25 + i * .5, .95, 0], k: 2 })), ...[.4, 1.5].map(y => part(rbox(2.9, .13, .13, .03), LAITON, { p: [0, y, 0], k: 2 }))]); m.position.z = MUR; g.add(m); Donjon.grilles[n] = { m, col: rect(x0 - 1.5, MUR - .2, x0 + 1.5, MUR + .2, zone) };
  }
  if (n < 4) { const e = panneau(NIVEAUX[n + 1], 2.4), h = glow('#ffcf6a', 4.5, .5); e.position.set(0, 3.36, -7.5); g.add(e); h.position.set(0, 2.2, -9.6); g.add(h); }
  { const c = document.createElement('canvas'); c.width = 192; c.height = 240; const k = c.getContext('2d'), t = new THREE.CanvasTexture(c), im = new Image(); im.onload = () => { k.fillStyle = ['#7a1f45', '#1f3a7a', '#1f5a4a', '#2a1c4a'][n - 1]; k.fillRect(0, 0, 192, 240); k.drawImage(im, 8, 30, 176, 176); t.needsUpdate = true; }; im.src = PORTRAIT.narcisse || ''; const mt = new THREE.MeshBasicMaterial({ map: t }); for (const x of [-6, -3.6, 3.6, 6]) { L.push(part(rbox(1.7, 2.1, .14, .06), LAITON, { p: [x, 2.7, -7.85], k: 2 })); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.75), mt); p.position.set(x, 2.7, -7.76); g.add(p); } }
  L.push(part(rbox(2.6, .06, 1, .02), '#c02f52', { p: [0, .03, 6.6] })); const t = panneau(titre, 4.6); t.position.set(0, 4.36, -7.84); g.add(t); for (const x of [-5, 5]) { const h = glow('#c9a0ff', 6, .28); h.position.set(x, 3.6, -5); g.add(h); } g.add(mesh(L)); return g;
}
/* Mur du fond percé d'une entrée : arche de laiton, rideaux et escalier éclairé qui monte derrière */
function cageEscalier(W) {
  const L = [part(box(16.8, 2, .4), W, { p: [0, 4, -8.1] }), part(box(3.4, 5, .3), ['#3a2430', '#8a5a48'], { p: [0, 2.5, -11.2] })];
  for (const s of [-1, 1]) L.push(part(box(7, 3.2, .4), W, { p: [s * 4.9, 1.6, -8.1] }), part(box(.3, 4.6, 3.2), ['#2a1a30', '#6a4a58'], { p: [s * 1.5, 2.3, -9.7] }), part(rbox(.42, 3.2, .7, .08), LAITON, { p: [s * 1.6, 1.6, -7.85], k: 2 }), part(rbox(.6, .4, .85, .08), CUIVRE, { p: [s * 1.6, .2, -7.82], k: 2 }), part(sph(.24, 16, 12), '#ffe9a0', { p: [s * 1.6, 3.95, -7.6] }), part(deform(rbox(.42, 2.8, .16, .06), v => { v.x += Math.sin(v.y * 1.4) * .1 * s; }), ['#8f1f3a', '#e8384f'], { p: [s * 1.2, 1.6, -7.7] }));
  L.push(part(rbox(3.9, .72, .7, .1), LAITON, { p: [0, 3.36, -7.88], k: 2 }), part(engrenage(.4, .14, 11), CUIVRE, { p: [-1.75, 3.36, -7.48], k: 2 }), part(engrenage(.4, .14, 11), CUIVRE, { p: [1.75, 3.36, -7.48], k: 2 }));
  for (let i = 0; i < 10; i++) L.push(part(rbox(2.7, .27 * (i + 1), .44, .03), ['#6a4a78', '#cdb4e6'], { p: [0, .135 * (i + 1), -7.1 - i * .42] }), part(rbox(1.3, .03, .46, .01), '#c02f52', { p: [0, .27 * (i + 1) + .01, -7.1 - i * .42] }), part(rbox(2.72, .05, .06, .02), LAITON, { p: [0, .27 * (i + 1) - .02, -6.88 - i * .42], k: 2 })); return L;
}
/* Décor de combat du donjon : la même salle, en plus grand, pour qu'on ne se croie pas dehors */
function areneStudio() {
  const s = new THREE.Scene(), W = ['#33245a', '#7a5fb0'], L = []; s.background = new THREE.Color('#21163a'); s.fog = new THREE.Fog('#21163a', 24, 62);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(64, 40), new THREE.MeshToonMaterial({ gradientMap, map: canvasTex(2048, 1280, (k, w, h) => { for (let i = 0; i < 40; i++) for (let j = 0; j < 25; j++) { k.fillStyle = (i + j) % 2 ? '#d8cce8' : '#8d78b4'; k.fillRect(i * w / 40, j * h / 25, w / 40, h / 25); k.strokeStyle = 'rgba(50,30,80,.25)'; k.lineWidth = 2; k.strokeRect(i * w / 40, j * h / 25, w / 40, h / 25); } k.translate(w / 2, h / 2); for (const [a, b, c] of [[232, 128, '#d8b04a'], [220, 118, '#a82440'], [196, 100, '#c02f52'], [188, 94, '#a82440']]) { k.fillStyle = c; k.beginPath(); k.ellipse(0, 0, a, b, 0, 0, 7); k.fill(); } }) })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f);
  L.push(part(box(64, 13, .5), W, { p: [0, 6.5, -9] }), part(rbox(64, 1.2, .7, .06), ['#4a3578', '#8d72bd'], { p: [0, .6, -8.7] }), part(rbox(64, .18, .8, .04), LAITON, { p: [0, 1.25, -8.7], k: 2 }), part(rbox(64, .4, .9, .08), LAITON, { p: [0, 7.4, -8.7], k: 2 })); for (const y of [6.3, 6.75]) L.push(part(cyl(.13, .13, 64, 12), CUIVRE, { p: [0, y, -8.55], r: [0, 0, Math.PI / 2], k: 2 }));
  for (const x of [-22, -15.5, -9, 9, 15.5, 22]) L.push(part(cyl(.42, .52, 7.2, 20), LAITON, { p: [x, 3.6, -8.1], k: 2 }), part(sph(.55, 18, 14), '#ffe9a0', { p: [x, 7.9, -7.9] }), part(engrenage(.7, .2, 12), CUIVRE, { p: [x, 4.6, -7.62], k: 2 }));
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) L.push(part(deform(new THREE.BoxGeometry(1.5, 6.6, .3, 14, 1, 1), v => { v.z += Math.sin(v.x * 7) * .16; }), ['#8f1f3a', '#e8384f'], { p: [d * (2.3 + i * 1.35), 3.5, -8.3 - i * .06] })); L.push(part(box(3.4, 6, .2), '#1c1030', { p: [0, 3, -8.7] }), part(rbox(11, .8, .7, .1), LAITON, { p: [0, 6.95, -8.2], k: 2 }));
  { const c = document.createElement('canvas'); c.width = 192; c.height = 240; const k = c.getContext('2d'), t = new THREE.CanvasTexture(c), im = new Image(); im.onload = () => { k.fillStyle = '#7a1f45'; k.fillRect(0, 0, 192, 240); k.drawImage(im, 8, 30, 176, 176); t.needsUpdate = true; }; im.src = PORTRAIT.narcisse || ''; const mt = new THREE.MeshBasicMaterial({ map: t }); for (const x of [-18.8, -12.2, 12.2, 18.8]) { L.push(part(rbox(2.9, 3.6, .2, .08), LAITON, { p: [x, 3.9, -8.7], k: 2 })); const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), mt); p.position.set(x, 3.9, -8.56); s.add(p); } }
  for (const [x, z, r] of [[-7.6, -6, .5], [7.4, -6.2, -.5]]) { const m = mesh(miroirParts(CUIVRE)); m.position.set(x, 0, z); m.rotation.y = r; s.add(m); } for (const x of [-9, 9]) { const h = glow('#c9a0ff', 9, .3); h.position.set(x, 5, -6.5); s.add(h); } s.add(mesh(L));
  s.add(new THREE.HemisphereLight('#ffffff', '#b48ad8', .72)); const d = new THREE.DirectionalLight('#ffe2d0', .38); d.position.set(-1, 11, 12); d.castShadow = true; d.shadow.mapSize.set(OMBRE, OMBRE); Object.assign(d.shadow.camera, { left: -12, right: 12, top: 12, bottom: -10, near: 1, far: 40 }); d.shadow.bias = -.0006; d.shadow.normalBias = .03; s.add(d); s.fx = new Particles(s); return s;
}
const pupitre = () => [part(rbox(.7, .1, .5, .03), '#5f3424', { p: [0, .05, 0] }), part(cyl(.07, .1, 1, 12), LAITON, { p: [0, .5, 0], k: 2 }), part(rbox(.9, .08, .62, .03), '#7a4a35', { p: [0, 1.05, 0], r: [.45, 0, 0] }), part(rbox(.72, .04, .5, .01), '#fffbe8', { p: [0, 1.1, .03], r: [.45, 0, 0] })];
function buildDonjon() {
  const g1 = etageDonjon(1, 'LA GALERIE DES DALLES'), g2 = etageDonjon(2, 'LA SALLE DES MIROIRS'), g3 = etageDonjon(3, 'LA COURBE GÉANTE'), g4 = etageDonjon(4, 'LE PLATEAU'), met = (g, L, x, z) => { const m = mesh(L); m.position.set(x, 0, z); g.add(m); return m; };
  met(g1, pupitre(), 5.8, 4.6); circ(xEt(1) + 5.8, 4.6, .4, 'studio1'); met(g3, pupitre(), 6.6, 4.4); circ(xEt(3) + 6.6, 4.4, .4, 'studio3');
  SPOTS.forEach(([x, z]) => { const c = document.createElement('canvas'); c.width = c.height = 128; const t = new THREE.CanvasTexture(c); t.anisotropy = 4; const m = met(g1, [part(rbox(1.62, .16, 1.42, .05), LAITON, { p: [0, .06, 0], k: 2 })], x, z), h = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), new THREE.MeshBasicMaterial({ map: t })); h.rotation.x = -Math.PI / 2; h.position.y = .15; m.add(h); const d = { p: [x, z], m, v: 0, dessine() { const k = c.getContext('2d'); k.fillStyle = '#2f2550'; k.fillRect(0, 0, 128, 128); k.strokeStyle = '#8fd8ff'; k.lineWidth = 6; k.strokeRect(7, 7, 114, 114); k.fillStyle = '#fff6dc'; k.font = '700 62px Fredoka,sans-serif'; k.textAlign = 'center'; k.fillText(fr(this.v), 64, 86, 104); t.needsUpdate = true; } }; Donjon.dalles.push(d); });
  { const x = -6.6, z = 4.6; met(g1, [part(rbox(1.7, 2.7, .3, .08), LAITON, { p: [0, 1.35, -.5], k: 2 }), ...[-.36, .36].map(a => part(rbox(.66, 2.2, .3, .04), ['#5a3040', '#a85a6a'], { p: [a, 1.2, -.42] })), part(engrenage(.4, .12, 12), CUIVRE, { p: [0, 2.8, -.4], k: 2 })], x, z); rect(xEt(1) + x - .85, z - .8, xEt(1) + x + .85, z - .2, 'studio1'); }
  // étage 1 : projecteur, miroirs, cristal récepteur
  met(g2, [part(cyl(.1, .3, .7, 14), '#4a4a5c', { p: [0, .35, 0], k: 2 }), part(cyl(.34, .42, .9, 22), CUIVRE, { p: [.1, .95, 0], r: [0, 0, Math.PI / 2], k: 2 }), part(cyl(.3, .3, .1, 22), '#fff6c0', { p: [.58, .95, 0], r: [0, 0, Math.PI / 2] })], -7.5, LZ(2)); circ(xEt(2) - 7.4, LZ(2), .5, 'studio2');
  MIROIRS.forEach(([c, l, s, verrou]) => { const m = met(g2, [part(cyl(.44, .5, .3, 24), '#5f3424', { p: [0, .15, 0] }), part(tore(.46, .05, 26), LAITON, { p: [0, .3, 0], r: [Math.PI / 2, 0, 0], k: 2 }), part(rbox(1.16, 1.4, .1, .06), LAITON, { p: [0, 1.02, 0], k: 2 }), ...[-1, 1].map(k => part(rbox(.98, 1.2, .05, .03), ['#a8d4f5', '#e8f7ff'], { p: [0, 1.02, k * .05] }))], CX(c), LZ(l)); m.rotation.y = s === '/' ? Math.PI / 4 : -Math.PI / 4; circ(xEt(2) + CX(c), LZ(l), .46, 'studio2'); const o = { c, l, s, verrou, m }; if (verrou) { o.cadenas = met(g2, [part(rbox(.34, .3, .16, .04), '#e8574f', {}), part(tore(.12, .035, 16), '#6a6a80', { p: [0, .18, 0], k: 2 })], CX(c), LZ(l)); o.cadenas.position.y = 2.05; } Donjon.miroirs.push(o); });
  const cr = makeCrystal(['#5a78c9', '#bfe0ff'], .6); cr.position.set(7, -.1, LZ(3)); g2.add(cr); circ(xEt(2) + 7, LZ(3), .5, 'studio2'); Donjon.halo = glow('#fff0a0', 4, .9); Donjon.halo.position.set(7, 1, LZ(3)); g2.add(Donjon.halo); Donjon.rayon = new THREE.Group(); g2.add(Donjon.rayon);
  // étage 2 : axe au sol, courbe géante, rideau
  { const L = [part(rbox(13, .06, .2, .02), '#2a2450', { p: [0, .03, RAIL] })]; for (let i = -5; i <= 5; i++) L.push(part(cyl(.42, .42, .07, 26), i ? '#fff6dc' : '#ffd75e', { p: [i * UX, .04, RAIL] })); g3.add(mesh(L, { outline: false })); for (let i = -5; i <= 5; i++) { const t = canvasTex(64, 64, k => { k.fillStyle = '#2a2450'; k.font = '700 40px Fredoka,sans-serif'; k.textAlign = 'center'; k.fillText(fr(i), 32, 46); }), m = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.rotation.x = -Math.PI / 2; m.position.set(i * UX, .09, RAIL); g3.add(m); } }
  const e = Donjon.panneau = new THREE.Group(), c = Donjon.ecran = document.createElement('canvas'), w = 11.8 * UX, h = (HAUT[1] - HAUT[0]) * UY; c.width = 1416; c.height = 500; Donjon.tex = new THREE.CanvasTexture(c); Donjon.tex.anisotropy = 8; const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: Donjon.tex })); pl.position.set(0, .35 + h / 2, MUR + .5); e.add(pl, mesh([part(rbox(w + .4, h + .4, .2, .06), LAITON, { p: [0, .35 + h / 2, MUR + .35], k: 2 })])); g3.add(e);
  const pt = Donjon.point = new THREE.Mesh(new THREE.SphereGeometry(.15, 16, 12), new THREE.MeshBasicMaterial({ color: '#2a7fff' })), tr = Donjon.trait = new THREE.Mesh(new THREE.BoxGeometry(.05, 1, .03), new THREE.MeshBasicMaterial({ color: '#2a7fff' })); e.add(pt, tr);
  Donjon.lampes = [0, 1].map(() => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.28, .62, 4.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: .4, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); l.position.set(0, 2.3, RAIL); l.visible = false; g3.add(l); return l; });
  const pans = [-1, 1].map(s => { const m = mesh([part(deform(new THREE.BoxGeometry(8.2, 4.7, .3, 60, 1, 1), v => { v.z += Math.sin(v.x * 5) * .14; }), ['#8f1f3a', '#e8384f'])]); m.position.set(s * 4.1, 2.35, MUR); g3.add(m); return m; }); Donjon.rideau = u => pans.forEach((m, i) => { m.scale.x = lerp(1, .2, u); m.position.x = (i ? 1 : -1) * lerp(4.1, 7.4, u); }); Donjon.colRideau = rect(xEt(3) - 8, MUR - .2, xEt(3) + 8, MUR + .75, 'studio3');
  g3.add(mesh([part(rbox(16.4, .5, .5, .08), LAITON, { p: [0, 4.85, MUR], k: 2 })])); 
  // étage 3 : le plateau de tournage, son cristal de repos, ses projecteurs et sa caméra à vapeur
  const r = makeCrystal(); r.position.set(-6.4, 0, 4.4); g4.add(r); circ(xEt(4) - 6.4, 4.4, .5, 'studio4');
  { const L = [part(cyl(2.7, 2.9, .12, 44), LAITON, { p: [0, .05, -5.2], k: 2 }), part(cyl(2.5, 2.6, .14, 44), '#7a1f45', { p: [0, .07, -5.2] }), part(rbox(6.4, 3.9, .2, .1), LAITON, { p: [0, 2.05, -7.7], k: 2 }), part(rbox(5.8, 3.3, .2, .05), ['#5a78c9', '#e6b8ff'], { p: [0, 2.05, -7.64] })];
    for (const s of [-1, 1]) { L.push(...[0, 2.1, 4.2].map(a => part(cyl(.05, .05, 1.7, 8), '#4a4a5c', { p: [s * 5.2 + Math.cos(a) * .3, .75, -3.4 + Math.sin(a) * .3], r: [Math.sin(a) * .35, 0, -Math.cos(a) * -.35] })), part(cyl(.3, .42, .8, 20), CUIVRE, { p: [s * 5.1, 1.9, -3.5], r: [Math.PI / 2 - .2, 0, s * .9], k: 2 }), part(cyl(.4, .4, .08, 20), '#fff6c0', { p: [s * 4.78, 1.82, -3.76], r: [Math.PI / 2 - .2, 0, s * .9] })); circ(xEt(4) + s * 5.2, -3.4, .5, 'studio4'); const h = glow('#fff0a0', 2.6, .5); h.position.set(s * 4.7, 1.8, -3.7); g4.add(h); }
    L.push(...[-1, 1].map(s => part(cyl(.05, .05, 1.5, 8), '#5f3424', { p: [3.9 + s * .25, .7, 1.2], r: [0, 0, s * .3] })), part(rbox(.7, .6, .9, .08), '#5f3424', { p: [3.9, 1.65, 1.2] }), part(cyl(.2, .26, .5, 18), LAITON, { p: [3.9, 1.65, .55], r: [Math.PI / 2, 0, 0], k: 2 }), ...[-.22, .3].map(z => part(cyl(.34, .34, .14, 20), CUIVRE, { p: [3.9, 2.2, 1.2 + z], r: [0, 0, Math.PI / 2], k: 2 }))); circ(xEt(4) + 3.9, 1.2, .5, 'studio4'); g4.add(mesh(L)); }
  return {
    studio1: { group: g1, anime: () => 0 }, studio2: { group: g2, anime: () => { cr.update(TIME.value); RAYON.opacity = .7 + Math.sin(TIME.value * 7) * .12; Donjon.miroirs.forEach(m => { if (m.cadenas) m.cadenas.position.y = 2.05 + Math.sin(TIME.value * 2 + m.c) * .06; }); } },
    studio4: { group: g4, anime: () => r.update(TIME.value) }, studio3: { group: g3, anime: () => { const q = Donjon.qc; if (!q || fait('courbe')) return; const x = (player.root.position.x - xEt(3)) / UX, P = q.c.p, on = x >= P[0][0] && x <= P[P.length - 1][0]; pt.visible = tr.visible = on; if (on) { const y = yT(q.c.f(x)); pt.position.set(x * UX, y, MUR + .56); tr.position.set(x * UX, (y + .1) / 2, MUR + .54); tr.scale.y = y - .1; } } }
  };
}
function addDonjon() {
  const o = (n, x, z, r, h, prompt, talk, on) => npcs.push({ x: xEt(n) + x, z, zone: 'studio' + n, r, h, prompt, talk, on }); npcs.push({ x: 41, z: -15.7, zone: 'ext', r: 2.2, h: 3, prompt: 'Entrer', talk: entreStudio });
  Donjon.dalles.forEach(d => o(1, ...d.p, .95, 1.9, 'Appuyer', () => dalle(d), () => !fait('dalles'))); o(1, -6.6, 4.6, 1.7, 3.1, 'Ascenseur', ascenseur);
  o(1, 5.8, 4.6, 1.7, 1.6, 'Indice', () => page('Un indice', fait('dalles') ? '<p>La grille est ouverte. L’escalier est au fond.</p>' : `<p>${Donjon.q.q}</p><p class="ex">${Donjon.q.indice}</p><p>L’${IM} est ce qui sort de la fonction. L’${AN} est ce qui y entre.</p>`, 'Compris'));
  Donjon.miroirs.forEach(m => o(2, CX(m.c), LZ(m.l), 1.35, 2.2, 'Tourner', () => tourneMiroir(m), () => !fait('miroirs')));
  for (let i = -5; i <= 5; i++) o(3, i * UX, RAIL, .75, 2, 'Choisir ' + fr(i), () => choisitX(i), () => !fait('courbe') && !Donjon.trouves.includes(i));
  o(3, 6.6, 4.4, 1.7, 1.6, 'Graphique', () => { const q = Donjon.qc; return page('La courbe du plateau', fait('courbe') ? '<p>Le rideau est ouvert.</p>' : `<p>${q.q}</p>${q.fig}<p class="ex">${q.indice}</p>`, 'Compris'); });
  o(4, -6.4, 4.4, 1.8, 2.7, 'Cristal', () => useCrystal({ position: new V3(xEt(4) - 6.4, 0, 4.4) }));
  npc('gd1', 'gobe', xEt(1), -5.2, { zone: 'studio1', talk: null, on: () => !fait('garde1') }); npc('gd2', 'groin', xEt(2), -5.2, { zone: 'studio2', talk: null, on: () => !fait('garde2') });
}
/* Remet le décor en accord avec l'avancement ; appelé par applyState() */
function appliqueDonjon() {
  for (const [n, k] of [[1, 'dalles'], [2, 'miroirs']]) { const g = Donjon.grilles[n], o = fait(k); g.m.position.y = o ? -2.4 : 0; g.m.visible = !o; g.col.off = o; }
  for (const n of npcs) if (n.model && n.zone.startsWith('studio')) { const v = !n.on || n.on(); n.model.root.visible = v && n.zone === G.zone; if (n.col) n.col.off = !v; }
  const m = fait('miroirs'); Donjon.miroirs.forEach((q, i) => { q.s = m ? ['/', '/', '\\', '\\', '/'][i] : MIROIRS[i][2]; q.libre = 0; q.m.rotation.y = q.s === '/' ? Math.PI / 4 : -Math.PI / 4; if (q.cadenas) q.cadenas.visible = !m; }); traceRayon();
  const c = fait('courbe'); Donjon.panneau.visible = !c; Donjon.panneau.position.y = 0; Donjon.rideau(c ? 1 : 0); Donjon.colRideau.off = c; Donjon.pas = 0; if (!fait('dalles')) tireDalles(); if (!c) tireCourbe(); else Donjon.lampes.forEach(l => { l.visible = false; });
}
