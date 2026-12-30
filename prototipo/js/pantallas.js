// Pantallas de cuenta, pagos, soporte, sucursales, TV y asistente.

// ---------- Fechas y saldo ----------
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const aFecha = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const isoDe = d => d.toLocaleDateString('sv-SE');
const enDias = n => { const d = new Date(); d.setDate(d.getDate() + n); return isoDe(d); };
const dias = iso => Math.round((aFecha(iso) - aFecha(enDias(0))) / 864e5);
const larga = iso => { const d = aFecha(iso); return `${d.getDate()} de ${MES[d.getMonth()]}`; };
const corta = iso => { const d = aFecha(iso); return `${d.getDate()} ${MES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`; };
const mesDe = iso => { const d = aFecha(iso), m = MES[d.getMonth()]; return `${m[0].toUpperCase()}${m.slice(1)} ${d.getFullYear()}`; };
const cuando = iso => { const n = dias(iso); return n === 0 ? 'hoy' : n === 1 ? 'mañana' : n === -1 ? 'ayer' : n > 0 ? `en ${n} días` : `hace ${-n} días`; };
const primeroDeMes = () => { const d = new Date(); return larga(isoDe(new Date(d.getFullYear(), d.getMonth() + 1, 1))); };
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const nombre1 = () => esc(S.cliente.nombre.split(' ')[0]);
const HORAS = { Mañana: 'de 9:00 a 13:00', Tarde: 'de 14:00 a 19:00' };
const textoVisita = r => `${dias(r.visita) === 0 ? 'Hoy' : larga(r.visita)}, ${HORAS[r.turno]}`;
function saldo() {
  const pend = S.facturas.filter(f => !f.pagada).sort((a, b) => a.vence < b.vence ? -1 : 1), susp = S.cliente.estado === 'Suspendido', sub = pend.reduce((s, f) => s + f.monto, 0);
  return { pend, susp, venc: pend.filter(f => dias(f.vence) < 0), rec: susp ? CARGOS.reconexion : 0, total: pend.length ? sub + CARGOS.plataforma + (susp ? CARGOS.reconexion : 0) : 0 };
}
const METODOS = { visa: 'Tarjeta terminada en 4821', rechazo: 'Tarjeta terminada en 0341 (de prueba, se rechaza)' };
const ESTADO = { Abierto: 't-medio', 'En revisión': 't-medio', Respondido: 't-bien', Cerrado: 't-suave' };
const marcaEstado = r => `<span class="estado ${ESTADO[r.estado]}" style="font-size:15px">${r.estado}</span>`;
const foto = (cl = '') => S.cliente.foto ? `<img class="avatar ${cl}" src="${esc(S.cliente.foto)}" alt="">` : `<span class="avatar ${cl}">${esc(S.cliente.nombre.split(' ').map(x => x[0]).slice(0, 2).join(''))}</span>`;
const ver = (a, i, t, d, v = '') => `<button data-a="${a}" data-v="${v}"><span class="ic">${ico(i)}</span><span class="crece"><h3>${t}</h3><small>${d}</small></span>${ico('sig')}</button>`;

// ---------- Vistas ----------
Object.assign(V, {
  login: () => marcoAcceso(`<form data-f="login"><header><h1>Entra a tu cuenta</h1></header>
    <label class="c" for="usuario">Correo o ID de servicio<input id="usuario" autocomplete="username" value="mariana@demo.example" required></label>
    ${campoClave('clave', 'Contraseña', 'current-password', 'demo1234')}<p class="err" role="alert" id="err"></p>
    <button class="b c w">Entrar</button><button type="button" class="en" data-a="recuperar" style="justify-self:center">Olvidé mi contraseña</button>
    <a class="b l w" href="#registro" style="text-decoration:none">Es mi primera vez, buscar mi servicio</a></form>
    <p class="pista">Al entrar aceptas los <a href="#terminos">términos y el aviso de privacidad</a>. Es una demo: no uses una contraseña real.<br><button class="en" data-a="restaurar">Restaurar los datos de ejemplo</button></p>`),

  registro() {
    const p = U.paso, c = U.hallado, barra = `<div class="pasos" role="img" aria-label="Paso ${p} de 4">${[1, 2, 3, 4].map(k => `<i class="${k <= p ? 'on' : ''}"></i>`).join('')}</div>`;
    return marcoAcceso(barra + [
      () => `<form data-f="buscar"><header><h1>Busquemos tu servicio</h1><p>Tu ID viene en la esquina superior de tu factura.</p></header>
        <label class="c" for="idserv">ID de servicio<input id="idserv" placeholder="TR-000000" autocapitalize="characters" required></label>
        <label class="c" for="tel">Teléfono registrado<input id="tel" type="tel" inputmode="tel" placeholder="555 0100" required></label>
        <p class="err" role="alert" id="err"></p><button class="b c w">Buscar servicio</button><a class="en" href="#login" style="justify-self:center">Ya tengo cuenta</a></form>
        <div class="pista"><p>Clientes de ejemplo en la base de datos</p><div class="fila" style="flex-wrap:wrap"><button class="en" data-a="demo" data-v="TR-310775|555 0119">Servicio suspendido</button><button class="en" data-a="demo" data-v="TR-427190|555 0133">Pagado por adelantado</button><button class="en" data-a="demo" data-v="TR-204518|555 0142">Ya registrado</button></div></div>`,
      () => `<form data-f="confirmar"><header><h1>¿Es este tu servicio?</h1><p>Ocultamos parte de los datos hasta que termines.</p></header>
        <div class="hallado">${hilos()}<dl><div><dt>Titular</dt><dd>${esc(c.nombre)}</dd></div><div><dt>Domicilio</dt><dd>${esc(c.direccion)}</dd></div><div><dt>Plan contratado</dt><dd>${c.plan}</dd></div></dl></div>
        <button class="b c w">Sí, vincular a mi perfil</button><button type="button" class="b l w" data-a="paso" data-v="1">No, buscar otro</button></form>`,
      () => `<form data-f="crear"><header><h1>Crea tu acceso</h1><p>Con esto entrarás a la app y al portal web.</p></header>
        <label class="c" for="correo">Correo electrónico<input id="correo" type="email" autocomplete="email" placeholder="nombre@correo.com" required></label>
        ${campoClave('clave1', 'Contraseña, mínimo 8 caracteres', 'new-password')}${campoClave('clave2', 'Repite la contraseña', 'new-password')}
        <label class="marca-c" for="acepta"><input type="checkbox" id="acepta" required><span>Acepto los <a href="#terminos" target="_blank">términos y el aviso de privacidad</a></span></label>
        <p class="err" role="alert" id="err"></p><button class="b c w">Crear mi cuenta</button></form>`,
      () => `<form data-f="entrar"><div class="hecho">${ico('ok')}</div><header><h1>Listo, ${esc(U.nombre)}</h1><p>El servicio ${esc(c.id)} quedó vinculado a tu perfil. Ya puedes ver tu factura, tu red y tus reportes.</p></header><button class="b c w">Ir a mi inicio</button></form>`,
    ][p - 1]());
  },

  terminos: () => `<div class="pag texto">${volver(S ? 'perfil' : 'login', S ? 'Mi perfil' : 'Entrar')}<header><h1>Términos y privacidad</h1><p>Texto de ejemplo para la demo, sin validez legal.</p></header>
    <section><h2>Qué datos guardamos</h2><p>Tu nombre, teléfono, domicilio y plan, para mostrarte tu servicio. Tu correo y tu contraseña cifrada, para que puedas entrar.</p></section>
    <section><h2>Para qué los usamos</h2><p>Para cobrar tu servicio, atender tus reportes y avisarte de cortes o pagos. No los compartimos con terceros para publicidad.</p></section>
    <section><h2>Tus derechos</h2><p>Puedes corregir tu correo o eliminar tu cuenta desde Mi perfil cuando quieras. Los comprobantes de tus pagos se conservan.</p></section>
    <section><h2>Pagos y reconexión</h2><p>El pago en línea suma ${pesos(CARGOS.plataforma)} por uso de plataforma. Si el servicio está suspendido, se agregan ${pesos(CARGOS.reconexion)} de reconexión inmediata.</p></section></div>`,

  actualizacion: () => marcoAcceso(`<form data-f="actualizar"><header><h1>Actualiza para continuar</h1><p>Tu versión ya no es compatible. La nueva corrige errores y mejora los pagos.</p></header>
    <div class="trio" style="grid-template-columns:1fr 1fr"><div><b>1.0.0</b><small>Tu versión</small></div><div><b>1.1.0</b><small>Nueva versión</small></div></div>
    <ul class="linea"><li class="ya">Mapa de tu técnico en tiempo real</li><li class="ya">Acceso a TV en vivo</li><li class="ya">Recibos en PDF</li></ul><button class="b c w">Actualizar ahora</button></form>`),

  inicio() {
    const s = saldo(), c = S.cliente, v0 = s.venc[0], cub = c.cubierto && dias(c.cubierto) > 0, sin = S.notificaciones.filter(n => !n.leida).length, z = 'style="background:#ffffff1f"';
    const cab = s.pend.length ? `<div class="debe" id="saldo"><div>${s.susp ? `<p class="aviso-s">${ico('alerta')}Tu servicio está suspendido</p>` : `<p style="margin-bottom:6px">${s.pend.length > 1 ? `${s.pend.length} facturas pendientes` : 'Factura de ' + MES[aFecha(s.pend[0].emision).getMonth()]}</p>`}
        <p class="monto num">$${Math.floor(s.total).toLocaleString('es-MX')}<sup>.00</sup></p><p class="s" style="margin-top:10px">${v0 ? `${pl(s.venc.length, 'factura vencida', 'facturas vencidas')}, la más antigua ${cuando(v0.vence)}` : `Vence el ${larga(s.pend[0].vence)}, ${cuando(s.pend[0].vence)}`}</p></div>
        <div class="fila" style="flex-wrap:wrap"><button class="b c" data-a="pagar">${s.susp ? 'Pagar y reactivar' : 'Pagar factura'}</button><button class="b" ${z} data-a="desglose">Ver desglose</button></div></div>`
      : `<div class="debe" id="saldo"><div><h1>${cub ? `Pagado hasta el ${larga(c.cubierto)}` : 'Estás al día'}</h1><p class="s" style="margin-top:8px">${cub ? `Te quedan ${dias(c.cubierto)} días cubiertos. No tienes que hacer nada.` : `Tu próxima factura llega el ${primeroDeMes()}.`}</p></div><a class="b" ${z} href="#facturas">Ver mis facturas</a></div>`;
    return `<div class="heroe">${hilos()}<div class="fila entre"><div class="fila">${foto()}<div><p class="s">Hola, ${nombre1()}</p><p style="font-weight:600">${esc(c.direccion.split(',')[0])}</p></div></div><a class="redondo" id="campana" href="#notificaciones" aria-label="Notificaciones, ${sin} sin leer">${ico('campana')}${sin ? `<b class="punto num">${sin}</b>` : ''}</a></div>${cab}</div>
    <div class="pag"><section><div class="fila entre"><h2>Tu servicio</h2><span class="estado ${s.susp ? 't-mal' : 't-bien'}">${c.estado}</span></div>
      <div class="servicio"><div><b class="num">${s.susp ? 0 : S.prueba.baja} Mbps</b><small>${s.susp ? 'Sin servicio' : `Última medición, de ${plan().mbps}`}</small></div><div><b class="num">${s.susp ? 0 : S.dispositivos.filter(d => !d.pausa).length}</b><small>Dispositivos en línea</small></div>
      <div class="an"><div class="dias" role="img" aria-label="Últimos 30 días">${Array.from({ length: 30 }, (_, k) => `<i class="${k === 29 + dias(c.corte) || (s.susp && k > 28) ? 'x' : ''}"></i>`).join('')}</div><small>Últimos 30 días, un corte de 40 minutos el ${larga(c.corte)}</small></div></div></section>
    <section id="atajos"><h2>Accesos directos</h2><div class="atajos"><a href="#red">${ico('vel')}Medir mi velocidad</a><a href="#reportar">${ico('alerta')}Reportar una falla</a><a href="#ayuda">${ico('hilo')}Preguntar a Hilo</a><a href="#sucursales">${ico('lugar')}Sucursales y pagos</a></div></section>
    <section><h2>Novedades</h2><div class="anuncios" tabindex="0" aria-label="Anuncios">${ANUNCIOS.map(a => `<article class="anuncio ${a.c}">${a.v ? escena(a.v) : ''}<h3>${esc(a.t)}</h3><p>${esc(a.d)}</p><button class="b p" data-a="${a.a}" data-v="${a.v || a.id}">${esc(a.b)}</button></article>`).join('')}</div></section></div>`;
  },

  notificaciones: () => `<div class="pag">${volver('inicio', 'Inicio')}<header><h1>Notificaciones</h1></header>${S.notificaciones.length ? `<div class="lista">${S.notificaciones.map(n => `<div><span class="ic">${ico(n.icono)}</span><span class="crece"><h3>${esc(n.titulo)}</h3><small>${esc(n.mensaje)}<br>${cuando(n.fecha)}</small></span><button class="redondo" data-a="borraAviso" data-v="${n.id}" aria-label="Eliminar ${esc(n.titulo)}">${ico('x')}</button></div>`).join('')}</div>` : '<div class="panel"><h3>No tienes notificaciones</h3><p>Aquí verás avisos de tus pagos, visitas y mantenimientos.</p></div>'}</div>`,

  facturas() {
    const s = saldo();
    return `<div class="pag">${volver('perfil', 'Mi perfil')}<header><h1>Mis facturas</h1></header>${s.pend.length ? `<div class="visita"><div class="fila entre" style="flex-wrap:wrap"><div><p class="s">Total a pagar</p><p class="num" style="font-size:38px;font-weight:650;letter-spacing:-.03em;line-height:1.1">${pesos(s.total)}</p></div><button class="b c" data-a="pagar">${s.susp ? 'Pagar y reactivar' : 'Pagar ahora'}</button></div></div>` : ''}
    <div class="lista">${S.facturas.map(f => `<button data-a="factura" data-v="${f.id}"><span class="ic">${ico('recibo')}</span><span class="crece"><h3>${mesDe(f.emision)}</h3><small class="estado ${f.pagada ? 't-bien' : dias(f.vence) < 0 ? 't-mal' : 't-medio'}">${f.pagada ? 'Pagada' : dias(f.vence) < 0 ? 'Venció ' + cuando(f.vence) : 'Vence el ' + larga(f.vence)}</small></span><b class="num">${pesos(f.monto)}</b>${ico('sig')}</button>`).join('')}</div></div>`;
  },

  sucursales() {
    const t = U.suc || 'Sucursal';
    return `<div class="pag">${volver('utilidades', 'Utilidades')}<header><h1>Dónde pagar en persona</h1></header><div class="chips" style="margin-block:-12px">${['Sucursal', 'Centro de pago'].map(x => `<button class="chip" aria-pressed="${x === t}" data-a="suc" data-v="${x}">${x === 'Sucursal' ? 'Sucursales' : 'Centros de pago'}</button>`).join('')}</div>
    <div class="lista">${SUCURSALES.filter(x => x.tipo === t).map(x => { const [ab, tx] = horario(x); return `<button data-a="sucursal" data-v="${x.id}"><span class="ic">${ico('lugar')}</span><span class="crece"><h3>${x.nombre}</h3><small>${x.direccion}</small><br><small class="estado ${ab ? 't-bien' : 't-mal'}">${tx}</small></span>${ico('sig')}</button>`; }).join('')}</div>
    <a class="b l" style="justify-self:start;text-decoration:none" href="#pase">${ico('pase')}Usar mi Pase preferente</a></div>`;
  },

  pase: () => `<div class="pag">${volver('utilidades', 'Utilidades')}<header><h1>Pase preferente</h1><p>Muéstralo en sucursal para pagar sin hacer fila.</p></header>
    <div class="pase"><div class="plan" style="border-radius:22px 22px 0 0">${hilos()}<div class="fila entre">${marca()}<span class="s">Preferente</span></div><div><p class="s">Titular</p><p style="font-size:26px;font-weight:650;letter-spacing:-.02em">${esc(S.cliente.nombre)}</p></div><p class="s">${S.plan}</p></div><div class="talon">${barrasPase(S.cliente.id)}<b class="num">${S.cliente.id}</b></div></div></div>`,

  tv() {
    const t = S.iptv;
    return `<div class="cine"><div class="pag">${volver('cine', 'Cine')}<header><h1>TV en vivo</h1><p>${t ? 'Usa este acceso en la app Trama TV de cualquier equipo.' : 'Crea un acceso para ver tus canales en la televisión, el celular o la computadora.'}</p></header><div class="dos-col" style="display:grid;gap:36px 48px">
    ${t ? `<section class="panel"><span class="estado t-bien">Acceso activo</span>${[['Usuario', t.usuario], ['Contraseña', t.clave]].map(([a, b]) => `<div class="fila"><span class="crece"><small>${a}</small><br><b style="font-size:20px;overflow-wrap:anywhere">${esc(b)}</b></span><button class="b l p" style="background:var(--linea)" data-a="copiar" data-v="${esc(b)}">Copiar</button></div>`).join('')}<button class="en" style="justify-self:start" data-a="otroTv">Crear otro acceso</button></section>`
      : `<form data-f="tv"><label class="c" for="tvu">Nombre de usuario<input id="tvu" minlength="8" maxlength="24" pattern="[A-Za-z0-9._\\-]+" title="Letras, números, punto o guion" placeholder="Mínimo 8 caracteres" required></label><label class="c" for="tvc">Contraseña para TV<input id="tvc" minlength="8" maxlength="24" autocomplete="off" placeholder="Mínimo 8 caracteres" required></label><small>Se mostrará en pantalla. No uses la contraseña de tu cuenta.</small><button class="b c">Crear acceso</button></form>`}
    <section id="guias"><h2>Cómo instalarla</h2><div class="lista">${TUTORIALES.map(x => ver('guia', x.icono, x.equipo, `${x.min} minutos`, x.id)).join('')}</div></section></div></div></div>`;
  },

  utilidades() {
    const ab = S.reportes.filter(r => r.estado !== 'Cerrado').length, t = S.tecnico;
    return `<div class="pag"><header><h1>Utilidades</h1></header><div class="dos-col" style="display:grid;gap:32px 48px">${t ? `<a class="visita" href="#tecnico" style="text-decoration:none"><div class="fila"><span class="avatar">${t.nombre.split(' ').map(x => x[0]).join('')}</span><div class="crece"><h2>${dias(t.visita) === 0 ? `${t.nombre.split(' ')[0]} va en camino` : 'Visita programada'}</h2><p class="s">${textoVisita(t)}</p></div>${ico('sig')}</div>${dias(t.visita) === 0 ? ruta() : ''}</a>` : `<div class="visita"><h2>Sin visitas programadas</h2><p class="s">Si algo falla, reporta y elige cuándo te visitamos.</p><a class="b c" style="justify-self:start;text-decoration:none" href="#reportar">Reportar una falla</a></div>`}
    <div class="lista">${enlace('reportar', 'alerta', 'Reportar una falla', 'Diagnóstico y visita técnica')}${enlace('reportes', 'lista', 'Mis reportes', `${pl(ab, 'abierto', 'abiertos')}, ${S.reportes.length} en total`)}${enlace('tecnico', 'tecnico', 'Mi técnico', t ? textoVisita(t) : 'Sin técnico asignado')}${enlace('parental', 'escudo', 'Control parental', S.filtro ? 'Filtro para adultos activado' : 'Filtro para adultos desactivado')}</div></div>
    <section><h2>Más herramientas</h2><div class="atajos"><a href="#ayuda">${ico('hilo')}Hilo, tu asistente</a><a href="#wifi">${ico('wifi')}Mi red Wi-Fi</a><a href="#sucursales">${ico('lugar')}Sucursales</a><a href="#pase">${ico('pase')}Pase preferente</a></div></section></div>`;
  },

  reportar: () => { const r = U.rep; return `<div class="pag">${volver('utilidades', 'Utilidades')}<header><h1>¿Qué está fallando?</h1></header><form data-f="reporte" style="gap:28px;max-width:820px">
    <div class="opciones dos">${FALLAS.map(f => `<button type="button" class="opcion" aria-pressed="${r.tipo === f.id}" data-a="falla" data-v="${f.id}"><span class="ic">${ico(f.i)}</span><span><h3>${f.id}</h3><small>${f.d}</small></span></button>`).join('')}</div>
    ${r.tipo ? `<label class="c" for="asu">Asunto<input id="asu" maxlength="80" placeholder="Ej. Sin internet desde ayer" value="${esc(r.a || '')}" required></label>
    <label class="c" for="det">Cuéntanos qué pasa<textarea id="det" maxlength="600" placeholder="Desde cuándo, en qué dispositivo o cuarto" required>${esc(r.d)}</textarea></label>
    <section><div class="fila"><span class="crece"><h3>Quiero una visita técnica</h3><small>Un técnico va a tu domicilio</small></span>${sw(r.v, 'conVisita', '', 'Quiero una visita técnica')}</div>${r.v ? `<label class="c" for="fvis">Fecha<input type="date" id="fvis" min="${enDias(1)}" max="${enDias(30)}" value="${r.f || enDias(1)}" required></label><div class="opciones dos" role="radiogroup" aria-label="Turno">${Object.entries(HORAS).map(([k, h]) => `<button type="button" class="opcion" role="radio" aria-checked="${r.t === k}" data-a="turno" data-v="${k}"><span><h3>${k}</h3><small>${h}</small></span></button>`).join('')}</div>` : ''}</section>
    <p class="err" role="alert" id="err"></p><div><button class="b c">Enviar reporte</button><p class="s" style="margin-top:10px">Al enviar revisamos tu red y adjuntamos el diagnóstico.</p></div>` : ''}</form></div>`; },

  tecnico() {
    const t = S.tecnico;
    if (!t) return `<div class="pag">${volver('utilidades', 'Utilidades')}<header><h1>Sin técnico asignado</h1><p>No tienes una visita programada. Si esperas una, escríbenos y lo revisamos.</p></header><div class="fila"><a class="b c" href="#reportar" style="text-decoration:none">Pedir una visita</a><button class="b l" data-a="contacto">Contactar a soporte</button></div></div>`;
    const hoy = dias(t.visita) === 0, r = S.reportes.find(x => x.folio === t.folio), ini = t.nombre.split(' ').map(x => x[0]).join('');
    return `<div class="pag">${volver('utilidades', 'Utilidades')}<header><h1>${hoy ? 'Tu técnico va en camino' : 'Tu visita está programada'}</h1><p>${textoVisita(t)}</p></header>
    <div class="dos-col ancha" style="display:grid;gap:28px 48px">${hoy ? `<div class="mapa-t">${mapa()}<div class="trio num"><div><b id="km">–</b><small>Distancia</small></div><div><b id="mins">–</b><small>Llega en</small></div><div><b id="est">En ruta</b><small>Estado</small></div></div></div>` : `<div class="panel"><h3>El mapa se activa el día de la visita</h3><p>Aquí verás por dónde va tu técnico y cuánto le falta.</p></div>`}
    <div style="display:grid;gap:20px;align-content:start"><div class="visita"><div class="fila"><span class="avatar">${ini}</span><div class="crece"><h2>${t.nombre}</h2><p class="s">${t.vehiculo}, placas ${t.placas}</p></div></div>${furgon()}<div class="fila"><button class="b c crece" data-a="llamar">${ico('tel')}Llamar</button><button class="b crece" style="background:#ffffff1f" data-a="reporte" data-v="${t.folio}">${ico('ayuda')}Mensaje</button></div></div>
    <section class="panel"><h3>Código de visita</h3><p class="codigo num">${t.codigo}</p><p style="font-size:15px">Pídele a ${t.nombre.split(' ')[0]} que te diga este código antes de dejarlo pasar. Si no lo sabe, no es nuestro técnico.</p></section></div></div>
    <section><h2>Reporte ${t.folio}</h2><p>${esc(r.asunto)}</p>${linea(r)}<button class="en" style="justify-self:start" data-a="reagendar">Cambiar fecha de la visita</button></section></div>`;
  },

  reportes() {
    const f = U.verRep, rs = S.reportes.filter(r => f === 'Todos' || (f === 'En proceso') === (r.estado !== 'Cerrado'));
    return `<div class="pag">${volver('utilidades', 'Utilidades')}<header class="fila entre" style="display:flex;flex-wrap:wrap"><h1>Mis reportes</h1><a class="b p c" href="#reportar" style="text-decoration:none">${ico('mas')}Nuevo reporte</a></header>
    <div class="chips" style="margin-block:-12px">${['Todos', 'En proceso', 'Cerrados'].map(x => `<button class="chip" aria-pressed="${x === f}" data-a="verRep" data-v="${x}">${x}</button>`).join('')}</div>
    ${rs.length ? `<div class="lista">${rs.map(r => `<button data-a="reporte" data-v="${r.folio}"><span class="ic">${ico(FALLAS.find(x => x.id === r.tipo)?.i || 'lista')}</span><span class="crece"><h3>${esc(r.asunto)}</h3><small>Folio ${r.folio}, ${corta(r.fecha)}</small></span>${marcaEstado(r)}</button>`).join('')}</div>` : '<div class="panel"><h3>No hay reportes en esta lista</h3><p>Cuando envíes uno, aquí verás su avance.</p></div>'}</div>`;
  },

  ayuda: () => `<div class="pag" style="max-width:760px">${volver('utilidades', 'Utilidades')}<header class="fila" style="display:flex"><span class="avatar">${ico('hilo')}</span><div><h1>Hilo</h1><p>Tu asistente. Demo con respuestas programadas.</p></div></header><div class="chat" aria-live="polite"><p>Hola, ${nombre1()}. Puedo revisar tu saldo, tu velocidad, tu visita o tus reportes. ¿Qué necesitas?</p>${U.chat.map(m => `<p class="${m.yo ? 'yo' : ''}">${esc(m.t)}${m.r ? `<br><a class="en" href="#${m.r[0]}">${m.r[1]}</a>` : ''}</p>`).join('')}</div>
    <div class="chips">${['¿Cuánto debo?', 'Mi internet está lento', '¿Cuándo viene el técnico?', '¿Dónde puedo pagar?', '¿Cómo veo TV?'].map(t => `<button class="chip" data-a="preg" data-v="${t}">${t}</button>`).join('')}</div>
    <form data-f="chat" style="display:flex;gap:10px"><input id="msg" maxlength="300" placeholder="Escribe tu mensaje" aria-label="Mensaje" required><button class="b">Enviar</button></form></div>`,

  perfil() {
    const c = S.cliente, ok = c.correoOk;
    return `<div class="pag"><header class="fila" style="display:flex;gap:16px"><button data-a="foto" class="foto" aria-label="Cambiar foto de perfil">${foto('g')}<i>${ico('camara')}</i></button><div class="crece"><h1>${esc(c.nombre)}</h1><p>Servicio ${c.id}, <span class="${c.estado === 'Activo' ? 't-bien' : 't-mal'}" style="font-weight:600">${c.estado.toLowerCase()}</span></p></div></header>
    <div class="dos-col" style="display:grid;gap:36px 48px"><div style="display:grid;gap:36px;align-content:start"><section class="plan">${hilos()}<div><p class="s">Tu plan</p><p style="font-size:34px;font-weight:650;letter-spacing:-.03em;line-height:1.15">${S.plan}</p></div><div class="fila" style="gap:28px"><div><b class="num" style="font-size:22px">${plan().mbps}</b><p class="s">Mbps</p></div><div><b class="num" style="font-size:22px">$${plan().precio}</b><p class="s">al mes</p></div></div>${S.planNuevo ? `<p>Cambias a ${S.planNuevo} el ${primeroDeMes()}.</p>` : ''}<button class="b c" style="justify-self:start" data-a="planes">${S.planNuevo ? 'Revisar cambio' : 'Cambiar de plan'}</button></section>
      <section><div class="fila entre"><h2>Estado de tu perfil</h2><span class="estado ${ok ? 't-bien' : 't-medio'}">${ok ? 'Verificado' : 'Falta un paso'}</span></div><ul class="linea"><li class="ya">Servicio vinculado</li><li class="ya">Teléfono confirmado, ${c.tel.slice(0, 3)} ${c.tel.slice(3)}</li><li class="${ok ? 'ya' : 'hoy'}">${ok ? 'Correo confirmado' : c.conCuenta ? 'Confirma tu correo' : 'Crea tu cuenta para agregar un correo'}${ok || !c.conCuenta ? '' : `<br><button class="en" data-a="correo">Confirmar ahora</button>`}</li></ul></section>
      <section><h2>Pagos</h2><div class="lista">${enlace('facturas', 'recibo', 'Mis facturas', saldo().pend.length ? pl(saldo().pend.length, 'pendiente', 'pendientes') : 'Todas pagadas')}${ver('transferencia', 'tarjeta', 'Pagar por transferencia', 'Ver los datos bancarios')}<div><span class="crece"><h3>Pago automático</h3><small>${S.autopago ? 'Se cobra al vencer cada factura' : 'Desactivado'}</small></span>${sw(S.autopago, 'autopago', '', 'Pago automático')}</div></div></section></div>
    <div style="display:grid;gap:36px;align-content:start"><section><h2>Mi información</h2><div class="lista">${ver('cambiaCorreo', 'ayuda', 'Correo', esc(c.correo) || 'Sin correo')}${ver('contacto', 'tel', 'Contacto y redes', 'WhatsApp, teléfono y redes sociales')}</div></section>
      <section><h2>Avisos</h2><div class="lista">${[['factura', 'Vencimiento de factura'], ['servicio', 'Cortes y mantenimiento'], ['cine', 'Estrenos de Trama Cine']].map(([k, t]) => `<div><h3 class="crece">${t}</h3>${sw(S.avisos[k], 'avisar', k, t)}</div>`).join('')}</div></section>
      <section><h2>Apariencia</h2>${grupo('tema', { sistema: 'Automático', claro: 'Claro', oscuro: 'Oscuro' })}${grupo('temporada', { normal: 'Clásica', navidad: 'Navidad', verano: 'Verano' })}</section>
      <section><h2>¿Qué te parece la app?</h2><div class="estrellas" role="group" aria-label="Calificación">${[1, 2, 3, 4, 5].map(k => `<button data-a="calificar" data-v="${k}" class="${k <= S.calificacion ? 'on' : ''}" aria-pressed="${k === S.calificacion}" aria-label="${pl(k, 'estrella', 'estrellas')}">${ico('estrella')}</button>`).join('')}</div></section>
      <section class="lista">${ver('tutorial', 'hilo', 'Ver el recorrido', 'Conoce la app en tres pasos')}${enlace('terminos', 'escudo', 'Términos y privacidad', 'Cómo usamos tus datos')}${ver('eliminar', 'x', 'Eliminar mi cuenta', 'No cancela tu servicio de internet')}</section>
      <button class="b l" data-a="salir">${ico('salir')}Cerrar sesión</button></div></div></div>`;
  },
});
const grupo = (k, o) => `<div class="chips">${Object.entries(o).map(([v, t]) => `<button class="chip" aria-pressed="${S[k] === v}" data-a="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;

// ---------- Piezas ----------
function horario(x) {
  const n = new Date(), hhmm = n.toTimeString().slice(0, 5), de = d => [x.domingo, x.semana, x.semana, x.semana, x.semana, x.semana, x.sabado][d], h = de(n.getDay())?.split('-');
  if (h && hhmm >= h[0] && hhmm < h[1]) return [true, `Abierto, cierra a las ${h[1]}`];
  if (h && hhmm < h[0]) return [false, `Cerrado, abre hoy a las ${h[0]}`];
  for (let k = 1; k < 8; k++) { const d = (n.getDay() + k) % 7, z = de(d); if (z) return [false, `Cerrado, abre ${k === 1 ? 'mañana' : 'el ' + ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][d]} a las ${z.split('-')[0]}`]; }
  return [false, 'Cerrado'];
}
function barrasPase(id) { let x = 0, p = ''; for (const ch of id + id) { const c = ch.charCodeAt(0); for (let k = 0; k < 4; k++) { const w = 1 + (c >> k & 1) * 1.6; p += `<path d="M${x.toFixed(1)} 0h${w}v60h-${w}z"/>`; x += w + 1.4 + (c >> (k + 2) & 1); } } return `<svg viewBox="0 0 ${x.toFixed(1)} 60" preserveAspectRatio="none" aria-hidden="true">${p}</svg>`; }
const furgon = () => `<svg class="furgon" viewBox="0 0 300 96" role="img" aria-label="Camioneta blanca"><ellipse cx="150" cy="86" rx="132" ry="6" fill="#02181c"/><path fill="#f4f8f8" d="M30 78V26q0-8 8-8h142q22 0 36 16l18 20 30 6q8 2 8 10v8z"/><path fill="#c9d8d8" d="M30 62h242v16H30z"/><path fill="#8fc7cc" d="M186 26q14 2 24 13l13 15h-37z"/><path fill="#ff6a4d" d="M30 44h146v7H30zM30 54h146v3H30z"/><path stroke="#b5c6c6" stroke-width="2" d="M180 20v56M104 20v56"/><path fill="#ffe3a3" d="M262 62h10v8h-10z"/><g fill="#12292d"><circle cx="76" cy="78" r="15"/><circle cx="222" cy="78" r="15"/></g><g fill="#9fb3b5"><circle cx="76" cy="78" r="6"/><circle cx="222" cy="78" r="6"/></g></svg>`;
const mapa = () => `<svg class="calles" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mapa ilustrado con la ruta del técnico"><path class="ma" d="M0 0h600v400H0z"/><path class="mr" d="M-10 330q120-60 220-10t210-20 200 40v70H-10z"/><path class="mp" d="M392 44h120v84H392zM60 60h92v70H60z"/>
  <g class="mc"><path d="M0 40h600M0 146h600M0 246h600M40 0v300M176 0v320M300 0v400M372 0v320M530 0v330"/></g><g class="mf"><path d="M0 196h176M300 92h72M240 0v146M452 146v100"/></g>
  <g class="mt"><text x="452" y="92">Parque</text><text x="106" y="100">Mercado</text><text x="470" y="370">Río</text></g>
  <path id="camino" class="mv" d="M40 40H176V146H300V246H530V146"/><path id="falta" class="mv f" d="M40 40H176V146H300V246H530V146"/>
  <g transform="translate(530 146)"><circle r="19" class="mh"/><path d="M-8 1 0-7 8 1v8H-8z" fill="#fff"/></g><g id="van"><circle r="19" fill="#ff6a4d"/><path d="M-10-5h12v9h-12zM3-2h4l3 3v3H3z" fill="#2a0c04"/><circle cx="-5" cy="6" r="2.500" fill="#2a0c04"/><circle cx="5" cy="6" r="2.500" fill="#2a0c04"/></g></svg>`;
// Posición simulada: la camioneta avanza y al llegar vuelve a empezar.
setInterval(() => {
  const c = $('#camino'); if (!c) return; const L = c.getTotalLength(), p = Math.min(1, .3 + (Date.now() % 100000) / 100000 * .78), q = c.getPointAtLength(L * p), km = (1 - p) * 5.2;
  $('#van').setAttribute('transform', `translate(${q.x} ${q.y})`); const f = $('#falta'); f.style.strokeDasharray = `${L * p} ${L}`;
  $('#km').textContent = p === 1 ? '0 km' : km.toFixed(1) + ' km'; $('#mins').textContent = p === 1 ? 'Ahora' : Math.ceil(km * 3) + ' min'; $('#est').textContent = p === 1 ? 'Llegó' : 'En ruta';
}, 200);
function linea(r) {
  const P = ['Recibido', 'Revisado por soporte', r.visita ? `Visita: ${textoVisita(r)}` : 'En atención', r.cerrado ? `Cerrado el ${larga(r.cerrado)}` : 'Resuelto'], paso = { Abierto: 1, 'En revisión': 1, Respondido: 2, Cerrado: 4 }[r.estado];
  return `<ul class="linea">${P.map((t, k) => `<li class="${k < paso ? 'ya' : k === paso ? 'hoy' : ''}">${esc(t)}</li>`).join('')}</ul>`;
}
const desglose = () => { const s = saldo(); return `${s.pend.map(f => renglon(`Factura ${f.id}<br><small>${mesDe(f.emision)}</small>`, pesos(f.monto))).join('')}${renglon('Uso de plataforma', pesos(CARGOS.plataforma))}${s.rec ? renglon('Reconexión inmediata', pesos(s.rec)) : ''}${renglon('Total', pesos(s.total), 1)}`; };
const falla = e => { const p = (D.open ? D : document).querySelector('.err'); if (p) p.textContent = e.message; else aviso(e.message); };
const hecho = async (f, msj) => { await f(); await recargar(); pintar(); if (msj) aviso(msj); };

function responder(t) {
  const m = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), s = saldo(), has = r => r.test(m); let a;
  if (has(/tecnico|visita|cuando viene/)) a = S.tecnico ? [`${S.tecnico.nombre} tiene tu visita: ${textoVisita(S.tecnico)}.`, ['tecnico', 'Ver el mapa']] : ['No tienes una visita programada. Puedes pedirla al reportar una falla.', ['reportar', 'Pedir visita']];
  else if (has(/donde|sucursal|efectivo|tienda/)) a = ['Puedes pagar en sucursal o en un centro de pago. Ahí te digo cuáles están abiertos.', ['sucursales', 'Ver lugares']];
  else if (has(/debo|saldo|pag|factura|cobr|suspend/)) a = s.pend.length ? [`Debes ${pesos(s.total)}${s.susp ? '. Tu servicio está suspendido y se reactiva al pagar' : `, vence el ${larga(s.pend[0].vence)}`}. Incluye ${pesos(CARGOS.plataforma)} de plataforma${s.rec ? ` y ${pesos(s.rec)} de reconexión` : ''}.`, ['facturas', 'Ver y pagar']] : ['No tienes facturas pendientes.', ['facturas', 'Ver mis facturas']];
  else if (has(/lent|velocidad|internet|falla|corte|wifi|wi-fi/)) { const w = [...S.cliente.zonas].sort((x, y) => x.dbm - y.dbm)[0]; a = [`Tu última medición fue de ${S.prueba.baja} Mbps de ${plan().mbps}. La zona con menos señal es ${w.n}. Acércate al módem y mide otra vez.`, ['red', 'Medir ahora']]; }
  else if (has(/tv|canal|pelicula|serie|cine/)) a = [S.iptv ? `Tu usuario de TV es ${S.iptv.usuario}. Instala Trama TV y entra con él.` : 'Primero crea tu acceso de TV. Después instala la app Trama TV en tu equipo.', ['tv', 'Abrir TV en vivo']];
  else if (has(/reporte|folio/)) a = [`Tienes ${pl(S.reportes.filter(r => r.estado !== 'Cerrado').length, 'reporte abierto', 'reportes abiertos')}.`, ['reportes', 'Ver mis reportes']];
  else if (has(/plan|megas|subir/)) a = [`Tienes ${S.plan}, de ${plan().mbps} Mbps por $${plan().precio} al mes. Puedes cambiarlo en tu perfil.`, ['perfil', 'Ver mi plan']];
  else if (has(/hola|gracias/)) a = ['Aquí estoy para ayudarte con tu servicio.'];
  else a = ['No tengo respuesta para eso. Puedo ayudarte con pagos, velocidad, visitas, reportes y TV.'];
  U.chat.push({ yo: 1, t }, { t: a[0], r: a[1] }); pintar(); $('main').scrollTop = 1e6;
}

// Recorrido guiado
const GUIA = [['#saldo', 'Tu saldo, siempre a la vista', 'Mira cuánto debes, cuándo vence y paga desde aquí.'], ['#atajos', 'Atajos a lo que más usas', 'Mide tu internet, reporta una falla o pregunta a Hilo.'], ['#campana', 'Tus avisos', 'Pagos, visitas y mantenimientos llegan a esta campana.']];
function recorrido(k = 0) {
  $('#guia')?.remove(); const g = GUIA[k], el = g && $(g[0]); if (!el) return;
  el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(), abajo = r.bottom + 220 < innerHeight, n = document.createElement('div'); n.id = 'guia'; n.setAttribute('role', 'dialog'); n.setAttribute('aria-label', g[1]);
  n.innerHTML = `<i style="left:${r.left - 8}px;top:${r.top - 8}px;width:${r.width + 16}px;height:${r.height + 16}px"></i><div style="${abajo ? `top:${r.bottom + 22}px` : `bottom:${Math.max(16, innerHeight - r.top + 22)}px`}"><small>Paso ${k + 1} de ${GUIA.length}</small><h2>${g[1]}</h2><p>${g[2]}</p><div class="fila entre"><button class="en" id="gx">Omitir</button><button class="b c p" id="gs">${k + 1 < GUIA.length ? 'Siguiente' : 'Terminar'}</button></div></div>`;
  document.body.append(n); $('#gx').onclick = () => n.remove(); $('#gs').onclick = () => { n.remove(); recorrido(k + 1); }; $('#gs').focus();
}

// ---------- Acciones ----------
Object.assign(A, {
  demo: v => { [$('#idserv').value, $('#tel').value] = v.split('|'); }, paso: v => { U.paso = +v; pintar(); },
  recuperar: () => hoja('Recupera tu contraseña', `<form data-f="recupera"><label class="c" for="rec">Correo de tu cuenta<input id="rec" type="email" placeholder="nombre@correo.com" required></label><button class="b c w">Enviar enlace</button><small>La demo no envía correos.</small></form>`),
  restaurar: async () => { try { await api('POST', 'reiniciar'); ponToken(null); S = null; if (DEMO) await entrarCon((await api('POST', 'demo', { cliente: DEMO })).token); aviso('Datos restaurados'); } catch (e) { falla(e); } },
  salir: () => { api('POST', 'salir').catch(() => {}); canal?.close(); ponToken(null); S = null; U.chat = []; location.hash = 'login'; },
  info: v => { const a = ANUNCIOS.find(x => x.id === +v); hoja(esc(a.t), `<p>${esc(a.d)}</p><button class="b w" data-a="cerrar">Entendido</button>`); },
  aviso: () => hoja('Mantenimiento programado', `<p>Renovaremos equipo en tu zona de 2:00 a 4:00. Puede haber cortes de hasta 10 minutos. No tienes que hacer nada.</p><button class="b w" data-a="cerrar">Entendido</button>`),
  borraAviso: v => hecho(() => api('DELETE', 'notificacion', { id: v }), 'Notificación eliminada').catch(falla),

  desglose: () => hoja('Desglose', `${desglose()}<button class="b c w" data-a="pagar">Pagar ${pesos(saldo().total)}</button>`),
  pagar: () => hoja('Pagar tu servicio', `<form data-f="pagar">${desglose()}<div class="opciones" role="radiogroup" aria-label="Forma de pago">${Object.entries(METODOS).map(([k, t]) => `<button type="button" class="opcion" role="radio" aria-checked="${S.metodo === k}" data-a="metodo" data-v="${k}"><span class="ic">${ico('tarjeta')}</span><h3>${t}</h3></button>`).join('')}</div>
    <label class="c" for="cpago">Correo para tu comprobante<input id="cpago" type="email" value="${esc(S.cliente.correo)}" placeholder="nombre@correo.com" required></label><p class="err" role="alert"></p><button class="b c w">Pagar ${pesos(saldo().total)}</button><small style="text-align:center">Pago simulado, no se cobra nada</small></form>`),
  metodo: v => { S.metodo = v; guardar(); D.querySelectorAll('[data-a=metodo]').forEach(b => b.setAttribute('aria-checked', b.dataset.v === v)); },
  factura: v => { const f = S.facturas.find(x => x.id === +v); hoja(`Factura ${f.id}`, `<span class="estado ${f.pagada ? 't-bien' : dias(f.vence) < 0 ? 't-mal' : 't-medio'}">${f.pagada ? `Pagada el ${larga(f.pagada)}` : dias(f.vence) < 0 ? `Vencida ${cuando(f.vence)}` : `Vence el ${larga(f.vence)}`}</span>${renglon('Mensualidad ' + S.plan, pesos(f.monto - 50))}${renglon('Trama Cine', pesos(50))}${renglon('Total de la factura', pesos(f.monto), 1)}${f.pagada ? `<button class="b w" data-a="recibo" data-v="${f.id}">Descargar recibo en PDF</button>` : `<button class="b c w" data-a="pagar">Pagar en línea</button><small>En línea se suman ${pesos(CARGOS.plataforma)} de plataforma${saldo().rec ? ` y ${pesos(CARGOS.reconexion)} de reconexión` : ''}. En sucursal no se cobra la plataforma.</small>`}`, `Emitida el ${larga(f.emision)}`); },
  recibo: async v => { try { if (LOCAL) { aviso(LOCAL.recibo(v, token)); return; } const u = URL.createObjectURL(await api('GET', 'recibo?id=' + v)), a = document.createElement('a'); a.href = u; a.download = `recibo-${v}.pdf`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); aviso('Recibo descargado'); } catch (e) { falla(e); } },
  transferencia: () => hoja('Pagar por transferencia', `${renglon('Banco', 'Banco Demo')}${renglon('Beneficiario', 'Trama Internet')}${renglon('Cuenta', '0000 0000 0000')}${renglon('Referencia', S.cliente.id)}<p class="s">Datos de ejemplo. No hagas ninguna transferencia.</p><button class="b w" data-a="copiar" data-v="${S.cliente.id}">Copiar referencia</button>`),
  copiar: async v => { try { await navigator.clipboard.writeText(v); aviso('Copiado'); } catch { aviso('No se pudo copiar. Selecciona el texto.'); } },
  elegir: v => { S.planNuevo = v === S.plan ? null : v; D.close(); cambia(S.planNuevo ? `Cambias a ${v} el ${primeroDeMes()}` : `Sigues en ${v}`); },

  suc: v => { U.suc = v; pintar(); },
  sucursal: v => { const x = SUCURSALES.find(s => s.id === +v), [ab, t] = horario(x), h = z => z ? z.replace('-', ' a ') : 'Cerrado'; hoja(x.nombre, `<span class="estado ${ab ? 't-bien' : 't-mal'}">${t}</span><p>${x.direccion}</p>${renglon('Lunes a viernes', h(x.semana))}${renglon('Sábado', h(x.sabado))}${renglon('Domingo', h(x.domingo))}<button class="b c w" data-a="copiar" data-v="${esc(x.direccion)}">Copiar dirección</button><small>Lugar ficticio. En la versión final este botón abrirá el mapa.</small>`, x.tipo); },
  guia: v => { const t = TUTORIALES.find(x => x.id === +v); hoja(t.equipo, `<ol class="pasos-n">${t.pasos.map(p => `<li>${p}</li>`).join('')}</ol><button class="b l w" data-a="contacto">Necesito ayuda</button>`, `${t.min} minutos`); },
  otroTv: () => { S.iptv = null; cambia(); },

  correo: () => hecho(() => api('POST', 'confirmar'), 'Correo confirmado').catch(falla),
  cambiaCorreo: () => S.cliente.conCuenta ? hoja('Cambia tu correo', `<form data-f="correo"><label class="c" for="cs">ID de servicio<input id="cs" placeholder="${S.cliente.id}" required></label><label class="c" for="ca">Correo actual<input id="ca" type="email" required></label><label class="c" for="cn">Correo nuevo<input id="cn" type="email" required></label><label class="c" for="cn2">Repite el correo nuevo<input id="cn2" type="email" required></label><p class="err" role="alert"></p><button class="b c w">Cambiar correo</button></form>`) : aviso('Crea tu cuenta para agregar un correo'),
  contacto: () => hoja('Contacto y redes', `<div class="lista">${[['WhatsApp', '555 0100'], ['Teléfono, las 24 horas', '555 0101'], ['Facebook', '@trama.demo'], ['Instagram', '@trama.demo'], ['TikTok', '@trama.demo']].map(([a, b]) => `<div><span class="crece"><h3>${a}</h3><small>${b}</small></span><button class="b l p" data-a="copiar" data-v="${b}">Copiar</button></div>`).join('')}</div><small>Datos de ejemplo.</small>`),
  foto: () => { if (!S.cliente.conCuenta) return aviso('Crea tu cuenta para guardar una foto'); const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async () => { try { const b = await createImageBitmap(i.files[0]), k = document.createElement('canvas'), l = Math.min(b.width, b.height); k.width = k.height = 256; k.getContext('2d').drawImage(b, (b.width - l) / 2, (b.height - l) / 2, l, l, 0, 0, 256, 256); await hecho(() => api('POST', 'foto', { foto: k.toDataURL('image/jpeg', .85) }), 'Foto actualizada'); } catch { aviso('Esa imagen no se puede usar'); } }; i.click(); },
  eliminar: () => hoja('Eliminar mi cuenta', `<p>Borraremos tu acceso a la app y al portal. Esto no se puede deshacer.</p><p><b>Tu servicio de internet no se cancela</b> y tus comprobantes se conservan.</p>${S.cliente.conCuenta ? `<form data-f="eliminar">${campoClave('dclave', 'Escribe tu contraseña', 'current-password')}<p class="err" role="alert"></p><button class="b c w">Eliminar mi cuenta</button></form>` : '<p>Este cliente de ejemplo todavía no tiene cuenta.</p>'}`),
  tema: v => { S.tema = v; cambia(); }, temporada: v => { S.temporada = v; cambia(); },
  calificar: v => { S.calificacion = +v; cambia('Gracias por tu opinión'); },
  tutorial: () => { location.hash = 'inicio'; setTimeout(recorrido, 200); },
  filtroAd: () => { S.filtro = !S.filtro; cambia(S.filtro ? 'Sitios para adultos bloqueados' : 'Filtro desactivado'); },

  guardaRep: () => { if ($('#det')) { U.rep.a = $('#asu').value; U.rep.d = $('#det').value; U.rep.f = $('#fvis')?.value || U.rep.f; } },
  falla: v => { A.guardaRep(); U.rep.tipo = v; pintar(); }, conVisita: () => { A.guardaRep(); U.rep.v = !U.rep.v; pintar(); }, turno: v => { A.guardaRep(); U.rep.t = v; pintar(); },
  reporte: v => {
    const r = S.reportes.find(x => x.folio === +v), d = r.diagnostico, ab = r.estado !== 'Cerrado';
    hoja(esc(r.asunto), `<div class="fila entre">${marcaEstado(r)}<small>${esc(r.tipo)}</small></div><p>${esc(r.detalle)}</p>${linea(r)}${r.motivo ? `<div class="panel"><h3>Motivo de cierre</h3><p>${esc(r.motivo)}</p></div>` : ''}
    ${d ? `<details><summary>Diagnóstico adjunto</summary>${renglon('Equipos conectados', d.equipos)}${renglon('Con buena conexión', d.excelente + d.buena)}${renglon('Con conexión deficiente', d.deficiente)}${renglon('Señal más baja', d.dbm + ' dBm')}${renglon('Respuesta del módem', d.router + ' ms')}${renglon('Respuesta de internet', d.internet == null ? 'Sin respuesta' : d.internet + ' ms')}</details>` : ''}
    <section><h3>Conversación</h3><div class="chat">${r.mensajes.length ? r.mensajes.map(m => `<p class="${m.autor === 'cliente' ? 'yo' : ''}">${esc(m.texto)}<br><small style="color:inherit;opacity:.8">${m.autor === 'cliente' ? 'Tú' : 'Soporte'}, ${cuando(m.fecha)}</small></p>`).join('') : '<small>Soporte aún no responde.</small>'}</div>
    ${ab ? `<form data-f="mensaje" data-v="${r.folio}" style="display:flex;gap:10px"><input id="rmsg" maxlength="600" placeholder="Escribe a soporte" aria-label="Mensaje a soporte" required><button class="b">Enviar</button></form><button class="en" style="justify-self:start" data-a="cerrarRep" data-v="${r.folio}">Ya se resolvió, cerrar reporte</button>` : ''}</section>`, `Folio ${r.folio}, ${corta(r.fecha)}`); D.dataset.folio = v;
  },
  cerrarRep: async v => { try { await api('POST', 'cerrar', { folio: v }); D.close(); await recargar(); pintar(); aviso('Reporte cerrado'); } catch (e) { aviso(e.message); } },
  llamar: () => hoja(`Llamar a ${S.tecnico.nombre.split(' ')[0]}`, `<p class="codigo num" style="letter-spacing:0">${S.tecnico.tel}</p><p>Número de ejemplo: la demo no hace llamadas.</p>`),
  reagendar: () => { const t = S.tecnico; hoja('Cambiar fecha de la visita', `<form data-f="visita"><label class="c" for="vf">Fecha<input type="date" id="vf" min="${enDias(0)}" max="${enDias(30)}" value="${t.visita}" required></label><label class="c" for="vt">Turno<select id="vt">${Object.entries(HORAS).map(([k, h]) => `<option value="${k}" ${t.turno === k ? 'selected' : ''}>${k}, ${h}</option>`).join('')}</select></label><p class="err" role="alert"></p><button class="b c w">Guardar</button></form>`); },
  preg: responder,
});

const espera = ms => new Promise(r => setTimeout(r, ms));
Object.assign(F, {
  login: async () => { try { const r = await api('POST', 'login', { usuario: $('#usuario').value, clave: $('#clave').value }); await entrarCon(r.token); location.hash = 'inicio'; } catch (e) { falla(e); } },
  buscar: async () => { const id = $('#idserv').value, tel = $('#tel').value; try { U.hallado = { ...await api('POST', 'buscar', { id, tel }), tel }; U.paso = 2; pintar(); } catch (e) { falla(e); } },
  confirmar: () => { U.paso = 3; pintar(); },
  crear: async () => { if ($('#clave1').value !== $('#clave2').value) return falla(new Error('Las contraseñas no coinciden.')); try { const r = await api('POST', 'registro', { id: U.hallado.id, tel: U.hallado.tel, correo: $('#correo').value, clave: $('#clave1').value, acepta: $('#acepta').checked }); U.nombre = r.nombre.split(' ')[0]; await entrarCon(r.token); U.paso = 4; pintar(); } catch (e) { falla(e); } },
  entrar: () => { U.paso = 1; A.tutorial(); },
  actualizar: () => { location.hash = S ? 'inicio' : 'login'; setTimeout(() => aviso('Actualización simulada'), 100); },
  recupera: () => { D.close(); aviso('Si el correo existe, recibirá un enlace'); },
  pagar: async f => {
    const b = f.querySelector('.b.c'), t = b.textContent; b.disabled = true; b.textContent = 'Procesando…';
    try {
      const [r] = await Promise.all([api('POST', 'pagar', { total: saldo().total, metodo: S.metodo, correo: $('#cpago').value }), espera(900)]); await recargar(); pintar();
      if (r.ok) hoja('Pago recibido', `<div class="hecho">${ico('ok')}</div><div>${renglon('Pagaste', pesos(r.total))}${renglon('Folio', r.id)}</div><p>${r.reactivado ? 'Tu servicio ya está activo otra vez.' : 'Tu servicio sigue activo.'} En la versión final enviaremos el comprobante a ${esc(r.correo)}.</p><button class="b w" data-a="recibo" data-v="${S.facturas.find(x => x.pago_id === r.id).id}">Descargar recibo en PDF</button><button class="b l w" data-a="cerrar">Listo</button>`);
      else hoja('Tu pago no pasó', `<div class="hecho no">${ico('x')}</div><p>El banco rechazó la tarjeta. <b>No se hizo ningún cargo.</b> Prueba con otra tarjeta o paga por transferencia.</p>${renglon('ID de transacción', r.id)}<button class="b c w" data-a="pagar">Intentar de nuevo</button><button class="b l w" data-a="contacto">Contactar a soporte</button>`);
    } catch (e) { falla(e); b.disabled = false; b.textContent = t; }
  },
  nombre: f => { S.dispositivos.find(d => d.id === +f.dataset.v).n = $('#nom').value.trim(); D.close(); cambia('Nombre guardado'); },
  wifi: () => { S.wifi.red = $('#ssid').value.trim(); S.wifi.clave = $('#wclave').value; cambia('Red actualizada'); },
  tv: () => { S.iptv = { usuario: $('#tvu').value.trim(), clave: $('#tvc').value }; cambia('Acceso creado'); },
  chat: () => responder($('#msg').value.trim()),
  correo: async () => { if ($('#cn').value !== $('#cn2').value) return falla(new Error('Los correos nuevos no coinciden.')); try { await api('POST', 'correo', { servicio: $('#cs').value, actual: $('#ca').value, nuevo: $('#cn').value }); D.close(); await recargar(); pintar(); aviso('Correo actualizado. Confírmalo.'); } catch (e) { falla(e); } },
  eliminar: async () => { try { await api('POST', 'eliminar', { clave: $('#dclave').value }); D.close(); A.salir(); aviso('Tu cuenta fue eliminada'); } catch (e) { falla(e); } },
  mensaje: async f => { try { await api('POST', 'mensajes', { folio: f.dataset.v, texto: $('#rmsg').value }); await recargar(); pintar(); A.reporte(f.dataset.v); aviso('Mensaje enviado'); } catch (e) { aviso(e.message); } },
  visita: async () => { try { await api('POST', 'visita', { folio: S.tecnico.folio, visita: $('#vf').value, turno: $('#vt').value }); D.close(); await recargar(); pintar(); aviso('Visita actualizada'); } catch (e) { falla(e); } },
  reporte: async () => {
    A.guardaRep(); const r = U.rep; if (r.v && !r.t) return falla(new Error('Elige un turno para la visita.'));
    const susp = S.cliente.estado === 'Suspendido', ds = S.dispositivos, n = k => ds.filter(d => k(d.ms)).length, pasos = ['Contando tus equipos', 'Midiendo la señal', 'Probando la salida a internet'];
    hoja('Revisando tu red', `<ul class="linea" id="diag" aria-live="polite">${pasos.map(p => `<li>${p}</li>`).join('')}</ul><p class="s">Diagnóstico simulado con los datos de tu servicio.</p>`);
    for (const li of [...$('#diag').children]) { li.className = 'hoy'; await espera(600); li.className = 'ya'; }
    try {
      const x = await api('POST', 'reportes', { tipo: r.tipo, asunto: r.a, detalle: r.d, visita: r.v ? r.f : null, turno: r.v ? r.t : null, diagnostico: { equipos: ds.length, excelente: n(m => m <= 40), buena: n(m => m > 40 && m < 150), deficiente: n(m => m >= 150), red: S.wifi.red, dbm: ds.length ? Math.min(...ds.map(d => d.dbm)) : 0, router: 4, internet: susp ? null : 21 } });
      U.rep = repVacio(); await recargar(); D.close(); location.hash = 'reportes'; setTimeout(() => A.reporte(x.folio), 150);
    } catch (e) { D.close(); falla(e); }
  },
});

// ---------- Arranque ----------
(async () => {
  try {
    await traerCatalogo();
    if (DEMO) await entrarCon((await api('POST', 'demo', { cliente: DEMO })).token); else if (token) try { await entrarCon(token); } catch { ponToken(null); }
    pintar();
  } catch (e) { $('#app').innerHTML = `<div class="pag"><h1>No pudimos conectar</h1><p>${esc(e.message)}</p></div>`; }
})();
