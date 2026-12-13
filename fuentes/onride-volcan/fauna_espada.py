# VULKAN · espada de plata (Argyroxiphium sandwicense): roseta de ~70 hojas plateadas en V (malla_directa) y tallo floral
# rígido (SDF) con panícula de cabezuelas tipo margarita (disco granate y pétalos amarillo-rojizos). Nodo único «espada».
import sys, os, pickle, math
import numpy as np
from fauna_lib import *

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_fauna_cache'); os.makedirs(CACHE, exist_ok=True)
def unit(v): v = np.asarray(v, np.float32); return v/max(np.linalg.norm(v), 1e-9)

def construye():
    rg = np.random.default_rng(5)
    # ---- roseta: hojas lanceoladas en V, curvadas hacia fuera, punta fina
    Vs = []; Ns = []; Cs = []; Fs = []; off = 0
    NH = 70; ga = 2.39996
    for i in range(NH):
        u = i/(NH-1)                                  # 0 = hoja externa baja, 1 = hoja interna erguida
        a = i*ga+rg.normal(0, .04)
        elev = math.radians(78-u*62+rg.normal(0, 3))   # ángulo con la horizontal... (interiores casi verticales)
        elev = math.radians(26+u*58+rg.normal(0, 3))
        L = (.60-.06*u)*rg.uniform(.93, 1.05); W = .030*(1.0-.25*u)*rg.uniform(.9, 1.1)
        ca, sa = math.cos(a), math.sin(a); rad = np.array((sa, 0, ca), np.float32)         # dirección horizontal de la hoja
        base = np.array((0, .035+.02*u, 0), np.float32)+rad*.025
        NS = 9; V = []; C = []; Nn = []
        # línea media: sube en ángulo elev y se va doblando hacia fuera (la gravedad la arquea)
        pos = base.copy(); th = elev; pts = []; ds = L/(NS-1)
        for s in range(NS):
            pts.append(pos.copy()); t = s/(NS-1)
            th -= ds*(.7+1.2*(1-u)*t)*(0.5+t)*0.9
            pos = pos+(rad*math.cos(th)+np.array((0, math.sin(th), 0)))*ds
        pts = np.array(pts, np.float32)
        for s in range(NS):
            t = s/(NS-1); tg = unit(pts[min(s+1, NS-1)]-pts[max(s-1, 0)]); sd = unit(np.cross(tg, (0, 1, 0)));
            if abs(tg[1]) > .98: sd = np.array((sa, 0, ca), np.float32)
            sd = unit(np.cross(rad, (0, 1, 0)))     # el ancho siempre tangente a la roseta
            ar = unit(np.cross(sd, tg))               # hacia arriba de la hoja
            w = W*(math.sin(math.pi*min(1, t*.95+.05)**0.7)*.85+.15)*(1-t**6)*(1 if t < .98 else 0)
            w = W*(1-abs(2*t-.55)**1.6*1.05) if t < .55 else W*(1-((t-.55)/.45)**1.35)
            w = max(w, 0.0015)
            fold = w*.55                                  # sección en V: bordes levantados respecto al nervio
            V += [pts[s]-sd*w+ar*fold*(1-t*.5), pts[s]+ar*.0, pts[s]+sd*w+ar*fold*(1-t*.5)]
            Nn += [ar]*3
        V = np.array(V, np.float32)
        t_ = np.linspace(0, 1, NS)
        F = []
        for s in range(NS-1):
            a0, b0, c0 = s*3, s*3+1, s*3+2; a1, b1, c1 = a0+3, b0+3, c0+3
            F += [(a0, a1, b0), (b0, a1, b1), (b0, b1, c0), (c0, b1, c1)]
        F = np.array(F, np.int32)
        # color: casi blanco plateado, base verde azulada, algo de sombra interior
        cc = np.zeros((len(V), 3), np.float32)
        for s in range(NS):
            t = s/(NS-1); base_c = np.array((.60, .65, .62)); verde = np.array((.34, .50, .42)); c = base_c*(1-suave(0, .35, t))*0+base_c
            c = verde*(1-suave(.0, .32, t))+base_c*suave(0, .32, t); c = c*(0.80+.12*t)*(0.9+.1*rg.random())
            c = c*(.72+.28*u)                                # hojas externas más sombreadas por AO
            cc[s*3:s*3+3] = c; cc[s*3+1] *= .80; cc[s*3] *= .93
        # normales de cara: calculadas
        t3 = V[F]; fn = np.cross(t3[:, 1]-t3[:, 0], t3[:, 2]-t3[:, 0]); fn = fn/np.maximum(np.linalg.norm(fn, axis=1), 1e-9)[:, None]
        if (fn.mean(0)@np.array(Nn).mean(0)) < 0: F = F[:, ::-1]
        N1 = np.array(Nn, np.float32)
        # dos caras: anverso (nervio hundido: normal inclinada hacia el centro) y reverso
        for sgn in (1, -1):
            n_ = N1.copy()
            for s in range(NS):
                sdv = unit(np.cross(rad, (0, 1, 0)))
                n_[s*3] = unit(N1[s*3]+sdv*.5); n_[s*3+2] = unit(N1[s*3+2]-sdv*.5)
            Vs.append(V); Ns.append(n_*sgn); Cs.append(cc if sgn > 0 else cc*np.array([.95, .98, .95])); Fs.append((F if sgn > 0 else F[:, ::-1])+off); off += len(V)
    hojas = dict(nombre='h', V=np.concatenate(Vs), N=np.concatenate(Ns), C=np.concatenate([np.clip(np.concatenate(Cs), 0, .9), np.ones((off, 1), np.float32)], 1), F=np.concatenate(Fs).astype(np.int32), piv=np.zeros(3, np.float32))
    # ---- tallo floral: SDF rígido con ramitas de la panícula
    res = .006; X, Y, Z, lo, res = grid((-.26, .0, -.26), (.26, 1.62, .26), res)
    d = cap(X, Y, Z, (0, .02, 0), (0, 1.12, 0), .020, .014); d = smin(d, cap(X, Y, Z, (0, 1.12, 0), (0, 1.42, 0), .014, .008), .01)
    d = smin(d, el(X, Y, Z, (0, .05, 0), (.045, .06, .045)), .02)
    heads = []
    ys = np.linspace(.62, 1.40, 26)
    for k, y0 in enumerate(ys):
        a = k*ga+rg.normal(0, .1); t = (y0-.6)/.8; dr = np.array((math.cos(a), 0, math.sin(a)), np.float32)
        Lr = (.17*(1-t)+.04)*rg.uniform(.8, 1.1)
        p0 = np.array((0, y0, 0), np.float32); p1 = p0+dr*Lr*.5+(0, .045, 0); p2 = p0+dr*Lr+(0, .09+.05*t, 0)
        d = smin(d, tubo(X, Y, Z, [p0, p1, p2], .0085, .0045, 8, .004), .006)
        heads.append((p2, unit(dr*.7+(0, 1, 0)), rg.uniform(.85, 1.15)))
    heads.append((np.array((0, 1.43, 0), np.float32), np.array((0, 1, 0), np.float32), 1.1))
    for h in range(3):
        a = h*2.1; p = np.array((math.cos(a)*.03, 1.36+h*.01, math.sin(a)*.03), np.float32); heads.append((p+(0, .03, 0), unit((math.cos(a)*.6, 1, math.sin(a)*.6)), .9))
    # pedúnculos cortos de las cabezuelas ya incluidos; tallo con escamas: relieve ligero
    d = d+ruido(d.shape, 3, .0012, 4)
    def col_t(v, n, ao):
        c = np.tile((.55, .60, .45), (len(v), 1)).astype(np.float32); c = mezcla(c, np.tile((.46, .30, .25), (len(v), 1)).astype(np.float32), suave(.55, 1.2, v[:, 1])*.6)
        return ao_c(c*.9, ao, .5)
    tallo = pieza('t', d, lo, res, 5500, col_t)
    # ---- cabezuelas: disco granate + pétalos (rayos) amarillo-rojizos
    Vf = []; Nf = []; Cf = []; Ff = []; of = 0
    for p, ax, sc in heads:
        ax = unit(ax); e1 = unit(np.cross(ax, (0.3, 1, 0.2))); e2 = np.cross(ax, e1); Rd = .0095*sc; Rp = .0165*sc
        # disco: cúpula de 2 anillos
        nr = 10; ang = np.arange(nr)*2*math.pi/nr
        ring = lambda r, h: np.array([p+ax*h+(e1*math.cos(a_)+e2*math.sin(a_))*r for a_ in ang], np.float32)
        r0 = ring(Rd, 0); r1 = ring(Rd*.75, Rd*.55); top = (p+ax*Rd*.8)[None]
        V = np.concatenate([r0, r1, top]); F = []
        for j in range(nr):
            j2 = (j+1) % nr; F += [(j, j2, nr+j), (j2, nr+j2, nr+j), (nr+j, nr+j2, 2*nr)]
        F = np.array(F, np.int32); N = unit_r(V-(p-ax*Rd*.3)); C = np.tile((.40, .05, .13), (len(V), 1)).astype(np.float32); C[:nr] = (.30, .03, .09)
        Vf.append(V); Nf.append(N); Cf.append(C); Ff.append(F+of); of += len(V)
        npt = 14; jj = rg.uniform(0, 6.28)
        for j in range(npt):
            a_ = jj+j*2*math.pi/npt; dv = e1*math.cos(a_)+e2*math.sin(a_); sdv = np.cross(ax, dv); wd = .0036*sc
            b = p+dv*Rd*.8; t_ = p+dv*(Rd+Rp)+ax*Rp*.12; m1 = p+dv*(Rd+Rp*.55)+ax*Rp*.1
            V = np.array([b-sdv*wd*.7, b+sdv*wd*.7, m1-sdv*wd, m1+sdv*wd, t_], np.float32)
            F = np.array([(0, 2, 1), (1, 2, 3), (2, 4, 3)], np.int32); nrm = np.tile(ax, (5, 1)).astype(np.float32)
            C = np.array([(.62, .30, .10), (.62, .30, .10), (.86, .52, .12), (.86, .52, .12), (.88, .42, .10)], np.float32)
            for sg in (1, -1):
                Vf.append(V); Nf.append(nrm*sg); Cf.append(C if sg > 0 else C*.9); Ff.append((F if sg > 0 else F[:, ::-1])+of); of += 5
    flores = dict(nombre='f', V=np.concatenate(Vf).astype(np.float32), N=np.concatenate(Nf).astype(np.float32), C=np.concatenate([np.clip(np.concatenate(Cf), 0, .9), np.ones((of, 1), np.float32)], 1), F=np.concatenate(Ff).astype(np.int32), piv=np.zeros(3, np.float32))
    nodo =une('espada', [hojas, tallo, flores])
    V = nodo['V']; print('espada caras', len(nodo['F']), 'alto', V[:, 1].max().round(2), 'radio roseta', np.hypot(V[:, 0], V[:, 2])[V[:, 1] < .5].max().round(2))
    return [nodo]

def unit_r(v): return (v/np.maximum(np.linalg.norm(v, axis=1), 1e-9)[:, None]).astype(np.float32)

if __name__ == '__main__':
    todo = construye()
    for p in todo: pickle.dump([p], open(os.path.join(CACHE, p['nombre']+'.pkl'), 'wb'))
    if len(sys.argv) > 1: print(escribe(todo, sys.argv[1]), 'bytes')
