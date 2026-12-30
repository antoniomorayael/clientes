// Panel de la empresa. Lee y cambia la misma base que usa el portal del cliente.
const $ = q => document.querySelector(q);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pesos = n => '$' + n.toLocaleString('es-MX', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], DIA = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const enDias = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv-SE'); };
const aFecha = iso => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
const dias = iso => Math.round((aFecha(iso) - aFecha(enDias(0))) / 864e5);
const corta = iso => { const d = aFecha(iso); return `${d.getDate()} ${MES[d.getMonth()]}`; };
const cuando = iso => { const n = dias(iso); return n === 0 ? 'hoy' : n === 1 ? 'mañana' : n === -1 ? 'ayer' : n > 0 ? `en ${n} días` : `hace ${-n} días`; };
const HORAS = { Mañana: '9:00 a 14:00', Tarde: '14:00 a 19:00' };
const iniciales = n => esc(n.split(' ').map(x => x[0]).slice(0, 2).join(''));

const ORIGEN = Math.random().toString(36).slice(2);
let token = null; try { token = sessionStorage.getItem('trama-panel'); } catch {}
const ponToken = t => { token = t; try { t ? sessionStorage.setItem('trama-panel', t) : sessionStorage.removeItem('trama-panel'); } catch {} };
async function api(metodo, ruta, cuerpo) {
  let r; try { r = await fetch('/api/admin/' + ruta, { method: metodo, headers: { 'Content-Type': 'application/json', 'X-Origen': ORIGEN, ...(token && { Authorization: 'Bearer ' + token }) }, body: cuerpo && JSON.stringify(cuerpo) }); }
  catch { throw new Error('No hay conexión con el servidor. Revisa que esté encendido.'); }
  const j = await r.json(); if (!r.ok) { if (r.status === 401 && token) { ponToken(null); P = null; canal?.close(); pintar(); } throw new Error(j.error); } return j;
}

let P = null, canal; // P: datos de la empresa
const U = { q: '', cli: 'Todos', rep: 'Por responder', cob: 'Vencidas', color: 'hielo' };
const sucio = new Set(); // campos que la persona ya escribió: se conservan al repintar
const cli = id => P.clientes.find(c => c.id === id) || { id, nombre: 'Cliente', direccion: '', tel: '' };
const tec = id => P.tecnicos.find(t => t.id === id);
const pend = id => P.facturas.filter(f => !f.pagada && (!id || f.cliente_id === id));
const debe = id => pend(id).reduce((s, f) => s + f.monto, 0);
const vencidas = id => pend(id).filter(f => dias(f.vence) < 0);
const abiertos = () => P.reportes.filter(r => r.estado !== 'Cerrado');
const espera = r => r.estado === 'Abierto' || r.estado === 'En revisión';
const sinTecnico = r => r.visita && !r.tecnico_id;
const atrasada = r => r.visita && r.tecnico_id && dias(r.visita) < 0;
const tel = t => t.length === 7 ? `${t.slice(0, 3)} ${t.slice(3)}` : t;
const etq = (t, c) => `<span class="etq t-${c}">${t}</span>`;
const etqRep = r => r.estado === 'Cerrado' ? etq('Cerrado', 'suave') : espera(r) ? etq('Por responder', 'mal') : etq('Respondido', 'bien');
const etqCli = c => c.estado === 'Suspendido' ? etq('Suspendido', 'mal') : vencidas(c.id).length ? etq('Con atraso', 'medio') : etq('Activo', 'bien');
const etqFac = f => f.pagada ? etq('Pagada ' + corta(f.pagada), 'bien') : dias(f.vence) < 0 ? etq('Venció ' + cuando(f.vence), 'mal') : etq('Vence ' + cuando(f.vence), 'medio');
const ultimo = r => r.mensajes.at(-1) || { texto: r.detalle, fecha: r.fecha, autor: 'cliente' };
const chips = (k, xs) => `<div class="chips" role="group">${xs.map(([x, n]) => `<button class="chip" aria-pressed="${U[k] === x}" data-a="filtro" data-v="${k}|${x}">${x}${n == null ? '' : `, ${n}`}</button>`).join('')}</div>`;
const buscador = t => `<div class="busca">${ico('buscar')}<input id="q" type="search" placeholder="${t}" aria-label="${t}" value="${esc(U.q)}"></div>`;
const liga = c => `<a class="nom" href="#clientes/${c.id}">${esc(c.nombre)}</a>`;
const vacio = t => `<p class="vacio">${t}</p>`;

const V = {
  login: () => `<div class="acceso"><div class="portada">${hilos()}${marca()}<p>Todo lo que pasa con tus clientes, en una pantalla.</p></div><div class="forma"><div><form data-f="login"><header><h1>Panel de la empresa</h1><p>Entra con tu cuenta de trabajo.</p></header>
    <label class="c" for="correo">Correo<input id="correo" type="email" autocomplete="username" required></label><label class="c" for="clave">Contraseña<input id="clave" type="password" autocomplete="current-password" required></label><p class="err" role="alert"></p><button class="b c w">Entrar</button></form>
    <p class="pista">Acceso de la demo: admin@trama.example, contraseña admin1234.<br><button class="en" data-a="usarDemo">Usar este acceso</button></p></div></div></div>`,

  hoy() {
    const ab = abiertos(), resp = ab.filter(espera), sinT = ab.filter(sinTecnico), mes = enDias(0).slice(0, 7), cobrado = P.pagos.filter(p => p.estado === 'Aprobado' && p.fecha.startsWith(mes)).reduce((s, p) => s + p.monto, 0), venc = vencidas();
    const cola = [
      ...resp.map(r => [`reportes/${r.folio}`, 'ayuda', esc(r.asunto), `${esc(cli(r.cliente_id).nombre)}, ${cuando(ultimo(r).fecha)}`, sinTecnico(r) ? 'Responder y asignar' : 'Responder']),
      ...sinT.filter(r => !espera(r)).map(r => [`reportes/${r.folio}`, 'tecnico', `Visita sin técnico, ${cuando(r.visita)}`, esc(cli(r.cliente_id).nombre), 'Asignar']),
      ...ab.filter(atrasada).map(r => [`reportes/${r.folio}`, 'tecnico', `Visita atrasada, ${cuando(r.visita)}`, esc(cli(r.cliente_id).nombre), 'Reprogramar']),
      ...P.clientes.filter(c => c.planNuevo && c.planNuevo !== c.plan).map(c => [`clientes/${c.id}`, 'vel', `Pide cambio a ${esc(c.planNuevo)}`, `${esc(c.nombre)}, hoy tiene ${esc(c.plan)}`, 'Revisar']),
      ...P.clientes.filter(c => c.estado === 'Activo' && vencidas(c.id).length).map(c => [`clientes/${c.id}`, 'recibo', `Debe ${pesos(debe(c.id))}`, `${esc(c.nombre)}, venció ${cuando(vencidas(c.id).at(-1).vence)}`, 'Cobrar']),
    ];
    const hoy = ab.filter(r => r.visita && r.tecnico_id && dias(r.visita) === 0).sort((a, b) => a.turno < b.turno ? -1 : 1), h = new Date().getHours();
    return `<div class="pag"><header class="cab" style="display:flex"><div><h1>${h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'}, ${esc(P.yo.nombre.split(' ')[0])}</h1><p class="sub">${cola.length ? `${pl(cola.length, 'asunto necesita', 'asuntos necesitan')} tu atención.` : 'No hay nada pendiente.'}</p></div></header>
    <div class="cifras num"><div><b>${pesos(cobrado)}</b><small>Cobrado en ${MES[new Date().getMonth()]}</small></div><div><b>${pesos(debe())}</b><small>Por cobrar</small></div><div><b class="${venc.length ? 't-mal' : ''}">${pesos(venc.reduce((s, f) => s + f.monto, 0))}</b><small>Vencido, ${pl(venc.length, 'factura', 'facturas')}</small></div><div><b>${P.clientes.filter(c => c.estado === 'Activo').length} de ${P.clientes.length}</b><small>Clientes con servicio</small></div></div>
    <div class="dos-p"><section><h2>Por atender</h2><div class="lista cola">${cola.map(([r, i, t, s, b]) => `<a href="#${r}"><span class="ic">${ico(i)}</span><span class="crece"><h3>${t}</h3><small>${s}</small></span><span class="en" style="min-height:0">${b}</span></a>`).join('') || vacio('Todo respondido, asignado y cobrado.')}</div></section>
    <div style="display:grid;gap:32px"><section><div class="fila entre"><h2>Visitas de hoy</h2><a class="en" href="#visitas">Ver agenda</a></div><div class="lista cola">${hoy.map(r => `<a href="#reportes/${r.folio}"><span class="avatar">${iniciales(tec(r.tecnico_id).nombre)}</span><span class="crece"><h3>${esc(cli(r.cliente_id).nombre)}</h3><small>${esc(tec(r.tecnico_id).nombre)}, ${HORAS[r.turno]}</small></span></a>`).join('') || vacio('No hay visitas para hoy.')}</div></section>
      <section><h2>Actividad reciente</h2>${P.actividad.length ? `<ul class="linea">${P.actividad.slice(0, 7).map(a => `<li class="ya">${esc(a.texto)}<br><small>${esc(a.quien.split(' ')[0])}, ${new Date(a.cuando).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })}</small></li>`).join('')}</ul>` : vacio('Aquí queda registrado lo que hagas en el panel.')}</section></div></div>
    <button class="b l movil-salir" data-a="salir">${ico('salir')}Cerrar sesión</button></div>`;
  },

  reportes(id) {
    const g = { 'Por responder': abiertos().filter(espera), Respondidos: abiertos().filter(r => !espera(r)), Cerrados: P.reportes.filter(r => r.estado === 'Cerrado') }, sel = P.reportes.find(r => r.folio === +id);
    return `<div class="buzon ${sel ? 'abierto' : ''}"><div class="izq"><header><h1>Reportes</h1></header>${chips('rep', Object.entries(g).map(([k, v]) => [k, v.length]))}
      <div style="display:grid;gap:4px">${g[U.rep].map(r => `<a class="carta" href="#reportes/${r.folio}" ${r === sel ? 'aria-current="true"' : ''}><span class="fila entre"><h3>${esc(cli(r.cliente_id).nombre)}</h3><small>${cuando(ultimo(r).fecha)}</small></span><b style="font-weight:550">${esc(r.asunto)}</b><p>${ultimo(r).autor === 'soporte' ? 'Tú: ' : ''}${esc(ultimo(r).texto)}</p>${r.visita ? `<small class="${sinTecnico(r) || atrasada(r) ? 't-mal' : ''}">Visita ${cuando(r.visita)}${r.tecnico_id ? ', ' + esc(tec(r.tecnico_id).nombre) : ', sin técnico'}</small>` : ''}</a>`).join('') || vacio('No hay reportes en esta lista.')}</div></div>
      <div class="der">${sel ? V.ficha(sel) : `<div class="panel" style="max-width:420px"><h2>Elige un reporte</h2><p>Lee la conversación, responde y asigna una visita sin salir de aquí.</p></div>`}</div></div>`;
  },
  ficha(r) {
    const c = cli(r.cliente_id), d = r.diagnostico, ab = r.estado !== 'Cerrado', cn = c.nombre.split(' ')[0];
    return `<a class="volver" href="#reportes">${ico('atras')}Reportes</a><div class="ficha con-lado"><div class="ficha"><header style="display:grid;gap:6px"><h1 style="font-size:26px">${esc(r.asunto)}</h1><div class="fila" style="flex-wrap:wrap">${etqRep(r)}<small>Folio ${r.folio}, ${esc(r.tipo)}, ${corta(r.fecha)}</small></div></header>
      <section><h2>Conversación</h2><div class="chat" aria-live="polite">${[{ autor: 'cliente', texto: r.detalle, fecha: r.fecha }, ...r.mensajes].map(m => `<p class="${m.autor === 'soporte' ? 'yo' : ''}">${esc(m.texto)}<br><small style="color:inherit;opacity:.8">${m.autor === 'soporte' ? 'Soporte' : esc(cn)}, ${cuando(m.fecha)}</small></p>`).join('')}</div>
      ${ab ? `<form data-f="responder" data-v="${r.folio}"><textarea id="resp" maxlength="600" aria-label="Respuesta para ${esc(cn)}" placeholder="Escribe a ${esc(cn)}" required></textarea><p class="err" role="alert"></p><div class="fila" style="flex-wrap:wrap"><button class="b c">Enviar respuesta</button><button type="button" class="b l" data-a="cerrarRep" data-v="${r.folio}">Cerrar reporte</button></div></form>` : `<div class="panel"><h3>Cerrado ${cuando(r.cerrado)}</h3><p>${esc(r.motivo)}</p></div>`}</section></div>
    <div class="ficha"><section><h2>Cliente</h2><div class="fila"><span class="avatar">${iniciales(c.nombre)}</span><div class="crece">${liga(c)}<br>${etqCli(c)}</div></div><dl class="datos"><div><dt>Plan</dt><dd>${esc(c.plan)}</dd></div><div><dt>Teléfono</dt><dd class="num">${tel(c.tel)}</dd></div><div><dt>Domicilio</dt><dd>${esc(c.direccion)}</dd></div>${debe(c.id) ? `<div><dt>Debe</dt><dd class="num">${pesos(debe(c.id))}</dd></div>` : ''}</dl></section>
      <section class="panel"><h2>Visita técnica</h2>${r.visita ? `<p>${sinTecnico(r) ? `${esc(cn)} pidió visita para el ${corta(r.visita)}, turno ${r.turno.toLowerCase()}.` : `${esc(tec(r.tecnico_id).nombre)}, ${corta(r.visita)}, ${HORAS[r.turno]}.<br>Código <b class="num">${r.codigo}</b>`}</p>` : ab ? '<p>El cliente no la pidió. Prográmala si hace falta.</p>' : '<p>No hubo visita.</p>'}
      ${ab ? `<form data-f="asignar" data-v="${r.folio}"><label class="c" for="vt">Técnico<select id="vt" required><option value="">Elegir</option>${P.tecnicos.map(t => `<option value="${t.id}" ${t.id === r.tecnico_id ? 'selected' : ''}>${esc(t.nombre)}</option>`).join('')}</select></label><label class="c" for="vd">Fecha<input id="vd" type="date" min="${enDias(0)}" max="${enDias(60)}" value="${r.visita && dias(r.visita) >= 0 ? r.visita : enDias(1)}" required></label><label class="c" for="vh">Turno<select id="vh">${Object.entries(HORAS).map(([k, h]) => `<option value="${k}" ${k === r.turno ? 'selected' : ''}>${k}, ${h}</option>`).join('')}</select></label><p class="err" role="alert"></p><button class="b">${r.tecnico_id ? 'Guardar cambios' : 'Asignar visita'}</button></form>` : ''}</section>
      ${d ? `<section><h2>Diagnóstico del envío</h2><dl class="datos num"><div><dt>Equipos conectados</dt><dd>${esc(d.equipos)}</dd></div><div><dt>Con mala conexión</dt><dd class="${d.deficiente ? 't-mal' : ''}">${esc(d.deficiente)}</dd></div><div><dt>Señal más baja</dt><dd>${esc(d.dbm)} dBm</dd></div><div><dt>Internet</dt><dd class="${d.internet == null ? 't-mal' : ''}">${d.internet == null ? 'Sin respuesta' : esc(d.internet) + ' ms'}</dd></div></dl></section>` : ''}</div></div>`;
  },

  visitas() {
    const ds = Array.from({ length: 7 }, (_, k) => enDias(k)), ab = abiertos(), falta = ab.filter(r => sinTecnico(r) || atrasada(r));
    return `<div class="pag"><header><h1>Visitas</h1><p>Próximos siete días por técnico.</p></header>
    ${falta.length ? `<section><h2>Necesitan técnico o fecha</h2><div class="lista cola">${falta.map(r => `<a href="#reportes/${r.folio}"><span class="ic">${ico('alerta')}</span><span class="crece"><h3>${esc(cli(r.cliente_id).nombre)}, ${esc(r.asunto).toLowerCase()}</h3><small>${sinTecnico(r) ? `La pidió para el ${corta(r.visita)}, turno ${r.turno.toLowerCase()}` : `Era ${cuando(r.visita)} con ${esc(tec(r.tecnico_id).nombre)}`}</small></span><span class="en" style="min-height:0">${sinTecnico(r) ? 'Asignar' : 'Reprogramar'}</span></a>`).join('')}</div></section>` : ''}
    <div class="agenda" tabindex="0" role="region" aria-label="Agenda de visitas"><table><thead><tr><th scope="col">Técnico</th>${ds.map((d, k) => `<th scope="col" class="${k ? '' : 'hoy'}">${k ? `${DIA[aFecha(d).getDay()]} ${aFecha(d).getDate()}` : 'Hoy'}</th>`).join('')}</tr></thead><tbody>${P.tecnicos.map(t => `<tr><th scope="row">${esc(t.nombre)}<br><small style="font-weight:400">${esc(t.vehiculo)}<br>${esc(t.placas)}</small></th>${ds.map((d, k) => `<td class="${k ? '' : 'hoy'}">${ab.filter(r => r.tecnico_id === t.id && r.visita === d).sort((a, b) => a.turno < b.turno ? -1 : 1).map(r => `<a class="cita ${r.turno === 'Tarde' ? 't' : ''}" href="#reportes/${r.folio}">${r.turno}<b>${esc(cli(r.cliente_id).nombre)}</b></a>`).join('')}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  },

  clientes(id) {
    const c = id && P.clientes.find(x => x.id === id); if (c) return V.cliente(c);
    const f = { Todos: () => true, 'Con atraso': x => vencidas(x.id).length, Suspendidos: x => x.estado === 'Suspendido', 'Sin cuenta': x => !x.correo }, limpio = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = limpio(U.q.trim());
    const xs = P.clientes.filter(x => f[U.cli](x) && (!q || limpio(`${x.nombre} ${x.id} ${x.tel} ${x.direccion}`).includes(q)));
    return `<div class="pag"><header class="cab" style="display:flex"><h1>Clientes</h1><button class="b c" data-a="alta">${ico('mas')}Nuevo cliente</button></header><div class="herr">${buscador('Nombre, ID, teléfono o calle')}${chips('cli', Object.keys(f).map(k => [k, P.clientes.filter(f[k]).length]))}</div>
    ${xs.length ? `<table class="tabla"><thead><tr><th scope="col">Cliente</th><th scope="col" class="op">Domicilio</th><th scope="col" class="op">Plan</th><th scope="col">Estado</th><th scope="col" class="der">Debe</th></tr></thead><tbody>${xs.map(x => `<tr><td>${liga(x)}<small class="num">${x.id}, ${tel(x.tel)}</small></td><td class="op">${esc(x.direccion)}</td><td class="op">${esc(x.plan)}${x.planNuevo && x.planNuevo !== x.plan ? `<small>Pide ${esc(x.planNuevo)}</small>` : ''}</td><td>${etqCli(x)}</td><td class="der num">${debe(x.id) ? pesos(debe(x.id)) : '–'}</td></tr>`).join('')}</tbody></table>` : vacio('Ningún cliente coincide. Cambia la búsqueda o el filtro.')}</div>`;
  },
  cliente(c) {
    const fs = P.facturas.filter(f => f.cliente_id === c.id).sort((a, b) => a.emision < b.emision ? 1 : -1), rs = P.reportes.filter(r => r.cliente_id === c.id), d = debe(c.id), pide = c.planNuevo && c.planNuevo !== c.plan;
    return `<div class="pag"><div style="display:grid;gap:10px"><a class="volver" href="#clientes">${ico('atras')}Clientes</a><header class="cab" style="display:flex"><div><h1>${esc(c.nombre)}</h1><div class="fila" style="flex-wrap:wrap">${etqCli(c)}<small class="num">${c.id}</small></div></div><div class="fila" style="flex-wrap:wrap">${d ? `<button class="b c" data-a="cobro" data-v="${c.id}">Cobrar en sucursal</button>` : ''}<button class="b l" data-a="factura" data-v="${c.id}">Nueva factura</button>${c.estado === 'Suspendido' || d ? `<button class="b l" data-a="estado" data-v="${c.id}">${c.estado === 'Activo' ? 'Suspender' : 'Reactivar'}</button>` : ''}</div></header></div>
    ${pide ? `<div class="visita" style="padding:18px 20px"><div class="fila" style="flex-wrap:wrap"><div class="crece"><h2>Pide cambiar a ${esc(c.planNuevo)}</h2><p class="s">Hoy tiene ${esc(c.plan)}.</p></div><button class="b c" data-a="plan" data-v="${c.id}">Revisar cambio</button></div></div>` : ''}
    <div class="dos-p"><div style="display:grid;gap:36px"><section><div class="fila entre"><h2>Facturas</h2>${d ? `<b class="num">Debe ${pesos(d)}</b>` : ''}</div>${fs.length ? `<table class="tabla"><thead><tr><th scope="col">Factura</th><th scope="col">Estado</th><th scope="col" class="der">Monto</th></tr></thead><tbody>${fs.map(f => `<tr><td class="num">${f.id}<small>${corta(f.emision)}</small></td><td>${etqFac(f)}</td><td class="der num">${pesos(f.monto)}</td></tr>`).join('')}</tbody></table>` : vacio('Todavía no tiene facturas.')}</section>
      <section><h2>Reportes</h2><div class="lista cola">${rs.map(r => `<a href="#reportes/${r.folio}"><span class="crece"><h3>${esc(r.asunto)}</h3><small>Folio ${r.folio}, ${corta(r.fecha)}</small></span>${etqRep(r)}</a>`).join('') || vacio('No ha enviado reportes.')}</div></section></div>
    <div style="display:grid;gap:36px"><section><div class="fila entre"><h2>Datos</h2><button class="en" data-a="editar" data-v="${c.id}">Editar</button></div><dl class="datos"><div><dt>Teléfono</dt><dd class="num">${tel(c.tel)}</dd></div><div><dt>Domicilio</dt><dd>${esc(c.direccion)}</dd></div><div><dt>Cuenta en la app</dt><dd style="overflow-wrap:anywhere">${c.correo ? esc(c.correo) : 'Sin registrar'}</dd></div><div><dt>Pago automático</dt><dd>${c.autopago ? 'Activado' : 'No'}</dd></div>${c.calificacion ? `<div><dt>Calificó la app</dt><dd>${esc(c.calificacion)} de 5</dd></div>` : ''}</dl>${c.correo ? '' : `<div class="panel"><p>Para registrarse en la app necesita su ID <b class="num">${c.id}</b> y su teléfono.</p></div>`}</section>
      <section><div class="fila entre"><h2>Plan</h2><button class="en" data-a="plan" data-v="${c.id}">Cambiar</button></div><dl class="datos"><div><dt>${esc(c.plan)}</dt><dd class="num">${pesos(P.planes.find(p => p.id === c.plan).precio)} al mes</dd></div></dl></section></div></div></div>`;
  },

  cobranza() {
    const f = { Vencidas: x => !x.pagada && dias(x.vence) < 0, 'Por vencer': x => !x.pagada && dias(x.vence) >= 0, Pagadas: x => x.pagada }, xs = P.facturas.filter(f[U.cob]);
    return `<div class="pag"><header class="cab" style="display:flex"><div><h1>Cobranza</h1><p class="sub num">${pesos(debe())} por cobrar en ${pl(pend().length, 'factura', 'facturas')}.</p></div><button class="b c" data-a="factura">${ico('mas')}Nueva factura</button></header>${chips('cob', Object.keys(f).map(k => [k, P.facturas.filter(f[k]).length]))}
    ${xs.length ? `<table class="tabla"><thead><tr><th scope="col">Cliente</th><th scope="col" class="op">Factura</th><th scope="col">Estado</th><th scope="col" class="der">Monto</th>${U.cob === 'Pagadas' ? '<th scope="col" class="op">Método</th>' : '<th class="op"><span hidden>Acción</span></th>'}</tr></thead><tbody>${xs.map(x => { const p = P.pagos.find(y => y.id === x.pago_id); return `<tr><td>${liga(cli(x.cliente_id))}</td><td class="op num">${x.id}</td><td>${etqFac(x)}</td><td class="der num">${pesos(x.monto)}</td><td class="op ${x.pagada ? '' : 'der'}">${x.pagada ? p?.metodo === 'efectivo' ? 'Sucursal' : 'En línea' : `<button class="b l" data-a="cobro" data-v="${x.cliente_id}">Cobrar</button>`}</td></tr>`; }).join('')}</tbody></table>` : vacio('No hay facturas en esta lista.')}</div>`;
  },

  anuncios: () => `<div class="pag"><header><h1>Anuncios</h1><p>Aparecen en Novedades, en el inicio de la app y del portal.</p></header><div class="dos-p"><section><h2>Publicados</h2><div class="anuncios p">${P.anuncios.map(a => `<div class="pie-a">${tarjeta(a)}<div class="fila entre"><small>Hasta el ${corta(a.caduca)}</small><button class="en" data-a="quitar" data-v="${a.id}" aria-label="Quitar ${esc(a.t)}">Quitar</button></div></div>`).join('') || vacio('No hay anuncios publicados.')}</div></section>
    <section class="panel"><h2>Nuevo anuncio</h2><form data-f="anuncio"><label class="c" for="at">Título<input id="at" maxlength="50" required></label><label class="c" for="ad">Mensaje<textarea id="ad" maxlength="160" required></textarea></label><label class="c" for="aa">Botón<select id="aa"><option value="info">Ver detalles</option><option value="planes">Ver planes</option></select></label><label class="c" for="ac">Visible hasta<input id="ac" type="date" min="${enDias(0)}" max="${enDias(180)}" value="${enDias(15)}" required></label>
    <fieldset><legend>Color</legend><div class="colores">${[['hielo', 'Hielo'], ['coral', 'Coral'], ['noche', 'Noche']].map(([k, t]) => `<button type="button" class="${k}" data-a="color" data-v="${k}" aria-pressed="${U.color === k}" aria-label="${t}"></button>`).join('')}</div></fieldset><label class="marca-c"><input type="checkbox" id="an">Enviar también como notificación</label><p class="err" role="alert"></p><button class="b c">Publicar</button></form></section></div></div>`,
};
const tarjeta = a => `<article class="anuncio ${a.c}">${a.v ? escena(a.v) : ''}<h3>${esc(a.t)}</h3><p>${esc(a.d)}</p><span class="falso">${esc(a.b)}</span></article>`;

// ---------- Hojas ----------
const D = $('#hoja'), caja = $('#aviso');
const hoja = (t, h, sub = '') => { D.innerHTML = `<div class="hoja"><div class="fila"><div class="crece"><h2 style="font-size:21px">${t}</h2>${sub ? `<small>${sub}</small>` : ''}</div><button class="redondo" data-a="cerrar" aria-label="Cerrar">${ico('x')}</button></div>${h}</div>`; if (!D.open) D.showModal(); };
let tA; const aviso = t => { (D.open ? D : document.body).append(caja); caja.textContent = t; clearTimeout(tA); requestAnimationFrame(() => caja.classList.add('on')); tA = setTimeout(() => caja.classList.remove('on'), 3200); };
D.addEventListener('close', () => document.body.append(caja));
const campo = (id, t, v = '', extra = '') => `<label class="c" for="${id}">${t}<input id="${id}" value="${esc(v)}" required ${extra}></label>`;
const opPlan = sel => P.planes.map(p => `<option value="${esc(p.id)}" ${p.id === sel ? 'selected' : ''}>${esc(p.id)}, ${pesos(p.precio)}</option>`).join('');
const pie = t => `<p class="err" role="alert"></p><button class="b c w">${t}</button>`;

const A = {
  cerrar: () => D.close(), filtro: v => { const [k, x] = v.split('|'); U[k] = x; pintar(); },
  usarDemo: () => { $('#correo').value = 'admin@trama.example'; $('#clave').value = 'admin1234'; $('form').requestSubmit(); },
  salir: () => { api('POST', 'salir').catch(() => {}); ponToken(null); P = null; canal?.close(); location.hash = ''; pintar(); },
  color: v => { U.color = v; pintar(); },
  quitar: v => { const a = P.anuncios.find(x => x.id === +v); hoja('¿Quitar este anuncio?', `<p>“${esc(a.t)}” dejará de verse en la app y en el portal.</p><form data-f="quitar" data-v="${a.id}">${pie('Quitar anuncio')}</form>`); },
  cerrarRep: v => hoja('Cerrar reporte', `<form data-f="cerrarRep" data-v="${v}"><label class="c" for="mot">¿Cómo se resolvió?<textarea id="mot" maxlength="300" required></textarea></label><small>El cliente verá este texto.</small>${pie('Cerrar reporte')}</form>`, `Folio ${v}`),
  cobro: v => { const c = cli(v), fs = pend(v), rec = c.estado === 'Suspendido' ? 100 : 0, total = debe(v) + rec, fila = (a, b, f) => `<div class="fila entre num" ${f ? 'style="font-weight:650;font-size:19px;border-top:1px solid var(--linea);padding-top:12px"' : ''}><span>${a}</span><span>${b}</span></div>`; hoja('Cobrar en sucursal', `<div style="display:grid;gap:10px">${fs.map(f => fila(`Factura ${f.id}`, pesos(f.monto))).join('')}${rec ? fila('Reconexión', pesos(rec)) : ''}${fila('Total', pesos(total), 1)}</div><form data-f="cobro" data-v="${v}" data-t="${total}">${pie(`Registrar ${pesos(total)} en efectivo`)}</form><small>Se liquidan todas las facturas${rec ? ' y se reactiva el servicio' : ''}. En sucursal no se cobra uso de plataforma.</small>`, esc(c.nombre)); },
  factura: v => { const c = v && cli(v), p = c && P.planes.find(x => x.id === c.plan); hoja('Nueva factura', `<form data-f="factura">${c ? `<input type="hidden" id="fc" value="${v}">` : `<label class="c" for="fc">Cliente<select id="fc" required><option value="">Elegir</option>${P.clientes.map(x => `<option value="${x.id}">${esc(x.nombre)}</option>`).join('')}</select></label>`}${campo('fm', 'Monto', p ? p.precio + 50 : '', 'type="number" min="1" max="50000" step="0.01" inputmode="decimal"')}${campo('fv', 'Vence', enDias(30), `type="date" min="${enDias(0)}" max="${enDias(90)}"`)}${pie('Crear factura')}</form>`, c ? esc(c.nombre) : ''); },
  estado: v => { const c = cli(v), s = c.estado === 'Activo'; hoja(s ? '¿Suspender el servicio?' : '¿Reactivar el servicio?', `<p>${s ? `${esc(c.nombre)} se quedará sin internet y pagará ${pesos(100)} de reconexión.` : `${esc(c.nombre)} vuelve a tener internet${debe(v) ? `, aunque todavía debe ${pesos(debe(v))}` : ''}.`} Le avisaremos en la app.</p><form data-f="estado" data-v="${v}" data-t="${s ? 'Suspendido' : 'Activo'}">${pie(s ? 'Suspender servicio' : 'Reactivar servicio')}</form>`); },
  plan: v => { const c = cli(v); hoja('Cambiar de plan', `<form data-f="plan" data-v="${v}"><label class="c" for="np">Plan nuevo<select id="np">${opPlan(c.planNuevo || c.plan)}</select></label><small>La velocidad cambia al momento. El precio nuevo se usa en la siguiente factura.</small>${pie('Aplicar cambio')}</form>`, `${esc(c.nombre)}, hoy tiene ${esc(c.plan)}`); },
  alta: () => hoja('Nuevo cliente', `<form data-f="alta">${campo('cn', 'Nombre completo', '', 'maxlength="60"')}${campo('ct', 'Teléfono', '', 'type="tel" placeholder="555 0100"')}${campo('cd', 'Domicilio', '', 'maxlength="120"')}<label class="c" for="cp">Plan<select id="cp">${opPlan('Hogar 300')}</select></label>${pie('Dar de alta')}</form>`),
  editar: v => { const c = cli(v); hoja('Editar datos', `<form data-f="editar" data-v="${v}">${campo('cn', 'Nombre completo', c.nombre, 'maxlength="60"')}${campo('ct', 'Teléfono', tel(c.tel), 'type="tel"')}${campo('cd', 'Domicilio', c.direccion, 'maxlength="120"')}<small>Si cambias el teléfono, el cliente se registra con el nuevo.</small>${pie('Guardar cambios')}</form>`, c.id); },
};

// Envía una acción, vuelve a leer los datos y confirma. Los errores se muestran en el mismo formulario.
async function envia(f, metodo, ruta, cuerpo, ok) {
  const b = f.querySelector('button.b:not([type=button])'), p = f.querySelector('.err'); b.disabled = true; p.textContent = '';
  try { const r = await api(metodo, ruta, cuerpo); f.querySelectorAll('[id]').forEach(e => sucio.delete(e.id)); if (D.contains(f)) D.close(); await recargar(); pintar(); aviso(typeof ok === 'function' ? ok(r) : ok); return r; }
  catch (e) { p.textContent = e.message; b.disabled = false; }
}
const val = id => $('#' + id).value;
const F = {
  login: async f => { const b = f.querySelector('.b'); b.disabled = true; try { const r = await api('POST', 'login', { correo: val('correo'), clave: val('clave') }); ponToken(r.token); await recargar(); escuchar(); sucio.clear(); pintar(); } catch (e) { const p = f.querySelector('.err'); p.textContent = e.message; b.disabled = false; } },
  responder: f => envia(f, 'POST', 'responder', { folio: f.dataset.v, texto: val('resp') }, 'Respuesta enviada'),
  asignar: f => envia(f, 'POST', 'asignar', { folio: f.dataset.v, tecnico: val('vt'), visita: val('vd'), turno: val('vh') }, 'Visita asignada. El cliente ya lo sabe.'),
  cerrarRep: f => envia(f, 'POST', 'cerrar', { folio: f.dataset.v, motivo: val('mot') }, 'Reporte cerrado'),
  cobro: f => envia(f, 'POST', 'cobro', { cliente: f.dataset.v, total: f.dataset.t }, r => `Cobro registrado, folio ${r.id}`),
  factura: f => envia(f, 'POST', 'factura', { cliente: val('fc'), monto: val('fm'), vence: val('fv') }, r => `Factura ${r.id} creada`),
  estado: f => envia(f, 'POST', 'estado', { cliente: f.dataset.v, estado: f.dataset.t }, f.dataset.t === 'Activo' ? 'Servicio reactivado' : 'Servicio suspendido'),
  plan: f => envia(f, 'POST', 'plan', { cliente: f.dataset.v, plan: val('np') }, 'Plan actualizado'),
  alta: async f => { const r = await envia(f, 'POST', 'cliente', { nombre: val('cn'), tel: val('ct'), direccion: val('cd'), plan: val('cp') }, x => `Cliente creado con ID ${x.id}`); if (r) location.hash = 'clientes/' + r.id; },
  editar: f => envia(f, 'PUT', 'cliente', { cliente: f.dataset.v, nombre: val('cn'), tel: val('ct'), direccion: val('cd') }, 'Datos guardados'),
  anuncio: f => envia(f, 'POST', 'anuncio', { t: val('at'), d: val('ad'), a: val('aa'), caduca: val('ac'), c: U.color, avisar: $('#an').checked }, 'Anuncio publicado'),
  quitar: f => envia(f, 'DELETE', 'anuncio', { id: f.dataset.v }, 'Anuncio retirado'),
};

// ---------- Rutas y repintado ----------
const TABS = [['hoy', 'Hoy', 'inicio'], ['reportes', 'Reportes', 'ayuda'], ['visitas', 'Visitas', 'tecnico'], ['clientes', 'Clientes', 'perfil'], ['cobranza', 'Cobranza', 'recibo'], ['anuncios', 'Anuncios', 'campana']];
const ruta = () => { const [v, id] = location.hash.slice(1).split('/'); return P ? [TABS.some(t => t[0] === v) ? v : 'hoy', id] : ['login']; };
let previa = '';
function pintar() {
  const [v, id] = ruta(), r = `${v}/${id || ''}`, misma = r === previa, act = document.activeElement, foco = act?.closest?.('#app') ? act.id ? '#' + CSS.escape(act.id) : act.dataset?.a ? `[data-a="${act.dataset.a}"][data-v="${CSS.escape(act.dataset.v || '')}"]` : null : null;
  let sel = null; try { sel = act.selectionStart; } catch {}
  const zonas = ['main', '.izq', '.der', '.agenda'], pos = zonas.map(z => [$(z)?.scrollTop || 0, $(z)?.scrollLeft || 0]), escrito = misma ? [...sucio].map(k => [k, document.getElementById(k)]).filter(([, e]) => e && $('#app').contains(e)).map(([k, e]) => [k, e.type === 'checkbox' ? e.checked : e.value]) : [];
  if (!misma) sucio.clear(); const malos = P ? { reportes: abiertos().filter(espera).length, visitas: abiertos().filter(x => sinTecnico(x) || atrasada(x)).length } : {};
  $('#app').innerHTML = v === 'login' ? `<main style="height:100%">${V.login()}</main>` : `<div class="shell"><main tabindex="-1">${V[v](id)}</main><nav aria-label="Principal">${marca()}${TABS.map(([k, t, i]) => `<a href="#${k}" ${k === v ? 'aria-current="page"' : ''}>${ico(i)}${t}${malos[k] ? `<span class="n num" aria-label="${malos[k]} por atender">${malos[k]}</span>` : ''}</a>`).join('')}<p class="quien">${esc(P.yo.nombre)}<small>Administración</small></p><button class="salida" data-a="salir">${ico('salir')}Cerrar sesión</button></nav></div>`;
  for (const [k, x] of escrito) { const e = document.getElementById(k); if (e) { if (e.type === 'checkbox') e.checked = x; else e.value = x; } }
  zonas.forEach((z, k) => { const e = $(z); if (e && (misma || z === '.izq')) { e.scrollTop = pos[k][0]; e.scrollLeft = pos[k][1]; } });
  if (misma && foco && !D.open) { const e = $(foco); e?.focus({ preventScroll: true }); try { if (sel != null) e.setSelectionRange(sel, sel); } catch {} }
  previa = r;
}
async function recargar() { P = await api('GET', 'datos'); }
let tR;
function escuchar() {
  canal?.close(); canal = new EventSource('/api/admin/eventos?t=' + token);
  canal.onmessage = e => { if (JSON.parse(e.data) === ORIGEN) return; clearTimeout(tR); tR = setTimeout(async () => {
    if (!P) return; const antes = new Map(P.reportes.map(r => [r.folio, r.mensajes.length])), pagos = new Set(P.pagos.map(p => p.id));
    try { await recargar(); } catch { return; } pintar();
    const nr = P.reportes.find(r => !antes.has(r.folio)), nm = P.reportes.find(r => antes.has(r.folio) && r.mensajes.length > antes.get(r.folio) && ultimo(r).autor === 'cliente'), np = P.pagos.find(p => !pagos.has(p.id) && p.estado === 'Aprobado');
    if (nr) aviso(`Reporte nuevo de ${cli(nr.cliente_id).nombre}`); else if (nm) aviso(`${cli(nm.cliente_id).nombre} respondió`); else if (np) aviso(`${cli(np.cliente_id).nombre} pagó ${pesos(np.monto)}`);
  }, 150); };
}
addEventListener('hashchange', () => { if (D.open) D.close(); const [v, id] = ruta(); if (v === 'reportes' && id && P) { const r = P.reportes.find(x => x.folio === +id); if (r && !previa.startsWith('reportes')) U.rep = r.estado === 'Cerrado' ? 'Cerrados' : espera(r) ? 'Por responder' : 'Respondidos'; } pintar(); });
document.addEventListener('click', e => { if (e.target === D) return D.close(); const b = e.target.closest('[data-a]'); if (b) { e.preventDefault(); A[b.dataset.a](b.dataset.v); } });
document.addEventListener('submit', e => { e.preventDefault(); F[e.target.dataset.f](e.target); });
document.addEventListener('input', e => { if (!e.target.id) return; if (e.target.id === 'q') { U.q = e.target.value; pintar(); } else sucio.add(e.target.id); });

(async () => { if (token) try { await recargar(); escuchar(); } catch { ponToken(null); } pintar(); })();
