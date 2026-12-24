'use strict';
/* ---------- L'appartement de Pip, au château ----------
   Sa chambre, puis le couloir des portraits, qui débouche sur la gauche de la salle du trône.
   Construits quand on y entre, retirés quand on en sort (comme les maisons de chez.js). */
Object.assign(SALLES, {
  pipch: { x: 900, dx: 4.1, z0: -2.9, z1: 3.9, sortie: () => [-34, -9], vers: () => ['couloir', 920, -4], fond: '#1c1a3a', zoom: .74 },
  couloir: { x: 920, dx: 1.9, z0: -5, z1: 6.4, sortie: () => [-34, -9], vers: () => ['trone', TX - 5.7, .6], fond: '#2a1830', zoom: .8 }
});
const CHAMBRE_PIP = {
  mur: ['#3f5fa8', '#cfe0fa'], sol: ['#b98a62', '#a87850'],
  parts: M => [...M.lit(-2.7, -1.9, '#d8405a'), part(rbox(1.7, .5, .2, .08), LAITON, { p: [-2.7, 1.45, -3.06], k: 2 }), part(sph(.13, 12, 10), LAITON, { p: [-3.45, 1.75, -3.06], k: 2 }), part(sph(.13, 12, 10), LAITON, { p: [-1.95, 1.75, -3.06], k: 2 }), ...M.fenetre(-.4), ...M.biblio(3.7, -3.1, 1.5), ...M.tapis(.2, .7, '#d8405a', '#ffe9a0'), ...M.table(1.9, -2.9, 1.5, .8),
    // sur la commode : un petit train en bois
    ...[0, 1, 2].flatMap(i => [part(rbox(.26, .16, .16, .03), ['#d8405a', '#5a92dd', '#ffcf3f'][i], { p: [1.55 + i * .32, 1.05, -2.8] }), ...[-1, 1].map(s => part(cyl(.045, .045, .2, 10), M_FONCE, { p: [1.55 + i * .32 + s * .08, .95, -2.8], r: [Math.PI / 2, 0, 0] }))]), part(cyl(.035, .05, .12, 10), LAITON, { p: [1.48, 1.18, -2.8], k: 2 }),
    // le coffre à jouets, une épée de bois, un tabouret
    part(rbox(1.3, .7, .8, .08), M_BOIS, { p: [3.7, .35, 1.4] }), part(rbox(1.36, .12, .86, .05), LAITON, { p: [3.7, .7, 1.4], k: 2 }), part(rbox(.1, 1.3, .06, .02), '#e0b080', { p: [3.3, 1.2, 1.4], r: [0, 0, .3] }), part(rbox(.4, .08, .1, .02), '#8a5238', { p: [3.46, .74, 1.4], r: [0, 0, .3] }), ...M.tabouret(-3.6, 1.2, '#5a92dd'), ...M.plante(-4, -.1)],
  col: [[-3.5, -3.3, -1.9, -.7], [2.9, -3.4, 4.5, -2.7], [1.1, -3.4, 2.7, -2.4], [3, .9, 4.4, 1.9], [-4.4, -.5, -3.6, .3], [-3.95, .9, -3.25, 1.5]],
  objet: [1.9, -2.2, 1.9, 'Petit train', () => [[null, 'Un petit train en bois. Quelqu’un a peint une horloge dessus : elle indique cinq heures.'], ['pip', 'Je l’ai depuis toujours. Je ne sais plus qui me l’a donné.', 'normal']]]
};
const Appart = {
  la: 0, gens: [],
  dedans: z => z === 'pipch' || z === 'couloir',
  /* Appelée par setZone, avant de changer de lieu */
  passe(z) {
    if (this.dedans(z) && !this.la) {
      this.la = 1; const n = npcs.length; for (const k of ['pipch', 'couloir']) COL[k] = { c: [], b: [] }; salles.pipch = foyer(CHAMBRE_PIP, 'pipch'); salles.couloir = this.couloir(); scene.add(salles.pipch.group, salles.couloir.group); peuple(CHAMBRE_PIP, 'pipch');
      const X = 920, o = (x, z1, prompt, talk, zone = 'couloir', h = 2.4) => npcs.push({ x, z: z1, zone, r: 1.5, h, prompt, talk });
      o(X, -5.2, 'Ma chambre', async () => { Son.joue('ok'); await warp('pipch', 900, 2.6); });
      o(X - 1.9, -1.4, 'Portrait', () => talk([[null, 'Le roi, le jour de son couronnement. Le peintre a noté au dos : « Il a bougé tout le temps. »']]));
      o(X + 1.9, -1.4, 'Portrait', () => talk([[null, 'La princesse Praline, ta grande sœur. Elle a mis ses mains sur ses oreilles.'], ['pip', 'Elle est partie prendre l’air. Je la comprends un peu.', 'normal']], { pip: player }));
      o(X - 1.9, 2.4, 'Portrait', () => talk([[null, 'Un cadre plus récent que les autres : Pip, tout petit, avec une moitié de brioche dans la main. L’étiquette dit : « Notre fils. »'], ['pip', 'Le roi m’a trouvé à la gare. Il m’a donné la moitié de son goûter, et ensuite il ne m’a plus laissé repartir.', 'happy']], { pip: player }));
      this.gens = npcs.slice(n);
    } else if (!this.dedans(z) && this.la) {
      this.la = 0; for (const k of ['pipch', 'couloir']) { scene.remove(salles[k].group); libere(salles[k].group, 1); delete salles[k]; COL[k] = { c: [], b: [] }; } const G0 = this.gens; for (const n of G0) if (n.model) { scene.remove(n.model.root); libere(n.model.root); } npcs = npcs.filter(n => !G0.includes(n)); if (near && G0.includes(near)) near = null; this.gens = [];
    }
  },
  /* La flèche de la quête, au tout début */
  cible: () => G.q ? null : G.zone === 'pipch' ? [900, 3.5, 1.6] : G.zone === 'couloir' ? [920, 6, 1.6] : null,
  /* La porte, dans le mur de gauche de la salle du trône */
  portes() {
    for (const k of ['pipch', 'couloir']) COL[k] = { c: [], b: [] }; const x = -7.72, z = .6; throne.group.add(mesh([part(rbox(.16, 2.7, 1.5, .05), M_BOIS, { p: [x, 1.35, z] }), ...[-1, 1].map(s => part(rbox(.26, 2.9, .2, .05), LAITON, { p: [x, 1.45, z + s * .84], k: 2 })), part(rbox(.28, .24, 1.9, .06), LAITON, { p: [x, 2.92, z], k: 2 }), ...[.6, 2.1].map(y => part(rbox(.2, .12, 1.5, .02), LAITON, { p: [x, y, z], k: 2 })), part(sph(.08, 12, 10), LAITON, { p: [x + .14, 1.3, z + .5], k: 2 }), part(rbox(1.1, .04, 1.5, .02), '#d8405a', { p: [x + .75, .02, z] })]));
    STELES.forEach(([nom, sx, , sz], i) => npcs.push({ x: TX + sx, z: sz, zone: 'trone', r: 1.35, h: 1.9, prompt: 'Regarder', talk: () => { const la = throne.cristaux[i]; return talk([[null, la && la.visible ? `Le Cristal ${nom} est de retour sur sa stèle.` : `La stèle du Cristal ${nom}. Elle est vide.`]]); } }));
    npcs.push({ x: TX - 6.5, z, zone: 'trone', r: 1.4, h: 2.8, prompt: 'Ma chambre', talk: async () => { Son.joue('ok'); await warp('couloir', 920, 5.2); } });
  },
  couloir() {
    const g = new THREE.Group(), W = ['#8a5a70', '#e8d0c0'], L = [part(box(4.6, 3.6, .3), W, { p: [0, 1.8, -5.7] })]; g.position.x = 920;
    const ft = canvasTex(256, 768, (x, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 12; j++) { x.fillStyle = (i + j) % 2 ? '#e8dccb' : '#c9b6ae'; x.fillRect(i * 64, j * 64, 64, 64); } x.fillStyle = '#ffcf3f'; x.fillRect(62, 0, 132, h); x.fillStyle = '#d8405a'; x.fillRect(72, 0, 112, h); }), f = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 12.8), new THREE.MeshToonMaterial({ map: ft, gradientMap })); f.rotation.x = -Math.PI / 2; f.position.z = .8; f.receiveShadow = true; g.add(f);
    for (const s of [-1, 1]) { L.push(part(box(.3, 3.6, 12.8), W, { p: [s * 2.35, 1.8, .8] }), part(rbox(.12, .3, 12.6, .03), M_FONCE, { p: [s * 2.17, .15, .8] }), part(rbox(.4, .2, 12.9, .05), LAITON, { p: [s * 2.35, 3.6, .8], k: 2 })); for (const z of [-3.2, .5, 4.2]) { L.push(part(cyl(.05, .1, .5, 12), LAITON, { p: [s * 2.05, 1.9, z], k: 2 }), part(sph(.11, 12, 10), '#ffd98a', { p: [s * 2.05, 2.24, z], s: [.8, 1.4, .8] })); const l = glow('#ffb04a', 1.5, .5); l.position.set(s * 1.95, 2.25, z); g.add(l); } }
    L.push(part(rbox(1.5, 2.6, .16, .05), M_BOIS, { p: [0, 1.3, -5.5] }), ...[-1, 1].map(s => part(rbox(.2, 2.8, .24, .05), LAITON, { p: [s * .84, 1.4, -5.48], k: 2 })), part(rbox(1.9, .24, .28, .06), LAITON, { p: [0, 2.82, -5.48], k: 2 }), part(sph(.08, 12, 10), LAITON, { p: [.5, 1.25, -5.36], k: 2 }));
    for (const [k, s, z] of [['roi', -1, -1.4], ['praline', 1, -1.4], ['pip', -1, 2.4]]) { L.push(part(rbox(.14, 1.5, 1.24, .05), LAITON, { p: [s * 2.14, 1.75, z], k: 2 })); if (!PORTRAIT[k]) continue; const t = new THREE.TextureLoader().load(PORTRAIT[k]), m = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.28), new THREE.MeshBasicMaterial({ map: t })); m.position.set(s * 2.06, 1.75, z); m.rotation.y = -s * Math.PI / 2; g.add(m); }
    g.add(mesh(L)); return { group: g };
  }
};
