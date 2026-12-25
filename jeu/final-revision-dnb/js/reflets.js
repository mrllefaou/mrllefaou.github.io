'use strict';
/* ---------- Les reflets, en option (OPT.reflets, coupés par défaut) ----------
   Le décor est dessiné une deuxième fois, vu de l'autre côté du sol, puis posé sur lui comme un miroir. Cela ne marche que sur un sol plat.
   Pour en ajouter ailleurs : une ligne dans ZONES_REFLETS. Cela coûte environ un tiers de temps d'image en plus, d'où l'option.
     h : hauteur du sol · r : zone brillante [x0, z0, x1, z1] · f : force, de 0 à 1 · flou, onde : netteté et vaguelettes
     mode : 0 sol ciré, 1 flaques sur les pavés, 2 lac ovale · tapis : bande qui reste mate */
const ZONES_REFLETS = {
  ext: () => ({ h: .43, r: [-54, -20, -8, 20], f: Meteo.C === PLUIE ? .8 * Meteo.f : 0, flou: 1.2, onde: .0016, mode: 1 }), // les pavés de Croustillac, quand il pleut
  musee: () => ({ h: .02, r: [-32, dz10 + 32, 32, dz10 + 62], f: .5, flou: 1.6, onde: 0, mode: 0, tapis: [-2.2, dz10 + 17, 2.2, dz10 + 35.5] }),
  grottes: () => { const [x, z, a, b] = LG11.lac; return { h: .36, r: [x - a - 1.6, z + dz11 - b - 1.6, x + a + 1.6, z + dz11 + b + 1.6], f: .7, flou: .7, onde: .004, mode: 2 }; },
  hall12: () => { const x = XP12.hall12; return { h: .02, r: [x - 9, -8.4, x + 9, 10], f: .5, flou: 1.6, onde: 0, mode: 0, tapis: [x - 1.7, -20, x + 1.7, 20] }; }
};
const Miroir = {
  k: .6, // finesse du reflet par rapport à l'écran
  init() {
    const v4 = () => ({ value: new THREE.Vector4() }), n = v => ({ value: v }); this.cam = new THREE.PerspectiveCamera();
    this.u = { t: n(null), M: n(new THREE.Matrix4()), px: n(new THREE.Vector2()), f: n(0), flou: n(0), onde: n(0), mode: n(0), tapis: v4(), r: v4(), uT: TIME };
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: 'attribute float plat;varying float vP;varying vec4 q;varying vec3 w;uniform mat4 M;void main(){vP=plat;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=M*p;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `varying float vP;varying vec4 q;varying vec3 w;uniform sampler2D t;uniform vec2 px;uniform float f,flou,onde,mode,uT;uniform vec4 tapis,r;
      float ha(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float br(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(ha(i),ha(i+vec2(1,0)),q.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),q.x),q.y);}
      void main(){
        if(w.x>tapis.x&&w.x<tapis.z&&w.z>tapis.y&&w.z<tapis.w)discard;
        float k=1.;vec2 m=(w.xz-(r.xy+r.zw)*.5)/((r.zw-r.xy)*.5);
        if(mode>1.5){if(length(m)>1.)discard;}
        else if(mode>.5){float b=br(w.xz*.5)*.65+br(w.xz*1.6)*.35;k=.3+.7*smoothstep(.44,.54,b);m=abs(m);k*=1.-smoothstep(.9,1.,max(m.x,m.y));}
        vec2 s=q.xy/q.w;s+=onde*vec2(sin(w.x*3.1+w.z*2.3+uT*1.6)+sin(w.z*6.3-uT*1.1),sin(w.z*5.1-w.x*.9+uT*1.3));
        vec4 c=texture2D(t,s)*.28;vec2 d=px*flou;
        c+=(texture2D(t,s+vec2(0.,1.5)*d)+texture2D(t,s-vec2(0.,1.5)*d)+texture2D(t,s+vec2(1.,.4)*d)+texture2D(t,s-vec2(1.,.4)*d))*.18;
        float fr=.62+.38*pow(1.-normalize(cameraPosition-w).y,1.5);
        float a=clamp(c.a,0.,1.);gl_FragColor=vec4(c.rgb/max(a,.01),f*k*fr*a*vP);
      }` });
    this.sol = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.sol.frustumCulled = false; this.sol.renderOrder = .5; this.sol.visible = false; scene.add(this.sol);
  },
  /* La feuille posée sur le sol. En ville, elle s'efface là où le terrain n'est pas à plat. */
  pose(z, o) {
    if (this.z === z) return; this.z = z; const [a, b, c, d] = o.r, v = z === 'ext', g = new THREE.PlaneGeometry(c - a, d - b, v ? 92 : 1, v ? 80 : 1); g.rotateX(-Math.PI / 2); g.translate((a + c) / 2, o.h, (b + d) / 2);
    const P = g.attributes.position, m = new Float32Array(P.count); for (let i = 0; i < m.length; i++) m[i] = v ? 1 - smooth(.05, .1, Math.abs(ground(P.getX(i), P.getZ(i)) + .06 - o.h)) : 1; g.setAttribute('plat', new THREE.BufferAttribute(m, 1)); this.sol.geometry.dispose(); this.sol.geometry = g;
  },
  libere() { if (this.rt) { this.rt.dispose(); this.rt = null; } },
  /* Remplace R3.render dans draw() */
  rend(sc, ca, F) {
    const Z = OPT.reflets && sc === scene && G.mode === 'map' && ZONES_REFLETS[G.zone], o = Z && Z(); if (!o) { this.libere(); return R3.render(sc, ca); }
    const [a, b, d, e] = o.r; if (o.f < .02 || cp.x < a - 16 || cp.x > d + 16 || cp.z < b - 12 || cp.z > e + 20) return R3.render(sc, ca); // rien de brillant à l'écran
    if (!this.mat) this.init(); this.pose(G.zone, o); const U = this.u, S = this.sol, c = this.cam, t = R3.getDrawingBufferSize(new THREE.Vector2()).multiplyScalar(this.k).floor();
    if (!this.rt || this.rt.width !== t.x || this.rt.height !== t.y) { this.libere(); this.rt = new THREE.WebGLRenderTarget(t.x, t.y); }
    ca.updateMatrixWorld(); const p = new V3().setFromMatrixPosition(ca.matrixWorld), v = new V3(0, 0, -1).transformDirection(ca.matrixWorld).add(p); p.y = 2 * o.h - p.y; v.y = 2 * o.h - v.y;
    c.position.copy(p); c.up.set(0, 1, 0).transformDirection(ca.matrixWorld); c.up.y *= -1; c.lookAt(v); c.far = ca.far; c.updateMatrixWorld(); c.projectionMatrix.copy(ca.projectionMatrix);
    U.M.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    /* plan de coupe : rien de ce qui est sous le sol n'entre dans le reflet */
    const P = new THREE.Plane().setFromNormalAndCoplanarPoint(new V3(0, 1, 0), new V3(0, o.h + .01, 0)).applyMatrix4(c.matrixWorldInverse), C = new THREE.Vector4(P.normal.x, P.normal.y, P.normal.z, P.constant), E = c.projectionMatrix.elements, Q = new THREE.Vector4((Math.sign(C.x) + E[8]) / E[0], (Math.sign(C.y) + E[9]) / E[5], -1, (1 + E[10]) / E[14]);
    C.multiplyScalar(2 / C.dot(Q)); E[2] = C.x; E[6] = C.y; E[10] = C.z + 1; E[14] = C.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    // Dans le reflet : ni contours, ni pluie, ni repères « ! ». Le vide autour d'une salle reste transparent.
    const cache = [OUT, OUTW, OUTP, arrow, Meteo.im, ...Marques.sprites.values()].filter(m => m && m.visible), fond = sc.background, k = F.m.uniforms.k; cache.forEach(m => { m.visible = false; }); if (o.mode !== 1) sc.background = null; k.value *= this.k;
    R3.setRenderTarget(this.rt); R3.render(sc, c); R3.setRenderTarget(null); cache.forEach(m => { m.visible = true; }); sc.background = fond; k.value /= this.k;
    U.t.value = this.rt.texture; U.px.value.set(1 / t.x, 1 / t.y).multiplyScalar(t.y / 430); for (const k of ['f', 'flou', 'onde']) U[k].value = o[k]; U.mode.value = o.mode; U.tapis.value.set(...(o.tapis || [0, 0, 0, 0])); U.r.value.set(...o.r);
    R3.shadowMap.autoUpdate = false; S.visible = true; R3.render(sc, ca); S.visible = false; R3.shadowMap.autoUpdate = true; // les ombres viennent d'être calculées
  }
};
/* Proposés avant une nouvelle partie, après la difficulté. Renvoie faux si l'on revient en arrière. */
async function choixReflets(page, w) {
  page('Des reflets dans le décor ?', `<p class="desc">C’est facultatif, et ça ne change rien aux questions ni aux combats. Tu pourras changer quand tu veux dans Options.</p>`);
  const k = await choose(el('div', 'list niveaux', '', w), [{ html: '<span><b>Sans reflets</b><small>Le jeu est le plus fluide possible.</small></span>' }, { html: `<span><b>Avec reflets</b><small>Les pavés mouillés, le marbre et l’eau reflètent le décor, dans certains lieux. ${LEGER ? 'Sur un téléphone ou une tablette, le jeu peut ralentir et la batterie se vider plus vite.' : 'Le jeu peut ralentir sur un ordinateur peu puissant.'}</small></span>` }, { html: '<span>Retour</span>' }], { start: OPT.reflets ? 1 : 0 });
  if (k < 0 || k > 1) return false; OPT.reflets = k; appliqueOptions(); return true;
}
