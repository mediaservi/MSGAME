# VULKAN · las dos máscaras tiki del capó del buggy: tablas de madera talladas y pintadas (rojo, turquesa, hueso y amarillo), esculpidas con campos de
# distancias como las tallas de tikis.py. Miran a +z, altura 1 (se escalan al montarlas), con la base en y = 0 y una estaca corta debajo.
# Color pintado × oclusión en COLOR_0 (sin texturas). Uso: python3 mascara.py <carpeta de salida>      (escribe mascara.glb, ~90 KB)
import sys, math
import numpy as np
import scipy.ndimage as ndi
from tikis import smin, smax, caja, elip, ruido, malla
from isla import glb

SAL = sys.argv[1] if len(sys.argv) > 1 else '.'
MAD, MAD2, ROJO, TURQ, HUESO, AMAR, NEGRO = (.27, .135, .06), (.19, .095, .045), (.60, .075, .05), (.04, .40, .40), (.78, .71, .52), (.80, .50, .06), (.04, .03, .025)

def mascara(var):
    res = .0085; lo = np.array([-.40, -.20, -.16]); n = (np.array([.80, 1.26, .40])/res).astype(int)
    X = (lo[0]+np.arange(n[0], dtype=np.float32)*res)[:, None, None]+np.zeros(n, np.float32); Y = (lo[1]+np.arange(n[1], dtype=np.float32)*res)[None, :, None]+np.zeros(n, np.float32)
    Z = (lo[2]+np.arange(n[2], dtype=np.float32)*res)[None, None, :]+np.zeros(n, np.float32)
    Zc = Z+X*X*1.1                                                                       # la tabla va curvada, como un escudo
    # contorno: var 0 = escudo ancho arriba y en punta abajo; var 1 = óvalo alargado con «orejas»
    if var == 0: an = .13+.19*np.clip(Y/.75, 0, 1)**.7-.10*np.clip((Y-.78)/.22, 0, 1)**2
    else: an = .25*np.sqrt(np.clip(1-((Y-.5)/.52)**2, 0, 1))+.02
    pl = np.maximum(np.maximum(np.abs(X)-an, np.maximum(-Y, Y-(.86 if var == 0 else 1.0))), np.abs(Zc)-.035)-.018; d = pl
    P = {}                                                                               # campos de cada zona pintada
    # penacho: lamas talladas en abanico por arriba
    pen = 9+0*d
    for k in range(-3, 4):
        a = k*.2; cx, cy = math.sin(a)*.10, .76; xr = (X-cx)*math.cos(a)-(Y-cy)*math.sin(a); yr = (X-cx)*math.sin(a)+(Y-cy)*math.cos(a)
        pen = np.minimum(pen, np.maximum(np.maximum(np.abs(xr)-.033*(1-np.clip(yr-.14, 0, 1)*2.2), np.maximum(-yr, yr-(.21 if k % 2 else .255))), np.abs(Zc-.005)-.026)-.01)
    if var == 0: d = smin(d, pen, .012)
    else:
        for sd in (-1, 1): d = smin(d, elip(X, Y, Zc, (sd*.27, .56, 0), (.06, .13, .035)), .015)
    # cejas
    cj = 9+0*d
    for sd in (-1, 1):
        ang = (.34 if var == 0 else -.26)*sd; xr = (X-sd*.115)*math.cos(ang)+(Y-.74)*math.sin(ang); yr = -(X-sd*.115)*math.sin(ang)+(Y-.74)*math.cos(ang)
        cj = np.minimum(cj, np.maximum(np.maximum(np.abs(xr)-.105, np.abs(yr)-.03), np.abs(Zc-.06)-.045)-.012)
    d = smin(d, cj, .012); P['cejas'] = cj
    # ojos: aro en relieve, cuenca honda y pupila
    aros = 9+0*d; pup = 9+0*d; cu = 9+0*d
    for sd in (-1, 1):
        ex, ey = sd*.115, .62; rx, ry = (.085, .062) if var == 0 else (.07, .07); q = np.sqrt(((X-ex)/rx)**2+((Y-ey)/ry)**2)
        aro = np.maximum(np.abs(q-1)*min(rx, ry)-.017, np.abs(Zc-.05)-.045); aros = np.minimum(aros, aro)
        cu = np.minimum(cu, np.maximum((q-.72)*min(rx, ry), -(Zc-.0))); pup = np.minimum(pup, elip(X, Y, Zc, (ex, ey, .02), (rx*.4, ry*.4, .03)))
    d = smin(d, aros, .008); d = smax(d, -cu, .006); d = smin(d, pup, .005); P['aros'] = aros; P['pupila'] = pup; P['cuenca'] = cu
    # nariz
    nz = np.maximum(np.maximum(np.abs(X)-(.026+(.56-Y)*.30), np.abs(Y-.47)-.085), Zc-(.085+(.56-Y)*.42)); nz = np.maximum(nz, -(Zc+.02)); d = smin(d, nz, .012); P['nariz'] = nz
    # boca con dientes (var 0: sonrisa ancha; var 1: boca redonda con lengua)
    cur = X*X*(2.4 if var == 0 else 0); by = .27+cur; bw, bh = (.17, .06) if var == 0 else (.115, .085)
    hueco = np.maximum(np.maximum(np.abs(X)-bw, np.abs(Y-by)-bh), -(Zc+.005)); d = smax(d, -hueco, .008)
    labio = np.maximum(np.maximum(np.abs(X)-bw-.03, np.abs(np.abs(Y-by)-bh-.016)-.016), np.abs(Zc-.04)-.04); d = smin(d, labio, .012); P['labio'] = labio
    die = np.maximum(np.maximum(np.abs(((X+.5) % .058)-.029)-.021, np.abs(np.abs(Y-by)-bh*.52)-bh*.4), np.abs(Zc-.03)-.03); die = np.maximum(die, np.abs(X)-bw); d = smin(d, die, .004); P['dientes'] = die
    P['hueco'] = hueco+.012
    if var == 1: lg = elip(X, Y, Zc, (0, by-.07, .045), (.05, .085, .03)); d = smin(d, lg, .01); P['lengua'] = lg
    # muescas en zigzag en las mejillas y la barbilla
    mu = np.maximum(np.abs(((Y+np.abs(X)*.6) % .05)-.025)-.007, np.maximum(np.abs(Y-.42)-.07, .17-np.abs(X))); d = smax(d, -np.maximum(mu, -(Zc-.035)), .004)
    P['pen'] = pen if var == 0 else 9+0*d
    # estaca corta de bambú por detrás, para clavarla en el capó
    est = np.maximum(np.sqrt(X*X+(Z+.07)**2)-.035, np.maximum(-.2-Y, Y-.5)); d = smin(d, est, .01)
    d += ruido(d.shape, 12, .0018, 70+var)
    v, nn, ao, f = malla(d, lo, res, 5200); f = f[:, ::-1].copy()                      # caras hacia fuera (las tallas de tikis.py se pintan a dos caras)
    g = lambda c: ndi.map_coordinates(c.astype(np.float32), ((v-lo)/res).T, order=1, mode='nearest')
    col = np.tile(np.array(MAD, np.float32), (len(v), 1)); vet = .68+.5*(np.sin(v[:, 0]*120+np.sin(v[:, 1]*23)*2.6)*.5+.5)**1.5; col *= vet[:, None]
    def pinta(nom, c, um=.006):
        if nom in P: m = g(P[nom]) < um; col[m] = c
    lam = np.clip(np.round((np.arctan2(v[:, 0], v[:, 1]-.76))/.2)+3, 0, 6).astype(int)                   # cada lama del penacho, de un color
    if var == 0:
        m = g(P['pen']) < .006
        for k, c in enumerate([ROJO, AMAR, TURQ, ROJO, TURQ, AMAR, ROJO]): col[m & (lam == k) & (v[:, 1] > .885)] = c
    pinta('cejas', ROJO if var == 0 else TURQ); pinta('aros', TURQ if var == 0 else AMAR); pinta('nariz', AMAR if var == 0 else ROJO, .004); pinta('labio', ROJO); pinta('hueco', NEGRO, .0)
    pinta('cuenca', NEGRO, .0); pinta('dientes', HUESO, .005); pinta('pupila', HUESO, .006); pinta('lengua', ROJO)
    col[(v[:, 2]+v[:, 0]**2*1.1) < -.04] = MAD2                                                          # el dorso y la estaca, sin pintar
    rng = np.random.default_rng(5+var); col *= (.9+.2*rng.random(len(v)))[:, None]                       # pintura algo gastada
    col *= (ao**1.6)[:, None]
    return v, nn, col, f

trozos = []
for k in (0, 1):
    v, nn, col, f = mascara(k); c4 = np.concatenate([col, np.ones((len(v), 1), np.float32)], 1)
    trozos.append(('mascara%d' % k, v, nn, c4, np.zeros((len(v), 4), np.float32), f)); print('máscara', k, len(v), 'vértices', len(f), 'triángulos')
print(glb(trozos, SAL+'/mascara.glb'), 'bytes')
