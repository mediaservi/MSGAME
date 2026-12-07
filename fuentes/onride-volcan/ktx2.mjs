// VOLCÁN · pasa los PNG empaquetados a KTX2 (Basis Universal): *_1 en ETC1S sRGB (color + alfa) y *_2 en UASTC lineal con Zstandard (normales).
// Uso: node ktx2.mjs <carpeta png> <carpeta de salida>      (paquetes de npm: ktx2-encoder y pngjs)
import fs from 'fs'; import path from 'path'; import { encodeToKTX2 } from 'ktx2-encoder'; import { PNG } from 'pngjs';
const [ENT, SAL] = process.argv.slice(2);
const imageDecoder = async b => { const p = PNG.sync.read(Buffer.from(b)); return { data: new Uint8Array(p.data), width: p.width, height: p.height }; };
for (const f of fs.readdirSync(ENT).filter(f => /\.png$/.test(f)).sort()) { const nombre = f.replace('.png', ''), dos = /_2$/.test(nombre), lava = /^lava/.test(nombre), dst = path.join(SAL, nombre + '.ktx2');
  if (fs.existsSync(dst) && fs.statSync(dst).mtimeMs > fs.statSync(path.join(ENT, f)).mtimeMs) continue;
  const t0 = Date.now(), srgb = !dos || lava, uastc = dos && !lava;
  const o = { imageDecoder, isKTX2File: true, generateMipmap: true, isPerceptual: srgb, isSetKTX2SRGBTransferFunc: srgb, isUASTC: uastc, outputBufferSize: 64 * 1024 * 1024 };
  if (uastc) Object.assign(o, { uastcLDRQualityLevel: 2, enableRDO: true, rdoQualityLevel: 1.4, needSupercompression: true }); else Object.assign(o, { qualityLevel: lava ? 255 : 235, compressionLevel: 2 });
  const out = await encodeToKTX2(new Uint8Array(fs.readFileSync(path.join(ENT, f))), o);
  fs.writeFileSync(dst, Buffer.from(out)); console.log(nombre, (out.length / 1024).toFixed(0) + ' KB', ((Date.now() - t0) / 1000).toFixed(0) + ' s'); }
