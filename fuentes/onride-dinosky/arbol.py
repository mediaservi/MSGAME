# DINO SKY · árboles de la selva a partir de los modelos CC0 (Poly Haven): reduce cada árbol a tres niveles de detalle
# (tronco diezmado, ramitas mayores y hojas en láminas con recorte) y prepara sus texturas.
# Uso: python3.13 arbol.py <carpeta del modelo> <archivo.gltf> <id> <carpeta de salida>
import sys, os, json, struct, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lee import lee
import bpy

DIR, GLTF, ID, SAL = sys.argv[1:5]
os.makedirs(SAL, exist_ok=True)
rng = np.random.default_rng(7)
d, P = lee(os.path.join(DIR, GLTF))
hojas = [p for p in P if 'leaves' in p['mat']][0]
ramas = [p for p in P if 'branch' in p['mat']][0]
tronco = [p for p in P if p is not hojas and p is not ramas][0]

# normalizar: base del tronco en el origen, altura total 1
todo = np.concatenate([p['pos'] for p in P]); y0 = tronco['pos'][:, 1].min(); alto = todo[:, 1].max() - y0
bajo = tronco['pos'][tronco['pos'][:, 1] < y0 + .04 * alto]; cx, cz = bajo[:, 0].mean(), bajo[:, 2].mean()
for p in P: p['pos'] = (p['pos'] - np.array([cx, y0, cz], np.float32)) / alto
copa = hojas['pos'].mean(0); print(ID, 'alto', alto, 'centro de copa', copa.round(3))

def comps(p):
    _, inv = np.unique(np.round(p['pos'], 6), axis=0, return_inverse=True); w = inv[p['idx']]
    g = coo_matrix((np.ones(len(w) * 2), (np.r_[w[:, 0], w[:, 1]], np.r_[w[:, 1], w[:, 2]])), shape=(inv.max() + 1,) * 2)
    nc, lab = connected_components(g, directed=False); tl = lab[w[:, 0]]; orden = np.argsort(tl, kind='stable')
    cortes = np.r_[0, np.cumsum(np.bincount(tl, minlength=nc))]
    return nc, orden, cortes

# ---------- hojas: cada hoja pasa a una lámina de dos triángulos, con el recorte en el alfa ----------
ncH, ordH, corH = comps(hojas)
def laminas(K, esc):
    K = min(K, ncH); el = rng.choice(ncH, K, replace=False); pos = []; uv = []; nor = []; idx = []
    for c in el:
        tr = hojas['idx'][ordH[corH[c]:corH[c + 1]]]; vi = np.unique(tr); v = hojas['pos'][vi]; t = hojas['uv'][vi]; cen = v.mean(0); q = v - cen
        _, _, vt = np.linalg.svd(q, full_matrices=False); a, b, n = vt[0], vt[1], vt[2]; xa, xb = q @ a, q @ b
        M, *_ = np.linalg.lstsq(np.c_[xa, xb, np.ones(len(xa))], t, rcond=None)
        if n[1] < 0: n = -n
        b0 = len(pos)
        for (pa, pb) in ((xa.min(), xb.min()), (xa.max(), xb.min()), (xa.max(), xb.max()), (xa.min(), xb.max())):
            pos.append(cen + (a * pa + b * pb) * esc); uv.append(np.array([pa, pb, 1.]) @ M); nor.append(n)
        idx += [b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3]
    return np.array(pos, np.float32), np.array(nor, np.float32), np.array(uv, np.float32), np.array(idx, np.uint32)

# ---------- ramitas: solo las mayores, enteras ----------
ncR, ordR, corR = comps(ramas)
tam = np.array([np.ptp(ramas['pos'][np.unique(ramas['idx'][ordR[corR[c]:corR[c + 1]]])], axis=0).max() for c in range(ncR)])
def ramitas(K):
    el = np.argsort(-tam)[:K]; nt = np.cumsum([corR[c + 1] - corR[c] for c in el]); el = el[nt <= 3600]; tr = np.concatenate([ramas['idx'][ordR[corR[c]:corR[c + 1]]] for c in el]); vi, inv = np.unique(tr, return_inverse=True)
    return ramas['pos'][vi], ramas['nor'][vi], ramas['uv'][vi], inv.astype(np.uint32).reshape(-1)

# ---------- tronco: diezmado en Blender conservando las UV ----------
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

N = ncH
niv = [dict(tr=2200, ram=45, hoj=5200), dict(tr=500, ram=0, hoj=2400), dict(tr=90, ram=0, hoj=420)]
mallas = {}
for i, o in enumerate(niv):
    mallas['%s_tronco%d' % (ID, i)] = diezma(tronco, o['tr'])
    k = min(o['hoj'], N); mallas['%s_hojas%d' % (ID, i)] = laminas(k, min(8., max(1., (N / k) ** .5 * 1.08)))
    if o['ram']: mallas['%s_ramas%d' % (ID, i)] = ramitas(o['ram'])
    print(i, {n: len(m[3]) // 3 for n, m in mallas.items() if n.endswith(str(i))})

# niveles ligeros de hoja para las gafas y para lo lejano
for nm, kk in (('hojas3', 1100), ('hojas4', 150), ('hojas5', 64)): mallas[ID + '_' + nm] = laminas(kk, min(11. if kk > 100 else 17., (N / kk) ** .5 * 1.08))
mallas[ID + '_mata2'] = laminas(120, (N / 120) ** .5 * 1.0)
# sotobosque: la misma hoja en matas sin tronco (dos niveles)
mallas[ID + '_mata0'] = laminas(1500, (N / 1500) ** .5 * 1.0); mallas[ID + "_mata1"] = laminas(400, (N / 400) ** .5 * 1.0)
# ---------- GLB ----------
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
js = json.dumps(dict(asset=dict(version='2.0', generator='DINO SKY'), scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes, meshes=meshes, accessors=acs, bufferViews=bvs, buffers=[dict(byteLength=len(bin_))], extras=dict(copa=[float(x) for x in copa]))).encode()
while len(js) % 4: js += b' '
while len(bin_) % 4: bin_.append(0)
with open(os.path.join(SAL, ID + '.glb'), 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(bin_))); f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js); f.write(struct.pack('<II', len(bin_), 0x004E4942)); f.write(bin_)
print('glb', os.path.getsize(os.path.join(SAL, ID + '.glb')) >> 10, 'KB')

# ---------- texturas ----------
tx = os.path.join(DIR, 'textures'); arch = sorted(os.listdir(tx))
def busca(*cl, no=()): return os.path.join(tx, [a for a in arch if all(c in a for c in cl) and not any(c in a for c in no)][0])
R = 1024
# hojas: color + recorte dibujado con los triángulos de las hojas en su UV
col = Image.open(busca('leaves', 'diff')).convert('RGB').resize((R, R), Image.LANCZOS); S = 2048; mk = Image.new('L', (S, S), 0); dr = ImageDraw.Draw(mk)
el = rng.choice(ncH, min(ncH, 6000), replace=False)
for c in el:
    for t in hojas['idx'][ordH[corH[c]:corH[c + 1]]]:
        u = hojas['uv'][t] * S; dr.polygon([(float(u[0, 0]), float(u[0, 1])), (float(u[1, 0]), float(u[1, 1])), (float(u[2, 0]), float(u[2, 1]))], fill=255)
mk = mk.resize((R, R), Image.LANCZOS)
# el color se extiende fuera del recorte para que el borde no oscurezca
a = np.asarray(col).astype(np.float32); osc = Image.fromarray(((a.max(2) > 34) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); mk = Image.fromarray(np.minimum(np.asarray(mk), np.asarray(osc)))   # el fondo de la textura es negro: fuera
m = (np.asarray(mk) > 128).astype(np.float32)[..., None]; acum = a * m; peso = m.copy()
for _ in range(10):
    ia = Image.fromarray(np.clip(acum / np.maximum(peso, 1e-4), 0, 255).astype(np.uint8)); ib = Image.fromarray((np.clip(peso[..., 0], 0, 1) * 255).astype(np.uint8))
    fa = np.asarray(ia.filter(ImageFilter.GaussianBlur(3))).astype(np.float32); fb = np.asarray(ib.filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[..., None] / 255
    nuevo = fb > .02; acum = np.where(m > 0, a, np.where(nuevo, fa / np.maximum(fb, .02), 0)); peso = np.where(m > 0, 1, nuevo.astype(np.float32))
rgb = np.clip(acum, 0, 255).astype(np.uint8)
Image.fromarray(np.dstack([rgb, np.asarray(mk)]), 'RGBA').save(os.path.join(SAL, ID + '_hojas_color.png'))
def par(nombre, no=()):
    Image.open(busca('diff', no=no)).convert('RGBA').resize((R, R), Image.LANCZOS).save(os.path.join(SAL, nombre + '_color.png'))
    n = np.asarray(Image.open(busca('nor', no=no)).convert('RGB').resize((R, R), Image.LANCZOS)); ao = np.asarray(Image.open(busca('arm', no=no)).convert('RGB').resize((R, R), Image.LANCZOS))[..., 0]
    Image.fromarray(np.dstack([n[..., 0], n[..., 1], ao, np.full((R, R), 255, np.uint8)]), 'RGBA').save(os.path.join(SAL, nombre + '_normal.png'))
par(ID + '_tronco', no=('leaves', 'branch'))
Image.open(busca('branch', 'diff')).convert('RGBA').resize((512, 512), Image.LANCZOS).save(os.path.join(SAL, ID + '_ramas_color.png'))
print('texturas listas')
