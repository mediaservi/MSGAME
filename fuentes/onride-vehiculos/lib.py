# Biblioteca común para modelar los vehículos de OnRide en Blender (bpy), hornear un atlas y exportar GLB.
# Ejes (Blender): x = derecha, y = delante, z = arriba. Origen = ojos de quien viaja. En three.js: (x, z, -y).
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix, Euler, Quaternion

CC0 = '/home/user/veh/cc0/'
OUT = '/home/user/veh/out/'
PI = math.pi
_mats = {}
OBJS = []


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear(); OBJS.clear()
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 40
    sc.cycles.use_denoising = True
    sc.render.threads_mode = 'AUTO'
    sc.view_settings.view_transform = 'Standard'
    return sc


# ---------------------------------------------------------------- materiales
def _img(path, nocolor=False):
    im = bpy.data.images.load(path, check_existing=True)
    if nocolor: im.colorspace_settings.name = 'Non-Color'
    return im


def M(name, tex=None, size=1.0, tint=(1, 1, 1), sat=1.0, val=1.0, rough=None, rmul=1.0, metal=0.0, bump=0.4,
      color=None, emit=None, estr=1.0, wear=0.0, wearcol=(.75, .7, .62), wearrough=None, dirt=0.5, dirtcol=(.05, .04, .03), rot=0.0,
      noise=0.0, noisescale=8.0, noisecol=None, alpha=1.0, ior=None, trans=0.0, bumpnoise=0.0, bnscale=60.0, vor=0.0, vscale=40.0):
    """Material PBR. tex = carpeta de CC0 (color + arm/rough) proyectada en caja por coordenadas de objeto; size = metros por repetición."""
    if name in _mats: return _mats[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    for n in list(N): N.remove(n)
    out = N.new('ShaderNodeOutputMaterial'); bs = N.new('ShaderNodeBsdfPrincipled'); L.new(bs.outputs[0], out.inputs[0])
    col_s = None; rough_s = None; h_s = None
    if tex:
        d = CC0 + tex + '/'; fs = os.listdir(d)
        f = lambda k: next((d + x for x in fs if k in x), None)
        tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); oi = N.new('ShaderNodeObjectInfo')
        mp.inputs['Scale'].default_value = (1 / size,) * 3; mp.inputs['Rotation'].default_value = (0, 0, rot)
        cx = N.new('ShaderNodeCombineXYZ'); mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = 7.31
        L.new(oi.outputs['Random'], mm.inputs[0]); L.new(mm.outputs[0], cx.inputs[0]); L.new(oi.outputs['Random'], cx.inputs[1]); L.new(mm.outputs[0], cx.inputs[2])
        L.new(cx.outputs[0], mp.inputs['Location']); L.new(tc.outputs['Object'], mp.inputs['Vector'])
        ti = N.new('ShaderNodeTexImage'); ti.image = _img(f('diff')); ti.projection = 'BOX'; ti.projection_blend = .2; L.new(mp.outputs[0], ti.inputs[0])
        hsv = N.new('ShaderNodeHueSaturation'); hsv.inputs['Saturation'].default_value = sat; hsv.inputs['Value'].default_value = val; L.new(ti.outputs[0], hsv.inputs['Color'])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; L.new(hsv.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1)
        col_s = mx.outputs[2]
        bw = N.new('ShaderNodeRGBToBW'); L.new(ti.outputs[0], bw.inputs[0]); h_s = bw.outputs[0]
        fr = f('_arm') or f('rough')
        if fr and rough is None:
            tr = N.new('ShaderNodeTexImage'); tr.image = _img(fr, True); tr.projection = 'BOX'; tr.projection_blend = .2; L.new(mp.outputs[0], tr.inputs[0])
            if '_arm' in fr:
                sp = N.new('ShaderNodeSeparateColor'); L.new(tr.outputs[0], sp.inputs[0]); src = sp.outputs[1]
            else: src = tr.outputs[0]
            rm = N.new('ShaderNodeMath'); rm.operation = 'MULTIPLY'; rm.inputs[1].default_value = rmul; rm.use_clamp = True; L.new(src, rm.inputs[0]); rough_s = rm.outputs[0]
    else:
        rgb = N.new('ShaderNodeRGB'); rgb.outputs[0].default_value = (*(color or (.5, .5, .5)), 1); col_s = rgb.outputs[0]
    if rough_s is None:
        v = N.new('ShaderNodeValue'); v.outputs[0].default_value = .5 if rough is None else rough; rough_s = v.outputs[0]
    tco = None
    def objco():
        nonlocal tco
        if tco is None: tco = N.new('ShaderNodeTexCoord')
        return tco.outputs['Object']
    if noise > 0:   # manchas grandes de color
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = noisescale; nz.inputs['Detail'].default_value = 5; L.new(objco(), nz.inputs['Vector'])
        rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .35; rp.color_ramp.elements[1].position = .7; L.new(nz.outputs[0], rp.inputs[0])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MIX' if noisecol else 'MULTIPLY'
        ml = N.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = noise; L.new(rp.outputs[0], ml.inputs[0]); L.new(ml.outputs[0], mx.inputs[0])
        L.new(col_s, mx.inputs[6]); mx.inputs[7].default_value = (*(noisecol or (.55, .5, .45)), 1); col_s = mx.outputs[2]
        if h_s is None: h_s = nz.outputs[0]
    if bumpnoise > 0:   # grano fino (cuero, lona, goma)
        nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = bnscale; nz2.inputs['Detail'].default_value = 3; L.new(objco(), nz2.inputs['Vector'])
        h_s = nz2.outputs[0]; bump = bumpnoise
    if vor > 0:   # celdas (cuero agrietado, mimbre)
        vz = N.new('ShaderNodeTexVoronoi'); vz.feature = 'DISTANCE_TO_EDGE'; vz.inputs['Scale'].default_value = vscale; L.new(objco(), vz.inputs['Vector'])
        rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = 0; rp.color_ramp.elements[1].position = .08; L.new(vz.outputs[0], rp.inputs[0])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = vor; L.new(col_s, mx.inputs[6]); L.new(rp.outputs[0], mx.inputs[7]); col_s = mx.outputs[2]
        if h_s is None or bumpnoise > 0:
            ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; L.new(rp.outputs[0], ad.inputs[0])
            if h_s is not None: L.new(h_s, ad.inputs[1])
            h_s = ad.outputs[0]
    if dirt > 0:   # suciedad en los rincones
        ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .09; ao.samples = 8
        pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.6; L.new(ao.outputs['AO'], pw.inputs[0])
        iv = N.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; L.new(pw.outputs[0], iv.inputs[1])
        ml = N.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = dirt; ml.use_clamp = True; L.new(iv.outputs[0], ml.inputs[0])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(ml.outputs[0], mx.inputs[0]); L.new(col_s, mx.inputs[6]); mx.inputs[7].default_value = (*dirtcol, 1); col_s = mx.outputs[2]
    if wear > 0:   # desgaste en las aristas
        bv = N.new('ShaderNodeBevel'); bv.samples = 6; bv.inputs['Radius'].default_value = .012
        ge = N.new('ShaderNodeNewGeometry'); dt = N.new('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; L.new(bv.outputs[0], dt.inputs[0]); L.new(ge.outputs['Normal'], dt.inputs[1])
        iv = N.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; L.new(dt.outputs['Value'], iv.inputs[1])
        nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 22; nz.inputs['Detail'].default_value = 6; L.new(objco(), nz.inputs['Vector'])
        ml = N.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; L.new(iv.outputs[0], ml.inputs[0]); L.new(nz.outputs[0], ml.inputs[1])
        rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .012; rp.color_ramp.elements[1].position = .06; L.new(ml.outputs[0], rp.inputs[0])
        m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = wear; m2.use_clamp = True; L.new(rp.outputs[0], m2.inputs[0])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(m2.outputs[0], mx.inputs[0]); L.new(col_s, mx.inputs[6]); mx.inputs[7].default_value = (*wearcol, 1); col_s = mx.outputs[2]
        if wearrough is not None:
            mr = N.new('ShaderNodeMix'); mr.data_type = 'FLOAT'; L.new(m2.outputs[0], mr.inputs[0]); L.new(rough_s, mr.inputs[2]); mr.inputs[3].default_value = wearrough; rough_s = mr.outputs[0]
    L.new(col_s, bs.inputs['Base Color']); L.new(rough_s, bs.inputs['Roughness']); bs.inputs['Metallic'].default_value = metal
    if h_s is not None and bump > 0:
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .004; L.new(h_s, bp.inputs['Height']); L.new(bp.outputs[0], bs.inputs['Normal'])
    if emit:
        bs.inputs['Emission Color'].default_value = (*emit, 1); bs.inputs['Emission Strength'].default_value = estr
    if alpha < 1: bs.inputs['Alpha'].default_value = alpha
    if trans > 0:
        bs.inputs['Transmission Weight'].default_value = trans
        if ior: bs.inputs['IOR'].default_value = ior
    m['cristal'] = 1 if (alpha < 1 or trans > 0) else 0
    _mats[name] = m
    return m


# ---------------------------------------------------------------- mallas
def mk(name, verts, faces, mat=None, smooth=True, sharp=50, part=None, w=1.0, wn=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    return fin(me, name, mat, smooth, sharp, part, w, wn)


def fin(me, name, mat=None, smooth=True, sharp=50, part=None, w=1.0, wn=True):
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    if mat: me.materials.append(mat)
    if smooth:
        for p in me.polygons: p.use_smooth = True
        if sharp: me.set_sharp_from_angle(angle=math.radians(sharp))
        if wn:
            md = ob.modifiers.new('wn', 'WEIGHTED_NORMAL'); md.keep_sharp = True; md.weight = 60
    ob['part'] = part or ''; ob['w'] = w
    OBJS.append(ob)
    return ob


def bm_fin(bm, name, mat=None, **k):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.update()
    return fin(me, name, mat, **k)


def place(ob, loc=(0, 0, 0), rot=(0, 0, 0), sca=None):
    ob.location = loc; ob.rotation_euler = rot
    if sca: ob.scale = sca
    return ob


def box(sx, sy, sz, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, bev=.006, seg=2, name='caja', **k):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    if bev > 0:
        b = min(bev, min(sx, sy, sz) * .45)
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=.5, affect='EDGES')
    return place(bm_fin(bm, name, mat, **k), loc, rot)


def prism(pts2, depth, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, bev=.006, seg=2, name='prisma', **k):
    """Perfil 2D (x, z) extruido en y local (centrado)."""
    bm = bmesh.new(); vs = [bm.verts.new((p[0], -depth / 2, p[1])) for p in pts2]; f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)], vec=(0, depth, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if bev > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=seg, profile=.5, affect='EDGES')
    return place(bm_fin(bm, name, mat, **k), loc, rot)


def cyl(r, h, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, n=24, bev=.004, r2=None, name='cil', seg=2, **k):
    """Cilindro con eje en z local."""
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)
    if bev > 0:
        ed = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6]
        bmesh.ops.bevel(bm, geom=ed, offset=min(bev, h * .45, r * .45), segments=seg, profile=.5, affect='EDGES')
    return place(bm_fin(bm, name, mat, **k), loc, rot)


def sphere(r, loc=(0, 0, 0), mat=None, u=20, v=12, sca=None, rot=(0, 0, 0), name='esf', **k):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=r)
    return place(bm_fin(bm, name, mat, sharp=0, wn=False, **k), loc, rot, sca)


def torus(R, r, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, n=28, m=10, arc=2 * PI, a0=0.0, name='toro', **k):
    """Toro en el plano xy local."""
    vs = []; fs = []; closed = abs(arc - 2 * PI) < 1e-6; nn = n if closed else n + 1
    for i in range(nn):
        a = a0 + arc * i / n
        for j in range(m):
            b = 2 * PI * j / m; rr = R + r * math.cos(b); vs.append((rr * math.cos(a), rr * math.sin(a), r * math.sin(b)))
    for i in range(n):
        i2 = (i + 1) % nn
        for j in range(m):
            j2 = (j + 1) % m; fs.append((i * m + j, i2 * m + j, i2 * m + j2, i * m + j2))
    if not closed:
        fs.append(tuple(range(m - 1, -1, -1))); fs.append(tuple(n * m + j for j in range(m)))
    return place(mk(name, vs, fs, mat, sharp=0 if closed else 60, wn=False, **k), loc, rot)


def fillet(pts, rad, n=6, closed=False):
    """Redondea las esquinas de una polilínea."""
    P = [Vector(p) for p in pts]; out = []; N = len(P)
    for i in range(N):
        if not closed and (i == 0 or i == N - 1): out.append(P[i]); continue
        a = P[(i - 1) % N]; b = P[i]; c = P[(i + 1) % N]
        u = (a - b); v = (c - b); lu = u.length; lv = v.length
        if lu < 1e-6 or lv < 1e-6: out.append(b); continue
        u /= lu; v /= lv; ang = u.angle(v)
        if ang > PI - 1e-3: out.append(b); continue
        d = min(rad / math.tan(ang / 2), lu * .48, lv * .48); r = d * math.tan(ang / 2)
        p1 = b + u * d; p2 = b + v * d; bis = (u + v).normalized(); cen = b + bis * (r / math.sin(ang / 2))
        v1 = p1 - cen; v2 = p2 - cen; ax = v1.cross(v2)
        if ax.length < 1e-9: out.append(b); continue
        ax.normalize(); tot = v1.angle(v2)
        for kk in range(n + 1):
            out.append(cen + Quaternion(ax, tot * kk / n) @ v1)
    return out


def catmull(pts, n=8, closed=False):
    P = [Vector(p) for p in pts]; out = []; N = len(P)
    rng = range(N) if closed else range(N - 1)
    for i in rng:
        p0 = P[(i - 1) % N] if (closed or i > 0) else P[0]; p1 = P[i]; p2 = P[(i + 1) % N]; p3 = P[(i + 2) % N] if (closed or i + 2 < N) else P[-1]
        for kk in range(n):
            t = kk / n; t2 = t * t; t3 = t2 * t
            out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    if not closed: out.append(P[-1])
    return out


def tube(pts, r, mat=None, n=10, closed=False, caps=True, name='tubo', rfun=None, rads=None, **k):
    """Tubo a lo largo de una polilínea (transporte paralelo). rfun(t) → factor del radio."""
    P = [Vector(p) for p in pts]; N = len(P); vs = []; fs = []
    tg = []
    for i in range(N):
        a = P[(i - 1) % N] if (closed or i > 0) else P[i]; b = P[(i + 1) % N] if (closed or i < N - 1) else P[i]
        t = (b - a); tg.append(t.normalized() if t.length > 1e-9 else Vector((0, 0, 1)))
    up = Vector((0, 0, 1)) if abs(tg[0].z) < .9 else Vector((1, 0, 0))
    nr = (up - tg[0] * up.dot(tg[0])).normalized()
    for i in range(N):
        if i > 0:
            ax = tg[i - 1].cross(tg[i])
            if ax.length > 1e-8:
                q = Quaternion(ax.normalized(), tg[i - 1].angle(tg[i])); nr = q @ nr
            nr = (nr - tg[i] * nr.dot(tg[i])).normalized()
        bn = tg[i].cross(nr); rr = r * (rfun(i / (N - 1)) if rfun else 1) * (rads[i] if rads else 1)
        for j in range(n):
            a = 2 * PI * j / n; vs.append(P[i] + (nr * math.cos(a) + bn * math.sin(a)) * rr)
    M_ = N if closed else N - 1
    for i in range(M_):
        i2 = (i + 1) % N
        for j in range(n):
            j2 = (j + 1) % n; fs.append((i * n + j, i * n + j2, i2 * n + j2, i2 * n + j))
    if caps and not closed:
        fs.append(tuple(range(n - 1, -1, -1))); fs.append(tuple((N - 1) * n + j for j in range(n)))
    return mk(name, vs, fs, mat, sharp=60, wn=False, **k)


def pipe(pts, r, rad=.05, mat=None, n=10, closed=False, fn=6, **k):
    return tube(fillet(pts, rad, fn, closed), r, mat, n, closed, **k)


def lathe(prof, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, n=24, name='torno', sharp=40, **k):
    """Perfil [(radio, z)] girado alrededor de z local. Radio 0 en un extremo = cierre en punta."""
    vs = []; fs = []; rings = []
    for (r, z) in prof:
        if r < 1e-6: rings.append([len(vs)]); vs.append((0, 0, z))
        else:
            rings.append(list(range(len(vs), len(vs) + n)))
            for j in range(n): a = 2 * PI * j / n; vs.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(len(rings) - 1):
        A = rings[i]; B = rings[i + 1]
        for j in range(n):
            j2 = (j + 1) % n
            if len(A) == 1 and len(B) == 1: continue
            if len(A) == 1: fs.append((A[0], B[j2], B[j]))
            elif len(B) == 1: fs.append((A[j], A[j2], B[0]))
            else: fs.append((A[j], A[j2], B[j2], B[j]))
    if len(rings[0]) > 1: fs.append(tuple(reversed(rings[0])))
    if len(rings[-1]) > 1: fs.append(tuple(rings[-1]))
    ob = mk(name, vs, fs, mat, sharp=sharp, **k)
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(ob.data); bm.free()
    return place(ob, loc, rot)


def loft(secs, mat=None, closed=True, cap0=True, cap1=True, sub=0, name='casco', sharp=0, thick=0.0, **k):
    """Superficie entre secciones (listas de puntos con el mismo número). closed = cada sección es un anillo."""
    n = len(secs[0]); vs = []; fs = []
    for s in secs: vs += [Vector(p) for p in s]
    for i in range(len(secs) - 1):
        for j in range(n if closed else n - 1):
            j2 = (j + 1) % n; fs.append((i * n + j, i * n + j2, (i + 1) * n + j2, (i + 1) * n + j))
    if closed and cap0: fs.append(tuple(range(n - 1, -1, -1)))
    if closed and cap1: fs.append(tuple((len(secs) - 1) * n + j for j in range(n)))
    ob = mk(name, vs, fs, mat, sharp=sharp, wn=False, **k)
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(ob.data); bm.free()
    if thick:
        md = ob.modifiers.new('sol', 'SOLIDIFY'); md.thickness = thick; md.offset = -1; md.use_even_offset = True
    if sub:
        md = ob.modifiers.new('sub', 'SUBSURF'); md.levels = sub; md.render_levels = sub
    return ob


def mod_sub(ob, lv=1):
    md = ob.modifiers.new('sub', 'SUBSURF'); md.levels = lv; md.render_levels = lv
    for m in list(ob.modifiers):
        if m.type == 'WEIGHTED_NORMAL': ob.modifiers.remove(m)
    for p in ob.data.polygons: p.use_smooth = True
    ob.data.set_sharp_from_angle(angle=PI)
    return ob


def cushion(sx, sy, sz, loc, rot=(0, 0, 0), mat=None, r=.04, name='cojin', puff=.012, **k):
    """Cojín: caja muy redondeada y abombada."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=3, use_grid_fill=True)
    for v in bm.verts:
        fx = 1 - (2 * v.co.x / sx) ** 2; fy = 1 - (2 * v.co.y / sy) ** 2; fz = 1 - (2 * v.co.z / sz) ** 2
        if abs(abs(v.co.z) - sz / 2) < 1e-6: v.co.z += math.copysign(puff * max(fx, 0) * max(fy, 0), v.co.z)
        if abs(abs(v.co.y) - sy / 2) < 1e-6: v.co.y += math.copysign(puff * .6 * max(fx, 0) * max(fz, 0), v.co.y)
        if abs(abs(v.co.x) - sx / 2) < 1e-6: v.co.x += math.copysign(puff * .6 * max(fy, 0) * max(fz, 0), v.co.x)
    ed = [e for e in bm.edges if sum(1 for a in range(3) if abs(abs(e.verts[0].co[a]) - (sx, sy, sz)[a] / 2) < 1e-5 and abs(abs(e.verts[1].co[a]) - (sx, sy, sz)[a] / 2) < 1e-5) >= 2]
    bmesh.ops.bevel(bm, geom=ed, offset=min(r, min(sx, sy, sz) * .45), segments=4, profile=.5, affect='EDGES')
    ob = bm_fin(bm, name, mat, sharp=0, wn=False, **k)
    return place(ob, loc, rot)



ANC = [None, None]   # ancla de Mevi y punto de agarre de la última alza


def alza(x, yc, zs, mc, mm, hoop=True, w=1.4):
    """Alza de Mevi sobre el asiento (cojín alto) con su propio asidero en arco. Devuelve (ancla de Mevi, punto de agarre) en ejes de Blender."""
    cushion(.34, .30, .10, (x, yc, zs + .05), mat=mc, r=.035, puff=.012, name='alza_mevi', w=w)
    yh = yc - .01; ya = yh + .15; za = zs + .10 + .16
    if hoop:
        pipe([(x - .168, yc + .13, zs + .035), (x - .168, ya, zs + .06), (x - .155, ya, za), (x + .155, ya, za), (x + .168, ya, zs + .06), (x + .168, yc + .13, zs + .035)], .014, .05, mm, n=10, fn=7, name='asidero_mevi', w=w)
        for sx in (-1, 1): cyl(.022, .03, (x + sx * .168, yc + .125, zs + .035), (PI / 2, 0, 0), mm, n=12, bev=.004, name='asidero_pie', w=w)
    ANC[0] = (x, yh, zs + .10); ANC[1] = (x, ya, za) if hoop else ANC[1]
    return ANC[0], ANC[1]

def rivets(pos, nor, r=.011, mat=None, name='remaches', **k):
    """Cabezas de remache (media esfera baja) en las posiciones dadas; nor = normal común o lista."""
    vs = []; fs = []; U = 7; V = 3
    for idx, p in enumerate(pos):
        nn = Vector(nor[idx] if isinstance(nor, list) else nor).normalized(); q = Vector((0, 0, 1)).rotation_difference(nn); b = len(vs); p = Vector(p)
        for i in range(V):
            a = (PI / 2) * i / V
            for j in range(U):
                c = 2 * PI * j / U; vs.append(p + q @ Vector((r * math.cos(a) * math.cos(c), r * math.cos(a) * math.sin(c), r * .7 * math.sin(a))))
        vs.append(p + q @ Vector((0, 0, r * .7))); top = len(vs) - 1
        for i in range(V - 1):
            for j in range(U):
                j2 = (j + 1) % U; fs.append((b + i * U + j, b + i * U + j2, b + (i + 1) * U + j2, b + (i + 1) * U + j))
        for j in range(U): fs.append((b + (V - 1) * U + j, b + (V - 1) * U + (j + 1) % U, top))
    return mk(name, vs, fs, mat, sharp=0, wn=False, **k)


def text(body, font, size, loc, rot, mat, ext=.003, name='rotulo', align='CENTER', space=1.0, **k):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = body; cu.size = size; cu.extrude = ext; cu.align_x = align; cu.align_y = 'CENTER'; cu.resolution_u = 3; cu.space_character = space
    if font: cu.font = bpy.data.fonts.load(CC0 + font + '.ttf', check_existing=True)
    ob = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(ob); ob.location = loc; ob.rotation_euler = rot
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(ob)
    o2 = fin(me, name, mat, smooth=False, **k); o2.location = loc; o2.rotation_euler = rot
    return o2


def mirror_x(ob, name=None):
    """Copia reflejada en x (mundo)."""
    bpy.context.view_layer.update()
    me = ob.data.copy(); me.transform(ob.matrix_world); me.transform(Matrix.Scale(-1, 4, (1, 0, 0))); me.flip_normals()
    o2 = bpy.data.objects.new(name or ob.name + '_m', me); bpy.context.scene.collection.objects.link(o2)
    for md in ob.modifiers:
        m2 = o2.modifiers.new(md.name, md.type)
        for pr in ('levels', 'render_levels', 'thickness', 'offset', 'use_even_offset', 'keep_sharp', 'weight'):
            if hasattr(md, pr):
                try: setattr(m2, pr, getattr(md, pr))
                except Exception: pass
    o2['part'] = ob['part']; o2['w'] = ob['w']; OBJS.append(o2)
    return o2


def group_part(obs, part):
    for o in obs: o['part'] = part
    return obs


# ---------------------------------------------------------------- vista previa
def setup_world(strength=1.0, rotz=0.0):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; N = w.node_tree.nodes; L = w.node_tree.links
    bg = N['Background']; en = N.new('ShaderNodeTexEnvironment'); en.image = _img(CC0 + 'cielo.hdr'); mp = N.new('ShaderNodeMapping'); tc = N.new('ShaderNodeTexCoord')
    mp.inputs['Rotation'].default_value = (0, 0, rotz); L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], en.inputs[0]); L.new(en.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength


def render(path, cam_loc, look, lens=35, res=(1100, 760), samples=40, ortho=None):
    sc = bpy.context.scene
    cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); sc.collection.objects.link(co)
    co.location = cam_loc; d = Vector(look) - Vector(cam_loc); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cd.lens = lens; cd.clip_start = .02
    if ortho: cd.type = 'ORTHO'; cd.ortho_scale = ortho
    sc.camera = co; sc.render.resolution_x, sc.render.resolution_y = res; sc.cycles.samples = samples
    sc.render.filepath = path; sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 88
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(co)


def suelo(z=-1.5, mat=None):
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=30)
    ob = bm_fin(bm, 'suelo_prev', mat or M('suelo_prev', color=(.42, .42, .42), rough=.9, dirt=0), smooth=False); ob.location = (0, 0, z); OBJS.remove(ob)
    return ob


def previews(tag, eye_fwd=True, dist=4.6, z0=-.75, extra=None, samples=36):
    setup_world(1.0, 2.2)
    g = suelo(-1.42)
    c = (0, .15, z0)
    render(OUT + tag + '_34.jpg', (dist * .68, dist * .78, z0 + dist * .42), c, 40, samples=samples)
    render(OUT + tag + '_tras.jpg', (-dist * .7, -dist * .75, z0 + dist * .45), c, 40, samples=samples)
    render(OUT + tag + '_lado.jpg', (-dist * 1.2, .15, z0 + .15), c, 50, samples=samples)
    render(OUT + tag + '_ojo.jpg', (.27, -.02, 0), (.27, 1.5, -.75), 13, samples=samples)
    if extra:
        for nm, a, b, l in extra: render(OUT + tag + '_' + nm + '.jpg', a, b, l, samples=samples)
    bpy.data.objects.remove(g)


# ---------------------------------------------------------------- unir, UV, hornear, exportar
def _sel(obs, act=None):
    bpy.context.view_layer.update()
    for o in bpy.context.scene.objects: o.select_set(False)
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = act or obs[0]


def finalize(tag, res=2048, eye=(.27, 0, 0), ao_samples=48, margin=6, pivots=None, emis=False, wfun=None):
    """Une todo, crea el atlas, hornea color (con suciedad y AO), normal, ORM y emisión, separa las piezas móviles y exporta GLB + PNG."""
    sc = bpy.context.scene; dg = bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update()
    parts = sorted(set(o['part'] for o in OBJS if o['part'])); pid = {p: i + 1 for i, p in enumerate(parts)}
    solid = []; glass = []
    for o in OBJS:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        me.transform(o.matrix_world)
        if o.matrix_world.determinant() < 0: me.flip_normals()
        n = bpy.data.objects.new(o.name, me); sc.collection.objects.link(n)
        a = me.attributes.new('part', 'INT', 'FACE'); a.data.foreach_set('value', [pid.get(o['part'], 0)] * len(me.polygons))
        a = me.attributes.new('peso', 'FLOAT', 'FACE'); a.data.foreach_set('value', [float(o['w'])] * len(me.polygons))
        isg = any(m and m.get('cristal') for m in me.materials)
        (glass if isg else solid).append(n)
    for o in OBJS: bpy.data.objects.remove(o)
    OBJS.clear()
    _sel(solid); bpy.ops.object.join(); ob = bpy.context.view_layer.objects.active; ob.name = tag
    me = ob.data
    uvl = me.uv_layers.get('atlas') or me.uv_layers.new(name='atlas'); me.uv_layers.active = uvl; uvl.active_render = True
    # UV: proyección inteligente + densidad uniforme + peso por cercanía a los ojos + empaquetado
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0.0, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    from bpy_extras import mesh_utils
    isl = mesh_utils.mesh_linked_uv_islands(me); uv = me.uv_layers.active.data; E = Vector(eye)
    pes = [0.0] * len(me.polygons); me.attributes['peso'].data.foreach_get('value', pes)
    for faces in isl:
        cen = Vector(); ar = 0; nrm = Vector(); pw = 0
        for fi in faces:
            p = me.polygons[fi]; cen += p.center * p.area; ar += p.area; nrm += p.normal * p.area; pw += pes[fi] * p.area
        if ar <= 0: continue
        cen /= ar; pw /= ar; d = (cen - E).length
        k = 1.0 / (1 + max(0, d - .6) * .55)                       # lejos de los ojos = menos píxeles
        to_eye = (E - cen).normalized(); nn = nrm.normalized() if nrm.length > 1e-9 else to_eye
        if nn.dot(to_eye) < -.25: k *= .6                              # caras que no miran al viajero
        if cen.z < -.95: k *= .6                                       # bajos
        if wfun: k *= wfun(cen, nn)
        k = max(.22, k * pw)
        us = [uv[li].uv for fi in faces for li in me.polygons[fi].loop_indices]
        c = Vector((sum(u.x for u in us) / len(us), sum(u.y for u in us) / len(us)))
        for fi in faces:
            for li in me.polygons[fi].loop_indices: uv[li].uv = c + (uv[li].uv - c) * k
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, margin=.0022, margin_method='FRACTION', shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')
    # hornear
    sc.cycles.samples = 12; sc.render.bake.margin = margin; sc.render.bake.use_selected_to_active = False; sc.cycles.use_denoising = False
    _sel([ob])
    imgs = {}
    def target(nm, col=True, fill=(0, 0, 0, 1)):
        im = bpy.data.images.new(tag + '_' + nm, res, res, alpha=False, float_buffer=True); im.generated_color = fill
        im.colorspace_settings.name = 'Non-Color' if not col else 'Linear Rec.709'
        for m in me.materials:
            N = m.node_tree.nodes; t = N.get('__bake') or N.new('ShaderNodeTexImage'); t.name = '__bake'; t.image = im; N.active = t
        imgs[nm] = im; return im
    def emit_pass(nm, sock, col, samples=1, const=None):
        target(nm, col); saved = []
        for m in me.materials:
            nt = m.node_tree; N = nt.nodes; L = nt.links; out = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
            em = N.new('ShaderNodeEmission'); inp = bs.inputs[sock]
            if inp.is_linked: L.new(inp.links[0].from_socket, em.inputs[0])
            else:
                v = inp.default_value
                try: em.inputs[0].default_value = (v[0], v[1], v[2], 1)
                except TypeError: em.inputs[0].default_value = (v, v, v, 1)
                if sock == 'Emission Color':
                    s = bs.inputs['Emission Strength'].default_value; em.inputs[1].default_value = min(s, 1.0) if s > 0 else 0
            L.new(em.outputs[0], out.inputs[0]); saved.append((nt, bs, out, em))
        sc.cycles.samples = samples
        bpy.ops.object.bake(type='EMIT')
        for nt, bs, out, em in saved: nt.links.new(bs.outputs[0], out.inputs[0]); nt.nodes.remove(em)
    emit_pass('color', 'Base Color', True, samples=10)
    emit_pass('rug', 'Roughness', False)
    emit_pass('metal', 'Metallic', False)
    if emis: emit_pass('emis', 'Emission Color', True)
    target('normal', False, (.5, .5, 1, 1)); sc.cycles.samples = 4; bpy.ops.object.bake(type='NORMAL')
    target('ao', False, (1, 1, 1, 1)); sc.cycles.samples = ao_samples; bpy.ops.object.bake(type='AO')
    # guardar
    import numpy as np
    def arr(im): a = np.empty(res * res * 4, dtype=np.float32); im.pixels.foreach_get(a); return a.reshape(res, res, 4)
    col = arr(imgs['color']); ao = arr(imgs['ao'])[:, :, 0:1]; rug = arr(imgs['rug'])[:, :, 0]; met = arr(imgs['metal'])[:, :, 0]; nor = arr(imgs['normal'])
    def save(a, nm, noncolor):
        im = bpy.data.images.new('s_' + nm, res, res, alpha=False); im.colorspace_settings.name = 'Non-Color' if noncolor else 'sRGB'
        o = np.ones((res, res, 4), dtype=np.float32); o[:, :, :a.shape[2]] = a; im.pixels.foreach_set(o.ravel()); im.filepath_raw = OUT + tag + '_' + nm + '.png'; im.file_format = 'PNG'; im.save(); bpy.data.images.remove(im)
    lin2s = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.power(np.clip(x, 0, None), 1 / 2.4) - .055)
    aoc = np.clip(ao, 0, 1); colao = col[:, :, :3] * (.42 + .58 * aoc)                 # el AO va también dentro del color (vale con cualquier luz)
    save(lin2s(np.clip(colao, 0, 1)), 'color', True)   # ya convertido a sRGB a mano
    orm = np.stack([aoc[:, :, 0], np.clip(rug, .04, 1), np.clip(met, 0, 1)], axis=2); save(orm, 'orm', True)
    save(nor[:, :, :3], 'normal', True)
    if emis: save(lin2s(np.clip(arr(imgs['emis'])[:, :, :3], 0, 1)), 'emis', True)
    # material único y separación de piezas
    bk = bpy.data.materials.new('veh'); bk.use_nodes = True; N = bk.node_tree.nodes; L = bk.node_tree.links; bs = N['Principled BSDF']
    def tx(nm, nc):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(OUT + tag + '_' + nm + '.png'); t.image.colorspace_settings.name = 'Non-Color' if nc else 'sRGB'; return t
    L.new(tx('color', False).outputs[0], bs.inputs['Base Color'])
    sp = N.new('ShaderNodeSeparateColor'); L.new(tx('orm', True).outputs[0], sp.inputs[0]); L.new(sp.outputs[1], bs.inputs['Roughness']); L.new(sp.outputs[2], bs.inputs['Metallic'])
    nm_ = N.new('ShaderNodeNormalMap'); L.new(tx('normal', True).outputs[0], nm_.inputs['Color']); L.new(nm_.outputs[0], bs.inputs['Normal'])
    if emis: L.new(tx('emis', False).outputs[0], bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = 1
    me.materials.clear(); me.materials.append(bk)
    for p in me.polygons: p.material_index = 0
    res_objs = [ob]
    if parts:
        pv = [0] * len(me.polygons); me.attributes['part'].data.foreach_get('value', pv)
        for pn, i in pid.items():
            for p in me.polygons: p.select = (pv[p.index] == i)
            for e in me.edges: e.select = False
            for v in me.vertices: v.select = False
            for p in me.polygons:
                if p.select:
                    for vi in p.vertices: me.vertices[vi].select = True
            _sel([ob]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE')
            before = set(bpy.data.objects); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT')
            new = [o for o in bpy.data.objects if o not in before]
            if new:
                no = new[0]; no.name = pn; res_objs.append(no)
                pvt = (pivots or {}).get(pn)
                if pvt is not None:
                    mw = Matrix.Translation(Vector(pvt)); no.data.transform(mw.inverted()); no.location = pvt
            pv = [0] * len(me.polygons); me.attributes['part'].data.foreach_get('value', pv)
    for o in res_objs:
        for nm_l in [l.name for l in o.data.uv_layers if l.name != 'atlas']: o.data.uv_layers.remove(o.data.uv_layers[nm_l])
        for an in ('part', 'peso'):
            if an in o.data.attributes: o.data.attributes.remove(o.data.attributes[an])
    for g in glass: g.name = 'cristal_' + g.name
    return res_objs, glass


def export(tag, objs, empties=None):
    sc = bpy.context.scene
    for nm, loc in (empties or {}).items():
        e = bpy.data.objects.new(nm, None); e.location = loc; sc.collection.objects.link(e); objs = objs + [e]
    _sel(objs)
    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs if o.type == 'MESH')
    bpy.ops.export_scene.gltf(filepath=OUT + tag + '.glb', export_format='GLB', use_selection=True, export_apply=True, export_materials='PLACEHOLDER', export_yup=True,
                              export_normals=True, export_tangents=False, export_texcoords=True, export_animations=False, export_extras=False)
    print('EXPORT', tag, 'tris', tris, os.path.getsize(OUT + tag + '.glb'))
    return tris


def lantern(loc, iron, glow, part=None, s=1.0, hang=False, w=1.3):
    """Farol de queroseno (de tormenta): depósito, globo encendido, guardas de alambre, chimenea y asa. loc = centro de la base (o el punto de cuelgue si hang)."""
    H = .27 * s; x, y, z = loc
    if hang: z = z - H - .035 * s
    k = dict(part=part, w=w)
    obs = []
    obs.append(lathe([(.0, 0), (.05 * s, 0), (.056 * s, .008 * s), (.056 * s, .04 * s), (.045 * s, .052 * s), (.024 * s, .058 * s), (.024 * s, .072 * s), (.03 * s, .076 * s), (.03 * s, .084 * s)], (x, y, z), mat=iron, n=18, name='farol_base', **k))
    if glow is not None: obs.append(lathe([(.027 * s, .084 * s), (.04 * s, .105 * s), (.046 * s, .135 * s), (.04 * s, .17 * s), (.026 * s, .192 * s)], (x, y, z), mat=glow, n=18, name='farol_globo', sharp=0, **k))
    obs.append(lathe([(.03 * s, .19 * s), (.032 * s, .2 * s), (.022 * s, .212 * s), (.022 * s, .228 * s), (.036 * s, .232 * s), (.03 * s, .246 * s), (.012 * s, .255 * s), (0, .256 * s)], (x, y, z), mat=iron, n=18, name='farol_tapa', **k))
    for sx in (-1, 1):
        obs.append(pipe([(x + sx * .05 * s, y, z + .045 * s), (x + sx * .066 * s, y, z + .06 * s), (x + sx * .066 * s, y, z + .2 * s), (x + sx * .03 * s, y, z + .222 * s)], .0055 * s, .02 * s, iron, n=6, fn=3, name='farol_tubo', **k))
    for zz in (.11, .16):
        obs.append(torus(.05 * s, .0022 * s, (x, y, z + zz * s), mat=iron, n=14, m=4, name='farol_guarda', **k))
    arc = [(x + .066 * s * math.cos(a), y, z + .2 * s + .09 * s * math.sin(a)) for a in [PI * i / 10 for i in range(11)]]
    obs.append(tube(arc, .003 * s, iron, n=5, name='farol_asa', **k))
    return obs


def bamboo(pts, r, mat, node=.26, n=10, off=.07, name='bambu', closed=False, **k):
    """Caña de bambú: tubo con nudos abultados cada «node» metros."""
    P = [Vector(p) for p in pts]; out = [P[0]]; rads = [1.0]; s = 0.0; nxt = off
    for i in range(len(P) - 1):
        a = P[i]; b = P[i + 1]; L_ = (b - a).length
        if L_ < 1e-6: continue
        d = (b - a) / L_
        while nxt < s + L_ - .03:
            t = nxt - s
            if t > .03:
                for dt, f in ((-.022, .97), (-.008, 1.1), (0, 1.16), (.008, 1.1), (.022, .97)):
                    out.append(a + d * (t + dt)); rads.append(f)
            nxt += node * (0.85 + 0.3 * random.random())
        out.append(b); rads.append(1.0); s += L_
    return tube(out, r, mat, n, closed=closed, rads=rads, name=name, **k)


def slab(pts, th, mat=None, bev=.004, name='panel', seg=1, **k):
    """Panel plano: polígono (puntos 3D coplanarios) con grosor th hacia su normal negativa."""
    P = [Vector(p) for p in pts]; nrm = Vector()
    for i in range(len(P)): nrm += (P[i] - P[0]).cross(P[(i + 1) % len(P)] - P[0])
    nrm.normalize()
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in P]; f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)], vec=-nrm * th)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if bev > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bev, th * .4), segments=seg, profile=.5, affect='EDGES')
    return bm_fin(bm, name, mat, **k)


def flame(loc, h, mat, part=None, name='llama', w=1.0):
    """Llama: gota alargada (el motor puede escalarla para que tiemble)."""
    pr = [(0, 0), (.32 * h, .12 * h), (.36 * h, .3 * h), (.26 * h, .55 * h), (.12 * h, .8 * h), (0, h)]
    return lathe(pr, loc, mat=mat, n=10, name=name, sharp=0, part=part, w=w)


def knobby(R_, wd, loc, sx, rubber, rim, part, spokes=6, knobs=18, w=.8):
    """Rueda todoterreno con tacos y llanta de radios. Eje en x. sx = lado (±1)."""
    x, y, z = loc; rr = R_ * .52
    pr = [(rr, -wd * .5), (R_ * .78, -wd * .5), (R_ * .93, -wd * .46), (R_ * .985, -wd * .34), (R_, -wd * .2), (R_, wd * .2), (R_ * .985, wd * .34), (R_ * .93, wd * .46), (R_ * .78, wd * .5), (rr, wd * .5)]
    lathe(pr, loc, (0, PI / 2, 0), rubber, n=30, name='neumatico', part=part, w=w)
    for kx in range(knobs):
        a = 2 * PI * kx / knobs
        for row, ww in ((-1, .16), (1, .16)):
            aa = a + (PI / knobs if row > 0 else 0)
            box(wd * .36, R_ * .16, R_ * .07, (x + row * wd * .24, y + (R_ + R_ * .02) * math.cos(aa), z + (R_ + R_ * .02) * math.sin(aa)), (aa - PI / 2, 0, row * .25), rubber, bev=.004, seg=1, name='taco', part=part, w=w * .7)
    # llanta
    lathe([(rr, -wd * .42), (rr * 1.04, -wd * .5), (rr * .93, -wd * .5), (rr * .9, -wd * .3), (rr * .9, wd * .3), (rr * .93, wd * .5), (rr * 1.04, wd * .5), (rr, wd * .42)], loc, (0, PI / 2, 0), rim, n=30, name='aro', part=part, w=w)
    xo = x + sx * wd * .22
    cyl(rr * .3, wd * .3, (xo, y, z), (0, PI / 2, 0), rim, n=14, bev=.006, name='buje', part=part, w=w)
    for kx in range(spokes):
        a = 2 * PI * kx / spokes
        box(wd * .12, rr * .26, rr * .72, (xo, y + rr * .58 * -math.sin(a), z + rr * .58 * math.cos(a)), (a, 0, 0), rim, bev=.008, name='radio', part=part, w=w)
    rivets([(xo + sx * wd * .15, y + rr * .16 * math.cos(a), z + rr * .16 * math.sin(a)) for a in [2 * PI * kk / 5 for kk in range(5)]], (sx, 0, 0), .012, rim, part=part)


def rail_bogie(y, acero, RZ=-1.25, top=-.92, w=.4):
    """Bogie de raíl: bastidor y cuatro ruedecillas con pestaña sobre los raíles (x = ±0,55)."""
    box(.8, .34, .05, (0, y, RZ + .22), mat=acero, bev=.008, name='bogie', w=w)
    for dy in (-.14, .14):
        cyl(.02, 1.16, (0, y + dy, RZ + .075), (0, PI / 2, 0), acero, n=10, name='eje_bogie', w=w * .8)
        for sx in (-1, 1):
            lathe([(0, -.04), (.05, -.04), (.092, -.035), (.094, -.02), (.075, -.014), (.075, .03), (.05, .034), (0, .04)], (sx * .55, y + dy, RZ + .075), (0, sx * PI / 2, 0), acero, n=18, name='ruedecilla', w=w)
    for sx in (-1, 1):
        box(.05, .36, .12, (sx * .47, y, RZ + .1), mat=acero, bev=.01, name='bogie_lado', w=w)
        h = top - (RZ + .22)
        if h > .02: box(.06, .08, h + .04, (sx * .3, y, RZ + .22 + h / 2), mat=acero, bev=.006, w=w * .7)
