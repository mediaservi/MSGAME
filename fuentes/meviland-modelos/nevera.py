# Interior de la Nevera Gigante de MEVILAND: cámara con forro nervado, cuatro baldas de cristal con marcos cromados y soportes, cajones, bandejas de puerta con botellas, luz LED, ventilador, termostato y carámbanos.
# Unidades = unidades del juego. Ejes Blender: x derecha, y hacia el fondo, z arriba. Frente abierto en y = -3,1; fondo en y = +3,1.
import sys; sys.path.insert(0, '.')
from comun import *
import random

def construye():
    lib.reset(); OBJS.clear(); random.seed(7)
    X, Y0, Y1, H = 6.2, -3.1, 3.1, 7.4; t = .32
    forro = pm('forro', hexc('#cfe3f2'), .35, 0, coat=.3); fondo = pm('fondo', hexc('#4d86b3'), .4, .05); costado = pm('costado', hexc('#e4f0f8'), .35)
    cromo = pm('cromo', hexc('#dfe6ee'), .3, .25); goma = pm('goma', hexc('#1d2530'), .8); led = pm('led', hexc('#f4fbff'), .3, 0, emit=hexc('#eaf7ff'), estr=3.0)
    vidrio = pm('vidrio', hexc('#cfeeff'), .03, 0, alpha=.35); azul = pm('azulcajon', hexc('#8fd0ff'), .2, 0, alpha=.7); gris = pm('gris', hexc('#8a99a8'), .45, .15)
    hielo = pm('hielo', hexc('#e8fbff'), .06, 0, alpha=.85); rojo = pm('rojo', hexc('#e8413c'), .3); amar = pm('amar', hexc('#ffd23f'), .3); verde = pm('verde', hexc('#3fc36a'), .3); blanco = pm('blanco', hexc('#ffffff'), .4)
    # paredes del forro (huecas por dentro)
    box(2 * X, 2 * (Y1 - Y0) / 2 + .0, t, (0, 0, -t / 2 + 0.0), mat=forro, bev=.06, seg=3, name='suelo') if False else None
    box(2 * X + 2 * t, Y1 - Y0 + t, t, (0, (Y0 + Y1) / 2 + t / 2, -t / 2), mat=forro, bev=.07, seg=3, name='suelo')
    box(2 * X + 2 * t, Y1 - Y0 + t, t, (0, (Y0 + Y1) / 2 + t / 2, H + t / 2), mat=forro, bev=.07, seg=3, name='techo')
    box(2 * X + 2 * t, t, H + 2 * t, (0, Y1 + t / 2, H / 2), mat=fondo, bev=.07, seg=3, name='fondo')
    box(t, Y1 - Y0 + t, H + 2 * t, (-X - t / 2, (Y0 + Y1) / 2 + t / 2, H / 2), mat=costado, bev=.07, seg=3, name='pared_i')
    box(t, Y1 - Y0 + t, H + 2 * t, (X + t / 2, (Y0 + Y1) / 2 + t / 2, H / 2), mat=costado, bev=.07, seg=3, name='pared_d')
    # nervaduras verticales del fondo
    for i in range(33): box(.12, .08, H - .5, (-X + .4 + i * (2 * X - .8) / 32, Y1 - .04, H / 2), mat=pm('nervio', hexc('#5f9ac6'), .35), bev=.02, name='nervio')
    # luz LED del techo + difusor
    box(7.6, 1.4, .1, (0, 1.0, H - .02), mat=led, bev=.03, name='led'); box(8.0, 1.7, .08, (0, 1.0, H + .01), mat=blanco, bev=.03, name='marco_led') if False else None
    # ventilador (rejilla circular) arriba a la izquierda del fondo
    cyl(.95, .06, (-4.7, Y1 - .09, 6.3), (PI / 2, 0, 0), mat=gris, n=40, bev=.01, name='ventilador')
    for k in range(7): box(1.7, .06, .07, (-4.7, Y1 - .13, 5.6 + k * .23), mat=goma, bev=.015, name='reja')
    # termostato en la pared derecha
    cyl(.5, .14, (X - .08, 1.6, 6.6), (0, PI / 2, 0), mat=cromo, n=32, bev=.02, name='term'); box(.05, .08, .38, (X - .17, 1.6, 6.78), mat=pm('marca', hexc('#ff4fb4'), .3, 0, emit=hexc('#ff4fb4'), estr=1), bev=.01, name='marca')
    # baldas de cristal: marco cromado + soportes en las paredes
    for sy in (.4, 1.7, 3.0, 4.3):
        z = sy - .04
        box(2 * X - .5, 4.9, .08, (0, .55, z), mat=vidrio, bev=.02, seg=2, name='cristal_balda')
        for sx in (-1, 1): box(.14, 4.9, .14, (sx * (X - .32), .55, z - .02), mat=cromo, bev=.04, seg=3, name='canto_lat')
        box(2 * X - .5, .16, .16, (0, -1.9, z - .02), mat=cromo, bev=.05, seg=3, name='canto_frontal')
        box(2 * X - .5, .12, .16, (0, 3.0, z + .04), mat=cromo, bev=.04, seg=3, name='tope')
        for sx in (-1, 1): box(.22, 1.2, .26, (sx * (X - .15), 2.5, z - .12), mat=gris, bev=.04, name='soporte')
    # cajones de verduras bajo la primera balda
    for sx in (-1, 1):
        box(5.2, 3.4, .28, (sx * 3.05, -.8, .2 - .04), mat=azul, bev=.05, seg=2, name='cajon'); box(.1, 3.4, .1, (sx * 3.05, -.8, .06), mat=cromo, bev=.02, name='riel_c') if False else None
        box(1.6, .18, .12, (sx * 3.05, -2.55, .36), mat=cromo, bev=.04, name='tirador')
    # bandejas de puerta con botellas, en las dos paredes
    def botella(x, y, z, col, h=1.5, r=.28):
        lathe([(0, 0), (r, 0), (r * 1.05, .06 * h), (r * 1.05, .62 * h), (r * .8, .72 * h), (r * .36, .84 * h), (r * .36, .95 * h), (r * .42, .95 * h), (r * .42, h), (0, h)], (x, y, z), mat=col, n=24, name='botella')
    for sx in (-1, 1):
        for zz in (2.2, 5.0):
            xw = sx * (X - .5)
            box(.9, 4.2, .08, (xw, -.3, zz), mat=vidrio, bev=.02, name='bandeja'); box(.9, .08, .5, (xw, -2.4, zz + .24), mat=azul, bev=.02, name='frente_bandeja'); box(.9, 4.2, .08, (xw, -.3, zz - .04), mat=cromo, bev=.02, name='fondo_bandeja') if False else None
            for i, c in enumerate((rojo, amar, verde, blanco)): botella(xw + random.uniform(-.1, .1), -1.9 + i * 1.0, zz + .05, c, h=random.uniform(1.2, 1.7))
    # carámbanos en el borde del techo y en los marcos (lathe cónico, algo curvados)
    for i in range(46):
        x = -X + .5 + i * (2 * X - 1) / 45 + random.uniform(-.1, .1); y = random.uniform(-2.9, -2.3) if i % 3 else random.uniform(1.0, 3.0); h = random.uniform(.5, 1.7); r = random.uniform(.07, .17)
        lathe([(0, -h), (r * .25, -h * .75), (r * .6, -h * .35), (r, 0), (0, 0)], (x, y, H - .02), mat=hielo, n=10, name='caramb')
    for i in range(16):   # escarcha: cristalillos en las esquinas del fondo
        sx = -1 if i % 2 else 1; lathe([(0, 0), (.16, .12), (.1, .5), (0, .8)], (sx * (X - .1 - random.random() * .8), Y1 - .5, random.uniform(.5, 7)), (random.uniform(-.5, .5), random.uniform(-.5, .5), 0), hielo, n=8, name='escarcha')
    for o in list(bpy.context.scene.objects):
        if o.type == 'MESH':
            for p in o.data.polygons: p.use_smooth = True
    export_glb('nevera')

if __name__ == '__main__':
    construye()
    if 'prev' in sys.argv:
        preview('nevera', [('frente', (0, -11, 3.6), (0, 0, 3.4), 55), ('tres', (7, -9, 5.5), (0, 1, 3.2), 50)], samples=40)
