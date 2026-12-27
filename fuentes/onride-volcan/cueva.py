# VOLCÁN · caverna (v2): campo de distancias (galerías de mina con suelo, gran sala, gruta, cascada, cráter, columnas, estalactitas,
# derrumbe) → marching cubes → simplificación → LUZ HORNEADA por vértice (lava, faroles, cristales, luna del cráter y un rebote)
# → cueva.glb troceada + volumen de luz (luz.png) + ruta.json completa (faroles, cristales, columnas, luz ambiente del recorrido).
# Uso: python3 cueva.py <carpeta de trabajo>     (lee ruta_base.json; deja cueva.glb, luz.png y ruta.json)
import json, sys, time, struct
import numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from skimage import measure
import fast_simplification
from PIL import Image

DIR = sys.argv[1] if len(sys.argv) > 1 else '.'
T0 = time.time()
def log(*a): print('[%5.0fs]' % (time.time()-T0), *a, flush=True)
R = json.load(open(DIR+'/ruta_base.json'))
P = np.array(R['P']); U = np.array(R['U']); F = np.array(R['F']); ZONA = np.array(R['zona']); NP_ = len(P); PASO = R['paso']
L = np.cross(F, U); L /= np.linalg.norm(L, axis=1)[:, None]
CAV = {c['id']: c for c in R['cavs']}
HC = np.array(CAV['sala']['c'], float); HR = np.array(CAV['sala']['r'], float); LAVA_Y = R['lava']
CH = R['chimenea']
RES = float(sys.argv[2]) if len(sys.argv) > 2 else 0.45
LO = np.array([-158., -82., -248.]); HI = np.array([98., 30., 28.])
N = np.ceil((HI-LO)/RES).astype(int)+1
log('rejilla', N, round(N.prod()/1e6, 1), 'M')
rng = np.random.default_rng(11)

def ruido(escala, amp, orden=1, sem=None):
    r = np.random.default_rng(sem) if sem is not None else rng
    n = np.maximum(2, (N*RES/escala).astype(int)+3)
    g = r.standard_normal(n).astype(np.float32)
    if orden == 1: g = ndi.gaussian_filter(g, .6)*1.7
    z = ndi.zoom(g, (N+.01)/n, order=orden)[:N[0], :N[1], :N[2]]
    return (z*amp).astype(np.float32)
def vox(p): return np.clip(np.round((np.asarray(p)-LO)/RES).astype(int), 0, N-1)

# ───────── líneas del recorrido: eje de la galería (1,9 m sobre el raíl) y línea del viajero (con el salto y la salida de la vía)
S_ = np.arange(NP_)*PASO
dx = np.zeros(NP_); dh = np.zeros(NP_)
sstep = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
for e in R['ev']:
    m = (S_ >= e['a']) & (S_ <= e.get('b', 0)); u = (S_[m]-e['a'])/max(1e-6, e.get('b', 1)-e['a'])
    if e['t'] == 'descarrila': dx[m] += e['x']*sstep(0, .14, u)*(1-sstep(.86, 1, u))
    if e['t'] == 'salto': dh[m] += e['h']*4*u*(1-u)
C = P+U*1.9
ejes = [C, C+L*dx[:, None], C+U*dh[:, None]]; ejes_i = [np.arange(NP_)]*3
fuera_ = np.abs(dx) > 1.3                                 # con la vagoneta fuera de la vía, el paso libre va solo por la cornisa (la vía queda bajo las rocas)
viaj = np.vstack([P+U*1.3+L*dx[:, None]+U*dh[:, None], (P+U*1.3+L*dx[:, None]*.5)[~fuera_], (P+U*1.3)[~fuera_]])
# el río de lava de la cornisa (a la derecha de la vía, por debajo) durante la salida de la vía
DES = next(e for e in R['ev'] if e['t'] == 'descarrila'); DER = next(e for e in R['ev'] if e['t'] == 'derrumbe')
mr = (S_ >= DES['a']-14) & (S_ <= DES['b']+10)
RIO = P[mr]+L[mr]*4.6-U[mr]*1.15
RIO_Y = RIO[:, 1].copy()
idx = np.vstack([vox(e) for e in ejes]); ii = np.concatenate(ejes_i)
M = np.ones(N, bool); M[idx[:, 0], idx[:, 1], idx[:, 2]] = False
dT, ind = ndi.distance_transform_edt(M, return_indices=True); dT = (dT*RES).astype(np.float32)
lin = np.zeros(N, np.int32); lin[idx[:, 0], idx[:, 1], idx[:, 2]] = ii
near = lin[ind[0], ind[1], ind[2]]; del ind, lin, M
log('edt eje')
ax = [(LO[k]+np.arange(N[k], dtype=np.float32)*RES) for k in range(3)]
X = ax[0][:, None, None]; Y = ax[1][None, :, None]; Z = ax[2][None, None, :]
# altura sobre el raíl y desvío lateral respecto a la muestra más cercana
Pn = P.astype(np.float32); Un = U.astype(np.float32); Ln = L.astype(np.float32)
hrel = np.zeros(N, np.float32); lat = np.zeros(N, np.float32)
for k, A in enumerate((X, Y, Z)):
    d = (A-Pn[near, k]); hrel += d*Un[near, k]; lat += d*Ln[near, k]
del d
zon = ZONA[near].astype(np.int8); s_near = (near.astype(np.float32)*PASO)
log('marco')

def smax(a, b, k):
    h = np.clip(0.5+0.5*(a-b)/k, 0, 1); return a*h+b*(1-h)+k*h*(1-h)
def smin(a, b, k): return -smax(-a, -b, k)
def elip(c, r):
    q = np.sqrt(((X-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2); return ((1-q)*min(r)).astype(np.float32)

# ───────── galería de mina: bóveda de radio variable y suelo llano a la altura de las traviesas
rad = 3.9+0.9*np.sin(s_near*0.045)+0.6*np.sin(s_near*0.13+1.7)
rad += 1.6*sstep(DES['a']-16, DES['a'], s_near)*(1-sstep(DES['b']+4, DES['b']+18, s_near))      # la galería del derrumbe es más ancha
f = rad-dT; del rad
suelo = (hrel+0.34)*1.0+ruido(3.0, .10)
en_gal = (zon == 0) | (zon == 4) | (zon == 2)
f = np.where(en_gal, np.minimum(f, suelo), f); del suelo
log('galería')
f_gal = f.copy()
# ───────── cavernas
f_sala = elip(HC, HR)
g = CAV['gruta']; fg = elip(g['c'], g['r']); fg = np.minimum(fg, (Y-(g['c'][1]-4.6))+ruido(4, .5)); fg = np.minimum(fg, -f_sala-5.0)   # 5 m de roca entre la gruta y la gran sala
f = smax(f, f_sala, 5.0); f = smax(f, fg, 2.0); del fg
g = CAV['cascada']; f = smax(f, elip(g['c'], g['r']), 4.0)
for k in ('salida', 'llegada'):
    g = CAV[k]; fa = elip(g['c'], g['r']); y0 = P[2 if k == 'salida' else int(np.argmin(np.linalg.norm(P-np.array(g['c']), axis=1)))][1]-.34; fa = np.minimum(fa, (Y-y0)); f = smax(f, fa, 1.5); del fa
# la entrada: un túnel recto desde el andén de salida hasta la boca del volcán (la malla se corta en BOCA_Z y queda abierta al exterior)
BOCA_Z = 23.0
fa = np.minimum(4.3-np.sqrt(X**2+((Y-1.9)*1.05)**2), Z-4.0).astype(np.float32); f = smax(f, fa, 1.5); del fa
# el cráter: un pozo que sube desde la bóveda de la gran sala hasta el cielo
dch = np.sqrt((X-CH['c'][0])**2+(Z-CH['c'][2])**2)
f_ch = (CH['r']+(Y-0)*.10+ruido(9, 1.2)-dch)*sstep(-6, 2, Y)
f = np.maximum(f, np.where(Y > -6, f_ch, -9).astype(np.float32)); del f_ch, dch
en_cav = f > f_gal+1e-3; del f_gal                         # dentro de una caverna (o en su embocadura): ahí no se rellena el suelo
# el río de lava de la cornisa
ir = vox(RIO); Mr = np.ones(N, bool); Mr[ir[:, 0], ir[:, 1], ir[:, 2]] = False
b0 = np.maximum(ir.min(0)-14, 0); b1 = np.minimum(ir.max(0)+14, N)
sl = tuple(slice(b0[k], b1[k]) for k in range(3))
dRio = (ndi.distance_transform_edt(Mr[sl])*RES).astype(np.float32); del Mr
log('cavernas')
# ───────── roca: ruido a varias escalas, aristas y estratos
f += ruido(22, 1.9, 3)+ruido(9, 1.0, 3)
n1 = ruido(5.5, 1.0); f += .4-.72*np.abs(n1); del n1                  # grietas afiladas
f += ruido(2.8, .15)
f += 0.11*np.sin(Y*1.7+ruido(12, 3.0, 3))                             # estratos, apenas marcados
# el suelo de las galerías se rellena después del ruido (si no, el ruido grande abría fosos bajo la vía) y el río se excava al final
suelo = hrel+0.34+ruido(3.0, .10, sem=71)+ruido(8.0, .22, sem=72)
f = np.where(((zon == 0) & (dT < 7.5) & ~en_cav) | ((Z > 3.0) & (np.abs(X) < 9) & (Y < 1.2)), np.minimum(f, suelo), f); del suelo, en_cav
f[sl] = smax(f[sl], 1.75-dRio+ruido(4.0, .35, sem=73)[sl], .8)
log('ruido')
# ───────── añadidos sólidos: terraplén de la vía, columnas, islas, derrumbe
bed = np.where((zon == 2), np.minimum(-(hrel+0.34), 1.5+(-hrel)*.9-np.abs(lat)), -9.).astype(np.float32)    # terraplén en la gruta
f = np.minimum(f, -bed); del bed
COLS = []
r2 = np.random.default_rng(5)
PX = P[:, [0, 2]]
tries = 0
while len(COLS) < 11 and tries < 4000:
    tries += 1
    a = r2.uniform(0, 2*np.pi); q = r2.uniform(.15, .82)**.5; x = HC[0]+np.cos(a)*HR[0]*q; z = HC[2]+np.sin(a)*HR[2]*q; r = r2.uniform(2.6, 5.5)
    if np.min(np.hypot(PX[:, 0]-x, PX[:, 1]-z)) < r+7.5: continue
    if np.hypot(x-CH['c'][0], z-CH['c'][2]) < CH['r']+r+2: continue
    if any(np.hypot(x-c[0], z-c[1]) < r+c[2]+9 for c in COLS): continue
    COLS.append((float(x), float(z), float(r)))
nz = ruido(6, 1.0, 3)
for (x, z, r) in COLS:
    i0 = vox([x-r*3.2, LO[1], z-r*3.2]); i1 = vox([x+r*3.2, HI[1], z+r*3.2])+1; sl2 = (slice(i0[0], i1[0]), slice(None), slice(i0[2], i1[2]))
    d = np.sqrt((X[sl2[0]]-x)**2+(Z[:, :, sl2[2]]-z)**2); yy = (Y-LAVA_Y)/(HR[1]*1.55)
    rr = r*(0.62+1.9*np.abs(yy-.5)**2.2)+nz[sl2]*.8                    # más gruesa arriba y abajo, cintura en el centro
    f[sl2] = smin(f[sl2], (d-rr).astype(np.float32), 1.6)
# islas de roca en el lago
ISL = []
for k in range(16):
    a = r2.uniform(0, 2*np.pi); q = r2.uniform(.1, .8)**.5; x = HC[0]+np.cos(a)*HR[0]*q; z = HC[2]+np.sin(a)*HR[2]*q; r = r2.uniform(2, 6.5)
    i0 = vox([x-r*2, LAVA_Y-4, z-r*2]); i1 = vox([x+r*2, LAVA_Y+r, z+r*2])+1; sl2 = tuple(slice(i0[k], i1[k]) for k in range(3))
    d = np.sqrt(((X[sl2[0]]-x)/r)**2+((Y[:, sl2[1]]-(LAVA_Y-.6))/(r*.42))**2+((Z[:, :, sl2[2]]-z)/r)**2)
    f[sl2] = smin(f[sl2], ((d-1)*r*.42+nz[sl2]*.5).astype(np.float32), 1.0); ISL.append((x, z, r))
# el derrumbe: un montón de rocas sobre la vía (la cornisa de la izquierda queda libre)
r3 = np.random.default_rng(3); ROCAS = []
for k in range(26):
    s = DER['c']+r3.normal(0, 3.6); i = int(np.clip(s/PASO, 0, NP_-1)); a = r3.uniform(.55, 1.5)
    c = P[i]+L[i]*r3.uniform(-.35, 2.6)+U[i]*(r3.uniform(-.2, 1.5)-.1)
    i0 = vox(c-a*2.2); i1 = vox(c+a*2.2)+1; sl2 = tuple(slice(i0[k], i1[k]) for k in range(3))
    d = np.sqrt((X[sl2[0]]-c[0])**2+((Y[:, sl2[1]]-c[1])*1.25)**2+(Z[:, :, sl2[2]]-c[2])**2)
    f[sl2] = smin(f[sl2], (d-a+nz[sl2]*.22).astype(np.float32), .25); ROCAS.append(c.tolist()+[float(a)])
del nz
log('añadidos')
# ───────── estalactitas y estalagmitas: conos en techos y suelos de cavernas y galerías
hueco = f > 0
nzs = ruido(1.7, 1.0, sem=91)
def conos(n, cx, cz, rx, rz, lmin, lmax, abajo=.45, ymin=-999, ymax=999, sem=1, grupo=5):
    """estalactitas y estalagmitas en racimos: perfil de gota, algo torcidas y con la piel irregular"""
    rr = np.random.default_rng(sem); hechas = 0; centro = None; quedan = 0; esc = 1
    for _ in range(n*6):
        if hechas >= n: break
        if quedan <= 0 or centro is None:
            a = rr.uniform(0, 2*np.pi); q = rr.uniform(0, 1)**.5; centro = (cx+np.cos(a)*rx*q, cz+np.sin(a)*rz*q); quedan = int(rr.integers(1, grupo+1)); esc = rr.uniform(.45, 1.0); primero = True
        quedan -= 1
        x = centro[0]+(0 if primero else rr.normal(0, 1.9)); z = centro[1]+(0 if primero else rr.normal(0, 1.9)); k_esc = esc*(1 if primero else rr.uniform(.3, .75)); primero = False
        ix, _, iz = vox([x, 0, z]); col = hueco[ix, :, iz]
        if not col.any(): continue
        ys = np.flatnonzero(col); cortes = np.flatnonzero(np.diff(ys) > 1); ini = np.concatenate([[ys[0]], ys[cortes+1]]); fin = np.concatenate([ys[cortes], [ys[-1]]])
        k = rr.integers(len(ini)); y0 = LO[1]+ini[k]*RES; y1 = LO[1]+fin[k]*RES
        if y1-y0 < 3.5 or y1 > ymax or y1 < ymin: continue
        es_suelo = rr.uniform() < abajo and y0 > LAVA_Y+.5
        ln = (lmin+(lmax-lmin)*k_esc)*min(1, (y1-y0)/9); ln = min(ln, (y1-y0)*.45); rb = ln*rr.uniform(.10, .17)+.22
        yb = y0-.8 if es_suelo else y1+.8; sg = 1 if es_suelo else -1
        if es_suelo: ln *= .65; rb *= 1.25
        tor = rr.normal(0, .07, 2)*ln; fase = rr.uniform(0, 6.28)
        i0 = vox([x-rb-abs(tor[0])-1.5, min(yb, yb+sg*ln)-.6, z-rb-abs(tor[1])-1.5]); i1 = vox([x+rb+abs(tor[0])+1.5, max(yb, yb+sg*ln)+.6, z+rb+abs(tor[1])+1.5])+1; sl2 = tuple(slice(i0[k], i1[k]) for k in range(3))
        t = np.clip(((Y[:, sl2[1]]-yb)*sg)/ln, 0, 1.0)
        rad = rb*(.82*(1-t)**1.9+.18*(1-t)**.7)*(1+.10*np.sin(t*11+fase))
        d = np.sqrt((X[sl2[0]]-(x+tor[0]*t*t))**2+(Z[:, :, sl2[2]]-(z+tor[1]*t*t))**2)-rad-nzs[sl2]*.10*(1-t*.6)
        d = np.maximum(d, ((Y[:, sl2[1]]-yb)*sg-ln)).astype(np.float32)
        f[sl2] = smin(f[sl2], d, .30+rb*.5); hechas += 1
    return hechas
nc = conos(330, HC[0], HC[2], HR[0]*.97, HR[2]*.97, 1.6, 11.0, abajo=.3, sem=1, grupo=7)
g = CAV['gruta']; nc += conos(60, g['c'][0], g['c'][2], g['r'][0], g['r'][2], .7, 3.0, abajo=.45, sem=2, grupo=4)
g = CAV['cascada']; nc += conos(130, g['c'][0], g['c'][2], g['r'][0], g['r'][2], 1.2, 7.5, abajo=.3, sem=3, grupo=6)
for i in range(0, NP_, 7):                               # galerías: pequeñas, solo en el techo
    if ZONA[i] != 0: continue
    nc += conos(1, P[i][0], P[i][2], 3.0, 3.0, .4, 1.3, abajo=0, ymin=P[i][1]+2.6, ymax=P[i][1]+7, sem=1000+i, grupo=1)
del nzs
del hueco
log('conos', nc)
# ───────── paso libre para el viajero (por encima del suelo) y caverna cerrada
zt = np.arange(0, 27.5, .5); viaj = np.vstack([viaj, np.stack([zt*0, zt*0+1.3, zt], 1), np.stack([zt*0, zt*0+2.2, zt], 1)])     # el túnel de entrada
iv = vox(viaj); M = np.ones(N, bool); M[iv[:, 0], iv[:, 1], iv[:, 2]] = False
dR = (ndi.distance_transform_edt(M)*RES).astype(np.float32); del M
f = np.where(hrel > -.2, np.maximum(f, 2.05-dR), f)
f = np.where((hrel > -.3) & (hrel < 0.12) & (np.abs(lat) < 1.15) & en_gal & (dT < 4) & (np.abs(s_near-DER['c']) > 11), np.maximum(f, .25), f)    # la caja de la vía, libre de piedras
f = np.where((Y > -.3) & (Y < .12) & (np.abs(X) < 1.15) & (Z > 0) & (Z < 27.5), np.maximum(f, .25), f)
del dR, en_gal
f[:2] = -9; f[-2:] = -9; f[:, :2] = -9; f[:, -2:] = -9; f[:, :, :2] = -9; f[:, :, -2:] = -9
f = f.astype(np.float32)
log('campo listo')

# ───────── malla
verts, faces, _, _ = measure.marching_cubes(f, 0.0, spacing=(RES, RES, RES), step_size=1, allow_degenerate=False)
verts += LO
log('mc', len(verts), len(faces))
# quedarse con la parte conexa donde está la vía (sin burbujas sueltas)
import scipy.sparse as sp, scipy.sparse.csgraph as csg
e = np.vstack([faces[:, [0, 1]], faces[:, [1, 2]]]); G = sp.coo_matrix((np.ones(len(e), np.int8), (e[:, 0], e[:, 1])), shape=(len(verts),)*2)
nco, lab = csg.connected_components(G, directed=False); cnt = np.bincount(lab); keep = lab[faces[:, 0]] == np.argmax(cnt); faces = faces[keep]
used = np.unique(faces); rem = np.full(len(verts), -1); rem[used] = np.arange(len(used)); verts = verts[used]; faces = rem[faces]
faces = faces[(verts[faces][:, :, 2] < BOCA_Z).any(1)]
SALE_Z = R['sale']['z']; vf = verts[faces]; faces = faces[~((vf[:, :, 0] < -90) & (vf[:, :, 2] >= SALE_Z)).all(1)]; del vf   # la salida del tubo de lava, abierta a la ladera                # la boca: se quita el tapón del fondo del túnel de entrada
used = np.unique(faces); rem = np.full(len(verts), -1); rem[used] = np.arange(len(used)); verts = verts[used]; faces = rem[faces]
log('componentes', nco, '→', len(verts), len(faces))
OBJ = int(sys.argv[3]) if len(sys.argv) > 3 else 300000
v2, f2 = fast_simplification.simplify(verts.astype(np.float32), faces.astype(np.int32), target_count=OBJ, agg=5)
V = v2.astype(np.float32); FA = f2.astype(np.int32)
log('simplificada', len(V), len(FA))
def muestra(p, campo=None, orden=1):
    g = (p-LO)/RES; return ndi.map_coordinates(f if campo is None else campo, g.T, order=orden, mode='nearest')
# normales por el gradiente del campo (apuntan al hueco)
gx = np.stack([muestra(V+np.eye(3)[k]*.5)-muestra(V-np.eye(3)[k]*.5) for k in range(3)], 1)
NV = gx/np.maximum(1e-6, np.linalg.norm(gx, axis=1))[:, None]
# caras orientadas hacia el hueco
fn = np.cross(V[FA[:, 1]]-V[FA[:, 0]], V[FA[:, 2]]-V[FA[:, 0]]); flip = np.einsum('ij,ij->i', fn, NV[FA[:, 0]]+NV[FA[:, 1]]+NV[FA[:, 2]]) < 0; FA[flip] = FA[flip][:, [0, 2, 1]]
log('normales')

# ───────── luces
def cerca_de_ruta(p): return int(np.argmin(np.linalg.norm(P-p, axis=1)))
FAROLES = []; lado = 1
s = 5.0
while s < R['L']-3:
    i = int(s/PASO); z = ZONA[i]
    en_derr = DES['a']-6 < s < DES['b']+6
    if z in (0, 4, 2) and not en_derr:
        up = np.array([0, 1., 0]); lp = P[i]+L[i]*lado*1.55; lp = lp+up*2.55-L[i]*lado*.42
        FAROLES.append(dict(s=float(s), i=i, lado=lado, p=lp.tolist())); lado = -lado; s += 15.5 if z == 0 else 9.0
    else: s += 4
# cristales: racimos sobre la superficie de la roca
tri_c = V[FA].mean(1)
def racimos(n, centro, radios, sem, tam=(.5, 1.5), sep=3.0, filtro=None):
    rr = np.random.default_rng(sem); q = np.sqrt((((V-centro)/radios)**2).sum(1)); cand = np.flatnonzero((q < 1.25))
    if filtro is not None: cand = cand[filtro(V[cand])]
    out = []
    for _ in range(n*30):
        if len(out) >= n or not len(cand): break
        j = cand[rr.integers(len(cand))]; p = V[j]
        if any(np.linalg.norm(p-np.array(o['p'])) < sep for o in out): continue
        if np.min(np.linalg.norm(P+U*1.3-p, axis=1)) < 2.6: continue
        out.append(dict(p=p.tolist(), n=NV[j].tolist(), t=float(rr.uniform(*tam)), c=int(rr.choice([0, 0, 0, 1, 1, 2]))))
    return out
g = CAV['gruta']; CRIS = racimos(34, np.array(g['c']), np.array(g['r']), 21, (.55, 1.7), 2.4)
CRIS += racimos(16, HC, HR, 22, (1.6, 3.6), 14, filtro=lambda p: p[:, 1] > LAVA_Y+9)
g = CAV['cascada']; CRIS += racimos(12, np.array(g['c']), np.array(g['r']), 23, (.9, 2.4), 7, filtro=lambda p: p[:, 1] > g['lava']+5)
for i in range(60, NP_-80, 46):                           # alguno suelto por las galerías
    if ZONA[i] == 0 and not (DES['a']-40 < i*PASO < DES['b']+10): CRIS += racimos(1, P[i]+U[i]*1.5, np.array([4.5, 4.5, 4.5]), 400+i, (.35, .8), 1)
CCOL = np.array([[.16, .85, 1.0], [.62, .30, 1.0], [.20, 1.0, .62]])
# emisores de lava: lago, charca de la cascada, la propia cascada y el río de la cornisa
g = CAV['cascada']; CASC = dict(x=g['c'][0]-4.0, z=g['c'][2]+1.0, y0=g['lava'], y1=g['c'][1]+g['r'][1]*.93, r=1.7)
def rejilla_lava(c, r, y, paso):
    xs = np.arange(c[0]-r[0], c[0]+r[0], paso)+paso/2; zs = np.arange(c[2]-r[2], c[2]+r[2], paso)+paso/2
    gx_, gz_ = np.meshgrid(xs, zs, indexing='ij'); pts = np.stack([gx_.ravel(), np.full(gx_.size, y+.35), gz_.ravel()], 1)
    return pts[muestra(pts) > .1]
LE = np.array([1.0, .30, .055])
em_lago = rejilla_lava(HC, HR, LAVA_Y, 9.0); em_charca = rejilla_lava(g['c'], g['r'], g['lava'], 6.0)
em_casc = np.stack([np.full(9, CASC['x']), np.linspace(CASC['y0']+2, CASC['y1']-1, 9), np.full(9, CASC['z'])], 1)
em_rio = RIO[::10]+np.array([0, -.15, 0])
log('luces: faroles', len(FAROLES), 'cristales', len(CRIS), 'lago', len(em_lago), 'charca', len(em_charca), 'río', len(em_rio))
# lista general: posición, intensidad RGB (a 1 m), alcance, y si emite solo hacia arriba (superficies de lava)
LUZ = []
for p in em_lago: LUZ.append((p, LE*9.0*9.0*.55, 150, 1))   # v53.23 · el núcleo de lava del lago ilumina más la gran sala (Josep 15-12: que se vea y emocione); antes .30
for p in em_charca: LUZ.append((p, LE*6.0*6.0*.55, 70, 1))
for p in em_casc: LUZ.append((p, LE*22, 60, 0))
for p in em_rio: LUZ.append((p, LE*5.5, 20, 0))
for i in range(40, NP_-60, 28):                                       # v53.24 · grietas de lava a pie de pared en galerías y gruta: brillo naranja por delante que rompe la oscuridad y la monotonía (jueces 15-12)
    if ZONA[i] in (0, 2, 4): LUZ.append((P[i]+L[i]*(2.2 if (i//28) % 2 else -2.2)-U[i]*1.0, LE*7.0, 16, 0))
for fa in FAROLES: LUZ.append((np.array(fa['p']), np.array([1.0, .60, .27])*13, 24, 0))
for c in CRIS: LUZ.append((np.array(c['p'])+np.array(c['n'])*.45*c['t'], CCOL[c['c']]*(2.2*c['t']**1.7), 9+9*c['t'], 0))
for bx in (-1.6, 0, 1.6):                                             # la luz del día que entra por la boca
    for by in (.8, 3.0): LUZ.append((np.array([bx, by, BOCA_Z-.6]), np.array([1.0, .93, .80])*30, 46, 0))
for bx in (-1.6, 0, 1.6):                                             # y la que entra por la salida del tubo del final
    for by in (.6, 2.8): LUZ.append((P[-1]+L[-1]*bx+U[-1]*by-F[-1]*1.2, np.array([1.0, .93, .80])*30, 46, 0))
LP = np.array([l[0] for l in LUZ], np.float32); LI = np.array([l[1] for l in LUZ], np.float32); LR = np.array([l[2] for l in LUZ], np.float32); LUPO = np.array([l[3] for l in LUZ], bool)
# visibilidad: campo a media resolución (el hueco gana), marcha con paso fijo y penumbra suave
fc = ndi.maximum_filter(f, 2)[::2, ::2, ::2].copy(); RC = RES*2
def visible(a, b, paso=1.1):
    d = b-a; ln = np.linalg.norm(d, axis=1); n = np.maximum(2, np.ceil(ln/paso).astype(int)); nmax = int(n.max()); vis = np.ones(len(a), np.float32)
    for k in range(1, nmax):
        m = k < n
        if not m.any(): break
        t = (k/n[m])[:, None]; p = a[m]+d[m]*t; g = np.clip(np.round((p-LO)/RC).astype(int), 0, np.array(fc.shape)-1)
        vis[m] = np.minimum(vis[m], np.clip(fc[g[:, 0], g[:, 1], g[:, 2]]/.7+.75, 0, 1))
    return vis
def ilumina(Pp, Nn):
    """irradiancia directa en los puntos Pp; con normal Nn (o None = receptor sin dirección). Devuelve E (n,3) y la suma de direcciones ponderada."""
    E = np.zeros((len(Pp), 3), np.float32); D = np.zeros((len(Pp), 3), np.float32); arbol = cKDTree(Pp)
    Eu = np.zeros((len(Pp), 3), np.float32) if Nn is None else None; Ed = np.zeros((len(Pp), 3), np.float32) if Nn is None else None
    Po = Pp+(Nn*.7 if Nn is not None else 0)
    for j in range(len(LP)):
        idv = np.array(arbol.query_ball_point(LP[j], LR[j]), int)
        if not len(idv): continue
        d = LP[j]-Pp[idv]; r2_ = (d*d).sum(1); r = np.sqrt(r2_); l = d/np.maximum(r, 1e-4)[:, None]
        w = 1/(r2_+1.2)
        w *= np.clip(1-(r/LR[j])**2, 0, 1)**2
        if LUPO[j]: w *= np.clip(-l[:, 1], 0, 1)*.85+.15
        if Nn is not None: w *= np.clip((np.einsum('ij,ij->i', Nn[idv], l)+.25)/1.25, 0, 1)
        m = w > 2e-5; idv = idv[m]; w = w[m]; l = l[m]
        if not len(idv): continue
        w = w*visible(Po[idv], np.broadcast_to(LP[j], (len(idv), 3)))
        E[idv] += w[:, None]*LI[j]; D[idv] += l*(w*LI[j].sum())[:, None]
        if Nn is None: Eu[idv] += (w*((l[:, 1]+1)/2)**2)[:, None]*LI[j]; Ed[idv] += (w*((1-l[:, 1])/2)**2)[:, None]*LI[j]
    # la luna por el cráter: luz fría que baja casi vertical
    ld = np.array([.10, 1., -.06]); ld /= np.linalg.norm(ld); top = HI[1]-3
    dxz = np.hypot(Pp[:, 0]-CH['c'][0], Pp[:, 2]-CH['c'][2]); cand = np.flatnonzero((dxz < CH['r']*3.2) & (np.abs(Pp[:, 0]-HC[0]) < HR[0]*1.2))
    if len(cand):
        a = Po[cand]; b = a+ld*((top-a[:, 1])/ld[1])[:, None]; w = visible(a, b, 1.3)
        if Nn is not None: w = w*np.clip(Nn[cand]@ld, 0, 1)
        Il = np.array([.42, .62, 1.0])*1.15; E[cand] += w[:, None]*Il; D[cand] += ld*(w*Il.sum())[:, None]
        if Nn is None: Eu[cand] += w[:, None]*Il
    return (E, D) if Nn is not None else (E, Eu, Ed)
E, D = ilumina(V, NV)
log('luz directa')
# oclusión ambiental por el campo
ao = np.zeros(len(V), np.float32)
for k, h in enumerate([0.5, 1.1, 2.2, 4.2, 7.5]):
    d = muestra(V+NV*h); ao += np.clip(h-np.maximum(d, 0), 0, h)/h*(0.5**k)*1.45
ao = np.clip(1-ao, 0.12, 1)
# un rebote: la luz directa se reparte en una rejilla gruesa, se difumina y vuelve a la roca
RG = 2.0; NG = np.ceil((HI-LO)/RG).astype(int)+1
gi = np.clip(((V-LO)/RG).astype(int), 0, NG-1); acc = np.zeros((*NG, 3), np.float32); cntg = np.zeros(NG, np.float32)
np.add.at(acc, (gi[:, 0], gi[:, 1], gi[:, 2]), E*np.array([.42, .36, .32], np.float32)); np.add.at(cntg, (gi[:, 0], gi[:, 1], gi[:, 2]), 1)
reb = np.zeros_like(acc)
for sg, w in ((1.6, .55), (4.0, .45)):
    c2 = ndi.gaussian_filter(cntg, sg)+1e-4
    for k in range(3): reb[..., k] += w*ndi.gaussian_filter(acc[..., k], sg)/c2
def rebote(p): g = ((p-LO)/RG).T; return np.stack([ndi.map_coordinates(reb[..., k], g, order=1, mode='nearest') for k in range(3)], 1)
Ei = rebote(V+NV*1.0)*1.25
Et = E+Ei*ao[:, None]+np.array([.010, .008, .009])*ao[:, None]          # y un mínimo para que nada quede en negro puro
dl = np.linalg.norm(D, axis=1); ddir = D/np.maximum(dl, 1e-6)[:, None]
direc = np.clip(E.sum(1)/np.maximum(Et.sum(1), 1e-6), 0, 1)*.9          # cuánto de la luz viene de una dirección clara
log('rebote y AO')
# calor (grietas de lava encendidas): junto al lago, la charca, la cascada y el río
calor = np.clip(1-(V[:, 1]-LAVA_Y)/11, 0, 1)*(np.sqrt((((V-HC)/HR)**2).sum(1)) < 1.25)
g = CAV['cascada']; calor = np.maximum(calor, np.clip(1-(V[:, 1]-g['lava'])/8, 0, 1)*(np.sqrt((((V-np.array(g['c']))/np.array(g['r']))**2).sum(1)) < 1.3))
calor = np.maximum(calor, np.clip(1-np.hypot(V[:, 0]-CASC['x'], V[:, 2]-CASC['z'])/7, 0, 1)*(V[:, 1] > g['lava'])*(np.abs(V[:, 0]-g['c'][0]) < 30)*(np.abs(V[:, 2]-g['c'][2]) < 30)*(V[:, 1] < g['c'][1]+30))
dr, _ = cKDTree(RIO).query(V); calor = np.maximum(calor, np.clip(1-dr/3.2, 0, 1))
# vetas de calor por la roca (ruido), para que no sea una franja lisa
veta = muestra(V, ruido(7, 1.0, 3, sem=77)); calor = np.clip(calor*(.75+.5*veta), 0, 1)
# mezcla de materiales: tinte claro/oscuro, humedad (brillo), azufre junto a la lava
tinte = np.clip(.5+.28*muestra(V, ruido(14, 1.0, 3, sem=78))+.12*np.sin(V[:, 1]*2.3), 0, 1)
hum = np.clip(.35+.5*muestra(V, ruido(11, 1.0, 3, sem=79))+.25*(NV[:, 1] < -.3), 0, 1)
azu = np.clip((calor-.25)*1.3, 0, 1)*np.clip(.3+muestra(V, ruido(5, 1.0, 3, sem=80)), 0, 1)

ESC = 6.0
# ───────── volumen de luz (para la vagoneta, el atrezo y la niebla): 2,4 m por celda
RV = 2.4; NVV = np.ceil((HI-LO)/RV).astype(int)+1
gxv = np.stack(np.meshgrid(*[LO[k]+np.arange(NVV[k])*RV for k in range(3)], indexing='ij'), -1).reshape(-1, 3).astype(np.float32)
fv = muestra(gxv); mv = fv > -1.2
_, Evu, Evd = ilumina(gxv[mv], None)
rbv = rebote(gxv[mv])*.8+np.array([.008, .0065, .007])
cols = int(np.ceil(np.sqrt(NVV[1]))); rows = int(np.ceil(NVV[1]/cols)); atlas = np.zeros((2*rows*NVV[2], cols*NVV[0], 3), np.uint8)
for nv, Ev in enumerate((Evu*1.15+rbv, Evd*1.15+rbv)):       # dos volúmenes: la luz que recibe una cara que mira arriba y la de una que mira abajo
    vol = np.zeros((len(gxv), 3), np.float32); vol[mv] = Ev; vol = vol.reshape(*NVV, 3)
    mk = mv.reshape(NVV).astype(np.float32)                  # rellenar la roca con el valor del hueco vecino (para que el filtrado lineal no oscurezca junto a las paredes)
    for it in range(3):
        w = ndi.uniform_filter(mk, 3); s3 = np.stack([ndi.uniform_filter(vol[..., k], 3) for k in range(3)], -1)
        nuevo = (mk < .5) & (w > 1e-3); vol[nuevo] = s3[nuevo]/w[nuevo][:, None]; mk[nuevo] = 1
    enc = np.clip(np.sqrt(np.clip(vol, 0, ESC)/ESC)*255+.5, 0, 255).astype(np.uint8)
    for j in range(NVV[1]):
        cx, cy = j % cols, j//cols; atlas[(nv*rows+cy)*NVV[2]:(nv*rows+cy+1)*NVV[2], cx*NVV[0]:(cx+1)*NVV[0]] = enc[:, j, :, :].transpose(1, 0, 2)
Image.fromarray(atlas).save(DIR+'/luz.png', optimize=True)
log('volumen de luz', NVV, atlas.shape)
# luz ambiente a lo largo del recorrido (para Mevi y la música)
Ea, _, _ = ilumina((P+U*1.2).astype(np.float32), None); amb = Ea*.55+rebote((P+U*1.2).astype(np.float32))*.9+.01

# ───────── troceado y GLB
Enc = np.clip(np.sqrt(np.clip(Et, 0, ESC)/ESC)*255+.5, 0, 255).astype(np.uint8)
COL = np.concatenate([Enc, np.clip(ao*255, 0, 255).astype(np.uint8)[:, None]], 1)
LD = np.concatenate([np.clip(ddir*direc[:, None]*127, -127, 127), np.clip(calor*127, 0, 127)[:, None]], 1).astype(np.int8)
MIX = np.clip(np.stack([tinte, hum, azu, np.zeros_like(azu)], 1)*255, 0, 255).astype(np.uint8)
NQ = np.concatenate([np.clip(NV*127, -127, 127), np.zeros((len(V), 1))], 1).astype(np.int8)
# trozo de cada triángulo: en la gran sala, por celdas; fuera, por tramos del recorrido
tc = V[FA].mean(1); _, ni = cKDTree(P+U*1.9).query(tc); sala = np.sqrt((((tc-HC)/(HR*1.12))**2).sum(1)) < 1
casc = np.sqrt((((tc-np.array(CAV['cascada']['c']))/(np.array(CAV['cascada']['r'])*1.15))**2).sum(1)) < 1
TR = 26.0
clave = np.where(sala, 10000+np.floor((tc[:, 0]-(HC[0]-HR[0]*1.2))/40).astype(int)*10+np.floor((tc[:, 2]-(HC[2]-HR[2]*1.2))/40).astype(int),
                 np.where(casc, 20000, np.floor(ni*PASO/TR).astype(int)))
buf = bytearray(); views = []; accs = []; meshes = []; nodes = []
def add_view(b, target):
    while len(buf) % 4: buf.append(0)
    views.append(dict(buffer=0, byteOffset=len(buf), byteLength=len(b), target=target)); buf.extend(b); return len(views)-1
def add_acc(arr, ctype, typ, target=34962, norm=False, minmax=False, stride=None):
    v = add_view(arr.tobytes(), target)
    if stride: views[v]['byteStride'] = stride
    a = dict(bufferView=v, componentType=ctype, count=len(arr), type=typ)
    if norm: a['normalized'] = True
    if minmax: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
    accs.append(a); return len(accs)-1
trozos = []
for kv in np.unique(clave):
    fs = FA[clave == kv]; u, inv = np.unique(fs, return_inverse=True); fi = inv.reshape(-1, 3)
    prim = dict(attributes=dict(POSITION=add_acc(V[u].astype(np.float32), 5126, 'VEC3', minmax=True), NORMAL=add_acc(NQ[u], 5120, 'VEC3', norm=True, stride=4),
                                COLOR_0=add_acc(COL[u], 5121, 'VEC4', norm=True), _LDIR=add_acc(LD[u], 5120, 'VEC4', norm=True), _MIX=add_acc(MIX[u], 5121, 'VEC4', norm=True)),
                indices=add_acc(fi.astype(np.uint32 if len(u) > 65535 else np.uint16).ravel(), 5125 if len(u) > 65535 else 5123, 'SCALAR', target=34963))
    smin_, smax_ = float(ni[clave == kv].min()*PASO), float(ni[clave == kv].max()*PASO)
    nombre = ('s' if kv >= 10000 and kv < 20000 else 'c' if kv == 20000 else 't')+str(int(kv))
    meshes.append(dict(name=nombre, primitives=[prim])); nodes.append(dict(name=nombre, mesh=len(meshes)-1, extras=dict(a=round(smin_, 1), b=round(smax_, 1))))
    trozos.append((nombre, len(u), len(fi)))
gltf = dict(asset=dict(version='2.0', generator='MSGAME OnRide VOLCÁN'), extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'],
            scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes, meshes=meshes, accessors=accs, bufferViews=views, buffers=[dict(byteLength=len(buf))])
while len(buf) % 4: buf.append(0)
gltf['buffers'][0]['byteLength'] = len(buf)
js = json.dumps(gltf, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
with open(DIR+'/cueva.glb', 'wb') as fo:
    fo.write(struct.pack('<III', 0x46546C67, 2, 12+8+len(js)+8+len(buf))); fo.write(struct.pack('<II', len(js), 0x4E4F534A)); fo.write(js); fo.write(struct.pack('<II', len(buf), 0x004E4942)); fo.write(bytes(buf))
log('glb', len(trozos), 'trozos ·', round(len(buf)/1e6, 1), 'MB · máx', max(t[2] for t in trozos), 'triángulos en un trozo')

# ───────── ruta.json completa
R2 = {k: R[k] for k in ('L', 'paso', 'P', 'F', 'U', 'V', 'sala', 'zona', 'ev', 'hall', 'cavs', 'chimenea', 'lava', 'sale', 'atras')}
R2['faroles'] = [dict(s=round(a['s'], 1), lado=a['lado'], p=np.round(a['p'], 2).tolist()) for a in FAROLES]
R2['cristales'] = [dict(p=np.round(c['p'], 2).tolist(), n=np.round(c['n'], 3).tolist(), t=round(c['t'], 2), c=c['c']) for c in CRIS]
R2['boca'] = dict(z=BOCA_Z, y=1.9, r=4.3)
R2['columnas'] = np.round(COLS, 1).tolist(); R2['rocas'] = np.round(ROCAS, 2).tolist(); R2['cascada'] = CASC
R2['rio'] = np.round(RIO[::4], 2).tolist()
# caballetes: cuánto baja cada pata hasta la roca o la lava, cada 4 m, donde la vía va en el aire
CAB = []
for i in range(0, NP_, 8):
    if ZONA[i] not in (1, 3): continue
    ly = LAVA_Y if ZONA[i] == 1 else CAV['cascada']['lava']; fila = [i]
    for sd in (-1, 1):
        o = P[i]+L[i]*sd*.95; ys = np.arange(.3, 70, .3); pts = o[None, :]-np.array([0, 1., 0])[None, :]*ys[:, None]; d = muestra(pts.astype(np.float32)); k = np.flatnonzero(d < -.15)
        fila.append(round(float(min(ys[k[0]]+.4 if len(k) else 99, o[1]-ly+.5)), 2))
    CAB.append(fila)
R2['caballetes'] = CAB
R2['amb'] = np.round(amb, 3).ravel().tolist()
R2['vol'] = dict(lo=LO.tolist(), paso=RV, n=NVV.tolist(), cols=cols, rows=rows, esc=ESC)
json.dump(R2, open(DIR+'/ruta.json', 'w'), separators=(',', ':'))
log('ok · vértices', len(V), 'triángulos', len(FA), '· luz máx', Et.max(0).round(2), 'media', Et.mean(0).round(3))
