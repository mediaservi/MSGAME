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
    cana = M('cana', color=(.5, .3, .07), rough=.42, noise=.75, noisescale=11, noisecol=(.2, .1, .025), bumpnoise=.25, bnscale=70, dirt=.85, dirtcol=(.07, .04, .015), wear=.25, wearcol=(.8, .68, .4))
    estera = M('estera', 'bamboo_wall', size=.42, tint=(1.45, 1.15, .62), sat=1.0, bump=1.0, dirt=.7, rmul=.9)
    estera2 = M('estera2', 'bamboo_wall', size=.42, tint=(1.3, 1.0, .52), sat=1.0, bump=1.0, dirt=.7, rot=PI / 2)
    talla = M('talla', color=(.46, .25, .1), rough=.6, bumpnoise=.5, bnscale=40, noise=.6, noisescale=22, noisecol=(.3, .15, .06), wear=.7, wearcol=(.72, .5, .26), dirt=.55, dirtcol=(.12, .06, .02))
    talla2 = M('talla2', 'rough_wood', size=.6, tint=(.36, .19, .09), sat=1.1, bump=1.0, wear=.5, wearcol=(.5, .3, .15), dirt=.9)
    tabla = M('tabla', 'weathered_brown_planks', size=1.0, tint=(.85, .6, .42), bump=.8, dirt=.8, rot=PI / 2)
    paja = M('paja', 'thatch', size=.75, tint=(2.3, 1.85, 1.0), sat=1.2, bump=1.0, dirt=.5, rmul=1.0)
    goma = M('goma', color=(.025, .025, .027), rough=.82, bumpnoise=.4, bnscale=120, dirt=.4, dirtcol=(.12, .08, .05), noise=.5, noisescale=7, noisecol=(.12, .09, .07))
    llanta = M('llanta', color=(.36, .2, .06), rough=.42, metal=.7, wear=.5, wearcol=(.6, .45, .25), dirt=.7)
    acero = M('acero', 'rusty_metal_02', size=.5, tint=(.4, .38, .37), sat=.3, metal=.9, rmul=.8, bump=.25, wear=.7, wearcol=(.7, .7, .68), wearrough=.3, dirt=.6)
    casco = M('casco', color=(.03, .033, .036), rough=.6, bumpnoise=.15, bnscale=200, dirt=.5, wear=.3, wearcol=(.2, .22, .22))
    lona = M('lona', color=(.1, .1, .105), rough=.8, bumpnoise=.5, bnscale=260, dirt=.5, noise=.3, noisescale=9, noisecol=(.16, .15, .14), wear=.4, wearcol=(.25, .24, .22))
    turq = M('turq', color=(.03, .36, .34), rough=.6, dirt=.7, wear=.9, wearcol=(.5, .34, .18), noise=.6, noisescale=14, noisecol=(.1, .28, .24))
    naranja = M('naranja', color=(.85, .28, .03), rough=.55, dirt=.5, wear=.6, wearcol=(.6, .45, .25), noise=.3, noisescale=12)
    crema = M('crema', color=(.85, .78, .55), rough=.6, dirt=.5, wear=.4, wearcol=(.55, .4, .25))
    rojo = M('rojo', color=(.6, .05, .03), rough=.55, dirt=.5, wear=.5, wearcol=(.55, .4, .25))
    hierba = M('hierba', color=(.2, .46, .05), rough=.8, noise=.6, noisescale=30, noisecol=(.35, .42, .08), dirt=.5, bumpnoise=.5, bnscale=90)
    lente = M('lente', color=(.75, .6, .3), rough=.15, emit=(1, .72, .32), estr=.55, dirt=.35)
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
            knobby(WR, WW, c, sx, goma, llanta, nm, spokes=5)
            rr_ = WR * .52; xo_ = sx * (WX + WW * .5 + .002)
            lathe([(0, -.01), (rr_ * 1.04, -.01), (rr_ * 1.06, .012), (rr_ * .96, .022), (rr_ * .86, .008), (rr_ * .42, .012), (rr_ * .3, .03), (0, .03)], (xo_, y, RZ + WR), (0, sx * PI / 2, 0), llanta, n=28, name='plato', part=nm, w=.9)
            for kk in range(8): cyl(rr_ * .1, .02, (xo_ + sx * .006, y + rr_ * .63 * math.cos(kk * PI / 4), RZ + WR + rr_ * .63 * math.sin(kk * PI / 4)), (0, PI / 2, 0), casco, n=10, bev=.003, name='plato_agujero', part=nm, w=.7)
            cyl(rr_ * .24, .03, (xo_ + sx * .03, y, RZ + WR), (0, PI / 2, 0), llanta, n=14, bev=.006, name='plato_buje', part=nm, w=.8)

    # ---------------- suelo y bañera
    for k in range(6):
        box(2 * HW / 6 - .006, 1.35, .035, (-HW + (2 * HW / 6) * (k + .5), .05, FL - .018), mat=tabla, bev=.004, name='suelo')
    # perfil lateral de la carrocería (y, z): cola, puerta baja, capó
    ZB = -.92
    side = [(-1.06, ZB + .06), (-1.06, -.40), (-.44, -.40), (-.36, -.54), (.5, -.54), (.6, -.40), (.95, -.43), (1.40, -.52), (1.47, -.60), (1.47, ZB + .04)]
    for sx in (-1, 1):
        pts = [(sx * HW, y, z) for (y, z) in side]
        if sx > 0: pts = pts[::-1]
        slab(pts, .03, estera, bev=.004, name='lateral')
        # cañas del marco
        top = [(sx * (HW + .012), y, z + .012) for (y, z) in side[1:9]]
        bamboo(fillet(top, .03, 3), .024, cana, n=10, name='marco_sup', w=1.2)
        bamboo([(sx * (HW + .012), -1.06, ZB + .05), (sx * (HW + .012), 1.47, ZB + .04)], .026, cana, n=10, name='marco_inf')
        for y, z in ((-1.06, -.40), (-.40, -.47), (.55, -.47), (1.46, -.60)):
            bamboo([(sx * (HW + .012), y, ZB + .03), (sx * (HW + .012), y, z + .01)], .021, cana, n=8, off=.1, name='marco_v')
        # puerta pintada con el dorsal
        slab([(sx * (HW + .006), -.33, -.865), (sx * (HW + .006), .46, -.865), (sx * (HW + .006), .46, -.565), (sx * (HW + .006), -.33, -.565)][::(1 if sx < 0 else -1)], .012, turq, bev=.003, name='puerta')
        slab([(sx * (HW + .024), -.33, -.865), (sx * (HW + .024), -.12, -.865), (sx * (HW + .024), .06, -.565), (sx * (HW + .024), -.33, -.565)][::(1 if sx < 0 else -1)], .006, naranja, bev=.002, name='puerta_b')
        slab([(sx * (HW + .024), .30, -.865), (sx * (HW + .024), .46, -.865), (sx * (HW + .024), .46, -.565), (sx * (HW + .024), .38, -.565)][::(1 if sx < 0 else -1)], .006, rojo, bev=.002, name='puerta_c')
        box(.014, .56, .066, (sx * (HW + .006), -.75, -.45), mat=talla2, bev=.003, name='cenefa', w=.9)      # cenefa tallada en zigzag
        for kx in range(6):
            up = kx % 2 == 0; tri = [(-.04, -.022), (.04, -.022), (0, .022)] if up else [(-.04, .022), (0, -.022), (.04, .022)]
            prism(tri, .01, (sx * (HW + .015), -.98 + kx * .092, -.45), (0, 0, PI / 2), crema if up else naranja, bev=.002, name='cenefa_t', w=.9)
        t = text('01', 'lilita-one', .24, (sx * (HW + .027), .12, -.715), (PI / 2, 0, sx * PI / 2), crema, ext=.002, name='dorsal', w=.9)
        # aletas angulosas sobre las ruedas
        for y in AX:
            a = [(sx * HW, y - .44, -.60), (sx * HW, y + .44, -.60), (sx * (WX + WW * .55), y + .30, -.56), (sx * (WX + WW * .55), y - .30, -.56)]
            if sx < 0: a = a[::-1]
            slab(a, .025, tabla, bev=.004, name='aleta')
            ed = [(sx * (HW + .0), y - .44, -.588), (sx * (WX + WW * .55), y - .30, -.548), (sx * (WX + WW * .55), y + .30, -.548), (sx * HW, y + .44, -.588)]
            bamboo(fillet(ed, .03, 3), .02, cana, n=8, name='aleta_marco')
        # asidero junto a la puerta y tabla de surf en el costado
        pipe([(sx * (HW + .012), -.25, -.53), (sx * (HW + .012), -.25, -.465), (sx * (HW + .012), .32, -.465), (sx * (HW + .012), .32, -.53)], .014, .035, acero, n=10, name='asa_puerta', w=1.4)
    # capó, frente y cola
    hood = [(.6, -.40), (.95, -.43), (1.40, -.52)]
    for i in range(2):
        (ya, za), (yb, zb) = hood[i], hood[i + 1]
        slab([(-HW, ya, za), (HW, ya, za), (HW, yb, zb), (-HW, yb, zb)], .03, estera2, bev=.004, name='capo')
        bamboo([(-HW - .01, yb, zb + .012), (HW + .01, yb, zb + .012)], .022, cana, n=8, name='capo_cana')
    bamboo([(0, .6, -.385), (0, .95, -.415), (0, 1.40, -.505)], .02, cana, n=8, name='capo_centro')
    slab([(-HW, 1.40, -.52), (HW, 1.40, -.52), (HW, 1.47, -.60), (-HW, 1.47, -.60)], .03, estera2, bev=.004, name='morro1')
    slab([(-HW, 1.47, -.60), (HW, 1.47, -.60), (HW, 1.47, ZB + .04), (-HW, 1.47, ZB + .04)], .03, estera, bev=.004, name='morro2')
    bamboo([(-HW - .01, 1.48, -.595), (HW + .01, 1.48, -.595)], .022, cana, n=8, name='morro_cana')
    # viga tallada bajo los faros, con zigzag y pilotos
    box(1.06, .04, .085, (0, 1.49, -.835), mat=talla2, bev=.006, name='viga_morro', w=.9)
    for sx in (-1, 1):
        box(.11, .02, .04, (sx * .30, 1.515, -.835), mat=lente, bev=.004, name='piloto', w=.9)
        for kx, xx in enumerate((.19, .41, .475)):
            prism([(-.026, -.022), (.026, -.022), (0, .022)] if kx % 2 == 0 else [(-.026, .022), (0, -.022), (.026, .022)], .01, (sx * xx, 1.513, -.835), mat=crema if kx % 2 == 0 else naranja, bev=.002, name='viga_t', w=.9)
    for kx in range(7): box(.012, .03, .1, (-.27 + kx * .09, 1.475, -.905), mat=casco, bev=.003, name='rejilla', w=.5)
    slab([(HW, -1.06, ZB + .06), (HW, -1.06, -.40), (-HW, -1.06, -.40), (-HW, -1.06, ZB + .06)], .03, estera, bev=.004, name='cola')
    slab([(-HW, -1.06, -.47), (HW, -1.06, -.47), (HW, -.44, -.47), (-HW, -.44, -.47)], .03, tabla, bev=.004, name='cubierta_tras')
    bamboo([(-HW - .01, -1.07, -.388), (HW + .01, -1.07, -.388)], .024, cana, n=10, name='cola_cana')
    # salpicadero (hacia el viajero) con asidero
    slab([(HW, .6, -.40), (-HW, .6, -.40), (-HW, .52, -.74), (HW, .52, -.74)], .03, tabla, bev=.004, name='salpicadero')
    bamboo([(-HW - .01, .6, -.388), (HW + .01, .6, -.388)], .026, cana, n=10, name='cana_salp', w=1.4)
    pipe([(-.47, .54, -.50), (-.47, .44, -.47), (-.06, .44, -.47), (-.06, .54, -.50)], .0135, .04, acero, n=10, name='asa_frente', w=1.5)
    # parachoques de bambú
    for y, zz in ((1.6, -.935),):
        bamboo([(-.8, y, zz), (.8, y, zz)], .05, cana, n=12, node=.34, name='parachoques')
        for sx in (-1, 1): box(.05, .12, .05, (sx * .3, y - .06, zz), mat=acero, bev=.006, w=.5)
    bamboo([(-.72, -1.14, -.9), (.72, -1.14, -.9)], .045, cana, n=12, node=.34, name='parachoques_tras')
    for sx in (-1, 1): box(.05, .1, .05, (sx * .3, -1.1, -.9), mat=acero, bev=.006, w=.5)

    # ---------------- máscara tiki grande en el morro (talla de madera), entre los faros
    def mascara(my, mz, TI, MS_, x0=0.0, gira=False):
        n0 = len(OBJS)
        def tk(dx, dz, sx_, sz_, mat_, dy=0, ry=0, bev=.012, th=.04):
            return box(sx_ * MS_, th, sz_ * MS_, (dx * MS_, my + dy - dz * MS_ * math.tan(-TI), mz + dz * MS_), (TI, ry, 0), mat_, bev=bev, seg=2, name='tiki', w=1.1)
        prism([(a_ * MS_, b_ * MS_) for a_, b_ in [(-.125, -.235), (.125, -.235), (.165, -.06), (.16, .19), (.1, .245), (-.1, .245), (-.16, .19), (-.165, -.06)]], .07, (0, my - .02, mz), (TI, 0, 0), talla, bev=.016, name='tiki_base', w=1.0)
        for kx in range(3): tk(0, .215 - kx * .028, .2 - kx * .0, .012, talla2, .026, 0, .003, .03)      # surcos de la frente
        for sx in (-1, 1):
            tk(sx * .078, .105, .17, .058, talla, .04, sx * .36, .016, .07)                               # cejas en uve (enfadado)
            tk(sx * .078, .05, .1, .04, casco, .028, sx * .36, .01, .03)                                  # ojos hundidos
            tk(sx * .072, .05, .035, .022, lente, .034, sx * .36, .006, .03)
            tk(sx * .135, -.07, .018, .16, talla2, .026, sx * -.12, .004, .03)                            # surcos de las mejillas
            tk(sx * .108, -.06, .014, .12, talla2, .026, sx * -.12, .004, .03)
        prism([(a_ * MS_, b_ * MS_) for a_, b_ in [(-.05, -.075), (.05, -.075), (.028, .085), (-.028, .085)]], .08, (0, my + .028, mz - .013), (TI, 0, 0), talla, bev=.016, name='tiki_nariz', w=1.0)
        tk(0, -.15, .2, .1, casco, .022, 0, .014)                                                         # boca abierta
        for kx in range(4): tk(-.066 + kx * .044, -.118, .036, .042, crema, .036, 0, .007, .03)
        for kx in range(4): tk(-.066 + kx * .044, -.182, .036, .042, crema, .036, 0, .007, .03)
        tk(0, -.222, .17, .03, talla, .03, 0, .01, .05)                                                   # barbilla
        if gira or x0:
            Mx = Matrix.Translation((x0, my, 0)) @ (Matrix.Rotation(PI, 4, 'Z') if gira else Matrix.Identity(4)) @ Matrix.Translation((0, -my, 0))
            for o in OBJS[n0:]: o.matrix_world = Mx @ o.matrix_world
    mascara(1.52, -.61, -.1, 1.3)
    # Josep 08-12 11:17: ninguna máscara de cara al pasajero (solo la tallada del morro)
    # faros grandes con corona de hierba
    for sx in (-1, 1):
        c = (sx * .40, 1.48, -.70)
        lathe([(.03, 0), (.06, .01), (.082, .05), (.088, .09), (.076, .1)], c, (-PI / 2, 0, 0), acero, n=24, name='faro')
        lathe([(.076, .092), (.055, .108), (0, .116)], c, (-PI / 2, 0, 0), lente, n=24, name='lente', sharp=0)
        for kx in range(22):
            a = 2 * PI * kx / 22 + random.random() * .2; L_ = .1 + random.random() * .08
            p0 = Vector((c[0] + .078 * math.cos(a), c[1] + .03, c[2] + .078 * math.sin(a))); p1 = p0 + Vector((math.cos(a) * L_, -.02 + random.random() * .06, math.sin(a) * L_ - .02))
            tube([p0, (p0 + p1) / 2 + Vector((0, .012, 0)), p1], .014, hierba, n=4, name='hoja', rads=[1, .8, .15], w=.7)
    # volante delante de quien viaja
    vc = Vector((.27, .5, -.455)); o = torus(.125, .014, tuple(vc), (0, 0, 0), casco, n=28, m=8, name='volante', w=1.4); o.rotation_euler = Euler((PI / 2 - .5, 0, 0))
    vn = Vector((0, math.cos(.5), math.sin(.5))) * -1; ex = Vector((1, 0, 0)); ez = vn.cross(ex)
    for a in (PI / 2, PI * 7 / 6, PI * 11 / 6): tube([vc, vc + (ex * math.cos(a) + ez * math.sin(a)) * .12], .01, casco, n=6, name='volante_radio', w=1.2)
    tube([vc, (.27, .62, -.53)], .018, acero, n=8, name='columna', w=1.0); cyl(.03, .02, tuple(vc), (PI / 2 - .5, 0, 0), llanta, n=14, bev=.004, name='volante_buje', w=1.2)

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
    ZR = .40; posts = [(-.5, 1), (.6, 1), (-.5, -1), (.6, -1)]
    for (y, sx) in posts:
        bamboo([(sx * (HW + .02), y, -.40), (sx * (HW + .06), y, ZR)], .03, cana, n=10, node=.3, name='poste', w=1.3)
    for sx in (-1, 1):
        bamboo([(sx * (HW + .06), -1.0, ZR), (sx * (HW + .06), .68, ZR)], .026, cana, n=10, name='larguero_techo')
        bamboo([(sx * (HW + .03), -.5, -.1), (sx * (HW + .055), -1.02, ZR - .03)], .02, cana, n=8, name='tornapunta')
    for y in (-.98, -.5, .6): bamboo([(-HW - .1, y, ZR), (HW + .1, y, ZR)], .024, cana, n=10, name='travesano_techo')
    # dos aguas de paja con flecos
    RX = .74; ZE = ZR + .02; ZC = ZR + .25
    for sx in (-1, 1):
        a = [(0, -1.08, ZC), (0, .70, ZC), (sx * RX, .70, ZE), (sx * RX, -1.08, ZE)]
        if sx > 0: a = a[::-1]
        o = slab(a, .085, paja, bev=.02, name='techo', seg=2)
        for kx in range(40):   # flecos del alero
            y = -1.06 + 1.74 * kx / 39 + random.random() * .02; L_ = .12 + random.random() * .12
            tube([(sx * (RX - .01), y, ZE - .03), (sx * (RX + .015), y + random.uniform(-.015, .015), ZE - .03 - L_)], .022, paja, n=4, name='fleco', rads=[1, .25], w=.6)
    for y in (-1.08, .70):
        for kx in range(22):
            x = -RX + 2 * RX * kx / 21; zz = ZE + (ZC - ZE) * (1 - abs(x) / RX) - .07; L_ = .1 + random.random() * .1
            tube([(x, y, zz), (x + random.uniform(-.015, .015), y + (.012 if y > 0 else -.012), zz - L_)], .022, paja, n=4, name='fleco', rads=[1, .25], w=.6)
    bamboo([(0, -1.1, ZC + .01), (0, .74, ZC + .01)], .028, cana, n=10, name='cumbrera')
    prism([(-.07, -.13), (.07, -.13), (.1, -.03), (.09, .1), (.05, .14), (-.05, .14), (-.09, .1), (-.1, -.03)], .035, (0, .735, ZE + .06), mat=talla, bev=.01, name='escudo', w=.9)   # escudo tallado
    for sx in (-1, 1): box(.03, .012, .15, (sx * .032, .755, ZE + .06), mat=talla2, bev=.006, name='escudo_ranura', w=.9)

    # ---------------- antorchas tiki (llamas = piezas móviles)
    # Josep 08-12: sin antorchas delante (solo las dos de atrás; conservan los nombres llama2 y llama3)
    tor = []   # Josep 08-12 11:17: el vehículo no lleva ninguna antorcha
    for i, (x, y, z) in enumerate(tor, 2):
        base = -.40
        bamboo([(x - math.copysign(.06, x), y, base), (x, y, z - .1)], .017, cana, n=8, node=.2, name='antorcha_palo', w=1.2)
        lathe([(.018, -.1), (.03, -.085), (.042, -.02), (.045, 0), (.03, .004), (.02, -.01)], (x, y, z), mat=estera, n=12, name='antorcha_cesta', w=1.2)
        torus(.036, .005, (x, y, z - .05), mat=cuerda, n=12, m=5, name='antorcha_atado')
        nm = 'llama%d' % i; piv[nm] = (x, y, z - .01); flame((x, y, z - .01), .13, fuego, part=nm, w=1.2)

    # ---------------- tablas de surf en los costados, cocos y cuerda en la cubierta trasera
    secs = []; XS_ = -(HW + .17); ZS_ = -.515
    for t in range(13):
        u = t / 12; yy = .22 + 1.3 * u; wd = .15 * math.sin(PI * min(1, max(0, .06 + u * .9))) ** .6 + .008; th = .02 * math.sin(PI * (.1 + .8 * u)) + .004
        secs.append([(XS_ + wd * math.cos(a), yy, ZS_ + th * math.sin(a) + .04 * (u - .5)) for a in [2 * PI * j / 10 for j in range(10)]])
    loft(secs, crema, name='surf', sharp=0, w=.9)
    box(.035, 1.0, .006, (XS_, .87, ZS_ + .024), (.04, 0, 0), turq, bev=.002, name='surf_raya', w=.9)
    for dx_ in (-.07, .07): box(.018, .9, .006, (XS_ + dx_, .87, ZS_ + .021), (.04, 0, 0), naranja, bev=.002, name='surf_raya', w=.9)
    for yy in (.55, 1.2): box(.36, .03, .05, (XS_, yy, ZS_ + .0), (0, 0, 0), cuerda, bev=.008, name='surf_atado', w=.8)
    for (x, y, r) in ((-.32, -.78, .075), (-.19, -.86, .07), (-.24, -.7, .065)):
        sphere(r, (x, y, -.47 + r * .9), coco, u=14, v=9, sca=(1, 1, 1.12), name='coco', w=.9)
    for kx in range(9):
        a = 2 * PI * kx / 9 + random.random() * .4; L_ = .16 + random.random() * .1; p0 = Vector((.05, -.95, -.46))
        tube([p0, p0 + Vector((math.cos(a) * L_ * .5, math.sin(a) * L_ * .3, L_ * .8)), p0 + Vector((math.cos(a) * L_ * 1.1, math.sin(a) * L_ * .7, L_ * .75))], .016, hierba, n=4, name='planta', rads=[1, .9, .15], w=.7)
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
        export(TAG, objs + glass, {'ojo': (.27, 0, 0), 'mevi': ANC[0], 'agarre_mevi': ANC[1], 'agarre': (0, .36, -.43), 'foco_i': (-.40, 1.62, -.70), 'foco_d': (.40, 1.62, -.70)})
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
