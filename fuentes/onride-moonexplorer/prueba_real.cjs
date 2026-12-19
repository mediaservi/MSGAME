// prueba de MOON EXPLORER dentro de la página real de OnRide (borradores/onride.html), con Chromium y WebGL por software
// node prueba_real.cjs <salida> [guion.json]   variables: W, H, DPR, Q (cadena de consulta, p. ej. ?lang=en), TACTIL=1
// guion = [{n:'nombre', t:segundo al que saltar, espera:ms, teclas:['w'], ms:tiempo con las teclas o el dedo, arrastra:[x0,y0,x1,y1] (0–1 = fracción de la pantalla), js:'código', clic:'#selector'}]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), http = require('http');
const REPO = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '.', W = +process.env.W || 1280, H = +process.env.H || 720, DPR = +process.env.DPR || 1;
const L = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : [];
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', glb: 'model/gltf-binary', mp3: 'audio/mpeg', m4a: 'audio/mp4', wasm: 'application/wasm', woff2: 'font/woff2', svg: 'image/svg+xml' };
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const falta = [];
  const srv = http.createServer((q, r) => { const f = path.join(REPO, decodeURIComponent(q.url.split('?')[0])); if (f.indexOf(REPO) !== 0) { r.writeHead(403); r.end(); return; }
    fs.readFile(f, (e, d) => { if (e) { falta.push(q.url); r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const cx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, hasTouch: !!process.env.TACTIL, isMobile: !!process.env.TACTIL }), p = await cx.newPage(), err = [];
  p.on('console', m => { if (/error/i.test(m.type()) && !/net::ERR_FAILED/.test(m.text())) err.push(m.text().slice(0, 300)); });   // lo de fuera (fuentes, YouTube) se corta a propósito p.on('pageerror', e => err.push('EXC ' + String(e).slice(0, 300)));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => { const u = r.request().url(); if (/three/.test(u) && fs.existsSync(path.join(__dirname, 'three.min.js'))) return r.fulfill({ path: path.join(__dirname, 'three.min.js'), contentType: 'text/javascript' }); return r.abort(); });
  await cx.addInitScript(d => { try { localStorage.setItem('onride_dispo', JSON.stringify(d)); } catch (e) {} }, process.env.TACTIL ? 'movil' : 'pantalla');
  await p.goto('http://127.0.0.1:' + srv.address().port + '/borradores/onride.html' + (process.env.Q || ''), { waitUntil: 'domcontentloaded' });
  await p.waitForFunction('window.ORMUNDOS && ORMUNDOS.lista.some(m => m.id === "moonexplorer")', null, { timeout: 30000 });
  await p.evaluate(() => { const a = ORMUNDOS.monta; ORMUNDOS.monta = (id, S, op) => { const M = a(id, S, op); window.__M = M; return M; }; });
  await p.screenshot({ path: path.join(OUT, 'menu.jpg'), type: 'jpeg', quality: 88 });
  const tarj = p.locator('#rejilla .card', { hasText: 'MOON EXPLORER' }); console.log('tarjeta', await tarj.count(), 'beta', await tarj.locator('.beta').count());
  await tarj.first().click(); await p.waitForTimeout(700); await p.screenshot({ path: path.join(OUT, 'carga.jpg'), type: 'jpeg', quality: 88 });
  await p.waitForFunction('window.__M && __M.ctrl.readyState >= 4', null, { timeout: 240000 }); await p.waitForFunction('!document.getElementById("mCarga")', null, { timeout: 90000 }); console.log('listo');
  for (const f of L) { let r;
    if (f.t != null) await p.evaluate(t => { __M.ctrl.currentTime = t; }, f.t);
    if (f.clic) await p.click(f.clic);
    if (f.teclas) { for (const k of f.teclas) await p.keyboard.down(k); await p.waitForTimeout(f.ms || 1500); for (const k of f.teclas) await p.keyboard.up(k); }
    if (f.arrastra) { const [x0, y0, x1, y1] = f.arrastra.map((v, i) => v <= 1 ? v * (i % 2 ? H : W) : v); await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move(x1, y1, { steps: 4 }); await p.waitForTimeout(f.ms || 1500); await p.mouse.up(); }
    if (f.espera) await p.waitForTimeout(f.espera);
    if (f.js) r = await p.evaluate(f.js);
    if (f.n) await p.screenshot({ path: path.join(OUT, f.n + '.jpg'), type: 'jpeg', quality: 88 });
    console.log(f.n || 'js', r === undefined ? '' : JSON.stringify(r).slice(0, 1500)); }
  console.log('errores', JSON.stringify(err).slice(0, 2000)); console.log('faltan', JSON.stringify(falta.filter((x, i, a) => a.indexOf(x) === i)).slice(0, 1500));
  await b.close(); srv.close();
})();
