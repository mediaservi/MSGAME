# VULKAN · asienta la cascada de la laguna sobre el relieve REAL de isla.glb (v50.5).
# Uso: python3 h.py-equivalente: primero leer isla.glb a triángulos (npy), luego
#   python3 cascada_perfil.py <triangulos.npy> <ruta.json>
# Escribe isla.cascada.perfil = filas [x, zIzq, yIzq, zDer, yDer]: el agua nace de un manantial en la ladera, cae por el
# escalón de roca y baja pegada a la piedra hasta la laguna. Nunca flota: y = suelo + 0,3 m, con máximo local (el filo).
import json, sys, numpy as np
T = np.load(sys.argv[1]); a, b, c = T[:, 0], T[:, 1], T[:, 2]
mnx, mxx, mnz, mxz = T[:, :, 0].min(1), T[:, :, 0].max(1), T[:, :, 2].min(1), T[:, :, 2].max(1)
d = (b[:, 2]-c[:, 2])*(a[:, 0]-c[:, 0])+(c[:, 0]-b[:, 0])*(a[:, 2]-c[:, 2]); ok = np.abs(d) > 1e-9; dd = np.where(ok, d, 1)
def top(x, z):
    i = np.where(ok & (mnx <= x) & (mxx >= x) & (mnz <= z) & (mxz >= z))[0]
    if not len(i): return None
    l1 = ((b[i, 2]-c[i, 2])*(x-c[i, 0])+(c[i, 0]-b[i, 0])*(z-c[i, 2]))/dd[i]; l2 = ((c[i, 2]-a[i, 2])*(x-c[i, 0])+(a[i, 0]-c[i, 0])*(z-c[i, 2]))/dd[i]; l3 = 1-l1-l2
    m = (l1 >= -1e-6) & (l2 >= -1e-6) & (l3 >= -1e-6)
    return None if not m.any() else (l1[m]*a[i[m], 1]+l2[m]*b[i[m], 1]+l3[m]*c[i[m], 1]).max()
def alto(x, z):  # suelo con máximo local de ±0,6 m en x: en el filo del escalón el agua no se hunde en la roca
    v = [top(x+dx, z) for dx in (-.6, -.3, 0, .3, .6)]; v = [q for q in v if q is not None]; return max(v) if v else None
R = json.load(open(sys.argv[2])); C = R['isla']['cascada']; L = R['isla']['laguna']; zc = C['z']
X0, XF = -88.0, L['c'][0]-L['r'][0]*1.0-0.0      # nace en la ladera (x -88) y llega hasta donde el suelo toca el agua de la laguna
rows = []; x = X0
while x <= -51.0:
    w = (.7+(x-X0)/8.0*.3 if x < -80 else 1.0 if x < -72 else 1.0+(x+72)/21.0*4.0)   # manantial estrecho; canal fino en el escalón (el filo es oblicuo) y se abre al llegar a la laguna
    zl, zr = zc-w, zc+w; yl, yr = alto(x, zl), alto(x, zr)
    if yl is None or yr is None: x += .5; continue
    if -83 < x < -71: yl = yr = alto(x, zc)   # en el escalón, canal fino y plano de lado a lado: sin torcerse
    rows.append([round(x, 2), round(zl, 2), round(yl+.3, 2), round(zr, 2), round(yr+.3, 2)]); x += .5
C['perfil'] = rows
open(sys.argv[2], 'w').write(json.dumps(R, separators=(',', ':')))
print(len(rows), 'filas', rows[0], rows[len(rows)//2], rows[-1])
