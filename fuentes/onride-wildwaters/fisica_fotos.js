// OnRide · WILD WATERS v53.4 — fotogramas en secuencia de la física entre elementos (casco ↔ vegetación, nenúfares, estela).
// uso: node fisica_fotos.js [--sonda] [--seq="s,lateral,dy,giro,cabeceo,campo,pasos"] [--n=nombre] [--ap=desde,hasta,paso] [--sin]
//   --sonda     lista las plantas registradas más cercanas al casco (s, lado, distancia) para elegir dónde mirar.
//   --seq       secuencia cada 0,2 s hasta `pasos` fotos, con la cámara fija sobre el eje (el tiempo t sale del punto s de la ruta: t = M.R.tDe(s) - 1).
//   --sin       apaga la física (F.activo = false): el «antes» de la comparación.
// Playwright con Chromium (swiftshader). Las capturas salen en SALIDA (por defecto /tmp/wildwaters/fisica).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const RAIZ = process.env.RAIZ || path.resolve(__dirname, '../..'), OUT = process.env.SALIDA || '/tmp/wildwaters/fisica'; fs.mkdirSync(OUT, { recursive: true });
const mime = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', glb: 'model/gltf-binary', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', ktx2: 'image/ktx2', m4a: 'audio/mp4', mp3: 'audio/mpeg', woff2: 'font/woff2' };
(async () => {
  const op = {}; process.argv.slice(2).forEach(a => { const m = /^--(\w+)(?:=(.*))?$/.exec(a); if (m) op[m[1]] = m[2] === undefined ? true : m[2]; });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const pg = await b.newPage({ viewport: { width: +(op.w || 960), height: +(op.h || 540) } }); const err = [];
  pg.on('console', m => { const t = m.text(); if (m.type() === 'error' || m.type() === 'warning') if (!/GPU stall|GL Driver|swiftshader/i.test(t)) { err.push(t.slice(0, 300)); } }); pg.on('pageerror', e => err.push('pageerror ' + e.message));
  await pg.route('http://ww/**', r => { const u = new URL(r.request().url()); let f = path.join(RAIZ, decodeURIComponent(u.pathname)); if (u.pathname === '/borradores/_pv.html') f = path.join(__dirname, '_pv.html');
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'no' }); r.fulfill({ status: 200, contentType: mime[f.split('.').pop()] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  await pg.goto('http://ww/borradores/_pv.html?sinmevi=1'); await pg.waitForFunction('window.listo', null, { timeout: 240000 });
  console.log('listo', await pg.evaluate('[window.listo, Math.round(window.tMonta), JSON.stringify(window.errores)]'));
  if (op.sonda) { console.log(await pg.evaluate((D) => { const F = M.UG.uFisA ? M.fis : null; if (!F) return 'sin FIS'; const R = M.R, out = []; const reg = F.registro; let n = 0;
      for (const o of reg) { if (o.d) continue; const f = M.campo.de(o.x, o.z); if (f.d < +D) { const Fv = R.F[f.i], Pp = R.P[f.i], sg = Math.sign(((o.x - Pp.x) * -Fv.z + (o.z - Pp.z) * Fv.x)); out.push([+(R.ds * f.i).toFixed(1), +(sg * f.d).toFixed(2), +o.y.toFixed(2)]); } n++; }
      return 'registrados ' + F.registrados() + ', a < ' + D + ' m del eje: ' + out.length + '\n' + JSON.stringify(out.sort((a, b) => a[0] - b[0]).filter((q, i) => i % Math.ceil(out.length / 120) === 0)); }, op.d || 2.2)); }
  if (op.jsf) console.log(await pg.evaluate(fs.readFileSync(op.jsf, 'utf8')));
  if (op.js) console.log(await pg.evaluate(op.js));
  if (op.seq) { let [t0, yaw, pit, fov, n, dtp] = op.seq.split(',').map(Number); const nom = op.n || 'seq'; if (op.s) t0 = await pg.evaluate(s => { let a = 0, b = M.dur; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (M.R.sDe(m) < s) a = m; else b = m; } return a; }, +op.s) + (+op.dt0 || 0);
    for (let i = 0; i < n; i++) { const t = t0 + i * (dtp || .2);
      const inf = await pg.evaluate(({ t, i, t0, yaw, pit, fov, sin, dtp }) => { if (i === 0) { M.ctrl.currentTime = Math.max(0, t0 - 2); M.ctrl.play(); for (let k = 0; k < 40; k++) M.avanza(.05, null); }
        if (M.fis) M.fis.activo = !sin; else if (sin) return 'sin FIS'; if (i > 0) for (let k = 0; k < 4; k++) M.avanza((dtp || .2) / 4, null);
        cam.fov = fov || 80; cam.updateProjectionMatrix(); cam.rotation.set(pit * Math.PI / 180, yaw * Math.PI / 180, 0, 'YXZ'); cam.updateMatrixWorld(true); M.avanza(0, null); R.render(S, cam); return Math.round(M.est.t * 100) / 100 + ' s=' + M.est.s.toFixed(1); }, { t, i, t0, yaw, pit, fov, sin: !!op.sin, dtp });
      await pg.screenshot({ path: path.join(OUT, nom + '-' + String(i).padStart(2, '0') + '.png') }); console.log(nom, i, inf); } }
  console.log('errores/avisos de consola:', JSON.stringify(err.slice(0, 12)));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
