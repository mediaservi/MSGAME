# VULKAN · nēnē (ganso hawaiano, Branta sandvicensis): de pie, perfil, alas plegadas. Una sola pieza «nene».
import sys, os, pickle, math
import numpy as np
from fauna_lib import *
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_fauna_cache'); os.makedirs(CACHE, exist_ok=True)

NK = 20   # surcos del cuello
def zc(Y):   # eje del cuello (z según y)
    return np.interp(Y, [.30, .38, .45, .50, .53], [.10, .15, .185, .205, .21])

def construye():
    res = .0028; X, Y, Z, lo, res = grid((-.13, -.01, -.38), (.13, .57, .38), res)
    AX = np.abs(X)
    # cuerpo: óvalo inclinado (pecho arriba, cola abajo) + pecho + grupa
    d = el(X, Y, Z, (0, .250, -.03), (.100, .095, .195), (.14, 0, 0))
    d = smin(d, el(X, Y, Z, (0, .275, .06), (.085, .092, .10)), .03)
    d = smin(d, el(X, Y, Z, (0, .235, -.16), (.058, .055, .10), (.22, 0, 0)), .03)
    # alas plegadas: dos capas de plumas largas pegadas al flanco, puntas cruzadas sobre la cola
    for sd in (-1, 1):
        a = el(X, Y, Z, (sd*.082, .262, -.06), (.026, .075, .19), (.16, 0, sd*.06)); d = smin(d, a, .012)
        for k, (dz, dy, ln, w) in enumerate(((-.00, .06, .23, .020), (-.03, .03, .26, .019), (-.05, .00, .27, .018))):
            f = el(X, Y, Z, (sd*(.088-.004*k), .262+dy*.0+.02-.02*k, -.07+dz-.02*k), (.017, w*.6, ln*.4), (.12+.02*k, 0, sd*.05))
            d = smin(d, f, .004)
        # escapulares: hileras de plumas solapadas con relieve
        for k in range(7):
            zz = .06-k*.045; yy = .335-.012*k
            f = el(X, Y, Z, (sd*.072, yy-.02, zz), (.024, .012, .050), (.15, 0, sd*.22)); d = smin(d, f, .006)
    # cola corta
    d = smin(d, el(X, Y, Z, (0, .215, -.255), (.034, .011, .068), (.35, 0, 0)), .01)
    # patas y pies palmeados
    for sd in (-1, 1):
        d = smin(d, tubo(X, Y, Z, [(sd*.052, .20, -.02), (sd*.054, .12, -.006), (sd*.055, .075, .004), (sd*.055, .020, .008)], .030, .0145, 12, .006), .006)
        a = (sd*.055, .014, .006)
        for dx, dz in ((0, .085), (sd*.040, .068), (-sd*.040, .068)):
            d = smin(d, cap(X, Y, Z, a, (a[0]+dx, .010, a[2]+dz), .0062, .0050), .004)
        d = smin(d, el(X, Y, Z, (a[0], .008, .052), (.040, .0036, .036)), .004)
    # cuello con surcos verticales
    nk = [(0, .30, .09), (0, .385, .150), (0, .45, .183), (0, .50, .203), (0, .525, .212)]
    cu = tubo(X, Y, Z, nk, .054, .031, 28, .01)
    ang = np.arctan2(X, Z-zc(Y)); w = suave(.33, .40, Y)*(1-suave(.47, .50, Y))
    surco = np.sin(ang*NK)
    cu = cu+.0019*surco*w+ruido(cu.shape, 3, .0002, 4)*w
    d = smin(d, cu, .02)
    # cabeza: cráneo, mejillas, pico corto
    hc = (0, .522, .232)
    d = smin(d, el(X, Y, Z, hc, (.031, .031, .046), (-.15, 0, 0)), .012)
    d = smin(d, el(X, Y, Z, (0, hc[1]-.005, hc[2]+.025), (.024, .023, .034), (-.1, 0, 0)), .01)
    d = smin(d, el(X, Y, Z, (0, hc[1]-.003, hc[2]+.062), (.0145, .0140, .028), (.14, 0, 0)), .006)  # pico (cuerpo)
    d = smin(d, el(X, Y, Z, (0, hc[1]-.0095, hc[2]+.078), (.0095, .0085, .018), (.14, 0, 0)), .004)  # punta
    # ranura entre mandíbulas
    d = smax(d, -(np.abs(Y-(hc[1]-.0115+.0*(Z-hc[2])))-.0012)*(Z > hc[2]+.050)*(AX < .012)*(-1)*-1+0*Y, .0005) if False else d
    # ojos hundidos con párpado
    for sd in (-1, 1):
        d = smax(d, -(.0075-np.sqrt((X-sd*.0235)**2+(Y-(hc[1]+.007))**2+(Z-(hc[2]+.020))**2))*1, .002)*1 if False else d
        d = smin(d, el(X, Y, Z, (sd*.0270, hc[1]+.007, hc[2]+.020), (.0070, .0065, .0065)), .002)
    # filas de plumas del ala plegada (relieve): bordes de pluma escalonados
    ww = suave(.060, .085, AX)*suave(.20, .235, Y)*suave(.36, .32, Y)*suave(-.25, -.15, Z)*suave(.10, .0, Z)
    d = d+.0016*np.sin(2*np.pi*(Y*46+Z*9))*ww+.0008*np.sin(2*np.pi*(Z*70+Y*10))*ww
    col = lambda v, n, ao: col_nene(v, n, ao, hc)
    return [pieza('nene', d, lo, res, 24000, col)]

def col_nene(v, n, ao, hc):
    x, y, z = v[:, 0], v[:, 1], v[:, 2]; ax = np.abs(x); N = len(v)
    T = lambda c: np.tile(np.array(c, np.float32), (N, 1))
    # cuerpo: gris pardo con barrado fino
    barr = .5+.5*np.sin(y*165+z*40+np.sin(x*50)*1.5)
    c = mezcla(T((.50, .41, .31)), T((.27, .21, .15)), .55*barr)
    # pecho y flancos leonados
    c = mezcla(c, T((.72, .56, .36)), suave(.30, .25, y)*0+suave(.04, .12, z)*suave(.22, .30, y)*.85)
    c = mezcla(c, mezcla(T((.78, .68, .50)), T((.55, .43, .30)), .35*barr), suave(.20, .15, y)*.0+suave(.24, .20, y)*suave(-.10, .04, z)*.75*suave(.12, .06, ax))
    # alas: pardo oscuro con bordes claros de las plumas
    al = suave(.055, .085, ax)*suave(.17, .30, y)*suave(.20, .12, np.abs(y-.28)*1.0)
    ph = np.sin(2*np.pi*(y*46+z*9)); plu = .5+.5*ph
    ww = suave(.060, .085, ax)*suave(.20, .235, y)*suave(.36, .32, y)*suave(-.25, -.15, z)*suave(.10, .0, z)
    c = mezcla(c, T((.30, .24, .17)), ww*suave(.2, .9, -ph)*.6)       # borde oscuro de cada fila
    c = mezcla(c, T((.66, .56, .42)), ww*suave(.55, 1.0, ph)*.5)       # filo claro
    c = mezcla(c, mezcla(T((.36, .29, .21)), T((.55, .47, .36)), plu*.7), al*.55*suave(.26, .22, z*0+(-z)*.0+.0)+al*.0)
    # cola y subcaudales
    c = mezcla(c, T((.18, .14, .10)), suave(-.215, -.26, z)*suave(.20, .24, y)*.95*(y > .2))
    c = mezcla(c, T((.84, .80, .70)), suave(-.12, -.22, z)*suave(.265, .22, y)*.95)
    c = mezcla(c, T((.82, .78, .68)), suave(.18, .13, y)*(z < -.10)*.9)
    # cuello: leonado claro con estrías oscuras
    ang = np.arctan2(x, z-zc(y)); sur = np.sin(ang*NK)
    zona = suave(.31, .40, y)*suave(.54, .50, y)
    nk = mezcla(T((.84, .70, .46)), T((.30, .21, .12)), suave(.0, -.75, sur)*.85)
    c = mezcla(c, nk, zona)
    # cabeza negra, mejillas crema, nuca negra
    hz = z-hc[2]; hy = y-hc[1]
    cab = suave(.495, .510, y)*suave(.115, .13, hz+.0)*0
    cab = suave(.488, .506, y)
    c = mezcla(c, T((.05, .045, .04)), cab*suave(-.055, -.035, hz)*0+cab)
    mej = suave(.010, .016, ax)*suave(.508, .500, y+0)*suave(-.032, -.018, hz)*suave(.040, .030, hz)*suave(.487, .497, y+.0)
    mej = suave(.011, .017, ax)*(z > hc[2]-.02)*suave(hc[1]+.006, hc[1]-.004, y)*suave(-.030, -.014, hz)*suave(.040, .030, hz)*suave(hc[1]-.040, hc[1]-.012, y)
    c = mezcla(c, T((.88, .80, .60)), mej*.95)
    # pico negro, ojo oscuro
    pico = suave(hc[2]+.040, hc[2]+.047, z)*(y > 0)
    c = mezcla(c, T((.045, .04, .04)), pico*(y > .45))
    ojo = np.exp(-((ax-.0235)**2+(y-(hc[1]+.007))**2+(z-(hc[2]+.018))**2)/(.0050**2))
    c = mezcla(c, T((.03, .02, .015)), np.clip(ojo*1.5, 0, 1))
    # patas y pies naranja-rosados
    pata = suave(.20, .15, y)*suave(.13, .09, ax-.0)*(ax > .03)*(z > -.06)*(z < .16)
    pie = (y < .17)*(ax > .01)*(z > -.06)*(z < .15)
    c = mezcla(c, mezcla(T((.84, .40, .24)), T((.88, .50, .38)), suave(.03, .0, y)*.5), np.clip(pie*1.0, 0, 1)*(y < .17)*suave(.19, .15, y))
    return ao_c(c*.9, ao, .55)

if __name__ == '__main__':
    ps = construye(); pickle.dump(ps, open(os.path.join(CACHE, 'nene.pkl'), 'wb'))
    if len(sys.argv) > 1: print(escribe(ps, sys.argv[1]))
