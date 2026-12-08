# HOLIDAY WORLD · caldero de bruja sobre raíles: hierro colado negro con borde enrollado y remaches, poción verde que rebosa y brilla,
# calabazas talladas encendidas (delante y a los lados), alitas de murciélago, dos butacas de cuero, barra delantera, farol y un chasis corto con cuatro ruedas de radios.
import sys, math
sys.path.insert(0, '/home/user/veh/src')
from lib import *

TAG = 'holidayworld'
RZ = -1.25; RW = .11; AZ = RZ + RW; FL = -.84
CY = -.04                      # centro del caldero (y)
AX = [CY + .52, CY - .52]      # ejes
RIM_R = .835; RIM_r = .047; RIM_Z = -.57
# perfil exterior e interior del caldero (radio, z), de abajo arriba
EXT = [(0, -1.165), (.14, -1.16), (.28, -1.14), (.40, -1.105), (.50, -1.07), (.60, -1.03), (.69, -.99), (.77, -.945), (.84, -.895), (.895, -.84), (.925, -.785), (.932, -.74), (.92, -.695), (.89, -.655), (.855, -.62), (.828, -.598), (.816, -.58), (.815, -.565)]
INT = [(.775, -.565), (.778, -.59), (.797, -.612), (.83, -.642), (.865, -.68), (.888, -.725), (.893, -.775), (.885, -.815), (.872, FL - .01)]


def rext(z):
    """Radio exterior del caldero a la altura z."""
    for i in range(len(EXT) - 1):
        (r0, z0), (r1, z1) = EXT[i], EXT[i + 1]
        if z0 <= z <= z1: return r0 + (r1 - r0) * (z - z0) / (z1 - z0) if z1 > z0 else r1
    return EXT[-1][0] if z > EXT[-1][1] else 0


def rint(z):
    for i in range(len(INT) - 1):
        (r0, z0), (r1, z1) = INT[i], INT[i + 1]
        if z1 <= z <= z0: return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
    return INT[0][0] if z > INT[0][1] else INT[-1][0]


def pared(a, u, z, d=0.0):
    """Punto sobre la pared exterior: ángulo a (rad, 90° = delante), u metros a lo largo de la pared, altura z, d hacia fuera."""
    r = rext(z); aa = a + u / max(r, .3); return Vector(((r + d) * math.cos(aa), CY + (r + d) * math.sin(aa), z))


def calabaza(a, zc, sa, sb, D, cara, mats, w=1.0):
    """Calabaza en relieve pegada a la pared, con la cara tallada encendida. sa, sb = semiejes (ancho, alto); D = lo que sobresale."""
    piel, luz, tallo = mats
    def k_(sx, sy):   # gajos
        lam = math.atan2(sx, max(sy, 1e-6)); g = abs(math.cos(lam * 3.5)); return 1 - .085 * (1 - g) ** 3
    def sup(u, wv, off=0.0):
        sx = u / sa; sz = wv / sb; k = 1.0
        for _ in range(4):
            x2 = sx / k; z2 = sz / k; sy = math.sqrt(max(0.0, 1 - x2 * x2 - z2 * z2)); k = k_(x2, sy)
        return pared(a, u, zc + wv, -.012 + D * k * sy + off)
    NU = 40; NV = 18; vs = []; fs = []
    for i in range(NV + 1):
        th = -PI / 2 + PI * i / NV
        for j in range(NU + 1):
            lam = -PI / 2 + PI * j / NU; sx = math.cos(th) * math.sin(lam); sy = math.cos(th) * math.cos(lam); sz = math.sin(th) * (1 - .1 * math.cos(th) * math.cos(lam))
            k = k_(sx, sy); vs.append(pared(a, sa * k * sx, zc + sb * k * sz, -.012 + D * k * sy))
    for i in range(NV):
        for j in range(NU):
            p = i * (NU + 1) + j; fs.append((p, p + 1, p + NU + 2, p + NU + 1))
    o = mk('calabaza', vs, fs, piel, sharp=0, wn=False, w=w)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()
    if (o.data.polygons[len(o.data.polygons) // 2].normal.dot(Vector((math.cos(a), math.sin(a), 0)))) < 0: o.data.flip_normals()
    # rasgos: polígonos planos (u, w en unidades de los semiejes) proyectados sobre la piel
    for pol in cara:
        bm = bmesh.new(); f = bm.faces.new([bm.verts.new((p[0] * sa, 0, p[1] * sb)) for p in pol])
        bmesh.ops.triangulate(bm, faces=[f]); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2, use_grid_fill=True)
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        for v in bm.verts: v.co = sup(v.co.x, v.co.z, .0035)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        o2 = bm_fin(bm, 'cara', luz, sharp=0, wn=False, w=w)
        n_ = Vector(); [n_.__iadd__(p.normal * p.area) for p in o2.data.polygons]
        if n_.dot(Vector((math.cos(a), math.sin(a), 0))) < 0: o2.data.flip_normals()
    # rabito
    p0 = pared(a, 0, zc + sb * .93, D * .25); er = Vector((math.cos(a), math.sin(a), 0)); et = Vector((-math.sin(a), math.cos(a), 0))
    tube(catmull([p0 - Vector((0, 0, .02)), p0 + Vector((0, 0, .03)) + er * .008, p0 + Vector((0, 0, .06)) + er * .006 + et * .018, p0 + Vector((0, 0, .075)) + et * .04], 5), .017, tallo, n=8, rfun=lambda t: 1.25 - .55 * t, name='rabito', w=w)


OJO_T = [(-.52, .12), (-.18, .12), (-.33, .46)]
def esp(pol): return [(-x, y) for x, y in reversed(pol)]
CARA1 = [OJO_T, esp(OJO_T), [(-.09, -.12), (.09, -.12), (0, .07)],
         [(-.66, -.2), (-.47, -.3), (-.36, -.2), (-.2, -.36), (-.07, -.25), (.07, -.25), (.2, -.36), (.36, -.2), (.47, -.3), (.66, -.2),
          (.52, -.46), (.38, -.6), (.27, -.5), (.12, -.68), (0, -.56), (-.12, -.68), (-.27, -.5), (-.38, -.6), (-.52, -.46)]]
OJO_S = [(-.55, .3), (-.2, .1), (-.24, .36)]          # ojos rasgados y sonrisa torcida para las de los lados
CARA2 = [OJO_S, esp(OJO_S), [(-.07, -.1), (.07, -.1), (0, .04)],
         [(-.6, -.18), (-.42, -.3), (-.28, -.22), (-.14, -.38), (0, -.28), (.14, -.38), (.28, -.22), (.42, -.3), (.6, -.18),
          (.44, -.5), (.3, -.42), (.16, -.62), (0, -.5), (-.16, -.62), (-.3, -.42), (-.44, -.5)]]


def pocion(a0, mat, anchos, largos, dentro=(), w=1.0, seed=0):
    """Poción que rebosa: un pegote a caballo del borde y chorretones que bajan por fuera (y alguno corto por dentro). a0 = ángulo del centro."""
    rnd = random.Random(seed); span = anchos / RIM_R; N = 22
    pts = []; rads = []
    for i in range(N + 1):
        t = i / N; a = a0 - span / 2 + span * t
        pts.append((RIM_R * math.cos(a), CY + RIM_R * math.sin(a), RIM_Z + .004)); rads.append(.55 + .78 * math.sin(PI * t) ** .6 * (1 + .1 * math.sin(t * 19 + seed)))
    tube(pts, RIM_r, mat, n=14, rads=rads, name='pocion', w=w)
    n = len(largos)
    for i, L_ in enumerate(largos):   # chorretones por fuera
        a = a0 - span * .36 + span * .72 * (i + .5) / n + rnd.uniform(-.01, .01); r0 = rnd.uniform(.02, .027); P = []; R_ = []
        M_ = 12
        for j in range(M_ + 1):
            t = j / M_
            if t < .25:
                b = PI * .5 * (1 - t / .25); p = Vector(((RIM_R + (RIM_r + .004) * math.cos(b)), 0, RIM_Z + (RIM_r + .004) * math.sin(b) * .9))
            else:
                z = RIM_Z - L_ * (t - .25) / .75; p = Vector((max(rext(z), RIM_R * .0) + .004, 0, z))
                if z > RIM_Z - RIM_r: p.x = max(p.x, RIM_R + math.sqrt(max(0, RIM_r ** 2 - (z - RIM_Z) ** 2)) + .004)
            P.append(Vector((p.x * math.cos(a), CY + p.x * math.sin(a), p.z)))
            R_.append((.6 + 1.6 * t) if t < .25 else (1.15 - .55 * t) if t < .72 else (.6 + .75 * math.sin(PI * (t - .72) / .56) ** 1.0 if t < 1 else .9))
        R_[-1] = .75
        tube(P, r0, mat, n=10, rads=R_, name='chorreton', w=w)
        sphere(r0 * .98, P[-1] + Vector((.006 * math.cos(a), .006 * math.sin(a), -.006)), mat, u=10, v=8, sca=(1, 1, 1.25), name='gota', w=w)
    for (da, L_) in dentro:   # chorretones por dentro (los ve quien viaja)
        a = a0 + da / RIM_R; r0 = .021; P = []; R_ = []
        for j in range(9):
            t = j / 8; z = RIM_Z + .03 - (L_ + .03) * t; rr = (RIM_R - math.sqrt(max(0, RIM_r ** 2 - (z - RIM_Z) ** 2)) - .003) if z > RIM_Z - RIM_r * .8 else rint(z) - .003
            rr = min(rr, RIM_R - RIM_r * .6 - .003) if z > RIM_Z - RIM_r else rr
            P.append(Vector((rr * math.cos(a), CY + rr * math.sin(a), z))); R_.append(1.1 - .5 * t if t < .7 else .75 + .55 * math.sin(PI * (t - .7) / .6))
        tube(P, r0, mat, n=10, rads=R_, name='chorreton_int', w=w * 1.3)
        sphere(r0 * 1.0, P[-1] + Vector((-.005 * math.cos(a), -.005 * math.sin(a), -.005)), mat, u=10, v=8, sca=(1, 1, 1.2), name='gota', w=w * 1.3)


def ala(sx, mem, hueso):
    """Ala de murciélago: membrana festoneada con tres dedos, en un plano vertical algo tendido hacia atrás."""
    yw = CY - .30; sw = math.radians(22); x0 = .80; z0 = -.705
    ex = Vector((sx * math.cos(sw), -math.sin(sw), 0)); ez = Vector((0, 0, 1)); O = Vector((sx * x0, yw, z0))
    P3 = lambda p: O + ex * p[0] + ez * p[1]
    W = (.105, .2); T1 = (.34, .335); T2 = (.365, .09); T3 = (.25, -.085); B0 = (-.05, -.125); A0 = (-.05, .03)
    def feston(a, b, k=.36, n=7):
        m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); c = (m[0] + (W[0] - m[0]) * k * 2, m[1] + (W[1] - m[1]) * k * 2); out = []
        for i in range(1, n):
            t = i / n; out.append(((1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]))
        return out
    cont = [A0, (.03, .1), W, (.22, .285), T1] + feston(T1, T2) + [T2] + feston(T2, T3) + [T3] + feston(T3, B0, .2) + [B0]
    th = .009; nrm = ex.cross(ez).normalized()
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new(P3(p) + nrm * th / 2) for p in cont])
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)], vec=-nrm * th)
    bmesh.ops.triangulate(bm, faces=[f_ for f_ in bm.faces if len(f_.verts) > 4]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm_fin(bm, 'ala_membrana', mem, sharp=40, w=.9)
    for (a, b, r0, r1) in ((A0, W, .02, .015), (W, T1, .014, .006), (W, T2, .013, .006), (W, T3, .012, .006), ((-.05, -.05), W, .014, .012)):
        mid = ((a[0] + b[0]) / 2 + (b[1] - a[1]) * .05, (a[1] + b[1]) / 2 - (b[0] - a[0]) * .05)
        tube(catmull([P3(a), P3(mid), P3(b)], 5), 1.0, hueso, n=8, rfun=lambda t, r0=r0, r1=r1: r0 + (r1 - r0) * t, name='ala_dedo', w=.9)
    sphere(.021, P3(W), hueso, u=10, v=8, name='ala_nudo', w=.9)
    tube(catmull([P3(W), P3((W[0] - .012, W[1] + .035)), P3((W[0] + .012, W[1] + .06))], 4), .009, hueso, n=6, rfun=lambda t: 1 - .75 * t, name='ala_garra', w=.9)   # garra del pulgar
    for p in (T1, T2, T3): sphere(.0075, P3(p), hueso, u=8, v=6, name='ala_punta', w=.8)
    # herraje que la sujeta a la pared
    c = P3((-.02, -.045)); o = box(.035, .09, .19, c, (0, 0, -sx * sw), hueso, bev=.008, name='ala_herraje', w=.8)


def rueda(nm, sx, y, steel, iron):
    """Rueda de raíl con pestaña y cinco radios. Eje en x."""
    c = (sx * .55, y, AZ); k = dict(part=nm, w=.7)
    pr = [(RW - .034, -.036), (RW + .022, -.036), (RW + .026, -.031), (RW + .024, -.022), (RW + .003, -.016), (RW, 0), (RW - .003, .034), (RW - .009, .04), (RW - .034, .04), (RW - .037, .02), (RW - .037, -.02)]
    lathe(pr + [pr[0]], c, (0, sx * PI / 2, 0), steel, n=28, name=nm, **k)
    lathe([(0, -.03), (.032, -.03), (.036, -.026), (.036, .04), (.027, .052), (.016, .056), (0, .056)], c, (0, sx * PI / 2, 0), steel, n=16, name='buje', **k)
    rm = (RW - .036 + .034) / 2
    for i in range(5):
        a = 2 * PI * i / 5 + (.3 if sx > 0 else 0)
        box(.024, .02, RW - .036 - .026, (c[0] + sx * .004, y - rm * math.sin(a), AZ + rm * math.cos(a)), (a, 0, 0), steel, bev=.006, name='radio', **k)
    rivets([(c[0] + sx * .041, y + (RW - .018) * math.cos(a), AZ + (RW - .018) * math.sin(a)) for a in [2 * PI * (i + .5) / 5 for i in range(5)]], (sx, 0, 0), .007, steel, **k)


def build():
    iron = M('hierro', color=(.022, .022, .026), rough=.56, metal=.55, bumpnoise=.55, bnscale=38, wear=.75, wearcol=(.15, .15, .17), wearrough=.36, dirt=.5, dirtcol=(.01, .008, .007), noise=.55, noisescale=7, noisecol=(.05, .036, .03))
    iron2 = M('hierro_chasis', color=(.035, .033, .035), rough=.6, metal=.75, bumpnoise=.3, bnscale=70, wear=.8, wearcol=(.22, .21, .2), wearrough=.38, dirt=.6, noise=.5, noisescale=9, noisecol=(.09, .048, .028))
    steel = M('acero', color=(.2, .2, .215), rough=.42, metal=.95, bumpnoise=.15, bnscale=90, wear=.7, wearcol=(.6, .6, .62), wearrough=.25, dirt=.6, noise=.4, noisescale=12, noisecol=(.1, .08, .07))
    leather = M('cuero', 'brown_leather', size=.55, tint=(1.0, .72, .5), sat=1.15, val=1.0, rmul=.95, bump=.7, wear=.5, wearcol=(.5, .27, .14), wearrough=.62, dirt=.75, dirtcol=(.04, .02, .012))
    wood = M('tarima', 'weathered_planks', size=.9, tint=(.3, .235, .215), sat=.9, bump=.9, dirt=.8)
    goo = M('pocion', color=(.16, .72, .06), rough=.22, emit=(.16, .78, .07), estr=1.0, dirt=.35, dirtcol=(.02, .22, .01), noise=.35, noisescale=30, noisecol=(.5, .95, .12))
    skin = M('calabaza', color=(.86, .3, .035), rough=.5, bumpnoise=.25, bnscale=55, dirt=.85, dirtcol=(.3, .07, .01), noise=.5, noisescale=11, noisecol=(.95, .45, .06))
    glow = M('cara', color=(1, .62, .1), rough=.5, emit=(1, .6, .12), estr=1.0, dirt=0)
    stem = M('rabito', color=(.2, .24, .07), rough=.7, bumpnoise=.5, bnscale=80, dirt=.6)
    wing = M('ala', color=(.13, .04, .19), rough=.55, bumpnoise=.5, bnscale=120, vor=.3, vscale=55, wear=.4, wearcol=(.3, .14, .38), dirt=.6, dirtcol=(.03, .01, .05), noise=.5, noisescale=9, noisecol=(.22, .06, .26))
    bone = M('ala_hueso', color=(.045, .025, .07), rough=.45, metal=.2, bumpnoise=.3, bnscale=90, wear=.7, wearcol=(.3, .2, .4), dirt=.4)
    brass = M('laton', color=(.72, .5, .2), rough=.35, metal=1, wear=.4, wearcol=(.9, .75, .4), dirt=.7, noise=.4, noisescale=14, noisecol=(.25, .2, .1))
    flame = M('llama', color=(.35, .2, .04), rough=.4, emit=(1, .62, .2), estr=1.0, dirt=0)
    piv = {}

    # ---------------- caldero: pared torneada (fuera + dentro + suelo), borde enrollado, cordones y remaches
    P_ext = [tuple(p) for p in catmull([(r, z, 0) for r, z in EXT], 3)]; P_int = [tuple(p) for p in catmull([(r, z, 0) for r, z in INT], 3)]
    prof = [(max(p[0], 0), p[1]) for p in P_ext] + [(p[0], p[1]) for p in P_int] + [(0, FL - .01)]
    prof[0] = (0, EXT[0][1])
    lathe(prof, (0, CY, 0), mat=iron, n=72, name='caldero', sharp=0, w=1.1)
    torus(RIM_R, RIM_r, (0, CY, RIM_Z), mat=iron, n=72, m=16, name='borde', w=1.4)
    torus(rext(-.65) + .002, .011, (0, CY, -.65), mat=iron, n=72, m=8, name='cordon', w=.8)
    torus(rext(-.95) + .001, .013, (0, CY, -.95), mat=iron, n=72, m=8, name='cordon_bajo', w=.6)
    torus(rint(-.645) - .002, .009, (0, CY, -.645), mat=iron, n=72, m=8, name='cordon_int', w=1.2)
    NR = 36; zr = -.626
    rivets([(rext(zr) * math.cos(a), CY + rext(zr) * math.sin(a), zr) for a in [2 * PI * (i + .5) / NR for i in range(NR)]], [(math.cos(a), math.sin(a), .35) for a in [2 * PI * (i + .5) / NR for i in range(NR)]], .013, iron, w=.8)
    zr = -.672; NR = 30
    rivets([(rint(zr) * math.cos(a), CY + rint(zr) * math.sin(a), zr) for a in [2 * PI * (i + .5) / NR for i in range(NR)]], [(-math.cos(a), -math.sin(a), .2) for a in [2 * PI * (i + .5) / NR for i in range(NR)]], .011, iron, w=1.3)
    # argolla trasera
    ya = CY - rext(-.70)
    for sx in (-1, 1): lathe([(.0, 0), (.03, 0), (.03, .012), (.02, .03), (.0, .034)], (sx * .085, ya + .004, -.70), (PI / 2, 0, 0), iron, n=12, name='oreja', w=.6)
    pipe([(-.085, ya - .02, -.70), (-.085, ya - .05, -.72), (-.085, ya - .055, -.84), (.085, ya - .055, -.84), (.085, ya - .05, -.72), (.085, ya - .02, -.70)], .014, .035, iron, n=10, name='argolla', w=.6)
    # tarima del suelo
    cyl(rint(FL) - .012, .022, (0, CY, FL - .002), mat=wood, n=48, bev=.004, name='tarima', w=1.0)
    for x in (-.42, 0, .42):
        hl = math.sqrt((rint(FL) - .03) ** 2 - x * x); box(.035, 2 * hl - .04, .008, (x, CY, FL + .011), mat=iron2, bev=.003, name='fleje_suelo')
        rivets([(x, CY + hl * f, FL + .016) for f in (-.85, -.4, .1, .5, .86)], (0, 0, 1), .008, iron2)

    # ---------------- calabazas talladas (delante y a los dos lados) y poción que rebosa
    calabaza(PI / 2, -.795, .205, .165, .075, CARA1, (skin, glow, stem), w=.9)
    calabaza(math.radians(14), -.79, .16, .135, .06, CARA2, (skin, glow, stem), w=.9)
    calabaza(math.radians(166), -.79, .16, .135, .06, CARA2, (skin, glow, stem), w=.9)
    pocion(math.radians(63), goo, .34, [.2, .31, .13], dentro=[(-.06, .11), (.07, .07)], seed=1, w=1.3)
    pocion(math.radians(118), goo, .30, [.15, .27, .19], dentro=[(.02, .13)], seed=2, w=1.3)
    pocion(math.radians(-8), goo, .24, [.17, .25], dentro=[(.03, .08)], seed=3, w=1.2)
    pocion(math.radians(197), goo, .26, [.24, .14], dentro=[(-.04, .1)], seed=4, w=1.1)
    pocion(math.radians(262), goo, .30, [.16, .29, .12], seed=5, w=.8)

    # ---------------- alas de murciélago
    for sx in (-1, 1): ala(sx, wing, bone)

    # ---------------- chasis: largueros, traviesas, tres patas, ejes y ruedas de radios
    LZ = -1.125
    for sx in (-1, 1):
        box(.055, 1.36, .06, (sx * .47, CY, LZ), mat=iron2, bev=.01, name='larguero', w=.5)
        for y in AX:
            box(.075, .13, .10, (sx * .465, y, AZ + .012), mat=iron2, bev=.014, name='caja_eje', w=.5)
            rivets([(sx * .425, y + dy, AZ + .012 + dz) for dy in (-.04, .04) for dz in (-.028, .028)], (-sx, 0, 0), .008, iron2, w=.5)
    for y in (CY + .65, CY - .65):
        box(.99, .07, .06, (0, y, LZ), mat=iron2, bev=.01, name='traviesa', w=.4)
    for y in (CY + .65, CY - .65):   # topes
        sg = 1 if y > CY else -1
        for sx in (-1, 1): lathe([(.022, 0), (.022, .05), (.045, .056), (.05, .07), (.04, .084), (0, .088)], (sx * .30, y + sg * .03, LZ), (-sg * PI / 2, 0, 0), iron2, n=16, name='tope', w=.5)
    for (x, y) in ((0, CY + .63), (-.45, CY - .27), (.45, CY - .27)):   # patas rechonchas
        lathe([(0, LZ + .03), (.062, LZ + .03), (.07, LZ + .04), (.066, LZ + .055), (.05, LZ + .072), (.05, LZ + .09), (.068, LZ + .115), (.095, LZ + .16), (0, LZ + .19)], (x, y, 0), mat=iron, n=18, name='pata', w=.6)
        box(.17, .17, .014, (x, y, LZ + .036), mat=iron2, bev=.004, name='asiento_pata', w=.4)
        rivets([(x + dx, y + dy, LZ + .043) for dx in (-.066, .066) for dy in (-.066, .066)], (0, 0, 1), .009, iron2, w=.4)
    for i, y in enumerate(AX):
        cyl(.02, 1.14, (0, y, AZ), (0, PI / 2, 0), steel, n=12, name='eje', w=.4)
        for sx in (-1, 1):
            nm = 'rueda%d' % (i * 2 + (0 if sx < 0 else 1)); piv[nm] = (sx * .55, y, AZ)
            rueda(nm, sx, y, steel, iron2)

    # ---------------- butacas de cuero, banco de hierro y alza de Mevi
    SB = -.775; RB = math.radians(11)
    box(1.08, .54, SB - FL - .012, (0, -.165, (SB + FL) / 2 + .006), mat=iron, bev=.014, name='banco', w=1.0)
    rivets([(x, .108, -.808) for x in (-.5, -.3, -.04, .04, .3, .5)], (0, 1, 0), .009, iron)
    for sx in (-1, 1):
        cushion(.50, .50, .085, (sx * .27, -.165, SB + .045), mat=leather, r=.04, puff=.02, name='asiento', w=1.3)
        cushion(.47, .085, .42, (sx * .27, -.47, -.505), (RB, 0, 0), leather, r=.04, puff=.022, name='respaldo', w=1.3)
        for dz in (-.07, .07):   # costuras del respaldo
            c = Vector((sx * .27, -.47 + .05, -.505 + dz)); tube([(sx * .27 - .2, -.418 - dz * math.tan(RB), -.505 + dz), (sx * .27 + .2, -.418 - dz * math.tan(RB), -.505 + dz)], .006, leather, n=6, name='costura', w=1.2)
        box(.49, .03, .40, (sx * .27, -.525, -.515), (RB, 0, 0), iron, bev=.012, name='espaldar', w=.9)
        rivets([(sx * .27 + dx, -.165 + dy, SB + .1) for dx in (-.11, .11) for dy in (-.11, .11)], (0, 0, 1), .011, brass)
        rivets([(sx * .27 + dx, -.545 - dz * math.tan(RB), -.515 + dz) for dx in (-.2, .2) for dz in (-.15, 0, .15)], (0, -1, .15), .01, iron, w=.7)
    AM, GM = alza(-.27, -.05, SB + .0875, leather, steel)

    # ---------------- barra delantera con fundas de cuero y reposapiés
    BY = .43; BZ = -.62; bx = .58
    pipe([(-bx, BY + .1, FL), (-bx, BY + .1, FL + .08), (-bx, BY, BZ), (bx, BY, BZ), (bx, BY + .1, FL + .08), (bx, BY + .1, FL)], .019, .07, steel, n=12, fn=8, name='barra_del', w=1.6)
    for sx in (-1, 1):
        cyl(.036, .014, (sx * bx, BY + .1, FL + .012), mat=iron2, n=14, bev=.004, name='pie_barra', w=1.2)
        tube([(sx * .09, BY, BZ), (sx * .45, BY, BZ)], .027, leather, n=12, name='funda', w=1.6)
        for xx in (.085, .455): torus(.027, .005, (sx * xx, BY, BZ), (0, PI / 2, 0), brass, n=14, m=6, name='anilla', w=1.4)
    pipe([(-.5, .56, FL), (-.5, .52, FL + .07), (.5, .52, FL + .07), (.5, .56, FL)], .014, .03, steel, n=8, name='reposapies', w=1.1)

    # ---------------- farol colgado de un gancho rizado, delante a la izquierda (pieza móvil «farol»)
    af = math.radians(138); er = Vector((math.cos(af), math.sin(af), 0)); C0 = Vector((0, CY, 0))
    hk = C0 + er * 1.055 + Vector((0, 0, -.535)); piv['farol'] = tuple(hk)
    g = [C0 + er * (RIM_R + .03) + Vector((0, 0, -.648)), C0 + er * (RIM_R + .085) + Vector((0, 0, -.59)), C0 + er * (RIM_R + .13) + Vector((0, 0, -.535)), C0 + er * (RIM_R + .19) + Vector((0, 0, -.517)),
         C0 + er * (RIM_R + .245) + Vector((0, 0, -.54)), C0 + er * (RIM_R + .235) + Vector((0, 0, -.575)), C0 + er * (RIM_R + .205) + Vector((0, 0, -.565))]
    tube(catmull(g, 5), .0115, iron, n=8, rfun=lambda t: 1.15 - .5 * t, name='gancho', w=1.0)
    lathe([(0, 0), (.03, 0), (.03, .01), (.018, .024), (0, .026)], C0 + er * (rext(-.648) - .004) + Vector((0, 0, -.648)), (0, PI / 2, af), iron, n=12, name='pie_gancho', w=.8)
    torus(.016, .004, (hk.x, hk.y, hk.z - .018), (PI / 2, 0, af), iron, n=12, m=6, part='farol')
    lantern((hk.x, hk.y, hk.z), iron, flame, part='farol', hang=True, s=.8, w=1.1)
    return piv


def vistas(tag, samples=28, solo=None):
    """Vistas previas con un cielo liso (sin HDRI)."""
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .64, .7, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .9
    sd = bpy.data.lights.new('sol', 'SUN'); sd.energy = 3.2; sd.angle = .25; so = bpy.data.objects.new('sol', sd); bpy.context.scene.collection.objects.link(so); so.rotation_euler = (math.radians(52), 0, math.radians(215))
    g = suelo(RZ - .02)
    c = (0, .0, -.78); d = 3.6
    if solo == 'bella': render(OUT + tag + '_bella.jpg', (-d * .66, d * .82, -.78 + d * .3), (0, 0, -.82), 44, res=(1800, 1200), samples=96)
    if solo == 'ojo': render(OUT + tag + '_ojo.jpg', (.27, -.02, 0), (.27, 1.5, -.9), 13, samples=samples)
    if solo: bpy.data.objects.remove(g); bpy.data.objects.remove(so); return
    render(OUT + tag + '_34.jpg', (-d * .62, d * .8, -.78 + d * .36), c, 40, samples=samples)
    render(OUT + tag + '_34d.jpg', (d * .78, d * .62, -.78 + d * .3), c, 40, samples=samples)
    render(OUT + tag + '_tras.jpg', (d * .6, -d * .8, -.78 + d * .4), c, 40, samples=samples)
    render(OUT + tag + '_lado.jpg', (-d * 1.15, 0, -.72), c, 50, samples=samples)
    render(OUT + tag + '_frente.jpg', (0, d * 1.15, -.72), c, 50, samples=samples)
    render(OUT + tag + '_planta.jpg', (0, .001, 3.4), c, 50, samples=samples)
    render(OUT + tag + '_ojo.jpg', (.27, -.02, 0), (.27, 1.5, -.9), 13, samples=samples)
    bpy.data.objects.remove(g); bpy.data.objects.remove(so)


def galibo():
    """Comprueba el gálibo: ancho, altura delante y detrás."""
    dg = bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update(); mx = 0; zf = -9; zt = -9; zmin = 9; quien = {}
    for o in OBJS:
        me = o.evaluated_get(dg).to_mesh()
        for v in me.vertices:
            p = o.matrix_world @ v.co; mx = max(mx, abs(p.x)); zmin = min(zmin, p.z)
            if p.y > -.1:
                if p.z > zf: zf = p.z; quien['delante'] = o.name
            elif p.z > zt: zt = p.z; quien['detras'] = o.name
            if p.y > -.1 and p.z > -.5: quien.setdefault('sobre', set()).add(o.name)
        o.evaluated_get(dg).to_mesh_clear()
    print('GALIBO  |x| max %.3f   z max delante (y > -0.1) %.3f   z max detrás %.3f   z min %.3f' % (mx, zf, zt, zmin), quien)


if __name__ == '__main__':
    mode = sys.argv[-1]
    reset(); piv = build()
    print('OBJETOS', len(OBJS)); galibo()
    if mode == 'prev':
        vistas(TAG, solo=sys.argv[-2] if sys.argv[-2] in ('bella', 'ojo') else None)
    elif mode != 'mide':
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, pivots=piv, emis=True)
        export(TAG, objs + glass, {'ojo': (.27, 0, 0), 'mevi': ANC[0], 'agarre_mevi': ANC[1], 'agarre': (0, .43, -.62), 'foco_i': (piv['farol'][0], piv['farol'][1], piv['farol'][2] - .13)})
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
