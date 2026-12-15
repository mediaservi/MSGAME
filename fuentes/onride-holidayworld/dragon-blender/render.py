# -*- coding: utf-8 -*-
# Renders de verificación de los GLB exportados (Cycles CPU, pocas muestras). Uso: python3 render.py <modo> <salida_prefijo>
#   modo: segmento | cuerpo | cabeza | piezas
import bpy, sys, math, os
from mathutils import Vector, Matrix
OUT = '/home/user/msgame/packs/onride/holidayworld/dragon/'
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
modo = args[0]; pref = args[1]
samples = int(args[2]) if len(args) > 2 else 28

def init():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples
    sc.cycles.use_denoising = True; sc.render.resolution_x = 960; sc.render.resolution_y = 640
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.05, .06, .1, 1); bg.inputs[1].default_value = .5
    return sc

def lights(c=(0, 0, 0), s=1.0):
    for loc, e, col in (((6, -8, 9), 900, (1, .9, .78)), ((-8, 3, 4), 350, (.6, .7, 1)), ((0, 8, 3), 300, (1, .6, .4))):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e * s * s; l.size = 5 * s; l.color = col
        o = bpy.data.objects.new('l', l); bpy.context.scene.collection.objects.link(o)
        o.location = Vector(c) + Vector(loc) * s
        d = Vector(c) - o.location; o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

def cam(loc, look, lens=45):
    c = bpy.data.cameras.new('c'); c.lens = lens
    o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o; c.clip_end = 500; return o

def tint(ob, rgb):
    for ms in ob.material_slots:
        nt = ms.material.node_tree; bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
        lk = bs.inputs['Base Color'].links
        if not lk: continue
        src = lk[0].from_socket
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
        mx.inputs[7].default_value = (*rgb, 1)
        nt.links.new(src, mx.inputs[6]); nt.links.new(mx.outputs[2], bs.inputs['Base Color'])

def imp(name):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=OUT + name)
    return [o for o in bpy.data.objects if o not in before]

def shot(path):
    bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)

def mesh_objs(objs): return [o for o in objs if o.type == 'MESH']

RED = (0.62, 0.035, 0.035)
sc = init()
# glTF (x,y,z) -> Blender (x,-z,y). Convertimos puntos three.js a Blender
def B(x, y, z): return Vector((x, -z, y))

if modo == 'segmento':
    obs = mesh_objs(imp('dragon-segmento.glb'))
    for o in obs: tint(o, RED)
    lights((0, 0, 0), .5)
    # cuatro vistas: 3/4, lateral, desde arriba, de frente
    for nm, loc, look in (('a', B(1.6, 1.2, 2.2), B(0, 0, 0)), ('b', B(2.6, 0, 0), B(0, 0, 0)), ('c', B(0, 2.6, .4), B(0, 0, 0)), ('d', B(0, -2.0, 1.4), B(0, 0, 0))):
        cam(loc, look, 50); shot(pref + nm + '.jpg')
elif modo == 'cuerpo':
    # varios segmentos instanciados como en el motor: 1.7 de largo, separación 1.5, radio 2
    obs = mesh_objs(imp('dragon-segmento.glb')); base = obs[0]
    tint(base, RED)
    NS = 9; R = 2.0
    import math
    def rad(k): return R
    for k in range(NS):
        ang = k * .10
        o = base if k == 0 else base.copy()
        if k: bpy.context.scene.collection.objects.link(o)
        # eje a lo largo de -z three (cola), curva suave en planta
        x = 1.5 * 0 + math.sin(ang * k) * 0
        zc = -k * 1.5
        xc = 2.5 * math.sin(k * .18)
        o.location = B(xc, 0, zc)
        o.scale = (R, 1.7, R)   # Blender: x, y(=z three), z(=y three)
        o.rotation_euler = (0, 0, math.atan(2.5 * .18 * math.cos(k * .18) / 1.5))
    lights((0, 0, -6), 3)
    for nm, loc, look, lens in (('a', B(9, 5, 3), B(0, 0, -6), 45), ('b', B(9.5, 0.5, -4), B(0, 0, -4), 40), ('c', B(0, 10, -5), B(0, 0, -6), 40), ('d', B(3.5, -7, -2), B(0, 0, -5), 40)):
        cam(loc, look, lens); shot(pref + nm + '.jpg')

elif modo == 'cabeza':
    obs = imp('dragon-cabeza.glb')
    for o in obs:
        if o.name.startswith('ojo'):
            # emisivo amarillo para la prueba
            for ms in o.material_slots: pass
    lights((0, 0, 3), 1.6)
    C = B(0, .2, 3.2)
    for o in obs:
        if o.name == 'mandibula': o.rotation_mode = 'XYZ'; o.rotation_euler = (0.32, 0, 0)
    views = (('a', B(7.5, 3.5, 9), C, 42), ('b', B(10, .3, 3.0), C, 42), ('c', B(0, 3.5, 12.5), C, 40), ('d', B(-4.5, 6, -3), B(0, .3, 2.5), 40))
    for nm, loc, look, lens in views:
        cam(loc, look, lens); shot(pref + nm + '.jpg')
elif modo == 'piezas':
    cr_ = mesh_objs(imp('dragon-cresta.glb')); ga = mesh_objs(imp('dragon-garra.glb')); co = mesh_objs(imp('dragon-cola.glb'))
    for o in cr_: o.location = B(-4, 0, 0)
    for o in ga: o.location = B(0, 1.6, 0)
    for o in co: o.location = B(5, 0, 1.5)
    lights((1, 0, 0), 2.2)
    views = (('a', B(-1.2, .6, 3.0), B(-4, .5, 0), 40), ('b', B(3.4, -.5, 2.0), B(0, .4, .1), 40),
             ('c', B(8.5, 1.5, 0), B(5, .1, -1.0), 38), ('d', B(7.5, 4.5, 3), B(5, 0, -1.0), 38))
    for nm, loc, look, lens in views:
        cam(loc, look, lens); shot(pref + nm + '.jpg')

elif modo == 'conjunto':
    # Ensamblaje como en el motor: cabeza + N segmentos instanciados (1.7 m de largo, sep. 1.5, radio 1.0 -> 2.2 -> 0.2) + crestas + garras + cola
    head = imp('dragon-cabeza.glb'); seg = mesh_objs(imp('dragon-segmento.glb'))[0]; cre = mesh_objs(imp('dragon-cresta.glb'))[0]
    gar = mesh_objs(imp('dragon-garra.glb'))[0]; col = mesh_objs(imp('dragon-cola.glb'))[0]
    tint(seg, RED)
    NS = 40
    def radio(k):
        q = k / (NS - 1)
        sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
        return 1.0 + .6 * sm(0, .07, q) if q < .07 else (1.6 + .6 * sm(.07, .5, q) if q < .5 else 2.2 - 2.0 * sm(.5, 1, q))
    # trayectoria (three): empieza en la nuca (0,0,0) hacia -z con una curva suave
    def pos(k):
        d = k * 1.5
        return (4.0 * math.sin(d * .045), 1.2 * math.sin(d * .06), -d)
    def tang(k):
        a = (pos(max(k - .01, 0))); b = pos(k + .01); return Vector((b[0] - a[0], b[1] - a[1], b[2] - a[2])).normalized()
    def orient(o, k, sc, extra=None):
        t = tang(k) * -1   # +z local mira hacia la cabeza
        up = Vector((0, 1, 0))
        # base ortonormal three: z = t, x = up x z, y = z x x
        zx = t; xx = up.cross(zx).normalized(); yy = zx.cross(xx).normalized()
        from mathutils import Matrix
        Mt = Matrix(((xx.x, yy.x, zx.x), (xx.y, yy.y, zx.y), (xx.z, yy.z, zx.z)))   # columnas
        # three -> blender: (x,y,z) -> (x,-z,y)
        C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
        R = C @ Mt @ C.inverted()
        o.matrix_world = Matrix.Translation(B(*pos(k))) @ R.to_4x4() @ Matrix.Diagonal((sc[0], sc[2], sc[1], 1))
    head_objs = head
    for k in range(NS):
        o = seg if k == 0 else seg.copy()
        if k: bpy.context.scene.collection.objects.link(o)
        r = radio(k); orient(o, k + .5, (r, r, 1.7))
        if k % 1 == 0:
            c = cre.copy(); bpy.context.scene.collection.objects.link(c); orient(c, k + .5, (.9, 1.0 * r, 1.6))
            c.matrix_world = c.matrix_world @ Matrix.Translation(Vector((0, 0, .86)))
    # crestas: situarlas encima (y local = radio)
    for k in (6, 12, 20, 28):
        for s_ in (-1, 1):
            g = gar.copy(); bpy.context.scene.collection.objects.link(g)
            orient(g, k + .5, (s_ * 1.0, 1.0, 1.0))
            g.matrix_world = g.matrix_world @ Matrix.Translation(Vector((s_ * radio(k) * .8, -0.2, 0)))
    # la cabeza va en el origen mirando a +z (cabeza hacia delante): ya está en coordenadas three
    for o in head: 
        o.matrix_world = Matrix.Translation(B(0, 0, 0)) @ o.matrix_world
    col.matrix_world = Matrix.Translation(B(*pos(NS))) @ col.matrix_world
    lights((0, 0, -20), 8)
    H = B(0, 0, 3)
    views = (('a', B(7, 4.5, 14), B(0, .3, 1.5), 42), ('b', B(14, 3, 1.5), B(0, 0, 1.0), 45), ('c', B(0, 9, 8), B(0, 0, -3), 50), ('d', B(-6, 2.6, -8), B(1, 0, -14), 45))
    for nm, loc, look, lens in views:
        cam(loc, look, lens); shot(pref + nm + '.jpg')

elif modo == 'caras':
    # comprobación de orientación de caras: material de emisión; las caras vistas por detrás se pintan de magenta
    import numpy as np
    from mathutils import Matrix
    allo = []
    for n in ('dragon-segmento.glb', 'dragon-cabeza.glb', 'dragon-cresta.glb', 'dragon-garra.glb', 'dragon-cola.glb'): allo += mesh_objs(imp(n))
    m = bpy.data.materials.new('chk'); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); g = nt.nodes.new('ShaderNodeNewGeometry'); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    mx.inputs[6].default_value = (0, 1, 0, 1); mx.inputs[7].default_value = (1, 0, 1, 1)
    nt.links.new(g.outputs['Backfacing'], mx.inputs[0]); nt.links.new(mx.outputs[2], em.inputs[0]); nt.links.new(em.outputs[0], out.inputs[0])
    bad = {}
    for o in allo:
        o.data.materials.clear(); o.data.materials.append(m)
    sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.render.resolution_x = 700; sc.render.resolution_y = 500
    # colocar cada pieza y mirarla desde 4 lados
    for o in allo:
        for ob in allo: ob.hide_render = (ob is not o)
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]; ctr = sum(bb, Vector()) / 8; rad = max((p - ctr).length for p in bb)
        cnt = 0; tot = 0
        for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)):
            for cm in [c for c in bpy.data.objects if c.type == 'CAMERA']: bpy.data.objects.remove(cm)
            c = cam(ctr + Vector(d) * rad * 2.6, ctr, 50)
            bpy.context.scene.render.filepath = '/tmp/dg/chk.png'; bpy.ops.render.render(write_still=True)
            im = bpy.data.images.load('/tmp/dg/chk.png', check_existing=False); im.reload()
            a = np.array(im.pixels[:]).reshape(-1, 4)
            mg = ((a[:, 0] > .9) & (a[:, 2] > .9) & (a[:, 1] < .2)).sum(); gr = ((a[:, 1] > .9) & (a[:, 0] < .2)).sum()
            cnt += mg; tot += mg + gr; bpy.data.images.remove(im)
        print('CARAS', o.name, 'visibles-por-detras %d de %d px (%.2f%%)' % (cnt, tot, 100.0 * cnt / max(tot, 1)))
