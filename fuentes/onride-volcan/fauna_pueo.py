# VULKAN · pueo (Asio flammeus sandwichensis): búho campestre hawaiano en vuelo. Nodos: «pueo» (cuerpo+cabeza+cola, patas recogidas),
# «pueo_alaI» (hacia -x) y «pueo_alaD» (hacia +x), alas abiertas, plano casi horizontal, pivote en el hombro (el visor bate girando alrededor de z).
import sys, os, pickle, math
import numpy as np
from fauna_lib import *
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_fauna_cache'); os.makedirs(CACHE, exist_ok=True)

YC = .052                                  # altura del centro del cuerpo (el vientre queda en y ≈ 0)
HOMBRO = (.034, YC+.022, .018)             # pivote del ala derecha (el de la izquierda es el simétrico)
OJO = (.0245, YC+.024, .128)               # centro del ojo derecho
def T(c, N): return np.tile(np.array(c, np.float32), (N, 1))

def cuerpo():
    res = .0018; X, Y, Z, lo, res = grid((-.075, -.01, -.235), (.075, .135, .20), res); AX = np.abs(X)
    d = el(X, Y, Z, (0, YC, -.025), (.056, .050, .108), (-.04, 0, 0))                       # torso
    d = smin(d, el(X, Y, Z, (0, YC-.004, -.105), (.042, .036, .075), (-.06, 0, 0)), .03)     # grupa
    # cabeza ancha y aplastada + disco facial (dos lóbulos) con borde de golilla
    d = smin(d, el(X, Y, Z, (0, YC+.026, .100), (.052, .044, .042)), .02)
    for sd in (-1, 1):
        d = smin(d, el(X, Y, Z, (sd*.024, YC+.024, .128), (.030, .036, .020)), .012)
        # órbita hundida y ojo
        d = smax(d, (.0110-np.sqrt((X-sd*OJO[0])**2+((Y-OJO[1])*.9)**2+(Z-OJO[2]-.006)**2)), .003)
        d = smin(d, el(X, Y, Z, (sd*OJO[0], OJO[1], OJO[2]+.002), (.0088, .0088, .0080)), .002)
        # ceja (reborde sobre el ojo) y penacho auricular
        d = smin(d, el(X, Y, Z, (sd*.024, OJO[1]+.0125, OJO[2]-.001), (.016, .0055, .012), (0, 0, sd*-.25)), .004)
        d = smin(d, cap(X, Y, Z, (sd*.026, YC+.062, .090), (sd*.030, YC+.074, .084), .0085, .0040), .005)
        # patas recogidas: calzón emplumado y pie plegado contra el vientre
        d = smin(d, el(X, Y, Z, (sd*.026, YC-.034, .040), (.017, .016, .034), (0, 0, sd*.2)), .012)
        for dx in (-.007, 0, .007):
            d = smin(d, cap(X, Y, Z, (sd*.026+dx, YC-.044, .060), (sd*.026+dx*1.4, YC-.046, .082), .0045, .0035), .003)
    # pico corto y ganchudo entre los ojos
    d = smin(d, el(X, Y, Z, (0, YC+.0125, .1555), (.0085, .0095, .0115), (.0, 0, 0)), .004)
    d = smin(d, cap(X, Y, Z, (0, YC+.0125, .159), (0, YC+.0075, .171), .0068, .0048), .003)
    d = smin(d, cap(X, Y, Z, (0, YC+.0075, .171), (0, YC-.0005, .1745), .0048, .0030), .002)
    # cola: 7 timoneras en abanico, con relieve
    for i in range(-3, 4):
        a = i*.105; dr = np.array((math.sin(a), 0, -math.cos(a))); L = .080-.003*abs(i); b = np.array((i*.0045, YC-.006, -.125))
        c = b+dr*L/2; d = smin(d, el(X, Y, Z, tuple(c), (.0118, .0027, L/2), (0, math.atan2(dr[0], dr[2]), 0)), .002)
    d = smin(d, el(X, Y, Z, (0, YC-.006, -.135), (.028, .004, .026)), .004)
    # estrías del plumaje (pecho/dorso) como relieve fino
    pl = suave(.06, .12, np.abs(Y-YC)*0+1)*suave(.07, .0, Z)*(1-suave(.05, .09, np.abs(Y-YC)+.0))*0
    d = d+.00055*np.sin(AX*320+np.sin(Z*60)*2)*suave(.045, .02, np.abs(Y-YC))*suave(-.11, -.04, Z)*suave(.10, .08, Z)
    return pieza('pueo', d, lo, res, 18000, col_cuerpo)

def col_cuerpo(v, n, ao):
    N = len(v); x, y, z = v[:, 0], v[:, 1], v[:, 2]; ax = np.abs(x); ny = n[:, 1]
    # fondo: dorso pardo oscuro moteado de leonado, pecho y vientre leonado pálido
    mot = .5+.5*np.sin(x*210+np.sin(z*70)*2)*np.sin(z*95+y*40)
    dor = mezcla(T((.34, .22, .11), N), T((.70, .50, .24), N), .55*mot)
    ven = mezcla(T((.68, .50, .27), N), T((.70, .58, .38), N), suave(-.02, -.12, z)*.8)
    c = mezcla(ven, dor, suave(-.1, .45, ny)*suave(.02, .0, y-YC-.02)+0*ny)
    c = mezcla(c, dor, suave(.2, .7, ny))
    # estrías verticales oscuras en pecho y flancos
    st = suave(.30, .75, np.sin(ax*330+np.sin(y*55)*1.6)+.25*np.sin(z*120))
    c = mezcla(c, T((.26, .16, .07), N), st*suave(-.06, .06, z)*suave(.12, .06, z)*(1-suave(.2, .8, ny))*.8)
    c = mezcla(c, T((.30, .19, .09), N), st*suave(-.12, -.02, z)*(1-suave(.2, .8, ny))*.35)
    # pies/calzón claros
    c = mezcla(c, T((.88, .78, .56), N), (y < YC-.03)*(z > .02)*.8)
    # cabeza: disco facial pálido con borde oscuro, anillos negros, ojos amarillos
    ox, oy, oz = OJO
    dx = ax-ox; dy = y-oy; dz = z-oz
    disc = suave(.050, .036, np.sqrt((dx/1.05)**2+(dy/1.15)**2))*suave(.07, .09, z)
    c = mezcla(c, T((.80, .66, .42), N), disc*.9)
    ruff = np.exp(-((np.sqrt((dx/1.05)**2+(dy/1.15)**2)-.047)/.006)**2)*suave(.08, .10, z)
    c = mezcla(c, T((.22, .13, .06), N), ruff*.75)
    ring = suave(.0175, .0125, np.sqrt((dx/.95)**2+(dy/1.45)**2))*suave(.095, .115, z)
    c = mezcla(c, T((.035, .03, .025), N), ring)
    c = mezcla(c, T((.88, .72, .05), N), suave(.0100, .0078, np.sqrt(dx**2+dy**2))*(z > .115))   # iris amarillo
    c = mezcla(c, T((.02, .02, .02), N), suave(.0044, .0030, np.sqrt(dx**2+dy**2))*(z > .125))  # pupila
    # frente y coronilla estriadas
    c = mezcla(c, T((.30, .18, .08), N), suave(YC+.052, YC+.060, y)*(z > .06)*(.55+.45*st))
    # cejas/mancha entre los ojos blanquecina
    c = mezcla(c, T((.92, .86, .70), N), np.exp(-((ax)/.009)**2)*suave(YC+.008, YC+.026, y)*suave(YC+.060, YC+.036, y)*(z > .125)*.9)
    # pico oscuro
    pico = suave(.157, .163, z)*(y < YC+.022)*(ax < .012)*(y > YC-.006)
    c = mezcla(c, T((.10, .09, .08), N), pico)
    # penachos oscuros
    c = mezcla(c, T((.20, .12, .06), N), (y > YC+.058)*(z < .105)*(ax > .015))
    # cola: bandas
    ban = suave(.2, .6, np.sin((z+.125)*2*np.pi/.052))
    cl = mezcla(T((.72, .52, .26), N), T((.22, .14, .07), N), ban*.85)
    cl = mezcla(cl, T((.88, .78, .56), N), suave(-.20, -.225, z)*0+(z < -.205)*.7)
    c = mezcla(c, cl, suave(-.12, -.145, z)*(1-suave(.4, .8, ny)*0))
    return ao_c(c*.9, ao, .55)

# ---------------- alas ----------------
def ala(sd):
    res = .0017
    lo, hi = ((-.50, -.032, -.16), (.02, .032, .10)) if sd < 0 else ((-.02, -.032, -.16), (.50, .032, .10))
    X, Y, Z, lo, res = grid(lo, hi, res); Xm = sd*X
    Yw = Y+.085*np.maximum(Xm-.12, 0)**2           # ligera caída hacia la punta
    d = None
    def add(f, k=.0016):
        nonlocal d; d = f if d is None else smin(d, f, k)
    def pluma(b, ang, L, w, t, dy=0):
        dr = np.array((math.sin(ang), 0, -math.cos(ang)))*L; c = np.array(b)+dr/2
        return el(Xm, Yw, Z, (c[0], c[1]+dy, c[2]), (w/2, t/2, L/2), (0, math.atan2(dr[0], dr[2]), 0))
    # secundarias (11) y terciarias, en filas con solape
    for i in range(11):
        u = i/10; b = (.025+.19*u, 0, .030-.008*u); ang = (-.16+.30*u)*(1 if u > .0 else 1)
        add(pluma(b, ang, .155-.025*u, .036, .0060, .0016*(-1)**i))
    # coberteras mayores y medianas (cubren la mitad anterior de cada pluma)
    for i in range(12):
        u = i/11; b = (.022+.20*u, 0, .052-.006*u); add(pluma(b, -.12+.28*u, .085-.01*u, .0275, .0058, .0050+.0012*(-1)**i), .0014)
    for i in range(13):
        u = i/12; b = (.015+.21*u, 0, .062-.004*u); add(pluma(b, -.10+.28*u, .050, .0230, .0054, .0090+.001*(-1)**i), .0012)
    # primarias (9) separadas en "dedos", con la 5ª-7ª más largas
    Lp = [.185, .200, .207, .207, .198, .182, .160, .136, .108]
    for i in range(9):
        b = (.235+.0185*i, 0, .046-.0030*i); ang = .10+i*.150
        add(pluma(b, ang, Lp[i], .0225, .0050, .0014*(-1)**i), .0012)
    for i in range(9):   # primarias: coberteras
        b = (.235+.0185*i, 0, .060-.0030*i); add(pluma(b, .10+i*.150, Lp[i]*.38, .0225, .0054, .0052), .0012)
    # borde de ataque: hueso del brazo y mano
    add(tubo(Xm, Yw, Z, [(0, .0, .040), (.10, .002, .056), (.22, .004, .062), (.34, .0, .044), (.43, -.003, .012)], .0105, .0055, 20, .004), .004)
    add(el(Xm, Yw, Z, (.06, .002, .020), (.07, .0075, .052)), .01)
    return pieza('pueo_ala'+('I' if sd < 0 else 'D'), d, lo, res, 5600, lambda v, n, ao: col_ala(v, n, ao, sd), pivote=(0, 0, 0))

def col_ala(v, n, ao, sd):
    N = len(v); x = sd*v[:, 0]; z = v[:, 2]; y = v[:, 1]; ny = n[:, 1]
    # dirección radial de las plumas: se aproxima con el ángulo respecto al carpo
    cx, cz = .235, .050; rr = np.hypot(x-cx, z-cz); an = np.arctan2(x-cx, -(z-cz))
    mano = suave(.215, .25, x)
    # superficie superior: leonado con motas y estrías oscuras en coberteras; barras oscuras en remeras
    cs = np.sin(x*300+np.sin(z*50)*1.3)
    top = mezcla(T((.72, .52, .26), N), T((.36, .23, .11), N), suave(.2, .8, cs)*.55)
    cov = suave(-.012, .010, z)                                                            # zona de coberteras (delante)
    top = mezcla(top, T((.30, .19, .09), N), cov*suave(.1, .9, cs)*.55)
    # barras de las secundarias (paralelas al borde de fuga) y de las primarias (concéntricas al carpo)
    bs = suave(.35, .75, np.sin((z+.17)*2*np.pi/.052)); bp = suave(.35, .75, np.sin(rr*2*np.pi/.050+.6))
    bar = bs*(1-mano)+bp*mano
    top = mezcla(top, T((.20, .12, .06), N), bar*(1-cov)*.75)
    top = mezcla(top, T((.18, .11, .05), N), suave(.020, .000, z+.095-.0*x)*(1-mano)*.5)         # borde de fuga más oscuro
    # puntas de las primarias oscuras con filo claro; mancha oscura sobre el carpo
    tip = suave(.150, .190, rr)*mano
    top = mezcla(top, T((.17, .10, .05), N), tip*.8)
    top = mezcla(top, T((.86, .74, .50), N), suave(.205, .222, rr)*mano*.6)
    top = mezcla(top, T((.08, .05, .03), N), np.exp(-((np.hypot(x-.235, z-.048))/.026)**2)*.9)
    # superficie inferior: crema con barras y la mancha negra del carpo
    inf = mezcla(T((.66, .52, .32), N), T((.46, .33, .17), N), .35*suave(.2, .9, np.sin(x*260)))
    inf = mezcla(inf, T((.22, .14, .07), N), bar*(1-cov*.6)*.55*suave(0, .05, -z+.12))
    inf = mezcla(inf, T((.05, .04, .03), N), np.exp(-((np.hypot(x-.235, z-.055))/.030)**2)*.95)
    inf = mezcla(inf, T((.17, .10, .05), N), tip*.75)
    c = mezcla(inf, top, suave(-.15, .25, ny))
    return ao_c(c*.9, ao, .6)

def construye():
    print('cuerpo'); b = cuerpo()
    ps = [b]
    for sd in (-1, 1):
        print('ala', sd); p = ala(sd)
        # colocar el pivote en el hombro: los vértices ya son relativos al (0,0,0) local; trasladar el nodo
        p['piv'] = np.array((sd*HOMBRO[0], HOMBRO[1], HOMBRO[2]), np.float32); ps.append(p)
    return ps

if __name__ == '__main__':
    ps = construye(); pickle.dump(ps, open(os.path.join(CACHE, 'pueo.pkl'), 'wb'))
    if len(sys.argv) > 1: print(escribe(ps, sys.argv[1]))
