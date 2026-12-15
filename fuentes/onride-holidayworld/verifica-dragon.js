/* Comprueba (1) que el bundle de escenas contiene EXACTAMENTE la fuente 47-dragon.js y (2) que las 9 ciudades tienen nombre en es/en/ca y saludo, y que los subtítulos existen en los 3 idiomas.
   Uso: node fuentes/onride-holidayworld/verifica-dragon.js */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const fuente = fs.readFileSync(path.join(__dirname, 'escenas', '47-dragon.js'), 'utf8').trim();
const bundle = fs.readFileSync(path.join(raiz, 'borradores', 'onride-holidayworld-escenas.js'), 'utf8');
let fallos = 0;
const err = m => { console.error('ERROR: ' + m); fallos++; };
if (!bundle.includes(fuente)) err('el bundle NO contiene la fuente 47-dragon.js actual (empalmar de nuevo).');
const ciudades = [...fuente.matchAll(/\{ id: '(\w+)', n: \{ es: '([^']+)', en: '([^']+)', ca: '([^']+)' \}, s: '([^']+)'/g)];
if (ciudades.length !== 9) err('se esperaban 9 ciudades y hay ' + ciudades.length);
const orden = ['hk', 'sy', 'tk', 'db', 'md', 'ld', 'rj', 'ny', 'bc'];
ciudades.forEach((c, i) => { if (c[1] !== orden[i]) err('orden de ciudades: posición ' + i + ' es ' + c[1] + ' y debería ser ' + orden[i]); [2, 3, 4, 5].forEach(k => { if (!c[k].trim()) err('texto vacío en ' + c[1]); }); });
const sub = fuente.match(/const SUB = \{([^]*?)\};/);
if (sub) ['es', 'en', 'ca'].forEach(l => { if (!new RegExp('\\b' + l + ':').test(sub[1])) err('falta el subtítulo ' + l); });
['TFIN', 'TCAMP'].forEach(n => { const m = fuente.match(new RegExp('\\b' + n + ' = \\{([^]*?)\\}')); if (!m) return err('falta ' + n); ['es', 'en', 'ca'].forEach(l => { if (!new RegExp('\\b' + l + ':').test(m[1])) err(n + ' sin idioma ' + l); }); });
if (fallos) process.exit(1);
console.log('OK: bundle y fuente coinciden (' + fuente.length + ' caracteres), 9 ciudades en orden con textos es/en/ca.');
