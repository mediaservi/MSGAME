# -*- coding: utf-8 -*-
# DRAGÓN CHINO de HOLIDAY WORLD (fin de año). Regenera todos los GLB:  python3 dragon.py [segmento|cabeza|cresta|garra|cola|todo]
# Se modela en coordenadas three.js (x derecha, y arriba, z delante) y se convierte a Blender (x, -z, y) al crear la malla;
# el exportador glTF (+Y arriba) devuelve exactamente las mismas coordenadas.
import bpy, bmesh, math, os, sys, random
import numpy as np
from mathutils import Vector, Matrix, Quaternion

OUT = '/home/user/msgame/packs/onride/holidayworld/dragon/'
TMP = '/tmp/dg/'
PI = math.pi
V = Vector


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    return sc


def lerp(a, b, t): return a + (b - a) * t
def sstep(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))


# ---------------------------------------------------------------- constructor de mallas (coordenadas three.js)
class MB:
    """Acumula vértices (x,y,z three.js), caras, color RGB y UV; las caras se orientan hacia fuera con un punto interior de referencia."""
    def __init__(self):
        self.v = []; self.f = []; self.c = []; self.uv = []; self.fc = []   # fc = suavizado por cara: True/False
        self.nh = {}; self.fh = []; self.fg = []; self.cur = 'P'   # nh: vértice -> normal a medida; fh: cara usa normales a medida

    def vert(self, p, col=(1, 1, 1), uv=(0, 0), nh=None):
        self.v.append((p[0], p[1], p[2])); self.c.append(tuple(col)); self.uv.append(tuple(uv))
        if nh is not None: self.nh[len(self.v) - 1] = V(nh).normalized()
        return len(self.v) - 1

    def face(self, idx, ref=None, smooth=True, hint=False):
        if ref is not None:
            P = [V(self.v[i]) for i in idx]
            n = (P[1] - P[0]).cross(P[2] - P[0])
            if len(P) > 3: n += (P[2] - P[0]).cross(P[3] - P[0])
            cen = sum(P, V()) / len(P)
            if n.dot(cen - V(ref)) < 0: idx = list(reversed(idx))
        self.f.append(tuple(idx)); self.fc.append(smooth); self.fh.append(hint); self.fg.append(self.cur)

    def tri(self, a, b, c, ref=None, smooth=True, hint=False): self.face([a, b, c], ref, smooth, hint)
    def quad(self, a, b, c, d, ref=None, smooth=True, hint=False): self.face([a, b, c, d], ref, smooth, hint)

    def merge(self, o, grp=None):
        n = len(self.v); self.v += o.v; self.c += o.c; self.uv += o.uv
        self.f += [tuple(i + n for i in f) for f in o.f]; self.fc += o.fc; self.fh += o.fh; self.fg += (o.fg if grp is None else [grp] * len(o.fg))
        for k, w in o.nh.items(): self.nh[k + n] = w

    def transform(self, fn):
        self.v = [tuple(fn(V(p))) for p in self.v]

    def to_object(self, name, sharp=None, col_name='color', parent=None):
        me = bpy.data.meshes.new(name)
        vb = [(x, -z, y) for (x, y, z) in self.v]
        me.from_pydata(vb, [], self.f); me.update()
        for p, s in zip(me.polygons, self.fc): p.use_smooth = s
        uvl = me.uv_layers.new(name='UVMap')
        for li, lp in enumerate(me.loops): uvl.data[li].uv = self.uv[lp.vertex_index]
        ca = me.color_attributes.new(col_name, 'FLOAT_COLOR', 'POINT')
        arr = np.array([(r, g, b, 1.0) for (r, g, b) in self.c], dtype=np.float32).ravel()
        ca.data.foreach_set('color', arr)
        if sharp is not None: me.set_sharp_from_angle(angle=math.radians(sharp))
        if self.nh:
            cn = [Vector(n) for n in me.corner_normals_array] if False else [Vector(c.vector) for c in me.corner_normals]
            for pi, p in enumerate(me.polygons):
                if not self.fh[pi]: continue
                for li in p.loop_indices:
                    vi = me.loops[li].vertex_index
                    if vi in self.nh:
                        w = self.nh[vi]; cn[li] = Vector((w.x, -w.z, w.y))
            me.normals_split_custom_set([tuple(c) for c in cn])
        ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        return ob

    def tris(self):
        return sum(len(f) - 2 for f in self.f)


def mat_unit_vec(a): return V(a).normalized()


# ---------------------------------------------------------------- formas reutilizables
def frames_along(pts, up=(0, 1, 0)):
    """Marcos (tangente, normal, binormal) por transporte paralelo a lo largo de una polilínea."""
    P = [V(p) for p in pts]; N = len(P); tg = []
    for i in range(N):
        a = P[max(i - 1, 0)]; b = P[min(i + 1, N - 1)]; t = b - a; tg.append(t.normalized())
    up = V(up)
    nr = (up - tg[0] * up.dot(tg[0]))
    if nr.length < 1e-4: nr = V((1, 0, 0)) - tg[0] * tg[0].x
    nr.normalize(); out = []
    for i in range(N):
        if i > 0:
            ax = tg[i - 1].cross(tg[i])
            if ax.length > 1e-7: nr = Quaternion(ax.normalized(), tg[i - 1].angle(tg[i])) @ nr
            nr = (nr - tg[i] * nr.dot(tg[i])).normalized()
        out.append((tg[i], nr, tg[i].cross(nr)))
    return out


def catmull(pts, n=8):
    P = [V(p) for p in pts]; out = []; N = len(P)
    for i in range(N - 1):
        p0 = P[max(i - 1, 0)]; p1 = P[i]; p2 = P[i + 1]; p3 = P[min(i + 2, N - 1)]
        for k in range(n):
            t = k / n; t2 = t * t; t3 = t2 * t
            out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-1]); return out


def bez(p0, p1, p2, p3, n=10):
    p0, p1, p2, p3 = V(p0), V(p1), V(p2), V(p3); o = []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        o.append(u ** 3 * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t ** 3 * p3)
    return o


def tube(pts, ra, rb=None, ns=8, col=(1, 1, 1), up=(0, 1, 0), cap0=True, cap1=True, colf=None, ex=None, ring_fn=None, roll=0.0, sup=2.0):
    """Tubo elíptico a lo largo de pts. ra, rb: funciones o listas (por punto) -> semieje a (normal) y b (binormal).
    ring_fn(i,j,pos,n,b)->pos permite deformar. sup = exponente de la superelipse (2 = elipse)."""
    P = [V(p) for p in pts]; N = len(P); fr = frames_along(P, up); m = MB()
    ra_ = ra if callable(ra) else (lambda t, L=ra: L[min(int(t * (len(L) - 1) + .5), len(L) - 1)] if isinstance(L, list) else L)
    rb_ = (rb if callable(rb) else (lambda t, L=rb: L[min(int(t * (len(L) - 1) + .5), len(L) - 1)] if isinstance(L, list) else L)) if rb is not None else ra_
    rows = []
    for i in range(N):
        t = i / max(N - 1, 1); tg, nr, bn = fr[i]
        if roll:
            q = Quaternion(tg, roll * (1 if not callable(roll) else 1)); nr = q @ nr; bn = q @ bn
        a = ra_(t); b = rb_(t); r = []
        for j in range(ns):
            ang = 2 * PI * j / ns; c = math.cos(ang); s = math.sin(ang)
            e = 2.0 / sup
            cx = math.copysign(abs(c) ** e, c); sy = math.copysign(abs(s) ** e, s)
            p = P[i] + nr * (a * cx) + bn * (b * sy)
            if ring_fn: p = ring_fn(i, j, p, ns, t)
            cc = colf(t, j / ns, p) if colf else col
            r.append(m.vert(p, cc))
        rows.append(r)
    for i in range(N - 1):
        for j in range(ns):
            j2 = (j + 1) % ns
            a, b, c, d = rows[i][j], rows[i][j2], rows[i + 1][j2], rows[i + 1][j]
            m.quad(a, d, c, b, ref=P[i].lerp(P[i + 1], .5))
    for cap, idx, ok in ((rows[0], 0, cap0), (rows[-1], N - 1, cap1)):
        if not ok: continue
        cen = m.vert(P[idx], colf(idx / max(N - 1, 1), 0, P[idx]) if colf else col)
        for j in range(ns):
            m.tri(cap[j], cap[(j + 1) % ns], cen, ref=P[idx].lerp(P[N // 2], .5))
    return m


def ellipsoid(c, r, seg=12, rings=8, col=(1, 1, 1), rot=None, colf=None, bulge=None):
    """Elipsoide (r = semiejes x,y,z) con rotación opcional (Quaternion)."""
    m = MB(); c = V(c); rows = []
    top = None
    def pos(u, v):
        x = math.cos(v) * math.cos(u); z = math.cos(v) * math.sin(u); y = math.sin(v)
        p = V((x * r[0], y * r[1], z * r[2]))
        if rot is not None: p = rot @ p
        return c + p
    for i in range(1, rings):
        v = -PI / 2 + PI * i / rings; row = []
        for j in range(seg):
            u = 2 * PI * j / seg; p = pos(u, v); row.append(m.vert(p, colf(p) if colf else col))
        rows.append(row)
    b = m.vert(pos(0, -PI / 2), colf(pos(0, -PI / 2)) if colf else col); t = m.vert(pos(0, PI / 2), colf(pos(0, PI / 2)) if colf else col)
    for i in range(len(rows) - 1):
        for j in range(seg):
            j2 = (j + 1) % seg
            m.quad(rows[i][j], rows[i][j2], rows[i + 1][j2], rows[i + 1][j], ref=c)
    for j in range(seg):
        j2 = (j + 1) % seg
        m.tri(rows[0][j2], rows[0][j], b, ref=c); m.tri(rows[-1][j], rows[-1][j2], t, ref=c)
    return m


def loft(secs, n=24, col=(1, 1, 1), colf=None, cap0=True, cap1=True, smooth=True):
    """Loft a lo largo de z. secs: lista de dict(z, x, y, w, h, p, cy, ...) -> sección superelíptica (semiancho w, semialto h, exponente p)
    centrada en (x, y); 'top' y 'bot' permiten forma de huevo (h arriba y h abajo distintos)."""
    m = MB(); rows = []
    for si, s in enumerate(secs):
        r = []
        p = s.get('p', 2.0); e = 2.0 / p
        for j in range(n):
            ang = 2 * PI * j / n; c = math.cos(ang); sn = math.sin(ang)
            cx = math.copysign(abs(c) ** e, c); sy = math.copysign(abs(sn) ** e, sn)
            hh = s.get('top', s['h']) if sy > 0 else s.get('bot', s['h'])
            ww = s['w'] * (1 + s.get('tw', 0) * sy)
            x = s.get('x', 0) + ww * cx; y = s.get('y', 0) + hh * sy
            pos = V((x, y, s['z']))
            if 'fn' in s: pos = s['fn'](pos, j / n, sy)
            r.append(m.vert(pos, colf(pos, j / n, si / (len(secs) - 1)) if colf else col))
        rows.append(r)
    for i in range(len(secs) - 1):
        cen = V((secs[i].get('x', 0), secs[i].get('y', 0), (secs[i]['z'] + secs[i + 1]['z']) / 2))
        for j in range(n):
            j2 = (j + 1) % n
            m.quad(rows[i][j], rows[i][j2], rows[i + 1][j2], rows[i + 1][j], ref=cen, smooth=smooth)
    for rw, s, ok in ((rows[0], secs[0], cap0), (rows[-1], secs[-1], cap1)):
        if not ok: continue
        cp = V((s.get('x', 0), s.get('y', 0), s['z'])); cc = m.vert(cp, colf(cp, 0, 0 if rw is rows[0] else 1) if colf else col)
        inner = V((s.get('x', 0), s.get('y', 0), (secs[0]['z'] + secs[-1]['z']) / 2))
        for j in range(n):
            m.tri(rw[j], rw[(j + 1) % n], cc, ref=inner)
    return m


# ---------------------------------------------------------------- material, AO, exportación
def make_material(name, normal_img=None, nstrength=1.0, rough=0.5, metal=0.0, emis=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; m.use_backface_culling = True
    N = m.node_tree.nodes; L = m.node_tree.links
    for n in list(N): N.remove(n)
    out = N.new('ShaderNodeOutputMaterial'); bs = N.new('ShaderNodeBsdfPrincipled'); L.new(bs.outputs[0], out.inputs[0])
    at = N.new('ShaderNodeVertexColor'); at.layer_name = 'color'; L.new(at.outputs['Color'], bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value = rough; bs.inputs['Metallic'].default_value = metal
    if normal_img is not None:
        ti = N.new('ShaderNodeTexImage'); ti.image = normal_img; ti.interpolation = 'Linear'
        nm = N.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = nstrength
        L.new(ti.outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], bs.inputs['Normal'])
    if emis:
        bs.inputs['Emission Color'].default_value = (*emis, 1); bs.inputs['Emission Strength'].default_value = 1.0
    return m


def bake_ao(ob, dist=0.15, samples=96, name='color', strength=1.0, floor=0.0):
    """Hornea oclusión ambiental en los vértices y la multiplica en el atributo de color 'color'."""
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples
    me = ob.data
    if 'ao' in me.color_attributes: me.color_attributes.remove(me.color_attributes['ao'])
    ca = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT')
    me.color_attributes.active_color = ca
    if not me.materials: me.materials.append(bpy.data.materials.new('tmp_ao'))
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    sc.cycles.bake_type = 'AO'
    sc.render.bake.target = 'VERTEX_COLORS'
    # distancia del AO: en el mundo
    sc.world = sc.world or bpy.data.worlds.new('w'); sc.world.use_nodes = True
    bpy.context.scene.world.node_tree.nodes['Background'].inputs[1].default_value = 1.0
    sc.world.light_settings.distance = dist
    bpy.ops.object.bake(type='AO')
    n = len(me.vertices)
    a = np.zeros(n * 4, dtype=np.float32); ca.data.foreach_get('color', a); a = a.reshape(n, 4)
    c = me.color_attributes[name]; b = np.zeros(n * 4, dtype=np.float32); c.data.foreach_get('color', b); b = b.reshape(n, 4)
    ao = np.clip(a[:, 0], 0, 1) ** strength * (1 - floor) + floor
    b[:, :3] *= ao[:, None]
    c.data.foreach_set('color', b.ravel())
    me.color_attributes.active_color = c
    me.color_attributes.remove(ca)
    return ao


def export(objs, path, empties=()):
    bpy.ops.object.select_all(action='DESELECT')
    for o in list(objs) + list(empties): o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True,
                              export_cameras=False, export_lights=False, export_materials='EXPORT', export_vertex_color='ACTIVE',
                              export_normals=True, export_texcoords=True, export_image_format='JPEG' if False else 'AUTO',
                              export_extras=False)
    return os.path.getsize(path) / 1024.0


def tri_count(ob):
    me = ob.data; return sum(len(p.vertices) - 2 for p in me.polygons)


def shingle(S, nx, ny, wrap=True, umax=1.0, seed=5):
    """Campo de altura de escamas imbricadas (la punta apunta hacia abajo en la imagen). Devuelve H, T (0 arriba de la escama, 1 en la punta), ID."""
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32); U = xx / S; Vv = yy / S
    rng = np.random.default_rng(seed)
    cw = umax / nx; ch = 1.0 / ny
    H = np.zeros((S, S), np.float32); T = np.zeros((S, S), np.float32); ID = np.zeros((S, S), np.float32)
    rng_rows = range(ny + 1, -2, -1)       # de abajo a arriba: la fila de arriba cubre la de abajo con su punta
    for r in rng_rows:
        off = (r % 2) * .5 * cw
        for c in range(-1, nx + 2):
            cx = (c + .5) * cw + off; cy = (r + .5) * ch
            val = rng.random()
            for ox in ((-umax, 0, umax) if wrap else (0,)):
                for oy in ((-1, 0, 1) if wrap else (0,)):
                    dx = (U - (cx + ox)) / (cw * .62); dy = (Vv - (cy + oy)) / (ch * 1.02)
                    d2 = dx * dx + (np.maximum(dy, 0) * 1.0) ** 2 + (np.minimum(dy, 0) * .9) ** 2
                    inside = d2 < 1.0
                    if not inside.any(): continue
                    t = np.clip((dy + 1) / 2, 0, 1)                      # 0 arriba -> 1 punta
                    h = .25 + .75 * t ** 1.3 - .25 * d2
                    H = np.where(inside, h, H); T = np.where(inside, t, T); ID = np.where(inside, val, ID)
    return H, T, ID


def normal_from_height(H, strength):
    gy, gx = np.gradient(H)
    nx = -gx * strength; ny = gy * strength; nz = np.ones_like(H)
    ln = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2)
    return np.stack([nx / ln * .5 + .5, ny / ln * .5 + .5, nz / ln * .5 + .5, np.ones_like(H)], -1)


def scale_normal_map(size=256, nx=2, ny=2, strength=3.0):
    """Normal map teselable de escamas imbricadas finas para el cuerpo."""
    H, T, ID = shingle(size, nx, ny, wrap=True)
    nm = normal_from_height(H, strength * size / 128 * .9)
    im = bpy.data.images.new('escamas_n', size, size, alpha=False); im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(np.flipud(nm).astype(np.float32).ravel()); im.pack()
    return im


# ====================================================================== SEGMENTO DEL CUERPO
CREMA = (0.95, 0.82, 0.50)
def core_r(z): return 0.88 - 0.075 * (2 * z) ** 2


def build_segmento():
    NC = 16; P = 2 * PI / NC; NU = 52; NV = 7
    m = MB()
    def pt(th, z, h): r = core_r(z) + h; return (r * math.sin(th), r * math.cos(th), z)
    def uvf(th, z): return (th / (2 * PI) * NU, z * NV)
    belly_half = 1.5 * P
    def beljoin(th):  # factor 0 = blanco, 1 = crema (transición dura en el borde de las placas)
        d = abs(((th + PI) % (2 * PI)) - PI)    # ángulo hasta el vientre (θ=π)
        d = abs(PI - (th % (2 * PI)))
        return 1.0 if d < belly_half + .02 else 0.0
    # --- núcleo (tubo), 6 anillos, costura duplicada para el UV
    zs = [-.5 + i / 6 for i in range(7)]
    rows = []
    for z in zs:
        r = []
        for j in range(NC + 1):
            th = P * j
            c = CREMA if beljoin(th) > .5 else (1, 1, 1)
            col = tuple(.42 * x for x in c)
            r.append(m.vert(pt(th, z, -.004), col, uvf(th, z)))
        rows.append(r)
    for i in range(6):
        for j in range(NC):
            m.quad(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j], ref=(0, 0, zs[i] * .5 + zs[i + 1] * .5))
    # tapas internas (cierran el hueco para que no se vea a través entre segmentos)
    for ri_, zc_, sg in ((0, -.5, -1), (6, .5, 1)):
        cc = m.vert((0, 0, zc_ + sg * .02), (.1, .1, .1), uvf(0, zc_))
        for j in range(NC):
            m.tri(rows[ri_][j], rows[ri_][j + 1], cc, ref=(0, 0, 0))
    # --- escamas
    rimdef = [(-.80, .17, -.012), (-1.0, .02, .03), (-.62, -.13, .062), (0, -.23, .085), (.62, -.13, .062), (1.0, .02, .03), (.8, .17, -.012)]
    rowz = [.33, .11, -.11, -.33]
    scales = 0
    for ri, z0 in enumerate(rowz):
        for c in range(NC):
            th0 = P * (c + .5 * (ri % 2))
            if abs(PI - (th0 % (2 * PI))) < belly_half * .98: continue
            hw = .58 * P
            tl = .78 if ri == 3 else 1.0
            def sv(fu, fv, h, shade=1.0):
                th = th0 + fu * hw; fv = fv * tl if fv < 0 else fv; z = z0 + fv
                nr = V((math.sin(th), math.cos(th), 0)); et = V((math.cos(th), -math.sin(th), 0))
                nh = nr + et * (.38 * fu) + V((0, 0, 1)) * (.22 + .45 * (fv + .03) / (.2 * tl))
                return m.vert(pt(th, z, h), (shade,) * 3, uvf(th, z), nh)
            ref = pt(th0, z0, -.08)
            rim = [sv(fu, fv, h, .9 if fv > .1 else 1.0) for fu, fv, h in rimdef]
            c0 = sv(0, .10, .062, .95); c1 = sv(0, -.06, .105, 1.0)
            T = lambda a, b, c: m.tri(a, b, c, ref, hint=True)
            T(c0, rim[0], rim[1]); T(c0, rim[1], c1); T(c1, rim[1], rim[2]); T(c1, rim[2], rim[3])
            T(c0, c1, rim[5]); T(c1, rim[4], rim[5]); T(c1, rim[3], rim[4])
            T(c0, rim[5], rim[6]); T(c0, rim[6], rim[0])
            # falda (borde con grosor) hasta la superficie del núcleo
            low = []
            for k in (1, 2, 3, 4, 5):
                fu, fv, h = rimdef[k]
                th = th0 + fu * hw; z = z0 + (fv * tl if fv < 0 else fv) - (.02 if k in (2, 3, 4) else 0)
                low.append(m.vert(pt(th, z, -.02), (.55,) * 3, uvf(th, z)))
            for k in range(4):
                m.quad(rim[1 + k], rim[2 + k], low[k + 1], low[k], ref, smooth=False)
            scales += 1
    # --- placas ventrales (crema)
    for ri, z0 in enumerate(rowz):
        ths = [PI - belly_half + belly_half * 2 * k / 4 for k in range(5)]
        zl = [(z0 + .15, .012), (z0 + .04, .05), (z0 - .10, .04), (z0 - .15, -.005)]
        g = []
        for k, th in enumerate(ths):
            edge = 1 - abs(k - 2) / 2.0   # 1 centro, 0 bordes
            row = []
            for zz, h in zl:
                hh = h - .012 * (1 - edge) if zz != zl[0][0] else h - .02
                col = tuple(.8 * x if zz == zl[0][0] else x for x in CREMA)
                if zz == zl[-1][0]: col = tuple(.6 * x for x in CREMA)
                row.append(m.vert(pt(th, zz, hh), col, uvf(th, zz)))
            g.append(row)
        ref = pt(PI, z0, -.1)
        for k in range(4):
            for q in range(3):
                m.quad(g[k][q], g[k + 1][q], g[k + 1][q + 1], g[k][q + 1], ref, smooth=(q < 2))
    # --- aletas dorsales bajas
    for ri, z0 in enumerate(rowz):
        zb = z0 - .02
        bf_l = pt(0, zb + .07, .08); bb = pt(0, zb - .06, .1)
        a = (bf_l[0] - .02, bf_l[1], bf_l[2]); b = (bf_l[0] + .02, bf_l[1], bf_l[2])
        c = (bb[0] - .02, bb[1], bb[2]); d = (bb[0] + .02, bb[1], bb[2])
        ap = (0, core_r(zb - .1) + .19, zb - .11)
        va = [m.vert(q, (1, 1, 1), uvf(0, q[2])) for q in (a, b, c, d)]; vp = m.vert(ap, (1, 1, 1), uvf(0, zb))
        ref = (0, core_r(zb) - .05, zb)
        m.tri(va[0], vp, va[1], ref, smooth=False); m.tri(va[1], vp, va[3], ref, smooth=False)
        m.tri(va[3], vp, va[2], ref, smooth=False); m.tri(va[2], vp, va[0], ref, smooth=False)
    print('segmento: escamas', scales, 'tris', m.tris())
    return m


def make_segmento():
    reset(); sc = bpy.context.scene
    m = build_segmento()
    ob = m.to_object('segmento', sharp=48)
    nimg = scale_normal_map(256, 2, 2, 3.0)
    ob.data.materials.append(make_material('dragon_cuerpo', nimg, 0.3, rough=0.42, metal=0.12))
    ao = bake_ao(ob, dist=.16, samples=64, strength=1.1, floor=.12)
    print('AO min/mean', ao.min(), ao.mean())
    kb = export([ob], OUT + 'dragon-segmento.glb')
    print('segmento KB %.0f tris %d' % (kb, tri_count(ob)))
    bpy.ops.wm.save_as_mainfile(filepath=TMP + 'segmento.blend')


# ====================================================================== CABEZA
RED = (0.70, 0.055, 0.05); DRED = (0.40, 0.03, 0.04); GOLD = (0.97, 0.70, 0.17); CREAM = (0.95, 0.84, 0.56)
IVORY = (0.97, 0.94, 0.82); MOUTH = (0.50, 0.08, 0.10); DARKC = (0.04, 0.015, 0.015); TONGUE = (0.85, 0.22, 0.26)


def cr(keys, z):
    """Interpolación Catmull-Rom de claves [(z, v...)] -> tupla de valores."""
    keys = sorted(keys)
    if z <= keys[0][0]: return keys[0][1:]
    if z >= keys[-1][0]: return keys[-1][1:]
    for i in range(len(keys) - 1):
        if keys[i][0] <= z <= keys[i + 1][0]: break
    k0 = keys[max(i - 1, 0)]; k1 = keys[i]; k2 = keys[i + 1]; k3 = keys[min(i + 2, len(keys) - 1)]
    t = (z - k1[0]) / (k2[0] - k1[0]); t2 = t * t; t3 = t2 * t
    out = []
    for a, b, c, d in zip(k0[1:], k1[1:], k2[1:], k3[1:]):
        out.append(.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3))
    return tuple(out)


# cráneo + hocico superior:  z -> (ancho, y_arriba, y_abajo, exponente)
UP = [(-.3, .98, .98, -.98, 2.2), (.3, 1.10, 1.12, -.95, 2.3), (1.0, 1.28, 1.42, -.72, 2.5), (1.8, 1.27, 1.36, -.58, 2.6),
      (2.5, 1.12, 1.05, -.52, 2.8), (3.0, 1.00, .86, -.50, 3.0), (3.8, .93, .74, -.47, 3.1), (4.6, .96, .78, -.45, 3.1),
      (5.3, 1.05, .94, -.42, 3.0), (5.9, 1.02, .92, -.36, 3.0), (6.35, .84, .68, -.26, 2.7), (6.55, .40, .30, -.16, 2.2)]
# mandíbula: z -> (ancho, y_arriba, y_abajo, exponente)
LO = [(.9, .94, -.52, -1.22, 2.3), (1.8, .98, -.55, -1.18, 2.4), (3.0, .86, -.56, -1.02, 2.6), (4.2, .78, -.56, -.90, 2.8),
      (5.3, .76, -.54, -.82, 2.9), (5.95, .58, -.52, -.76, 2.6), (6.2, .30, -.50, -.66, 2.2)]
HINGE = V((0, -.48, 1.0))


def zsamples(a, b, n): return [a + (b - a) * i / n for i in range(n + 1)]


def sec_from(keys, z, hinge=None):
    w, top, bot, p = cr(keys, z)
    return dict(z=z, x=0, y=(top + bot) / 2, w=w, h=(top - bot) / 2, p=p)


def blade(pts, wmax, thick, c0, c1, up=(1, 0, 0), ns=4, wf=None, n=None):
    n_ = n
    """Hoja plana tipo llama a lo largo de pts; ancho wf(t)*wmax; color de c0 (base) a c1 (punta)."""
    wf = wf or (lambda t: (1 - t) ** .85 * (.55 + .45 * math.sin(PI * min(1, t * 1.6))) + .06 * (1 - t))
    P = catmull(pts, 4) if n is None else pts
    cf = lambda t, j, p: tuple(lerp(a, b, min(1, t * 1.15)) for a, b in zip(c0, c1))
    return tube(P, lambda t: wmax * wf(t), lambda t: thick * (1 - .6 * t), ns=ns, up=up, colf=cf)


def horn(path, r0, r1, ridges=10, col0=(.55, .30, .12), col1=IVORY, ns=8, amp=.10):
    P = catmull(path, 5); N = len(P)
    cf = lambda t, j, p: tuple(lerp(a, b, sstep(0, .7, t)) for a, b in zip(col0, col1))
    rr = lambda t: (r0 + (r1 - r0) * t ** .8) * (1 + amp * math.cos(t * ridges * 2 * PI) * (1 - t * .6))
    return tube(P, rr, rr, ns=ns, colf=cf, up=(0, 1, 0))


def tooth(base, tip, r, curve, col=IVORY, ns=5, nseg=4):
    base = V(base); tip = V(tip); mid = (base + tip) / 2
    ax = (tip - base).normalized(); side = ax.cross(V((1, 0, 0)))
    if side.length < .1: side = ax.cross(V((0, 1, 0)))
    side = side.cross(ax).normalized()
    P = []
    for i in range(nseg + 1):
        t = i / nseg; P.append(base + (tip - base) * t + curve * math.sin(PI * t * .5) * t)
    return tube(P, lambda t: r * (1 - t) ** .75 + .004, lambda t: r * (1 - t) ** .75 + .004, ns=ns, col=col, cap0=True, cap1=True,
                colf=lambda t, j, p: tuple(lerp(a, b, t) for a, b in zip((.78, .70, .50), col)))


EYE_C = lambda s: V((s * 1.00, .56, 2.15))
EYE_R = .53


def eye_frame(s):
    g = V((s * .88, .10, .45)).normalized(); up = V((-s * .15, 1, 0))
    ey = (up - g * up.dot(g)).normalized(); ex = ey.cross(g).normalized()
    return ex, ey, g


def eye_part(s):
    """Ojo: esfera con iris dorado y pupila vertical."""
    c = EYE_C(s); r = EYE_R; ex, ey, g = eye_frame(s)
    m = MB(); seg = 24; rings = 14; rows = []
    pos = lambda u, v: c + V((math.cos(v) * math.cos(u) * r, math.sin(v) * r, math.cos(v) * math.sin(u) * r))
    def colf(p):
        d = (p - c).normalized(); a = d.dot(g)
        if a < 0: return (.9, .55, .08)
        px = d.dot(ex); py = d.dot(ey)
        if a > .80 and abs(px) < .17 * (1 - (a - .80) * 2.2) and abs(py) < .62: return (.02, .008, .004)
        t = clamp((a - .2) / .8)
        return (lerp(.9, 1.0, t), lerp(.5, .86, t), lerp(.05, .20, t))
    for i in range(1, rings):
        v = -PI / 2 + PI * i / rings; row = []
        for j in range(seg):
            u = 2 * PI * j / seg; p = pos(u, v); row.append(m.vert(p, colf(p)))
        rows.append(row)
    b = m.vert(pos(0, -PI / 2), colf(pos(0, -PI / 2))); t_ = m.vert(pos(0, PI / 2), colf(pos(0, PI / 2)))
    for i in range(len(rows) - 1):
        for j in range(seg):
            j2 = (j + 1) % seg; m.quad(rows[i][j], rows[i][j2], rows[i + 1][j2], rows[i + 1][j], ref=c)
    for j in range(seg):
        j2 = (j + 1) % seg; m.tri(rows[0][j2], rows[0][j], b, ref=c); m.tri(rows[-1][j], rows[-1][j2], t_, ref=c)
    return m, c


def lid(s, upper=True):
    """Párpado: parche de elipsoide algo mayor que el globo, cortado por una latitud (borde del ojo abierto)."""
    c = EYE_C(s); ex, ey, g = eye_frame(s); R = EYE_R * 1.13
    m = MB(); m.cur = 'S'
    lat = (.82, 1.45) if upper else (-1.25, -.85)
    lon = (-1.45, 1.45); nl = 6; nm_ = 12; rows = []
    for i in range(nl + 1):
        la = lat[0] + (lat[1] - lat[0]) * i / nl
        if upper: la = lat[0] + (lat[1] - lat[0]) * i / nl
        row = []
        for j in range(nm_ + 1):
            lo = lon[0] + (lon[1] - lon[0]) * j / nm_
            # el borde libre se arquea un poco para parecer un ojo almendrado
            la2 = la - (.16 * (1 - (lo / 1.45) ** 2) * (1 if upper else -1) if i == 0 else 0) * 0 + (0.0)
            p = c + (ex * (math.cos(la2) * math.sin(lo)) + ey * math.sin(la2) + g * (math.cos(la2) * math.cos(lo))) * R
            edge = (i == 0)
            col = (.20, .015, .025) if edge else tuple(RED[k] * (.9 if upper else .8) for k in range(3))
            row.append(m.vert(p, col))
        rows.append(row)
    for i in range(nl):
        for j in range(nm_):
            m.quad(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j], ref=c)
    return m


def build_cabeza():
    P_ = {}                      # partes
    U = MB(); U.cur = 'S'
    # ---------- cráneo y hocico superior
    zs = sorted(set(zsamples(-.3, 1.0, 7) + zsamples(1.0, 3.0, 12) + zsamples(3.0, 6.0, 12) + zsamples(6.0, 6.55, 5)))
    secs = [sec_from(UP, z) for z in zs]
    def ucol(pos, jf, tf):
        ang = jf * 2 * PI; sy = math.sin(ang)
        if sy < -.55: return MOUTH if pos.z > .9 else DRED
        base = RED
        # lomo del hocico y frente más oscuros, flancos y labio algo más vivos, nuca más oscura
        k = .86 + .16 * clamp(-sy * .8 + .4)
        if pos.z < .6: k *= .85
        return tuple(c * k for c in base)
    U.merge(loft(secs, n=32, colf=ucol, cap0=True, cap1=True), 'S')
    # ---------- labio superior dorado (tubo siguiendo el borde de la boca)
    lip = []
    for side in (-1, 1):
        pts = []
        for z in zsamples(.9, 6.3, 22):
            w, top, bot, p = cr(UP, z); pts.append((side * (w * .96 - .02), bot + .06 + (.0 if z < 5.8 else (z - 5.8) * .45), z))
        L = tube(pts, lambda t: .095 + .05 * math.sin(PI * t), lambda t: .08, ns=6, col=GOLD, up=(0, 1, 0))
        L.cur = 'P'; U.merge(L)
    # ---------- cresta central del hocico y la frente
    ridge = []
    for z in zsamples(.7, 5.9, 20):
        w, top, bot, p = cr(UP, z); ridge.append((0, top - .02, z))
    rg = tube(ridge, lambda t: .07 + .03 * math.sin(PI * min(1, t * 1.3)), lambda t: .08 * (1 - .3 * t), ns=6, up=(1, 0, 0),
              colf=lambda t, j, p: tuple(lerp(a, b, t) for a, b in zip(DRED, GOLD)))
    U.merge(rg)
    # ---------- nariz: dos lóbulos nasales, fosas y arrugas
    for s in (-1, 1):
        c = V((s * .48, .74, 5.78))
        U.merge(ellipsoid(c, (.38, .30, .46), seg=14, rings=8, col=(.78, .08, .06), rot=Quaternion((1, 0, 0), -.25)))
        # fosa: elipsoide oscuro hundido en la cara frontal del lóbulo
        U.merge(ellipsoid(c + V((s * .02, -.02, .34)), (.17, .10, .12), seg=12, rings=6, col=DARKC, rot=Quaternion((1, 0, 0), -.25)))
        # aro de la fosa dorado
        U.merge(tube([c + V((s * .02 + .20 * math.cos(a) * 1, -.02 + .14 * math.sin(a), .32 + .02)) for a in [i * 2 * PI / 12 for i in range(13)]],
                     .045, .045, ns=4, col=GOLD, up=(0, 0, 1), cap0=False, cap1=False))
    # almohadillas de la nariz y arrugas del hocico
    for s in (-1, 1):
        for k, z in enumerate((4.2, 4.8, 5.3)):
            w, top, bot, p = cr(UP, z)
            pts = [(s * .16, top + .02 - k * .0, z), (s * (w * .55), top - .10, z - .12), (s * (w * .92), top - .42, z - .22)]
            U.merge(tube(catmull(pts, 5), lambda t: .075 * (1 - .4 * t), lambda t: .06, ns=5, col=DRED, up=(0, 1, 0)))
    # ---------- cejas / arcos superciliares
    for s in (-1, 1):
        pts = [(s * .55, 1.26, 1.0), (s * .98, 1.31, 1.7), (s * 1.20, 1.12, 2.35), (s * 1.12, .94, 2.95)]
        U.merge(tube(catmull(pts, 6), lambda t: .30 * (1 - .75 * t ** 1.4) + .03, lambda t: .22 * (1 - .6 * t) + .03, ns=8, up=(0, 1, 0),
                     colf=lambda t, j, p: tuple(lerp(a, b, sstep(.4, 1, t)) for a, b in zip(RED, GOLD))))
        # espinas de la ceja
        for k, t in enumerate((.20, .45, .70)):
            q = catmull(pts, 6); b0 = q[int(t * (len(q) - 1))]
            U.merge(tooth(b0 + V((0, .05, 0)), b0 + V((s * .10, .55 - k * .08, -.30 - k * .05)), .10, V((0, 0, -.1)), col=GOLD, ns=5))
    # ---------- pómulos y espinas de la mejilla
    for s in (-1, 1):
        for k, z in enumerate((1.3, 1.85, 2.4, 2.95)):
            w, top, bot, p = cr(UP, z)
            b0 = V((s * w * .93, bot + .30, z)); tp = b0 + V((s * (.40 + .06 * (3 - k)), -.30, -.62 - .05 * k))
            U.merge(tooth(b0, tp, .15 - k * .012, V((s * .05, -.1, -.2)), col=GOLD, ns=5))
    # ---------- hoyos de los ojos (cuencas) para alojar los ojos
    # ---------- orejas / aletas
    for s in (-1, 1):
        for k, (pa, pb, pc, wd) in enumerate(((V((s * 1.12, .40, .75)), V((s * 1.9, .55, .0)), V((s * 2.7, .35, -.95)), .42),
                                              (V((s * 1.12, .10, .8)), V((s * 1.9, -.10, .2)), V((s * 2.65, -.55, -.55)), .34),
                                              (V((s * 1.10, .72, .75)), V((s * 1.75, 1.15, .05)), V((s * 2.4, 1.55, -.8)), .30))):
            pts = [pa, pb, pc, pc + (pc - pb).normalized() * .7 + V((0, -.2, -.35))]
            fl = blade(pts, wd, .06, DRED, GOLD, up=(0, 1, 0), ns=4)
            U.merge(fl)
    # ---------- cuernos ramificados
    for s in (-1, 1):
        base = V((s * .52, 1.15, .55))
        path = [base, V((s * .78, 1.85, .0)), V((s * 1.25, 2.75, -.95)), V((s * 1.8, 3.35, -2.2)), V((s * 2.35, 3.55, -3.5))]
        U.merge(horn(path, .27, .03, ridges=8))
        # ramas: una hacia arriba y otra hacia delante-arriba
        P0 = catmull(path, 5)
        b1 = P0[int(len(P0) * .38)]; b2 = P0[int(len(P0) * .60)]
        U.merge(horn([b1, b1 + V((s * .45, .85, .15)), b1 + V((s * .75, 1.75, .0)), b1 + V((s * .95, 2.45, -.55))], .15, .02, ridges=5, amp=.08))
        U.merge(horn([b2, b2 + V((s * .50, .30, .55)), b2 + V((s * .85, .65, 1.05)), b2 + V((s * 1.15, 1.15, 1.35))], .12, .02, ridges=4, amp=.08))
        # cuerno frontal corto sobre la ceja
        fb = V((s * .78, 1.22, 1.45))
        U.merge(horn([fb, fb + V((s * .15, .55, .2)), fb + V((s * .30, 1.05, -.1))], .13, .02, ridges=3, amp=.06))
    # ---------- melena: llamas a lo largo de la nuca (dos filas alternas) y abanicos a los lados
    for i in range(8):
        t = i / 7.0
        xo = (-1 if i % 2 else 1) * .18
        z0 = 1.0 - 1.55 * t; y0 = 1.34 - .30 * t; ln = 2.2 - .8 * t + (.25 if i % 2 else 0)
        pts = [V((xo, y0, z0)), V((xo * 1.5, y0 + ln * .45, z0 - ln * .05)), V((xo * 2.2, y0 + ln * .85, z0 - ln * .35)), V((xo * 2.8, y0 + ln * .98, z0 - ln * .85)),
               V((xo * 3.2, y0 + ln * .80, z0 - ln * 1.35)), V((xo * 3.4, y0 + ln * .50, z0 - ln * 1.55))]
        U.merge(blade(pts, .26 - .05 * t, .07, RED, GOLD, up=(0, 0, 1), ns=4))
    for s in (-1, 1):
        for i, (dy, dx, ln) in enumerate(((.9, .5, 1.9), (.45, .75, 2.0), (.0, .95, 1.9), (-.45, 1.0, 1.6), (-.85, .9, 1.3))):
            o = V((s * 1.14, .55 + dy * .5, 1.0 - i * .12))
            d = V((s * dx, dy * .7, -.9)).normalized()
            pts = [o, o + d * ln * .4 + V((0, .25, 0)), o + d * ln * .75 + V((0, .35 + dy * .1, 0)), o + d * ln + V((0, .12, -.15))]
            U.merge(blade(pts, .22, .06, RED, GOLD, up=(0, 1, 0), ns=4))
    # ---------- dientes (maxilar superior)
    for s in (-1, 1):
        # colmillo grande
        U.merge(tooth(V((s * .62, -.40, 4.55)), V((s * .64, -1.55, 4.35)), .17, V((s * .04, 0, -.35)), ns=6, nseg=6))
        for k in range(7):
            z = 1.9 + k * .45 if k < 5 else 4.9 + (k - 5) * .4
            if k == 3: z = 4.2
            w, top, bot, p = cr(UP, z)
            U.merge(tooth(V((s * (w * .93 - .1), bot + .04, z)), V((s * (w * .93 - .13), bot - .34 - .06 * (k % 2), z - .08)), .075, V((0, 0, -.05)), ns=4, nseg=2))
        # incisivos frontales
    for k in range(-2, 3):
        U.merge(tooth(V((k * .26, -.30, 6.28 - abs(k) * .05)), V((k * .26, -.62, 6.22 - abs(k) * .05)), .07, V((0, 0, -.02)), ns=4, nseg=2))
    P_['craneo'] = U
    # ---------- ojos
    for s in (-1, 1):
        em, c = eye_part(s)
        P_['ojo_i' if s == -1 else 'ojo_d'] = (em, c)
        for upper in (True, False):
            U.merge(lid(s, upper))
    # ---------- mandíbula
    Lw = MB(); Lw.cur = 'S'
    zs2 = sorted(set(zsamples(.9, 3.0, 10) + zsamples(3.0, 6.2, 12)))
    secs2 = [sec_from(LO, z) for z in zs2]
    def lcol(pos, jf, tf):
        sy = math.sin(jf * 2 * PI)
        if sy > .75: return MOUTH
        if sy < -.25: return tuple(lerp(a, b, clamp(-sy)) for a, b in zip(RED, CREAM))
        return RED
    Lw.merge(loft(secs2, n=28, colf=lcol, cap0=True, cap1=True), 'S')
    # lengua
    tg = []
    for z in zsamples(1.8, 5.4, 12):
        tg.append((0, -.52 + .05 * math.sin((z - 1.8) / 3.6 * PI), z))
    Lw.cur = 'P'
    Lw.merge(tube(tg, lambda t: .38 * (1 - .5 * t) + .05, lambda t: .10, ns=8, col=TONGUE, up=(0, 1, 0)))
    # labio inferior dorado
    for s in (-1, 1):
        pts = []
        for z in zsamples(1.0, 5.9, 18):
            w, top, bot, p = cr(LO, z); pts.append((s * (w * .96 - .04), top - .02, z))
        Lw.merge(tube(pts, lambda t: .08, lambda t: .07, ns=6, col=GOLD, up=(0, 1, 0)))
    # colmillos inferiores (hacia arriba, por fuera del labio superior)
    for s in (-1, 1):
        Lw.merge(tooth(V((s * .72, -.50, 4.7)), V((s * .76, .52, 4.62)), .14, V((s * .06, 0, -.30)), ns=6, nseg=6))
        for k in range(5):
            z = 2.3 + k * .55
            w, top, bot, p = cr(LO, z)
            Lw.merge(tooth(V((s * (w * .90 - .1), top - .03, z)), V((s * (w * .90 - .13), top + .30, z - .06)), .07, V((0, 0, -.04)), ns=4, nseg=2))
    # perilla / barba de llamas bajo la barbilla
    for k, (xo, ln, ang) in enumerate(((0, 1.9, 0), (-.28, 1.4, -.4), (.28, 1.4, .4), (-.5, 1.0, -.7), (.5, 1.0, .7))):
        z0 = 5.6 - .15 * abs(k > 0) * k * .2
        b0 = V((xo * .7, -.74, z0 - .1 - .12 * abs(ang)))
        pts = [b0, b0 + V((xo * .4, -.35 * ln, -.15)), b0 + V((xo * .8, -.85 * ln, -.45 * ln)), b0 + V((xo * 1.2, -1.15 * ln, -.9 * ln)), b0 + V((xo * 1.0, -1.1 * ln, -1.45 * ln))]
        Lw.merge(blade(pts, .26, .06, CREAM, GOLD, up=(1, 0, 0), ns=4))
    # espinas a lo largo de la quijada
    for s in (-1, 1):
        for k, z in enumerate((1.4, 2.0, 2.6, 3.2)):
            w, top, bot, p = cr(LO, z)
            b0 = V((s * w * .80, bot + .22, z)); tp = b0 + V((s * .45, -.22, -.55 - k * .02))
            Lw.merge(tooth(b0, tp, .12 - k * .01, V((s * .05, -.1, -.15)), col=GOLD, ns=5))
    P_['mandibula'] = Lw
    return P_


def head_uv(ob, grp):
    """UV por proyección cúbica (grupo 'S': escamas finas sobre toda la superficie, textura 1024 sin repetición) o punto plano (grupo 'P')."""
    me = ob.data; uvl = me.uv_layers.active
    verts = [Vector((v.co.x, v.co.z, v.co.y)) for v in me.vertices]      # de vuelta a coordenadas three: (x, z_b -> y...)
    # me.vertices están en Blender (x, -z, y) -> three (x, y_b?, ...): three = (bx, bz, -by)
    for pi, p in enumerate(me.polygons):
        kind = grp[pi]
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            x, y, z = co.x, co.z, -co.y
            if kind == 'P':
                uvl.data[li].uv = (.965, .5); continue
            n = p.normal; nx, ny, nz = abs(n.x), abs(n.z), abs(n.y)   # normal en three: (n.x, n.z, -n.y)
            if nx > .62: uv = (y * .12 + .03, 0.42 - z * .0 + z * .12 + .05)
            elif ny > nz: uv = (x * .12 + .45, z * .12 + .05)
            else: uv = (x * .12 + .45, y * .12 + .5)
            uvl.data[li].uv = (uv[0] % 1.0 if False else uv[0], uv[1])


def head_tex(size=1024):
    """Textura de la cabeza: color (gris de escamas imbricadas, con variación por escama) y normal. Zona plana en u>0.93."""
    S = size; U = np.mgrid[0:S, 0:S][1].astype(np.float32) / S
    H, T, ID = shingle(S, 46, 40, wrap=False, umax=.93, seed=3)
    mask = (U < .93).astype(np.float32); H = H * mask
    nm = normal_from_height(H, 1.7 * S / 128)
    g = np.clip(.52 + .50 * T ** 1.2, 0, 1) * (.90 + .20 * ID)
    g = np.where(mask > 0, g, 1.0)
    cm = np.stack([g, g, g, np.ones_like(g)], -1)
    def mk(name, arr, nc):
        im = bpy.data.images.new(name, S, S, alpha=False)
        if nc: im.colorspace_settings.name = 'Non-Color'
        im.pixels.foreach_set(np.flipud(arr).astype(np.float32).ravel()); im.pack(); return im
    return mk('cabeza_color', cm, False), mk('cabeza_normal', nm, True)


def head_material(cimg, nimg):
    m = bpy.data.materials.new('dragon_cabeza'); m.use_nodes = True; m.use_backface_culling = True
    N = m.node_tree.nodes; L = m.node_tree.links
    for n in list(N): N.remove(n)
    out = N.new('ShaderNodeOutputMaterial'); bs = N.new('ShaderNodeBsdfPrincipled'); L.new(bs.outputs[0], out.inputs[0])
    at = N.new('ShaderNodeVertexColor'); at.layer_name = 'color'
    tc = N.new('ShaderNodeTexImage'); tc.image = cimg
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
    L.new(at.outputs['Color'], mx.inputs[6]); L.new(tc.outputs['Color'], mx.inputs[7]); L.new(mx.outputs[2], bs.inputs['Base Color'])
    tn = N.new('ShaderNodeTexImage'); tn.image = nimg
    nm = N.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 1.0
    L.new(tn.outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], bs.inputs['Normal'])
    bs.inputs['Roughness'].default_value = .45; bs.inputs['Metallic'].default_value = .08
    return m


def make_cabeza():
    reset(); sc = bpy.context.scene
    parts = build_cabeza()
    cimg, nimg = head_tex(1024); mat = head_material(cimg, nimg)
    obs = []
    # --- cráneo
    U = parts['craneo']
    obU = U.to_object('craneo', sharp=50); head_uv(obU, U.fg); obU.data.materials.append(mat)
    # --- mandíbula, con el origen en la bisagra
    Lw = parts['mandibula']; Lw.transform(lambda p: p - HINGE)
    obL = Lw.to_object('mandibula', sharp=50); head_uv(obL, Lw.fg); obL.data.materials.append(mat)
    obL.location = (HINGE.x, -HINGE.z, HINGE.y)
    for s, nm in ((-1, 'ojo_i'), (1, 'ojo_d')):
        em, c = parts[nm]
        o = em.to_object(nm, sharp=None)
        for p in o.data.polygons: p.use_smooth = True
        uvl = o.data.uv_layers.active
        for li in range(len(o.data.loops)): uvl.data[li].uv = (.965, .5)
        o.data.materials.append(mat); obs.append(o)
    obs = [obU, obL] + obs
    for o in obs: print(o.name, tri_count(o))
    # vacíos de bigotes
    emp = []
    for s, nm in ((-1, 'bigote_i'), (1, 'bigote_d')):
        e = bpy.data.objects.new(nm, None); e.empty_display_type = 'ARROWS'; e.empty_display_size = .2
        bpy.context.scene.collection.objects.link(e); e.location = (s * .78, .20, -5.05 * -1) if False else (s * .78, 5.15 * -1, -.02)
        emp.append(e)
    if '--noao' not in sys.argv:
        for o in obs[:2]:
            ao = bake_ao(o, dist=.5, samples=48, strength=1.0, floor=.25); print('AO', o.name, ao.min(), ao.mean())
    kb = export(obs, OUT + 'dragon-cabeza.glb', emp)
    print('cabeza KB %.0f' % kb, 'tris', sum(tri_count(o) for o in obs))
    bpy.ops.wm.save_as_mainfile(filepath=TMP + 'cabeza.blend')


# ====================================================================== CRESTA, GARRA, COLA
def build_cresta():
    """Aleta dorsal en llama: contorno festoneado con 3 puntas curvadas hacia atrás; dorada con borde rojo. +Z largo 1, +Y alto 1."""
    O = [(.50, 0), (.46, .20), (.36, .46), (.27, .72), (.20, .80), (.20, .60), (.10, .82), (.00, .98), (-.04, 1.0), (-.10, .86), (-.16, .70),
         (-.22, .58), (-.30, .66), (-.40, .52), (-.48, .26), (-.50, 0), (-.30, .0), (.0, -.02), (.30, 0)]
    # ajustar: contorno cerrado en sentido antihorario en (z, y)
    O = [(.50, 0), (.47, .18), (.40, .42), (.30, .66), (.22, .74), (.16, .58), (.08, .84), (-.02, 1.0), (-.10, .92), (-.15, .66), (-.24, .62),
         (-.34, .60), (-.40, .46), (-.47, .22), (-.50, 0)]
    m = MB(); n = len(O)
    cx, cy = 0.0, .30
    for side in (-1, 1):
        rim = []; inn = []
        for (z, y) in O:
            rim.append(m.vert((0, y, z), RED))
            iz = lerp(z, cx, .38); iy = lerp(y, cy, .38)
            inn.append(m.vert((side * (.035 if y > .02 else .06), iy, iz), tuple(lerp(a, b, .6) for a, b in zip(RED, GOLD))))
        ctr = m.vert((side * .075, cy + .02, cx), GOLD)
        for i in range(n):
            j = (i + 1) % n
            for idx in ([rim[i], rim[j], inn[j], inn[i]], [inn[i], inn[j], ctr]):
                cen = sum((V(m.v[q]) for q in idx), V()) / len(idx)
                m.face(idx, ref=cen - V((side, 0, 0)), smooth=(len(idx) == 3))
    # base: reborde redondeado (varilla) para que no se vea el corte contra el cuerpo
    base = tube([(0, .0, -.5), (0, .0, -.25), (0, .0, 0), (0, .0, .25), (0, .0, .5)], lambda t: .07, lambda t: .075, ns=6, col=GOLD, up=(1, 0, 0))
    m.merge(base)
    return m


def build_garra():
    """Pata corta: muslo, pantorrilla escamosa, pie con 4 dedos y garras. Origen en la unión con el cuerpo; baja por -Y; las garras apuntan a +Z."""
    m = MB()
    leg = bez((0, 0, 0), (.18, -.5, -.40), (.18, -1.0, -.25), (.10, -1.45, .12), 12)
    leg2 = catmull(leg, 1)
    def rr(t):
        base = .46 * (1 - .50 * t) + .12 * math.sin(PI * min(1, t * 2.0)) * (1 - t)
        return base * (1 + .11 * math.cos(t * 8 * 2 * PI))        # bandas de escamas
    cf = lambda t, j, p: tuple(c * (.72 + .28 * (.5 + .5 * math.cos(t * 8 * 2 * PI))) * (1.0 if math.sin(j * 2 * PI) < .65 else 1.15) for c in (RED if t < .85 else DRED))
    m.merge(tube(leg2, rr, lambda t: rr(t) * .92, ns=12, colf=cf, up=(1, 0, 0)))
    foot = V(leg2[-1])
    m.merge(ellipsoid(foot + V((0, -.06, .16)), (.36, .16, .44), seg=14, rings=8, col=DRED))
    # melena de la pata y espolones
    for k, t in enumerate((.30, .50, .70)):
        b0 = V(leg2[int(t * (len(leg2) - 1))]) + V((0, 0, -.26 + .05 * k))
        m.merge(blade([b0, b0 + V((0, -.12, -.35)), b0 + V((0, -.38, -.62)), b0 + V((0, -.72, -.66))], .13, .04, RED, GOLD, up=(1, 0, 0), ns=4))
    # 4 dedos con garra curva
    for k, a in enumerate((-.66, -.22, .22, .66)):
        d = V((math.sin(a), -.15, math.cos(a))).normalized()
        b0 = foot + V((a * .34, -.12, .40))
        m.merge(ellipsoid(b0 + d * .10, (.13, .12, .20), seg=10, rings=6, col=DRED, rot=Quaternion((0, 1, 0), a)))
        tip = b0 + d * .62 + V((0, -.36, 0))
        m.merge(tooth(b0 + d * .20, tip, .10, V((0, -.30, .22)), col=IVORY, ns=6, nseg=4))
    return m


def build_cola():
    """Penacho de la cola: punta del cuerpo y una cascada de llamas que se abre hacia atrás (-Z), ~3 m. Origen en el empalme."""
    m = MB()
    sp = [(0, 0, 0.0), (0, .02, -.5), (0, .08, -1.0), (0, .18, -1.5), (0, .32, -1.9)]
    P = catmull(sp, 3)
    cf = lambda t, j, p: tuple(lerp(a, b, sstep(.1, 1, t)) for a, b in zip(RED, GOLD))
    m.merge(tube(P, lambda t: .25 * (1 - .8 * t) + .02, lambda t: .25 * (1 - .8 * t) + .02, ns=8, colf=cf, up=(0, 1, 0)))
    random.seed(11)
    N = 20
    for i in range(N):
        a = 2 * PI * i / N + (.15 if i % 2 else 0); ring = i % 2
        ln = 2.4 + .6 * math.sin(i * 1.7) - (.5 if ring else 0)
        o = V((0, 0, -.2 - .1 * ring))
        dirv = V((math.cos(a) * (.55 + .2 * ring), math.sin(a) * (.55 + .2 * ring), -1.0)).normalized()
        sd = V((-math.sin(a), math.cos(a), 0)) * .5 * (1 if i % 3 else -1)
        pts = [o, o + dirv * ln * .30 + sd * .1, o + dirv * ln * .62 + sd * .35 + V((0, -.12 * ln * .3, 0)), o + dirv * ln * .88 + sd * .5 + V((0, -.28, 0)), o + dirv * ln + sd * .15 + V((0, -.55, 0))]
        up_h = V((-math.sin(a), math.cos(a), 0))
        m.merge(blade(catmull(pts, 3), .34 - .05 * ring, .05, RED if not ring else DRED, GOLD if not ring else CREAM, up=tuple(up_h), ns=4, n=0))
    return m


def make_simple(name, fn, outname, mat_nm, bake=True, dist=.2):
    reset()
    m = fn(); ob = m.to_object(name, sharp=45)
    ob.data.materials.append(make_material(mat_nm, None, 1.0, rough=.45, metal=.12))
    if bake: bake_ao(ob, dist=dist, samples=48, strength=1.0, floor=.3)
    kb = export([ob], OUT + outname)
    print(name, 'KB %.0f tris %d' % (kb, tri_count(ob)))
    bpy.ops.wm.save_as_mainfile(filepath=TMP + name + '.blend')


if __name__ == '__main__':
    arg = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    what = arg[0] if arg else 'todo'
    if what in ('segmento', 'todo'): make_segmento()
    if what in ('cabeza', 'todo'): make_cabeza()
    if what in ('cresta', 'todo'): make_simple('cresta', build_cresta, 'dragon-cresta.glb', 'dragon_cresta', dist=.15)
    if what in ('garra', 'todo'): make_simple('garra', build_garra, 'dragon-garra.glb', 'dragon_garra')
    if what in ('cola', 'todo'): make_simple('cola_punta', build_cola, 'dragon-cola.glb', 'dragon_cola', dist=.4)
