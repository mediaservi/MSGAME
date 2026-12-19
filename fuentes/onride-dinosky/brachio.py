"""DINO SKY · Brachiosaurus (a escala de modelado: en el juego se amplia x3,2). python3 brachio.py [res] [tris]"""
import sys
from dcomun import *
res = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
tris = int(sys.argv[2]) if len(sys.argv) > 2 else 16000
D = Dino('brachio'); H = D.hueso
H('raiz', (0, 1.7, 0)); H('pecho', (0, 1.9, -.7), 'raiz'); H('cuello1', (0, 2.2, -1.1), 'pecho'); H('cuello2', (0, 2.9, -1.6), 'cuello1'); H('cuello3', (0, 3.6, -1.95), 'cuello2')
H('cabeza', (0, 4.2, -2.2), 'cuello3'); H('cola1', (0, 1.6, 1.2), 'raiz'); H('cola2', (0, 1.2, 2.0), 'cola1'); H('cola3', (0, .78, 2.9), 'cola2')
H('pata_d1', (.42, 1.7, -.75), 'pecho', par=True); H('pata_d2', (.45, .95, -.8), 'pata_d1', par=True)
H('pata_t1', (.4, 1.45, .8), 'raiz', par=True); H('pata_t2', (.44, .8, .72), 'pata_t1', par=True)
D.ell((0, 1.75, 0), (.64, .68, 1.08), hueso='raiz', k=.2)
D.ell((0, 1.95, -.75), (.56, .62, .58), hueso='pecho', k=.2)
D.ell((0, 1.62, .8), (.54, .57, .52), hueso='raiz', k=.2)
D.cap((0, 2.2, -1.1), (0, 2.9, -1.6), .44, .31, hueso='cuello1', k=.22)
D.cap((0, 2.9, -1.6), (0, 3.6, -1.95), .31, .24, hueso='cuello2', k=.12)
D.cap((0, 3.6, -1.95), (0, 4.22, -2.2), .24, .2, hueso='cuello3', k=.1)
D.ell((0, 4.38, -2.42), (.19, .17, .27), hueso='cabeza', k=.1)
D.ell((0, 4.29, -2.68), (.15, .115, .18), hueso='cabeza', k=.09)
D.ell((0, 4.56, -2.4), (.095, .1, .15), hueso='cabeza', k=.07)
D.ell((.14, 4.44, -2.5), (.078, .078, .078), hueso='cabeza', tag='ojo', k=.008, par=True)
D.ell((.06, 4.37, -2.83), (.02, .012, .02), hueso='cabeza', tag='hoyo', k=.01, par=True, op='sub')
D.cap((0, 1.6, 1.2), (0, 1.2, 2.0), .4, .25, hueso='cola1', k=.2)
D.cap((0, 1.2, 2.0), (0, .78, 2.9), .25, .13, hueso='cola2', k=.1)
D.cap((0, .78, 2.9), (0, .55, 3.7), .13, .03, hueso='cola3', k=.08)
D.cap((.42, 1.7, -.75), (.45, .95, -.8), .26, .19, hueso='pata_d1', k=.14, par=True)
D.cap((.45, .95, -.8), (.45, .2, -.78), .19, .17, hueso='pata_d2', k=.08, par=True)
D.ell((.45, .11, -.83), (.2, .11, .22), hueso='pata_d2', k=.07, par=True)
D.cap((.4, 1.45, .8), (.44, .8, .72), .31, .21, hueso='pata_t1', k=.14, par=True)
D.cap((.44, .8, .72), (.44, .2, .85), .21, .18, hueso='pata_t2', k=.08, par=True)
D.ell((.44, .11, .8), (.21, .11, .24), hueso='pata_t2', k=.07, par=True)
for z0, hz in ((-.83, 'pata_d2'), (.8, 'pata_t2')):
    for dx in (-.12, 0, .12):
        D.ell((.45 + dx, .055, z0 - .2 + abs(dx) * .25), (.045, .05, .05), hueso=hz, tag='una', k=.01, par=True)

def pinta(c):
    P, N = c.P, c.N; n = len(P)
    col, pz = piel(c, '#74b24c', '#3f8438', '#e3eaa6', s=5, f_man=1.1, corte=(.45, .6), tam=.06)
    # franjas suaves en el lomo y el cuello
    fr = sstep(.55, .9, np.sin(P[:, 2] * 5.2 + P[:, 1] * 3.1 + fbm(P, 1.2, 2, 8) * 3) * .5 + .5) * sstep(.1, .7, N[:, 1]) * (1 - pz)
    col = mix(col, rgb('#2f7340'), fr * .3)
    # manto de teselas (como una jirafa verde): placas oscuras con junta clara en lomo, flancos, cuello y muslos
    d1, d2, cid = voronoi(P + fbm(P, 2.0, 2, 4)[:, None] * .06, .3, 7)
    junta = sstep(.0, .05, d2 - d1)
    zona = sstep(-.55, .1, N[:, 1]) * (1 - pz) * sstep(.75, 1.25, P[:, 1]) * (1 - sstep(4.2, 4.36, P[:, 1]))
    placa = mix(rgb('#2c6a3a'), rgb('#3f8a3e'), cid)
    col = mix(col, placa, junta * zona * .82)
    # calcetines oscuros en las patas
    col = mix(col, rgb('#2a5a34'), sstep(.55, .15, P[:, 1]) * .6)
    rug = np.full(n, .68); met = np.zeros(n)
    col, rug, met, _ = pon(c, col, rug, met, 'una', rgb('#efe6c8'), .4)
    # sonrisa y hocico
    cab = sstep(4.15, 4.25, P[:, 1]) * sstep(-2.3, -2.5, P[:, 2])
    boca = (1 - sstep(.0, .012, np.abs(P[:, 1] - (4.265 - .03 * sstep(-2.85, -2.5, P[:, 2]) + .035 * sstep(-2.62, -2.48, P[:, 2]))))) * cab * sstep(-2.44, -2.5, P[:, 2]) * sstep(.02, .06, np.abs(P[:, 0]) + .05)
    col = mix(col, rgb('#2c4a26'), boca * .85)
    col = mix(col, rgb('#f0a6a0'), sstep(.07, .02, np.linalg.norm(P - np.array([.17, 4.33, -2.56]) * np.where(P[:, 0:1] > 0, 1, np.array([-1, 1, 1])), axis=1)) * .35)
    ojos(c, col, rug, met, (.14, 4.44, -2.5), (.75, .1, -.65), iris='#5a3a1a', k_iris=.75, k_pup=.5)
    return col, rug, met

def altura(P, c):
    h = escamas(P, .06, .0026)
    if c is None: return h
    # arrugas en las articulaciones de las patas y el cuello
    arr = -(1 - sstep(0, .25, np.abs(np.sin(P[:, 1] * 38 + fbm(P, 3, 2, 2) * 4)))) * .0016 * sstep(1.0, .3, P[:, 1])
    liso = np.clip(c.es('una') + (c.tag('ojo') < .01), 0, 1)
    return (h + arr) * (1 - liso)

if __name__ == '__main__':
    construye(D, 'out', .016, tris, res, pinta, altura, fuerza=1.0, sigma=.09, extra={'escala': 3.2})
