'use strict';
/* ---------- Les barrières de maths : questions, correction, calculatrice ---------- */
const Maths = {
  niveau: 1, last: '',
  force: 0, // les ombres de l'Abîme posent les questions d'un autre monde
  get monde() { return LES_MATHS()[(this.force || mondeIci()) - 1]; },
  note(fam, ok) { G.stats = G.stats || {}; const s = G.stats[fam] || (G.stats[fam] = [0, 0]); s[1]++; if (ok) s[0]++; },
  /* « -2 ; 3 », « 4,5 », « 7/2 » → nombres, ou null si illisible */
  lire(t) { const p = t.replace(/−/g, '-').replace(/,/g, '.').replace(/\s/g, '').split(';').filter(s => s); if (!p.length) return null; const v = p.map(s => /^-?\d+(\.\d+)?$/.test(s) ? +s : /^-?\d+\/-?\d+$/.test(s) ? s.split('/').reduce((a, b) => a / b) : NaN); return v.some(x => !isFinite(x)) ? null : [...new Set(v)]; },
  verifie(q, t) {
    if (q.type === 'expr') return Expr.verifie(q, t);
    const v = this.lire(t); if (!v) return { r: 'syntaxe', msg: q.multi ? 'Écris des nombres, séparés par « ; ».' : 'Écris un nombre.' }; const eq = (a, b) => Math.abs(a - b) < 1e-6, bon = v.filter(x => q.ans.some(a => eq(a, x)));
    if (bon.length === q.ans.length && v.length === bon.length) return { r: 'ok' }; if (q.exact && v.length === 1) { const e = Math.abs(v[0] - q.exact), pas = q.unite ? 1 : .1, t = String(v[0]).split('.')[1]; if (e < pas * .5 && (t || '').length > (q.unite ? 0 : 1)) return { r: 'syntaxe', msg: `Ton calcul est bon. Arrondis maintenant ${q.unite === 'entier' ? 'à l’unité' : q.unite ? 'au degré' : 'au dixième'}.` }; if (e < pas) return { r: 'faux', msg: `Presque : la calculatrice donne ${fr(Math.round(q.exact * 1000) / 1000)}… Regarde le chiffre suivant pour arrondir.` }; } const c = q.conf.find(([x]) => v.some(y => eq(x, y)) && !q.ans.some(a => eq(a, x)));
    if (bon.length && v.length === bon.length) return { r: 'manque', msg: 'C’est juste, mais il en manque ! Cherche encore.' }; return { r: 'faux', msg: c ? c[1] : bon.length ? 'Il y a un nombre en trop.' : '' };
  },
  /* Calculatrice : + − × ÷ parenthèses, carré, racine, cos, sin, tan et leurs inverses, en degrés. Sans eval. */
  calcule(s) {
    s = s.replace(/−/g, '-').replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/\s/g, ''); let i = 0;
    const som = () => { let v = pro(); while (s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? v + pro() : v - pro(); return v; }, pro = () => { let v = sig(); for (; ;) { if (s[i] === '*') { i++; v *= sig(); } else if (s[i] === '/') { i++; v /= sig(); } else if (s[i] === '(' || s[i] === '√' || /[cst]/.test(s[i])) v *= sig(); else return v; } }, sig = () => { if (s[i] === '-') { i++; return -sig(); } return car(); }, car = () => { let v = ato(); while (s[i] === '²') { i++; v *= v; } return v; };
    const ato = () => { const g = /^(cos|sin|tan)(⁻¹)?/.exec(s.slice(i)); if (g) { i += g[0].length; const v = ato(); return g[2] ? Math['a' + g[1]](v) * 180 / Math.PI : Math[g[1]](v * Math.PI / 180); } if (s[i] === '√') { i++; return Math.sqrt(ato()); } if (s[i] === '(') { i++; const v = som(); if (s[i] === ')') i++; else if (i < s.length) throw 0; return v; } const m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; return +m[0]; };
    try { const v = som(); if (i < s.length || !isFinite(v)) return null; return +v.toPrecision(10); } catch (e) { return null; }
  }
};

/* Le curseur d'une ligne de calcul : il est écrit entre deux morceaux de texte, et un clic (ou le doigt) le place */
function ecritCurseur(o, t, p) {
  o.innerHTML = '<span></span><i class="trait"></i><span></span>'; const [a, c, b] = o.children; a.textContent = t.slice(0, p); b.textContent = t.slice(p);
  const x = c.offsetLeft; if (x < o.scrollLeft + 12) o.scrollLeft = Math.max(0, x - 24); else if (x > o.scrollLeft + o.clientWidth - 12) o.scrollLeft = x - o.clientWidth + 24;
}
function suitCurseur(zone, o, place) {
  const ou = e => { let n = 0; for (const s of [o.children[0], o.children[2]]) { const t = s && s.firstChild; if (!t) continue; for (let i = 0; i < t.length; i++) { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); const q = r.getBoundingClientRect(); if (e.clientX > q.left + q.width / 2) n++; } } place(n); };
  zone.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); try { zone.setPointerCapture(e.pointerId); } catch (_) { } ou(e); }); zone.addEventListener('pointermove', e => { if (e.buttons & 1) ou(e); });
}
/* Affiche une question. Renvoie 'ok', 'faux' ou 'fuite'. */
Maths.pose = function (q, { fait = 0, total = 3, fuite = false, titre = 'Barrière' } = {}) {
  return new Promise(res => {
    const w = $('maths'); let cible = 'rep', ex = q.type === 'expr', lt = q.lettre || 'x', val = '', calc = '', pos = 0, posC = 0, fini = false, essaye = 0, chance = facile() || Aide.soutien(q.fam); w.className = 'win on' + (q.fig ? ' avecfig' : '');
    w.innerHTML = `<header><b>${titre}</b><span class="pips" aria-label="${fait} sur ${total}">${Array.from({ length: total }, (_, i) => `<i class="${i < fait ? 'k' : ''}"></i>`).join('')}</span><small>${[this.monde, ...LES_MATHS()].map(M => M.familles[q.fam]).find(Boolean)}</small>${Aide.badge()}${fuite ? '<button type="button" id="mfuite">Fuir</button>' : ''}</header><div class="feuille"><div class="fig">${q.fig || ''}</div><div class="cote"><p class="enonce">${q.q}</p><div id="mrep"></div><p id="mret" aria-live="polite"></p><div id="mact"></div></div></div>`;
    const rep = $('mrep'), ret = $('mret'), act = $('mact'), svg = w.querySelector('.rep'); if (svg) this.viseur(svg);
    if (!fait) Brouillon.neuf(); const fin = v => { Brouillon.ferme(); UI.pop(H); w.className = 'win'; w.innerHTML = ''; res(v); };
    /* Mode facile : une première erreur donne l'indice et un deuxième essai */
    const encore = msg => { chance = false; Son.joue('non'); ret.className = 'info'; ret.innerHTML = `<b>Pas encore.</b> ${msg || q.indice}${msg ? '<br>' + q.indice : ''}<br>Essaie une deuxième fois.`; pos = val.length; peint(); };
    const corrige = async (ok, msg) => {
      if (fini) return; fini = true; this.note(q.fam, ok); const suite = Aide.note(q.fam, ok); Son.joue(ok ? 'juste' : 'faux'); if ($('cbox')) { $('cbox').remove(); w.classList.remove('calc'); } if (innerWidth <= 700) Brouillon.ferme(); Brouillon.lache(); rep.classList.add('clos'); act.innerHTML = '';
      if (ok) { ret.className = 'oui'; ret.innerHTML = pick(['Exact !', 'Bien vu !', 'C’est ça !', 'Impeccable !']) + (msg ? ' ' + msg : '') + suite; await wait(msg ? 3 : suite ? 1.8 : .75); fin('ok'); return; }
      ret.className = 'non'; ret.innerHTML = `<b>Pas tout à fait.</b> ${msg || ''}<span class="sol">${q.sol()}</span>${suite}`; if (q.figSol) { w.querySelector('.fig').innerHTML = q.figSol; w.classList.add('avecfig'); } UI.pop(H); const l = el('div', 'list', '', act); await choose(l, [{ html: 'J’ai compris' }], { cancel: false }); fin('faux');
    };
    const touches = (L, f, cls, o) => { const p = el('div', cls, '', o); L.forEach(k => { const b = el('button', k === 'OK' || k === '=' ? 'val' : '', k, p); b.type = 'button'; b.tabIndex = -1; if (k === '⌫') b.setAttribute('aria-label', 'Effacer'); b.onclick = () => f(k); }); return p; };
    const peint = () => { if (q.type === 'grille' && cible !== 'calc') return; const a = $('mval'); if (a) { ecritCurseur(a, val, pos); a.parentNode.classList.toggle('actif', cible === 'rep'); } const c = $('cval'); if (c) { ecritCurseur(c, calc, posC); $('cbox').classList.toggle('actif', cible === 'calc'); } };
    const valide = () => { this.dit = val; const r = this.verifie(q, val); if (r.r === 'ok') corrige(true, r.msg); else if (r.r === 'syntaxe' || (r.r === 'manque' && !essaye++)) { ret.className = 'info'; ret.innerHTML = r.msg; Son.joue('non'); } else if (chance) encore(r.msg); else corrige(false, r.r === 'manque' ? 'Il manquait un antécédent.' : r.msg); };
    const tapeRep = k => { if (fini) return; Brouillon.lache(); cible = 'rep'; if (k === 'OK') return valide(); Son.joue('curseur'); if (k === '⌫') { if (pos) { val = val.slice(0, pos - 1) + val.slice(pos); pos--; } } else if (val.length < (ex ? 26 : 16)) { val = val.slice(0, pos) + k + val.slice(pos); pos += k.length; } peint(); };
    const tapeCalc = k => { cible = 'calc'; if (k === '=') { const v = this.calcule(calc); $('cres').textContent = v === null ? 'Erreur' : '= ' + fr(v); } else { let av = calc.slice(0, posC), ap = calc.slice(posC); if (k === '⌫') av = av.replace(/((cos|sin|tan)(⁻¹)?\(|.)$/, ''); else if (k === 'C') av = ap = ''; else { const t = /[a-z]/.test(k) ? k + '(' : k; if (calc.length + t.length <= 30) av += t; } calc = av + ap; posC = av.length; $('cres').textContent = ''; } Son.joue('curseur'); peint(); };
    /* Déplacer le curseur : flèches, Début, Fin, Suppr */
    const bouge = k => { if (fini) return; const c = cible === 'calc', t = c ? calc : val, p = c ? posC : pos, n = { ArrowLeft: p - 1, ArrowRight: p + 1, Home: 0, End: t.length, Delete: p + 1 }[k]; if (n < 0 || n > t.length) return; if (c) posC = n; else pos = n; if (k === 'Delete') return (c ? tapeCalc : tapeRep)('⌫'); peint(); };
    const ouvreCalc = () => { const c = $('cbox'); if (c) { c.remove(); w.classList.remove('calc'); cible = 'rep'; peint(); return; } Brouillon.ferme(); w.classList.add('calc'); const b = el('div', '', '<div class="ecran"><span id="cval"></span><output id="cres"></output></div>', w.querySelector('.feuille')); b.id = 'cbox'; suitCurseur(b.firstChild, $('cval'), i => { cible = 'calc'; posC = i; peint(); }); touches([...(q.fam in MONDE4.familles && q.fam !== 'echelle' ? ['cos', 'sin', 'tan', 'cos⁻¹', 'sin⁻¹', 'tan⁻¹'] : []), '7', '8', '9', '÷', '(', '4', '5', '6', '×', ')', '1', '2', '3', '−', '²', '0', ',', '√', '+', '⌫', 'C', '='], tapeCalc, 'pave' + (q.fam in MONDE4.familles && q.fam !== 'echelle' ? ' trigo' : ''), b); cible = 'calc'; peint(); b.scrollIntoView({ block: 'nearest' }); };
    const ouvreBrou = () => { if (Brouillon.ferme()) return; if ($('cbox')) ouvreCalc(); Brouillon.ouvre(w.querySelector('.feuille')); };
    const indice = () => { ret.className = 'info'; ret.innerHTML = q.indice; Son.joue('ok'); };
    let opts = [], sel = 0, noeud, place, valideG; const vise = i => { sel = (i + opts.length) % opts.length; opts.forEach((b, k) => b.classList.toggle('sel', k === sel)); };
    const choisit = i => { if (fini || opts[i].disabled) return; vise(i); const o = q.opts[i]; if (!o.ok && chance && q.opts.length > 2) { opts[i].disabled = true; opts[i].classList.add('rate'); const c = o.v !== undefined && q.conf.find(([x]) => x === o.v); return encore(o.m || (c ? c[1] : '')); } opts.forEach((b, k) => { if (q.opts[k].ok) b.classList.add('juste'); else if (k === i) b.classList.add('rate'); }); const c = o.v !== undefined && q.conf.find(([x]) => x === o.v); corrige(o.ok, o.ok ? '' : o.m || (c ? c[1] : '')); };
    if (q.type === 'qcm') { const g = el('div', 'choix', '', rep); opts = q.opts.map((o, i) => { const b = el('button', '', `<span>${o.h}</span>`, g); b.type = 'button'; b.tabIndex = -1; b.onclick = () => choisit(i); b.onpointerenter = e => e.pointerType === 'mouse' && !fini && vise(i); return b; }); vise(0); }
    else if (q.type === 'grille') {
      /* Toucher un nœud du quadrillage, ou le chercher avec les flèches, puis valider */
      const G = q.grille, d = el('div', 'toucher', '', rep), v = el('button', 'val', 'Valider', rep); v.type = 'button'; v.tabIndex = -1; noeud = [Math.round(G.W / 2), Math.round(G.H / 2)]; let mis = 0; const trace = () => { d.innerHTML = grille13(Object.assign({}, G, { cur: mis ? noeud : null })); v.disabled = !mis; };
      place = (x, y) => { if (fini) return; mis = 1; noeud = [clamp(x, 0, G.W), clamp(y, 0, G.H)]; Son.joue('curseur'); trace(); }; d.onclick = e => { const r = d.firstChild.getBoundingClientRect(), k = (G.W * 30 + 28) / r.width; place(Math.round(((e.clientX - r.left) * k - 14) / 30), Math.round(G.H - ((e.clientY - r.top) * k - 14) / 30)); };
      valideG = v.onclick = () => { if (fini || !mis) return; const ok = egal13(noeud, q.but), p = q.pieges.find(p => egal13(p, noeud)); if (!ok && chance) return encore(p && p[2]); corrige(ok, p && !ok ? p[2] : ''); }; trace();
    } else { const d = el('div', 'saisie' + (ex ? ' longue' : ''), `<span>${q.reste || ''}</span><output id="mval"></output>`, rep); d.onclick = () => { if (innerWidth <= 700) { if ($('cbox')) ouvreCalc(); Brouillon.ferme(); } Brouillon.lache(); cible = 'rep'; peint(); }; suitCurseur($('mval'), $('mval'), i => { if (fini) return; cible = 'rep'; pos = i; peint(); }); if (q.multi) el('p', 'mini', 'Plusieurs réponses ? Sépare-les par « ; »', rep); touches(ex ? ['1', '2', '3', '4', '5', lt, '6', '7', '8', '9', '0', '²', '+', '−', '(', ')', ',', '⌫', 'OK'] : ['1', '2', '3', '4', '5', '⌫', '6', '7', '8', '9', '0', '−', ',', '/', ';', 'OK'], tapeRep, 'clavier' + (ex ? ' lettres' : ''), rep); }
    for (const [t, f] of [['Indice', indice], ['Calculatrice', ouvreCalc], ['Brouillon', ouvreBrou], ...(notionDe(q.fam) ? [['Leçon', () => Aide.cours(q.fam)]] : [])]) { const b = el('button', 'aide', t, act); b.type = 'button'; b.tabIndex = -1; b.onclick = f; } if (fuite) $('mfuite').onclick = () => { if (!fini) { fini = true; fin('fuite'); } };
    const H = {
      key(k) { if (q.type === 'grille') { const d = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] }[k]; if (d) place(noeud[0] + d[0], noeud[1] + d[1]); else if (k === 'ok') valideG(); return; } if (q.type === 'qcm' && cible === 'rep') { const d = { up: -2, down: 2, left: -1, right: 1 }[k]; if (d) { Son.joue('curseur'); vise(sel + d); } else if (k === 'ok') choisit(sel); } },
      raw(e) { const k = e.key; if (k === 'Tab') return false; if (q.type === 'grille' && cible !== 'calc') return false; if ((q.type !== 'qcm' || cible === 'calc') && /^(Arrow(Left|Right)|Home|End|Delete)$/.test(k)) { bouge(k); return true; } if (cible === 'calc') { const m = { '*': '×', '/': '÷', '-': '−', '.': ',', 'Enter': '=', 'Backspace': '⌫', '^': '²', 'c': 'cos', 's': 'sin', 't': 'tan' }[k] || k; if (k === 'Escape') { ouvreCalc(); return true; } if (/^([\d+(),÷×−²=⌫√]|cos|sin|tan)$/.test(m)) { tapeCalc(m); return true; } return k.length === 1; } if (q.type === 'qcm') { if (/^[1-4]$/.test(k)) { if (q.opts[k - 1]) choisit(k - 1); return true; } return false; } const m = { '-': '−', '.': ',', 'Enter': 'OK', 'Backspace': '⌫', '^': '²' }[k] || (ex ? k.toLowerCase().replace(/^ok$/, k) : k); if ((ex && m === lt) || (ex ? /^[\d,−+()²]$/ : /^[\d,−/;]$/).test(m) || m === 'OK' || m === '⌫') { if (!(m === 'OK' && e.repeat)) tapeRep(m); return true; } return k.length === 1; }
    };
    UI.push(H); peint(); w.querySelector('.feuille').scrollTop = 0;
  });
};
/* Deux pointillés suivent le doigt ou la souris, comme une règle posée sur le graphique */
Maths.viseur = function (svg) {
  const g = svg.querySelector('.viseur'), v = svg.viewBox.baseVal, f = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * v.width, y = (e.clientY - r.top) / r.height * v.height; g.innerHTML = `<path d="M${x} 0V${v.height}M0 ${y}H${v.width}"/>`; }; svg.onpointermove = svg.onpointerdown = f; svg.onpointerleave = () => g.innerHTML = '';
};

/* ----- Tutoriel : pages 0-1 avant la première barrière, 2-3 quand elle est brisée, 4-5 au premier combat du Monde 2, 6-8 au premier combat du Monde 3, 9-10 au premier combat du Monde 4, 11-13 au premier combat du Monde 5 ----- */
const TUTO = [
  ['Une barrière !', '<p>Les ennemis se cachent sous un <b>dôme magique</b>. Tant qu’il tient, impossible de les toucher.</p><p>Chaque <span class="gem"></span> qui tourne au-dessus demande <b>une bonne réponse de maths</b>. Plus de gemmes, plus de barrière !</p>'],
  ['Répondre', '<p>Prends ton temps : il n’y a <b>pas de chrono</b>.</p><p><b>Indice</b> rappelle la méthode. <b>Calculatrice</b> s’ouvre à côté de la question.</p><p>Une erreur ? La barrière riposte un peu, on te montre la correction, puis tu essaies une question du même genre.</p><p>Sans faute, ton équipe récupère des PM et attaque en premier.</p>'],
  ['Barrière brisée, à l’attaque !', '<p>Maintenant, on se bat <b>chacun son tour</b>. Les portraits en haut montrent qui joue ensuite.</p><p><b>Attaque</b> est gratuite. <b>Techniques</b> et <b>Magie</b> sont plus fortes, mais coûtent des PM.</p>'],
  ['Tenir bon', '<p>Un ennemi prend son élan ? Choisis <b>Défense</b> pour encaisser.</p><p>PV trop bas ? Utilise un <b>objet</b> ou un sort de soin.</p><p>Sur la carte, les cristaux bleus et les lits de l’hôtel soignent tout, et les stèles rappellent le cours.</p>'],
  ['Le contre', '<p>Dans les Monts, il n’y a <b>plus de barrière</b> : tu peux attaquer dès ton tour.</p><p>Mais un ennemi entouré d’étincelles orange <b>prépare un gros coup</b>. Quand il frappe, une question arrive.</p><p><b>Bonne réponse</b> : son coup lui revient en pleine figure.</p>'],
  ['Déséquilibré', '<p>Un ennemi qui prend son propre coup est <b>déséquilibré</b> : il passe son tour et tes attaques lui font <b>une fois et demie</b> plus mal. C’est le moment d’utiliser tes meilleures techniques.</p><p><b>Mauvaise réponse</b> : le coup passe. <b>Défense</b> le réduit de moitié.</p>'],
  ['Entre parenthèses', '<p>Ici, plus de barrière et plus de contre. Mais les ennemis <b>se cachent entre parenthèses</b> : tes coups y perdent la moitié de leur force.</p><p>À chaque tour de ton équipe, la <b>réserve d’encre</b> se remplit. Quand elle est pleine, choisis <b>Fusion</b> et réponds à une question.</p>'],
  ['Développer', '<p class="ex"><b class="im">k</b>(a + b) = <b class="im">k</b>a + <b class="im">k</b>b</p><p><b>Développer</b>, c’est partager. Ton sort touche <b>tous les ennemis</b> et ouvre <b>toutes les parenthèses</b>.</p>'],
  ['Factoriser', '<p class="ex"><b class="im">k</b>a + <b class="im">k</b>b = <b class="im">k</b>(a + b)</p><p><b>Factoriser</b>, c’est mettre en commun. Les attaques de l’équipe deviennent <b>un seul coup, très fort</b>, sur un ennemi. Vise un ennemi dont les parenthèses sont ouvertes !</p>'],
  ['Perchés !', '<p>Ici, certains ennemis <b>se perchent en haut d’un mât</b>. L’épée ne les atteint pas, et <b>la magie n’y fait presque rien</b>.</p><p>Choisis <b>Grappin</b> et réponds à une question d’angle ou de longueur.</p>'],
  ['Décroché', '<p><b>Bonne réponse</b> : l’ennemi tombe. Il perd son prochain tour, et tes attaques lui font <b>deux fois plus mal</b>. S’il tombe sur un voisin, le voisin prend aussi un coup.</p><p><b>Mauvaise réponse</b> : le grappin passe à côté, et tu réessaieras une question du même genre.</p><p>Attention, un ennemi au sol finit par remonter.</p>'],
  ['Des chiffres gonflés', '<p>Certains ennemis portent une étiquette <b>« +50 % »</b>. Leurs chiffres sont faux : ils tapent plus fort, et tes coups leur font moitié moins mal.</p><p>Choisis <b>Analyse</b>, puis <b>Vrai chiffre</b>, et réponds à une question de pourcentage. L’ennemi se dégonfle, perd son tour, et tes attaques lui font <b>une fois et demie</b> plus mal.</p>'],
  ['Le relevé', '<p>Au-dessus de ton équipe, un <b>relevé</b> note les derniers coups, donnés et reçus.</p><p>Choisis <b>Analyse</b>, puis <b>Bouclier</b>. On te demande la moyenne, la médiane ou l’étendue du relevé.</p>'],
  ['Le bouclier', '<p><b>Bonne réponse</b> : un dôme protège toute l’équipe pendant quelques tours ennemis.</p><p><b>Mauvaise réponse</b> : le bouclier ne se lève pas, et il faut attendre que le relevé se remplisse.</p><p>L’idéal : un héros lève le bouclier, un autre dégonfle les ennemis.</p>']
];
async function tutoriel(a, b) {
  const w = $('panel'); for (let i = a; i < b;) { const fin = i === b - 1, L = [{ html: fin ? 'C’est parti !' : 'Suite' }]; if (!fin) L.push({ html: 'Passer le tutoriel' }); w.innerHTML = `<header><h2>${TUTO[i][0]}</h2></header><div class="feuille cours">${TUTO[i][1]}</div>`; w.classList.add('on'); w.scrollTop = 0; const c = await choose(el('div', 'list', '', w), L, { cancel: false }); if (c === 1) break; i++; }
  w.classList.remove('on');
}
/* Chaque mécanique a son propre tutoriel, montré une seule fois. En passer un ne fait pas sauter les suivants. */
async function apprend(meca, a, b) { G.cours = G.cours || []; if (G.cours.includes('t-' + meca)) return; await tutoriel(a, b); G.cours.push('t-' + meca); }

/* ----- Le dôme en 3D autour des ennemis ----- */
function creeDome(n) {
  const g = new THREE.Group(), m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: TIME, hit: { value: 0 }, op: { value: 0 }, fel: { value: 0 } },
    vertexShader: 'varying vec3 vN,vV;varying vec3 vP;void main(){vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 vN,vV,vP;uniform float uT,hit,op,fel;
      float ligne(float x,float w){return 1.-smoothstep(w,w+.02,abs(fract(x-.5)-.5));}
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      void main(){float f=pow(1.-abs(dot(vN,vV)),1.6);vec2 q=vec2(atan(vP.x,vP.z)*3.82+uT*.1,vP.y*4.);float gr=max(ligne(q.x,.035),ligne(q.y,.035));
      float c=0.;vec2 r=vP.xy*3.+vP.z;for(int i=0;i<3;i++){r+=sin(r.yx*1.7+float(i)*2.1);c+=1.-smoothstep(.0,.09,abs(sin(r.x+r.y*.6)));}c=clamp(c,0.,1.)*fel;
      vec3 k=mix(vec3(.25,.62,1.),vec3(.75,.95,1.),f);k=mix(k,vec3(1.),max(c,hit*.8));gl_FragColor=vec4(k,clamp(f*.62+gr*.34+c*.8+hit*.5+.10,0.,1.)*op);}`
  });
  const d = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); d.renderOrder = 8; g.add(d); const S = []; for (let i = 0; i < n; i++) { const s = mesh(crystalParts('#ffb02e', '#fff0a8'), { mat: toonMat({ emissive: '#ffb02e', emissiveIntensity: .35 }), receive: false }); s.scale.setScalar(.26); g.add(s); S.push(s); }
  return { g, d, m, S, r: [2, 2, 2] };
}
/* Phase « barrière » d'un combat. Renvoie 'fuite' si l'équipe s'enfuit. */
Battle.barriere = async function (n, { fuite = false, intro, tuto = 0 } = {}) {
  const E1 = this.alive(1), D = this.dome = creeDome(n), cx = E1.reduce((a, u) => a + u.home.x, 0) / E1.length, cz = E1.reduce((a, u) => a + u.home.z, 0) / E1.length, hh = Math.max(...E1.map(u => u.model.h)), rx = 1.35 + Math.max(...E1.map(u => Math.abs(u.home.x - cx))) + (hh > 2.2 ? .5 : 0), rz = 1.3 + Math.max(...E1.map(u => Math.abs(u.home.z - cz)));
  D.r = [rx, hh + .75, rz]; D.g.position.set(cx, 0, cz); this.scene.add(D.g); Son.joue('lumiere'); this.msg(intro || 'Une barrière protège l’ennemi !'); await tween(.6, u => { D.d.scale.set(rx * u, D.r[1] * u, rz * u); D.m.uniforms.op.value = u; }, E.back); await wait(.7); this.msg(); if (tuto) await tutoriel(0, 2);
  let fait = 0, erreurs = 0, force = null, suite = 0; while (fait < n) {
    this.quiz = true; $('battle').classList.add('quiz'); const r = await Maths.pose(Maths.tire(Maths.niveau, force), { fait, total: n, fuite }); this.quiz = false; $('battle').classList.remove('quiz'); force = null; const H = this.alive(0), u = H[suite++ % H.length], c = D.g.position.clone().setY(D.r[1] * .55);
    if (r === 'fuite') { this.finDome(); return 'fuite'; }
    if (r === 'ok') {
      u.model.pose = u.id === 'pip' ? 'wind' : 'cast'; await wait(.22); if (u.id === 'pip') u.model.pose = 'swing'; Son.joue('swing'); const p = u.model.root.position, col = { pip: ['#8fd8ff', '#fff'], mira: ['#ff9a3c', '#ffe066'], fen: ['#9bf5b0', '#fff'] }[u.id], bx = D.g.position.x + rx * .85;
      await tween(.26, k => { for (let i = 0; i < 3; i++) this.scene.fx.add({ x: lerp(p.x, bx, k), y: 1 + rand(-.1, .1) + Math.sin(k * 3.14) * .5, z: lerp(p.z, c.z, k) + rand(-.1, .1), s: rand(.4, .8), life: .3, shape: i % 2, c: new THREE.Color(pick(col)) }); }); fait++; const s = D.S[n - fait]; const sp = new V3(); s.getWorldPosition(sp); s.visible = false; Son.joue('glace'); Son.joue('coup'); D.m.uniforms.hit.value = 1; D.m.uniforms.fel.value = fait / n * .9; this.shake = .35;
      this.scene.fx.burst(sp, { n: 18, color: ['#ffd75e', '#fff'], shape: 1, s: .5, speed: 4 }); this.scene.fx.burst(new V3(bx, 1.1, c.z), { n: 22, color: ['#8fd0ff', '#fff'], shape: 1, s: .5, speed: 5, up: 2 }); await wait(.45); u.model.pose = u.rest(); if (fait < n) await wait(.1);
    } else {
      erreurs++; force = Maths.last; Son.joue('foudre'); D.m.uniforms.hit.value = .7; this.msg('La barrière riposte !'); for (const q of H) { const d = Math.min(q.hp - 1, Math.max(2, Math.round(q.hpMax * .07 * diff().peine))); q.flash = 1; q.kick = .3; if (d > 0) { q.hp -= d; this.pop(q, d, 'us'); } q.model.pose = 'hurt'; } this.shake = .35; this.status(); await wait(.75); H.forEach(q => q.model.pose = q.rest()); this.msg();
    }
  }
  Son.joue('boum'); Son.joue('glace'); this.flash('#dff4ff', .7); this.shake = .8; const c = D.g.position; for (let i = 0; i < 60; i++) { const a = rand(0, 6.28), e = rand(0, 1.4); this.scene.fx.burst(new V3(c.x + Math.cos(a) * Math.cos(e) * rx, Math.sin(e) * D.r[1], c.z + Math.sin(a) * Math.cos(e) * rz), { n: 2, color: ['#8fd0ff', '#fff', '#c9ecff'], shape: 1, s: .6, speed: 3.5, up: 1.5, g: 5, life: .9 }); }
  this.finDome(); this.msg('La barrière est brisée !'); if (!erreurs) { this.alive(0).forEach(u => { u.ct = 99; u.mp = Math.min(u.mpMax, u.mp + 4); this.pop(u, '+4 PM', 'mana'); }); await wait(.5); this.msg('Sans faute ! L’équipe attaque en premier.'); this.status(); } await wait(1.1); this.msg(); return '';
};
Battle.finDome = function () { if (this.dome) { this.dome.g.parent && this.dome.g.parent.remove(this.dome.g); this.dome = null; } };
Battle.majDome = function (dt) { const D = this.dome; if (!D) return; D.m.uniforms.hit.value = damp(D.m.uniforms.hit.value, 0, 5, dt); D.S.forEach((s, i) => { const a = TIME.value * .9 + i / D.S.length * 6.283; s.position.set(Math.cos(a) * D.r[0] * .55, D.r[1] + .42 + Math.sin(a * 2) * .06, Math.sin(a) * D.r[2] * .4); s.rotation.y = a * 2; }); };
