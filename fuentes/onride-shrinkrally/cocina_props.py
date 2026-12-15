# SHRINK RALLY · objetos de la COCINA gigante modelados en Blender (sin low poly): gato, hormiga, tazón, púas de tenedor,
# cuchara, tostada con mantequilla, taza, salero, terrón, mantequilla, aros de cereal, mosca y carcasas de la cinta métrica.
# Un solo atlas de 2048 (color, normal, ORM) y una malla por pieza con su pivote en la base.
# Medidas: 1 unidad de Blender = 100 unidades del mundo de la cocina (el JS escala ×100). Todas miran a +y (Blender) = −z (three).
# Uso: python3 cocina_props.py prev [piezas,separadas,por,comas]  |  python3 cocina_props.py 2048  (hornea y exporta)
import sys, math
sys.path.insert(0, '/home/user/msgame/fuentes/onride-vehiculos')
from lib import *
from lib import _sel

TAG = 'cocina'
random.seed(11)
GRID = 3.0                    # separación entre piezas en la rejilla de trabajo (para que no se hagan sombra al hornear)
PIV = {}                      # pivote de cada pieza (coordenadas de mundo de trabajo)
SIZE = {}                     # tamaño de referencia de cada pieza (para el reparto de texturas y las vistas previas)
_mark = 0


def C(h):
    """Color sRGB hexadecimal → lineal."""
    c = [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)


def begin():
    global _mark
    _mark = len(OBJS)


def end(part, size, ox, piv=(0, 0, 0)):
    """Cierra una pieza: la mueve a su hueco de la rejilla, le pone nombre y peso de textura (más denso cuanto más pequeña)."""
    w = max(1.0, min(8.0, 1.7 / size))
    for o in OBJS[_mark:]:
        o['part'] = part; o['w'] = w
        o.location = (o.location.x + ox, o.location.y, o.location.z)
    PIV[part] = (piv[0] + ox, piv[1], piv[2]); SIZE[part] = size


def anillo(x, cy, cz, ry, rz, n=14):
    """Sección elíptica a lo largo de x (para lofts alargados)."""
    return [(x, cy + ry * math.cos(2 * PI * j / n), cz + rz * math.sin(2 * PI * j / n)) for j in range(n)]


# ======================================================================================================== GATO
def b_gato(ox):
    pel = M('pelo', color=C(0xd98a34), rough=.88, noise=.4, noisescale=16, noisecol=C(0x9a4e18), bumpnoise=1.3, bnscale=240, dirt=.45, dirtcol=C(0x3a1a08))
    bla = M('pelo_b', color=C(0xf4eee2), rough=.9, noise=.3, noisescale=9, noisecol=C(0xcdc2ae), bumpnoise=1.1, bnscale=240, dirt=.35, dirtcol=C(0x6a5a44))
    ros = M('rosa', color=C(0xe58aa0), rough=.55, bumpnoise=.25, bnscale=300, dirt=.25, dirtcol=C(0x60283a))
    ojo = M('ojo_gato', color=C(0xb8f030), rough=.1, emit=C(0xb8f030), estr=.5, dirt=0)
    pup = M('pupila', color=(.004, .004, .004), rough=.08, dirt=0)
    cic = lambda t: 1 - .28 * t
    begin()                                                              # ---- cuerpo
    sphere(1, (0, -.04, .52), pel, 64, 40, sca=(.30, .27, .40))
    sphere(1, (0, .17, .61), bla, 48, 30, sca=(.17, .12, .22))            # pecho blanco
    sphere(1, (0, .06, .93), pel, 40, 28, sca=(.16, .14, .20))            # cuello
    for s in (-1, 1):
        sphere(1, (s * .25, -.08, .22), pel, 48, 30, sca=(.17, .30, .22))   # muslos
        sphere(1, (s * .235, .16, .045), bla, 32, 20, sca=(.085, .15, .045))  # patas traseras
        tube(catmull([(s * .13, .15, .80), (s * .135, .20, .45), (s * .13, .235, .08)], 8), .082, pel, n=24, rfun=cic)   # patas delanteras
        sphere(1, (s * .13, .14, .78), pel, 32, 22, sca=(.095, .10, .11))                                            # hombro
        sphere(1, (s * .13, .265, .047), bla, 32, 20, sca=(.092, .13, .05))                                            # calcetín
    end('gato', 1.7, ox)
    begin()                                                              # ---- cabeza (gira hacia el camión)
    sphere(1, (0, .12, 1.16), pel, 64, 40, sca=(.20, .18, .165))
    sphere(1, (0, .265, 1.09), bla, 40, 26, sca=(.10, .075, .065))        # hocico
    sphere(1, (0, .24, 1.035), bla, 28, 18, sca=(.06, .05, .04))
    sphere(1, (0, .335, 1.125), ros, 24, 16, sca=(.03, .022, .02))        # nariz
    for s in (-1, 1):
        sphere(1, (s * .115, .17, 1.10), bla, 32, 22, sca=(.085, .09, .075))                                     # mejillas
        sphere(1, (s * .085, .28, 1.20), ojo, 32, 22, sca=(.036, .02, .04))                                      # ojo
        sphere(1, (s * .085, .298, 1.20), pup, 18, 14, sca=(.008, .006, .032))                                   # pupila rasgada
        prism([(-.075, 0), (.075, 0), (0, .18)], .04, (s * .12, .07, 1.275), (-.15, s * .35, 0), pel, bev=.014, seg=3)   # oreja
        prism([(-.05, 0), (.05, 0), (0, .12)], .02, (s * .12, .092, 1.285), (-.15, s * .35, 0), ros, bev=.008, seg=3)    # interior
        for k in (-1, 0, 1):                                                                                     # bigotes
            tube(catmull([(s * .075, .30, 1.09 + k * .02), (s * .2, .35, 1.10 + k * .05), (s * .34, .32, 1.07 + k * .075)], 6), .0016, bla, n=5)
    end('gato_cabeza', 0.5, ox, (0, .06, 1.0))
    begin()                                                              # ---- cola
    pts = catmull([(.22, -.26, .12), (.42, -.35, .10), (.58, -.28, .20), (.64, -.12, .38), (.60, .02, .58)], 10)
    tube(pts, .055, pel, n=24, rfun=lambda t: 1 - .25 * t)
    sphere(.0415, pts[-1], pel, 24, 16)
    end('gato_cola', 0.8, ox, (.2, -.26, .12))


# ======================================================================================================== HORMIGA
def b_hormiga(ox):
    cu = M('hormiga', color=C(0x4a1c0a), rough=.2, bumpnoise=.2, bnscale=500, dirt=.25, dirtcol=C(0x0a0402), noise=.4, noisescale=14, noisecol=C(0x1a0a04))
    ne = M('hormiga_ojo', color=(.003, .003, .003), rough=.05, dirt=0)
    ps = lambda t: 1 - .55 * t
    begin()
    sphere(1, (0, -.115, .105), cu, 40, 28, sca=(.065, .095, .062))      # abdomen
    sphere(1, (0, -.03, .118), cu, 32, 22, sca=(.038, .052, .04))        # tórax
    sphere(1, (0, -.065, .108), cu, 24, 16, sca=(.022, .026, .022))      # pecíolo
    sphere(1, (0, .06, .125), cu, 36, 24, sca=(.05, .055, .045))         # cabeza
    for s in (-1, 1):
        sphere(1, (s * .036, .082, .148), ne, 20, 14, sca=(.018, .022, .02))    # ojos negros brillantes
        prism([(0, 0), (.02, 0), (.003, .035)], .008, (s * .018, .108, .105), (0, 0, 0), cu, bev=.002, seg=2)   # mandíbulas
        tube(catmull([(s * .018, .10, .165), (s * .035, .14, .215), (s * .085, .185, .235)], 6), .0045, cu, n=8, rfun=lambda t: 1 - .4 * t)   # antenas
        for k, y in enumerate((.005, -.035, -.075)):                    # patas (la delantera derecha saluda: pieza aparte)
            if s == 1 and k == 0: continue
            tube(catmull([(s * .028, y, .10), (s * .075, y + (.02 if k == 0 else -.01 * k), .165), (s * .115, y + (.04 if k == 0 else -.02 * k), .005)], 8), .0095, cu, n=12, rfun=ps)
    end('hormiga', 0.26, ox)
    begin()
    tube(catmull([(.028, .005, .10), (.075, .04, .17), (.09, .10, .23)], 8), .0095, cu, n=10, rfun=ps)
    end('hormiga_pata', 0.2, ox, (.028, .005, .10))


# ======================================================================================================== TAZÓN + AROS
def b_cuenco(ox):
    po = M('porcelana', color=C(0xf4f1ea), rough=.16, dirt=.3, dirtcol=C(0x8a8478), bumpnoise=.05, bnscale=500)
    az = M('azul_loza', color=C(0x2e6fb5), rough=.15, dirt=.2, dirtcol=C(0x0a2040))
    prof = [(0, 0), (.30, 0), (.312, .007), (.335, .022), (.40, .052), (.45, .10), (.465, .14), (.4705, .17), (.4695, .1745), (.4655, .1773), (.4585, .178),
            (.4515, .1773), (.4475, .1745), (.4465, .17), (.4415, .14), (.431, .10), (.375, .052), (.325, .034), (.30, .03), (0, .03)]
    begin()
    lathe(prof, (0, 0, 0), mat=po, n=128, sharp=55)
    torus(.4688, .0085, (0, 0, .146), mat=az, n=128, m=10)
    torus(.4585, .0055, (0, 0, .108), mat=az, n=128, m=10)
    end('cuenco', 0.94, ox)


def b_aros(ox):
    for i, (col, nc) in enumerate(((0xe8b25a, 0xa86a1a), (0xd9923a, 0x8a4a10), (0xf0c97a, 0xc08a30))):
        m = M('aro%d' % i, color=C(col), rough=.78, noise=.7, noisescale=60, noisecol=C(nc), bumpnoise=1.2, bnscale=500, dirt=.3, dirtcol=C(0x5a3008))
        begin()
        torus(.026, .0115, (0, 0, .0115), mat=m, n=32, m=14, name='aro')
        end('aro%d' % i, 0.07, ox + i * .12)


# ======================================================================================================== PÚAS Y CUCHARA
def acero(nom='acero'):
    return M(nom, color=C(0xc9ced4), rough=.2, metal=1.0, bumpnoise=.18, bnscale=700, dirt=.25, dirtcol=C(0x2a2e34), wear=.4, wearcol=C(0xeef0f2))


def b_pua(ox):
    pts = [(-.0375, 0), (.0375, 0), (.0375, .21)]
    for k in range(1, 12):                                              # punta redondeada
        a = PI * k / 12; pts.append((.0375 * math.cos(a), .21 + .0375 * math.sin(a)))
    pts.append((-.0375, .21))
    begin()
    prism(pts, .018, (0, 0, 0), (0, 0, 0), acero(), bev=.005, seg=3)
    end('pua', 0.26, ox)


def b_mango(ox):
    pts = [(-.45, -.03), (-.40, -.04), (.20, -.055), (.40, -.07), (.45, -.06), (.45, .06), (.40, .07), (.20, .055), (-.40, .04), (-.45, .03)]
    pts = [(p[0], p[1]) for p in fillet([(p[0], p[1], 0) for p in pts], .03, 5, True)]
    begin()
    prism(pts, .03, (0, 0, .015), (PI / 2, 0, 0), acero('acero2'), bev=.008, seg=3)
    end('mango', 0.9, ox)


def b_cuchara(ox):
    m = acero('cuchara_m')
    R_, D_ = .105, .05
    ext = [(R_ * math.sin(a), D_ * (1 - math.cos(a))) for a in [PI / 2 * k / 14 for k in range(0, 15)]]
    prof = [(r, z) for r, z in ext] + [(max(r - .007, 0), z + .007) for r, z in reversed(ext)]
    begin()
    b = lathe(prof, (0, 0, 0), mat=m, n=64, sharp=60); b.scale = (1.55, 1.0, 1.0)
    secs = []
    for i in range(16):
        t = i / 15; x = .14 + t * .68
        wy = .018 + .012 * math.sin(min(1, t * 1.6) * PI / 2) + .02 * (t ** 3)
        zc = D_ * 1.05 + .035 * math.sin(t * PI * .5) - .02 * (t ** 2)
        secs.append(anillo(x, 0, zc, wy, .0055, 14))
    loft(secs, m, sharp=0, sub=1)
    end('cuchara', 0.9, ox, (0, 0, .03))


# ======================================================================================================== TOSTADA
def b_tostada(ox):
    base = [(-.31, -.28), (.31, -.28), (.31, -.02), (.35, .04), (.35, .12), (.28, .25), (.16, .28), (0, .24), (-.16, .28), (-.28, .25), (-.35, .12), (-.35, .04), (-.31, -.02)]
    out = [(p[0], p[1]) for p in fillet([(p[0], p[1], 0) for p in base], .06, 6, True)]
    cx, cy, rr = .30, .17, .13                                          # mordisco

    def muerde(P, r):
        res = []
        for p in P:
            d = math.hypot(p[0] - cx, p[1] - cy)
            res.append(p if d >= r else (cx + (p[0] - cx) / max(d, 1e-6) * r, cy + (p[1] - cy) / max(d, 1e-6) * r))
        return res
    out = muerde(out, rr)
    cor = M('corteza', color=C(0x7a3f14), rough=.8, noise=.6, noisescale=14, noisecol=C(0x3a1a06), bumpnoise=.9, bnscale=120, dirt=.4, dirtcol=C(0x2a1204))
    mig = M('miga', color=C(0xe2a64e), rough=.88, noise=.75, noisescale=7, noisecol=C(0x8a4a14), vor=.45, vscale=70, bumpnoise=.9, bnscale=160, dirt=.35, dirtcol=C(0x5a3008))
    mant = M('mantequilla_t', color=C(0xf5d870), rough=.22, noise=.3, noisescale=16, noisecol=C(0xc9a030), dirt=.2, dirtcol=C(0x6a5010))

    def capa(pts, z, th, mat, bev):
        return slab([(p[0], p[1], z) for p in pts], th, mat, bev=bev, seg=3)
    begin()
    capa(out, .058, .058, cor, .012)
    inn = muerde([(p[0] * .93, p[1] * .93 - .008) for p in out], rr + .02)
    capa(inn, .066, .012, mig, .004)
    pt = [(p[0], p[1]) for p in fillet([(-.18, -.14, 0), (.02, -.17, 0), (.14, -.05, 0), (.10, .10, 0), (-.04, .13, 0), (-.17, .02, 0)], .06, 6, True)]
    capa(pt, .071, .006, mant, .0025)
    end('tostada', 0.7, ox)


# ======================================================================================================== MENAJE
def b_taza(ox):
    az = M('taza', color=C(0x2e86c1), rough=.12, dirt=.3, dirtcol=C(0x0a2a40), bumpnoise=.05, bnscale=400)
    ca = M('cafe', color=C(0x3a1a08), rough=.08, dirt=0)
    prof = [(0, 0), (.20, 0), (.208, .006), (.222, .02), (.24, .20), (.245, .36), (.2435, .365), (.2395, .367), (.2345, .365), (.2315, .36), (.215, .2), (.19, .03), (0, .03)]
    begin()
    lathe(prof, (0, 0, 0), mat=az, n=96, sharp=55)
    cyl(.2275, .006, (0, 0, .3), mat=ca, n=64, bev=.001, seg=1)
    torus(.14, .03, (.255, 0, .2), (PI / 2, 0, 0), az, n=32, m=14, arc=PI * 1.25, a0=-PI * .62)
    end('taza', 0.4, ox)


def b_salero(ox):
    lo = M('salero', color=C(0xf4f1ea), rough=.14, dirt=.25, dirtcol=C(0x8a8478))
    ac = acero('salero_t')
    ho = M('agujero', color=(.01, .01, .01), rough=.9, dirt=0)
    prof = [(0, 0), (.15, 0), (.17, .012), (.18, .06), (.17, .30), (.155, .40), (.16, .425), (.158, .435), (0, .435)]
    begin()
    lathe(prof, (0, 0, 0), mat=lo, n=64, sharp=50)
    lathe([(0, .425), (.162, .425), (.168, .44), (.15, .50), (.10, .58), (0, .60)], (0, 0, 0), mat=ac, n=64, sharp=60)
    for i in range(14):
        r = .052 if i < 7 else .085
        a = 2 * PI * (i % 7) / 7 + (0 if i < 7 else PI / 7)
        sphere(.011, (r * math.cos(a), r * math.sin(a), .595 - r * .55), ho, 10, 8)
    sphere(.011, (0, 0, .596), ho, 10, 8)
    end('salero', 0.6, ox)


def b_terron(ox):
    az = M('azucar', color=C(0xfaf6ec), rough=.55, noise=.35, noisescale=40, noisecol=C(0xd8d0c0), bumpnoise=1.6, bnscale=900, dirt=.3, dirtcol=C(0x8a8070))
    begin()
    box(.14, .14, .14, (0, 0, .07), mat=az, bev=.012, seg=3)
    end('terron', 0.14, ox)


def b_mantequilla(ox):
    pl = M('plato', color=C(0xf4f1ea), rough=.16, dirt=.3, dirtcol=C(0x8a8478))
    ma = M('mantequilla', color=C(0xf3d56a), rough=.24, noise=.35, noisescale=18, noisecol=C(0xd0a82c), bumpnoise=.25, bnscale=200, dirt=.3, dirtcol=C(0x7a5a10))
    fo = M('papel', color=C(0xd9dce0), rough=.32, metal=.9, bumpnoise=.5, bnscale=160, dirt=.35, dirtcol=C(0x4a4e54))
    begin()
    box(.95, .55, .03, (0, 0, .015), mat=pl, bev=.015, seg=4)
    box(.70, .30, .27, (0, 0, .165), mat=ma, bev=.018, seg=3)
    box(.46, .31, .20, (-.12, 0, .14), mat=fo, bev=.014, seg=3, name='papel')
    box(.24, .31, .075, (.12, 0, .26), (0, -.28, 0), mat=fo, bev=.01, seg=3, name='papel2')
    end('mantequilla', 0.95, ox)


def b_carcasa(ox, oscura, part):
    pl = M('cinta_pl%d' % oscura, color=C(0x2a2a2e) if oscura else C(0xf0c800), rough=.28, bumpnoise=.1, bnscale=500, dirt=.35, dirtcol=C(0x2a1a00),
           wear=.5 if not oscura else .3, wearcol=C(0xfff0a0 if not oscura else 0x6a6a70))
    ne = M('cinta_neg', color=C(0x141416), rough=.4, dirt=.2)
    ac = acero('cinta_ac')
    begin()
    cushion(.52, .36, .30, (0, 0, .15), mat=pl, r=.08, puff=.02)
    box(.12, .30, .035, (.27, 0, .09), mat=ne, bev=.006, seg=2)           # ranura de la cinta
    prism([(0, 0), (.07, 0), (.07, .045), (0, .045)], .015, (.30, 0, .035), mat=ac, bev=.004, seg=2)   # gancho
    box(.10, .06, .02, (0, 0, .305), mat=ne, bev=.006, seg=2)             # botón
    cyl(.045, .015, (-.1, -.19, .15), (PI / 2, 0, 0), mat=ne, n=24, bev=.004)
    end(part, 0.52, ox)


def b_mosca(ox):
    cu = M('mosca', color=C(0x1a1a1c), rough=.2, bumpnoise=.2, bnscale=500, dirt=.2, noise=.4, noisescale=40, noisecol=C(0x2a3a3a))
    oj = M('mosca_ojo', color=C(0xb02010), rough=.1, dirt=0)
    al = M('mosca_ala', color=C(0xcfe6ff), rough=.1, alpha=.45, dirt=0)
    begin()
    sphere(1, (0, -.04, .06), cu, 28, 18, sca=(.03, .05, .026))
    sphere(1, (0, .005, .075), cu, 24, 16, sca=(.026, .03, .026))
    sphere(1, (0, .045, .072), cu, 24, 16, sca=(.022, .022, .022))
    for s in (-1, 1):
        sphere(1, (s * .017, .055, .08), oj, 20, 14, sca=(.014, .015, .017))
        for k in (-1, 0, 1):
            tube(catmull([(s * .014, .005 + k * .015, .06), (s * .045, .005 + k * .02, .075), (s * .06, .005 + k * .03, .005)], 5), .0016, cu, n=5)
    end('mosca', 0.07, ox, (0, 0, .07))
    for s in (-1, 1):                                                   # alas translúcidas: salen como cristal_* sin hornear
        P = [(0, .02, .105), (s * .08, .0, .13), (s * .115, -.05, .115), (s * .075, -.085, .095), (0, -.03, .09)]
        if s > 0: P = P[::-1]
        o = slab([(p[0] + ox, p[1], p[2]) for p in P], .0012, al, bev=0, name='ala%d' % s)
        o['part'] = ''


# ======================================================================================================== CONJUNTO
def build():
    x = 4.0
    for f in (b_gato, b_hormiga, b_cuenco, b_pua, b_mango, b_cuchara, b_tostada, b_taza, b_salero, b_mantequilla, b_mosca):
        f(x); x += GRID + (1.5 if f in (b_gato, b_cuenco, b_tostada, b_mantequilla) else 0)
    b_aros(x); x += GRID
    b_carcasa(x, 0, 'carcasa_a'); x += GRID
    b_carcasa(x, 1, 'carcasa_b')
    b_terron(0)                                   # el sobrante del atlas: su pivote es el origen
    return PIV


# ======================================================================================================== VISTAS PREVIAS
def vistas(prefijo, samples=24, res=(560, 480), solo=None):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
    bg.inputs[0].default_value = (.72, .76, .82, 1); bg.inputs[1].default_value = .9
    for nm, loc, rot, e, s in (('key', (-4, -6, 6), (.9, 0, -.5), 900, 6), ('fill', (6, -3, 3), (1.2, 0, .9), 350, 6), ('rim', (0, 6, 4), (-1.0, 0, PI), 400, 5)):
        ld = bpy.data.lights.new(nm, 'AREA'); ld.energy = e; ld.size = s; lo = bpy.data.objects.new(nm, ld); lo.location = loc; lo.rotation_euler = rot; bpy.context.scene.collection.objects.link(lo)
    mt = M('suelo_prev', color=(.6, .5, .38), rough=.5, dirt=0)
    g = suelo(0, mt); g.scale = (40, 40, 1)
    for nm, piv in PIV.items():
        if solo and nm not in solo: continue
        sz = SIZE[nm]; cx = piv[0]; cz = piv[2]
        look = (cx, 0, max(sz * .35, .05)) if nm not in ('gato_cabeza', 'gato_cola', 'hormiga_pata') else (cx, 0, cz)
        d = max(sz * 2.1, .5)
        render(OUT + prefijo + nm + '.jpg', (cx - d * .55, d * .85, look[2] + d * .35), look, 40, res=res, samples=samples)
    bpy.data.objects.remove(g)


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    mode = args[0] if args else '2048'
    solo = args[1].split(',') if len(args) > 1 else None
    reset(); piv = build()
    dg = bpy.context.evaluated_depsgraph_get()
    print('OBJETOS', len(OBJS), 'TRIS', sum(sum(len(p.vertices) - 2 for p in o.evaluated_get(dg).data.polygons) for o in OBJS if o.type == 'MESH'))
    if mode == 'prev':
        vistas('c_prev_', solo=solo)
    else:
        E = Vector((0, 0, 0))

        def wfun(cen, nn):                            # anula la bajada de resolución por la distancia a los ojos y por mirar hacia atrás
            d = (cen - E).length; k = 1 + max(0, d - .6) * .55
            return k / (.6 if nn.dot((E - cen).normalized()) < -.25 else 1.0)
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, eye=(0, 0, 0), pivots=piv, emis=False, wfun=wfun)
        objs[0].name = 'terron'
        export(TAG, objs + glass)
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
        vistas('c_final_', samples=48, solo=solo)
