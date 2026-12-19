"""MOON EXPLORER · 02_Aterrizaje_Y_Base · el todoterreno de exploración (diseño propio): chasis de tubo, cuatro ruedas de malla,
   dos asientos, antena de sombrilla y bandeja de carga con la batería de la misión. Frente = +y. Origen: en el suelo, entre los ejes.
   Piezas que se mueven aparte: rueda0…3 (giran), rover_bateria (se coge y se lleva a la sala de energía)."""
import math
import random
from mathutils import Vector, Matrix
from me_util import Grupo, caja, cil, torno, tubo, barra, casco, prisma, poligono, placa, esfera, malla, M, hacia, butaca, monitor

R = math.radians
EJE, VIA, RR = 1.2, .98, .42          # medio paso entre ejes, media vía, radio de rueda


def bateria(g):
    g.pon(caja(.9, .42, .4, .03), 'oscuro', loc=(0, 0, .2))
    g.pon(caja(.92, .44, .05, .01), 'lima', loc=(0, 0, .36))
    g.pon(caja(.92, .44, .05, .01), 'lima', loc=(0, 0, .04))
    for i in range(5):
        g.pon(caja(.06, .02, .06, .005), 'luz_lima', loc=(-.3 + i * .09, -.215, .26))
    g.pon(caja(.2, .02, .1, .005), 'pantalla', loc=(.25, -.215, .24))
    for s in (-1, 1):
        g.pon(tubo([(s * .3, -.1, .4), (s * .3, -.1, .5), (s * .3, .1, .5), (s * .3, .1, .4)], .015, 6), 'amarillo')


def rover(col, suelo, lugares):
    cx, cz = lugares['rover']
    g = Grupo('rover', col['base'], (cx, -cz, suelo(cx, cz)), lugares.get('rover_giro', 0))
    # chasis: dos largueros, travesaños y piso
    for s in (-1, 1):
        g.pon(tubo([(s * .55, -EJE - .25, .62), (s * .55, EJE + .3, .62)], .045, 10), 'aluminio')
        g.pon(tubo([(s * .55, -EJE - .25, .62), (s * .5, -EJE - .45, .9), (s * .5, -EJE + .2, .9)], .035, 8), 'aluminio')
    for yy in (-EJE, -.2, .5, EJE):
        g.pon(barra((-.55, yy, .62), (.55, yy, .62), .04), 'aluminio')
    g.pon(caja(1.25, 1.5, .05, .015), 'gris', loc=(0, .25, .66))
    g.pon(placa(1.2, 1.45), 'suelo', loc=(0, .25, .69))
    # suspensión, ejes y ruedas de malla con sus guardabarros
    k = 0
    for sy in (-1, 1):
        for sx in (-1, 1):
            c = Vector((sx * VIA, sy * EJE, RR))
            g.pon(barra((sx * .55, sy * EJE - .15, .62), (sx * (VIA - .14), sy * EJE, RR + .05), .03), 'acero')
            g.pon(barra((sx * .55, sy * EJE + .15, .62), (sx * (VIA - .14), sy * EJE, RR + .05), .03), 'acero')
            g.pon(tubo([(sx * .5, sy * EJE, .7), (sx * (VIA - .2), sy * EJE, RR + .22)], [.045, .03], 8), 'amarillo')
            g.pon(cil(.1, .16, 12), 'gris', m=M((sx * (VIA - .2), sy * EJE, RR), (0, 90 * sx, 0)))
            ru = Grupo('rueda%d' % k, col['base'], tuple(c), 0, g)
            k += 1
            mr = M((0, 0, 0), (0, 90, 0))                    # la rueda se modela con el eje en z y se tumba hacia x
            ru.pon(torno([(RR - .05, -.12), (RR, -.09), (RR, .09), (RR - .05, .12)], 32), 'malla', m=mr)
            ru.pon(torno([(RR - .055, .115), (RR - .2, .115)], 32), 'goma', m=mr)
            for j in range(18):                                 # tacos en espiga
                a = math.tau * j / 18
                for s2 in (-1, 1):
                    ru.pon(caja(.14, .035, .02, .006), 'acero', m=mr @ M((math.cos(a) * (RR + .008), math.sin(a) * (RR + .008), s2 * .055), (0, 0, math.degrees(a) + 90)) @ M((0, 0, 0), (90, 22 * s2, 0)))
            ru.pon(cil(.12, .2, 14, bisel=.02), 'gris_claro', m=mr @ M((0, 0, -.1)))
            for j in range(6):
                a = math.tau * j / 6
                ru.pon(barra((math.cos(a) * .1, math.sin(a) * .1, 0), (math.cos(a) * (RR - .06), math.sin(a) * (RR - .06), 0), .014, 5), 'acero', m=mr)
            # guardabarros
            g.pon(torno([(RR + .1, -.15), (RR + .13, -.15), (RR + .13, .15), (RR + .1, .15)], 14, arco=(R(15), R(165))), 'naranja', m=Matrix.Translation(c) @ M((0, 0, 0), (0, 90, 0)) @ M((0, 0, 0), (0, 0, 90 if sy > 0 else 90)))
    # asientos (el de la derecha, para quien explora; el de la izquierda, para Mevi)
    for s in (-1, 1):
        butaca(g, M((s * .32, -.12, 0)), tap='naranja' if s > 0 else 'lima', cuerpo='gris_claro', pie=False, alto=.5)
        for sx in (-1, 1):
            g.pon(barra((s * .32 + sx * .2, -.3, .68), (s * .32 + sx * .2, -.3, 1.0), .02), 'aluminio')
            g.pon(barra((s * .32 + sx * .2, .1, .68), (s * .32 + sx * .2, .1, 1.0), .02), 'aluminio')
        g.pon(caja(.3, .25, .03, .01), 'gris', m=M((s * .32, .42, .78), (25, 0, 0)))             # reposapiés
    # consola con mando y pantalla
    g.pon(caja(.3, .25, .5, .05, 2), 'gris', loc=(0, .3, .95))
    g.pon(caja(.36, .2, .26, .04, 2), 'oscuro', m=M((0, .3, 1.3), (25, 0, 0)))
    g.pon(placa(.3, .2), 'pantalla', m=M((0, .262, 1.32), (65, 0, 0)))
    g.pon(cil(.018, .16, 8), 'acero', loc=(.14, .12, 1.2))
    g.pon(esfera(.035, 10, 6), 'rojo', loc=(.14, .12, 1.38))
    # proa: antena de sombrilla dorada, cámara y faros
    # la antena va en popa (por delante taparía la vista de quien conduce) y la cámara, baja, a la altura del morro
    g.pon(cil(.03, 1.05, 8), 'aluminio', loc=(-.62, -EJE - .32, .62))
    p = [(.36 * i / 6, .12 * (i / 6) ** 2) for i in range(7)]
    g.pon(torno(p + [(.36, .13)] + [(q[0], q[1] + .01) for q in reversed(p[:-1])], 28), 'oro', m=M((-.62, -EJE - .32, 1.67), (-50, 0, 0)))
    g.pon(cil(.015, .2, 6), 'aluminio', m=M((-.62, -EJE - .32, 1.67), (-50, 0, 0)))
    g.pon(esfera(.03, 8, 6), 'aluminio', m=M((-.62, -EJE - .32, 1.67), (-50, 0, 0)) @ M((0, 0, .2)))
    g.pon(cil(.025, .42, 8), 'aluminio', loc=(.62, EJE + .2, .62))
    g.pon(caja(.2, .28, .16, .03), 'oro', loc=(.62, EJE + .25, 1.12))
    g.pon(cil(.05, .06, 12), 'cristal_oscuro', m=M((.62, EJE + .4, 1.12), (-90, 0, 0)))
    for s in (-1, 1):
        g.pon(cil(.09, .1, 14, bisel=.015), 'gris', m=M((s * .3, EJE + .32, .75), (-90, 0, 0)))
        g.pon(cil(.075, .02, 14), 'luz_blanca', m=M((s * .3, EJE + .425, .75), (-90, 0, 0)))
    g.pon(caja(1.3, .08, .12, .02), 'lima', loc=(0, EJE + .32, .62))
    # popa: bandeja de carga con cajas de herramientas y el hueco de la batería
    g.pon(caja(1.2, .9, .06, .02), 'gris', loc=(0, -EJE + .05, .93))
    for s in (-1, 1):
        g.pon(caja(.04, .9, .2, .01), 'aluminio', loc=(s * .6, -EJE + .05, 1.04))
    g.pon(caja(.45, .35, .3, .03), 'naranja', loc=(-.3, -EJE - .12, 1.11))
    g.pon(caja(.3, .3, .22, .03), 'blanco_liso', loc=(.35, -EJE - .14, 1.07))
    g.pon(caja(1.3, .08, .12, .02), 'lima', loc=(0, -EJE - .45, .9))
    for s in (-1, 1):
        g.pon(cil(.04, .03, 10), 'luz_roja', m=M((s * .5, -EJE - .5, .9), (90, 0, 0)))
    ba = Grupo('rover_bateria', col['base'], (0, -EJE + .25, .96), 0, g)
    bateria(ba)
    g.vacio('rover_ojo', (.32, -.1, 1.02 + .78))
    g.vacio('rover_mevi', (-.32, -.1, 1.06))
    return {'rover': g.cierra()}
