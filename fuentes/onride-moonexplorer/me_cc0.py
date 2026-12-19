"""MOON EXPLORER · modelos reales de dominio público (CC0, Poly Haven; ver cc0/CREDITOS.md).
Cada modelo se importa una vez, se reduce a los triángulos pedidos y se devuelve como pieza (bmesh) con su material propio,
para colocarlo con Grupo.pon igual que cualquier pieza hecha por guion."""
import os
import glob
import bpy
import bmesh
from mathutils import Vector, Matrix
from PIL import Image
import me_util as U

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cc0', 'modelos')
TEXDIR = None            # lo pone moon_explorer.py (carpeta de texturas de la salida)
_MALLAS = {}             # (nombre, parte, tris) -> ([(malla, clave de material)], (alto, ancho, fondo))


def hay(nombre):
    return bool(glob.glob(os.path.join(DIR, nombre, '*.gltf')))


def _imagen(nodo_mat):
    """ruta de la imagen de color del material importado"""
    for n in nodo_mat.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image and '_diff_' in os.path.basename(n.image.filepath):
            return bpy.path.abspath(n.image.filepath)
    for n in nodo_mat.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image:
            return bpy.path.abspath(n.image.filepath)
    return None


GRISES = ('cc0_moon_rock_01', 'cc0_moon_rock_03', 'cc0_moon_rock_05')
GAN = {'cc0_moon_rock_01': 1.5, 'cc0_moon_rock_03': 1.5, 'cc0_moon_rock_05': 1.5, 'cc0_Sofa_01': 2.1, 'cc0_dutch_ship_medium_hull': 1.9, 'cc0_dutch_ship_medium_rigging': 2.2, 'cc0_dutch_ship_medium_sails': 1.3}     # texturas de color muy oscuras: se aclaran


def _reduce(ruta, px, nombre, gan=1.):
    if not ruta or not os.path.isfile(ruta):
        return None
    os.makedirs(TEXDIR, exist_ok=True)
    o = os.path.join(TEXDIR, nombre + '.png')
    if not os.path.isfile(o):
        im = Image.open(ruta).convert('RGB').resize((px, px), Image.LANCZOS)
        if nombre[:-2] in GRISES:                     # piedra lunar: casi sin color, como el regolito que la rodea
            from PIL import ImageEnhance
            im = ImageEnhance.Color(im).enhance(.2)
        if gan != 1.:
            im = im.point(lambda v: min(255, int(255 * (v / 255) ** (1 / gan ** .8) + .5)))
        im.save(o)
    return o


def _material(m, px, doble):
    clave = 'cc0_' + m.name.split('.')[0]
    if clave in U.MATERIALES:
        return clave
    dif = _imagen(m)
    t = {'color': _reduce(dif, px, clave + '_c', GAN.get(clave, 1.)), 'normal': None}
    if dif:
        t['normal'] = _reduce(dif.replace('_diff_', '_nor_gl_'), px, clave + '_n')
        for suf, k in (('_arm_', 'arm'), ('_rough_', 'rug')):
            r = _reduce(dif.replace('_diff_', suf), px, clave + '_' + k[0])
            if r:
                t[k] = r
                break
    U.TEX[clave] = t
    U.MATERIALES[clave] = ((1., 1., 1.), 0., .6, clave, 1.0, 1.0 if t['normal'] else 0., {'doble': True} if doble else {})
    return clave


def _carga(nombre, parte, tris, px, doble):
    k = (nombre, str(parte), tris)
    if k in _MALLAS:
        return _MALLAS[k]
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=glob.glob(os.path.join(DIR, nombre, '*.gltf'))[0])
    nuevos = [o for o in bpy.data.objects if o not in antes]
    for o in nuevos:
        if not o.users_collection:
            bpy.context.scene.collection.objects.link(o)
    obs = sorted([o for o in nuevos if o.type == 'MESH'], key=lambda o: (round(o.matrix_world.translation.x, 2), o.name))
    if parte is not None:
        obs = [obs[i] for i in ([parte] if isinstance(parte, int) else parte)]
    total = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in obs)
    mn, mx = Vector((1e9,) * 3), Vector((-1e9,) * 3)          # caja común: centro en x/y, base en z = 0
    for o in obs:
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            for i in range(3):
                mn[i] = min(mn[i], w[i])
                mx[i] = max(mx[i], w[i])
    base = Matrix.Translation((-(mn.x + mx.x) / 2, -(mn.y + mx.y) / 2, -mn.z))
    if tris and total > tris:
        for o in obs:
            o.modifiers.new('red', 'DECIMATE').ratio = max(.02, tris / total)
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    out = []
    for o in obs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        me.transform(base @ o.matrix_world)
        U.marca(me)
        out.append((me, _material(o.data.materials[0], px, doble) if o.data.materials else 'gris_claro'))
    for o in nuevos:
        bpy.data.objects.remove(o, do_unlink=True)
    _MALLAS[k] = (out, (mx.z - mn.z, mx.x - mn.x, mx.y - mn.y))
    return _MALLAS[k]


def medidas(nombre, parte=None, tris=None, px=512, doble=False):
    """(alto, ancho, fondo) del modelo tal como viene"""
    return _carga(nombre, parte, tris, px, doble)[1]


def pon(g, nombre, m=None, loc=(0, 0, 0), rot_z=0., alto=None, esc=None, parte=None, tris=None, px=512, doble=False):
    """coloca el modelo `nombre` en el grupo g. alto = altura final en metros (escala uniforme); esc = factor directo.
       parte = índice(s) de objeto dentro del archivo (los hay con varias variantes en fila); tris = tope de triángulos."""
    if not hay(nombre):
        return False
    piezas, (h, _, _) = _carga(nombre, parte, tris, px, doble)
    e = esc if esc is not None else (alto / h if alto else 1.)
    if m is None:
        m = Matrix.Translation(loc) @ Matrix.Rotation(rot_z, 4, 'Z')
    m = m @ Matrix.Scale(e, 4)
    for me, clave in piezas:
        bm = bmesh.new()
        L = bm.loops.layers.uv.verify()              # la capa UV con el nombre por defecto del guion (si no, se exportaría como segunda UV)
        bm.from_mesh(me)
        otras = [c for c in bm.loops.layers.uv.values() if c.name != L.name]
        for f in bm.faces:
            f.smooth = True
            if otras:
                for l in f.loops:
                    l[L].uv = l[otras[0]].uv
        for c in otras:
            bm.loops.layers.uv.remove(c)
        g.pon(bm, clave, m=m)
    return True
