#!/usr/bin/env python3
# MOON EXPLORER · terreno lunar por niveles (cerca, medio, lejos) + sombras de horizonte + huellas
# Solo numpy, scipy y Pillow.  python3 terreno.py <carpeta de salida>
# Ejes del mundo (three.js): x = este, y = arriba, z = sur. El origen es donde aluniza la cápsula.
# Cada nivel es un cuadrado centrado en (cx, cz) de lado L metros y N píxeles; píxel (i, j) → x = cx - L/2 + (i + .5) L/N, z = cz - L/2 + (j + .5) L/N
import sys, json, math, os
import numpy as np
from scipy import ndimage
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(1969)

# ---------------------------------------------------------------- el sol (fijo)
SOL_AZ, SOL_EL = math.radians(112), math.radians(15)      # acimut desde el norte (−z) hacia el este (+x); altura
SOL = (math.sin(SOL_AZ) * math.cos(SOL_EL), math.sin(SOL_EL), -math.cos(SOL_AZ) * math.cos(SOL_EL))
TAN_EL = math.tan(SOL_EL)

# ---------------------------------------------------------------- niveles
NIV = {
    'cerca': dict(cx=0., cz=-90., L=512., N=2048),
    'medio': dict(cx=0., cz=-90., L=4096., N=1024),
    'lejos': dict(cx=0., cz=-90., L=24576., N=512),
}

# sitios que se dejan llanos y sin cráteres medianos: (x, z, radio, mezcla hacia el plano)
SITIOS = [
    (0., 0., 9., .9),         # alunizaje de la cápsula
    (-12., -17., 9., .95),    # módulo de alunizaje clásico
    (0., -178., 74., 1.),     # base (explanada nivelada)
    (2., -60., 7., .5),       # camino
    (0., -100., 7., .5),
]
# zonas sin cráteres pequeños nuevos (lo construido se apoya ahí)
LIMPIO = [(-12., -17., 6.5), (0., -178., 70.), (0., 0., 2.5), (-52., -218., 0.)]
# huellas: rodadas del todoterreno (dos surcos) y sendas de pisadas, en coordenadas del juego (x, z)
RODADAS = [[(1.4, -121.), (0., -104.), (2., -60.), (3., -30.), (4., -12.), (-1., -4.), (-7., -7.), (-9., -11.)], [(3., -30.), (10., -22.), (18., -20.)], [(1.4, -121.), (30., -128.), (52., -150.), (58., -190.)], [(1.4, -121.), (-30., -134.), (-52., -208.)]]
SENDAS = [[(0., 0.), (-4., -6.), (-9., -12.5), (-10.3, -14.6)], [(-9., -12.5), (-5.5, -12.5)], [(-9., -12.5), (-16., -10.), (-21., -9.)], [(-21., -9.), (-23.6, -8.2)], [(-21., -9.), (-19.4, -11.)], [(0., 0.), (1.5, -9.)], [(-12., -17.), (-15.5, -20.), (-17.5, -15.5), (-13., -12.)]]
PISADAS = [(-10.3, -14.4, 2.2), (-5.5, -12.5, 1.3), (-21., -9., 2.0), (0., -.6, 1.6), (0., -124.5, 5.), (-12., -17., 5.5)]
# cráteres «con nombre» (x, z, diámetro, edad 0 fresco … 1 viejo): hitos visibles nada más bajar
NOMBRADOS = [
    (26., -34., 30., .22), (-44., -6., 16., .12), (16., 14., 7., .1), (-30., -52., 11., .35), (9., -14., 3.2, .05),
    (-9., -9., 2.2, .1), (60., -95., 46., .4), (-70., -110., 60., .5), (-120., 30., 90., .6), (130., -20., 110., .7),
    (40., 60., 24., .3), (-25., 45., 18., .5), (95., -210., 70., .55), (-110., -230., 85., .6), (0., -300., 120., .7),
]


def malla(n):
    c = n['cx'] - n['L'] / 2 + (np.arange(n['N']) + .5) * n['L'] / n['N']
    cz = n['cz'] - n['L'] / 2 + (np.arange(n['N']) + .5) * n['L'] / n['N']
    return np.meshgrid(c, cz)      # X[j, i], Z[j, i]


# ---------------------------------------------------------------- ruido suave definido en metros (igual en todos los niveles)
class Ruido:
    def __init__(s, lon, semilla, n=96):
        r = np.random.default_rng(semilla); s.lon = lon; s.n = n; s.g = r.standard_normal((n, n)).astype(np.float32)
        s.g = ndimage.gaussian_filter(s.g, .8, mode='wrap'); s.g /= s.g.std()
    def __call__(s, X, Z):
        u = (X / s.lon) % s.n; v = (Z / s.lon) % s.n
        return ndimage.map_coordinates(s.g, [v, u], order=3, mode='grid-wrap').astype(np.float32)


R = [Ruido(l, 100 + k) for k, l in enumerate([9000, 4200, 1900, 800, 330, 140, 60, 26, 11, 4.5, 1.9, .8])]
AMP = [1., .55, .3, .16, .075, .034, .016, .007, .003, .0013, .0006, .0003]     # decae más rápido que 1/f: la Luna es suave


def base(X, Z, pmin):
    """relieve grande y suave; pmin = tamaño de píxel (no se suman octavas más finas que 2 px)"""
    d = np.hypot(X, Z + 90.)
    # llanura de mar en el centro y macizos redondeados alrededor
    macizo = np.clip((d - 1700.) / 2600., 0, 1); macizo = macizo * macizo * (3 - 2 * macizo)
    # hacia el sol no hay montes: con el sol a 17° sus sombras taparían la llanura entera
    dif = np.angle(np.exp(1j * (np.arctan2(X, -(Z + 90.)) - SOL_AZ))); macizo = macizo * (1 - .9 * np.exp(-(dif / 1.05) ** 2))
    h = np.zeros_like(X, dtype=np.float32)
    for r, a in zip(R, AMP):
        if r.lon < pmin * 2.2: break
        k = r(X, Z)
        if r.lon >= 800: h += k * a * (260. * macizo + 9.)      # montañas: solo lejos
        else: h += k * a * (120. * macizo + 60.)
    # macizos: montes redondeados altos, con «hombros»
    sua = lambda q: np.sqrt(q * q + .06)
    m = sua(R[0](X + 3000, Z - 1500)) * .9 + sua(R[1](X - 800, Z + 2600)) * .6 + R[2](X, Z) * .22 + R[3](X, Z) * .08
    h += macizo * (np.abs(m) ** 1.35) * 620.
    # montes señalados: uno tras la base (enmarca la Tierra) y sierras alrededor
    for (mx, mz, ancho, alto, ex) in [(-2600., -5200., 1900., 1250., 1.0), (4200., -3600., 1500., 850., 2.2), (-5400., 700., 2100., 1050., .7), (900., -6800., 2600., 900., 2.4)]:
        dd = np.hypot((X - mx) / ex, Z - mz) / ancho
        h += alto * np.exp(-dd * dd * 1.6) * (1 + .18 * R[2](X, Z))
    return h


# ---------------------------------------------------------------- cráteres
def perfil(r, edad):
    """altura relativa al diámetro para r = distancia/radio. Fresco: cuenco parabólico con borde y manto de eyección.
    Viejo: hoyuelo suave sin borde (los micrometeoritos lo han ido limando). La edad mezcla los dos."""
    prof = .2; borde = .04
    fresco = np.where(r < 1, (prof + borde) * r * r - prof, borde * np.power(np.maximum(r, 1.), -3.2))
    viejo = -.055 * np.exp(-(r / .78) ** 2) + .006 * np.exp(-((r - 1.05) / .35) ** 2)
    k = np.clip(edad * 1.25 - .12, 0, 1); k = k * k * (3 - 2 * k)
    return fresco * (1 - k) + viejo * k * (1.25 - edad * .6)


def genera_crateres():
    L = []
    # ley de potencias N(>D) ∝ D^-2 por franjas; (Dmin, Dmax, cuántos, lado del área centrada en la zona)
    for (d0, d1, n, lado) in [(1.2, 4., 1000, 540.), (4., 14., 380, 560.), (14., 60., 90, 900.), (14., 60., 1500, 4400.), (60., 260., 300, 4400.), (260., 1600., 150, 25000.)]:
        u = rng.random(n); D = d0 * (1 - u * (1 - (d0 / d1) ** 2)) ** -.5
        x = (rng.random(n) - .5) * lado; z = (rng.random(n) - .5) * lado - 90.
        edad = np.clip(rng.beta(4.2, 1.15, n), .03, .97)      # casi todos gastados; los pequeños, algo más frescos
        for i in range(n): L.append((x[i], z[i], D[i], edad[i]))
    ok = []
    for (x, z, D, e) in L:
        fuera = True
        for (sx, sz, sr, _) in SITIOS:
            if D > 1.6 and math.hypot(x - sx, z - sz) < sr + D * .75: fuera = False; break
        for (nx, nz, nD, _) in NOMBRADOS:
            if math.hypot(x - nx, z - nz) < (nD + D) * .42 and D > nD * .22: fuera = False; break
        if fuera: ok.append((x, z, D, e))
    return ok + list(NOMBRADOS)


CRAT = genera_crateres()
CRAT.sort(key=lambda c: -c[3])     # primero los viejos; los frescos se imprimen encima


def imprime(H, n, crat, dmin):
    px = n['L'] / n['N']; x0 = n['cx'] - n['L'] / 2; z0 = n['cz'] - n['L'] / 2; N = n['N']
    k = 0
    for (x, z, D, e) in crat:
        if D < dmin: continue
        Rr = D / 2; alc = Rr * 3.2
        i0 = int((x - alc - x0) / px); i1 = int((x + alc - x0) / px) + 1; j0 = int((z - alc - z0) / px); j1 = int((z + alc - z0) / px) + 1
        if i1 < 0 or j1 < 0 or i0 >= N or j0 >= N: continue
        i0 = max(i0, 0); j0 = max(j0, 0); i1 = min(i1, N); j1 = min(j1, N)
        if i1 - i0 < 2 or j1 - j0 < 2: continue
        xs = x0 + (np.arange(i0, i1) + .5) * px - x; zs = z0 + (np.arange(j0, j1) + .5) * px - z
        XX, ZZ = np.meshgrid(xs, zs); rr = np.hypot(XX, ZZ) / Rr
        # el borde no es un círculo perfecto: se ondula un poco
        ang = np.arctan2(ZZ, XX); f1, f2, f3 = (x * 12.9898 + z * 78.233) % 6.283, (x * 39.346 + D * 11.135) % 6.283, (z * 26.651 + D * 3.7) % 6.283
        rr = rr * (1 + .035 * np.sin(ang * 2 + f1) + .03 * np.sin(ang * 3 + f2) + .018 * np.sin(ang * 5 + f3) + .012 * np.sin(ang * 8 + f1 * 2))
        hp = perfil(rr, e) * D
        caida = np.clip((3.2 - rr) / .9, 0, 1)
        sub = H[j0:j1, i0:i1]
        # dentro del cuenco el suelo anterior se aplana (el impacto borra lo que había)
        borra = np.clip(1.05 - rr, 0, 1) ** .5 * (1 - e) * .8
        med = float(sub.mean())
        sub += (med - sub) * borra + hp * caida
        k += 1
    return k


def ref(x, z):
    X = np.array([[x]], dtype=np.float64); Z = np.array([[z]], dtype=np.float64)
    return float(base(X, Z, 30.)[0, 0])


def aplana(H, X, Z):
    """los sitios se acercan a un plano suave (la altura del relieve grande en su centro)"""
    for (sx, sz, sr, f) in SITIOS:
        d = np.hypot(X - sx, Z - sz); w = np.clip((sr * 1.45 - d) / (sr * .45), 0, 1); w = w * w * (3 - 2 * w) * f
        if w.max() <= 0: continue
        H += (ref(sx, sz) - H) * w


def huellas(n):
    """máscara de suelo removido (0…1): rodadas, sendas y zonas pisadas, con su grano"""
    from PIL import ImageDraw
    N = n['N']; px = n['L'] / n['N']; x0 = n['cx'] - n['L'] / 2; z0 = n['cz'] - n['L'] / 2; K = 2
    P = lambda p: ((p[0] - x0) / px * K, (p[1] - z0) / px * K)
    rod = Image.new('L', (N * K, N * K), 0); d = ImageDraw.Draw(rod)
    for linea in RODADAS:
        for s in (-.95, .95):
            pts = []
            for i, p in enumerate(linea):
                a = linea[max(i - 1, 0)]; b = linea[min(i + 1, len(linea) - 1)]; tx, tz = b[0] - a[0], b[1] - a[1]; l = math.hypot(tx, tz) or 1
                pts.append(P((p[0] - tz / l * s, p[1] + tx / l * s)))
            d.line(pts, fill=255, width=int(.42 / px * K), joint='curve')
    sen = Image.new('L', (N * K, N * K), 0); d = ImageDraw.Draw(sen)
    for linea in SENDAS: d.line([P(p) for p in linea], fill=255, width=int(.9 / px * K), joint='curve')
    for (x, z, r) in PISADAS: c = P((x, z)); rr = r / px * K; d.ellipse([c[0] - rr, c[1] - rr, c[0] + rr, c[1] + rr], fill=200)
    rod = np.asarray(rod.resize((N, N), Image.LANCZOS), np.float32) / 255; sen = np.asarray(sen.resize((N, N), Image.LANCZOS), np.float32) / 255
    rod = ndimage.gaussian_filter(rod, .7); sen = ndimage.gaussian_filter(sen, 1.6)
    g1 = ndimage.gaussian_filter(rng.random((N, N)).astype(np.float32), 1.0); g1 = (g1 - g1.min()) / (g1.max() - g1.min())
    sen = np.clip(sen * (.25 + 1.5 * g1), 0, 1)                    # pisadas sueltas, no una alfombra
    return np.clip(rod * .9 + sen * .75, 0, 1), rod


def nivel(nombre):
    n = NIV[nombre]; X, Z = malla(n); px = n['L'] / n['N']
    H = base(X, Z, px)
    imprime(H, n, CRAT, px * (6. if nombre == 'lejos' else 3.5 if nombre == 'medio' else 2.4))
    if nombre == 'cerca':
        aplana(H, X, Z)
        # tras aplanar: los cráteres nombrados pequeños y un micro-relieve vuelven a imprimirse para que el sitio no quede «de mesa»
        imprime(H, n, [c for c in NOMBRADOS if c[2] < 8], 0)
        chicos = []
        for (sx, sz, sr, _) in SITIOS:
            m = int(sr * sr * .05)
            for _ in range(m):
                a = rng.random() * 6.283; r = sr * 1.3 * math.sqrt(rng.random()); D = .6 + rng.random() ** 3 * 1.6
                x, z = sx + math.cos(a) * r, sz + math.sin(a) * r
                if any(math.hypot(x - lx, z - lz) < lr for (lx, lz, lr) in LIMPIO): continue
                chicos.append((x, z, D, .45 + rng.random() * .5))
        imprime(H, n, chicos, 0)
    return H, X, Z


def sombra(H, n):
    """margen de sol: tan(altura del sol) − pendiente máxima hacia el sol. > 0 = al sol. Se guarda continuo para afilarlo en el sombreador."""
    px = n['L'] / n['N']; N = n['N']
    dx, dz = SOL[0], SOL[2]; l = math.hypot(dx, dz); dx /= l; dz /= l
    jj, ii = np.meshgrid(np.arange(N, dtype=np.float32), np.arange(N, dtype=np.float32), indexing='ij')
    mx = np.full(H.shape, -1e9, np.float32)
    d = 1.0
    while d < N * .7:
        s = ndimage.map_coordinates(H, [jj + dz * d, ii + dx * d], order=1, mode='nearest')
        mx = np.maximum(mx, (s - H) / (d * px))
        d = d * 1.045 + .35
    return TAN_EL - mx


def guarda16(H, nombre, h0, esc):
    """altura en dos canales de 8 bits (R alto, G bajo): h = h0 + (R·256 + G)·esc"""
    q = np.clip(np.round((H - h0) / esc), 0, 65535).astype(np.uint16)
    im = np.zeros(H.shape + (3,), np.uint8); im[..., 0] = q >> 8; im[..., 1] = q & 255
    Image.fromarray(im).save(os.path.join(OUT, nombre), optimize=True)


META = {'sol': SOL, 'niveles': {}, 'sitios': SITIOS, 'nombrados': NOMBRADOS}
Hs = {}
for nombre in ['lejos', 'medio', 'cerca']:
    H, X, Z = nivel(nombre); n = NIV[nombre]; Hs[nombre] = H
    h0 = float(H.min()) - .5; rango = float(H.max()) - h0 + .5; esc = max(rango / 65535., .001)
    guarda16(H, f'alt-{nombre}.png', h0, esc)
    hue = np.zeros_like(H)
    if nombre == 'cerca':
        hue, rod = huellas(n); H -= rod * .035; Hs[nombre] = H; guarda16(H, f'alt-{nombre}.png', h0, esc)
    S = sombra(H, n)
    if nombre != 'lejos':
        # lo que hay fuera del nivel también da sombra: se toma la del nivel de fuera
        ext = 'lejos' if nombre == 'medio' else 'medio'; ne = NIV[ext]; Se = Hs['s-' + ext]
        u = (X - (ne['cx'] - ne['L'] / 2)) / ne['L'] * ne['N'] - .5; v = (Z - (ne['cz'] - ne['L'] / 2)) / ne['L'] * ne['N'] - .5
        Sx = ndimage.map_coordinates(Se, [v, u], order=1, mode='nearest')
        S = np.minimum(S, Sx + .06)      # con holgura: el nivel grueso no ve los detalles y no debe apagar el fino
    Hs['s-' + nombre] = S
    kS = 2.2 if nombre == 'cerca' else 1.6
    # R = margen de sol (128 = filo); G = huellas (solo cerca, lo rellena huellas.py); B = variación de albedo (eyecciones claras de cráteres frescos)
    r8 = np.clip(S * kS * 127 + 128, 0, 255)
    alb = np.zeros_like(H)
    px = n['L'] / n['N']; x0 = n['cx'] - n['L'] / 2; z0 = n['cz'] - n['L'] / 2
    for (x, z, D, e) in CRAT:
        if e > .32 or D < px * 3: continue
        alc = D * 3.5; i0 = max(int((x - alc - x0) / px), 0); i1 = min(int((x + alc - x0) / px) + 1, n['N']); j0 = max(int((z - alc - z0) / px), 0); j1 = min(int((z + alc - z0) / px) + 1, n['N'])
        if i1 - i0 < 2 or j1 - j0 < 2: continue
        xs = x0 + (np.arange(i0, i1) + .5) * px - x; zs = z0 + (np.arange(j0, j1) + .5) * px - z; XX, ZZ = np.meshgrid(xs, zs); rr = np.hypot(XX, ZZ) / (D / 2); ang = np.arctan2(ZZ, XX)
        rayos = .55 + .45 * np.sin(ang * 7 + x) * np.sin(ang * 13 + z) + .3 * np.sin(ang * 23 + D)
        alb[j0:j1, i0:i1] += (.32 - e) * 3. * np.exp(-np.maximum(rr - .9, 0) * (1.1 - .5 * rayos)) * np.clip(rr * 1.5 - .4, 0, 1)
    alb += R[6](X, Z) * .10 + R[4](X, Z) * .12 + R[8](X, Z) * .05
    b8 = np.clip(alb * 110 + 110, 0, 255)
    im = np.stack([r8, hue * 255, b8], -1).astype(np.uint8)
    Image.fromarray(im).save(os.path.join(OUT, f'luz-{nombre}.png'), optimize=True)
    META['niveles'][nombre] = dict(cx=n['cx'], cz=n['cz'], L=n['L'], N=n['N'], h0=h0, esc=esc, sombraK=kS)
    # vista previa con la luz del sol real
    gz, gx = np.gradient(H, px); nrm = np.stack([-gx, np.ones_like(H), -gz], -1); nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)
    lam = np.clip(nrm @ np.array(SOL), 0, 1) * np.clip(S * 40 + .5, 0, 1)
    Image.fromarray(np.clip(lam ** .5 * 255 * 1.6, 0, 255).astype(np.uint8)).resize((1024, 1024)).save(os.path.join(OUT, f'previa-{nombre}.jpg'), quality=88)
    print(nombre, 'h', round(float(H.min()), 1), round(float(H.max()), 1), 'esc', esc, 'sombra %', round(float((S < 0).mean() * 100), 1), flush=True)

json.dump(META, open(os.path.join(OUT, 'terreno.json'), 'w'))
np.save(os.path.join(OUT, 'cerca.npy'), Hs['cerca'].astype(np.float32))
print('cráteres', len(CRAT))
