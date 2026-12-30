// Copia la app web a salida/assets/www y junta la lógica compartida en un solo archivo.
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), www = path.join(__dirname, 'salida', 'assets', 'www');
const lee = (...p) => fs.readFileSync(path.join(raiz, ...p), 'utf8');
fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(www, { recursive: true });
for (const d of ['css', 'js', 'fuentes']) fs.cpSync(path.join(raiz, 'prototipo', d), path.join(www, d), { recursive: true, filter: f => !path.basename(f).startsWith('panel.') }); // el panel es de la empresa
const mod = ['pdf', 'semilla', 'nucleo'].map(n => `'./${n}':(module,require)=>{\n${lee('servidor', n + '.js')}\n}`).join(',\n');
fs.writeFileSync(path.join(www, 'js', 'local.js'), `const MODULOS=(()=>{const f={${mod}},c={};const r=n=>{if(!c[n]){c[n]={exports:{}};f[n](c[n],r)}return c[n].exports};return r})();\nconst ESQUEMA=${JSON.stringify(lee('servidor', 'esquema.sql'))};\n${lee('android', 'local.js')}`);
const html = lee('prototipo', 'app.html'), marca = '<script src="js/api.js"></script>';
if (!html.includes(marca)) throw new Error('app.html cambió: falta js/api.js');
fs.writeFileSync(path.join(www, 'app.html'), html.replace(marca, '<script src="js/local.js"></script>\n' + marca));
