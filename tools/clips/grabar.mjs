// MSGAME · grabador de clips del monitor (juegos/demo/*.mp4)
// Reloj virtual: performance.now/Date.now/requestAnimationFrame se avanzan a mano (50 ms = 20 fps), así el clip sale a 20 fps
// reales aunque el contenedor renderice con software (4 fps). El jugador automático es MSDEMO (el mismo de la demo de la tele).
// Uso: node tools/clips/grabar.mjs <clave|todas> [--audit] [--out dir] [--base http://localhost:8123/]
//   --audit : solo 3 fotogramas (a 1, 3 y 6 s de juego) en PNG, para compararlos con el clip actual
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import { execFileSync } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const AQUI = dirname(fileURLToPath(import.meta.url));
export const CLIPS = JSON.parse(readFileSync(join(AQUI, 'clips.json'), 'utf8')).clips;
const arg = process.argv.slice(2), flag = n => arg.includes(n), val = (n, d) => { const i = arg.indexOf(n); return i >= 0 ? arg[i + 1] : d; };
const BASE = val('--base', 'http://localhost:8123/'), OUT = val('--out', '/tmp/clips'), AUDIT = flag('--audit');
const claves = (arg[0] && arg[0] !== 'todas' && !arg[0].startsWith('--')) ? arg[0].split(',') : Object.keys(CLIPS);
const RELOJ = () => { let now = 1000, q = [], id = 0; performance.now = () => now; Date.now = () => 1.7e12 + now; window.requestAnimationFrame = f => { q.push([++id, f]); return id; }; window.cancelAnimationFrame = i => { q = q.filter(x => x[0] !== i); }; window.__step = dt => { now += dt; const c = q; q = []; c.forEach(([, f]) => { try { f(now); } catch (e) {} }); }; };
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
for (const k of claves) {
  const c = CLIPS[k]; if (!c) { console.log('clave desconocida', k); continue; }
  const dir = join(OUT, k); mkdirSync(dir, { recursive: true });
  const ctx = await b.newContext({ viewport: { width: 800, height: 600 }, serviceWorkers: 'block', locale: 'es-ES' }), p = await ctx.newPage(); await p.addInitScript(RELOJ);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const paso = async dt => { await Promise.all(p.frames().map(f => f.evaluate(d => window.__step && window.__step(d), dt).catch(() => {}))); };
  await p.goto(BASE + (c.url || ''), { waitUntil: 'load' });
  for (let i = 0; i < 80; i++) await paso(50);   // arranque de la sala
  await p.evaluate(c => { Object.keys(c.sel || {}).forEach(id => { const e = document.getElementById(id); if (e) e.value = c.sel[id]; }); window.__orViaje = c.viaje || ''; const st = document.createElement('style'); st.textContent = '#msDemo{display:none!important}'; document.head.appendChild(st); window.MSDEMO.empieza(true, c.g); }, c);
  let fase = '';
  for (let i = 0; i < 600; i++) { await paso(50); fase = await p.evaluate(() => GAMES.state.phase); if (fase === 'play') break; }
  const emb = await p.evaluate(() => !!(GAMES.state.cur && GAMES.state.cur.emb)), esp = c.espera !== undefined ? c.espera : (emb ? 9 : 0);
  for (let i = 0; i < esp * 4; i++) await paso(250);   // espera larga (viajes OnRide: llegar a mitad de recorrido): pasos de 250 ms   // juegos incrustados: arranque de consola + carga del iframe antes del primer fotograma
  const N = 140, toma = AUDIT ? new Set(val('--cada', '') ? [...Array(N).keys()].filter(i => i % +val('--cada') === 0) : [20, 60, 120]) : null, tam = []; let prev = null;
  for (let i = 0; i < N; i++) { await paso(50); if (toma && !toma.has(i)) continue; const f = join(dir, String(i).padStart(3, '0') + '.jpg'); let buf, ok = false;
    for (let t = 0; t < 4 && !ok; t++) { if (t) await p.waitForTimeout(400); buf = await p.screenshot({ type: 'jpeg', quality: 92 }); const med = tam.length > 3 ? [...tam].sort((a, b) => a - b)[tam.length >> 1] : 0; ok = !med || buf.length > med * .6; }   // un fotograma casi vacío = el lienzo aún no se había pintado: se repite
    if (!ok && prev) buf = prev;   // sigue casi vacío: se repite el fotograma anterior
    tam.push(buf.length); prev = buf; writeFileSync(f, buf); }
  console.log(k, 'fase', fase, 'errores', errs.length, errs.slice(0, 2).join(' | '));
  if (!AUDIT) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '20', '-i', join(dir, '%03d.jpg'), '-vf', 'scale=512:384', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'slow', '-movflags', '+faststart', '-an', join(OUT, k + '.mp4')]);
  await ctx.close();
}
await b.close();
