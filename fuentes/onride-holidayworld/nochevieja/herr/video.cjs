/* Vídeo-resumen del vuelo desde el asiento. Uso: node video.cjs carpeta "emb+6;hk+10;…" segundos fps [ancho alto]
   Deja fotogramas numerados f00000.jpg… en la carpeta (luego se montan con ffmpeg). */
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..', '..', '..'), pv = path.join(raiz, 'borradores', '_pv.html'), PORT = 8394;
(async () => {
  const [dir, lista, seg, fps, w, h] = process.argv.slice(2), W = +(w || 960), H = +(h || 540), SEG = +seg, FPS = +fps;
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(__dirname, '..', '..', '_pv.html'), pv);
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: raiz, stdio: 'ignore' });
  try {
    await new Promise(r => setTimeout(r, 1000));
    const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const p = await b.newPage({ viewport: { width: W, height: H } });
    p.on('pageerror', e => console.log('PAGEERROR', e.message));
    await p.goto('http://127.0.0.1:' + PORT + '/borradores/_pv.html?hub=1');
    await p.waitForFunction('window.M && M.listo && M.dragonListo && M.dragonListo()', null, { timeout: 60000 });
    await p.evaluate(() => { M.irDragon(); M.ctrl.play(); M.avanza(.05, null); });
    const L = lista.split(';'); let n = +(process.env.N0 || 0);
    for (let i = 0; i < L.length; i++) {
      await p.evaluate(ts => {
        const D = M.Z.dragon.ruta.DEFS; const m = /^([a-z]+)([+-][\d.]+)?$/.exec(ts), d = D.find(x => x.id === m[1]); const t = d ? d.t0 + (+m[2] || 0) : (+m[2] || 0);
        const F = M.FASE; F.t = Math.max(0, t - 3); F._ci = -1; M.avanza(0, null); for (let k = 0; k < 90; k++) M.avanza(1 / 30, null);
      }, L[i]);
      for (let k = 0; k < SEG * FPS; k++) {
        await p.evaluate(dt => { M.avanza(dt / 2, null); M.avanza(dt / 2, null); cam.fov = 84; cam.updateProjectionMatrix(); cam.position.set(0, 0, 0); M.avanza(0, null); cam.rotation.set(-.07, 0, 0, 'YXZ'); R.render(S, cam); }, 1 / FPS);
        await p.screenshot({ path: path.join(dir, 'f' + String(n++).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 90 });
      }
      console.log(L[i], n);
    }
    console.log('ERR', JSON.stringify(await p.evaluate('window.errores.slice(0,10)')));
    await b.close();
  } finally { srv.kill(); try { fs.unlinkSync(pv); } catch (e) {} }
})();
