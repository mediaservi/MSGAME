# VULKAN · foca monje hawaiana (ʻīlio-holo-i-ka-uaua) tumbada boca abajo en la arena. Mira a +z, apoya en y=0. Nodos: foca, foca_aletaI, foca_aletaD.
import sys, os, pickle, math
import numpy as np
from fauna_lib import *
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_fauna_cache'); os.makedirs(CACHE, exist_ok=True)

def perfil(z, pts): return np.interp(z, [p[0] for p in pts], [p[1] for p in pts]).astype(np.float32)
W = [(-1.0, .03), (-.85, .08), (-.6, .17), (-.3, .25), (0, .30), (.25, .295), (.45, .25), (.6, .19)]      # semiancho del torso
H = [(-1.0, .02), (-.85, .06), (-.6, .12), (-.3, .17), (0, .20), (.25, .20), (.45, .18), (.6, .15)]       # semialto
HOMBRO = {-1: (-.24, .105, .40), 1: (.24, .105, .40)}

def hash3(x, y, z, f, s):
    return np.sin(x*f*1.0+s)*np.sin(y*f*1.3+2*s)*np.sin(z*f*.9+3*s)

def cuerpo_d(X, Y, Z):
    w = perfil(Z, W); h = perfil(Z, H)
    d = (np.sqrt((X/w)**2+((Y-.88*h)/h)**2)-1)*np.minimum(w, h)*.9
    d = smax(smax(d, Z-.62, .05), -Z-1.0, .05)
    # pliegue de grasa y relieve suave del lomo
    d = d+.004*np.sin(Z*17+np.sin(X*9))*suave(-.6, .0, Z)*np.clip(Y*4, 0, 1)
    # cuello grueso, cabeza algo levantada
    d = smin(d, cap(X, Y, Z, (0, .18, .50), (0, .29, .78), .17, .135), .08)
    # arrugas del cuello (pliegues transversales)
    nk = suave(.5, .62, Z)*suave(1.0, .85, Z)
    d = d+.0055*np.sin(Z*58+X*3)*nk
    # cráneo y hocico ancho y chato
    d = smin(d, el(X, Y, Z, (0, .315, .87), (.125, .105, .15)), .05)
    d = smin(d, el(X, Y, Z, (0, .232, 1.0), (.095, .072, .085)), .035)
    for sd in (-1, 1):
        d = smin(d, el(X, Y, Z, (sd*.05, .212, 1.02), (.052, .045, .05)), .02)    # mofletes del hocico
    d = smin(d, el(X, Y, Z, (0, .245, 1.075), (.034, .024, .022)), .012)          # nariz
    # boca: ranura fina
    boca = np.abs(Y-.200-.04*np.abs(X)*0-.5*X*X)-.0035
    d = smax(d, -(np.maximum(boca, np.maximum(Z-1.14, 1.0-Z+.0)*0+np.abs(X)-.075)*(Z > .97)+(Z <= .97)*1), .004)
    # ojos grandes y oscuros con párpado
    for sd in (-1, 1):
        d = smin(d, el(X, Y, Z, (sd*.088, .300, .945), (.026, .026, .026)), .012)
        d = smin(d, el(X, Y, Z, (sd*.085, .318, .94), (.034, .014, .03), (0, 0, sd*.3)), .008)
        d = smax(d, -el(X, Y, Z, (sd*.049, .252, 1.095), (.007, .005, .008)), .003)   # narinas
        d = smax(d, -el(X, Y, Z, (-sd*.049, .252, 1.095), (.007, .005, .008)), .003)
    # extremos de las aletas traseras fusionadas: dos palas planas hacia atrás con las plantas hacia arriba
    for sd in (-1, 1):
        d = smin(d, el(X, Y, Z, (sd*.085, .028, -.92), (.100, .026, .17), (0, sd*-.12, 0)), .05)
        for k in range(5):  # uñitas
            d = smin(d, el(X, Y, Z, (sd*(.13-.040*k+.0), .026, -1.07-.010*abs(k-2)), (.010, .010, .018)), .006)
    d = smax(d, -Y, .015)
    d = d+ruido(d.shape, 6, .0013, 11)
    return d

def col_foca(v, n, ao):
    x, y, z = v[:, 0], v[:, 1], v[:, 2]; N = len(v)
    T = lambda c: np.tile(np.array(c, np.float32), (N, 1))
    lomo = T((.46, .48, .50)); plata = T((.66, .68, .68)); crema = T((.76, .69, .52)); osc = T((.30, .30, .29))
    c = mezcla(lomo, plata, .5+.5*hash3(x, y, z, 22, 1)*.8)
    c = mezcla(c, osc, .35*np.clip(hash3(x, y, z, 55, 4), 0, 1))
    # vientre y lados: crema (por altura y orientación)
    ventral = np.maximum(suave(.10, .04, y+.0), suave(.1, -.5, n[:, 1]))
    ventral = np.maximum(ventral*.9, suave(-.3, -.1, -n[:, 1])*0+0)
    c = mezcla(c, crema, np.clip(ventral+.55*suave(.62, .8, z)*suave(.3, .18, y)*0, 0, 1)*.9)
    garganta = suave(.55, .75, z)*suave(.285, .20, y)*(1-suave(.05, .09, np.abs(x))*0)
    c = mezcla(c, crema, garganta*.85)
    # cara: hocico más claro, cuenca de los ojos oscura
    c = mezcla(c, T((.92, .86, .70)), suave(.95, 1.05, z)*.7)
    for sd in (-1, 1):
        ojo = np.exp(-(((x-sd*.088)/.026)**2+((y-.300)/.026)**2+((z-.945)/.03)**2)*1.5)
        c = mezcla(c, T((.50, .45, .38)), np.exp(-(((x-sd*.088)/.045)**2+((y-.300)/.04)**2+((z-.945)/.05)**2))*.5)
        c = mezcla(c, T((.03, .025, .02)), np.clip(ojo*2.5, 0, 1))
        # puntitos de las vibrisas
        pv = np.exp(-(((np.abs(x)-.045)/.04)**2+((y-.215)/.025)**2+((z-1.02)/.04)**2))*(.5+.5*np.sin(x*sd*420+z*300))
        c = mezcla(c, T((.2, .17, .14)), np.clip(pv, 0, 1)*.7)
    c = mezcla(c, T((.08, .06, .05)), suave(1.07, 1.09, z)*suave(.215, .235, y)*.9)     # nariz
    c = mezcla(c, T((.10, .08, .07)), np.exp(-((y-.2-.5*x*x)/.006)**2)*(z > .97)*(np.abs(x) < .08))      # boca
    # manchas y cicatrices claras
    cic = np.maximum(suave(.80, .9, np.sin(x*40+z*14)*np.sin(z*9-y*30))*.0, 0)
    sc = np.zeros(N, np.float32)
    for (cx, cz, a) in ((.14, .2, .9), (-.18, -.25, .7), (.1, -.5, .8), (-.1, .45, .7)):
        sc = np.maximum(sc, np.exp(-(((x-cx)/.08)**2+((z-cz)/.025)**2))*a*(y > .1))
    c = mezcla(c, T((.90, .88, .78)), sc*.8)
    pat = suave(.55, .85, hash3(x*1.3, y, z*.8, 13, 7))*suave(.13, .22, y)
    c = mezcla(c, T((.82, .80, .72)), pat*.35)
    # aletas traseras más oscuras en la cara dorsal
    c = mezcla(c, T((.36, .35, .33)), suave(-.85, -1.0, z)*suave(.0, .04, y)*.6)
    return ao_c(c*.9, ao, .5)

def col_aleta(v, n, ao):
    x, y, z = v[:, 0], v[:, 1], v[:, 2]; N = len(v)
    T = lambda c: np.tile(np.array(c, np.float32), (N, 1))
    c = mezcla(T((.42, .42, .40)), T((.66, .64, .58)), .5+.5*np.sin(x*40+z*30)*.5)
    c = mezcla(c, T((.85, .78, .62)), suave(.0, -.7, n[:, 1])*.7)
    d = np.sqrt(x*x+z*z); c = mezcla(c, T((.12, .10, .09)), suave(.27, .31, d)*(y < .03)*0)   # uñas oscuras
    c = mezcla(c, T((.30, .27, .24)), suave(.24, .30, d)*.8)
    return ao_c(c*.9, ao, .5)

def bigotes(sd):
    V = []; F = []; r = np.random.default_rng(5)
    for fila in range(3):
        for k in range(5):
            a = (k-2)*.30+.15; base = np.array((sd*.040, .212+.012*(fila-1), 1.045-.01*k)); 
            dir_ = np.array((sd*math.cos(a)*.8, -.12+.12*(fila-1), math.sin(a)*.5+.55)); dir_ /= np.linalg.norm(dir_)
            L = .065+.012*r.random(); tip = base+dir_*L+np.array((0, -.012, 0))
            mid = base+dir_*L*.5; u = np.cross(dir_, (0, 1, 0)); u /= np.linalg.norm(u)
            i0 = len(V); w = .0014
            V += [base+u*w, base-u*w+np.array((0, w*.8, 0)), base-u*w*.2-np.array((0, w*1.6, 0)), mid+u*w*.6, mid-u*w*.6+np.array((0, w*.5, 0)), mid-np.array((0, w, 0)), tip]
            F += [(i0, i0+1, i0+3), (i0+1, i0+4, i0+3), (i0+1, i0+2, i0+4), (i0+2, i0+5, i0+4), (i0+2, i0, i0+5), (i0, i0+3, i0+5), (i0+3, i0+4, i0+6), (i0+4, i0+5, i0+6), (i0+5, i0+3, i0+6)]
    return np.array(V, np.float32), np.array(F, np.int32)

def construye():
    res = .0065; X, Y, Z, lo, res = grid((-.40, -.02, -1.30), (.40, .52, 1.14), res)
    print(' rejilla', X.shape, X.size/1e6, 'M')
    d = cuerpo_d(X, Y, Z)
    cuerpo = pieza('foca', d, lo, res, 24000, col_foca)
    # bigotes (malla directa) unidos al cuerpo
    ps = [cuerpo]
    for sd in (-1, 1):
        V, F = bigotes(sd); ps.append(malla_directa('b', V, F, lambda v, n: np.tile(np.array((.86, .84, .76), np.float32), (len(v), 1))))
    cuerpo = une('foca', ps)
    # aletas delanteras: pivote en el hombro, apoyadas a los lados hacia atrás
    out = [cuerpo]
    for sd, nom in ((-1, 'aletaI'), (1, 'aletaD')):
        S = np.array(HOMBRO[sd]); lo2 = (S[0]-.20 if sd > 0 else S[0]-.20, .0, S[2]-.38); hi2 = (S[0]+.20, .14, S[2]+.10)
        X2, Y2, Z2, lo2a, r2 = grid(lo2, hi2, .0045)
        # dirección: hacia fuera (sd) y atrás (-z)
        a = np.array((sd*.55, 0, -.83)); a /= np.linalg.norm(a)
        P = S+np.array((0, -.045, 0)); Q = P+a*.30
        dd = cap(X2, Y2, Z2, P, P+a*.09, .052, .045)
        # pala plana ensanchándose y afinándose a la punta
        t = np.clip(((X2-P[0])*a[0]+(Z2-P[2])*a[2])/.30, 0, 1)
        ex = X2-P[0]-a[0]*t*.30; ez = Z2-P[2]-a[2]*t*.30; lat = np.sqrt(ex*ex+ez*ez)
        anch = .048+.04*np.sin(np.clip(t*1.15, 0, 1)*math.pi*.85)*(1-t*.5); grueso = .020*(1-.4*t)+.004
        pala = (np.sqrt((lat/anch)**2+((Y2-P[1])/grueso)**2)-1)*grueso*.9; pala = smax(pala, t*.30-.31, .02); pala = smax(pala, -t*.30-.01, .02)
        dd = smin(dd, pala, .02)
        for k in range(5):   # uñas
            tt = (k-2)*.028; cp = Q+np.array((-a[2]*tt, 0, a[0]*tt))*sd*-1*(-1)+a*(-.045+.004*abs(k-2)*-1)
            dd = smin(dd, el(X2, Y2, Z2, tuple(cp+np.array((0, -.012, 0))), (.0125, .008, .0125)), .006)
        dd = smax(dd, -(Y2+.0), .012)
        dd = dd+ruido(dd.shape, 5, .0009, 3)
        out.append(pieza('foca_'+nom, dd, lo2a, r2, 3500, col_aleta, pivote=tuple(S)))
    return out

if __name__ == '__main__':
    ps = construye(); pickle.dump(ps, open(os.path.join(CACHE, 'foca.pkl'), 'wb'))
    escribe(ps, '/tmp/claude-0/sc/ag_fh/foca.glb')
