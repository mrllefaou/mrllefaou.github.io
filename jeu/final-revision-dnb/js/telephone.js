'use strict';
/* ---------- Le téléphone de Mirabelle : c'est le menu du jeu ----------
   Avant de l'avoir (G.q < 2), le même menu s'ouvre en version « poches », avec moins d'applications. */
const aTel = () => G.q >= 2;
const ICO = { // dessins 48 × 48
  equipe: '<circle cx="17" cy="17" r="7"/><circle cx="32" cy="19" r="6"/><path d="M5 40q1-13 12-13t12 13zM30 40q0-7-3-11 2-2 5-2 10 0 11 13z"/>', sac: '<path d="M10 18h28l4 23H6z"/><path d="M17 20v-5a7 7 0 0 1 14 0v5" fill="none" stroke="currentColor" stroke-width="4"/>',
  carte: '<path d="M5 11l12-4 14 5 12-4v29l-12 4-14-5-12 4z"/><path d="M17 7v29M31 12v29" stroke="var(--f)" stroke-width="3"/>', cours: '<path d="M4 10q11-4 20 2 9-6 20-2v28q-11-4-20 2-9-6-20-2z"/><path d="M24 13v26" stroke="var(--f)" stroke-width="3"/>',
  calc: '<rect x="9" y="4" width="30" height="40" rx="5"/><path d="M15 11h18v7H15z" fill="var(--f)"/><path d="M15 24h5v5h-5zM22 24h5v5h-5zM29 24h5v5h-5zM15 33h5v5h-5zM22 33h5v5h-5zM29 33h5v5h-5z" fill="var(--f)"/>', quetes: '<rect x="8" y="5" width="32" height="39" rx="4"/><path d="M14 16l3 3 5-6M14 29l3 3 5-6M26 17h9M26 30h9" fill="none" stroke="var(--f)" stroke-width="3"/>',
  photos: '<path d="M4 14h10l3-6h14l3 6h10v27H4z"/><circle cx="24" cy="27" r="9" fill="var(--f)"/><circle cx="24" cy="27" r="5"/>', messages: '<path d="M4 8h40v26H22L11 43v-9H4z"/><path d="M12 17h24M12 25h16" stroke="var(--f)" stroke-width="3"/>',
  reglages: '<path d="M21 4h6l1 6 5 2 5-3 4 4-3 5 2 5 6 1v6l-6 1-2 5 3 5-4 4-5-3-5 2-1 6h-6l-1-6-5-2-5 3-4-4 3-5-2-5-6-1v-6l6-1 2-5-3-5 4-4 5 3 5-2z"/><circle cx="24" cy="27" r="7" fill="var(--f)"/>',
  quitter: '<path d="M7 5h22v9h-5v-4H12v28h12v-4h5v9H7z"/><path d="M20 21h13v-7l11 10-11 10v-7H20z"/>'
};
const APPS = [['equipe', 'Équipe', '#3f7fe0', 1], ['sac', 'Sac', '#c9763f', 1], ['carte', 'Carte', '#3fa05a'], ['cours', 'Cours', '#1f8a84'], ['calc', 'Calculatrice', '#4a4458'], ['quetes', 'Quêtes', '#d8405a', 1], ['photos', 'Photos', '#8a63d0'], ['messages', 'Messages', '#d98a1f'], ['reglages', 'Options', '#6a6a80', 1], ['quitter', 'Quitter le jeu', '#a8323f', 1]];

/* ----- Messages reçus : ils apparaissent selon l'avancement et les résultats ----- */
const MESSAGES = [
  ['r2', 'roi', () => G.q >= 2, 'ALLÔ ? COMMENT ON ÉTEINT LES MAJUSCULES ? OÙ EST MON GOÛTER ?'], ['m2', 'mira', () => G.q >= 2, 'C’est moi, je suis juste à côté de toi. Je teste. Rends-moi mon chapeau quand tu auras fini de téléphoner dedans.'],
  ['r3', 'roi', () => G.q >= 3, 'ON ME DIT QUE VOUS AVEZ LIBÉRÉ UNE PROFESSEURE DE MATHS. JE SUIS TRÈS FIER ET JE DOIS VOUS LAISSER, J’AI UN RENDEZ-VOUS.'], ['a3', 'ada', () => G.q >= 3, 'Le Coup d’image se renforce quand tu réussis des questions de fonctions. Encore quelques bonnes réponses et il te coûtera moins cher. Prends ton temps.'],
  ['r4', 'roi', () => G.q >= 4, 'AVEZ-VOUS VU MA POULE ? ELLE RÉPOND AU NOM DE « COT ». ELLE NE RÉPOND PAS, EN FAIT.'], ['r5', 'roi', () => G.q >= 5, 'QUI A SIGNÉ QUOI ? MOI ? JAMAIS ! J’ÉTAIS EN RENDEZ-VOUS AVEC MES CONSEILLERS. RAPPORTEZ LE CRISTAL.'],
  ['t6', 'adele', () => G.q >= 6, 'La Tangente est sous pression ! Passe à la gare, au sud de la ville. On ne peut pas encore partir, mais on peut déjà siffler.'], ['a6', 'ada', () => G.q >= 6, 'La Salle des profs est ouverte ! Soulève la trappe marquée « RANGEMENT », à côté de la boulangerie. J’ai un défi pour toi.'], ['g6', 'gaspard', () => G.q >= 6, 'Forge rallumée. Apporte trois ressorts de Gélou. Et une mesure juste.'], ['r6', 'roi', () => G.q >= 6, 'LES PONTS SE SONT EFFONDRÉS. J’AI UN TRÈS LONG RENDEZ-VOUS. BONNE CHANCE DANS LES MONTS TRIANGLES.'],
  ['r7', 'roi', () => G.m2 >= 2, 'IL PARAÎT QU’IL NEIGE LÀ-HAUT. RAPPORTEZ-MOI UNE BOULE. PAS TROP FROIDE.'], ['t7', 'theo', () => G.m2 >= 3, 'La Garde d’équerre se renforce avec tes bonnes réponses sur les triangles. Et si tu bloques, les stèles rappellent tout. Prends ton temps, on recommence.'], ['d7', 'tartiflette', () => G.m2 >= 4, 'Le premier pont tient, bravo ! Repassez me voir au village : j’ai besoin d’aide pour ma piste de luge.'],
  ['e7', 'eglantine', () => G.m2 >= 7, 'On me dit que tu sais vérifier un angle droit sans équerre ! Tu peux passer voir ma clôture, dans la vallée ?'], ['v7', 'marius', () => G.m2 >= 8, 'Télécabine toujours en panne. Besoin de quelqu’un qui sait prouver que des câbles sont parallèles. Au village.'], ['r8', 'roi', () => G.m2 >= 10, 'QUEL SCEAU ? IL EST DANS MA CHAMBRE. ENFIN IL Y ÉTAIT. JE DOIS VOUS LAISSER.'], ['h9', 'hypo', () => G.m2 >= 11, 'HYPO AVOIR NOUVEAU TRAVAIL. HYPO TENIR LA PORTE DE L’AUBERGE. TRÈS JOLI BADGE.']
];
function messages() {
  const F = Object.assign({}, MONDE1.familles, MONDE2.familles), S = G.stats || {}, L = MESSAGES.filter(m => m[2]()).map(([id, de, , t]) => ({ id, de, t }));
  for (const p in MAITRES) if (rangDe(p)) for (const k in MAITRES[p].m.gen) if (S[k] && S[k][1] >= 4 && S[k][0] / S[k][1] < .5) L.push({ id: 'aide-' + k, de: p, t: `J’ai vu que « ${F[k].toLowerCase()} » te résiste encore. C’est normal, ça s’apprend. Passe revoir la leçon quand tu veux, dans l’application Cours.` });
  return L.reverse();
}
const nonLus = () => aTel() ? messages().filter(m => !(G.lus || []).includes(m.id)).length : 0;
function majTel() { const b = $('bmenu'), n = nonLus() + (G.quetes.neuves || []).length; b.innerHTML = `${aTel() ? 'Téléphone' : 'Menu'}${n ? `<i class="pastille">${n}</i>` : ''}`; }

/* ----- Photos : prises pour de vrai par la caméra du jeu ----- */
async function photo(id, titre, x, z, zoom = .4) {
  if (!aTel() || (G.photos || []).some(p => p.id === id)) return false; const F = G.focus; G.focus = { x, z, zoom }; $('prompt').hidden = true; await wait(.9); Marques.cache(); const L = [arrow, player.root, ...followers.map(f => f.root)], v = L.map(o => o.visible); L.forEach(o => o.visible = false); R3.render(scene, cam); L.forEach((o, i) => o.visible = v[i]); // on ne se met pas dans le cadre
  const s = R3.domElement, c = document.createElement('canvas'), r = Math.min(s.width / 8, s.height / 5), w = r * 8, h = r * 5; c.width = 320; c.height = 200; c.getContext('2d').drawImage(s, (s.width - w) / 2, (s.height - h) / 2, w, h, 0, 0, 320, 200); G.photos.push({ id, titre, src: c.toDataURL('image/jpeg', .72) }); Son.joue('ok'); Battle.flash('#fff', .8); toast(`Photo ajoutée : <b>${titre}</b>`); await wait(.5); G.focus = F; return true;
}
function photoDecret() { // la preuve n° 1, dessinée
  const c = document.createElement('canvas'); c.width = 320; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#5f3424'; x.fillRect(0, 0, 320, 200); x.translate(160, 100); x.rotate(-.04); x.fillStyle = '#fff6dc'; x.fillRect(-118, -88, 236, 176); x.fillStyle = '#2a2450'; x.textAlign = 'center'; x.font = '700 17px Georgia,serif'; x.fillText('DÉCRET ROYAL', 0, -58); x.font = 'italic 700 21px Georgia,serif'; x.fillText('De la Grande Révision', 0, -26); x.font = '14px Georgia,serif'; x.fillText('Tout le monde révise,', 0, 6); x.fillText('jour et nuit, sans fin.', 0, 26); x.font = '700 12px Georgia,serif'; x.fillText('Page 1 sur 11', 0, 74); x.fillStyle = '#e8384f'; x.beginPath(); x.arc(82, 52, 19, 0, 7); x.fill(); x.fillStyle = '#ffd75e'; x.font = '700 18px Georgia,serif'; x.fillText('R', 82, 59);
  G.photos.push({ id: 'decret1', titre: 'Page 1 du décret', src: c.toDataURL('image/jpeg', .8) });
}

/* ----- Le menu ----- */
async function telephone() {
  $('toasts').innerHTML = ''; const w = $('panel'); let last = 0; Son.joue('ok'); const tel = aTel();
  const page = (titre, html = '') => { w.className = 'win on ' + (tel ? 'tel' : 'poches'); w.innerHTML = `${tel ? '<div class="barre"><span>Croustillac Télécom</span><i class="pile"></i></div>' : ''}<header><h2>${titre}</h2><b>${G.gold} écus</b></header>${html}`; w.scrollTop = 0; return w; };
  const retour = () => { const r = choose(el('div', 'list foot', '', w), [{ html: 'Retour' }]), h = UI.stack[UI.stack.length - 1], k0 = h.key; w.scrollTop = 0; h.key = k => k === 'up' || k === 'down' ? w.scrollBy({ top: k === 'up' ? -120 : 120 }) : k0(k); return r; };
  for (; ;) {
    page(tel ? 'Téléphone' : 'Poches de Pip'); const A = APPS.filter(a => tel || a[3]), n = nonLus(), g = el('div', 'list apps', '', w);
    const c = await choose(g, [...A.map(([id, t, f]) => ({ html: `<svg viewBox="0 0 48 48" style="--f:${f};background:${f}" aria-hidden="true">${ICO[id]}</svg><span>${t}</span>${id === 'messages' && n ? `<i class="pastille">${n}</i>` : ''}${id === 'quetes' && (G.quetes.neuves || []).length ? `<i class="pastille">${G.quetes.neuves.length}</i>` : ''}` })), { html: '<span>Fermer</span>' }], { cols: 3, start: last }); if (c < 0 || c === A.length) break; last = c; const r = await PAGES[A[c][0]](page, retour, w); if (r === 'fin') break; if (r === 'quitter') { w.className = 'win'; return r; }
  }
  w.className = 'win'; majTel();
}
const PAGES = {
  equipe: (page, retour, w) => menuEquipe(page, w),
  async sac(page, retour, w) {
    for (; ;) {
      const I = Object.keys(ITEMS).filter(k => G.items[k] > 0), M = Object.keys(MATERIAUX).filter(k => G.mat[k]); page('Sac', M.length ? `<p class="desc">Pour la forge : ${M.map(k => `${MATERIAUX[k]} ×${G.mat[k]}`).join(', ')}</p>` : ''); if (!I.length) { el('p', 'desc', 'Aucun objet à utiliser.', w); await retour(); return; }
      const li = el('div', 'list', '', w), d = el('p', 'desc', '', w), i = await choose(li, [...I.map(k => ({ html: `<span>${ITEMS[k].n}</span><em>×${G.items[k]}</em>`, off: ITEMS[k].t === 'ko' })), { html: 'Retour' }], { focus: n => d.textContent = I[n] ? ITEMS[I[n]].d : '' }); if (i < 0 || i === I.length) return; const o = ITEMS[I[i]]; let T = G.team;
      if (o.t === 'allie') { page(`${o.n} pour qui ?`); const j = await choose(el('div', 'list', '', w), G.team.map(h => ({ html: `<span>${heroName(h.id)}</span><small>PV ${h.hp}/${stat(h, 'hp')}</small><small>PM ${h.mp}/${stat(h, 'mp')}</small>` }))); if (j < 0) continue; T = [G.team[j]]; } T.forEach(h => { if (o.hp) h.hp = Math.min(stat(h, 'hp'), h.hp + o.hp); if (o.mp) h.mp = Math.min(stat(h, 'mp'), h.mp + o.mp); }); G.items[I[i]]--; Son.joue('soin'); toast(`${o.n} : ${T.map(h => heroName(h.id)).join(', ')} ${T.length > 1 ? 'vont' : 'va'} mieux.`);
    }
  },
  async carte(page, retour, w) {
    for (; ;) { page('Carte'); const c = el('canvas', 'plan', undefined, w), m = $('mini'); c.width = m.width; c.height = m.height;  c.getContext('2d').drawImage(m, 0, 0); el('p', 'desc', `<b>${mission()[0]}</b><br>${mission()[1]}`, w); const i = await choose(el('div', 'list', '', w), [{ html: 'Voir les douze mondes' }, { html: 'Retour' }]); if (i !== 0) return; await carteMondes(); }
  },
  async cours(page, retour, w) {
    let sel = 0; for (; ;) {
      const P = Object.keys(MAITRES).filter(rangDe), fiche = p => { const r = rangDe(p), t = SKILLS[MAITRES[p].tech].n; return `<div class="prof"><img src="${PORTRAIT[p]}" alt=""><div><h3>${CAST[p].name}</h3><p>${t} : <b>${['', 'Découverte', 'Maîtrise', 'Excellence'][r]}</b></p><p class="s">${r === 1 ? `Encore ${resteMaitrise(p)} bonnes réponses pour la Maîtrise` : r === 2 ? `Prochaine étape : ${MAITRES[p].defi}, dans la Salle des profs` : 'Répond à ton appel, une fois par combat'}</p></div></div>`; };
      page('Cours', P.map(fiche).join('')); const M = G.m2 >= 1 ? [[MONDE2, 'Les triangles'], [MONDE1, 'Les fonctions']] : [[MONDE1, '']], L = M.flatMap(([m, t]) => m.lecons.map((l, i) => ({ m, i, o: { rayon: i ? '' : t, html: `<span>${l[0]}</span>` } })));
      const i = await choose(el('div', 'list', '', w), [...L.map(l => l.o), { html: '<span>Mes progrès en maths</span>' }, { html: 'Retour' }], { start: sel }); if (i < 0 || i > L.length) return; sel = i; if (i === L.length) { page('Mes progrès', carnet() || '<p class="desc">Brise ta première barrière pour remplir cette page.</p>'); await retour(); } else await lecon(L[i].i, L[i].m);
    }
  },
  calc(page, retour, w) {
    page('Calculatrice'); return new Promise(res => {
      let t = ''; const b = el('div', '', '<div class="ecran"><span></span><output></output></div>', w), a = b.querySelector('span'), r = b.querySelector('output'); b.className = 'calcbox actif';
      const tape = k => { if (k === '=') { const v = Maths.calcule(t); r.textContent = v === null ? 'Erreur' : '= ' + fr(v); } else { t = k === '⌫' ? t.slice(0, -1) : k === 'C' ? '' : (t + k).slice(0, 26); r.textContent = ''; } a.textContent = t; Son.joue('curseur'); };
      const p = el('div', 'pave', '', b); ['7', '8', '9', '÷', '(', '4', '5', '6', '×', ')', '1', '2', '3', '−', '²', '0', ',', '√', '+', '⌫', 'C', '='].forEach(k => { const q = el('button', k === '=' ? 'val' : '', k, p); q.type = 'button'; q.tabIndex = -1; if (k === '⌫') q.setAttribute('aria-label', 'Effacer'); q.onclick = () => tape(k); });
      const f = () => { UI.pop(H); res(); }, H = { key(k) { if (k === 'back' || k === 'menu') f(); }, raw(e) { const m = { '*': '×', '/': '÷', '-': '−', '.': ',', Enter: '=', Backspace: '⌫', '^': '²' }[e.key] || e.key; if (/^[\d+(),÷×−²=⌫√]$/.test(m)) { tape(m); return true; } return false; } }; UI.push(H); const q = el('button', 'opt sel', 'Retour', el('div', 'list foot', '', w)); q.onclick = f;
    });
  },
  async quetes(page, retour) {
    page('Quêtes', htmlQuetes()); await retour();
  },
  async photos(page, retour) { page('Photos', G.photos.length ? `<div class="album">${G.photos.map(p => `<figure><img src="${p.src}" alt=""><figcaption>${p.titre}</figcaption></figure>`).join('')}</div>` : '<p class="desc">Aucune photo pour l’instant. Parle aux habitants du village : il s’y passe des choses étranges.</p>'); await retour(); },
  async messages(page, retour) { const L = messages(), v = G.lus = G.lus || []; page('Messages', `<div class="fil">${L.map(m => `<article class="${v.includes(m.id) ? '' : 'neuf'}"><img src="${PORTRAIT[m.de]}" alt=""><div><h3>${m.de === 'hypo' ? 'Hypo le Yéti' : CAST[m.de].name}</h3><p>${m.t}</p></div></article>`).join('')}</div>`); L.forEach(m => v.includes(m.id) || v.push(m.id)); await retour(); },
  async quitter(page, retour, w) {
    page('Quitter le jeu', '<p class="desc">Ta partie est sauvegardée dans ce navigateur. Tu la retrouveras avec « Continuer ».</p>'); return await choose(el('div', 'list', '', w), [{ html: 'Quitter et revenir à l’écran titre' }, { html: 'Continuer à jouer' }], { start: 1 }) === 0 ? 'quitter' : '';
  },
  reglages: (page, retour, w) => pageOptions(page, retour, w, true)
};
