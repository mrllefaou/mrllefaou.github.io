'use strict';
/* ---------- Outils, matériaux cel shading, géométrie fusionnée, particules ---------- */
const V3 = THREE.Vector3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const dampAngle = (a, b, k, dt) => { let d = (b - a + Math.PI) % (Math.PI * 2); if (d < 0) d += Math.PI * 2; return a + (d - Math.PI) * (1 - Math.exp(-k * dt)); };
const CALME_SYSTEME = matchMedia('(prefers-reduced-motion: reduce)').matches; let CALM = CALME_SYSTEME; // sans secousses ; voir aussi les options (sauvegarde.js)
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const TIME = { value: 0 };
/* Téléphone ou tablette : Safari ferme la page si le jeu prend trop de mémoire */
const LEGER = matchMedia('(pointer: coarse)').matches, OMBRE = LEGER ? 1024 : 2048;

/* Dégradé à paliers doux : c'est lui qui donne le rendu « cel shading lisse » */
const gradientMap = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 1;
  const x = c.getContext('2d');
  for (let i = 0; i < 128; i++) {
    const t = i / 127, v = .38 + .34 * smooth(.47, .52, t) + .28 * smooth(.70, .75, t);
    x.fillStyle = `rgb(${v * 255 | 0},${v * 255 | 0},${v * 255 | 0})`; x.fillRect(i, 0, 1, 1);
  }
  const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
})();

/* Même idée pour les personnages, avec un seul palier franc */
const gradientNet = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 1; const x = c.getContext('2d');
  for (let i = 0; i < 64; i++) { const v = 255 * smooth(.5, .54, i / 63) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, 0, 1, 1); }
  const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
})();

const RIM = 'float rimV=1.-max(dot(normalize(normal),normalize(vViewPosition)),0.);outgoingLight+=diffuseColor.rgb*smoothstep(.64,.74,rimV)*.2;\n';
const WIND = 'float wq=sin(uT*1.7+instanceMatrix[3].x*.7+instanceMatrix[3].z*.5)*.035*max(position.y,0.);';
function compileToon(s) {
  s.fragmentShader = s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight', RIM + 'gl_FragColor = vec4( outgoingLight');
}
function compileWind(s) {
  s.uniforms.uT = TIME;
  s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + WIND + 'transformed.x+=wq;');
  s.fragmentShader = s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight', RIM + 'gl_FragColor = vec4( outgoingLight');
}
function toonMat(o = {}) {
  const wind = o.wind; delete o.wind;
  const m = new THREE.MeshToonMaterial(Object.assign({ vertexColors: true, gradientMap }, o));
  m.onBeforeCompile = wind ? compileWind : compileToon; return m;
}
/* Contour : coque inversée, d'épaisseur presque constante à l'écran */
function outlineMat(wind, t = .03, trait = 'mix(vC*.32,vec3(.16,.09,.24),.55)') {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, fog: true, defines: wind ? { WIND: 1 } : {},
    uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uT: TIME, t: { value: t } }),
    vertexShader: `attribute vec3 aSN;attribute vec3 color;varying vec3 vC;uniform float t;uniform float uT;
      #include <fog_pars_vertex>
      void main(){vec4 p=vec4(position,1.);vec3 n=aSN;vC=color;
      #ifdef USE_INSTANCING
        #ifdef WIND
          ${WIND} p.x+=wq;
        #endif
        p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
      #endif
      vec4 mvPosition=modelViewMatrix*p;
      mvPosition.xyz+=normalize(normalMatrix*n)*t*clamp(-mvPosition.z/15.,.35,2.6);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying vec3 vC;
      #include <fog_pars_fragment>
      void main(){gl_FragColor=vec4(${trait},1.);
      #include <fog_fragment>
      }`
  });
}
/* Personnages : deux aplats nets, ombre teintée (jamais grise), reflets dessinés.
   aK dit de quelle matière est la pièce : 0 tissu, 1 cheveux, 2 métal, 3 peau du visage */
const PERSO = `{
  vec3 bC=diffuseColor.rgb;float dl=max(directionalLights[0].color.r,.001),lum=max(max(bC.r,max(bC.g,bC.b)),.001);
  float v=clamp(max(reflectedLight.directDiffuse.r,max(reflectedLight.directDiffuse.g,reflectedLight.directDiffuse.b))/(lum*dl),0.,1.);
  vec3 N=normalize(normal),V=normalize(vViewPosition),L=directionalLights[0].direction;
  vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
  float lit=smoothstep(.5,.6,v);
  if(vK>2.5)lit=smoothstep(-.34,-.29,dot(N,normalize(L+vec3(0.,0.,.55))));
  vec3 amb=ambientLightColor+hemisphereLights[0].skyColor*.98,sh=pow(bC,vec3(1.3))*vec3(.84,.77,.93);
  if(vK>2.5)sh=bC*vec3(.95,.79,.8);
  vec3 c=mix(sh,bC,lit)*(amb+directionalLights[0].color*.86);
  if(vK>.5&&vK<1.5){float h=dot(N,normalize(up*1.15+V*.75+L*.35));c+=(bC*.24+.05)*smoothstep(.955,.968,h)*(.35+.65*lit);}
  if(vK>1.5&&vK<2.5){float h=dot(N,normalize(L+V));c+=vec3(.5)*smoothstep(.93,.945,h);c*=1.-.16*(1.-smoothstep(.02,.1,abs(dot(N,up)+.12)));}
  float rim=1.-max(dot(N,V),0.);c+=bC*.17*smoothstep(.7,.75,rim)*lit*step(vK,2.5);
  outgoingLight=c+totalEmissiveRadiance;
}
`;
function compilePerso(s) {
  s.vertexShader = 'attribute float aK;varying float vK;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=aK;');
  s.fragmentShader = 'varying float vK;\n' + s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight', PERSO + 'gl_FragColor = vec4( outgoingLight');
}
function persoMat() { const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradientNet }); m.onBeforeCompile = compilePerso; return m; }

const TOON = toonMat(), TOONW = toonMat({ wind: true, side: THREE.DoubleSide }), OUT = outlineMat(false), OUTW = outlineMat(true);
const OUTP = outlineMat(false, .021, 'mix(vC*vC*.42,vec3(.17,.08,.2),.5)'); // trait plus fin et teinté pour les personnages

/* ---------- Primitives ---------- */
const v2 = a => new THREE.Vector2(a[0], a[1]);
const sph = (r = 1, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b);
const cyl = (a, b, h, s = 18) => new THREE.CylinderGeometry(a, b, h, s);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
function lathe(pts, seg = 20, curve = true) {
  const p = curve ? new THREE.SplineCurve(pts.map(v2)).getPoints(pts.length * 4).map(q => new THREE.Vector2(Math.max(q.x, 0), q.y)) : pts.map(v2);
  return new THREE.LatheGeometry(p, seg);
}
const capsule = (r, l, seg = 12) => { // de y=0 vers le bas
  const p = []; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p.push([Math.sin(a) * r, -l - Math.cos(a) * r]); }
  for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
  return lathe(p, seg, false);
};
function rbox(w, h, d, r = .08) {
  const g = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5), P = g.attributes.position, N = g.attributes.normal, S = [w, h, d];
  r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
  const p = [0, 0, 0], n = [0, 0, 0];
  for (let i = 0; i < P.count; i++) {
    const c = [P.getX(i), P.getY(i), P.getZ(i)]; let l = 0;
    for (let k = 0; k < 3; k++) {
      const q = Math.round((c[k] + .5) * 5), H = S[k] / 2;
      const v = [-H, -H + r * .45, -H + r, H - r, H - r * .45, H][q], inn = clamp(v, -H + r, H - r);
      p[k] = inn; n[k] = v - inn; l += n[k] * n[k];
    }
    l = Math.sqrt(l) || 1;
    P.setXYZ(i, p[0] + n[0] / l * r, p[1] + n[1] / l * r, p[2] + n[2] / l * r); N.setXYZ(i, n[0] / l, n[1] / l, n[2] / l);
  }
  return g;
}
/* Tube effilé : mèches de cheveux, moustaches, cornes */
function tube(pts, r, taper = u => Math.pow(1 - u, .7), seg = 10, rad = 8) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), g = new THREE.TubeGeometry(c, seg, r, rad, false);
  const P = g.attributes.position, U = g.attributes.uv, v = new V3(), q = new V3();
  for (let i = 0; i < P.count; i++) { const u = U.getX(i); c.getPointAt(u, q); v.fromBufferAttribute(P, i).sub(q).multiplyScalar(Math.max(taper(u), .02)).add(q); P.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
function deform(g, f) {
  const P = g.attributes.position, v = new V3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); f(v, i); P.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
/* Forme bosselée (feuillages, rochers, nuages) */
function blob(r, amp, seed, det = 3) {
  const g = new THREE.IcosahedronGeometry(r, det), P = g.attributes.position, v = new V3();
  const N = g.attributes.normal;
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const n = v.clone().normalize();
    const k = 1 + amp * (Math.sin(n.x * 5 + seed) * Math.sin(n.y * 4.3 + seed * 2) + .6 * Math.sin(n.z * 6 + seed * 3));
    P.setXYZ(i, v.x * k, v.y * k, v.z * k); N.setXYZ(i, n.x, n.y, n.z);
  }
  return g;
}
const part = (geo, color, o = {}) => ({ geo, color, o });
const _m = new THREE.Matrix4(), _n = new THREE.Matrix3(), _c = new THREE.Color(), _c2 = new THREE.Color(), _cA = new THREE.Color();
/* Fusionne une liste de pièces colorées en une seule géométrie (1 seul draw call).
   Les sommets partagés ne sont stockés qu'une fois, et normales et couleurs sur peu d'octets : sur téléphone, la mémoire est comptée. */
function merge(list) {
  let nv = 0, ni = 0; for (const { geo } of list) { nv += geo.attributes.position.count; ni += geo.index ? geo.index.count : geo.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Int16Array(nv * 4), col = new Uint8Array(nv * 4), sn = new Int8Array(nv * 4), K = list.some(p => p.o.k), kd = K ? new Uint8Array(nv * 4) : null, idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), v = new V3(); let b = 0, f = 0;
  for (const { geo, color, o } of list) {
    const P = geo.attributes.position, N = geo.attributes.normal, I = geo.index, n = P.count, m = I ? I.count : n, map = new Map(), keys = new Array(n), use = I ? new Uint8Array(n) : null;
    for (let i = 0; i < m; i++) idx[f++] = b + (I ? I.getX(i) : i); if (I) for (let i = 0; i < m; i++) { const k = I.getX(i); if (use[k] < 255) use[k]++; }
    for (let i = 0; i < n; i++) {
      const k = Math.round(P.getX(i) * 500) + '_' + Math.round(P.getY(i) * 500) + '_' + Math.round(P.getZ(i) * 500), w = I ? use[i] : 1; keys[i] = k; let e = map.get(k); if (!e) map.set(k, e = [0, 0, 0]);
      e[0] += N.getX(i) * w; e[1] += N.getY(i) * w; e[2] += N.getZ(i) * w;
    }
    const s = o.s === undefined ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s, r = o.r || [0, 0, 0], p = o.p || [0, 0, 0];
    _m.compose(new V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new V3(...s)); _n.getNormalMatrix(_m);
    const grad = Array.isArray(color); let y0 = 1e9, y1 = -1e9; if (grad) { _cA.set(color[0]); _c2.set(color[1]); for (let i = 0; i < n; i++) { y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); } } else _c.set(color);
    for (let i = 0; i < n; i++, b++) {
      if (grad) _c.copy(_cA).lerp(_c2, (P.getY(i) - y0) / (y1 - y0 || 1));
      col[b * 4] = Math.round(_c.r * 255); col[b * 4 + 1] = Math.round(_c.g * 255); col[b * 4 + 2] = Math.round(_c.b * 255); col[b * 4 + 3] = 255; if (K) kd[b * 4] = o.k || 0;
      v.fromBufferAttribute(P, i).applyMatrix4(_m); pos[b * 3] = v.x; pos[b * 3 + 1] = v.y; pos[b * 3 + 2] = v.z;
      v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); nor[b * 4] = v.x * 32767; nor[b * 4 + 1] = v.y * 32767; nor[b * 4 + 2] = v.z * 32767;
      const e = map.get(keys[i]); v.set(e[0], e[1], e[2]).applyMatrix3(_n).normalize(); sn[b * 4] = Math.round((v.x || 0) * 127); sn[b * 4 + 1] = Math.round((v.y || 0) * 127); sn[b * 4 + 2] = Math.round((v.z || 0) * 127);
    }
  }
  const g = new THREE.BufferGeometry(), A = (n, a, k, norm) => g.setAttribute(n, new THREE.BufferAttribute(a, k, norm));
  A('position', pos, 3); A('normal', nor, 4, true); A('color', col, 4, true); A('aSN', sn, 4, true); if (K) A('aK', kd, 4); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); return g;
}
/* Rend à la carte graphique la place d'un modèle, d'un décor ou d'une scène. S'il revient à l'écran, three.js le renvoie tout seul. */
function libere(o, tout) { if (!o) return; o.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.isInstancedMesh) q.dispose(); if (q.isLight && q.shadow && q.shadow.map) { q.shadow.map.dispose(); q.shadow.map = null; } if (tout && q.material) [].concat(q.material).forEach(m => m.map && m.map.dispose()); }); if (tout && o.background && o.background.dispose) o.background.dispose(); }
/* Dessine une petite scène (portrait, aperçu) avec le moteur principal, puis la recopie dans son canevas */
function copieVue(vue, sc, c) {
  const w = vue.width, h = vue.height, r = R3.getPixelRatio(), t = R3.getSize(new THREE.Vector2()), D = R3.domElement; R3.setViewport(0, 0, w / r, h / r); R3.setScissor(0, 0, w / r, h / r); R3.setScissorTest(true); R3.render(sc, c); R3.setScissorTest(false); R3.setViewport(0, 0, t.x, t.y); vue.getContext('2d').drawImage(D, 0, D.height - h, w, h, 0, 0, w, h);
}
/* Sur téléphone, les grandes cartes peintes sont réduites */
function allege(cv, k = .5) { if (!LEGER) return cv; const c = document.createElement('canvas'); c.width = cv.width * k | 0; c.height = cv.height * k | 0; c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height); cv.width = cv.height = 0; return c; }
function mesh(list, { mat = TOON, outline = true, cast = true, receive = true, out = OUT } = {}) {
  const g = list.isBufferGeometry ? list : merge(list), m = new THREE.Mesh(g, mat);
  m.castShadow = cast; m.receiveShadow = receive;
  if (outline) { const o = new THREE.Mesh(g, out); o.isOutline = true; m.add(o); }
  return m;
}
function instanced(list, places, { wind = false, outline = true, cast = true, order = 0 } = {}) {
  if (!places.length) return new THREE.Group();
  const g = merge(list), grp = new THREE.Group(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const mk = (mat, isOut) => {
    const im = new THREE.InstancedMesh(g, mat, places.length); im.frustumCulled = false; im.renderOrder = order;
    places.forEach((p, i) => {
      const s = p.s || 1; e.set(p.rx || 0, p.ry || 0, p.rz || 0); q.setFromEuler(e);
      M.compose(new V3(p.x, p.y, p.z), q, new V3(s * (p.sx || 1), s * (p.sy || 1), s * (p.sx || 1))); im.setMatrixAt(i, M);
      if (!isOut) im.setColorAt(i, _c.set(p.c || '#ffffff'));
    });
    im.castShadow = cast && !isOut; im.receiveShadow = !isOut; grp.add(im);
  };
  mk(wind ? TOONW : TOON, false); if (outline) mk(wind ? OUTW : OUT, true);
  return grp;
}
function canvasTex(w, h, draw) { const c = document.createElement('canvas'), k = LEGER && Math.min(w, h) >= 900 ? .5 : 1, x = c.getContext('2d'); c.width = w * k; c.height = h * k; x.scale(k, k); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
const skyTex = (a, b, c) => canvasTex(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(.6, b); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, 0, w, h); });
const glowTex = canvasTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.4, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
function glow(color, s, op = .8) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); m.scale.setScalar(s); return m; }

/* ---------- Particules (ronds, étoiles, anneaux) ---------- */
class Particles {
  constructor(scene, max = 700) {
    this.max = max; this.p = []; const g = this.g = new THREE.BufferGeometry();
    this.a = { position: new Float32Array(max * 3), aC: new Float32Array(max * 4), aS: new Float32Array(max * 2) };
    g.setAttribute('position', new THREE.BufferAttribute(this.a.position, 3)); g.setAttribute('aC', new THREE.BufferAttribute(this.a.aC, 4)); g.setAttribute('aS', new THREE.BufferAttribute(this.a.aS, 2));
    this.m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { k: { value: 800 } },
      vertexShader: 'attribute vec4 aC;attribute vec2 aS;varying vec4 vC;varying float vS;uniform float k;void main(){vC=aC;vS=aS.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=aS.x*k/-m.z;}',
      fragmentShader: 'varying vec4 vC;varying float vS;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p);if(vS>1.5)d=abs(d-.78)*4.;else if(vS>.5){p=abs(p);d=pow(p.x,.5)+pow(p.y,.5);}if(d>1.)discard;gl_FragColor=vec4(mix(vC.rgb,vec3(1.),(1.-smoothstep(.0,.5,d))*.6),vC.a);}'
    });
    this.o = new THREE.Points(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 9; scene.add(this.o);
  }
  add(o) { if (this.p.length < this.max) this.p.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, life: 1, t: 0, s: .2, shape: 0, drag: 0 }, o)); }
  burst(pos, { n = 12, color = '#fff', speed = 3, up = 2, g = 7, s = .2, life = .6, shape = 0, spread = .2, drag = 1 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, 6.283), e = rand(-.4, 1), v = speed * rand(.5, 1);
      this.add({ x: pos.x + rand(-spread, spread), y: pos.y + rand(-spread, spread), z: pos.z + rand(-spread, spread), vx: Math.cos(a) * v * (1 - Math.abs(e) * .5), vz: Math.sin(a) * v * (1 - Math.abs(e) * .5), vy: e * v * .6 + up, g, s: s * rand(.6, 1.2), life: life * rand(.6, 1.1), shape, drag, c: new THREE.Color(Array.isArray(color) ? pick(color) : color) });
    }
  }
  update(dt) {
    this.p = this.p.filter(p => (p.t += dt) < p.life); const A = this.a;
    this.p.forEach((p, i) => {
      p.vy -= p.g * dt; const d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; if (p.g === 0) p.vy *= d;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const u = p.t / p.life;
      A.position.set([p.x, p.y, p.z], i * 3); A.aC.set([p.c.r, p.c.g, p.c.b, p.shape === 2 ? 1 - u : Math.min(1, (1 - u) * 3)], i * 4);
      A.aS.set([p.shape === 2 ? p.s * (.3 + u) : p.s * (u < .15 ? u / .15 : 1 - (u - .15) * .8), p.shape], i * 2);
    });
    this.g.setDrawRange(0, this.p.length); for (const k in A) this.g.attributes[k].needsUpdate = true;
  }
}

/* ---------- Temps de jeu : toutes les attentes passent par ici ---------- */
const Tw = {
  l: [], update(dt) { for (const t of this.l.slice()) { t.t += dt; const u = Math.min(1, t.t / t.d); t.f && t.f(t.e ? t.e(u) : u); if (u >= 1) { this.l.splice(this.l.indexOf(t), 1); t.r(); } } },
};
const tween = (d, f, e) => new Promise(r => Tw.l.push({ d: Math.max(d, .0001), f, e, t: 0, r }));
const wait = d => tween(d);
const E = { out: t => 1 - Math.pow(1 - t, 3), inn: t => t * t * t, io: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, back: t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2) };
