// Todos los modelos 3D, hechos solo con bloques. Cada modelo es una lista de cajas
// [x, y, z, ancho, alto, fondo, color] que se une en una sola malla.
import * as THREE from '../vendor/three.module.js';
import { THINGS } from './objetos.js';
import { WHO, HATS, MARKS } from './looks.js';

const SOLID = new THREE.MeshLambertMaterial({ vertexColors: true });
export const CUBE = new THREE.BoxGeometry(1, 1, 1);
const tmp = new THREE.Color();
export function seeded(n) { return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; }

export function blocks(list) {
  const P = CUBE.attributes.position.array, N = CUBE.attributes.normal.array, I = CUBE.index.array;
  const pos = [], nor = [], col = [], idx = [];
  list.forEach(([x, y, z, w, h, d, c], k) => {
    tmp.set(c);
    for (let i = 0; i < 24; i++) {
      pos.push(P[i * 3] * w + x, P[i * 3 + 1] * h + y, P[i * 3 + 2] * d + z);
      nor.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); col.push(tmp.r, tmp.g, tmp.b);
    }
    for (const i of I) idx.push(i + k * 24);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}
export const node = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent?.add(g); return g; };
export function put(parent, list, x = 0, y = 0, z = 0, material = SOLID) {
  const m = new THREE.Mesh(blocks(list), material); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
}
export function many(parent, list, shadow) { // muchos bloques sueltos: [x, y, z, w, h, d, color]
  const m = new THREE.InstancedMesh(CUBE, new THREE.MeshLambertMaterial(), list.length), d = new THREE.Object3D();
  list.forEach(([x, y, z, w, h, dd, c], i) => { d.position.set(x, y, z); d.scale.set(w, h, dd); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, tmp.set(c)); });
  m.frustumCulled = false; m.castShadow = !!shadow; parent.add(m); return m;
}
// Tejado escalonado
const steps = (x, y, z, w, h, d, n, c, c2) => Array.from({ length: n }, (_, i) => [x, y + h / n * (i + 0.5), z, w * (1 - i / n) , h / n, d, i % 2 && c2 ? c2 : c]);

// ---------- Personaje: un especialista adulto ----------
const SKIN = '#c98d63';
const SUITS = [
  { top: '#b8382f', dark: '#8f2a25', arm: SKIN, leg: '#39527a', leg2: '#2f4467', boot: '#24252b', hand: SKIN, belt: '#24252b' },
  { top: '#c99a2e', dark: '#a67c20', arm: '#c99a2e', leg: '#39527a', leg2: '#2f4467', boot: '#24252b', hand: SKIN, belt: '#24252b' },
  { top: '#3f6b46', dark: '#2f5236', arm: '#3f6b46', leg: '#3a3f4a', leg2: '#2e323b', boot: '#5b3b24', hand: '#24252b', belt: '#24252b', fat: 0.05, fur: '#cbb793' },
  { top: '#d9622b', dark: '#b34d1e', arm: '#d9622b', leg: '#d9622b', leg2: '#b34d1e', boot: '#24252b', hand: '#24252b', belt: '#e8e2c8', fat: 0.05, band: '#e8e2c8' },
  { top: '#e4e6ea', dark: '#b9bec8', arm: '#e4e6ea', leg: '#e4e6ea', leg2: '#c9cdd6', boot: '#6a707e', hand: '#6a707e', belt: '#6a707e', fat: 0.09, band: '#b8382f', pack: '#3a3f4a' },
  { top: '#eee8d8', dark: '#33373f', arm: '#e08a24', leg: '#e08a24', leg2: '#eee8d8', boot: '#33373f', hand: '#33373f', belt: '#33373f', fat: 0.09, band: '#33373f', pack: '#33373f' },
  // Estación (6-10)
  { top: '#cfd6e2', dark: '#7d8798', arm: '#cfd6e2', leg: '#7d8798', leg2: '#cfd6e2', boot: '#33373f', hand: '#33373f', belt: '#33373f', fat: 0.09, band: '#3f8fb0', pack: '#33373f' },
  { top: '#e08a24', dark: '#33373f', arm: '#33373f', leg: '#e08a24', leg2: '#33373f', boot: '#d8dbe2', hand: '#d8dbe2', belt: '#d8dbe2', fat: 0.09, band: '#f1ede4', pack: '#33373f' },
  { top: '#f4f4f0', dark: '#2f5f8f', arm: '#f4f4f0', leg: '#f4f4f0', leg2: '#2f5f8f', boot: '#2f5f8f', hand: '#2f5f8f', belt: '#c9372e', fat: 0.12, band: '#c9372e', pack: '#2f5f8f', plate: '#2f5f8f' },
  { top: '#2b3a5c', dark: '#1c2433', arm: '#f2b632', leg: '#2b3a5c', leg2: '#f2b632', boot: '#f1ede4', hand: '#f1ede4', belt: '#f2b632', fat: 0.11, band: '#f2b632', pack: '#f1ede4', plate: '#f2b632' },
  { top: '#eee8d8', dark: '#6d6a72', arm: '#a9a7b0', leg: '#eee8d8', leg2: '#a9a7b0', boot: '#c9372e', hand: '#c9372e', belt: '#c9372e', fat: 0.11, band: '#c9372e', pack: '#33373f', plate: '#a9a7b0' },
  // Luna (11-15)
  { top: '#dfe3ea', dark: '#5c7fa3', arm: '#5c7fa3', leg: '#dfe3ea', leg2: '#5c7fa3', boot: '#33373f', hand: '#33373f', belt: '#e6b23a', fat: 0.1, band: '#8fd3e8', pack: '#33373f' },
  { top: '#5c7fa3', dark: '#3a5673', arm: '#dfe3ea', leg: '#5c7fa3', leg2: '#3a5673', boot: '#c9372e', hand: '#c9372e', belt: '#33373f', fat: 0.1, band: '#f1ede4', pack: '#c9372e' },
  { top: '#e6b23a', dark: '#a8761a', arm: '#e6b23a', leg: '#dfe3ea', leg2: '#e6b23a', boot: '#33373f', hand: '#33373f', belt: '#33373f', fat: 0.12, band: '#a8761a', pack: '#33373f', plate: '#f6d774' },
  { top: '#f1ede4', dark: '#c9372e', arm: '#c9372e', leg: '#f1ede4', leg2: '#c9372e', boot: '#33373f', hand: '#f07a2e', belt: '#f07a2e', fat: 0.12, band: '#f07a2e', pack: '#f07a2e', plate: '#c9372e' },
  { top: '#2f6f6a', dark: '#1f4d4a', arm: '#f1ede4', leg: '#2f6f6a', leg2: '#f1ede4', boot: '#e08a24', hand: '#e08a24', belt: '#e08a24', fat: 0.12, band: '#e6b23a', pack: '#e6b23a', plate: '#e6b23a' },
  // Marte (16-20)
  { top: '#c8a27a', dark: '#8a6546', arm: '#c8a27a', leg: '#8a6546', leg2: '#c8a27a', boot: '#33373f', hand: '#33373f', belt: '#33373f', fat: 0.12, band: '#f1ede4', pack: '#33373f' },
  { top: '#474d5a', dark: '#c9372e', arm: '#474d5a', leg: '#474d5a', leg2: '#c9372e', boot: '#c9372e', hand: '#c9372e', belt: '#f1ede4', fat: 0.12, band: '#f1ede4', pack: '#c9372e' },
  { top: '#a63a22', dark: '#6d2415', arm: '#e6b23a', leg: '#a63a22', leg2: '#e6b23a', boot: '#33373f', hand: '#33373f', belt: '#e6b23a', fat: 0.14, band: '#f1ede4', pack: '#e6b23a', plate: '#d95a34' },
  { top: '#f1ede4', dark: '#474d5a', arm: '#474d5a', leg: '#f1ede4', leg2: '#474d5a', boot: '#f07a2e', hand: '#f07a2e', belt: '#f07a2e', fat: 0.14, band: '#f07a2e', pack: '#ffb84d', plate: '#ffb84d' },
  { top: '#6a4f96', dark: '#443066', arm: '#e6b23a', leg: '#6a4f96', leg2: '#443066', boot: '#f1ede4', hand: '#f1ede4', belt: '#e6b23a', fat: 0.14, band: '#e6b23a', pack: '#f1ede4', plate: '#e6b23a' },
];
// De Júpiter en adelante: seis colores por sitio y siempre las mismas cinco prendas, cada vez más blindadas.
const FAR = [
  ['#b5653a', '#6d3a22', '#efe0c6', '#33373f', '#e6b23a', '#c9372e'], ['#e4ebf0', '#3f7fa8', '#b5562e', '#24374a', '#f07a2e', '#8fc6dc'], // Júpiter, Europa
  ['#d9b45a', '#6a4f96', '#f1ede4', '#33373f', '#8f6ec0', '#3a2a5a'], ['#d8842a', '#33424f', '#f0d29a', '#20262e', '#4fb0a8', '#8a3f1c'], // Saturno, Titán
  ['#7fc6cf', '#2f6f8f', '#f4f8f8', '#24374a', '#e08a24', '#c9eef0'], ['#77736f', '#c9372e', '#e8e4da', '#2b2a2c', '#f2b632', '#4a5a4a'], // Urano, Titania
  ['#2f52ac', '#1c2f66', '#e6b23a', '#10172e', '#8fb8ff', '#f1ede4'], ['#dc9a98', '#6b3f56', '#f6ece6', '#3a2734', '#5fc0c8', '#8f4a62'], // Neptuno, Tritón
  ['#f4f0e6', '#a8761a', '#e6b23a', '#2a2420', '#f6d774', '#c8381a'], // Próxima
  ['#3f8f6a', '#5a3a66', '#e8c24a', '#2a2440', '#d46aa6', '#8fe0c0'], ['#a8483a', '#4a2024', '#d8c6a4', '#24161a', '#ffb04a', '#6d3a2c'],
  ['#1f7f94', '#8f4f6f', '#f2a48e', '#14384a', '#8ff5ff', '#f0b545'], ['#8a4ab0', '#3a2a4a', '#e0b84a', '#241a30', '#f46ab0', '#4aa89a'],
  ['#fbe9b8', '#2f4a8a', '#f2b632', '#24304a', '#ffffff', '#b5562e'], // M31-V1
  ['#a48ae0', '#3f4a8a', '#c8f4ea', '#26264a', '#ff9ad0', '#5fd0c0'], ['#e0a83a', '#5a7a3a', '#fff4d8', '#3f3424', '#f07a4a', '#8ab8d8'],
  ['#dfeaff', '#1f3f9a', '#7ab0ff', '#141c3a', '#f2b632', '#3f6ae0'], // Romano
  ['#b8763a', '#4a4f58', '#e8d0a0', '#24262b', '#5fd0b8', '#8a4a24'], ['#2a3f6a', '#14182c', '#5ff0c8', '#0c0e1c', '#f060d0', '#3a6ab0'],
  ['#2c2838', '#ff9a3a', '#e8e2f0', '#0e0c16', '#ffc85a', '#6a4a9a'],
  ['#f08ab0', '#7a3a24', '#fff0e8', '#4a241c', '#5ac8c0', '#ffd05a'], ['#6a8a3a', '#6a4a2c', '#f0e0b8', '#2c2418', '#f07a2a', '#4a7a6a'], // C-310, D-77
  ['#e4dcfa', '#3a2a6a', '#4af0e8', '#1c1438', '#b48af4', '#7a58d0'], // Púlsar
  ['#4a3a6a', '#1c1628', '#e8e4f4', '#100c18', '#f08a2a', '#6a9a5a'], ['#3a4ae0', '#1c1450', '#ff5ac8', '#100c30', '#ffe04a', '#4affd8'], // F-404, P-8
  ['#3c332c', '#ffb43a', '#f4e8d0', '#100c0a', '#a8d0ff', '#a83c10']]; // Coloso M87
for (const [a, b, c, k, e, f] of FAR) SUITS.push(
  { top: a, dark: b, arm: a, leg: b, leg2: a, boot: k, hand: k, belt: k, fat: 0.12, band: c, pack: k },
  { top: c, dark: b, arm: b, leg: c, leg2: b, boot: k, hand: k, belt: e, fat: 0.13, band: e, pack: a, plate: a },
  { top: b, dark: k, arm: c, leg: b, leg2: k, boot: e, hand: e, belt: e, fat: 0.14, band: e, pack: e, plate: c },
  { top: k, dark: b, arm: a, leg: k, leg2: a, boot: c, hand: c, belt: e, fat: 0.15, band: e, pack: a, plate: e },
  { top: f, dark: a, arm: a, leg: f, leg2: a, boot: b, hand: b, belt: e, fat: 0.15, band: e, pack: b, plate: e });
// Colores elegidos en el vestuario: [principal, segundo, detalles]. Sin elegir, los del propio traje.
function paint(suit, cold, [a, b, c], skin) {
  const s = { ...suit }, bare = (k) => s[k] === SKIN;
  if (a) { if (cold > 2) s.leg = a; if (!bare('arm') && cold < 4) s.arm = a; s.top = a; if (s.plate) s.plate = a; }
  if (b) { s.dark = b; if (cold <= 2) s.leg = b; if (cold > 3) s.arm = b; s.leg2 = b; }
  if (c) { s.belt = s.boot = c; if (s.band) s.band = c; if (s.pack) s.pack = c; if (!bare('hand') && cold > 1) s.hand = c; }
  for (const k of ['arm', 'hand']) if (suit[k] === SKIN) s[k] = skin;
  return s;
}
// Una skin de la máquina con el traje puesto: la cabeza y el torso son suyos; mangas, pantalón, botas, bandas y consola, del traje equipado.
// Sin traje (nivel 0) sale con su ropa. Los colores elegidos cambian los suyos allí donde aparezcan, también en la cabeza.
function wear(F, U, cold, [a, b, c]) {
  const own = { top: F[0], arm: F[0], dark: F[1], leg: F[2], leg2: F[2], boot: F[3], hand: F[4], belt: F[5] };
  const s = cold ? { ...own, arm: U.arm, dark: U.dark, leg: U.leg, leg2: U.leg2, boot: U.boot, belt: U.belt, hand: cold > 1 ? U.hand : F[4], fat: U.fat, fur: U.fur, band: U.band, pack: U.pack, plate: U.plate } : own;
  if (a) { s.top = a; if (cold < 4) s.arm = a; if (F[2] === F[0] || cold > 2) s.leg = a; if (F[4] === F[0] && cold < 2) s.hand = a; }
  if (b) { s.dark = s.leg2 = b; if (F[2] !== F[0] && cold < 3) s.leg = b; if (cold > 3) s.arm = b; }
  if (c) { s.belt = s.boot = c; if (s.band) s.band = c; if (s.plate) s.plate = c; if (s.pack) s.pack = c; if (cold > 1) s.hand = c; }
  return s;
}
function dyed(list, F, [a, b, c]) {
  const to = new Map(); for (const [k, v] of [[F[5], c], [F[3], c], [F[1], b], [F[2] === F[0] ? F[0] : F[2], F[2] === F[0] ? a : b], [F[0], a]]) if (v) to.set(k, v); else to.delete(k);
  return to.size ? list.map((o) => (to.has(o[6]) && !(o[6] === '#f4f1ea' && o[5] <= 0.03) ? [...o.slice(0, 6), to.get(o[6])] : o)) : list; // el blanco de los ojos no se tiñe
}
const TANKS = ['#3f8fb0', '#3f8fb0', '#3f8fb0', '#3f8fb0', '#3f8fb0', '#d8dbe2', '#f2b632', '#3f8fb0', '#f1ede4', '#e08a24', '#a9a7b0', '#8fd3e8', '#a9b0bd', '#58b04a', '#7ed36a', '#e6b23a', '#c9372e', '#58b04a', '#8fd3e8', '#f07a2e', '#b48cf0', ...FAR.flatMap(([a, b, c, k, e, f]) => [b, c, a, e, f])];
const VISOR = ['#bfe6f5', '#f0b545', '#8fd3e8', '#f07a2e'];
export function makeKid() {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const root = node(), spin = node(root, 0, 1.05, 0), body = node(spin, 0, -1.05, 0);
  const head = node(body, 0, 1.52, 0), armL = node(body, -0.36, 1.44, 0), armR = node(body, 0.36, 1.44, 0), legL = node(body, -0.15, 0.86, 0), legR = node(body, 0.15, 0.86, 0);
  const elbowL = node(armL, 0, -0.32, 0), elbowR = node(armR, 0, -0.32, 0), kneeL = node(legL, 0, -0.42, 0), kneeR = node(legR, 0, -0.42, 0);
  const slot = {}; for (const [k, p] of Object.entries({ torso: body, head, armL, armR, legL, legR, elbowL, elbowR, kneeL, kneeR })) slot[k] = put(p, [[0, 0, 0, 0.01, 0.01, 0.01, '#000']], 0, 0, 0, mat);
  const glass = new THREE.MeshLambertMaterial({ color: '#bfe6f5', transparent: true, opacity: 0.3, depthWrite: false });
  const visor = new THREE.Mesh(CUBE, glass); visor.position.set(0, 0.24, 0.05); visor.scale.set(0.62, 0.52, 0.6); head.add(visor);
  const ice = new THREE.Mesh(CUBE, new THREE.MeshLambertMaterial({ color: '#9fdcf5', transparent: true, opacity: 0.55 })); ice.scale.set(1.3, 2.4, 1.1); ice.visible = false; spin.add(ice);
  const set = (k, list) => { slot[k].geometry.dispose(); slot[k].geometry = blocks(list); };
  const kid = { root, spin, body, head, armL, armR, legL, legR, elbowL, elbowR, kneeL, kneeR };
  kid.style = { who: 'base', hat: 'no', mark: 'no', c: [null, null, null] };
  // `bare`: sin casco, para ver la cara y el pelo en el vestuario
  // `kid.plain`: en el Taller se ve el traje de verdad, aunque lleves puesta una skin de la máquina
  kid.suit = (cold, o2, bare) => {
    const Y = kid.style, W = WHO[Y.who], SKIN_ = W.skin, U = SUITS[cold], full = !!W.fit && !kid.plain, F = W.fit || [];
    // Una skin completa se pone el traje y la bombona por encima de lo suyo
    const s = full ? wear(F, U, cold, Y.c) : paint(U, cold, Y.c, SKIN_);
    const f = s.fat || 0, helm = !bare && (o2 >= 3 || cold >= 4), T = [];
    const front = Math.max(0.165 + f / 2, cold === 2 ? 0.205 : 0); if (full) T.push(...dyed(W.body(front), F, Y.c));
    T.push([0, 1.2, 0, 0.56 + f, 0.6, 0.3 + f, s.top], [0, 0.93, 0, 0.54 + f, 0.16, 0.29 + f, s.leg], [0, 1.0, 0, 0.57 + f, 0.07, 0.31 + f, s.belt], [0, 1.0, 0.16 + f / 2, 0.1, 0.09, 0.03, '#d8c56a']);
    if (cold === 0 && !full) T.push([0, 1.47, 0.03, 0.2, 0.07, 0.27, SKIN_], [0, 1.3, 0.155, 0.56, 0.07, 0.01, '#e8e2c8']);
    if (cold === 1) T.push([0, 1.2, 0.17, 0.04, 0.55, 0.03, '#e8e2c8'], [0, 1.5, -0.08, 0.42, 0.14, 0.24, s.dark], [-0.15, 1.08, 0.165, 0.17, 0.15, 0.03, s.dark], [0.15, 1.08, 0.165, 0.17, 0.15, 0.03, s.dark]);
    if (cold === 2) { for (const y of [1.08, 1.24, 1.4]) T.push([0, y, 0, 0.65, 0.11, 0.39, s.top]); T.push([0, 1.52, 0, 0.5, 0.13, 0.42, s.fur], [0, 1.2, 0.2, 0.05, 0.5, 0.02, '#24252b']); }
    if (s.band) T.push([0, 1.36, 0, 0.6 + f, 0.05, 0.33 + f, s.band]);
    if (cold === 3) T.push([-0.17, 1.2, 0, 0.06, 0.6, 0.37, s.band], [0.17, 1.2, 0, 0.06, 0.6, 0.37, s.band]);
    if (full && s.pack) T.push([0, 1.25, -0.27, 0.54, 0.66, 0.2, s.dark], [0, 0.95, front + 0.05, 0.34, 0.14, 0.1, s.pack], [-0.09, 0.97, front + 0.11, 0.07, 0.05, 0.02, '#c9372e'], [0.01, 0.97, front + 0.11, 0.07, 0.05, 0.02, '#58b04a'], [0.1, 0.94, front + 0.11, 0.08, 0.04, 0.02, '#8fd3e8']); // la consola va al cinturón, para no tapar su pecho
    else if (s.pack) T.push([0, 1.2, 0.23, 0.34, 0.24, 0.12, s.pack], [-0.09, 1.23, 0.3, 0.07, 0.06, 0.02, '#c9372e'], [0.03, 1.23, 0.3, 0.07, 0.06, 0.02, '#58b04a'], [0.1, 1.14, 0.3, 0.1, 0.04, 0.02, '#8fd3e8'], [0, 1.25, -0.27, 0.54, 0.66, 0.2, s.dark]);
    const tank = TANKS[o2];
    if (full && o2) for (const x of [-0.23, 0.23]) T.push([x, 1.24, front, 0.07, 0.52, 0.04, '#33373f'], [x, 1.515, -0.04, 0.07, 0.04, 0.4 + f, '#33373f'], [x, 1.36, front + 0.02, 0.09, 0.07, 0.03, tank]); // correas de la bombona
    if (full && o2) T.push([0.31, 1.52, 0.02, 0.07, 0.07, 0.42 + f, tank], [0.31, 1.42, front + 0.04, 0.07, 0.24, 0.06, tank], [0.2, 1.33, front + 0.05, 0.2, 0.07, 0.06, tank]); // y su tubo
    if (s.plate) T.push([-0.36, 1.46, 0, 0.26, 0.12, 0.44, s.plate], [0.36, 1.46, 0, 0.26, 0.12, 0.44, s.plate], ...(full ? [] : [[0, 1.4, 0.24, 0.5, 0.1, 0.06, s.plate]]));
    if (o2 === 1 || o2 === 2 || o2 === 3) T.push([0, 1.2, -0.26 - f, 0.2, 0.52, 0.2, tank], [0, 1.5, -0.26 - f, 0.08, 0.1, 0.08, '#d8dbe2'], [0, 1.28, -0.26 - f, 0.22, 0.05, 0.22, '#e8e2c8']);
    if (o2 >= 4) for (const x of [-0.16, 0.16]) T.push([x, 1.24, -0.38, 0.2, 0.66, 0.2, tank], [x, 1.62, -0.38, 0.08, 0.1, 0.08, '#d8dbe2'], [x, 1.32, -0.38, 0.22, 0.05, 0.22, '#e08a24']);
    // Del nivel 6 en adelante el equipo de aire crece: mochila, luces y alerones
    if (o2 >= 6) { const e = (o2 - 1) % 5 + 1; T.push([0, 1.3, -0.52, 0.3, 0.5, 0.14, '#33373f'], [0, 1.42, -0.6, 0.18, 0.12, 0.04, tank]); if (e >= 2) T.push([0, 1.2, -0.6, 0.18, 0.12, 0.04, '#f6d774']); if (e >= 3) T.push([-0.36, 1.3, -0.38, 0.14, 0.5, 0.16, tank], [0.36, 1.3, -0.38, 0.14, 0.5, 0.16, tank]); if (e >= 4) T.push([-0.36, 0.98, -0.38, 0.1, 0.14, 0.1, '#33373f'], [0.36, 0.98, -0.38, 0.1, 0.14, 0.1, '#33373f'], [0, 1.72, -0.5, 0.5, 0.1, 0.1, '#d8dbe2']); if (e >= 5) T.push([-0.56, 1.5, -0.42, 0.3, 0.3, 0.05, tank], [0.56, 1.5, -0.42, 0.3, 0.3, 0.05, tank]); }
    const z = full ? front + 0.045 : s.pack ? 0.315 : cold === 2 ? 0.215 : 0.17 + f / 2, px = s.pack ? 0.046 : 0.056;
    MARKS[Y.mark].art.forEach((r, j) => [...r].forEach((k, i) => { if (k !== '.') T.push([(i - 3) * px, 1.22 + (3 - j) * px, z, px, px, 0.03, k === 'x' ? '#f6f2e6' : k === 'o' ? '#f2b632' : k === 'r' ? '#e0483a' : '#1c1a20']); }));
    set('torso', T);
    const cap = !full && !bare && (cold === 2 || cold === 3), H = full ? dyed(W.head(), F, Y.c) : W.head(helm || cap);
    if (cap) H.push([0, 0.44, 0, 0.44, 0.16, 0.42, cold === 2 && !Y.c[0] ? '#8f2a25' : s.dark], [0, 0.38, 0, 0.46, 0.08, 0.44, cold === 2 && !Y.c[0] ? '#b8382f' : s.band || s.top]);
    if (o2 === 2 && !bare && !full) H.push([0, 0.11, 0.22, 0.24, 0.18, 0.12, '#24252b'], [0, 0.09, 0.3, 0.1, 0.1, 0.06, tank], [0, 0.17, 0, 0.42, 0.04, 0.4, '#24252b']);
    const cap_ = Y.c[0] || (cold ? U.top : s.dark);
    if (helm && full) H.push([0, -0.05, 0, 0.74, 0.08, 0.68, cap_], [0, -0.05, 0.02, 0.5, 0.085, 0.7, s.band || s.belt], [-0.39, 0.22, -0.1, 0.06, 0.24, 0.24, cap_], [0.39, 0.22, -0.1, 0.06, 0.24, 0.24, cap_]);
    else if (helm) { const c = s.pack ? s.top : '#d8dbe2'; H.push([0, 0.52, -0.02, 0.68, 0.08, 0.66, c], [0, -0.04, 0, 0.66, 0.08, 0.6, c], [0, 0.24, -0.32, 0.68, 0.58, 0.08, c], [-0.32, 0.24, -0.14, 0.06, 0.5, 0.36, c], [0.32, 0.24, -0.14, 0.06, 0.5, 0.36, c], [0.36, 0.3, -0.05, 0.05, 0.16, 0.16, s.band || '#b8382f']); }
    H.push(...HATS[Y.hat].make(helm && !full ? 1.5 : 1)); // el adorno va por encima del casco
    set('head', H);
    visor.visible = helm; glass.color.set(VISOR[o2 >= 5 ? 1 + (Math.floor(o2 / 5) - 1) % 3 : 0]); glass.opacity = full ? 0.14 : o2 >= 5 ? 0.42 : 0.26;
    if (full) { visor.scale.set(0.8, 0.72, 0.76); visor.position.set(0, 0.34, 0); glass.color.set('#dff4ff'); } else { visor.scale.set(0.62, 0.52, 0.6); visor.position.set(0, 0.24, 0.05); } // burbuja, para que la cabeza se vea entera
    const w = 0.17 + f, sleeve = cold === 0 && !full;
    for (const k of ['armL', 'armR']) set(k, [[0, -0.13, 0, w, 0.38, w + 0.02, s.arm], ...(sleeve ? [[0, -0.02, 0, w + 0.03, 0.19, w + 0.05, s.top]] : []), ...(s.band ? [[0, -0.2, 0, w + 0.02, 0.05, w + 0.04, s.band]] : [])]);
    for (const k of ['elbowL', 'elbowR']) set(k, [[0, -0.12, 0, w - 0.01, 0.3, w, s.arm], [0, -0.32, 0.01, w - 0.01, 0.13, w + 0.01, s.hand]]);
    for (const k of ['legL', 'legR']) set(k, [[0, -0.2, 0, 0.23 + f, 0.46, 0.25 + f, s.leg]]);
    for (const k of ['kneeL', 'kneeR']) set(k, [[0, -0.14, 0, 0.21 + f, 0.34, 0.23 + f, s.leg2], [0, -0.35, 0.04, 0.23 + f, 0.14, 0.34 + f, s.boot], [0, -0.41, 0.04, 0.24 + f, 0.04, 0.36 + f, '#e8e2c8'], ...(s.band ? [[0, -0.08, 0, 0.23 + f, 0.05, 0.25 + f, s.band]] : [])]);
  };
  kid.mood = (state) => { ice.visible = state === 'cold'; mat.color.set(state === 'burn' ? '#4a3630' : state === 'cold' ? '#8fc3ea' : state === 'air' ? '#a596d8' : state === 'ouch' ? '#ff9c8a' : '#ffffff'); };
  return kid;
}

// ---------- Trampolín cuadrado; la lona son losetas que se hunden ----------
const TRAMPS = [['#2f5f8f', '#24262d', '#b9bec8'], ['#b8382f', '#24262d', '#b9bec8'], ['#3f6b46', '#1d2025', '#d8dbe2'], ['#e08a24', '#2b2233', '#e8e2c8'], ['#5a4a8f', '#1b1a26', '#d8dbe2'], ['#c9372e', '#16171c', '#e6b23a'],
  ['#cfd6e2', '#1c2433', '#3f8fb0'], ['#3f8fb0', '#1c2433', '#d8dbe2'], ['#e6b23a', '#33373f', '#f1ede4'], ['#2b3a5c', '#10141f', '#e6b23a'], ['#f1ede4', '#27477f', '#c9372e'], ['#e08a24', '#10141f', '#d8dbe2'],
  ['#d8dbe2', '#33373f', '#e08a24'], ['#5c7fa3', '#1d2430', '#d8dbe2'], ['#e6b23a', '#2b2f38', '#d8dbe2'], ['#4a505d', '#16171c', '#8fd3e8'], ['#27477f', '#16171c', '#e6b23a'], ['#6a4f96', '#16171c', '#8fd3e8'],
  ['#a63a22', '#2a1a16', '#d8dbe2'], ['#8a6546', '#2a1a16', '#e6b23a'], ['#33373f', '#101116', '#c9372e'], ['#c0467a', '#1b1420', '#f1ede4'], ['#2f6f6a', '#101a1a', '#8ff0d8'], ['#c9372e', '#16171c', '#f1ede4'],
  ...FAR.flatMap(([a, b, c, k, e, f]) => [[a, k, c], [c, k, e], [b, k, c], [e, k, '#d8dbe2'], [f, k, a], [a, b, e]])];
export function makeTrampoline() {
  const root = node(), N = 11, S = 0.36, tiles = new THREE.InstancedMesh(CUBE, new THREE.MeshLambertMaterial(), N * N), d = new THREE.Object3D();
  tiles.receiveShadow = true; tiles.frustumCulled = false; root.add(tiles);
  let frame;
  const t = {
    root,
    look(level) {
      const [a, b, c] = TRAMPS[level], L = [], R = 2.42;
      for (const s of [-1, 1]) {
        L.push([0, 1, s * R, R * 2 + 0.3, 0.2, 0.3, a], [s * R, 1, 0, 0.3, 0.2, R * 2 + 0.3, a]);
        for (const q of [-1, 1]) L.push([s * R, 0.45, q * R, 0.2, 0.9, 0.2, c], [s * R, 0.05, q * R, 0.42, 0.1, 0.42, a], [s * R, 1.02, q * R, 0.4, 0.26, 0.4, c]);
        for (let i = -5; i <= 5; i++) L.push([i * 0.4, 1, s * 2.13, 0.08, 0.06, 0.32, c], [s * 2.13, 1, i * 0.4, 0.32, 0.06, 0.08, c]);
      }
      const e = level % 6; // piezas que se van añadiendo con cada mejora
      if (e >= 2) for (const s of [-1, 1]) for (const q of [-1, 1]) L.push([s * R, 0.5, q * R, 0.32, 0.3, 0.32, a], [s * R, 1.24, q * R, 0.22, 0.2, 0.22, a]);
      if (e >= 3) for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) L.push([i * 0.86, 0.8, s * (R + 0.16), 0.5, 0.16, 0.08, i % 2 ? c : '#f6d774']);
      if (level > 5 && e >= 4) for (const s of [-1, 1]) L.push([s * 3.05, 0.95, -0.9, 1, 0.08, 1.5, '#27477f'], [s * 3.05, 1.0, -0.9, 0.06, 0.03, 1.5, '#8fb4ea'], [s * 3.05, 1.0, -0.9, 1, 0.03, 0.06, '#8fb4ea']);
      if (e === 5) for (const s of [-1, 1]) L.push([s * 2.8, 0.75, 0, 0.4, 1, 0.4, '#d8dbe2'], [s * 2.8, 1.36, 0, 0.26, 0.24, 0.26, '#c9372e'], [s * 2.8, 0.17, 0, 0.3, 0.18, 0.3, '#33373f'], [s * 3.06, 0.45, 0, 0.14, 0.4, 0.1, '#c9372e'], [s * 2.8, 1.0, 0, 0.42, 0.1, 0.42, '#33373f']);
      if (frame) { root.remove(frame); frame.geometry.dispose(); }
      frame = put(root, L);
      const mid = (N - 1) / 2; for (let i = 0; i < N * N; i++) { const x = i % N - mid, z = Math.floor(i / N) - mid, ring = Math.max(Math.abs(x), Math.abs(z)); tiles.setColorAt(i, tmp.set(ring === 2 || (ring === 0) ? a : b)); }
      tiles.instanceColor.needsUpdate = true; t.sag(0);
    },
    sag(depth, x = 0) {
      for (let i = 0; i < N * N; i++) {
        const px = (i % N - 5) * S, pz = (Math.floor(i / N) - 5) * S, edge = 1 - Math.max(Math.abs(px), Math.abs(pz)) / 2.16, near = Math.exp(-((px - x) ** 2 + pz * pz) / 1.8);
        d.position.set(px, 1 - depth * Math.max(0, edge) ** 0.6 * (0.35 + 0.65 * near), pz); d.scale.set(S - 0.015, 0.1, S - 0.015); d.updateMatrix(); tiles.setMatrixAt(i, d.matrix);
      }
      tiles.instanceMatrix.needsUpdate = true;
    },
  };
  return t;
}

// ---------- Cosas del cielo ----------
// Halo pixelado: señala todo lo que conviene coger. Los obstáculos nunca brillan.
const haloTex = (() => {
  const n = 20, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
  for (let i = 0; i < n * n; i++) { const a = i % n - 9.5, b = Math.floor(i / n) - 9.5, d = Math.hypot(a, b) / 9.5, k = Math.round(Math.max(0, 1 - d) ** 1.3 * 6) / 6; x.fillStyle = `rgba(255,255,255,${k})`; x.fillRect(i % n, Math.floor(i / n), 1, 1); }
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; return t;
})();
const LIT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0.03 });
function shine(g, color, size) {
  const S = (c, o, z) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: c, transparent: true, opacity: o, depthWrite: false, fog: false })); s.position.z = z; g.add(s); return s; };
  const out = S(color, 1, -0.9), core = S('#ffffff', 0.95, -0.8), rays = node(g, 0, 0, -0.7);
  if (size > 2.4) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, m = new THREE.Mesh(CUBE, new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); m.position.set(Math.cos(a) * size * 0.4, Math.sin(a) * size * 0.4, 0); m.scale.setScalar(0.17); rays.add(m); }
  return (t, y) => { const p = 1 + Math.sin(t * 6 + y) * 0.14; out.scale.setScalar(size * p); core.scale.setScalar(size * 0.62 * p); rays.rotation.z = t * 1.4; rays.scale.setScalar(p); };
}
const prize = (list, color, size, scale, turn) => () => {
  const g = node(), m = put(g, list, 0, 0, 0, LIT), glow = shine(g, color, size); m.castShadow = false; m.scale.setScalar(scale);
  g.userData.tick = (t, o) => { turn(m, t, o); glow(t, o.y); }; return g;
};
export const model = (list, tick, extra) => () => { const g = node(), m = put(g, list); m.castShadow = false; const e = extra?.(g) || {}; g.userData.tick = (t, o) => tick(g, t, o, e); return g; };
const GOLD = '#e6b23a', GOLD2 = '#f6d774', GOLD3 = '#b98522';
// Aro para atravesar al caer: tumbado y un poco inclinado hacia la cámara. Turbo: tres flechas hacia arriba.
const HOOP = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [Math.cos(a) * 1.15, Math.sin(a) * 0.5, Math.sin(a) * -0.9, 0.42, 0.24, 0.3, i % 2 ? '#fff6d8' : '#ff5fa8']; });
const CHEV = [-0.45, 0.05, 0.55].flatMap((y, i) => [[-0.32, y - 0.16, 0, 0.3, 0.2, 0.2], [0, y, 0, 0.42, 0.22, 0.2], [0.32, y - 0.16, 0, 0.3, 0.2, 0.2]].map((b) => [...b, ['#7ed636', '#a8ec4e', '#e4ff9a'][i]]));
export const SKY = {
  ring: prize(HOOP, '#ff7ab8', 3.6, 1, (g, t, o) => { g.rotation.z = Math.sin(t * 3 + o.y) * 0.08; }),
  turbo: prize(CHEV, '#a8f03a', 3, 1.25, (g, t) => { g.position.y = Math.abs(Math.sin(t * 5)) * 0.25; }),
  coin: prize([[0, 0, 0, 0.5, 0.82, 0.16, GOLD], [0, 0, 0, 0.82, 0.5, 0.16, GOLD], [0, 0, 0, 0.68, 0.68, 0.16, GOLD], [0, 0, 0, 0.2, 0.44, 0.22, GOLD2], [0, -0.36, 0, 0.46, 0.1, 0.17, GOLD3]], '#ffd23a', 1.9, 1, (g, t, o) => { g.rotation.y = t * 2.6 + o.y * 0.4; }),
  air: prize([[0, 0, 0, 0.46, 1, 0.46, '#3f8fb0'], [0, 0.12, 0, 0.48, 0.2, 0.48, '#f1ede4'], [0, 0.6, 0, 0.24, 0.2, 0.24, '#b9bec8'], [0, 0.74, 0, 0.42, 0.1, 0.14, '#c9372e'], [0, -0.53, 0, 0.5, 0.1, 0.5, '#24252b']], '#19c8ff', 4.2, 1.2, (g, t) => { g.rotation.set(0, t * 1.6, 0.2); }),
  heat: prize([[0, 0, 0, 0.5, 0.86, 0.5, '#c9372e'], [0, 0.5, 0, 0.42, 0.18, 0.42, '#24252b'], [0, 0.68, 0, 0.3, 0.2, 0.3, '#b9bec8'], [0, 0, 0, 0.52, 0.16, 0.52, '#f1ede4'], [0.36, 0.05, 0, 0.1, 0.5, 0.14, '#24252b'], [0.3, 0.26, 0, 0.16, 0.1, 0.14, '#24252b'], [0.3, -0.16, 0, 0.16, 0.1, 0.14, '#24252b']], '#ff7a1a', 4.2, 1.2, (g, t) => { g.rotation.set(0, t * 1.6, -0.2); }),
  cool: prize([[0, 0, 0, 0.62, 0.9, 0.5, '#f4f8fc'], [0, 0.52, 0, 0.4, 0.16, 0.36, '#6a7fd0'], [0, 0, 0.26, 0.1, 0.56, 0.04, '#5a78e0'], [0, 0, 0.26, 0.5, 0.1, 0.04, '#5a78e0'], [0.15, 0.15, 0.26, 0.1, 0.1, 0.04, '#5a78e0'], [-0.15, 0.15, 0.26, 0.1, 0.1, 0.04, '#5a78e0'], [0.15, -0.15, 0.26, 0.1, 0.1, 0.04, '#5a78e0'], [-0.15, -0.15, 0.26, 0.1, 0.1, 0.04, '#5a78e0'], [0, 0, -0.26, 0.5, 0.1, 0.04, '#5a78e0'], [0, 0, -0.26, 0.1, 0.56, 0.04, '#5a78e0']], '#dfe6ff', 4.4, 1.2, (g, t) => { g.rotation.set(0, Math.sin(t * 1.6) * 0.7, -0.15); }), // bolsa de hielo: el «calor» de las estrellas
  bat: model([[0, 0, 0, 0.44, 0.5, 0.4, '#33263f'], [-0.14, 0.36, 0, 0.12, 0.24, 0.1, '#33263f'], [0.14, 0.36, 0, 0.12, 0.24, 0.1, '#33263f'], [-0.1, 0.1, 0.21, 0.1, 0.1, 0.02, '#f6d774'], [0.1, 0.1, 0.21, 0.1, 0.1, 0.02, '#f6d774'], [-0.06, -0.12, 0.21, 0.05, 0.1, 0.02, '#f1ede4'], [0.06, -0.12, 0.21, 0.05, 0.1, 0.02, '#f1ede4']],
    (g, t, o, e) => { const a = Math.sin(t * 13 + o.seed * 9) * 0.7; e[0].rotation.set(0, a, a * 0.4); e[1].rotation.set(0, -a, -a * 0.4); g.rotation.z = -Math.sign(o.vx) * 0.15; },
    (g) => [-1, 1].map((q) => { const p = node(g, q * 0.2); put(p, [[q * 0.36, 0.06, 0, 0.66, 0.36, 0.07, '#54406a'], [q * 0.82, 0.12, 0, 0.36, 0.24, 0.07, '#54406a'], [q * 0.3, -0.2, 0, 0.2, 0.2, 0.07, '#54406a'], [q * 0.72, -0.08, 0, 0.18, 0.2, 0.07, '#54406a']]); return p; })),
  bird: model([[0, 0, 0, 0.8, 0.32, 0.36, '#3a3f4a'], [0.42, 0.18, 0, 0.32, 0.3, 0.28, '#e9e6de'], [0.66, 0.13, 0, 0.2, 0.1, 0.12, '#e6b23a'], [0.72, 0.07, 0, 0.08, 0.1, 0.1, '#c98a1e'], [0.48, 0.23, 0.145, 0.07, 0.07, 0.01, '#1c1a20'], [0.48, 0.23, -0.145, 0.07, 0.07, 0.01, '#1c1a20'], [-0.52, 0.04, 0, 0.34, 0.08, 0.3, '#e9e6de']],
    (g, t, o, e) => { g.rotation.y = o.vx > 0 ? 0.35 : Math.PI - 0.35; const a = Math.sin(t * 9 + o.seed * 9) * 0.7; e.a.rotation.x = -a; e.b.rotation.x = a; e.a2.rotation.x = -a * 0.7; e.b2.rotation.x = a * 0.7; },
    (g) => { const w = (s) => { const p = node(g, 0, 0.12, s * 0.16); put(p, [[-0.02, 0, s * 0.3, 0.5, 0.08, 0.6, '#4a505d']]); const q = node(p, 0, 0, s * 0.6); put(q, [[-0.06, 0, s * 0.24, 0.38, 0.06, 0.5, '#2a2e36']]); return [p, q]; }; const [a, a2] = w(1), [b, b2] = w(-1); return { a, a2, b, b2 }; }),
  drone: model([[0, 0, 0, 0.7, 0.22, 0.5, '#33373f'], [0, 0.13, 0, 0.4, 0.08, 0.3, '#4a505d'], [0, -0.17, 0.12, 0.2, 0.16, 0.2, '#16171c'], [0, -0.17, 0.225, 0.1, 0.08, 0.02, '#c9372e'], ...[-1, 1].flatMap((x) => [-1, 1].flatMap((z) => [[x * 0.5, 0.04, z * 0.34, 0.4, 0.08, 0.1, '#4a505d'], [x * 0.66, 0.1, z * 0.34, 0.12, 0.2, 0.12, '#e08a24']]))],
    (g, t, o, e) => { e.r.forEach((m) => { m.rotation.y = t * 34; }); g.rotation.z = -Math.sign(o.vx) * 0.16; },
    (g) => ({ r: [-1, 1].flatMap((x) => [-1, 1].map((z) => put(g, [[0, 0, 0, 0.66, 0.03, 0.09, '#d8dbe2']], x * 0.66, 0.23, z * 0.34))) })),
  balloon: model([...[[0.7, -0.75], [1.3, -0.4], [1.8, 0.05], [2.1, 0.5], [2.1, 0.95], [1.7, 1.35], [0.9, 1.65]].flatMap(([w, y], i) => [[0, y, 0, w, 0.45, w, i % 2 ? '#e8e2c8' : '#b8382f'], [0, y, 0, w * 0.34, 0.46, w + 0.04, i % 2 ? '#39527a' : '#e8e2c8']]), [0, -1.6, 0, 0.56, 0.42, 0.56, '#7a5230'], [0, -1.38, 0, 0.64, 0.08, 0.64, '#5b3b24'], ...[-1, 1].flatMap((x) => [-1, 1].map((z) => [x * 0.24, -1.15, z * 0.24, 0.04, 0.5, 0.04, '#24252b']))], (g, t, o) => { g.rotation.y = 0.5 + t * 0.15; g.rotation.z = Math.sin(t + o.seed * 6) * 0.05; }),
  probe: model([[0, 0.45, 0, 1.3, 1.1, 1.3, '#eceae4'], [0, 0.45, 0, 1.6, 0.7, 1.0, '#eceae4'], [0, 0.45, 0, 1.0, 0.7, 1.6, '#eceae4'], [0, 1.05, 0, 0.8, 0.3, 0.8, '#ffffff'], [0, -0.22, 0, 0.7, 0.3, 0.7, '#cfccc2'], [0, -0.45, 0, 0.3, 0.2, 0.3, '#b3b0a6'], [0, -0.95, 0, 0.04, 0.9, 0.04, '#24252b'], [0, -1.5, 0, 0.42, 0.34, 0.36, '#e08a24'], [0, -1.5, 0.19, 0.2, 0.14, 0.02, '#24252b']], (g, t, o) => { g.rotation.set(0, 0.4, Math.sin(t * 0.9 + o.seed * 6) * 0.08); }),
  plane: model([[0, 0, 0, 2.6, 0.62, 0.6, '#e9e6de'], [1.42, -0.04, 0, 0.3, 0.46, 0.46, '#d8d4c8'], [1.2, 0.18, 0, 0.26, 0.2, 0.62, '#24303f'], [-1.5, 0.08, 0, 0.5, 0.36, 0.4, '#e9e6de'], [0, -0.12, 0, 2.61, 0.12, 0.62, '#b8382f'], [-1.45, 0.62, 0, 0.5, 0.8, 0.12, '#b8382f'], [-1.6, 0.9, 0, 0.3, 0.3, 0.12, '#8f2a25'], [-1.5, 0.22, 0, 0.44, 0.08, 1.4, '#d8d4c8'], [0.1, -0.1, 0, 0.8, 0.12, 2.2, '#d8d4c8'], [-0.12, -0.1, 0, 0.56, 0.12, 3.5, '#b9bec8'], ...[-0.8, 0.8].map((z) => [0.3, -0.32, z, 0.6, 0.3, 0.3, '#4a505d']), ...[-3, -2, -1, 0, 1, 2].map((i) => [i * 0.32 + 0.1, 0.12, 0.3, 0.14, 0.15, 0.03, '#24303f'])], (g, t, o) => { g.rotation.y = o.vx > 0 ? 0.2 : Math.PI - 0.2; g.rotation.x = 0.12; }),
  satellite: model([[0, 0, 0, 0.6, 0.76, 0.6, GOLD], [0, 0.16, 0, 0.62, 0.08, 0.62, GOLD3], [0, -0.18, 0, 0.62, 0.08, 0.62, GOLD3], [0, 0.48, 0, 0.7, 0.1, 0.7, '#d8dbe2'], [0, 0.62, 0, 0.1, 0.24, 0.1, '#b9bec8'], ...[-1, 1].flatMap((s) => [[s * 0.42, 0, 0, 0.3, 0.08, 0.08, '#b9bec8'], [s * 1.05, 0, 0, 0.98, 0.66, 0.06, '#27477f'], ...[0, 1, 2].flatMap((i) => [-1, 1].map((j) => [s * (0.73 + i * 0.32), j * 0.16, 0.02, 0.27, 0.27, 0.06, '#3b66ad']))])], (g, t, o) => { g.rotation.set(0.25, Math.sin(t * 0.7) * 0.6, o.seed * 6 + t * 0.35); }),
  junk: model([[0, 0, 0, 1.3, 0.8, 0.08, '#27477f'], [-0.3, 0.2, 0.03, 0.5, 0.3, 0.08, '#3b66ad'], [0.35, -0.16, 0.03, 0.4, 0.3, 0.08, '#3b66ad'], [0.75, 0.1, 0, 0.5, 0.12, 0.12, '#b9bec8'], [-0.5, -0.5, 0.1, 0.4, 0.5, 0.4, '#8d8f94'], [-0.5, -0.5, 0.31, 0.2, 0.2, 0.04, '#c9372e'], [0.1, 0.5, 0, 0.1, 0.5, 0.1, '#b9bec8']], (g, t, o) => { g.rotation.set(t * 1.3 + o.seed * 6, t * 0.8, t * 1.1); }),
  meteor: model([[0, 0, 0, 1.0, 0.86, 0.9, '#6d5a50'], [0.1, 0.06, 0.04, 0.8, 1.14, 0.7, '#7d685c'], [-0.05, -0.05, 0, 1.28, 0.6, 0.66, '#5d4c44'], [0.05, 0.05, 0, 0.66, 0.6, 1.2, '#75614f'], [0.18, 0.2, 0.6, 0.24, 0.22, 0.04, '#40342f'], [-0.24, -0.1, 0.47, 0.2, 0.2, 0.04, '#40342f']],
    (g, t, o, e) => { g.children[0].rotation.set(t * 1.1, t * 1.5, 0); e.f.visible = !!o.burn; e.f.rotation.z = Math.atan2(o.vx, -o.vy); e.f.scale.y = 1 + Math.sin(t * 28) * 0.14; },
    (g) => { const f = node(g), M = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }); [[0.9, 0.9, '#e0561f', 0.7], [1.6, 0.6, '#e88a24', 0.65], [2.2, 0.34, '#f2c14a', 0.6]].forEach(([y, w, c, o]) => { const m = new THREE.Mesh(CUBE, M(c, o)); m.position.set(0, y, -0.1); m.scale.set(w, 0.7, w); f.add(m); }); return { f }; }),
};
for (const [id, T] of Object.entries(THINGS)) SKY[`thing:${id}`] = prize(T.b, T.glow, 5, 1.5, (g, t) => { g.rotation.set(0, Math.sin(t * 1.8) * 0.7, Math.sin(t * 1.3) * 0.12); });

// ---------- Texturas pixeladas ----------
function pixels(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter;
  if (repeat) t.repeat.set(...repeat); return t;
}
export function floor(parent, w, h, z, colors, cell, seed) {
  const R = seeded(seed), n = 48, tex = pixels(n, n, (x) => { for (let i = 0; i < n * n; i++) { x.fillStyle = colors[Math.floor(R() ** 1.8 * colors.length)]; x.fillRect(i % n, Math.floor(i / n), 1, 1); } }, [w / (n * cell), h / (n * cell)]);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0, z); m.receiveShadow = true; parent.add(m); return m;
}

// ---------- Patio ----------
const tree = (x, z, s, c, c2) => [[x, s * 0.9, z, s * 0.42, s * 1.8, s * 0.42, '#5b3b24'], [x, s * 2.3, z, s * 1.9, s * 1.5, s * 1.9, c], [x + s * 0.2, s * 3.2, z - s * 0.1, s * 1.3, s * 0.9, s * 1.3, c2], [x - s * 0.8, s * 2.0, z + s * 0.4, s * 0.8, s * 0.8, s * 0.9, c2]];
export function makeYard(L) { // L: colores de la época del año (seasons.js)
  const g = node(), R = seeded(42);
  const land = floor(g, 1600, 1600, -400, L.land, 2.2, 3); land.position.y = -0.06; land.receiveShadow = false;
  const lawn = floor(g, 25, 34, 3, L.lawn, 0.5, 9); lawn.position.y = 0;
  const B = [];
  // Valla de madera
  for (let x = -12.2; x <= 12.2; x += 0.72) B.push([x, 0.95, -13.4, 0.6, 1.9 + (R() - 0.5) * 0.24, 0.14, ['#9a6b3f', '#8d6138', '#a77648'][Math.floor(R() * 3)]]);
  B.push([0, 0.5, -13.55, 25, 0.16, 0.12, '#6e4a2a'], [0, 1.45, -13.55, 25, 0.16, 0.12, '#6e4a2a']);
  for (const s of [-1, 1]) for (let z = -13; z < 16; z += 0.72) B.push([s * 12.4, 0.95, z, 0.14, 1.9 + (R() - 0.5) * 0.24, 0.6, R() < 0.5 ? '#9a6b3f' : '#8d6138']);
  // Casa de tablas
  const hx = -5.9, hz = -11.2;
  for (let i = 0; i < 13; i++) B.push([hx, 0.4 + i * 0.4, hz, 8 + (i % 2) * 0.06, 0.4, 5 + (i % 2) * 0.06, i % 2 ? '#d8cdb2' : '#cfc3a6']);
  B.push([hx, 0.12, hz, 8.3, 0.24, 5.3, '#6a707e']);
  for (let i = 0; i < 6; i++) B.push([hx, 5.55 + i * 0.5, hz, 9.2 - i * 1.5, 0.5, 6.1, i % 2 ? '#7a3a30' : '#87443a'], [hx, 5.5 + i * 0.5, hz + 0.02, 7.6 - i * 1.5, 0.5, 6.12, i % 2 ? '#d8cdb2' : '#cfc3a6']);
  B.push([hx - 2.4, 7.6, hz - 1, 0.9, 2.4, 0.9, '#8a4f3e'], [hx - 2.4, 8.85, hz - 1, 1.1, 0.2, 1.1, '#5d352a']);
  const win = (x, y, w, h) => { const z = hz + 2.56; B.push([hx + x, y, z, w + 0.3, h + 0.3, 0.14, '#f1ede4'], [hx + x, y, z + 0.05, w, h, 0.14, '#3d5a73'], [hx + x - w * 0.22, y + h * 0.2, z + 0.06, w * 0.3, h * 0.36, 0.14, '#7fa6bd'], [hx + x, y, z + 0.08, 0.08, h, 0.12, '#f1ede4'], [hx + x, y - h / 2 - 0.2, z + 0.1, w + 0.5, 0.12, 0.3, '#f1ede4']); };
  win(2.3, 4.1, 1.4, 1.2); win(-0.5, 4.1, 1.4, 1.2); win(-0.5, 1.8, 1.5, 1.3);
  B.push([hx + 2.4, 1.4, hz + 2.55, 1.7, 2.8, 0.14, '#f1ede4'], [hx + 2.4, 1.3, hz + 2.6, 1.3, 2.5, 0.14, '#34566b'], [hx + 2.4, 1.9, hz + 2.65, 0.9, 0.7, 0.12, '#7fa6bd'], [hx + 2.85, 1.25, hz + 2.72, 0.12, 0.12, 0.1, '#e6b23a'], [hx + 2.4, 0.16, hz + 3.3, 2.4, 0.32, 1.5, '#8d8f94'], [hx + 2.4, 3.1, hz + 3.2, 2.5, 0.16, 1.5, '#7a3a30'], [hx + 1.35, 1.6, hz + 3.8, 0.14, 2.9, 0.14, '#f1ede4'], [hx + 3.45, 1.6, hz + 3.8, 0.14, 2.9, 0.14, '#f1ede4']);
  // Árbol grande
  B.push([5.9, 1.9, -9, 0.9, 3.8, 0.9, '#5b3b24'], [5.55, 0.2, -8.6, 0.5, 0.4, 0.5, '#5b3b24'], [4.9, 3.4, -8.7, 1.8, 0.36, 0.36, '#5b3b24']);
  for (const [x, y, z, w, h, c] of [[5.9, 5.0, -9, 4.4, 2.2, 0], [5.9, 6.5, -9, 3.2, 1.4, 1], [4.2, 4.7, -8.4, 1.9, 1.5, 1], [7.5, 5.6, -8.4, 1.8, 1.7, 2], [5.4, 4.4, -7.4, 2.0, 1.2, 2], [6.3, 7.4, -9.2, 1.6, 0.8, 2]]) B.push([x, y, z, w, h, w, L.leaf[c]]);
  // Barbacoa, leña, bidón y neumáticos
  B.push([4.6, 0.95, -5.4, 1.3, 0.5, 0.8, '#24252b'], [4.6, 1.24, -5.4, 1.36, 0.1, 0.86, '#4a505d'], [4.1, 0.35, -5.4, 0.1, 0.7, 0.1, '#4a505d'], [5.1, 0.35, -5.4, 0.1, 0.7, 0.1, '#4a505d'], [5.5, 1.1, -5.4, 0.5, 0.08, 0.7, '#9a6b3f']);
  for (let i = 0; i < 9; i++) B.push([-4.9 + (i % 4) * 0.42 + (i > 3) * 0.2 + (i > 6) * 0.2, 0.2 + Math.floor(i / 4) * 0.4, -5.6, 0.38, 0.38, 1.2, i % 2 ? '#7a5230' : '#8d6138'], [-4.9 + (i % 4) * 0.42 + (i > 3) * 0.2 + (i > 6) * 0.2, 0.2 + Math.floor(i / 4) * 0.4, -4.98, 0.24, 0.24, 0.06, '#d1a56c']);
  B.push([-4.6, 0.16, 1.6, 0.9, 0.32, 0.9, '#24252b'], [-4.6, 0.17, 1.6, 0.4, 0.34, 0.4, '#5a7a2e'], [-4.55, 0.48, 1.65, 0.9, 0.32, 0.9, '#2e3037'], [-4.55, 0.5, 1.65, 0.4, 0.32, 0.4, '#16171c']);
  // Arbustos, piedras y hierba alta
  for (const [x, z, s] of [[0.4, -12.4, 1], [2.3, -12.6, 0.8], [9.6, -12.2, 1.2], [-1.2, -12.7, 0.7]]) B.push([x, 0.45 * s, z, 1.5 * s, 0.9 * s, 1.1 * s, '#4c7a34'], [x + 0.3 * s, 0.95 * s, z, 0.8 * s, 0.4 * s, 0.8 * s, L.snow ? '#f1f6fa' : '#5a8a3c']);
  for (let i = 0; i < 90; i++) { const x = (R() - 0.5) * 23, z = -12 + R() * 21; if (Math.abs(x) < 3.4 && Math.abs(z) < 3.4) continue; const h = 0.14 + R() * 0.22; B.push([x, h / 2, z, 0.09, h, 0.09, L.tuft[0]], [x + 0.14, h * 0.35, z + 0.05, 0.09, h * 0.7, 0.09, L.tuft[1]]); }
  const yard = put(g, B); yard.receiveShadow = true;
  // Perro que mira cómo saltas
  const dog = node(g, 3.5, 0, 1.9); put(dog, [[0, 0.42, -0.1, 0.36, 0.4, 0.7, '#8a5a34'], [0, 0.52, 0.2, 0.34, 0.46, 0.24, '#e8dcc4'], ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => [x * 0.12, 0.12, z * 0.24 - 0.05, 0.12, 0.26, 0.14, z > 0 ? '#e8dcc4' : '#8a5a34'])]); dog.rotation.y = -1.0;
  const dh = node(dog, 0, 0.78, 0.26); put(dh, [[0, 0.1, 0, 0.36, 0.32, 0.32, '#8a5a34'], [0, 0.02, 0.22, 0.2, 0.16, 0.2, '#e8dcc4'], [0, 0.09, 0.32, 0.1, 0.07, 0.04, '#1c1a20'], [-0.17, 0.22, -0.05, 0.08, 0.24, 0.16, '#5b3b24'], [0.17, 0.22, -0.05, 0.08, 0.24, 0.16, '#5b3b24'], [-0.09, 0.16, 0.165, 0.05, 0.06, 0.01, '#1c1a20'], [0.09, 0.16, 0.165, 0.05, 0.06, 0.01, '#1c1a20']]);
  const tail = node(dog, 0, 0.56, -0.45); put(tail, [[0, 0.14, 0, 0.09, 0.34, 0.09, '#8a5a34']]);
  // Barrio
  const T = [];
  for (let r = 0; r < 15; r++) {
    const z = -30 - r * 23, span = 26 + r * 15; T.push([0, -0.01, z + 9.5, 1000, 0.06, 4, '#5f646e']); for (let x = -span; x < span; x += 6) T.push([x, 0.03, z + 9.5, 2, 0.04, 0.24, '#d8cdb2']);
    for (let x = -span; x <= span; x += 13) {
      const px = x + (R() - 0.5) * 4, pz = z + (R() - 0.5) * 4, k = Math.floor(R() * 5);
      if (R() < 0.78) { const w = 6 + R() * 3, h = 3.2 + Math.floor(R() * 3) * 1.1, roof = L.snow ? '#eef4f9' : ['#7a3a30', '#4a505d', '#8a5a34', '#39527a'][Math.floor(R() * 4)]; T.push([px, h / 2, pz, w, h, 6, ['#d8cdb2', '#c9b28a', '#b9695a', '#9fb0b8', '#e2ddd0'][k]], [px, h + 0.4, pz, w + 0.8, 0.8, 6.8, roof], [px, h + 1.2, pz, w * 0.66, 0.8, 6.6, roof], [px, h + 2, pz, w * 0.3, 0.8, 6.4, roof], [px - w * 0.22, h * 0.55, pz + 3.02, 1.1, 1.1, 0.1, '#34566b'], [px + w * 0.22, h * 0.55, pz + 3.02, 1.1, 1.1, 0.1, '#34566b']); }
      T.push(...tree(px + 6.4, pz + 2, 0.9 + R() * 0.7, L.leaf[k % 3], L.leaf[(k + 1) % 3]));
    }
  }
  for (const [x, w, h] of [[-330, 260, 34], [-200, 150, 58], [-70, 190, 30], [90, 170, 46], [230, 220, 64], [380, 240, 36]]) for (let i = 0; i < 4; i++) T.push([x + i * 6, h / 4 * (i + 0.5), -470, w * (1 - i * 0.23), h / 4, 70, L.hill[i % 2]]);
  many(g, T);
  g.userData.head = dh; g.userData.tick = (time, up) => { tail.rotation.z = Math.sin(time * 13) * 0.5; dh.rotation.x = -up; };
  return g;
}

// Suelo de un planeta rocoso. Para uno nuevo basta con otra paleta.
const LANDS = {
  moon: { floor: ['#9b99a0', '#94929a', '#a3a1a8', '#8b8991'], pit: '#6f6d77', rim: ['#aeacb3', '#b9b7be'], rock: ['#7f7d86', '#8f8d96'], hill: ['#807e88', '#88868f'], flag: '#e08a24' },
  mars: { floor: ['#b8643c', '#ae5c36', '#c27046', '#a35430'], pit: '#7d3d22', rim: ['#c97a50', '#d18a5e'], rock: ['#8a4526', '#9c5230'], hill: ['#9a4e2c', '#a85a34'], flag: '#2f6f6a' },
};
export function makeGround(kind) {
  const g = node(), R = seeded(kind === 'moon' ? 7 : 19), C = LANDS[kind];
  floor(g, 660, 660, -210, C.floor, 0.9, 5);
  const B = [];
  const crater = (x, z, r) => { B.push([x, 0.01, z, r * 1.7, 0.06, r * 1.7, C.pit]); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, h = 0.2 + R() * 0.24 * r; B.push([x + Math.cos(a) * r, h / 2, z + Math.sin(a) * r, r * 0.42, h, r * 0.42, C.rim[i % 2]]); } };
  crater(-6, -7, 1.7); crater(4, -14, 2.8); crater(-13, -22, 5); crater(4.6, 3.4, 0.8); crater(15, -36, 7); crater(-4.2, 3.9, 0.6); crater(-30, -60, 9); crater(34, -80, 12);
  for (let i = 0; i < 80; i++) { const z = 6 - R() * 100, s = 0.2 + R() * 0.5 + (-z / 90) * 1.6, x = (R() < 0.5 ? -1 : 1) * (3.8 + R() * (7 - z * 0.6)); B.push([x, s * 0.3, z, s * 1.3, s * 0.6, s, C.rock[0]], [x + s * 0.1, s * 0.7, z, s * 0.7, s * 0.3, s * 0.6, C.rock[1]]); }
  for (let i = 0; i < 18; i++) { const x = -230 + i * 27, w = 34 + R() * 26, h = 12 + R() * 22, z = -190 - R() * 90; for (let k = 0; k < 4; k++) B.push([x + k * 2, h / 4 * (k + 0.5), z, w * (1 - k * 0.22), h / 4, 30 * (1 - k * 0.2), C.hill[k % 2]]); }
  const x = 5.4, z = -8;
  if (kind === 'moon') { // Módulo lunar
  B.push([x, 1.6, z, 2.7, 1, 2.7, GOLD], [x, 1.6, z, 2.9, 0.4, 2.2, GOLD3], [x, 2.75, z, 1.9, 1.3, 1.7, '#d8dbe2'], [x, 2.9, z + 0.2, 1.4, 1.3, 1.8, '#b9bec8'], [x - 0.35, 3, z + 1.12, 0.4, 0.4, 0.06, '#24303f'], [x + 0.35, 3, z + 1.12, 0.4, 0.4, 0.06, '#24303f'], [x, 2.35, z + 1.12, 0.6, 0.6, 0.06, '#4a505d'], [x + 0.6, 3.8, z, 0.08, 0.9, 0.08, '#b9bec8'], [x + 0.6, 4.2, z, 0.6, 0.1, 0.6, '#d8dbe2']);
  for (const a of [-1, 1]) for (const b of [-1, 1]) B.push([x + a * 1.5, 0.9, z + b * 1.5, 0.16, 1.7, 0.16, '#b9bec8'], [x + a * 1.6, 0.08, z + b * 1.6, 0.6, 0.14, 0.6, '#8d8f94']);
  } else { // Vehículo explorador y mesetas
    B.push([4.7, 1.0, -6, 2, 0.5, 1.3, '#e9e6de'], [4.7, 1.32, -6, 2.4, 0.1, 1.6, '#27477f'], [4.2, 1.9, -5.6, 0.12, 1.2, 0.12, '#b9bec8'], [4.2, 2.55, -5.55, 0.6, 0.32, 0.36, '#e9e6de'], [4.06, 2.55, -5.35, 0.14, 0.16, 0.04, '#24252b'], [4.34, 2.55, -5.35, 0.14, 0.16, 0.04, '#24252b'], [5.7, 1.6, -6.3, 0.5, 0.5, 0.5, '#e6b23a']);
    for (const a of [-0.85, 0, 0.85]) for (const b of [-0.8, 0.8]) B.push([4.7 + a, 0.35, -6 + b, 0.6, 0.6, 0.3, '#24252b'], [4.7 + a, 0.35, -6 + b * 1.05, 0.26, 0.26, 0.3, '#b9bec8']);
    for (const [mx, mz, w, h] of [[-34, -90, 26, 17], [30, -110, 34, 24], [-4, -150, 30, 14]]) for (let k = 0; k < 5; k++) B.push([mx + (k % 2) * 0.6, h / 5 * (k + 0.5), mz, w * (1 - k * 0.05), h / 5, w * 0.6, ['#9a4e2c', '#b86a40', '#8a4526', '#c27a4c', '#a85a34'][k]]);
  }
  // Bandera propia: flecha hacia arriba
  B.push([-4.2, 1.6, -3.6, 0.08, 3.2, 0.08, '#d8dbe2'], [-3.4, 2.6, -3.6, 1.55, 1, 0.06, C.flag], [-3.4, 2.6, -3.57, 0.62, 0.62, 0.06, '#24252b'], [-3.4, 2.6, -3.55, 0.3, 0.3, 0.06, '#f1ede4']);
  put(g, B).receiveShadow = true; g.userData.tick = () => {};
  return g;
}

export function makeSkyDecor() {
  const g = node(), R = seeded(11), C = [];
  const cloud = (x, y, z, s) => { const w = s * (3 + R() * 2.5); C.push([x, y, z, w, s * 0.9, s * 1.8, '#ffffff'], [x + w * 0.14, y + s * 0.8, z, w * 0.56, s * 0.8, s * 1.4, '#ffffff'], [x - w * 0.4, y - s * 0.1, z + s * 0.3, w * 0.5, s * 0.6, s * 1.3, '#f2f6fa'], [x + w * 0.46, y + s * 0.1, z - s * 0.1, w * 0.44, s * 0.7, s * 1.2, '#f2f6fa'], [x, y - s * 0.55, z, w * 0.8, s * 0.24, s * 1.5, '#dde7ef']); };
  for (let i = 0; i < 40; i++) { const z = -9 - R() * 46; cloud((R() - 0.5) * (15 - z * 0.95), 60 + R() * 138, z, 0.9 + R() * 1.3 - z * 0.03); }
  for (let i = 0; i < 26; i++) cloud(-46 + i * 3.8, 134 + R() * 7, -54 - R() * 14, 3.4 + R() * 2.6);
  many(g, C).material.emissive.set('#26333f');
  // Everest escalonado
  const E = []; for (let i = 0; i < 16; i++) { const t = i / 16, w = 40 * (1 - t) ** 1.15 + 1.6; E.push([(i % 3 - 1) * 0.9 + i * 0.35, i * 2.4, (i % 2) * 0.8, w, 2.4, w * 0.6, i > 9 ? (i % 2 ? '#ffffff' : '#eef3f7') : i > 7 ? '#c3ccd6' : i % 2 ? '#5d6675' : '#677080']); if (i < 11) E.push([20 + i * 0.2, i * 2 - 4, -8, 28 * (1 - i / 11) + 1, 2, 14 * (1 - i / 11) + 1, i > 7 ? '#eef3f7' : '#525b69']); }
  g.userData.peak = put(g, E, -13, 140, -62);
  // Estación Espacial
  const s = node(g, 0, 318, -9), S = [[0, 0, 0, 6.4, 1.1, 1.1, '#d8dbe2'], [-1.4, 0, 0, 0.3, 1.24, 1.24, '#8d8f94'], [1.4, 0, 0, 0.3, 1.24, 1.24, '#8d8f94'], [0.4, 0, 1.3, 1, 1, 1.6, '#e9e6de'], [0.4, -1, 0, 0.9, 1, 0.9, '#b9bec8'], [0, 0.85, 0, 12.4, 0.28, 0.28, '#8d8f94'], [-2.4, 1.3, 0, 0.8, 1.2, 0.08, '#f1ede4'], [2.4, 1.3, 0, 0.8, 1.2, 0.08, '#f1ede4']];
  for (const x of [-5.6, -4.2, 4.2, 5.6]) for (const y of [-1.2, 2.9]) for (let k = 0; k < 5; k++) S.push([x, y - 1.5 + k * 0.75, 0, 1.15, 0.68, 0.08, k % 2 ? '#9a6420' : '#b07628']);
  put(s, S); g.userData.tick = (t) => { s.rotation.set(0.1, 0.35 + Math.sin(t * 0.2) * 0.12, 0.12); };
  return g;
}

// ---------- Estación espacial: cubierta desde la que se salta ----------
export function makeStation() {
  const g = node(), R = seeded(31), B = [], W = '#d8dbe2', M = '#8d8f94', D = '#4a505d';
  for (let x = -7; x <= 7; x++) for (let z = -7; z <= 9; z++) { const edge = Math.abs(x) === 7 || z === -7; B.push([x, -0.15, z, 0.97, 0.3, 0.97, edge ? ((x + z) % 2 ? '#f2b632' : '#1c2433') : R() < 0.12 ? '#7b828f' : (x + z) % 2 ? '#969ca8' : '#a1a7b3']); }
  B.push([0, -0.8, 1, 13, 1, 15, D], [0, -1.6, 1, 8, 0.8, 11, '#33373f']);
  for (const s of [-1, 1]) for (let z = -6; z <= 8; z += 2) B.push([s * 7.2, 0.5, z, 0.1, 1.1, 0.1, W], [s * 7.2, 1.05, z + 1, 0.08, 0.08, 2, W]);
  // Módulo principal con compuerta y ventanas
  B.push([-4.6, 1.6, -9.4, 5, 3.2, 4, W], [-4.6, 1.6, -9.4, 4, 3.8, 3.4, '#c4c9d3'], [-4.6, 0.5, -7.36, 5.02, 0.24, 0.1, '#c9372e'], [-3.4, 1.35, -7.36, 1.5, 2.2, 0.14, D], [-3.4, 1.35, -7.3, 1.1, 1.8, 0.12, '#24303f'], [-3.4, 1.7, -7.24, 0.6, 0.5, 0.1, '#7fd4ee'], [-5.8, 1.9, -7.36, 1.3, 0.9, 0.12, D], [-5.8, 1.9, -7.3, 1.05, 0.65, 0.12, '#7fd4ee'], [-4.6, 3.9, -9.4, 1.2, 0.9, 1.2, M], [-4.6, 5.2, -9.4, 0.14, 2, 0.14, W], [-4.6, 6.1, -9.4, 1.6, 0.14, 1.6, W], [-4.6, 6.3, -9.4, 0.8, 0.3, 0.8, M]);
  // Cápsula acoplada
  B.push([5.4, 1.3, -8.6, 2.2, 2.6, 2.2, '#e9e6de'], [5.4, 2.9, -8.6, 1.6, 0.7, 1.6, '#cfcabd'], [5.4, 3.5, -8.6, 1, 0.6, 1, '#33373f'], [5.4, 0.7, -7.46, 2.22, 0.3, 0.1, '#2f5f8f'], [5.4, 1.8, -7.46, 0.7, 0.7, 0.1, '#24303f'], [5.4, 1.8, -7.41, 0.45, 0.45, 0.1, '#7fd4ee']);
  // Paneles solares a los lados
  for (const s of [-1, 1]) { B.push([s * 11, 3.2, -12, 9, 0.24, 0.24, M]); for (let i = 0; i < 4; i++) for (const k of [-1, 1]) for (let j = 0; j < 4; j++) B.push([s * (8.6 + i * 2), 3.2 + k * (0.9 + j * 1.05), -12, 1.8, 0.96, 0.08, (i + j) % 2 ? '#27477f' : '#3b66ad']); }
  // Brazo robótico, cajas y luces
  B.push([4.9, 0.4, -4.2, 0.8, 0.8, 0.8, D], [4.9, 1.7, -4.2, 0.28, 2.2, 0.28, W], [4.3, 2.8, -4.2, 1.6, 0.26, 0.26, W], [3.6, 2.5, -4.2, 0.24, 0.5, 0.24, '#e08a24'], [-4.8, 0.4, -4.4, 1, 0.8, 0.8, '#e08a24'], [-4.8, 0.4, -3.98, 0.6, 0.3, 0.04, '#24252b'], [-4.6, 1.05, -4.4, 0.6, 0.5, 0.6, W], [-5.2, 0.35, 2.6, 0.7, 0.7, 0.7, '#3f8fb0'], [5.2, 0.3, 3, 0.9, 0.6, 0.6, W], [5.2, 0.3, 3.31, 0.5, 0.2, 0.04, '#c9372e']);
  put(g, B).receiveShadow = true;
  const lamps = [[-6.8, -6.8], [6.8, -6.8], [-6.8, 5], [6.8, 5]].map(([x, z]) => { const m = new THREE.Mesh(CUBE, new THREE.MeshBasicMaterial({ color: '#ff5a4a' })); m.position.set(x, 0.25, z); m.scale.setScalar(0.26); g.add(m); return m; });
  // Astronauta que saluda flotando
  const a = node(g, 3.2, 2.6, -6); put(a, [[0, 0, 0, 0.5, 0.6, 0.36, '#f1ede4'], [0, 0.5, 0, 0.44, 0.42, 0.42, '#f1ede4'], [0, 0.5, 0.2, 0.32, 0.26, 0.06, '#e6b23a'], [-0.14, -0.5, 0, 0.18, 0.5, 0.2, '#f1ede4'], [0.14, -0.5, 0, 0.18, 0.5, 0.2, '#f1ede4'], [-0.36, -0.04, 0, 0.16, 0.5, 0.18, '#f1ede4'], [0, 0, -0.28, 0.46, 0.6, 0.2, '#8d8f94'], [0, 0.18, 0, 0.52, 0.06, 0.38, '#3f8fb0']]);
  const arm = node(a, 0.32, 0.2, 0); put(arm, [[0.05, 0.25, 0, 0.16, 0.54, 0.18, '#f1ede4']]);
  g.userData.tick = (t) => { lamps.forEach((m, i) => { m.visible = Math.sin(t * 4 + i * 1.6) > -0.2; }); a.position.y = 2.6 + Math.sin(t * 0.9) * 0.25; a.rotation.z = Math.sin(t * 0.7) * 0.12; arm.rotation.z = -0.4 + Math.sin(t * 5) * 0.35; };
  return g;
}
// Cosas que se cruzan entre la estación y la Luna
export function makeOrbitDecor() {
  const g = node();
  const a = node(g, -3.6, 74, -12); put(a, [[0, 0, 0, 2.2, 5, 2.2, '#b9bec8'], [0, 0, 0, 2.6, 4.4, 1.6, '#cfd6e2'], [0, 2.7, 0, 2.3, 0.6, 2.3, '#33373f'], [1.4, 3.6, 0, 0.16, 1.8, 2, '#8d8f94'], [0, -1.6, 0, 2.7, 0.3, 2.3, '#e6b23a'], [-3, 0, 0, 2.6, 4.6, 0.1, '#b07628'], [3, 0, 0, 2.6, 4.6, 0.1, '#b07628'], [-3, 0, 0.03, 0.1, 4.6, 0.1, '#5a3a12'], [3, 0, 0.03, 0.1, 4.6, 0.1, '#5a3a12']]);
  const b = node(g, 4.4, 168, -11); put(b, [[0, 0, 0, 2.6, 3.6, 2.6, '#e9e6de'], [0, 2.3, 0, 2, 1, 2, '#8d8f94'], [0, 3.1, 0, 1.2, 0.8, 1.2, '#33373f'], [0, -2.3, 0, 1.5, 1, 1.5, '#33373f'], [0, 0.9, 0, 2.62, 0.3, 2.62, '#c9372e'], [0, -0.2, 1.31, 0.7, 0.7, 0.06, '#24303f']]);
  const c = node(g, -4, 262, -13); put(c, [[0, 0, 0, 2.4, 6.4, 2.4, '#e9e6de'], [0, 1.2, 0, 2.42, 1, 2.42, '#24252b'], [0, -1.6, 0, 2.42, 0.5, 2.42, '#24252b'], [0, -3.7, 0, 1.4, 1.1, 1.4, '#4a505d'], [0, -4.5, 0, 2, 0.7, 2, '#33373f'], [0, 3.4, 0, 1.6, 0.5, 1.6, '#8d8f94']]);
  g.userData.tick = (t) => { a.rotation.set(0.1, t * 0.12, 0.35); b.rotation.set(0.2, t * 0.2, -0.3); c.rotation.set(0, t * 0.1, t * 0.14); };
  return g;
}

// ---------- Título hecho con bloques ----------
export const FONT = { S: ['1111', '1000', '1111', '0001', '1111'], A: ['1111', '1001', '1111', '1001', '1001'], L: ['1000', '1000', '1000', '1000', '1111'], T: ['11111', '00100', '00100', '00100', '00100'], O: ['1111', '1001', '1001', '1001', '1111'], I: ['1', '1', '1', '1', '1'], N: ['1001', '1101', '1111', '1011', '1001'], F: ['1111', '1000', '1110', '1000', '1000'] };
export function makeLogo() {
  const g = node();
  const line = (word, y, cell, face, side) => {
    const W = [...word].reduce((n, c) => n + FONT[c][0].length + 1, -1), L = []; let x = -W / 2;
    for (const c of word) { FONT[c].forEach((row, r) => [...row].forEach((v, i) => { if (v === '1') { const px = (x + i + 0.5) * cell, py = (4 - r) * cell; L.push([px, py, 0, cell, cell, 0.5, face], [px + 0.09, py - 0.12, -0.3, cell + 0.1, cell + 0.1, 0.5, side]); } })); x += FONT[c][0].length + 1; }
    return put(g, L, 0, y, 0);
  };
  line('SALTO', 2.0, 0.34, '#ffffff', '#1c2433'); line('INFINITO', 0, 0.27, '#f2b632', '#1c2433');
  return g;
}

// ---------- Texturas pixeladas de los planetas del fondo ----------
const GASEOUS = {
  jupiter: [['#c9a27c', '#e2cbab', '#efe0c6', '#a8734e', '#d8b48c', '#b98560', '#d9b792'], '#b5492c'],
  saturn: [['#d8bf86', '#e8d6a2', '#f0e2b8', '#c8aa6c', '#e0c890'], null],
  uranus: [['#9adade', '#a8e2e4', '#b8eaea', '#92d2d8'], null],
  neptune: [['#3258b8', '#3c66c8', '#5a86dc', '#2a4aa0'], '#1c2f6a'],
};
const ROCKY = {
  europa: ['#e2dccf', '#f0ece2', '#cfc4b0', '#a0583a'], titan: ['#d8963a', '#c8842e', '#e4aa52', '#eebc6a'], titania: ['#9a9590', '#85807c', '#b2aca6', '#d6d2cc'], triton: ['#e0c2ba', '#cda49e', '#f0e0da', '#7d5c5e'], proxima: ['#e8521f', '#f47a2a', '#cc3a1a', '#ffc85a'],
  b345: ['#1f6f78', '#2f9a72', '#8a4ab0', '#bfeadf'], k72: ['#8f3a34', '#5f2228', '#c0684a', '#d8a07a'], t908: ['#1b5f88', '#2a86ae', '#f2a48e', '#d6f0f6'],
  z1010: ['#74427c', '#4aa89a', '#d8785a', '#f0d8ee'], v1: ['#ffd878', '#fff0b8', '#f6b84a', '#fffbe8'], g212: ['#a8a0dc', '#7ad8c8', '#d8b0f0', '#f4fbff'], n640: ['#d8b04a', '#8aa84a', '#f0d890', '#fff6e0'],
  romano: ['#6fa0ff', '#a8c8ff', '#4a78f0', '#f0f6ff'], r1500: ['#a86a38', '#6a6e78', '#d09a58', '#3a3c44'], q88: ['#141a34', '#1f2c54', '#0e1226', '#4af0c8'], agujero: ['#050409', '#08060e', '#030206', '#1a1020'],
  c310: ['#f4a8c4', '#fff0f0', '#e0607a', '#8ae0d8'], d77: ['#6a7a3a', '#3f6a54', '#b87a3a', '#ff7a2a'], pulsar: ['#c8a8ff', '#f0e8ff', '#9a70f0', '#ffffff'], f404: ['#2c2444', '#463a66', '#1c162c', '#e08a2a'], p8: ['#2a1f7a', '#ff5ac8', '#4affd8', '#ffe04a'], m87: ['#040305', '#080608', '#020203', '#20140c'], x2200: ['#3a3f4a', '#e6b23a', '#565064', '#8f8d96'],
};
export function planetTexture(kind) {
  const R = seeded(kind.length * 91 + 5);
  const blob = (x, w, cx, cy, r, c) => { x.fillStyle = c; for (let j = -r; j <= r; j++) for (let i = -r * 1.5; i <= r * 1.5; i++) if (Math.hypot(i / 1.5, j) < r * (0.72 + 0.28 * Math.sin(i * 0.9 + cx) * Math.cos(j * 0.8 + cy)) + R() * 0.8 - 0.4) x.fillRect(((cx + i) % w + w) % w | 0, cy + j | 0, 1, 1); };
  return pixels(160, 80, (x, w, h) => {
    if (kind === 'earth') {
      x.fillStyle = '#1f5fa8'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 13; i++) { const cx = R() * w | 0, cy = h * (0.16 + R() * 0.68) | 0, r = 5 + R() * 6 | 0; blob(x, w, cx, cy, r + 2, '#2f7cc0'); blob(x, w, cx, cy, r, '#4f8a3f'); blob(x, w, cx + 2, cy + 1, r * 0.55 | 0, i % 3 ? '#6b9a45' : '#c2a262'); }
      x.fillStyle = '#eef3f7'; x.fillRect(0, 0, w, 4); x.fillRect(0, h - 4, w, 4);
      for (let i = 0; i < 34; i++) { const cx = R() * w | 0, cy = R() * h | 0, l = 4 + R() * 12 | 0; x.fillStyle = '#eef3f7'; x.fillRect(cx, cy, l, 1); x.fillRect(cx + 2, cy + 1, l * 0.7 | 0, 1); }
    } else if (kind === 'moon') {
      x.fillStyle = '#b4b2b9'; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { x.fillStyle = i % 2 ? '#aaa8b0' : '#bfbdc4'; x.fillRect(R() * w | 0, R() * h | 0, 1, 1); }
      for (let i = 0; i < 9; i++) blob(x, w, R() * w | 0, h * (0.2 + R() * 0.6) | 0, 5 + R() * 6 | 0, '#918f9a');
      for (let i = 0; i < 34; i++) { const cx = R() * w | 0, cy = R() * h | 0, r = 1 + R() * R() * 4 | 0; blob(x, w, cx, cy, r + 1, '#cfcdd4'); blob(x, w, cx, cy, r, '#83818c'); }
    } else if (GASEOUS[kind]) {
      const [C, spot] = GASEOUS[kind]; let y = 0; while (y < h) { const t = 2 + R() * 6 | 0; x.fillStyle = C[R() * C.length | 0]; x.fillRect(0, y, w, t); y += t; }
      for (let i = 0; i < 260; i++) { x.fillStyle = C[R() * C.length | 0]; x.fillRect(R() * w | 0, R() * h | 0, 3 + R() * 12 | 0, 1); }
      if (spot) for (const cx of [40, 100, 140]) { blob(x, w, cx, 48, 6, C[2]); blob(x, w, cx, 48, 4, spot); }
    } else if (ROCKY[kind]) {
      const [base, a, b, c] = ROCKY[kind]; x.fillStyle = base; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 24; i++) blob(x, w, R() * w | 0, R() * h | 0, 3 + R() * 8 | 0, i % 2 ? a : b);
      for (let i = 0; i < 26; i++) { x.fillStyle = c; x.fillRect(R() * w | 0, R() * h | 0, 4 + R() * 14 | 0, 1); }
    } else { x.fillStyle = '#b5542f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 20; i++) blob(x, w, R() * w | 0, R() * h | 0, 3 + R() * 7 | 0, i % 2 ? '#94411f' : '#cf7a4a'); x.fillStyle = '#eee3da'; x.fillRect(0, 0, w, 4); }
  });
}

// ---------- Taller: la tienda ----------
Object.assign(FONT, { E: ['111', '100', '110', '100', '111'], R: ['1110', '1001', '1110', '1010', '1001'] });
export function makeWorkshop() {
  const g = node(), R = seeded(23), B = [];
  for (let x = -7; x <= 7; x++) for (let z = -3; z <= 5; z++) B.push([x, -0.1, z, 0.98, 0.2, 0.98, (x + z) % 2 ? '#4b505c' : '#535966']);
  for (let i = 0; i < 26; i++) B.push([0, 0.2 + i * 0.4, -3.6, 15, 0.38, 0.2, ['#6b4a30', '#64452c', '#725036'][i % 3]]);
  for (const x of [-3.1, 3.1]) B.push([x, 5, -3.4, 0.3, 10, 0.3, '#4a3220']);
  // Tablero de herramientas
  B.push([-1.35, 3.3, -3.42, 1.5, 1.7, 0.08, '#2c3444']);
  B.push([-1.8, 3.4, -3.3, 0.1, 0.9, 0.08, '#b07a45'], [-1.8, 3.85, -3.3, 0.42, 0.2, 0.14, '#b9bec8'], [-1.35, 3.3, -3.3, 0.12, 0.8, 0.06, '#b9bec8'], [-1.43, 3.76, -3.3, 0.1, 0.2, 0.06, '#b9bec8'], [-1.27, 3.76, -3.3, 0.1, 0.2, 0.06, '#b9bec8'], [-0.9, 3.55, -3.3, 0.3, 0.7, 0.05, '#b9bec8'], [-0.9, 3.05, -3.3, 0.34, 0.3, 0.1, '#c9372e']);
  // Ventana con la Luna: la meta siempre a la vista
  B.push([1.35, 3.4, -3.44, 1.7, 1.7, 0.1, '#d8cdb2'], [1.35, 3.4, -3.38, 1.46, 1.46, 0.08, '#101a33'], [1.5, 3.6, -3.32, 0.56, 0.4, 0.04, '#d8d6dd'], [1.5, 3.6, -3.32, 0.4, 0.56, 0.04, '#d8d6dd'], [1.42, 3.66, -3.29, 0.12, 0.12, 0.02, '#a9a7b2'], [1.6, 3.5, -3.29, 0.16, 0.1, 0.02, '#a9a7b2'], [0.9, 3.0, -3.32, 0.06, 0.06, 0.02, '#fff'], [0.85, 3.85, -3.32, 0.06, 0.06, 0.02, '#fff'], [1.9, 2.9, -3.32, 0.06, 0.06, 0.02, '#fff'], [1.35, 3.4, -3.28, 0.08, 1.5, 0.06, '#d8cdb2'], [1.35, 3.4, -3.28, 1.5, 0.08, 0.06, '#d8cdb2']);
  // Estantes y banco
  B.push([0, 2.05, -3.1, 5, 0.12, 0.7, '#8d6138'], [0, 1.05, -2.9, 5.6, 0.2, 1.2, '#8d6138']); for (const x of [-2.6, 2.6]) B.push([x, 0.5, -2.9, 0.24, 1, 1, '#5b3b24']);
  for (let i = 0; i < 12; i++) { const h = 0.2 + R() * 0.3, x = -2.2 + i * 0.4; B.push([x, 2.11 + h / 2, -3.1, 0.28, h, 0.28, ['#c9372e', '#e08a24', '#3f8fb0', '#d8dbe2', '#3f6b46'][i % 5]], [x, 2.11 + h, -3.1, 0.3, 0.05, 0.3, '#b9bec8']); }
  B.push([-2.1, 1.35, -2.8, 0.7, 0.4, 0.5, '#c9372e'], [-2.1, 1.6, -2.8, 0.4, 0.1, 0.1, '#24252b'], [2.1, 1.4, -2.8, 0.56, 0.5, 0.56, '#d8dbe2'], [2.1, 1.4, -2.5, 0.4, 0.3, 0.04, '#24303f'], [2.3, 0.35, -1.7, 0.8, 0.7, 0.8, '#9a6b3f'], [2.3, 0.35, -1.29, 0.82, 0.12, 0.02, '#e08a24'], [-2.4, 0.3, -1.6, 0.5, 0.6, 0.5, '#3f8fb0']);
  put(g, B).receiveShadow = true;
  // Plataforma giratoria
  const plate = node(g); const D = [[0, 0.1, 0, 2.4, 0.22, 1.6, '#24252b'], [0, 0.1, 0, 1.6, 0.22, 2.4, '#24252b'], [0, 0.1, 0, 2.05, 0.24, 2.05, '#33373f']];
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; D.push([Math.cos(a) * 1.02, 0.2, Math.sin(a) * 1.02, 0.18, 0.08, 0.18, i % 2 ? '#e08a24' : '#f1ede4']); }
  put(plate, D).receiveShadow = true;
  // Rótulo
  const L = [], c = 0.15, W = 'TALLER'; let x = -[...W].reduce((n, k) => n + FONT[k][0].length + 1, -1) / 2; B.length = 0; L.push([0, 0.3, -0.12, 5.1, 1.2, 0.1, '#1c2433']);
  for (const k of W) { FONT[k].forEach((row, r) => [...row].forEach((v, i) => v === '1' && L.push([(x + i + 0.5) * c, (4 - r) * c, 0, c, c, 0.14, '#f2b632']))); x += FONT[k][0].length + 1; }
  const sign = put(g, L, -0.52, 4.36, -3.2, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#3a2600' })); sign.scale.setScalar(0.42);
  g.userData.plate = plate; return g;
}
