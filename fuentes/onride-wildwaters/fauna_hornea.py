# OnRide · WILD WATERS v50.7 — prepara la fauna libre (CC0 / CC-BY de Poly Pizza) para la biblioteca packs/modelos/fauna/.
# Por modelo: importa el GLB, toma una pose (o varios fotogramas) de su animación, lo junta en una malla, hornea el color (textura incluida) en
# color por vértice, lo gira para que el morro mire a +Z (glTF) con las patas en y = 0, lo escala a metros reales, lo decima y lo exporta con
# las mallas «<nom>_0 … <nom>_N» (una por fotograma; los estáticos solo _0).
# uso: python3.13 fauna_hornea.py ORIGEN_DIR SALIDA_DIR [id ...]      (bpy en un venv: pip install bpy)
import bpy, bmesh, sys, os, math, json
import mathutils, numpy as np
a = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
SRC, DST = a[0], a[1]; SOLO = set(a[2:])
LITE = bool(os.environ.get('LITE'))      # LITE=1: versión ligera (la lejana de las laderas), mallas «<nom>L_N»
# id: archivo, nombre de malla, largo (m, eje del cuerpo) o alto, giro Z (grados) previo, inv (morro al otro lado), triángulos objetivo, clip y fotogramas, tinte lineal (r,g,b)
M = {
 'leon-jeremy':        dict(src='leon-jeremy.glb', nom='leon', lite=240, largo=2.5, tri=850),
 'tigre-jeremy':       dict(src='tigre-jeremy.glb', nom='tigre', lite=260, largo=2.8, tri=930),
 'guepardo-jeremy':    dict(src='guepardo-jeremy.glb', nom='guepardo', lite=280, largo=2.0, tri=1100),
 'puma-googledata':    dict(src='puma-googledata.glb', nom='puma', lite=300, largo=1.9, tri=1000, clip='mountainlionRun_A', fot=[.1, .55]),
 'pantera-negra-googledata': dict(src='pantera-negra-googledata.glb', nom='pantera', lite=300, largo=1.9, tri=1000, clip='mountainlionRun_A', fot=[.1, .55]),
 'elefante-jeremy':    dict(src='elefante-jeremy.glb', nom='elefante', lite=260, largo=5.6, tri=1170, tinte=(.38, .26, .2)),
 'jirafa-elkiotbear':  dict(src='jirafa-elkiotbear.glb', nom='jirafa', lite=300, alto=5.2, tri=1500),
 'cebra-quaternius':   dict(src='cebra-quaternius.glb', nom='cebra', lite=300, largo=2.4, tri=1000, clip='Idle', fot=[0, .5]),
 'rinoceronte-vanantwerp': dict(src='rinoceronte-vanantwerp.glb', nom='rinoceronte', lite=260, largo=3.8, tri=1025, tinte=(.55, .52, .5)),
 'hipopotamo-jeremy':  dict(src='hipopotamo-jeremy.glb', nom='hipopotamo', lite=240, largo=3.6, tri=1050, tinte=(.33, .21, .17)),
 'ciervo-quaternius':  dict(src='ciervo-quaternius.glb', nom='ciervo', lite=280, largo=1.9, tri=1100, clip='Idle', fot=[0, 0.5]),
 'alce-stag-quaternius': dict(src='alce-stag-quaternius.glb', nom='alce', lite=300, largo=3.0, tri=1300, clip='Idle', fot=[0, .5]),
 'zorro-quaternius':   dict(src='zorro-quaternius.glb', nom='zorro', lite=200, largo=1.0, tri=800, clip='Idle', fot=[0, .5]),
 'lobo-quaternius':    dict(src='lobo-quaternius.glb', nom='lobo', lite=240, largo=1.5, tri=900, clip='Idle', fot=[0, .5]),
 'capuchino-polygoogle': dict(src='capuchino-polygoogle.glb', nom='capuchino', alto=.5, tri=1478),
 'mono-chimpance-polygoogle': dict(src='mono-chimpance-polygoogle.glb', nom='chimpance', alto=1.0, tri=704),
 'orangutan-cameron':  dict(src='orangutan-cameron.glb', nom='orangutan', alto=1.1, tri=1500),
 'cocodrilo-jeremy':   dict(src='cocodrilo-jeremy.glb', nom='cocodrilo', largo=3.6, tri=1328, tinte=(.3, .1, .2)),
 'cocodrilo-alligator-googledata': dict(src='cocodrilo-alligator-googledata.glb', nom='gator', largo=2.8, tri=1088, clip='gator_runB', fot=[0, .25, .5, .75]),
 'tortuga-jeremy':     dict(src='tortuga-jeremy.glb', nom='tortuga', largo=1.0, tri=882, tinte=(.45, .16, .28)),
 'serpiente-quaternius': dict(src='serpiente-quaternius.glb', nom='serpiente', largo=2.2, tri=1618, clip='Snake_Walk', fot=[0, .17, .33, .5, .67, .83]),
}
OV = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fauna_ejes.json'))) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fauna_ejes.json')) else {}

def pix(img):
    if img.name not in pix.c:
        im = img.copy(); im.scale(256, 256)     # las texturas de Poly by Google son enormes: basta una muestra
        w, h = im.size; arr = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4); pix.c[img.name] = arr
    return pix.c[img.name]
pix.c = {}

def color_loops(o, me):
    n = len(me.loops); cols = np.ones((n, 4), np.float32)
    uvl = me.uv_layers.active
    mats = [s.material for s in o.material_slots]
    vc = None   # color de vértice que ya trae el modelo (p. ej. el cebra de Quaternius): se multiplica
    if len(me.color_attributes):
        ca0 = me.color_attributes[0]; raw = np.zeros(len(ca0.data) * 4, np.float32); ca0.data.foreach_get('color', raw); raw = raw.reshape(-1, 4)
        if ca0.domain == 'POINT': vc = np.array([raw[l.vertex_index] for l in me.loops])
        else: vc = raw
    for p in me.polygons:
        m = mats[p.material_index] if p.material_index < len(mats) else None
        base = (1, 1, 1, 1); img = None
        if m and m.use_nodes:
            b = next((x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None)
            if b:
                base = tuple(b.inputs['Base Color'].default_value)
                l = b.inputs['Base Color'].links
                if l and l[0].from_node.type == 'MIX':     # glTF de Quaternius: color del material (B) × color de vértice
                    base = tuple([i for i in l[0].from_node.inputs if i.type == 'RGBA'][1].default_value); l = []
                if l and l[0].from_node.type == 'TEX_IMAGE' and l[0].from_node.image: img = l[0].from_node.image
        for li in p.loop_indices:
            c = np.array(base, np.float32)
            if img is not None and uvl is not None:
                u, v = uvl.data[li].uv; arr = pix(img); h, w = arr.shape[:2]
                t = arr[min(h-1, max(0, int((v % 1.0) * h))), min(w-1, max(0, int((u % 1.0) * w)))]
                # los píxeles de un PNG de 8 bits llegan en sRGB → a lineal
                c = np.array([t[0] ** 2.2 * base[0], t[1] ** 2.2 * base[1], t[2] ** 2.2 * base[2], 1], np.float32)
            if vc is not None: c = c * vc[li]; c[3] = 1
            cols[li] = c
    return cols

def un_cuadro(spec, act, frac):
    arm = next((o for o in bpy.context.scene.objects if o.type == 'ARMATURE'), None)
    if act is not None:
        fr = act.frame_range; f = fr[0] + (fr[1] - fr[0]) * frac
        bpy.context.scene.frame_set(int(f), subframe=f - int(f))
    dg = bpy.context.evaluated_depsgraph_get(); parts = []
    for o in [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.material_slots]:     # (sin material = esfera auxiliar de Quaternius)
        ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev, depsgraph=dg); me.transform(ev.matrix_world)
        cols = color_loops(o, me)
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        t = spec.get('tinte')
        if t is not None: cols[:, 0] *= t[0]; cols[:, 1] *= t[1]; cols[:, 2] *= t[2]
        ca.data.foreach_set('color', cols.ravel())
        for a in [a for a in me.color_attributes if a.name != 'Col']: me.color_attributes.remove(a)     # el modelo traía su propio «Color»: que no sea el activo
        me.color_attributes.active_color = me.color_attributes['Col']; me.color_attributes.render_color_index = 0; me.color_attributes.active_color_index = 0
        me.materials.clear(); ob = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(ob); parts.append(ob)
    bpy.ops.object.select_all(action='DESELECT')
    for ob in parts: ob.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1: bpy.ops.object.join()
    return parts[0]

def procesa(id, spec):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, spec['src']))
    act = None; arm = next((o for o in bpy.context.scene.objects if o.type == 'ARMATURE'), None)
    clip = spec.get('clip')
    if clip:
        for ac in bpy.data.actions:
            if ac.name.endswith('|' + clip) or ac.name == clip: act = ac; break
        if act is None: raise SystemExit('sin clip ' + clip + ' en ' + id)
        for o in list(bpy.context.scene.objects):
            if o.type == 'ARMATURE' or o.type == 'MESH' or o.type == 'EMPTY':
                if o.animation_data is None: o.animation_data_create()
                try: o.animation_data.action = act
                except Exception: pass
                try: o.animation_data.action_slot = act.slots[0]
                except Exception: pass
    fots = spec.get('fot') or [0]
    objs = []
    for fr in fots:
        objs.append(un_cuadro(spec, act, fr))
    for o in list(bpy.context.scene.objects):
        if o not in objs: bpy.data.objects.remove(o, do_unlink=True)
    ov = OV.get(id, {})
    rz = math.radians(ov.get('rz', 0))
    f0 = objs[0]
    def bb(ob):
        v = np.array([tuple(x.co) for x in ob.data.vertices]); return v.min(0), v.max(0)
    mn, mx = bb(f0); ext = mx - mn
    if ext[0] > ext[1]: rz += math.pi / 2     # eje largo del cuerpo → Y (Blender); el morro a −Y (= +Z en glTF)
    Rz = mathutils.Matrix.Rotation(rz, 4, 'Z')
    for ob in objs: ob.data.transform(Rz)
    mn, mx = bb(f0); ext = mx - mn
    k = (spec['largo'] / ext[1]) if 'largo' in spec else (spec['alto'] / ext[2])
    cen = mathutils.Vector(((mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, mn[2]))
    for ob in objs:
        ob.data.transform(mathutils.Matrix.Scale(k, 4) @ mathutils.Matrix.Translation(-cen))
        bm = bmesh.new(); bm.from_mesh(ob.data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bm.to_mesh(ob.data); bm.free()
        bpy.context.view_layer.objects.active = ob; ob.select_set(True)
        n = len(ob.data.polygons); objetivo = spec['lite'] if LITE else spec['tri']
        if n > objetivo * 1.05:
            m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = objetivo / n; m.use_collapse_triangulate = True
            bpy.ops.object.modifier_apply(modifier='d')
        ob.data.materials.append(bpy.data.materials.new('vc'))
    for i, ob in enumerate(objs): ob.name = '%s%s_%d' % (spec['nom'], 'L' if LITE else '', i); ob.data.name = ob.name
    out = os.path.join(DST, id + '.glb')
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=False, export_skins=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_attributes=True, export_materials='EXPORT', export_image_format='NONE')
    print('##', id, len(objs), 'fot', sum(len(o.data.polygons) for o in objs) // len(objs), 'tri', [round(x, 2) for x in objs[0].dimensions], os.path.getsize(out) // 1024, 'KB')

for id, spec in M.items():
    if SOLO and id not in SOLO: continue
    if LITE and 'lite' not in spec: continue
    if os.environ.get('NUEVOS') and os.path.exists(os.path.join(DST, id + '.glb')): continue
    try: procesa(id, spec)
    except Exception as e: print('## FALLO', id, e)
