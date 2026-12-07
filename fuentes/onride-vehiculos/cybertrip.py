# CYBERTRIP · moto a reacción con sidecar: carenado metálico con líneas de neón cian y magenta, turbina delante, tobera detrás, sidecar para Mevi y bogies sobre la vía.
import sys, math
sys.path.insert(0, '/home/user/veh/src')
from lib import *

TAG = 'cybertrip'
RZ = -1.25; XB = .27; XS = -.50
random.seed(5)
KEYS = [(-1.28, .05, -.50, -.60), (-1.08, .10, -.46, -.70), (-.82, .15, -.50, -.86), (-.55, .175, -.60, -.99), (-.32, .175, -.745, -1.03), (.06, .18, -.745, -1.04),
        (.22, .21, -.58, -1.04), (.5, .235, -.5, -1.04), (.8, .265, -.45, -1.05), (1.02, .285, -.47, -1.075), (1.3, .29, -.5, -1.085), (1.52, .272, -.525, -1.06)]


def key(y):
    for i in range(len(KEYS) - 1):
        a = KEYS[i]; b = KEYS[i + 1]
        if y <= b[0] or i == len(KEYS) - 2:
            t = max(0, min(1, (y - a[0]) / (b[0] - a[0]))); t = t * t * (3 - 2 * t)
            return [a[k] + (b[k] - a[k]) * t for k in (1, 2, 3)]


def body(y, ang, off=0.0, p=2.7):
    a, zt, zb = key(y); zc = (zt + zb) / 2; h = (zt - zb) / 2; c = math.cos(ang); s = math.sin(ang)
    return Vector((XB + (a + off) * math.copysign(abs(c) ** (2 / p), c), y, zc + (h + off) * math.copysign(abs(s) ** (2 / p), s)))


sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
SY0 = -.92; SY1 = 1.12
def Bs(y): return .31 * (.35 + .65 * sm(SY0, SY0 + .3, y)) * (1 - .9 * sm(.45, SY1, y) ** 1.6)
def Zgs(y): return -.555 - .12 * sm(.5, SY1, y) ** 2
def Zks(y): return -1.04 + .17 * sm(.4, SY1, y) ** 2 + .1 * (1 - sm(SY0, SY0 + .3, y))
def tub(y, t, off=0.0):
    c = math.cos(t); s = math.sin(t); B = Bs(y); zg = Zgs(y); zk = Zks(y)
    return Vector((XS + (B + off) * math.copysign(abs(c) ** .6, c), y, zg - (zg - zk + off) * abs(s) ** .8))


def build():
    metal = M('metal', color=(.2, .22, .25), rough=.3, metal=.95, noise=.35, noisescale=6, noisecol=(.1, .11, .13), wear=.5, wearcol=(.6, .62, .66), wearrough=.2, dirt=.6, bumpnoise=.06, bnscale=300)
    bronce = M('bronce', color=(.24, .13, .06), rough=.36, metal=.9, noise=.4, noisescale=7, noisecol=(.13, .07, .035), wear=.5, wearcol=(.6, .42, .22), wearrough=.25, dirt=.6)
    oscuro = M('oscuro', color=(.035, .038, .045), rough=.45, metal=.8, dirt=.4, wear=.4, wearcol=(.3, .32, .36))
    cuero = M('cuero', color=(.02, .02, .024), rough=.5, bumpnoise=.3, bnscale=170, dirt=.4, wear=.5, wearcol=(.12, .12, .14), wearrough=.65)
    goma = M('goma', color=(.02, .02, .022), rough=.85, bumpnoise=.4, bnscale=120, dirt=.3)
    cromo = M('cromo', color=(.75, .77, .8), rough=.14, metal=1, dirt=.5, wear=0)
    cian = M('cian', color=(.1, .9, 1), rough=.3, emit=(.05, .9, 1), estr=1, dirt=0)
    magenta = M('magenta', color=(1, .15, .8), rough=.3, emit=(1, .08, .75), estr=1, dirt=0)
    naranja = M('naranja', color=(1, .5, .1), rough=.3, emit=(1, .42, .08), estr=1, dirt=0)
    pantalla = M('pantalla', color=(.02, .1, .12), rough=.2, emit=(.02, .35, .42), estr=1, dirt=0)
    vidrio = M('vidrio', color=(.3, .8, .9), rough=.05, alpha=.3, dirt=0)
    piv = {}

    # ---------------- carenado de la moto (una sola piel suave)
    NA = 22; ys = [KEYS[0][0] + (KEYS[-1][0] - KEYS[0][0]) * i / 47 for i in range(48)]
    secs = [[body(y, 2 * PI * j / NA + PI / NA) for j in range(NA)] for y in ys]
    # labio de la toma de aire: la piel vuelve hacia dentro
    for (yy, k) in ((1.535, .93), (1.5, .84), (1.3, .8)):
        a, zt, zb = key(1.52); zc = (zt + zb) / 2
        secs.append([Vector((XB + (p.x - XB) * k, yy, zc + (p.z - zc) * k)) for p in secs[47]])
    loft(secs, metal, closed=True, cap0=True, cap1=True, name='carenado', sharp=0, w=1.1)
    # paneles de bronce sobre el carenado (costados) y quilla oscura
    for sx in (-1, 1):
        base = 0 if sx > 0 else PI
        yy = [.12 + (1.36 - .12) * i / 20 for i in range(21)]; vs = []; fs = []
        for y in yy: vs += [body(y, base + sx * .5, .006), body(y, base - sx * .62, .006)]
        for i in range(20): fs.append((i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) if sx > 0 else (i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2))
        o = mk('panel_lado', vs, fs, bronce, sharp=0, wn=False); md = o.modifiers.new('sol', 'SOLIDIFY'); md.thickness = .012; md.offset = 0
        # neones a lo largo
        tube([body(y, base + sx * .56, .012) for y in [-.5 + 1.92 * i / 30 for i in range(31)]], .009, cian, n=6, name='neon_c', w=1.2)
        tube([body(y, base - sx * .68, .012) for y in [.1 + 1.3 * i / 20 for i in range(21)]], .009, magenta, n=6, name='neon_m', w=1.0)
        tube([body(y, base + sx * (.2 + .9 * sm(-1.2, -.6, y)), .012) for y in [-1.22 + .7 * i / 12 for i in range(13)]], .008, magenta, n=6, name='neon_cola', w=1.0)
        # rejillas de ventilación (lamas)
        for k in range(4):
            y = .42 + k * .09; p0 = body(y, base - sx * .1, .014); p1 = body(y + .05, base - sx * .42, .014)
            tube([p0, p1], .011, oscuro, n=5, name='lama', w=.8)
    # turbina: aro de luz, hélice (pieza móvil) y cono
    a, zt, zb = key(1.52); zc = (zt + zb) / 2; tc = (XB, 1.42, zc); piv['turbina'] = tc
    torus(.262, .012, (XB, 1.538, zc), (PI / 2, 0, 0), cian, n=36, m=6, name='aro_turbina', w=1.0)
    lathe([(0, .11), (.045, .06), (.07, 0), (.07, -.05), (0, -.05)], tc, (-PI / 2, 0, 0), cromo, n=18, name='cono', part='turbina', w=.9)
    for k in range(14):
        an = 2 * PI * k / 14; o = box(.012, .09, .17, (0, 0, 0), mat=oscuro, bev=.003, seg=1, name='alabe', part='turbina', w=.7)
        o.matrix_world = Matrix.Translation(tc) @ Matrix.Rotation(an, 4, 'Y') @ Matrix.Translation((0, 0, .145)) @ Matrix.Rotation(.6, 4, 'Z')
    cyl(.215, .02, (XB, 1.3, zc), (PI / 2, 0, 0), oscuro, n=24, bev=0, name='fondo_turbina', w=.4)
    # tobera trasera
    tz = -.53; ty = -1.26
    lathe([(.05, 0), (.085, .02), (.1, .12), (.09, .2), (.082, .2), (.09, .12), (.07, .03), (0, .03)], (XB, ty + .04, tz), (PI / 2, 0, 0), oscuro, n=20, name='tobera', w=.8)
    cyl(.068, .01, (XB, ty - .0, tz), (PI / 2, 0, 0), naranja, n=18, bev=0, name='fuego_tobera', w=.8)
    torus(.094, .008, (XB, ty - .158, tz), (PI / 2, 0, 0), naranja, n=24, m=6, name='aro_tobera', w=.8)
    # rueda trasera con aro de neón (pieza móvil)
    WR = .31; wc = (XB, -.86, RZ + WR + .03); piv['rueda0'] = wc
    lathe([(WR * .7, -.075), (WR * .9, -.075), (WR * .98, -.05), (WR, 0), (WR * .98, .05), (WR * .9, .075), (WR * .7, .075)], wc, (0, PI / 2, 0), goma, n=30, name='neumatico', part='rueda0', w=.8)
    lathe([(WR * .7, -.06), (WR * .72, -.07), (WR * .6, -.06), (WR * .2, -.03), (0, -.05), ][::-1] and [(0, -.05), (WR * .2, -.05), (WR * .25, -.03), (WR * .6, -.04), (WR * .72, -.07), (WR * .72, .07), (WR * .6, .04), (WR * .25, .03), (WR * .2, .05), (0, .05)], wc, (0, PI / 2, 0), oscuro, n=30, name='llanta', part='rueda0', w=.8)
    for sx in (-1, 1): torus(WR * .66, .008, (XB + sx * .062, wc[1], wc[2]), (0, PI / 2, 0), cian, n=30, m=5, name='neon_rueda', part='rueda0', w=.8)
    for sx in (-1, 1):   # basculante
        tube([(XB + sx * .1, -.4, -.93), (XB + sx * .1, wc[1], wc[2])], .022, cromo, n=8, name='basculante', w=.6)
    # sillín con respaldo y ribete de neón
    cushion(.3, .56, .06, (XB, -.2, -.725), mat=cuero, r=.028, puff=.014, name='sillin', w=1.3)
    cushion(.28, .1, .3, (XB, -.52, -.56), (.3, 0, 0), cuero, r=.03, puff=.014, name='respaldo', w=1.2)
    tube([(XB - .15, .07, -.7), (XB - .153, -.2, -.7), (XB - .15, -.47, -.7)], .006, cian, n=5, name='ribete'); tube([(XB + .15, .07, -.7), (XB + .153, -.2, -.7), (XB + .15, -.47, -.7)], .006, cian, n=5, name='ribete')
    # manillar, tija y salpicadero con pantalla
    hy = .47; hz = -.4
    pipe([(XB - .33, hy - .06, hz), (XB - .17, hy, hz + .0), (XB - .06, hy + .08, hz - .05), (XB + .06, hy + .08, hz - .05), (XB + .17, hy, hz), (XB + .33, hy - .06, hz)], .0135, .05, cromo, n=10, name='manillar', w=1.7)
    for sx in (-1, 1):
        tube([(XB + sx * .2, hy - .012, hz), (XB + sx * .335, hy - .062, hz)], .019, goma, n=10, name='puno', w=1.7)
        tube([(XB + sx * .06, hy + .08, hz - .05), (XB + sx * .06, hy + .2, -.52)], .016, cromo, n=8, name='tija', w=1.2)
        sphere(.022, (XB + sx * .34, hy - .064, hz), cromo, u=10, v=6, name='contrapeso', w=1.2)
    box(.26, .02, .12, (XB, .66, -.39), (-.95, 0, 0), oscuro, bev=.008, name='salpicadero', w=1.6)
    box(.2, .006, .075, (XB, .652, -.384), (-.95, 0, 0), pantalla, bev=.002, name='pantalla', w=1.8)
    for k in range(5): box(.022, .004, .008 + .012 * ((k * 7) % 5), (XB - .07 + k * .035, .6475, -.382 + .0), (-.95, 0, 0), cian if k % 2 else magenta, bev=0, name='barrita', w=1.8)
    # cúpula (cristal ahumado) con su marco
    cup = []
    for i in range(7):
        u = i / 6; y = .7 + .32 * u; zt_ = key(y)[1]; hgt = .2 * math.sin(PI * (.25 + .75 * (1 - u)) ) * (1 - u) ** .5 + .0
        w_ = .2 * (1 - .25 * u)
        cup.append([(XB + w_ * math.cos(a), y - .12 * math.sin(a) * (1 - u), zt_ - .01 + (hgt) * math.sin(a)) for a in [PI * k / 10 for k in range(11)]])
    o = loft(cup, vidrio, closed=False, name='cupula', sharp=0, sub=1)
    tube([Vector(p) for p in cup[0]], .008, cromo, n=6, name='marco_cupula', w=1.3)

    # ---------------- sidecar: bañera con tapa, butaca para Mevi, arco y asidero
    NS = 30; NT = 15; sy = [SY0 + (SY1 - SY0) * i / (NS - 1) for i in range(NS)]
    o = loft([[tub(y, PI * j / (NT - 1)) for j in range(NT)] for y in sy], bronce, closed=False, name='sidecar', sharp=0, thick=.03, w=1.1); o.modifiers['sol'].offset = 0
    lid = []
    for y in [.36 + (SY1 - .36) * i / 10 for i in range(11)]:
        B = Bs(y); lid.append([(XS + B * math.cos(a), y, Zgs(y) + .0 + .07 * (B / .31) * math.sin(a)) for a in [PI * k / 8 for k in range(9)]])
    o = loft(lid, metal, closed=False, name='tapa_sidecar', sharp=0, thick=.014, w=1.2); o.modifiers['sol'].offset = 0
    for sx in (-1, 1):
        tube([Vector((XS + sx * (Bs(y) + .014), y, Zgs(y) + .008)) for y in sy[1:-1]], .012, cian, n=6, name='neon_borda', w=1.2)
        tube([tub(y, (0 if sx > 0 else PI) + sx * .75, .014) for y in sy[3:-2]], .008, magenta, n=5, name='neon_sidecar', w=.9)
    for dx in (-.1, .1):
        tube([(XS + dx, y, Zgs(y) + .074 * (Bs(y) / .31) * math.sin(math.acos(max(-1, min(1, dx / max(Bs(y), abs(dx) + .001))))) + .006) for y in [.4 + (SY1 - .5) * i / 10 for i in range(11)]], .007, cian, n=5, name='neon_tapa', w=1.2)
    t = text('CT-01', 'audiowide', .1, (XS - Bs(-.2) - .017, -.2, -.74), (PI / 2, 0, -PI / 2), cian, ext=.002, name='matricula', w=.9)
    # butaca
    sx_ = XS
    cushion(.46, .48, .07, (sx_, .03, -.76), mat=cuero, r=.03, puff=.016, name='butaca', w=1.2)
    cushion(.44, .08, .56, (sx_, -.26, -.47), (.2, 0, 0), cuero, r=.035, puff=.016, name='butaca_resp', w=1.2)
    for s2 in (-1, 1): cushion(.05, .1, .42, (sx_ + s2 * .215, -.2, -.48), (.2, 0, 0), cuero, r=.02, puff=.006, name='butaca_oreja')
    tube([(sx_ - .1, -.225, -.62), (sx_ - .1, -.28, -.3)], .006, magenta, n=5, name='ribete_b'); tube([(sx_ + .1, -.225, -.62), (sx_ + .1, -.28, -.3)], .006, magenta, n=5, name='ribete_b')
    box(.5, .5, .2, (sx_, .03, -.9), mat=oscuro, bev=.02, name='base_butaca', w=.5)
    AM, GM = alza(sx_, .17, -.725, cuero, cromo, hoop=False)
    # arco de seguridad y asidero delantero
    pipe([(sx_ - .27, -.4, -.56), (sx_ - .25, -.46, -.16), (sx_ + .25, -.46, -.16), (sx_ + .27, -.4, -.56)], .02, .1, cromo, n=10, fn=8, name='arco', w=1.2)
    pipe([(sx_ - .285, .3, -.56), (sx_ - .26, .36, -.43), (sx_ + .26, .36, -.43), (sx_ + .285, .3, -.56)], .0175, .06, cromo, n=10, fn=6, name='asidero_mevi', w=1.5)
    # uniones moto–sidecar y bogies
    for y, z in ((.55, -.82), (-.5, -.8), (-.05, -.98)):
        tube([(XB - .1, y, z), (XS + .2, y, z - .03)], .022, cromo, n=8, name='union', w=.7)
    for y in (.85, -.45): rail_bogie(y, oscuro, RZ, top=-1.0)
    for sx in (-1, 1): box(.06, 1.7, .06, (sx * .3, .2, RZ + .26), mat=oscuro, bev=.008, name='larguero', w=.3)
    for y in (.85, -.45):
        for x in (-.55, .55): torus(.06, .007, (x + math.copysign(.045, x), y - .14, RZ + .075), (0, PI / 2, 0), magenta, n=16, m=5, name='neon_bogie', w=.5)
    return piv


if __name__ == '__main__':
    mode = sys.argv[-1]
    reset(); piv = build()
    print('OBJETOS', len(OBJS))
    if mode == 'prev':
        previews(TAG, samples=24, dist=5.4)
    else:
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, pivots=piv, emis=True)
        export(TAG, objs + glass, {'ojo': (.27, 0, 0), 'mevi': ANC[0], 'agarre': (XB, .47, -.4), 'agarre_mevi': (XS, .36, -.43), 'foco_d': (XB, 1.6, -.79)})
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
