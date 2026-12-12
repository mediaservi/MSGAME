/* Graba el sonido de un viaje completo de MICROCOASTER en tiempo real (música + efectos) para montar el vídeo de prueba.
   node son.cjs <raíz del repo> <salida.wav> [segundos] — necesita borradores/_pvmc-son.html (copia de fuentes/onride-microcoaster/_pv-son.html) */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const [root,out,segA]=process.argv.slice(2),seg=+segA||63;
const tipos={'.html':'text/html','.js':'application/javascript','.json':'application/json','.glb':'model/gltf-binary','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.m4a':'audio/mp4'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)){r.writeHead(403);r.end();return;}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0,async()=>{
  const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage();
  pg.on('console',m=>{const t=m.text();if(!/GL Driver/.test(t))console.log('CON',t)});pg.on('pageerror',e=>console.log('ERR',e.message));
  await pg.goto('http://localhost:'+srv.address().port+'/borradores/_pvmc-son.html');await pg.waitForFunction(()=>window.M,null,{timeout:60000});await pg.waitForTimeout(5000);
  await pg.evaluate(s=>graba(s),seg);console.log('contextos',await pg.evaluate(()=>GRAB.length),'errores',await pg.evaluate(()=>errores.join('|')));
  const L=await pg.evaluate(()=>bajar());await b.close();srv.close();
  const tmp=L.map((x,i)=>{const f=out+'.'+i+'.webm';fs.writeFileSync(f,Buffer.from(x,'base64'));return f;});
  const args=['-y'];tmp.forEach(f=>args.push('-i',f));args.push('-filter_complex',tmp.map((_,i)=>'['+i+':a]').join('')+'amix=inputs='+tmp.length+':normalize=0[a]','-map','[a]','-ar','48000',out);execFileSync('ffmpeg',args,{stdio:'ignore'});
  if(!process.env.KEEP)tmp.forEach(f=>fs.unlinkSync(f));console.log('ok',out);});
