"""MOON EXPLORER · 03_Camaras_Y_POV · la cámara en primera persona con el visor del casco (cristal esférico sutil y cuatro LED
   pequeños en las esquinas, sin tapar el centro), las cámaras panorámicas 360° y 180° para vídeo, y las vistas de revisión.
   El conjunto `visor` se exporta: el juego lo cuelga de la cámara. Visor: mira hacia +y, origen en los ojos."""
import math
import bpy
from mathutils import Vector, Matrix
from me_util import Grupo, caja, cil, torno, tubo, esfera, malla, M, marca

R = math.radians


def visor(col, loc=(0, 0, 0)):
    g = Grupo('visor', col, loc)
    r = .31
    # el borde de la abertura del casco: una banda de esfera alrededor de la mirada (más ancha que alta), acolchada por dentro
    n, V, C = 48, [], []
    for i in range(n):
        a = math.tau * i / n
        ah, av = R(66), R(50)                                  # semiángulos de la abertura
        for k, (s, rr) in enumerate(((1.0, r), (1.22, r), (1.75, r * .97), (2.6, r * .9))):
            ang = min(s / math.sqrt((math.cos(a) / ah) ** 2 + (math.sin(a) / av) ** 2), R(160))
            d = Vector((math.sin(ang) * math.cos(a), math.cos(ang), math.sin(ang) * math.sin(a)))
            V.append(tuple(d * rr))
    for i in range(n):
        for k in range(3):
            a, b = i * 4 + k, ((i + 1) % n) * 4 + k
            C.append((a, a + 1, b + 1, b))
    aro = malla(V, C)
    g.pon(aro, 'oscuro', gira_caras=True)
    lab = malla([tuple(Vector(V[i * 4]) * .995) for i in range(n)] + [tuple(Vector(V[i * 4]) * .96 + Vector((0, .012, 0))) for i in range(n)], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    g.pon(lab, 'gris_claro', gira_caras=True)
    # el cristal: casquete muy transparente por delante
    g.pon(esfera(r * .99, 40, 12, 12, 90), 'visor_cristal', m=Matrix.Rotation(R(-90), 4, 'X'))
    # cuatro LED en las esquinas (respiran en el juego)
    for i, (sx, sz) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
        le = Grupo('visor_led%d' % i, col, (0, 0, 0), 0, g)
        d = Vector((math.sin(R(57)) * sx * .86, math.cos(R(57)), math.sin(R(57)) * sz * .5)).normalized() * (r * .975)
        le.pon(caja(.02, .004, .008, 0), 'luz_cian' if sz < 0 else 'luz_lima', m=Matrix.Translation(d) @ M((0, 0, 0), (0, 0, -sx * 50)))
    return g


def camaras(col, suelo, lugares):
    c3 = col['camaras']
    x, z = lugares['alunizaje']
    h = suelo(x, z)

    def cam(nombre, loc, mira, lente=18., pano=None):
        cd = marca(bpy.data.cameras.new(nombre))
        cd.lens = lente
        cd.clip_start, cd.clip_end = .05, 4000
        if pano:
            cd.type = 'PANO'
            for dst in (cd, getattr(cd, 'cycles', None)):
                try:
                    dst.panorama_type = 'EQUIRECTANGULAR'
                    if pano == 180:
                        dst.longitude_min, dst.longitude_max = -math.pi / 2, math.pi / 2
                except Exception:
                    pass
        o = bpy.data.objects.new(nombre, cd)
        o.location = loc
        d = Vector(mira) - Vector(loc)
        o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        c3.objects.link(o)
        return o

    ojo = (x, -z, h + 1.62)
    pov = cam('cam_pov', ojo, (x - 6, -z + 60, h + 8), 16.)
    v = visor(c3, ojo)
    v.obj.parent = pov
    v.obj.location = (0, 0, 0)
    v.obj.rotation_euler = (R(-90), 0, 0)                       # el visor mira a +y; la cámara, a −z local
    tr = {'visor': v.cierra()}
    cam('cam_360', (x, -z, h + 1.7), (x, -z + 10, h + 1.7), 18., 360)
    cam('cam_180', (x, -z, h + 1.7), (x - 2, -z + 10, h + 3), 18., 180)
    mx, mz = lugares['modulo']
    cam('cam_revision_modulo', (mx + 9, -mz - 10, suelo(mx, mz) + 2.2), (mx, -mz, suelo(mx, mz) + 3.4), 28.)
    bx, bz = lugares['base']
    cam('cam_revision_base', (bx + 40, -bz - 95, suelo(bx, bz) + 22), (bx, -bz, suelo(bx, bz) + 2), 24.)
    cam('cam_revision_mirador', (bx, -bz + 43, suelo(bx, bz) + 2.1), (bx - 3, -bz + 90, suelo(bx, bz) + 14), 16.)
    bpy.context.scene.camera = pov
    return tr
