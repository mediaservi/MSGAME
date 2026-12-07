// VULKAN · atrezo de la isla: aligera los modelos CC0 de Poly Haven (helechos, plantas tropicales, árbol y rocas) y los junta en isla-atrezo.glb
// (posición, normal y UV; las texturas van aparte, en KTX2). Uso: node isla-atrezo.mjs <carpeta cc0-tiki/modelos> <isla-atrezo.glb>
import fs from 'fs'; import path from 'path'; import { MeshoptSimplifier } from 'meshoptimizer';
const [ENT, SAL] = process.argv.slice(2); await MeshoptSimplifier.ready;
const TIPO = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
function lee(dir) { const archivo = fs.readdirSync(path.join(ENT, dir)).find(f => /\.gltf$/.test(f)), g = JSON.parse(fs.readFileSync(path.join(ENT, dir, archivo))), bin = g.buffers.map(b => fs.readFileSync(path.join(ENT, dir, b.uri)));
  const acc = i => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = NC[a.type], Tp = TIPO[a.componentType], b = bin[v.buffer], off = (v.byteOffset || 0) + (a.byteOffset || 0), paso = v.byteStride || Tp.BYTES_PER_ELEMENT * n;
    if (paso === Tp.BYTES_PER_ELEMENT * n && (b.byteOffset + off) % Tp.BYTES_PER_ELEMENT === 0) return new Tp(b.buffer, b.byteOffset + off, a.count * n).slice();
    const out = new Tp(a.count * n), dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { const o = off + k * paso + c * Tp.BYTES_PER_ELEMENT; out[k * n + c] = Tp === Float32Array ? dv.getFloat32(o, true) : Tp === Uint16Array ? dv.getUint16(o, true) : Tp === Uint32Array ? dv.getUint32(o, true) : dv.getUint8(o); } return out; };
  return g.nodes.filter(n => n.mesh !== undefined).map(n => ({ nombre: n.name, prims: g.meshes[n.mesh].primitives.map(p => ({ mat: g.materials[p.material].name, P: acc(p.attributes.POSITION), N: acc(p.attributes.NORMAL), U: acc(p.attributes.TEXCOORD_0), I: Uint32Array.from(acc(p.indices)) })) })); }
function compacta(m, I2) { const mapa = new Int32Array(m.P.length / 3).fill(-1); let n = 0; const I = new Uint32Array(I2.length);
  for (let k = 0; k < I2.length; k++) { let j = mapa[I2[k]]; if (j < 0) j = mapa[I2[k]] = n++; I[k] = j; }
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); mapa.forEach((j, o) => { if (j < 0) return; P.set(m.P.subarray(o * 3, o * 3 + 3), j * 3); N.set(m.N.subarray(o * 3, o * 3 + 3), j * 3); U.set(m.U.subarray(o * 2, o * 2 + 2), j * 2); });
  return { P, N, U, I }; }
function aligera(m, tris, err, uvs) { if (m.I.length / 3 <= tris) return m; const [I2] = uvs ? MeshoptSimplifier.simplifyWithAttributes(m.I, m.P, 3, m.U, 2, [uvs, uvs], null, Math.floor(tris) * 3, err || .05, []) : MeshoptSimplifier.simplify(m.I, m.P, 3, Math.floor(tris) * 3, err || .05, []); return compacta(m, I2); }
/* hojas sueltas: se queda con una de cada «cada» hojas (componentes conexas) y las agranda para que la copa siga llena */
function entresaca(m, cada, escala, sem) { const nv = m.P.length / 3, pad = new Int32Array(nv).map((_, i) => i), raiz = i => { while (pad[i] !== i) { pad[i] = pad[pad[i]]; i = pad[i]; } return i; };
  /* une vértices iguales en posición (las hojas suelen tener vértices duplicados por las UV) */
  const clave = new Map(); for (let i = 0; i < nv; i++) { const k = Math.round(m.P[i * 3] * 5000) + ',' + Math.round(m.P[i * 3 + 1] * 5000) + ',' + Math.round(m.P[i * 3 + 2] * 5000); const o = clave.get(k); if (o === undefined) clave.set(k, i); else pad[raiz(i)] = raiz(o); }
  for (let k = 0; k < m.I.length; k += 3) { const a = raiz(m.I[k]), b = raiz(m.I[k + 1]), c = raiz(m.I[k + 2]); pad[b] = a; pad[raiz(c)] = a; }
  let s = sem || 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const elige = new Map(), cen = new Map();
  for (let i = 0; i < nv; i++) { const r = raiz(i); if (!elige.has(r)) { elige.set(r, rnd() < 1 / cada); cen.set(r, [0, 0, 0, 0]); } const c = cen.get(r); c[0] += m.P[i * 3]; c[1] += m.P[i * 3 + 1]; c[2] += m.P[i * 3 + 2]; c[3]++; }
  const P = m.P.slice(); for (let i = 0; i < nv; i++) { const r = raiz(i), c = cen.get(r); for (let k = 0; k < 3; k++) P[i * 3 + k] = c[k] / c[3] + (P[i * 3 + k] - c[k] / c[3]) * escala; }
  const I = []; for (let k = 0; k < m.I.length; k += 3) if (elige.get(raiz(m.I[k]))) I.push(m.I[k], m.I[k + 1], m.I[k + 2]);
  console.log('   componentes', elige.size, '→', [...elige.values()].filter(Boolean).length); return compacta({ P, N: m.N, U: m.U }, Uint32Array.from(I)); }
/* copa de hojas sueltas → una de cada «cada» hojas, cada una convertida en un solo rectángulo (2 triángulos) que conserva su recorte de textura:
   se ajusta por mínimos cuadrados la aplicación afín UV → posición de la hoja y se evalúa en las esquinas de su caja de UV */
function hojasPlanas(m, cada, esc, sem) { const nv = m.P.length / 3, pad = new Int32Array(nv).map((_, i) => i), raiz = i => { while (pad[i] !== i) { pad[i] = pad[pad[i]]; i = pad[i]; } return i; };
  const clave = new Map(); for (let i = 0; i < nv; i++) { const k = Math.round(m.P[i * 3] * 5000) + ',' + Math.round(m.P[i * 3 + 1] * 5000) + ',' + Math.round(m.P[i * 3 + 2] * 5000); const o = clave.get(k); if (o === undefined) clave.set(k, i); else pad[raiz(i)] = raiz(o); }
  for (let k = 0; k < m.I.length; k += 3) { const a = raiz(m.I[k]), b = raiz(m.I[k + 1]), c = raiz(m.I[k + 2]); pad[b] = a; pad[raiz(c)] = a; }
  const grupos = new Map(); for (let i = 0; i < nv; i++) { const r = raiz(i); if (!grupos.has(r)) grupos.set(r, []); grupos.get(r).push(i); }
  let s = sem || 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const P = [], N = [], U = [], I = [];
  const inv3 = a => { const [a0, a1, a2, b0, b1, b2, c0, c1, c2] = a, d = a0 * (b1 * c2 - b2 * c1) - a1 * (b0 * c2 - b2 * c0) + a2 * (b0 * c1 - b1 * c0); if (Math.abs(d) < 1e-14) return null;
    return [(b1 * c2 - b2 * c1) / d, (a2 * c1 - a1 * c2) / d, (a1 * b2 - a2 * b1) / d, (b2 * c0 - b0 * c2) / d, (a0 * c2 - a2 * c0) / d, (a2 * b0 - a0 * b2) / d, (b0 * c1 - b1 * c0) / d, (a1 * c0 - a0 * c1) / d, (a0 * b1 - a1 * b0) / d]; };
  for (const vs of grupos.values()) { if (vs.length < 3 || rnd() >= 1 / cada) continue; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; const M = new Float64Array(9), B = new Float64Array(9), cen = [0, 0, 0];
    for (const i of vs) { const u = m.U[i * 2], v = m.U[i * 2 + 1], f = [u, v, 1]; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
      for (let a = 0; a < 3; a++) { for (let b = 0; b < 3; b++) M[a * 3 + b] += f[a] * f[b]; for (let k = 0; k < 3; k++) B[a * 3 + k] += f[a] * m.P[i * 3 + k]; } for (let k = 0; k < 3; k++) cen[k] += m.P[i * 3 + k] / vs.length; }
    const Mi = inv3(M); if (!Mi) continue; const A = new Float64Array(9); for (let a = 0; a < 3; a++) for (let k = 0; k < 3; k++) for (let b = 0; b < 3; b++) A[a * 3 + k] += Mi[a * 3 + b] * B[b * 3 + k];
    const en = (u, v) => [0, 1, 2].map(k => u * A[k] + v * A[3 + k] + A[6 + k]), esq = [[u0, v0], [u1, v0], [u0, v1], [u1, v1]], q = esq.map(([u, v]) => en(u, v)), b0 = P.length / 3;
    const e1 = [0, 1, 2].map(k => q[1][k] - q[0][k]), e2 = [0, 1, 2].map(k => q[2][k] - q[0][k]); let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const ln = Math.hypot(...n) || 1; n = n.map(x => x / ln); if (n[1] < 0) n = n.map(x => -x);
    if (Math.hypot(...e1) > 3 || Math.hypot(...e2) > 3) continue;
    q.forEach((p, j) => { for (let k = 0; k < 3; k++) P.push(cen[k] + (p[k] - cen[k]) * esc); N.push(...n); U.push(esq[j][0], esq[j][1]); }); I.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2); }
  console.log('   hojas', grupos.size, '→', I.length / 6); return { P: new Float32Array(P), N: new Float32Array(N), U: new Float32Array(U), I: Uint32Array.from(I) }; }
function escala(m, k) { for (let i = 0; i < m.P.length; i++) m.P[i] *= k; return m; }
const PIEZAS = [];
{ const f = lee('fern_02'); PIEZAS.push(['helecho1', f[0].prims[0], 560, .08], ['helecho2', f[1].prims[0], 460, .05]); }
{ const f = lee('calathea_orbifolia_01'); PIEZAS.push(['calatea1', f[0].prims[0], 620, .06], ['calatea2', f[1].prims[0], 460, .06]); }
{ const f = lee('anthurium_botany_01'); PIEZAS.push(['anturio1', f[0].prims[0], 700, .06], ['anturio2', f[1].prims[0], 600, .06]); }
{ const f = lee('pachira_aquatica_01'); f.forEach(n => console.log('  pachira', n.nombre, n.prims[0].I.length / 3)); const tr = f.filter(n => /bark/.test(n.nombre)), ho = f.filter(n => /leaves/.test(n.nombre));
  PIEZAS.push(['pachira_tronco', tr[3].prims[0], 180, .1], ['pachira_hojas', ho[3].prims[0], 900, .1]); }
{ const f = lee('island_tree_02')[0].prims; console.log('  árbol', f.map(p => p.mat + ' ' + p.I.length / 3).join(' · '));
  PIEZAS.push(['arbol_tronco', f[0], 500, .05], ['arbol_ramas', f[2], 1000, .12], ['arbol_hojas', hojasPlanas(f[1], 22, 3.4, 5), 9000, .1], ['arbol_tronco_l', f[0], 150, .2], ['arbol_ramas_l', f[2], 300, .3], ['arbol_hojas_l', hojasPlanas(f[1], 70, 5.6, 5), 9000, .1]); }
{ const f = lee('rock_moss_set_01'); f.slice(0, 4).forEach((n, i) => PIEZAS.push(['roca' + (i + 1), n.prims[0], 900, .1, 2])); }
{ const f = lee('coast_rocks_01'); PIEZAS.push(['costa', f[0].prims[0], 5000, .05]); }
const buf = [], views = [], accs = [], meshes = [], nodes = []; let largo = 0;
const mete = (arr, tipo, ctype, target, mm) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); const pad = (4 - largo % 4) % 4; if (pad) { buf.push(Buffer.alloc(pad)); largo += pad; }
  views.push({ buffer: 0, byteOffset: largo, byteLength: b.length, target }); buf.push(b); largo += b.length; const n = NC[tipo], a = { bufferView: views.length - 1, componentType: ctype, count: arr.length / n, type: tipo };
  if (mm) { a.min = [1e9, 1e9, 1e9]; a.max = [-1e9, -1e9, -1e9]; for (let k = 0; k < arr.length; k++) { a.min[k % 3] = Math.min(a.min[k % 3], arr[k]); a.max[k % 3] = Math.max(a.max[k % 3], arr[k]); } } accs.push(a); return accs.length - 1; };
for (const [nombre, m0, tris, err, uvs] of PIEZAS) { const m = aligera(m0, tris, err, uvs), g = m.P.length / 3 > 65535; console.log(nombre, m0.I.length / 3, '→', m.I.length / 3, 'triángulos,', m.P.length / 3, 'vértices');
  const a = mete(m.P, 'VEC3', 5126, 34962, true); console.log('    caja', accs[a].min.map(v => v.toFixed(2)).join(' '), '·', accs[a].max.map(v => v.toFixed(2)).join(' '));
  meshes.push({ name: nombre, primitives: [{ attributes: { POSITION: a, NORMAL: mete(m.N, 'VEC3', 5126, 34962), TEXCOORD_0: mete(m.U, 'VEC2', 5126, 34962) }, indices: mete(g ? m.I : Uint16Array.from(m.I), 'SCALAR', g ? 5125 : 5123, 34963) }] }); nodes.push({ name: nombre, mesh: meshes.length - 1 }); }
const pad = (4 - largo % 4) % 4; if (pad) { buf.push(Buffer.alloc(pad)); largo += pad; }
let js = Buffer.from(JSON.stringify({ asset: { version: '2.0', generator: 'MSGAME OnRide VULKAN' }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, accessors: accs, bufferViews: views, buffers: [{ byteLength: largo }] }));
if (js.length % 4) js = Buffer.concat([js, Buffer.alloc(4 - js.length % 4, 32)]);
const cab = Buffer.alloc(20); cab.writeUInt32LE(0x46546C67, 0); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(28 + js.length + largo, 8); cab.writeUInt32LE(js.length, 12); cab.writeUInt32LE(0x4E4F534A, 16);
const cb = Buffer.alloc(8); cb.writeUInt32LE(largo, 0); cb.writeUInt32LE(0x004E4942, 4);
fs.writeFileSync(SAL, Buffer.concat([cab, js, cb, ...buf])); console.log(path.basename(SAL), ((28 + js.length + largo) / 1024).toFixed(0), 'KB');
