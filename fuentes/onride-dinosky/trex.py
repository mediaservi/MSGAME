"""DINO SKY · T-Rex «Dormilon», tumbado y dormido (escala de modelado; en el juego x2,6). python3 trex.py [res] [tris]"""
import sys
from dcomun import *
res = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
tris = int(sys.argv[2]) if len(sys.argv) > 2 else 18000
D = Dino('trex'); H = D.hueso
Rc = rot([0, 1, 0], .28); Hc = V(-.2, .58, -2.05)
L = lambda x, y, z: tuple(Hc + Rc @ V(x, y, z))
H('raiz', (0, .6, 0)); H('pecho', (0, .55, -.8), 'raiz'); H('cuello', (0, .6, -1.1), 'pecho'); H('cabeza', (-.12, .5, -1.6), 'cuello'); H('mandibula', L(0, -.26, .12), 'cabeza')
H('cola1', (0, .6, 1.3), 'raiz'); H('cola2', (.35, .45, 2.1), 'cola1'); H('cola3', (1.0, .32, 2.7), 'cola2'); H('cola4', (1.8, .22, 3.0), 'cola3')
D.ell((0, .64, 0), (.72, .62, 1.15), hueso='raiz', k=.2)
D.ell((0, .66, .75), (.64, .6, .62), hueso='raiz', k=.2)
D.ell((0, .57, -.8), (.56, .52, .56), hueso='pecho', k=.2)
D.cap((0, .62, -1.1), (-.12, .58, -1.6), .47, .45, hueso='cuello', k=.18)
D.ell(L(0, 0, 0), (.5, .48, .6), Rc, hueso='cabeza', k=.14)
D.ell(L(0, -.04, -.7), (.42, .36, .56), Rc, hueso='cabeza', k=.12)
D.ell(L(0, -.4, -.5), (.37, .15, .66), Rc, hueso='mandibula', k=.04)
for sx in (1, -1):
    D.ell(L(sx * .36, .32, -.14), (.14, .1, .18), Rc, hueso='cabeza', k=.07)            # arco de la ceja
    D.ell(L(sx * .42, .17, -.2), (.11, .09, .12), Rc, hueso='cabeza', tag='parpado', k=.03)
    D.ell(L(sx * .17, .2, -1.2), (.04, .028, .04), Rc, hueso='cabeza', tag='hoyo', k=.015, op='sub')
    for i in range(5):
        D.cap(L(sx * (.37 - i * .025), -.27, -.5 - i * .15), L(sx * (.38 - i * .025), -.43, -.5 - i * .15), .045, .012, hueso='cabeza', tag='diente', k=.008)
D.cap((.45, .36, -1.0), (.52, .2, -1.3), .085, .06, hueso='pecho', k=.06, par=True)
for dx in (-.03, .03):
    D.cap((.52 + dx, .2, -1.3), (.53 + dx * 2, .12, -1.42), .03, .008, hueso='pecho', tag='garra', k=.012, par=True)
D.ell((.7, .62, .7), (.36, .56, .62), hueso='raiz', k=.12, par=True)
D.cap((.86, .36, .45), (.94, .17, -.3), .2, .14, hueso='raiz', k=.1, par=True)
D.ell((.95, .12, -.5), (.18, .11, .28), hueso='raiz', k=.06, par=True)
for dx in (-.09, 0, .09):
    D.cap((.95 + dx * 1.2, .09, -.7), (.95 + dx * 1.7, .05, -.9), .05, .012, hueso='raiz', tag='garra', k=.012, par=True)
cola = [((0, .6, 1.3), .5), ((.35, .45, 2.1), .36), ((1.0, .32, 2.7), .24), ((1.8, .22, 3.0), .14), ((2.55, .14, 2.85), .04)]
for i in range(4):
    D.cap(cola[i][0], cola[i + 1][0], cola[i][1], cola[i + 1][1], hueso='cola%d' % (i + 1), k=.18 if i < 2 else .08)

def pinta(c):
    P, N = c.P, c.N; n = len(P)
    col, pz = piel(c, '#9a62b4', '#5e3a86', '#f3e2cc', s=11, f_man=1.3, corte=(.46, .62), tam=.06)
    fr = sstep(.5, .9, np.sin(P[:, 2] * 4.4 + np.abs(P[:, 0]) * 2.2 + fbm(P, 1.2, 2, 8) * 3) * .5 + .5) * sstep(.15, .7, N[:, 1]) * (1 - pz)
    col = mix(col, rgb('#4a2c74'), fr * .5)
    rug = np.full(n, .68); met = np.zeros(n)
    col, rug, met, _ = pon(c, col, rug, met, 'garra', rgb('#3c2f3a'), .4)
    col, rug, met, _ = pon(c, col, rug, met, 'diente', rgb('#fbf4e0'), .3, a=.002, b=.008)
    # ojos cerrados: una curva oscura feliz sobre el parpado
    q = (P - Hc) @ Rc
    for sx in (1, -1):
        dx = q[:, 2] + .2; arco = .17 - .045 + 7.0 * dx * dx
        k = (1 - sstep(.0, .012, np.abs(q[:, 1] - arco))) * (np.abs(dx) < .11) * (q[:, 0] * sx > .3) * c.es('parpado', .003, .03)
        col = mix(col, rgb('#2a183a'), k * .9)
    # mejillas sonrosadas y linea de la boca
    boca = (1 - sstep(.0, .014, np.abs(q[:, 1] - (-.27 + .07 * sstep(-.2, .3, q[:, 2]))))) * (q[:, 2] < .36) * (q[:, 2] > -1.22) * (np.abs(q[:, 0]) > .14) * (1 - c.es('diente', .002, .02))
    col = mix(col, rgb('#3a2250'), boca * .7 * (np.linalg.norm(P - np.asarray(Hc), axis=1) < 1.6))
    return col, rug, met

def altura(P, c):
    h = escamas(P, .06, .0028)
    if c is None: return h
    return h * (1 - np.clip(c.es('garra') + c.es('diente', .002, .008), 0, 1))

if __name__ == '__main__':
    construye(D, 'out', .014, tris, res, pinta, altura, fuerza=1.0, sigma=.09, extra={'escala': 2.6})
