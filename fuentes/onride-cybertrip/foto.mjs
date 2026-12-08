// uso: node pv.mjs <salida-dir> <ancho>x<alto> "<t,yaw,pit,fov,dt;...>" [query]
import { createRequire } from 'module'; const require = createRequire('/opt/node-tools/node_modules/'); const { chromium } = require('playwright');
import fs from 'fs'; import path from 'path';
const [,, out, tam, lista, query=''] = process.argv; const [w,h] = tam.split('x').map(Number); const raiz=process.cwd();
const mime={'.html':'text/html','.js':'application/javascript','.json':'application/json','.glb':'model/gltf-binary','.wasm':'application/wasm','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ktx2':'image/ktx2','.m4a':'audio/mp4','.mp3':'audio/mpeg'};
const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport:{width:w,height:h}, deviceScaleFactor:1 });
await p.route('http://x/**', r => { const u=new URL(r.request().url()); const f=path.join(raiz, decodeURIComponent(u.pathname)); if(fs.existsSync(f)&&fs.statSync(f).isFile()) r.fulfill({body:fs.readFileSync(f),contentType:mime[path.extname(f)]||'application/octet-stream'}); else r.fulfill({status:404,body:''}); });
const logs=[]; p.on('console', m => { if(m.type()==='error'||m.type()==='warning') logs.push(m.type()+': '+m.text().slice(0,700)); }); p.on('pageerror', e => logs.push('PAGEERROR '+e.message+' '+(e.stack||'').slice(0,400)));
await p.goto('http://x/borradores/_pv_ct.html'+query); 
try { await p.waitForFunction('window.listo===1', null, {timeout:45000}); } catch(e){ console.log('NO LISTO'); console.log(logs.join('\n')); await b.close(); process.exit(1); }
await p.waitForTimeout(+process.env.ESPERA||2500);
console.log('tMonta', await p.evaluate('tMonta'), 'dur', await p.evaluate('M.dur'), 'rev', await p.evaluate('THREE.REVISION'));
fs.mkdirSync(out,{recursive:true});
for (const it of lista.split(';').filter(Boolean)) { const a=it.split(',').map(Number); const t0=Date.now(); const info = await p.evaluate(a=>{const r=foto(a[0],a[1],a[2],a[3],a[4]); return {calls:r.calls,tris:r.triangles,pts:r.points};}, a); await p.waitForTimeout(150);
  const f=path.join(out, 't'+String(a[0]).padStart(5,'0')+'_y'+(a[1]||0)+'_p'+(a[2]||0)+'.png'); await p.screenshot({path:f}); console.log(f, JSON.stringify(info), Date.now()-t0,'ms'); }
console.log('errores', JSON.stringify(await p.evaluate('errores')).slice(0,3000)); console.log(logs.slice(0,25).join('\n'));
await b.close();
