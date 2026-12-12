# VULKAN · buggy tiki: carrocería de estera de bambú con marco de cañas, ruedas todoterreno de adorno sobre bogies de raíl, máscara tiki, butacas, techo de paja y antorchas.
import sys, math, os
sys.path.insert(0, '/home/user/veh/src')
from lib import *

TAG = 'volcan'
RZ = -1.25; FL = -.84
HW = .56                      # media anchura de la carrocería
WR = .33; WW = .25; WX = .745  # ruedas de adorno
AX = [1.02, -.66]
random.seed(7)


def atado(p, eje='z', r=.032, n=4):
    """Atadura de cuerda: varias vueltas alrededor de una caña en el punto p (eje = dirección de la caña)."""
    rot = {'x': (0, PI / 2, 0), 'y': (PI / 2, 0, 0), 'z': (0, 0, 0)}[eje]; d = {'x': Vector((1, 0, 0)), 'y': Vector((0, 1, 0)), 'z': Vector((0, 0, 1))}[eje]
    for k in range(n):
        torus(r, .007, tuple(Vector(p) + d * (k - (n - 1) / 2) * .013), rot, ATA[0], n=12, m=5, name='atado', w=.9)


ATA = []


def build():
    cana = M('cana', color=(.4, .21, .045), rough=.42, noise=.75, noisescale=11, noisecol=(.2, .1, .025), bumpnoise=.25, bnscale=70, dirt=.85, dirtcol=(.07, .04, .015), wear=.25, wearcol=(.62, .45, .2))
    estera = M('estera', 'bamboo_wall', size=.42, tint=(1.45, 1.15, .62), sat=1.0, bump=1.0, dirt=.7, rmul=.9)
    estera2 = M('estera2', 'bamboo_wall', size=.42, tint=(1.3, 1.0, .52), sat=1.0, bump=1.0, dirt=.7, rot=PI / 2)
    talla = M('talla', color=(.46, .25, .1), rough=.6, bumpnoise=.5, bnscale=40, noise=.6, noisescale=22, noisecol=(.3, .15, .06), wear=.7, wearcol=(.72, .5, .26), dirt=.55, dirtcol=(.12, .06, .02))
    talla3 = M('talla3', color=(.27, .13, .05), rough=.62, bumpnoise=.5, bnscale=40, noise=.6, noisescale=22, noisecol=(.18, .085, .035), wear=.8, wearcol=(.6, .38, .18), dirt=.6, dirtcol=(.06, .03, .012))
    talla4 = M('talla4', color=(.34, .165, .065), rough=.6, bumpnoise=.35, bnscale=60, noise=.7, noisescale=14, noisecol=(.2, .1, .04), dirt=0, wear=0)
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
    turq2 = M('turq2', color=(.2, .62, .56), rough=.5, dirt=.5, wear=.5, wearcol=(.75, .7, .55), noise=.4, noisescale=10, noisecol=(.04, .45, .42))
    crema = M('crema', color=(.85, .78, .55), rough=.6, dirt=.5, wear=.4, wearcol=(.55, .4, .25))
    rojo = M('rojo', color=(.6, .05, .03), rough=.55, dirt=.5, wear=.5, wearcol=(.55, .4, .25))
    hierba = M('hierba', color=(.12, .32, .04), rough=.8, noise=.6, noisescale=30, noisecol=(.35, .42, .08), dirt=.5, bumpnoise=.5, bnscale=90)
    hierba2 = M('hierba2', color=(.06, .2, .03), rough=.8, noise=.5, noisescale=30, noisecol=(.2, .36, .06), dirt=.5)
    lente = M('lente', color=(.75, .6, .3), rough=.15, emit=(1, .72, .32), estr=.55, dirt=.35)
    fuego = M('fuego', color=(.3, .1, .0), rough=.5, emit=(1, .42, .06), estr=1.0, dirt=0)
    coco = M('coco', color=(.2, .11, .05), rough=.9, bumpnoise=.9, bnscale=120, dirt=.5)
    cuero = M('cuero', color=(.2, .085, .035), rough=.5, bumpnoise=.45, bnscale=170, dirt=.55, noise=.4, noisescale=8, noisecol=(.3, .14, .06), wear=.55, wearcol=(.42, .24, .12))
    cuerda = M('cuerda', color=(.42, .29, .15), rough=.9, bumpnoise=.9, bnscale=90, dirt=.6)
    piv = {}; ATA.append(cuerda)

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
        box(.014, .56, .066, (sx * (HW + .006), -.75, -.45), mat=talla2, bev=.003, name='cenefa', w=.9)      # cenefa tallada en zigzag
        for kx in range(6):
            up = kx % 2 == 0; tri = [(-.04, -.022), (.04, -.022), (0, .022)] if up else [(-.04, .022), (0, -.022), (.04, .022)]
            prism(tri, .01, (sx * (HW + .015), -.98 + kx * .092, -.45), (0, 0, PI / 2), crema if up else naranja, bev=.002, name='cenefa_t', w=.9)
        t = text('01', 'lilita-one', .18, (sx * (HW + .027), .12, -.715), (PI / 2, 0, sx * PI / 2), crema, ext=.002, name='dorsal', w=.9)
        # aletas angulosas sobre las ruedas
        for y in AX:
            a = [(sx * HW, y - .44, -.60), (sx * HW, y + .44, -.60), (sx * (WX + WW * .55), y + .30, -.56), (sx * (WX + WW * .55), y - .30, -.56)]
            if sx < 0: a = a[::-1]
            slab(a, .025, tabla, bev=.004, name='aleta')
            ed = [(sx * (HW + .0), y - .44, -.588), (sx * (WX + WW * .55), y - .30, -.548), (sx * (WX + WW * .55), y + .30, -.548), (sx * HW, y + .44, -.588)]
            bamboo(fillet(ed, .03, 3), .02, cana, n=8, name='aleta_marco')
        # asidero junto a la puerta y tabla de surf en el costado
        pipe([(sx * (HW + .012), -.25, -.53), (sx * (HW + .012), -.25, -.465), (sx * (HW + .012), .32, -.465), (sx * (HW + .012), .32, -.53)], .014, .035, acero, n=10, name='asa_puerta', w=1.4)
        for yy in (-.25, .32): box(.03, .06, .014, (sx * (HW + .012), yy, -.535), mat=llanta, bev=.004, name='asa_pletina', w=1.1)
    # capó, frente y cola
    hood = [(.6, -.40), (.95, -.43), (1.40, -.52)]
    for i in range(2):
        (ya, za), (yb, zb) = hood[i], hood[i + 1]
        slab([(-HW, ya, za), (HW, ya, za), (HW, yb, zb), (-HW, yb, zb)], .03, estera2, bev=.004, name='capo')
        bamboo([(-HW - .01, yb, zb + .012), (HW + .01, yb, zb + .012)], .022, cana, n=8, name='capo_cana')
    bamboo([(0, .6, -.385), (0, .95, -.415), (0, 1.40, -.505)], .02, cana, n=8, name='capo_centro')
    for (yy, zz) in ((.6, -.385), (.95, -.415), (1.40, -.505)):
        atado((0, yy, zz + .004), 'x', .03)
        for sx in (-1, 1): atado((sx * (HW - .02), yy, zz + .01), 'x', .034)
    for sx in (-1, 1):
        for (yy, zz) in ((-1.06, -.40), (-.44, -.40), (1.46, -.60)): atado((sx * (HW + .012), yy, zz - .05), 'z', .03)
        for yy in (-1.0, -.4, .55, 1.4): atado((sx * (HW + .012), yy, ZB + .045), 'y', .034)
    slab([(-HW, 1.40, -.52), (HW, 1.40, -.52), (HW, 1.47, -.60), (-HW, 1.47, -.60)], .03, estera2, bev=.004, name='morro1')
    slab([(-HW, 1.47, -.60), (HW, 1.47, -.60), (HW, 1.47, ZB + .04), (-HW, 1.47, ZB + .04)], .03, talla2, bev=.004, name='morro2')
    bamboo([(-HW - .01, 1.48, -.595), (HW + .01, 1.48, -.595)], .022, cana, n=8, name='morro_cana')
    # viga tallada bajo los faros, con zigzag y pilotos
    box(1.06, .04, .085, (0, 1.49, -.87), mat=talla, bev=.006, name='viga_morro', w=.9)
    for sx in (-1, 1):
        box(.11, .02, .04, (sx * .33, 1.515, -.87), mat=lente, bev=.004, name='piloto', w=.9)
        for kx, xx in enumerate((.06, .12, .18, .24, .42, .48)):
            prism([(-.026, -.022), (.026, -.022), (0, .022)] if kx % 2 == 0 else [(-.026, .022), (0, -.022), (.026, .022)], .01, (sx * xx, 1.513, -.87), mat=talla2, bev=.002, name='viga_t', w=.9)
    slab([(HW, -1.06, ZB + .06), (HW, -1.06, -.40), (-HW, -1.06, -.40), (-HW, -1.06, ZB + .06)], .03, estera, bev=.004, name='cola')
    slab([(-HW, -1.06, -.47), (HW, -1.06, -.47), (HW, -.44, -.47), (-HW, -.44, -.47)], .03, tabla, bev=.004, name='cubierta_tras')
    bamboo([(-HW - .01, -1.07, -.388), (HW + .01, -1.07, -.388)], .024, cana, n=10, name='cola_cana')
    # salpicadero (hacia el viajero) con asidero
    slab([(HW, .6, -.40), (-HW, .6, -.40), (-HW, .52, -.74), (HW, .52, -.74)], .03, tabla, bev=.004, name='salpicadero')
    bamboo([(-HW - .01, .6, -.388), (HW + .01, .6, -.388)], .026, cana, n=10, name='cana_salp', w=1.4)
    pipe([(-.47, .578, -.50), (-.47, .45, -.47), (-.06, .45, -.47), (-.06, .578, -.50)], .0135, .04, acero, n=10, name='asa_frente', w=1.5)
    for gx in (-.47, -.06): tube([Vector((gx, .578, -.50)), Vector((gx, .562, -.496))], .028, llanta, n=14, name='asa_brida', w=1.2)
    # parachoques de bambú
    for y, zz in ((1.6, -.935),):
        bamboo([(-.8, y, zz), (.8, y, zz)], .05, cana, n=12, node=.34, name='parachoques')
        for sx in (-1, 1): atado((sx * .3, y, zz), 'x', .058, 5); atado((sx * .7, y, zz), 'x', .058, 3)
        for sx in (-1, 1): box(.05, .12, .05, (sx * .3, y - .06, zz), mat=acero, bev=.006, w=.5)
    bamboo([(-.72, -1.14, -.9), (.72, -1.14, -.9)], .045, cana, n=12, node=.34, name='parachoques_tras')
    for sx in (-1, 1): box(.05, .1, .05, (sx * .3, -1.1, -.9), mat=acero, bev=.006, w=.5)

    # ---------------- máscara tiki grande en el morro (talla de madera), entre los faros
    def mascara(my, mz, TI, MS_, x0=0.0, gira=False):
        n0 = len(OBJS); MX = 1.32
        def tk(dx, dz, sx_, sz_, mat_, dy=0, ry=0, bev=.012, th=.04):
            return box(sx_ * MS_ * MX, th * MS_ * .8, sz_ * MS_, (dx * MS_ * MX, my + dy * MS_ * .8 - dz * MS_ * math.tan(-TI), mz + dz * MS_), (TI, ry, 0), mat_, bev=min(bev, .012 * MS_), seg=2, name='tiki', w=1.1)
        prism([(a_ * MS_ * MX, b_ * MS_) for a_, b_ in [(-.125, -.19), (.125, -.19), (.165, -.06), (.16, .17), (.1, .205), (0, .235), (-.1, .205), (-.16, .17), (-.165, -.06)]], .06 * MS_, (0, my - .012, mz), (TI, 0, 0), talla3, bev=.02, name='tiki_base', w=1.0)
        for kx in range(2): tk(0, .178 - kx * .026, .2, .01, casco, .026, 0, .003, .03)                  # surcos de la frente
        for sx in (-1, 1):
            tk(sx * .08, .092, .18, .06, talla3, .045, sx * -.34, .018, .08)                              # cejas en uve, de la misma madera
            tk(sx * .078, .032, .1, .034, casco, .028, sx * -.28, .01, .03)                               # ojos rasgados hundidos
            tk(sx * .078, .031, .074, .016, lente, .033, sx * -.28, .005, .03)                            # brasa dentro del ojo
            for kz in range(3): prism([(-.02 * MS_, -.014 * MS_), (.02 * MS_, -.014 * MS_), (0, .016 * MS_)], .012, (sx * .185 * MS_, my + .024 * MS_, mz - .03 * MS_ - kz * .045 * MS_), (TI, 0, 0), casco, bev=.002, name='tiki_talla', w=1.0)
        prism([(a_ * MS_ * MX, b_ * MS_) for a_, b_ in [(-.045, -.085), (.045, -.085), (.024, .07), (-.024, .07)]], .07 * MS_, (0, my + .022 * MS_, mz - .013 * MS_), (TI, 0, 0), talla3, bev=.01, name='tiki_nariz', w=1.0)
        tk(0, -.135, .22, .078, casco, .022, 0, .012)                                                     # boca rectangular
        for kx in range(5): tk(-.08 + kx * .04, -.114, .032, .03, talla3, .034, 0, .006, .03)
        for kx in range(5): tk(-.08 + kx * .04, -.156, .032, .03, talla3, .034, 0, .006, .03)
        if gira or x0:
            Mx = Matrix.Translation((x0, my, 0)) @ (Matrix.Rotation(PI, 4, 'Z') if gira else Matrix.Identity(4)) @ Matrix.Translation((0, -my, 0))
            for o in OBJS[n0:]: o.matrix_world = Mx @ o.matrix_world
    # Josep 08-12 15:21: la máscara del capó es la misma talla que los tikis del recorrido (packs/onride/volcan/tiki-cartel.glb, de fuentes/onride-volcan/tiki_cartel.py):
    # su cabeza entera, achatada y a ras del morro; por detrás queda la nuca redonda de la talla, no una tabla
    def tikimask(Y0=1.37, Z0=-.865, SX=.98, SH=.62, SD=.40, CUT=.30, TOP=.835):
        antes = set(bpy.data.objects)
        gl_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tiki-cartel.glb')
        if not os.path.exists(gl_): gl_ = '/home/user/msgame/packs/onride/volcan/tiki-cartel.glb'   # en el repo: packs/onride/volcan/tiki-cartel.glb
        bpy.ops.import_scene.gltf(filepath=gl_)
        nuevos = [o for o in bpy.data.objects if o not in antes]
        src = [o for o in nuevos if o.type == 'MESH' and 'tikiA' in o.name][0]
        bm = bmesh.new(); bm.from_mesh(src.data); bm.transform(src.matrix_world)
        for o in nuevos: bpy.data.objects.remove(o)
        for l in list(bm.loops.layers.color): bm.loops.layers.color.remove(l)
        for l in list(bm.verts.layers.color): bm.verts.layers.color.remove(l)
        g = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, CUT), plane_no=(0, 0, -1), clear_outer=True)
        g = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, TOP), plane_no=(0, 0, 1), clear_outer=True)
        bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary])
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        for v in bm.verts:   # importado: x, -frente, alto  →  vehículo: x, frente hacia +y, alto
            x, y, z = v.co; v.co = (x * SX, Y0 + (-y + .15) * SD, Z0 + (z - CUT) * SH)
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.normal_update()
        vol = sum(f.calc_center_median().dot(f.normal) * f.calc_area() for f in bm.faces)   # >0: normales hacia fuera
        print('TIKI vol', round(vol, 4))
        if vol < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
        ob = bm_fin(bm, 'tiki_capo', talla3, sharp=0, wn=False, w=1.6)
        md = ob.modifiers.new('dec', 'DECIMATE'); md.ratio = 11000 / max(1, len(ob.data.polygons))
        print('TIKI', len(ob.data.polygons), [round(c, 3) for c in ob.bound_box[0]], [round(c, 3) for c in ob.bound_box[6]])
        for sx in (-1, 1):   # brasa en las cuencas
            sphere(.01, (sx * .086 * SX, Y0 + (.126 + .15) * SD, Z0 + (.665 - CUT) * SH), lente, 14, 8, (3.0, .55, .8), (0, sx * -.16, 0), name='tiki_brasa', w=1.0)
        box(.27, .012, .115, (0, Y0 + .08, Z0 + (.436 - CUT) * SH), mat=casco, bev=.004, name='tiki_fondo_boca', w=1.0)   # el interior de la boca, oscuro (si no se ve el capó a través)
    tikimask()
    # Josep 08-12 11:17: ninguna máscara de cara al pasajero (solo la tallada del morro)
    # faros grandes con corona de hierba
    for sx in (-1, 1):
        c = (sx * .36, 1.48, -.665)
        lathe([(.03, 0), (.06, .01), (.082, .05), (.088, .09), (.076, .1)], c, (-PI / 2, 0, 0), acero, n=24, name='faro')
        lathe([(.076, .092), (.055, .108), (0, .116)], c, (-PI / 2, 0, 0), lente, n=24, name='lente', sharp=0)
        for kx in range(64):
            a = 2 * PI * kx / 64 + random.random() * .2; L_ = .05 + random.random() * .06
            p0 = Vector((c[0] + .078 * math.cos(a), c[1] + .03, c[2] + .078 * math.sin(a))); p1 = p0 + Vector((math.cos(a) * L_, -.02 + random.random() * .06, math.sin(a) * L_ - .02))
            tube([p0, (p0 + p1) / 2 + Vector((0, .012, 0)), p1], .013, hierba2 if kx % 4 else hierba, n=4, name='hoja', rads=[1, .85, .12], w=.7)
    # volante delante de quien viaja: aro forrado de cuero con vueltas de cuerda, 4 radios de acero, buje con tapa tallada, columna con funda y brida al salpicadero
    vc = Vector((.27, .44, -.42)); VA = PI / 2 - .5
    vn = Vector((0, -math.sin(VA), math.cos(VA))); ex = Vector((1, 0, 0)); ez = Vector((0, math.cos(VA), math.sin(VA)))
    o = torus(.135, .019, tuple(vc), (0, 0, 0), cuero, n=32, m=10, name='volante', w=1.5); o.rotation_euler = Euler((VA, 0, 0))
    for k in range(12):
        a = 2 * PI * (k + .5) / 12; p = vc + (ex * math.cos(a) + ez * math.sin(a)) * .135; tg = ex * -math.sin(a) + ez * math.cos(a)
        tube([p - tg * .011, p + tg * .011], .0225, cuerda, n=10, name='volante_vuelta', w=1.3)
    for a in (PI * .25, PI * .75, PI * 1.25, PI * 1.75):
        d = ex * math.cos(a) + ez * math.sin(a); q = ex * -math.sin(a) + ez * math.cos(a)
        for s_ in (-1, 1): tube([vc + q * s_ * .012 - vn * .012, vc + d * .07 + q * s_ * .009 - vn * .004, vc + d * .128 + q * s_ * .007], .0065, acero, n=6, name='volante_radio', w=1.3)
    tube([vc - vn * .03, vc + vn * .004], .04, llanta, n=18, name='volante_buje', w=1.3)
    tube([vc + vn * .002, vc + vn * .014], .027, talla3, n=14, name='volante_tapa', w=1.3)
    tube([vc - vn * .02, vc - vn * .17], .016, acero, n=10, name='columna', w=1.0)
    tube([vc - vn * .06, vc - vn * .17], .028, casco, n=14, name='columna_funda', w=1.0)
    tube([vc - vn * .056, vc - vn * .066], .033, llanta, n=14, name='columna_aro', w=1.0)
    tube([vc - vn * .14, vc - vn * .16], .052, llanta, n=18, name='columna_brida', w=1.1)
    DA = 1.34; dn = Vector((0, -math.sin(DA), math.cos(DA)))
    def dash(x, z): return Vector((x, .6 - .2353 * (-.40 - z), z))
    for (gx, gr) in ((.03, .04), (.5, .03)):   # relojes del salpicadero
        p = dash(gx, -.525)
        tube([p - dn * .004, p + dn * .014], gr, llanta, n=18, name='reloj', w=1.2); tube([p + dn * .012, p + dn * .017], gr * .8, crema, n=16, name='reloj_esfera', w=1.2)
        tube([p + dn * .019, p + dn * .019 + Vector((gr * .5, 0, gr * .45))], .003, rojo, n=4, name='reloj_aguja', w=1.0)
    box(2 * HW - .04, .03, .04, (0, .513, -.735), mat=talla3, bev=.008, name='salp_moldura', w=1.0)
    # ---------------- butacas (carcasa oscura, cojines de lona)
    for sx in (-1, 1):   # butacas de mimbre con marco de caña atado y cojines de cuero (Josep 08-12 14:46: nada de butaca gris)
        x = sx * .27
        cushion(.5, .5, .06, (x, -.17, -.775), mat=estera, r=.03, puff=.004, name='carcasa_as')
        cushion(.5, .06, .66, (x, -.47, -.47), (.19, 0, 0), estera, r=.035, puff=.004, name='carcasa_resp')
        cushion(.42, .44, .075, (x, -.16, -.722), mat=cuero, r=.035, puff=.022, name='cojin', w=1.3)
        for kz in range(3): cushion(.4, .065, .118, (x, -.4 - kz * .0235, -.655 + kz * .122), (.19, 0, 0), cuero, r=.03, puff=.02, name='cojin_resp', w=1.3)
        cushion(.3, .065, .13, (x, -.482, -.215), (.19, 0, 0), cuero, r=.03, puff=.014, name='reposacabezas', w=1.2)
        marco = [(x - .25, -.4, -.79), (x - .25, -.535, -.125), (x + .25, -.535, -.125), (x + .25, -.4, -.79)]
        bamboo(fillet(marco, .07, 4), .021, cana, n=8, node=.22, name='butaca_marco', w=1.2)
        for s2 in (-1, 1):
            atado((x + s2 * .25, -.515, -.22), 'z', .028, 4); atado((x + s2 * .25, -.44, -.6), 'z', .028, 4)
            bamboo([(x + s2 * .25, -.4, -.752), (x + s2 * .25, .07, -.752)], .02, cana, n=8, node=.2, name='butaca_larguero', w=1.2)
    box(2 * HW - .02, .5, .06, (0, -.17, -.81), mat=tabla, bev=.006, name='base_asientos')

    # ---------------- barra de regazo (pieza móvil)
    AM, GM = alza(-.27, -.05, -.69, turq, acero)
    BZ = -.43; BY = .36; hx = HW - .04; piv['barra'] = (0, .6, -.76)
    pipe([(-hx, .6, -.76), (-(hx - .015), BY, BZ), ((hx - .015), BY, BZ), (hx, .6, -.76)], .019, .09, acero, n=12, fn=8, name='barra', part='barra', w=1.6)
    for sx in (-1, 1):
        bamboo([(sx * .07, BY, BZ), (sx * .46, BY, BZ)], .028, cana, n=12, node=.13, off=.03, name='funda', part='barra', w=1.6)
        cyl(.035, .05, (sx * (hx + .012), .6, -.76), (0, PI / 2, 0), acero, n=14, bev=.004, name='bisagra')
        box(.07, .075, .05, (sx * (HW - .035), BY, BZ - .03), mat=llanta, bev=.008, name='barra_cierre', w=1.2)
        box(.03, .1, .09, (sx * (HW - .012), BY, BZ - .03), mat=acero, bev=.006, name='barra_pletina', w=1.1)

    # ---------------- jaula y techo de paja (solo detrás de la cabeza y encima: deja libre la vista hacia delante y arriba)
    ZR = .40; posts = [(-.5, 1), (.6, 1), (-.5, -1), (.6, -1)]
    for (y, sx) in posts:
        bamboo([(sx * (HW + .02), y, -.40), (sx * (HW + .06), y, ZR)], .03, cana, n=10, node=.3, name='poste', w=1.3)
        atado((sx * (HW + .022), y, -.36), 'z', .04, 5); atado((sx * (HW + .058), y, ZR - .05), 'z', .04, 5)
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
        for kx in range(72):   # flecos del alero
            y = -1.06 + 1.74 * kx / 71 + random.random() * .02; L_ = .12 + random.random() * .12
            tube([(sx * (RX - .01), y, ZE - .03), (sx * (RX + .015), y + random.uniform(-.015, .015), ZE - .03 - L_)], .022, paja, n=4, name='fleco', rads=[1, .25], w=.6)
    for y in (-1.08, .70):
        for kx in range(40):
            x = -RX + 2 * RX * kx / 39; zz = ZE + (ZC - ZE) * (1 - abs(x) / RX) - .07; L_ = .1 + random.random() * .1
            tube([(x, y, zz), (x + random.uniform(-.015, .015), y + (.012 if y > 0 else -.012), zz - L_)], .022, paja, n=4, name='fleco', rads=[1, .25], w=.6)
    bamboo([(0, -1.1, ZC + .01), (0, .74, ZC + .01)], .028, cana, n=10, name='cumbrera')
    # frente del techo como en la carátula: marco de cañas (dos travesaños y dos montantes) con el escudo tallado colgado en el centro
    YF = .745; E = .92
    prism([(a_ * E, b_ * E) for a_, b_ in [(-.07, -.13), (.07, -.13), (.1, -.03), (.09, .1), (.05, .14), (-.05, .14), (-.09, .1), (-.1, -.03)]], .04, (0, YF + .012, ZR + .09), mat=talla3, bev=.012, name='escudo', w=1.0)
    for sx in (-1, 1): box(.026, .014, .12, (sx * .03, YF + .03, ZR + .09), mat=casco, bev=.007, name='escudo_ranura', w=1.0)
    bamboo([(-HW - .12, YF, ZR - .01), (HW + .12, YF, ZR - .01)], .028, cana, n=10, name='frente_techo_inf', w=1.1)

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
    secs = []; XS_ = (HW + .045); ZS_ = -.47; TS_ = .08
    for t in range(13):
        u = t / 12; yy = .18 + 1.05 * u; wd = .115 * math.sin(PI * min(1, max(0, .06 + u * .9))) ** .6 + .008; th = .02 * math.sin(PI * (.1 + .8 * u)) + .004
        secs.append([(XS_ + th * math.cos(a), yy, ZS_ + wd * math.sin(a) - TS_ * (u - .5)) for a in [2 * PI * j / 10 for j in range(10)]])
    loft(secs, turq2, name='surf', sharp=0, w=.9)
    box(.006, .8, .045, (XS_ + .022, .7, ZS_), (-.076, 0, 0), crema, bev=.002, name='surf_raya', w=.9)
    for yy in (.5, 1.0):
        zc_ = ZS_ - TS_ * ((yy - .18) / 1.05 - .5)
        for d_ in (-.03, -.01, .01, .03): tube([(XS_ - .034, yy + d_, zc_ - .13), (XS_ + .03, yy + d_, zc_ - .13), (XS_ + .03, yy + d_, zc_ + .13), (XS_ - .034, yy + d_, zc_ + .13)], .0075, cuerda, n=6, closed=True, name='surf_atado', w=.8)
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
    if mode == 'mask':
        setup_world(1.0, 2.2); g = suelo(-1.42)
        render(OUT + 'mask_f.jpg', (0, 2.3, -.75), (0, 1.45, -.68), 50, (1000, 700), 24)
        render(OUT + 'mask_3.jpg', (.9, 2.1, -.45), (0, 1.45, -.7), 50, (1000, 700), 24)
        render(OUT + 'mask_t.jpg', (.0, .3, -.05), (0, 1.45, -.7), 40, (1000, 700), 24)
    elif mode == 'prev':
        previews(TAG, samples=24, dist=5.4)
    else:
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, pivots=piv, emis=True)
        export(TAG, objs + glass, {'ojo': (.27, 0, 0), 'mevi': ANC[0], 'agarre_mevi': ANC[1], 'agarre': (0, .36, -.43), 'foco_i': (-.36, 1.62, -.665), 'foco_d': (.36, 1.62, -.665)})
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
