'use strict';
/* ---------- Équipement : armes, armures et accessoires portés par chaque héros ----------
   G.gear est la liste de ce que l'équipe possède (un objet peut y figurer plusieurs fois).
   Chaque héros garde dans h.eq ce qu'il porte : { arme, armure, accessoire }.
   Les objets eux-mêmes sont décrits dans GEAR (data.js). */
const SLOTS = [['arme', 'Arme'], ['armure', 'Armure'], ['accessoire', 'Accessoire']];
const STATS = [['atk', 'Attaque'], ['mag', 'Magie'], ['def', 'Défense'], ['spd', 'Vitesse']];
const bonus = (eq, k) => SLOTS.reduce((a, [s]) => a + ((eq && GEAR[eq[s]] || { b: {} }).b[k] || 0), 0);
const possede = id => G.gear.filter(g => g === id).length;
const porteurs = id => G.team.filter(h => h.eq[GEAR[id].slot] === id);
const libres = id => possede(id) - porteurs(id).length;
const peutPorter = (h, id) => GEAR[id].who.includes(h.id);
const texteBonus = id => STATS.filter(([k]) => GEAR[id].b[k]).map(([k, n]) => `${n} ${GEAR[id].b[k] > 0 ? '+' : '−'}${Math.abs(GEAR[id].b[k])}`).join(', ');
const nomPorte = (h, s) => h.eq[s] ? GEAR[h.eq[s]].n : s === 'arme' ? HEROES[h.id].arme : s === 'armure' ? 'Tenue de voyage' : 'Aucun';
const force = id => Object.values(GEAR[id].b).reduce((a, v) => a + v, 0);

/* Équipe un objet, ou retire celui en place si id est vide. Un objet déjà porté par un autre lui est repris. */
function equipe(h, slot, id) {
  if (!id) delete h.eq[slot];
  else if (h.eq[slot] !== id) { if (libres(id) < 1) { const q = porteurs(id)[0]; if (!q) return; delete q.eq[slot]; } h.eq[slot] = id; }
  habille(); save();
}
/* Anciennes parties : les objets valaient pour toute l'équipe et rien ne se portait */
function reprendEquipement(team, gear) {
  if (team.every(h => h.eq)) return gear;
  const g = gear.flatMap(id => GEAR[id].who.length > 1 ? [id, id, id] : [id]), reste = g.slice();
  for (const h of team) { h.eq = {}; for (const [s] of SLOTS) { const i = reste.findIndex(id => GEAR[id].slot === s && GEAR[id].who.includes(h.id)); if (i >= 0) h.eq[s] = reste.splice(i, 1)[0]; } }
  return g;
}

/* ----- Apparence : l'armure change la tenue, l'arme change dans la main (en combat et dans le menu Équipe) ----- */
const armeDe = h => h.eq.arme ? GEAR[h.eq.arme].model : HEROES[h.id].weapon;
function makeHero(h, enMain) {
  const a = GEAR[h.eq.armure], m = makeChar(Object.assign({}, CAST[h.id], a ? a.look[h.id] : {}));
  if (enMain) m.setWeapon(armeDe(h)); return m;
}
function habille() { // refait les modèles visibles sur la carte, sans les déplacer
  if (!player) return; const P = player.root.position.clone(), r = player.root.rotation.y, F = followers.map(f => [f.root.position.clone(), f.root.rotation.y]);
  creeJoueur(); player.root.position.copy(P); player.root.rotation.y = player.want = r; followersSync(); followers.forEach((f, i) => { if (F[i]) { f.root.position.copy(F[i][0]); f.root.rotation.y = F[i][1]; } });
}
/* Aperçu 3D du héros dans les menus. Sans seconde vue 3D possible, on garde le portrait. */
const Apercu = {
  r: null, c: null, ko: false, vue: null, cle: '',
  montre(boite, h, eq = h.eq) {
    if (!this.vue) { this.vue = Object.assign(document.createElement('canvas'), { width: 300, height: 380 }); try { this.r = new THREE.WebGLRenderer({ canvas: this.vue, antialias: true }); this.r.setPixelRatio(1); this.r.setSize(300, 380, false); } catch (e) { this.ko = true; } }
    if (this.ko) { boite.innerHTML = `<img src="${PORTRAIT[h.id]}" alt="">`; return; }
    if (this.vue.parentNode !== boite) boite.replaceChildren(this.vue);
    if (!this.sc) { const s = this.sc = new THREE.Scene(), d = new THREE.DirectionalLight('#fff2d8', .38); d.position.set(-2, 3, 4); s.background = new THREE.Color('#d9b98c'); s.add(new THREE.HemisphereLight('#fff', '#dcc6ee', .72), d, mesh([part(cyl(.75, .85, .14, 36), CUIVRE, { p: [0, -.07, 0] }), part(tore(.78, .04, 40), LAITON, { p: [0, -.01, 0], r: [Math.PI / 2, 0, 0] })])); this.cam = new THREE.PerspectiveCamera(26, 300 / 380, .1, 20); this.cam.position.set(0, 1.45, 6.2); this.cam.lookAt(0, .86, 0); }
    const cle = h.id + JSON.stringify(eq); if (cle !== this.cle) { this.vide(); this.cle = cle; this.c = makeHero({ id: h.id, eq }, true); this.c.pose = 'ready'; this.c.root.rotation.y = -.45; this.c.root.position.x = .12; this.sc.add(this.c.root); }
  },
  vide() { if (this.c) { this.sc.remove(this.c.root); this.c.root.traverse(o => o.geometry && o.geometry.dispose()); this.c = null; } this.cle = ''; },
  update(dt) { if (!this.c || !this.vue.isConnected) return; this.c.update(dt); this.c.root.rotation.y = -.4 + Math.sin(TIME.value * .9) * .3; this.r.render(this.sc, this.cam); }
};

/* ----- Comparaison : statistiques d'un héros avant et après ----- */
const ecart = (d, t = '') => d ? `<i class="${d > 0 ? 'plus' : 'moins'}">${d > 0 ? '▲ +' : '▼ −'}${Math.abs(d)}${t}</i>` : '<i>=</i>';
function compare(h, slot, id) {
  const eq = Object.assign({}, h.eq, { [slot]: id || undefined });
  return `<ul class="compare">${STATS.map(([k, n]) => { const a = stat(h, k), b = stat(h, k, eq); return `<li class="${a === b ? 'egal' : ''}"><span>${n}</span><b>${a}</b><em>→ ${b}</em>${ecart(b - a)}</li>`; }).join('')}</ul>`;
}
/* Fiche d'un objet en vente : ce qu'il changerait pour chaque héros qui peut le porter */
function ficheObjet(id) {
  const o = GEAR[id], H = G.team.filter(h => peutPorter(h, id)), pas = o.who.filter(w => !G.team.some(h => h.id === w)).map(heroName);
  return `<h3>${o.n}</h3><p>${o.d}</p><p class="bonus">${texteBonus(id)}</p>${H.map(h => `<article><h4><img src="${PORTRAIT[h.id]}" alt="">${heroName(h.id)}</h4><p>${h.eq[o.slot] === id ? 'Déjà équipé' : `Porte : ${nomPorte(h, o.slot)}`}</p>${h.eq[o.slot] === id ? '' : compare(h, o.slot, id)}</article>`).join('')}${pas.length ? `<p>Aussi pour ${pas.join(' et ')}, pas encore dans l’équipe.</p>` : ''}`;
}

/* ----- Menu Équipe : on choisit un héros, puis ce qu'il porte ----- */
async function menuEquipe(page, w) {
  let qui = 0;
  for (; ;) {
    page('Équipe'); w.classList.add('large');
    const i = await choose(el('div', 'list cards', '', w), [...G.team.map(h => ({ html: `<img src="${PORTRAIT[h.id]}" alt=""><div><h3>${heroName(h.id)}</h3><p>${HEROES[h.id].job}, niveau ${h.lvl}</p><p>PV ${h.hp}/${stat(h, 'hp')} ${bar(h.hp, stat(h, 'hp'), 'hp')}</p><p>PM ${h.mp}/${stat(h, 'mp')} ${bar(h.mp, stat(h, 'mp'), 'mp')}</p>${SLOTS.map(([s, n]) => `<p class="s">${n} : <b>${nomPorte(h, s)}</b></p>`).join('')}</div>` })), { html: 'Retour' }], { start: qui }); if (i < 0 || i === G.team.length) break; qui = i;
    await equipeHeros(page, w, G.team[qui]);
  }
  Apercu.vide(); w.classList.remove('large');
}
async function equipeHeros(page, w, h) {
  let s = 0; const cadre = titre => { page(titre); w.classList.add('large'); const e = el('div', 'equip', '<div class="scene"></div><div class="fiche"></div>', w); return [el('div', 'list', '', w), e.firstChild, e.lastChild]; };
  for (; ;) {
    const [l, vue, f] = cadre(heroName(h.id)); Apercu.montre(vue, h);
    f.innerHTML = `<p>${HEROES[h.id].job}, niveau ${h.lvl}. Niveau suivant dans ${xpFor(h.lvl) - h.xp} XP.</p><ul class="compare">${STATS.map(([k, n]) => `<li><span>${n}</span><b>${stat(h, k)}</b>${bonus(h.eq, k) ? ecart(bonus(h.eq, k)) : ''}</li>`).join('')}</ul>`;
    const c = await choose(l, [...SLOTS.map(([k, n]) => { const nb = [...new Set(G.gear)].filter(id => GEAR[id].slot === k && peutPorter(h, id) && h.eq[k] !== id).length; return { html: `<small>${n}</small><span>${nomPorte(h, k)}</span><em>${nb ? nb + ' en réserve' : ''}</em>` }; }), { html: 'Retour' }], { start: s }); if (c < 0 || c === SLOTS.length) return; s = c;
    const [slot, nom] = SLOTS[c], L = [...[...new Set(G.gear)].filter(id => GEAR[id].slot === slot && peutPorter(h, id)).sort((a, b) => force(b) - force(a)), null], [l2, vue2, f2] = cadre(`${nom} de ${heroName(h.id)}`);
    const etat = id => { const actuel = (h.eq[slot] || null) === id; if (actuel) return 'équipé'; if (!id || libres(id) > 0) return ''; return 'porté par ' + heroName(porteurs(id)[0].id); };
    const i = await choose(l2, [...L.map(id => ({ html: `<span>${id ? GEAR[id].n : slot === 'accessoire' ? 'Ne rien porter' : nomPorte({ id: h.id, eq: {} }, slot)}</span><em>${etat(id)}</em>` })), { html: 'Retour' }], {
      start: Math.max(0, L.indexOf(h.eq[slot] || null)), focus: n => { const id = n < L.length ? L[n] : h.eq[slot] || null; Apercu.montre(vue2, h, Object.assign({}, h.eq, { [slot]: id || undefined })); f2.innerHTML = `<p>${id ? GEAR[id].d : slot === 'accessoire' ? 'Rien du tout. C’est léger.' : 'L’équipement de départ, sans bonus.'}</p>${compare(h, slot, id)}`; }
    }); if (i < 0 || i === L.length) continue;
    if ((h.eq[slot] || null) === L[i]) continue; equipe(h, slot, L[i]); Son.joue('coffre'); toast(L[i] ? `${heroName(h.id)} porte : <b>${GEAR[L[i]].n}</b>` : `${heroName(h.id)} : <b>${nom.toLowerCase()} retiré${slot === 'accessoire' ? '' : 'e'}</b>`);
  }
}

/* ----- La boutique de Zébulon ----- */
async function shop(qui = 'zeb') {
  const z = byId(typeof qui === 'string' ? qui : 'zeb'), A = { zeb: z.model }; await talk([['zeb', qui === 'zeb2' ? 'Bonjour ! J’ai ouvert un second magasin ici. J’ai rentré des vêtements chauds, ça part bien.' : pick(['Bienvenue chez Zébulon ! Prenez votre temps, regardez.', 'J’ai des potions, des épées, et des gilets tricotés par ma tante.'])]], A); const w = $('panel'); let last = 0;
  const L = [...['potion', 'ether', 'plume'].map(k => [k, ITEMS[k], 'Objets']), ...SLOTS.flatMap(([s, n]) => Object.keys(GEAR).filter(k => GEAR[k].price && GEAR[k].slot === s && (GEAR[k].monde !== 2 || G.m2 >= 1)).sort((a, b) => GEAR[a].price - GEAR[b].price).map(k => [k, GEAR[k], n + 's']))];
  for (; ;) {
    w.className = 'win on boutique'; w.innerHTML = `<header><h2>Chez Zébulon</h2><b>${G.gold} écus</b></header>`; const g = el('div', 'rayons', '', w), l = el('div', 'list', '', g), d = el('div', 'fiche', '', g), f = el('div', 'list foot', '', w), bk = el('button', 'opt', 'Quitter la boutique', f); bk.onclick = () => UI.stack[UI.stack.length - 1].key('back');
    const plein = k => GEAR[k] && possede(k) >= GEAR[k].who.length;
    const mieux = k => { const o = GEAR[k], H = G.team.filter(h => peutPorter(h, k) && h.eq[o.slot] !== k); if (!H.length) return ''; const c = o.principal, m = Math.max(...H.map(h => stat(h, c, Object.assign({}, h.eq, { [o.slot]: k })) - stat(h, c))); return m ? ecart(m, ' ' + { atk: 'Att', mag: 'Mag', def: 'Déf', spd: 'Vit' }[c]) : ''; };
    const i = await choose(l, L.map(([k, o, r], n) => ({ rayon: n && L[n - 1][2] === r ? '' : r, html: `<span>${o.n}</span><small>${GEAR[k] ? (plein(k) ? '' : possede(k) ? 'possédé ×' + possede(k) : mieux(k)) : 'en stock : ' + (G.items[k] || 0)}</small><em>${plein(k) ? 'possédé' : o.price}</em>`, off: G.gold < o.price || plein(k) })), { start: last, focus: n => { const [k, o] = L[n]; d.innerHTML = GEAR[k] ? ficheObjet(k) + (plein(k) ? '' : G.gold < o.price ? `<p class="manque">Il te manque ${o.price - G.gold} écus.</p>` : '') : `<h3>${o.n}</h3><p>${o.d}</p><p>Tu en as ${G.items[k] || 0}.</p>`; d.scrollTop = 0; } }); if (i < 0) break; last = i; const [k, o] = L[i];
    if (!GEAR[k]) { G.gold -= o.price; Son.joue('coffre'); G.items[k] = (G.items[k] || 0) + 1; continue; }
    g.inert = true; const H = G.team.filter(h => peutPorter(h, k) && h.eq[o.slot] !== k), c = await ask(`${o.n}, ${o.price} écus`, [...H.map(h => `Acheter et équiper ${heroName(h.id)}`), 'Acheter et garder en réserve', 'Non merci']); if (c < 0 || c > H.length) continue;
    G.gold -= o.price; G.gear.push(k); Son.joue('coffre'); if (c < H.length) { equipe(H[c], o.slot, k); toast(`${heroName(H[c].id)} porte : <b>${o.n}</b>`); } else toast(`En réserve : <b>${o.n}</b>`);
  }
  w.className = 'win'; save(); await talk([['zeb', 'Merci, et bonne route !']], A);
}
