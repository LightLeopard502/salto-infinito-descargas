// Avisos del móvil (solo en el APK, ver Avisos.java). Cada vez que se juega se vuelven a escribir los próximos:
// mañana, a los 3 días y a los 7, a las siete de la tarde. Si aun así no se entra, no se insiste más.
import { STAGES, UPGRADES, MAX_LEVEL, fmt, fmtInt } from './config.js';
import { prizeNow } from './daily.js';
export const DAYS = [1, 3, 7], HOUR = 19;
const phone = () => window.Movil; // lo pone MainActivity.java
export const canNotify = () => !!phone();
export const allowed = () => !!phone()?.permitidos();
export const ask = () => phone()?.pedir();
export const settings = () => phone()?.ajustes();

export function plan(data, now = new Date()) {
  const id = data.stage, S = STAGES[id], best = data.best[id], prize = `${fmtInt(prizeNow(data.daily))} monedas`;
  const foe = data.rivals.filter((r) => !r.won && data.open.includes(r.place)).sort((a, b) => (b.place === id) - (a.place === id) || a.m - b.m)[0];
  const buy = Object.entries(data.levels[id]).filter(([k, l]) => l < MAX_LEVEL && data.coins >= UPGRADES[id][k].costs[l]).map(([k, l]) => UPGRADES[id][k].names[l + 1])[0];
  const goal = S.goal[0].toUpperCase() + S.goal.slice(1), left = S.metres - best;
  const chase = foe && `${foe.name} te saca ${fmt(Math.max(1, foe.m - data.best[foe.place]))} desde ${STAGES[foe.place].place}. ¿Le superas hoy?`;
  const road = left > 1 ? `Te faltan ${fmt(left)} para ${`llegar a ${S.goal}`.replace(' a el ', ' al ')}.` : `${goal} ya es tuyo. ¿Hasta dónde llegas ahora?`;
  const says = [
    ['Tu premio de hoy te espera', `${prize} y tres misiones nuevas. ${chase || road}`],
    buy ? ['Tienes una mejora a tiro', `Ya te llega para montar: ${buy}. Y hoy tienes un premio de ${prize}.`] : [`${goal} sigue ahí arriba`, `${road} Hoy tienes un premio de ${prize}.`],
    ['Tu trampolín sigue montado', `No has perdido nada: te esperan ${prize} y tus misiones de hoy.`],
  ];
  return DAYS.map((d, i) => ({ at: new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, HOUR).getTime(), title: says[i][0], text: says[i][1] }));
}
export function schedule(data) { try { phone()?.avisos(JSON.stringify(data.notify && data.learned && data.daily ? plan(data) : [])); } catch { /* sin avisos: se juega igual */ } }
