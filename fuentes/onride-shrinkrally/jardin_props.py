# SHRINK RALLY · objetos del JARDÍN modelados en Blender: puente de cuchara de madera, tiestos con plantas, regadera, mariquita, lombriz,
# embudo naranja, hierba, flores, setas y piedras. Un atlas de 2048 (color, normal, ORM), una malla por pieza con pivote en la base.
# Medidas: 1 unidad de Blender = 10 unidades del mundo del jardín (el JS escala ×10). Todo mira a +y (Blender) = −z (three).
# Usa begin/end/C de cocina_props.py. Uso: python3 jardin_props.py prev [piezas]  |  python3 jardin_props.py 2048
import sys, math
sys.path.insert(0, '/home/user/msgame/fuentes/onride-shrinkrally')
from cocina_props import *
import cocina_props as CP

TAG = 'jardin'
random.seed(31)


def hoja(p0, yaw, L, Wd, rise, droop, mat, n=9, curl=.012, fino=False):
    """Hoja o brizna: lámina curvada que sube `rise`, avanza `L` y se dobla por su propio peso (`droop`)."""
    d = Vector((math.cos(yaw), math.sin(yaw), 0)); side = Vector((-math.sin(yaw), math.cos(yaw), 0)); p0 = Vector(p0); secs = []
    for i in range(n + 1):
        t = i / n; c = p0 + d * (L * t) + Vector((0, 0, rise * t - droop * t * t)); w = Wd * max(.04, math.sin(math.pi * (t * .94 + .03))) ** .8 if Wd > .02 else Wd * (1 - t * .92)
        secs.append([c + side * w, c + Vector((0, 0, curl * 1.8)), c - side * w] if fino else [c + side * w + Vector((0, 0, curl)), c + Vector((0, 0, curl * 1.8)), c - side * w + Vector((0, 0, curl)), c - Vector((0, 0, curl * .6))])
    return loft(secs, mat, sharp=0, cap0=False, cap1=False, name='hoja')


def lumpy(ob, amp=.12, seed=1):
    r = random.Random(seed); f = [(r.uniform(1.5, 3.5), r.uniform(0, 6.3)) for _ in range(9)]
    for v in ob.data.vertices:
        x, y, z = v.co; k = 1 + amp * (math.sin(f[0][0] * x * 4 + f[0][1]) * math.sin(f[1][0] * y * 4 + f[1][1]) + math.sin(f[2][0] * z * 6 + f[2][1]) * .6 + math.sin(f[3][0] * (x + y) * 5 + f[3][1]) * .5)
        v.co = Vector((x * k, y * k, z * k))
    return ob


# ======================================================================================================== PUENTE (mango de cuchara de madera) Y CUENCO
def madera_c(n='madera_j'):
    return M(n, color=C(0xb98650), rough=.6, noise=.6, noisescale=22, noisecol=C(0x7a4a22), bumpnoise=.5, bnscale=260, vor=.15, vscale=14, dirt=.4, dirtcol=C(0x3a2210))


def b_puente(ox):
    m = madera_c()
    secs = []
    for i in range(41):
        t = i / 40; x = -4.3 + 8.6 * t
        e = min(1.0, math.sqrt(max(0, 1 - (max(0, abs(t - .5) - .46) / .04) ** 2)))          # extremos redondeados
        wy = .27 * (.8 + .2 * math.sin(t * PI)) * e + .002; zc = .035 + .0 * t
        secs.append(anillo(x, 0, zc, wy, .033 * max(e, .3), 18))
    begin()
    loft(secs, m, sharp=0, sub=1)
    end('puente', 8.6, ox, (0, 0, 0))


def b_cuenco_madera(ox):
    m = madera_c('madera_j2')
    R_, D_ = .7, .17
    ext = [(R_ * math.sin(a), D_ * (1 - math.cos(a))) for a in [PI / 2 * k / 16 for k in range(0, 17)]]
    prof = [(r, z) for r, z in ext] + [(max(r - .035, 0), z + .035) for r, z in reversed(ext)]
    begin()
    b = lathe(prof, (0, 0, 0), mat=m, n=96, sharp=60); b.scale = (1.2, .8, 1.0)
    end('cuenco_madera', 1.7, ox)


# ======================================================================================================== TIESTO CON PLANTA
def b_tiesto(ox):
    te = M('terracota', color=C(0xc4673a), rough=.75, noise=.6, noisescale=14, noisecol=C(0x8a3a1c), bumpnoise=.7, bnscale=300, vor=.1, vscale=10, dirt=.45, dirtcol=C(0x2a1408))
    ti = M('tierra_t', color=C(0x3a2616), rough=1.0, bumpnoise=1.4, bnscale=500, noise=.5, noisescale=40, noisecol=C(0x1a0e06), dirt=.3, dirtcol=C(0x080402))
    ho = M('hoja_t', color=C(0x2f8f3c), rough=.45, noise=.5, noisescale=12, noisecol=C(0x1a5a22), bumpnoise=.4, bnscale=600, dirt=.35, dirtcol=C(0x082a0c))
    begin()
    lathe([(0, 0), (.68, 0), (.72, .02), (.76, .05), (.95, .78), (1.0, .80), (1.02, .86), (.98, .9), (.92, .905), (.88, .88), (.82, .75), (.7, .1), (.0, .1)][:-2] + [(.84, .78), (.0, .78)], (0, 0, 0), mat=te, n=64, sharp=50)
    cyl(.86, .02, (0, 0, .78), mat=ti, n=48, bev=.004)
    for k in range(7):
        a = k / 7 * 2 * PI
        hoja((math.cos(a) * .14, math.sin(a) * .14, .8), a, .55 + .12 * (k % 3), .2, .5 + .2 * (k % 2), .35, ho, n=10, curl=.02)
    for k in range(5):
        a = k / 5 * 2 * PI + .3
        hoja((math.cos(a) * .05, math.sin(a) * .05, .8), a, .25, .17, 1.0 + .12 * (k % 2), .15, ho, n=10, curl=.02)
    end('tiesto', 2.0, ox)


# ======================================================================================================== REGADERA
def b_regadera(ox):
    az = M('regadera', color=C(0x2e86c1), rough=.3, metal=.6, noise=.3, noisescale=10, noisecol=C(0x1a5a8a), bumpnoise=.15, bnscale=500, dirt=.4, dirtcol=C(0x0a2036), wear=.5, wearcol=C(0xc8d4dc))
    begin()
    lathe([(0, 0), (.5, 0), (.52, .02), (.52, .66), (.5, .7), (.0, .7)], (0, 0, 0), mat=az, n=64, sharp=40)
    for z in (.18, .34, .5): torus(.52, .012, (0, 0, z), mat=az, n=64, m=8)
    tube(catmull([(-.4, 0, .1), (-.75, 0, .35), (-1.1, 0, .85)], 8), .075, az, n=24, rfun=lambda t: 1 - .35 * t)
    lathe([(0, 0), (.15, 0), (.17, .02), (.0, .02)], (-1.12, 0, .86), (0, -.45, 0), mat=az, n=32, sharp=40)
    tube(catmull([(.35, 0, .65), (.75, 0, .75), (.8, 0, .35), (.5, 0, .05)], 8), .045, az, n=16)
    end('regadera', 1.2, ox)


# ======================================================================================================== MARIQUITA Y LOMBRIZ
def b_mariquita(ox):
    ro = M('mariquita_r', color=C(0xd62b1f), rough=.12, bumpnoise=.08, bnscale=500, dirt=.25, dirtcol=C(0x2a0402))
    ne = M('mariquita_n', color=C(0x0a0a0a), rough=.2, dirt=0)
    bl = M('mariquita_b', color=C(0xf4f4f0), rough=.2, dirt=0)
    begin()
    sphere(1, (0, -.02, .09), ro, 48, 24, sca=(.16, .2, .115))
    box(.004, .38, .01, (0, -.02, .205), mat=ne, bev=.0008, seg=1)
    for sx, sy in ((-1, 1), (1, 1), (-1, -1), (1, -1), (-1, -.2), (1, -.2)):
        c = Vector((sx * .085, -.02 + sy * .08, 0)); z = .09 + .115 * math.sqrt(max(0, 1 - (c.x / .16) ** 2 - ((c.y + .02) / .2) ** 2))
        sphere(.028, (c.x, c.y, z - .002), ne, 16, 10, sca=(1, 1, .35))
    sphere(1, (0, .2, .075), ne, 32, 20, sca=(.085, .065, .06))
    for s in (-1, 1): sphere(.016, (s * .04, .245, .09), bl, 12, 8)
    for s in (-1, 1):
        for y in (.12, -.02, -.14): tube(catmull([(s * .1, y, .045), (s * .15, y, .04), (s * .19, y + .01, .0)], 5), .006, ne, n=6)
        tube(catmull([(s * .03, .26, .1), (s * .06, .32, .15), (s * .1, .35, .16)], 5), .004, ne, n=6)
    end('mariquita', 0.4, ox)


def b_lombriz(ox):
    lo = M('lombriz', color=C(0xe8a0a0), rough=.3, noise=.4, noisescale=18, noisecol=C(0xc06a72), bumpnoise=.3, bnscale=700, dirt=.3, dirtcol=C(0x5a2a30))
    begin()
    sphere(1, (0, 0, 0), lo, 24, 14, sca=(.11, .11, .11))
    torus(.108, .012, (0, 0, 0), mat=lo, n=24, m=6)
    for z in (-.05, .05): torus(.095, .008, (0, 0, z), mat=lo, n=24, m=6)
    end('lombriz', 0.22, ox, (0, 0, 0))


# ======================================================================================================== EMBUDO
def b_embudo(ox):
    na = M('embudo', color=C(0xff7a14), rough=.18, bumpnoise=.06, bnscale=500, noise=.2, noisescale=8, noisecol=C(0xd05a08), dirt=.3, dirtcol=C(0x5a1a00), wear=.3, wearcol=C(0xffd8a0))
    cl = M('embudo_r', color=C(0xffb347), rough=.15, dirt=.2, dirtcol=C(0x6a3a08))
    begin()
    prof = [(.0, -.02), (.4, -.02), (.45, 0), (.5, .02), (.54, .6), (.7, 1.0), (1.3, 1.9), (2.1, 2.65), (3.0, 3.4), (3.0, 3.44), (2.96, 3.45), (2.94, 3.42), (2.93, 3.38), (2.05, 2.62), (1.25, 1.86), (.66, .96), (.5, .6), (.0, .6)]
    lathe(prof, (0, 0, 0), mat=na, n=96, sharp=35)
    torus(3.0, .14, (0, 0, 3.41), mat=cl, n=96, m=12)
    for z in (.9, 1.7, 2.5): torus(.5 + (z * .72) * (1 if z < 2 else 1.15) - .02, .018, (0, 0, z), mat=na, n=96, m=8) if False else None
    end('embudo', 6.0, ox)


# ======================================================================================================== HIERBA, FLORES, SETAS, PIEDRAS
def b_hierba(ox):
    vd = M('hierba_m', color=C(0x3f8f3a), rough=.5, noise=.6, noisescale=20, noisecol=C(0x6aa84a), bumpnoise=.3, bnscale=500, dirt=.4, dirtcol=C(0x0a2a0c))
    begin()
    for k in range(6):
        a = k / 6 * 2 * PI + (k % 2) * .3
        hoja((math.cos(a) * .03, math.sin(a) * .03, 0), a, .12 + .12 * (k % 3), .03, .55 + .1 * (k % 4), .25 + .12 * (k % 3), vd, n=5, curl=.006, fino=True)
    end('hierba', 0.65, ox)


def b_flor(ox):
    ta = M('tallo', color=C(0x3a8a3a), rough=.5, bumpnoise=.2, bnscale=500, dirt=.3, dirtcol=C(0x0a2a0c))
    pe = M('petalo', color=C(0xfaf8f0), rough=.5, noise=.3, noisescale=30, noisecol=C(0xd8d4c0), dirt=.2, dirtcol=C(0x8a8470))
    ce = M('flor_c', color=C(0xf2b81a), rough=.6, bumpnoise=1.2, bnscale=700, dirt=.3, dirtcol=C(0x6a4a00))
    ho = M('hoja_t', color=C(0x2f8f3c), rough=.45, noise=.5, noisescale=12, noisecol=C(0x1a5a22), bumpnoise=.4, bnscale=600, dirt=.35, dirtcol=C(0x082a0c))
    begin()
    tube(catmull([(0, 0, 0), (.02, .0, .5), (.0, .03, .9), (-.02, .06, 1.2)], 3), .016, ta, n=5, rfun=lambda t: 1 - .2 * t)
    cx = (-.02, .06, 1.2)
    for k in range(10):
        a = k / 10 * 2 * PI
        hoja((cx[0] + math.cos(a) * .035, cx[1] + math.sin(a) * .035, cx[2] + .01), a, .17, .04, .02, .0, pe, n=3, curl=.004, fino=True)
    sphere(.045, (cx[0], cx[1], cx[2] + .015), ce, 10, 6, sca=(1, 1, .6))
    for a in (.5, 3.6): hoja((0, 0, .08), a, .3, .05, .12, .12, ho, n=8, curl=.008)
    end('flor', 1.3, ox)


def b_seta(ox):
    ca = M('seta_c', color=C(0xc8281e), rough=.3, bumpnoise=.1, bnscale=400, dirt=.3, dirtcol=C(0x300404))
    pi = M('seta_p', color=C(0xf2ecdc), rough=.5, bumpnoise=.4, bnscale=300, dirt=.3, dirtcol=C(0x6a5a40))
    begin()
    lathe([(0, 0), (.07, 0), (.06, .12), (.055, .22), (.09, .26), (.0, .26)], (0, 0, 0), mat=pi, n=32, sharp=50)
    lathe([(0, .46), (.1, .45), (.2, .39), (.26, .3), (.24, .25), (.07, .24), (0, .24)], (0, 0, 0), mat=ca, n=48, sharp=50)
    for i, (a, r, z) in enumerate(((0, .1, .452), (1.7, .17, .42), (3.3, .15, .43), (4.6, .2, .38), (5.6, .08, .455), (2.5, .22, .33))):
        sphere(.03, (math.cos(a) * r, math.sin(a) * r, z), pi, 12, 8, sca=(1, 1, .35))
    end('seta', 0.46, ox)


def b_piedra(ox, k):
    pi = M('piedra%d' % k, color=C((0xa49c8a, 0x8e8a80)[k]), rough=.8, noise=.5, noisescale=10, noisecol=C((0x6a6454, 0x5a5850)[k]), bumpnoise=.5, bnscale=260, vor=.12, vscale=12, dirt=.3, dirtcol=C(0x2a261c))
    begin()
    lumpy(sphere(1, (0, 0, .11), pi, 22, 15, sca=(.28 + k * .06, .22, .15 + k * .03)), .12, k + 3)
    end('piedra%d' % k, 0.4, ox)


# ======================================================================================================== CONJUNTO
def build():
    x = 12.0
    for f, a in ((b_puente, ()), (b_cuenco_madera, ()), (b_tiesto, ()), (b_regadera, ()), (b_mariquita, ()), (b_lombriz, ()), (b_embudo, ()), (b_hierba, ()), (b_flor, ()), (b_seta, ()), (b_piedra, (0,)), (b_piedra, (1,))):
        f(x, *a); x += 12.0 if f is b_puente else 3.5
    begin(); box(.01, .01, .01, (0, 0, .005), mat=M('sobrante_j', color=(.5, .5, .5), rough=.8)); [o.__setitem__('part', '') for o in OBJS[CP._mark:]]
    return CP.PIV


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    mode = args[0] if args else '2048'
    solo = args[1].split(',') if len(args) > 1 else None
    reset(); piv = build()
    dg = bpy.context.evaluated_depsgraph_get()
    print('OBJETOS', len(OBJS), 'TRIS', sum(sum(len(p.vertices) - 2 for p in o.evaluated_get(dg).data.polygons) for o in OBJS if o.type == 'MESH'))
    if mode == 'prev':
        CP.vistas('j_prev_', solo=solo)
    else:
        E = Vector((0, 0, 0))

        def wfun(cen, nn):
            d = (cen - E).length; k = 1 + max(0, d - .6) * .55
            return k / (.6 if nn.dot((E - cen).normalized()) < -.25 else 1.0)
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, eye=(0, 0, 0), pivots=piv, emis=False, wfun=wfun)
        objs[0].name = 'sobrante'
        export(TAG, objs + glass)
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
        CP.vistas('j_final_', samples=48, solo=solo)
