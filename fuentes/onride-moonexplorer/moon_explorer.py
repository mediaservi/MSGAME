"""MOON EXPLORER · guion de Blender (bpy 4.2+/5.x). Monta la escena completa en CUATRO colecciones y exporta los GLB del juego.

    python3 moon_explorer.py <carpeta de salida> [--blend] [--solo modulo,base,...]
    (o dentro de Blender: Texto → Ejecutar guion; la salida va a //moonexplorer_out)

  01_Terreno_Y_Cielo        terreno cercano (del mismo mapa de alturas que usa el juego), sol y Tierra
  02_Aterrizaje_Y_Base      módulo de alunizaje clásico, bandera blanca, instrumentos, base exterior e interior, vehículo
  03_Camaras_Y_POV          cámara en primera persona con el visor del casco, cámaras 180°/360° y vistas de revisión
  04_Bloque_Viaje_Y_Rutas   cañón y cápsula del acto 1, gags del viaje y las rutas (curvas) de cada acto

  Se puede lanzar las veces que haga falta: limpia lo suyo antes de volver a crear. No toca nada más del archivo.
  Unidades: metros. Ejes de Blender: x = este, y = norte, z = arriba. Origen: el punto de alunizaje.
  Los lugares de LUGARES tienen que coincidir con SITIOS de terreno.py (son las explanadas del mapa de alturas)."""
import os
import sys
import json
import math

AQUI = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else os.getcwd()
sys.path.insert(0, AQUI)
import bpy                      # noqa: E402
import numpy as np              # noqa: E402
import me_util as U             # noqa: E402
import me_texturas              # noqa: E402

for _m in ('me_modulo', 'me_base', 'me_interior', 'me_rover', 'me_viaje', 'me_camaras'):
    if _m in sys.modules:
        del sys.modules[_m]

_v = sys.argv[1:]
SOLO = _v[_v.index('--solo') + 1].split(',') if '--solo' in _v else None
ARGS = [a for i, a in enumerate(_v) if not a.startswith('--') and not a.endswith('.py') and (i == 0 or _v[i - 1] != '--solo')]
SALIDA = os.path.abspath(ARGS[0]) if ARGS else os.path.join(AQUI, 'moonexplorer_out')
REPO = os.path.abspath(os.path.join(AQUI, '..', '..'))
TERRENO = os.path.join(REPO, 'packs', 'onride', 'moonexplorer', 'terreno')

# lugares en coordenadas lunares del juego (x = este, z = sur) → en Blender (x, −z)
LUGARES = {
    'alunizaje': (0., 0.),
    'modulo': (-12., -17.),
    'bandera': (-5.5, -12.5),
    'instrumentos': (-21., -9.),
    'base': (0., -178.),
    'rover': (7.5, -119.5),
    'rover_giro': 205.,
}


class Suelo:
    """altura del terreno cercano, leída del mismo mapa que usa el juego"""

    def __init__(self):
        from PIL import Image
        self.meta = json.load(open(os.path.join(TERRENO, 'terreno.json')))
        n = self.n = self.meta['niveles']['cerca']
        im = np.asarray(Image.open(os.path.join(TERRENO, 'alt-cerca.png')).convert('RGB')).astype(np.float64)
        self.H = n['h0'] + (im[..., 0] * 256 + im[..., 1]) * n['esc']

    def __call__(self, x, z):
        n = self.n
        u = (x - n['cx']) / n['L'] * n['N'] + n['N'] / 2 - .5
        w = (z - n['cz']) / n['L'] * n['N'] + n['N'] / 2 - .5
        i, j = int(np.clip(math.floor(u), 0, n['N'] - 2)), int(np.clip(math.floor(w), 0, n['N'] - 2))
        fu, fw = min(max(u - i, 0), 1), min(max(w - j, 0), 1)
        H = self.H
        return float((H[j, i] * (1 - fu) + H[j, i + 1] * fu) * (1 - fw) + (H[j + 1, i] * (1 - fu) + H[j + 1, i + 1] * fu) * fw)

    def en(self, nombre, dz=0.):
        x, z = LUGARES[nombre]
        return (x, -z, self(x, z) + dz)


def terreno_y_cielo(col, suelo, paso=4):
    """01 · el terreno cercano como malla (un punto cada `paso` píxeles del mapa: 1 m), el sol y la Tierra"""
    n, H = suelo.n, suelo.H[::paso, ::paso]
    m = H.shape[0]
    px = n['L'] / n['N'] * paso
    xs = n['cx'] - n['L'] / 2 + (np.arange(m) + .5) * px
    zs = n['cz'] - n['L'] / 2 + (np.arange(m) + .5) * px
    X, Z = np.meshgrid(xs, zs)
    V = np.stack([X, -Z, H], -1).reshape(-1, 3)
    idx = np.arange(m * m).reshape(m, m)
    F = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
    me = U.marca(bpy.data.meshes.new('terreno_cerca'))
    me.from_pydata(V.tolist(), [], F.tolist())
    me.shade_smooth()
    mt = U.marca(bpy.data.materials.new('regolito_lunar'))
    mt.use_nodes = True
    p = mt.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (.11, .105, .098, 1)
    p.inputs['Roughness'].default_value = 1
    me.materials.append(mt)
    o = bpy.data.objects.new('terreno_cerca', me)
    col.objects.link(o)
    # sol
    sx, sy, sz = suelo.meta['sol']                         # en el juego: (este, arriba, sur)
    d = U.Vector((sx, -sz, sy))
    luz = U.marca(bpy.data.lights.new('sol', 'SUN'))
    luz.energy = 6
    luz.angle = math.radians(.53)
    so = bpy.data.objects.new('sol', luz)
    so.location = d * 300
    so.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    col.objects.link(so)
    # la Tierra (más grande que la real, como en el juego) con su textura de día
    g = U.Grupo('tierra', col, tuple(U.Vector((-.2, 1., .37)).normalized() * 1760))
    bm = U.esfera(228, 64, 32)
    L = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops:
            c = l.vert.co.normalized()
            u = math.atan2(c.y, c.x) / math.tau + .5
            if u < .25 and any(math.atan2(q.vert.co.y, q.vert.co.x) / math.tau + .5 > .75 for q in f.loops):
                u += 1
            l[L].uv = (u, math.asin(max(-1, min(1, c.z))) / math.pi + .5)
    mt = U.marca(bpy.data.materials.new('tierra'))
    mt.use_nodes = True
    dia = os.path.join(REPO, 'packs', 'onride', 'moonexplorer', 'tierra', 'dia.jpg')
    if os.path.exists(dia):
        t = mt.node_tree.nodes.new('ShaderNodeTexImage')
        t.image = U.marca(bpy.data.images.load(dia, check_existing=True))
        mt.node_tree.links.new(t.outputs['Color'], mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    U.MATERIALES['tierra_globo'] = ((1, 1, 1), 0, .6, 'plano', 1, 0, {})
    U._MATS['tierra_globo'] = mt
    g.pon(bm, 'tierra_globo')
    g.cierra()
    mundo = bpy.context.scene.world or bpy.data.worlds.new('espacio')
    bpy.context.scene.world = mundo
    mundo.use_nodes = True
    fondo = mundo.node_tree.nodes.get('Background')
    if fondo:
        fondo.inputs[0].default_value = (0, 0, 0, 1)


def exporta(nombre, raices):
    """un GLB con los conjuntos indicados (cada uno, su vacío y lo que cuelga de él)"""
    bpy.ops.object.select_all(action='DESELECT')
    n = 0
    for r in raices:
        o = bpy.data.objects.get(r)
        if not o:
            continue
        for q in [o] + list(o.children_recursive):
            q.select_set(True)
            n += 1
    if not n:
        return
    ruta = os.path.join(SALIDA, nombre + '.glb')
    bpy.ops.export_scene.gltf(filepath=ruta, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_normals=True, export_tangents=False,
                              export_texcoords=True, export_animations=False, export_extras=False, export_cameras=False, export_lights=False, export_image_format='AUTO', export_vertex_color='ACTIVE')
    print('EXPORTA', nombre, n, 'objetos', round(os.path.getsize(ruta) / 1e6, 2), 'MB')


def principal():
    os.makedirs(SALIDA, exist_ok=True)
    U.TEX.update(me_texturas.genera(os.path.join(SALIDA, 'tex')))
    import me_cc0
    me_cc0.TEXDIR = os.path.join(SALIDA, 'tex')
    col = U.limpia()
    suelo = Suelo()
    quiero = lambda n: SOLO is None or n in SOLO          # noqa: E731
    tris, extra = {}, {}
    c1, c2, c3, c4 = (col[n] for n in U.COLECCIONES)

    if quiero('terreno'):
        terreno_y_cielo(c1, suelo)

    import me_modulo
    if quiero('modulo'):
        tris['modulo'] = me_modulo.modulo(c2, suelo.en('modulo'), 35).cierra()
        tris['bandera'] = me_modulo.bandera(c2, suelo.en('bandera'), -20).cierra()
        tris['instrumentos'] = me_modulo.instrumentos(c2, suelo.en('instrumentos'), 60).cierra()
        # piedras lunares reales (escaneadas, CC0): tres mallas de 1 m de alto que el juego reparte a cientos por el llano
        rg = U.Grupo('rocas', c2, (0, 0, -300))
        for i, (nm, kw) in enumerate((('moon_rock_01', dict(parte=3)), ('moon_rock_03', {}), ('moon_rock_05', {}))):
            me_cc0.pon(U.Grupo('roca_%d' % i, c2, (i * 3, 0, 0), 0, rg), nm, alto=1., tris=420, px=512, **kw)
        tris['rocas'] = rg.cierra()
    for modulo_py, fn in (('me_base', 'base'), ('me_interior', 'interior'), ('me_rover', 'rover'), ('me_viaje', 'viaje'), ('me_camaras', 'camaras')):
        if not quiero(fn) or not os.path.exists(os.path.join(AQUI, modulo_py + '.py')):
            continue
        mod = __import__(modulo_py)
        r = getattr(mod, fn)({'terreno': c1, 'base': c2, 'camaras': c3, 'viaje': c4}, suelo, LUGARES) or {}
        for k in [k for k in r if not isinstance(r[k], int)]:
            extra[k] = r.pop(k)
        tris.update(r)
        if fn == 'interior' and '--sinluz' not in sys.argv:
            mod.hornea_luz(['interior'])

    print('TRIÁNGULOS', json.dumps(tris), 'total', sum(tris.values()))
    exporta('exterior', ['modulo', 'bandera', 'instrumentos', 'rocas', 'base', 'base_comun', 'rover', 'paneles', 'antena', 'camino'])
    exporta('interior', ['interior'])
    exporta('viaje', ['canon', 'capsula', 'gags', 'visor'])
    json.dump({'tris': tris, 'lugares': LUGARES, **extra}, open(os.path.join(SALIDA, 'modelos.json'), 'w'))
    if '--blend' in sys.argv:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SALIDA, 'moon_explorer.blend'))


principal()
