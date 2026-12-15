# SHRINK RALLY · objetos del SALÓN-MAQUETA modelados en Blender: casa de muñecas con interior, casitas, figuritas, árboles de maqueta,
# bloques, libros, cochecito, sofá, estantería y gatera de cartón. Un atlas de 2048 (color, normal, ORM y emisivo), una malla por pieza.
# Medidas: 1 unidad de Blender = 10 unidades del mundo del salón (el JS escala ×10). Todo mira a +y (Blender) = −z (three).
# Usa begin/end/C de cocina_props.py. Uso: python3 salon_props.py prev [piezas]  |  python3 salon_props.py 2048
import sys, math
sys.path.insert(0, '/home/user/msgame/fuentes/onride-shrinkrally')
from cocina_props import *
import cocina_props as CP

TAG = 'salon'
random.seed(23)


def madera(n='madera', col=0xc89a62):
    return M(n, color=C(col), rough=.55, noise=.5, noisescale=14, noisecol=C(0x7a4a22), bumpnoise=.5, bnscale=200, dirt=.3, dirtcol=C(0x3a2210))


def plastico(n, col, r=.32):
    return M(n, color=C(col), rough=r, bumpnoise=.08, bnscale=400, dirt=.25, dirtcol=C(0x101010))


# ======================================================================================================== CASA DE MUÑECAS
def b_casa(ox):
    pa = M('pared_c', color=C(0xf2d6c4), rough=.8, noise=.25, noisescale=10, noisecol=C(0xd8b8a0), bumpnoise=.3, bnscale=300, dirt=.3, dirtcol=C(0x6a4a38))
    pa2 = M('pared_c2', color=C(0xcfe3d8), rough=.8, noise=.25, noisescale=10, noisecol=C(0xa8c4b4), bumpnoise=.3, bnscale=300, dirt=.3, dirtcol=C(0x3a5a48))
    mad = madera('madera_c'); mad2 = madera('madera_c2', 0x8a5a32)
    te = M('tejas', color=C(0xb5412e), rough=.55, noise=.5, noisescale=18, noisecol=C(0x7a2418), vor=.7, vscale=55, bumpnoise=.4, bnscale=120, dirt=.4, dirtcol=C(0x2a0c08))
    bl = plastico('marco_b', 0xf4f1ea, .4)
    lz = M('ventana_luz', color=C(0xffd98a), rough=.3, emit=C(0xffc860), estr=1.0, dirt=0)
    la = M('ladrillo', color=C(0x9a4a32), rough=.8, vor=.7, vscale=40, noise=.4, noisescale=20, noisecol=C(0x5a2a1c), bumpnoise=.6, bnscale=160, dirt=.4, dirtcol=C(0x2a1008))
    rojo = M('tela_roja', color=C(0xa8322a), rough=.9, bumpnoise=1.0, bnscale=420, dirt=.3, dirtcol=C(0x300808))
    azul = M('tela_azul', color=C(0x2e6a8a), rough=.9, bumpnoise=1.0, bnscale=420, dirt=.3, dirtcol=C(0x081830))
    crema = M('tela_crema', color=C(0xf0e2c4), rough=.9, bumpnoise=1.0, bnscale=420, dirt=.3, dirtcol=C(0x504028))
    W_, D_, H1, H2 = 1.8, 1.2, .62, 1.27
    begin()
    box(W_, .03, H2, (0, -D_ / 2 + .015, H2 / 2), mat=pa, bev=.004, seg=2)                      # fondo
    box(W_, D_, .03, (0, 0, .015), mat=mad, bev=.004, seg=2)                                    # suelo 1
    box(W_, D_, .035, (0, 0, H1 + .0175), mat=mad, bev=.004, seg=2)                             # suelo 2
    box(W_ - .06, D_ - .03, .02, (0, .015, H2 - .01), mat=pa, bev=.003, seg=2)                  # techo del piso alto
    for s in (-1, 1):
        box(.03, D_, H2, (s * (W_ / 2 - .015), 0, H2 / 2), mat=pa2, bev=.004, seg=2)             # laterales
        prism([(-D_ / 2, 0), (D_ / 2, 0), (0, .55)], .03, (s * (W_ / 2 - .015), 0, H2), (0, 0, PI / 2), pa2, bev=.004, seg=2)   # hastiales
        box(.04, D_ + .04, .05, (s * (W_ / 2 - .015), 0, .025), mat=mad2, bev=.006, seg=2)       # zócalo exterior
    box(W_, .02, .12, (0, -D_ / 2 + .04, .06), mat=mad2, bev=.004, seg=2)                       # zócalo interior planta baja
    box(W_, .02, .10, (0, -D_ / 2 + .04, H1 + .085), mat=mad2, bev=.004, seg=2)
    for s in (-1, 1):                                                                           # tejado a dos aguas
        box(W_ + .22, .93, .03, (0, s * .31, H2 + .29), (-s * .743, 0, 0), mat=te, bev=.006, seg=2, name='teja')
        box(W_ + .22, .03, .06, (0, s * .61, H2 + .02), mat=mad2, bev=.004, seg=2, name='alero')
    cyl(.035, W_ + .22, (0, 0, H2 + .56), (0, PI / 2, 0), mat=te, n=16, bev=.004)
    box(.16, .16, .42, (.5, -.22, H2 + .46), mat=la, bev=.006, seg=2); box(.2, .2, .04, (.5, -.22, H2 + .68), mat=la, bev=.006, seg=2)
    yb = -D_ / 2 + .03
    for zc in (.36, .98):                                                                       # ventanas con luz cálida, marco, cruceta y cortinas
        for x in (-.55, .55):
            box(.34, .02, .38, (x, yb + .01, zc), mat=bl, bev=.005, seg=2)
            box(.28, .012, .32, (x, yb + .02, zc), mat=lz, bev=.002, seg=1)
            box(.012, .016, .32, (x, yb + .028, zc), mat=bl, bev=.002, seg=1); box(.28, .016, .012, (x, yb + .028, zc), mat=bl, bev=.002, seg=1)
            for t in (-1, 1): cushion(.07, .03, .34, (x + t * .17, yb + .04, zc), mat=rojo if zc < .6 else azul, r=.012, puff=.01)
    box(.22, .022, .44, (-.0, yb + .011, .22), mat=mad2, bev=.006, seg=3); sphere(.012, (.07, yb + .03, .22), plastico('pomo', 0xd9b24a, .25), 16, 10)   # puerta
    box(.22, .012, .26, (-.0, yb + .02, 1.02), mat=lz, bev=.003, seg=1)
    for x, c in ((-.0, 0x2e6a8a), (.0, 0x2e6a8a)): pass
    # --- planta baja: sofá, mesita, alfombra, lámpara
    cushion(.62, .26, .12, (-.45, -.30, .09), mat=azul, r=.04, puff=.012); cushion(.62, .08, .24, (-.45, -.40, .21), mat=azul, r=.035, puff=.01)
    for s in (-1, 1): cushion(.07, .26, .2, (-.45 + s * .33, -.30, .13), mat=azul, r=.03, puff=.008)
    cyl(.30, .006, (.32, .12, .034), mat=rojo, n=48, bev=.002)
    box(.30, .22, .02, (.32, .12, .21), mat=mad2, bev=.006, seg=2)
    for lx, ly in ((-.12, -.08), (.12, -.08), (-.12, .08), (.12, .08)): box(.022, .022, .17, (.32 + lx, .12 + ly, .115), mat=mad2, bev=.003, seg=2)
    cyl(.05, .012, (.75, -.45, .045), mat=mad2, n=24, bev=.003); cyl(.008, .3, (.75, -.45, .2), mat=mad2, n=10, bev=.001)
    lathe([(.0, .0), (.06, 0), (.09, .09), (.035, .12), (0, .12)], (.75, -.45, .33), mat=lz, n=32, sharp=60)
    # --- escalera
    for i in range(8):
        box(.2, .1, .035, (.72, .04 + i * .06, .035 + i * (H1 - .01) / 8 + .0175), mat=mad2, bev=.003, seg=2)
    box(.012, .56, .014, (.82, .26, .30), (0, .5, 0), mat=mad2, bev=.003, seg=2, name='pasamanos')
    # --- planta alta: cama, armario, cuadros
    bz = H1 + .0175 + .02
    box(.56, .78, .05, (-.5, -.12, bz + .12), mat=mad2, bev=.01, seg=3); box(.56, .04, .26, (-.5, -.5, bz + .21), mat=mad2, bev=.01, seg=3)
    cushion(.52, .72, .09, (-.5, -.12, bz + .19), mat=crema, r=.03, puff=.02); cushion(.4, .24, .07, (-.5, -.37, bz + .26), mat=rojo, r=.03, puff=.02)
    cushion(.5, .5, .035, (-.5, .0, bz + .245), mat=azul, r=.012, puff=.012)
    box(.3, .2, .6, (.1, -.46, bz + .3), mat=mad2, bev=.01, seg=3); box(.012, .01, .5, (.1, -.355, bz + .3), mat=mad, bev=.002, seg=1)
    for x, c in ((-.55, azul), (.5, rojo), (.0, crema)):
        box(.26, .015, .2, (x, yb + .01, 1.0 if x != 0 else .78), mat=mad2, bev=.004, seg=2)
        box(.2, .01, .14, (x, yb + .018, 1.0 if x != 0 else .78), mat=c, bev=.002, seg=1)
    end('casa', 1.8, ox)


def b_casita(ox, k, col):
    pa = M('casita_p%d' % k, color=C(col), rough=.72, noise=.3, noisescale=10, noisecol=C(0x000000), bumpnoise=.3, bnscale=300, dirt=.3, dirtcol=C(0x2a1a10))
    te = M('tejas', color=C(0xb5412e), rough=.55, noise=.5, noisescale=18, noisecol=C(0x7a2418), vor=.7, vscale=55, bumpnoise=.4, bnscale=120, dirt=.4, dirtcol=C(0x2a0c08))
    mad = madera('madera_c2', 0x8a5a32); bl = plastico('marco_b', 0xf4f1ea, .4)
    lz = M('ventana_luz', color=C(0xffd98a), rough=.3, emit=C(0xffc860), estr=1.0, dirt=0)
    begin()
    box(1.4, .9, 1.1, (0, 0, .55), mat=pa, bev=.01, seg=3)
    for s in (-1, 1):
        box(1.58, .56, .04, (0, s * .22, 1.1 + .2), (-s * .62, 0, 0), mat=te, bev=.006, seg=2, name='teja')
    prism([(-.45, 0), (.45, 0), (0, .35)], 1.4, (0, 0, 1.1), (0, 0, PI / 2), pa, bev=.006, seg=2) if False else None
    box(.24, .02, .42, (0, .46, .21), mat=mad, bev=.006, seg=3); sphere(.012, (.07, .48, .21), plastico('pomo', 0xd9b24a, .25), 14, 10)
    for x in (-.45, .45):
        box(.26, .02, .3, (x, .455, .62), mat=bl, bev=.005, seg=2); box(.2, .012, .24, (x, .463, .62), mat=lz, bev=.002, seg=1)
    end('casita%d' % k, 1.4, ox)


# ======================================================================================================== GENTE Y ÁRBOLES
def b_figura(ox, k, col):
    cu = plastico('fig_c%d' % k, col, .4)
    pi = M('piel', color=C(0xf3d2b0), rough=.5, bumpnoise=.1, bnscale=500, dirt=.2, dirtcol=C(0x7a4a30))
    ne = M('negro_f', color=(.005, .005, .005), rough=.3, dirt=0)
    pe = plastico('pelo_f%d' % k, (0x4a2a12, 0x1a1a1a, 0xc8a040)[k % 3], .45)
    ba = plastico('peana', 0x3a3a3a, .5)
    begin()
    cyl(.05, .006, (0, 0, .003), mat=ba, n=14, bev=0)
    lathe([(0, .006), (.05, .006), (.048, .02), (.032, .30), (.028, .33), (0, .33)], (0, 0, 0), mat=cu, n=14, sharp=50)
    sphere(.032, (0, 0, .372), pi, 14, 10)
    for s in (-1, 1):
        tube([(s * .03, 0, .31), (s * .05, .01, .24), (s * .048, .02, .19)], .0095, cu, n=5)
        sphere(.011, (s * .048, .02, .187), pi, 6, 4)
        sphere(.0045, (s * .012, .028, .377), ne, 5, 4)
    sphere(.034, (0, -.004, .385), pe, 12, 8, sca=(1, 1, .7))
    end('fig%d' % k, 0.083, ox)


def b_arbol(ox, k):
    fo = M('follaje%d' % k, color=C((0x2e7d32, 0x4a9a3a)[k]), rough=1.0, noise=.6, noisescale=30, noisecol=C((0x1b5e20, 0x2a6a22)[k]), bumpnoise=1.6, bnscale=900, dirt=.4, dirtcol=C(0x0a2a0c))
    tr = madera('tronco', 0x6a4426)
    begin()
    cyl(.012, .08, (0, 0, .04), mat=tr, n=8, bev=0)
    if k == 0:
        for i, (r, z, h) in enumerate(((.1, .06, .1), (.082, .13, .1), (.062, .20, .09), (.04, .26, .08))):
            lathe([(0, z), (r, z), (r * .55, z + h * .35), (0.0, z + h)], (0, 0, 0), mat=fo, n=16, sharp=0)
    else:
        for (x, y, z, r) in ((0, 0, .15, .085), (.05, .02, .12, .06), (-.05, -.02, .13, .062)):
            sphere(r, (x, y, z), fo, 14, 9)
    end('arbol%d' % k, 0.28, ox)


# ======================================================================================================== BLOQUES Y LIBROS
def b_bloque(ox, k, col):
    pl = plastico('bloque%d' % k, col, .28)
    bl = plastico('bloque_b', 0xf4f1ea, .3)
    begin()
    box(.07, .07, .07, (0, 0, .035), mat=pl, bev=.006, seg=3)
    for (loc, rot) in (((0, .035, .035), (PI / 2, 0, 0)), ((.035, 0, .035), (0, PI / 2, 0)), ((0, 0, .07), (0, 0, 0))):
        cyl(.016, .004, loc, rot, mat=bl, n=24, bev=.001)
    end('bloque%d' % k, 0.07, ox)


def b_libro(ox, k, col):
    cv = M('libro_c%d' % k, color=C(col), rough=.6, bumpnoise=.9, bnscale=380, noise=.3, noisescale=30, noisecol=C(0x000000), dirt=.4, dirtcol=C(0x100800), wear=.5, wearcol=C(0xd9c9a0))
    pg = M('paginas', color=C(0xf0e6cc), rough=.9, bumpnoise=.8, bnscale=700, vor=.0, dirt=.4, dirtcol=C(0x6a5a38))
    do = M('dorado', color=C(0xd4af37), rough=.3, metal=1.0, dirt=.1)
    begin()
    box(.29, .32, .008, (0, 0, .004), mat=cv, bev=.003, seg=1); box(.29, .32, .008, (0, 0, .066), mat=cv, bev=.003, seg=1)
    box(.265, .30, .052, (.012, -.004, .035), mat=pg, bev=0)
    box(.016, .32, .07, (-.137, 0, .035), mat=cv, bev=.004, seg=1)
    box(.18, .02, .0025, (.02, .03, .0095), mat=do, bev=0)
    end('libro%d' % k, 0.3, ox)


# ======================================================================================================== COCHE, SOFÁ, ESTANTERÍA, GATERA
def b_coche(ox):
    ro = plastico('coche_r', 0xd62a1e, .15); bl = plastico('coche_b', 0xf5f5f5, .3); ne = plastico('goma', 0x101010, .8)
    cr = M('cromo', color=C(0xe0e4e8), rough=.1, metal=1.0, dirt=.1)
    fa = M('farol', color=C(0xfff6a0), rough=.2, emit=C(0xfff6a0), estr=1.0, dirt=0)
    pi = M('piloto', color=C(0xff2a1a), rough=.2, emit=C(0xff2a1a), estr=1.0, dirt=0)
    cri = M('coche_cristal', color=C(0xaed8f0), rough=.05, alpha=.4, dirt=0)
    begin()
    cushion(.09, .17, .035, (0, 0, .043), mat=ro, r=.012, puff=.004)                              # carrocería (largo en y)
    cushion(.075, .09, .032, (0, -.012, .075), mat=bl, r=.012, puff=.003)                           # cabina
    box(.07, .085, .026, (0, -.012, .077), mat=cri, bev=.004, seg=2, name='cabina_cristal')
    for sy in (-1, 1):
        for sx in (-1, 1):
            cyl(.02, .016, (sx * .047, sy * .052, .02), (0, PI / 2, 0), mat=ne, n=24, bev=.003)
            cyl(.011, .018, (sx * .047, sy * .052, .02), (0, PI / 2, 0), mat=cr, n=16, bev=.001)
    box(.09, .006, .008, (0, .088, .03), mat=cr, bev=.002, seg=2); box(.09, .006, .008, (0, -.088, .03), mat=cr, bev=.002, seg=2)
    for sx in (-1, 1):
        sphere(.008, (sx * .03, .085, .047), fa, 12, 8); sphere(.006, (sx * .03, -.085, .047), pi, 12, 8)
    end('coche', 0.17, ox)


def b_sofa(ox):
    te = M('sofa', color=C(0x8e5a3c), rough=.85, bumpnoise=1.0, bnscale=300, noise=.3, noisescale=14, noisecol=C(0x5a3420), dirt=.4, dirtcol=C(0x2a1408))
    pa = madera('sofa_pata', 0x4a2a14)
    begin()
    cushion(2.0, .85, .22, (0, 0, .28), mat=te, r=.07, puff=.03)
    for s in (-1, 1): cushion(.2, .85, .52, (s * .98, 0, .36), mat=te, r=.07, puff=.03)
    cushion(2.0, .22, .5, (0, -.34, .55), mat=te, r=.08, puff=.03)
    for x in (-.45, .45): cushion(.88, .6, .13, (x, .05, .445), mat=te, r=.05, puff=.04)
    for x in (-.88, .88):
        for y in (-.35, .35): cyl(.035, .15, (x, y, .075), mat=pa, n=12, r2=.025, bev=.004)
    end('sofa', 2.0, ox)


def b_estanteria(ox):
    ma = madera('estante', 0xc89a62)
    begin()
    for s in (-1, 1): box(.03, .24, 1.2, (s * .555, 0, .6), mat=ma, bev=.004, seg=2)
    for i in range(6): box(1.14, .24, .03, (0, 0, .015 + i * .23), mat=ma, bev=.004, seg=2)
    box(1.12, .01, 1.2, (0, -.115, .6), mat=ma, bev=.002, seg=1)
    cols = (0x7a2e2e, 0x2e4a7a, 0x2e6a4a, 0xa8742e, 0x5a3a6a, 0x8a8a2e)
    for r in range(5):
        x = -.5
        while x < .46:
            w = .025 + random.random() * .02; h = .15 + random.random() * .05
            m = M('lomo%d' % ((r + int(x * 20)) % 6), color=C(cols[(r + int(x * 20)) % 6]), rough=.6, bumpnoise=.5, bnscale=400, dirt=.4, dirtcol=C(0x100800))
            box(w, .17, h, (x + w / 2, 0, .03 + r * .23 + h / 2), (0, 0, (random.random() - .5) * .04), mat=m, bev=.002, seg=2)
            x += w + .004
    end('estanteria', 1.2, ox)


def b_gatera(ox):
    ca = M('carton', color=C(0xb98a55), rough=.95, noise=.5, noisescale=10, noisecol=C(0x7a5a30), bumpnoise=.7, bnscale=250, vor=.25, vscale=80, dirt=.5, dirtcol=C(0x3a2410))
    ca2 = M('carton2', color=C(0x8a5a2e), rough=.95, noise=.4, noisescale=12, noisecol=C(0x5a3a1c), bumpnoise=.7, bnscale=250, dirt=.5, dirtcol=C(0x2a1808))
    cn = M('cinta_cartón', color=C(0xd8c890), rough=.3, dirt=.3, dirtcol=C(0x4a4020))
    ne = M('boca', color=(.004, .003, .005), rough=1.0, dirt=0)
    pts = [(-1.1, 0), (1.1, 0), (1.1, .7), (-1.1, .7)]
    arco = [(-.37, 0)] + [(.37 * math.cos(PI - PI * k / 12), .26 + .24 * math.sin(PI * k / 12)) for k in range(13)] + [(.37, 0)]
    begin()
    box(.74, .12, .02, (0, .005, .01), mat=ne, bev=0, seg=1)
    prism(arco[::-1], .12, (0, 0, 0), (0, 0, 0), ne, bev=.003, seg=1) if False else None
    for s in (-1, 1): box(.73, .10, .7, (s * .735, 0, .35), mat=ca, bev=.01, seg=3)
    box(1.1 * 2, .10, .2, (0, 0, .6), mat=ca, bev=.01, seg=3); box(.76, .10, .08, (0, 0, .46), mat=ca, bev=.01, seg=3)
    box(.78, .1, .42, (0, -.0, .21), mat=ne, bev=0, seg=1)
    box(2.3, .06, .03, (0, .052, .72), mat=ca2, bev=.004, seg=2); box(.3, .005, .22, (.5, .053, .45), mat=cn, bev=.001, seg=1)
    end('gatera', 2.2, ox)


# ======================================================================================================== CONJUNTO
def build():
    x = 6.0
    for f, a in ((b_casa, ()), (b_casita, (0, 0x9ad0a0)), (b_casita, (1, 0xf0c27a)), (b_casita, (2, 0xa7b9e8)), (b_coche, ()), (b_sofa, ()), (b_estanteria, ()), (b_gatera, ())):
        f(x, *a); x += 3.2 if f is not b_casa else 3.8
    for k, c in enumerate((0xe74c3c, 0x3498db, 0xf1c40f)): b_figura(x, k, c); x += .5
    for k in (0, 1): b_arbol(x, k); x += .5
    for k, c in enumerate((0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0xff8c42)): b_bloque(x, k, c); x += .5
    for k, c in enumerate((0x7a2e2e, 0x2e4a7a, 0x2e6a4a, 0xa8742e, 0x5a3a6a, 0x8a8a2e)): b_libro(x, k, c); x += .5
    begin(); box(.01, .01, .01, (0, 0, .005), mat=plastico('sobrante', 0x808080)); [o.__setitem__('part', '') for o in OBJS[CP._mark:]]   # sobrante del atlas (pivote en el origen)
    return CP.PIV


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    mode = args[0] if args else '2048'
    solo = args[1].split(',') if len(args) > 1 else None
    reset(); piv = build()
    dg = bpy.context.evaluated_depsgraph_get()
    print('OBJETOS', len(OBJS), 'TRIS', sum(sum(len(p.vertices) - 2 for p in o.evaluated_get(dg).data.polygons) for o in OBJS if o.type == 'MESH'))
    if mode == 'prev':
        CP.vistas('s_prev_', solo=solo)
    else:
        E = Vector((0, 0, 0))

        def wfun(cen, nn):
            d = (cen - E).length; k = 1 + max(0, d - .6) * .55
            return k / (.6 if nn.dot((E - cen).normalized()) < -.25 else 1.0)
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, eye=(0, 0, 0), pivots=piv, emis=True, wfun=wfun)
        objs[0].name = 'sobrante'
        export(TAG, objs + glass)
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
        CP.vistas('s_final_', samples=48, solo=solo)
