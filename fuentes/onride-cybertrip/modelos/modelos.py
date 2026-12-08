# CYBERTRIP · modelos realistas hechos por código: «androide» (11 piezas rígidas con su pivote, para animarlas desde el viaje) y «aerocoche» (coche volador).
# uso: python3 modelos.py androide|aerocoche prev|1024
import sys, math, os
sys.path.insert(0, os.environ.get('CT_LIB', '/home/user/ct2/src'))   # copia de fuentes/onride-vehiculos/lib.py con sus rutas CC0/OUT apuntando a la carpeta de trabajo
from lib import *

def mats():
    m = {}
    m['cer'] = M('ceramica', color=(.86, .87, .9), rough=.24, metal=.0, noise=.12, noisescale=5, noisecol=(.7, .72, .78), wear=.25, wearcol=(.55, .56, .6), wearrough=.4, dirt=.55, bumpnoise=.02, bnscale=220)
    m['gra'] = M('grafito', color=(.045, .048, .058), rough=.38, metal=.85, noise=.3, noisescale=9, noisecol=(.02, .022, .03), wear=.5, wearcol=(.4, .42, .47), wearrough=.22, dirt=.5, bumpnoise=.05, bnscale=260)
    m['gom'] = M('goma', color=(.02, .02, .024), rough=.8, bumpnoise=.35, bnscale=140, dirt=.3)
    m['cro'] = M('cromo', color=(.74, .76, .8), rough=.14, metal=1, dirt=.5)
    m['vis'] = M('visor', color=(.006, .008, .014), rough=.06, metal=.7, dirt=.15)
    m['cia'] = M('cian', color=(.1, .9, 1), rough=.3, emit=(.05, .9, 1), estr=1, dirt=0)
    m['mag'] = M('magenta', color=(1, .15, .8), rough=.3, emit=(1, .08, .75), estr=1, dirt=0)
    m['bla'] = M('luzblanca', color=(1, .97, .9), rough=.3, emit=(1, .95, .85), estr=1, dirt=0)
    m['roj'] = M('luzroja', color=(1, .08, .05), rough=.3, emit=(1, .05, .03), estr=1, dirt=0)
    return m

def sec(cx, cy, z, rx, ry, n=20, p=2.5):
    o = []
    for j in range(n):
        a = 2 * PI * j / n + PI / n; c = math.cos(a); s = math.sin(a)
        o.append(Vector((cx + rx * math.copysign(abs(c) ** (2 / p), c), cy + ry * math.copysign(abs(s) ** (2 / p), s), z)))
    return o

def androide():
    m = mats(); piv = {}
    # ---- pelvis (raíz)
    piv['pelvis'] = (0, 0, .95)
    o = loft([sec(0, 0, .845, .07, .06), sec(0, 0, .87, .115, .085), sec(0, 0, .93, .14, .1), sec(0, 0, .985, .125, .09), sec(0, 0, 1.0, .09, .07)], m['cer'], name='pelvis', part='pelvis')
    for sx in (-1, 1): sphere(.066, (sx * .1, 0, .915), m['gra'], u=12, v=8, name='cadera', part='pelvis')
    torus(.118, .008, (0, 0, .962), (0, 0, 0), m['cia'], n=20, m=4, name='cinto', part='pelvis')
    # ---- torso
    piv['torso'] = (0, 0, 1.02)
    lathe([(0, .99), (.085, .995), (.092, 1.02), (.08, 1.045), (.092, 1.07), (.08, 1.095), (.09, 1.12), (0, 1.125)], mat=m['gom'], n=16, name='abdomen', part='torso')
    o = loft([sec(0, 0, 1.1, .1, .075), sec(0, -.004, 1.14, .15, .1), sec(0, -.012, 1.25, .182, .122), sec(0, -.014, 1.34, .198, .128), sec(0, -.006, 1.42, .2, .112), sec(0, 0, 1.462, .15, .09), sec(0, 0, 1.478, .07, .06)], m['cer'], name='pecho', part='torso')
    cyl(.036, .02, (0, -.136, 1.33), (PI / 2, 0, 0), m['gra'], n=16, name='nucleo_aro', part='torso')
    cyl(.026, .024, (0, -.139, 1.33), (PI / 2, 0, 0), m['cia'], n=16, name='nucleo', part='torso')
    for sx in (-1, 1):
        tube([(sx * .06, -.134, 1.4), (sx * .11, -.126, 1.36), (sx * .12, -.118, 1.26), (sx * .085, -.1, 1.16)], .006, m['mag'], n=5, name='neon_pecho', part='torso')
        tube([(sx * .05, .12, 1.4), (sx * .05, .125, 1.2)], .007, m['cia'], n=5, name='neon_espalda', part='torso')
        sphere(.07, (sx * .232, 0, 1.415), m['gra'], u=14, v=9, name='hombro', part='torso')
    box(.09, .05, .24, (0, .118, 1.3), mat=m['gra'], bev=.015, name='mochila', part='torso')
    # ---- cabeza
    piv['cabeza'] = (0, 0, 1.5)
    cyl(.045, .1, (0, 0, 1.51), mat=m['gra'], n=14, name='cuello', part='cabeza')
    sphere(.108, (0, .004, 1.665), m['cer'], u=20, v=12, sca=(1, 1.1, 1.16), name='craneo', part='cabeza')
    sphere(.104, (0, -.03, 1.665), m['vis'], u=20, v=10, sca=(.93, 1.0, .5), name='visor', part='cabeza')
    for sx in (-1, 1):
        sphere(.015, (sx * .04, -.131, 1.668), m['cia'], u=12, v=8, sca=(1.7, .5, .8), name='ojo', part='cabeza')
        cyl(.036, .026, (sx * .106, .004, 1.665), (0, PI / 2, 0), m['gra'], n=14, name='oreja', part='cabeza')
        torus(.026, .005, (sx * .121, .004, 1.665), (0, PI / 2, 0), m['mag'], n=14, m=5, name='oreja_luz', part='cabeza')
    tube([(.106, .004, 1.69), (.118, .01, 1.8)], .004, m['cro'], n=5, name='antena', part='cabeza'); sphere(.009, (.118, .01, 1.805), m['mag'], u=8, v=6, name='antena_luz', part='cabeza')
    # ---- brazos y piernas (P = lado x positivo, N = negativo)
    for sx, L in ((1, 'P'), (-1, 'N')):
        S = (sx * .262, 0, 1.415); E = (S[0], 0, S[2] - .29)
        piv['brazo' + L] = S; piv['ante' + L] = E
        lathe([(0, .0), (.052, -.015), (.06, -.08), (.052, -.2), (.042, -.262), (0, -.275)], loc=S, mat=m['cer'], n=14, name='brazo', part='brazo' + L)
        torus(.054, .005, (S[0], 0, S[2] - .2), (0, 0, 0), m['cia'], n=14, m=5, name='brazo_luz', part='brazo' + L)
        sphere(.044, E, m['gra'], u=12, v=8, name='codo', part='ante' + L)
        lathe([(0, -.01), (.04, -.03), (.05, -.1), (.04, -.21), (.03, -.245), (0, -.255)], loc=E, mat=m['cer'], n=14, name='antebrazo', part='ante' + L)
        torus(.037, .005, (E[0], 0, E[2] - .225), (0, 0, 0), m['mag'], n=14, m=5, name='muneca_luz', part='ante' + L)
        sphere(.04, (E[0], -.004, E[2] - .3), m['gra'], u=12, v=8, sca=(.55, .95, 1.25), name='mano', part='ante' + L)
        sphere(.014, (E[0] - sx * .022, -.03, E[2] - .29), m['gra'], u=10, v=8, sca=(.8, 1.6, 1), name='pulgar', part='ante' + L)
        H = (sx * .1, 0, .915); K = (H[0], 0, H[2] - .435)
        piv['muslo' + L] = H; piv['pierna' + L] = K
        lathe([(0, -.01), (.066, -.035), (.08, -.15), (.066, -.34), (.052, -.4), (0, -.415)], loc=H, mat=m['cer'], n=14, name='muslo', part='muslo' + L)
        tube([(H[0] + sx * .079, 0, H[2] - .1), (H[0] + sx * .069, 0, H[2] - .33)], .005, m['cia'], n=5, name='muslo_luz', part='muslo' + L)
        sphere(.054, K, m['gra'], u=12, v=8, name='rodilla', part='pierna' + L)
        lathe([(0, -.01), (.05, -.035), (.062, -.14), (.044, -.33), (.036, -.39), (0, -.4)], loc=K, mat=m['cer'], n=14, name='espinilla', part='pierna' + L)
        sphere(.04, (K[0], 0, .075), m['gra'], u=10, v=6, name='tobillo', part='pierna' + L)
        box(.092, .25, .05, (K[0], -.05, .028), mat=m['gom'], bev=.02, seg=2, name='suela', part='pierna' + L)
        o = box(.086, .2, .05, (K[0], -.055, .068), mat=m['cer'], bev=.024, seg=2, name='empeine', part='pierna' + L)
        tube([(K[0] - .04, -.17, .05), (K[0] + .04, -.17, .05)], .005, m['cia'], n=5, name='pie_luz', part='pierna' + L)
    return piv, {}

def aerocoche():
    m = mats()
    KY = [(-2.25, .25, .16, .5), (-2.0, .7, .3, .5), (-1.2, .95, .42, .52), (0, 1.0, .46, .55), (1.0, .96, .42, .52), (1.8, .78, .3, .48), (2.2, .4, .15, .47)]   # y, semiancho, semialto, centro z
    def at(y):
        for i in range(len(KY) - 1):
            a = KY[i]; b = KY[i + 1]
            if y <= b[0] or i == len(KY) - 2:
                t = max(0, min(1, (y - a[0]) / (b[0] - a[0]))); t = t * t * (3 - 2 * t); return [a[k] + (b[k] - a[k]) * t for k in (1, 2, 3)]
    ys = [-2.25 + 4.45 * i / 26 for i in range(27)]
    secs = []
    for y in ys:
        w, h, zc = at(y); n = 22; s = []
        for j in range(n):
            a = 2 * PI * j / n + PI / n; c = math.cos(a); sn = math.sin(a); p = 3.2
            s.append(Vector((w * math.copysign(abs(c) ** (2 / p), c), y, zc + h * (1.0 if sn > 0 else .62) * math.copysign(abs(sn) ** (2 / p), sn))))
        secs.append(s)
    loft(secs, m['cer'], name='casco')
    # cabina de cristal oscuro
    cs = []
    for i in range(17):
        y = -.9 + 1.9 * i / 16; t = i / 16; w = .72 * math.sin(PI * (.08 + .84 * t)) ** .6; h = .42 * math.sin(PI * (.05 + .9 * t)) ** .7; n = 18
        cs.append([Vector((w * math.cos(PI * j / (n - 1)), y, .9 + h * math.sin(PI * j / (n - 1)))) for j in range(n)])
    loft(cs, m['vis'], closed=False, name='cabina')
    # faros, pilotos, franjas de neón y bajos luminosos
    for sx in (-1, 1):
        tube([(sx * .25, -2.2, .5), (sx * .62, -2.03, .52), (sx * .8, -1.8, .55)], .03, m['bla'], n=8, name='faro')
        tube([(sx * .2, 2.19, .5), (sx * .6, 1.98, .5)], .03, m['roj'], n=8, name='piloto')
        tube([(sx * 1.0, -1.3, .56), (sx * 1.02, 0, .58), (sx * .98, 1.2, .56)], .018, m['cia'], n=6, name='neon_lado')
        for y in (-1.25, 1.25):
            lathe([(0, .12), (.3, .1), (.36, 0), (.33, -.16), (.25, -.2), (0, -.18)], loc=(sx * .98, y, .3), mat=m['gra'], n=24, name='propulsor')
            cyl(.24, .02, (sx * .98, y, .095), mat=m['cia'], n=24, name='propulsor_luz')
            torus(.3, .012, (sx * .98, y, .3), (0, 0, 0), m['mag'], n=28, m=6, name='propulsor_aro')
    box(.9, 2.6, .03, (0, 0, .255), mat=m['cia'], bev=.01, name='bajos')
    box(1.3, 3.4, .06, (0, 0, .285), mat=m['gra'], bev=.02, name='quilla')
    tube([(-.5, 2.1, .78), (0, 2.16, .84), (.5, 2.1, .78)], .03, m['gra'], n=8, name='aleron')
    return {}, {}

def prev(tag, c, d):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .36, .42, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.0
    for loc, col, e in (((3, -4, 4), (.6, .9, 1), 900), ((-4, -1, 2), (1, .4, .8), 500), ((0, 4, 3), (1, 1, 1), 300)):
        ld = bpy.data.lights.new('l', 'AREA'); ld.energy = e; ld.color = col; ld.size = 3; lo = bpy.data.objects.new('l', ld); lo.location = loc; lo.rotation_euler = (Vector(c) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(lo)
    g = suelo(0)
    render(OUT + tag + '_a.jpg', (d * .55, -d * .8, c[2] + d * .25), c, 50, res=(800, 900), samples=24)
    render(OUT + tag + '_b.jpg', (-d * .75, d * .6, c[2] + d * .3), c, 50, res=(800, 900), samples=24)

if __name__ == '__main__':
    tag, mode = sys.argv[-2], sys.argv[-1]
    reset(); piv, emp = (androide if tag == 'androide' else aerocoche)()
    print('OBJETOS', len(OBJS))
    if mode == 'prev': prev(tag, (0, 0, .95) if tag == 'androide' else (0, 0, .6), 3.4 if tag == 'androide' else 7.5)
    else:
        objs, glass = finalize(tag, res=int(mode), eye=(0, -1.0, 1.45) if tag == 'androide' else (0, -2, 1.5), pivots=piv, emis=True)
        export(tag, objs + glass, emp)
