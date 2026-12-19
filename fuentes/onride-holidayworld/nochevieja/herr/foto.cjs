/* Capturas del vuelo desde el asiento. Uso:
   node foto.cjs salida.jpg "t[,giro,cabeceo,campo];t2…" [ancho alto] [rodaje]
   t = segundo del vuelo (o "hk+12": segundo 12 de esa ciudad). Sirve el repositorio, copia _pv.html a borradores/ y la borra. */
const { chromium } = require('playwright'), { spawn, execSync } = require('child_process'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', '..', '..', '..'), pv = path.join(raiz, 'borradores', '_pv.html'), PORT = 8393;
(async () => {
  const [out, lista, w, h, rod] = process.argv.slice(2), W = +(w || 1280), H = +(h || 720), RODAJE = rod === undefined ? 4 : +rod;
  fs.copyFileSync(path.join(__dirname, '..', '..', '_pv.html'), pv);
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: raiz, stdio: 'ignore' });
  try {
    await new Promise(r => setTimeout(r, 1000));
    const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const p = await b.newPage({ viewport: { width: W, height: H } });
    p.on('pageerror', e => console.log('PAGEERROR', e.message));
    await p.goto('http://127.0.0.1:' + PORT + '/borradores/_pv.html?hub=1' + (process.env.NVQ || ''));
    try { await p.waitForFunction('window.M && M.listo && M.dragonListo && M.dragonListo()', null, { timeout: 60000 }); } catch (e) { console.log('NO ARRANCA', JSON.stringify(await p.evaluate('window.errores.slice(0,6)'))); await b.close(); return; }
    await p.evaluate(() => { M.irDragon(); M.ctrl.play(); M.avanza(.05, null); });
    const L = lista.split(';'), shots = [];
    for (let i = 0; i < L.length; i++) {
      const q = L[i].split(','), r = await p.evaluate(([ts, yaw, pit, fov, rodaje]) => {
        const D = M.Z.dragon.ruta.DEFS; let t = +ts;
        if (isNaN(t)) { const m = /^([a-z]+)([+-][\d.]+)?$/.exec(ts), d = D.find(x => x.id === m[1]); t = d ? d.t0 + (+m[2] || 0) : (m[1] === 'emb' ? (+m[2] || 0) : 0); }
        const F = M.FASE; F.t = Math.max(0, t - rodaje); F._ci = -1; M.avanza(0, null);
        const n = Math.round((t - F.t) * 30); for (let k = 0; k < n; k++) M.avanza(1 / 30, null);
        cam.fov = +fov || 90; cam.updateProjectionMatrix(); cam.position.set(0, 0, 0); M.avanza(0, null);
        cam.rotation.set((+pit || 0) * Math.PI / 180, (+yaw || 0) * Math.PI / 180, 0, 'YXZ');
        if (String(yaw)[0] === '@') { /* vista exterior: @x/y/z/hacia x/y/z en coordenadas de la ciudad */
          const v = String(yaw).slice(1).split('/').map(Number), g = M.Z.dragon.g; g.updateMatrixWorld(true);
          cam.position.set(v[0], v[1], v[2]).applyMatrix4(g.matrixWorld); cam.up.set(0, 1, 0).transformDirection(g.matrixWorld); cam.lookAt(new THREE.Vector3(v[3], v[4], v[5]).applyMatrix4(g.matrixWorld)); cam.up.set(0, 1, 0); cam.fov = +pit || 60; cam.updateProjectionMatrix(); }
        R.render(S, cam); R.render(S, cam);
        return { t: +F.t.toFixed(2), tipo: F.tipo, ciu: F.ciu, pos: [F.x, F.y, F.z].map(v => Math.round(v)), calls: R.info.render.calls, tri: R.info.render.triangles, pts: R.info.render.points, dbg: M.Z.dragon.dbg && M.Z.dragon.dbg() };
      }, [q[0], q[1], q[2], q[3], RODAJE]);
      if (process.env.NVW) { await p.waitForTimeout(+process.env.NVW); await p.evaluate(() => { R.render(S, cam); R.render(S, cam); }); }
      const f = out.replace(/\.jpg$/, '-' + i + '.jpg'); await p.screenshot({ path: f, type: 'jpeg', quality: 88 }); shots.push(f); console.log(L[i], JSON.stringify(r)); if (process.env.NVJS) console.log('JS', JSON.stringify(await p.evaluate(process.env.NVJS)));
    }
    console.log('ERR', JSON.stringify(await p.evaluate('window.errores.slice(0,10)')));
    await b.close();
    if (shots.length > 1) { execSync(`python3 -c "
from PIL import Image
fs='${shots.join(',')}'.split(',')
ims=[Image.open(f) for f in fs]
c=2; r=(len(ims)+1)//2; w,h=ims[0].size; w2,h2=w*3//4,h*3//4
o=Image.new('RGB',(w2*c,h2*r))
for i,im in enumerate(ims): o.paste(im.resize((w2,h2)),((i%c)*w2,(i//c)*h2))
o.save('${out}',quality=86)"`); shots.forEach(f => fs.unlinkSync(f)); } else fs.renameSync(shots[0], out);
  } finally { srv.kill(); try { fs.unlinkSync(pv); } catch (e) {} }
})();
