"""DINO SKY · adopta un dinosaurio de terceros (glTF con esqueleto) al convenio del viaje:
mira a -z, pies en y=0, altura de cadera dada, huesos solo con traslación y con los nombres que mueve el viaje
(raiz, pecho, cuello1..3, cabeza, cola1..4, pata_d1/2, pata_t1/2 .L/.R), hallados por geometría y jerarquía.
Uso: python3.13 adopta.py <scene.gltf|.glb> <id> <carpeta de salida> <altura de cadera> <triángulos> [gira180] [2048] [sintex]"""
import sys, os, json, struct, io, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dlib
import bpy

RUTA, ID, SAL, CADERA, TRIS = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), int(sys.argv[5])
GIRA = 'gira180' in sys.argv; RES = 2048 if '2048' in sys.argv else (512 if '512' in sys.argv else 1024)
os.makedirs(SAL, exist_ok=True)
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
base = os.path.dirname(RUTA)
if RUTA.endswith('.glb'):
    b = open(RUTA, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; d = json.loads(b[20:20 + n]); bufs = [np.frombuffer(b[20 + n + 8:], np.uint8)]
else:
    d = json.load(open(RUTA)); bufs = [np.fromfile(os.path.join(base, x['uri']), np.uint8) for x in d['buffers']]
def acc(i):
    a = d['accessors'][i]; bv = d['bufferViews'][a['bufferView']]; dt = np.dtype(CT[a['componentType']]); n = NC[a['type']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 0)
    if st and st != dt.itemsize * n: return bufs[bv['buffer']][off:off + st * a['count']].reshape(a['count'], st)[:, :dt.itemsize * n].copy().view(dt).reshape(a['count'], n)
    return bufs[bv['buffer']][off:off + dt.itemsize * n * a['count']].copy().view(dt).reshape(a['count'], n)
def imagen(i):
    im = d['images'][i]
    if 'uri' in im: return Image.open(os.path.join(base, im['uri']))
    bv = d['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0); return Image.open(io.BytesIO(bufs[bv['buffer']][o:o + bv['byteLength']].tobytes()))

# ---------- nodos y matrices de reposo ----------
N = d['nodes']; padre = {}
for i, nd in enumerate(N):
    for c in nd.get('children', []): padre[c] = i
def local(nd):
    if 'matrix' in nd: return np.array(nd['matrix'], float).reshape(4, 4).T
    m = np.eye(4); t = nd.get('translation', [0, 0, 0]); q = nd.get('rotation', [0, 0, 0, 1]); s = nd.get('scale', [1, 1, 1]); x, y, z, w = q
    r = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    m[:3, :3] = r * np.array(s); m[:3, 3] = t; return m
MW = {}
def mundo(i):
    if i not in MW: MW[i] = (mundo(padre[i]) if i in padre else np.eye(4)) @ local(N[i])
    return MW[i]
sk = d['skins'][0]; J = sk['joints']; IBM = acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float); WJ = np.array([mundo(j) for j in J]); SK = WJ @ IBM
jpos = WJ[:, :3, 3].copy()

# ---------- malla en reposo (todas las primitivas con piel) y atlas de materiales en tira ----------
mats = []; V = []; NO = []; UV = []; F = []; JI = []; JW = []; nv = 0
def hueso_de(i):
    while i in padre:
        i = padre[i]
        if i in J: return J.index(i)
    return None
prims = [(p, nd) for nd in N if 'mesh' in nd and 'skin' in nd for p in d['meshes'][nd['mesh']]['primitives']]
# piezas sin piel colgadas de un hueso (ojos): van rígidas con ese hueso
sueltas = [(p, i, hueso_de(i)) for i, nd in enumerate(N) if 'mesh' in nd and 'skin' not in nd and hueso_de(i) is not None for p in d['meshes'][nd['mesh']]['primitives']]
for p, nd in prims:
    if p['material'] not in mats: mats.append(p['material'])
for p, i, jh in sueltas:
    if p['material'] not in mats: mats.append(p['material'])
for p, nd in prims:
    A = p['attributes']; v = acc(A['POSITION']).astype(float); no = acc(A['NORMAL']).astype(float); uv = acc(A['TEXCOORD_0']).astype(float); ji = acc(A['JOINTS_0']).astype(int); jw = acc(A['WEIGHTS_0']).astype(float)
    if jw.max() > 1.5: jw = jw / (255. if jw.max() < 256 else 65535.)
    jw = jw / np.maximum(jw.sum(1, keepdims=True), 1e-9); M = np.einsum('vk,vkij->vij', jw, SK[ji]); vh = np.c_[v, np.ones(len(v))]
    V.append(np.einsum('vij,vj->vi', M, vh)[:, :3]); NO.append(np.einsum('vij,vj->vi', M[:, :3, :3], no)); k = mats.index(p['material']); uv = uv - np.floor(uv.min(0)) if (uv.min() < -.01 or uv.max() > 1.01) else uv
    UV.append(np.c_[(np.clip(uv[:, 0], 0, 1) + k) / len(mats), np.clip(uv[:, 1], 0, 1)]); F.append(acc(p['indices']).reshape(-1, 3).astype(int) + nv); JI.append(ji); JW.append(jw); nv += len(v)
for p, i, jh in sueltas:
    if p['material'] not in mats: continue
    A = p['attributes']; v = acc(A['POSITION']).astype(float); no = acc(A['NORMAL']).astype(float); uv = acc(A['TEXCOORD_0']).astype(float) if 'TEXCOORD_0' in A else np.zeros((len(v), 2)); M = mundo(i)
    V.append((np.c_[v, np.ones(len(v))] @ M.T)[:, :3]); NO.append(no @ M[:3, :3].T); k = mats.index(p['material']); UV.append(np.c_[(np.clip(uv[:, 0], 0, 1) + k) / len(mats), np.clip(uv[:, 1], 0, 1)]); F.append(acc(p['indices']).reshape(-1, 3).astype(int) + nv)
    ji = np.zeros((len(v), 4), int); ji[:, 0] = jh; jw = np.zeros((len(v), 4)); jw[:, 0] = 1; JI.append(ji); JW.append(jw); nv += len(v)
V = np.concatenate(V); NO = np.concatenate(NO); UV = np.concatenate(UV); F = np.concatenate(F); JI = np.concatenate(JI); JW = np.concatenate(JW)
print(ID, 'vértices', len(V), 'triángulos', len(F), 'huesos', len(J), 'materiales', len(mats))

# ---------- orientar: eje largo a z, cabeza a -z, pies en y=0 ----------
pesoJ = np.zeros(len(J)); np.add.at(pesoJ, JI.ravel(), JW.ravel())
hij = {i: [] for i in range(len(J))}; pj = {}
for a, j in enumerate(J):
    if j in padre and padre[j] in J: pj[a] = J.index(padre[j]); hij[pj[a]].append(a)
def desc(a):
    r = [a]
    for c in hij[a]: r += desc(c)
    return r
util = np.array([pesoJ[desc(a)].sum() > 1 for a in range(len(J))])
xz = V[:, [0, 2]] - V[:, [0, 2]].mean(0); _, _, vt = np.linalg.svd(xz[::7], full_matrices=False); eje = vt[0]; ang = np.arctan2(eje[0], eje[1])
def rota(P, a): c, s = np.cos(a), np.sin(a); return np.c_[P[:, 0] * c - P[:, 2] * s, P[:, 1], P[:, 0] * s + P[:, 2] * c]
V = rota(V, ang); NO = rota(NO, ang); jpos = rota(jpos, ang)
# la cola es el extremo fino
z0, z1 = V[:, 2].min(), V[:, 2].max(); L = z1 - z0
def grosor(za, zb): m = (V[:, 2] >= za) & (V[:, 2] <= zb); return np.ptp(V[m, 1]) * np.ptp(V[m, 0]) if m.sum() > 3 else 0
cab_neg = grosor(z0, z0 + .12 * L) > grosor(z1 - .12 * L, z1)
if cab_neg == GIRA: V = rota(V, np.pi); NO = rota(NO, np.pi); jpos = rota(jpos, np.pi)
cx = np.median(jpos[util, 0]); y0 = V[:, 1].min(); V -= [cx, y0, 0]; jpos -= [cx, y0, 0]
z0, z1 = V[:, 2].min(), V[:, 2].max(); L = z1 - z0; H = V[:, 1].max()

# ---------- cadenas: centro (cabeza y cola) y patas ----------
cen = [a for a in range(len(J)) if util[a] and abs(jpos[a, 0]) < .025 * L]
def ruta(a):
    r = [a]
    while r[-1] in pj: r.append(pj[r[-1]])
    return r[::-1]
cab = min(cen, key=lambda a: jpos[a, 2]); col = max(cen, key=lambda a: jpos[a, 2]); rc = ruta(cab); rt = ruta(col)
# la cabeza es el hueso del tramo final con más hijos (ojos, mandíbula); lo que cuelga de él (lengua) no es ruta
fin_ = rc[len(rc) // 2:]; nh = [len([h for h in hij[a] if util[h]]) for a in fin_]
if max(nh) >= 2: rc = rc[:rc.index(fin_[int(np.argmax(nh))]) + 1]
comun = [a for a, b in zip(rc, rt) if a == b]; raiz = comun[0] if comun else rc[0]
while not util[raiz] and raiz in comun and comun.index(raiz) + 1 < len(comun): raiz = comun[comun.index(raiz) + 1]
nc = len(comun)
hojas = [a for a in range(len(J)) if util[a] and abs(jpos[a, 0]) > .04 * L and jpos[a, 1] < .25 * H]
def pata(lado, delante):
    c = [a for a in hojas if (jpos[a, 0] > 0) == lado]
    if not c: return []
    zm = np.median([jpos[a, 2] for a in hojas]); c = [a for a in c if (jpos[a, 2] < zm) == delante]
    if not c: return []
    ym = min(jpos[a, 1] for a in c); c = [a for a in c if jpos[a, 1] < ym + .08 * H]; pie = max(c, key=lambda a: len([b for b in ruta(a) if abs(jpos[b, 0]) > .03 * L and util[b]])); r = ruta(pie); return [a for a in r if abs(jpos[a, 0]) > .03 * L and util[a]]   # el pie es el hueso bajo con la cadena más larga (los de control no tienen)
nombres = {raiz: 'raiz'}
def pon(a, n):
    if a not in nombres and n not in nombres.values(): nombres[a] = n
for lado, sf in ((True, '.L'), (False, '.R')):
    for delante, nm in ((True, 'pata_d'), (False, 'pata_t')):
        r = pata(lado, delante)
        if len(r) >= 2:
            top = max(r[:max(1, len(r) // 2)], key=lambda a: jpos[a, 1]); r = r[r.index(top):]; pon(r[0], nm + '1' + sf)
            if len(r) > 1: pon(min(r[1:], key=lambda a: abs(jpos[a, 1] - jpos[r[0], 1] * .5)), nm + '2' + sf)
# pecho: en la ruta raíz→cabeza, el hueso a la altura (en z) de las patas delanteras
zd = np.mean([jpos[a, 2] for a, n in nombres.items() if n.startswith('pata_d1')] or [z0 + .35 * L])
espina = [a for a in rc if a != raiz and util[a] and rc.index(a) > rc.index(raiz)]
cu = []
if espina:
    pecho = min(espina, key=lambda a: abs(jpos[a, 2] - zd)); pon(pecho, 'pecho'); cu = rc[rc.index(pecho) + 1:]
if cu:
    pon(cu[-1], 'cabeza'); med = cu[:-1]
    if med:
        for k, t in enumerate((.0, .45, .8) if len(med) >= 3 else ((.0, .6) if len(med) == 2 else (.0,))): pon(med[min(len(med) - 1, int(round(t * (len(med) - 1))))], 'cuello%d' % (k + 1))
    hc = [a for a in hij[cu[-1]] if util[a] and abs(jpos[a, 0]) < .02 * L]
    if hc: pon(min(hc, key=lambda a: jpos[a, 1] + jpos[a, 2] * .3), 'mandibula')
ct = [a for a in rt[nc:] if util[a] and a not in nombres]
nk = min(4, len(ct))
for k in range(nk): pon(ct[int(round(k * (len(ct) - 1) / nk))], 'cola%d' % (k + 1))
print('nombres', {v: N[J[k]]['name'] for k, v in sorted(nombres.items(), key=lambda x: x[1])})

# ---------- escala: la cadera (arranque de las patas traseras) a su altura ----------
ht = [jpos[a, 1] for a, n in nombres.items() if n.startswith('pata_t1')]; hc_ = np.mean(ht) if ht else jpos[raiz, 1]; k = CADERA / hc_
zr = np.mean([jpos[a, 2] for a, n in nombres.items() if n.startswith('pata_t1')] or [jpos[raiz, 2]])
V = (V - [0, 0, zr]) * k; jpos = (jpos - [0, 0, zr]) * k; print('escala', round(k, 4), 'tamaño', np.ptp(V, axis=0).round(2), 'z', V[:, 2].min().round(2), V[:, 2].max().round(2))

# ---------- diezmar conservando UV y pesos ----------
usados = [a for a in range(len(J)) if util[a]]; ordn = []; vis = set()
def va(a):
    if a in vis: return
    if a in pj and util[pj[a]]: va(pj[a])
    vis.add(a); ordn.append(a)
for a in usados: va(a)
nom = {a: nombres.get(a, 'h%d' % a) for a in ordn}
def diezma(ntri):
    me = bpy.data.meshes.new('m'); me.from_pydata(V.tolist(), [], F.tolist()); uvl = me.uv_layers.new(name='uv'); li = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', li); uvl.data.foreach_set('uv', UV[li].reshape(-1).astype(np.float32))
    ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
    gr = {a: ob.vertex_groups.new(name=str(a)) for a in ordn}
    for c in range(JI.shape[1]):
        for a in ordn:
            m = np.nonzero((JI[:, c] == a) & (JW[:, c] > .004))[0]
            for vi_, w in zip(m.tolist(), JW[m, c].tolist()): gr[a].add([vi_], w, 'ADD')
    md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, ntri / len(F)); dg = bpy.context.evaluated_depsgraph_get(); obe = ob.evaluated_get(dg); m2 = bpy.data.meshes.new_from_object(obe, preserve_all_data_layers=True, depsgraph=dg)
    for pl in m2.polygons: pl.use_smooth = True
    m2.calc_loop_triangles(); nt = len(m2.loop_triangles); lo = np.zeros(nt * 3, np.int32); m2.loop_triangles.foreach_get('loops', lo); vi = np.zeros(len(m2.loops), np.int32); m2.loops.foreach_get('vertex_index', vi)
    co = np.zeros(len(m2.vertices) * 3, np.float32); m2.vertices.foreach_get('co', co); co = co.reshape(-1, 3); no = np.zeros(len(m2.vertices) * 3, np.float32); m2.vertices.foreach_get('normal', no); no = no.reshape(-1, 3)
    uu = np.zeros(len(m2.loops) * 2, np.float32); m2.uv_layers[0].data.foreach_get('uv', uu); uu = uu.reshape(-1, 2)
    gi = {g.index: int(g.name) for g in ob.vertex_groups}; W = np.zeros((len(m2.vertices), len(ordn)), np.float32); col_ = {a: i for i, a in enumerate(ordn)}
    for v in m2.vertices:
        for g in v.groups: W[v.index, col_[gi[g.group]]] = g.weight
    clave = np.c_[vi[lo], np.round(uu[lo] * 8192)]; _, prim, inv = np.unique(clave, axis=0, return_index=True, return_inverse=True); l0 = lo[prim]; vv = vi[l0]; W = W[vv]
    idx = np.argsort(-W, axis=1)[:, :4]; w4 = np.take_along_axis(W, idx, 1); w4[w4.sum(1) < 1e-6, 0] = 1; w4 = w4 / w4.sum(1, keepdims=True)
    bpy.data.objects.remove(ob)
    return dict(v=co[vv], n=no[vv], uv=uu[l0], f=inv.reshape(-1, 3).astype(np.uint32), idx=idx, w4=w4)

class D_: pass
D = D_(); D.nombre = ID; D.orden = [nom[a] for a in ordn]; D.huesos = {nom[a]: (jpos[a].astype(float), (nom[pj[a]] if a in pj and util[pj[a]] else None)) for a in ordn}
m = diezma(TRIS); print('malla', len(m['f']), 'triángulos')
dlib.glb(os.path.join(SAL, ID + '.glb'), D, [dict(nombre=ID, v=m['v'], n=m['n'], uv=m['uv'], tan=None, f=m['f'], joints=(D.orden, m['idx'], m['w4']))], extra=dict(cadera=CADERA))

# ---------- texturas: color, normal y orm (oclusión, rugosidad, metal) en tira por material ----------
if 'sintex' not in sys.argv:
    W_ = RES * len(mats); col = Image.new('RGBA', (W_, RES), (128, 128, 128, 255)); nor = Image.new('RGBA', (W_, RES), (128, 128, 255, 255)); orm = Image.new('RGBA', (W_, RES), (255, 205, 0, 255))
    T_ = d.get('textures', [])
    for k, mi in enumerate(mats):
        mt = d['materials'][mi]; pb = mt.get('pbrMetallicRoughness', {}); sg = mt.get('extensions', {}).get('KHR_materials_pbrSpecularGlossiness', {})
        tc = pb.get('baseColorTexture') or sg.get('diffuseTexture'); tn = mt.get('normalTexture'); to = mt.get('occlusionTexture'); tr = pb.get('metallicRoughnessTexture')
        if tc: col.paste(imagen(T_[tc['index']]['source']).convert('RGBA').resize((RES, RES), Image.LANCZOS), (k * RES, 0))
        else: f = pb.get('baseColorFactor', [.5, .5, .5, 1]); col.paste(Image.new('RGBA', (RES, RES), tuple(int(255 * x ** (1 / 2.2)) for x in f[:3]) + (255,)), (k * RES, 0))
        if tn: nor.paste(imagen(T_[tn['index']]['source']).convert('RGBA').resize((RES, RES), Image.LANCZOS), (k * RES, 0))
        o = np.full((RES, RES, 4), (255, 205, 0, 255), np.uint8)
        if to: o[..., 0] = np.asarray(imagen(T_[to['index']]['source']).convert('RGB').resize((RES, RES), Image.LANCZOS))[..., 0]
        if tr: o[..., 1] = np.maximum(110, np.asarray(imagen(T_[tr['index']]['source']).convert('RGB').resize((RES, RES), Image.LANCZOS))[..., 1])
        orm.paste(Image.fromarray(o, 'RGBA'), (k * RES, 0))
    a = np.asarray(col).copy(); a[..., 3] = 255; Image.fromarray(a, 'RGBA').save(os.path.join(SAL, ID + '_color.png')); a = np.asarray(nor).copy(); a[..., 3] = 255; Image.fromarray(a, 'RGBA').save(os.path.join(SAL, ID + '_normal.png')); orm.save(os.path.join(SAL, ID + '_orm.png'))
print('listo')
