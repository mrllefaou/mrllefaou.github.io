'use strict';
/* ---------- Le brouillon : une feuille à côté de la question, pour dessiner ou écrire ses calculs ----------
   Les notes restent d'une étape à l'autre du même exercice, puis la feuille redevient blanche. */
const Brouillon = {
  traits: [], texte: '', mode: 'dessin', boite: null,
  neuf() { this.traits = []; this.texte = ''; },
  ferme() { if (!this.boite) return false; this.boite.remove(); this.boite = null; $('maths').classList.remove('brou'); return true; },
  /* Rend le clavier du jeu à la réponse */
  lache() { const a = this.boite && this.boite.querySelector('textarea'); if (a) a.blur(); },
  ouvre(feuille) {
    $('maths').classList.add('brou'); const b = this.boite = el('div', '', '<div class="outils"></div><div class="page"></div>', feuille); b.id = 'brou'; this.peint(); b.scrollIntoView({ block: 'nearest' });
  },
  peint() {
    const [outils, page] = this.boite.children, d = this.mode === 'dessin', B = (t, f, cls = '', nom) => { const b = el('button', cls, t, outils); b.type = 'button'; b.tabIndex = -1; if (nom) b.setAttribute('aria-label', nom); b.onmousedown = e => e.preventDefault(); b.onclick = f; return b; }; outils.innerHTML = page.innerHTML = '';
    for (const [m, t] of [['dessin', 'Dessiner'], ['texte', 'Écrire']]) B(t, () => { this.mode = m; this.peint(); }, this.mode === m ? 'actif' : '').setAttribute('aria-pressed', this.mode === m);
    if (d) { B('Annuler', () => { this.traits.pop(); this.trace(); }, 'fin', 'Annuler le dernier trait'); B('Effacer', () => { this.traits = []; this.trace(); }, '', 'Effacer tout le dessin'); this.toile(page); }
    else { const a = el('textarea', '', '', page); a.value = this.texte; a.placeholder = 'Tes calculs intermédiaires…'; a.setAttribute('aria-label', 'Brouillon'); a.spellcheck = false; a.autocomplete = 'off'; a.setAttribute('autocapitalize', 'off'); a.oninput = () => { this.texte = a.value; }; a.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); a.blur(); this.ferme(); } }; a.onkeyup = e => e.stopPropagation(); const ecrit = t => { a.setRangeText(t, a.selectionStart, a.selectionEnd, 'end'); this.texte = a.value; a.focus(); }; B('²', () => ecrit('²'), 'fin', 'Écrire un carré'); B('×', () => ecrit(' × ')); B('Effacer', () => { a.value = this.texte = ''; a.focus(); }); a.focus({ preventScroll: true }); }
  },
  /* Les traits sont gardés en pixels de la feuille : on peut fermer puis rouvrir sans rien perdre */
  toile(page) {
    const c = this.c = el('canvas', '', '', page), k = Math.min(2, devicePixelRatio || 1); c.width = page.clientWidth * k; c.height = page.clientHeight * k; this.k = k; let t = null; const pt = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.onpointerdown = e => { e.preventDefault(); if (t) return; c.setPointerCapture(e.pointerId); t = { id: e.pointerId, p: [pt(e)] }; this.traits.push(t.p); this.trace(); };
    c.onpointermove = e => { if (!t || e.pointerId !== t.id) return; for (const q of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) t.p.push(pt(q)); this.trace(); };
    c.onpointerup = c.onpointercancel = e => { if (t && e.pointerId === t.id) t = null; }; this.trace();
  },
  trace() {
    const x = this.c.getContext('2d'); x.setTransform(this.k, 0, 0, this.k, 0, 0); x.clearRect(0, 0, this.c.width, this.c.height); x.strokeStyle = x.fillStyle = '#26327a'; x.lineWidth = 2.6; x.lineCap = x.lineJoin = 'round';
    for (const p of this.traits) { x.beginPath(); if (p.length < 3) { x.arc(p[0][0], p[0][1], 1.8, 0, 7); x.fill(); continue; } x.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); x.lineTo(...p[p.length - 1]); x.stroke(); }
  }
};
