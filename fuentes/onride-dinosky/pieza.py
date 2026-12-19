# DINO SKY · rocas, paredes de roca, troncos y raíces a partir de los escaneos CC0 (Poly Haven):
# diezma cada pieza a dos niveles de detalle conservando las UV y prepara color y normal (+ oclusión en el azul).
# Uso: python3.13 pieza.py <carpeta del modelo> <archivo.gltf> <id> <carpeta de salida> <triángulos nivel 0> <triángulos nivel 1>
import sys, os, json, struct, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lee import lee
import bpy

DIR, GLTF, ID, SAL = sys.argv[1:5]; NT = [int(sys.argv[5]), int(sys.argv[6])]
os.makedirs(SAL, exist_ok=True)
d, P = lee(os.path.join(DIR, GLTF)); p = P[0]
# normalizar: centro en x,z, base en y=0, dimensión mayor 1
lo, hi = p['pos'].min(0), p['pos'].max(0); k = 1 / (hi - lo).max()
p['pos'] = (p['pos'] - np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2], np.float32)) * k
print(ID, 'dim', ((hi - lo) * k).round(2), 'tris', len(p['idx']))

def diezma(p, ntri):
    me = bpy.data.meshes.new('t'); me.from_pydata(p['pos'].tolist(), [], p['idx'].tolist()); uvl = me.uv_layers.new(name='uv')
    li = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', li); uvl.data.foreach_set('uv', p['uv'][li].reshape(-1).astype(np.float32))
    ob = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, ntri / len(p['idx'])); dg = bpy.context.evaluated_depsgraph_get(); me2 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    for pl in me2.polygons: pl.use_smooth = True
    me2.calc_loop_triangles(); nt = len(me2.loop_triangles); lo = np.zeros(nt * 3, np.int32); me2.loop_triangles.foreach_get('loops', lo)
    vi = np.zeros(len(me2.loops), np.int32); me2.loops.foreach_get('vertex_index', vi); co = np.zeros(len(me2.vertices) * 3, np.float32); me2.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    no = np.zeros(len(me2.vertices) * 3, np.float32); me2.vertices.foreach_get('normal', no); no = no.reshape(-1, 3)
    uu = np.zeros(len(me2.loops) * 2, np.float32); me2.uv_layers[0].data.foreach_get('uv', uu); uu = uu.reshape(-1, 2)
    clave = np.c_[vi[lo], np.round(uu[lo] * 4096)]; _, prim, inv = np.unique(clave, axis=0, return_index=True, return_inverse=True); l0 = lo[prim]
    bpy.data.objects.remove(ob)
    return co[vi[l0]], no[vi[l0]], uu[l0], inv.astype(np.uint32).reshape(-1)

mallas = {'%s_%d' % (ID, i): diezma(p, n) for i, n in enumerate(NT)}
print({n: len(m[3]) // 3 for n, m in mallas.items()})

bin_ = bytearray(); bvs = []; acs = []; meshes = []; nodes = []
def acc(a, tipo, ct, target=None, mm=False):
    while len(bin_) % 4: bin_.append(0)
    b = a.tobytes(); bv = dict(buffer=0, byteOffset=len(bin_), byteLength=len(b))
    if target: bv['target'] = target
    bvs.append(bv); bin_.extend(b); ac = dict(bufferView=len(bvs) - 1, componentType=ct, count=len(a) if a.ndim > 1 else a.size, type=tipo)
    if mm: ac['min'] = a.min(0).tolist(); ac['max'] = a.max(0).tolist()
    acs.append(ac); return len(acs) - 1
for n, (pos, nor, uv, idx) in mallas.items():
    nor = nor / np.maximum(1e-9, np.linalg.norm(nor, axis=1, keepdims=True))
    pr = dict(attributes=dict(POSITION=acc(pos.astype(np.float32), 'VEC3', 5126, 34962, True), NORMAL=acc(nor.astype(np.float32), 'VEC3', 5126, 34962), TEXCOORD_0=acc(uv.astype(np.float32), 'VEC2', 5126, 34962)), indices=acc(idx.astype(np.uint32), 'SCALAR', 5125, 34963))
    meshes.append(dict(name=n, primitives=[pr])); nodes.append(dict(name=n, mesh=len(meshes) - 1))
js = json.dumps(dict(asset=dict(version='2.0', generator='DINO SKY'), scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes, meshes=meshes, accessors=acs, bufferViews=bvs, buffers=[dict(byteLength=len(bin_))])).encode()
while len(js) % 4: js += b' '
while len(bin_) % 4: bin_.append(0)
with open(os.path.join(SAL, ID + '.glb'), 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(bin_))); f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js); f.write(struct.pack('<II', len(bin_), 0x004E4942)); f.write(bin_)

tx = os.path.join(DIR, 'textures'); arch = sorted(os.listdir(tx)); R = 1024
def busca(c): return os.path.join(tx, [a for a in arch if c in a][0])
Image.open(busca('diff')).convert('RGBA').resize((R, R), Image.LANCZOS).save(os.path.join(SAL, ID + '_color.png'))
n = np.asarray(Image.open(busca('nor')).convert('RGB').resize((R, R), Image.LANCZOS)); ao = np.asarray(Image.open(busca('arm')).convert('RGB').resize((R, R), Image.LANCZOS))[..., 0]
Image.fromarray(np.dstack([n[..., 0], n[..., 1], ao, np.full((R, R), 255, np.uint8)]), 'RGBA').save(os.path.join(SAL, ID + '_normal.png'))
print('listo', os.path.getsize(os.path.join(SAL, ID + '.glb')) >> 10, 'KB')
