# HOLIDAY WORLD · personajes: junta los personajes CC0 de KayKit (un mismo esqueleto) en un solo GLB con las animaciones elegidas.
# Uso: python3 pers.py <carpeta con los .glb> <salida.glb> [vista.png]
import bpy, sys, os, math
from mathutils import Vector
SRC, OUT = sys.argv[1], sys.argv[2]; PNG = sys.argv[3] if len(sys.argv) > 3 else None
CHARS = ['Skeleton_Minion', 'Skeleton_Warrior', 'Skeleton_Mage', 'Skeleton_Rogue', 'Mage', 'Rogue_Hooded', 'Knight', 'Barbarian']
QUITA = ('1H_', '2H_', 'Spellbook', 'Knife', 'Throwable', 'Badge', 'Round_Shield', 'Rectangle_Shield', 'Spike_Shield', 'Mug', 'Skeleton_Staff', 'Skeleton_Blade', 'Skeleton_Axe', 'Skeleton_Crossbow', 'Skeleton_Arrow', 'Skeleton_Quiver', 'Skeleton_Shield', 'Barbarian_Round_Shield', 'Rogue_Cape', 'Knight_Cape')
ANIMS = ['Idle', 'Idle_B', 'Cheer', 'Taunt', 'Taunt_Longer', 'Walking_D_Skeletons', 'Walking_A', 'Running_A', 'Skeletons_Awaken_Floor', 'Spawn_Ground_Skeletons', 'Death_C_Skeletons_Resurrect', 'Spellcast_Long', 'Spellcast_Summon', 'Spellcast_Raise',
         'Sit_Chair_Idle', 'Sit_Floor_Idle', 'Throw', 'Jump_Full_Short', 'Interact', 'Use_Item', 'Unarmed_Melee_Attack_Punch_A', 'Lie_Idle', 'Hit_A', 'Block', '2H_Melee_Attack_Spin', 'PickUp']
bpy.ops.wm.read_factory_settings(use_empty=True)
rig0 = None; res = []
for c in CHARS:
    antes = set(bpy.data.objects); acts = set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, c + '.glb'))
    nuevos = [o for o in bpy.data.objects if o not in antes]; rig = [o for o in nuevos if o.type == 'ARMATURE'][0]
    if rig0 is None:
        rig0 = rig
        for a in list(bpy.data.actions):
            if a.name not in ANIMS: bpy.data.actions.remove(a)
    else:
        for a in [a for a in bpy.data.actions if a not in acts]: bpy.data.actions.remove(a)
        d = max((rig.data.bones[b.name].head_local - b.head_local).length for b in rig0.data.bones if b.name in rig.data.bones); print('RIG', c, 'dif', round(d, 4))
    rig.data.pose_position = 'REST'; bpy.context.view_layer.update()
    partes = []
    for o in nuevos:
        if o.type != 'MESH': continue
        if o.parent is None or o.name.startswith(QUITA) or any(q in o.name for q in QUITA): bpy.data.objects.remove(o); continue
        mw = o.matrix_world.copy()
        if o.parent_type == 'BONE':   # pieza rígida colgada de un hueso → piel con peso 1
            b = o.parent_bone; o.parent = None; o.matrix_world = mw
            for bn in rig.data.bones: o.vertex_groups.new(name=bn.name)
            o.vertex_groups[b].add(range(len(o.data.vertices)), 1, 'REPLACE')
        else: o.parent = None; o.matrix_world = mw
        for m in list(o.modifiers): o.modifiers.remove(m)
        partes.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in partes: o.select_set(True)
    bpy.context.view_layer.objects.active = [p for p in partes if 'Body' in p.name][0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = c; o.data.name = c
    # formas suaves: soldar, una subdivisión y sombreado liso
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0004); bpy.ops.object.mode_set(mode='OBJECT')
    pass  # sin subdivisión: 7 mil triángulos por personaje (con una subdivisión eran 28 mil y el salón pasaba del millón)
    bpy.ops.object.shade_smooth()
    rig.data.pose_position = 'POSE'
    o.parent = rig0; am = o.modifiers.new('Armature', 'ARMATURE'); am.object = rig0
    if rig is not rig0: bpy.data.objects.remove(rig)
    res.append(o); print('OK', c, len(o.data.vertices), len(o.data.polygons) * 2)
for o in list(bpy.data.objects):
    if o.type == 'MESH' and o not in res: bpy.data.objects.remove(o)
print('ACCIONES', sorted(a.name for a in bpy.data.actions))
if PNG:
    for i, o in enumerate(res): o.location.x = (i - (len(res) - 1) / 2) * 1.6
    a = bpy.data.actions['Cheer']; rig0.animation_data.action = a; rig0.animation_data.action_slot = a.slots[0]; bpy.context.scene.frame_set(14)
    sc = bpy.context.scene; cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.location = (0, -16, 1.6); cam.rotation_euler = (math.radians(88), 0, 0); cam.data.lens = 50
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun); sun.rotation_euler = (.9, .2, .5); sun.data.energy = 3
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .38, .45, 1)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.render.resolution_x = 1800; sc.render.resolution_y = 520; sc.render.filepath = PNG; bpy.ops.render.render(write_still=True)
    for o in res: o.location.x = 0
    rig0.animation_data.action = None; bpy.context.scene.frame_set(0)
    for pb in rig0.pose.bones: pb.location = (0, 0, 0); pb.rotation_quaternion = (1, 0, 0, 0); pb.scale = (1, 1, 1)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=True, export_animation_mode='ACTIONS', export_def_bones=True, export_force_sampling=True, export_optimize_animation_size=True, export_image_format='JPEG', export_jpeg_quality=85, export_yup=True, export_skins=True, export_frame_range=False, export_anim_slide_to_zero=True)
print('GLB', os.path.getsize(OUT))
