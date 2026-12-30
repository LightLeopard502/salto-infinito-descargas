// Reglas y números del juego. Los sitios van en orden: para añadir otro planeta se pone
// otra entrada al final de STAGES (o de EXO) y la anterior apunta a ella con `next`.

// Física: los primeros 20 m van a escala real (1 unidad = 1 metro, tiempo real,
// gravedad real). Más arriba el viaje se ve acelerado: cada unidad "u" vale cada
// vez más metros, porque un salto real a la Luna duraría días.
export const REAL = 20;
function solveK(units, metres) {
  let lo = 4, hi = 400;
  for (let i = 0; i < 80; i++) {
    const k = (lo + hi) / 2;
    if (k * (Math.exp(units / k) - 1) > metres) lo = k; else hi = k;
  }
  return (lo + hi) / 2;
}

export const ISS_M = 408e3;
export const MOON_M = 384.4e6;
export const MARS_M = 225e9;  // distancia media Tierra-Marte, aproximada
const LY = 9.461e15;            // un año luz
const JUP_M = 550e9;          // de Marte a Júpiter, aproximada

export const STAGES = {
  earth: {
    id: 'earth', name: 'Patio', place: 'el patio', goal: 'la estación', goalName: 'Estación', next: 'station',
    goalU: 312, metres: ISS_M, baseM: 0, g: 9.81, warp: 3, GM: 3.986e14, R: 6.371e6, hasAir: true,
  },
  // Estación giratoria: el giro crea media gravedad terrestre sobre la cubierta.
  station: {
    id: 'station', name: 'Estación', place: 'la estación', goal: 'la Luna', goalName: 'Luna', next: 'moon', arrive: '¡La estación!', tempC: -120,
    goalU: 460, metres: MOON_M - ISS_M, baseM: ISS_M, g: 4.9, warp: 5, GM: 3.986e14, R: 6.779e6, hasAir: false,
  },
  moon: {
    id: 'moon', name: 'Luna', place: 'la Luna', goal: 'Marte', goalName: 'Marte', next: 'mars', arrive: '¡La Luna!', tempC: -150,
    goalU: 640, metres: MARS_M, baseM: MOON_M, g: 1.62, warp: 14, GM: 4.905e12, R: 1.7374e6, hasAir: false,
  },
  mars: {
    id: 'mars', name: 'Marte', place: 'Marte', goal: 'Júpiter', goalName: 'Júpiter', next: 'jupiter', arrive: '¡Marte!', tempC: -63,
    goalU: 760, cruise: 24, metres: JUP_M, baseM: MARS_M, g: 3.71, warp: 7, GM: 4.283e13, R: 3.39e6, hasAir: false,
  },
  // Los gigantes no tienen suelo: se salta desde una plataforma que flota sobre las nubes.
  // Gravedad y temperatura, las reales a la altura de las nubes.
  jupiter: {
    id: 'jupiter', name: 'Júpiter', place: 'Júpiter', goal: 'Europa', goalName: 'Europa', next: 'europa', arrive: '¡Júpiter!', tempC: -108,
    goalU: 800, cruise: 24, metres: 600e6, baseM: 775e9, g: 24.79, warp: 1.05, GM: 1.267e17, R: 6.99e7, hasAir: false,
  },
  // Lunas en las que se para, con su gravedad real. En las más ligeras (`w0`) el viaje se acelera desde más abajo.
  europa: {
    id: 'europa', name: 'Europa', place: 'Europa', goal: 'Saturno', goalName: 'Saturno', next: 'saturn', arrive: '¡Luna Europa!', tempC: -170,
    goalU: 600, cruise: 24, metres: 655e9, baseM: 775.6e9, g: 1.31, warp: 18, GM: 3.203e12, R: 1.561e6, hasAir: false,
  },
  saturn: {
    id: 'saturn', name: 'Saturno', place: 'Saturno', goal: 'Titán', goalName: 'Titán', next: 'titan', arrive: '¡Saturno!', tempC: -139,
    goalU: 830, cruise: 24, metres: 1.16e9, baseM: 1.43e12, g: 10.44, warp: 2.5, GM: 3.793e16, R: 5.82e7, hasAir: false,
  },
  titan: {
    id: 'titan', name: 'Titán', place: 'Titán', goal: 'Urano', goalName: 'Urano', next: 'uranus', arrive: '¡Luna Titán!', tempC: -179,
    goalU: 615, cruise: 24, metres: 1.44e12, baseM: 1.4312e12, g: 1.35, warp: 18, GM: 8.978e12, R: 2.575e6, hasAir: false,
  },
  uranus: {
    id: 'uranus', name: 'Urano', place: 'Urano', goal: 'Titania', goalName: 'Titania', next: 'titania', arrive: '¡Urano!', tempC: -197,
    goalU: 860, cruise: 24, metres: 410e6, baseM: 2.87e12, g: 8.87, warp: 2.9, GM: 5.794e15, R: 2.536e7, hasAir: false,
  },
  titania: {
    id: 'titania', name: 'Titania', place: 'Titania', goal: 'Neptuno', goalName: 'Neptuno', next: 'neptune', arrive: '¡Luna Titania!', tempC: -203,
    goalU: 630, cruise: 24, metres: 1.63e12, baseM: 2.8704e12, g: 0.37, warp: 62, w0: 2, GM: 2.27e11, R: 7.88e5, hasAir: false,
  },
  neptune: {
    id: 'neptune', name: 'Neptuno', place: 'Neptuno', goal: 'Tritón', goalName: 'Tritón', next: 'triton', arrive: '¡Neptuno!', tempC: -201,
    goalU: 890, cruise: 24, metres: 330e6, baseM: 4.5e12, g: 11.15, warp: 2.3, GM: 6.837e15, R: 2.462e7, hasAir: false,
  },
  triton: {
    id: 'triton', name: 'Tritón', place: 'Tritón', goal: 'la estrella Próxima', goalName: 'Próxima', next: 'proxima', arrive: '¡Luna Tritón!', tempC: -235,
    goalU: 645, cruise: 24, metres: 4.2 * LY, baseM: 4.5003e12, g: 0.78, warp: 30, w0: 2, GM: 1.428e12, R: 1.353e6, hasAir: false,
  },
  // Próxima Centauri, la estrella más cercana al Sol. La plataforma flota a 900.000 km de su centro, donde la gravedad
  // ya se aguanta (20 m/s²). `hot`: aquí la barra del traje es de frescor y lo que mata es el calor.
  proxima: {
    id: 'proxima', name: 'Próxima', place: 'Próxima', goal: 'B-345', goalName: 'B-345', next: 'b345', arrive: '¡Una estrella!', tempC: 455, hot: true,
    goalU: 700, cruise: 24, metres: 6.8 * LY, baseM: 4.2 * LY, g: 20, warp: 1.3, GM: 1.62e19, R: 9e8, hasAir: false,
  },
};
// Lo que hay más allá: planetas inventados, todos con vida, y tres astros reales (la cefeida con la que Hubble midió
// Andrómeda, la estrella de Romano y el agujero negro del Sombrero). `ly`: años luz hasta el siguiente.
// En los reales, `g` es la gravedad de verdad a la altura de la plataforma.
const EXO = [
  { id: 'b345', name: 'B-345', g: 7.6, tempC: -70, ly: 28 }, { id: 'k72', name: 'K-72', g: 12.4, tempC: -45, ly: 2.5e6 },
  { id: 't908', name: 'T-908', g: 5.2, tempC: -120, ly: 9e3 }, { id: 'z1010', name: 'Z-1010', g: 3.1, tempC: -90, ly: 21e3 },
  { id: 'v1', name: 'M31-V1', place: 'la estrella M31-V1', arrive: '¡Estrella M31-V1!', g: 0.87, w0: 2, GM: 1.06e21, R: 3.5e10, tempC: 480, hot: true, goalU: 780, ly: 750e3 },
  { id: 'g212', name: 'G-212', g: 6.4, tempC: -80, ly: 6e3 }, { id: 'n640', name: 'N-640', g: 4.3, tempC: -60, ly: 12e3 },
  { id: 'romano', name: 'Romano', place: 'la estrella de Romano', arrive: '¡Estrella de Romano!', g: 9.5, GM: 8e21, R: 2.9e10, tempC: 640, hot: true, goalU: 800, ly: 29e6 },
  { id: 'r1500', name: 'R-1500', g: 11.2, tempC: -100, ly: 14e3 }, { id: 'q88', name: 'Q-88', g: 2.6, tempC: -160, ly: 25e3 },
  { id: 'agujero', name: 'Agujero negro', place: 'el agujero negro', arrive: '¡Agujero negro!', g: 15, GM: 1.33e29, R: 9.4e13, tempC: -210, ly: 8e6 },
];
const LAST = 'X-2200'; // adonde apunta el último; aún no se puede llegar
let far = 11 * LY;
EXO.forEach(({ id, name, g, ly, ...o }, i) => {
  const nx = EXO[i + 1], R = 7e6;
  STAGES[id] = { id, name, place: name, goal: nx ? nx.place ?? nx.name : LAST, goalName: nx ? nx.name : LAST, next: nx ? nx.id : null, arrive: `¡${name}!`, goalU: 920 + Math.min(i, 5) * 22, cruise: 24, metres: ly * LY, baseM: far, g, warp: 26 / g, GM: g * R * R, R, hasAir: false, ...o };
  far += ly * LY;
});
// Galaxias de la Ruta, con sus sitios en orden. `ly`: a cuántos años luz está cada una de la nuestra.
export const GALAXIES = [
  { id: 'via', name: 'Vía Láctea', ly: 0, groups: [['Sistema Solar', ['earth', 'station', 'moon', 'mars', 'jupiter', 'europa', 'saturn', 'titan', 'uranus', 'titania', 'neptune', 'triton']], ['Otras estrellas', ['proxima', 'b345', 'k72']]] },
  { id: 'andromeda', name: 'Andrómeda', ly: 2.5e6, groups: [['', ['t908', 'z1010', 'v1']]] },
  { id: 'triangulo', name: 'Triángulo', ly: 2.7e6, groups: [['', ['g212', 'n640', 'romano']]] },
  { id: 'sombrero', name: 'Sombrero', ly: 31e6, groups: [['', ['r1500', 'q88', 'agujero']]] },
];
for (const G of GALAXIES) { G.stops = G.groups.flatMap((g) => g[1]); for (const id of G.stops) STAGES[id].gal = G.id; }
const TYPE = { earth: 'Tu casa', station: 'Estación espacial', moon: 'Luna', europa: 'Luna', titan: 'Luna', titania: 'Luna', triton: 'Luna', agujero: 'Agujero negro' };
export const typeOf = (s) => TYPE[s.id] ?? (s.hot ? 'Estrella' : 'Planeta');
export const galaxyDist = (G) => (G.ly ? `A ${fmt(G.ly * LY)}` : 'Nuestra galaxia');
for (const s of Object.values(STAGES)) s.k = solveK(s.goalU - REAL, s.metres - REAL);

export const toMetres = (s, u) => u <= REAL ? Math.max(0, u) : REAL + s.k * (Math.exp((u - REAL) / s.k) - 1);
export const toUnits = (s, m) => m <= REAL ? m : REAL + s.k * Math.log((m - REAL) / s.k + 1);

// Gravedad que se nota en el juego: la real abajo y, por encima de los 20 m,
// la misma vista a cámara rápida (`warp`). pull() es su integral (energía por kilo).
const W0 = REAL, W1 = 90;
export function gravityAt(s, u) {
  const w = s.w0 ?? W0, t = Math.min(1, Math.max(0, (u - w) / (W1 - w)));
  return s.g * (1 + (s.warp - 1) * t);
}
export function pull(s, u) {
  const w = s.w0 ?? W0, L = W1 - w, a = Math.min(Math.max(0, u - w), L);
  return s.g * (u + (s.warp - 1) * (a * a / (2 * L) + Math.max(0, u - W1)));
}

// Velocidad real (m/s) a la altura h en un salto que llega como mucho a la altura H.
// La gravedad se debilita al alejarse; al caer, el aire frena (velocidad terminal).
export function realSpeed(s, h, H, falling) {
  const v = Math.sqrt(Math.max(0, 2 * s.GM * (1 / (s.R + h) - 1 / (s.R + Math.max(h, H)))));
  return falling && s.hasAir ? Math.min(v, 55 * Math.exp(Math.min(h, 4e5) / 14800)) : v;
}

export const FIELD = 4.4;        // hasta dónde se mueve el personaje a los lados
export const PAD = 2.5;          // medio ancho del trampolín (con margen)
export const CRUISE = 20;        // velocidad máxima de subida (`cruise` la cambia en los sitios lejanos)
export const FALL = 75;          // velocidad máxima de caída
export const CONTACT = 0.28;     // segundos hundido en la lona (medio ciclo de un muelle)
export const TAP = { early: 0.42, good: 0.23, perfect: 0.1 };

// Mejoras de cada planeta. En cada uno se monta un trampolín nuevo y se empieza de cero;
// el nivel 0 de traje y oxígeno es el mejor del planeta anterior.
const T_STA = [32, 42, 54, 70, 90, 120], T_MOON = [36, 50, 70, 100, 145, 210], T_MARS = [44, 60, 84, 114, 156, 212]
  , T_JUP = [46, 63, 88, 120, 164, 223], T_SAT = [48, 66, 92, 124, 170, 232], T_URA = [50, 68, 95, 129, 177, 240], T_NEP = [52, 70, 98, 134, 183, 248], T_EX1 = [53, 73, 102, 138, 189, 257], T_EX2 = [55, 75, 105, 142, 195, 265], T_EX3 = [57, 77, 108, 147, 201, 273], T_EX4 = [58, 80, 112, 152, 207, 282], T_EX5 = [59, 82, 115, 156, 212, 289], T_EX6 = [60, 84, 118, 160, 217, 296], T_EX7 = [61, 86, 121, 164, 222, 303], T_EX8 = [62, 88, 124, 168, 227, 310], T_EX9 = [63, 90, 127, 172, 232, 317];
// Las lunas son paradas más cortas que los planetas: menos altura, menos segundos y precios más bajos.
const T_EUR = [35, 48, 67, 91, 125, 170], T_TIT = [36, 50, 69, 94, 129, 175], T_TIA = [37, 51, 71, 97, 133, 180], T_TRI = [38, 52, 73, 99, 136, 185]
  , T_SUN = [19, 60, 86, 118, 158, 215], T_SUNA = [41, 57, 80, 109, 148, 200]; // sin el primer traje solar casi no se aguanta
export const TITLES = { tramp: 'Trampolín', cold: 'Traje', o2: 'Oxígeno' };
export const UPGRADES = {
  earth: {
    tramp: { names: ['Trampolín del jardín', 'Muelles nuevos', 'Muelles de acero', 'Lona de competición', 'Muelles de titanio', 'Trampolín cohete'], values: [110, 150, 195, 240, 285, 325], costs: [20, 45, 85, 135, 200] },
    cold: { names: ['Camiseta', 'Sudadera', 'Abrigo y gorro', 'Mono térmico', 'Traje espacial', 'Traje orbital'], values: [5, 9, 14, 20, 28, 38], costs: [15, 35, 65, 105, 155] },
    o2: { names: ['A pulmón', 'Botella pequeña', 'Mascarilla y botella', 'Casco con aire', 'Doble tanque', 'Reciclador de aire'], values: [4, 7, 11, 16, 23, 32], costs: [15, 35, 65, 105, 155] },
  },
  station: {
    tramp: { names: ['Trampolín orbital', 'Anclajes magnéticos', 'Lona de kapton', 'Muelles de aleación', 'Alas solares', 'Lanzador de carga'], values: [125, 190, 265, 340, 410, 475], costs: [40, 80, 130, 195, 280] },
    cold: { names: ['Traje orbital', 'Capa reflectante', 'Botas magnéticas', 'Traje de paseo espacial', 'Escudo solar', 'Traje lunar'], values: T_STA, costs: [30, 60, 100, 150, 210] },
    o2: { names: ['Reciclador de aire', 'Cartucho de repuesto', 'Tanque de la estación', 'Mochila de maniobra', 'Compresor doble', 'Reciclador lunar'], values: T_STA, costs: [30, 60, 100, 150, 210] },
  },
  moon: {
    tramp: { names: ['Trampolín lunar', 'Patas telescópicas', 'Lona de kevlar', 'Muelles de tungsteno', 'Paneles solares', 'Catapulta magnética'], values: [130, 220, 330, 460, 640, 840], costs: [55, 105, 170, 245, 350] },
    cold: { names: ['Traje lunar', 'Forro de aerogel', 'Guantes calefactados', 'Blindaje térmico', 'Traje con calefactor', 'Traje interplanetario'], values: T_MOON, costs: [42, 77, 125, 190, 265] },
    o2: { names: ['Reciclador lunar', 'Filtros dobles', 'Tanque de titanio', 'Generador de oxígeno', 'Invernadero portátil', 'Soporte vital'], values: T_MOON, costs: [42, 77, 125, 190, 265] },
  },
  mars: {
    tramp: { names: ['Trampolín marciano', 'Anclajes de roca', 'Lona de grafeno', 'Muelles de plasma', 'Motor iónico', 'Lanzadera roja'], values: [140, 240, 360, 490, 669, 882], costs: [105, 185, 290, 420, 570] },
    cold: { names: ['Traje interplanetario', 'Capa antipolvo', 'Malla de grafeno', 'Coraza marciana', 'Núcleo caliente', 'Traje joviano'], values: T_MARS, costs: [80, 140, 215, 310, 430] },
    o2: { names: ['Soporte vital', 'Extractor de CO2', 'Algas de oxígeno', 'Tanque criogénico', 'Reactor de aire', 'Pulmón infinito'], values: T_MARS, costs: [80, 140, 215, 310, 430] },
  },
  jupiter: {
    tramp: { names: ['Plataforma joviana', 'Muelles antigravedad', 'Lona de presión', 'Turbinas de viento', 'Bobina magnética', 'Cañón de tormenta'], values: [150, 255, 380, 520, 704, 928], costs: [110, 195, 305, 445, 605] },
    cold: { names: ['Traje joviano', 'Coraza de presión', 'Botas de plomo', 'Escudo de radiación', 'Exoesqueleto', 'Traje joviano sellado'], values: T_JUP, costs: [85, 150, 230, 330, 455] },
    o2: { names: ['Pulmón infinito', 'Filtro de amoniaco', 'Tanque de hidrógeno', 'Respirador a presión', 'Turbina de aire', 'Burbuja a presión'], values: T_JUP, costs: [85, 150, 230, 330, 455] },
  },
  europa: {
    tramp: { names: ['Trampolín de hielo', 'Clavos de anclaje', 'Lona impermeable', 'Muelles de sal', 'Bomba de agua', 'Chorro de géiser'], values: [115, 190, 285, 390, 528, 696], costs: [70, 125, 195, 280, 385] },
    cold: { names: ['Traje joviano sellado', 'Botas de crampones', 'Forro polar doble', 'Coraza de hielo', 'Calefactor de géiser', 'Traje de los anillos'], values: T_EUR, costs: [55, 95, 145, 205, 290] },
    o2: { names: ['Burbuja a presión', 'Filtro de sal', 'Taladro de hielo', 'Separador de agua', 'Tanque submarino', 'Bodega de aire'], values: T_EUR, costs: [55, 95, 145, 205, 290] },
  },
  saturn: {
    tramp: { names: ['Plataforma dorada', 'Muelles de hielo', 'Lona de helio', 'Aro giratorio', 'Anillo impulsor', 'Honda de Saturno'], values: [155, 265, 395, 540, 730, 963], costs: [120, 205, 325, 470, 640] },
    cold: { names: ['Traje de los anillos', 'Capa de polvo de hielo', 'Forro de helio', 'Armadura dorada', 'Calefactor nuclear', 'Traje de niebla'], values: T_SAT, costs: [90, 155, 240, 345, 480] },
    o2: { names: ['Bodega de aire', 'Botella de helio', 'Fundidor de hielo', 'Tanque anillado', 'Jardín flotante', 'Respirador de niebla'], values: T_SAT, costs: [90, 155, 240, 345, 480] },
  },
  titan: {
    tramp: { names: ['Trampolín de la orilla', 'Flotadores', 'Lona encerada', 'Muelles de dunas', 'Motor de metano', 'Catapulta de niebla'], values: [118, 195, 292, 400, 541, 714], costs: [75, 130, 205, 295, 405] },
    cold: { names: ['Traje de niebla', 'Impermeable de metano', 'Escafandra naranja', 'Forro de resina', 'Estufa de gas', 'Traje de hielo'], values: T_TIT, costs: [57, 100, 150, 215, 305] },
    o2: { names: ['Respirador de niebla', 'Filtro de nitrógeno', 'Vela de oxígeno', 'Depósito flotante', 'Destilador de lago', 'Granja de aire'], values: T_TIT, costs: [57, 100, 150, 215, 305] },
  },
  uranus: {
    tramp: { names: ['Plataforma helada', 'Patas de cristal', 'Lona de diamante', 'Muelles de metano', 'Quemador de metano', 'Lanzador polar'], values: [160, 275, 410, 560, 757, 998], costs: [125, 220, 340, 495, 675] },
    cold: { names: ['Traje de hielo', 'Doble capa polar', 'Piel de cristal', 'Traje de diamante', 'Estufa de plasma', 'Traje de cañón'], values: T_URA, costs: [95, 165, 255, 365, 505] },
    o2: { names: ['Granja de aire', 'Filtro de metano', 'Tanque polar', 'Destilador de hielo', 'Cámara de aire azul', 'Mochila de altura'], values: T_URA, costs: [95, 165, 255, 365, 505] },
  },
  titania: {
    tramp: { names: ['Trampolín del cañón', 'Pitones de roca', 'Lona de escalada', 'Cables tensores', 'Muelles de basalto', 'Tirachinas gigante'], values: [121, 200, 299, 410, 555, 731], costs: [80, 140, 215, 315, 430] },
    cold: { names: ['Traje de cañón', 'Arnés forrado', 'Capa de escarcha', 'Coraza de roca', 'Brasero portátil', 'Traje abisal'], values: T_TIA, costs: [60, 105, 160, 230, 320] },
    o2: { names: ['Mochila de altura', 'Botella de escalada', 'Hielo triturado', 'Tanque de cañón', 'Horno de hielo', 'Atmósfera portátil'], values: T_TIA, costs: [60, 105, 160, 230, 320] },
  },
  neptune: {
    tramp: { names: ['Plataforma azul', 'Anclas de tormenta', 'Lona supersónica', 'Muelles de fusión', 'Reactor de fusión', 'Ojo del huracán'], values: [165, 285, 430, 585, 783, 1032], costs: [130, 230, 360, 520, 705] },
    cold: { names: ['Traje abisal', 'Capa cortaviento', 'Coraza azul', 'Traje de fusión', 'Escudo estelar', 'Traje de nitrógeno'], values: T_NEP, costs: [100, 175, 265, 385, 535] },
    o2: { names: ['Atmósfera portátil', 'Turbina de viento', 'Tanque de fusión', 'Reciclador azul', 'Generador estelar', 'Aire comprimido'], values: T_NEP, costs: [100, 175, 265, 385, 535] },
  },
  triton: {
    tramp: { names: ['Trampolín rosado', 'Anclas de hielo', 'Lona de escarcha', 'Muelles criogénicos', 'Propulsor de nitrógeno', 'Salto interestelar'], values: [124, 205, 306, 420, 568, 748], costs: [83, 147, 230, 330, 450] },
    cold: { names: ['Traje de nitrógeno', 'Capa rosada', 'Botas de púas', 'Escudo de géiser', 'Núcleo de fusión', 'Traje de largo viaje'], values: T_TRI, costs: [63, 110, 170, 245, 340] },
    o2: { names: ['Aire comprimido', 'Doble válvula', 'Trampa de gases', 'Tanque de géiser', 'Reciclador de fusión', 'Aire de largo viaje'], values: T_TRI, costs: [63, 110, 170, 245, 340] },
  },
  proxima: { // el traje es lo más caro del juego: es lo que separa de achicharrarse
    tramp: { names: ['Trampolín cerámico', 'Muelles ignífugos', 'Lona de amianto', 'Patas de wolframio', 'Vela solar', 'Cañón de plasma'], values: [140, 225, 335, 460, 625, 815], costs: [90, 160, 250, 360, 490] },
    cold: { names: ['Traje de largo viaje', 'Traje solar', 'Espejo de oro', 'Coraza cerámica', 'Circuito de hielo', 'Traje interestelar'], values: T_SUN, costs: [300, 420, 540, 660, 780] },
    o2: { names: ['Aire de largo viaje', 'Botella refrigerada', 'Filtro de ceniza', 'Tanque de espejo', 'Aire líquido', 'Aire interestelar'], values: T_SUNA, costs: [70, 120, 185, 265, 370] },
  },
  b345: {
    tramp: { names: ['Trampolín de lianas', 'Muelles de raíz', 'Lona de seda viva', 'Brotes elásticos', 'Savia explosiva', 'Flor catapulta'], values: [170, 295, 445, 605, 810, 1067], costs: [135, 240, 375, 545, 740] },
    cold: { names: ['Traje interestelar', 'Corteza', 'Piel de hongo', 'Traje de savia', 'Armadura de semilla', 'Simbionte'], values: T_EX1, costs: [105, 180, 280, 405, 560] },
    o2: { names: ['Aire interestelar', 'Hoja que respira', 'Vaina de aire', 'Pulmón vegetal', 'Colmena de aire', 'Bosque a la espalda'], values: T_EX1, costs: [105, 180, 280, 405, 560] },
  },
  k72: {
    tramp: { names: ['Trampolín de hueso', 'Tendones de gusano', 'Lona de escamas', 'Garras de anclaje', 'Corazón de lava', 'Géiser'], values: [175, 305, 460, 625, 836, 1102], costs: [145, 250, 395, 570, 775] },
    cold: { names: ['Simbionte', 'Capa de escamas', 'Caparazón', 'Traje de magma', 'Coraza de ámbar', 'Traje de coral'], values: T_EX2, costs: [110, 190, 290, 420, 585] },
    o2: { names: ['Bosque a la espalda', 'Branquias secas', 'Saco de aire', 'Larva respiradora', 'Burbuja de ámbar', 'Branquias'], values: T_EX2, costs: [110, 190, 290, 420, 585] },
  },
  t908: {
    tramp: { names: ['Trampolín de coral', 'Muelles de tentáculo', 'Lona de medusa', 'Ventosas gigantes', 'Corriente eléctrica', 'Lomo de ballena'], values: [180, 315, 475, 645, 862, 1137], costs: [150, 265, 410, 595, 810] },
    cold: { names: ['Traje de coral', 'Piel de anguila', 'Coraza de nácar', 'Traje de medusa', 'Escamas eléctricas', 'Traje de espora'], values: T_EX3, costs: [115, 200, 305, 440, 610] },
    o2: { names: ['Branquias', 'Burbuja doble', 'Concha de aire', 'Medusa respiradora', 'Bomba de marea', 'Nube de esporas'], values: T_EX3, costs: [115, 200, 305, 440, 610] },
  },
  z1010: {
    tramp: { names: ['Trampolín de setas', 'Tallos dobles', 'Sombrero elástico', 'Esporas a presión', 'Mente colmena', 'Portal vivo'], values: [185, 325, 490, 665, 857, 1070], costs: [155, 275, 430, 620, 845] },
    cold: { names: ['Traje de espora', 'Capa de micelio', 'Coraza de seta', 'Traje luminoso', 'Manto de la colmena', 'Traje eterno'], values: T_EX4, costs: [120, 205, 320, 460, 635] },
    o2: { names: ['Nube de esporas', 'Filtro de micelio', 'Seta de aire', 'Pulmón de colmena', 'Niebla dulce', 'Aliento eterno'], values: T_EX4, costs: [120, 205, 320, 460, 635] },
  },
  v1: {
    tramp: { names: ['Trampolín de Hubble', 'Muelles de cuarzo', 'Lona reflectante', 'Trípode gigante', 'Lente de fuego', 'Pulso de cefeida'], values: [145, 235, 350, 482, 655, 860], costs: [105, 185, 290, 415, 565] },
    cold: { names: ['Traje eterno', 'Traje de cuarzo', 'Capa de espejos', 'Coraza dorada', 'Nevera portátil', 'Traje de Andrómeda'], values: T_SUN, costs: [340, 470, 600, 740, 880] },
    o2: { names: ['Aliento eterno', 'Aire filtrado', 'Tanque de cuarzo', 'Bobina helada', 'Aire pulsante', 'Aire de Andrómeda'], values: T_SUNA, costs: [80, 140, 210, 300, 420] },
  },
  g212: {
    tramp: { names: ['Trampolín de cristal', 'Muelles de amatista', 'Lona tallada', 'Diapasones', 'Prisma cargado', 'Nota perfecta'], values: [188, 332, 502, 680, 865, 1080], costs: [165, 290, 455, 655, 890] },
    cold: { names: ['Traje de Andrómeda', 'Forro de geoda', 'Escamas de cristal', 'Traje de amatista', 'Prisma caliente', 'Traje de prisma'], values: T_EX5, costs: [125, 215, 335, 485, 670] },
    o2: { names: ['Aire de Andrómeda', 'Polvo de cristal', 'Geoda de aire', 'Órgano de cristal', 'Tanque tallado', 'Aire de prisma'], values: T_EX5, costs: [125, 215, 335, 485, 670] },
  },
  n640: {
    tramp: { names: ['Trampolín de pradera', 'Patas de zancudo', 'Lona de hierba', 'Rocas flotantes', 'Cuerdas de nube', 'Isla voladora'], values: [191, 338, 512, 692, 880, 1100], costs: [175, 305, 475, 685, 930] },
    cold: { names: ['Traje de prisma', 'Poncho de lana', 'Plumón dorado', 'Traje de nube', 'Manta de zancudo', 'Traje de cúpula'], values: T_EX6, costs: [130, 225, 350, 505, 700] },
    o2: { names: ['Aire de prisma', 'Brisa en bote', 'Molinillo', 'Calabaza de aire', 'Nube atada', 'Aire de cúpula'], values: T_EX6, costs: [130, 225, 350, 505, 700] },
  },
  romano: {
    tramp: { names: ['Trampolín de zafiro', 'Muelles de osmio', 'Lona de zafiro', 'Pararrayos', 'Condensador azul', 'Erupción azul'], values: [150, 245, 365, 502, 682, 895], costs: [120, 210, 325, 465, 635] },
    cold: { names: ['Traje de cúpula', 'Traje de zafiro', 'Doble cúpula', 'Coraza de osmio', 'Río helado', 'Traje intergaláctico'], values: T_SUN, costs: [380, 520, 670, 820, 980] },
    o2: { names: ['Aire de cúpula', 'Botella de zafiro', 'Filtro azul', 'Tanque blindado', 'Aire glacial', 'Aire intergaláctico'], values: T_SUNA, costs: [90, 155, 235, 335, 470] },
  },
  r1500: {
    tramp: { names: ['Trampolín de cuerda', 'Engranajes', 'Lona de malla', 'Pistones', 'Caldera', 'Gran resorte'], values: [195, 346, 524, 708, 900, 1125], costs: [190, 330, 515, 740, 1005] },
    cold: { names: ['Traje intergaláctico', 'Chapa remachada', 'Forro de cobre', 'Armadura a vapor', 'Caldera de bolsillo', 'Traje de relojero'], values: T_EX7, costs: [140, 240, 375, 540, 750] },
    o2: { names: ['Aire intergaláctico', 'Fuelle', 'Válvula de latón', 'Tanque remachado', 'Pulmón mecánico', 'Aire de relojero'], values: T_EX7, costs: [140, 240, 375, 540, 750] },
  },
  q88: {
    tramp: { names: ['Trampolín de farolas', 'Muelles de neón', 'Lona de luciérnaga', 'Raíces de luz', 'Relámpago frío', 'Aurora'], values: [198, 352, 534, 722, 918, 1145], costs: [200, 350, 545, 785, 1065] },
    cold: { names: ['Traje de relojero', 'Capa nocturna', 'Piel de luciérnaga', 'Traje de neón', 'Manto de aurora', 'Traje sin fondo'], values: T_EX8, costs: [145, 255, 395, 570, 790] },
    o2: { names: ['Aire de relojero', 'Farolillo de aire', 'Alga luminosa', 'Burbuja de neón', 'Respiro nocturno', 'Aire sin fondo'], values: T_EX8, costs: [145, 255, 395, 570, 790] },
  },
  agujero: {
    tramp: { names: ['Trampolín anclado', 'Cadenas dobles', 'Lona de neutrones', 'Freno del tiempo', 'Honda orbital', 'Horizonte de sucesos'], values: [202, 350, 520, 700, 870, 1000], costs: [215, 375, 585, 840, 1140] },
    cold: { names: ['Traje sin fondo', 'Botas de ancla', 'Traje de gravitones', 'Coraza de neutrones', 'Escudo del disco', 'Traje imposible'], values: T_EX9, costs: [155, 270, 420, 610, 845] },
    o2: { names: ['Aire sin fondo', 'Aire comprimido x9', 'Tanque de plomo', 'Bucle de aire', 'Reloj de aire', 'Aire imposible'], values: T_EX9, costs: [155, 270, 420, 610, 845] },
  },
};
// Los saltos duran menos que cuando se pusieron estos precios y dan menos monedas: se cobra el 70 %, de cinco en cinco.
for (const U of Object.values(UPGRADES)) for (const u of Object.values(U)) u.costs = u.costs.map((c) => Math.round(c * 0.7 / 5) * 5);
// En los sitios lejanos cada bote recupera menos (sim.js), y a cambio el último nivel llega más lejos.
for (const [id, U] of Object.entries(UPGRADES)) if (STAGES[id].cruise) {
  const top = (u, k) => { u.values = u.values.map((v, i) => (i === 5 ? Math.round(v * k) : v)); };
  top(U.tramp, 1.12); if (!STAGES[id].hot) { top(U.cold, 1.2); top(U.o2, 1.2); }
}
export const ORDER = Object.keys(STAGES);
export const MAX_LEVEL = 5;

const ramp = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));

// Gasto por segundo (1 = normal). Por debajo de cierta altura se recupera.
export function airUse(stage, m) {
  if (!stage.hasAir) return m > 2 ? 1 : 0;
  return ramp(m, 2500, 9000);
}
export function coldUse(stage, m) {
  if (stage.hot) return m > 2 ? 1.25 - 0.4 * ramp(m, 1e8, 1e11) : 0; // cuanto más lejos de la estrella, menos quema
  if (!stage.hasAir) return m > 2 ? 1 : 0;
  if (m < 8) return 0;
  return 0.2 + 0.8 * ramp(m, 300, 8000) + 0.35 * ramp(m, 50e3, 70e3) * (1 - ramp(m, 90e3, 120e3));
}

export const LANDMARKS = {
  earth: [
    [30, 'Por encima de los tejados'], [300, 'Más alto que la Torre Eiffel'],
    [2e3, 'Entre las nubes: empieza el frío'], [3.5e3, 'Falta el aire'],
    [8849, 'A la altura del Everest'], [11e3, 'Aquí vuelan los aviones'],
    [30e3, 'Estratosfera'], [100e3, 'Línea de Kármán: estás en el espacio'],
    [300e3, 'La estación, justo encima'],
  ],
  station: [
    [100, 'Fuera de la estación'], [2e6, 'Fin de la órbita baja'], [20e6, 'Satélites GPS'],
    [35.4e6, 'Órbita geoestacionaria'], [150e6, 'Casi a mitad de camino'], [280e6, 'La Luna ya está cerca'],
  ],
  moon: [
    [100, 'Gravedad lunar'], [10e3, 'Sales de la Luna'], [1e6, 'Espacio profundo'],
    [30e6, 'Rumbo a Marte'], [1e9, 'A mitad de la nada'], [50e9, 'Marte ya está cerca'],
  ],
  mars: [
    [100, 'Polvo rojo'], [21.9e3, 'Más alto que el monte Olimpo'], [6e6, 'La luna Fobos'],
    [20e6, 'La luna Deimos'], [1e9, 'Espacio profundo'], [200e9, 'Cinturón de asteroides'],
  ],
  jupiter: [
    [100, 'Sobre las nubes de Júpiter'], [5e3, 'Se ve la Gran Mancha Roja'], [30e6, 'Fuera de las nubes'], [350e6, 'La luna Ío y sus volcanes'],
  ],
  europa: [
    [100, 'Sobre el hielo de Europa'], [200e3, 'Sobre los chorros'], [400e6, 'La luna Ganimedes'], [1.2e9, 'La luna Calisto'],
    [50e9, 'Espacio profundo'], [400e9, 'Saturno ya está cerca'],
  ],
  saturn: [
    [100, 'Nubes doradas'], [7e6, 'Empiezan los anillos'], [80e6, 'Fin de los anillos'], [180e6, 'La luna Encélado'], [800e6, 'Titán ya está cerca'],
  ],
  titan: [
    [100, 'Niebla naranja'], [600e3, 'Por encima de la niebla'], [2.3e9, 'La luna Jápeto'], [100e9, 'Espacio profundo'], [900e9, 'Urano ya está cerca'],
  ],
  uranus: [
    [100, 'Nubes de metano'], [26e6, 'El anillo de Urano'], [104e6, 'La luna Miranda'], [300e6, 'Titania ya está cerca'],
  ],
  titania: [
    [100, 'Asomas del cañón'], [147e6, 'La luna Oberón'], [100e9, 'El Sol es un punto'], [1.1e12, 'Neptuno ya está cerca'],
  ],
  neptune: [
    [100, 'Los vientos más rápidos'], [1e6, 'Fuera de la tormenta'], [92e6, 'La luna Proteo'], [250e6, 'Tritón ya está cerca'],
  ],
  triton: [
    [100, 'Hielo rosado'], [8e3, 'Sobre los géiseres'], [1e9, 'Adiós, Neptuno'], [1.4e12, 'Cinturón de Kuiper'],
    [13.5e12, 'Fin del viento solar'], [0.5 * LY, 'Nube de Oort'], [2 * LY, 'Entre dos estrellas'], [4 * LY, 'Empieza a hacer calor'],
  ],
  proxima: [
    [100, 'Mar de plasma: aquí mata el calor'], [2e9, 'Fuera de la corona'], [6.4e9, 'El planeta Próxima b'], [1e13, 'Adiós, estrella'], [3 * LY, 'Entre dos estrellas'],
  ],
  b345: [[100, 'La selva despierta'], [20e3, 'Algo vuela ahí arriba'], [1e9, 'Adiós, B-345'], [1e13, 'Fin de su sistema'], [10 * LY, 'Estrellas desconocidas']],
  k72: [[100, 'Los gusanos te miran'], [20e3, 'Sobre las dunas'], [1e9, 'Adiós, K-72'], [1e13, 'La estrella roja se apaga'], [2e3 * LY, 'Sales de la Vía Láctea'], [150e3 * LY, 'Entre dos galaxias'], [1.5e6 * LY, 'Andrómeda ya está cerca']],
  t908: [[100, 'Mar sin fondo'], [20e3, 'Medusas del cielo'], [1e9, 'Adiós, T-908'], [1e13, 'Fin de su sistema'], [600 * LY, 'Brazo de Andrómeda']],
  z1010: [[100, 'Esporas en el aire'], [20e3, 'La colmena te sigue'], [1e9, 'Adiós, Z-1010'], [1e13, 'Fin de su sistema'], [2e3 * LY, 'Anillo de polvo'], [15e3 * LY, 'Empieza a hacer calor']],
  v1: [[100, 'La estrella que late'], [35e9, 'Fuera de la corona'], [1e13, 'Adiós, estrella'], [3e3 * LY, 'Sales de Andrómeda'], [100e3 * LY, 'Entre dos galaxias'], [500e3 * LY, 'Triángulo ya está cerca']],
  g212: [[100, 'Todo suena a cristal'], [20e3, 'Sobre las agujas'], [1e9, 'Adiós, G-212'], [1e13, 'Fin de su sistema'], [500 * LY, 'Nube donde nacen estrellas']],
  n640: [[100, 'Entre islas que flotan'], [20e3, 'Sobre los zancudos'], [1e9, 'Adiós, N-640'], [1e13, 'Fin de su sistema'], [1e3 * LY, 'Brazo de Triángulo'], [8e3 * LY, 'Empieza a hacer calor']],
  romano: [[100, 'Un millón de soles'], [30e9, 'Fuera de la corona'], [1e13, 'Adiós, estrella'], [3e3 * LY, 'Sales de Triángulo'], [500e3 * LY, 'El gran vacío'], [15e6 * LY, 'Sombrero ya está cerca']],
  r1500: [[100, 'Alguien da cuerda'], [20e3, 'Sobre las chimeneas'], [1e9, 'Adiós, R-1500'], [1e13, 'Fin de su sistema'], [1e3 * LY, 'La franja de polvo']],
  q88: [[100, 'Aquí nunca amanece'], [20e3, 'Se apagan las farolas'], [1e9, 'Adiós, Q-88'], [1e13, 'Fin de su sistema'], [2e3 * LY, 'Todo gira más deprisa'], [17e3 * LY, 'Algo muy grande delante']],
  agujero: [[100, 'Aquí el tiempo va lento'], [1e13, 'Escapas del disco'], [1e15, 'La luz se dobla'], [5e3 * LY, 'Sales del Sombrero'], [500e3 * LY, 'Entre galaxias'], [4e6 * LY, 'Nadie ha llegado aquí']],
};

// Lunas que se ven al pasar, a la altura a la que quedan sobre el punto de salida.
export const FLYBY = {
  mars: [['fobos', 6e6], ['deimos', 20e6]], jupiter: [['io', 350e6]], europa: [['ganimedes', 400e6], ['calisto', 1.2e9]], saturn: [['encelado', 180e6]], titan: [['japeto', 2.3e9]],
  uranus: [['miranda', 104e6]], titania: [['oberon', 147e6]], neptune: [['proteo', 92e6]], proxima: [['proximab', 6.4e9]],
};

const nf = (d) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: 'always' });
const n0 = nf(0), n1 = nf(1);
export function fmt(m) {
  if (m < 1000) return `${n0.format(Math.floor(m))} m`;
  if (m < 99950) return `${n1.format(m / 1000)} km`;
  if (m >= 1e6 * LY) { const v = m / LY / 1e6; return `${(v < 100 && Math.abs(v - Math.round(v)) > 0.05 ? n1 : n0).format(v)} mill. años luz`; }
  if (m >= LY / 10) return `${(m < 100 * LY && Math.abs(m / LY - Math.round(m / LY)) > 0.05 ? n1 : n0).format(m / LY)} años luz`;
  if (m >= 1e9) return `${(m < 1e11 ? n1 : n0).format(m / 1e9)} mill. km`;
  return `${n0.format(Math.floor(m / 1000))} km`;
}
// Gravedad de un sitio, para leerla: en m/s² y comparada con la de la Tierra.
const n2 = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 }), times = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
export const gravityText = (s) => `Gravedad ${n2.format(s.g)} m/s²`;
export function gravityVs(s) {
  const k = s.g / STAGES.earth.g; if (s.id === 'earth') return 'La de casa';
  if (Math.abs(k - 1) < 0.15) return 'Casi como en la Tierra'; const x = k > 1 ? k : 1 / k, t = times.format(x < 10 ? x : Math.round(x));
  return `${t} ${t === '1' ? 'vez' : 'veces'} ${k > 1 ? 'la' : 'menos que la'} de la Tierra`;
}
export const fmtInt = (n) => n0.format(n);
