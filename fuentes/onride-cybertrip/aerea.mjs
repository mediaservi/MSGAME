import { createRequire } from 'module'; const require = createRequire('/opt/node-tools/node_modules/'); const { chromium } = require('playwright');
import fs from 'fs'; import path from 'path';
const [,, out, lista] = process.argv; const raiz=process.cwd();
const mime={'.html':'text/html','.js':'application/javascript','.json':'application/json','.glb':'model/gltf-binary','.wasm':'application/wasm','.woff2':'font/woff2','.png':'image/png','.ktx2':'image/ktx2','.webp':'image/webp'};
const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport:{width:1280,height:720} });
await p.route('http://x/**', r => { const u=new URL(r.request().url()); const f=path.join(raiz, decodeURIComponent(u.pathname)); if(fs.existsSync(f)&&fs.statSync(f).isFile()) r.fulfill({body:fs.readFileSync(f),contentType:mime[path.extname(f)]||'application/octet-stream'}); else r.fulfill({status:404,body:''}); });
p.on('pageerror', e => console.log('PAGEERROR '+e.message));
await p.goto('http://x/borradores/_pv_ct.html?sinmevi=1'); await p.waitForFunction('window.listo===1', null, {timeout:60000}); await p.waitForTimeout(2500); fs.mkdirSync(out,{recursive:true}); let k=0;
for (const it of lista.split(';').filter(Boolean)) { const a=it.split(',').map(Number); await p.evaluate(a=>aerea(...a), a); await p.waitForTimeout(150); await p.screenshot({path:path.join(out,'a'+(k++)+'.png')}); }
console.log(JSON.stringify(await p.evaluate('errores')).slice(0,500)); await b.close();
