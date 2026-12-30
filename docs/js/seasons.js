// Épocas del año: cambian solas con la fecha del teléfono. Aquí están los colores del patio,
// los adornos de cada época y lo que cae del cielo.
import { node, put, many, seeded } from './models.js';
import { lit } from './alien.js';

export const SEASONS = ['invierno', 'primavera', 'verano', 'otoño'];
export const seasonOf = (d = new Date()) => SEASONS[Math.floor(((d.getMonth() + 1) % 12) / 3)]; // dic-feb, mar-may, jun-ago, sep-nov

// lawn/land: suelo; leaf: copas; top: cielo a ras de suelo; fall: lo que cae
export const LOOK = {
  invierno: { lawn: ['#eef4f9', '#e4edf5', '#f7fbfd', '#d6e3ee'], land: ['#e6eef5', '#dce7f0', '#eef4f9', '#cfdde9'], leaf: ['#3f6a58', '#f1f6fa', '#e4edf5'], tuft: ['#c3d3e0', '#ffffff'], hill: ['#cfdde9', '#e2ebf3'], snow: true, sky: ['#3c6aa6', '#e9c3b4'], sun: ['#ffe0c4', 2.0], fall: ['#ffffff', '#ffffff'], bulbs: ['#ff4a3a', '#ffd23a', '#3ae06a', '#4aa8ff'] },
  primavera: { lawn: ['#7fbe45', '#78b440', '#8bc94e', '#6fa83a'], land: ['#86b04a', '#7ca544', '#90bb52', '#729a3e'], leaf: ['#f0a3bd', '#f7bccf', '#e68aa9'], tuft: ['#5f9a2c', '#a4d35a'], hill: ['#6f9a58', '#7ba862'], sky: ['#4aa6dc', '#cdeaf0'], sun: ['#fff0d0', 2.6], fall: ['#f7bccf', '#ffe3ec'] },
  verano: { lawn: ['#8fae3a', '#86a436', '#9bb944', '#7c9a30'], land: ['#b0a04a', '#a59644', '#bbab52', '#9a8c3e'], leaf: ['#3f7a30', '#4f8c38', '#386c2a'], tuft: ['#7a9a2c', '#c2c456'], hill: ['#7a8a48', '#869650'], sky: ['#2f9ad8', '#c4ecf4'], sun: ['#fff0c4', 2.9], fall: null, bulbs: ['#ffe9a8', '#ffd98a'] },
  'otoño': { lawn: ['#8a8638', '#80803a', '#98903c', '#76722f'], land: ['#94803a', '#8a7636', '#a08a42', '#7d6a30'], leaf: ['#c8602a', '#e08a2e', '#a8402a'], tuft: ['#8a7a2c', '#c49a3e'], hill: ['#8a6238', '#9a6e3e'], sky: ['#43366e', '#f09a58'], sun: ['#ffb878', 2.2], fall: ['#d8702a', '#e6a53a'], bulbs: ['#ff8a1e', '#a45aff'] },
};

// ---------- Piezas ----------
const pumpkin = (x, y, z, s, B, G) => { // calabaza con cara encendida
  B.push([x, y + 0.36 * s, z, 0.96 * s, 0.62 * s, 0.76 * s, '#e0761e'], [x, y + 0.36 * s, z, 0.76 * s, 0.7 * s, 0.9 * s, '#ee8a2a'], [x, y + 0.36 * s, z, 0.3 * s, 0.74 * s, 0.94 * s, '#d0661a'], [x, y + 0.82 * s, z, 0.14 * s, 0.24 * s, 0.14 * s, '#4a6a2a']);
  G.push([x - 0.2 * s, y + 0.48 * s, z + 0.47 * s, 0.17 * s, 0.17 * s, 0.03, '#ffe06a'], [x + 0.2 * s, y + 0.48 * s, z + 0.47 * s, 0.17 * s, 0.17 * s, 0.03, '#ffe06a'], [x, y + 0.2 * s, z + 0.48 * s, 0.46 * s, 0.1 * s, 0.03, '#ffe06a'], [x - 0.12 * s, y + 0.28 * s, z + 0.48 * s, 0.1 * s, 0.08 * s, 0.03, '#ffe06a'], [x + 0.12 * s, y + 0.28 * s, z + 0.48 * s, 0.1 * s, 0.08 * s, 0.03, '#ffe06a']);
};
const fir = (x, z, s, B, G, bulbs) => { // abeto de Navidad
  B.push([x, 0.3 * s, z, 0.4 * s, 0.6 * s, 0.4 * s, '#5b3b24']);
  for (let i = 0; i < 6; i++) { const w = (2.3 - i * 0.36) * s, y = (0.8 + i * 0.52) * s; B.push([x, y, z, w, 0.5 * s, w, i % 2 ? '#2f6a44' : '#28603c'], [x + (i % 2 ? 0.1 : -0.1) * s, y + 0.27 * s, z, w * 0.72, 0.07 * s, w * 0.72, '#f1f6fa']); for (let k = 0; k < 3; k++) G.push([x + (k - 1) * w * 0.36 + (i % 2) * 0.12 * s, y - 0.08 * s, z + w / 2 + 0.05, 0.17 * s, 0.17 * s, 0.1, bulbs[(i + k) % bulbs.length]]); }
  G.push([x, 4 * s, z, 0.5 * s, 0.18 * s, 0.14, '#ffd84a'], [x, 4 * s, z, 0.18 * s, 0.5 * s, 0.14, '#ffd84a']);
};
const gift = (x, z, s, a, b, B) => B.push([x, s / 2, z, s, s, s, a], [x, s / 2, z, s * 0.22, s * 1.02, s * 1.02, b], [x, s / 2, z, s * 1.02, s * 1.02, s * 0.22, b], [x, s * 1.08, z, s * 0.44, s * 0.16, s * 0.2, b]);
const flower = (x, z, h, c, B) => B.push([x, h / 2, z, 0.07, h, 0.07, '#4c8a2c'], [x, h, z, 0.34, 0.12, 0.13, c], [x, h, z, 0.13, 0.12, 0.34, c], [x, h + 0.05, z, 0.13, 0.12, 0.13, '#f6d774']);
const parasol = (x, z, s, B) => { B.push([x, 1.4 * s, z, 0.12, 2.8 * s, 0.12, '#f1ede4']); for (let i = 0; i < 7; i++) for (const [w, y] of [[1, 2.6], [0.62, 2.86]]) B.push([x + (i - 3) * 0.42 * s * w, y * s, z, 0.42 * s * w, 0.26 * s, 2.9 * s * w, i % 2 ? '#f1ede4' : '#e0483a']); };
// Luces en dos turnos, para que parpadeen
function twinkle(g, G, tick) { const a = lit(g, G.filter((_, i) => i % 2)), b = lit(g, G.filter((_, i) => !(i % 2))); tick.push((t) => { const k = Math.sin(t * 2.6) > 0; a.children[1].visible = k; b.children[1].visible = !k; a.children[0].material.color.setScalar(k ? 1 : 0.62); b.children[0].material.color.setScalar(k ? 0.62 : 1); }); }
function wire(G, B, x0, y0, z0, x1, y1, z1, n, c, sag = 0.3, s = 0.17) { for (let i = 0; i <= n; i++) { const t = i / n, y = y0 + (y1 - y0) * t - Math.sin(((t * Math.max(1, Math.round(n / 7))) % 1) * Math.PI) * sag; G.push([x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t, s, s, s, c[i % c.length]]); if (i < n) B.push([x0 + (x1 - x0) * (t + 0.5 / n), y + s * 0.6, z0 + (z1 - z0) * (t + 0.5 / n), Math.max(0.05, Math.abs(x1 - x0) / n), 0.05, Math.max(0.05, Math.abs(z1 - z0) / n), '#24252b']); } }

// ---------- El patio adornado ----------
export function dressYard(yard, season) {
  const g = node(yard), R = seeded(77), B = [], G = [], tick = [], L = LOOK[season], hx = -5.9, hz = -11.2, head = yard.userData.head;
  if (season === 'invierno') {
    for (let i = 0; i < 6; i++) { const w = 9.3 - i * 1.5; B.push([hx, 5.86 + i * 0.5, hz + 0.05, w, 0.2, 6.3, '#f4f8fb']); if (i % 2) B.push([hx + w * 0.3, 5.66 + i * 0.5, hz + 3.17, 0.7, 0.3, 0.1, '#f4f8fb']); }
    B.push([hx - 2.4, 9.02, hz - 1, 1.2, 0.2, 1.2, '#f4f8fb'], [hx + 2.4, 3.26, hz + 3.2, 2.6, 0.18, 1.6, '#f4f8fb'], [4.6, 1.36, -5.4, 1.4, 0.16, 0.9, '#f4f8fb'], [-4.4, 1.2, -5.6, 1.6, 0.14, 1.2, '#f4f8fb'], [-4.55, 0.7, 1.65, 0.94, 0.12, 0.94, '#f4f8fb']);
    for (let x = -12.2; x <= 12.2; x += 0.72) B.push([x, 1.98, -13.4, 0.64, 0.14, 0.24, '#f4f8fb']);
    wire(G, B, hx - 4.2, 5.45, hz + 3.25, hx + 4.2, 5.45, hz + 3.25, 21, L.bulbs, 0.28, 0.24); wire(G, B, -1.4, 1.95, -13.2, 12, 1.95, -13.2, 28, L.bulbs, 0.4, 0.22); wire(G, B, hx + 1.3, 3.0, hz + 4.05, hx + 3.5, 3.0, hz + 4.05, 6, L.bulbs, 0.12, 0.17);
    for (const [x, y, w, h] of [[2.3, 4.1, 1.3, 1.1], [-0.5, 4.1, 1.3, 1.1], [-0.5, 1.8, 1.4, 1.2]]) G.push([hx + x - w * 0.24, y, hz + 2.72, w * 0.4, h * 0.86, 0.05, '#ffd98a'], [hx + x + w * 0.24, y, hz + 2.72, w * 0.4, h * 0.86, 0.05, '#ffcf72']);
    B.push([hx + 2.4, 1.95, hz + 2.76, 0.66, 0.66, 0.1, '#2f6a44'], [hx + 2.4, 1.95, hz + 2.79, 0.28, 0.28, 0.1, '#34566b'], [hx + 2.4, 1.64, hz + 2.84, 0.3, 0.16, 0.08, '#d8362a']); // corona de la puerta
    fir(2.4, -8.6, 1.15, B, G, L.bulbs); gift(1.0, -7.3, 0.62, '#d8362a', '#f6d774', B); gift(1.9, -6.9, 0.46, '#3f8fb0', '#f1ede4', B); gift(3.6, -7.0, 0.54, '#3f8f5a', '#d8362a', B);
    // Muñeco de nieve
    const s = node(g, -4.4, 0, -2.4); put(s, [[0, 0.5, 0, 1.15, 1, 1.05, '#f6fafd'], [0, 1.28, 0, 0.86, 0.72, 0.8, '#f1f6fa'], [0, 1.9, 0, 0.66, 0.6, 0.62, '#f6fafd'], [0, 1.6, 0, 0.8, 0.17, 0.76, '#d8362a'], [0.24, 1.32, 0.42, 0.18, 0.5, 0.08, '#d8362a'], [0, 1.86, 0.44, 0.12, 0.12, 0.34, '#e8842a'], [-0.15, 2.0, 0.32, 0.1, 0.1, 0.04, '#1c1a20'], [0.15, 2.0, 0.32, 0.1, 0.1, 0.04, '#1c1a20'], [0, 1.2, 0.41, 0.1, 0.1, 0.04, '#1c1a20'], [0, 2.24, 0, 0.9, 0.09, 0.86, '#24252b'], [0, 2.5, 0, 0.58, 0.46, 0.56, '#24252b'], [0, 2.36, 0, 0.6, 0.1, 0.58, '#d8362a'], [-0.75, 1.5, 0, 0.7, 0.08, 0.08, '#5b3b24'], [0.75, 1.5, 0, 0.7, 0.08, 0.08, '#5b3b24']]); s.rotation.y = 0.35;
    put(head, [[0, 0.31, 0, 0.42, 0.1, 0.38, '#ffffff'], [0, 0.42, -0.02, 0.32, 0.16, 0.3, '#d8362a'], [0.06, 0.54, -0.06, 0.2, 0.12, 0.2, '#d8362a'], [0.18, 0.58, -0.08, 0.12, 0.12, 0.12, '#ffffff']]);
  } else if (season === 'otoño') {
    pumpkin(hx + 1.0, 0, hz + 4.6, 1.3, B, G); pumpkin(hx + 3.9, 0, hz + 4.5, 1, B, G); pumpkin(-4.3, 0, -2.2, 1.5, B, G); pumpkin(-5, 0, -0.9, 0.9, B, G); pumpkin(4.6, 1.3, -5.4, 0.7, B, G); pumpkin(2.6, 0, -9.2, 1.7, B, G); for (const x of [-10, -2.4, 4, 9.2]) pumpkin(x, 1.9, -13.4, 0.6, B, G);
    wire(G, B, hx - 4.2, 5.45, hz + 3.25, hx + 4.2, 5.45, hz + 3.25, 21, L.bulbs, 0.3, 0.24); wire(G, B, -1.4, 1.95, -13.2, 12, 1.95, -13.2, 28, L.bulbs, 0.4, 0.2);
    for (const [x, y, w, h] of [[2.3, 4.1, 1.3, 1.1], [-0.5, 4.1, 1.3, 1.1], [-0.5, 1.8, 1.4, 1.2]]) G.push([hx + x, y, hz + 2.7, w, h, 0.05, '#ff9a3a']); B.push([hx - 0.5, 1.6, hz + 2.78, 0.5, 0.8, 0.05, '#1c1a20'], [hx - 0.5, 2.1, hz + 2.78, 0.3, 0.3, 0.05, '#1c1a20']); // silueta en la ventana
    for (const [x, z, s, r] of [[0.6, -10.6, 1, 0.05], [5.0, -10.9, 1.1, 0], [7.6, -7.4, 1.1, 0]]) B.push([x, 0.6 * s, z, 0.9 * s, 1.2 * s, 0.24, '#8d8f98'], [x, 1.26 * s, z, 0.62 * s, 0.24 * s, 0.24, '#8d8f98'], [x, 0.85 * s, z + 0.13, 0.5 * s, 0.09, 0.03, '#565864'], [x, 0.64 * s, z + 0.13, 0.34 * s, 0.09, 0.03, '#565864'], [x, 0.1, z + 0.5, 1 * s, 0.18, 0.9, '#6a5230']);
    for (let i = 0; i < 150; i++) { const x = (R() - 0.5) * 23, z = -12 + R() * 21; if (Math.abs(x) < 3 && Math.abs(z) < 3) continue; B.push([x, 0.04, z, 0.2 + R() * 0.14, 0.05, 0.2, ['#d8702a', '#e6a53a', '#a8402a'][i % 3]]); }
    // Telaraña en la valla y araña
    const wx = 3.2, wy = 1.1, wz = -13.25; for (let i = 0; i < 3; i++) { const r = 0.35 + i * 0.32; B.push([wx, wy + r, wz, r * 1.7, 0.04, 0.04, '#e9e6de'], [wx, wy - r, wz, r * 1.7, 0.04, 0.04, '#e9e6de'], [wx - r, wy, wz, 0.04, r * 1.7, 0.04, '#e9e6de'], [wx + r, wy, wz, 0.04, r * 1.7, 0.04, '#e9e6de']); }
    // Fantasmas y murciélagos
    [[4.7, 2.3, -7.2, 1], [-1.6, 3.4, -9.4, 0.75]].forEach(([x, y, z, s], i) => { const f = node(g, x, y, z); f.scale.setScalar(s); put(f, [[0, 0.5, 0, 0.9, 0.9, 0.7, '#f4f1ea'], [0, 1.0, 0, 0.66, 0.24, 0.54, '#f4f1ea'], [0, 0, 0, 1.0, 0.4, 0.76, '#e6e3dc'], [-0.34, -0.28, 0, 0.24, 0.26, 0.5, '#e6e3dc'], [0.02, -0.34, 0, 0.24, 0.36, 0.5, '#e6e3dc'], [0.36, -0.26, 0, 0.22, 0.24, 0.5, '#e6e3dc'], [-0.17, 0.62, 0.36, 0.16, 0.26, 0.03, '#1c1a20'], [0.17, 0.62, 0.36, 0.16, 0.26, 0.03, '#1c1a20'], [0, 0.3, 0.36, 0.22, 0.18, 0.03, '#1c1a20']]); tick.push((t) => { f.position.y = y + Math.sin(t * 1.3 + i * 2) * 0.35; f.position.x = x + Math.sin(t * 0.7 + i) * 0.4; f.rotation.z = Math.sin(t * 1.1 + i) * 0.12; }); });
    const bats = Array.from({ length: 4 }, (_, i) => { const n = node(g, 0, 7 + i * 1.1, -12 - i * 4); put(n, [[0, 0, 0, 0.3, 0.34, 0.3, '#241c2e'], [-0.1, 0.24, 0, 0.09, 0.16, 0.08, '#241c2e'], [0.1, 0.24, 0, 0.09, 0.16, 0.08, '#241c2e']]); const w = [-1, 1].map((q) => { const p = node(n, q * 0.12); put(p, [[q * 0.4, 0, 0, 0.7, 0.3, 0.06, '#3a2c48'], [q * 0.4, -0.2, 0, 0.18, 0.16, 0.06, '#3a2c48']]); return p; }); return [n, w]; });
    tick.push((t) => bats.forEach(([n, w], i) => { n.position.x = Math.sin(t * 0.55 + i * 1.7) * 8; n.position.y = 7.4 + i + Math.sin(t * 1.9 + i) * 0.6; w[0].rotation.y = Math.sin(t * 16 + i) * 0.7; w[1].rotation.y = -w[0].rotation.y; }));
    put(head, [[0, 0.3, 0, 0.62, 0.06, 0.56, '#2a2036'], [0, 0.42, 0, 0.32, 0.2, 0.3, '#2a2036'], [0, 0.36, 0, 0.34, 0.07, 0.32, '#e0761e'], [0.03, 0.58, 0, 0.2, 0.16, 0.18, '#2a2036'], [0.09, 0.7, 0, 0.1, 0.12, 0.1, '#2a2036']]);
  } else if (season === 'primavera') {
    const C = ['#e8506a', '#f6c12e', '#f1ede4', '#9a5ad0', '#f08a3a']; for (let i = 0; i < 90; i++) { const x = (R() - 0.5) * 23, z = -12.4 + R() * 20; if (Math.abs(x) < 3.5 && Math.abs(z) < 3.6) continue; flower(x, z, 0.24 + R() * 0.3, C[i % 5], B); }
    for (const [w, y] of [[2.3, 3.25], [-0.5, 3.25], [-0.5, 0.95]]) { B.push([hx + w, y, hz + 2.85, 1.7, 0.3, 0.36, '#8a5a34']); for (let i = -3; i <= 3; i++) B.push([hx + w + i * 0.24, y + 0.28, hz + 2.88, 0.2, 0.24, 0.24, C[(i + 5) % 5]]); }
    const flags = 24; for (let i = 0; i < flags; i++) { const x = -1.2 + i * 0.56, y = 2.7 - Math.sin((i % 8) / 8 * Math.PI) * 0.35; B.push([x, y, -13.1, 0.56, 0.04, 0.04, '#f1ede4'], [x, y - 0.16, -13.1, 0.36, 0.26, 0.04, C[i % 5]], [x, y - 0.34, -13.1, 0.16, 0.14, 0.04, C[i % 5]]); }
    B.push([-4.5, 0.5, -2.2, 1.3, 0.6, 0.9, '#3f8f6a'], [-4.5, 0.82, -2.2, 1.1, 0.06, 0.7, '#5b3b24'], [-5.3, 0.62, -2.2, 0.5, 0.1, 0.1, '#33373f'], [-3.7, 0.24, -2.2, 0.16, 0.44, 0.44, '#24252b']); for (let i = 0; i < 9; i++) B.push([-4.95 + (i % 3) * 0.44, 1.06 + (i % 2) * 0.12, -2.44 + Math.floor(i / 3) * 0.24, 0.3, 0.36, 0.22, C[i % 5]]); // carretilla con flores
    const fly = Array.from({ length: 6 }, (_, i) => { const n = node(g); return [n, [-1, 1].map((q) => { const p = node(n); put(p, [[q * 0.16, 0, 0, 0.28, 0.03, 0.34, ['#f6c12e', '#f08ab0', '#7fc6ee'][i % 3]]]); return p; })]; });
    tick.push((t) => fly.forEach(([n, w], i) => { n.position.set(Math.sin(t * 0.5 + i * 2.1) * 4.6, 1.6 + Math.sin(t * 1.7 + i) * 0.7 + i * 0.35, -4 + Math.cos(t * 0.4 + i) * 2.4); w[0].rotation.z = Math.sin(t * 14 + i) * 0.9; w[1].rotation.z = -w[0].rotation.z; }));
    put(head, [[-0.12, 0.3, 0.1, 0.14, 0.08, 0.14, '#e8506a'], [0.04, 0.32, 0.1, 0.14, 0.08, 0.14, '#f6c12e'], [0.18, 0.3, 0.08, 0.14, 0.08, 0.14, '#f1ede4']]);
  } else {
    // Piscina hinchable, sombrilla, tumbona y farolillos
    const px = 3.2, pz = -8.4; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; for (const [y, c] of [[0.2, '#e0483a'], [0.55, '#f1ede4'], [0.9, '#3f8fb0']]) B.push([px + Math.cos(a) * 1.9, y, pz + Math.sin(a) * 1.5, 0.66, 0.34, 0.6, c]); } B.push([px, 0.7, pz, 3.4, 0.1, 2.6, '#4ab8dc'], [px - 0.4, 0.77, pz + 0.3, 1.2, 0.04, 0.2, '#c4f0f8'], [px + 0.7, 0.77, pz - 0.4, 0.8, 0.04, 0.2, '#c4f0f8']);
    parasol(-4.9, -2.6, 1.05, B); B.push([-4.5, 0.34, -1.7, 0.9, 0.12, 2.0, '#f6c12e'], [-4.5, 0.68, -2.8, 0.9, 0.8, 0.14, '#f6c12e'], [-4.9, 0.14, -1, 0.1, 0.3, 0.1, '#f1ede4'], [-4.1, 0.14, -1, 0.1, 0.3, 0.1, '#f1ede4'], [-4.5, 0.42, -1.7, 0.4, 0.04, 2.0, '#f1ede4']);
    wire(G, B, hx + 3.6, 5.2, hz + 3.2, 5.4, 4.6, -8.2, 14, L.bulbs, 0.35, 0.3);
    const d = node(g, px + 0.5, 0.95, pz + 0.2); put(d, [[0, 0.1, 0, 0.6, 0.34, 0.44, '#f6c12e'], [0.24, 0.42, 0, 0.34, 0.34, 0.34, '#f6c12e'], [0.48, 0.38, 0, 0.18, 0.09, 0.2, '#e8842a'], [0.32, 0.48, 0.18, 0.08, 0.08, 0.02, '#1c1a20']]); tick.push((t) => { d.position.y = 0.95 + Math.sin(t * 2) * 0.05; d.rotation.y = Math.sin(t * 0.5) * 0.7; });
    const b = node(g, 4.4, 0.42, -3.2); put(b, [[0, 0, 0, 0.84, 0.56, 0.56, '#f1ede4'], [0, 0, 0, 0.56, 0.84, 0.56, '#e0483a'], [0, 0, 0, 0.56, 0.56, 0.84, '#3f8fb0'], [0, 0, 0, 0.7, 0.7, 0.7, '#f6c12e']]); b.rotation.set(0.3, 0.4, 0.2);
    put(head, [[-0.09, 0.16, 0.18, 0.16, 0.11, 0.05, '#1c1a20'], [0.09, 0.16, 0.18, 0.16, 0.11, 0.05, '#1c1a20'], [0, 0.17, 0.18, 0.36, 0.04, 0.04, '#1c1a20']]); // gafas de sol
  }
  many(g, B, true).receiveShadow = true; if (G.length) twinkle(g, G, tick);
  const base = yard.userData.tick; yard.userData.tick = (t, up) => { base(t, up); for (const f of tick) f(t); };
}

// Un detalle de la época junto al trampolín, para la estación y los planetas.
export function makeKeepsake(season) {
  const g = node(), B = [], G = [], tick = [], L = LOOK[season];
  if (season === 'invierno') { fir(0, 0, 0.5, B, G, L.bulbs); gift(-0.8, 0.5, 0.36, '#d8362a', '#f6d774', B); gift(0.75, 0.6, 0.3, '#3f8fb0', '#f1ede4', B); }
  else if (season === 'otoño') { pumpkin(0, 0, 0, 1.05, B, G); pumpkin(0.85, 0, 0.35, 0.6, B, G); pumpkin(-0.75, 0, 0.45, 0.45, B, G); }
  else if (season === 'primavera') { B.push([0, 0.3, 0, 0.9, 0.6, 0.9, '#b5653a'], [0, 0.6, 0, 1.05, 0.16, 1.05, '#c9794a']); const F = []; for (let i = 0; i < 9; i++) flower((i % 3 - 1) * 0.3, (Math.floor(i / 3) - 1) * 0.3, 0.5 + (i % 4) * 0.16, ['#e8506a', '#f6c12e', '#f1ede4', '#9a5ad0'][i % 4], F); B.push(...F.map(([x, y, ...r]) => [x, y + 0.62, ...r])); }
  else { parasol(0, -0.2, 0.72, B); B.push([0.75, 0.3, 0.5, 0.6, 0.4, 0.4, '#f1ede4'], [0.75, 0.3, 0.5, 0.4, 0.6, 0.4, '#e0483a'], [0.75, 0.3, 0.5, 0.4, 0.4, 0.6, '#3f8fb0']); }
  put(g, B); if (G.length) twinkle(g, G, tick); g.userData.tick = (t) => { for (const f of tick) f(t); }; return g;
}
// Guirnalda en el marco del trampolín
export function makeGarland(season) {
  const g = node(), G = [], B = [], tick = [], c = LOOK[season].bulbs; g.userData.tick = (t) => { for (const f of tick) f(t); }; if (!c) return g;
  wire(G, B, -2.5, 0.95, 2.62, 2.5, 0.95, 2.62, 14, c, 0.26, 0.15); for (const s of [-1, 1]) wire(G, B, s * 2.62, 0.95, 2.5, s * 2.62, 0.95, -2.5, 10, c, 0.2, 0.15);
  put(g, B); twinkle(g, G, tick); return g;
}
