'use strict';
/* ---------- Les cinématiques de l'histoire (le moteur est dans cinema.js) ----------
   ouverture()       nouvelle partie : le cristal volé, la ville privée de tout, puis le réveil de Pip
   presenteFenouil() et presenteMirabelle() : l'arrêt sur image avec leur nom
   finActe1()        après le Monde 4 : les étoiles reviennent, et on découvre le chef du Comité */

/* Une fiche de révision qui vole */
function ficheVolante() {
  const t = canvasTex(128, 180, x => { x.fillStyle = '#fffbe8'; x.fillRect(0, 0, 128, 180); x.fillStyle = '#d8405a'; x.fillRect(10, 14, 108, 12); x.fillStyle = '#8a86b0'; for (let i = 0; i < 8; i++) x.fillRect(14, 42 + i * 16, 60 + (i * 37 % 40), 5); });
  return new THREE.Mesh(new THREE.PlaneGeometry(.5, .7, 1, 1), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
}
/* La main gantée du voleur */
function mainGantee() {
  const g = new THREE.Group(), N = ['#0e0818', '#3a2a52'], D = [], doigt = (x, l, a) => D.push(part(tube([[x, 0, .1], [x * 1.25, -.34 * l, .42], [x * 1.05, -.8 * l, .34], [x * .7, -1.02 * l, .06]], .15, u => 1 - u * .32, 16), N)); [-.45, -.15, .16, .46].forEach((x, i) => doigt(x, [1.02, 1.14, 1.12, .96][i]));
  D.push(part(sph(.62, 22, 16), N, { p: [0, .16, 0], s: [1, .62, .86] }), part(tube([[-.5, .1, -.1], [-.82, -.2, -.3], [-.66, -.66, -.42], [-.34, -.84, -.24]], .16, u => 1 - u * .3, 14), N), part(tube([[0, .3, -.1], [.1, 1.2, -.3], [.5, 3.4, -.8]], .46, u => 1 + u * .5, 18), ['#1a0c2c', '#5a2f7a']), part(tore(.5, .1, 26), LAITON, { p: [.03, .72, -.18], r: [Math.PI / 2 - .2, .06, 0], k: 2 }), part(sph(.13, 14, 10), '#ff4a6a', { p: [.02, .72, .36] }));
  g.add(mesh(D)); g.scale.setScalar(1.25); return g;
}
const COUPE = async (c, f) => { await c.noir(true, .22); f(); await c.noir(false, .22); };

/* Colette, dégagée de sa table le temps d'un plan */
const COLETTE = q => q.root.position.set(SALLES.hotel.x - 5.9, q.root.position.y, 1.9);
/* La nuit du vol : une ombre traverse la salle du trône, et les onze cristaux s'éteignent */
async function volDesCristaux(c) {
  const K = STELES.map(([, x, y, z, col]) => { const k = c.pose(makeCrystal(col, .7)), h = c.pose(glow(col[0], 2.6, .55)); k.position.set(TX + x, y + .72, z); h.position.set(TX + x, y + 1.7, z + .1); return { k, h, x: TX + x, y: y + .72, z, col }; }); c.fais(() => K.forEach(q => q.k.update(TIME.value)));
  const o = c.pose(new THREE.Mesh(new THREE.CircleGeometry(1.25, 40), new THREE.MeshBasicMaterial({ color: '#0a0514', transparent: true, opacity: .94 }))); o.rotation.x = -Math.PI / 2; let oz = 11; c.fais(() => { const t = TIME.value; o.position.set(TX + Math.sin(oz * .8) * .5, .33, oz); o.scale.set(1 + Math.sin(t * 5) * .1, 1.35 + Math.cos(t * 4) * .12, 1); });
  await COUPE(c, () => { setZone('trone', TX, 0); player.root.visible = false; npcs.forEach(n => { if (n.zone === 'trone' && n.model) n.model.root.visible = false; }); throne.cristaux.forEach(k => { k.visible = false; }); Son.musique('sombre'); c.plan([TX + 2.5, 7.4, 17], [TX, 1.2, -1], { vers: [TX, 6, 13.6], vise: [TX, 1.1, -2.4], d: 7, nuit: .4 }); });
  await c.dit('Ils dormaient au château, dans la salle du trône. Jusqu’à une certaine nuit.', 3.6);
  const prend = q => tween(.55, u => { q.k.position.set(lerp(q.x, o.position.x, u), q.y + Math.sin(u * 3.14) * 1.3 - u * q.y, lerp(q.z, oz, u)); q.k.scale.setScalar(Math.max(.01, 1 - u * .9)); q.h.material.opacity = .55 * (1 - u); }, E.inn).then(() => { q.k.visible = q.h.visible = false; fx.burst(new V3(o.position.x, .6, oz), { n: 14, color: ['#1a0c2c', q.col[0]], s: .5, speed: 3, up: 2 }); }), L = K.slice(1).sort((a, b) => b.z - a.z);
  await c.g(tween(1.1, u => { oz = lerp(11, 7.6, u); }, E.out)); for (let i = 0; i < L.length; i++) { const z0 = oz, z1 = Math.max(-3.4, L[i].z - .4); Son.joue('glace'); prend(L[i]); await c.g(tween(Math.max(.2, .46 - i * .03), u => { oz = lerp(z0, z1, u); })); } await c.att(.6);
  const f = K[0], m = c.pose(mainGantee()), P = [f.x, f.y + 1.95, f.z]; m.scale.setScalar(.68); m.position.set(P[0] + 2, P[1] + 6, P[2] + 1); o.visible = false; c.plan([f.x - 1.4, 2.6, f.z + 6.2], [f.x, 2.2, f.z], { vers: [f.x - .9, 2.4, f.z + 4.6], d: 3.4 }); await c.att(.5);
  await c.g(tween(1.1, u => m.position.set(lerp(P[0] + 2, P[0], u), lerp(P[1] + 6, P[1], u), lerp(P[2] + 1, P[2], u)), E.out)); Son.joue('boum'); G.quake = .4; fx.burst(new V3(f.x, f.y + .8, f.z), { n: 40, color: [...C_FONCTIONS, '#fff'], shape: 1, s: .5, speed: 4, up: 1 }); await c.att(.45);
  await c.g(tween(1, u => { m.position.y = P[1] + u * 6; f.k.position.y = f.y + u * 6; f.h.material.opacity = .55 * (1 - u); }, E.inn)); await c.dit('Quelqu’un les a tous pris.', 2.2);
}

async function ouverture() {
  const hero = player.root; hero.visible = false; setZone('ext', -34, 7.4); hero.visible = false;
  const vue = await Cine.joue(async c => {
    /* 1. Le cristal brille au-dessus de la place, puis une main l'emporte */
    const [px, pz] = VILLE.place; G.q = 6; Son.musique('ville'); c.plan([px + 6, 9.4, pz + 20], [px, 7.4, pz - 3], { vers: [px + 3, 7.6, pz + 15.5], vise: [px, 7.6, pz - 2], d: 6 }); await c.noir(false, 1); await c.dit('Au royaume de Croustillac, tout marche grâce aux onze Cristaux des Maths.', 4);
    await volDesCristaux(c); G.q = 0; await COUPE(c, () => { setZone('ext', -34, 7.4); player.root.visible = false; $('game').classList.add('gris'); c.plan([-10, 17, 22], [-30, 2, 0], { vers: [-44, 14, 25], vise: [-35, 2.5, -3], d: 8.5, e: u => u, nuit: 1 }); });
    /* 2. La ville vue d'en haut */
    await c.dit('Depuis, le Comité des Sujets Impossibles impose la Grande Révision.', 3.8); await c.dit('Plus de goûter, plus de jeux, plus de musique. On révise, jour et nuit.', 4);
    /* 3. Les habitants */
    const gas = byId('gaspard').model, noe = byId('noe').model, bas = byId('basile').model, sc = async (n, o, t, d) => { await COUPE(c, () => c.pres(n, o)); await c.dit(t, d); };
    gas.mood = 'sad'; { let k = 0; c.fais(dt => { k += dt; gas.pose = k % 1.5 < .75 ? 'wind' : 'swing'; }); } await sc(gas, { a: .55, l: innerWidth < innerHeight ? 4 : 5.2, h: 1.9 }, 'Gaspard frappe un fer froid. Sa forge ne s’allume plus.');
    noe.mood = 'sad'; { const r = noe.root, b = c.pose(mesh([part(rbox(.42, .2, .24, .03), ['#a8452f', '#e07a52'])])); c.fais(() => { const a = r.rotation.y; b.position.set(r.position.x + Math.sin(a) * .42, r.position.y + .52 + Math.sin(TIME.value * 5) * .03, r.position.z + Math.cos(a) * .42); b.rotation.set(0, a, Math.sin(TIME.value * 5) * .25); }); noe.pose = 'guard'; r.rotation.y = .35; byId('noe').want = undefined; } await sc(noe, { a: .25, l: 3.8, h: 1.3, y: .7 }, 'Noé joue avec une brique. On lui a pris sa console.');
    await COUPE(c, () => { setZone('hotel', SALLES.hotel.x, 2.6); player.root.visible = false; const q = byId('colette').model; q.mood = 'sad'; COLETTE(q); c.pres(q, { a: .35, l: 4, h: 1.6 }); }); await c.dit('Colette fait défiler sa tartine, comme un téléphone.');
    await COUPE(c, () => { setZone('ext', -34, 7.4); player.root.visible = false; const [x, z] = LIEU.mur; c.plan([x - 3.6, 2.5, z + 6.4], [x + .2, 1.2, z + .8], { vers: [x - 2.6, 2.2, z + 5.6], d: 6, e: u => u }); }); await c.dit('On fait la queue devant un mur blanc. Avant, il y avait un écran.');
    bas.mood = 'sad'; await sc(bas, { a: .5, l: 4.6, h: 1.7 }, 'Et Basile, qui n’a pas dormi depuis trois jours, récite ses leçons à un lampadaire.');
    /* 4. Une fiche s'envole jusqu'au château */
    const f = c.pose(ficheVolante()), K = new THREE.CatmullRomCurve3([[-29.5, 1.2, 3.4], [-31, 2.4, 5], [-34, 4.4, 4.4], [-36.4, 4, -1], [-35.4, 5.4, -7], [-34, 6.1, -14.6]].map(p => new V3(...p))); Son.musique('titre'); const vol = u => { const p = K.getPoint(u), q = K.getPoint(Math.max(0, u - .13)); f.position.copy(p); f.rotation.set(Math.sin(u * 26) * .5 - .4, u * 7, Math.sin(u * 19) * .5); c.vue = { p: [q.x + 2.2, q.y + 1.5 + u, q.z + 5.2], v: [p.x, p.y, p.z] }; if (u < .13) { c.vue.p[0] = K.getPoint(0).x + 2.2; } };
    await COUPE(c, () => { c.jeton++; vol(0); }); await c.g(tween(5.4, vol, E.io)); await c.noir(true, .6); f.visible = false;
    /* 5. La chambre de Pip */
    $('game').classList.remove('gris'); setZone('pipch', 900, 1.2); player.root.visible = false; const X = 897.3, pip = c.acteur(makeHero(G.team[0]), X, -1.2, 0, .84), couv = c.pose(mesh([part(rbox(1.6, .66, 1.42, .26), ['#a8213f', '#e8586e'], { p: [0, 0, 0] }), part(rbox(1.62, .2, .3, .09), ['#d8d4e4', '#ffffff'], { p: [0, .25, -.62] })]));
    pip.root.rotation.set(-Math.PI / 2, 0, 0); pip.mood = 'dort'; couv.position.set(X, .98, -1.42); c.fais(dt => { if (pip.root.rotation.x < -1) couv.scale.y = 1.03 + Math.sin(TIME.value * 1.6) * .03; }); c.plan([X + 3.4, 3.4, 2.4], [X, .9, -1.8], { vers: [X + 1.7, 3, .3], vise: [X, 1, -2.1], d: 6, nuit: .82 }); await c.noir(false, .8); await c.att(1);
    f.visible = true; const A0 = [X + 2.4, 2.6, -3], A1 = [X, 1.36, -2.13]; c.jeton++; await c.g(tween(2.2, u => { f.position.set(lerp(A0[0], A1[0], u) + Math.sin(u * 14) * .3 * (1 - u), lerp(A0[1], A1[1], u), lerp(A0[2], A1[2], u)); f.rotation.set(-Math.PI / 2 + Math.sin(u * 12) * .5 * (1 - u), 0, Math.sin(u * 9) * .5 * (1 - u)); }, E.io)); await c.att(1.1);
    Son.musique('sombre'); G.quake = 1.4; Son.joue('boum'); $('cinetxt').classList.add('cri'); c.txt('« JE NE SUIS PAS CONTENT !!! »'); f.visible = false; pip.mood = 'surprise'; await c.g(tween(.35, u => { pip.root.rotation.x = -Math.PI / 2 * (1 - u); pip.root.position.set(X, lerp(.84, .5, u), lerp(-1.2, -1.5, u)); }, E.out)); pip.pose = 'sit'; couv.visible = false; fx.burst(new V3(X, 2.2, -1.6), { n: 14, color: ['#fffbe8', '#fff'], s: .4, speed: 3, up: 2 }); c.plan([X + 2.7, 2.5, 2.3], [X, 1.4, -1.6], { vers: [X + 2.3, 2.6, 1.8], d: 4 }); await c.att(2.4); c.txt(''); $('cinetxt').classList.remove('cri');
    const g = c.acteur('garde', 900, 3.6, Math.PI); g.speed = 3; await c.g(tween(1.2, u => { g.root.position.set(lerp(900.4, 899.3, u), 0, lerp(3.6, -.5, u)); }, u => u)); g.speed = 0; g.root.rotation.y = -Math.PI / 2 - .35; Son.joue('ok'); c.plan([898.8, 2.7, 5], [898.4, 1.45, -1], { vers: [898.7, 2.6, 4.4], d: 9 });
    await c.parle([['garde', 'Pip ! Debout !'], ['pip', 'J’ai entendu. Tout le royaume a entendu. Qu’est-ce qu’il a, le roi ?', 'doute'], ['garde', 'On a touché à son goûter. Il te demande au palais, immédiatement.'], ['pip', '…C’est grave.', 'surprise']], { pip, garde: g });
    await c.noir(true, .25); pip.pose = 'idle'; pip.mood = 'normal'; pip.setWeapon(armeDe(G.team[0])); pip.root.position.set(899.6, 0, .9); pip.root.rotation.y = .5; g.root.visible = false; Son.musique('palais'); c.pres(pip, { a: .1, l: 4.4 }); await c.noir(false, .2); await c.att(.5);
    /* 6. Son nom */
    await c.nom(pip, 'Pip', 'Épéiste. Fils adoptif du roi.', '#3b7be0', { a: .1, l: 4.2 }); await c.noir(true, .3);
  });
  G.q = 0; for (const k of ['gaspard', 'noe', 'colette', 'basile']) { const m = byId(k).model; m.pose = 'idle'; m.mood = m.o.mood || 'normal'; }
  if (G.zone !== 'pipch') setZone('pipch', 900, 1.2); player.root.visible = true; player.root.position.set(899.6, 0, .9); player.want = player.root.rotation.y = 0; applyState(); Son.musique(ambiance()); await fondu(false, .4);
  toast(matchMedia('(pointer: coarse)').matches ? 'Pose ton doigt sur l’écran et glisse pour marcher. <b>Sors de la chambre</b> et va voir le roi.' : 'Flèches ou ZQSD pour marcher, Entrée pour parler. <b>Sors de la chambre</b> et va voir le roi.', 6); save();
}

/* Un modèle déjà en place : la caméra vient à lui, l'image se fige, puis on reprend le dialogue */
async function presente(m, ...a) { await Cine.joue(c => c.nom(m, ...a)); if (Cine.passee) await fondu(false, .3); }
/* Fenouil, observateur du roi : il note tout, et il soigne le garde que le dernier cri a sonné */
async function presenteFenouil(m) {
  const p = m.root.position, y = m.root.rotation.y, mo = m.mood;
  await Cine.joue(async c => {
    const note = c.pose(mesh([part(rbox(.5, .06, .36, .02), ['#1f6a4a', '#4ab88a'], { p: [0, 0, 0] }), part(rbox(.44, .05, .32, .01), '#fffbe8', { p: [0, .035, 0] })])), ecrit = c.fais(() => { const a = m.root.rotation.y; note.position.set(p.x + Math.sin(a) * .5, p.y + .78 + Math.sin(TIME.value * 9) * .012, p.z + Math.cos(a) * .5); note.rotation.set(.5, a, 0, 'YXZ'); }), g = c.acteur('garde', p.x + 2.1, p.z + .5, -.5);
    npcs.forEach(n => { if (n.zone === 'trone' && n.kind === 'garde') n.model.root.visible = false; }); m.pose = 'idle'; m.mood = 'normal'; m.root.rotation.y = .3; g.pose = 'hurt'; g.mood = 'surprise'; g.root.visible = false; c.pres(m, { a: .3, l: 3.9, h: 1.7, cote: -.3 }); await c.dit('« Colère du roi, la quatrième de la matinée. Trois points au-dessus de la moyenne. »', 4);
    await c.noir(true, .15); ecrit(); note.visible = false; g.root.visible = true; Son.joue('ko'); m.root.rotation.y = 1.3; m.pose = 'idle'; c.plan([p.x + 2.4, p.y + 2, p.z + 6.4], [p.x + 1.1, p.y + .9, p.z], { vers: [p.x + 1.6, p.y + 1.8, p.z + 5.4], d: 4 }); await c.noir(false, .15); await c.dit('Le garde était un peu trop près.', 1.9);
    m.pose = 'cast'; Son.joue('soin'); fx.burst(new V3(p.x + 2.1, p.y + 1, p.z + .5), { n: 46, color: ['#a8ffd0', '#ffffff', '#6fe0a0'], shape: 1, s: .5, speed: 2.6, up: 3, g: -1, life: 1.3 }); await c.att(.9); g.pose = 'win'; g.mood = 'happy'; await c.att(1); g.root.visible = false; m.pose = 'idle'; m.mood = 'happy'; m.root.rotation.y = .3;
    await c.nom(m, 'Fenouil', 'Observateur du roi. Il soigne, et il note tout.', '#2fae78', { a: .1 });
  });
  m.root.rotation.y = y; m.mood = mo; m.pose = 'idle'; npcs.forEach(n => { if (n.zone === 'trone' && n.kind === 'garde') n.model.root.visible = !n.on || n.on(); }); if (Cine.passee) await fondu(false, .3);
}

/* Mirabelle, au milieu des Gélous */
async function presenteMirabelle(m) {
  const y = m.root.rotation.y, mo = m.mood, V = [0, 1, 2].map(i => byId('ge' + i).model), Y = V.map(v => v.root.rotation.y);
  await Cine.joue(async c => {
    const p = m.root.position, tir = async i => { const q = V[i].root.position; m.root.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); m.pose = 'wind'; await c.att(.35); m.pose = 'cast'; Son.joue('swing'); fx.burst(new V3(q.x, q.y + .7, q.z), { n: 26, color: ['#ff7a2e', '#ffd75e', '#ff4a8a'], s: .6, speed: 4, up: 2.5 }); G.quake = .3; V[i].pose = 'hurt'; await c.att(.45); V[i].pose = 'idle'; };
    Son.musique('combat'); m.mood = 'angry'; c.plan([p.x + 6.4, p.y + 4.6, p.z + 8.4], [p.x, p.y + .8, p.z + .8], { vers: [p.x + 3.4, p.y + 2.1, p.z + 6.2], d: 3.6 }); await c.att(.7); await tir(0); await tir(2); await tir(1); m.pose = 'idle'; m.mood = 'malicieux'; m.root.rotation.y = .5; await c.att(.2);
    { // le bouquet final
      m.pose = 'cast'; const x = p.x - 1, z = p.z - 5, f = c.pose(glow('#ffe08a', 1.2, 1)); c.plan([p.x + 2.4, p.y + 1.5, p.z + 8], [p.x - .4, p.y + 2.6, p.z - 2], { vers: [p.x + 2, p.y + 1.4, p.z + 7.4], vise: [p.x - .4, p.y + 4.9, p.z - 3], d: 1.6 }); Son.joue('swing'); await c.g(tween(.9, u => { f.position.set(lerp(p.x, x, u), p.y + 1.4 + u * 6, lerp(p.z, z, u)); }, E.out)); f.visible = false;
      for (const [a, b, col] of [[0, 0, ['#ff7a2e', '#ffd75e']], [-3, 1.1, ['#8a4fd0', '#ffb0f0']], [2.6, .7, ['#5fd0ff', '#ffffff']]]) { Son.joue('boum'); fx.burst(new V3(x + a, p.y + 7.2 + b, z), { n: 70, color: col, shape: 1, s: .8, speed: 6, up: 0, g: 1.5, life: 1.3, spread: .1 }); await c.att(.4); } await c.att(.7); m.pose = 'idle'; }
    V[1].root.visible = false; await c.nom(m, 'Mirabelle', 'Artificière du roi. Interdite de cuisine.', '#8a4fd0', { a: -.1, l: 4 }); V[1].root.visible = true;
    const n = c.acteur('geloub', p.x - 1.7, p.z - 1.1, .9); let t = 0; const h0 = n.root.position.y; c.fais(dt => { t += dt; n.root.position.y = h0 + Math.max(0, 5 * (1 - t * 2.4)); }); c.plan([p.x + 1.6, p.y + 1.9, p.z + 4.6], [p.x - .5, p.y + .9, p.z], { d: 2, vers: [p.x + 1.3, p.y + 1.8, p.z + 4.2] }); await c.att(.42); Son.joue('boum'); G.quake = .35; m.mood = 'surprise'; await c.dit('Un Gélou de plus vient d’arriver derrière elle.', 2.4);
  });
  V[1].root.visible = true; m.root.rotation.y = y; m.mood = mo; m.pose = 'hurt'; V.forEach((v, i) => { v.pose = 'idle'; v.root.rotation.y = Y[i]; }); if (Cine.passee) await fondu(false, .3);
}

/* ----- Fin de l'acte 1 ----- */
/* Le Comité, dans le noir. On ne voit que des silhouettes, et le président de dos. */
{
  const N = (o = {}) => Object.assign({ chez: 1, name: '???', expr: 'cruel', skin: '#1a1426', hair: '#0e0a18', hair2: '#0e0a18', hs: 'court', face: { eye: '#ff4a4a', sclera: '#2a0a14', lueur: '#ff2f2f', noBlush: 1, noMouth: 1, noNose: 1, brow: '#0e0a18' }, tenue: 'redingote', top: '#120e1c', manteau: '#171226', sleeve: '#171226', gilet: '#120e1c', noeud: '#120e1c', cuff: '#2a2238', glove: '#120e1c', pants: '#0e0a18', boots: '#0e0a18', weapon: null }, o);
  Object.assign(CAST, { ombreA: N({ wide: 1.3, scale: 1.2 }), ombreB: N({ hat: 'top', hatC: '#120e1c', hatC2: '#0e0a18', band: '#2a2238' }), ombreC: N({ scale: .72, hs: 'couettes' }), ombreD: N({ hs: 'crete', scale: 1.1 }), president: N({ hair: '#5a5468', hair2: '#3f3a4c', hs: 'catogan', dos: 1, manteau: '#262038', sleeve: '#262038', cuff: LAITON, scale: 1.25 }) });
}
SALLES.comite = { x: 960, dx: 6, z0: -5, z1: 6, sortie: () => [-34, -9], fond: '#07040e', zoom: 1 };
function salleComite() {
  const g = new THREE.Group(), L = [part(cyl(9, 9, .1, 48), ['#0d0818', '#1c1430'], { p: [0, -.05, 0] }), part(rbox(7.4, .2, 2.3, .08), ['#2a1a2c', '#4a2f44'], { p: [0, 1, 0] }), ...[-3, 3].map(x => part(rbox(.4, 1, 1.6, .06), '#1c1020', { p: [x, .5, 0] }))], chaise = (x, z, r) => { const q = r ? 1 : -1; return [part(rbox(.7, .12, .6, .04), '#3a2438', { p: [x, .5, z] }), part(rbox(.7, 1.5, .12, .05), '#3a2438', { p: [x, 1.1, z + q * .3] }), part(sph(.09, 10, 8), LAITON, { p: [x, 1.9, z + q * .3], k: 2 })]; };
  for (let i = 0; i < 6; i++) L.push(...chaise(-3 + i * 1.2, -1.6, 0)); for (const x of [-3, 3]) L.push(...chaise(x, 1.7, 1)); // le flacon d'encre, à moitié vide, et un encrier qui coule
  L.push(part(cyl(.16, .2, .2, 18), '#0a0612', { p: [.55, 1.2, .3] }), part(cyl(.05, .05, .1, 12), LAITON, { p: [.55, 1.56, .3], k: 2 }), part(rbox(.5, .02, .7, .01), '#efe6cf', { p: [-.3, 1.12, .3], r: [0, .2, 0] })); g.add(mesh(L)); const v = new THREE.Mesh(new THREE.CylinderGeometry(.17, .21, .4, 18), new THREE.MeshBasicMaterial({ color: '#b8a8ff', transparent: true, opacity: .22, depthWrite: false })); v.position.set(.55, 1.3, .3); g.add(v);
  const l = glow('#ff5a4a', 5, .22); l.position.set(0, 2.6, -.6); g.add(l); g.position.x = 960; return g;
}
async function finActe1() {
  const cache = v => [player, ...followers].forEach(m => { m.root.visible = v; }), va = (z, x, y) => { setZone(z, x, y); cache(false); }; VOILE_NUIT.style.display = 'block'; VOILE_NUIT.style.opacity = 1; await iris(false, .1);
  await Cine.joue(async c => {
    /* Les étoiles se rallument */
    const [tx, tz] = L4(...LO.tour); va('angles', ...L4(LO.tour[0], LO.tour[1] + 8)); const e = angles.etoiles; e.visible = false; Son.musique('sombre'); c.plan([tx + 9, 25, tz + 29], [tx, 27, tz], { vers: [tx + 7, 24.4, tz + 27], vise: [tx + 1, 35, tz - 6], d: 7 }); await c.noir(false, 1); await c.dit('Cette nuit-là, à Pente-Douce, quelqu’un ouvrit un bocal.', 3.2);
    Son.musique('titre'); Son.joue('lumiere'); e.visible = true; fx.burst(new V3(tx, 33, tz - 4), { n: 60, color: ['#fff6c8', '#fff', '#c8dcff'], shape: 1, s: .8, speed: 9, up: 3, g: 0, life: 2.2 }); await c.dit('Et les étoiles sont revenues, une par une.', 3.6);
    /* Les mondes libérés */
    const T = [['ext', () => { va('ext', -36, 3); c.pres(byId('gaspard').model, { a: .6, l: innerWidth < innerHeight ? 3.8 : 6, h: 2.2 }); }, 'À Croustillac, la forge est chaude.']]; if (!LEGER) T.push(['monts', () => { const b = PONTS[0], x = (b.x0 + b.x1) / 2, z = b.z + OZ; va('monts', x, z); const h = heightAt(x, z); c.plan([x - 9, h + 9, z + 9], [x, h, z], { vers: [x - 6, h + 8, z + 9], d: 5, e: u => u }); }, 'Dans les Monts Triangles, les ponts tiennent debout.'], ['lettres', () => { const n = byId('honorine'); va('lettres', n.x, n.z + 3); c.pres(n.model, { a: .5, l: 6, h: 2.2 }); }, 'À Pointe-Virgule, les livres ont retrouvé leurs lettres.']);
    for (const [, f, t] of T) { await COUPE(c, f); await c.dit(t, 3.2); }
    /* La terrasse, et les quatre pages */
    const [bx, bz] = L4(18, -41), by = heightAt(bx, bz), A = {}; let R = []; await COUPE(c, () => { va('angles', bx, bz); R = G.team.map((h, i) => { const m = c.acteur(makeHero(h), bx + [0, 1.5, -1.5][i], bz + [-1.2, -.2, -.2][i], [0, -1.2, 1.2][i]); A[h.id] = m; return m; }); const D = [[-.5, 0], [.15, -.1], [-.2, .75], [.5, .65]]; D.forEach(([x, z], i) => { const f = c.pose(ficheVolante()); f.position.set(bx + x, by + .06 + i * .01, bz + z); f.rotation.set(-Math.PI / 2, 0, (i - 1.5) * .25); }); c.plan([bx + 1.6, by + 3.8, bz + 7.6], [bx, by + .5, bz], { vers: [bx + .6, by + 3.3, bz + 6.2], d: 9 }); }); await c.att(.4);
    await c.parle([['mira', 'Quatre pages. Le sceau du roi, le papier du roi, et du chocolat.', 'normal'], ['pip', 'Beaucoup de gens aiment le chocolat.', 'normal'], ['fen', 'C’est vrai. Mais très peu ont le sceau.', 'normal'], ['pip', 'Le roi m’a élevé. Il n’aurait jamais fait ça.', 'sad']], A);
    /* Mirabelle, seule, et une lampe au loin */
    await COUPE(c, () => { const m = A.mira, x = bx - 6, z = bz + 2; m.root.position.set(x, heightAt(x, z), z); m.root.rotation.y = 1.1; m.mood = 'sad'; const p = c.pose(mesh([part(rbox(.2, .34, .04, .02), '#2a2450'), part(rbox(.16, .27, .05, .01), '#a8f3ff')], { mat: toonMat({ emissive: '#7fe6ff', emissiveIntensity: .5 }) })); p.position.set(x + .42, heightAt(x, z) + .66, z + .24); p.rotation.y = 1.1 + Math.PI; const l = c.pose(glow('#ffe9a0', 1.6, 1)); l.position.set(x + 14, by + 7, z - 26); c.fais(() => { l.material.opacity = Math.sin(TIME.value * 3) > .3 ? 1 : .08; }); const k = innerWidth < innerHeight ? .8 : 0; c.plan([x + 1.2 - k, by + 1.7, z + 6], [x + 1.5 - k, by + 1.9, z], { vers: [x + 1.4 - k, by + 1.6, z + 5.2], d: 6, nuit: .85 }); }); await c.dit('Au loin, une lampe clignote. Mirabelle la regarde longtemps, et ne dit rien.', 4.6);
    /* Le Comité */
    Son.musique('sombre'); await COUPE(c, () => { va('comite', 960, 4); c.pose(salleComite()); [['ombreA', -3], ['moyenne', -.6], ['mediane', .6], ['ombreC', 3]].forEach(([k, x]) => { const m = c.acteur(k, 960 + x, -1.5, 0, k === 'ombreC' ? .55 : .2); m.setWeapon(null); m.pose = 'sit'; m.mood = 'cruel'; }); [['ombreB', -3, .5], ['ombreD', 3, -.5]].forEach(([k, x, r]) => { const m = c.acteur(k, 960 + x, 1.6, Math.PI + r, .2); m.pose = 'sit'; }); const n = c.acteur('president', 960, 2.2, Math.PI); c.pn = n; c.plan([960 + 3.4, 3.9, 8.8], [960.2, 1.2, 0], { vers: [960 + 2.4, 3.3, 5.8], vise: [960.2, 1.2, -.1], d: 11, nuit: .62 }); });
    await c.dit('Dans une salle sans fenêtre, le Comité est réuni. Des chaises restent vides.', 4.2); await c.parle([['president', 'Quatre cristaux perdus.', 'normal'], ['mediane', 'Ils sont trois. Et ils sont très jeunes.', 'normal'], ['president', 'Je suis sincèrement désolé.', 'normal'], [null, 'Il se sert une goutte d’encre. Sa main tremble.'], ['president', 'Rendez le sujet plus difficile. Et reprenez tous un peu d’encre.', 'normal']], { president: c.pn }); Son.joue('boum'); await c.noir(true, 1); await c.titre('Fin de l’acte 1');
  });
  if (angles) angles.etoiles.visible = true; setZone('trone', TX, -2.6); cache(true); applyState(); $('iris').style.display = 'block'; $('iris').style.width = $('iris').style.height = 0; VOILE_NUIT.style.opacity = 0; VOILE_NUIT.style.display = 'none';
}
