# Vista previa de un GLB ya exportado (lo que ve el motor: color de atlas x color de vértice + emisivo, sin luces). Las caras al revés salen en magenta.
import bpy, math, sys, os
from mathutils import Vector, Matrix


def prepara(glb, fondo=(.012, .018, .05)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 5; sc.cycles.use_denoising = False
    sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = False
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (*fondo, 1); bg.inputs[1].default_value = 1.0
    bpy.ops.import_scene.gltf(filepath=glb)
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    imgs = {i.name: i for i in bpy.data.images}
    ic = next((i for n, i in imgs.items() if 'color' in n.lower() or n.startswith('atlas_color')), None)
    ie = next((i for n, i in imgs.items() if 'emis' in n.lower()), None)
    m = bpy.data.materials.new('pv'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links
    for n in list(N): N.remove(n)
    out = N.new('ShaderNodeOutputMaterial'); em = N.new('ShaderNodeEmission')
    t1 = N.new('ShaderNodeTexImage'); t1.image = ic; t2 = N.new('ShaderNodeTexImage'); t2.image = ie
    vc = N.new('ShaderNodeVertexColor'); vc.layer_name = meshes[0].data.color_attributes[0].name if meshes[0].data.color_attributes else ''
    mu = N.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1
    ad = N.new('ShaderNodeMix'); ad.data_type = 'RGBA'; ad.blend_type = 'ADD'; ad.inputs[0].default_value = 1
    L.new(t1.outputs[0], mu.inputs[6]); L.new(vc.outputs[0], mu.inputs[7]); L.new(mu.outputs[2], ad.inputs[6]); L.new(t2.outputs[0], ad.inputs[7])
    ge = N.new('ShaderNodeNewGeometry'); mb = N.new('ShaderNodeMix'); mb.data_type = 'RGBA'
    L.new(ge.outputs['Backfacing'], mb.inputs[0]); L.new(ad.outputs[2], mb.inputs[6]); mb.inputs[7].default_value = (1, 0, 1, 1)
    L.new(mb.outputs[2], em.inputs[0]); L.new(em.outputs[0], out.inputs[0])
    for o in meshes:
        o.data.materials.clear(); o.data.materials.append(m)
    # suelo oscuro
    bpy.ops.mesh.primitive_plane_add(size=4000); pl = bpy.context.object
    pm = bpy.data.materials.new('suelo'); pm.use_nodes = True; N2 = pm.node_tree.nodes
    for n in list(N2): N2.remove(n)
    o2 = N2.new('ShaderNodeOutputMaterial'); e2 = N2.new('ShaderNodeEmission'); e2.inputs[0].default_value = (.02, .03, .07, 1); pm.node_tree.links.new(e2.outputs[0], o2.inputs[0])
    pl.data.materials.append(pm); pl.location.z = -0.05
    return meshes


def bbox(meshes):
    pts = []
    for o in meshes:
        for c in o.bound_box: pts.append(o.matrix_world @ Vector(c))
    mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))); mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return mn, mx, pts


def vista(meshes, path, az, el, res=(480, 360), lens=35, tgt_frac=.45, marg=1.08):
    sc = bpy.context.scene; mn, mx, pts = bbox(meshes)
    c = (mn + mx) / 2; c.z = mn.z + (mx.z - mn.z) * tgt_frac
    cam = bpy.data.objects.get('cam') or bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    if 'cam' not in [o.name for o in sc.collection.objects]: sc.collection.objects.link(cam)
    cam.data.lens = lens; cam.data.clip_end = 5000; sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.filepath = path
    ta = math.radians(az); te = math.radians(el); d = Vector((math.sin(ta) * math.cos(te), -math.cos(ta) * math.cos(te), math.sin(te)))
    hf = 2 * math.atan(18 / lens); vf = 2 * math.atan(math.tan(hf / 2) * res[1] / res[0])
    dist = max(mx - mn) * 1.5
    for _ in range(6):
        cam.location = c + d * dist
        fw = (c - cam.location).normalized(); cam.rotation_euler = fw.to_track_quat('-Z', 'Y').to_euler()
        bpy.context.view_layer.update()
        M = cam.matrix_world.inverted(); k = 0
        for p in pts:
            q = M @ p; z = -q.z
            if z < .1: k = 9; break
            k = max(k, abs(q.x) / (z * math.tan(hf / 2)), abs(q.y) / (z * math.tan(vf / 2)))
        dist *= max(.5, k * marg) if k < 9 else 1.5
    bpy.ops.render.render(write_still=True)


def hoja_vistas(glb, base, vistas=((35, 12), (140, 8), (-70, 34)), res=(480, 360)):
    ms = prepara(glb); outs = []
    for i, (az, el) in enumerate(vistas):
        p = f'{base}_{i}.png'; vista(ms, p, az, el, res); outs.append(p)
    return outs
