import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright'); import http from 'http'; import fs from 'fs';
const AQUI = new URL('./', import.meta.url).pathname, RAIZ = new URL('../../../', import.meta.url).pathname; fs.mkdirSync('prev', { recursive: true });
const nombre = process.argv[2], tomas = JSON.parse(process.argv[3]), W = +(process.argv[4] || 1280), H = +(process.argv[5] || 720), extra = process.argv[6] || '';
const tipos = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); let f = u.startsWith('/repo/') ? RAIZ + u.slice(6) : AQUI + u.replace(/^\/t\//, '');
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': tipos[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); } }); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: W, height: H } }); const vistos = new Set();
p.on('console', m => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !/ReadPixels|404|GPU stall/.test(t) && !vistos.has(t)) { vistos.add(t); console.log(m.type().toUpperCase(), t.slice(0, 900)); } }); p.on('pageerror', e => console.log('PAGEERR', e.message.slice(0, 800)));
await p.goto(`http://localhost:${srv.address().port}/t/vuelo.html${extra}`); await p.waitForFunction('window.listo', null, { timeout: 240000 }); await p.waitForTimeout(300);
console.log('carga ms', await p.evaluate('Math.round(window.tCarga)'));
for (let i = 0; i < tomas.length; i++) { const r = await p.evaluate(tomas[i]); await p.waitForTimeout(60); const f = `prev/${nombre}_${i}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 88 }); console.log(f, JSON.stringify(r)); }
await b.close(); srv.close();
