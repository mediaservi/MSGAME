"""MOON EXPLORER · 02_Aterrizaje_Y_Base · el módulo de alunizaje clásico (recreación neutra: sin banderas, rótulos ni marcas),
   la bandera blanca y los instrumentos que quedaron junto a él. Origen de cada conjunto: en el suelo, en su centro. Frente = −y."""
import math
import random
from mathutils import Vector, Matrix
from me_util import Grupo, caja, cil, torno, tubo, barra, casco, prisma, poligono, placa, esfera, malla, M, hacia

R = math.radians


def _plato(r, fondo, grosor=.012, seg=28):
    """antena parabólica mirando a +z, con el vértice en el origen"""
    p = [(r * i / 6, fondo * (i / 6) ** 2) for i in range(7)]
    return torno(p + [(r, fondo + grosor)] + [(q[0], q[1] + grosor) for q in reversed(p[:-1])], seg)


def modulo(col, loc, rot_z=0.):
    g = Grupo('modulo', col, loc, rot_z)
    rnd = random.Random(7)

    # ------------------------------------------------ etapa de descenso
    Z0, Z1 = 1.50, 3.12
    oct8 = poligono(8, 2.28, R(22.5))
    g.pon(prisma(oct8, Z1 - Z0, bisel=.03, z0=Z0), 'oro')
    g.pon(prisma(poligono(8, 2.20, R(22.5)), .05, z0=Z1), 'kapton')
    g.pon(prisma(poligono(8, 2.05, R(22.5)), .06, z0=Z0 - .06), 'negro_foil')
    # remiendos de lámina: paneles apenas separados del cuerpo, alternando oro, negro y plata (el aspecto de manta cosida a mano)
    ap = 2.28 * math.cos(R(22.5))
    lado = 2 * 2.28 * math.sin(R(22.5))
    for k in range(8):
        a = R(45 * k)
        nx, ny = math.cos(a), math.sin(a)
        tipo = ('negro_foil', 'oro', 'plata', 'oro', 'negro_foil', 'kapton', 'oro', 'kapton')[k]
        n = 2 if k % 2 else 3
        for i in range(n):
            w = lado / n * rnd.uniform(.82, .96)
            h = (Z1 - Z0) * rnd.uniform(.38, .9)
            u = (-lado / 2 + lado / n * (i + .5))
            zc = Z0 + .08 + h / 2 + rnd.uniform(0, Z1 - Z0 - h - .16)
            m = Matrix.Translation((nx * (ap + .012) - ny * u, ny * (ap + .012) + nx * u, zc)) @ Matrix.Rotation(a, 4, 'Z')
            g.pon(caja(.03, w, h, bisel=.012), tipo if i != 1 else ('oro' if tipo != 'oro' else 'kapton'), m=m)
    # motor de descenso: tobera bajo el centro
    g.pon(torno([(.30, Z0), (.34, 1.42), (.50, 1.05), (.66, .78), (.74, .58), (.76, .56), (.72, .58), (.63, .79), (.47, 1.06), (.31, 1.42), (.2, Z0)][::-1], 40), 'oscuro')
    g.pon(torno([(.36, 1.44), (.56, 1.44), (.9, Z0 - .05)], 24), 'kapton')

    # ------------------------------------------------ patas (4, en cruz: −y es la de la escalera)
    for k in range(4):
        a = R(-90 + 90 * k)
        d = Vector((math.cos(a), math.sin(a), 0))
        t = Vector((-d.y, d.x, 0))
        apice = d * 2.95 + Vector((0, 0, 2.98))
        pie = d * 4.42 + Vector((0, 0, .30))
        # voladizo: celosía del cuerpo al ápice
        for s in (-1, 1):
            g.pon(barra(d * 2.1 + t * s * .82 + Vector((0, 0, Z1 - .08)), apice, .035), 'oro')
            g.pon(barra(d * 2.1 + t * s * .82 + Vector((0, 0, Z0 + .1)), apice, .03), 'aluminio')
        g.pon(barra(d * 2.1 + t * .82 + Vector((0, 0, Z1 - .08)), d * 2.1 - t * .82 + Vector((0, 0, Z1 - .08)), .03), 'aluminio')
        # puntal principal: funda de lámina arriba, émbolo de aluminio abajo
        medio = apice.lerp(pie, .56)
        g.pon(tubo([apice, medio], [.105, .095], 14), 'oro')
        g.pon(tubo([medio, pie + Vector((0, 0, .12))], .062, 12), 'aluminio')
        g.pon(esfera(.13, 14, 8), 'aluminio', loc=apice)
        # puntales secundarios en V desde las esquinas bajas del cuerpo
        nudo = apice.lerp(pie, .50)
        for s in (-1, 1):
            g.pon(tubo([d * 1.95 + t * s * 1.25 + Vector((0, 0, Z0 + .06)), nudo], [.055, .045], 10), 'kapton' if s > 0 else 'oro')
        g.pon(tubo([d * 2.1 + Vector((0, 0, Z0 + .04)), nudo.lerp(pie, .1)], .03, 8), 'aluminio')
        # zapata: plato hondo envuelto en lámina
        g.pon(torno([(0, .0), (.30, .0), (.44, .06), (.47, .16), (.44, .17), (.30, .09), (0, .09)], 28), 'oro', loc=(pie.x, pie.y, .0))
        g.pon(esfera(.085, 12, 8), 'aluminio', loc=(pie.x, pie.y, .30 + .1))
        if k:    # sonda de contacto (la pata de la escalera no la lleva)
            g.pon(tubo([pie + d * .3 + Vector((0, 0, -.2)), pie + d * .42 + Vector((0, 0, -.27)), pie + d * 1.25 + Vector((0, 0, -.25))], .012, 6), 'aluminio')

    # escalera en la pata delantera y plataforma de salida
    d = Vector((0, -1, 0))
    apice, pie = d * 2.95 + Vector((0, 0, 2.98)), d * 4.42 + Vector((0, 0, .30))
    a0, a1 = apice.lerp(pie, .06), apice.lerp(pie, .60)
    for s in (-1, 1):
        g.pon(barra(a0 + Vector((s * .26, -.07, .1)), a1 + Vector((s * .26, -.07, .1)), .02), 'aluminio')
    for i in range(9):
        p = a0.lerp(a1, i / 8) + Vector((0, -.07, .1))
        g.pon(barra(p + Vector((-.26, 0, 0)), p + Vector((.26, 0, 0)), .017), 'aluminio')
    g.pon(caja(1.0, .95, .05, bisel=.01), 'aluminio', loc=(0, -2.72, Z1 + .1))
    for s in (-1, 1):
        g.pon(tubo([(s * .5, -2.3, Z1 + .12), (s * .5, -2.3, Z1 + .95), (s * .5, -3.1, Z1 + .95), (s * .5, -3.18, Z1 + .12)], .02, 8), 'amarillo')
        g.pon(barra((s * .5, -2.25, Z1 + .08), (s * .8, -2.0, Z1 - .2), .025), 'aluminio')

    # ------------------------------------------------ etapa de ascenso
    B = Z1 + .08
    # cabina: cilindro tumbado a lo largo de y, con el frente facetado
    cab = torno([(0, -.02), (1.0, -.02), (1.17, .12), (1.17, 1.45), (0, 1.45)], 20)
    g.pon(cab, 'aluminio', m=Matrix.Translation((0, -.42, B + 1.42)) @ Matrix.Rotation(R(90), 4, 'X'))
    frente = [(-.95, -1.92, B + 2.2), (.95, -1.92, B + 2.2), (-1.12, -1.95, B + 1.45), (1.12, -1.95, B + 1.45), (-.8, -2.05, B + .55), (.8, -2.05, B + .55), (-.5, -1.7, B + .12), (.5, -1.7, B + .12),
              (-1.1, -1.5, B + 2.35), (1.1, -1.5, B + 2.35), (-1.17, -1.5, B + 1.4), (1.17, -1.5, B + 1.4), (-.9, -1.5, B + .35), (.9, -1.5, B + .35), (0, -1.5, B + 2.6)]
    g.pon(casco(frente), 'aluminio')
    # ventanas triangulares inclinadas hacia abajo
    for s in (-1, 1):
        v = [(s * .18, -1.985, B + 2.05), (s * .86, -1.975, B + 2.08), (s * .92, -1.99, B + 1.55), (s * .36, -2.02, B + 1.32)]
        if s < 0:
            v = v[::-1]
        g.pon(malla(v, [(0, 1, 2, 3)], liso=False), 'cristal_oscuro')
        mc = [(v[i], v[(i + 1) % 4]) for i in range(4)]
        for a, b in mc:
            g.pon(barra(Vector(a) + Vector((0, -.012, 0)), Vector(b) + Vector((0, -.012, 0)), .022, 6), 'gris')
    # escotilla cuadrada
    g.pon(caja(.84, .05, .84, bisel=.02), 'gris_claro', m=M((0, -2.045, B + .72), (5, 0, 0)))
    g.pon(caja(.66, .03, .66, bisel=.02), 'aluminio', m=M((0, -2.08, B + .72), (5, 0, 0)))
    g.pon(tubo([(-.2, -2.1, B + .98), (-.2, -2.18, B + .98), (.2, -2.18, B + .98), (.2, -2.1, B + .98)], .015, 6), 'amarillo')
    for s in (-1, 1):      # pasamanos junto a la escotilla
        g.pon(tubo([(s * .58, -2.02, B + .25), (s * .58, -2.2, B + .3), (s * .58, -2.2, B + 1.15), (s * .58, -2.0, B + 1.2)], .017, 6), 'amarillo')
    # cuerpo central y bodega trasera
    g.pon(caja(2.5, 1.5, 2.05, bisel=.09), 'aluminio', loc=(0, .32, B + 1.25))
    g.pon(caja(2.52, .9, .9, bisel=.05), 'negro_foil', loc=(0, .35, B + .5))
    g.pon(caja(2.1, .62, 1.55, bisel=.06), 'kapton', loc=(0, 1.32, B + 1.25))
    g.pon(caja(1.7, .08, 1.1, bisel=.02), 'negro_foil', loc=(0, 1.65, B + 1.3))
    for i in range(3):
        g.pon(caja(.45, .1, .5, bisel=.02), ('plata', 'oro', 'plata')[i], loc=(-.6 + .6 * i, 1.7, B + 1.3))
    # depósitos laterales: bultos facetados
    for s in (-1, 1):
        pts = []
        r0 = random.Random(3)
        for i in range(60):
            v = Vector((r0.gauss(0, 1), r0.gauss(0, 1), r0.gauss(0, 1))).normalized()
            pts.append((s * 1.62 + v.x * .78, .38 + v.y * .82, B + 1.0 + v.z * .86))
        g.pon(casco(pts), 'plata' if s > 0 else 'aluminio')
        g.pon(caja(.06, 1.0, .8, bisel=.02), 'negro_foil', loc=(s * 2.36, .38, B + 1.0))
    # techo: túnel de atraque, ventana superior
    g.pon(cil(.46, .34, 28, bisel=.03), 'aluminio', loc=(0, .3, B + 2.25))
    g.pon(torno([(.40, 0), (.50, 0), (.50, .07), (.40, .07)], 28), 'gris', loc=(0, .3, B + 2.59))
    g.pon(cil(.36, .03, 24), 'oscuro', loc=(0, .3, B + 2.6))
    g.pon(caja(.3, .5, .04, bisel=.01), 'cristal_oscuro', loc=(-.55, -.9, B + 2.48), rot=(12, 0, 0))
    # radar de encuentro (delante, arriba) y antena de banda S orientable (a la derecha)
    g.pon(cil(.07, .45, 10), 'aluminio', loc=(0, -1.25, B + 2.4))
    g.pon(caja(.3, .25, .25, bisel=.03), 'kapton', loc=(0, -1.25, B + 2.9))
    g.pon(_plato(.34, .1), 'gris_claro', m=M((0, -1.42, B + 2.95), (115, 0, 0)))
    g.pon(tubo([(0, -1.42, B + 2.95), (0, -1.6, B + 3.03)], .012, 6), 'aluminio')
    g.pon(tubo([(1.05, -.2, B + 2.2), (1.25, -.2, B + 2.75), (1.4, -.3, B + 2.95)], .03, 8), 'aluminio')
    g.pon(_plato(.36, .1), 'gris_claro', m=M((1.45, -.34, B + 3.0), (50, 28, 0)))
    for i, (x, y) in enumerate(((-.9, .9), (.75, 1.1))):   # varillas VHF
        g.pon(tubo([(x, y, B + 2.25), (x, y, B + 2.95)], .012, 6), 'aluminio')
        g.pon(cil(.03, .12, 8), 'gris', loc=(x, y, B + 2.95))
    # cuatro grupos de toberas de maniobra en las esquinas
    for sx in (-1, 1):
        for sy, y in ((-1, -1.05), (1, 1.2)):
            c = Vector((sx * 1.72, y, B + 1.95))
            g.pon(barra((sx * 1.0, y * .8, B + 1.8), c, .035), 'aluminio')
            g.pon(barra((sx * 1.0, y * .8, B + 2.2), c, .02), 'aluminio')
            g.pon(caja(.2, .2, .2, bisel=.04), 'gris', loc=c)
            for dv in (Vector((0, 0, 1)), Vector((0, 0, -1)), Vector((sx, 0, 0)), Vector((0, sy, 0))):
                g.pon(torno([(.028, 0), (.075, .16), (.07, .16), (.02, 0)], 12), 'oscuro', m=hacia(c + dv * .09, c + dv * .3))
    # luz de seguimiento y diana de atraque
    g.pon(cil(.05, .06, 10), 'luz_blanca', m=M((0, -1.98, B + 2.38), (90, 0, 0)))
    # motor de ascenso asomando entre las dos etapas
    g.pon(torno([(.2, B - .05), (.38, B - .3), (.36, B - .3), (.17, B - .05)][::-1], 20), 'oscuro')
    g.vacio('modulo_escotilla', (0, -2.3, B + .7))
    return g


def bandera(col, loc, rot_z=0.):
    """bandera blanca neutral: mástil, travesaño (en la Luna no ondea: la sostiene una varilla) y paño con sus arrugas"""
    g = Grupo('bandera', col, loc, rot_z)
    g.pon(cil(.014, 2.15, 10), 'aluminio')
    g.pon(cil(.02, .3, 10), 'oro', loc=(0, 0, 0))
    g.pon(barra((0, 0, 2.12), (.98, 0, 2.12), .009, 8), 'aluminio')
    nx, ny, w, h = 28, 16, .95, .58
    r = random.Random(4)
    f = [(r.uniform(2, 5), r.uniform(0, 6), r.uniform(.5, 1.5)) for _ in range(3)]
    V, C = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / ny
            cae = (1 - v) * u                                           # la esquina libre cuelga y se arruga más
            y = sum(math.sin(u * a * 3 + b + v * c * 2) for a, b, c in f) * .012 * (.3 + u) + math.sin(v * 9 + u * 4) * .01 * cae
            V.append((.02 + u * w - cae * .04, y, 2.11 - (1 - v) * h + math.sin(u * 7) * .008 * (1 - v)))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            C.append((a, a + 1, a + nx + 2, a + nx + 1))
    bm = malla(V, C)
    L = bm.loops.layers.uv.verify()
    for fc in bm.faces:
        for l in fc.loops:
            l[L].uv = (l.vert.co.x, l.vert.co.z)
    g.pon(bm, 'tela')
    return g


def instrumentos(col, loc, rot_z=0.):
    """estación científica que dejó la primera expedición: central con antena, sismómetro con su faldón y reflector láser"""
    g = Grupo('instrumentos', col, loc, rot_z)
    # central
    g.pon(caja(.7, .6, .45, bisel=.03), 'plata', loc=(0, 0, .42))
    g.pon(caja(.76, .66, .04, bisel=.01), 'blanco_liso', loc=(0, 0, .67))
    for sx in (-1, 1):
        for sy in (-1, 1):
            g.pon(barra((sx * .3, sy * .25, .2), (sx * .42, sy * .36, 0), .012, 6), 'aluminio')
    g.pon(cil(.015, .75, 8), 'aluminio', loc=(0, 0, .68))
    g.pon(tubo([(0, 0, 1.43), (.03, .05, 1.5), (-.03, .09, 1.57), (.03, .12, 1.64), (-.02, .15, 1.71)], .01, 6), 'oro')
    # sismómetro: tambor con faldón de lámina extendido en el suelo
    g.pon(torno([(0, .012), (.72, .012), (.75, .03), (.3, .09), (0, .1)], 28), 'plata', loc=(2.6, .8, 0))
    g.pon(cil(.16, .3, 18, bisel=.02), 'oro', loc=(2.6, .8, .06))
    g.pon(esfera(.05, 10, 6), 'aluminio', loc=(2.6, .8, .4))
    # reflector láser: bandeja inclinada de prismas
    g.pon(caja(.5, .5, .06, bisel=.01), 'aluminio', m=M((-2.2, 1.6, .28), (-28, 0, 15)))
    g.pon(placa(.44, .44), 'celdas', m=M((-2.2, 1.6, .28), (-28, 0, 15)) @ Matrix.Translation((0, 0, .032)))
    for s in (-1, 1):
        g.pon(barra((-2.2 + s * .2, 1.75, .3), (-2.2 + s * .25, 1.95, 0), .01, 6), 'aluminio')
    # cables planos por el suelo
    g.pon(tubo([(.3, .1, .2), (.8, .3, .02), (1.6, .55, .015), (2.3, .75, .02)], .012, 6), 'oro')
    g.pon(tubo([(-.3, .1, .2), (-.9, .6, .02), (-1.6, 1.2, .015), (-2.1, 1.55, .1)], .012, 6), 'oro')
    return g
