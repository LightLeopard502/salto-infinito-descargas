import { STAGES, ORDER } from './config.js';
// Partida guardada en el teléfono. Al empaquetar para Android se puede cambiar
// esta función por el almacenamiento nativo sin tocar el resto.
const KEY = 'trampolin-v1';
const zero = () => ({ tramp: 0, cold: 0, o2: 0 });
const fresh = () => ({ v: 5, coins: 0, levels: Object.fromEntries(ORDER.map((k) => [k, zero()])), best: Object.fromEntries(ORDER.map((k) => [k, 0])), open: ['earth'], stage: 'earth', runs: 0, fx: true, vibrate: true, style: { who: 'base', hat: 'no', mark: 'no', c: [null, null, null] }, owned: [], learned: false, music: true, name: '', rivals: [], daily: null, notify: null, dyes: null, feats: [], sent: [], takers: [], duelPay: null, free: 0, given: [], finds: {}, done: [], tips: [], fails: {}, tests: false, kit: [], left: null, pid: '', backup: true, vault: '', kept: 0, told: false, stats: true, counted: [], order: 'place' });
export function load() {
  const base = fresh();
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    if (!s.v && s.levels) { // partidas de la primera versión: una moneda valía unas 10 de ahora
      Object.assign(s, { v: 2, coins: Math.floor(s.coins / 10), levels: { earth: s.levels }, best: { earth: Math.min(s.best, 384.4e6), moon: Math.max(0, s.best - 384.4e6) }, open: s.moon ? ['earth', 'moon'] : ['earth'] });
      delete s.moon;
    }
    if (s.v === 2) { // antes de la estación, desde el patio se saltaba directo a la Luna
      s.v = 3; const over = s.best.earth - STAGES.earth.metres;
      if (over >= 0) { s.best.station = Math.min(over, STAGES.station.metres); s.best.earth = STAGES.earth.metres; }
      if (over >= 0 || s.open.includes('moon')) s.open = ORDER.filter((k) => k === 'station' || s.open.includes(k));
    }
    if (s.v === 3) { // antes de las lunas, de cada planeta gigante se saltaba directo al siguiente
      s.v = 4;
      for (const [p, ...ms] of [['jupiter', 'europa'], ['saturn', 'titan'], ['uranus', 'titania'], ['neptune', 'triton', 'proxima']]) {
        const over = (s.best[p] || 0) - STAGES[p].metres, past = s.open.includes(STAGES[ms.at(-1)].next);
        if (over >= 0) { s.best[p] = STAGES[p].metres; for (const m of past ? ms : ms.slice(0, 1)) s.best[m] = Math.min(past ? Infinity : over, STAGES[m].metres); }
        if (past) s.open.push(...ms); else if (over >= 0) s.open.push(ms[0]);
      }
      s.open = ORDER.filter((k) => s.open.includes(k));
    }
    if (s.v === 4) { // antes de las galaxias, K-72, T-908 y Z-1010 estaban a otra distancia del siguiente
      s.v = 5; for (const k of ['k72', 't908', 'z1010']) { const nx = STAGES[k].next, done = k === 'z1010' ? (s.best[k] || 0) >= 400 * 9.461e15 : s.open.includes(nx); if (done) { s.best[k] = STAGES[k].metres; s.open.push(nx); } }
      s.open = ORDER.filter((k) => s.open.includes(k));
    }
    // Antes el agujero negro del Sombrero era el último: quien ya lo había pasado tiene abierto el sitio que hay ahora detrás
    if (s.open?.includes('agujero') && !s.open.includes('c310') && s.best?.agujero >= STAGES.agujero.metres) s.open.push('c310');
    if (s.mute) Object.assign(s, { fx: false, music: false }); delete s.mute; // antes un solo botón lo callaba todo
    const levels = {}; for (const k in base.levels) levels[k] = { ...base.levels[k], ...s.levels?.[k] };
    return { ...base, ...s, levels, best: { ...base.best, ...s.best } };
  } catch { return base; }
}
// Copia de la partida en un texto, para pasarla a otro móvil o recuperarla.
const sum = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h.toString(36); };
export function pack(data) { const s = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data)))); return `SALTO.${s}.${sum(s)}`; }
export function unpack(text) {
  const m = String(text).replace(/\s/g, '').match(/SALTO\.([A-Za-z0-9+/=]+)\.([a-z0-9]+)/); if (!m || sum(m[1]) !== m[2]) return null;
  try { const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0)))); return d.v === 5 && Number.isFinite(d.coins) && Array.isArray(d.open) && d.open.includes(d.stage) && ORDER.includes(d.stage) && d.levels && d.best ? { ...d, left: null } : null; } catch { return null; }
}
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sin almacenamiento: se juega igual */ } }
