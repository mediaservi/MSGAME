# SHRINK RALLY · monster truck nº 7 (naranja y turquesa): cabina abierta con jaula, caja de pickup, ruedas gigantes, ejes con muelles.
import sys, math, os
sys.path.insert(0, '/home/user/veh/src')
from lib import *

TAG = 'shrinkrally'
RZ = -2.1                         # suelo (ojos a 2,1 m del suelo: camión alto de verdad)
HW = .56                          # media anchura de la carrocería
WR = .66; WW = .5; WX = .98      # ruedas
AY = [1.18, -1.0]                 # ejes (delante, detrás)
AZ = RZ + WR                      # centro de rueda
ZT = -.62                         # soporte alto de los muelles
random.seed(11)


def arco(mat, cx, y, z0, Rf, w, t, a0, a1, n=18):
    """Paso de rueda: cáscara cilíndrica turquesa con reborde, alrededor del eje x en (cx, y, z0), de a0° a a1° (arriba)."""
    vs = []; fs = []; xs = [-w / 2, -w / 2 + .05, w / 2 - .05, w / 2]
    rr = [(Rf + .045, 0), (Rf, 0), (Rf, 0), (Rf + .045, 0)]
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        for k, (dx, ro) in enumerate(zip(xs, rr)):
            for r_ in (Rf + .0, Rf + t):
                pass
        for dx, r_ in ((-w / 2, Rf - .02), (-w / 2, Rf + t + .02), (-w / 2 + .06, Rf + t), (w / 2 - .06, Rf + t), (w / 2, Rf + t + .02), (w / 2, Rf - .02)):
            vs.append(Vector((cx + dx, y + r_ * math.cos(a), z0 + r_ * math.sin(a))))
    m = 6
    for i in range(n):
        for j in range(m - 1): fs.append((i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1))
    mk('paso', vs, fs, mat, sharp=40, part='', w=1.0, wn=False)


def siete(cx, cy, cz, nrm, sc, mat, w=1.0):
    """Un «7» extruido en el plano vertical (nrm = +x o -x) o en horizontal (nrm = 'z')."""
    pts = [(-.5, .5), (.5, .5), (.5, .32), (-.05, -.5), (-.32, -.5), (.18, .2), (-.5, .2)]
    pts = [(a * sc, b * sc) for a, b in pts]
    if nrm == 'z':
        return prism(pts, .012, (cx, cy, cz), (-PI / 2, 0, 0), mat, bev=.002, seg=1, name='siete', w=w)
    o = prism(pts, .012, (cx, cy, cz), (0, 0, PI / 2 * (1 if nrm > 0 else -1)), mat, bev=.002, seg=1, name='siete', w=w)
    return o


def build():
    nar = M('nar', color=(.9, .31, .035), rough=.5, dirt=.55, wear=.6, wearcol=(.55, .45, .3), noise=.35, noisescale=12)
    tur = M('tur', color=(.03, .42, .4), rough=.55, dirt=.6, wear=.8, wearcol=(.5, .42, .28), noise=.5, noisescale=14, noisecol=(.04, .3, .28))
    ama = M('ama', color=(.95, .62, .06), rough=.5, dirt=.4, wear=.4, wearcol=(.55, .45, .3))
    bla = M('bla', color=(.9, .86, .74), rough=.55, dirt=.5, wear=.5, wearcol=(.55, .5, .4))
    goma = M('goma', color=(.05, .05, .054), rough=.85, bumpnoise=.4, bnscale=110, dirt=.5, dirtcol=(.14, .1, .06), noise=.5, noisescale=7, noisecol=(.13, .1, .08))
    acero = M('acero', color=(.45, .46, .47), rough=.35, metal=.9, dirt=.5, wear=.5, wearcol=(.7, .7, .68))
    oscu = M('oscu', color=(.04, .04, .045), rough=.6, dirt=.3)
    negro = M('negro', color=(.025, .025, .03), rough=.7, bumpnoise=.3, bnscale=150, dirt=.3)
    rojo = M('rojo', color=(.7, .04, .03), rough=.3, emit=(1, .1, .05), estr=.3, dirt=.2)
    luz = M('luz', color=(.95, .85, .55), rough=.15, emit=(1, .85, .5), estr=.9, dirt=.1)
    ojob = M('ojob', color=(.95, .95, .92), rough=.2, dirt=.15)
    asi = M('asi', color=(.08, .08, .09), rough=.7, bumpnoise=.4, bnscale=120, dirt=.4)
    piv = {}

    # ---------------- bastidor y suelo
    box(HW * 2 + .06, 3.1, .06, (0, -.0, -.88), mat=acero, bev=.01, name='suelo', w=.6)
    for sx in (-1, 1): box(.07, 3.3, .1, (sx * .3, -.05, -.95), mat=oscu, bev=.01, name='larguero', w=.4)
    for y in (.4, -.5): box(1.0, .08, .08, (0, y, -.96), mat=oscu, bev=.01, name='travesano', w=.4)
    # ---------------- cabina: puertas, salpicadero, asientos
    for sx in (-1, 1):
        box(.06, 1.0, .46, (sx * HW, -.04, -.62), mat=tur, bev=.015, name='puerta', w=1.0)
        box(.065, 1.0, .1, (sx * HW, -.04, -.45), mat=nar, bev=.012, name='puerta_borde', w=1.0)
        box(.068, .62, .035, (sx * HW, -.12, -.56), mat=ama, bev=.006, name='raya', w=.9)
        box(.068, .50, .035, (sx * HW, -.12, -.63), mat=nar, bev=.006, name='raya', w=.9)
        cyl(.16, .014, (sx * (HW + .036), -.04, -.66), (0, PI / 2, 0), bla, n=28, bev=.003, name='disco', w=1.0)
        siete(sx * (HW + .045), -.04, -.66, sx, .21, tur)
        box(.04, .1, .05, (sx * (HW + .045), .3, -.5), mat=acero, bev=.005, name='tirador', w=.7)
    for sx in (-1, 1):
        for off, mt_, rr_ in ((0, ama, .02), (.05, nar, .016), (.1, ama, .014)):
            pts = [Vector((sx * (HW + .04), yy, -.7 + off + .09 * (1 - (yy + .5) / 1.0) ** 2)) for yy in (.5, .3, .1, -.1, -.3, -.5)]
            tube([Vector(p) for p in catmull(pts, 6)], rr_, mt_, n=6, name='franja', w=.9)
    box(HW * 2, .1, .24, (0, .50, -.52), (-.35, 0, 0), tur, bev=.02, name='salpicadero', w=1.2)
    box(HW * 2 - .1, .07, .06, (0, .45, -.40), mat=negro, bev=.01, name='visera_cuadro', w=1.2)
    for sx in (-1, 1):
        cyl(.045, .02, (sx * .27, .5, -.43), (-PI / 2 + .1, 0, 0), oscu, n=18, bev=.004, name='reloj', w=1.2)
    for sx in (.27, -.27):
        cushion(.38, .34, .09, (sx, -.12, -.77), mat=asi, r=.04, name='asiento', w=1.2)
        cushion(.38, .09, .46, (sx, -.32, -.52), (.14, 0, 0), mat=asi, r=.035, name='respaldo', w=1.2)
        cushion(.3, .08, .12, (sx, -.35, -.22), (.14, 0, 0), mat=asi, r=.03, name='reposacabezas', w=1.0)
    # volante delante del viajero (x = +.27)
    torus(.16, .014, (.27, .30, -.40), (-1.0, 0, 0), negro, n=26, m=8, name='volante', w=1.3)
    cyl(.03, .08, (.27, .30, -.40), (-1.0, 0, 0), negro, n=12, name='volante_buje', w=1.3)
    cyl(.018, .3, (.27, .4, -.5), (-1.0, 0, 0), acero, n=10, name='columna', w=1.1)
    # alza para Mevi (brazos cortos)
    alza(-.27, -.05, -.69, tur, acero)
    # ---------------- capó, aletas y frontal
    # capó curvo (loft de anillos superelípticos: cowl alto, morro bajo y redondeado)
    secs = []
    for yy in [.5 + 1.08 * k / 12 for k in range(13)]:
        u = (yy - .5) / 1.08; hw_ = HW - .01 - .06 * u ** 2; zt = -.5 - .06 * u - .02 * u ** 4; zb = -.86
        ring = []
        for j in range(28):
            t = 2 * PI * j / 28; c_ = math.cos(t); s_ = math.sin(t)
            ring.append((hw_ * math.copysign(abs(c_) ** .45, c_), yy, (zt + zb) / 2 + (zt - zb) / 2 * math.copysign(abs(s_) ** .55, s_)))
        secs.append(ring)
    loft(secs, nar, name='capo', w=1.1)
    box(.4, .9, .02, (0, 1.07, -.555), mat=tur, bev=.004, name='raya_capo', w=1.0)
    box(.12, .9, .02, (0, 1.07, -.552), mat=ama, bev=.003, name='raya_capo2', w=1.0)
    box(.6, .6, .012, (0, .86, -.545), mat=bla, bev=.003, name='x', w=.1) if False else None
    cyl(.15, .012, (0, 1.1, -.545), (0, 0, 0), bla, n=28, bev=.003, name='disco_capo', w=1.0)
    siete(0, 1.1, -.538, 'z', .19, tur)
    box(HW * 2, .1, .3, (0, 1.58, -.72), mat=tur, bev=.03, seg=3, name='frontal', w=1.2)
    pipe([(-.6, 1.52, -.8), (-.6, 1.72, -.82), (-.34, 1.8, -.84), (.34, 1.8, -.84), (.6, 1.72, -.82), (.6, 1.52, -.8)], .038, .09, acero, n=10, fn=7, name='defensa', w=1.2)
    tube([Vector((-.6, 1.72, -.88)), Vector((.6, 1.72, -.88))], .03, acero, n=10, name='defensa_baja', w=1.1)
    for sx in (-1, 1): tube([Vector((sx * .6, 1.68, -.8)), Vector((sx * .5, 1.5, -.74))], .028, acero, n=8, name='defensa_soporte', w=1.0)
    for sx in (-1, 1): box(.14, .04, .06, (sx * .45, 1.74, -.76), mat=ama, bev=.01, name='intermitente', w=1.0)
    cyl(.06, .22, (0, 1.8, -.9), (0, PI / 2, 0), oscu, n=14, name='cabrestante_tambor', w=1.1)
    tube([Vector((.0, 1.84, -.92)), Vector((.0, 1.9, -1.0)), Vector((.0, 1.88, -1.1)), Vector((.0, 1.8, -1.12)), Vector((.0, 1.78, -1.05))], .03, nar, n=8, name='gancho', w=1.2)
    # parrilla con sonrisa
    box(.62, .02, .17, (0, 1.642, -.68), mat=oscu, bev=.008, name='parrilla', w=1.2)
    torus(.2, .012, (0, 1.655, -.62), (PI / 2, 0, 0), bla, n=14, m=6, arc=PI, a0=PI, name='sonrisa', w=1.2)
    # ojos de dibujo animado sobre las aletas
    for sx in (-1, 1):
        sphere(.09, (sx * .43, 1.5, -.5), ojob, u=18, v=12, name='ojo_faro', w=1.2)
        sphere(.045, (sx * .43, 1.585, -.5), negro, u=12, v=8, name='pupila', w=1.2)
        sphere(.042, (sx * .43, 1.62, -.66), luz, u=12, v=8, sca=(1.3, .5, 1), name='faro', w=1.1)
    # ---------------- caja de pickup
    box(HW * 2 - .02, 1.1, .05, (0, -1.1, -.82), mat=tur, bev=.01, name='caja_suelo', w=.8)
    for sx in (-1, 1):
        box(.06, 1.15, .36, (sx * HW, -1.08, -.64), mat=tur, bev=.02, name='caja_lado', w=1.0)
        box(.065, 1.15, .06, (sx * HW, -1.08, -.44), mat=nar, bev=.012, name='caja_borde', w=1.0)
        cyl(.14, .014, (sx * (HW + .036), -1.0, -.62), (0, PI / 2, 0), bla, n=28, bev=.003, name='disco', w=.9)
        siete(sx * (HW + .045), -1.0, -.62, sx, .18, tur, w=.9)
    box(HW * 2, .07, .38, (0, -1.68, -.62), mat=nar, bev=.02, name='compuerta', w=.9)
    box(HW * 2 - .1, .02, .06, (0, -1.72, -.48), mat=ama, bev=.006, name='compuerta_raya', w=.8)
    box(HW * 2, .07, .3, (0, -.55, -.66), mat=tur, bev=.02, name='caja_frente', w=.8)
    for sx in (-1, 1):
        box(.1, .03, .1, (sx * .46, -1.73, -.78), mat=rojo, bev=.01, name='piloto', w=.8)
    box(HW * 2 + .02, .06, .07, (0, -1.74, -.9), mat=acero, bev=.015, name='defensa_tr', w=.8)
    cyl(.025, .3, (.4, -1.7, -.97), (PI / 2, 0, 0), acero, n=10, name='escape', w=.7)
    # ---------------- jaula antivuelco (naranja)
    R_ = .03
    def tb(pts, r=R_, mat=nar, **k): tube([Vector(p) for p in pts], r, mat, n=10, name='jaula', **k)
    for sx in (-1, 1):
        x = sx * (HW - .03)
        tb([(x, .55, -.45), (x, .5, .3), (x * .93, .15, .34), (x * .93, -.5, .34), (x, -.62, -.42)])
        tb([(x, .5, .3), (x, .56, -.45)])
        tb([(x, -.62, -.42), (x * .9, -.85, -.42)])
    tb([(-HW + .03, .15, .34), (HW - .03, .15, .34)]); tb([(-HW + .03, -.5, .34), (HW - .03, -.5, .34)])
    tb([(-HW + .03, .5, .3), (HW - .03, .5, .3)], mat=tur)
    tb([(-HW + .03, .15, .34), (HW - .03, -.5, .34)], r=.022, mat=tur); tb([(HW - .03, .15, .34), (-HW + .03, -.5, .34)], r=.022, mat=tur)
    tb([(-HW + .03, -.62, -.42), (-HW + .03, -.62, .1), (-HW * .93, -.5, .34)]); tb([(HW - .03, -.62, -.42), (HW - .03, -.62, .1), (HW * .93, -.5, .34)])
    box(.7, 1.1, .05, (0, .1, -1.02), mat=acero, bev=.012, name='proteccion', w=.4)
    box(.34, .3, .16, (0, .35, -1.1), mat=oscu, bev=.02, name='caja_transfer', w=.4)
    tube([Vector((.0, .35, -1.1)), Vector((0, 1.18, AZ))], .035, oscu, n=8, name='cardan', w=.4)
    tube([Vector((.0, .35, -1.1)), Vector((0, -1.0, AZ))], .035, oscu, n=8, name='cardan', w=.4)
    # ---------------- ejes, enlaces y muelles
    for i, y in enumerate(AY):
        e = 'eje%d' % i; piv[e] = (0, y, AZ)
        cyl(.04, WX * 2 - .3, (0, y, AZ), (0, PI / 2, 0), acero, n=14, name='eje', part=e, w=.5)
        sphere(.11, (0, y, AZ), acero, u=14, v=10, name='diferencial', part=e, w=.6)
        for sx in (-1, 1):
            tube([Vector((sx * .22, y - .06 * (1 if i == 0 else -1), AZ + .02)), Vector((sx * .26, y - .45 * (1 if i == 0 else -1), -.93))], .025, oscu, n=8, name='enlace', part=e, w=.4)
            tube([Vector((sx * .5, y, AZ + .04)), Vector((sx * .3, y - .5 * (1 if i == 0 else -1), -.88))], .02, oscu, n=8, name='enlace2', part=e, w=.4)
            for sy in (-.1, .1): pass
        for sx in (-1, 1):
            nm = 'rueda%d' % (i * 2 + (0 if sx < 0 else 1)); piv[nm] = (sx * WX, y, AZ)
            ruedaGigante(sx, y, nm, goma, tur, nar, acero)
            mu = 'muelle%d' % (i * 2 + (0 if sx < 0 else 1)); top = (sx * .66, y, ZT); piv[mu] = top
            tube([Vector((sx * HW, y, -.6)), Vector((sx * .66, y, ZT + .03))], .03, oscu, n=8, name='soporte_muelle', w=.5)
            cyl(.034, .26, (sx * .66, y, -.5 + -.0), (0, 0, 0), oscu, n=10, name='amort', part=mu, w=.5, bev=0) if False else None
            pts = []
            for k in range(0, 41):
                t = k / 40; a = t * 2 * PI * 6.5
                pts.append(Vector((sx * .66 + math.cos(a) * .075, y + math.sin(a) * .075, ZT - t * (ZT - (AZ + .03)))))
            tube(pts, .017, acero, n=6, name='muelle', part=mu, w=.5)
            cyl(.026, (ZT - (AZ + .03)) * .9, (sx * .66, y, ZT - (ZT - (AZ + .03)) * .45), (0, 0, 0), ama, n=10, name='amortiguador', part=mu, w=.6, bev=0)
    # guardabarros / pasos de rueda
    for i, y in enumerate(AY):
        for sx in (-1, 1):
            torus(WR + .07, .035, (sx * (WX - .1), y, AZ), (0, PI / 2, 0), tur, n=22, m=8, arc=PI * .95, a0=PI * .025 + PI / 2 * 0 + 0, name='paso', w=1.0) if False else None
            arco(tur, sx * WX, y, AZ, WR + .09, .66, .035, 22, 158)
    return piv


def ruedaGigante(sx, y, nm, goma, tur, nar, acero):
    """Neumático ancho de tacos grandes, llanta turquesa y tuercas naranjas. Eje en x."""
    x = sx * WX; R_ = WR; wd = WW; rr = R_ * .55
    pr = [(rr, -wd * .5), (R_ * .8, -wd * .5), (R_ * .93, -wd * .47), (R_ * .985, -wd * .35), (R_, -wd * .2), (R_, wd * .2), (R_ * .985, wd * .35), (R_ * .93, wd * .47), (R_ * .8, wd * .5), (rr, wd * .5)]
    lathe(pr, (x, y, AZ), (0, PI / 2, 0), goma, n=40, name='neumatico', part=nm, w=.9)
    K = 14
    for kx in range(K):
        a = 2 * PI * kx / K
        for row in (-1, 1):
            aa = a + (PI / K if row > 0 else 0)
            box(wd * .42, R_ * .19, R_ * .1, (x + row * wd * .22, y + (R_ + R_ * .015) * math.cos(aa), AZ + (R_ + R_ * .015) * math.sin(aa)), (aa - PI / 2, 0, row * .3), goma, bev=.006, seg=1, name='taco', part=nm, w=.6)
    lathe([(rr, -wd * .42), (rr * 1.04, -wd * .5), (rr * .92, -wd * .5), (rr * .88, -wd * .3), (rr * .88, wd * .3), (rr * .92, wd * .5), (rr * 1.04, wd * .5), (rr, wd * .42)], (x, y, AZ), (0, PI / 2, 0), tur, n=36, name='aro', part=nm, w=1.0)
    xo = x + sx * wd * .45
    cyl(rr * .92, wd * .06, (x + sx * wd * .42, y, AZ), (0, PI / 2, 0), tur, n=30, bev=.006, name='disco_llanta', part=nm, w=1.0)
    cyl(rr * .42, wd * .1, (xo, y, AZ), (0, PI / 2, 0), tur, n=20, bev=.008, name='buje', part=nm, w=1.0)
    for kx in range(6):
        a = 2 * PI * kx / 6
        sphere(.022, (xo + sx * .03, y + rr * .27 * math.cos(a), AZ + rr * .27 * math.sin(a)), nar, u=8, v=6, name='tuerca', part=nm, w=1.0)
    cyl(rr * .16, wd * .14, (xo + sx * .02, y, AZ), (0, PI / 2, 0), nar, n=14, bev=.005, name='tapa', part=nm, w=1.0)


if __name__ == '__main__':
    mode = sys.argv[-1]
    reset(); piv = build()
    print('OBJETOS', len(OBJS))
    if mode == 'prev':
        setup_world(1.0, 2.2); g = suelo(RZ); c = (0, .15, -1.1); d = 7.0
        render(OUT + TAG + '_34.jpg', (d * .68, d * .78, -1.1 + d * .3), c, 40, samples=24)
        render(OUT + TAG + '_lado.jpg', (-d * 1.2, .15, -1.1), c, 50, samples=24)
        render(OUT + TAG + '_ojo.jpg', (.27, -.02, 0), (.27, 1.5, -.9), 13, samples=24)
    else:
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, pivots=piv, emis=True)
        export(TAG, objs + glass, {'ojo': (.27, 0, 0), 'mevi': ANC[0], 'agarre_mevi': ANC[1], 'agarre': (.27, .3, -.4), 'foco_i': (-.43, 1.62, -.66), 'foco_d': (.43, 1.62, -.66)})
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
