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
    R, H = 170.0, 95.0

    def hf(x, z, t):
        r = math.hypot(x, z)
        if r < 12: return H
        a = math.atan2(z, x)
        b = H * max(0.0, 1 - ((r - 12) / (R - 12)) ** 2.3) ** .62
        n = (1 - abs(mnoise.noise(Vector((x * .03, z * .03, 2))))) ** 2 * 16 - 5 + (1 - abs(mnoise.noise(Vector((x * .09, z * .09, 5))))) ** 2 * 5
        gr = math.sin(a * 13 + mnoise.noise(Vector((x * .02, z * .02, 8))) * 5) * 4.5 * min(1, t * 2.5) * (1 - t)
        h = b + (n + gr) * min(1, t * 3) * (1 - t)
        return max(0.0, h + 2.2 * math.sin(h * .5) * (h > 20))

    def tint(p):
        r = math.hypot(p.x, p.z); y = p.y; a = math.atan2(p.z, p.x)
        streak = mnoise.noise(Vector((math.cos(a) * 9, math.sin(a) * 9, y * .05)))
        if y > 70 and streak > .05: return (.48, .5, .56)
        n = mnoise.noise(Vector((p.x * .05, p.z * .05, 1)))
        return (.14 + .06 * n, .3 + .08 * n, .17)
    g.terrain(hf, R, nr=28, ns=72, tint=tint, tile='rock')
    r = random.Random(11)
    for i in range(60):
        a = r.uniform(0, 2 * PI); d = r.uniform(100, 200); x, z = d * math.cos(a), d * math.sin(a); y = hf(x, z, d / R)
        g.box(x, y - .5, z, 3, 2.2, 3, ry=r.uniform(0, 3), fam='e_warm' if r.random() < .7 else 'e_white', tint=(1,) * 3)
    g.push((0, H, 0)); cristo_fig(g, 1.3); g.pop()


def panazucar(g):
    cx0 = -50.0; R = 230.0
    def h1(x, z): return 95 * max(0.0, 1 - (math.hypot(x, z) / 78) ** 2.6) ** .42
    def h2(x, z): return 50 * max(0.0, 1 - (math.hypot(x + 105, z - 12) / 62) ** 2.4) ** .45

    def hf(lx, lz, t):
        x, z = lx + cx0, lz
        a = math.atan2(z, x + 50); n = (1 - abs(mnoise.noise(Vector((x * .035, z * .035, 4))))) * 5 + mnoise.noise(Vector((x * .12, z * .12, 1))) * 1.5 + math.sin(a * 17 + mnoise.noise(Vector((x * .03, z * .03, 6))) * 4) * 1.8
        base = max(h1(x, z), h2(x, z))
        isl = max(0.0, 1 - max(0.0, (math.hypot(lx, lz) / R - .72) / .28))
        return max(0.0, (base + n * (base > 2) * min(1, base / 25)) * 1 + 0 * isl)

    def tint(p):
        y = p.y; x = p.x; a = math.atan2(p.z, p.x - (0 if abs(p.x) < 80 else -105))
        st = mnoise.noise(Vector((p.x * .08, p.z * .08, y * .02)))
        if y < 6: return (.18, .3, .2)
        if y < 28 and st > -.1: return (.2 + .05 * st, .34, .22)
        return (.5 + .15 * st, .52 + .15 * st, .58 + .12 * st)
    g.terrain(hf, R, nr=30, ns=72, tint=tint, tile='rock', cx=cx0)
    # teleférico: estación de Botafogo, Urca y cumbre
    def hh(x, z): return max(h1(x, z), h2(x, z))
    A = (-205, 4, 30); U = (-105, hh(-105, 12) + 3, 12); T = (0, 95 + 2, 0)
    for (x, y, z), nm in ((A, 'a'), (U, 'u'), (T, 't')):
        g.box(x, y - 3, z, 12, 5, 7, fam='glass', tint=(.9, .95, 1.0), cw=3, ch=2.5); g.lamp(x, y + 2, z, 12.4, .5, 7.4, 'e_warm')
    for dz in (-.9, .9):
        g.tube([(A[0] + 6, A[1] + 1, A[2] + dz), (U[0] - 6, U[1] + 1, U[2] + dz)], .12, 3, 'metal', (.3,) * 3, rs=[.15, .15]) if False else None
        g.tube([(A[0] + 6, A[1] + 3, A[2] + dz), (-150, 36, 22 + dz), (U[0] - 6, U[1] + 1, U[2] + dz)], .14, 3, 'metal', (.4,) * 3)
        g.tube([(U[0] + 6, U[1] + 1, U[2] + dz), (-52, 78, 6 + dz), (T[0] - 6, T[1] + 1, T[2] + dz)], .14, 3, 'metal', (.4,) * 3)
    for (x, y, z, c) in ((-150, 36, 22, 'e_orange'), (-52, 78, 6, 'e_gold')):
        g.box(x, y - 4.2, z, 3.2, 3, 2.4, fam=c, tint=(1,) * 3); g.beam((x, y - 1.2, z), (x, y, z), .2, 'metal', (.5,) * 3)
    for (x, y, z) in ((-165, 14, 26), (-60, 62, 8)):
        g.beam((x, y - 14, z), (x, y + 2, z), 1.0, 'metal', (.55, .58, .62)); g.beam((x - 3, y + 2, z), (x + 3, y + 2, z), .6, 'metal', (.55, .58, .62))
    r = random.Random(4)
    for i in range(40):
        a = r.uniform(0, 2 * PI); d = r.uniform(120, 220); x, z = cx0 + d * math.cos(a), d * math.sin(a); y = hf(x - cx0, z, 0)
        if y > 1: g.box(x, y - .4, z, 2.6, 2, 2.6, fam='e_warm', tint=(1,) * 3)


MON = [
    dict(id='cristo', nombre='Cristo Redentor con pedestal', build=cristo, pos=[(210, -10, 0)], altura_real=38, escala=1.5, nota='suelto; sobre el Corcovado usar rj-corcovado (ya lo lleva)'),
    dict(id='corcovado', nombre='Corcovado con el Cristo', build=corcovado, pos=[(210, -10, 0)], altura_real=710, escala=.17),
    dict(id='panazucar', nombre='Pan de Azúcar y Morro da Urca con teleférico', build=panazucar, pos=[(150, 60, 0)], altura_real=396, escala=.24, nota='origen en la base del Pan de Azúcar; Urca a -105 m en x'),
]
