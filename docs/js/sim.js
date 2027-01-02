// Simulación pura: sin gráficos ni DOM, para poder probarla sola (tools/mide.mjs).
import { STAGES, UPGRADES, RULES, ZONE, KEEP, holdOf, RIP, WEAR, FIELD, PAD, CRUISE, FALL, CONTACT, TAP, toMetres, toUnits, gravityAt, pull, realSpeed, airUse, coldUse } from './config.js';

export const STEP = 1 / 120;
// Lo que vale cada toque. Los aros de la caída se multiplican por él: caer bien sin botar bien no sirve.
export const TOUCH = { perfect: 1, good: 0.6, early: 0.1, none: 0 };
const BASE = 10, REFILL = 0.5, REFILL_DECAY = 0.6;

// Qué obstáculos salen en cada franja (en metros sobre el punto de salida).
export const HAZARDS = {
  earth: [
    { from: 0, gap: 44, kinds: ['bird', 'bird', 'drone'] },
    { from: 800, gap: 38, kinds: ['balloon', 'bird', 'balloon'] },
    { from: 7e3, gap: 34, kinds: ['plane', 'plane', 'balloon'] },
    { from: 13e3, gap: 33, kinds: ['probe', 'probe', 'meteor'] },
    { from: 42e3, gap: 32, kinds: ['meteor'] },
    { from: 150e3, gap: 30, kinds: ['satellite', 'satellite', 'meteor'] },
  ],
  station: [{ from: 0, gap: 45, kinds: ['junk', 'satellite'] }, { from: 3e6, gap: 40, kinds: ['junk', 'satellite', 'meteor'] }, { from: 40e6, gap: 38, kinds: ['meteor', 'junk'] }],
  moon: [{ from: 0, gap: 45, kinds: ['meteor'] }, { from: 15e3, gap: 45, kinds: ['meteor', 'meteor', 'satellite'] }],
  mars: [{ from: 0, gap: 38, kinds: ['drone', 'meteor'] }, { from: 20e3, gap: 34, kinds: ['meteor', 'satellite'] }, { from: 5e9, gap: 30, kinds: ['meteor'] }],
  jupiter: [{ from: 0, gap: 32, kinds: ['storm', 'storm', 'probe'] }, { from: 100e3, gap: 29, kinds: ['meteor', 'satellite'] }, { from: 2e9, gap: 26, kinds: ['meteor'] }],
  europa: [{ from: 0, gap: 39, kinds: ['ice', 'probe'] }, { from: 100e3, gap: 35, kinds: ['ice', 'satellite', 'meteor'] }, { from: 2e9, gap: 27, kinds: ['meteor'] }],
  saturn: [{ from: 0, gap: 38, kinds: ['storm', 'ice'] }, { from: 100e3, gap: 32, kinds: ['ice', 'ice', 'meteor'] }, { from: 2e9, gap: 31, kinds: ['meteor', 'ice'] }],
  titan: [{ from: 0, gap: 33, kinds: ['drone', 'storm', 'probe'] }, { from: 600e3, gap: 30, kinds: ['ice', 'satellite'] }, { from: 2e9, gap: 27, kinds: ['meteor', 'ice'] }],
  uranus: [{ from: 0, gap: 37, kinds: ['ice', 'storm'] }, { from: 100e3, gap: 32, kinds: ['ice', 'meteor'] }],
  titania: [{ from: 0, gap: 37, kinds: ['meteor', 'drone'] }, { from: 100e3, gap: 32, kinds: ['meteor', 'ice'] }],
  neptune: [{ from: 0, gap: 36, kinds: ['storm', 'storm', 'ice'] }, { from: 100e3, gap: 32, kinds: ['ice', 'meteor', 'satellite'] }],
  triton: [{ from: 0, gap: 41, kinds: ['ice', 'probe'] }, { from: 100e3, gap: 37, kinds: ['ice', 'meteor', 'satellite'] }],
  proxima: [{ from: 0, gap: 38, kinds: ['flare', 'flare', 'probe'] }, { from: 2e9, gap: 34, kinds: ['flare', 'meteor'] }, { from: 1e12, gap: 31, kinds: ['meteor'] }],
  b345: [{ from: 0, gap: 33, kinds: ['ray', 'ray', 'fly'] }, { from: 5e6, gap: 29, kinds: ['meteor', 'ray'] }, { from: 1e12, gap: 28, kinds: ['meteor', 'ufo'] }],
  k72: [{ from: 0, gap: 37, kinds: ['fly', 'fly', 'ray'] }, { from: 5e6, gap: 32, kinds: ['meteor', 'fly'] }, { from: 1e12, gap: 31, kinds: ['meteor', 'ufo'] }],
  t908: [{ from: 0, gap: 37, kinds: ['jelly', 'jelly', 'ray'] }, { from: 5e6, gap: 32, kinds: ['ice', 'jelly'] }, { from: 1e12, gap: 31, kinds: ['ice', 'meteor', 'ufo'] }],
  z1010: [{ from: 0, gap: 40, kinds: ['jelly', 'fly', 'ray'] }, { from: 5e6, gap: 34, kinds: ['meteor', 'jelly'] }, { from: 1e12, gap: 33, kinds: ['ufo', 'meteor'] }],
  v1: [{ from: 0, gap: 44, kinds: ['flare', 'probe', 'flare'] }, { from: 35e9, gap: 41, kinds: ['flare', 'meteor'] }, { from: 1e13, gap: 37, kinds: ['meteor', 'ufo'] }],
  g212: [{ from: 0, gap: 43, kinds: ['shard', 'shard', 'ray'] }, { from: 5e6, gap: 37, kinds: ['shard', 'meteor'] }, { from: 1e12, gap: 36, kinds: ['meteor', 'ufo'] }],
  n640: [{ from: 0, gap: 41, kinds: ['rock', 'fly', 'rock'] }, { from: 5e6, gap: 36, kinds: ['rock', 'meteor'] }, { from: 1e12, gap: 34, kinds: ['meteor', 'ufo'] }],
  romano: [{ from: 0, gap: 36, kinds: ['bolt', 'bolt', 'probe'] }, { from: 30e9, gap: 33, kinds: ['bolt', 'meteor'] }, { from: 1e13, gap: 30, kinds: ['meteor', 'ufo'] }],
  r1500: [{ from: 0, gap: 36, kinds: ['gear', 'drone', 'gear'] }, { from: 5e6, gap: 31, kinds: ['gear', 'satellite'] }, { from: 1e12, gap: 30, kinds: ['meteor', 'ufo'] }],
  q88: [{ from: 0, gap: 36, kinds: ['jelly', 'ray', 'fly'] }, { from: 5e6, gap: 31, kinds: ['jelly', 'meteor'] }, { from: 1e12, gap: 30, kinds: ['ufo', 'meteor'] }],
  agujero: [{ from: 0, gap: 35, kinds: ['rock', 'meteor', 'junk'] }, { from: 1e13, gap: 31, kinds: ['rock', 'meteor'] }, { from: 1e17, gap: 30, kinds: ['ufo', 'meteor'] }],
  c310: [{ from: 0, gap: 36, kinds: ['jelly', 'gear', 'fly'] }, { from: 5e6, gap: 31, kinds: ['meteor', 'jelly'] }, { from: 1e12, gap: 30, kinds: ['meteor', 'ufo'] }],
  d77: [{ from: 0, gap: 36, kinds: ['ray', 'ray', 'rock'] }, { from: 5e6, gap: 31, kinds: ['meteor', 'ray'] }, { from: 1e12, gap: 30, kinds: ['meteor', 'ufo'] }],
  pulsar: [{ from: 0, gap: 37, kinds: ['bolt', 'flare', 'probe'] }, { from: 30e9, gap: 33, kinds: ['bolt', 'meteor'] }, { from: 1e13, gap: 30, kinds: ['meteor', 'ufo'] }],
  f404: [{ from: 0, gap: 36, kinds: ['jelly', 'fly', 'rock'] }, { from: 5e6, gap: 31, kinds: ['jelly', 'meteor'] }, { from: 1e12, gap: 30, kinds: ['ufo', 'meteor'] }],
  p8: [{ from: 0, gap: 36, kinds: ['gear', 'fly', 'drone'] }, { from: 5e6, gap: 31, kinds: ['junk', 'fly'] }, { from: 1e12, gap: 30, kinds: ['meteor', 'ufo'] }],
  m87: [{ from: 0, gap: 35, kinds: ['rock', 'shard', 'junk'] }, { from: 1e14, gap: 31, kinds: ['storm', 'meteor'] }, { from: 1e17, gap: 30, kinds: ['ufo', 'meteor'] }],
};
export const KIND = {
  bird: { r: 0.55, v: 2.4 }, drone: { r: 0.7, v: 3.4 }, balloon: { r: 1.25, v: 0.7 },
  probe: { r: 1.0, v: 0.9 }, plane: { r: 1.0, v: 6, wrap: 9 }, satellite: { r: 0.95, v: 2 }, junk: { r: 0.8, v: 3 }, meteor: { r: 0.8, v: 2.6, vy: -5 },
  storm: { r: 1.0, v: 1.6 }, ice: { r: 0.85, v: 1.8, vy: -3 }, ray: { r: 1.0, v: 2.8 }, fly: { r: 0.65, v: 3.6 }, jelly: { r: 0.9, v: 0.9 }, ufo: { r: 1.0, v: 4.4 }, flare: { r: 0.9, v: 2, vy: 2.5 },
  shard: { r: 0.85, v: 2, vy: -2.5 }, rock: { r: 1.1, v: 1.3 }, bolt: { r: 0.85, v: 2.4, vy: 2.5 }, gear: { r: 1.0, v: 3 },
};

// Tres maneras de estorbar: empujar a un lado, frenar en seco o rasgar el traje.
const PUSH = ['bird', 'plane', 'storm', 'ray', 'fly', 'jelly', 'balloon'], TEAR = ['meteor', 'ice', 'shard', 'flare', 'bolt'];
export const familyOf = (kind) => (PUSH.includes(kind) ? 'push' : TEAR.includes(kind) ? 'tear' : 'brake');
const EDGE = FIELD + 0.3; // hasta dónde puede llevarte un empujón
const LOW = 0.25; // por debajo de esto de aire o calor, aguantar tiene premio si luego bajas a tiempo

export class Sim {
  constructor(levels, stageId = 'earth', rng = Math.random, help = 0, kit = []) {
    this.stage = STAGES[stageId];
    this.rng = rng;
    const R = this.rule = { ...RULES[stageId] }, has = this.has = (id) => kit.includes(id); this.used = new Set(); // inventos.js
    if (has('iman')) R.magnet = Math.max(R.magnet ?? 0, 2.2); if (has('paracaidas')) R.soft = Math.min(R.soft ?? FALL, 50); if (has('radar')) R.turbo = (R.turbo ?? 1) * 1.7;
    if (has('botas')) R.slip = 1.3; if (has('ancla')) { if (R.wind) R.wind /= 2; if (R.slide) R.slide /= 2; }
    this.risk = 0; this.hits = 0; this.nailed = 0; this.keep = has('hucha') ? 0.8 : KEEP;
    this.help = help; // ayuda si alguien se atasca con todo comprado: más recargas y menos obstáculos
    this.pad = 0; this.rings = 0; this.turbo = 0; this.zone = 0; this.wind = 0;
    this.levels = levels;
    const up = UPGRADES[stageId];
    this.cap = up.tramp.values[levels.tramp];
    this.gain = 14 + this.cap * (this.stage.cruise ? 0.57 : 0.45); // unos cinco botes buenos para llegar al tope del trampolín
    this.airTime = up.o2.values[levels.o2] * (1 + 0.09 * help);
    this.coldTime = up.cold.values[levels.cold] * (1 + 0.09 * help);
    this.hold = holdOf(stageId, levels.cold) * this.stage.goalU; this.hold0 = this.hold; // hasta dónde aguanta la presión el traje
    this.state = 'play';
    this.phase = 'down';
    this.u = 9; this.vy = this.stage.g < 1 ? -3 : 0; // donde casi no hay gravedad, empieza ya cayendo
    this.x = 0; this.tx = 0; this.vx = 0;
    this.power = 9; this.apex = 9; this.maxU = 0;
    this.air = 1; this.heat = 1;
    this.coins = 0; this.combo = 0; this.bounces = 0;
    this.tapErr = null; this.contact = 0; this.safe = 0;
    this.cause = null; this.time = 0;
    this.events = [];
    this.objs = [];
    this.things = []; // piezas que faltan por coger aquí: { n, u } (objetos.js)
    this.resetSky();
  }

  get metres() { return toMetres(this.stage, this.u); }
  get maxMetres() { return this.stage.baseM + toMetres(this.stage, this.maxU); }
  get speed() { return realSpeed(this.stage, this.metres, toMetres(this.stage, this.apex), this.phase === 'down'); }
  emit(type, data) { this.events.push({ type, ...data }); }

  steer(dx) { this.tx = Math.max(-FIELD, Math.min(FIELD, this.tx + dx)); }

  // Segundos hasta tocar la lona (Infinity si aún queda mucho).
  eta() {
    if (this.phase !== 'down' || this.u > 60) return Infinity;
    let { u, vy } = this, t = 0;
    while (u > 0 && t < 3) {
      vy = this.fallSpeed(vy, u, 1 / 60);
      u += vy / 60; t += 1 / 60;
    }
    return Math.max(0, t + (u < 0 ? -u / vy : 0));
  }
  fallSpeed(vy, u, dt) { return Math.max(vy - gravityAt(this.stage, u) * dt, -Math.min(this.rule.soft ?? FALL, CRUISE + 0.6 * u)); }

  tap() {
    if (this.state !== 'play' || this.tapErr !== null) return false;
    if (this.phase === 'contact') this.tapErr = this.contact * 0.7;
    else {
      const e = this.eta();
      if (e > TAP.early) return false;
      this.tapErr = e;
    }
    this.emit('tap', { err: this.tapErr });
    return true;
  }

  // Un toque «pronto» que enseguida se desliza era para moverse, no para botar.
  untap() { if (this.phase === 'down' && this.tapErr > TAP.good) this.tapErr = null; }

  get top() { return (this.stage.cruise ?? CRUISE) * (1 + 0.04 * Math.min(12, this.zone)); } // velocidad de subida
  // Monedas que quedan después de morir o de bajar. Lo que gastas con el depósito casi vacío suma un tanto por ciento (`risk`), que solo se cobra si no mueres.
  get safe100() { return Math.round(this.coins * (1 + this.risk / 100)); }
  get kept() { return this.state === 'dead' && this.cause !== 'down' ? Math.ceil(this.coins * this.keep) : this.safe100; }
  use(id) { if (!this.has(id) || this.used.has(id)) return false; this.used.add(id); this.emit('gadget', { id }); return true; } // los de una vez por partida

  // Aros de la caída: uno cada segundo escaso, en zigzag y acabando sobre la lona
  hoops() {
    this.rings = 0; if (this.lesson || this.apex < 40) return; const R = this.rng;
    let u = this.apex - 14, x = this.x, v = 20, n = 0; const list = [];
    while (u > 26) {
      v = Math.min(this.rule.soft ?? FALL, CRUISE + 0.6 * u, v + 60); x = Math.max(-3.4, Math.min(3.4, x + (R() < 0.5 ? -1 : 1) * (1.2 + R() * 1.7))); if (u < 60) x *= 0.6;
      list.push({ t: 'ring', x, y: u, r: this.has('aros') ? 1.5 : 0.95, i: n++ }); u -= v * 0.8 / (this.rule.many ?? 1);
    }
    this.objs.push(...list); this.hoopN = n;
  }

  // Terminar la partida cuando quieras, con lo que lleves.
  leave() { if (this.state === 'play') this.die('down'); }

  // Dejar de subir antes de tiempo. Solo en el tutorial.
  drop() {
    if (this.state !== 'play' || this.phase !== 'up' || this.brake) return;
    this.brake = true;
    this.power *= 0.92;
  }

  // Lo que llena una recarga. Con los tanques enormes de los sitios lejanos tiene tope en segundos, para que el salto no se eternice.
  boost(secs) { return (this.stage.cruise ? Math.min(0.25, 25 / secs) : 0.25) * (this.has('pila') ? 1.6 : 1); }

  step() {
    if (this.state !== 'play') return;
    const dt = STEP, s = this.stage;
    this.time += dt;
    if (this.safe > 0) this.safe -= dt;

    // Inercia: para moverse de lado hay que acelerar y frenar. Con aire te apoyas
    // en él; en el vacío solo empujan los pequeños propulsores del traje.
    const R = this.rule, push = (s.hasAir && this.u < 256 ? 95 : 65) * (R.slip ?? 1);
    if (R.slide) { const p = this.pad; this.pad = R.slide * Math.sin(this.time * 6.283 / R.per); if (this.phase === 'contact') { this.x += this.pad - p; this.tx += this.pad - p; } }
    // El viento no sopla pegado a la lona, para que acertar al caer dependa de ti
    this.wind = R.wind && !this.lesson && this.phase !== 'contact' ? R.wind * (R.gust ? Math.sin(this.time * 6.283 / R.gust) : 1) * Math.min(1, Math.max(0, (this.u - 25) / 40)) : 0;
    if (this.wind) this.steer(this.wind * dt);
    const want = Math.max(-14, Math.min(14, (this.tx - this.x) * 9));
    this.ax = Math.max(-push, Math.min(push, (want - this.vx) * 16));
    this.vx += this.ax * dt;
    this.x += this.vx * dt;
    if (Math.abs(this.x) > EDGE) { this.x = Math.sign(this.x) * EDGE; this.vx = 0; } // un golpe no te saca de la pantalla

    if (this.phase === 'contact') {
      this.contact += dt;
      if (this.contact >= CONTACT) this.launch();
      return;
    }
    if (this.phase === 'up') {
      // Solo frena la gravedad: la energía del salto decide la altura máxima.
      const g = gravityAt(s, this.u);
      if (this.turbo > 0 && !this.brake) { this.turbo -= dt; this.vy = this.turbo > 0 ? this.top * 1.8 : this.top; }
      if (this.brake) this.vy -= Math.max(40, g) * dt;
      else if (this.vy ** 2 / 2 >= pull(s, this.apex) - pull(s, this.u)) this.vy -= g * dt;
      if (this.vy <= 0) { this.phase = 'down'; this.vy = 0; this.brake = false; this.apex = this.u; this.turbo = 0; this.hoops(); this.emit('apex'); }
    } else {
      this.vy = this.fallSpeed(this.vy, this.u, dt);
    }
    this.u += this.vy * dt;
    if (this.u > this.maxU && this.bounces > 0) this.maxU = this.u;

    const m = this.metres;
    const a = airUse(this.stage, m), c = coldUse(this.stage, m) * (R.pulse ? 1 + R.pulse * Math.sin(this.time * 1.25) : 1);
    const thrift = this.has('termo'), was = Math.min(this.air, this.heat); this.air -= a * dt / this.airTime * (thrift && this.air < LOW ? 0.6 : 1);
    this.heat -= c * dt / this.coldTime * (thrift && this.heat < LOW ? 0.6 : 1);
    // Por encima de lo que aguanta el traje, se rompe: la barra entera se va en lo que se tarda en subir un trozo corto.
    const torn = this.u > this.hold && this.phase === 'up' && !this.lesson; if (torn) this.heat -= dt * (s.cruise ?? CRUISE) / (RIP * s.goalU);
    if (torn && !this.torn) this.emit('torn'); this.torn = torn;
    // Cuanto más vacío, más deprisa crece: del 25 % al 5 % suma más de un 60 %
    const now = Math.min(this.air, this.heat); if (now < LOW && now < was && !this.lesson && this.bounces) { const r = this.risk; this.risk = Math.min(100, r + (was - now) * (this.has('honda') ? 1.5 : 1) * (now < LOW / 2 ? 500 : 200)); if (Math.floor(this.risk / 10) > Math.floor(r / 10)) this.emit('risk', { n: Math.floor(this.risk / 10) * 10 }); }
    if ((this.air <= 0 || this.heat <= 0) && this.use('reserva')) { this.air = Math.max(0.25, this.air); this.heat = Math.max(0.25, this.heat); }
    if (this.air <= 0) return this.die('air');
    if (this.heat <= 0) return this.die(this.torn ? 'torn' : 'cold');

    if (this.stage.next && this.u >= this.stage.goalU) {
      this.maxU = this.stage.goalU;
      this.state = 'arrived';
      return this.emit('arrived');
    }

    // Más allá del último sitio el salto ya no acaba: cada tramo es un sitio nuevo, con más obstáculos
    if (!s.next && this.phase === 'up' && this.u >= s.goalU + this.zone * ZONE) {
      if (!this.zone) { this.hold = this.hold0 = this.apex = this.power = this.cap = Infinity; }
      this.zone++; this.coins += 5; this.emit('zone', { n: this.zone });
    }

    this.fill(this.u + 34);
    this.collide(dt);

    if (this.phase === 'down' && this.u <= 0) {
      this.u = 0;
      if (Math.abs(this.x - this.pad) > PAD) { if (!this.lesson && !this.use('cuerda')) return this.die('fall'); this.x = this.tx = (this.lesson ? 0 : this.pad) + Math.sign(this.x - this.pad) * 1.8; this.vx = 0; }
      this.phase = 'contact'; this.contact = 0;
      this.impact = Math.min(1, 0.35 + this.power / 200);
      if (this.has('parche')) this.hold = Math.min(this.hold0, this.hold + WEAR * 0.6 * this.stage.goalU);
      // Cada bote recarga algo menos que el anterior: así ninguna partida es eterna.
      const refill = (this.stage.cruise ? Math.min(REFILL, 75 / this.airTime) : REFILL) * (REFILL_DECAY + 0.03 * this.help) ** this.bounces;
      this.air = Math.min(1, this.air + refill);
      this.heat = Math.min(1, this.heat + refill);
      this.emit('touch');
    }
  }

  launch() {
    const e = this.tapErr;
    let q = 'none', worth = 0, next = Math.max(BASE, this.power * 0.7);
    if (e !== null) {
      q = e <= TAP.perfect * (this.has('metronomo') ? 1.4 : 1) ? 'perfect' : e <= TAP.good ? 'good' : 'early';
      next = this.power + this.gain * (worth = q === 'early' && this.has('colchon') ? 0.5 : TOUCH[q]);
    }
    const rings = this.rings; next += this.gain * 0.14 * Math.min(8, rings) * worth; this.rings = 0; // los aros de la caída empujan el bote
    this.combo = q === 'perfect' ? this.combo + 1 : 0; if (q === 'perfect') this.nailed++;
    if (!this.bounces && this.has('arranque')) next += this.gain * 1.2;
    // Racha: cada tres clavados seguidos, monedas y un bote más fuerte que sale con turbo
    const every = this.has('racha') ? 2 : 3, streak = !this.lesson && this.combo > 0 && this.combo % every === 0; if (streak) { this.coins += this.has('marcador') ? 10 : 5; next += this.gain * 0.4; }
    this.power = this.apex = Math.min(this.cap, next);
    this.vy = Math.min(this.top, Math.sqrt(2 * pull(this.stage, this.apex)));
    this.phase = 'up'; this.tapErr = null; this.brake = false;
    if (!this.lesson && this.apex > 60 && (streak || (q === 'perfect' && this.has('propulsor')))) this.turbo = 0.9;
    if (this.has('burbuja')) this.safe = 3;
    this.bounces++;
    this.resetSky();
    this.emit('launch', { q, rings, combo: this.combo, streak, every, capped: next >= this.cap });
  }

  die(cause) {
    this.cause = cause;
    this.state = 'dead';
    this.emit('dead', { cause });
  }

  resetSky() {
    this.objs.length = 0;
    // Las monedas de abajo salen una vez por partida: luego solo donde se gasta aire o a una altura nueva. Así no se pueden sacar sin fin con botes bajos.
    const low = this.maxU < 9 ? 0 : Math.min(this.maxU + 3, Math.max(this.stage.hasAir ? toUnits(this.stage, 800) : 60, this.maxU * 0.3));
    this.coinY = Math.max(9, low) + this.rng() * 12;
    this.hazY = 24 + this.rng() * 16;
    this.packY = toUnits(this.stage, this.stage.hasAir ? 9e3 : 200) + this.rng() * 30;
    this.lane = 0; this.turboY = 45 + this.rng() * 25;
    for (const { n, u } of this.things) this.objs.push({ t: 'thing', n, x: (this.rng() < 0.5 ? -1 : 1) * (1.6 + this.rng() * 2), y: u, r: 0.9 });
  }

  // Crea lo que hay por encima hasta la altura `top`.
  fill(top) {
    const s = this.stage, R = this.rng;
    if (this.phase !== 'up') return;
    top = Math.min(top, this.apex + 3);
    while (this.coinY < top) {
      const y = this.coinY;
      const to = (R() * 2 - 1) * 3.6, n = this.has('filon') ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1), e = t * t * (3 - 2 * t);
        this.objs.push({ t: 'coin', x: this.lane + (to - this.lane) * e, y: y + i * 1.6, r: 0.5 });
      }
      this.lane = to;
      this.coinY += n * 1.6 + (34 + R() * 22) * (s.hasAir ? 0.38 : 0.68 * Math.min(1, s.goalU / 900)); // en los viajes cortos van más juntas: en todos los sitios se sacan parecidas
    }
    while (this.hazY < top) {
      const y = this.hazY, m = toMetres(s, y);
      const z = HAZARDS[s.id].findLast((h) => m >= h.from);
      const t = z.kinds[Math.floor(R() * z.kinds.length)], k = KIND[t];
      const dir = R() < 0.5 ? -1 : 1, calm = this.has('tregua') ? 0.55 : 1, wall = Math.abs(this.x) > 3.7 && R() < 0.5; // quien sube pegado al borde también tiene que esquivar
      this.objs.push({ t, x: wall ? Math.sign(this.x) * (FIELD - R() * 0.7) : (R() * 2 - 1) * 3.8, y: y + (k.vy ? 6 : 0), r: k.r, vx: dir * k.v * (1 + 0.2 * s.hard) * (0.8 + R() * 0.4) * (wall ? 0.12 : 1) * calm, vy: (k.vy || 0) * calm, wrap: k.wrap, bad: true, seed: R(), burn: s.hasAir && m < 130e3 });
      this.hazY += z.gap * (s.cruise ? s.goalU / 500 : 1) * (0.75 + R() * 0.5) * (1.15 + 0.28 * this.help) * Math.max(0.45, 0.93 ** this.zone) / (1 + 0.16 * s.hard); // viaje más largo y rápido: obstáculos más separados
    }
    while (this.turboY < top) {
      if (this.turboY < this.apex - 40) this.objs.push({ t: 'turbo', x: (R() * 2 - 1) * 3.3, y: this.turboY, r: 0.8 }); // cerca del final del salto no serviría
      this.turboY += (85 + R() * 45) * (s.cruise ? s.goalU / 600 : 1) / (this.rule.turbo ?? 1);
    }
    while (this.packY < top) {
      this.objs.push({ t: R() < 0.55 ? 'air' : 'heat', x: (R() * 2 - 1) * 3.5, y: this.packY, r: 0.85 });
      this.packY += (95 + R() * 30) / (1 + 0.15 * this.help) * (1 + 0.09 * this.zone) * (1 + 0.1 * s.hard);
    }
  }

  collide(dt) {
    const cy = this.u + 0.9, pull = this.rule.magnet;
    for (const o of this.objs) {
      if (o.gone) continue;
      const dy = o.y - cy;
      if (dy > 26 || dy < -26) continue;
      if (pull && !o.bad && o.t !== 'ring' && Math.abs(dy) < 6 && Math.abs(o.x - this.x) < pull) o.x += (this.x - o.x) * Math.min(1, dt * 7);
      if (o.vx) {
        o.x += o.vx * dt; o.y += o.vy * dt;
        const lim = o.wrap ?? FIELD;
        if (o.wrap) { if (Math.abs(o.x) > lim) o.x = -Math.sign(o.vx) * lim; }
        else if (Math.abs(o.x) > lim) { o.x = Math.sign(o.x) * lim; o.vx = -Math.sign(o.x) * Math.abs(o.vx); }
      }
      if (o.t === 'ring' && this.phase !== 'down') continue;
      const dx = o.x - this.x, reach = o.bad ? o.r + (this.has('agil') ? 0.26 : 0.42) : o.r + 0.75;
      if (dx * dx + dy * dy > reach * reach) continue;
      if (o.bad) {
        if (this.phase !== 'up' || this.safe > 0 || this.lesson || (this.turbo > 0 && this.has('capa'))) continue;
        o.gone = true; this.safe = 1; if (this.use('escudo')) continue;
        const f = familyOf(o.t), away = -Math.sign(dx || 1), far = f === 'push' ? 4 : 1.6, wear = WEAR * (this.has('coraza') ? 0.5 : 1) * this.stage.goalU; this.hits++; if (!this.has('chicle')) this.combo = 0;
        this.vx = away * (f === 'push' ? 16 : 9); this.tx = Math.max(-FIELD, Math.min(FIELD, this.x + away * far)); this.turbo = 0;
        // Empujar te saca del carril y corta algo el salto; frenar acaba la subida y gasta aire; rasgar desgasta el traje hasta la siguiente partida
        if (f === 'push') { this.power *= 0.95; this.apex = Math.max(this.u + 6, this.apex * 0.93); this.vy = Math.min(this.vy, this.top * 0.6); this.hold -= wear * 0.5; }
        else if (f === 'brake') { this.brake = true; this.vy = Math.min(this.vy, 8); this.power *= 0.9; this.hold -= wear * 0.5; if (airUse(this.stage, this.metres) > 0) { this.air = Math.max(0.05, this.air - 0.12); this.heat = Math.max(0.05, this.heat - 0.12); } }
        else { this.power *= 0.95; this.apex = Math.max(this.u + 6, this.apex * 0.93); this.hold -= wear * 2; this.heat = Math.max(0.05, this.heat - 0.12); }
        this.emit('hit', { kind: o.t, family: f, x: o.x, y: o.y });
      } else {
        o.gone = true;
        if (o.t === 'thing') { this.things = this.things.filter((p) => p.n !== o.n); this.emit('thing', { n: o.n, x: o.x, y: o.y }); }
        else if (o.t === 'ring') { this.rings += this.rule.ring ?? 1; this.coins += this.has('monedero') ? 2 : 1; this.emit('ring', { n: this.rings, i: o.i, x: o.x, y: o.y }); }
        else if (o.t === 'turbo') { if (this.phase === 'up') { this.turbo = 1.5; if (this.has('dinamo')) { this.air = Math.min(1, this.air + this.boost(this.airTime) * 0.4); this.heat = Math.min(1, this.heat + this.boost(this.coldTime) * 0.4); } this.emit('turbo', { x: o.x, y: o.y }); } }
        else if (o.t === 'coin') { this.coins++; this.emit('coin', { x: o.x, y: o.y }); }
        else {
          if (o.t === 'air') this.air = Math.min(1, this.air + this.boost(this.airTime));
          else this.heat = Math.min(1, this.heat + this.boost(this.coldTime));
          this.emit('pack', { kind: o.t, x: o.x, y: o.y });
        }
      }
    }
  }
}
