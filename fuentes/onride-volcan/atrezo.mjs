// VOLCÁN · atrezo: aligera los modelos CC0 de Poly Haven (farol, pico, llanta, barriles y caja) y los junta en un solo atrezo.glb
// (solo geometría: posición, normal y UV; las texturas van aparte, en KTX2). Uso: node atrezo.mjs <carpeta cc0/modelos> <atrezo.glb>
import fs from 'fs'; import path from 'path'; import { MeshoptSimplifier } from 'meshoptimizer';
const [ENT, SAL] = process.argv.slice(2); await MeshoptSimplifier.ready;
const TIPO = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
function lee(dir, archivo) { const g = JSON.parse(fs.readFileSync(path.join(ENT, dir, archivo))), bin = g.buffers.map(b => fs.readFileSync(path.join(ENT, dir, b.uri)));
  const acc = i => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = NC[a.type], Tp = TIPO[a.componentType], b = bin[v.buffer], off = (v.byteOffset || 0) + (a.byteOffset || 0), out = new Tp(a.count * n), paso = v.byteStride || Tp.BYTES_PER_ELEMENT * n, dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { const o = off + k * paso + c * Tp.BYTES_PER_ELEMENT; out[k * n + c] = Tp === Float32Array ? dv.getFloat32(o, true) : Tp === Uint16Array ? dv.getUint16(o, true) : Tp === Uint32Array ? dv.getUint32(o, true) : dv.getUint8(o); } return out; };
  return g.nodes.filter(n => n.mesh !== undefined).map(n => ({ nombre: n.name, prims: g.meshes[n.mesh].primitives.map(p => ({ mat: g.materials[p.material].name, P: acc(p.attributes.POSITION), N: acc(p.attributes.NORMAL), U: acc(p.attributes.TEXCOORD_0), I: Uint32Array.from(acc(p.indices)) })) })); }
function junta(ps) { let nv = 0, ni = 0; ps.forEach(p => { nv += p.P.length / 3; ni += p.I.length; }); const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni); let v = 0, i = 0;
  ps.forEach(p => { P.set(p.P, v * 3); N.set(p.N, v * 3); U.set(p.U, v * 2); for (let k = 0; k < p.I.length; k++) I[i + k] = p.I[k] + v; v += p.P.length / 3; i += p.I.length; }); return { P, N, U, I }; }
function aligera(m, tris) { const [I2] = MeshoptSimplifier.simplify(m.I, m.P, 3, tris * 3, .02, []); const mapa = new Int32Array(m.P.length / 3).fill(-1); let n = 0; const I = new Uint32Array(I2.length);
  for (let k = 0; k < I2.length; k++) { let j = mapa[I2[k]]; if (j < 0) j = mapa[I2[k]] = n++; I[k] = j; }
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); mapa.forEach((j, o) => { if (j < 0) return; P.set(m.P.subarray(o * 3, o * 3 + 3), j * 3); N.set(m.N.subarray(o * 3, o * 3 + 3), j * 3); U.set(m.U.subarray(o * 2, o * 2 + 2), j * 2); }); return { P, N, U, I }; }
const far = lee('Lantern_01', 'Lantern_01_1k.gltf'), bar = lee('wooden_barrels_01', 'wooden_barrels_01_1k.gltf'), caj = lee('wooden_crate_01', 'wooden_crate_01_1k.gltf');
const PIEZAS = [['farol', junta(far[0].prims), 1200], ['farol_cristal', junta(far[1].prims), 140], ['pico', junta(lee('picke_dirty_01', 'picke_dirty_01_1k.gltf')[0].prims), 1000],
  ['llanta', junta(lee('rusted_wheel_rim_01', 'rusted_wheel_rim_01_1k.gltf')[0].prims), 1000], ['barril1', junta(bar[0].prims), 700], ['barril2', junta(bar[1].prims), 700], ['caja', junta([].concat(...caj.map(n => n.prims))), 700]];
const buf = [], views = [], accs = [], meshes = [], nodes = []; let largo = 0;
const mete = (arr, tipo, ctype, target, mm) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); const pad = (4 - largo % 4) % 4; if (pad) { buf.push(Buffer.alloc(pad)); largo += pad; }
  views.push({ buffer: 0, byteOffset: largo, byteLength: b.length, target }); buf.push(b); largo += b.length; const n = NC[tipo], a = { bufferView: views.length - 1, componentType: ctype, count: arr.length / n, type: tipo };
  if (mm) { a.min = [1e9, 1e9, 1e9]; a.max = [-1e9, -1e9, -1e9]; for (let k = 0; k < arr.length; k++) { a.min[k % 3] = Math.min(a.min[k % 3], arr[k]); a.max[k % 3] = Math.max(a.max[k % 3], arr[k]); } } accs.push(a); return accs.length - 1; };
for (const [nombre, m0, tris] of PIEZAS) { const m = aligera(m0, tris); console.log(nombre, m0.I.length / 3, '→', m.I.length / 3, 'triángulos,', m.P.length / 3, 'vértices');
  meshes.push({ name: nombre, primitives: [{ attributes: { POSITION: mete(m.P, 'VEC3', 5126, 34962, true), NORMAL: mete(m.N, 'VEC3', 5126, 34962), TEXCOORD_0: mete(m.U, 'VEC2', 5126, 34962) }, indices: mete(Uint16Array.from(m.I), 'SCALAR', 5123, 34963) }] }); nodes.push({ name: nombre, mesh: meshes.length - 1 }); }
const pad = (4 - largo % 4) % 4; if (pad) { buf.push(Buffer.alloc(pad)); largo += pad; }
let js = Buffer.from(JSON.stringify({ asset: { version: '2.0', generator: 'MSGAME OnRide VOLCÁN' }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, accessors: accs, bufferViews: views, buffers: [{ byteLength: largo }] }));
if (js.length % 4) js = Buffer.concat([js, Buffer.alloc(4 - js.length % 4, 32)]);
const cab = Buffer.alloc(20); cab.writeUInt32LE(0x46546C67, 0); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(28 + js.length + largo, 8); cab.writeUInt32LE(js.length, 12); cab.writeUInt32LE(0x4E4F534A, 16);
const cb = Buffer.alloc(8); cb.writeUInt32LE(largo, 0); cb.writeUInt32LE(0x004E4942, 4);
fs.writeFileSync(SAL, Buffer.concat([cab, js, cb, ...buf])); console.log('atrezo.glb', ((28 + js.length + largo) / 1024).toFixed(0), 'KB');
