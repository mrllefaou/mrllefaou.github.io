'use strict';
/* ---------- Passages : passer d'un lieu à l'autre en douceur ----------
   Un fondu pour les portes, un écran illustré pour le château et la télécabine, et l'escalier privé du roi. */
const VOILE_NUIT = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'nuit' }));
async function fondu(ferme, d = .38) { VOILE_NUIT.style.display = 'block'; await tween(d, u => { VOILE_NUIT.style.opacity = ferme ? u : 1 - u; }, E.io); if (!ferme) VOILE_NUIT.style.display = 'none'; }
/* Un écran qui apparaît, reste le temps du trajet, puis s'efface. arrive() change de lieu pendant qu'il cache tout. */
async function ecran(cls, html, d, arrive) {
  const w = $('fin'), f = (a, b, t) => tween(t, u => { w.style.opacity = lerp(a, b, u); }, E.io); w.style.opacity = 0; w.innerHTML = html; w.scrollTop = 0; w.classList.add('on', 'doux', cls); await f(0, 1, .8); await new Promise(r => setTimeout(r, 30)); arrive(); await wait(d); await f(1, 0, .9); w.classList.remove('on', 'doux', cls); w.style.opacity = ''; w.innerHTML = '';
}
const TOUR = (x, y, w, h) => `<path d="M${x} ${y + h}V${y}h${w}v${h}z" fill="#f3e6d4"/><path d="M${x - 5} ${y}L${x + w / 2} ${y - w * 1.25}L${x + w + 5} ${y}z" fill="#d8405a"/><path d="M${x + w / 2 - 4} ${y + 24}v-12a4 4 0 0 1 8 0v12z" fill="#5a3f8a"/>`;
const CHATEAU = `<svg class="chateau" viewBox="0 0 360 200" aria-hidden="true"><circle cx="270" cy="52" r="26" fill="#fff3c0"/><g class="nuage"><ellipse cx="70" cy="58" rx="34" ry="11" fill="#fff"/><ellipse cx="92" cy="50" rx="22" ry="12" fill="#fff"/></g><g class="nuage lent"><ellipse cx="300" cy="86" rx="30" ry="9" fill="#fff"/></g><path d="M0 200q90-46 180-46t180 46z" fill="#7acc58"/>${TOUR(92, 84, 30, 92)}${TOUR(238, 84, 30, 92)}<path d="M112 172V108h136v64z" fill="#ead8c4"/><path d="M112 108v-10h14v10h16v-10h14v10h16v-10h16v10h16v-10h14v10h16v-10h14v10z" fill="#ead8c4"/>${TOUR(160, 62, 40, 110)}<path d="M164 172v-26a16 16 0 0 1 32 0v26z" fill="#6a3f2c"/><path d="M180 12v-22l20 7-20 7" fill="#ffd75e"/></svg>`;
async function passageChateau(z, x, zz) {
  const entre = z === 'trone'; Son.joue('ok'); await ecran(entre ? 'palais' : 'palais-sort', `<div class="billet"><h2>${entre ? 'Le château' : 'Croustillac-ville'}</h2>${CHATEAU}<p>${entre ? 'La grande porte s’ouvre sur la salle du trône.' : 'La grande porte se referme doucement.'}</p></div>`, 1.5, () => { setZone(z, x, zz); applyState(); });
}

/* ----- L'escalier des conseillers, dans le mur de droite de la salle du trône ----- */
const EPAIS = { z0: -3.8, z1: -2.2, bas: .8, haut: 3.1 }; // l'ouverture dans le mur
function murEscalier(W) {
  const { z0, z1, bas, haut } = EPAIS, m = (z0 + z1) / 2, L = [part(box(.5, 6, z0 + 9.5), W, { p: [8, 3, (z0 - 9.5) / 2] }), part(box(.5, 6, 10.5 - z1), W, { p: [8, 3, (z1 + 10.5) / 2] }), part(box(.5, 6 - haut, z1 - z0), W, { p: [8, 3 + haut / 2, m] }), part(box(.5, bas, z1 - z0), W, { p: [8, bas / 2, m] })];
  for (let i = 0; i < 4; i++) L.push(part(rbox(.34, .2 * (i + 1), 1.9, .03), '#e2cdb0', { p: [6.86 + i * .3, .1 * (i + 1), m] }), part(box(.3, .02, 1.1), '#d8405a', { p: [6.86 + i * .3, .2 * (i + 1) + .01, m] })); // les marches, dans la salle
  for (const s of [z0 - .1, z1 + .1]) L.push(part(rbox(.34, haut - bas + .3, .26, .05), LAITON, { p: [7.72, (haut + bas) / 2 + .08, s], k: 2 }), part(cyl(.05, .05, 1, 8), LAITON, { p: [6.84, .7, s < m ? s - .02 : s + .02], k: 2 }), part(sph(.09, 12, 10), LAITON, { p: [6.84, 1.24, s < m ? s - .02 : s + .02], k: 2 }));
  L.push(part(rbox(.4, .32, z1 - z0 + .7, .08), LAITON, { p: [7.7, haut + .12, m], k: 2 }), part(sph(.2, 16, 12), '#d8405a', { p: [7.52, haut + .2, m], s: [.5, 1, 1] })); return L;
}
/* Derrière la porte : la cage d'escalier. Elle n'existe que le temps du passage du roi, sinon on la voit par-dessus le mur. */
function cageRoi() {
  const { z0, z1 } = EPAIS, m = (z0 + z1) / 2, L = []; for (let i = 0; i < 8; i++) L.push(part(box(.36, .2, 1.6), '#e2cdb0', { p: [8.2 + i * .34, .9 + i * .2, m] }), part(box(.34, .02, 1), '#d8405a', { p: [8.2 + i * .34, 1.01 + i * .2, m] }));
  L.push(part(box(3, 4.6, .3), '#a8836f', { p: [9.7, 2.7, z0 - .1] }), part(box(.3, 4.6, 1.9), '#8a6a78', { p: [11.1, 2.7, m] })); const g = mesh(L); g.visible = false; return g;
}
function porteEscalier(g) {
  const { z0, z1, bas, haut } = EPAIS, p = new THREE.Group(), l = z1 - z0, h = haut - bas; p.position.set(7.86, bas, z0); g.add(p);
  p.add(mesh([part(rbox(.14, h, l, .03), M_BOIS, { p: [0, h / 2, l / 2] }), ...[.35, h - .35].map(y => part(rbox(.17, .12, l, .02), LAITON, { p: [0, y, l / 2], k: 2 })), part(rbox(.17, h - 1.1, .05, .01), M_FONCE, { p: [-.01, h / 2, l / 2] }), part(sph(.08, 12, 10), LAITON, { p: [-.12, h / 2, l - .22], k: 2 })])); return p;
}
const hautRoi = (X, z) => X < 6.7 ? (Math.abs(X) < 4 && z < -3.6 ? .3 : Math.abs(X) < 4.5 && z < -3 ? .15 : 0) : Math.min(.8, Math.ceil((X - 6.7) / .3) * .2) + Math.max(0, X - 8.05) * .59;
/* Fait marcher un personnage de point en point (x compté depuis le milieu de la salle) */
async function marcheRoi(n, P, v) {
  const p = n.model.root.position; for (const [X, z] of P) { const x0 = p.x, z0 = p.z, l = Math.hypot(TX + X - x0, z - z0); n.want = Math.atan2(TX + X - x0, z - z0); await tween(l / v, u => { p.x = lerp(x0, TX + X, u); p.z = lerp(z0, z, u); p.y = damp(p.y, hautRoi(p.x - TX, p.z), 16, .033); }, u => u); }
}
async function sortieDuRoi(roi) {
  const F = G.focus, p = roi.model.root.position, x = p.x, y = p.y, z = p.z, d = throne.porte, t2 = byId('t2'); roi.model.pose = 'idle'; G.focus = { x: TX + 4, z: -3.4, zoom: .8 }; if (roi.col) roi.col.off = true;
  await marcheRoi(roi, [[.4, -4.7], [3.4, -4.3], [5.4, -3], [6.6, -3]], 3.6); Son.joue('ok'); throne.cage.visible = true; await tween(.45, u => { d.rotation.y = u * 1.75; }, E.io); await marcheRoi(roi, [[7.6, -3], [9.9, -3]], 2.8); roi.model.root.visible = false; await tween(.4, u => { d.rotation.y = (1 - u) * 1.75; }, E.io); throne.cage.visible = false; Son.joue('boum'); G.quake = .15;
  p.set(x, y, z); roi.want = 0; roi.model.root.rotation.y = 0; if (roi.col) roi.col.off = false; await talk([['garde', 'L’escalier est privé. Sa Majesté est en rendez-vous.']], { garde: t2.model }); G.focus = F;
}
async function escalierGarde() {
  const t = byId('t2'), A = equipeA({ garde: t.model }); t.want = Math.atan2(player.root.position.x - t.x, player.root.position.z - t.z); Son.joue('non');
  await talk(pick([[['garde', 'Halte. {Personne ne monte}. C’est l’étage des conseillers.'], ['pip', 'Et ils sont combien, ces conseillers ?', 'normal'], ['garde', 'Je ne sais pas. Je n’en ai jamais vu un seul redescendre.']], [['garde', 'Désolé, l’escalier est réservé à Sa Majesté.'], ['pip', 'On voudrait juste jeter un œil.', 'normal'], ['garde', 'C’est exactement ce qu’on m’a demandé d’empêcher.']], [['garde', 'On ne passe pas. J’ai une consigne, et elle est courte.'], ['pip', 'C’est quoi, la consigne ?', 'normal'], ['garde', '« Non. »']]]), A);
}

/* ----- La télécabine : on traverse la montagne, plan par plan ----- */
const SAPINS = (y, n, c, s) => Array.from({ length: n }, (_, i) => { const x = i * 720 / n + (i * 37 % 19), k = s * (.8 + (i * 13 % 7) / 14); return `<path d="M${x} ${y}l${9 * k} ${-26 * k}l${9 * k} ${26 * k}z" fill="${c}"/>`; }).join('');
const SURVOL = `<svg class="survol" viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="p1"><path d="M0 190V120l60-66 48 44 70-76 66 74 46-40 70 64 60-66 48 44 70-76 66 74 46-40 70 64v70z" fill="#a9bdea"/><path d="M178 22l-24 26 12-3 12 9 12-9 10 2zM538 22l-24 26 12-3 12 9 12-9 10 2z" fill="#fff"/></g><g class="p2"><path d="M0 190v-38q60-40 120-14t120-10 120 10 120-14 120 14 120-10v62z" fill="#7f97d6"/>${SAPINS(150, 26, '#5f7cc0', .8)}</g><g class="p3"><path d="M0 190v-22q90-20 180-4t180-4 180 4 180-4v30z" fill="#eef4ff"/>${SAPINS(176, 18, '#3f8a7a', 1.25)}</g><path d="M-10 46L370 30" stroke="#4a4a62" stroke-width="2.5"/><g class="cabine"><path d="M0-22v22" stroke="#4a4a62" stroke-width="4"/><circle cy="-22" r="5" fill="#e8b84a"/><rect x="-34" width="68" height="50" rx="10" fill="#d8606a"/><rect x="-28" y="8" width="56" height="21" rx="4" fill="#bfeaff"/><circle cx="-14" cy="21" r="7" fill="#d98a5a"/><circle cx="2" cy="22" r="6.4" fill="#f4c6a0"/><circle cx="16" cy="21" r="6.6" fill="#ff9ac0"/><rect x="-37" y="-3" width="74" height="7" rx="3.5" fill="#e8b84a"/></g><g class="neige">${Array.from({ length: 34 }, (_, i) => `<circle cx="${i * 61 % 400}" cy="${i * 47 % 190}" r="${1 + i % 3 * .6}" fill="#fff"/>`).join('')}</g></svg>`;
const survol = (vers, arrive) => ecran('alpes', `<div class="billet"><h2>Télécabine</h2>${SURVOL}<p>Prochain arrêt : ${vers.toLowerCase()}.</p></div>`, 3, arrive);
