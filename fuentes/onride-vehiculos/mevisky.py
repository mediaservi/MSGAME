# MEVI SKY · ultraligero pendular (trike de ala delta): cabina-huevo blanca y roja de dos plazas, parabrisas, ala delta, motor con hélice y tres ruedas carenadas.
import sys, math
sys.path.insert(0, '/home/user/veh/src')
from lib import *

TAG = 'mevisky'
random.seed(3)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
Y0 = -1.05; Y1 = 1.4
def un(y): return max(0, min(1, (y - .3) / (Y1 - .3)))
def Bf(y): return .66 * (.3 + .7 * sm(Y0, Y0 + .55, y)) * max(.02, 1 - un(y) ** 2.2) ** .62      # morro redondeado (cartel)
def Zg(y): return (-.53 - .17 * sm(.45, Y1, y) ** 1.6 + .2 * (1 - sm(Y0, Y0 + .5, y))) * (1 - un(y) ** 4) + -.80 * un(y) ** 4
def Zk(y): return (-1.06 + .2 * sm(.5, Y1, y) ** 2 + .42 * (1 - sm(Y0, Y0 + .6, y)) ** 1.5) * (1 - un(y) ** 4) + -.80 * un(y) ** 4
def pod(y, t, off=0.0):
    c = math.cos(t); s = math.sin(t); B = Bf(y); zg = Zg(y); zk = Zk(y)
    return Vector(((B + off) * math.copysign(abs(c) ** .62, c), y, zg - (zg - zk + off) * abs(s) ** .8))
HANG = Vector((0, -.22, 1.52))


def build():
    blanco = M('blanco', color=(.86, .86, .84), rough=.32, dirt=.45, dirtcol=(.25, .25, .27), wear=.15, wearcol=(.6, .6, .6), noise=.12, noisescale=5)
    rojo = M('rojo', color=(.75, .035, .03), rough=.3, dirt=.45, wear=.2, wearcol=(.5, .2, .15), noise=.15, noisescale=6, noisecol=(.5, .02, .02))
    azul = M('azul', color=(.04, .25, .7), rough=.35, dirt=.4)
    amarillo = M('amarillo', color=(.95, .68, .05), rough=.4, dirt=.4)
    gris = M('gris', color=(.16, .17, .19), rough=.55, dirt=.5, bumpnoise=.12, bnscale=220, wear=.3, wearcol=(.4, .4, .42))
    tela = M('tela', color=(.82, .8, .74), rough=.8, bumpnoise=.35, bnscale=320, dirt=.35, noise=.15, noisescale=4)
    telar = M('telar', color=(.72, .04, .03), rough=.75, bumpnoise=.35, bnscale=320, dirt=.35, noise=.2, noisescale=4, noisecol=(.45, .02, .02))
    cojin = M('cojin', color=(.9, .62, .1), rough=.8, bumpnoise=.5, bnscale=240, dirt=.55, wear=.3, wearcol=(.95, .8, .4))
    alu = M('alu', color=(.7, .72, .74), rough=.3, metal=.9, dirt=.5, wear=.3, wearcol=(.9, .9, .9), noise=.2, noisescale=20)
    motor = M('motor', color=(.1, .1, .11), rough=.45, metal=.7, dirt=.6, wear=.5, wearcol=(.5, .5, .5))
    goma = M('goma', color=(.02, .02, .022), rough=.85, bumpnoise=.4, bnscale=120, dirt=.3)
    madera = M('madera', 'rough_wood', size=.5, tint=(.85, .55, .3), sat=1.2, rough=.3, bump=.3, dirt=.4)
    lente = M('lente', color=(.4, .38, .3), rough=.2, emit=(1, .9, .65), estr=1, dirt=.2)
    luzr = M('luzr', color=(.3, 0, 0), rough=.3, emit=(1, .05, .03), estr=1, dirt=0)
    luzv = M('luzv', color=(0, .3, .05), rough=.3, emit=(.05, 1, .2), estr=1, dirt=0)
    pant = M('pant', color=(.02, .06, .1), rough=.2, emit=(.05, .5, .7), estr=1, dirt=0)
    vidrio = M('vidrio', color=(.7, .9, 1), rough=.05, alpha=.25, dirt=0)
    azulp = M('azulp', color=(.2, .42, .62), rough=.3, metal=.55, dirt=.4, dirtcol=(.05, .08, .12), wear=.15, wearcol=(.6, .7, .8), noise=.15, noisescale=5, noisecol=(.14, .32, .5))
    cuero = M('cuero', color=(.3, .12, .05), rough=.45, bumpnoise=.3, bnscale=170, vor=.12, vscale=220, wear=.6, wearcol=(.5, .26, .13), wearrough=.6, dirt=.6, noise=.35, noisescale=6, noisecol=(.2, .07, .03))
    cuero2 = M('cuero2', color=(.12, .05, .025), rough=.5, bumpnoise=.3, bnscale=170, dirt=.6)
    piv = {}

    # ---------------- cabina: bañera blanca con morro rojo y franja
    NS = 34; NT = 17; ys = [Y0 + (Y1 - Y0) * i / (NS - 1) for i in range(NS)]
    iy = next(i for i, y in enumerate(ys) if y > .78)
    o = loft([[pod(y, PI * j / (NT - 1)) for j in range(NT)] for y in ys[:iy + 1]], azulp, closed=False, name='cabina', sharp=0, thick=.03, w=1.1); o.modifiers['sol'].offset = 0
    o = loft([[pod(y, PI * j / (NT - 1)) for j in range(NT)] for y in ys[iy:]], azulp, closed=False, name='morro', sharp=0, thick=.03, w=1.0); o.modifiers['sol'].offset = 0
    # capó delantero (tapa) rojo y salpicadero
    lid = []
    for y in [.5 + (Y1 - .5) * i / 12 for i in range(13)]:
        B = Bf(y); lid.append([(B * math.cos(a), y, Zg(y) + .1 * (B / .66) ** .7 * math.sin(a)) for a in [PI * k / 10 for k in range(11)]])
    o = loft(lid, azulp, closed=False, name='capo', sharp=0, thick=.016, w=1.3); o.modifiers['sol'].offset = 0
    B5 = Bf(.5)
    slab([(B5 * math.cos(a), .5, Zg(.5) + .1 * (B5 / .66) ** .7 * math.sin(a)) for a in [PI * k / 10 for k in range(11)]] + [(-B5 + .04, .5, -.8), (B5 - .04, .5, -.8)], .02, gris, bev=.004, name='salpicadero', w=1.5)
    for (x, r, mt) in ((-.3, .05, pant), (-.16, .04, lente), (0, .055, pant), (.16, .04, lente), (.3, .05, pant)):
        cyl(r + .008, .016, (x, .478, -.52), (PI / 2, 0, 0), alu, n=16, bev=.003, name='reloj_aro', w=1.6)
        cyl(r, .018, (x, .476, -.52), (PI / 2, 0, 0), mt, n=16, bev=0, name='reloj', w=1.8)
    for sx in (-1, 1):
        # franja roja y borda acolchada
        t0 = (0 if sx > 0 else PI) + sx * .2; t1 = (0 if sx > 0 else PI) + sx * .36
        yy = ys[2:iy + 1]; vs = []; fs = []
        for y in yy: vs += [pod(y, t0, .005), pod(y, t1, .005)]
        for i in range(len(yy) - 1): fs.append((i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) if sx > 0 else (i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1))
        mk('franja', vs, fs, gris, sharp=0, wn=False, w=.9)
        tube([Vector((sx * (Bf(y) + .0), y, Zg(y) + .008)) for y in ys[1:iy - 2]], .026, gris, n=8, name='borda', w=1.4)
        # asidero lateral
        xg = Bf(.1) - .05
        pipe([(sx * xg, -.1, Zg(0) + .0), (sx * xg, -.1, Zg(0) + .09), (sx * xg, .3, Zg(0) + .09), (sx * xg, .3, Zg(0))], .013, .035, alu, n=10, name='asa', w=1.4)
    # suelo y parabrisas
    def xat(y, z):
        zg = Zg(y); zk = Zk(y); s = max(0, min(1, (zg - z) / (zg - zk))) ** (1 / .8); return Bf(y) * (max(0, 1 - s * s) ** .5) ** .62
    out = [(xat(y, -.86) - .02, y) for y in [-.62 + 1.1 * i / 12 for i in range(13)]]
    slab([(x, y, -.86) for x, y in out] + [(-x, y, -.86) for x, y in reversed(out)], .02, gris, bev=.004, name='suelo')
    ws = []
    for i in range(6):
        u = i / 5; y = .52 + .62 * u; B = Bf(y) * (1 - .1 * u); h = .44 * (1 - u) ** .6
        ws.append([(B * math.cos(a), y - .2 * math.sin(a) * (1 - u) * .0 - .16 * (math.sin(a)) * (1 - u), Zg(y) + .1 * (Bf(y) / .66) ** .7 * math.sin(a) + h * math.sin(a) ** 1.5) for a in [PI * k / 12 for k in range(13)]])
    loft(ws, vidrio, closed=False, name='parabrisas', sharp=0, sub=1)
    tube(catmull(ws[0], 5), .011, alu, n=8, name='marco_parabrisas', w=1.3)

    # ---------------- asientos
    for sx, cm in ((-1, cuero), (1, cuero)):
        x = sx * .27
        cushion(.5, .5, .07, (x, -.17, -.775), mat=cuero2, r=.035, puff=.008, name='carcasa')
        cushion(.5, .08, .7, (x, -.48, -.45), (.2, 0, 0), cuero2, r=.04, puff=.01, name='carcasa_resp')
        cushion(.42, .44, .07, (x, -.16, -.725), mat=cm, r=.03, puff=.018, name='cojin', w=1.2)
        cushion(.4, .06, .42, (x, -.43, -.5), (.2, 0, 0), cm, r=.03, puff=.016, name='cojin_resp', w=1.2)
        cushion(.26, .06, .13, (x, -.5, -.17), (.2, 0, 0), cuero, r=.03, puff=.012, name='reposacabezas', w=1.1)
        for k in range(4):   # costuras horizontales del cuero
            tube([(x - .19, -.365 - k * .1 * math.sin(.2) - .012, -.64 + k * .1), (x + .19, -.365 - k * .1 * math.sin(.2) - .012, -.64 + k * .1)], .006, cuero2, n=5, name='costura', w=1.0)
        for k in range(3): tube([(x - .2, -.3 + k * .12, -.672), (x + .2, -.3 + k * .12, -.672)], .006, cuero2, n=5, name='costura', w=1.0)
    box(1.1, .5, .08, (0, -.17, -.82), mat=gris, bev=.01, name='base_asientos')

    # ---------------- estructura: mástil, tirante delantero y trapecio de mando (asidero)
    tube([(0, -.62, -.75), (0, -.5, .2), tuple(HANG)], .032, alu, n=10, name='mastil', w=1.0)
    tube([(0, 1.0, Zg(1.0) + .07), (0, .55, .5), tuple(HANG + Vector((0, .1, -.06)))], .022, alu, n=8, name='tirante', w=1.2)
    BY = .4; BZ = -.36
    pipe([tuple(HANG + Vector((-.04, .12, -.05))), (-.74, BY, BZ), (.74, BY, BZ), tuple(HANG + Vector((.04, .12, -.05)))], .019, .06, alu, n=10, name='trapecio', w=1.6)
    for sx in (-1, 1): tube([(sx * .1, BY, BZ), (sx * .5, BY, BZ)], .026, gris, n=12, name='funda', w=1.7)
    cyl(.05, .1, tuple(HANG), (0, PI / 2, 0), motor, n=14, bev=.01, name='cuelgue')

    # ---------------- ala delta (pieza «ala»): vela blanca con puntas rojas, borde de ataque, quilla y sables
    piv['ala'] = tuple(HANG)
    ZA = HANG.z + .06; SPAN = 4.6; NOSE = 1.75; TIPY = -1.25; TE0 = -1.55
    def le(u): return Vector((SPAN * u, NOSE + (TIPY - NOSE) * u ** .92, ZA + .22 * u ** 1.3))             # borde de ataque
    def te(u): return Vector((SPAN * u, TE0 + (TIPY - .28 - TE0) * u ** 1.6 + .14 * math.sin(PI * u * 5) * 0, ZA - .04 + .26 * u ** 1.3))
    def sec(u, sx):
        a = le(u); b = te(u); out = []
        for k in range(10):
            t = k / 9; p = a.lerp(b, t); th = .055 * math.sin(PI * t ** .6) * (1 - .6 * u) + .004; out.append(Vector((sx * p.x, p.y, p.z + th)))
        for k in range(9, -1, -1):
            t = k / 9; p = a.lerp(b, t); th = .012 * math.sin(PI * t ** .6); out.append(Vector((sx * p.x, p.y, p.z - th)))
        return out
    us = [0, .1, .22, .34, .46, .58, .7, .8, .9, .97, 1.0]
    for sx in (-1, 1):
        for (i0, i1, mt, nm) in ((0, 10, telar, 'vela_sup'), (10, 20, tela, 'vela_inf')):
            o = loft([sec(u, sx)[i0:i1] for u in us], mt, closed=False, name=nm, sharp=0, part='ala', w=.5)
            bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
            zs = sum(f.normal.z for f in bm.faces)
            if (zs < 0) == (i0 == 0): bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
            bm.to_mesh(o.data); bm.free()
        tube([Vector((sx * le(u).x, le(u).y + .02, le(u).z + .01)) for u in us], .05, telar, n=8, name='borde_ataque', part='ala', w=.5)
        for u in us[1:9]:   # sables
            a = le(u); b = te(u); tube([Vector((sx * a.x, a.y, a.z + .05 * (1 - .6 * u))), Vector((sx * a.lerp(b, .5).x, a.lerp(b, .5).y, a.lerp(b, .5).z + .062 * (1 - .6 * u))), Vector((sx * b.x, b.y, b.z + .012))], .008, alu, n=4, name='sable', part='ala', w=.3)
        tp = le(1.0); sphere(.05, (sx * tp.x, tp.y - .1, tp.z), luzr if sx < 0 else luzv, u=10, v=6, name='luz_punta', part='ala', w=.5)
        # cables del ala al trapecio
        tube([(sx * .74, BY, BZ), tuple(Vector((sx * le(.55).x, le(.55).y - .5, le(.55).z)))], .004, motor, n=4, name='cable', w=.3)
    tube([(0, NOSE - .05, ZA + .0), (0, TE0 - .1, ZA - .03)], .035, alu, n=8, name='quilla', part='ala', w=.5)
    tube([(0, NOSE - .7, ZA - .01), (0, NOSE - .7, ZA + .5)], .014, alu, n=6, name='torre', part='ala', w=.4)
    for sx in (-1, 1): tube([(0, NOSE - .7, ZA + .5), tuple(Vector((sx * le(.7).x, le(.7).y - .4, le(.7).z + .06)))], .004, motor, n=4, name='cable_sup', part='ala', w=.3)

    # ---------------- motor y hélice (pieza «helice»)
    ez = -.28; ey = -1.0
    box(.3, .36, .26, (0, ey, ez), mat=motor, bev=.03, seg=3, name='motor', w=.8)
    for sx in (-1, 1):
        for k in range(2): cyl(.06, .16, (sx * .2, ey - .08 + k * .16, ez + .04), (0, PI / 2, 0), alu, n=14, bev=.008, name='cilindro', w=.7)
        pipe([(sx * .26, ey, ez + .04), (sx * .32, ey - .1, ez - .1), (sx * .2, ey - .2, ez - .22), (sx * .1, ey + .2, ez - .25)], .022, .06, alu, n=8, name='escape', w=.6)
    tube([(0, -.62, -.6), (0, ey + .15, ez - .12)], .03, alu, n=8, name='bancada', w=.6)
    hc = (0, ey - .26, ez); piv['helice'] = hc
    lathe([(0, .09), (.03, .07), (.055, .02), (.06, -.03), (0, -.03)], hc, (PI / 2, 0, 0), alu, n=16, name='cono_helice', part='helice', w=.8)
    for k in range(2):
        an = PI * k; secs = []
        for i in range(9):
            r = .06 + .72 * i / 8; ch = .075 * math.sin(PI * (.18 + .8 * i / 8)) ** .7 + .012; tw = .9 - .65 * i / 8; th = .012 * (1 - .7 * i / 8) + .003
            ring = []
            for j in range(8):
                a = 2 * PI * j / 8; px = ch * math.cos(a); py = th * math.sin(a)
                ring.append(Vector((px * math.cos(tw) - py * math.sin(tw), px * math.sin(tw) + py * math.cos(tw), r)))
            secs.append(ring)
        o = loft(secs, motor, closed=True, name='pala', sharp=0, part='helice', w=.8)
        o.matrix_world = Matrix.Translation(hc) @ Matrix.Rotation(an, 4, 'Y')
        o2 = loft([secs[7], secs[8]], motor, closed=True, name='pala_punta', sharp=0, part='helice', w=.8); o2.matrix_world = Matrix.Translation(hc) @ Matrix.Rotation(an, 4, 'Y') @ Matrix.Scale(1.03, 4)

    # ---------------- tren: rueda de morro y dos traseras carenadas
    def rueda(c, r=.15, wd=.1):
        lathe([(r * .45, -wd / 2), (r * .85, -wd / 2), (r, -wd * .2), (r, wd * .2), (r * .85, wd / 2), (r * .45, wd / 2)], c, (0, PI / 2, 0), goma, n=20, name='rueda', w=.5)
        cyl(r * .5, wd * .8, c, (0, PI / 2, 0), alu, n=14, bev=.006, name='llanta', w=.5)
    nw = (0, 1.02, -1.2); rueda(nw, .14, .09)
    for sx in (-1, 1): tube([(sx * .07, 1.0, Zk(1.0) + .05), (sx * .07, nw[1], nw[2])], .016, alu, n=6, name='horquilla', w=.5)
    for sx in (-1, 1):
        c = (sx * .88, -.5, -1.2); rueda(c, .15, .1)
        sp = sphere(1, (c[0], c[1] + .03, c[2] + .06), rojo, u=18, v=10, sca=(.085, .34, .17), name='carenado_rueda', w=.7)
        tube([(sx * .5, -.4, -.9), (c[0], c[1], c[2] + .12)], .026, alu, n=8, name='pata', w=.6)
        tube([(sx * .4, .1, -.98), (c[0], c[1] + .05, c[2] + .12)], .016, alu, n=6, name='pata2', w=.5)
    # faro de aterrizaje en el morro
    lathe([(.05, 0), (.058, .012), (.05, .03), (0, .036)], (0, Y1 - .09, Zg(Y1 - .09) - .09), (-PI / 2 - .3, 0, 0), lente, n=16, name='faro', sharp=0, w=.8)
    return piv


if __name__ == '__main__':
    mode = sys.argv[-1]
    reset(); piv = build()
    print('OBJETOS', len(OBJS))
    if mode == 'prev':
        previews(TAG, samples=24, dist=7.5, z0=.1)
    else:
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, pivots=piv, emis=True, wfun=lambda c, n: (.45 if c.z > 1.2 else 1.0))
        export(TAG, objs + glass, {'ojo': (.27, 0, 0), 'mevi': (-.27, .27, -.75), 'agarre': (0, .4, -.36)})
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
