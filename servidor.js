// Demo Trama: páginas + API + base de datos propia (SQLite incluido en Node 22.13 o superior).
// Uso: node servidor.js  ->  http://localhost:4173 (panel de la empresa en /panel.html)
// Opcional: PUERTO y TRAMA_DATOS (carpeta de la base) como variables de entorno.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const crearNucleo = require('./servidor/nucleo'), crearAdmin = require('./servidor/admin');

const raiz = path.join(__dirname, 'prototipo'), carpeta = process.env.TRAMA_DATOS || path.join(__dirname, 'datos'), PUERTO = Number(process.env.PUERTO) || 4173;
fs.mkdirSync(carpeta, { recursive: true });
const db = new DatabaseSync(path.join(carpeta, 'trama.db'));
const { atender, quien, Aviso, interno } = crearNucleo({
  bd: { todos: (s, ...p) => db.prepare(s).all(...p), corre: (s, ...p) => db.prepare(s).run(...p), exec: s => db.exec(s) },
  cripto: { azar: n => crypto.randomBytes(n).toString('hex'), entero: crypto.randomInt, hash: (c, sal) => crypto.scryptSync(c, sal, 32).toString('hex'), igual: (a, b) => crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex')) },
  esquema: fs.readFileSync(path.join(__dirname, 'servidor', 'esquema.sql'), 'utf8'),
});

const admin = crearAdmin(interno);

const oyentes = new Set(); // { id: cliente, o '*' para el panel }
// '*' como cliente = cambió algo para todos (anuncios o reinicio).
const avisar = (cliente, origen) => { for (const o of oyentes) if (o.id === cliente || o.id === '*' || cliente === '*') o.res.write(`data: ${JSON.stringify(cliente === '*' && o.id !== '*' ? 'catalogo' : origen || '')}\n\n`); };
const cuerpo = r => new Promise((ok, no) => { let b = ''; r.setEncoding('utf8'); r.on('data', d => { b += d; if (b.length > 5e5) { no(new Aviso('Demasiados datos', 413)); r.destroy(); } }); r.on('end', () => { try { const o = b ? JSON.parse(b) : {}; ok(o && typeof o === 'object' ? o : {}); } catch { no(new Aviso('Datos inválidos')); } }); r.on('error', no); });
async function api(req, res, u) {
  const nombre = u.pathname.slice(5), clave = `${req.method} ${nombre}`, t = (req.headers.authorization || '').replace('Bearer ', '');
  if (clave === 'GET eventos' || clave === 'GET admin/eventos') { const k = u.searchParams.get('t'), c = clave === 'GET eventos' ? quien(k) : admin.quien(k) && { id: '*' }; if (!c) { res.writeHead(204); return res.end(); } res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' }); res.write(':ok\n\n'); const o = { id: c.id, res }; oyentes.add(o); return req.on('close', () => oyentes.delete(o)); }
  const b = await cuerpo(req), { r, cambio } = nombre.startsWith('admin/') ? admin.atender(`${req.method} ${nombre.slice(6)}`, b, t) : atender(clave, b, t, u.searchParams.get('id'));
  if (clave === 'POST reiniciar') { admin.preparar(); avisar('*'); }
  if (clave === 'POST registro') avisar(String(b.id).trim().toUpperCase());
  if (cambio) avisar(cambio, req.headers['x-origen']);
  if (typeof r === 'string') { res.writeHead(200, { 'Content-Type': 'application/pdf' }); return res.end(Buffer.from(r, 'latin1')); }
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(r));
}
const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2' };
http.createServer((req, res) => {
  // Solo se atiende a localhost: evita que otra página use la API local.
  if (!/^(localhost|127\.0\.0\.1):\d+$/.test(req.headers.host || '')) { res.writeHead(403); return res.end(); }
  let u, p; try { u = new URL(req.url, 'http://localhost'); p = decodeURIComponent(u.pathname); } catch { res.writeHead(400); return res.end(); }
  if (p.startsWith('/api/')) return api(req, res, u).catch(e => { if (!(e instanceof Aviso)) console.error(e); if (!res.headersSent) res.writeHead(e.n || 500, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify({ error: e.n ? e.message : 'Algo falló. Intenta de nuevo.' })); });
  const f = path.normalize(path.join(raiz, p.replace(/\/$/, '/index.html')));
  if (!f.startsWith(raiz + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => { res.writeHead(e ? 404 : 200, { 'Content-Type': (tipos[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(e ? 'No encontrado' : d); });
}).listen(PUERTO, '127.0.0.1', () => console.log(`http://localhost:${PUERTO}`));
