// Panel de administración: usa la misma base que el portal. No se incluye en el APK.
// Las tablas admin_* sobreviven a "Reiniciar"; los datos de clientes no.
const { fecha, modelo } = require('./semilla');

const TECNICOS = [[2, 'Elena Duarte', '555 0171', 'Camioneta gris', 'TRM-552'], [3, 'Iván Robles', '555 0188', 'Motocicleta', 'TRM-097']];
// Clientes adicionales para que el panel tenga movimiento: [id, tel, nombre, dirección, plan, estado, facturas, plan solicitado]
const MAS = [
  ['TR-118402', '5550201', 'Bruno Castañeda', 'Calle Olmo 31, Col. Jardines', 'Hogar 300', 'Activo', [[-34, -4, 0], [-65, -34, 1]]],
  ['TR-126933', '5550214', 'Renata Quiroga', 'Av. Hidalgo 402, Centro', 'Hogar 600', 'Activo', [[-18, 12, 1], [-49, -18, 1]]],
  ['TR-139058', '5550227', 'Gael Montiel', 'Calle Cedro 7, Col. Las Palmas', 'Hogar 100', 'Activo', [[-21, 9, 0], [-52, -21, 1]], 'Hogar 300'],
  ['TR-152671', '5550232', 'Ximena Barrios', 'Blvd. Norte 880, Col. Vista Real', 'Hogar 300', 'Activo', [[-19, 11, 1], [-50, -19, 1]]],
  ['TR-167340', '5550246', 'Tomás Arriaga', 'Calle 5 de Mayo 19, Centro', 'Hogar 100', 'Suspendido', [[-75, -44, 0], [-44, -14, 0]]],
  ['TR-173815', '5550258', 'Paola Ibarra', 'Calle Laurel 64, Col. Jardines', 'Hogar 600', 'Activo', [[-22, 8, 0], [-53, -22, 1]]],
  ['TR-188926', '5550263', 'Emilio Santander', 'Av. del Puerto 215, Centro', 'Hogar 300', 'Activo', [[-39, -9, 0], [-70, -39, 1]]],
  ['TR-194507', '5550279', 'Noemí Valdés', 'Calle Fresno 12, Col. Vista Real', 'Hogar 300', 'Activo', [[-17, 13, 1], [-48, -17, 1]], 'Hogar 600'],
  ['TR-199263', '5550285', 'Darío Lozano', 'Calle Nogal 55, Col. Las Palmas', 'Hogar 100', 'Activo', [[-20, 10, 1]]],
];
const dg = (equipos, deficiente, dbm, internet) => JSON.stringify({ equipos, excelente: equipos - deficiente - 1, buena: 1, deficiente, red: 'Mi casa', dbm, router: 5, internet });
// [folio, cliente, tipo, asunto, detalle, día, estado, visita, turno, técnico, diagnóstico, mensajes]
const REPORTES = [
  [48212, 'TR-118402', 'Cortes frecuentes', 'Se va cada noche', 'Entre las 9 y las 11 se cae varias veces y regresa solo.', 0, 'Abierto', 1, 'Mañana', null, dg(5, 2, -74, 38), []],
  [48211, 'TR-173815', 'TV o cine', 'No abre un canal', 'El canal de deportes se queda cargando en la televisión de la sala.', 0, 'Abierto', null, null, null, dg(7, 0, -61, 18), []],
  [48208, 'TR-152671', 'Internet lento', 'Lento por la tarde', 'Pago 300 y por la tarde apenas llego a 40.', -1, 'En revisión', null, null, null, dg(8, 1, -70, 44), [['soporte', 'Reiniciamos tu módem a distancia. ¿Mejoró la velocidad?', -1], ['cliente', 'Mejoró un rato, pero hoy volvió a bajar.', 0]]],
  [48203, 'TR-188926', 'Wi-Fi débil', 'No llega al patio', 'En el patio no hay señal para las cámaras.', -2, 'Respondido', 2, 'Tarde', 2, dg(4, 1, -79, 22), [['soporte', 'Elena lleva un repetidor para cubrir el patio.', -1]]],
  [48199, 'TR-126933', 'Sin internet', 'Módem con luz roja', 'La luz del módem quedó en rojo desde anoche.', -2, 'Respondido', 0, 'Mañana', 3, dg(3, 0, -58, null), [['soporte', 'Iván pasa hoy por la mañana a cambiar el módem.', -1]]],
  [48172, 'TR-194507', 'Factura o cobro', 'Duda con mi recibo', 'No entiendo el cargo de plataforma.', -6, 'Cerrado', null, null, null, null, [['soporte', 'Es el cargo por pagar en línea. En sucursal no se cobra.', -6], ['cliente', 'Entendido, gracias.', -5]], 'Se aclaró el cargo por pago en línea.'],
];

module.exports = function crearAdmin({ q, uno, corre, tx, exige, texto, cifrar, coincide, azar, entero, notificar, adeudo, cobrar }) {
  const mete = (t, o) => { const k = Object.keys(o); return corre(`INSERT INTO ${t} (${k}) VALUES (${k.map(() => '?')})`, ...k.map(x => o[x] ?? null)); };
  const alta = (c, prefs, equipos) => { mete('clientes', { corte: fecha(-19), ip: '203.0.113.' + entero(20, 250), ciudad: 'Ciudad Demo', zonas: JSON.stringify(modelo.zonas({ Sala: -48, Recámara: -62 })), ...c }); mete('preferencias', { cliente_id: c.id, datos: JSON.stringify(modelo.prefs(prefs)) }); equipos.forEach(d => mete('dispositivos', { cliente_id: c.id, ...d, zona: 'Sala' })); };
  const medicion = mbps => ({ baja: Math.round(mbps * .94), sube: Math.round(mbps * .31), ping: 9, cuando: 'Ayer, 19:20' });

  function preparar() {
    if (!uno("SELECT 1 x FROM sqlite_master WHERE name='admin_usuarios'")) tx(() => {
      corre('CREATE TABLE admin_usuarios (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, correo TEXT NOT NULL UNIQUE COLLATE NOCASE, sal TEXT NOT NULL, hash TEXT NOT NULL)');
      corre('CREATE TABLE admin_sesiones (token TEXT PRIMARY KEY, usuario_id INTEGER NOT NULL REFERENCES admin_usuarios(id))');
      corre('CREATE TABLE admin_actividad (id INTEGER PRIMARY KEY, cuando TEXT NOT NULL, quien TEXT NOT NULL, texto TEXT NOT NULL, cliente_id TEXT)');
      mete('admin_usuarios', { nombre: 'Andrea Luna', correo: 'admin@trama.example', ...cifrar('admin1234') });
    });
    if (uno('SELECT 1 x FROM clientes WHERE id=?', MAS[0][0])) return;
    tx(() => {
      corre('DELETE FROM admin_actividad');
      for (const [id, nombre, tel, vehiculo, placas] of TECNICOS) corre('INSERT OR IGNORE INTO tecnicos VALUES (?,?,?,?,?)', id, nombre, tel, vehiculo, placas);
      let nf = 91001, np = 7101;
      for (const [id, tel, nombre, direccion, plan, estado, facturas, planNuevo = null] of MAS) {
        const p = uno('SELECT * FROM planes WHERE id=?', plan), monto = p.precio + 50;
        alta({ id, tel, nombre, direccion, plan, estado }, { planNuevo, prueba: medicion(p.mbps) }, modelo.equipos(2, 3, 5));
        for (const [em, ve, pag] of facturas) {
          const pago = pag ? 'P-' + np++ : null, dia = fecha(em + 5);
          if (pago) mete('pagos', { id: pago, cliente_id: id, fecha: dia, monto: monto + 20, metodo: 'visa', estado: 'Aprobado' });
          mete('facturas', { id: nf++, cliente_id: id, emision: fecha(em), vence: fecha(ve), monto, pagada: pago && dia, pago_id: pago });
        }
      }
      for (const [folio, cliente_id, tipo, asunto, detalle, dia, estado, visita, turno, tecnico_id, diagnostico, mensajes, motivo] of REPORTES) {
        corre('DELETE FROM mensajes WHERE folio=?', folio);
        mete('reportes', { folio, cliente_id, tipo, asunto, detalle, fecha: fecha(dia), estado, visita: visita == null ? null : fecha(visita), turno, tecnico_id, codigo: tecnico_id ? String(entero(1000, 9999)) : null, diagnostico, motivo, cerrado: motivo ? fecha(dia + 1) : null });
        for (const [autor, t, n] of mensajes) mete('mensajes', { folio, autor, texto: t, fecha: fecha(n) });
      }
    });
  }
  preparar();

  const quien = t => t && uno('SELECT u.id, u.nombre, u.correo FROM admin_sesiones s JOIN admin_usuarios u ON u.id=s.usuario_id WHERE s.token=?', t);
  const cliente = id => { const c = uno('SELECT * FROM clientes WHERE id=?', texto(id, 20)); exige(c, 'No encontramos ese cliente.', 404); return c; };
  const reporte = folio => { const r = uno('SELECT * FROM reportes WHERE folio=?', Number(folio)); exige(r, 'No encontramos ese reporte.', 404); exige(r.estado !== 'Cerrado', 'Ese reporte ya está cerrado.', 409); return r; };
  const dia = (v, min, max) => { const s = texto(v, 10); exige(/^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(new Date(s)) && s >= fecha(min) && s <= fecha(max), 'Elige una fecha válida.'); return s; };
  const planDe = v => { const p = uno('SELECT * FROM planes WHERE id=?', texto(v, 30)); exige(p, 'Elige un plan.'); return p; };
  const telDe = v => { const s = texto(v, 20).replace(/\D/g, ''); exige(s.length >= 7 && s.length <= 12, 'Escribe un teléfono de 7 a 12 dígitos.'); return s; };
  const bonita = iso => iso.split('-').reverse().join('/');

  function datos(u) {
    const deJson = t => t ? JSON.parse(t) : null;
    return {
      yo: { nombre: u.nombre, correo: u.correo },
      // Las claves de Wi-Fi y TV del cliente nunca llegan al panel.
      clientes: q('SELECT c.id,c.tel,c.nombre,c.direccion,c.estado,c.plan,u.correo,p.datos FROM clientes c LEFT JOIN cuentas u ON u.cliente_id=c.id JOIN preferencias p ON p.cliente_id=c.id ORDER BY c.nombre').map(({ datos: d, ...c }) => { const p = JSON.parse(d); return { ...c, planNuevo: p.planNuevo, autopago: p.autopago, calificacion: p.calificacion }; }),
      facturas: q('SELECT * FROM facturas ORDER BY vence DESC, id DESC'), pagos: q('SELECT id,cliente_id,fecha,monto,metodo,estado FROM pagos ORDER BY fecha DESC'),
      reportes: q('SELECT * FROM reportes ORDER BY fecha DESC, folio DESC').map(r => ({ ...r, diagnostico: deJson(r.diagnostico), mensajes: q('SELECT autor,texto,fecha FROM mensajes WHERE folio=? ORDER BY id', r.folio) })),
      tecnicos: q('SELECT * FROM tecnicos ORDER BY id'), planes: q('SELECT * FROM planes ORDER BY mbps'), anuncios: q('SELECT * FROM anuncios WHERE caduca >= ? ORDER BY id DESC', fecha()),
      actividad: q('SELECT * FROM admin_actividad ORDER BY id DESC LIMIT 60'),
    };
  }

  // Cada acción devuelve [respuesta, cliente afectado o '*', texto para la bitácora]
  const ACCIONES = {
    'POST responder': b => { const r = reporte(b.folio); mete('mensajes', { folio: r.folio, autor: 'soporte', texto: texto(b.texto), fecha: fecha() }); corre("UPDATE reportes SET estado='Respondido' WHERE folio=?", r.folio); notificar(r.cliente_id, 'ayuda', 'Soporte respondió', `Tienes un mensaje en el reporte ${r.folio}.`); return [{}, r.cliente_id, `Respondió el reporte ${r.folio}`]; },
    'POST asignar': b => {
      const r = reporte(b.folio), t = uno('SELECT * FROM tecnicos WHERE id=?', Number(b.tecnico)), v = dia(b.visita, 0, 60); exige(t, 'Elige un técnico.'); exige(['Mañana', 'Tarde'].includes(b.turno), 'Elige un turno.');
      exige(uno("SELECT COUNT(*) n FROM reportes WHERE tecnico_id=? AND visita=? AND turno=? AND estado<>'Cerrado' AND folio<>?", t.id, v, b.turno, r.folio).n < 3, `${t.nombre} ya tiene 3 visitas en ese turno.`, 409);
      corre('UPDATE reportes SET tecnico_id=?, visita=?, turno=?, codigo=? WHERE folio=?', t.id, v, b.turno, r.codigo || String(entero(1000, 9999)), r.folio);
      notificar(r.cliente_id, 'tecnico', `${t.nombre} te visitará`, `${bonita(v)}, turno de la ${b.turno.toLowerCase()}. Consulta el código en Mi técnico.`); return [{}, r.cliente_id, `Asignó a ${t.nombre} al reporte ${r.folio}`];
    },
    'POST cerrar': b => { const r = reporte(b.folio); corre("UPDATE reportes SET estado='Cerrado', cerrado=?, motivo=? WHERE folio=?", fecha(), texto(b.motivo, 300), r.folio); notificar(r.cliente_id, 'ok', `Cerramos tu reporte ${r.folio}`, 'Si el problema sigue, envíanos otro reporte.'); return [{}, r.cliente_id, `Cerró el reporte ${r.folio}`]; },
    'POST cobro': b => { const c = cliente(b.cliente), a = adeudo(c); exige(a.f.length, 'Este cliente no tiene facturas pendientes.', 409); const total = a.sub + a.rec; exige(Math.abs(Number(b.total) - total) < .01, 'El saldo cambió. Revisa el total.', 409); const id = cobrar(c, total, 'efectivo', null); return [{ id, total }, c.id, `Cobró $${total.toFixed(2)} a ${c.nombre}`]; },
    'POST factura': b => { const c = cliente(b.cliente), monto = Math.round(Number(b.monto) * 100) / 100; exige(monto > 0 && monto <= 50000, 'Escribe un monto entre $1 y $50,000.'); const v = dia(b.vence, 0, 90), id = uno('SELECT MAX(id) n FROM facturas').n + 1; mete('facturas', { id, cliente_id: c.id, emision: fecha(), vence: v, monto }); notificar(c.id, 'recibo', 'Tienes una factura nueva', `$${monto.toFixed(2)}, vence el ${bonita(v)}.`); return [{ id }, c.id, `Creó la factura ${id} para ${c.nombre}`]; },
    'POST estado': b => {
      const c = cliente(b.cliente), nuevo = c.estado === 'Activo' ? 'Suspendido' : 'Activo'; exige(b.estado === nuevo, 'El estado cambió. Revisa de nuevo.', 409);
      if (nuevo === 'Suspendido') exige(adeudo(c).f.length, 'Solo se suspende a clientes con facturas pendientes.', 409);
      corre('UPDATE clientes SET estado=? WHERE id=?', nuevo, c.id); if (nuevo === 'Suspendido') notificar(c.id, 'alerta', 'Tu servicio está suspendido', 'Paga tus facturas pendientes para reactivarlo.'); else notificar(c.id, 'ok', 'Tu servicio está activo otra vez', 'Ya puedes usar tu internet.');
      return [{}, c.id, `${nuevo === 'Activo' ? 'Reactivó' : 'Suspendió'} a ${c.nombre}`];
    },
    'POST plan': b => { const c = cliente(b.cliente), p = planDe(b.plan), d = JSON.parse(uno('SELECT datos FROM preferencias WHERE cliente_id=?', c.id).datos); exige(p.id !== c.plan, `${c.nombre} ya tiene ${p.id}.`, 409); corre('UPDATE clientes SET plan=? WHERE id=?', p.id, c.id); corre('UPDATE preferencias SET datos=? WHERE cliente_id=?', JSON.stringify({ ...d, planNuevo: null, prueba: medicion(p.mbps) }), c.id); notificar(c.id, 'vel', `Ya tienes ${p.id}`, `Tu velocidad ahora es de ${p.mbps} Mbps.`); return [{}, c.id, `Cambió a ${c.nombre} a ${p.id}`]; },
    'POST cliente': b => { const p = planDe(b.plan), nombre = texto(b.nombre, 60), tel = telDe(b.tel), direccion = texto(b.direccion, 120); let id; do id = 'TR-' + entero(200000, 999999); while (uno('SELECT 1 x FROM clientes WHERE id=?', id)); alta({ id, tel, nombre, direccion, plan: p.id, estado: 'Activo' }, { prueba: medicion(p.mbps) }, modelo.equipos(2)); notificar(id, 'inicio', 'Tu servicio está instalado', 'Ya puedes ver tu factura, tu red y tu cine aquí.'); return [{ id }, id, `Dio de alta a ${nombre}`]; },
    'PUT cliente': b => { const c = cliente(b.cliente); corre('UPDATE clientes SET nombre=?, tel=?, direccion=? WHERE id=?', texto(b.nombre, 60), telDe(b.tel), texto(b.direccion, 120), c.id); return [{}, c.id, `Editó los datos de ${c.nombre}`]; },
    'POST anuncio': b => {
      const t = texto(b.t, 50), d = texto(b.d, 160), c = ['coral', 'hielo', 'noche'].includes(b.c) ? b.c : 'hielo', planes = b.a === 'planes'; mete('anuncios', { t, d, b: planes ? 'Ver planes' : 'Ver detalles', a: planes ? 'planes' : 'info', c, caduca: dia(b.caduca, 0, 180) });
      if (b.avisar) for (const x of q('SELECT id FROM clientes')) notificar(x.id, 'campana', t, d); return [{}, '*', `Publicó “${t}”`];
    },
    'DELETE anuncio': b => { const a = uno('SELECT * FROM anuncios WHERE id=?', Number(b.id)); exige(a, 'Ese anuncio ya no existe.', 404); corre('DELETE FROM anuncios WHERE id=?', a.id); return [{}, '*', `Quitó “${a.t}”`]; },
  };

  function atender(clave, b, token) {
    if (clave === 'POST login') { const u = uno('SELECT * FROM admin_usuarios WHERE correo=?', texto(b.correo, 120)); exige(typeof b.clave === 'string' && coincide(u, b.clave), 'El correo o la contraseña no coinciden.', 401); const t = azar(24); mete('admin_sesiones', { token: t, usuario_id: u.id }); return { r: { token: t } }; }
    const u = quien(token); exige(u, 'Tu sesión terminó. Entra de nuevo.', 401);
    if (clave === 'GET datos') return { r: datos(u) };
    if (clave === 'POST salir') { corre('DELETE FROM admin_sesiones WHERE token=?', token); return { r: {} }; }
    exige(Object.hasOwn(ACCIONES, clave), 'No existe', 404);
    const [r, cambio, nota] = tx(() => { const x = ACCIONES[clave](b); mete('admin_actividad', { cuando: new Date().toISOString(), quien: u.nombre, texto: x[2], cliente_id: x[1] === '*' ? null : x[1] }); return x; });
    return { r, cambio };
  }
  return { atender, quien, preparar };
};
