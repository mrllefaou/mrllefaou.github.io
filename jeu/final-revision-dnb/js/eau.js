'use strict';
/* ---------- Les caustiques : la lumière qui danse au fond de l'eau ----------
   C'est un vrai calcul d'optique. Une nappe de vagues est découpée en petites mailles. Chaque maille laisse passer un paquet de lumière, dévié selon la pente de l'eau.
   Là où les paquets se resserrent, la maille devient plus petite et le fond plus clair : c'est ce qui dessine les filets de lumière.
   Le résultat est une image carrée qui se répète sans raccord. Elle est calculée une seule fois par image, et seulement si de l'eau est à l'écran ; toutes les eaux du jeu s'en servent.
     caustiques(mesh, o)  ajoute la lumière à une eau en MeshBasicMaterial
     nappeCaustique(r, o) un disque de lumière à poser sur une eau déjà peinte (fontaines), ou un rectangle si r est [largeur, profondeur]
     o : t taille du motif · f force · p profondeur de l'eau · c couleur de la lumière */
const EAU_GLSL = `uniform sampler2D cauT;uniform float cauJ;
float caustique(vec2 p,float t){
  float a=texture2D(cauT,p/t).r;vec2 q=vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8);
  float v=.5+.5*sin(q.x*.43+1.3*sin(q.y*.31)),l=smoothstep(.2,.62,a)+.55*smoothstep(.62,.95,a);
  return l*(.5+.5*v)*cauJ;
}
vec2 fondEau(vec3 w,float p){vec3 v=normalize(w-cameraPosition);return w.xz+refract(v,vec3(0.,1.,0.),.75).xz/.8*p;}
`;
const Eau = {
  T: { value: null }, J: { value: 1 }, vu: false, pas: 0,
  init() {
    const n = LEGER ? 72 : 128, N = LEGER ? 256 : 512, g = new THREE.PlaneGeometry(1.5, 1.5, n, n); // la nappe déborde du carré : la lumière qui sort d'un côté rentre par l'autre
    this.rt = new THREE.WebGLRenderTarget(N, N, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, depthBuffer: false }); this.T.value = this.rt.texture;
    /* Les vagues : nombre d'ondes entier dans chaque sens (pour le raccord), et vitesse d'une vraie vague, en racine du nombre d'ondes */
    const V = [[2, 1, .22], [-2, 2, .2], [0, -3, .2], [3, -2, .15], [-3, -2, .15], [1, 4, .12], [5, 1, .09], [-4, 3, .09], [-2, -6, .06]];
    const m = new THREE.ShaderMaterial({
      uniforms: { uT: TIME }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, extensions: { derivatives: true },
      vertexShader: `varying vec2 a;uniform float uT;void main(){vec2 p=position.xy+.5,d=vec2(0.);float f;a=p;
        ${V.map(([x, y, h], i) => { const k = Math.hypot(x, y); return `f=6.28318*dot(vec2(${x}.,${y}.),p)-uT*${(.95 * Math.sqrt(k)).toFixed(4)}+${(i * 2.4).toFixed(1)};d+=vec2(${(x / k).toFixed(4)},${(y / k).toFixed(4)})*${(h * .115).toFixed(5)}*cos(f);`; }).join('\n')}
        gl_Position=vec4((p-d)*2.-1.,0.,1.);}`,
      /* a est la place de la lumière à la surface : l'aire traversée par un pixel du fond donne la clarté */
      fragmentShader: `varying vec2 a;void main(){vec2 x=dFdx(a),y=dFdy(a);gl_FragColor=vec4(vec3(abs(x.x*y.y-x.y*y.x)*${N * N}.*.16),1.);}`
    });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(o); this.cam = new THREE.Camera();
  },
  /* Appelé avant de dessiner : ne fait rien si aucune eau n'était à l'écran. Sur téléphone, une image sur deux. */
  maj() {
    if (!this.vu) return; this.vu = false; if (LEGER && this.pas++ % 2) return; if (!this.rt) this.init();
    this.J.value = G.mode === 'map' && dehors(G.zone) && Meteo.C ? 1 - .6 * Meteo.f : 1; // moins de soleil, moins de filets de lumière
    const c = R3.getClearColor(new THREE.Color()), a = R3.getClearAlpha(); R3.setClearColor(0, 0); R3.setRenderTarget(this.rt); R3.render(this.sc, this.cam); R3.setRenderTarget(null); R3.setClearColor(c, a);
  },
  voit() { Eau.vu = true; }
};
function compileEau(s) {
  const o = this.userData.eau; Object.assign(s.uniforms, { cauT: Eau.T, cauJ: Eau.J, cauO: { value: new THREE.Vector3(o.t || 7, o.f || .5, o.p || 0) }, cauC: { value: new THREE.Color(o.c || '#ffffff') } });
  s.vertexShader = 'varying vec3 vEau;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvEau=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader = 'varying vec3 vEau;uniform vec3 cauO,cauC;\n' + EAU_GLSL + s.fragmentShader.replace('#include <fog_fragment>', 'gl_FragColor.rgb+=cauC*cauO.y*caustique(fondEau(vEau,cauO.z),cauO.x);\n#include <fog_fragment>');
}
function caustiques(m, o = {}) { m.material.userData.eau = o; m.material.onBeforeCompile = compileEau; m.onBeforeRender = Eau.voit; return m; }
function nappeCaustique(r, o = {}) {
  const m = new THREE.Mesh(Array.isArray(r) ? new THREE.PlaneGeometry(...r) : new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  m.rotation.x = -Math.PI / 2; return caustiques(m, Object.assign({ t: 2.6, f: .5 }, o));
}
