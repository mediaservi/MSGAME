"""Utilidades comunes de pintura para los dinosaurios de DINO SKY"""
from dlib import *


def ojos(c, col, rug, met, centro, mira, iris='#8a4a12', k_iris=.6, k_pup=.34, borde='#2a1c12', tag='ojo', cerrado=False):
    """pinta los dos ojos (centro = el de x>0). Los angulos son radianes desde la direccion de la mirada."""
    P = c.P
    for sx in (1, -1):
        ce = np.array([sx * centro[0], centro[1], centro[2]]); dv = P - ce; dist = np.linalg.norm(dv, axis=1) + 1e-9
        m = (c.tag(tag) < .01) & (P[:, 0] * sx > 0)
        if not m.any(): continue
        dn = dv[m] / dist[m][:, None]; mi = np.array([sx * mira[0], mira[1], mira[2]]); mi = mi / np.linalg.norm(mi)
        ang = np.arccos(np.clip(dn @ mi, -1, 1))
        e = np.ones((int(m.sum()), 3)) * .97
        e = mix(e, rgb(iris), sstep(k_iris + .04, k_iris - .02, ang))
        e = mix(e, rgb(iris) * 1.5, sstep(k_iris - .08, k_pup + .05, ang) * sstep(k_pup - .02, k_pup + .08, ang) * .55)
        e = mix(e, rgb('#0c0a08'), sstep(k_pup + .03, k_pup - .02, ang))
        br = np.array([sx * mira[0] * .6, mira[1] + .55, mira[2] * .9]); br = br / np.linalg.norm(br)
        e = mix(e, np.ones(3), sstep(.17, .1, np.arccos(np.clip(dn @ br, -1, 1))))
        e = mix(e, rgb(borde), sstep(.004, .0, c.tag(tag)[m]) * 0 + sstep(1.25, 1.5, ang))
        col[m] = np.clip(e, 0, 1); rug[m] = .05; met[m] = 0


def escamas(P, tam=.05, hondo=.0022, s=3):
    f1, f2, _ = voronoi(P, tam, s)
    return -(1 - sstep(.0, .14, f2 - f1)) * hondo + (fbm(P, 60, 2, 4) - .5) * .0003


def piel(c, base, oscuro, panza, s=5, f_man=1.6, corte=(.48, .72), tam=.05, x_panza=9, fuerza_man=.9):
    """color de cuerpo: dorso con manchas, panza clara por la normal"""
    P, N = c.P, c.N
    _, _, cid = voronoi(P, tam, 3)
    man = fbm(P, f_man, 3, s)
    dorso = sstep(-.3, .45, N[:, 1])
    col = mix(rgb(base), rgb(oscuro), sstep(corte[0], corte[1], man) * dorso * fuerza_man)
    col = col * (0.97 + .06 * cid)[:, None]
    pz = sstep(-.1, -.55, N[:, 1]) * (1 - sstep(x_panza * .8, x_panza, np.abs(P[:, 0])))
    return mix(col, rgb(panza) * (0.98 + .03 * cid)[:, None], pz), pz


def pon(c, col, rug, met, tag, color, r, m=0, a=.003, b=.012):
    k = c.es(tag, a, b)
    return mix(col, color, k), rug * (1 - k) + r * k, met * (1 - k) + m * k, k
