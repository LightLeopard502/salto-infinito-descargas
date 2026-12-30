// «La Botadora»: la máquina de skins. Tiras de la palanca, sale una cápsula, bota cada vez más alto
// en su trampolín y arriba del todo se abre. Aquí solo se dibuja; quién toca lo decide main.js.
import * as THREE from '../vendor/three.module.js';
import { node, put, FONT, CUBE, seeded } from './models.js';

Object.assign(FONT, { B: ['1110', '1001', '1110', '1001', '1110'], D: ['1110', '1001', '1001', '1001', '1110'] });
const RED = '#d8362a', INK = '#1c2433', GOLD = '#f2b632', BONE = '#f1ede4', TEAL = '#1f8f8a';
const SHELLS = ['#7ec850', '#3fa8f0', '#b45cf0', '#f2b632', '#e0483a', '#f07a2e', '#f46ab0'];
const plain = (o) => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o, depthWrite: false });
const half = (c, up) => [[0, up * 0.14, 0, 0.56, 0.28, 0.56, c], [0, up * 0.29, 0, 0.4, 0.06, 0.4, c], [0, up * 0.02, 0, 0.6, 0.05, 0.6, up > 0 ? INK : BONE], [-0.14, up * 0.17, 0.285, 0.1, 0.12, 0.02, '#ffffff']];
const PAD_Y = 0.62, PAD_Z = 1.55;
// Tiempos de la jugada: [empieza, acaba, altura del bote]
const HOPS = [[1.25, 1.7, 0.6], [1.7, 2.3, 1.2], [2.3, 3.2, 2]], OPEN = 2.75, LAND = 3.15, END = 3.6;

export function makeMachine() {
  const g = node(), R = seeded(77), B = [];
  // Sala: suelo a cuadros y pared de lona a rayas
  for (let x = -6; x <= 6; x++) for (let z = -3; z <= 5; z++) B.push([x * 0.8, -0.1, z * 0.8, 0.79, 0.2, 0.79, (x + z) & 1 ? '#33415c' : '#2a3650']);
  for (let i = -9; i <= 9; i++) B.push([i * 0.62, 4, -2.3, 0.62, 9, 0.2, i & 1 ? '#7a2a3a' : '#8f3444']);
  for (let i = -9; i <= 9; i++) B.push([i * 0.62, 6.1 - Math.abs(i % 2) * 0.12, -2.05, 0.62, 0.7, 0.16, i & 1 ? GOLD : BONE]);
  // Cuerpo
  B.push([0, 0.12, -0.7, 3, 0.24, 2, INK], [0, 0.95, -0.7, 2.7, 1.5, 1.7, RED], [0, 1.72, -0.7, 2.9, 0.16, 1.9, GOLD], [0, 0.32, -0.7, 2.76, 0.14, 1.76, GOLD]);
  for (const s of [-1, 1]) { B.push([s * 1.2, 0.98, 0.18, 0.18, 1.3, 0.06, BONE], [s * 1.33, 2.62, 0.08, 0.16, 1.7, 0.16, GOLD], [s * 1.33, 2.62, -1.5, 0.16, 1.7, 0.16, GOLD]); for (const z of [-1.4, 0]) B.push([s * 1.15, -0.02, z, 0.4, 0.2, 0.4, '#0f1521']); }
  B.push([0, 0.98, 0.17, 1.3, 1.02, 0.08, INK], [0, 0.98, 0.2, 1.04, 0.78, 0.06, '#0b1018'], [0, 1.46, 0.3, 1.36, 0.1, 0.34, GOLD], [0, 0.52, 0.42, 1.1, 0.1, 0.56, BONE]); // boca y rampa
  B.push([-0.92, 1.2, 0.2, 0.3, 0.42, 0.08, GOLD], [-0.92, 1.24, 0.25, 0.06, 0.26, 0.04, INK]); // ranura
  B.push([0, 3.5, -0.7, 2.9, 0.16, 1.9, GOLD], [0, 3.72, -0.7, 2.6, 0.3, 1.5, RED], [0, 1.85, -0.7, 2.5, 0.1, 1.5, '#0f1521']);
  put(g, B).receiveShadow = true;
  // Rótulo
  const L = [[0, 0.33, -0.12, 3.3, 0.98, 0.12, INK], [0, 0.33, -0.15, 3.46, 1.14, 0.1, GOLD]], c = 0.076, word = 'BOTADORA'; let x = -[...word].reduce((n, k) => n + FONT[k][0].length + 1, -1) / 2;
  for (const k of word) { FONT[k].forEach((row, r) => [...row].forEach((v, i) => v === '1' && L.push([(x + i + 0.5) * c, 0.19 + (4 - r) * c, 0, c, c, 0.12, BONE]))); x += FONT[k][0].length + 1; }
  const sign = put(g, L, 0, 4, 0.05); sign.rotation.z = 0.03;
  const bulbs = Array.from({ length: 14 }, (_, i) => { const top = i < 7, k = i % 7, m = new THREE.Mesh(CUBE, new THREE.MeshBasicMaterial()); m.position.set((k - 3) * 0.5, top ? 0.8 : -0.14, 0.02); m.scale.setScalar(0.11); sign.add(m); return m; });
  // Depósito lleno de cápsulas
  const caps = Array.from({ length: 23 }, (_, i) => { const n = node(g, -0.98 + (i % 5) * 0.49 + (Math.floor(i / 10) % 2) * 0.06, 2.12 + Math.floor(i / 10) * 0.46, -1.15 + (Math.floor(i / 5) % 2) * 0.6), s = SHELLS[Math.floor(R() * 7)]; put(n, [...half(s, 1), ...half(BONE, -1)]); n.scale.setScalar(0.78); n.rotation.set(R() * 6, R() * 6, R() * 6); n.userData.y = n.position.y; return n; });
  const glass = new THREE.Mesh(CUBE, new THREE.MeshLambertMaterial({ color: '#bfe6f5', transparent: true, opacity: 0.17, depthWrite: false })); glass.position.set(0, 2.62, -0.7); glass.scale.set(2.56, 1.66, 1.6); g.add(glass);
  put(g, [[-0.95, 2.8, 0.115, 0.1, 1, 0.01, '#ffffff'], [-0.76, 2.95, 0.115, 0.05, 0.6, 0.01, '#ffffff']], 0, 0, 0, plain(0.5)).castShadow = false;
  // Palanca
  put(g, [[1.5, 1.05, -0.35, 0.36, 0.6, 0.6, INK], [1.5, 1.05, -0.35, 0.4, 0.2, 0.64, GOLD]]); const lever = node(g, 1.62, 1.05, -0.35); put(lever, [[0, 0.5, 0, 0.12, 1, 0.12, '#d8dbe2'], [0, 1.08, 0, 0.32, 0.32, 0.32, RED], [-0.06, 1.16, 0.165, 0.09, 0.09, 0.02, '#ffffff']]);
  // Trampolín de premios
  const T = []; for (const s of [-1, 1]) { T.push([0, 0, s * 0.72, 1.7, 0.14, 0.16, TEAL], [s * 0.78, 0, 0, 0.16, 0.14, 1.6, TEAL]); for (const q of [-1, 1]) T.push([s * 0.76, -0.28, q * 0.7, 0.13, 0.5, 0.13, '#d8dbe2'], [s * 0.76, 0.03, q * 0.7, 0.24, 0.18, 0.24, GOLD]); }
  put(g, T, 0, PAD_Y - 0.06, PAD_Z); const mat = put(g, [[0, 0, 0, 1.42, 0.07, 1.32, INK], [0, 0.01, 0, 0.7, 0.07, 0.64, GOLD], [0, 0.02, 0, 0.46, 0.07, 0.4, INK]], 0, PAD_Y - 0.04, PAD_Z); mat.receiveShadow = true;
  // Cápsula del premio: dos mitades, rayos y confeti
  const cap = node(g), halves = []; cap.visible = false; const rays = node(g, 0, 2.1, 0.45), rayMat = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.9 }); rays.visible = false;
  for (let i = 0; i < 12; i++) { const n = node(rays); n.rotation.z = i * Math.PI / 6; const m = new THREE.Mesh(CUBE, rayMat); m.position.y = 1.55; m.scale.set(0.34, 1.9, 0.05); n.add(m); const e = new THREE.Mesh(CUBE, rayMat); e.position.y = 2.75; e.scale.set(0.52, 0.6, 0.05); n.add(e); }
  const paper = Array.from({ length: 46 }, () => { const m = new THREE.Mesh(CUBE, new THREE.MeshBasicMaterial()); m.visible = false; g.add(m); return { m, v: new THREE.Vector3() }; });
  let run = null; // { t, color, on }
  const M = {
    root: g, get busy() { return !!run && run.t < END; }, get open() { return !!run && run.t >= OPEN; }, kidY: 0,
    play(color, rar, on) {
      cap.clear(); halves.length = 0; for (const u of [1, -1]) { const n = node(cap); put(n, half(u > 0 ? color : BONE, u)); halves.push(n); }
      run = { t: 0, rar, on, seen: new Set() }; rayMat.color.set(color); paper.forEach((p, i) => { p.m.material.color.set([color, '#ffffff', GOLD][i % 3]); });
    },
    skip() { if (run && run.t < OPEN) { run.seen = new Set(['pull', 'drop', 'hop0', 'hop1', 'hop2']); run.t = OPEN; } },
    clear() { run = null; cap.visible = rays.visible = false; paper.forEach((p) => { p.m.visible = false; }); },
    tick(time, dt) {
      const t = run ? run.t += dt : 99, at = (k, n) => { if (run && t >= n && !run.seen.has(k)) { run.seen.add(k); run.on(k); } };
      bulbs.forEach((m, i) => { m.material.color.set((Math.floor(time * (M.busy ? 9 : 2.5)) + i) % 3 ? '#8a5a1c' : '#fff2b0'); });
      const pull = t < 0.35 ? Math.sin(t / 0.35 * Math.PI / 2) : t < 0.8 ? 1 - (t - 0.35) / 0.45 : 0; lever.rotation.x = 0.15 + pull * 1.5;
      const mix = run && t < 1.1 ? Math.min(1, t * 4) * Math.min(1, (1.1 - t) * 4) : 0; g.position.x = Math.sin(time * 60) * 0.02 * mix;
      caps.forEach((n, i) => { n.position.y = n.userData.y + Math.abs(Math.sin(time * 13 + i * 1.9)) * 0.3 * mix * (i > 9 ? 1 : 0.5); n.rotation.z += dt * mix * 7; });
      M.kidY = PAD_Y; mat.position.y = PAD_Y - 0.04; mat.scale.y = 1; if (!run) return;
      at('pull', 0); at('drop', 0.95); HOPS.forEach((h, i) => at('hop' + i, h[0])); at('open', OPEN); at('land', LAND); at('end', END);
      cap.visible = t > 0.9 && t < OPEN + 0.7; const half2 = 0.32;
      if (t < HOPS[0][0]) { const k = Math.max(0, (t - 0.9) / 0.35); cap.position.set(0, 0.98 + Math.sin(k * Math.PI) * 0.35 - k * (0.98 - PAD_Y - half2), 0.2 + k * (PAD_Z - 0.2)); cap.rotation.set(k * 3, 0, 0); }
      else { const h = HOPS.find(([, b]) => t < b) ?? HOPS[2], k = Math.min(1, (t - h[0]) / (h[1] - h[0])); cap.position.set(0, PAD_Y + half2 + 4 * h[2] * k * (1 - k), PAD_Z); cap.rotation.set(0, t * 5, t < OPEN ? Math.sin(t * 7) * 0.25 : 0); const sq = Math.max(0, 1 - Math.min(k, 1 - k) * 9); cap.scale.set(1 + sq * 0.2, 1 - sq * 0.25, 1 + sq * 0.2); mat.position.y -= t < OPEN ? sq * 0.13 : 0; }
      const o = t - OPEN;
      if (o >= 0) { // se abre: las mitades salen volando y aparece el personaje
        cap.position.y = PAD_Y + half2 + HOPS[2][2]; cap.rotation.set(0, 0, 0); halves.forEach((n, i) => { const s = i ? -1 : 1; n.position.set(s * o * 3.4, s * o * 1.6 - o * o * 5, 0.2); n.rotation.z = -s * o * 9; });
        rays.visible = true; rays.scale.setScalar(Math.min(1, o * 5) * (1 + Math.sin(time * 3) * 0.03)); rays.rotation.z = time * (0.25 + run.rar * 0.12);
        const f = LAND - OPEN; M.kidY = o < f ? PAD_Y + 1.35 * (1 - (o / f) ** 2) : PAD_Y + Math.abs(Math.sin((o - f) * 6.5)) * 0.5 * Math.exp(-(o - f) * 2.6); if (o > f && o < f + 0.2) mat.position.y -= Math.sin((o - f) / 0.2 * Math.PI) * 0.12;
        paper.forEach((p, i) => { if (i >= 16 + run.rar * 10) return; if (!p.m.visible) { const a = i * 2.4, s = 1.6 + (i % 5) * 0.5; p.m.visible = true; p.m.position.set(0, 2.4, PAD_Z); p.m.scale.set(0.09, 0.13, 0.03); p.v.set(Math.cos(a) * s, 2.2 + Math.sin(i) * 1.6, Math.sin(a) * s * 0.4); } p.v.y -= dt * 4.2; p.v.multiplyScalar(1 - dt * 0.9); p.m.position.addScaledVector(p.v, dt); p.m.rotation.set(time * 5 + i, time * 4, i); if (p.m.position.y < 0.02) { p.m.position.y = 0.02; p.v.set(0, 0, 0); } });
      }
    },
  };
  return M;
}
