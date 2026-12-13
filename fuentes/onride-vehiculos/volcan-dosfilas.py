#!/usr/bin/env python3
"""VULKAN v52.3 · dos filas de asientos (Josep, 13-12): «todos los vehículos deben tener 2 filas».

Parte del vehiculo.glb de la v52.2 (banco único y, detrás, un arcón de carga con cocos, aro de cuerda y una mata) y lo reordena SIN volver a hornear: se reutilizan el atlas y las UV,
así que color/normal/orm/emis .ktx2 no cambian. Mismo método que madmine-dosfilas.py (aquí se importan sus utilidades de GLB). Hace falta numpy y scipy.

  - se quitan el arcón de carga (cocos, aro, mata y su suelo de tablas) y el mamparo de detrás del banco;
  - los costados, el suelo, los guardabarros, el techo y su caballete se alargan por detrás (estiran el tramo z 0,50…1,00 y desplazan lo de atrás), y el tren trasero y las ruedas 2 y 3 viajan con la trasera;
  - la segunda fila es copia del banco (cojines de la derecha, espejados para el lado izquierdo, respaldo, tapa y remates) 0,62 m detrás, con el alza de Mevi en su lado izquierdo;
  - la primera fila, la barra, el origen (ojos), los puntos ojo/mevi/agarre y todo lo de delante del banco no se tocan.
Añade los vacíos agarre2 y agarre_mevi2: dónde agarra quien viaja en 2.ª fila, medidos desde SU ojo (el respaldo de la 1.ª y el asidero de su alza).

uso: python3 volcan-dosfilas.py <entrada.glb> <salida.glb>
"""
import sys, os, importlib.util
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'madmine-dosfilas.py')
_s = importlib.util.spec_from_file_location('md', _p); md = importlib.util.module_from_spec(_s); _s.loader.exec_module(md)

DZ = .62          # separación entre filas
SR = .30          # lo que se alarga la trasera
Z0, Z1 = .50, 1.00   # tramo trasero que se estira (los del tramo siguen a lo de detrás)
Z0P = .58         # lo pequeño (remaches, ataduras) solo se mueve si está detrás de esta z
BOG = SR * .6     # el tren trasero y las ruedas 2/3 se desplazan esto


def fz(z):
    z = np.asarray(z, dtype=np.float64); o = z.copy()
    k = (Z1 + SR - Z0) / (Z1 - Z0)
    m = (z > Z0) & (z < Z1); o[m] = Z0 + (z[m] - Z0) * k
    m = z >= Z1; o[m] = z[m] + SR
    return o


def main(ent, sal):
    J, B = md.load(ent)
    nodos = {n['name']: n for n in J['nodes']}
    prim = J['meshes'][nodos['volcan']['mesh']]['primitives'][0]
    ia = dict(prim['attributes']); ii = prim['indices']
    P = md.acc(J, B, ia['POSITION']).astype(np.float64); N = md.acc(J, B, ia['NORMAL']); UV = md.acc(J, B, ia['TEXCOORD_0']); I = md.acc(J, B, ii).ravel().astype(np.int64).reshape(-1, 3)
    u, inv = np.unique(np.round(P, 4), axis=0, return_inverse=True); inv = inv.ravel()
    e = np.concatenate([inv[I[:, [0, 1]]], inv[I[:, [1, 2]]]]); g = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(u), len(u)))
    nc, lab = connected_components(g, directed=False); lab = lab[inv]; tl = lab[I[:, 0]]
    ntri = np.bincount(tl, minlength=nc)
    lo = np.array([P[lab == c].min(0) for c in range(nc)]); hi = np.array([P[lab == c].max(0) for c in range(nc)])
    ctr = (lo + hi) / 2; xc, yc, zc = ctr[:, 0], ctr[:, 1], ctr[:, 2]
    print('componentes', nc, 'triangulos', len(I))

    def sel(f): return {c for c in range(nc) if f(c)}
    ax = lambda c: abs(xc[c])
    # ---- lo que se quita: cocos (224), aro de cuerda (308), mata (20) y suelo de tablas del arcón (44, y -0,5)
    COCOS = sel(lambda c: ntri[c] == 224 and lo[c, 2] > .6 and hi[c, 1] < -.3)
    ARO = sel(lambda c: ntri[c] == 308 and lo[c, 2] > .6 and hi[c, 1] < -.3)
    MATA = sel(lambda c: ntri[c] == 20 and lo[c, 2] > .8 and lo[c, 1] > -.5 and hi[c, 1] < -.25)
    SUELO = sel(lambda c: ntri[c] == 44 and hi[c, 0] - lo[c, 0] > 1.0 and -.52 < lo[c, 1] and hi[c, 1] < -.45 and lo[c, 2] > .4)
    print('cocos', sorted(COCOS), 'aro', sorted(ARO), 'mata', len(MATA), 'suelo', sorted(SUELO))
    QUITA = COCOS | ARO | MATA | SUELO
    # ---- banco de la 1.ª fila: lo que se copia
    DER = sel(lambda c: ntri[c] == 768 and xc[c] > .1 and lo[c, 2] > -.12 and hi[c, 2] < .6 and lo[c, 1] > -.85 and hi[c, 1] < -.1) | sel(lambda c: ntri[c] == 668 and lo[c, 0] > -.01 and hi[c, 2] < .6 and lo[c, 2] > .3 and hi[c, 1] < -.05)
    LLANO = sel(lambda c: (ntri[c] == 108 and hi[c, 0] - lo[c, 0] > 1.0 and -.86 < lo[c, 1] and hi[c, 1] < -.77 and -.1 < lo[c, 2] and hi[c, 2] < .45)       # tapa del banco
                or (ntri[c] == 376 and abs(xc[c]) < .05 and lo[c, 2] > -.1 and hi[c, 2] < .45)                                                              # poste central
                or (ntri[c] == 188 and ax(c) > .48 and lo[c, 2] > -.1 and hi[c, 2] < .45 and lo[c, 1] > -.8)                                                 # costados del banco
                or (ntri[c] == 120 and ax(c) < .06 and .4 < lo[c, 2] and hi[c, 2] < .6 and lo[c, 1] > -.7))                                                  # ataduras del respaldo central
    ALZA = sel(lambda c: ntri[c] in (676, 768, 140) and -.5 < xc[c] < -.05 and -.12 < lo[c, 2] and hi[c, 2] < .3 and lo[c, 1] > -.72 and c not in DER)
    print('banco der', sorted(DER), 'llano', sorted(LLANO), 'alza', sorted(ALZA))
    FIJO = DER | LLANO | ALZA
    # los pilares del medio, el larguero del techo sobre ellos y los restos del banco no se mueven
    PILAR = sel(lambda c: ntri[c] == 336 and .46 < lo[c, 2] and hi[c, 2] < .56) | sel(lambda c: ntri[c] == 536 and hi[c, 1] > .3 and .46 < lo[c, 2] and hi[c, 2] < .56)
    print('pilares', sorted(PILAR))
    # ---- desplazamientos
    dz = np.zeros(nc); vtx = set()
    for c in range(nc):
        if c in QUITA or c in FIJO or c in PILAR: continue
        ext = hi[c, 2] - lo[c, 2]
        if hi[c, 1] <= -.87 and .4 < zc[c] < .95 and ext < .5: dz[c] = BOG; continue       # tren trasero (bogie, llantas de raíl)
        if ext > .3 and hi[c, 2] > Z0 + .15: vtx.add(c); continue                          # costados, suelo, guardabarros, techo, caballete
        if zc[c] > Z0P: dz[c] = float(fz(zc[c])) - zc[c]
    newP = P.copy()
    for c in range(nc):
        vm = lab == c
        if c in vtx: newP[vm, 2] = fz(P[vm, 2])
        else: newP[vm, 2] = P[vm, 2] + dz[c]
    keep = np.ones(len(I), bool)
    for c in QUITA: keep &= tl != c
    # ---- segunda fila
    P2s = []; N2s = []; U2s = []; I2s = []; base = len(P)
    for cop, esp, d in ((DER | LLANO, False, DZ), (DER, True, DZ), (ALZA, False, DZ)):
        vidx = np.where(np.isin(lab, list(cop)))[0]; remap = -np.ones(len(P), np.int64); remap[vidx] = np.arange(len(vidx)) + base
        I_ = remap[I[np.isin(tl, list(cop))]]; Pc = P[vidx].copy(); Nc = N[vidx].copy(); Pc[:, 2] += d
        if esp: Pc[:, 0] = -Pc[:, 0]; Nc[:, 0] = -Nc[:, 0]; I_ = I_[:, ::-1]
        P2s.append(Pc); N2s.append(Nc); U2s.append(UV[vidx]); I2s.append(I_); base += len(vidx)
    allP = np.vstack([newP] + P2s); allN = np.vstack([N] + N2s); allUV = np.vstack([UV] + U2s); allI = np.vstack([I[keep]] + I2s)
    used = np.unique(allI.ravel()); rm = -np.ones(len(allP), np.int64); rm[used] = np.arange(len(used))
    arrs = {i: md.acc(J, B, i) for i in range(len(J['accessors']))}
    arrs[ia['POSITION']] = allP[used].astype(np.float32); arrs[ia['NORMAL']] = allN[used].astype(np.float32); arrs[ia['TEXCOORD_0']] = allUV[used].astype(np.float32)
    arrs[ii] = rm[allI].astype(np.uint32).ravel().reshape(-1, 1)
    J['accessors'][ii]['componentType'] = 5125
    # nodos: ruedas traseras con el tren; nuevos vacíos de agarre para la 2.ª fila (medidos desde el ojo de esa fila)
    for nm in ('rueda2', 'rueda3'):
        t = nodos[nm]['translation']; nodos[nm]['translation'] = [t[0], t[1], t[2] + BOG]
    J['nodes'].append({'name': 'agarre2', 'translation': [0, -.22, -.14]})              # el respaldo de la 1.ª fila, a mano
    J['nodes'].append({'name': 'agarre_mevi2', 'translation': [-.27, -.43, -.09]})     # el asidero en arco de su alza (copiado con ella: queda donde el de la 1.ª fila)
    J['scenes'][0]['nodes'] += [len(J['nodes']) - 2, len(J['nodes']) - 1]
    md.save(sal, J, arrs)
    print('triangulos', len(allI), 'vertices', len(used))


if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
