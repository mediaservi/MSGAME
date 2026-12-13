# VULKAN · ʻōhiʻa lehua (Metrosideros polymorpha) sobre lava: tronco retorcido (SDF), masas de follaje (SDF + ruido),
# hojas ovaladas sueltas (malla_directa) y pompones rojos con estambres. Dos variantes: ohia1 (~5 m) y ohia2 (~3 m, achaparrada).
import sys, os, pickle, math
import numpy as np
from scipy import ndimage as ndi
from fauna_lib import *

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_fauna_cache'); os.makedirs(CACHE, exist_ok=True)

def unit(v): v = np.asarray(v, np.float32); return v/max(np.linalg.norm(v), 1e-9)

def arbol(nombre, sy, sxz, seed, nram, nflor, nhoja, nbot, res=.025):
    rg = np.random.default_rng(seed)
    S = lambda p: np.array((p[0]*sxz, p[1]*sy, p[2]*sxz), np.float32)
    X, Y, Z, lo, res = grid((-2.5*sxz, -.06, -2.5*sxz), (2.5*sxz, 5.9*sy, 2.5*sxz), res)
    # ---- tronco principal retorcido
    tp = [S(p) for p in [(0, 0, 0), (.12, .7, .05), (-.07, 1.4, .17), (.17, 2.2, .0), (.06, 3.0, -.12), (-.14, 3.8, .0), (-.04, 4.5, .1)]]
    tr = tubo(X, Y, Z, tp, .21*sxz, .075*sxz, 40, .03)
    # raíces/ensanche en la base sobre la lava
    for a in np.linspace(0, 2*math.pi, 6, endpoint=False)+rg.uniform(0, 1):
        dd = np.array((math.cos(a), 0, math.sin(a)), np.float32)
        tr = smin(tr, chain(X, Y, Z, [dd*.55*sxz+(0, .02, 0), dd*.28*sxz+(0, .18*sy, 0), dd*.08+(0, .5*sy, 0)], [.045*sxz, .09*sxz, .15*sxz], .02), .08)
    stem = curva(tp, 30); cl = []    # centros de masas de follaje: (centro, radio)
    cl.append((stem[-1]+np.array((0, .12*sy, 0), np.float32), .85*sxz)); cl.append((stem[-4]+np.array((0, .1, 0), np.float32), .75*sxz))
    # ---- ramas bajas
    az0 = rg.uniform(0, 6.28)
    for i in range(nram):
        a = az0+i*(2*math.pi/nram)+rg.uniform(-.3, .3); h = [.35, .8, 1.2, 1.7, 2.3, 2.9][i % 6]
        k = int(h/4.5*29); p0 = stem[min(k, 29)]; dr = np.array((math.cos(a), 0, math.sin(a)), np.float32)
        L = (1.25+rg.uniform(-.2, .5))*sxz; up = (.6+rg.uniform(0, .6))
        q = [p0, p0+dr*L*.35+(0, .22*sy, 0), p0+dr*L*.75+(0, up*.6*sy, 0)+rg.normal(0, .05, 3), p0+dr*L*1.05+(0, up*1.5*sy+.3*sy, 0)+rg.normal(0, .08, 3)]
        r0 = (.11-.012*i)*sxz+.03
        tr = smin(tr, tubo(X, Y, Z, q, r0, .035*sxz, 22, .04), .06)
        qq = curva(q, 12)
        cl.append((qq[-1]+np.array((0, .15, 0), np.float32), (.62+rg.uniform(-.08, .12))*sxz)); cl.append((qq[-5]+rg.normal(0, .1, 3).astype(np.float32), (.5+rg.uniform(0, .1))*sxz))
        # ramita lateral
        b = qq[-4]; da = a+rg.uniform(-1, 1); db = np.array((math.cos(da), .5, math.sin(da)), np.float32)
        tr = smin(tr, tubo(X, Y, Z, [b, b+db*.3*sxz, b+db*.65*sxz+(0, .12, 0)], .035*sxz, .02*sxz, 10, .02), .03)
    # nudos, torsión y corteza gris-parda rugosa
    for _ in range(9):
        t = rg.uniform(.05, .8); p = stem[int(t*29)]; a = rg.uniform(0, 6.28)
        tr = smin(tr, el(X, Y, Z, p+np.array((math.cos(a), 0, math.sin(a)), np.float32)*.13*sxz, (.06*sxz,)*3), .03)
    AX = np.arctan2(Z-0, X-0)
    tr = tr+ruido(tr.shape, 5, .010, seed)+ruido(tr.shape, 2.2, .005, seed+1)+.006*np.sin(AX*7+Y*3.5*(1/sy)+ruido(tr.shape, 8, 2, seed+2))
    # ---- follaje: masas redondeadas con ruido
    f = None
    for c, r in cl:
        e = el(X, Y, Z, c, (r*1.15, r*.85, r*1.1)); f = e if f is None else smin(f, e, .22*sxz+.1)
    # más bolitas pequeñas en el borde para festonear
    for _ in range(int(14*sxz+10)):
        c, r = cl[rg.integers(len(cl))]; dv = unit(rg.normal(0, 1, 3)); dv[1] = abs(dv[1])*.7
        f = smin(f, el(X, Y, Z, c+dv*r*.9, (r*.38,)*3), .12)
    f = f+ruido(f.shape, 8, .06, seed+3)+ruido(f.shape, 4, .02, seed+4)
    f = smax(f, -(Y+.0), .05)
    lo = np.array(lo, np.float32)
    # ---- piezas SDF
    def col_tr(v, n, ao):
        x, y, z = v[:, 0], v[:, 1], v[:, 2]; g = ruido((len(v), 1, 1), 1, 1, 0)[:, 0, 0]*0
        a = .5+.5*np.sin(np.arctan2(z, x)*9+y*5+np.sin(y*21+x*13)*1.5)
        c = np.tile((.27, .24, .21), (len(v), 1)).astype(np.float32)
        c = mezcla(c, np.tile((.40, .38, .34), (len(v), 1)).astype(np.float32), .55*a*suave(.1, 1.2, y)) if True else c
        c = mezcla(c, np.tile((.20, .14, .11), (len(v), 1)).astype(np.float32), .5*(1-suave(.0, .45, y)))   # base oscura, más parda
        c = mezcla(c, np.tile((.36, .38, .31), (len(v), 1)).astype(np.float32), .25*suave(2.0, 4.0, y*(1/sy)))   # ramas altas más grises-verdosas (líquenes)
        return ao_c(c*.85, ao, .35)
    cuerpo = pieza(nombre+'_tronco', tr, lo, res, nbot, col_tr)
    def col_fo(v, n, ao):
        h = suave(.0, 1.0, (v[:, 1]/(5*sy)))
        c = np.tile((.045, .13, .04), (len(v), 1)).astype(np.float32)
        c = mezcla(c, np.tile((.11, .23, .06), (len(v), 1)).astype(np.float32), .6*h*(.5+.5*n[:, 1]))
        c = mezcla(c, np.tile((.20, .26, .08), (len(v), 1)).astype(np.float32), .3*suave(.2, .8, np.sin(v[:, 0]*23)*np.sin(v[:, 2]*19+v[:, 1]*7)))
        return ao_c(c, ao, .3)
    folla = pieza(nombre+'_fol', f, lo, res, int(nbot*2.0), col_fo)
    # ---- puntos sobre la superficie del follaje (y su normal) para hojas y flores
    def sup(n_, ymin=.6, sesgo=0.):
        P = []; N = []
        while len(P) < n_:
            c, r = cl[rg.integers(len(cl))]; dv = unit(rg.normal(0, 1, 3)); dv[1] += sesgo
            if dv[1] < -.35: continue
            p = (c+unit(dv)*r*1.0).astype(np.float32)
            for _ in range(8):
                q = ((p-lo)/res)[:, None]; dist = ndi.map_coordinates(f, q, order=1, mode='nearest')[0]
                gr = np.array([ndi.map_coordinates(f, q+np.eye(3)[k][:, None]*1.5, order=1, mode='nearest')[0]-ndi.map_coordinates(f, q-np.eye(3)[k][:, None]*1.5, order=1, mode='nearest')[0] for k in range(3)])
                nn = unit(gr); p = p-nn*dist
            q = ((p-lo)/res)[:, None]
            if abs(ndi.map_coordinates(f, q, order=1, mode='nearest')[0]) > .03 or p[1] < ymin*sy: continue
            P.append(p); N.append(nn)
        return np.array(P), np.array(N)
    # ---- hojas sueltas: láminas ovaladas plegadas por el nervio, de doble cara
    Vs = []; Ns = []; Cs = []; Fs = []; off = 0
    P, Nn = sup(nhoja, sesgo=.15)
    for p, nn in zip(P, Nn):
        ang = rg.uniform(0, 6.28); tg = unit(np.cross(nn, rg.normal(0, 1, 3))); tg = unit(tg*math.sin(ang)+np.cross(nn, tg)*math.cos(ang))
        d = unit(nn*.65+tg*.55+(0, -.30, 0)); L = rg.uniform(.13, .19); W = L*.5; side = unit(np.cross(d, (0, 1, 0)));
        if np.linalg.norm(side) < .1: side = np.array((1, 0, 0), np.float32)
        side = unit(side); up = unit(np.cross(side, d)); b = p-nn*.015
        m = b+d*L*.45; vs = [b, m-side*W*.5+up*.01, m+up*(-.004), m+side*W*.5+up*.01, b+d*L*.92+(0, -.018, 0)+up*.0]
        vs = np.array(vs, np.float32); cs = np.array([[.06, .16, .04], [.09, .21, .05], [.10, .23, .06], [.09, .21, .05], [.34, .42, .16]], np.float32)*(rg.uniform(.85, 1.1))
        cs[4] = np.array([.40, .48, .18]); cs[3] = cs[1]
        t = np.array([[0, 1, 2], [0, 2, 3], [1, 4, 2], [2, 4, 3]]); fn = np.cross(vs[1]-vs[0], vs[2]-vs[0]); fn = unit(fn)
        if fn@up < 0: t = t[:, ::-1]; fn = -fn
        # cara delantera
        Vs.append(vs); Ns.append(np.tile(fn, (5, 1))); Cs.append(cs); Fs.append(t+off); off += 5
        Vs.append(vs); Ns.append(np.tile(-fn, (5, 1))); Cs.append(cs*np.array([1.25, 1.2, 1.1], np.float32)); Fs.append(t[:, ::-1]+off); off += 5
    hojas = dict(nombre='h', V=np.concatenate(Vs), N=np.concatenate(Ns), C=np.concatenate([np.clip(np.concatenate(Cs), 0, .9), np.ones((off, 1), np.float32)], 1), F=np.concatenate(Fs).astype(np.int32), piv=np.zeros(3, np.float32))
    # ---- flores: pompón de estambres carmesí con puntas amarillo-naranja; capullos
    def esfera(c, r, sub=1):
        t = (1+5**.5)/2; v = np.array([(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)], np.float32); v /= np.linalg.norm(v, axis=1)[:, None]
        f_ = np.array([(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)], np.int32)
        return v*np.array(r, np.float32)+c, f_
    Vf = []; Nf = []; Cf = []; Ff = []; of = 0
    def anade(V, F, N, C):
        nonlocal of
        Vf.append(V); Nf.append(N); Cf.append(C); Ff.append(F+of); of += len(V)
    def proy(p):
        for _ in range(8):
            q = ((p-lo)/res)[:, None]; dist = ndi.map_coordinates(f, q, order=1, mode='nearest')[0]
            gr = np.array([ndi.map_coordinates(f, q+np.eye(3)[k][:, None]*1.5, order=1, mode='nearest')[0]-ndi.map_coordinates(f, q-np.eye(3)[k][:, None]*1.5, order=1, mode='nearest')[0] for k in range(3)])
            nn = unit(gr); p = p-nn*dist
        return p.astype(np.float32), nn
    G, Gn = sup(max(nflor//7, 6), ymin=1.2, sesgo=.5); P = []; Nn = []
    for g, gn in zip(G, Gn):
        for _ in range(7):
            o = rg.normal(0, .11, 3).astype(np.float32); p, nn = proy(g+o-gn*(o@gn))
            if p[1] > .9*sy: P.append(p); Nn.append(nn)
    fib = lambda m: np.array([(math.cos(2.39996*i)*math.sqrt(1-((i+.5)/m*2-1)**2), (i+.5)/m*2-1, math.sin(2.39996*i)*math.sqrt(1-((i+.5)/m*2-1)**2)) for i in range(m)], np.float32)
    for p, nn in zip(P, Nn):
        R = rg.uniform(.046, .054); c = p+nn*R*.9; s = rg.uniform(0, 6.28)
        # semiesfera exterior: solo estambres en el hemisferio que mira fuera
        V, F = esfera(c, (R*.55,)*3); anade(V, F, unit_rows(V-c), np.tile((.62, .03, .04), (len(V), 1)).astype(np.float32))
        D = fib(24); D = D[(D@nn) > -.35]
        for dv in D:
            dv = unit(dv+rng_n(rg)*.12); tip = c+dv*R; b = c+dv*R*.52; w = R*.12
            e1 = unit(np.cross(dv, (0, 1, .3))); e2 = np.cross(dv, e1); vs = np.array([b+e1*w, b-e1*w*.5+e2*w*.87, b-e1*w*.5-e2*w*.87, tip], np.float32)
            nn_ = unit_rows(vs-c); cc = np.array([[.70, .03, .05]]*3+[[.88, .52, .10]], np.float32)*np.array([1, 1, 1], np.float32)
            cc[:3] = [(.60, .02, .04), (.72, .04, .05), (.62, .03, .05)]; cc[3] = (.88, .55, .12)
            anade(vs, np.array([[0, 1, 3], [1, 2, 3], [2, 0, 3]], np.int32), nn_, cc)
        # sépalo/cáliz verdoso en la base
    P, Nn = sup(int(nflor*.5), ymin=.9, sesgo=.3)
    for p, nn in zip(P, Nn):    # capullos rojos: ovoides en la superficie
        r = rg.uniform(.012, .018); c = p+nn*r*1.0; V, F = esfera(c, (r, r*1.3, r)); 
        anade(V, F, unit_rows(V-c), np.tile((.58, .05, .04), (len(V), 1)).astype(np.float32)*np.array([1.0, 1.0, 1.0], np.float32)+np.array([0, 0, 0], np.float32))
    flores = dict(nombre='f', V=np.concatenate(Vf).astype(np.float32), N=np.concatenate(Nf).astype(np.float32), C=np.concatenate([np.clip(np.concatenate(Cf), 0, .9), np.ones((of, 1), np.float32)], 1), F=np.concatenate(Ff).astype(np.int32), piv=np.zeros(3, np.float32))
    nodo = une(nombre, [cuerpo, folla, hojas, flores])
    print(nombre, 'caras', len(nodo['F']), 'alto', nodo['V'][:, 1].max().round(2), 'ancho', np.ptp(nodo['V'][:, 0]).round(2), np.ptp(nodo['V'][:, 2]).round(2))
    return [nodo]

def unit_rows(v): return (v/np.maximum(np.linalg.norm(v, axis=1), 1e-9)[:, None]).astype(np.float32)
def rng_n(rg): return rg.normal(0, 1, 3).astype(np.float32)

def construye():
    return arbol('ohia1', .90, 1.0, 11, 6, 130, 420, 4500)+arbol('ohia2', .52, .78, 29, 5, 84, 280, 3200)

if __name__ == '__main__':
    todo = construye()
    for p in todo: pickle.dump([p], open(os.path.join(CACHE, p['nombre']+'.pkl'), 'wb'))
    if len(sys.argv) > 1: print(escribe(todo, sys.argv[1]), 'bytes')
