// Avisos del móvil (solo en el APK, ver Avisos.java). Cada vez que se juega se vuelven a escribir los próximos: hoy a las ocho y
// media si quedan misiones, cada tarde a las siete durante una semana, el fin de semana también a mediodía y luego cada vez
// más separados, hasta el mes. Si aun así no se entra, no se insiste más.
import { STAGES, UPGRADES, MAX_LEVEL, fmt, fmtInt } from './config.js';
import { prizeNow, TASKS } from './daily.js';
import { THINGS, missing } from './objetos.js';
import { SKINS } from './skins.js';
export const DAYS = [1, 2, 3, 4, 5, 6, 7, 10, 14, 21, 30], HOUR = 19, NOON = 12, NIGHT = 20.5;
const phone = () => window.Movil; // lo pone MainActivity.java
export const canNotify = () => !!phone();
export const allowed = () => !!phone()?.permitidos();
export const ask = () => phone()?.pedir();
export const settings = () => phone()?.ajustes();

export function plan(data, now = new Date()) {
  const id = data.stage, S = STAGES[id], best = data.best[id], prize = `${fmtInt(prizeNow(data.daily))} monedas`, here = S.place;
  const foe = data.rivals.filter((r) => !r.won && data.open.includes(r.place)).sort((a, b) => (b.place === id) - (a.place === id) || a.m - b.m)[0];
  const buy = Object.entries(data.levels[id]).filter(([k, l]) => l < MAX_LEVEL && data.coins >= UPGRADES[id][k].costs[l]).map(([k, l]) => UPGRADES[id][k].names[l + 1])[0];
  const goal = S.goal[0].toUpperCase() + S.goal.slice(1), left = S.metres - best, lost = missing(data, id).length, fresh = SKINS.length - SKINS.filter((k) => data.owned.includes(k)).length;
  const chase = foe && `${foe.name} te saca ${fmt(Math.max(1, foe.m - data.best[foe.place]))} desde ${STAGES[foe.place].place}. ¿Le superas hoy?`;
  const road = left > 1 ? `Te faltan ${fmt(left)} para ${`llegar a ${S.goal}`.replace(' a el ', ' al ')}.` : `${goal} ya es tuyo. ¿Hasta dónde llegas ahora?`;
  // Primero lo que de verdad le ha quedado a medias; después, lo de siempre
  const says = [
    ['Tu premio de hoy te espera', `${prize} y tres misiones nuevas. ${chase || road}`],
    buy && ['Tienes una mejora a tiro', `Ya te llega para montar: ${buy}. Y hoy tienes un premio de ${prize}.`],
    data.free > 0 && ['Tienes una tirada gratis', 'La máquina te la guarda. ¿Skin nueva o monedas?'],
    lost && ['Te dejaste algo allí arriba', `${lost > 1 ? `Te faltan ${lost} ${THINGS[id].many}` : `Te falta 1 ${THINGS[id].name.toLowerCase()}`} para completar ${here}.`],
    [`${goal} te espera`, `${road} Hoy tienes un premio de ${prize}.`],
    foe && [`${foe.name} sigue por delante`, `Su récord desde ${STAGES[foe.place].place} es ${fmt(foe.m)}. Te esperan la revancha y ${prize}.`],
    fresh > 0 && ['Tu colección tiene huecos', `Te ${fresh > 1 ? `faltan ${fresh} skins` : 'falta 1 skin'}. Con el premio de hoy, ${prize}, estás más cerca de otra.`],
    ['Tres misiones recién puestas', `Hoy son otras, y además te espera un premio de ${prize}.`],
    ['¿Cinco botes y a otra cosa?', `Una partida dura un par de minutos. Hoy te llevas ${prize} solo por entrar.`],
    ['La lona está tensada', `${road} A ver si hoy clavas todos los botes.`],
    ['Tu trampolín sigue montado', `No has perdido nada: te esperan ${prize} y tus misiones de hoy.`],
  ].filter(Boolean);
  const last = says.pop(), list = [], on = (d, h, [title, text]) => list.push({ at: new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, Math.floor(h), h % 1 * 60).getTime(), title, text });
  const todo = data.daily.list.filter((m) => m.have < m.goal), gain = todo.reduce((n, m) => n + m.pay, 0);
  if (todo.length && now.getHours() < 18) on(0, NIGHT, [todo.length > 1 ? `Te quedan ${todo.length} misiones de hoy` : 'Te queda una misión de hoy', `${TASKS[todo[0].k].say(todo[0].goal)} y ${todo.length > 1 ? `lo demás: son ${gain} monedas` : `te llevas ${gain} monedas`}. Mañana ya serán otras.`]);
  let n = 0;
  for (const d of DAYS) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d).getDay();
    if (d > 1 && d < 8 && (day === 0 || day === 6)) on(d, NOON, [day === 6 ? 'Sábado de saltos' : 'Domingo de saltos', chase || `${road} Hoy hay tiempo de sobra para intentarlo.`]);
    on(d, HOUR, d === DAYS.at(-1) ? last : says[n++ % says.length]);
  }
  return list;
}
export function schedule(data) { try { phone()?.avisos(JSON.stringify(data.notify && data.learned && data.daily ? plan(data) : [])); } catch { /* sin avisos: se juega igual */ } }
