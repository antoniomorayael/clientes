// Núcleo: utilidades, vistas de red, cine, control parental y rutas.
const $ = q => document.querySelector(q);
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pesos = n => '$' + n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const repVacio = () => ({ tipo: null, a: '', d: '', v: false, f: '', t: '' });
// Estado solo de pantalla
const U = { paso: 1, hallado: null, filtro: 'Todo', q: '', rep: repVacio(), verRep: 'Todos', escaneo: false, midiendo: false, ondas: null, vivo: 0, chat: [] };

const plan = () => PLANES.find(p => p.id === S.plan);
const nivel = d => d > -60 ? ['Excelente', 'bien', 4] : d > -68 ? ['Buena', 'bien', 3] : d > -73 ? ['Regular', 'medio', 2] : ['Débil', 'mal', 1];
const pct = d => Math.max(5, Math.min(100, 2 * (d + 100)));
const senal = d => { const [t, c, n] = nivel(d); return `<span class="senal t-${c}" role="img" aria-label="Señal ${t.toLowerCase()}">${[6, 10, 14, 18].map((h, k) => `<i class="${k < n ? 'on' : ''}" style="height:${h}px"></i>`).join('')}</span>`; };
const sw = (on, a, v, n) => `<button class="sw" role="switch" aria-checked="${!!on}" aria-label="${esc(n)}" data-a="${a}" data-v="${v}"></button>`;
const volver = (r, t) => `<a class="volver" href="#${r}">${ico('atras')}${t}</a>`;
const enlace = (r, i, t, d, extra = '') => `<a href="#${r}"><span class="ic">${ico(i)}</span><span class="crece"><h3>${t}</h3><small>${d}</small></span>${extra}${ico('sig')}</a>`;
const cartel = id => { const t = TITULOS.find(x => x.id === id); return `<button class="cartel" data-a="titulo" data-v="${id}">${escena(id)}<span>${t.t}</span></button>`; };

const FALLAS = [
  { id: 'Sin internet', d: 'Nada carga en ningún dispositivo', i: 'off' }, { id: 'Internet lento', d: 'Conecta, pero tarda demasiado', i: 'vel' },
  { id: 'Cortes frecuentes', d: 'Se va y regresa durante el día', i: 'pulso' }, { id: 'Wi-Fi débil', d: 'Hay zonas donde no llega bien', i: 'wifi' },
  { id: 'TV o cine', d: 'Un canal o título no se reproduce', i: 'cine' }, { id: 'Factura o cobro', d: 'Un cargo que no reconoces', i: 'recibo' },
];

// ---------- Acceso ----------
const marcoAcceso = h => `<div class="acceso"><div class="portada">${hilos()}${marca()}<p>Tu internet, tu factura y tu cine, en un solo lugar.</p></div><div class="forma"><div>${h}</div></div></div>`;
const campoClave = (id, t, auto, v = '') => `<label class="c" for="${id}">${t}<span class="clave"><input id="${id}" type="password" autocomplete="${auto}" value="${v}" required minlength="8"><button type="button" data-a="ojo" data-v="${id}" aria-label="Mostrar contraseña">${ico('ojo')}</button></span></label>`;

const nuevoP = `<form data-f="hijo" style="max-width:420px"><label class="c" for="hn">Nombre<input id="hn" maxlength="20" required></label><label class="c" for="he">Edad<input id="he" type="number" min="1" max="17" required></label><button class="b c">Crear perfil</button></form>`;
const V = {
  // ---------- Red ----------
  red() {
    const ds = S.dispositivos, xy = d => { const r = 17 + (-d.dbm - 40) * .78, a = d.ang * Math.PI / 180; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; };
    const peor = [...S.cliente.zonas].sort((a, b) => a.dbm - b.dbm)[0], deb = d => nivel(d.dbm)[2] < 2, uso = ds.reduce((s, d) => s + (d.pausa ? 0 : d.uso), 0), m = S.prueba;
    const ondas = U.ondas || Array.from({ length: 40 }, (_, k) => k < 5 ? k * 45 + 40 : m.baja + Math.sin(k * 1.700) * 14 - (k % 7) * 3), tope = plan().mbps * 1.120;
    return `<div class="radar"><div class="txt" style="display:grid;gap:14px"><div><h1>${ds.length} dispositivos en ${esc(S.wifi.red)}</h1><p class="s num" style="margin-top:8px">Usando ${uso.toFixed(1)} Mbps ahora. Mientras más lejos del centro, menos señal.</p></div>
      <button class="b c" style="justify-self:start" data-a="escanear" ${U.escaneo ? 'disabled' : ''}>${ico('red')}${U.escaneo ? 'Escaneando…' : 'Escanear la red'}</button></div>
      <div class="mapa ${U.escaneo ? 'escaneando' : ''}"><svg class="anillos" viewBox="0 0 400 400" aria-hidden="true"><circle class="z" cx="200" cy="200" r="130"/><circle class="z" cx="200" cy="200" r="194"/><circle cx="200" cy="200" r="130"/><circle cx="200" cy="200" r="168"/><circle cx="200" cy="200" r="194"/>
      ${ds.map(d => { const [x, y] = xy(d); return `<line class="${deb(d) ? 'deb' : ''}" x1="200" y1="200" x2="${(x * 4).toFixed(1)}" y2="${(y * 4).toFixed(1)}"/>`; }).join('')}<text x="200" y="334">Excelente</text><text x="200" y="372">Buena</text></svg><span class="barrido"></span>
      <span class="nodo centro">${ico('router')}</span>${ds.map(d => { const [x, y] = xy(d); return `<button class="nodo ${d.pausa ? 'stop' : deb(d) ? 'deb' : ''}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%" data-a="equipo" data-v="${d.id}" aria-label="${esc(d.n)}, señal ${nivel(d.dbm)[0].toLowerCase()}" title="${esc(d.n)}">${ico(d.i)}</button>`; }).join('')}</div></div>
    <div class="pag"><div class="dos-col" style="display:grid;gap:36px 48px"><section class="prueba"><div class="fila entre"><h2>Velocidad</h2><small>${U.midiendo ? 'Midiendo ahora' : m.cuando}</small></div>
      <p class="gran num"><span id="vivo">${U.midiendo ? U.vivo : m.baja}</span> <small>Mbps de bajada</small></p>
      <div class="ondas" id="ondas" role="img" aria-label="Velocidad durante la prueba">${barras(ondas, tope)}<span class="tope" style="bottom:${plan().mbps / tope * 100}%"></span></div><small>La línea punteada son los ${plan().mbps} Mbps de tu plan. ${U.midiendo ? '' : `Recibes el ${Math.round(m.baja / plan().mbps * 100)} %.`}</small>
      <div class="trio num"><div><b>${m.sube}</b><small>Subida, Mbps</small></div><div><b>${m.ping}</b><small>Latencia, ms</small></div><div><b>0 %</b><small>Pérdida</small></div></div>
      <button class="b" data-a="medir" ${U.midiendo ? 'disabled' : ''}>${U.midiendo ? 'Midiendo…' : 'Medir de nuevo'}</button></section>
    <section><h2>Intensidad por zona</h2>${S.cliente.zonas.map(z => { const [t, c] = nivel(z.dbm); return `<div class="zona t-${c}"><b style="color:var(--ink);font-weight:550">${z.n}</b><span class="num" style="font-size:15px;font-weight:600">${t}, ${z.dbm} dBm</span><div class="barra"><i style="width:${pct(z.dbm)}%"></i></div></div>`; }).join('')}
      <div class="panel" style="margin-top:6px"><h3>Dónde mejorar</h3><p style="font-size:15px">${peor.n} es la zona con menos señal. Acerca el módem o pide un repetidor${S.tecnico ? ' en tu visita' : ''}.</p>${S.tecnico ? '<a class="en" href="#tecnico">Ver mi visita</a>' : '<a class="en" href="#reportar">Pedir una visita</a>'}</div></section></div>
    <section><h2>Tu conexión</h2><div class="servicio"><div><b class="num">${S.cliente.ip}</b><small>IP pública</small></div><div><b>${S.cliente.ciudad}</b><small>Ciudad</small></div><div class="an"><b>Trama Internet</b><small>Proveedor, ${S.plan}</small></div></div></section>
    <section><h2>Dispositivos conectados</h2><div class="lista">${[...ds].sort((a, b) => b.uso - a.uso).map(d => `<button data-a="equipo" data-v="${d.id}"><span class="ic">${ico(d.i)}</span><span class="crece"><h3>${esc(d.n)}</h3><small>${d.pausa ? 'En pausa' : `${esc(d.zona)}, ${d.banda}, ${d.ms} ms`}</small></span><span class="num" style="font-size:15px">${d.pausa ? '' : d.uso ? d.uso.toFixed(1) + ' Mbps' : 'Inactivo'}</span>${senal(d.dbm)}</button>`).join('')}</div></section></div>`;
  },

  // ---------- Entretenimiento ----------
  cine() {
    const f = U.filtro, q = U.q.trim().toLowerCase(), gen = ['Todo', 'Películas', 'Series', 'Drama', 'Suspenso', 'Comedia', 'Familiar', 'Ciencia ficción', 'Mi lista'];
    const res = TITULOS.filter(t => (f === 'Todo' || (f === 'Películas' && t.tipo === 'Película') || (f === 'Series' && t.tipo === 'Serie') || t.g === f || (f === 'Mi lista' && S.lista.includes(t.id))) && (!q || (t.t + t.g + t.tipo).toLowerCase().includes(q)));
    const libre = f === 'Todo' && !q;
    return `<div class="cine">${libre ? `<div class="cartelera">${escena('marea')}<div><h1>La última marea</h1><p>Una noche, un faro y una decisión.</p><small>Película, drama, 1 h 52 min</small><div class="fila"><button class="b bl" data-a="ver" data-v="marea">${ico('play')}Ver</button><button class="b l" data-a="titulo" data-v="marea">Más detalles</button></div></div></div>` : ''}
    <div class="pag">${libre ? '' : '<h1>Cine y series</h1>'}<div class="barra-cine"><div class="busca">${ico('buscar')}<input id="q" type="search" placeholder="Buscar título o género" aria-label="Buscar título o género" value="${esc(U.q)}"></div><div class="chips" style="margin-top:10px">${gen.map(g => `<button class="chip" aria-pressed="${g === f}" data-a="filtro" data-v="${g}">${g}</button>`).join('')}</div></div>
    ${libre ? `<a class="tv-b" href="#tv">${ico('tv')}<span class="crece"><h2>TV en vivo</h2><small>${S.iptv ? 'Tu acceso está activo' : 'Crea tu acceso y míralo en cualquier pantalla'}</small></span>${ico('sig')}</a><section><h2>Seguir viendo</h2><div class="riel">${Object.entries(S.avance).map(([id, p]) => `<div class="cont"><button class="cartel" data-a="ver" data-v="${id}">${escena(id)}<span>${TITULOS.find(t => t.id === id).t}</span></button><div class="barra"><i style="width:${p}%"></i></div><small>${p} % visto</small></div>`).join('')}</div></section>
      <section><h2>Películas</h2><div class="riel">${TITULOS.filter(t => t.tipo === 'Película').map(t => cartel(t.id)).join('')}</div></section>
      <section><h2>Series</h2><div class="riel">${TITULOS.filter(t => t.tipo === 'Serie').map(t => cartel(t.id)).join('')}</div></section>
      ${S.lista.length ? `<section><h2>Mi lista</h2><div class="riel">${S.lista.map(cartel).join('')}</div></section>` : ''}`
      : res.length ? `<div class="reja">${res.map(t => cartel(t.id)).join('')}</div>` : `<div class="panel"><h3>No hay títulos con ese filtro</h3><p>Prueba con otro género o borra la búsqueda.</p><button class="b l p" style="justify-self:start" data-a="limpiar">Ver todo</button></div>`}</div></div>`;
  },

  // ---------- Utilidades ----------
  parental() {
    const gen = `<div class="visita"><div class="fila"><span class="crece"><h2>Bloquear sitios para adultos</h2><p class="s">${S.filtro ? 'Activo en todos los equipos de tu casa' : 'Protege todos los equipos de tu casa'}</p></span>${sw(S.filtro, 'filtroAd', '', 'Bloquear sitios para adultos')}</div></div>`;
    if (!S.parental.perfiles.length) return `<div class="pag">${volver('utilidades', 'Utilidades')}<header><h1>Control parental</h1></header>${gen}<section><h2>Perfiles</h2><p>Crea un perfil para limitar horarios y tiempo de uso.</p>${nuevoP}</section></div>`;
    const p = S.parental.perfiles.find(x => x.id === S.parental.activo) || S.parental.perfiles[0], h = m => [m >= 60 ? (m / 60 | 0) + ' h' : '', m % 60 || !m ? m % 60 + ' min' : ''].filter(Boolean).join(' '), L = 2 * Math.PI * 78, rest = Math.max(0, p.limite - p.usado);
    const TIPOS = { adultos: 'Contenido para adultos', redes: 'Redes sociales', compras: 'Compras en línea', juegos: 'Juegos en línea' };
    return `<div class="pag">${volver('utilidades', 'Utilidades')}<header><h1>Control parental</h1></header>${gen}
    <div class="chips" style="margin-block:-12px">${S.parental.perfiles.map(x => `<button class="chip" aria-pressed="${x === p}" data-a="hijo" data-v="${x.id}">${esc(x.n)}, ${x.edad} años</button>`).join('')}<button class="chip" data-a="nuevoHijo">Agregar perfil</button></div>
    <div class="dos-col" style="display:grid;gap:32px 48px"><section class="panel"><div class="dial"><svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="78" stroke="var(--linea)"/><circle cx="90" cy="90" r="78" stroke="var(--coral)" stroke-dasharray="${Math.min(1, p.usado / p.limite) * L} ${L}"/></svg><div><b class="num">${p.pausa ? 'En pausa' : h(rest)}</b><small>${p.pausa ? 'Sin internet' : 'le quedan hoy'}</small></div></div>
      <p style="text-align:center" class="num">Usó ${h(p.usado)} de ${h(p.limite)}</p><div class="fila"><button class="b l p crece" style="background:var(--linea)" data-a="tiempo" data-v="-30">Quitar 30 min</button><button class="b l p crece" style="background:var(--linea)" data-a="tiempo" data-v="30">Dar 30 min</button></div>
      <button class="b ${p.pausa ? '' : 'c'} w" data-a="pausar">${p.pausa ? 'Reanudar' : 'Pausar'} internet de ${esc(p.n)}</button></section>
    <div style="display:grid;gap:32px"><section><h2>Hora de dormir</h2><div class="fila"><label class="c crece" for="desde">Desde<input type="time" id="desde" value="${p.desde}" data-hora="desde"></label><label class="c crece" for="hasta">Hasta<input type="time" id="hasta" value="${p.hasta}" data-hora="hasta"></label></div></section>
      <section><h2>Bloquear</h2><div class="lista">${Object.entries(TIPOS).map(([k, t]) => `<div><h3 class="crece">${t}</h3>${sw(p.filtros[k], 'filtrar', k, t)}</div>`).join('')}</div></section>
      <section><h2>Sus dispositivos</h2><div class="lista">${S.dispositivos.map(d => `<div><h3 class="crece">${esc(d.n)}</h3>${sw(p.equipos.includes(d.id), 'equipoHijo', d.id, d.n)}</div>`).join('')}</div></section></div></div></div>`;
  },

  wifi: () => `<div class="pag">${volver('utilidades', 'Utilidades')}<header><h1>Mi red Wi-Fi</h1><p>Al guardar, tus dispositivos tendrán que conectarse otra vez.</p></header><form data-f="wifi" style="max-width:480px">
    <label class="c" for="ssid">Nombre de la red<input id="ssid" value="${esc(S.wifi.red)}" required maxlength="32"></label>${campoClave('wclave', 'Clave', 'off', esc(S.wifi.clave))}<button class="b c">Guardar cambios</button></form>
    <section style="max-width:480px"><div class="fila"><span class="crece"><h3>Red para invitados</h3><small>${S.wifi.invitados ? `Activa como “${esc(S.wifi.red)} invitados”` : 'Comparte internet sin dar tu clave'}</small></span>${sw(S.wifi.invitados, 'invitados', '', 'Red para invitados')}</div></section></div>`,
};

function barras(a, tope) { return Array.from({ length: 40 }, (_, k) => `<i class="${a[k] ? '' : 'v'}" style="height:${a[k] ? Math.min(100, a[k] / tope * 100) : 3}%"></i>`).join(''); }
function ruta() { return `<div class="ruta"><i class="van">${ico('tecnico')}</i><span>Central</span><span>Visita anterior</span><span>Tu casa</span></div>`; }

// ---------- Hojas ----------
const D = $('#hoja');
const abrir = (h, clase = '') => { clearInterval(reloj); D.dataset.folio = ''; D.className = clase; D.innerHTML = h; if (!D.open) D.showModal(); D.scrollTop = 0; };
const hoja = (t, h, sub = '') => abrir(`<div class="hoja"><div class="fila"><div class="crece"><h2>${t}</h2>${sub ? `<small>${sub}</small>` : ''}</div><button class="redondo" data-a="cerrar" aria-label="Cerrar">${ico('x')}</button></div>${h}</div>`);
const renglon = (a, b, f) => `<div class="fila entre num" style="${f ? 'font-weight:650;font-size:20px;border-top:1px solid var(--linea);padding-top:14px' : ''}"><span>${a}</span><span style="text-align:right">${b}</span></div>`;
const cajaAviso = $('#aviso');
let tAviso; const aviso = t => { (D.open ? D : document.body).append(cajaAviso); cajaAviso.textContent = t; clearTimeout(tAviso); requestAnimationFrame(() => cajaAviso.classList.add('on')); tAviso = setTimeout(() => cajaAviso.classList.remove('on'), 2800); };
let reloj; D.addEventListener('close', () => { clearInterval(reloj); document.body.append(cajaAviso); if (D.classList.contains('video')) cambia(); });

function repro(id) {
  const t = TITULOS.find(x => x.id === id), total = 5400; let s = Math.round((S.avance[id] || 0) / 100 * total), on = true;
  const f = n => `${n / 3600 | 0}:${String((n / 60 | 0) % 60).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
  abrir(`<div class="repro">${escena(id)}<button class="redondo" data-a="cerrar" aria-label="Salir del reproductor">${ico('atras')}</button><div class="mandos"><div><h2>${t.t}</h2><small style="color:#cfd8d8">Reproductor simulado, sin video real</small></div><input type="range" id="pos" min="0" max="${total}" aria-label="Posición"><div class="fila entre num"><span id="t1"></span><span>${f(total)}</span></div><div class="fila" style="justify-content:center;gap:22px"><button class="redondo" data-m="-10" aria-label="Retroceder 10 segundos">−10</button><button class="redondo gr" data-m="0" aria-label="Pausar o reproducir">${ico('pausa')}</button><button class="redondo" data-m="10" aria-label="Adelantar 10 segundos">+10</button></div></div></div>`, 'cine-d video');
  const ver = () => { $('#pos').value = s; $('#t1').textContent = f(s); S.avance[id] = Math.round(s / total * 100); };
  ver(); reloj = setInterval(() => { if (on && s < total) { s++; ver(); } }, 1000);
  $('#pos').oninput = e => { s = +e.target.value; ver(); };
  D.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const m = +b.dataset.m; if (m) s = Math.max(0, Math.min(total, s + m)); else { on = !on; b.innerHTML = ico(on ? 'pausa' : 'play'); } ver(); });
}

// ---------- Acciones ----------
const cambia = t => { guardar(); pintar(); if (t) aviso(t); };
const hijo = () => S.parental.perfiles.find(x => x.id === S.parental.activo) || S.parental.perfiles[0];
const equipo = v => S.dispositivos.find(d => d.id === +v);

const A = {
  cerrar: () => D.close(),
  ojo: v => { const i = document.getElementById(v); i.type = i.type === 'password' ? 'text' : 'password'; },
  planes: () => hoja('Elige tu plan', `<div class="opciones">${PLANES.map(p => `<button class="opcion" aria-pressed="${(S.planNuevo || S.plan) === p.id}" data-a="elegir" data-v="${p.id}"><span class="crece"><h3 style="font-size:19px">${p.id}</h3><small>${p.nota}</small></span><span class="num" style="text-align:right"><b>$${p.precio}</b><br><small>al mes</small></span></button>`).join('')}</div><small>El cambio empieza el ${primeroDeMes()}. Tu plan actual es ${S.plan}.</small>`),
  autopago: () => { S.autopago = !S.autopago; cambia(S.autopago ? 'Pago automático activado' : 'Pago automático desactivado'); },
  avisar: v => { S.avisos[v] = !S.avisos[v]; cambia(); },
  invitados: () => { S.wifi.invitados = !S.wifi.invitados; cambia(); },

  escanear: () => { U.escaneo = true; pintar(); setTimeout(() => {
    U.escaneo = false; if (!S) return;
    if (S.dispositivos.some(d => d.id === 9)) return cambia('Sin dispositivos nuevos');
    S.dispositivos.push({ id: 9, n: 'Dispositivo desconocido', i: 'duda', dbm: -79, zona: 'Sin ubicar', banda: '2.4 GHz', uso: 0.8, ang: 45, ms: 212, pausa: false, nuevo: true }); cambia(); if (ruta_() === 'red') A.equipo(9);
  }, 2600); },
  equipo: v => { const d = equipo(v), [t, c] = nivel(d.dbm); hoja(esc(d.n), `${d.nuevo ? '<p>Se conectó por primera vez hoy. ¿Lo reconoces?</p>' : ''}<div class="zona t-${c}"><b style="color:var(--ink)">Señal</b><span class="num">${t}, ${d.dbm} dBm</span><div class="barra"><i style="width:${pct(d.dbm)}%"></i></div></div><div class="trio"><div><b class="num">${d.pausa ? 0 : d.uso}</b><small>Mbps ahora</small></div><div><b>${d.banda.split(' ')[0]}</b><small>GHz</small></div><div><b class="num">${d.ms}</b><small>Respuesta, ms</small></div></div>
    ${d.nuevo ? `<div class="fila"><button class="b crece" data-a="permitir" data-v="${d.id}">Sí, permitir</button><button class="b c crece" data-a="quitar" data-v="${d.id}">Bloquear</button></div>` : `<form data-f="nombre" data-v="${d.id}" style="display:flex;gap:10px"><input id="nom" aria-label="Nombre del dispositivo" value="${esc(d.n)}" required maxlength="30"><button class="b l">Renombrar</button></form><button class="b w ${d.pausa ? '' : 'c'}" data-a="pausaEq" data-v="${d.id}">${d.pausa ? 'Reanudar internet' : 'Pausar internet'}</button>`}`, esc(d.zona)); },
  permitir: v => { equipo(v).nuevo = false; D.close(); cambia('Dispositivo permitido'); },
  quitar: v => { S.dispositivos = S.dispositivos.filter(d => d.id !== +v); D.close(); cambia('Dispositivo bloqueado'); },
  pausaEq: v => { const d = equipo(v); d.pausa = !d.pausa; D.close(); cambia(d.pausa ? `${d.n} sin internet` : `${d.n} en línea`); },
  medir: () => {
    if (S.cliente.estado === 'Suspendido') return aviso('Tu servicio está suspendido, no hay velocidad que medir');
    U.midiendo = true; U.ondas = []; U.vivo = 0; pintar(); const meta = Math.round(plan().mbps * (.92 + Math.random() * .06)), tope = plan().mbps * 1.120; let k = 0;
    const j = setInterval(() => {
      U.vivo = Math.round(k < 6 ? meta * (k + 1) / 7 : meta + (Math.random() - .5) * meta * .09); U.ondas.push(U.vivo);
      const o = $('#ondas'); if (o) { $('#vivo').textContent = U.vivo; const b = o.children[k]; b.className = ''; b.style.height = Math.min(100, U.vivo / tope * 100) + '%'; }
      if (++k < 40) return; clearInterval(j); U.midiendo = false; U.ondas[39] = meta; if (!S) return;
      S.prueba = { baja: meta, sube: Math.round(meta * .33), ping: 7 + Math.round(Math.random() * 3), cuando: 'Hace un momento' }; cambia('Medición lista');
    }, 90);
  },

  filtro: v => { U.filtro = v; pintar(); }, limpiar: () => { U.filtro = 'Todo'; U.q = ''; pintar(); },
  titulo: v => { const t = TITULOS.find(x => x.id === v), en = S.lista.includes(v); abrir(`<div class="tapa">${escena(v)}<button class="redondo" data-a="cerrar" aria-label="Cerrar">${ico('x')}</button></div><div class="hoja"><div><h2 style="font-size:30px">${t.t}</h2><small>${t.tipo}, ${t.g.toLowerCase()}, ${t.y}, ${t.dur}, ${t.edad}</small></div><p>${t.s}</p><div class="fila"><button class="b bl crece" data-a="ver" data-v="${v}">${ico('play')}${S.avance[v] ? 'Continuar' : 'Ver'}</button><button class="b l crece" data-a="lista" data-v="${v}">${ico(en ? 'ok' : 'mas')}Mi lista</button></div>${t.tipo === 'Serie' ? `<section><h3>Episodios</h3><div class="lista">${['Piloto', 'La segunda señal', 'Nadie contesta', 'Regreso'].map((e, k) => `<button data-a="ver" data-v="${v}"><b class="num" style="width:24px">${k + 1}</b><span class="crece"><h3>${e}</h3><small>${42 + k * 3} min</small></span>${ico('play')}</button>`).join('')}</div></section>` : ''}</div>`, 'cine-d'); },
  lista: v => { S.lista = S.lista.includes(v) ? S.lista.filter(x => x !== v) : [...S.lista, v]; cambia(); A.titulo(v); },
  ver: repro,

  hijo: v => { S.parental.activo = v; cambia(); },
  nuevoHijo: () => hoja('Nuevo perfil', nuevoP),
  equipoHijo: v => { const e = hijo().equipos, k = e.indexOf(+v); if (k < 0) e.push(+v); else e.splice(k, 1); cambia(); },
  tiempo: v => { const p = hijo(); p.limite = Math.max(30, Math.min(720, p.limite + +v)); cambia(); },
  pausar: () => { const p = hijo(); p.pausa = !p.pausa; S.dispositivos.forEach(d => { if (p.equipos.includes(d.id)) d.pausa = p.pausa; }); cambia(p.pausa ? `${p.n} se quedó sin internet` : `${p.n} tiene internet otra vez`); },
  filtrar: v => { const f = hijo().filtros; f[v] = !f[v]; cambia(); },
  verRep: v => { U.verRep = v; pintar(); },
};

const F = {
  hijo: () => { const id = 'h' + Date.now(); S.parental.perfiles.push({ id, n: $('#hn').value.trim(), edad: +$('#he').value, equipos: [], usado: 0, limite: 120, pausa: false, desde: '21:00', hasta: '07:00', filtros: { adultos: true, redes: true, compras: true, juegos: false } }); S.parental.activo = id; if (D.open) D.close(); cambia('Perfil creado'); },
};

// ---------- Rutas ----------
const TABS = [['inicio', 'Inicio'], ['red', 'Red'], ['cine', 'Cine'], ['utilidades', 'Utilidades'], ['perfil', 'Perfil']];
const ICON = { inicio: 'inicio', red: 'red', cine: 'cine', utilidades: 'util', perfil: 'perfil' };
const PUBLICAS = ['login', 'registro', 'actualizacion', 'terminos'];
const TAB = { notificaciones: 'inicio', facturas: 'perfil', tv: 'cine' };
const TEMAS = { sistema: '', claro: 'light', oscuro: 'dark' };
function ruta_() { const r = location.hash.slice(1); return Object.hasOwn(V, r) && (S || PUBLICAS.includes(r)) ? r : S && !r ? 'inicio' : 'login'; }
let previa;
function pintar() {
  const r = ruta_(), app = $('#app'), html = document.documentElement, cambioR = r !== previa, pos = $('main')?.scrollTop || 0;
  const act = document.activeElement, foco = act?.dataset?.a ? `[data-a="${act.dataset.a}"][data-v="${CSS.escape(act.dataset.v || '')}"]` : act?.id && act.id !== 'hoja' ? '#' + CSS.escape(act.id) : null;
  const rieles = cambioR ? [] : [...document.querySelectorAll('main .chips,main .riel,main .anuncios')].map(e => e.scrollLeft);
  html.dataset.temporada = S?.temporada || 'normal'; html.style.colorScheme = TEMAS[S?.tema] || '';
  if (PUBLICAS.includes(r)) app.innerHTML = `<main style="height:100%">${V[r]()}</main>`;
  else {
    const tab = TABS.some(t => t[0] === r) ? r : TAB[r] || 'utilidades';
    app.innerHTML = `<div class="shell"><main tabindex="-1">${V[r]()}</main><nav aria-label="Principal">${marca()}${TABS.map(([k, t]) => `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''}>${ico(ICON[k])}${t}</a>`).join('')}<button class="salida" data-a="salir">${ico('salir')}Cerrar sesión</button></nav></div>`;
  }
  if (!cambioR) { $('main').scrollTop = pos; document.querySelectorAll('main .chips,main .riel,main .anuncios').forEach((e, k) => { e.scrollLeft = rieles[k] || 0; }); if (foco && !D.open) document.querySelector(foco)?.focus({ preventScroll: true }); }
  else { previa = r; if (parent !== self) parent.postMessage({ trama: r }, '*'); }
  LOCAL?.barras();
}
addEventListener('hashchange', () => { $('#guia')?.remove(); if (D.open) D.close(); if (ruta_() === 'registro') U.paso = 1; pintar(); if (ruta_() === 'notificaciones' && S.notificaciones.some(n => !n.leida)) { S.notificaciones.forEach(n => { n.leida = 1; }); api('POST', 'leidas').catch(() => {}); } });
document.addEventListener('click', e => { if (e.target === D) return D.close(); if (e.target.closest('dialog a[href^="#"]')) D.close(); const b = e.target.closest('[data-a]'); if (b) { e.preventDefault(); A[b.dataset.a](b.dataset.v); } });
document.addEventListener('submit', e => { e.preventDefault(); F[e.target.dataset.f](e.target); });
document.addEventListener('input', e => { if (e.target.id === 'q') { const p = e.target.selectionStart; U.q = e.target.value; pintar(); $('#q').focus(); $('#q').setSelectionRange(p, p); } });
document.addEventListener('change', e => { const h = e.target.dataset?.hora; if (h) { hijo()[h] = e.target.value; guardar(); aviso('Horario guardado'); } });

// Botón Atrás de Android. Devuelve false cuando toca salir de la app.
function atras() {
  if ($('#guia')) $('#guia').remove(); else if (D.open) D.close(); else if (['inicio', 'login'].includes(ruta_())) return false;
  else location.hash = $('.volver')?.getAttribute('href').slice(1) || (S ? 'inicio' : 'login');
  return true;
}
