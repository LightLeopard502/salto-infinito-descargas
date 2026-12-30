// Lunas de los planetas: las cuatro en las que se para y las que se ven al pasar de largo.
import * as THREE from '../vendor/three.module.js';
import { node, put, many, floor, seeded, CUBE } from './models.js';
import { lit } from './alien.js';
import { FLYBY, STAGES, toUnits } from './config.js';

const LAND = {
  europa: { floor: ['#e2e6ea', '#d6dde4', '#eef1f2', '#c9d3dc'], hill: ['#c3d0db', '#d5dfe7'], cell: 1.5 },
  titan: { floor: ['#b9762c', '#ad6c27', '#c48236', '#a06122'], hill: ['#94591f', '#a26526'], cell: 1.8 },
  titania: { floor: ['#8d8985', '#837f7c', '#98948f', '#777370'], hill: ['#6b6765', '#787472'], cell: 1 },
  triton: { floor: ['#dcb9b0', '#d2aca4', '#e6cac2', '#c79f98'], hill: ['#c9a49e', '#dbbdb6'], cell: 1.1 },
};
// Chorro que sale del suelo: cubos que suben, se abren y se los lleva el viento.
function geyser(g, x, z, H, colors, lean, n = 26) {
  const m = many(g, Array.from({ length: n }, (_, i) => [0, 0, 0, 1, 1, 1, colors[i % colors.length]])), d = new THREE.Object3D(); m.material = new THREE.MeshBasicMaterial();
  return (t) => {
    for (let i = 0; i < n; i++) { const k = (i / n + t * 0.22) % 1, w = H * (0.03 + k * 0.1) * Math.min(1, (1 - k) * 4); d.position.set(x + lean * H * k ** 3 + Math.sin(i * 2.4) * k * H * 0.09, H * (1 - (1 - k) ** 1.7), z + Math.cos(i * 1.7) * k * H * 0.06); d.scale.setScalar(w); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }
    m.instanceMatrix.needsUpdate = true;
  };
}

export function makeMoonland(kind) {
  const g = node(), R = seeded(kind.length * 53 + 11), C = LAND[kind], B = [], G = [], anim = [];
  floor(g, 660, 660, -210, C.floor, C.cell, 5);
  const side = (z, near = 4) => (R() < 0.5 ? -1 : 1) * (near + R() * (6 - z * 0.6));
  if (kind !== 'titania') for (let i = 0; i < 18; i++) { const x = -230 + i * 27, w = 32 + R() * 26, h = (kind === 'europa' ? 5 : 9) + R() * (kind === 'europa' ? 8 : 18), z = -190 - R() * 90; for (let k = 0; k < 4; k++) B.push([x + k * 2, h / 4 * (k + 0.5), z, w * (1 - k * 0.22), h / 4, 30 * (1 - k * 0.2), C.hill[k % 2]]); }

  if (kind === 'europa') { // Hielo con grietas rojizas y chorros de agua del océano de debajo
    const crack = (x, z, dx, dz, n, w) => { for (let i = 0; i < n; i++) { x += dx * w * 0.8 + (R() - 0.5) * w * 0.9; z += dz * w * 0.8; const s = w * (0.75 + R() * 0.5); B.push([x, 0.02, z, s, 0.05, s * 0.9, i % 3 ? '#9a5638' : '#b5714c'], [x - w * 0.75, 0.09, z, w * 0.4, 0.2, s, '#f4f7f8'], [x + w * 0.75, 0.09, z, w * 0.4, 0.2, s, '#dfe7ec']); } };
    crack(-7, 7, 0.35, -1, 34, 0.5); crack(8, 4, -0.5, -1, 40, 0.6); crack(-22, -14, 1, -0.35, 60, 0.9); crack(30, -34, -1, -0.3, 60, 1.3); crack(-50, -70, 1, -0.1, 60, 2); crack(3, -20, 0.3, -1, 60, 1.2);
    for (let i = 0; i < 46; i++) { const z = 5 - R() * 95, x = side(z, 4), s = 0.5 + R() * 0.9 - z * 0.02; B.push([x, s * 0.45, z, s, s * 0.9, s * 0.8, '#b9d6e6'], [x + s * 0.3, s * 0.85, z - s * 0.1, s * 0.5, s * 1.1, s * 0.5, '#dcecf4'], [x - s * 0.45, s * 0.25, z + s * 0.3, s * 0.5, s * 0.5, s * 0.5, '#9fc4da']); }
    // Perforadora y submarino que esperan para bajar al océano
    B.push([4.9, 0.12, -6, 3, 0.24, 3, '#33373f'], [4.9, 0.27, -6, 1.5, 0.1, 1.5, '#1f5f86']); for (const a of [-1, 1]) for (const b of [-1, 1]) for (let k = 0; k < 6; k++) B.push([4.9 + a * (1.2 - k * 0.17), 0.5 + k * 0.8, -6 + b * (1.2 - k * 0.17), 0.18, 0.86, 0.18, k % 2 ? '#e08a24' : '#f1ede4']);
    B.push([4.9, 5.3, -6, 0.9, 0.5, 0.9, '#33373f'], [4.9, 3.2, -6, 0.2, 4, 0.2, '#8d8f94'], [-5.3, 0.95, -6, 3, 1.1, 1.3, '#e6b23a'], [-5.3, 1.7, -6, 1.2, 0.6, 0.8, '#e6b23a'], [-5.3, 2.2, -6, 0.12, 0.6, 0.12, '#33373f'], [-6.9, 0.95, -6, 0.3, 1.5, 0.2, '#33373f'], [-6.9, 0.95, -6, 0.3, 0.2, 1.7, '#33373f'], [-5.3, 0.2, -6, 3.4, 0.3, 0.9, '#4a505d']);
    for (const q of [-0.8, 0, 0.8]) B.push([-5.3 + q, 1.05, -5.33, 0.44, 0.44, 0.06, '#24303f'], [-5.3 + q, 1.05, -5.29, 0.28, 0.28, 0.06, '#7fd4ee']);
    for (const [x, z, h] of [[-4.5, -26, 15], [11, -44, 24], [-24, -70, 30]]) { B.push([x, 0.3, z, h * 0.16, 0.6, h * 0.16, '#b9d6e6']); anim.push(geyser(g, x, z, h, ['#f4f9fc', '#cfe6f2', '#e4f2f8'], 0.1)); }
  } else if (kind === 'titan') { // Orilla de un lago de metano bajo la niebla naranja
    const lake = (x, z, w, d) => { for (let i = 0; i < 9; i++) { const k = i / 8 * 2 - 1, ww = w * Math.sqrt(1 - k * k * 0.86) * (0.92 + R() * 0.16); B.push([x + (R() - 0.5) * w * 0.05, 0.03, z + k * d / 2, ww + 1, 0.06, d / 8, '#7d4a1a'], [x, 0.06, z + k * d / 2, ww, 0.06, d / 8 + 0.02, i % 2 ? '#2a2f3a' : '#2f3541']); } };
    lake(-7, -17, 15, 15); lake(20, -46, 30, 22); lake(-34, -62, 34, 24);
    const glint = many(g, Array.from({ length: 26 }, () => [-7 + (R() - 0.5) * 11, 0.12, -17 + (R() - 0.5) * 11, 0.7 + R() * 1.3, 0.04, 0.12, '#c98a48'])); anim.push((t) => { glint.position.x = Math.sin(t * 0.5) * 0.7; });
    for (let i = 0; i < 14; i++) { const z = -26 - i * 10, q = i % 2 ? 1 : -1; for (let k = 0; k < 3; k++) B.push([q * (40 + i * 5) + k * 2, 0.8 + k * 1.3, z, 60 - k * 16, 1.4, 7 - k * 1.6, ['#8a5320', '#a4662a', '#bd7c36'][k]]); } // dunas
    for (let i = 0; i < 44; i++) { const z = 6 - R() * 46, x = side(z, 3.9), s = 0.3 + R() * 0.5; B.push([x, s * 0.3, z, s * 1.3, s * 0.6, s, '#e0b070'], [x, s * 0.65, z, s * 0.8, s * 0.2, s * 0.6, '#efc88c']); } // cantos de hielo
    // Embarcadero con barca y sonda con su paracaídas caído
    for (let i = 0; i < 8; i++) B.push([-4.7, 0.42, -5.2 - i * 1.02, 1.5, 0.14, 0.92, i % 2 ? '#d8cdb2' : '#c4b79a']); for (const z of [-5.4, -8.6, -12]) for (const q of [-0.7, 0.7]) B.push([-4.7 + q, 0.4, z, 0.16, 1.3, 0.16, '#4a505d']);
    const boat = node(g, -7, 0.3, -9.6); put(boat, [[0, 0, 0, 1.3, 0.5, 2.8, '#c9372e'], [0, 0.28, 0, 1.5, 0.12, 3, '#f1ede4'], [0, 0, 1.6, 0.8, 0.44, 0.5, '#c9372e'], [0, 0.8, -0.4, 0.8, 0.9, 0.9, '#f1ede4'], [0, 0.95, 0.07, 0.6, 0.36, 0.06, '#24303f'], [0, 1.8, -0.4, 0.08, 1.2, 0.08, '#33373f']]); anim.push((t) => { boat.position.y = 0.34 + Math.sin(t * 1.3) * 0.06; boat.rotation.set(Math.sin(t * 1.1) * 0.03, 0.35, Math.sin(t * 0.9) * 0.05); });
    G.push([-7.15, 2.7, -9.98, 0.2, 0.2, 0.2, '#ffe28a'], [-5.4, 1.25, -12.4, 0.24, 0.24, 0.24, '#ffe28a']);
    B.push([5.1, 0.55, -5.6, 2, 0.5, 2, '#b9bec8'], [5.1, 0.85, -5.6, 1.5, 0.3, 1.5, '#e6b23a'], [5.1, 1.2, -5.6, 0.3, 0.5, 0.3, '#33373f'], [5.1, 0.25, -5.6, 2.4, 0.16, 2.4, '#8a5320'], [6.8, 0.2, -9, 3, 0.24, 2.2, '#f1ede4'], [6.2, 0.26, -9.4, 0.9, 0.26, 2, '#e08a24'], [7.6, 0.26, -8.8, 0.8, 0.26, 2, '#e08a24']);
    const mist = many(g, Array.from({ length: 16 }, (_, i) => [(R() - 0.5) * 120, 3 + R() * 16, -46 - i * 8, 34 + R() * 34, 1.1, 5, i % 2 ? '#e6ab5a' : '#dc9c48'])); mist.material.transparent = true; mist.material.opacity = 0.4; mist.material.depthWrite = false; anim.push((t) => { mist.position.x = Math.sin(t * 0.07) * 18; });
    const rain = many(g, Array.from({ length: 44 }, () => [(R() - 0.5) * 34, R() * 26, -2 - R() * 26, 0.12, 0.5, 0.12, '#f0c98a'])); anim.push((t) => { rain.position.y = 2 - (t * 1.5 % 6); }); // la lluvia de metano cae muy despacio
  } else if (kind === 'titania') { // Al fondo de un cañón gigante, con Urano asomando entre las paredes
    for (const q of [-1, 1]) for (let i = 0; i < 13; i++) { const z = 2 - i * 12, x0 = 5.6 + i * 1.05 + R() * 1.6, h = 10 + R() * 5 + i * 2.6; for (let k = 0; k < 6; k++) B.push([q * (x0 + 9 + k * 1.5), h / 6 * (k + 0.5), z + (R() - 0.5) * 2, 18, h / 6 + 0.02, 11.4 + R() * 2, ['#5f5b5a', '#6d6966', '#7a7672', '#676361', '#86817c', '#99948f'][k]]); B.push([q * (x0 + 17), h + 0.2, z, 18, 0.5, 12, '#e4e8ec']); }
    for (let i = 0; i < 60; i++) { const z = 6 - R() * 100, x = (R() < 0.5 ? -1 : 1) * (3.9 + R() * (3.6 - z * 0.09)), s = 0.35 + R() * 0.7 - z * 0.012; B.push([x, s * 0.35, z, s * 1.3, s * 0.7, s, '#6d6966'], [x, s * 0.8, z, s * 0.8, s * 0.3, s * 0.7, i % 3 ? '#86817c' : '#e4e8ec']); }
    // Puente colgante con farolillos, tienda de campaña y grúa
    for (let i = 0; i < 24; i++) { const x = -13.8 + i * 1.2, y = 6.6 + (x / 13.8) ** 2 * 1.9; B.push([x, y, -22, 1.05, 0.16, 1.5, i % 2 ? '#9a6b3f' : '#8d6138'], [x, y + 0.95, -21.3, 1.25, 0.07, 0.07, '#d8cdb2'], [x, y + 0.45, -21.3, 0.07, 0.9, 0.07, '#d8cdb2']); if (i % 4 === 2) G.push([x, y - 0.42, -21.4, 0.34, 0.44, 0.34, '#ffcf6a']); }
    for (let k = 0; k < 5; k++) B.push([5, 0.25 + k * 0.42, -5.4, 2.7 - k * 0.55, 0.44, 2.5, k % 2 ? '#e08a24' : '#d0761a']); B.push([5, 0.6, -4.1, 0.9, 1.2, 0.08, '#33221a']); G.push([5, 0.7, -4.04, 0.24, 0.24, 0.1, '#ffcf6a']);
    B.push([-5, 0.3, -5.4, 1.8, 0.6, 1.8, '#4a505d'], [-5, 2.4, -5.4, 0.4, 4, 0.4, '#e6b23a'], [-4, 4.3, -5.4, 3, 0.34, 0.34, '#e6b23a'], [-2.9, 3.6, -5.4, 0.06, 1.2, 0.06, '#24252b'], [-2.9, 2.9, -5.4, 0.5, 0.4, 0.5, '#c9372e'], [-5.9, 4.3, -5.4, 0.6, 0.6, 0.6, '#33373f'], [-4.6, 0.3, 3, 0.9, 0.6, 0.6, '#c9372e']);
  } else { // Tritón: hielo rosado con piel de melón y chorros oscuros
    for (let i = -11; i <= 11; i++) for (let j = 0; j < 15; j++) { const z = -7 - j * 4.6, x = i * 4.4 + (j % 2) * 2.2, r = 1.5 + R() * 0.4; if (Math.abs(x) < 3 && z > -9) continue; B.push([x, 0.03, z, r * 1.5, 0.08, r * 1.4, j % 3 ? '#b98f8a' : '#a97e7b']); for (const [a, b, w, d] of [[0, -1, 1.8, 0.4], [0, 1, 1.8, 0.4], [-1, 0, 0.4, 1.7], [1, 0, 0.4, 1.7]]) B.push([x + a * r, 0.14, z + b * r * 0.95, w * r * 0.9, 0.34, d * r * 0.9, R() < 0.5 ? '#eed8d1' : '#e4c6be']); }
    for (let i = 0; i < 26; i++) { const z = -10 - R() * 80, x = (R() - 0.5) * (20 - z); B.push([x, 0.34, z, 3 + R() * 7, 0.06, 0.7 + R(), '#6b4c50']); } // hollín que dejan los chorros
    for (let i = 0; i < 40; i++) { const z = 6 - R() * 60, x = side(z, 3.9), s = 0.3 + R() * 0.6 - z * 0.01; B.push([x, s * 0.5, z, s * 0.7, s, s * 0.7, '#f0e2de'], [x + s * 0.4, s * 0.3, z + s * 0.2, s * 0.5, s * 0.6, s * 0.5, '#bfd8e2']); }
    for (const [x, z, h, n] of [[7.5, -24, 13, 26], [-10, -40, 22, 30], [20, -66, 30, 30]]) { B.push([x, 0.3, z, h * 0.2, 0.7, h * 0.2, '#5a4046']); anim.push(geyser(g, x, z, h, ['#4a3a42', '#6a545a', '#8a7276'], -0.55, n)); }
    // Refugio redondo y trineo con sus cajas
    for (const [w, y, c] of [[3.2, 0.4, '#3f8fb0'], [3, 1.1, '#f1ede4'], [2.5, 1.75, '#f1ede4'], [1.6, 2.3, '#3f8fb0']]) B.push([-5.2, y, -6, w, 0.72, w * 0.7, c], [-5.2, y, -6, w * 0.7, 0.72, w, c]); B.push([-5.2, 0.7, -4.42, 0.9, 1.4, 0.1, '#33373f'], [-5.2, 3.2, -6, 0.1, 1.3, 0.1, '#33373f']); G.push([-5.2, 1, -4.34, 0.44, 0.4, 0.08, '#ffe28a'], [-5.2, 3.9, -6, 0.22, 0.22, 0.22, '#ff8a6a']);
    for (const q of [-0.5, 0.5]) B.push([5 + q, 0.12, -4.6, 0.16, 0.16, 3, '#c9372e'], [5 + q, 0.35, -6.1, 0.16, 0.5, 0.16, '#c9372e']); B.push([5, 0.36, -4.5, 1.4, 0.14, 2.4, '#8d6138'], [5, 0.75, -4.9, 1, 0.66, 1, '#e08a24'], [5, 0.7, -3.8, 0.8, 0.5, 0.8, '#3f8fb0'], [5, 1.2, -4.9, 0.6, 0.3, 0.6, '#f1ede4']);
  }
  put(g, B.slice(0, 2)); many(g, B.slice(2), true).receiveShadow = true; if (G.length) lit(g, G, 0.2);
  g.userData.tick = (t) => { for (const a of anim) a(t); }; g.userData.tick(0);
  return g;
}

// ---------- Lunas que se dejan atrás subiendo ----------
// [colores de la superficie, manchas, radio, achatada]
const PASS = {
  fobos: [['#7d6a5c', '#8a7566', '#6f5d50'], '#4f4138', 2.6, 0.72], deimos: [['#a08a74', '#ad9781', '#94806b'], '#75634f', 2, 0.78],
  io: [['#e6cf52', '#f0dc78', '#d8b43c', '#ece6c0'], '#a8421c', 4.4, 1], ganimedes: [['#8f8478', '#a59a8c', '#786d62'], '#e4ded2', 5.2, 1], calisto: [['#57504a', '#645c54', '#4b4540'], '#cfc6b6', 5, 1],
  encelado: [['#f2f7fa', '#e2edf3', '#ffffff'], '#8fc0d8', 3, 1], japeto: [['#e6ddca', '#d8ceb8'], '#3f342c', 3.6, 1], miranda: [['#a9adb2', '#989ca2', '#bcc0c4'], '#6a6e76', 3.2, 0.94], oberon: [['#8f7f78', '#9d8c84', '#82726b'], '#4f4340', 4.2, 1], proximab: [['#8a5a44', '#7a4c3a', '#9c6a50'], '#3f7f8a', 4.8, 1], proteo: [['#62605f', '#6e6c6a', '#565453'], '#3f3d3d', 3, 0.84],
};
function ball(kind) {
  const [C, spot, r, flat] = PASS[kind], R = seeded(kind.length * 17 + kind.charCodeAt(1)), L = [], n = 6, c = r / (n + 0.5);
  const P = Array.from({ length: kind === 'io' ? 11 : 8 }, () => { const a = R() * 6.283, y = R() * 1.7 - 0.85, q = Math.sqrt(1 - y * y); return [Math.cos(a) * q, y, Math.sin(a) * q, 0.16 + R() * 0.22]; });
  for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) for (let z = -n; z <= n; z++) {
    const d = Math.hypot(x, y, z); if (d > n + 0.4 || d < n - 0.75) continue;
    const hit = kind === 'japeto' ? x > 1 : kind === 'encelado' ? y < -2 && (x + 12) % 3 === 0 : kind === 'miranda' ? (y + 12) % 4 === 0 && z > -2 : P.some(([a, b, e, w]) => Math.hypot(x / d - a, y / d - b, z / d - e) < w);
    L.push([x * c, y * c * flat, z * c, c * 1.02, c * flat * 1.02, c * 1.02, hit ? spot : C[Math.floor(R() * C.length)]]);
  }
  return L;
}
export function makeFlyby(stage) {
  const g = node(), S = STAGES[stage], all = FLYBY[stage].map(([kind, m], i) => { const n = node(g, i % 2 ? -5 : 5, toUnits(S, m) + 8, -22); n.rotation.z = 0.25; many(n, ball(kind)); return n; });
  g.userData.tick = (t, camY) => all.forEach((n, i) => { n.visible = Math.abs(n.position.y - camY) < 34; n.rotation.y = t * 0.16 + i; });
  return g;
}
