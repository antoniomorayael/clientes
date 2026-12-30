// Conexión con la base de datos propia, a través de /api.
let S = null; // datos del cliente con sesión
let PLANES = [], TITULOS = [], ANUNCIOS = [], SUCURSALES = [], TUTORIALES = [], CARGOS = {};
const ORIGEN = Math.random().toString(36).slice(2);
const DEMO = new URLSearchParams(location.search).get('demo'); // el visor entra directo con un cliente de ejemplo
const LOCAL = window.TramaLocal; // solo existe en el APK: la base vive en el teléfono
const CAJA = LOCAL ? localStorage : sessionStorage;
let token = null; try { if (!DEMO) token = CAJA.getItem('trama-sesion'); } catch {}
const ponToken = t => { token = t; if (!DEMO) try { t ? CAJA.setItem('trama-sesion', t) : CAJA.removeItem('trama-sesion'); } catch {} };

async function api(metodo, ruta, cuerpo) {
  if (LOCAL) { await new Promise(r => setTimeout(r)); return LOCAL.pedir(metodo, ruta, cuerpo, token); }
  let r;
  try { r = await fetch('/api/' + ruta, { method: metodo, headers: { 'Content-Type': 'application/json', 'X-Origen': ORIGEN, ...(token && { Authorization: 'Bearer ' + token }) }, body: cuerpo && JSON.stringify(cuerpo) }); }
  catch { throw new Error('No hay conexión con el servidor. Revisa que esté encendido.'); }
  if (r.headers.get('content-type')?.includes('pdf')) return r.blob();
  const j = await r.json(); if (!r.ok) throw new Error(j.error); return j;
}
async function traerCatalogo() { const c = await api('GET', 'catalogo'); PLANES = c.planes; TITULOS = c.titulos; ANUNCIOS = c.anuncios; SUCURSALES = c.sucursales; TUTORIALES = c.tutoriales; CARGOS = c.cargos; }
async function recargar() { await enviado; S = await api('GET', 'datos'); }

// Preferencias y dispositivos se guardan completos; en orden, uno tras otro.
let enviado = Promise.resolve();
function guardar() {
  const { planNuevo, autopago, metodo, wifi, avisos, prueba, lista, avance, iptv, calificacion, tema, temporada, filtro, parental, dispositivos } = S;
  const c = JSON.parse(JSON.stringify({ planNuevo, autopago, metodo, wifi, avisos, prueba, lista, avance, iptv, calificacion, tema, temporada, filtro, parental, dispositivos }));
  enviado = enviado.then(() => api('PUT', 'estado', c)).catch(e => aviso(e.message));
}

// La app y el portal se enteran al momento de los cambios del otro.
let canal;
function escuchar() {
  canal?.close(); if (!token || LOCAL) return;
  canal = new EventSource('/api/eventos?t=' + token);
  canal.onmessage = async e => {
    const de = JSON.parse(e.data); if (de === ORIGEN || !S) return; const ultima = Math.max(0, ...S.notificaciones.map(n => n.id));
    try { if (de === 'catalogo') await traerCatalogo(); await recargar(); } catch { return; }
    if (!document.activeElement?.matches('main input,main textarea,main select')) pintar();
    // Si tiene abierto un reporte, la conversación se actualiza sin borrar lo que está escribiendo.
    const folio = D.open && D.dataset.folio; if (folio && S.reportes.some(r => r.folio === +folio)) { const t = $('#rmsg')?.value || '', foco = document.activeElement?.id === 'rmsg'; A.reporte(folio); if ($('#rmsg')) { $('#rmsg').value = t; if (foco) $('#rmsg').focus(); } D.scrollTop = D.scrollHeight; }
    const nueva = S.notificaciones.find(n => n.id > ultima && !n.leida); if (nueva && ultima) aviso(nueva.titulo);
  };
}
async function entrarCon(t) { ponToken(t); await recargar(); escuchar(); }
