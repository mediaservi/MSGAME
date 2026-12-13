# VULKAN · fauna: araña de cara feliz (Theridion grallator) AMPLIADA (abdomen ~7 cm, envergadura ~25 cm) sobre una hoja verde.
# Nodos: arana (apoya las puntas de las patas en y=0, mira a +z, cara pintada en el dorso del abdomen mirando a +z/arriba) y hoja_verde (malla directa;
# su superficie en el centro está a y = HOJA_Y: colocar la araña con una traslación y = HOJA_Y sobre la hoja).
import sys, os, pickle, math
import numpy as np
from fauna_lib import *

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_fauna_cache'); os.makedirs(CACHE, exist_ok=True)
HOJA_Y = 0.075
TH = .30                                            # inclinación del abdomen (la cara mira un poco hacia delante)
A_C = np.array((0, .066, -.040), np.float32)       # centro del abdomen
C_C = np.array((0, .050, .030), np.float32)        # centro del cefalotórax
E_UP = np.array((0, math.cos(TH), math.sin(TH)), np.float32)    # normal "arriba" de la cara
E_F = np.array((0, -math.sin(TH), math.cos(TH)), np.float32)    # hacia la boca (delante)

def patas():
    """Devuelve lista de (pts, radios) de las 8 patas."""
    L = []; r = np.random.default_rng(5)
    for sd in (-1, 1):
        for i, (yaw, R, zb) in enumerate(((34, .126, .016), (76, .121, .008), (112, .119, -.002), (150, .125, -.012))):
            yw = math.radians(yaw+r.uniform(-4, 4)); R = R*r.uniform(.96, 1.04)
            dr = np.array((sd*math.sin(yw), 0, math.cos(yw)), np.float32); B = np.array((sd*.010, .047, .030+zb), np.float32)
            def P(f, y, lat=0): 
                q = B+dr*R*f; q = q+np.array((-dr[2], 0, dr[0]), np.float32)*lat*sd*0+np.array((dr[2]*lat, 0, -dr[0]*lat), np.float32); q[1] = y; return q
            pts = [B, P(.20, .075), P(.42, .112, .004), P(.66, .126, .008), P(.86, .060, .004), P(1.0, .0014, 0)]
            rad = [.0050, .0036, .0030, .0026, .0019, .0013]
            L.append((pts, rad))
    return L

def cuerpo():
    res = .0009; X, Y, Z, lo, res = grid((-.150, -.004, -.140), (.150, .125, .165), res)
    d = el(X, Y, Z, tuple(C_C), (.0165, .0145, .0215), (0, 0, 0))
    d = smin(d, el(X, Y, Z, tuple(C_C+(0, .006, -.006)), (.0135, .0125, .016)), .006)          # parte elevada del cefalotórax
    d = smin(d, cap(X, Y, Z, (0, .052, .012), (0, .058, -.012), .0065, .0060), .004)          # pedicelo
    # ojos (8) y piezas bucales
    cs = []
    for sd in (-1, 1):
        for ph, ps, rr in ((9, 28, .0030), (27, 32, .0027), (11, 6, .0028), (30, 2, .0024)):
            a = math.radians(ph); b = math.radians(ps); p = C_C+np.array((sd*math.sin(a)*math.cos(b)*.0155, math.sin(b)*.0165, math.cos(a)*math.cos(b)*.0212), np.float32)+np.array((0, .002, 0), np.float32)
            cs.append((p, rr)); d = smin(d, np.sqrt((X-p[0])**2+(Y-p[1])**2+(Z-p[2])**2)-rr, .0015)
        d = smin(d, cap(X, Y, Z, (sd*.0060, .047, .048), (sd*.0072, .038, .064), .0036, .0028), .003)     # pedipalpos
        d = smin(d, cap(X, Y, Z, (sd*.0036, .046, .050), (sd*.0042, .036, .056), .0036, .0030), .003)     # quelíceros
    # patas
    jn = []
    for pts, rad in patas():
        pa = np.array(pts); lo_i = np.maximum(((pa.min(0)-.008-lo)/res).astype(int), 0); hi_i = np.minimum(((pa.max(0)+.008-lo)/res).astype(int)+1, np.array(d.shape))
        sl = tuple(slice(int(a), int(b)) for a, b in zip(lo_i, hi_i))
        dl = chain(X[sl], Y[sl], Z[sl], pts, rad, .002)
        for k in range(1, len(pts)-1): dl = smin(dl, np.sqrt((X[sl]-pts[k][0])**2+(Y[sl]-pts[k][1])**2+(Z[sl]-pts[k][2])**2)-rad[k]*1.22, .0015)   # articulaciones algo más gruesas
        d[sl] = smin(d[sl], dl, .004); jn += [p for p in pts[1:5]]
    JN = np.array(jn, np.float32); EY = np.array([c[0] for c in cs], np.float32)
    def col(v, n, ao):
        x, y, z = v[:, 0], v[:, 1], v[:, 2]; N = len(v)
        amar = np.array((.86, .74, .20), np.float32); nar = np.array((.82, .50, .10), np.float32)
        c = np.tile(amar, (N, 1))
        # cefalotórax algo más oscuro y anaranjado en el dorso
        cef = np.sqrt(((x-C_C[0])/.019)**2+((y-C_C[1])/.021)**2+((z-C_C[2])/.026)**2)
        c = mezcla(c, np.tile((.84, .60, .14), (N, 1)), suave(1.0, .55, cef)*.55)
        # patas: amarillo pálido con anillos en las articulaciones
        pata = suave(.012, .030, np.abs(x)+np.maximum(z-.065, 0)*0+np.maximum(-z-.0, 0)*0)*0
        dj = np.sqrt(((v[:, None, :]-JN[None, :, :])**2).sum(2)).min(1)
        enpata = ((np.abs(x) > .022) | (y < .036)).astype(np.float32)*suave(.012, .026, np.sqrt((x)**2+(z-.025)**2))
        c = mezcla(c, np.tile((.90, .80, .32), (N, 1)), enpata*.8)
        c = mezcla(c, np.tile(nar, (N, 1)), suave(.0085, .003, dj)*enpata*.85)
        c = mezcla(c, np.tile((.62, .40, .08), (N, 1)), suave(.0038, .0015, dj)*enpata*.8)
        c = mezcla(c, np.tile((.62, .46, .12), (N, 1)), suave(.006, .0, -y+.0045)*enpata*.7)      # punta del tarso oscura
        # ojos negros
        de = np.sqrt(((v[:, None, :]-EY[None, :, :])**2).sum(2)).min(1)
        c = mezcla(c, np.tile((.03, .03, .03), (N, 1)), suave(.0033, .0021, de))
        return ao_c(np.minimum(c, .9), ao, .6)
    return pieza('arana_cuerpo', d, lo, res, 7500, col)

def abdomen():
    res = .0007; X, Y, Z, lo, res = grid((-.045, .020, -.090), (.045, .115, .012), res)
    d = el(X, Y, Z, tuple(A_C), (.0335, .0345, .0360), (-TH, 0, 0))
    d = smin(d, el(X, Y, Z, tuple(A_C+(0, -.012, .028)), (.016, .017, .014)), .012)          # base frontal del abdomen
    # relieve suave de la cara: ojos ligeramente abultados y surco de la sonrisa
    def face(a, b): return a, b
    p = np.stack([X-A_C[0], Y-A_C[1], Z-A_C[2]], 0); a = p[0]; b = p[1]*E_F[1]+p[2]*E_F[2]; h = p[1]*E_UP[1]+p[2]*E_UP[2]
    arriba = suave(.45, .8, h/.0345)
    for sd in (-1, 1):
        q = np.sqrt((a-sd*.0155)**2+(b+.0105)**2)
        d = d-.0011*suave(.0085, .006, q)*arriba
    t = np.linspace(-math.radians(58), math.radians(58), 60); SA = .025*np.sin(t); SB = -.0125+.025*np.cos(t)
    dm = np.min([np.sqrt((a-SA[k])**2+(b-SB[k])**2) for k in range(0, 60, 3)], 0)
    d = d+.0013*suave(.0030, .0016, dm)*arriba
    d = d+ruido(d.shape, 8, .0002, 4)
    def col(v, n, ao):
        N = len(v); p = v-A_C; a = p[:, 0]; b = p@E_F; h = p@E_UP; rr = np.linalg.norm(p, axis=1)
        base = np.array((.80, .76, .42), np.float32)
        c = np.tile(base, (N, 1))
        # translúcido: centro más blanco-amarillento, borde y vientre algo más amarillos; matiz verdoso hacia atrás
        c = mezcla(c, np.tile((.82, .80, .58), (N, 1)), suave(.1, .9, h/.035)*.5)
        c = mezcla(c, np.tile((.82, .78, .28), (N, 1)), suave(.55, 1.0, np.abs(a)/.034)*.35+suave(.0, -.8, h/.035)*.35)
        c = mezcla(c, np.tile((.74, .78, .38), (N, 1)), suave(-.01, -.05, p[:, 2])*.35)
        # motitas finas anaranjadas dispersas
        mo = np.sin(p[:, 0]*340)*np.sin(p[:, 2]*300+1)*np.sin(p[:, 1]*310+2); c = mezcla(c, np.tile((.84, .62, .24), (N, 1)), suave(.5, .9, mo)*.35)
        cara = suave(.30, .6, h/.0345)
        rojo = np.array((.80, .10, .06), np.float32); negro = np.array((.05, .04, .04), np.float32)
        for sd in (-1, 1):
            q = np.sqrt((a-sd*.0155)**2+(b+.0105)**2)
            c = mezcla(c, np.tile((.22, .03, .03), (N, 1)), suave(.0092, .0078, q)*cara)
            c = mezcla(c, np.tile(rojo, (N, 1)), suave(.0076, .0064, q)*cara)
            c = mezcla(c, np.tile(negro, (N, 1)), suave(.0030, .0020, q)*cara)
        dm = np.min([np.sqrt((a-SA[k])**2+(b-SB[k])**2) for k in range(60)], 0)
        c = mezcla(c, np.tile((.22, .03, .03), (N, 1)), suave(.0036, .0027, dm)*cara)
        c = mezcla(c, np.tile(rojo, (N, 1)), suave(.0022, .0014, dm)*cara)
        # manchas rojas laterales
        for sd in (-1, 1):
            q = np.sqrt((a-sd*.030)**2+(b-.006)**2+(h-.012)**2); c = mezcla(c, np.tile((.78, .30, .10), (N, 1)), suave(.0055, .003, q)*.8)
        return ao_c(np.minimum(c, .9), ao, .72)
    return pieza('arana_abdomen', d, lo, res, 12500, col)

def hoja():
    nu, nv = 92, 20; L = .45; H = HOJA_Y
    t = np.linspace(0, 1, nu)[:, None]; s = np.linspace(-1, 1, nv)[None, :]
    hw = np.maximum(.17*np.clip(np.sin(np.pi*np.clip(t, 0, 1)**.75), 0, 1)**.8, .004)
    x = s*hw; z = (t-.5)*L+0*s
    r = np.sqrt(x**2+z**2); arq = ((t-.5)/.5)**2
    y = H-.050*np.clip((r-.15)/.1, 0, 2.5)**2-.022*suave(.10, .17, r)*s**2+.004*np.sin(t*11*np.pi+s*2)*np.abs(s)**3*suave(.12, .2, r)
    y = y-.0016*np.exp(-(x/.0045)**2)*(t < .97)*suave(.10, .16, np.abs(z))                  # surco de la nervadura central (no en el centro)
    x = x+0*y; z = z+0*y
    T = np.stack([x, y, z], -1).reshape(-1, 3); th = .0038
    Bm = T-np.array((0, th, 0))
    nT = len(T); V = np.concatenate([T, Bm]); F = []
    idx = lambda i, j: i*nv+j
    for i in range(nu-1):
        for j in range(nv-1):
            a, b, c_, d_ = idx(i, j), idx(i, j+1), idx(i+1, j+1), idx(i+1, j)
            F += [(a, b, c_), (a, c_, d_)]
    F = np.array(F); tf = V[F[:, 1]]-V[F[:, 0]]; nn = np.cross(tf, V[F[:, 2]]-V[F[:, 0]])
    if nn[:, 1].mean() < 0: F = F[:, ::-1]
    Fb = F[:, ::-1]+nT
    loop = [idx(i, nv-1) for i in range(nu)]+[idx(nu-1, j) for j in range(nv-2, -1, -1)]+[idx(i, 0) for i in range(nu-2, -1, -1)]+[idx(0, j) for j in range(1, nv-1)]
    R = []
    for k in range(len(loop)):
        p, q = loop[k], loop[(k+1) % len(loop)]
        for tri in ((p, q, q+nT), (p, q+nT, p+nT)):
            tri = np.array(tri); cen = V[tri].mean(0); ce = cen.copy(); ce[1] = 0
            ct = np.array((0, 0, cen[2])); ct = ct if abs(cen[0]) < .003 else np.array((0, 0, cen[2]))
            out = np.array((cen[0], 0, cen[2]-0))
            out = np.array((cen[0], 0, 0)) if abs(cen[0]) > .004 else np.array((0, 0, np.sign(cen[2])))
            fn = np.cross(V[tri[1]]-V[tri[0]], V[tri[2]]-V[tri[0]])
            R.append(tri if fn@out >= 0 else tri[::-1])
    Fall = np.concatenate([F, Fb, np.array(R)])
    # pecíolo: un tallo corto que baja desde la base
    sp = curva([(0, H-.028, -.222), (0, H-.040, -.255), (0, H-.052, -.290), (0, H-.062, -.320)], 10); ns = 8; SV = []; SF = []
    for k, c in enumerate(sp):
        rad = .0045-.0018*k/9
        for m in range(ns):
            ang = 2*math.pi*m/ns; SV.append((c[0]+rad*math.cos(ang), c[1]+rad*math.sin(ang), c[2]))
    for k in range(9):
        for m in range(ns):
            a, b = k*ns+m, k*ns+(m+1) % ns; SF += [(a, b, b+ns), (a, b+ns, a+ns)]
    SV = np.array(SV, np.float32); SF = np.array(SF)+len(V); fn = np.cross(SV[SF[:, 1]-len(V)]-SV[SF[:, 0]-len(V)], SV[SF[:, 2]-len(V)]-SV[SF[:, 0]-len(V)])
    cen = SV[SF[:, 0]-len(V)]; cc_ = sp[np.minimum((SF[:, 0]-len(V))//ns, 9)]
    flip = ((fn*(cen-cc_)).sum(1) < 0); SF[flip] = SF[flip][:, ::-1]
    V = np.concatenate([V, SV]); Fall = np.concatenate([Fall, SF])
    def col(v, n):
        N = len(v); x, y, z = v[:, 0], v[:, 1], v[:, 2]; tt = np.clip((z+.225)/L, 0, 1); hwv = np.maximum(.17*np.clip(np.sin(np.pi*tt**.75), 0, 1)**.8, .004); ss = np.clip(np.abs(x)/hwv, 0, 1)
        arriba = suave(-.1, .3, n[:, 1])
        c = np.tile((.12, .38, .09), (N, 1)).astype(np.float32)
        c = mezcla(c, np.tile((.10, .34, .07), (N, 1)), suave(.45, 1.0, ss)*.7)                   # bordes algo más oscuros
        c = mezcla(c, np.tile((.22, .55, .12), (N, 1)), (.5+.5*np.sin(z*37+x*21))*.2*arriba)
        # nervios laterales
        ph = np.abs(np.sin(np.pi*(z*30-np.abs(x)*34+.3))); nerv = suave(.22, .06, ph)*suave(.02, .04, np.abs(x)/1.0)*suave(1.0, .85, ss)
        c = mezcla(c, np.tile((.40, .66, .20), (N, 1)), nerv*.45)
        # nervadura central
        mid = suave(.0065*(1-.55*tt)+.0015, .0035*(1-.55*tt), np.abs(x))
        c = mezcla(c, np.tile((.58, .76, .28), (N, 1)), mid)
        # punta y borde con tono seco amarillento
        c = mezcla(c, np.tile((.45, .48, .10), (N, 1)), suave(.88, 1.0, ss)*.35+suave(.9, 1.0, tt)*.4)
        # manchitas
        mo = np.sin(x*90+z*40)*np.sin(z*77-x*50+1.3); c = mezcla(c, np.tile((.34, .44, .09), (N, 1)), suave(.7, .95, mo)*.5)
        c = mezcla(c, np.tile((.30, .56, .18), (N, 1)), (1-arriba)*.8)                              # envés más claro
        stem = (y < H-.040)&(z < -.21); c = mezcla(c, np.tile((.30, .46, .12), (N, 1)), stem*1.0)
        return c*.72
    return malla_directa('hoja_verde', V, Fall, col)

def construye():
    ps = [cuerpo(), abdomen()]
    ar = une('arana', ps)
    return [ar, hoja()]

if __name__ == '__main__':
    ps = construye()
    pickle.dump(ps, open(os.path.join(CACHE, 'arana.pkl'), 'wb'))
    os.makedirs('/tmp/claude-0/sc/arana', exist_ok=True)
    print(escribe(ps, '/tmp/claude-0/sc/arana/f.glb')/1e6, 'MB', sum(len(p['F']) for p in ps), 'caras')
    for p in ps: print(p['nombre'], p['V'].min(0).round(3), p['V'].max(0).round(3), 'piv', p['piv'])
