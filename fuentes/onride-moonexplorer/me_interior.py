"""MOON EXPLORER · 02_Aterrizaje_Y_Base · la base por dentro: pasillos modulares, nudos, plaza, sala de energía, mirador y esclusa.
   Sigue el mismo PLANO que el exterior (me_base.SALAS / PASILLOS). Los invernaderos por dentro van en `base_comun` (se ven desde fuera).
   La luz interior se hornea al color de vértice con Cycles (hornea_luz): en el juego estas mallas no necesitan luces.
   Devuelve también el mapa de por dónde se puede andar (modelos.json → plano)."""
import me_cc0
import math
import random
import bpy
import numpy as np
from mathutils import Vector, Matrix
from me_util import Grupo, caja, cil, torno, tubo, barra, casco, prisma, poligono, placa, esfera, malla, M, hacia, uv_caja, monitor, butaca
from me_base import SALAS, PASILLOS, SUELO, puertas, tramo, marco, mata, hoja

R = math.radians
ALTO = 3.0
COLOR_SALA = {'plaza': 'cian', 'nudo': 'amarillo', 'energia': 'naranja', 'mirador': 'cian', 'esclusa': 'rojo', 'invernadero': 'lima'}
COLOR_DESTINO = {'invernadero': 'luz_lima', 'energia': 'luz_ambar', 'mirador': 'luz_cian', 'plaza': 'luz_blanca', 'nudo': 'luz_blanca', 'esclusa': 'luz_roja'}


def fino(perfil, paso=.7):
    """subdivide un perfil para que la luz horneada tenga dónde guardarse"""
    o = [perfil[0]]
    for a, b in zip(perfil, perfil[1:]):
        n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / paso + .5))
        for i in range(1, n + 1):
            o.append((a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n))
    return o


def tira(p0, p1, largo, centro=(0, 1.9), paso=.7):
    """banda entre dos puntos del perfil (x, z) extruida a lo largo de y (0…largo), mirando hacia `centro`"""
    ny = max(1, int(largo / paso))
    nx = max(1, int(math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / paso))
    V, C = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            t = i / nx
            V.append((p0[0] + (p1[0] - p0[0]) * t, largo * j / ny, p0[1] + (p1[1] - p0[1]) * t))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            C.append((a, a + 1, a + nx + 2, a + nx + 1))
    bm = malla(V, C)
    bm.faces.ensure_lookup_table()
    f = bm.faces[0]
    c = f.calc_center_median()
    if f.normal.dot(Vector((centro[0] - c.x, 0, centro[1] - c.z))) < 0:
        import bmesh
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
        bm.normal_update()
    L = bm.loops.layers.uv.verify()
    d = Vector((p1[0] - p0[0], p1[1] - p0[1]))
    for f in bm.faces:
        for l in f.loops:
            q = l.vert.co
            l[L].uv = (q.y, Vector((q.x - p0[0], q.z - p0[1])).dot(d.normalized()))
    return bm


# perfil interior del pasillo (x, z): suelo, zócalo inclinado, pared, chaflán y techo
PF = [(-1.15, SUELO), (1.15, SUELO), (1.55, SUELO + .5), (1.55, SUELO + 2.0), (.9, SUELO + 2.72), (-.9, SUELO + 2.72), (-1.55, SUELO + 2.0), (-1.55, SUELO + .5)]
PF_MAT = ['suelo', 'gris', 'pared', 'pared', 'blanco_liso', 'pared', 'pared', 'gris']


def modulo_pared(g, m, rnd, tipo, ancho):
    """un elemento de pared de pasillo (origen: pie de la pared, frente hacia −y)"""
    if tipo == 'monitor':
        g.pon(caja(1.0, .06, .66, .025, 2), 'oscuro', m=m @ M((0, -.02, 1.55)))
        g.pon(monitor(.92, .58, rnd.randrange(4)), 'monitor', m=m @ M((0, -.052, 1.55), (90, 0, 0)))
        g.pon(caja(.5, .1, .05, .02), 'gris_claro', m=m @ M((0, -.05, 1.12)))
        for i in range(3):
            g.pon(caja(.07, .02, .03, .005), ('luz_lima', 'luz_ambar', 'luz_cian')[i], m=m @ M((-.12 + i * .12, -.1, 1.12)))
    elif tipo == 'tubos':
        for j, (zz, rr, mt) in enumerate(((.72, .055, 'naranja'), (.92, .04, 'cian'), (1.08, .03, 'amarillo'))):
            g.pon(tubo([(-ancho / 2, -.02, zz + .1), (-ancho / 2 + .12, -.1, zz), (ancho / 2 - .12, -.1, zz), (ancho / 2, -.02, zz + .1)], rr, 8), mt, m=m)
            for sx in (-1, 1):
                g.pon(torno([(rr + .012, -.025), (rr + .025, -.012), (rr + .025, .012), (rr + .012, .025)], 10), 'acero', m=m @ M((sx * (ancho / 2 - .3), -.1, zz), (0, 90, 0)))
        g.pon(cil(.025, .14, 8), 'acero', m=m @ M((0, -.1, .72), (90, 0, 0)))                    # válvula con volante
        g.pon(torno([(.1, -.012), (.115, 0), (.1, .012), (.085, 0)], 16), 'rojo', m=m @ M((0, -.25, .72), (90, 0, 0)))
        for k in range(3):
            a = math.tau * k / 3
            g.pon(barra((0, 0, 0), (math.cos(a) * .1, math.sin(a) * .1, 0), .01, 5), 'rojo', m=m @ M((0, -.25, .72), (90, 0, 0)))
        g.pon(caja(.32, .05, .22, .02), 'gris_claro', m=m @ M((.45, -.03, 1.5)))
        g.pon(cil(.07, .02, 14), 'blanco_liso', m=m @ M((.45, -.056, 1.5), (90, 0, 0)))            # manómetro
        g.pon(barra((0, 0, .022), (.04, .03, .022), .006, 4), 'rojo', m=m @ M((.45, -.056, 1.5), (90, 0, 0)))
    elif tipo == 'taquillas':
        n = max(2, int(ancho / .52))
        for i in range(n):
            xx = (i - (n - 1) / 2) * .52
            g.pon(caja(.48, .16, 1.34, .04, 2), ('cian', 'blanco_liso', 'naranja', 'blanco_liso', 'lima')[(i + rnd.randrange(5)) % 5], m=m @ M((xx, -.05, 1.24)))
            g.pon(caja(.03, .03, .22, .01), 'acero', m=m @ M((xx + .16, -.145, 1.2)))
            g.pon(caja(.2, .012, .05, .004), 'oscuro', m=m @ M((xx - .05, -.134, 1.72)))
            g.pon(caja(.05, .012, .03, .004), 'luz_lima' if rnd.random() > .3 else 'luz_ambar', m=m @ M((xx + .16, -.134, 1.72)))
        g.pon(caja(n * .52 + .06, .2, .05, .02), 'gris', m=m @ M((0, -.05, .54)))
    elif tipo == 'jardin':
        g.pon(caja(ancho, .3, .26, .05, 2), 'blanco_liso', m=m @ M((0, -.13, .95)))
        g.pon(caja(ancho - .08, .22, .02, 0), 'tierra', m=m @ M((0, -.13, 1.075)))
        for i in range(int(ancho / .3)):
            mata(g, rnd, tuple(m @ Vector((-ancho / 2 + .18 + i * .3, -.13, 1.08))), rnd.uniform(.17, .24), rnd.uniform(.1, .16), 8)
        g.pon(caja(ancho - .1, .1, .04, .015), 'gris_claro', m=m @ M((0, -.1, 1.86)))
        g.pon(caja(ancho - .2, .06, .012, 0), 'luz_cultivo', m=m @ M((0, -.1, 1.835)))
        g.pon(tubo([(ancho / 2 - .1, -.05, .5), (ancho / 2 - .1, -.05, .82)], .02, 6), 'cian', m=m)
    else:                                                        # ojo de buey ciego con tapa blindada y pasamanos
        g.pon(torno([(.33, 0), (.4, 0), (.42, .03), (.4, .06), (.33, .06)], 24), 'acero', m=m @ M((0, 0, 1.45), (90, 0, 0)))
        g.pon(torno([(0, .035), (.2, .05), (.33, .035)][::-1], 24), 'cristal_oscuro', m=m @ M((0, 0, 1.45), (90, 0, 0)))
        for k in range(8):
            a = math.tau * k / 8
            g.pon(cil(.022, .02, 6), 'gris_claro', m=m @ M((math.cos(a) * .37, -.06, 1.45 + math.sin(a) * .37), (90, 0, 0)))
        g.pon(tubo([(-.5, 0, .95), (-.5, -.1, .98), (.5, -.1, .98), (.5, 0, .95)], .022, 8), 'amarillo', m=m)


def pasillo(g, a, b, rnd):
    p0, p1, d = tramo(a, b, -.05)
    L = (p1 - p0).length
    Mc = Matrix.Translation((p0.x, p0.y, 0)) @ Matrix.Rotation(math.atan2(d.y, d.x) - math.pi / 2, 4, 'Z')
    for i in range(8):
        g.pon(tira(PF[i], PF[(i + 1) % 8], L), PF_MAT[i], m=Mc)
    n = max(1, int(L / 2.4))
    for i in range(n + 1):
        yy = min(max(L * i / n, .08), L - .08)
        for k in range(1, 8):                                   # cuaderna
            q0, q1 = Vector((PF[k][0], PF[k][1])), Vector((PF[(k + 1) % 8][0], PF[(k + 1) % 8][1]))
            mid, lg = (q0 + q1) / 2, (q1 - q0).length
            ang = math.degrees(math.atan2(q1.y - q0.y, q1.x - q0.x))
            g.pon(caja(lg + .06, .14, .1, .02), 'gris_claro', m=Mc @ M((mid.x * .975, yy, 1.9 + (mid.y - 1.9) * .975), (0, -ang, 0)))
        if i < n:
            ym = L * (i + .5) / n
            g.pon(caja(.5, min(1.5, L / n - .5), .05, .01), 'luz_blanca', m=Mc @ M((0, ym, SUELO + 2.70)))
            if L / n > 1.6:                                      # cada tramo lleva algo distinto en una pared: así ningún pasillo es igual a otro
                s = 1 if (i + int(rnd.random() * 2)) % 2 else -1
                Mw = Mc @ M((s * 1.55, ym, SUELO), (0, 0, -90 * s))      # en la pared, con el frente (−y) hacia el pasillo
                modulo_pared(g, Mw, rnd, rnd.choice(('monitor', 'tubos', 'taquillas', 'jardin', 'ojo', 'monitor', 'jardin')), min(1.7, L / n - .5))
    dest = COLOR_DESTINO[SALAS[b][3]], COLOR_DESTINO[SALAS[a][3]]
    for s, mt in ((1, dest[0]), (-1, dest[1])):                   # líneas guía en el suelo: a la derecha, el color de adonde vas
        g.pon(caja(.05, L - .3, .02, 0), mt, m=Mc @ M((s * 1.08, L / 2, SUELO + .012)))
        g.pon(tubo([(s * 1.5, .15, SUELO + 1.05), (s * 1.5, L - .15, SUELO + 1.05)], .022, 6), 'acero', m=Mc)
        g.pon(tubo([(s * 1.28, 0, SUELO + 2.46), (s * 1.28, L, SUELO + 2.46)], .05, 6), 'naranja' if s > 0 else 'cian', m=Mc)
    return {'a': [round(p0.x, 2), round(p0.y, 2)], 'b': [round(p1.x, 2), round(p1.y, 2)], 'ancho': 1.0}


def sala(g, nombre, rnd, techo_hueco=0., sector=None):
    """suelo, muro entre puertas, techo en cúpula y portales. sector = (a0, a1) grados donde NO hay muro ni techo (cristalera)"""
    x, y, r, tipo = SALAS[nombre]
    ps = puertas(nombre)
    g.pon(torno(fino([(0, SUELO), (r + .1, SUELO)]), 40), 'suelo', loc=(x, y, 0))
    if r > 5:                                              # guía de luz embutida en el suelo y zócalo oscuro al pie del muro
        g.pon(torno([(r * .74, SUELO + .004), (r * .74 + .07, SUELO + .004)], 48), 'luz_cian', loc=(x, y, 0))
        g.pon(torno([(r - .55, SUELO + .003), (r + .05, SUELO + .003)], 48), 'oscuro', loc=(x, y, 0))
    da = math.asin(1.72 / r)
    cortes = [(p - da, p + da) for p in ps]
    if sector:
        cortes.append((R(sector[0]), R(sector[1])))
    cortes.sort()
    arcos = []
    for i, c in enumerate(cortes):
        a0 = c[1]
        a1 = cortes[(i + 1) % len(cortes)][0]
        while a1 <= a0:
            a1 += math.tau
        if a1 - a0 > .02:
            arcos.append((a0, a1))
    h_tope = ALTO + r * .34
    cup = [(r * math.cos(R(90 * i / 8)), SUELO + ALTO + r * .34 * math.sin(R(90 * i / 8))) for i in range(9)]
    if techo_hueco:
        cup = [c for c in cup if c[0] > techo_hueco] + [(techo_hueco, SUELO + ALTO + r * .34 * math.sqrt(max(0, 1 - (techo_hueco / r) ** 2)))]
    for a0, a1 in arcos:
        seg = max(2, int((a1 - a0) * r / .7))
        g.pon(torno(fino([(r, SUELO), (r, SUELO + .85)]), seg, arco=(a0, a1)), 'gris', loc=(x, y, 0), gira_caras=True)
        g.pon(torno(fino([(r, SUELO + .85), (r, SUELO + ALTO)]), seg, arco=(a0, a1)), 'pared', loc=(x, y, 0), gira_caras=True)
        g.pon(torno([(r - .04, SUELO + .85), (r - .09, SUELO + .9), (r - .04, SUELO + .95)], seg, arco=(a0, a1)), 'gris_claro', loc=(x, y, 0), gira_caras=True)
        g.pon(torno([(r - .025, SUELO + 1.02), (r - .025, SUELO + 1.3)], seg, arco=(a0, a1)), COLOR_SALA[tipo], loc=(x, y, 0), gira_caras=True)       # franja de color: cada sala tiene el suyo
        g.pon(torno([(r - .025, SUELO + 1.36), (r - .025, SUELO + 1.41)], seg, arco=(a0, a1)), COLOR_SALA[tipo], loc=(x, y, 0), gira_caras=True)
        g.pon(torno([(r - .03, SUELO + ALTO - .22), (r - .1, SUELO + ALTO - .18), (r - .1, SUELO + ALTO - .1)], seg, arco=(a0 + .03, a1 - .03)), 'luz_calida', loc=(x, y, 0), gira_caras=True)
        # costillas: pilastra en el muro cada 2,6 m y nervio que sube por la cúpula hasta el aro del techo
        nc = max(1, int((a1 - a0) * r / 2.6))
        for i in range(nc + 1):
            a = a0 + .06 + (a1 - a0 - .12) * i / nc
            Mc = Matrix.Translation((x, y, SUELO)) @ Matrix.Rotation(a - math.pi / 2, 4, 'Z')
            g.pon(caja(.26, .16, ALTO, .03), 'gris', m=Mc @ Matrix.Translation((0, r - .08, ALTO / 2)))
            g.pon(caja(.3, .2, .12, .02), 'acero', m=Mc @ Matrix.Translation((0, r - .1, .06)))
            g.pon(caja(.06, .02, ALTO - 1.9, 0), 'luz_calida', m=Mc @ Matrix.Translation((0, r - .165, 1.6 + (ALTO - 1.9) / 2)))
            if not sector:
                g.pon(tubo([(math.cos(a) * (c[0] - .07), math.sin(a) * (c[0] - .07), c[1] - .05) for c in cup], .07, 6), 'gris', loc=(x, y, 0))
    if sector:
        b0, b1 = R(sector[1]), R(sector[0]) + math.tau
        g.pon(torno(fino(cup, .8), 40, arco=(b0 - .01, b1 + .01)), 'blanco_liso', loc=(x, y, 0), gira_caras=True)
    else:
        g.pon(torno(fino(cup, .8), 48), 'blanco_liso', loc=(x, y, 0), gira_caras=True)
        # dintel sobre cada puerta (el muro sube hasta el techo)
    for p in ps:
        q = SALAS[[b if a == nombre else a for a, b in PASILLOS if nombre in (a, b) and abs(math.atan2(SALAS[b if a == nombre else a][1] - y, SALAS[b if a == nombre else a][0] - x) - p) < 1e-6][0]]
        Mp = Matrix.Translation((x, y, SUELO)) @ Matrix.Rotation(p - math.pi / 2, 4, 'Z') @ Matrix.Translation((0, r - .02, 0))
        for pz, lc in marco(3.5, 2.95, .55, .32):
            g.pon(pz, 'gris_claro', m=Mp @ Matrix.Translation(lc))
        g.pon(caja(3.5, .2, ALTO - 2.9 + .5, .02), 'pared', m=Mp @ Matrix.Translation((0, .12, 2.95 + (ALTO - 2.9) / 2 + .1)))
        y0 = r * math.cos(da) - (r - .02) - .12            # jambas: cierran la rendija entre el final del muro curvo y el portal plano
        for sx in (-1, 1):
            g.pon(caja(.14, .3 - y0, ALTO + .4, .01), 'gris_claro', m=Mp @ Matrix.Translation((sx * 1.79, (y0 + .3) / 2, (ALTO + .4) / 2)))
        g.pon(caja(3.72, .3 - y0, .14, .01), 'gris_claro', m=Mp @ Matrix.Translation((0, (y0 + .3) / 2, ALTO + .33)))
        g.pon(caja(1.6, .06, .12, .01), COLOR_DESTINO[q[3]], m=Mp @ Matrix.Translation((0, -.3, 2.72)))
    return x, y, r, cup[-1][1]


def banco(g, m, largo=1.8):
    """banco mullido sobre zócalo retranqueado con luz rasante"""
    g.pon(caja(largo, .5, .12, .05, 2), 'cian', m=m @ M((0, 0, .47)))
    g.pon(caja(largo - .04, .5, .05, .02, 2), 'blanco_liso', m=m @ M((0, 0, .39)))
    g.pon(caja(largo - .3, .36, .36, .03), 'gris', m=m @ M((0, .02, .18)))
    g.pon(caja(largo - .2, .03, .025, 0), 'luz_cian', m=m @ M((0, -.2, .35)))
    for s in (-1, 1):
        g.pon(tubo([(s * (largo / 2 - .06), .22, .5), (s * (largo / 2 - .06), .26, .82), (s * (largo / 2 - .3), .26, .86)], .025, 8), 'acero', m=m)
    g.pon(tubo([(-largo / 2 + .3, .26, .86), (largo / 2 - .3, .26, .86)], .04, 8), 'cian', m=m)


def consola(g, m, ancho=1.3, mt='pantalla', k=0):
    """puesto de trabajo: peana estrecha, tablero inclinado con teclas iluminadas y pantalla curva con contenido dibujado"""
    g.pon(caja(ancho * .55, .34, .74, .06, 2), 'gris_claro', m=m @ M((0, .08, .37)))
    g.pon(caja(ancho * .62, .4, .06, .02), 'gris', m=m @ M((0, .08, .03)))
    g.pon(caja(ancho, .62, .07, .03, 2), 'blanco_liso', m=m @ M((0, -.06, .82), (12, 0, 0)))
    g.pon(caja(ancho - .1, .5, .012, .004), 'oscuro', m=m @ M((0, -.08, .862), (12, 0, 0)))
    for j in range(3):                                           # teclas: tres filas
        for i in range(int((ancho - .3) / .085)):
            g.pon(caja(.06, .055, .014, 0), ('luz_cian', 'gris_claro', 'gris_claro', 'luz_lima', 'gris_claro', 'luz_ambar')[(i * 5 + j * 2) % 6] if (i + j) % 4 == 0 else 'gris_claro',
                  m=m @ M((0, -.08, .87), (12, 0, 0)) @ M((-ancho / 2 + .19 + i * .085, -.14 + j * .085, 0)))
    g.pon(cil(.05, .03, 12), 'acero', m=m @ M((0, -.08, .87), (12, 0, 0)) @ M((ancho / 2 - .12, .14, 0)))
    g.pon(esfera(.035, 12, 8), 'naranja', m=m @ M((0, -.08, .87), (12, 0, 0)) @ M((ancho / 2 - .12, .14, .05)))
    # pantalla curva sobre un cuello
    g.pon(tubo([(0, .2, .84), (0, .26, 1.0), (0, .25, 1.08)], .04, 8), 'acero', m=m)
    rc = 1.5
    da = (ancho - .06) / rc / 2
    Mp = m @ M((0, .27, 1.36), (-9, 0, 0)) @ M((0, -rc, 0))
    g.pon(torno([(rc + .035, -.32), (rc + .035, .32), (rc, .34), (rc - .012, .32), (rc - .012, -.32), (rc, -.34)], 10, arco=(math.pi / 2 - da, math.pi / 2 + da), cierre=[]), 'oscuro', m=Mp)
    bm = torno([(rc - .014, -.29), (rc - .014, .29)], 10, arco=(math.pi / 2 - da + .02, math.pi / 2 + da - .02))
    L = bm.loops.layers.uv.verify()                              # uv al cuadrante k de la textura de monitores (la cara mira al eje: la u va al revés)
    for f in bm.faces:
        for l in f.loops:
            c = l.vert.co
            u = 1 - (math.atan2(c.y, c.x) - (math.pi / 2 - da + .02)) / (2 * da - .04)
            v = (c.z + .29) / .58
            l[L].uv = ((u * .96 + .02 + k % 2) / 2, (v * .96 + .02 + k // 2) / 2)
    g.pon(bm, 'monitor', m=Mp, gira_caras=True)
    g.pon(caja(ancho * .5, .02, .012, 0), 'luz_cian', m=m @ M((0, -.36, .775), (12, 0, 0)))


def traje(g, m):
    """traje de paseo colgado en su percha: torso, casco con visor dorado, mochila"""
    g.pon(caja(.5, .3, .62, .1), 'blanco_liso', m=m @ M((0, 0, 1.25)))
    g.pon(esfera(.2, 16, 10), 'blanco_liso', m=m @ M((0, 0, 1.75)))
    g.pon(esfera(.17, 14, 8, -50, 50), 'visor_oro', m=m @ M((0, -.07, 1.75), (0, 90, 90)))
    g.pon(caja(.42, .2, .55, .06), 'gris_claro', m=m @ M((0, .22, 1.3)))
    for s in (-1, 1):
        g.pon(tubo([(s * .28, 0, 1.5), (s * .36, 0, 1.2), (s * .36, -.03, .92)], .075, 8), 'blanco_liso', m=m)
        g.pon(tubo([(s * .13, 0, .95), (s * .14, 0, .5), (s * .14, -.02, .1)], .09, 8), 'blanco_liso', m=m)
        g.pon(caja(.15, .28, .1, .04), 'gris', m=m @ M((s * .14, -.05, .05)))
        g.pon(caja(.52, .02, .05, .005), 'lima', m=m @ M((0, -.155, 1.1 + s * .12)))


def interior(col, suelo, lugares):
    cx, cz = lugares['base']
    ORG = (cx, -cz, suelo(cx, cz))
    rnd = random.Random(33)
    g = Grupo('interior', col['base'], ORG)
    plano = {'salas': {}, 'pasillos': [], 'obstaculos': [], 'suelo': SUELO}
    for a, b in PASILLOS:
        plano['pasillos'].append(pasillo(g, a, b, rnd))

    for nombre, (x, y, r, tipo) in SALAS.items():
        plano['salas'][nombre] = {'x': x, 'y': y, 'r': r, 'tipo': tipo}
        ps = puertas(nombre)
        libre = lambda a, margen=.5: all(abs((a - p + math.pi) % math.tau - math.pi) > margen for p in ps)      # noqa: E731

        def atr(modelo, a, dist, lado=0., giro=0., obst=0., z=0., x=x, y=y, r=r, **kw):
            """atrezo real (CC0) contra el muro de la sala: en el ángulo a, a `dist` del muro, corrido `lado` a lo largo y girado `giro`"""
            m = Matrix.Translation((x, y, SUELO + z)) @ Matrix.Rotation(a - math.pi / 2, 4, 'Z') @ Matrix.Translation((lado, r - dist, 0)) @ Matrix.Rotation(giro, 4, 'Z')
            if me_cc0.pon(g, modelo, m=m, **kw) and obst:
                q = m @ Vector((0, 0, 0))
                plano['obstaculos'].append([round(q.x, 2), round(q.y, 2), obst])
        if tipo == 'nudo':
            sala(g, nombre, rnd)
            g.pon(cil(.55, ALTO + r * .34, 20), 'gris_claro', loc=(x, y, SUELO))
            g.pon(torno([(.57, 1.2), (.62, 1.25), (.62, 1.75), (.57, 1.8)], 20), 'oscuro', loc=(x, y, SUELO))
            for k in range(4):
                g.pon(monitor(.62, .44, k), 'monitor', m=Matrix.Translation((x, y, SUELO + 1.5)) @ Matrix.Rotation(math.tau * k / 4 + .4, 4, 'Z') @ M((0, -.632, 0), (90, 0, 0)))
            for zz in (1.1, 1.9):
                g.pon(torno([(.58, zz), (.64, zz), (.64, zz + .05), (.58, zz + .05)], 20), 'luz_cian', loc=(x, y, SUELO))
            g.pon(torno([(.9, .0), (.9, .42), (.6, .42)], 20), 'gris', loc=(x, y, SUELO))
            plano['obstaculos'].append([x, y, 1.15])
            for k in range(8):
                a = math.tau * k / 8 + .2
                if libre(a, .62):
                    m = Matrix.Translation((x, y, SUELO)) @ Matrix.Rotation(a - math.pi / 2, 4, 'Z') @ Matrix.Translation((0, r - .45, 0))
                    if k % 2:
                        banco(g, m, 1.5)
                    elif me_cc0.hay('potted_plant_02'):
                        atr('potted_plant_02', a, .5, giro=k * 1.3, alto=1.25, parte=[1, 2], tris=2000, doble=True)
                    else:
                        g.pon(cil(.4, .5, 16, bisel=.04), 'gris_claro', m=m)
                        mata(g, rnd, tuple(m @ Vector((0, 0, .5))), .5, .35, 14)
        elif tipo == 'plaza':
            sala(g, nombre, rnd, techo_hueco=2.3)
            # jardinera central con un árbol joven y banco corrido
            g.pon(torno([(2.6, 0), (2.6, .5), (2.45, .55), (2.2, .55), (2.2, .4)], 36), 'gris_claro', loc=(x, y, SUELO))
            g.pon(torno([(0, .42), (2.2, .42)], 24), 'tierra', loc=(x, y, SUELO))
            g.pon(torno([(3.0, 0), (3.0, .42), (2.62, .42)], 36), 'cian', loc=(x, y, SUELO))
            g.pon(torno([(2.98, .03), (3.02, .03), (3.02, .07), (2.98, .07)], 36), 'luz_cian', loc=(x, y, SUELO))
            plano['obstaculos'].append([x, y, 3.3])
            if me_cc0.hay('pachira_aquatica_01'):          # árbol real (CC0): tronco trenzado y copa de hojas
                me_cc0.pon(g, 'pachira_aquatica_01', loc=(x, y, SUELO + .4), rot_z=.6, alto=4.3, parte=[6, 7], tris=9000, doble=True)
            else:
                # árbol joven: tronco con raíces a la vista, ramas curvas y copa de ramilletes de hojas
                tr = [(0, 0, .38), (.05, .02, .8), (.07, .05, 1.3), (-.02, .08, 1.9), (.03, .02, 2.5), (.0, -.03, 3.0)]
                g.pon(tubo(tr, [.17, .13, .11, .09, .065, .03], 12), 'corteza', loc=(x, y, SUELO))
                for i in range(5):
                    a = i * 1.257 + .3
                    g.pon(tubo([(math.cos(a) * .1, math.sin(a) * .1, .62), (math.cos(a) * .2, math.sin(a) * .2, .47), (math.cos(a) * .42, math.sin(a) * .42, .4)], [.06, .05, .02], 8), 'corteza', loc=(x, y, SUELO))
                for i in range(11):
                    a, zz = i * 2.4, 1.45 + (i % 5) * .32
                    al = 1.15 - (i % 5) * .15
                    e = Vector((math.cos(a) * al, math.sin(a) * al, zz + .55))
                    mid = Vector((math.cos(a) * al * .5, math.sin(a) * al * .5, zz + .12))
                    g.pon(tubo([(tr[2][0], tr[2][1], zz - .15), mid, e], [.05, .035, .012], 7), 'corteza', loc=(x, y, SUELO))
                    for dx, dy, dz, rr in ((0, 0, 0, .66), (.28, .1, -.18, .5), (-.2, -.22, .12, .48)):
                        mata(g, rnd, (x + e.x + dx, y + e.y + dy, SUELO + e.z + dz), rr, .26, 9)
                mata(g, rnd, (x, y, SUELO + 3.1), .7, .3, 12)
            for i in range(14):
                a = i * 2.4
                mata(g, rnd, (x + math.cos(a) * rnd.uniform(.7, 1.9), y + math.sin(a) * rnd.uniform(.7, 1.9), SUELO + .42), rnd.uniform(.25, .4), .2, 9)
            # consolas, percha de trajes y globo de la Luna
            for k in range(12):
                a = math.tau * k / 12 + .15
                if not libre(a, .42):
                    continue
                m = Matrix.Translation((x, y, SUELO)) @ Matrix.Rotation(a - math.pi / 2, 4, 'Z') @ Matrix.Translation((0, r - .6, 0))
                if k % 3 == 0:
                    consola(g, m, k=k // 3)
                elif k % 3 == 1:
                    traje(g, m @ M((0, .1, 0), (0, 0, 180)))
                    g.pon(caja(.9, .1, 2.1, .03), 'gris_claro', m=m @ M((0, .42, 1.05)))
                    g.pon(caja(.7, .02, .05, 0), 'luz_lima', m=m @ M((0, .36, 2.05)))
                elif me_cc0.hay('Sofa_01'):
                    atr('Sofa_01', a, .75, alto=.8, tris=1800, obst=.9)
                else:
                    banco(g, m, 1.8)
                a2 = a + math.tau / 24
                if k % 2 == 0 and libre(a2, .42):
                    atr('potted_plant_02', a2, .5, giro=k * 1.3, alto=1.35, parte=[1, 2], tris=2000, doble=True)
            gx, gy = x + 5.6, y + 2.2
            g.pon(cil(.7, .75, 20, bisel=.05), 'gris_claro', loc=(gx, gy, SUELO))
            g.pon(torno([(.6, .76), (.72, .76), (.72, .8), (.6, .8)], 20), 'luz_cian', loc=(gx, gy, SUELO))
            g.pon(esfera(.5, 24, 14), 'regolito', loc=(gx, gy, SUELO + 1.5))
            g.pon(torno([(.64, -.015), (.66, -.015), (.66, .015), (.64, .015)], 28), 'luz_cian', m=M((gx, gy, SUELO + 1.5), (24, 0, 0)))
            plano['obstaculos'].append([gx, gy, 1.0])
            # aro de luz del techo
            g.pon(torno([(5.2, 0), (5.5, 0), (5.5, .06), (5.2, .06)], 40), 'luz_blanca', loc=(x, y, SUELO + ALTO + r * .34 * math.sqrt(1 - .26) - .12))
        elif tipo == 'energia':
            sala(g, nombre, rnd)
            # volante de inercia central tras su cristal: rotor de discos con bobinas de cobre, carcasas con tornillos y conductos al techo
            g.pon(torno([(1.32, 0), (1.32, .2), (1.24, .3), (0, .3)], 32), 'gris', loc=(x, y, SUELO))
            g.pon(torno([(1.34, .08), (1.37, .08), (1.37, .14), (1.34, .14)], 32), 'luz_cian', loc=(x, y, SUELO))
            g.pon(cil(.16, 2.3, 16), 'acero', loc=(x, y, SUELO + .3))
            for j in range(5):
                zz = .5 + j * .42
                g.pon(torno([(.2, zz), (.78, zz), (.84, zz + .04), (.84, zz + .14), (.78, zz + .18), (.2, zz + .18)], 28), 'acero' if j % 2 else 'aluminio', loc=(x, y, SUELO))
                g.pon(torno([(.845, zz + .06), (.865, zz + .06), (.865, zz + .12), (.845, zz + .12)], 28), 'luz_cian', loc=(x, y, SUELO))
                if j < 4:
                    g.pon(torno([(.3, zz + .2), (.52, zz + .2), (.56, zz + .24), (.56, zz + .36), (.52, zz + .4), (.3, zz + .4)], 22), 'laton', loc=(x, y, SUELO))
            g.pon(torno([(1.15, .3), (1.15, 2.6)], 32), 'cristal', loc=(x, y, SUELO))
            for k in range(6):
                a = math.tau * k / 6
                g.pon(cil(.045, 2.3, 8), 'gris_claro', loc=(x + math.cos(a) * 1.2, y + math.sin(a) * 1.2, SUELO + .3))
            g.pon(torno([(0, 2.6), (1.24, 2.6), (1.32, 2.7), (1.32, 2.95), (1.1, 3.1), (0, 3.1)][::-1], 32), 'gris', loc=(x, y, SUELO))
            for k in range(12):
                a = math.tau * k / 12
                g.pon(cil(.035, .03, 6), 'acero', loc=(x + math.cos(a) * 1.28, y + math.sin(a) * 1.28, SUELO + .3))
                g.pon(cil(.03, .025, 6), 'acero', m=M((x + math.cos(a) * 1.325, y + math.sin(a) * 1.325, SUELO + 2.83), (0, 90, math.degrees(a))))
            g.pon(cil(.4, ALTO + r * .34 - 3.1, 16), 'gris_claro', loc=(x, y, SUELO + 3.1))
            for k in range(3):
                a = math.tau * k / 3 + .5
                g.pon(tubo([(math.cos(a) * .9, math.sin(a) * .9, 3.05), (math.cos(a) * 1.0, math.sin(a) * 1.0, 3.6), (math.cos(a) * .5, math.sin(a) * .5, ALTO + r * .34 - .5)], .07, 8), ('naranja', 'cian', 'amarillo')[k], loc=(x, y, SUELO))
            g.pon(torno([(1.9, .005), (2.1, .005)], 32), 'amarillo', loc=(x, y, SUELO))
            for k in range(24):
                if k % 2:
                    g.pon(torno([(1.92, .008), (2.08, .008)], 2, arco=(math.tau * k / 24, math.tau * (k + 1) / 24)), 'oscuro', loc=(x, y, SUELO))
            plano['obstaculos'].append([x, y, 1.7])
            # armarios de baterías contra el muro; uno tiene un hueco libre: ahí se acopla la batería de la misión
            n = 16
            hueco = None
            for k in range(n):
                a = math.tau * k / n + .1
                if not libre(a, .5):
                    continue
                m = Matrix.Translation((x, y, SUELO)) @ Matrix.Rotation(a - math.pi / 2, 4, 'Z') @ Matrix.Translation((0, r - .42, 0))
                g.pon(caja(1.15, .6, 2.3, .04), 'oscuro', m=m @ M((0, 0, 1.15)))
                for j in range(4):
                    libre_aqui = hueco is None and j == 1 and k >= 5
                    if libre_aqui:
                        hueco = m @ Vector((0, -.2, .35 + j * .52 + .21))
                        g.pon(caja(.95, .06, .44, .01), 'oscuro', m=m @ M((0, -.1, .35 + j * .52 + .21)))
                        for pz, lc in marco(.99, .48, .05, .04, .005):
                            g.pon(pz, 'luz_ambar', m=m @ M((0, -.31, .35 + j * .52 - .03)) @ Matrix.Translation(lc))
                        continue
                    g.pon(caja(.95, .1, .44, .02), 'gris', m=m @ M((0, -.28, .35 + j * .52 + .21)))
                    g.pon(caja(.3, .02, .05, .005), 'acero', m=m @ M((0, -.34, .35 + j * .52 + .21)))
                    for i in range(5):
                        g.pon(caja(.05, .02, .05, .003), 'luz_lima' if rnd.random() > .12 else 'luz_ambar', m=m @ M((-.36 + i * .07, -.335, .35 + j * .52 + .36)))
            g.vacio('hueco_bateria', tuple(hueco))
            m = Matrix.Translation((x, y, SUELO)) @ Matrix.Rotation(ps[0] + .75 - math.pi / 2, 4, 'Z') @ Matrix.Translation((0, 2.6, 0))
            consola(g, m @ M((0, 0, 0), (0, 0, 180)), 1.2, k=2)
            plano['obstaculos'].append([round((m @ Vector((0, 0, 0))).x, 2), round((m @ Vector((0, 0, 0))).y, 2), .8])
            g.vacio('consola_energia', tuple(m @ Vector((0, 0, SUELO + 1))))
            # carro de herramientas y carro de carga con cajas junto a los armarios
            for a, modelo, kw in ((math.tau * 2.5 / n + .1, 'tool_cart', dict(alto=.96, tris=3200)), (math.tau * 10.5 / n + .1, 'industrial_storage_cart', dict(alto=1.38, tris=3200))):
                if libre(a, .5):
                    atr(modelo, a, 1.45, giro=.25, obst=.85, **kw)
        elif tipo == 'mirador':
            sala(g, nombre, rnd, sector=(8, 172))
            # antepecho bajo la cristalera, tarima escalonada, consolas en arco y butacas mirando a la Tierra
            g.pon(torno(fino([(r, SUELO), (r, SUELO + .78)]), 30, arco=(R(8), R(172))), 'gris', loc=(x, y, 0), gira_caras=True)
            g.pon(torno([(r - .22, SUELO + .78), (r + .25, SUELO + .78)], 30, arco=(R(8), R(172))), 'gris_claro', loc=(x, y, 0))
            g.pon(torno([(r - .22, SUELO + .78), (r - .22, SUELO + .7), (r, SUELO + .7)], 30, arco=(R(8), R(172))), 'luz_cian', loc=(x, y, 0), gira_caras=True)
            g.pon(torno([(r - .2, SUELO + .22), (r - 2.6, SUELO + .22), (r - 2.6, SUELO)], 30, arco=(R(18), R(162))), 'suelo', loc=(x, y, 0))
            for k in range(5):
                a = R(40 + 25 * k)
                m = Matrix.Translation((x, y, SUELO + .22)) @ Matrix.Rotation(a - math.pi / 2, 4, 'Z') @ Matrix.Translation((0, r - 1.0, 0))
                consola(g, m, 1.25, k=(1, 3, 0, 2, 1)[k])
                ms = Matrix.Translation((x, y, SUELO + .22)) @ Matrix.Rotation(a - math.pi / 2, 4, 'Z') @ Matrix.Translation((0, r - 2.0, 0))
                butaca(g, ms)
            plano['arco_mirador'] = [x, y, r - 2.6]
            # telescopio y mesa del mapa
            tx, ty = x - 3.6, y - 3.2
            for k in range(3):
                a = math.tau * k / 3
                g.pon(barra((tx + math.cos(a) * .5, ty + math.sin(a) * .5, SUELO), (tx, ty, SUELO + 1.2), .025), 'acero')
            g.pon(tubo([(tx - .25, ty - .55, SUELO + 1.15), (tx + .2, ty + .45, SUELO + 1.6)], [.07, .11], 12), 'blanco_liso')
            plano['obstaculos'].append([tx, ty, .75])
            mx, my = x + 3.4, y - 3.0
            g.pon(cil(1.0, .8, 24, bisel=.05), 'gris_claro', loc=(mx, my, SUELO))
            g.pon(cil(.9, .02, 24), 'oscuro', loc=(mx, my, SUELO + .8))
            g.pon(monitor(1.2, 1.2, 1), 'monitor', loc=(mx, my, SUELO + .824))
            g.pon(torno([(.92, .8), (1.0, .8), (1.0, .84), (.92, .84)], 24), 'luz_cian', loc=(mx, my, SUELO))
            plano['obstaculos'].append([mx, my, 1.3])
            # dos rincones de descanso mirando a la cristalera: sofá y planta
            for sx in (-1, 1):
                if me_cc0.pon(g, 'Sofa_01', loc=(x + sx * 5.3, y - .7, SUELO), rot_z=math.pi - sx * .35, alto=.8, tris=1800):
                    plano['obstaculos'].append([x + sx * 5.3, y - .7, 1.0])
                    me_cc0.pon(g, 'potted_plant_02', loc=(x + sx * 6.7, y - 1.1, SUELO), rot_z=sx * 1.1, alto=1.3, parte=[1, 2], tris=2000, doble=True)
            # pared del fondo: estantería con cajas, sofá y plantas
            for i, gr in enumerate((196, 224, 252, 288, 316, 344)):
                a = R(gr)
                if not libre(a, .55):
                    continue
                if i in (0, 5):
                    atr('potted_plant_02', a, .55, giro=i * 1.3, alto=1.4, parte=[1, 2], tris=2000, doble=True)
                elif i in (1, 4):
                    atr('steel_frame_shelves_01', a, .5, alto=2.0, obst=.8)
                    for j in range(3):
                        atr('plastic_crate_02', a, .5, lado=1.0, giro=.1 * j, z=.25 * j, alto=.25, tris=500)
                else:
                    atr('Sofa_01', a, .75, alto=.8, tris=1800, obst=.9)
        elif tipo == 'esclusa':
            # cámara rectangular: taquillas con trajes, bancos y las dos puertas
            w, d0, d1 = 3.0, -3.55, r
            for (q0, q1) in (((-w, SUELO), (w, SUELO)), ((w, SUELO), (w, SUELO + ALTO)), ((w, SUELO + ALTO), (-w, SUELO + ALTO)), ((-w, SUELO + ALTO), (-w, SUELO))):
                g.pon(tira(q0, q1, d1 - d0, (0, 1.9)), 'suelo' if q0[1] == q1[1] == SUELO else ('blanco_liso' if q0[1] == q1[1] else 'pared'), loc=(x, y + d0, 0))
            for yy, sur in ((d1, False), (d0, True)):
                for sx in (-1, 1):
                    g.pon(placa(w - 1.72, ALTO, nx=3, ny=5), 'pared', m=M((x + sx * (w + 1.72) / 2, y + yy, SUELO + ALTO / 2), (90, 0, 0 if sur else 180)))
                g.pon(placa(3.44, ALTO - 2.9 + .05), 'pared', m=M((x, y + yy, SUELO + 2.9 + (ALTO - 2.9) / 2), (90, 0, 0 if sur else 180)))
                for pz, lc in marco(3.5, 2.95, .5, .32):
                    g.pon(pz, 'gris_claro', loc=(x + lc[0], y + yy + lc[1], SUELO + lc[2]))
                g.pon(caja(1.6, .06, .12, .01), 'luz_roja' if sur else 'luz_blanca', loc=(x, y + yy + (.3 if sur else -.3), SUELO + 2.72))
            for sx in (-1, 1):
                for k in range(3):
                    m = M((x + sx * (w - .35), y - 2.1 + k * 1.5, SUELO), (0, 0, 90 * sx))
                    g.pon(caja(1.2, .55, 2.2, .04), 'gris_claro', m=m @ M((0, .05, 1.1)))
                    g.pon(caja(1.0, .1, 1.9, .03), 'oscuro', m=m @ M((0, -.2, 1.1)))
                    if (k + (sx > 0)) % 2:
                        traje(g, m @ M((0, -.42, .0), (0, 0, 0)))
                    g.pon(caja(1.0, .03, .05, 0), 'luz_lima', m=m @ M((0, -.26, 2.12)))
            for yy in (-1.2, 1.2):
                g.pon(caja(.5, 1.6, .05, .01), 'luz_blanca', loc=(x, y + yy, SUELO + ALTO - .03))
            # cajas de material apiladas junto a la puerta interior
            for sx, modelo, kw in ((-1, 'plastic_crate_02', dict(alto=.25, tris=500)), (1, 'industrial_pastic_container', dict(alto=.42, parte=0, tris=500))):
                h = kw['alto']
                for j in range(3):
                    me_cc0.pon(g, modelo, loc=(x + sx * (2.45 - .06 * (j % 2)), y + 2.55, SUELO + h * j), rot_z=1.57 + .12 * j, **kw)
                me_cc0.pon(g, modelo, loc=(x + sx * 2.4, y + 1.95, SUELO), rot_z=1.3, **kw)
            plano['salas'][nombre].update({'rect': [x - w + .9, y + d0, x + w - .9, y + d1]})
        elif tipo == 'invernadero':
            # el suelo, los bancales y la cristalera ya están en base_comun; aquí solo los portales y la consola de riego
            for p in ps:
                Mp = Matrix.Translation((x, y, SUELO)) @ Matrix.Rotation(p - math.pi / 2, 4, 'Z') @ Matrix.Translation((0, r - .02, 0))
                for pz, lc in marco(3.5, 2.95, .55, .32):
                    g.pon(pz, 'gris_claro', m=Mp @ Matrix.Translation(lc))
                g.pon(caja(1.6, .06, .12, .01), 'luz_lima', m=Mp @ Matrix.Translation((0, -.3, 2.72)))
            plano['obstaculos'].append([x, y, max(1.2, r * .22 + .5)])
            plano['salas'][nombre]['bancales'] = [[round(r * .42 - .1, 2), round(r * .58 + .1, 2), 4], [round(r * .80 - .1, 2), round(r * .93 + .3, 2), 8]]
            if nombre == 'inv_n':
                a = ps[0] + .5
                m = Matrix.Translation((x, y, SUELO)) @ Matrix.Rotation(a - math.pi / 2, 4, 'Z') @ Matrix.Translation((0, r * .62, 0))
                consola(g, m @ M((0, 0, 0), (0, 0, 180)), 1.1, k=0)
                g.vacio('consola_riego', tuple(m @ Vector((0, 0, 1))))
                plano['obstaculos'].append([round((m @ Vector((0, 0, 0))).x, 2), round((m @ Vector((0, 0, 0))).y, 2), .75])
    tr = {'interior': g.cierra()}
    tr['plano'] = plano
    return tr


def hornea_luz(nombres, muestras=384, escala=.5):
    """Cycles: la luz difusa (directa + rebotes) de las lámparas se guarda en el color de vértice de cada malla, multiplicada por su tinte.
       En el juego estas mallas se pintan sin luces: textura × color de vértice × (1 / escala)."""
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = muestras
    sc.cycles.max_bounces = 4
    sc.cycles.diffuse_bounces = 3
    sc.cycles.use_denoising = False
    sc.render.bake.target = 'VERTEX_COLORS'
    ocultos = []
    for o in sc.objects:
        if o.type == 'LIGHT' and not o.hide_render:
            o.hide_render = True
            ocultos.append(o)
    # las luces emiten con su color de vértice
    ml = bpy.data.materials.get('luz')
    enlace = None
    if ml:
        nt = ml.node_tree
        vc = nt.nodes.new('ShaderNodeVertexColor')
        p = nt.nodes['Principled BSDF']
        enlace = (nt, vc, nt.links.new(vc.outputs['Color'], p.inputs['Emission Color']))
        p.inputs['Emission Strength'].default_value = 14.
    metales = []
    for m in bpy.data.materials:
        pb = m.node_tree.nodes.get('Principled BSDF') if m.use_nodes else None
        if pb and pb.inputs['Metallic'].default_value > 0:
            metales.append((pb, pb.inputs['Metallic'].default_value))
            pb.inputs['Metallic'].default_value = 0
    objs = [o for o in sc.objects if o.type == 'MESH' and any(o.name.startswith(n + '__') for n in nombres) and not o.name.endswith('__luz')]
    for o in objs:
        me = o.data
        n = len(me.loops)
        tin = np.ones((n, 4), np.float32)
        if len(me.color_attributes):
            a = me.color_attributes[0]
            if a.domain == 'CORNER':
                a.data.foreach_get('color', tin.ravel())
            me.color_attributes.remove(a)
        at = me.color_attributes.new('luz', 'FLOAT_COLOR', 'POINT')          # por vértice: la luz queda suave entre caras
        me.color_attributes.active_color = at
        bpy.ops.object.select_all(action='DESELECT')
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS')
        lv = np.zeros((len(me.vertices), 4), np.float32)
        me.color_attributes['luz'].data.foreach_get('color', lv.ravel())
        vi = np.zeros(n, np.int32)
        me.loops.foreach_get('vertex_index', vi)
        # suaviza entre vértices vecinos (quita el grano del muestreo) y deja un mínimo de luz ambiente: los vértices pegados a un muro salían negros
        ed = np.zeros((len(me.edges), 2), np.int32)
        me.edges.foreach_get('vertices', ed.ravel())
        for _ in range(7):
            ac = lv.copy()
            cu = np.ones(len(lv), np.float32)
            np.add.at(ac, ed[:, 0], lv[ed[:, 1]])
            np.add.at(ac, ed[:, 1], lv[ed[:, 0]])
            np.add.at(cu, ed[:, 0], 1)
            np.add.at(cu, ed[:, 1], 1)
            lv = ac / cu[:, None]
        lv[:, :3] = lv[:, :3] * .9 + .09
        luz = lv[vi]
        luz[:, :3] = luz[:, :3] * (2 * escala) * .8 / (1. + .8 * luz[:, :3])      # curva suave: las zonas junto a las lámparas no se queman
        luz[:, :3] = np.clip(luz[:, :3] * tin[:, :3], 0, 1)
        luz[:, 3] = 1
        me.color_attributes.remove(me.color_attributes['luz'])
        at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        at.data.foreach_set('color', luz.ravel())
        me.color_attributes.active_color = at
        me.color_attributes.render_color_index = 0
        print('HORNEA', o.name, n, 'media', round(float(luz[:, :3].mean()), 3), flush=True)
    if enlace:
        nt, vc, lk = enlace
        nt.links.remove(lk)
        nt.nodes.remove(vc)
        nt.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 4.
    for pb, v in metales:
        pb.inputs['Metallic'].default_value = v
    for o in ocultos:
        o.hide_render = False
