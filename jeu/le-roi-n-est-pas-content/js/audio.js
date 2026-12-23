'use strict';
/* ---------- Musique et bruitages synthétisés (compositions originales) ---------- */
const Son = (() => {
  let ac, master, mus, sfx, rev, cur = '', timer, muted = false, next = 0, step = 0, noise;
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = s => { const m = /^([A-G])(#|b)?(\d)$/.exec(s); return N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; }, hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const CH = { C: [48, 'M'], Em: [52, 'm'], F: [53, 'M'], G: [43, 'M'], Am: [45, 'm'], Dm: [50, 'm'], D: [50, 'M'], A: [45, 'M'], Bm: [47, 'm'], B: [47, 'M'], E: [52, 'M'], Bb: [46, 'M'], Gm: [43, 'm'] };
  const S = {
    champ: { bpm: 116, style: 'arp', ch: 'C Em F G Am Em F G F G Em Am Dm G C C', m: 'G4.2 C5.2 E5.3 D5.1 B4.4 G4.2 B4.2 C5.2 A4.2 F4.2 A4.2 G4.3 A4.1 B4.4 C5.2 E5.2 A5.3 G5.1 E5.2 G5.2 B4.4 A4.2 C5.2 F5.2 E5.2 D5.3 E5.1 D5.4 A5.3 G5.1 F5.2 C5.2 G5.3 F5.1 D5.2 B4.2 E5.2 G5.2 E5.2 B4.2 C5.6 -.2 D5.2 F5.2 A5.2 F5.2 B4.2 D5.2 G5.3 F5.1 E5.4 C5.2 G4.2 C5.6 -.2' },
    titre: { bpm: 80, style: 'harp', ch: 'C Em F G Am Em F G F G Em Am Dm G C C', m: 'E5.6 D5.2 B4.6 -.2 A4.4 C5.4 D5.6 -.2 C5.4 E5.4 G5.6 -.2 F5.4 E5.4 D5.8 A5.6 G5.2 G5.4 D5.4 E5.6 B4.2 C5.8 D5.4 F5.4 G5.4 B4.4 C5.8 -.8' },
    chateau: { bpm: 100, style: 'march', ch: 'D A Bm G D G A D', m: 'D5.3 D5.1 F#5.2 A5.2 G5.3 F#5.1 E5.4 D5.2 F#5.2 B5.3 A5.1 G5.2 B4.2 D5.4 F#5.3 E5.1 D5.2 A4.2 B4.2 D5.2 G5.2 B5.2 A5.3 G5.1 E5.2 C#5.2 D5.6 -.2' },
    combat: { bpm: 164, style: 'drive', ch: 'Am Am F G Am Dm E E', m: 'A4.1 C5.1 E5.1 A5.3 G5.2 E5.3 D5.1 C5.2 E5.2 F5.1 E5.1 C5.1 A4.3 C5.2 D5.3 E5.1 D5.2 B4.2 C5.1 D5.1 E5.1 G5.3 A5.2 F5.3 E5.1 D5.2 F5.2 E5.2 G#5.2 B5.2 G#5.2 E5.6 -.2' },
    boss: { bpm: 178, style: 'drive', ch: 'Em C Am B Em C F B', m: 'E4.1 G4.1 B4.1 E5.3 D#5.2 C5.2 G4.2 E5.2 C5.2 A4.1 C5.1 E5.1 A5.3 G5.2 F#5.2 D#5.2 B4.4 G5.3 F#5.1 E5.2 B4.2 E5.1 D5.1 C5.1 G4.3 C5.2 F5.2 A5.2 C6.2 A5.2 B5.4 D#5.4' },
    sombre: { bpm: 84, style: 'harp', ch: 'Dm Bb Gm A Dm Bb Gm A', m: 'D5.6 F5.2 D5.4 A#4.4 A#4.6 D5.2 C#5.8 F5.6 A5.2 G5.4 F5.4 D5.6 A#4.2 A4.8' },
    victoire: { bpm: 132, style: 'arp', ch: 'C F G C Am F G C', m: 'C5.1 C5.1 E5.1 G5.3 E5.2 A5.3 F5.1 A5.4 B5.2 A5.1 G5.3 D5.2 C6.6 -.2 E5.2 C5.2 E5.3 A5.1 A5.2 F5.2 C5.4 D5.2 G5.2 B4.2 D5.2 C5.6 -.2' }
  };
  for (const k in S) { const o = S[k]; o.ch = o.ch.split(' ').map(c => CH[c]); o.ev = []; let t = 0; for (const n of o.m.split(' ')) { const i = n.lastIndexOf('.'), a = n.slice(0, i), d = +n.slice(i + 1); if (a !== '-') o.ev[t] = [midi(a), d]; t += d; } o.len = o.ch.length * 8; }
  function voice(f, t, d, v, type, dest, cut = 3200, a = .012) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(cut * .45, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(v * .55, t + a, .12); g.gain.setTargetAtTime(0, t + d * .85, .05); o.connect(l); l.connect(g); g.connect(dest); o.start(t); o.stop(t + d + .35); return o; }
  function hit(t, v, f, d, type = 'highpass') { const s = ac.createBufferSource(), g = ac.createGain(), l = ac.createBiquadFilter(); s.buffer = noise; l.type = type; l.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(l); l.connect(g); g.connect(mus); s.start(t, Math.random() * .5, d + .05); }
  function tick() {
    if (!cur || !ac) return; const o = S[cur], e = 30 / o.bpm; if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .3) {
      const i = step % o.len, [r, q] = o.ch[Math.floor(i / 8)], b = i % 8, tr = [0, q === 'm' ? 3 : 4, 7], n = o.ev[i], st = o.style;
      if (n) { const d = n[1] * e; voice(hz(n[0]), next, d, .085, st === 'drive' ? 'sawtooth' : st === 'harp' ? 'triangle' : 'square', mus, st === 'drive' ? 2600 : 2200); voice(hz(n[0]) * 1.004, next, d, .045, 'triangle', mus); if (st === 'harp') voice(hz(n[0] + 12), next, d * .6, .02, 'sine', mus); }
      const bass = (k, d, v = .16) => voice(hz(r - 12 + k), next, d * e, v, 'triangle', mus, 900);
      if (st === 'arp') { if (b === 0) bass(0, 2.5); if (b === 4) bass(7, 2.5); voice(hz(r + 12 + tr[[0, 1, 2, 1, 0, 1, 2, 1][b]]), next, e * .9, .035, 'square', mus, 1500); hit(next, b % 2 ? .02 : .035, 7000, .05); if (b === 4) hit(next, .05, 1800, .12, 'bandpass'); }
      if (st === 'harp') { if (b === 0) bass(0, 7, .13); voice(hz(r + 12 + [0, 7, 12, 12 + tr[1], 19, 12 + tr[1], 12, 7][b]), next, e * 2.4, .05, 'sine', mus, 4000); }
      if (st === 'march') { if (b % 4 === 0) bass(b ? 7 : 0, 1.5, .2); if (b % 4 === 2) for (const k of tr) voice(hz(r + 12 + k), next, e * .9, .03, 'square', mus, 1600); if (b % 2 === 0 || b === 7) hit(next, .05, 2200, .08, 'bandpass'); }
      if (st === 'drive') { bass(b % 4 === 3 ? 12 : b === 6 ? 7 : 0, .85, .19); if (b === 0 || b === 3) for (const k of tr) voice(hz(r + 12 + k), next, e * 1.3, .028, 'sawtooth', mus, 1800); hit(next, .035, 8000, .04); if (b % 4 === 2) hit(next, .14, 1500, .14, 'bandpass'); if (b % 4 === 0) { const k = voice(120, next, .16, .32, 'sine', mus, 900, .003); k.frequency.exponentialRampToValueAtTime(42, next + .12); } }
      next += e; step++;
    }
  }
  const FX = {
    curseur: t => voice(880, t, .05, .06, 'square', sfx), ok: t => { voice(880, t, .06, .07, 'square', sfx); voice(1320, t + .05, .09, .07, 'square', sfx); }, non: t => voice(180, t, .14, .09, 'square', sfx), voix: t => voice(rand(380, 520), t, .03, .028, 'square', sfx, 1500),
    coup: t => { nz(t, .4, 1100, .16); const o = voice(200, t, .14, .28, 'triangle', sfx); o.frequency.exponentialRampToValueAtTime(60, t + .12); }, swing: t => nz(t, .13, 3200, .12), feu: t => { nz(t, .3, 600, .5, 'lowpass'); nz(t + .1, .22, 1500, .4); }, glace: t => [1760, 2217, 2637, 3520].forEach((f, i) => voice(f, t + i * .05, .25, .05, 'triangle', sfx, 8000)), foudre: t => { nz(t, .5, 2500, .3); nz(t + .06, .35, 300, .5, 'lowpass'); }, soin: t => [523, 659, 784, 1047, 1319].forEach((f, i) => voice(f, t + i * .07, .3, .06, 'sine', sfx, 6000)), lumiere: t => [784, 988, 1175, 1568].forEach((f, i) => voice(f, t + i * .04, .5, .06, 'triangle', sfx, 7000)),
    rencontre: t => [0, 1, 2, 3, 4, 5].forEach(i => voice(300 + i * 170, t + i * .05, .08, .09, 'sawtooth', sfx, 4000)), coffre: t => [523, 659, 784, 1047].forEach((f, i) => voice(f, t + i * .1, i === 3 ? .5 : .1, .09, 'square', sfx)), niveau: t => [523, 523, 659, 784, 1047, 1319].forEach((f, i) => voice(f, t + i * .08, .16, .08, 'square', sfx)), mort: t => { const o = voice(420, t, .35, .13, 'square', sfx); o.frequency.exponentialRampToValueAtTime(70, t + .33); nz(t, .1, 900, .3); }, boum: t => { nz(t, .6, 400, .7, 'lowpass'); const o = voice(110, t, .5, .4, 'sine', sfx); o.frequency.exponentialRampToValueAtTime(30, t + .45); }, juste: t => [659, 880, 1319].forEach((f, i) => voice(f, t + i * .07, .16, .08, 'square', sfx)), faux: t => [330, 262].forEach((f, i) => voice(f, t + i * .14, .2, .09, 'triangle', sfx)), cot: t => { voice(620, t, .06, .08, 'square', sfx); voice(760, t + .1, .12, .08, 'square', sfx); }
  };
  function nz(t, v, f, d, type = 'bandpass') { const s = ac.createBufferSource(), g = ac.createGain(), l = ac.createBiquadFilter(); s.buffer = noise; l.type = type; l.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(l); l.connect(g); g.connect(sfx); s.start(t, Math.random() * .3, d + .05); }
  return {
    init() {
      if (ac) { ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : .8; const cp = ac.createDynamicsCompressor(); master.connect(cp); cp.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .62; sfx = ac.createGain(); sfx.gain.value = .85; mus.connect(master); sfx.connect(master);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      rev = ac.createConvolver(); const ir = ac.createBuffer(2, ac.sampleRate * 1.6, ac.sampleRate); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 3); } rev.buffer = ir; const w = ac.createGain(); w.gain.value = .22; mus.connect(rev); sfx.connect(rev); rev.connect(w); w.connect(master); timer = setInterval(tick, 90);
    },
    musique(n) { if (cur === n) return; cur = n; step = 0; if (ac) { mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setTargetAtTime(0, ac.currentTime, .06); mus.gain.setTargetAtTime(.62, ac.currentTime + .28, .05); next = ac.currentTime + .3; } },
    joue(n) { if (ac && !muted && ac.state === 'running') try { FX[n](ac.currentTime); } catch (e) { } },
    coupe(v) { muted = v; if (master) master.gain.value = v ? 0 : .8; }, get muet() { return muted; }
  };
})();
