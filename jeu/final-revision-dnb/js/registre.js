'use strict';
/* ---------- Le registre des mondes 6 à 12 ----------
   Les cinq premiers mondes sont branchés un par un dans le moteur. À partir du sixième, un monde est un objet, ajouté par Suite.ajoute(M),
   et le moteur interroge le registre. Rien d'autre à brancher.
     n, id        numéro et nom de la carte                      dz        décalage en z : (n - 1) * 1000
     W, D         taille de la carte                             terre     { calcule(), haut(x, z), libre(x, z) } en coordonnées locales
     quest        les étapes [titre, détail]                     cible(m, zone)   où pointe la flèche (coordonnées du jeu)
     construit()  la carte : { group, map, applique, anims }     salles(), appliqueSalles()   les intérieurs et le donjon
     peuple()     habitants et objets, au chargement             arrivee() la scène de la première arrivée
     quai         où l'on descend du train (local)               wagon     où l'on monte
     donjon       { x, dans(zone), haut(x, z), libre(x, z, zone), consigne(zone), maj(dt, p, zone), rodeurs(zone), mini(c, zone), biome }
     biome(x, z)  biomes : { nom: niveau }                       meca      nom de la mécanique (voir MECAS)
     maths, notions, prof, ciel, maj(dt, p), declenche(p), roi(roi, A), secours, code */
const Suite = {
  L: [], cartes: {},
  n(n) { return this.L.find(M => M.n === n); },
  carte(z) { return this.L.find(M => M.id === z); },
  de(z = G.zone) { return this.carte(z) || SALLES[z] && this.L.find(M => M.n === SALLES[z].monde); },
  donjon(z) { const M = this.de(z); return M && M.donjon && M.donjon.dans(z) ? M : null; },
  pas: M => G['m' + M.n] || 0,
  /* Le monde où en est l'histoire : le premier qui n'est pas terminé, une fois le Bazar libéré */
  courant(s = G) { return (s.m5 || 0) < 11 ? null : this.L.find(M => (s['m' + M.n] || 0) < M.fin) || null; },
  ouvert(M, s = G) { return M.n === 6 ? (s.m5 || 0) >= 11 : (s['m' + (M.n - 1)] || 0) >= this.n(M.n - 1).fin; },
  zero() { const r = {}; for (let n = 6; n < 14; n++) r['m' + n] = 0; return r; },
  garde(s = G) { const r = {}; for (let n = 6; n < 14; n++) r['m' + n] = s['m' + n] || 0; return r; },
  mission(s = G) { const M = this.courant(s) || this.L[this.L.length - 1]; return M.quest[Math.min(s['m' + M.n] || 0, M.quest.length - 1)]; },
  /* La flèche : vers le train si l'on n'est pas dans le bon monde, vers le roi quand il faut rapporter le cristal */
  cible() {
    const M = this.courant(), z = G.zone, k = mondeIci(); if (!M) return null; const m = this.pas(M), roi = m === M.fin - 1; if (k === M.n) return M.cible(m, z); if (M.acces && k === 1) return M.acces(z);
    if (k === 1) return z === 'ext' ? roi ? [-34, -12.2, 3.4] : [GARE.wagon + .4, GARE.z + 1.6, 3] : z === 'trone' ? roi ? [TX, -5.2, 3.6] : [TX, 9, 2] : null;
    return dehors(z) ? QUAIS()[k] || null : null;
  },
  ouvre(M) {
    if (this.cartes[M.n]) return; const c = this.cartes[M.n] = M.construit(); scene.add(c.group); const S = M.salles ? M.salles() : {}; Object.assign(salles, S); for (const k in S) { S[k].group.visible = false; scene.add(S[k].group); } if (M.gare) ouvreGare(M.n); c.applique(); if (M.appliqueSalles) M.appliqueSalles();
  },
  applique() { for (const M of this.L) { const c = this.cartes[M.n], t = throne.cristaux[M.n - 1]; if (t) t.visible = this.pas(M) >= M.fin; if (c) { c.applique(); if (M.appliqueSalles) M.appliqueSalles(); } if (M.prof) this.placeProf(M); if (M.etat) M.etat(); } },
  montre(z) { for (const M of this.L) { const c = this.cartes[M.n]; if (c) c.group.visible = z === M.id; } },
  /* Le professeur marche d'un rendez-vous à l'autre, et attend si l'on traîne */
  placeProf(M) {
    const D = M.prof, m = this.pas(M), n = byId(D.id), [x, z] = D.places[Math.min(m, D.places.length - 1)]; n.up = D.up ? D.up(m) : 0; if (D.route && D.m === m) return; D.route = null;
    if (D.part === m && m && Math.hypot(n.x - x, n.z - z - M.dz) > .5) { D.route = [...(D.trajets[m] || []), [x, z]]; D.m = m; } else n.place(x, z + M.dz); D.part = 0;
  },
  marche(dt, p) {
    const M = this.carte(G.zone), D = M && M.prof, R = D && D.route; if (!R) return; const n = byId(D.id); n.col.off = true; const [x, z] = R[0], X = x - n.x, Z = z + M.dz - n.z, l = Math.hypot(X, Z), [fx, fz] = R[R.length - 1], loin = Math.hypot(p.x - n.x, p.z - n.z) > 11 && Math.hypot(p.x - fx, p.z - fz - M.dz) > Math.hypot(n.x - fx, n.z - fz - M.dz);
    if (G.busy || loin) { n.model.speed = 0; if (loin) n.want = Math.atan2(p.x - n.x, p.z - n.z); return; } const v = Math.min(l, 4.9 * dt); n.model.speed = 4.9; n.want = Math.atan2(X, Z); if (l > .01) n.place(n.x + X / l * v, n.z + Z / l * v); if (l < .12) { R.shift(); if (!R.length) { D.route = null; n.model.speed = 0; n.want = 0; n.col.off = Math.hypot(p.x - n.x, p.z - n.z) < .9; } }
  },
  rodeurs(lieu) { const M = this.de(lieu); if (!M) return null; return this.donjon(lieu) ? M.donjon.rodeurs(lieu).map(([x, z, ids]) => [x + SALLES[lieu].x, z, ids]) : M.rodeurs.filter(r => this.pas(M) >= (r[3] || 0)).map(([x, z, ids]) => [x, z + M.dz, ids]); },
  biome(x, z, zone) { const M = this.de(zone); return this.donjon(zone) ? M.donjon.biome : M.biome(x, z - M.dz); },
  niveau(b) { for (const M of this.L) if (b in M.biomes) return M.biomes[b]; },
  mecaDe(b) { for (const M of this.L) if (b in M.biomes) return M.meca; },
  haut(x, z) { const M = this.n(Math.round(z / 1000) + 1); return M ? M.terre.haut(x, z - M.dz) : 0; },
  hautSalle(x, z) { const M = this.n(6 + Math.floor((x - 2960) / 400)); return M && M.donjon && M.donjon.haut && M.n < 13 ? M.donjon.haut(x, z) : 0; },
  /* Une petite carte qui suit le héros */
  mini(M) {
    const T = this.cartes[M.n], c = mini, W = c.canvas.width, H = c.canvas.height, p = player.root.position, k = M.echelle || 1.55, w = W / k, h = H / k, ox = clamp(p.x + M.W / 2 - w / 2, 0, M.W - w), oz = clamp(p.z - M.dz + M.D / 2 - h / 2, 0, M.D - h), X = x => (x + M.W / 2 - ox) * k, Z = z => (z - M.dz + M.D / 2 - oz) * k, s = T.map.width / M.W;
    c.drawImage(T.map, ox * s, oz * s, w * s, h * s, 0, 0, W, H); for (const [[x, z], f] of M.reperes || []) { c.fillStyle = f; c.fillRect(X(x) - 6, Z(z + M.dz) - 5, 12, 9); } if (M.miniPlus) M.miniPlus(c, X, z => Z(z + M.dz), k);
    crystals.forEach(q => { if (q.zone !== M.id) return; c.fillStyle = '#18a0f0'; c.save(); c.translate(X(q.position.x), Z(q.position.z)); c.rotate(.785); c.fillRect(-4, -4, 8, 8); c.restore(); }); Marques.points.forEach(([x, z, m]) => pastille(c, X(x), Z(z), 3.6, m === '!' ? '#d8304a' : '#ffcf3f')); const t = questTarget(); if (t) pastille(c, clamp(X(t[0]), 9, W - 9), clamp(Z(t[1]), 9, H - 9), 5 + Math.sin(TIME.value * 5) * 1.5, '#ffb02e'); pastille(c, X(p.x), Z(p.z), 5, '#e8384f');
  },
  /* Branche un monde partout : cartes, salles, gare, cours, techniques, sauvegarde */
  ajoute(M) {
    const n = M.n, dz = M.dz = (n - 1) * 1000; M.fin = M.quest.length - 1; this.L.push(M); COL[M.id] = COL[M.id] || { c: [], b: [] }; for (const k in M.pieces || {}) { COL[k] = COL[k] || { c: [], b: [] }; SALLES[k] = Object.assign({ monde: n, dehors: M.id, zoom: .88, fond: '#1c2440' }, M.pieces[k]); }
    if (M.gare) { ajouteGare(n, Object.assign({ lieu: M.id, x: 1120 + (n - 5) * 30, o: () => [M.gare[0], M.gare[1] + dz] }, M.salleGare)); ARRETS[M.id] = M.arret; } NOTIONS.push({ M: M.maths, etape: () => G['m' + n], f: M.notions }); reglesNiveau(M.maths); if (MONDES[n - 1]) Object.assign(MONDES[n - 1], { ouvert: 1, m: M.maths }); if (M.chez) Chez.ajoute(M.chez, M.id, dz, n);
    MONDES_BILAN.push({ n, t: M.nom, m: () => M.maths, vu: () => G['m' + n] >= 1, fini: () => G['m' + n] >= M.fin, dans: z => z === M.id || !!M.donjon && M.donjon.dans(z) }); if (M.photos) Object.assign(TITRES_PHOTOS, M.photos);
    const c = M.code, a = CODES[CODES.length - 1], r = Object.assign({}, a, { v: CODES.length + 1 }); for (const k in c) r[k] = plus(a[k], c[k]); M.v = r.v; CODES.push(r);
  },
  /* La place du monde dans le code de sauvegarde (voir parcours) */
  code(L, n, s, r, bit) { for (const M of this.L) if (L.v >= M.v) { const k = 'm' + M.n; r[k] = n(s[k] || 0, 40); r.donjon['vu' + M.n] = n(s.donjon['vu' + M.n] || 0, 9); if (M.prof) { const t = s.prof[M.prof.maitre] || { rang: 0, base: 0 }, q = n(t.rang, 3); if (q) r.prof[M.prof.maitre] = { rang: q, base: n(t.base, 9999) }; } r[M.id] = bit(s[M.id]); } },
  lieux(s) { const r = {}; for (const M of this.L) r[M.id] = s === G ? mondeIci() === M.n ? 1 : 0 : s[M.id] || (s.place === M.id ? 1 : 0); return r; }
};
/* Les mécaniques de combat des mondes 6 à 12. Un monde remplit MECAS[nom] :
     cmd(B) le texte du bouton · off(B, u) · action(B, u) false si l'on revient en arrière · debut(B, ids) · tour(B, u, al, t) vrai si l'ennemi a joué
     avant(B, u) début du tour d'un héros · palier(B, u, n) · calc(B, a, t, o) un multiplicateur · touche(B, t, r) · maj(B, dt) · fin(B) */
const MECAS = {};
const mecaB = () => MECAS[Battle.meca];
/* Où l'on monte dans le train, monde par monde */
const QUAIS = () => Object.assign({ 2: [...L2(-70.6, 13.6), 3], 3: [...L3(LL.wagon[0], 7.4), 3], 4: [...L4(...LO.quai), 3], 5: [...L5(LB.wagon[0], LB.wagon[1] + 1.9), 3] }, ...Suite.L.filter(M => M.wagon).map(M => ({ [M.n]: [M.wagon[0], M.wagon[1] + M.dz, 3] })));
/* Les arrêts de La Tangente déjà ouverts */
function destinations() {
  const L = [['ext', 'Croustillac-ville', async () => { await voyage('ext'); save(); }], ['monts', 'Les Monts Triangles', partir]]; if (G.m2 >= 11) L.push(['lettres', 'L’Imprimerie des Lettres', partirLettres]); if (G.m3 >= 11) L.push(['angles', 'L’Observatoire des Angles', partirAngles]); if (G.m4 >= 11) L.push(['bazar', 'Le Bazar de Statistia', partirBazar]);
  for (const M of Suite.L) if (M.gare && Suite.ouvert(M)) L.push([M.id, M.nom, () => partirSuite(M)]); return L;
}
async function prendTrain() {
  const ici = dehorsDe(G.zone), L = destinations().filter(d => d[0] !== ici).reverse(), ville = L.findIndex(d => d[0] === 'ext'); if (ville >= 0) L.unshift(L.splice(ville, 1)[0]); const c = await ask('Où va La Tangente ?', [...L.map(d => d[1]), 'Voir la carte des mondes', 'Rester ici']); if (c >= 0 && c < L.length) return L[c][2](); if (c === L.length) { sifflet(); await wait(.6); await carteMondes(); }
}
async function partirSuite(M) { const premier = !Suite.pas(M); await voyage(M.id); if (premier) await M.arrivee(); save(); }

/* ----- Une gare complète : la voie, le train, le tunnel, le quai et le bâtiment, toujours collés ensemble -----
   o : { x, z } le wagon, s : 1 si la locomotive regarde vers l'est, -1 vers l'ouest, y : hauteur du sol, tunnel : distance du tunnel,
   nom, vrai (un second nom, à révéler plus tard), roche, quai : couleurs. K : { g, put, dit, h, anims, rect, circ, dz } les outils du monde. */
function gareTrain(K, o) {
  const { g, put, dit, anims, rect: R, circ: C, dz } = K, { x: w, z, s = 1, y, nom, tunnel = 15.4, roche, quai = ['#8a93b0', '#e4e9f4'], bois = ['#5f3424', '#8a5a42'], fumee = '#ffffff' } = o, bx = w - s * 3.4, tx = w + s * tunnel, X = (a, b) => [Math.min(a, b), Math.max(a, b)], tr = []; for (let a = 0; a < tunnel + 3; a += .85) tr.push({ x: bx + s * a, z: z + dz, y: y + .02 });
  g.add(instanced([part(rbox(.34, .12, 2, .03), bois)], tr)); const lx = tunnel + 3.6, L = [part(rbox(.4, 1, 2, .08), ROUGE, { p: [bx, y + .6, z] })]; for (const k of [-1, 1]) L.push(part(box(lx, .12, .1), '#a8a8bc', { p: [bx + s * lx / 2, y + .17, z + k * .62] })); const v = mesh(L); v.position.z = dz; g.add(v);
  if (!o.sansTunnel) { put(tunnelParts(roche), tx, z, -s * H1, y - .15); const n = panneau('TUNNEL', 1.7); n.position.set(tx - s * .4, y + 5.35, z + dz); n.rotation.y = -s * H1; g.add(n); }
  const T = new THREE.Group(); T.position.z = dz; g.add(T); for (const [Q, d] of [[locoParts(), 8.4], [tenderParts(), 4.5], [wagonParts(), 0]]) { const m = mesh(Q); m.position.set(w + s * d, y + .12, z); m.rotation.y = s > 0 ? Math.PI : 0; T.add(m); } const Ro = [[10.3, .38], [9.15, .62], [7.75, .62], [6.4, .42], [5, .4], [3.95, .4], [-1.6, .4], [1.6, .4]].map(([d, r]) => { const m = roueTrain(r); m.position.set(w + s * d, y + r + .22, z + .78); T.add(m); return m; });
  anims.push((t, dt, fx) => { if (Math.random() < dt * 4) fx.add({ x: w + s * 10.6 + T.position.x, y: y + 4, z: z + dz, vy: 1.1, vx: -s * .3, life: 1.6, s: rand(.4, .7), g: -.2, c: new THREE.Color(fumee) }); });
  { const [a, b] = X(bx - s * .5, tx + s * 8); R(a, z - (o.fond || 6), b, z + 1.05); }
  const [q0, q1] = X(bx - s * .4, w + s * 8), qx = (q0 + q1) / 2; put([part(rbox(q1 - q0, .6, 2.7, .05), quai, { p: [0, 0, 0] }), part(rbox(q1 - q0 - .2, .02, .16, .005), '#ffcf3f', { p: [0, .31, -1.05] })], qx, z + 2.55, 0, y - .02); put(bancP(), w + s * 5, z + 3.2, 0, y + .28); R(w + s * 5 - .9, z + 2.9, w + s * 5 + .9, z + 3.5);
  const px = w - s * 1.6; put([-1, 1].map(k => part(cyl(.06, .08, 2, 10), M_FONCE, { p: [k * .95, 1, 0] })), px, z + 3.4, 0, y + .28); const noms = (o.vrai ? [nom, o.vrai] : [nom]).map(t => [dit(t, 2.6, px, y + 2.2, z + 3.46), t]); for (const k of [-1, 1]) C(px + k * .95, z + 3.4, .2);
  const gx = bx - s * 3.6, gz = z - .2; put(gareParts(), gx, gz, 0, y - .05); R(gx - 2.7, gz - 1.9, gx + 2.7, gz + 1.8); noms.forEach(q => { q[1] = dit('GARE DE ' + q[1], 4.6, gx, y + 3.62, gz + 2.5, 0, -.16); });
  return { train: T, noms, roues: Ro, quai: [q0, z + 1.2, q1, z + 3.9], gare: [gx, gz] };
}
/* La hauteur d'un quai, à ajouter au sol : q = [x0, z0, x1, z1] */
const surQuai = (q, x, z, y) => x > q[0] && x < q[2] && z > q[1] && z < q[3] ? y + .3 * smooth(0, .4, Math.min(x - q[0], q[2] - x, q[3] - z)) : y;
/* Les outils d'un monde : poser, écrire, éclairer, bloquer, tout en coordonnées locales */
function outils(M, h) {
  const g = new THREE.Group(), anims = [], dz = M.dz; return {
    g, anims, dz, h, put: (L, x, z, ry = 0, y) => { const m = mesh(L); m.position.set(x, y === undefined ? h(x, z) - .05 : y, z + dz); m.rotation.y = ry; g.add(m); return m; }, dit: (t, w, x, y, z, ry = 0, rx = 0) => { const p = panneau(t, w); p.position.set(x, y, z + dz); p.rotation.set(rx, ry, 0); g.add(p); return p; },
    lueur: (c, s, o, x, y, z) => { const q = glow(c, s, o); q.position.set(x, y, z + dz); g.add(q); return q; }, rect: (a, b, c, d) => rect(a, b + dz, c, d + dz, M.id), circ: (x, z, r) => circ(x, z + dz, r, M.id)
  };
}
/* Mêmes raccourcis pour les habitants et les objets d'un monde */
function habite(M) {
  const N = (id, k, x, z, o) => npc(id, k, x, z + M.dz, Object.assign({ zone: M.id }, o)), objet = (x, z, r, h, prompt, talk, o = {}) => { const q = Object.assign({ x, z: z + M.dz, zone: M.id, r, h, prompt, talk }, o); npcs.push(q); return q; };
  return {
    N, objet, dit: (id, f) => { const n = byId(id); n.talk = () => lines(n, f())(); }, porte: (x, z, zone, prompt) => objet(x, z, 1.6, 2.2, prompt, () => { Son.joue('ok'); return warp(zone, SALLES[zone].x, SALLES[zone].z1 - 2); }, { dest: zone }), train: () => objet(M.wagon[0], M.wagon[1], 1.8, 2.4, 'Monter à bord', prendTrain),
    steles: L => L.forEach(([x, z], i) => objet(x, z, 1.9, 2.4, 'Lire la stèle', () => lecon(i, M.maths))), cristal: (x, z, zone = M.id) => { const X = zone === M.id ? x : SALLES[zone].x + x, Z = zone === M.id ? z + M.dz : z, c = makeCrystal(); c.position.set(X, heightAt(X, Z), Z); c.zone = zone; scene.add(c); crystals.push(c); circ(X, Z, .5, zone); npcs.push({ x: X, z: Z, zone, r: 2.1, h: 2.7, prompt: 'Cristal', talk: () => useCrystal(c) }); return c; },
    plume(n, x, z, texte) {
      const Z = z + M.dz, m = mesh([part(deform(sph(.3, 14, 10), v => { v.x += v.y * v.y * 1.2; }), ['#e0962a', '#ffe9a0'], { p: [0, .42, 0], s: [.42, 1.5, .16], r: [0, 0, -.5] }), part(cyl(.02, .02, .4, 6), '#fff6dc', { p: [-.2, .1, 0], r: [0, 0, -.5] })]), id = 'plume' + n; m.position.set(x, heightAt(x, Z), Z); scene.add(m);
      npcs.push({ id, kind: 'objet', model: { root: m, h: .8, update: () => m.rotation.y = TIME.value }, x, z: Z, zone: M.id, r: 1.7, h: 1.2, prompt: 'Regarder', on: () => !G.photos.some(p => p.id === id), talk: async () => { await talk(texte, equipeA()); await photo(id, TITRES_PHOTOS[id], x, Z, .36); m.visible = false; if (!donneQuete('poule')) toast('Quête « Où est passée la poule royale ? » : <b>' + nbPlumes() + ' plumes sur 11</b>'); save(); } });
    }
  };
}
/* Une nuit à l'auberge, et un comptoir de Zébulon : les mêmes services partout, dans des salles différentes */
async function nuitSuite(qui, accueil, conseil) {
  const A = { [qui]: byId(qui).model, pip: player }, prix = PRIX_LIT * G.team.length; await talk([[qui, pick(accueil)]], A); const c = await ask(`Une nuit à l’auberge ? (Tu as ${G.gold} écus)`, [`Dormir, ${prix} écus : soigne et sauvegarde`, 'Sauvegarder seulement, gratuit', 'Non merci']);
  if (c === 1) { const ok = save(); Son.joue(ok ? 'ok' : 'non'); toast(ok ? 'Partie sauvegardée.' : 'Sauvegarde impossible dans ce navigateur.'); return; } if (c !== 0) return; if (G.gold < prix) return talk([[qui, `Il te manque ${prix - G.gold} écus. ${conseil}`]], A);
  G.gold -= prix; await iris(true, .7); Son.joue('soin'); soigneEquipe(); await wait(1); await iris(false, .7); const ok = save(); toast(ok ? 'Bien dormi ! Équipe soignée, partie sauvegardée.' : 'Bien dormi ! Équipe soignée.', 3.2);
}
/* Un carnet de trois portraits par monde */
async function clicSuite(M, id) { const n = byId(id); if (!await photo(id, M.farfelus[id], n.x, n.z)) return; majTel(); const q = 'carnet' + M.n; if (Object.keys(M.farfelus).every(k => G.photos.some(p => p.id === k)) && !G.quetes[q]) { G.quetes[q] = 1; await M.finCarnet(); } save(); }
const nbPortraits = M => Object.keys(M.farfelus).filter(k => G.photos.some(p => p.id === k)).length;
/* Prendre une technique d'un professeur libéré */
const debutProf = (k, M) => { G.prof[k] = { rang: 1, base: totalJuste(M) }; };
/* Rendre un cristal au roi */
async function rendCristal(M, couleurs) { const c = throne.cristaux[M.n - 1]; c.visible = true; Son.joue('lumiere'); fx.burst(new V3(TX + c.position.x, 2, c.position.z), { n: 60, color: [...couleurs, '#fff'], shape: 1, s: .5, speed: 5, up: 3 }); await wait(1.2); }
/* Une page du décret, dessinée comme les précédentes */
function pageDecret(n, L) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#5f3424'; x.fillRect(0, 0, 320, 200); x.translate(160, 100); x.rotate(-.04); x.fillStyle = '#fff6dc'; x.fillRect(-118, -88, 236, 176); x.fillStyle = '#2a2450'; x.textAlign = 'center'; x.font = '700 17px Georgia,serif'; x.fillText('DÉCRET ROYAL', 0, -58); x.font = '14px Georgia,serif'; L.forEach((t, i) => x.fillText(t, 0, -24 + i * 21)); x.font = '700 12px Georgia,serif'; x.fillText(`Page ${n} sur 11`, 0, 74); x.fillStyle = '#e8384f'; x.beginPath(); x.arc(82, 52, 19, 0, 7); x.fill(); x.fillStyle = '#ffd75e'; x.font = '700 18px Georgia,serif'; x.fillText('R', 82, 59);
  if (!G.photos.some(p => p.id === 'decret' + n)) G.photos.push({ id: 'decret' + n, titre: `Page ${n} du décret`, src: c.toDataURL('image/jpeg', .8) });
}
/* Un relief calculé une seule fois sur une grille, puis lu en continu. f(x, z) donne la hauteur, en coordonnées locales */
class Relief {
  constructor(W, D, f, pas = .5) { Object.assign(this, { W, D, f, pas, h: null }); }
  calcule() { if (this.h) return; const e = this.pas, w = this.w = this.W / e + 1, n = this.n = this.D / e + 1, H = this.h = new Float32Array(w * n); for (let j = 0; j < n; j++) for (let i = 0; i < w; i++) H[j * w + i] = this.f(i * e - this.W / 2, j * e - this.D / 2); }
  lis(x, z) { this.calcule(); const e = this.pas, u = clamp((x + this.W / 2) / e, 0, this.w - 1.001), v = clamp((z + this.D / 2) / e, 0, this.n - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, w = this.w, H = this.h, k = j * w + i; return lerp(lerp(H[k], H[k + 1], a), lerp(H[k + w], H[k + w + 1], a), b); }
}
/* Le sol en 3D, habillé de son dessin */
function solMonde(K, M, cv, h) { const tex = new THREE.CanvasTexture(cv), geo = new THREE.PlaneGeometry(M.W, M.D, Math.min(320, M.W * 1.7 | 0), Math.min(260, M.D * 1.9 | 0)); tex.anisotropy = 8; geo.rotateX(-H1); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, h(P.getX(i), P.getZ(i))); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: tex, gradientMap })); m.position.z = K.dz; m.receiveShadow = true; K.g.add(m); return m; }
/* Peindre un sol pixel par pixel : f(x, z) rend une couleur [r, v, b] */
function peintSol(M, k, f) { const W = M.W * k, H = M.D * k, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), D = im.data; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = f((i + .5) / k - M.W / 2, (j + .5) / k - M.D / 2), o = (j * W + i) * 4; D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = 255; } x.putImageData(im, 0, 0); return { c, x, px: X => (X + M.W / 2) * k, pz: Z => (Z + M.D / 2) * k, k }; }
const rvb = s => { const k = new THREE.Color(s); return [k.r * 255, k.g * 255, k.b * 255]; }, mele = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], hasard2 = (u, v) => Math.abs(Math.sin(u * 12.99 + v * 78.23) * 43758.5) % 1;
/* Les stèles du cours. T : ce qui est gravé sur chacune */
function stelesMonde(K, L, T, pierre) { L.forEach(([x, z], i) => { K.put([part(rbox(1.7, .3, .8, .08), pierre[0], { p: [0, .15, 0] }), part(rbox(1.5, 1.6, .26, .12), pierre, { p: [0, 1, 0] }), part(rbox(1.7, .2, .36, .05), LAITON, { p: [0, 1.86, 0], k: 2 })], x, z); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.05), new THREE.MeshBasicMaterial({ map: canvasTex(192, 160, c => { c.fillStyle = '#fffbe9'; c.fillRect(0, 0, 192, 160); c.fillStyle = '#2a2470'; c.textAlign = 'center'; c.textBaseline = 'middle'; const t = T[i] || '?'; c.font = `700 ${t.length > 7 ? 38 : t.length > 4 ? 48 : 70}px Fredoka,sans-serif`; c.fillText(t, 96, 84, 172); }) })); p.position.set(x, K.h(x, z) + .97, z + .145 + K.dz); K.g.add(p); K.circ(x, z, .8); }); }
/* Des objets semés au hasard, loin de ce qu'il ne faut pas gêner. ok(x, z) dit si l'endroit convient */
function seme(R, M, n, pas, garde, ok) { const L = []; for (let i = 0; i < n * 6 && L.length < n; i++) { const x = (R() - .5) * M.W, z = (R() - .5) * M.D; if (!ok(x, z) || garde.some(([a, b, r = 2.6]) => Math.hypot(a - x, b - z) < r) || L.some(q => Math.hypot(q[0] - x, q[1] - z) < pas)) continue; L.push([x, z]); } return L; }
