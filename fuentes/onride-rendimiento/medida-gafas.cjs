// OnRide · MEDIDA DEL MODO GAFAS de cualquier viaje 3D (llamadas y triángulos por fotograma, nivel «alto» o «gafas»), con el reloj del viaje EN MARCHA.
// Como fuentes/onride-wildwaters/presupuesto.js, pero: (1) adelanta el reloj llamando a M.avanza(dt) en un bucle (no espera al reloj de pared de swiftshader),
// (2) admite los puntos del hall de HOLIDAY WORLD y (3) --desglose reparte lo medido por pieza. No mide fps ni sustituye al Quest.
// uso: node medida-gafas.cjs --viaje=madmine [--modo=gafas|alto] [--t=3,15,30,-4] [--json=ruta] [--desglose[=n]] [--detalle=regex] [--captura=ruta.png]
//   t negativo = duración − t. HOLIDAY WORLD (--viaje=holidayworld): puntos "r<t>" = t segundos desde la salida (mansión), "h" = hall (irHall([])), "h<n>" = hall con n fiestas vistas,
//   "w<k>@<s>" = mundo k (0..) y s segundos después de cruzar su puerta, "p<k>" = leyendo el pergamino de la fiesta k, p. ej.  --t=r3,r60,h,w0@10,w0@50,w1@20
//   NODE_PATH ha de apuntar a playwright. WW_RAIZ=ruta mide otro árbol (la base, para el «antes»).
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = process.env.WW_RAIZ || path.resolve(__dirname, '../..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.ktx2': 'application/octet-stream', '.wasm': 'application/wasm', '.woff2': 'font/woff2' };
(async () => {
  const op = {}; process.argv.slice(2).forEach(a => { const m = /^--(\w+)(?:=(.*))?$/.exec(a); if (m) op[m[1]] = m[2] === undefined ? true : m[2]; });
  const VIAJE = op.viaje || 'madmine', GAFAS = (op.modo || 'gafas') === 'gafas', TOPE_C = 150, TOPE_T = 500000;
  const TS = (op.t || '3').split(',');
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const pg = await b.newPage({ viewport: { width: 960, height: 540 } }); const errores = [];
  pg.on('pageerror', e => errores.push(e.message.slice(0, 200)));
  pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load resource|TUNNEL|GPU stall|GL Driver/.test(t)) errores.push(t.slice(0, 200)); });
  const filas = []; let fallo = false;
  try {
    await pg.addInitScript('window.ORDEBUG=true');
    await pg.goto(`http://localhost:${port}/borradores/onride.html?emb=1${GAFAS ? '&q=gafas' : ''}`); await pg.waitForTimeout(1500);
    await pg.evaluate(async (id) => { const d = document.createElement('div'); d.id = 'tv'; d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000'; document.body.appendChild(d);
      const mo = ORMUNDOS.monta; ORMUNDOS.monta = function () { const M = mo.apply(this, arguments); window.M = M; return M; };
      window.V = await ORXR.mundo(d, id, { nivel: 'alto' }); V.ctrl.pause(); const R = ORREND.R, o = R.render.bind(R); window.__N = 0;
      R.render = function (a, c) { const r = o(a, c); window.__N++; window.__I = { c: R.info.render.calls, t: R.info.render.triangles }; window.__A = [a, c]; return r; }; }, VIAJE);
    for (let i = 0; i < 100; i++) { if (+(await pg.evaluate(() => +V.ctrl.readyState || 0)) >= 4) break; await pg.waitForTimeout(1500); }
    await pg.waitForTimeout(2000); const dur = await pg.evaluate(() => V.ctrl.duration);
    if (GAFAS) await pg.evaluate(() => { ORREND.R.xr.isPresenting = true; });
    if (op.eval) { console.log(JSON.stringify(await pg.evaluate(op.eval))); }
    const avanza = (s) => pg.evaluate(s => { V.ctrl.play(); for (let i = 0, n = Math.round(s / .05); i < n; i++) M.avanza(.05, null); }, s);
    for (const t0 of TS) {
      let etiqueta = t0, t = 0;
      if (VIAJE === 'holidayworld') {
        let m;
        if ((m = /^r([\d.]+)$/.exec(t0))) { t = +m[1]; await pg.evaluate(() => { V.ctrl.currentTime = 0; }); await avanza(Math.max(0, t - .1)); }
        else if ((m = /^h(\d*)$/.exec(t0))) { const n = +(m[1] || 0); await pg.evaluate(n => { M.irHall([0, 1, 2, 3, 4, 5].slice(0, n)); V.ctrl.play(); }, n); await avanza(4); }
        else if ((m = /^w(\d+)@([\d.]+)$/.exec(t0))) { await pg.evaluate(k => { M.irHall([]); V.ctrl.play(); M.elige(+k); for (let g = 0; g < 3000 && M.FASE.m !== 'ruta'; g++) M.avanza(.05, null); }, m[1]); await avanza(+m[2]); }   /* w<k>@<s>: el mundo k, s segundos después de cruzar su puerta */
        else if ((m = /^d@([\d.]+)$/.exec(t0))) { await pg.evaluate(() => { M.irHall([]); V.ctrl.play(); M.elige(5); for (let g = 0; g < 20000 && !(M.FASE.m === 'libre' && M.FASE.tipo === 'dragon'); g++) M.avanza(.05, null); }); await avanza(+m[1]); }   /* d@<s>: el vuelo del dragón (tras la fiesta 5), s segundos después de empezar (solo en árboles que lo tienen) */
        else if ((m = /^p(\d+)$/.exec(t0))) { await pg.evaluate(k => { M.irHall([]); V.ctrl.play(); M.elige(+k); for (let g = 0; g < 3000 && M.FASE.tipo !== 'lee'; g++) M.avanza(.05, null); }, m[1]); await avanza(2); }   /* p<k>: el pergamino de la fiesta k */
        else throw new Error('punto de holidayworld desconocido: ' + t0);
      } else {
        t = +t0 < 0 ? dur + +t0 : +t0; await pg.evaluate(t => { V.ctrl.currentTime = Math.max(0, t - 2); V.ctrl.pause(); }, t); await avanza(Math.min(2, t));
      }
      await pg.evaluate(() => V.ctrl.pause()); await pg.waitForTimeout(500);
      const m = []; for (let k = 0; k < 3; k++) { await pg.waitForTimeout(150); m.push(await pg.evaluate(() => [__I.c, __I.t])); }
      const c = Math.max(...m.map(x => x[0])), tr = Math.max(...m.map(x => x[1])), pasa = c <= TOPE_C && tr <= TOPE_T; if (!pasa) fallo = true;
      const fila = { t: etiqueta, llamadas: c, triangulos: tr, pasa }; filas.push(fila);
      console.log((pasa ? 'OK    ' : 'SUPERA') + ' ' + String(etiqueta).padStart(8) + '  ' + String(c).padStart(4) + ' llamadas  ' + String(tr).padStart(7) + ' tri');
      if (op.evalp) console.log('  EVALP ' + JSON.stringify(await pg.evaluate(op.evalp)));
      if (op.captura) await pg.screenshot({ path: op.captura.replace(/(\.\w+)$/, '-' + String(etiqueta).replace(/[^\w.@-]/g, '_') + '$1') });
      if (op.desglose) {
        const res = await pg.evaluate((rx) => { const R = ORREND.R, [S, C] = window.__A, acc = {};
          S.traverse(o => { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return; const f0 = o.onBeforeRender, f1 = o.onAfterRender; let c0 = 0, t0 = 0, ch = []; for (let p = o; p; p = p.parent) ch.push(p.name || p.type);
            const key = ch.slice(0, 4).reverse().join('>') + ' | ' + (o.isInstancedMesh ? 'I' + o.count : o.isSkinnedMesh ? 'S' : o.isPoints ? 'P' : o.isSprite ? 'Sp' : 'M') + ' | ' + (o.material && (o.material.name || o.material.type));
            o.onBeforeRender = function () { c0 = R.info.render.calls; t0 = R.info.render.triangles; };
            o.onAfterRender = function () { const dc = R.info.render.calls - c0, dt = R.info.render.triangles - t0; if (dc) { const k = acc[key] = acc[key] || { n: 0, c: 0, t: 0 }; k.n++; k.c += dc; k.t += dt; } }; });
          const det = []; if (rx) S.traverse(o => { if (!(o.isMesh || o.isPoints || o.isSprite) || !o.visible) return; let ch = [], v = true; for (let p = o; p; p = p.parent) { ch.push(p.name || p.type); if (!p.visible) v = false; } if (!v) return; const kk = ch.slice().reverse().join('>'); if (!new RegExp(rx).test(kk)) return;
            const g = o.geometry, m = Array.isArray(o.material) ? o.material[0] : o.material; det.push(kk + ' | ' + (o.isInstancedMesh ? 'I' + o.count : o.isSkinnedMesh ? 'S' : 'M') + ' | tri ' + (g ? Math.round((g.index ? g.index.count : g.attributes.position.count) / 3) : 0) + ' | mat ' + (m && (m.name || m.type)) + ' ' + (m && m.uuid.slice(0, 4)) + ' | pos ' + [o.position.x, o.position.y, o.position.z].map(x => x.toFixed(1)).join(',') + (() => { if (!g || !g.attributes.position) return ''; if (!g.boundingSphere) g.computeBoundingSphere(); const c = g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld), e = C.getWorldPosition(new c.constructor()); return ' | d ' + Math.round(c.distanceTo(e)) + ' r ' + Math.round(g.boundingSphere.radius); })()); });
          R.render(S, C); const L = Object.entries(acc).map(([k, v]) => [k, v.n, v.c, v.t]); return { tot: [R.info.render.calls, R.info.render.triangles], L, det }; }, op.detalle || '');
        const L = res.L, top = (f, n) => L.slice().sort((x, y) => y[f] - x[f]).slice(0, n).map(x => x.join(' ; ')).join('\n   ');
        if (res.det.length) console.log('  DETALLE\n   ' + res.det.slice(0, +op.max || 60).join('\n   ')); console.log('  TOP tri\n   ' + top(3, +op.desglose || 14)); console.log('  TOP calls\n   ' + top(2, +op.desglose || 14)); fila.L = L;
      }
    }
  } catch (e) { console.error('ERROR de la prueba:', e.message); await b.close(); srv.close(); process.exit(2); }
  await b.close(); srv.close();
  console.log(`viaje ${VIAJE} · modo ${GAFAS ? 'gafas' : 'alto'} · tope ${TOPE_C} llamadas / ${TOPE_T} tri · ${filas.filter(f => !f.pasa).length} de ${filas.length} puntos lo superan · errores de consola: ${errores.length}`); errores.forEach(e => console.log('  [error]', e));
  if (op.json) fs.writeFileSync(op.json, JSON.stringify({ viaje: VIAJE, modo: GAFAS ? 'gafas' : 'alto', puntos: filas.map(f => ({ t: f.t, llamadas: f.llamadas, triangulos: f.triangulos, pasa: f.pasa })), errores }, null, 1));
  process.exit(fallo && !op.aviso ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
