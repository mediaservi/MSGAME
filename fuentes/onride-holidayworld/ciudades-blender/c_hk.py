# HONG KONG: IFC Two, Banco de China, Central Plaza, el Pico con su torre, junco chino.
from cl import *
from mathutils import noise as mnoise

GL = (.66, .78, .95)


def ifc(g):
    g.box(0, 0, 0, 46, 9, 30, fam='glass', tint=(.7, .8, .92), roof='plain', rooftint=(.5, .6, .5))          # podio del centro comercial
    g.box(0, 9, 0, 40, 1.2, 24, fam='plain', tint=(.5, .55, .5), cap_top=True)
    g.box(-17, 10, 0, 8, 6, 20, fam='glass', tint=(.8, .85, .95))
    g.piers(rect(0, 0, 46, 30), 0, 9, step=4.6, w=.5, d=.5, tint=(.55, .6, .68))
    g.push((0, 0, 0), sc=.9)
    c = lambda w, k=2.4: chamfer(rect(0, 0, w, w), k)
    sh = [(c(18.5, 2.6), 10), (c(17, 2.4), 52), (c(15.6, 2.2), 96), (c(15.6, 2.2), 99.5)]
    g.loft(sh, fam='glass', tint=GL, cw=1.9, ch=3.8, tj=.05, rooftint=(.5, .55, .6))
    for yy in range(14, 96, 8):                                                                           # montantes verticales y petos de planta técnica
        w_ = lerp(18.5, 15.6, (yy - 10) / 86)
        g.piers(c(w_, 2.5), yy, yy + 8, step=3.2, w=.28, d=.4, tint=(.72, .78, .88))
    g.bands(c(17, 2.4), [31 - 1.5, 52 - 1.5, 74 - 1.5], h=1.8, grow=.5, tint=(.55, .6, .7))
    g.loft([(c(15.6, 2.2), 99.5), (c(13.6, 3.0), 102), (c(13.0, 3.2), 114), (c(10.4, 3.0), 122)], fam='glass', tint=(.78, .86, 1.0), cw=1.9, ch=3.8, rooftint=(.7, .75, .85))
    g.loft([(c(15.9, 2.2), 99.2), (c(15.9, 2.2), 100.6)], fam='e_white', tint=(1, 1, 1))                   # anillo de luz
    g.loft([(c(13.6, 3.0), 108), (c(13.6, 3.0), 108.8)], fam='e_cyan', tint=(1, 1, 1))
    for sx in (-1, 1):
        for sz in (-1, 1):
            g.lamp(sx * 6.4, 100, sz * 6.4, .5, 22, .5, 'e_white')                                             # aletas iluminadas de la corona
            g.beam((sx * 5.6, 121, sz * 5.6), (sx * 1.2, 130, sz * 1.2), .5, 'metal', (.9,) * 3)
    g.box(0, 122, 0, 6.4, 3, 6.4, fam='metal', tint=(.8,) * 3)
    g.lathe([(0, 125), (1.0, 125), (.45, 136), (.2, 142), (0, 144)], 8, (0, 0, 0), 'metal', (.9,) * 3)
    g.lamp(0, 143, 0, .7, .7, .7, 'e_red')
    g.pop()
    for k in range(-3, 4): g.lamp(k * 5.4, 9.2, 12.3, .3, .3, .3, 'e_warm')


def bancochina(g):
    A, B, C, D, O = (-9, -9), (9, -9), (9, 9), (-9, 9), (0, 0)
    H = 117
    # prismas triangulares: (v1, v2, alturas O, v1, v2)
    P = [((A, B), 117, 1.0), ((D, A), 88, .9), ((B, C), 70, .86), ((C, D), 42, .84)]
    for (p, q), h, f in P:
        ot, pt, qt = h, h * f, h * f
        o3, p3, q3 = (0, 0, 0), (p[0], 0, p[1]), (q[0], 0, q[1])
        o4, p4, q4 = (0, ot, 0), (p[0], pt, p[1]), (q[0], qt, q[1])
        cen = Vector((sum(x[0] for x in (O, p, q)) / 3, 0, sum(x[1] for x in (O, p, q)) / 3))
        ext = (Vector(((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2)) - cen)
        g.wall4(p3, q3, q4, p4, 'glass', cw=1.7, ch=3.8, tint=GL, want=ext)                                          # cara exterior
        for a3, a4, b3, b4 in ((o3, o4, p3, p4), (q3, q4, o3, o4)):
            mid = (Vector(a3) + Vector(b3)) / 2; d_ = mid - cen
            g.wall4(a3, b3, b4, a4, 'glass', cw=1.7, ch=3.8, tint=(.55, .65, .8), want=d_)
        g.face([o4, p4, q4], 'plain', (.6, .65, .75), want=(0, 1, 0))                                               # tejado inclinado
        # cruces blancas sobre la cara exterior
        ln = Vector((q[0] - p[0], 0, q[1] - p[1])); nrm = ext.normalized() * .35
        nL = 5
        for k in range(nL):
            y0, y1 = pt * k / nL, pt * (k + 1) / nL
            a0 = Vector(p3) + Vector((0, y0, 0)) + nrm; b0 = Vector(q3) + Vector((0, y0, 0)) + nrm; a1 = Vector(p3) + Vector((0, y1, 0)) + nrm; b1 = Vector(q3) + Vector((0, y1, 0)) + nrm
            g.beam(a0, b1, .55, 'plain', (.95,) * 3); g.beam(b0, a1, .55, 'plain', (.95,) * 3); g.beam(a0, b0, .5, 'plain', (.95,) * 3)
        g.beam(Vector(p3) + nrm, Vector(p4) + nrm, 1.0, 'plain', (.95,) * 3); g.beam(Vector(q3) + nrm, Vector(q4) + nrm, 1.0, 'plain', (.95,) * 3)
    # mástiles
    for x, z in ((-1.5, -6.5), (1.5, -6.5)):
        g.tube([(x, 117, z), (x, 128, z), (x, 139, z)], .35, 6, 'metal', (.9,) * 3, rs=[.5, .4, .15])
        g.lamp(x, 138.6, z, .5, .5, .5, 'e_red')
    g.box(0, 0, 0, 26, 3, 26, fam='plain', tint=(.45, .5, .55), cap_top=True)
    g.box(0, 0, 0, 22, .6, 22, fam='e_warm', tint=(1,) * 3, cap_top=False)


def centralplaza(g):
    tri = chamfer(ngon(0, 0, 13, 3, PI / 2), 3.6)
    g.box(0, 0, 0, 34, 7, 30, fam='glass', tint=(.7, .78, .92))
    g.loft([(tri, 7), (scale_poly(tri, .96), 40), (scale_poly(tri, .92), 80), (scale_poly(tri, .92), 88)], fam='glass', tint=(.86, .88, .92), cw=1.8, ch=3.8, tj=.05)
    # bandas doradas
    for y in (24, 48, 72):
        k = lerp(1, .92, (y - 7) / 81); g.loft([(scale_poly(tri, k * 1.012), y), (scale_poly(tri, k * 1.012), y + 1.6)], fam='plain', tint=(.85, .72, .45))
    # remate: pirámide escalonada y mástil de neón
    g.loft([(scale_poly(tri, .92), 88), (scale_poly(tri, .8), 90), (scale_poly(tri, .8), 96), (scale_poly(tri, .6), 98), (scale_poly(tri, .6), 104), (scale_poly(tri, .38), 106)],
           fam='glass', tint=(.9, .92, 1), cw=1.8, ch=3.8)
    g.piers(scale_poly(tri, .8), 90, 96, step=2.5, w=.3, d=.4, tint=(.9, .9, .95)); g.piers(tri, 8, 86, step=3.6, w=.3, d=.45, tint=(.8, .82, .88))
    cols = ['e_cyan', 'e_pink', 'e_green', 'e_gold', 'e_cyan', 'e_pink']
    y = 106
    for i, e in enumerate(cols):
        r0 = lerp(2.4, 1.0, i / 5.0)
        g.lathe([(r0, y), (r0, y + 3.2)], 12, (0, 0, 0), e, (1, 1, 1)); g.lathe([(r0 + .25, y + 3.2), (r0 + .25, y + 3.8)], 12, (0, 0, 0), 'metal', (.8,) * 3); y += 3.8
    for k3 in range(3): a3 = 2 * PI * k3 / 3 + PI / 6; g.beam((2.6 * math.cos(a3), 104, 2.6 * math.sin(a3)), (.3 * math.cos(a3), 129, .3 * math.sin(a3)), .3, 'metal', (.9,) * 3)
    g.tube([(0, 128, 0), (0, 133, 0), (0, 140, 0)], .3, 6, 'metal', (.9,) * 3, rs=[.4, .25, .1])
    g.lamp(0, 139.6, 0, .6, .6, .6, 'e_red')
    for k in range(3):                                                                                     # luz vertical en cada arista
        a = PI / 2 + 2 * PI * k / 3; g.lamp(13 * math.cos(a) * .9, 8, 13 * math.sin(a) * .9, .5, 78, .5, 'e_white')


def pico(g):
    R, H = 170, 100

    def hf(x, z, t):
        r = math.hypot(x, z)
        base = H * max(0.0, 1 - max(0.0, (r - 18) / (R - 18))) ** 1.35
        rg = (1 - abs(mnoise.noise(Vector((x * .022, z * .022, 3))))) ** 2.2 * 22 - 9; n = rg + mnoise.noise(Vector((x * .09, z * .09, 7))) * 4 + math.sin(math.atan2(z, x) * 11 + mnoise.noise(Vector((x * .02, z * .02, 2))) * 4) * 4
        return max(0.0, base + n * min(1, t * 2.2) * (1 - t) * 1.5 - (0 if t > .02 else 0))

    def tn(p):
        y = p.y if hasattr(p, 'y') else p[1]; y = p.z if False else y
        return None
    def tint(p):                                                         # p en coordenadas de la escena (three)
        yv = p.y; r = math.hypot(p.x, p.z); n = mnoise.noise(Vector((p.x * .06, p.z * .06, 1)))
        if r > 140: return (.20, .24, .30)
        g_ = .8 + n * .22
        return ((.22 + .1 * (yv / H)) * g_, (.34 + .12 * (yv / H)) * g_, (.2 + .08 * (yv / H)) * g_)
    g.terrain(hf, R, nr=26, ns=60, tint=tint, tile='rock')
    # edificios iluminados en la ladera
    r = random.Random(5)
    for i in range(70):
        a = r.uniform(0, 2 * PI); d = r.uniform(30, 150); x, z = d * math.cos(a), d * math.sin(a); y = hf(x, z, d / R)
        if y < 3: continue
        w = r.uniform(2.6, 4.5)
        g.box(x, y - .6, z, w, 2.4, w * r.uniform(.8, 1.3), ry=r.uniform(0, 3), fam='e_warm' if r.random() < .6 else 'e_white', tint=(1,) * 3)
        g.box(x, y + 1.8, z, w * 1.05, .5, w * 1.1, fam='dark', tint=(.5,) * 3)
    # Peak Tower: cuenco ("wok") con terraza
    y0 = H
    g.push((0, y0, 0), sc=1.5); y0 = 0
    g.lathe([(0, y0), (9.5, y0), (9.5, y0 + .8), (6.5, y0 + 4)], 24, (0, 0, 0), 'plain', (.45, .5, .55))
    g.lathe([(6.5, y0 + 4), (7.6, y0 + 9), (10.5, y0 + 14), (14.2, y0 + 17.2), (14.6, y0 + 17.8)], 24, (0, 0, 0), 'metal', (.55, .6, .7))                 # cuenco acampanado
    g.loft([(ngon(0, 0, 11.8, 24), y0 + 11.2), (ngon(0, 0, 13.2, 24), y0 + 15.5)], fam='glass', tint=(.9, .92, 1), cw=2.0, ch=3.2, cap_top=False)
    g.lathe([(14.6, y0 + 17.8), (14.9, y0 + 18.6), (13, y0 + 19.2), (0, y0 + 19.4)], 24, (0, 0, 0), 'plain', (.3, .35, .4))
    g.lathe([(0, y0 + 19.4), (5.6, y0 + 19.4), (5.6, y0 + 22.5), (0, y0 + 22.5)], 18, (0, 0, 0), 'glass0', (.9, .95, 1)) if False else None
    g.loft([(ngon(0, 0, 5.6, 16), y0 + 19.4), (ngon(0, 0, 5.4, 16), y0 + 23.5)], fam='glass', tint=(.9, .92, 1), cw=1.6, ch=3.2)
    g.loft([(ngon(0, 0, 15.0, 24), y0 + 18.4), (ngon(0, 0, 15.0, 24), y0 + 19.2)], fam='e_warm', tint=(1,) * 3)
    # techo curvo tipo ala encima
    g.push((-2, y0 + 24, 0), ry=.4)
    g.surf(lambda u, v: ((u - .5) * 26, 1.8 * math.cos((u - .5) * 2.4) + v * .6, (v - .5) * 12 + (u - .5) * 3), 10, 2, 'plain', (.4, .45, .55), want=(0, 1, 0))
    g.pop()
    # mástil de radio
    g.tube([(-6, y0, 4), (-6, y0 + 20, 4), (-6, y0 + 38, 4)], .3, 4, 'metal', (.9,) * 3, rs=[.6, .4, .15])
    g.lamp(-6, y0 + 37.5, 4, .6, .6, .6, 'e_red')
    # terraza iluminada y cerca
    g.loft([(ngon(0, 0, 16.5, 24), y0 + 6), (ngon(0, 0, 16.5, 24), y0 + 6.7)], fam='e_warm', tint=(1,) * 3)
    g.pop()


def junco(g):
    # casco por contornos horizontales
    plan = lambda w, l=1.0: [(0, 13 * l), (1.6 * w, 10.5 * l), (3.0 * w, 5 * l), (3.6 * w, -3 * l), (3.4 * w, -10 * l), (3.3 * w, -12.5 * l), (-3.3 * w, -12.5 * l), (-3.4 * w, -10 * l),
                            (-3.6 * w, -3 * l), (-3.0 * w, 5 * l), (-1.6 * w, 10.5 * l)]
    wood = (.34, .2, .12)
    secs = [(plan(.55, .9), 0.0), (plan(.78, .96), .9), (plan(.95, 1.0), 1.8), (plan(1.0, 1.04), 2.6)]
    g.loft(secs, fam='plain', tint=wood, rooftint=(.4, .26, .15), cap_top=True, cap_bot=True)
    g.loft([(plan(1.04, 1.04), 2.6), (plan(1.04, 1.04), 2.95)], fam='plain', tint=(.55, .1, .08))                  # borda roja
    # popa alta con camarote
    g.box(0, 2.6, -8.4, 7.6, 2.8, 7.2, fam='plain', tint=(.48, .3, .16), roof='plain')
    g.box(0, 5.4, -8.6, 8.4, .5, 8.0, fam='plain', tint=(.55, .12, .08))
    g.lamp(0, 3.4, -4.7, 3.2, 1.4, .3, 'e_warm')
    for sx in (-1, 1): g.lamp(sx * 3.75, 3.6, -8.4, .3, 1.2, 2.4, 'e_warm')
    g.box(0, 2.6, 4.6, 4.4, 1.6, 3.2, fam='plain', tint=(.45, .27, .14))                                           # casetilla proa
    # mástiles y velas de lamas
    masts = [(0, 3.0, 20.5, 6.4, .62), (0, 8.4, 16.0, 4.8, .45), (0, -9.2, 14.5, 4.2, .42)]
    for k, (mx, mz, mh, sw, rot) in enumerate(masts):
        g.tube([(mx, 2.6, mz), (mx, 2.6 + mh * .6, mz), (mx, 2.6 + mh, mz)], .3, 8, 'plain', (.3, .18, .1), rs=[.42, .34, .22])
        # vela: lamas horizontales, contorno convexo en la baliza
        nsl = 13; top = 2.6 + mh - .6; bot = 2.6 + 2.2
        g.push((mx, 0, mz), ry=rot * (-1 if k == 1 else 1) * .6)
        for i in range(nsl):
            t = i / (nsl - 1); y = lerp(bot, top, t); h = (top - bot) / nsl * .8
            wfr = sw * (.8 + .35 * math.sin(PI * (t * .85 + .12))) * (1.0 + .08 * (1 - t))
            sag = .55 * math.sin(PI * t)
            g.box(wfr / 2 - .25, y, sag - .08, wfr, h, .16, fam='plain', tint=((.5 + .1 * (i % 2)) * 1.05, (.13 + .04 * (i % 3)) * 1.05, .07), cap_bot=True)
            g.beam((-.2, y + h / 2, sag), (wfr - .3, y + h / 2, sag), .22, 'plain', (.28, .15, .08))
        g.beam((-.1, bot, 0), (-.1, top, 0), .16, 'plain', (.28, .15, .08))
        g.beam((sw * .95, bot, .0), (sw * .95, top - 1, .0), .12, 'plain', (.28, .15, .08))
        g.pop()
    # jarcias
    for a, b in (((0, 22, 3), (0, 3, 13)), ((0, 22, 3), (0, 5.5, -12)), ((0, 18.5, 8.4), (0, 3, 12)), ((0, 16.5, -9.2), (0, 5.5, -12))):
        g.beam(a, b, .06, 'dark', (.3,) * 3, n=3)
    # faroles y luces de guirnalda
    for z, y in ((12.3, 3.6), (-12, 6.4), (3, 24.5)):
        g.sph((0, y, z), .8, 8, 'e_red', (1,) * 3, sy=1.2)
    for sx in (-1, 1):
        for i in range(9): g.lamp(sx * (3.4 - i * .02), 3.1, -3 + i * 1.5, .3, .3, .3, 'e_warm' if i % 2 else 'e_gold')


MON = [
    dict(id='ifc', nombre='IFC Two', build=ifc, pos=[(0, 0, 0)], altura_real=412, escala=.32),
    dict(id='bancochina', nombre='Banco de China', build=bancochina, pos=[(-80, -96, 0)], altura_real=367, escala=.32),
    dict(id='centralplaza', nombre='Central Plaza', build=centralplaza, pos=[(46, -10, 0)], altura_real=374, escala=.32),
    dict(id='pico', nombre='Victoria Peak con Peak Tower', build=pico, pos=[(-30, -150, 0)], altura_real=552, escala=.2, nota='colina 100 m de altura + torre del cuenco'),
    dict(id='junco', nombre='Junco chino', build=junco, pos=[(30, 110, 0.6), (-50, 150, 2.5)], altura_real=25, escala=1.0),
]
