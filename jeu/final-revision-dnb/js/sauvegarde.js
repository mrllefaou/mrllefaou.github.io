'use strict';
/* ---------- Options de jeu et code de sauvegarde ----------
   Options : gardées à part de la partie, dans ce navigateur.
   Code : toute la partie tient dans quelques groupes de lettres et de chiffres, à recopier dans un autre navigateur.
   Il contient les héros (niveau, expérience, équipement), le sac, les écus, l'histoire, le donjon, les quêtes,
   les coffres et les résultats en maths. Les photos y sont notées, mais pas leur image.
   Attention : l'ordre des listes de CODE1 ne doit plus changer, sinon les anciens codes deviennent illisibles.
   De même pour les suivantes. Pour un nouveau monde, créer une nouvelle version et garder la lecture des précédentes. */
const OPT = Object.assign({ musique: 2, sons: 2, texte: 0, secousses: 1, reflets: 0 }, (() => { try { return JSON.parse(localStorage.getItem('roi-pas-content-options')) || {}; } catch (e) { return {}; } })());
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
const CODE4 = Object.assign({}, CODE3, { v: 4 }), 
  /* Version 5 : tout ce qu'apporte le Monde 3 */
  CODE5 = Object.assign({}, CODE4, { v: 5, gear: plus(CODE4.gear, ['coupepapier', 'tampon', 'batonplume', 'cachet', 'sceptreencre', 'tablier', 'reliure', 'toge', 'chapeaumage', 'marquepage', 'lunettesor', 'sceau']), mat: plus(CODE4.mat, ['encre', 'croc']), chests: plus(CODE4.chests, ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10', 'p1', 'p2', 'p3', 'p4']), quetes: plus(CODE4.quetes, ['carnet3', 'magie', 'ligue3', 'photos3', 'barils', 'eglantine', 'baton', 'defi3']),
    donjon: plus(CODE4.donjon, ['L1', 'L2', 'L3', 'aveu', 'P1', 'P2', 'P3', 'P3s1', 'P3s2', 'P3s3', 'P3c', 'Pv2', 'Pv3', 'Pv4', 'dragon']), stats: plus(CODE4.stats, ['signes', 'valeur', 'vocabLit', 'reduire', 'moins', 'dev', 'dev2', 'fact', 'ident', 'prog']), photos: plus(CODE4.photos, ['ines', 'lucas', 'solene', 'plume3', 'decret3', 'dragon']) }), 
  /* Version 6 : tout ce qu'apporte le Monde 4 */
  CODE6 = Object.assign({}, CODE5, { v: 6, gear: plus(CODE5.gear, ['sabreangle', 'lamegrappin', 'sextant', 'sceptreetoile', 'blousedegre', 'armureciel', 'capeetoile', 'capuche', 'longuevue', 'niveau', 'etoilefil']), mat: plus(CODE5.mat, ['hibou']), chests: plus(CODE5.chests, ['o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7', 'o8', 'o9', 'o10', 't1', 't2', 't3', 't4']), quetes: plus(CODE5.quetes, ['carnet4', 'etoiles', 'lampe', 'echelles', 'capuche', 'defi4']),
    donjon: plus(CODE5.donjon, ['A1', 'A2', 'A3', 'praline', 'T1', 'T2', 'T3', 'T1s1', 'T1s2', 'T1s3', 'T2s1', 'T2s2', 'T2s3', 'T3k', 'T3c', 'Tv2', 'Tv3', 'Tv4']), stats: plus(CODE5.stats, ['vocabTrig', 'ecrTrig', 'choixTrig', 'longTrig', 'angTrig', 'hauteur', 'echelle']), photos: plus(CODE5.photos, ['cordee', 'timeo', 'clemence', 'plume4', 'decret4']) }), 
  /* Version 7 : tout ce qu'apporte le Monde 5 */
  CODE7 = Object.assign({}, CODE6, { v: 7, gear: plus(CODE6.gear, ['rabais', 'tranchoir', 'boulier', 'camembaton', 'vestebazar', 'cuirasse5', 'robecaravane', 'loupe', 'bourse', 'poidslaiton', 'sabliere']), mat: plus(CODE6.mat, ['etiquetteor']), chests: plus(CODE6.chests, ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'b10', 'n1', 'n2', 'n3', 'n4']), quetes: plus(CODE6.quetes, ['carnet5', 'journal', 'ligne', 'parentheses', 'bourse', 'defi5']),
    donjon: plus(CODE6.donjon, ['B1', 'B2', 'B3', 'sylvain', 'C1', 'C2', 'C3', 'C1s1', 'C1s2', 'C1s3', 'C2s1', 'C2s2', 'C2s3', 'C3s1', 'C3s2', 'Cv2', 'Cv3', 'Cv4']), stats: plus(CODE6.stats, ['effectif', 'frequence', 'moyenne', 'mediane', 'etendue', 'vocabStat', 'pourcent', 'evolution', 'coef', 'taux', 'depart', 'journal']), photos: plus(CODE6.photos, ['sylvain', 'gisele', 'norbert', 'plume5', 'decret5']) }), 
  /* Version 8 : les trésors des coffres et les trophées des mini-boss */
  CODE8 = Object.assign({}, CODE7, { v: 8, donjon: plus(CODE7.donjon, ['tresors']), gear: plus(CODE7.gear, ['garde', 'grelot', 'luciole', 'vesteplaine', 'trefle', 'montre', 'sifflet', 'miroirpoche', 'marteauglace', 'cloche', 'flambeau', 'poncho', 'gourde', 'mousqueton', 'griffe', 'filplomb', 'virgule', 'parchemin', 'alphabet', 'conteur', 'kepi', 'rouage', 'guillemets', 'comete', 'telescope', 'croissant', 'cire', 'crampons', 'casque', 'compasor', 'cimeterre', 'balance', 'diagramme', 'burnous', 'badge', 'sonnette', 'broche']) }),
  /* Version 9 : la colline de Pente-Douce refaite */
  CODE9 = Object.assign({}, CODE8, { v: 9, donjon: plus(CODE8.donjon, ['Eplace', 'Erue', 'Emirador', 'Ecreux', 'Ebalcon', 'glisse']), quetes: plus(CODE8.quetes, ['marches']) }),
  /* Version 10 : Mille-Étals refait */
  CODE10 = Object.assign({}, CODE9, { v: 10, donjon: plus(CODE9.donjon, ['Mel1', 'Mel2', 'Mel3', 'Mel4', 'Mel5', 'vol5']), quetes: plus(CODE9.quetes, ['melons']) }), CODES = [CODE1, CODE2, CODE3, CODE4, CODE5, CODE6, CODE7, CODE8, CODE9, CODE10];
function parcours(n, s, L = CODES[CODES.length - 1]) {
  const r = { items: {}, mat: {}, stats: {}, quetes: {}, donjon: {}, prof: {}, gear: [], chests: [], photos: [], team: [] }, bit = v => n(v ? 1 : 0, 1);
  r.q = n(s.q, 40); r.tuto = n(s.tuto || 0, 3); r.gold = n(s.gold, 99999); r.wins = n(s.wins || 0, 9999);
  for (const id of L.team) { const h = s.team.find(q => q.id === id); if (!bit(h)) continue; const o = { id, eq: {} }; o.lvl = n(h && h.lvl, 99); o.xp = n(h && h.xp, 99999); for (const [k] of SLOTS) { const i = n(h && h.eq[k] ? L.gear.indexOf(h.eq[k]) + 1 : 0, L.gear.length); if (i) o.eq[k] = L.gear[i - 1]; } r.team.push(o); }
  for (const k of L.items) { const v = n(s.items[k] || 0, 99); if (v) r.items[k] = v; } for (const k of L.gear) { const v = n(s.gear.filter(g => g === k).length, 15); for (let i = 0; i < v; i++) r.gear.push(k); } for (const k of L.mat) { const v = n(s.mat[k] || 0, 99); if (v) r.mat[k] = v; }
  for (const k of L.chests) if (bit(s.chests.includes(k))) r.chests.push(k); for (const k of L.quetes) for (const c of ['+' + k, k]) if (bit(s.quetes[c])) r.quetes[c] = 1; for (const k of L.donjon) if (bit(s.donjon[k])) r.donjon[k] = 1; r.donjon.vu = n(s.donjon.vu || 0, 4);
  const a = s.prof.ada || { rang: 0, base: 0 }, rang = n(a.rang, 3); if (rang) r.prof.ada = { rang, base: n(a.base, 9999) };
  for (const k of L.stats) { const [ok, tot] = s.stats[k] || [0, 0], t = n(tot, 9999); if (t) r.stats[k] = [n(ok, t), t]; } for (const k of L.photos) if (bit(s.photos.some(p => p.id === k))) r.photos.push(k);
  if (L.v > 1) { r.m2 = n(s.m2 || 0, 40); r.donjon.Fvu = n(s.donjon.Fvu || 0, 9); const t = s.prof.theo || { rang: 0, base: 0 }, k = n(t.rang, 3); if (k) r.prof.theo = { rang: k, base: n(t.base, 9999) }; r.monts = bit(s.monts); } r.diff = L.v > 3 ? n(s.diff === undefined ? 1 : s.diff, 2) : 1;
  if (L.v > 4) { r.m3 = n(s.m3 || 0, 40); r.donjon.Pvu = n(s.donjon.Pvu || 0, 9); const t = s.prof.devora || { rang: 0, base: 0 }, k = n(t.rang, 3); if (k) r.prof.devora = { rang: k, base: n(t.base, 9999) }; r.lettres = bit(s.lettres); }
  if (L.v > 5) { r.m4 = n(s.m4 || 0, 40); r.donjon.Tvu = n(s.donjon.Tvu || 0, 9); const t = s.prof.angele || { rang: 0, base: 0 }, k = n(t.rang, 3); if (k) r.prof.angele = { rang: k, base: n(t.base, 9999) }; r.angles = bit(s.angles); }
  if (L.v > 6) { r.m5 = n(s.m5 || 0, 40); r.donjon.Cvu = n(s.donjon.Cvu || 0, 9); const t = s.prof.sonia || { rang: 0, base: 0 }, k = n(t.rang, 3); if (k) r.prof.sonia = { rang: k, base: n(t.base, 9999) }; r.bazar = bit(s.bazar); } Suite.code(L, n, s, r, bit); codeCarriere(n, s, r, bit); return r;
}
/* Talents et bestiaire : écrits à la fin, un ancien code les lit vides */
function codeCarriere(n, s, r, bit) {
  r.team.forEach(h => { const t = (s.team.find(q => q.id === h.id) || {}).tal; h.tal = NIV_TAL.map((_, i) => n(t && t[i] || 0, 2)); });
  const b = s.betes || {}; if (bit(s.betes)) { r.betes = {}; for (const p of BETES) for (const k of ['_' + p.n, ...p.b.map(q => q[0])]) if (bit(b[k])) r.betes[k] = 1; }
}
const controle = t => { let h = 7; for (const c of t) h = (h * 33 + ALPHABET.indexOf(c) + 1) % 1021; return ALPHABET[h >> 5] + ALPHABET[h & 31]; };
function faitCode(s = G) {
  const V = [[CODES.length, 32]]; s = Object.assign({}, s, { monts: s === G ? (mondeIci() === 2 ? 1 : 0) : s.monts || (s.place === 'monts' ? 1 : 0), lettres: s === G ? (mondeIci() === 3 ? 1 : 0) : s.lettres || (s.place === 'lettres' ? 1 : 0), angles: s === G ? (mondeIci() === 4 ? 1 : 0) : s.angles || (s.place === 'angles' ? 1 : 0), bazar: s === G ? (mondeIci() === 5 ? 1 : 0) : s.bazar || (s.place === 'bazar' ? 1 : 0), ...Suite.lieux(s) }); parcours((v, max) => { v = clamp(Math.round(v || 0), 0, max); if (max === 1) V.push([v, 2]); else { V.push([v ? 1 : 0, 2]); if (v) V.push([v - 1, max]); } return v; }, s);
  let N = BigInt(0), t = ''; for (const [v, b] of V.reverse()) N = N * BigInt(b) + BigInt(v); while (N) { t = ALPHABET[Number(N % BigInt(32))] + t; N /= BigInt(32); } return (t + controle(t)).replace(/(.{4})(?=.)/g, '$1-');
}
/* Renvoie une partie prête pour start(), ou null si le code est faux */
function litCode(txt) {
  const t = txt.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[\s\-–—_.]/g, ''); if (t.length < 6 || t.length > 1600 || [...t].some(c => !ALPHABET.includes(c)) || controle(t.slice(0, -2)) !== t.slice(-2)) return null;
  let N = BigInt(0); for (const c of t.slice(0, -2)) N = N * BigInt(32) + BigInt(ALPHABET.indexOf(c)); const prend = b => { const v = Number(N % BigInt(b)); N /= BigInt(b); return v; }; const ver = prend(32); if (ver < 1 || ver > CODES.length) return null;
  const s = parcours((_, max) => max === 1 ? prend(2) : prend(2) ? prend(max) + 1 : 0, { items: {}, mat: {}, stats: {}, quetes: {}, donjon: {}, prof: {}, gear: [], chests: [], photos: [], team: [] }, CODES[ver - 1]); if (N || s.m2 >= QUEST2.length || s.m3 >= QUEST3.length || s.m4 >= QUEST4.length || s.m5 >= QUEST5.length || Suite.L.some(M => (s['m' + M.n] || 0) > M.fin) || !s.team.length || s.q >= QUEST.length) return null;
  s.team = s.team.map(h => Object.assign(newHero(h.id, Math.max(1, h.lvl)), { xp: h.xp, eq: h.eq, tal: h.tal })); s.team.forEach(h => { h.hp = stat(h, 'hp'); h.mp = stat(h, 'mp'); });
  s.photos = s.photos.map(id => ({ id, titre: titrePhoto(id), src: vignette(titrePhoto(id)) })); s.lus = []; s.ville = 1; s.x = -34; s.z = 7.4; if (s.monts && s.q >= 6 && s.m2) { s.place = 'monts'; [s.x, s.z] = SALLES.auberge.sortie(); } if (s.lettres && s.m3) { s.place = 'lettres'; [s.x, s.z] = SALLES.auberge3.sortie(); } if (s.angles && s.m4) { s.place = 'angles'; [s.x, s.z] = SALLES.auberge4.sortie(); } if (s.bazar && s.m5) { s.place = 'bazar'; [s.x, s.z] = SALLES.auberge5.sortie(); } for (const M of Suite.L) if (s[M.id] && s['m' + M.n]) { s.place = M.id; [s.x, s.z] = M.reprise ? M.reprise(s) : SALLES[M.auberge].sortie(); } return s;
}
const TITRES_PHOTOS = { plume1: 'Plume de la poule royale', decret1: 'Page 1 du décret', plume2: 'Deuxième plume de la poule royale', decret2: 'Page 2 du décret', plume3: 'Troisième plume de la poule royale', decret3: 'Page 3 du décret', dragon: 'Le Dragon des Cols, endormi', plume4: 'Quatrième plume de la poule royale', decret4: 'Page 4 du décret', plume5: 'Cinquième plume de la poule royale', decret5: 'Page 5 du décret' }, titrePhoto = id => TITRES_PHOTOS[id] || SCENES[id] || SCENES2[id] || SCENES3[id] || SCENES4[id] || SCENES5[id];
/* L'image d'une photo ne tient pas dans le code : une carte la remplace */
function vignette(t) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#c98a4a'; x.fillRect(0, 0, 320, 200); x.fillStyle = '#f3dfb8'; x.fillRect(12, 12, 296, 176); x.fillStyle = '#7a4a35'; x.textAlign = 'center'; x.font = '600 20px Fredoka,sans-serif'; const L = ['']; for (const m of t.split(' ')) { if (x.measureText(L[L.length - 1] + ' ' + m).width > 260) L.push(''); L[L.length - 1] += (L[L.length - 1] ? ' ' : '') + m; } L.forEach((l, i) => x.fillText(l, 160, 104 + (i - (L.length - 1) / 2) * 26)); x.font = '500 14px Fredoka,sans-serif'; x.fillText('Photo prise sur un autre appareil', 160, 172); return c.toDataURL('image/jpeg', .8);
}

/* ----- Pages du menu ----- */
async function pageCode(page, retour, w) {
  save(); const code = faitCode(); for (; ;) {
    page('Code de sauvegarde', `<p class="desc">Recopie ce code pour reprendre ta partie sur un autre navigateur ou un autre ordinateur. Il change à chaque progrès : reviens en prendre un nouveau avant de partir.</p><div class="codes">${code.split('-').map(c => `<span>${c}</span>`).join('')}</div><p class="desc">Ce code a <b>${code.split('-').length} groupes</b>. Le dernier est <b>${code.split('-').pop()}</b>${code.split('-').pop().length < 4 ? ' : il est plus court que les autres, c’est normal' : ''}.</p>`);
    if (await choose(el('div', 'list', '', w), [{ html: 'Copier le code' }, { html: 'Retour' }]) !== 0) return; let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch (e) { const a = el('textarea', '', '', w); a.value = code; a.select(); try { ok = document.execCommand('copy'); } catch (_) { } a.remove(); }
    toast(ok ? 'Code copié. Colle-le dans un message ou un document.' : 'La copie est bloquée ici. Recopie le code à la main.', 3.4);
  }
}
/* Demande un code ; renvoie la partie à lancer, ou null */
async function demandeCode(page, w) {
  let faux = '', txt = ''; for (; ;) {
    page('Reprendre avec un code', `<p class="desc">Écris ou colle ton code. Les tirets et les majuscules n’ont pas d’importance.</p><textarea class="champcode" rows="3" maxlength="2000" aria-label="Code de sauvegarde" autocomplete="off" autocapitalize="characters" spellcheck="false"></textarea><p class="manque" role="alert">${faux}</p>`);
    const a = w.querySelector('textarea'), l = el('div', 'list', '', w); a.value = txt; const p = choose(l, [{ html: 'Valider' }, { html: 'Retour' }]); a.addEventListener('keydown', e => { if (e.key === 'Escape') return; e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); l.firstChild.click(); } }); if (!matchMedia('(pointer: coarse)').matches) a.focus();
    if (await p !== 0) return null; txt = a.value; const s = litCode(txt); if (!s) { faux = 'Ce code ne marche pas. Vérifie chaque groupe, il manque peut-être un caractère.'; Son.joue('non'); continue; }
    page('C’est bien ta partie ?', `<div class="qs"><article class="p"><h3>${mission(s.q, s.m2 || 0, s.m3 || 0, s.m4 || 0, s.m5 || 0, s)[0]}</h3><p>${s.team.map(h => `${heroName(h.id)} niveau ${h.lvl}`).join(', ')}</p><p>${s.gold} écus, ${s.wins} combats gagnés</p></article></div>${load() ? '<p class="desc">Elle remplacera la partie gardée dans ce navigateur.</p>' : ''}`);
    if (await choose(el('div', 'list', '', w), [{ html: 'Reprendre cette partie' }, { html: 'Annuler' }]) === 0) return s;
  }
}
function lanceCode(s) { start(s); G.lus = messages().map(m => m.id); majTel(); save(); toast('Partie retrouvée. Toute l’équipe est en forme.', 3.4); }
/* Options. jeu : vrai pendant une partie. Renvoie 'fin' quand une autre partie vient d'être lancée. */
async function pageOptions(page, retour, w, jeu) {
  let l = 0; for (; ;) {
    page('Options'); const reglage = (t, v) => ({ html: `<span>${t}</span><em>${v}</em>` }), L = [
      ...(jeu ? [['difficulte', reglage('Difficulté', diff().n)]] : []),
      ['musique', reglage('Musique', VOLUMES[OPT.musique][0])], ['sons', reglage('Bruitages', ['Coupés', 'Faibles', 'Normaux', 'Forts'][OPT.sons])], ['texte', reglage('Vitesse du texte', VITESSES[OPT.texte][0])], ['secousses', reglage('Secousses de l’écran', OPT.secousses ? 'Oui' : 'Non')], ['reflets', reglage('Reflets dans le décor', OPT.reflets ? 'Oui' : 'Non')],
      ...(jeu ? [['code', { html: '<span>Code de sauvegarde</span>' }], ['reprise', { html: '<span>Reprendre avec un code</span>' }], ['combat', { html: '<span>Comment se battre</span>' }]] : []), ['touches', { html: '<span>Commandes</span>' }], ['', { html: '<span>Retour</span>' }]];
    const c = await choose(el('div', 'list options', '', w), L.map(o => o[1]), { start: l }), k = c < 0 ? '' : L[c][0]; if (!k) return; l = c;
    if (k === 'musique' || k === 'sons') OPT[k] = (OPT[k] + 1) % 4; if (k === 'texte') OPT.texte = (OPT.texte + 1) % 3; if (k === 'secousses') OPT.secousses = OPT.secousses ? 0 : 1; if (k === 'reflets') OPT.reflets = OPT.reflets ? 0 : 1; appliqueOptions(); if (k === 'sons') Son.joue('ok');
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
