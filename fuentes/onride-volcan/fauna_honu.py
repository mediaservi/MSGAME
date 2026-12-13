# VULKAN · honu (tortuga verde hawaiana, Chelonia mydas) nadando. Mira a +z, y=0 en la base del vientre. Nodos: honu, honu_aletaI, honu_aletaD.
import sys, os, pickle, math
import numpy as np
from fauna_lib import *
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_fauna_cache'); os.makedirs(CACHE, exist_ok=True)

WZ = [(-.46, .0), (-.42, .05), (-.34, .14), (-.2, .255), (-.05, .325), (.1, .35), (.22, .34), (.34, .29), (.42, .2), (.46, .1)]
def wsh(z): return np.interp(z, [p[0] for p in WZ], [p[1] for p in WZ]).astype(np.float32)
HOM = {-1: (-.23, .075, .19), 1: (.23, .075, .19)}

def semillas():
    S = []; R = []; K = []   # centro (x,z), radio de escudo, tipo (0 vertebral, 1 costal, 2 marginal)
    for i, z in enumerate((.30, .15, .0, -.15, -.30)): S.append((0, z)); R.append(.085-.004*i); K.append(0)
    for j, z in enumerate((.24, .075, -.08, -.23)):
        for sd in (-1, 1): S.append((sd*(.185-.015*j), z)); R.append(.105); K.append(1)
    for z in np.arange(-.38, .40, .0715):
        for sd in (-1, 1): S.append((sd*(float(wsh(z))-.03), z)); R.append(.045); K.append(2)
    for p in ((0, .45), (-.09, .43), (.09, .43), (0, -.455), (-.035, -.44), (.035, -.44)): S.append(p); R.append(.04); K.append(2)
    return np.array(S, np.float32), np.array(R, np.float32), np.array(K)

SEM = semillas()
def voronoi(x, z):
    S, R, K = SEM; sh = x.shape; x = x.ravel(); z = z.ravel()
    d1 = np.full(x.size, 9, np.float32); d2 = d1.copy(); i1 = np.zeros(x.size, int); d1r = d1.copy()
    for k in range(len(S)):
        d = np.hypot(x-S[k, 0], z-S[k, 1])/R[k]
        m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); i1 = np.where(m, k, i1); d1 = np.where(m, d, d1)
    return ((d2-d1)*.08).reshape(sh), i1.reshape(sh), (d1*.08).reshape(sh)

def caparazon(X, Y, Z):
    w = np.maximum(wsh(Z), .004); hh = .165*np.sqrt(w/.35)+.012
    d = (np.sqrt((X/w)**2+((Y-.06)/hh)**2)-1)*np.minimum(w, hh)*.9
    d = smax(d, np.abs(Z-.0)-.465, .02)
    # quilla leve y relieve de escudos
    g, idx, d1 = voronoi(X[:, 0, :], Z[:, 0, :]); g = g[:, None, :]; d1 = d1[:, None, :]
    top = suave(.07, .12, Y)
    d = d+.0048*np.exp(-(g/.0042)**2)*top                       # surcos entre escudos
    d = d-.0075*suave(0, .05, g)*top*(1-suave(.15, .3, np.abs(X)/w)*0)  # cada escudo abomba
    d = d+.0004*np.sin(d1*300)*top*suave(.01, .04, g)             # anillos de crecimiento
    # borde algo festoneado
    d = d+.0012*np.sin(Z*95)*suave(.2, .0, Y)*suave(.2, .3, np.abs(X)/np.maximum(w, .05))
    return d

def cuerpo_d(X, Y, Z):
    d = caparazon(X, Y, Z)
    # plastrón inferior plano
    d = smax(d, -Y, .006)
    # cuello y cabeza redondeada
    d = smin(d, cap(X, Y, Z, (0, .085, .38), (0, .105, .52), .075, .060), .05)
    d = smin(d, el(X, Y, Z, (0, .112, .585), (.058, .050, .072), (.1, 0, 0)), .03)
    d = smin(d, el(X, Y, Z, (0, .092, .655), (.036, .026, .034)), .018)           # pico córneo
    d = smax(d, -(np.abs(Y-.087-.0)-.0022+np.maximum(-(Z-.640), 0)*9+np.maximum(np.abs(X)-.034, 0)*9), .002)  # comisura
    for sd in (-1, 1):
        d = smin(d, el(X, Y, Z, (sd*.046, .130, .605), (.0155, .0155, .0155)), .006)
        d = smin(d, el(X, Y, Z, (sd*.047, .143, .603), (.022, .008, .020), (0, 0, sd*.4)), .005)   # párpado
        d = smax(d, -el(X, Y, Z, (sd*.011, .112, .685), (.0035, .003, .004)), .002)                  # narinas
    # escamas de la cabeza: relieve suave
    cab = suave(.55, .60, Z)*suave(.66, .60, Z)
    d = d+.0016*np.sin(X*190)*np.sin(Z*170)*cab
    # arrugas del cuello
    d = d+.0022*np.sin(Z*120)*suave(.40, .44, Z)*suave(.56, .50, Z)
    # aletas traseras pequeñas y cola
    for sd in (-1, 1):
        d = smin(d, el(X, Y, Z, (sd*.235, .030, -.37), (.058, .013, .115), (0, sd*.55, 0)), .03)
    d = smin(d, cap(X, Y, Z, (0, .045, -.43), (0, .040, -.51), .026, .012), .02)
    d = d+ruido(d.shape, 5, .0007, 21)
    return d

def voro_color(v, key):
    g, idx, d1 = voronoi(v[:, 0], v[:, 2]); return g, idx, d1

def col_honu(v, n, ao):
    x, y, z = v[:, 0], v[:, 1], v[:, 2]; N = len(v); S, R, K = SEM
    T = lambda c: np.tile(np.array(c, np.float32), (N, 1))
    g, idx, d1 = voronoi(x, z)
    ang = np.arctan2(x-S[idx, 0], z-S[idx, 1]); ph = (idx*2.399).astype(np.float32)
    rad = np.clip(d1/.08*R[idx]*0+d1/(R[idx]*.08), 0, 1.5)
    base = T((.30, .25, .12)); oliva = T((.24, .26, .11)); amar = T((.60, .52, .24)); borde = T((.66, .60, .38)); ocre = T((.42, .31, .12))
    rayas = np.clip(np.sin(ang*9+ph)*.5+.5, 0, 1)*suave(.15, .7, rad)
    c = mezcla(base, oliva, .5+.5*np.sin(ph*3.7))
    c = mezcla(c, ocre, .45*np.clip(np.sin(ph*1.3+1.0), 0, 1))
    c = mezcla(c, amar, .75*rayas)
    c = mezcla(c, T((.20, .15, .07)), .55*np.exp(-(g/.007)**2))                            # junturas oscuras
    c = mezcla(c, borde, suave(.02, .0, y-.0)*0+.55*(K[idx] == 2)*suave(.35, .6, np.abs(x)/np.maximum(wsh(z), .05)))
    cr = suave(.085, .02, y)                                                               # vientre/plastrón crema
    cr = np.maximum(cr, suave(.15, -.4, n[:, 1])*suave(.12, .08, y)*0)
    c = mezcla(c, T((.70, .64, .42)), np.clip(cr, 0, 1)*suave(.5, .46, z+(np.abs(x)*0))*0+np.clip(suave(.10, .03, y)*(1-suave(.20, .28, z)*0), 0, 1)*(np.abs(z) < .47)*(n[:, 1] < .5)*.9)
    # cabeza, cuello y aletas traseras: piel parda con escamas amarillentas
    piel = suave(.40, .46, z)+suave(-.30, -.38, z)*0
    esc = .5+.5*np.sin(x*190)*np.sin(z*170)
    cab = mezcla(T((.40, .31, .14)), T((.68, .55, .26)), .5*esc+.3*suave(.55, .62, z))
    cab = mezcla(cab, T((.68, .60, .38)), suave(.098, .06, y)*.7)
    c = mezcla(c, cab, piel)
    colp = suave(-.36, -.42, z)*np.clip(1-suave(.06, .1, y)*0, 0, 1)*(np.abs(x) > .0)*suave(.06, .03, np.maximum(y, 0)+(np.abs(x) < .12)*.1)
    c = mezcla(c, mezcla(T((.40, .31, .14)), T((.66, .58, .36)), .5*esc), np.clip(colp, 0, 1))
    c = mezcla(c, T((.09, .07, .05)), suave(.636, .662, z)*0)
    c = mezcla(c, T((.52, .46, .30)), suave(.62, .66, z)*(y > .075)*suave(.45, .3, np.abs(x)/.04)*.7)   # pico córneo
    for sd in (-1, 1):
        o = np.exp(-(((x-sd*.046)/.0165)**2+((y-.130)/.0165)**2+((z-.605)/.0165)**2)*1.2)
        c = mezcla(c, T((.03, .025, .02)), np.clip(o*2, 0, 1))
        c = mezcla(c, T((.62, .5, .24)), .6*np.exp(-(((x-sd*.047)/.026)**2+((y-.143)/.012)**2+((z-.603)/.024)**2)))
    return ao_c(c*.92, ao, .5)

def col_aleta(v, n, ao):
    x, y, z = v[:, 0], v[:, 1], v[:, 2]; N = len(v); T = lambda c: np.tile(np.array(c, np.float32), (N, 1))
    L = np.abs(x)
    esc = .5+.5*np.sin(L*210)*np.sin(z*190)
    c = mezcla(T((.30, .26, .12)), T((.62, .50, .24)), .5*esc)
    c = mezcla(c, T((.66, .58, .36)), suave(.0, -.6, n[:, 1])*.85)                   # cara inferior crema
    c = mezcla(c, T((.82, .72, .46)), suave(.05, -.15, z)*0+ (1-suave(.0, .04, -z+.04))*0)
    return ao_c(c*.92, ao, .5)

def construye():
    res = .0036; X, Y, Z, lo, res = grid((-.40, -.0, -.58), (.40, .26, .72), res)
    print(' rejilla', X.shape, X.size/1e6, 'M')
    d = cuerpo_d(X, Y, Z); out = [pieza('honu', d, lo, res, 24000, col_honu)]
    del X, Y, Z, d
    for sd, nom in ((-1, 'aletaI'), (1, 'aletaD')):
        S = np.array(HOM[sd]); r2 = .0022
        lo2 = (S[0]-.0 if sd > 0 else S[0]-.50, 0.0, S[2]-.30); hi2 = (S[0]+.50 if sd > 0 else S[0]+.0, .15, S[2]+.20)
        X2, Y2, Z2, lo2a, r2 = grid(lo2, hi2, r2)
        th = .35; a = np.array((sd*math.cos(th), 0, -math.sin(th))); b = np.array((sd*math.sin(th), 0, math.cos(th)))
        L = .46; u = (X2-S[0])*a[0]+(Z2-S[2])*a[2]; v = (X2-S[0])*b[0]+(Z2-S[2])*b[2]; t = np.clip(u/L, 0, 1)
        c = .15*np.maximum(1-t**2.4, .0)**.8*(.55+.45*np.clip(t*7, 0, 1))+.012
        vc = .018-.05*t**1.5                       # borde de ataque recto, el de fuga curvado hacia atrás
        y0 = S[1]+.012*t-.0*t; hy = .0155*(1-.55*t)+.0045
        q = np.sqrt(((v-vc)/(c/2))**2+((Y2-y0)/hy)**2)
        dd = (q-1)*np.minimum(c/2, hy)*.85
        dd = smax(dd, u-L, .01); dd = smax(dd, -u-.02, .02)
        dd = smin(dd, el(X2, Y2, Z2, tuple(S+np.array((sd*.03, 0, -.01))), (.06, .035, .055)), .03)   # raíz carnosa
        dd = dd+ruido(dd.shape, 5, .0005, 8)
        out.append(pieza('honu_'+nom, dd, lo2a, r2, 5000, col_aleta, pivote=tuple(S)))
    return out

if __name__ == '__main__':
    ps = construye(); pickle.dump(ps, open(os.path.join(CACHE, 'honu.pkl'), 'wb'))
    escribe(ps, '/tmp/claude-0/sc/ag_fh/honu.glb')
