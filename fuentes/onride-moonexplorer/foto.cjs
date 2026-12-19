// capturas reales de MOON EXPLORER con Chromium (WebGL por software)
// node foto.cjs <salida> '<json>'   json = [{n:'nombre', pose:[x,z,rumbo,pit,fov,alto]} | {n, foto:[t,yaw,pit,fov,dt]} | {n, js:'código que devuelve algo'}]   opciones: W= H= (variables de entorno)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), http = require('http');
const REPO = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '.', L = JSON.parse(process.argv[3] || '[]'), W = +process.env.W || 1280, H = +process.env.H || 720;
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', glb: 'model/gltf-binary', ktx2: 'image/ktx2', mp3: 'audio/mpeg', m4a: 'audio/mp4', wasm: 'application/wasm' };
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); fs.copyFileSync(path.join(__dirname, '_pv.html'), path.join(REPO, 'borradores/_pvme.html'));
  const srv = http.createServer((q, r) => { const f = path.join(REPO, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); p.on('console', m => { if (/error|warn/i.test(m.type())) console.log('[' + m.type() + ']', m.text().slice(0, 400)); });
  await p.goto('http://localhost:' + srv.address().port + '/borradores/_pvme.html' + (process.env.Q || ''));
  await p.waitForFunction('window.listo', null, { timeout: 180000 }); console.log('listo', await p.evaluate('[listo, Math.round(tMonta)]'));
  for (const f of L) { let r; if (f.js) r = await p.evaluate(f.js); if (f.pose) r = await p.evaluate(a => pose(...a), f.pose); if (f.foto) r = await p.evaluate(a => foto(...a), f.foto); if (f.sim) r = await p.evaluate(a => sim(...a), f.sim);
    if (f.n) { await p.waitForTimeout(f.espera || 150); if (f.pose) await p.evaluate(a => pose(...a), f.pose); if (f.foto) await p.evaluate(a => foto(...a), f.foto); if (f.sim) await p.evaluate(a => sim(...a), f.sim); await p.screenshot({ path: path.join(OUT, f.n + '.jpg'), quality: 90, type: 'jpeg' }); }
    console.log(f.n || 'js', typeof r === 'string' ? r.slice(0, f.js ? 9000 : 300) : JSON.stringify(r)); }
  console.log('errores', JSON.stringify(await p.evaluate('errores')).slice(0, 1500));
  await b.close(); srv.close(); fs.unlinkSync(path.join(REPO, 'borradores/_pvme.html'));
})();
