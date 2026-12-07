# MADMINE v2 · atrezo.glb: modelos CC0 de Poly Haven simplificados (una malla por modelo, con sus UV) + el topo minero y su pico (propios, color por vértice).
# Uso: python3 atrezo.py <carpeta CC0> <salida.glb> <carpeta tex>      (necesita el módulo bpy de Blender, numpy y pillow)
import bpy, bmesh, sys, os, math, glob, json, numpy as np
from mathutils import Vector, Matrix
from PIL import Image
CC0, SAL, TEX = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(TEX, exist_ok=True)
# nombre en el juego: (modelo de Poly Haven, triángulos, lado de la textura)
LISTA = dict(roca1=('namaqualand_boulder_02', 2600, 1024), roca2=('namaqualand_boulder_03', 1600, 512), roca3=('namaqualand_boulder_04', 1600, 512), roca4=('namaqualand_boulder_06', 700, 512),
    risco=('namaqualand_cliff_01', 4200, 1024), arbol=('quiver_tree_02', 9000, 1024), tronco=('dead_quiver_trunk', 500, 512), ramas=('dry_branches_medium_01', 900, 512), caido=('dead_tree_trunk_02', 1500, 512),
    barril=('wine_barrel_01', 1100, 512), caja=('wooden_crate_02', 500, 512), cajon=('wooden_military_crate', 900, 512), cofre=('treasure_chest', 2600, 1024), cubo=('wooden_bucket_01', 700, 512),
    escalera=('wooden_ladder', 700, 512), farol=('wooden_lantern_01', 900, 512), mesa=('wooden_table_02', 196, 512), taburete=('wooden_stool_01', 700, 512), mecedora=('Rockingchair_01', 1800, 512),
    carretilla=('hand_truck', 1400, 512), cesta=('wicker_basket_01', 1200, 512), hoguera=('stone_fire_pit', 1100, 512), sarten=('brass_pan_01', 500, 512), olla=('pot_enamel_01', 700, 512),
    pala=('rusted_spade_01', 500, 512), maza=('sledgehammer_01', 300, 512), hacha=('wooden_axe', 300, 512), ukelele=('Ukulele_01', 1200, 512), cajas=('old_military_crate', 1600, 512), lechera=('metal_jug', 700, 512))
SOLO = sys.argv[4:]
bpy.ops.wm.read_factory_settings(use_empty=True)
final = bpy.data.collections.new('final'); bpy.context.scene.collection.children.link(final)
def activo(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def empaqueta(nom, mod, lado):
    def mapa(clave):
        f = [x for x in glob.glob(f'{CC0}/modelos/{mod}/textures/*') if clave in os.path.basename(x) and 'glass' not in x and 'leaf' not in x and 'flame' not in x]
        return Image.open(sorted(f, key=len)[0]).convert('RGB').resize((lado, lado), Image.LANCZOS) if f else None
    d = np.asarray(mapa('_diff_'), np.float32) / 255; n = np.asarray(mapa('_nor_gl_'), np.float32) / 255; a = mapa('_arm_'); r = mapa('_rough_')
    if a is not None: a = np.asarray(a, np.float32) / 255; ao, rg = a[..., :1], a[..., 1]
    else: ao, rg = 1.0, (np.asarray(r, np.float32) / 255)[..., 1] if r is not None else np.full(d.shape[:2], .8, np.float32)
    Image.fromarray((np.clip(d * (.5 + .5 * ao), 0, 1) * 255).astype(np.uint8)).save(f'{TEX}/a_{nom}_1.jpg', quality=88, optimize=True)
    Image.fromarray((np.clip(np.dstack([n[..., 0], n[..., 1], rg]), 0, 1) * 255).astype(np.uint8)).save(f'{TEX}/a_{nom}_2.png', optimize=True)
for nom, (mod, tris, lado) in LISTA.items():
    if SOLO and nom not in SOLO: continue
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{CC0}/modelos/{mod}/{mod}.gltf'); nuevos = [o for o in bpy.data.objects if o not in antes]
    ms = [o for o in nuevos if o.type == 'MESH']
    # solo la parte opaca principal (fuera cristales, hojas con recorte y llamas)
    for o in ms:
        quita = [i for i, s in enumerate(o.material_slots) if s.material and (s.material.blend_method == 'BLEND' or any(k in s.material.name.lower() for k in ('glass', 'flame')))]
        if quita and len(o.material_slots) > len(quita):
            bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in quita], context='FACES'); bm.to_mesh(o.data); bm.free()
    ms = [o for o in ms if len(o.data.polygons)]
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active = ms[0]
    if len(ms) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    n0 = sum(len(p.vertices) - 2 for p in o.data.polygons)
    if n0 > tris * 1.15:
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n0; bpy.ops.object.modifier_apply(modifier='d')
    for p in o.data.polygons: p.use_smooth = True
    for a in list(o.data.color_attributes): o.data.color_attributes.remove(a)
    o.data.materials.clear(); o.name = nom; o.data.name = nom
    for c in list(o.users_collection): c.objects.unlink(o)
    final.objects.link(o)
    for x in [x for x in bpy.data.objects if x not in antes and x != o]: bpy.data.objects.remove(x, do_unlink=True)
    empaqueta(nom, mod, lado); print('·', nom, n0, '→', sum(len(p.vertices) - 2 for p in o.data.polygons), [round(v, 2) for v in o.dimensions])

# ───────── el topo minero (propio): piezas con su pivote para animarlas a mano ─────────
def lin(h): c = [((h >> k) & 255) / 255 for k in (16, 8, 0)]; return [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c] + [1]
def pinta(o, h):
    a = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); c = lin(h)
    for d in a.data: d.color = c
def bola(loc, rad, h, seg=24, an=14, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=an, radius=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = rad; bpy.ops.object.transform_apply(scale=True, rotation=True); pinta(o, h); return o
def cono(loc, r1, r2, alto, h, rot=(0, 0, 0), lados=12, tapa=True):
    bpy.ops.mesh.primitive_cone_add(vertices=lados, radius1=r1, radius2=r2, depth=alto, location=loc, rotation=rot, end_fill_type='NGON' if tapa else 'NOTHING'); o = bpy.context.object; bpy.ops.object.transform_apply(rotation=True); pinta(o, h); return o
def toro(loc, R, r, h, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=20, minor_segments=8, location=loc, rotation=rot); o = bpy.context.object; bpy.ops.object.transform_apply(rotation=True); pinta(o, h); return o
def caja(loc, dim, h, rot=(0, 0, 0), bisel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = dim; bpy.ops.object.transform_apply(scale=True, rotation=True)
    if bisel: m = o.modifiers.new('b', 'BEVEL'); m.width = bisel; m.segments = 2; bpy.ops.object.modifier_apply(modifier='b')
    pinta(o, h); return o
def une(nom, piezas, pivote=(0, 0, 0), liso=True, angulo=None):
    bpy.ops.object.select_all(action='DESELECT')
    for p in piezas: p.select_set(True)
    bpy.context.view_layer.objects.active = piezas[0]
    if len(piezas) > 1: bpy.ops.object.join()
    o = bpy.context.object; o.name = nom; o.data.name = nom
    for p in o.data.polygons: p.use_smooth = liso
    bpy.context.scene.cursor.location = pivote; bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    if angulo is not None:
        try: bpy.ops.object.shade_auto_smooth(angle=angulo)
        except Exception: pass
    for c in list(o.users_collection): c.objects.unlink(o)
    final.objects.link(o); return o
PIEL, PANZA, ROSA, UÑA, NEGRO, BLANCO = 0x4a3b36, 0xc9b39a, 0xf2a0a8, 0xf3ead8, 0x15110f, 0xffffff
if not SOLO or 'topo' in SOLO:
    # cuerpo: pera de terciopelo con la panza clara, patas rosas y rabito
    cuerpo = une('topo_cuerpo', [bola((0, 0, .235), (.2, .185, .245), PIEL, 28, 18), bola((0, .012, .12), (.215, .2, .13), PIEL, 28, 12), bola((0, -.105, .2), (.125, .09, .15), PANZA, 20, 12),
        bola((-.105, -.1, .03), (.068, .115, .034), ROSA, 16, 8), bola((.105, -.1, .03), (.068, .115, .034), ROSA, 16, 8), cono((0, .2, .1), .022, .006, .12, ROSA, (math.radians(-70), 0, 0), 8)])
    # cabeza: sin cuello, hocico largo con la nariz rosa, dos paletas y los ojos tras unas gafas redondas
    PC = (0, -.01, .44)
    pz = [bola((0, -.03, .505), (.172, .165, .152), PIEL, 28, 18), bola((0, -.19, .468), (.082, .135, .07), PIEL, 20, 12), bola((0, -.318, .476), (.036, .034, .032), ROSA, 14, 8),
          bola((0, -.2, .43), (.07, .09, .035), PANZA, 16, 8), caja((-.014, -.268, .418), (.022, .012, .034), BLANCO, bisel=.004), caja((.014, -.268, .418), (.022, .012, .034), BLANCO, bisel=.004),
          bola((-.118, .0, .6), (.03, .016, .03), ROSA, 10, 6), bola((.118, .0, .6), (.03, .016, .03), ROSA, 10, 6)]
    for s in (-1, 1):
        pz += [bola((s * .068, -.168, .558), (.047, .012, .047), 0xeaf6ff, 18, 8), bola((s * .064, -.181, .554), (.017, .006, .019), NEGRO, 10, 6)]
    cabeza = une('topo_cabeza', pz, PC)
    gafas = une('topo_gafas', [toro((-.068, -.172, .558), .05, .0085, 0x6a4a2a, (math.radians(90), 0, 0)), toro((.068, -.172, .558), .05, .0085, 0x6a4a2a, (math.radians(90), 0, 0)), caja((0, -.176, .566), (.04, .012, .012), 0x6a4a2a, bisel=.003),
        caja((-.14, -.09, .565), (.012, .16, .012), 0x6a4a2a, (0, 0, math.radians(-12))), caja((.14, -.09, .565), (.012, .16, .012), 0x6a4a2a, (0, 0, math.radians(12)))], PC)
    # casco con visera y lámpara (blanco: el color lo pone el juego)
    dome = bola((0, -.02, .575), (.19, .19, .135), BLANCO, 28, 14)
    bm = bmesh.new(); bm.from_mesh(dome.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < .575], context='VERTS'); bm.to_mesh(dome.data); bm.free()
    ala = bola((0, -.045, .578), (.215, .235, .016), BLANCO, 28, 6); cresta = caja((0, -.02, .7), (.03, .3, .02), BLANCO, bisel=.008)
    casco = une('topo_casco', [dome, ala, cresta], PC)
    lamp = une('topo_lampara', [cono((0, -.215, .665), .042, .03, .05, 0x8a8f96, (math.radians(90), 0, 0), 14), bola((0, -.243, .665), (.036, .01, .036), 0xfff2b0, 14, 6), caja((0, -.19, .64), (.03, .03, .05), 0x3a3a3e, bisel=.004)], PC)
    for o in (gafas, casco, lamp): o.parent = cabeza; o.matrix_parent_inverse = cabeza.matrix_world.inverted()
    cabeza.parent = cuerpo; cabeza.matrix_parent_inverse = cuerpo.matrix_world.inverted()
    # brazos: cortos, con las manos de pala y cuatro uñas
    for s, L in ((-1, 'D'), (1, 'I')):                                          # en Blender mira hacia −Y: su derecha es −X
        hom = (s * .185, -.03, .355)
        pz = [bola((s * .215, -.045, .29), (.052, .055, .09), PIEL, 14, 10, (0, math.radians(-s * 14), 0)), bola((s * .235, -.075, .195), (.036, .078, .082), ROSA, 16, 10, (math.radians(18), math.radians(-s * 8), 0))]
        for k in range(4): pz.append(cono((s * .235 + (k - 1.5) * .0 , -.088 - .012 * math.sin(k), .118 + abs(k - 1.5) * .012), .0125, .002, .06, UÑA, (math.radians(180), 0, 0), 8))
        # las uñas, en abanico a lo ancho de la mano (eje Y)
        for k, c in enumerate(pz[2:]): c.location = (s * .235, -.075 + (k - 1.5) * .034, .112 + abs(k - 1.5) * .01)
        br = une('topo_brazo' + L, pz, hom); br.parent = cuerpo; br.matrix_parent_inverse = cuerpo.matrix_world.inverted()
    # pañuelo al cuello (blanco: color en el juego)
    pan = une('topo_panuelo', [toro((0, -.015, .425), .168, .03, BLANCO), cono((0, -.17, .37), .07, .004, .12, BLANCO, (math.radians(200), 0, 0), 3)], (0, 0, .42)); pan.parent = cuerpo; pan.matrix_parent_inverse = cuerpo.matrix_world.inverted()
    # el pico: mango de madera y cabeza de hierro (origen en la empuñadura; el mango sube por +Z)
    mango = cono((0, 0, .21), .016, .019, .5, 0x9a6a3a, lados=10); cab = [caja((0, 0, .45), (.05, .34, .045), 0x4a4a50, bisel=.012)]
    for s in (-1, 1): cab.append(cono((0, s * .23, .44), .024, .003, .15, 0x55555c, (math.radians(-s * 96), 0, 0), 8))
    une('pico', [mango] + cab, (0, 0, .08), angulo=math.radians(40))
print('objetos', len(final.objects), 'triángulos', sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in final.objects if o.type == 'MESH'))
bpy.ops.object.select_all(action='DESELECT')
for o in final.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_yup=True, export_apply=True, export_normals=True, export_texcoords=True, export_animations=False)
print('ok', os.path.getsize(SAL) // 1024, 'KB')
