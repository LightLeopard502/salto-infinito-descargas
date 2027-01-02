// Retos entre amigos sin servidor: el récord viaja dentro de un código corto, por ejemplo JOSE-7K3QX2.
// El orden de PLACES va dentro de los códigos: los sitios nuevos se añaden siempre al final, nunca en medio.
const PLACES = ['earth', 'station', 'moon', 'mars', 'jupiter', 'europa', 'saturn', 'titan', 'uranus', 'titania', 'neptune', 'triton', 'proxima', 'b345', 'k72', 't908', 'z1010', 'v1', 'g212', 'n640', 'romano', 'r1500', 'q88', 'agujero', 'c310', 'd77', 'pulsar', 'f404', 'p8', 'm87'];
const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', FINE = 8000, TOP = 2 ** 19; // sin 0, 1, I ni O, que se confunden
export const cleanName = (s) => String(s ?? '').toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[^A-Z0-9\u0001]/g, '').replace(/\u0001/g, 'Ñ').slice(0, 10);
const check = (name, n) => { let h = 7; for (const c of name + n) h = (h * 31 + c.charCodeAt(0)) % 9973; return h % 32; };
export function encode(name, place, m) {
  const p = PLACES.indexOf(place); if (p < 0 || !(m > 0)) return null; name = cleanName(name) || 'AMIGO';
  let n = p * TOP + Math.min(TOP - 1, Math.floor(Math.log1p(m) * FINE)), s = ABC[check(name, n)];
  for (let i = 0; i < 5; i++) { s = ABC[n % 32] + s; n = Math.floor(n / 32); }
  return `${name}-${s}`;
}
// Detrás del código va un número al azar (JOSE-7K3QX2-M4T9ZB) que distingue cada reto: con él se sabe quién lo ha aceptado.
// Las tres primeras son siempre las mismas en cada partida (`who`): así dos amigos con el mismo nombre no se pisan.
export const secret = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => ABC[b % 32]).join(''); // ABC tiene 32 letras: todas salen igual
export const stamp = (code, who = secret(3)) => `${code}-${who}${secret(3)}`;
export const whoOf = (r) => r.code?.split('-')[2].slice(0, 3) ?? '';
// Vale el código solo o el mensaje entero que lo trae.
export function decode(text) {
  for (const [, name, s, id] of String(text).toUpperCase().normalize('NFC').matchAll(/([A-ZÑ0-9]{1,10})\s*-\s*([2-9A-HJ-NP-Z]{6})(?![A-ZÑ0-9])(?:-([2-9A-HJ-NP-Z]{6})(?![A-ZÑ0-9]))?/g)) {
    let n = 0; for (const c of s.slice(0, 5)) n = n * 32 + ABC.indexOf(c);
    const place = PLACES[Math.floor(n / TOP)]; if (!place || ABC[check(name, n)] !== s[5]) continue;
    return { name, place, m: Math.expm1((n % TOP) / FINE), ...(id && { code: `${name}-${s}-${id}` }) };
  }
  return null;
}
