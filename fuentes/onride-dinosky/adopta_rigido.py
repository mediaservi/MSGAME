"""DINO SKY · adopta un dinosaurio de terceros SIN esqueleto (el T-Rex): le pone la columna que mueve el viaje
(cabeza, cuello, pecho, raiz, cola1..4), con pesos a lo largo del cuerpo y las patas fijas a la cadera.
Uso: python3.13 adopta_rigido.py <scene.gltf> <id> <carpeta de salida> <largo> <triángulos> [2048]"""
import sys, os, json, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dlib
import bpy

RUTA, ID, SAL, LARGO, TRIS = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), int(sys.argv[5]); RES = 2048 if '2048' in sys.argv else 1024
os.makedirs(SAL, exist_ok=True); base = os.path.dirname(RUTA); d = json.load(open(RUTA)); bufs = [np.fromfile(os.path.join(base, x['uri']), np.uint8) for x in d['buffers']]
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(i):
    a = d['accessors'][i]; bv = d['bufferViews'][a['bufferView']]; dt = np.dtype(CT[a['componentType']]); n = NC[a['type']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 0)
    if st and st != dt.itemsize * n: return bufs[bv['buffer']][off:off + st * a['count']].reshape(a['count'], st)[:, :dt.itemsize * n].copy().view(dt).reshape(a['count'], n)
    return bufs[bv['buffer']][off:off + dt.itemsize * n * a['count']].copy().view(dt).reshape(a['count'], n)
N = d['nodes']; padre = {}
for i, nd in enumerate(N):
    for c in nd.get('children', []): padre[c] = i
def local(nd):
    if 'matrix' in nd: return np.array(nd['matrix'], float).reshape(4, 4).T
    m = np.eye(4); t = nd.get('translation', [0, 0, 0]); x, y, z, w = nd.get('rotation', [0, 0, 0, 1]); s = nd.get('scale', [1, 1, 1])
    r = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    m[:3, :3] = r * np.array(s); m[:3, 3] = t; return m
def mundo(i): return (mundo(padre[i]) if i in padre else np.eye(4)) @ local(N[i])
mats = []; V = []; UV = []; F = []; nv = 0
for i, nd in enumerate(N):
    if 'mesh' not in nd: continue
    M = mundo(i)
    for p in d['meshes'][nd['mesh']]['primitives']:
        if p['material'] not in mats: mats.append(p['material'])
for i, nd in enumerate(N):
    if 'mesh' not in nd: continue
    M = mundo(i)
    for p in d['meshes'][nd['mesh']]['primitives']:
        A = p['attributes']; v = acc(A['POSITION']).astype(float); uv = acc(A['TEXCOORD_0']).astype(float); k = mats.index(p['material'])
        V.append((np.c_[v, np.ones(len(v))] @ M.T)[:, :3]); UV.append(np.c_[(np.clip(uv[:, 0], 0, 1) + k) / len(mats), np.clip(uv[:, 1], 0, 1)]); F.append(acc(p['indices']).reshape(-1, 3).astype(int) + nv); nv += len(v)
V = np.concatenate(V); UV = np.concatenate(UV); F = np.concatenate(F); print(ID, 'vértices', len(V), 'triángulos', len(F), 'materiales', len(mats))

# orientar: eje largo a z, cabeza (extremo grueso) a -z, pies en y=0, centrado en x
xz = V[:, [0, 2]] - V[:, [0, 2]].mean(0); _, _, vt = np.linalg.svd(xz[::5], full_matrices=False); ang = np.arctan2(vt[0][0], vt[0][1])
def rota(P, a): c, s = np.cos(a), np.sin(a); return np.c_[P[:, 0] * c - P[:, 2] * s, P[:, 1], P[:, 0] * s + P[:, 2] * c]
V = rota(V, ang); z0, z1 = V[:, 2].min(), V[:, 2].max(); L = z1 - z0
def grosor(za, zb): m = (V[:, 2] >= za) & (V[:, 2] <= zb); return np.ptp(V[m, 1]) * np.ptp(V[m, 0])
if grosor(z0, z0 + .15 * L) < grosor(z1 - .15 * L, z1): V = rota(V, np.pi)
if 'gira180' in sys.argv: V = rota(V, np.pi)
k = LARGO / L; V *= k; V[:, 1] -= V[:, 1].min(); H = V[:, 1].max(); pies = V[V[:, 1] < .12 * H]; V[:, 0] -= np.median(V[np.abs(V[:, 1] - .7 * H) < .1 * H, 0]); zr = np.median(pies[:, 2]); V[:, 2] -= zr
z0, z1 = V[:, 2].min(), V[:, 2].max(); print('tamaño', np.ptp(V, axis=0).round(2), 'z', round(z0, 2), round(z1, 2), 'alto', round(H, 2))
def lomo(z):
    m = np.abs(V[:, 2] - z) < .03 * LARGO; ya, yb = V[m, 1].min(), V[m, 1].max(); return yb - .2 * H if ya < .3 * H else (ya + yb) / 2
# la columna: de la cabeza a la punta de la cola
cad = [('cabeza', z0 * .78), ('cuello', z0 * .56), ('pecho', z0 * .3), ('raiz', .0), ('cola1', z1 * .22), ('cola2', z1 * .44), ('cola3', z1 * .64), ('cola4', z1 * .82)]
pos = {n: np.array([0, lomo(z), z]) for n, z in cad}; padres = {'cabeza': 'cuello', 'cuello': 'pecho', 'pecho': 'raiz', 'raiz': None, 'cola1': 'raiz', 'cola2': 'cola1', 'cola3': 'cola2', 'cola4': 'cola3'}
orden = ['raiz', 'pecho', 'cuello', 'cabeza', 'cola1', 'cola2', 'cola3', 'cola4']; zs = np.array([z for _, z in cad]); nomz = [n for n, _ in cad]
W = np.zeros((len(V), len(orden))); t = np.interp(V[:, 2], zs, np.arange(len(zs))); i0 = np.clip(np.floor(t).astype(int), 0, len(zs) - 2); f = np.clip(t - i0, 0, 1); f = f * f * (3 - 2 * f)
for a in range(len(zs) - 1):
    m = i0 == a; W[m, orden.index(nomz[a])] += 1 - f[m]; W[m, orden.index(nomz[a + 1])] += f[m]
# las patas (lo que queda por debajo de la panza) van rígidas con la cadera
yc = pos['raiz'][1]; kp = np.clip((.62 * yc - V[:, 1]) / (.12 * yc), 0, 1); en_pata = (V[:, 2] > z0 * .4) & (V[:, 2] < z1 * .3); kp = kp * en_pata
W = W * (1 - kp[:, None]); W[:, 0] += kp

def diezma(ntri):
    me = bpy.data.meshes.new('m'); me.from_pydata(V.tolist(), [], F.tolist()); uvl = me.uv_layers.new(name='uv'); li = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', li); uvl.data.foreach_set('uv', UV[li].reshape(-1).astype(np.float32))
    ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
    for a, n in enumerate(orden):
        g = ob.vertex_groups.new(name=str(a)); m = np.nonzero(W[:, a] > .004)[0]
        for vi_, w in zip(m.tolist(), W[m, a].tolist()): g.add([vi_], w, 'REPLACE')
    md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, ntri / len(F)); dg = bpy.context.evaluated_depsgraph_get(); m2 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    for pl in m2.polygons: pl.use_smooth = True
    m2.calc_loop_triangles(); nt = len(m2.loop_triangles); lo = np.zeros(nt * 3, np.int32); m2.loop_triangles.foreach_get('loops', lo); vi = np.zeros(len(m2.loops), np.int32); m2.loops.foreach_get('vertex_index', vi)
    co = np.zeros(len(m2.vertices) * 3, np.float32); m2.vertices.foreach_get('co', co); co = co.reshape(-1, 3); no = np.zeros(len(m2.vertices) * 3, np.float32); m2.vertices.foreach_get('normal', no); no = no.reshape(-1, 3)
    uu = np.zeros(len(m2.loops) * 2, np.float32); m2.uv_layers[0].data.foreach_get('uv', uu); uu = uu.reshape(-1, 2); W2 = np.zeros((len(m2.vertices), len(orden)), np.float32)
    for v in m2.vertices:
        for g in v.groups: W2[v.index, int(ob.vertex_groups[g.group].name)] = g.weight
    clave = np.c_[vi[lo], np.round(uu[lo] * 8192)]; _, prim, inv = np.unique(clave, axis=0, return_index=True, return_inverse=True); l0 = lo[prim]; vv = vi[l0]; W2 = W2[vv]
    idx = np.argsort(-W2, axis=1)[:, :4]; w4 = np.take_along_axis(W2, idx, 1); w4[w4.sum(1) < 1e-6, 0] = 1; w4 = w4 / w4.sum(1, keepdims=True)
    return dict(v=co[vv], n=no[vv], uv=uu[l0], f=inv.reshape(-1, 3).astype(np.uint32), idx=idx, w4=w4)
class D_: pass
D = D_(); D.nombre = ID; D.orden = orden; D.huesos = {n: (pos[n], padres[n]) for n in orden}
m = diezma(TRIS); print('malla', len(m['f']), 'triángulos', 'raiz', pos['raiz'].round(2))
dlib.glb(os.path.join(SAL, ID + '.glb'), D, [dict(nombre=ID, v=m['v'], n=m['n'], uv=m['uv'], tan=None, f=m['f'], joints=(orden, m['idx'], m['w4']))])

W_ = RES * len(mats); col = Image.new('RGBA', (W_, RES), (128, 128, 128, 255)); nor = Image.new('RGBA', (W_, RES), (128, 128, 255, 255)); orm = Image.new('RGBA', (W_, RES), (255, 205, 0, 255)); T_ = d.get('textures', [])
def imagen(i): return Image.open(os.path.join(base, d['images'][i]['uri']))
for k, mi in enumerate(mats):
    mt = d['materials'][mi]; pb = mt.get('pbrMetallicRoughness', {}); sg = mt.get('extensions', {}).get('KHR_materials_pbrSpecularGlossiness', {}); tc = pb.get('baseColorTexture') or sg.get('diffuseTexture'); tn = mt.get('normalTexture'); to = mt.get('occlusionTexture')
    if tc: col.paste(imagen(T_[tc['index']]['source']).convert('RGBA').resize((RES, RES), Image.LANCZOS), (k * RES, 0))
    if tn: nor.paste(imagen(T_[tn['index']]['source']).convert('RGBA').resize((RES, RES), Image.LANCZOS), (k * RES, 0))
    if to: o = np.full((RES, RES, 4), (255, 205, 0, 255), np.uint8); o[..., 0] = np.asarray(imagen(T_[to['index']]['source']).convert('RGB').resize((RES, RES), Image.LANCZOS))[..., 0]; orm.paste(Image.fromarray(o, 'RGBA'), (k * RES, 0))
for im, n in ((col, 'color'), (nor, 'normal')):
    a = np.asarray(im).copy(); a[..., 3] = 255; Image.fromarray(a, 'RGBA').save(os.path.join(SAL, ID + '_' + n + '.png'))
orm.save(os.path.join(SAL, ID + '_orm.png')); print('listo')
