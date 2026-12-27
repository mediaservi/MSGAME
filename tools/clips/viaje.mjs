// MSGAME · grabador de clips de los viajes OnRide (a mitad de recorrido, sin esperar a la estación).
// Abre borradores/onride.html?emb=1, monta el viaje con ORXR.mundo (como la auditoría de OnRide) y mueve el reloj del recorrido
// (V.ctrl.currentTime) a mano: 50 ms por fotograma = 20 fps reales aunque se renderice por software.
// Uso: node tools/clips/viaje.mjs <viaje> --scan 20,60,100        → una captura por segundo de recorrido dado (para elegir t0)
//      node tools/clips/viaje.mjs <viaje> --t0 64 --out /tmp/clips   → 7 s desde t0 → <out>/onride_<viaje>.mp4
import { createRequire } from 'module';
import { mkdirSync, writeFileSync } from 'fs';
import { execFileSync } from 'child_process';
import { join } from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = process.argv.slice(2), viaje = arg[0], val = (n, d) => { const i = arg.indexOf(n); return i >= 0 ? arg[i + 1] : d; };
const BASE = val('--base', 'http://localhost:8123/'), OUT = val('--out', '/tmp/clips'), scan = val('--scan', ''), t0 = +val('--t0', 0);
const RELOJ = () => { let now = 1000, q = [], id = 0; performance.now = () => now; Date.now = () => 1.7e12 + now; window.requestAnimationFrame = f => { q.push([++id, f]); return id; }; window.cancelAnimationFrame = i => { q = q.filter(x => x[0] !== i); }; window.__step = dt => { now += dt; const c = q; q = []; c.forEach(([, f]) => { try { f(now); } catch (e) {} }); }; };
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: 800, height: 600 }, serviceWorkers: 'block', locale: 'es-ES' }), p = await ctx.newPage(); await p.addInitScript(RELOJ);
const paso = dt => p.evaluate(d => window.__step(d), dt);
await p.goto(BASE + 'borradores/onride.html?emb=1&viaje=' + viaje);   // el propio menú de OnRide abre el viaje: con su barra de título, la pegatina BETA y los botones, como lo ve el jugador
for (let i = 0; i < 240; i++) { await paso(50); if (await p.evaluate(() => typeof MUNDO !== 'undefined' && MUNDO && +MUNDO.ctrl.readyState >= 4)) break; await p.waitForTimeout(500); }
await p.evaluate(() => { window.V = MUNDO; V.ctrl.pause(); const c = document.getElementById('mCarga'); if (c) c.remove(); const a = document.getElementById('mAyuda'); if (a) a.remove(); const m = document.getElementById('mMus'); if (m) m.remove(); });
const dir = join(OUT, 'onride_' + viaje); mkdirSync(dir, { recursive: true });
const toma = async f => { let buf, ok = false; for (let t = 0; t < 3 && !ok; t++) { await p.waitForTimeout(t ? 400 : 0); buf = await p.screenshot({ type: 'jpeg', quality: 92 }); ok = buf.length > 20000; } writeFileSync(f, buf); };
if (scan) { for (const t of scan.split(',').map(Number)) { await p.evaluate(t => { V.ctrl.currentTime = t; }, t); for (let i = 0; i < 6; i++) await paso(50); await toma(join(dir, 'scan-' + String(t).padStart(4, '0') + '.jpg')); console.log('scan', t); } }
else { for (let i = 0; i < 140; i++) { await p.evaluate(t => { V.ctrl.currentTime = t; }, t0 + i * .05); await paso(50); await toma(join(dir, String(i).padStart(3, '0') + '.jpg')); }
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '20', '-i', join(dir, '%03d.jpg'), '-vf', 'scale=512:384', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'slow', '-movflags', '+faststart', '-an', join(OUT, 'onride_' + viaje + '.mp4')]); console.log('grabado', viaje, 't0', t0); }
await b.close();
