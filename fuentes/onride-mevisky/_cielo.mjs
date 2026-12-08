import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const repo = '/home/user/msgame', W = 960, H = 540, pref = process.argv[2] || 'k';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: W, height: H } });
p.on('pageerror', e => console.log('[pageerror]', e.message.slice(0, 600))); p.on('console', m => { if (m.type() === 'error') console.log('[error]', m.text().slice(0, 300)); });
await p.route('http://x/**', r => { let u = decodeURIComponent(new URL(r.request().url()).pathname); let f = u === '/borradores/pv.html' ? '/home/user/pruebas/pv.html' : path.join(repo, u); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ body: fs.readFileSync(f) }); });
await p.goto('http://x/borradores/pv.html'); await p.waitForFunction('window.M && M.cielo && M.cielo()', null, { timeout: 120000 }); await p.waitForTimeout(3000);
await p.evaluate(() => { window.junto = (t, obj, dx, dy, dz, fov, ty) => { foto(t, 0, 0, fov || 45, .3); const o = obj(); o.updateWorldMatrix(true, false); const a = o.localToWorld(new THREE.Vector3(dx, dy, dz)), c = o.localToWorld(new THREE.Vector3(0, ty || 0, 0)); cam.position.copy(a); cam.lookAt(c); cam.updateMatrixWorld(); R.render(S, cam); cam.position.set(0, 0, 0); return 1; }; });
const tA = await p.evaluate(() => M.R.tK(9.9)), tC = await p.evaluate(() => [11.2, 11.6, 12.0, 12.35, 12.6, 12.85].map(k => M.R.tK(k))); console.log('tA', tA, 'tC', tC.join(' '));
const TAB = await p.evaluate(() => { const o = []; for (let i = 0; i <= 2400; i++) o.push(M.R.tK(i / 100)); return o; }); globalThis.tk = k => TAB[Math.round(k * 100)];
await p.evaluate(() => { window.tk = k => M.R.tK(k); });
const tomas = (0, eval)(fs.readFileSync(process.argv[3], 'utf8').replace(/TA/g, tA).replace(/TC(\d)/g, (m, i) => tC[+i]));
for (let i = 0; i < tomas.length; i++) { const t = tomas[i]; await p.evaluate(a => typeof a === 'string' ? eval(a) : foto(a[0], a[1], a[2], a[3], a[4]), t); await p.waitForTimeout(120); await p.evaluate(a => typeof a === "string" ? (a.startsWith("(foto") ? 0 : eval(a)) : foto(a[0], a[1], a[2], a[3], 0), t); await p.screenshot({ path: `${pref}${i}.jpg`, quality: 82, type: 'jpeg' }); }
console.log('errores', await p.evaluate('errores')); await b.close();
