// Dibuja la simulación: cámara fija, cielo, patio, Luna, personaje y efectos.
import * as THREE from '../vendor/three.module.js';
import { makeKid, makeTrampoline, makeYard, makeGround, makeSkyDecor, makeStation, makeOrbitDecor, makeLogo, makeWorkshop, planetTexture, SKY as BASE_SKY } from './models.js';
import { makeGas, makeAlien, ALIEN_SKY } from './alien.js';
import { galaxyArt, FAR_SKY } from './galaxias.js';
import { PLACE_SKY, lookOf } from './obstaculos.js';
import './mundos.js';
import { makeMoonland, makeFlyby } from './moons.js';
import { makeMachine } from './machine.js';
import { WHO } from './looks.js';
import { THINGS } from './objetos.js';
import { LOOK, seasonOf, dressYard, makeKeepsake, makeGarland } from './seasons.js';
import { CONTACT, FIELD, FLYBY, GALAXIES, ORDER, STAGES, ZONE } from './config.js';

const SKY = { ...BASE_SKY, ...ALIEN_SKY, ...FAR_SKY, ...PLACE_SKY };
const TOP = 1; // altura de la lona sobre el suelo
const PITCH = 0.17, HOR = Math.tan(PITCH) / Math.tan(Math.PI / 8); // cámara algo picada, para ver los bloques por arriba
const VIEW = 22; // unidades visibles de alto
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const smooth = (t) => t * t * (3 - 2 * t);

const PALETTE = {
  earth: [[0, '#3f9fd0', '#bfe3ea'], [60, '#3a94cc', '#b5dcea'], [150, '#2a74b8', '#9acbe2'], [200, '#11479f', '#7dbdf0'], [240, '#07205c', '#3d86d8'], [275, '#030a24', '#143a80'], [330, '#02030d', '#070d28'], [520, '#02030d', '#05060f']].map(([u, a, b]) => [u, new THREE.Color(a), new THREE.Color(b)]),
  station: [[0, new THREE.Color('#03040c'), new THREE.Color('#0b1a38')], [90, new THREE.Color('#02030d'), new THREE.Color('#070d28')], [460, new THREE.Color('#02030d'), new THREE.Color('#05060f')]],
  moon: [[0, new THREE.Color('#05050f'), new THREE.Color('#171632')], [640, new THREE.Color('#05030c'), new THREE.Color('#150a10')]],
  mars: [[0, '#a8785a', '#dcae84'], [110, '#8f5f48', '#cf9468'], [180, '#54303a', '#a85e40'], [250, '#140d1c', '#4a2622'], [330, '#04030a', '#100a12'], [760, '#04030a', '#100c10']].map(([u, a, b]) => [u, new THREE.Color(a), new THREE.Color(b)]),
};
for (const [k, a, b] of [['europa', '#040a16', '#12304a'], ['titania', '#07070c', '#26303a'], ['triton', '#0a0812', '#3a2438']]) PALETTE[k] = [[0, new THREE.Color(a), new THREE.Color(b)], [260, new THREE.Color('#04030a'), new THREE.Color('#0c0a14')], [1100, new THREE.Color('#04030a'), new THREE.Color('#0c0a14')]];
const AIRLESS = ['station', 'moon', 'europa', 'titania', 'triton'];
// Sitios con aire de color: del color de sus nubes al negro del espacio.
const AIRY = {
  jupiter: ['#9c6a4a', '#e6c39a', '#4a2a28'], saturn: ['#b08c50', '#f0dca8', '#4a3a28'], titan: ['#a8621c', '#eaa84c', '#4a2a10'], proxima: ['#7a1c12', '#f58a3a', '#4a0f0c'], uranus: ['#4f9fae', '#c2eef0', '#1c4a5c'], neptune: ['#1f3f9c', '#6f9cec', '#0f1f54'],
  b345: ['#2c2f6e', '#e07a9a', '#1f1a44'], k72: ['#5a1f2c', '#e8683a', '#2c1018'], t908: ['#1f5a8c', '#8fe0e0', '#0f2c4c'], z1010: ['#4a2f7a', '#f0a8c0', '#241744'],
  v1: ['#b8762a', '#fff0b0', '#5a3414'], g212: ['#3f8f9a', '#e8d0f4', '#232a54'], n640: ['#4f8fb8', '#fbe6ac', '#2a3a5a'], romano: ['#1f3fb0', '#b0d0ff', '#101c50'], r1500: ['#5a4030', '#e8b878', '#241a18'], q88: ['#070a1c', '#1f4a6a', '#060814'], agujero: ['#05040a', '#3a1c1c', '#08060e'],
  c310: ['#c8689a', '#ffdce4', '#4a2450'], d77: ['#4a6a5a', '#f0bc70', '#1f2a20'], pulsar: ['#34186a', '#cca4ff', '#1a0e38'], f404: ['#141028', '#5c4480', '#0a0814'], p8: ['#140f3c', '#e05ac0', '#0c0a24'], m87: ['#04030a', '#3c2414', '#060408'],
};
for (const [k, [a, b, d]] of Object.entries(AIRY)) { const A = new THREE.Color(a), B = new THREE.Color(b), D = new THREE.Color(d), mix = (x, y, t) => x.clone().lerp(y, t); PALETTE[k] = [[0, A, B], [110, mix(A, D, 0.4), mix(B, A, 0.25)], [180, mix(A, D, 0.9), mix(B, D, 0.55)], [250, new THREE.Color('#0a0914'), D], [330, new THREE.Color('#04030a'), new THREE.Color('#0c0a14')], [1100, new THREE.Color('#04030a'), new THREE.Color('#0c0a14')]]; }
// Fondo de cada sitio: A = suelo que dejas atrás, B = astro vecino, C = próximo destino.
const SCENE = {
  earth: { A: 'earth', B: 'moon', C: 'mars', airA: '#8fd4ff', airB: '#5d5a75', halo: 0 },
  station: { A: 'earth', B: 'mars', C: 'moon', airA: '#8fd4ff', airB: '#000', airC: '#5d5a75', halo: 0, fog: '#070d1c' },
  moon: { A: 'moon', B: 'earth', C: 'mars', airA: '#77727a', airB: '#6fc0ff', airC: '#c0522c', halo: 0.28, fog: '#98959d' },
  mars: { A: 'mars', B: 'moon', C: 'jupiter', airA: '#d98a5c', airB: '#5d5a75', airC: '#c9a27c', halo: 0, fog: '#c98a62' },
  jupiter: { A: 'jupiter', B: 'mars', C: 'europa', airA: '#e0b48c', airB: '#c0522c', airC: '#cfe0ea', halo: 0, fog: '#d8b08a' },
  europa: { A: 'europa', B: 'jupiter', C: 'saturn', airA: '#cfe0ea', airB: '#d9a878', airC: '#e0c890', halo: 0.16, fog: '#b4c6d4', big: 0.34 },
  saturn: { A: 'saturn', B: 'jupiter', C: 'titan', airA: '#f0dca8', airB: '#c9a27c', airC: '#f0b25a', halo: 0, fog: '#e6cf9c' },
  titan: { A: 'titan', B: 'saturn', C: 'uranus', airA: '#f0b25a', airB: '#f0dca8', airC: '#a8e2e4', halo: 0, fog: '#d8943e', big: 0.2 },
  uranus: { A: 'uranus', B: 'saturn', C: 'titania', airA: '#b8eaea', airB: '#e0c890', airC: '#b8b4b0', halo: 0, fog: '#a8dade' },
  titania: { A: 'titania', B: 'uranus', C: 'neptune', airA: '#b8b4b0', airB: '#a8e2e4', airC: '#5a86dc', halo: 0.16, fog: '#5a5c62', big: 0.26 },
  neptune: { A: 'neptune', B: 'uranus', C: 'triton', airA: '#5a86dc', airB: '#a8e2e4', airC: '#e8c8c0', halo: 0, fog: '#5480d8' },
  proxima: { A: 'proxima', B: 'neptune', C: 'b345', airA: '#ffb45a', airB: '#5a86dc', airC: '#7fe0c0', halo: 0, fog: '#e8602a' },
  triton: { A: 'triton', B: 'neptune', C: 'proxima', airA: '#e8c8c0', airB: '#5a86dc', airC: '#ffa04a', halo: 0.18, fog: '#b48c8c', big: 0.32 },
  b345: { A: 'b345', B: 'x2200', C: 'k72', airA: '#7fe0c0', airB: '#8f8d96', airC: '#e8683a', halo: 0, fog: '#a85a86' },
  k72: { A: 'k72', B: 'b345', C: 't908', airA: '#e8683a', airB: '#7fe0c0', airC: '#8fe0e0', halo: 0, fog: '#c4573c' },
  t908: { A: 't908', B: 'x2200', C: 'z1010', airA: '#8fe0e0', airB: '#8f8d96', airC: '#f0a8c0', halo: 0, fog: '#6fbccc' },
  z1010: { A: 'z1010', B: 't908', C: 'v1', airA: '#f0a8c0', airB: '#8fe0e0', airC: '#ffe08a', halo: 0, fog: '#c884ac' },
  v1: { A: 'v1', B: 'z1010', C: 'g212', airA: '#ffe9a0', airB: '#f0a8c0', airC: '#c8b8ff', halo: 0, fog: '#f0b850' },
  g212: { A: 'g212', B: 'x2200', C: 'n640', airA: '#c8b8ff', airB: '#8f8d96', airC: '#f0d890', halo: 0, fog: '#b8b0e0' },
  n640: { A: 'n640', B: 'g212', C: 'romano', airA: '#f8e0a0', airB: '#c8b8ff', airC: '#9ac0ff', halo: 0, fog: '#e4c886' },
  romano: { A: 'romano', B: 'n640', C: 'r1500', airA: '#9ac0ff', airB: '#f0d890', airC: '#e0a868', halo: 0, fog: '#5a86f0' },
  r1500: { A: 'r1500', B: 'x2200', C: 'q88', airA: '#e0a868', airB: '#8f8d96', airC: '#4af0c8', halo: 0, fog: '#b8885a' },
  q88: { A: 'q88', B: 'r1500', C: 'agujero', airA: '#4af0c8', airB: '#e0a868', airC: '#ff9a3a', halo: 0, fog: '#142844' },
  agujero: { A: 'agujero', B: 'q88', C: 'c310', airA: '#ff9a3a', airB: '#4af0c8', airC: '#ffb0cc', halo: 0, fog: '#1c1018' },
  c310: { A: 'c310', B: 'x2200', C: 'd77', airA: '#ffb0cc', airB: '#8f8d96', airC: '#e0b06a', halo: 0, fog: '#eea4c0' },
  d77: { A: 'd77', B: 'c310', C: 'pulsar', airA: '#e0b06a', airB: '#ffb0cc', airC: '#d0b0ff', halo: 0, fog: '#c89a5c' },
  pulsar: { A: 'pulsar', B: 'd77', C: 'f404', airA: '#d0b0ff', airB: '#e0b06a', airC: '#8a7ac0', halo: 0, fog: '#8456d8' },
  f404: { A: 'f404', B: 'x2200', C: 'p8', airA: '#8a7ac0', airB: '#8f8d96', airC: '#ff6ac8', halo: 0, fog: '#332750' },
  p8: { A: 'p8', B: 'f404', C: 'm87', airA: '#ff6ac8', airB: '#8a7ac0', airC: '#ffb43a', halo: 0, fog: '#54268a' },
  m87: { A: 'm87', B: 'p8', C: 'x2200', airA: '#ffb43a', airB: '#ff6ac8', airC: '#e6b23a', halo: 0, fog: '#1c120e' },
};
const SPIN = 0.55; // vueltas del escaparate, en radianes por segundo
const RING = { saturn: 1, uranus: 2, agujero: 3, m87: 3 }, WEATHER = 70;

const SKY_FRAG = /* glsl */`
precision highp float;
uniform vec3 top, bottom, below; uniform float aspect, stars, scroll, horizon, time;
uniform vec4 dA, dB, dC; uniform vec3 aA, aB, aC; uniform float alphaA;
uniform float haloB, day; uniform vec3 rings; uniform vec2 suns; uniform sampler2D tA, tB, tC; varying vec2 vUv;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float starLayer(vec2 p, float s){ vec2 g=p*s, id=floor(g), f=fract(g)-.5; float h=hash(id);
  if(h<.76) return 0.; vec2 o=(vec2(hash(id+3.1),hash(id+7.7))-.5)*.7, d=abs(f-o);
  return step(max(d.x,d.y),.045*h)*(.5+.5*step(.0,sin(time*1.5+h*60.))); }
// Planeta pixelado: se calcula por cuadros, como si fuera de bloques.
vec4 disc(vec2 p, vec4 d, sampler2D tex, vec3 air, float halo, float sun){ // sun: brilla solo, sin lado oscuro
  float cell=clamp(d.z/13.,.007,.028); vec2 q=(floor((p-d.xy)/cell)+.5)*cell/d.z; float r=length(q);
  if(r>1.) return vec4(air,floor(exp(-(r-1.)*d.z*9.)*7.)/7.*.6*halo);
  float z=sqrt(max(0.,1.-r*r)); vec3 n=vec3(q,z);
  float ca=cos(.9),sa=sin(.9); vec3 m=vec3(n.x,n.y*ca-n.z*sa,n.y*sa+n.z*ca);
  vec2 uv=vec2(atan(m.x,m.z)/6.2832+d.w,.5+asin(clamp(m.y,-1.,1.))/3.1416);
  vec3 c=texture2D(tex,uv).rgb;
  float light=smoothstep(-.35,.75,dot(n,normalize(vec3(.45,.55,.7)))); c*=max(sun*1.12,mix(.2,1.08,floor(light*5.+.5)/5.));
  float rim=floor(smoothstep(.0,.42,min(z,(1.-r)*d.z*3.))*4.+.5)/4.; c=mix(mix(c,air,.6),c,rim);
  return vec4(c,1.);
}
// Anillos: 1 = Saturno, 2 = Urano. La mitad de atrás la tapa el planeta.
vec4 ring(vec2 p, vec4 d, float k){
  if(k<.5||d.z<=0.) return vec4(0.); float cell=clamp(d.z/13.,.007,.028); vec2 q=(floor((p-d.xy)/cell)+.5)*cell/d.z; float a=k<1.5?.35:-1.2;
  q=mat2(cos(a),-sin(a),sin(a),cos(a))*q; float r=length(vec2(q.x,q.y/.26)); if(q.y>0.&&length(q)<1.) return vec4(0.);
  if(k>2.5){ float b2=floor((r-1.12)*7.); return vec4(mix(vec3(1.,.9,.62),vec3(.95,.32,.08),clamp(b2/8.,0.,1.)),step(1.12,r)*step(r,2.3)*(fract(b2*.5)>.2?.95:.7)*smoothstep(1.1,.35,d.z)); }
  if(k>1.5) return vec4(.8,.93,.95,step(1.7,r)*step(r,1.86)*.7);
  float b=floor((r-1.3)*7.); return vec4(mix(vec3(.78,.62,.36),vec3(.95,.86,.62),fract(b*.37)),step(1.3,r)*step(r,2.25)*(b==4.?.15:.88)); }
void main(){
  vec2 p=(vUv-.5)*2.; p.x*=aspect;
  float t=floor(clamp((p.y-horizon)/1.3,0.,1.)*12.)/12.; vec3 c=mix(bottom,top,pow(t,.7)); c=mix(c,below,smoothstep(horizon+.02,horizon-.02,p.y));
  if(stars>0.){ vec2 s=p+vec2(0.,scroll); c+=stars*(starLayer(s,5.)+starLayer(s*1.3+4.,9.)*.7)*vec3(.95,.97,1.); }
  vec4 k; if(dC.z>0.){k=disc(p,dC,tC,aC,.12+suns.y*.9,suns.y); c=mix(c,k.rgb,k.a); k=ring(p,dC,rings.z); c=mix(c,k.rgb,k.a*mix(1.,.5,day));} if(dB.z>0.){k=disc(p,dB,tB,aB,haloB,0.); c=mix(c,day>0.?c+k.rgb*.35:k.rgb,k.a*mix(1.,.75,day)); k=ring(p,dB,rings.y); c=mix(c,k.rgb,k.a*mix(1.,.4,day));}
  if(dA.z>0.&&alphaA>0.){k=disc(p,dA,tA,aA,1.,suns.x); c=mix(c,k.rgb,k.a*alphaA); k=ring(p,dA,rings.x); c=mix(c,k.rgb,k.a*alphaA*(1.-day));}
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;

export class World {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.r.shadowMap.enabled = true;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog('#ffe0ae', 60, 460);
    this.cam = new THREE.PerspectiveCamera(45, 1, 0.5, 2200);
    this.hemi = new THREE.HemisphereLight('#ffffff', '#8fb58a', 1.5);
    this.sun = new THREE.DirectionalLight('#fff0d0', 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.bias = -0.002; this.sun.shadow.normalBias = 0.04;
    Object.assign(this.sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -10, near: 1, far: 70 });
    this.scene.add(this.hemi, this.sun, this.sun.target);

    const tex = {}; for (const k of [...ORDER.filter((id) => id !== 'station'), 'x2200']) tex[k] = planetTexture(k);
    this.tex = tex;
    const v4 = () => ({ value: new THREE.Vector4() }), col = () => ({ value: new THREE.Color() });
    this.sky = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, fragmentShader: SKY_FRAG,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,1.,1.); }',
      uniforms: { top: col(), bottom: col(), below: col(), aspect: { value: 1 }, stars: { value: 0 }, scroll: { value: 0 }, horizon: { value: 0 }, time: { value: 0 }, dA: v4(), dB: v4(), dC: v4(), aA: col(), aB: col(), aC: col(), alphaA: { value: 0 }, haloB: { value: 0 }, day: { value: 0 }, rings: { value: new THREE.Vector3() }, suns: { value: new THREE.Vector2() }, tA: { value: tex.earth }, tB: { value: tex.moon }, tC: { value: tex.mars } },
    });
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.sky); bg.frustumCulled = false; bg.renderOrder = -10; this.scene.add(bg);
    // Galaxia al fondo: la de destino al cruzar de una a otra, o la que dejaste atrás
    this.galTex = Object.fromEntries(GALAXIES.map((G) => { const t = new THREE.CanvasTexture(galaxyArt(G.id, 72)); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return [G.id, t]; }));
    this.gal = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: null }, at: { value: new THREE.Vector4() }, k: { value: 0 } }, vertexShader: 'varying vec2 vUv; uniform vec4 at; void main(){ vUv=uv; gl_Position=vec4(position.xy*at.zw+at.xy,1.,1.); }', fragmentShader: 'varying vec2 vUv; uniform sampler2D map; uniform float k; void main(){ vec4 c=texture2D(map,vUv); gl_FragColor=vec4(c.rgb*c.a*k,1.);\n#include <colorspace_fragment>\n}' }));
    this.gal.frustumCulled = false; this.gal.renderOrder = -9; this.scene.add(this.gal);

    // Cada suelo se construye la primera vez que se visita: así arranca rápido y ocupa poco.
    const gas = (k) => () => makeGas(k), alien = (k) => () => makeAlien(k), sat = (k) => () => makeMoonland(k);
    this.make = { earth: () => { const L = LOOK[this.season], y = makeYard(L); dressYard(y, this.season); return y; }, station: makeStation, moon: () => makeGround('moon'), mars: () => makeGround('mars'), jupiter: gas('jupiter'), saturn: gas('saturn'), uranus: gas('uranus'), neptune: gas('neptune'), proxima: gas('proxima'), europa: sat('europa'), titan: sat('titan'), titania: sat('titania'), triton: sat('triton'), b345: alien('b345'), k72: alien('k72'), t908: alien('t908'), z1010: alien('z1010'), v1: gas('v1'), g212: alien('g212'), n640: alien('n640'), romano: gas('romano'), r1500: alien('r1500'), q88: alien('q88'), agujero: gas('agujero'), c310: alien('c310'), d77: alien('d77'), pulsar: gas('pulsar'), f404: alien('f404'), p8: alien('p8'), m87: gas('m87') };
    this.lands = {}; this.decors = { earth: makeSkyDecor(), station: makeOrbitDecor() };
    this.tramp = makeTrampoline(); this.kid = makeKid(); this.logo = makeLogo(); this.shop = makeWorkshop(); this.shop.visible = false;
    this.scene.add(...Object.values(this.decors), this.tramp.root, this.kid.root, this.logo, this.shop);
    this.tint = new THREE.Color(); this.pools = {}; this.makeFx();
    this.camY = 3.4; this.home = 1; this.shake = 0; this.spin = 0; this.lean = 0; this.sagV = 0; this.sag = 0; this.look = 0.2;
    this.setSeason(seasonOf());
    this.setStage('earth', { tramp: 0, cold: 0, o2: 0 });
    this.resize();
  }

  // Cambia la época del año: patio, cielo bajo, adornos y lo que cae.
  setSeason(name) {
    this.season = name; const L = LOOK[name]; this.drop(this.lands.earth); delete this.lands.earth;
    this.drop(this.keepsake); this.drop(this.garland);
    this.keepsake = makeKeepsake(name); this.garland = makeGarland(name); this.scene.add(this.keepsake); this.tramp.root.add(this.garland);
    PALETTE.earth[0] = [0, new THREE.Color(L.sky[0]), new THREE.Color(L.sky[1])]; PALETTE.earth[1] = [60, new THREE.Color(L.sky[0]).lerp(new THREE.Color('#3a94cc'), 0.35), new THREE.Color(L.sky[1]).lerp(new THREE.Color('#b5dcea'), 0.35)];
    if (L.fall) for (let i = 0; i < WEATHER; i++) this.weather.setColorAt(i, new THREE.Color(L.fall[i % 2])); if (L.fall) this.weather.instanceColor.needsUpdate = true;
  }
  drop(g) { if (!g) return; g.removeFromParent(); g.traverse((o) => { if (o.geometry && !o.isInstancedMesh && !o.isSprite) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); }

  setStage(id, levels) {
    this.stage = id; if (!this.lands[id]) this.scene.add(this.lands[id] = this.make[id]());
    if (FLYBY[id] && !this.decors[id]) this.scene.add(this.decors[id] = makeFlyby(id));
    this.keepsake.position.set(id === 't908' ? 3.4 : 3.75, 0, id === 't908' ? 1.2 : 1.5);
    const U = this.sky.uniforms, S = SCENE[id], n = ORDER.indexOf(id);
    for (const k in this.lands) this.lands[k].visible = k === id;
    this.showDecor();
    this.tramp.look(n * 6 + levels.tramp);
    this.kid.plain = false; this.kid.suit(n * 5 + levels.cold, n * 5 + levels.o2); this.kid.mood('');
    U.haloB.value = S.halo; U.suns.value.set(+!!STAGES[S.A]?.hot, +!!STAGES[S.C]?.hot); U.rings.value.set(RING[S.A] || 0, RING[S.B] || 0, RING[S.C] || 0); for (const k of ['A', 'B', 'C']) { U['t' + k].value = this.tex[S[k]]; U['a' + k].value.set(S['air' + k] || '#000'); }
    this.spin = this.spinV = 0; this.kid.spin.rotation.set(0, 0, 0); this.kid.root.visible = true;
    this.tramp.root.scale.setScalar(1);
    this.sun.position.set(-9, 20, 14);
  }

  resize() {
    const w = innerWidth, h = innerHeight; if (!w || !h) return;
    this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.view = Math.max(VIEW, 10.2 / this.cam.aspect);
    this.cam.updateProjectionMatrix();
    this.dist = this.view / 2 / Math.tan(Math.PI / 8);
    this.sky.uniforms.aspect.value = this.cam.aspect;
  }

  makeFx() {
    this.bits = []; const n = 90;
    this.bitMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), new THREE.MeshBasicMaterial(), n);
    this.bitMesh.frustumCulled = false; this.scene.add(this.bitMesh);
    for (let i = 0; i < n; i++) { this.bits.push({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 0.1 }); this.bitMesh.setColorAt(i, new THREE.Color('#fff')); }
    this.streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 1, 0.06), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, depthWrite: false, fog: false }), 26);
    this.streaks.frustumCulled = false; this.scene.add(this.streaks);
    this.sp = Array.from({ length: 26 }, () => [(Math.random() - 0.5) * 14, Math.random() * 30, -6 + Math.random() * 9]);
    this.weather = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ fog: false }), WEATHER); this.weather.frustumCulled = false; this.scene.add(this.weather);
    this.wp = Array.from({ length: WEATHER }, () => [(Math.random() - 0.5) * 18, Math.random() * 30, -10 + Math.random() * 13, Math.random() * 6]);
    this.d = new THREE.Object3D(); this.next = 0;
  }
  burst(x, y, color, n = 8, speed = 5, size = 0.12) {
    const c = new THREE.Color(color);
    for (let i = 0; i < n; i++) {
      const j = this.next = (this.next + 1) % this.bits.length, b = this.bits[j], a = Math.random() * 6.283;
      b.life = 0.7; b.s = size * (0.6 + Math.random() * 0.8); b.p.set(x, y, 0.4);
      b.v.set(Math.cos(a) * speed, Math.sin(a) * speed, (Math.random() - 0.3) * speed * 0.6); this.bitMesh.setColorAt(j, c);
    }
    this.bitMesh.instanceColor.needsUpdate = true;
  }

  // Reacciona a lo que ha pasado en la simulación.
  on(e, sim) {
    const y = sim.u + TOP;
    if (e.type === 'coin') this.burst(e.x, e.y + TOP, '#ffd84a', 6, 4);
    if (e.type === 'ring') this.burst(e.x, e.y + TOP, '#ff7ab8', 12, 7, 0.16);
    if (e.type === 'turbo') { this.burst(e.x, e.y + TOP, '#a8f03a', 18, 8, 0.18); this.shake = 0.25; }
    if (e.type === 'zone') { this.shake = 0.5; const L = ORDER.filter((k) => this.tex[k]); this.sky.uniforms.tC.value = this.tex[L[(e.n * 7) % L.length]]; }
    if (e.type === 'thing') this.burst(e.x, e.y + TOP, THINGS[sim.stage.id].glow, 26, 8, 0.2);
    if (e.type === 'pack') this.burst(e.x, e.y + TOP, e.kind === 'air' ? '#7be3ff' : sim.stage.hot ? '#ffffff' : '#ff8a6a', 14, 6, 0.16);
    if (e.type === 'hit') { this.burst(e.x, e.y + TOP, '#ffffff', 16, 8, 0.18); this.shake = 0.5; this.spinV = (sim.x > e.x ? -1 : 1) * 7; this.kid.mood('ouch'); }
    if (e.type === 'apex' || e.type === 'touch') this.kid.mood('');
    if (e.type === 'touch') { this.spin = this.spinV = 0; }
    if (e.type === 'launch') {
      this.kid.mood('');
      this.burst(sim.x, y, e.q === 'perfect' ? '#ffd84a' : '#ffffff', e.q === 'perfect' ? 16 : 6, 7);
      // Voltereta: en el aire el giro se conserva, así que va a velocidad constante.
      const g = sim.stage.g, short = sim.apex < 22 ? 2 * Math.sqrt(2 * sim.apex / g) : 2.4;
      if (e.q === 'perfect') { this.spin = 0; this.spinV = 0; this.flip = { t: 0, T: short * 0.92, dir: sim.bounces % 2 ? 1 : -1 }; } else this.flip = null;
    }
    if (e.type === 'dead') { const cold = e.cause === 'cold' || e.cause === 'torn'; this.kid.mood(cold ? sim.stage.hot ? 'burn' : 'cold' : e.cause); if (cold && sim.stage.hot) this.burst(sim.x, y + 1, '#3a2a26', 18, 5, 0.2); this.deadT = 0; this.flip = null; this.deadV = sim.vy; this.deadY = sim.u; if (e.cause === 'fall') { this.shake = 0.7; this.burst(sim.x, 0.4, sim.stage.hasAir ? '#7ed058' : this.stage === 'station' ? '#a1a7b3' : this.stage === 'moon' ? '#d8d5e2' : SCENE[this.stage].fog, 22, 6, 0.16); } }
  }

  // Título de la portada: cabe siempre en el hueco libre (`room`, en px: de los botones de arriba a los de en medio), sea como sea la pantalla
  setLogo() {
    const L = this.logo; if (!this.logoBox) { L.position.y = 0; L.scale.setScalar(1); L.updateMatrixWorld(true); this.logoBox = new THREE.Box3().setFromObject(L); }
    const { min, max } = this.logoBox, [top, bottom] = this.logoRoom ?? [120, innerHeight * 0.45], px = (y) => (1 - (this.lv ??= new THREE.Vector3()).set(0, y, max.z).project(this.cam).y) / 2 * innerHeight; this.cam.updateMatrixWorld();
    const at = this.logoAt ?? 9, unit = (px(at - 1) - px(at + 1)) / 2, y0 = px(at) + unit * at, size = Math.min(1, (bottom - top) / ((max.y - min.y) * unit)), free = bottom - top - (max.y - min.y) * unit * size;
    L.scale.setScalar(size); L.position.y = (y0 - top - Math.min(free / 2, 26)) / unit - max.y * size;
    this.logoAt = L.position.y + max.y * size; L.position.y += (1 - this.home) * 16;
  }

  drawObjects(sim, t) {
    for (const k in this.pools) this.pools[k].n = 0;
    if (sim) for (const o of sim.objs) {
      if (o.gone || Math.abs(o.y + TOP - this.camY) > this.view * 0.62) continue;
      const kind = o.t === 'bird' && this.season === 'otoño' ? 'bat' : o.t === 'heat' && sim.stage.hot ? 'cool' : o.t === 'thing' ? `thing:${sim.stage.id}` : o.bad ? lookOf(sim.stage.id, o.t) : o.t, p = this.pools[kind] ??= { n: 0, all: [] };
      let g = p.all[p.n];
      if (!g) { g = SKY[kind](); p.all.push(g); this.scene.add(g); }
      p.n++; g.visible = true; g.position.set(o.x, o.y + TOP, 0); g.userData.tick(t, o);
    }
    for (const k in this.pools) for (let i = this.pools[k].n; i < this.pools[k].all.length; i++) this.pools[k].all[i].visible = false;
  }

  frame(sim, dt, t, mode) {
    if (mode === 'shop' || mode === 'dress') { this.openShop('shop'); return this.shopFrame(dt, t); }
    if (mode === 'machine') { this.openShop('machine'); return this.machineFrame(dt, t); }
    this.openShop(null);
    const K = this.kid, dead = sim.state === 'dead';
    let u = sim.u, x = sim.x, vy = sim.vy, contact = sim.phase === 'contact' ? sim.contact / CONTACT : 0;
    // --- Lona: baja como un muelle mientras te apoyas y luego vibra
    if (sim.phase === 'contact' && !dead) { this.sag = Math.sin(contact * Math.PI) * 0.85 * (sim.impact || 0.5); this.sagV = -6 * (sim.impact || 0.5); }
    else { this.sagV += (-this.sag * 420 - this.sagV * 9) * dt; this.sag += this.sagV * dt; }
    this.tramp.sag(this.sag, sim.phase === 'contact' ? x - sim.pad : 0);
    this.tramp.root.position.x = this.home > 0.5 && mode !== 'play' ? 0 : sim.pad;
    let py = u + TOP - (sim.phase === 'contact' ? this.sag : 0);

    // --- Personaje
    if (dead) {
      this.deadT += dt;
      if (sim.cause === 'down' || sim.cause === 'left') { this.deadV = Math.max(-26, this.deadV - 60 * dt); this.deadY = Math.max(0, this.deadY + this.deadV * dt); py = this.deadY + TOP; this.spin = lerp(this.spin, 0, Math.min(1, dt * 8)); }
      else if (sim.cause === 'fall') { py = 0.42; this.spin = lerp(this.spin, Math.sign(x) * -1.5, Math.min(1, dt * 14)); }
      else { this.deadV = Math.max(-14, this.deadV - 14 * dt); this.deadY = Math.max(-TOP + 1, this.deadY + this.deadV * dt); py = this.deadY + TOP; this.spin += dt * 1.1; }
    } else if (this.flip) {
      this.flip.t += dt; const k = Math.min(1, this.flip.t / this.flip.T);
      K.spin.rotation.x = -k * Math.PI * 2; if (k >= 1) { this.flip = null; K.spin.rotation.x = 0; }
    } else { this.spin += this.spinV * dt; if (sim.phase === 'down') { this.spinV *= 1 - Math.min(1, dt * 5); this.spin = lerp(this.spin, 0, Math.min(1, dt * 6)); } }
    if (!this.flip) K.spin.rotation.x = lerp(K.spin.rotation.x, 0, Math.min(1, dt * 8));
    this.lean = lerp(this.lean, dead ? 0 : -sim.vx * 0.05, Math.min(1, dt * 10));
    K.spin.rotation.z = this.spin + this.lean;
    K.root.position.set(x, py, 0.1); K.body.rotation.y = this.look;
    const tuck = this.flip ? Math.sin(Math.min(1, this.flip.t / this.flip.T) * Math.PI) : 0;
    const up = ramp(vy, 2, 14), down = ramp(-vy, 2, 14), float = 1 - Math.max(up, down), sw = Math.sin(t * 3);
    const crouch = sim.phase === 'contact' ? Math.sin(contact * Math.PI) : 0;
    let arm = up * 2.9 + down * 2.2 + float * (1.3 + sw * 0.25), leg = up * 0.08 + down * 0.35 + float * 0.3;
    if (down > 0.3 && !dead) arm += Math.sin(t * 16) * 0.22 * down * (sim.stage.hasAir ? 1 : 0.2);
    if (crouch) arm = lerp(1.6, 0.4, crouch);
    if (dead && sim.cause !== 'down' && sim.cause !== 'left') { arm = sim.cause === 'cold' || sim.cause === 'torn' ? 0.35 : 1.9; leg = 0.25; }
    arm = lerp(arm, 0.7, tuck);
    K.armL.rotation.z = -arm; K.armR.rotation.z = arm; K.legL.rotation.z = -leg; K.legR.rotation.z = leg;
    K.legL.rotation.x = -tuck * 2 - crouch * 0.9 - (dead ? 0 : float * 0.4 * (1 + sw)); K.legR.rotation.x = -tuck * 2 - crouch * 0.9 - (dead ? 0 : float * 0.4 * (1 - sw));
    const knee = tuck * 2.1 + crouch * 1.5 + (dead ? 0.2 : float * 0.5 + down * 0.35); K.kneeL.rotation.x = knee; K.kneeR.rotation.x = knee * (1 - float * 0.4);
    K.elbowL.rotation.z = -float * 0.35 - down * 0.5; K.elbowR.rotation.z = float * 0.35 + down * 0.5; K.head.rotation.x = up * -0.3 + down * 0.3;
    K.armL.rotation.x = K.armR.rotation.x = -tuck * 1.6;
    const st = 1 + up * 0.03 - crouch * 0.06; K.body.scale.set(1 / Math.sqrt(st), st, 1 / Math.sqrt(st));
    K.root.visible = !(sim.safe > 0 && !dead && Math.sin(t * 40) > 0.4);

    // --- Cámara: siempre mira al frente; solo acompaña en vertical
    this.home = lerp(this.home, mode === 'play' ? 0 : 1, 1 - Math.exp(-dt * 5));
    this.logo.visible = this.home > 0.05 && mode === 'home'; if (this.logo.visible) this.setLogo();
    const V = this.view, floor = lerp(V * 0.3, 2.6, this.home);
    let aim = py + (sim.phase === 'down' && !dead ? lerp(V * 0.2, -V * 0.08, ramp(-vy, 4, 25)) : V * 0.22);
    if (dead) aim = py + 1;
    aim = lerp(Math.max(floor, aim), 3.5, this.home); // en la portada la cámara no sigue los botes: el título se queda quieto
    const rate = Math.abs(aim - this.camY) > 60 ? 1e3 : sim.phase === 'down' ? 7 : 6;
    this.camY += (sim.phase === 'contact' || dead ? 0 : vy * dt) * (this.camY > floor + 0.5 ? 1 : 0);
    this.camY = Math.max(floor, lerp(this.camY, aim, 1 - Math.exp(-dt * rate)));
    this.shake = Math.max(0, this.shake - dt * 1.6);
    const q = this.shake * this.shake * 1.6;
    const D = this.dist;
    this.cam.position.set(Math.sin(t * 71) * q, this.camY + D * Math.tan(PITCH) + Math.sin(t * 83) * q, D);
    this.cam.rotation.set(-PITCH, 0, 0);

    this.background(sim, t);
    const g = this.lands[this.stage];
    g.visible = this.camY < 215; if (g.visible) g.userData.tick(t, ramp(u, 2, 14) * 0.9);
    this.tramp.root.visible = this.camY < 40; this.garland.visible = true; if (this.camY < 40) this.garland.userData.tick(t);
    this.keepsake.visible = this.stage !== 'earth' && !sim.rule.slide && this.camY < 40; if (this.keepsake.visible) this.keepsake.userData.tick(t);
    const dec = this.decors[this.stage]; if (dec) { dec.userData.tick(t, this.camY); if (dec.userData.peak) dec.userData.peak.visible = this.camY > 132; }
    this.r.shadowMap.autoUpdate = this.camY < 30;
    this.sun.position.set(-9, Math.max(20, this.camY + 12), 14); this.sun.target.position.set(0, this.camY < 30 ? 0 : this.camY, 0);
    if (this.camY < 30) this.sun.position.y = 20;

    this.drawObjects(sim, t);
    this.particles(sim, dt, dead ? 0 : vy);
    this.r.render(this.scene, this.cam);
  }

  // Escaparate del taller: enseña el nivel elegido, comprado o no.
  preview(cat, level, levels) {
    if (this.pv?.cat !== cat) this.dial.a = -0.35; this.pv = { cat, pop: 0 };
    const n = ORDER.indexOf(this.stage); this.kid.plain = true;
    if (cat === 'tramp') this.tramp.look(n * 6 + level); else this.kid.suit(n * 5 + (cat === 'cold' ? level : levels.cold), n * 5 + (cat === 'o2' ? level : levels.o2));
  }
  // Vestuario: `bare` quita el casco para ver la cara.
  dress(style, levels, bare) { const n = ORDER.indexOf(this.stage); this.kid.plain = false; this.kid.style = style; this.pv = { cat: 'cold', pop: 0 }; this.kid.suit(n * 5 + levels.cold, n * 5 + levels.o2, bare); }
  // Miniatura de una cabeza, dibujada una vez y guardada como imagen.
  portrait(style) {
    const N = 60, K = this.kid, keep = K.style, was = this.scene.children.map((c) => c.visible), rt = this.rt ??= new THREE.WebGLRenderTarget(N, N), cam = this.pcam ??= new THREE.PerspectiveCamera(17, 1, 0.1, 60);
    for (const c of this.scene.children) if (!c.isLight) c.visible = false; K.root.visible = true;
    const keepR = [K.root.position.clone(), K.body.rotation.y, K.root.scale.x], glass = this.scene.fog; this.scene.fog = null;
    const c = document.createElement('canvas'); c.width = c.height = N; try { // pase lo que pase, la escena vuelve a como estaba
    K.plain = false; cam.fov = WHO[style.who].fit ? 23 : 17; cam.updateProjectionMatrix(); K.style = style; K.suit(0, 0, true); K.root.position.set(0, 0, 0); K.root.scale.setScalar(1); K.spin.rotation.set(0, 0, 0); K.body.rotation.y = 0.4; K.head.rotation.set(0, 0, 0);
    cam.position.set(0, 2.1, 3.6); cam.lookAt(0, 1.9, 0); this.sun.position.set(-3, 5, 8); this.sun.target.position.set(0, 1.5, 0); this.hemi.intensity = 1.4; this.r.setClearColor(0, 0); this.r.setRenderTarget(rt); this.r.clear(); this.r.render(this.scene, cam); const px = new Uint8Array(N * N * 4); this.r.readRenderTargetPixels(rt, 0, 0, N, N, px);
    const x = c.getContext('2d'), im = x.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = ((N - 1 - j) * N + i) * 4, b = (j * N + i) * 4; for (let k = 0; k < 3; k++) im.data[b + k] = 255 * (px[a + k] / 255) ** (1 / 2.2); im.data[b + 3] = px[a + 3]; }
    x.putImageData(im, 0, 0);
    } finally { this.r.setRenderTarget(null); K.style = keep; this.scene.fog = glass; K.root.position.copy(keepR[0]); K.body.rotation.y = keepR[1]; K.root.scale.setScalar(keepR[2]); this.scene.children.forEach((o, i) => { o.visible = was[i]; }); }
    return c;
  }
  // ¿Se ha quedado la pantalla en negro? Mira cinco puntos justo después de dibujar. Cerca del suelo nunca son todos negros.
  get black() {
    const gl = this.r.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(4); if (gl.isContextLost()) return true;
    return [[0.5, 0.5], [0.1, 0.9], [0.9, 0.9], [0.1, 0.1], [0.9, 0.1]].every(([x, y]) => { gl.readPixels(Math.floor(w * x), Math.floor(h * y), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return px[0] + px[1] + px[2] === 0; });
  }
  hideLands() { this.keepsake.visible = this.garland.visible = this.weather.visible = false; for (const k in this.lands) this.lands[k].visible = false; for (const k in this.decors) this.decors[k].visible = false; }
  showDecor() { for (const k in this.decors) this.decors[k].visible = k === this.stage; }
  // `room`: 'shop' (taller y vestuario), 'machine' (la Botadora) o null (al aire libre)
  openShop(room) {
    if (room !== 'machine' && this.pile) this.noPile();
    if (room === (this.room ?? null)) return; this.room = room; const on = !!room;
    if (room === 'machine' && !this.machine) { this.machine = makeMachine(); this.scene.add(this.machine.root); }
    if (this.machine) { this.machine.root.visible = room === 'machine'; this.machine.clear(); }
    this.shop.visible = room === 'shop'; this.hideLands(); this.logo.visible = false; this.streaks.visible = false;
    for (const k in this.pools) this.pools[k].all.forEach((g) => { g.visible = false; });
    this.bits.forEach((b) => { b.life = 0; }); this.bitMesh.visible = !on;
    this.tramp.root.scale.setScalar(1); this.tramp.root.rotation.set(0, 0, 0); this.tramp.root.position.set(0, 0, 0);
    if (!on) { this.showDecor(); this.kid.root.scale.setScalar(1); }
  }
  // Viste al personaje que ha tocado, sin casco ni tanques, para el momento del premio
  // Premio en monedas: un montón que gira en la lona, más grande cuanto mejor es
  coinPrize(rar) {
    this.noPile(); this.pile = new THREE.Group(); this.scene.add(this.pile);
    const n = 3 + rar * 2; for (let i = 0; i < n; i++) { const g = SKY.coin(); g.userData.o = { y: i * 1.7 }; g.scale.setScalar(0.9); const row = i % 3 - 1; g.position.set(row * 0.78 * (i < 3 || n > 5 ? 1 : 0.6), Math.floor(i / 3) * 0.86 + (row ? 0 : 0.12), -Math.abs(row) * 0.1); this.pile.add(g); }
  }
  noPile() { if (this.pile) this.scene.remove(this.pile); this.pile = null; }
  // Giro del escaparate: solo da vueltas; con el dedo se mueve donde quieras y al soltar sigue con ese impulso
  get dial() { return (this.dl ??= { a: 0, v: SPIN, held: false, moved: 0 }); }
  grab() { const d = this.dial; d.held = true; d.v = d.moved = 0; }
  twist(da) { const d = this.dial; if (d.held) { d.a += da; d.moved += da; } }
  release() { this.dial.held = false; }
  turned(dt) {
    const d = this.dial; if (!dt) return d.a;
    if (d.held) { d.v = lerp(d.v, Math.max(-9, Math.min(9, d.moved / dt)), 0.4); d.moved = 0; } else { d.v = lerp(d.v, SPIN, 1 - Math.exp(-dt * 2.2)); d.a += d.v * dt; } return d.a;
  }
  prize(who) { this.noPile(); this.kid.plain = false; this.kid.style = { who, hat: 'no', mark: 'no', c: [null, null, null] }; this.kid.mood(''); this.kid.suit(0, 0, true); }
  machineFrame(dt, t) {
    const K = this.kid, M = this.machine, a = this.cam.aspect, view = Math.max(8.4, 4.15 / a), D = view / 2 / Math.tan(Math.PI / 8); this.hideLands(); M.tick(t, dt);
    this.tramp.root.visible = false; K.root.visible = M.open && !this.pile; if (this.pile) { this.pile.visible = M.open; this.pile.position.set(0, M.kidY + 0.75, 1.6); this.pile.rotation.y = this.turned(M.open ? dt : 0); this.pile.children.forEach((g) => g.userData.tick(t, g.userData.o)); } if (M.open) {
      if (!this.pile) this.turned(dt); const air = Math.min(1, (M.kidY - 0.62) * 1.6), wave = Math.sin(t * 7) * 0.3;
      K.root.position.set(0, M.kidY, 1.55); K.root.scale.setScalar(1.12); K.spin.rotation.set(0, 0, 0); K.body.scale.set(1, 1, 1); K.body.rotation.y = this.dial.a; K.head.rotation.set(0, 0, 0);
      K.armL.rotation.set(0, 0, -0.25 - air * 2); K.armR.rotation.set(0, 0, 0.25 + air * 2 + (air < 0.1 ? 2.1 + wave : 0)); K.elbowL.rotation.set(0, 0, 0); K.elbowR.rotation.set(0, 0, 0.3); for (const k of [K.legL, K.legR, K.kneeL, K.kneeR]) k.rotation.set(0, 0, 0); K.legL.rotation.z = -air * 0.3; K.legR.rotation.z = air * 0.3;
    } else this.dial.a = 0; // cada premio sale de frente
    const y = 2.55 - view * 0.13; this.cam.position.set(0, y + D * Math.tan(PITCH), D); this.cam.rotation.set(-PITCH, 0, 0);
    this.sun.color.set('#fff0d0'); this.sun.intensity = 2.4; this.sun.position.set(-5, 10, 11); this.sun.target.position.set(0, 0, 0); this.r.shadowMap.autoUpdate = true; this.hemi.intensity = 1.35; this.hemi.groundColor.set('#8a6a70');
    const U = this.sky.uniforms; U.stars.value = U.alphaA.value = 0; for (const k of ['top', 'bottom', 'below']) U[k].value.set('#1c2433'); U.dA.value.z = U.dB.value.z = U.dC.value.z = 0; this.scene.fog.near = 100;
    this.r.render(this.scene, this.cam);
  }
  shopFrame(dt, t) {
    const K = this.kid, T = this.tramp.root, pv = this.pv, a = this.cam.aspect, view = Math.max(8, 4.1 / a), D = view / 2 / Math.tan(Math.PI / 8);
    pv.pop = Math.min(1, pv.pop + dt * 4); const s = 1 + Math.sin(pv.pop * Math.PI) * 0.07, tramp = pv.cat === 'tramp', turn = this.turned(dt); this.hideLands();
    T.visible = tramp; K.root.visible = !tramp; this.shop.userData.plate.rotation.y = turn;
    if (tramp) { T.position.set(0, 0.75, 0); T.rotation.set(0.42, 0, 0); T.scale.setScalar(0.45 * s); this.tramp.sag(Math.max(0, Math.sin(t * 2.4)) * 0.35); T.rotation.y = turn; }
    else {
      K.root.position.set(0, 0.24, 0); K.root.scale.setScalar(1.12 * s); K.spin.rotation.set(0, 0, 0); K.body.scale.set(1, 1, 1); K.body.rotation.y = turn + (pv.cat === 'o2' ? 2.4 : 0);
      const b = Math.sin(t * 1.8) * 0.03; K.head.rotation.set(b, 0, 0); K.armL.rotation.set(0, 0, -0.16 - b); K.armR.rotation.set(0, 0, 0.16 + b); K.elbowL.rotation.set(-0.25, 0, 0); K.elbowR.rotation.set(-0.25, 0, 0);
      for (const k of [K.legL, K.legR, K.kneeL, K.kneeR]) k.rotation.set(0, 0, 0);
    }
    const y = 1.5 - view * 0.17; this.cam.position.set(0, y + D * Math.tan(PITCH), D); this.cam.rotation.set(-PITCH, 0, 0);
    this.sun.position.set(-5, 10, 11); this.sun.target.position.set(0, 0, 0); this.r.shadowMap.autoUpdate = true; this.hemi.intensity = 1.15;
    const U = this.sky.uniforms; U.stars.value = U.alphaA.value = 0; for (const k of ['top', 'bottom', 'below']) U[k].value.set('#1c2433'); U.dA.value.z = U.dB.value.z = U.dC.value.z = 0; this.scene.fog.near = 100;
    this.r.render(this.scene, this.cam);
  }

  background(sim, t) {
    // Más allá del último sitio, el cielo repite el tramo final con un planeta nuevo cada vez
    const G0 = STAGES[this.stage].goalU, y0 = Math.max(0, this.camY - 6), U = this.sky.uniforms, y = sim?.zone ? G0 * 0.4 + Math.min(1, Math.max(0, (sim.u - G0) % ZONE / ZONE)) * G0 * 0.58 : y0, P = PALETTE[this.stage], moon = this.stage !== 'earth', mars = moon && !AIRLESS.includes(this.stage), S = SCENE[this.stage], goal = STAGES[this.stage].goalU;
    let i = 1; while (i < P.length - 1 && y > P[i][0]) i++;
    const k = ramp(y, P[i - 1][0], P[i][0]);
    U.top.value.lerpColors(P[i - 1][1], P[i][1], k); U.bottom.value.lerpColors(P[i - 1][2], P[i][2], k);
    U.time.value = t; U.scroll.value = y * 0.012;
    const orbit = this.stage === 'station', near = moon ? 1 - ramp(y, 90, 160) : 1 - ramp(y, 150, 200);
    U.below.value.copy(U.bottom.value); if (moon) U.below.value.set(S.fog);
    U.horizon.value = moon ? lerp(-0.6, HOR - 0.08, near) : HOR - 0.05;
    const fog = this.scene.fog; fog.color.copy(U.below.value);
    fog.near = moon ? 40 : lerp(60, 10, ramp(y, 90, 170)); fog.far = moon ? lerp(420, 160, ramp(y, 20, 120)) : lerp(520, 190, ramp(y, 60, 165));
    if (moon && y > 160) U.below.value.copy(U.bottom.value);
    U.day.value = mars ? 1 - ramp(y, 170, 260) : moon ? 0 : 1 - ramp(y, 180, 270);
    U.stars.value = mars ? ramp(y, 190, 270) : moon ? 1 : ramp(y, 215, 290);
    this.hemi.intensity = moon ? 1.0 : lerp(1.7, 1.2, ramp(y, 200, 300));
    this.hemi.groundColor.set(mars || S.big ? S.fog : orbit ? '#3f6fa8' : moon ? '#5a5670' : y > 200 ? '#3f7fd0' : '#8fb58a');

    // Luz de la época del año, solo cerca del patio
    const L = LOOK[this.season], low = moon ? 0 : 1 - ramp(y, 60, 160); this.sun.color.set('#fff0d0').lerp(this.tint.set(L.sun[0]), low); this.sun.intensity = lerp(2.6, L.sun[1], low); if (L.snow) this.hemi.intensity *= lerp(1, 0.78, low);

    // Planeta de abajo: horizonte plano cerca del suelo, bola pequeña al alejarse
    const s = ramp(y, 165, goal), R = Math.exp(lerp(Math.log(26), Math.log(moon ? 0.2 : 0.13), smooth(s) * 0.55 + s * 0.45));
    const topY = lerp(HOR - 0.05, -0.5, smooth(ramp(y, 165, 330))) - 0.25 * ramp(y, 330, goal);
    U.dA.value.set(0, topY - R, R, 0.1 + t * 0.0012); U.alphaA.value = moon ? ramp(y, 100, 160) : ramp(y, 150, 205);
    if (!moon) U.dA.value.set(0, lerp(HOR - 0.05, HOR - 0.14, s) - Math.exp(lerp(Math.log(26), Math.log(2.6), s)), Math.exp(lerp(Math.log(26), Math.log(2.6), s)), 0.1 + t * 0.0012); // desde el patio aún llena el horizonte
    if (orbit) { // La Tierra se ve entera desde el principio y se va quedando pequeña
      const s2 = ramp(y, 0, goal); U.below.value.copy(U.bottom.value); U.horizon.value = -1.2; fog.near = 200; fog.far = 900; U.alphaA.value = 1;
      const R2 = Math.exp(lerp(Math.log(2.6), Math.log(0.13), smooth(s2) * 0.4 + s2 * 0.6)); U.dA.value.set(0, lerp(HOR - 0.12, -0.72, smooth(ramp(y, 0, goal * 0.7))) - R2, R2, 0.1 + t * 0.002);
    }
    // El destino crece hasta llenar la parte de arriba de la pantalla
    const near2 = (from, r0, x) => { const m = ramp(y, from, goal - 5), r = Math.exp(lerp(Math.log(r0), Math.log(1.5), m * m * 0.75 + m * 0.25)); return [lerp(x, 0, m), lerp(0.72, 0.95 + r * 0.55, m * m), y > 190 || moon ? r : 0.032, 0.2]; };
    if (!moon) { U.dB.value.set(0.24, 0.72, lerp(0.034, 0.07, ramp(y, 150, goal)), 0.2); U.dC.value.z = 0; }
    else {
      const m = ramp(y, 0, goal);
      if (orbit) U.dB.value.z = 0;
      else if (S.big) U.dB.value.set(lerp(-0.16, -0.3, m), lerp(0.5, -0.1, smooth(ramp(y, 60, 420))), lerp(S.big, 0.05, smooth(m)), 0.35 + t * 0.004); // el planeta de esta luna, enorme en su cielo
      else if (mars) U.dB.value.set(-0.24, lerp(0.74, 0.1, smooth(ramp(y, 80, 420))), lerp(0.05, 0.02, m), 0.35);
      else U.dB.value.set(lerp(-0.2, -0.32, m), lerp(0.74, -0.2, smooth(ramp(y, 60, 400))), lerp(0.13, 0.035, m), 0.35 + t * 0.004);
      U.dC.value.set(...near2(orbit ? 60 : 200, orbit ? 0.075 : mars ? 0.03 : 0.024, 0.24));
    }
    if (this.arrive) U.dB.value.z = this.arrive;
    const st = STAGES[this.stage], to = st.next && STAGES[st.next].gal !== st.gal, past = GALAXIES.findIndex((G) => G.id === st.gal) - 1, g = this.gal; g.visible = (to || past >= 0) && y > 260;
    if (g.visible) {
      const m = ramp(y, 300, goal), r = to ? lerp(0.22, 1.5, m * m) : 0.17, a = this.cam.aspect; g.material.uniforms.map.value = this.galTex[to ? STAGES[st.next].gal : GALAXIES[past].id];
      g.material.uniforms.at.value.set(to ? lerp(-0.12, 0, m) / a : -0.2 / a, to ? lerp(0.42, 0.5, m) : lerp(0.35, 0.05, m), r / a, r); g.material.uniforms.k.value = ramp(y, 260, 340) * (to ? 1 - 0.75 * ramp(y, goal - 120, goal - 20) : 0.7);
    }
  }

  particles(sim, dt, vy) {
    const d = this.d, g = sim.stage.g; d.rotation.set(0, 0, 0);
    this.bits.forEach((b, i) => {
      if (b.life > 0) { b.life -= dt; b.v.y -= g * dt; b.p.addScaledVector(b.v, dt); }
      d.position.copy(b.p); d.scale.setScalar(b.life > 0 ? b.s * Math.min(1, b.life * 3) : 0); d.updateMatrix(); this.bitMesh.setMatrixAt(i, d.matrix);
    });
    this.bitMesh.instanceMatrix.needsUpdate = true;
    // Nieve, hojas o pétalos: solo en el patio y por debajo de las nubes
    const fall = LOOK[this.season].fall, wk = fall && this.stage === 'earth' ? 1 - ramp(this.camY, 90, 130) : 0; this.weather.visible = wk > 0;
    if (wk > 0) {
      const snow = this.season === 'invierno', v = snow ? 1.7 : 1.3, T = this.clock = (this.clock || 0) + dt;
      this.wp.forEach((s, i) => { const y = this.camY - 13 + (((s[1] - T * v * (1 + s[3] * 0.08) - this.camY) % 30) + 30) % 30; d.position.set(s[0] + Math.sin(T * 0.8 + s[3]) * 0.9, y, s[2]); d.rotation.set(snow ? 0 : T * 1.4 + s[3], snow ? 0 : T + s[3], 0); const k = wk * (y < 0.05 ? 0 : 1); d.scale.set(k * (snow ? 0.13 : 0.24), k * (snow ? 0.13 : 0.05), k * (snow ? 0.13 : 0.18)); d.updateMatrix(); this.weather.setMatrixAt(i, d.matrix); });
      this.weather.instanceMatrix.needsUpdate = true; d.rotation.set(0, 0, 0);
    }
    const f = ramp(Math.abs(vy), 14, 55); this.streaks.visible = (f > 0.02 || sim.turbo > 0) && sim.u > 8; this.streaks.material.color.set(sim.turbo > 0 ? '#d8ff7a' : '#ffffff');
    if (this.streaks.visible) {
      this.sp.forEach((s, i) => { const y = this.camY - 15 + (((s[1] - this.camY * 0.9) % 30) + 30) % 30; d.position.set(s[0], y, s[2]); d.rotation.z = -sim.wind * 0.16; d.scale.set(1, 1 + f * 7, 1); d.updateMatrix(); this.streaks.setMatrixAt(i, d.matrix); });
      d.rotation.z = 0; this.streaks.instanceMatrix.needsUpdate = true; this.streaks.material.opacity = 0.12 + f * 0.3;
    }
  }

  // Posición en pantalla (px) de un punto del campo de juego.
  toScreen(x, y) { const v = (this.v ??= new THREE.Vector3()).set(x, y, 0.1).project(this.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }
  get unitPx() { return innerHeight / this.view; }
  slower() { if (this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.35); this.resize(); return true; } return false; }
}
export { TOP, FIELD };
