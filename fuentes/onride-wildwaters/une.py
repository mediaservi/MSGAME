import bpy,sys
a=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
for f in a[1:]: bpy.ops.import_scene.gltf(filepath=f)
for o in list(bpy.context.scene.objects):
    if o.type!='MESH': bpy.data.objects.remove(o,do_unlink=True)
n=0
for o in bpy.context.scene.objects: n+=len(o.data.polygons)
print('TRIS',n)
bpy.ops.export_scene.gltf(filepath=a[0],export_format='GLB',export_animations=False,export_skins=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_attributes=True,export_materials='EXPORT')
