# HOLIDAY WORLD · atrezo: modelos CC0 de Poly Haven aligerados (menos triángulos y texturas pequeñas) y reunidos en un GLB por grupo.
# Uso: python3 atrezo.py <carpeta cc0/modelos> <carpeta de salida> [grupo]
import bpy, sys, os
from mathutils import Vector
SRC, OUT = sys.argv[1], sys.argv[2]; SOLO = sys.argv[3] if len(sys.argv) > 3 else None
# nombre: (triángulos, lado de textura, 's' = deja las piezas sueltas)
G = {
 'mansion': {'Chandelier_03': (9000, 512), 'GothicCabinet_01': (5000, 512), 'GothicCommode_01': (3000, 512), 'ArmChair_01': (4000, 512), 'vintage_grandfather_clock_01': (6000, 512), 'ornate_mirror_01': (4000, 512),
   'fancy_picture_frame_01': (938, 512), 'fancy_picture_frame_02': (5000, 512), 'hanging_picture_frame_01': (2586, 512), 'marble_bust_01': (6000, 512), 'brass_candleholders': (9000, 512), 'large_castle_door': (8000, 1024),
   'large_iron_gate': (12000, 1024), 'gothic_statue': (10000, 1024), 'Rockingchair_01': (5000, 512), 'wooden_bookshelf_worn': (6000, 512), 'lion_head': (5000, 512), 'concrete_cat_statue': (4000, 512), 'lantern_chandelier_01': (5971, 512),
   'street_lamp_01': (8000, 512), 'wooden_broom': (4000, 512), 'wooden_lantern_01': (5000, 512), 'gothic_coffee_table': (6000, 512), 'ClassicConsole_01': (5000, 512), 'mantel_clock_01': (5000, 512),
   'antique_ceramic_vase_01': (3000, 512), 'dead_tree_trunk_02': (10000, 1024), 'tree_stump_01': (6000, 512), 'dry_branches_medium_01': (6000, 512, 's')},
 'fiestas': {'garden_gnome': (8000, 512), 'rubber_duck_toy': (3000, 512), 'horse_statue_01': (8000, 512), 'wicker_basket_01': (6000, 512), 'wicker_basket_02': (6000, 512), 'brass_pot_01': (3760, 512), 'treasure_chest': (12000, 512),
   'wine_barrel_01': (5000, 512), 'wooden_bucket_01': (3000, 512), 'dining_table': (1048, 1024), 'round_wooden_table_01': (4000, 512), 'dining_chair_02': (5000, 512), 'strawberry_chocolate_cake': (6000, 512), 'carrot_cake': (5000, 512),
   'croissant': (1990, 256), 'food_apple_01': (2500, 256), 'food_pomegranate_01': (2500, 256), 'food_pears_asian_01': (4000, 256, 's'), 'sweet_potato': (2042, 256), 'yellow_onion': (2000, 256), 'wooden_bowl_01': (3000, 256),
   'brass_goblets': (5000, 512, 's'), 'jug_01': (3000, 256), 'tea_set_01': (10000, 512, 's'), 'painted_wooden_bench': (630, 512), 'street_lamp_02': (8000, 512), 'rock_moss_set_01': (15000, 1024, 's'), 'tree_stump_02': (6000, 512),
   'wooden_crate_02': (3000, 512), 'wooden_picnic_table': (5000, 512), 'fern_02': (6232, 512, 's'), 'shrub_sorrel_01': (3319, 512, 's'), 'flower_gazania': (9000, 512, 's'), 'grass_medium_02': (7842, 512, 's'), 'fir_sapling': (45000, 1024, 's'),
   'planter_box_01': (3000, 512), 'ceramic_vase_01': (3000, 256), 'Barrel_01': (2682, 512), 'wooden_stool_01': (3000, 256)},
}
for grupo, lista in G.items():
    if SOLO and grupo != SOLO: continue
    bpy.ops.wm.read_factory_settings(use_empty=True); hechos = []; inf = []
    for nombre, cfg in lista.items():
        f = os.path.join(SRC, nombre, nombre + '.gltf')
        if not os.path.exists(f): print('FALTA', nombre); continue
        antes = set(bpy.data.objects); imgs = set(bpy.data.images)
        bpy.ops.import_scene.gltf(filepath=f)
        ms = [o for o in bpy.data.objects if o not in antes and o.type == 'MESH']; otros = [o for o in bpy.data.objects if o not in antes and o.type != 'MESH']
        for o in ms: mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
        for o in otros: bpy.data.objects.remove(o)
        bpy.ops.object.select_all(action='DESELECT')
        for o in ms: o.select_set(True)
        bpy.context.view_layer.objects.active = ms[0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        suelto = len(cfg) > 2 and len(ms) > 1
        if not suelto and len(ms) > 1: bpy.ops.object.join(); ms = [bpy.context.view_layer.objects.active]
        tot = sum(len(o.data.polygons) for o in ms)
        for o in ms: o.data.calc_loop_triangles()
        tot = sum(len(o.data.loop_triangles) for o in ms); r = min(1, cfg[0] / max(1, tot))
        for k, o in enumerate(sorted(ms, key=lambda o: o.name)):
            bpy.context.view_layer.objects.active = o
            if o.data.shape_keys: o.shape_key_clear()
            if r < .98: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = r; bpy.ops.object.modifier_apply(modifier='d')
            bb = [Vector(c) for c in o.bound_box]; mn = Vector((min(c.x for c in bb), min(c.y for c in bb), min(c.z for c in bb))); mx = Vector((max(c.x for c in bb), max(c.y for c in bb), max(c.z for c in bb)))
            cuelga = mx.z < .12 and mn.z < -.3; piv = Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, 0 if (cuelga or not suelto) and abs(mn.z) < .45 else mn.z)) if True else None
            if not suelto: piv = Vector((0, 0, 0)) if cuelga else Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))
            o.data.transform(__import__('mathutils').Matrix.Translation(-piv)); o.location = (0, 0, 0)
            o.name = nombre + ('_%d' % k if suelto else ''); o.data.name = o.name; hechos.append(o); o.data.calc_loop_triangles()
            inf.append('%s %d %.2fx%.2fx%.2f' % (o.name, len(o.data.loop_triangles), mx.x - mn.x, mx.y - mn.y, mx.z - mn.z))
    for o in bpy.data.objects:
        if o not in hechos: bpy.data.objects.remove(o)
    sal = os.path.join(OUT, 'atrezo-%s.glb' % grupo)
    bpy.ops.export_scene.gltf(filepath=sal, export_format='GLB', export_animations=False, export_image_format='AUTO', export_jpeg_quality=78, export_yup=True, export_apply=True)
    print('GLB', grupo, os.path.getsize(sal)); open(os.path.join(OUT, 'atrezo-%s.txt' % grupo), 'w').write('\n'.join(inf))
