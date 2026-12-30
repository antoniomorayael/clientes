// Solo en la versión web pública: hace de servidor dentro del navegador.
// Atiende las mismas rutas /api que servidor.js, con una base SQLite propia de cada visitante (IndexedDB).
{
  const te = new TextEncoder(), hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  const girar = (x, n) => x >>> n | x << 32 - n, K = [], H0 = [];
  for (let n = 2; K.length < 64; n++) { let primo = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) primo = false; if (primo) { if (H0.length < 8) H0.push(Math.sqrt(n) % 1 * 2 ** 32 | 0); K.push(Math.cbrt(n) % 1 * 2 ** 32 | 0); } }
  function sha256(m) { // síncrono: crypto.subtle no sirve aquí porque la lógica compartida no espera promesas
    const h = [...H0], w = new Int32Array(64), b = new Uint8Array((m.length + 9 + 63 >> 6) << 6), v = new DataView(b.buffer); b.set(m); b[m.length] = 128; v.setUint32(b.length - 4, m.length * 8);
    for (let p = 0; p < b.length; p += 64) {
      for (let i = 0; i < 64; i++) w[i] = i < 16 ? v.getInt32(p + i * 4) : (girar(w[i - 2], 17) ^ girar(w[i - 2], 19) ^ w[i - 2] >>> 10) + w[i - 7] + (girar(w[i - 15], 7) ^ girar(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 16];
      let [a, c, d, e, f, g, i2, j] = h;
      for (let i = 0; i < 64; i++) { const t = j + (girar(f, 6) ^ girar(f, 11) ^ girar(f, 25)) + (f & g ^ ~f & i2) + K[i] + w[i] | 0, u = (girar(a, 2) ^ girar(a, 13) ^ girar(a, 22)) + (a & c ^ a & d ^ c & d) | 0; j = i2; i2 = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0; }
      [a, c, d, e, f, g, i2, j].forEach((x, i) => { h[i] = h[i] + x | 0; });
    }
    const r = new DataView(new ArrayBuffer(32)); h.forEach((x, i) => r.setInt32(i * 4, x)); return new Uint8Array(r.buffer);
  }
  const hash = (clave, sal) => { const c = te.encode(sal + clave); let h = sha256(c); for (let i = 0; i < 2000; i++) { const x = new Uint8Array(32 + c.length); x.set(h); x.set(c, 32); h = sha256(x); } return hex(h); };

  // ---------- Dónde se guarda ----------
  const espera = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  let disco; // si el navegador no deja guardar, la demo funciona igual pero se pierde al cerrar
  const abrirDisco = () => disco ??= (async () => { const r = indexedDB.open('trama', 1); r.onupgradeneeded = () => r.result.createObjectStore('base'); return espera(r); })().catch(e => { console.warn('Sin almacenamiento local', e); return null; });
  const almacen = async modo => (await abrirDisco())?.transaction('base', modo).objectStore('base');
  const leer = async k => { try { const a = await almacen('readonly'); return a && await espera(a.get(k)); } catch (e) { console.warn('No se pudo leer', e); disco = Promise.resolve(null); } };
  const escribir = async (v, bytes) => { const a = await almacen('readwrite'); if (!a) return; await new Promise((ok, no) => { const t = a.transaction; t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error); a.clear(); a.put(v, VERSION + ':v'); a.put(bytes, VERSION + ':datos'); }); };

  // ---------- Base ----------
  let SQL, base, nucleo, admin, tengo, sucia = false;
  const usar = bytes => { base?.close(); base = new SQL.Database(bytes); base.exec('PRAGMA foreign_keys = ON'); };
  const bd = {
    todos: (s, ...p) => { const e = base.prepare(s), f = []; try { e.bind(p); while (e.step()) f.push(e.getAsObject()); } finally { e.free(); } return f; },
    corre: (s, ...p) => { sucia = true; base.run(s, p); return { changes: base.getRowsModified(), lastInsertRowid: base.exec('SELECT last_insert_rowid()')[0].values[0][0] }; },
    exec: s => { base.exec(s); },
  };
  const cripto = {
    azar: n => hex(crypto.getRandomValues(new Uint8Array(n))), hash, igual: (a, b) => a === b,
    entero: (a, b) => a + crypto.getRandomValues(new Uint32Array(1))[0] % (b - a),
  };
  // Todas las pestañas y marcos comparten la base: se turnan, y cada uno relee si otro la cambió.
  let fila = Promise.resolve();
  const enFila = f => fila = fila.catch(() => {}).then(f);
  // Hay navegadores que bloquean los candados o el almacenamiento: entonces cada pantalla usa su propia base en memoria.
  const turno = async f => {
    if (!navigator.locks) return enFila(f);
    let empezo = false;
    try { return await navigator.locks.request('trama-base', () => { empezo = true; return f(); }); }
    catch (e) { if (empezo) throw e; console.warn('Sin candados', e); return enFila(f); }
  };
  const cargarSQL = async () => {
    if (typeof WebAssembly === 'undefined') throw Object.assign(new Error('Este navegador no permite ejecutar la demo. Ábrela en Chrome, Edge, Firefox o Safari actualizados.'), { n: 501 });
    for (let k = 1; ; k++) try { return await initSqlJs({ locateFile: n => 'sqljs/' + n }); } catch (e) { if (k === 3) throw e; await new Promise(r => setTimeout(r, 400 * k)); }
  };
  const conBase = f => turno(async () => {
    SQL ??= await cargarSQL();
    const v = await leer(VERSION + ':v');
    if (!base || v && v !== tengo) { const bytes = v && await leer(VERSION + ':datos'); usar(bytes); tengo = v; }
    if (!nucleo) { nucleo = MODULOS('./nucleo')({ bd, cripto, esquema: ESQUEMA }); admin = MODULOS('./admin')(nucleo.interno); }
    try { return f(); }
    finally { if (sucia) { sucia = false; tengo = cripto.azar(8); const bytes = base.export(); base.exec('PRAGMA foreign_keys = ON'); await escribir(tengo, bytes).catch(e => console.warn('No se pudo guardar', e)); } }
  });

  // ---------- Avisos entre pantallas (en lugar de los eventos del servidor) ----------
  const oyentes = new Set(), canal = (() => { try { return new BroadcastChannel('trama'); } catch { return null; } })();
  const repartir = ({ cliente, origen }) => { for (const o of oyentes) if (o.id && (o.id === cliente || o.id === '*' || cliente === '*')) o.onmessage?.({ data: JSON.stringify(cliente === '*' && o.id !== '*' ? 'catalogo' : origen || '') }); };
  const avisar = (cliente, origen) => { const m = { cliente, origen }; canal?.postMessage(m); setTimeout(() => repartir(m)); };
  if (canal) canal.onmessage = e => repartir(e.data);
  window.EventSource = class {
    constructor(url) { const u = new URL(url, location.href), t = u.searchParams.get('t'); oyentes.add(this); conBase(() => { this.id = u.pathname === '/api/admin/eventos' ? admin.quien(t) && '*' : nucleo.quien(t)?.id; }).catch(() => {}); }
    close() { oyentes.delete(this); }
  };

  // ---------- Rutas ----------
  const responder = (o, n = 200) => new Response(JSON.stringify(o), { status: n, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  async function atender(url, { method = 'GET', headers = {}, body } = {}) {
    const u = new URL(url, location.href), nombre = u.pathname.slice(5), clave = `${method} ${nombre}`, t = (headers.Authorization || '').replace('Bearer ', ''), b = body ? JSON.parse(body) : {};
    try {
      const { r, cambio } = await conBase(() => {
        const x = nombre.startsWith('admin/') ? admin.atender(`${method} ${nombre.slice(6)}`, b, t) : nucleo.atender(clave, b, t, u.searchParams.get('id'));
        if (clave === 'POST reiniciar') admin.preparar(); return x;
      });
      if (clave === 'POST reiniciar') avisar('*');
      if (clave === 'POST registro') avisar(String(b.id).trim().toUpperCase());
      if (cambio) avisar(cambio, headers['X-Origen']);
      return typeof r === 'string' ? new Response(Uint8Array.from(r, c => c.charCodeAt(0)), { headers: { 'Content-Type': 'application/pdf' } }) : responder(r);
    } catch (e) { if (!e.n) console.error(e); return responder({ error: e.n ? e.message : 'Algo falló. Recarga la página e intenta de nuevo.' }, e.n || 500); }
  }
  const red = window.fetch.bind(window);
  window.fetch = (url, o) => typeof url === 'string' && url.startsWith('/api/') ? atender(url, o) : red(url, o);
}
