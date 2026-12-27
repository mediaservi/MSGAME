# SÍDNEY: Ópera (conchas) y Harbour Bridge.
from cl import *

CREMA = [(.95, .92, .84), (.88, .85, .78)]


def concha(g, x0, zc, L, H, W, side, lean=.10):
    """Un casco de la Ópera: cuarto de elipse que crece de proa a popa (+z = el puerto)."""
    def P(u, v):
        s_ = u; a = v * PI / 2; h = H * s_ ** .9; w = W * (1 - .86 * s_ ** 1.7)
        return (x0 + side * (w * math.cos(a) - lean * h * math.sin(a)), h * math.sin(a), zc + L / 2 - L * s_)
    g.surf(P, 13, 6, 'plain', want=(side * .4, 1, .25), stripes=[(.97, .95, .88), (.82, .8, .74)])
    def Q(u, v):
        s_ = u; a = v * PI / 2; h = max(0.1, H * s_ ** .9 - .6); w = max(.1, W * (1 - .86 * s_ ** 1.7) - .6)
        return (x0 + side * (w * math.cos(a) - lean * h * math.sin(a)), h * math.sin(a), zc + L / 2 - L * s_ + .2)
    g.surf(Q, 7, 3, 'plain', (.62, .56, .5), want=(-side * .4, -1, -.25))
    pts = [P(1.0, k / 8) for k in range(9)]
    poly = pts + [(pts[-1][0], 0, pts[-1][2])]
    w1 = max(abs(p[0] - x0) for p in poly) + 1e-3
    uvs = [(clamp(abs(p[0] - x0) / w1 * .96 + .02, .02, .98), clamp(p[1] / H * .96 + .02, .02, .98)) for p in poly]
    g.face(poly, 'glass0', (.95, .9, .8), uv=uvs, want=(0, 0, -1)); g.face([(p[0], p[1], p[2] + .25) for p in poly], 'plain', (.9, .88, .8), want=(0, 0, 1))
    g.tube([P(1.0, k / 8) for k in range(9)], .45, 3, 'plain', (.9, .88, .8))                     # arco del borde


def opera(g):
    # podio de piedra y escalinata
    g.box(0, 0, -2, 156, 9, 106, fam='stone', tint=(.78, .7, .58), cw=6, ch=3, rooftint=(.62, .58, .5))
    g.piers(rect(0, -2, 156, 106), 0, 9, step=9, w=1.2, d=.8, tint=(.7, .64, .52))
    for k in range(10):
        g.box(0, 0, 51.6 + k * 1.2, 118, 9 * (1 - (k + 1) / 11), 1.2, fam='plain', tint=(.8, .74, .62) if k % 2 else (.7, .65, .54))
    g.lamp(0, 9.0, 50.8, 116, .35, .4, 'e_warm')
    # grupos de conchas: eje, [(z, L, H, W)]
    G_ = {'sala': (28, [(-25, 60, 66, 30), (8, 46, 52, 27), (32, 34, 36, 22), (48, 22, 20, 16)]),
          'teatro': (-30, [(-20, 56, 60, 29), (10, 42, 46, 25), (34, 30, 30, 20)]),
          'rest': (62, [(38, 28, 18, 14)])}
    g.push((0, 0, -10))
    for nm, (ax, shells) in G_.items():
        for (zc, L, H, W) in shells:
            for sd in (-1, 1): concha(g, ax, zc, L, H, W, sd)
        # muro bajo de cristal bajo las conchas, iluminado
        zc0 = shells[0][0]
        g.box(ax, 9, zc0 - shells[0][1] / 2 - .2, shells[0][3] * .5, 10, .8, fam='e_warm', tint=(1, 1, 1))
    g.pop()
    for ax, wd in ((28, 62), (-30, 62)): g.box(ax, 9, 30, wd, 7, 7, fam='off_w', tint=(.9, .88, .8), roof='plain')
    # focos del podio
    for i in range(-6, 7): g.lamp(i * 11, 9, 49.5, .5, 3.2, .5, 'e_white')


def puente(g):
    S = 113.0; Rt = 60.0
    yb = lambda x: 54 * (1 - (x / S) ** 2)
    yt = lambda x: yb(x) + 6 + 4 * (x / S) ** 2
    ZP = 9.5
    N = 28; xs = [-S + 2 * S * i / N for i in range(N + 1)]
    steel = (.55, .6, .7); dk = (.4, .43, .52)
    for zz in (-ZP, ZP):
        g.tube([(x, yt(x), zz) for x in xs], 1.7, 4, 'metal', steel)
        g.tube([(x, yb(x), zz) for x in xs], 1.5, 4, 'metal', steel)
        for i in range(N):
            x0, x1 = xs[i], xs[i + 1]
            g.beam((x0, yb(x0), zz), (x0, yt(x0), zz), 1.0, 'metal', dk)
            if i % 2: g.beam((x0, yb(x0), zz), (x1, yt(x1), zz), .9, 'metal', dk)
            else: g.beam((x0, yt(x0), zz), (x1, yb(x1), zz), .9, 'metal', dk)
        g.beam((S, yb(S), zz), (S, yt(S), zz), .6, 'metal', dk)
    for i in range(0, N + 1, 2):
        x = xs[i]; g.beam((x, yt(x), -ZP), (x, yt(x), ZP), .5, 'metal', dk)
    for i in range(1, N - 1, 2):
        g.beam((xs[i], yt(xs[i]), -ZP), (xs[i + 2], yt(xs[i + 2]), ZP), .4, 'metal', dk); g.beam((xs[i], yt(xs[i]), ZP), (xs[i + 2], yt(xs[i + 2]), -ZP), .4, 'metal', dk)
    # tablero
    YD = 25.5; XE = 196
    g.box(0, YD - 2.2, 0, 2 * XE, 2.2, 22, fam='plain', tint=(.3, .32, .38), cap_bot=True)
    for zz in (-11.2, 11.2):
        g.box(0, YD, zz, 2 * XE, 1.1, .5, fam='plain', tint=(.5, .53, .6)); g.lamp(0, YD + 1.1, zz, 2 * XE, .5, .5, 'e_warm')
    for zz in (-4, 4): g.lamp(0, YD + .02, zz, 2 * XE, .05, .35, 'e_white')
    for x in range(-190, 191, 20):
        for zz in (-5, 5): g.beam((x, YD, zz), (x, YD + 8, zz), .25, 'metal', (.7,) * 3); g.lamp(x, YD + 8, zz, .9, .5, .9, 'e_warm')
    for sg in (-1, 1):
        for k in range(1, 21):
            x = sg * (S + k * 4.2)
            if k % 3 == 0: g.beam((x, YD - 2.2, -10), (x, YD - 14, -10), .8, 'metal', dk); g.beam((x, YD - 2.2, 10), (x, YD - 14, 10), .8, 'metal', dk)
    for sg in (-1, 1):                                                                       # pilas de piedra de los viaductos
        for k in range(1, 5):
            x = sg * (S + 12 + k * 17); g.box(x, 0, 0, 4, YD - 2.2, 18, fam='stone', tint=(.5, .46, .4), cw=4, ch=4)
    # montantes y tirantes del tablero
    for i in range(N + 1):
        x = xs[i]
        for zz in (-ZP, ZP):
            if yb(x) > YD + 1.5: g.beam((x, yb(x), zz), (x, YD - 1, zz), .4, 'metal', dk)
            elif yt(x) < YD - 2.5: g.beam((x, yt(x), zz), (x, YD - 2.2, zz), .8, 'metal', dk)
    # pilonos de granito
    for sg in (-1, 1):
        for zz in (-13.5, 13.5):
            x = sg * (S + 7)
            g.loft([(rect(x, zz, 9, 8), 0), (rect(x, zz, 7.6, 6.6), 38)], fam='stone', tint=(.62, .55, .46), cw=4, ch=4, cap_top=False)
            g.loft([(rect(x, zz, 8.6, 7.6), 36), (rect(x, zz, 8.6, 7.6), 38.2), (rect(x, zz, 6.6, 5.8), 38.2), (rect(x, zz, 6.4, 5.4), 41.5)], fam='stone', tint=(.72, .62, .5), cw=3, ch=2)
            g.lamp(x, 24, zz + (3.5 if zz < 0 else -3.5) * -1 * 0, 5.8, 1, 6.8, 'e_warm') if False else None
            g.lamp(x, 3, zz, 8.0, .8, 7.2, 'e_warm'); g.lamp(x, 30, zz, 6.4, .6, 5.6, 'e_warm')
    g.box(0, 0, 0, 1, 1, 1, fam='plain') if False else None


MON = [
    dict(id='opera', nombre='Ópera de Sídney', build=opera, pos=[(0, 18, 0)], altura_real=65, escala=1.0, lim=6000),
    dict(id='puente', nombre='Harbour Bridge', build=puente, pos=[(0, -60, 0)], altura_real=134, escala=.45),
]
