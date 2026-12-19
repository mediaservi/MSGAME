"""DINO SKY · modelado por campos de distancia (numpy): cuerpo organico -> malla -> atlas -> GLB con esqueleto.
Ejes: x derecha, y arriba, z atras (delante = -z), metros. Sin Blender: skimage (marching cubes), fast_simplification, xatlas."""
import numpy as np, json, struct, os, time
from skimage import measure
from scipy import ndimage
from PIL import Image

F = np.float32


def V(*a):
    return np.array(a, dtype=np.float64)


def smin(a, b, k):
    if k <= 0:
        return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * .25


def smax(a, b, k):
    return -smin(-a, -b, k)


def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, t):
    """mezcla de colores: a y b son (3,) o (N,3); t es (N,)"""
    a = np.asarray(a, float); b = np.asarray(b, float); t = np.asarray(t, float)[:, None]
    if a.ndim == 1: a = a[None, :]
    if b.ndim == 1: b = b[None, :]
    return a * (1 - t) + b * t


def rgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])


def rot(ax, ang):
    ax = np.asarray(ax, float); ax = ax / np.linalg.norm(ax)
    c, s = np.cos(ang), np.sin(ang); x, y, z = ax
    return np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s],
                     [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s],
                     [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]])


def euler(rx=0, ry=0, rz=0):
    return rot([0, 1, 0], ry) @ rot([1, 0, 0], rx) @ rot([0, 0, 1], rz)


# ---------------- ruido ----------------
def _h3(ix, iy, iz, s=0):
    h = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263 + iz.astype(np.int64) * 2147483647 + s * 1442695041) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
    return ((h ^ (h >> 16)) & 0xffffff) / float(0x1000000)


def vnoise(P, f=1.0, s=0):
    Q = P * f
    I = np.floor(Q).astype(np.int64); Fr = Q - I
    U = Fr * Fr * (3 - 2 * Fr)
    r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (U[:, 0] if dx else 1 - U[:, 0]) * (U[:, 1] if dy else 1 - U[:, 1]) * (U[:, 2] if dz else 1 - U[:, 2])
                r = r + w * _h3(I[:, 0] + dx, I[:, 1] + dy, I[:, 2] + dz, s)
    return r


def fbm(P, f=1.0, oct=4, s=0):
    v = 0; a = .5; n = 0
    for i in range(oct):
        v = v + a * vnoise(P, f, s + i * 17); n += a; a *= .5; f *= 2
    return v / n


def voronoi(P, size, s=0, jit=.9):
    """F1, F2 (en celdas) y un numero al azar por celda (0..1)"""
    Q = P / size
    I = np.floor(Q).astype(np.int64)
    f1 = np.full(len(P), 9.0); f2 = np.full(len(P), 9.0); cid = np.zeros(len(P))
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                cx, cy, cz = I[:, 0] + dx, I[:, 1] + dy, I[:, 2] + dz
                px = cx + .5 + (_h3(cx, cy, cz, s + 1) - .5) * jit
                py = cy + .5 + (_h3(cx, cy, cz, s + 2) - .5) * jit
                pz = cz + .5 + (_h3(cx, cy, cz, s + 3) - .5) * jit
                d = np.sqrt((Q[:, 0] - px) ** 2 + (Q[:, 1] - py) ** 2 + (Q[:, 2] - pz) ** 2)
                m = d < f1
                f2 = np.where(m, f1, np.minimum(f2, d))
                cid = np.where(m, _h3(cx, cy, cz, s + 7), cid)
                f1 = np.where(m, d, f1)
    return f1, f2, cid


# ---------------- primitivas ----------------
class Prim:
    pass


def d_rcone(P, a, b, r1, r2):
    ba = b - a; l2 = ba @ ba; rr = r1 - r2; a2 = l2 - rr * rr; il2 = 1.0 / l2
    pa = P - a; y = pa @ ba; z = y - l2
    w = pa * l2 - np.outer(y, ba); x2 = (w * w).sum(1)
    y2 = y * y * l2; z2 = z * z * l2
    k = np.sign(rr) * rr * rr * x2
    d1 = np.sqrt(x2 + z2) * il2 - r2
    d2 = np.sqrt(x2 + y2) * il2 - r1
    d3 = (np.sqrt(np.maximum(x2 * a2 * il2, 0)) + y * rr) * il2 - r1
    return np.where(np.sign(z) * a2 * z2 > k, d1, np.where(np.sign(y) * a2 * y2 < k, d2, d3))


def d_ell(P, c, r, R):
    q = (P - c) @ R
    k0 = np.sqrt(((q / r) ** 2).sum(1)); k1 = np.sqrt(((q / (r * r)) ** 2).sum(1)) + 1e-9
    return k0 * (k0 - 1.0) / k1


def d_box(P, c, h, R, rad):
    q = np.abs((P - c) @ R) - (h - rad)
    return np.sqrt((np.maximum(q, 0) ** 2).sum(1)) + np.minimum(q.max(1), 0) - rad


def d_torus(P, c, R, R1, r, esc):
    q = ((P - c) @ R) / esc            # eje local y
    l = np.sqrt(q[:, 0] ** 2 + q[:, 2] ** 2) - R1
    return (np.sqrt(l * l + q[:, 1] ** 2) - r) * min(esc)


def d_poly(P, pts, y0, t, rad):
    """lamina: poligono en el plano xz (pts Mx2), altura y0(x,z), grosor t"""
    x = P[:, 0]; z = P[:, 2]
    n = len(pts); d = np.full(len(P), 1e9); s = np.ones(len(P))
    for i in range(n):
        a = pts[i]; b = pts[(i + 1) % n]; e = b - a
        wx = x - a[0]; wz = z - a[1]
        h = np.clip((wx * e[0] + wz * e[1]) / (e @ e), 0, 1)
        bx = wx - e[0] * h; bz = wz - e[1] * h
        d = np.minimum(d, bx * bx + bz * bz)
        c1 = z >= a[1]; c2 = z < b[1]; c3 = e[0] * wz > e[1] * wx
        s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    d2 = s * np.sqrt(d)
    dy = np.abs(P[:, 1] - y0(x, z)) - t * .5
    return np.minimum(np.maximum(d2, dy), 0) + np.sqrt(np.maximum(d2, 0) ** 2 + np.maximum(dy, 0) ** 2) - rad


class Dino:
    def __init__(s, nombre):
        s.nombre = nombre; s.prims = []; s.huesos = {}; s.orden = []

    # --- esqueleto: nombre -> (posicion, padre). Los pares llevan .L (x>0) y .R ---
    def hueso(s, n, pos, padre=None, par=False):
        if par:
            pl = padre + '.L' if padre and (padre + '.L') in s.huesos else padre
            pr = padre + '.R' if padre and (padre + '.R') in s.huesos else padre
            s.huesos[n + '.L'] = (V(*pos), pl); s.orden.append(n + '.L')
            s.huesos[n + '.R'] = (V(-pos[0], pos[1], pos[2]), pr); s.orden.append(n + '.R')
        else:
            s.huesos[n] = (V(*pos), padre); s.orden.append(n)

    def _add(s, kind, hueso, tag, k, par, op, lo, hi, **kw):
        p = Prim(); p.kind = kind; p.hueso = hueso; p.tag = tag; p.k = k; p.par = par; p.op = op
        m = k + .02
        p.lo = np.asarray(lo, float) - m; p.hi = np.asarray(hi, float) + m
        p.__dict__.update(kw); s.prims.append(p); return p

    def cap(s, a, b, r1, r2=None, hueso=None, tag='piel', k=.08, par=False, op='add'):
        a = V(*a); b = V(*b); r2 = r1 if r2 is None else r2; R = max(r1, r2)
        return s._add('rcone', hueso, tag, k, par, op, np.minimum(a, b) - R, np.maximum(a, b) + R, a=a, b=b, r1=r1, r2=r2)

    def ell(s, c, r, R=None, hueso=None, tag='piel', k=.08, par=False, op='add'):
        c = V(*c); r = V(*r); R = np.eye(3) if R is None else R; m = np.abs(R) @ r
        return s._add('ell', hueso, tag, k, par, op, c - m, c + m, c=c, r=r, R=R)

    def box(s, c, h, R=None, rad=.02, hueso=None, tag='piel', k=.02, par=False, op='add'):
        c = V(*c); h = V(*h); R = np.eye(3) if R is None else R; m = np.abs(R) @ h
        return s._add('box', hueso, tag, k, par, op, c - m, c + m, c=c, h=h, R=R, rad=rad)

    def torus(s, c, R1, r, R=None, esc=(1, 1, 1), hueso=None, tag='piel', k=.02, par=False, op='add'):
        c = V(*c); R = np.eye(3) if R is None else R; esc = V(*esc); e = (R1 + r) * max(esc)
        return s._add('torus', hueso, tag, k, par, op, c - e, c + e, c=c, R=R, R1=R1, r=r, esc=esc)

    def poly(s, pts, y0, t, rad=.0, hueso=None, tag='membrana', k=.05, par=True, op='add', yr=(-1, 1)):
        pts = np.asarray(pts, float)
        lo = [pts[:, 0].min(), yr[0], pts[:, 1].min()]; hi = [pts[:, 0].max(), yr[1], pts[:, 1].max()]
        return s._add('poly', hueso, tag, k, par, op, lo, hi, pts=pts, y0=y0, t=t, rad=rad)

    @staticmethod
    def _d(p, P):
        if p.kind == 'rcone': return d_rcone(P, p.a, p.b, p.r1, p.r2)
        if p.kind == 'ell': return d_ell(P, p.c, p.r, p.R)
        if p.kind == 'box': return d_box(P, p.c, p.h, p.R, p.rad)
        if p.kind == 'torus': return d_torus(P, p.c, p.R, p.R1, p.r, p.esc)
        if p.kind == 'poly': return d_poly(P, p.pts, p.y0, p.t, p.rad)

    def eval(s, P, tags=None, huesos=False, lejos=.6):
        """distancia; tags: lista de etiquetas -> dict etiqueta: distancia minima; huesos: dict hueso: distancia"""
        P = np.asarray(P, float); n = len(P)
        d = np.full(n, lejos); T = {t: np.full(n, lejos) for t in (tags or [])}; H = {}
        Pm = P.copy(); Pm[:, 0] = np.abs(Pm[:, 0])
        for p in s.prims:
            Q = Pm if p.par else P
            m = np.all((Q >= p.lo) & (Q <= p.hi), axis=1)
            if not m.any(): continue
            dp = s._d(p, Q[m])
            if p.op == 'add':
                d[m] = smin(d[m], dp, p.k)
            else:
                d[m] = smax(d[m], -dp, p.k)
            if p.tag in T: T[p.tag][m] = np.minimum(T[p.tag][m], dp)
            if huesos and p.hueso and p.op == 'add':
                im = np.where(m)[0]
                if p.par:
                    for suf, mm in (('.L', P[im, 0] >= 0), ('.R', P[im, 0] < 0)):
                        a = H.setdefault(p.hueso + suf, np.full(n, lejos)); idx = im[mm]
                        a[idx] = np.minimum(a[idx], dp[mm])
                else:
                    a = H.setdefault(p.hueso, np.full(n, lejos)); a[im] = np.minimum(a[im], dp)
        out = [d]
        if tags is not None: out.append(T)
        if huesos: out.append(H)
        return out[0] if len(out) == 1 else tuple(out)

    def grad(s, P, e=.004):
        g = np.zeros((len(P), 3))
        for i in range(3):
            D = np.zeros(3); D[i] = e
            g[:, i] = s.eval(P + D) - s.eval(P - D)
        return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-12)

    def limites(s):
        A = [p for p in s.prims if p.op == 'add']
        lo = np.min([p.lo for p in A], axis=0); hi = np.max([p.hi for p in A], axis=0)
        if any(p.par for p in A): lo[0] = -hi[0]
        return lo - .03, hi + .03

    # --- malla ---
    def malla(s, vox, tris):
        t0 = time.time(); lo, hi = s.limites()
        n = np.ceil((hi - lo) / vox).astype(int) + 1
        vol = np.full(tuple(n), .6, dtype=F)
        xs = lo[0] + np.arange(n[0]) * vox; ys = lo[1] + np.arange(n[1]) * vox; zs = lo[2] + np.arange(n[2]) * vox
        blo = max(1, int(3e6 / (n[1] * n[2])))
        for i0 in range(0, n[0], blo):
            X, Y, Z = np.meshgrid(xs[i0:i0 + blo], ys, zs, indexing='ij')
            P = np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1)
            vol[i0:i0 + blo] = s.eval(P).reshape(X.shape)
        v, f, _, _ = measure.marching_cubes(vol, 0.0, spacing=(vox, vox, vox))
        v = v + lo
        if _vol(v, f) < 0: f = f[:, ::-1]
        print(s.nombre, 'mc', n, len(v), len(f), '%.1fs' % (time.time() - t0), flush=True)
        import fast_simplification as fs
        if len(f) > tris:
            v2, f2 = fs.simplify(v.astype(np.float32), np.ascontiguousarray(f).astype(np.uint32), target_count=tris, agg=5)
        else:
            v2, f2 = v, f
        v2 = np.asarray(v2, float); f2 = np.asarray(f2, np.int64)
        for _ in range(2):   # ajusta los vertices a la superficie exacta
            d = s.eval(v2); g = s.grad(v2); v2 = v2 - g * d[:, None]
        return v2, f2


def _vol(v, f):
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    return (a * np.cross(b, c)).sum() / 6


# ---------------- atlas + horneado ----------------
def atlas(v, f, res, pad=4):
    import xatlas
    at = xatlas.Atlas(); at.add_mesh(v.astype(np.float32), f.astype(np.uint32))
    co = xatlas.ChartOptions(); po = xatlas.PackOptions(); po.padding = pad; po.resolution = res; po.bilinear = True
    at.generate(co, po)
    vm, ind, uv = at[0]
    return np.asarray(vm), np.asarray(ind, np.int64), np.asarray(uv, float)


def raster(uv, f, res):
    """por texel: triangulo y baricentricas. uv con v=0 arriba."""
    tri = np.full((res, res), -1, np.int32); bar = np.zeros((res, res, 3), F)
    px = uv * res
    for i in range(len(f)):
        a, b, c = px[f[i, 0]], px[f[i, 1]], px[f[i, 2]]
        x0 = max(int(np.floor(min(a[0], b[0], c[0]))) - 1, 0); x1 = min(int(np.ceil(max(a[0], b[0], c[0]))) + 1, res)
        y0 = max(int(np.floor(min(a[1], b[1], c[1]))) - 1, 0); y1 = min(int(np.ceil(max(a[1], b[1], c[1]))) + 1, res)
        if x1 <= x0 or y1 <= y0: continue
        den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
        w0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den
        w1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den
        w2 = 1 - w0 - w1
        m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        # holgura de ~1 texel fuera del triangulo, solo donde no hay nada, para no dejar costuras
        lado = np.sqrt(abs(den)) + 1e-6; h = 1.5 / lado
        mm = (w0 >= -h) & (w1 >= -h) & (w2 >= -h)
        sub = tri[y0:y1, x0:x1]; sb = bar[y0:y1, x0:x1]
        nuevo = m | (mm & (sub < 0))
        sub[nuevo] = i
        sb[nuevo] = np.stack([w0, w1, w2], -1)[nuevo]
    return tri, bar


def tangentes(v, n, uv, f):
    T = np.zeros_like(v); B = np.zeros_like(v)
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; ua, ub, uc = uv[f[:, 0]], uv[f[:, 1]], uv[f[:, 2]]
    e1 = b - a; e2 = c - a; d1 = ub - ua; d2 = uc - ua
    r = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]; r = np.where(np.abs(r) < 1e-12, 1e-12, r)
    t = (e1 * d2[:, 1:2] - e2 * d1[:, 1:2]) / r[:, None]; bt = (e2 * d1[:, 0:1] - e1 * d2[:, 0:1]) / r[:, None]
    for i in range(3):
        np.add.at(T, f[:, i], t); np.add.at(B, f[:, i], bt)
    T = T - n * (T * n).sum(1, keepdims=True); T = T / (np.linalg.norm(T, axis=1, keepdims=True) + 1e-12)
    w = np.where((np.cross(n, T) * B).sum(1) < 0, -1.0, 1.0)
    return np.concatenate([T, w[:, None]], 1)


class Ctx:
    def __init__(s, D, P, N):
        s.D = D; s.P = P; s.N = N; s._t = {}

    def tag(s, t):
        if t not in s._t:
            _, T = s.D.eval(s.P, tags=[t]); s._t.update(T)
        return s._t[t]

    def es(s, tag, a=.0, b=.02):
        """1 donde la superficie es de esa pieza, con borde suave"""
        return 1 - sstep(a, b, s.tag(tag))


def hornea(D, v, n, uv, f, tan, res, pinta, altura, fuerza=1.0, ao_k=1.0):
    """pinta(ctx) -> color (N,3) sRGB 0..1, rug (N,), metal (N,); altura(P, ctx) -> relieve en metros"""
    t0 = time.time(); tri, bar = raster(uv, f, res)
    ok = tri >= 0; ti = tri[ok]; w = bar[ok].astype(float)
    w = np.clip(w, -.3, 1.3); w = w / w.sum(1, keepdims=True)
    fi = f[ti]
    P = (v[fi] * w[:, :, None]).sum(1)
    Nl = (n[fi] * w[:, :, None]).sum(1); Nl /= np.linalg.norm(Nl, axis=1, keepdims=True) + 1e-12
    Tl = (tan[fi, :3] * w[:, :, None]).sum(1); Tl /= np.linalg.norm(Tl, axis=1, keepdims=True) + 1e-12
    wsg = tan[fi[:, 0], 3]
    Bl = np.cross(Nl, Tl) * wsg[:, None]; Bl /= np.linalg.norm(Bl, axis=1, keepdims=True) + 1e-12
    d = D.eval(P); g = D.grad(P); P = P - g * d[:, None]
    Ns = D.grad(P)
    ctx = Ctx(D, P, Ns)
    col, rug, met = pinta(ctx)
    e = .003
    h0 = altura(P, ctx); hT = altura(P + Tl * e, Ctx(D, P + Tl * e, Ns)); hB = altura(P + Bl * e, Ctx(D, P + Bl * e, Ns))
    nd = Ns - (Tl * ((hT - h0) / e)[:, None] + Bl * ((hB - h0) / e)[:, None]) * fuerza
    nd /= np.linalg.norm(nd, axis=1, keepdims=True) + 1e-12
    nt = np.stack([(nd * Tl).sum(1), (nd * Bl).sum(1), (nd * Nl).sum(1)], 1)
    nt[:, 2] = np.maximum(nt[:, 2], .05); nt /= np.linalg.norm(nt, axis=1, keepdims=True)
    occ = 0; sca = 1.0   # oclusion por el campo de distancias
    for hh in (.02, .06, .14, .3):
        occ = occ + (hh - np.minimum(D.eval(P + Ns * hh), hh)) / hh * sca; sca *= .6
    ao = np.clip(1 - .55 * ao_k * occ, .25, 1) * np.clip(1 + h0 * 40, .75, 1.05)
    print(D.nombre, 'horneado', int(ok.sum()), 'texeles', '%.1fs' % (time.time() - t0), flush=True)

    def img(val, canales, fondo):
        a = np.zeros((res, res, canales)); a[:] = fondo; a[ok] = val
        _, idx = ndimage.distance_transform_edt(~ok, return_indices=True)
        return a[idx[0], idx[1]]
    C = img(np.clip(col * (0.55 + .45 * ao)[:, None], 0, 1), 3, 0)
    Nm = img(nt * .5 + .5, 3, [.5, .5, 1])
    ORM = img(np.stack([ao, np.clip(rug, .04, 1), np.clip(met, 0, 1)], 1), 3, [1, .7, 0])
    return [(np.clip(x, 0, 1) * 255 + .5).astype(np.uint8) for x in (C, Nm, ORM)]


# ---------------- pesos y GLB ----------------
def pesos(D, v, sigma=.07, pot=None):
    _, H = D.eval(v, huesos=True, lejos=3.0)
    nom = [h for h in D.orden if h in H]
    M = np.stack([H[h] for h in nom], 1)
    dm = M.min(1, keepdims=True)
    W = np.exp(-np.maximum(M - dm, 0) / sigma)
    if pot: W = pot(D, v, nom, M, W)
    idx = np.argsort(-W, axis=1)[:, :4]
    w4 = np.take_along_axis(W, idx, 1); w4[w4 < .02] = 0; w4 /= w4.sum(1, keepdims=True)
    return nom, idx, w4


def glb(ruta, D, piezas, extra=None):
    """piezas: lista de dict(nombre, v, n, uv, tan, f, joints=(nombres, idx, w) o None)"""
    nodos = []; binb = bytearray(); vistas = []; acc = []

    def vista(b, target=None):
        while len(binb) % 4: binb.append(0)
        o = len(binb); binb.extend(b); d = {'buffer': 0, 'byteOffset': o, 'byteLength': len(b)}
        if target: d['target'] = target
        vistas.append(d); return len(vistas) - 1

    def accesor(a, tipo, comp, target=None, mm=False):
        a = np.ascontiguousarray(a); d = {'bufferView': vista(a.tobytes(), target), 'componentType': comp, 'count': len(a), 'type': tipo}
        if mm: d['min'] = a.min(0).tolist(); d['max'] = a.max(0).tolist()
        acc.append(d); return len(acc) - 1
    hid = {}
    for h in D.orden:
        pos, padre = D.huesos[h]; pp = D.huesos[padre][0] if padre else V(0, 0, 0)
        hid[h] = len(nodos); nodos.append({'name': h, 'translation': (pos - pp).tolist()})
    for h in D.orden:
        padre = D.huesos[h][1]
        if padre: nodos[hid[padre]].setdefault('children', []).append(hid[h])
    escena = [hid[h] for h in D.orden if not D.huesos[h][1]]
    mallas = []; skins = []
    for pz in piezas:
        at = {'POSITION': accesor(pz['v'].astype(F), 'VEC3', 5126, 34962, mm=True), 'NORMAL': accesor(pz['n'].astype(F), 'VEC3', 5126, 34962),
              'TEXCOORD_0': accesor(pz['uv'].astype(F), 'VEC2', 5126, 34962)}
        if pz.get('tan') is not None: at['TANGENT'] = accesor(pz['tan'].astype(F), 'VEC4', 5126, 34962)
        nd = {'name': pz['nombre'], 'mesh': len(mallas)}
        if pz.get('joints'):
            nom, idx, w4 = pz['joints']
            if not skins:
                ibm = np.zeros((len(D.orden), 16), F)
                for i, h in enumerate(D.orden):
                    m = np.eye(4); m[:3, 3] = -D.huesos[h][0]; ibm[i] = m.T.ravel()
                skins.append({'joints': [hid[h] for h in D.orden], 'inverseBindMatrices': accesor(ibm, 'MAT4', 5126)})
            mapa = np.array([D.orden.index(h) for h in nom])
            at['JOINTS_0'] = accesor(mapa[idx].astype(np.uint8), 'VEC4', 5121, 34962)
            at['WEIGHTS_0'] = accesor(w4.astype(F), 'VEC4', 5126, 34962)
            nd['skin'] = 0
        ind = accesor(pz['f'].astype(np.uint32).ravel(), 'SCALAR', 5125, 34963)
        mallas.append({'name': pz['nombre'], 'primitives': [{'attributes': at, 'indices': ind, 'material': 0}]})
        nodos.append(nd); escena.append(len(nodos) - 1)
    g = {'asset': {'version': '2.0', 'generator': 'DINO SKY dlib'}, 'scene': 0, 'scenes': [{'nodes': escena}], 'nodes': nodos, 'meshes': mallas,
         'materials': [{'name': D.nombre, 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0, 'roughnessFactor': .7}}],
         'accessors': acc, 'bufferViews': vistas, 'buffers': [{'byteLength': len(binb)}]}
    if skins: g['skins'] = skins
    if extra: g['extras'] = extra
    js = json.dumps(g, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    while len(binb) % 4: binb.append(0)
    with open(ruta, 'wb') as fh:
        fh.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(binb)))
        fh.write(struct.pack('<II', len(js), 0x4E4F534A)); fh.write(js)
        fh.write(struct.pack('<II', len(binb), 0x004E4942)); fh.write(binb)
    print('GLB', ruta, os.path.getsize(ruta) // 1024, 'KB', flush=True)


def construye(D, salida, vox, tris, res, pinta, altura, fuerza=1.0, sigma=.07, pot=None, ao_k=1.0, extra=None):
    v, f = D.malla(vox, tris)
    vm, f2, uv = atlas(v, f, res)
    v2 = v[vm]; n2 = D.grad(v2); tan = tangentes(v2, n2, uv, f2)
    C, Nm, ORM = hornea(D, v2, n2, uv, f2, tan, res, pinta, altura, fuerza, ao_k)
    os.makedirs(salida, exist_ok=True); nb = os.path.join(salida, D.nombre)
    Image.fromarray(C).save(nb + '_color.png'); Image.fromarray(Nm).save(nb + '_normal.png'); Image.fromarray(ORM).save(nb + '_orm.png')
    j = pesos(D, v2, sigma, pot) if D.huesos else None
    glb(nb + '.glb', D, [dict(nombre=D.nombre, v=v2, n=n2, uv=uv, tan=tan, f=f2, joints=j)], extra)
    return v2, f2
