// Los seis sitios de Remolino y Virgo A: el suelo, lo que vive allí y el dibujo de sus dos astros. Los números están en config.js.
import * as THREE from '../vendor/three.module.js';
import { node, put, many, seeded } from './models.js';
import { lit, eye, GAS, DECK, LIFE, WILD, GROW } from './alien.js';
const K = '#24262b', M = (...L) => L.flatMap(([x, ...r]) => [[x, ...r], [-x, ...r]]);
const round = (B, x, y, z, w, h, c) => B.push([x, y, z, w, h, w * 0.62, c], [x, y, z, w * 0.62, h, w, c], [x, y, z, w * 0.86, h, w * 0.86, c]);

// ---------- C-310: todo es de caramelo. Ositos de gominola ----------
WILD.c310 = { floor: ['#f6b8cc', '#f0a8c0', '#fbd0dc', '#f4c4a8'], hill: ['#d884a8', '#e89cb8'], bird: ['#8a4f2c', '#f4f1ea'], spots: [[-3.9, -1.2, 0.9, 0.5], [4.2, -3.4, 1.1, -0.5], [-8, -11, 1.8, 0.5], [10, -18, 2.5, -0.4]] };
LIFE.c310 = (g, x, z, s, turn, k) => {
  const b = node(g, x, 0, z), [A, L] = [['#e0485a', '#ff8a94'], ['#4ab85a', '#9af09a'], ['#f0a02a', '#ffd88a']][k % 3]; b.scale.setScalar(s); b.rotation.y = turn; const top = node(b, 0, 0.3, 0);
  put(top, [[0, 0.5, 0, 0.9, 1, 0.7, A], [0, 0.5, 0.36, 0.56, 0.66, 0.06, L], ...M([0.28, -0.12, 0.1, 0.34, 0.36, 0.5, A], [0.28, -0.1, 0.37, 0.2, 0.2, 0.05, L])]);
  const h = node(top, 0, 1.05, 0.02); put(h, [[0, 0.32, 0, 0.84, 0.7, 0.66, A], ...M([0.34, 0.74, -0.04, 0.28, 0.28, 0.2, A], [0.34, 0.74, 0.07, 0.15, 0.15, 0.03, L]), [0, 0.18, 0.37, 0.36, 0.26, 0.12, L], [0, 0.25, 0.44, 0.13, 0.1, 0.04, K], ...eye(-0.2, 0.42, 0.34, 0.16), ...eye(0.2, 0.42, 0.34, 0.16)]);
  const arms = [-1, 1].map((q) => { const a = node(top, q * 0.5, 0.82, 0.06); put(a, [[q * 0.08, -0.2, 0.06, 0.26, 0.52, 0.32, A]]); return a; });
  return (t, up) => { const p = t * 2.2 + k * 1.9, q = Math.sin(p); top.scale.set(1 + q * 0.05, 1 - q * 0.06, 1 + q * 0.05); h.rotation.set(-up * 0.5, Math.sin(p * 0.3) * 0.35, q * 0.06); arms.forEach((a, i) => { a.rotation.set(0, 0, (i ? 1 : -1) * (0.25 + up * 2.2 + Math.max(0, q) * 0.25)); }); };
};
GROW.c310 = ({ g, R, B, G, anim, side }) => {
  const C = [['#e0485a', '#fff4f0'], ['#4ab8c8', '#fff4f0'], ['#8a5ac8', '#ffe08a'], ['#f0a02a', '#fff4f0']];
  for (let i = 0; i < 24; i++) { // piruletas
    const z = -8 - R() * 90, x = side(z, 5), s = 0.9 + R() * 1.5, h = 3 + R() * 3, [a, b] = C[i % 4]; for (let k = 0; k < 4; k++) B.push([x, h * s * (k + 0.5) / 4, z, 0.34 * s, h * s / 4, 0.34 * s, k % 2 ? '#ffffff' : a]);
    const y = h * s + 1.1 * s; B.push([x, y, z, 2.7 * s, 1.7 * s, 0.6 * s, a], [x, y, z, 1.7 * s, 2.7 * s, 0.6 * s, a], [x, y, z, 2.3 * s, 2.3 * s, 0.58 * s, a], [x, y + 0.7 * s, z + 0.32 * s, 1.5 * s, 0.34 * s, 0.1, b], [x + 0.72 * s, y + 0.1 * s, z + 0.32 * s, 0.34 * s, 1.3 * s, 0.1, b], [x, y - 0.62 * s, z + 0.32 * s, 1.5 * s, 0.34 * s, 0.1, b], [x - 0.68 * s, y - 0.16 * s, z + 0.32 * s, 0.34 * s, 0.8 * s, 0.1, b], [x - 0.1 * s, y + 0.14 * s, z + 0.32 * s, 0.9 * s, 0.34 * s, 0.1, b]);
  }
  for (let i = 0; i < 12; i++) { const z = -14 - i * 7, x = side(z, 6), s = 1.2 + R() * 1.4; for (let k = 0; k < 5; k++) B.push([x, k * 1.1 * s + 0.5 * s, z, 0.6 * s, 1.12 * s, 0.6 * s, k % 2 ? '#e0384a' : '#ffffff']); [[0.5, 5.7], [1.3, 6], [2, 5.6], [2.2, 4.8]].forEach(([a, c], k) => B.push([x + a * s, c * s, z, 0.9 * s, 0.7 * s, 0.6 * s, k % 2 ? '#ffffff' : '#e0384a'])); } // bastones
  for (let i = 0; i < 64; i++) { const z = 7 - R() * 46, x = side(z, 3.6), s = 0.3 + R() * 0.34, c = ['#e0485a', '#4ab85a', '#f0c02a', '#8a5ac8', '#4ab8e0'][i % 5]; B.push([x, s * 0.4, z, s * 1.2, s * 0.8, s, c], [x, s * 0.88, z, s * 0.8, s * 0.24, s * 0.7, c]); if (i % 4 === 0) G.push([x, s * 1.05, z, s * 0.34, 0.06, s * 0.34, '#ffffff']); } // gominolas
  const river = []; for (let i = 0; i < 16; i++) river.push([-7 - i * 1.9 + Math.sin(i) * 2, 0.03, -6 - i * 6, 5 + i * 0.9, 0.06, 6.4, i % 2 ? '#6a3a20' : '#7a4628']); many(g, river); // chocolate
  for (const [x, z, s, c] of [[-26, -74, 3, '#f4a8c8'], [30, -88, 3.8, '#a8e0d0'], [2, -104, 3.4, '#ffe0a0']]) { B.push([x, 2.2 * s, z, 7 * s, 4.4 * s, 6 * s, '#b06a34'], [x, 4.7 * s, z, 8 * s, 1.4 * s, 7 * s, c], [x, 5.9 * s, z, 6 * s, 1.4 * s, 5.4 * s, c], [x, 7.1 * s, z, 3.6 * s, 1.3 * s, 3.4 * s, '#fff8f4'], [x, 8.2 * s, z, 1.2 * s, 1.2 * s, 1.2 * s, '#e0384a']); for (let k = -2; k <= 2; k++) B.push([x + k * 1.4 * s, 2.2 * s, z + 3.05 * s, 0.3 * s, 4.2 * s, 0.1, '#8f5226']); } // magdalenas como montañas
  const fluff = Array.from({ length: 7 }, (_, i) => { const n = node(g, 0, 13 + (i % 4) * 4, -42 - i * 8), c = ['#ffd8e8', '#d8f0ff'][i % 2]; put(n, [[0, 0, 0, 7, 2, 3, c], [-1.6, 1.3, 0, 3.4, 1.8, 2.6, c], [1.6, 1, 0, 3, 1.6, 2.4, '#ffffff']]).castShadow = false; return n; }); anim.push((t) => { fluff.forEach((n, i) => { n.position.x = ((t * 0.9 + i * 19) % 110) - 55; }); });
};

// ---------- D-77: volcanes y dinosaurios ----------
WILD.d77 = { floor: ['#6e7a3a', '#606c32', '#7e8a44', '#7a5e36'], hill: ['#4a4a38', '#5a5440'], bird: ['#8a4a34', '#c8785a'], spots: [[-4.1, -2, 0.8, 0.6], [4.6, -4.4, 1, -0.6], [-11, -16, 2.1, 0.6], [14, -27, 3, -0.5]] };
LIFE.d77 = (g, x, z, s, turn, k) => {
  const b = node(g, x, 0, z), long = k % 2, [A, L, D] = long ? ['#5a8a7a', '#b8d8b0', '#3c6458'] : ['#b8683a', '#f0d098', '#7c3f22']; b.scale.setScalar(s); b.rotation.y = turn; const body = node(b, 0, 1.15, 0);
  put(body, [[0, 0.2, 0, 1.2, 1, 1.9, A], [0, -0.26, 0, 1, 0.2, 1.7, L], [0, 0.78, -0.1, 0.8, 0.24, 1.3, A], [0, 0.1, -1.2, 0.7, 0.6, 0.7, A], [0, 0, -1.8, 0.44, 0.38, 0.7, A], [0, -0.06, -2.4, 0.24, 0.22, 0.6, D], ...[-0.6, -0.1, 0.4].map((c, i) => [0, 1.02, c, 0.14, 0.34 - i * 0.04, 0.3, D])]);
  const legs = [[-0.42, 0.6], [0.42, 0.6], [-0.42, -0.6], [0.42, -0.6]].map(([a, c]) => { const l = node(b, a, 1, c); put(l, [[0, -0.45, 0, 0.42, 1, 0.46, A], [0, -0.92, 0.06, 0.48, 0.16, 0.56, D]]); return l; });
  const n = node(body, 0, 0.5, 0.9), h = node(n, 0, long ? 1.9 : 0.16, long ? 0.6 : 0.3);
  if (long) put(n, [[0, 0.3, 0.12, 0.54, 0.9, 0.54, A], [0, 1, 0.32, 0.44, 0.9, 0.44, A], [0, 1.6, 0.5, 0.38, 0.6, 0.4, A]]);
  put(h, long ? [[0, 0.12, 0.2, 0.56, 0.46, 0.7, A], [0, 0.02, 0.62, 0.42, 0.26, 0.26, L], ...eye(-0.29, 0.22, 0.3, 0.16), ...eye(-0.15, 0.25, 0.55, 0.15), ...eye(0.15, 0.25, 0.55, 0.15)] : [[0, 0.3, -0.06, 1.7, 1.3, 0.16, D], [0, 0.3, 0.03, 1.4, 1, 0.08, '#e08a4a'], [0, 0.1, 0.34, 0.84, 0.76, 0.7, A], [0, -0.06, 0.76, 0.5, 0.36, 0.26, L], [0, 0.2, 0.88, 0.14, 0.36, 0.14, '#fff6e0'], ...M([0.32, 0.56, 0.6, 0.14, 0.14, 0.6, '#fff6e0']), ...eye(-0.27, 0.24, 0.7, 0.17), ...eye(0.27, 0.24, 0.7, 0.17)]);
  return (t, up) => { const p = t * 1.3 + k * 2.1; body.position.y = 1.15 + Math.sin(p * 2) * 0.03; n.rotation.set(-up * 0.5 + Math.sin(p) * 0.08, Math.sin(p * 0.5) * 0.3, 0); h.rotation.x = Math.max(0, Math.sin(p * 0.7)) * 0.25; legs.forEach((l, i) => { l.rotation.x = Math.max(0, Math.sin(p + i * 1.57)) * 0.22; }); };
};
GROW.d77 = ({ g, R, B, G, anim, side }) => {
  for (let i = 0; i < 26; i++) { const z = -8 - R() * 85, x = side(z, 5), s = 0.9 + R() * 1.4, h = 4 + R() * 3; for (let k = 0; k < 5; k++) B.push([x + Math.sin(k * 0.5) * 0.3 * s, h * s * (k + 0.5) / 5, z, (0.6 - k * 0.05) * s, h * s / 5, (0.6 - k * 0.05) * s, k % 2 ? '#6a4a2c' : '#7c5834']); const y = h * s, tx = x + 0.27 * s; for (let q = 0; q < 6; q++) { const a = q * 1.047 + i, c = q % 2 ? '#4e8a34' : '#3f7430'; B.push([tx + Math.cos(a) * 0.9 * s, y + 0.15 * s, z + Math.sin(a) * 0.9 * s, 1.3 * s, 0.2 * s, 1.3 * s, c], [tx + Math.cos(a) * 1.9 * s, y - 0.25 * s, z + Math.sin(a) * 1.9 * s, 1 * s, 0.2 * s, 1 * s, c]); } } // palmeras
  for (let i = 0; i < 90; i++) { const z = 7 - R() * 48, x = side(z, 3.5), s = 0.4 + R() * 0.6, c = i % 2 ? '#5a9a3c' : '#4a8434'; B.push([x, 0.3 * s, z, 0.16 * s, 0.6 * s, 0.16 * s, c], [x - 0.35 * s, 0.56 * s, z, 0.7 * s, 0.12, 0.24 * s, c], [x + 0.35 * s, 0.66 * s, z, 0.7 * s, 0.12, 0.24 * s, c]); } // helechos
  for (const [x, z] of [[-3.5, 1.9], [4.4, 0.9]]) { B.push([x, 0.1, z, 1.5, 0.2, 1.3, '#7a5a30'], [x, 0.24, z, 1.7, 0.16, 0.3, '#8f6c3c']); for (const [a, c] of [[-0.35, 0.1], [0.3, -0.15], [0.05, 0.3]]) B.push([x + a, 0.46, z + c, 0.4, 0.56, 0.4, '#f0e4c4'], [x + a, 0.54, z + c + 0.2, 0.14, 0.14, 0.03, '#a87a4a']); } // nidos
  [[-34, -96, 1.5], [26, -112, 2], [70, -130, 1.7]].forEach(([x, z, s], i) => { // volcanes
    for (let k = 0; k < 7; k++) B.push([x, (k * 4 + 2) * s, z, (34 - k * 4.2) * s, 4.1 * s, (28 - k * 3.4) * s, k % 2 ? '#4a3a34' : '#57443a']);
    G.push([x, 28.4 * s, z, 7 * s, 1 * s, 6 * s, '#ff8a2a'], [x - 2 * s, 21 * s, z + 7 * s, 1.6 * s, 13 * s, 2 * s, '#ff6a1e'], [x + 2.6 * s, 17 * s, z + 9 * s, 1.4 * s, 10 * s, 2 * s, '#ff8a2a']);
    const puffs = Array.from({ length: 5 }, (_, q) => { const n = node(g, x, 0, z); put(n, [[0, 0, 0, 9 * s, 6 * s, 6 * s, q % 2 ? '#5a504a' : '#6e625a'], [3 * s, 2.4 * s, 0, 6 * s, 5 * s, 5 * s, '#7e7268']]).castShadow = false; return n; }); anim.push((t) => { puffs.forEach((n, q) => { const u = (t * 0.06 + q / 5 + i * 0.13) % 1; n.position.set(x + u * 16 * s, (30 + u * 34) * s, z); n.scale.setScalar(Math.sin(u * 3.14) * 1.2 + 0.01); }); });
  });
};

// ---------- F-404: noche de fantasmas, con casa encantada ----------
WILD.f404 = { floor: ['#3c4434', '#343c30', '#464e3a', '#2c3230'], hill: ['#221c34', '#2a2340'], bird: ['#16121f', '#241c34'], spots: [[-3.9, -1.3, 0.9, 0.5], [4.2, -3.2, 1, -0.5], [-7.5, -11, 1.7, 0.5], [9.5, -17, 2.3, -0.4]] };
LIFE.f404 = (g, x, z, s, turn, k) => {
  const b = node(g, x, 0, z), A = ['#dcdcf4', '#c4ecd8', '#f0d0e8'][k % 3]; b.scale.setScalar(s); b.rotation.y = turn; const top = node(b, 0, 0.8, 0);
  put(top, [[0, 0.7, 0, 1, 1, 0.8, A], [0, 1.3, 0, 0.8, 0.26, 0.64, A], [0, 0.1, 0, 1.16, 0.5, 0.9, A], ...[-0.42, 0, 0.42].map((a, i) => [a, -0.24, 0.1 * (i - 1), 0.28, 0.34, 0.6, A]), ...M([0.22, 0.9, 0.41, 0.2, 0.3, 0.04, K], [0.19, 0.98, 0.44, 0.07, 0.09, 0.03, '#ffffff'], [0.36, 0.7, 0.41, 0.14, 0.08, 0.03, '#f09ab8']), [0, 0.56, 0.41, 0.24, 0.24, 0.04, '#4a2a4a'], [0, 0.48, 0.44, 0.14, 0.08, 0.03, '#f07a9a']]);
  const arms = [-1, 1].map((q) => { const a = node(top, q * 0.56, 0.62, 0.1); put(a, [[q * 0.16, 0, 0.1, 0.4, 0.24, 0.3, A]]); return a; });
  if (k % 2) put(top, [[0, 1.5, 0, 1, 0.1, 0.9, '#2a2138'], [0, 1.78, 0, 0.56, 0.5, 0.5, '#2a2138'], [0, 1.6, 0, 0.6, 0.12, 0.54, '#e08a24']]);
  return (t, up) => { const p = t * 1.6 + k * 2.3; top.position.y = 0.85 + Math.sin(p) * 0.22; top.rotation.set(-up * 0.3, Math.sin(p * 0.5) * 0.3, Math.sin(p * 0.8) * 0.08); arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (Math.sin(p * 1.5) * 0.35 + up * 0.9); }); };
};
GROW.f404 = ({ g, R, B, G, anim, side }) => {
  for (let i = 0; i < 24; i++) { const z = -9 - R() * 85, x = side(z, 5.5), s = 1 + R() * 1.3, c = i % 2 ? '#241c28' : '#2e2432'; B.push([x, 1.8 * s, z, 0.7 * s, 3.6 * s, 0.7 * s, c], [x + 0.5 * s, 4 * s, z, 0.5 * s, 1.6 * s, 0.5 * s, c], [x + 1.1 * s, 4.9 * s, z, 1.2 * s, 0.3 * s, 0.3 * s, c], [x - 0.8 * s, 3.5 * s, z, 1.5 * s, 0.34 * s, 0.34 * s, c], [x - 1.5 * s, 4.1 * s, z, 0.3 * s, 1.3 * s, 0.3 * s, c], [x + 1.6 * s, 5.5 * s, z, 0.26 * s, 1.1 * s, 0.26 * s, c], [x - 0.9 * s, 4.3 * s, z, 0.2 * s, 1 * s, 0.2 * s, c]); } // árboles secos
  for (let i = 0; i < 40; i++) { const z = 7 - R() * 60, x = side(z, 3.8), s = 0.5 + R() * 0.5, c = i % 2 ? '#6e7480' : '#7e8490'; if (i % 3) { B.push([x, 0.55 * s, z, 0.8 * s, 1.1 * s, 0.24 * s, c], [x, 1.18 * s, z, 0.56 * s, 0.2 * s, 0.24 * s, c], [x, 0.75 * s, z + 0.13 * s, 0.1 * s, 0.5 * s, 0.03, '#4a505a'], [x, 0.86 * s, z + 0.13 * s, 0.34 * s, 0.1 * s, 0.03, '#4a505a'], [x, 0.06, z + 0.5 * s, 0.9 * s, 0.14, 1 * s, '#4a3a2c']); } else { B.push([x, 0.32 * s, z, 0.9 * s, 0.6 * s, 0.7 * s, '#e0782a'], [x, 0.32 * s, z, 0.6 * s, 0.68 * s, 0.8 * s, '#f08a34'], [x, 0.74 * s, z, 0.12 * s, 0.2 * s, 0.12 * s, '#4a6a2c']); G.push([x - 0.17 * s, 0.42 * s, z + 0.41 * s, 0.14 * s, 0.14 * s, 0.04, '#ffe05a'], [x + 0.17 * s, 0.42 * s, z + 0.41 * s, 0.14 * s, 0.14 * s, 0.04, '#ffe05a'], [x, 0.2 * s, z + 0.41 * s, 0.4 * s, 0.1 * s, 0.04, '#ffe05a']); } } // lápidas y calabazas
  const H = '#33283f', H2 = '#3e3150', F = '#1c1626', hx = 3, hz = -46; // la casa
  B.push([hx, 6, hz, 14, 12, 9, H], [hx - 8, 8, hz + 1, 5, 16, 5, H2], [hx + 7.4, 7, hz + 1.5, 4.4, 14, 4.4, H2], [hx, 12.6, hz, 15.4, 1.2, 10, F], [hx, 14, hz, 11, 1.8, 8, F], [hx, 15.6, hz, 6.4, 1.6, 6, F], ...[[-8, 16.4], [7.4, 14.4]].flatMap(([a, y]) => [[hx + a, y, hz + 1.2, 6, 1, 6, F], [hx + a, y + 1.5, hz + 1.2, 4.2, 2, 4.2, F], [hx + a, y + 3.4, hz + 1.2, 2.4, 2, 2.4, F], [hx + a, y + 5.2, hz + 1.2, 1, 2, 1, F]]), [hx, 1.9, hz + 4.6, 2.6, 3.8, 0.3, F], [hx, 4.6, hz + 5, 5, 0.5, 1.6, F]);
  const glow = []; for (const [a, y, w] of [[-4.4, 4, 1.6], [4.4, 4, 1.6], [-4.4, 9, 1.6], [0, 9, 1.6], [4.4, 9, 1.6], [-8, 12, 1.4], [7.4, 10.4, 1.3], [-8, 6, 1.4]]) glow.push([hx + a, y, hz + (Math.abs(a) > 5 ? 3.75 : 4.6), w, 2.2, 0.14, '#ffc84a']); const win = many(g, glow); win.material = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const moon = lit(g, [[0, 0, 0, 20, 30, 1, '#fff4c8'], [0, 0, 0, 30, 20, 1, '#fff4c8'], [0, 0, 0, 26, 26, 1, '#fff4c8'], [-5, 4, 0.8, 5, 4, 0.4, '#e6d8a0'], [6, -4, 0.8, 7, 5, 0.4, '#e6d8a0'], [3, 8, 0.8, 3, 3, 0.4, '#e6d8a0']], 0.08, 1.3); moon.position.set(-34, 62, -260);
  const mist = Array.from({ length: 8 }, (_, i) => { const m = many(g, [[0, 0, 0, 30 + i * 5, 1 + i * 0.2, 3, '#8a8ab8']]); m.material = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false }); m.position.set(0, 0.8, -9 - i * 7); return m; });
  anim.push((t) => { win.visible = !(Math.sin(t * 1.3) > 0.93 && Math.sin(t * 23) > 0); mist.forEach((m, i) => { m.position.x = Math.sin(t * 0.2 + i * 1.7) * 14; }); });
};

// ---------- P-8: un mundo de videojuego antiguo ----------
WILD.p8 = { floor: ['#2a1f6a', '#241a5c', '#322676', '#1e1650'], hill: ['#3a1f7a', '#4a2890'], bird: ['#4affd8', '#ff5ac8'], spots: [[-3.9, -1.3, 0.9, 0.4], [4.2, -3.2, 1, -0.4], [-8, -11, 1.8, 0.4], [10, -18, 2.5, -0.3]] };
const SPRITES = [['..x..x..', '.xxxxxx.', 'xx.xx.xx', 'xxxxxxxx', 'x.xxxx.x', '..x..x..'], ['...xx...', '.xxxxxx.', 'x.xxxx.x', 'xxxxxxxx', '.x.xx.x.', 'x......x'], ['.xxxxxx.', 'xxxxxxxx', 'x..xx..x', 'xxxxxxxx', 'xxxxxxxx', 'x.x..x.x']];
LIFE.p8 = (g, x, z, s, turn, k) => {
  const b = node(g, x, 0, z), A = ['#5af07a', '#ff6ac8', '#ffb83a'][k % 3], top = node(b, 0, 0.2, 0), q = 0.24; b.scale.setScalar(s); b.rotation.y = turn;
  put(top, SPRITES[k % 3].flatMap((r, j) => [...r].flatMap((c, i) => (c === 'x' ? [[(i - 3.5) * q, (5.5 - j) * q, 0, q, q, 0.5, A]] : j > 0 && j < 4 && i > 0 && i < 7 ? [[(i - 3.5) * q, (5.5 - j) * q, 0, q, q, 0.34, '#1a1440']] : []))));
  return (t, up) => { const p = Math.floor((t * 2 + k) % 4); b.position.x = x + [0, 0.25, 0, -0.25][p] * s; top.position.y = 0.2 + (p % 2) * 0.24 + up * 0.5; }; // a saltos, como en los juegos de antes
};
GROW.p8 = ({ g, R, B, G, anim, side }) => {
  const C = ['#ff5ac8', '#4affd8', '#ffe04a', '#7a8aff'], line = []; for (let i = -14; i <= 14; i++) line.push([i * 3.2, 0.02, -50, 0.1, 0.03, 120, '#b04ae0']); for (let i = 0; i < 22; i++) line.push([0, 0.02, 8 - i * i * 0.28, 110, 0.03, 0.1 + i * 0.02, '#b04ae0']); many(g, line); // rejilla
  for (let i = 0; i < 26; i++) { const z = -9 - R() * 85, x = side(z, 5.5), s = 1 + R() * 1.1, n = 2 + Math.floor(R() * 5); for (let k = 0; k < n; k++) { const q = (i + k) % 3; B.push([x, (k + 0.5) * 1.5 * s, z, 1.46 * s, 1.46 * s, 1.46 * s, q === 0 ? '#c8642a' : q === 1 ? '#d8a02a' : '#3a5ad8'], [x, (k + 0.5) * 1.5 * s, z + 0.74 * s, 1 * s, 1 * s, 0.05, q === 0 ? '#a84e1e' : q === 1 ? '#f4c84a' : '#5a7af4']); } if (i % 2) B.push([x + 1.46 * s, 0.75 * s, z, 1.46 * s, 1.46 * s, 1.46 * s, '#c8642a']); } // torres de bloques
  for (let i = 0; i < 8; i++) { const z = -12 - i * 9, x = (i % 2 ? 1 : -1) * (7 + i * 2.4), s = 1.3 + i * 0.16; B.push([x, 1.4 * s, z, 2 * s, 2.8 * s, 2 * s, '#2f9a4a'], [x, 3 * s, z, 2.6 * s, 0.8 * s, 2.6 * s, '#3fb85a'], [x - 0.6 * s, 1.4 * s, z + 1.01 * s, 0.3 * s, 2.7 * s, 0.05, '#7af09a']); } // tubos
  for (let i = 0; i < 46; i++) { const z = 7 - R() * 46, x = side(z, 3.7), s = 0.22 + R() * 0.22; B.push([x, s / 2, z, s, s, s, ['#3a5ad8', '#8a3ad8', '#d83a8a'][i % 3]]); if (i % 3 === 0) G.push([x, s + 0.1, z, s * 0.5, 0.16, s * 0.5, C[i % 4]]); }
  const sun = []; for (let j = 0; j < 12; j++) { const y = 26 - j * 4.4, w = Math.sqrt(Math.max(0, 28 * 28 - y * y)) * 2; if (w) sun.push([0, y, 0, w, j > 5 ? 4.4 - (j - 5) * 0.5 : 4.5, 1, ['#ffe04a', '#ffc04a', '#ff9a5a', '#ff7a7a', '#ff5a9a', '#f04ab8'][Math.floor(j / 2)]]); } const s = many(g, sun); s.material = new THREE.MeshBasicMaterial({ fog: false }); s.position.set(6, 22, -290); // sol a rayas
  const hearts = [0, 1, 2].map((i) => { const n = node(g, -9 + i * 9, 11 + i * 2, -30 - i * 9), c = ['#ff4a6a', '#ffe04a', '#4affd8'][i], A = [['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'], ['...x...', '..xxx..', 'xxxxxxx', '.xxxxx.', '.xx.xx.', 'x.....x'], ['..xxx..', '.xx.xx.', 'xx...xx', 'xx...xx', '.xx.xx.', '..xxx..']][i]; put(n, A.flatMap((r, j) => [...r].flatMap((v, a) => (v === 'x' ? [[(a - 3) * 0.5, (2.5 - j) * 0.5, 0, 0.5, 0.5, 0.5, c]] : [])))).castShadow = false; return n; }); anim.push((t) => { hearts.forEach((n, i) => { n.position.y = 11 + i * 2 + Math.round(Math.sin(t * 1.6 + i) * 3) * 0.3; n.rotation.y = Math.round(t * 1.5 + i) * 0.4; }); });
};

// ---------- Púlsar ULX-7: una estrella de neutrones que gira como un faro ----------
GAS.pulsar = { cloud: ['#8a5ae0', '#6a3ac4', '#b48af4', '#54289c', '#d0b0ff'] };
DECK.pulsar = (g, C, B) => {
  const S = '#3a2a6a', O = '#4af0e8', L1 = '#d8ccf4';
  for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = Math.max(Math.abs(x), Math.abs(z), (Math.abs(x) + Math.abs(z)) * 0.72); if (d > 7) continue; B.push([x, -0.15, z, 0.97, 0.3, 0.97, d > 6 ? S : Math.round(d) % 2 ? '#9a88cc' : '#b0a0dc']); if (Math.round(d) === 5) B.push([x, 0.01, z, 0.3, 0.04, 0.3, O]); }
  round(B, 0, -0.9, 0, 12, 1.1, S); round(B, 0, -2, 0, 8, 1.1, '#281c4c'); round(B, 0, -3.2, 0, 4, 1.4, '#7a68b4');
  for (const q of [-1, 1]) { // bobinas a los lados
    B.push([q * 5.2, 0.4, -4, 1.9, 0.8, 1.9, S]); for (let k = 0; k < 5; k++) { round(B, q * 5.2, 1.2 + k * 0.8, -4, 1.5 - k * 0.14, 0.4, k % 2 ? L1 : '#c8783a'); B.push([q * 5.2, 1.6 + k * 0.8, -4, 0.5, 0.4, 0.5, K]); } B.push([q * 5.4, 0.5, 1.6, 1.1, 1, 1.8, '#5a468c'], [q * 5.4, 1.1, 1.6, 1.2, 0.2, 1.9, L1], [q * 4.84, 0.6, 1.6, 0.05, 0.5, 1.2, K]);
  }
  put(g, B).receiveShadow = true; const tips = lit(g, [-1, 1].map((q) => [q * 5.2, 5.6, -4, 0.9, 0.9, 0.9, '#c8fff8']), 0.3, 1.9);
  const star = node(g, 4, 20, -170), core = lit(star, [[0, 0, 0, 13, 20, 13, '#f4f0ff'], [0, 0, 0, 20, 13, 13, '#f4f0ff'], [0, 0, 0, 17, 17, 15, '#ffffff'], [0, 0, 0, 11, 11, 21, '#ffffff']], 0.16, 2), tilt = node(star); tilt.rotation.z = 0.5; const spin = node(tilt);
  const beam = (q) => { const L = []; for (let k = 0; k < 11; k++) L.push([0, q * (14 + k * 11), 0, 5 + k * 2.1, 11.2, 5 + k * 2.1, k % 2 ? '#a8f4ff' : '#d0faff']); const m = many(spin, L); m.material = new THREE.MeshBasicMaterial({ fog: false, transparent: true, opacity: 0.5, depthWrite: false }); return m; }; spin.rotation.x = 0.9; const beams = [beam(1), beam(-1)], turn = node(star); turn.add(tilt);
  const loops = [0, 1, 2].map((i) => { const r = 22 + i * 10, m = many(star, Array.from({ length: 30 }, (_, k) => { const a = k / 30 * 6.283; return [Math.cos(a) * r, Math.sin(a) * r * 0.55, 0, 2, 2, 1, ['#c8a8ff', '#8a6af0', '#6a48d0'][i]]; })); m.material = new THREE.MeshBasicMaterial({ fog: false, transparent: true, opacity: 0.55 }); m.rotation.y = i * 0.7; return m; });
  return (t) => { turn.rotation.y = t * 2.1; const f = Math.max(0, Math.cos(t * 2.1)); beams.forEach((m) => { m.material.opacity = 0.3 + f * 0.4; }); core.scale.setScalar(1 + f * 0.12); loops.forEach((m, i) => { m.rotation.y = i * 1.05 + t * 0.25; }); tips.children[1].material.opacity = 0.15 + f * 0.35; };
};

// ---------- Coloso M87: el primer agujero negro del que se hizo una foto, con su chorro ----------
GAS.m87 = { cloud: ['#1c120e', '#140c0c', '#3c2010', '#0c0808', '#5c3414'] };
DECK.m87 = (g, C, B) => {
  const P = '#4a4038', E = '#6a5c4c', O = '#ffb43a';
  for (let x = -7; x <= 7; x++) for (let z = -6; z <= 7; z++) { const d = Math.abs(x) * 0.8 + Math.abs(z - 0.5) * 0.62; if (d > 6.6) continue; B.push([x, -0.15, z, 0.97, 0.3, 0.97, d > 5.6 ? O : (x + z) & 1 ? E : '#5c5042']); }
  B.push([0, -0.85, 0.5, 11, 1.1, 9, '#2a221c'], [0, -1.9, 0.5, 7, 1.1, 6, P], [0, -3.1, 0.5, 3.4, 1.4, 3, '#2a221c']);
  for (const q of [-1, 1]) for (const [x, z, h] of [[5.4, -2.6, 5], [3.4, -5, 6.4]]) { B.push([q * x, 0.3, z, 1.5, 0.6, 1.5, '#2a221c']); for (let k = 0; k < h; k++) B.push([q * x, k + 1.1, z, 0.9, 1, 0.9, k % 2 ? P : E]); B.push([q * x, h + 0.8, z, 1.4, 0.4, 1.4, O], [q * x, h + 1.5, z, 0.6, 1, 0.6, '#2a221c']); } // columnas de un templo
  B.push([-5, 0.8, 2, 1.2, 1.3, 1.2, '#2a221c'], [-5, 1.8, 2, 1.9, 0.24, 1.9, O], [-5, 2.2, 2, 0.3, 0.6, 0.3, '#d8dbe2'], [5, 0.7, 2.2, 1.1, 1.4, 0.9, P], [5, 1.55, 2, 1.3, 0.9, 0.16, K], [5, 1.55, 2.1, 1.05, 0.66, 0.05, '#ff9a3a'], [5, 1.55, 2.13, 0.34, 0.3, 0.05, '#0c0808']); // antena y pantalla con la foto
  put(g, B).receiveShadow = true;
  const hole = node(g, -3, 30, -250), flat = (o) => new THREE.MeshBasicMaterial({ fog: false, transparent: o < 1, opacity: o, depthWrite: o === 1 }), black = new THREE.Mesh(new THREE.CircleGeometry(33, 18), new THREE.MeshBasicMaterial({ color: '#020103', fog: false })); black.position.z = 6; hole.add(black);
  const hot = ['#fff8e0', '#ffe08a', '#ffb43a', '#f07a1e', '#a83c10', '#5c1c0a'], ring = many(hole, Array.from({ length: 70 }, (_, i) => { const a = i / 70 * 6.283, low = Math.sin(a) < 0 ? 0 : 1; return [0, 1, 2].map((k) => [Math.cos(a) * (36 + k * 4.6), Math.sin(a) * (36 + k * 4.6), 2 - k, 5, 5, 1, hot[Math.min(5, k + low + (i % 7 === 0))]]); }).flat()); ring.material = flat(1); // más brillante por abajo, como en la foto
  const disc = node(hole); disc.rotation.set(0.12, 0, 0.1); const halo = []; for (let k = 0; k < 7; k++) for (let i = 0; i < 46 + k * 8; i++) { const a = i / (46 + k * 8) * 6.283, r = 50 + k * 7; halo.push([Math.cos(a) * r, 0, Math.sin(a) * r, 6.4, 1.2, 6.4, hot[Math.min(5, k + (i % 6 === 0))]]); } const spin = many(disc, halo); spin.material = ring.material;
  const jet = node(hole, 0, 0, -30); jet.rotation.z = -0.5; const knots = Array.from({ length: 15 }, (_, k) => { const m = many(jet, [[0, 0, 0, 6 + k * 0.9, 12, 5, '#a8d0ff'], [0, 0, 1, 3 + k * 0.4, 12, 5, '#f0f8ff']]); m.material = flat(0.75); return m; });
  return (t) => { spin.rotation.y = -t * 0.22; ring.rotation.z = Math.sin(t * 0.1) * 0.05; knots.forEach((m, k) => { const u = (k / 15 + t * 0.05) % 1; m.position.y = 44 + u * 190; m.scale.x = 0.7 + Math.sin(u * 20 - t * 3) * 0.2 + u; m.visible = u < 0.97; }); };
};
