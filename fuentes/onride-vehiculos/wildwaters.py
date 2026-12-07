# WILD WATERS · barca de exploración: casco de madera con pintura gastada (turquesa y coral), cenefa en zigzag, toldo de lona, timón, foco de proa y bogies para ir por vía y por agua.
import sys, math
sys.path.insert(0, '/home/user/veh/src')
from lib import *

TAG = 'wildwaters'
RZ = -1.25; FL = -.84; Y0 = -1.5; Y1 = 1.9
random.seed(11)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))


def Bf(y):
    u = (y - Y0) / (Y1 - Y0); return .70 * (.76 + .24 * sm(0, .3, u)) * (1 - .96 * (max(0, u - .56) / .44) ** 2.1)
def Zg(y):
    u = (y - Y0) / (Y1 - Y0); return -.52 + .17 * (max(0, u - .5) / .5) ** 2 + .035 * (max(0, .3 - u) / .3) ** 2
def Zk(y):
    u = (y - Y0) / (Y1 - Y0); return -1.12 + .34 * (max(0, u - .62) / .38) ** 2.4
def hull(y, t, off=0.0):
    c = math.cos(t); s = math.sin(t); B = Bf(y); zg = Zg(y); zk = Zk(y)
    x = (B + off) * math.copysign(abs(c) ** .5, c); z = zg - (zg - zk + off) * abs(s) ** .85
    return Vector((x, y, z))
def xat(y, z):
    zg = Zg(y); zk = Zk(y); s = max(0, min(1, (zg - z) / (zg - zk))) ** (1 / .85); return Bf(y) * (max(0, 1 - s * s) ** .5) ** .5


def build():
    casco = M('casco', 'weathered_brown_planks', size=1.15, tint=(.2, .8, .74), val=1.3, sat=1.0, bump=.9, dirt=.8, noise=.55, noisescale=6, noisecol=(.4, .27, .18), wear=.5, wearcol=(.6, .48, .36))
    madera = M('madera', 'weathered_brown_planks', size=1.0, tint=(.95, .78, .6), bump=.9, dirt=.85, wear=.3)
    tabla = M('tabla', 'old_planks_02', size=1.3, tint=(1.05, .85, .65), bump=.8, dirt=.8, rot=0)
    oscura = M('oscura', 'rough_wood', size=.7, tint=(.55, .36, .22), bump=1.0, wear=.5, wearcol=(.65, .5, .36), dirt=.9)
    coral = M('coral', color=(.8, .25, .13), rough=.6, dirt=.5, noise=.6, noisescale=16, noisecol=(.5, .36, .26), wear=.7, wearcol=(.55, .42, .3))
    crema = M('crema', color=(.82, .74, .52), rough=.65, dirt=.5, noise=.5, noisescale=18, noisecol=(.5, .4, .28), wear=.5, wearcol=(.5, .38, .26))
    turq = M('turq', color=(.07, .42, .4), rough=.6, dirt=.5, noise=.5, noisescale=16, noisecol=(.4, .32, .22), wear=.6, wearcol=(.5, .4, .28))
    lona = M('lona', color=(.5, .4, .25), rough=.9, bumpnoise=.5, bnscale=220, dirt=.65, noise=.55, noisescale=5, noisecol=(.36, .29, .17))
    cojin1 = M('cojin1', color=(.75, .3, .2), rough=.85, bumpnoise=.5, bnscale=240, dirt=.6, noise=.5, noisescale=10, noisecol=(.5, .36, .28), wear=.5, wearcol=(.7, .55, .45))
    cojin2 = M('cojin2', color=(.2, .5, .47), rough=.85, bumpnoise=.5, bnscale=240, dirt=.6, noise=.5, noisescale=10, noisecol=(.4, .4, .32), wear=.5, wearcol=(.6, .6, .5))
    acero = M('acero', 'rusty_metal_02', size=.5, tint=(.4, .38, .37), sat=.4, metal=.9, rmul=.85, bump=.3, wear=.7, wearcol=(.7, .7, .68), wearrough=.3, dirt=.6)
    hierro = M('hierro', 'rusty_metal_02', size=.55, tint=(.3, .25, .22), sat=.9, metal=.85, bump=.5, wear=.8, wearcol=(.5, .48, .46), wearrough=.4, dirt=.6, noise=.5, noisescale=5, noisecol=(.2, .09, .04))
    laton = M('laton', color=(.72, .5, .2), rough=.35, metal=1, wear=.4, wearcol=(.9, .75, .4), dirt=.7, noise=.4, noisescale=14, noisecol=(.25, .2, .1))
    cuerda = M('cuerda', color=(.45, .33, .18), rough=.9, bumpnoise=.9, bnscale=90, dirt=.6)
    lente = M('lente', color=(.4, .36, .25), rough=.2, emit=(1, .82, .5), estr=1.0, dirt=.2)
    llama = M('llama', color=(.35, .16, .04), rough=.4, emit=(1, .55, .16), estr=1.0, dirt=0)
    blanco = M('blanco', color=(.85, .83, .78), rough=.6, dirt=.6, wear=.4, wearcol=(.5, .45, .4))
    rojo = M('rojo', color=(.65, .07, .04), rough=.6, dirt=.5, wear=.4, wearcol=(.5, .4, .3))
    piv = {}

    # ---------------- casco
    NS = 30; NT = 17; ys = [Y0 + (Y1 - Y0) * (i / (NS - 1)) ** 1.0 for i in range(NS)]
    secs = [[hull(y, PI * j / (NT - 1)) for j in range(NT)] for y in ys]
    o = loft(secs, casco, closed=False, name='casco', sharp=0, thick=.036, w=1.0); o.modifiers['sol'].offset = 0
    # espejo de popa y roda de proa
    slab([hull(Y0 + .005, PI * j / (NT - 1)) for j in range(NT)], .04, casco, bev=.006, name='espejo')
    stem = [(0, Y1 - .02, Zk(Y1) - .02)] + [(0, Y1 + .03, Zk(Y1) + (Zg(Y1) - Zk(Y1)) * k / 4) for k in range(1, 5)] + [(0, Y1 + .035, Zg(Y1) + .1)]
    tube(stem, .032, oscura, n=8, name='roda', w=.8)
    keel = [(0, y, Zk(y) - .02) for y in [Y0 + (Y1 - Y0 - .02) * i / 14 for i in range(15)]]
    tube(keel, .03, oscura, n=6, name='quilla', w=.3)
    # regala (borda) y cintón
    for sx in (-1, 1):
        g = [(sx * (Bf(y) + .012), y, Zg(y) + .012) for y in ys]
        P = [Vector(p) for p in g]; vs = []; fs = []
        for p in P:
            for a, b in ((-.05, -.016), (.035, -.016), (.035, .016), (-.05, .016)): vs.append(p + Vector((sx * a, 0, b)))
        for i in range(len(P) - 1):
            for j in range(4): j2 = (j + 1) % 4; fs.append((i * 4 + j, i * 4 + j2, (i + 1) * 4 + j2, (i + 1) * 4 + j))
        fs.append((0, 1, 2, 3)); e = (len(P) - 1) * 4; fs.append((e + 3, e + 2, e + 1, e))
        ob = mk('regala', vs, fs, oscura, sharp=35, w=1.3)
        bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.005, segments=1, affect='EDGES'); bm.to_mesh(ob.data); bm.free()
        tube([hull(y, (0 if sx > 0 else PI) + sx * .34, .012) for y in ys[:-1]], .022, oscura, n=6, name='cinton', w=.8)
        # cenefa: banda crema con zigzag coral y triángulos turquesa, bajo la borda
        t0 = (0 if sx > 0 else PI) + sx * .06; t1 = (0 if sx > 0 else PI) + sx * .25
        yy = [Y0 + .1 + (Y1 - Y0 - .75) * i / 44 for i in range(45)]; vs = []; fs = []
        for y in yy: vs += [hull(y, t0, .023), hull(y, t1, .023)]
        for i in range(44): fs.append((i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) if sx > 0 else (i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1))
        mk('cenefa', vs, fs, crema, sharp=0, wn=False, w=.9)
        vs = []; fs = []; vt = []; ft = []
        for i in range(44):
            ya = yy[i]; yb = yy[i + 1]; ym = (ya + yb) / 2; tm = (t0 + t1) / 2; dt = (t1 - t0)
            a = hull(ya, t1 - dt * .12, .028); b = hull(yb, t1 - dt * .12, .028); c = hull(ym, t0 + dt * .12, .028)
            a2 = hull(ya, t1 - dt * .42, .028); b2 = hull(yb, t1 - dt * .42, .028); c2 = hull(ym, t0 + dt * .42 - dt * .3, .028)
            k = len(vs); vs += [a, c, b, hull(yb, t1 - dt * .4, .028), hull(ym, t0 + dt * .4, .028), hull(ya, t1 - dt * .4, .028)]
            fs += [(k, k + 1, k + 4, k + 5), (k + 1, k + 2, k + 3, k + 4)] if sx < 0 else [(k + 5, k + 4, k + 1, k), (k + 4, k + 3, k + 2, k + 1)]
            if i % 2 == 0:
                k = len(vt); vt += [hull(ya + .012, t1 - dt * .52, .028), hull(yb - .012, t1 - dt * .52, .028), hull(ym, t0 + dt * .52 + dt * .28, .028)]
                ft.append((k, k + 2, k + 1) if sx > 0 else (k, k + 1, k + 2))
        ob = mk('zigzag', vs, fs, coral, sharp=0, wn=False, w=.9)
        bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(ob.data); bm.free()
        mk('triang', vt, ft, turq, sharp=0, wn=False, w=.9)
        # tablilla con el nombre
        yb_ = .05; xb = Bf(yb_) + .03
        box(.022, 1.02, .13, (sx * xb, yb_, -.76), mat=oscura, bev=.008, name='tablilla')
        text('WILD WATERS', 'rye', .085, (sx * (xb + .0115), yb_, -.76), (PI / 2, 0, sx * PI / 2), crema, ext=.0015, name='nombre', w=.9)
        rivets([(sx * (xb + .011), yb_ + d, -.76) for d in (-.48, .48)], (sx, 0, 0), .012, laton)
        # asidero en la borda, junto al viajero
        xg = Bf(.1) - .03
        pipe([(sx * xg, -.12, Zg(0) + .02), (sx * xg, -.12, Zg(0) + .1), (sx * xg, .34, Zg(0) + .1), (sx * xg, .34, Zg(0) + .02)], .013, .035, acero, n=10, name='asa_borda', w=1.4)
    text('WILD WATERS', 'rye', .1, (0, Y0 - .0375, -.74), (PI / 2, 0, 0), crema, ext=.0015, name='nombre_popa', w=.8)
    text('· Nº 3 ·', 'rye', .07, (0, Y0 - .0375, -.87), (PI / 2, 0, 0), crema, ext=.0015, name='num_popa', w=.8)

    # ---------------- cubierta interior (tablas) y bogies
    out = [(xat(y, FL) - .02, y) for y in [Y0 + .03 + (1.62 - Y0) * i / 20 for i in range(21)]]
    slab([(x, y, FL) for x, y in out] + [(-x, y, FL) for x, y in reversed(out)], .03, tabla, bev=.004, name='cubierta')
    for y in (1.0, -.75): rail_bogie(y, acero, RZ, top=Zk(y) + .0)
    for sx in (-1, 1): box(.06, 2.3, .07, (sx * .3, .12, RZ + .26), mat=acero, bev=.008, name='larguero', w=.3)

    # ---------------- asientos: fila delantera (viajero y Mevi) y banco trasero
    for sx, cm in ((-1, cojin2), (1, cojin1)):
        x = sx * .27
        box(.5, .5, .04, (x, -.17, -.775), mat=madera, bev=.008, name='asiento_tabla')
        cushion(.46, .46, .07, (x, -.165, -.725), mat=cm, r=.03, puff=.018, name='cojin', w=1.2)
        box(.5, .04, .56, (x, -.47, -.5), (.17, 0, 0), madera, bev=.008, name='respaldo_tabla')
        cushion(.42, .06, .4, (x, -.43, -.5), (.17, 0, 0), cm, r=.03, puff=.016, name='cojin_resp', w=1.2)
        for s2 in (-1, 1):
            pipe([(x + s2 * .245, .06, -.78), (x + s2 * .245, .06, -.62), (x + s2 * .245, -.36, -.62), (x + s2 * .245, -.42, -.7)], .014, .04, acero, n=8, name='reposabrazos', w=1.2)
        for yy in (.02, -.36): box(.46, .04, .09, (x, yy, -.81), mat=oscura, bev=.006, name='pata')
    yb = -1.02; bw = Bf(yb) - .08
    box(2 * bw, .36, .04, (0, yb, -.72), mat=madera, bev=.008, name='banco_tras')
    box(2 * bw, .04, .36, (0, yb - .2, -.5), (.14, 0, 0), madera, bev=.008, name='banco_tras_resp')
    for sx, cm in ((-1, cojin1), (1, cojin2)): cushion(bw - .06, .32, .06, (sx * bw / 2, yb, -.675), mat=cm, r=.03, puff=.015, name='cojin_tras')
    box(2 * bw - .04, .04, .12, (0, yb + .15, -.79), mat=oscura, bev=.006)

    # ---------------- barra de regazo (pieza móvil)
    AM, GM = alza(-.27, -.05, -.69, cojin2, acero)
    BZ = -.43; BY = .36; hx = Bf(.6) - .08; piv['barra'] = (0, .6, -.72)
    pipe([(-hx, .6, -.72), (-(hx - .02), BY, BZ), ((hx - .02), BY, BZ), (hx, .6, -.72)], .019, .09, acero, n=12, fn=8, name='barra', part='barra', w=1.6)
    for sx in (-1, 1):
        tube([(sx * .08, BY, BZ), (sx * .46, BY, BZ)], .027, cuerda, n=12, name='funda', part='barra', w=1.6)
        cyl(.035, .06, (sx * (hx + .02), .6, -.72), (0, PI / 2, 0), hierro, n=14, bev=.004, name='bisagra')
        box(.06, .1, .14, (sx * (hx + .05), .6, -.76), mat=oscura, bev=.008)

    # ---------------- consola de proa: timón (pieza móvil) delante de Mevi, brújula, foco y cabo
    cy = .98
    box(2 * (Bf(cy) - .06), .05, .34, (0, cy, -.62), (-.22, 0, 0), madera, bev=.008, name='consola')
    box(2 * (Bf(cy + .2) - .05), .46, .035, (0, cy + .22, -.47), mat=madera, bev=.008, name='consola_tapa')
    tc = (-.27, cy - .1, -.5); piv['timon'] = tc; ax = Euler((PI / 2 - .5, 0, 0))
    rot = ax.to_matrix()
    torus(.15, .016, tc, (-.5 + PI / 2 * 0, 0, 0), oscura, n=28, m=8, name='timon_aro', part='timon', w=1.4).rotation_euler = Euler((PI / 2 - .5, 0, 0))
    for k in range(6):
        a = PI * k / 6; d = rot @ Vector((math.cos(a), math.sin(a), 0))
        tube([Vector(tc) - d * .21, Vector(tc) + d * .21], .0105, oscura, n=6, name='timon_radio', part='timon', w=1.4)
        for sg in (-1, 1): sphere(.017, tuple(Vector(tc) + d * sg * .215), oscura, u=8, v=6, name='timon_pomo', part='timon', w=1.2)
    nrm = rot @ Vector((0, 0, 1))
    cyl(.035, .05, tc, (PI / 2 - .5, 0, 0), laton, n=14, bev=.006, name='timon_buje', part='timon', w=1.3)
    tube([Vector(tc) + nrm * .0, Vector(tc) + nrm * .16], .016, hierro, n=8, name='timon_eje')
    lathe([(.0, 0), (.06, 0), (.065, .012), (.06, .03), (.05, .034), (0, .036)], (.27, cy + .2, -.45), mat=laton, n=20, name='brujula', w=1.3)
    lathe([(.05, .034), (.03, .045), (0, .048)], (.27, cy + .2, -.45), mat=blanco, n=20, name='brujula_cristal', sharp=0, w=1.3)
    # foco en la proa
    fy = 1.62; fz = Zg(fy) + .02
    box(.3, .2, .03, (0, fy - .06, fz - .01), mat=madera, bev=.006, name='proa_tapa')
    tube([(0, fy, fz), (0, fy, fz + .14)], .014, hierro, n=8, name='foco_pie')
    pipe([(-.085, fy, fz + .14), (-.085, fy, fz + .2), (.085, fy, fz + .2), (.085, fy, fz + .14)][::1], .008, .01, hierro, n=6, name='foco_horquilla') if False else None
    lathe([(.03, -.07), (.055, -.06), (.08, -.01), (.088, .05), (.092, .055), (.092, .07), (.082, .073)], (0, fy + .0, fz + .22), (-PI / 2 + .12, 0, 0), laton, n=22, name='foco')
    lathe([(.082, .066), (.06, .078), (0, .084)], (0, fy, fz + .22), (-PI / 2 + .12, 0, 0), lente, n=22, name='foco_lente', sharp=0)
    for k in range(3): torus(.1 - k * .004, .017, (.3, 1.25, -.45 + .02 + k * .031), (0, 0, k * .7), cuerda, n=20, m=7, name='cuerda', w=1.0)

    # ---------------- toldo de lona sobre cuatro postes, con arcos
    PY = [.62, -1.32]; ZT = .5; RZc = .14
    for y in PY + [(-.35)]:
        xx = Bf(y) - .0
        for sx in (-1, 1): tube([(sx * xx, y, Zg(y)), (sx * (xx + .0), y, ZT)], .02, oscura, n=8, name='poste', w=1.3)
        arc = [((xx + .0) * math.cos(a), y, ZT + RZc * math.sin(a)) for a in [PI * k / 12 for k in range(13)]]
        tube(arc, .016, oscura, n=6, name='arco', w=1.0)
    ysT = [.78, .62, .14, -.35, -.84, -1.32, -1.46]; secs = []
    for i, y in enumerate(ysT):
        xx = Bf(max(min(y, .62), -1.32)) + .05; sag = .03 if i in (2, 4) else 0
        secs.append([(xx * math.cos(a) * (1.02 if 0 < i < 6 else 1.0), y, ZT + .02 + (RZc + .0) * math.sin(a) - sag * math.sin(a) - (.05 if i in (0, 6) else 0)) for a in [PI * k / 10 for k in range(11)]])
    o = loft(secs, lona, closed=False, name='toldo', sharp=0, thick=.012, sub=1, w=1.0); o.modifiers['sol'].offset = 0
    for sx in (-1, 1):   # largueros y flecos del toldo
        tube([(sx * (Bf(.62) + .0), .62, ZT), (sx * (Bf(-.35) + .0), -.35, ZT), (sx * Bf(-1.32), -1.32, ZT)], .014, oscura, n=6, name='larguero_toldo')
    # farol colgado del arco delantero, a la izquierda (pieza móvil)
    hk = (-.42, .62, ZT + RZc * .6 - .02); piv['farol'] = hk
    lantern(hk, hierro, llama, part='farol', hang=True)
    # salvavidas en el espejo de popa (por dentro) y remos en el costado derecho
    torus(.15, .042, (0, Y0 + .07, -.62), (PI / 2, 0, 0), blanco, n=24, m=10, name='salvavidas', w=.9)
    for k in range(4):
        a = PI / 4 + k * PI / 2; box(.1, .1, .05, (.15 * math.cos(a), Y0 + .07, -.62 + .15 * math.sin(a)), (0, -a, 0), rojo, bev=.02, seg=2, name='salvavidas_banda', w=.9)
    for dz in (0, .05):
        xo = lambda y: xat(y, -.72 + dz) - .06
        tube([(xo(-1.2), -1.2, -.74 + dz), (xo(.3), .3, -.74 + dz)], .014, madera, n=6, name='remo', w=.9)
        box(.02, .34, .1, (xo(-1.3) - .01, -1.33, -.74 + dz), (0, .3, .08), madera, bev=.008, name='pala', w=.9)
    return piv


if __name__ == '__main__':
    mode = sys.argv[-1]
    reset(); piv = build()
    print('OBJETOS', len(OBJS))
    if mode == 'prev':
        previews(TAG, samples=24, dist=6.0)
    else:
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, pivots=piv, emis=True)
        export(TAG, objs + glass, {'ojo': (.27, 0, 0), 'mevi': ANC[0], 'agarre_mevi': ANC[1], 'agarre': (0, .36, -.43), 'foco_d': (0, 1.75, Zg(1.62) + .24)})
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
