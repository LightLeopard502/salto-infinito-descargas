import { Sim, STEP, familyOf } from './sim.js';
import { World, TOP } from './world.js';
import { galaxyArt } from './galaxias.js';
import { THINGS, AT, PRIZE, missing, percent, thingIcon } from './objetos.js';
import { RULES, ZONE, STAGES, ORDER, GALAXIES, typeOf, galaxyDist, UPGRADES, MAX_LEVEL, holdOf, LANDMARKS, TAP, fmt, fmtInt, gravityText, gravityVs, toMetres, toUnits, airUse, coldUse } from './config.js';
import { WHO, HATS, MARKS, DYES } from './looks.js';
import { SKINS, RARITY, PRICE, COIN_ODDS, drawCoins, draw } from './skins.js';
import { SEASONS } from './seasons.js';
import BUILD from './build.js';
import { watch } from './gate.js';
import { load, save, pack, unpack } from './storage.js';
import { unlock, setSound, setWind, setMusic, sleep, sfx, buzz } from './audio.js';
import { TASKS, PRIZES, roll, ready, canClaim, prizeNow, claim, collect, count, pending, dayOf, time } from './daily.js';
import { canNotify, allowed, ask, settings, schedule } from './avisos.js';
import { feats, owed, cash, ofPlace } from './logros.js';
import { encode, decode, cleanName, stamp, secret, whoOf } from './duel.js';
import { INVENTOS, SLOTS, inventOf, mineOf, kitOf } from './inventos.js';
import { keep, fetchKept, tally1, online, askTime, tellAccepted, tellBeaten, askState } from './servidor.js';
// Lo que se comparte lleva siempre la descarga y la web, también desde la versión de prueba
const LINKS = BUILD ?? { apk: 'https://github.com/LightLeopard502/salto-infinito-descargas/raw/main/salto-infinito.apk', site: 'https://salto-infinito-descargas.lightleopard502.workers.dev/' };

const $ = (id) => document.getElementById(id), click = (id, f) => $(id).addEventListener('click', f);
const data = load();
let world, sim, mode = 'home', paused = false, acc = 0, last = 0, clock = 0, mark = 0, warnT = 0, endT = 0, ending = false;

try { world = new World($('view')); } catch (e) { $('nogl').hidden = false; $('home').hidden = $('load').hidden = true; throw e; }
world.kid.style = data.style;
// Cada skin de la máquina recuerda sus colores; los personajes de siempre comparten los del traje.
const dyeKey = (id) => (WHO[id].fit ? id : 'traje'), NONE = [null, null, null];
if (!data.dyes) { data.dyes = { traje: [...data.style.c] }; if (WHO[data.style.who].fit) data.style.c = [...NONE]; }
const dyesOf = (id) => [...(data.dyes[dyeKey(id)] ?? NONE)];
function wearWho(id) { data.style.who = id; data.style.c = dyesOf(id); save(data); }

// Iconos dibujados a cuadros: cada letra es un color.
const ART = {
  coin: ['..gggg..', '.gyyyyg.', 'gyywwyyg', 'gyywyyyg', 'gyywyyyg', 'gyywyyyg', '.gyyyyg.', '..gggg..'],
  tramp: ['...oo...', '..oooo..', '.oooooo.', '...oo...', '........', 'xxxxxxxx', 'x.x..x.x', 'x......x'],
  o2: ['..oooo..', '...xx...', '..xxxx..', '.xxxxxx.', '.xooxxx.', '.xooxxx.', '.xxxxxx.', '..xxxx..'],
  heat: ['...x....', '...xx...', '..xxx.x.', '.xxxxxx.', '.xxooxx.', 'xxooooxx', '.xooyox.', '..xyyx..'],
  cool: ['...x....', 'x..x..x.', '.x.x.x..', '..xxx...', 'xxxoxxx.', '..xxx...', '.x.x.x..', 'x..x..x.'],
  suit: ['xx.xx.xx', 'xxxxxxxx', 'xxxxoxxx', '.xxxxxx.', '..xxox..', '..xxxx..', '..xxox..', '..xxxx..'],
  tool: ['.xx..xx.', '.xx..xx.', '.xxxxxx.', '..xxxx..', '...oo...', '...oo...', '...oo...', '...oo...'],
  gear: ['..x..x..', '.xxxxxx.', 'xxx..xxx', '.x....x.', '.x....x.', 'xxx..xxx', '.xxxxxx.', '..x..x..'],
  pause: ['........', '.xx..xx.', '.xx..xx.', '.xx..xx.', '.xx..xx.', '.xx..xx.', '.xx..xx.', '........'],
  home: ['...xx...', '..xxxx..', '.xxxxxx.', 'xxxxxxxx', '.xxxxxx.', '.xxooxx.', '.xxooxx.', '.xxooxx.'],
  again: ['..xxxx.x', '.x....xx', 'x....xxx', 'x.......', 'x.......', 'x......x', '.x....x.', '..xxxx..'],
  lock: ['..xxxx..', '.xx..xx.', '.xx..xx.', 'xxxxxxxx', 'xxxooxxx', 'xxxooxxx', 'xxxxxxxx', 'xxxxxxxx'],
  map: ['.....xxx', '.....xox', '.....xxx', '...oo...', '..o.....', 'xxx.....', 'xox.....', 'xxx.....'],
  ok: ['........', '.......x', '......xx', 'x....xx.', 'xx..xx..', '.xxxx...', '..xx....', '........'],
  caps: ['..yyyy..', '.yyyyyy.', 'yywyyyyy', 'yyyyyyyy', 'gggggggg', 'xxxxxxxx', '.xxxxxx.', '..xxxx..'],
  book: ['xxxxxxxx', 'xooxxoox', 'xooxxoox', 'xxxxxxxx', 'xxxxxxxx', 'xooxxoox', 'xooxxoox', 'xxxxxxxx'],
  day: ['.x....x.', 'xxxxxxxx', 'xxxxxxxx', 'x......x', 'x.oo.x.x', 'x.oo...x', 'x......x', 'xxxxxxxx'],
  duel: ['x......x', 'xx....xx', '.xx..xx.', '..xxxx..', '...xx...', 'o.xxxx.o', '.oo..oo.', 'oo.oo.oo'],
  note: ['..xxxxxx', '..xxxxxx', '..x....x', '..x....x', '..x....x', 'xxx..xxx', 'xxx..xxx', '........'],
  back: ['...x....', '..xx....', '.xxxxxxx', 'xxxxxxxx', '.xxxxxxx', '..xx....', '...x....', '........'],
};
const INK = { x: 'currentColor', o: 'var(--ic,#e08a24)', g: '#a8761a', y: '#f2b632', w: '#fff0b8' };
const icon = (n) => `<svg class="px" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${ART[n].map((r, y) => [...r].map((c, x) => (c === '.' ? '' : `<path fill="${INK[c]}" d="M${x} ${y}h1v1h-1z"/>`)).join('')).join('')}</svg>`;
for (const e of document.querySelectorAll('[data-i]')) e.insertAdjacentHTML('afterbegin', icon(e.dataset.i));
const lv = () => data.levels[data.stage], up = () => UPGRADES[data.stage]; // mejoras del planeta actual
const show = (id) => { for (const s of ['home', 'shop', 'dress', 'machine', 'album', 'map', 'today', 'duel', 'config', 'lab', 'ready', 'off', 'over', 'arrived', 'pause']) $(s).hidden = s !== id; $('hud').hidden = !(mode === 'play'); };

// ---------- Pantallas ----------
const clearFx = () => { $('frost').style.opacity = $('dark').style.opacity = 0; };
function demo() { // el personaje bota suave en la portada
  sim = new Sim(lv(), data.stage, () => 0.5); sim.fill = () => {}; sim.rule = {}; sim.cap = data.stage === 'earth' ? 4.5 : 3; sim.airTime = sim.coldTime = Infinity; sim.u = 3;
  world.kid.style = data.style; world.setStage(data.stage, lv()); // siempre con lo que se lleva puesto: la máquina y Vestir enseñan otras cosas
}
// Selector de sitio: flechas para el anterior y el siguiente, y el nombre abre la ruta.
function places() {
  const i = data.open.indexOf(data.stage);
  for (const el of document.querySelectorAll('.from')) { el.hidden = data.open.length < 2; el.innerHTML = `<button data-go="-1" aria-label="Sitio anterior" ${i < 1 ? 'disabled' : ''}>◂</button><button class="name" data-stage="${data.stage}">${STAGES[data.stage].name}</button><button data-go="1" aria-label="Sitio siguiente" ${i >= data.open.length - 1 ? 'disabled' : ''}>▸</button>`; }
}
// Hueco que queda para el título entre los botones de arriba y los de en medio
function logoRoom() { const box = (e) => e.getBoundingClientRect(), f = document.querySelector('#home .from'); world.logoRoom = [Math.max(box($('homeConfig')).bottom, f.hidden ? 0 : box(f).bottom) + 14, box($('homeMachine')).top - 12]; }
function goTo(id) { data.stage = id; save(data); if (mode === 'shop') shop(); else home(); }

// ---------- Ruta: todos los sitios en orden, cada uno con su récord ----------
function globe(id) { // planeta en miniatura, pixelado
  const c = document.createElement('canvas'), n = 30; c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), put = (i, j, r, g, b) => { im.data.set([r, g, b, 255], (j * n + i) * 4); };
  if (id === 'station') { x.fillStyle = '#d8dbe2'; x.fillRect(12, 6, 6, 18); x.fillRect(4, 14, 22, 2); x.fillStyle = '#3b66ad'; for (const [a, b] of [[1, 5], [1, 17], [22, 5], [22, 17]]) x.fillRect(a, b, 7, 8); x.fillStyle = '#e08a24'; x.fillRect(12, 10, 6, 2); x.fillStyle = '#24303f'; x.fillRect(14, 17, 2, 3); return c; }
  const t = world.tex[id].image, d = t.getContext('2d').getImageData(0, 0, t.width, t.height).data, ringed = id === 'saturn' || id === 'agujero' || id === 'm87', R = ringed ? 9.5 : ['moon', 'europa', 'titan', 'titania', 'triton'].includes(id) ? 9 : 13; // las lunas, más pequeñas
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = (i + 0.5 - n / 2) / R, b = (j + 0.5 - n / 2) / R, r2 = a * a + b * b, u = a * 0.92 - b * 0.39, v = (a * 0.39 + b * 0.92) / 0.3, rr = Math.hypot(u, v), hole = id !== 'saturn';
    if (ringed && rr > 1.25 && rr < 1.7 && !(v < 0 && r2 < 1)) { hole ? put(i, j, 255, rr > 1.45 ? 120 : 210, rr > 1.45 ? 40 : 130) : put(i, j, 232, 208, 150); continue; }
    if (r2 > 1) continue; const z = Math.sqrt(1 - r2), k = ((Math.floor((0.5 + Math.asin(b) / Math.PI) * t.height) % t.height) * t.width + (Math.floor((0.3 + Math.atan2(a, z) / 6.283) * t.width) % t.width)) * 4, l = 0.45 + 0.65 * Math.max(0, Math.round((-a * 0.45 - b * 0.55 + z * 0.7) * 4) / 4);
    put(i, j, Math.min(255, d[k] * l), Math.min(255, d[k + 1] * l), Math.min(255, d[k + 2] * l));
  }
  x.putImageData(im, 0, 0); return c;
}
const globes = {}, spirals = {};
let openGal = null; // galaxia desplegada
function map() { openGal = STAGES[data.stage].gal; mode = 'map'; paused = false; show('map'); drawMap(); }
function stop(id) {
  const S = STAGES[id], open = data.open.includes(id), best = data.best[id], prev = ORDER[ORDER.indexOf(id) - 1], li = document.createElement('li'), b = document.createElement('button');
  li.className = open ? (S.next && data.open.includes(S.next) ? '' : 'far') : 'off'; b.dataset.stage = id; b.disabled = !open; if (id === data.stage) b.setAttribute('aria-current', 'true');
  b.innerHTML = `<span><b>${S.name}</b><small class="${best ? 'rec' : ''}">${!open ? `Llega saltando desde ${STAGES[prev].place}` : best ? `Récord ${fmt(best)}` : 'Sin récord todavía'}</small><small class="grav">${typeOf(S)} · ${gravityText(S)}${id === data.stage ? `<br>${gravityVs(S)}` : ''}</small></span>${!open ? icon('lock') : best >= S.metres ? icon('ok') : ''}`;
  if (open) b.querySelector('span').append(piecesOf(id)); b.prepend(globes[id] ??= globe(id)); li.append(b); return li;
}
function drawMap() { // galaxias de lejos a cerca; la desplegada enseña sus sitios, que se leen de abajo arriba
  const L = $('stops'); L.replaceChildren();
  for (const G of [...GALAXIES].reverse()) {
    const n = G.stops.filter((id) => data.open.includes(id)).length, on = G.id === openGal, box = document.createElement('div'), h = document.createElement('button'); box.className = `gal${on ? ' on' : ''}${n ? '' : ' shut'}`; h.className = 'galaxy'; h.dataset.gal = G.id; h.setAttribute('aria-expanded', on);
    h.innerHTML = `<span><b>${G.name}</b><small>${galaxyDist(G)}</small><small class="n">${n ? `${n} de ${G.stops.length} sitios` : 'Aún no has llegado'}</small></span><i aria-hidden="true">${on ? '▾' : '▸'}</i>`; h.prepend(spirals[G.id] ??= galaxyArt(G.id, 48)); box.append(h);
    if (on) for (const [name, ids] of [...G.groups].reverse()) { if (name) box.insertAdjacentHTML('beforeend', `<h3>${name}</h3>`); const ol = document.createElement('ol'); for (const id of [...ids].reverse()) ol.append(stop(id)); box.append(ol); }
    L.append(box);
  }
  (L.querySelector('[aria-current]') ?? L.querySelector('.gal.on'))?.scrollIntoView({ block: L.querySelector('[aria-current]') ? 'center' : 'start' });
  $('nextSeason').textContent = `Prueba: ver ${SEASONS[(SEASONS.indexOf(world.season) + 1) % 4]}`; $('openAll').hidden = data.open.length === ORDER.length; $('lockAll').hidden = data.open.length === 1;
}
function home() {
  if (performance.now() - asked > 60000) sync();
  mode = 'home'; ending = false; clearFx(); demo(); world.camY = 2.6; world.home = 1; show('home'); setWind(0);
  $('best').textContent = data.best[data.stage] ? `Récord ${fmt(data.best[data.stage])}` : `${STAGES[data.stage].goalName.replace(' negro', '')} a ${fmt(STAGES[data.stage].metres)}`;
  places(); logoRoom(); $('homeMachine').classList.toggle('hot', canPull() || owed(data).length > 0);
  safeNote(); roll(data); schedule(data); const due = pending(data.daily); $('homeToday').classList.toggle('hot', due > 0); $('homeToday').dataset.n = due; $('homeToday').setAttribute('aria-label', due ? `Hoy: ${due} por recoger` : 'Hoy'); $('homeCoins').textContent = fmtInt(data.coins);
}
function start() {
  unlock(); if (!data.learned) return learn();
  begin(data.stage);
}
// En una estrella la barra del traje es de frescor: copo en vez de llama, y al agotarse la pantalla arde
function hotUi(on) { document.body.classList.toggle('hot', !!on); const e = $('heat'); e.setAttribute('aria-label', on ? 'Frescor' : 'Calor'); e.querySelector('svg').outerHTML = icon(on ? 'cool' : 'heat'); }
// Destino, arriba del todo de la barra derecha: dibujo, nombre y a qué distancia queda
const goals = {};
function goalUi(S) { const id = S.next ?? 'x2200', G = $('goal'); $('goalName').textContent = S.goalName; $('goalM').textContent = fmt(S.metres); G.querySelector('canvas')?.remove(); G.append(goals[id] ??= globe(id)); }
const topped = (id) => Object.values(data.levels[id]).every((l) => l === MAX_LEVEL); // con todo comprado, desde el primer fallo el juego ayuda un poco
function begin(stage) {
  mode = 'play'; paused = false; ending = false; acc = 0; mark = 0; endLesson();
  sim = new Sim(data.levels[stage], stage, Math.random, topped(stage) ? Math.max(0, Math.min(6, data.fails[stage] ?? 0)) : 0, kitOf(data)); payLeft(); taught = false; quietT = sayT = looks = 0; if (!data.runs) sim.hold = sim.hold0 = Infinity; sim.things = (data.runs < 2 ? [] : missing(data, stage)).map((n) => ({ n, u: AT[n] * sim.stage.goalU })); sim.resetSky(); hotUi(sim.stage.hot); goalUi(sim.stage); world.kid.style = data.style; world.setStage(stage, data.levels[stage]); world.arrive = 0;
  $('drop').hidden = true; $('banner').className = ''; bestU = null; perfects = seen = 0; fulls = []; pickFoe(stage); show(null); resume = 0; $('count').hidden = true; later = [];
  if (!data.runs) taught = false; const R = RULES[stage]; if (R) tip(`rule:${stage}`, `${R.name}. ${R.say}`);
}
// Avisos de una sola vez, para explicar algo justo cuando pasa. Si hay otro a la vista, espera.
// Solo un concepto nuevo por partida: lo que no quepa se explica en la siguiente.
let later = [], taught = false, quietT = 0;
function tip(id, text) { if (lesson || taught || later.length || data.tips.includes(id) || later.some((l) => l[0] === id)) return; later.push([id, text]); }

// ---------- Tutorial: se aprende jugando. El tiempo se frena hasta que haces cada cosa. ----------
let lesson = null; // { step, slow, t, ... }
function learn() { begin('earth'); sim.lesson = true; sim.things = []; sim.resetSky(); sim.airTime = sim.coldTime = 1e9; sim.fill = () => {}; lesson = { step: '', t: 0, taps: 0, moved: 0, slow: 1 }; document.body.classList.add('teach'); $('skip').hidden = false; teach('tap', 'Toca justo cuando el marco se cierre', 'tap'); }
function teach(step, text, hand) {
  lesson.step = step; lesson.t = 0; lesson.o = null; $('lesson').hidden = !text; $('lessonText').textContent = text; $('hand').hidden = !hand; $('hand').className = hand || '';
  $('tanks').classList.toggle('point', step === 'bars'); $('drop').classList.toggle('point', step === 'drop');
}
function endLesson() { if (!lesson) return; lesson = null; document.body.classList.remove('teach'); $('lesson').hidden = $('skip').hidden = true; $('tanks').classList.remove('point'); $('drop').classList.remove('point'); }
function lessonTick(dt) { // devuelve a qué velocidad va el tiempo
  const L = lesson, s = sim; L.t += dt; const up = s.phase === 'up' && s.u > 5, put = (t, x, r) => { L.o = { t, x, y: s.u + 13, r, bad: t === 'bird', vx: 0, vy: 0, seed: 0.3 }; s.objs.push(L.o); };
  if (L.step === 'tap') { if (s.tapErr !== null || s.phase !== 'down') return 1; const e = s.eta(); return e < 0.07 ? 0 : e < 0.5 ? 0.45 : 1; }
  if (!up) return 1;
  if (L.step === 'soar') teach('slide', 'Desliza el dedo para moverte', 'slide');
  if (L.step === 'slide') { if (L.moved > 4) teach('good', 'Coge todo lo que brilla: monedas, aire y calor'); return 0.3; }
  if (L.step === 'good') { if (!L.o) put('air', s.x > 0 ? -2.4 : 2.4, 1.3); if (L.o.gone) teach('bad', 'Lo que no brilla, esquívalo: te frena'); else if (L.o.y < s.u - 2) L.o = null; return 0.5; }
  if (L.step === 'bad') { if (!L.o) put('bird', s.x, 0.6); if (Math.abs(L.o.x - s.x) > 1.6 && L.o.y < s.u + 9) L.ok = true; if (L.o.y < s.u - 0.5) { if (Math.abs(L.o.x - s.x) > 1.2) teach('bars', 'Azul es aire y naranja es calor. Si se acaban, pierdes. Cada bote los recarga'); else { L.o = null; $('lessonText').textContent = '¡Casi! Apártate del pájaro'; } } return 0.5; }
  if (L.step === 'bars') { if (L.t > 4) teach('drop', 'Mantén Bajar para acabar con todas las monedas. Si te caes, pierdes parte'); return 0.15; }
  if (L.step === 'drop') return s.brake ? 1 : 0.12;
  return 1;
}
// Visita guiada al acabar el tutorial: la primera mejora en el Taller y para qué sirve cada botón. Se toca para seguir.
const TOUR = [
  ['shop', () => $('shopCoins').parentNode, 'Las monedas que coges saltando se gastan aquí, en el Taller'],
  ['shop', () => $('cats'), 'El trampolín te sube más alto, el traje aguanta el frío y la presión, y el oxígeno te deja respirar'],
  ['shop', () => $('buy'), () => ($('buy').disabled || data.runs ? 'Con este botón montas la mejora cuando te llegan las monedas' : 'Ya tienes para la primera. ¡Móntala!'), () => { if ($('buy').disabled || data.runs) return 0; $('buy').click(); return 900; }],
  ['home', () => $('homeShop'), 'Al Taller se vuelve desde aquí. Mejora las tres cosas: hacen falta todas para llegar'],
  ['home', () => $('homeMachine'), 'En la máquina salen skins y monedas'],
  ['home', () => $('homeDress'), 'En Vestir te pones las skins y cambias los colores'],
  ['home', () => $('homeToday'), 'En Hoy tienes un premio diario, misiones y retos con amigos'],
  ['home', () => $('homeMap'), 'En Ruta ves todos los sitios y tus récords'],
];
let step = -1, hop = 0;
function tour() { step = -1; nextStep(); }
function nextStep() {
  clearTimeout(hop); hop = 0; const S = TOUR[++step]; if (!S) { endTour(); return begin(data.stage); }
  if (mode !== S[0]) (S[0] === 'shop' ? shop(home) : home()); $('coach').hidden = false; drawStep();
}
function drawStep() {
  const S = TOUR[step]; if (!S || $('coach').hidden) return; const q = S[1]().getBoundingClientRect(), p = 7, low = q.top + q.height / 2 > innerHeight / 2, s = $('spot').style;
  s.left = `${q.left - p}px`; s.top = `${q.top - p}px`; s.width = `${q.width + 2 * p}px`; s.height = `${q.height + 2 * p}px`;
  $('coachText').textContent = typeof S[2] === 'function' ? S[2]() : S[2]; $('coachN').textContent = `${step + 1} de ${TOUR.length} · Toca para seguir`;
  const b = $('coachBox').style; b.top = low ? 'auto' : `${q.bottom + 26}px`; b.bottom = low ? `${innerHeight - q.top + 26}px` : 'auto';
}
function endTour() { clearTimeout(hop); hop = 0; step = -1; $('coach').hidden = true; }
$('coach').addEventListener('click', (e) => { if (hop) return; if (e.target.id === 'coachSkip') { endTour(); return begin(data.stage); } const wait = TOUR[step][3]?.() ?? 0; if (wait) { $('coach').classList.add('wait'); hop = setTimeout(() => { $('coach').classList.remove('wait'); nextStep(); }, wait); } else nextStep(); });
function lessonEvent(e) {
  const L = lesson;
  if (e.type === 'launch') { // altura de sobra para practicar
    if (L.step === 'tap' && ++L.taps >= 2) teach('soar', '');
    if (L.step !== 'tap') { sim.power = sim.apex = 100; sim.vy = 20; }
  }
  if (e.type === 'touch' && L.step === 'fall') { mode = 'ready'; endLesson(); $('readyGift').hidden = data.learned; if (!data.learned) data.coins += 20; data.learned = true; save(data); once('tutorial'); demo(); sfx.win(); show('ready'); }
}
function canBuy() { return Object.entries(up()).some(([k, u]) => lv()[k] < MAX_LEVEL && data.coins >= u.costs[lv()[k]]); }

// ---------- Taller ----------
const effect = {
  tramp: ['Altura', (l) => (up().tramp.values[l] >= STAGES[data.stage].goalU ? STAGES[data.stage].goalName : fmt(toMetres(STAGES[data.stage], up().tramp.values[l])))],
  cold: ['Aguanta', (l) => (holdOf(data.stage, l) >= 1 ? STAGES[data.stage].goalName : fmt(toMetres(STAGES[data.stage], holdOf(data.stage, l) * STAGES[data.stage].goalU)))],
  o2: ['Aire', (l) => `${up().o2.values[l]} s`],
};
let shopBack = home, cat = 'tramp', pick = 0;
function shop(back) {
  if (back) shopBack = back;
  mode = 'shop'; paused = false; clearFx(); demo(); places();
  cat = Object.keys(up()).filter((k) => lv()[k] < MAX_LEVEL).sort((a, b) => up()[a].costs[lv()[a]] - up()[b].costs[lv()[b]])[0] || 'tramp';
  pick = Math.min(MAX_LEVEL, lv()[cat] + 1); show('shop'); drawShop();
}
function drawShop() {
  const u = up()[cat], have = lv()[cat], [what, val] = effect[cat];
  $('shopCoins').textContent = fmtInt(data.coins);
  for (const b of $('cats').children) { const k = b.dataset.cat, l = lv()[k]; b.setAttribute('aria-pressed', k === cat); b.classList.toggle('can', l < MAX_LEVEL && data.coins >= up()[k].costs[l]); }
  $('itemName').textContent = u.names[pick];
  $('itemWhat').textContent = what; $('itemVal').innerHTML = pick > have ? `${val(have)} <i>▸</i> <b>${val(pick)}</b>` : `<b>${val(pick)}</b>`;
  $('levels').innerHTML = u.names.map((n, l) => `<button data-l="${l}" class="${l < have ? 'own' : l === have ? 'own now' : l === have + 1 ? 'next' : 'far'}" aria-pressed="${l === pick}" aria-label="${n}">${l <= have ? icon('ok') : l === have + 1 ? l : icon('lock')}</button>`).join('');
  const buy = $('buy'), cost = u.costs[pick - 1], next = pick === have + 1;
  buy.disabled = !(next && data.coins >= cost); buy.classList.toggle('done', pick <= have);
  buy.innerHTML = pick === have ? 'Puesto' : pick < have ? 'Ya lo tienes' : next ? (data.coins >= cost ? `Montar ${icon('coin')}${fmtInt(cost)}` : `Faltan ${icon('coin')}${fmtInt(cost - data.coins)}`) : 'Bloqueado';
  $('toLab').hidden = !mineOf(data).length; $('toLab').textContent = `Inventos: llevas ${kitOf(data).length} de ${SLOTS}`; world.preview(cat, pick, lv());
}
$('cats').addEventListener('click', (e) => { const k = e.target.closest('[data-cat]')?.dataset.cat; if (k) { cat = k; pick = Math.min(MAX_LEVEL, lv()[k] + 1); drawShop(); } });
$('levels').addEventListener('click', (e) => { const l = e.target.closest('[data-l]')?.dataset.l; if (l !== undefined) { pick = +l; drawShop(); } });
$('buy').addEventListener('click', () => {
  const cost = up()[cat]?.costs[pick - 1]; if (pick !== lv()[cat] + 1 || !(data.coins >= cost)) return;
  data.coins -= cost; lv()[cat] = pick; save(data); once('compra1'); backup(); unlock(); sfx.buy(); buzz([20, 40, 60]);
  $('stamp').className = ''; void $('stamp').offsetWidth; $('stamp').className = 'go'; drawShop();
});

// ---------- Vestuario: personaje, colores, dibujo y adorno ----------
const RACK = { who: WHO, mark: MARKS, hat: HATS };
let rack = 'who', part = 0, trying = null; // `trying`: lo que se ve puesto, aunque no esté comprado
const faces = {};
// Orden de las skins, el mismo en Vestir y en la colección. `owned` se llena según van tocando: su orden es el de llegada.
const got = (id) => data.owned.indexOf(`who:${id}`);
const SORTS = { place: () => 0, rar: (a, b) => (WHO[b].rar ?? -1) - (WHO[a].rar ?? -1), first: (a, b) => got(a) - got(b), last: (a, b) => got(b) - got(a) };
const rarOf = (id) => RARITY[WHO[id].rar] ?? { name: 'Básica', color: '#b9c2d3' };
const markOrder = (el, k) => { for (const b of el.children) b.setAttribute('aria-pressed', b.dataset.order === k); };
const onOrder = (el, go) => el.addEventListener('click', (e) => { const k = e.target.closest('[data-order]')?.dataset.order; if (!k) return; data.order = k; save(data); unlock(); go(k); });
const owns = (k, id) => (!RACK[k][id].cost && !RACK[k][id].place) || data.owned.includes(`${k}:${id}`);
const markArt = (id) => `<svg class="mk" viewBox="0 0 7 7" shape-rendering="crispEdges" aria-hidden="true">${MARKS[id].art.map((r, y) => [...r].map((c, x) => (c === '.' ? '' : `<path fill="${{ x: '#f6f2e6', o: '#f2b632', r: '#e0483a', k: '#1c1a20' }[c]}" d="M${x} ${y}h1v1h-1z"/>`)).join('')).join('')}</svg>`;
function dress() {
  if (mode !== 'dress') { trying = { ...data.style, c: [...data.style.c] }; rack = 'who'; demo(); }
  mode = 'dress'; paused = false; clearFx(); show('dress'); drawDress();
}
function drawDress() {
  const T = $('tiles'), S = data.style; $('dressCoins').textContent = fmtInt(data.coins);
  for (const b of $('racks').children) b.setAttribute('aria-pressed', b.dataset.rack === rack);
  $('dressOrder').hidden = rack !== 'who'; markOrder($('dressOrder'), data.order); $('lookRar').hidden = rack !== 'who'; $('parts').hidden = rack !== 'dye'; for (const b of $('parts').children) { b.setAttribute('aria-pressed', +b.dataset.part === part); b.style.setProperty('--dye', trying.c[b.dataset.part] || '#56627a'); }
  T.className = rack === 'dye' ? 'dyes' : rack === 'who' ? 'who' : ''; const y = T.scrollTop; T.replaceChildren(); const w = $('wear');
  if (rack === 'dye') {
    DYES.forEach((c, i) => { const b = document.createElement('button'); b.dataset.id = i; b.setAttribute('aria-pressed', trying.c[part] === c); b.setAttribute('aria-label', c ? `Color ${i}` : 'Color original'); if (c) b.style.setProperty('--dye', c); else { b.className = 'own'; b.textContent = 'Original'; } T.append(b); });
    $('lookName').textContent = WHO[S.who].fit ? `Colores de ${WHO[S.who].name}` : 'Colores del traje'; w.disabled = true; w.className = 'slab done'; w.textContent = 'Puesto';
  } else {
    if (rack === 'who') { const b = document.createElement('button'); b.dataset.id = 'machine'; b.className = 'slot'; b.innerHTML = `${icon('caps')}Máquina`; T.append(b); }
    for (const [id, o] of Object.entries(RACK[rack]).sort((a, b) => !!b[1].place - !!a[1].place || (rack === 'who' && a[1].place ? SORTS[data.order](a[0], b[0]) : 0))) {
      if (o.place && !owns(rack, id)) continue; // las de la máquina aparecen aquí cuando ya son tuyas
      const b = document.createElement('button'), own = owns(rack, id); b.dataset.id = id; b.className = `${own ? '' : 'off'} ${S[rack] === id ? 'on' : ''}`; b.setAttribute('aria-pressed', trying[rack] === id); b.setAttribute('aria-label', o.name);
      if (rack === 'mark') b.innerHTML = markArt(id); else b.append(faces[`${rack}:${id}:${rack === 'hat' ? S.who : ''}`] ??= world.portrait({ who: rack === 'who' ? id : S.who, hat: rack === 'hat' ? id : 'no', mark: 'no', c: [null, null, null] }));
      if (rack === 'who') { const q = rarOf(id); b.style.setProperty('--rar', q.color); b.setAttribute('aria-label', `${o.name}, ${q.name.toLowerCase()}`); b.insertAdjacentHTML('beforeend', `<small>${q.name}</small>`); }
      if (!own) b.insertAdjacentHTML('beforeend', `<span class="price">${icon('coin')}${o.cost}</span>`); T.append(b);
    }
    const id = trying[rack], o = RACK[rack][id], own = owns(rack, id), on = S[rack] === id; $('lookName').textContent = o.name; if (rack === 'who') { $('lookRar').textContent = rarOf(id).name; $('lookRar').style.setProperty('--rar', rarOf(id).color); }
    w.disabled = on || (!own && data.coins < o.cost); w.className = `slab ${on ? 'done' : ''}`;
    w.innerHTML = on ? 'Puesto' : own ? 'Ponérselo' : data.coins >= o.cost ? `Comprar ${icon('coin')}${fmtInt(o.cost)}` : `Faltan ${icon('coin')}${fmtInt(o.cost - data.coins)}`;
  }
  T.scrollTop = y; world.dress(trying, lv(), rack === 'who' || rack === 'hat');
}
$('racks').addEventListener('click', (e) => { const k = e.target.closest('[data-rack]')?.dataset.rack; if (k) { rack = k; trying = { ...data.style, c: [...data.style.c] }; $('tiles').scrollTop = 0; drawDress(); } });
onOrder($('dressOrder'), () => { drawDress(); $('tiles').scrollTop = 0; });
$('parts').addEventListener('click', (e) => { const k = e.target.closest('[data-part]')?.dataset.part; if (k) { part = +k; drawDress(); } });
$('tiles').addEventListener('click', (e) => {
  const id = e.target.closest('[data-id]')?.dataset.id; if (id === undefined) return; unlock(); if (id === 'machine') return machine(() => { mode = 'machine'; dress(); });
  if (rack === 'dye') { trying.c[part] = DYES[id]; data.style.c = [...trying.c]; data.dyes[dyeKey(data.style.who)] = [...trying.c]; save(data); } else { trying[rack] = id; if (rack === 'who') trying.c = dyesOf(id); }
  drawDress();
});
$('wear').addEventListener('click', () => {
  const id = trying[rack], o = RACK[rack]?.[id]; if (!o || data.style[rack] === id) return;
  if (!owns(rack, id)) { if (data.coins < o.cost) return; data.coins -= o.cost; data.owned.push(`${rack}:${id}`); sfx.buy(); buzz([20, 40, 60]); }
  if (rack === 'who') wearWho(id); else data.style[rack] = id; save(data); drawDress();
});

$('stops').addEventListener('click', (e) => { const g = e.target.closest('[data-gal]')?.dataset.gal; if (g) { openGal = openGal === g ? null : g; drawMap(); } });

// ---------- La Botadora: máquina de skins ----------
// Solo salen skins de sitios abiertos y nunca se repite una que ya tengas.
const pool = () => SKINS.filter((id) => data.open.includes(WHO[id].place) && !data.owned.includes(`who:${id}`));
const mine = () => SKINS.filter((id) => data.owned.includes(`who:${id}`)).length;
// Llegar a un sitio por primera vez regala una tirada (`free`); `given` recuerda cuáles la han dado ya.
const canPull = () => pool().length > 0 && (data.free > 0 || data.coins >= PRICE), freeText = () => (data.free > 1 ? `Gratis ×${data.free}` : 'Tirada gratis');
let luck = Math.random; // las pruebas lo cambian
let won = null, machineBack = home;
function machine(back) {
  if (back) machineBack = back; if (mode !== 'machine' || won) demo();
  mode = 'machine'; paused = false; clearFx(); won = null; world.noPile(); world.machine?.clear(); show('machine'); drawMachine();
}
function drawMachine() {
  const n = pool().length, all = mine() === SKINS.length, busy = !!world.machine?.busy, next = ORDER.find((k) => !data.open.includes(k));
  $('machineCoins').textContent = fmtInt(data.coins - (busy && won?.n || 0)); $('pullBox').hidden = busy || !!won; $('prize').hidden = busy || !won; $('skipPull').hidden = !busy; $('machineBack').hidden = busy;
  $('left').textContent = all ? '¡Colección completa! Ya no queda ninguna.' : n ? `${n === 1 ? 'Queda 1 skin' : `Quedan ${n} skins`} por sacar en tus sitios` : `Las tienes todas hasta aquí. Llega a ${STAGES[next].place} para que salgan más.`;
  $('pull').disabled = !canPull(); $('pull').innerHTML = !n ? 'Vacía' : data.free ? freeText() : data.coins >= PRICE ? `Tirar ${icon('coin')}${PRICE}` : `Faltan ${icon('coin')}${fmtInt(PRICE - data.coins)}`;
  $('toAlbum').innerHTML = `${icon('book')}${mine()}/${SKINS.length}`; const due = owed(data), sum = due.reduce((n, f) => n + f.pay, 0); $('toAlbum').classList.toggle('hot', due.length > 0);
  $('prizeWear').hidden = !!won?.n; $('prize').classList.toggle('cash', !!won?.n);
  if (won?.n) { // monedas
    $('prizeRar').textContent = won.n >= 600 ? '¡Premio gordo!' : 'Monedas'; $('prizeRar').style.setProperty('--rar', RARITY[won.rar].color); $('prizeName').innerHTML = `${icon('coin')}+${fmtInt(won.n)}`; $('prizeFrom').textContent = 'Esta vez, monedas. Las skins te siguen esperando.';
    $('prizeDone').hidden = true; $('prizeMore').innerHTML = canPull() ? data.free ? 'Otra gratis' : `Otra ${icon('coin')}${PRICE}` : 'Seguir';
  } else if (won) {
    const S = WHO[won], r = RARITY[S.rar], on = data.style.who === won; $('prizeRar').textContent = r.name; $('prizeRar').style.setProperty('--rar', r.color); $('prizeName').textContent = S.name; const set = feats(data).find((f) => f.place === S.place), of = ofPlace(S.place); $('prizeFrom').textContent = `${of[0].toUpperCase()}${of.slice(1)}: ${set.have} de ${set.need}`;
    $('prizeDone').hidden = !due.length; $('prizeDone').innerHTML = `${due.length > 1 ? 'Logros conseguidos' : due[0]?.place ? '¡Colección completa!' : 'Logro conseguido'} ${icon('coin')}+${fmtInt(sum)}`;
    $('prizeWear').disabled = on; $('prizeWear').textContent = on ? 'Puesta' : 'Ponérsela'; $('prizeMore').innerHTML = canPull() ? data.free ? 'Otra gratis' : `Otra ${icon('coin')}${PRICE}` : 'Seguir';
  }
}
function pull() {
  const ids = pool(); if (mode !== 'machine' || world.machine.busy || !canPull()) return; unlock();
  const cash = drawCoins(luck), id = cash ? null : draw(ids), S = cash ?? WHO[id]; if (data.free > 0) data.free--; else data.coins -= PRICE; if (cash) data.coins += cash.n; else data.owned.push(`who:${id}`); save(data); // se guarda antes de la animación: cerrar la app no pierde el premio
  won = cash ?? id; world.noPile(); world.machine.play(RARITY[S.rar].color, S.rar, (e) => {
    if (e === 'pull') { sfx.hit(); buzz(30); } if (e === 'drop') sfx.coin(); if (e.startsWith('hop')) { sfx.launch(e === 'hop2' ? 'perfect' : 'good'); buzz(20); }
    if (e === 'open') { if (cash) world.coinPrize(S.rar); else world.prize(id); if (S.rar > 1) { sfx.win(); buzz([40, 60, 120]); } else { sfx.buy(); buzz(50); } } if (e === 'end') drawMachine();
  }); drawMachine();
}
const wearSkin = wearWho;
click('homeMachine', () => machine(home)); click('arrFree', () => machine(home)); click('machineBack', () => machineBack()); click('pull', pull); click('skipPull', () => world.machine.skip());
click('prizeWear', () => { wearSkin(won); sfx.pack(); drawMachine(); }); click('prizeMore', () => { if (canPull()) { world.machine.clear(); won = null; pull(); } else machine(); });
click('toAlbum', () => album()); click('prizeDone', () => album()); click('albumBack', () => machine());

let pageT = 0;
function album(by = feats(data).some((f) => f.ready) ? 'place' : data.order) { // las que faltan, en silueta. Con un logro por recoger se abre por sitios, que es donde se cobra
  mode = 'album'; paused = false; show('album'); $('albumN').textContent = `${mine()}/${SKINS.length}`; const P = $('pages'), jobs = []; P.replaceChildren(); clearTimeout(pageT); markOrder($('albumOrder'), by);
  P.insertAdjacentHTML('beforeend', `<p id="odds">${RARITY.map((r) => `<b style="color:${r.color}">${r.name}</b> ${r.w} %`).join(' · ')}. Nunca te toca una repetida. El ${COIN_ODDS} % de las veces salen monedas, de 60 a 1.500.</p>`);
  const F = feats(data); $('albumCoins').textContent = fmtInt(data.coins);
  const put = (id, box, n) => {
    const has = got(id) >= 0, q = rarOf(id), b = document.createElement('button'); b.dataset.skin = id; b.disabled = !has; b.style.setProperty('--rar', q.color); b.setAttribute('aria-pressed', data.style.who === id);
    b.innerHTML = `${n ? `<i>${n}</i>` : ''}<canvas width="60" height="60"></canvas><span>${has ? WHO[id].name : '???'}</span><small>${q.name}</small>`; jobs.push([b, id]); box.append(b);
  };
  const group = (title, count) => { const d = document.createElement('div'); d.innerHTML = `<h3><span>${title}</span>${count}</h3><div class="set"></div>`; P.append(d); return d.lastChild; };
  if (by === 'rar') for (const q of [...RARITY].reverse()) { const all = SKINS.filter((id) => rarOf(id) === q), have = all.filter((id) => got(id) >= 0), box = group(`<b style="color:${q.color}">${q.name}</b>`, `<em>${have.length}/${all.length}</em>`); for (const id of [...have, ...all.filter((id) => got(id) < 0)]) put(id, box); } // dentro de cada rareza, primero las tuyas
  else if (by !== 'place') { const have = SKINS.filter((id) => got(id) >= 0).sort(SORTS[by]); if (have.length) { const box = group(by === 'first' ? 'De la primera a la última' : 'De la última a la primera', ''); have.forEach((id, i) => put(id, box, by === 'first' ? i + 1 : have.length - i)); } else P.insertAdjacentHTML('beforeend', '<h3>Aún no te ha tocado ninguna</h3>'); }
  else {
  P.insertAdjacentHTML('beforeend', `<h3>Logros</h3><ul id="feats">${F.filter((f) => !f.place).sort((a, b) => b.ready - a.ready || a.paid - b.paid).map((f) => `<li class="${f.paid ? 'paid' : ''}"><span>${f.name}<i><u style="width:${f.have / f.need * 100}%"></u></i></span>${payOf(f)}</li>`).join('')}</ul>`);
  for (const k of [...ORDER].sort((a, b) => F.find((f) => f.place === b)?.ready - F.find((f) => f.place === a)?.ready)) { // lo que se puede recoger, primero
    const open = data.open.includes(k), d = document.createElement('div'), f = F.find((x) => x.place === k); if (!f) continue; d.className = open ? '' : 'no'; d.innerHTML = `<h3><span>${STAGES[k].name}</span>${open ? payOf(f) : icon('lock')}</h3><div class="set"></div>`;
    for (const id of SKINS.filter((s) => WHO[s].place === k)) put(id, d.lastChild);
    P.append(d);
  }
  }
  const some = () => { for (const [b, id] of jobs.splice(0, 4)) b.querySelector('canvas').replaceWith(faceOf(id)); if (jobs.length && mode === 'album') pageT = setTimeout(some, 16); }; some(); // poco a poco, para no parar el móvil
}
const payOf = (f) => (f.paid ? icon('ok') : f.ready ? `<button class="slab" data-feat="${f.id}">${icon('coin')}${fmtInt(f.pay)}</button>` : `<em>${f.have}/${f.need} ${icon('coin')}${fmtInt(f.pay)}</em>`);
const faceOf = (id) => faces[`who:${id}:`] ??= world.portrait({ who: id, hat: 'no', mark: 'no', c: [null, null, null] });
$('pages').addEventListener('click', (e) => { const f = e.target.closest('[data-feat]')?.dataset.feat; if (f) { if (!cash(data, f)) return; save(data); unlock(); sfx.win(); buzz([20, 40, 60]); const y = $('pages').scrollTop; album('place'); $('pages').scrollTop = y; return; } const id = e.target.closest('[data-skin]')?.dataset.skin; if (!id) return; wearSkin(id); unlock(); sfx.pack(); for (const b of $('pages').querySelectorAll('[data-skin]')) b.setAttribute('aria-pressed', b.dataset.skin === id); });

onOrder($('albumOrder'), (k) => { album(k); $('pages').scrollTop = 0; });
const undress = () => { world.kid.style = data.style; home(); };

// Piezas de cada sitio: se guardan al cogerlas. Al llegar al 100 % se paga una vez.
function found(n) {
  const id = sim.stage.id, T = THINGS[id], has = (data.finds[id] ??= []); if (!has.includes(n)) has.push(n);
  sfx.win(); buzz([30, 40, 80]); say(`${T.name}: ${has.length} de ${AT.length}`, 'gold', 2); if (fullStage(id)) say(`¡${STAGES[id].name} al 100 %!`, 'gold', 2.6); save(data);
}
function fullStage(id) { if (data.done.includes(id) || percent(data, id) < 100) return 0; data.done.push(id); data.coins += PRIZE(id); data.free++; fulls.push(id); return PRIZE(id); }
let fulls = []; // completados en esta partida, para contarlo al acabar
const fullText = () => (fulls.length ? `¡${STAGES[fulls[0]].name} al 100 %! +${PRIZE(fulls[0])} monedas y una tirada gratis` : '');
function piecesOf(id) { const d = document.createElement('span'), left = missing(data, id); d.className = 'pieces'; AT.forEach((_, i) => d.append(thingIcon(id, !left.includes(i)))); const b = document.createElement('b'); b.textContent = `${percent(data, id)} %`; b.className = percent(data, id) === 100 ? 'full' : ''; d.append(b); d.setAttribute('role', 'img'); d.setAttribute('aria-label', `${THINGS[id].name}: ${AT.length - left.length} de ${AT.length}. ${percent(data, id)} por ciento`); return d; }

// Qué ha pasado y cómo evitarlo, en una frase
function why(S) {
  const c = sim.cause, short = UPGRADES[S.id], L = data.levels[S.id]; if (c === 'down' || c === 'left') return '';
  if (c === 'fall') return 'Has caído fuera. Al ver el aro, vuelve al centro y no te muevas';
  if (c === 'torn') return sim.hits > 2 ? `${sim.hits} golpes han gastado el traje. Esquiva lo que no brilla` : L.cold < MAX_LEVEL ? 'La presión ha roto el traje. El siguiente aguanta más arriba' : 'La presión ha roto el traje. Con menos golpes, este llega';
  if (sim.bounces > 3 && sim.nailed / sim.bounces < 0.35) return `Has clavado ${sim.nailed} de ${sim.bounces} botes. Toca cuando el marco se cierre y subirás mucho más`;
  if (sim.hits > 3) return `Te han dado ${sim.hits} golpes. Los avisos ! dicen por dónde vienen`;
  const k = c === 'air' ? 'o2' : 'cold', what = c === 'air' ? 'aire' : S.hot ? 'frescor' : 'calor'; return L[k] < MAX_LEVEL ? `Te has quedado sin ${what}. Mejora ${k === 'o2' ? 'el oxígeno' : 'el traje'} en el Taller` : `Te has quedado sin ${what}. Coge las recargas que brillan`;
}
// La barra del final, en cuatro tramos con nombre: se ve en qué parte del viaje te has quedado. Cada tramo mide igual.
const LAYERS = { earth: [['Ciudad', 0], ['Nubes', 2e3], ['Cielo alto', 11e3], ['Espacio', 100e3]] };
function layers(S, m) {
  const E = LAYERS[S.id] ?? ['Salida', 'Órbita', 'Vacío', 'Llegada'].map((n, i) => [n, toMetres(S, S.goalU * i / 4)]), at = (x) => { const i = Math.max(0, E.findLastIndex((e) => x >= e[1])), a = toUnits(S, E[i][1]), b = i + 1 < E.length ? toUnits(S, E[i + 1][1]) : S.goalU; return [i, Math.min(100, (i + Math.min(1, (toUnits(S, x) - a) / (b - a))) * 25)]; };
  const [i, p] = at(m); $('rMe').style.left = $('rFill').style.width = `${p}%`; $('rBest').style.left = `${at(data.best[S.id])[1]}%`;
  $('rNames').innerHTML = E.map(([n], k) => `<span class="${k === i ? 'on' : k < i ? 'past' : ''}">${n}</span>`).join('');
}
// Monedas de una partida que el móvil cerró a medias: cuentan como dejarla, y se pagan al volver.
function keepLeft() { if (mode !== 'play' || lesson || !sim || sim.state !== 'play') return; const n = Math.ceil(sim.coins * sim.keep); if (n) { data.left = n; save(data); } }
function payLeft() { const n = data.left; if (!n) return 0; data.left = null; data.coins += n; save(data); return n; }

// ---------- Copia automática en el servidor y recuento anónimo ----------
// El código es largo y al azar: quien lo tenga puede recuperar la partida. `kept`: cuándo se guardó por última vez.
let keeping = 0, keepAt = 0;
const weight = () => data.runs + data.open.length * 1000 + data.owned.length * 10 + Object.values(data.levels).reduce((n, l) => n + l.tramp + l.cold + l.o2, 0) * 20; // no baja nunca al jugar
const nice = (c) => c.match(/.{4}/g).join('-');
async function backup(now = false) {
  if (!BUILD || !data.backup || !data.runs || keeping || (!now && Date.now() - keepAt < 60000)) return; keeping = 1; keepAt = Date.now();
  try {
    if (!data.vault) { data.vault = secret(16); save(data); } let code = data.vault; const send = () => keep(code, pack({ ...data, vault: code, left: null }), weight()); let said = await send();
    if (said === 'menor') { code = secret(16); said = await send(); if (said === 'si') { data.vault = code; data.told = false; } } // con ese código hay guardada una partida más avanzada: no se toca, y esta estrena código
    if (said === 'si') { data.kept = Date.now(); save(data); safeNote(); if (mode === 'config') drawVault(); }
  } finally { keeping = 0; }
}
// Una vez, ya con algo que perder: enseña el código para apuntarlo
function safeNote() { if (mode !== 'home' || data.told || !data.kept || data.open.length < 2 || !$('note').hidden || ['update', 'install', 'taken'].some((k) => !$(k).hidden)) return; note(`<b>Tu partida ya tiene copia</b>Apunta este código por si cambias de móvil: <u>${nice(data.vault)}</u>`, () => { data.told = true; save(data); }); }
let noted = null;
function note(html, done) { noted = done; $('noteSay').innerHTML = html; $('note').hidden = false; $('home').classList.add('news', 'noting'); if (mode === 'home') logoRoom(); }
const once = (what) => { if (!BUILD || !data.stats || !online() || data.counted.includes(what)) return; data.counted.push(what); save(data); tally1(what); };

function finish() {
  const S = sim.stage, m = sim.maxMetres - S.baseM, record = m > data.best[S.id]; data.runs++; data.left = null; const got = sim.kept; data.coins += got; if (topped(S.id) && sim.cause !== 'down' && sim.cause !== 'left') data.fails[S.id] = (data.fails[S.id] ?? 0) + 1; if (record) data.best[S.id] = m; const beat = duels(S.id); tally(); save(data); schedule(data); sync(); backup(); if (data.runs >= 1) once('partida1'); if (data.runs >= 5) once('partida5');
  mode = 'over'; setWind(0); clearFx();
  $('cause').textContent = { torn: 'Traje roto', cold: S.hot ? 'Achicharrado' : 'Congelado', air: 'Sin oxígeno', fall: 'Fuera del trampolín', down: 'Has bajado', left: 'Lo has dejado' }[sim.cause]; $('cause').classList.toggle('red', sim.cause !== 'down');
  $('reached').textContent = fmt(m);
  $('record').textContent = record ? `¡Récord en ${S.place}!` : `Récord en ${S.place}: ${fmt(data.best[S.id])}`; $('record').classList.toggle('new', record);
  $('won').textContent = `+${fmtInt(got)}`; const lost = sim.safe100 - got; $('lost').hidden = lost <= 0 && !(sim.risk && got > sim.coins); $('lost').classList.toggle('good', lost <= 0); $('lost').textContent = lost > 0 ? `Has perdido ${fmtInt(lost)}. Si bajas a tiempo, te las llevas todas` : `Incluye +${Math.round(sim.risk)} % por aguantar al límite`; $('total').textContent = fmtInt(data.coins);
  const nextMark = LANDMARKS[S.id].find(([h]) => h > m);
  $('next').textContent = nextMark ? `Siguiente: ${nextMark[1].split(':')[0]}, a ${fmt(nextMark[0])}` : S.next ? `Siguiente parada: ${S.goal}` : `Siguiente: X-${2200 + sim.zone}`;
  const tipText = why(S); if (tipText) $('next').textContent = tipText;
  if (S.hot && !data.levels[S.id].cold) $('next').textContent = `Necesitas el ${UPGRADES[S.id].cold.names[1].toLowerCase()}: ${UPGRADES[S.id].cold.costs[0]} monedas en el Taller`;
  if (beat) $('next').textContent = `¡Has superado a ${beat.names}!${beat.pay ? ` +${beat.pay} monedas` : ''}`; else if (foe) $('next').textContent = `Te faltan ${fmt(Math.max(1, foe.m - m))} para alcanzar a ${foe.name}`;
  if (fulls.length) $('next').textContent = fullText(); $('pieces').replaceChildren(piecesOf(S.id)); $('retar').hidden = !record; drawDone();
  layers(S, m);
  $('toShop').classList.toggle('hot', canBuy());
  show('over');
}
function arrived() {
  const to = sim.stage.next, first = !data.open.includes(to), prize = first ? 100 : 20; let beat = null;
  const got = sim.kept; data.left = null; data.coins += got + prize; data.runs++; data.fails[sim.stage.id] = 0; data.best[sim.stage.id] = sim.stage.metres; beat = duels(sim.stage.id); tally(); fullStage(sim.stage.id); $('arrPieces').replaceChildren(piecesOf(sim.stage.id)); $('arrPieces').prepend(`${sim.stage.name}: `);
  if (first) data.open = ORDER.filter((k) => k === to || data.open.includes(k)); data.stage = to; const gift = first && !data.given.includes(to); if (gift) { data.given.push(to); data.free++; } $('arrFree').hidden = !gift; const inv = first ? inventOf(to) : null; if (inv && kitOf(data).length < SLOTS) data.kit = [...kitOf(data), inv.id]; $('arrInv').hidden = !inv; if (inv) $('arrInv').innerHTML = `${bits(inv.art)}<span><b>Invento: ${inv.name}</b>${inv.say}</span>`;
  save(data); sync(); backup(); if (to === 'station') once('estacion'); if (to === 'moon') once('luna'); if (to === 'mars') once('marte');
  $('arrTitle').textContent = STAGES[to].arrive; const G = GALAXIES.find((g) => g.id === STAGES[to].gal); $('arrG').textContent = `${G.stops[0] === to ? `Nueva galaxia: ${G.name}\n` : ''}${gravityText(STAGES[to])}\n${gravityVs(STAGES[to])}\n${RULES[to].name}: ${RULES[to].say}${beat ? `\n¡Has superado a ${beat.names}!` : ''}${fulls.length ? `\n${fullText()}` : ''}`; $('playMoon').textContent = `A por ${STAGES[to].goal}`;
  $('flash').className = 'go'; sfx.win(); buzz([40, 60, 120]); setWind(0);
  setTimeout(() => { mode = 'arrived'; clearFx(); demo(); world.camY = 2.6; world.home = 1; world.trampIn = 0; $('bonus').textContent = `+${fmtInt(prize + (beat?.pay ?? 0))}`; show('arrived'); }, 450);
  setTimeout(() => { $('flash').className = ''; }, 1500);
}

// ---------- Hoy: premio diario y misiones ----------
const STORE = ['shop', 'lab', 'dress', 'machine', 'album']; // aquí suena la canción de la tienda
const VOL = { home: 0.9, play: 0.85, over: 0.5, off: 0 }; // volumen de la música en cada pantalla
let seen = 0, perfects = 0, todayBack = home, duelBack = home;
function backOver() { mode = 'over'; $('total').textContent = fmtInt(data.coins); $('toShop').classList.toggle('hot', canBuy()); drawDone(); show('over'); }
function mission(e) {
  const d = data.daily;
  if (sim.coins > seen) { count(d, 'coins', sim.coins - seen); count(d, 'coinsRun', seen = sim.coins); } // también las de aros y rachas: las mismas que enseña el marcador
  if (e.type === 'pack') count(d, 'pack');
  if (e.type === 'launch') { count(d, 'bounce'); if (e.q === 'perfect') { count(d, 'perfect'); count(d, 'combo', e.combo); count(d, 'perfectRun', ++perfects); } }
}
const tally = (whole = true) => { if (whole) count(data.daily, 'runs'); };
function drawDone() { // en el final de partida, si hay algo que recoger
  const l = data.daily.list.filter(ready), b = $('done'); b.hidden = !l.length; if (l.length) b.innerHTML = `${l.length > 1 ? `${l.length} misiones cumplidas` : 'Misión cumplida'} ${icon('coin')}+${l.reduce((n, m) => n + m.pay, 0)}`;
}
function today(back) { if (back) todayBack = back; roll(data); save(data); mode = 'today'; paused = false; clearFx(); show('today'); drawToday(); }
function drawToday() {
  const d = data.daily, can = canClaim(d), at = d.n % PRIZES.length, got = can ? at : at || PRIZES.length; // recién cobrado el séptimo, la fila se ve llena
  $('todayCoins').textContent = fmtInt(data.coins);
  $('week').innerHTML = PRIZES.map((p, i) => `<li class="${i < got ? 'own' : i === got && can ? 'next' : ''}"><small>Día ${i + 1}</small>${i < got ? icon('ok') : icon('coin')}<b>${p}</b></li>`).join('');
  $('claim').disabled = !can; $('claim').innerHTML = can ? `Recoger ${icon('coin')}${prizeNow(d)}` : `Mañana, ${icon('coin')}${prizeNow(d)}`;
  $('tasks').innerHTML = d.list.map((m, i) => `<li class="${m.paid ? 'paid' : ''}"><span>${TASKS[m.k].say(m.goal)}<i><u style="width:${m.have / m.goal * 100}%"></u></i></span>${m.paid ? icon('ok') : ready(m) ? `<button class="slab" data-task="${i}">${icon('coin')}${m.pay}</button>` : `<em><b>${m.have}/${m.goal}</b><small>${icon('coin')}${m.pay}</small></em>`}</li>`).join('');
}
click('homeToday', () => today(home)); click('done', () => today(backOver)); click('todayBack', () => todayBack());
click('claim', () => { if (!claim(data)) return; save(data); unlock(); sfx.win(); buzz([20, 40, 60]); drawToday(); if (canNotify() && data.notify === null) { data.notify = true; ask(); } else schedule(data); });
// Avisos: se pide permiso al recoger el primer premio, cuando se entiende para qué sirven
let refused = false;
function drawBell() {
  $('bell').hidden = !canNotify(); if (!canNotify()) return; const on = data.notify && allowed();
  $('bellSay').textContent = on ? 'Uno cada tarde, y alguno más si te quedan misiones o es fin de semana' : refused ? 'Tu móvil los tiene apagados para este juego' : 'Te recuerdan el premio y tus retos'; $('bellGo').setAttribute('aria-checked', !!on); $('bellFix').hidden = on || !refused;
}
click('bellGo', () => { if (data.notify && allowed()) { data.notify = false; save(data); schedule(data); drawBell(); } else { data.notify = true; save(data); ask(); } });
click('bellFix', settings);
window.permiso = (yes) => { refused = !yes; data.notify = yes; save(data); schedule(data); if (mode === 'config') drawBell(); }; // respuesta de Android
$('tasks').addEventListener('click', (e) => { const b = e.target.closest('[data-task]'); if (!b || !collect(data, +b.dataset.task)) return; save(data); unlock(); sfx.buy(); buzz([20, 40, 60]); drawToday(); });

// ---------- Reto a un amigo: el récord va dentro de un código que se manda por mensaje ----------
let foe = null, foePassed = false; // el rival más cercano por encima de tu récord en este sitio
const whole = (id, m) => !!STAGES[id].next && m >= STAGES[id].metres * 0.999, // en el último sitio no hay meta: cuenta la distancia
  beats = (id, r) => data.best[id] >= r.m || (whole(id, r.m) && whole(id, data.best[id]));
function pickFoe(id) { foe = data.rivals.filter((r) => r.place === id && !r.won).sort((a, b) => a.m - b.m)[0] ?? null; foePassed = false; if (foe) foe = { ...foe, u: toUnits(STAGES[id], foe.m) }; }
// Da por superados los retos de este sitio: paga cada uno (hasta tres al día) y deja apuntado que hay que decírselo a quien retó.
const BEAT_PAY = 100;
function duels(id) {
  const l = data.rivals.filter((r) => r.place === id && !r.won && beats(id, r)), day = dayOf(); if (!l.length) return null;
  if (data.duelPay?.day !== day) data.duelPay = { day, n: 0 }; const paid = Math.min(l.length, 3 - data.duelPay.n); data.duelPay.n += paid; data.coins += paid * BEAT_PAY;
  for (const r of l) { r.won = true; if (r.code) r.shout = false; } return { names: l.map((r) => r.name).join(' y '), pay: paid * BEAT_PAY };
}
function duel(back) { if (back) duelBack = back; mode = 'duel'; paused = false; clearFx(); $('myName').value = data.name; $('code').value = ''; $('duelSay').textContent = ''; show('duel'); drawDuel(); }
const from = (id) => `desde ${STAGES[id].place}`, reach = (id, m) => (whole(id, m) ? `llegar a ${STAGES[id].goal}`.replace(' a el ', ' al ') : fmt(m));
const myPlace = () => (data.best[data.stage] ? data.stage : data.open.findLast((k) => data.best[k]) ?? data.stage); // recién llegado a un sitio, se manda el récord del anterior
function drawDuel() {
  const id = myPlace(), b = data.best[id]; $('mine').textContent = b ? `Tu récord ${from(id)}: ${reach(id, b)}` : `Aún no tienes récord ${from(id)}. Haz una partida y vuelve.`; $('send').disabled = !b;
  $('foes').innerHTML = data.rivals.map((r, i) => `<li class="${r.won ? 'won' : ''}"><span><b>${r.name}${data.rivals.some((o) => o.name === r.name && whoOf(o) !== whoOf(r)) ? ` <em>${whoOf(r)}</em>` : ''}</b><small>${reach(r.place, r.m)} ${from(r.place)}</small><small class="how">${r.won ? 'Superado' : !data.open.includes(r.place) ? `Primero tienes que llegar a ${STAGES[r.place].place}` : `Te faltan ${fmt(Math.max(1, r.m - data.best[r.place]))}`}</small></span>${!r.won && data.open.includes(r.place) ? `<button class="slab go" data-foe="${i}">Saltar</button>` : ''}<button class="x" data-drop="${i}" aria-label="Quitar a ${r.name}">×</button></li>`).join('') || '<li class="none">Cuando metas un código, tu amigo saldrá aquí y verás su marca azul mientras saltas.</li>';
  $('took').hidden = !data.takers.length; $('takers').innerHTML = data.takers.map((t, i) => `<li><span><b>${t.name}</b><small>${reach(t.place, t.m)} ${from(t.place)}</small>${t.mark ? `<small class="how">Te ha superado: ${reach(t.place, t.mark.m)}</small>` : ''}</span>${canBack(t) ? `<button class="slab go" data-back="${i}">Revancha</button>` : ''}</li>`).join('');
}
const APP = location.hostname === 'juego.saltoinfinito.app'; // dentro del APK comparte Android (MainActivity.java)
// El mismo récord lleva siempre el mismo código: así se puede mandar a varios amigos y se sabe quién acepta.
function myCode(id) {
  const base = encode(data.name, id, data.best[id]); let s = data.sent.find((x) => x.code.startsWith(`${base}-`));
  if (!s) { s = { code: stamp(base, data.pid ||= secret(3)), place: id, m: data.best[id] }; data.sent = [s, ...data.sent].slice(0, 20); save(data); } return s.code;
}
// Con conexión: cuenta los retos que has aceptado y pregunta quién ha aceptado los tuyos. Lo que no salga se repite la próxima vez.
let busy = false, again = false, asked = 0;
async function sync() {
  if (!online()) return; if (busy) { again = true; return; } busy = true;
  try {
    if (data.name) for (const r of data.rivals.filter((o) => o.told === false)) {
      const ok = await tellAccepted(r.code, data.name); if (ok === null) break;
      r.told = true; save(data); if (ok && mode === 'duel' && data.rivals[0] === r) $('duelSay').textContent = `Has aceptado el reto de ${r.name}. Le saldrá en su juego.`;
    }
    if (data.name) for (const r of data.rivals.filter((o) => o.shout === false)) {
      if (await tellBeaten(r.code, data.name, myCode(r.place)) === null) break; r.shout = r.told = true; save(data);
    }
    asked = performance.now(); const list = data.sent.length ? await askState(data.sent.map((s) => s.code)) : null; let fresh = false;
    for (const { reto, quien, marca } of Array.isArray(list) ? list : []) {
      const s = data.sent.find((x) => x.code === reto), name = cleanName(quien); if (!s || !name) continue;
      const b = marca && s.beat?.[name] !== marca ? decode(marca) : null, mark = b?.code && b.name === name && b.place === s.place ? { code: b.code, m: b.m } : null; if (!mark && s.by?.includes(name)) continue;
      if (!s.by?.includes(name)) (s.by ??= []).push(name); if (mark) (s.beat ??= {})[name] = marca;
      data.takers = [{ name, place: s.place, m: s.m, fresh: true, ...(mark && { mark }) }, ...data.takers.filter((t) => t.name !== name || t.place !== s.place)].slice(0, 12); fresh = true;
    }
    if (fresh) { save(data); if (mode === 'duel') drawDuel(); taken(); }
  } finally { busy = false; if (again) { again = false; sync(); } }
}
// Hay revancha si su marca sigue por encima de la tuya y no la has aceptado ya
const canBack = (t) => !!t.mark && !beats(t.place, t.mark) && !data.rivals.some((r) => r.code === t.mark.code);
function back(t) { delete t.fresh; save(data); taken(); duel(mode === 'duel' ? null : home); accept(t.mark.code); }
// En la portada, sin tapar otros avisos ni la partida. Primero, de uno en uno, quien te ha superado; luego, juntos, los que han aceptado.
function taken() {
  const all = data.takers.filter((t) => t.fresh), w = all.find((t) => t.mark), l = w ? [w] : all, on = l.length > 0 && $('note').hidden && $('update').hidden && $('install').hidden, up = (x) => x[0].toUpperCase() + x.slice(1);
  if (on) {
    const what = w ? 'superado' : 'aceptado', who = l.length > 1 ? `${l.slice(0, -1).map((t) => t.name).join(', ')} y ${l.at(-1).name} han` : `${l[0].name} ha`;
    $('takenSay').innerHTML = `<b>${who} ${what} tu reto</b>${l.length > 1 ? 'Mira cuáles en Hoy, Retar a un amigo.' : up(`${reach(l[0].place, w ? w.mark.m : l[0].m)} ${from(l[0].place)}`)}`;
    $('takenOk').textContent = w && canBack(w) ? 'Revancha' : 'Vale'; $('takenNo').hidden = !(w && canBack(w));
  }
  if (on && $('taken').hidden && mode === 'home') sfx.pack();
  $('taken').hidden = !on; $('home').classList.toggle('news', ['update', 'install', 'taken', 'note'].some((k) => !$(k).hidden)); if (mode === 'home') logoRoom();
}
const seenTaken = () => { const w = data.takers.find((t) => t.fresh && t.mark); if (w) delete w.fresh; else for (const t of data.takers) delete t.fresh; save(data); taken(); };
click('takenOk', () => { const w = data.takers.find((t) => t.fresh && t.mark); if (w && canBack(w)) back(w); else seenTaken(); }); click('takenNo', seenTaken);
$('takers').addEventListener('click', (e) => { const b = e.target.closest('[data-back]'); if (b) back(data.takers[+b.dataset.back]); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
async function send() {
  data.name = cleanName($('myName').value); $('myName').value = data.name; if (!data.name) { $('duelSay').textContent = 'Escribe antes tu nombre.'; $('myName').focus(); return; } save(data);
  const id = myPlace(), code = myCode(id), text = `He conseguido ${reach(id, data.best[id])} ${from(id)} en Salto Infinito. ¿Me superas?\n\nEn el juego entra en Hoy, Retar a un amigo, y pega este código:\n${code}\n\nAndroid (descarga): ${LINKS.apk}\niPhone (web): ${LINKS.site}?reto=${encodeURIComponent(code)}`;
  if (APP) { location.href = `https://${location.hostname}/compartir?t=${encodeURIComponent(text)}`; return; }
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); $('duelSay').textContent = 'Reto copiado. Pégalo en un mensaje para tu amigo.'; } catch { $('duelSay').textContent = `Mándale este código: ${code}`; }
}
function accept(text = $('code').value) {
  const r = decode(text); if (!r) { $('duelSay').textContent = 'Ese código no es válido. Cópialo entero, con el nombre y el guion.'; return; }
  if (data.sent.some((s) => s.code === r.code)) { $('duelSay').textContent = 'Ese reto es tuyo. Mándaselo a un amigo.'; return; }
  data.rivals = [{ ...r, won: beats(r.place, r), ...(r.code && { told: false, ...(beats(r.place, r) && { shout: false }) }) }, ...data.rivals.filter((o) => o.name !== r.name || o.place !== r.place || (whoOf(o) && whoOf(r) && whoOf(o) !== whoOf(r)))].slice(0, 12); save(data); $('code').value = ''; $('code').blur(); sfx.pack();
  $('duelSay').textContent = `Has aceptado el reto de ${r.name}${data.rivals[0].won ? ', y ya lo superas' : ''}.${online() && r.code && !data.name ? ' Pon tu nombre arriba para que lo sepa.' : ''}`; drawDuel(); sync();
}
$('myName').addEventListener('change', () => { const n = cleanName($('myName').value); if (n) { data.name = n; save(data); sync(); } });
click('toDuel', () => duel(() => today())); click('retar', () => duel(backOver)); click('duelBack', () => duelBack()); click('send', send); click('accept', () => accept());
$('code').addEventListener('keydown', (e) => { if (e.key === 'Enter') accept(); });
$('foes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.drop) { data.rivals.splice(+b.dataset.drop, 1); save(data); drawDuel(); } else { data.stage = data.rivals[+b.dataset.foe].place; save(data); start(); } });

// ---------- Marcador ----------
let bestU = null, sayT = 0;
function say(text, cls = '', secs = 1.6) { const b = $('banner'); b.textContent = text; b.className = ''; void b.offsetWidth; b.className = 'on ' + cls; sayT = secs; }
const txt = (id, s) => { const e = $(id); if (e.firstChild?.data !== s) e.textContent = s; };
function hud(dt) {
  const m = sim.metres, S = sim.stage;
  const high = fmt(m); txt('alt', high); $('alt').classList.toggle('long', high.length > 12); txt('runN', String(sim.coins));
  for (const [id, v, use] of [['air', sim.air, airUse(S, m)], ['heat', sim.heat, coldUse(S, m)]]) {
    const e = $(id); e.style.setProperty('--v', Math.max(0, v)); e.classList.toggle('low', v < 0.3); e.classList.toggle('on', v < 0.6 || use > 0.6);
  }
  // Marca de hasta dónde aguanta el traje; al acercarse, su barra parpadea
  $('holdMark').hidden = !!lesson || sim.hold >= S.goalU; $('holdMark').style.transform = `translateY(-${Math.max(0, sim.hold / S.goalU * 100)}%)`; if (sim.phase === 'up' && !lesson && sim.u > sim.hold - 0.05 * S.goalU) $('heat').classList.add('on', 'low');
  if (sim.phase === 'up' && sim.hold < S.goalU && sim.u > sim.hold - 0.12 * S.goalU) tip('hold', 'La marca naranja es lo que aguanta tu traje. Baja antes de pasarla');
  if (sayT <= 0 && later.length && sim.state === 'play' && sim.bounces && sim.eta() > 2) { const [id, text] = later.shift(); taught = true; data.tips.push(id); save(data); say(text, 'tip', 3.4); }
  // El siguiente aro de la caída se anuncia abajo, porque a esa velocidad no da tiempo a verlo llegar
  const hoop = sim.phase === 'down' && sim.state === 'play' ? sim.objs.find((o) => o.t === 'ring' && !o.gone && o.y < sim.u - 0.5) : null; $('hoop').hidden = !hoop;
  if (hoop) { $('hoop').style.transform = `translateX(${world.toScreen(hoop.x, world.camY)[0]}px)`; $('hoop').classList.toggle('on', Math.abs(hoop.x - sim.x) < 1.4); }
  const low = Math.min(sim.air, sim.heat);
  $('frost').style.opacity = Math.max(0, 1 - sim.heat / 0.45); $('dark').style.opacity = Math.max(0, 1 - sim.air / 0.4) * 0.85;
  warnT -= dt; if (low < 0.3 && warnT <= 0 && sim.state === 'play') { sfx.warn(); warnT = 0.35 + low; }
  $('me').style.transform = `translateY(-${sim.zone && sim.u >= S.goalU ? (sim.u - S.goalU) % ZONE / ZONE * 100 : Math.min(100, sim.u / S.goalU * 100)}%)`;
  bestU ??= toUnits(S, data.best[S.id]);
  $('bestMark').style.transform = `translateY(-${Math.min(100, bestU / S.goalU * 100)}%)`; $('bestMark').hidden = !bestU; $('foe').hidden = !foe; if (foe) $('foe').style.transform = `translateY(-${Math.min(100, foe.u / S.goalU * 100)}%)`;
  for (const [i, el] of [...$('thingMarks').children].entries()) { el.hidden = !sim.things.some((p) => p.n === i); el.style.transform = `translateY(-${AT[i] * 100}%)`; }
  $('drop').hidden = lesson ? lesson.step !== 'drop' : !(sim.state === 'play' && sim.u > canDrop()); if ($('drop').hidden) holdOff(); txt('dropN', lesson ? '' : `+${sim.safe100}`); $('drop').classList.toggle('hot', !lesson && Math.min(sim.air, sim.heat) < 0.25); if (lesson) for (const id of ['air', 'heat']) $(id).classList.toggle('on', lesson.step === 'bars' || lesson.step === 'drop');
  // Aro para acertar el momento del salto
  const eta = sim.eta(), ring = $('ring'), on = sim.state === 'play' && (eta < 0.95 || sim.phase === 'contact') && sim.tapErr === null;
  ring.hidden = !on;
  if (on) {
    const [x, y] = world.toScreen(sim.x, sim.u + TOP + 1), px = world.unitPx * 1.5, e = sim.phase === 'contact' ? 0 : eta;
    ring.style.transform = `translate(${x}px,${y}px)`; ring.style.setProperty('--r', `${px}px`); ring.style.setProperty('--s', 1 + e * 2.4);
    ring.classList.toggle('hit', e <= TAP.good);
  }
  // Flecha para volver al trampolín y avisos de lo que viene por arriba
  const side = sim.x - sim.pad, off = sim.phase === 'down' && sim.u < 60 && Math.abs(side) > 2.1; $('back').hidden = !off; if (off) $('back').className = side > 0 ? 'left' : 'right';
  const W = $('warns'); let n = 0;
  if (sim.phase === 'up') for (const o of sim.objs) {
    if (!o.bad || o.gone || lesson) continue; const d = o.y + TOP - (world.camY + world.view / 2);
    if (d < 0.3 || d > 13 || o.y > sim.apex + 2) continue;
    const el = W.children[n++] || W.appendChild(Object.assign(document.createElement('i'), { textContent: '!' }));
    el.hidden = false; el.className = familyOf(o.t); el.style.transform = `translateX(${world.toScreen(Math.max(-4.4, Math.min(4.4, o.x)), world.camY)[0]}px)`;
  }
  for (; n < W.children.length; n++) W.children[n].hidden = true;
  if (foe && !foePassed && sim.phase === 'up' && m >= foe.m) { foePassed = true; say(`¡Superas a ${foe.name}!`, 'gold', 1.6); }
  const L = lesson ? [] : LANDMARKS[S.id];
  if (sim.phase === 'up' && mark < L.length && m >= L[mark][0] && sayT <= 0 && quietT <= 0) { while (mark < L.length && m >= L[mark][0]) mark++; say(L[mark - 1][1].split(':')[0], 'place', 1.6); quietT = data.runs < 3 ? 6 : 2; }
  quietT -= dt;
  if (sayT > 0 && (sayT -= dt) <= 0) $('banner').className = '';
}

function handle(e) {
  world.on(e, sim);
  if (mode !== 'play') return;
  if (lesson) lessonEvent(e);
  if (mode !== 'play') return;
  if (!lesson) mission(e);
  if (e.type === 'coin') { sfx.coin(); const c = $('runCoins'); c.classList.remove('up'); void c.offsetWidth; c.classList.add('up'); }
  if (e.type === 'pack') { sfx.pack(); }
  if (e.type === 'hit') { const f = e.family; sfx[f](); buzz({ push: [25, 25, 25], brake: 120, tear: [50, 30, 90] }[f]); say({ push: '¡Empujón!', brake: '¡Frenazo!', tear: '¡Traje rasgado!' }[f], 'bad', 1.1); }
  if (e.type === 'gadget') { sfx.pack(); buzz(30); say(`¡${INVENTOS[e.id].name}!`, 'good', 1.3); }
  if (e.type === 'risk') { sfx.coin(); say(`¡Al límite! +${e.n}\u00a0%`, 'gold', 1); tip('risk', 'Con poco aire o calor, el premio de Bajar crece cada segundo. Si mueres, lo pierdes'); }
  if (e.type === 'thing') { found(e.n); tip('thing', 'Cada sitio tiene 3 piezas suyas. Con las 3, premio y tirada gratis'); }
  if (e.type === 'apex' && sim.hoopN && sim.apex >= 60) tip('ring', 'Cae por los aros y clava el bote: subes mucho más');
  if (e.type === 'ring') { sfx.ring(e.i); buzz(12); if (sim.rings >= 3 && data.runs > 1) say(`¡${Math.round(sim.rings)} aros!`, 'gold', 0.7); }
  if (e.type === 'turbo') { sfx.turbo(); buzz(30); say('¡Turbo!', 'good', 0.8); }
  if (e.type === 'zone') { sfx.win(); buzz([40, 40, 80]); const n = 2199 + e.n; say(e.n === 1 ? '¡X-2200! Ya no hay final' : `¡X-${n}!`, 'gold', 2.2); $('goalName').textContent = `X-${n + 1}`; $('goalM').textContent = fmt(sim.stage.metres * (e.n + 1)); }
  if (e.type === 'torn') { sfx.hit(); buzz([50, 30, 50]); if (!data.tips.includes('hold')) { taught = true; later = []; data.tips.push('hold'); save(data); say('Tu traje no aguanta más arriba y se rompe. Mejóralo en el Taller', 'tip', 3); } else say('¡El traje se rompe!', 'bad', 1.4); }
  if (e.type === 'launch') {
    sfx.launch(e.q); buzz(e.q === 'perfect' ? 35 : 15);
    if (e.streak) { sfx.win(); buzz([30, 30, 60]); say(`¡Racha de ${e.combo}! Turbo y +5`, 'gold', 1.2); tip('streak', `Cada ${e.every} clavados seguidos: turbo y monedas`); }
    else if (!lesson || e.q !== 'none') say({ perfect: e.combo > 1 ? `¡Clavado x${e.combo}!` : '¡Clavado!', good: 'Bien', early: 'Pronto', none: 'Sin impulso' }[e.q], e.q === 'perfect' ? 'gold' : e.q === 'good' ? 'good' : 'bad', 0.9);
  }
  if (e.type === 'touch') keepLeft();
  if (e.type === 'dead') { if (e.cause === 'down' || e.cause === 'left') buzz(20); else { sfx.dead(); buzz([60, 40, 160]); } ending = true; endT = { fall: 1.1, down: 0.7, left: 0.5 }[e.cause] ?? 1.6; $('ring').hidden = true; $('drop').hidden = $('hoop').hidden = true; holdOff(); }
  if (e.type === 'arrived') arrived();
}

// ---------- Bucle ----------
let slow = 0, frames = 0;
function advance(dt) {
  clock += dt; acc += lesson && mode === 'play' ? dt * lessonTick(dt) : dt;
  while (acc >= STEP) {
    acc -= STEP;
    if (mode !== 'play' && sim.phase === 'down' && sim.eta() < 0.02) sim.tap();
    if (mode !== 'play') sim.power = Math.min(sim.power, 4);
    sim.step();
    for (const e of sim.events.splice(0)) handle(e);
  }
  if (ending && (endT -= dt) <= 0) { ending = false; finish(); }
  if (world.trampIn !== undefined) { world.trampIn = Math.min(1, world.trampIn + dt * 1.4); const k = world.trampIn; world.tramp.root.scale.setScalar(k < 1 ? 1 - Math.cos(k * 7.8) * Math.exp(-k * 4.2) : 1); if (k >= 1) world.trampIn = undefined; }
  setMusic(sim.stage.id, mode === 'play' && !lesson ? sim.u / sim.stage.goalU : 0, data.music ? VOL[mode] ?? 0.65 : 0, mode === 'play' || mode === 'over' ? '' : STORE.includes(mode) ? 'tienda' : 'menu');
  if (mode === 'map' || mode === 'off' || mode === 'album' || mode === 'today' || mode === 'duel' || mode === 'config' || mode === 'lab') return;
  world.frame(sim, dt, clock, mode === 'over' ? 'play' : mode);
  if (mode === 'play') { checkView(); hud(dt); if (sim.state === 'play') setWind(sim.stage.hasAir ? Math.min(0.07, Math.abs(sim.vy) / 700) * Math.exp(-sim.metres / 9000) : 0); }
}
function loop(now) {
  requestAnimationFrame(loop);
  const real = (now - last) / 1000; last = now;
  if (paused && resume > 0 && !document.hidden) { resume -= Math.min(0.1, real); $('count').hidden = resume <= 0; txt('count', String(Math.max(1, Math.ceil(resume / 0.6)))); if (resume <= 0) pause(false); }
  if (paused || document.hidden) { if (paused) setMusic(sim.stage.id, 0, data.music ? 0.3 : 0); return; }
  if (++frames > 60 && real < 0.2) { slow = slow * 0.97 + real * 0.03; if (slow > 0.024 && frames > 150) { world.slower(); frames = 0; slow = 0; } }
  advance(Math.min(0.05, Math.max(0, real)));
}

// ---------- Controles ----------
const pointers = new Map(); let downAt = 0, downBy = -1;
const SHOWN = ['shop', 'dress', 'machine']; // aquí el dedo gira lo que se ve en el escaparate
$('touch').addEventListener('pointerdown', (e) => {
  if (SHOWN.includes(mode)) { unlock(); if (pointers.size) return; pointers.set(e.pointerId, e.clientX); world.grab(); try { $('touch').setPointerCapture(e.pointerId); } catch { /* puntero ya soltado */ } return; }
  if (mode !== 'play' || (paused && !(resume > 0))) return; unlock();
  pointers.set(e.pointerId, e.clientX); try { $('touch').setPointerCapture(e.pointerId); } catch { /* puntero ya soltado */ }
  if (paused) return; // en la cuenta atrás el dedo ya se puede ir poniendo
  downAt = e.clientX; downBy = e.pointerId; sim.tap();
});
$('touch').addEventListener('pointermove', (e) => {
  if (SHOWN.includes(mode) && pointers.has(e.pointerId)) { world.twist((e.clientX - pointers.get(e.pointerId)) / innerWidth * Math.PI * 2); pointers.set(e.pointerId, e.clientX); return; }
  if (!pointers.has(e.pointerId) || mode !== 'play') return; if (paused) { pointers.set(e.pointerId, e.clientX); return; }
  if (e.pointerId === downBy && Math.abs(e.clientX - downAt) > 9) { sim.untap(); downBy = -1; } // era para moverse, no para botar
  const dx = (e.clientX - pointers.get(e.pointerId)) / world.unitPx * 1.35; if (lesson) lesson.moved += Math.abs(dx); sim.steer(dx); pointers.set(e.pointerId, e.clientX);
});
for (const t of ['pointerup', 'pointercancel']) $('touch').addEventListener(t, (e) => { pointers.delete(e.pointerId); world.release(); });
addEventListener('keydown', (e) => {
  if (mode !== 'play') return;
  if (e.key === 'ArrowLeft') sim.steer(-0.7); else if (e.key === 'ArrowRight') sim.steer(0.7);
  else if (e.key === ' ' && !e.repeat) { e.preventDefault(); sim.tap(); } else if (e.key === 'ArrowDown' && !$('drop').hidden) goDown(); else if (e.key === 'Escape') flipPause();
});
let resume = 0; // cuenta atrás al salir de la pausa
function goOn() { if (mode !== 'play' || !paused || !$('fix').hidden) return; show(null); resume = 1.8; }
const flipPause = () => (paused && !(resume > 0) ? goOn() : pause(true)); // Atrás y Escape: durante la cuenta atrás, otra vez en pausa
function pause(p) { if (mode !== 'play' || ending || sim.state !== 'play') return; paused = p; resume = 0; $('count').hidden = true; holdOff(); if (p) pointers.clear(); setWind(0); show(p ? 'pause' : null); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(true); schedule(data); } else { if (mode === 'home') home(); if (mode === 'today') today(); if (refused && allowed()) window.permiso(true); } sleep(document.hidden); });
// La música arranca al abrir el juego. El navegador no deja que suene hasta el primer toque, y el iPhone puede cortarla después: se intenta en cada toque.
for (const k of ['pointerdown', 'touchend', 'click', 'keydown']) document.addEventListener(k, unlock); unlock();
addEventListener('contextmenu', (e) => { if (e.target.tagName !== 'INPUT') e.preventDefault(); }); // en los campos hace falta para pegar
addEventListener('resize', () => { requestAnimationFrame(drawStep); world.resize(); if (mode === 'home') logoRoom(); if (paused) world.frame(sim, 0, clock, 'play'); });

click('play', start); click('again', start); click('playMoon', start);
click('homeShop', () => shop(home)); click('toShop', () => shop(backOver));
click('shopBack', () => shopBack()); click('shopPlay', start);
// Bajar hay que mantenerlo pulsado: está cerca del pulgar y acaba la partida
let holdT = 0; function holdOff() { if (holdT) clearTimeout(holdT); holdT = 0; $('drop').classList.remove('held'); }
const canDrop = () => (sim.phase === 'up' ? 25 : 90);
function goDown() { holdOff(); if (mode !== 'play' || paused || $('drop').hidden) return; if (!lesson) return sim.leave(); sim.drop(); if (lesson.step === 'drop') teach('fall', 'Cae dentro de la lona'); }
$('drop').addEventListener('pointerdown', () => { holdOff(); $('drop').classList.add('held'); holdT = setTimeout(goDown, 450); });
for (const t of ['pointerup', 'pointerleave', 'pointercancel']) $('drop').addEventListener(t, () => { if (holdT && t === 'pointerup' && !lesson) say('Mantén pulsado', '', 0.9); holdOff(); });
click('skip', () => { data.learned = true; save(data); begin(data.stage); }); click('relearn', () => { if (!lesson && sim.state === 'play') { sim.die(sim.u > canDrop() ? 'down' : 'left'); sim.events.length = 0; finish(); } learn(); }); // la partida a medias se cobra como al dejarla
 click('readyGo', tour); click('readySkip', () => begin(data.stage)); click('pauseBtn', () => pause(true)); click('resume', goOn);
// Dejarlo vale lo mismo que Bajar; si ya no se podía bajar, se paga como una caída
click('quit', () => { paused = false; if (lesson) { endLesson(); save(data); return home(); } show(null); sim.die(sim.u > canDrop() ? 'down' : 'left'); }); click('toHome', home);
for (const el of document.querySelectorAll('.gift')) el.addEventListener('click', () => { data.coins += 500; save(data); sfx.coin(); if (mode === 'machine') drawMachine(); else drawShop(); });
for (const el of document.querySelectorAll('.from')) el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.go) goTo(data.open[data.open.indexOf(data.stage) + +b.dataset.go]); else map(); });
$('stops').addEventListener('click', (e) => { const s = e.target.closest('button')?.dataset.stage; if (s) goTo(s); });
click('homeMap', map); click('homeDress', dress); click('dressBack', undress); click('mapBack', home);
click('openAll', () => { data.open = [...ORDER]; save(data); map(); }); // botones de prueba: quitar antes de Google Play
click('lockAll', () => { data.open = ['earth']; data.stage = 'earth'; save(data); map(); }); // conserva monedas, mejoras y récords
click('nextSeason', () => { world.setSeason(SEASONS[(SEASONS.indexOf(world.season) + 1) % 4]); goTo('earth'); });
// ---------- Ajustes ----------
const sound = () => setSound(data.fx, data.vibrate);
const OPTS = { music: ['Música', 'La de cada sitio'], fx: ['Efectos', 'Botes, monedas, viento y choques'], vibrate: ['Vibración', 'Al botar y al chocar'] };
let setBack = home;
function config(back) { if (back) setBack = back; mode = 'config'; paused = false; clearFx(); show('config'); drawConfig(); }
function drawConfig() {
  $('opts').innerHTML = Object.entries(OPTS).filter(([k]) => k !== 'vibrate' || navigator.vibrate).map(([k, [name, what]]) => `<li><span>${name}<small>${what}</small></span><button class="switch" role="switch" data-opt="${k}" aria-checked="${data[k]}" aria-label="${name}"></button></li>`).join('');
  drawBell(); drawVault(); $('copySay').textContent = ''; $('copyIn').hidden = true; armed = null; testUi();
}
// Botones de prueba: fuera de la vista en lo que juegan los amigos. Siete toques en «Ajustes» los sacan o los esconden.
function drawVault() {
  $('vault').hidden = !data.kept; $('vaultCode').textContent = data.vault ? nice(data.vault) : ''; if (data.kept) $('vaultWhen').textContent = `Última copia: ${new Date(data.kept).toLocaleString('es', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}`;
  for (const k of ['backup', 'stats']) $(`${k}Go`).setAttribute('aria-checked', data[k]);
}
for (const k of ['backup', 'stats']) click(`${k}Go`, () => { data[k] = !data[k]; save(data); drawVault(); if (k === 'backup') backup(true); });
function testUi() { document.body.classList.toggle('notests', !!BUILD && !data.tests); }
let knocks = 0, armed = null;
click('configT', () => { if (++knocks < 7) return; knocks = 0; data.tests = !data.tests; save(data); testUi(); sfx.coin(); $('copySay').textContent = data.tests ? 'Botones de prueba a la vista' : 'Botones de prueba escondidos'; $('copySay').scrollIntoView({ block: 'end' }); });
// Copia de la partida: un texto que se guarda donde quieras y se pega en otro móvil
click('copyOut', async () => {
  const text = pack(data); if (APP) { location.href = `https://${location.hostname}/compartir?t=${encodeURIComponent(text)}`; return; }
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); $('copySay').textContent = 'Copiado. Pégalo donde no lo pierdas.'; } catch { $('copyIn').hidden = false; $('copyText').value = text; $('copySay').textContent = 'Copia este texto y guárdalo.'; }
});
click('copyBack', () => { $('copyIn').hidden = !$('copyIn').hidden; $('copyText').value = ''; armed = null; $('copyGo').textContent = 'Recuperar'; $('copySay').textContent = ''; });
$('copyText').addEventListener('input', () => { armed = null; $('copyGo').textContent = 'Recuperar'; });
click('copyGo', async () => {
  // Vale el código corto de la copia automática o el texto entero
  const short = $('copyText').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); let d = armed;
  if (!d && /^[2-9A-HJ-NP-Z]{16}$/.test(short)) {
    $('copySay').textContent = 'Buscando tu copia…'; const t = await fetchKept(short); d = t ? unpack(t) : null; if (d) d.vault = short;
    if (!d) { $('copySay').textContent = 'No encuentro esa copia. Mira el código y que tengas conexión.'; return; }
  }
  d ??= unpack($('copyText').value); if (!d) { armed = null; $('copySay').textContent = 'Esa copia no está entera. Pega el código o el texto completo.'; return; }
  if (!armed) { armed = d; $('copyGo').textContent = 'Sí, cambiarla'; $('copySay').textContent = `Tiene ${fmtInt(d.coins)} monedas y ${d.open.length} sitios. Sustituye a la partida de este móvil.`; $('copySay').scrollIntoView({ block: 'end' }); return; }
  save(armed); location.reload();
});
$('opts').addEventListener('click', (e) => { const k = e.target.closest('[data-opt]')?.dataset.opt; if (!k) return; data[k] = !data[k]; save(data); sound(); tuneUi(); drawConfig(); if (k === 'fx') sfx.coin(); if (k === 'vibrate') buzz(40); });
click('homeConfig', () => config(home)); click('configBack', () => setBack()); click('again2', learn);
const tuneUi = () => { $('tune').innerHTML = `${icon('note')}Música: ${data.music ? 'sí' : 'no'}`; $('tune').setAttribute('aria-pressed', data.music); };
click('tune', () => { data.music = !data.music; save(data); tuneUi(); });

// ---------- APK de prueba: versión nueva o copia apagada ----------
let hushed = false; // «ahora no» vale hasta cerrar la app
function news(g) {
  if (g.off) {
    endTour();
    if (mode === 'play') setWind(0); mode = 'off'; ending = false; endLesson(); for (const e of document.querySelectorAll('section')) e.hidden = e.id !== 'off'; $('hud').hidden = true;
    $('offText').textContent = g.message || (g.url ? 'Esta versión de prueba ya no funciona. Instala la nueva para seguir jugando.' : 'Esta versión de prueba ya no funciona. ¡Gracias por jugar!'); $('offGo').textContent = g.label || 'Descargar la nueva'; $('offGo').hidden = !g.url; if (g.url) $('offGo').href = g.url; return;
  }
  if (mode === 'off') home();
  const on = g.update && !hushed; $('update').hidden = !on; taken(); $('getUpdate').href = g.url;
}
click('later', () => { hushed = true; $('update').hidden = true; taken(); });

// Botón Atrás de Android: devuelve false cuando toca salir de la app.
window.atras = () => { if (step >= 0) { endTour(); home(); return true; } if (mode === 'home' || mode === 'off') return false; if (mode === 'play') flipPause(); else if (mode === 'shop') shopBack(); else if (mode === 'dress') undress(); else if (mode === 'album') machine(); else if (mode === 'today') todayBack(); else if (mode === 'duel') duelBack(); else if (mode === 'config') setBack(); else if (mode === 'lab') labBack(); else if (mode === 'machine') { if (world.machine.busy) world.machine.skip(); else machineBack(); } else home(); return true; };

sound(); tuneUi(); testUi(); home(); 
// La intro dura lo justo para verse entera, aunque el juego cargue antes
const enter = () => { $('load').classList.add('go'); setTimeout(() => $('load').remove(), 660); };
// En la web, si el navegador aún no deja sonar nada, la intro espera un toque: así se entra al menú con la música puesta
setTimeout(() => {
  if (!BUILD?.web || !data.music || unlock()) return enter();
  $('load').classList.add('wait'); $('enter').hidden = false; $('enter').addEventListener('click', () => { unlock(); $('enter').disabled = true; enter(); }, { once: true });
}, Math.max(0, 1850 - performance.now()));
watch(BUILD, news);
// Versión web: el enlace de un reto lo trae puesto, y en iPhone se explica cómo instalarla antes de empezar
if (BUILD?.web) {
  navigator.serviceWorker?.register('sw.js').catch(() => {});
  const code = new URLSearchParams(location.search).get('reto'); if (code) { history.replaceState(null, '', location.pathname); if (decode(code)) { duel(home); accept(code); } }
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (apple && !app && !data.noTip) { $('install').hidden = false; }
}
click('installOk', () => { data.noTip = true; save(data); $('install').hidden = true; taken(); });
// ---------- Si el móvil se queda sin imagen ----------
// Android puede quitarle la tarjeta gráfica al juego: el marcador sigue y el resto se ve negro. Se para la partida y se espera a que
// vuelva; si no vuelve, el juego se abre de nuevo y las monedas de esa partida se pagan enteras.
let blind = 0, looks = 0;
function reopen() {
  if (mode === 'play' && !lesson && sim.state === 'play') { data.left = sim.safe100 || null; save(data); mode = 'off'; } // `off`: que al cerrar no se apunte otra vez
  location.reload();
}
function waitView() { clearTimeout(blind); $('fix').hidden = false; blind = setTimeout(() => (document.hidden ? waitView() : reopen()), 4000); }
$('view').addEventListener('webglcontextlost', () => { pause(true); waitView(); });
$('view').addEventListener('webglcontextrestored', () => { clearTimeout(blind); $('fix').hidden = true; });
// Por si se queda negro sin avisar: se mira al empezar cada partida, cerca del suelo. Como mucho se reabre una vez cada cinco minutos.
function checkView() {
  if (mode !== 'play' || sim.time < [0.6, 2, 4][looks] || looks > 2 || world.camY > 150 || !$('fix').hidden) return; looks++; if (!world.black) return;
  let at = 0; try { at = +sessionStorage.getItem('salto-negro') || 0; if (Date.now() - at < 3e5) return; sessionStorage.setItem('salto-negro', Date.now()); } catch { return; } reopen();
}
// Inventos: elegir los dos que se llevan
const bits = (art, off = '') => `<svg class="px ${off}" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${art.map((r, y) => [...r].map((c, x) => (c === '.' ? '' : `<path fill="${INK[c]}" d="M${x} ${y}h1v1h-1z"/>`)).join('')).join('')}</svg>`;
let labBack = home;
function lab(back) { if (back) labBack = back; mode = 'lab'; paused = false; clearFx(); show('lab'); drawLab(); }
function drawLab() {
  const kit = kitOf(data), own = mineOf(data), all = Object.values(INVENTOS), next = all.find((v) => !own.includes(v)); $('labN').textContent = `${own.length}/${all.length}`; $('labSay').textContent = kit.length < SLOTS ? 'Elige dos. Valen en todos los sitios y no se pierden.' : 'Llevas dos. Para cambiar, quita uno.';
  $('labList').innerHTML = [...own.map((v) => { const on = kit.includes(v.id); return `<li class="${on ? 'on' : ''}">${bits(v.art)}<span><b>${v.name}</b><small>${v.say}</small></span><button class="slab ${on ? 'done' : ''}" data-inv="${v.id}" aria-pressed="${on}" ${!on && kit.length >= SLOTS ? 'disabled' : ''}>${on ? 'Quitar' : 'Llevar'}</button></li>`; }), next ? `<li class="off">${icon('lock')}<span><b>El siguiente</b><small>Te espera al llegar a ${STAGES[next.at].place}</small></span></li>` : ''].join('');
}
$('labList').addEventListener('click', (e) => { const id = e.target.closest('[data-inv]')?.dataset.inv; if (!id) return; const kit = kitOf(data); data.kit = kit.includes(id) ? kit.filter((k) => k !== id) : [...kit, id].slice(0, SLOTS); save(data); unlock(); sfx.pack(); drawLab(); });
click('toLab', () => lab(() => shop())); click('labBack', () => labBack()); click('arrInv', () => { home(); lab(home); });
click('noteOk', () => { $('note').hidden = true; $('home').classList.remove('noting'); noted?.(); noted = null; taken(); });
for (const t of ['visibilitychange', 'pagehide']) addEventListener(t, () => { if (t === 'pagehide' || document.hidden) { keepLeft(); backup(); } }, true);
if (BUILD?.web) navigator.storage?.persist?.().catch(() => {});
{ const n = payLeft(); if (n) { note(`<b>+${fmtInt(n)} monedas</b>De la partida que se quedó a medias.`); $('homeCoins').textContent = fmtInt(data.coins); } }
once('abre'); if (data.daily?.n >= 2) once('dia2'); if (data.daily?.n >= 7) once('dia7'); if (data.runs) backup();
taken(); sync();
if (online()) askTime((at) => { const off = at - Date.now(); time.off = Math.abs(off) > 3e5 ? off : 0; time.sure = true; roll(data); if (mode === 'today') drawToday(); });
window.juego = { lab, note, keepLeft, backup, once, accept, layers, why, set luck(f) { luck = f; }, finish, today, duel, get foe() { return foe; }, get sim() { return sim; }, get lesson() { return lesson; }, machine, album, pull, learn, dress, data, world, advance, start, home, shop, pause: (p) => { paused = p; } }; // para pruebas
requestAnimationFrame((n) => { last = n; loop(n); });
