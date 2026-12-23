'use strict';
/* ---------- Visages dessinés, avec expressions ---------- */
const faceCache = {};
function faceTex(f, mood) {
  const key = JSON.stringify(f) + mood; if (faceCache[key]) return faceCache[key];
  return faceCache[key] = canvasTex(256, 256, x => {
    const eye = f.eye || '#3a78c9', ink = f.ink || '#2b1836', brow = f.brow || ink; x.lineCap = 'round'; x.lineJoin = 'round';
    const ang = mood === 'angry' || (f.angry && mood !== 'happy' && mood !== 'hurt');
    if (!f.noBlush) for (const s of [-1, 1]) { x.fillStyle = 'rgba(255,110,110,.38)'; x.beginPath(); x.ellipse(128 + s * 76, 176, 17, 10, 0, 0, 7); x.fill(); }
    for (const s of [-1, 1]) {
      const ex = 128 + s * 45, ey = 138; x.strokeStyle = ink; x.lineWidth = 7;
      if (mood === 'blink' || mood === 'happy' || mood === 'ko') {
        x.beginPath();
        if (mood === 'ko') { x.moveTo(ex - 16, ey - 14); x.lineTo(ex + 16, ey + 14); x.moveTo(ex + 16, ey - 14); x.lineTo(ex - 16, ey + 14); }
        else if (mood === 'happy') x.arc(ex, ey + 10, 20, Math.PI * 1.1, Math.PI * 1.9); else x.arc(ex, ey - 6, 20, Math.PI * .15, Math.PI * .85);
        x.stroke();
      } else if (mood === 'hurt') { x.beginPath(); x.moveTo(ex + s * 17, ey - 15); x.lineTo(ex - s * 13, ey); x.lineTo(ex + s * 17, ey + 15); x.stroke(); }
      else {
        x.save(); x.beginPath(); x.ellipse(ex, ey, 21, 32, 0, 0, 7); x.clip();
        x.fillStyle = f.sclera || '#fff'; x.fillRect(ex - 30, ey - 40, 60, 80);
        const ix = ex - s * 4, g = x.createLinearGradient(0, ey - 28, 0, ey + 30); g.addColorStop(0, ink); g.addColorStop(.45, eye); g.addColorStop(1, '#fff');
        x.fillStyle = g; x.beginPath(); x.ellipse(ix, ey + 3, 17, 28, 0, 0, 7); x.fill();
        x.fillStyle = ink; x.beginPath(); x.ellipse(ix, ey + 2, 8, 14, 0, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ix - 6, ey - 11, 6, 8, 0, 0, 7); x.fill(); x.beginPath(); x.arc(ix + 6, ey + 14, 3.5, 0, 7); x.fill();
        if (ang) { x.fillStyle = f.lid || '#f6c9a6'; x.beginPath(); x.moveTo(ex - 40, ey - 45); x.lineTo(ex + 40, ey - 45); x.lineTo(ex + 28, ey - (s > 0 ? 28 : 6)); x.lineTo(ex - 28, ey - (s > 0 ? 6 : 28)); x.fill(); }
        x.restore();
        x.lineWidth = 8; x.beginPath();
        if (ang) { x.moveTo(ex - s * 22, ey - 8); x.lineTo(ex + s * 22, ey - 27); } else x.ellipse(ex, ey, 21, 32, 0, Math.PI * 1.12, Math.PI * 1.88);
        x.stroke();
        if (f.lash) { x.lineWidth = 5; x.beginPath(); x.moveTo(ex + s * 18, ey - 17); x.lineTo(ex + s * 30, ey - 25); x.stroke(); }
      }
      x.strokeStyle = brow; x.lineWidth = f.browW || 6; x.beginPath();
      if (ang) { x.moveTo(ex - s * 24, ey - 30); x.lineTo(ex + s * 22, ey - 52); } else if (mood === 'hurt' || mood === 'sad') { x.moveTo(ex - s * 18, ey - 56); x.lineTo(ex + s * 20, ey - 43); } else { x.moveTo(ex - s * 17, ey - 47); x.quadraticCurveTo(ex, ey - 55, ex + s * 18, ey - 47); }
      x.stroke();
    }
    if (f.noMouth) return;
    x.strokeStyle = '#8a3040'; x.lineWidth = 6; x.beginPath();
    if (mood === 'talk' || mood === 'happy') { x.fillStyle = '#a83248'; x.arc(128, 186, mood === 'happy' ? 17 : 12, 0, Math.PI); x.closePath(); x.fill(); x.stroke(); }
    else if (ang || mood === 'hurt' || mood === 'sad') x.arc(128, 206, 14, Math.PI * 1.15, Math.PI * 1.85); else x.arc(128, 182, 13, Math.PI * .15, Math.PI * .85);
    x.stroke();
  });
}

/* ---------- Petits personnages « chibi » ---------- */
const HEAD = .43, HC = .4; // rayon et hauteur du centre de la tête par rapport au cou
function hairParts(o) {
  const c = o.hair, d = o.hair2 || c, L = [], cap = (r, y, z) => L.push(part(sph(r, 24, 18), [d, c], { p: [0, HC + y, z] }));
  const lock = (a, b, e, r) => L.push(part(tube([a, b, e], r), c));
  if (o.hs === 'spiky') {
    cap(.45, .05, -.08);
    // tignasse couchée sur le crâne, balayée vers la droite, avec un épi
    [[-.3, .2, 0], [-.12, .36, -.05], [.1, .38, -.05], [.3, .24, 0], [-.34, 0, -.2], [.34, .02, -.2], [-.2, .2, -.32], [.08, .24, -.34], [.26, .12, -.32], [-.12, -.02, -.4], [.12, -.02, -.4]].forEach(([x, y, z], i) => {
      const n = new V3(x, y, z).normalize(); lock([x * .85, HC + .05 + y * .85, z * .85 - .05], [x + n.x * .13 + .05, HC + .07 + y + n.y * .1, z + n.z * .13 - .08], [x + n.x * .2 + .14, HC - .06 + y, z + n.z * .2 - .14], .17);
    });
    lock([.02, HC + .44, -.05], [.03, HC + .62, -.02], [.14, HC + .7, .04], .07);
    lock([-.05, HC + .36, .27], [-.17, HC + .27, .42], [-.27, HC + .07, .43], .12); lock([.05, HC + .37, .28], [.12, HC + .28, .44], [.12, HC + .12, .47], .11); lock([.2, HC + .34, .22], [.3, HC + .22, .35], [.36, HC + .02, .33], .11); lock([-.22, HC + .33, .2], [-.36, HC + .2, .28], [-.4, HC - .04, .22], .13);
  } else if (o.hs === 'long') {
    cap(.455, .05, -.07);
    for (const s of [-1, 1]) { lock([s * .33, HC + .15, .12], [s * .43, HC - .15, .12], [s * .36, HC - .5, .16], .13); lock([s * .06, HC + .38, .26], [s * .22, HC + .28, .4], [s * .34, HC + .05, .33], .12); }
    [-.28, -.1, .1, .28].forEach(x => lock([x, HC + .1, -.3], [x * 1.3, HC - .25, -.42], [x * 1.1, HC - .68, -.34], .17));
  } else if (o.hs === 'bob') {
    cap(.46, .04, -.07);
    for (const s of [-1, 1]) { lock([s * .34, HC + .16, .1], [s * .46, HC - .08, .1], [s * .34, HC - .3, .2], .14); lock([s * .04, HC + .39, .25], [s * .18, HC + .29, .42], [s * .33, HC + .08, .36], .12); }
    [-.25, 0, .25].forEach(x => lock([x, HC, -.32], [x * 1.2, HC - .2, -.38], [x, HC - .36, -.24], .19));
  } else if (o.hs === 'bun') { cap(.455, .05, -.08); L.push(part(sph(.18), c, { p: [0, HC + .46, -.2] })); for (const s of [-1, 1]) lock([0, HC + .4, .24], [s * .22, HC + .3, .38], [s * .36, HC + .04, .28], .12); }
  else if (o.hs === 'fringe') for (const s of [-1, 1]) { lock([s * .02, HC + .36, .28], [s * .16, HC + .26, .43], [s * .3, HC + .05, .39], .12); }
  if (o.beard) {
    L.push(part(sph(.3, 18, 14), [o.beard2 || o.beard, o.beard], { p: [0, HC - .3, .2], s: [1.12, .95, .75] }));
    for (const s of [-1, 1]) L.push(part(tube([[0, HC - .13, .44], [s * .13, HC - .19, .46], [s * .27, HC - .1, .4]], .075, u => 1 - u * .8), o.beard));
    L.push(part(tube([[0, HC - .4, .3], [0, HC - .6, .34], [.03, HC - .78, .3]], .19), o.beard));
  }
  if (o.stache) for (const s of [-1, 1]) L.push(part(tube([[0, HC - .13, .45], [s * .2, HC - .2, .52], [s * .42, HC - .13, .47], [s * .55, HC + .05, .42], [s * .46, HC + .15, .42], [s * .4, HC + .07, .42]], .1, u => 1 - u * .75, 22), o.stache));
  return L;
}
function hatParts(o) {
  const L = [], c = o.hatC, h = o.hat;
  if (h === 'witch') {
    L.push(part(lathe([[0, .03], [.3, .04], [.62, -.03], [.8, .03], [.62, .0], [.4, .08], [0, .12]], 28), [c, o.hatC2 || c], { p: [0, HC + .22, -.03], r: [-.14, 0, .04] }));
    L.push(part(tube([[0, HC + .2, -.05], [0, HC + .52, -.08], [.05, HC + .84, -.2], [.24, HC + 1.02, -.36]], .42, u => Math.pow(1 - u, .85), 14, 18), [c, o.hatC2 || c]));
    L.push(part(new THREE.TorusGeometry(.38, .055, 8, 26), o.band || '#ffd75e', { p: [0, HC + .32, -.06], r: [Math.PI / 2 - .14, 0, 0] }));
    L.push(part(rbox(.16, .16, .05, .02), '#fff3b8', { p: [0, HC + .33, .35], r: [-.1, 0, .785] }));
  } else if (h === 'hood') {
    L.push(part(sph(.5, 26, 20), c, { p: [0, HC + .04, -.11] }));
    for (const s of [-1, 1]) { L.push(part(tube([[s * .25, HC + .34, -.08], [s * .33, HC + .56, -.1], [s * .36, HC + .74, -.12]], .17), c)); L.push(part(tube([[s * .26, HC + .4, .04], [s * .33, HC + .54, .01], [s * .355, HC + .66, -.04]], .09), '#ff9fb2')); }
    L.push(part(new THREE.TorusGeometry(.41, .05, 8, 30), o.trim, { p: [0, HC + .05, .13], r: [-.12, 0, 0] }));
  } else if (h === 'crown') {
    L.push(part(lathe([[.33, 0], [.36, .02], [.37, .16], [.34, .16], [.33, .02]], 26, false), '#ffcf3f', { p: [0, HC + .32, -.03] }), part(sph(.3), '#d83a52', { p: [0, HC + .42, -.03], s: [1, .7, 1] }));
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .52; L.push(part(new THREE.ConeGeometry(.085, .2, 8), '#ffcf3f', { p: [Math.sin(a) * .36, HC + .56, Math.cos(a) * .36 - .03] }), part(sph(.045, 8, 6), i % 2 ? '#4fd3ff' : '#ff5f7e', { p: [Math.sin(a) * .37, HC + .68, Math.cos(a) * .37 - .03] })); }
  } else if (h === 'helm') {
    L.push(part(sph(.48, 24, 18), [o.hatC2 || c, c], { p: [0, HC + .08, -.07] }), part(new THREE.TorusGeometry(.42, .05, 8, 26), o.trim || '#ffd75e', { p: [0, HC + .17, .02], r: [Math.PI / 2 + .35, 0, 0] }));
    if (o.plume) L.push(part(tube([[0, HC + .5, .05], [0, HC + .78, -.12], [0, HC + .7, -.42], [0, HC + .42, -.62]], .13, u => 1.1 - u * .8), o.plume));
  } else if (h === 'top') {
    L.push(part(cyl(.6, .6, .06, 26), c, { p: [0, HC + .32, -.04], r: [-.12, 0, .06] }), part(lathe([[0, 0], [.36, 0], [.33, .3], [.42, .62], [0, .64]], 26, false), [o.hatC2 || c, c], { p: [0, HC + .32, -.04], r: [-.12, 0, .06] }), part(cyl(.365, .365, .12, 26), o.band, { p: [0, HC + .42, -.05], r: [-.12, 0, .06] }));
    L.push(part(tube([[-.34, HC + .42, 0], [-.52, HC + .75, -.05], [-.62, HC + 1.08, -.25], [-.45, HC + 1.18, -.5]], .1, u => .5 + Math.sin(u * 3.1)), o.band));
  } else if (h === 'straw') L.push(part(lathe([[0, 0], [.7, -.04], [.72, 0], [.4, .06], [.36, .26], [0, .3]], 26), ['#e7b95a', '#ffe59a'], { p: [0, HC + .24, -.03], r: [-.1, 0, 0] }), part(cyl(.41, .42, .07, 24), '#e4574f', { p: [0, HC + .33, -.04], r: [-.1, 0, 0] }));
  else if (h === 'pig') {
    for (const s of [-1, 1]) L.push(part(tube([[s * .26, HC + .3, .05], [s * .4, HC + .48, .1], [s * .46, HC + .38, .24]], .13), '#f08ba0'));
    L.push(part(cyl(.15, .17, .16, 18), '#f07f98', { p: [0, HC - .08, .47], r: [Math.PI / 2, 0, 0] })); for (const s of [-1, 1]) L.push(part(sph(.035, 8, 6), '#8a3050', { p: [s * .06, HC - .08, .55], s: [1, 1.5, .6] }), part(new THREE.ConeGeometry(.04, .13, 8), '#fff', { p: [s * .14, HC - .18, .43] }));
    L.push(part(sph(.45, 20, 14), o.hatC || '#6b7390', { p: [0, HC + .12, -.09] }), part(new THREE.ConeGeometry(.08, .24, 10), '#dfe5f5', { p: [0, HC + .64, -.1] }));
  }
  return L;
}
function weaponParts(w) {
  if (w === 'sword') return [part(rbox(.1, .035, .78, .017), ['#cfdcf2', '#ffffff'], { p: [0, 0, .56] }), part(new THREE.ConeGeometry(.055, .16, 4), '#fff', { p: [0, 0, 1.02], r: [Math.PI / 2, 0, 0], s: [1, 1, .4] }), part(rbox(.32, .07, .08, .03), '#ffcf3f', { p: [0, 0, .16] }), part(sph(.05), '#4fd3ff', { p: [0, .03, .16] }), part(cyl(.032, .032, .22, 8), '#8a4b35', { r: [Math.PI / 2, 0, 0], p: [0, 0, .03] }), part(sph(.05), '#ffcf3f', { p: [0, 0, -.1] })];
  if (w === 'steel') return [part(rbox(.15, .04, .92, .02), ['#8fd6ff', '#ffffff'], { p: [0, 0, .62] }), part(new THREE.ConeGeometry(.08, .2, 4), '#fff', { p: [0, 0, 1.17], r: [Math.PI / 2, 0, 0], s: [1, 1, .4] }), part(rbox(.4, .08, .1, .03), '#ff7a4f', { p: [0, 0, .16] }), part(cyl(.032, .032, .24, 8), '#5a3b75', { r: [Math.PI / 2, 0, 0] })];
  const pole = (c, l, z = .1) => part(cyl(.032, .032, l, 8), c, { r: [Math.PI / 2, 0, 0], p: [0, 0, z] });
  if (w === 'rod') return [pole('#8a5a3c', .95), part(new THREE.OctahedronGeometry(.13), '#ff8a3c', { p: [0, 0, .68], s: [1, 1, 1.4] }), part(new THREE.TorusGeometry(.13, .03, 6, 18), '#ffcf3f', { p: [0, 0, .62] })];
  if (w === 'staff') return [pole('#f1d9ad', 1.05), part(new THREE.TorusGeometry(.15, .035, 8, 20), '#ffcf3f', { p: [0, 0, .76], r: [Math.PI / 2, 0, 0] }), part(sph(.075), '#7df0c0', { p: [0, 0, .76] })];
  if (w === 'spear') return [pole('#8a5a3c', 1.7, .1), part(new THREE.ConeGeometry(.08, .28, 8), '#e6eefc', { p: [0, 0, 1.06], r: [Math.PI / 2, 0, 0] }), part(rbox(.24, .05, .05, .02), '#ffcf3f', { p: [0, 0, .9] })];
  if (w === 'fork') { const L = [pole('#c9a6ff', 1.6, .15), part(rbox(.5, .09, .1, .04), '#ffd75e', { p: [0, 0, .95] })]; for (const x of [-.2, 0, .2]) L.push(part(cyl(.012, .045, .45, 8), '#fff0b0', { p: [x, 0, 1.18], r: [Math.PI / 2, 0, 0] })); return L; }
  return [];
}
const POSES = {
  idle: { ar: 0, al: 0, az: .22, tx: 0, hx: 0 }, ready: { ar: -.75, al: -.35, az: .35, tx: .1, hx: -.05, crouch: .04 }, cast: { ar: -2.5, al: -2.3, az: .35, tx: -.08, hx: -.25 }, wind: { ar: -3.0, al: -.6, az: .3, tx: -.2, hx: .1 }, swing: { ar: -.25, al: .5, az: .3, tx: .38, hx: -.2 },
  hurt: { ar: .5, al: .5, az: .8, tx: -.35, hx: -.2 }, guard: { ar: -1.35, al: -1.35, az: -.25, tx: .15, hx: .15, crouch: .08 }, win: { ar: -2.9, al: 0, az: .3, tx: -.05, hx: -.15 }, cheer: { ar: -2.8, al: -2.8, az: .3, tx: 0, hx: -.15 }, angry: { ar: -1.2, al: -1.2, az: .5, tx: .15, hx: 0 }, sit: { ar: -.6, al: -.6, az: .25, tx: 0, hx: 0 }, ko: { ar: -2.6, al: -2.6, az: .6, tx: 0, hx: 0 }
};
function makeChar(o) {
  const mat = toonMat(), M = l => mesh(l, { mat }), root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skin = o.skin || '#ffd9b8', w = o.wide || 1, T = [];
  if (o.robe) T.push(part(lathe([[0, .05], [.36, .05], [.4, .1], [.35, .28], [.25, .55], [.2, .72], [.1, .81], [0, .82]], 24), o.top, { s: [w, 1, w] }), part(new THREE.TorusGeometry(.385, .045, 8, 28), o.trim || '#fff', { p: [0, .1, 0], r: [Math.PI / 2, 0, 0], s: [w, w, 1] }));
  else T.push(part(lathe([[0, .28], [.2, .27], [.31, .3], [.27, .45], [.2, .66], [.12, .79], [0, .81]], 22), o.top, { s: [w, 1, w * .9] }), part(new THREE.TorusGeometry(.262, .035, 8, 24), o.belt || '#7a4a35', { p: [0, .46, 0], r: [Math.PI / 2, 0, 0], s: [w, w * .92, 1] }), part(rbox(.12, .1, .05, .02), '#ffcf3f', { p: [0, .46, .26 * w * .92] }));
  if (o.scarf) T.push(part(new THREE.TorusGeometry(.17, .085, 10, 22), o.scarf, { p: [0, .77, .01], r: [Math.PI / 2 - .15, 0, 0] }));
  if (o.pauldron) for (const s of [-1, 1]) T.push(part(sph(.15), o.pauldron, { p: [s * .27 * w, .7, 0], s: [1, .8, 1.05] }));
  if (o.fur) T.push(part(new THREE.TorusGeometry(.2, .1, 10, 24), '#fff', { p: [0, .74, .02], r: [Math.PI / 2 - .1, 0, 0], s: [w, w, 1] }));
  if (o.stripe) T.push(part(rbox(.13, .6, .05, .02), o.stripe, { p: [0, .38, .3 * w], r: [-.27, 0, 0] }));
  if (o.apron) T.push(part(rbox(.34, .36, .06, .03), o.apron, { p: [0, .4, .27 * w], r: [-.15, 0, 0] }));
  body.add(M(T));
  const head = new THREE.Group(); head.position.y = .76; body.add(head);
  const headL = [part(sph(HEAD, 28, 20), skin, { p: [0, HC, 0], s: [1, .95, .97] })]; if (o.hat !== 'pig' && o.hat !== 'hood') for (const s of [-1, 1]) headL.push(part(sph(.08, 10, 8), skin, { p: [s * .42, HC - .03, -.01], s: [.6, 1.1, .8] }));
  const hm = M([...headL, ...hairParts(o), ...hatParts(o)]); hm.receiveShadow = false; head.add(hm); // visage toujours net, sans ombre portée
  const fm = new THREE.MeshBasicMaterial({ transparent: true, map: faceTex(o.face || {}, 'normal'), depthWrite: false });
  const face = new THREE.Mesh(new THREE.SphereGeometry(HEAD * 1.012, 20, 16, Math.PI / 2 - .95, 1.9, Math.PI / 2 - .8, 1.5), fm); face.position.y = HC; face.scale.set(1, .95, .97); face.renderOrder = 3; head.add(face);
  const limb = (x, y, L) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.add(M(L)); body.add(g); return g; };
  const arm = s => limb(s * .24 * w, .69, [part(capsule(.085, .2), o.sleeve || o.top), part(sph(.09, 12, 10), o.glove || skin, { p: [0, -.31, 0] })]);
  const leg = s => limb(s * .125, .34, [part(capsule(.092, .14), o.pants || '#5b6b9e'), part(sph(.115, 14, 10), o.boots || '#7a4a35', { p: [0, -.245, .045], s: [.95, .78, 1.4] })]);
  const armL = arm(1), armR = arm(-1), legL = leg(1), legR = leg(-1); let weapon = null, cape = null;
  const setWeapon = n => { if (weapon) armR.remove(weapon); weapon = null; if (n) { weapon = M(weaponParts(n)); weapon.position.y = -.32; armR.add(weapon); } };
  setWeapon(o.weapon);
  if (o.cape) { cape = new THREE.Group(); cape.position.set(0, .74, -.16 * w); cape.add(M([part(deform(new THREE.BoxGeometry(1, 1, .05, 10, 8, 1), v => { const t = .5 - v.y; const wd = lerp(.34, .82, t) * w; v.z += -Math.cos(v.x * 3) * .1 + Math.sin(v.x * 12) * .025 * t; v.x *= wd; v.y = -t * .64; }), o.cape)])); body.add(cape); }
  const c = { root, body, head, armL, armR, legL, legR, mat, o, pose: 'idle', mood: o.mood || 'normal', t: rand(0, 9), blink: rand(1, 4), h: 1.65 * (o.scale || 1), talkT: 0, speed: 0, weaponUp: o.weaponUp, setWeapon, hold: !!o.weaponUp };
  root.scale.setScalar(o.scale || 1);
  let shown = '', cur = { ar: 0, al: 0, az: .22, tx: 0, hx: 0 }, cr = 0;
  c.update = dt => {
    c.t += dt; c.blink -= dt; if (c.blink < -.12) c.blink = rand(1.8, 5); if (c.talkT > 0) c.talkT -= dt;
    let m = c.mood; if (c.pose === 'ko') m = 'ko'; else if (c.pose === 'hurt') m = 'hurt'; else if (c.talkT > 0 && Math.sin(c.t * 22) > 0) m = c.mood === 'angry' ? 'angry' : 'talk'; else if (c.blink < 0 && (m === 'normal' || m === 'angry')) m = 'blink';
    if (m !== shown) { shown = m; fm.map = faceTex(o.face || {}, m); }
    const mv = c.speed, P = POSES[c.pose] || POSES.idle, fast = c.pose === 'swing' ? 38 : c.pose === 'wind' ? 22 : 13, sw = Math.sin(c.t * (mv > 4 ? 15 : 10.5)), am = clamp(mv / 3, 0, 1) * .85;
    for (const k in cur) cur[k] = damp(cur[k], P[k], fast, dt);
    const br = Math.sin(c.t * 2.4); let ar = cur.ar - sw * am, al = cur.al + sw * am;
    if (c.pose === 'angry') { ar += Math.sin(c.t * 18) * .4; al -= Math.sin(c.t * 18) * .4; } if (c.hold) ar = -.25;
    armR.rotation.set(ar, 0, -cur.az - br * .03); armL.rotation.set(al, 0, cur.az + br * .03);
    legL.rotation.x = c.pose === 'sit' ? -1.4 : -sw * am * 1.05; legR.rotation.x = c.pose === 'sit' ? -1.4 : sw * am * 1.05;
    cr = damp(cr, P.crouch || 0, 12, dt);
    let y = Math.abs(sw) * am * .07 - cr; if (c.pose === 'win' || c.pose === 'cheer') y += Math.abs(Math.sin(c.t * 6)) * .16; if (c.pose === 'angry') y += Math.abs(Math.sin(c.t * 9)) * .06;
    body.position.y = y; body.scale.y = 1 + br * .012; body.rotation.x = cur.tx + am * .1; head.rotation.x = cur.hx - am * .08 + br * .02; head.rotation.z = c.talkT > 0 ? Math.sin(c.t * 7) * .05 : 0;
    body.rotation.z = damp(body.rotation.z, 0, 8, dt);
    if (cape) cape.rotation.x = damp(cape.rotation.x, .12 + am * .7 + Math.sin(c.t * 3) * .05, 8, dt);
    const lie = c.pose === 'ko' ? 1 : 0; c.lie = damp(c.lie || 0, lie, 9, dt); body.rotation.x -= c.lie * 1.45; body.position.y += c.lie * .28;
    if (weapon) weapon.rotation.x = c.weaponUp ? -Math.PI / 2 + .25 : 0;
  };
  c.update(0); return c;
}

/* ---------- Monstres ---------- */
function eyesParts(y, z, dx, r, angry) {
  const L = []; for (const s of [-1, 1]) L.push(part(sph(r, 12, 10), '#fff', { p: [s * dx, y, z], s: [.85, 1.15, .5] }), part(sph(r * .62, 10, 8), '#2b1836', { p: [s * dx * .92, y - r * .1, z + r * .32], s: [.85, 1.2, .5] }), part(sph(r * .22, 6, 5), '#fff', { p: [s * dx * .92 - r * .15, y + r * .3, z + r * .62] }), ...(angry ? [part(rbox(r * 1.9, r * .4, r * .3, .01), '#2b1836', { p: [s * dx, y + r * 1.25, z + r * .25], r: [0, 0, s * .4] })] : [])); return L;
}
function makeMonster(kind) {
  const mat = toonMat(), M = l => mesh(l, { mat }), root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const c = { root, body, mat, pose: 'idle', t: rand(0, 9), speed: 0, h: 1, sq: 0, setWeapon() { } }; let anim = () => { };
  if (kind === 'gelou' || kind === 'geloub') {
    const a = kind === 'gelou' ? ['#2f9be8', '#a6ecff'] : ['#f0559a', '#ffc2dc'];
    body.add(M([part(lathe([[0, 0], [.42, 0], [.55, .1], [.52, .34], [.34, .6], [.12, .8], [.03, .98], [0, 1]], 26), a), ...eyesParts(.38, .47, .19, .105), part(sph(.06, 10, 8), '#a83248', { p: [0, .22, .535], s: [1.5, .8, .4] }), part(sph(.08, 10, 8), '#fff', { p: [-.24, .62, .24], s: [1, .7, .5], r: [0, 0, .6] })])); c.h = 1.05;
    anim = () => { const s = Math.sin(c.t * (c.speed > .1 ? 9 : 3.4)); body.scale.set(1 - s * .07 + c.sq * .4, 1 + s * .1 - c.sq * .5, 1 - s * .07 + c.sq * .4); body.position.y = c.speed > .1 ? Math.max(0, s) * .3 : 0; };
  } else if (kind === 'champi') {
    const dots = [[0, .42, .1], [.34, .24, .3], [-.36, .2, .28], [.1, .1, .6], [-.3, .3, -.3], [.4, .2, -.25]];
    body.add(M([part(lathe([[0, 0], [.26, 0], [.32, .12], [.27, .4], [.3, .5], [0, .52]], 22), ['#fff', '#ffe9cc']), ...eyesParts(.3, .27, .12, .075, true), part(rbox(.12, .025, .03, .01), '#8a3040', { p: [0, .15, .315] }), part(lathe([[0, 0], [.45, -.05], [.62, .02], [.55, .26], [.3, .46], [0, .52]], 26), ['#d92f45', '#ff7a62'], { p: [0, .47, 0] }), ...dots.map(([x, y, z]) => { const n = new V3(x, y, z).normalize(); return part(sph(.1, 10, 8), '#fff6dc', { p: [n.x * .55, .53 + n.y * .43, n.z * .55], s: [1, .75, 1] }); }), ...[-1, 1].map(s => part(sph(.11, 10, 8), '#8a5a3c', { p: [s * .15, .05, .08], s: [1, .6, 1.4] }))])); c.h = 1.15;
    anim = () => { const s = Math.sin(c.t * (c.speed > .1 ? 11 : 3)); body.rotation.z = s * (c.speed > .1 ? .16 : .05); body.scale.set(1 + c.sq * .3, 1 + Math.sin(c.t * 3) * .04 - c.sq * .4, 1 + c.sq * .3); };
  } else if (kind === 'chovni') {
    body.add(M([part(sph(.36, 22, 16), ['#5a3f9e', '#9a78e8'], { s: [1, .95, .9] }), ...eyesParts(.05, .3, .15, .11, true), part(sph(.17), '#c9b0ff', { p: [0, -.16, .22], s: [1, .7, .6] }), ...[-1, 1].flatMap(s => [part(tube([[s * .2, .24, 0], [s * .28, .45, 0], [s * .33, .62, -.02]], .13), '#6d4fb8'), part(new THREE.ConeGeometry(.03, .1, 6), '#fff', { p: [s * .07, -.14, .33], r: [Math.PI, 0, 0] })])]));
    const wing = s => { const g = new THREE.Group(); g.position.set(s * .28, .08, 0); const sh = new THREE.Shape(); sh.moveTo(0, .08); sh.quadraticCurveTo(.4, .5, .85, .28); sh.quadraticCurveTo(.68, .1, .72, -.12); sh.quadraticCurveTo(.52, 0, .44, -.26); sh.quadraticCurveTo(.28, -.06, .16, -.24); sh.lineTo(0, -.12); g.add(M([part(new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: false, curveSegments: 6 }), '#7b5cc9')])); if (s < 0) g.rotation.y = Math.PI; const h = new THREE.Group(); h.add(g); g.position.set(0, 0, s < 0 ? .035 : 0); h.position.set(s * .28, .08, 0); body.add(h); return h; };
    const a = wing(1), b = wing(-1); c.h = 1.7;
    anim = () => { const s = Math.sin(c.t * 13); a.rotation.z = s * .6; b.rotation.z = -s * .6; body.position.y = 1.1 + Math.sin(c.t * 2.6) * .13 - c.sq * .3; body.scale.setScalar(1 + c.sq * .15); };
  } else if (kind === 'poule') {
    body.add(M([part(sph(.24), '#fff', { p: [0, .3, 0], s: [.9, .9, 1.15] }), part(sph(.15), '#fff', { p: [0, .52, .2] }), part(new THREE.ConeGeometry(.05, .13, 8), '#ffab2e', { p: [0, .51, .38], r: [Math.PI / 2, 0, 0] }), part(sph(.06), '#e8384f', { p: [0, .67, .2], s: [.5, 1, 1.4] }), part(tube([[0, .36, -.2], [0, .5, -.36], [0, .62, -.38]], .12), '#fff'), ...[-1, 1].flatMap(s => [part(sph(.025, 6, 5), '#2b1836', { p: [s * .1, .55, .3] }), part(cyl(.018, .018, .16, 6), '#ffab2e', { p: [s * .09, .08, 0] }), part(sph(.13), '#eef0ff', { p: [s * .19, .31, -.03], s: [.35, .7, 1.1] })])])); c.h = .8;
    anim = () => { body.rotation.x = c.speed > .1 ? Math.sin(c.t * 18) * .1 : Math.max(0, Math.sin(c.t * 1.7 + 2)) ** 6 * .7; };
  }
  c.update = dt => { c.t += dt; c.sq = damp(c.sq, c.pose === 'hurt' ? 1 : 0, 14, dt); anim(); }; c.update(0); return c;
}

/* ---------- Distribution ---------- */
const CAST = {
  pip: { name: 'Pip', hair: '#d9854a', hair2: '#a8522f', hs: 'spiky', face: { eye: '#2f8fe0', brow: '#8a4522' }, top: '#3f7fe0', sleeve: '#fff3e0', scarf: '#e8384f', pants: '#f3ead8', boots: '#8a4b35', glove: '#8a4b35', pauldron: '#dfe7f7' },
  mira: { name: 'Mirabelle', hair: '#ff8fb5', hair2: '#e05c96', hs: 'long', face: { eye: '#9a4fe0', lash: 1, brow: '#b04a7a' }, robe: 1, top: ['#4a3192', '#7a55cf'], trim: '#ffd75e', hat: 'witch', hatC: '#4a3192', hatC2: '#8a63e0', boots: '#3a2566', sleeve: '#6a48bd' },
  fen: { name: 'Fenouil', hair: '#7a4a35', hs: 'fringe', face: { eye: '#2fae78', brow: '#5a3325' }, robe: 1, top: ['#fff', '#fffaf0'], trim: '#ff7a62', stripe: '#ff7a62', hat: 'hood', hatC: '#fffaf0', boots: '#e07a5a', sleeve: '#fffaf0' },
  roi: { name: 'Roi Grognon IV', skin: '#ffc9ae', hair: '#fff', hs: 'bob', beard: '#fff', beard2: '#dfe3f5', face: { eye: '#7a4a35', brow: '#e8ebfa', browW: 15, angry: 1, noMouth: 1, ink: '#4a2030', lid: '#ffc9ae' }, robe: 1, wide: 1.28, top: ['#a8213f', '#e04058'], trim: '#fff', fur: 1, cape: '#7a1f45', hat: 'crown', mood: 'angry', scale: 1.12 },
  garde: { name: 'Garde', hair: '#8a5a3c', hs: '', face: { eye: '#5a6b8a' }, top: '#4a68b8', sleeve: '#dfe7f7', pauldron: '#dfe7f7', pants: '#5b6b9e', hat: 'helm', hatC: '#e6eefc', hatC2: '#aab8d8', plume: '#e8384f', weapon: 'spear', weaponUp: 1 },
  garde2: { name: 'Garde Robert', hair: '#8a5a3c', hs: '', face: { eye: '#5a6b8a', brow: '#5a3325', browW: 10 }, stache: null, top: '#4a68b8', sleeve: '#dfe7f7', pauldron: '#dfe7f7', pants: '#5b6b9e', hat: 'helm', hatC: '#e6eefc', hatC2: '#aab8d8', plume: '#3fae6a', weapon: 'spear', weaponUp: 1, wide: 1.2 },
  zeb: { name: 'Zébulon', hair: '#3f7f6a', hair2: '#2a5f55', hs: 'bob', face: { eye: '#d98a1f' }, top: '#f0a03c', sleeve: '#fff3e0', apron: '#4fae8a', pants: '#7a4a35', hat: 'straw' },
  mamie: { name: 'Mamie Clafoutis', hair: '#e3dcf0', hair2: '#b9aed0', hs: 'bun', face: { eye: '#6a5a9a', lash: 1 }, robe: 1, top: ['#6a4fa0', '#a884d8'], trim: '#ffe0ec', apron: '#fff', scale: .92, wide: 1.1 },
  noe: { name: 'Noé', hair: '#5a3325', hs: 'spiky', face: { eye: '#7a4a35' }, top: '#5fbf5a', pants: '#8a5a3c', scale: .74 },
  pecheur: { name: 'Marcel', hair: '#9aa3b8', hs: 'bob', beard: '#b9c2d6', face: { eye: '#3a78c9', noMouth: 1 }, top: '#e8c13c', pants: '#4a68b8', boots: '#3a5a4a', hat: 'straw', wide: 1.12 },
  groin: { name: 'Groin', skin: '#ffa9b8', hs: '', face: { eye: '#c0392b', noMouth: 1, noBlush: 1, angry: 1, lid: '#ffa9b8', brow: '#8a3050', browW: 9 }, top: '#6d5a86', sleeve: '#ffa9b8', glove: '#ffa9b8', pauldron: '#8a92b0', pants: '#4a3a5e', hat: 'pig', weapon: 'spear', wide: 1.25, mood: 'angry', scale: 1.05 },
  sergent: { name: 'Sergent Groin-Groin', skin: '#ff94a8', hs: '', face: { eye: '#c0392b', noMouth: 1, noBlush: 1, angry: 1, lid: '#ff94a8', brow: '#8a3050', browW: 11 }, top: '#8a2f45', sleeve: '#ff94a8', glove: '#ff94a8', pauldron: '#ffcf3f', pants: '#4a3a5e', hat: 'pig', hatC: '#c99a2e', weapon: 'spear', wide: 1.4, mood: 'angry', scale: 1.5, cape: '#5a2040' },
  baron: { name: 'Baron Noirmoustache', skin: '#e6d3f2', hair: '#5a3a86', hair2: '#432a68', hs: 'bob', stache: '#2b1836', face: { eye: '#e8384f', angry: 1, noMouth: 1, noBlush: 1, sclera: '#fff3b8', lid: '#cdb4de', browW: 12 }, top: ['#2f1f4f', '#553a8a'], sleeve: '#3d2a68', pauldron: '#ffcf3f', glove: '#e8384f', pants: '#2b1836', boots: '#1f1230', cape: '#c02f52', hat: 'top', hatC: '#3d2a68', hatC2: '#241540', band: '#e8384f', weapon: 'fork', mood: 'angry', scale: 1.65, wide: 1.15 }
};
const makeAny = k => CAST[k] ? makeChar(CAST[k]) : makeMonster(k);

/* Portraits des dialogues, rendus depuis les vrais modèles */
const PORTRAIT = {};
function renderPortraits(renderer) {
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 20); sc.add(new THREE.HemisphereLight('#fff', '#dcc6ee', .74)); const d = new THREE.DirectionalLight('#fff2d8', .4); d.position.set(-2, 3, 4); sc.add(d);
  const bg = { pip: '#8fd0ff', mira: '#ffd0e4', fen: '#bff0d0', roi: '#ffd98a', baron: '#8a5ab8', sergent: '#d8a0b8', groin: '#d8a0b8' };
  renderer.setPixelRatio(1); renderer.setSize(192, 192, false);
  for (const k in CAST) {
    const c = makeChar(Object.assign({}, CAST[k], { weapon: null, scale: 1 })); c.blink = 2; c.root.rotation.y = .32; c.update(0); sc.background = new THREE.Color(bg[k] || '#c8dcf8'); sc.add(c.root);
    const tall = ['witch', 'top', 'crown', 'hood'].includes(CAST[k].hat); cam.position.set(0, tall ? 1.38 : 1.24, tall ? 4.4 : 3.6); cam.lookAt(0, tall ? 1.32 : 1.2, 0); renderer.render(sc, cam); PORTRAIT[k] = renderer.domElement.toDataURL('image/png'); sc.remove(c.root);
  }
}
