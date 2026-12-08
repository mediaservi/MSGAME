// uso (antes: cp fuentes/onride-wildwaters/_pv.html borradores/): node foto.js "t,yaw,pit[,fov[,dt]]" ... [--w=1280 --h=720] [--aerea=x,y,z,tx,ty,tz]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '../..'), OUT = process.env.SALIDA || '/tmp/wildwaters';
const mime = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', glb: 'model/gltf-binary', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', ktx2: 'image/ktx2', m4a: 'audio/mp4', mp3: 'audio/mpeg', woff2: 'font/woff2', css: 'text/css' };
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const args = process.argv.slice(2), op = {}; const fotos = args.filter(a => { const m = /^--(\w+)=(.*)$/.exec(a); if (m) { op[m[1]] = m[2]; return false; } return true; });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const pg = await b.newPage({ viewport: { width: +(op.w || 1280), height: +(op.h || 720) } });
  pg.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) console.log('[' + m.type() + ']', t.slice(0, 600)); }); pg.on('pageerror', e => console.log('[pageerror]', e.message));
  await pg.route('http://ww/**', r => { const u = new URL(r.request().url()); const f = path.join(RAIZ, decodeURIComponent(u.pathname)); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'no' }); r.fulfill({ status: 200, contentType: mime[f.split('.').pop()] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  await pg.goto('http://ww/borradores/_pv.html' + (op.q ? '?' + op.q : ''));
  await pg.waitForFunction('window.listo', null, { timeout: 180000 });
  console.log('listo', await pg.evaluate('[window.listo, Math.round(window.tMonta), JSON.stringify(window.errores), JSON.stringify(M.tiempos&&M.tiempos())]'));
  if (op.jsf) console.log(await pg.evaluate(fs.readFileSync(op.jsf, 'utf8')));
  if (op.js) console.log(await pg.evaluate(op.js));
  if (op.ak) { let i = 0; for (const q of op.ak.split(';')) { await pg.evaluate(`aereaK(${q})`); await pg.screenshot({ path: OUT + '/k' + (i++) + '.png' }); } }
  let n = 0;
  if (op.aerea) { const a = op.aerea.split(',').map(Number); await pg.evaluate(`aerea(${a.join(',')})`); await pg.screenshot({ path: OUT + '/' + (op.n || 'aerea') + '.png' }); }
  for (const f of fotos) { const a = f.split(',').map(Number); const inf = await pg.evaluate(`foto(${a[0]},${a[1] || 0},${a[2] || 0},${a[3] || 80},${a[4] || 0})`); const nom = OUT + '/' + (op.n || 'f') + '-' + String(a[0]).replace('.', '_') + (a[1] ? 'y' + a[1] : '') + '.png'; await pg.screenshot({ path: nom }); console.log(nom, inf); n++; }
  if (op.js2) console.log(await pg.evaluate(op.js2));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
