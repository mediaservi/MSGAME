// OnRide · WILD WATERS — prueba de la cueva con RED LENTA y de que no quedan globales colgando.
// Retrasa 10 s la descarga de los modelos de la cueva (más que los 8 s de espera del motor) y comprueba que:
//   1) el viaje arranca igualmente (readyState 4) y avisa UNA vez en consola de que la cueva tarda;
//   2) los esqueletos se unen solos cuando llegan (ORWILD_CUEVA_DBG.act con personajes, sin recargar);
//   3) no existe ni window.ORWILD_CUEVA_LISTA ni window.ORWILD_CUEVA_H (la cueva se entrega por ESC.cueva);
//   4) tras quita() no queda ningún window.ORWILD_* del viaje (PZ, FAUNA, HIL, CUEVA_DBG, M, ZAM…).
// uso: node cueva_lenta.js [--retraso=10000]      (necesita playwright; sale con 1 si algo falla, 2 si la prueba no pudo correr)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = process.env.WW_RAIZ || path.resolve(__dirname, '../..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.ktx2': 'application/octet-stream', '.css': 'text/css', '.wasm': 'application/wasm', '.woff2': 'font/woff2' };
(async () => {
  const op = {}; process.argv.slice(2).forEach(a => { const m = /^--(\w+)(?:=(.*))?$/.exec(a); if (m) op[m[1]] = m[2] === undefined ? true : m[2]; });
  const RETRASO = +(op.retraso || 10000), fallos = [], ok = (c, m) => { console.log((c ? 'OK     ' : 'FALLA  ') + m); if (!c) fallos.push(m); };
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); const sirve = () => fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream' }); r.end(d); });
    if (/personajes\.glb|a3D-herrero-lite\.glb|mixamo-clips\.glb|calavera-zombie\.glb/.test(q.url)) setTimeout(sirve, RETRASO); else sirve(); });   /* solo lo que carga la cueva (el herrero lo comparte la estación: también tarda, el viaje no depende de él) */
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const pg = await b.newPage({ viewport: { width: 640, height: 360 } }); const avisos = [], errores = [];
  pg.on('console', m => { const t = m.text(); if (/la cueva tarda/.test(t)) avisos.push(t); if (m.type() === 'error' && !/Failed to load resource|TUNNEL|GPU stall|GL Driver/.test(t)) errores.push(t.slice(0, 200)); });
  pg.on('pageerror', e => errores.push(e.message.slice(0, 200)));
  try {
    await pg.addInitScript('window.ORDEBUG=true');
    await pg.goto(`http://localhost:${port}/borradores/onride.html?emb=1`); await pg.waitForTimeout(1500);
    const t0 = Date.now();
    await pg.evaluate(async () => { const d = document.createElement('div'); d.id = 'tv'; d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000'; document.body.appendChild(d); window.V = await ORXR.mundo(d, 'wildwaters', { nivel: 'alto' }); V.ctrl.pause(); });
    for (let i = 0; i < 100; i++) { if (+(await pg.evaluate(() => +V.ctrl.readyState || 0)) >= 4) break; await pg.waitForTimeout(1000); }
    const rs = await pg.evaluate(() => +V.ctrl.readyState || 0); ok(rs >= 4, 'el viaje queda listo (readyState ' + rs + ') con la cueva retrasada ' + RETRASO + ' ms');
    ok(avisos.length === 1, 'aviso único de «la cueva tarda» (' + avisos.length + ')');
    ok(await pg.evaluate(() => !('ORWILD_CUEVA_LISTA' in window) && !('ORWILD_CUEVA_H' in window)), 'sin window.ORWILD_CUEVA_LISTA ni window.ORWILD_CUEVA_H');
    for (let i = 0; i < 90; i++) { if (await pg.evaluate(() => { const d = window.ORWILD_CUEVA_DBG; return !!(d && d.act && d.act.length > 3); })) break; await pg.waitForTimeout(1000); }
    const n = await pg.evaluate(() => { const d = window.ORWILD_CUEVA_DBG; return d && d.act ? d.act.length : 0; }); ok(n > 3, 'los esqueletos se unen al llegar (' + n + ' personajes animados tras ' + Math.round((Date.now() - t0) / 1000) + ' s)');
    const antes = await pg.evaluate(() => Object.keys(window).filter(k => /^ORWILD_/.test(k)));
    await pg.evaluate(() => { V.quita ? V.quita() : (V.dispose && V.dispose()); }); await pg.waitForTimeout(800);
    const quedan = await pg.evaluate(() => Object.keys(window).filter(k => /^ORWILD_/.test(k) && window[k] && !/^ORWILD_(ESCENAS|CUEVA)$/.test(k) && typeof window[k] !== 'function').concat(['SERP'].filter(k => window[k])));
    ok(quedan.length === 0, 'tras quita() no quedan globales del viaje' + (quedan.length ? ': ' + quedan.join(', ') : '') + ' (antes: ' + antes.join(', ') + ')');
    ok(errores.length === 0, 'consola sin errores' + (errores.length ? ': ' + errores.join(' | ') : ''));
  } catch (e) { console.error('ERROR de la prueba:', e.message); await b.close(); srv.close(); process.exit(2); }
  await b.close(); srv.close(); process.exit(fallos.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
