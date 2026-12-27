// OnRide · FOTOGRAMAS DE VÍDEO REAL desde el asiento del viajero (secuencias con el reloj del viaje en marcha), en pantalla («alto») o en modo gafas (?q=gafas).
// Cada secuencia: el viaje se coloca en su instante, el reloj corre y se guarda un fotograma cada 1/fps s de reloj del viaje (M.avanza con pasos de 50 ms, como medida-gafas.cjs).
// Además, por fotograma: llamadas y triángulos (renderer.info) y, con --pies, la holgura entre los pies de cada persona de la estación y el suelo que tienen debajo (raycast).
// uso: node fotogramas.cjs --viaje=volcan [--modo=gafas|alto] --sec=salida:3,medio:100,llegada:-6 [--dur=6] [--fps=4] [--out=dir] [--w=960 --h=540] [--pies]
//   t negativo = duración − t. HOLIDAY WORLD: r<t> (desde la salida), w<k>@<s> (mundo k), d@<s> (dragón), L<s> (llegada: irLlega con todo visto, s segundos después).
//   NODE_PATH ha de apuntar a playwright. No mide fps ni sustituye al Quest. Escribe <out>/<etiqueta>-<nn>.jpg y <out>/medidas.json.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = process.env.WW_RAIZ || path.resolve(__dirname, '../..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.ktx2': 'application/octet-stream', '.wasm': 'application/wasm', '.woff2': 'font/woff2' };
(async () => {
  const op = {}; process.argv.slice(2).forEach(a => { const m = /^--(\w+)(?:=(.*))?$/.exec(a); if (m) op[m[1]] = m[2] === undefined ? true : m[2]; });
  const VIAJE = op.viaje || 'madmine', GAFAS = (op.modo || 'gafas') === 'gafas', DUR = +(op.dur || 6), FPS = +(op.fps || 4), OUT = op.out || '/tmp/fotogramas';
  const SEC = (op.sec || 'salida:3').split(',').map(x => { const i = x.indexOf(':'); return { nom: x.slice(0, i), t: x.slice(i + 1) }; });
  fs.mkdirSync(OUT, { recursive: true });
  const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const pg = await b.newPage({ viewport: { width: +(op.w || 960), height: +(op.h || 540) } }); const errores = [];
  pg.on('pageerror', e => errores.push(e.message.slice(0, 200)));
  pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load resource|TUNNEL|GPU stall|GL Driver/.test(t)) errores.push(t.slice(0, 200)); });
  const res = { viaje: VIAJE, modo: GAFAS ? 'gafas' : 'alto', fps: FPS, dur: DUR, secuencias: [], errores };
  try {
    await pg.addInitScript('window.ORDEBUG=true');
    await pg.goto(`http://localhost:${port}/borradores/onride.html?emb=1${GAFAS ? '&q=gafas' : ''}`); await pg.waitForTimeout(1500);
    await pg.evaluate(async (id) => { const d = document.createElement('div'); d.id = 'tv'; d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000'; document.body.appendChild(d);
      const mo = ORMUNDOS.monta; ORMUNDOS.monta = function () { const M = mo.apply(this, arguments); window.M = M; return M; };
      window.V = await ORXR.mundo(d, id, { nivel: 'alto' }); V.ctrl.pause(); const R = ORREND.R, o = R.render.bind(R);
      R.render = function (a, c) { const r = o(a, c); window.__I = { c: R.info.render.calls, t: R.info.render.triangles }; window.__A = [a, c]; return r; };
      /* holgura de los pies: punto más bajo de la malla con piel (vértices ya posados) frente al primer suelo que hay debajo (todo lo visible menos las personas) */
      window.__pies = () => { const T = THREE, G = window.ESTGENTE || [], out = []; if (!G.length || !window.__A) return out; const S = __A[0], per = new Set(); G.forEach(p => p.raiz.traverse(o => per.add(o)));
        const objs = []; S.traverse(o => { if ((o.isMesh) && !o.isSkinnedMesh && !per.has(o)) { let v = true; for (let q = o; q; q = q.parent) if (!q.visible) { v = false; break; } if (v && !(o.material && o.material.transparent && o.material.opacity < .5)) objs.push(o); } });
        const rc = new T.Raycaster(); G.forEach(p => { if (!p.mdl.visible) { out.push({ n: p.nombre, vis: 0 }); return; } let m = null; p.mdl.traverse(o => { if (o.isSkinnedMesh && !o.userData.dec && !m) m = o; }); if (!m) return;
          m.updateMatrixWorld(true); m.skeleton.update(); const pa = m.geometry.attributes.position, v = new T.Vector3(); let lo = null; const pts = [];
          for (let i = 0; i < pa.count; i += 2) { v.fromBufferAttribute(pa, i); m.boneTransform(i, v); v.applyMatrix4(m.matrixWorld); pts.push(v.clone()); if (!lo || v.y < lo.y) lo = v.clone(); }
          /* la planta de los pies: los vértices a menos de 4 cm del más bajo; se mira el suelo bajo cada uno y se queda la menor holgura (un pie apoyado basta) */
          const up = new T.Vector3(0, 1, 0).applyQuaternion(G[0].raiz.parent.getWorldQuaternion(new T.Quaternion())).normalize(); const base = pts.filter(q => q.clone().sub(lo).dot(up) < .04);
          let gap = 9; base.slice(0, 40).forEach(q => { rc.set(q.clone().addScaledVector(up, .6), up.clone().negate()); rc.far = 3; const h = rc.intersectObjects(objs, false)[0]; if (h) gap = Math.min(gap, h.distance - .6); });
          out.push({ n: p.nombre, enc: !!p.esEnc, gap: +gap.toFixed(3), y: +lo.y.toFixed(2), tri: Math.round((m.geometry.index ? m.geometry.drawRange.count === Infinity ? m.geometry.index.count : m.geometry.drawRange.count : pa.count) / 3) }); });
        return out; };
    }, VIAJE);
    for (let i = 0; i < 100; i++) { if (+(await pg.evaluate(() => +V.ctrl.readyState || 0)) >= 4) break; await pg.waitForTimeout(1500); }
    await pg.waitForTimeout(2500); const dur = await pg.evaluate(() => V.ctrl.duration);
    if (GAFAS) await pg.evaluate(() => { ORREND.R.xr.isPresenting = true; });
    const avanza = (s) => pg.evaluate(s => { V.ctrl.play(); for (let i = 0, n = Math.round(s / .05); i < n; i++) M.avanza(.05, null); }, s);
    for (const sq of SEC) { const t0 = sq.t; let m;
      if (VIAJE === 'holidayworld') {
        if ((m = /^r([\d.]+)$/.exec(t0))) { await pg.evaluate(() => { V.ctrl.currentTime = 0; }); await avanza(Math.max(0, +m[1])); }
        else if ((m = /^w(\d+)@([\d.]+)$/.exec(t0))) { await pg.evaluate(k => { M.irHall([]); V.ctrl.play(); M.elige(+k); for (let g = 0; g < 3000 && M.FASE.m !== 'ruta'; g++) M.avanza(.05, null); }, m[1]); await avanza(+m[2]); }
        else if ((m = /^d@([\d.]+)$/.exec(t0))) { await pg.evaluate(() => { M.irHall([]); V.ctrl.play(); M.elige(5); for (let g = 0; g < 20000 && !(M.FASE.m === 'libre' && M.FASE.tipo === 'dragon'); g++) M.avanza(.05, null); }); await avanza(+m[1]); }
        else if ((m = /^L([\d.]+)$/.exec(t0))) { await pg.evaluate(() => { M.irLlega([0, 1, 2, 3, 4, 5]); V.ctrl.play(); }); await avanza(+m[1]); }
        else throw new Error('punto de holidayworld desconocido: ' + t0);
      } else { const t = +t0 < 0 ? dur + +t0 : +t0; await pg.evaluate(t => { V.ctrl.currentTime = Math.max(0, t - 2); V.ctrl.pause(); }, t); await avanza(Math.min(2, t)); }
      await pg.waitForTimeout(400); const fr = [];
      for (let k = 0, n = Math.round(DUR * FPS); k < n; k++) {
        if (k) await avanza(1 / FPS); await pg.evaluate(() => V.ctrl.pause()); await pg.waitForTimeout(260);
        const nom = sq.nom + '-' + String(k).padStart(2, '0') + '.jpg'; await pg.screenshot({ path: path.join(OUT, nom), type: 'jpeg', quality: 86 });
        const inf = await pg.evaluate(() => ({ t: +V.ctrl.currentTime.toFixed(2), c: __I.c, tri: __I.t }));
        const f = { f: nom, ...inf }; if (op.pies && (k === 0 || k === n - 1 || k % 8 === 0)) f.pies = await pg.evaluate(() => __pies()); fr.push(f); }
      const mx = (k) => Math.max(...fr.map(f => f[k])); res.secuencias.push({ nom: sq.nom, punto: t0, fotogramas: fr, pico: { llamadas: mx('c'), triangulos: mx('tri') } });
      console.log(sq.nom.padEnd(8), String(t0).padStart(7), ' fotogramas ' + fr.length + '  pico ' + mx('c') + ' llamadas ' + mx('tri') + ' tri');
      if (op.pies) fr.filter(f => f.pies).forEach(f => console.log('   pies t=' + f.t + ' ' + f.pies.map(p => p.vis === 0 ? p.n + ':oculto' : (p.enc ? 'ENC ' : '') + p.n + ':' + (p.gap * 100).toFixed(1) + 'cm/' + p.tri + 't').join('  ')));
    }
  } catch (e) { console.error('ERROR de la prueba:', e.message); await b.close(); srv.close(); process.exit(2); }
  await b.close(); srv.close(); fs.writeFileSync(path.join(OUT, 'medidas.json'), JSON.stringify(res, null, 1));
  console.log(`viaje ${VIAJE} · modo ${GAFAS ? 'gafas' : 'alto'} · ${res.secuencias.length} secuencias · errores de consola: ${errores.length}`); errores.forEach(e => console.log('  [error]', e));
})().catch(e => { console.error(e); process.exit(2); });
