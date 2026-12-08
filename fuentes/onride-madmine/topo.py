# MADMINE · topo.glb: el topo minero, de una sola pieza (piel continua) con esqueleto, y sus accesorios rígidos (casco, lámpara, gafas, cara, pañuelo, pico).
# Uso: python3 topo.py <salida.glb> [triángulos de la piel]       (necesita el módulo bpy de Blender y numpy)
# La piel se modela con elipsoides en pose de brazos abiertos, se funde con un remallado por vóxeles, se alisa y se reduce.
# El color (por vértice) y los pesos del esqueleto se calculan a partir de los mismos elipsoides.
# Los huesos apuntan todos hacia arriba y sin giro: en el juego sus ejes locales son los del modelo (x derecha, y arriba, z frente).
import bpy, bmesh, sys, os, math, numpy as np
from mathutils import Vector, Matrix, Euler
SAL = sys.argv[1]; TRI = int(sys.argv[2]) if len(sys.argv) > 2 else 4200
bpy.ops.wm.read_factory_settings(use_empty=True)
final = bpy.data.collections.new('final'); bpy.context.scene.collection.children.link(final)
PIEL, PANZA, ROSA, UNA, NEGRO, BLANCO = 0x4a3b36, 0xc9b39a, 0xf2a0a8, 0xf3ead8, 0x15110f, 0xffffff
ABRE = math.radians(62)                                              # brazos abiertos en reposo (desde colgando)
PC = (0, -.01, .44)                                                  # pivote de la cabeza
HOM = lambda s: (s * .175, -.03, .365)                               # hombros
MUN = lambda s: (s * .228, -.06, .245)                               # muñecas (con el brazo colgando)
def lin(h): c = [((h >> k) & 255) / 255 for k in (16, 8, 0)]; return [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c] + [1]
def gira_brazo(s, c, rot):
    """lleva una pieza del brazo de «colgando» a «abierto»: giro en torno al eje Y (frente) que pasa por el hombro"""
    M = Matrix.Translation(HOM(s)) @ Matrix.Rotation(-s * ABRE, 4, 'Y') @ Matrix.Translation([-x for x in HOM(s)])
    return M @ Matrix.Translation(c) @ Euler(rot).to_matrix().to_4x4()
# ───────── la piel: (centro, radios, giro, color, hueso, fuerza del color) ─────────
E = []
def el(c, r, col, hueso, rot=(0, 0, 0), M=None, geo=True): E.append(dict(M=(M if M is not None else Matrix.Translation(c) @ Euler(rot).to_matrix().to_4x4()), r=r, col=col, h=hueso, geo=geo))
el((0, 0, .245), (.2, .185, .245), PIEL, 'cuerpo'); el((0, .012, .125), (.215, .2, .13), PIEL, 'cuerpo'); el((0, -.1, .205), (.13, .095, .155), PANZA, 'cuerpo')
el((0, .2, .1), (.02, .02, .07), ROSA, 'cuerpo', (math.radians(-70), 0, 0))                                 # rabito
for s in (-1, 1):
    el((s * .1, -.02, .075), (.075, .08, .075), PIEL, 'raiz'); el((s * .105, -.1, .032), (.068, .115, .034), ROSA, 'raiz')   # muslo y pie
el((0, -.03, .505), (.172, .165, .152), PIEL, 'cabeza'); el((0, -.19, .468), (.082, .135, .07), PIEL, 'cabeza'); el((0, -.318, .476), (.036, .034, .032), ROSA, 'cabeza')
el((0, -.2, .432), (.07, .09, .035), PANZA, 'cabeza')
for s in (-1, 1):
    el((s * .118, 0, .6), (.03, .016, .03), ROSA, 'cabeza')                                                 # orejas
    el(None, (.062, .062, .062), PIEL, 'brazo', M=gira_brazo(s, (s * .185, -.035, .345), (0, 0, 0))); E[-1]['s'] = s
    el(None, (.05, .054, .085), PIEL, 'brazo', M=gira_brazo(s, (s * .212, -.045, .29), (0, math.radians(-s * 10), 0))); E[-1]['s'] = s
    el(None, (.036, .078, .08), ROSA, 'mano', M=gira_brazo(s, (s * .235, -.075, .195), (math.radians(18), math.radians(-s * 8), 0))); E[-1]['s'] = s
    for k in range(4):
        el(None, (.0135, .0135, .04), UNA, 'mano', M=gira_brazo(s, (s * .235, -.075 + (k - 1.5) * .034, .118 + abs(k - 1.5) * .01), (0, 0, 0))); E[-1]['s'] = s
for e in E: e['h'] = e['h'] + ('D' if e.get('s') == -1 else 'I' if e.get('s') == 1 else '')   # mira hacia −Y: su derecha es −X
piezas = []
for e in E:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=1); o = bpy.context.object; o.matrix_world = e['M'] @ Matrix.Diagonal((*e['r'], 1)); piezas.append(o)
bpy.ops.object.select_all(action='DESELECT')
for p in piezas: p.select_set(True)
bpy.context.view_layer.objects.active = piezas[0]; bpy.ops.object.join(); piel = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
m = piel.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0055; m.adaptivity = 0; bpy.ops.object.modifier_apply(modifier='r')
m = piel.modifiers.new('s', 'SMOOTH'); m.factor = .7; m.iterations = 14; bpy.ops.object.modifier_apply(modifier='s')
n0 = sum(len(p.vertices) - 2 for p in piel.data.polygons)
m = piel.modifiers.new('d', 'DECIMATE'); m.ratio = TRI / n0; bpy.ops.object.modifier_apply(modifier='d')
m = piel.modifiers.new('t', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='t')
m = piel.modifiers.new('s', 'SMOOTH'); m.factor = .4; m.iterations = 2; bpy.ops.object.modifier_apply(modifier='s')
piel.name = 'topo_piel'; piel.data.name = 'topo_piel'
for p in piel.data.polygons: p.use_smooth = True
# ───────── color y pesos por vértice ─────────
me = piel.data; N = len(me.vertices); V = np.array([v.co[:] for v in me.vertices])
D = np.zeros((len(E), N))
for i, e in enumerate(E):
    Mi = np.array((e['M'] @ Matrix.Diagonal((*e['r'], 1))).inverted()); q = (np.c_[V, np.ones(N)] @ Mi.T)[:, :3]; D[i] = (np.linalg.norm(q, axis=1) - 1) * min(e['r'])   # ≈ distancia a la superficie (m)
def mezcla(tau, clave):
    W = np.exp(-np.maximum(D, -.02) / tau); W /= W.sum(0); ks = sorted(set(e[clave] for e in E)); return ks, np.array([sum(W[i] for i, e in enumerate(E) if e[clave] == k) for k in ks])
# color: gana la pieza más cercana, con un borde suave
ks, Wc = mezcla(.004, 'col'); COL = sum(np.outer(Wc[j], lin(k)[:3]) for j, k in enumerate(ks))
a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
for l in me.loops: a.data[l.index].color = (*COL[l.vertex_index], 1)
me.color_attributes.active_color = a; me.color_attributes.render_color_index = 0
# pesos: mezcla más ancha y un suavizado por la malla; después, como mucho 4 huesos por vértice
hs, Wh = mezcla(.014, 'h'); ady = [[] for _ in range(N)]
for ed in me.edges: a_, b_ = ed.vertices; ady[a_].append(b_); ady[b_].append(a_)
for _ in range(6):
    Wn = Wh.copy()
    for i in range(N): Wn[:, i] = .5 * Wh[:, i] + .5 * Wh[:, ady[i]].mean(1)
    Wh = Wn
Wh[Wh < .02] = 0; Wh /= Wh.sum(0)
# ───────── esqueleto ─────────
arm = bpy.data.armatures.new('topo_esq'); esq = bpy.data.objects.new('topo_esq', arm); final.objects.link(esq); bpy.context.view_layer.objects.active = esq; bpy.ops.object.mode_set(mode='EDIT')
def hueso(n, p, padre=None):
    b = arm.edit_bones.new(n); b.head = p; b.tail = (p[0], p[1], p[2] + .06); b.roll = 0; b.parent = arm.edit_bones[padre] if padre else None; return b
hueso('raiz', (0, 0, 0)); hueso('cuerpo', (0, 0, .09), 'raiz'); hueso('cabeza', PC, 'cuerpo')
for s, L in ((-1, 'D'), (1, 'I')):
    hueso('brazo' + L, HOM(s), 'cuerpo'); mu = (Matrix.Translation(HOM(s)) @ Matrix.Rotation(-s * ABRE, 4, 'Y') @ Matrix.Translation([-x for x in HOM(s)])) @ Vector(MUN(s)); hueso('mano' + L, tuple(mu), 'brazo' + L)
bpy.ops.object.mode_set(mode='OBJECT')
for c in list(piel.users_collection): c.objects.unlink(piel)
final.objects.link(piel)
for j, h in enumerate(hs):
    g = piel.vertex_groups.new(name=h)
    for i in np.nonzero(Wh[j] > 0)[0]: g.add([int(i)], float(Wh[j, i]), 'REPLACE')
piel.parent = esq; md = piel.modifiers.new('esq', 'ARMATURE'); md.object = esq
# ───────── accesorios rígidos (origen en el pivote de su hueso) ─────────
def pinta(o, h):
    a = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); c = lin(h)
    for d in a.data: d.color = c
def bola(loc, rad, h, seg=24, an=14, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=an, radius=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = rad; bpy.ops.object.transform_apply(scale=True, rotation=True); pinta(o, h); return o
def cono(loc, r1, r2, alto, h, rot=(0, 0, 0), lados=12):
    bpy.ops.mesh.primitive_cone_add(vertices=lados, radius1=r1, radius2=r2, depth=alto, location=loc, rotation=rot); o = bpy.context.object; bpy.ops.object.transform_apply(rotation=True); pinta(o, h); return o
def toro(loc, R, r, h, rot=(0, 0, 0), seg=28, men=10):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=men, location=loc, rotation=rot); o = bpy.context.object; bpy.ops.object.transform_apply(rotation=True); pinta(o, h); return o
def caja(loc, dim, h, rot=(0, 0, 0), bisel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = dim; bpy.ops.object.transform_apply(scale=True, rotation=True)
    if bisel: m = o.modifiers.new('b', 'BEVEL'); m.width = bisel; m.segments = 2; bpy.ops.object.modifier_apply(modifier='b')
    pinta(o, h); return o
def une(nom, pz, pivote=(0, 0, 0), angulo=None):
    bpy.ops.object.select_all(action='DESELECT')
    for p in pz: p.select_set(True)
    bpy.context.view_layer.objects.active = pz[0]
    if len(pz) > 1: bpy.ops.object.join()
    o = bpy.context.object; o.name = nom; o.data.name = nom
    for p in o.data.polygons: p.use_smooth = True
    bpy.context.scene.cursor.location = pivote; bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    if angulo is not None:
        try: bpy.ops.object.shade_auto_smooth(angle=angulo)
        except Exception: pass
    for c in list(o.users_collection): c.objects.unlink(o)
    final.objects.link(o); return o
R90 = math.radians(90); MARCO = 0x6a4a2a
# cara: ojos tras las gafas y las dos paletas
pz = [caja((-.014, -.27, .42), (.024, .014, .036), BLANCO, bisel=.005), caja((.014, -.27, .42), (.024, .014, .036), BLANCO, bisel=.005)]
for s in (-1, 1): pz += [bola((s * .07, -.17, .548), (.05, .013, .05), 0xeaf6ff, 20, 8), bola((s * .064, -.183, .544), (.023, .007, .026), NEGRO, 12, 6), bola((s * .056, -.19, .553), (.008, .003, .008), BLANCO, 8, 4)]
une('topo_cara', pz, PC)
une('topo_gafas', [toro((-.07, -.176, .548), .054, .0105, MARCO, (R90, 0, 0)), toro((.07, -.176, .548), .054, .0105, MARCO, (R90, 0, 0)), caja((0, -.18, .556), (.04, .012, .012), MARCO, bisel=.003),
    caja((-.14, -.09, .565), (.012, .16, .012), MARCO, (0, 0, math.radians(-12))), caja((.14, -.09, .565), (.012, .16, .012), MARCO, (0, 0, math.radians(12)))], PC)
# casco de minero con visera, nervio y lámpara (blanco: el color lo pone el juego)
dome = bola((0, -.02, .598), (.192, .192, .13), BLANCO, 32, 16)
bm = bmesh.new(); bm.from_mesh(dome.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < .597], context='VERTS'); bm.to_mesh(dome.data); bm.free()
une('topo_casco', [dome, bola((0, -.04, .6), (.218, .236, .017), BLANCO, 32, 8), caja((0, -.02, .718), (.032, .3, .022), BLANCO, bisel=.009), toro((0, -.02, .612), .19, .009, BLANCO, seg=32, men=8)], PC)
une('topo_lampara', [cono((0, -.212, .685), .044, .03, .05, 0x8a8f96, (R90, 0, 0), 16), bola((0, -.24, .685), (.038, .01, .038), 0xfff2b0, 16, 6), caja((0, -.186, .66), (.03, .03, .05), 0x3a3a3e, bisel=.004)], PC)
# pañuelo al cuello (blanco: color en el juego); va con el hueso del cuerpo
une('topo_panuelo', [toro((0, -.015, .425), .166, .032, BLANCO, seg=32, men=10), cono((0, -.172, .37), .07, .004, .12, BLANCO, (math.radians(200), 0, 0), 3)], (0, 0, .09))
# el pico: mango de madera y cabeza de hierro (origen en la empuñadura; el mango sube por +Z)
mango = cono((0, 0, .21), .016, .019, .5, 0x9a6a3a, lados=10); cab = [caja((0, 0, .45), (.05, .34, .045), 0x4a4a50, bisel=.012)]
for s in (-1, 1): cab.append(cono((0, s * .23, .44), .024, .003, .15, 0x55555c, (math.radians(-s * 96), 0, 0), 8))
une('pico', [mango] + cab, (0, 0, .08), angulo=math.radians(40))
print('piel', len(me.vertices), 'vértices', len(me.polygons), 'triángulos · huesos', [b.name for b in arm.bones])
bpy.ops.object.select_all(action='DESELECT')
for o in final.objects: o.select_set(True)
bpy.context.view_layer.objects.active = esq
bpy.ops.export_scene.gltf(filepath=SAL, export_format='GLB', use_selection=True, export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_yup=True, export_apply=False,
    export_normals=True, export_texcoords=False, export_animations=False, export_skins=True, export_def_bones=False)
print('ok', os.path.getsize(SAL) // 1024, 'KB')
