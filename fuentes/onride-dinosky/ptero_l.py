"""DINO SKY · Pteranodon (montura del viaje y bandada). python3 ptero.py [res] [tris]"""
import sys
from dlib import *
PI = np.pi
res = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
tris = int(sys.argv[2]) if len(sys.argv) > 2 else 26000

D = Dino('ptero')
H = D.hueso
H('raiz', (0, 0, 0)); H('pecho', (0, 0, -.55), 'raiz'); H('cuello1', (0, .12, -1.05), 'pecho'); H('cuello2', (0, .36, -1.5), 'cuello1')
H('cabeza', (0, .58, -1.95), 'cuello2'); H('mandibula', (0, .5, -2.38), 'cabeza'); H('cola', (0, 0, 1.0), 'raiz')
H('ala1', (.5, .2, -.55), 'pecho', par=True); H('ala2', (1.55, .3, -.8), 'ala1', par=True); H('ala3', (3.0, .26, -.6), 'ala2', par=True); H('ala4', (4.3, .2, -.1), 'ala3', par=True)
H('pierna1', (.32, -.2, .7), 'raiz', par=True); H('pierna2', (.42, -.42, 1.2), 'pierna1', par=True)

# cuerpo
D.ell((0, 0, .05), (.6, .5, 1.1), hueso='raiz', k=.15)
D.ell((0, -.03, -.6), (.52, .48, .62), hueso='pecho', k=.15)
D.cap((0, .05, -1.0), (0, .3, -1.45), .31, .25, hueso='cuello1', k=.16)
D.cap((0, .3, -1.45), (0, .55, -1.9), .25, .21, hueso='cuello2', k=.14)
# cabeza
D.ell((0, .64, -2.2), (.28, .26, .37), hueso='cabeza', k=.12)
D.ell((0, .56, -2.5), (.2, .17, .25), hueso='cabeza', k=.1)
D.cap((0, .6, -2.5), (0, .5, -3.62), .15, .028, hueso='cabeza', tag='pico', k=.07)
D.cap((0, .46, -2.42), (0, .28, -3.38), .105, .022, hueso='mandibula', tag='pico', k=.03)
D.ell((0, 1.0, -1.75), (.055, .15, .52), rot([1, 0, 0], -.42), hueso='cabeza', tag='cresta', k=.09)
D.ell((.185, .72, -2.43), (.125, .125, .125), hueso='cabeza', tag='ojo', k=.012, par=True)
D.ell((.18, .855, -2.4), (.1, .03, .1), rot([0, 0, 1], -.18), hueso='cabeza', k=.05, par=True)   # ceja
# gafas de aviador subidas a la frente + correa
Rg = rot([1, 0, 0], -1.0)
D.torus((.125, .9, -2.2), .092, .022, Rg, hueso='cabeza', tag='metal', k=.006, par=True)
D.ell((.125, .9, -2.2), (.085, .028, .085), Rg, hueso='cabeza', tag='lente', k=.004, par=True)
D.box((0, .9, -2.2), (.045, .014, .02), Rg, rad=.01, hueso='cabeza', tag='metal', k=.006)
D.torus((0, .73, -2.13), 1.0, .05, rot([1, 0, 0], .52), esc=(.283, 1, .345), hueso='cabeza', tag='correa', k=.004)
# cola y patas
D.cap((0, -.02, 1.0), (0, -.1, 1.78), .22, .03, hueso='cola', k=.14)
D.cap((.3, -.22, .65), (.4, -.42, 1.2), .17, .1, hueso='pierna1', k=.1, par=True)
D.cap((.4, -.42, 1.2), (.42, -.4, 1.75), .09, .055, hueso='pierna2', k=.05, par=True)
D.ell((.42, -.42, 1.88), (.085, .045, .15), hueso='pierna2', k=.04, par=True)
for dx in (-.07, 0, .07):
    D.cap((.42 + dx, -.43, 1.95), (.42 + dx * 1.6, -.47, 2.12), .028, .008, hueso='pierna2', tag='garra', k=.012, par=True)
# brazo del ala y dedos
D.cap((.5, .18, -.55), (1.55, .3, -.8), .15, .115, hueso='ala1', tag='brazo', k=.1, par=True)
D.cap((1.55, .3, -.8), (3.0, .26, -.6), .115, .08, hueso='ala2', tag='brazo', k=.06, par=True)
D.cap((3.0, .26, -.6), (4.3, .2, -.1), .078, .046, hueso='ala3', tag='brazo', k=.05, par=True)
D.cap((4.3, .2, -.1), (5.5, .14, .55), .046, .016, hueso='ala4', tag='brazo', k=.03, par=True)
for i, (dx, dz) in enumerate(((-.1, -.34), (.04, -.37), (.17, -.3))):
    D.cap((3.0, .25, -.62), (3.0 + dx, .2, -.62 + dz), .034, .009, hueso='ala2', tag='garra', k=.02, par=True)
# membrana
def y0(x, z):
    return .19 + .1 * sstep(.5, 1.55, x) - .15 * sstep(1.55, 5.5, x) - .3 * sstep(-.2, 1.25, z) * (1 - sstep(.4, 2.6, x))
D.poly([(.45, -.5), (1.55, -.78), (3.0, -.58), (4.3, -.08), (5.5, .57), (4.75, .52), (3.9, .62), (3.0, .82), (2.1, 1.02), (1.3, 1.2), (.75, 1.3), (.42, 1.15)],
       y0, .034, .012, hueso='ala1', tag='membrana', k=.05)
# arnes
D.torus((0, -.02, -.75), 1.0, .075, rot([1, 0, 0], PI / 2), esc=(.575, 1, .525), hueso='pecho', tag='correa', k=.004)
D.torus((0, 0, .58), 1.0, .075, rot([1, 0, 0], PI / 2), esc=(.565, 1, .475), hueso='raiz', tag='correa', k=.004)

TEAL = rgb('#1aa3b4'); TEAL_O = rgb('#0f7f93'); CREMA = rgb('#f7e6ae'); NAR = rgb('#f59a1c'); NAR_O = rgb('#e8701a'); AMA = rgb('#ffd36a')
CUERO = rgb('#7b4a24'); LATON = rgb('#d4a83e'); LENTE = rgb('#a9dff5'); GARRA = rgb('#4d3a2c'); MEMB = rgb('#f28f1e')


def y0b(x, z):
    return x * 0 + 1


def pinta(c):
    P, N = c.P, c.N; n = len(P); x = np.abs(P[:, 0])
    f1, f2, cid = voronoi(P, .05, 3)
    man = fbm(P, 2.2, 3, 5)
    dorso = sstep(-.25, .45, N[:, 1])
    col = mix(TEAL * .98, TEAL_O, sstep(.45, .7, man) * dorso * .9)
    col = col * (0.97 + .06 * cid)[:, None]
    # panza y garganta crema
    panza = sstep(-.05, -.5, N[:, 1]) * (1 - sstep(.75, 1.2, x)) * (1 - c.es('brazo', 0, .05))
    col = mix(col, CREMA * (0.98 + .03 * cid)[:, None], panza)
    # membrana
    mem = c.es('membrana', -.005, .02) * sstep(.035, .1, c.tag('brazo'))
    venas = sstep(.06, .0, np.abs(((x * 1.9 + P[:, 2] * 3.1 + fbm(P, 1.5, 2, 9) * 1.2) % .5) - .25) - .0) * .0
    mc = mix(MEMB, NAR_O, sstep(.3, .9, fbm(P, 1.1, 3, 11)) * .55)
    mc = mix(mc, AMA, sstep(0, -.6, N[:, 1]) * .3)
    nv = 1 - sstep(0, .06, np.abs(((x * 1.15 + fbm(P, .8, 2, 7) * .5) % .42) - .21))
    mc = mix(mc, rgb('#c9601a'), nv * .45)
    mc = mix(mc, rgb('#d9691c'), sstep(.25, .0, np.minimum(c.tag('membrana') * 0 + 1, 1) * 0 + (y0b(x, P[:, 2]))) * .0)
    borde = sstep(.09, .0, c.tag('brazo')) * .0
    col = mix(col, mc, mem)
    # pico y cresta
    pico = c.es('pico', 0, .02)
    tz = sstep(-2.5, -3.6, P[:, 2])
    pc = mix(NAR, AMA, tz * .45); pc = mix(pc, NAR_O, sstep(-.1, -.7, N[:, 1]) * .5)
    col = mix(col, pc, pico)
    cr = c.es('cresta', 0, .03) * sstep(.78, .9, P[:, 1])
    cc = mix(NAR, rgb('#e2531c'), sstep(.9, 1.3, P[:, 1] + .15 * np.sin(P[:, 2] * 26)))
    col = mix(col, cc, cr)
    # garras, correas, laton, lentes
    col = mix(col, GARRA, c.es('garra', .002, .01))
    cu = c.es('correa', .003, .01); col = mix(col, CUERO * (0.85 + .3 * fbm(P, 30, 2, 2))[:, None], cu)
    me = c.es('metal', .002, .008); col = mix(col, LATON, me)
    le = c.es('lente', .002, .007) * (1 - me); col = mix(col, LENTE, le)
    rug = np.full(n, .62); rug = rug * (1 - mem) + .5 * mem; rug = rug * (1 - pico) + .36 * pico
    rug = rug * (1 - cu) + .55 * cu; rug = rug * (1 - me) + .3 * me; rug = rug * (1 - le) + .06 * le
    met = me * 1.0
    # ojos
    for sx in (1, -1):
        ce = np.array([sx * .185, .72, -2.43]); dv = P - ce; dist = np.linalg.norm(dv, axis=1)
        m = (c.tag('ojo') < .012) & (P[:, 0] * sx > 0)
        if not m.any(): continue
        dn = dv[m] / dist[m][:, None]; mira = np.array([sx * .62, .12, -.77]); mira /= np.linalg.norm(mira)
        ang = np.arccos(np.clip(dn @ mira, -1, 1))
        e = np.ones((m.sum(), 3)) * .97
        e = mix(e, rgb('#8a4a12'), sstep(.62, .56, ang)); e = mix(e, rgb('#c9781e'), sstep(.5, .3, ang) * sstep(.26, .4, ang) * .7)
        e = mix(e, rgb('#0c0a08'), sstep(.36, .31, ang))
        br = np.array([sx * .5, .5, -.7]); br /= np.linalg.norm(br); e = mix(e, np.ones(3), sstep(.16, .1, np.arccos(np.clip(dn @ br, -1, 1))))
        e = mix(e, TEAL_O * .5, sstep(.012, .0, c.tag('ojo')[m] * 0 + (1.42 - ang) * .05))   # parpado en el borde
        col[m] = e; rug[m] = .05; met[m] = 0
    return col, rug, met


def altura(P, c):
    x = np.abs(P[:, 0])
    f1, f2, _ = voronoi(P, .05, 3)
    esc = -(1 - sstep(.0, .14, f2 - f1)) * .0022 + (fbm(P, 60, 2, 4) - .5) * .0003
    if c is None: return esc
    mem = c.es('membrana', -.005, .02) * sstep(.035, .1, c.tag('brazo'))
    # nervios de la membrana: abanico desde la muñeca y arrugas finas
    u = (P[:, 2] + .6) / np.maximum(x * .22 + .25, .1)
    nerv = -(1 - sstep(0, .05, np.abs(((x * 1.15 + fbm(P, .8, 2, 7) * .5) % .42) - .21))) * .0022
    cuerov = (fbm(P, 22, 3, 8) - .5) * .003 + nerv
    liso = c.es('pico', 0, .02) + c.es('lente', .002, .007) + c.es('metal', .002, .008) + (c.tag('ojo') < .012)
    h = esc * (1 - mem) + cuerov * mem
    h = h * (1 - np.clip(liso, 0, 1)) + (fbm(P, 9, 2, 6) - .5) * .0012 * c.es('pico', 0, .02)
    cu = c.es('correa', .003, .01); h = h * (1 - cu) + (fbm(P, 90, 2, 3) - .5) * .0012 * cu
    return h


def pot(D, v, nom, M, W):
    """la membrana sigue al hueso del ala de su misma envergadura"""
    _, T = D.eval(v, tags=['membrana', 'brazo'])
    x = np.abs(v[:, 0]); m = (T['membrana'] < .04)
    k = sstep(.0, .12, T['brazo']) * m
    cortes = [(.5, 'raiz'), (.95, 'ala1'), (1.9, 'ala2'), (3.3, 'ala3'), (4.5, 'ala4')]
    Wm = np.zeros_like(W)
    for i, (x0, h) in enumerate(cortes):
        a = sstep(x0 - .35, x0 + .35, x) if i else np.ones(len(x))
        b = 1 - sstep(cortes[i + 1][0] - .35, cortes[i + 1][0] + .35, x) if i + 1 < len(cortes) else 1
        w = a * b
        for suf, lado in (('.L', v[:, 0] >= 0), ('.R', v[:, 0] < 0)):
            nm = h if h == 'raiz' else h + suf
            if nm in nom: Wm[:, nom.index(nm)] += w * (lado if h != 'raiz' else .5)
    Wm /= Wm.sum(1, keepdims=True) + 1e-9
    W = W / W.sum(1, keepdims=True)
    return W * (1 - k[:, None]) + Wm * k[:, None]


if __name__ == '__main__':
    D.nombre = 'ptero_l'
    construye(D, 'out', .02, tris, res, pinta, altura, fuerza=1.0, sigma=.06, pot=pot)
