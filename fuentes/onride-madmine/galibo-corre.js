const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 const p=await b.newPage({viewport:{width:640,height:360}});
 p.on('pageerror',e=>console.log('PE',e.message.slice(0,200)));
 await p.goto('http://localhost:8123/borradores/onride.html?lang=es&prueba=1',{waitUntil:'load'});
 await p.waitForTimeout(3000);
 await p.evaluate(()=>{document.querySelectorAll('[id^=capa]').forEach(e=>{if(e.id!=='capaMundo')e.style.display='none'});[...document.querySelectorAll('button.card')].find(x=>/MADMINE/i.test(x.textContent)).click()});
 await p.waitForFunction(()=>!document.getElementById('mCarga'),null,{timeout:150000});
 await p.waitForTimeout(1500);
 const src=fs.readFileSync(__dirname+'/galibo.js','utf8');
 await p.evaluate(()=>{MUNDO.ctrl.pause();MUNDO.ctrl.currentTime=1});await p.waitForTimeout(1500);
 const r=await p.evaluate(s=>{window.M=ORMUNDOS.madmine.mundo;window.ir=t=>{};return eval(s)},src);
 console.log(String(r).slice(0,1500));
 await b.close();})();
