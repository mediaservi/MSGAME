# RÍO: Cristo Redentor, Corcovado, Pan de Azúcar con teleférico.
from cl import *
from mathutils import noise as mnoise

BLC = (.93, .95, .97)


def cristo_fig(g, S):
    g.push((0, 0, 0), sc=S)
    g.box(0, 0, 0, 14, 1.0, 14, fam='stone', tint=(.78, .78, .8), cw=4, ch=1.0)
    g.box(0, 1.0, 0, 12, 1.0, 12, fam='stone', tint=(.8, .8, .82), cw=4, ch=1.0)
    g.box(0, 2.0, 0, 10.4, 1.4, 10.4, fam='stone', tint=(.82, .82, .84), cw=4, ch=1.4)
    g.loft([(rect(0, 0, 8.6, 8.6), 3.4), (rect(0, 0, 6.4, 6.4), 8.2)], fam='stone', tint=(.86, .86, .88), cw=2.6, ch=2.6, rooftint=(.8, .8, .82))
    g.piers(rect(0, 0, 7.4, 7.4), 3.4, 8.2, step=2.4, w=.5, d=.4, tint=(.9, .9, .92))
    g.lamp(0, 3.6, 4.35, 3.2, 2.2, .3, 'e_warm'); g.box(0, 3.4, 4.8, 5, .3, 2.4, fam='stone', tint=(.8, .8, .82))
    g.bands(rect(0, 0, 6.4, 6.4), [7.2], h=.9, grow=.6, tint=(.78, .78, .8))
    y0 = 8.2
    def ring(rx, rz, y, k=.05, ph=0): return (anillo(0, 0, 1, 20, k, ph, rx, rz), y)
    secs = [ring(2.5, 1.8, y0), ring(2.75, 1.95, y0 + 1.6, .1, .2), ring(2.55, 1.85, y0 + 4, .13, .6), ring(2.3, 1.75, y0 + 7, .12, 1.0), ring(2.1, 1.6, y0 + 10, .1, 1.4),
            ring(1.95, 1.5, y0 + 13, .08, 1.8), ring(1.9, 1.42, y0 + 15.4, .06, 2.2), ring(2.0, 1.3, y0 + 16.8, .03, 2.6), ring(1.2, .9, y0 + 17.8), ring(.62, .62, y0 + 18.4)]
    g.loft(secs, fam='plain', tint=BLC, cap_top=True, cap_bot=True, rooftint=BLC)
    yb = y0 + 17.0
    for sx in (-1, 1):
        pts = [(sx * 1.4, yb, 0), (sx * 4, yb - .15, 0), (sx * 7, yb - .4, 0), (sx * 10.5, yb - .65, 0), (sx * 13.4, yb - .85, 0)]
        g.tube(pts, .5, 10, 'plain', BLC, rs=[1.15, 1.1, 1.0, .85, .66])
        g.tube([(p[0], p[1] - .9, p[2]) for p in pts[:4]], .5, 8, 'plain', (.82, .84, .88), rs=[.9, .85, .75, .55])      # vuelo de la manga
        g.sph((sx * 14.5, yb - .95, 0), .78, 8, 'plain', BLC, sx=1.2, sy=.8, sz=.7)
        for f in range(4): g.beam((sx * 15.0, yb - .95, -.45 + f * .3), (sx * 16.6, yb - 1.1 - f * .05, -.45 + f * .3), .22, 'plain', BLC, n=4)
    g.tube([(0, y0 + 18, 0), (0, y0 + 19.2, 0)], .4, 8, 'plain', BLC, rs=[.66, .52])
    g.sph((0, y0 + 20.4, .1), 1.0, 10, 'plain', BLC, sy=1.28, sz=.9)
    g.box(0, y0 + 20.2, 1.05, .28, .8, .35, fam='plain', tint=BLC)
    g.sph((0, y0 + 21.0, -.2), 1.02, 8, 'plain', (.82, .84, .88), sy=.8, sz=1.0)
    g.pop()
    for i in range(10):
        a = 2 * PI * i / 10; g.lamp(S * 7.6 * math.cos(a), 0, S * 7.6 * math.sin(a), .8, 1.4, .8, 'e_white')


def anillo(cx, cz, r, n=16, k=0.0, ph=0.0, sx=1.0, sz=1.0):
    return [(cx + sx * r * (1 + k * math.sin(5 * (2 * PI * i / n) + ph)) * math.cos(2 * PI * i / n), cz + sz * r * (1 + k * math.sin(5 * (2 * PI * i / n) + ph)) * math.sin(2 * PI * i / n)) for i in range(n)]


def cristo(g): cristo_fig(g, 1.5)


def corcovado(g):
    import montes
    montes.corcovado(g, cristo_fig, dict(xmin=-178.80181884765625, xmax=201.64022827148438, zmin=-195.693115234375, zmax=183.9859619140625))
    import terreno
    terreno.pin_bounds(g, dict(xmin=-178.80181884765625, xmax=201.64022827148438, zmin=-195.693115234375, zmax=183.9859619140625))


def panazucar(g):
    import montes, terreno

    def estaciones(g, C, h):
        gh = lambda x, z: C.at(x, z)
        A = (-205, 4, 30); U = (-105, gh(-105, 12) + 3, 12); T = (0, gh(0, 0) + 2, 0)
        for (x, y, z), nm in ((A, 'a'), (U, 'u'), (T, 't')):
            g.box(x, y - 3, z, 12, 5, 7, fam='glass', tint=(.9, .95, 1.0), cw=3, ch=2.5); g.lamp(x, y + 2, z, 12.4, .5, 7.4, 'e_warm')
        m1 = (-150, max(36, gh(-150, 22) + 14), 22); m2 = (-52, max(78, gh(-52, 6) + 14), 6)
        for dz in (-.9, .9):
            g.tube([(A[0] + 6, A[1] + 3, A[2] + dz), (m1[0], m1[1], m1[2] + dz), (U[0] - 6, U[1] + 1, U[2] + dz)], .14, 3, 'metal', (.4, .4, .4))
            g.tube([(U[0] + 6, U[1] + 1, U[2] + dz), (m2[0], m2[1], m2[2] + dz), (T[0] - 6, T[1] + 1, T[2] + dz)], .14, 3, 'metal', (.4, .4, .4))
        for (x, y, z, c) in ((m1[0], m1[1], m1[2], 'e_orange'), (m2[0], m2[1], m2[2], 'e_gold')):
            g.box(x, y - 4.2, z, 3.2, 3, 2.4, fam=c, tint=(1,) * 3); g.beam((x, y - 1.2, z), (x, y, z), .2, 'metal', (.5,) * 3)
        for (x, z) in ((-165, 26), (-60, 8)):
            y = gh(x, z)
            g.beam((x, y - 2, z), (x, y + 16, z), 1.0, 'metal', (.55, .58, .62)); g.beam((x - 3, y + 16, z), (x + 3, y + 16, z), .6, 'metal', (.55, .58, .62))
    montes.panazucar(g, estaciones)


MON = [
    dict(id='cristo', nombre='Cristo Redentor con pedestal', build=cristo, pos=[(210, -10, 0)], altura_real=38, escala=1.5, nota='suelto; sobre el Corcovado usar rj-corcovado (ya lo lleva)'),
    dict(id='corcovado', nombre='Corcovado con el Cristo', build=corcovado, pos=[(210, -10, 0)], altura_real=710, escala=.17),
    dict(id='panazucar', nombre='Pan de Azúcar y Morro da Urca con teleférico', build=panazucar, pos=[(150, 60, 0)], altura_real=396, escala=.24, nota='origen en la base del Pan de Azúcar; Urca a -105 m en x'),
]
