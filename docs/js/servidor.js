// Servidor de los retos (proyecto de Supabase propio del juego; servidor/retos.sql y retos-2.sql). La clave es la pública: solo deja usar esas funciones.
// Con url vacía el juego funciona igual, pero quien reta no se entera de que han aceptado.
const SERVER = { url: 'https://eqytmzdofxnwjrbrjqbr.supabase.co', key: 'sb_publishable_EjXtqWi3Ds7KlZ0bsGZ2og_yTf7CwIZ' };
export const online = () => !!SERVER.url;
// Cada respuesta trae la hora de verdad: con ella el premio diario no depende del reloj del móvil
let onTime = null; export const askTime = (f) => { onTime = f; return call('estado_retos', { p_retos: [] }); };
async function call(fn, body) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000);
  try {
    const r = await fetch(`${SERVER.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SERVER.key, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: stop.signal });
    const at = Date.parse(r.headers.get('date')); if (at) onTime?.(at);
    return r.ok ? await r.json() : null;
  } catch { return null; } finally { clearTimeout(t); }
}
// null = no se ha podido preguntar; false = el servidor no lo admite
export const tellAccepted = (code, name) => call('aceptar_reto', { p_reto: code, p_quien: name });
export const tellBeaten = (code, name, mark) => call('superar_reto', { p_reto: code, p_quien: name, p_marca: mark });
// Copia de la partida y recuento anónimo (servidor/copia.sql). Mientras no estén en el servidor devuelven null y no pasa nada.
export const keep = (code, text, size) => call('guardar_partida', { p_codigo: code, p_datos: text, p_peso: size });
export const fetchKept = (code) => call('leer_partida', { p_codigo: code });
export const tally1 = (what) => call('contar', { p_que: what });
export const askState = (codes) => call('estado_retos', { p_retos: codes });
