# v52.3: el GLB publicado lleva dos filas (ver madmine-dosfilas.py y LEEME.md); este guion genera la versión de una fila.
# MADMINE · vagoneta de mina del Oeste: tablones con flejes de hierro oxidado, banco de cuero para dos, barra de regazo, faros, topes, ballestas, arcón, cuerda y faroles.
import sys, math
sys.path.insert(0, '/home/user/veh/src')
from lib import *

TAG = 'madmine'
RZ = -1.25; RW = .19; AZ = RZ + RW; FL = -.84
Y0 = -.95; Y1 = 1.22          # caja: de atrás a delante
HW = .60                       # media anchura de la caja abajo
INC = math.radians(5)          # los costados se abren hacia arriba
AX = [.80, -.52]               # ejes


HOOK = []


def build():
    wood = M('tablon', 'rough_wood', size=.8, tint=(.8, .52, .33), sat=1.15, val=1.0, bump=.9, wear=.55, wearcol=(.62, .5, .38), dirt=.75)
    wood2 = M('tablon2', 'weathered_brown_planks', size=1.1, tint=(.9, .75, .6), bump=.8, wear=.3, dirt=.8, rot=PI / 2)
    iron = M('hierro', 'rusty_metal_02', size=.55, tint=(.36, .22, .17), sat=1.0, metal=.8, rmul=1.05, bump=.5, wear=.9, wearcol=(.5, .48, .46), wearrough=.38, dirt=.6, noise=.5, noisescale=5, noisecol=(.3, .11, .05))
    steel = M('acero', 'rusty_metal_02', size=.5, tint=(.5, .47, .45), sat=.35, metal=.95, rmul=.75, bump=.25, wear=.8, wearcol=(.75, .74, .72), wearrough=.25, dirt=.5)
    leather = M('cuero', color=(.13, .048, .024), rough=.42, bumpnoise=.3, bnscale=160, vor=.16, vscale=240, wear=.8, wearcol=(.34, .16, .085), wearrough=.6, dirt=.7, noise=.45, noisescale=6, noisecol=(.2, .06, .025))
    rope = M('cuerda', color=(.42, .29, .15), rough=.9, bumpnoise=.9, bnscale=90, dirt=.6, noise=.4)
    paint = M('pintura', color=(.8, .66, .4), rough=.75, dirt=.3, noise=.5, noisescale=30, noisecol=(.5, .42, .3))
    lens = M('lente', color=(.4, .36, .25), rough=.2, emit=(1, .78, .42), estr=1.0, dirt=.25)
    brass = M('laton', color=(.72, .5, .2), rough=.35, metal=1, wear=.4, wearcol=(.9, .75, .4), dirt=.7, noise=.4, noisescale=14, noisecol=(.25, .2, .1))
    globo = M('globo', color=(.45, .3, .12), rough=.12, emit=(1, .6, .2), estr=.22, dirt=.2)
    negro = M('negro', color=(.015, .012, .01), rough=.9, dirt=0)
    flame = M('llama', color=(.35, .16, .04), rough=.4, emit=(1, .55, .16), estr=1.0, dirt=0)

    # ---------------- bastidor
    for sx in (-1, 1):
        box(.07, Y1 - Y0 + .16, .11, (sx * .40, (Y0 + Y1) / 2, -.925), mat=iron, bev=.008, name='larguero')
    for y in (Y1 + .10, Y0 - .10):
        box(1.28, .09, .17, (0, y, -.915), mat=iron, bev=.01, name='testero')
        sg = 1 if y > 0 else -1
        for sx in (-1, 1):   # topes
            lathe([(.034, 0), (.034, .13), (.05, .14), (.05, .17), (.092, .18), (.098, .2), (.085, .225), (0, .232)], (sx * .40, y + sg * .04, -.915), (-sg * PI / 2, 0, 0), iron, n=20, name='tope', w=.8)
            box(.15, .012, .15, (sx * .40, y + sg * .049, -.915), mat=iron, bev=.004, name='placa_tope')
            rivets([(sx * .40 + a * .055, y + sg * .055, -.915 + b * .055) for a in (-1, 1) for b in (-1, 1)], (0, sg, 0), .012, iron)
        # gancho de enganche
        box(.11, .014, .11, (0, y + sg * .05, -.93), mat=iron, bev=.004)
        pipe([(0, y + sg * .05, -.93), (0, y + sg * .12, -.93), (0, y + sg * .15, -.96), (0, y + sg * .12, -1.0), (0, y + sg * .085, -.985)], .014, .03, iron, n=8, name='gancho', w=.7)
        rivets([(x, y + sg * .046, -.87) for x in [-.58, -.48, -.2, 0, .2, .48, .58]], (0, sg, 0), .013, iron)
    for y in (AX[0] + .33, AX[1] - .30, .14):
        box(.76, .06, .07, (0, y, -.93), mat=iron, bev=.006, name='travesano', w=.5)
    # ejes, ruedas, cajas de grasa y ballestas
    piv = {}
    for i, y in enumerate(AX):
        cyl(.034, 1.02, (0, y, AZ), (0, PI / 2, 0), steel, n=14, name='eje', w=.5)
        for sx in (-1, 1):
            nm = 'rueda%d' % (i * 2 + (0 if sx < 0 else 1)); piv[nm] = (sx * .55, y, AZ)
            # perfil de la rueda (radio, x hacia fuera); la pestaña queda por dentro
            pr = [(0, -.075), (.07, -.075), (.075, -.06), (.085, -.058), (.165, -.052), (.215, -.05), (.225, -.044), (.222, -.03), (RW + .004, -.024), (RW, .0), (RW - .004, .05), (RW - .012, .056), (.16, .05), (.15, .03), (.075, .042), (.07, .07), (.045, .078), (0, .078)]
            lathe([(r, z) for r, z in pr], (sx * .55, y, AZ), (0, sx * PI / 2, 0), iron, n=28, name=nm, part=nm, w=.7)
            for k6 in range(6):
                a6 = k6 * PI / 3 + PI / 6; cyl(.027, .006, (sx * (.55 + .052), y + .185 * math.cos(a6), AZ + .185 * math.sin(a6)), (0, PI / 2, 0), negro, n=12, bev=0, name='agujero', part=nm, w=.5)
            rv = rivets([(sx * (.55 + .046), y + .115 * math.cos(a), AZ + .115 * math.sin(a)) for a in [k * PI / 3 for k in range(6)]], (sx, 0, 0), .011, steel, part=nm)
            # caja de grasa y guardas
            box(.07, .13, .12, (sx * .665, y, AZ + .01), mat=iron, bev=.012, name='caja_grasa', w=.6)
            cyl(.04, .02, (sx * .705, y, AZ), (0, PI / 2, 0), iron, n=14, name='tapa_grasa', w=.6)
            for dy in (-.085, .085): box(.03, .025, .2, (sx * .665, y + dy, AZ + .06), mat=iron, bev=.004, w=.5)
            # ballesta: hojas curvas
            for kk in range(4):
                L_ = .30 - kk * .055; zc = AZ + .09 + kk * .017; pts = []
                for t in range(13):
                    yy = -L_ + 2 * L_ * t / 12; pts.append((sx * .665, y + yy, zc + .05 * (yy / .30) ** 2))
                P = [Vector(p) for p in pts]; vs = []; fs = []
                for p in P:
                    for dx, dz in ((-.028, -.007), (.028, -.007), (.028, .007), (-.028, .007)): vs.append(p + Vector((dx, 0, dz)))
                for t in range(12):
                    for j in range(4): j2 = (j + 1) % 4; fs.append((t * 4 + j, t * 4 + j2, (t + 1) * 4 + j2, (t + 1) * 4 + j))
                fs.append((3, 2, 1, 0)); fs.append((48, 49, 50, 51))
                o = mk('ballesta', vs, fs, iron, sharp=40, w=.5)
                if sx > 0:
                    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()
                else:
                    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()
            box(.075, .05, .1, (sx * .665, y, AZ + .12), mat=iron, bev=.006, name='brida', w=.5)
            for dy in (-.3, .3):
                box(.05, .04, .1, (sx * .62, y + dy, AZ + .165), mat=iron, bev=.006, name='mano_ballesta', w=.5)
                box(.26, .05, .05, (sx * .52, y + dy, AZ + .2), mat=iron, bev=.006, w=.4)

    # ---------------- suelo
    npl = 8; pw = (2 * HW) / npl
    for k in range(npl):
        box(pw - .006, Y1 - Y0, .04, (-HW + pw * (k + .5), (Y0 + Y1) / 2, FL - .02), mat=wood2, bev=.004, name='suelo')

    # ---------------- costados: tres tramos (delantero, puerta baja, trasero) con tablones horizontales abiertos hacia fuera
    def xs(z): return HW + (z - FL) * math.tan(INC)     # media anchura a la altura z
    ZT = -.27; ZD = -.52
    tramos = [(.50, Y1, ZT), (-.02, .50, ZD), (Y0, -.02, ZT)]
    for sx in (-1, 1):
        for (ya, yb, zt) in tramos:
            h = zt - FL; n = 3 if h > .3 else 2; ph = h / n
            for k in range(n):
                zc = FL + ph * (k + .5); box(.04, yb - ya - .004, ph - .005, (sx * (xs(zc) + .02), (ya + yb) / 2, zc), (0, -sx * INC, 0), wood, bev=.005, name='costado')
        # marco de hierro que sigue el perfil escalonado, por arriba
        def cap(y, z, o=.0): return (sx * (xs(z) + .02 + o), y, z + .012)
        prof = [cap(Y0 - .02, ZT), cap(-.02, ZT), cap(-.02, ZD), cap(.50, ZD), cap(.50, ZT), cap(Y1 + .02, ZT)]
        P = fillet(prof, .05, 6); vs = []; fs = []
        tg = [((P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()) for i in range(len(P))]
        for i, p in enumerate(P):
            nrm = Vector((sx * math.cos(INC), 0, math.sin(INC))); up = tg[i].cross(nrm).normalized() * (1 if sx < 0 else -1)
            for a, b in ((-.034, -.014), (.034, -.014), (.034, .014), (-.034, .014)): vs.append(p + nrm * a + up * b)
        for i in range(len(P) - 1):
            for j in range(4): j2 = (j + 1) % 4; fs.append((i * 4 + j, i * 4 + j2, (i + 1) * 4 + j2, (i + 1) * 4 + j))
        fs.append((0, 1, 2, 3)); e = (len(P) - 1) * 4; fs.append((e + 3, e + 2, e + 1, e))
        o = mk('marco', vs, fs, steel, sharp=35)
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.bevel(bm, geom=[e_ for e_ in bm.edges if e_.calc_length() > .0], offset=.004, segments=1, affect='EDGES'); bm.to_mesh(o.data); bm.free()
        rivets([P[i] + Vector((0, 0, .016)) for i in range(2, len(P) - 2, 3)], (0, 0, 1), .009, iron)
        pipe([cap(-.26, ZT + .0, .05), cap(-.26, ZT + .075, .05), cap(-.035, ZT + .075, .05), cap(-.035, ZD + .03, .05), cap(.515, ZD + .03, .05), cap(.515, ZT + .075, .05), cap(.74, ZT + .075, .05), cap(.74, ZT + .0, .05)], .022, .06, steel, n=10, fn=6, name='tubo_puerta', w=1.2)
        # flejes verticales por fuera y por dentro, con remaches
        for (y, zt) in [(Y0 + .09, ZT), (-.11, ZT), (.07, ZD), (.41, ZD), (.59, ZT), (Y1 - .09, ZT)][:4] + [(.58, ZT), (Y1 - .07, ZT)]:
            h = zt - FL + .07; zc = FL - .05 + h / 2
            box(.012, .07, h, (sx * (xs(zc) + .045), y, zc), (0, -sx * INC, 0), iron, bev=.004, name='fleje')
            box(.008, .06, h - .09, (sx * (xs(zc) - .004), y, zc + .04), (0, -sx * INC, 0), iron, bev=.003, name='fleje_int')
            nr = 4 if zt > -.5 else 2
            rivets([(sx * (xs(z) + .052), y, z) for z in [FL - .02 + (zt - FL) * (j + .5) / nr for j in range(nr)]], (sx, 0, math.sin(-INC) * 0), .011, iron)
            rivets([(sx * (xs(z) - .009), y, z) for z in [FL + .05 + (zt - FL - .06) * (j + .5) / nr for j in range(nr)]], (-sx, 0, 0), .009, iron)
        # larguero inferior de hierro (angular)
        box(.014, Y1 - Y0 + .06, .075, (sx * (HW + .046), (Y0 + Y1) / 2, FL - .012), mat=iron, bev=.004, name='angular')
        rivets([(sx * (HW + .054), Y0 + .05 + (Y1 - Y0 - .1) * j / 15, FL - .012) for j in range(16)], (sx, 0, 0), .009, iron)
        # asidero exterior (tramo trasero) y asidero interior junto a la puerta
        z = -.58; x = xs(z) + .05
        pipe([(sx * x, -.72, z), (sx * (x + .055), -.72, z), (sx * (x + .055), -.30, z), (sx * x, -.30, z)], .013, .03, steel, n=8, name='asa_ext', w=.8)
        for yy in (-.72, -.30): cyl(.024, .008, (sx * (x + .002), yy, z), (0, PI / 2, 0), iron, n=12, bev=.002)
        z = ZD + .03; x = xs(ZD) + .02
        pipe([(sx * x, .06, z), (sx * x, .06, z + .075), (sx * x, .42, z + .075), (sx * x, .42, z)], .0125, .035, steel, n=10, name='asa_puerta', w=1.3)

    # ---------------- frente y trasera: tablones más largos cuanto más altos (trapecio)
    for (y, sg, zt) in ((Y1, 1, ZT), (Y0, -1, ZT)):
        h = zt - FL; n = 3; ph = h / n
        for k in range(n):
            zc = FL + ph * (k + .5); box(2 * xs(zc) + .08, .04, ph - .005, (0, y + sg * .0, zc), mat=wood, bev=.005, name='frente')
        box(2 * xs(zt) + .11, .07, .028, (0, y, zt + .012), mat=steel, bev=.005, name='marco_frente')
        rivets([(x, y, zt + .028) for x in [-.56 + 1.12 * j / 9 for j in range(10)]], (0, 0, 1), .009, iron)
        for sx in (-1, 1):   # cantoneras
            zc = (FL + zt) / 2
            box(.075, .014, h + .07, (sx * (xs(zc) - .0), y + sg * .026, zc - .02), (0, -sx * INC, 0), iron, bev=.004, name='cantonera')
            rivets([(sx * xs(z), y + sg * .034, z) for z in [FL + h * (j + .5) / 4 for j in range(4)]], (0, sg, 0), .011, iron)
            box(.012, .07, h + .07, (sx * .22, y - sg * .026, zc - .02), mat=iron, bev=.003, name='fleje_fr_int')
        if sg < 0:
            box(.07, .012, h + .06, (0, y + sg * .026, (FL + zt) / 2 - .02), mat=iron, bev=.004, name='fleje_centro')
            rivets([(0, y + sg * .033, z) for z in [FL + h * (j + .5) / 4 for j in range(4)]], (0, sg, 0), .011, iron)
    # faros delanteros
    for sx in (-1, 1):
        c = (sx * .43, Y1 + .02, -.80)
        lathe([(.02, 0), (.03, .007), (.05, .033), (.057, .066), (.06, .07), (.06, .083), (.053, .085)], c, (-PI / 2, 0, 0), brass, n=24, name='faro')
        lathe([(.053, .078), (.04, .088), (0, .093)], c, (-PI / 2, 0, 0), lens, n=24, name='lente_faro', sharp=0)
    # asidero delantero (por dentro del frente, a la vista)
    pipe([(-.50, Y1 - .03, ZT - .03), (-.50, Y1 - .10, ZT + .03), (.50, Y1 - .10, ZT + .03), (.50, Y1 - .03, ZT - .03)], .0135, .04, steel, n=10, name='asa_frente', w=1.2)
    for sx in (-1, 1): cyl(.026, .01, (sx * .50, Y1 - .028, ZT - .03), (PI / 2, 0, 0), iron, n=12, bev=.002)

    # ---------------- banco de dos plazas con cojines de cuero
    SB = -.775   # tapa del banco
    box(2 * HW - .01, .54, .035, (0, -.16, SB - .017), mat=wood2, bev=.006, name='banco_tapa')
    box(2 * HW - .02, .035, SB - FL - .03, (0, .095, (SB + FL) / 2 - .015), mat=wood, bev=.005, name='banco_frente')
    box(.05, .05, SB - FL - .03, (0, .09, (SB + FL) / 2 - .015), mat=iron, bev=.004)
    rivets([(x, .118, z) for x in (-.5, -.02, .02, .5) for z in (-.80, -.82)], (0, 1, 0), .009, iron)
    RB = math.radians(11)   # respaldo inclinado
    for sx in (-1, 1):
        cushion(.535, .50, .11, (sx * .275, -.165, SB + .055), mat=leather, r=.05, puff=.045, name='asiento', w=1.2)
        cushion(.535, .12, .58, (sx * .275, -.47, -.42), (RB, 0, 0), leather, r=.05, puff=.045, name='respaldo', w=1.2)
        # botones de capitoné
        rivets([(sx * .275 + dx, -.165 + dy, SB + .112 + .03 * (1 - (dx / .15) ** 2 * .5 - (dy / .14) ** 2 * .5)) for dx in (-.15, 0, .15) for dy in (-.14, 0, .14)], (0, 0, 1), .013, brass)
        rivets([(sx * .275 + dx, -.398 - (dz + .05) * math.tan(RB) + .03 * (1 - (dx / .15) ** 2 * .5 - (dz / .17) ** 2 * .5), -.42 + dz) for dx in (-.15, 0, .15) for dz in (-.17, 0, .17)], (0, 1, 0), .013, brass)
    box(2 * HW + .02, .035, .66, (0, -.545, -.45), (RB, 0, 0), wood, bev=.006, name='tabla_respaldo')
    tube([(-.60, -.61, -.13), (.60, -.61, -.13)], .022, steel, n=10, name='remate_respaldo')

    # ---------------- barra de regazo (pieza móvil: gira en las bisagras de los costados)
    BZ = -.43; BY = .36; hx = xs(-.70) - .035; hinge = (0, .60, -.74)
    AM, GM = alza(-.27, -.05, SB + .0875, leather, steel)
    pipe([(-hx, .60, -.74), (-(hx - .015), BY, BZ), ((hx - .015), BY, BZ), (hx, .60, -.74)], .019, .09, steel, n=12, fn=8, name='barra', part='barra', w=1.6)
    for sx in (-1, 1):
        cyl(.035, .05, (sx * (hx + .012), .60, -.74), (0, PI / 2, 0), iron, n=14, bev=.004, name='bisagra')
    # funda acolchada en el centro de la barra, a cada plaza
    for sx in (-1, 1):
        tube([(sx * .09, BY, BZ), (sx * .46, BY, BZ)], .027, leather, n=12, name='funda', part='barra', w=1.6)

    # ---------------- arcón trasero con cuerda y farol
    AY0 = Y0 + .03; AY1 = -.60; AZ1 = ZT - .03
    for k in range(3):
        zc = FL + (AZ1 - FL) * (k + .5) / 3; box(2 * HW - .03, .035, (AZ1 - FL) / 3 - .005, (0, AY1, zc), mat=wood2, bev=.005, name='arcon_frente')
    for k in range(3):
        box(2 * HW + .06, (AY1 - AY0 + .08) / 3 - .005, .03, (0, AY0 - .0 + (AY1 - AY0 + .08) * (k + .5) / 3 - .02, AZ1 + .005), mat=wood2, bev=.005, name='arcon_tapa')
    for x in (-.42, .42):
        box(.06, AY1 - AY0 + .1, .012, (x, (AY0 + AY1) / 2 + .01, AZ1 + .024), mat=iron, bev=.003, name='fleje_tapa')
        rivets([(x, AY0 + .02 + (AY1 - AY0) * j / 3, AZ1 + .031) for j in range(4)], (0, 0, 1), .009, iron)
        box(.06, .012, .12, (x, AY1 + .022, AZ1 - .06), mat=iron, bev=.003)
    # candil colgado delante a la izquierda, POR FUERA del costado como en el cartel (pieza móvil «farol»; la llama de gas la pone el cargador)
    px = -(xs(ZT) + .02); py = Y1 - .06
    pipe([(px, py, ZT), (px, py, .0), (px - .1105, py, .08), (px - .17, py, .01)], .014, .06, iron, n=8, name='poste_farol', w=1.2)
    for zz in (ZT - .1, ZT - .3): box(.03, .07, .03, (px + .012, py, zz), mat=iron, bev=.004)
    hook = (px - .17, py, .0); piv['farol'] = hook; HOOK.append(hook)
    torus(.018, .004, (hook[0], hook[1], hook[2] - .02), (PI / 2, 0, 0), iron, n=12, m=6, part='farol')
    lantern((hook[0], hook[1], hook[2]), iron, None, part='farol', hang=True)   # sin globo: la llama de gas (cargador) se ve entre las guardas
    cyl(.012, .03, (hook[0], hook[1], hook[2] - .305 + .095), mat=brass, n=10, bev=.002, name='mechero', part='farol', w=1.3)
    piv['barra'] = hinge
    return piv


if __name__ == '__main__':
    mode = sys.argv[-1]
    reset(); piv = build()
    print('OBJETOS', len(OBJS))
    if mode == 'prev':
        previews(TAG, samples=24)
    else:
        hook_ = HOOK[0]
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, pivots=piv, emis=True)
        export(TAG, objs + glass, {'ojo': (.27, 0, 0), 'mevi': ANC[0], 'agarre_mevi': ANC[1], 'agarre': (0, .36, -.43), 'foco_i': (-.43, 1.36, -.80), 'foco_d': (.43, 1.36, -.80), 'llama_farol': (hook_[0], hook_[1], hook_[2] - .305 + .14)})
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
