# HOLIDAY WORLD · caldero de bruja sin raíles (flota por arte de magia): hierro colado negro con borde enrollado y remaches, poción verde que rebosa y brilla,
# una calabaza tallada encendida delante, un bastón de caramelo a un lado y un regalo con lazo al otro, alitas de murciélago, dos butacas de cuero, barra delantera,
# farol y tres patas rechonchas sobre un aro de hierro con un cerco de runas moradas que brillan.
import sys, math
sys.path.insert(0, '/home/user/veh/src')
from lib import *

TAG = 'holidayworld'
FL = -.84; SUELO = -1.45; BZ0 = -1.38; BZ1 = -1.30      # suelo de la tarima, suelo de la sala, base y cara de arriba del aro
CY = -.04                      # centro del caldero (y)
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


def baston(a, rojo_blanco, hierro, laton):
    """Bastón de caramelo a rayas apoyado en la pared y sujeto con una abrazadera. a = ángulo del lado."""
    blanco, rojo = rojo_blanco
    er = Vector((math.cos(a), math.sin(a), 0)); et = Vector((-math.sin(a), math.cos(a), 0)); ez = Vector((0, 0, 1)); C0 = Vector((0, CY, 0))
    B = C0 + er * .882 + ez * -.955 + et * .075; T = C0 + er * 1.04 + ez * -.597 - et * .075      # la cabeza se inclina hacia delante: quien viaja la ve asomar entre Mevi y el farol
    d = (T - B).normalized(); h = -(et - d * et.dot(d)).normalized(); R = .024; rh = .056; paso = .078; n = 12; ds = paso / n
    P = []; L_ = (T - B).length; k = int(L_ / ds)
    for i in range(k + 1): P.append(B + d * (L_ * i / k))
    cen = T + h * rh; m = int(rh * math.radians(205) / ds)
    for i in range(1, m + 1):
        f = math.radians(205) * i / m; P.append(cen + (-h * math.cos(f) + d * math.sin(f)) * rh)
    N = len(P); vs = []; fs = []; mi = []
    nr = (er - d * er.dot(d)).normalized(); tg0 = d
    for i in range(N):
        tg = (P[min(i + 1, N - 1)] - P[max(i - 1, 0)]).normalized()
        ax = tg0.cross(tg)
        if ax.length > 1e-8: nr = Quaternion(ax.normalized(), tg0.angle(tg)) @ nr
        nr = (nr - tg * nr.dot(tg)).normalized(); bn = tg.cross(nr); tg0 = tg
        for j in range(n): b = 2 * PI * j / n; vs.append(P[i] + (nr * math.cos(b) + bn * math.sin(b)) * R)
    for i in range(N - 1):
        for j in range(n):
            j2 = (j + 1) % n; fs.append((i * n + j, i * n + j2, (i + 1) * n + j2, (i + 1) * n + j)); mi.append(1 if ((i + j) % n) < n * .42 else 0)
    # puntas redondeadas
    for (i0, sg) in ((0, -1), (N - 1, 1)):
        tg = (P[1] - P[0]).normalized() if i0 == 0 else (P[-1] - P[-2]).normalized()
        c1 = len(vs)
        for j in range(n): vs.append(P[i0] + (vs[i0 * n + j] - P[i0]) * .68 + tg * sg * R * .62)
        c2 = len(vs); vs.append(P[i0] + tg * sg * R * .9)
        for j in range(n):
            j2 = (j + 1) % n
            q = (i0 * n + j, i0 * n + j2, c1 + j2, c1 + j); t3 = (c1 + j, c1 + j2, c2)
            fs.append(q if sg > 0 else q[::-1]); fs.append(t3 if sg > 0 else t3[::-1]); mi += [0, 0]
    o = mk('baston', vs, fs, blanco, sharp=0, wn=False, w=1.5); o.data.materials.append(rojo)
    for p, m_ in zip(o.data.polygons, mi): p.material_index = m_
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()
    # abrazadera de hierro con su pletina en la pared, y un lacito de latón
    for t in (.43, .8):
        c = B + d * (L_ * t); rw = rext(c.z); rc = (c - C0).dot(er); q = d.to_track_quat('Z', 'Y').to_euler()
        torus(R + .004, .0075, c, q, hierro, n=16, m=8, name='abrazadera', w=.9)
        p0 = C0 + er * (rw - .01) + et * (c - C0).dot(et) + ez * c.z
        tube([p0, c - er * (R * .6)], .011, hierro, n=8, name='abrazadera_pie', w=.7)
        lathe([(0, 0), (.028, 0), (.028, .008), (.016, .02), (0, .022)], C0 + er * (rw - .004) + et * (c - C0).dot(et) + ez * c.z, (0, PI / 2, a), hierro, n=12, name='abrazadera_base', w=.7)


def regalo(a, caja, cinta, hierro):
    """Regalo envuelto con cinta y lazo, sobre una repisa de hierro atornillada a la pared. a = ángulo del lado."""
    er = Vector((math.cos(a), math.sin(a), 0)); et = Vector((-math.sin(a), math.cos(a), 0)); ez = Vector((0, 0, 1)); C0 = Vector((0, CY, 0))
    S = .17; H = .15; rc = 1.0; z0 = -.748; c = C0 + er * rc; rot = (0, 0, a); k = dict(w=1.5)
    box(S, S, H, c + ez * (z0 + H / 2), rot, caja, bev=.007, name='regalo', **k)
    box(S + .016, S + .016, .042, c + ez * (z0 + H + .004), rot, caja, bev=.006, name='regalo_tapa', **k)
    zt = z0 + H + .025
    box(S + .005, .032, H - .02, c + ez * (z0 + H / 2 - .012), rot, cinta, bev=.002, name='cinta', **k)
    box(.032, S + .005, H - .02, c + ez * (z0 + H / 2 - .012), rot, cinta, bev=.002, name='cinta', **k)
    box(S + .022, .032, .047, c + ez * (z0 + H + .004), rot, cinta, bev=.002, name='cinta', **k)
    box(.032, S + .022, .047, c + ez * (z0 + H + .004), rot, cinta, bev=.002, name='cinta', **k)
    K = c + ez * (zt + .016)
    sphere(.017, K, cinta, u=10, v=8, sca=(1, 1, .85), name='lazo_nudo', **k)
    for sg in (-1, 1):   # las dos lazadas y las dos puntas
        o = torus(.03, .0105, K + et * sg * .04 + ez * .012, Euler((PI / 2, 0, a + PI / 2)).to_matrix().to_4x4().to_euler(), cinta, n=16, m=8, name='lazada', **k)
        o.rotation_euler = (Matrix.Rotation(a + PI / 2, 3, 'Z') @ Matrix.Rotation(-sg * .5, 3, 'Y') @ Matrix.Rotation(PI / 2 - .35, 3, 'X')).to_euler(); o.scale = (1.15, .8, 1.5)
        e2 = (er * .75 + et * sg * .65).normalized()
        tube(catmull([K, K + e2 * .04 + ez * -.004, K + e2 * .085 + ez * -.016, K + e2 * .108 + ez * -.04, K + e2 * .112 + ez * -.07], 4), .009, cinta, n=8, rfun=lambda t: .8 + .5 * t, name='lazo_punta', **k)
    # repisa
    box(.21, .15, .012, C0 + er * (rc - .03) + ez * (z0 - .007), rot, hierro, bev=.004, name='repisa', w=.7)
    for sg in (-1, 1):
        p = C0 + er * (rext(z0 - .1) - .01) + et * sg * .05 + ez * (z0 - .1)
        tube([p, C0 + er * (rc + .04) + et * sg * .05 + ez * (z0 - .012)], .009, hierro, n=6, name='repisa_tirante', w=.5)
    rivets([tuple(C0 + er * (rc + dx) + et * dy + ez * (z0 - .001)) for dx in (.085,) for dy in (-.06, .06)], (0, 0, -1), .007, hierro, w=.5)


def aro_base(hierro, runa, seed=7):
    """Aro de hierro sobre el que apoyan las patas (el caldero flota: no hay ruedas) con un cerco de runas moradas que brillan."""
    rnd = random.Random(seed); C0 = Vector((0, CY, 0))
    ra, za = .748, BZ0 + .014; rb, zb = .694, BZ1 - .002          # cara inclinada de fuera
    lathe([(.39, BZ0), (ra - .004, BZ0), (ra + .004, BZ0 + .006), (ra, za), (rb, zb), (rb - .008, BZ1), (.40, BZ1), (.39, BZ1 - .01), (.39, BZ0)], (0, CY, 0), mat=hierro, n=72, name='aro_base', sharp=35, w=.8)
    Ls = math.hypot(rb - ra, zb - za); sr = (rb - ra) / Ls; sz = (zb - za) / Ls; nr_, nz_ = sz, -sr
    def pt(ang, u, v, d=.0028):
        """u = metros a lo largo del aro, v = metros a lo largo de la cara (0 = centro)."""
        t = .5 + v / Ls; r = ra + (rb - ra) * t; z = za + (zb - za) * t; aa = ang + u / r
        return Vector(((r + nr_ * d) * math.cos(aa), CY + (r + nr_ * d) * math.sin(aa), z + nz_ * d))
    vs = []; fs = []
    def trazo(ang, p, q, wd=.0085):
        dx = q[0] - p[0]; dy = q[1] - p[1]; L_ = math.hypot(dx, dy) or 1; px = -dy / L_ * wd / 2; py = dx / L_ * wd / 2; ex = dx / L_ * wd * .3; ey = dy / L_ * wd * .3
        i = len(vs); vs.extend([pt(ang, p[0] - ex + px, p[1] - ey + py), pt(ang, p[0] - ex - px, p[1] - ey - py), pt(ang, q[0] + ex - px, q[1] + ey - py), pt(ang, q[0] + ex + px, q[1] + ey + py)]); fs.append((i, i + 1, i + 2, i + 3))
    hh = .027; ww = .016
    RUNAS = [[((0, -1), (0, 1)), ((0, 1), (1, .3)), ((1, .3), (0, -.2))], [((-1, -1), (-1, 1)), ((-1, 1), (1, -1)), ((1, -1), (1, 1))], [((0, -1), (0, 1)), ((-1, .2), (0, 1)), ((1, .2), (0, 1))],
             [((-1, -1), (1, 1)), ((1, -1), (-1, 1))], [((0, -1), (0, 1)), ((0, .5), (1, 1)), ((0, -.1), (1, .4))], [((-1, 1), (0, 0)), ((1, 1), (0, 0)), ((0, 0), (0, -1))],
             [((-1, -1), (0, 1)), ((0, 1), (1, -1)), ((-.5, 0), (.5, 0))], [((0, 1), (1, 0)), ((1, 0), (0, -1)), ((0, -1), (-1, 0)), ((-1, 0), (0, 1))], [((-1, 1), (-1, -1)), ((-1, 0), (1, 1)), ((-1, 0), (1, -1))],
             [((0, -1), (0, 1)), ((-1, -.3), (1, .5))], [((-1, -1), (-1, 1)), ((1, -1), (1, 1)), ((-1, .6), (1, -.6))], [((-1, 1), (1, 1)), ((0, 1), (0, -1)), ((-1, -1), (1, -1))]]
    NG = 34
    for i in range(NG):
        ang = 2 * PI * i / NG; g = RUNAS[(i * 5 + rnd.randrange(3)) % len(RUNAS)]; fl = rnd.choice((-1, 1))
        for (p, q) in g: trazo(ang, (p[0] * ww * fl, p[1] * hh), (q[0] * ww * fl, q[1] * hh))
        am = ang + PI / NG; dd = .0075
        i0 = len(vs); vs.extend([pt(am, 0, dd), pt(am, -dd, 0), pt(am, 0, -dd), pt(am, dd, 0)]); fs.append((i0, i0 + 1, i0 + 2, i0 + 3))
    o = mk('runas', vs, fs, runa, sharp=0, wn=False, w=2.2)
    bm = bmesh.new(); bm.from_mesh(o.data)
    for f_ in bm.faces:
        c_ = f_.calc_center_median()
        if f_.normal.dot(Vector((c_.x, c_.y - CY, .3))) < 0: f_.normal_flip()
    bm.to_mesh(o.data); bm.free()
    for (t, rr) in ((.035, .0048), (.965, .0048)):   # dos filetes de luz que enmarcan las runas
        r = ra + (rb - ra) * t; z = za + (zb - za) * t
        torus(r + nr_ * .0015, rr, (0, CY, z + nz_ * .0015), mat=runa, n=96, m=6, name='filete_runas', w=1.6)


def build():
    iron = M('hierro', color=(.022, .022, .026), rough=.56, metal=.55, bumpnoise=.55, bnscale=38, wear=.75, wearcol=(.15, .15, .17), wearrough=.36, dirt=.5, dirtcol=(.01, .008, .007), noise=.55, noisescale=7, noisecol=(.05, .036, .03))
    iron2 = M('hierro_chasis', color=(.035, .033, .035), rough=.6, metal=.75, bumpnoise=.3, bnscale=70, wear=.8, wearcol=(.22, .21, .2), wearrough=.38, dirt=.6, noise=.5, noisescale=9, noisecol=(.09, .048, .028))
    steel = M('acero', color=(.2, .2, .215), rough=.42, metal=.95, bumpnoise=.15, bnscale=90, wear=.7, wearcol=(.6, .6, .62), wearrough=.25, dirt=.6, noise=.4, noisescale=12, noisecol=(.1, .08, .07))
    leather = M('cuero', 'brown_leather', size=.55, tint=(1.0, .72, .5), sat=1.15, val=1.0, rmul=.95, bump=.7, wear=.5, wearcol=(.5, .27, .14), wearrough=.62, dirt=.75, dirtcol=(.04, .02, .012))
    wood = M('tarima', 'weathered_planks', size=.9, tint=(.06, .045, .04), sat=.8, rough=.88, bump=.9, dirt=.9, dirtcol=(.012, .009, .008))
    goo = M('pocion', color=(.16, .72, .06), rough=.22, emit=(.16, .78, .07), estr=1.0, dirt=.35, dirtcol=(.02, .22, .01), noise=.35, noisescale=30, noisecol=(.5, .95, .12))
    skin = M('calabaza', color=(.86, .3, .035), rough=.5, bumpnoise=.25, bnscale=55, dirt=.85, dirtcol=(.3, .07, .01), noise=.5, noisescale=11, noisecol=(.95, .45, .06))
    glow = M('cara', color=(1, .62, .1), rough=.5, emit=(1, .6, .12), estr=1.0, dirt=0)
    stem = M('rabito', color=(.2, .24, .07), rough=.7, bumpnoise=.5, bnscale=80, dirt=.6)
    wing = M('ala', color=(.13, .04, .19), rough=.55, bumpnoise=.5, bnscale=120, vor=.3, vscale=55, wear=.4, wearcol=(.3, .14, .38), dirt=.6, dirtcol=(.03, .01, .05), noise=.5, noisescale=9, noisecol=(.22, .06, .26))
    bone = M('ala_hueso', color=(.045, .025, .07), rough=.45, metal=.2, bumpnoise=.3, bnscale=90, wear=.7, wearcol=(.3, .2, .4), dirt=.4)
    brass = M('laton', color=(.72, .5, .2), rough=.35, metal=1, wear=.4, wearcol=(.9, .75, .4), dirt=.7, noise=.4, noisescale=14, noisecol=(.25, .2, .1))
    flame = M('llama', color=(.35, .2, .04), rough=.4, emit=(1, .62, .2), estr=1.0, dirt=0)
    runa = M('runa', color=(.3, .12, .7), rough=.4, emit=(.352, .117, 1.0), estr=1.0, dirt=0)
    caram_b = M('caramelo_blanco', color=(.9, .88, .84), rough=.22, dirt=.3, dirtcol=(.5, .4, .36))
    caram_r = M('caramelo_rojo', color=(.75, .02, .03), rough=.2, dirt=.3, dirtcol=(.25, .0, .01))
    papel = M('papel_regalo', color=(.62, .03, .04), rough=.42, bumpnoise=.12, bnscale=140, dirt=.5, dirtcol=(.16, .0, .01), noise=.3, noisescale=16, noisecol=(.8, .07, .06))
    cinta = M('cinta_oro', color=(.95, .66, .16), rough=.3, metal=.85, dirt=.5, dirtcol=(.3, .16, .02), noise=.3, noisescale=20, noisecol=(1, .8, .35))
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

    # ---------------- una sola calabaza tallada (delante), bastón de caramelo a la izquierda, regalo a la derecha y poción que rebosa
    calabaza(PI / 2, -.795, .205, .165, .075, CARA1, (skin, glow, stem), w=.9)
    baston(math.radians(150), (caram_b, caram_r), iron, brass)
    regalo(math.radians(14), papel, cinta, iron)
    pocion(math.radians(63), goo, .34, [.2, .31, .13], dentro=[(-.06, .11), (.07, .07)], seed=1, w=1.3)
    pocion(math.radians(118), goo, .30, [.15, .27, .19], dentro=[(.02, .13)], seed=2, w=1.3)
    pocion(math.radians(-8), goo, .24, [.17, .25], dentro=[(.03, .08)], seed=3, w=1.2)
    pocion(math.radians(197), goo, .26, [.24, .14], dentro=[(-.04, .1)], seed=4, w=1.1)
    pocion(math.radians(262), goo, .30, [.16, .29, .12], seed=5, w=.8)

    # ---------------- alas de murciélago
    for sx in (-1, 1): ala(sx, wing, bone)

    # ---------------- sin raíles: tres patas rechonchas sobre un aro de hierro con runas moradas (el juego pinta debajo el resplandor)
    aro_base(iron2, runa)
    for af_ in (90, 210, 330):
        x = .53 * math.cos(math.radians(af_)); y = CY + .53 * math.sin(math.radians(af_))
        lathe([(0, BZ1 - .006), (.088, BZ1 - .006), (.099, BZ1 + .01), (.095, BZ1 + .03), (.068, BZ1 + .055), (.06, BZ1 + .1), (.072, BZ1 + .15), (.1, BZ1 + .22), (.112, BZ1 + .29), (0, BZ1 + .33)], (x, y, 0), mat=iron, n=20, name='pata', w=.7)
        torus(.064, .011, (x, y, BZ1 + .075), mat=iron, n=20, m=8, name='pata_anillo', w=.5)
        rivets([(x + .125 * math.cos(b), y + .125 * math.sin(b), BZ1 + .001) for b in [2 * PI * (i + .5) / 6 for i in range(6)]], (0, 0, 1), .009, iron2, w=.5)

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
    af = math.radians(130); er = Vector((math.cos(af), math.sin(af), 0)); C0 = Vector((0, CY, 0))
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
    g = suelo(SUELO)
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
