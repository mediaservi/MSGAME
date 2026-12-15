# BARCELONA: torre veneciana, Palau Nacional, Font Màgica, noria, Sagrada Família.
from cl import *

LAD = (1.0, .55, .4); CAL = (.9, .82, .64)


def torre_ven(g):
    g.push((0, 0, 0), sc=1.6)
    g.box(0, 0, 0, 10.4, 1.6, 10.4, fam='stone', tint=CAL, cw=3, ch=1.6)
    g.loft([(rect(0, 0, 6.2, 6.2), 1.6), (rect(0, 0, 5.4, 5.4), 33)], fam='brick', tint=LAD, cw=1.6, ch=1.6, rooftint=CAL)
    for sx in (-1, 1):
        for sz in (-1, 1): g.box(sx * 2.9, 1.6, sz * 2.9, .8, 31, .8, fam='stone', tint=CAL, cw=2, ch=3)
    g.bands(rect(0, 0, 5.8, 5.8), [9, 17.5, 26], h=.6, grow=.55, tint=CAL)
    g.lamp(0, 3, 2.76, 1.2, 3.2, .2, 'e_warm'); g.lamp(0, 3, -2.76, 1.2, 3.2, .2, 'e_warm'); g.lamp(2.76, 3, 0, .2, 3.2, 1.2, 'e_warm'); g.lamp(-2.76, 3, 0, .2, 3.2, 1.2, 'e_warm')
    g.loft([(rect(0, 0, 6.6, 6.6), 32.6), (rect(0, 0, 7.4, 7.4), 33.6)], fam='stone', tint=CAL, cw=3, ch=1)
    # campanario abierto: núcleo iluminado + columnas + arcos
    g.box(0, 33.6, 0, 4.2, 6.6, 4.2, fam='e_warm', tint=(1,) * 3)
    for sx in (-1, 1):
        for sz in (-1, 1): g.lathe([(.42, 33.6), (.36, 40.2)], 8, (sx * 2.7, 0, sz * 2.7), 'plain', CAL)
        for k in (-1, 0, 1):
            g.lathe([(.26, 33.6), (.22, 40.2)], 6, (sx * 2.8, 0, k * 1.35), 'plain', CAL); g.lathe([(.26, 33.6), (.22, 40.2)], 6, (k * 1.35, 0, sx * 2.8), 'plain', CAL)
    for fi in range(4):
        g.push((0, 0, 0), ry=fi * PI / 2)
        for k in (-1.35, 0, 1.35): g.tube([(k + .68 * math.cos(PI * i / 6), 40.2 + .6 * math.sin(PI * i / 6), 2.8) for i in range(7)], .1, 4, 'plain', CAL)
        g.pop()
    g.loft([(rect(0, 0, 7.4, 7.4), 40.2), (rect(0, 0, 7.8, 7.8), 41), (rect(0, 0, 7.8, 7.8), 41.8)], fam='stone', tint=CAL, cw=3, ch=1)
    g.loft([(ngon(0, 0, 3.4, 8, PI / 8), 41.8), (ngon(0, 0, 3.4, 8, PI / 8), 44.5)], fam='old', tint=CAL, cw=1.6, ch=2.4)
    g.loft([(ngon(0, 0, 3.8, 8, PI / 8), 44.5), (ngon(0, 0, 3.8, 8, PI / 8), 45.1), (ngon(0, 0, 3.3, 8, PI / 8), 45.1), (ngon(0, 0, .6, 8, PI / 8), 53)], fam='roof', tint=(.9, .62, .25), cw=2, ch=2)
    g.sph((0, 54.0, 0), .9, 8, 'e_gold', (1,) * 3); g.tube([(0, 54.5, 0), (0, 59.5, 0)], .1, 4, 'metal', (.95, .8, .3), rs=[.3, .06]); g.sph((0, 59.8, 0), .3, 6, 'e_warm', (1,) * 3)
    g.pop()


def palau(g):
    W = 124; D = 36; H = 22
    # escalinata y terrazas
    for k in range(20): g.box(0, 0, 18 + k * 2.1, 34, 9.6 * (1 - (k + 1) / 21), 2.1, fam='stone', tint=(.86, .8, .66), cw=8, ch=.5)
    for sg in (-1, 1):
        for k in range(14): g.box(sg * 38, 0, 20 + k * 2.4, 22, 7 * (1 - (k + 1) / 15), 2.4, fam='stone', tint=(.82, .76, .62), cw=8, ch=.5)
        g.box(sg * 18.4, 0, 40, 1.4, 6, 42, fam='stone', tint=CAL)
    g.box(0, 0, 8, W + 8, 9.6, 20, fam='stone', tint=(.8, .74, .6), cw=6, ch=3.2, rooftint=(.7, .66, .54))
    g.piers(rect(0, 8, W + 8, 20), 0, 9.6, step=6.4, w=1.0, d=.8, tint=CAL)
    g.lamp(0, 9.6, 18.2, W, .3, .5, 'e_warm')
    # cuerpo
    g.box(0, 9.6, -6, W, H, D, fam='old', tint=(.92, .83, .64), cw=3, ch=3.6, rooftint=(.6, .55, .45))
    g.piers(rect(0, -6, W, D), 9.6, 9.6 + H, step=4.8, w=.9, d=1.0, tint=(.96, .9, .74))
    g.bands(rect(0, -6, W, D), [9.6 + H - .6, 9.6 + 11], h=1.0, grow=.9, tint=(.84, .76, .58))
    # pórtico central con columnas
    g.box(0, 9.6, 14, 40, 26, 8, fam='old', tint=(.94, .86, .66), cw=3, ch=3.6)
    for k in range(-4, 5): g.lathe([(1.0, 9.6), (.9, 33.6)], 10, (k * 4.5, 0, 18.4), 'plain', (.96, .9, .76)); g.box(k * 4.5, 33.6, 18.4, 2.2, .8, 2.2, fam='plain', tint=(.9, .84, .7))
    g.box(0, 34.4, 17, 42, 3.6, 4, fam='stone', tint=(.94, .86, .68), cw=6, ch=3.6)
    g.lamp(0, 14, 18.0, 30, 17, .3, 'e_warm')
    # cúpula central
    g.loft([(ngon(0, 0, 13.6, 16), 36), (ngon(0, 0, 13.6, 16), 40)], fam='stone', tint=CAL, cw=3, ch=3)
    g.loft([(ngon(0, 0, 11.6, 16), 40), (ngon(0, 0, 11.6, 16), 52)], fam='old', tint=(.92, .83, .64), cw=2.6, ch=3.6)
    g.piers(ngon(0, 0, 11.6, 16), 40, 52, step=3, w=.8, d=.9, tint=CAL)
    g.loft([(ngon(0, 0, 12.6, 16), 51.4), (ngon(0, 0, 12.6, 16), 52.6)], fam='stone', tint=CAL, cw=3, ch=1)
    prof = [(12.2, 52.6)] + [(12.2 * math.cos(PI / 2 * k / 8), 52.6 + 17.5 * math.sin(PI / 2 * k / 8)) for k in range(1, 9)]
    g.lathe(prof, 16, (0, 0, 0), 'roof', (.42, .5, .55))
    g.lathe([(2.6, 70), (2.6, 74), (1.8, 74.4), (1.2, 75), (.1, 80)], 8, (0, 0, 0), 'plain', (.9, .8, .5)); g.lamp(0, 70.4, 0, 3.8, 3, 3.8, 'e_gold') if False else None
    g.lathe([(2.4, 70), (2.2, 73)], 8, (0, 0, 0), 'e_warm', (1,) * 3)
    for k in range(8):
        a = 2 * PI * k / 8; g.lathe([(.55, 51), (.5, 53), (0, 57)], 6, (12.9 * math.cos(a), 0, 12.9 * math.sin(a)), 'plain', CAL)
    # pabellones y torres laterales
    for sx in (-1, 1):
        for (xx, hh, rr) in ((sx * 28, 12, 5.6), (sx * 55, 22, 6.2)):
            g.box(xx, 9.6 + H, -6, rr * 2.1, hh - 2, rr * 2.1, fam='old', tint=(.92, .83, .64), cw=2.8, ch=3.4) if False else None
            g.box(xx, 9.6 + H - 4, -6, rr * 2.1, hh, rr * 2.1, fam='old', tint=(.93, .84, .66), cw=2.8, ch=3.4)
            g.lathe([(rr, 9.6 + H - 4 + hh), (rr * .96, 9.6 + H - 4 + hh + .8), (rr * .96, 9.6 + H - 4 + hh + 1), (rr * .7, 9.6 + H - 4 + hh + 5), (rr * .2, 9.6 + H - 4 + hh + 9), (0, 9.6 + H - 4 + hh + 11)], 12, (xx, 0, -6), 'roof', (.42, .5, .55))
    g.lamp(0, 9.7, 12.1, 40, 2, .4, 'e_warm')


def fuente_magica(g):
    R = 32
    g.lathe([(0, 0), (R + 3, 0), (R + 3, 1.3), (R + 1.8, 1.3), (R + 1.8, .5), (R - .6, .5)], 40, (0, 0, 0), 'stone', (.7, .72, .8))
    g.lathe([(R - .6, .8), (R - .6, .55), (0, .55)], 40, (0, 0, 0), 'water', (1,) * 3)
    for i in range(40):
        a = 2 * PI * (i + .5) / 40; g.lamp((R + 2.4) * math.cos(a), 1.3, (R + 2.4) * math.sin(a), .7, .5, .7, ['e_cyan', 'e_pink', 'e_gold', 'e_blue'][i % 4])
    # chorro central y corona
    g.lathe([(1.0, .8), (.7, 18), (.45, 34), (0, 36)], 10, (0, 0, 0), 'e_white', (1,) * 3)
    g.sph((0, 36, 0), 2.4, 8, 'e_cyan', (1,) * 3, sy=.8)
    for ring, (rr, hh, nj) in enumerate(((5.5, 14, 10), (11, 11, 14), (18, 8, 20))):
        for i in range(nj):
            a = 2 * PI * i / nj + ring * .2; ca, sa = math.cos(a), math.sin(a)
            pts = [(ca * (rr + 4.2 * t), .8 + hh * 4 * t * (1 - t) + 0 * t, sa * (rr + 4.2 * t)) for t in [k / 7 for k in range(8)]]
            g.tube(pts, .22, 3, 'e_white' if (i % 2) else 'e_cyan', (1,) * 3)
    for i in range(24):                                                              # arcos desde el borde
        a = 2 * PI * i / 24; ca, sa = math.cos(a), math.sin(a)
        pts = [(ca * (R - 2 - 20 * t), .8 + 9 * 4 * t * (1 - t), sa * (R - 2 - 20 * t)) for t in [k / 7 for k in range(8)]]
        g.tube(pts, .2, 3, 'e_pink' if i % 3 == 0 else 'e_white', (1,) * 3)
    for k in range(6):                                                               # cascada trasera
        g.box(0, 0, -R - 5 - k * 3.2, 26 + k * 3, 1.1 + k * 1.3, 3.2, fam='stone', tint=(.78, .74, .68), cw=6, ch=1.6)
        g.lamp(0, 1.1 + k * 1.3, -R - 3.7 - k * 3.2, 25 + k * 3, .15, .3, 'e_white')


def noria(g):
    R = 30.0; HY = 36.0
    for sx in (-1, 1):
        g.tube([(sx * 2.4, HY, 5), (sx * 8, HY * .5, 12), (sx * 12, 0, 18)], 1.1, 4, 'metal', (.92, .94, 1.0), rs=[1.3, 1.2, 1.5])
        g.tube([(sx * 2.4, HY, 5), (sx * 5, HY * .5, 1.4), (sx * 9, 0, -4)], .9, 4, 'metal', (.92, .94, 1.0))
    g.box(0, 0, 4, 40, 1.2, 18, fam='plain', tint=(.42, .44, .52)); g.lamp(0, 1.2, 12.8, 34, .25, .3, 'e_pink')
    w = G('rueda', seed=7); w.pivot = (0, HY, 0)
    NS = 36
    for zz in (-1.0, 1.0):
        w.tube([(R * math.cos(2 * PI * i / NS), HY + R * math.sin(2 * PI * i / NS), zz) for i in range(NS)], .6, 4, 'metal', (.92, .95, 1.0), closed=True)
    for i in range(NS):
        a = 2 * PI * i / NS; px, py = R * math.cos(a), HY + R * math.sin(a)
        w.beam((px, py, -1), (px, py, 1), .4, 'metal', (.85, .88, 1.0))
        w.lamp((R + .9) * math.cos(a), HY + (R + .9) * math.sin(a), 0, .5, .5, .5, 'e_cyan' if i % 2 else 'e_pink')
    for i in range(20):
        a = 2 * PI * (i + .5) / 20
        for sg, ze in ((1, 1.0), (-1, -1.0)):
            w.beam((1.2 * math.cos(a), HY + 1.2 * math.sin(a), sg * 2.4), (R * math.cos(a), HY + R * math.sin(a), ze), .14, 'metal', (.82, .85, .95), n=3)
    w.push((0, HY, 0), rx=PI / 2); w.lathe([(0, -2.6), (1.5, -2.6), (1.9, -2.2), (1.9, 2.2), (1.5, 2.6), (0, 2.6)], 12, (0, 0, 0), 'metal', (.9, .92, 1.0)); w.pop()
    for i in range(18):
        a = 2 * PI * i / 18; cx, cy = (R + 2.6) * math.cos(a), HY + (R + 2.6) * math.sin(a)
        w.box(cx, cy - 1.5, 0, 2.4, 3.0, 2.6, fam=['e_gold', 'e_pink', 'e_green'][i % 3], tint=(1,) * 3, cap_bot=True)
        w.beam((R * math.cos(a), HY + R * math.sin(a), 0), (cx, cy, 0), .22, 'metal', (.85,) * 3)
    return [w]


def torre_lobulada(g, cx, cz, rb, rt, h, ph0=0.0, n=12, nr=9, lobes=6, amp=.12, tint=CAL, y0=0.0, tile='old'):
    secs = []
    for i in range(nr + 1):
        t = i / nr; r = lerp(rb, rt, t ** .85)
        secs.append(([(cx + r * (1 + amp * math.cos(lobes * 2 * PI * k / n)) * math.cos(2 * PI * k / n + ph0), cz + r * (1 + amp * math.cos(lobes * 2 * PI * k / n)) * math.sin(2 * PI * k / n + ph0)) for k in range(n)], y0 + h * t))
    g.loft(secs, fam=tile, tint=tint, cw=1.4, ch=2.6, cols=4, rows=4, rooftint=tint, tj=.05)


def sagrada(g):
    # nave y transepto
    g.box(0, 0, -4, 34, 24, 68, fam='old', tint=(.88, .78, .58), cw=3, ch=3.6, rooftint=(.5, .5, .46))
    g.piers(rect(0, -4, 34, 68), 0, 24, step=7.5, w=1.1, d=2.2, tint=(.9, .8, .6))
    g.box(0, 0, 0, 56, 22, 24, fam='old', tint=(.88, .78, .58), cw=3, ch=3.6, rooftint=(.5, .5, .46))
    g.piers(rect(0, 0, 56, 24), 0, 22, step=8, w=1.0, d=1.8, tint=(.9, .8, .6))
    g.loft([(rect(0, -4, 36, 70), 24), (rect(0, -4, 26, 66), 27), (rect(0, -4, 10, 62), 31)], fam='roof', tint=(.55, .52, .46), cw=3, ch=3, rooftint=(.5, .5, .46))
    # fachada del Nacimiento
    g.box(0, 0, 33, 32, 40, 5, fam='old', tint=(.9, .8, .6), cw=3, ch=3.6)
    for k in (-8, 0, 8):                                                       # tres pórticos
        g.lamp(k, 2.4, 35.6, 4.8, 12, .3, 'e_warm')
        g.tube([(k + 2.4 * math.cos(PI * i / 8), 14.4 + 3.2 * math.sin(PI * i / 8), 35.8) for i in range(9)], .32, 4, 'plain', (.92, .84, .66))
    for k in (-8, 0, 8): g.lathe([(2.2, 14), (.2, 22), (2.4, 30)], 8, (k, 0, 35), 'plain', (.2, .42, .24)) if False else None
    g.lathe([(2.6, 30), (1.4, 38), (.4, 46), (0, 50)], 8, (0, 0, 35.2), 'plain', (.22, .48, .26))                    # ciprés central
    for k in range(-4, 5): g.beam((k * 3.6, 0, 36), (k * 3.6, 38, 36), .5, 'plain', (.92, .84, .66))
    # cuatro torres de la fachada
    for i, x in enumerate((-12.6, -4.2, 4.2, 12.6)):
        hh = 70 - (i % 2) * 3
        torre_lobulada(g, x, 33, 3.0, 1.55, hh, ph0=i, n=10, nr=8, lobes=4, amp=.16, tile='old', tint=(.9, .78, .55))
        for lv in range(4):
            yy = 22 + lv * 11
            for a in range(4): g.lamp(x + 3.0 * .92 * math.cos(a * PI / 2 + .39), yy, 33 + 3.0 * .92 * math.sin(a * PI / 2 + .39), .5, 5, .5, 'e_warm') if False else None
            g.lathe([(3.1 - lv * .3, yy - .2), (3.25 - lv * .3, yy + .2)], 12, (x, 0, 33), 'plain', (.82, .7, .5))
        for lv in range(4):
            yy = 18 + lv * 12; rr = 3.0 - (yy / hh) * 1.4
            for a in range(4): g.lamp(x + rr * math.cos(a * PI / 2 + .3), yy, 33 + rr * math.sin(a * PI / 2 + .3), .5, 5.5, .5, 'e_warm')
        ty = hh
        cols = ['e_pink', 'e_gold', 'e_green', 'e_orange', 'e_cyan', 'e_purple']
        for a in range(6):
            g.sph((x + 1.6 * math.cos(a * PI / 3), ty + 1.5, 33 + 1.6 * math.sin(a * PI / 3)), .75, 6, cols[(a + i) % 6], (1,) * 3)
        g.sph((x, ty + 3.4, 33), 1.15, 6, 'e_gold', (1,) * 3); g.tube([(x, ty + 3.8, 33), (x, ty + 8, 33)], .12, 4, 'metal', (.9, .8, .4), rs=[.4, .08])
    # torres centrales: Jesucristo y evangelistas, Virgen en el ábside
    torre_lobulada(g, 0, 0, 6.2, 2.6, 106, n=12, nr=9, lobes=6, amp=.1, tile='old', tint=(.9, .8, .6))
    g.lathe([(3.0, 106), (1.2, 108), (.1, 112)], 10, (0, 0, 0), 'plain', (.92, .84, .66))
    for a in range(6): g.beam((0, 112, 0), (5.2 * math.cos(a * PI / 3), 112 + 3 * math.sin(a * PI / 3) * 0 + 0, 5.2 * math.sin(a * PI / 3)), .5, 'e_white' if False else 'metal', (.95, .9, .6)) if False else None
    g.sph((0, 113.6, 0), 1.8, 8, 'e_white', (1,) * 3)
    g.beam((0, 113.6, 0), (0, 124, 0), .5, 'metal', (.95, .9, .6)); g.beam((-3.4, 119, 0), (3.4, 119, 0), .5, 'metal', (.95, .9, .6)); g.beam((0, 119, -3.4), (0, 119, 3.4), .5, 'metal', (.95, .9, .6))
    g.lamp(0, 123.2, 0, 1.0, 1.0, 1.0, 'e_white')
    for (x, z, ph) in ((-10.5, 8, 0), (10.5, 8, 1), (-10.5, -8, 2), (10.5, -8, 3)):
        torre_lobulada(g, x, z, 3.6, 1.7, 84, ph0=ph, n=10, nr=7, lobes=5, amp=.12, tile='old', tint=(.9, .78, .56))
        g.lathe([(1.9, 84), (1.0, 86), (.1, 89)], 8, (x, 0, z), 'plain', (.92, .84, .66)); g.sph((x, 91, z), 1.2, 6, ['e_gold', 'e_green', 'e_pink', 'e_orange'][int(ph)], (1,) * 3)
    torre_lobulada(g, 0, -30, 4.0, 1.9, 72, n=10, nr=7, lobes=5, amp=.1, tile='old', tint=(.9, .8, .6))
    g.sph((0, 74, -30), 1.4, 6, 'e_white', (1,) * 3)
    for k in range(5):                                                         # capillas del ábside
        a = PI * (k - 2) / 5.5; g.lathe([(3.2, 0), (2.8, 26), (0, 32)], 8, (16 * math.sin(a), 0, -32 - 14 * math.cos(a) * .0 - 7 * math.cos(a)), 'plain', (.88, .78, .58))
    g.lamp(0, 0, 38.4, 30, .5, .5, 'e_warm')


MON = [
    dict(id='torre-veneciana', nombre='Torre Veneciana de Montjuïc', build=torre_ven, pos=[(70, 22, 0), (70, 86, 0)], altura_real=47, escala=1.6, nota='dos copias frente a frente'),
    dict(id='palau', nombre='Palau Nacional', build=palau, pos=[(262, 56, -1.5708)], altura_real=60, escala=1.0, nota='fachada y escalinata hacia +Z local; giro -90 deg para mirar a -X'),
    dict(id='fuente', nombre='Font Màgica', build=fuente_magica, pos=[(110, 54, 0)], altura_real=36, escala=1.0),
    dict(id='noria', nombre='Noria de la feria', build=noria, pos=[(60, 140, 0)], altura_real=36, escala=.8, partes=['rueda (pivote en el cubo, gira sobre el eje Z)']),
    dict(id='sagrada', nombre='Sagrada Família', build=sagrada, pos=[(150, -40, 0)], altura_real=172, escala=.65),
]
