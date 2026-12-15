# WILD WATERS · pasada 3 (cueva): quita del casco los DOS POSTES DELANTEROS del toldo (z ≈ -0,62; a ±0,7 m del eje), que desde la primera fila
# cruzaban todo el lateral del encuadre (~7 %) y tapaban el duelo de esqueletos y el salto del cocodrilo. Quedan los postes de z = +0,35 y +1,32.
# Uso: python3 wildwaters-quita-postes.py ENTRADA_vehiculo.glb SALIDA_vehiculo.glb   (solo numpy/scipy; idempotente)
# Quita los triángulos de las componentes conexas de la malla «casco.001» que son un poste: <= 40 triángulos, alto >= 0,4, |x| > 0,6 y -0,70 < z < -0,55.
import json, struct, sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
if len(sys.argv) < 3: sys.exit(__doc__)
f = bytearray(open(sys.argv[1], 'rb').read())
n = struct.unpack('<I', f[12:16])[0]; j = json.loads(f[20:20 + n]); bo = 20 + n + 8
m = next(me for me in j['meshes'] if me['name'] == 'casco.001')['primitives'][0]
def acc(i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]
    return a, bv, bv.get('byteOffset', 0) + a.get('byteOffset', 0)
aP, bP, oP = acc(m['attributes']['POSITION']); aI, bI, oI = acc(m['indices'])
P = np.frombuffer(f, '<f4', count=aP['count'] * 3, offset=bo + oP).reshape(-1, 3)
dt = {5123: '<u2', 5125: '<u4'}[aI['componentType']]
I = np.frombuffer(f, dt, count=aI['count'], offset=bo + oI).reshape(-1, 3).copy()
_, inv = np.unique(np.round(P, 3), axis=0, return_inverse=True); J = inv.reshape(-1)[I]
r = np.concatenate([J[:, 0], J[:, 1]]); c = np.concatenate([J[:, 1], J[:, 2]])
k, lab = connected_components(coo_matrix((np.ones(len(r)), (r, c)), shape=(inv.max() + 1,) * 2), directed=False)
tl = lab[J[:, 0]]; quitar = np.zeros(len(I), bool)
for comp in range(k):
    t = np.where(tl == comp)[0]
    if not len(t) or len(t) > 40: continue
    v = np.unique(I[t]); mn, mx = P[v].min(0), P[v].max(0)
    if mx[1] - mn[1] >= .4 and mn[2] > -.70 and mx[2] < -.55 and abs(mn[0]) > .6 and abs(mx[0]) > .6 and (mn[0] * mx[0] > 0):
        quitar[t] = True
print('triángulos que se quitan:', int(quitar.sum()), 'de', len(I))
K = I[~quitar]; nuevo = np.zeros(aI['count'], dt); nuevo[:K.size] = K.reshape(-1)
f[bo + oI: bo + oI + nuevo.nbytes] = nuevo.tobytes()
aI['count'] = int(K.size)
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
out = bytearray(f[:12]) + struct.pack('<II', len(js), 0x4E4F534A) + js + f[20 + n:]
struct.pack_into('<I', out, 8, len(out)); open(sys.argv[2], 'wb').write(out)
