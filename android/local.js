// Solo en el APK: atiende la misma API que el servidor, con la base SQLite del teléfono (Puente.java).
{
  const abre = t => { const o = JSON.parse(t); if ('error' in o) throw new Error(o.error); return o.ok; };
  const nucleo = MODULOS('./nucleo')({
    bd: {
      todos: (s, ...p) => abre(Nativo.todos(s, JSON.stringify(p.map(String)))),
      corre: (s, ...p) => abre(Nativo.corre(s, JSON.stringify(p.map(x => x ?? null)))),
      exec: s => abre(Nativo.exec(s)),
    },
    cripto: {
      azar: n => Nativo.azar(n), hash: (c, s) => abre(Nativo.hash(c, s)), igual: (a, b) => a === b,
      entero: (a, b) => a + crypto.getRandomValues(new Uint32Array(1))[0] % (b - a),
    },
    esquema: ESQUEMA, autonomo: true,
  });
  const copia = o => JSON.parse(JSON.stringify(o ?? {}));
  const pedir = (metodo, ruta, cuerpo, token) => {
    const [nombre, consulta = ''] = ruta.split('?');
    try { const { r } = nucleo.atender(`${metodo} ${nombre}`, copia(cuerpo), token, new URLSearchParams(consulta).get('id')); return typeof r === 'string' ? r : copia(r); }
    catch (e) { if (e instanceof nucleo.Aviso) throw e; console.error(e); throw new Error('Algo falló. Intenta de nuevo.'); }
  };
  const color = e => { const [r, g, b] = getComputedStyle(e).backgroundColor.match(/[\d.]+/g).map(Number); return (0xff << 24 | r << 16 | g << 8 | b) | 0; };
  window.TramaLocal = {
    pedir,
    recibo: (id, token) => { abre(Nativo.guardarPdf(`recibo-${id}.pdf`, pedir('GET', 'recibo?id=' + id, null, token))); return 'Recibo guardado en Descargas'; },
    barras: () => { const u = s => document.querySelector(s); Nativo.barras(color(u('main>.heroe,main>.radar,.portada,main>.cine') || document.body), color(u('nav') || u('.forma') || document.body)); },
  };
  if (!CSS.supports('color', 'light-dark(#fff,#000)')) addEventListener('load', () => { document.body.textContent = 'Para usar Trama, actualiza “Android System WebView” y Chrome desde Play Store, y vuelve a abrir la app.'; document.body.style.cssText = 'padding:32px;font:18px/1.5 sans-serif;background:#fff;color:#0b2226'; });
}
