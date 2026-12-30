// Recibo en PDF de una página, sin dependencias. Devuelve texto latin1: un carácter, un byte.
module.exports = function recibo({ cliente, factura, pago, renglones, total }) {
  const t = s => String(s).replace(/[\\()]/g, '\\$&'), o = [];
  const txt = (x, y, s, tam = 11, f = 'F1', c = '0.04 0.13 0.15') => o.push(`BT /${f} ${tam} Tf ${c} rg ${x} ${y} Td (${t(s)}) Tj ET`);
  o.push('0.02 0.21 0.24 rg 0 692 595 150 re f', '1 0.42 0.3 RG 5 w 380 842 m 430 780 400 740 470 692 c S', '0.81 0.93 0.92 RG 1.2 w');
  for (let k = 1; k < 5; k++) o.push(`${380 + k * 24} 842 m ${430 + k * 24} 780 ${400 + k * 24} 740 ${470 + k * 24} 692 c S`);
  txt(48, 780, 'Trama', 26, 'F2', '1 1 1'); txt(48, 730, 'Recibo de pago', 15, 'F1', '1 1 1');
  let y = 648;
  for (const [a, b] of [['Folio de pago', pago.id], ['Fecha', pago.fecha], ['Factura', factura.id], ['Titular', cliente.nombre], ['Servicio', cliente.id], ['Domicilio', cliente.direccion]]) { txt(48, y, a, 11, 'F1', '0.3 0.39 0.41'); txt(190, y, b); y -= 22; }
  y -= 18; o.push(`0.83 0.89 0.88 RG 1 w 48 ${y + 12} m 547 ${y + 12} l S`); y -= 10;
  for (const [a, b] of renglones) { txt(48, y, a); txt(470, y, '$' + b.toFixed(2)); y -= 24; }
  y -= 8; txt(48, y, 'Total pagado', 15, 'F2'); txt(462, y, '$' + total.toFixed(2), 15, 'F2');
  txt(48, 60, 'Documento de demostración, sin validez fiscal.', 10, 'F1', '0.3 0.39 0.41');
  const cont = o.join('\n'), L = s => s.length;
  const obj = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R/F2 6 0 R>>>>>>', `<</Length ${L(cont)}>>\nstream\n${cont}\nendstream`,
    ...['Helvetica', 'Helvetica-Bold'].map(f => `<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`)];
  let s = '%PDF-1.4\n'; const pos = obj.map((b, k) => { const p = L(s); s += `${k + 1} 0 obj\n${b}\nendobj\n`; return p; }), x = L(s);
  s += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${obj.length + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
  return s;
};
