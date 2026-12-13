#!/usr/bin/env python3
"""MADMINE v52.3 · dos filas de asientos (Josep, 13-12).

Parte del vehiculo.glb de la v52.2 (un solo banco, muy atras respecto a los ojos y 1,22 m de frontal vacio por delante) y lo reordena SIN volver a hornear: se reutilizan
el atlas y las UV, asi que color/normal/orm/emis .ktx2 no cambian. Hace falta numpy y scipy.

  - el frontal y todo lo de delante se acerca 0,50 m a los ojos (el tramo alto de los costados se queda en un tocon de 22 cm; el eje delantero y sus ballestas viajan con el frontal);
  - el tramo trasero se alarga 0,35 m (los costados se estiran) y el arcon trasero se quita: en su sitio va la segunda fila (copia del banco, con sus cojines de capitone);
  - la primera fila, la barra, las bisagras, el origen (ojos), los puntos ojo/mevi/agarre y el asa de Mevi no se tocan.

uso: python3 madmine-dosfilas.py <entrada.glb> <salida.glb>
"""
import sys, json, struct
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

SF = .50      # lo que se acerca el frontal
SR = .35      # lo que se alarga la trasera
DZ2 = .66     # separacion entre filas
Z_BAND = (-1.10, -.50)   # tramo delantero que se comprime
Z_R0, Z_R1 = .02, .95    # tramo trasero que se estira


def fz(z):
    z = np.asarray(z, dtype=np.float64)
    o = z.copy()
    m = z <= Z_BAND[0]; o[m] = z[m] + SF
    m = (z > Z_BAND[0]) & (z < Z_BAND[1]); o[m] = (Z_BAND[0] + SF) + (z[m] - Z_BAND[0]) * ((Z_BAND[1] - Z_BAND[0] - SF) / (Z_BAND[1] - Z_BAND[0]))
    k = (Z_R1 + SR - Z_R0) / (Z_R1 - Z_R0)
    m = (z > Z_R0) & (z < Z_R1); o[m] = Z_R0 + (z[m] - Z_R0) * k
    m = z >= Z_R1; o[m] = z[m] + SR
    return o


def load(p):
    b = open(p, 'rb').read(); L = struct.unpack('<I', b[8:12])[0]; o = 12; J = BIN = None
    while o < L:
        cl, ct = struct.unpack('<II', b[o:o + 8]); d = b[o + 8:o + 8 + cl]; o += 8 + cl
        if ct == 0x4E4F534A: J = json.loads(d)
        elif ct == 0x004E4942: BIN = d
    return J, BIN


DT = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def acc(J, B, i):
    a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]; n = NC[a['type']]; dt = DT[a['componentType']]
    return np.frombuffer(B, dtype=dt, count=a['count'] * n, offset=bv.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], n).copy()


def save(p, J, arrs):
    """arrs: {indice de accessor: ndarray}; reescribe todo el buffer"""
    out = bytearray(); bvs = []; accs = []
    for i, a in enumerate(J['accessors']):
        arr = arrs[i]; raw = arr.tobytes(); pad = (-len(out)) % 4; out += b'\0' * pad
        bvs.append({'buffer': 0, 'byteOffset': len(out), 'byteLength': len(raw), 'target': 34963 if a['type'] == 'SCALAR' else 34962}); out += raw
        na = {k: v for k, v in a.items() if k not in ('min', 'max')}; na['bufferView'] = i; na['count'] = int(arr.shape[0]); na.pop('byteOffset', None)
        if a['type'] == 'VEC3' and a['componentType'] == 5126 and 'min' in a:
            na['min'] = arr.min(0).tolist(); na['max'] = arr.max(0).tolist()
        accs.append(na)
    J['accessors'] = accs; J['bufferViews'] = bvs; J['buffers'] = [{'byteLength': len(out)}]
    js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * ((-len(js)) % 4); out += b'\0' * ((-len(out)) % 4)
    tot = 12 + 8 + len(js) + 8 + len(out)
    open(p, 'wb').write(struct.pack('<III', 0x46546C67, 2, tot) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + bytes(out))


def main(ent, sal):
    J, B = load(ent)
    nodos = {n['name']: n for n in J['nodes']}
    prim = J['meshes'][nodos['madmine']['mesh']]['primitives'][0]
    ia = {k: v for k, v in prim['attributes'].items()}; ii = prim['indices']
    P = acc(J, B, ia['POSITION']).astype(np.float64); N = acc(J, B, ia['NORMAL']); UV = acc(J, B, ia['TEXCOORD_0']); I = acc(J, B, ii).ravel().astype(np.int64).reshape(-1, 3)
    # componentes conexas (vertices soldados por posicion)
    u, inv = np.unique(np.round(P, 4), axis=0, return_inverse=True); inv = inv.ravel()
    e = np.concatenate([inv[I[:, [0, 1]]], inv[I[:, [1, 2]]]]); g = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(u), len(u)))
    nc, lab = connected_components(g, directed=False); lab = lab[inv]; tl = lab[I[:, 0]]
    ntri = np.bincount(tl, minlength=nc)
    lo = np.array([P[lab == c].min(0) for c in range(nc)]); hi = np.array([P[lab == c].max(0) for c in range(nc)])
    zc = (lo[:, 2] + hi[:, 2]) / 2; xc = (lo[:, 0] + hi[:, 0]) / 2; yc = (lo[:, 1] + hi[:, 1]) / 2
    print('componentes', nc, 'triangulos', len(I))

    def idx(f): return [c for c in range(nc) if f(c)]
    # ---- grupos
    LARGO = set(idx(lambda c: hi[c, 2] - lo[c, 2] > .40 and ntri[c] in (108, 940, 100) and not (lo[c, 1] > -.84 and hi[c, 2] > .5 and lo[c, 2] > .5)))  # tablones de costado y suelo, largueros, angulares y marcos
    TUBO = {c for c in range(nc) if ntri[c] == 876}                      # tubo_puerta (se arregla aparte)
    # arcon: tapa (3 tablones y 2 flejes largos), frente (3 tablones), placas y remaches de la tapa
    def arcon(c):
        w = hi[c, 0] - lo[c, 0]; dzz = hi[c, 2] - lo[c, 2]; dyy = hi[c, 1] - lo[c, 1]
        if ntri[c] == 108 and 1.1 < w < 1.3 and hi[c, 1] < -.27 and .1 < dzz < .2 and lo[c, 2] > .5 and hi[c, 2] < .96: return True          # tapa (3 tablones)
        if ntri[c] == 108 and 1.1 < w < 1.2 and dzz < .05 and .56 < zc[c] < .64 and lo[c, 1] > -.86 and hi[c, 1] < -.29: return True          # frente (3 tablones)
        if w < .1 and abs(abs(xc[c]) - .42) < .03 and lo[c, 2] > .5 and hi[c, 2] < .965 and (dyy > .05 or yc[c] < -.255) and yc[c] < -.255: return True  # flejes, placas y remaches de la tapa
        return False
    ARCON = {c for c in range(nc) if arcon(c)}
    print('arcon', sorted(ARCON))
    BIS = {c for c in range(nc) if ntri[c] == 164 and abs(abs(xc[c]) - .585) < .03 and -.65 < zc[c] < -.55}   # bisagras de la barra
    # banco de la primera fila
    BAN = set()
    for c in range(nc):
        if not (-.13 < lo[c, 2] and hi[c, 2] < .66 and lo[c, 1] > -.86 and hi[c, 1] < -.05 and hi[c, 0] - lo[c, 0] < 1.3): continue
        if ntri[c] == 768 and hi[c, 0] - lo[c, 0] > .5: BAN.add(c)         # cojines del asiento y respaldo
        elif ntri[c] == 108 and hi[c, 0] - lo[c, 0] > 1.15 and hi[c, 2] - lo[c, 2] > .5: BAN.add(c)       # tapa del banco
        elif ntri[c] == 108 and hi[c, 0] - lo[c, 0] > 1.15 and hi[c, 2] - lo[c, 2] < .06 and hi[c, 1] < -.79: BAN.add(c)  # frente del banco
    ALZA = {c for c in range(nc) if ntri[c] in (676, 140) and -.5 < xc[c] < -.05 and -.1 < zc[c] < .25 and lo[c, 1] > -.7}
    ALZA |= {c for c in range(nc) if ntri[c] == 768 and -.5 < xc[c] < -.05 and hi[c, 2] < .25 and lo[c, 1] > -.72 and c not in BAN}
    for c in range(nc):
        if c in BAN or c in ALZA: continue
        # remaches de la parte delantera del banco, boton de capitone, poste central
        if ntri[c] == 35 and -.14 < lo[c, 2] and hi[c, 2] < .46 and abs(xc[c]) < .5 and -.84 < yc[c] < -.2 and (abs(abs(xc[c]) - .425) < .02 or abs(abs(xc[c]) - .275) < .02 or abs(abs(xc[c]) - .125) < .02 or abs(abs(xc[c]) - .5) < .02 or abs(abs(xc[c]) - .02) < .02): BAN.add(c)
        if ntri[c] == 108 and abs(xc[c]) < .03 and -.13 < lo[c, 2] and hi[c, 2] < -.05 and lo[c, 1] > -.86: BAN.add(c)
    TABLA = {c for c in range(nc) if (ntri[c] == 108 and hi[c, 0] - lo[c, 0] > 1.1 and .45 < lo[c, 2] < .5 and hi[c, 2] < .64 and hi[c, 1] > -.2) or ntri[c] == 36}
    print('banco', len(BAN), 'alza', len(ALZA), 'tabla', sorted(TABLA))
    FIJO = BAN | ALZA | TABLA | BIS
    # ---- frontal mas bajo: se quita el tablon alto, y la chapa de remate, el asa interior y los remaches bajan 19 cm; las tiras interiores se acortan
    FRE_TOP = {c for c in range(nc) if ntri[c] == 108 and -1.26 < zc[c] < -1.18 and hi[c, 0] - lo[c, 0] > 1.2 and abs(lo[c, 1] + .46) < .02 and abs(hi[c, 1] + .27) < .02}
    FRE_BAJA = {c for c in range(nc) if -1.26 < zc[c] < -1.1 and abs(xc[c]) < .6 and ((ntri[c] == 108 and hi[c, 0] - lo[c, 0] > 1.3 and abs(yc[c] + .255) < .02) or (ntri[c] == 35 and abs(yc[c] + .24) < .02) or (ntri[c] == 316 and hi[c, 1] > -.25 and lo[c, 1] > -.35) or (ntri[c] == 140 and lo[c, 1] > -.35 and hi[c, 1] < -.2 and abs(abs(xc[c]) - .5) < .04))}
    FRE_TIRA = {c for c in range(nc) if ntri[c] == 108 and -1.26 < zc[c] < -1.1 and abs(abs(xc[c]) - .22) < .02 and hi[c, 1] > -.3}
    print('frontal', sorted(FRE_TOP), sorted(FRE_BAJA), sorted(FRE_TIRA))
    # ---- desplazamientos
    dz = np.zeros(nc); vtx = set()
    for c in range(nc):
        if c in FIJO or c in ARCON or c in FRE_TOP: continue
        if c in LARGO or c in TUBO: vtx.add(c); continue
        if ntri[c] != 35 and hi[c, 1] <= -.83 and -1.12 <= zc[c] <= -.45 and lo[c, 1] < -.84: dz[c] = SF; continue         # tren delantero
        if ntri[c] != 35 and hi[c, 1] <= -.83 and .2 <= zc[c] < .95 and lo[c, 1] < -.84 and not (hi[c, 2] - lo[c, 2] > .9): dz[c] = SR - .05; continue   # tren trasero
        dz[c] = float(fz(zc[c])) - zc[c]
    newP = P.copy(); keep = np.ones(len(I), bool)
    for c in range(nc):
        vm = lab == c
        if c in vtx:
            if c in TUBO:   # el tubo de la puerta: solo se acerca su pata delantera
                z = P[vm, 2]; t = np.clip((-.5 - z) / .26, 0, 1); newP[vm, 2] = z + .12 * t
            else: newP[vm, 2] = fz(P[vm, 2])
        else: newP[vm, 2] = P[vm, 2] + dz[c]
    for c in ARCON | FRE_TOP: keep &= tl != c
    for c in FRE_BAJA: newP[lab == c, 1] -= .19
    for c in FRE_TIRA:
        vm = lab == c; newP[vm, 1] = np.minimum(newP[vm, 1], -.45)
    # ---- segunda fila: copia del banco, con su tabla de respaldo y su remate
    # los cojines de la izquierda llevan hornada la sombra del alza de Mevi: la fila de atras usa los de la derecha, espejados
    cen = {c for c in BAN if abs(xc[c]) < .1} | TABLA; der = {c for c in BAN if xc[c] >= .1}
    partes = []   # (indices de vertices, indices de triangulos, espejo)
    P2s = []; N2s = []; U2s = []; I2s = []; base = len(P)
    for cop, esp in ((cen, False), (der, False), (der, True)):
        vidx = np.where(np.isin(lab, list(cop)))[0]; remap = -np.ones(len(P), np.int64); remap[vidx] = np.arange(len(vidx)) + base
        I_ = remap[I[np.isin(tl, list(cop))]]; Pc = P[vidx].copy(); Nc = N[vidx].copy(); Pc[:, 2] += DZ2
        if esp: Pc[:, 0] = -Pc[:, 0]; Nc[:, 0] = -Nc[:, 0]; I_ = I_[:, ::-1]
        P2s.append(Pc); N2s.append(Nc); U2s.append(UV[vidx]); I2s.append(I_); base += len(vidx)
    P2 = np.vstack(P2s); N2 = np.vstack(N2s); UV2 = np.vstack(U2s); I2 = np.vstack(I2s)
    # ---- salida
    allP = np.vstack([newP, P2]); allN = np.vstack([N, N2]); allUV = np.vstack([UV, UV2]); allI = np.vstack([I[keep], I2])
    used = np.unique(allI.ravel()); rm = -np.ones(len(allP), np.int64); rm[used] = np.arange(len(used))
    arrs = {i: acc(J, B, i) for i in range(len(J['accessors']))}
    arrs[ia['POSITION']] = allP[used].astype(np.float32); arrs[ia['NORMAL']] = allN[used].astype(np.float32); arrs[ia['TEXCOORD_0']] = allUV[used].astype(np.float32)
    arrs[ii] = rm[allI].astype(np.uint32).ravel().reshape(-1, 1)
    J['accessors'][ii]['componentType'] = 5125
    # nodos: ruedas, farol, focos
    def mov(nom, d):
        t = nodos[nom]['translation']; nodos[nom]['translation'] = [t[0], t[1], t[2] + d]
    for nm in ('rueda0', 'rueda1'): mov(nm, SF)
    for nm in ('rueda2', 'rueda3'): mov(nm, SR - .05)
    for nm in ('farol', 'llama_farol', 'foco_i', 'foco_d'): mov(nm, SF)
    save(sal, J, arrs)
    print('triangulos', len(allI), 'vertices', len(used))


if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
