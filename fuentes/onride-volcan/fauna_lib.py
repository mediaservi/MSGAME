# VULKAN · fauna: herramientas comunes para esculpir con campos de distancias (mismo método que tikis.py) y escribir fauna.glb.
# Cada pieza (cuerpo, ala, aleta…) es un nodo con su pivote como traslación: el visor la gira sobre él.
import json, struct, math
import numpy as np
from tikis import smin, smax, ruido, malla

def grid(lo, hi, res):
    lo = np.array(lo, np.float32); n = (np.ceil((np.array(hi, np.float32)-lo)/res)).astype(int)+1
    ax = [lo[i]+np.arange(n[i], dtype=np.float32)*res for i in range(3)]
    X = ax[0][:, None, None]+np.zeros(n, np.float32); Y = ax[1][None, :, None]+np.zeros(n, np.float32); Z = ax[2][None, None, :]+np.zeros(n, np.float32)
    return X, Y, Z, lo, res

def cap(X, Y, Z, a, b, ra, rb=None):
    """Cápsula cónica de a a b (radios ra→rb)."""
    rb = ra if rb is None else rb; a = np.array(a, np.float32); b = np.array(b, np.float32); ba = b-a; L2 = float(ba@ba)+1e-9
    px, py, pz = X-a[0], Y-a[1], Z-a[2]; h = np.clip((px*ba[0]+py*ba[1]+pz*ba[2])/L2, 0, 1)
    return np.sqrt((px-h*ba[0])**2+(py-h*ba[1])**2+(pz-h*ba[2])**2)-(ra+(rb-ra)*h)

def el(X, Y, Z, c, r, rot=(0, 0, 0)):
    """Elipsoide con giro (rx, ry, rz) en radianes."""
    x, y, z = X-c[0], Y-c[1], Z-c[2]
    if rot[2]: cs, sn = math.cos(rot[2]), math.sin(rot[2]); x, y = x*cs+y*sn, -x*sn+y*cs
    if rot[0]: cs, sn = math.cos(rot[0]), math.sin(rot[0]); y, z = y*cs+z*sn, -y*sn+z*cs
    if rot[1]: cs, sn = math.cos(rot[1]), math.sin(rot[1]); x, z = x*cs-z*sn, x*sn+z*cs
    return (np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2)-1)*min(r)

def chain(X, Y, Z, pts, rad, k=.01):
    d = None
    for i in range(len(pts)-1):
        c = cap(X, Y, Z, pts[i], pts[i+1], rad[i], rad[i+1]); d = c if d is None else smin(d, c, k)
    return d

def curva(pts, n=24):
    """Catmull-Rom abierto a través de pts; devuelve n puntos."""
    P = np.array(pts, np.float32); P = np.vstack([2*P[0]-P[1], P, 2*P[-1]-P[-2]]); out = []
    for k in range(n):
        u = k/(n-1)*(len(P)-3); i = min(int(u), len(P)-4); t = u-i; p0, p1, p2, p3 = P[i:i+4]
        out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    return np.array(out)

def tubo(X, Y, Z, pts, r0, r1, n=24, k=.008):
    q = curva(pts, n); rad = np.linspace(r0, r1, n); return chain(X, Y, Z, q, rad, k)

def pieza(nombre, d, lo, res, tris, color, pivote=(0, 0, 0), sem=0):
    """Pasa d a malla y le pone color por vértice: color(v, n, ao) → RGB. La posición queda relativa al pivote."""
    v, n, ao, f = malla(d, lo, res, tris, sem)
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    nc, lab = connected_components(coo_matrix((np.ones(len(f)*3), (np.repeat(f[:, 0], 3), f.ravel())), shape=(len(v), len(v))), directed=False)
    if nc > 1:   # fuera los pedacitos sueltos (puntas finas que el muestreo parte): solo se queda lo grande
        cnt = np.bincount(lab[f[:, 0]], minlength=nc); ok = cnt >= .04*cnt.max(); k = ok[lab[f[:, 0]]]; f = f[k]
        us = np.unique(f); mp = -np.ones(len(v), int); mp[us] = np.arange(len(us)); v, n, ao, f = v[us], n[us], ao[us], mp[f]
    c = np.clip(color(v, n, ao), 0, 1).astype(np.float32); piv = np.array(pivote, np.float32)
    print(' ', nombre, len(v), 'vértices', len(f), 'caras', v.min(0).round(3), v.max(0).round(3))
    return dict(nombre=nombre, V=v-piv, N=n, C=np.concatenate([c, np.ones((len(v), 1), np.float32)], 1), F=f, piv=piv)

def malla_directa(nombre, V, F, color, pivote=(0, 0, 0)):
    """Pieza hecha a mano (hojas, plumas): V, F propios; normales suavizadas por vértice y color(v, n)."""
    V = np.array(V, np.float32); F = np.array(F, np.int32); n = np.zeros_like(V); t = V[F]; fn = np.cross(t[:, 1]-t[:, 0], t[:, 2]-t[:, 0])
    for k in range(3): np.add.at(n, F[:, k], fn)
    n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]; piv = np.array(pivote, np.float32)
    c = np.clip(color(V, n), 0, 1).astype(np.float32)
    return dict(nombre=nombre, V=V-piv, N=n, C=np.concatenate([c, np.ones((len(V), 1), np.float32)], 1), F=F, piv=piv)

def une(nombre, ps, pivote=(0, 0, 0)):
    """Junta varias piezas en una."""
    off = 0; V = []; N = []; C = []; F = []
    for p in ps:
        V.append(p['V']+p['piv']); N.append(p['N']); C.append(p['C']); F.append(p['F']+off); off += len(p['V'])
    piv = np.array(pivote, np.float32)
    return dict(nombre=nombre, V=np.concatenate(V)-piv, N=np.concatenate(N), C=np.concatenate(C), F=np.concatenate(F), piv=piv)

def escribe(piezas, ruta):
    buf = bytearray(); views = []; accs = []; meshes = []; nodes = []
    def mete(a, target=None):
        while len(buf) % 4: buf.append(0)
        views.append(dict(buffer=0, byteOffset=len(buf), byteLength=a.nbytes, **({'target': target} if target else {}))); buf.extend(a.tobytes()); return len(views)-1
    for p in piezas:
        V, N, C, I = p['V'], p['N'], p['C'], p['F']
        n8 = np.zeros((len(N), 4), np.int8); n8[:, :3] = np.clip(np.round(N*127), -127, 127)
        vp = mete(V.astype(np.float32), 34962); vn = mete(n8, 34962); vc = mete((np.clip(C, 0, 1)*255).astype(np.uint8), 34962)
        I = I.astype(np.uint32 if len(V) > 65535 else np.uint16); vi = mete(I.ravel(), 34963); b = len(accs)
        accs += [dict(bufferView=vp, componentType=5126, count=len(V), type='VEC3', min=V.min(0).tolist(), max=V.max(0).tolist()),
                 dict(bufferView=vn, componentType=5120, count=len(V), type='VEC3', normalized=True),
                 dict(bufferView=vc, componentType=5121, count=len(V), type='VEC4', normalized=True),
                 dict(bufferView=vi, componentType=5125 if len(V) > 65535 else 5123, count=I.size, type='SCALAR')]
        views[vn]['byteStride'] = 4
        meshes.append(dict(primitives=[dict(attributes=dict(POSITION=b, NORMAL=b+1, COLOR_0=b+2), indices=b+3)]))
        nd = dict(name=p['nombre'], mesh=len(meshes)-1)
        if np.any(p['piv']): nd['translation'] = [float(x) for x in p['piv']]
        nodes.append(nd)
    J = dict(asset=dict(version='2.0'), extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes, meshes=meshes,
             accessors=accs, bufferViews=views, buffers=[dict(byteLength=len(buf))])
    js = json.dumps(J, separators=(',', ':')).encode(); js += b' '*((4-len(js) % 4) % 4)
    while len(buf) % 4: buf.append(0)
    with open(ruta, 'wb') as fo:
        fo.write(struct.pack('<III', 0x46546C67, 2, 12+8+len(js)+8+len(buf))); fo.write(struct.pack('<II', len(js), 0x4E4F534A)); fo.write(js); fo.write(struct.pack('<II', len(buf), 0x004E4942)); fo.write(bytes(buf))
    return len(buf)

def mezcla(a, b, t): return a*(1-t)[:, None]+b*t[:, None]
def suave(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def ao_c(c, ao, k=.55): return c*(k+(1-k)*ao)[:, None]
