// Lo de cada día: el premio y las tres misiones. Sin DOM, para poder probarlo solo.
// El premio avanza cada día que se entra; faltar un día no hace perder nada.
export const PRIZES = [30, 40, 50, 60, 80, 100, 200]; // el séptimo paga una tirada de la máquina
// Hora de verdad: la da el servidor si hay conexión (main.js); sin ella vale la del móvil.
export const time = { off: 0, sure: false };
export const dayOf = (d = new Date(Date.now() + time.off)) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Una misión fácil, una media y una difícil. `run`: cuenta lo mejor de una sola partida, no la suma del día.
export const TASKS = {
  runs: { say: (n) => `Juega ${n} partidas`, goals: [3, 4] },
  coins: { say: (n) => `Coge ${n} monedas`, goals: [80, 120] },
  perfect: { say: (n) => `Clava ${n} botes`, goals: [15, 20] },
  bounce: { say: (n) => `Da ${n} botes`, goals: [30, 40] },
  pack: { say: (n) => `Coge ${n} recargas de aire o calor`, goals: [4, 6] },
  combo: { say: (n) => `Clava ${n} botes seguidos`, goals: [4, 5], run: true },
  coinsRun: { say: (n) => `Coge ${n} monedas en una partida`, goals: [40, 55], run: true },
  perfectRun: { say: (n) => `Clava ${n} botes en una partida`, goals: [7, 9], run: true },
};
const TIERS = [[30, ['runs', 'coins']], [40, ['perfect', 'bounce', 'pack']], [60, ['combo', 'coinsRun', 'perfectRun']]];

function dice(text) { // siempre lo mismo para el mismo día
  let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (n) => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return (h >>> 0) % n; };
}
// Prepara el día de hoy en `data.daily`. Si el reloj del móvil va hacia atrás, se queda como estaba.
export function roll(data, today = dayOf()) {
  const d = data.daily; if (d && time.sure && d.day > today) { d.day = today; if (d.got > today) d.got = today; } // el reloj estuvo adelantado: hoy ya cuenta como cobrado, y mañana sigue
  if (d && d.day >= today) return d;
  if (d) for (const m of d.list) if (ready(m)) data.coins += m.pay; // lo que quedó sin recoger no se pierde
  const r = dice(today);
  return data.daily = { day: today, got: d?.got ?? '', n: d?.n ?? 0, list: TIERS.map(([pay, kinds]) => {
    const ks = kinds.filter((k) => k !== 'pack' || data.open.includes('station')), k = ks[r(ks.length)]; // en el patio las recargas quedan muy arriba
    return { k, goal: TASKS[k].goals[r(2)], pay, have: 0, paid: false };
  }) };
}
export const ready = (m) => !m.paid && m.have >= m.goal;
export const canClaim = (d, today = dayOf()) => d.got < today;
export const prizeNow = (d) => PRIZES[d.n % PRIZES.length];
export function claim(data, today = dayOf()) { const d = data.daily; if (!canClaim(d, today)) return 0; const p = prizeNow(d); d.got = today; d.n++; data.coins += p; return p; }
export function collect(data, i) { const m = data.daily.list[i]; if (!m || !ready(m)) return 0; m.paid = true; data.coins += m.pay; return m.pay; }
export function count(d, k, n = 1) { for (const m of d?.list ?? []) if (m.k === k) m.have = Math.min(m.goal, TASKS[k].run ? Math.max(m.have, n) : m.have + n); }
export const pending = (d) => (canClaim(d) ? 1 : 0) + d.list.filter(ready).length; // cuántas cosas hay por recoger
