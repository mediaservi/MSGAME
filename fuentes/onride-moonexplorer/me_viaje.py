"""MOON EXPLORER · 04_Bloque_Viaje_Y_Rutas · lo del acto 1: el cañón gigante (guiño en blanco y negro a la novela de 1865),
   la cápsula-bala en la que viajas con Mevi, los gags que cruzan por las ventanas (todos de diseño propio, sin marcas)
   y las rutas de cada acto como curvas. Cada gag es un subconjunto centrado en su origen: el juego lo clona y lo anima.
   Cápsula: morro = +y, origen en el eje, a la altura del centro de la cabina."""
import math
import me_cc0
import random
import bpy
from mathutils import Vector, Matrix
from me_util import Grupo, caja, cil, torno, tubo, barra, casco, prisma, poligono, placa, esfera, malla, M, hacia, marca

R = math.radians
TUMBA = Matrix.Rotation(R(-90), 4, 'X')         # lo torneado en z pasa a ir a lo largo de +y


def capsula(col, loc=(0, 0, 0), rot_z=0.):
    g = Grupo('capsula', col, loc, rot_z)
    # casco por tramos: cola, tramo de ventanas (dos laterales y una cenital) y hombro; morro de cristal
    ext = [(1.0, -1.9), (1.32, -1.55), (1.4, -1.0), (1.4, 0.)]
    g.pon(torno([(0, -1.9)] + ext, 40), 'aluminio', m=TUMBA)
    g.pon(torno([(1.4, 1.2), (1.3, 1.6), (1.0, 2.0)], 40), 'aluminio', m=TUMBA)
    vent = [(-27, 27), (153, 207), (248, 292)]
    macizo = [(27, 153), (207, 248), (292, 333)]
    for a0, a1 in macizo:
        g.pon(torno([(1.4, 0.), (1.4, 1.2)], max(3, (a1 - a0) // 9), arco=(R(a0), R(a1))), 'aluminio', m=TUMBA)
        g.pon(torno([(1.28, 0.), (1.28, 1.2)], max(3, (a1 - a0) // 9), arco=(R(a0), R(a1))), 'capitone', m=TUMBA, gira_caras=True)
    for a0, a1 in vent:
        g.pon(torno([(1.36, .06), (1.36, 1.14)], 8, arco=(R(a0 + 1), R(a1 - 1))), 'cristal', m=TUMBA)
        for yy in (0., 1.14):       # cercos de latón
            g.pon(torno([(1.26, yy), (1.43, yy), (1.43, yy + .06), (1.26, yy + .06)], 8, arco=(R(a0), R(a1)), cierre=[]), 'laton', m=TUMBA)
        for a in (a0, a1):
            g.pon(caja(.18, .07, 1.2, .01), 'laton', m=TUMBA @ M((0, 0, .6), (0, 0, a)) @ M((1.345, 0, 0)))
    # forro interior acolchado y mamparo trasero con su escotilla
    g.pon(torno([(1.2, -1.5), (1.28, -1.0), (1.28, 0.)], 40), 'capitone', m=TUMBA, gira_caras=True)
    g.pon(torno([(1.28, 1.2), (1.18, 1.6), (.92, 1.98)], 40), 'capitone', m=TUMBA, gira_caras=True)
    g.pon(torno([(1.2, -1.5), (0, -1.5)], 40), 'madera', m=TUMBA, gira_caras=True)
    g.pon(torno([(.5, -1.49), (.58, -1.49), (.58, -1.44), (.5, -1.44)], 24), 'laton', m=TUMBA)
    g.pon(cil(.5, .03, 24), 'aluminio', m=TUMBA @ M((0, 0, -1.48)))
    for k in range(10):
        a = math.tau * k / 10
        g.pon(esfera(.03, 6, 4), 'laton', m=TUMBA @ M((math.cos(a) * .54, math.sin(a) * .54, -1.44)))
    # morro: cúpula de cristal con aro y nervios de latón
    g.pon(torno([(1.0, 2.0), (.9, 2.25), (.62, 2.5), (.3, 2.64), (0, 2.68)], 40), 'cristal', m=TUMBA)
    g.pon(torno([(.9, 1.94), (1.06, 1.94), (1.06, 2.06), (.9, 2.06)], 40), 'laton', m=TUMBA)
    for k in range(4):
        a = math.tau * k / 4 + math.pi / 4
        g.pon(tubo([(math.cos(a) * r, math.sin(a) * r, z) for r, z in [(1.0, 2.0), (.9, 2.25), (.62, 2.5), (.3, 2.64), (0, 2.68)]], .022, 6), 'laton', m=TUMBA)
    # por fuera: zunchos remachados, aletas, tobera y patas de muelle
    for yy in (-1.3, -.05, 1.25):
        g.pon(torno([(1.405, yy - .07), (1.44, yy - .05), (1.44, yy + .05), (1.405, yy + .07)], 40), 'laton', m=TUMBA)
        for k in range(24):
            a = math.tau * k / 24
            g.pon(esfera(.022, 6, 4), 'laton', m=TUMBA @ M((math.cos(a) * 1.445, math.sin(a) * 1.445, yy)))
    g.pon(torno([(.62, -2.5), (.5, -1.9), (.44, -1.9), (.56, -2.5)][::-1], 28), 'oscuro', m=TUMBA)
    for k in range(3):
        a = R(90 + 120 * k + 60)
        g.pon(prisma([(1.3, -1.9), (2.0, -2.3), (2.0, -1.7), (1.38, -.9)], .06, .01, -.03), 'laton', m=Matrix.Rotation(a, 4, 'Y'))
    for (px, py) in ((-.75, 1.1), (.75, 1.1), (0, -1.2)):
        pts = [(px + math.cos(t * 5 * math.tau) * .13, py + math.sin(t * 5 * math.tau) * .13, -1.36 - t * .5) for t in [i / 60 for i in range(61)]]
        g.pon(tubo(pts, .022, 6), 'acero')
        g.pon(torno([(0, 0), (.2, 0), (.24, .05), (.16, .08), (0, .08)], 14), 'laton', loc=(px, py, -1.95))
    # cabina: tarima de madera, dos butacas, palancas, relojes y lámpara
    zc = -.78
    g.pon(caja(2.0, 3.2, .06, .01), 'madera', loc=(0, .15, zc - .03))
    for s in (-1, 1):
        x = s * .34
        g.pon(caja(.5, .5, .16, .06), 'capitone', loc=(x, -.25, zc + .42))
        g.pon(caja(.5, .14, .7, .06), 'capitone', m=M((x, -.52, zc + .78), (-8, 0, 0)))
        for sx in (-1, 1):
            g.pon(caja(.07, .46, .08, .03), 'madera', loc=(x + sx * .27, -.25, zc + .62))
            g.pon(cil(.025, .34, 6), 'laton', loc=(x + sx * .2, -.05, zc))
            g.pon(cil(.025, .34, 6), 'laton', loc=(x + sx * .2, -.45, zc))
    g.pon(caja(1.3, .3, .5, .04), 'madera', loc=(0, .95, zc + .25))
    g.pon(caja(1.34, .34, .04, .01), 'laton', loc=(0, .95, zc + .52))
    for i, x in enumerate((-.42, 0, .42)):
        g.pon(cil(.13, .05, 20, bisel=.012), 'laton', m=M((x, .86, zc + .72), (65, 0, 0)))
        g.pon(cil(.105, .01, 20), 'blanco_liso', m=M((x, .86, zc + .72), (65, 0, 0)) @ Matrix.Translation((0, 0, .05)))
        ag = Grupo('capsula_aguja%d' % i, col, tuple((M((x, .86, zc + .72), (65, 0, 0)) @ Vector((0, 0, .065)))), 0, g)
        ag.pon(caja(.012, .09, .006, 0), 'rojo', m=M((0, 0, 0), (65, 0, 0)) @ Matrix.Translation((0, .035, 0)))
    for s in (-1, 1):
        pa = Grupo('capsula_palanca%d' % (0 if s < 0 else 1), col, (s * .82, .55, zc), 0, g)
        pa.pon(cil(.02, .62, 8), 'laton')
        pa.pon(esfera(.05, 10, 6), 'rojo' if s > 0 else 'oscuro', loc=(0, 0, .65))
        g.pon(caja(.16, .26, .08, .02), 'laton', loc=(s * .82, .55, zc + .04))
    g.pon(cil(.01, .3, 5), 'laton', loc=(0, .2, 1.0))
    g.pon(torno([(0, .86), (.16, .9), (.2, 1.0)], 14), 'laton', loc=(0, .2, 0))
    g.pon(esfera(.08, 10, 8), 'luz_calida', loc=(0, .2, .84))
    g.vacio('capsula_ojo', (.34, -.22, zc + 1.2))
    g.vacio('capsula_mevi', (-.34, -.25, zc + .5))
    return g


def canon(col):
    """el cañón: tubo zunchado de 34 m apoyado en dos caballetes, con la recámara abierta a ras de suelo y la vía de carga"""
    g = Grupo('canon', col, (0, 0, 0))
    el = R(10)
    Mb = Matrix.Translation((0, 0, 2.4)) @ Matrix.Rotation(el, 4, 'X') @ TUMBA      # el tubo va hacia +y y sube
    perfil = [(2.25, 0), (2.45, .3), (2.45, 3.2), (2.15, 3.6), (2.05, 12), (1.9, 12.4), (1.8, 24), (1.7, 32), (1.95, 32.6), (1.95, 34), (1.45, 34)]
    g.pon(torno(perfil, 48), 'oscuro', m=Mb)
    g.pon(torno([(1.45, 34), (1.5, 1.0), (1.9, 0), (2.25, 0)], 48), 'oscuro', m=Mb)        # ánima (se ve por la recámara abierta)
    for yy in (3.6, 8, 12.3, 18, 24, 29):
        rr = 2.2 - yy * .012
        g.pon(torno([(rr, yy - .25), (rr + .14, yy - .18), (rr + .14, yy + .18), (rr, yy + .25)], 48), 'acero', m=Mb)
        for k in range(32):
            a = math.tau * k / 32
            g.pon(esfera(.05, 6, 4), 'acero', m=Mb @ M((math.cos(a) * (rr + .15), math.sin(a) * (rr + .15), yy)))
    # puerta de la recámara abatida a un lado
    g.pon(cil(2.2, .3, 40, bisel=.05), 'acero', m=Matrix.Translation((-4.6, -.2, 2.4)) @ Matrix.Rotation(R(-75), 4, 'Z') @ Matrix.Rotation(el, 4, 'X') @ TUMBA)
    g.pon(tubo([(-2.3, 0, 2.4), (-2.6, -.1, 2.4)], .2, 8), 'acero')
    # caballetes
    for yy, hh in ((9., 2.4 + math.tan(el) * 9), (25., 2.4 + math.tan(el) * 25)):
        for s in (-1, 1):
            for dy in (-2.2, 2.2):
                g.pon(tubo([(s * 4.2, yy + dy, -.2), (s * 1.9, yy, hh - .4)], [.3, .2], 10), 'acero')
            g.pon(caja(1.6, 6.0, .5, .08), 'gris', loc=(s * 4.2, yy, .1))
        g.pon(caja(5.0, .9, .8, .1), 'acero', loc=(0, yy, hh - 2.1 - yy * .012))
    # explanada de sillería, vía de carga y traviesas
    g.pon(caja(26, 60, .5, .1), 'gris', loc=(0, 4, -.25))
    for s in (-1, 1):
        g.pon(caja(.12, 30, .16, .02), 'acero', loc=(s * .75, -15, .08))
    for i in range(30):
        g.pon(caja(2.2, .28, .1, .02), 'madera', loc=(0, -29.5 + i, .04))
    # andamio con escalera, barriles, cajas y farolas
    for s in (-1, 1):
        x0 = s * 7.5
        for dx in (-1, 1):
            for dy in (-1, 1):
                g.pon(cil(.09, 9, 8), 'madera', loc=(x0 + dx * 1.2, -6 + dy * 1.2, 0))
        for zz in (3, 6, 9):
            g.pon(caja(2.8, 2.8, .12, .02), 'madera', loc=(x0, -6, zz))
            for dx in (-1, 1):
                g.pon(barra((x0 + dx * 1.2, -7.2, zz - 3), (x0 + dx * 1.2, -4.8, zz), .05, 6), 'madera')
        for i in range(5):
            a = i * 1.3 + s
            g.pon(cil(.42, 1.1, 14, bisel=.05), 'madera', loc=(x0 + math.cos(a) * 2.6 + s * 1.5, -14 + math.sin(a) * 2 - i * .4, 0))
        for i in range(4):
            px, py = s * 5.2, -26 + i * 8.
            g.pon(cil(.07, 4.2, 8), 'oscuro', loc=(px, py, 0))
            g.pon(caja(.34, .34, .46, .03), 'luz_calida', loc=(px, py, 4.4))
            g.pon(prisma(poligono(4, .34, R(45)), .16, 0, 4.63), 'oscuro', loc=(px, py, 0))
    # --- la feria del lanzamiento: público, banderines, carpas, globo y la ciudad al fondo ---
    rnd = random.Random(1865)

    def persona(x, y, alto, tipo, giro):
        m = M((x, y, 0), (0, 0, giro), alto / 1.7)
        tono = rnd.choice(('oscuro', 'gris', 'gris_claro', 'madera'))
        if tipo == 0:                                             # caballero: pantalón, levita y chistera
            for sx in (-1, 1):
                g.pon(cil(.075, .85, 8, r2=.09), 'oscuro', m=m @ M((sx * .1, 0, 0)))
            g.pon(torno([(.2, .78), (.24, .95), (.21, 1.38), (.1, 1.46)], 12), tono, m=m)
            g.pon(cil(.11, .24, 12), 'oscuro', m=m @ M((0, 0, 1.68)))
            g.pon(cil(.17, .02, 12), 'oscuro', m=m @ M((0, 0, 1.67)))
        else:                                                     # dama: falda de campana, talle y sombrero de ala
            g.pon(torno([(.42, 0), (.4, .1), (.16, .95), (.19, 1.2), (.17, 1.4), (.09, 1.46)], 14), tono, m=m)
            g.pon(torno([(.26, 1.7), (.1, 1.72), (.09, 1.8), (0, 1.82)], 12), 'gris_claro' if tono != 'gris_claro' else 'oscuro', m=m)
        g.pon(esfera(.105, 10, 7), 'blanco_liso', m=m @ M((0, 0, 1.57)))
        sube = rnd.random() < .6
        for sx in (-1, 1):
            if sube and sx > 0:                                   # brazo en alto: saluda con pañuelo o sombrero
                g.pon(tubo([(sx * .2, 0, 1.36), (sx * .34, 0, 1.62), (sx * .3, 0, 1.92)], .04, 6), tono, m=m)
                g.pon(caja(.16, .02, .14, .005), 'blanco_liso', m=m @ M((sx * .3, 0, 2.0), (0, 20, 0)))
            else:
                g.pon(tubo([(sx * .2, 0, 1.36), (sx * .27, 0, 1.1), (sx * .24, .04, .86)], .04, 6), tono, m=m)
        if tipo == 2:                                             # con globo
            g.pon(barra((.24, .04, .86), (.3, 0, 2.6), .006, 4), 'oscuro', m=m)
            g.pon(esfera(.24, 12, 8, ez=1.2), rnd.choice(('rojo', 'amarillo', 'cian', 'blanco_liso')), m=m @ M((.3, 0, 2.86)))

    for s in (-1, 1):
        for i in range(26):                                       # dos filas a cada lado de la vía, mirando pasar la cápsula
            yy = -34 + i * 1.3 + rnd.uniform(-.3, .3)
            for fila in (0, 1):
                if rnd.random() < .18 or (fila == 0 and i % 4 == 0):      # esos huecos de la primera fila son del público animado que pone el juego
                    continue
                xx = s * (3.0 + fila * .95 + rnd.uniform(-.2, .2))
                nino = rnd.random() < .2
                persona(xx, yy + fila * .5, rnd.uniform(1.0, 1.2) if nino else rnd.uniform(1.55, 1.85), 2 if nino else rnd.randrange(2), -90 * s + rnd.uniform(-25, 25))
        # valla de cuerda entre el público y la vía
        for i in range(14):
            g.pon(cil(.04, 1.0, 8), 'madera', loc=(s * 2.25, -34 + i * 2.6, 0))
            g.pon(esfera(.06, 8, 5), 'laton', loc=(s * 2.25, -34 + i * 2.6, 1.02))
            if i < 13:
                g.pon(tubo([(s * 2.25, -34 + i * 2.6, .95), (s * 2.25, -32.7 + i * 2.6, .78), (s * 2.25, -31.4 + i * 2.6, .95)], .018, 5), 'laton')
        # guirnaldas de banderines de farola a farola y cruzando la vía
        for i in range(3):
            p0, p1 = Vector((s * 5.2, -26 + i * 8., 4.3)), Vector((s * 5.2, -18 + i * 8., 4.3))
            for j in range(12):
                q = p0.lerp(p1, (j + .5) / 12) - Vector((0, 0, 1.1 * math.sin(math.pi * (j + .5) / 12)))
                g.pon(prisma([(-.24, 0), (.24, 0), (0, -.52)], .012), ('rojo', 'blanco_liso', 'amarillo', 'cian')[j % 4], m=M(tuple(q), (90, 0, 90)))
            g.pon(tubo([tuple(p0.lerp(p1, j / 12) - Vector((0, 0, 1.1 * math.sin(math.pi * j / 12)))) for j in range(13)], .012, 4), 'oscuro')
    for i in range(4):
        p0, p1 = Vector((-5.2, -26 + i * 8., 4.3)), Vector((5.2, -26 + i * 8., 4.3))
        for j in range(14):
            q = p0.lerp(p1, (j + .5) / 14) + Vector((0, 0, 1.5 - 1.0 * math.sin(math.pi * (j + .5) / 14)))
            g.pon(prisma([(-.24, 0), (.24, 0), (0, -.52)], .012), ('amarillo', 'rojo', 'blanco_liso', 'cian')[j % 4], m=M(tuple(q), (90, 0, 0)))
        g.pon(tubo([tuple(p0.lerp(p1, j / 14) + Vector((0, 0, 1.5 - 1.0 * math.sin(math.pi * j / 14)))) for j in range(15)], .012, 4), 'oscuro')
        for sx in (-1, 1):
            g.pon(cil(.03, 1.6, 6), 'oscuro', loc=(sx * 5.2, -26 + i * 8., 4.3))
    # carpas de rayas con gallardete
    for cx, cy, rr in ((-10.5, -20, 3.2), (10.8, -12, 3.6), (-11, -2, 2.8), (10.5, -30, 2.6)):
        for k in range(12):
            a0, a1 = math.tau * k / 12, math.tau * (k + 1) / 12
            mt = 'rojo' if k % 2 else 'blanco_liso'
            g.pon(torno([(rr, 0), (rr, 2.2)], 2, arco=(a0, a1)), mt, loc=(cx, cy, 0))
            g.pon(torno([(rr + .25, 2.1), (rr * .5, 3.6), (.05, 4.6)], 2, arco=(a0, a1)), mt, loc=(cx, cy, 0))
        g.pon(cil(.04, 1.5, 6), 'oscuro', loc=(cx, cy, 4.5))
        g.pon(prisma([(0, .2), (0, -.2), (.9, 0)], .012), 'amarillo', m=M((cx, cy, 5.75), (90, 0, 0)))
    # globo cautivo con su barquilla
    gx, gy, gz = -15., 6., 15.
    for k in range(16):
        g.pon(torno([(.4, -3.6), (2.2, -2.2), (3.4, 0), (3.0, 2.0), (1.6, 3.3), (.05, 3.7)], 2, arco=(math.tau * k / 16, math.tau * (k + 1) / 16)), 'rojo' if k % 2 else 'blanco_liso', loc=(gx, gy, gz))
    g.pon(caja(1.3, 1.3, 1.0, .08), 'madera', loc=(gx, gy, gz - 6.2))
    for k in range(4):
        a = math.tau * k / 4 + .78
        g.pon(barra((gx + math.cos(a) * .6, gy + math.sin(a) * .6, gz - 5.7), (gx + math.cos(a) * 1.8, gy + math.sin(a) * 1.8, gz - 2.6), .02, 4), 'oscuro')
    g.pon(barra((gx, gy, gz - 6.7), (gx + 2.5, gy - 2, 0), .02, 4), 'oscuro')
    # la ciudad al fondo: tejados, chimeneas y una torre con reloj
    for k in range(64):
        a = math.tau * k / 64
        d = rnd.uniform(46, 58)
        w, h = rnd.uniform(4, 8), rnd.uniform(5, 15)
        m = M((math.cos(a) * d, 4 + math.sin(a) * d, 0), (0, 0, math.degrees(a) + 90))
        g.pon(caja(w, rnd.uniform(4, 7), h, .05), rnd.choice(('gris', 'oscuro', 'gris_claro')), m=m @ M((0, 0, h / 2 - .3)))
        if k % 2:
            g.pon(prisma([(-w / 2, 0), (w / 2, 0), (0, rnd.uniform(1.5, 3))], 4.5, 0, -2.2), 'oscuro', m=m @ M((0, 0, h - .3), (90, 0, 0)))
        if k % 3 == 0:
            g.pon(caja(.7, .7, 3.2, .04), 'gris', m=m @ M((w * .3, 0, h + 1.2)))
    tx, ty = 13.5, 44.
    g.pon(caja(4, 4, 26, .1), 'gris_claro', loc=(tx, ty, 13))
    g.pon(cil(1.9, 5.5, 4, r2=.05), 'oscuro', m=M((tx, ty, 26), (0, 0, 45)))
    g.pon(cil(1.5, .2, 24), 'blanco_liso', m=M((tx, ty - 2.05, 21), (90, 0, 0)))
    g.pon(barra((tx, ty - 2.3, 21), (tx, ty - 2.3, 22.2), .07, 4), 'oscuro')
    g.pon(barra((tx, ty - 2.3, 21), (tx + .8, ty - 2.3, 21.3), .07, 4), 'oscuro')
    return g


def gags(col):
    """los que cruzan por delante de las ventanas. Todos de diseño propio."""
    g = Grupo('gags', col, (0, 0, 0))
    rnd = random.Random(5)

    def sub(n):
        return Grupo('gag_' + n, col, (0, 0, 0), 0, g)

    # marciano simpático en su platillo, saludando
    s = sub('marciano')
    s.pon(torno([(0, -.22), (.7, -.2), (1.25, -.02), (1.3, .04), (1.2, .1), (.62, .26), (0, .3)], 36), 'plata')
    s.pon(esfera(.62, 28, 10, 0, 90), 'cristal', loc=(0, 0, .24))
    for k in range(10):
        a = math.tau * k / 10
        s.pon(esfera(.07, 8, 5), ('luz_lima', 'luz_cian', 'luz_ambar')[k % 3], loc=(math.cos(a) * 1.05, math.sin(a) * 1.05, .0))
    s.pon(esfera(.22, 16, 10, ez=1.15), 'verde', loc=(0, 0, .42))
    s.pon(esfera(.2, 16, 10), 'verde', loc=(0, 0, .72))
    for sx in (-1, 1):
        s.pon(esfera(.075, 12, 8), 'blanco_liso', loc=(sx * .085, -.16, .76))
        s.pon(esfera(.035, 8, 6), 'oscuro', loc=(sx * .09, -.225, .765))
        s.pon(tubo([(sx * .08, 0, .9), (sx * .14, 0, 1.08)], .012, 5), 'verde')
        s.pon(esfera(.035, 8, 6), 'luz_lima', loc=(sx * .14, 0, 1.1))
    s.pon(torno([(.07, -.03), (.09, 0), (.07, .03)], 10, arco=(R(200), R(340))), 'oscuro', m=M((0, -.185, .66), (90, 0, 0)))
    br = Grupo('gag_marciano_brazo', col, (.2, 0, .5), 0, s)
    br.pon(tubo([(0, 0, 0), (.2, -.02, .12), (.3, -.04, .32)], .035, 6), 'verde')
    br.pon(esfera(.06, 8, 6), 'verde', loc=(.31, -.04, .36))

    # satélite genérico: cuerpo de lámina, dos alas solares y antena
    s = sub('satelite')
    s.pon(caja(.9, .9, 1.2, .05), 'oro')
    for sx in (-1, 1):
        s.pon(barra((sx * .45, 0, 0), (sx * .9, 0, 0), .03), 'aluminio')
        s.pon(caja(2.4, .04, .9, .01), 'aluminio', loc=(sx * 2.1, 0, 0))
        s.pon(placa(2.3, .84), 'celdas', m=M((sx * 2.1, -.025, 0), (90, 0, 0)))
        s.pon(placa(2.3, .84), 'celdas', m=M((sx * 2.1, .025, 0), (-90, 0, 0)))
    p = [(.5 * i / 6, .16 * (i / 6) ** 2) for i in range(7)]
    s.pon(torno(p + [(.5, .17)] + [(q[0], q[1] + .01) for q in reversed(p[:-1])], 24), 'blanco_liso', loc=(0, 0, .75))
    s.pon(cil(.015, .5, 5), 'aluminio', loc=(0, 0, .75))
    s.pon(esfera(.04, 8, 5), 'luz_roja', loc=(.3, -.3, -.62))

    # autobús espacial de excursión
    s = sub('bus')
    s.pon(caja(2.2, 6.0, 2.0, .3, 3), 'amarillo', loc=(0, 0, 0))
    s.pon(caja(2.24, 4.6, .7, .05), 'cristal_oscuro', loc=(0, .3, .35))
    for i in range(6):
        s.pon(caja(2.26, .1, .74, .02), 'amarillo', loc=(0, -1.8 + i * .85, .35))
    s.pon(caja(2.0, .06, .8, .05), 'cristal_oscuro', loc=(0, 3.0, .3))
    s.pon(caja(2.26, 6.02, .14, .02), 'oscuro', loc=(0, 0, -.35))
    for sx in (-1, 1):
        for yy in (-1.9, 1.9):
            s.pon(cil(.45, .3, 18, bisel=.06), 'goma', m=M((sx * 1.0, yy, -1.0), (0, 90, 0)) @ Matrix.Translation((0, 0, -.15)))
        s.pon(torno([(.2, 0), (.42, .7), (.38, .7), (.16, 0)], 16), 'oscuro', m=M((sx * .6, -3.0, -.2), (90, 0, 0)))
        s.pon(torno([(0, 0), (.3, .1), (.22, .9), (0, 1.6)], 12), 'luz_calida', m=M((sx * .6, -3.7, -.2), (90, 0, 0)))
        s.pon(cil(.12, .05, 10), 'luz_blanca', m=M((sx * .75, 3.01, -.5), (-90, 0, 0)))
    for i in range(4):
        s.pon(caja(.6, .8, .4, .08), ('rojo', 'cian', 'naranja', 'lima')[i], loc=(-.5 + (i % 2) * 1.0, -1 + (i // 2) * 1.2, 1.2))
    s.pon(tubo([(-1, -1.6, 1.05), (-1, -1.6, 1.5), (1, -1.6, 1.5), (1, -1.6, 1.05)], .03, 6), 'acero')

    # un velero antiguo que navega por el espacio (modelo real CC0); si falta, la locomotora con alas
    s = sub('locomotora')
    if not me_cc0.pon(s, 'dutch_ship_medium', loc=(0, 0, -2.2), rot_z=math.pi / 2, alto=7.5, tris=30000, px=512, doble=True):
        s.pon(cil(.8, 3.4, 24, bisel=.06), 'oscuro', m=M((0, -1.2, 0), (-90, 0, 0)))
        s.pon(caja(1.9, 1.6, 2.0, .1), 'rojo', loc=(0, -1.9, .35))
        s.pon(caja(1.94, .9, .6, .04), 'cristal_oscuro', loc=(0, -1.9, .8))
        s.pon(caja(2.2, 1.9, .12, .04), 'oscuro', loc=(0, -1.9, 1.4))
        s.pon(torno([(.2, 0), (.22, .7), (.36, 1.0), (.3, 1.0), (.16, .7), (.14, 0)][::-1], 16), 'oscuro', loc=(0, 1.5, .7))
        s.pon(esfera(.3, 14, 8, 0, 90), 'laton', loc=(0, .4, .75))
        s.pon(prisma([(-.95, 0), (.95, 0), (0, 1.3)], .5, .03, -1.0), 'rojo', m=M((0, 2.2, -.6), (0, 0, 0)))
        for sx in (-1, 1):
            for i, yy in enumerate((-1.9, -.5, .7, 1.7)):
                rr = .55 if i < 2 else .38
                s.pon(cil(rr, .16, 20, bisel=.03), 'rojo', m=M((sx * .92, yy, -.95 + rr - .55), (0, 90, 0)) @ Matrix.Translation((0, 0, -.08)))
            s.pon(barra((sx * 1.02, -1.9, -.95), (sx * 1.02, .7, -.95), .05), 'acero')
            al = [(0, 0), (2.6, .5), (3.0, 1.4), (1.6, 1.2), (.2, .9)]
            s.pon(prisma(al if sx > 0 else [(-x, y) for x, y in al][::-1], .06, .01, 0), 'blanco_liso', loc=(sx * .8, -.6, .3))
        for i in range(3):
            s.pon(esfera(.3 + i * .14, 12, 8), 'blanco_liso', loc=(0, 1.5 - i * .5, 2.0 + i * .5))

    # pato de goma gigante con casco
    s = sub('pato')
    if not me_cc0.pon(s, 'rubber_duck_toy', loc=(0, .1, -.8), rot_z=math.pi, alto=2.05, px=1024):
        s.pon(esfera(1.0, 24, 14, ez=.8), 'amarillo')
        s.pon(esfera(.62, 20, 12), 'amarillo', loc=(0, .65, .95))
        s.pon(torno([(0, 0), (.3, .05), (.34, .14), (0, .22)], 14), 'naranja', m=M((0, 1.15, .82), (-80, 0, 0)), esc=None)
        s.pon(malla([(0, -1.0, .1), (-.35, -1.25, .55), (.35, -1.25, .55)], [(0, 1, 2), (0, 2, 1)]), 'amarillo')
        for sx in (-1, 1):
            s.pon(esfera(.09, 10, 6), 'oscuro', loc=(sx * .3, 1.12, 1.15))
            s.pon(esfera(.5, 14, 8, ez=.5), 'amarillo', m=M((sx * .85, -.1, .05), (0, sx * 20, 0)))
    s.pon(esfera(.8, 24, 14), 'cristal', loc=(0, .66, .9))
    s.pon(torno([(.52, -.05), (.6, -.05), (.6, .05), (.52, .05)], 20), 'gris_claro', loc=(0, .66, .3))

    # tostadora con alas y dos tostadas saltando
    s = sub('tostadora')
    if me_cc0.hay('croissant'):
        me_cc0.pon(s, 'croissant', m=M((-.1, 0, 0), (25, -20, 30)), esc=7.5, px=512)
        me_cc0.pon(s, 'croissant', m=M((1.1, .3, .7), (-40, 30, 200)), esc=5., px=512)
        me_cc0.pon(s, 'carrot_cake', m=M((-1.2, -.2, .6), (20, 15, 0)), esc=4.2, tris=3000, px=512)
    else:
        s.pon(caja(1.0, .6, .7, .12, 3), 'plata')
        s.pon(caja(.8, .12, .04, .01), 'oscuro', loc=(0, -.13, .345))
        s.pon(caja(.8, .12, .04, .01), 'oscuro', loc=(0, .13, .345))
        for sy in (-1, 1):
            s.pon(caja(.62, .07, .6, .08, 2), 'madera', loc=(0, sy * .13, .55 + (sy + 1) * .12))
        s.pon(caja(.06, .1, .3, .01), 'oscuro', loc=(.52, 0, 0))
        s.pon(caja(.1, .12, .06, .02), 'rojo', loc=(.56, 0, .12))
        for sx in (-1, 1):
            al = [(0, 0), (.9, .15), (1.1, .5), (.5, .45), (.05, .3)]
            s.pon(prisma(al if sx > 0 else [(-x, y) for x, y in al][::-1], .03, .005, 0), 'blanco_liso', m=M((sx * .5, 0, .0), (90, 0, 0)))

    # sofá con lámpara de pie
    s = sub('sofa')
    if not me_cc0.pon(s, 'Sofa_01', loc=(0, 0, -.3), rot_z=0, alto=1.15, px=1024):
        s.pon(caja(2.2, .9, .4, .12, 2), 'capitone', loc=(0, 0, 0))
        s.pon(caja(2.2, .3, .9, .12, 2), 'capitone', loc=(0, .4, .45))
        for sx in (-1, 1):
            s.pon(caja(.3, .9, .7, .12, 2), 'capitone', loc=(sx * 1.05, 0, .2))
        s.pon(caja(.6, .6, .16, .07, 2), 'lima', m=M((-.5, -.05, .3), (0, 0, 15)))
    s.pon(cil(.02, 1.6, 6), 'laton', loc=(1.5, .3, -.2))
    s.pon(torno([(.14, 0), (.3, -.35), (.28, -.35), (.12, 0)][::-1], 14), 'luz_calida', loc=(1.5, .3, 1.6))

    # trastos: rosquilla, bota y cono
    s = sub('rosquilla')
    if not me_cc0.pon(s, 'garden_gnome', m=M((0, 0, -.9), (15, 0, 180)), esc=3., tris=6000, px=512):
        c = [(.62 + math.cos(R(a)) * .3, math.sin(R(a)) * .3) for a in range(-90, 271, 30)]
        s.pon(torno(c, 28), 'madera')
        s.pon(torno([(.62 + math.cos(R(a)) * .32, math.sin(R(a)) * .32) for a in range(-10, 191, 20)], 28), 'rosa')
        for i in range(40):
            a, b = rnd.uniform(0, 6.28), R(rnd.uniform(20, 160))
            rr = .62 + math.cos(b) * .33
            s.pon(caja(.1, .03, .03, .008), ('lima', 'cian', 'amarillo', 'blanco_liso')[i % 4], m=M((math.cos(a) * rr, math.sin(a) * rr, math.sin(b) * .33), (rnd.uniform(0, 90), 0, rnd.uniform(0, 180))))
    s = sub('bota')
    if not me_cc0.pon(s, 'rubber_boots', m=M((0, 0, -.3), (0, 0, 180)), esc=3.2, parte=[0, 1], tris=6000, px=512):
        s.pon(tubo([(0, 0, .15), (0, 0, .9)], [.2, .24], 14), 'blanco_liso')
        s.pon(caja(.4, .75, .3, .12, 2), 'blanco_liso', loc=(0, -.17, .08))
        s.pon(caja(.44, .8, .1, .03), 'gris', loc=(0, -.17, -.1))
        s.pon(torno([(.25, .86), (.27, .86), (.27, .94), (.25, .94)], 14), 'lima')
    s = sub('cono')
    if not me_cc0.pon(s, 'WetFloorSign_01', m=M((0, 0, 0), (0, 0, 180)), esc=2.2, px=512, doble=True):
        s.pon(torno([(.38, 0), (.08, 1.0), (0, 1.0)], 20), 'naranja')
        s.pon(torno([(.3, .28), (.21, .56)], 20), 'blanco_liso', loc=(0, 0, 0), esc=(1.02, 1.02, 1))
        s.pon(caja(.95, .95, .06, .02), 'naranja', loc=(0, 0, 0))
    return g


def curva(col, nombre, pts, cerrada=False):
    cu = marca(bpy.data.curves.new(nombre, 'CURVE'))
    cu.dimensions = '3D'
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts):
        p.co = (*q, 1)
    sp.use_cyclic_u = cerrada
    o = bpy.data.objects.new(nombre, cu)
    col.objects.link(o)
    return o


def viaje(col, suelo, lugares):
    c4 = col['viaje']
    # el acto 1 se rueda aparte, lejos de la escena lunar (500 m bajo el origen): el juego lo coloca donde lo necesita
    cap = capsula(c4, (0, 0, 0))
    ca = canon(c4)
    ca.obj.location = (0, 0, -500)
    ga = gags(c4)
    ga.obj.location = (40, 0, -500)
    tr = {'capsula': cap.cierra(), 'canon': ca.cierra(), 'gags': ga.cierra()}
    cap.obj.location = (0, -40, -500 + 1.95)
    # rutas (en coordenadas del juego: x este, z sur) → curvas en Blender
    S = lambda x, z, dz=0.: (x, -z, suelo(x, z) + dz)          # noqa: E731
    rutas = {
        'acto2_descenso': [(60., 420.), (40., 300.), (22., 190.), (10., 100.), (4.5, 40.), (3.5, 12.), (3.5, 2.)],
        'acto3_paseo': [(0., 0.), (-4., -6.), (-8.5, -11.5), (-5., -11.), (0., -16.), (2.5, -30.), (2., -60.), (0., -100.), (0., -122.5)],
        'acto3_interior': ['esclusa', 'nudo_s', 'inv_e', 'inv_n', 'plaza', 'energia', 'nudo_n', 'mirador'],
    }
    alt = [520., 300., 150., 70., 26., 8., 1.95]
    curva(c4, 'ruta_acto2_descenso', [S(x, z, alt[i]) for i, (x, z) in enumerate(rutas['acto2_descenso'])])
    curva(c4, 'ruta_acto3_paseo', [S(x, z, 1.62) for x, z in rutas['acto3_paseo']])
    curva(c4, 'ruta_acto1_vuelo', [(0, -40 + i * 60, -500 + 2 + (i * 60) * math.tan(R(10))) for i in range(12)])
    rutas['acto2_alturas'] = alt
    tr['rutas'] = rutas
    return tr
