# VULKAN · buggy tiki: carrocería de estera de bambú con marco de cañas, ruedas todoterreno de adorno sobre bogies de raíl, máscara tiki, butacas, techo de paja y antorchas.
import sys, math
sys.path.insert(0, '/home/user/veh/src')
from lib import *

TAG = 'volcan'
RZ = -1.25; FL = -.84
HW = .56                      # media anchura de la carrocería
WR = .33; WW = .25; WX = .745  # ruedas de adorno
AX = [1.02, -.66]
random.seed(7)


def build():
    cana = M('cana', color=(.5, .31, .085), rough=.42, noise=.75, noisescale=11, noisecol=(.24, .13, .035), bumpnoise=.25, bnscale=70, dirt=.85, dirtcol=(.07, .04, .015), wear=.25, wearcol=(.8, .68, .4))
    estera = M('estera', 'bamboo_wall', size=.42, tint=(1.25, 1.0, .62), sat=1.2, bump=1.0, dirt=.7, rmul=.9)
    estera2 = M('estera2', 'bamboo_wall', size=.42, tint=(1.0, .78, .5), sat=1.15, bump=1.0, dirt=.7, rot=PI / 2)
    talla = M('talla', 'rough_wood', size=.6, tint=(.62, .36, .2), sat=1.2, bump=1.0, wear=.5, wearcol=(.7, .5, .3), dirt=.9)
    tabla = M('tabla', 'weathered_brown_planks', size=1.0, tint=(.85, .6, .42), bump=.8, dirt=.8, rot=PI / 2)
    paja = M('paja', 'thatch', size=.75, tint=(1.9, 1.5, .85), sat=1.25, bump=1.0, dirt=.5, rmul=1.0)
    goma = M('goma', color=(.025, .025, .027), rough=.82, bumpnoise=.4, bnscale=120, dirt=.4, dirtcol=(.12, .08, .05), noise=.5, noisescale=7, noisecol=(.12, .09, .07))
    llanta = M('llanta', color=(.42, .25, .1), rough=.5, metal=.25, wear=.5, wearcol=(.6, .45, .25), dirt=.7)
    acero = M('acero', 'rusty_metal_02', size=.5, tint=(.4, .38, .37), sat=.3, metal=.9, rmul=.8, bump=.25, wear=.7, wearcol=(.7, .7, .68), wearrough=.3, dirt=.6)
    casco = M('casco', color=(.07, .085, .09), rough=.6, bumpnoise=.15, bnscale=200, dirt=.5, wear=.3, wearcol=(.2, .22, .22))
    lona = M('lona', color=(.72, .62, .42), rough=.85, bumpnoise=.5, bnscale=260, dirt=.6, noise=.3, noisescale=9, noisecol=(.5, .4, .25))
    turq = M('turq', color=(.03, .42, .40), rough=.55, dirt=.5, wear=.6, wearcol=(.6, .45, .25), noise=.35, noisescale=12)
    naranja = M('naranja', color=(.85, .28, .03), rough=.55, dirt=.5, wear=.6, wearcol=(.6, .45, .25), noise=.3, noisescale=12)
    crema = M('crema', color=(.85, .78, .55), rough=.6, dirt=.5, wear=.4, wearcol=(.55, .4, .25))
    rojo = M('rojo', color=(.6, .05, .03), rough=.55, dirt=.5, wear=.5, wearcol=(.55, .4, .25))
    hierba = M('hierba', color=(.16, .36, .05), rough=.8, noise=.6, noisescale=30, noisecol=(.35, .42, .08), dirt=.5, bumpnoise=.5, bnscale=90)
    lente = M('lente', color=(.4, .36, .25), rough=.2, emit=(1, .8, .45), estr=1.0, dirt=.2)
    fuego = M('fuego', color=(.3, .1, .0), rough=.5, emit=(1, .42, .06), estr=1.0, dirt=0)
    coco = M('coco', color=(.2, .11, .05), rough=.9, bumpnoise=.9, bnscale=120, dirt=.5)
    cuerda = M('cuerda', color=(.42, .29, .15), rough=.9, bumpnoise=.9, bnscale=90, dirt=.6)
    piv = {}

    # ---------------- bastidor y bogies de raíl
    for sx in (-1, 1):
        box(.06, 2.5, .08, (sx * .33, .2, -.93), mat=acero, bev=.008, name='larguero', w=.5)
    for i, y in enumerate(AX):
        box(1.3, .07, .07, (0, y, -.92), mat=acero, bev=.008, name='eje_adorno', w=.5)
        box(.8, .34, .05, (0, y, -1.03), mat=acero, bev=.008, name='bogie', w=.4)
        for dy in (-.14, .14):
            cyl(.02, 1.16, (0, y + dy, RZ + .075), (0, PI / 2, 0), acero, n=10, name='eje_bogie', w=.3)
            for sx in (-1, 1):
                lathe([(0, -.04), (.05, -.04), (.092, -.035), (.094, -.02), (.075, -.014), (.075, .03), (.05, .034), (0, .04)], (sx * .55, y + dy, RZ + .075), (0, sx * PI / 2, 0), acero, n=18, name='ruedecilla', w=.5)
        for sx in (-1, 1):
            box(.05, .36, .12, (sx * .47, y, RZ + .1), mat=acero, bev=.01, name='bogie_lado', w=.5)
            box(.05, .07, .14, (sx * .33, y, -.98), mat=acero, bev=.006, w=.3)
            nm = 'rueda%d' % (i * 2 + (0 if sx < 0 else 1)); c = (sx * WX, y, RZ + WR + .0); piv[nm] = c
            knobby(WR, WW, c, sx, goma, llanta, nm)

    # ---------------- suelo y bañera
    for k in range(6):
        box(2 * HW / 6 - .006, 1.35, .035, (-HW + (2 * HW / 6) * (k + .5), .05, FL - .018), mat=tabla, bev=.004, name='suelo')
    # perfil lateral de la carrocería (y, z): cola, puerta baja, capó
    ZB = -.92
    side = [(-1.06, ZB + .06), (-1.06, -.47), (-.44, -.47), (-.36, -.62), (.5, -.62), (.6, -.40), (.9, -.44), (1.44, -.63), (1.5, -.8), (1.44, ZB + .04)]
    for sx in (-1, 1):
        pts = [(sx * HW, y, z) for (y, z) in side]
        if sx > 0: pts = pts[::-1]
        slab(pts, .03, estera, bev=.004, name='lateral')
        # cañas del marco
        top = [(sx * (HW + .012), y, z + .012) for (y, z) in side[1:9]]
        bamboo(fillet(top, .03, 3), .024, cana, n=10, name='marco_sup', w=1.2)
        bamboo([(sx * (HW + .012), -1.06, ZB + .05), (sx * (HW + .012), 1.44, ZB + .04)], .026, cana, n=10, name='marco_inf')
        for y, z in ((-1.06, -.47), (-.40, -.55), (.55, -.50), (1.44, -.63)):
            bamboo([(sx * (HW + .012), y, ZB + .03), (sx * (HW + .012), y, z + .01)], .021, cana, n=8, off=.1, name='marco_v')
        # puerta pintada con el dorsal
        slab([(sx * (HW + .006), -.33, -.865), (sx * (HW + .006), .46, -.865), (sx * (HW + .006), .46, -.645), (sx * (HW + .006), -.33, -.645)][::(1 if sx < 0 else -1)], .012, turq, bev=.003, name='puerta')
        slab([(sx * (HW + .009), -.33, -.865), (sx * (HW + .009), -.12, -.865), (sx * (HW + .009), .02, -.645), (sx * (HW + .009), -.33, -.645)][::(1 if sx < 0 else -1)], .006, naranja, bev=.002, name='puerta_b')
        slab([(sx * (HW + .009), .30, -.865), (sx * (HW + .009), .46, -.865), (sx * (HW + .009), .46, -.645), (sx * (HW + .009), .40, -.645)][::(1 if sx < 0 else -1)], .006, rojo, bev=.002, name='puerta_c')
        t = text('01', 'lilita-one', .2, (sx * (HW + .0105), .12, -.757), (PI / 2, 0, sx * PI / 2), crema, ext=.002, name='dorsal', w=.9)
        # aletas angulosas sobre las ruedas
        for y in AX:
            a = [(sx * HW, y - .44, -.60), (sx * HW, y + .44, -.60), (sx * (WX + WW * .55), y + .30, -.56), (sx * (WX + WW * .55), y - .30, -.56)]
            if sx < 0: a = a[::-1]
            slab(a, .025, estera2, bev=.004, name='aleta')
            ed = [(sx * (HW + .0), y - .44, -.588), (sx * (WX + WW * .55), y - .30, -.548), (sx * (WX + WW * .55), y + .30, -.548), (sx * HW, y + .44, -.588)]
            bamboo(fillet(ed, .03, 3), .02, cana, n=8, name='aleta_marco')
        # asidero junto a la puerta y tabla de surf en el costado
        pipe([(sx * (HW + .012), -.25, -.61), (sx * (HW + .012), -.25, -.545), (sx * (HW + .012), .32, -.545), (sx * (HW + .012), .32, -.61)], .014, .035, acero, n=10, name='asa_puerta', w=1.4)
    # capó, frente y cola
    hood = [(.6, -.40), (.9, -.44), (1.44, -.63)]
    for i in range(2):
        (ya, za), (yb, zb) = hood[i], hood[i + 1]
        slab([(-HW, ya, za), (HW, ya, za), (HW, yb, zb), (-HW, yb, zb)], .03, estera2, bev=.004, name='capo')
        bamboo([(-HW - .01, yb, zb + .012), (HW + .01, yb, zb + .012)], .022, cana, n=8, name='capo_cana')
    bamboo([(0, .6, -.385), (0, .9, -.425), (0, 1.44, -.615)], .02, cana, n=8, name='capo_centro')
    slab([(-HW, 1.44, -.63), (HW, 1.44, -.63), (HW, 1.5, -.8), (-HW, 1.5, -.8)], .03, estera, bev=.004, name='morro1')
    slab([(-HW, 1.5, -.8), (HW, 1.5, -.8), (HW, 1.44, ZB + .04), (-HW, 1.44, ZB + .04)], .03, estera, bev=.004, name='morro2')
    slab([(HW, -1.06, ZB + .06), (HW, -1.06, -.47), (-HW, -1.06, -.47), (-HW, -1.06, ZB + .06)], .03, estera, bev=.004, name='cola')
    slab([(-HW, -1.06, -.47), (HW, -1.06, -.47), (HW, -.44, -.47), (-HW, -.44, -.47)], .03, tabla, bev=.004, name='cubierta_tras')
    bamboo([(-HW - .01, -1.07, -.458), (HW + .01, -1.07, -.458)], .024, cana, n=10, name='cola_cana')
    # salpicadero (hacia el viajero) con asidero
    slab([(HW, .6, -.40), (-HW, .6, -.40), (-HW, .52, -.74), (HW, .52, -.74)], .03, tabla, bev=.004, name='salpicadero')
    bamboo([(-HW - .01, .6, -.388), (HW + .01, .6, -.388)], .026, cana, n=10, name='cana_salp', w=1.4)
    pipe([(-.47, .54, -.50), (-.47, .44, -.47), (.47, .44, -.47), (.47, .54, -.50)], .0135, .04, acero, n=10, name='asa_frente', w=1.5)
    # parachoques de bambú
    for y, zz in ((1.56, -.9),):
        bamboo([(-.8, y, zz), (.8, y, zz)], .05, cana, n=12, node=.34, name='parachoques')
        for sx in (-1, 1): box(.05, .12, .05, (sx * .3, y - .06, zz), mat=acero, bev=.006, w=.5)
    bamboo([(-.72, -1.14, -.9), (.72, -1.14, -.9)], .045, cana, n=12, node=.34, name='parachoques_tras')
    for sx in (-1, 1): box(.05, .1, .05, (sx * .3, -1.1, -.9), mat=acero, bev=.006, w=.5)

    # ---------------- máscara tiki en el morro (talla de madera con pintura)
    my = 1.49; mz = -.70
    def tk(dx, dz, sx_, sz_, mat_, dy=0, rz=0, bev=.012, th=.04):
        return box(sx_, th, sz_, (dx, my + dy, mz + dz), (-.33, 0, rz), mat_, bev=bev, seg=2, name='tiki', w=.9)
    prism([(-.15, -.2), (.15, -.2), (.19, .0), (.17, .17), (-.17, .17), (-.19, .0)], .05, (0, my - .02, mz), (-.33, 0, 0), talla, bev=.012, name='tiki_base', w=.9)
    tk(0, .125, .36, .05, talla, .03, th=.06)                                    # cejas
    for sx in (-1, 1):
        tk(sx * .085, .065, .1, .055, crema, .03, sx * -.25, .02)               # ojos
        tk(sx * .085, .065, .04, .03, rojo, .045, sx * -.25, .01)
        tk(sx * .15, -.02, .03, .12, turq, .028, 0, .008)                        # carrilleras
    prism([(-.035, -.06), (.035, -.06), (.02, .06), (-.02, .06)], .06, (0, my + .02, mz + .0), (-.33, 0, 0), talla, bev=.012, name='tiki_nariz', w=.9)
    tk(0, -.115, .24, .085, rojo, .02, 0, .012)                                  # boca
    for kx in range(5): tk(-.088 + kx * .044, -.098, .034, .04, crema, .034, 0, .006, .03)
    for kx in range(4): tk(-.066 + kx * .044, -.136, .034, .034, crema, .034, 0, .006, .03)
    # faros con faldón de hierba
    for sx in (-1, 1):
        c = (sx * .40, 1.47, -.70)
        lathe([(.03, 0), (.06, .01), (.088, .05), (.095, .09), (.085, .1)], c, (-PI / 2 - .33 + PI * 0, 0, 0), llanta, n=22, name='faro')
        lathe([(.085, .092), (.06, .108), (0, .116)], c, (-PI / 2 - .33, 0, 0), lente, n=22, name='lente', sharp=0)
        for kx in range(14):
            a = 2 * PI * kx / 14 + random.random() * .2; L_ = .1 + random.random() * .06
            p0 = Vector((c[0] + .085 * math.cos(a), c[1] + .03, c[2] + .085 * math.sin(a))); p1 = p0 + Vector((math.cos(a) * L_, -.02 + random.random() * .05, math.sin(a) * L_ - .03))
            tube([p0, (p0 + p1) / 2 + Vector((0, .01, -.01)), p1], .013, hierba, n=4, name='hoja', rads=[1, .8, .15], w=.7)

    # ---------------- butacas (carcasa oscura, cojines de lona)
    for sx in (-1, 1):
        x = sx * .27
        cushion(.5, .5, .06, (x, -.17, -.775), mat=casco, r=.03, puff=.008, name='carcasa_as')
        cushion(.5, .07, .66, (x, -.47, -.47), (.19, 0, 0), casco, r=.035, puff=.01, name='carcasa_resp')
        cushion(.42, .44, .07, (x, -.16, -.725), mat=lona, r=.03, puff=.018, name='cojin', w=1.2)
        cushion(.38, .06, .36, (x, -.425, -.52), (.19, 0, 0), lona, r=.03, puff=.016, name='cojin_resp', w=1.2)
        cushion(.3, .06, .14, (x, -.475, -.21), (.19, 0, 0), lona, r=.03, puff=.012, name='reposacabezas', w=1.1)
        for s2 in (-1, 1):   # orejas laterales
            cushion(.06, .42, .14, (x + s2 * .235, -.17, -.70), mat=casco, r=.025, puff=.006, name='oreja')
            cushion(.06, .1, .4, (x + s2 * .225, -.41, -.5), (.19, 0, 0), casco, r=.025, puff=.006, name='oreja_r')
    box(2 * HW - .02, .5, .06, (0, -.17, -.81), mat=tabla, bev=.006, name='base_asientos')

    # ---------------- barra de regazo (pieza móvil)
    AM, GM = alza(-.27, -.05, -.69, turq, acero)
    BZ = -.43; BY = .36; hx = HW - .04; piv['barra'] = (0, .6, -.76)
    pipe([(-hx, .6, -.76), (-(hx - .015), BY, BZ), ((hx - .015), BY, BZ), (hx, .6, -.76)], .019, .09, acero, n=12, fn=8, name='barra', part='barra', w=1.6)
    for sx in (-1, 1):
        bamboo([(sx * .07, BY, BZ), (sx * .46, BY, BZ)], .028, cana, n=12, node=.13, off=.03, name='funda', part='barra', w=1.6)
        cyl(.035, .05, (sx * (hx + .012), .6, -.76), (0, PI / 2, 0), acero, n=14, bev=.004, name='bisagra')

    # ---------------- jaula y techo de paja (solo detrás de la cabeza y encima: deja libre la vista hacia delante y arriba)
    ZR = .40; posts = [(-.5, 1), (.12, 1), (-.5, -1), (.12, -1)]
    for (y, sx) in posts:
        bamboo([(sx * (HW + .02), y, -.47 if y < -.4 else -.62), (sx * (HW + .06), y, ZR)], .03, cana, n=10, node=.3, name='poste', w=1.3)
    for sx in (-1, 1):
        bamboo([(sx * (HW + .06), -1.0, ZR), (sx * (HW + .06), .2, ZR)], .026, cana, n=10, name='larguero_techo')
        bamboo([(sx * (HW + .03), -.5, -.1), (sx * (HW + .055), -1.02, ZR - .03)], .02, cana, n=8, name='tornapunta')
    for y in (-.98, -.5, .12): bamboo([(-HW - .1, y, ZR), (HW + .1, y, ZR)], .024, cana, n=10, name='travesano_techo')
    # dos aguas de paja con flecos
    RX = .75; ZE = ZR + .02; ZC = ZR + .12
    for sx in (-1, 1):
        a = [(0, -1.08, ZC), (0, .22, ZC), (sx * RX, .22, ZE), (sx * RX, -1.08, ZE)]
        if sx > 0: a = a[::-1]
        o = slab(a, .05, paja, bev=.012, name='techo', seg=2)
        for kx in range(26):   # flecos del alero
            y = -1.06 + 1.26 * kx / 25 + random.random() * .02; L_ = .07 + random.random() * .07
            tube([(sx * (RX - .01), y, ZE - .03), (sx * (RX + .015), y + random.uniform(-.015, .015), ZE - .03 - L_)], .016, paja, n=4, name='fleco', rads=[1, .25], w=.6)
    for y in (-1.08, .22):
        for kx in range(22):
            x = -RX + 2 * RX * kx / 21; zz = ZE + (ZC - ZE) * (1 - abs(x) / RX) - .04; L_ = .06 + random.random() * .06
            tube([(x, y, zz), (x + random.uniform(-.015, .015), y + (.012 if y > 0 else -.012), zz - L_)], .016, paja, n=4, name='fleco', rads=[1, .25], w=.6)
    bamboo([(0, -1.1, ZC + .01), (0, .24, ZC + .01)], .028, cana, n=10, name='cumbrera')

    # ---------------- antorchas tiki (llamas = piezas móviles)
    tor = [(-(HW + .09), .62, -.12), ((HW + .09), .62, -.12), (-(HW + .12), -1.0, .40), ((HW + .12), -1.0, .40)]
    for i, (x, y, z) in enumerate(tor):
        base = -.62 if i < 2 else -.47
        bamboo([(x - math.copysign(.06, x), y, base), (x, y, z - .1)], .017, cana, n=8, node=.2, name='antorcha_palo', w=1.2)
        lathe([(.018, -.1), (.03, -.085), (.042, -.02), (.045, 0), (.03, .004), (.02, -.01)], (x, y, z), mat=estera, n=12, name='antorcha_cesta', w=1.2)
        torus(.036, .005, (x, y, z - .05), mat=cuerda, n=12, m=5, name='antorcha_atado')
        nm = 'llama%d' % i; piv[nm] = (x, y, z - .01); flame((x, y, z - .01), .13, fuego, part=nm, w=1.2)

    # ---------------- tablas de surf en los costados, cocos y cuerda en la cubierta trasera
    for sx, c1, c2 in ((-1, naranja, crema), (1, turq, crema)):   # tablas de surf tumbadas sobre el techo, atadas
        secs = []
        for t in range(13):
            u = t / 12; yy = -1.12 + 1.45 * u; wd = .2 * math.sin(PI * min(1, max(0, .06 + u * .9))) ** .6 + .01; th = .022 * math.sin(PI * (.1 + .8 * u)) + .004
            xx = sx * .37; zc = ZC - (ZC - ZE) * .37 / RX + .075
            secs.append([(xx + wd * math.cos(a), yy, zc + th * math.sin(a) - sx * (wd * math.cos(a)) * .13) for a in [2 * PI * j / 10 for j in range(10)]])
        loft(secs, c1, name='surf', sharp=0, w=.8)
        box(.04, 1.15, .006, (sx * .37, -.4, ZC - (ZC - ZE) * .37 / RX + .099), (0, sx * .13, 0), c2, bev=.002, name='surf_raya', w=.8)
        for yy in (-.85, .0): box(.46, .03, .012, (sx * .37, yy, ZC - (ZC - ZE) * .37 / RX + .1), (0, sx * .13, 0), cuerda, bev=.004, name='surf_atado', w=.8)
    for (x, y, r) in ((-.32, -.78, .075), (-.19, -.86, .07), (-.24, -.7, .065)):
        sphere(r, (x, y, -.47 + r * .9), coco, u=14, v=9, sca=(1, 1, 1.12), name='coco', w=.9)
    for k in range(3):
        torus(.11 - k * .004, .018, (.28, -.76, -.45 + k * .033), (0, 0, k * .7), cuerda, n=22, m=7, name='cuerda', w=.9)
    return piv


if __name__ == '__main__':
    mode = sys.argv[-1]
    reset(); piv = build()
    print('OBJETOS', len(OBJS))
    if mode == 'prev':
        previews(TAG, samples=24, dist=5.4)
    else:
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, pivots=piv, emis=True)
        export(TAG, objs + glass, {'ojo': (.27, 0, 0), 'mevi': ANC[0], 'agarre_mevi': ANC[1], 'agarre': (0, .36, -.43), 'foco_i': (-.40, 1.6, -.72), 'foco_d': (.40, 1.6, -.72)})
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
