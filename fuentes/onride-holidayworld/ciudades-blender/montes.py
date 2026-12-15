# Los cuatro montes (hk-pico, rj-corcovado, rj-panazucar, tk-fuji) como terreno de calidad. Usa terreno.py. Conserva huella, altura y origen del GLB anterior.
import random
import numpy as np
import terreno as T
from terreno import *


def _fin(g):
    g.smooth_lim = 88


def _ruido(C, esc, seed, oct=3): return T.fbm(C.X * esc, C.Z * esc, oct, seed)


def _col_base(C, h, sl, curv, A, veg, rock, rock_hi, soil, s0=33, s1=50, exp_curv=1.0, seed=1, vegA=None):
    """Mezcla vegetación / roca / suelo: roca en pendiente y en lomos convexos; barrancos oscuros y verdes."""
    n1 = _ruido(C, .05, seed); n2 = _ruido(C, .16, seed + 5, 2); n3 = T.fbm(C.X * .6, C.Z * .6, 2, seed + 9)
    wr = T.smoothstep(s0, s1, sl + 6 * n1 - exp_curv * 70 * np.clip(curv, -1, 0) * 0 + 40 * np.clip(-curv, 0, .2) * exp_curv)
    ravine = T.smoothstep(1.2, 2.6, np.log10(A + 1)) * (1 - wr)
    v = veg[None, None, :] * (1 + .55 * n2[..., None] + .2 * n3[..., None])
    v = v * (1 - .45 * ravine[..., None]) + np.array([-.01, .02, 0]) * ravine[..., None]
    r = lerpc(np.broadcast_to(rock, h.shape + (3,)), np.broadcast_to(rock_hi, h.shape + (3,)), T.smoothstep(-.3, .5, n1 + .5 * n2))
    r = r * (1 + .35 * n3[..., None]) * (1 - .25 * np.clip(curv * 8, 0, 1)[..., None])
    soilw = T.smoothstep(24, 32, sl) * (1 - wr) * .5
    c = lerpc(v, np.broadcast_to(soil, v.shape) * (1 + .3 * n2[..., None]), soilw)
    c = lerpc(c, r, wr)
    return np.clip(c, 0, 1), wr, ravine


def _pliegue(C, wr, sl, esc=.45, seed=40, amp=.5):
    """Estrías verticales de roca (pliegues): modulan el color con ruido estirado a favor de la pendiente."""
    gx, gz = T.grad(C.h, C.cell); ang = np.arctan2(gz, gx)
    n = T.ridged(np.cos(ang) * 9 + C.X * esc * .12, np.sin(ang) * 9 + C.Z * esc * .12, 3, seed)
    return 1 + amp * (n - .5) * 1.0 * T.smoothstep(25, 45, sl)


def _termina(g, C, h, col, shade=.6):
    C.h = h
    hs = T.hillshade(h, C.cell) * .65 + T.hillshade(h, C.cell, (.5, .45, -.4)) * .15
    col = col * (1 + shade * (np.clip(hs, 0, 1.6) - .75))[..., None]
    _fin(g); T.mete_malla(g, C, h, col)


# ------------------------------------------------------------------ Victoria Peak
def pico(g, tower):
    R, Hc = 170.0, 100.0
    C = Campo(R, 90)
    x, z = C.X, C.Z
    wx = x + 16 * T.fbm(x * .012, z * .012, 3, 3); wz = z + 16 * T.fbm(x * .012 + 9, z * .012, 3, 4)
    r = np.hypot(wx, wz); a = np.arctan2(wz, wx)
    lobe = .98 + .08 * np.cos(2 * (a - .6)) + .06 * np.cos(3 * (a + 1.1)) + .03 * np.cos(5 * a + 1)
    s = np.clip(r / (R * lobe), 0, 1)
    E = Hc * (1 - s ** 1.5) ** 1.55
    q = np.clip(E / Hc, 0, 1)
    D = T.ridged(x * .018, z * .018, 6, 11) - .42
    F = T.fbm(x * .05, z * .05, 3, 21)
    amp = 30 * T.smoothstep(.03, .3, q) * (1 - .8 * T.smoothstep(.65, 1, q))
    h = E + amp * D + 5 * F * T.smoothstep(.02, .2, q)
    h = np.maximum(h, 0)
    rr = np.hypot(x, z)
    h = np.minimum(h, Hc - .16 * np.maximum(rr - 26, 0))
    pl = T.smoothstep(46, 24, rr)
    h = h * (1 - pl) + Hc * pl
    edge = C.edge(); h = h * (1 - T.smoothstep(.9, 1.0, edge))
    mask = (1 - pl) * (1 - T.smoothstep(.9, 1, edge)) * T.smoothstep(.5, 4, h)
    h = T.erosion(h, C.cell, mask, iters=20, K=.06, talus=.95, thermal=3)
    h = T.blur(h, 1) * (1 - pl) + h * pl; h = np.maximum(h, 0)
    h = h * (1 - T.smoothstep(.93, 1.0, edge))
    # normaliza la plataforma a Hc exacto
    C.h = h
    sl, curv, A = T.analiza(h, C.cell)
    veg = col(.04, .10, .045); rock = col(.13, .12, .115); rock_hi = col(.22, .20, .18); soil = col(.12, .09, .065)
    c, wr, rav = _col_base(C, h, sl, curv, A, veg, rock, rock_hi, soil, s0=41, s1=56, seed=2)
    c = c * _pliegue(C, wr, sl)[..., None]
    # franja de bosque más claro en bajo, calvas de roca en la cima
    alt = h / Hc
    c = lerpc(c, c * np.array([.7, .8, .7]), T.smoothstep(.5, .9, alt) * (1 - wr))
    # plataforma de la torre: hormigón
    c = lerpc(c, np.broadcast_to(col(.10, .10, .11), c.shape), pl)
    # ladera baja: manto urbano tenue (suelo urbano) en la falda
    low = T.smoothstep(.45, .08, alt) * (1 - wr) * T.smoothstep(.0, .06, alt)
    c = lerpc(c, np.broadcast_to(col(.12, .12, .11), c.shape), low * .55)
    _termina(g, C, h, np.clip(c, 0, 1))
    rng = random.Random(5)
    casitas(g, C, h, sl, rng, 70, [(6, 80, 45, 150)], amax=26)
    # bloques de apartamentos con ventanas encendidas (Mid-Levels)
    bl = []
    for k in range(600):
        j = rng.randint(1, C.N - 1); i = rng.randint(1, C.N - 1); xx, zz, yy = C.X[j, i], C.Z[j, i], h[j, i]
        rr_ = math.hypot(xx, zz)
        if sl[j, i] > 27 or not (10 <= yy <= 62 and 55 <= rr_ <= 150): continue
        if any((p[0] - xx) ** 2 + (p[1] - zz) ** 2 < 13 ** 2 for p in bl): continue
        bl.append((xx, zz, yy))
        w = rng.uniform(5.5, 8.5); hh = rng.uniform(12, 26)
        ry = math.atan2(zz, xx) + rng.uniform(-.4, .4)
        g.box(xx, T.hmin(C, xx, zz, w * .8) - 1.5, zz, w, hh + 1.5, w * rng.uniform(.8, 1.2), ry=ry, fam=rng.choice(['off_w', 'off_m', 'off_b']), tint=(.62, .62, .66), cw=3, ch=3.3, cols=4, rows=4)
        if len(bl) >= 13: break
    tower(g, Hc)
    return C


# ------------------------------------------------------------------ Corcovado
def corcovado(g, cristo_fn, TGT):
    R, H = 170.0, 95.0
    C = Campo(R, 90)
    x, z = C.X, C.Z
    wx = x + 14 * T.fbm(x * .014, z * .014, 3, 7); wz = z + 14 * T.fbm(x * .014 + 4, z * .014, 3, 8)
    r = np.hypot(wx, wz); a = np.arctan2(wz, wx)
    lobe = .97 + .07 * np.cos(2 * (a + .5)) + .05 * np.cos(3 * (a - .8)) + .03 * np.cos(7 * a)
    s = np.clip(r / (R * lobe), 0, 1)
    E = H * (1 - s ** 1.7) ** 1.15
    q = np.clip(E / H, 0, 1)
    D = T.ridged(x * .02, z * .02, 6, 31) - .42
    F = T.fbm(x * .06, z * .06, 3, 32)
    amp = 34 * T.smoothstep(.04, .3, q) * (1 - .85 * T.smoothstep(.7, 1, q))
    h = E + amp * D + 4 * F * T.smoothstep(.02, .2, q)
    # estrías de granito en las caras empinadas
    ang = np.arctan2(z, x)
    fl = np.sin(ang * 17 + 5 * T.fbm(x * .02, z * .02, 2, 33)) * np.sin(ang * 31 + 3 * T.fbm(x * .03, z * .03, 2, 34))
    h = h + 2.5 * fl * T.smoothstep(.25, .6, q) * (1 - T.smoothstep(.85, 1, q))
    h = np.maximum(h, 0)
    rr = np.hypot(x, z); h = np.minimum(h, H - .15 * np.maximum(rr - 26, 0)); pl = T.smoothstep(32, 20, rr)
    h = h * (1 - pl) + H * pl
    edge = C.edge(); h = h * (1 - T.smoothstep(.9, 1.0, edge))
    mask = (1 - pl) * (1 - T.smoothstep(.9, 1, edge)) * T.smoothstep(.5, 4, h)
    h = T.erosion(h, C.cell, mask, iters=20, K=.055, talus=1.0, thermal=3)
    h = T.blur(h, 1) * (1 - pl) + h * pl; h = np.maximum(h, 0); h = h * (1 - T.smoothstep(.93, 1.0, edge))
    C.h = h
    sl, curv, A = T.analiza(h, C.cell)
    veg = col(.03, .085, .04); rock = col(.14, .14, .15); rock_hi = col(.25, .245, .25); soil = col(.11, .08, .06)
    c, wr, rav = _col_base(C, h, sl, curv, A, veg, rock, rock_hi, soil, s0=45, s1=60, seed=4)
    c = c * _pliegue(C, wr, sl, seed=41, amp=.7)[..., None]
    alt = h / H
    c = lerpc(c, c * np.array([.75, .85, .75]), T.smoothstep(.55, .95, alt) * (1 - wr))
    c = lerpc(c, np.broadcast_to(col(.13, .13, .14), c.shape), pl)
    low = T.smoothstep(.2, .04, alt) * (1 - wr)
    c = lerpc(c, np.broadcast_to(col(.10, .10, .09), c.shape), low * .5)
    _termina(g, C, h, np.clip(c, 0, 1))
    rng = random.Random(11)
    casitas(g, C, h, sl, rng, 46, [(3, 55, 70, 165)], amax=22)
    g.push((0, H, 0)); cristo_fn(g, 1.3); g.pop()
    return C


# ------------------------------------------------------------------ Pan de Azúcar
def panazucar(g, estaciones):
    cx0, R = -50.0, 230.0
    C = Campo(R, 100, cx=cx0)
    x, z = C.X, C.Z
    wx = x + 7 * T.fbm(x * .02, z * .02, 3, 51); wz = z + 7 * T.fbm(x * .02 + 3, z * .02, 3, 52)
    h1 = 95 * np.clip(1 - (np.hypot(wx, wz) / 80) ** 2.4, 0, 1) ** .5
    h2 = 50 * np.clip(1 - (np.hypot(wx + 105, wz - 12) / 64) ** 2.3, 0, 1) ** .5
    # ligero cuello entre ambos
    E = np.maximum(h1, h2) + 6 * np.clip(1 - (np.hypot(wx + 55, wz - 6) / 46) ** 2, 0, 1)
    q = np.clip(E / 95, 0, 1)
    D = T.ridged(x * .03, z * .03, 6, 61) - .45
    F = T.fbm(x * .08, z * .08, 3, 62)
    a1 = np.arctan2(z, x); a2 = np.arctan2(z - 12, x + 105)
    w1 = h1 / (h1 + h2 + 1e-3)
    fl = (np.sin(a1 * 23 + 4 * T.fbm(x * .03, z * .03, 2, 63)) * w1 + np.sin(a2 * 19 + 4 * T.fbm(x * .03 + 7, z * .03, 2, 64)) * (1 - w1))
    h = E + 20 * D * T.smoothstep(.03, .3, q) * (1 - .4 * T.smoothstep(.85, 1, q)) + 2.2 * fl * T.smoothstep(.15, .5, q) + 2.0 * F * T.smoothstep(.01, .1, q)
    h = np.maximum(h, 0)
    r1 = np.hypot(x, z); h = np.minimum(h, np.where(h > 70, 96.5 - .12 * np.maximum(r1 - 12, 0), h))
    pl1 = T.smoothstep(14, 6, r1); h = h * (1 - pl1) + 96.5 * pl1
    r2 = np.hypot(x + 105, z - 12); h = np.where((h > 40) & (r2 < 70), np.minimum(h, 50 - .15 * np.maximum(r2 - 10, 0)), h)
    pl2 = T.smoothstep(12, 5, r2); h = h * (1 - pl2) + 50.0 * pl2
    edge = C.edge(); h = h * (1 - T.smoothstep(.9, 1.0, edge))
    mask = (1 - pl1) * (1 - pl2) * (1 - T.smoothstep(.9, 1, edge)) * T.smoothstep(.5, 4, h)
    h = T.erosion(h, C.cell, mask, iters=16, K=.04, talus=1.5, thermal=3)
    h = np.maximum(T.blur(h, 1), 0); h = h * (1 - T.smoothstep(.93, 1.0, edge))
    h = h * (1 - pl1) + 96.5 * pl1; h = h * (1 - pl2) + 50.0 * pl2
    C.h = h
    sl, curv, A = T.analiza(h, C.cell)
    veg = col(.04, .11, .055); rock = col(.13, .125, .13); rock_hi = col(.27, .265, .28); soil = col(.12, .10, .08)
    c, wr, rav = _col_base(C, h, sl, curv, A, veg, rock, rock_hi, soil, s0=30, s1=44, seed=6)
    c = c * np.clip(_pliegue(C, wr, sl, seed=42, amp=1.5), .35, 1.5)[..., None]
    alt = np.clip(h / 95, 0, 1)
    # granito desnudo arriba, vegetación abajo
    wb = T.smoothstep(.35, .75, alt + .12 * T.fbm(x * .05, z * .05, 3, 66))
    c = lerpc(c, np.broadcast_to(lerpc(rock, rock_hi, T.fbm(x * .1, z * .1, 2, 67) * .5 + .5), c.shape), wb * .9)
    fb = T.smoothstep(.34, .08, alt + .1 * T.fbm(x * .06, z * .06, 3, 68)) * (1 - T.smoothstep(52, 66, sl))
    c = lerpc(c, np.broadcast_to(veg * (1 + .5 * T.fbm(x * .15, z * .15, 2, 69))[..., None] if False else veg, c.shape) * (1 + .5 * T.fbm(x * .15, z * .15, 2, 69))[..., None], fb * .85)
    flat = T.smoothstep(4, .5, h)
    c = lerpc(c, np.broadcast_to(col(.025, .05, .06), c.shape), flat)
    _termina(g, C, h, np.clip(c, 0, 1))
    estaciones(g, C, h)
    rng = random.Random(4)
    casitas(g, C, h, sl, rng, 40, [(0.8, 12, 90, 225)], amax=14)
    return C


# ------------------------------------------------------------------ Fuji
def fuji(g):
    R, H, cr = 330.0, 149.89, 22.0
    C = Campo(R, 94)
    x, z = C.X, C.Z
    wx = x + 20 * T.fbm(x * .006, z * .006, 3, 71); wz = z + 20 * T.fbm(x * .006 + 5, z * .006, 3, 72)
    r = np.hypot(wx, wz); a = np.arctan2(wz, wx)
    lobe = .88 + .08 * np.cos(2 * a + .5) + .05 * np.cos(3 * a - 1)
    s = np.clip((r - cr) / (R * lobe - cr), 0, 1)
    E = H * (1 - s) ** 1.9
    q = np.clip(E / H, 0, 1)
    ra = np.hypot(x, z)
    gul = (np.sin(a * 21 + 6 * T.fbm(x * .008, z * .008, 3, 73)) * 8 + np.sin(a * 39 + 5 * T.fbm(x * .012, z * .012, 2, 74)) * 4.5)
    gul = gul * T.smoothstep(30, 90, ra) * (1 - T.smoothstep(230, 330, ra)) * np.clip(q * 2.5, 0, 1)
    D = T.ridged(x * .012, z * .012, 5, 75) - .45
    h = E + gul + 10 * D * T.smoothstep(.04, .3, q) * (1 - T.smoothstep(.8, 1, q)) + 5 * T.fbm(x * .03, z * .03, 3, 76) * T.smoothstep(.02, .2, q)
    # parásitos
    for (bx, bz, br, bh) in ((150, 120, 40, 12), (-130, 170, 34, 9), (-190, -90, 30, 8)):
        h = h + bh * np.clip(1 - (np.hypot(x - bx, z - bz) / br) ** 2, 0, 1) ** 1.3
    h = np.maximum(h, 0)
    # cráter: borde a H, fondo 10 m más abajo
    bowl = T.smoothstep(cr, cr * .45, ra)
    h = np.where(ra < cr * 1.6, np.minimum(h, H), h)
    h = h - 10 * bowl
    edge = C.edge(); h = h * (1 - T.smoothstep(.9, 1.0, edge))
    mask = T.smoothstep(cr * .8, cr * 1.8, ra) * (1 - T.smoothstep(.9, 1, edge)) * T.smoothstep(.5, 4, h)
    h = T.erosion(h, C.cell, mask, iters=24, K=.08, talus=.8, thermal=3)
    h = np.maximum(T.blur(h, 1) * T.smoothstep(cr * .8, cr * 1.8, ra) + h * (1 - T.smoothstep(cr * .8, cr * 1.8, ra)), 0)
    h = h * (1 - T.smoothstep(.93, 1.0, edge))
    h = h * (H / h.max())
    C.h = h
    sl, curv, A = T.analiza(h, C.cell)
    n1 = T.fbm(x * .02, z * .02, 3, 77); n2 = T.fbm(x * .1, z * .1, 3, 78); n3 = T.fbm(x * .5, z * .5, 2, 79)
    ang = np.arctan2(z, x)
    line = 96 + 14 * T.fbm(np.cos(ang) * 3.2, np.sin(ang) * 3.2, 2, 80) + 8 * n1 - 26 * np.clip(curv * 25, 0, 1)
    sn = T.smoothstep(line - 4, line + 8, h) * (1 - T.smoothstep(40, 56, sl))
    forest = col(.025, .07, .05) * (1 + .6 * n2[..., None])
    scor = col(.075, .062, .068) * (1 + .5 * n2[..., None] + .15 * n3[..., None])
    rock = col(.27, .25, .30) * (1 + .4 * n2[..., None])
    zonaF = T.smoothstep(46, 28, h + 8 * n1)
    zonaS = T.smoothstep(30, 52, h + 8 * n1)
    c = lerpc(forest, scor, zonaS * (1 - zonaF))
    c = lerpc(c, rock, T.smoothstep(32, 44, sl) * T.smoothstep(25, 60, h))
    rav = T.smoothstep(1.2, 2.5, np.log10(A + 1)) * zonaF
    c = c * (1 - .35 * rav[..., None])
    c = lerpc(c, np.broadcast_to(col(.46, .52, .68), c.shape) * (.92 + .12 * n3[..., None]), sn)
    c = lerpc(c, c * .55, T.smoothstep(1, 0, h) * 0 + 0)
    _termina(g, C, h, np.clip(c, 0, 1))
    rng = random.Random(3)
    casitas(g, C, h, sl, rng, 40, [(0.8, 40, 150, 320)], amax=12)
    return C
