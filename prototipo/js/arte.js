// Iconos, hilos de marca y carteles ilustrados (todo SVG propio, sin imágenes externas).

const TRAZOS = {
  campana: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500a2.200 2.200 0 0 0 4 0"/>', lugar: '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  pase: '<path d="M3 7h18v3.500a1.700 1.700 0 0 0 0 3V17H3v-3.500a1.700 1.700 0 0 0 0-3z"/><path d="M14.500 7v2M14.500 11v2M14.500 15v2"/>', estrella: '<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
  hilo: '<path d="M4 8c5 0 5 8 10 8 3 0 5-1.800 5-4s-2-4-5-4C9 8 9 16 4 16"/>',
  inicio: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  red: '<circle cx="12" cy="12" r="2.2"/><path d="M7.4 16.6a6.5 6.5 0 0 1 0-9.2M16.6 7.4a6.5 6.5 0 0 1 0 9.2M4.6 19.4a10.5 10.5 0 0 1 0-14.8M19.4 4.6a10.5 10.5 0 0 1 0 14.8"/>',
  cine: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m10 9 5 3-5 3z"/>',
  util: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  perfil: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-6 7.500-6s6.500 2 7.500 6"/>',
  vel: '<path d="M4.200 18a9 9 0 1 1 15.600 0"/><path d="m12 14 4-5"/><circle cx="12" cy="14" r="1.200"/>',
  wifi: '<path d="M2.500 9a14 14 0 0 1 19 0M5.800 12.700a9 9 0 0 1 12.400 0M9 16.200a4.500 4.500 0 0 1 6 0"/><circle cx="12" cy="19.300" r=".8"/>',
  off: '<path d="M3 3l18 18M9 16.200a4.500 4.500 0 0 1 6 0M5.800 12.700a9 9 0 0 1 4-2.200M2.500 9A14 14 0 0 1 7 6.200M12 5.300a14 14 0 0 1 9.500 3.700"/>',
  alerta: '<path d="M12 4 2.800 19.500h18.400z"/><path d="M12 10v4.500M12 17v.1"/>',
  tecnico: '<path d="M14.500 6.500a4 4 0 0 1 5-1.200l-2.700 2.700 1.200 1.900 2.700-2.700a4 4 0 0 1-5.400 5.200L8 20a2.100 2.100 0 0 1-3-3l7.500-7.300a4 4 0 0 1 2-3.200z"/>',
  escudo: '<path d="M12 3 5 6v5.500c0 4.500 3 7.700 7 9.500 4-1.800 7-5 7-9.500V6z"/><path d="m9 12 2.200 2.200L15.200 10"/>',
  lista: '<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.1M4.500 12h.1M4.500 18h.1"/>',
  recibo: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9.500 8h5M9.500 12h5"/>',
  ayuda: '<path d="M4 5h16v11h-8l-4.500 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="1.500"/><path d="M2.500 19h19"/>',
  cel: '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 20.500h8"/>',
  impr: '<path d="M7 9V4h10v5M7 17H4V9h16v8h-3"/><path d="M7 14h10v6H7z"/>',
  bocina: '<rect x="6" y="3" width="12" height="18" rx="3"/><circle cx="12" cy="14" r="3"/><path d="M12 7v.1"/>',
  consola: '<path d="M7 7h10a5 5 0 0 1 4.500 7.500c-.8 2.500-3 2.700-4.500.5L15.500 14h-7L7 15c-1.500 2.200-3.700 2-4.500-.5A5 5 0 0 1 7 7z"/><path d="M8 9.500v3M6.500 11h3M16 10v.1M17.500 12v.1"/>',
  camara: '<circle cx="12" cy="10" r="6.500"/><circle cx="12" cy="10" r="2.500"/><path d="M8 20h8M12 16.500V20"/>',
  duda: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.600 2.300c-.8.400-1.100.9-1.100 1.700M12 16.700v.1"/>',
  router: '<rect x="3" y="13" width="18" height="6" rx="2"/><path d="M7 16h.1M10.500 16h.1M17 13V8M14 6.500a4 4 0 0 1 6 0"/>',
  pulso: '<path d="M2.500 12H7l2.500-7 5 14 2.500-7h4.500"/>',
  buscar: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',
  mas: '<path d="M12 5v14M5 12h14"/>', ok: '<path d="m5 12.500 4.500 4.500L19 7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', atras: '<path d="m14.500 5-7 7 7 7"/>', sig: '<path d="m9.500 5 7 7-7 7"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor"/>', pausa: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  baja: '<path d="M12 4v15M6 13l6 6 6-6"/>', sube: '<path d="M12 20V5M6 11l6-6 6 6"/>',
  ojo: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
  tel: '<path d="M5 4h4l1.500 4.500L8 10.500a12 12 0 0 0 5.500 5.500l2-2.500L20 15v4a1.500 1.500 0 0 1-1.700 1.500C10.500 20 4 13.500 3.500 5.700A1.500 1.500 0 0 1 5 4z"/>',
  salir: '<path d="M14 4H5v16h9M10 12h11M17 8l4 4-4 4"/>', tarjeta: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 10h18M7 15h4"/>',
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${TRAZOS[n] || ''}</svg>`;

// Hilos: la "trama" de la marca. Dos haces de fibra que se cruzan.
function hilos(clase = '') {
  let p = '';
  for (let k = 0; k < 13; k++) {
    const y = 60 + k * 26, o = k * 9;
    p += `<path d="M-20 ${y + 190} C ${190 - o} ${y + 170}, ${250 + o} ${y - 90}, 620 ${y - 70 + k * 6}" class="ha"/>`;
  }
  for (let k = 0; k < 9; k++) {
    const x = 210 + k * 34;
    p += `<path d="M${x - 130} -20 C ${x + 60} ${120 + k * 6}, ${x - 40} 330, ${x + 90} 580" class="hb${k === 4 ? ' vivo' : ''}"/>`;
  }
  return `<svg class="hilos ${clase}" viewBox="0 0 600 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${p}</svg>`;
}
const marca = () => `<span class="marca"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 10h26M3 16h26M3 22h26" class="m1"/><path d="M10 3v10M10 19v10M16 3v4M16 13v6M16 25v4M22 3v10M22 19v10" class="m2"/></svg>Trama</span>`;

let _g = 0;
const grad = (a, b) => { const id = 'g' + (++_g); return [`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`, `url(#${id})`]; };
const rep = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join('');

const ESCENAS = {
  marea() {
    const [d, c] = grad('#12384f', '#e88b6a'), [d2, m] = grad('#1c5a6e', '#0a2a3a');
    return `${d}${d2}<path fill="${c}" d="M0 0h300v440H0z"/><circle cx="92" cy="172" r="46" fill="#ffe1b8"/>
    <path fill="#c96f5c" d="M0 205q70-22 150-6t150-10v60H0z" opacity=".6"/><path fill="${m}" d="M0 232h300v208H0z"/>
    ${rep(7, k => `<path d="M${58 + k * 4 - (k % 2) * 14} ${244 + k * 15}h${70 - k * 6}" stroke="#ffd9ae" stroke-width="4" stroke-linecap="round" opacity="${.8 - k * .09}"/>`)}
    <path fill="#081c26" d="M165 268q30-34 75-30 40 2 60-14v216H140q-6-90 25-172z"/><path fill="#f6eee2" d="M214 120h26l7 122h-40z"/><path fill="#c9bcae" d="M230 120h10l7 122h-14z"/><path fill="#d8432e" d="M211.500 158h31l1.600 27h-34.200zM208.500 210h37l1.600 26h-39.800z"/><path fill="#081c26" d="M209 112h36v9h-36zM216 92h22v20h-22zM213 92l14-14 14 14z"/><path fill="#fff2b8" d="M220 95h14v14h-14z"/><path fill="#fff2b8" opacity=".35" d="M220 97 0 40v70l220-2z"/>`;
  },
  orbita() {
    const [d, c] = grad('#0c1030', '#3a2a63'), [d2, p] = grad('#ffb27a', '#d9486a');
    return `${d}${d2}<path fill="${c}" d="M0 0h300v440H0z"/>${rep(46, k => `<circle cx="${(k * 71) % 300}" cy="${(k * 113) % 330}" r="${k % 5 ? .9 : 1.800}" fill="#fff" opacity="${.4 + (k % 4) * .15}"/>`)}
    <circle cx="205" cy="190" r="86" fill="${p}"/><path d="M125 160a86 86 0 0 0 150 78 86 86 0 0 1-160-28 86 86 0 0 1 10-50z" fill="#7d2150" opacity=".55"/>
    <ellipse cx="205" cy="192" rx="140" ry="24" transform="rotate(-18 205 192)" fill="none" stroke="#ffd9b8" stroke-width="7" stroke-dasharray="300 130" stroke-dashoffset="-150" opacity=".9"/>
    <g transform="translate(84 300) rotate(-14)"><path fill="#dfe6f2" d="M-22-13h44v26h-44z"/><path fill="#9aa8c4" d="M-22 2h44v11h-44z"/><path fill="#4d78c9" d="M-72-11h42v22h-42zM30-11h42v22H30z"/><path stroke="#0c1030" d="M-58-11v22M-44-11v22M44-11v22M58-11v22"/><path stroke="#dfe6f2" stroke-width="3" d="M-30 0h8M22 0h8M0-13v-12"/><circle cx="0" cy="-3" r="5" fill="#ffd27a"/></g>`;
  },
  feria() {
    const [d, c] = grad('#33113f', '#e0506a');
    return `${d}<path fill="${c}" d="M0 0h300v440H0z"/><circle cx="238" cy="62" r="20" fill="#ffe9c9"/>
    <path d="M160 190 108 380M160 190l52 190" stroke="#1d0a28" stroke-width="9"/><g fill="none" stroke="#ffe3b3" stroke-width="3.500"><circle cx="160" cy="190" r="108"/><circle cx="160" cy="190" r="92" stroke-width="1.500"/>${rep(10, k => { const a = k * Math.PI / 5; return `<path stroke-width="2" d="M160 190 ${(160 + 108 * Math.cos(a)).toFixed(1)} ${(190 + 108 * Math.sin(a)).toFixed(1)}"/>`; })}</g>
    ${rep(10, k => { const a = k * Math.PI / 5, x = 160 + 108 * Math.cos(a), y = 190 + 108 * Math.sin(a); return `<path fill="${['#ffcf4d', '#4fd0c8', '#ff7f5c'][k % 3]}" d="M${(x - 13).toFixed(1)} ${(y + 6).toFixed(1)}h26l-4 15h-18z"/><path fill="#1d0a28" d="M${(x - 14).toFixed(1)} ${(y - 2).toFixed(1)}h28v4h-28z"/>`; })}
    <circle cx="160" cy="190" r="13" fill="#ffcf4d"/><path fill="#1d0a28" d="M0 350l34-26 34 26v90H0zM230 356l35-28 35 28v84h-70zM0 378h300v62H0z"/><path fill="#ff7f5c" d="M0 350l34-26 34 26zM230 356l35-28 35 28z"/>`;
  },
  ceniza() {
    const [d, c] = grad('#8fb3bd', '#f1ded0'), [d2, m] = grad('#39464f', '#1b2329');
    return `${d}${d2}<path fill="${c}" d="M0 0h300v440H0z"/><g fill="#f7f2ec"><circle cx="150" cy="96" r="38"/><circle cx="190" cy="66" r="46"/><circle cx="236" cy="38" r="52"/><circle cx="140" cy="132" r="22"/></g><g fill="#cfc7c2"><circle cx="205" cy="92" r="28"/><circle cx="160" cy="122" r="20"/><circle cx="262" cy="74" r="30"/></g>
    <path fill="#7c939b" d="M0 300 80 220l60 60 90-70 70 60v170H0z"/><path fill="${m}" d="M0 390 118 158q24 14 52 0L300 372v68H0z"/><path fill="#d9d4cf" d="m118 158-34 66 20-10 8 26 18-34 16 44 14-46 20 24 14-10-24-60q-28 14-52 0z"/><path fill="#ff5b35" d="M128 160q16 7 32 1l-6 24-6 60-8-50z"/>
    <path fill="#12181c" d="M0 400h300v40H0z"/>${rep(8, k => `<path fill="#12181c" d="M${14 + k * 36} 404v-${13 + (k % 3) * 6}l11-9 11 9v${13 + (k % 3) * 6}z"/><path fill="#ffc979" d="M${22 + k * 36} ${393 - (k % 3) * 4}h6v6h-6z"/>`)}`;
  },
  cielo() {
    const [d, c] = grad('#3aa7d8', '#d4f0ee');
    return `${d}<path fill="${c}" d="M0 0h300v440H0z"/><g fill="#fff" opacity=".9"><path d="M-10 118q10-24 36-18 14-22 40-8 28-4 26 26zM214 92q8-20 30-14 14-18 36-4 24-2 24 18z"/></g>
    <g><path fill="#ff6a4d" d="M150 82c-54 0-84 38-84 80 0 44 42 74 62 100h44c20-26 62-56 62-100 0-42-30-80-84-80z"/><path fill="#ffd45c" d="M150 82c-24 0-38 38-38 80 0 44 20 74 28 100h20c8-26 28-56 28-100 0-42-14-80-38-80z"/><path fill="#a92f22" opacity=".35" d="M150 82c54 0 84 38 84 80 0 44-42 74-62 100h-14c30-34 60-110-8-180z"/><path stroke="#5b3a22" stroke-width="2" d="m130 262 6 26M170 262l-6 26"/><path fill="#8a5a33" d="M133 286h34l-4 26h-26z"/><circle cx="144" cy="281" r="6" fill="#3a2417"/><circle cx="157" cy="283" r="5" fill="#3a2417"/></g>
    <path fill="#8cc48a" d="M0 372q70-50 150-22t150-22v112H0z"/><path fill="#4f9a6a" d="M0 404q90-40 170-10t130-14v60H0z"/>`;
  },
  tren() {
    const [d, c] = grad('#244a57', '#f0a35e');
    return `${d}<path fill="${c}" d="M0 0h300v440H0z"/><circle cx="150" cy="212" r="60" fill="#ffe0a3"/><path fill="#3d4d52" d="M0 236l60-40 50 30 70-46 60 44 60-28v90H0z"/><path fill="#17282e" d="M0 280h300v160H0z"/>
    <path stroke="#c98a55" stroke-width="5" d="M138 280 50 440M162 280l88 160"/>${rep(6, k => `<path stroke="#6f5038" stroke-width="${3 + k}" d="M${128 - k * k * 2.600 - k * 5} ${292 + k * k * 4 + k * 4}H${172 + k * k * 2.600 + k * 5}"/>`)}
    <path fill="#0c171b" d="M112 176q0-20 20-20h36q20 0 20 20v104h-76z"/><path fill="#d8432e" d="M112 226h76v30h-76z"/><path fill="#9bd4d8" d="M122 176q0-8 8-8h16v34h-24zM154 168h16q8 0 8 8v26h-24z"/><circle cx="126" cy="241" r="7" fill="#fff4c4"/><circle cx="174" cy="241" r="7" fill="#fff4c4"/><path fill="#fff4c4" opacity=".28" d="M126 234 20 440h110l0-192zM174 234l106 206H170l0-192z"/>`;
  },
  vecinos() {
    const g = ['#ffd45c', '#ffd45c', '#254b6b', '#ff9a76', '#254b6b', '#ffd45c', '#9be0d6', '#254b6b', '#ffd45c', '#254b6b', '#ff9a76', '#ffd45c'];
    const [d, c] = grad('#f7b7a3', '#f9dcc0');
    return `${d}<path fill="${c}" d="M0 0h300v440H0z"/><path fill="#e78f7c" d="M0 170h60v270H0zM250 130h50v310h-50z"/><path fill="#b8463a" d="M48 74h204v366H48z"/><path fill="#8d3029" d="M212 74h40v366h-40z"/><path fill="#6d221f" d="M40 64h220v14H40z"/>
    ${g.map((f, k) => { const x = 66 + (k % 3) * 50, y = 96 + (k / 3 | 0) * 66; return `<path fill="${f}" d="M${x} ${y}h34v40h-34z"/><path fill="#6d221f" d="M${x - 3} ${y + 40}h40v5h-40z"/>${k % 4 === 1 ? `<circle cx="${x + 17}" cy="${y + 20}" r="7" fill="#4a1a1f"/><path fill="#4a1a1f" d="M${x + 6} ${y + 40}q0-13 11-13t11 13z"/>` : k % 4 === 0 ? `<path fill="#3f8f6b" d="M${x + 4} ${y + 40}q2-18 8-18t8 18z"/>` : ''}`; }).join('')}
    <path fill="#4a1a1f" d="M110 372h42v68h-42z"/><path fill="#ffd45c" d="M116 379h30v18h-30z"/><path fill="#6d221f" d="M180 40h30v26h-30z"/>`;
  },
  bosque() {
    const [d, c] = grad('#d6ecc0', '#5fae96');
    const f = (o, y, w, col) => rep(6, k => { const x = o + k * w, h = y + (k % 3) * 22; return `<path fill="${col}" d="M${x} ${h}l${w * .55} 120h-${w * .2}l${w * .3} 110h-${w * 1.300}l${w * .3}-110h-${w * .2}zM${x - 5} ${h + 200}h10v220h-10z"/>`; });
    return `${d}<path fill="${c}" d="M0 0h300v440H0z"/><circle cx="170" cy="120" r="44" fill="#fffbe0"/>${f(10, 110, 58, '#3f8a7c')}${f(-15, 175, 68, '#1f5f5c')}<path fill="#0f3a3c" d="M0 384q80-34 160-12t140-14v82H0z"/>
    <g transform="translate(150 350)"><path fill="#f0713a" d="M-40 12q-30-6-34-36 20 12 38 18 20-10 46-6l8-22 9 12h10l8-10 2 24-14 14-6 22h-8l-2-14h-30l-4 14h-8z"/><path fill="#fff3e0" d="M-74-24q4 14 12 20-10-6-12-20zM26-2l18-4-12 12z"/></g>`;
  },
  km() {
    const [d, c] = grad('#f5c15d', '#ee7450');
    return `${d}<path fill="${c}" d="M0 0h300v440H0z"/><circle cx="210" cy="130" r="52" fill="#fff0c4"/><path fill="#c24b3c" d="M0 214h54l12-60h50l10 60h34l8-34h36l8 34h88v60H0z"/><path fill="#97332f" d="M94 154h22l10 60H104zM190 180h14l8 34h-20z"/><path fill="#e59a55" d="M0 244h300v196H0z"/>
    <path fill="#3c2a30" d="M146 244h8l116 196H30z"/><path stroke="#ffe6a6" stroke-width="5" stroke-dasharray="8 10" d="M150 252v60"/><path stroke="#ffe6a6" stroke-width="9" stroke-dasharray="26 18" d="M150 372v70"/>
    <g transform="translate(150 336)"><path fill="#17646b" d="M-38 0q0-12 12-14l8-22h36l8 22q12 2 12 14v20h-76z"/><path fill="#bfe8e6" d="M-20-14l6-17h28l6 17z"/><path fill="#0d3f45" d="M-38 10h76v10h-76z"/><path fill="#ff5b35" d="M-34-4h14v7h-14zM20-4h14v7H20z"/><path fill="#17120f" d="M-34 20h14v9h-14zM20 20h14v9H20z"/></g>
    <path fill="#2f6b4f" d="M36 262h12v88H36zM18 282h9v26h12v10H18zM57 272h9v36H47v-10h10z"/>`;
  },
};
const escena = id => `<svg class="escena" viewBox="0 0 300 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ESCENAS[id]()}</svg>`;
