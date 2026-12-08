import { createRequire } from 'module'; const require = createRequire('/opt/node-tools/node_modules/'); const { chromium } = require('playwright');
import fs from 'fs'; import path from 'path';
const raiz=process.cwd(), out=process.argv[2]; fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'application/javascript','.json':'application/json','.glb':'model/gltf-binary','.wasm':'application/wasm','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ktx2':'image/ktx2','.m4a':'audio/mp4','.mp3':'audio/mpeg','.css':'text/css','.svg':'image/svg+xml'};
const F={tv:[1536,856,1.25],tv2:[960,540,2],pc:[1920,1080,1],tablet:[1024,768,2],movilV:[390,844,2],movilH:[844,390,2]};
const cuales=(process.argv[3]||Object.keys(F).join(',')).split(',');
const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'] });
for (const k of cuales) { const [w,h,d]=F[k]; const cx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,hasTouch:/movil|tablet/.test(k)}); const p=await cx.newPage(); const logs=[], m404=[], aud=[];
  await p.route('**/*', r => { const u=new URL(r.request().url()); if(u.host!=='x') return r.fulfill({status:204,body:''}); const f=path.join(raiz, decodeURIComponent(u.pathname)); if(fs.existsSync(f)&&fs.statSync(f).isFile()){ if(/musica\/|\/fx\//.test(u.pathname)) aud.push(path.basename(f)); r.fulfill({body:fs.readFileSync(f),contentType:mime[path.extname(f)]||'application/octet-stream'}); } else { m404.push(u.pathname); r.fulfill({status:404,body:''}); } });
  p.on('console', m => { if(m.type()==='error') logs.push(m.text().slice(0,300)); }); p.on('pageerror', e => logs.push('PAGEERROR '+e.message+' '+(e.stack||'').slice(0,300)));
  await p.goto('http://x/borradores/onride.html?lang=es'); await p.waitForTimeout(2500);
  await p.evaluate(()=>{ document.querySelectorAll('.capa.ver').forEach(c=>c.classList.remove('ver')); });
  const card=p.locator('button.card',{hasText:'HOLIDAY WORLD'}); await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await p.screenshot({path:`${out}/${k}-0menu.png`});
  const cort=await card.evaluate(c=>{const h=c.querySelector('h3'),q=c.querySelector('p');return {h:h.scrollWidth>h.clientWidth+1,p:q.scrollWidth>q.clientWidth+1||q.scrollHeight>q.clientHeight+1,sub:q.textContent};});
  await card.click(); await p.waitForFunction('typeof MUNDO!=="undefined"&&MUNDO&&MUNDO.ctrl',null,{timeout:60000}); await p.waitForTimeout(4000);
  const info={k,cort,dur:await p.evaluate('MUNDO.ctrl.duration')};
  for (const t of [3,60,140,250]) { await p.evaluate(t=>{MUNDO.ctrl.currentTime=t;},t); await p.waitForTimeout(3500); await p.screenshot({path:`${out}/${k}-t${t}.png`}); }
  await p.click('#mPausa'); const t1=await p.evaluate('MUNDO.ctrl.currentTime'); await p.waitForTimeout(1200); info.pausa=(await p.evaluate('MUNDO.ctrl.paused'))&&Math.abs(await p.evaluate('MUNDO.ctrl.currentTime')-t1)<.01; await p.click('#mPausa');
  await p.evaluate(()=>{MUNDO.ctrl.currentTime=MUNDO.ctrl.duration-1.5;}); /* sin tarjeta gráfica el final puede no llegar a tiempo: se anota y se sigue */ info.fin=await p.waitForFunction('!document.querySelector("#mOtra").hidden',null,{timeout:+(process.env.FIN||60000)}).then(()=>true,()=>false);
  if(info.fin){ await p.waitForTimeout(500); await p.screenshot({path:`${out}/${k}-fin.png`}); await p.click('#mOtra'); await p.waitForTimeout(2500); info.otra=await p.evaluate('MUNDO.ctrl.currentTime<30&&!MUNDO.ctrl.paused'); }
  await p.click('#mSalir'); await p.waitForTimeout(800); info.sale=await p.evaluate('!document.getElementById("capaMundo")');
  info.audio=[...new Set(aud)].join(' '); info.m404=[...new Set(m404)]; info.logs=logs.slice(0,8); console.log(JSON.stringify(info)); await cx.close(); }
await b.close();
