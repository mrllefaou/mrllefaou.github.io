'use strict';
/* ---------- Les luges à roulettes ----------
   Offertes par la duchesse Tartiflette. Dehors, on garde Maj enfoncée (ou on pousse le joystick à fond) et toute l'équipe s'assoit sur sa luge. */
const lugeParts = c => [part(rbox(.62, .09, 1.15, .04), M_BOIS, { p: [0, .3, 0] }), part(rbox(.7, .07, .16, .03), c, { p: [0, .36, .5], r: [-.5, 0, 0] }), ...[-1, 1].flatMap(s => [part(meche([[s * .3, .2, -.6], [s * .3, .18, .3], [s * .3, .26, .62], [s * .3, .46, .74]], .05, { ctr: [0, 1, 0], th: 1, prof: () => 1 }), c), ...[-.38, .38].flatMap(z => [part(cyl(.13, .13, .09, 18), '#3a3444', { p: [s * .36, .13, z], r: [0, 0, H1] }), part(cyl(.06, .06, .11, 12), LAITON, { p: [s * .36, .13, z], r: [0, 0, H1], k: 2 })])])];
const AIDE_LUGE = () => matchMedia('(pointer: coarse)').matches ? 'Dehors, pousse le joystick <b>jusqu’au bord</b> pour rouler plus vite.' : 'Dehors, garde <b>Maj</b> enfoncée pour rouler plus vite.';
const Course = {
  on: false, k: 0, L: new Map(),
  possible: () => !!G.quetes.luge && dehors(G.zone) && !G.busy,
  /* Vitesse du héros pour cette image */
  vitesse(ix, iz, dt) {
    const bouge = Math.hypot(ix, iz) > .5, pousse = keys.court || joy && Math.hypot(joy.dx, joy.dy) > 58; this.on = !!(pousse && bouge && this.possible()); $('joy').classList.toggle('vite', !!(joy && this.on)); this.k = damp(this.k, this.on ? 1 : 0, this.on ? 4 : 7, dt); return lerp(5.6, 10.2, this.k);
  },
  maj(dt) {
    const tous = [player, ...followers]; for (const [m, l] of this.L) if (!tous.includes(m)) { m.root.remove(l); libere(l, 1); this.L.delete(m); }
    if (G.busy || !this.possible()) this.on = false; if (G.busy) this.k = 0;
    tous.forEach((m, i) => {
      let l = this.L.get(m); if (!this.on) { if (l && l.visible) { l.visible = false; if (m.pose === 'luge') m.pose = 'idle'; } return; }
      if (!l) { l = mesh(lugeParts(['#d8405a', '#2fa58f', '#8a63d0'][i % 3])); m.root.add(l); this.L.set(m, l); } l.visible = true; m.pose = 'luge'; m.speed = 0; if (!CALM && Math.random() < dt * 9) { const p = m.root.position; fx.add({ x: p.x + rand(-.3, .3), y: p.y + .1, z: p.z + rand(-.2, .2), vy: .5, s: .26, life: .5, c: new THREE.Color('#fff6e0') }); }
    });
  }
};
