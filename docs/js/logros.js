// Logros de la máquina: completar la colección de un sitio y juntar skins. Cada uno paga una sola vez.
// Entre todos devuelven cerca de la mitad de lo que cuesta sacar todas las skins.
import { STAGES, ORDER } from './config.js';
import { WHO } from './looks.js';
import { SKINS } from './skins.js';
const OF = Object.fromEntries(ORDER.map((k) => [k, SKINS.filter((id) => WHO[id].place === k)])), GOLD = SKINS.filter((id) => WHO[id].rar === 3);
const HERE = { earth: 'del patio', station: 'de la estación', moon: 'de la Luna', agujero: 'del agujero negro', pulsar: 'del púlsar', m87: 'del Coloso' };
export const ofPlace = (k) => HERE[k] ?? `de ${STAGES[k].name}`;
export const setPay = (k) => OF[k].length * 65 + ORDER.indexOf(k) * 10; // más lejos, más monedas
const MILES = [
  { id: 'n10', name: 'Consigue 10 skins', ids: SKINS, need: 10, pay: 150 },
  { id: 'gold1', name: 'Consigue una legendaria', ids: GOLD, need: 1, pay: 100 },
  { id: 'n25', name: 'Consigue 25 skins', ids: SKINS, need: 25, pay: 350 },
  { id: 'n50', name: 'Consigue 50 skins', ids: SKINS, need: 50, pay: 700 },
  { id: 'n100', name: 'Consigue 100 skins', ids: SKINS, need: 100, pay: 1200 },
  { id: 'gold', name: 'Consigue todas las legendarias', ids: GOLD, need: GOLD.length, pay: 500 },
  { id: 'all', name: 'Completa la colección entera', ids: SKINS, need: SKINS.length, pay: 1500 },
];
const DEFS = [...MILES, ...ORDER.filter((k) => OF[k].length).map((k) => ({ id: `set:${k}`, place: k, name: `Colección ${ofPlace(k)}`, ids: OF[k], need: OF[k].length, pay: setPay(k) }))];
export function feats(data) {
  const own = new Set(data.owned);
  return DEFS.map(({ ids, ...d }) => { const have = Math.min(d.need, ids.filter((id) => own.has(`who:${id}`)).length), paid = data.feats.includes(d.id); return { ...d, have, paid, ready: !paid && have >= d.need }; });
}
export const owed = (data) => feats(data).filter((f) => f.ready);
export function cash(data, id) { const f = owed(data).find((o) => o.id === id); if (!f) return 0; data.feats.push(id); data.coins += f.pay; return f.pay; }
