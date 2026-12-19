const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '../../..'); fs.mkdirSync('prev', { recursive: true });
(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200); r.end(d); }); });
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  pg.on('console', m => { const t = m.text(); if (/DINO|rror|arn/i.test(t) && !/ERR_|net::/.test(t)) console.log(m.type(), t.slice(0, 600)); }); pg.on('pageerror', e => console.log('PAGEERR', e.message.slice(0, 600)));
  await pg.goto(`http://localhost:${port}/borradores/onride.html?emb=1`); await pg.waitForTimeout(1500);
  await pg.evaluate(async () => { const d = document.createElement('div'); d.id = 'tv'; d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000'; document.body.appendChild(d);
    const mo = ORMUNDOS.monta; ORMUNDOS.monta = function () { const M = mo.apply(this, arguments); window.M = M; return M; }; window.V = await ORXR.mundo(d, 'dinosky', { nivel: 'alto' }); });
  for (let i = 0; i < 40; i++) { const r = await pg.evaluate(() => +V.ctrl.readyState); if (r >= 4) break; await pg.waitForTimeout(1500); }
  console.log('ready', await pg.evaluate(() => [V.ctrl.readyState, V.ctrl.duration, Object.keys(M)].join(' ')));
  await pg.waitForTimeout(2500);
  const foto = async n => { await pg.waitForTimeout(700); await pg.screenshot({ path: 'prev/real_' + n + '.jpg', type: 'jpeg', quality: 85 }); };
  const arr = async dx => { await pg.mouse.move(480, 270); await pg.mouse.down(); await pg.mouse.move(480 + dx / 2, 275, { steps: 4 }); await pg.mouse.move(480 + dx, 280, { steps: 4 }); await pg.mouse.up(); };
  await foto('a'); await arr(330); await foto('b'); await arr(-660); await foto('c'); await arr(330);
  await pg.evaluate(() => { V.ctrl.currentTime = 20; V.ctrl.play(); }); await pg.waitForTimeout(1500); await arr(330); await foto('d'); await arr(-330);
  console.log('t', await pg.evaluate(() => V.ctrl.currentTime));
  await b.close(); srv.close();
})();
