# VULKAN · decoración tiki de la estación (tiki-decor.glb): panel de celosía de cerámica esmaltada verde-azulada con calados reales (campo de distancias),
# caña de bambú quemado con nudos, atadura de cuerda de yute (nudo con vueltas) y lazo de cuerda que pasa por un calado. Piezas de baja repetición:
# el visor las coloca y las funde en una sola malla (borradores/onride-vulkan-luau.js). El color va por vértice; el alfa del color es el brillo (esmalte).
# Uso: python3 tiki_decor.py <carpeta de salida>      → <salida>/tiki-decor.glb (copiar a packs/onride/volcan/)
# Todas las piezas miden metros reales. «panel»: plano XY, cara hacia +z, 0,90 × 0,90 m. «cana»: de y = 0 a 1, radio 0,034. «nudo»: vueltas de cuerda alrededor de
# una caña vertical (eje y) en y = 0. «lazo»: dos hebras de 0,32 m que cuelgan en z (de y = 0 hacia abajo) y se meten en un calado.
import sys, math
import numpy as np
from fauna_lib import *

SAL = sys.argv[1] if len(sys.argv) > 1 else '.'

def panel(tris=1300):
    res = .0042; a = .445; hz = .027
    X, Y, Z, lo, res = grid((-.465, -.465, -.07), (.465, .465, .07), res)
    # contorno: cuadrado de esquinas cortadas con una mordida de nube en cada una
    ax, ay = np.abs(X), np.abs(Y)
    d2 = np.maximum(ax, ay)-a+.0
    d2 = smax(d2, -(np.sqrt((ax-a-.005)**2+(ay-a-.005)**2)-.095), .012)               # la mordida cóncava de la esquina
    d2 = smin(d2, np.sqrt((ax-a+.045)**2+(ay-a+.045)**2)-.030, .02)                    # y el rizo (bolita) que queda dentro
    d2 = d2+.006*np.sin(ax*60)*np.sin(ay*60)*0
    # calados: cuatro rombos en cruz y cuatro pequeños en las esquinas, de cantos redondos
    def rombo(cx, cy, h, rc=.022):
        return (np.abs(X-cx)+np.abs(Y-cy)-(h-rc*1.414))/1.414-rc
    huecos = None
    for cx, cy in ((.188, 0), (-.188, 0), (0, .188), (0, -.188)):
        r = rombo(cx, cy, .13, .032); huecos = r if huecos is None else np.minimum(huecos, r)
    for sx in (-1, 1):
        for sy in (-1, 1): huecos = np.minimum(huecos, rombo(sx*.305, sy*.305, .115, .028))
    d2 = np.maximum(d2, -huecos)
    # canto de la hoja: pequeña bolita en cada vértice de la celosía
    d2 = smax(d2, -np.minimum(*[np.sqrt((X-sx*.36)**2+(Y-sy*0)**2) for sx in (-1, 1) for sy in (0,)])+.0, .01) if False else d2
    # extrusión redondeada (almohadilla vidriada): más gruesa lejos del borde
    r = .017; h = hz+.012*np.clip(-d2/.05, 0, 1)
    w1, w2 = d2+r, np.abs(Z)-h+r
    d = np.sqrt(np.maximum(w1, 0)**2+np.maximum(w2, 0)**2)+np.minimum(np.maximum(w1, w2), 0)-r
    # flor central en relieve: ocho pétalos redondeados con botón
    ang = np.arctan2(Y, X); rad = np.hypot(X, Y); pet = .088*(.78+.22*np.cos(8*ang))
    flor = np.maximum(rad-pet, np.abs(Z-.030)-.018)-.004
    d = smin(d, flor, .008); d = smin(d, el(X, Y, Z, (0, 0, .040), (.016, .016, .012)), .006)
    # surco fino que perfila el borde por la cara frontal
    d = smax(d, -np.maximum(np.abs(d2+.034)-.0035, .02-Z), .003)
    d = d+(np.random.default_rng(3).random(d.shape).astype(np.float32)-.5)*4e-4        # sin ceros exactos: el simplificador no se atasca con caras sin área
    col = lambda v, n, ao: panel_col(v, n, ao)
    p = pieza('panel', d, lo, res, tris, col)
    p['C'][:, 3] = .9
    return p

def panel_col(v, n, ao):
    x, y, z = v[:, 0], v[:, 1], v[:, 2]
    prof = np.clip(.5+z/.055, 0, 1)                                                  # 0 detrás, 1 delante
    a = np.array((.035, .21, .19)); b = np.array((.075, .40, .34)); c = np.array((.19, .58, .48)); oro = np.array((.55, .52, .20))
    # esmalte: se acumula oscuro en los huecos (oclusión) y aclara en lo convexo; las caras laterales y la trasera, más oscuras
    t = np.clip(ao*1.15-.15, 0, 1)
    col = mezcla(a[None, :]+0*v, b[None, :]+0*v, t)
    col = mezcla(col, c[None, :]+0*v, np.clip((t-.82)*5, 0, 1)*.7)
    col *= (.72+.28*prof)[:, None]
    f = np.hypot(x, y) < .055
    col = np.where(f[:, None], mezcla(col, oro[None, :]+0*v, np.clip((z-.03)*60, 0, 1)*.35), col)       # el botón de la flor, algo más cálido
    col += ruido(col.shape[:1]+(1,), 1, 0, 0)*0 if False else 0
    col *= (1+.07*np.sin(x*90+y*40)*np.sin(y*77-x*31))[:, None]                        # mancha de esmalte
    return col

def cuerda_col(s, fase=0):
    """Hilos de yute: franjas torcidas claras y oscuras."""
    t = .5+.5*np.sin(s*2*math.pi+fase)
    return mezcla(np.tile(np.array((.30, .19, .09), np.float32), (len(s), 1)), np.tile(np.array((.56, .40, .22), np.float32), (len(s), 1)), t)

def tubo_directo(nombre, path, rad, lados, color, cierra=True, pivote=(0, 0, 0), ref=(0, 0, 1)):
    """Tubo a lo largo de path (n×3) con radios rad (n); marcos transportados en paralelo."""
    P = np.asarray(path, np.float64); n = len(P); T_ = np.gradient(P, axis=0); T_ /= np.maximum(np.linalg.norm(T_, axis=1), 1e-9)[:, None]
    u = np.array(ref, np.float64)
    if abs(u@T_[0]) > .9: u = np.array((1., 0, 0))
    u = u-T_[0]*(u@T_[0]); u /= np.linalg.norm(u); V = []; S = []
    for i in range(n):
        if i:
            u = u-T_[i]*(u@T_[i]); nu = np.linalg.norm(u)
            if nu < 1e-6: u = np.cross(T_[i], (0, 1, 0)); nu = np.linalg.norm(u)
            u /= nu
        w = np.cross(T_[i], u)
        for k in range(lados):
            a = 2*math.pi*k/lados; V.append(P[i]+rad[i]*(math.cos(a)*u+math.sin(a)*w)); S.append(i/(n-1))
    F = []
    for i in range(n-1):
        for k in range(lados):
            a, b, c, d = i*lados+k, i*lados+(k+1) % lados, (i+1)*lados+k, (i+1)*lados+(k+1) % lados; F += [(a, c, b), (b, c, d)]
    if cierra:
        for end, rv in ((0, 1), (n-1, 0)):
            V.append(P[end]); ci = len(V)-1
            for k in range(lados):
                a, b = end*lados+k, end*lados+(k+1) % lados; F.append((ci, b, a) if end == 0 else (ci, a, b)); S.append(S[end*lados])
    V = np.array(V, np.float32); F = np.array(F, np.int32); S = np.array(S[:len(V)], np.float32)
    # malla_directa llama color(V, n); le pasamos también el parámetro de longitud por cierre
    return malla_directa(nombre, V, F, lambda v, nn: color(v, nn, S), pivote)

def cana(lados=6):
    """Caña de bambú quemado: 1 m, nudos en .25 y .75 (al apilar quedan cada .5), oscura, con el nudo más claro y estrías de fuego."""
    ys = np.array([0, .22, .25, .28, .5, .72, .75, .78, 1.0]); rad = []
    for y in ys:
        r = .033+.0035*math.exp(-((y-.25)/.03)**2)+.0035*math.exp(-((y-.75)/.03)**2)+.0016*math.sin(y*14)
        rad.append(r)
    path = np.stack([np.zeros_like(ys), ys, np.zeros_like(ys)], 1)
    def col(v, n, s):
        y = v[:, 1]; ang = np.arctan2(v[:, 2], v[:, 0])
        nodo = np.exp(-((y-.25)/.028)**2)+np.exp(-((y-.75)/.028)**2)
        base = np.array((.105, .060, .032)); claro = np.array((.30, .19, .09)); mancha = np.array((.035, .020, .012))
        c = mezcla(np.tile(base, (len(y), 1)), np.tile(claro, (len(y), 1)), np.clip(nodo*.85+.18*np.sin(ang*3+y*5)**2, 0, 1))
        c = mezcla(c, np.tile(mancha, (len(y), 1)), np.clip(.5+.5*np.sin(ang*5+y*17), 0, 1)**4*.8)        # estrías quemadas
        out = c.astype(np.float32); out = np.concatenate([out, np.zeros((len(y), 1), np.float32)], 1)
        return out[:, :3]
    p = tubo_directo('cana', path, rad, lados, col, cierra=False)
    p['C'][:, 3] = .15
    return p

def nudo():
    """Atadura: 4 vueltas de cuerda (≈ 0,085 m) alrededor de la caña vertical, con el nudo gordo delante y los dos cabos colgando."""
    n = 26; t = np.linspace(0, 1, n); ang = t*2*math.pi*2.6; R0 = .0415; r = .0085
    path = np.stack([R0*np.cos(ang), -.045+.09*t+.004*np.sin(ang*2), R0*np.sin(ang)], 1)
    p1 = tubo_directo('nudo_v', path, np.full(n, r)*(1+.12*np.sin(ang*5)), 4, lambda v, nn, s: cuerda_col(s*24)[:, :3] if False else cuerda_col(s*26))
    # el nudo: dos bolas y dos cabos con la punta deshilachada
    m = 6; t2 = np.linspace(0, 1, m)
    cab = []
    for k, sg in enumerate((1,)):
        q = np.stack([.044*np.ones(m)*(1+.1*t2)+.01*sg*t2, .035-.17*t2*(1.0 if sg > 0 else .7)+0*t2, .02*sg*t2+.0*np.sin(t2*5)], 1)
        q[:, 0] += .0; cab.append(tubo_directo('cabo%d' % k, q, np.linspace(.0085, .0045, m), 4, lambda v, nn, s: cuerda_col(s*8, 1.0)))
    bol = tubo_directo('bola', np.stack([np.full(5, .052), np.full(5, .035), np.linspace(-.02, .02, 5)], 1), np.array([.0, .014, .016, .014, .0]), 5, lambda v, nn, s: cuerda_col(s*3))
    return une('nudo', [p1]+cab+[bol])

def lazo():
    """Lazo de cuerda: sale de la caña de arriba (y = 0), baja en dos hebras por delante del panel y vuelve por detrás pasando por el calado: un asa de .32 m."""
    n = 12; t = np.linspace(0, 1, n)
    # una hebra delante (z>0), otra detrás: forman un óvalo vertical en el plano yz
    ang = t*2*math.pi; ph = np.stack([.0*t, -.16+.16*np.cos(ang), .0415*np.sin(ang)*(1.0)], 1)
    ph[:, 0] += .004*np.sin(ang*3)
    # el óvalo es el asa; arriba lleva dos vueltas alrededor de la caña horizontal y se cierra
    p = tubo_directo('lazo', ph, np.full(n, .0085), 4, lambda v, nn, s: cuerda_col(s*14), cierra=False)
    return p

if __name__ == '__main__':
    ps = [panel(), cana(), nudo(), lazo()]
    n = escribe(ps, SAL.rstrip('/')+'/tiki-decor.glb'); print('tiki-decor.glb', n, 'bytes', sum(len(p['F']) for p in ps), 'caras')
