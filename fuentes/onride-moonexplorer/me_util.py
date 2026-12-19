"""MOON EXPLORER · utilidades de modelado por código para Blender (bpy 4.2+/5.x, sin interfaz).
   · Piezas: funciones que devuelven un bmesh con sus UV en METROS (caja, cil, torno, tubo, casco, prisma, placa...).
   · Grupo: junta las piezas de un conjunto en UNA malla por material (pocas llamadas de dibujo) bajo un vacío con nombre.
   · Materiales: tabla MATERIALES → Principled con texturas repetibles (me_texturas.py); la exportación glTF los respeta.
   Ejes de Blender: x = este, y = norte, z = arriba (en three.js queda x, z→y, −y→z)."""
import math
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler

MARCA = 'moonexplorer'
COLECCIONES = ('01_Terreno_Y_Cielo', '02_Aterrizaje_Y_Base', '03_Camaras_Y_POV', '04_Bloque_Viaje_Y_Rutas')
TEX = {}          # lo rellena moon_explorer.py con me_texturas.genera()
_MATS = {}

# nombre: (color, metal, rugosidad, textura, metros por loseta, fuerza del relieve, extras)
MATERIALES = {
    'oro':        ((.95, .62, .16), 1.0, .30, 'foil', .55, 1.0, {}),
    'kapton':     ((.80, .40, .10), 1.0, .36, 'foil', .45, 1.0, {}),
    'plata':      ((.80, .81, .83), 1.0, .32, 'foil', .6, .7, {}),
    'negro_foil': ((.035, .035, .04), .6, .42, 'foil', .5, .8, {}),
    'aluminio':   ((.74, .75, .77), 1.0, .38, 'cepillado', .6, .6, {}),
    'acero':      ((.52, .53, .55), 1.0, .32, 'cepillado', .4, .5, {}),
    'oscuro':     ((.06, .06, .065), .5, .5, 'fino', .5, .6, {}),
    'blanco':     ((.86, .86, .84), 0., .55, 'panel', 2.0, 1.0, {}),
    'blanco_liso': ((.88, .88, .86), 0., .5, 'fino', .7, .6, {}),
    'manta':      ((.84, .83, .80), 0., .8, 'manta', 1.0, 1.0, {}),
    'gris':       ((.36, .37, .38), .3, .55, 'panel', 2.0, 1.0, {}),
    'gris_claro': ((.58, .59, .60), .2, .5, 'fino', .6, .6, {}),
    'lima':       ((.55, .85, .10), 0., .5, 'fino', .6, .5, {}),
    'naranja':    ((.95, .38, .05), 0., .5, 'fino', .6, .5, {}),
    'amarillo':   ((.95, .72, .08), 0., .5, 'fino', .6, .5, {}),
    'rojo':       ((.75, .06, .05), 0., .5, 'fino', .6, .5, {}),
    'cian':       ((.10, .65, .80), 0., .45, 'fino', .6, .5, {}),
    'tela':       ((.92, .92, .90), 0., .85, 'tela', .12, 1.0, {'doble': True}),
    'goma':       ((.035, .035, .037), 0., .85, 'taco', .35, 1.0, {}),
    'malla':      ((.62, .63, .65), 1.0, .4, 'malla', .16, 1.0, {}),
    'celdas':     ((1., 1., 1.), .3, .22, 'celdas', 1.0, .6, {}),
    'suelo':      ((.27, .29, .33), .1, .45, 'suelo', 1.0, 1.0, {}),
    'pared':      ((.80, .81, .80), 0., .55, 'panel', 2.0, .8, {}),
    'regolito':   ((.33, .32, .30), 0., .95, 'regolito', 2.5, 1.0, {}),
    'hojas':      ((1., 1., 1.), 0., .5, 'hojas', 1.0, .8, {'doble': True}),
    'tierra':     ((.10, .07, .05), 0., .9, 'regolito', 1.0, .8, {}),
    'corteza':    ((.20, .12, .07), 0., .9, 'regolito', .45, 1.0, {}),
    'cristal':    ((.55, .75, .85), 0., .06, None, 1, 0, {'alfa': .22}),
    'cristal_verde': ((.50, .85, .62), 0., .08, None, 1, 0, {'alfa': .2}),
    'cristal_oscuro': ((.02, .03, .05), .9, .05, None, 1, 0, {}),
    'visor_oro':  ((.95, .68, .25), 1., .08, None, 1, 0, {}),
    'luz_blanca': ((1, 1, 1), 0., .4, None, 1, 0, {'emis': ((1., .97, .9), 4.)}),
    'luz_calida': ((1, .8, .5), 0., .4, None, 1, 0, {'emis': ((1., .72, .38), 4.)}),
    'luz_cultivo': ((1, .3, .9), 0., .4, None, 1, 0, {'emis': ((1., .22, .85), 5.)}),
    'luz_cian':   ((.2, .9, 1), 0., .4, None, 1, 0, {'emis': ((.15, .85, 1.), 4.)}),
    'luz_lima':   ((.6, 1, .1), 0., .4, None, 1, 0, {'emis': ((.55, 1., .1), 4.)}),
    'luz_roja':   ((1, .1, .05), 0., .4, None, 1, 0, {'emis': ((1., .08, .04), 4.)}),
    'luz_ambar':  ((1, .6, .05), 0., .4, None, 1, 0, {'emis': ((1., .55, .04), 4.)}),
    'pantalla':   ((.02, .05, .08), 0., .15, None, 1, 0, {'emis': ((.1, .55, .8), 1.6)}),
    'monitor':    ((1., 1., 1.), 0., .2, 'monitor', 1.0, 0, {}),                    # pantallas con contenido dibujado (4 por loseta); en el juego se pintan sin luz
    'visor_cristal': ((.75, .88, 1.), 0., .03, None, 1, 0, {'alfa': .05}),
    'capitone':   ((.33, .06, .07), 0., .62, 'manta', .5, 1.0, {}),
    'madera':     ((.30, .17, .08), 0., .6, 'cepillado', .35, .5, {}),
    'laton':      ((.85, .62, .26), 1.0, .3, 'cepillado', .3, .12, {}),
    'verde':      ((.22, .75, .18), 0., .5, 'fino', .6, .5, {}),
    'rosa':       ((.95, .35, .6), 0., .4, 'fino', .6, .5, {}),
}


# materiales que comparten textura y acabado se funden en UNO (menos llamadas de dibujo): el color de cada pieza va en el color de vértice
FAMILIA = {'oro': 'foil', 'kapton': 'foil', 'plata': 'foil', 'negro_foil': 'foil', 'aluminio': 'metal', 'acero': 'metal', 'laton': 'metal', 'verde': 'pintura', 'rosa': 'pintura', 'blanco': 'panel', 'gris': 'panel', 'pared': 'panel',
           'blanco_liso': 'pintura', 'gris_claro': 'pintura', 'oscuro': 'pintura', 'lima': 'pintura', 'naranja': 'pintura', 'amarillo': 'pintura', 'rojo': 'pintura', 'cian': 'pintura', 'tierra': 'pintura',
           'luz_blanca': 'luz', 'luz_calida': 'luz', 'luz_cultivo': 'luz', 'luz_cian': 'luz', 'luz_lima': 'luz', 'luz_roja': 'luz', 'luz_ambar': 'luz', 'pantalla': 'luz'}
MATERIALES.update({
    'foil':    ((1, 1, 1), 1.0, .33, 'foil', .5, 1.0, {}),
    'metal':   ((1, 1, 1), 1.0, .36, 'cepillado', .3, .12, {}),
    'panel':   ((1, 1, 1), 0., .55, 'panel', 2.0, 1.0, {}),
    'pintura': ((1, 1, 1), 0., .5, 'fino', .6, .6, {}),
    'luz':     ((1, 1, 1), 0., .4, None, 1, 0, {'emis': ((1., 1., 1.), 4.)}),
})


def tinte(nombre):
    """color de vértice de un material de familia (lineal). En las luces: el color emitido, a escala 1 = intensidad 4"""
    c, _, _, _, _, _, ex = MATERIALES[nombre]
    if 'emis' in ex:
        k = ex['emis'][1] / 4.
        return tuple(min(1., v * k) for v in ex['emis'][0])
    return c


def marca(d):
    d[MARCA] = 1
    return d


def limpia():
    """deja el archivo sin nada de una pasada anterior: se puede lanzar las veces que haga falta"""
    for n in COLECCIONES:
        c = bpy.data.collections.get(n)
        if c:
            for o in list(c.all_objects):
                bpy.data.objects.remove(o, do_unlink=True)
            for h in list(c.children_recursive):
                bpy.data.collections.remove(h)
            bpy.data.collections.remove(c)
    for bloque in (bpy.data.meshes, bpy.data.curves, bpy.data.cameras, bpy.data.lights, bpy.data.materials, bpy.data.images, bpy.data.node_groups):
        for d in list(bloque):
            if d.get(MARCA) or (d.users == 0 and bloque is not bpy.data.images):
                bloque.remove(d)
    _MATS.clear()
    col = {}
    for n in COLECCIONES:
        c = bpy.data.collections.new(n)
        bpy.context.scene.collection.children.link(c)
        col[n] = c
    return col


def mat(nombre):
    if nombre in _MATS:
        return _MATS[nombre]
    color, metal, rug, tex, tam, fuerza, ex = MATERIALES[nombre]
    m = marca(bpy.data.materials.new(nombre))
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rug
    m.diffuse_color = (*color, 1)
    if tex and TEX.get(tex):
        uv = nt.nodes.new('ShaderNodeTexCoord')
        mp = nt.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (1 / tam, 1 / tam, 1)
        nt.links.new(uv.outputs['UV'], mp.inputs['Vector'])
        t = TEX[tex]
        if t['color']:
            ic = nt.nodes.new('ShaderNodeTexImage')
            ic.image = marca(bpy.data.images.load(t['color'], check_existing=True))
            nt.links.new(mp.outputs['Vector'], ic.inputs['Vector'])
            mx = nt.nodes.new('ShaderNodeMix')
            mx.data_type = 'RGBA'
            mx.blend_type = 'MULTIPLY'
            mx.inputs['Factor'].default_value = 1
            nt.links.new(ic.outputs['Color'], mx.inputs['A'])
            mx.inputs['B'].default_value = (*color, 1)
            nt.links.new(mx.outputs['Result'], p.inputs['Base Color'])
        if fuerza > 0 and t.get('normal'):
            im = nt.nodes.new('ShaderNodeTexImage')
            im.image = marca(bpy.data.images.load(t['normal'], check_existing=True))
            im.image.colorspace_settings.name = 'Non-Color'
            nt.links.new(mp.outputs['Vector'], im.inputs['Vector'])
            nm = nt.nodes.new('ShaderNodeNormalMap')
            nm.inputs['Strength'].default_value = fuerza
            nt.links.new(im.outputs['Color'], nm.inputs['Color'])
            nt.links.new(nm.outputs['Normal'], p.inputs['Normal'])
    if tex and TEX.get(tex) and TEX[tex].get('rug'):
        ir = nt.nodes.new('ShaderNodeTexImage')
        ir.image = marca(bpy.data.images.load(TEX[tex]['rug'], check_existing=True))
        ir.image.colorspace_settings.name = 'Non-Color'
        nt.links.new(mp.outputs['Vector'], ir.inputs['Vector'])
        nt.links.new(ir.outputs['Color'], p.inputs['Roughness'])
        m['rug'] = rug
    if tex and TEX.get(tex) and TEX[tex].get('arm'):           # textura AO/rugosidad/metal (canales R/G/B), como la usa glTF
        ia = nt.nodes.new('ShaderNodeTexImage')
        ia.image = marca(bpy.data.images.load(TEX[tex]['arm'], check_existing=True))
        ia.image.colorspace_settings.name = 'Non-Color'
        nt.links.new(mp.outputs['Vector'], ia.inputs['Vector'])
        sp = nt.nodes.new('ShaderNodeSeparateColor')
        nt.links.new(ia.outputs['Color'], sp.inputs['Color'])
        nt.links.new(sp.outputs['Green'], p.inputs['Roughness'])
        nt.links.new(sp.outputs['Blue'], p.inputs['Metallic'])
    if 'emis' in ex:
        p.inputs['Emission Color'].default_value = (*ex['emis'][0], 1)
        p.inputs['Emission Strength'].default_value = ex['emis'][1]
    if 'alfa' in ex:
        p.inputs['Alpha'].default_value = ex['alfa']
        for a, v in (('blend_method', 'BLEND'), ('surface_render_method', 'BLENDED')):
            try:
                setattr(m, a, v)
            except Exception:
                pass
    m.use_backface_culling = not ex.get('doble', False) and 'alfa' not in ex
    _MATS[nombre] = m
    return m


# ---------------------------------------------------------------- UV en metros
def _uv(bm):
    return bm.loops.layers.uv.verify()


def uv_caja(bm, caras=None):
    """proyección por el eje dominante de la normal, en metros"""
    L = _uv(bm)
    for f in (caras or bm.faces):
        n = f.normal
        a = (abs(n.x), abs(n.y), abs(n.z))
        e = a.index(max(a))
        for l in f.loops:
            c = l.vert.co
            l[L].uv = (c.y, c.z) if e == 0 else ((c.x, c.z) if e == 1 else (c.x, c.y))
    return bm


# ---------------------------------------------------------------- piezas
def caja(sx, sy, sz, bisel=.012, seg=1):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    if bisel > 0:
        b = min(bisel, min(sx, sy, sz) * .45)
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=b, segments=seg, profile=.5, affect='EDGES')
    bm.normal_update()
    return uv_caja(bm)


def torno(perfil, seg=48, arco=None, cierre=None):
    """superficie de revolución alrededor de z. perfil = [(radio, z), ...] de abajo arriba por fuera. arco = (a0, a1) para un gajo"""
    if len({round(p[1], 6) for p in perfil}) == 1 and perfil[0][0] < perfil[-1][0]:
        perfil = perfil[::-1]                      # un disco o corona plana mira hacia arriba
    bm = bmesh.new()
    L = _uv(bm)
    a0, a1 = arco or (0, math.tau)
    n = seg if arco is None else seg + 1
    rmax = max(p[0] for p in perfil)
    largo = [0]
    for i in range(1, len(perfil)):
        largo.append(largo[-1] + math.hypot(perfil[i][0] - perfil[i - 1][0], perfil[i][1] - perfil[i - 1][1]))
    an = []
    for r, z in perfil:
        an.append([bm.verts.new((math.cos(a0 + (a1 - a0) * k / seg) * max(r, 1e-5), math.sin(a0 + (a1 - a0) * k / seg) * max(r, 1e-5), z)) for k in range(n)])
    for i in range(len(perfil) - 1):
        for k in range(seg):
            k2 = (k + 1) % n
            try:
                f = bm.faces.new((an[i][k], an[i][k2], an[i + 1][k2], an[i + 1][k]))
            except ValueError:
                continue
            f.smooth = True
            us = (k, k + 1, k + 1, k)
            vs = (largo[i], largo[i], largo[i + 1], largo[i + 1])
            for l, u, v in zip(f.loops, us, vs):
                l[L].uv = ((a1 - a0) * u / seg * rmax, v)
    if arco is not None and cierre is not None:
        # tapa cada extremo del gajo: el perfil más los puntos de `cierre` forman un polígono
        for k, a, s in ((0, a0, -1), (seg, a1, 1)):
            extra = [bm.verts.new((math.cos(a) * r, math.sin(a) * r, z)) for r, z in cierre]
            f = bm.faces.new([an[i][k] for i in range(len(perfil))] + extra)
            f.normal_update()
            if f.normal.dot(Vector((-math.sin(a) * s, math.cos(a) * s, 0))) < 0:
                f.normal_flip()
            for l in f.loops:
                l[L].uv = (math.hypot(l.vert.co.x, l.vert.co.y), l.vert.co.z)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bm.normal_update()
    return bm


def arcos(angs, da):
    """tramos de muro (a0, a1) que quedan entre unas puertas que ocupan ±da alrededor de cada ángulo"""
    if not angs:
        return [(0., math.tau)]
    angs = sorted(a % math.tau for a in angs)
    o = []
    for i, a in enumerate(angs):
        sig = angs[(i + 1) % len(angs)] + (math.tau if i == len(angs) - 1 else 0)
        if sig - da - (a + da) > .03:
            o.append((a + da, sig - da))
    return o


def cil(r, h, seg=32, r2=None, tapas=True, bisel=0.):
    """cilindro o cono de z = 0 a z = h (con tapas y canto matado opcional)"""
    r2 = r if r2 is None else r2
    p = []
    if tapas:
        p.append((0, 0))
        if bisel > 0:
            p += [(r - bisel, 0), (r, bisel), (r2, h - bisel), (r2 - bisel, h)]
        else:
            p += [(r, 0), (r, 0), (r2, h), (r2, h)]
        p.append((0, h))
    else:
        p = [(r, 0), (r2, h)]
    bm = torno(p, seg) if not tapas or bisel > 0 else _cil_vivo(r, r2, h, seg)
    return bm


def _cil_vivo(r, r2, h, seg):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=max(r, 1e-5), radius2=max(r2, 1e-5), depth=h)
    bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts)
    L = _uv(bm)
    for f in bm.faces:
        if abs(f.normal.z) > .9:
            for l in f.loops:
                l[L].uv = (l.vert.co.x, l.vert.co.y)
        else:
            f.smooth = True
            for l in f.loops:
                c = l.vert.co
                a = math.atan2(c.y, c.x)
                if a < 0 and any(math.atan2(q.vert.co.y, q.vert.co.x) > 2 for q in f.loops):
                    a += math.tau
                l[L].uv = (a * max(r, r2), c.z)
    return bm


def esfera(r, seg=32, an=16, lat0=-90, lat1=90, ez=1.):
    """esfera o casquete (latitudes en grados), achatable con ez"""
    p = [(math.cos(math.radians(lat0 + (lat1 - lat0) * i / an)) * r, math.sin(math.radians(lat0 + (lat1 - lat0) * i / an)) * r * ez) for i in range(an + 1)]
    return torno(p, seg)


def tubo(pts, r, seg=10, tapas=True, cerrado=False):
    """tubo a lo largo de una línea de puntos. r = radio o lista de radios"""
    pts = [Vector(p) for p in pts]
    n = len(pts)
    rs = r if isinstance(r, (list, tuple)) else [r] * n
    bm = bmesh.new()
    L = _uv(bm)
    tg = []
    for i in range(n):
        a = pts[i - 1] if (i > 0 or cerrado) else pts[i]
        b = pts[(i + 1) % n] if (i < n - 1 or cerrado) else pts[i]
        t = (b - a)
        tg.append(t.normalized() if t.length > 1e-9 else Vector((0, 0, 1)))
    up = Vector((0, 0, 1)) if abs(tg[0].z) < .9 else Vector((1, 0, 0))
    nx = tg[0].cross(up).normalized()
    an, largo, d = [], [], 0
    for i in range(n):
        if i:
            d += (pts[i] - pts[i - 1]).length
            nx = (nx - tg[i] * nx.dot(tg[i]))
            nx = nx.normalized() if nx.length > 1e-6 else tg[i].orthogonal().normalized()
        ny = tg[i].cross(nx)
        largo.append(d)
        an.append([bm.verts.new(pts[i] + (nx * math.cos(math.tau * k / seg) + ny * math.sin(math.tau * k / seg)) * rs[i]) for k in range(seg)])
    m = n if cerrado else n - 1
    for i in range(m):
        j = (i + 1) % n
        for k in range(seg):
            k2 = (k + 1) % seg
            f = bm.faces.new((an[i][k], an[i][k2], an[j][k2], an[j][k]))
            f.smooth = True
            lj = largo[j] if j else d + (pts[0] - pts[-1]).length
            for l, u, v in zip(f.loops, (k, k + 1, k + 1, k), (largo[i], largo[i], lj, lj)):
                l[L].uv = (u / seg * math.tau * rs[i], v)
    if tapas and not cerrado:
        for q, inv in ((an[0], True), (an[-1], False)):
            f = bm.faces.new(q[::-1] if inv else q)
            for l in f.loops:
                l[L].uv = (l.vert.co.x, l.vert.co.y)
    bm.normal_update()
    return bm


def barra(a, b, r, seg=8):
    return tubo([a, b], r, seg)


def casco(pts):
    """envolvente convexa de unos puntos (cuerpos facetados)"""
    bm = bmesh.new()
    for p in pts:
        bm.verts.new(p)
    r = bmesh.ops.convex_hull(bm, input=bm.verts)
    sobra = [v for v in bm.verts if not v.link_faces]
    if sobra:
        bmesh.ops.delete(bm, geom=sobra, context='VERTS')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()
    return uv_caja(bm)


def prisma(poli, h, bisel=0., z0=0.):
    """polígono 2D (antihorario) levantado de z0 a z0 + h"""
    bm = bmesh.new()
    f = bm.faces.new([bm.verts.new((x, y, z0)) for x, y in poli])
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, h), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bisel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bisel, segments=2, profile=.5, affect='EDGES')
    bm.normal_update()
    return uv_caja(bm)


def poligono(n, r, giro=0.):
    return [(math.cos(giro + math.tau * k / n) * r, math.sin(giro + math.tau * k / n) * r) for k in range(n)]


def placa(w, h, uv01=False, nx=1, ny=1):
    """rectángulo en el plano xy mirando a +z (uv en metros o de 0 a 1)"""
    bm = bmesh.new()
    L = _uv(bm)
    V = [[bm.verts.new((-w / 2 + w * i / nx, -h / 2 + h * j / ny, 0)) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]))
            f.smooth = True
            for l in f.loops:
                c = l.vert.co
                l[L].uv = ((c.x / w + .5, c.y / h + .5) if uv01 else (c.x, c.y))
    bm.normal_update()
    return bm


def monitor(w, h, k=0):
    """pantalla con contenido: rectángulo que mira a +z con las uv en el cuadrante k (0…3) de la textura `monitor`"""
    bm = placa(w, h, uv01=True)
    L = _uv(bm)
    for f in bm.faces:
        for l in f.loops:
            l[L].uv = ((l[L].uv.x * .96 + .02 + k % 2) / 2, (l[L].uv.y * .96 + .02 + k // 2) / 2)
    return bm


def butaca(g, m, tap='cian', cuerpo='blanco_liso', pie=True, alto=0.):
    """butaca envolvente (diseño propio): asiento mullido, respaldo curvo con cabecero, brazos y pie central. Origen en el suelo; quien se sienta mira a +y"""
    R = math.radians
    z = alto
    g.pon(caja(.56, .54, .07, .03, 2), cuerpo, m=m @ M((0, .02, z + .41)))
    g.pon(caja(.5, .48, .13, .055, 2), tap, m=m @ M((0, .03, z + .5)))
    g.pon(torno([(.33, .4), (.365, .44), (.365, 1.0), (.34, 1.1), (.3, 1.1), (.3, .44)], 14, arco=(R(205), R(335)), cierre=[]), cuerpo, m=m @ M((0, .13, z)))
    g.pon(torno([(.3, .5), (.275, .56), (.275, .98), (.3, 1.04)], 12, arco=(R(214), R(326))), tap, m=m @ M((0, .13, z)), gira_caras=True)
    g.pon(caja(.27, .1, .2, .045, 2), tap, m=m @ M((0, -.19, z + 1.2), (-8, 0, 0)))
    g.pon(barra((0, -.23, z + 1.0), (0, -.22, z + 1.14), .03, 8), 'acero', m=m)
    for s in (-1, 1):
        g.pon(tubo([(s * .31, -.12, z + .5), (s * .32, -.1, z + .68), (s * .32, .22, z + .7)], .032, 8), 'gris', m=m)
        g.pon(caja(.075, .3, .035, .015, 2), tap, m=m @ M((s * .32, .08, z + .735)))
    if pie:
        g.pon(cil(.05, .38, 10), 'acero', m=m @ M((0, 0, z)))
        g.pon(torno([(.27, 0), (.27, .02), (.22, .045), (.07, .06), (.07, 0)][::-1], 20), 'gris', m=m @ M((0, 0, z)))


def malla(verts, caras, liso=True):
    bm = bmesh.new()
    V = [bm.verts.new(v) for v in verts]
    for c in caras:
        try:
            f = bm.faces.new([V[i] for i in c])
            f.smooth = liso
        except ValueError:
            pass
    bm.normal_update()
    return uv_caja(bm)


def geodesica(r, sub=2, z_min=0., ez=1.):
    """cúpula geodésica: devuelve (aristas [(a, b)], caras [[p, p, p]]) de la parte con z ≥ z_min"""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(31.717), 3, 'X'), verts=bm.verts)
    fuera = [v for v in bm.verts if v.co.z < z_min - 1e-4]
    bmesh.ops.delete(bm, geom=fuera, context='VERTS')
    for v in bm.verts:
        v.co.z *= ez
    ar = [(e.verts[0].co.copy(), e.verts[1].co.copy()) for e in bm.edges]
    ca = [[l.vert.co.copy() for l in f.loops] for f in bm.faces]
    bm.free()
    return ar, ca


def M(loc=(0, 0, 0), rot=(0, 0, 0), esc=(1, 1, 1)):
    """matriz: escala, giro (grados, XYZ) y posición"""
    e = esc if isinstance(esc, (tuple, list)) else (esc, esc, esc)
    return Matrix.Translation(loc) @ Euler([math.radians(a) for a in rot], 'XYZ').to_matrix().to_4x4() @ Matrix.Diagonal((*e, 1))


def hacia(a, b):
    """matriz que lleva el eje z de la pieza de a hacia b (para piezas hechas a lo largo de z)"""
    a, b = Vector(a), Vector(b)
    d = (b - a).normalized()
    q = Vector((0, 0, 1)).rotation_difference(d)
    return Matrix.Translation(a) @ q.to_matrix().to_4x4()


# ---------------------------------------------------------------- grupos
class Grupo:
    """conjunto con nombre: un vacío y, colgando de él, una malla por material. Los subgrupos son piezas que se mueven por separado."""

    def __init__(self, nombre, col, loc=(0, 0, 0), rot_z=0., padre=None):
        self.nombre, self.col, self.bms, self.hijos = nombre, col, {}, []
        o = bpy.data.objects.new(nombre, None)
        o.empty_display_size = .5
        o.location = loc
        o.rotation_euler = (0, 0, math.radians(rot_z))
        col.objects.link(o)
        if padre:
            o.parent = padre.obj
            padre.hijos.append(self)
        self.obj = o

    def sub(self, nombre, loc=(0, 0, 0), rot_z=0.):
        return Grupo(nombre, self.col, loc, rot_z, self)

    def pon(self, bm, material, loc=None, rot=None, esc=None, m=None, gira_caras=False):
        """añade una pieza (y la consume). m = matriz completa; si no, loc/rot/esc"""
        if m is None:
            m = M(loc or (0, 0, 0), rot or (0, 0, 0), esc or (1, 1, 1))
        bmesh.ops.transform(bm, matrix=m, verts=bm.verts)
        if m.determinant() < 0 or gira_caras:
            bmesh.ops.reverse_faces(bm, faces=bm.faces)
        fam = FAMILIA.get(material)
        if fam:
            lc = bm.loops.layers.float_color.verify()
            c = (*tinte(material), 1.)
            for f in bm.faces:
                for l in f.loops:
                    l[lc] = c
            material = fam
        dst = self.bms.get(material)
        if dst is None:
            dst = self.bms[material] = bmesh.new()
            dst.loops.layers.uv.verify()
            if fam:
                dst.loops.layers.float_color.verify()
        tmp = bpy.data.meshes.new('tmp')
        bm.to_mesh(tmp)
        bm.free()
        dst.from_mesh(tmp)
        bpy.data.meshes.remove(tmp)
        return self

    def vacio(self, nombre, loc, rot=(0, 0, 0)):
        """punto con nombre (anclajes que lee el juego)"""
        o = bpy.data.objects.new(nombre, None)
        o.empty_display_size = .2
        o.empty_display_type = 'ARROWS'
        o.location = loc
        o.rotation_euler = [math.radians(a) for a in rot]
        o.parent = self.obj
        self.col.objects.link(o)
        return o

    def cierra(self, angulo=42.):
        """convierte lo acumulado en objetos de Blender. Devuelve el número de triángulos"""
        tris = 0
        for material, bm in self.bms.items():
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5)
            me = marca(bpy.data.meshes.new(self.nombre + '__' + material))
            bm.to_mesh(me)
            tris += sum(len(f.verts) - 2 for f in bm.faces)
            bm.free()
            me.materials.append(mat(material))
            if len(me.color_attributes):
                me.color_attributes.active_color = me.color_attributes[0]
                me.color_attributes.render_color_index = 0
            if MATERIALES[material][3] != 'plano':
                me.shade_smooth()
                try:
                    me.set_sharp_from_angle(angle=math.radians(179. if material == 'hojas' else angulo))      # las hojas, lisas del todo: con aristas vivas parecían papiroflexia
                except Exception:
                    pass
            o = bpy.data.objects.new(self.nombre + '__' + material, me)
            o.parent = self.obj
            self.col.objects.link(o)
        self.bms = {}
        for h in self.hijos:
            tris += h.cierra(angulo)
        return tris
