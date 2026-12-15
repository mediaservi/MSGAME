# DUBÁI: Burj Khalifa, Burj Al Arab, rascacielos modernos curvos.
from cl import *
from mathutils import noise as mnoise

GL = (.78, .86, .98)


def burj(g):
    g.loft([(ngon(0, 0, 21, 3, PI / 2), 0), (ngon(0, 0, 21, 3, PI / 2), 2.4)], fam='plain', tint=(.55, .58, .66), cap_top=True)
    for k in range(3):
        a = 2 * PI * k / 3 + PI / 2
        g.lamp(17 * math.cos(a), 2.4, 17 * math.sin(a), 1.4, .5, 1.4, 'e_blue')
    # nucleo hexagonal
    g.loft([(ngon(0, 0, 5.6, 6, PI / 6), 2.4), (ngon(0, 0, 5.2, 6, PI / 6), 104)], fam='glass', tint=GL, cw=1.6, ch=3.6, rooftint=(.7, .75, .85))
    Wd = 6.6
    for w in range(3):
        th = 2 * PI * w / 3 + PI / 2
        b = [0, 15, 29, 42, 55, 67, 78, 89, 99]
        L = [17, 15, 13.2, 11.4, 9.6, 8.2, 7, 6, 5.4]
        for j in range(len(b) - 1 if False else len(b)):
            y0 = b[j] + (w * 4.2 if j > 0 else 0); y1 = (b[j + 1] if j + 1 < len(b) else 106) + (w * 4.2 if j + 1 < len(b) else 0)
            if j + 1 < len(b) and y1 <= y0 + 1: continue
            c = Vector((math.cos(th), math.sin(th))) * (L[j] / 2 + 1)
            g.box(c.x, y0, c.y, L[j] + 2, y1 - y0, Wd - j * .12, ry=-th, fam='glass', tint=(.82 - .02 * j, .88, 1.0), cw=1.6, ch=3.6, rooftint=(.8, .85, .95))
            tip = Vector((math.cos(th), math.sin(th))) * (L[j] + 1.4)
            g.lamp(tip.x, y0, tip.y, .5, y1 - y0, .5, 'e_white')
    # aguja
    g.lathe([(3.4, 104), (3.0, 108), (2.0, 116), (1.0, 122)], 8, (0, 0, 0), 'metal', (.9, .92, 1.0))
    g.tube([(0, 120, 0), (0, 128, 0), (0, 136, 0)], .3, 6, 'metal', (.95,) * 3, rs=[.9, .5, .12])
    g.lamp(0, 135.6, 0, .6, .6, .6, 'e_red')
    for yy in (30, 55, 80, 100): g.lathe([(5.5, yy), (5.6, yy + .5)], 6, (0, 0, 0), 'e_cyan', (1,) * 3)


def arab(g):
    # isla y calzada
    g.lathe([(0, 0), (40, 0), (40, 2.2), (0, 2.2)], 36, (0, 0, 0), 'plain', (.5, .5, .56))
    g.lathe([(40, 1.4), (40.4, 2.0), (40.4, 2.6)], 36, (0, 0, 0), 'e_cyan', (1,) * 3)
    g.box(0, 0, 60, 6, 2, 40, fam='plain', tint=(.4, .4, .46)); g.lamp(-3, 2, 60, .3, .4, 38, 'e_warm'); g.lamp(3, 2, 60, .3, .4, 38, 'e_warm')
    # mástil en V
    for sx in (-1, 1):
        g.tube([(sx * 10, 2.2, -8), (sx * 6, 40, -9.5), (sx * 2.6, 90, -10), (sx * 1.2, 126, -10)], 1.6, 4, 'metal', (.85, .88, .98), rs=[2.4, 2.0, 1.3, .6])
        g.tube([(sx * 6, 2.2, -2), (sx * 4.4, 50, -8)], 1.0, 4, 'metal', (.85, .88, .98)) if False else None
    for i in range(10):
        y = 6 + i * 12; w0 = lerp(9.4, 2.0, y / 126)
        g.beam((-w0, y, -9.2), (w0, y + 12, -9.4), .9, 'metal', (.8, .85, .95)); g.beam((w0, y, -9.2), (-w0, y + 12, -9.4), .9, 'metal', (.8, .85, .95))
    g.lamp(0, 126, -10, .8, 3, .8, 'e_red')
    # cuerpo (atrio) detrás de la vela
    g.box(0, 2.2, -2, 18, 96, 10, fam='glass', tint=(.8, .86, .96), cw=1.8, ch=3.6)
    # vela
    rows = 16; tiles = ['e_cyan', 'e_blue', 'e_purple', 'e_pink']
    def S(u, v):
        w = lerp(15.0, 3.0, v ** 1.1); zf = -8 + 40 * (1 - v ** .9) ** .8 * (1 - (2 * u - 1) ** 2 * 0 ) * (.35 + .65 * (1 - v)) * ((1 - abs(2 * u - 1) ** 2.2) * .85 + .15)
        return ((u - .5) * 2 * w, 3 + v * 120, -8 + (zf + 8) * (1 - abs(2 * u - 1) ** 2.0 * .55))
    for r_ in range(rows):
        v0, v1 = r_ / rows, (r_ + 1) / rows
        g.surf(lambda u, v, v0=v0, v1=v1: S(u, v0 + v * (v1 - v0)), 9, 1, tiles[r_ % 4], (1,) * 3, want=(0, .3, 1))
        g.surf(lambda u, v, v0=v0, v1=v1: (lambda p: (p[0], p[1], p[2] - .5))(S(u, v0 + v * (v1 - v0))), 9, 1, 'plain', (.85, .9, 1.0), want=(0, -.2, -1)) if r_ % 2 == 0 else None
    # helipuerto
    g.lathe([(0, 74), (7.6, 74), (7.6, 74.7), (0, 74.7)], 20, (0, 0, 14), 'dark', (.5,) * 3); g.lathe([(6.4, 74.75), (6.9, 74.8)], 20, (0, 0, 14), 'e_green', (1,) * 3)
    g.beam((0, 74, -8), (0, 74.2, 14), 2.2, 'metal', (.85, .88, .95)); g.beam((-3, 70, 12), (-3, 74, 0), .6, 'metal', (.85, .88, .95)); g.beam((3, 70, 12), (3, 74, 0), .6, 'metal', (.85, .88, .95))


def tw_sq(r, a, b, n=20, p=4.0, rot=0.0, cx=0, cz=0):
    pts = []
    for i in range(n):
        t = 2 * PI * i / n; c, s = math.cos(t), math.sin(t)
        x = a * (abs(c) ** (2 / p)) * (1 if c >= 0 else -1); z = b * (abs(s) ** (2 / p)) * (1 if s >= 0 else -1)
        pts.append((cx + x * math.cos(rot) - z * math.sin(rot), cz + x * math.sin(rot) + z * math.cos(rot)))
    return pts


def torres(g):
    # 1: torre girada 90 grados
    secs = [(tw_sq(0, 11, 8, 20, 4.0, rot=(PI / 2) * (i / 13.0), cx=-34, cz=0), 2 + i * 8.0) for i in range(14)]
    g.box(-34, 0, 0, 30, 2.4, 24, fam='plain', tint=(.5, .52, .6))
    g.loft(secs, fam='glass', tint=(.8, .88, 1.0), cw=1.6, ch=3.6, rooftint=(.7, .75, .85), tj=.05)
    g.loft([(secs[-1][0], secs[-1][1]), (scale_poly(secs[-1][0], 1.03), secs[-1][1] + .8)], fam='e_cyan', tint=(1,) * 3)
    g.tube([(-34, secs[-1][1], 0), (-34, secs[-1][1] + 12, 0)], .25, 6, 'metal', (.9,) * 3, rs=[.6, .12]); g.lamp(-34, secs[-1][1] + 11.6, 0, .5, .5, .5, 'e_red')
    # 2: torre elíptica con ondulaciones y remate en arco
    secs = []
    for i in range(16):
        y = 2 + i * 6.0; k = 1 + .12 * math.sin(i * .7) - .16 * (i / 15) ** 2
        secs.append((ngon(4, 6, 10.5 * k, 22, 0, 7.0 * k), y))
    g.box(4, 0, 6, 28, 2.4, 20, fam='plain', tint=(.5, .52, .6))
    g.loft(secs, fam='glass', tint=(.9, .85, .98), cw=1.6, ch=3.6, rooftint=(.7, .75, .85), tj=.05)
    for i in range(0, 22, 2):
        a = 2 * PI * i / 22; g.lamp(4 + 8.6 * math.cos(a), 70, 6 + 5.8 * math.sin(a), .4, 26, .4, 'e_pink') if False else None
    top = secs[-1][1]
    g.tube([(4 + 9 * math.cos(PI * i / 12), top + 1 + 14 * math.sin(PI * i / 12), 6) for i in range(13)], 1.0, 4, 'metal', (.9, .92, 1.0))
    g.tube([(4 + 9 * math.cos(PI * i / 12), top + 1 + 14 * math.sin(PI * i / 12), 6) for i in range(13)], .35, 4, 'e_pink', (1,) * 3, a0=PI / 4 + .3) if False else None
    g.loft([(secs[-1][0], top), (scale_poly(secs[-1][0], 1.03), top + .8)], fam='e_pink', tint=(1,) * 3)
    # 3: prisma triangular con cima inclinada y aletas luminosas
    tri = chamfer(ngon(38, -4, 14, 3, PI / 2), 3.0)
    g.box(38, 0, -4, 34, 2.6, 30, fam='plain', tint=(.5, .52, .6))
    g.loft([(tri, 2.6), (tri, 100)], fam='glass', tint=(.82, .86, .96), cw=1.7, ch=3.6, cap_top=False)
    n = len(tri); hts = [118 if i % 2 == 0 else 108 for i in range(n)]
    for i in range(n):
        a, b = tri[i], tri[(i + 1) % n]
        a0 = (a[0], 100, a[1]); b0 = (b[0], 100, b[1]); a1 = (a[0], 100 + (hts[i] - 100) * (1 if a[0] > 38 else .6), a[1]); b1 = (b[0], 100 + (hts[(i + 1) % n] - 100) * (1 if b[0] > 38 else .6), b[1])
        mid = Vector(((a[0] + b[0]) / 2 - 38, 0, (a[1] + b[1]) / 2 + 4))
        g.wall4(a0, b0, b1, a1, 'glass', 1.7, 3.6, tint=(.9, .94, 1.0), want=mid)
    pts = [(p[0], 100 + (hts[i] - 100) * (1 if p[0] > 38 else .6), p[1]) for i, p in enumerate(tri)]
    g.face(pts[::-1] if shoelace(tri) > 0 else pts, 'plain', (.7, .75, .85), want=(0, 1, 0))
    for p in tri[::2]: g.lamp(p[0], 4, p[1], .6, 112, .6, 'e_white')
    g.lamp(38, 118, -4, .8, 6, .8, 'e_red')


MON = [
    dict(id='burj', nombre='Burj Khalifa', build=burj, pos=[(0, 0, 0)], altura_real=828, escala=.165),
    dict(id='burj-al-arab', nombre='Burj Al Arab', build=arab, pos=[(120, -30, 0)], altura_real=321, escala=.4),
    dict(id='torres', nombre='Rascacielos modernos curvos', build=torres, pos=[(-90, 14, 0)], altura_real=300, escala=.4, nota='tres torres (girada, ondulada, prisma triangular) separadas 36 m'),
]
