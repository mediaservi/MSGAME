"""DINO SKY · biblioteca común de Blender (bpy 5.x, sin interfaz). Formas orgánicas con modificador Skin + Subsurf,
colores por vértice (sin texturas externas), pesos por proximidad a los huesos y exportación glTF.
Convenio: Blender x derecha, y adelante, z arriba (en three.js queda (x, z, -y): el modelo mira hacia -z)."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix

def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def rgb(h):
    r, g, b = ((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255
    f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return (f(r), f(g), f(b), 1)

def mat_vcol(nombre, rough=.55, spec=.25, sss=0.0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    n = m.node_tree.nodes; l = m.node_tree.links
    for x in list(n): n.remove(x)
    out = n.new('ShaderNodeOutputMaterial'); bsdf = n.new('ShaderNodeBsdfPrincipled')
    at = n.new('ShaderNodeAttribute'); at.attribute_name = 'Color'
    l.new(at.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = rough
    try: bsdf.inputs['Specular IOR Level'].default_value = spec
    except Exception: pass
    if sss:
        try: bsdf.inputs['Subsurface Weight'].default_value = sss
        except Exception: pass
    l.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    return m

def mat_plana(nombre, color, rough=.5, metal=0.0, emis=None):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = rgb(color); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emis is not None:
        b.inputs['Emission Color'].default_value = rgb(emis); b.inputs['Emission Strength'].default_value = 2.0
    return m

def piel(puntos, aristas, nombre, mat, sub=2, simetria_x=False, rs=1.0):
    """puntos: [(x,y,z,rx,ry)], aristas: [(i,j)]. Malla orgánica con Skin + Subsurf aplicados."""
    me = bpy.data.meshes.new(nombre); ob = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(ob)
    bm = bmesh.new(); sk = bm.verts.layers.skin.verify()
    vs = [bm.verts.new((p[0], p[1], p[2])) for p in puntos]
    for a, b in aristas: bm.edges.new((vs[a], vs[b]))
    for v, p in zip(vs, puntos):
        v[sk].radius = (p[3] * rs, p[4] * rs)
    bm.verts.ensure_lookup_table(); vs[0][sk].use_root = True
    bm.to_mesh(me); bm.free()
    md = ob.modifiers.new('sk', 'SKIN'); md.use_smooth_shade = True; md.branch_smoothing = 0.9
    ms = ob.modifiers.new('ss', 'SUBSURF'); ms.levels = sub; ms.render_levels = sub
    if simetria_x:
        mi = ob.modifiers.new('mi', 'MIRROR'); mi.use_axis[0] = True; mi.use_clip = True; mi.use_mirror_merge = True
        ob.modifiers.move(len(ob.modifiers) - 1, 1)
    aplica(ob)
    ob.data.materials.append(mat)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True); bpy.ops.object.shade_smooth(); ob.select_set(False)
    return ob

def aplica(ob):
    bpy.context.view_layer.objects.active = ob
    for md in list(ob.modifiers):
        try: bpy.ops.object.modifier_apply(modifier=md.name)
        except Exception as e: print('mod', md.name, e)

def pinta(ob, fn):
    """fn(pos_mundo, normal_mundo, i) -> (r,g,b) en hexadecimal sRGB (int). Color por vértice (atributo 'Color')."""
    me = ob.data
    if 'Color' in me.color_attributes: me.color_attributes.remove(me.color_attributes['Color'])
    ca = me.color_attributes.new('Color', 'BYTE_COLOR', 'CORNER')
    mw = ob.matrix_world
    me.calc_loop_triangles()
    for li, lo in enumerate(me.loops):
        v = me.vertices[lo.vertex_index]
        ca.data[li].color = rgb(fn(mw @ v.co, (mw.to_3x3() @ v.normal).normalized(), lo.vertex_index))

def mezcla(c1, c2, t):
    t = max(0, min(1, t))
    a = [(c1 >> 16) & 255, (c1 >> 8) & 255, c1 & 255]; b = [(c2 >> 16) & 255, (c2 >> 8) & 255, c2 & 255]
    r = [int(a[i] + (b[i] - a[i]) * t) for i in range(3)]
    return (r[0] << 16) | (r[1] << 8) | r[2]

def ruido(x, y, z, s=1.0, seed=0):
    from mathutils import noise
    return noise.noise(Vector((x * s + seed, y * s, z * s))) * .5 + .5

def dist_seg(p, a, b):
    ab = b - a; t = max(0, min(1, (p - a).dot(ab) / max(ab.length_squared, 1e-9)))
    return (p - (a + ab * t)).length, t

def pesos(ob, huesos, k=2, pot=3.0):
    """huesos: {nombre: (cabeza, cola)} en espacio objeto. Reparte pesos por proximidad (los k huesos más cercanos)."""
    for nom in huesos:
        if nom not in ob.vertex_groups: ob.vertex_groups.new(name=nom)
    for v in ob.data.vertices:
        ds = sorted(((dist_seg(v.co, Vector(a), Vector(b))[0], n) for n, (a, b) in huesos.items()))[:k]
        ws = [1.0 / (d + 0.02) ** pot for d, n in ds]; s = sum(ws)
        for (d, n), w in zip(ds, ws): ob.vertex_groups[n].add([v.index], w / s, 'REPLACE')

def une(obs, nombre):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.join(); r = bpy.context.view_layer.objects.active; r.name = nombre; r.data.name = nombre
    return r

def exporta(ruta, solo_sel=False):
    bpy.ops.export_scene.gltf(filepath=ruta, export_format='GLB', export_apply=False, export_yup=True, export_skins=True,
        export_animations=False, export_cameras=False, export_lights=False, export_extras=False, use_selection=solo_sel,
        export_vertex_color='ACTIVE' if hasattr(bpy.types, 'x') else 'MATERIAL', export_active_vertex_color_when_no_material=True)

def vista(ruta, ancho=900, alto=560, cam=((9, -9, 5), (0, 0.4, 0.8)), muestras=24, sol=(4, 3, 7)):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = muestras; sc.cycles.device = 'CPU'
    sc.render.resolution_x = ancho; sc.render.resolution_y = alto
    sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = ruta
    try: sc.cycles.use_denoising = False
    except Exception: pass
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .78, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.1; sc.world = w
    ld = bpy.data.lights.new('sol', 'SUN'); ld.energy = 3.2; lo = bpy.data.objects.new('sol', ld); bpy.context.collection.objects.link(lo); lo.location = sol; lo.rotation_euler = (math.radians(50), 0, math.radians(35))
    cd = bpy.data.cameras.new('c'); cd.lens = 40; co = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(co)
    co.location = cam[0]; d = Vector(cam[1]) - Vector(cam[0]); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); sc.camera = co
    bpy.ops.render.render(write_still=True)
