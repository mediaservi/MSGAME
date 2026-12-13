# VULKAN · fauna de la isla esculpida con campos de distancias (cangrejo, nēnē, foca monje, honu, ʻiʻiwi, humuhumu, ballena, ʻōhiʻa, espada de plata, araña, pueo).
# Uso: python3 fauna.py <carpeta de salida> [especie …]   (reconstruye las especies pedidas, guarda su caché y escribe fauna.glb con todas las cacheadas)
# Cada especie mira a +z, apoya en y = 0 y mide su tamaño real en metros; el visor las escala al colocarlas. Nodos: «especie» (cuerpo) y «especie.parte» (con pivote).
import sys, os, pickle, math
import numpy as np
from fauna_lib import *

SAL = sys.argv[1] if len(sys.argv) > 1 else '.'
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_fauna_cache'); os.makedirs(CACHE, exist_ok=True)
rng = np.random.default_rng

def cangrejo():
    """Cangrejo rojo de roca: caparazón ancho con bordes festoneados, ojos en pedúnculo, 4 patas por lado y dos pinzas (piezas con pivote en el hombro)."""
    res = .0022; X, Y, Z, lo, res = grid((-.30, -.01, -.16), (.30, .13, .30), res)
    AX = np.abs(X)
    # caparazón: plano ancho y bajo, más ancho hacia delante, con costilla central y festón en el borde
    cp = el(X, Y, Z, (0, .040, .01), (.115, .034, .082))
    cp = smin(cp, el(X, Y, Z, (0, .034, .050), (.105, .028, .052)), .02)
    cp = smax(cp, -(.018+.012*np.cos(np.arctan2(AX, np.maximum(Z-.0, 1e-3))*9)-np.hypot(AX/.108, (Z-.01)/.078)*.04), .004) if False else cp
    cp = cp+.0012*np.sin(AX*190)*np.clip(1-np.hypot(AX/.108, (Z-.01)/.078), 0, 1)*0+ruido(cp.shape, 4, .0003, 5)
    # surcos del caparazón (región gástrica y cardíaca)
    cp = smax(cp, -(np.abs(np.hypot(AX-.0, (Z-.02)*1.3)-.052)-.0016)*(Y > .05), .002)
    # borde frontal con dientes
    for k in range(5):
        sx = (k-2)*.026; cp = smin(cp, el(X, Y, Z, (sx, .044, .078+.003*(2-abs(k-2))), (.011, .012, .014)), .006)
    d = cp
    # vientre y mandíbulas
    d = smin(d, el(X, Y, Z, (0, .022, .005), (.075, .020, .060)), .012)
    d = smin(d, el(X, Y, Z, (0, .028, .080), (.040, .016, .022)), .01)
    # ojos
    for sd in (-1, 1):
        d = smin(d, cap(X, Y, Z, (sd*.030, .060, .078), (sd*.036, .095, .092), .0048, .0042), .004)
        d = smin(d, el(X, Y, Z, (sd*.036, .099, .094), (.0095, .0095, .0095)), .003)
    # patas: 4 por lado en 3 tramos
    for sd in (-1, 1):
        for k, z0 in enumerate((.040, .014, -.012, -.038)):
            q = [(sd*.085, .042, z0), (sd*.160, .082, z0-.010-.006*k), (sd*.215, .050, z0-.022-.010*k), (sd*.255, .002, z0-.034-.014*k)]
            d = smin(d, tubo(X, Y, Z, q, .0085, .0030, 20, .004), .004)
    col = lambda v, n, ao: crab_col(v, n, ao)
    cuerpo = pieza('cangrejo', d, lo, res, 14000, col)
    # pinzas: pivote en el hombro
    pz = []
    for sd, nom in ((-1, 'pinzaI'), (1, 'pinzaD')):
        S = np.array((sd*.078, .050, .062)); Xl, Yl, Zl, lol, _ = grid((-.04, -.04, -.02), (.04, .06, .30), .0018)
        # coordenadas locales: x hacia fuera (sd), y arriba, z delante
        def L(p): return np.array(p, np.float32)-S
        e1, e2, e3 = L((sd*.135, .055, .105)), L((sd*.122, .075, .165)), L((sd*.104, .080, .205))
        # pinza: antebrazo + palma + dedo fijo + dedo móvil (separados por una cuña)
        loA, hiA = np.array((-.06, -.05, -.03)), np.array((.07, .08, .34)); Xl, Yl, Zl, lol, _ = grid(loA if sd > 0 else (-hiA[0], loA[1], loA[2]), hiA if sd > 0 else (-loA[0], hiA[1], hiA[2]), .0018)
        dd = tubo(Xl, Yl, Zl, [(0, 0, 0), tuple(e1), tuple(e2)], .0120, .0100, 12, .004)
        palma = el(Xl, Yl, Zl, tuple(e3+np.array((0, .002, .012))), (.032, .024, .044), (0, sd*.18, 0)); dd = smin(dd, palma, .01)
        f1 = tubo(Xl, Yl, Zl, [tuple(e3+np.array((sd*-.026, .000, .036))), tuple(e3+np.array((sd*-.046, .000, .080))), tuple(e3+np.array((sd*-.030, .002, .116)))], .0140, .0050, 12, .004)
        f2 = tubo(Xl, Yl, Zl, [tuple(e3+np.array((sd*.030, .000, .036))), tuple(e3+np.array((sd*.056, .000, .076))), tuple(e3+np.array((sd*.030, .002, .112)))], .0140, .0050, 12, .004)
        dd = smin(dd, f1, .008); dd = smin(dd, f2, .008)
        # dientes de la pinza: festón en el interior
        dd = dd+.0009*np.sin(Zl*520)*np.exp(-((np.abs(Xl-sd*(-.002+0))-.0)/.03)**2)*0
        pz.append(pieza('cangrejo_'+nom, dd, lol, .0018, 6000, lambda v, n, ao, e3=e3: crab_pinza(v, n, ao, e3, S), pivote=tuple(S)))
    return [cuerpo]+pz

def crab_col(v, n, ao):
    r = rng(3); y = v[:, 1]; x = v[:, 0]; z = v[:, 2]
    base = np.array((.78, .17, .06), np.float32); claro = np.array((.95, .45, .16), np.float32); oscuro = np.array((.40, .07, .03), np.float32)
    c = np.tile(base, (len(v), 1))
    man = .5+.5*np.sin(x*140)*np.sin(z*120+2)                                  # moteado
    c = mezcla(c, np.tile(claro, (len(v), 1)), .55*man*suave(.04, .075, y))
    c = mezcla(c, np.tile(oscuro, (len(v), 1)), suave(.028, .010, y)*.6)       # vientre oscuro
    # patas: más oscuras con articulaciones claras
    pata = (np.abs(x) > .095).astype(np.float32)
    c = mezcla(c, np.tile((.55, .11, .04), (len(v), 1)), pata*.8)
    jn = np.maximum(np.exp(-((np.abs(x)-.150)/.012)**2), np.exp(-((np.abs(x)-.205)/.012)**2))*pata
    c = mezcla(c, np.tile((.95, .62, .30), (len(v), 1)), jn*.7)
    # ojos negros
    ojo = (y > .09) & (np.abs(x) > .02)
    c = mezcla(c, np.tile((.02, .02, .02), (len(v), 1)), ojo*1.0)
    return ao_c(c*.92, ao, .5)

def crab_pinza(v, n, ao, e3, S):
    # v relativo al hombro; la punta (z grande) más clara
    z = v[:, 2]; c = np.tile((.78, .17, .06), (len(v), 1)).astype(np.float32)
    c = mezcla(c, np.tile((.95, .46, .17), (len(v), 1)), .5*suave(.06, .20, z))
    c = mezcla(c, np.tile((.96, .86, .70), (len(v), 1)), suave(.16, .21, z))    # puntas de los dedos casi blancas
    return ao_c(c*.92, ao, .5)

ESPECIES = {'cangrejo': cangrejo}

if __name__ == '__main__':
    pedidas = [a for a in sys.argv[2:]]
    for nom in pedidas:
        print('==', nom); ps = ESPECIES[nom](); pickle.dump(ps, open(os.path.join(CACHE, nom+'.pkl'), 'wb'))
    todas = []
    for f in sorted(os.listdir(CACHE)):   # todas las especies cacheadas (cada fauna_<especie>.py deja su .pkl aquí)
        if f.endswith('.pkl'): todas += pickle.load(open(os.path.join(CACHE, f), 'rb'))
    nb = escribe(todas, os.path.join(SAL, 'fauna.glb')); print('fauna.glb', round(nb/1e6, 2), 'MB', len(todas), 'piezas')
