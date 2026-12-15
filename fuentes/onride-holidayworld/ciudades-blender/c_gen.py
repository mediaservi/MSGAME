# EDIFICIOS GENÉRICOS (para repartir con instancias): ≤1.500 triángulos cada uno.
from cl import *


def torre1(g):
    g.box(0, 0, 0, 26, 7, 26, fam='off_w', tint=(.8, .78, .74), rooftint=(.5, .48, .46))
    p1 = chamfer(rect(0, 0, 20, 20), 2.0); p2 = chamfer(rect(0, 0, 16, 16), 1.6); p3 = chamfer(rect(0, 0, 12, 12), 1.4); p4 = chamfer(rect(0, 0, 8.4, 8.4), 1.0)
    for (p, y0, y1) in ((p1, 7, 40), (p2, 40, 62), (p3, 62, 80), (p4, 80, 92)):
        g.loft([(p, y0), (p, y1)], fam='off_m', tint=(.84, .84, .88), cw=3, ch=3.6, rooftint=(.5, .5, .56))
        g.piers(p, y0, y1, step=3.2, w=.45, d=.5, tint=(.9, .88, .84))
        g.loft([(scale_poly(p, 1.04), y1 - .4), (scale_poly(p, 1.04), y1 + .5)], fam='plain', tint=(.9, .88, .84), cap_top=True)
    g.loft([(p4, 92), (scale_poly(p4, .7), 96), (scale_poly(p4, .7), 99), (scale_poly(p4, .16), 108)], fam='metal', tint=(.82, .85, .95), cap_top=True)
    g.loft([(scale_poly(p4, .72), 96.4), (scale_poly(p4, .72), 97.2)], fam='e_gold', tint=(1,) * 3)
    g.tube([(0, 107, 0), (0, 116, 0)], .2, 6, 'metal', (.9,) * 3, rs=[.45, .08]); g.lamp(0, 115.6, 0, .5, .5, .5, 'e_red')


def bloque(g):
    g.box(0, 0, 0, 54, 4.5, 20, fam='off_w', tint=(.82, .78, .72), rooftint=(.5, .5, .5))
    g.lamp(0, 0, 10.1, 40, 3, .2, 'e_warm')
    g.box(0, 4.5, 0, 50, 36, 15, fam='balcon', tint=(.92, .88, .8), cw=3.2, ch=3.6, rooftint=(.45, .45, .5))
    g.bands(rect(0, 0, 50, 15), [8.1, 11.7, 15.3, 18.9, 22.5, 26.1, 29.7, 33.3, 36.9], h=.35, grow=1.0, tint=(.96, .93, .86))
    g.piers(rect(0, 0, 50, 15), 4.5, 40.5, step=12.5, w=.7, d=.6, tint=(.88, .82, .72))
    g.box(-14, 40.5, 0, 9, 4.2, 7, fam='plain', tint=(.7, .66, .6)); g.box(16, 40.5, 2, 6, 3, 5, fam='plain', tint=(.7, .66, .6))
    g.lamp(-14, 44.7, 0, 5, .2, 3, 'e_warm')
    for i in range(5): g.box(-20 + i * 8, 40.5, -5.6, 2.2, 1.4, 1.4, fam='metal', tint=(.7,) * 3)
    g.box(0, 40.5, 0, 50.6, .8, 15.6, fam='plain', tint=(.75, .72, .66), cap_bot=False) if False else None


def torre2(g):
    secs = []
    for i in range(9):
        t = i / 8; k = 1 + .08 * math.sin(PI * t) - .1 * t
        secs.append((ngon(0, 0, 9.5 * k, 16, PI / 16, 8.2 * k), 3 + t * 82))
    g.box(0, 0, 0, 24, 3, 22, fam='glass', tint=(.7, .8, .95))
    g.loft(secs, fam='glass', tint=(.8, .88, 1.0), cw=1.5, ch=3.6, rooftint=(.7, .75, .85), tj=.05)
    for i, (p, y) in enumerate(secs[1:-1:2]): g.loft([(scale_poly(p, 1.03), y), (scale_poly(p, 1.03), y + .7)], fam='e_blue' if i % 2 == 0 else 'e_cyan', tint=(1,) * 3)
    top = secs[-1][1]
    g.loft([(secs[-1][0], top), (scale_poly(secs[-1][0], 1.05), top + .8), (scale_poly(secs[-1][0], .8), top + 4), (scale_poly(secs[-1][0], .5), top + 6)], fam='metal', tint=(.8, .84, .95))
    g.lathe([(0, top + 5.6), (4.4, top + 5.6), (4.4, top + 6.2), (0, top + 6.2)], 16, (3, 0, 0), 'dark', (.5,) * 3)
    g.tube([(-2, top + 6, 0), (-2, top + 16, 0)], .2, 6, 'metal', (.9,) * 3, rs=[.4, .08]); g.lamp(-2, top + 15.6, 0, .5, .5, .5, 'e_red')


def bajo(g):
    g.box(0, 0, 0, 26, 18, 15, fam='old', tint=(.92, .8, .62), cw=3.2, ch=3.4, rooftint=(.4, .36, .32))
    g.piers(rect(0, 0, 26, 15), 0, 18, step=6.4, w=.6, d=.5, tint=(.96, .9, .78)); g.bands(rect(0, 0, 26, 15), [17.4], h=.7, grow=.8, tint=(.96, .9, .78))
    g.lamp(0, 1.2, 7.7, 5, 3.2, .3, 'e_warm')
    g.loft([(rect(0, 0, 28, 17), 18), (rect(0, 0, 28, 17), 18.4), (rect(0, 0, 25, 10), 18.4), (rect(0, 0, 25, .6), 24)], fam='roof', tint=(.62, .34, .26), cw=3, ch=3, rooftint=(.5, .3, .22))
    g.box(8, 18.4, 3, 1.3, 7, 1.3, fam='brick', tint=(.8, .5, .4)); g.box(-8, 18.4, 3, 1.3, 6, 1.3, fam='brick', tint=(.8, .5, .4))
    for sx in (-1, 1):
        g.push((sx * 6, 24, -1.5)); g.lathe([(1.6, 0), (1.7, 3), (0, 3.6)], 10, (0, 0, 0), 'metal', (.62, .44, .3)); g.lathe([(1.6, -2), (1.6, 0)], 10, (0, 0, 0), 'plain', (.55, .4, .28))
        for dx, dz in ((1.2, 1.2), (-1.2, 1.2), (1.2, -1.2), (-1.2, -1.2)): g.beam((dx, -4, dz), (dx, -2, dz), .2, 'metal', (.4,) * 3, n=4)
        g.pop()
    g.box(0, 0, 8.4, 14, 1, 2, fam='stone', tint=(.8, .76, .7), cw=4, ch=1)
    g.beam((11, 24, -2), (11, 30, -2), .15, 'metal', (.8,) * 3, n=3)


MON = [
    dict(id='torre1', nombre='Torre en retranqueos con remate', build=torre1, pos=[], altura_real=110, escala=1.0, lim=1500),
    dict(id='bloque', nombre='Bloque con balcones', build=bloque, pos=[], altura_real=45, escala=1.0, lim=1500),
    dict(id='torre2', nombre='Torre cristalera curva', build=torre2, pos=[], altura_real=100, escala=1.0, lim=1500),
    dict(id='bajo', nombre='Edificio bajo con tejado y depósitos', build=bajo, pos=[], altura_real=27, escala=1.0, lim=1500),
]
