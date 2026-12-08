// reduce un GLB: deja solo las animaciones pedidas y pasa las texturas a JPEG (o PNG si tienen transparencia) al tamaño dado
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { prune, dedup } from '@gltf-transform/functions'; import sharp from 'sharp';
const [,, ent, sal, tam = '1024', anims = '', q = '84'] = process.argv; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS); const doc = await io.read(ent); const root = doc.getRoot();
const deja = anims.split(',').filter(Boolean); root.listAnimations().forEach(a => { if (!deja.includes(a.getName())) { a.listChannels().forEach(c => c.dispose()); a.listSamplers().forEach(s => s.dispose()); a.dispose(); } });
for (const t of root.listTextures()) { const im = t.getImage(); if (!im) continue; const s = sharp(Buffer.from(im)), m = await s.metadata(), st = await s.stats(); const alfa = m.hasAlpha && st.channels[3].min < 250, w = Math.min(+tam, m.width);
  if (m.width <= 16) continue;
  const out = alfa ? await s.resize(w).png({ compressionLevel: 9 }).toBuffer() : await s.resize(w).flatten().jpeg({ quality: +q, mozjpeg: true }).toBuffer(); t.setImage(out).setMimeType(alfa ? 'image/png' : 'image/jpeg'); }
await doc.transform(dedup(), prune()); await io.write(sal, doc); console.log(sal);
