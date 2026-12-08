import { createRequire } from 'module'; const require = createRequire('/opt/node-tools/node_modules/'); const { chromium } = require('playwright');
import fs from 'fs'; import path from 'path';
const raiz=process.cwd();
const mime={'.html':'text/html','.js':'application/javascript','.json':'application/json','.glb':'model/gltf-binary','.wasm':'application/wasm','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ktx2':'image/ktx2','.m4a':'audio/mp4','.mp3':'audio/mpeg'};
const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'] });
const ruta = p => p.route('**/*', r => { const u=new URL(r.request().url()); if(u.host!=='x') return r.fulfill({status:204,body:''}); const f=path.join(raiz, decodeURIComponent(u.pathname)); if(fs.existsSync(f)&&fs.statSync(f).isFile()) r.fulfill({body:fs.readFileSync(f),contentType:mime[path.extname(f)]||'application/octet-stream'}); else r.fulfill({status:404,body:''}); });
const est = p => p.evaluate(()=>({ctx:ORSON.ctx.map(c=>c.state).join(','),med:[...document.querySelectorAll('audio,video'),...ORSON.aud].filter(m=>!m.paused).length,mundo:typeof MUNDO!=='undefined'&&MUNDO?(MUNDO.ctrl.paused?'pausa':'corre'):'-',vr:window.ORXR&&ORXR.activo?ORXR.activo.fase:'-'}));
const oculta = (p,o) => p.evaluate(o=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>o});document.dispatchEvent(new Event('visibilitychange'));},o);
const logs=[];
/* 1 · viaje en pantalla */
for (const titulo of (process.argv[2]||'CYBERTRIP,VULKAN,CAÑÓN').split(',')) { const p=await b.newPage({viewport:{width:960,height:540}}); await ruta(p); p.on('pageerror',e=>logs.push('PAGEERROR '+e.message));
  await p.goto('http://x/borradores/onride.html?lang=es'); await p.waitForTimeout(2000); await p.evaluate(()=>document.querySelectorAll('.capa.ver').forEach(c=>c.classList.remove('ver')));
  await p.locator('button.card',{hasText:titulo}).first().click(); await p.waitForFunction('typeof MUNDO!=="undefined"&&MUNDO&&MUNDO.ctrl',null,{timeout:90000}); await p.waitForTimeout(7000);
  const o={titulo,sonando:await est(p)}; await oculta(p,true); await p.waitForTimeout(1200); o.oculto=await est(p); await oculta(p,false); await p.waitForTimeout(2500); o.vuelve=await est(p);
  await p.click('#mSalir'); await p.waitForTimeout(3200); o.sale=await est(p); console.log(JSON.stringify(o)); await p.close(); }
/* 2 · gafas simuladas: menú con ONRIDE FM y un viaje */
{ const p=await b.newPage({viewport:{width:960,height:540}}); await p.addInitScript({path:''+(process.env.IWER||'/tmp/iw/node_modules')+'/iwer/build/iwer.min.js'}); await p.addInitScript(()=>{const d=new IWER.XRDevice(IWER.metaQuest3,{stereoEnabled:false});d.installRuntime();window.DEV=d;}); await ruta(p); p.on('pageerror',e=>logs.push('PAGEERROR '+e.message));
  await p.goto('http://x/borradores/onride.html?lang=es'); await p.waitForTimeout(2000); await p.evaluate(()=>{document.querySelectorAll('.capa.ver').forEach(c=>c.classList.remove('ver'));entraGafas();}); await p.waitForTimeout(9000);
  const vis = v => p.evaluate(v=>{ if(DEV.updateVisibilityState) DEV.updateVisibilityState(v); else { const s=ORXR.activo.ses; Object.defineProperty(s,'visibilityState',{configurable:true,get:()=>v}); s.dispatchEvent(new Event('visibilitychange')); } },v);
  const o={menu:await est(p)}; await vis('hidden'); await p.waitForTimeout(1200); o.sinGafas=await est(p); await vis('visible'); await p.waitForTimeout(2500); o.conGafas=await est(p);
  await p.evaluate(()=>{const H=ORXR.activo;H.elige(2);}); await p.waitForTimeout(15000); o.viaje=await est(p); o.item=await p.evaluate('ORXR.activo.item&&ORXR.activo.item.titulo');
  await vis('hidden'); await p.waitForTimeout(1500); o.viajeSin=await est(p); o.pausado=await p.evaluate('ORMUSICA.info&&ORMUSICA.info.ctx'); await vis('visible'); await p.waitForTimeout(3000); o.viajeCon=await est(p);
  await p.evaluate(()=>ORXR.activo.fin()); await p.waitForTimeout(3500); o.fuera=await est(p); console.log(JSON.stringify(o)); await p.close(); }
console.log(logs.slice(0,8).join('\n')); await b.close();
