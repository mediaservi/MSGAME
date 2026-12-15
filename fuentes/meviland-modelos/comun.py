# MEVILAND · modelos Blender (bpy 5.x, sin interfaz). Materiales PBR sencillos que se exportan tal cual a glTF.
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'onride-vehiculos'))
import bpy, bmesh
from mathutils import Vector
import lib
from lib import box, cyl, sphere, torus, lathe, mk, bm_fin, place, PI, OBJS

OUT = os.environ.get('MEV_OUT', '/home/user/mev3d/out/')
lib.OUT = OUT
_pm = {}

def pm(name, color, rough=.5, metal=0.0, emit=None, estr=1.0, alpha=1.0, coat=0.0):
    """Material Principled puro (sin nodos extra) para exportar a glTF."""
    if name in _pm: return _pm[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = (*color, 1); bs.inputs['Roughness'].default_value = rough; bs.inputs['Metallic'].default_value = metal
    if emit: bs.inputs['Emission Color'].default_value = (*emit, 1); bs.inputs['Emission Strength'].default_value = estr
    if alpha < 1: bs.inputs['Alpha'].default_value = alpha; m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
    if coat: bs.inputs['Coat Weight'].default_value = coat
    _pm[name] = m
    return m

def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c)

def boolean_cut(ob, cutter, op='DIFFERENCE'):
    md = ob.modifiers.new('b', 'BOOLEAN'); md.operation = op; md.object = cutter; md.solver = 'EXACT'
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True)
    bpy.ops.object.modifier_apply(modifier='b')
    bpy.data.objects.remove(cutter)

def smooth_sub(ob, lv=1):
    md = ob.modifiers.new('s', 'SUBSURF'); md.levels = lv; md.render_levels = lv
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.modifier_apply(modifier='s')

def empty(name, loc):
    e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e); e.location = loc; return e

def export_glb(tag, empties=()):
    bpy.ops.object.select_all(action='DESELECT')
    objs = [o for o in bpy.context.scene.objects if o.type in ('MESH', 'EMPTY')]
    for o in objs: o.select_set(True)
    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs if o.type == 'MESH')
    bpy.ops.export_scene.gltf(filepath=OUT + tag + '.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True,
                              export_normals=True, export_texcoords=False, export_animations=False, export_extras=False)
    print('EXPORT', tag, 'tris', tris, os.path.getsize(OUT + tag + '.glb'))

def preview(tag, cams, samples=48, res=(960, 720)):
    lib.setup_world.__globals__  # noqa
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.75, .8, .9, 1); bg.inputs[1].default_value = 1.1
    for name, loc, look, lens in cams:
        lib.render(OUT + tag + '_' + name + '.jpg', loc, look, lens, res, samples)
