'use strict';
/* ---------- L'encre noire du Comité ----------
   Chaque membre du Comité porte une goutte d'encre noire. À la moitié de sa vie, elle le recouvre :
   cornes, crocs, yeux qui brûlent, ailes, musique plus dure, et plus aucune plaisanterie. Battu, il redevient lui-même.
   La forme démoniaque de « nom » s'appelle « nomD » (fichiers perso). demon : { corne: [bas, pointe], forme, aile, braise }.
   Chaque forme de corne n'appartient qu'à un seul boss. VOIX donne ce que l'encre lui souffle
   (son défaut et sa peur, trame « D'où vient l'encre »), MENACES ce qu'il dit une fois possédé. */
const CORNES = {
  /* Narcisse : une lyre, parfaitement symétrique */
  lyre: s => [[[s * .26, HC + .3, .04], [s * .5, HC + .5, .06], [s * .5, HC + .78, .04], [s * .3, HC + .98, 0], [s * .34, HC + 1.2, -.04], [s * .52, HC + 1.34, -.04]]],
  /* Hypoténie : deux équerres, pliées à angle droit */
  equerre: s => [[[s * .26, HC + .3, .02], [s * .27, HC + .5, .02], [s * .27, HC + .84, .02], [s * .29, HC + .9, .02], [s * .35, HC + .92, .02], [s * .6, HC + .92, .02], [s * .84, HC + .92, .02]]],
  /* Barnabé : deux parenthèses */
  parenthese: s => [[[s * .3, HC + .24, .06], [s * .56, HC + .4, .04], [s * .66, HC + .7, .02], [s * .5, HC + .98, .02], [s * .38, HC + 1.06, .02]]],
  /* Cosima : deux longues cornes penchées du même côté */
  pente: s => [[[s * .24, HC + .34, .04], [s * .3 + .1, HC + .6, -.02], [s * .34 + .3, HC + .86, -.1], [s * .36 + .56, HC + 1.02, -.16]]],
  /* Moyenne : deux cornes de bélier, exactement égales */
  belier: s => [[[s * .3, HC + .26, .02], [s * .56, HC + .36, -.12], [s * .74, HC + .14, -.12], [s * .7, HC - .12, .06], [s * .54, HC - .1, .22], [s * .56, HC + .04, .28]]],
  /* Médiane : une seule corne, au milieu */
  milieu: s => s < 0 ? [] : [[[0, HC + .34, .22], [0, HC + .62, .32], [0, HC + .9, .3], [0, HC + 1.1, .2]]]
};
function demonise(c, M, haut, w) {
  const D = c.o.demon, C = [].concat(D.corne), bas = C[0], bout = C[1] || css2(bas, '#ffffff', .4), L = [], R = D.r || .085;
  for (const s of [-1, 1]) {
    for (const P of CORNES[D.forme](s)) {
      L.push(part(tube(P, R, u => Math.max(.04, 1 - Math.pow(u, 1.5)), 26), [bas, bout], { k: 2 }));
      const k = new THREE.CatmullRomCurve3(P.map(p => new V3(...p))); for (const u of [.12, .26, .4]) { const q = k.getPoint(u), t = k.getTangent(u), m = new THREE.TorusGeometry(R * (1 - Math.pow(u, 1.5)) + .004, .013, 8, 18); m.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), t))); L.push(part(m, css2(bas, '#000000', .35), { p: [q.x, q.y, q.z] })); }
    }
    if (!c.o.hat) L.push(part(tube([[s * .4, HC - .02, -.02], [s * .52, HC + .06, -.06], [s * .66, HC + .2, -.12]], .07, u => 1 - u * .96, 12), c.o.skin, { s: [1, 1, 1], k: 3 })); // oreilles pointues
  }
  c.head.add(M(L));
  /* Ailes déchirées : trois doigts et une toile tendue entre eux */
  const ailes = !D.aile ? [] : [-1, 1].map(s => {
    const g = new THREE.Group(), F = [[.92, .56], [1.06, .06], [.78, -.34], [.3, -.42]], S = new THREE.Shape(); S.moveTo(0, .1); S.lineTo(F[0][0], F[0][1]); F.slice(1).forEach(([x, y], i) => { const [a, b] = F[i]; S.quadraticCurveTo((a + x) / 2 * .74, (b + y) / 2 * .74, x, y); }); S.lineTo(0, -.12); S.closePath();
    g.add(M([part(new THREE.ExtrudeGeometry(S, { depth: .02, bevelEnabled: false, curveSegments: 6 }), [css2(D.aile, '#000000', .45), D.aile]), ...F.slice(0, 3).map(([x, y]) => part(tube([[0, 0, .01], [x * .5, y * .5 + .07, .02], [x, y, .01]], .032, u => 1 - u * .7, 10), bas)), part(tube([[F[0][0], F[0][1], .01], [F[0][0] + .06, F[0][1] + .1, .01], [F[0][0] + .03, F[0][1] + .2, .01]], .035, u => 1 - u * .95, 8), bout)]));
    g.position.set(s * .12 * w, haut - .16, -.27 * w); g.scale.set(s * (D.envergure || 1), D.envergure || 1, 1); c.body.add(g); return g;
  });
  /* Des braises d'encre tournent autour de lui */
  const N = seeded(D.forme.length * 31), braises = [0, 1].map(k => { const g = mesh(Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283 + N(), r = .62 + N() * .3; return part(new THREE.OctahedronGeometry(.028 + N() * .03), D.braise, { p: [Math.cos(a) * r, .15 + N() * 1.25, Math.sin(a) * r] }); }), { mat: toonMat({ emissive: D.braise, emissiveIntensity: .7 }), receive: false, outline: false }); c.root.add(g); return g; });
  const maj = c.update; c.update = dt => {
    maj(dt); const ko = c.pose === 'ko' || c.pose === 'hurt', b = c.pose === 'swing' || c.pose === 'wind' || c.pose === 'angry' ? .5 : .16;
    ailes.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.y = s * ((ko ? 1.15 : .28) + Math.sin(c.t * (b > .2 ? 11 : 2.2)) * b); });
    braises.forEach((g, i) => { g.visible = !ko; g.rotation.y = c.t * (i ? -.7 : .9); g.position.y = Math.sin(c.t * 1.4 + i * 2) * .12; });
  };
}
const VOIX = {
  narcisse: 'Donne-moi ton visage. Je le rendrai parfait.',
  hypotenie: 'Tiens-toi droite. Avec moi, tu ne tomberas plus jamais.',
  barnabe: 'Fais-les taire. Personne ne relira tes fautes.',
  cosima: 'Monte. D’en haut, personne ne verra que tu as peur.',
  moyenne: 'Notez-les. Ainsi, personne ne vous notera.'
};
/* Deux voix à la fois : la même phrase, décalée */
const double = s => `<span class="voixdouble" data-v="« ${s} »">« ${s} »</span>`;
const MENACES = {
  narcisse: '« Regardez bien. Bientôt, il n’y aura plus que moi. »',
  hypotenie: '« Tout ce qui penche finit par tomber. Vous aussi. »',
  barnabe: '« Je ferme la parenthèse. Et vous êtes dedans. »',
  cosima: '« Vous tombez déjà. Vous ne l’avez pas encore senti. »',
  moyenne: '« Votre note est tombée. Vous aussi. »'
};
/* La lumière de l'arène baisse et rougit ; tout revient à la fin du combat, ou si on recommence */
Battle.eclipse = function (on) { const s = this.scene; $('battle').classList.toggle('encre', on); if (s) s.traverse(o => { if (!o.isLight) return; const m = o.userData; if (on && !m.jour) { m.jour = [o.intensity, o.color.getHex()]; tween(.8, u => { if (m.jour) { o.intensity = m.jour[0] * (1 - .3 * u); o.color.setHex(m.jour[1]).lerp(new THREE.Color('#ff8a9a'), .42 * u); } }); } else if (!on && m.jour) { o.intensity = m.jour[0]; o.color.setHex(m.jour[1]); m.jour = null; } }); };
Battle.encreNoire = async function () {
  const L = this.units.filter(u => u.side && !u.encre && (CAST[u.kind + 'D'] || MONSTRES[u.kind + 'D'])), V = L.filter(u => u.hp > 0), som = k => L.reduce((a, u) => a + Math.max(0, u[k]), 0); if (!V.length || som('hp') > som('hpMax') / 2) return;
  const s = this.scene, noir = ['#120818', '#2a1438', '#5a0f22']; for (const u of V) { this.ouvreParentheses(u, 1); this.descend(u); u.encre = 1; u.model.pose = 'hurt'; }
  Son.musique('sombre'); Son.joue('boum'); this.msg('Une goutte d’encre noire coule sur ses mains.'.replace('ses', V.length > 1 ? 'leurs' : 'ses')); this.eclipse(true);
  await tween(1.5, u => { if (Math.random() < .8) for (const v of V) { const p = v.model.root.position; s.fx.burst(new V3(p.x, p.y + .2 + u * 2, p.z), { n: 5, color: noir, s: .7, speed: 1.4, up: 2.4, g: -1, life: 1, spread: .8 }); } });
  this.msg(double(VOIX[V[0].kind === 'mediane' ? 'moyenne' : V[0].kind])); Son.joue('ko'); await wait(2.8);
  this.flash('#1a0420', .9); Son.joue('explosion'); Son.musique('demon');
  for (const u of V) { const v = u.model, m = makeAny(u.kind + 'D'), r = m.root; r.position.copy(v.root.position); r.rotation.copy(v.root.rotation); s.remove(v.root); libere(v.root); s.add(r); u.model = m; this.clones = null; m.pose = 'angry'; u.atk *= 1.06; u.mag *= 1.06; s.fx.burst(new V3(r.position.x, r.position.y + 1.5, r.position.z), { n: 60, color: [...noir, m.o.demon.braise], s: .8, speed: 6, up: 3 }); }
  { const t = MENACES[V[0].kind] || MENACES.moyenne; this.msg(double(t.slice(2, -2))); } await wait(2.6); for (const u of V) if (u.hp > 0) u.model.pose = u.rest(); this.msg(); this.status();
};
/* Après le combat, l'encre quitte le vaincu */
async function encrePart(...N) { Son.joue('sort'); await tween(1, u => { if (Math.random() < .7) for (const n of N) { const p = n.model.root.position; fx.burst(new V3(p.x, p.y + 1 + u, p.z), { n: 5, color: ['#120818', '#2a1438', '#5a0f22'], s: .5, speed: 1.2, up: 3, g: -1, life: .9, spread: .6 }); } }); }
