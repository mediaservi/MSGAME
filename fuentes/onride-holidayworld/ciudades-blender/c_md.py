# MADRID: Cibeles, Puerta de Alcalá, edificio Metrópolis, Cuatro Torres.
from cl import *

BL = (.94, .93, .9); PIZ = (.28, .32, .42)


def cibeles(g):
    W, D, H = 116, 30, 34
    g.box(0, 0, 0, W, 3, D, fam='stone', tint=(.86, .84, .8), cw=6, ch=3)
    g.box(0, 3, 0, W - 4, H - 3, D - 3, fam='old', tint=BL, cw=3.0, ch=3.4, rooftint=(.4, .42, .5))
    g.piers(rect(0, 0, W - 4, D - 3), 3, H, step=4.8, w=1.0, d=1.0, tint=(.98, .97, .94))
    g.bands(rect(0, 0, W - 4, D - 3), [3 + 11, H - .8], h=1.0, grow=1.0, tint=(.9, .88, .84))
    for k in range(-11, 12): g.lamp(k * 4.8, 3, D / 2 - .6, 1.6, 4.4, .3, 'e_warm')
    # tejados de pizarra con buhardillas
    g.loft([(rect(0, 0, W - 2, D - 1), H), (rect(0, 0, W - 2, D - 1), H + .5), (rect(0, 0, W - 10, D - 9), H + 9), (rect(0, 0, W - 40, 2), H + 14)], fam='roof', tint=PIZ, cw=3, ch=3, rooftint=PIZ)
    for k in range(-9, 10, 2): g.box(k * 5.2, H + 1.2, D / 2 - 3.2, 2.4, 3.2, 2, fam='old', tint=BL, cw=1.5, ch=3); g.cone((k * 5.2, H + 4.4, D / 2 - 3.2), 1.9, .1, 2.6, 4, 'plain', PIZ)
    # torre central y pabellones
    g.box(0, H, 4, 18, 26, 18, fam='old', tint=BL, cw=3, ch=3.6, rooftint=PIZ)
    g.piers(rect(0, 4, 18, 18), H, H + 26, step=3, w=.7, d=.7, tint=(.98, .97, .94))
    g.loft([(rect(0, 4, 19.4, 19.4), H + 26), (rect(0, 4, 19.4, 19.4), H + 27), (rect(0, 4, 14, 14), H + 27), (rect(0, 4, 9, 9), H + 40), (rect(0, 4, .8, .8), H + 54)], fam='roof', tint=PIZ, cw=3, ch=3)
    g.lamp(0, H + 8, 13.1, 6, 12, .3, 'e_warm')
    for sx in (-1, 1):
        for xx in (sx * 50, sx * 24):
            g.box(xx, H, 0, 11, 14, 11, fam='old', tint=BL, cw=3, ch=3.6)
            g.loft([(rect(xx, 0, 12, 12), H + 14), (rect(xx, 0, 12, 12), H + 15), (rect(xx, 0, 8, 8), H + 16), (rect(xx, 0, .6, .6), H + 33)], fam='roof', tint=PIZ, cw=3, ch=3)
            g.sph((xx, H + 34, 0), .6, 6, 'e_gold', (1,) * 3)
    # fuente de Cibeles
    g.push((0, 0, 42), sc=1.7)
    g.lathe([(0, 0), (9.5, 0), (9.5, 1.4), (8.6, 1.4), (8.6, .5), (0, .5)], 28, (0, 0, 0), 'stone', (.8, .78, .74))
    g.lathe([(8.6, .8), (8.6, .5), (0, .5)], 28, (0, 0, 0), 'water', (1,) * 3)
    g.lathe([(0, .5), (3.6, .5), (3.2, 2.2), (2.4, 3.4), (1.6, 3.6), (0, 3.6)], 14, (0, 0, 0), 'rock', (.74, .72, .68))
    g.box(0, 3.6, 0, 4.6, 1.2, 2.6, fam='plain', tint=(.9, .88, .84))
    for sx in (-1, 1): g.lathe([(0, -.8), (1.5, -.8), (1.5, .8), (0, .8)], 12, (sx * 1.2, 4.2, 0), 'plain', (.9, .88, .84)) if False else None
    g.push((0, 4.8, 0), rz=PI / 2)
    for sz in (-1, 1): g.lathe([(0, -.2), (1.7, -.2), (1.7, .2), (0, .2)], 12, (0, 0, sz * 1.4), 'plain', (.9, .88, .84))
    g.pop()
    g.lathe([(.55, 4.8), (.4, 7), (.1, 7.6)], 8, (0, 0, 0), 'plain', (.95, .93, .88)); g.sph((0, 7.9, 0), .36, 6, 'plain', (.95, .93, .88))
    for sx in (-1, 1): g.box(sx * 4.5, .5, 0, 2.6, 1.2, .9, fam='plain', tint=(.85, .8, .6)); g.sph((sx * 5.6, 1.8, 0), .45, 6, 'plain', (.85, .8, .6))
    for i in range(18): a = 2 * PI * i / 18; g.lamp(7.4 * math.cos(a), .8, 7.4 * math.sin(a), .4, .3, .4, 'e_cyan')
    g.pop()


def alcala(g):
    S = 1.5
    g.push((0, 0, 0), sc=S)
    Hw = 15.0; hd = 3.3; hm = 7.4
    def arc(cx, ys, r, a0, a1, n=8): return [(cx + r * math.cos(a0 + (a1 - a0) * k / n), ys + r * math.sin(a0 + (a1 - a0) * k / n)) for k in range(n + 1)]
    # recorrido del contorno por abajo: aberturas
    top = 15.5
    pol = [(-12, 0), (-12, top), (12, top), (12, 0)]
    openings = [(10.0, 'r', 1.2, 4.6), (6.3, 'a', 1.9, 6.4), (0, 'a', 2.9, 8.2), (-6.3, 'a', 1.9, 6.4), (-10.0, 'r', 1.2, 4.6)]
    for cx, kd, hw_, ys in openings:
        if kd == 'r': pol += [(cx + hw_, 0), (cx + hw_, ys), (cx - hw_, ys), (cx - hw_, 0)]
        else:
            pol += [(cx + hw_, 0), (cx + hw_, ys)] + arc(cx, ys, hw_, 0, PI, 8)[1:-1][::-1][::-1] + [(cx - hw_, ys), (cx - hw_, 0)] if False else \
                   [(cx + hw_, 0), (cx + hw_, ys)] + [(cx + hw_ * math.cos(PI * k / 8), ys + hw_ * math.sin(PI * k / 8)) for k in range(1, 8)] + [(cx - hw_, ys), (cx - hw_, 0)]
    g.prism_xy(pol, -hd, hd, tint=(.93, .91, .85))
    # entablamento, ático y adornos
    g.box(0, top, 0, 25.4, 1.3, 7.4, fam='plain', tint=(.96, .94, .88)); g.box(0, top + 1.3, 0, 24.4, 3.4, 6.6, fam='plain', tint=(.92, .9, .84))
    g.lamp(0, top + 1.8, hd + .05, 6, 2.2, .2, 'e_warm')
    g.box(0, 0, 0, 25.2, .9, 7.2, fam='stone', tint=(.8, .78, .72), cw=6, ch=1)
    for sz in (-1, 1):
        for x in (-3.9, -8.7, 3.9, 8.7):
            g.lathe([(.55, .9), (.48, 12.3)], 10, (x, 0, sz * (hd + .5)), 'plain', (.95, .93, .88)); g.box(x, 12.3, sz * (hd + .5), 1.5, .5, 1.5, fam='plain', tint=(.9, .88, .82)); g.box(x, .9, sz * (hd + .5), 1.4, .4, 1.4, fam='plain', tint=(.9, .88, .82))
    for x in (-8.4, 0, 8.4): g.sph((x, top + 5.4, 0), .8, 6, 'plain', (.9, .86, .74)); g.cone((x, top + 4.7, 0), 1.0, .5, 1.2, 6, 'plain', (.9, .86, .74))
    for x in (-3.2, 3.2): g.lamp(x, top + 4.7, 0, .5, .3, 2.4, 'e_warm') if False else None
    for yy in (3.0, 6.0, 9.0, 12.0):
        g.box(0, yy, 0, 24.2, .3, 6.9, fam='plain', tint=(.84, .82, .76))
    for sx in (-1, 1):
        g.box(sx * 11.3, 0.9, 0, 1.6, 14.6, 7.0, fam='plain', tint=(.97, .95, .9))
        for sz in (-1, 1): g.box(sx * 6.3, 8.8, sz * 3.4, 1.3, 1.3, .3, fam='e_warm', tint=(1,) * 3)
    g.pop()


def metropolis(g):
    H = 34
    # rotonda
    g.loft([(ngon(0, 0, 8.6, 20), 0), (ngon(0, 0, 8.6, 20), 5)], fam='stone', tint=(.88, .86, .8), cw=2, ch=2.5)
    g.loft([(ngon(0, 0, 8.4, 20), 5), (ngon(0, 0, 8.0, 20), H)], fam='old', tint=BL, cw=2.4, ch=3.4, rooftint=(.7, .7, .7))
    g.piers(ngon(0, 0, 8.2, 20), 5, H, step=2.6, w=.5, d=.6, tint=(.98, .97, .94))
    g.bands(ngon(0, 0, 8.2, 20), [18, H - 1.2], h=1.1, grow=1.0, tint=(.9, .88, .84))
    g.loft([(ngon(0, 0, 9.4, 20), H - .2), (ngon(0, 0, 9.4, 20), H + 1.2)], fam='stone', tint=BL, cw=3, ch=1.4)
    for k in range(12):
        a = 2 * PI * k / 12; g.lathe([(.42, H + 1.2), (.38, H + 7)], 8, (7.0 * math.cos(a), 0, 7.0 * math.sin(a)), 'plain', BL)
    g.loft([(ngon(0, 0, 8.2, 12), H + 7), (ngon(0, 0, 8.2, 12), H + 8)], fam='plain', tint=BL, cap_top=True)
    prof = [(7.6, H + 8)] + [(7.6 * math.cos(PI / 2 * k / 7) ** .8, H + 8 + 9.5 * math.sin(PI / 2 * k / 7)) for k in range(1, 8)]
    g.lathe(prof, 16, (0, 0, 0), 'roof', (.2, .22, .3))
    for k in range(8):
        a = 2 * PI * k / 8; g.beam((7.4 * math.cos(a), H + 8.5, 7.4 * math.sin(a)), (.5 * math.cos(a), H + 17, .5 * math.sin(a)), .35, 'metal', (.95, .75, .25))
    g.lathe([(1.5, H + 17), (1.1, H + 18.2), (1.3, H + 19)], 8, (0, 0, 0), 'plain', (.98, .8, .3))
    # la Victoria alada
    y = H + 19
    g.sph((0, y + 1.0, 0), 1.0, 8, 'plain', (1, .78, .25))
    g.lathe([(.6, y + 1.6), (.35, y + 3.6), (.12, y + 5.2)], 8, (0, 0, 0), 'plain', (1, .8, .3)); g.sph((0, y + 5.6, 0), .3, 6, 'plain', (1, .82, .35))
    for sx in (-1, 1):
        g.beam((0, y + 3.6, -.2), (sx * 3.0, y + 5.6, -.9), .55, 'plain', (1, .8, .3), n=3); g.beam((0, y + 3.2, -.2), (sx * 2.6, y + 3.6, -.9), .45, 'plain', (1, .8, .3), n=3)
    g.beam((.1, y + 4.6, .1), (.8, y + 8.4, .3), .24, 'plain', (1, .8, .3), n=3); g.sph((.8, y + 8.7, .3), .5, 6, 'e_gold', (1,) * 3)
    # alas del edificio
    for (ang, L) in ((0.0, 44), (-1.25, 40)):
        c, s = math.cos(ang), math.sin(ang)
        cx, cz = c * (8 + L / 2), s * (8 + L / 2)
        g.box(cx, 0, cz, L, 5, 15, ry=-ang, fam='stone', tint=(.88, .86, .8), cw=4, ch=2.5)
        g.box(cx, 5, cz, L, 24, 14, ry=-ang, fam='old', tint=BL, cw=3, ch=3.4, rooftint=PIZ)
        g.push((cx, 0, cz), ry=-ang)
        g.piers(rect(0, 0, L, 14), 5, 29, step=4.5, w=.8, d=.8, tint=(.98, .97, .94)); g.bands(rect(0, 0, L, 14), [29 - .7], h=.8, grow=.9, tint=(.9, .88, .84))
        g.loft([(rect(0, 0, L + 1, 15), 29), (rect(0, 0, L + 1, 15), 29.5), (rect(0, 0, L - 6, 8), 36), (rect(0, 0, L - 14, 1), 38)], fam='roof', tint=PIZ, cw=3, ch=3, rooftint=PIZ)
        for k in range(5): g.box(-L / 2 + 6 + k * (L - 12) / 4, 30, 5.2, 2.2, 3, 1.5, fam='old', tint=BL); g.cone((-L / 2 + 6 + k * (L - 12) / 4, 33, 5.2), 1.7, .1, 1.8, 4, 'plain', PIZ)
        g.lamp(0, 5, 7.15, L - 6, 3, .3, 'e_warm')
        g.pop()


def cuatro(g):
    def torre(cx, cz, w, d, h, kind, tint):
        g.push((cx, 0, cz))
        base = chamfer(rect(0, 0, w, d), 1.8)
        g.box(0, 0, 0, w + 8, 3, d + 8, fam='plain', tint=(.5, .52, .6))
        g.lamp(0, 3, d / 2 + 4.05, w + 4, .25, .3, 'e_warm')
        if kind == 'taper':
            g.loft([(base, 3), (scale_poly(base, .9), h)], fam='glass', tint=tint, cw=1.7, ch=3.6, rooftint=(.7, .75, .85), tj=.05)
        elif kind == 'notch':
            g.loft([(base, 3), (base, h - 14)], fam='glass', tint=tint, cw=1.7, ch=3.6, tj=.05)
            g.loft([(chamfer(rect(0, 0, w * .8, d), 1.4), h - 14), (chamfer(rect(0, 0, w * .8, d), 1.4), h)], fam='glass', tint=tuple(x * .9 for x in tint), cw=1.7, ch=3.6, rooftint=(.7, .75, .85))
            g.box(w * .4 + 1, h - 14, 0, 2.4, 14, d * .8, fam='metal', tint=(.8, .85, .95))
        elif kind == 'slant':
            g.loft([(base, 3), (base, h - 12)], fam='glass', tint=tint, cw=1.7, ch=3.6, tj=.05)
            n = len(base)
            for i in range(n):
                a, b = base[i], base[(i + 1) % n]
                ha = h if a[0] > 0 else h - 12; hb = h if b[0] > 0 else h - 12
                mid = Vector(((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2))
                g.wall4((a[0], h - 12, a[1]), (b[0], h - 12, b[1]), (b[0], hb, b[1]), (a[0], ha, a[1]), 'glass', 1.7, 3.6, tint=tint, want=mid) if (ha > h - 12 or hb > h - 12) else g.wall4((a[0], h - 12, a[1]), (b[0], h - 12, b[1]), (b[0], hb + .01, b[1]), (a[0], ha + .01, a[1]), 'glass', 1.7, 3.6, tint=tint, want=mid)
            g.face([(p[0], h if p[0] > 0 else h - 12, p[1]) for p in base][::-1] if shoelace(base) > 0 else [(p[0], h if p[0] > 0 else h - 12, p[1]) for p in base], 'plain', (.7, .75, .85), want=(0, 1, 0))
        else:
            g.loft([(base, 3), (scale_poly(base, .95), h - 8)], fam='glass', tint=tint, cw=1.7, ch=3.6, tj=.05)
            g.loft([(scale_poly(base, .95), h - 8), (scale_poly(base, .8), h - 7), (scale_poly(base, .8), h)], fam='metal', tint=(.82, .86, .95), cap_top=True)
            for sx in (-1, 1): g.beam((sx * w * .36, h, 0), (sx * w * .2, h + 12, 0), .6, 'metal', (.9, .92, 1))
        g.piers(base, 3, h - 8, step=3.4, w=.3, d=.4, tint=(.7, .74, .84))
        g.bands(base, [30, 60, 90], h=.8, grow=.4, tint=(.55, .6, .72))
        g.lamp(0, h, 0, 1.2, 1.2, 1.2, 'e_red')
        g.tube([(0, h, 0), (0, h + 10, 0)], .15, 4, 'metal', (.9,) * 3, rs=[.3, .08]) if kind in ('taper', 'notch') else None
        for sx in (-1, 1):
            for sz in (-1, 1): g.lamp(sx * (w / 2 - .6), h - 22, sz * (d / 2 - .6), .5, 22, .5, 'e_white')
        g.pop()
    torre(-54, 0, 17, 17, 124, 'taper', (.78, .88, 1.0))
    torre(-18, 0, 17, 19, 118, 'notch', (.8, .86, .98))
    torre(18, 0, 18, 18, 112, 'slant', (.84, .9, 1.0))
    torre(54, 0, 17, 17, 120, 'frame', (.9, .86, 1.0))


MON = [
    dict(id='cibeles', nombre='Palacio y fuente de Cibeles', build=cibeles, pos=[(150, -20, 0)], altura_real=80, escala=1.0, nota='la fuente queda a +40 m en z local'),
    dict(id='puerta-alcala', nombre='Puerta de Alcalá', build=alcala, pos=[(80, 30, 0)], altura_real=19.5, escala=1.5),
    dict(id='metropolis', nombre='Edificio Metrópolis con la Victoria alada', build=metropolis, pos=[(195, 80, 0)], altura_real=60, escala=1.0),
    dict(id='cuatro-torres', nombre='Cuatro Torres', build=cuatro, pos=[(70, -60, 0)], altura_real=250, escala=.5),
]
