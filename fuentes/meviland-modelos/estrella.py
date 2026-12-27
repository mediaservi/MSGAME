# Estrella de la Montaña Rusa Estelar (objetivo): cinco puntas hinchadas con bisel, oro con borde rosa y brillo propio.
import sys; sys.path.insert(0, '.')
from comun import *

def construye():
    lib.reset(); OBJS.clear()
    oro = pm('oro', hexc('#ffd23f'), .25, .15, emit=hexc('#ffb300'), estr=.9); borde = pm('borde', hexc('#ff5fb8'), .3, .1, emit=hexc('#ff2f9e'), estr=.5)
    R, r = .5, .22; pts = []
    for i in range(10):
        a = PI / 2 + i * PI / 5; rr = R if i % 2 == 0 else r; pts.append((math.cos(a) * rr, math.sin(a) * rr))
    def estrella(scale, depth, mat, name):
        bm = bmesh.new(); vs = [bm.verts.new((p[0] * scale, -depth / 2, p[1] * scale)) for p in pts]; f = bm.faces.new(vs)
        rg = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[e for e in rg['geom'] if isinstance(e, bmesh.types.BMVert)], vec=(0, depth, 0))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=depth * .42, segments=4, profile=.6, affect='EDGES')
        ob = bm_fin(bm, name, mat, sharp=0, wn=False); return ob
    a = estrella(1.0, .18, borde, 'borde'); smooth_sub(a, 1)
    b = estrella(.8, .24, oro, 'oro'); b.location = (0, -.015, 0); smooth_sub(b, 1)
    for o in list(bpy.context.scene.objects):
        if o.type == 'MESH':
            for p in o.data.polygons: p.use_smooth = True
    export_glb('estrella3d')

if __name__ == '__main__':
    construye()
    if 'prev' in sys.argv: preview('estrella', [('f', (0, -2.2, .02), (0, 0, 0), 40)], samples=32, res=(600, 600))
