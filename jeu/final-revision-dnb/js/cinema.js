'use strict';
/* ---------- Les cinématiques : le moteur ----------
   Une cinématique est une fonction qui enchaîne des plans. Les scènes sont dans scenes.js.
     await Cine.joue(async c => {
       c.plan([x, y, z], [vx, vy, vz], { vers: [x, y, z], vise: [vx, vy, vz], d: 5 });  // la caméra part d'ici et va là
       await c.dit('Une phrase en bas de l’écran.');                                   // avance toute seule, ou avec Entrée
       await c.att(1); await c.noir(true); await c.parle([['roi', '…']], { roi: modele });
       await c.nom(modele, 'Pip', 'Épéiste.', '#3b7be0');                               // arrêt sur image avec le nom
     });
   Le joueur peut passer à tout moment : chaque attente s'interrompt, puis tout ce que la scène a posé est retiré.
   Ce qui doit être vrai après la scène s'écrit donc APRÈS Cine.joue, jamais dedans. */
const PASSE = { passe: 1 };
const Cine = {
  on: 0, gel: 0, cam: null, vue: null, objets: [], modeles: [], faits: [], jeton: 0, nuit: 1,
  ouvre() {
    if (this.el) return; this.el = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'cine' }));
    this.el.innerHTML = '<i class="bande"></i><i class="bande bas"></i><p id="cinetxt" aria-live="polite"></p><div id="cinenom"><b></b><span></span></div><button id="cinepasse" type="button">Passer</button>';
    this.el.onclick = () => UI.key('ok'); $('cinepasse').onclick = e => { e.stopPropagation(); this.passer(); }; this.cam = new THREE.PerspectiveCamera(33, 1, .2, 260);
  },
  passer() { if (this.on && this.saute) { Son.joue('ok'); this.passee = 1; this.saute(PASSE); } },
  async joue(f) {
    this.ouvre(); const hud = $('hud').classList.contains('off'), H = { key: k => { if (k === 'ok') { const s = this.suite; this.suite = null; if (s) s(); } else if (k === 'menu' || k === 'back') this.passer(); } };
    this.on = 1; this.passee = 0; this.gel = 0; this.nuit = 1; this.vue = null; this.stop = new Promise((_, r) => { this.saute = r; }); this.stop.catch(() => { }); UI.push(H); $('hud').classList.add('off'); $('toasts').innerHTML = ''; document.body.classList.add('cine'); this.el.classList.add('on');
    try { await f(this); } catch (e) { if (e !== PASSE) console.error(e); }
    this.saute = this.suite = null; if (this.passee) { VOILE_NUIT.style.display = 'block'; VOILE_NUIT.style.opacity = 1; }
    this.jeton++; UI.stack = UI.stack.filter(h => h !== H && h !== Dlg.h); Dlg.on = false; Dlg.close(); this.objets.forEach(o => { o.parent && o.parent.remove(o); libere(o); }); this.objets = []; this.modeles = []; this.faits = []; this.gel = 0; this.on = 0; this.txt(''); $('cinetxt').className = ''; $('cinenom').classList.remove('on'); $('game').classList.remove('gris'); document.body.classList.remove('cine'); this.el.classList.remove('on'); if (!hud) $('hud').classList.remove('off');
    const p = player.root.position; cp.x = p.x; cp.z = p.z; cp.y = heightAt(p.x, p.z); return !this.passee;
  },
  /* Toute attente passe par ici : elle s'arrête net si le joueur passe la scène */
  g(p) { return Promise.race([p, this.stop]); },
  att(d) { return this.g(tween(d)); },
  noir(on, d = .5) { return this.g(fondu(on, d)); },
  parle(L, A) { return this.g(talk(L, A)); },
  pose(...o) { for (const m of o) { const r = m.root || m; scene.add(r); this.objets.push(r); if (m.update && m.root) this.modeles.push(m); } return o[0]; },
  acteur(kind, x, z, ry = 0, y) { const m = typeof kind === 'string' ? makeAny(kind) : kind; m.root.position.set(x, y === undefined ? heightAt(x, z) : y, z); m.root.rotation.y = ry; return this.pose(m); },
  fais(f) { this.faits.push(f); return () => { this.faits = this.faits.filter(q => q !== f); }; },
  /* La caméra : d'où, vers quoi, et où elle finit */
  plan(p, v, { vers = p, vise = v, d = 5, e = E.io, nuit } = {}) {
    const j = ++this.jeton; this.vue = { p: p.slice(), v: v.slice() }; if (nuit !== undefined) this.nuit = nuit; if (vers === p && vise === v) return;
    tween(d, u => { if (j === this.jeton && this.vue) for (let i = 0; i < 3; i++) { this.vue.p[i] = lerp(p[i], vers[i], u); this.vue.v[i] = lerp(v[i], vise[i], u); } }, e);
  },
  /* Un plan rapproché : a = angle autour de lui (0 de face), l = distance, h = hauteur de la caméra, puis un lent travelling */
  pres(m, { a = .4, l = 4.4, h = 1.5, y = .95, cote = 0, avance = .5, tourne = .12, d = 6 } = {}) {
    const r = m.root || m, q = r.position, t = r.rotation.y + a, et = innerWidth < innerHeight ? 1.25 : 1, P = (k, L) => [q.x + Math.sin(t + k) * L * et, q.y + h, q.z + Math.cos(t + k) * L * et], v = [q.x - Math.cos(t) * cote, q.y + y, q.z + Math.sin(t) * cote]; this.plan(P(0, l), v, { vers: P(tourne, l - avance), d, e: u => u });
  },
  txt(s) { const t = $('cinetxt'); t.innerHTML = s ? rouge(s) : ''; t.classList.toggle('on', !!s); },
  /* Un grand titre au milieu de l'écran */
  async titre(s, d = 2.6) { $('cinetxt').classList.add('grand'); this.txt(s); try { await this.att(d); this.txt(''); await this.att(.35); } finally { $('cinetxt').classList.remove('grand'); } },
  /* Une phrase à l'écran : le temps de la lire, ou Entrée */
  async dit(s, d = 1.7 + s.length * .052) { this.txt(s); await this.g(Promise.race([tween(d), new Promise(r => { this.suite = r; })])); this.suite = null; this.txt(''); },
  /* Arrêt sur image : l'image se fige, le nom glisse */
  async nom(m, nom, titre, c, o = {}) {
    this.pres(m, Object.assign({ a: .25, l: 3.9, h: 1.4, y: 1.05, cote: innerWidth < innerHeight ? 0 : .95, avance: .35, tourne: .05, d: 5 }, o)); await this.att(.12); this.gel = 1; Son.joue('niveau'); const n = $('cinenom'); n.children[0].textContent = nom; n.children[1].textContent = titre; n.style.setProperty('--c', c); n.classList.add('on'); $('flash').style.background = '#fff';
    tween(.35, u => { $('flash').style.opacity = (1 - u) * .7; }); await this.g(Promise.race([tween(3.4), tween(.7).then(() => new Promise(r => { this.suite = r; }))])); this.suite = null; n.classList.remove('on'); this.gel = 0;
  },
  /* Une image de la scène, appelée par step() */
  image(dt) {
    const c = this.cam, as = innerWidth / innerHeight, k = this.gel ? 0 : dt; G.quake = damp(G.quake || 0, 0, 4, dt);
    if (k) { updateMap(k); fx.update(k); this.modeles.forEach(m => m.update(k)); this.faits.forEach(f => f(k)); } $('prompt').hidden = true; arrow.visible = false;
    if (this.vue) { const { p, v } = this.vue, q = CALM ? 0 : G.quake * .3; c.fov = as < 1.2 ? Math.min(56, 33 * Math.pow(1.2 / as, .62)) : 33; c.aspect = as; c.updateProjectionMatrix(); c.position.set(p[0] + rand(-q, q), p[1] + rand(-q, q), p[2]); c.lookAt(v[0], v[1], v[2]); cp.x = v[0]; cp.z = v[2]; cp.y = heightAt(v[0], v[2]); light(v[0], v[2], 0, 1.4); hemi.intensity *= this.nuit; sun.intensity = .38 * this.nuit; Meteo.maj(k); }
    return [scene, this.vue ? c : cam, fx];
  }
};
