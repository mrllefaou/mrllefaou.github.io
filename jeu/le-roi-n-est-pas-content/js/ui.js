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
      const b = el('button', 'opt' + (o.off ? ' off' : ''), o.html, box); b.tabIndex = -1; b.type = 'button';
      b.onpointerenter = e => { if (e.pointerType === 'mouse' && i !== n) { set(n); Son.joue('curseur'); } }; b.onclick = e => { e.stopPropagation(); set(n); ok(); }; if (place) place(b, n); return b;
    });
    const set = n => { i = n; bs.forEach((b, k) => b.classList.toggle('sel', k === n)); bs[n] && bs[n].scrollIntoView({ block: 'nearest' }); focus && focus(n); };
    const end = v => { UI.pop(h); box.innerHTML = ''; res(v); };
    const ok = () => { if (opts[i].off) return Son.joue('non'); Son.joue('ok'); end(i); };
    const h = { key(k) { const n = opts.length, d = { up: -cols, down: cols, left: -1, right: 1 }[k]; if (d) { Son.joue('curseur'); set(((i + d) % n + n) % n); } else if (k === 'ok') ok(); else if ((k === 'back' || k === 'menu') && cancel) { Son.joue('non'); end(-1); } }, cancel() { if (cancel) h.key('back'); } };
    UI.push(h); set(i);
  });
}
/* Dialogue façon JRPG, lettre par lettre */
const Dlg = {
  t: 0, full: '', n: 0, on: false,
  say(who, text, mood) {
    return new Promise(res => {
      const c = CAST[who], actor = Dlg.actors && Dlg.actors[who]; $('dlg').classList.add('on'); $('dname').textContent = c ? c.name : ''; $('dname').hidden = !c; $('dport').hidden = !PORTRAIT[who]; if (PORTRAIT[who]) $('dport').src = PORTRAIT[who];
      Dlg.full = text; Dlg.n = 0; Dlg.on = true; Dlg.actor = actor; if (actor && mood) actor.mood = mood; $('dtext').textContent = ''; $('dnext').hidden = true;
      const h = { key(k) { if (k !== 'ok' && k !== 'back') return; if (Dlg.n < text.length) { Dlg.n = text.length; Dlg.paint(); return; } Son.joue('curseur'); UI.pop(h); Dlg.on = false; if (actor) { actor.talkT = 0; } res(); } };
      Dlg.h = h; UI.push(h);
    });
  },
  paint() { $('dtext').textContent = this.full.slice(0, Math.floor(this.n)); $('dnext').hidden = this.n < this.full.length; },
  update(dt) { if (!this.on || this.n >= this.full.length) return; const a = Math.floor(this.n); this.n = Math.min(this.full.length, this.n + dt * 52); if (this.actor) this.actor.talkT = .15; if (Math.floor(this.n / 3) !== Math.floor(a / 3)) Son.joue('voix'); this.paint(); },
  close() { $('dlg').classList.remove('on'); }
};
$('dlg').onclick = () => Dlg.on && Dlg.h.key('ok');
async function talk(lines, actors) { Dlg.actors = actors; for (const l of lines) await Dlg.say(...l); Dlg.close(); }
function toast(html, ms = 2.6) { const t = el('div', 'win toast', html, $('toasts')); tween(ms).then(() => { t.classList.add('bye'); wait(.4).then(() => t.remove()); }); }
/* Iris de transition */
async function iris(close, d = .45, spin) {
  const I = $('iris'), M = Math.hypot(innerWidth, innerHeight) * 1.1, cv = $('game'); I.style.display = 'block';
  await tween(d, u => { const k = close ? 1 - u : u; I.style.width = I.style.height = k * M + 'px'; if (spin && !CALM) cv.style.transform = `scale(${1 + u * 1.4}) rotate(${u * 28}deg)`; }, close ? E.inn : E.out);
  cv.style.transform = ''; if (!close) I.style.display = 'none';
}
const bar = (v, m, c) => `<i class="bar ${c}"><b style="width:${clamp(v / m * 100, 0, 100)}%"></b></i>`;
