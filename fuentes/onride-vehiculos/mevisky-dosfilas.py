#!/usr/bin/env python3
"""MEVI SKY v52.3 · segunda fila de asientos (Josep, 13-12: «todos los vehículos deben tener 2 filas»).

Parte del vehiculo.glb de la v52.2 (dos plazas lado a lado, motor pegado a los respaldos) y lo reordena SIN volver a hornear: se reutilizan el atlas y las UV,
asi que color/normal/orm/emis .ktx2 no cambian. Hace falta numpy y scipy. (Formas del GLB: x derecha, y arriba, -z delante; el guion Blender usa y delante, z arriba.)

  - la bañera se alarga 0,80 m por detras de los respaldos (el tramo de ancho constante se estira, la cola se desplaza entera): borda, franja y suelo van con ella;
  - la segunda fila es copia de la primera (carcasa, cojin, respaldo, reposacabezas, costuras y base), 0,76 m mas atras, y deja libre la base del mastil;
  - motor, bancada, helice (nodo) y el tren trasero (ruedas, carenados, patas) viajan con la cola (el tren, la mitad: 0,40 m);
  - primera fila, mastil, trapecio, ala, parabrisas, morro, los puntos ojo/mevi/agarre y la cabina por delante de los respaldos no se tocan.

uso: python3 mevisky-dosfilas.py <entrada.glb> <salida.glb>
"""
import sys, importlib.util
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import os
_s = importlib.util.spec_from_file_location('md', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'madmine-dosfilas.py')); md = importlib.util.module_from_spec(_s); _s.loader.exec_module(md)
load, acc, save = md.load, md.acc, md.save

S = .80          # cuanto se alarga la cola
SW = .40         # lo que se mueve el tren trasero
DZ2 = .76        # separacion entre filas
ZA, ZB = .46, .54    # tramo de ancho constante que se estira


def fz(z):
    z = np.asarray(z, dtype=np.float64); o = z.copy()
    m = (z > ZA) & (z < ZB); o[m] = ZA + (z[m] - ZA) * ((ZB + S - ZA) / (ZB - ZA))
    m = z >= ZB; o[m] = z[m] + S
    return o


def fsuelo(z):
    z = np.asarray(z, dtype=np.float64); o = z.copy(); m = z > .3; k = (1.37 - .3) / (.62 - .3); o[m] = .3 + (z[m] - .3) * k
    return o


def main(ent, sal):
    J, B = load(ent); nodos = {n['name']: n for n in J['nodes']}
    prim = J['meshes'][nodos['mevisky']['mesh']]['primitives'][0]; ia = prim['attributes']; ii = prim['indices']
    P = acc(J, B, ia['POSITION']).astype(np.float64); N = acc(J, B, ia['NORMAL']); UV = acc(J, B, ia['TEXCOORD_0']); I = acc(J, B, ii).ravel().astype(np.int64).reshape(-1, 3)
    u, inv = np.unique(np.round(P, 4), axis=0, return_inverse=True); inv = inv.ravel()
    e = np.concatenate([inv[I[:, [0, 1]]], inv[I[:, [1, 2]]]]); g = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(u), len(u)))
    nc, lab = connected_components(g, directed=False); lab = lab[inv]; tl = lab[I[:, 0]]
    lo = np.array([P[lab == c].min(0) for c in range(nc)]); hi = np.array([P[lab == c].max(0) for c in range(nc)]); ntri = np.bincount(tl, minlength=nc)
    print('componentes', nc)
    cs = range(nc)
    # primera fila: todo lo que cabe en la caja de los asientos (carcasas, cojines, reposacabezas, costuras y la base)
    SEAT = {c for c in cs if lo[c, 0] > -.56 and hi[c, 0] < .56 and lo[c, 1] > -.90 and hi[c, 1] < -.05 and lo[c, 2] > -.12 and hi[c, 2] < .62}
    CASCO = {c for c in cs if (ntri[c] == 1764) or (ntri[c] == 348 and hi[c, 2] > .9) or (ntri[c] == 46 and hi[c, 2] > .85)}
    SUELO = {c for c in cs if ntri[c] == 308 and abs(hi[c, 2] - .62) < .02 and abs(lo[c, 1] + .88) < .02}
    MOTOR = {c for c in cs if lo[c, 2] > .58 and hi[c, 2] > .8 and lo[c, 1] > -.7 and abs(lo[c, 0]) < .4 and c not in SEAT and c not in CASCO and c not in SUELO and abs(hi[c, 1] - 1.53) > .1 and ntri[c] != 28 or (ntri[c] == 28 and abs(hi[c, 0]) < .1)}
    RUEDA = {c for c in cs if lo[c, 1] < -.85 and abs(lo[c, 0]) > .38 and lo[c, 2] > -.15 and hi[c, 2] < .85 and c not in SEAT}
    print('asientos', sorted(SEAT), '\ncasco', sorted(CASCO), '\nsuelo', sorted(SUELO), '\nmotor', sorted(MOTOR), '\nruedas', sorted(RUEDA))
    newP = P.copy()
    for c in CASCO: m = lab == c; newP[m, 2] = fz(P[m, 2])
    for c in SUELO: m = lab == c; newP[m, 2] = fsuelo(P[m, 2])
    for c in MOTOR: newP[lab == c, 2] += S
    for c in RUEDA: newP[lab == c, 2] += SW
    # segunda fila
    vidx = np.where(np.isin(lab, list(SEAT)))[0]; remap = -np.ones(len(P), np.int64); remap[vidx] = np.arange(len(vidx)) + len(P)
    I2 = remap[I[np.isin(tl, list(SEAT))]]; P2 = P[vidx].copy(); P2[:, 2] += DZ2
    allP = np.vstack([newP, P2]); allN = np.vstack([N, N[vidx]]); allUV = np.vstack([UV, UV[vidx]]); allI = np.vstack([I, I2])
    arrs = {i: acc(J, B, i) for i in range(len(J['accessors']))}
    arrs[ia['POSITION']] = allP.astype(np.float32); arrs[ia['NORMAL']] = allN.astype(np.float32); arrs[ia['TEXCOORD_0']] = allUV.astype(np.float32)
    arrs[ii] = allI.astype(np.uint32).ravel().reshape(-1, 1); J['accessors'][ii]['componentType'] = 5125
    t = nodos['helice']['translation']; nodos['helice']['translation'] = [t[0], t[1], t[2] + S]
    save(sal, J, arrs)
    print('triangulos', len(allI), 'vertices', len(allP))


if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
