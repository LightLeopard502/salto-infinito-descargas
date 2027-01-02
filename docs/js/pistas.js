// Canciones de verdad, hechas por Jose Miguel con Google Flow Music y preparadas con tools/pista.py (www/music).
// `bar`: lo que dura un compás. `loops`: trozos que se repiten sin corte, en segundos. En la partida se pasa de uno al siguiente según se sube.
const TRACKS = {
  menu: { file: 'menu.mp3', bar: 1.84615, loops: [[0.2, 59.27692]] }, // 813 KB
  tienda: { file: 'tienda.mp3', bar: 2.00000, loops: [[0.2, 64.2]] }, // 881 KB
  patio: { file: 'patio.mp3', bar: 1.71429, loops: [[0.2, 13.91429], [14.31429, 28.02857], [28.42857, 55.85714], [56.25714, 83.68571]] }, // 1147 KB
  espacio: { file: 'espacio.mp3', bar: 1.50000, loops: [[0.2, 12.2], [12.6, 36.6], [37.0, 61.0], [61.4, 85.4]] }, // 1171 KB
  galaxias: { file: 'galaxias.mp3', bar: 1.60000, loops: [[0.2, 13.0], [13.4, 26.2], [26.6, 52.2]] }, // 717 KB
};
const STEPS = { 3: [0.22, 0.58], 4: [0.12, 0.35, 0.65] }; // parte del camino en la que entra cada trozo, según cuántos haya; abajo nunca suenan los de arriba
const AWAY = ['t908', 'z1010', 'v1', 'g212', 'n640', 'romano', 'r1500', 'q88', 'agujero', 'c310', 'd77', 'pulsar', 'f404', 'p8', 'm87']; // fuera de la Vía Láctea
// `scene`: 'menu', 'tienda' o nada si se está jugando. Si no hay canción propia, vale la más parecida.
export const track = (place, scene) => (scene ? [scene, 'menu'] : AWAY.includes(place) ? ['galaxias', 'espacio', 'patio'] : place !== 'earth' ? ['espacio', 'patio'] : ['patio']).find((k) => TRACKS[k]) ?? null;
// Cada sitio la lleva un poco más grave o más aguda, siempre la misma
const PITCH = [0, 1, -1, 2, -2]; export const rate = (place, scene) => { if (scene || place === 'earth') return 1; let h = 0; for (const c of place) h = (h * 31 + c.charCodeAt(0)) % 997; return 2 ** (PITCH[h % 5] / 12); };
export const level = (count, h, was = 0) => { let n = 0; STEPS[count]?.forEach((s, i) => { if (h > (was > i ? s - 0.05 : s)) n = i + 1; }); return n; }; // con margen, para que no vaya y venga

// Guarda como mucho dos canciones en memoria: la que suena y la que viene. Si una no se puede cargar, suena la música generada.
export function deck(ctx, out) {
  const have = new Map(), fail = new Set(); let now = null, due = false; // due: hay un cambio de trozo esperando a que acabe el anterior; now: { k, r, n, g (volumen), src, env, at }
  function load(k) {
    if (!k || have.has(k) || fail.has(k)) return; const x = { buf: null }; have.set(k, x);
    fetch(new URL(`../music/${TRACKS[k].file}`, import.meta.url)).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((a) => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no))).then((b) => { x.buf = b; }).catch(() => { have.delete(k); fail.add(k); });
  }
  function begin(buf, n, t) {
    const src = ctx.createBufferSource(), env = ctx.createGain(), [from, to] = TRACKS[now.k].loops[n]; src.buffer = buf; src.loop = true; src.loopStart = from; src.loopEnd = to; src.playbackRate.value = now.r;
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(1, t + 0.012); src.connect(env).connect(now.g); src.start(t, from); Object.assign(now, { src, env, n, at: t });
  }
  function stop() { if (!now) return; const { g, src } = now, t = ctx.currentTime; g.gain.setTargetAtTime(0, t, 0.12); src.stop(Math.max(t, now.at) + 0.8); now = null; }
  return {
    // Devuelve si se encarga de la música
    set(k, next, vol, h, r) {
      if (k && fail.has(k)) k = null; if (now && (now.k !== k || now.r !== r)) stop(); if (!k) return false;
      for (const o of [...have.keys()]) if (o !== k && o !== next) have.delete(o); load(k); load(next);
      const buf = have.get(k)?.buf, t = ctx.currentTime; if (!buf) return true; // cargando: silencio un momento
      const count = TRACKS[k].loops.length;
      if (!now && vol > 0) { const g = ctx.createGain(); g.gain.value = 0; g.connect(out); now = { k, r, g }; begin(buf, level(count, h), t + 0.02); }
      if (!now) return true; now.g.gain.setTargetAtTime(vol * 0.7, t, 0.15);
      const n = level(count, h, now.n); due = n !== now.n && t <= now.at;
      if (n !== now.n && !due) { // el cambio cae justo al acabar un compás
        const b = TRACKS[k].bar / now.r, when = now.at + Math.ceil((t + 0.06 - now.at) / b) * b; now.env.gain.setValueAtTime(1, when); now.env.gain.linearRampToValueAtTime(0, when + 0.012); now.src.stop(when + 0.05); begin(buf, n, when);
      }
      return true;
    },
    busy: (k) => !!k && !have.get(k)?.buf && !fail.has(k),
    get due() { return due && !!now; },
    get now() { return now && { k: now.k, n: now.n, r: now.r }; },
  };
}
