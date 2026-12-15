/* Comprueba que el bundle de escenas contiene EXACTAMENTE la fuente 47-dragon.js (uso: node fuentes/onride-holidayworld/verifica-dragon.js) */
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..');
const fuente = fs.readFileSync(path.join(__dirname, 'escenas', '47-dragon.js'), 'utf8').trim();
const bundle = fs.readFileSync(path.join(raiz, 'borradores', 'onride-holidayworld-escenas.js'), 'utf8');
if (!bundle.includes(fuente)) { console.error('ERROR: el bundle NO contiene la fuente 47-dragon.js actual (empalmar de nuevo).'); process.exit(1); }
console.log('OK: bundle y fuente coinciden (' + fuente.length + ' caracteres).');
