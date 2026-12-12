/* Fotogramas de un viaje completo de MICROCOASTER desde el asiento (cámara con miradas guionizadas), para el vídeo de prueba.
   node video.cjs <raíz del repo> <carpeta de salida> [fps] [ancho] [alto] → f00001.jpg… ; luego ffmpeg con el audio de son.cjs */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [root,out,fpsA,wA,hA]=process.argv.slice(2),fps=+fpsA||24,w=+wA||960,h=+hA||540;fs.mkdirSync(out,{recursive:true});
/* miradas: [segundo, giro°, cabeceo°] (giro + = izquierda) */
const MIR=[[0,0,-3],[0.6,0,-4],[2.5,-12,-5],[5.2,0,-3],[7.2,-10,-3],[9.7,5,-3],[12.7,0,-3],[14.8,0,-10],[16.2,0,-36],[19.4,0,-40],[21,0,-28],[21.6,0,-20],[23,0,-16],[25,0,-8],[26.5,0,-4],[33,-10,-4],[34.5,0,-4],[39,0,-3],[40.6,0,-6],[42,0,-20],[42.6,0,-14],[43,-30,-20],[43.6,-30,-20],[44.2,0,-8],[47,0,-8]];
const mira=t=>{let i=0;while(i<MIR.length-2&&MIR[i+1][0]<=t)i++;const a=MIR[i],b=MIR[i+1],u=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))),k=u*u*(3-2*u);return [a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];};
const tipos={'.html':'text/html','.js':'application/javascript','.json':'application/json','.glb':'model/gltf-binary','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)){r.writeHead(403);r.end();return;}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0,async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:w,height:h}});
  pg.on('pageerror',e=>console.log('ERR',e.message));
  await pg.goto('http://localhost:'+srv.address().port+'/borradores/_pvmc.html?mudo=1');await pg.waitForFunction(()=>window.M,null,{timeout:60000});await pg.waitForTimeout(5000);
  const dur=await pg.evaluate(()=>{M.ctrl.currentTime=0;return M.dur;}),n=Math.ceil((dur+.1)*fps);let t0=Date.now();
  for(let i=0;i<n;i++){const [y,p]=mira(i/fps);const u=await pg.evaluate(a=>paso(a[0],a[1],a[2],75),[i?1/fps:0,y,p]);fs.writeFileSync(path.join(out,'f'+String(i+1).padStart(5,'0')+'.jpg'),Buffer.from(u.split(',')[1],'base64'));if(i%100===0)console.log(i,'/',n,((Date.now()-t0)/1000|0)+'s');}
  console.log('errores',await pg.evaluate(()=>errores.join('|')));await b.close();srv.close();console.log('ok');});
