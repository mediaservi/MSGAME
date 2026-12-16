"""DINO SKY · Pteranodon biplaza (montura). python3 pteranodon.py [prev|export|todo]
Cuerpo, cuello, cabeza con cresta y pico: malla orgánica (Skin+Subsurf). Alas: brazo + dedo alar + membrana con grosor.
Esqueleto: root, neck1, neck2, head, wing_in/mid/out _L/_R. Silla biplaza con correas. Colores por vértice."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

OUT = os.environ.get('DS_OUT', '/home/user/work/dino/out')
limpia()
M_PIEL = mat_vcol('piel', .62, .2); M_MEMB = mat_vcol('membrana', .7, .1, sss=0.15)
M_CUERO = mat_plana('cuero', 0x6B3F22, .55); M_CUERO2 = mat_plana('cuero_claro', 0xB07A45, .6)
M_LATON = mat_plana('laton', 0xD8A63A, .28, 1.0); M_CORREA = mat_plana('correa', 0x2A1B12, .7)
M_OJO = mat_plana('ojo', 0x050505, .08); M_BRILLO = mat_plana('brillo', 0xFFFFFF, .3, emis=0xFFFFFF)

P = [
 (0,-1.75,.10,.025,.025),(0,-1.25,.13,.05,.05),(0,-0.8,.17,.16,.14),(0,-0.35,.2,.31,.27),(0,.2,.22,.35,.31),(0,.7,.30,.28,.27),
 (0,1.1,.55,.15,.15),(0,1.5,.85,.095,.095),(0,1.9,.98,.082,.082),(0,2.35,1.0,.15,.15),(0,2.75,.96,.12,.12),
 (0,3.1,.90,.07,.065),(0,3.65,.83,.04,.04),(0,4.3,.74,.014,.014),
 (0,2.2,1.12,.012,.08),(0,1.85,1.2,.010,.06),(0,1.55,1.22,.008,.03),
 (.18,-.3,-.05,.075,.075),(.24,-.38,-.30,.045,.045),(.26,-.30,-.42,.03,.06),
 (-.18,-.3,-.05,.075,.075),(-.24,-.38,-.30,.045,.045),(-.26,-.30,-.42,.03,.06),
 (0,2.9,.80,.05,.07)]
E = [(i, i+1) for i in range(13)] + [(9,14),(14,15),(15,16),(3,17),(17,18),(18,19),(3,20),(20,21),(21,22),(10,23)]
for i, q in enumerate(P):
    k = 1.7 if i in (1,2,3,4,5) else (1.0 if i in (6,7,8) else 1.25 if i in (9,10) else 1.15 if i in (11,12,13,23) else 1.0)
    P[i] = (q[0], q[1], q[2], q[3] * k, q[4] * k)
cuerpo = piel(P, E, 'cuerpo', M_PIEL, sub=2, rs=1.0)

def col_cuerpo(p, n, i):
    y, z = p.y, p.z
    base = mezcla(0xC48748, 0xD9A25E, ruido(p.x, y, z, 2.2))
    vientre = max(0, min(1, (-n.z - .05) * 2.2)) if y < 2.0 else 0
    c = mezcla(base, 0xF1DCAE, vientre)
    if y < 1.6 and n.z > .3: c = mezcla(c, 0x6A381C, max(0, math.sin(y * 7.0 + p.x * 3)) * .75 * (1 if y > -1.2 else .5))
    if y > 1.35 and y < 2.6 and z > 1.12: c = mezcla(c, 0xE6502C, 1)
    if y > 3.0: c = mezcla(c, 0xE9B544, min(1, (y - 3.0) * 1.2)); c = mezcla(c, 0x4A2A12, max(0, (y - 3.9) * 3))
    if 2.2 < y < 3.1: c = mezcla(c, 0xF4D68E, max(0, -n.z) * .8)
    if z < -.05: c = mezcla(c, 0x9A8B6A, .7)
    return c
pinta(cuerpo, col_cuerpo)

S = Vector((.34, .15, .42)); El = Vector((1.55, .05, .74)); Wr = Vector((2.75, .65, .52)); Fi = Vector((4.3, -.85, .30)); H = Vector((.42, -1.05, .27))
def punto_borde(u):
    seg = [(S, El), (El, Wr), (Wr, Fi)]; L = [(b - a).length for a, b in seg]; d = u * sum(L)
    for (a, b), l in zip(seg, L):
        if d <= l: return a.lerp(b, d / l)
        d -= l
    return Fi.copy()
def ala(signo):
    f = lambda v: Vector((v.x * signo, v.y, v.z))
    mid2 = f(punto_borde(.8))
    pts = [(f(S), .075, .075), (f(El), .07, .07), (f(Wr), .06, .06), (mid2, .035, .035), (f(Fi), .018, .018)]
    P2 = [(p.x, p.y, p.z, rx, ry) for p, rx, ry in pts]
    brazo = piel(P2, [(i, i+1) for i in range(len(P2)-1)], 'brazo', M_PIEL, sub=1, rs=1.6)
    pinta(brazo, lambda p, n, i: mezcla(0xB9793D, 0x6A381C, min(1, abs(p.x) / 4.8)))
    NU, NV = 56, 14
    me = bpy.data.meshes.new('memb'); ob = bpy.data.objects.new('memb', me); bpy.context.collection.objects.link(ob)
    bm = bmesh.new(); V = []
    for iu in range(NU + 1):
        u = iu / NU; a = punto_borde(u * .985); b = H.lerp(Fi, u ** .92); b = b + Vector((0, 0, -.05 * math.sin(u * math.pi)))
        b.y += .10 * math.sin(u * math.pi * 3) * (1 - u)
        row = []
        for iv in range(NV + 1):
            v = iv / NV; q = a.lerp(b, v); q.z += -0.16 * math.sin(v * math.pi) * (1 - u * .75) - .05 * v
            row.append(bm.verts.new((q.x * signo, q.y, q.z)))
        V.append(row)
    bm.verts.ensure_lookup_table()
    for iu in range(NU):
        for iv in range(NV):
            try: bm.faces.new((V[iu][iv], V[iu+1][iv], V[iu+1][iv+1], V[iu][iv+1]))
            except Exception: pass
    bm.to_mesh(me); bm.free()
    so = ob.modifiers.new('so', 'SOLIDIFY'); so.thickness = .045; so.offset = 0
    aplica(ob); ob.data.materials.append(M_MEMB)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.shade_smooth(); ob.select_set(False)
    def cm(p, n, i):
        x = abs(p.x); t = max(0, min(1, (x - .3) / 4.5))
        c = mezcla(0xD79B5E, 0xEBC48C, ruido(p.x, p.y, p.z, 1.4))
        ang = math.atan2(p.y - .1, x + .001)
        vena = max(0, math.cos(ang * 17.0)) ** 6 * (.18 + .5 * t)
        c = mezcla(c, 0x7A4524, vena)
        c = mezcla(c, 0x7A4524, max(0, t - .72) * 2.2)
        c = mezcla(c, 0xB9793D, max(0, 1 - x / 1.0) * .5)
        return c
    pinta(ob, cm)
    return brazo, ob
alaR = ala(1); alaL = ala(-1)

bpy.ops.object.armature_add(enter_editmode=True); arm = bpy.context.active_object; arm.name = 'esqueleto'; arm.data.name = 'esqueleto'
eb = arm.data.edit_bones; eb.remove(eb[0])
HUESOS = {}
def hueso(nom, a, b, padre=None):
    e = eb.new(nom); e.head = Vector(a); e.tail = Vector(b)
    if padre: e.parent = eb[padre]
    HUESOS[nom] = (Vector(a), Vector(b))
hueso('root', (0,-1.2,.2), (0,.55,.28))
hueso('neck1', (0,.55,.28), (0,1.5,.85), 'root'); hueso('neck2', (0,1.5,.85), (0,2.2,1.0), 'neck1'); hueso('head', (0,2.2,1.0), (0,4.2,.78), 'neck2')
for sg, sf in ((1, 'R'), (-1, 'L')):
    f = lambda v: Vector((v.x * sg, v.y, v.z))
    hueso('wing_in_' + sf, f(S), f(El), 'root'); hueso('wing_mid_' + sf, f(El), f(Wr), 'wing_in_' + sf); hueso('wing_out_' + sf, f(Wr), f(Fi), 'wing_mid_' + sf)
bpy.ops.object.mode_set(mode='OBJECT')

pesos(cuerpo, {k: HUESOS[k] for k in ('root', 'neck1', 'neck2', 'head')}, k=2, pot=2.2)
for sg, (brazo, memb) in ((1, alaR), (-1, alaL)):
    sf = 'R' if sg == 1 else 'L'
    hs = {k: HUESOS[k] for k in ('root', 'wing_in_' + sf, 'wing_mid_' + sf, 'wing_out_' + sf)}
    pesos(brazo, hs, k=2, pot=2.0); pesos(memb, hs, k=2, pot=1.6)

def caja(nom, c, d, mat, bisel=.04, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c); o = bpy.context.active_object; o.name = nom; o.scale = d; o.rotation_euler = rot
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = bisel; bv.segments = 4; ss = o.modifiers.new('ss', 'SUBSURF'); ss.levels = 1
    aplica(o); o.data.materials.append(mat); bpy.ops.object.shade_smooth(); return o
def tubo(nom, a, b, r, mat):
    a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=(b - a).length, vertices=24, location=(a + b) / 2)
    o = bpy.context.active_object; o.name = nom; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(mat); bpy.ops.object.shade_smooth(); return o
S_ = []
for sx in (-.3, .3):
    S_.append(caja('asiento', (sx, -.02, .56), (.5, .78, .16), M_CUERO2, .05))
    S_.append(caja('respaldo', (sx, -.50, .84), (.46, .14, .50), M_CUERO2, .05, (math.radians(-12), 0, 0)))
S_.append(caja('base', (0, -.02, .43), (1.28, .9, .12), M_CUERO, .04))
S_.append(caja('lomo', (0, -.52, .66), (1.28, .12, .26), M_CUERO, .04))
S_.append(tubo('barra', (-.62, .46, .93), (.62, .46, .93), .028, M_LATON))
S_.append(tubo('barra_i', (-.62, .46, .93), (-.62, .22, .58), .026, M_LATON)); S_.append(tubo('barra_d', (.62, .46, .93), (.62, .22, .58), .026, M_LATON))
S_.append(tubo('barra_c', (0, .46, .93), (0, .26, .56), .026, M_LATON))
for yy in (-.32, .30):
    S_.append(caja('cincha', (0, yy, .20), (1.0, .09, .62), M_CORREA, .02))
for sx in (-.3, .3):
    S_.append(tubo('cinto', (sx - .24, .1, .70), (sx + .24, .1, .70), .02, M_CORREA))
    S_.append(tubo('estribo', (sx, .30, .52), (sx, .30, .15), .014, M_CORREA))
    S_.append(caja('pedal', (sx, .34, .12), (.34, .16, .035), M_CUERO, .015))
silla = une(S_, 'silla')
ojos = []
for sx in (-1, 1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.048, segments=24, ring_count=16, location=(sx * .155, 2.5, 1.02)); o = bpy.context.active_object; o.scale = (.8, 1.0, 1.0)
    bpy.ops.object.transform_apply(scale=True); bpy.ops.object.shade_smooth(); o.data.materials.append(M_OJO); ojos.append(o)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.014, segments=12, ring_count=8, location=(sx * .192, 2.53, 1.045)); o = bpy.context.active_object; o.data.materials.append(M_BRILLO); ojos.append(o)
ojo = une(ojos, 'ojos')
pesos(ojo, {'head': HUESOS['head']}, k=1)
silla.vertex_groups.new(name='root'); silla.vertex_groups['root'].add([v.index for v in silla.data.vertices], 1.0, 'REPLACE')

todos = [cuerpo, alaR[0], alaR[1], alaL[0], alaL[1], silla, ojo]
for o in todos:
    o.parent = arm
    md = o.modifiers.new('arm', 'ARMATURE'); md.object = arm
def vacio(nom, p):
    e = bpy.data.objects.new(nom, None); bpy.context.collection.objects.link(e); e.location = p; e.empty_display_size = .08; e.parent = arm; return e
vacio('ojo_a', (-.29, .02, 1.40)); vacio('ojo_b', (.29, .02, 1.40)); vacio('mevi', (-.30, -.02, .64)); vacio('piloto', (.30, -.02, .64))

if 'prev' in sys.argv or 'todo' in sys.argv:
    vista(OUT + '/pter_a.png', cam=((9, -7.5, 4.5), (0, 0.8, 0.5)))
    vista(OUT + '/pter_b.png', cam=((.29, -.1, 1.45), (0.1, 4, 1.0)), ancho=1000)
    vista(OUT + '/pter_c.png', cam=((2.2, 3.6, 1.6), (0, 3.0, .95)), ancho=900)
if 'export' in sys.argv or 'todo' in sys.argv:
    for o in bpy.data.objects: o.select_set(o in todos or o is arm or o.type == 'EMPTY')
    exporta(OUT + '/pteranodon.glb', solo_sel=True)
    print('glb', os.path.getsize(OUT + '/pteranodon.glb'))
