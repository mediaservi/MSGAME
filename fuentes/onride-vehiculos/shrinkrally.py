# SHRINK RALLY · monster truck nº 7 según la ficha aprobada (shrinkrally/camion-v1.jpg).
# Pickup corta: delante naranja, detrás turquesa, franjas amarilla y naranja oscura que suben en diagonal tras la puerta,
# pasos de rueda turquesa muy marcados, cara de dibujo animado (ojos y sonrisa), defensa cromada con cabrestante y gancho naranja,
# jaula naranja con barras turquesa, caja con suelo estriado, llantas turquesa con buje y tuercas naranja, muelles oscuros con
# amortiguador cromado a la vista bajo los pasos de rueda, y desgaste: arañazos, desconchones, aristas peladas y barro.
# Medidas tomadas de la vista lateral de la ficha, con los ojos de quien viaja a 2,1 m del camino.
# Uso: python3 shrinkrally.py prev [vistas,separadas,por,comas]  |  python3 shrinkrally.py 2048 (hornea y exporta)
import sys, math
sys.path.insert(0, '/home/user/veh/src')
from lib import *
from lib import _sel

TAG = 'shrinkrally'
ANC2 = []
RZ = -2.1                          # camino (ojos a 2,1 m del suelo)
R = .54; WW = .70; WX = 1.05       # neumático: radio, ancho, centro en x
AY = [1.09, -.95]                  # ejes (delante, detrás)
AZ = RZ + R                        # centro de rueda
HW = .75                           # media anchura de la carrocería
ZB = -1.0                          # bajos de la carrocería
ZC = -.38                          # línea de cintura (puertas y caja)
YF = 1.41; YR = -1.42              # morro y compuerta
MX = .58                           # muelles: x
LM = .79                           # largo del muelle (lo usa onride-vehiculos.js)
F2 = .80                           # 2.ª fila: 0,80 m detrás de la 1.ª (INFO.shrinkrally.fila2 en onride-vehiculos.js)
ZT = AZ + .03 + LM                 # apoyo alto del muelle
WELL = [(1.09, .53, 1.40, -.60), (-.95, -1.24, -.40, -.56)]   # pasos de rueda: (centro, y0, y1, techo del hueco)
random.seed(7)


# ---------------------------------------------------------------- pintura con franjas (coordenadas del objeto = mundo)
def pintura():
    """Carrocería: naranja delante, turquesa detrás y abajo, franja amarilla y naranja oscura que sube tras la puerta, raya del capó.
    Desgaste: aristas peladas, arañazos finos, desconchones, suciedad en los rincones y barro de abajo arriba."""
    m = bpy.data.materials.new('carro'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    for n in list(N): N.remove(n)
    out = N.new('ShaderNodeOutputMaterial'); bs = N.new('ShaderNodeBsdfPrincipled'); L.new(bs.outputs[0], out.inputs[0])
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0])
    X, Y, Z = sp.outputs[0], sp.outputs[1], sp.outputs[2]

    def op(o, a, b=None, clamp=False):
        n = N.new('ShaderNodeMath'); n.operation = o; n.use_clamp = clamp
        for i, v in enumerate((a, b)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]

    def mix(f, a, b):
        n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'
        for s_, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, (int, float)): n.inputs[s_].default_value = v
            elif isinstance(v, tuple): n.inputs[s_].default_value = (*v, 1)
            else: L.new(v, n.inputs[s_])
        return n.outputs[2]

    def noise(sc, det=4, vec=None):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det
        L.new(vec or tc.outputs['Object'], n.inputs['Vector']); return n.outputs[0]

    gt = lambda a, b: op('GREATER_THAN', a, b)
    lt = lambda a, b: op('LESS_THAN', a, b)
    band = lambda v, a, b: op('MULTIPLY', gt(v, a), lt(v, b))
    AX = op('ABSOLUTE', X)
    # línea de la franja zS(y): a −0,70 en la puerta; desde y = −0,08 (tras el número) sube en diagonal y sale por la cintura en el borde trasero de la puerta
    zs = op('MAXIMUM', op('MINIMUM', op('ADD', op('MULTIPLY', op('SUBTRACT', -.08, Y), 1.1), -.70), -.20), -.70)
    d = op('SUBTRACT', Z, zs)
    NAR = (.70, .13, .02); NAR2 = (.62, .085, .016); AMA = (.79, .45, .045); TUR = (.012, .25, .26)
    lado = mix(gt(d, 0), TUR, NAR)                                    # turquesa abajo y detrás, naranja arriba
    lado = mix(band(d, -.10, 0), lado, AMA)
    lado = mix(band(d, -.19, -.10), lado, NAR2)
    # en el centro (morro, capó, compuerta y caja) no hay franjas laterales
    cen = NAR
    capo = op('MULTIPLY', gt(Y, .40), gt(Z, -.53))
    cen = mix(op('MULTIPLY', capo, lt(AX, .26)), cen, TUR)           # raya turquesa del capó
    cen = mix(op('MULTIPLY', capo, band(AX, .26, .38)), cen, AMA)   # con filos amarillos
    caja = op('MULTIPLY', lt(Y, -.56), lt(Z, ZC - .005))
    tapa = op('MULTIPLY', lt(Y, YR + .04), op('MULTIPLY', lt(AX, .60), gt(Z, -.86)))   # compuerta naranja con marco turquesa
    cen = mix(op('MULTIPLY', caja, op('SUBTRACT', 1.0, tapa, True)), cen, TUR)
    cen = mix(op('MULTIPLY', lt(Y, -.56), gt(Z, ZC - .005)), cen, TUR)
    col = mix(gt(AX, .62), cen, lado)
    # arañazos: ruido muy estirado (líneas finas) que deja ver la imprimación clara
    def rayas(k, ang, sc, um):
        st = N.new('ShaderNodeVectorMath'); st.operation = 'MULTIPLY'; st.inputs[1].default_value = k; L.new(tc.outputs['Object'], st.inputs[0])
        rt = N.new('ShaderNodeVectorRotate'); rt.rotation_type = 'X_AXIS'; rt.inputs['Angle'].default_value = ang; L.new(st.outputs[0], rt.inputs['Vector'])
        return op('MULTIPLY', band(noise(sc, 2, rt.outputs[0]), .497, .503), gt(noise(2.6, 2), um + .12))
    ara = op('MAXIMUM', rayas((9, 1.2, 9), .35, 14, .52), rayas((9, 1.6, 9), -.5, 11, .55))
    # desconchones sueltos
    vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 34; L.new(tc.outputs['Object'], vo.inputs['Vector'])
    ch = op('MULTIPLY', lt(vo.outputs['Distance'], .10), gt(noise(5, 3), .70))
    # aristas peladas
    bv = N.new('ShaderNodeBevel'); bv.samples = 6; bv.inputs['Radius'].default_value = .02
    ge = N.new('ShaderNodeNewGeometry'); dt = N.new('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; L.new(bv.outputs[0], dt.inputs[0]); L.new(ge.outputs['Normal'], dt.inputs[1])
    ed = gt(op('MULTIPLY', op('SUBTRACT', 1.0, dt.outputs['Value']), noise(20, 6)), .045)
    pel = op('MAXIMUM', op('MAXIMUM', ara, ch), ed)
    col = mix(op('MULTIPLY', pel, .85), col, (.62, .55, .44))
    # suciedad en los rincones
    ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .12; ao.samples = 8
    col = mix(op('MULTIPLY', op('SUBTRACT', 1.0, op('POWER', ao.outputs['AO'], 1.4)), .6, True), col, (.07, .05, .03))
    # barro: sube desde los bajos con borde irregular, más salpicaduras sueltas
    al = op('ADD', Z, op('MULTIPLY', noise(6, 5), .30))
    ba = op('MULTIPLY', op('SUBTRACT', 1.0, op('MULTIPLY', op('SUBTRACT', al, -.84), 4.0), True), .9, True)
    vo2 = N.new('ShaderNodeTexVoronoi'); vo2.inputs['Scale'].default_value = 22; L.new(tc.outputs['Object'], vo2.inputs['Vector'])
    sal = op('MULTIPLY', op('MULTIPLY', lt(vo2.outputs['Distance'], .11), lt(Z, -.58)), gt(noise(4, 2), .45))
    ba = op('MAXIMUM', ba, op('MULTIPLY', sal, .8))
    col = mix(ba, col, (.16, .10, .055))
    L.new(col, bs.inputs['Base Color'])
    L.new(op('ADD', .28, op('MULTIPLY', op('MAXIMUM', ba, pel), .4)), bs.inputs['Roughness'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .002
    L.new(op('SUBTRACT', 1.0, op('MAXIMUM', ara, ch)), bp.inputs['Height']); L.new(bp.outputs[0], bs.inputs['Normal'])
    return m


# ---------------------------------------------------------------- carrocería
def carroceria(car, liner, int_):
    """Un sólido (loft de secciones superelípticas) menos el habitáculo, la caja y los pasos de rueda (booleanas exactas)."""
    secs = []
    ys = [YR + .06 - .06 * math.cos(PI / 2 * k / 5) for k in range(0, 5)] + [YR + .06 + (YF - .14 - YR - .06) * k / 24 for k in range(0, 25)] + [YF - .14 + .14 * math.sin(PI / 2 * k / 6) for k in range(1, 7)]
    ys = sorted(set(round(v, 5) for v in ys))
    for yy in ys:
        if yy > .42: u = (yy - .42) / (YF - .42); zt = -.33 - .14 * u ** 1.4      # capó: baja un poco hacia el morro, con lomo
        else: zt = ZC
        zb = ZB; hw = HW - .03 * max(0, (yy - .9) / (YF - .9)) ** 2
        if yy > YF - .14:
            k = min(1, (yy - (YF - .14)) / .14); s_ = math.sqrt(max(0, 1 - k * k)); r_ = .14
            hw -= r_ * (1 - s_); zt -= r_ * (1 - s_); zb += .05 * (1 - s_)
        if yy < YR + .06:
            k = min(1, ((YR + .06) - yy) / .06); s_ = math.sqrt(max(0, 1 - k * k)); r_ = .06
            hw -= r_ * (1 - s_); zt -= r_ * (1 - s_); zb += r_ * (1 - s_)
        crown = .035 if yy > .42 else .0
        ring = []
        for j in range(44):
            t = 2 * PI * j / 44; c_ = math.cos(t); s_ = math.sin(t); ex = .16
            xx = hw * math.copysign(abs(c_) ** ex, c_); zz = (zt + zb) / 2 + (zt - zb) / 2 * math.copysign(abs(s_) ** ex, s_)
            if s_ > 0: zz += crown * (1 - (xx / hw) ** 2)
            ring.append((xx, yy, zz))
        secs.append(ring)
    body = loft(secs, car, name='carroceria', w=1.2)
    cut = []

    def cutter(sx, sy, sz, loc, mat, rnd=.0, name='c'):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts: v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
        if rnd: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs(e.verts[0].co.x - e.verts[1].co.x) > 1e-6], offset=rnd, segments=8, profile=.5, affect='EDGES')
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        o.location = loc; me.materials.append(mat); cut.append(o); return o

    def boole(o, op_):
        md = body.modifiers.new('b', 'BOOLEAN'); md.operation = op_; md.object = o; md.solver = 'EXACT'; md.material_mode = 'TRANSFER'
        _sel([body]); bpy.ops.object.modifier_apply(modifier=md.name)
    boole(cutter(1.36, .98, 1.2, (0, -.07, -.84 + .6), int_, .03, 'hab'), 'DIFFERENCE')      # habitáculo abierto
    boole(cutter(1.36, .86, 1.2, (0, -.93, -.84 + .6), int_, .03, 'caja'), 'DIFFERENCE')     # caja abierta
    for sx in (-1, 1): boole(cutter(.30, .92, .44, (sx * .59, -.82, -.94 + .22), int_, .1, 'tina'), 'UNION')   # bañeras de las ruedas traseras
    for (c, y0, y1, top) in WELL:                                                             # pasos de rueda de x = ±0,48 hacia fuera
        for sx in (-1, 1):
            h = top - (AZ - .4); boole(cutter(1.0, y1 - y0, h, (sx * .98, (y0 + y1) / 2, (AZ - .4) + h / 2), liner, .26, 'paso'), 'DIFFERENCE')
    for o in cut: bpy.data.objects.remove(o)
    for p in body.data.polygons: p.use_smooth = True
    body.data.set_sharp_from_angle(angle=math.radians(38))
    md = body.modifiers.new('wn', 'WEIGHTED_NORMAL'); md.keep_sharp = True; md.weight = 60
    return body


def aleta(mat, c, y0, y1, top, sx):
    """Paso de rueda turquesa: banda gruesa que bordea el hueco por fuera y baja hasta los bajos, con reborde."""
    rr = .26; pts = []
    for k in range(7): pts.append((y1, ZB + (top - rr - ZB) * k / 6))
    for k in range(1, 9): a = PI / 2 * k / 8; pts.append((y1 - rr + rr * math.cos(a), top - rr + rr * math.sin(a)))
    for k in range(1, 9): pts.append((y1 - rr + (-(y1 - y0) + 2 * rr) * k / 8, top))
    for k in range(1, 9): a = PI / 2 + PI / 2 * k / 8; pts.append((y0 + rr + rr * math.cos(a), top - rr + rr * math.sin(a)))
    for k in range(1, 7): pts.append((y0, top - rr - (top - rr - ZB) * k / 6))
    P = [Vector(p) for p in pts]; n = len(P); vs = []; fs = []
    W_ = .09; D0 = HW - .05; D1 = HW + .06; cen = Vector(((y0 + y1) / 2, top - .35))
    for i in range(n):
        a = P[max(0, i - 1)]; b = P[min(n - 1, i + 1)]; t = (b - a).normalized(); nr = Vector((-t.y, t.x))
        if (P[i] + nr * .01 - cen).length < (P[i] - cen).length: nr = -nr                    # normal hacia fuera del hueco
        p_in = P[i] - nr * .015; p_out = P[i] + nr * W_
        for (q, xx) in ((p_in, D0), (p_in, D1 - .02), (p_in + nr * .03, D1), (p_out - nr * .015, D1), (p_out, D1 - .035), (p_out, D0)):
            vs.append(Vector((sx * xx, q.x, q.y)))
    m = 6
    for i in range(n - 1):
        for j in range(m - 1): fs.append((i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1))
    for i in (0, n - 1): fs.append(tuple(i * m + j for j in range(m)))
    o = mk('aleta', vs, fs, mat, sharp=50, wn=False, w=1.0)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()
    return o


def siete(cx, cy, cz, nrm, sc, mat, w=1.0, dep=.014, rot=None):
    """«7» de trazo grueso con el pie inclinado, como el de la ficha. nrm = ±1: cara en ±x (se lee desde ese lado)."""
    pts = [(-.40, .50), (.42, .50), (.42, .33), (.06, -.18), (-.04, -.50), (-.30, -.50), (-.20, -.14), (.10, .30), (-.40, .30)]
    pts = [(a * sc, b * sc) for a, b in pts]
    return prism(pts, dep, (cx, cy, cz), rot or (0, 0, PI / 2 * (1 if nrm > 0 else -1)), mat, bev=.002, seg=1, name='siete', w=w)


def tubo_abierto(prof, loc, mat, n=40, name='neumatico', **k):
    """Neumático: perfil [(radio, x)] girado alrededor del eje x, SIN tapas (la llanta queda a la vista)."""
    vs = []; fs = []; cx, cy, cz = loc; m = len(prof)
    for i in range(n):
        a = 2 * PI * i / n
        for r_, xx in prof: vs.append((cx + xx, cy + r_ * math.cos(a), cz + r_ * math.sin(a)))
    for i in range(n):
        i2 = (i + 1) % n
        for j in range(m - 1): fs.append((i * m + j, i * m + j + 1, i2 * m + j + 1, i2 * m + j))
    o = mk(name, vs, fs, mat, sharp=40, **k)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(o.data); bm.free()
    return o


def rueda(sx, y, nm, goma, llanta, nar, oscu):
    """Neumático de monster truck (tacos grandes alternos, hombro con tacos, letras en relieve) y llanta turquesa casi a ras del flanco."""
    x = sx * WX; wd = WW; rb = .26                                  # radio del talón
    pr = [(rb, -wd * .44), (R * .70, -wd * .5), (R * .86, -wd * .5), (R * .93, -wd * .46), (R * .975, -wd * .36), (R * .99, -wd * .18), (R * .99, wd * .18), (R * .975, wd * .36), (R * .93, wd * .46), (R * .86, wd * .5), (R * .70, wd * .5), (rb, wd * .44)]
    tubo_abierto(pr, (x, y, AZ), goma, n=40, name='neumatico', part=nm, w=.9)
    K = 22
    for k in range(K):
        a = 2 * PI * k / K
        for row in (-1, 1):
            aa = a + (PI / K if row > 0 else 0); rr_ = R * .975 + .006
            eu = (Euler((aa - PI / 2, 0, 0)).to_matrix() @ Euler((0, 0, row * .50)).to_matrix()).to_euler('XYZ')   # chevron en el plano de la banda
            box(wd * .40, .085, .032, (x + row * wd * .20, y + rr_ * math.cos(aa), AZ + rr_ * math.sin(aa)), tuple(eu), goma, bev=0, name='taco', part=nm, w=.55)
            rs = R * .90
            box(.04, .11, .045, (x + row * wd * .47, y + rs * math.cos(aa), AZ + rs * math.sin(aa)), (aa - PI / 2, 0, 0), goma, bev=0, name='taco_h', part=nm, w=.5)
    for k in range(26):   # letras del flanco
        if (k // 6) % 2: continue
        a = 2 * PI * k / 26 + .1
        box(.006, .016, .03, (x + sx * wd * .505, y + R * .8 * math.cos(a), AZ + R * .8 * math.sin(a)), (a, 0, 0), goma, bev=0, name='letra', part=nm, w=.5)
    lathe([(rb + .012, -wd * .40), (rb + .028, -wd * .46), (rb + .015, -wd * .49), (rb - .03, -wd * .49), (rb - .05, -wd * .40), (rb - .05, wd * .40), (rb - .03, wd * .49), (rb + .015, wd * .49), (rb + .028, wd * .46), (rb + .012, wd * .40)], (x, y, AZ), (0, PI / 2, 0), llanta, n=40, name='aro', part=nm, w=1.1)
    cyl(rb - .045, .03, (x + sx * wd * .30, y, AZ), (0, PI / 2, 0), llanta, n=36, bev=.008, name='cara_llanta', part=nm, w=1.1)
    lathe([(rb - .05, -.04), (rb - .045, .0), (rb - .10, .03), (rb - .12, .03)], (x + sx * wd * .33, y, AZ), (0, PI / 2 * sx, 0), llanta, n=36, name='plato_llanta', part=nm, w=1.1)
    torus(rb - .085, .016, (x + sx * wd * .36, y, AZ), (0, PI / 2, 0), llanta, n=28, m=6, name='aro_int', part=nm, w=1.0)
    for k in range(8):
        a = 2 * PI * k / 8 + PI / 8
        cyl(.03, .02, (x + sx * wd * .325, y + (rb - .10) * math.cos(a), AZ + (rb - .10) * math.sin(a)), (0, PI / 2, 0), oscu, n=10, bev=0, name='torn', part=nm, w=.9)
    cyl(.12, .06, (x + sx * wd * .39, y, AZ), (0, PI / 2, 0), nar, n=26, bev=.018, name='buje', part=nm, w=1.1)
    cyl(.05, .04, (x + sx * wd * .45, y, AZ), (0, PI / 2, 0), nar, n=16, bev=.012, name='tapa', part=nm, w=1.1)
    for k in range(6):
        a = 2 * PI * k / 6
        cyl(.02, .03, (x + sx * wd * .44, y + .085 * math.cos(a), AZ + .085 * math.sin(a)), (0, PI / 2, 0), nar, n=6, bev=0, name='tuerca', part=nm, w=1.0)


def build():
    car = pintura()
    naj = M('naj', color=(.70, .13, .02), rough=.35, dirt=.3, wear=.15, wearcol=(.5, .45, .4))
    nar = M('nar', color=(.70, .13, .02), rough=.32, dirt=.5, wear=.6, wearcol=(.62, .55, .44))
    tur = M('tur', color=(.012, .25, .26), rough=.32, dirt=.55, wear=.7, wearcol=(.6, .55, .45), noise=.25, noisescale=9, noisecol=(.02, .2, .2))
    tur2 = M('tur2', color=(.012, .25, .26), rough=.5, dirt=.6, wear=.8, wearcol=(.62, .56, .46), noise=.3, noisescale=7, noisecol=(.14, .1, .06))
    ama = M('ama', color=(.79, .45, .045), rough=.45, dirt=.4, wear=.5, wearcol=(.62, .55, .44))
    bla = M('bla', color=(.86, .82, .72), rough=.5, dirt=.45, wear=.5, wearcol=(.55, .5, .42), noise=.3, noisescale=20)
    goma = M('goma', color=(.016, .016, .018), rough=.85, bumpnoise=.4, bnscale=120, dirt=.6, dirtcol=(.09, .06, .035), noise=.22, noisescale=6, noisecol=(.08, .06, .04))
    llanta = M('llanta', color=(.014, .30, .31), rough=.38, dirt=.3, wear=.5, wearcol=(.5, .5, .48), noise=.15, noisescale=10, noisecol=(.07, .06, .04))
    fundi = M('fundi', color=(.10, .10, .11), rough=.6, metal=.6, dirt=.6)
    cromo = M('cromo', color=(.62, .63, .64), rough=.22, metal=1.0, dirt=.6, dirtcol=(.20, .08, .03), noise=.45, noisescale=12, noisecol=(.30, .11, .035))
    acero = M('acero', color=(.42, .43, .44), rough=.35, metal=.9, dirt=.55, noise=.3, noisescale=14, noisecol=(.25, .14, .06))
    oscu = M('oscu', color=(.035, .036, .04), rough=.6, dirt=.4, noise=.3, noisescale=8, noisecol=(.1, .08, .05))
    liner = M('liner', color=(.02, .02, .022), rough=.8, bumpnoise=.3, bnscale=90, dirt=.3, noise=.5, noisescale=5, noisecol=(.09, .065, .04))
    rojo = M('rojo', color=(.65, .03, .02), rough=.25, emit=(1, .1, .05), estr=.25, dirt=.25)
    ambar = M('ambar', color=(.95, .45, .03), rough=.25, emit=(1, .5, .1), estr=.2, dirt=.25)
    luz = M('luz', color=(.95, .9, .75), rough=.15, emit=(1, .9, .6), estr=.4, dirt=.1)
    ojob = M('ojob', color=(.86, .87, .88), rough=.15, dirt=.15)
    iris = M('iris', color=(.42, .45, .48), rough=.12, metal=.3, dirt=.1)
    negro = M('negro', color=(.02, .02, .025), rough=.4, dirt=.1)
    asi = M('asi', color=(.06, .062, .07), rough=.7, bumpnoise=.35, bnscale=140, dirt=.4)
    asi2 = M('asi2', color=(.16, .17, .19), rough=.6, bumpnoise=.3, bnscale=140, dirt=.4)
    chapa = M('chapa', color=(.012, .22, .23), rough=.5, dirt=.7, wear=.9, wearcol=(.55, .5, .42))
    muelle = M('muelle', color=(.58, .60, .62), rough=.25, metal=.95, dirt=.35)
    rojoam = M('rojoam', color=(.6, .05, .03), rough=.35, metal=.3, dirt=.4)
    piv = {}

    # ---------------- carrocería y pasos de rueda turquesa
    carroceria(car, liner, car)
    for (c, y0, y1, top) in WELL:
        for sx in (-1, 1): aleta(tur2, c, y0, y1, top, sx)
    for sx in (-1, 1):
        # estribo cromado bajo la puerta
        pipe([(sx * .78, .50, -1.02), (sx * .80, .44, -1.05), (sx * .80, -.32, -1.05), (sx * .78, -.38, -1.02)], .03, .05, cromo, n=10, fn=5, name='estribo', w=.9)
        for yy in (.3, -.2): tube([Vector((sx * .80, yy, -1.05)), Vector((sx * .62, yy, -1.0))], .018, oscu, n=6, name='estribo_sop', w=.5)
        # puerta: rendijas, tirador y número
        xs = sx * (HW + .002)
        box(.012, .012, .58, (xs, .46, -.69), mat=negro, bev=0, name='rendija', w=1.0)
        box(.012, .012, .46, (xs, -.30, -.64), mat=negro, bev=0, name='rendija', w=1.0)
        torus(.07, .006, (xs, -.23, -.90), (0, PI / 2, 0), negro, n=8, m=4, arc=PI / 2, a0=-PI / 2, name='rendija_esq', w=1.0)
        box(.012, .46, .012, (xs, .14, -.97), mat=negro, bev=0, name='rendija', w=1.0)
        box(.03, .13, .028, (sx * (HW + .012), -.20, -.46), mat=cromo, bev=.008, name='tirador', w=1.0)
        cyl(.21, .016, (sx * (HW + .006), .10, -.64), (0, PI / 2, 0), bla, n=36, bev=.004, name='disco', w=1.2)
        siete(sx * (HW + .016), .10, -.64, sx, .26, tur, w=1.2)
        # rayas cortas en diagonal junto a la trasera de la caja (naranja y amarilla)
        for k, mt_ in enumerate((nar, ama)):
            o = prism([(-.05, .028), (.05, .028), (.0, -.028), (-.10, -.028)], .008, (sx * (HW + .004), -1.12 - k * .12, -.45), (0, 0, PI / 2 * sx), mt_, bev=0, name='rayita', w=.9)
    # ---------------- capó: número
    cyl(.19, .012, (0, .92, -.352), (-.15, 0, 0), bla, n=36, bev=.003, name='disco_capo', w=1.3)
    siete(0, .92, -.342, 1, .24, tur, w=1.3, rot=(-PI / 2 + .15, 0, PI))
    # ---------------- cara: ojos grandes en las esquinas del morro y sonrisa
    for sx in (-1, 1):
        ex, ey, ez = sx * .49, 1.36, -.62
        sphere(.135, (ex, ey, ez), ojob, u=26, v=16, sca=(1, .50, 1), name='ojo', w=1.2)
        torus(.14, .016, (ex, ey + .045, ez), (PI / 2, 0, 0), cromo, n=32, m=8, name='ojo_cerco', w=1.2)
        sphere(.078, (ex - sx * .015, ey + .052, ez - .004), iris, u=18, v=10, sca=(1, .3, 1), name='iris', w=1.2)
        sphere(.036, (ex - sx * .02, ey + .068, ez - .006), negro, u=14, v=8, sca=(1, .3, 1), name='pupila', w=1.2)
        sphere(.013, (ex - sx * .04, ey + .074, ez + .025), ojob, u=8, v=6, name='brillo', w=1.2)
    boca = [(.31 * math.cos(PI + PI * k / 16), -.650 + .105 * math.sin(PI + PI * k / 16) + .025 * math.cos(PI * k / 16) ** 8) for k in range(17)]
    prism(boca + [(.20, -.632), (0, -.628), (-.20, -.632)], .03, (0, YF - .005, 0), (0, 0, 0), negro, bev=.012, seg=2, name='boca', w=1.2)
    # ---------------- defensa delantera cromada, cabrestante y gancho
    box(1.42, .09, .17, (0, 1.55, -.99), mat=cromo, bev=.03, seg=3, name='defensa_placa', w=1.2)
    pipe([(-.44, 1.56, -.95), (-.38, 1.62, -.85), (.38, 1.62, -.85), (.44, 1.56, -.95)], .033, .07, cromo, n=10, fn=6, name='defensa_arco', w=1.2)
    for sx in (-1, 1):
        tube([Vector((sx * .45, 1.52, -.99)), Vector((sx * .42, 1.30, -1.0))], .03, oscu, n=8, name='defensa_sop', w=.6)
        box(.15, .03, .065, (sx * .56, 1.59, -.99), mat=ambar, bev=.01, name='luz_def', w=1.0)
    WC = (.06, 1.65, -1.01)
    cyl(.06, .24, WC, (0, PI / 2, 0), acero, n=18, bev=.004, name='cabrestante', w=1.2)
    for k in range(9): torus(.062, .009, (WC[0] - .10 + .025 * k, WC[1], WC[2]), (0, PI / 2, 0), acero, n=14, m=4, name='cable_vuelta', w=1.0)
    for sx in (-1, 1): cyl(.085, .035, (WC[0] + sx * .135, WC[1], WC[2]), (0, PI / 2, 0), nar, n=20, bev=.008, name='cabr_tapa', w=1.1)
    box(.30, .06, .10, (WC[0], 1.60, -1.01), mat=oscu, bev=.02, name='cabr_base', w=.8)
    tube([Vector((WC[0], 1.70, -1.04)), Vector((0, 1.70, -1.06)), Vector((0, 1.70, -1.08))], .012, oscu, n=6, name='cable', w=1.0)
    gk = [Vector((0, 1.70, -1.08)), Vector((0, 1.71, -1.16)), Vector((0, 1.68, -1.23)), Vector((0, 1.62, -1.23)), Vector((0, 1.60, -1.18)), Vector((0, 1.615, -1.14))]
    tube(catmull(gk, 5), .03, nar, n=10, name='gancho', w=1.3)
    torus(.03, .01, (0, 1.70, -1.075), (0, PI / 2, 0), nar, n=12, m=6, name='gancho_ojo', w=1.0)
    # ---------------- trasera: pilotos, defensa con estribo y escapes
    for sx in (-1, 1):
        box(.11, .05, .22, (sx * .63, YR - .01, -.55), mat=rojo, bev=.014, name='piloto', w=.9)
        box(.11, .045, .07, (sx * .63, YR - .005, -.70), mat=ambar, bev=.012, name='piloto_b', w=.9)
    box(.18, .02, .05, (0, YR - .01, -.50), mat=negro, bev=.01, name='tirador_tr', w=.8)
    box(1.54, .16, .17, (0, YR + .01, -.95), mat=cromo, bev=.03, seg=3, name='defensa_tr', w=.9)
    box(.5, .12, .025, (0, YR - .06, -.885), mat=oscu, bev=.006, name='estribo_tr', w=.8)
    for sx in (-1, 1):
        cyl(.05, .34, (sx * .45, YR - .01, -1.09), (PI / 2, 0, 0), cromo, n=14, bev=.006, name='escape', w=.7)
        cyl(.038, .02, (sx * .45, YR - .18, -1.09), (PI / 2, 0, 0), negro, n=10, bev=0, name='escape_b', w=.6)
    # suelo de la caja: chapa estriada
    box(1.36, .80, .02, (0, -.95, -.835), mat=chapa, bev=.004, name='caja_suelo', w=.8)
    for k in range(7): box(.03, .78, .02, (-.42 + .14 * k, -.95, -.82), mat=chapa, bev=.008, name='estria', w=.8)
    # ---------------- habitáculo: suelo, salpicadero, asientos, volante (conduce Mevi, a la izquierda) y asidero del viajero
    box(1.36, .98, .02, (0, -.07, -.835), mat=oscu, bev=.004, name='suelo_cab', w=.9)
    box(1.36, .16, .14, (0, .40, -.42), (-.25, 0, 0), asi2, bev=.03, name='salpicadero', w=1.4)
    box(1.34, .1, .03, (0, .34, -.36), (-.15, 0, 0), tur, bev=.012, name='salp_borde', w=1.4)
    box(1.30, .06, .32, (0, .44, -.62), mat=oscu, bev=.01, name='salp_bajo', w=1.0)
    for x_, r_ in ((-.27, .045), (-.14, .03), (.12, .03), (.27, .03)):
        cyl(r_, .02, (x_, .35, -.40), (-PI / 2 + .3, 0, 0), negro, n=18, bev=.004, name='reloj', w=1.4)
        torus(r_, .006, (x_, .345, -.395), (-PI / 2 + .3, 0, 0), cromo, n=18, m=4, name='reloj_c', w=1.4)
    for sx in (.27, -.27):
        cushion(.44, .44, .10, (sx, -.12, -.74), mat=asi, r=.045, name='asiento', w=1.3)
        cushion(.46, .10, .56, (sx, -.36, -.46), (.12, 0, 0), mat=asi, r=.04, name='respaldo', w=1.3)
        for s2 in (-1, 1): box(.08, .40, .32, (sx + s2 * .22, -.18, -.58), (.05, 0, 0), mat=asi, bev=.03, seg=2, name='oreja', w=1.2)
        cushion(.28, .09, .16, (sx, -.405, -.15), (.12, 0, 0), mat=asi2, r=.03, name='reposacabezas', w=1.1)
        for s2 in (-1, 1): box(.06, .03, .5, (sx + s2 * .1, -.31, -.43), (.12, 0, 0), oscu, bev=.01, name='arnes', w=1.1)
    alza(-.27, -.05, -.69, tur, acero, hoop=False)
    for sx in (.27, -.27):
        pipe([(sx - .12, -.42, -.25), (sx - .12, -.48, -.25), (sx + .12, -.48, -.25), (sx + .12, -.42, -.25)], .014, .03, cromo, n=8, fn=5, name='asidero_f2', w=1.2)
        cushion(.38, .42, .10, (sx, -.12 - F2, -.74), mat=asi, r=.045, name='asiento2', w=1.1)
        cushion(.40, .10, .52, (sx, -.36 - F2, -.48), (.12, 0, 0), mat=asi, r=.04, name='respaldo2', w=1.1)
        for s2 in (-1, 1): box(.05, .36, .28, (sx + s2 * .155, -.18 - F2, -.60), (.05, 0, 0), mat=asi, bev=.02, seg=2, name='oreja2', w=1.0)
        cushion(.26, .09, .16, (sx, -.41 - F2, -.13), (.12, 0, 0), mat=asi2, r=.03, name='reposacabezas2', w=1.0)
        for s2 in (-1, 1): box(.05, .03, .46, (sx + s2 * .09, -.31 - F2, -.45), (.12, 0, 0), oscu, bev=.01, name='arnes2', w=1.0)
    a0, a1 = ANC[0], ANC[1]
    _, G2 = alza(-.27, -.05 - F2, -.69, tur, acero, hoop=True)
    ANC[0], ANC[1] = a0, a1
    ANC2.extend([(.27, -.48 + F2, -.25), (G2[0], G2[1] + F2, G2[2])])   # agarre2 / agarre_mevi2, medidos desde el ojo de la 2.ª fila
    VZ, VY, VA = -.52, .15, -1.15
    torus(.13, .016, (-.27, VY, VZ), (VA, 0, 0), negro, n=30, m=8, name='volante', w=1.4)
    for k in range(3):
        a = -PI / 2 + 2 * PI * k / 3
        v = Vector((.12 * math.cos(a), .12 * math.sin(a), 0)); v.rotate(Euler((VA, 0, 0)))
        tube([Vector((-.27, VY, VZ)), Vector((-.27, VY, VZ)) + v], .012, acero, n=6, name='volante_radio', w=1.3)
    cyl(.035, .05, (-.27, VY, VZ), (VA, 0, 0), tur, n=14, bev=.008, name='volante_buje', w=1.3)
    tube([Vector((-.27, VY + .02, VZ - .01)), Vector((-.27, .40, -.60))], .022, acero, n=8, name='columna', w=1.1)
    tp = Vector((0, -.13, 0)); tp.rotate(Euler((VA, 0, 0))); ANC[1] = (-.27, VY + tp.y, VZ + tp.z)   # manos de Mevi en lo alto del volante
    pipe([(.12, .36, -.36), (.12, .30, -.26), (.42, .30, -.26), (.42, .36, -.36)], .016, .04, cromo, n=8, fn=5, name='asidero', w=1.3)
    tube([Vector((0, .05, -.83)), Vector((0, .1, -.6))], .014, acero, n=6, name='palanca', w=1.0); sphere(.03, (0, .1, -.59), negro, u=10, v=6, name='pomo', w=1.0)
    # ---------------- jaula antivuelco (naranja, con barras turquesa)
    RC = .044; ZTOP = .20; ZP = ZC - .01

    def tb(pts, mat=None, r=RC, rad=.16, w=1.1): pipe(pts, r, rad, mat or naj, n=12, fn=6, name='jaula', w=w)
    for sx in (-1, 1):
        xo = sx * .715; xi = sx * .67
        tb([(xo, .44, ZP + .04), (xi, .20, ZTOP)])                                       # pilar delantero
        tb([(xi, .20, ZTOP), (xi, -.46, ZTOP)], tur)                                     # larguero de arriba (turquesa)
        tb([(xi, -.46, ZTOP), (xo, -.48, ZP)])                                           # arco principal
        tb([(xi * .97, -.34, ZTOP - .02), (xo, -.36, ZP)], tur, r=.028)                  # poste turquesa
        tb([(xi, -.46, ZTOP), (xi * .98, -.85, -.02), (xo, -1.20, ZP)], rad=.4)          # tirante trasero hasta la caja
        for yy, zz in ((.44, ZP + .045), (-.48, ZC + .012), (-1.20, ZC + .012)): cyl(.06, .03, (xo, yy, zz), (0, 0, 0), acero, n=12, bev=0, name='jaula_pie', w=.9)
    tb([(-.67, .20, ZTOP), (.67, .20, ZTOP)])
    tb([(-.67, -.46, ZTOP), (.67, -.46, ZTOP)])
    tb([(-.67, -.08, ZTOP), (.67, -.08, ZTOP)], r=.03)
    tb([(-.715, -1.31, ZC + .03), (.715, -1.31, ZC + .03)], r=.03)          # sobre el borde trasero de la caja, detrás de los respaldos de la 2.ª fila
    tb([(-.71, -.47, -.35), (.71, -.47, -.35)], r=.03)          # bajo: no tapa la vista desde la 2.ª fila
    # ---------------- bastidor, cubrecárter y transmisión
    for sx in (-1, 1): box(.09, 2.7, .14, (sx * .40, .03, -1.02), mat=oscu, bev=.015, name='larguero', w=.4)
    for y in (1.2, .4, -.5, -1.2): box(.86, .08, .08, (0, y, -1.02), mat=oscu, bev=.01, name='travesano', w=.4)
    prism([(-.34, .0), (.34, .0), (.26, -.12), (-.26, -.12)], .9, (0, .02, -1.04), (0, 0, 0), oscu, bev=.02, seg=2, name='cubrecarter', w=.5)
    for k in range(4): cyl(.02, .02, (-.15 + .1 * k, .4, -1.165), (0, 0, 0), acero, n=8, bev=0, name='tornillo', w=.4)
    box(.3, .34, .18, (0, .1, -1.08), mat=oscu, bev=.03, name='caja_transfer', w=.4)
    for y in AY: tube([Vector((0, .1, -1.12)), Vector((0, y * .92, AZ + .02))], .04, acero, n=8, name='cardan', w=.4)
    # ---------------- ejes rígidos, brazos y muelles con amortiguador
    for i, y in enumerate(AY):
        e = 'eje%d' % i; piv[e] = (0, y, AZ); sg = 1 if i == 0 else -1; top = WELL[i][3]
        cyl(.055, 2 * WX - .38, (0, y, AZ), (0, PI / 2, 0), acero, n=16, bev=.006, name='eje', part=e, w=.6)
        sphere(.16, (0, y + (.03 if i == 0 else -.03), AZ - .01), fundi, u=18, v=12, sca=(.95, 1.15, .9), name='diferencial', part=e, w=.7)
        cyl(.13, .05, (0, y - sg * .14, AZ), (PI / 2, 0, 0), acero, n=18, bev=.01, name='dif_tapa', part=e, w=.7)
        for sx in (-1, 1):
            cyl(.09, .14, (sx * (WX - .32), y, AZ), (0, PI / 2, 0), acero, n=16, bev=.012, name='mangueta', part=e, w=.6)
            for zo, xb in ((.09, .30), (-.07, .52)):
                tube([Vector((sx * xb, y - sg * .05, AZ + zo)), Vector((sx * (xb - .08), y - sg * .78, -1.05 + zo * .3))], .03, cromo, n=8, name='brazo', part=e, w=.5)
                sphere(.045, (sx * xb, y - sg * .05, AZ + zo), oscu, u=10, v=6, name='rotula', part=e, w=.5)
            box(.16, .1, .06, (sx * MX, y, AZ + .06), mat=oscu, bev=.012, name='apoyo_muelle', part=e, w=.6)
        for sx in (-1, 1):
            nm = 'rueda%d' % (i * 2 + (0 if sx < 0 else 1)); piv[nm] = (sx * WX, y, AZ)
            rueda(sx, y, nm, goma, llanta, nar, oscu)
            mu = 'muelle%d' % (i * 2 + (0 if sx < 0 else 1)); piv[mu] = (sx * MX, y, ZT)
            box(.2, .2, top - ZT + .03, (sx * MX, y, (ZT + top) / 2), mat=oscu, bev=.012, name='torreta', w=.6)
            pts = []; z0 = AZ + .09; z1 = ZT - .05; turns = 7
            for k in range(71):
                t = k / 70; a = t * 2 * PI * turns
                pts.append(Vector((sx * MX + math.cos(a) * .095, y + math.sin(a) * .095, z0 + t * (z1 - z0))))
            tube(pts, .024, muelle, n=6, name='muelle', part=mu, w=.8)
            cyl(.048, .04, (sx * MX, y, z1 + .01), (0, 0, 0), cromo, n=12, bev=0, name='plato', part=mu, w=.7)
            cyl(.048, .04, (sx * MX, y, z0 - .01), (0, 0, 0), rojoam, n=12, bev=0, name='plato', part=mu, w=.7)
            cyl(.038, (z1 - z0) * .55, (sx * MX, y, z1 - (z1 - z0) * .27), (0, 0, 0), cromo, n=14, bev=.004, name='amortiguador', part=mu, w=.8)
            cyl(.02, (z1 - z0) * .5, (sx * MX, y, z0 + (z1 - z0) * .25), (0, 0, 0), cromo, n=10, bev=0, name='vastago', part=mu, w=.7)
            cyl(.03, .12, (sx * (MX - .07), y, z1 - .12), (0, 0, 0), rojoam, n=10, bev=.006, name='botella', part=mu, w=.7)
    return piv


# ---------------------------------------------------------------- vistas como las de la ficha (frente a la izquierda: lado de Mevi a la vista)
def escena_prev():
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
    bg.inputs[0].default_value = (.70, .74, .80, 1); bg.inputs[1].default_value = .85
    for nm, loc, rot, e, s in (('key', (-4, 3, 5), (.6, 0, -2.2), 900, 6), ('fill', (5, 2, 3), (1.0, 0, 1.9), 400, 6), ('rim', (0, -6, 3), (1.2, 0, PI), 500, 5)):
        ld = bpy.data.lights.new(nm, 'AREA'); ld.energy = e; ld.size = s; lo = bpy.data.objects.new(nm, ld); lo.location = loc; lo.rotation_euler = rot; bpy.context.scene.collection.objects.link(lo)
    g = suelo(RZ, M('suelo_prev', color=(.72, .75, .80), rough=.9, dirt=0)); g.scale = (20, 20, 1); return g


VISTAS = {
    'f1_34': ((-4.3, 3.7, .25), (0, .12, -1.12), 40),
    'f2_lado': ((-7.6, .05, -1.0), (0, .05, -1.0), 58),
    'f3_tras': ((-4.1, -4.1, .45), (0, -.2, -1.12), 40),
    'f4_arriba': ((0, .05, 6.2), None, 50),
    'f5_salto': ((-4.4, 4.1, -.55), (0, .1, -1.0), 38),
    'f6_34b': ((-2.7, 5.1, -.15), (0, .2, -1.12), 38),
    'ojo': ((.27, -.02, 0), (.27, 1.5, -.75), 14),
    'ojo2': ((.27, -.02 - F2, 0), (.27, 1.5 - F2, -.75), 14),
}


def fotos(prefijo, samples=32, res=(900, 760), solo=None):
    sc = bpy.context.scene
    for nm, (a, b, l) in VISTAS.items():
        if solo and nm not in solo: continue
        if b is None:   # cenital con el morro abajo, como la ficha
            cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); sc.collection.objects.link(co)
            co.location = a; co.rotation_euler = (0, 0, PI); cd.lens = l; sc.camera = co
            sc.render.resolution_x, sc.render.resolution_y = res; sc.cycles.samples = samples
            sc.render.filepath = OUT + prefijo + nm + '.jpg'; sc.render.image_settings.file_format = 'JPEG'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(co)
        else:
            render(OUT + prefijo + nm + '.jpg', a, b, l, res=res, samples=samples)


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    mode = args[0] if args else '2048'
    solo = args[1].split(',') if len(args) > 1 else None
    reset(); piv = build()
    dg = bpy.context.evaluated_depsgraph_get()
    print('OBJETOS', len(OBJS), 'TRIS', sum(sum(len(p.vertices) - 2 for p in o.evaluated_get(dg).data.polygons) for o in OBJS if o.type == 'MESH'))
    if mode == 'prev':
        escena_prev(); fotos('prev_', samples=16, res=(640, 540), solo=solo)
    else:
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, pivots=piv, emis=True)
        export(TAG, objs + glass, {'ojo': (.27, 0, 0), 'mevi': ANC[0], 'agarre_mevi': ANC[1], 'agarre': (.27, .30, -.26), 'foco_i': (-.49, 1.42, -.62), 'foco_d': (.49, 1.42, -.62), 'agarre2': ANC2[0], 'agarre_mevi2': ANC2[1]})
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
        escena_prev(); fotos('final_', samples=48, res=(900, 760))
