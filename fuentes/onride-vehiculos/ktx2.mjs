// OnRide · vehículos: pasa el atlas horneado (PNG) a KTX2 (Basis Universal).
// color y normal en UASTC con Zstandard (se ven a medio metro); orm y emis en ETC1S.
// Uso: node ktx2.mjs <carpeta con <id>_color.png…> <id> <carpeta de salida>      (paquetes de npm: ktx2-encoder y pngjs)
import fs from 'fs'; import path from 'path'; import { encodeToKTX2 } from 'ktx2-encoder'; import { PNG } from 'pngjs';
const [ENT, ID, SAL] = process.argv.slice(2);
const imageDecoder = async b => { const p = PNG.sync.read(Buffer.from(b)); return { data: new Uint8Array(p.data), width: p.width, height: p.height }; };
fs.mkdirSync(SAL, { recursive: true });
for (const n of ['color', 'normal', 'orm', 'emis']) { const src = path.join(ENT, ID + '_' + n + '.png'); if (!fs.existsSync(src)) continue;
  const t0 = Date.now(), srgb = n === 'color' || n === 'emis', uastc = n === 'color' || n === 'normal';
  const o = { imageDecoder, isKTX2File: true, generateMipmap: true, isPerceptual: srgb, isSetKTX2SRGBTransferFunc: srgb, isUASTC: uastc, outputBufferSize: 96 * 1024 * 1024 };
  if (uastc) Object.assign(o, { uastcLDRQualityLevel: 2, enableRDO: true, rdoQualityLevel: n === 'color' ? 1.0 : 1.6, needSupercompression: true }); else Object.assign(o, { qualityLevel: 240, compressionLevel: 2 });
  if (n === 'normal') o.isNormalMap = true;
  const out = await encodeToKTX2(new Uint8Array(fs.readFileSync(src)), o);
  fs.writeFileSync(path.join(SAL, n + '.ktx2'), Buffer.from(out)); console.log(ID, n, (out.length / 1024).toFixed(0) + ' KB', ((Date.now() - t0) / 1000).toFixed(0) + ' s'); }
