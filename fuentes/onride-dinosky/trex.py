"""DINO SKY · T-Rex de pie, guardian del corral (escala de modelado; en el juego x2,4). python3 trex.py [res] [tris]"""
import sys
from dcomun import *
res = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
tris = int(sys.argv[2]) if len(sys.argv) > 2 else 18000
D = Dino('trex'); H = D.hueso
H('raiz', (0, 1.75, .3)); H('pecho', (0, 1.85, -.55), 'raiz'); H('cuello', (0, 2.0, -1.1), 'pecho'); H('cabeza', (0, 2.3, -1.6), 'cuello'); H('mandibula', (0, 2.14, -1.72), 'cabeza')
H('cola1', (0, 1.75, 1.1), 'raiz'); H('cola2', (0, 1.8, 1.9), 'cola1'); H('cola3', (0, 1.76, 2.65), 'cola2'); H('cola4', (0, 1.68, 3.25), 'cola3')
H('pata1', (.45, 1.7, .3), 'raiz', par=True); H('pata2', (.52, 1.02, -.02), 'pata1', par=True); H('pata3', (.52, .5, .45), 'pata2', par=True)
H('brazo', (.4, 1.55, -1.05), 'pecho', par=True)
# tronco
D.ell((0, 1.75, .3), (.62, .68, .95), hueso='raiz', k=.22)
D.ell((0, 1.72, -.5), (.6, .66, .75), hueso='pecho', k=.22)
D.ell((0, 1.5, -.2), (.5, .45, .9), hueso='raiz', k=.2)                       # panza
D.cap((0, 1.95, -1.0), (0, 2.28, -1.6), .46, .4, hueso='cuello', k=.2)
# cabeza grande y cuadrada
D.ell((0, 2.4, -1.9), (.43, .42, .52), hueso='cabeza', k=.14)
D.ell((0, 2.36, -2.5), (.34, .3, .52), hueso='cabeza', k=.14)
D.ell((0, 2.3, -2.9), (.28, .22, .2), hueso='cabeza', k=.1)                   # morro
D.ell((0, 2.02, -2.3), (.31, .14, .66), hueso='mandibula', k=.05)
D.ell((0, 2.0, -1.85), (.36, .2, .3), hueso='mandibula', k=.08)               # carrillo
for sx in (1, -1):
    D.ell((sx * .3, 2.68, -1.98), (.15, .1, .24), rot([0, 0, 1], -sx * .35), hueso='cabeza', k=.06)   # ceja fiera
    D.ell((sx * .31, 2.55, -2.04), (.085, .085, .085), hueso='cabeza', tag='ojo', k=.008)
    D.ell((sx * .16, 2.5, -2.92), (.045, .03, .05), hueso='cabeza', tag='hoyo', k=.015, op='sub')
    for i in range(7):
        z = -2.2 - i * .12; x = sx * (.33 - i * .018 - max(0, i - 4) * .03)
        D.cap((x, 2.2, z), (x * 1.02, 2.04 + (i % 2) * .025, z), .042, .01, hueso='cabeza', tag='diente', k=.006)
    for i in range(6):
        z = -2.14 - i * .12; x = sx * (.27 - i * .017 - max(0, i - 3) * .03)
        D.cap((x, 2.1, z), (x, 2.22 - (i % 2) * .02, z), .034, .009, hueso='mandibula', tag='diente', k=.006)
# bracitos
D.cap((.4, 1.55, -1.05), (.46, 1.3, -1.28), .095, .065, hueso='brazo', k=.06, par=True)
D.cap((.46, 1.3, -1.28), (.44, 1.2, -1.5), .06, .045, hueso='brazo', k=.04, par=True)
for dx in (-.035, .035):
    D.cap((.44 + dx, 1.2, -1.5), (.44 + dx * 1.8, 1.1, -1.6), .028, .008, hueso='brazo', tag='garra', k=.01, par=True)
# patas de ave gigante
D.ell((.5, 1.5, .25), (.32, .64, .52), rot([1, 0, 0], .35), hueso='pata1', k=.14, par=True)
D.cap((.52, 1.05, -.02), (.52, .5, .45), .21, .13, hueso='pata2', k=.1, par=True)
D.cap((.52, .5, .45), (.52, .16, .2), .125, .12, hueso='pata3', k=.06, par=True)
D.ell((.52, .1, -.02), (.2, .1, .36), hueso='pata3', k=.07, par=True)
for dx in (-.13, 0, .13):
    D.cap((.52 + dx, .09, -.28), (.52 + dx * 1.5, .04, -.5 + abs(dx) * .5), .055, .012, hueso='pata3', tag='garra', k=.012, par=True)
# cola de contrapeso
cola = [((0, 1.75, 1.1), .5), ((0, 1.8, 1.9), .37), ((0, 1.76, 2.65), .25), ((0, 1.68, 3.25), .14), ((0, 1.6, 3.8), .035)]
for i in range(4):
    D.cap(cola[i][0], cola[i + 1][0], cola[i][1], cola[i + 1][1], hueso='cola%d' % (i + 1), k=.2 if i < 2 else .09)

def pinta(c):
    P, N = c.P, c.N; n = len(P)
    col, pz = piel(c, '#9a62b4', '#5e3a86', '#f3e2cc', s=11, f_man=1.3, corte=(.42, .6), tam=.06)
    fr = sstep(.5, .9, np.sin(P[:, 2] * 4.4 + np.abs(P[:, 0]) * 2.2 + fbm(P, 1.2, 2, 8) * 3) * .5 + .5) * sstep(.15, .7, N[:, 1]) * (1 - pz)
    col = mix(col, rgb('#4a2c74'), fr * .55)
    rug = np.full(n, .68); met = np.zeros(n)
    col, rug, met, _ = pon(c, col, rug, met, 'garra', rgb('#3c2f3a'), .4)
    # interior de la boca rosado
    den = (np.abs(P[:, 0]) < .27) * sstep(-1.75, -1.95, P[:, 2]) * (np.abs(P[:, 1] - 2.14) < .07)
    col = mix(col, rgb('#c8506a'), den * .9)
    col, rug, met, _ = pon(c, col, rug, met, 'diente', rgb('#fbf4e0'), .3, a=.002, b=.008)
    ojos(c, col, rug, met, (.31, 2.55, -2.04), (.75, -.05, -.65), iris='#f2b81a', k_iris=.8, k_pup=.36)
    return col, rug, met

def altura(P, c):
    h = escamas(P, .06, .0028)
    if c is None: return h
    return h * (1 - np.clip(c.es('garra') + c.es('diente', .002, .008) + (c.tag('ojo') < .01), 0, 1))

if __name__ == '__main__':
    construye(D, 'out', .014, tris, res, pinta, altura, fuerza=1.0, sigma=.09, extra={'escala': 2.4})
