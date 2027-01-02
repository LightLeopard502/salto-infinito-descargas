// Música generada al momento, sin archivos. Cada sitio tiene su tono, su escala, su ritmo y su melodía.
// Al subir se van quedando atrás la batería y el bajo, y en el espacio solo suenan acordes largos y notas sueltas.
const MODES = { mayor: [0, 2, 4, 5, 7, 9, 11], lidio: [0, 2, 4, 6, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10], dorico: [0, 2, 3, 5, 7, 9, 10] };
const TURNS = { mayor: [[0, 4, 5, 3], [0, 5, 3, 4], [3, 4, 0, 5]], lidio: [[0, 1, 5, 4], [0, 1, 0, 4]], menor: [[0, 5, 2, 6], [0, 3, 5, 6], [5, 6, 0, 0]], dorico: [[0, 3, 0, 6], [0, 2, 3, 6]] };
const HOT = ['proxima', 'v1', 'romano', 'pulsar'], FAR = ['b345', 'k72', 't908', 'z1010', 'g212', 'n640', 'r1500', 'q88', 'agujero', 'c310', 'd77', 'f404', 'p8', 'm87'];
const freq = (n) => 440 * 2 ** ((n - 69) / 12);

// La canción de un sitio sale siempre igual, porque los dados llevan su nombre.
export function song(place) {
  let h = 2166136261; for (const c of place) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const r = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; }, pick = (a) => a[Math.floor(r() * a.length)];
  const mode = place === 'earth' ? 'mayor' : HOT.includes(place) ? 'menor' : FAR.includes(place) ? pick(['lidio', 'dorico', 'menor']) : pick(['mayor', 'lidio', 'dorico']);
  const turn = place === 'earth' ? TURNS.mayor[0] : pick(TURNS[mode]);
  // Dos frases de dos compases en corcheas: notas del acorde en los tiempos fuertes y pasos cortos entre medias
  const phrase = () => { let at = pick([2, 4]); return Array.from({ length: 16 }, (_, i) => { const strong = i % 4 === 0; if (r() > (strong ? 0.85 : i % 2 ? 0.28 : 0.5)) return null; at = strong ? pick([0, 2, 4, 7].filter((n) => Math.abs(n - at) < 5)) : Math.max(0, Math.min(8, at + pick([-1, 1, 1, -2]))); return at; }); };
  const a = phrase(), b = phrase();
  return { root: place === 'earth' ? 48 : 45 + Math.floor(r() * 8), scale: MODES[mode], turn, bpm: place === 'earth' ? 108 : 92 + Math.floor(r() * 5) * 4, tune: [a, a, b, a], arp: pick([[0, 2, 4, 2], [0, 4, 2, 4], [4, 2, 0, 2]]) };
}

export function player(ctx, out) {
  const main = ctx.createGain(); main.gain.value = 0; main.connect(out);
  const bus = (cut) => { const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; g.connect(f).connect(main); return g; };
  const low = bus(900), beat = bus(6500), mid = bus(2400), pad = bus(1100);
  const echo = ctx.createDelay(1), back = ctx.createGain(), send = ctx.createGain(); echo.delayTime.value = 0.42; back.gain.value = 0.38; send.gain.value = 0.3; mid.connect(send).connect(echo).connect(back).connect(echo); echo.connect(main);
  const hiss = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate), d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  let S = null, place = '', step = 0, next = 0, height = 0;
  function note(to, type, f, t, len, vol, attack = 0.008) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0006, t + len);
    o.connect(g).connect(to); o.start(t); o.stop(t + len + 0.02);
  }
  const tone = (deg) => S.root + S.scale[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7);
  function play(t, e) { // una corchea; `e`: cuánto dura
    const bar = Math.floor(step / 8), i = step % 8, chord = S.turn[bar % 4], part = Math.floor(bar / 4) % 4, space = height > 0.3;
    if (i === 0) for (const k of [0, 2, 4]) note(pad, 'sawtooth', freq(tone(chord + k) + 12) * (1 + (k - 2) * 0.0012), t, e * 8.6, 0.05, e * 1.6);
    if (!space) {
      if (i === 0 || i === 3 || i === 6) note(low, 'triangle', freq(tone(chord) - 12), t, e * (i === 0 ? 2.6 : 1.5), 0.34);
      if (i === 0 || i === 4) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g).connect(beat); o.start(t); o.stop(t + 0.18); }
      if (i % 2) { const n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = hiss; g.gain.setValueAtTime(i === 7 ? 0.09 : 0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); n.connect(g).connect(beat); n.start(t); n.stop(t + 0.06); }
    }
    if (!space || i % 4 === 0) note(mid, 'square', freq(tone(chord + S.arp[i % 4]) + 12), t, space ? e * 3 : e * 0.9, 0.045);
    const m = part === 0 ? null : S.tune[bar % 4 >> 1 | (part === 2 ? 2 : 0)][(bar % 2) * 8 + i]; // la primera vuelta va sin melodía
    if (m !== null && (!space || i % 4 === 0)) note(mid, 'triangle', freq(tone(chord + m) + 24), t, space ? e * 5 : e * 1.7, 0.13);
    step++;
  }
  return {
    // `h`: de 0 (en la lona) a 1 (en el destino). `vol`: 0 la calla poco a poco.
    set(where, h, vol) {
      if (where !== place) { place = where; S = song(where); step = 0; next = 0; }
      height = h; const t = ctx.currentTime, k = Math.max(0, 1 - h / 0.3);
      main.gain.setTargetAtTime(vol, t, 0.4); low.gain.setTargetAtTime(k, t, 0.3); beat.gain.setTargetAtTime(k, t, 0.3); pad.gain.setTargetAtTime(0.6 + 1.3 * (1 - k), t, 0.5); mid.gain.setTargetAtTime(1.3 - 0.3 * k, t, 0.5);
    },
    run(until) { // programa lo que suena hasta `until`; si la app estuvo parada, no recupera lo perdido
      if (!S) return; const e = 30 / S.bpm; if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
      while (next < until) { play(next, e); next += e; }
    },
  };
}
