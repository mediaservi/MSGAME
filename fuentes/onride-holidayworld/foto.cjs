/* node f.cjs salida.jpg "expr1;;expr2..." [query] [w h]  → una tira de capturas */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [out, exprs, query, w, h] = process.argv.slice(2); const W = +(w || 960), H = +(h || 540);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('http://localhost:8377/borradores/_pv.html?' + (query || ''));
  try { await p.waitForFunction('window.M && M.listo', null, { timeout: 60000 }); } catch (e) { console.log('NO LISTO'); console.log(JSON.stringify(await p.evaluate('window.errores'))); await b.close(); return; }
  await p.waitForTimeout(1500);
  const L = exprs.split(';;'); const shots = [];
  for (let i = 0; i < L.length; i++) { const r = await p.evaluate('(()=>{const r=' + L[i] + ';return r&&r.triangles!==undefined?{tri:r.triangles,calls:r.calls}:r})()'); await p.waitForTimeout(250); await p.evaluate(L[i]); const f = out.replace(/\.jpg$/, '-' + i + '.jpg'); await p.screenshot({ path: f, type: 'jpeg', quality: 80 }); shots.push(f); console.log(i, L[i], JSON.stringify(r)); }
  console.log('ERR', JSON.stringify(await p.evaluate('window.errores.slice(0,12)')));
  await b.close();
  /* montaje en rejilla */
  const { execSync } = require('child_process'); try { execSync(`python3 -c "
from PIL import Image
import sys
fs='${shots.join(',')}'.split(',')
ims=[Image.open(f) for f in fs]
c=2 if len(ims)>1 else 1
r=(len(ims)+c-1)//c
w,h=ims[0].size
s=0.75 if c>1 else 1
w2,h2=int(w*s),int(h*s)
o=Image.new('RGB',(w2*c,h2*r))
for i,im in enumerate(ims): o.paste(im.resize((w2,h2)),((i%c)*w2,(i//c)*h2))
o.save('${out}',quality=80)
"`); shots.forEach(f => fs.unlinkSync(f)); } catch (e) { console.log(String(e).slice(0, 300)); } })();
