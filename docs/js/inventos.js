// Inventos: uno por sitio, al llegar por primera vez. Son para siempre y valen en todos los sitios, pero solo se llevan dos a la vez.
// Lo que hace cada uno está en sim.js (`has` y `use`). `at`: el sitio que lo da.
import { ORDER } from './config.js';
export const SLOTS = 2;
const L = (id, name, say, art) => ({ id, name, say, art });
const LIST = [
  L('iman', 'Imán de bolsillo', 'Lo que brilla viene hacia ti', ['xx....xx', 'oo....oo', 'xx....xx', 'xx....xx', 'xx....xx', 'xxx..xxx', '.xxxxxx.', '..xxxx..']),
  L('escudo', 'Escudo', 'El primer golpe de cada partida no te hace nada', ['xxxxxxxx', 'xxxooxxx', 'xxxooxxx', 'xoooooox', 'xxxooxxx', '.xxooxx.', '..xxxx..', '...xx...']),
  L('propulsor', 'Propulsor', 'Cada bote clavado arranca con turbo', ['...xx...', '..xxxx..', '..xxxx..', '.xxxxxx.', '.x.xx.x.', '...oo...', '..oooo..', '...oo...']),
  L('cuerda', 'Cuerda elástica', 'Si caes fuera de la lona, te devuelve. Una vez por partida', ['x......x', '.x....x.', '..xxxx..', '...xx...', '..xoox..', '.xoooox.', '.xoooox.', '..xxxx..']),
  L('reserva', 'Reserva', 'Si te quedas a cero, te da un último respiro. Una vez por partida', ['..xxxx..', '...xx...', '.xxxxxx.', '.x....x.', '.x....x.', '.xoooox.', '.xoooox.', '.xxxxxx.']),
  L('metronomo', 'Metrónomo', 'Es más fácil clavar el bote', ['...xx.o.', '..x.xo..', '..x.ox..', '.x.o..x.', '.x.o..x.', '.xxxxxx.', 'xxxxxxxx', 'xxxxxxxx']),
  L('aros', 'Aros anchos', 'Los aros de la caída son más grandes', ['..xxxx..', '.x....x.', 'x..oo..x', 'x.o..o.x', 'x.o..o.x', 'x..oo..x', '.x....x.', '..xxxx..']),
  L('paracaidas', 'Paracaídas', 'Caes más despacio y ves venir los aros', ['..xxxx..', '.xoxxox.', 'xxoxxoxx', 'x.x..x.x', '.x.xx.x.', '..xoox..', '...oo...', '...oo...']),
  L('hucha', 'Hucha', 'Al perder, salvas el 80 % de las monedas', ['........', '..xoox..', '.xxxxxxx', 'xxxxxx.x', 'xxxxxxxx', '.xxxxxx.', '.xx..xx.', '.xx..xx.']),
  L('botas', 'Botas de agarre', 'Te mueves más deprisa y nada resbala', ['.xxx....', '.xxx....', '.xxx....', '.xxxx...', '.xxxxxx.', '.xxxxxxx', 'oooooooo', 'o.o.o.o.']),
  L('ancla', 'Ancla', 'El viento y la lona se mueven la mitad', ['...xx...', '..x..x..', '...xx...', '.xxxxxx.', '...xx...', 'x..xx..x', 'xx.xx.xx', '.xxxxxx.']),
  L('parche', 'Parches', 'Cada bote arregla un poco el traje', ['.xx..xx.', 'xxxxxxxx', 'xxoooxxx', 'xxoxoxxx', 'xxoooxxx', 'xxxxxxxx', '.xx..xx.', '........']),
  L('pila', 'Pila doble', 'Las recargas de aire y calor llenan más', ['...xx...', '.xxxxxx.', '.x....x.', '.xoooox.', '.x....x.', '.xoooox.', '.xoooox.', '.xxxxxx.']),
  L('radar', 'Radar de turbos', 'Salen más turbos', ['x.......', 'xx....o.', 'xxx..o..', 'xxxxo...', '.xxxxx..', '..xxxxx.', '...xx...', '.xxxxxx.']),
  L('tregua', 'Tregua', 'Los obstáculos van más despacio', ['..xxxx..', '.x.oo.x.', 'x..oo..x', 'x..oo..x', 'x..ooo.x', 'x......x', '.x....x.', '..xxxx..']),
  L('monedero', 'Monedero', 'Cada aro da dos monedas', ['..x..x..', '...xx...', '.xxxxxx.', 'xxxooxxx', 'xxoxxxxx', 'xxxooxxx', 'xxxxxxxx', '.xxxxxx.']),
  L('arranque', 'Arranque', 'El primer bote ya te lanza alto', ['....oo..', '...oo...', '..oo....', '.ooooo..', '...oo...', '..oo....', '.xo.....', 'xxxxxxxx']),
  L('burbuja', 'Burbuja', 'Al salir de la lona, unos segundos sin golpes', ['..xxxx..', '.x....x.', 'x.oo...x', 'x.o....x', 'x......x', 'x......x', '.x....x.', '..xxxx..']),
  L('colchon', 'Colchón', 'Tocar pronto casi no te penaliza', ['........', '........', 'xxxxxxxx', 'xoxoxoxo', 'xxxxxxxx', 'oxoxoxox', 'xxxxxxxx', '.x....x.']),
  L('termo', 'Termo', 'Con poco aire o calor, gastas menos', ['..oooo..', '..oooo..', '.xxxxxx.', '.xxxxxx.', '.xooxxx.', '.xooxxx.', '.xxxxxx.', '.xxxxxx.']),
  L('agil', 'Traje ceñido', 'Pasas más cerca sin que te den', ['...oo...', '...oo...', '..xxxx..', '...xx...', '...xx...', '...xx...', '..x..x..', '..x..x..']),
  L('filon', 'Filón', 'Las filas traen una moneda más', ['......oo', '......oo', '....oo..', '....oo..', '..oo....', '..oo....', 'oo......', 'oo......']),
  L('racha', 'Racha corta', 'El premio llega con dos clavados, no con tres', ['...o....', '...oo...', '..ooo.o.', '.oooooo.', '.ooxxoo.', 'ooxxxxoo', '.oxxxxo.', '..xxxx..']),
  L('chicle', 'Chicle', 'Un golpe ya no te corta la racha', ['..oooo..', '.oxoooo.', 'oxoooooo', 'oooooooo', 'oooooooo', '.oooooo.', '..oooo..', '..x..x..']),
  L('coraza', 'Coraza de dino', 'Los golpes gastan la mitad de traje', ['...oo...', '..oxxo..', '.oxxxxo.', 'oxxxxxxo', 'xxxxxxxx', '.xxxxxx.', '.xx..xx.', '.oo..oo.']),
  L('dinamo', 'Dinamo', 'Cada turbo te da también aire y calor', ['.xxxxxx.', 'x......x', 'x..oo..x', 'x.oo...x', 'x.ooo..x', 'x...oo.x', 'x..oo..x', '.xxxxxx.']),
  L('capa', 'Capa fantasma', 'Con el turbo, atraviesas los obstáculos', ['..xxxx..', '.xxxxxx.', '.xoxxox.', '.xoxxox.', '.xxxxxx.', '.xxxxxx.', '.xxxxxx.', '.x.xx.x.']),
  L('marcador', 'Marcador', 'El premio de la racha da el doble de monedas', ['xxxxxxxx', 'x......x', 'x.o..o.x', 'x.ooo..x', 'x..ooo.x', 'x.o..o.x', 'x......x', 'xxxxxxxx']),
  L('honda', 'Honda', 'El extra por bajar a tiempo crece más deprisa', ['x......x', 'x.oooo.x', 'x.oooo.x', '.x.oo.x.', '..x..x..', '...xx...', '...xx...', '...xx...']),
];
export const INVENTOS = Object.fromEntries(LIST.map((v, i) => [v.id, { ...v, at: ORDER[i + 1] }]));
export const inventOf = (place) => Object.values(INVENTOS).find((v) => v.at === place);
export const mineOf = (data) => Object.values(INVENTOS).filter((v) => data.open.includes(v.at)); // van con los sitios abiertos: valen también para partidas de antes
export const kitOf = (data) => data.kit.filter((id) => data.open.includes(INVENTOS[id]?.at)).slice(0, SLOTS);
