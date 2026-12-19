"""DINO SKY · montura biplaza del Pteranodon (rigida, cuelga del hueso raiz). python3 montura.py [res]"""
import sys
from dlib import *
PI = np.pi
res = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
D = Dino('montura')
# manta sobre el lomo
D.ell((0, .4, .12), (.7, .17, .62), tag='manta', k=.03)
D.torus((0, .44, .12), 1.0, .04, esc=(.66, 1, .58), tag='ribete', k=.01)
# asientos y respaldos
for sx in (1,):
    D.ell((.27, .6, .22), (.235, .075, .26), tag='cojin', k=.02, par=True)
    D.box((.27, .86, .52), (.2, .2, .045), rot([1, 0, 0], -.16), rad=.045, tag='cojin', k=.02, par=True)
D.box((0, .8, .59), (.52, .25, .022), rot([1, 0, 0], -.16), rad=.02, tag='madera', k=.01)
D.cap((.5, .5, .62), (.5, 1.07, .53), .028, tag='madera', k=.01, par=True)
D.ell((.5, 1.09, .53), (.045, .045, .045), tag='metal', k=.004, par=True)
# alza de Mevi (a la izquierda, x<0)
D.ell((-.27, .69, .2), (.2, .06, .22), tag='alza', k=.015)
# barra de agarre con dos postes
D.cap((.44, .46, -.4), (.44, .88, -.44), .032, .028, tag='madera', k=.012, par=True)
D.cap((-.52, .88, -.44), (.52, .88, -.44), .03, tag='madera', k=.012)
D.ell((.55, .88, -.44), (.04, .042, .042), tag='metal', k=.004, par=True)
D.torus((.44, .68, -.42), .04, .011, tag='metal', k=.003, par=True)
# estribos de cuero a los lados y hojas
D.cap((.66, .38, .1), (.72, .02, .12), .022, .02, tag='correa', k=.008, par=True)
D.torus((.72, -.05, .12), .075, .016, rot([0, 0, 1], PI / 2), tag='metal', k=.004, par=True)
for i, (z, a, l) in enumerate(((-.38, .5, .3), (-.18, .2, .36), (.62, -.35, .34), (.42, -.1, .28))):
    R = rot([0, 1, 0], a) @ rot([0, 0, 1], -.75)
    D.ell((.72 + .05 * (i % 2), .26, z), (l, .012, .1), R, tag='hoja', k=.006, par=True)
# alforja trasera
D.box((0, .52, .78), (.3, .12, .12), rad=.06, tag='cojin', k=.02)
D.cap((-.22, .62, .8), (.22, .62, .8), .022, tag='correa', k=.006)

def pinta(c):
    P, N = c.P, c.N; n = len(P)
    # manta tejida: franjas en zigzag
    u = P[:, 2] * 9 + np.abs(((P[:, 0] * 7) % 1) - .5) * 1.2
    fr = (u % 3)
    mc = mix(rgb('#c8452b'), rgb('#f2c14e'), sstep(.9, 1.0, fr) * (1 - sstep(1.4, 1.5, fr)))
    mc = mix(mc, rgb('#1f8fa3'), sstep(1.9, 2.0, fr) * (1 - sstep(2.5, 2.6, fr)))
    mc = mc * (0.86 + .28 * vnoise(P, 260, 1) * vnoise(P * np.array([1, 1, 4.0]), 90, 2))[:, None]
    col = mc.copy(); rug = np.full(n, .85); met = np.zeros(n)
    def pon(tag, color, r, m=0, a=.003, b=.011):
        nonlocal col, rug, met
        k = c.es(tag, a, b); col = mix(col, color, k); rug = rug * (1 - k) + r * k; met = met * (1 - k) + m * k; return k
    pon('ribete', rgb('#f2c14e') * (0.85 + .3 * vnoise(P, 200, 4))[:, None], .8)
    cu = rgb('#a8642f') * (0.82 + .3 * fbm(P, 18, 3, 3))[:, None]
    k = pon('cojin', cu, .5)
    pon('alza', rgb('#7ac043') * (0.9 + .2 * fbm(P, 30, 2, 6))[:, None], .7)
    veta = fbm(P * np.array([1.0, 6, 6]), 6, 3, 9)
    pon('madera', mix(rgb('#8a5a2b'), rgb('#5e3a18'), sstep(.35, .7, veta)), .55)
    pon('correa', rgb('#6e4120') * (0.85 + .3 * fbm(P, 30, 2, 2))[:, None], .55)
    hv = rgb('#4f9e2c') * (0.8 + .4 * fbm(P, 9, 2, 12))[:, None]
    pon('hoja', hv, .45)
    pon('metal', rgb('#d4a83e'), .3, 1)
    return col, rug, met

def altura(P, c):
    h = (vnoise(P, 260, 1) - .5) * .0012
    if c is None: return h
    cu = np.clip(c.es('cojin', .003, .011) + c.es('correa', .003, .011), 0, 1); ma = c.es('madera', .003, .011); me = c.es('metal', .003, .011); ho = c.es('hoja', .003, .011)
    h = h * (1 - np.clip(cu + ma + me + ho, 0, 1))
    h = h + cu * (fbm(P, 70, 2, 3) - .5) * .0014
    h = h + ma * (fbm(P * np.array([1.0, 6, 6]), 12, 3, 9) - .5) * .003
    h = h + ho * (-(1 - sstep(0, .012, np.abs(((P[:, 2] * 9 + P[:, 1] * 5) % .25) - .125))) * .0012)
    return h

if __name__ == '__main__':
    construye(D, 'out', .008, 14000, res, pinta, altura, fuerza=1.0)
