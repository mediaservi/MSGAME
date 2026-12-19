"""DINO SKY · Ankylosaurus (escala de modelado; en el juego x2). python3 anky.py [res] [tris]"""
import sys
from dcomun import *
res = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
tris = int(sys.argv[2]) if len(sys.argv) > 2 else 16000
D = Dino('anky'); H = D.hueso
H('raiz', (0, .78, .1)); H('pecho', (0, .76, -.7), 'raiz'); H('cabeza', (0, .72, -1.3), 'pecho'); H('cola1', (0, .72, 1.1), 'raiz'); H('cola2', (0, .64, 1.75), 'cola1'); H('maza', (0, .6, 2.35), 'cola2')
H('pata_d1', (.55, .6, -.65), 'pecho', par=True); H('pata_d2', (.6, .32, -.66), 'pata_d1', par=True)
H('pata_t1', (.55, .62, .6), 'raiz', par=True); H('pata_t2', (.6, .32, .62), 'pata_t1', par=True)
D.ell((0, .78, 0), (.88, .5, 1.2), hueso='raiz', k=.2)
D.ell((0, .76, -.75), (.66, .44, .55), hueso='pecho', k=.2)
D.ell((0, .72, -1.55), (.34, .27, .37), hueso='cabeza', k=.12)
D.ell((0, .66, -1.85), (.24, .19, .2), hueso='cabeza', k=.1)
D.ell((0, .62, -2.0), (.16, .13, .1), hueso='cabeza', tag='pico', k=.05)
for sx_, y_, z_ in ((.3, .9, -1.35), (.34, .62, -1.38)):
    D.cap((sx_, y_, z_), (sx_ + .12, y_ + .05, z_ + .12), .07, .02, hueso='cabeza', tag='cuerno', k=.04, par=True)
D.ell((.27, .8, -1.72), (.062, .062, .062), hueso='cabeza', tag='ojo', k=.008, par=True)
# coraza: filas de placas y puas a los lados
for iz in range(9):
    z = -1.0 + iz * .26; an = np.sqrt(max(1 - (z / 1.2) ** 2, .05))
    for ix in range(4):
        x = (.11 + ix * .21) * an * 1.05
        y = .78 + .5 * np.sqrt(max(1 - (x / .88) ** 2 - (z / 1.2) ** 2, 0)) - .02
        D.ell((x, y, z + (ix % 2) * .06), (.085, .06, .1), hueso='raiz' if z > -.45 else 'pecho', tag='placa', k=.03, par=True)
    xs = .86 * an
    D.cap((xs, .74, z), (xs + .2, .7, z + .05), .075, .015, hueso='raiz' if z > -.45 else 'pecho', tag='cuerno', k=.04, par=True)
D.cap((0, .72, 1.1), (0, .64, 1.75), .3, .17, hueso='cola1', k=.2)
D.cap((0, .64, 1.75), (0, .6, 2.35), .17, .11, hueso='cola2', k=.08)
D.ell((.14, .6, 2.55), (.2, .17, .22), hueso='maza', tag='maza', k=.06, par=True)
D.ell((0, .6, 2.5), (.14, .16, .2), hueso='maza', tag='maza', k=.06)
D.cap((.55, .6, -.65), (.6, .32, -.66), .2, .16, hueso='pata_d1', k=.12, par=True)
D.cap((.6, .32, -.66), (.6, .15, -.66), .16, .15, hueso='pata_d2', k=.06, par=True)
D.ell((.6, .09, -.7), (.17, .09, .19), hueso='pata_d2', k=.06, par=True)
D.cap((.55, .62, .6), (.6, .32, .62), .23, .17, hueso='pata_t1', k=.12, par=True)
D.cap((.6, .32, .62), (.6, .15, .62), .17, .16, hueso='pata_t2', k=.06, par=True)
D.ell((.6, .09, .58), (.18, .09, .2), hueso='pata_t2', k=.06, par=True)
for z0, hz in ((-.7, 'pata_d2'), (.58, 'pata_t2')):
    for dx in (-.1, 0, .1):
        D.ell((.6 + dx, .045, z0 - .17 + abs(dx) * .25), (.04, .04, .042), hueso=hz, tag='una', k=.01, par=True)

def pinta(c):
    P, N = c.P, c.N; n = len(P)
    col, pz = piel(c, '#6f93b0', '#44688a', '#f1e4c0', s=13, f_man=1.6, corte=(.5, .68), tam=.05)
    rug = np.full(n, .7); met = np.zeros(n)
    pl = rgb('#dcc48e') * (0.85 + .3 * fbm(P, 7, 2, 4))[:, None]
    col, rug, met, _ = pon(c, col, rug, met, 'placa', pl, .55, a=.004, b=.03)
    col, rug, met, _ = pon(c, col, rug, met, 'maza', rgb('#cdb27c') * (0.85 + .3 * fbm(P, 7, 2, 4))[:, None], .55, a=.004, b=.04)
    col, rug, met, _ = pon(c, col, rug, met, 'cuerno', rgb('#f2e6c4'), .4, a=.004, b=.03)
    col, rug, met, _ = pon(c, col, rug, met, 'pico', rgb('#d8c08a'), .45, a=.004, b=.03)
    col, rug, met, _ = pon(c, col, rug, met, 'una', rgb('#efe6c8'), .4)
    boca = (1 - sstep(.0, .011, np.abs(P[:, 1] - (.6 + (P[:, 2] + 2.0) * .12)))) * sstep(-1.5, -1.62, P[:, 2]) * sstep(-2.08, -2.0, P[:, 2]) * sstep(.05, .12, np.abs(P[:, 0]))
    col = mix(col, rgb('#2c3f52'), boca * .8)
    ojos(c, col, rug, met, (.27, .8, -1.72), (.8, .1, -.6), iris='#5a3a1a', k_iris=.75, k_pup=.5)
    return col, rug, met

def altura(P, c):
    h = escamas(P, .05, .0026)
    if c is None: return h
    pl = np.clip(c.es('placa', .004, .03) + c.es('maza', .004, .04), 0, 1)
    liso = np.clip(c.es('una') + c.es('cuerno', .004, .03) + (c.tag('ojo') < .01), 0, 1)
    return h * (1 - liso) * (1 - pl) + pl * (fbm(P, 16, 3, 6) - .5) * .005

if __name__ == '__main__':
    D.nombre = 'anky_l'
    construye(D, 'out', .022, tris, res, pinta, altura, fuerza=1.0, sigma=.08, extra={'escala': 2.0})
