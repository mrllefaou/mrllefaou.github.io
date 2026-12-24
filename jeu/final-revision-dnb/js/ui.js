'use strict';
/* ---------- Fenêtres, menus, dialogues ---------- */
const $ = id => document.getElementById(id);
const el = (tag, cls, html, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
const UI = { stack: [], push(h) { this.stack.push(h); }, pop(h) { const i = this.stack.indexOf(h); if (i >= 0) this.stack.splice(i, 1); }, key(k) { const t = this.stack[this.stack.length - 1]; if (t) t.key(k); return !!t; }, get open() { return this.stack.length > 0; } };

/* Liste de choix : clavier, souris et tactile. Renvoie l'index choisi, ou -1 */
function choose(box, opts, { cols = 1, cancel = true, start = 0, focus, place } = {}) {
  return new Promise(res => {
    box.innerHTML = ''; let i = clamp(start, 0, opts.length - 1);
    const bs = opts.map((o, n) => {
      if (o.rayon) el('h3', 'rayon', o.rayon, box); const b = el('button', 'opt' + (o.off ? ' off' : ''), o.html, box); b.tabIndex = -1; b.type = 'button';
      b.onpointerenter = e => { if (e.pointerType === 'mouse' && i !== n) { set(n); Son.joue('curseur'); } }; b.onclick = e => { e.stopPropagation(); set(n); ok(); }; if (place) place(b, n); return b;
    });
    const set = n => { i = n; bs.forEach((b, k) => b.classList.toggle('sel', k === n)); bs[n] && bs[n].scrollIntoView({ block: 'nearest' }); focus && focus(n); };
    const end = v => { UI.pop(h); box.innerHTML = ''; res(v); };
    const ok = () => { if (opts[i].off) return Son.joue('non'); Son.joue('ok'); end(i); };
    const h = { key(k) { const n = opts.length, d = { up: -cols, down: cols, left: -1, right: 1 }[k]; if (d) { Son.joue('curseur'); set(((i + d) % n + n) % n); } else if (k === 'ok') ok(); else if ((k === 'back' || k === 'menu') && cancel) { Son.joue('non'); end(-1); } }, cancel() { if (cancel) h.key('back'); } };
    UI.push(h); set(i);
  });
}
/* L'expression d'une réplique, quand le scénario n'en précise pas */
function humeur(t) { return /\?!|!\?/.test(t) ? 'surprise' : /[A-ZÀ-Ý]{4,}[^.]*!/.test(t) ? 'angry' : /^…|…$/.test(t) || /[^!]\?$/.test(t) ? 'doute' : null; }
/* Dialogue façon JRPG, lettre par lettre, avec portrait animé */
const Dlg = {
  t: 0, full: '', n: 0, on: false,
  say(who, text, mood) {
    return new Promise(res => {
      const c = CAST[who] || (FOES[who] && { name: FOES[who].n }), actor = Dlg.actors && Dlg.actors[who]; $('dlg').classList.add('on'); $('dname').textContent = c ? c.name : ''; $('dname').hidden = !c; Dlg.portrait(who);
      Dlg.full = text; Dlg.n = 0; Dlg.on = true; Dlg.actor = actor; if (actor && mood) actor.mood = mood;
      const vif = Vif.cur && Vif.cur.c, line = mood || humeur(text); for (const m of [actor, vif]) if (m) { m.line = line; m.talkT = 0; } if (vif) { vif.mood = actor ? actor.mood : mood || CAST[who].mood || 'normal'; vif.pose = actor && actor.pose === 'ko' ? 'ko' : 'idle'; } $('dtext').textContent = ''; $('dnext').hidden = true;
      const h = { key(k) { if (k !== 'ok' && k !== 'back') return; if (Dlg.n < text.length) { Dlg.n = text.length; Dlg.paint(); return; } Son.joue('curseur'); UI.pop(h); Dlg.on = false; for (const m of [actor, vif]) if (m) { m.talkT = 0; m.line = null; } res(); } };
      Dlg.h = h; UI.push(h);
    });
  },
  /* Portrait vivant pour les personnages, image fixe pour les monstres */
  portrait(who) {
    const img = $('dport'), v = this.vue = this.vue || Object.assign(document.createElement('canvas'), { width: 264, height: 264 }), ok = !(CAST[who] && CAST[who].dos) && Vif.ouvre(v, who); if (ok && !v.parentNode) { v.className = 'dport'; img.after(v); }
    v.hidden = !ok; img.style.visibility = ok ? 'hidden' : ''; img.hidden = !PORTRAIT[who]; if (!ok && PORTRAIT[who]) img.src = PORTRAIT[who];
  },
  paint() { $('dtext').innerHTML = rouge(this.full.slice(0, Math.floor(this.n)).replace(/&/g, '&amp;').replace(/</g, '&lt;')); $('dnext').hidden = this.n < this.full.length; },
  update(dt) { if ($('dlg').classList.contains('on')) Vif.update(dt); if (!this.on || this.n >= this.full.length) return; const a = Math.floor(this.n); this.n = Math.min(this.full.length, this.n + dt * 52 * VITESSES[OPT.texte][1]); for (const m of [this.actor, Vif.cur && Vif.cur.c]) if (m) m.talkT = .15; if (Math.floor(this.n / 3) !== Math.floor(a / 3)) Son.joue('voix'); this.paint(); },
  close() { $('dlg').classList.remove('on'); }
};
$('dlg').onclick = () => Dlg.on && Dlg.h.key('ok');
async function talk(lines, actors) { Dlg.actors = actors; for (const l of lines) await Dlg.say(...l); Dlg.close(); }
function toast(html, ms = 2.6) { const t = el('div', 'win toast', html, $('toasts')); tween(ms).then(() => { t.classList.add('bye'); wait(.4).then(() => t.remove()); }); }
/* Iris de transition. Au début d'un combat (zoom), l'image s'approche, bien droite. */
async function iris(close, d = .45, zoom) {
  const I = $('iris'), M = Math.hypot(innerWidth, innerHeight) * 1.1, cv = $('game'); I.style.display = 'block';
  await tween(d, u => { const k = close ? 1 - u : u; I.style.width = I.style.height = k * M + 'px'; if (zoom && !CALM) cv.style.transform = `scale(${1 + u * .9})`; }, close ? E.inn : E.out);
  cv.style.transform = ''; if (!close) I.style.display = 'none';
}
const bar = (v, m, c) => `<i class="bar ${c}"><b style="width:${clamp(v / m * 100, 0, 100)}%"></b></i>`;
