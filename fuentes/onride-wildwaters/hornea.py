# Hornea un GLB con esqueleto en N fotogramas estáticos (sin esqueleto), suavizados y con color por vértice.
# uso: python3.13 hornea.py entrada.glb salida.glb CLIP NFOT SUBDIV [ESCALA_A_LARGO]
import bpy, sys, math
a = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
src, dst, clip, nf, sub = a[0], a[1], a[2], int(a[3]), int(a[4])
import json
OP = json.loads(a[5]) if len(a) > 5 else {}
COLS = OP.get('col', {})   # nombre de material -> [r,g,b] sRGB 0..1
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
arm = next((o for o in bpy.context.scene.objects if o.type == 'ARMATURE'), None)
act = None
if arm and clip != '-':
    for ac in bpy.data.actions:
        if clip.lower() in ac.name.lower(): act = ac; break
    if act:
        arm.animation_data_create(); arm.animation_data.action = act
        try:
            arm.animation_data.action_slot = act.slots[0]
        except Exception: pass
fr = act.frame_range if act else (0, 0)
dg = bpy.context.evaluated_depsgraph_get()
outs = []
for i in range(nf):
    f = fr[0] + (fr[1]-fr[0]) * i / max(1, nf) if act else 0
    bpy.context.scene.frame_set(int(f), subframe=f-int(f))
    dg = bpy.context.evaluated_depsgraph_get()
    parts = []
    for o in meshes:
        if not o.material_slots: continue
        ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev, depsgraph=dg)
        me.transform(o.matrix_world)
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        for p in me.polygons:
            m = o.material_slots[p.material_index].material
            c = (1,1,1,1)
            if m and m.use_nodes:
                bsdf = next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'), None)
                if bsdf: c = tuple(bsdf.inputs['Base Color'].default_value)
            if m and m.name in COLS: c = tuple([((x/255) if x > 1 else x) ** 2.2 for x in COLS[m.name]] + [1])
            for li in p.loop_indices: ca.data[li].color = c
        me.materials.clear()
        ob = bpy.data.objects.new(OP.get('nom','f') + '%d' % i, me); bpy.context.scene.collection.objects.link(ob); parts.append(ob)
    bpy.ops.object.select_all(action='DESELECT')
    for ob in parts: ob.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1: bpy.ops.object.join()
    ob = parts[0]; ob.name = OP.get('nom','f') + '%d' % i; ob.data.name = ob.name
    outs.append(ob)
for o in list(bpy.context.scene.objects):
    if o not in outs: bpy.data.objects.remove(o, do_unlink=True)
import mathutils
rz = math.radians(OP.get('rz', 0)); f0 = outs[0]
f0.data.transform(mathutils.Matrix.Rotation(rz, 4, 'Z'))
bb = [mathutils.Vector(v.co) for v in f0.data.vertices]
mn = mathutils.Vector([min(v[i] for v in bb) for i in range(3)]); mx = mathutils.Vector([max(v[i] for v in bb) for i in range(3)])
ce = (mn + mx) / 2; L = OP.get('largo'); k = L / (mx.y - mn.y) if L else 1
if OP.get('pies'): ce.z = mn.z
M = mathutils.Matrix.Scale(k, 4) @ mathutils.Matrix.Translation(-ce)
for ob in outs:
    if ob is not f0: ob.data.transform(mathutils.Matrix.Rotation(rz, 4, 'Z'))
    ob.data.transform(M)
for ob in outs:
    bpy.context.view_layer.objects.active = ob
    for p in ob.data.polygons: p.use_smooth = True
    import bmesh
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4 * max(ob.dimensions)); bm.to_mesh(ob.data); bm.free()
    if OP.get('dec'):
        m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = OP['dec']
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        bpy.ops.object.modifier_apply(modifier='d')
    if sub:
        m = ob.modifiers.new('s', 'SUBSURF'); m.levels = sub; m.render_levels = sub
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True)
        bpy.ops.object.modifier_apply(modifier='s')
    mat = bpy.data.materials.new('vc'); ob.data.materials.append(mat)
bpy.ops.export_scene.gltf(filepath=dst, export_format='GLB', export_animations=False, export_skins=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_attributes=True, export_materials='EXPORT')
for ob in outs:
    print(ob.name, len(ob.data.polygons), [round(x,2) for x in ob.dimensions])
