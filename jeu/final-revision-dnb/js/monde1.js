'use strict';
/* ---------- Monde 1 : les fonctions (3e, chapitre 1) ----------
   Chaque générateur reçoit un niveau (1 à 3) et renvoie une question :
   { fam, q, fig?, type: 'num' (réponse tapée) | 'qcm', ans: [nombres], opts?, juste?, indice, sol(), conf: [[valeur, message]] }
   Pour un nouveau monde : un fichier comme celui-ci, puis une ligne dans mondes.js. */
const fr = n => String(Math.round(n * 1000) / 1000).replace('.', ',').replace('-', '−');
const par = n => n < 0 ? `(${fr(n)})` : fr(n);
const X = '<i>x</i>', IM = '<b class="im">image</b>', AN = '<b class="an">antécédent</b>', ANS = '<b class="an">antécédents</b>';
const fDe = (f, x) => `<i>${f}</i>(${typeof x === 'number' ? fr(x) : x})`;
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const nz = (a, b) => { let v; do v = ri(a, b); while (!v); return v; };
const melange = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const nomF = () => pick(['f', 'g', 'h']);
const liste = a => a.map(fr).join(' et ');
/* Expression ax² + bx + c */
function expr(a, b, c) {
  let s = ''; const add = (k, m) => { if (!k) return; const v = Math.abs(k), t = (v === 1 && m ? '' : fr(v)) + m; s += s ? (k < 0 ? ' − ' : ' + ') + t : (k < 0 ? '−' : '') + t; };
  add(a, X + '<sup>2</sup>'); add(b, X); add(c, ''); return s || '0';
}
/* Le même calcul, avec x remplacé par sa valeur : les étapes sont écrites en entier */
function etapes(a, b, c, x) {
  const T = [], U = [];
  if (a) { T.push([a, `${Math.abs(a) === 1 ? '' : fr(Math.abs(a)) + ' × '}${par(x)}<sup>2</sup>`]); U.push(a * x * x); }
  if (b) { T.push([b, `${Math.abs(b) === 1 ? '' : fr(Math.abs(b)) + ' × '}${Math.abs(b) === 1 && b > 0 && !T.length ? fr(x) : par(x)}`]); U.push(b * x); }
  if (c) { T.push([c, fr(Math.abs(c))]); U.push(c); }
  const l1 = T.map(([k, t], i) => (i ? (k < 0 ? ' − ' : ' + ') : k < 0 ? '−' : '') + t).join(''), l2 = U.map((v, i) => i ? (v < 0 ? ' − ' : ' + ') + fr(Math.abs(v)) : fr(v)).join('');
  return U.length > 1 ? `${l1} = ${l2}` : l1;
}
const frac = (a, b) => `<span class="frac"><span>${fr(a)}</span><span>${fr(b)}</span></span>`;

/* ----- Calculer une image ----- */
function qImage(n) {
  const f = nomF(); let a = 0, b = 0, c = 0, x;
  if (n === 1) { b = ri(2, 6); c = nz(-9, 9); x = ri(2, 6); }
  else if (n === 2 && Math.random() < .5) { b = nz(-5, 5); c = nz(-9, 9); x = nz(-5, 5); if (b === 1) b = 2; }
  else if (n === 2) { a = 1; c = nz(-6, 9); x = nz(-5, 6); }
  else if (Math.random() < .5) { a = ri(2, 3); c = nz(-9, 9); x = -ri(1, 4); }
  else { a = 1; b = nz(-4, 4); c = nz(-6, 6); x = nz(-4, 4); }
  if (dur() && Math.random() < .7) { if (a) x = Math.sign(x) * (ri(0, 4) + .5); else { b = Math.sign(b) * deci(1, 5); if (Math.random() < .5) x += .5; } c = Math.sign(c) * deci(0, 9); }
  const v = r3(a * x * x + b * x + c), conf = [];
  if (!a && (x - c) % b === 0) conf.push([(x - c) / b, `Tu as cherché un ${AN} de ${fr(x)}. Ici on veut son ${IM} : on remplace ${X} par ${fr(x)}.`]);
  if (a && x < 0) conf.push([-a * x * x + b * x + c, `Attention : ${par(x)}<sup>2</sup> = ${par(x)} × ${par(x)} = ${fr(x * x)}. Le carré d’un nombre est toujours positif.`]);
  if (a) conf.push([2 * a * x + b * x + c, `Le carré, ce n’est pas « fois 2 » : ${par(x)}<sup>2</sup> = ${par(x)} × ${par(x)}.`]);
  if (!a) conf.push([b + x + c, `${fr(b)}${X} veut dire ${fr(b)} <b>×</b> ${X}, et non ${fr(b)} + ${X}.`], [-b * x + c, 'Vérifie le signe du produit.'], [b * (x + c), `Priorité à la multiplication : on calcule d’abord ${fr(b)} × ${par(x)}.`]);
  return { fam: 'imgCalc', f, abc: [a, b, c], x, q: `On donne <span class="mth">${fDe(f, X)} = ${expr(a, b, c)}</span>.<br>Calcule l’${IM} de <b>${fr(x)}</b> par <i>${f}</i>.`, reste: `${fDe(f, x)} =`, type: 'num', ans: [v], conf, dis: [-v, v + b, v - 2 * c, v + 1],
    indice: `L’${IM} de ${fr(x)}, c’est ${fDe(f, x)}. On remplace ${X} par ${par(x)} dans la formule.`, sol: () => `${fDe(f, x)} = ${etapes(a, b, c, x)} = <b class="im">${fr(v)}</b>.<br>L’${IM} de ${fr(x)} par <i>${f}</i> est ${fr(v)}.` };
}
/* ----- Calculer un antécédent ----- */
function qAntecedent(n) {
  const f = nomF();
  let b, c, x; if (n === 1) { b = ri(2, 5); c = nz(-9, 9); x = ri(1, 7); } else if (n === 2) { b = ri(2, 6); c = nz(-9, 9); x = nz(-6, 8); } else { b = nz(-6, 6); if (Math.abs(b) === 1) b *= 2; c = nz(-9, 9); x = nz(-8, 8); if (b % 2 === 0 && Math.random() < .35) x += .5; }
  if (dur() && Math.random() < .7) { b = Math.sign(b) * pick([.5, 1.5, 2.5, .2, .4, 1.2, 3.5]); c = Math.sign(c) * deci(0, 9); }
  const k = r3(b * x + c), conf = [[b * k + c, `Tu as calculé l’${IM} de ${fr(k)}. Ici on cherche un ${AN} : le nombre ${X} tel que ${fDe(f, X)} = ${fr(k)}.`], [(k + c) / b, `Pour enlever ${c < 0 ? '− ' : '+ '}${fr(Math.abs(c))}, on ${c < 0 ? 'ajoute' : 'soustrait'} ${fr(Math.abs(c))} des deux côtés.`], [k - c, `Presque ! Il reste à diviser par ${fr(b)}.`], [k - c - b, `${fr(b)}${X} veut dire ${fr(b)} <b>×</b> ${X} : on divise par ${fr(b)}, on ne soustrait pas.`], [-x, 'Vérifie les signes.']];
  return { fam: 'antCalc', f, abc: [0, b, c], k, q: `On donne <span class="mth">${fDe(f, X)} = ${expr(0, b, c)}</span>.<br>Calcule l’${AN} de <b>${fr(k)}</b> par <i>${f}</i>.`, reste: `${X} =`, type: 'num', ans: [x], conf, dis: [x + 1, x - 1, x + 2],
    indice: `On cherche ${X} tel que ${fDe(f, X)} = ${fr(k)}. Il faut résoudre l’équation ${expr(0, b, c)} = ${fr(k)}.`, sol: () => `On résout : ${expr(0, b, c)} = ${fr(k)}<br>${expr(0, b, 0)} = ${fr(k)} ${c < 0 ? '+' : '−'} ${fr(Math.abs(c))} = ${fr(k - c)}<br>${X} = ${frac(k - c, b)} = <b class="an">${fr(x)}</b>.<br>L’${AN} de ${fr(k)} est ${fr(x)}.` };
}
/* ----- Tableau de valeurs ----- */
function tableau(nb, rep) { const y = () => dur() ? ri(-10, 14) / 2 : ri(-6, 9), xs = melange(dur() ? [-4, -2.5, -2, -1.5, -1, -.5, 0, .5, 1, 1.5, 2, 3.5, 4] : [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]).slice(0, nb).sort((a, b) => a - b); let ys = xs.map(y); const n = {}; if (rep) { const [i, j] = melange(xs.map((_, i) => i)); ys[j] = ys[i]; } else { do ys = xs.map(y); while (new Set(ys).size < nb); } return { xs, ys }; }
const htmlTab = (f, t, hx, hy) => `<table class="tv"><tr><th>${X}</th>${t.xs.map(v => `<td class="${hx && hx.includes(v) ? 'han' : ''}">${fr(v)}</td>`).join('')}</tr><tr><th>${fDe(f, X)}</th>${t.ys.map((v, i) => `<td class="${hy && hy.includes(t.xs[i]) ? 'him' : ''}">${fr(v)}</td>`).join('')}</tr></table>`;
function qTabImage(n) {
  const f = nomF(); let t, i; do { t = tableau(n > 1 ? 6 : 5, n > 1); i = t.xs.findIndex(x => t.ys.includes(x)); } while (i < 0 || t.ys[i] === t.xs[i]); const x = t.xs[i], v = t.ys[i], inv = t.xs[t.ys.indexOf(x)];
  return { fam: 'tabImg', f, t, x, q: `Voici un tableau de valeurs de <i>${f}</i>.<br>Quelle est l’${IM} de <b>${fr(x)}</b> par <i>${f}</i> ?`, fig: htmlTab(f, t), type: 'num', reste: `${fDe(f, x)} =`, ans: [v], conf: [[inv, `${fr(inv)} est un ${AN} de ${fr(x)}. Pour l’${IM}, on part de la 1<sup>re</sup> ligne et on descend.`]], dis: t.ys.filter(y => y !== v && y !== inv),
    indice: `Cherche ${fr(x)} dans la <b>1<sup>re</sup> ligne</b> (les ${X}), puis lis le nombre juste en dessous.`, figSol: htmlTab(f, t, [x], [x]), sol: () => `Je repère ${fr(x)} dans la ligne des ${X} et je lis dessous : ${fDe(f, x)} = <b class="im">${fr(v)}</b>.` };
}
function qTabAnt(n) {
  const f = nomF(), multi = n > 1 && Math.random() < .65; let t, k; const cnt = v => t.ys.filter(y => y === v).length; do { t = tableau(n > 1 ? 6 : 5, multi); k = t.ys.find(y => cnt(y) === (multi ? 2 : 1) && t.xs.includes(y) && t.ys[t.xs.indexOf(y)] !== y); } while (k === undefined);
  const ans = t.xs.filter((_, i) => t.ys[i] === k), im = t.ys[t.xs.indexOf(k)];
  return { fam: 'tabAnt', f, t, k, q: `Voici un tableau de valeurs de <i>${f}</i>.<br>${n > 1 ? `Donne <b>tous</b> les ${ANS} de <b>${fr(k)}</b> qui se lisent dans ce tableau.` : `Donne un ${AN} de <b>${fr(k)}</b> par <i>${f}</i>.`}`, fig: htmlTab(f, t), type: 'num', multi: n > 1, reste: `${X} =`, ans, conf: [[im, `${fr(im)} est l’${IM} de ${fr(k)}. Pour un ${AN}, on part de la 2<sup>e</sup> ligne et on remonte.`]], dis: t.xs.filter(x => !ans.includes(x) && x !== im),
    indice: `Cherche ${fr(k)} dans la <b>2<sup>e</sup> ligne</b> (les ${fDe(f, X)}), puis lis le nombre juste au-dessus.${n > 1 ? ' Il peut y en avoir plusieurs !' : ''}`, figSol: htmlTab(f, t, ans, ans), sol: () => `Je repère ${fr(k)} dans la ligne des ${fDe(f, X)} et je lis au-dessus : <b class="an">${liste(ans)}</b>.` };
}
/* ----- Lecture graphique -----
   La courbe passe par des points à coordonnées entières et reste monotone entre deux points :
   on est donc certain de connaître toutes les intersections avec une droite horizontale. */
function courbe() {
  const p = [[-ri(4, 5), ri(-3, 4)]]; while (p[p.length - 1][0] < 4) { const [x, y] = p[p.length - 1]; let d; do d = nz(-4, 4); while (y + d < -4 || y + d > 5); p.push([Math.min(x + ri(1, 2), 5), y + d]); }
  return { p, f: courbeDe(p) };
}
/* Antécédents de k si tous tombent sur des entiers, sinon null */
function antecedents(c, k) { for (let i = 0; i < c.p.length - 1; i++) if ((c.p[i][1] - k) * (c.p[i + 1][1] - k) < 0) return null; return c.p.filter(q => q[1] === k).map(q => q[0]); }
const REP = { u: 34, x0: -5.7, x1: 5.9, y0: -4.7, y1: 5.7 };
function svgCourbe(nom, c, aide) {
  const { u, x0, x1, y0, y1 } = REP, W = (x1 - x0) * u, H = (y1 - y0) * u, px = x => (x - x0) * u, py = y => (y1 - y) * u; let s = '';
  for (let i = -5; i <= 5; i++) s += `<path class="gr" d="M${px(i)} 0V${H}"/>`; for (let i = -4; i <= 5; i++) s += `<path class="gr" d="M0 ${py(i)}H${W}"/>`;
  s += `<path class="ax" d="M0 ${py(0)}H${W - 3}M${px(0)} ${H}V3"/><path class="fl" d="M${W} ${py(0)}l-10 -5v10zM${px(0)} 0l-5 10h10z"/>`;
  const a = c.p[0][0], b = c.p[c.p.length - 1][0]; let d = ''; for (let i = 0; i <= 160; i++) { const x = a + (b - a) * i / 160; d += (i ? 'L' : 'M') + px(x).toFixed(1) + ' ' + py(c.f(x)).toFixed(1); } s += `<path class="cb" d="${d}"/>`;
  for (let i = -5; i <= 5; i++) if (i) s += `<path class="ax" d="M${px(i)} ${py(0) - 3}v6"/><text x="${px(i) - (i < 0 ? 3 : 0)}" y="${py(0) + 17}" text-anchor="middle">${fr(i)}</text>`;
  for (let i = -4; i <= 5; i++) if (i) s += `<path class="ax" d="M${px(0) - 3} ${py(i)}h6"/><text x="${px(0) - 7}" y="${py(i) + 5}" text-anchor="end">${fr(i)}</text>`;
  s += `<text x="${px(0) - 7}" y="${py(0) + 17}" text-anchor="end">0</text>`;
  const e = c.p[c.p.length - 1], hy = clamp(py(e[1]) + (e[1] > 3 ? 22 : -10), 16, H - 6); s += `<text class="nomc" x="${Math.min(px(e[0]) + 2, W - 20)}" y="${hy}">C<tspan dy="4" font-size="11">${nom}</tspan></text>`;
  if (aide) for (const [x, y] of aide.pts) { const im = aide.sens === 'im'; s += `<path class="${im ? 'tim' : 'tan'}" d="${im ? `M${px(x)} ${py(0)}V${py(y)}H${px(0)}` : `M${px(0)} ${py(y)}H${px(x)}V${py(0)}`}"/><circle class="${im ? 'tim' : 'tan'} pt" cx="${px(x)}" cy="${py(y)}" r="5"/>`; }
  return `<svg class="rep" viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe de la fonction ${nom} dans un repère">${s}<g class="viseur"></g></svg>`;
}
function qGraImage(n) {
  const f = nomF(); let c, x, y; do { c = courbe(); [x, y] = pick(c.p.slice(1, -1)); } while (x === y || !x || (n === 1 && x < 0 && Math.random() < .6)); const anti = antecedents(c, x) || [];
  return { fam: 'graImg', f, c, x, q: `Lis sur le graphique l’${IM} de <b>${fr(x)}</b> par <i>${f}</i>.`, fig: svgCourbe(f, c), type: 'num', reste: `${fDe(f, x)} =`, ans: [y], conf: [...anti.filter(v => v !== y).map(v => [v, `${fr(v)} est un ${AN} de ${fr(x)}. Pour l’${IM}, on part de l’axe des <b>abscisses</b> (horizontal).`]), [-y, 'Vérifie le signe : es-tu au-dessus ou en dessous de l’axe des abscisses ?']], dis: [y + 1, y - 1, y + 2, y - 2],
    indice: `Pars de ${fr(x)} sur l’axe des <b>abscisses</b> (horizontal), rejoins la courbe, puis lis la hauteur sur l’axe des ordonnées.`, figSol: svgCourbe(f, c, { sens: 'im', pts: [[x, y]] }), sol: () => `Je pars de ${fr(x)} sur l’axe des abscisses, je rejoins la courbe et je lis sur l’axe des ordonnées : ${fDe(f, x)} = <b class="im">${fr(y)}</b>.` };
}
function qGraAnt(n) {
  const f = nomF(), veut = n === 1 ? 1 : pick(n === 2 ? [1, 2, 2] : [2, 2, 3]); let c, k, ans, es = 0; do { c = courbe(); k = pick(c.p)[1]; ans = antecedents(c, k); } while (!ans || !k || (es++ < 400 ? ans.length !== veut : !ans.length)); const hit = c.p.find(q => q[0] === k), im = hit && !ans.includes(hit[1]) ? hit[1] : null;
  return { fam: 'graAnt', f, c, k, q: `Lis sur le graphique ${n === 1 ? `l’${AN}` : `<b>tous</b> les ${ANS}`} de <b>${fr(k)}</b> par <i>${f}</i>.`, fig: svgCourbe(f, c), type: 'num', multi: n > 1, reste: `${X} =`, ans, conf: im === null ? [] : [[im, `${fr(im)} est l’${IM} de ${fr(k)}. Pour un ${AN}, on part de l’axe des <b>ordonnées</b> (vertical).`]], dis: [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].filter(v => !ans.includes(v)),
    indice: `Pars de ${fr(k)} sur l’axe des <b>ordonnées</b> (vertical), va jusqu’à la courbe, puis lis sur l’axe des abscisses.${n > 1 ? ' Cherche à gauche <b>et</b> à droite !' : ''}`, figSol: svgCourbe(f, c, { sens: 'an', pts: ans.map(x => [x, k]) }), sol: () => `Je pars de ${fr(k)} sur l’axe des ordonnées, je rejoins la courbe et je lis sur l’axe des abscisses : <b class="an">${liste(ans)}</b>.` };
}
/* ----- Vocabulaire ----- */
function qVocab() {
  const f = nomF(), a = nz(-6, 9); let b; do b = nz(-6, 9); while (b === a || b === -a); const t = ri(0, 2), rep = `Dans ${fDe(f, a)} = ${fr(b)} : ${fr(b)} est l’${IM} de ${fr(a)}, et ${fr(a)} est un ${AN} de ${fr(b)}.`; let q, o;
  if (t === 0) { q = `On sait que <span class="mth">${fDe(f, a)} = ${fr(b)}</span>. Quelle phrase est vraie ?`; o = [`${fr(b)} est l’image de ${fr(a)}`, `${fr(a)} est l’image de ${fr(b)}`, `${fr(b)} est un antécédent de ${fr(a)}`, `<i>${f}</i> est égale à ${fr(b)}`]; }
  else if (t === 1) { q = `« Un ${AN} de <b>${fr(b)}</b> par <i>${f}</i> est <b>${fr(a)}</b>. » Comment l’écrit-on ?`; o = [`${fDe(f, a)} = ${fr(b)}`, `${fDe(f, b)} = ${fr(a)}`, `<i>${f}</i> = ${fr(a)} × ${fr(b)}`, `${fDe(f, X)} = ${fr(a)}`]; }
  else { q = `Le point A(${fr(a)} ; ${fr(b)}) est sur la courbe de <i>${f}</i>. Alors :`; o = [`${fDe(f, a)} = ${fr(b)}`, `${fDe(f, b)} = ${fr(a)}`, `${fDe(f, 0)} = ${fr(b)}`, `${fDe(f, a)} = ${fr(a)}`]; }
  return { fam: 'vocab', q, type: 'qcm', opts: melange(o.map((h, i) => ({ h, ok: !i }))), conf: [], indice: `${fDe(f, 'départ')} = arrivée. Le nombre entre parenthèses est l’${AN}, le résultat est l’${IM}.`, sol: () => t === 2 ? `Un point de la courbe a pour coordonnées (${X} ; ${fDe(f, X)}). Donc ${fDe(f, a)} = <b class="im">${fr(b)}</b>.` : rep };
}
/* Transforme une question à réponse tapée en choix multiple (niveau 1) */
function enQCM(q) {
  if (q.type === 'expr') return exprQCM(q);
  if (q.choix) return Object.assign(q, { type: 'qcm', opts: qcm7(q.choix) });
  if (q.type !== 'num' || q.ans.length > 1) return q; const v = q.ans[0], s = new Set([r3(v)]), o = [{ h: fr(v), ok: true }]; const put = x => { x = Math.round(x * 1000) / 1000; if (o.length < 4 && isFinite(x) && Math.abs(x - v - Math.round(x - v)) < 1e-6 && !s.has(x)) { s.add(x); o.push({ h: fr(x), v: x, ok: false }); } };
  q.conf.forEach(([x]) => put(x)); melange(q.dis || []).forEach(x => put(x)); for (let d = 1; o.length < 4; d++) { put(v + d); put(v - d); } return Object.assign(q, { type: 'qcm', opts: melange(o) });
}
const PTS = [[-4, 1], [-2, -2], [0, 1], [1, 3], [3, 1], [5, 4]], FIG_IM = { p: PTS, f: courbeDe(PTS) };
// Interpolation cubique monotone : pas d'oscillation entre deux points
function courbeDe(p) { const n = p.length, s = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0])), m = p.map((_, i) => i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : 2 * s[i - 1] * s[i] / (s[i - 1] + s[i])); return x => { let i = 0; while (i < n - 2 && x > p[i + 1][0]) i++; const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * p[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * p[i + 1][1] + (b - a) * h * m[i + 1]; }; }

const MONDE1 = {
  familles: { vocab: 'Vocabulaire', imgCalc: 'Calculer une image', antCalc: 'Calculer un antécédent', tabImg: 'Image dans un tableau', tabAnt: 'Antécédents dans un tableau', graImg: 'Lire une image sur un graphique', graAnt: 'Lire des antécédents sur un graphique', prop: 'Proportionnalité' },
  gen: { vocab: qVocab, imgCalc: qImage, antCalc: qAntecedent, tabImg: qTabImage, tabAnt: qTabAnt, graImg: qGraImage, graAnt: qGraAnt },
  poids: { 1: { vocab: 1.2, imgCalc: 2, tabImg: 1.6, tabAnt: 1.4, graImg: 2, graAnt: 1 }, 2: { vocab: .5, imgCalc: 1.6, antCalc: 2.4, tabAnt: 1.4, graImg: 1.2, graAnt: 2 }, 3: { imgCalc: 2, antCalc: 2.8, tabAnt: 1, graImg: .8, graAnt: 2.4 } },
  qcm: { 1: .6, 2: .15, 3: 0 },
  lecons: [
    ['Calculer une image', `<p>${fDe('f', X)} est l’${IM} de ${X}. Pour la calculer, on <b>remplace ${X}</b> par le nombre.</p><p class="ex">${fDe('f', X)} = 5${X} + 2<br>${fDe('f', 3)} = 5 × 3 + 2 = <b class="im">17</b><br>L’${IM} de 3 est 17.</p><p>Un nombre a <b>une seule</b> image. Avec un nombre négatif, on met des parenthèses : (−3)<sup>2</sup> = 9.</p>`],
    ['Calculer un antécédent', `<p>Chercher un ${AN} de 27, c’est trouver ${X} tel que ${fDe('f', X)} = 27. On <b>résout une équation</b>.</p><p class="ex">${fDe('f', X)} = 5${X} + 2<br>5${X} + 2 = 27<br>5${X} = 25<br>${X} = ${frac(25, 5)} = <b class="an">5</b></p><p>Un nombre peut avoir plusieurs ${ANS}… ou aucun !</p>`],
    ['Lire un graphique', () => `<p>L’${IM} : je pars de l’axe des <b>abscisses</b>. Un ${AN} : je pars de l’axe des <b>ordonnées</b>.</p><div class="duo"><figure>${svgCourbe('f', FIG_IM, { sens: 'im', pts: [[1, 3]] })}<figcaption>L’${IM} de 1 est 3.</figcaption></figure><figure>${svgCourbe('f', FIG_IM, { sens: 'an', pts: [[-4, 1], [0, 1], [3, 1]] })}<figcaption>Les ${ANS} de 1 sont −4, 0 et 3.</figcaption></figure></div>`],
    ['Lire un tableau de valeurs', `<p>1<sup>re</sup> ligne : les nombres de départ ${X}. 2<sup>e</sup> ligne : leurs images ${fDe('f', X)}.</p>${htmlTab('f', { xs: [-2, 0, 2, 3], ys: [4, 0, 4, 9] }, [-2, 2], [3])}<p>L’${IM} de 3 est <b class="im">9</b> : je pars du haut, je descends.</p><p>Les ${ANS} de 4 sont <b class="an">−2 et 2</b> : je pars du bas, je remonte.</p>`],
    ['La proportionnalité', `<p>Deux quantités sont <b>proportionnelles</b> quand on passe de l’une à l’autre en multipliant toujours par le <b>même nombre</b>.</p><table class="tv"><tr><th>Personnes</th><td>6</td><td>1</td><td>9</td></tr><tr><th>Farine (g)</th><td>300</td><td>50</td><td>?</td></tr></table><p class="ex">Pour 1 personne : 300 ÷ 6 = 50 g<br>Pour 9 personnes : 50 × 9 = <b class="im">450</b> g</p><p>En une seule ligne, c’est le <b>produit en croix</b> :</p><p class="ex">${frac('300 × 9', 6)} = <b class="im">450</b></p><p>Attention : on <b>multiplie</b>, on n’ajoute pas. 3 personnes de plus, ce n’est pas 3 g de plus.</p>`]
  ]
};
