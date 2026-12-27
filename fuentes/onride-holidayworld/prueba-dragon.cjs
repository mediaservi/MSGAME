/* Prueba de comportamiento del dragón: ejecuta el vuelo completo en un navegador (swiftshader) y comprueba
   ruta (9 ciudades en orden), llamadas de dibujo, errores de consola y fin de vuelo. Uso: node fuentes/onride-holidayworld/prueba-dragon.cjs
   (necesita playwright; copia _pv.html a borradores/ y la borra al acabar) */
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..'), pv = path.join(raiz, 'borradores', '_pv.html'), PORT = 8391;
const orden = ['hk', 'sy', 'tk', 'db', 'md', 'ld', 'rj', 'ny', 'bc'];
(async () => {
  fs.copyFileSync(path.join(__dirname, '_pv.html'), pv);
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: raiz, stdio: 'ignore' });
  let fallos = 0; const err = m => { console.error('ERROR: ' + m); fallos++; };
  try {
    await new Promise(r => setTimeout(r, 1200));
    const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
    await p.goto('http://127.0.0.1:' + PORT + '/borradores/_pv.html?hub=1');
    await p.waitForFunction('window.M && M.listo && M.dragonListo && M.dragonListo()', null, { timeout: 90000 });
    const r = await p.evaluate(() => { M.irDragon(); M.ctrl.play(); const seq = [], camp = {}; let maxC = 0, tipoOk = false, t = 0;
      for (let i = 0; i < 900 && t < 360; i++) { M.avanza(.4, null); t += .4; const F = M.FASE; if (F.tipo === 'dragon') { tipoOk = true; const c = F.ciu || 0; if (seq[seq.length - 1] !== c) seq.push(c); const d = M.Z.dragon.dbg && M.Z.dragon.dbg(); if (d) camp[c] = Math.max(camp[c] || 0, d.nCamp); if (i % 25 === 0) { M.avanza(0, null); cam.position.set(0, 0, 0); R.render(S, cam); maxC = Math.max(maxC, R.info.render.calls); } } else if (tipoOk) break; }
      return { camp, seq, maxC, tipoOk, fin: M.FASE.tipo, t }; });
    if (!r.tipoOk) err('el vuelo del dragón no arrancó');
    if (JSON.stringify(r.seq) !== JSON.stringify([0, 1, 2, 3, 4, 5, 6, 7, 8])) err('ruta de ciudades inesperada: ' + JSON.stringify(r.seq) + ' (esperado ' + orden.join(',') + ')');
    /* Tokio muestra «n/108» como cuenta simbólica (un golpe cada 2 s: en su tramo de ~37 s suenan ~10); Madrid y Londres completan 12 */
    if (r.camp[4] !== 12 || r.camp[5] !== 12) err('Madrid y Londres deben dar 12 campanadas: ' + JSON.stringify(r.camp)); if (r.camp[2] < 8 || r.camp[2] > 108) err('Tokio fuera de rango: ' + r.camp[2]);
    [2, 4, 5].forEach(i => { if (!(r.camp[i] > 0)) err('sin campanadas en la ciudad ' + orden[i] + ' (' + JSON.stringify(r.camp) + ')'); }); [0, 1, 3, 6, 7, 8].forEach(i => { if (r.camp[i] > 0) err('campanadas inesperadas en ' + orden[i]); });
    if (r.maxC > 150) err('demasiadas llamadas de dibujo: ' + r.maxC);
    if (r.fin === 'dragon') err('el vuelo no termina en ' + Math.round(r.t) + ' s');
    if (errs.length) err('errores de consola: ' + errs.slice(0, 3).join(' | '));
    await b.close();
    if (!fallos) console.log('OK: vuelo completo, 9 ciudades en orden, máx. ' + r.maxC + ' llamadas, sin errores de consola, termina en ' + Math.round(r.t) + ' s, campanadas ' + JSON.stringify(r.camp) + '.');
  } finally { srv.kill(); try { fs.unlinkSync(pv); } catch (e) {} }
  process.exit(fallos ? 1 : 0);
})();
