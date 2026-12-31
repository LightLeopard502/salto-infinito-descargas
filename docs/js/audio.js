// Sonidos generados al momento, sin archivos.
import { player } from './music.js';
import { deck, track, rate } from './pistas.js';
let band = null, disc = null, tune = ['earth', 0, 0, 'menu'], ctx, master, wind, windGain, fx = true, shake = true;
export function unlock() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
      const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      wind = ctx.createBufferSource(); wind.buffer = b; wind.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 340;
      windGain = ctx.createGain(); windGain.gain.value = 0; wind.connect(f).connect(windGain).connect(master); wind.start();
      band = player(ctx, master); disc = deck(ctx, master); mix(); setInterval(() => { if (disc.busy(waiting)) return; if (waiting || disc.due) { waiting = null; mix(); } if (!real && ctx.state === 'running' && (tune[2] > 0 || performance.now() < tail)) band.run(ctx.currentTime + 0.6); }, 150);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {}); return ctx.state === 'running';
  } catch { ctx = null; return false; }
}
// Efectos y vibración, por separado de la música.
export function setSound(effects, vibrate) { fx = effects; shake = vibrate; if (!fx) setWind(0); }
// Música: sitio, altura (0-1) y volumen. Solo avisa al reproductor cuando algo cambia de verdad.
let tail = 0, real = false, waiting = null; // real: suena una canción; waiting: la que se está cargando
function mix() {
  if (!band) return; const [place, h, vol, scene] = tune, k = track(place, scene);
  real = disc.set(k, scene === 'menu' ? track(place, '') : track(place, 'menu'), vol, h, rate(place, scene)); waiting = real && disc.busy(k) ? k : null; band.set(place, h, real ? 0 : vol);
}
export const playing = () => disc?.now; // para las pruebas
export function setMusic(place, h, vol, scene = '') {
  h = Math.round(h * 50) / 50; if (tune[0] === place && tune[1] === h && tune[2] === vol && tune[3] === scene) return;
  if (!vol && tune[2]) tail = performance.now() + 1500; tune = [place, h, vol, scene]; mix();
}
// Con la app en segundo plano no suena nada.
export function sleep(on) { if (ctx) (on ? ctx.suspend() : ctx.resume()).catch(() => {}); }
// El viento solo suena donde hay aire.
export function setWind(v) { if (ctx) windGain.gain.setTargetAtTime(fx ? v : 0, ctx.currentTime, 0.1); }
function tone(f0, f1, len, type = 'sine', vol = 0.3, delay = 0) {
  if (!ctx || !fx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(master); o.start(t); o.stop(t + len);
}
let run = 0, last = 0;
export const sfx = {
  ring(i) { const f = 520 * 1.09 ** Math.min(10, i ?? 0); tone(f, f * 1.5, 0.12, 'triangle', 0.2); },
  turbo() { tone(180, 900, 0.45, 'sawtooth', 0.12); tone(360, 1400, 0.35, 'triangle', 0.16, 0.05); },
  launch(q) { tone(q === 'perfect' ? 190 : 130, q === 'perfect' ? 620 : 300, 0.32, 'triangle', 0.5); tone(80, 45, 0.18, 'sine', 0.6); if (q === 'perfect') { tone(880, 880, 0.12, 'sine', 0.18, 0.05); tone(1320, 1320, 0.2, 'sine', 0.18, 0.13); } },
  coin() { const n = performance.now(); run = n - last < 500 ? Math.min(run + 1, 10) : 0; last = n; tone(780 * 1.06 ** run, 1170 * 1.06 ** run, 0.11, 'square', 0.07); },
  pack() { [520, 660, 880].forEach((f, i) => tone(f, f * 1.02, 0.14, 'triangle', 0.25, i * 0.07)); },
  hit() { tone(220, 60, 0.3, 'sawtooth', 0.35); },
  push() { tone(300, 620, 0.12, 'triangle', 0.35); tone(520, 240, 0.16, 'triangle', 0.3, 0.09); }, // golpe elástico
  brake() { tone(150, 45, 0.4, 'sawtooth', 0.38); tone(70, 38, 0.3, 'sine', 0.5); }, // golpe seco y grave
  tear() { [0, 0.05, 0.1, 0.15].forEach((d, i) => tone(1500 - i * 260, 700 - i * 120, 0.06, 'square', 0.1, d)); tone(240, 90, 0.25, 'sawtooth', 0.25, 0.1); }, // rasgón
  buy() { [440, 554, 659, 880].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.28, i * 0.06)); },
  dead() { [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.97, 0.26, 'triangle', 0.3, i * 0.15)); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.32, 'triangle', 0.3, i * 0.11)); },
  warn() { tone(660, 640, 0.09, 'square', 0.045); },
};
export const buzz = (p) => { try { if (shake) navigator.vibrate?.(p); } catch { /* sin vibración */ } };
