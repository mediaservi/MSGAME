# VULKAN · ʻIʻiwi (Drepanis coccinea): modelado a ×2,5 (unidades "u") y reducido al final a tamaño real (0,4).
import sys, os, pickle, math
import numpy as np
from fauna_lib import *
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_fauna_cache'); os.makedirs(CACHE, exist_ok=True)
ESC = 0.4   # u -> metros reales
RES = .0016
ROJO = np.array((.86, .09, .04), np.float32); ROJO2 = np.array((.90, .20, .07), np.float32); ROJOo = np.array((.55, .04, .03), np.float32)
NEGRO = np.array((.06, .05, .055), np.float32); PICO = np.array((.80, .40, .30), np.float32); PATA = np.array((.70, .36, .38), np.float32)
T = lambda c, n: np.tile(np.array(c, np.float32), (n, 1))

def plumas(X, Y, Z, base, ang0, ang1, n, L, w, th, dy, yaw=0.0):
    """abanico plano de plumas (elipsoides aplanados) con base común, en el plano xz (giro alrededor de y)."""
    d = None
    for k in range(n):
        a = ang0+(ang1-ang0)*k/(n-1)       # 0 = hacia +x
        c = (base[0]+math.cos(a)*L[k]/2, base[1]+dy*k/n, base[2]+math.sin(a)*L[k]/2)
        e = el(X, Y, Z, c, (L[k]/2, th, w), (0, -a, 0))
        d = e if d is None else smin(d, e, .004)
    return d

def construye():
    # ---------------- cuerpo ----------------
    X, Y, Z, lo, res = grid((-.075, -.002, -.27), (.075, .31, .27), RES)
    AX = np.abs(X)
    d = el(X, Y, Z, (0, .150, -.012), (.054, .058, .100), (-.50, 0, 0))                 # tronco inclinado, pecho adelante
    d = smin(d, el(X, Y, Z, (0, .185, .040), (.048, .052, .070), (-.40, 0, 0)), .03)    # pecho/cuello
    d = smin(d, el(X, Y, Z, (0, .224, .082), (.040, .042, .050), (-.2, 0, 0)), .02)    # cabeza
    d = smin(d, el(X, Y, Z, (0, .205, .102), (.030, .030, .042)), .018)                # cara
    # cola: cuña corta de plumas negras que sale hacia abajo y atrás
    cola = None
    for k in range(7):
        t = (k-3)/3.0; a = t*.38
        p0 = np.array((0, .122, -.060)); p1 = p0+np.array((math.sin(a)*.115, -.050-.010*abs(t), -math.cos(a)*.125*(1-.12*abs(t))))
        c = (p0+p1)/2; dirv = p1-p0; L = np.linalg.norm(dirv)
        yaw = math.atan2(dirv[0], dirv[2]); pit = -math.asin(dirv[1]/L)
        e = el(X, Y, Z, tuple(c), (.017, .0048, L/2*1.05), (pit, yaw, 0)); cola = e if cola is None else smin(cola, e, .005)
    d = smin(d, cola, .008)
    # pico: tubo curvo largo hacia abajo, afilado
    pico = tubo(X, Y, Z, [(0, .214, .120), (0, .213, .165), (0, .196, .213), (0, .160, .250), (0, .115, .263)], .0125, .0034, 28, .004)
    d = smin(d, pico, .006)
    # ojos (bulto leve) y ranura de la boca
    for sd in (-1, 1):
        d = smin(d, el(X, Y, Z, (sd*.0295, .232, .105), (.0085, .0085, .0085)), .004)
    # relieve de plumaje: escamitas suaves
    pl = .0016*np.sin(Z*210+Y*90)*np.sin(X*170+3*Y*60)+ruido(d.shape, 6, .0007, 11)
    d = d+pl*(np.abs(d) < .02)*(Z > -.07)
    # patas finas rosadas con dedos (3 adelante, 1 atrás)
    for sd in (-1, 1):
        d = smin(d, tubo(X, Y, Z, [(sd*.028, .105, .010), (sd*.030, .060, .018), (sd*.031, .014, .018)], .0075, .0058, 8, .004), .005)
        for dz, dx in ((.045, 0), (.040, .016), (.040, -.016), (-.032, 0)):
            e = (sd*(.031+dx), 0.005, .018+dz*0.0)
            d = smin(d, cap(X, Y, Z, (sd*.031, .007, .018), (sd*.031+sd*dx*(.0 if dx == 0 else 1)*1.0, .006, .018+dz), .0048, .0036), .004)
    def col(v, n, ao):
        x, y, z = v[:, 0], v[:, 1], v[:, 2]; m = len(v)
        c = T(ROJO, m)
        pl = .5+.5*np.sin(z*210+y*90)*np.sin(x*170+3*y*60)
        c = mezcla(c, T(ROJO2, m), .55*pl); c = mezcla(c, T(ROJOo, m), .35*(1-pl)*.6)
        c = mezcla(c, T(ROJO2, m), .35*suave(.15, .08, y))                      # vientre algo más claro
        # cola negra
        c = mezcla(c, T(NEGRO, m), suave(-.080, -.105, z)*(y < .135))
        # pico salmón (desde delante de la cara)
        pico_m = ((z > .122) & (y < .222)).astype(np.float32)*suave(.122, .140, z)
        c = mezcla(c, T(PICO, m), pico_m)
        c = mezcla(c, T((.86, .52, .40), m), pico_m*suave(.22, .263, z)*.5)   # punta algo más clara
        # patas
        pat = suave(.075, .062, y)*(np.abs(x) > .02)
        c = mezcla(c, T(PATA, m), pat)
        # ojo negro y antifaz algo más oscuro
        dd = np.sqrt((np.abs(x)-.0295)**2+(y-.232)**2+(z-.105)**2); c = mezcla(c, T((.015, .012, .012), m), suave(.0095, .0070, dd))
        c = mezcla(c, T((.70, .06, .04), m), .35*suave(.04, .0, .03-dd)*0)
        return ao_c(c*.95, ao, .55)
    cuerpo = pieza('iiwi', d, lo, res, 17000, col)
    # ---------------- alas: pivote en el hombro, plano horizontal, hacia fuera (+x) y algo hacia atrás ----------------
    alas = []
    Lw = .30
    xw, yw, zw = np.mgrid[0:1, 0:1, 0:1]
    Xa, Ya, Za, loa, resa = grid((-.02, -.012, -.185), (Lw+.01, .014, .075), .0013)
    # a partir del hombro (0,0,0 local). Coberteras: lámina ancha; remeras: abanico.
    dw = el(Xa, Ya, Za, (.070, 0, -.032), (.085, .0065, .036), (0, .18, 0))
    dw = smin(dw, el(Xa, Ya, Za, (.020, 0, -.010), (.032, .014, .035)), .012)
    n = 11
    d2 = None
    for k in range(n):
        t = k/(n-1)
        a = -.02 - .78*t                      # ángulo desde +x hacia -z (atrás)
        L0 = .255*(1-.30*abs(t-.25)**1.3)-.03*t**2
        base = np.array((.065, 0, -.025-.012*t))
        c = base+np.array((math.cos(a), 0, math.sin(a)))*L0/2
        e = el(Xa, Ya, Za, tuple(c), (L0/2, .0042, .0165), (0, -a, 0))
        d2 = e if d2 is None else smin(d2, e, .0035)
    dw = smin(dw, d2, .008)
    dw = dw+.0004*np.sin(Za*320+Xa*40)*(np.abs(dw) < .01)
    def colw(v, n, ao):
        x, z = v[:, 0], v[:, 2]; m = len(v); c = T(NEGRO, m)
        c = mezcla(c, T((.13, .11, .12), m), .5*suave(-.02, -.12, z)*suave(.08, .2, x))   # remeras algo más claras
        c = mezcla(c, T(ROJO, m), suave(.060, .030, x)*suave(-.07, -.03, z)*1.0+suave(.05, .02, x)*suave(-.10, -.07, z)*0)
        c = mezcla(c, T(ROJO2, m), .5*suave(.04, .02, x)*(z > -.05))
        return ao_c(c, ao, .65)
    ala = pieza('iiwi_alaD', dw, loa, resa, 4500, colw, pivote=(0, 0, 0))
    ps = []
    for sd, nom in ((1, 'iiwi_alaD'), (-1, 'iiwi_alaI')):
        p = dict(nombre=nom, V=ala['V'].copy(), N=ala['N'].copy(), C=ala['C'].copy(), F=ala['F'].copy(), piv=np.array((sd*.040, .190, .030), np.float32))
        if sd < 0: p['V'][:, 0] *= -1; p['N'][:, 0] *= -1; p['F'] = p['F'][:, ::-1].copy()
        ps.append(p)
    todo = [cuerpo]+ps
    # reducir a tamaño real
    for p in todo: p['V'] = p['V']*ESC; p['piv'] = p['piv']*ESC
    return todo

if __name__ == '__main__':
    ps = construye(); pickle.dump(ps, open(os.path.join(CACHE, 'iiwi.pkl'), 'wb'))
    if len(sys.argv) > 1: print(escribe(ps, sys.argv[1])/1e6, 'MB')
