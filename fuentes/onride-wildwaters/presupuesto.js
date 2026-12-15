// OnRide · WILD WATERS — prueba automática de PRESUPUESTO DE DIBUJO (llamadas y triángulos por fotograma), a nivel «alto».
// Mide con renderer.info.render (no depende de la GPU, sí de la geometría que el viaje decide pintar en ese instante) con el reloj del viaje EN MARCHA
// (los efectos por eventos solo nacen así) y lo compara con el tope de Quest 3: 150 llamadas y 500 000 triángulos. NO mide fps (swiftshader no los da).
// uso: node presupuesto.js [--viaje=wildwaters] [--t=3,30,100,122,126,225] [--llamadas=150] [--tri=500000] [--json=ruta] [--aviso]
//        --t admite negativos: -4 = «duración − 4 s» (llegada a la estación), p. ej. --viaje=volcan --t=3,-4
//        --xr: mide con el MODO GAFAS (?q=gafas: onride-gafas.js decide el dibujo de las gafas al montar) y con isPresenting simulado (escritorio: mismos recuentos de geometría, sin estéreo)
//        --aviso: lista y sale con 0 aunque pase del tope (para usarla sin bloquear); sin él sale con 1 si algún punto lo supera. Código 2 = error de la prueba.
// necesita playwright (NODE_PATH) y sirve el repo desde la carpeta superior de fuentes/. Los puntos por defecto son los peores medidos (estaciones, entrada al agua, rápidos, cascada).
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = process.env.WW_RAIZ || path.resolve(__dirname, '../..');   /* WW_RAIZ: medir otro árbol del repo (p. ej. la base, para comparar antes/después) */
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.ktx2': 'application/octet-stream', '.css': 'text/css', '.wasm': 'application/wasm', '.woff2': 'font/woff2' };
(async () => {
  const op = {}; process.argv.slice(2).forEach(a => { const m = /^--(\w+)(?:=(.*))?$/.exec(a); if (m) op[m[1]] = m[2] === undefined ? true : m[2]; });
  const VIAJE = op.viaje || 'wildwaters', TOPE_LLAMADAS = +(op.llamadas || 150), TOPE_TRI = +(op.tri || 500000);
  const TS = (op.t || '3,30,100,122,126,225').split(',').map(Number);
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const pg = await b.newPage({ viewport: { width: 960, height: 540 } }); const errores = [];
  pg.on('pageerror', e => errores.push(e.message.slice(0, 200)));
  pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load resource|TUNNEL|GPU stall|GL Driver/.test(t)) errores.push(t.slice(0, 200)); });
  const filas = []; let fallo = false;
  try {
    await pg.addInitScript('window.ORDEBUG=true');
    await pg.goto(`http://localhost:${port}/borradores/onride.html?emb=1${op.xr || op.q ? '&q=' + (op.q === true || !op.q ? 'gafas' : op.q) : ''}`);   /* --xr (o --q): MODO GAFAS del motor (onride-gafas.js, ?q=gafas) */ await pg.waitForTimeout(1500);
    await pg.evaluate(async (id) => { const d = document.createElement('div'); d.id = 'tv'; d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000'; document.body.appendChild(d);
      window.V = await ORXR.mundo(d, id, { nivel: 'alto' }); V.ctrl.pause(); const R = ORREND.R, o = R.render.bind(R); window.__N = 0; R.render = function (a, c) { const r = o(a, c); window.__N++; window.__I = { c: R.info.render.calls, t: R.info.render.triangles }; return r; }; }, VIAJE);
    for (let i = 0; i < 100; i++) { if (+(await pg.evaluate(() => +V.ctrl.readyState || 0)) >= 4) break; await pg.waitForTimeout(1500); }
    await pg.waitForTimeout(2000); const dur = await pg.evaluate(() => V.ctrl.duration);
    if (op.xr) await pg.evaluate(() => { ORREND.R.xr.isPresenting = true; });   /* --xr: activa el PERFIL DE GAFAS del motor (topes de alcance y de recorte de gente); no dibuja en estéreo ni sustituye una medida en el Quest */
    for (const t0 of TS) { const t = t0 < 0 ? dur + t0 : t0;
      await pg.evaluate(t => { V.ctrl.currentTime = Math.max(0, t - 1.5); V.ctrl.pause(); }, t); await pg.waitForTimeout(1200); await pg.evaluate(() => V.ctrl.play());
      const T0 = Date.now(); while (Date.now() - T0 < 150000) { if (await pg.evaluate(() => V.ctrl.currentTime) >= t) break; await pg.waitForTimeout(20); }
      await pg.evaluate(() => V.ctrl.pause()); await pg.waitForTimeout(350);
      const m = []; for (let k = 0; k < 3; k++) { await pg.waitForTimeout(120); m.push(await pg.evaluate(() => [__I.c, __I.t])); }
      const c = Math.max(...m.map(x => x[0])), tr = Math.max(...m.map(x => x[1])), pasa = c <= TOPE_LLAMADAS && tr <= TOPE_TRI; if (!pasa) fallo = true;
      filas.push({ t: +t.toFixed(1), llamadas: c, triangulos: tr, pasa }); console.log((pasa ? 'OK    ' : 'SUPERA') + ' t=' + String(+t.toFixed(1)).padStart(6) + '  ' + String(c).padStart(4) + ' llamadas  ' + String(tr).padStart(7) + ' tri'); }
  } catch (e) { console.error('ERROR de la prueba:', e.message); await b.close(); srv.close(); process.exit(2); }
  await b.close(); srv.close();
  console.log(`viaje ${VIAJE} · tope ${TOPE_LLAMADAS} llamadas / ${TOPE_TRI} tri · ${filas.filter(f => !f.pasa).length} de ${filas.length} puntos lo superan · errores de consola: ${errores.length}`); errores.forEach(e => console.log('  [error]', e));
  if (op.json) fs.writeFileSync(op.json, JSON.stringify({ viaje: VIAJE, tope: { llamadas: TOPE_LLAMADAS, triangulos: TOPE_TRI }, puntos: filas, errores }, null, 1));
  process.exit(fallo && !op.aviso ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
