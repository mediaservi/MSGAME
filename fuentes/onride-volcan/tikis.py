# VULKAN · tallas tiki: tres estatuas de madera (altura 1, se escalan al colocarlas) y la gran cara de roca de la boca del volcán,
# esculpidas con campos de distancias y pasadas a malla. Uso: python3 tikis.py <carpeta de salida>      (escribe tikis.glb)
import sys, math
import numpy as np
import scipy.ndimage as ndi
from skimage import measure
import fast_simplification
from isla import glb, BOCA

SAL = sys.argv[1] if len(sys.argv) > 1 else '.'
def smin(a, b, k): h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a, b, k): return -smin(-a, -b, k)
def caja(X, Y, Z, c, r, red=0.0):
    q = np.stack([np.abs(X-c[0])-r[0], np.abs(Y-c[1])-r[1], np.abs(Z-c[2])-r[2]]); return np.linalg.norm(np.maximum(q, 0), axis=0)+np.minimum(q.max(0), 0)-red
def elip(X, Y, Z, c, r): return (np.sqrt(((X-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2)-1)*min(r)
def ruido(shape, escala, amp, sem):
    r = np.random.default_rng(sem); m = np.maximum(2, (np.array(shape)/escala).astype(int)+3); g = r.standard_normal(m).astype(np.float32)
    return ndi.zoom(g, (np.array(shape)+.01)/m, order=3)[:shape[0], :shape[1], :shape[2]]*amp

def malla(d, lo, res, tris, sem=0):
    """d < 0 = sólido. Devuelve vértices, normales (hacia fuera), oclusión y caras."""
    v, f, _, _ = measure.marching_cubes(d, 0.0, spacing=(res,)*3); v += lo
    v2, f2 = fast_simplification.simplify(v.astype(np.float32), f[:, ::-1].astype(np.int32), target_count=tris, agg=5)
    g = lambda p: ndi.map_coordinates(d, ((p-lo)/res).T, order=1, mode='nearest')
    e = res*2.0; n = np.stack([g(v2+np.eye(3)[k]*e)-g(v2-np.eye(3)[k]*e) for k in range(3)], 1); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-6)[:, None]
    ao = np.zeros(len(v2))
    for k, h in enumerate([1.5, 3, 6, 12]): ao += np.clip(h*res-np.maximum(g(v2+n*h*res), 0), 0, h*res)/(h*res)*(.5**k)*1.3
    return v2.astype(np.float32), n.astype(np.float32), np.clip(1-ao, .1, 1), f2

def estatua(var):
    """talla de madera: columna con tocado, cejas, ojos hundidos con aro, nariz, boca con dientes y brazos en relieve. Mira a +z. Altura 1."""
    res = .0105; lo = np.array([-.36, -.03, -.34]); n = (np.array([.72, 1.08, .68])/res).astype(int)
    X, Y, Z = [lo[k]+np.arange(n[k], dtype=np.float32)[(slice(None),)*1+(None,)*0].reshape([-1 if j == k else 1 for j in range(3)])*res for k in range(3)]
    X = X+0*Y+0*Z; Y = Y+0*X; Z = Z+0*X
    ancho = .215+.03*np.sin(Y*5.5+var)+(.04 if var == 1 else 0)*np.clip((Y-.45)*3, 0, 1)
    d = np.sqrt((X/ancho)**4+(Z/(ancho*.9))**4)**.5*ancho-ancho                      # columna casi cuadrada, de cantos redondos
    d = np.maximum(d, np.maximum(-Y, Y-1.0))
    # tocado: un bloque más ancho arriba, con muescas verticales
    toc = caja(X, Y, Z, (0, .93, 0), (.27, .07, .24), .02); toc = np.maximum(toc, -(np.abs(np.sin(X*38))*.03-.012+(Y < .9)*9)); d = smin(d, toc, .02)
    # cejas: una viga inclinada sobre cada ojo
    for sd in (-1, 1):
        ang = (.28 if var != 2 else -.18)*sd; xr = (X-sd*.105)*math.cos(ang)+(Y-.76)*math.sin(ang); yr = -(X-sd*.105)*math.sin(ang)+(Y-.76)*math.cos(ang)
        d = smin(d, np.maximum(np.maximum(np.abs(xr)-.11, np.abs(yr)-.032), np.abs(Z-.2)-.07)-.012, .015)
    # ojos: aro en relieve y cuenca honda
    for sd in (-1, 1):
        ex, ey = sd*.105, .665; rx, ry = (.075, .058) if var != 1 else (.066, .066)
        q = np.sqrt(((X-ex)/rx)**2+((Y-ey)/ry)**2)
        aro = np.maximum(np.abs(q-1)*min(rx, ry)-.016, np.abs(Z-.2)-.05); d = smin(d, aro, .01)
        d = smax(d, -np.maximum((q-.72)*min(rx, ry), -(Z-.12)), .008)
        d = smin(d, elip(X, Y, Z, (ex, ey, .15), (rx*.42, ry*.42, .03)), .006)        # la pupila, un botón al fondo
    # nariz: cuña ancha abajo
    nz_ = np.maximum(np.maximum(np.abs(X)-(.028+(0.62-Y)*.32), np.abs(Y-.535)-.085), Z-(.215+(.62-Y)*.42)); nz_ = np.maximum(nz_, -(Z-.1)); d = smin(d, nz_, .012)
    # boca: hueco ancho con dos filas de dientes (la tercera, enfadada: boca en arco hacia abajo)
    cur = (X*X*(2.2 if var == 0 else -2.6 if var == 2 else 0))
    by = .335+cur; bw, bh = (.165, .062) if var != 1 else (.13, .085)
    hueco = np.maximum(np.maximum(np.abs(X)-bw, np.abs(Y-by)-bh), -(Z-.105)); d = smax(d, -hueco, .008)
    labio = np.maximum(np.maximum(np.abs(X)-bw-.03, np.abs(np.abs(Y-by)-bh-.016)-.016), np.abs(Z-.2)-.045); d = smin(d, labio, .012)
    die = np.maximum(np.maximum(np.abs(((X+.5) % .058)-.029)-.021, np.abs(np.abs(Y-by)-bh*.52)-bh*.4), np.abs(Z-.17)-.03); die = np.maximum(die, np.abs(X)-bw); d = smin(d, die, .004)
    if var == 1: d = smin(d, elip(X, Y, Z, (0, by-.05, .2), (.05, .075, .035)), .01)                   # la lengua fuera
    # brazos en relieve cruzados sobre la barriga, y fajas talladas en la base
    for sd in (-1, 1):
        br = np.maximum(np.maximum(np.abs(X-sd*.12)-.1, np.abs(Y-.17-(X*sd)*.25)-.03), np.abs(Z-.19)-.04)-.012; d = smin(d, br, .012)
    d = smax(d, -(np.maximum(np.abs(((Y+.012) % .05)-.025)-.006, Y-.09)), .004)
    d = smax(d, -(np.maximum(np.abs(((Y-.445) % .04)-.02)-.005, np.abs(Y-.46)-.035)), .004)
    d += ruido(d.shape, 12, .002, 40+var)                    # golpes de azuela
    return malla(d, lo, res, 10000)

def boca():
    """la gran cara de roca: un peñasco contra la ladera, con la entrada al volcán por la boca. Coordenadas del mundo."""
    res = .2; lo = np.array([-16., -3., BOCA[2]-7.5]); n = (np.array([32., 26., 14.])/res).astype(int)
    X = (lo[0]+np.arange(n[0], dtype=np.float32)*res)[:, None, None]+np.zeros(n, np.float32); Y = (lo[1]+np.arange(n[1], dtype=np.float32)*res)[None, :, None]+np.zeros(n, np.float32)
    Z = (lo[2]+np.arange(n[2], dtype=np.float32)*res)[None, None, :]+np.zeros(n, np.float32); zf = BOCA[2]+2.6                # plano de la cara
    nz1 = ruido(n, 40, .45, 1); nz2 = ruido(n, 12, .13, 2)
    # el peñasco: más ancho abajo, coronado en pico irregular
    pen = np.sqrt((X/(12.5-np.clip(Y, 0, 30)*.20))**2+((Y-6)/15.5)**2)-1; d = np.maximum(pen*9, Z-(zf-np.clip(np.abs(X)-5, 0, 20)*.16-np.clip(Y-9, 0, 20)*.10))+nz1*.55+nz2
    cy = 1.9
    # tocado: franjas verticales talladas en la frente
    fr = np.maximum(np.maximum(np.abs(Y-15.2)-2.0, np.abs(X)-8.2), -(Z-(zf-.9))); d = smax(d, -np.maximum(fr, np.abs(((X+20) % 1.5)-.75)-.3), .15)
    # cejas: dos losas inclinadas que sobresalen
    for sd in (-1, 1):
        a = .30*sd; xr = (X-sd*4.5)*math.cos(a)+(Y-12.4)*math.sin(a); yr = -(X-sd*4.5)*math.sin(a)+(Y-12.4)*math.cos(a)
        d = smin(d, np.maximum(np.maximum(np.abs(xr)-3.6, np.abs(yr)-.75), np.abs(Z-(zf+.2))-1.5)-.25+nz2*.5, .3)
    # ojos: cuencas hondas con aro; dentro arde la lava (la luz se pone en el visor)
    OJ = []
    for sd in (-1, 1):
        ex, ey = sd*4.5, 9.7; q = np.sqrt(((X-ex)/2.1)**2+((Y-ey)/1.55)**2)
        aro = np.maximum(np.abs(q-1.05)*1.5-.38, np.abs(Z-(zf+.1))-.9); d = smin(d, aro, .25)
        d = smax(d, -np.maximum((q-.8)*1.5, -(Z-(zf-2.6))), .2); OJ.append([ex, ey, zf-2.3])
    # nariz: cuña ancha con dos orificios
    nar = np.maximum(np.maximum(np.abs(X)-(.9+(9.4-Y)*.42), np.abs(Y-7.6)-1.9), Z-(zf+.5+(9.4-Y)*.55)); nar = np.maximum(nar, -(Z-(zf-1.5))); d = smin(d, nar+nz2*.4, .3)
    for sd in (-1, 1): d = smax(d, -elip(X, Y, Z, (sd*.95, 6.0, zf+1.9), (.5, .42, 1.0)), .1)
    # la boca: el túnel se abre en fauces; colmillos arriba y abajo a los lados (el centro, libre para la vagoneta)
    ab = 1+np.clip(Z-(BOCA[2]-1.5), 0, 9)*.20                                               # se ensancha hacia fuera
    tun = np.sqrt((X/(3.7*ab))**2+((Y-cy)/(3.75*(1+np.clip(Z-(BOCA[2]-1.5), 0, 9)*.11)))**2)-1; d = smax(d, -np.maximum(tun*3.4, -(Y+.9)), .35)
    labio = np.maximum(np.abs(np.sqrt((X/5.9)**2+((Y-cy)/5.4)**2)-1)*5.2-.55, np.abs(Z-(zf+.15))-1.0); labio = np.maximum(labio, -(Y+.3)); d = smin(d, labio+nz2*.4, .3)
    for x0, y0, sg, ln, rb in ((-2.9, 4.9, -1, 2.3, .55), (2.9, 4.9, -1, 2.3, .55), (-1.75, 5.55, -1, 1.5, .42), (1.75, 5.55, -1, 1.5, .42), (-.6, 5.75, -1, 1.0, .34), (.6, 5.75, -1, 1.0, .34),
                               (-3.55, -.5, 1, 1.9, .5), (3.55, -.5, 1, 1.9, .5), (-4.5, -.5, 1, 1.3, .42), (4.5, -.5, 1, 1.3, .42)):
        t = np.clip((Y-y0)*sg/ln, 0, 1); col = np.sqrt((X-x0)**2+(Z-(zf-.5))**2)-rb*(1-t)**.8; col = np.maximum(col, (Y-y0)*sg-ln); col = np.maximum(col, -((Y-y0)*sg+.8)); d = smin(d, col, .12)
    # paso libre garantizado para la vagoneta
    d = np.maximum(d, 2.3-np.sqrt(X**2+(Y-1.5)**2)); d = np.maximum(d, np.where((np.abs(X) < 1.5) & (Y > -.35) & (Y < 3.6), .3, -9))
    d += ruido(n, 6, .07, 3)+np.abs(ruido(n, 3, .06, 4))-.03
    d[:, :, :2] = np.maximum(d[:, :, :2], .5); d[:2] = .5; d[-2:] = .5; d[:, -2:] = .5                # abierta por detrás y por los bordes: se funde con la ladera
    v, nn, ao, f = malla(d, lo, res, 44000)
    return v, nn, ao, f, OJ

if __name__ == '__main__':
    tro = []
    for k in range(3):
        v, n, ao, f = estatua(k); print('tiki', k+1, len(v), len(f), v.min(0).round(2), v.max(0).round(2))
        tro.append(('tiki%d' % (k+1), v, n, np.stack([ao, ao, ao, ao], 1), np.zeros((len(v), 4)), f))
    v, n, ao, f, OJ = boca(); print('boca', len(v), len(f), v.min(0).round(1), v.max(0).round(1), 'ojos', OJ)
    tro.append(('boca', v, n, np.stack([ao, ao, ao, ao], 1), np.zeros((len(v), 4)), f))
    nb = glb(tro, SAL+'/tikis.glb'); print('tikis.glb', round(nb/1e6, 2), 'MB')
    import json; json.dump(dict(ojos=OJ), open(SAL+'/tikis.json', 'w'))
