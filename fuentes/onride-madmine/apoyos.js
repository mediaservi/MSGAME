/* Comprobación de apoyos del raíl de MADMINE (v52.65).
   Uso: servir el repo (python3 -m http.server 8123 desde la raíz) y `node apoyos.js` (necesita playwright).
   (el escenario se expone solo con ?prueba=1) Lee ORMUNDOS.madmine.apoyos = [[índice, altura sobre el suelo, tipo], …] (una entrada cada 3 m de vía) y falla si:
   - algún punto con vía acaba en 'pozo-no' o 'cab-no' con el raíl a más de 1,5 m del suelo (sin viga ni puntal), o
   - entre dos apoyos reales (balasto, caballete, viga/puntal del pozo, raíl enterrado) hay más de 6 m con vía, salvo el hueco del salto y el ascensor (tramos 'sin-via').
   Salida: «OK» (código 0) o la lista de huecos (código 1). Pasarla siempre tras tocar la vía, el terreno o los soportes, junto con galibo.js. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  await p.goto('http://localhost:8123/borradores/onride.html?lang=es', { waitUntil: 'load' });
  await p.waitForTimeout(3000);
  await p.evaluate(() => { document.querySelectorAll('[id^=capa]').forEach(e => { if (e.id !== 'capaMundo') e.style.display = 'none'; }); [...document.querySelectorAll('button.card')].find(x => /MADMINE/i.test(x.textContent)).click(); });
  await p.waitForFunction(() => !document.getElementById('mCarga'), null, { timeout: 150000 });
  const ap = await p.evaluate(() => ORMUNDOS.madmine.apoyos);
  await b.close();
  const buenos = new Set(['cab', 'pozo', 'balasto', 'enterrado']), fallos = []; let ult = null;
  ap.forEach((a, k) => {
    if ((a[2] === 'pozo-no' || a[2] === 'cab-no') && a[1] > 1.5) fallos.push('sin apoyo en s=' + a[0] * .5 + ' m (altura ' + a[1].toFixed(1) + ')');
    if (buenos.has(a[2])) { if (ult !== null && k - ult > 2 && ap.slice(ult + 1, k).every(x => x[2] !== 'sin-via')) fallos.push('hueco de ' + (k - ult) * 3 + ' m entre s=' + ap[ult][0] * .5 + ' y ' + a[0] * .5); ult = k; }
    else if (a[2] === 'sin-via') ult = null;
  });
  console.log(fallos.length ? fallos.join('\n') : 'OK · ' + ap.length + ' puntos, todos apoyados');
  process.exit(fallos.length ? 1 : 0);
})();
