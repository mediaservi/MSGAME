// Prueba de penetraciones brazo/instrumento de los músicos de la estación y la playa (VULKAN).
// Uso: node fuentes/onride-volcan/prueba_luau.js   (necesita playwright; sirve el repo en un puerto local)
// Mide, en 24 instantes del ciclo, la distancia de los antebrazos (mitad hasta el codo) y los brazos a la
// superficie del instrumento (vértices del modelo): el brazo del personaje tiene ≈ .07 m de radio, así que
// por debajo de .07 el brazo atraviesa el instrumento. La mano debe quedar entre .01 y .12 m (apoyada, no dentro).
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..'), MIN = .08, MANO = [.01, .12];
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.m4a': 'audio/mp4', '.ktx2': 'application/octet-stream', '.css': 'text/css' };
const srv = http.createServer((q, r) => { let p; try { p = path.join(root, decodeURIComponent(q.url.split('?')[0])); } catch (e) { r.writeHead(400); r.end(); return; } if (p.includes('\0')) { r.writeHead(400); r.end(); return; } if (!p.startsWith(root + path.sep)) { r.writeHead(403); r.end(); return; } fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, "127.0.0.1", async () => {
  const port = srv.address().port, b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const pg = await b.newPage({ viewport: { width: 640, height: 360 } }); pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto(`http://127.0.0.1:${port}/borradores/onride.html?emb=1`); await pg.waitForTimeout(1500);
  await pg.evaluate(async () => { window.ORVULKAN_DEBUG = true; const d = document.createElement('div'); d.id = 'tv'; d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000'; document.body.appendChild(d); window.V = await ORXR.mundo(d, 'volcan', { nivel: 'alto' }); V.ctrl.pause && V.ctrl.pause(); });
  for (let i = 0; i < 80; i++) { if (+(await pg.evaluate(() => +V.ctrl.readyState || 0)) >= 4) break; await pg.waitForTimeout(1500); }
  await pg.evaluate(() => { V.ctrl.currentTime = 1; }); await pg.waitForTimeout(1200);
  const res = await pg.evaluate(() => { const G = ORVULKAN_LUAU.dbgGrupos, posa = ORVULKAN_LUAU.dbgPosa, p = new THREE.Vector3(), out = [];
    G.forEach((gr, gi) => gr.chars.forEach(ch => { if (!ch.prop) return; let ant = 1e9, sup = 1e9, mn = 1e9, mx = 0;
      for (let k = 0; k < 24; k++) { posa(ch, 1 + k * .11, 0); ch.g.updateMatrixWorld(true); const M = ch.prop.matrixWorld, ps = ch.prop.geometry.attributes.position, W = []; for (let i = 0; i < ps.count; i += 2) W.push(new THREE.Vector3().fromBufferAttribute(ps, i).applyMatrix4(M));
        ['Left', 'Right'].forEach(s => { const H = ch.H, A = H[s + 'Arm'].getWorldPosition(new THREE.Vector3()), B = H[s + 'ForeArm'].getWorldPosition(new THREE.Vector3()), C = H[s + 'Hand'].getWorldPosition(new THREE.Vector3());
          const dist = (P, Q, f0, f1) => { let dm = 1e9; for (let q = 0; q <= 8; q++) { p.lerpVectors(P, Q, f0 + (f1 - f0) * q / 8); for (const w of W) { const d = p.distanceTo(w); if (d < dm) dm = d; } } return dm; };
          ant = Math.min(ant, dist(B, C, 0, .5)); sup = Math.min(sup, dist(A, B, 0, 1)); const dh = dist(C, C, 0, 0); mn = Math.min(mn, dh); mx = Math.max(mx, dh); }); }
      out.push({ id: ch.d.id, grupo: gi, antebrazo: +ant.toFixed(3), brazo: +sup.toFixed(3), manoMin: +mn.toFixed(3), manoMax: +mx.toFixed(3) }); })); return out; });
  let ok = true; res.forEach(r => { const bien = r.antebrazo >= MIN && r.brazo >= MIN && r.manoMin >= MANO[0] && r.manoMax <= MANO[1]; ok = ok && bien; console.log((bien ? 'OK  ' : 'FALLA ') + JSON.stringify(r)); });
  console.log(res.length ? (ok ? 'RESULTADO: SIN PENETRACIONES' : 'RESULTADO: HAY PENETRACIONES') : 'RESULTADO: no se encontraron personajes con instrumento'); await b.close(); srv.close(); process.exit(ok && res.length ? 0 : 1); });
