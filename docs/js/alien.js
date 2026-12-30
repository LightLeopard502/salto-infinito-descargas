// Los sitios lejanos: plataformas sobre los gigantes gaseosos y planetas con vida de otras estrellas.
import * as THREE from '../vendor/three.module.js';
import { node, put, many, floor, seeded, CUBE, model } from './models.js';

const glowMat = (o = 1) => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: o < 1, opacity: o, depthWrite: o === 1 });
// Bloques con luz propia y un halo suave alrededor (hongos, cristales, bombillas).
export function lit(parent, list, halo = 0.22, grow = 2.1) {
  const g = node(parent), m = put(g, list, 0, 0, 0, glowMat()); m.castShadow = false;
  if (halo) { const h = put(g, list.map(([x, y, z, w, hh, d, c]) => [x, y, z, w * grow, hh * grow, d * grow, c]), 0, 0, 0, glowMat(halo)); h.castShadow = false; h.material.blending = THREE.AdditiveBlending; }
  return g;
}

// ---------- Gigantes gaseosos ----------
export const GAS = {
  jupiter: { cloud: ['#d9b48a', '#c2906a', '#ecd9ba', '#a8714c', '#e2c49c'], deck: ['#8d8378', '#988e82'], bag: ['#c9602e', '#efe0c6'], trim: '#c9372e' },
  saturn: { cloud: ['#e2cb92', '#d2b67a', '#f0e2b8', '#c4a468', '#ead7a2'], deck: ['#8f8a7c', '#9b9687'], bag: ['#6a4f96', '#e6b23a'], trim: '#6a4f96' },
  uranus: { cloud: ['#a5dfe0', '#8fd0d6', '#c4eeec', '#7cc0ca', '#b2e6e6'], deck: ['#8a98a4', '#96a4b0'], bag: ['#f1ede4', '#2f6f8f'], trim: '#e08a24' },
  neptune: { cloud: ['#3a63c4', '#2f52ac', '#5a86dc', '#274596', '#4a74d0'], deck: ['#737f98', '#7f8ba5'], bag: ['#e6b23a', '#1c2f66'], trim: '#e6b23a' },
  proxima: { cloud: ['#f0642a', '#d8401c', '#ff9a3a', '#b82a14', '#ffc052'] },
};
// ---------- Plataformas: cada una con su propia construcción ----------
const W = '#d8dbe2', D = '#4a505d', K = '#33373f';
export const DECK = {
  // Júpiter: tablero colgado de dos globos, con su manga de viento
  globos(g, C, B) {
    for (let x = -6; x <= 6; x++) for (let z = -6; z <= 8; z++) { if (Math.abs(x) === 6 && (z === -6 || z === 8)) continue; const e = Math.abs(x) === 6 || z === -6; B.push([x, -0.15, z, 0.97, 0.3, 0.97, e ? ((x + z) % 2 ? C.trim : '#f1ede4') : C.deck[(x + z) & 1]]); }
    B.push([0, -0.7, 1, 11, 0.8, 13, D], [0, -1.5, 1, 7, 0.9, 9, '#33373f']);
    for (const s of [-1, 1]) for (const z of [-4, 1, 6]) B.push([s * 5.4, -1.7, z, 1.2, 1.4, 1.2, '#33373f'], [s * 5.4, -2.6, z, 0.9, 0.5, 0.9, C.trim]);
    // Dos globos que sostienen la plataforma
    for (const s of [-1, 1]) {
      const bx = s * 6.6, by = 6.6, bz = -9.5; [[1.6, -2.2], [2.9, -1.5], [3.7, -0.6], [3.9, 0.4], [3.6, 1.4], [2.7, 2.2], [1.4, 2.8]].forEach(([w, y], i) => B.push([bx, by + y, bz, w, 0.95, w, C.bag[i % 2]], [bx, by + y, bz, w * 0.36, 0.96, w + 0.08, C.bag[(i + 1) % 2]]));
      for (const a of [-0.7, 0.7]) B.push([bx + a, 2.6, bz + 0.6, 0.09, 4.6, 0.09, '#33373f']); B.push([bx, 0.5, bz + 0.6, 2.2, 1.1, 1.8, W], [bx, 0.5, bz + 1.52, 0.9, 0.5, 0.06, '#7fd4ee'], [bx - s * 1.4, 0, bz + 2, 2.6, 0.3, 2.6, D]);
    }
    // Antena, cajas y manga de viento
    B.push([-4.7, 1.5, -3.6, 0.12, 3, 0.12, W], [4.7, 0.45, -3.4, 1.1, 0.9, 0.9, C.trim], [4.7, 0.45, -2.93, 0.6, 0.35, 0.04, '#24252b'], [4.5, 1.15, -3.4, 0.6, 0.5, 0.6, W], [-4.8, 0.35, 3, 0.7, 0.7, 0.7, '#3f8fb0']);
    put(g, B).receiveShadow = true;
    const sock = node(g, -4.7, 2.8, -3.6); put(sock, [0, 1, 2, 3].map((i) => [0.35 + i * 0.42, 0, 0, 0.42, 0.52 - i * 0.09, 0.52 - i * 0.09, i % 2 ? '#f1ede4' : '#e0561f']));
    return (t) => { sock.rotation.set(0, Math.sin(t * 1.3) * 0.35, -0.12 + Math.sin(t * 3.1) * 0.08); };
  },
  // Saturno: estación redonda con su propio anillo girando alrededor y dos invernaderos
  saturn(g, C, B) {
    const P = '#6a4f96', O = '#e6b23a', I = '#f4ecd6', glass = [], round = (x, y, z, w, h, c) => B.push([x, y, z, w, h, w * 0.62, c], [x, y, z, w * 0.62, h, w, c], [x, y, z, w * 0.86, h, w * 0.86, c]);
    for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot(x, z); if (d > 7.3) continue; B.push([x, -0.15, z, 0.98, 0.3, 0.98, d > 6.3 ? ((x + z) % 2 ? O : P) : d > 4.4 && d < 5.4 ? '#cbb27a' : (x + z) & 1 ? I : '#e6dcc0']); }
    round(0, -0.8, 0, 12, 1, '#b8a06a'); round(0, -1.9, 0, 8, 1.4, P); round(0, -3.6, 0, 4.4, 2.2, '#b8a06a'); round(0, -5.6, 0, 2, 2, O);
    for (const s of [-1, 1]) { // invernaderos con sus plantas
      const x = s * 4.5, z = -3.9; round(x, 0.25, z, 2.7, 0.5, P); B.push([x, 0.55, z, 1.9, 0.14, 1.9, '#5b3b24'], [x - 0.4, 1.1, z + 0.2, 0.5, 1, 0.5, '#4f8a3f'], [x + 0.4, 0.95, z - 0.2, 0.6, 0.7, 0.6, '#6bab4a'], [x + 0.3, 1.4, z + 0.3, 0.3, 0.3, 0.3, '#e0567a'], [x - 0.4, 1.72, z + 0.2, 0.3, 0.3, 0.3, '#f2b632'], [x, 2.62, z, 0.7, 0.16, 0.7, O], [x, 2.95, z, 0.14, 0.6, 0.14, O]);
      for (const [w, y, h] of [[2.4, 1.05, 1.1], [2, 1.85, 0.5], [1.3, 2.3, 0.44]]) glass.push([x, y, z, w, h, w * 0.62, '#bfeef0'], [x, y, z, w * 0.62, h, w, '#bfeef0']);
      B.push([s * 6.1, 1.3, 0.4, 0.34, 2.6, 0.34, I], [s * 6.1, 2.75, 0.4, 0.6, 0.3, 0.6, O]);
    }
    put(g, B).receiveShadow = true; const gm = put(g, glass, 0, 0, 0, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false })); gm.castShadow = false;
    lit(g, [-1, 1].map((s) => [s * 6.1, 3.05, 0.4, 0.34, 0.34, 0.34, '#ffe28a']), 0.22);
    const tilt = node(g, 0, 1.4, 0), ring = node(tilt), L = [], n = 72; tilt.rotation.set(0.36, 0, 0.1);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, c = Math.cos(a), q = Math.sin(a); L.push([c * 11, 0, q * 11, 1.1, 0.34, 1.1, i % 2 ? '#f0dfae' : '#d9c08a'], [c * 12.3, 0, q * 12.3, 1.2, 0.3, 1.2, i % 6 ? '#c4a468' : P]); if (i % 9 === 0) L.push([c * 11.6, 0.8, q * 11.6, 1.5, 1.3, 1.5, I], [c * 11.6, 0.9, q * 11.6, 1.6, 0.5, 1.6, '#24303f'], [c * 11.6, 1.6, q * 11.6, 1.1, 0.34, 1.1, P]); }
    many(ring, L); return (t) => { ring.rotation.y = t * 0.16; };
  },
  // Urano: base polar de hielo. Como el planeta, que gira tumbado, su anillo está puesto de pie.
  uranus(g, C, B) {
    const T = '#2f8f9c', O = '#f07a2e', I = '#eef7f9', wide = (z) => 6.6 - Math.max(0, Math.abs(z - 0.5) - 3.4) * 1.05;
    for (let z = -7; z <= 8; z++) for (let x = -7; x <= 7; x++) { const w = wide(z); if (Math.abs(x) > w) continue; const e = Math.abs(x) + 1 > w || z === -7 || z === 8; B.push([x, -0.15, z, 0.97, 0.3, 0.97, e ? O : (Math.abs(x) + Math.abs(z)) % 4 === 0 ? '#8fd0d8' : (x + z) & 1 ? I : '#d8eaee']); }
    B.push([0, -0.8, 0.5, 11, 1, 9, T], [0, -1.8, 0.5, 8, 1, 6.5, '#24606c']); for (const [x, z] of [[-3.6, -1.6], [3.6, -1.6], [-3.6, 3], [3.6, 3]]) B.push([x, -2.9, z, 1.7, 1.3, 1.7, K], [x, -3.7, z, 1.3, 0.4, 1.3, O]);
    const spike = (x, z, s) => { for (const [a, b, h, w, c] of [[0, 0, 3.2, 0.8, '#a8e4f0'], [0.7, 0.3, 2, 0.6, '#d6f6fb'], [-0.7, 0.2, 1.5, 0.6, '#7cc8dc'], [0.1, 0.8, 1, 0.5, '#e8fbff']]) B.push([x + a * s, h * s / 2, z + b * s, w * s, h * s, w * s, c], [x + a * s, h * s + 0.14 * s, z + b * s, w * s * 0.55, 0.3 * s, w * s * 0.55, '#ffffff']); };
    spike(-4.6, -4, 0.85); spike(4.5, -4.6, 1); spike(5.6, 2, 0.45); spike(-5.7, 1.6, 0.45);
    // Iglú y antena parabólica
    for (const [w, y] of [[2.2, 0.4], [2, 1], [1.3, 1.5]]) B.push([-4.9, y, -1.4, w, 0.62, w * 0.7, I], [-4.9, y, -1.4, w * 0.7, 0.62, w, '#d8eaee']); B.push([-4.6, 0.5, -0.25, 0.8, 0.9, 0.2, K]);
    B.push([4.8, 0.6, -1.6, 0.4, 1.2, 0.4, K], [4.8, 1.5, -1.5, 1.7, 1.2, 0.16, I], [4.8, 1.5, -1.5, 1.2, 1.7, 0.16, I], [4.8, 1.5, -1.36, 0.9, 0.9, 0.12, '#8fd0d8'], [4.8, 1.5, -1, 0.14, 0.14, 0.7, O]);
    B.push([0, -0.2, -8.6, 5, 1.4, 1.6, T], [-1.9, 0.8, -8.6, 0.6, 1.2, 1.2, O], [1.9, 0.8, -8.6, 0.6, 1.2, 1.2, O]);
    put(g, B).receiveShadow = true;
    const hoop = node(g, 0, 4.7, -8.6), L = [], G = [], n = 50; for (let i = 0; i < n; i++) { const a = i / n * 6.283, c = Math.cos(a), q = Math.sin(a), s = i % 5 === 0; L.push([c * 5, q * 5, 0, 0.86, 0.86, s ? 1.1 : 0.7, s ? O : i % 2 ? I : '#a8dfe8']); if (s) G.push([c * 5, q * 5, 0.62, 0.36, 0.36, 0.16, '#fff0b8']); }
    many(hoop, L); lit(hoop, G, 0.2); return (t) => { hoop.rotation.z = t * 0.22; };
  },
  // Próxima: escudo térmico con espejos de oro y radiadores, sobre un mar de plasma
  proxima(g, C, B) {
    const I = '#f4f0e6', O = '#e6b23a', L = '#f6d774', S = '#2a2420', mirrors = [];
    for (let x = -6; x <= 6; x++) for (let z = -6; z <= 8; z++) { const e = Math.abs(x) === 6 || z === -6 || z === 8; if (Math.abs(x) === 6 && (z === -6 || z === 8)) continue; B.push([x, -0.15, z, 0.94, 0.3, 0.94, e ? S : (x * 7 + z * 3) % 5 === 0 ? '#d8d0c0' : I]); }
    B.push([0, -0.45, 1, 12.6, 0.3, 14.6, S]); for (const [w, y, c] of [[14, -1.1, O], [11.5, -1.8, L], [8.5, -2.5, O], [5, -3.2, L]]) B.push([0, y, 1, w, 0.7, w * 1.1, c]);
    for (const s of [-1, 1]) { // abanico de espejos y radiadores
      for (let i = 0; i < 3; i++) { const m = node(g, s * (4.1 + i * 1.5), 2.6 - i * 0.2, -6.6 + i * 1.3); m.rotation.y = -s * (0.25 + i * 0.35); put(m, [[0, 0, 0, 1.7, 4.4 - i * 0.6, 0.16, O], [0, 0, 0.1, 1.4, 4 - i * 0.6, 0.06, L], [-0.25, 0.7, 0.14, 0.22, 1.5, 0.04, '#fff6d8'], [0, -2.4 + i * 0.3, 0, 0.3, 0.8, 0.3, S]]); mirrors.push(m); }
      for (let k = 0; k < 5; k++) B.push([s * 5.2, 0.7, 0.6 + k * 0.5, 1.1, 1.3, 0.16, k % 2 ? S : '#4a403a']); B.push([s * 5.2, 0.12, 1.6, 1.4, 0.24, 2.8, '#c8381a']);
    }
    // Depósitos de hielo con sus tubos
    for (const x of [-4.8, 4.8]) B.push([x, 0.75, -2.6, 1.1, 1.5, 1.1, '#dfeaf6'], [x, 0.9, -2.6, 1.14, 0.3, 1.14, '#5a78e0'], [x, 1.6, -2.6, 0.7, 0.24, 0.7, '#ffffff'], [x, 0.2, -1.2, 0.2, 0.2, 1.8, '#5a78e0']);
    put(g, B).receiveShadow = true;
    // Arcos de plasma que nacen y se apagan
    const arcs = [[-17, -62, 11], [22, -86, 17], [-34, -120, 24], [6, -140, 20]].map(([x, z, r], i) => { const n = 22, L = Array.from({ length: n }, (_, k) => { const a = k / (n - 1) * 3.1416; return [Math.cos(a) * r, Math.sin(a) * r * 1.15, Math.sin(k * 1.7) * r * 0.05, r * 0.19, r * 0.19, r * 0.19, ['#ffe08a', '#ffb43a', '#ff7a2a'][k % 3]]; }); const a = lit(g, L, 0.16, 2); a.position.set(x, -9, z); return a; });
    return (t) => { arcs.forEach((a, i) => { const k = Math.sin(t * (0.35 + i * 0.06) + i * 2); a.scale.set(1, 0.55 + k * 0.45, 1); a.rotation.y = Math.sin(t * 0.1 + i) * 0.4; }); mirrors.forEach((m, i) => { m.rotation.x = Math.sin(t * 0.5 + i) * 0.04; }); };
  },
  // Neptuno: barco de tormentas, con casco, aerogeneradores y pararrayos
  neptune(g, C, B) {
    const N = '#22335c', Y = '#f2b632', wide = (z) => (z < -5 ? 6 - (-5 - z) * 1.5 : 6);
    for (let z = -8; z <= 8; z++) for (let x = -6; x <= 6; x++) { const w = wide(z); if (Math.abs(x) > w) continue; const e = Math.abs(x) + 1 > w; B.push([x, -0.15, z, e ? 0.98 : 1, 0.3, 0.9, e ? (z & 1 ? Y : '#1c2433') : x % 3 === 0 ? '#5a6a8c' : '#6a7a9c']); }
    for (let z = -9; z <= 8; z++) { const w = Math.max(0.6, wide(z)); B.push([0, -0.9, z, w * 2 + 0.7, 1.2, 1, N], [0, -2, z, w * 1.5, 1.1, 1, '#1a2748'], [0, -3, z, w * 0.8, 1, 1, '#b5301c']); if (z > -5) for (const s of [-1, 1]) if (z % 3 === 0) B.push([s * 6.4, -0.85, z, 0.06, 0.5, 0.5, '#7fd4ee']); }
    // Quilla de proa, cortaviento y barandilla
    B.push([0, 0.7, -8.9, 0.6, 1.6, 0.6, Y]); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) B.push([s * (1.1 + i * 1.35), 0.75, -8.4 + i * 1.05, 1.3, 1.3 - i * 0.12, 0.24, i % 2 ? '#f1ede4' : N]); for (let z = -4; z <= 8; z += 2) B.push([s * 6.25, 0.45, z, 0.1, 0.9, 0.1, W], [s * 6.25, 0.9, z + 1, 0.07, 0.07, 2, W]); }
    const rotors = [-1, 1].map((s) => { // aerogeneradores
      const x = s * 4.4, z = -7.2; for (let k = 0; k < 6; k++) B.push([x, 0.5 + k * 1, z, 0.62 - k * 0.05, 1, 0.62 - k * 0.05, k % 2 ? W : '#f1ede4']); B.push([x, 0.2, z, 1.4, 0.5, 1.4, K], [x, 6.3, z, 0.7, 0.7, 1.5, N]);
      const r = node(g, x, 6.3, z + 1); for (let i = 0; i < 3; i++) { const b = node(r); b.rotation.z = i * 2.094; put(b, [[0, 1.2, 0, 0.34, 2, 0.1, '#f1ede4'], [0, 2.5, 0, 0.26, 0.7, 0.1, Y]]); } put(r, [[0, 0, 0.06, 0.6, 0.6, 0.3, Y]]); return r;
    });
    // Puente de mando pequeño, bidones y pararrayos
    B.push([-4.9, 0.8, -2.6, 1.5, 1.6, 1.8, '#f1ede4'], [-4.9, 1.75, -2.6, 1.8, 0.24, 2.1, N], [-4.9, 1.1, -1.68, 1.1, 0.5, 0.06, '#24303f'], [-4.9, 2.4, -2.6, 0.1, 1.2, 0.1, W], [4.9, 0.5, -3, 0.8, 1, 0.8, Y], [4.9, 0.5, -3, 0.84, 0.2, 0.84, '#1c2433'], [5, 0.45, -1.9, 0.7, 0.9, 0.7, '#b5301c']);
    put(g, B).receiveShadow = true; const lamp = lit(g, [[-4.9, 3.1, -2.6, 0.3, 0.3, 0.3, '#ff8a6a'], [0, 1.7, -8.9, 0.34, 0.34, 0.34, '#ffe28a']], 0.24);
    // Rayos a lo lejos
    const bolts = [[-26, -92], [20, -120], [34, -84]].map(([x, z], i) => { const R = seeded(i * 9 + 4), L = []; let q = 0; for (let k = 0; k < 11; k++) { q += (R() - 0.5) * 5; L.push([q, 30 - k * 3.4, 0, 0.9, 3.8, 0.9, '#e8f2ff']); } const b = lit(g, L, 0.25, 3); b.position.set(x, 0, z); return b; });
    return (t) => { rotors.forEach((r, i) => { r.rotation.z = -t * (3.2 + i * 0.5); }); lamp.visible = Math.sin(t * 3) > -0.6; bolts.forEach((b, i) => { const k = (t * 0.31 + i * 0.37) % 1; b.visible = k < 0.035 || (k > 0.055 && k < 0.075); }); };
  },
};
export function makeGas(kind) {
  const g = node(), R = seeded(kind.length * 37 + 3), C = GAS[kind], B = [];
  const sea = floor(g, 700, 660, -210, C.cloud, 3.4, 5); sea.position.y = -9; sea.receiveShadow = false;
  // Bancos de nubes en bandas, cada banda se mueve a su ritmo
  const bands = []; for (let b = 0; b < 9; b++) {
    const L = [], z = -20 - b * 19, n = 13; for (let i = 0; i < n; i++) { const x = (i - n / 2) * (15 + b * 4.5) + R() * 9, w = 13 + R() * 15 + b * 3, h = 1.4 + R() * (1.6 + b * 0.8); L.push([x, h / 2, z + R() * 9, w, h, 7 + R() * 6, C.cloud[b % 5]], [x + w * 0.1, h * 1.2, z + R() * 9, w * 0.6, h * 0.6, 6, C.cloud[(b + 2) % 5]]); }
    const m = many(g, L); m.position.y = -9; bands.push(m);
  }
  const deck = (DECK[kind] ?? DECK.globos)(g, C, B);
  const extra = [];
  if (kind === 'jupiter') { // La Gran Mancha Roja, girando a lo lejos
    const s = node(g, 16, -5, -118), L = []; for (let k = 0; k < 6; k++) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; L.push([Math.cos(a) * (3 + k * 4.6), 7 - k * 1.1, Math.sin(a) * (3 + k * 4.6), 4.4, 2.2, 4.4, ['#8f2f1c', '#b5492c', '#c9603a', '#a83c22', '#d07a50', '#e2b48c'][k]]); }
    many(s, L); extra.push((t) => { s.rotation.y = t * 0.12; });
  }
  if (kind === 'saturn' || kind === 'uranus') { // Anillos cruzando el cielo
    const L = [], sat = kind === 'saturn', rows = sat ? [[150, 5, '#d9c08a'], [159, 8, '#f0dfae'], [170, 7, '#c4a468'], [185, 9, '#e6cf98'], [196, 4, '#a88a54']] : [[165, 1.6, '#e8f6f6'], [172, 1, '#9fc4cc']];
    for (const [r, w, c] of rows) for (let i = 0; i < 80; i++) { const a = 0.12 + i / 79 * 2.9; L.push([Math.cos(a) * r, Math.sin(a) * r * 0.62 - 46, -300, r * 0.05, w, 1, c]); }
    const m = many(g, L); m.material = new THREE.MeshBasicMaterial({ fog: false, transparent: true, opacity: sat ? 0.75 : 0.8 }); m.rotation.z = sat ? 0.3 : -0.75;
  }
  if (kind === 'uranus' || kind === 'neptune') { // Cristales de diamante: allí llueven de verdad, según se cree
    const L = []; for (let i = 0; i < 34; i++) L.push([(R() - 0.5) * 60, R() * 40 - 6, -14 - R() * 40, 0.3, 0.7, 0.3, i % 2 ? '#e8fbff' : '#a8e4f4']);
    const m = many(g, L); extra.push((t) => { m.position.y = -(t * 1.6 % 12); });
  }
  if (kind === 'neptune') { const L = []; for (let i = 0; i < 14; i++) L.push([(R() - 0.5) * 170, 4 + R() * 22, -80 - R() * 70, 26 + R() * 30, 0.9, 5, '#e6eefc']); const m = many(g, L); extra.push((t) => { m.position.x = Math.sin(t * 0.12) * 26; }); }
  g.userData.tick = (t) => { bands.forEach((m, i) => { m.position.x = Math.sin(t * (0.05 + i * 0.008) * (i % 2 ? 1 : -1) + i) * 14; }); deck(t); extra.forEach((f) => f(t)); };
  return g;
}

// ---------- Planetas con vida ----------
export const eye = (x, y, z, s, c = '#1c1a20') => [[x, y, z, s, s, 0.05, '#f6f4ea'], [x, y - s * 0.08, z + 0.03, s * 0.48, s * 0.6, 0.05, c]];
// Un habitante: mira al saltador y hace lo suyo. Devuelve su animación.
export const LIFE = {
  // B-345: selva. Seis patas, cuello largo y crestas.
  b345(g, x, z, s, turn, k) {
    const b = node(g, x, 0, z), A = ['#4a3f8f', '#7a3f8a'][k % 2], L = '#e8c24a'; b.scale.setScalar(s); b.rotation.y = turn;
    put(b, [[0, 0.95, 0, 0.8, 0.7, 1.5, A], [0, 1.36, -0.1, 0.5, 0.2, 1.1, L], [0, 0.72, 0.1, 0.6, 0.3, 1.2, '#cdb8e8'], [0, 1.05, -0.95, 0.36, 0.36, 0.5, A], [0, 1.15, -1.35, 0.2, 0.2, 0.5, L]]);
    const legs = [-0.5, 0, 0.5].flatMap((lz) => [-1, 1].map((q) => { const l = node(b, q * 0.4, 0.8, lz); put(l, [[q * 0.08, -0.35, 0, 0.2, 0.75, 0.22, A], [q * 0.08, -0.74, 0.05, 0.28, 0.12, 0.32, L]]); return l; }));
    const n = node(b, 0, 1.15, 0.7); put(n, [[0, 0.35, 0.05, 0.32, 0.9, 0.34, A], [0, 0.95, 0.2, 0.62, 0.5, 0.66, A], [0, 0.82, 0.58, 0.46, 0.24, 0.2, '#cdb8e8'], [-0.2, 1.34, 0.1, 0.1, 0.34, 0.1, L], [0.2, 1.34, 0.1, 0.1, 0.34, 0.1, L], ...eye(-0.17, 1.02, 0.55, 0.2), ...eye(0.17, 1.02, 0.55, 0.2)]);
    return (t, up) => { const p = t + k * 2; n.rotation.set(-up * 0.7 + Math.sin(p * 1.4) * 0.06, Math.sin(p * 0.8) * 0.25, 0); b.position.y = Math.abs(Math.sin(p * 2.2)) * 0.05; legs.forEach((l, i) => { l.rotation.x = Math.sin(p * 2.2 + i * 2) * 0.06; }); };
  },
  // K-72: gusanos de arena que asoman y vuelven a esconderse.
  k72(g, x, z, s, turn, k) {
    const b = node(g, x, 0, z), segs = []; b.scale.setScalar(s); b.rotation.y = turn; let p = b;
    put(b, Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.628) * 0.95, 0.12, Math.sin(i * 0.628) * 0.95, 0.5, 0.3, 0.5, i % 2 ? '#7a3428' : '#94473a']));
    for (let i = 0; i < 5; i++) { const n = node(p, 0, i ? 0.62 : 0, 0), w = 1.05 - i * 0.07; put(n, [[0, 0.3, 0, w, 0.52, w, i % 2 ? '#d9b98c' : '#c49c6c'], [0, 0.6, 0, w * 0.86, 0.14, w * 0.86, '#6d3a2c'], [0, 0.3, w / 2, w * 0.5, 0.36, 0.08, '#efdcb8']]); segs.push(n); p = n; }
    put(p, [[0, 0.8, 0, 0.9, 0.5, 0.9, '#c49c6c'], [0, 0.72, 0.46, 0.56, 0.3, 0.06, '#5a1f1c'], [-0.18, 0.84, 0.5, 0.12, 0.1, 0.05, '#f6f4ea'], [0.1, 0.84, 0.5, 0.12, 0.1, 0.05, '#f6f4ea'], [0, 0.62, 0.5, 0.12, 0.1, 0.05, '#f6f4ea'], ...eye(-0.3, 1.14, 0.42, 0.22, '#b5301c'), ...eye(0.3, 1.14, 0.42, 0.22, '#b5301c'), [-0.3, 1.32, 0.3, 0.3, 0.12, 0.3, '#6d3a2c'], [0.3, 1.32, 0.3, 0.3, 0.12, 0.3, '#6d3a2c']]);
    return (t, up) => { const q = t * 0.9 + k * 1.9, hide = Math.max(0, Math.sin(q * 0.5) - 0.75) * 4; segs[0].position.y = -hide * 3.2; segs.forEach((n, i) => { n.rotation.set(-up * 0.12 + Math.sin(q + i * 0.7) * 0.07, 0, Math.sin(q * 1.3 + i * 0.6) * 0.1); }); };
  },
  // T-908: criaturas de cuello largo que asoman del mar.
  t908(g, x, z, s, turn, k) {
    const b = node(g, x, -0.5, z), A = ['#2f7f8f', '#8f4f6f'][k % 2]; b.scale.setScalar(s); b.rotation.y = turn;
    put(b, [[0, 0.3, 0, 1.9, 0.9, 1.4, A], [0, 0.85, 0, 1.2, 0.4, 0.9, A], [0, 1.12, 0, 0.2, 0.34, 0.7, '#f0b545'], [-1.4, 0.3, 0, 1, 0.5, 0.6, A], [-2, 0.7, 0, 0.3, 0.8, 0.8, '#f0b545'], [0.2, 0.2, 0.78, 1.2, 0.3, 0.5, '#f0b545']]);
    const n = node(b, 0.75, 0.6, 0); put(n, [[0, 0.6, 0, 0.44, 1.4, 0.44, A], [0.06, 1.5, 0, 0.36, 0.8, 0.36, A], [0.25, 2, 0, 0.84, 0.46, 0.5, A], [0.6, 1.9, 0, 0.3, 0.26, 0.42, '#bfe8e0'], [0, 2.4, 0, 0.16, 0.5, 0.1, '#f0b545'], [0.32, 2.08, 0.26, 0.2, 0.2, 0.04, '#f6f4ea'], [0.36, 2.06, 0.29, 0.1, 0.12, 0.04, '#1c1a20']]);
    return (t, up) => { const q = t + k * 2.4; b.position.y = -0.5 + Math.sin(q * 1.1) * 0.22; b.rotation.z = Math.sin(q * 0.9) * 0.05; n.rotation.z = up * 0.35 + Math.sin(q * 0.8) * 0.1; };
  },
  // Z-1010: la colmena, seres pequeños de un solo ojo que botan contigo.
  z1010(g, x, z, s, turn, k) {
    const b = node(g, x, 0, z), A = ['#e0b84a', '#58a890', '#d8785a'][k % 3]; b.scale.setScalar(s); b.rotation.y = turn;
    put(b, [[0, 0.55, 0, 0.7, 0.7, 0.6, A], [0, 1.12, 0, 0.92, 0.6, 0.76, A], [0, 1.5, 0, 0.6, 0.2, 0.5, A], [-0.18, 0.12, 0.04, 0.22, 0.24, 0.34, '#3a2a4a'], [0.18, 0.12, 0.04, 0.22, 0.24, 0.34, '#3a2a4a'], [0, 0.5, 0.31, 0.4, 0.4, 0.04, '#f6ecd0'], [0, 1.78, 0, 0.07, 0.4, 0.07, '#3a2a4a'], [0, 2.02, 0, 0.2, 0.2, 0.2, '#f46ab0'], ...eye(0, 1.16, 0.4, 0.44, '#3a1a5a'), [0, 0.86, 0.39, 0.3, 0.06, 0.04, '#3a2a4a']]);
    const arms = [-1, 1].map((q) => { const a = node(b, q * 0.42, 0.75, 0); put(a, [[q * 0.12, 0.2, 0, 0.16, 0.55, 0.18, A], [q * 0.12, 0.52, 0, 0.22, 0.2, 0.22, '#3a2a4a']]); return a; });
    return (t, up) => { const q = t * 3.4 + k * 0.9, h = Math.max(0, Math.sin(q)); b.position.y = h * (0.25 + up * 0.5); arms.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * (0.3 + Math.sin(q * 1.6) * 0.35); }); };
  },
};
export const WILD = {
  b345: { floor: ['#2c6f66', '#276459', '#338075', '#22574f'], hill: ['#24525a', '#2b6066'], spots: [[-3.9, -1.9, 0.9, 0.7], [4.3, -4.8, 1.4, -0.6], [-9, -13, 2.2, 0.7], [11, -20, 2.8, -0.5]] },
  k72: { floor: ['#a8483a', '#9c4034', '#b55444', '#8d382e'], hill: ['#6d2c34', '#7a343a'], spots: [[-3.9, -1.4, 0.85, 0.5], [4.2, -6, 1.3, -0.4], [9.5, -17, 2.4, -0.4], [-15, -30, 4, 0.4]] },
  t908: { floor: ['#1f6a94', '#1b5f88', '#2877a2', '#17547a'], hill: ['#2c5876', '#346484'], spots: [[3.1, -7.4, 0.95, 0.5], [-6, -13, 1.6, -0.3], [12, -26, 3, 0.3]] },
  z1010: { floor: ['#7f4a86', '#74427c', '#8b5492', '#6a3a72'], hill: ['#5a3a78', '#664484'], spots: [[-3.7, 1.7, 0.75, 0.6], [-4.1, -1.4, 0.65, 0.7], [4.2, 1.2, 0.7, -0.6], [4.9, -3.4, 0.9, -0.5], [-5.6, -6.5, 1, 0.4], [2.4, -8.5, 1, 0]] },
};
export const GROW = {}; // paisaje de los planetas de otras galaxias (galaxias.js)
export function makeAlien(kind) {
  const g = node(), R = seeded(kind.charCodeAt(0) * 13 + 5), C = WILD[kind], F = C.bird ?? ['#2a2440', '#3a3258'], B = [], G = [], anim = [], sea = kind === 't908';
  const f = floor(g, 700, 660, -210, C.floor, sea ? 1.6 : 1, 5); if (sea) f.position.y = -1;
  const side = (z, near = 4.2) => (R() < 0.5 ? -1 : 1) * (near + R() * (6 - z * 0.6));
  for (let i = 0; i < 18; i++) { const x = -230 + i * 27, w = 30 + R() * 26, h = 12 + R() * 26, z = -190 - R() * 80; for (let k = 0; k < 4; k++) B.push([x + k * 2, h / 4 * (k + 0.5) - 1, z, w * (1 - k * 0.22), h / 4, 30 * (1 - k * 0.2), C.hill[k % 2]]); }
  if (kind === 'b345') {
    for (let i = 0; i < 26; i++) { const z = -7 - R() * 85, x = side(z, 6), s = 1.1 + R() * 1.4, h = 3 + R() * 3; for (let k = 0; k < 4; k++) B.push([x + Math.sin(k + i) * 0.3 * s, h * s * (k + 0.5) / 4, z, 0.55 * s, h * s / 4, 0.55 * s, k % 2 ? '#5a3a66' : '#694676']); const c = ['#b8488a', '#d8644a', '#8a4ab0'][i % 3], c2 = ['#d46aa6', '#ec8a64', '#a668cc'][i % 3]; B.push([x, h * s + 0.3 * s, z, 3.4 * s, 0.6 * s, 3.4 * s, c], [x, h * s + 0.85 * s, z, 2.2 * s, 0.6 * s, 2.2 * s, c2]); for (const q of [-1, 0, 1]) B.push([x + q * 1.3 * s, h * s - 0.5 * s, z + 1.2 * s, 0.14 * s, 1.4 * s, 0.14 * s, c2]); }
    for (let i = 0; i < 46; i++) { const z = 7 - R() * 50, x = side(z, 3.7), s = 0.5 + R() * 0.7; B.push([x, 0.3 * s, z, 0.1, 0.6 * s, 0.1, '#3f8f7a']); (i % 2 ? G : B).push([x, 0.7 * s, z, 0.3 * s, 0.3 * s, 0.3 * s, i % 2 ? '#7ff5d8' : '#e8c24a']); }
    for (let i = 0; i < 120; i++) { const z = 7 - R() * 40, x = side(z, 3.3), h = 0.2 + R() * 0.5; B.push([x, h / 2, z, 0.1, h, 0.1, R() < 0.5 ? '#46a088' : '#5cb89a']); }
  } else if (kind === 'k72') {
    for (let i = 0; i < 15; i++) { const z = -14 - R() * 90, x = side(z, 6), s = 1 + R() * 2.2, L = 6; for (let k = 0; k < L; k++) { const a = k / (L - 1) * 2.6; B.push([x + Math.cos(a) * 2 * s, Math.sin(a) * 3.4 * s, z, 0.62 * s, 1.35 * s, 0.6 * s, k % 2 ? '#d8c6a4' : '#c9b48e']); } } // costillas
    for (let i = 0; i < 60; i++) { const z = 6 - R() * 90, x = side(z, 3.9), s = 0.3 + R() * 0.8 - z * 0.012; B.push([x, s * 0.35, z, s * 1.2, s * 0.7, s, '#7a3428'], [x, s * 0.9, z, s * 0.7, s * 0.5, s * 0.6, '#8f4034']); if (i % 3 === 0) G.push([x + s * 0.7, s * 0.4, z + s * 0.4, s * 0.22, s * 0.8, s * 0.22, '#ffb04a']); }
    for (let i = 0; i < 9; i++) { const z = -34 - i * 11; B.push([(i % 2 ? 1 : -1) * (20 + i * 5), 2, z, 50, 4 + i * 0.6, 8, i % 2 ? '#94402f' : '#a04a3a'], [(i % 2 ? 1 : -1) * (20 + i * 5), 4.4, z, 30, 2, 6, '#b05a46']); }
  } else if (sea) {
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 5; z++) { if (Math.abs(x) + Math.abs(z - 0.5) > 7) continue; B.push([x, -0.6 + R() * 0.04, z, 1, 1.2, 1, Math.abs(x) === 4 ? '#f2a48e' : (x + z) % 2 ? '#e8d6a8' : '#dcc898']); } // atolón
    for (let i = 0; i < 26; i++) { const z = 4 - R() * 70, x = z > -7 ? (R() < 0.5 ? -1 : 1) * (3.9 + R() * 1.6) : side(z, 5), s = 0.4 + R() * 0.7 - z * 0.02, c = ['#f27a8a', '#f2b45a', '#b06ad0'][i % 3]; B.push([x, 0.5 * s - 0.6, z, 0.4 * s, 2 * s, 0.4 * s, c], [x - 0.5 * s, 0.7 * s - 0.4, z, 0.7 * s, 0.3 * s, 0.34 * s, c], [x - 0.75 * s, 1.1 * s - 0.4, z, 0.3 * s, 0.9 * s, 0.32 * s, c], [x + 0.5 * s, 1.1 * s - 0.4, z, 0.7 * s, 0.3 * s, 0.32 * s, c], [x + 0.75 * s, 1.5 * s - 0.4, z, 0.3 * s, 0.9 * s, 0.32 * s, c]); if (i % 2) G.push([x, 1.6 * s - 0.5, z, 0.3 * s, 0.3 * s, 0.3 * s, '#8ff5ff']); }
    const w = []; for (let i = 0; i < 60; i++) { const z = -4 - R() * 120; w.push([(R() - 0.5) * (30 - z), -0.96, z, 1.5 + R() * 5, 0.1, 0.4, '#7cc4dc']); } const m = many(g, w); anim.push((t) => { m.position.x = Math.sin(t * 0.5) * 1.6; });
  } else if (GROW[kind]) GROW[kind]({ g, R, B, G, anim, side });
  else {
    for (let i = 0; i < 24; i++) { const z = -9 - R() * 90, x = side(z, 5), s = 0.8 + R() * 1.6, h = 2 + R() * 4, c = ['#e0567a', '#e89a3a', '#4aa89a'][i % 3]; B.push([x, h * s / 2, z, 0.7 * s, h * s, 0.7 * s, '#efe2c8'], [x, h * s, z, 3.2 * s, 0.6 * s, 3.2 * s, c], [x, h * s + 0.5 * s, z, 2.4 * s, 0.6 * s, 2.4 * s, c], [x, h * s + 1 * s, z, 1.3 * s, 0.5 * s, 1.3 * s, c], [x - 0.8 * s, h * s + 0.4 * s, z + 1.3 * s, 0.6 * s, 0.4 * s, 0.7 * s, '#fbf3df'], [x + 0.9 * s, h * s, z + 1.62 * s, 0.5 * s, 0.4 * s, 0.1 * s, '#fbf3df']); G.push([x, h * s - 0.4 * s, z, 2 * s, 0.1 * s, 2 * s, '#ffd98a']); }
    for (let i = 0; i < 40; i++) { const z = 7 - R() * 40, x = side(z, 3.7), s = 0.3 + R() * 0.5; B.push([x, 0.3 * s, z, 0.24 * s, 0.6 * s, 0.24 * s, '#efe2c8'], [x, 0.7 * s, z, 0.8 * s, 0.3 * s, 0.8 * s, i % 2 ? '#e0567a' : '#4aa89a']); }
    B.push([0.5, 5, -34, 9, 10, 8, '#d8a24a'], [0.5, 11, -34, 6.6, 3, 6, '#e6b45c'], [0.5, 13.4, -34, 3.6, 2.4, 3.6, '#d8a24a']); for (let i = 0; i < 14; i++) G.push([-2.6 + (i % 4) * 2, 2 + Math.floor(i / 4) * 2.4, -29.9, 1, 1.2, 0.2, '#fff0a0']); // la colmena
  }
  put(g, B.slice(0, 2)); const solid = many(g, B.slice(2), true); solid.receiveShadow = true; const gl = lit(g, G, 0.2);
  C.spots.forEach(([x, z, s, turn], k) => { const a = LIFE[kind](g, x, z, s, turn, k); anim.push(a); });
  // Vida en el aire: bandadas al fondo
  const flock = Array.from({ length: 5 }, (_, i) => { const n = node(g, 0, 9 + i * 2.2, -34 - i * 5); put(n, [[0, 0, 0, 1.1, 0.24, 0.4, F[0]], [0.6, 0.05, 0, 0.4, 0.2, 0.3, F[1]]]); const w = [-1, 1].map((q) => { const p = node(n); put(p, [[-0.1, 0, q * 0.7, 0.6, 0.08, 1.2, F[1]]]); return p; }); return [n, w]; });
  anim.push((t) => { flock.forEach(([n, w], i) => { n.position.x = ((t * 3.4 + i * 17) % 90) - 45; w[0].rotation.x = Math.sin(t * 5 + i) * 0.5; w[1].rotation.x = -w[0].rotation.x; }); gl.children[1].material.opacity = 0.2 + Math.sin(t * 1.8) * 0.08; });
  g.userData.tick = (t, up) => { for (const a of anim) a(t, up); };
  return g;
}

// ---------- Obstáculos de los sitios lejanos ----------
const swirl = Array.from({ length: 16 }, (_, i) => { const a = i * 0.75, r = 0.18 + i * 0.062; return [Math.cos(a) * r, Math.sin(a) * r, (i % 3 - 1) * 0.12, 0.42, 0.36, 0.4, ['#3f3a4c', '#565064', '#716a80'][i % 3]]; });
export const ALIEN_SKY = {
  storm: model(swirl, (g, t, o) => { g.rotation.set(0, 0, (o.vx > 0 ? -1 : 1) * t * 4.5); }),
  ice: model([[0, 0, 0, 0.9, 1.1, 0.8, '#b8dcea'], [0.1, 0.1, 0, 1.2, 0.6, 0.6, '#d6eef6'], [-0.1, -0.1, 0.05, 0.6, 0.7, 1.1, '#9cc8da'], [0.35, 0.6, 0, 0.3, 0.5, 0.3, '#eaf8fc'], [-0.4, -0.5, 0, 0.3, 0.4, 0.4, '#86b4c8']], (g, t, o) => { g.rotation.set(t * 0.9 + o.seed * 6, t * 1.2, 0); }),
  ray: model([[0, 0, 0, 1.3, 0.3, 0.6, '#5a2f6a'], [0.7, 0.04, 0, 0.4, 0.24, 0.4, '#7a4488'], [-0.9, 0, 0, 0.7, 0.12, 0.14, '#7a4488'], [-1.4, 0, 0, 0.5, 0.08, 0.08, '#3a1f48'], [0.8, 0.1, 0.21, 0.12, 0.12, 0.02, '#f6d774'], [0.8, 0.1, -0.21, 0.12, 0.12, 0.02, '#f6d774']],
    (g, t, o, e) => { g.rotation.y = o.vx > 0 ? 0.35 : Math.PI - 0.35; const a = Math.sin(t * 5 + o.seed * 9) * 0.55; e[0].rotation.x = -a; e[1].rotation.x = a; }, (g) => [1, -1].map((s) => { const p = node(g); put(p, [[0.05, 0, s * 0.6, 1, 0.12, 0.7, '#6a3a7a'], [-0.05, 0, s * 1.1, 0.6, 0.08, 0.5, '#4a2658']]); return p; })),
  fly: model([[0, 0, 0, 0.8, 0.4, 0.4, '#6d2a24'], [-0.5, -0.06, 0, 0.5, 0.3, 0.3, '#c98a2e'], [-0.8, -0.1, 0, 0.2, 0.12, 0.12, '#24252b'], [0.5, 0.05, 0, 0.34, 0.36, 0.4, '#33222a'], [0.6, 0.12, 0.2, 0.18, 0.2, 0.06, '#c6e26a'], [0.6, 0.12, -0.2, 0.18, 0.2, 0.06, '#c6e26a'], [0.8, -0.1, 0, 0.3, 0.06, 0.06, '#24252b'], [0, -0.3, 0.14, 0.5, 0.2, 0.05, '#24252b'], [0, -0.3, -0.14, 0.5, 0.2, 0.05, '#24252b']],
    (g, t, o, e) => { g.rotation.y = o.vx > 0 ? 0.35 : Math.PI - 0.35; const a = Math.sin(t * 38) * 0.5; e[0].rotation.x = -0.3 - a; e[1].rotation.x = 0.3 + a; }, (g) => [1, -1].map((s) => { const p = node(g, 0, 0.2, 0); put(p, [[-0.05, 0.02, s * 0.45, 0.4, 0.04, 0.8, '#d8dbe2']]); return p; })),
  jelly: model([[0, 0.3, 0, 1.4, 0.4, 1.4, '#b0486a'], [0, 0.6, 0, 1.1, 0.34, 1.1, '#c96284'], [0, 0.84, 0, 0.6, 0.2, 0.6, '#dc86a2'], [0, 0.04, 0, 1.2, 0.16, 1.2, '#7a2c48']],
    (g, t, o, e) => { const s = 1 + Math.sin(t * 3 + o.seed * 9) * 0.1; g.scale.set(s, 2 - s, s); e.forEach((n, i) => { n.rotation.set(Math.sin(t * 2.4 + i) * 0.3, 0, Math.cos(t * 2 + i) * 0.3); }); }, (g) => [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4], [0, 0]].map(([x, z]) => { const n = node(g, x, 0, z); put(n, [[0, -0.35, 0, 0.14, 0.7, 0.14, '#9a3c5a'], [0, -0.85, 0, 0.1, 0.4, 0.1, '#7a2c48']]); return n; })),
  flare: model([[0, 0, 0, 1.1, 0.9, 0.9, '#3a0f0c'], [0, 0, 0, 0.8, 1.3, 0.7, '#6a1710'], [0, -0.75, 0, 0.8, 0.6, 0.6, '#8f2212'], [0.1, -1.25, 0, 0.5, 0.5, 0.4, '#b5341a'], [-0.05, -1.65, 0, 0.26, 0.4, 0.26, '#d8542a'], [0.45, 0.3, 0.1, 0.4, 0.4, 0.4, '#24100c'], [-0.5, -0.2, 0.1, 0.36, 0.5, 0.4, '#24100c']], (g, t, o) => { const s = 1 + Math.sin(t * 9 + o.seed * 6) * 0.08; g.scale.set(s, 2 - s, s); g.rotation.set(0, t * 2, -Math.sign(o.vx) * 0.5); }),
  ufo: model([[0, 0, 0, 2.2, 0.26, 1.4, '#7d8798'], [0, 0, 0, 1.4, 0.26, 2.2, '#7d8798'], [0, 0.18, 0, 1.4, 0.16, 1.4, '#a1a7b3'], [0, 0.42, 0, 0.8, 0.4, 0.8, '#3f6b46'], [0, -0.2, 0, 1.1, 0.16, 1.1, '#33373f'], [0, 0.44, 0.41, 0.3, 0.2, 0.02, '#1c1a20']], (g, t, o) => { g.rotation.set(0.2, t * 2, -Math.sign(o.vx) * 0.18); }),
};
