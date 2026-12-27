# NUEVA YORK: Estatua de la Libertad, Empire State, puente de Brooklyn, Chrysler.
from cl import *

VERDE = (.42, .72, .62); PIEDRA = (.84, .8, .72); CAL = (.86, .85, .8)


def anillo(cx, cz, r, n=20, k=0.0, ph=0.0, sx=1.0, sz=1.0):
    return [(cx + sx * r * (1 + k * math.sin(5 * (2 * PI * i / n) + ph)) * math.cos(2 * PI * i / n), cz + sz * r * (1 + k * math.sin(5 * (2 * PI * i / n) + ph)) * math.sin(2 * PI * i / n)) for i in range(n)]


def libertad(g):
    S = 1.3
    g.push((0, 0, 0), sc=S)
    star = []
    for i in range(22):
        a = 2 * PI * i / 22 + PI / 2; r = 34 if i % 2 == 0 else 26
        star.append((r * math.cos(a), r * math.sin(a)))
    g.loft([(star, 0), (scale_poly(star, .94), 6.4)], fam='brick', tint=(.7, .55, .45), cw=4, ch=3, rooftint=(.45, .5, .38))
    g.loft([(rect(0, 0, 34, 34), 6.4), (rect(0, 0, 30, 30), 14)], fam='stone', tint=PIEDRA, cw=4, ch=3.2, rooftint=(.7, .66, .6))
    g.box(0, 14, 0, 26, 12, 26, fam='stone', tint=PIEDRA, cw=4, ch=3.2)
    g.bands(rect(0, 0, 26, 26), [14, 25], h=1.1, grow=.8, tint=(.74, .7, .62))
    g.box(0, 26, 0, 20.6, 4, 20.6, fam='stone', tint=PIEDRA)
    g.loft([(rect(0, 0, 22.6, 22.6), 30), (rect(0, 0, 22.6, 22.6), 31.4), (rect(0, 0, 19.6, 19.6), 31.4), (rect(0, 0, 19.6, 19.6), 47)], fam='stone', tint=(.86, .82, .74), cw=3.5, ch=3.5, rooftint=(.7, .66, .6))
    for sx in (-1, 1):
        for sz in (-1, 1): g.box(sx * 9.4, 31.4, sz * 9.4, 1.8, 14, 1.8, fam='plain', tint=(.9, .86, .78))
    for k in range(-3, 4):                                                          # columnata dórica
        for zz in (-9.7, 9.7): g.lathe([(.72, 31.4), (.62, 45)], 8, (k * 2.7, 0, zz), 'plain', (.92, .88, .8))
        for xx in (-9.7, 9.7): g.lathe([(.72, 31.4), (.62, 45)], 8, (xx, 0, k * 2.7), 'plain', (.92, .88, .8))
    g.box(0, 45, 0, 22.6, 2.2, 22.6, fam='stone', tint=(.78, .74, .66))
    g.lamp(0, 14.2, 13.15, 22, .6, .3, 'e_warm'); g.lamp(0, 26.2, 10.5, 18, .6, .3, 'e_warm')
    # estatua
    y0 = 47
    sec = []
    for (y, r, k, ph) in ((0, 4.6, .06, 0), (3, 5.0, .12, .5), (8, 4.5, .14, 1.0), (14, 3.9, .12, 1.7), (20, 3.5, .1, 2.2), (26, 3.2, .08, 2.8), (30, 2.9, .06, 3.2)):
        sec.append((anillo(0, 0, r, 20, k, ph, 1.0, .82), y0 + y))
    g.loft(sec, fam='plain', tint=VERDE, cap_top=True, cap_bot=True, captile='plain', rooftint=VERDE)
    g.sph((0, y0 + 33.4, .2), 2.1, 12, 'plain', (.5, .76, .66), sy=1.12)                                           # cabeza
    g.loft([(anillo(0, .2, 1.0, 8), y0 + 30), (anillo(0, .2, 1.3, 8), y0 + 31.6)], fam='plain', tint=VERDE)         # cuello
    for k in range(7):                                                                                              # corona
        a = -PI * .12 + PI * 1.24 * k / 6 if False else PI * k / 6
        d = Vector((-math.cos(a) * 1.0, math.sin(a) * .85 + .32, 0.12)).normalized()
        base = Vector((0, y0 + 34.2, .2)) + d * 1.8; tip = base + d * 3.6
        g.beam(base, tip, .5, 'plain', VERDE, n=3); g.sph(tip, .38, 6, 'e_gold', (1,) * 3)
    g.box(0, y0 + 36.2, .2, 1.3, .5, 1.3, fam='plain', tint=VERDE)
    # brazo derecho con la antorcha
    g.tube([(2.5, y0 + 29, 0), (3.6, y0 + 33.5, .2), (3.7, y0 + 39, .2), (3.3, y0 + 45, .2)], .8, 6, 'plain', VERDE, rs=[1.35, 1.1, .95, .9])
    g.sph((3.3, y0 + 45.8, .2), 1.15, 8, 'plain', VERDE)
    g.tube([(3.3, y0 + 46, .2), (3.3, y0 + 50, .2)], .45, 6, 'plain', (.85, .65, .25), rs=[.5, .7])
    g.lathe([(1.2, y0 + 50), (2.9, y0 + 51.6), (2.9, y0 + 52.2), (1.8, y0 + 52.2)], 14, (3.3, 0, .2), 'plain', (.9, .7, .28))
    g.lathe([(1.7, y0 + 52.2), (1.8, y0 + 53.4), (1.0, y0 + 56.5), (.0, y0 + 58.4)], 12, (3.3, 0, .2), 'e_gold', (1,) * 3)
    g.sph((3.3, y0 + 54.2, .2), 1.3, 8, 'e_orange', (1,) * 3, sy=1.5)
    # brazo izquierdo con la tabla
    g.tube([(-2.6, y0 + 27, 0), (-4.2, y0 + 25, 1.4), (-4.6, y0 + 22, 2.6)], .7, 6, 'plain', VERDE, rs=[1.2, .95, .8])
    g.push((-4.7, y0 + 22.2, 3.0), rx=-.35); g.box(0, 0, 0, 4.6, 6.8, 1.0, fam='plain', tint=(.5, .74, .64), cap_bot=True); g.pop()
    g.pop()
    for i in range(22):
        a = 2 * PI * i / 22 + PI / 2 + PI / 22; g.lamp(30 * S * math.cos(a), 6.2 * S, 30 * S * math.sin(a), .8, 1.2, .8, 'e_white')


def empire(g):
    def ch(w, d, k=1.2): return chamfer(rect(0, 0, w, d), k)
    g.box(0, 0, 0, 42, 11, 28, fam='off_w', tint=(.8, .79, .74), roof='plain', rooftint=(.6, .6, .56), cw=3.2, ch=3.6)
    g.piers(rect(0, 0, 42, 28), 0, 11, step=3.2, w=.6, d=.5, tint=CAL)
    g.bands(rect(0, 0, 42, 28), [10.5], h=1.0, grow=.6, tint=CAL)
    T = [(24, 17, 11, 52), (18, 12.4, 52, 70), (13.6, 9.2, 70, 88), (10, 6.8, 88, 95)]
    for (w, d, y0, y1) in T:
        p = ch(w, d, 1.5)
        g.loft([(p, y0), (p, y1)], fam='off_w', tint=(.78, .78, .74), cw=2.8, ch=3.4, rooftint=(.55, .55, .5))
        g.piers(p, y0, y1, step=2.8, w=.55, d=.55, tint=CAL)
        g.bands(p, [y0 + .01], h=1.2, grow=.7, tint=CAL)
        g.loft([(scale_poly(p, 1.03), y1 - .4), (scale_poly(p, 1.03), y1 + .6)], fam='plain', tint=CAL, cap_top=True)
    for (yy, k) in ((29, 1.0), (45, 1.0)): g.bands(ch(24, 17, 1.5), [yy], h=.8, grow=.5, tint=CAL)
    # remates art déco
    g.loft([(ch(8.2, 5.6, 1.2), 95.6), (ch(8.2, 5.6, 1.2), 104)], fam='glass', tint=(.9, .92, 1.0), cw=1.6, ch=2.6)
    g.loft([(ch(8.8, 6.2, 1.2), 103.6), (ch(8.8, 6.2, 1.2), 104.6)], fam='e_white', tint=(1,) * 3)
    g.loft([(ngon(0, 0, 3.4, 8, PI / 8), 104.6), (ngon(0, 0, 3.4, 8, PI / 8), 111)], fam='e_white', tint=(1,) * 3)
    g.loft([(ngon(0, 0, 3.8, 8, PI / 8), 111), (ngon(0, 0, 3.8, 8, PI / 8), 112), (ngon(0, 0, 2.2, 8, PI / 8), 112), (ngon(0, 0, .9, 8, PI / 8), 120)], fam='plain', tint=(.82, .84, .9))
    g.tube([(0, 119, 0), (0, 126, 0), (0, 133, 0)], .3, 6, 'metal', (.9,) * 3, rs=[.9, .5, .12]); g.lamp(0, 132.8, 0, .5, .5, .5, 'e_red')
    for yy, e in ((97, 'e_gold'), (101, 'e_red'), (107, 'e_gold'), (115.5, 'e_gold')): g.lathe([(1.0 + (yy < 112) * 3, yy), (1.0 + (yy < 112) * 3, yy + .5)], 8, (0, 0, 0), e, (1,) * 3)
    for sx in (-1, 1):
        for sz in (-1, 1): g.lamp(sx * 4.6, 95, sz * 3.2, .5, 9, .5, 'e_white')
    for k in range(4):
        for x in (-16, -8, 0, 8, 16): g.lamp(x, 0, 14.1, 1.6, 8, .2, 'e_warm') if k == 0 and abs(x) < 17 and False else None


def pilar_arco(g, cx, ancho_x, w, y0, y1, ys, ya, y_top):
    pass


def brooklyn(g):
    XT = 100.0; XA = 212.0; YD = 11.0; ZC = 9.6
    st = (.72, .66, .58)
    for sg in (-1, 1):
        x = sg * XT
        for zz in (-5.3, 5.3):
            g.loft([(rect(x, zz, 7, 4.6), 0), (rect(x, zz, 6.2, 4.2), 36)], fam='stone', tint=st, cw=3.4, ch=3.6, cap_top=False)
            g.loft([(rect(x, zz, 6.8, 4.8), 35), (rect(x, zz, 6.8, 4.8), 36), (rect(x, zz, 5.2, 3.6), 36), (rect(x, zz, 3.4, 2.4), 40.5)], fam='stone', tint=(.8, .74, .64), cw=3, ch=2, rooftint=(.6, .55, .5))
        # arcos apuntados entre pilares (relleno)
        for (ys, ya, yt) in ((13.5, 21, 27.5), (28.5, 33.6, 36.5)):
            a = 2.75; pts = [(-a, ys)] + [(-a * math.cos(PI / 2 * k / 6) * 1 + 0 * k, ys + (ya - ys) * math.sin(PI / 2 * k / 6)) for k in range(1, 7)]
            pts = [(-a, ys)] + [(-a + a * (1 - math.cos(PI / 2 * k / 6)), ys + (ya - ys) * math.sin(PI / 2 * k / 6)) for k in range(1, 7)] + \
                  [(a - a * (1 - math.cos(PI / 2 * k / 6)), ys + (ya - ys) * math.sin(PI / 2 * k / 6)) for k in range(5, 0, -1)] + [(a, ys), (a, yt), (-a, yt)]
            g.push((x, 0, 0), ry=PI / 2); g.prism_xy(pts, -3.1, 3.1, fam='stone', tint=(.78, .72, .62)); g.pop()
        g.push((x, 0, 0), ry=PI / 2); g.prism_xy([(-2.9, 0), (2.9, 0), (2.9, 13.5), (-2.9, 13.5)], -3.1, 3.1, tint=(.6, .55, .5)) if False else None; g.pop()
        g.lamp(x, 6, 0, 6.5, 1, 11, 'e_warm') if False else None
        for zz in (-5.3, 5.3): g.lamp(x, 3.5, zz, 7.3, .6, 5.0, 'e_warm'); g.lamp(x, 30, zz, 6.9, .5, 4.8, 'e_warm')
    # anclajes
    for sg in (-1, 1):
        x = sg * XA
        g.box(x, 0, 0, 20, 17, 25, fam='stone', tint=st, cw=3.4, ch=3.6, rooftint=(.5, .46, .4))
        g.loft([(rect(x, 0, 21.6, 26.6), 17), (rect(x, 0, 21.6, 26.6), 18.4)], fam='stone', tint=(.8, .74, .64))
        for zz in (-6, 0, 6): g.lamp(x - sg * 10.1, 4, zz, .3, 9, 3.2, 'e_warm')
        for k in range(1, 6):
            xs_ = sg * (XT + 14 + k * ((XA - XT - 14) / 6.0)); g.box(xs_, 0, 0, 3.6, YD - 1.4, 17, fam='stone', tint=st, cw=3.6, ch=3.6)
    # tablero
    g.box(0, YD - 1.6, 0, 2 * XA, 1.6, 21.6, fam='plain', tint=(.25, .26, .3), cap_bot=True)
    for zz in (-10.5, 10.5):
        g.box(0, YD, zz, 2 * XA, 1.5, .4, fam='plain', tint=(.4, .42, .48)); g.lamp(0, YD + 1.5, zz, 2 * XA, .35, .4, 'e_warm')
        g.beam((-XA, YD + 2.4, zz), (XA, YD + 2.4, zz), .35, 'metal', (.55, .56, .6))
    for x in range(-208, 209, 8):
        for zz in (-10.5, 10.5): g.beam((x, YD, zz), (x + 4, YD + 2.4, zz), .22, 'metal', (.5, .52, .58), n=3)
    g.lamp(0, YD + .02, 0, 2 * XA, .08, .4, 'e_white')
    # cables principales
    for sg in (-1, 1):                                                        # tramo central
        pass
    for zz in (-ZC, ZC):
        for dz in (0, .8 * (1 if zz > 0 else -1)):
            cz = zz - dz
            pts = [(-XT + 2 * XT * i / 40, 14 + (36.5 - 14) * ((2 * i / 40 - 1)) ** 2, cz) for i in range(41)]
            g.tube(pts, .55, 4, 'metal', (.55, .55, .6))
            for sg in (-1, 1):
                pts = []
                for i in range(21):
                    t = i / 20; x = sg * (XT + (XA - XT - 2) * t); y = 36.5 + (13.5 - 36.5) * (t ** 1.15) - 2.4 * math.sin(PI * t)
                    pts.append((x, y, cz))
                g.tube(pts, .55, 4, 'metal', (.55, .55, .6))
        # péndolas tramo central
        for i in range(2, 40, 2):
            x = -XT + 2 * XT * i / 40; y = 14 + (36.5 - 14) * ((2 * i / 40 - 1)) ** 2
            g.beam((x, y, zz), (x, YD + 1.4, zz), .12, 'metal', (.7, .7, .75), n=3)
        for sg in (-1, 1):
            for i in range(2, 20, 2):
                t = i / 20; x = sg * (XT + (XA - XT - 2) * t); y = 36.5 + (13.5 - 36.5) * (t ** 1.15) - 2.4 * math.sin(PI * t)
                g.beam((x, y, zz), (x, YD + 1.4, zz), .12, 'metal', (.7, .7, .75), n=3)
            # tirantes en abanico
            for k in range(1, 15):
                for sd in (-1, 1):
                    xe = sg * XT + sd * k * 7.0
                    if abs(xe) > XA - 8: continue
                    g.beam((sg * XT, 34.5, zz), (xe, YD + 1.4, zz), .1, 'metal', (.78, .78, .82), n=3)


def chrysler(g):
    def ch(w, k=1.6): return chamfer(rect(0, 0, w, w), k)
    g.box(0, 0, 0, 32, 10, 32, fam='off_w', tint=(.82, .76, .66), roof='plain', rooftint=(.6, .55, .5), cw=3.2, ch=3.6)
    g.piers(rect(0, 0, 32, 32), 0, 10, step=3.2, w=.6, d=.5, tint=CAL)
    secs = [(22, 10, 42), (19, 42, 58), (15.6, 58, 74), (12.8, 74, 80)]
    for (w, y0, y1) in secs:
        p = ch(w, 2.0)
        g.loft([(p, y0), (p, y1)], fam='off_w', tint=(.84, .8, .72), cw=3, ch=3.6, rooftint=(.6, .58, .52))
        g.piers(p, y0, y1, step=3.0, w=.6, d=.6, tint=CAL)
        g.loft([(scale_poly(p, 1.04), y1 - .5), (scale_poly(p, 1.04), y1 + .5)], fam='plain', tint=CAL, cap_top=True)
    g.bands(ch(19, 2), [50], h=.7, grow=.5, tint=(.7, .66, .6))
    # águilas
    for sx in (-1, 1):
        for sz in (-1, 1):
            a = Vector((sx * 6.0, 64, sz * 6.0)); b = a + Vector((sx * 3.6, 1.4, sz * 3.6))
            g.beam(a, b, 1.1, 'metal', (.85, .88, .95), n=4); g.cone((b.x, b.y - .6, b.z), 1.0, .2, 2.4, 6, 'metal', (.9, .92, 1.0))
    # corona: arcos concéntricos en las cuatro fachadas
    C = 78.0; r0, h0 = 6.2, 22.0
    core = [(chamfer(rect(0, 0, 11.6, 11.6), 2.0), 80), (chamfer(rect(0, 0, 9, 9), 1.6), 90), (chamfer(rect(0, 0, 5, 5), 1.0), 100), (ngon(0, 0, .5, 8, PI / 8) if False else chamfer(rect(0, 0, 1.4, 1.4), .3), 108)]
    g.loft(core, fam='metal', tint=(.82, .85, .95), cap_top=True, rooftint=(.8, .85, .95))
    for fi, (ox, oz) in enumerate(((0, 1), (1, 0), (0, -1), (-1, 0))):
        g.push((0, 0, 0), ry=fi * PI / 2)
        d = 6.15
        for k in range(7):
            a_, b_ = r0 * (1 - k * .13), h0 * (1 - k * .13)
            pts = [(a_ * math.cos(PI * i / 14), C + b_ * math.sin(PI * i / 14), d) for i in range(15)]
            g.tube(pts, .4, 3, 'metal', (.92, .94, 1.0))
            if k < 6:
                a2, b2 = r0 * (1 - (k + 1) * .13), h0 * (1 - (k + 1) * .13)
                for i in range(1, 14):
                    ph0 = PI * i / 14; ph1 = PI * (i + 1) / 14; phm = (ph0 + ph1) / 2
                    if i % 2 == 0:
                        p0 = (a_ * math.cos(ph0), C + b_ * math.sin(ph0), d + .1); p1 = (a_ * math.cos(ph1), C + b_ * math.sin(ph1), d + .1); p2 = (a2 * math.cos(phm), C + b2 * math.sin(phm), d + .1)
                        g.face([p0, p1, p2], 'e_white', (1,) * 3, want=(0, 0, 1))
        g.pop()
    g.tube([(0, 106, 0), (0, 114, 0), (0, 124, 0), (0, 133, 0)], .3, 6, 'metal', (.95, .96, 1.0), rs=[.8, .55, .3, .1]); g.lamp(0, 132.8, 0, .5, .5, .5, 'e_red')
    for yy in (82, 88, 94): g.bands(chamfer(rect(0, 0, 9, 9), 1.6), [yy], h=.4, grow=.4, tint=(.95, .96, 1.0))
    g.lamp(0, 74.5, 0, 14, .4, 14, 'e_white') if False else None


MON = [
    dict(id='libertad', nombre='Estatua de la Libertad', build=libertad, pos=[(120, 110, 0)], altura_real=93, escala=1.3),
    dict(id='empire', nombre='Empire State Building', build=empire, pos=[(-120, -170, 0)], altura_real=443, escala=.3),
    dict(id='brooklyn', nombre='Puente de Brooklyn', build=brooklyn, pos=[(0, -130, 0)], altura_real=84, escala=.43),
    dict(id='chrysler', nombre='Chrysler Building', build=chrysler, pos=[(60, -52, 0)], altura_real=319, escala=.42),
]
