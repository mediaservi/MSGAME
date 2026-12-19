#!/usr/bin/env python3
"""montar_escena.py — monta una escena Blender desde un JSON pequeno y exporta GLB.
Uso (modulo bpy en python3):   python3 montar_escena.py escena.json salida.glb
Uso (Blender nativo):          blender -b -P montar_escena.py -- escena.json salida.glb
Formato del JSON: ver escena_base.json. Sale con codigo 1 si se pasa del presupuesto Quest 3."""
import sys, json, math, os
import bpy
from mathutils import Vector

LIM_LLAMADAS, LIM_TRIS = 150, 500_000   # presupuesto Quest 3

def args():
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    if len(a) < 2: sys.exit('Uso: montar_escena.py escena.json salida.glb')
    return a[0], a[1]

def mat(nombre, o):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; c = o.get('color', [0.8, 0.8, 0.8])
    b.inputs['Base Color'].default_value = (*c[:3], 1)
    b.inputs['Roughness'].default_value = o.get('rug', 0.6)
    b.inputs['Metallic'].default_value = o.get('met', 0.0)
    if 'emi' in o:
        e = o['emi']; b.inputs['Emission Color'].default_value = (*e[:3], 1); b.inputs['Emission Strength'].default_value = e[3]
    return m

def mirar(obj, destino):
    d = Vector(destino) - obj.location
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

def objeto(o):
    t = o['tipo']; p = o.get('pos', [0, 0, 0])
    if t == 'cubo': bpy.ops.mesh.primitive_cube_add(size=1, location=p)
    elif t == 'esfera': bpy.ops.mesh.primitive_uv_sphere_add(radius=0.5, segments=32, ring_count=16, location=p)
    elif t == 'cilindro': bpy.ops.mesh.primitive_cylinder_add(radius=0.5, depth=1, vertices=32, location=p)
    elif t == 'cono': bpy.ops.mesh.primitive_cone_add(radius1=0.5, depth=1, vertices=32, location=p)
    elif t == 'plano': bpy.ops.mesh.primitive_plane_add(size=1, location=p)
    else: raise SystemExit(f"tipo de objeto desconocido: {t}")
    ob = bpy.context.object; ob.name = o.get('id', t)
    ob.scale = o.get('esc', [1, 1, 1]); ob.rotation_euler = [math.radians(x) for x in o.get('rot', [0, 0, 0])]
    ob.data.materials.append(mat(ob.name + '_mat', o)); bpy.ops.object.shade_smooth()
    return ob

def luz(l, i):
    tipo = {'sol': 'SUN', 'punto': 'POINT', 'foco': 'SPOT', 'area': 'AREA'}[l['tipo']]
    d = bpy.data.lights.new(f'luz{i}', tipo); d.color = l.get('color', [1, 1, 1])[:3]; d.energy = l.get('fuerza', 1)
    if tipo == 'SPOT': d.spot_size = math.radians(l.get('angulo', 45))
    ob = bpy.data.objects.new(f'luz{i}', d); bpy.context.collection.objects.link(ob)
    ob.location = l.get('pos', [0, 0, 5])
    if 'mira' in l: mirar(ob, l['mira'])
    else: ob.rotation_euler = [math.radians(x) for x in l.get('rot', [0, 0, 0])]

def main():
    ruta, salida = args()
    cfg = json.load(open(ruta, encoding='utf-8'))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    w = bpy.data.worlds.new('mundo'); w.use_nodes = True; bpy.context.scene.world = w
    amb = cfg.get('ambiente', {}); bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (*amb.get('color', [0.05, 0.05, 0.05])[:3], 1); bg.inputs['Strength'].default_value = amb.get('fuerza', 1)
    for o in cfg.get('objetos', []): objeto(o)
    for i, l in enumerate(cfg.get('luces', [])): luz(l, i)
    c = cfg.get('camara')
    if c:
        cd = bpy.data.cameras.new('cam'); cd.lens = c.get('lente', 35); co = bpy.data.objects.new('cam', cd)
        bpy.context.collection.objects.link(co); co.location = c['pos']; mirar(co, c.get('mira', [0, 0, 0])); bpy.context.scene.camera = co
    mallas = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    tris = sum(len(o.data.polygons) and sum(len(p.vertices) - 2 for p in o.data.polygons) for o in mallas)
    print(f'ESCENA: {len(mallas)} mallas (~llamadas), {tris} triangulos')
    os.makedirs(os.path.dirname(os.path.abspath(salida)), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=salida, export_format='GLB', export_cameras=bool(c), export_lights=True, export_apply=True)
    print('GLB:', salida, os.path.getsize(salida), 'bytes')
    if len(mallas) > LIM_LLAMADAS or tris > LIM_TRIS:
        print(f'ERROR: presupuesto Quest 3 superado (limite {LIM_LLAMADAS} llamadas / {LIM_TRIS} tris)'); sys.exit(1)

main()
