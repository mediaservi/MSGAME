# Lavadora de MEVILAND: carcasa esmaltada con ojo de buey abierto de verdad (tambor perforado, juntas, cristal), mandos y cajetín. Medidas en metros reales.
import sys; sys.path.insert(0, '.')
from comun import *

def construye():
    lib.reset(); OBJS.clear()
    W, D, H = .60, .60, .85; F = -D / 2   # F = plano frontal (y negativo = hacia la cámara en three.js)
    zc = .43   # centro del ojo de buey desde el suelo
    esm = pm('esmalte', hexc('#f4f7ff'), .22, 0, coat=.6); gris = pm('gris', hexc('#aeb8c8'), .35, .2)
    cromo = pm('cromo', hexc('#e3e8ef'), .28, .3); goma = pm('goma', hexc('#202329'), .85, 0); neg = pm('negro', hexc('#0d0f14'), .4, .1)
    acero = pm('acero', hexc('#c9d0da'), .4, .3); azul = pm('azul', hexc('#2b6fe0'), .3); rosa = pm('rosa', hexc('#ff4fb4'), .3, 0, emit=hexc('#ff4fb4'), estr=.6)
    cian = pm('pantalla', hexc('#0b1d26'), .2, 0, emit=hexc('#55f0ff'), estr=2.4); fondo = pm('fondo', hexc('#10163a'), .45, .2, emit=hexc('#2a2a9a'), estr=.35)
    vidrio = pm('vidrio', hexc('#cfeeff'), .02, 0, alpha=.16)
    # carcasa con el hueco del tambor
    cuerpo = box(W, D, H, (0, 0, H / 2 + .02), mat=esm, bev=.022, seg=4, name='cuerpo')
    corte = cyl(.206, .56, (0, F + .25, zc + .02), (PI / 2, 0, 0), n=64, bev=0, name='corte'); boolean_cut(cuerpo, corte)
    # zócalo oscuro y rejilla
    box(W - .04, D - .04, .045, (0, 0, .045), mat=neg, bev=.008, name='zocalo')
    for i in range(6): box(.012, .012, .035, (-.12 + i * .048, F - .004, .052), mat=gris, bev=.003, name='rejilla')
    # patas
    for sx in (-1, 1):
        for sy in (-1, 1): cyl(.03, .02, (sx * .25, sy * .24, .01), n=20, bev=.004, mat=goma, name='pata')
    # costura/panel superior
    box(W - .01, D - .01, .018, (0, 0, H + .018), mat=esm, bev=.008, seg=3, name='tapa')
    # --- ojo de buey -------------------------------------------------------
    cy = F + .004; Cz = zc + .02
    torus(.245, .028, (0, cy - .002, Cz), (PI / 2, 0, 0), cromo, n=64, m=18, name='aro_cromo')            # marco exterior de la puerta
    torus(.205, .02, (0, cy + .012, Cz), (PI / 2, 0, 0), goma, n=64, m=14, name='junta')                  # fuelle de goma
    # tambor: tubo abierto de acero con grosor (se ve el interior), perforaciones, nervaduras y fondo
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=64, radius1=.2, radius2=.2, depth=.40)
    tub = bm_fin(bm, 'tambor', acero, sharp=0, wn=False); place(tub, (0, F + .30, Cz), (PI / 2, 0, 0))
    md = tub.modifiers.new('g', 'SOLIDIFY'); md.thickness = .008; md.offset = -1
    bpy.context.view_layer.objects.active = tub; tub.select_set(True); bpy.ops.object.modifier_apply(modifier='g')
    for k in range(10):   # filas de perforaciones (en la cara interior)
        yy = F + .15 + k * .033
        for i in range(30):
            a = 2 * PI * (i + (k % 2) * .5) / 30
            sphere(.0085, (math.cos(a) * .190, yy, Cz + math.sin(a) * .190), neg, u=8, v=6, sca=(1, 1, .5), name='perf')
    for a in (.4, .4 + 2 * PI / 3, .4 + 4 * PI / 3):   # tres nervaduras que arrastran la ropa
        n = box(.028, .30, .028, (math.cos(a) * .185, F + .30, Cz + math.sin(a) * .185), mat=acero, bev=.007, name='nervio'); n.rotation_euler = (0, a - PI / 2 + PI / 2, 0) if False else (0, 0, 0)
    cyl(.2, .016, (0, F + .50, Cz), (PI / 2, 0, 0), mat=fondo, n=64, bev=0, name='fondoT')
    cyl(.05, .02, (0, F + .49, Cz), (PI / 2, 0, 0), mat=acero, n=32, bev=.004, name='eje')
    # --- panel de mandos -----------------------------------------------------
    py = F - .002; pz = H - .095
    box(.56, .012, .12, (0, py + .002, pz + .02), mat=gris, bev=.01, seg=3, name='panel')
    box(.16, .014, .075, (.0, py - .004, pz + .02), mat=cian, bev=.008, name='pantalla'); box(.17, .012, .085, (0, py - .001, pz + .02), mat=neg, bev=.01, name='marco_pantalla')
    for i in range(6): box(.012, .006, .03 if i % 2 else .045, (-.06 + i * .024, py - .013, pz + .02), mat=cian, bev=.002, name='digito')
    kn = cyl(.04, .03, (-.2, py - .016, pz + .02), (PI / 2, 0, 0), mat=cromo, n=40, bev=.006, name='mando'); cyl(.034, .006, (-.2, py - .033, pz + .02), (PI / 2, 0, 0), mat=goma, n=40, bev=.002, name='mando_cara'); box(.006, .004, .025, (-.2, py - .039, pz + .035), mat=rosa, bev=.001, name='marca')
    for i in range(18):   # estrías del mando
        a = 2 * PI * i / 18; box(.004, .016, .006, (-.2 + math.cos(a) * .04, py - .016, pz + .02 + math.sin(a) * .04), mat=goma, bev=.001, name='estria')
    for i, c in enumerate((azul, rosa, azul, rosa)): cyl(.014, .012, (.13 + i * .045, py - .01, pz + .02), (PI / 2, 0, 0), mat=c, n=24, bev=.003, name='boton')
    # cajetín del detergente
    # logotipo: estrella de Mevi
    cyl(.022, .004, (-.2, py - .003, pz - .045), (PI / 2, 0, 0), mat=pm('estrella', hexc('#ffd23f'), .3, .8), n=5, bev=.0005, name='estrella')
    empty('centro', (0, F, Cz)); empty('fondo', (0, F + .49, Cz)); empty('borde', (.2, F, Cz))
    for o in list(bpy.context.scene.objects):
        if o.type == 'MESH':
            for p in o.data.polygons: p.use_smooth = True
    export_glb('lavadora')

if __name__ == '__main__':
    construye()
    if 'prev' in sys.argv:
        preview('lavadora', [('frente', (.0, -1.9, .5), (0, 0, .45), 40), ('tres', (1.1, -1.5, 1.0), (0, 0, .42), 42), ('puerta', (.0, -.9, .46), (0, 0, .43), 45)], samples=48)
