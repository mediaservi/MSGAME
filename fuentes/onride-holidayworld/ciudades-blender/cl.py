# Biblioteca de modelado de monumentos y edificios (bpy 5.x, sin interfaz).
# Se modela en ejes de three.js (x derecha, y ARRIBA, z hacia ti); al crear los vértices se pasa a Blender (x, -z, y), que es un giro propio.
# Origen = centro de la base a nivel del suelo. 1 unidad = 1 m. Un solo material (atlas de color + emisivo) y luz horneada en el color de vértice.
import bpy, bmesh, math, os, sys, json, random
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import atlas

HERE = os.path.dirname(os.path.abspath(__file__))
OUTDIR = '/home/user/msgame/packs/onride/holidayworld/ciudades/'
SHEETS = '/mnt/project-files/holidayworld/dragon/blender/'
PI = math.pi
atlas.build()
TILE, FAM, TS, AT = atlas.TILE, atlas.FAM, atlas.TS, atlas.AT
FAM['clock'] = ['clock']


def sides4(poly=None):
    return [(0, 0, 1), (1, 0, 0), (0, 0, -1), (-1, 0, 0)]


def V3(*a): return Vector(a if len(a) == 3 else a[0])
def lerp(a, b, t): return a + (b - a) * t
def clamp(x, a, b): return max(a, min(b, x))
def hexc(h): return ((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255)


def newell(pts):
    n = Vector()
    for i in range(len(pts)):
        a, b = pts[i], pts[(i + 1) % len(pts)]
        n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y)
    return n


def shoelace(poly): return sum(poly[i][0] * poly[(i + 1) % len(poly)][1] - poly[(i + 1) % len(poly)][0] * poly[i][1] for i in range(len(poly)))


def ngon(cx, cz, r, n=8, a0=0.0, rz=None):
    rz = r if rz is None else rz
    return [(cx + r * math.cos(a0 + 2 * PI * i / n), cz + rz * math.sin(a0 + 2 * PI * i / n)) for i in range(n)]


def rect(cx, cz, w, d, ry=0.0):
    c, s = math.cos(ry), math.sin(ry)
    return [(cx + x * c - z * s, cz + x * s + z * c) for x, z in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))]


def scale_poly(poly, k, c=None):
    if c is None: c = (sum(p[0] for p in poly) / len(poly), sum(p[1] for p in poly) / len(poly))
    return [(c[0] + (x - c[0]) * k, c[1] + (z - c[1]) * k) for x, z in poly]


def chamfer(poly, cut):
    out = []
    n = len(poly)
    for i in range(n):
        p0, p1, p2 = Vector(poly[i - 1]), Vector(poly[i]), Vector(poly[(i + 1) % n])
        a = p1 + (p0 - p1).normalized() * min(cut, (p0 - p1).length * .45); b = p1 + (p2 - p1).normalized() * min(cut, (p2 - p1).length * .45)
        out += [(a.x, a.y), (b.x, b.y)]
    return out


class G:
    def __init__(s, name, seed=1):
        s.name = name; s.bm = bmesh.new()
        s.uv = s.bm.loops.layers.uv.new('UVMap'); s.col = s.bm.loops.layers.float_color.new('Col')
        s.M = Matrix.Identity(4); s.stack = []; s.rnd = random.Random(seed); s.pivot = (0, 0, 0)

    # ---------- transformaciones
    def push(s, loc=(0, 0, 0), ry=0.0, rx=0.0, rz=0.0, sc=1.0):
        s.stack.append(s.M)
        S = sc if isinstance(sc, (tuple, list)) else (sc, sc, sc)
        m = Matrix.Translation(loc) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Diagonal((S[0], S[1], S[2], 1))
        s.M = s.M @ m
        return s

    def pop(s): s.M = s.stack.pop()

    def W(s, p): return s.M @ Vector(p)

    @staticmethod
    def B(v): return (v.x, -v.z, v.y)

    # ---------- caras
    def face(s, pts, tile='plain', tint=(.85, .85, .85), uv=None, want=None):
        P = [s.W(p) for p in pts]
        if want is not None:
            n = newell(P)
            if n.dot(s.M.to_3x3() @ Vector(want)) < 0: P.reverse(); uv = uv[::-1] if uv else None
        elif s.M.determinant() < 0:
            P.reverse(); uv = uv[::-1] if uv else None
        if (newell(P)).length < 1e-7: return None
        vs = [s.bm.verts.new(s.B(p)) for p in P]
        try: f = s.bm.faces.new(vs)
        except ValueError: return None
        c, r = TILE[tile]
        if uv is None:
            uu = .3 + .4 * s.rnd.random(); vv = .3 + .4 * s.rnd.random(); uv = [(uu, vv)] * len(P)
        for i, l in enumerate(f.loops):
            u, v = uv[i]
            l[s.uv].uv = ((c * TS + .6 + u * (TS - 1.2)) / AT, 1 - (r * TS + .6 + (1 - v) * (TS - 1.2)) / AT)
            l[s.col] = (*(tint(P[i]) if callable(tint) else tint), 1.0)
        return f

    def tri(s, a, b, c, tile='plain', tint=(.85, .85, .85), want=None): return s.face([a, b, c], tile, tint, want=want)

    # ---------- paredes con ventanas por trozos de baldosa
    def wall4(s, bl, br, tr, tl, fam='off_w', cw=3.0, ch=3.6, cols=4, rows=4, tint=(.85, .85, .85), tj=.07, want=None):
        bl, br, tr, tl = [Vector(x) for x in (bl, br, tr, tl)]
        if fam == 'glass' and cols == 4 and rows == 4: cols = rows = 8
        if fam == 'screen' and cols == 4 and rows == 4: cols = rows = 2
        if fam not in FAM:
            return s.face([bl, br, tr, tl], fam, tint, want=want)
        wl = ((br - bl).length + (tr - tl).length) / 2; hl = ((tl - bl).length + (tr - br).length) / 2
        nc = max(1, round(wl / cw)); nr = max(1, round(hl / ch))
        def chunks(n, m):
            out = []; i = 0
            while i < n: k = min(m, n - i); out.append((i, k)); i += k
            return out
        P = lambda u, v: bl * (1 - u) * (1 - v) + br * u * (1 - v) + tr * u * v + tl * (1 - u) * v
        for (i0, kc) in chunks(nc, cols):
            for (j0, kr) in chunks(nr, rows):
                u0, u1, v0, v1 = i0 / nc, (i0 + kc) / nc, j0 / nr, (j0 + kr) / nr
                t = s.rnd.choice(FAM[fam]); c0 = s.rnd.randint(0, cols - kc); r0 = s.rnd.randint(0, rows - kr)
                a, b = c0 / cols, (c0 + kc) / cols; vb, vt = 1 - (r0 + kr) / rows, 1 - r0 / rows
                k = 1 + (s.rnd.random() - .5) * 2 * tj
                s.face([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)], t, tuple(x * k for x in tint), uv=[(a, vb), (b, vb), (b, vt), (a, vt)], want=want)

    # ---------- sólidos
    def loft(s, secs, fam='off_w', roof='plain', tint=(.85,) * 3, rooftint=None, cw=3.0, ch=3.6, cols=4, rows=4, cap_top=True, cap_bot=False,
             closed=True, tj=.07, captile=None):
        sg = shoelace(secs[0][0]); rooftint = rooftint or tuple(x * .8 for x in tint)
        for i in range(len(secs) - 1):
            (pa, ya), (pb, yb) = secs[i], secs[i + 1]; n = len(pa)
            for j in range(n if closed else n - 1):
                k = (j + 1) % n
                a0 = (pa[j][0], ya, pa[j][1]); a1 = (pa[k][0], ya, pa[k][1]); b1 = (pb[k][0], yb, pb[k][1]); b0 = (pb[j][0], yb, pb[j][1])
                if sg > 0: s.wall4(a1, a0, b0, b1, fam, cw, ch, cols, rows, tint, tj)
                else: s.wall4(a0, a1, b1, b0, fam, cw, ch, cols, rows, tint, tj)
        if cap_top:
            p, y = secs[-1]; pts = [(x, y, z) for x, z in p]
            s.face(pts[::-1] if sg > 0 else pts, captile or roof, rooftint)
        if cap_bot:
            p, y = secs[0]; pts = [(x, y, z) for x, z in p]
            s.face(pts if sg > 0 else pts[::-1], captile or roof, rooftint)

    def block(s, poly, y0, y1, fam='off_w', roof='plain', tint=(.85,) * 3, rooftint=None, cw=3.0, ch=3.6, cols=4, rows=4, cap_top=True, cap_bot=False, tj=.07):
        s.loft([(poly, y0), (poly, y1)], fam, roof, tint, rooftint, cw, ch, cols, rows, cap_top, cap_bot, tj=tj)

    def box(s, cx, y0, cz, w, h, d, ry=0.0, fam='off_w', roof='plain', tint=(.85,) * 3, rooftint=None, cw=3.0, ch=3.6, cols=4, rows=4, cap_top=True, cap_bot=False, tj=.07):
        s.block(rect(cx, cz, w, d, ry), y0, y0 + h, fam, roof, tint, rooftint, cw, ch, cols, rows, cap_top, cap_bot, tj)

    def lamp(s, cx, y0, cz, w, h, d, e='e_warm', ry=0.0):
        s.box(cx, y0, cz, w, h, d, ry, fam=e, roof=e, tint=(1, 1, 1), cap_bot=True)

    def lathe(s, prof, n=16, c=(0, 0, 0), tile='plain', tint=(.85,) * 3, a0=0.0, arc=2 * PI, uvfam=None):
        """prof = [(r, y), ...] de abajo arriba; la normal sale por la derecha del recorrido."""
        cx, y0, cz = c; closed = abs(arc - 2 * PI) < 1e-6; m = n if closed else n + 1
        ring = lambda r, y: [(cx + r * math.cos(a0 + arc * i / n), y0 + y, cz + r * math.sin(a0 + arc * i / n)) for i in range(m)]
        for q in range(len(prof) - 1):
            (r0, h0), (r1, h1) = prof[q], prof[q + 1]
            if r0 < 1e-6 and r1 < 1e-6: continue
            A, Bq = ring(r0, h0), ring(r1, h1); dr, dy = r1 - r0, h1 - h0
            for i in range(n):
                j = (i + 1) % m if closed else i + 1; am = a0 + arc * (i + .5) / n
                want = (dy * math.cos(am), -dr, dy * math.sin(am))
                if r0 < 1e-6: s.face([A[i], Bq[j], Bq[i]], tile, tint, want=want)
                elif r1 < 1e-6: s.face([A[i], A[j], Bq[i]], tile, tint, want=want)
                else: s.face([A[i], A[j], Bq[j], Bq[i]], tile, tint, want=want)

    def sph(s, c, r, n=12, tile='plain', tint=(.85,) * 3, sy=1.0, sx=1.0, sz=1.0, top_only=False):
        steps = max(3, n // 2); pts = []
        for i in range(steps + 1):
            ph = (PI / 2 if top_only else 0) + (PI / 2 if top_only else PI) * i / steps
            pts.append((max(0.0, r * math.sin(ph)), -r * math.cos(ph)))
        s.push(c, sc=(sx, sy, sz)); s.lathe(pts, n, (0, 0, 0), tile, tint); s.pop()

    def cone(s, c, r0, r1, h, n=12, tile='plain', tint=(.85,) * 3, cap=False):
        prof = ([(0, 0)] if cap else []) + [(r0, 0), (r1, h)] + ([(0, h)] if cap and r1 > 0 else [])
        s.lathe(prof, n, c, tile, tint)

    def tube(s, path, r=.2, n=4, tile='metal', tint=(.8,) * 3, caps=True, a0=None, closed=False, rs=None):
        P = [Vector(p) for p in path]; m = len(P)
        rs = rs or [r] * m
        if a0 is None: a0 = PI / 4 if n == 4 else 0.0
        tg = []
        for i in range(m):
            a = P[(i + 1) % m] if closed else P[min(i + 1, m - 1)]; b = P[(i - 1) % m] if closed else P[max(i - 1, 0)]
            t = (a - b); t = t.normalized() if t.length > 1e-9 else Vector((0, 1, 0)); tg.append(t)
        up = Vector((0, 1, 0)) if abs(tg[0].y) < .95 else Vector((1, 0, 0))
        nrm = tg[0].cross(up).normalized(); rings = []
        for i in range(m):
            t = tg[i]; nrm = (nrm - t * nrm.dot(t)); nrm = nrm.normalized() if nrm.length > 1e-9 else t.orthogonal(); bn = t.cross(nrm)
            rings.append([P[i] + (nrm * math.cos(a0 + 2 * PI * k / n) + bn * math.sin(a0 + 2 * PI * k / n)) * rs[i] for k in range(n)])
        for i in range(m if closed else m - 1):
            i2 = (i + 1) % m; ax = (P[i] + P[i2]) / 2
            for k in range(n):
                k2 = (k + 1) % n; q = [rings[i][k], rings[i][k2], rings[i2][k2], rings[i2][k]]
                want = sum(q, Vector()) / 4 - ax
                s.face(q, tile, tint, want=want)
        if caps and not closed:
            s.face(rings[0], tile, tint, want=-tg[0]); s.face(rings[-1], tile, tint, want=tg[-1])

    def beam(s, a, b, w=.3, tile='metal', tint=(.8,) * 3, n=4, caps=False): s.tube([a, b], w / 2 * (1.414 if n == 4 else 1), n, tile, tint, caps)

    def surf(s, fn, nu, nv, tile='plain', tint=(.85,) * 3, want=None, stripes=None, uvfam=None, flip=False):
        """Malla paramétrica P(u,v), u,v en [0,1]. stripes = lista de tintes alternos por columna u."""
        for i in range(nu):
            tt = tint if stripes is None else stripes[i % len(stripes)]
            for j in range(nv):
                u0, u1, v0, v1 = i / nu, (i + 1) / nu, j / nv, (j + 1) / nv
                q = [fn(u0, v0), fn(u1, v0), fn(u1, v1), fn(u0, v1)]
                if flip: q = q[::-1]
                s.face(q, tile, tt, want=want(q) if callable(want) else want)

    def prism_xy(s, poly, z0, z1, fam='stone', tint=(.85,) * 3, cw=3.0, ch=3.0, back=True):
        """Polígono 2D en (x, y) extruido en z (para arcos, frontones...)."""
        sg = shoelace(poly)
        n = len(poly)
        for i in range(n):
            a, b = poly[i], poly[(i + 1) % n]
            A0, B0, B1, A1 = (a[0], a[1], z0), (b[0], b[1], z0), (b[0], b[1], z1), (a[0], a[1], z1)
            ex = Vector(b) - Vector(a)
            if ex.length < 1e-6: continue
            out = Vector((ex.y, -ex.x, 0)) * (1 if sg > 0 else -1)
            s.face([A0, B0, B1, A1], fam if fam not in FAM else 'plain', tint, want=out)
        fr = [(x, y, z1) for x, y in poly]; bk = [(x, y, z0) for x, y in poly]
        s.face(fr, fam if fam not in FAM else 'plain', tint, want=(0, 0, 1)); s.face(bk, fam if fam not in FAM else 'plain', tint, want=(0, 0, -1))

    def piers(s, poly, y0, y1, step=3.8, w=.4, d=.5, tint=(.8,) * 3, tile='plain', every=1):
        n = len(poly); sg = shoelace(poly)
        for i in range(n):
            a = Vector(poly[i]); b = Vector(poly[(i + 1) % n]); e = b - a; L = e.length
            if L < step * .8: continue
            k = max(1, round(L / step)); o = Vector((e.y, -e.x)).normalized() * (1 if sg > 0 else -1); th = math.atan2(-e.y, e.x)
            for j in range(0, k, every):
                c = a + e * ((j + .5) / k) + o * (d / 2 - .05)
                s.push((c.x, y0, c.y), ry=th); s.box(0, 0, 0, w, y1 - y0, d, fam=tile, tint=tint, cap_top=True); s.pop()

    def bands(s, poly, ys, h=.9, grow=.5, tint=(.8,) * 3, tile='plain'):
        R = max(1.0, sum(math.hypot(p[0], p[1]) for p in poly) / len(poly)); k = 1 + grow / R
        for y in ys: s.loft([(scale_poly(poly, k), y), (scale_poly(poly, k), y + h)], fam=tile, tint=tint, cap_top=True, cap_bot=True)

    # ---------- terrenos
    def terrain(s, hfun, R, nr=18, ns=40, tint=None, tile='rock', cx=0.0, cz=0.0, rfun=None):
        def Pt(i, j):
            a = 2 * PI * j / ns; r = R * (i / nr) ** 1.0
            rr = r * (rfun(a) if rfun else 1.0)
            x, z = cx + rr * math.cos(a), cz + rr * math.sin(a)
            return (x, hfun(x - cx, z - cz, i / nr), z)
        for i in range(nr):
            for j in range(ns):
                a, b, c, d = Pt(i, j), Pt(i, j + 1), Pt(i + 1, j + 1), Pt(i + 1, j)
                if i == 0: s.face([a, c, d], tile, tint or (.5,) * 3, want=(0, 1, 0))
                else: s.face([a, b, c, d][::1] if False else [a, d, c, b], tile, tint or (.5,) * 3, want=(0, 1, 0))

    # ---------- cierre: fusiona, afila, hornea luz y deja la malla
    def finish(s):
        bm = s.bm
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.004)
        bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-5)
        bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method='BEAUTY', ngon_method='EAR_CLIP')
        for f in bm.faces: f.smooth = True
        lim = math.radians(getattr(s, 'smooth_lim', 34))
        for e in bm.edges:
            if len(e.link_faces) == 2:
                e.smooth = e.calc_face_angle(0) < lim
            else: e.smooth = False
        me = bpy.data.meshes.new(s.name); bm.to_mesh(me); s.tris = len(me.polygons)
        me.validate()
        s.me = me
        return me

    def tri_data(s):
        vs = [tuple(v.co) for v in s.me.vertices]; ts = [tuple(p.vertices) for p in s.me.polygons]
        return vs, ts

    def bake(s, extra=None, ao_n=14, keyL=(-.45, .75, .50), maxd=22.0):
        me = s.me
        vs, ts = s.tri_data(); off = len(vs)
        for (v2, t2) in (extra or []):
            ts = ts + [tuple(i + off for i in t) for t in t2]; vs = vs + v2; off = len(vs)
        bvh = BVHTree.FromPolygons(vs, ts, epsilon=1e-5)
        L = Vector(keyL).normalized(); Lb = Vector((L.x, -L.z, L.y))                  # a coordenadas Blender
        cn = [n.vector for n in me.corner_normals]
        col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER') if 'Col' not in me.color_attributes else me.color_attributes['Col']
        cd = col.data
        # direcciones coseno-ponderadas fijas (Hammersley)
        dirs = []
        for i in range(ao_n):
            u = (i + .5) / ao_n; v = int(format(i + 1, 'b')[::-1], 2) / (1 << len(format(i + 1, 'b')))
            r = math.sqrt(u); ph = 2 * PI * v; dirs.append((r * math.cos(ph), r * math.sin(ph), math.sqrt(max(0, 1 - u))))
        def occl(p, d, mx, mn=.9):
            o = p; tr = 0.0
            for _ in range(4):
                h = bvh.ray_cast(o, d, mx - tr)
                if h[0] is None: return None
                tr += h[3]
                if tr >= mn: return tr
                o = h[0] + d * .02; tr += .02
            return None
        cache = {}
        meshv = me.vertices
        for pi_, poly in enumerate(me.polygons):
            for li in poly.loop_indices:
                vi = me.loops[li].vertex_index; n = cn[li]
                key = (vi, round(n.x, 2), round(n.y, 2), round(n.z, 2))
                if key in cache: lum = cache[key]
                else:
                    p = meshv[vi].co + n * .35
                    t1 = n.cross(Vector((0, 0, 1)) if abs(n.z) < .9 else Vector((1, 0, 0))).normalized(); t2 = n.cross(t1)
                    occ = 0.0
                    for (a, b, c) in dirs:
                        d = t1 * a + t2 * b + n * c
                        hd = occl(p, d, maxd)
                        if hd is not None: occ += 1 - (hd / maxd) ** .6 * .85
                    ao = 1 - occ / ao_n
                    sky = .5 + .5 * n.z                                   # n.z (Blender) = arriba
                    amb = (.38 + .32 * sky) * ao
                    kd = max(0.0, n.dot(Lb)); key_ = 0.0
                    if kd > 0.02:
                        key_ = 0.62 * kd * (0.0 if occl(p, Lb, 200.0, 1.5) is not None else 1.0)
                    hgt = .78 + .22 * clamp(meshv[vi].co.z / 10.0, 0, 1)
                    lum = ((amb * .93, amb * .98, amb * 1.06), (key_ * 1.0, key_ * .92, key_ * .80), hgt, ao)
                    cache[key] = lum
                amb, k_, hgt, ao = lum
                c0 = cd[li].color
                cd[li].color = tuple(clamp(c0[q] * (amb[q] + k_[q]) * hgt, 0, 1) for q in range(3)) + (1.0,)
        me.color_attributes.active_color = col
        me.color_attributes.render_color_index = list(me.color_attributes.keys()).index('Col')


# ------------------------------------------------------------------ material, exportación
_ATL = {}


def material():
    if 'm' in _ATL: return _ATL['m']
    ic = bpy.data.images.load(os.path.join(HERE, 'atlas_color.png')); ic.colorspace_settings.name = 'sRGB'; ic.name = 'atlas_color'; ic.pack()
    ie = bpy.data.images.load(os.path.join(HERE, 'atlas_emis.png')); ie.colorspace_settings.name = 'sRGB'; ie.name = 'atlas_emis'; ie.pack()
    m = bpy.data.materials.new('ciudad_atlas'); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links; bs = N['Principled BSDF']
    t1 = N.new('ShaderNodeTexImage'); t1.image = ic; t1.interpolation = 'Linear'
    t2 = N.new('ShaderNodeTexImage'); t2.image = ie; t2.interpolation = 'Linear'
    uv = N.new('ShaderNodeUVMap'); uv.uv_map = 'UVMap'; L.new(uv.outputs[0], t1.inputs[0]); L.new(uv.outputs[0], t2.inputs[0])
    ca = N.new('ShaderNodeVertexColor'); ca.layer_name = 'Col'
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0
    L.new(t1.outputs['Color'], mx.inputs[6]); L.new(ca.outputs['Color'], mx.inputs[7]); L.new(mx.outputs[2], bs.inputs['Base Color'])
    L.new(t2.outputs['Color'], bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = 1.0
    bs.inputs['Roughness'].default_value = 1.0; bs.inputs['Metallic'].default_value = 0.0
    _ATL['m'] = m
    return m


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); _ATL.clear()


def export(gs, path):
    """gs = [G principal, (G pieza, pivote)...]. Una sola malla de material; las piezas móviles salen como nodos hijos aparte."""
    m = material(); objs = []
    for g in gs:
        me = g.me
        if m.name not in [x.name for x in me.materials if x]: me.materials.append(m)
        ob = bpy.data.objects.new(g.name, me); bpy.context.scene.collection.objects.link(ob); objs.append(ob)
        if g.pivot != (0, 0, 0):
            pv = Vector(G.B(Vector(g.pivot))); me.transform(Matrix.Translation(-pv)); ob.location = pv
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=False, export_yup=True, export_image_format='JPEG', export_jpeg_quality=88,
                              export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True, export_materials='EXPORT', export_cameras=False, export_lights=False,
                              export_animations=False, export_normals=True, export_texcoords=True)
    return objs


def stats(gs):
    tris = sum(g.tris for g in gs)
    xs, ys, zs = [], [], []
    for g in gs:
        for v in g.me.vertices:
            xs.append(v.co.x + (G.B(Vector(g.pivot))[0] * 0)); ys.append(v.co.z); zs.append(-v.co.y)
    return dict(tris=tris, h=max(ys), dx=max(xs) - min(xs), dz=max(zs) - min(zs), xmin=min(xs), xmax=max(xs), zmin=min(zs), zmax=max(zs))
