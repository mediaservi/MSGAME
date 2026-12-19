"""DINO SKY · Triceratops (escala de modelado; en el juego x2,2). python3 trike.py [res] [tris]"""
import sys
from dcomun import *
res = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
tris = int(sys.argv[2]) if len(sys.argv) > 2 else 16000
D = Dino('trike'); H = D.hueso
H('raiz', (0, 1.15, .2)); H('pecho', (0, 1.15, -.6), 'raiz'); H('cuello', (0, 1.2, -1.0), 'pecho'); H('cabeza', (0, 1.25, -1.3), 'cuello'); H('mandibula', (0, 1.0, -1.55), 'cabeza')
H('cola1', (0, 1.1, 1.0), 'raiz'); H('cola2', (0, .85, 1.6), 'cola1')
H('pata_d1', (.42, 1.0, -.6), 'pecho', par=True); H('pata_d2', (.46, .5, -.62), 'pata_d1', par=True)
H('pata_t1', (.42, 1.05, .65), 'raiz', par=True); H('pata_t2', (.46, .52, .7), 'pata_t1', par=True)
D.ell((0, 1.15, .1), (.64, .62, .97), hueso='raiz', k=.2)
D.ell((0, 1.1, -.6), (.56, .56, .52), hueso='pecho', k=.2)
D.cap((0, 1.15, -.9), (0, 1.22, -1.3), .43, .37, hueso='cuello', k=.15)
D.ell((0, 1.2, -1.6), (.34, .33, .43), hueso='cabeza', k=.12)
D.cap((0, 1.14, -1.75), (0, 1.03, -2.18), .27, .14, hueso='cabeza', k=.1)
D.ell((0, .97, -2.24), (.085, .13, .12), hueso='cabeza', tag='pico', k=.05)
D.ell((0, .98, -1.75), (.2, .1, .36), rot([1, 0, 0], .12), hueso='mandibula', k=.05)
Rg = rot([1, 0, 0], .5)
D.ell((0, 1.66, -1.2), (.74, .64, .085), Rg, hueso='cabeza', tag='gola', k=.1)
for i in range(11):
    a = -1.25 + i * .25
    D.ell(tuple(V(0, 1.66, -1.2) + Rg @ V(np.sin(a) * .74, np.cos(a) * .64, 0)), (.075, .075, .06), Rg, hueso='cabeza', tag='borde', k=.04)
D.cap((.2, 1.45, -1.72), (.33, 1.98, -2.25), .09, .016, hueso='cabeza', tag='cuerno', k=.05, par=True)
D.cap((0, 1.2, -2.04), (0, 1.47, -2.2), .085, .02, hueso='cabeza', tag='cuerno', k=.05)
D.ell((.3, 1.27, -1.78), (.078, .078, .078), hueso='cabeza', tag='ojo', k=.008, par=True)
D.ell((.33, 1.08, -1.55), (.1, .1, .14), hueso='cabeza', k=.08, par=True)
D.cap((0, 1.1, 1.0), (0, .85, 1.6), .42, .23, hueso='cola1', k=.2)
D.cap((0, .85, 1.6), (0, .62, 2.3), .23, .04, hueso='cola2', k=.1)
D.cap((.42, 1.0, -.6), (.46, .5, -.62), .23, .17, hueso='pata_d1', k=.14, par=True)
D.cap((.46, .5, -.62), (.46, .18, -.6), .17, .16, hueso='pata_d2', k=.08, par=True)
D.ell((.46, .1, -.66), (.18, .1, .2), hueso='pata_d2', k=.07, par=True)
D.cap((.42, 1.05, .65), (.46, .52, .7), .28, .19, hueso='pata_t1', k=.14, par=True)
D.cap((.46, .52, .7), (.46, .18, .72), .19, .17, hueso='pata_t2', k=.08, par=True)
D.ell((.46, .1, .68), (.19, .1, .22), hueso='pata_t2', k=.07, par=True)
for z0, hz in ((-.66, 'pata_d2'), (.68, 'pata_t2')):
    for dx in (-.11, 0, .11):
        D.ell((.46 + dx, .05, z0 - .18 + abs(dx) * .25), (.042, .045, .045), hueso=hz, tag='una', k=.01, par=True)

def pinta(c):
    P, N = c.P, c.N; n = len(P)
    col, pz = piel(c, '#cf8c48', '#8f5a2c', '#f3dfb0', s=7, f_man=1.5, corte=(.5, .66), tam=.055)
    rug = np.full(n, .68); met = np.zeros(n)
    # gola: centro mas oscuro, anillo rojizo y borde crema
    g = c.es('gola', .003, .03) * sstep(1.35, 1.5, P[:, 1])
    q = (P - np.array([0, 1.66, -1.2])) @ Rg; rr = np.sqrt((q[:, 0] / .74) ** 2 + (q[:, 1] / .64) ** 2)
    gc = mix(rgb('#b5683a'), rgb('#e2703a'), sstep(.45, .7, rr)); gc = mix(gc, rgb('#f0d39a'), sstep(.8, .95, rr))
    gc = mix(gc, rgb('#7a4424'), (1 - sstep(.0, .12, np.abs(((np.arctan2(q[:, 0], q[:, 1]) * 3.2) % 1) - .5))) * sstep(.75, .3, rr) * .5)
    col = mix(col, gc, g)
    col, rug, met, _ = pon(c, col, rug, met, 'borde', rgb('#f2e2b6'), .55, a=.004, b=.02)
    hc = mix(rgb('#8a6a48'), rgb('#f6ecd0'), sstep(1.45, 1.75, P[:, 1] + (P[:, 2] + 1.7) * -.4))
    col, rug, met, k = pon(c, col, rug, met, 'cuerno', hc, .35, a=.004, b=.02)
    col, rug, met, _ = pon(c, col, rug, met, 'pico', rgb('#e0bd74'), .4, a=.004, b=.03)
    col, rug, met, _ = pon(c, col, rug, met, 'una', rgb('#efe6c8'), .4)
    boca = (1 - sstep(.0, .012, np.abs(P[:, 1] - (1.02 + .1 * sstep(-2.1, -1.6, P[:, 2]) * sstep(-1.5, -1.62, P[:, 2]) + (P[:, 2] + 2.2) * .12)))) * sstep(-1.55, -1.7, P[:, 2]) * sstep(-2.2, -2.1, P[:, 2]) * sstep(.08, .16, np.abs(P[:, 0]))
    col = mix(col, rgb('#5a3418'), boca * .85)
    ojos(c, col, rug, met, (.3, 1.27, -1.78), (.8, .08, -.6), iris='#5a3a1a', k_iris=.75, k_pup=.5)
    return col, rug, met

def altura(P, c):
    h = escamas(P, .055, .0026)
    if c is None: return h
    liso = np.clip(c.es('una') + c.es('cuerno', .004, .02) + (c.tag('ojo') < .01), 0, 1)
    est = c.es('cuerno', .004, .02) * (fbm(P * np.array([4.0, 1, 4]), 14, 2, 3) - .5) * .002
    return h * (1 - liso) + est

if __name__ == '__main__':
    D.nombre = 'trike_l'
    construye(D, 'out', .022, tris, res, pinta, altura, fuerza=1.0, sigma=.08, extra={'escala': 2.2})
