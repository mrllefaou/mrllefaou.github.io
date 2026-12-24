'use strict';
/* ---------- La météo des mondes ----------
   Chaque monde a un temps à lui, qui passe et qui s'en va : CLIMATS dit lequel. f va de 0 (calme) à 1 (en plein dedans).
     traits    des traits qui filent (pluie, sable, blizzard) : [couleur, vitesse x, vitesse y, longueur, épaisseur, nombre]
     jour      baisse de lumière, brume : couleur vers laquelle tire le lointain
     semer     des particules rondes ou en étoile, dt est le temps passé
     calme, dure : secondes entre deux passages, et durée d'un passage
   Rien ne tombe à l'intérieur ni en combat. « Réduire les animations » coupe tout ; les téléphones ont moitié moins de traits. */
const semeur = (c, o = {}) => (F, q, k, dt) => { if (Math.random() < dt * (o.n || 14) * k * (LEGER ? .5 : 1)) F.add({ x: q.x + rand(-13, 13), y: q.y + rand(...(o.y || [4, 9])), z: q.z + rand(-11, 6), vx: rand(...(o.vx || [-.6, .6])), vy: rand(...(o.vy || [-1.4, -.8])), g: 0, drag: 0, life: o.life || 5, s: rand(...(o.s || [.18, .32])), shape: o.shape || 0, c: new THREE.Color(pick(c)) }); };
const ronds = c => (F, q, k, dt) => { if (Math.random() < dt * 16 * k * (LEGER ? .5 : 1)) { const x = q.x + rand(-11, 11), z = q.z + rand(-9, 6); F.add({ x, y: heightAt(x, z) + .06, z, s: .5, life: .4, shape: 2, c: new THREE.Color(c) }); } };
const PLUIE = { calme: [50, 95], dure: [24, 38], jour: .42, brume: '#8fa6bc', traits: ['#dcecff', -1.6, -19, .85, .022, 170], semer: ronds('#e4f2ff') };
const CLIMATS = {
  ext: () => G.q >= 6 && Math.random() < .5 ? { calme: [40, 80], dure: [26, 40], semer: semeur(['#ffe27a', '#fff6c8', '#ffb0d0'], { n: 9, s: [.14, .26], vx: [.2, 1], vy: [-.7, -.1] }) } : PLUIE,
  monts: () => ({ calme: [35, 70], dure: [18, 30], jour: .3, brume: '#e4f0ff', traits: ['#ffffff', -13, -4.5, .5, .035, 170], semer: semeur(['#ffffff'], { n: 30, vx: [-7, -4], vy: [-2.4, -1], life: 2.4 }) }),
  lettres: () => ({ calme: [40, 75], dure: [20, 32], jour: .16, brume: '#e8d0c8', lettres: 1, semer: semeur(['#3a2a5a', '#6a4a8a', '#d8405a'], { n: 8, s: [.12, .22], vx: [1, 2.4], life: 4 }) }),
  angles: () => ({ calme: [30, 60], dure: [20, 34], semer: semeur(['#fff2a8', '#ffffff', '#b8c8ff'], { n: 14, shape: 1, s: [.24, .5], vx: [.4, 1.2], vy: [-1.8, -1] }) }),
  bazar: () => Math.random() < .5 ? Object.assign({}, PLUIE, { jour: .16, brume: '#ffc890', traits: ['#fff0c8', -1.2, -17, .7, .02, 130], semer: ronds('#fff4d8') }) : { calme: [40, 70], dure: [22, 34], semer: semeur(['#ff8a5a', '#ffd75e', '#5fd0b0', '#ff8ab8'], { n: 13, vx: [-.9, .4] }) },
  iles: () => ({ calme: [40, 80], dure: [18, 28], jour: .4, brume: '#7ab0c8', traits: ['#e0fbff', -7, -20, 1, .026, 190], semer: ronds('#e8fdff') }),
  desert: () => ({ calme: [40, 75], dure: [18, 28], jour: .22, brume: '#e8b070', pres: .55, traits: ['#ffe2a8', -19, -.8, 1.3, .03, 170], semer: semeur(['#ffd890', '#e8b468'], { n: 26, y: [.4, 4], vx: [-10, -6], vy: [-.2, .5], life: 2, s: [.2, .5] }) }),
  foire: () => ({ calme: [24, 50], dure: [16, 26], artifice: 1, semer: semeur(['#ff5a8a', '#ffd23f', '#5ac8ff', '#8affa0'], { n: 7, vx: [-.6, .6] }) }),
  cite: () => Object.assign({}, PLUIE, { calme: [35, 70], jour: .34, brume: '#7a80a8', traits: ['#c8d8ff', 0, -21, 1, .02, 200] }),
  musee: () => ({ calme: [24, 50], dure: [24, 40], semer: semeur(['#ffb0cc', '#ffe0ea', '#ffffff'], { n: 18, s: [.2, .36], vx: [.4, 1.6], vy: [-1.1, -.5], life: 6 }) }),
  grottes: () => ({ calme: [20, 40], dure: [26, 42], semer: semeur(['#7affea', '#b08aff', '#ffb0f0'], { n: 13, y: [.1, 2], vx: [-.2, .2], vy: [.4, 1.1], life: 5, s: [.16, .34] }) }),
  cahier: () => fini12() ? { calme: [20, 40], dure: [26, 40], semer: semeur(['#ff8a98', '#ffd76a', '#8ad0ff', '#a0f0b0', '#d0a8ff'], { n: 14, vx: [-.6, .8] }) } : { calme: [30, 60], dure: [16, 26], brume: '#ffffff', traits: ['#8fa0d8', -11, -2, 1.1, .02, 90], semer: semeur(['#ffffff', '#dfe6ff'], { n: 20, vx: [-6, -3], vy: [-1, .4], life: 2.6, s: [.3, .6] }) }
};
const Meteo = {
  z: null, f: 0, but: 0, t: 12, C: null, gris: new THREE.Color(),
  prepare() {
    const n = LEGER ? 90 : 200; this.im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide }), n); this.im.frustumCulled = false; this.im.renderOrder = 8; this.P = Array.from({ length: n }, () => [rand(-15, 15), rand(0, 12), rand(-13, 9), rand(.7, 1.3)]); scene.add(this.im); this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.v = new V3(); this.s = new V3(); this.ax = new V3(0, 0, 1);
    this.L = []; for (const l of 'abxyzkmn²=') { const t = canvasTex(64, 64, x => { x.font = 'italic 700 48px Georgia,serif'; x.textAlign = 'center'; x.lineWidth = 7; x.strokeStyle = '#fffaf0'; x.fillStyle = pick(['#3a2a5a', '#d8405a', '#2f6ab8']); x.strokeText(l, 32, 46); x.fillText(l, 32, 46); }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.visible = false; s.scale.setScalar(.9); s.o = [rand(-15, 15), rand(1.6, 6), rand(-11, 5), rand(1.6, 3.6), rand(0, 6)]; scene.add(s); this.L.push(s); }
  },
  maj(dt) {
    if (!this.im) this.prepare(); const z = G.zone, D = CLIMATS[z] && dehors(z) && !CALM && G.mode === 'map'; if (z !== this.z) { this.z = z; this.f = this.but = 0; this.t = rand(14, 32); this.C = D ? CLIMATS[z]() : null; }
    if (!D || !this.C) { this.im.visible = false; this.L.forEach(s => { s.visible = false; }); return; } const C = this.C;
    if ((this.t -= dt) < 0) { if (this.but) { this.but = 0; this.t = rand(...C.calme); } else { this.C = CLIMATS[z](); this.but = 1; this.t = rand(...this.C.dure); } } this.f = damp(this.f, this.but, .5, dt); const f = this.f, q = this.v.set(cp.x, cp.y || 0, cp.z).clone();
    if (!Cine.on) { sun.intensity = .38 * (1 - (C.jour || 0) * f); hemi.intensity *= 1 - (C.jour || 0) * .4 * f; } if (C.brume && f > .02) { scene.fog.color.lerp(this.gris.set(C.brume), f * .5); if (C.pres) { scene.fog.near = lerp(scene.fog.near, 14, f * C.pres); scene.fog.far = lerp(scene.fog.far, 46, f * C.pres); } }
    if (f > .15 && C.semer) C.semer(fx, q, f, dt); if (C.artifice && f > .4 && Math.random() < dt * .9) { const c = pick([['#ff5a8a', '#ffd0e0'], ['#ffd23f', '#fff6c0'], ['#5ac8ff', '#e0f8ff'], ['#8affa0', '#ffffff']]); fx.burst(new V3(q.x + rand(-13, 13), q.y + rand(8, 11), q.z - rand(12, 18)), { n: LEGER ? 26 : 46, color: c, shape: 1, s: .8, speed: 6, up: 0, g: 1.4, life: 1.4, spread: .1 }); }
    const T = C.traits; this.im.visible = !!T && f > .03; if (T) { const [c, vx, vy, lg, ep, n] = T, nb = Math.min(this.P.length, LEGER ? n >> 1 : n); this.im.count = nb; this.im.material.color.set(c); this.im.material.opacity = f * .62; this.q.setFromAxisAngle(this.ax, Math.atan2(vx, -vy)); this.s.set(ep, lg, 1); const B = (v, a, b) => ((v - a) % (b - a) + (b - a)) % (b - a) + a;
      for (let i = 0; i < nb; i++) { const p = this.P[i]; p[0] = B(p[0] + vx * p[3] * dt - (q.x - (this.x0 ?? q.x)), -15, 15); p[1] = B(p[1] + vy * p[3] * dt, 0, 12); p[2] = B(p[2] - (q.z - (this.z0 ?? q.z)), -13, 9); this.m4.compose(this.v.set(q.x + p[0], q.y + p[1], q.z + p[2]), this.q, this.s); this.im.setMatrixAt(i, this.m4); } this.im.instanceMatrix.needsUpdate = true; } this.x0 = q.x; this.z0 = q.z;
    this.L.forEach((s, i) => { s.visible = !!C.lettres && f > .05; if (!s.visible) return; const o = s.o; o[0] += o[3] * dt; if (o[0] > 15) { o[0] = -15; o[2] = rand(-11, 5); } s.position.set(q.x + o[0], q.y + o[1] + Math.sin(TIME.value * 1.6 + o[4]) * .7, q.z + o[2]); s.material.rotation = Math.sin(TIME.value * 1.3 + o[4]) * .7; s.material.opacity = f * .9; });
  }
};
