# CYBERTRIP · moto a reacción con sidecar: carenado metálico con líneas de neón cian y magenta, turbina delante, tobera detrás, sidecar para Mevi y bogies sobre la vía.
import sys, math
sys.path.insert(0, '/home/user/veh/src')
from lib import *

TAG = 'cybertrip'
RZ = -1.25; XB = .27; XS = -.50
random.seed(5)
KEYS = [(-1.28, .05, -.50, -.60), (-1.08, .10, -.46, -.70), (-.82, .15, -.50, -.86), (-.55, .175, -.60, -.99), (-.32, .175, -.745, -1.03), (.06, .18, -.745, -1.04),
        (.22, .21, -.58, -1.04), (.5, .235, -.5, -1.04), (.8, .265, -.45, -1.05), (1.02, .285, -.47, -1.075), (1.3, .29, -.5, -1.085), (1.52, .272, -.525, -1.06)]


def key(y):
    for i in range(len(KEYS) - 1):
        a = KEYS[i]; b = KEYS[i + 1]
        if y <= b[0] or i == len(KEYS) - 2:
            t = max(0, min(1, (y - a[0]) / (b[0] - a[0]))); t = t * t * (3 - 2 * t)
            return [a[k] + (b[k] - a[k]) * t for k in (1, 2, 3)]


def body(y, ang, off=0.0, p=2.7):
    a, zt, zb = key(y); zc = (zt + zb) / 2; h = (zt - zb) / 2; c = math.cos(ang); s = math.sin(ang)
    return Vector((XB + (a + off) * math.copysign(abs(c) ** (2 / p), c), y, zc + (h + off) * math.copysign(abs(s) ** (2 / p), s)))


sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
SY0 = -.92; SY1 = 1.12
def Bs(y): return .31 * (.35 + .65 * sm(SY0, SY0 + .3, y)) * (1 - .9 * sm(.45, SY1, y) ** 1.6)
def Zgs(y): return -.555 - .12 * sm(.5, SY1, y) ** 2
def Zks(y): return -1.04 + .17 * sm(.4, SY1, y) ** 2 + .1 * (1 - sm(SY0, SY0 + .3, y))
def tub(y, t, off=0.0):
    c = math.cos(t); s = math.sin(t); B = Bs(y); zg = Zgs(y); zk = Zks(y)
    return Vector((XS + (B + off) * math.copysign(abs(c) ** .6, c), y, zg - (zg - zk + off) * abs(s) ** .8))


def build():
    metal = M('metal', color=(.5, .53, .58), rough=.28, metal=.95, noise=.35, noisescale=6, noisecol=(.36, .38, .43), wear=.5, wearcol=(.78, .8, .84), wearrough=.2, dirt=.6, bumpnoise=.06, bnscale=300)
    bronce = M('bronce', color=(.36, .2, .09), rough=.36, metal=.9, noise=.4, noisescale=7, noisecol=(.24, .13, .06), wear=.5, wearcol=(.6, .42, .22), wearrough=.25, dirt=.6)
    oscuro = M('oscuro', color=(.035, .038, .045), rough=.45, metal=.8, dirt=.4, wear=.4, wearcol=(.3, .32, .36))
    cuero = M('cuero', color=(.02, .02, .024), rough=.5, bumpnoise=.3, bnscale=170, dirt=.4, wear=.5, wearcol=(.12, .12, .14), wearrough=.65)
    goma = M('goma', color=(.02, .02, .022), rough=.85, bumpnoise=.4, bnscale=120, dirt=.3)
    cromo = M('cromo', color=(.75, .77, .8), rough=.14, metal=1, dirt=.5, wear=0)
    cobre = M('cobre', color=(.62, .3, .14), rough=.3, metal=1, noise=.4, noisescale=9, noisecol=(.35, .16, .08), dirt=.5)
    cian = M('cian', color=(.1, .9, 1), rough=.3, emit=(.05, .9, 1), estr=1, dirt=0)
    magenta = M('magenta', color=(1, .15, .8), rough=.3, emit=(1, .08, .75), estr=1, dirt=0)
    naranja = M('naranja', color=(1, .5, .1), rough=.3, emit=(1, .42, .08), estr=1, dirt=0)
    pantalla = M('pantalla', color=(.02, .1, .12), rough=.2, emit=(.02, .35, .42), estr=1, dirt=0)
    vidrio = M('vidrio', color=(.3, .8, .9), rough=.05, alpha=.3, dirt=0)
    piv = {}

    # ---------------- moto según el cartel: casco bajo de bronce, góndola de turbina cromada, carenado plateado con ojos de luz, depósito de bronce y colín con dos escapes de cobre
    def skin(K, x0=XB, p=2.6):
        def kk(y):
            for i in range(len(K) - 1):
                a = K[i]; b = K[i + 1]
                if y <= b[0] or i == len(K) - 2:
                    t = max(0, min(1, (y - a[0]) / (b[0] - a[0]))); t = t * t * (3 - 2 * t)
                    return [a[k] + (b[k] - a[k]) * t for k in (1, 2, 3)]
        def P(y, ang, off=0.0):
            a, zt, zb = kk(y); zc = (zt + zb) / 2; h = (zt - zb) / 2; c = math.cos(ang); s_ = math.sin(ang)
            return Vector((x0 + (a + off) * math.copysign(abs(c) ** (2 / p), c), y, zc + (h + off) * math.copysign(abs(s_) ** (2 / p), s_)))
        P.k = kk; P.y0 = K[0][0]; P.y1 = K[-1][0]
        return P

    def piel(P, mat, name, NA=20, NY=26, w=1.1):
        ys = [P.y0 + (P.y1 - P.y0) * i / (NY - 1) for i in range(NY)]
        return loft([[P(y, 2 * PI * j / NA + PI / NA) for j in range(NA)] for y in ys], mat, closed=True, cap0=True, cap1=True, name=name, sharp=0, w=w)

    def franja(P, y0, y1, a0, a1, mat, name, n=14, off=.006, th=.01, w=1.0):
        """Banda sobre una piel entre dos ángulos (funciones de u = 0…1 o números)."""
        f0 = a0 if callable(a0) else (lambda u: a0); f1 = a1 if callable(a1) else (lambda u: a1); vs = []; fs = []
        for i in range(n + 1):
            u = i / n; y = y0 + (y1 - y0) * u; vs += [P(y, f0(u), off), P(y, f1(u), off)]
        for i in range(n): fs.append((i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1))
        o = mk(name, vs, fs, mat, sharp=0, wn=True, w=w); md = o.modifiers.new('sol', 'SOLIDIFY'); md.thickness = th; md.offset = 0
        return o

    def lado(sx, a): return a if sx > 0 else PI - a      # ángulo simétrico (0 = costado, PI/2 = lomo)

    BAJO = skin([(-.52, .10, -.80, -.98), (-.3, .17, -.755, -1.03), (0, .2, -.745, -1.04), (.4, .22, -.70, -1.04), (.8, .24, -.64, -1.05), (1.0, .25, -.62, -1.05)])
    CAR = skin([(.30, .15, -.52, -.68), (.5, .225, -.44, -.66), (.75, .265, -.34, -.62), (.95, .26, -.30, -.59), (1.15, .205, -.36, -.575), (1.30, .13, -.44, -.565), (1.38, .06, -.49, -.55)], p=2.3)
    DEP = skin([(-.03, .11, -.67, -.76), (.08, .165, -.59, -.76), (.22, .185, -.535, -.75), (.36, .175, -.525, -.73), (.5, .13, -.55, -.7)], p=2.2)
    COL = skin([(-.57, .15, -.50, -.74), (-.72, .17, -.42, -.64), (-.9, .16, -.39, -.585), (-1.08, .12, -.40, -.55), (-1.24, .06, -.44, -.52)], p=2.4)
    COL.y0, COL.y1 = -1.24, -.57
    COLr = skin([(-1.24, .06, -.44, -.52), (-1.08, .12, -.40, -.55), (-.9, .16, -.39, -.585), (-.72, .17, -.42, -.64), (-.57, .15, -.50, -.74)], p=2.4)
    piel(BAJO, bronce, 'casco_bajo'); piel(CAR, metal, 'carenado', NY=30, w=1.3); piel(DEP, bronce, 'deposito', NY=16, w=1.3); piel(COLr, metal, 'colin', NY=18)
    cyl(.04, .014, (XB, .24, -.527), mat=cromo, n=16, bev=.003, name='tapon', w=1.4)
    for sx in (-1, 1):
        # ojos de luz cian en el morro y visera magenta en V
        franja(CAR, 1.10, 1.33, lambda u: lado(sx, .95 - .5 * u), lambda u: lado(sx, .38 - .2 * u), cian, 'ojo_luz', n=8, th=.008, w=1.2)
        franja(CAR, .62, 1.12, lambda u: lado(sx, .62 + .5 * u), lambda u: lado(sx, .74 + .5 * u), magenta, 'visera_m', n=12, th=.007, w=1.3)
        # costado del carenado: panel de bronce y dos líneas de luz
        franja(CAR, .36, 1.0, lambda u: lado(sx, .12), lambda u: lado(sx, -.75), bronce, 'panel_car', n=12, th=.012)
        tube([CAR(y, lado(sx, .2), .012) for y in [.36 + .8 * i / 16 for i in range(17)]], .008, cian, n=6, name='neon_c', w=1.3)
        tube([CAR(.4 + .5 * i / 10, lado(sx, -.35 - .25 * i / 10), .016) for i in range(11)], .007, magenta, n=6, name='neon_m', w=1.1)
        # casco bajo: tapa plateada, líneas quebradas de luz y lamas
        franja(BAJO, -.2, .55, lambda u: lado(sx, .55), lambda u: lado(sx, -.1 - .3 * u), metal, 'tapa_bajo', n=10, th=.012)
        tube([BAJO(-.4, lado(sx, -.5), .012), BAJO(.1, lado(sx, -.5), .012), BAJO(.25, lado(sx, -.2), .016), BAJO(.9, lado(sx, -.2), .012)], .008, cian, n=6, name='neon_bajo', w=1.1)
        tube([BAJO(.3, lado(sx, -.75), .012), BAJO(.62, lado(sx, -.75), .012), BAJO(.7, lado(sx, -.5), .012), BAJO(.95, lado(sx, -.5), .012)], .008, magenta, n=6, name='neon_bajo_m', w=1.0)
        for k in range(4):
            y = -.12 + k * .085; tube([BAJO(y, lado(sx, .35), .02), BAJO(y + .05, lado(sx, .0), .02)], .011, oscuro, n=5, name='lama', w=.8)
        # colín: líneas de luz y escape de cobre con brasa
        tube([COLr(y, lado(sx, .25), .01) for y in [-1.2 + .6 * i / 10 for i in range(11)]], .007, cian, n=6, name='neon_cola', w=1.0)
        tube([COLr(y, lado(sx, .85), .01) for y in [-1.1 + .45 * i / 8 for i in range(9)]], .006, magenta, n=6, name='neon_cola_m', w=1.0)
        ex = (XB + sx * .215, -.82, -.66)
        lathe([(.03, 0), (.055, .04), (.062, .3), (.07, .34), (.07, .46), (.058, .46), (.058, .36), (0, .36)], ex, (PI / 2, 0, 0), cobre, n=16, name='escape', w=.9)
        cyl(.056, .008, (ex[0], ex[1] - .37, ex[2]), (PI / 2, 0, 0), naranja, n=14, bev=0, name='brasa_escape', w=.8)
        tube([(XB + sx * .2, -.35, -.86), (XB + sx * .215, -.6, -.7), (XB + sx * .215, -.83, -.66)], .028, cromo, n=8, name='colector', w=.7)
    # góndola de la turbina: cilindro plateado con labio, aros cromados, álabes (pieza móvil), cono y aro de luz
    zc = -.83; gy = .86; tc = (XB, gy + .46, zc); piv['turbina'] = tc
    lathe([(.13, -.14), (.22, -.02), (.268, .12), (.275, .5), (.272, .62), (.258, .665), (.238, .65), (.236, .2), (0, .2)], (XB, gy, zc), (-PI / 2, 0, 0), metal, n=32, name='gondola', sharp=35, w=1.2)
    for yy in (gy + .16, gy + .52): torus(.277, .011, (XB, yy, zc), (PI / 2, 0, 0), cromo, n=32, m=6, name='aro_gondola', w=.9)
    torus(.243, .011, (XB, gy + .655, zc), (PI / 2, 0, 0), cian, n=36, m=6, name='aro_turbina', w=1.0)
    lathe([(0, .13), (.04, .08), (.068, 0), (.07, -.05), (0, -.05)], tc, (-PI / 2, 0, 0), cromo, n=18, name='cono', part='turbina', w=.9)
    for k in range(16):
        an = 2 * PI * k / 16; o = box(.012, .1, .165, (0, 0, 0), mat=metal, bev=.003, seg=1, name='alabe', part='turbina', w=.7)
        o.matrix_world = Matrix.Translation(tc) @ Matrix.Rotation(an, 4, 'Y') @ Matrix.Translation((0, 0, .15)) @ Matrix.Rotation(.6, 4, 'Z')
    for sx in (-1, 1): box(.03, .3, .2, (XB + sx * .285, gy + .3, zc), mat=oscuro, bev=.008, name='toma_lado', w=.6)
    # rueda trasera con aro de neón (pieza móvil)
    WR = .31; wc = (XB, -.86, RZ + WR + .03); piv['rueda0'] = wc
    lathe([(WR * .7, -.075), (WR * .9, -.075), (WR * .98, -.05), (WR, 0), (WR * .98, .05), (WR * .9, .075), (WR * .7, .075)], wc, (0, PI / 2, 0), goma, n=30, name='neumatico', part='rueda0', w=.8)
    lathe([(WR * .7, -.06), (WR * .72, -.07), (WR * .6, -.06), (WR * .2, -.03), (0, -.05), ][::-1] and [(0, -.05), (WR * .2, -.05), (WR * .25, -.03), (WR * .6, -.04), (WR * .72, -.07), (WR * .72, .07), (WR * .6, .04), (WR * .25, .03), (WR * .2, .05), (0, .05)], wc, (0, PI / 2, 0), oscuro, n=30, name='llanta', part='rueda0', w=.8)
    for sx in (-1, 1): torus(WR * .66, .008, (XB + sx * .062, wc[1], wc[2]), (0, PI / 2, 0), cian, n=30, m=5, name='neon_rueda', part='rueda0', w=.8)
    for sx in (-1, 1):   # basculante
        tube([(XB + sx * .1, -.4, -.93), (XB + sx * .1, wc[1], wc[2])], .022, cromo, n=8, name='basculante', w=.6)
    # sillín con respaldo y ribete de neón
    cushion(.3, .56, .06, (XB, -.2, -.725), mat=cuero, r=.028, puff=.014, name='sillin', w=1.3)
    cushion(.28, .1, .3, (XB, -.52, -.56), (.3, 0, 0), cuero, r=.03, puff=.014, name='respaldo', w=1.2)
    tube([(XB - .15, .07, -.7), (XB - .153, -.2, -.7), (XB - .15, -.47, -.7)], .006, cian, n=5, name='ribete'); tube([(XB + .15, .07, -.7), (XB + .153, -.2, -.7), (XB + .15, -.47, -.7)], .006, cian, n=5, name='ribete')
    # manillar, tija y salpicadero con pantalla
    hy = .47; hz = -.4
    pipe([(XB - .33, hy - .06, hz), (XB - .17, hy, hz + .0), (XB - .06, hy + .08, hz - .05), (XB + .06, hy + .08, hz - .05), (XB + .17, hy, hz), (XB + .33, hy - .06, hz)], .0135, .05, cromo, n=10, name='manillar', w=1.7)
    for sx in (-1, 1):
        tube([(XB + sx * .2, hy - .012, hz), (XB + sx * .335, hy - .062, hz)], .019, goma, n=10, name='puno', w=1.7)
        tube([(XB + sx * .06, hy + .08, hz - .05), (XB + sx * .06, hy + .2, -.52)], .016, cromo, n=8, name='tija', w=1.2)
        sphere(.022, (XB + sx * .34, hy - .064, hz), cromo, u=10, v=6, name='contrapeso', w=1.2)
    box(.26, .02, .12, (XB, .66, -.34), (-.95, 0, 0), oscuro, bev=.008, name='salpicadero', w=1.6)
    box(.2, .006, .075, (XB, .652, -.334), (-.95, 0, 0), pantalla, bev=.002, name='pantalla', w=1.8)
    for k in range(5): box(.022, .004, .008 + .012 * ((k * 7) % 5), (XB - .07 + k * .035, .6475, -.332), (-.95, 0, 0), cian if k % 2 else magenta, bev=0, name='barrita', w=1.8)
    # cúpula (cristal ahumado) con su marco
    cup = []
    for i in range(7):
        u = i / 6; y = .7 + .32 * u; zt_ = CAR.k(y)[1]; hgt = .24 * math.sin(PI * (.25 + .75 * (1 - u)) ) * (1 - u) ** .5 + .0
        w_ = .2 * (1 - .25 * u)
        cup.append([(XB + w_ * math.cos(a), y - .12 * math.sin(a) * (1 - u), zt_ - .01 + (hgt) * math.sin(a)) for a in [PI * k / 10 for k in range(11)]])
    o = loft(cup, vidrio, closed=False, name='cupula', sharp=0, sub=1)
    tube([Vector(p) for p in cup[0]], .008, cromo, n=6, name='marco_cupula', w=1.3)

    # ---------------- sidecar: bañera con tapa, butaca para Mevi, arco y asidero
    NS = 30; NT = 15; sy = [SY0 + (SY1 - SY0) * i / (NS - 1) for i in range(NS)]
    o = loft([[tub(y, PI * j / (NT - 1)) for j in range(NT)] for y in sy], bronce, closed=False, name='sidecar', sharp=0, thick=.03, w=1.1); o.modifiers['sol'].offset = 0
    lid = []
    for y in [.36 + (SY1 - .36) * i / 10 for i in range(11)]:
        B = Bs(y); lid.append([(XS + B * math.cos(a), y, Zgs(y) + .0 + .07 * (B / .31) * math.sin(a)) for a in [PI * k / 8 for k in range(9)]])
    o = loft(lid, metal, closed=False, name='tapa_sidecar', sharp=0, thick=.014, w=1.2); o.modifiers['sol'].offset = 0
    for sx in (-1, 1):
        tube([Vector((XS + sx * (Bs(y) + .014), y, Zgs(y) + .008)) for y in sy[1:-1]], .012, cian, n=6, name='neon_borda', w=1.2)
        b0 = 0 if sx > 0 else PI; vs = []; fs = []; yy = sy[1:-1]
        for y in yy: vs += [tub(y, b0 + sx * .03, .008), tub(y, b0 + sx * .5, .008)]
        for i in range(len(yy) - 1): fs.append((i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1))
        o = mk('banda_sidecar', vs, fs, metal, sharp=0, wn=True, w=1.0); md = o.modifiers.new('sol', 'SOLIDIFY'); md.thickness = .012; md.offset = 0
        tube([tub(y, b0 + sx * .56, .02) for y in sy[2:-1]], .016, cromo, n=8, name='tubo_sidecar', w=.9)
        tube([tub(y, b0 + sx * .3, .018) for y in sy[4:-3]], .008, cian, n=5, name='neon_sidecar', w=.9)
        tube([tub(y, b0 + sx * .85, .014) for y in sy[6:-6]], .007, magenta, n=5, name='neon_sidecar_m', w=.8)
    for dx in (-.1, .1):
        tube([(XS + dx, y, Zgs(y) + .074 * (Bs(y) / .31) * math.sin(math.acos(max(-1, min(1, dx / max(Bs(y), abs(dx) + .001))))) + .006) for y in [.4 + (SY1 - .5) * i / 10 for i in range(11)]], .007, cian, n=5, name='neon_tapa', w=1.2)
    t = text('CT-01', 'audiowide', .1, (XS - Bs(-.2) - .017, -.2, -.74), (PI / 2, 0, -PI / 2), cian, ext=.002, name='matricula', w=.9)
    # butaca
    sx_ = XS
    cushion(.46, .48, .07, (sx_, .03, -.76), mat=cuero, r=.03, puff=.016, name='butaca', w=1.2)
    cushion(.44, .08, .56, (sx_, -.26, -.47), (.2, 0, 0), cuero, r=.035, puff=.016, name='butaca_resp', w=1.2)
    for s2 in (-1, 1): cushion(.05, .1, .42, (sx_ + s2 * .215, -.2, -.48), (.2, 0, 0), cuero, r=.02, puff=.006, name='butaca_oreja')
    tube([(sx_ - .1, -.225, -.62), (sx_ - .1, -.28, -.3)], .006, magenta, n=5, name='ribete_b'); tube([(sx_ + .1, -.225, -.62), (sx_ + .1, -.28, -.3)], .006, magenta, n=5, name='ribete_b')
    box(.5, .5, .2, (sx_, .03, -.9), mat=oscuro, bev=.02, name='base_butaca', w=.5)
    AM, GM = alza(sx_, .17, -.725, cuero, cromo, hoop=False)
    # arco de seguridad y asidero delantero
    pipe([(sx_ - .27, -.4, -.56), (sx_ - .25, -.46, -.16), (sx_ + .25, -.46, -.16), (sx_ + .27, -.4, -.56)], .02, .1, cromo, n=10, fn=8, name='arco', w=1.2)
    pipe([(sx_ - .285, .3, -.56), (sx_ - .26, .36, -.43), (sx_ + .26, .36, -.43), (sx_ + .285, .3, -.56)], .0175, .06, cromo, n=10, fn=6, name='asidero_mevi', w=1.5)
    # uniones moto–sidecar y bogies
    for y, z in ((.55, -.82), (-.5, -.8), (-.05, -.98)):
        tube([(XB - .1, y, z), (XS + .2, y, z - .03)], .022, cromo, n=8, name='union', w=.7)
    for y in (.7, -.45): rail_bogie(y, oscuro, RZ, top=-1.0)
    for sx in (-1, 1): box(.06, 1.7, .06, (sx * .3, .2, RZ + .26), mat=oscuro, bev=.008, name='larguero', w=.3)
    for y in (.7, -.45):
        for x in (-.55, .55): torus(.06, .007, (x + math.copysign(.045, x), y - .14, RZ + .075), (0, PI / 2, 0), cian, n=16, m=5, name='neon_bogie', w=.5)
    return piv


if __name__ == '__main__':
    mode = sys.argv[-1]
    reset(); piv = build()
    print('OBJETOS', len(OBJS))
    if mode == 'prev':
        previews(TAG, samples=24, dist=5.4)
    else:
        objs, glass = finalize(TAG, res=int(mode) if mode.isdigit() else 2048, pivots=piv, emis=True)
        export(TAG, objs + glass, {'ojo': (.27, 0, 0), 'mevi': ANC[0], 'agarre': (XB, .47, -.4), 'agarre_mevi': (XS, .36, -.43), 'foco_d': (XB, 1.6, -.79)})
        bpy.ops.wm.save_as_mainfile(filepath=OUT + TAG + '.blend')
