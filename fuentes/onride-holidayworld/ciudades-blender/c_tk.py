# TOKIO: Tokyo Tower, monte Fuji, pagoda y templo, rascacielos de Shibuya.
from cl import *
from mathutils import noise as mnoise

NARANJA = (1.0, .36, .1); BLANCO = (.97, .95, .92)


def torre(g):
    H1, H2, HT = 58.0, 97.0, 132.0
    w = lambda y: 15.5 * (1 - y / 104.0) ** 1.55 + 2.6
    ys = [0, 7, 14, 21, 28, 35, 41, 47, 53, H1 - 2.6, H1 + 4, H1 + 11, H1 + 18, H1 + 25, H1 + 32, H2 - 3.2]
    # patas
    for sx in (-1, 1):
        for sz in (-1, 1):
            pts = [(sx * w(y), y, sz * w(y)) for y in [0, 10, 20, 30, 40, 50, H1 - 2.6, H1 + 6, H1 + 16, H1 + 26, H2 - 3.2]]
            g.tube(pts, 1.0, 4, 'metal', NARANJA, rs=[1.2, 1.1, 1.0, .95, .9, .8, .7, .6, .55, .5, .45])
            pts2 = [(sx * (w(y) - 1.4), y, sz * (w(y) - 1.4)) for y in [0, 12, 24, 36, 48, H1 - 2.6]]
            g.tube(pts2, .45, 4, 'metal', NARANJA)
    # paneles en X y anillos
    for i in range(len(ys) - 1):
        y0, y1 = ys[i], ys[i + 1]
        if abs(y0 - (H1 - 2.6)) < .01: continue
        up = y0 >= H1 + 3
        col = NARANJA if (i // 2) % 2 == 0 else BLANCO
        for k in range(4):
            a = k * PI / 2; ca, sa = round(math.cos(a)), round(math.sin(a)); ta, tb = -sa, ca
            def Pt(y, s): w_ = w(y); return (ca * w_ + ta * s * w_, y, sa * w_ + tb * s * w_)
            g.beam(Pt(y0, -1), Pt(y1, 1), .38, 'metal', col); g.beam(Pt(y0, 1), Pt(y1, -1), .38, 'metal', col)
            g.beam(Pt(y0, -1), Pt(y0, 1), .5, 'metal', col)
            if not up and i % 2 == 0:
                g.beam(Pt(y0, -1), Pt((y0 + y1) / 2, 0), .3, 'metal', col); g.beam(Pt(y0, 1), Pt((y0 + y1) / 2, 0), .3, 'metal', col)
    # base: arcos de la planta baja y edificio de pies
    g.box(0, 0, 0, 2 * w(0) + 9, 4, 2 * w(0) + 9, fam='off_w', tint=(.8, .75, .7), roof='plain', rooftint=(.5, .45, .4))
    for sx in (-1, 1):
        for sz in (-1, 1): g.box(sx * w(0), 0, sz * w(0), 4.4, 4.5, 4.4, fam='plain', tint=NARANJA)
    # miradores
    for (yd, ww, hh, nm) in ((H1, 12.4, 5.6, 'main'), (H2, 7.6, 3.8, 'top')):
        w0 = w(yd)
        g.box(0, yd - 2.8, 0, 2 * w0 + 2, 1.2, 2 * w0 + 2, fam='plain', tint=NARANJA)
        g.loft([(chamfer(rect(0, 0, ww * 1.4, ww * 1.4), 1.8), yd - 1.6), (chamfer(rect(0, 0, ww * 1.5, ww * 1.5), 1.8), yd + hh * .45), (chamfer(rect(0, 0, ww * 1.5, ww * 1.5), 1.8), yd + hh)],
               fam='off_w', tint=(.9, .85, .8), cw=2.2, ch=2.0, rooftint=BLANCO)
        g.lamp(0, yd + hh, 0, ww * 1.0, .3, ww * 1.0, 'e_orange')
        g.box(0, yd + hh, 0, ww * 1.0, 1.4, ww * 1.0, fam='plain', tint=BLANCO)
        g.bands(rect(0, 0, ww * 1.5, ww * 1.5), [yd - 1.8], h=.6, grow=.6, tint=NARANJA)
    # antena
    ant = [(0, H2 + 3.8, 0), (0, H2 + 14, 0), (0, H2 + 24, 0), (0, HT - 3, 0), (0, HT, 0)]
    g.tube(ant, .5, 8, 'metal', BLANCO, rs=[1.1, .8, .55, .3, .12])
    for i, (a, b) in enumerate(((H2 + 6, H2 + 12), (H2 + 18, H2 + 24), (H2 + 30, H2 + 34))):
        g.tube([(0, a, 0), (0, b, 0)], .5, 8, 'metal', NARANJA, rs=[.9 - i * .15, .8 - i * .15])
    g.lamp(0, HT - .2, 0, .8, .8, .8, 'e_red')
    # luces de contorno: anillos de focos en cada panel inferior
    for y in (7, 21, 35):
        for sx in (-1, 1):
            for sz in (-1, 1): g.lamp(sx * (w(y) + 1.6), y, sz * (w(y) + 1.6), .6, .6, .6, 'e_orange')


def fuji(g):
    R, H = 330.0, 150.0

    def hf(x, z, t):
        r = math.hypot(x, z); a = math.atan2(z, x)
        crater = 14
        if r < crater: return H - 4 * (1 - r / crater) ** 1.0 * 0 - 3 + 3 * (r / crater) ** 2
        base = H * max(0.0, 1 - (r - crater) / (R - crater)) ** 1.85 + 3
        gul = mnoise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, r * .01))) * 5 * min(1, t * 2)
        return max(0.0, base + gul + mnoise.noise(Vector((x * .03, z * .03, 9))) * 3 * t)

    def tint(p):
        r = math.hypot(p.x, p.z); a = math.atan2(p.z, p.x); y = p.y
        line = 78 + 22 * mnoise.noise(Vector((math.cos(a) * 3.2, math.sin(a) * 3.2, 4))) + 14 * mnoise.noise(Vector((math.cos(a) * 11, math.sin(a) * 11, 2)))
        if y > line: s = clamp((y - line) / 8, 0, 1); return (lerp(.48, .93, s), lerp(.5, .95, s), lerp(.58, 1.0, s))
        if y > 30: return (.34, .32, .42)
        return (.16 + .06 * mnoise.noise(Vector((p.x * .05, p.z * .05, 0))), .24, .2)
    g.terrain(hf, R, nr=24, ns=64, tint=tint, tile='rock')
    # luces de refugios en la falda y lago de Kawaguchi apagado
    r = random.Random(3)
    for i in range(40):
        a = r.uniform(0, 2 * PI); d = r.uniform(150, 300); x, z = d * math.cos(a), d * math.sin(a); y = hf(x, z, d / R)
        g.box(x, y - .5, z, 2.4, 2, 2.4, fam='e_warm' if r.random() < .7 else 'e_white', tint=(1,) * 3)


def hiproof(g, ex, ez, y, rise, rl, rd, lift=1.6, tint=(.28, .3, .36), tile='roof', thick=.6, fascia=(.55, .12, .08)):
    E = [(-ex, -ez), (ex, -ez), (ex, ez), (-ex, ez)]; T = [(-rl, -rd), (rl, -rd), (rl, rd), (-rl, rd)]
    for i in range(4):
        e0, e1, t0, t1 = E[i], E[(i + 1) % 4], T[i], T[(i + 1) % 4]
        def P(u, v, e0=e0, e1=e1, t0=t0, t1=t1):
            ex_ = lerp(e0[0], e1[0], u); ez_ = lerp(e0[1], e1[1], u); tx = lerp(t0[0], t1[0], u); tz = lerp(t0[1], t1[1], u)
            ye = y + lift * (abs(2 * u - 1)) ** 2.6; yy = lerp(ye, y + rise, v ** 1.5)
            return (lerp(ex_, tx, v), yy, lerp(ez_, tz, v))
        mid = ((e0[0] + e1[0]) / 2, 1.0, (e0[1] + e1[1]) / 2)
        g.surf(P, 8, 3, tile, tint, want=(mid[0], 1.2 * ex, mid[2]))
        g.surf(lambda u, v, P=P: (lambda q: (q[0], q[1] - thick, q[2]))(P(u, v * 0)), 8, 1, 'plain', fascia, want=(mid[0], 0, mid[2])) if False else None
        # canto (fascia) y bajo alero
        pts = [P(k / 8, 0) for k in range(9)]
        for k in range(8):
            a, b = pts[k], pts[k + 1]
            g.face([a, b, (b[0], b[1] - thick, b[2]), (a[0], a[1] - thick, a[2])], 'plain', fascia, want=(mid[0], 0, mid[2]))
            g.face([(a[0], a[1] - thick, a[2]), (b[0], b[1] - thick, b[2]), (b[0] * .55, y - thick - .1, b[2] * .55), (a[0] * .55, y - thick - .1, a[2] * .55)], 'plain', (.3, .13, .08), want=(0, -1, 0))


def pagoda(g):
    g.box(0, 0, 0, 22, 1.6, 22, fam='stone', tint=(.7, .66, .6), cw=5, ch=1.6)
    for k in range(4): g.box(0, 0, 12.4 + k * .6, 8, 1.6 * (1 - k / 4), .6, fam='stone', tint=(.72, .68, .62))
    y = 1.6; w = 5.8
    for i in range(5):
        h = 3.9 - i * .15
        g.box(0, y, 0, 2 * w, h, 2 * w, fam='plain', tint=(.7, .14, .1), roof='plain')
        for sg in (-1, 1):
            g.lamp(0, y + .8, sg * (w + .02), 2.2 + (5 - i) * .1, 1.9, .2, 'e_warm'); g.lamp(sg * (w + .02), y + .8, 0, .2, 1.9, 2.2 + (5 - i) * .1, 'e_warm')
        for sx in (-1, 1):
            for sz in (-1, 1): g.box(sx * w, y, sz * w, .9, h, .9, fam='plain', tint=(.5, .1, .07))
        g.bands(rect(0, 0, 2 * w, 2 * w), [y + h - .5], h=.5, grow=.5, tint=(.9, .75, .3))
        hiproof(g, w + 2.7, w + 2.7, y + h, 3.0, .6 if i < 4 else .5, .6 if i < 4 else .5, lift=1.7)
        y += h + .25; w -= .62
    g.tube([(0, y + 1.3, 0), (0, y + 4, 0), (0, y + 9.5, 0)], .3, 8, 'metal', (.92, .78, .3), rs=[.35, .25, .08])
    for k in range(5): g.lathe([(.8 - k * .1, y + 3 + k * 1.1), (.8 - k * .1, y + 3.25 + k * 1.1)], 8, (0, 0, 0), 'metal', (.95, .82, .35))
    g.lamp(0, y + 9.5, 0, .35, .35, .35, 'e_gold')
    # sala principal
    g.push((34, 0, 4), ry=0)
    g.box(0, 0, 0, 30, 1.2, 20, fam='stone', tint=(.7, .66, .6), cw=5, ch=1.2)
    g.box(0, 1.2, 0, 24, 7.5, 14, fam='plain', tint=(.82, .78, .7))
    for i in range(-5, 6): g.box(i * 2.3, 1.2, 7.3, .7, 7.5, .7, fam='plain', tint=(.7, .12, .08))
    g.lamp(0, 2.4, 7.4, 16, 4, .2, 'e_warm')
    hiproof(g, 15.5, 11, 8.7, 8.5, 6.5, .4, lift=2.2, tint=(.22, .24, .3))
    g.box(0, 17.2, 0, 14, .6, .8, fam='metal', tint=(.9, .78, .3))
    g.pop()
    # torii y linternas
    g.push((0, 0, 32))
    for sx in (-1, 1): g.lathe([(.95, 0), (.9, 7.6)], 12, (sx * 4.4, 0, 0), 'plain', (.75, .12, .08))
    g.box(0, 6.2, 0, 13.6, .6, .7, fam='plain', tint=(.1, .08, .08))
    g.tube([((u - .5) * 17, 8.4 + 1.6 * abs(2 * u - 1) ** 2.4, 0) for u in [i / 12 for i in range(13)]], .6, 4, 'plain', (.08, .07, .07))
    g.box(0, 7.1, 0, 15, .9, 1.1, fam='plain', tint=(.1, .08, .08))
    g.box(0, 7.2, 0, 15.5, 1.0, 1.4, fam='plain', tint=(.1, .08, .08), cap_bot=True) if False else None
    g.pop()
    for sg, zz in ((-1, 20), (1, 20), (-1, 9), (1, 9)):
        g.lathe([(.7, 0), (.5, 2.2), (.9, 2.6)], 6, (sg * 7.5, 0, zz), 'plain', (.6, .58, .55)); g.lamp(sg * 7.5, 2.6, zz, 1.0, 1.1, 1.0, 'e_warm')
        g.box(sg * 7.5, 3.7, zz, 1.9, .5, 1.9, fam='plain', tint=(.45, .43, .42))
    g.lamp(0, 14, 24, 2.4, 3.4, 2.4, 'e_red') if False else None


def shibuya(g):
    g.box(0, -.6, 0, 120, .6, 90, fam='dark', tint=(.5, .5, .55), cap_bot=False)
    for k in range(-5, 6):                                              # cruce peatonal
        g.lamp(k * 2.4, 0, 0, 1.0, .1, 34, 'e_white') if abs(k) <= 5 else None
    for k in range(-5, 6): g.lamp(0, 0, k * 2.4, 34, .1, 1.0, 'e_white')
    for a in (PI / 4, -PI / 4):
        for k in range(-6, 7): g.push((0, 0, 0), ry=a); g.lamp(k * 2.2, 0, 0, .7, .1, 40, 'e_white') if False else None; g.pop()

    def torre_pantallas(cx, cz, w, d, h, fam, tint, ry=0.0, podh=26, crown='e_pink'):
        g.push((cx, 0, cz), ry=ry)
        pod = rect(0, 0, w + 4, d + 4); pod_c = chamfer(pod, 2.0)
        g.loft([(pod_c, 0), (pod_c, podh)], fam='screen', tint=(.9, .9, .9), cw=12, ch=8.5, rooftint=(.4, .4, .5), tj=.04)
        sh = chamfer(rect(0, 0, w, d), 1.8)
        g.loft([(sh, podh), (scale_poly(sh, .94), h)], fam=fam, tint=tint, cw=2.8, ch=3.6, rooftint=(.3, .32, .4))
        g.piers(sh, podh, h, step=2.8, w=.3, d=.4, tint=(.6, .62, .7))
        g.bands(sh, [podh + 1, h - 8], h=.8, grow=.4, tint=(.4, .42, .5))
        g.loft([(scale_poly(sh, .94), h), (scale_poly(sh, .94), h + .8)], fam=crown, tint=(1, 1, 1))
        g.box(0, h + .8, 0, w * .5, 5, d * .5, fam='metal', tint=(.7,) * 3); g.lamp(0, h + 5.8, 0, 1, 1, 1, 'e_red')
        g.beam((0, h + 5.8, 0), (0, h + 16, 0), .5, 'metal', (.9,) * 3)
        g.pop()
    torre_pantallas(-18, -8, 24, 22, 112, 'off_m', (.78, .82, .96), ry=.15)
    torre_pantallas(24, -14, 18, 20, 78, 'off_b', (.85, .88, .96), ry=-.1, podh=22, crown='e_cyan')
    # torre redonda estilo "109"
    g.push((-34, 0, 32))
    g.loft([(ngon(0, 0, 12.5, 18), 0), (ngon(0, 0, 12.5, 18), 52)], fam='off_w', tint=(.82, .78, .75), cw=2.8, ch=3.6, rooftint=(.4, .4, .45))
    g.loft([(ngon(0, 0, 12.8, 18), 40), (ngon(0, 0, 13.4, 18), 52)], fam='screen', tint=(.9, .9, .9), cw=12, ch=12, rooftint=(.4,) * 3)
    g.loft([(ngon(0, 0, 13.4, 18), 52), (ngon(0, 0, 13.4, 18), 53)], fam='e_pink', tint=(1,) * 3)
    g.lathe([(0, 53), (11, 53), (4, 58), (0, 59)], 18, (0, 0, 0), 'plain', (.3, .3, .35))
    g.pop()
    # carteles verticales (banderas luminosas) salientes
    for (x, z, y0, hh, ry) in ((-6, 3.5, 30, 20, 0), (10, 4, 20, 16, 0.3), (-31, 15, 20, 18, -.4), (36, -3, 24, 16, 1.2), (-4, -22, 40, 30, 0)):
        g.push((x, y0, z), ry=ry)
        g.box(0, 0, 0, 1.4, hh, 7.0, fam='plain', tint=(.2, .2, .25))
        g.wall4((.72, 0, -3.3), (.72, 0, 3.3), (.72, hh, 3.3), (.72, hh, -3.3), 'screen', 7, 7.5, tint=(1, 1, 1), want=(1, 0, 0))
        g.wall4((-.72, 0, 3.3), (-.72, 0, -3.3), (-.72, hh, -3.3), (-.72, hh, 3.3), 'screen', 7, 7.5, tint=(1, 1, 1), want=(-1, 0, 0))
        g.pop()
    # pasarela y farolas
    g.box(-2, 11, 24, 40, .9, 4, fam='plain', tint=(.5, .5, .55)); g.lamp(-2, 11.9, 22.1, 40, .3, .2, 'e_white')


MON = [
    dict(id='torre', nombre='Tokyo Tower', build=torre, pos=[(130, -5, 0)], altura_real=333, escala=.39),
    dict(id='fuji', nombre='Monte Fuji', build=fuji, pos=[(-210, -235, 0)], altura_real=3776, escala=.04, nota='cono nevado de 150 m, radio 330 m'),
    dict(id='pagoda', nombre='Pagoda y templo', build=pagoda, pos=[(80, 20, 0)], altura_real=55, escala=.8),
    dict(id='shibuya', nombre='Cruce de Shibuya (rascacielos con pantallas)', build=shibuya, pos=[(-10, 25, 0)], altura_real=120, escala=1.0),
]
