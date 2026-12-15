/* Comprueba (1) que el bundle de escenas contiene EXACTAMENTE la fuente 47-dragon.js y (2) que las 9 ciudades tienen nombre en es/en/ca y saludo, y que los subtítulos existen en los 3 idiomas.
   Uso: node fuentes/onride-holidayworld/verifica-dragon.js */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const fuente = fs.readFileSync(path.join(__dirname, 'escenas', '47-dragon.js'), 'utf8').trim();
const bundle = fs.readFileSync(path.join(raiz, 'borradores', 'onride-holidayworld-escenas.js'), 'utf8');
let fallos = 0;
const err = m => { console.error('ERROR: ' + m); fallos++; };
if (!bundle.includes(fuente)) err('el bundle NO contiene la fuente 47-dragon.js actual (ejecuta: python3 fuentes/onride-holidayworld/empalma-dragon.py).');
const ciudades = [...fuente.matchAll(/\{ id: '(\w+)', n: \{ es: '([^']+)', en: '([^']+)', ca: '([^']+)' \}, s: '([^']+)'/g)];
if (ciudades.length !== 9) err('se esperaban 9 ciudades y hay ' + ciudades.length);
const orden = ['hk', 'sy', 'tk', 'db', 'md', 'ld', 'rj', 'ny', 'bc'];
ciudades.forEach((c, i) => { if (c[1] !== orden[i]) err('orden de ciudades: posición ' + i + ' es ' + c[1] + ' y debería ser ' + orden[i]); [2, 3, 4, 5].forEach(k => { if (!c[k].trim()) err('texto vacío en ' + c[1]); }); });
const txt = fuente.match(/const TXT = \{([^]*?)\};/);
if (!txt) err('falta la tabla TXT'); else ['sub', 'camp', 'fin'].forEach(k => { const m = txt[1].match(new RegExp('\\b' + k + ': \\{([^]*?)\\}(?:,|\\s*$)')); if (!m) return err('TXT sin ' + k); ['es', 'en', 'ca'].forEach(l => { if (!new RegExp('\\b' + l + ':').test(m[1])) err('TXT.' + k + ' sin idioma ' + l); }); });
const ncamp = fuente.match(/const NCAMP = \{([^}]*)\}/); if (!ncamp || !/tk: 108/.test(ncamp[1]) || !/md: 12/.test(ncamp[1]) || !/ld: 12/.test(ncamp[1])) err('NCAMP debe ser tk 108, md 12, ld 12');
const fxc = fuente.match(/const FXC = \{([^]*?)\n    \};/); if (!fxc) err('falta FXC'); else orden.forEach(id => { if (!new RegExp('\\b' + id + ': \\(c, dC, dv, u, fin\\)').test(fxc[1])) err('FXC sin ciudad ' + id); });
if (fallos) process.exit(1);
console.log('OK: bundle y fuente coinciden (' + fuente.length + ' caracteres), 9 ciudades en orden con textos es/en/ca.');
