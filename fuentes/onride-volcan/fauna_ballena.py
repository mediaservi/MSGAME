# VULKAN · fauna: ballena jorobada (Megaptera novaeangliae), 14 m. Mira a +z, vientre apoyado en y=0.
# Nodos: ballena (cuerpo), ballena_aletaI / ballena_aletaD (pivote en el hombro), ballena_cola (pivote en el pedúnculo).
import sys, os, pickle, math
import numpy as np
from scipy.interpolate import PchipInterpolator
from fauna_lib import *

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_fauna_cache'); os.makedirs(CACHE, exist_ok=True)

# ---- perfil del cuerpo (z, semianchura w, semialtura h, fondo b) ----
ZS = [7.00, 6.93, 6.80, 6.55, 6.20, 5.60, 4.80, 3.80, 2.60, 1.20, 0.0, -1.2, -2.4, -3.5, -4.5, -5.3, -5.9, -6.3]
WS = [0.00, 0.20, 0.38, 0.62, 0.84, 1.00, 1.12, 1.22, 1.30, 1.32, 1.28, 1.12, 0.90, 0.68, 0.45, 0.27, 0.17, 0.10]
HS = [0.00, 0.10, 0.17, 0.30, 0.46, 0.66, 0.92, 1.12, 1.28, 1.34, 1.34, 1.26, 1.10, 0.90, 0.68, 0.46, 0.34, 0.24]
BS = [0.82, 0.78, 0.68, 0.52, 0.38, 0.20, 0.07, 0.01, 0.0, 0.0, 0.0, 0.04, 0.16, 0.38, 0.70, 1.02, 1.20, 1.30]
_zs = np.array(ZS)[::-1]
fw = PchipInterpolator(_zs, np.array(WS)[::-1]); fh = PchipInterpolator(_zs, np.array(HS)[::-1]); fb = PchipInterpolator(_zs, np.array(BS)[::-1])
ZTAIL = -5.9                      # corte cuerpo / cola
PIVC = (0.0, float(fb(ZTAIL)+fh(ZTAIL)), ZTAIL)
def ymouth(z):
    f = np.interp(z, [4.2, 4.9, 5.8, 6.7], [.30, .42, .56, .64]); return fb(z)+2*fh(z)*f
def lat(z): return np.clip(z, -6.3, 7.0)

def seccion(X, Y, Z, p=2.35):
    z1 = Z[0, 0, :]; zc = lat(z1)
    w = fw(zc).astype(np.float32)[None, None, :]+1e-3; h = fh(zc).astype(np.float32)[None, None, :]+1e-3; b = fb(zc).astype(np.float32)[None, None, :]
    cy = b+h
    s = ((np.abs(X)/w)**p+(np.abs(Y-cy)/h)**p)**(1/p)
    return (s-1)*np.minimum(w, h)*1.0, w, h, b, cy

def tuberculos():
    r = np.random.default_rng(11); T = []
    for ang, z0, z1, dz, rad in ((0, 5.2, 6.75, .42, .085), (28, 5.1, 6.6, .38, .08), (-28, 5.1, 6.6, .38, .08), (58, 4.9, 6.4, .42, .075), (-58, 4.9, 6.4, .42, .075),
                                 (88, 5.2, 6.2, .5, .07), (-88, 5.2, 6.2, .5, .07), (122, 5.6, 6.6, .55, .08), (-122, 5.6, 6.6, .55, .08)):
        z = z0
        while z < z1:
            zz = z+r.uniform(-.07, .07); a = math.radians(ang+r.uniform(-5, 5)); w = float(fw(zz)); h = float(fh(zz)); cy = float(fb(zz))+h
            T.append((w*math.sin(a)*1.0, cy+h*math.cos(a)*1.0, zz, rad*r.uniform(.8, 1.25))); z += dz*r.uniform(.8, 1.2)
    return T

def cuerpo():
    res = .03; X, Y, Z, lo, res = grid((-1.65, -.05, -6.35), (1.65, 3.15, 7.15), res)
    d, w, h, b, cy = seccion(X, Y, Z); z1 = Z[0, 0, :]
    d = np.maximum(d, Z-7.0)
    # corte limpio en el pedúnculo (la cola es otra pieza que sigue la misma sección)
    d = np.maximum(d, ZTAIL-Z-(-0.0)+.0)*1.0 if False else d
    d = np.maximum(d, (ZTAIL-.0)-Z)                # sólido solo hasta z = ZTAIL
    # joroba dorsal + aleta dorsal pequeña
    top = lambda z: float(fb(z)+2*fh(z))
    d = smin(d, el(X, Y, Z, (0, top(-2.7)-.04, -2.7), (.30, .30, 1.0), (0, 0, 0)), .30)
    d = smin(d, el(X, Y, Z, (0, top(-2.95)+.14, -3.0), (.075, .36, .46), (.45, 0, 0)), .12)
    # cresta dorsal del pedúnculo con nudos
    d = smin(d, cap(X, Y, Z, (0, top(-3.6)+.0, -3.6), (0, top(-5.8)+.02, -5.8), .13, .05), .14)
    for k in range(6):
        zz = -3.9-k*.34; d = smin(d, el(X, Y, Z, (0, top(zz)+.04, zz), (.06, .07, .12)), .06)
    # tubérculos de la cabeza
    TB = tuberculos()
    for (cx, cyy, cz, rr) in TB:
        d = smin(d, np.sqrt((X-cx)**2+(Y-cyy)**2+(Z-cz)**2)-rr, .05)
    # nudo de la barbilla
    d = smin(d, el(X, Y, Z, (0, ymouth(6.6)-.28, 6.72), (.16, .13, .15)), .08)
    # boca: surco curvo a cada lado
    ym = ymouth(Z[0, 0, :])[None, None, :].astype(np.float32)
    zin = suave(4.1, 4.5, Z)*suave(6.95, 6.6, Z)
    cut = np.maximum(np.maximum(np.abs(Y-ym)-.035, -(d+.11)), .30-np.abs(X))
    d = np.maximum(d, -(cut+(1-zin)*1.0))
    # comisura: pequeño pliegue hacia abajo
    for sd in (-1, 1):
        zc = 4.15; d = smax(d, -(el(X, Y, Z, (sd*(float(fw(zc))*.93), float(ymouth(zc))-.08, zc), (.05, .13, .05), (0, 0, sd*.4))), .015)
    # ojos
    for sd in (-1, 1):
        ez = 4.0; ex = sd*float(fw(ez))*.90; ey = float(ymouth(ez))+.17
        d = smax(d, -el(X, Y, Z, (ex, ey, ez), (.11, .075, .08)), .03)
        d = smin(d, el(X, Y, Z, (sd*(float(fw(ez))*.86), ey, ez), (.065, .06, .06)), .02)
    # espiráculos
    for sd in (-1, 1):
        d = smax(d, -el(X, Y, Z, (sd*.075, top(4.9)-.02, 4.9), (.035, .06, .20)), .02)
    d = smin(d, el(X, Y, Z, (0, top(5.05)+.01, 5.05), (.17, .05, .30)), .09)
    d = smax(d, -el(X, Y, Z, (0, top(5.0)+.03, 5.0), (.05, .07, .22)), .02)
    # pliegues ventrales de la garganta
    u = X/w; f = (Y-b)/(2*h)
    m = suave(.40, .22, f)*suave(.25, 1.6, Z)*suave(6.85, 6.2, Z)*suave(1.02, .86, np.abs(u))
    phase = u*14*math.pi; dg = (1-np.abs(np.sin(phase))**.75)*.032
    d = d+dg*m
    d = d+ruido(d.shape, 6, .0035, 21)
    return d, lo, res, TB

def col_cuerpo(TB):
    TBa = np.array(TB, np.float32)
    def f(v, n, ao):
        x, y, z = v[:, 0], v[:, 1], v[:, 2]; zc = lat(z)
        w = fw(zc)+1e-3; h = fh(zc)+1e-3; b = fb(zc); fr = (y-b)/(2*h)
        nz = (np.sin(z*2.3+x*1.7)+.7*np.sin(z*5.1-x*3.3+1.2)+.5*np.sin(z*9.7+x*5.9+.4))/2.2
        lim = .27+.05*nz+.12*suave(-1.5, -4.5, z)*0 - .05*suave(4.5, 6.5, z)
        blanco = suave(lim+.07, lim-.07, fr)*suave(-4.4, -2.8, z)*0+suave(lim+.07, lim-.07, fr)*(1-.55*suave(-3.0, -5.6, z))
        dark = np.array((.13, .19, .27), np.float32); dark2 = np.array((.20, .27, .35), np.float32); wh = np.array((.50, .53, .54), np.float32)
        c = np.tile(dark, (len(v), 1))
        c = mezcla(c, np.tile(dark2, (len(v), 1)), np.clip(.5+.5*nz, 0, 1)*.5*suave(.2, .6, fr))
        # cicatrices y marcas claras en los flancos
        p = np.sin(z*3.1+3*x)*np.sin(y*5.3+z*.9)*np.sin(x*7.1-z*2.4)
        c = mezcla(c, np.tile((.46, .54, .60), (len(v), 1)), suave(.5, .8, p)*.4*suave(.15, .5, fr))
        st = np.sin(z*21+x*3)*np.sin(y*4+z*2.1)
        c = mezcla(c, np.tile((.55, .60, .62), (len(v), 1)), suave(.55, .85, st)*.55*suave(.2, .6, fr)*suave(-5, -3, z)*0+suave(.7, .95, st)*.4*suave(.2, .6, fr))
        # vientre blanco con matiz azulado en los pliegues
        u = x/w; ph = np.abs(np.sin(u*14*math.pi)); wh_t = mezcla(np.tile(wh, (len(v), 1)), np.tile((.58, .64, .70), (len(v), 1)), (1-ph)*.55*suave(.3, 1.0, z))
        c = mezcla(c, wh_t, blanco)
        # babeo gris de la parte trasera ventral
        c = mezcla(c, np.tile((.38, .42, .46), (len(v), 1)), suave(-3.5, -5.3, z)*blanco*.5)
        # tubérculos y balanos: crema alrededor de los bultos
        dist = np.sqrt(((v[:, None, :]-TBa[None, :, :3])**2).sum(2))-TBa[None, :, 3]; dm = dist.min(1)
        c = mezcla(c, np.tile((.74, .70, .60), (len(v), 1)), suave(.045, -.02, dm)*.8*(z > 4.6))
        # parches de balanos en la barbilla y el hocico
        pb = np.sin(x*17+z*6)*np.sin(z*11-x*5+1)*np.sin(y*9+x*3)
        c = mezcla(c, np.tile((.82, .78, .66), (len(v), 1)), suave(.45, .75, pb)*(z > 5.2)*.8)
        # línea de la boca más oscura
        ym = ymouth(zc); mo = suave(.05, .0, np.abs(y-ym))*(z > 4.1)*(np.abs(x) > .25)
        c = mezcla(c, np.tile((.07, .09, .12), (len(v), 1)), mo*.8)
        # ojo oscuro
        for sd in (-1, 1):
            ex = sd*float(fw(4.0))*.86; ey = float(ymouth(4.0))+.17
            do = np.sqrt((x-ex)**2+(y-ey)**2+(z-4.0)**2); c = mezcla(c, np.tile((.05, .04, .04), (len(v), 1)), suave(.075, .045, do))
        # espiráculos oscuros
        ds = np.sqrt((np.abs(x)-.075)**2+((z-4.9)/3.5)**2)+0*y; c = mezcla(c, np.tile((.04, .05, .07), (len(v), 1)), suave(.045, .02, ds)*(y > 2.0))
        # aleta dorsal más clara en el borde
        return ao_c(np.minimum(c*.95, .88), ao, .5)
    return f

def aleta(sd):
    """Aleta pectoral larguísima, borde de ataque nudoso. Pivote en el hombro. Marco local: a (eje), c (cuerda hacia el borde de ataque), nr (normal)."""
    L = 4.5; S = np.array((sd*1.08, .62, 3.45), np.float32)
    a = np.array((sd*.52, -.10, -.85), np.float32); a /= np.linalg.norm(a)
    nr = np.array((0, 1, 0), np.float32); nr = nr-a*(nr@a); nr /= np.linalg.norm(nr)
    # ligera torsión para que el borde de ataque quede algo alto
    c = np.cross(nr, a)*sd; 
    if c[2] < 0: c = -c
    ang = math.radians(14)*sd; nr2 = nr*math.cos(ang)+c*math.sin(ang); c2 = c*math.cos(ang)-nr*math.sin(ang); nr, c = nr2, c2
    pts = [S+a*0, S+a*L+c*.4+nr*.4, S+a*L-c*.4-nr*.4]
    ext = [S+a*s+c*t+nr*w for s in (-.3, L+.1) for t in (-.5, .5) for w in (-.5, .5)]
    lo = np.min(ext, 0)-.1; hi = np.max(ext, 0)+.1
    res = .03; X, Y, Z, lo, res = grid(lo, hi, res)
    px, py, pz = X-S[0], Y-S[1], Z-S[2]
    s = px*a[0]+py*a[1]+pz*a[2]; t = px*c[0]+py*c[1]+pz*c[2]; w = px*nr[0]+py*nr[1]+pz*nr[2]
    q = np.clip(s/L, 0, 1)
    hw = .075+.30*np.sqrt(q)*(1-q**2.6)+.0                                  # semiancho de cuerda
    t0 = -.03+.10*q**2-.05*np.sin(q*math.pi)                               # curvatura de la cuerda
    thk = .095-.045*q; r = .045
    tl = t-t0
    # festón del borde de ataque (nudos)
    knots = 0
    ex_ = np.maximum(np.abs(tl)-(hw-r), 0); es = np.maximum(np.maximum(-.02-s, s-L)+r, 0); ew = np.maximum(np.abs(w+0*.02*np.sin(q*6))-(thk-r), 0)
    d = np.sqrt(ex_**2+es**2+ew**2)-r
    inner = np.minimum(np.maximum(np.maximum(np.abs(tl)-(hw-r), np.maximum(-.02-s, s-L)+r), np.abs(w)-(thk-r)), 0); d = d+inner
    # nudos en el borde de ataque
    kn = np.linspace(.3, 4.1, 10)
    for i, sk in enumerate(kn):
        qk = sk/L; hk = .075+.30*math.sqrt(qk)*(1-qk**2.6); tk = -.03+.10*qk**2-.05*math.sin(qk*math.pi)+hk-.03
        rr = .062+.018*((i*5) % 3)/2
        d = smin(d, np.sqrt((s-sk)**2+(t-tk)**2+(w-0)**2)-rr, .05)
    # borde de fuga ondulado
    d = d+.012*np.sin(s*17)*suave(-.0, -.2, tl+hw*.9)*0
    d = d+ruido(d.shape, 4, .004, 7+int(sd))
    fn = nr.copy(); cn = c.copy(); piv = S
    def color(v, n, ao):
        vv = v+piv; ss = vv@a-piv@a; tt = (vv-piv)@c; up = n@fn
        qq = np.clip(ss/L, 0, 1)
        arriba = suave(-.05, .35, up+.0*tt)
        dark = np.array((.15, .21, .29), np.float32); wh = np.array((.50, .53, .54), np.float32)
        cc = mezcla(np.tile(wh, (len(v), 1)), np.tile(dark, (len(v), 1)), arriba)
        # el borde de ataque y la punta con motas oscuras o claras
        mot = np.sin(ss*9+tt*13)*np.sin(tt*21-ss*3)
        cc = mezcla(cc, np.tile((.56, .62, .64), (len(v), 1)), suave(.4, .8, mot)*.45*arriba)
        cc = mezcla(cc, np.tile((.30, .36, .42), (len(v), 1)), suave(.55, 1.0, qq)*.4*(1-arriba))     # puntas grisáceas por debajo
        cc = mezcla(cc, np.tile((.50, .55, .54), (len(v), 1)), suave(.0, .3, tt-(-.03+.10*qq**2-.05*np.sin(qq*math.pi)+.075+.30*np.sqrt(qq)*(1-qq**2.6)-.09))*.0)
        cc = mezcla(cc, np.tile((.34, .38, .42), (len(v), 1)), suave(.3, .0, (ss+.05))*(1-arriba)*.6)  # sombra en la raíz
        return ao_c(np.minimum(cc, .88), ao, .55)
    return pieza('ballena_aleta'+('D' if sd > 0 else 'I'), d, lo, res, 2600, color, pivote=tuple(S))

def cola():
    U = 2.25; P = np.array(PIVC, np.float32)
    res = .03; X, Y, Z, lo, res = grid((-U-.15, P[1]-.55, P[2]-1.7), (U+.15, P[1]+.55, P[2]+.75), res)
    x = X-P[0]; y = Y-P[1]; z = Z-P[2]; u = np.abs(x); q = np.clip(u/U, 0, 1)
    zc = -.46-.62*q**1.8                                                   # línea media de la cuerda (barrida hacia atrás)
    hc = .08+.58*(1-q**2.4)**.55                                           # semicuerda
    scal = .055*np.abs(np.sin(np.pi*u/.34))*suave(.15, .6, u)               # festoneado del borde de fuga
    notch = .13*suave(.22, .0, u)                                            # muesca central
    zt = zc-hc+scal+notch*0                                                 # borde de fuga
    zl = zc+hc                                                              # borde de ataque
    zl = zl-(.0)
    zl = np.where(u < .2, np.minimum(zl, .35-u*.5), zl)
    zt = np.where(u < .22, zt+.14*(1-u/.22)**1.5, zt)
    zm = .5*(zl+zt); hh = .5*(zl-zt)
    r = .05
    dz = np.maximum(np.abs(z-zm)-(hh-r), 0); du = np.maximum(u-(U-.1)+r, 0)
    ls = np.clip(1-((z-zm)/np.maximum(hh, .05))**2, 0, 1)
    thk = .052+.075*ls**.8*(1-.5*q**2)
    dy = np.maximum(np.abs(y)-(thk-r*.5), 0)
    d2 = np.sqrt(dz**2+du**2+dy**2)-r*.5
    d2 = d2+np.minimum(np.maximum(np.maximum(np.abs(z-zm)-(hh-r), u-(U-.1)+r), np.abs(y)-(thk-r*.5)), 0)
    # pedúnculo (misma sección que el cuerpo, que continúa)
    z1 = Z[0, 0, :]+P[2]; zc1 = lat(z1)
    w1 = (fw(zc1)).astype(np.float32)[None, None, :]+1e-3; h1 = (fh(zc1)).astype(np.float32)[None, None, :]+1e-3; cy1 = (fb(zc1)+fh(zc1)).astype(np.float32)[None, None, :]-P[1]
    ped = (((np.abs(x)/w1)**2.35+(np.abs(y-cy1)/h1)**2.35)**(1/2.35)-1)*np.minimum(w1, h1)
    ped = np.maximum(ped, (Z-(P[2]+.18)))                                    # solape hacia delante
    ped = np.maximum(ped, -(z+.62))
    d = smin(d2, ped, .35)
    # quilla ventral/dorsal del pedúnculo hacia la aleta
    d = smin(d, cap(X, Y, Z, (0, P[1]+.06, P[2]-.1), (0, P[1]+.02, P[2]-.7), .09, .03), .2)
    d = d+ruido(d.shape, 4, .004, 33)
    Pp = P
    def color(v, n, ao):
        vv = v+Pp; arriba = suave(-.05, .3, n[:, 1])
        dark = np.array((.15, .21, .29), np.float32); wh = np.array((.50, .53, .54), np.float32)
        # parte de abajo blanca, con motas negras individuales (cada cola es única)
        mot = np.sin(vv[:, 0]*6.1+vv[:, 2]*3.3)*np.sin(vv[:, 2]*9.7-vv[:, 0]*2.3+1)*np.sin(vv[:, 0]*13.1+2)
        cc = mezcla(np.tile(wh, (len(v), 1)), np.tile((.20, .27, .35), (len(v), 1)), suave(.45, .75, mot)*.75)
        cc = mezcla(cc, np.tile(dark, (len(v), 1)), arriba)
        zz = vv[:, 2]-Pp[2]
        ped = suave(.05, -.35, zz)*(1-suave(.05, .25, np.abs(vv[:, 0])))
        cc = mezcla(cc, np.tile(dark, (len(v), 1)), ped*np.clip(.55+.45*arriba, 0, 1))
        # borde de fuga más claro (arriba) y mellado
        cc = mezcla(cc, np.tile((.46, .54, .60), (len(v), 1)), suave(.4, .8, np.sin(zz*13+vv[:, 0]*5))*.35*arriba*suave(-.4, -.9, zz))
        return ao_c(np.minimum(cc, .88), ao, .55)
    return pieza('ballena_cola', d, lo, res, 3600, color, pivote=tuple(P))

def construye():
    d, lo, res, TB = cuerpo()
    b = pieza('ballena', d, lo, res, 20500, col_cuerpo(TB))
    return [b, aleta(-1), aleta(1), cola()]

if __name__ == '__main__':
    ps = construye()
    pickle.dump(ps, open(os.path.join(CACHE, 'ballena.pkl'), 'wb'))
    os.makedirs('/tmp/claude-0/sc/ballena', exist_ok=True)
    print(escribe(ps, '/tmp/claude-0/sc/ballena/f.glb')/1e6, 'MB', sum(len(p['F']) for p in ps), 'caras')
