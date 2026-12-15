# LONDRES: Big Ben + Westminster, Tower Bridge, London Eye, The Shard.
from cl import *

ARENA = (.9, .76, .5); AZUL = (.18, .42, .85)


def reloj(g, cy, cx=0, cz=0, d=7.0, sz=8.4):
    for (ox, _, oz) in sides4():
        o = Vector((ox, 0, oz)); r = Vector((oz, 0, -ox)); C = Vector((cx, cy, cz)) + o * (d + .05); up = Vector((0, 1, 0)); s2 = sz / 2
        g.wall4(C - r * s2 - up * s2, C + r * s2 - up * s2, C + r * s2 + up * s2, C - r * s2 + up * s2, 'clock', 1, 1, 1, 1, tint=(1, 1, 1), want=o)
        Cb = Vector((cx, cy, cz)) + o * (d - .1); s3 = s2 + .8
        g.wall4(Cb - r * s3 - up * s3, Cb + r * s3 - up * s3, Cb + r * s3 + up * s3, Cb - r * s3 + up * s3, 'plain', tint=(.8, .65, .2), want=o)


def bigben(g):
    w = 5.9
    # Torre Elizabeth
    g.box(0, 0, 0, 2 * w + 1.4, 3, 2 * w + 1.4, fam='stone', tint=ARENA, cw=4, ch=3)
    g.loft([(rect(0, 0, 2 * w, 2 * w), 3), (rect(0, 0, 2 * w - .6, 2 * w - .6), 52)], fam='old', tint=ARENA, cw=2.6, ch=3.4, rooftint=ARENA)
    for sx in (-1, 1):
        for sz in (-1, 1):
            g.box(sx * w, 3, sz * w, 1.5, 49, 1.5, fam='stone', tint=(.82, .68, .42), cw=2, ch=3)
            g.cone((sx * w, 52, sz * w), .85, .08, 5.5, 6, 'plain', (.35, .36, .4))
    g.bands(rect(0, 0, 2 * w, 2 * w), [20, 36], h=.7, grow=.7, tint=(.78, .64, .38))
    g.loft([(rect(0, 0, 2 * w + 1, 2 * w + 1), 51.2), (rect(0, 0, 2 * w + 3.2, 2 * w + 3.2), 53.2), (rect(0, 0, 2 * w + 3.2, 2 * w + 3.2), 54)], fam='stone', tint=ARENA, cw=3, ch=1)
    # cuerpo del reloj
    g.box(0, 54, 0, 2 * w + 2.4, 12, 2 * w + 2.4, fam='plain', tint=(.74, .6, .36))
    reloj(g, 60, d=w + 1.2)
    g.piers(rect(0, 0, 2 * w + 2.4, 2 * w + 2.4), 54, 66, step=2.4, w=.5, d=.4, tint=(.8, .66, .4))
    g.bands(rect(0, 0, 2 * w + 2.4, 2 * w + 2.4), [65.4], h=1.2, grow=.8, tint=(.55, .45, .25))
    # campanario con arcos
    g.box(0, 66.6, 0, 2 * w, 12, 2 * w, fam='old', tint=ARENA, cw=2.4, ch=3.2)
    for sx in (-1, 1):
        for sz in (-1, 1):
            g.box(sx * (w - .4), 66.6, sz * (w - .4), 1.3, 12, 1.3, fam='stone', tint=(.8, .66, .4), cw=2, ch=3); g.cone((sx * (w - .4), 78.6, sz * (w - .4)), .85, .05, 6, 6, 'plain', (.35, .36, .4))
    for (ox, _, oz) in sides4(): g.lamp(ox * (w + .05) * 1, 69, oz * (w + .05), 0.2 + abs(oz) * 6, 7, 0.2 + abs(ox) * 6, 'e_warm')
    g.loft([(rect(0, 0, 2 * w + .6, 2 * w + .6), 78.6), (rect(0, 0, 2 * w + 1.8, 2 * w + 1.8), 79.4), (rect(0, 0, 2 * w + 1.8, 2 * w + 1.8), 80.4)], fam='stone', tint=ARENA, cw=3, ch=1)
    # aguja
    g.loft([(rect(0, 0, 2 * w + .2, 2 * w + .2), 80.4), (rect(0, 0, 2 * w - 1.6, 2 * w - 1.6), 82), (rect(0, 0, 1.4, 1.4), 94)], fam='roof', tint=(.38, .42, .5), cw=2.4, ch=2.4, rooftint=(.4, .4, .45))
    for k in range(3): g.bands(rect(0, 0, 4.4 - k * 1.2, 4.4 - k * 1.2), [84 + k * 3.2], h=.5, grow=.5, tint=(.95, .8, .3))
    g.lathe([(.5, 94), (.9, 94.6), (.15, 99), (.05, 101)], 8, (0, 0, 0), 'metal', (.95, .8, .3)); g.sph((0, 96.4, 0), .6, 8, 'e_gold', (1,) * 3)
    # Palacio de Westminster
    X0 = 12; XL = 168
    g.box((X0 + XL) / 2, 0, 4, XL - X0, 22, 26, fam='old', tint=ARENA, cw=3.0, ch=3.6, rooftint=(.3, .32, .38))
    g.box((X0 + XL) / 2, 0, 18, XL - X0, 3, 4, fam='stone', tint=(.8, .68, .42), cw=5, ch=3)
    g.piers(rect((X0 + XL) / 2, 4, XL - X0, 26), 0, 22, step=6, w=.8, d=.9, tint=(.84, .7, .44))
    g.bands(rect((X0 + XL) / 2, 4, XL - X0, 26), [10.5, 21], h=.9, grow=.7, tint=(.78, .65, .4))
    g.loft([(rect((X0 + XL) / 2, 4, XL - X0 - 3, 20), 22), (rect((X0 + XL) / 2, 4, XL - X0 - 8, 14), 22), (rect((X0 + XL) / 2, 4, XL - X0 - 12, 4), 33)], fam='roof', tint=(.33, .37, .46), cw=3, ch=3, rooftint=(.3, .32, .4))
    for i in range(14):
        x = X0 + 8 + i * (XL - X0 - 16) / 13
        g.box(x, 22, 17, 2.4, 6, 2.4, fam='old', tint=ARENA); g.cone((x, 28, 17), 1.9, .1, 5, 6, 'plain', (.35, .38, .46))
    for sx in (X0 + 6, XL - 6):
        for sz in (-8, 16): g.box(sx, 22, sz, 3, 8, 3, fam='old', tint=ARENA); g.cone((sx, 30, sz), 2.2, .1, 6, 6, 'plain', (.35, .38, .46))
    g.lamp((X0 + XL) / 2, 3, 17.2, XL - X0 - 6, 1.2, .3, 'e_warm')
    # Victoria Tower
    xv = XL + 1
    g.box(xv, 0, 4, 18, 58, 18, fam='old', tint=ARENA, cw=3, ch=3.4)
    g.piers(rect(xv, 4, 18, 18), 0, 58, step=3.2, w=.7, d=.8, tint=(.84, .7, .44))
    g.loft([(rect(xv, 4, 19.4, 19.4), 58), (rect(xv, 4, 19.4, 19.4), 61), (rect(xv, 4, 16, 16), 61)], fam='stone', tint=ARENA, cw=3, ch=1)
    for sx in (-1, 1):
        for sz in (-1, 1): g.box(xv + sx * 8.4, 55, 4 + sz * 8.4, 2.2, 8, 2.2, fam='old', tint=ARENA); g.cone((xv + sx * 8.4, 63, 4 + sz * 8.4), 1.7, .1, 7, 6, 'plain', (.35, .38, .46))
    g.loft([(rect(xv, 4, 15, 15), 61), (rect(xv, 4, 15, 15), 64)], fam='old', tint=ARENA); g.loft([(rect(xv, 4, 15, 15), 64), (rect(xv, 4, 2, 2), 74)], fam='roof', tint=(.4, .44, .52), cw=3, ch=3)
    g.tube([(xv, 74, 4), (xv, 82, 4)], .25, 6, 'metal', (.95, .8, .3), rs=[.4, .1])
    # torre central (Octogono)
    xo = 92
    g.loft([(ngon(xo, 4, 7, 8, PI / 8), 22), (ngon(xo, 4, 7, 8, PI / 8), 42)], fam='old', tint=ARENA, cw=3, ch=3.4)
    g.loft([(ngon(xo, 4, 7.6, 8, PI / 8), 42), (ngon(xo, 4, 7.6, 8, PI / 8), 44), (ngon(xo, 4, 5, 8, PI / 8), 44), (ngon(xo, 4, 1, 8, PI / 8), 66)], fam='roof', tint=(.38, .42, .5), cw=3, ch=3)
    g.tube([(xo, 66, 4), (xo, 72, 4)], .2, 6, 'metal', (.95, .8, .3), rs=[.3, .08])
    # embarcadero
    g.box(80, 0, 36, 190, 1.2, 8, fam='stone', tint=(.45, .45, .5), cw=6, ch=1)
    for i in range(0, 190, 8): g.lamp(-14 + i, 1.2, 33, .4, 3.6, .4, 'e_warm')


def torre_tb(g, cx):
    for sz in (-1, 1): g.box(cx, 0, sz * 7.4, 15, 12, 7.0, fam='stone', tint=(.66, .68, .74), cw=3.4, ch=4)
    g.box(cx, 11, 0, 15, 40, 22, fam='old', tint=(.62, .66, .74), cw=2.6, ch=3.4, rooftint=(.4, .42, .5))
    g.piers(rect(cx, 0, 15, 22), 11, 51, step=3.4, w=.7, d=.7, tint=(.7, .74, .82))
    g.bands(rect(cx, 0, 15, 22), [22, 40], h=.9, grow=.8, tint=(.52, .56, .65))
    g.lamp(cx, 22, 11.1, 3.4, 8, .2, 'e_warm'); g.lamp(cx, 22, -11.1, 3.4, 8, .2, 'e_warm')
    for sx in (-1, 1):
        for sz in (-1, 1):
            g.loft([(ngon(cx + sx * 7.4, sz * 10.8, 2.5, 8), 38), (ngon(cx + sx * 7.4, sz * 10.8, 2.5, 8), 56)], fam='old', tint=(.62, .66, .74), cw=1.8, ch=3)
            g.lathe([(3.0, 56), (3.2, 57.2), (1.9, 57.2), (0, 64)], 8, (cx + sx * 7.4, 0, sz * 10.8), 'roof', (.32, .38, .52))
    g.loft([(rect(cx, 0, 13, 20), 51), (rect(cx, 0, 13.6, 20.6), 52), (rect(cx, 0, 8, 14), 52), (rect(cx, 0, 2, 3), 68)], fam='roof', tint=(.3, .35, .5), cw=3, ch=3, rooftint=(.3, .32, .4))
    g.lamp(cx, 51, 0, 14.5, .4, 21.5, 'e_blue')


def tbridge(g):
    XT = 30.5; XA = 112
    torre_tb(g, -XT); torre_tb(g, XT)
    # tablero levadizo y accesos
    g.box(0, 8.2, 0, 2 * XA + 6, 1.6, 15, fam='plain', tint=(.22, .24, .3), cap_bot=True)
    for zz in (-7.6, 7.6): g.box(0, 9.8, zz, 2 * XA + 6, 1.4, .5, fam='plain', tint=(.45, .5, .62)); g.lamp(0, 11.2, zz, 2 * XA + 6, .4, .4, 'e_warm')
    for sg in (-1, 1):
        g.box(sg * (XA + 2), 0, 0, 10, 14, 24, fam='old', tint=(.62, .66, .74), cw=2.6, ch=3.4)                                  # torres de estribo
        g.loft([(rect(sg * (XA + 2), 0, 10.6, 24.6), 14), (rect(sg * (XA + 2), 0, 6, 18), 20)], fam='roof', tint=(.3, .35, .5), cw=3, ch=3)
        for k in range(3): g.box(sg * (XT + 22 + k * 20), 0, 0, 3, 8.2, 12, fam='stone', tint=(.45, .46, .5), cw=3, ch=3)
    # pasarelas superiores
    ya = 41
    g.box(0, ya, 0, 2 * XT - 10, 4.6, 5.4, fam='glass', tint=(.7, .8, .95), rooftint=(.2, .4, .8))
    for zz in (-2.9, 2.9): g.beam((-XT + 7.5, ya + 4.6, zz), (XT - 7.5, ya + 4.6, zz), .8, 'metal', AZUL); g.beam((-XT + 7.5, ya, zz), (XT - 7.5, ya, zz), .8, 'metal', AZUL)
    n = 14
    for i in range(n):
        x0 = -XT + 7.5 + (2 * XT - 15) * i / n; x1 = -XT + 7.5 + (2 * XT - 15) * (i + 1) / n
        for zz in (-2.9, 2.9):
            g.beam((x0, ya, zz), (x1, ya + 4.6, zz) if i % 2 == 0 else (x1, ya, zz), .4, 'metal', AZUL) if False else None
            g.beam((x0, ya, zz), (x1, ya + 4.6, zz), .4, 'metal', AZUL); g.beam((x0, ya + 4.6, zz), (x1, ya, zz), .4, 'metal', AZUL)
    g.lamp(0, ya + 2.3, 0, 2 * XT - 16, 1.2, 5.8, 'e_warm')
    # cadenas de suspension (catenarias) y péndolas
    for sg in (-1, 1):
        for zz in (-9, 9):
            ptsc = []
            for i in range(21):
                t = i / 20; x = sg * (XT + 7.4 + (XA - XT - 7.4) * t); y = 15.5 + (50 - 15.5) * (1 - t) ** 2 * 1 + 0 * t
                ptsc.append((x, y, zz))
            g.tube(ptsc, .9, 4, 'metal', AZUL)
            for i in range(1, 20, 2):
                x, y, _ = ptsc[i]; g.beam((x, y, zz), (x, 9.8, zz * .88), .25, 'metal', (.4, .6, .95), n=3)
        for i in range(0, 21, 4):
            x = ptsc[i][0]; g.lamp(x, ptsc[i][1] + .4, 9, .5, .5, .5, 'e_blue'); g.lamp(x, ptsc[i][1] + .4, -9, .5, .5, .5, 'e_blue')


def ojo(g):
    R = 60.0; HY = 70.0
    # estructura fija: caballete en A, plataforma de embarque
    for sx in (-1, 1):
        g.tube([(sx * 3.2, HY, 9), (sx * 8, HY * .5, 21), (sx * 14, 0, 33)], 1.8, 4, 'metal', (.92, .94, 1.0), rs=[2.2, 2.0, 2.4])
        g.tube([(sx * 3.2, HY, 9), (sx * 5.4, HY * .5, 2.5), (sx * 10, 0, -6)], 1.4, 4, 'metal', (.92, .94, 1.0))
    g.beam((-8, HY * .5, 21), (8, HY * .5, 21), 1.6, 'metal', (.9, .92, 1.0)); g.beam((-5.4, HY * .5, 2.5), (5.4, HY * .5, 2.5), 1.2, 'metal', (.9, .92, 1.0))
    g.box(0, 0, 1, 70, 1.6, 26, fam='plain', tint=(.4, .42, .5)); g.lamp(0, 1.6, 14.4, 60, .3, .3, 'e_cyan')
    g.lathe([(0, HY - 2), (3.6, HY - 2), (3.6, HY + 2), (0, HY + 2)], 14, (0, 0, 9) if False else (0, 0, 9), 'metal', (.9,) * 3) if False else None
    w = G('rueda', seed=5); w.pivot = (0, HY, 0)
    r = Vector
    NS = 48
    for zz in (-1.4, 1.4):
        w.tube([(R * math.cos(2 * PI * i / NS), HY + R * math.sin(2 * PI * i / NS), zz) for i in range(NS)], .9, 4, 'metal', (.92, .95, 1.0), closed=True)
    for i in range(NS):
        a = 2 * PI * i / NS; px, py = R * math.cos(a), HY + R * math.sin(a)
        w.beam((px, py, -1.4), (px, py, 1.4), .5, 'metal', (.85, .88, 1.0))
    NSP = 24
    for i in range(NSP):
        a = 2 * PI * (i + .5) / NSP
        for sg, ze in ((1, 1.4), (-1, -1.4)):
            w.beam((1.6 * math.cos(a + .1), HY + 1.6 * math.sin(a + .1), sg * 3.4), (R * math.cos(a), HY + R * math.sin(a), ze), .16, 'metal', (.82, .85, .95), n=3)
        w.beam((R * math.cos(a), HY + R * math.sin(a), -1.4), (R * math.cos(a + 2 * PI / NSP * 1.5), HY + R * math.sin(a + 2 * PI / NSP * 1.5), 1.4), .16, 'metal', (.8, .83, .95), n=3) if False else None
    w.lathe([(0, -3.6), (2.2, -3.6), (2.2, 3.6), (0, 3.6)], 14, (0, HY, 0), 'metal', (.88, .9, 1.0)) if False else None
    w.push((0, HY, 0), rx=PI / 2); w.lathe([(0, -3.6), (2.0, -3.6), (2.5, -3.2), (2.5, 3.2), (2.0, 3.6), (0, 3.6)], 14, (0, 0, 0), 'metal', (.9, .92, 1.0)); w.pop()
    for i in range(32):
        a = 2 * PI * i / 32; cx, cy = (R + 2.6) * math.cos(a), HY + (R + 2.6) * math.sin(a)
        w.sph((cx, cy, 0), 1.9, 8, 'e_white' if i % 4 == 0 else 'e_blue' if i % 4 == 2 else 'plain', (.82, .9, 1.0), sx=1.05, sy=1.2, sz=1.5)
        w.beam((R * math.cos(a), HY + R * math.sin(a), 0), (cx, cy, 0), .3, 'metal', (.85,) * 3)
    return [w]


def shard(g):
    B4 = [(-12, -9), (10, -14), (14, 9), (-8, 13)]
    B = []
    for i in range(4):
        p, q = Vector(B4[i]), Vector(B4[(i + 1) % 4]); m = (p + q) / 2; e = (q - p); o = Vector((e.y, -e.x)).normalized() * (-1)
        B += [tuple(p), tuple(m + o * 1.1)]
    ctr = (sum(p[0] for p in B) / 8, sum(p[1] for p in B) / 8)
    def sc(k, dx=0, dz=0): return [(ctr[0] + (x - ctr[0]) * k + dx, ctr[1] + (z - ctr[1]) * k + dz) for x, z in B]
    g.box(0, 0, 0, 44, 5, 36, fam='glass', tint=(.7, .82, .95))
    g.piers(rect(0, 0, 44, 36), 0, 5, step=4, w=.5, d=.5, tint=(.5, .55, .65))
    g.loft([(sc(1.0), 4), (sc(.82), 30), (sc(.62), 62), (sc(.45), 88)], fam='glass', tint=(.9, .95, 1.0), cw=1.8, ch=3.2, tj=.06)
    P = sc(.45)
    g.loft([(sc(.45), 88), (sc(.2), 110), (sc(.05), 128)], fam='dark', tint=(.5, .55, .7), cap_top=True)
    tops = [(124, 0), (116, 1.2), (130, -1), (118, 1.5), (126, 0), (114, -1.4), (122, 1), (120, -1)]
    for j in range(8):
        a, b = Vector((P[j][0], 88, P[j][1])), Vector((P[(j + 1) % 8][0], 88, P[(j + 1) % 8][1])); hh, dx = tops[j]
        ta = Vector((ctr[0] + (a.x - ctr[0]) * .1 + dx, hh, ctr[1] + (a.z - ctr[1]) * .1)); tb = Vector((ctr[0] + (b.x - ctr[0]) * .1 + dx, hh - 5, ctr[1] + (b.z - ctr[1]) * .1))
        cenv = Vector((ctr[0], 88, ctr[1])); mid = (a + b) / 2
        g.wall4(a, b, tb, ta, 'glass', 1.7, 3.2, tint=(.93, .97, 1.0), want=(mid - cenv) + Vector((0, 1, 0)) * 3)
        g.beam(a, ta, .45, 'metal', (.85, .9, 1.0)); g.lamp(ta.x, ta.y + .2, ta.z, .5, 1.2, .5, 'e_white')
    for j in range(8):
        v = sc(1.0)[j]; v2 = sc(.45)[j]
        g.beam((v[0], 4, v[1]), (v2[0], 88, v2[1]), .5, 'metal', (.9, .95, 1.0))
    g.tube([(ctr[0], 118, ctr[1]), (ctr[0], 128, ctr[1]), (ctr[0], 134, ctr[1])], .2, 4, 'metal', (.9,) * 3, rs=[.6, .35, .1]); g.lamp(ctr[0], 133.6, ctr[1], .5, .5, .5, 'e_red')
    for yy in range(12, 86, 8):
        k = lerp(.92, .47, yy / 88); g.bands(sc(k), [yy], h=.5, grow=.35, tint=(.55, .62, .78))
    for yy, k in ((20, .88), (44, .72), (66, .56)):
        g.loft([(sc(k * 1.01), yy), (sc(k * 1.01), yy + .5)], fam='e_cyan', tint=(1,) * 3)


MON = [
    dict(id='bigben', nombre='Big Ben y Palacio de Westminster', build=bigben, pos=[(-40, -45, 0)], altura_real=96, escala=1.0, nota='la torre del reloj en el origen; el Palacio se extiende hacia +x'),
    dict(id='towerbridge', nombre='Tower Bridge', build=tbridge, pos=[(80, 40, 0)], altura_real=65, escala=1.0),
    dict(id='ojo', nombre='London Eye', build=ojo, pos=[(-90, 60, 0)], altura_real=135, escala=.97, partes=['rueda (pivote en el cubo, gira sobre el eje Z)']),
    dict(id='shard', nombre='The Shard', build=shard, pos=[(-10, -20, 0)], altura_real=310, escala=.43),
]
