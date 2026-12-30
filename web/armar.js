// Arma la versión web pública en web/salida: solo archivos, sin servidor. Uso: node web/armar.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const raiz = path.join(__dirname, '..'), salida = path.join(__dirname, 'salida');
const lee = (...p) => fs.readFileSync(path.join(raiz, ...p), 'utf8');
fs.rmSync(salida, { recursive: true, force: true });
fs.cpSync(path.join(raiz, 'prototipo'), salida, { recursive: true });
fs.cpSync(path.join(__dirname, 'sqljs'), path.join(salida, 'sqljs'), { recursive: true });

const partes = ['pdf', 'semilla', 'nucleo', 'admin'].map(n => [n, lee('servidor', n + '.js')]), esquema = lee('servidor', 'esquema.sql');
// Si cambian las tablas o los datos de ejemplo, los visitantes empiezan con una base nueva.
const version = crypto.createHash('sha256').update((esquema + partes[1][1] + partes[3][1]).replace(/\r/g, '')).digest('hex').slice(0, 10);
const mod = partes.map(([n, t]) => `'./${n}':(module,require)=>{\n${t}\n}`).join(',\n');
fs.writeFileSync(path.join(salida, 'js', 'navegador.js'), `const MODULOS=(()=>{const f={${mod}},c={};const r=n=>{if(!c[n]){c[n]={exports:{}};f[n](c[n],r)}return c[n].exports};return r})();\nconst ESQUEMA=${JSON.stringify(esquema)},VERSION='${version}';\n${lee('web', 'navegador.js')}`);

for (const p of ['index.html', 'app.html', 'panel.html']) {
  const html = lee('prototipo', p), k = html.indexOf('<script');
  if (k < 0) throw new Error(p + ' cambió: no tiene scripts');
  fs.writeFileSync(path.join(salida, p), html.slice(0, k) + '<script src="sqljs/sql-wasm.js"></script>\n<script src="js/navegador.js"></script>\n' + html.slice(k));
}
console.log(`Versión web lista en ${path.relative(raiz, salida)} (datos ${version})`);
