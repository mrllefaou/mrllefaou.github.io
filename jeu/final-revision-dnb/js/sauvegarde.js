'use strict';
/* ---------- Options de jeu et code de sauvegarde ----------
   Options : gardées à part de la partie, dans ce navigateur.
   Code : toute la partie tient dans quelques groupes de lettres et de chiffres, à recopier dans un autre navigateur.
   Il contient les héros (niveau, expérience, équipement), le sac, les écus, l'histoire, le donjon, les quêtes,
   les coffres et les résultats en maths. Les photos y sont notées, mais pas leur image.
   Attention : l'ordre des listes de CODE1 ne doit plus changer, sinon les anciens codes deviennent illisibles.
   De même pour les suivantes. Pour un nouveau monde, créer une nouvelle version et garder la lecture des précédentes. */
const OPT = Object.assign({ musique: 2, sons: 2, texte: 0, secousses: 1 }, (() => { try { return JSON.parse(localStorage.getItem('roi-pas-content-options')) || {}; } catch (e) { return {}; } })());
const VOLUMES = [['Coupée', 0], ['Faible', .4], ['Normale', 1], ['Forte', 1.45]], VITESSES = [['Normale', 1], ['Rapide', 2.2], ['Immédiate', 60]];
function appliqueOptions() { Son.volumes(VOLUMES[OPT.musique][1], VOLUMES[OPT.sons][1]); CALM = CALME_SYSTEME || !OPT.secousses; try { localStorage.setItem('roi-pas-content-options', JSON.stringify(OPT)); } catch (e) { } }

/* ----- Le code ----- */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // sans I, L, O ni U, trop faciles à confondre
const CODE1 = {
  team: ['pip', 'fen', 'mira'], items: ['potion', 'ether', 'plume', 'brioche'], gear: ['acier', 'piston', 'crosse', 'lanterne', 'baton', 'chaudiere', 'gilet', 'plastron', 'manteau', 'anneau', 'bottes'], mat: ['ressort'],
  chests: ['c1', 'c2', 'c3', 'c4', 'c5', 'd1', 'd2', 'd3', 'd4'], quetes: ['brioche', 'carnet', 'poule', 'ligue', 'bottes', 'defi'], donjon: ['dalles', 'garde1', 'miroirs', 'garde2', 'courbe', 'ascenseur'],
  stats: ['vocab', 'imgCalc', 'antCalc', 'tabImg', 'tabAnt', 'graImg', 'graAnt', 'prop'], photos: ['colette', 'noe', 'mur', 'basile', 'plume1', 'decret1']
};
/* Version 2 : la version 1, puis tout ce qu'apporte le Monde 2 */
const plus = (a, b) => [...a, ...b], CODE2 = Object.assign({}, CODE1, { v: 2, gear: plus(CODE1.gear, ['piolet', 'epeequerre', 'cor', 'givre', 'anorak', 'glacier', 'hiver', 'luge', 'echarpe', 'boussole', 'edelweiss']), mat: ['ressort', 'corne'], chests: plus(CODE1.chests, ['m1', 'm2', 'm3', 'm4', 'm5', 'f1', 'f2', 'f3', 'f4', 'f5']), quetes: plus(CODE1.quetes, ['carnet2', 'ligue2', 'luge', 'cloture', 'rails', 'epee', 'defi2']), donjon: plus(CODE1.donjon, ['F1p1', 'F1p2', 'F1g1', 'F1g2', 'F2s0', 'F2s1', 'F2s2', 'F2g', 'F3g1', 'F3g2', 'F4g', 'F2', 'F3', 'F4', 'F5']),
  stats: plus(CODE1.stats, ['carre', 'vocabPyth', 'hyp', 'cote', 'recPyth', 'vocabThales', 'thales', 'recThales', 'semblables', 'ombre', 'vitesse']), photos: plus(CODE1.photos, ['gustave', 'odile', 'lison', 'plume2', 'decret2']) });
/* Version 3 : les coffres cachés ajoutés après coup */
const CODE3 = Object.assign({}, CODE2, { v: 3, chests: plus(CODE2.chests, ['c6', 'c7', 'c8', 'c9', 'c10', 'c11', 'c12', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'm12', 'm13']) });
/* Décrit la partie champ par champ. n(valeur, maximum) écrit ou lit un nombre et renvoie sa valeur : le même parcours sert dans les deux sens. */
/* Version 4 : la difficulté */
const CODE4 = Object.assign({}, CODE3, { v: 4 }), CODES = [CODE1, CODE2, CODE3, CODE4];
function parcours(n, s, L = CODES[CODES.length - 1]) {
  const r = { items: {}, mat: {}, stats: {}, quetes: {}, donjon: {}, prof: {}, gear: [], chests: [], photos: [], team: [] }, bit = v => n(v ? 1 : 0, 1);
  r.q = n(s.q, 40); r.tuto = n(s.tuto || 0, 3); r.gold = n(s.gold, 99999); r.wins = n(s.wins || 0, 9999);
  for (const id of L.team) { const h = s.team.find(q => q.id === id); if (!bit(h)) continue; const o = { id, eq: {} }; o.lvl = n(h && h.lvl, 99); o.xp = n(h && h.xp, 99999); for (const [k] of SLOTS) { const i = n(h && h.eq[k] ? L.gear.indexOf(h.eq[k]) + 1 : 0, L.gear.length); if (i) o.eq[k] = L.gear[i - 1]; } r.team.push(o); }
  for (const k of L.items) { const v = n(s.items[k] || 0, 99); if (v) r.items[k] = v; } for (const k of L.gear) { const v = n(s.gear.filter(g => g === k).length, 15); for (let i = 0; i < v; i++) r.gear.push(k); } for (const k of L.mat) { const v = n(s.mat[k] || 0, 99); if (v) r.mat[k] = v; }
  for (const k of L.chests) if (bit(s.chests.includes(k))) r.chests.push(k); for (const k of L.quetes) for (const c of ['+' + k, k]) if (bit(s.quetes[c])) r.quetes[c] = 1; for (const k of L.donjon) if (bit(s.donjon[k])) r.donjon[k] = 1; r.donjon.vu = n(s.donjon.vu || 0, 4);
  const a = s.prof.ada || { rang: 0, base: 0 }, rang = n(a.rang, 3); if (rang) r.prof.ada = { rang, base: n(a.base, 9999) };
  for (const k of L.stats) { const [ok, tot] = s.stats[k] || [0, 0], t = n(tot, 9999); if (t) r.stats[k] = [n(ok, t), t]; } for (const k of L.photos) if (bit(s.photos.some(p => p.id === k))) r.photos.push(k);
  if (L.v > 1) { r.m2 = n(s.m2 || 0, 40); r.donjon.Fvu = n(s.donjon.Fvu || 0, 9); const t = s.prof.theo || { rang: 0, base: 0 }, k = n(t.rang, 3); if (k) r.prof.theo = { rang: k, base: n(t.base, 9999) }; r.monts = bit(s.monts); } r.diff = L.v > 3 ? n(s.diff === undefined ? 1 : s.diff, 2) : 1; return r;
}
const controle = t => { let h = 7; for (const c of t) h = (h * 33 + ALPHABET.indexOf(c) + 1) % 1021; return ALPHABET[h >> 5] + ALPHABET[h & 31]; };
function faitCode(s = G) {
  const V = [[CODES.length, 32]]; s = Object.assign({}, s, { monts: s === G ? (mondeIci() === 2 ? 1 : 0) : s.monts || (s.place === 'monts' ? 1 : 0) }); parcours((v, max) => { v = clamp(Math.round(v || 0), 0, max); if (max === 1) V.push([v, 2]); else { V.push([v ? 1 : 0, 2]); if (v) V.push([v - 1, max]); } return v; }, s);
  let N = BigInt(0), t = ''; for (const [v, b] of V.reverse()) N = N * BigInt(b) + BigInt(v); while (N) { t = ALPHABET[Number(N % BigInt(32))] + t; N /= BigInt(32); } return (t + controle(t)).replace(/(.{4})(?=.)/g, '$1-');
}
/* Renvoie une partie prête pour start(), ou null si le code est faux */
function litCode(txt) {
  const t = txt.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[\s\-–—_.]/g, ''); if (t.length < 6 || t.length > 300 || [...t].some(c => !ALPHABET.includes(c)) || controle(t.slice(0, -2)) !== t.slice(-2)) return null;
  let N = BigInt(0); for (const c of t.slice(0, -2)) N = N * BigInt(32) + BigInt(ALPHABET.indexOf(c)); const prend = b => { const v = Number(N % BigInt(b)); N /= BigInt(b); return v; }; const ver = prend(32); if (ver < 1 || ver > CODES.length) return null;
  const s = parcours((_, max) => max === 1 ? prend(2) : prend(2) ? prend(max) + 1 : 0, { items: {}, mat: {}, stats: {}, quetes: {}, donjon: {}, prof: {}, gear: [], chests: [], photos: [], team: [] }, CODES[ver - 1]); if (N || s.m2 >= QUEST2.length || !s.team.length || s.q >= QUEST.length) return null;
  s.team = s.team.map(h => Object.assign(newHero(h.id, Math.max(1, h.lvl)), { xp: h.xp, eq: h.eq })); s.team.forEach(h => { h.hp = stat(h, 'hp'); h.mp = stat(h, 'mp'); });
  s.photos = s.photos.map(id => ({ id, titre: TITRES_PHOTOS[id] || SCENES[id] || SCENES2[id], src: vignette(TITRES_PHOTOS[id] || SCENES[id] || SCENES2[id]) })); s.lus = []; s.ville = 1; s.x = -34; s.z = 7.4; if (s.monts && s.q >= 6 && s.m2) { s.place = 'monts'; [s.x, s.z] = SALLES.auberge.sortie(); } return s;
}
const TITRES_PHOTOS = { plume1: 'Plume de la poule royale', decret1: 'Page 1 du décret', plume2: 'Deuxième plume de la poule royale', decret2: 'Page 2 du décret' };
/* L'image d'une photo ne tient pas dans le code : une carte la remplace */
function vignette(t) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#c98a4a'; x.fillRect(0, 0, 320, 200); x.fillStyle = '#f3dfb8'; x.fillRect(12, 12, 296, 176); x.fillStyle = '#7a4a35'; x.textAlign = 'center'; x.font = '600 20px Fredoka,sans-serif'; const L = ['']; for (const m of t.split(' ')) { if (x.measureText(L[L.length - 1] + ' ' + m).width > 260) L.push(''); L[L.length - 1] += (L[L.length - 1] ? ' ' : '') + m; } L.forEach((l, i) => x.fillText(l, 160, 104 + (i - (L.length - 1) / 2) * 26)); x.font = '500 14px Fredoka,sans-serif'; x.fillText('Photo prise sur un autre appareil', 160, 172); return c.toDataURL('image/jpeg', .8);
}

/* ----- Pages du menu ----- */
async function pageCode(page, retour, w) {
  save(); const code = faitCode(); for (; ;) {
    page('Code de sauvegarde', `<p class="desc">Recopie ce code pour reprendre ta partie sur un autre navigateur ou un autre ordinateur. Il change à chaque progrès : reviens en prendre un nouveau avant de partir.</p><div class="codes">${code.split('-').map(c => `<span>${c}</span>`).join('')}</div>`);
    if (await choose(el('div', 'list', '', w), [{ html: 'Copier le code' }, { html: 'Retour' }]) !== 0) return; let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch (e) { const a = el('textarea', '', '', w); a.value = code; a.select(); try { ok = document.execCommand('copy'); } catch (_) { } a.remove(); }
    toast(ok ? 'Code copié. Colle-le dans un message ou un document.' : 'La copie est bloquée ici. Recopie le code à la main.', 3.4);
  }
}
/* Demande un code ; renvoie la partie à lancer, ou null */
async function demandeCode(page, w) {
  let faux = '', txt = ''; for (; ;) {
    page('Reprendre avec un code', `<p class="desc">Écris ou colle ton code. Les tirets et les majuscules n’ont pas d’importance.</p><textarea class="champcode" rows="3" maxlength="400" aria-label="Code de sauvegarde" autocomplete="off" autocapitalize="characters" spellcheck="false"></textarea><p class="manque" role="alert">${faux}</p>`);
    const a = w.querySelector('textarea'), l = el('div', 'list', '', w); a.value = txt; const p = choose(l, [{ html: 'Valider' }, { html: 'Retour' }]); a.addEventListener('keydown', e => { if (e.key === 'Escape') return; e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); l.firstChild.click(); } }); if (!matchMedia('(pointer: coarse)').matches) a.focus();
    if (await p !== 0) return null; txt = a.value; const s = litCode(txt); if (!s) { faux = 'Ce code ne marche pas. Vérifie chaque groupe, il manque peut-être un caractère.'; Son.joue('non'); continue; }
    page('C’est bien ta partie ?', `<div class="qs"><article class="p"><h3>${mission(s.q, s.m2 || 0)[0]}</h3><p>${s.team.map(h => `${heroName(h.id)} niveau ${h.lvl}`).join(', ')}</p><p>${s.gold} écus, ${s.wins} combats gagnés</p></article></div>${load() ? '<p class="desc">Elle remplacera la partie gardée dans ce navigateur.</p>' : ''}`);
    if (await choose(el('div', 'list', '', w), [{ html: 'Reprendre cette partie' }, { html: 'Annuler' }]) === 0) return s;
  }
}
function lanceCode(s) { start(s); G.lus = messages().map(m => m.id); majTel(); save(); toast('Partie retrouvée. Toute l’équipe est en forme.', 3.4); }
/* Options. jeu : vrai pendant une partie. Renvoie 'fin' quand une autre partie vient d'être lancée. */
async function pageOptions(page, retour, w, jeu) {
  let l = 0; for (; ;) {
    page('Options'); const reglage = (t, v) => ({ html: `<span>${t}</span><em>${v}</em>` }), L = [
      ...(jeu ? [['difficulte', reglage('Difficulté', diff().n)]] : []),
      ['musique', reglage('Musique', VOLUMES[OPT.musique][0])], ['sons', reglage('Bruitages', ['Coupés', 'Faibles', 'Normaux', 'Forts'][OPT.sons])], ['texte', reglage('Vitesse du texte', VITESSES[OPT.texte][0])], ['secousses', reglage('Secousses de l’écran', OPT.secousses ? 'Oui' : 'Non')],
      ...(jeu ? [['code', { html: '<span>Code de sauvegarde</span>' }], ['reprise', { html: '<span>Reprendre avec un code</span>' }], ['combat', { html: '<span>Comment se battre</span>' }]] : []), ['touches', { html: '<span>Commandes</span>' }], ['', { html: '<span>Retour</span>' }]];
    const c = await choose(el('div', 'list options', '', w), L.map(o => o[1]), { start: l }), k = c < 0 ? '' : L[c][0]; if (!k) return; l = c;
    if (k === 'musique' || k === 'sons') OPT[k] = (OPT[k] + 1) % 4; if (k === 'texte') OPT.texte = (OPT.texte + 1) % 3; if (k === 'secousses') OPT.secousses = OPT.secousses ? 0 : 1; appliqueOptions(); if (k === 'sons') Son.joue('ok');
    if (k === 'difficulte') { const d = await choixDifficulte(page, w); if (d >= 0) { G.diff = d; save(); toast(`Difficulté : <b>${DIFFICULTES[d].n}</b>`); } }
    if (k === 'code') await pageCode(page, retour, w); if (k === 'combat') { w.className = 'win'; await tutoriel(0, TUTO.length); }
    if (k === 'reprise') { const s = await demandeCode(page, w); if (s) { w.className = 'win'; await iris(true); lanceCode(s); await iris(false); return 'fin'; } }
    if (k === 'touches') { page('Commandes', '<dl><dt>Se déplacer</dt><dd>Flèches, ZQSD, ou garder la souris enfoncée</dd><dt>Parler, valider</dt><dd>Entrée, Espace ou E</dd><dt>Menu, retour</dt><dd>Échap ou X</dd><dt>Au doigt</dt><dd>Glisser pour marcher, toucher les bulles pour agir</dd></dl><p class="desc">Les monstres se voient sur la carte : on peut les contourner. Les cristaux bleus et l’hôtel soignent et sauvegardent.</p>'); await retour(); }
  }
}
/* Les mêmes pages depuis l'écran titre, avant toute partie */
function panneauTitre() {
  $('title').classList.add('derriere'); const w = $('panel'), page = (t, h = '') => { w.className = 'win on'; w.innerHTML = `<header><h2>${t}</h2></header>${h}`; w.scrollTop = 0; return w; }; return { w, page, retour: () => choose(el('div', 'list', '', w), [{ html: 'Retour' }]), ferme() { w.className = 'win'; $('title').classList.remove('derriere'); } };
}
