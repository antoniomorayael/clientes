// Datos ficticios. Las fechas se calculan a partir de hoy para que la demo siempre tenga sentido.
const fecha = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv-SE'); };
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const larga = iso => { const [, m, d] = iso.split('-'); return `${+d} de ${MESES[m - 1]}`; };

const PLANES = [
  ['Hogar 100', 100, 349, 'Hasta 6 dispositivos a la vez'],
  ['Hogar 300', 300, 499, 'Hasta 15 dispositivos, video en 4K'],
  ['Hogar 600', 600, 699, 'Más de 25 dispositivos y juego en línea'],
];
const TITULOS = [
  ['marea', 'La última marea', 'Película', 'Drama', 2025, '1 h 52 min', '13+', 'Una farera tiene una noche para decidir si enciende la luz que delatará a su hermano.'],
  ['orbita', 'Órbita 9', 'Serie', 'Ciencia ficción', 2026, '2 temporadas', '13+', 'La tripulación de una estación olvidada recibe un mensaje enviado por ella misma, nueve días en el futuro.'],
  ['feria', 'Noche de feria', 'Película', 'Suspenso', 2024, '1 h 38 min', '16+', 'La rueda se detiene a medianoche. En la cabina más alta viajan dos desconocidos y un secreto.'],
  ['ceniza', 'Ceniza blanca', 'Serie', 'Suspenso', 2025, '1 temporada', '16+', 'Un pueblo al pie del volcán se niega a evacuar, y solo la vulcanóloga nueva sabe por qué.'],
  ['cielo', 'Cielo abierto', 'Película', 'Familiar', 2023, '1 h 24 min', 'Todos', 'Dos primas reparan el globo del abuelo para cruzar el valle antes de que terminen las vacaciones.'],
  ['tren', 'El tren de las seis', 'Película', 'Suspenso', 2022, '1 h 47 min', '13+', 'Cada tarde el mismo tren pasa sin detenerse. Hoy alguien baja.'],
  ['vecinos', 'Vecinos del 12', 'Serie', 'Comedia', 2026, '3 temporadas', '7+', 'Seis departamentos, un elevador descompuesto y un grupo de chat del que nadie puede salir.'],
  ['bosque', 'Bosque adentro', 'Película', 'Familiar', 2025, '1 h 31 min', '7+', 'Un niño sigue a un zorro y descubre que el bosque cambia de forma cuando nadie lo mira.'],
  ['km', 'Kilómetro cero', 'Película', 'Drama', 2024, '2 h 03 min', '13+', 'Un padre y una hija recorren el desierto para devolver un auto que nunca fue suyo.'],
];
const SUCURSALES = [
  ['Sucursal', 'Centro', 'Av. Hidalgo 210, Centro', '09:00-19:00', '09:00-14:00', null],
  ['Sucursal', 'Jardines', 'Calle Laurel 45, Col. Jardines', '09:00-18:00', '10:00-14:00', null],
  ['Sucursal', 'Plaza Norte', 'Blvd. Norte 1200, local 14', '11:00-20:00', '11:00-20:00', '11:00-18:00'],
  ['Centro de pago', 'Farmacia La Esquina', 'Calle Olmo 8, Col. Jardines', '08:00-22:00', '08:00-22:00', '08:00-22:00'],
  ['Centro de pago', 'Abarrotes Don Beto', 'Calle 5 de Mayo 77, Centro', '07:00-21:00', '07:00-21:00', '08:00-15:00'],
];
const TUTORIALES = [
  ['Smart TV', 'tv', 4, ['Abre la tienda de apps de tu televisión y busca “Trama TV”.', 'Instálala y ábrela.', 'Elige “Entrar con usuario” y escribe tu acceso.', 'Selecciona un canal para probar.']],
  ['Android TV o TV Box', 'router', 3, ['Abre Play Store en tu equipo.', 'Busca “Trama TV” y presiona Instalar.', 'Entra con tu usuario y contraseña de TV.']],
  ['Celular o tableta', 'cel', 2, ['Instala “Trama TV” desde tu tienda de apps.', 'Escribe tu usuario y contraseña de TV.', 'Toca el ícono de enviar para verlo en tu televisión.']],
  ['Computadora', 'laptop', 2, ['Entra al portal y abre Cine, TV en vivo.', 'Inicia con tu usuario y contraseña de TV.']],
];

const equipos = (...ids) => [
  { id: 1, n: 'Laptop', i: 'laptop', dbm: -42, zona: 'Estudio', banda: '5 GHz', uso: 24.1, ang: 205, ms: 6 },
  { id: 2, n: 'Mi celular', i: 'cel', dbm: -48, zona: 'Sala', banda: '5 GHz', uso: 3.2, ang: 330, ms: 11 },
  { id: 3, n: 'TV de la sala', i: 'tv', dbm: -51, zona: 'Sala', banda: '5 GHz', uso: 41.7, ang: 62, ms: 9 },
  { id: 4, n: 'Impresora', i: 'impr', dbm: -58, zona: 'Estudio', banda: '2.4 GHz', uso: 0, ang: 150, ms: 34 },
  { id: 5, n: 'Bocina', i: 'bocina', dbm: -61, zona: 'Cocina', banda: '2.4 GHz', uso: 0.4, ang: 22, ms: 28 },
  { id: 6, n: 'Tableta de Leo', i: 'cel', dbm: -65, zona: 'Cuarto de Leo', banda: '5 GHz', uso: 8.6, ang: 262, ms: 41 },
  { id: 7, n: 'Consola', i: 'consola', dbm: -70, zona: 'Cuarto de Leo', banda: '5 GHz', uso: 12.3, ang: 118, ms: 57 },
  { id: 8, n: 'Cámara de entrada', i: 'camara', dbm: -76, zona: 'Entrada', banda: '2.4 GHz', uso: 2.0, ang: 300, ms: 184 },
  { id: 10, n: 'Celular de Valeria', i: 'cel', dbm: -64, zona: 'Sala', banda: '5 GHz', uso: 5.1, ang: 180, ms: 22 },
].filter(d => ids.includes(d.id));
const prefs = extra => ({
  planNuevo: null, autopago: false, metodo: 'visa', wifi: { red: 'Mi casa', clave: 'demo-wifi-2026', invitados: false },
  avisos: { factura: true, servicio: true, cine: false }, prueba: { baja: 287, sube: 94, ping: 8, cuando: 'Ayer, 21:14' },
  lista: ['cielo', 'ceniza'], avance: { orbita: 62, vecinos: 28, tren: 81 }, iptv: null, calificacion: 0,
  tema: 'sistema', temporada: 'normal', filtro: false, parental: { activo: '', perfiles: [] }, ...extra,
});
const hijo = (id, n, edad, equipos, usado, limite, desde, hasta) => ({ id, n, edad, equipos, usado, limite, pausa: false, desde, hasta, filtros: { adultos: true, redes: edad < 12, compras: true, juegos: false } });
const zonas = o => Object.entries(o).map(([n, dbm]) => ({ n, dbm }));

// Tres clientes, uno por cada estado de cuenta.
const CLIENTES = [
  { id: 'TR-204518', tel: '5550142', nombre: 'Mariana Solís', direccion: 'Calle Laurel 118, Col. Jardines', estado: 'Activo', plan: 'Hogar 300', cuenta: ['mariana@demo.example', 'demo1234'],
    zonas: zonas({ Estudio: -44, Sala: -47, Cocina: -61, 'Cuarto de Leo': -66, Entrada: -76 }), equipos: equipos(1, 2, 3, 4, 5, 6, 7, 8, 10), facturas: [[-23, 8, 0], [-54, -23, 1], [-84, -54, 1], [-115, -84, 1]],
    prefs: prefs({ wifi: { red: 'Casa Solís', clave: 'laurel-118-casa', invitados: false }, filtro: true, parental: { activo: 'leo', perfiles: [hijo('leo', 'Leo', 9, [6, 7], 95, 120, '20:30', '07:00'), hijo('vale', 'Valeria', 14, [10], 140, 240, '22:30', '06:30')] } }) },
  { id: 'TR-310775', tel: '5550119', nombre: 'Óscar Medina', direccion: 'Av. del Puerto 42, Centro', estado: 'Suspendido', plan: 'Hogar 100',
    zonas: zonas({ Sala: -49, Recámara: -63, Patio: -78 }), equipos: equipos(2, 3, 8).map(d => ({ ...d, uso: 0, zona: d.id === 8 ? 'Patio' : 'Sala' })), facturas: [[-46, -15, 0], [-16, -2, 0], [-76, -46, 1], [-107, -76, 1]],
    prefs: prefs({ prueba: { baja: 91, sube: 28, ping: 12, cuando: 'Hace 3 días' } }) },
  { id: 'TR-427190', tel: '5550133', nombre: 'Lucía Ferrer', direccion: 'Calle Nogal 9, Col. Las Palmas', estado: 'Activo', plan: 'Hogar 600', cubierto: 64,
    zonas: zonas({ Sala: -43, Oficina: -52, Terraza: -65 }), equipos: equipos(1, 2, 3, 5).map(d => ({ ...d, zona: d.i === 'laptop' ? 'Oficina' : 'Sala' })), facturas: [[-20, 64, 1], [-51, -20, 1]],
    prefs: prefs({ prueba: { baja: 574, sube: 211, ping: 5, cuando: 'Hoy, 08:40' }, autopago: true }) },
];

module.exports = function sembrar(bd, cifrar) {
  const mete = (t, o) => { const k = Object.keys(o); bd.corre(`INSERT INTO ${t} (${k}) VALUES (${k.map(() => '?')})`, ...k.map(x => o[x] ?? null)); };
  PLANES.forEach(([id, mbps, precio, nota]) => mete('planes', { id, mbps, precio, nota }));
  TITULOS.forEach(([id, t, tipo, g, y, dur, edad, s]) => mete('titulos', { id, t, tipo, g, y, dur, edad, s }));
  SUCURSALES.forEach(([tipo, nombre, direccion, semana, sabado, domingo]) => mete('sucursales', { tipo, nombre, direccion, semana, sabado, domingo }));
  TUTORIALES.forEach(([equipo, icono, min, pasos]) => mete('tutoriales', { equipo, icono, min, pasos: JSON.stringify(pasos) }));
  mete('anuncios', { t: 'Sube a 600 Mbps', d: 'Pruébalo 30 días al precio de tu plan actual.', b: 'Ver planes', a: 'planes', c: 'coral', caduca: fecha(20) });
  mete('anuncios', { t: `Mantenimiento el ${larga(fecha(6))}`, d: 'De 2:00 a 4:00 puede haber cortes breves en tu zona.', b: 'Ver detalles', a: 'aviso', c: 'hielo', caduca: fecha(6) });
  mete('anuncios', { t: 'Órbita 9, nueva temporada', d: 'Ocho episodios incluidos en Trama Cine.', b: 'Ver ahora', a: 'titulo', v: 'orbita', c: 'noche', caduca: fecha(40) });
  mete('tecnicos', { id: 1, nombre: 'Rubén Arce', tel: '555 0163', vehiculo: 'Camioneta blanca', placas: 'TRM-418' });

  let nf = 90210, np = 7001;
  for (const c of CLIENTES) {
    mete('clientes', { id: c.id, tel: c.tel, nombre: c.nombre, direccion: c.direccion, estado: c.estado, plan: c.plan, cubierto: c.cubierto ? fecha(c.cubierto) : null, corte: fecha(-19), ip: '203.0.113.' + (20 + nf % 200), ciudad: 'Ciudad Demo', zonas: JSON.stringify(c.zonas) });
    if (c.cuenta) mete('cuentas', { cliente_id: c.id, correo: c.cuenta[0], ...cifrar(c.cuenta[1]) });
    mete('preferencias', { cliente_id: c.id, datos: JSON.stringify(c.prefs) });
    c.equipos.forEach(d => mete('dispositivos', { cliente_id: c.id, ...d }));
    const monto = PLANES.find(p => p[0] === c.plan)[2] + 50;
    for (const [em, ve, pag] of c.facturas) {
      const pago = pag ? 'P-' + np++ : null, dia = fecha(Math.min(em + 6, 0));
      if (pago) mete('pagos', { id: pago, cliente_id: c.id, fecha: dia, monto: monto + 20, metodo: 'visa', estado: 'Aprobado' });
      mete('facturas', { id: nf++, cliente_id: c.id, emision: fecha(em), vence: fecha(ve), monto, pagada: pago && dia, pago_id: pago });
    }
    mete('notificaciones', { cliente_id: c.id, icono: 'alerta', titulo: `Mantenimiento el ${larga(fecha(6))}`, mensaje: 'De 2:00 a 4:00 puede haber cortes breves.', fecha: fecha(-1) });
    mete('notificaciones', { cliente_id: c.id, icono: 'cine', titulo: 'Nueva temporada de Órbita 9', mensaje: 'Ya está completa en Trama Cine.', fecha: fecha(-4), leida: 1 });
  }
  const M = 'TR-204518', O = 'TR-310775', dg = JSON.stringify({ equipos: 9, excelente: 7, buena: 1, deficiente: 1, red: 'Casa Solís', dbm: -76, router: 4, internet: 21 });
  mete('reportes', { folio: 48213, cliente_id: M, tipo: 'Wi-Fi débil', asunto: 'La cámara se desconecta', detalle: 'La cámara de la entrada se desconecta por las tardes.', fecha: fecha(-1), estado: 'Respondido', visita: fecha(0), turno: 'Tarde', tecnico_id: 1, codigo: '7304', diagnostico: dg });
  mete('reportes', { folio: 46907, cliente_id: M, tipo: 'Internet lento', asunto: 'Videollamadas con cortes', detalle: 'Se corta el audio en el estudio.', fecha: fecha(-49), estado: 'Cerrado', cerrado: fecha(-47), motivo: 'Se cambió el canal del Wi-Fi y la velocidad volvió a lo contratado.' });
  mete('reportes', { folio: 44120, cliente_id: M, tipo: 'Factura o cobro', asunto: 'Cargo duplicado', detalle: 'Me cobraron dos veces el mismo mes.', fecha: fecha(-87), estado: 'Cerrado', cerrado: fecha(-85), motivo: 'Se devolvió el cargo duplicado a la tarjeta.' });
  mete('reportes', { folio: 48190, cliente_id: O, tipo: 'Sin internet', asunto: 'No tengo servicio', detalle: 'Nada carga desde ayer.', fecha: fecha(-1), estado: 'Respondido' });
  const msj = (folio, autor, texto, n) => mete('mensajes', { folio, autor, texto, fecha: fecha(n) });
  msj(48213, 'soporte', 'Vimos señal baja en la entrada. Rubén te visita hoy por la tarde con un repetidor.', -1);
  msj(46907, 'soporte', 'Cambiamos el canal de tu Wi-Fi a distancia. ¿Mejoró?', -48); msj(46907, 'cliente', 'Sí, ya funciona bien. Gracias.', -47);
  msj(48190, 'soporte', 'Tu servicio está suspendido por falta de pago. Se reactiva en cuanto pagues desde la app.', -1);
  mete('notificaciones', { cliente_id: M, icono: 'tecnico', titulo: 'Rubén te visita hoy', mensaje: 'Llega entre las 14:00 y las 19:00.', fecha: fecha(0) });
  mete('notificaciones', { cliente_id: O, icono: 'recibo', titulo: 'Tu servicio está suspendido', mensaje: 'Paga tus facturas vencidas para reactivarlo.', fecha: fecha(-1) });
};
module.exports.fecha = fecha;
module.exports.modelo = { prefs, equipos, zonas };
