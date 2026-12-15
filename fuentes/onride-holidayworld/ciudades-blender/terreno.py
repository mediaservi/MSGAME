# Terreno de calidad para los montes (hk-pico, rj-corcovado, rj-panazucar, tk-fuji).
# Rejilla cuadrada mapeada a disco (mapa elíptico: el borde cae EXACTO en el círculo de radio R), ruido fractal multiescala con deformación de dominio,
# erosión fluvial (stream-power con acumulación D8) + térmica, normales suaves y color de vértice por pendiente / altura / curvatura / cauce.
import numpy as np, math
import cl
from cl import *

# ------------------------------------------------------------------ ruido (numpy)
M64 = np.uint64(0xFFFFFFFFFFFFFFFF)


def _h(ix, iy, seed):
    a = ix.astype(np.int64).astype(np.uint64) * np.uint64(73856093)
    b = iy.astype(np.int64).astype(np.uint64) * np.uint64(19349663)
    h = a ^ b ^ np.uint64((seed * 83492791 + 12345) & 0xFFFFFFFF)
    h = (h ^ (h >> np.uint64(13))) * np.uint64(1274126177)
    h = h ^ (h >> np.uint64(16))
    h = (h ^ (h >> np.uint64(11))) * np.uint64(2246822519)
    h = h ^ (h >> np.uint64(15))
    return h


def perlin(x, y, seed=0):
    x0 = np.floor(x); y0 = np.floor(y); fx = x - x0; fy = y - y0
    def g(ix, iy, dx, dy):
        a = (_h(ix, iy, seed) & np.uint64(0xFFFF)).astype(np.float64) / 65536.0 * 2 * np.pi
        return np.cos(a) * dx + np.sin(a) * dy
    u = fx * fx * fx * (fx * (fx * 6 - 15) + 10); v = fy * fy * fy * (fy * (fy * 6 - 15) + 10)
    n00 = g(x0, y0, fx, fy); n10 = g(x0 + 1, y0, fx - 1, fy); n01 = g(x0, y0 + 1, fx, fy - 1); n11 = g(x0 + 1, y0 + 1, fx - 1, fy - 1)
    return ((n00 * (1 - u) + n10 * u) * (1 - v) + (n01 * (1 - u) + n11 * u) * v) * 1.41


def fbm(x, y, oct=5, seed=0, lac=2.03, gain=.5):
    s = 0.0; a = 1.0; tot = 0.0; c, sn = math.cos(.5), math.sin(.5)
    for o in range(oct):
        s = s + a * perlin(x, y, seed + o * 17); tot += a
        x, y = (x * c - y * sn) * lac + 3.1, (x * sn + y * c) * lac - 1.7; a *= gain
    return s / tot


def ridged(x, y, oct=5, seed=0, lac=2.05, gain=.5):
    s = 0.0; a = 1.0; w = 1.0; tot = 0.0; c, sn = math.cos(.7), math.sin(.7)
    for o in range(oct):
        n = 1 - np.abs(perlin(x, y, seed + o * 31)); n = n * n; n = n * w
        w = np.clip(n * 2.0, 0, 1); s = s + a * n; tot += a
        x, y = (x * c - y * sn) * lac + 5.3, (x * sn + y * c) * lac - 2.9; a *= gain
    return s / tot                                   # 0..~1 (1 = cresta)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def blur(h, k=1):
    for _ in range(k):
        p = np.pad(h, 1, mode='edge')
        h = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) * .125 + h * .25 + (p[:-2, :-2] + p[:-2, 2:] + p[2:, :-2] + p[2:, 2:]) * .0625
    return h


# ------------------------------------------------------------------ rejilla disco
class Campo:
    def __init__(s, R, N, cx=0.0, cz=0.0):
        s.R, s.N, s.cx, s.cz = R, N, cx, cz
        u = np.linspace(-1, 1, N + 1); U, V = np.meshgrid(u, u)          # filas = z (v), columnas = x (u)
        s.U, s.V = U, V
        s.X = cx + R * U * np.sqrt(1 - V * V / 2); s.Z = cz + R * V * np.sqrt(1 - U * U / 2)
        s.cell = 2 * R / N
        s.h = None

    def idx(s, x, z):
        """índices (i, j) más próximos a (x, z) del mundo (mapa inverso elíptico)."""
        X = (x - s.cx) / s.R; Z = (z - s.cz) / s.R
        t = 2 + X * X - Z * Z
        u = .5 * (math.sqrt(max(0, t + 2 * math.sqrt(2) * X)) - math.sqrt(max(0, t - 2 * math.sqrt(2) * X)))
        t2 = 2 - X * X + Z * Z
        v = .5 * (math.sqrt(max(0, t2 + 2 * math.sqrt(2) * Z)) - math.sqrt(max(0, t2 - 2 * math.sqrt(2) * Z)))
        i = int(round((u + 1) / 2 * s.N)); j = int(round((v + 1) / 2 * s.N))
        return clamp(i, 0, s.N), clamp(j, 0, s.N)

    def at(s, x, z):
        i, j = s.idx(x, z); return float(s.h[j, i])

    def edge(s):
        U, V = s.U, s.V; return np.maximum(np.abs(U), np.abs(V))        # 1 en el borde


def grad(h, cell):
    gz, gx = np.gradient(h, cell); return gx, gz


def erosion(h, cell, mask, iters=18, K=.045, m=.5, talus=.9, thermal=4, seed=0):
    """Stream-power: receptor D8, acumulación por orden de altura; incide los cauces. mask 0..1 protege rim/plataformas."""
    Mn = h.shape[0]; nb = [(-1, -1, 1.414), (-1, 0, 1), (-1, 1, 1.414), (0, -1, 1), (0, 1, 1), (1, -1, 1.414), (1, 0, 1), (1, 1, 1.414)]
    for it in range(iters):
        hp = np.pad(h, 1, mode='edge'); best = np.zeros_like(h); rec = -np.ones(h.shape, dtype=np.int64)
        jj, ii = np.meshgrid(np.arange(Mn), np.arange(Mn), indexing='ij')
        for dj, di, d in nb:
            nh = hp[1 + dj:1 + dj + Mn, 1 + di:1 + di + Mn]; sl = (h - nh) / (d * cell)
            better = sl > best + 1e-9; best = np.where(better, sl, best)
            r = np.clip(jj + dj, 0, Mn - 1) * Mn + np.clip(ii + di, 0, Mn - 1); rec = np.where(better, r, rec)
        A = np.ones(Mn * Mn); recf = rec.ravel().tolist(); order = np.argsort(-h.ravel()).tolist(); Af = A.tolist()
        for k in order:
            r = recf[k]
            if r >= 0: Af[r] += Af[k]
        A = np.array(Af).reshape(h.shape)
        dh = K * (A ** m) * best * cell * .5
        lim = np.maximum(h - np.take(h.ravel(), np.maximum(rec, 0)), 0) * .6
        dh = np.minimum(dh, lim) * (rec >= 0) * mask
        h = h - dh
        for _ in range(thermal):
            for ax, sh in ((0, 1), (0, -1), (1, 1), (1, -1)):
                nbh = np.roll(h, sh, axis=ax); ex = np.maximum(h - nbh - talus * cell, 0) * .22 * mask
                h = h - ex; h = h + np.roll(ex, -sh, axis=ax)
    return h


def flow_area(h, cell):
    Mn = h.shape[0]; hp = np.pad(h, 1, mode='edge'); best = np.zeros_like(h); rec = -np.ones(h.shape, dtype=np.int64)
    jj, ii = np.meshgrid(np.arange(Mn), np.arange(Mn), indexing='ij')
    for dj, di, d in [(-1, -1, 1.414), (-1, 0, 1), (-1, 1, 1.414), (0, -1, 1), (0, 1, 1), (1, -1, 1.414), (1, 0, 1), (1, 1, 1.414)]:
        nh = hp[1 + dj:1 + dj + Mn, 1 + di:1 + di + Mn]; sl = (h - nh) / (d * cell); better = sl > best + 1e-9
        best = np.where(better, sl, best); rec = np.where(better, np.clip(jj + dj, 0, Mn - 1) * Mn + np.clip(ii + di, 0, Mn - 1), rec)
    Af = [1.0] * (Mn * Mn); recf = rec.ravel().tolist()
    for k in np.argsort(-h.ravel()).tolist():
        r = recf[k]
        if r >= 0: Af[r] += Af[k]
    return np.array(Af).reshape(h.shape)


def hillshade(h, cell, L=(-.45, .30, .50), amb=.0):
    """Sombreado de relieve con luz rasante (L en ejes three: x, y arriba, z). Devuelve 0..1+ ; 1 = plano iluminado."""
    gx, gz = grad(h, cell); n = np.stack([-gx, np.ones_like(h), -gz], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    l = np.array(L, float); l /= np.linalg.norm(l); d = np.clip((n * l).sum(-1), 0, 1)
    flat = l[1]
    return d / flat


def analiza(h, cell):
    gx, gz = grad(h, cell)
    sl = np.degrees(np.arctan(np.hypot(gx, gz)))
    hb = blur(h, 2); p = np.pad(hb, 1, mode='edge')
    curv = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:] - 4 * hb) / (cell * cell)      # >0 cóncavo, <0 convexo
    A = flow_area(h, cell)
    return sl, curv, A


# ------------------------------------------------------------------ malla
def mete_malla(g, C, H, COL):
    """Vuelca la rejilla (alturas H, colores COL[...,3]) como quads con color por vértice; quedan suaves."""
    N = C.N; bm = g.bm; vs = {}
    c, r = TILE['plain']; u0 = (c * TS + TS / 2) / AT; v0 = 1 - (r * TS + TS / 2) / AT
    verts = [[bm.verts.new(G.B(Vector((float(C.X[j, i]), float(H[j, i]), float(C.Z[j, i]))))) for i in range(N + 1)] for j in range(N + 1)]
    for j in range(N):
        for i in range(N):
            q = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
            try: f = bm.faces.new([verts[b][a] for a, b in q])
            except ValueError: continue
            for k, l in enumerate(f.loops):
                a, b = q[k]; l[g.uv].uv = (u0, v0); l[g.col] = (float(COL[b, a, 0]), float(COL[b, a, 1]), float(COL[b, a, 2]), 1.0)
    # orientación: normal hacia +Z de Blender
    bm.normal_update()
    fs = [f for f in bm.faces]
    if fs and sum(f.normal.z for f in fs) < 0: bmesh.ops.reverse_faces(bm, faces=fs)


def hmin(C, x, z, r):
    return min(C.at(x + dx, z + dz) for dx, dz in ((0, 0), (r, 0), (-r, 0), (0, r), (0, -r), (r * .7, r * .7), (-r * .7, -r * .7), (r * .7, -r * .7), (-r * .7, r * .7)))


def casitas(g, C, H, sl, rng, n, zonas, lamp=('e_warm', 'e_white'), pw=(.93, .07), amax=22, tam=(2.6, 4.5), puesto=None):
    """Casitas iluminadas sobre laderas suaves, en racimos (zonas = [(hmin, hmax, rmin, rmax)])."""
    N = C.N; out = []; tries = 0
    while len(out) < n and tries < n * 80:
        tries += 1
        j = rng.randint(1, N - 1); i = rng.randint(1, N - 1); x, z, y = C.X[j, i], C.Z[j, i], H[j, i]
        rr = math.hypot(x - C.cx, z - C.cz)
        if sl[j, i] > amax or not any(a <= y <= b and r0 <= rr <= r1 for a, b, r0, r1 in zonas): continue
        if puesto and not puesto(x, z, y): continue
        for q in out:
            if (q[0] - x) ** 2 + (q[1] - z) ** 2 < 36: break
        else:
            out.append((x, z, y))
    for (x, z, y) in out:
        w = rng.uniform(*tam)
        for k in range(rng.randint(1, 3)):
            ox, oz = rng.uniform(-5, 5) * (k > 0), rng.uniform(-5, 5) * (k > 0)
            ww0 = w
            yy = hmin(C, x + ox, z + oz, w * .8)
            e = lamp[0] if rng.random() < pw[0] else lamp[1]
            ww = w * rng.uniform(.7, 1.1)
            g.box(x + ox, yy - .6, z + oz, ww, 3.0 + .6, ww * rng.uniform(.8, 1.3), ry=rng.uniform(0, 3), fam=e, tint=(1,) * 3)
            g.box(x + ox, yy + 2.4, z + oz, ww * 1.05, .5, ww * 1.1, fam='dark', tint=(.5,) * 3)
    return out


def pin_bounds(g, tgt, y0=-.5, s=1.6):
    """Casita de borde para que la huella coincida EXACTA con la del GLB anterior (xmin, xmax, zmin, zmax)."""
    xs = [-v.co.x for v in g.bm.verts if False]
    vx = [v.co.x for v in g.bm.verts]; vz = [-v.co.y for v in g.bm.verts]
    cur = (min(vx), max(vx), min(vz), max(vz)); names = 'xmin xmax zmin zmax'.split()
    for k, nm in enumerate(names):
        t = tgt[nm]
        if (k == 0 and cur[0] <= t + .01) or (k == 1 and cur[1] >= t - .01) or (k == 2 and cur[2] <= t + .01) or (k == 3 and cur[3] >= t - .01): continue
        if k == 0: x, z = t + s / 2, (cur[2] + cur[3]) / 2 * .2
        elif k == 1: x, z = t - s / 2, (cur[2] + cur[3]) / 2 * .2 + 6
        elif k == 2: x, z = (cur[0] + cur[1]) / 2 * .2 + 10, t + s / 2
        else: x, z = (cur[0] + cur[1]) / 2 * .2 - 10, t - s / 2
        g.box(x, y0, z, s, 2.2, s, fam='e_warm', tint=(1,) * 3)


def lerpc(a, b, t): return a + (b - a) * t[..., None]
def col(*c): return np.array(c, dtype=float)
