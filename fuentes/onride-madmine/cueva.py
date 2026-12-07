# MADMINE v2 · terreno y mina en un solo campo de distancias: cañón de ida y de vuelta (con repisa alta y viaducto), cerro con galerías,
# pozo en espiral, mundo subterráneo, túnel de salida, sala de la máquina y pozo del ascensor. Sale troceado por tramos (para no dibujar lo que no se ve).
# Uso: python3 cueva.py <carpeta>      (lee ruta.json; escribe mina_raw.glb, campo.npy, campo.json, extra.json)
import json, sys, os, time, numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from skimage import measure
import trimesh, fast_simplification
D = sys.argv[1] if len(sys.argv) > 1 else '.'; RED = float(sys.argv[2]) if len(sys.argv) > 2 else 0.80
T0 = time.time()
R = json.load(open(f'{D}/ruta.json'))
P = np.array(R['P']); U = np.array(R['U']); F = np.array(R['F']); Z = np.array(R['zona']); SU = np.array(R['suelo'])
CC = np.array(R['hall']['c'], float); CR = np.array(R['hall']['r'], float); MAR = R['mar']; MESA = R['mesa']; ASC = R['asc']
RES = 0.75
LO = np.array([-150., -98., -372.]); HI = np.array([96., 64., 76.])
N = np.ceil((HI - LO) / RES).astype(int) + 1
print('rejilla', N, N.prod() / 1e6, 'M')
def ruido(escala, amp, sem, dims=3):
    rng = np.random.default_rng(sem); n = np.maximum(2, (N * RES / escala).astype(int) + 3)
    if dims == 2: n = np.array([n[0], 1, n[2]])
    g = rng.standard_normal(n).astype(np.float32)
    z = ndi.zoom(g, np.array([N[0], 1 if dims == 2 else N[1], N[2]]) / n * 1.0001, order=3)
    return (z[:N[0], :N[1], :N[2]] if dims == 3 else z[:N[0], :1, :N[2]]) * amp
ax = [LO[k] + np.arange(N[k], dtype=np.float32) * RES for k in range(3)]
# ── distancia a la vía (centro 1,9 m por encima del raíl), con el arco del salto
C = P + U * 1.9
extra = []
for e in R['ev']:
    if e['t'] == 'salto':
        a, b = int(e['a'] / R['paso']), int(e['b'] / R['paso'])
        for i in range(a, min(b, len(P))): extra.append(C[i] + U[i] * e['h'] * np.sin(np.pi * (i - a) / max(1, b - a)))
pts = np.vstack([C] + ([np.array(extra)] if extra else []))
idx = np.round((pts - LO) / RES).astype(int)
M = np.ones(N, bool); M[idx[:, 0], idx[:, 1], idx[:, 2]] = False
dT, ind = ndi.distance_transform_edt(M, return_indices=True); dT = dT.astype(np.float32) * RES
lin = np.full(N, -1, np.int32); i0 = idx[:len(P)]; lin[i0[:, 0], i0[:, 1], i0[:, 2]] = np.arange(len(P))
near = lin[ind[0], ind[1], ind[2]]; del ind, lin, M
near = np.where(near < 0, 0, near)
zn = Z[near].astype(np.int8); s_near = near.astype(np.float32) * R['paso']; del near
print('edt', time.time() - T0)
# ── terreno exterior: el suelo sigue lo que pide cada tramo (0 en el cañón de ida, repisa y terraplén en la vuelta) y las paredes suben en estratos
ext = (Z == 0) | (Z == 5); Pe = C[ext]; SUe = SU[ext]
M2 = np.ones((N[0], N[2]), bool); ie = np.round((Pe[:, [0, 2]] - LO[[0, 2]]) / RES).astype(int); M2[ie[:, 0], ie[:, 1]] = False
dxz, i2 = ndi.distance_transform_edt(M2, return_indices=True); dxz = dxz.astype(np.float32) * RES
l2 = np.zeros((N[0], N[2]), np.float32); l2[ie[:, 0], ie[:, 1]] = SUe; gH = l2[i2[0], i2[1]]; gH = ndi.gaussian_filter(gH, 5); del l2, i2
X2, Z2 = np.meshgrid(ax[0], ax[2], indexing='ij')
def sst(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
n2 = ruido(30, 1, 11, 2)[:, 0, :]; n2b = ruido(9, 1, 12, 2)[:, 0, :]; n2c = ruido(60, 1, 13, 2)[:, 0, :]
TOPE = 46 + 5 * n2c
pared = gH + (TOPE - gH) * sst(13 + 4 * n2, 30 + 8 * n2, dxz)
mesa = TOPE * sst(MESA + 5, MESA - 1, Z2)
H = np.maximum(pared, mesa) + 0.9 * n2b + 0.4 * n2
rel = H - gH; rel = np.where(rel > 3, np.floor(rel / 5.2) * 5.2 + np.clip((rel % 5.2) * 2.2, 0, 5.2), rel); H = gH + rel      # terrazas: estratos cada ~5 m
w = sst(6, 12, dxz); H = (gH + 0.2 * n2b) * (1 - w) + H * w                                                                    # junto a la vía, el suelo que toca
agujas = []; r2 = np.random.default_rng(5)
for k in range(900):
    x, z = r2.uniform(LO[0] + 10, HI[0] - 10), r2.uniform(MESA + 8, HI[2] - 6)
    gi, gk = int((x - LO[0]) / RES), int((z - LO[2]) / RES)
    if dxz[gi, gk] > 12 and dxz[gi, gk] < 24 and all((x - a) ** 2 + (z - b) ** 2 > 500 for a, b, _, _, _ in agujas): agujas.append((x, z, r2.uniform(3, 5.5), r2.uniform(16, 30), float(gH[gi, gk])))
    if len(agujas) >= 12: break
print('agujas', len(agujas))
Y = ax[1][None, :, None]
f = (Y - H[:, None, :]).astype(np.float32); f = np.minimum(f, 90.)                                                              # > 0 = aire
X = ax[0][:, None, None]; Zz = ax[2][None, None, :]
for (x, z, r, h, g0) in agujas:
    d = np.sqrt((X - x) ** 2 + (Zz - z) ** 2) - (r * (1 - 0.35 * np.clip((Y - g0) / h, 0, 1))); d = np.where(Y > g0 + h, np.maximum(d, Y - g0 - h), d); f = np.minimum(f, d.astype(np.float32))
del X2, Z2
# ── subterráneo: galerías (radio según la zona), pozo, caverna, sala de la máquina del ascensor
rad = np.where(zn == 1, 3.7 + 0.6 * np.sin(s_near * 0.09), np.where(zn == 2, 4.2, np.where(zn == 3, 5.0, np.where(zn == 4, 3.9, 3.6)))).astype(np.float32)
f_tun = rad - dT
pz = P[Z == 2]; cx, cz = np.median(pz[:, 0]), np.median(pz[:, 2]); y0p, y1p = pz[:, 1].min() - 6, pz[:, 1].max() + 5
f_poz = np.minimum(16.5 - np.sqrt((X - cx) ** 2 + (Zz - cz) ** 2), np.minimum(Y - y0p, y1p - Y)).astype(np.float32)
q = np.sqrt(((X - CC[0]) / CR[0]) ** 2 + ((Y - CC[1]) / CR[1]) ** 2 + ((Zz - CC[2]) / CR[2]) ** 2); f_cav = ((1 - q) * CR.min()).astype(np.float32); del q
SALA = dict(c=[ASC['x'], ASC['y0'] + 3.2, ASC['z'] - 5.0], r=[9.5, 6.2, 12.5])
q = np.sqrt(((X - SALA['c'][0]) / SALA['r'][0]) ** 2 + ((Y - SALA['c'][1]) / SALA['r'][1]) ** 2 + ((Zz - SALA['c'][2]) / SALA['r'][2]) ** 2); f_sala = ((1 - q) * 6.2).astype(np.float32); del q
f_sala = np.minimum(f_sala, (Y - (ASC['y0'] - 1.0)).astype(np.float32) + 0 * f_sala)                                            # suelo llano de la sala
def smax(a, b, k): h = np.clip(0.5 + 0.5 * (a - b) / k, 0, 1); return a * h + b * (1 - h) + k * h * (1 - h)
sub = smax(f_tun, f_poz, 4.0); sub = smax(sub, f_cav, 8.0); del f_tun, f_poz, f_cav
sub += ruido(16, 1.5, 21) + ruido(6, 0.8, 22) + ruido(2.4, 0.3, 23)
sub = np.maximum(sub, f_sala + ruido(5, 0.35, 24)); del f_sala
# el pozo del ascensor: cuadrado, limpio (entibado de madera), 3,1 m de medio lado alrededor de la jaula
pa = np.maximum(np.abs(X - ASC['x']), np.abs(Zz - ASC['z'])); f_asc = np.minimum(3.1 - pa, np.minimum(Y - (ASC['y0'] - 0.9), (ASC['y1'] + 40) - Y)).astype(np.float32) + 0 * Y; del pa
sub = np.maximum(sub, f_asc); del f_asc
f = np.maximum(f, sub); del sub
f += ruido(3, 0.35, 25) * (Y > -2)
f = np.maximum(f, 2.7 - dT)                                                                                                    # siempre hueco alrededor de quien viaja
f[:2] = -9; f[-2:] = -9; f[:, :2] = -9; f[:, :, :2] = -9; f[:, :, -2:] = -9
f[:, -2:] = np.minimum(f[:, -2:], 5)
print('campo', time.time() - T0)
verts, faces, _, _ = measure.marching_cubes(f, 0.0, spacing=(RES, RES, RES), allow_degenerate=False); verts += LO
print('mc', len(verts), len(faces), time.time() - T0)
m = trimesh.Trimesh(verts, faces, process=True)
comps = sorted(m.split(only_watertight=False), key=lambda c: len(c.faces), reverse=True); m = comps[0]; print('componentes', len(comps), len(m.faces))
v2, f2 = fast_simplification.simplify(m.vertices.astype(np.float32), m.faces.astype(np.int32), target_reduction=RED, agg=6)
m = trimesh.Trimesh(v2, f2, process=True)
keep = ~np.all(m.vertices[m.faces][:, :, 1] > HI[1] - 2.5, axis=1); m.update_faces(keep); m.remove_unreferenced_vertices()
print('simplificada', len(m.vertices), len(m.faces), time.time() - T0)
V = m.vertices; Nn = m.vertex_normals
def muestra(p): g = (p - LO) / RES; return ndi.map_coordinates(f, g.T, order=1, mode='nearest')
if np.mean(muestra(V + Nn * 0.8)) < 0: m.invert(); Nn = m.vertex_normals
Nn = np.array(Nn)
ao = np.zeros(len(V), np.float32)
for k, h in enumerate([0.6, 1.5, 3.0, 6.0, 10.0]): d = muestra(V + Nn * h); ao += np.clip(h - np.maximum(d, 0), 0, h) / h * (0.5 ** k) * 1.6
ao = np.clip(1 - ao, 0.12, 1)
SOL = np.array(R['sol'], float); SOL /= np.linalg.norm(SOL)
def visible(o, d, pasos=(2.5, 5, 9, 14, 20, 28, 38, 50, 64), k=6.0):          # sombra suave por el campo de distancias (1 = se ve)
    res = np.ones(len(o), np.float32)
    for t in pasos:
        q = o + d * t; fuera = (q[:, 1] > HI[1] - 1.5) | (q[:, 0] < LO[0] + 2) | (q[:, 0] > HI[0] - 2) | (q[:, 2] < LO[2] + 2) | (q[:, 2] > HI[2] - 2)
        q[:, 1] = np.minimum(q[:, 1], HI[1] - 1); v = muestra(q); res = np.where(fuera, res, np.minimum(res, np.clip(k * v / t, 0, 1)))
    return res
DIRS = [(0, 1, 0, 2.0)] + [(np.cos(a) * np.cos(e), np.sin(e), np.sin(a) * np.cos(e), w) for e, w in ((0.9, 1.0), (0.42, 0.6)) for a in np.arange(0, 6.28, 6.2832 / 6)]
def luz_en(o):
    c = np.zeros(len(o), np.float32); wt = 0
    for dx, dy, dz, w in DIRS: c += w * visible(o, np.array([dx, dy, dz]), k=3.0); wt += w
    return c / wt, visible(o, SOL)
cielo, sombra = luz_en(V + Nn * 0.7)
cielo_bin = np.ones(len(V), np.float32)
for h in [4, 10, 20, 35, 55]: q = V.copy(); q[:, 1] += h; q[:, 1] = np.minimum(q[:, 1], HI[1] - 1); cielo_bin *= (muestra(q) > 0.5)
cav = np.sqrt((((V - CC) / CR) ** 2).sum(1)); cav = np.clip((1.25 - cav) / 0.3, 0, 1)
col = np.zeros((len(V), 4), np.uint8); col[:, 0] = ao * 255; col[:, 1] = cielo * 255; col[:, 2] = cav * 255; col[:, 3] = sombra * 255
# ── troceado: cada triángulo va con el tramo de vía más cercano; el exterior, por cuadrícula
cen = V[m.faces].mean(1); KT = cKDTree(C[::4]); dn, ni = KT.query(cen); ni = ni * 4; zf = Z[ni]; sf = ni * R['paso']
cielo_f = cielo_bin[m.faces].mean(1) > .5
clave = []
for k in range(len(cen)):
    if cielo_f[k] or (zf[k] in (0, 5) and cen[k, 1] > -3): clave.append('e_%d_%d' % (int((cen[k, 0] - LO[0]) // 62), int((cen[k, 2] - LO[2]) // 75)))
    elif zf[k] == 3: clave.append('c_%d_%d' % (int((cen[k, 0] - LO[0]) // 50), int((cen[k, 2] - LO[2]) // 50)))
    else: clave.append('t_%04d' % (int(sf[k] // 50) * 50))
clave = np.array(clave); esc = trimesh.Scene(); info = {}
for c in np.unique(clave):
    sel = np.where(clave == c)[0]; fc = m.faces[sel]; us, inv = np.unique(fc, return_inverse=True); sub = trimesh.Trimesh(V[us], inv.reshape(-1, 3), vertex_normals=Nn[us], process=False); sub.visual = trimesh.visual.ColorVisuals(sub, vertex_colors=col[us])
    esc.add_geometry(sub, node_name=c, geom_name=c); info[c] = int(len(sel))
esc.export(f'{D}/mina_raw.glb'); print('trozos', len(info), 'triángulos', sum(info.values()))
m.visual = trimesh.visual.ColorVisuals(m, vertex_colors=col); m.export(f'{D}/mina_entera.glb')
suelo = []
for i in range(0, len(P), 6):
    y = P[i, 1] - 0.6; g = None
    while y > LO[1] + 1:
        if muestra(np.array([[P[i, 0], y, P[i, 2]]]))[0] < 0: g = y; break
        y -= 0.5
    suelo.append(None if g is None else round(float(g), 2))
ojo = P + U * 1.25; lc, ls = luz_en(ojo); k9 = np.ones(9) / 9; lc = np.convolve(np.pad(lc, 4, mode='edge'), k9, mode='valid'); ls = np.convolve(np.pad(ls, 4, mode='edge'), k9, mode='valid')
R['cielo'] = np.round(lc, 2).tolist(); R['sombra'] = np.round(ls, 2).tolist(); json.dump(R, open(f'{D}/ruta.json', 'w'), separators=(',', ':'))
json.dump(dict(suelo=suelo, pozo=[float(cx), float(cz), float(y0p), float(y1p)], sala=SALA, trozos=info), open(f'{D}/extra.json', 'w'))
np.save(f'{D}/campo.npy', f); json.dump(dict(LO=LO.tolist(), RES=RES, N=N.tolist()), open(f'{D}/campo.json', 'w'))
print('ok', time.time() - T0)
