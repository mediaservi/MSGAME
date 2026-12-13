# VULKAN · humuhumunukunukuāpuaʻa (Rhinecanthus rectangulus), pez ballesta. Mira a +z, base en y=0, ~0,25 m.
import sys, os, pickle, math
import numpy as np
from fauna_lib import *
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_fauna_cache'); os.makedirs(CACHE, exist_ok=True)
T = lambda c, n: np.tile(np.array(c, np.float32), (n, 1))
CREMA = (.80, .72, .50); GRIS = (.50, .58, .62); BLANCO = (.74, .72, .64); NEG = (.045, .04, .05)
AMAR = (.90, .66, .08); NARA = (.88, .38, .06); AZUL = (.40, .62, .78)
PY = .070    # altura del eje del pez

def poli_d(Z, Y, pts):
    """distancia con signo (aprox., <0 dentro) a un polígono en el plano (z,y)."""
    P = np.array(pts, np.float32); n = len(P); dmin = np.full(Z.shape, 1e9, np.float32); s = np.ones(Z.shape, bool)
    for i in range(n):
        a, b = P[i], P[(i+1) % n]; e = b-a; w0 = Z-a[0]; w1 = Y-a[1]
        h = np.clip((w0*e[0]+w1*e[1])/(e@e), 0, 1); dd = np.hypot(w0-h*e[0], w1-h*e[1]); dmin = np.minimum(dmin, dd)
        c = [Y >= a[1], Y < b[1], e[0]*w1 > e[1]*w0]
        s = np.where((c[0] & c[1] & c[2]) | (~c[0] & ~c[1] & ~c[2]), ~s, s)
    return np.where(s, dmin, -dmin)

def construye():
    res = .0012
    X, Y, Z, lo, res = grid((-.05, -.002, -.17), (.05, .175, .16), res)
    AX = np.abs(X)
    # cuerpo: óvalo alto comprimido; hocico cónico y frente inclinada
    d = el(X, Y, Z, (0, PY, -.012), (.034, .056, .098))
    d = smin(d, el(X, Y, Z, (0, PY+.004, .060), (.027, .045, .075), (0, 0, 0)), .03)
    d = smin(d, el(X, Y, Z, (0, PY-.008, .095), (.020, .028, .050)), .02)              # hocico
    # vientre más lleno y lomo
    d = smin(d, el(X, Y, Z, (0, PY-.020, -.010), (.030, .040, .075)), .02)
    # pedúnculo caudal
    d = smin(d, cap(X, Y, Z, (0, PY, -.07), (0, PY, -.134), .020, .0125), .02)
    # boca: labios y hendidura, dientes
    d = smin(d, el(X, Y, Z, (0, PY-.012, .142), (.0105, .0115, .012)), .006)
    d = smax(d, -(np.hypot(X/.0075, (Y-(PY-.017))/.0028)+((Z-.149)/.010)**2-1)*.0028, .0015)
    # ojos con cuenca elevada
    for sd in (-1, 1):
        ex, ey, ez = sd*.0255, PY+.030, .067
        d = smin(d, el(X, Y, Z, (ex, ey, ez), (.011, .0175, .0175)), .006)
    # aletas impares
    def aleta(zy_pts, y0, hx=.0026, k=.003, rayos=.0006, fz=260):
        p = poli_d(Z, Y, zy_pts); df = np.maximum(p-.0, np.abs(X)-hx-rayos*np.sin(Z*fz+Y*30)); return df
    # espina dorsal erguida (1ª dorsal): tres espinas, la primera larga e inclinada hacia atrás
    esp = tubo(X, Y, Z, [(0, PY+.040, .033), (0, PY+.067, .028), (0, PY+.088, .016)], .0050, .0027, 12, .002)
    d = smin(d, esp, .004)
    d = smin(d, cap(X, Y, Z, (0, PY+.042, .005), (0, PY+.060, -.006), .0036, .0022), .004)
    # membrana entre espina y 2ª espina
    d = smin(d, aleta([(.031, PY+.060), (.017, PY+.083), (.010, PY+.050), (.000, PY+.052)], PY), .002)
    # 2ª dorsal blanda y anal, simétricas, de borde redondeado
    dors = aleta([(-.012, PY+.052), (-.030, PY+.074), (-.060, PY+.088), (-.090, PY+.070), (-.100, PY+.050), (-.095, PY+.040)], PY)
    anal = aleta([(-.015, PY-.050), (-.032, PY-.067), (-.060, PY-.070), (-.090, PY-.060), (-.095, PY-.048)], PY)
    d = smin(d, dors, .003); d = smin(d, anal, .003)
    # aleta pélvica: espina ventral
    d = smin(d, cap(X, Y, Z, (0, PY-.052, .028), (0, PY-.067, .020), .0040, .0024), .004)
    d = d+ruido(d.shape, 5, .00035, 7)*(np.abs(d) < .01)
    def col(v, n, ao):
        x, y, z = v[:, 0], v[:, 1], v[:, 2]; m = len(v); h = y-PY
        c = mezcla(T(CREMA, m), T(GRIS, m), suave(-.01, .045, h)*.8)                 # dorso gris azulado
        c = mezcla(c, T(BLANCO, m), suave(-.012, -.040, h)*.85)                      # vientre claro
        # escamas: retículo suave
        esc = .5+.5*np.sin((z+h*.4)*210)*np.sin((h-z*.4)*210); c = c*(.90+.12*esc)[:, None]
        # banda negra diagonal de la boca/pectoral a la base de la cola
        yc = PY-.020+.050*(.125-z)/.25*1.0; db = np.abs(y-(yc-.002)); ban = suave(.0125, .0070, db)*suave(-.125, -.100, z)*suave(.148, .130, z)
        c = mezcla(c, T(NEG, m), ban)
        # cuña negra del lomo, con borde blanco
        pd_ = poli_d(z, y, [(-.005, PY+.060), (-.090, PY+.060), (-.090, PY+.015), (-.050, PY+.010)])
        c = mezcla(c, T((.92, .90, .84), m), suave(.008, .0, pd_)*suave(.006, .0, -pd_+.014)*0+suave(.012, .004, pd_)*(y > PY-.005))
        c = mezcla(c, T(NEG, m), suave(.001, -.003, pd_))
        # base de la cola: franja amarilla naranja
        c = mezcla(c, T(AMAR, m), suave(-.100, -.108, z)*suave(-.140, -.130, z)*.9)
        c = mezcla(c, T(NARA, m), suave(-.116, -.122, z)*suave(-.140, -.130, z)*.7)
        # cara: líneas azules sobre el hocico y labios
        cara = suave(.085, .105, z)
        c = mezcla(c, T(AZUL, m), cara*.55*suave(.12, .06, np.abs(np.sin(h*160+x*60))))
        c = mezcla(c, T((.70, .55, .35), m), suave(.130, .145, z)*.8)
        # ojo con anillo
        de = np.sqrt((np.abs(x)-.0255)**2/(1)+(h-.030)**2+(z-.067)**2)
        c = mezcla(c, T((.85, .65, .12), m), suave(.0170, .0130, de)*(np.abs(x) > .02))
        c = mezcla(c, T((.02, .02, .025), m), suave(.0105, .0085, de)*(np.abs(x) > .02))
        # aletas: translúcidas azuladas con borde oscuro, espina clara
        fin = (np.abs(x) < .0045) & ((y > PY+.048) | (y < PY-.044)) & (z < .035)
        fcol = mezcla(T((.42, .56, .66), m), T((.14, .22, .30), m), suave(.03, .07, np.abs(h)-.0)*0+.5*suave(.04, .085, np.abs(h)))
        c = mezcla(c, fcol, fin*1.0)
        esp = (y > PY+.038) & (np.abs(x) < .006) & (z > .010)
        c = mezcla(c, T((.45, .50, .55), m), esp*.8)
        return ao_c(np.clip(c, .03, .9), ao, .6)
    cuerpo = pieza('humuhumu', d, lo, res, 15000, col)
    # ---------------- cola: abanico con pivote en el pedúnculo ----------------
    pv = (0, PY, -.134)
    Xc, Yc, Zc, loc, rc = grid((-.012, -.07, -.100), (.012, .07, .008), .0012)
    u = -Zc; vv = Yc
    hh = .011+.044*np.clip((u+.004)/.05, 0, 1)**.7; ru = np.maximum(u-.045, 0)
    dcau = np.maximum(np.hypot(ru*1.2, vv)-hh, -u-.004)*.5
    ray = .0007*np.sin(np.arctan2(vv, u+.005)*34)*suave(.01, .03, u)
    dcau = np.maximum(dcau, np.abs(Xc)-.0030-ray)
    def colc(v, n, ao):
        y, z = v[:, 1], v[:, 2]; m = len(v); u = -z; ang = np.abs(y)
        c = mezcla(T((.42, .56, .66), m), T((.16, .24, .32), m), suave(.025, .055, ang)*.7+suave(.040, .060, u)*.35)
        c = mezcla(c, T(AMAR, m), suave(.014, .004, u)*.9)
        c = mezcla(c, T(NARA, m), suave(.004, -.004, u)*.7)
        return ao_c(np.clip(c, .03, .9), ao, .7)
    cola = pieza('humuhumu_cola', dcau, loc, .0012, 2500, colc); cola['piv'] = np.array(pv, np.float32)
    # ---------------- pectorales ----------------
    ps = [cuerpo, cola]
    Xp, Yp, Zp, lop, rp = grid((0, -.03, -.045), (.04, .03, .008), .0012)
    # pivote en la base; aleta en abanico hacia atrás y algo hacia fuera
    ang = .55; xl = Xp*math.cos(ang)+Zp*math.sin(ang); zl = -Xp*math.sin(ang)+Zp*math.cos(ang)
    dp = np.hypot((zl+.022)/.027, Yp/.021)-1
    dp = np.maximum(dp*.02, np.abs(xl)-.0028)
    dp = np.maximum(dp, -Zp-.0)*0+dp
    dp = smin(dp, cap(Xp, Yp, Zp, (0, 0, .0), (.002, 0, -.01), .0045, .0035), .004)
    def colp(v, n, ao):
        m = len(v); z = v[:, 2]
        c = mezcla(T((.46, .60, .70), m), T((.28, .40, .50), m), suave(-.01, -.04, z)); c = mezcla(c, T(CREMA, m), suave(-.004, .003, z)*.7)
        return ao_c(np.clip(c, .03, .9), ao, .7)
    for sd, nm in ((-1, 'humuhumu_aletaI'), (1, 'humuhumu_aletaD')):
        p = pieza(nm, dp, lop, .0012, 1200, colp, pivote=(0, 0, 0))
        q = dict(nombre=nm, V=p['V'].copy(), N=p['N'].copy(), C=p['C'].copy(), F=p['F'].copy(), piv=np.array((sd*.030, PY-.014, .040), np.float32))
        if sd < 0: q['V'][:, 0] *= -1; q['N'][:, 0] *= -1; q['F'] = q['F'][:, ::-1].copy()
        ps.append(q)
    return ps

if __name__ == '__main__':
    ps = construye(); pickle.dump(ps, open(os.path.join(CACHE, 'humuhumu.pkl'), 'wb'))
    if len(sys.argv) > 1: print(escribe(ps, sys.argv[1])/1e6, 'MB')
