// Las otras galaxias: su dibujo, sus tres astros gigantes, sus cuatro planetas con vida y lo que vuela por allí.
import * as THREE from '../vendor/three.module.js';
import { node, put, many, seeded, model } from './models.js';
import { lit, eye, GAS, DECK, LIFE, WILD, GROW } from './alien.js';

// ---------- Dibujo de cada galaxia, a cuadros y con fondo transparente ----------
const mixHex = (a, b, t) => [1, 3, 5].map((i) => { const p = parseInt(a.slice(i, i + 2), 16), q = parseInt(b.slice(i, i + 2), 16); return Math.round(p + (q - p) * t); });
const VIEW = { // giro, achatado, brazos, vuelta de los brazos, núcleo, disco, borde, estrellas que nacen
  via: [0.5, 0.62, 4, 4.2, '#fff0c0', '#c8b4f0', '#4a4a9a', '#ff8ac0'], andromeda: [-0.62, 0.34, 2, 5.4, '#fff4d8', '#a8c0f0', '#2f4a9a', '#e8a0c8'],
  triangulo: [0.9, 0.7, 2, 2.6, '#fdf6e0', '#7fd0e8', '#2a5a9a', '#ff6aa0'], sombrero: [-0.12, 0.2, 0, 0, '#fff2cc', '#e8c088', '#8a5a3a', '#ffe0a0'],
  remolino: [0.2, 0.86, 2, 5, '#fff0d8', '#9ab8f4', '#34509a', '#ff7aa8'], virgo: [0.3, 0.84, 0, 0, '#fffbe8', '#f0cc90', '#8a6238', '#a8d4ff'],
};
export function galaxyArt(id, n = 48) {
  const [turn, flat, arms, wind, core, mid, edge, born] = VIEW[id], R = seeded(id.length * 31 + 7), c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), hat = id === 'sombrero';
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const px = (i + 0.5) / n * 2 - 1, py = (j + 0.5) / n * 2 - 1, u = px * Math.cos(turn) + py * Math.sin(turn), v = (-px * Math.sin(turn) + py * Math.cos(turn)), r = Math.hypot(u, v / flat), a = Math.atan2(v / flat, u), noise = R();
    let k = Math.exp(-r * 2.6) * 0.9, bulge = Math.exp(-(Math.hypot(u, v / (hat ? 0.75 : Math.max(flat, 0.55))) ** 2) * (hat ? 11 : 34));
    if (arms) { const s = Math.cos(arms * a - wind * Math.log(r + 0.12) * arms / 2.2); k += Math.max(0, s) ** 1.6 * Math.exp(-r * 1.7) * 1.05 * (r < 0.95 ? 1 : 0); k *= 0.72 + noise * 0.5; }
    else k = r < 0.97 ? 0.42 + 0.4 * Math.exp(-r * 2) + (noise - 0.5) * 0.12 : 0;
    if (id === 'andromeda' && Math.abs(r - 0.6) < 0.045) k *= 0.35;
    if (id === 'virgo') k = Math.exp(-r * 2.1) * (0.85 + noise * 0.3); // una bola de estrellas viejas
    if (r > 0.98) k = 0; let t = Math.min(1, Math.round((k + bulge) * 7) / 7), col = t > 0.62 ? mixHex(mid, core, (t - 0.62) / 0.38) : mixHex(edge, mid, t / 0.62);
    if (arms && k > 0.34 && r > 0.24 && noise > 0.93) { col = mixHex(born, '#ffffff', R() * 0.5); t = 1; }
    if (hat && v > 0 && Math.abs(r - 0.82) < 0.13 && t > 0) { col = mixHex('#2a1810', '#5a3422', noise); t = 0.95; } // la franja de polvo que le da nombre
    if (id === 'virgo' && u > 0.06 && u < 0.86 && Math.abs(v + u * 0.1) < 0.028 + u * 0.03) { col = mixHex('#8ab8ff', '#ffffff', noise); t = 1 - u * 0.5; } // su chorro
    if (id === 'remolino') { const d = Math.hypot(px - 0.7, py + 0.66); if (d < 0.2) { col = mixHex('#c8a070', '#fff4d8', Math.max(0, 1 - d * 6)); t = Math.max(t, 1 - d * 3); } } // la galaxia pequeña que lo acompaña
    if (t < 0.15) { if (noise > 0.985 && r > 0.9) { col = [200, 210, 240]; t = 0.6; } else continue; }
    im.data.set([...col, Math.min(255, t * 330)], (j * n + i) * 4);
  }
  x.putImageData(im, 0, 0); return c;
}

// ---------- Astros gigantes ----------
GAS.v1 = { cloud: ['#ffd46a', '#f4b43a', '#fff0b0', '#e89a2a', '#ffe48c'] };
GAS.romano = { cloud: ['#4f80f4', '#3560dc', '#86b0ff', '#2a4cc0', '#b8d4ff'] };
GAS.agujero = { cloud: ['#1a1020', '#120a18', '#3a1c18', '#0c0812', '#5a2c1a'] };
const K = '#24262b', W = '#e4e6ea';
const round = (B, x, y, z, w, h, c) => B.push([x, y, z, w, h, w * 0.62, c], [x, y, z, w * 0.62, h, w, c], [x, y, z, w * 0.86, h, w * 0.86, c]);
// M31-V1, la estrella con la que Hubble descubrió que había otras galaxias: observatorio con su telescopio. La estrella late.
DECK.v1 = (g, C, B) => {
  const N = '#2f4a8a', O = '#c98a2e', I = '#fff6e0';
  for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = Math.hypot(x, z); if (d > 7.2) continue; const ray = Math.abs(((Math.atan2(z, x) / 0.7854) % 1 + 1) % 1 - 0.5) > 0.36; B.push([x, -0.15, z, 0.97, 0.3, 0.97, d > 6.2 ? N : d > 3.6 && ray ? O : (x + z) & 1 ? I : '#efe2c0']); }
  round(B, 0, -0.75, 0, 13, 0.9, O); round(B, 0, -1.6, 0, 9, 0.9, N); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; for (let k = 0; k < 5; k++) B.push([Math.cos(a) * (3 + k * 0.7), -2.4 - k * 1.1, Math.sin(a) * (3 + k * 0.7), 0.8, 1.2, 0.8, k % 2 ? K : O]); }
  // Cúpula abierta a la izquierda y mapa de estrellas a la derecha
  round(B, -5, 0.8, -4, 3.4, 1.6, I); round(B, -5, 1.7, -4, 3.6, 0.24, N); for (const [w, y] of [[3.2, 2.2], [2.7, 2.9], [1.8, 3.5]]) for (const s of [-1, 1]) B.push([-5 + s * w * 0.36, y, -4, w * 0.3, 0.75, w * 0.86, O]);
  B.push([5, 0.8, -3.6, 0.3, 1.6, 0.3, K], [5, 1.9, -3.6, 2.4, 1.6, 0.16, K], [5, 1.9, -3.5, 2.1, 1.3, 0.06, '#18264a'], ...[[-0.7, 0.3], [-0.2, -0.1], [0.3, 0.35], [0.7, -0.3], [0, -0.4]].map(([a, b]) => [5 + a, 1.9 + b, -3.45, 0.14, 0.14, 0.03, '#fff0a0']));
  put(g, B).receiveShadow = true;
  const tube = node(g, -4.7, 3.3, -3.4); tube.rotation.set(-0.7, 0.35, 0); put(tube, [[0, 0, 0.6, 0.9, 0.9, 2.6, W], [0, 0, 2.1, 1.1, 1.1, 0.5, N], [0, 0, 2.36, 0.8, 0.8, 0.05, '#7fd4ee'], [0, 0, -0.9, 0.6, 0.6, 0.6, O], [0.6, 0.3, 0.4, 0.2, 0.2, 1.2, K]]);
  const waves = [0, 1, 2].map((i) => { const n = 46, L = Array.from({ length: n }, (_, k) => { const a = k / n * 6.283; return [Math.cos(a) * 30, 0, Math.sin(a) * 30, 3.4, 1.2, 3.4, i % 2 ? '#fff8d8' : '#ffe08a']; }), w = lit(g, L, 0); w.position.set(0, -8.4, -70); return w; });
  const heart = lit(g, [[0, 0, 0, 34, 20, 20, '#fff2b0'], [0, 4, 0, 24, 20, 16, '#fffbe0'], [0, 0, 0, 46, 12, 24, '#ffd05a']], 0.14, 1.5); heart.position.set(8, -9, -150);
  return (t) => { const beat = 0.5 + 0.5 * Math.sin(t * 1.1); heart.scale.setScalar(0.8 + beat * 0.45); waves.forEach((w, i) => { const k = (t * 0.17 + i / 3) % 1; w.scale.set(0.4 + k * 3, 1 - k * 0.8, 0.4 + k * 3); }); tube.rotation.y = 0.35 + Math.sin(t * 0.3) * 0.2; };
};
// Estrella de Romano: azul, enorme y a punto de estallar. Fortaleza de zafiro con pararrayos.
DECK.romano = (g, C, B) => {
  const S = '#1f3f9a', L1 = '#dfeaff', O = '#f2b632';
  for (let x = -7; x <= 7; x++) for (let z = -7; z <= 8; z++) { const h = Math.abs(x) + Math.max(0, Math.abs(z - 0.5) - 3) * 0.9; if (h > 7) continue; B.push([x, -0.15, z, 0.97, 0.3, 0.97, h > 6 ? O : (x % 3 === 0 || z % 3 === 0) ? S : (x + z) & 1 ? '#8fb4f4' : '#a8c6fa']); }
  B.push([0, -0.8, 0.5, 13, 1, 9, S], [0, -1.8, 0.5, 9, 1.1, 7, '#16286a'], [0, -3, 0.5, 4, 1.4, 4, O], [0, -4.4, 0.5, 2, 1.6, 2, '#8fb4f4']);
  const tips = []; for (const [x, z, h] of [[-5.6, -3.4, 6], [5.6, -3.4, 6], [-3.2, -7, 7.6], [3.2, -7, 7.6]]) { for (let k = 0; k < h; k++) B.push([x, k + 0.5, z, 0.7 - k * 0.06, 1, 0.7 - k * 0.06, k % 2 ? L1 : S], [x, k + 1, z, 1.2 - k * 0.1, 0.16, 1.2 - k * 0.1, O]); tips.push([x, h + 0.5, z, 0.5, 0.7, 0.5, '#e8f4ff']); }
  for (const s of [-1, 1]) B.push([s * 5.2, 0.6, 1, 0.9, 1.2, 0.9, '#5a8cff'], [s * 5.2, 1.5, 1, 0.6, 0.8, 0.6, '#a8ccff'], [s * 5.7, 0.4, 2, 0.6, 0.8, 0.6, '#a8ccff'], [s * 5.2, 0.12, 1.4, 1.8, 0.24, 2.4, S]); // zafiros
  put(g, B).receiveShadow = true; lit(g, tips, 0.25, 2.6);
  const beams = [[0, 2], [1, 3], [2, 3]].map(([a, b], i) => { const R = seeded(i * 7 + 2), p = tips[a], q = tips[b], L = Array.from({ length: 13 }, (_, k) => { const u = k / 12; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u + (k % 12 ? (R() - 0.5) * 1.1 : 0), p[2] + (q[2] - p[2]) * u, 0.5, 0.16, 0.16, '#ffffff']; }); return lit(g, L, 0.3, 2.6); });
  const shells = [0, 1].map((i) => { const L = Array.from({ length: 34 }, (_, k) => { const a = k / 33 * 3.1416; return [Math.cos(a) * 34, Math.sin(a) * 34, Math.sin(k * 2.3) * 2, 4.2, 4.2, 3, ['#b8d4ff', '#6a9aff', '#ffffff'][k % 3]]; }), s = lit(g, L, 0.12, 1.7); s.position.set(i ? 22 : -20, -14, -130 - i * 40); return s; });
  return (t) => { beams.forEach((b, i) => { const k = (t * 0.8 + i * 0.31) % 1; b.visible = k < 0.14 || (k > 0.2 && k < 0.27); }); shells.forEach((s, i) => { const k = (t * 0.09 + i * 0.5) % 1; s.scale.setScalar(0.35 + k * 1.6); s.children.forEach((m, j) => { m.material.transparent = true; m.material.opacity = (j ? 0.12 : 0.95) * (1 - k); }); }); };
};
// Agujero negro del Sombrero: muelle anclado con cadenas, con un reloj que casi no avanza y el disco girando delante.
DECK.agujero = (g, C, B) => {
  const P = '#3a3448', O = '#ff9a3a', E = '#544c68';
  for (let x = -6; x <= 6; x++) for (let z = -7; z <= 8; z++) { if (Math.abs(x) > 4 && Math.abs(z) % 4 === 3) continue; const e = Math.abs(x) >= 5; B.push([x, -0.15, z, 0.97, 0.3, 0.97, e ? P : (x + z) % 2 ? E : '#4a4260']); if (x === 0 || Math.abs(x) === 4) B.push([x, 0.01, z, 0.14, 0.04, 0.7, O]); }
  B.push([0, -0.8, 0.5, 11, 1, 14, '#1c1826'], [0, -1.7, 0.5, 6, 1, 10, P]);
  for (const s of [-1, 1]) { for (const z of [-5.4, 5.4]) { B.push([s * 5.6, 0.5, z, 1.1, 1.3, 1.1, '#1c1826'], [s * 5.6, 1.2, z, 0.7, 0.3, 0.7, O]); for (let k = 0; k < 13; k++) B.push([s * (6.2 + k * 0.75), 0.2 - k * 0.75, z - 0.4 * k, k % 2 ? 0.34 : 0.8, k % 2 ? 0.8 : 0.34, 0.34, k % 2 ? '#8a849c' : '#6a6480']); } B.push([s * 5, 0.5, -1.6, 0.8, 1, 1.3, '#6a4a9a'], [s * 5, 1.1, -1.6, 0.9, 0.2, 1.4, W]); }
  // Reloj
  B.push([-4.6, 1.4, -5.6, 0.5, 2.8, 0.5, K], [-4.6, 3.5, -5.6, 2.2, 1.5, 0.4, O], [-4.6, 3.5, -5.6, 1.5, 2.2, 0.4, O], [-4.6, 3.5, -5.38, 1.7, 1.1, 0.06, '#f4ecd6'], [-4.6, 3.5, -5.38, 1.1, 1.7, 0.06, '#f4ecd6']);
  put(g, B).receiveShadow = true; const h1 = node(g, -4.6, 3.5, -5.3), h2 = node(g, -4.6, 3.5, -5.28); put(h1, [[0, 0.3, 0, 0.12, 0.7, 0.04, K]]); put(h2, [[0, 0.24, 0, 0.14, 0.5, 0.04, '#c9372e']]);
  const hole = node(g, 5, 21, -210), black = new THREE.Mesh(new THREE.CircleGeometry(21, 14), new THREE.MeshBasicMaterial({ color: '#020104', fog: false })); black.position.z = 4; hole.add(black);
  const hot = ['#fff4d0', '#ffd070', '#ffa040', '#f06a24', '#b03a18', '#6a2014'], disc = node(hole), halo = [];
  for (let k = 0; k < 6; k++) for (let i = 0; i < 40 + k * 8; i++) { const a = i / (40 + k * 8) * 6.283, r = 28 + k * 6.2; halo.push([Math.cos(a) * r, 0, Math.sin(a) * r, 5.4, 1, 5.4, hot[(k + (i % 5 === 0)) % 6]]); }
  const mat = new THREE.MeshBasicMaterial({ fog: false }), spin = node(disc), m = many(spin, halo); m.material = mat; disc.rotation.set(0.17, 0, -0.14);
  const arch = many(hole, Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 6.283; return [[Math.cos(a) * 23.4, Math.sin(a) * 23.4, 2, 3.4, 3.4, 1, '#ffe2a0'], [Math.cos(a) * 26.6, Math.sin(a) * 26.6, 1, 3.6, 3.6, 1, '#f08a34']]; }).flat()); arch.material = mat; // la luz de detrás, doblada
  return (t) => { spin.rotation.y = -t * 0.35; h1.rotation.z = -t * 0.12; h2.rotation.z = -t * 0.01; };
};

// ---------- Planetas con vida ----------
// G-212: mundo de cristal. Tortugas con la concha de amatista.
WILD.g212 = { floor: ['#c4bce6', '#b4acd8', '#d6d0f0', '#a49cca'], hill: ['#7a78b8', '#8a88c8'], bird: ['#5a5aa0', '#9ae8dc'], spots: [[-3.9, -1.2, 0.85, 0.5], [4.2, -3.6, 1.1, -0.5], [-7.5, -11, 1.7, 0.6], [9, -17, 2.4, -0.4]] };
LIFE.g212 = (g, x, z, s, turn, k) => {
  const b = node(g, x, 0, z), A = ['#4a9a94', '#6a6ab8'][k % 2], C = [['#c88af0', '#e4c0ff', '#9a5ad8'], ['#7af0dc', '#d0fff6', '#3fc0b0']][k % 2]; b.scale.setScalar(s); b.rotation.y = turn;
  put(b, [[0, 0.62, 0, 1.3, 0.34, 1.6, A], [0, 0.88, 0, 1.1, 0.26, 1.3, C[2]], [0, 1.4, 0.05, 0.44, 1, 0.44, C[0]], [0, 1.96, 0.05, 0.24, 0.3, 0.24, C[1]], [-0.36, 1.2, -0.25, 0.34, 0.66, 0.34, C[1]], [0.36, 1.16, -0.3, 0.32, 0.6, 0.32, C[0]], [-0.3, 1.1, 0.42, 0.26, 0.44, 0.26, C[0]], [0.34, 1.12, 0.36, 0.28, 0.5, 0.28, C[1]], [0, 0.6, -0.95, 0.2, 0.2, 0.4, A]]);
  const legs = [[-0.5, 0.55], [0.5, 0.55], [-0.5, -0.55], [0.5, -0.55]].map(([a, c]) => { const l = node(b, a, 0.5, c); put(l, [[0, -0.22, 0, 0.34, 0.5, 0.36, A], [0, -0.45, 0.06, 0.38, 0.12, 0.4, C[2]]]); return l; }), n = node(b, 0, 0.7, 0.8); put(n, [[0, 0.1, 0.12, 0.34, 0.3, 0.4, A], [0, 0.28, 0.44, 0.56, 0.46, 0.5, A], [0, 0.14, 0.7, 0.36, 0.1, 0.05, '#24304a'], [0, 0.58, 0.4, 0.16, 0.26, 0.16, C[1]], ...eye(-0.17, 0.34, 0.7, 0.18), ...eye(0.17, 0.34, 0.7, 0.18)]);
  return (t, up) => { const p = t * 0.8 + k * 2; n.rotation.set(-up * 0.6 + Math.sin(p) * 0.08, Math.sin(p * 0.6) * 0.3, 0); n.position.z = 0.8 - Math.max(0, Math.sin(p * 0.4) - 0.8) * 2.4; legs.forEach((l, i) => { l.rotation.x = Math.sin(p * 1.6 + i * 1.6) * 0.12; }); };
};
GROW.g212 = ({ R, B, G, side }) => {
  const P = [['#a86ae0', '#cfa0f8'], ['#4ac8b8', '#a0f4e4'], ['#e87ab8', '#ffc0e0'], ['#6a8af0', '#b8ccff']];
  for (let i = 0; i < 34; i++) { const z = -7 - R() * 95, x = side(z, 5), s = 0.8 + R() * 1.5, [a, b] = P[i % 4]; for (let q = 0; q < 4; q++) { const h = (q ? 1.4 + R() * 2.4 : 4 + R() * 3.4) * s, ox = q ? (q - 2) * 1.05 * s + 0.3 : 0, w = (q ? 0.7 : 1.05) * s; B.push([x + ox, h / 2, z + (q % 2) * 0.7 * s, w, h, w, q % 2 ? b : a], [x + ox, h + w * 0.3, z + (q % 2) * 0.7 * s, w * 0.55, w * 0.6, w * 0.55, b], [x + ox - w * 0.28, h * 0.55, z + (q % 2) * 0.7 * s + w * 0.51, w * 0.2, h * 0.6, 0.04, '#ffffff']); } }
  for (let i = 0; i < 70; i++) { const z = 7 - R() * 48, x = side(z, 3.6), h = 0.25 + R() * 0.7, [a, b] = P[i % 4]; (i % 4 ? B : G).push([x, h / 2, z, 0.22 + R() * 0.16, h, 0.24, i % 4 ? a : b]); }
  for (let i = 0; i < 4; i++) { const x = [-34, 30, -12, 52][i], z = -88 - i * 16; for (let k = 0; k < 9; k++) { const a = k / 8 * 3.1416; B.push([x + Math.cos(a) * 11, Math.sin(a) * 15, z, 3.4, 5.2, 3.4, P[i][k % 2]]); } } // arcos naturales
};
// N-640: pradera dorada con islas que flotan. Zancudos lanudos.
WILD.n640 = { floor: ['#cfa93e', '#bf9a36', '#dcb950', '#9ea244'], hill: ['#8a8a4a', '#9a9a58'], bird: ['#8a4a2a', '#f0e0c0'], spots: [[-4, -2.6, 0.75, 0.5], [4.6, -6, 1, -0.4], [-10, -17, 1.6, 0.4], [13, -26, 2.2, -0.3]] };
LIFE.n640 = (g, x, z, s, turn, k) => {
  const b = node(g, x, 0, z), A = ['#fff4dc', '#f0b890'][k % 2], L = '#7a4a34'; b.scale.setScalar(s); b.rotation.y = turn; const top = node(b, 0, 2.5, 0);
  put(top, [[0, 0.5, 0, 1.5, 1.1, 1.7, A], [0, 1.1, 0, 1.1, 0.3, 1.3, A], [0, -0.06, 0, 1.2, 0.24, 1.3, '#e0c8a0'], [-0.8, 0.5, 0, 0.2, 0.7, 1.1, A], [0.8, 0.5, 0, 0.2, 0.7, 1.1, A], [0, 0.7, -0.95, 0.4, 0.4, 0.3, A]]);
  const n = node(top, 0, 0.7, 0.85); put(n, [[0, 0.02, 0.2, 0.6, 0.62, 0.5, L], [0, -0.16, 0.5, 0.36, 0.26, 0.24, '#c08a5a'], [0, 0.38, 0.12, 0.7, 0.26, 0.5, A], [-0.44, 0.24, 0.1, 0.3, 0.14, 0.2, L], [0.44, 0.24, 0.1, 0.3, 0.14, 0.2, L], ...eye(-0.16, 0.1, 0.46, 0.17), ...eye(0.16, 0.1, 0.46, 0.17)]);
  const legs = [[-0.5, 0.55], [0.5, 0.55], [-0.5, -0.55], [0.5, -0.55]].map(([a, c]) => { const l = node(b, a, 2.5, c); put(l, [[0, -0.6, 0, 0.18, 1.3, 0.18, L], [0, -1.24, 0, 0.26, 0.2, 0.26, '#c08a5a'], [0, -1.86, 0, 0.15, 1.2, 0.15, L], [0, -2.43, 0.05, 0.36, 0.14, 0.42, '#3f2a20']]); return l; });
  return (t, up) => { const p = t * 1.1 + k * 2.2; top.position.y = 2.5 + Math.sin(p) * 0.06; n.rotation.set(-up * 0.7 + Math.sin(p * 0.7) * 0.1, Math.sin(p * 0.5) * 0.35, 0); legs.forEach((l, i) => { l.rotation.x = Math.sin(p + i * 1.7) * 0.07; }); };
};
GROW.n640 = ({ g, R, B, G, anim, side }) => {
  for (let i = 0; i < 190; i++) { const z = 7 - R() * 50, x = side(z, 3.4), h = 0.3 + R() * 0.7; B.push([x, h / 2, z, 0.12, h, 0.12, ['#e8c860', '#b89a34', '#f4dc88'][i % 3]]); if (i % 9 === 0) G.push([x, h + 0.1, z, 0.24, 0.24, 0.24, '#ff9a6a']); }
  for (let i = 0; i < 18; i++) { const z = -12 - R() * 80, x = side(z, 6), s = 1 + R() * 1.3; B.push([x, 1.8 * s, z, 0.5 * s, 3.6 * s, 0.5 * s, '#7a4a34'], [x, 3.9 * s, z, 4.4 * s, 0.7 * s, 3.2 * s, '#7a9a3a'], [x + 0.5 * s, 4.5 * s, z, 2.8 * s, 0.6 * s, 2.2 * s, '#94b44a'], [x - 1.6 * s, 3 * s, z, 0.3 * s, 1.4 * s, 0.3 * s, '#7a4a34']); } // acacias
  [[-8, 9, -24, 1], [9.5, 13, -34, 1.4], [-17, 19, -58, 2.2], [24, 22, -76, 2.8], [3, 27, -96, 2.4]].forEach(([x, y, z, s], i) => { // islas
    const n = node(g, x, y, z), L = [[0, 0, 0, 5.4 * s, 0.7 * s, 4 * s, '#8aa840'], [0, -0.7 * s, 0, 4.8 * s, 0.9 * s, 3.5 * s, '#a8763e'], [0.2 * s, -1.5 * s, 0, 3.3 * s, 0.9 * s, 2.6 * s, '#8f6234'], [0.1 * s, -2.3 * s, 0, 1.9 * s, 0.9 * s, 1.6 * s, '#7a5230'], [0, -3 * s, 0, 0.8 * s, 0.8 * s, 0.8 * s, '#66442a'], [-1.4 * s, 1.1 * s, 0, 0.3 * s, 1.5 * s, 0.3 * s, '#7a4a34'], [-1.4 * s, 2 * s, 0, 2 * s, 0.6 * s, 1.7 * s, '#94b44a'], [2.1 * s, -1.6 * s, 1.7 * s, 0.5 * s, 4 * s, 0.16 * s, '#d8f2fa'], [1.6 * s, 0.4 * s, 1 * s, 1 * s, 0.16 * s, 1.6 * s, '#7fc8e0']]; put(n, L).castShadow = false; anim.push((t) => { n.position.y = y + Math.sin(t * 0.5 + i * 1.7) * 0.5 * s; });
  });
};
// R-1500: planeta de máquinas. Robots de cuerda.
WILD.r1500 = { floor: ['#7a7e88', '#6c707a', '#888c96', '#8a6a4a'], hill: ['#4a4650', '#58525a'], bird: ['#3a3c44', '#b8763a'], spots: [[-3.9, -1, 0.85, 0.5], [4.1, -2.8, 0.95, -0.5], [-6.5, -9, 1.3, 0.4], [8.5, -15, 2, -0.4], [-14, -26, 3, 0.3]] };
LIFE.r1500 = (g, x, z, s, turn, k) => {
  const b = node(g, x, 0, z), A = ['#c98a4a', '#5a8f8a', '#a8493a'][k % 3], M = '#d8c8a8'; b.scale.setScalar(s); b.rotation.y = turn; const top = node(b, 0, 0.55, 0);
  const wheels = [-1, 1].map((q) => { const w = node(b, q * 0.5, 0.36, 0); put(w, [[0, 0, 0, 0.2, 0.72, 0.42, K], [0, 0, 0, 0.2, 0.42, 0.72, K], [q * 0.08, 0, 0, 0.12, 0.26, 0.26, M]]); return w; }); put(b, [[0, 0.4, 0, 0.8, 0.3, 0.5, '#4a4650']]);
  put(top, [[0, 0.5, 0, 1, 0.9, 0.7, A], [0, 0.5, 0.36, 0.6, 0.5, 0.05, M], [-0.12, 0.5, 0.4, 0.06, 0.24, 0.03, '#c9372e'], [0, 0.98, 0, 0.4, 0.16, 0.4, '#4a4650'], ...[-0.4, 0.4].flatMap((a) => [[a, 0.84, 0.36, 0.08, 0.08, 0.05, K], [a, 0.16, 0.36, 0.08, 0.08, 0.05, K]])]);
  const h = node(top, 0, 1.06, 0); put(h, [[0, 0.3, 0, 0.8, 0.54, 0.6, M], [0, 0.6, 0, 0.5, 0.1, 0.4, A], [0, 0.78, 0, 0.07, 0.3, 0.07, K], [0, 0.96, 0, 0.18, 0.18, 0.18, '#ff7a4a'], [0, 0.12, 0.31, 0.4, 0.06, 0.03, K], [-0.19, 0.34, 0.31, 0.26, 0.26, 0.04, K], [0.19, 0.34, 0.31, 0.26, 0.26, 0.04, K], [-0.19, 0.34, 0.34, 0.14, 0.14, 0.03, '#8ff5e0'], [0.19, 0.34, 0.34, 0.14, 0.14, 0.03, '#8ff5e0']]);
  const arms = [-1, 1].map((q) => { const a = node(top, q * 0.6, 0.76, 0); put(a, [[0, -0.28, 0, 0.18, 0.6, 0.2, '#4a4650'], [0, -0.62, 0, 0.3, 0.18, 0.3, A]]); return a; }), key = node(top, 0, 0.55, -0.42); put(key, [[0, 0, -0.1, 0.1, 0.1, 0.3, M], [-0.2, 0, -0.26, 0.28, 0.3, 0.1, M], [0.2, 0, -0.26, 0.28, 0.3, 0.1, M]]);
  return (t, up) => { const p = t * 2 + k * 1.7; b.position.x = x + Math.sin(p * 0.4) * 0.35 * s; wheels.forEach((w) => { w.rotation.x = Math.sin(p * 0.4) * 2; }); h.rotation.set(-up * 0.5, Math.round(Math.sin(p * 0.35) * 3) / 3 * 0.6, 0); key.rotation.z = t * 2.4; arms.forEach((a, i) => { a.rotation.x = -up * 2.6 + Math.sin(p + i * 3) * 0.3; }); };
};
const cog = (r, d, c, c2) => { const L = [[0, 0, 0, r * 1.5, r * 0.8, d, c], [0, 0, 0, r * 0.8, r * 1.5, d, c], [0, 0, 0, r * 1.2, r * 1.2, d, c], [0, 0, 0, r * 0.5, r * 0.5, d * 1.4, c2]]; for (let i = 0; i < 8; i++) { const a = i * 0.7854; L.push([Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86, 0, r * 0.32, r * 0.32, d, i % 2 ? c : c2]); } return L; };
GROW.r1500 = ({ g, R, B, G, anim, side }) => {
  for (let i = 0; i < 26; i++) { const z = -10 - R() * 90, x = side(z, 6), s = 0.9 + R() * 1.4, h = 3 + R() * 7; B.push([x, h * s / 2, z, 1.6 * s, h * s, 1.6 * s, i % 2 ? '#8a4f2c' : '#6a6e78'], [x, h * s, z, 2 * s, 0.4 * s, 2 * s, '#d8a860'], [x, h * s * 0.55, z, 1.75 * s, 0.24 * s, 1.75 * s, '#d8a860'], [x + 1.6 * s, h * s * 0.3, z, 1.7 * s, 0.5 * s, 0.5 * s, '#b8763a'], [x + 2.3 * s, h * s * 0.3 + 0.9 * s, z, 0.5 * s, 2.2 * s, 0.5 * s, '#b8763a']); G.push([x, h * s * 0.75, z + 0.82 * s, 0.7 * s, 0.7 * s, 0.06, '#ffc86a']); }
  for (let i = 0; i < 50; i++) { const z = 7 - R() * 44, x = side(z, 3.8), s = 0.25 + R() * 0.4; B.push(i % 2 ? [x, s * 0.5, z, s * 1.3, s, s * 1.3, '#a8703c'] : [x, 0.12, z, s * 2.4, 0.24, s * 0.6, '#54575f'], [x, s + 0.05, z, s * 0.6, s * 0.4, s * 0.6, i % 2 ? '#e0b46a' : '#8a8e98']); }
  [[-9, 3.4, -20, 4.2], [10.5, 5, -30, 6], [-20, 8, -56, 10], [26, 10, -80, 14]].forEach(([x, y, z, r], i) => { const n = node(g, x, y, z); put(n, cog(r, r * 0.22, ['#b8763a', '#7a7e88'][i % 2], '#e0b46a')).castShadow = false; anim.push((t) => { n.rotation.z = (i % 2 ? -1 : 1) * t * 1.6 / r; }); });
  const smoke = Array.from({ length: 12 }, (_, i) => { const n = node(g, -16 + i * 3.1, 0, -40 - (i % 4) * 9); put(n, [[0, 0, 0, 2, 1.6, 1.6, '#c8b8a8'], [0.9, 0.5, 0, 1.4, 1.2, 1.2, '#d8ccbc']]).castShadow = false; return n; }); anim.push((t) => { smoke.forEach((n, i) => { const k = (t * 0.07 + i * 0.29) % 1; n.position.y = 9 + k * 22; n.scale.setScalar(Math.sin(k * 3.14) * 1.7 + 0.01); }); });
};
// Q-88: noche eterna. Bichos-farola que se alumbran solos.
WILD.q88 = { floor: ['#1a2340', '#151d36', '#202c50', '#10172c'], hill: ['#0c1022', '#11162c'], bird: ['#4af0c8', '#2a9a8a'], spots: [[-3.9, -1.4, 0.9, 0.5], [4.2, -3.4, 1.1, -0.5], [-8, -12, 1.8, 0.5], [10, -20, 2.6, -0.4]] };
LIFE.q88 = (g, x, z, s, turn, k) => {
  const b = node(g, x, 0, z), A = ['#33408a', '#6a2f7a'][k % 2], C = ['#5ff5d0', '#ff7ae0'][k % 2]; b.scale.setScalar(s); b.rotation.y = turn; const top = node(b, 0, 0.5, 0);
  put(top, [[0, 0.62, 0, 1.4, 1.1, 1.1, A], [0, 1.26, 0, 1, 0.24, 0.8, A], [0, 0.32, 0.56, 1.1, 0.24, 0.06, '#0c1022'], ...[-0.4, -0.14, 0.12, 0.38].flatMap((a) => [[a, 0.4, 0.6, 0.12, 0.12, 0.05, '#f0f4ff'], [a + 0.06, 0.25, 0.6, 0.12, 0.1, 0.05, '#f0f4ff']]), [-0.78, 0.6, -0.1, 0.2, 0.5, 0.6, A], [0.78, 0.6, -0.1, 0.2, 0.5, 0.6, A]]);
  lit(top, [[-0.32, 0.84, 0.57, 0.34, 0.34, 0.05, '#f4ffe0'], [0.32, 0.84, 0.57, 0.34, 0.34, 0.05, '#f4ffe0'], ...[-0.5, 0, 0.5].map((a) => [a, 1.12, 0.56, 0.12, 0.08, 0.04, C])], 0); put(top, [[-0.32, 0.8, 0.61, 0.14, 0.18, 0.04, '#0c1022'], [0.32, 0.8, 0.61, 0.14, 0.18, 0.04, '#0c1022']]);
  const rod = node(top, 0, 1.36, 0.1); put(rod, [[0, 0.4, 0, 0.1, 0.8, 0.1, A], [0, 0.8, 0.3, 0.1, 0.1, 0.7, A]]); const bulb = lit(rod, [[0, 0.62, 0.68, 0.36, 0.4, 0.36, C]], 0.3, 2.6); for (const a of [-0.4, 0.4]) put(b, [[a, 0.2, 0.05, 0.34, 0.5, 0.44, A], [a, 0.06, 0.2, 0.42, 0.14, 0.5, C]]);
  return (t, up) => { const p = t * 1.7 + k * 2; top.position.y = 0.5 + Math.abs(Math.sin(p)) * 0.12; top.rotation.x = -up * 0.4; rod.rotation.set(Math.sin(p * 0.8) * 0.2, 0, Math.sin(p * 0.6) * 0.25); bulb.children[1].material.opacity = 0.22 + Math.sin(p * 1.5) * 0.12; };
};
GROW.q88 = ({ g, R, B, G, anim, side }) => {
  const C = ['#4af0c8', '#ff6ad8', '#6a9aff', '#c8ff6a'];
  for (let i = 0; i < 30; i++) { const z = -8 - R() * 85, x = side(z, 5), s = 0.9 + R() * 1.3, h = 3 + R() * 4, c = C[i % 4]; for (let k = 0; k < 4; k++) B.push([x + Math.sin(k * 0.9 + i) * 0.5 * s, h * s * (k + 0.5) / 4, z, 0.36 * s, h * s / 4 + 0.1, 0.36 * s, '#26305a']); const tx = x + Math.sin(3 * 0.9 + i) * 0.5 * s; B.push([tx, h * s + 0.2 * s, z, 1.7 * s, 0.3 * s, 1.7 * s, '#303c6e']); G.push([tx, h * s - 0.4 * s, z, 0.9 * s, 0.9 * s, 0.9 * s, c]); } // árboles farola
  for (let i = 0; i < 90; i++) { const z = 7 - R() * 50, x = side(z, 3.5), h = 0.2 + R() * 0.6; B.push([x, h / 2, z, 0.08, h, 0.08, '#2c3866']); if (i % 2) G.push([x, h, z, 0.15, 0.15, 0.15, C[i % 4]]); }
  for (let i = 0; i < 12; i++) { const z = -4 - i * 6, x = (i % 2 ? 1 : -1) * (4 + i * 1.3); G.push([x, 0.02, z, 2 + i * 0.7, 0.04, 0.5, '#2fb8c8'], [x + 1, 0.02, z - 0.7, 1.4 + i * 0.4, 0.04, 0.4, '#2fb8c8']); }
  const sky = [0, 1, 2].map((i) => { const L = Array.from({ length: 30 }, (_, k) => [(k - 15) * 9, 34 + i * 9 + Math.sin(k * 0.5 + i) * 5, -190 - i * 12, 7, 12 + Math.sin(k * 1.3) * 4, 1, ['#1f8f8a', '#3f4aa8', '#8a3a98'][i]]); const m = many(g, L); m.material = new THREE.MeshBasicMaterial({ fog: false, transparent: true, opacity: 0.35, depthWrite: false }); return m; }); anim.push((t) => { sky.forEach((m, i) => { m.position.x = Math.sin(t * 0.15 + i * 2) * 12; m.material.opacity = 0.28 + Math.sin(t * 0.5 + i) * 0.12; }); }); // aurora
};

// ---------- Obstáculos ---------- (sin brillo: lo que brilla es bueno)
export const FAR_SKY = {
  shard: model([[0, 0, 0, 0.6, 1.5, 0.6, '#7a6ab0'], [0, 0.9, 0, 0.34, 0.4, 0.34, '#9a8ac8'], [0, -0.9, 0, 0.34, 0.4, 0.34, '#5a4c8c'], [0.4, 0.1, 0.1, 0.4, 0.8, 0.4, '#8c7cc0'], [-0.4, -0.2, -0.1, 0.36, 0.7, 0.4, '#665898']], (g, t, o) => { g.rotation.set(t * 1.1 + o.seed * 6, 0, t * 1.4); }),
  rock: model([[0, 0, 0, 1.6, 0.8, 1.2, '#7a5f48'], [0, 0.42, 0, 1.8, 0.24, 1.3, '#66703a'], [0.1, -0.55, 0, 1, 0.5, 0.8, '#66503e'], [-0.1, -0.95, 0, 0.5, 0.4, 0.5, '#54412f'], [0.5, 0.66, 0.1, 0.4, 0.3, 0.4, '#5a6434']], (g, t, o) => { g.rotation.set(0.1, t * 0.5 + o.seed * 6, Math.sin(t * 1.3 + o.seed * 9) * 0.14); }),
  bolt: model([[0, 0, 0, 1, 0.9, 0.9, '#1c2650'], [0, 0, 0, 0.7, 1.25, 0.6, '#2a3a78'], [0.3, -0.9, 0, 0.36, 0.7, 0.3, '#4a62b8'], [0, -1.35, 0, 0.36, 0.6, 0.3, '#5a74cc'], [-0.5, 0.3, 0.1, 0.4, 0.4, 0.4, '#121a3a'], [0.5, -0.2, 0.1, 0.36, 0.5, 0.4, '#121a3a']], (g, t, o) => { const s = 1 + Math.sin(t * 13 + o.seed * 6) * 0.09; g.scale.set(2 - s, s, s); g.rotation.set(0, t * 3, -Math.sign(o.vx) * 0.4); }),
  gear: model(cog(1.05, 0.36, '#6a6058', '#4a4440'), (g, t, o) => { g.rotation.set(0, 0.3, -Math.sign(o.vx) * t * 2.6 + o.seed * 6); }),
};
