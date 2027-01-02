#!/usr/bin/env python3
"""Rig procedural para los GLB de Chapala (mallas Hunyuan3D SIN esqueleto).

Añade a la malla original (sin tocar posiciones/UV/textura):
- NORMAL (calculadas, suaves)
- JOINTS_0 / WEIGHTS_0: pesos por distancia gaussiana a segmentos óseos,
  suavizados sobre la adyacencia de la malla, top-4 normalizados.
- Esqueleto glTF (nodos + skin + inverseBindMatrices).

Uso: rig.py entrada.glb salida.glb daniel|noam
"""
import struct, json, sys
import numpy as np

def load_glb(path):
    d = open(path, 'rb').read()
    assert d[:4] == b'glTF'
    ln = struct.unpack('<I', d[12:16])[0]
    js = json.loads(d[20:20+ln])
    off = 20 + ln
    cl = struct.unpack('<I', d[off:off+4])[0]
    binb = d[off+8:off+8+cl]
    return js, bytearray(binb)

def acc_array(js, binb, acc_idx, dtype):
    acc = js['accessors'][acc_idx]
    bv = js['bufferViews'][acc['bufferView']]
    off = bv.get('byteOffset', 0) + acc.get('byteOffset', 0)
    return np.frombuffer(bytes(binb), dtype=dtype, count=acc['count']*acc['type_count'] if False else None, offset=off) if False else None

TYPE_N = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
DT = {5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}

def read_acc(js, binb, idx):
    acc = js['accessors'][idx]
    bv = js['bufferViews'][acc['bufferView']]
    off = bv.get('byteOffset',0)+acc.get('byteOffset',0)
    n = TYPE_N[acc['type']]
    arr = np.frombuffer(bytes(binb), dtype=DT[acc['componentType']], count=acc['count']*n, offset=off)
    return arr.reshape(acc['count'], n) if n>1 else arr.copy()

# ---------- esqueleto: (nombre, padre, origen, fin_segmento, sigma) ----------
def skeleton(kind):
    # landmarks medidos sobre la nube de puntos (T/A-pose, frente +Z, altura Y -1..1)
    if kind == 'daniel':
        elbow = (0.350,-0.055,0); wrist = (0.465,-0.210,0); tip = (0.535,-0.275,0)
    else:  # noam
        elbow = (0.345,-0.005,0); wrist = (0.460,-0.150,0); tip = (0.545,-0.230,0)
    def M(p): return (-p[0], p[1], p[2])
    B = []
    def add(name,parent,org,fin,sig): B.append(dict(name=name,parent=parent,org=np.array(org,float),fin=np.array(fin,float),sig=sig))
    add('pelvis',   None,  (0,-0.30,0),      (0,-0.05,0),      0.20)
    add('spine',    0,     (0,-0.05,0),      (0,0.12,0),       0.15)
    add('chest',    1,     (0,0.12,0),       (0,0.32,0),       0.15)
    add('neck',     2,     (0,0.34,0),       (0,0.45,0),       0.075)
    add('head',     3,     (0,0.45,0),       (0,0.85,0),       0.16)
    add('clavicleR',2,     (0.02,0.27,0),    (0.16,0.215,0),   0.07)
    add('upperarmR',5,     (0.16,0.215,0),   elbow,            0.075)
    add('forearmR', 6,     elbow,            wrist,            0.068)
    add('handR',    7,     wrist,            tip,              0.06)
    add('clavicleL',2,     M((0.02,0.27,0)), M((0.16,0.215,0)),0.07)
    add('upperarmL',9,     M((0.16,0.215,0)),M(elbow),         0.075)
    add('forearmL', 10,    M(elbow),         M(wrist),         0.068)
    add('handL',    11,    M(wrist),         M(tip),           0.06)
    add('thighR',   0,     (0.095,-0.32,0),  (0.095,-0.64,0),  0.10)
    add('shinR',    13,    (0.095,-0.64,0),  (0.095,-0.95,0),  0.09)
    add('thighL',   0,     (-0.095,-0.32,0), (-0.095,-0.64,0), 0.10)
    add('shinL',    15,    (-0.095,-0.64,0), (-0.095,-0.95,0), 0.09)
    return B

def seg_dist(p, a, b):
    ab = b-a; t = np.clip(((p-a)@ab)/(ab@ab), 0, 1)
    q = a + np.outer(t, ab)
    return np.linalg.norm(p-q, axis=1)

def main():
    src, dst, kind = sys.argv[1], sys.argv[2], sys.argv[3]
    js, binb = load_glb(src)
    prim = js['meshes'][0]['primitives'][0]
    pos = read_acc(js, binb, prim['attributes']['POSITION']).astype(np.float64)
    idx = read_acc(js, binb, prim['indices']).astype(np.int64).reshape(-1)
    n = len(pos)
    print(f'{kind}: {n} verts, {len(idx)//3} tris')

    # ---- normales suaves ----
    tri = pos[idx.reshape(-1,3)]
    fn = np.cross(tri[:,1]-tri[:,0], tri[:,2]-tri[:,0])
    nrm = np.zeros_like(pos)
    for c in range(3):
        np.add.at(nrm, idx.reshape(-1,3)[:,c], fn)
    nrm /= (np.linalg.norm(nrm,axis=1,keepdims=True)+1e-12)

    # ---- pesos gaussianos por distancia a segmentos ----
    B = skeleton(kind); nb = len(B)
    W = np.zeros((n, nb))
    for i,b in enumerate(B):
        d = seg_dist(pos, b['org'], b['fin'])
        W[:,i] = np.exp(-(d/b['sig'])**2)
    # las piernas solo pelvis/muslo/pierna: evita que el torso robe peso de piernas y viceversa
    # (los gaussianos ya lo hacen por distancia; no se fuerzan cortes duros)

    # ---- suavizado por adyacencia (2 pasadas) ----
    e = idx.reshape(-1,3)
    edges = np.concatenate([e[:,[0,1]],e[:,[1,2]],e[:,[2,0]]])
    src_e, dst_e = edges[:,0], edges[:,1]
    for _ in range(2):
        acc = np.zeros_like(W); cnt = np.zeros(n)
        np.add.at(acc, dst_e, W[src_e]); np.add.at(cnt, dst_e, 1)
        np.add.at(acc, src_e, W[dst_e]); np.add.at(cnt, src_e, 1)
        W = 0.55*W + 0.45*(acc/np.maximum(cnt,1)[:,None])

    # ---- top-4 + normalizar ----
    top = np.argpartition(-W, 4, axis=1)[:, :4]
    tw = np.take_along_axis(W, top, axis=1)
    order = np.argsort(-tw, axis=1)
    top = np.take_along_axis(top, order, axis=1); tw = np.take_along_axis(tw, order, axis=1)
    tw = tw/ tw.sum(axis=1, keepdims=True)
    joints = top.astype(np.uint16)
    weights = tw.astype(np.float32)
    from collections import Counter
    print('  hueso dominante:', Counter(joints[:,0].tolist()).most_common(6))

    # ---- anexar datos al BIN ----
    def pad4():
        while len(binb) % 4: binb.append(0)
    def add_acc(data_bytes, comp, typ, count):
        pad4()
        off = len(binb); binb.extend(data_bytes)
        js['bufferViews'].append(dict(buffer=0, byteOffset=off, byteLength=len(data_bytes)))
        js['accessors'].append(dict(bufferView=len(js['bufferViews'])-1, componentType=comp, type=typ, count=count))
        return len(js['accessors'])-1
    a_nrm = add_acc(nrm.astype('<f4').tobytes(), 5126, 'VEC3', n)
    a_jts = add_acc(joints.astype('<u2').tobytes(), 5123, 'VEC4', n)
    a_wts = add_acc(weights.astype('<f4').tobytes(), 5126, 'VEC4', n)
    # IBM: traslaciones puras -> inversa = traslacion(-origen)
    ibm = np.zeros((nb,4,4), dtype=np.float32)
    for i,b in enumerate(B):
        m = np.eye(4); m[:3,3] = -b['org']; ibm[i] = m.T  # column-major en el buffer
    a_ibm = add_acc(ibm.astype('<f4').tobytes(), 5126, 'MAT4', nb)

    prim['attributes']['NORMAL'] = a_nrm
    prim['attributes']['JOINTS_0'] = a_jts
    prim['attributes']['WEIGHTS_0'] = a_wts

    # ---- nodos óseos ----
    base_node = len(js['nodes'])
    for i,b in enumerate(B):
        par = b['parent']
        t = b['org'] if par is None else b['org'] - B[par]['org']
        node = dict(name=b['name'], translation=[float(t[0]),float(t[1]),float(t[2])])
        kids = [base_node+j for j,x in enumerate(B) if x['parent']==i]
        if kids: node['children'] = kids
        js['nodes'].append(node)
    js['nodes'][0]['skin'] = 0
    js['scenes'][0]['nodes'] = js['scenes'][0]['nodes'] + [base_node]
    js['skins'] = [dict(name='rig-'+kind, joints=[base_node+i for i in range(nb)],
                        inverseBindMatrices=a_ibm, skeleton=base_node)]
    js['buffers'][0]['byteLength'] = len(binb)

    jout = json.dumps(js, separators=(',',':')).encode()
    while len(jout) % 4: jout += b' '
    out = bytearray(b'glTF' + struct.pack('<II', 2, 0))
    body = struct.pack('<I', len(jout)) + b'JSON' + jout + struct.pack('<I', len(binb)) + b'BIN\x00' + bytes(binb)
    out = bytearray(b'glTF' + struct.pack('<II', 2, 12+len(body)) + body)
    open(dst,'wb').write(bytes(out))
    print(f'  -> {dst} ({len(out)/1e6:.1f} MB)')

if __name__ == '__main__':
    main()
