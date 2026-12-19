"""MOON EXPLORER · 02_Aterrizaje_Y_Base · la base lunar por fuera: cúpulas presurizadas, invernaderos acristalados, túneles, esclusa,
   campo solar, depósitos, antena, pista y balizas del camino. PLANO es el mapa de salas y pasillos que comparten el exterior,
   el interior (me_interior.py) y el juego (choques y rutas: se exporta en modelos.json).
   Conjuntos: `base` (cascos opacos), `base_comun` (lo que se ve igual desde dentro y desde fuera: cristaleras, cultivos), `paneles`, `antena`, `camino`.
   Coordenadas locales de la base: x = este, y = norte, z = arriba, origen en el centro de la explanada."""
import me_cc0
import math
import random
from mathutils import Vector, Matrix
from me_util import arcos, Grupo, caja, cil, torno, tubo, barra, casco, prisma, poligono, placa, esfera, malla, geodesica, M, hacia, uv_caja
import bmesh

R = math.radians
SUELO = .45            # altura del piso interior sobre la explanada
R_TUBO = 1.9           # radio exterior de los túneles
Z_TUBO = 1.75          # altura de su eje

# salas: nombre → (x, y, radio interior, tipo)
SALAS = {
    'esclusa':  (0., -47., 3.2, 'esclusa'),
    'nudo_s':   (0., -29., 4.6, 'nudo'),
    'inv_o':    (-26., -29., 8.2, 'invernadero'),
    'inv_e':    (26., -29., 8.2, 'invernadero'),
    'plaza':    (0., 0., 10.5, 'plaza'),
    'energia':  (-32., 7., 7.0, 'energia'),
    'inv_n':    (32., 8., 9.6, 'invernadero'),
    'nudo_n':   (0., 28., 4.6, 'nudo'),
    'mirador':  (0., 48., 8.2, 'mirador'),
}
PASILLOS = [('esclusa', 'nudo_s'), ('nudo_s', 'inv_o'), ('nudo_s', 'inv_e'), ('nudo_s', 'plaza'), ('plaza', 'energia'), ('plaza', 'inv_n'), ('plaza', 'nudo_n'),
            ('nudo_n', 'mirador'), ('inv_o', 'energia'), ('inv_e', 'inv_n'), ('energia', 'nudo_n'), ('inv_n', 'nudo_n')]
GROSOR = .55           # del casco (radio exterior = interior + GROSOR)


def puertas(sala):
    """ángulos (rad) hacia donde sale cada pasillo de una sala"""
    x, y = SALAS[sala][:2]
    o = []
    for a, b in PASILLOS:
        if sala in (a, b):
            q = SALAS[b if a == sala else a]
            o.append(math.atan2(q[1] - y, q[0] - x))
    return sorted(o)


def tramo(a, b, extra=0.):
    """extremos de un pasillo entre los cascos de dos salas (a ras del radio interior + extra)"""
    A, B = Vector(SALAS[a][:2]), Vector(SALAS[b][:2])
    d = (B - A).normalized()
    return A + d * (SALAS[a][2] + extra), B - d * (SALAS[b][2] + extra), d


def marco(w, h, d, g=.28, bisel=.03):
    """marco de puerta hueco (dos jambas, dintel y umbral), centrado en x, de y = −d/2 a d/2, apoyado en z = 0"""
    return [(caja(g, d, h, bisel), (-(w - g) / 2, 0, h / 2)), (caja(g, d, h, bisel), ((w - g) / 2, 0, h / 2)), (caja(w, d, g, bisel), (0, 0, h - g / 2)), (caja(w, d, .1, bisel), (0, 0, .05))]


def hoja(largo, ancho, alza, cae, giro, inclina=0., riza=0., n=5, fase=0.):
    """una hoja: lámina curvada y acanalada que sale del origen hacia +x, girada `giro` (rad) alrededor de z.
       uv: u a lo ancho (el nervio central de la textura cae en u = 0), v a lo largo. `riza` ondula el borde (lechugas)."""
    bm = bmesh.new()
    L = bm.loops.layers.uv.verify()
    cols = (-1., 0., 1.)
    filas = []
    for i in range(n + 1):
        t = i / n
        x = largo * t
        z = alza * math.sin(t * 1.9) - cae * t * t
        w = ancho * 1.25 * math.sin(math.pi * (.08 + .88 * t ** .8)) ** .7 + .004
        fila = []
        for c in cols:
            zc = z + abs(c) ** 1.5 * w * .3 + riza * w * abs(c) * math.sin(t * 8.5 + c * 2.1 + fase)
            fila.append((bm.verts.new((x, c * w, zc)), .06 * c, t * .3))
        filas.append(fila)
    for i in range(n):
        for k in range(len(cols) - 1):
            a, b, c, d = filas[i][k], filas[i][k + 1], filas[i + 1][k + 1], filas[i + 1][k]
            f = bm.faces.new((a[0], b[0], c[0], d[0]))
            f.smooth = True
            for l, q in zip(f.loops, (a, b, c, d)):
                l[L].uv = (q[1], q[2])
    bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(inclina, 3, 'Y'), verts=bm.verts)
    bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(giro, 3, 'Z'), verts=bm.verts)
    bm.normal_update()
    return bm


def mata(g, rnd, loc, r, h, hojas=9, material='hojas'):
    """roseta de hojas anchas y rizadas (lechuga, acelga...): corona abierta, corona media y cogollo"""
    if me_cc0.hay('celandine_01'):           # planta real (CC0): mata de hojas redondas; variantes ligeras para los bancales y la grande para jardineras
        gr = r >= .45
        me_cc0.pon(g, 'celandine_01', loc=loc, rot_z=rnd.uniform(0, 6.28), esc=r / (.105 if gr else .12) * rnd.uniform(.9, 1.1), parte=2 if gr else rnd.choice((0, 1, 4)), tris=900 if gr else (110 if r < .25 else 190), doble=True)
        return
    a0 = rnd.uniform(0, 6.28)
    k = 0
    for cuantas, lr, an, al, ca, inc in ((max(5, hojas * 7 // 9), (.85, 1.1), (.42, .56), 1., (.5, 1.1), 0.), (max(3, hojas // 3), (.6, .78), (.4, .5), 1.7, (.15, .3), -.35), (2, (.32, .42), (.3, .38), 2.2, (0., .05), -.9)):
        for _ in range(cuantas):
            g.pon(hoja(r * rnd.uniform(*lr), r * rnd.uniform(*an), h * al, h * rnd.uniform(*ca), a0 + k * 2.399, inc, riza=rnd.uniform(.03, .08), n=4, fase=rnd.uniform(0, 6)), material, loc=loc)
            k += 1


def tomatera(g, rnd, p, alto):
    """tomatera en su tutor: tallo, hojas compuestas (pecíolo con foliolos a los lados y uno en la punta) y racimos de tomates"""
    g.pon(cil(.012, alto + .1, 6), 'aluminio', loc=p)
    tallo = [(p[0] + .03 * math.sin(z * 5), p[1] + .03 * math.cos(z * 4), p[2] + z) for z in (0, alto * .25, alto * .5, alto * .75, alto * .97)]
    g.pon(tubo(tallo, [.014, .013, .011, .009, .006], 6), 'verde')
    nh = int(alto / .24)
    for j in range(nh):
        b = j * 2.399 + rnd.uniform(-.4, .4)
        z0 = alto * (.12 + .8 * j / nh)
        Lp = rnd.uniform(.3, .42) * (1 - .35 * j / nh)
        cb, sb = math.cos(b), math.sin(b)
        base = Vector((p[0] + .03 * math.sin(z0 * 5), p[1] + .03 * math.cos(z0 * 4), p[2] + z0))
        pt = lambda s: base + Vector((cb * Lp * s, sb * Lp * s, Lp * (.32 * math.sin(s * 2.2) - .34 * s * s)))
        g.pon(tubo([pt(0), pt(.5), pt(1.)], [.006, .005, .003], 3, tapas=False), 'verde')
        for s, lado in ((.38, 1), (.38, -1), (.68, 1), (.68, -1), (1., 0)):
            q = pt(s)
            g.pon(hoja(Lp * (.42 if lado else .5), Lp * rnd.uniform(.13, .17), Lp * .07, Lp * rnd.uniform(.08, .2), b + lado * rnd.uniform(.9, 1.25), riza=.07, n=3, fase=rnd.uniform(0, 6)), 'hojas', loc=tuple(q))
    for j in range(2):
        b = rnd.uniform(0, 6.28)
        zz = alto * rnd.uniform(.22, .72)
        c0 = Vector((p[0] + math.cos(b) * .09, p[1] + math.sin(b) * .09, p[2] + zz))
        g.pon(barra((p[0], p[1], p[2] + zz + .08), c0, .005, 4), 'verde')
        for k in range(rnd.randint(2, 3)):
            q = c0 + Vector((rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), -.035 * k - .02))
            g.pon(esfera(rnd.uniform(.032, .046), 8, 5), 'rojo' if rnd.random() > .3 else 'naranja', loc=tuple(q))


def cultivos(g, rnd, r, ps=(), luz='luz_cultivo'):
    """lo de dentro de un invernadero (se ve desde fuera por la cristalera): bancales en anillo, torres hidropónicas, tomateras y lámparas"""
    z = SUELO
    tramos = []
    for r0, r1, tipo in ((r * .80, r * .93, 0), (r * .42, r * .58, 1)):
        libres = arcos(ps, math.asin(min(.95, 2.3 / r0))) if tipo == 0 else [(math.tau * k / 4 + .22, math.tau * (k + 1) / 4 - .22) for k in range(4)]
        for b0, b1 in libres:
            n = max(1, int((b1 - b0) / .8 + .5))
            for i in range(n):
                tramos.append((r0, r1, tipo, b0 + (b1 - b0) * i / n + (.07 if n > 1 else 0), b0 + (b1 - b0) * (i + 1) / n - (.07 if n > 1 else 0)))
    for r0, r1, tipo, a0, a1 in tramos:
        if True:
            cie = None
            g.pon(torno([(r0, 0), (r0, .64), (r0 + .03, .7), (r0 + .07, .7), (r0 + .08, .6), (r1 - .08, .6), (r1 - .07, .7), (r1 - .03, .7), (r1, .64), (r1, 0)][::-1], max(3, int((a1 - a0) * 7)), arco=(a0, a1), cierre=[]), 'blanco_liso', loc=(0, 0, z))   # artesa: el sustrato queda dentro, a la vista
            g.pon(torno([(r0 + .06, .64), (r1 - .06, .64)], max(3, int((a1 - a0) * 7)), arco=(a0, a1)), 'tierra', loc=(0, 0, z))
            rm = (r0 + r1) / 2
            m = int((a1 - a0) * rm / .6)
            for i in range(m):
                a = a0 + (a1 - a0) * (i + .5) / m
                for dr in ((-.28, .28) if r1 - r0 > 1 else (0,)):
                    p = (math.cos(a) * (rm + dr), math.sin(a) * (rm + dr), z + .64)
                    if tipo == 0 and i % 3 == 1:          # tomatera en su tutor
                        tomatera(g, rnd, p, rnd.uniform(1.2, 1.7))
                    else:
                        mata(g, rnd, p, rnd.uniform(.24, .34), rnd.uniform(.1, .2), 9)
            # lámpara de cultivo: aro colgado sobre el bancal
            g.pon(torno([(rm - .05, 0), (rm - .09, .05), (rm + .09, .05), (rm + .05, 0)][::-1], 8, arco=(a0, a1)), 'gris_claro', loc=(0, 0, z + 2.5))
            g.pon(torno([(rm - .05, -.012), (rm + .05, -.012)], 8, arco=(a0, a1)), luz, loc=(0, 0, z + 2.5), gira_caras=True)   # corona plana: mira arriba; girada, hacia los cultivos
            for a in (a0 + .05, a1 - .05):
                g.pon(cil(.008, 1.6, 4), 'aluminio', loc=(math.cos(a) * rm, math.sin(a) * rm, z + 2.55))
    # torres hidropónicas en el centro alrededor del depósito de agua
    g.pon(cil(.62, 1.5, 24, bisel=.04), 'cristal', loc=(0, 0, z))
    g.pon(cil(.56, 1.25, 20), 'cian', loc=(0, 0, z + .04))
    g.pon(cil(.68, .12, 24, bisel=.03), 'gris_claro', loc=(0, 0, z + 1.5))
    for k in range(6):
        a = math.tau * k / 6 + .3
        p = Vector((math.cos(a) * r * .22, math.sin(a) * r * .22, z))
        g.pon(cil(.09, 2.3, 10), 'blanco_liso', loc=p)
        g.pon(cil(.16, .1, 10), 'gris', loc=p)
        if me_cc0.hay('celandine_01'):               # matas reales asomando de los alveolos de la torre
            for j in range(10):
                b = j * 2.4 + k
                q = Vector((p.x + math.cos(b) * .1, p.y + math.sin(b) * .1, z + .4 + j * .19))
                g.pon(cil(.05, .05, 6), 'gris', m=Matrix.Translation(q) @ Matrix.Rotation(b, 4, 'Z') @ Matrix.Rotation(math.radians(50), 4, 'Y') @ Matrix.Translation((0, 0, -.03)))
                me_cc0.pon(g, 'celandine_01', m=Matrix.Translation(q) @ Matrix.Rotation(b, 4, 'Z') @ Matrix.Rotation(math.radians(38), 4, 'Y') @ Matrix.Rotation(j * 1.7, 4, 'Z'), esc=1.15, parte=(0, 1, 4)[(j + k) % 3], tris=110, doble=True)
        for j in range(0 if me_cc0.hay('celandine_01') else 9):
            b = j * 2.4 + k
            g.pon(hoja(.24, .085, .1, .1, b, riza=.05, n=2), 'hojas', loc=(p.x + math.cos(b) * .09, p.y + math.sin(b) * .09, z + .35 + j * .21))
            g.pon(hoja(.2, .075, .1, .08, b + 2.4, riza=.05, n=2), 'hojas', loc=(p.x + math.cos(b + 2.4) * .09, p.y + math.sin(b + 2.4) * .09, z + .42 + j * .21))
        g.pon(barra(p + Vector((0, 0, .3)), Vector((0, 0, z + .3)), .02, 6), 'cian')


def cupula(g, x, y, r, alto_muro=3.4, flecha=.5, mat='manta', costillas=12, berma=1.5, ps=()):
    """casco presurizado: muro cilíndrico (con el hueco de cada túnel), casquete, costillas y berma de regolito apilado contra el muro"""
    re = r + GROSOR
    n = 10
    cap = [(re * math.cos(R(90 * i / n)), alto_muro + re * flecha * math.sin(R(90 * i / n))) for i in range(n + 1)]
    da = math.asin(2.0 / re)
    for a0, a1 in arcos(ps, da):
        g.pon(torno([(re, -.3), (re, alto_muro)], max(4, int((a1 - a0) * 9)), arco=(a0, a1)), mat, loc=(x, y, 0))
    g.pon(torno(cap, 56), mat, loc=(x, y, 0))
    g.pon(torno([(re + .06, alto_muro - .16), (re + .12, alto_muro - .1), (re + .12, alto_muro + .1), (re + .06, alto_muro + .16)], 56), 'gris_claro', loc=(x, y, 0))
    for k in range(costillas):
        a = math.tau * k / costillas + .2
        en_puerta = any(abs((a - p + math.pi) % math.tau - math.pi) < da + .06 for p in ps)
        pts = [(x + math.cos(a) * (cx + .03), y + math.sin(a) * (cx + .03), cz + .02) for cx, cz in ([] if en_puerta else [(re, .0)]) + [(re, alto_muro)] + cap[1:-1]]
        g.pon(tubo(pts, .07, 6), 'gris_claro')
    if berma > 0:
        pf = [(re + berma * 1.7, -.4), (re + berma * 1.45, .12), (re + berma * .7, berma * .78), (re + .1, berma), (re - .1, berma)]
        for a0, a1 in arcos(ps, math.asin(2.25 / re)):
            g.pon(torno(pf, max(4, int((a1 - a0) * 7)), arco=(a0, a1), cierre=[(re - .1, -.4)]), 'regolito', loc=(x, y, 0))
    return re, alto_muro + re * flecha


def recorta_cristal(bm, d, lat, ztop):
    """abre en la cristalera el hueco de una puerta: corta por los planos del vestíbulo y quita lo de dentro"""
    n = Vector((-d.y, d.x, 0))
    for co, no in ((n * lat, n), (-n * lat, -n), (Vector((0, 0, ztop)), Vector((0, 0, 1)))):
        bmesh.ops.bisect_plane(bm, geom=list(bm.verts) + list(bm.edges) + list(bm.faces), dist=1e-4, plane_co=co, plane_no=no)
    fuera = []
    for f in bm.faces:
        c = f.calc_center_median()
        if abs(c.dot(n)) < lat and c.dot(d) > 0 and c.z < ztop:
            fuera.append(f)
    bmesh.ops.delete(bm, geom=fuera, context='FACES')


def base(col, suelo, lugares):
    cx, cz = lugares['base']
    h0 = suelo(cx, cz)
    ORG = (cx, -cz, h0)
    rnd = random.Random(21)
    g = Grupo('base', col['base'], ORG)
    gc = Grupo('base_comun', col['base'], ORG)
    sol = Vector((suelo.meta['sol'][0], -suelo.meta['sol'][2], suelo.meta['sol'][1])).normalized()

    # ------------------------------------------------ túneles
    for a, b in PASILLOS:
        ea, eb = SALAS[a][3] == 'invernadero', SALAS[b][3] == 'invernadero'
        p0, p1, d = tramo(a, b, GROSOR - .25)
        L = (p1 - p0).length
        ang = math.degrees(math.atan2(d.y, d.x)) - 90
        Mc = Matrix.Translation((p0.x, p0.y, 0)) @ Matrix.Rotation(R(ang), 4, 'Z')          # local: y a lo largo
        g.pon(tubo([(0, 0, Z_TUBO), (0, L, Z_TUBO)], R_TUBO, 28, tapas=False), 'manta', m=Mc)
        n = max(2, int(L / 2.2))
        for i in range(n + 1):
            yy = L * i / n
            g.pon(torno([(R_TUBO + .02, -.09), (R_TUBO + .09, -.05), (R_TUBO + .09, .05), (R_TUBO + .02, .09)], 28), 'gris_claro', m=Mc @ M((0, yy, Z_TUBO), (90, 0, 0)))
            if i % 2 == 0 or i == n:          # cuna con dos patas y zapatas
                g.pon(caja(3.5, .35, .3, .05), 'gris', m=Mc @ M((0, yy, .08)))
                for s in (-1, 1):
                    g.pon(caja(.3, .3, 1.0, .04), 'gris', m=Mc @ M((s * 1.55, yy, .45)))
                    g.pon(cil(.34, .1, 12), 'oscuro', m=Mc @ M((s * 1.55, yy, -.12)))
        # ojos de buey y bandeja de cables
        for i in range(1, n):
            if i % 2:
                for s in (-1, 1):
                    yy = L * i / n + 1.1
                    if yy > L - .6:
                        continue
                    g.pon(torno([(.26, 0), (.34, 0), (.34, .1), (.26, .1)], 16), 'gris', m=Mc @ M((s * (R_TUBO - .04), yy, Z_TUBO + .35), (0, s * 90, 0)))
                    g.pon(cil(.26, .03, 16), 'luz_calida', m=Mc @ M((s * (R_TUBO + .01), yy, Z_TUBO + .35), (0, s * 90, 0)))
        g.pon(tubo([(1.2, 0, Z_TUBO + 1.55), (1.2, L, Z_TUBO + 1.55)], .06, 6), 'oscuro', m=Mc)
        g.pon(tubo([(1.05, 0, Z_TUBO + 1.66), (1.05, L, Z_TUBO + 1.66)], .04, 6), 'naranja', m=Mc)
        # fuelles en los extremos y vestíbulo (marco hueco) contra cada sala
        for yy, inv in ((0, ea), (L, eb)):
            for j in range(3):
                g.pon(torno([(R_TUBO + .02, -.1), (R_TUBO + .2, 0), (R_TUBO + .02, .1)], 28), 'oscuro', m=Mc @ M((0, yy + (.35 + j * .22) * (1 if yy == 0 else -1), Z_TUBO), (90, 0, 0)))
            if not inv:      # collar de atraque contra el casco (tapa el hueco cuadrado del muro)
                g.pon(torno([(R_TUBO - .02, 0), (2.78, 0), (2.86, .08), (2.86, .42), (2.78, .5), (R_TUBO - .02, .5)], 36), 'gris_claro', m=Mc @ M((0, yy + (.5 if yy == 0 else 0), Z_TUBO), (90, 0, 0)))
                g.pon(torno([(2.5, -.03), (2.62, -.03), (2.62, .0), (2.5, .0)], 36), 'luz_lima' if (yy == 0) else 'luz_cian', m=Mc @ M((0, yy + (.5 if yy == 0 else -.5), Z_TUBO), (90, 0, 0)))

    # ------------------------------------------------ salas
    for nombre, (x, y, r, tipo) in SALAS.items():
        if tipo in ('nudo', 'plaza', 'energia'):
            re, cima = cupula(g, x, y, r, 3.4, .5 if tipo != 'plaza' else .42, 'manta' if tipo != 'energia' else 'blanco', 12 if r < 6 else 18, 1.5 if tipo != 'energia' else 0, puertas(nombre))
            if tipo == 'plaza':          # lucernario central y balizas
                g.pon(torno([(2.3, 0), (2.5, 0), (2.5, .35), (2.3, .35)], 32), 'gris_claro', loc=(x, y, cima - .12))
                g.pon(esfera(2.3, 32, 6, 55, 90, .6), 'cristal', loc=(x, y, cima - 1.15))
                for k in range(4):
                    a = math.tau * k / 4 + .6
                    g.pon(cil(.05, .9, 6), 'aluminio', loc=(x + math.cos(a) * 6, y + math.sin(a) * 6, cima - 1.3))
                    g.pon(esfera(.09, 8, 6), 'luz_roja', loc=(x + math.cos(a) * 6, y + math.sin(a) * 6, cima - .35))
            elif tipo == 'energia':      # radiadores en abanico y armarios de baterías fuera
                for k in range(8):
                    a = math.tau * k / 8
                    if abs(math.cos(a - 0)) > .9 and False:
                        continue
                    g.pon(caja(.08, 2.6, 2.4, .02), 'blanco_liso', m=M((x, y, 0), (0, 0, math.degrees(a))) @ M((0, re * .55, cima + .7), (0, 0, 0)))
                    g.pon(barra((0, 0, 0), (0, 0, 1.2), .05), 'acero', m=M((x, y, 0), (0, 0, math.degrees(a))) @ M((0, re * .55, cima - .5)))
                g.pon(cil(.5, 1.6, 16, bisel=.05), 'gris', loc=(x, y, cima - .1))
                g.pon(esfera(.12, 8, 6), 'luz_ambar', loc=(x, y, cima + 1.6))
                for k in range(5):
                    px, py = x - re - 2.2, y - 5 + k * 2.4
                    g.pon(caja(1.6, 2.0, 2.3, .06), 'gris' if k % 2 else 'blanco', loc=(px, py, 1.25))
                    g.pon(caja(1.7, 2.1, .12, .03), 'oscuro', loc=(px, py, .06))
                    g.pon(caja(.04, 1.2, .1, .01), 'luz_lima', loc=(px - .82, py, 2.0))
                    g.pon(tubo([(px + .8, py, .4), (px + 1.6, py, .25), (x - re + .2, y - 2 + k * .8, .5)], .05, 6), 'naranja')
            else:                        # nudo: antena corta
                g.pon(cil(.04, 1.4, 6), 'aluminio', loc=(x + 1, y, cima - .2))
                g.pon(esfera(.08, 8, 6), 'luz_roja', loc=(x + 1, y, cima + 1.2))
        elif tipo == 'invernadero':
            re = r + GROSOR
            ps = puertas(nombre)
            da = math.asin(2.2 / re)
            for a0, a1 in arcos(ps, da):
                sg = max(4, int((a1 - a0) * 8))
                gc.pon(torno([(re, -.3), (re, 1.3), (re - .12, 1.42), (re - .3, 1.42), (re - .3, SUELO)], sg, arco=(a0, a1)), 'blanco', loc=(x, y, 0))
                g.pon(torno([(re + 2.0, -.4), (re + 1.5, .1), (re + .5, .8), (re + .02, .95), (re - .1, .95)], sg, arco=(a0 + .03, a1 - .03), cierre=[(re - .1, -.4)]), 'regolito', loc=(x, y, 0))
            gc.pon(torno([(0, SUELO), (re - .3, SUELO)], 40), 'suelo', loc=(x, y, 0))
            ar, ca = geodesica(re - .12, 2, 0., .78)
            dirs = [Vector((math.cos(p), math.sin(p), 0)) for p in ps]
            dentro = lambda q: any(abs(q.dot(Vector((-d.y, d.x, 0)))) < 2.15 and q.dot(d) > 0 and q.z < 3.75 - 1.4 for d in dirs)      # noqa: E731
            for a, b_ in ar:
                n = 8
                tr = [a.lerp(b_, i / n) for i in range(n + 1)]
                ini = None
                for i in range(n):
                    if not dentro((tr[i] + tr[i + 1]) / 2):
                        ini = i if ini is None else ini
                    if ini is not None and (i == n - 1 or dentro((tr[i + 1] + tr[min(i + 2, n)]) / 2)):
                        gc.pon(barra(tr[ini], tr[i + 1], .055, 5), 'blanco_liso', loc=(x, y, 1.4))
                        ini = None
            vs, fs = [], []
            for c in ca:
                fs.append([len(vs), len(vs) + 1, len(vs) + 2])
                vs += [tuple(p) for p in c]
            cr = malla(vs, fs, liso=False)
            for d in dirs:
                recorta_cristal(cr, d, 2.15, 3.75 - 1.4)
            cr.normal_update()
            gc.pon(uv_caja(cr), 'cristal_verde', loc=(x, y, 1.4))
            for p in ps:      # vestíbulo: marco hondo que atraviesa la cristalera, con su placa de atraque por fuera
                Mp = Matrix.Translation((x, y, -.1)) @ Matrix.Rotation(p - math.pi / 2, 4, 'Z') @ Matrix.Translation((0, r - .35, 0))
                for pz, lc in marco(4.9, 4.25, 2.3, .6, .05):
                    gc.pon(pz, 'gris_claro', m=Mp @ Matrix.Translation(lc))
                gc.pon(torno([(R_TUBO - .02, 0), (2.9, 0), (2.9, .3), (R_TUBO - .02, .3)], 36), 'gris_claro', m=Mp @ M((0, 1.45, Z_TUBO + .1), (90, 0, 0)))
                gc.pon(caja(2.0, .06, .12, .01), 'luz_lima', m=Mp @ Matrix.Translation((0, -1.17, 3.85)))
            cultivos(Grupo('cultivo_' + nombre, col['base'], (x, y, 0), 0, gc), rnd, r, ps)
        elif tipo == 'mirador':
            re = r + GROSOR
            # media cúpula opaca al sur y cristalera al norte, mirando a la Tierra
            n = 10
            cap = [(re * math.cos(R(90 * i / n)), 3.4 + re * .55 * math.sin(R(90 * i / n))) for i in range(n + 1)]
            perfil = [(re, -.3), (re, 3.4)] + cap[1:]
            dm = math.asin(2.0 / re)
            for a0, a1 in ((R(172), R(270) - dm), (R(270) + dm, R(368))):
                g.pon(torno([(re, -.3), (re, 3.4)], 12, arco=(a0, a1)), 'manta', loc=(x, y, 0))
            g.pon(torno(cap, 28, arco=(R(172), R(368))), 'manta', loc=(x, y, 0))
            g.pon(torno([(re, -.3), (re, 1.15), (re - .3, 1.15)], 28, arco=(R(8), R(172))), 'blanco', loc=(x, y, 0))
            gc.pon(torno([(re - .1, 1.15), (re - .1, 3.4)] + [(cx - .1, cz) for cx, cz in cap[1:]], 28, arco=(R(8), R(172))), 'cristal', loc=(x, y, 0))
            for k in range(8):
                a = R(8 + 164 * k / 7)
                pts = [(x + math.cos(a) * cx, y + math.sin(a) * cx, cz) for cx, cz in [(re - .05, 1.1), (re - .05, 3.4)] + [(cx - .05, cz) for cx, cz in cap[1:]]]
                gc.pon(tubo(pts, .09, 6), 'gris_claro')
            for zz in (1.18, 3.4):
                gc.pon(torno([(re - .16, zz - .1), (re + .04, zz - .1), (re + .04, zz + .1), (re - .16, zz + .1)], 28, arco=(R(8), R(172))), 'gris_claro', loc=(x, y, 0))
            for k in range(9):
                a = R(188 + 164 * k / 8)
                pts = [(x + math.cos(a) * (cx + .03), y + math.sin(a) * (cx + .03), cz) for cx, cz in ([] if abs(a - R(270)) < dm + .06 else [(re, 0)]) + [(re, 3.4)] + cap[1:-1]]
                g.pon(tubo(pts, .07, 6), 'gris_claro')
            for a0, a1 in ((R(180), R(270) - dm - .05), (R(270) + dm + .05, R(360))):
                g.pon(torno([(re + 2.4, -.4), (re + 2.0, .12), (re + 1.0, 1.1), (re + .1, 1.5), (re - .1, 1.5)], 14, arco=(a0, a1), cierre=[(re - .1, -.4)]), 'regolito', loc=(x, y, 0))
        elif tipo == 'esclusa':
            # módulo de esclusa: caja de cantos matados con la compuerta al sur
            for sx in (-1, 1):
                g.pon(caja(.4, 8.0, 4.2, .12), 'blanco', loc=(x + sx * 3.6, y, 2.0))
                for sy in (-1, 1):
                    g.pon(caja(1.75, .4, 4.2, .12), 'blanco', loc=(x + sx * 2.72, y + sy * 3.8, 2.0))
            for sy in (-1, 1):
                g.pon(caja(3.8, .4, .62, .08), 'blanco', loc=(x, y + sy * 3.8, 3.79))
            g.pon(caja(7.6, 8.0, .4, .12), 'blanco', loc=(x, y, 4.1))
            g.pon(caja(7.9, 8.3, .3, .08), 'gris', loc=(x, y, .05))
            for sx in (-1, 1):
                for sy in (-1, 1):
                    g.pon(caja(.5, .5, .5, .06), 'gris', loc=(x + sx * 3.3, y + sy * 3.5, -.1))
                g.pon(caja(.12, 5.5, 1.6, .03), 'blanco_liso', loc=(x + sx * 3.86, y, 2.6))       # radiador lateral
                g.pon(tubo([(x + sx * 3.8, y - 3, 3.9), (x + sx * 3.8, y + 3.6, 3.9)], .07, 8), 'naranja')
            # portal de la compuerta: marco, franjas de aviso y luces
            for pz, lc in marco(3.6, 3.5, .5, .5, .05):
                g.pon(pz, 'gris', loc=(x + lc[0], y - 4.05 + lc[1], .2 + lc[2]))
            for sx in (-1, 1):
                g.pon(caja(.1, .06, 2.6, .01), 'luz_lima', loc=(x + sx * 1.42, y - 4.32, 1.85))
                for j in range(5):
                    g.pon(caja(.42, .04, .2, .01), 'amarillo' if j % 2 == 0 else 'oscuro', loc=(x + sx * 1.55, y - 4.31, .5 + j * .2))
                g.pon(caja(.5, .3, .3, .05), 'gris', loc=(x + sx * 2.6, y - 4.1, 3.9))
                g.pon(cil(.14, .05, 12), 'luz_blanca', m=M((x + sx * 2.6, y - 4.26, 3.85), (100, 0, 0)))
            g.pon(caja(2.4, .1, .18, .02), 'luz_lima', loc=(x, y - 4.32, 3.42))
            # rampa de rejilla con barandillas
            g.pon(caja(3.0, 3.6, .1, .02), 'gris', m=M((x, y - 5.85, .1), (-7.5, 0, 0)))
            g.pon(placa(2.8, 3.5), 'suelo', m=M((x, y - 5.85, .16), (-7.5, 0, 0)))
            for sx in (-1, 1):
                g.pon(tubo([(x + sx * 1.45, y - 4.2, .35), (x + sx * 1.45, y - 4.2, 1.35), (x + sx * 1.45, y - 7.5, .95), (x + sx * 1.45, y - 7.5, -.1)], .03, 8), 'amarillo')
                g.pon(barra((x + sx * 1.45, y - 5.85, .15), (x + sx * 1.45, y - 5.85, 1.15), .025), 'amarillo')
            # la compuerta se mueve aparte (sube al abrir)
            pu = Grupo('esclusa_puerta', col['base'], (x, y - 4.1, .3), 0, g)
            pu.pon(caja(2.62, .16, 2.95, .04), 'gris_claro', loc=(0, 0, 1.48))
            pu.pon(caja(2.2, .05, .9, .03), 'blanco_liso', loc=(0, -.1, .75))
            pu.pon(cil(.38, .05, 20), 'cristal_oscuro', m=M((0, -.09, 2.1), (90, 0, 0)))
            pu.pon(torno([(.38, 0), (.47, 0), (.47, .06), (.38, .06)], 20), 'acero', m=M((0, -.09, 2.1), (90, 0, 0)))
            for j in range(7):
                pu.pon(caja(.3, .02, .14, .005), 'amarillo' if j % 2 == 0 else 'oscuro', loc=(-.9 + j * .3, -.09, .16))
            # cajas y bombonas junto a la esclusa
            for i, (dx, dy, s, m_) in enumerate(((4.9, -3.2, 1.2, 'naranja'), (5.0, -1.8, 1.0, 'gris'), (6.2, -2.6, .9, 'blanco'), (-5.0, -2.4, 1.3, 'gris'), (-5.2, -.6, 1.0, 'naranja'))):
                g.pon(caja(s, s, s * .8, .05), m_, m=M((x + dx, y + dy, s * .4 - .02), (0, 0, rnd.uniform(-20, 20))))
                g.pon(caja(s * 1.02, .08, s * .82, .01), 'oscuro', m=M((x + dx, y + dy, s * .4 - .02), (0, 0, 0)))
            for i in range(4):
                g.pon(cil(.22, 1.3, 14, bisel=.08), 'blanco_liso' if i % 2 else 'cian', loc=(x - 4.4 - i * .5, y + 2.6, -.02))

    # ------------------------------------------------ depósitos y tuberías (al oeste de la plaza)
    for i in range(3):
        px, py = -15 - i * 3.4, -14.
        g.pon(tubo([(px, py - 3.2, 1.75), (px, py + 3.2, 1.75)], 1.35, 24, tapas=False), 'blanco_liso')
        for s in (-1, 1):
            g.pon(esfera(1.35, 24, 8, 0, 90, .6), 'blanco_liso', m=M((px, py + s * 3.2, 1.75), (-90 * s, 0, 0)))
            g.pon(caja(2.6, .4, 1.3, .05), 'gris', loc=(px, py + s * 2.2, .4))
        g.pon(torno([(1.37, -.12), (1.43, -.08), (1.43, .08), (1.37, .12)], 24), 'naranja' if i == 1 else 'cian', m=M((px, py, 1.75), (90, 0, 0)))
        g.pon(tubo([(px, py + 3.9, 1.75), (px, py + 5.5, 1.75), (px, py + 5.5, .5), (-9.5, -9.5, .5), (-8.5, -7.2, .9)], .09, 8), 'acero')

    # ------------------------------------------------ pista de aterrizaje con el saltador (al suroeste)
    px, py = -52., -40.
    g.pon(cil(10.5, .12, 48, bisel=.04), 'gris', loc=(px, py, -.04))
    g.pon(torno([(8.6, .085), (9.2, .085)], 48), 'amarillo', loc=(px, py, 0))
    g.pon(torno([(2.2, .085), (2.6, .085)], 32), 'amarillo', loc=(px, py, 0))
    for k in range(4):
        g.pon(caja(.5, 5.2, .01, 0), 'amarillo', m=M((px, py, .086), (0, 0, 45 + 90 * k)) @ M((0, 5.4, 0)))
    for k in range(12):
        a = math.tau * k / 12
        g.pon(cil(.12, .14, 8), 'gris_claro', loc=(px + math.cos(a) * 10, py + math.sin(a) * 10, .05))
        g.pon(esfera(.09, 8, 5), 'luz_cian', loc=(px + math.cos(a) * 10, py + math.sin(a) * 10, .2))
    saltador(Grupo('jet', col['base'], (px, py, .09), 25, g))

    # ------------------------------------------------ campo solar (al este): seguidores encarados al sol
    gp = Grupo('paneles', col['base'], ORG)
    az = math.degrees(math.atan2(sol.y, sol.x))
    k = 0
    for fx in range(3):
        for fy in range(4):
            px, py = 50 + fx * 7.5 + (fy % 2) * 1.2, -24 + fy * 13.
            gp.pon(cil(.16, 3.3, 12), 'acero', loc=(px, py, -.3))
            gp.pon(cil(.4, .12, 12), 'gris', loc=(px, py, -.05))
            gp.pon(caja(.5, .5, .5, .06), 'gris', loc=(px, py, 3.0))
            Mp = M((px, py, 3.0), (0, 0, az)) @ M((.35, 0, 0), (0, 90 - 22, 0))               # +z de la placa hacia el sol
            gp.pon(caja(4.3, 8.6, .09, .02), 'aluminio', m=Mp)
            gp.pon(placa(4.1, 8.4), 'celdas', m=Mp @ Matrix.Translation((0, 0, .05)))
            gp.pon(caja(.12, 8.7, .2, .02), 'acero', m=Mp @ Matrix.Translation((0, 0, -.14)))
            for s in (-1, 1):
                gp.pon(caja(4.3, .1, .16, .02), 'acero', m=Mp @ Matrix.Translation((0, s * 2.6, -.12)))
            if k == 4:
                gp.vacio('panel_mision', (px, py, 0))
                gp.pon(caja(.5, .4, .7, .04), 'gris', loc=(px - .6, py - .5, .9))
                gp.pon(caja(.3, .02, .22, .01), 'pantalla', loc=(px - .6, py - .71, 1.0))
            k += 1
        gp.pon(tubo([(50 + fx * 7.5, -26, .08), (50 + fx * 7.5, 17, .08)], .07, 6), 'naranja')
    gp.pon(tubo([(50, -26, .08), (66, -26, .08)], .07, 6), 'naranja')
    gp.pon(tubo([(50, -26, .08), (44, -29, .08), (36, -29, .3)], .07, 6), 'naranja')

    # ------------------------------------------------ puestos de trabajo al aire libre, junto al invernadero este: riego y batería
    from me_interior import consola
    ar = math.radians(-20)
    rx, ry = 26 + 9.2 * math.cos(ar), -29 + 9.2 * math.sin(ar)
    mr = Matrix.Translation((rx, ry, .1)) @ Matrix.Rotation(ar + math.pi / 2, 4, 'Z')
    gp.pon(cil(1.15, .14, 28, bisel=.03), 'gris', loc=(rx, ry, -.04))
    consola(gp, mr, 1.2, k=0)
    for s in (-1, 1):                                             # tuberías del riego: del puesto a la pared del invernadero
        gp.pon(tubo([tuple(mr @ Vector((s * .5, .3, .25))), tuple(mr @ Vector((s * .5, .75, .25))), tuple(mr @ Vector((s * .5, .95, .9)))], .055, 10), 'naranja' if s > 0 else 'acero')
        gp.pon(cil(.09, .06, 14), 'acero', m=mr @ M((s * .5, .52, .25), (90, 0, 0)))
    gp.pon(torno([(.16, -.015), (.19, 0), (.16, .015), (.13, 0)], 20), 'naranja', m=mr @ M((.5, .52, .37)))        # volante de la llave de paso
    gp.pon(cil(.02, .12, 8), 'acero', m=mr @ M((.5, .52, .27)))
    gp.vacio('consola_riego', tuple(mr @ Vector((0, 0, 1))))
    bx_, by_ = 43.6, -31.6                                        # armario de baterías, donde el cable del campo solar entra a la base
    mb = Matrix.Translation((bx_, by_, .1)) @ Matrix.Rotation(math.radians(90), 4, 'Z')
    gp.pon(caja(2.2, 1.5, .14, .03), 'gris', loc=(bx_, by_, .03))
    for sx in (-1, 1):                                            # patas con zapata
        for sy in (-1, 1):
            gp.pon(cil(.05, .32, 10), 'acero', m=mb @ M((sx * .52, sy * .26, .06)))
            gp.pon(cil(.1, .04, 12), 'gris', m=mb @ M((sx * .52, sy * .26, .06)))
    gp.pon(caja(1.3, .7, 1.1, .05, 2), 'gris', m=mb @ M((0, 0, .93)))                 # cuerpo de chapa remachada
    gp.pon(caja(1.42, .82, .06, .02), 'blanco_liso', m=mb @ M((0, 0, 1.51)))
    gp.pon(caja(1.5, 1.0, .04, .015), 'aluminio', m=mb @ M((0, -.12, 1.78), (-10, 0, 0)))   # visera contra el polvo
    for sx in (-1, 1):
        gp.pon(tubo([tuple(mb @ Vector((sx * .62, .3, 1.54))), tuple(mb @ Vector((sx * .62, .3, 1.84)))], .022, 8), 'acero')
        gp.pon(tubo([tuple(mb @ Vector((sx * .62, -.3, 1.54))), tuple(mb @ Vector((sx * .62, -.3, 1.72)))], .022, 8), 'acero')
        for i in range(7):                                        # aletas de refrigeración a cada lado
            gp.pon(caja(.03, .56, .78, .008), 'aluminio', m=mb @ M((sx * (.67 + .0), -.0, .95)) @ M((sx * .02, -.24 + i * .08, 0), (0, 0, 90)))
    gp.pon(caja(.95, .06, .34, .01), 'oscuro', m=mb @ M((0, -.33, 1.05)))            # hueco libre
    for pz, lc in marco(.99, .38, .05, .04, .005):
        gp.pon(pz, 'luz_ambar', m=mb @ M((0, -.37, .86)) @ Matrix.Translation(lc))
    gp.pon(caja(.95, .1, .26, .02), 'oscuro', m=mb @ M((0, -.34, .62)))              # batería ya puesta, con asa y pilotos
    gp.pon(tubo([tuple(mb @ Vector((-.16, -.4, .62))), tuple(mb @ Vector((-.16, -.46, .62))), tuple(mb @ Vector((.16, -.46, .62))), tuple(mb @ Vector((.16, -.4, .62)))], .014, 8), 'acero')
    for i in range(6):
        gp.pon(caja(.05, .02, .05, .003), 'luz_lima' if i != 2 else 'luz_ambar', m=mb @ M((-.4 + i * .08, -.36, 1.36)))
    gp.pon(caja(.4, .012, .09, .004), 'amarillo', m=mb @ M((.25, -.356, 1.36)))
    gp.pon(caja(1.3, .012, .05, .004), 'amarillo', m=mb @ M((0, -.356, .44)))
    gp.pon(tubo([(bx_ + .2, by_ + .7, .25), (bx_ + .3, by_ + 1.6, .1), (44, -29, .08)], .06, 8), 'naranja')
    gp.pon(tubo([tuple(mb @ Vector((.45, .1, 1.6))), tuple(mb @ Vector((.45, .1, 2.5)))], .02, 6), 'acero')
    gp.pon(esfera(.05, 10, 8), 'luz_roja', m=mb @ M((.45, .1, 2.52)))
    gp.vacio('hueco_bateria', tuple(mb @ Vector((0, -.42, 1.05))))

    # ------------------------------------------------ antena de comunicaciones (al noroeste): mástil de celosía y plato que gira
    ga = Grupo('antena', col['base'], (ORG[0] - 30, ORG[1] + 34, ORG[2]))
    H = 15.
    for k in range(3):
        a = math.tau * k / 3
        c0, c1 = Vector((math.cos(a) * 1.3, math.sin(a) * 1.3, -.2)), Vector((math.cos(a) * .35, math.sin(a) * .35, H))
        ga.pon(tubo([c0, c1], .06, 8), 'acero')
        ga.pon(cil(.4, .12, 10), 'gris', loc=(c0.x, c0.y, -.1))
        a2 = math.tau * (k + 1) / 3
        d0, d1 = Vector((math.cos(a2) * 1.3, math.sin(a2) * 1.3, -.2)), Vector((math.cos(a2) * .35, math.sin(a2) * .35, H))
        for j in range(10):
            ga.pon(barra(c0.lerp(c1, j / 10), d0.lerp(d1, (j + 1) / 10), .025, 5), 'aluminio')
            ga.pon(barra(c0.lerp(c1, (j + 1) / 10), d0.lerp(d1, (j + 1) / 10), .025, 5), 'aluminio')
    ga.pon(cil(.5, .5, 14, bisel=.05), 'gris', loc=(0, 0, H))
    ga.pon(cil(.03, 2.2, 6), 'aluminio', loc=(0, 0, H + 3.2))
    ga.pon(esfera(.12, 8, 6), 'luz_roja', loc=(0, 0, H + 5.45))
    pl = Grupo('antena_plato', col['base'], (0, 0, H + .5), 0, ga)
    pl.pon(cil(.12, 1.3, 10), 'acero')
    p = [(2.6 * i / 8, .75 * (i / 8) ** 2) for i in range(9)]
    pl.pon(torno(p + [(2.6, .78)] + [(q[0], q[1] + .03) for q in reversed(p[:-1])], 36), 'blanco_liso', m=M((0, .3, 1.9), (-62, 0, 0)))
    for k in range(3):
        a = math.tau * k / 3
        pl.pon(barra((math.cos(a) * 2.2, math.sin(a) * 2.2, .55), (0, 0, 1.7), .025, 5), 'aluminio', m=M((0, .3, 1.9), (-62, 0, 0)))
    pl.pon(cil(.14, .22, 10), 'gris', m=M((0, .3, 1.9), (-62, 0, 0)) @ Matrix.Translation((0, 0, 1.6)))

    # ------------------------------------------------ balizas del camino desde el alunizaje hasta la esclusa
    gb = Grupo('camino', col['base'], (0, 0, 0))
    ex, ez = cx, cz + 56.                                   # delante de la rampa (coordenadas del juego)
    pts = [(1.5, -9.), (3., -30.), (2., -60.), (0., -90.), (0., -112.), (ex, ez)]
    balizas = []
    for i in range(len(pts) - 1):
        a, b = Vector(pts[i]), Vector(pts[i + 1])
        n = max(1, int((b - a).length / 9))
        for j in range(n):
            c = a.lerp(b, j / n)
            t = (b - a).normalized()
            for s in (-1, 1):
                q = c + Vector((-t.y, t.x)) * s * 2.6
                zz = suelo(q.x, q.y)
                gb.pon(cil(.045, .75, 8), 'gris_claro', loc=(q.x, -q.y, zz - .1))
                gb.pon(cil(.07, .1, 10, bisel=.02), 'luz_cian' if s > 0 else 'luz_lima', loc=(q.x, -q.y, zz + .65))
                gb.pon(cil(.12, .04, 10), 'gris', loc=(q.x, -q.y, zz - .01))
                balizas.append((round(q.x, 2), round(q.y, 2)))

    tr = {'base': g.cierra(), 'base_comun': gc.cierra(), 'paneles': gp.cierra(), 'antena': ga.cierra(), 'camino': gb.cierra()}
    return tr


def saltador(g):
    """nave de salto de la base (decorado en la pista): cabina facetada, cuatro patas, depósitos esféricos y toberas"""
    r0 = random.Random(9)
    pts = [(-1.2, -1.5, 1.2), (1.2, -1.5, 1.2), (-1.5, 1.2, 1.2), (1.5, 1.2, 1.2), (-1.0, -1.9, 2.0), (1.0, -1.9, 2.0), (-1.3, 1.3, 2.9), (1.3, 1.3, 2.9), (-.9, -1.2, 3.1), (.9, -1.2, 3.1), (0, 1.9, 2.0)]
    g.pon(casco(pts), 'blanco')
    g.pon(malla([(-.85, -1.86, 2.1), (.85, -1.86, 2.1), (.78, -1.32, 3.0), (-.78, -1.32, 3.0)], [(0, 1, 2, 3)], liso=False), 'cristal_oscuro', loc=(0, -.03, .02))
    g.pon(caja(2.9, 2.9, .5, .1), 'gris', loc=(0, 0, 1.0))
    for k in range(4):
        a = math.tau * k / 4 + math.pi / 4
        d = Vector((math.cos(a), math.sin(a), 0))
        g.pon(tubo([d * 1.7 + Vector((0, 0, 1.2)), d * 3.0 + Vector((0, 0, .18))], [.09, .06], 10), 'aluminio')
        g.pon(barra(d * 1.2 + Vector((0, 0, 2.2)), d * 2.4 + Vector((0, 0, .7)), .04), 'aluminio')
        g.pon(torno([(0, 0), (.34, 0), (.4, .08), (.3, .1), (0, .1)], 16), 'oro', loc=(d.x * 3.0, d.y * 3.0, 0))
        g.pon(esfera(.62, 16, 10), 'oro' if k % 2 else 'plata', loc=(d.x * 1.75, d.y * 1.75, 1.75))
        g.pon(torno([(.1, 1.0), (.3, .55), (.27, .55), (.07, 1.0)][::-1], 14), 'oscuro', loc=(d.x * 1.1, d.y * 1.1, 0))
    g.pon(torno([(.2, 1.0), (.55, .42), (.5, .42), (.15, 1.0)][::-1], 20), 'oscuro')
    g.pon(cil(.03, 1.2, 6), 'aluminio', loc=(.8, .8, 2.9))
    g.pon(esfera(.07, 8, 5), 'luz_roja', loc=(.8, .8, 4.1))
    for s in (-1, 1):
        g.pon(caja(.1, .5, .1, .02), 'luz_lima', loc=(s * 1.42, -1.0, 2.0))
