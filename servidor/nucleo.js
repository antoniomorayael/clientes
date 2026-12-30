// Lógica de la demo. La comparten el servidor (Node) y el APK (Android): solo cambia quién da la base y el cifrado.
// bd: { todos(sql, ...p), corre(sql, ...p) -> { changes, lastInsertRowid }, exec(sql) }
// autonomo: true cuando no hay panel (APK); las visitas se asignan solas al técnico 1.
// cripto: { azar(bytes) -> hex, entero(min, max), hash(clave, sal) -> hex, igual(a, b) }
const sembrar = require('./semilla'), pdf = require('./pdf'), { fecha } = sembrar;

module.exports = function crearNucleo({ bd, cripto, esquema, autonomo = false }) {
const PLATAFORMA = 20, RECONEXION = 100;
const q = (s, ...p) => bd.todos(s, ...p), uno = (s, ...p) => bd.todos(s, ...p)[0], corre = (s, ...p) => bd.corre(s, ...p);
const cifrar = clave => { const sal = cripto.azar(16); return { sal, hash: cripto.hash(clave, sal) }; };
const coincide = (c, clave) => !!c && cripto.igual(c.hash, cripto.hash(clave, c.sal));
const tx = f => { bd.exec('BEGIN'); try { const r = f(); bd.exec('COMMIT'); return r; } catch (e) { bd.exec('ROLLBACK'); throw e; } };
function reiniciar() {
  bd.exec('PRAGMA foreign_keys = OFF');
  for (const { name } of q("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'android_%' AND name NOT LIKE 'admin_%'")) bd.exec(`DROP TABLE "${name}"`);
  esquema.replace(/--.*$/gm, '').split(';').map(x => x.trim()).filter(Boolean).forEach(x => bd.exec(x)); tx(() => sembrar(bd, cifrar));
}
if (!uno("SELECT 1 x FROM sqlite_master WHERE name='clientes'")) reiniciar();

class Aviso extends Error { constructor(m, n = 400) { super(m); this.n = n; } }
const exige = (c, m, n) => { if (!c) throw new Aviso(m, n); };
const texto = (v, max = 600) => { const s = typeof v === 'string' ? v.trim() : ''; exige(s && s.length <= max, 'Revisa los datos e intenta de nuevo.'); return s; };
const correoDe = v => { const s = texto(v, 120); exige(/^\S+@\S+\.\S+$/.test(s), 'Escribe un correo válido.'); return s; };
const claveDe = v => { exige(typeof v === 'string' && v.length >= 8 && v.length <= 100, 'La contraseña necesita al menos 8 caracteres.'); return v; };
const sesion = id => { const token = cripto.azar(24); corre('INSERT INTO sesiones (token, cliente_id) VALUES (?,?)', token, id); return { token }; };
const buscar = b => { const c = uno('SELECT * FROM clientes WHERE id=? AND tel=?', texto(b.id, 20).toUpperCase(), texto(b.tel, 20).replace(/\D/g, '')); exige(c, 'No encontramos un servicio con ese ID y teléfono. Revisa que sean los de tu factura.', 404); exige(!uno('SELECT 1 x FROM cuentas WHERE cliente_id=?', c.id), 'Este servicio ya tiene una cuenta. Entra con ella o recupera tu contraseña.', 409); return c; };
const notificar = (id, icono, titulo, mensaje) => corre('INSERT INTO notificaciones (cliente_id,icono,titulo,mensaje,fecha) VALUES (?,?,?,?,?)', id, icono, titulo, mensaje, fecha());
const adeudo = c => { const f = q('SELECT * FROM facturas WHERE cliente_id=? AND pagada IS NULL ORDER BY vence', c.id), sub = f.reduce((s, x) => s + x.monto, 0), rec = c.estado === 'Suspendido' ? RECONEXION : 0; return { f, sub, rec, total: f.length ? sub + PLATAFORMA + rec : 0 }; };

const cobrar = (c, total, metodo, correo) => {
  const id = folioPago(); corre('INSERT INTO pagos VALUES (?,?,?,?,?,?,?)', id, c.id, fecha(), total, metodo, correo, 'Aprobado');
  corre('UPDATE facturas SET pagada=?, pago_id=? WHERE cliente_id=? AND pagada IS NULL', fecha(), id, c.id); corre("UPDATE clientes SET estado='Activo' WHERE id=?", c.id);
  notificar(c.id, 'recibo', 'Recibimos tu pago', `$${total.toFixed(2)}, folio ${id}.`); return id;
};
const folioPago = () => 'P-' + cripto.entero(10000, 99999) + Date.now().toString().slice(-4);

const PREFS = ['planNuevo', 'autopago', 'metodo', 'wifi', 'avisos', 'prueba', 'lista', 'avance', 'iptv', 'calificacion', 'tema', 'temporada', 'filtro', 'parental'];
const CAMPOS = ['id', 'n', 'i', 'dbm', 'zona', 'banda', 'uso', 'ang', 'ms', 'pausa', 'nuevo'];
const json = (o, ...k) => { for (const x of k) o[x] = o[x] ? JSON.parse(o[x]) : null; return o; };
function datos(c) {
  const cta = uno('SELECT correo, foto, correo_ok FROM cuentas WHERE cliente_id=?', c.id);
  const reportes = q('SELECT * FROM reportes WHERE cliente_id=? ORDER BY fecha DESC, folio DESC', c.id).map(r => ({ ...json(r, 'diagnostico'), mensajes: q('SELECT autor,texto,fecha FROM mensajes WHERE folio=? ORDER BY id', r.folio) }));
  const v = reportes.filter(r => r.tecnico_id && r.visita >= fecha() && r.estado !== 'Cerrado').sort((x, y) => x.visita < y.visita ? -1 : 1)[0];
  return {
    cliente: { ...json({ ...c }, 'zonas'), correo: cta?.correo || '', foto: cta?.foto || '', correoOk: !!cta?.correo_ok, conCuenta: !!cta }, plan: c.plan,
    ...JSON.parse(uno('SELECT datos FROM preferencias WHERE cliente_id=?', c.id).datos),
    dispositivos: q('SELECT * FROM dispositivos WHERE cliente_id=? ORDER BY id', c.id).map(d => ({ ...d, pausa: !!d.pausa, nuevo: !!d.nuevo })),
    facturas: q('SELECT * FROM facturas WHERE cliente_id=? ORDER BY emision DESC', c.id), reportes,
    tecnico: v ? { ...uno('SELECT * FROM tecnicos WHERE id=?', v.tecnico_id), folio: v.folio, codigo: v.codigo, visita: v.visita, turno: v.turno } : null,
    notificaciones: q('SELECT * FROM notificaciones WHERE cliente_id=? ORDER BY fecha DESC, id DESC', c.id),
  };
}
const catalogo = () => ({ planes: q('SELECT * FROM planes ORDER BY mbps'), titulos: q('SELECT * FROM titulos ORDER BY rowid'), anuncios: q('SELECT * FROM anuncios WHERE caduca >= ? ORDER BY id', fecha()), sucursales: q('SELECT * FROM sucursales'), tutoriales: q('SELECT * FROM tutoriales').map(t => json(t, 'pasos')), cargos: { plataforma: PLATAFORMA, reconexion: RECONEXION } });

const PUBLICO = {
  'GET catalogo': catalogo,
  'POST buscar': b => { const c = buscar(b), tapa = s => s.split(' ').map(x => x.slice(0, 2) + '•'.repeat(Math.max(1, x.length - 2))).join(' '); return { id: c.id, nombre: tapa(c.nombre), direccion: c.direccion.slice(0, 9) + '••••••', plan: c.plan }; },
  'POST registro': b => { const c = buscar(b), correo = correoDe(b.correo); claveDe(b.clave); exige(b.acepta === true, 'Acepta los términos para continuar.'); exige(!uno('SELECT 1 x FROM cuentas WHERE correo=?', correo), 'Ese correo ya tiene una cuenta.', 409); const h = cifrar(b.clave); return tx(() => { corre('INSERT INTO cuentas (cliente_id,correo,sal,hash) VALUES (?,?,?,?)', c.id, correo, h.sal, h.hash); notificar(c.id, 'perfil', 'Tu cuenta está lista', 'Vinculamos tu servicio a tu perfil.'); return { ...sesion(c.id), nombre: c.nombre }; }); },
  'POST login': b => { const u = texto(b.usuario, 120), c = uno('SELECT * FROM cuentas WHERE correo=? OR cliente_id=?', u, u.toUpperCase()); exige(typeof b.clave === 'string' && coincide(c, b.clave), 'El usuario o la contraseña no coinciden.', 401); return sesion(c.cliente_id); },
  // Solo para la demo local: entra sin contraseña y restaura los datos.
  'POST demo': b => { const c = uno('SELECT id FROM clientes WHERE id=?', texto(b.cliente, 20)); exige(c, 'Cliente no encontrado', 404); return sesion(c.id); },
  'POST reiniciar': () => { reiniciar(); return {}; },
};
const PRIVADO = {
  'GET datos': (b, c) => datos(c),
  'PUT estado': (b, c) => tx(() => {
    const p = {}; for (const k of PREFS) if (k in b) p[k] = b[k];
    const antes = JSON.parse(uno('SELECT datos FROM preferencias WHERE cliente_id=?', c.id).datos);
    corre('UPDATE preferencias SET datos=? WHERE cliente_id=?', JSON.stringify({ ...antes, ...p }), c.id);
    if (Array.isArray(b.dispositivos)) { exige(b.dispositivos.length <= 60, 'Demasiados dispositivos'); corre('DELETE FROM dispositivos WHERE cliente_id=?', c.id); const s = `INSERT INTO dispositivos (cliente_id,${CAMPOS}) VALUES (?,${CAMPOS.map(() => '?')})`; for (const d of b.dispositivos) corre(s, c.id, ...CAMPOS.map(k => typeof d[k] === 'boolean' ? +d[k] : d[k] ?? null)); }
    return {};
  }),
  'POST pagar': (b, c) => {
    const a = adeudo(c); exige(a.f.length, 'No tienes facturas pendientes.', 409); exige(Math.abs(Number(b.total) - a.total) < 0.01, 'Tu saldo cambió. Revisa el total y vuelve a intentar.', 409);
    const correo = correoDe(b.correo), ok = b.metodo !== 'rechazo', metodo = texto(b.metodo, 20);
    return tx(() => {
      const id = ok ? cobrar(c, a.total, metodo, correo) : folioPago();
      if (!ok) corre('INSERT INTO pagos VALUES (?,?,?,?,?,?,?)', id, c.id, fecha(), a.total, metodo, correo, 'Rechazado');
      return { ok, id, total: a.total, correo, reactivado: ok && !!a.rec };
    });
  },
  'POST reportes': (b, c) => {
    const tipo = texto(b.tipo, 40), visita = b.visita ? texto(b.visita, 10) : null; if (visita) { exige(/^\d{4}-\d\d-\d\d$/.test(visita) && visita > fecha(), 'Elige una fecha a partir de mañana.'); exige(['Mañana', 'Tarde'].includes(b.turno), 'Elige un turno para la visita.'); }
    return tx(() => { const r = corre('INSERT INTO reportes (cliente_id,tipo,asunto,detalle,fecha,estado,visita,turno,diagnostico,tecnico_id,codigo) VALUES (?,?,?,?,?,?,?,?,?,?,?)', c.id, tipo, texto(b.asunto, 80), texto(b.detalle), fecha(), 'Abierto', visita, visita ? b.turno : null, JSON.stringify(b.diagnostico || null), visita && autonomo ? 1 : null, visita ? String(cripto.entero(1000, 9999)) : null); const folio = Number(r.lastInsertRowid); notificar(c.id, 'lista', `Reporte ${folio} recibido`, visita ? 'Te avisaremos quién te visita.' : 'Te avisaremos cuando soporte responda.'); return { folio }; });
  },
  'POST mensajes': (b, c) => { const r = uno('SELECT * FROM reportes WHERE folio=? AND cliente_id=?', Number(b.folio), c.id); exige(r && r.estado !== 'Cerrado', 'Ese reporte ya no admite mensajes.', 404); corre('INSERT INTO mensajes (folio,autor,texto,fecha) VALUES (?,?,?,?)', r.folio, 'cliente', texto(b.texto), fecha()); corre("UPDATE reportes SET estado='En revisión' WHERE folio=?", r.folio); return {}; },
  'POST cerrar': (b, c) => { const r = corre("UPDATE reportes SET estado='Cerrado', cerrado=?, motivo='Cerrado por el cliente desde la app.' WHERE folio=? AND cliente_id=? AND estado<>'Cerrado'", fecha(), Number(b.folio), c.id); exige(r.changes, 'No encontramos ese reporte.', 404); return {}; },
  'POST visita': (b, c) => { const v = texto(b.visita, 10); exige(/^\d{4}-\d\d-\d\d$/.test(v) && v >= fecha() && ['Mañana', 'Tarde'].includes(b.turno), 'Elige una fecha y un turno válidos.'); corre("UPDATE reportes SET visita=?, turno=? WHERE folio=? AND cliente_id=? AND estado<>'Cerrado'", v, b.turno, Number(b.folio), c.id); return {}; },
  'POST leidas': (b, c) => { corre('UPDATE notificaciones SET leida=1 WHERE cliente_id=?', c.id); return {}; },
  'DELETE notificacion': (b, c) => { corre('DELETE FROM notificaciones WHERE id=? AND cliente_id=?', Number(b.id), c.id); return {}; },
  'POST confirmar': (b, c) => { corre('UPDATE cuentas SET correo_ok=1 WHERE cliente_id=?', c.id); return {}; },
  'POST foto': (b, c) => { exige(typeof b.foto === 'string' && /^data:image\/jpeg;base64,[\w+/=]+$/.test(b.foto) && b.foto.length < 300000, 'Esa imagen no se puede usar.'); const r = corre('UPDATE cuentas SET foto=? WHERE cliente_id=?', b.foto, c.id); exige(r.changes, 'Crea tu cuenta para guardar una foto.', 409); return {}; },
  'POST correo': (b, c) => { const cta = uno('SELECT * FROM cuentas WHERE cliente_id=?', c.id), n = correoDe(b.nuevo); exige(cta && texto(b.servicio, 20).toUpperCase() === c.id && texto(b.actual, 120).toLowerCase() === cta.correo.toLowerCase(), 'El ID de servicio o el correo actual no coinciden con tu cuenta.'); exige(!uno('SELECT 1 x FROM cuentas WHERE correo=? AND cliente_id<>?', n, c.id), 'Ese correo ya está en uso.', 409); corre('UPDATE cuentas SET correo=?, correo_ok=0 WHERE cliente_id=?', n, c.id); return {}; },
  'POST eliminar': (b, c) => { exige(typeof b.clave === 'string' && coincide(uno('SELECT * FROM cuentas WHERE cliente_id=?', c.id), b.clave), 'La contraseña no es correcta.', 401); return tx(() => { corre('DELETE FROM cuentas WHERE cliente_id=?', c.id); corre('DELETE FROM sesiones WHERE cliente_id=?', c.id); return {}; }); },
  'POST salir': (b, c, t) => { corre('DELETE FROM sesiones WHERE token=?', t); return {}; },
  'GET recibo': (b, c, t, id) => { const f = uno('SELECT * FROM facturas WHERE id=? AND cliente_id=? AND pagada IS NOT NULL', Number(id), c.id); exige(f, 'Recibo no encontrado', 404); const p = uno('SELECT * FROM pagos WHERE id=?', f.pago_id), fs_ = q('SELECT * FROM facturas WHERE pago_id=?', p.id), sub = fs_.reduce((s, x) => s + x.monto, 0), plat = p.metodo === 'efectivo' ? 0 : PLATAFORMA, rec = p.monto - sub - plat; return pdf({ cliente: c, factura: { id: fs_.map(x => x.id).join(', ') }, pago: p, renglones: [...fs_.map(x => [`Factura ${x.id}`, x.monto]), ...(plat ? [['Uso de plataforma', plat]] : []), ...(rec > 0 ? [['Reconexión inmediata', rec]] : [])], total: p.monto }); },
};
const SIN_AVISO = ['GET datos', 'GET recibo', 'POST salir'];


const quien = t => t && uno('SELECT c.* FROM sesiones s JOIN clientes c ON c.id=s.cliente_id WHERE s.token=?', t);
// Devuelve { r, cambio }: la respuesta y, si modificó datos, el id del cliente afectado.
function atender(clave, cuerpo, token, id) {
  if (Object.hasOwn(PUBLICO, clave)) return { r: PUBLICO[clave](cuerpo) };
  exige(Object.hasOwn(PRIVADO, clave), 'No existe', 404); const c = quien(token); exige(c, 'Tu sesión terminó. Entra de nuevo.', 401);
  return { r: PRIVADO[clave](cuerpo, c, token, id), cambio: SIN_AVISO.includes(clave) ? null : c.id };
}
return { atender, quien, Aviso, interno: { q, uno, corre, tx, exige, texto, cifrar, coincide, azar: cripto.azar, entero: cripto.entero, notificar, adeudo, cobrar } };
};
