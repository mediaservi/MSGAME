/* node foto.cjs <raíz del repo> <salida> '<json lista de órdenes>' [ancho] [alto] [query]
   orden: {n:'nombre', f:[t,yaw,pitch,fov,dt]} o {n, v:[t,px,py,pz,tx,ty,tz,fov]} */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [root,out,ord,W0,H0,qs]=process.argv.slice(2);const L=JSON.parse(ord);
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.m4a':'audio/mp4','.ktx2':'application/octet-stream'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});r.end(d);});}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
 const pg=await b.newPage({viewport:{width:+W0||1280,height:+H0||640}});pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('CON',m.text().slice(0,200))});
 await pg.goto(`http://localhost:${srv.address().port}/borradores/_pvmc.html?${qs||''}`);await pg.waitForFunction(()=>window.M,null,{timeout:60000});await pg.waitForTimeout(4000);
 console.log('hitos',await pg.evaluate(()=>{const R=M.R;return ['sLift','sTop','sBorde','sPortal'].map(k=>k+' '+R.tDe(R[k]).toFixed(1)).join(' · ');}));console.log('monta ms',await pg.evaluate(()=>window.tMonta|0),'dur',await pg.evaluate(()=>M.dur.toFixed(1)),'errores',await pg.evaluate(()=>errores.join('|')));
 for(const o of L){const info=await pg.evaluate(o=>o.f?foto(...o.f):vista(...o.v),o);await pg.screenshot({path:path.join(out,o.n+'.png')});console.log(o.n,JSON.stringify(info));if(o.c)console.log(await pg.evaluate(()=>cuenta()));}
 await b.close();srv.close();});
