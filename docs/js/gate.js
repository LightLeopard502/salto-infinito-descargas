// Solo para el APK de prueba: aviso de versión nueva y apagado a distancia (mismo sistema que Cuerpia).
// Junto al APK se publica version.json:
//   { "code": 2 }                       la última versión; si es mayor que esta, sale el aviso
//   { "expireBefore": "2027-02-01" }    apaga las copias compiladas antes de esa fecha
//   { "block": [1] }                    apaga versiones concretas
//   { "message", "url", "label" }       texto y botón de la pantalla de apagado
// Lo mismo apaga la web pública (web/build.sh), que se compila con la misma fecha y código.
// Además, cada copia caduca sola a los 90 días, aunque no tenga conexión.
const DAYS = 90, KEY = 'salto-aviso';
export function decide(build, remote, now) {
  if (!build) return { off: false, update: false };
  const made = Date.parse(build.date), cut = Date.parse(remote?.expireBefore);
  const off = !!remote?.block?.includes?.(build.code) || made < cut || (!build.web && now - made > DAYS * 864e5); // la web siempre es la última: ni caduca ni avisa de versión nueva
  return { off, update: !off && !build.web && remote?.code > build.code, code: remote?.code, message: remote?.message, url: build.web ? null : /^https:\/\//.test(remote?.url) ? remote.url : !remote || remote.code > build.code ? build.apk : null, label: remote?.label };
}
// Mira lo último que se supo y luego lo de ahora. Lo guardado cuenta: quitar la conexión no reactiva una copia apagada.
export function watch(build, tell) {
  if (!build) return;
  let known = null; try { known = JSON.parse(localStorage.getItem(KEY)); } catch { /* nada guardado */ }
  tell(decide(build, known, Date.now()));
  const check = async () => {
    try {
      const r = await fetch(`${build.version}?t=${Date.now()}`, { cache: 'no-store' }); if (!r.ok) return;
      const j = await r.json(); if (!j || typeof j !== 'object') return; known = j; try { localStorage.setItem(KEY, JSON.stringify(j)); } catch { /* sin guardar */ }
    } catch { /* sin conexión: vale lo último que se supo */ }
    tell(decide(build, known, Date.now()));
  };
  check(); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
}
