"""DUSTY RUN · casas del pueblo en Blender (bpy headless): seis casas con fachada de verdad
(zócalo de piedra, esquinas de sillería, ventanas con marco, cruceta, alféizar y postigos, puerta con escalón, cornisa,
tejado a dos aguas con hileras de teja, caballete, chimenea y frontón con óculo; balcón en algunas).
Convenio: ancho w en x, fondo d en y, fachada hacia -y (three +z), apoya en z=0. Uso: python3 casas.py [salida.glb]"""
import bpy, bmesh, math, random, sys
from mathutils import Vector, noise
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from decorado import Malla, mez, mult, limpia, exporta

OUT = sys.argv[-1] if sys.argv[-1].endswith(".glb") else "/home/user/dr3d/out/casas.glb"
hexc = lambda h: tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
YESO = [hexc(c) for c in ("#e8d6b0", "#d9a679", "#cfc3a4", "#e8c9a0", "#d8b4a0", "#c9d3c0")]
PIEDRA = (0.46, 0.42, 0.38)
MARCO = [(0.96, 0.94, 0.88), (0.30, 0.19, 0.11), (0.93, 0.90, 0.82), (0.30, 0.19, 0.11), (0.96, 0.94, 0.88), (0.30, 0.19, 0.11)]
POSTIGO = [(0.20, 0.42, 0.28), (0.52, 0.18, 0.12), (0.22, 0.34, 0.50), (0.20, 0.42, 0.28), (0.58, 0.40, 0.14), (0.52, 0.18, 0.12)]
TEJA = (0.62, 0.26, 0.15)
VIDRIO_O = (0.10, 0.16, 0.24)
VIDRIO_L = (0.98, 0.78, 0.38)

def box(M, x0, x1, y0, y1, z0, z1, col, col_sup=None):
    v = lambda x, y, z: M.v((x, y, z))
    p = [v(x0, y0, z0), v(x1, y0, z0), v(x1, y1, z0), v(x0, y1, z0), v(x0, y0, z1), v(x1, y0, z1), v(x1, y1, z1), v(x0, y1, z1)]
    cs = col_sup or col
    for idx, c in (((4, 5, 6, 7), cs), ((0, 1, 5, 4), col), ((1, 2, 6, 5), mult(col, 0.9)), ((2, 3, 7, 6), mult(col, 0.95)), ((3, 0, 4, 7), mult(col, 0.9))):
        M.cara([p[i] for i in idx], [c] * 4)

def pared(M, x0, x1, y0, y1, z0, z1, col, nx, nz, cara_y=None, cara_x=None, seed=0):
    """malla de cuadros con mancha suave de yeso y suciedad abajo; cara_y=-1/+1 (frente/fondo) o cara_x=-1/+1 (laterales)"""
    def vv(u, w):
        if cara_y is not None:
            x = x0 + (x1 - x0) * u / nx
            y = y0 if cara_y < 0 else y1
        else:
            x = x0 if cara_x < 0 else x1
            y = y0 + (y1 - y0) * u / nx
        z = z0 + (z1 - z0) * w / nz
        n = 0.93 + 0.10 * noise.noise(Vector((x * 0.55 + seed, y * 0.55, z * 0.55))) + 0.05 * math.sin(x * 9.1 + z * 3.7)
        suc = 1 - 0.22 * max(0, 1 - z / 1.6)
        return M.v((x, y, z)), mult(col, n * suc)
    for i in range(nx):
        for j in range(nz):
            a, b, c, d = vv(i, j), vv(i + 1, j), vv(i + 1, j + 1), vv(i, j + 1)
            M.cara([a[0], b[0], c[0], d[0]], [a[1], b[1], c[1], d[1]])

def casa(nombre, w, h, d, k):
    rnd = random.Random(100 + k)
    M = Malla(nombre)
    col = YESO[k]
    fy, by = -d / 2, d / 2
    gx, gz, gd = max(2, int(w / 1.1)), max(2, int(h / 1.1)), max(2, int(d / 1.1))
    pared(M, -w / 2, w / 2, fy, fy, 0.0, h, col, gx, gz, cara_y=-1, seed=k)
    pared(M, -w / 2, w / 2, by, by, 0.0, h, col, gx, gz, cara_y=1, seed=k + 9)
    pared(M, -w / 2, -w / 2, fy, by, 0.0, h, col, gd, gz, cara_x=-1, seed=k + 3)
    pared(M, w / 2, w / 2, fy, by, 0.0, h, col, gd, gz, cara_x=1, seed=k + 5)
    box(M, -w / 2 - 0.08, w / 2 + 0.08, fy - 0.08, by + 0.08, 0.0, 0.7, PIEDRA, mult(PIEDRA, 1.1))
    # esquinas de sillería
    for sx in (-1, 1):
        for sy in (-1, 1):
            z, i = 0.7, 0
            while z < h - 0.4:
                bl = 0.42 + 0.14 * (i % 2)
                lx = 0.38 if i % 2 == 0 else 0.26
                x0, x1 = (-w / 2 - 0.03, -w / 2 + lx) if sx < 0 else (w / 2 - lx, w / 2 + 0.03)
                yy = fy if sy < 0 else by
                y0, y1 = (yy - 0.05, yy + 0.30) if sy < 0 else (yy - 0.30, yy + 0.05)
                box(M, x0, x1, y0, y1, z, z + bl - 0.04, mult(col, 0.84 + 0.1 * (i % 2)))
                z += bl
                i += 1
    nf = max(1, round(h / 3.6))
    fh = h / nf
    box(M, -w / 2 - 0.30, w / 2 + 0.30, fy - 0.30, by + 0.30, h - 0.34, h, mult(col, 1.06), mult(col, 1.08))
    for f in range(1, nf):
        box(M, -w / 2 - 0.05, w / 2 + 0.05, fy - 0.10, by + 0.10, f * fh - 0.07, f * fh + 0.07, mult(col, 1.04))
    nc = max(2, round(w / 2.6))
    sp = w / nc
    marco, post = MARCO[k], POSTIGO[k]
    puerta = (nc - 1) // 2 if k % 2 == 0 else nc // 2

    def ventana(cx, zc, ww, wh, yf, sgn, lit, con_postigo, flor):
        o = lambda a, b: (yf + sgn * a, yf + sgn * b) if sgn > 0 else (yf + sgn * b, yf + sgn * a)
        g0, g1 = o(0.0, 0.03)
        box(M, cx - ww / 2, cx + ww / 2, g0, g1, zc - wh / 2, zc + wh / 2, VIDRIO_L if lit else VIDRIO_O)
        m0, m1 = o(0.0, 0.10)
        t = 0.09
        box(M, cx - ww / 2 - t, cx - ww / 2, m0, m1, zc - wh / 2 - t, zc + wh / 2 + t, marco)
        box(M, cx + ww / 2, cx + ww / 2 + t, m0, m1, zc - wh / 2 - t, zc + wh / 2 + t, marco)
        box(M, cx - ww / 2, cx + ww / 2, m0, m1, zc + wh / 2, zc + wh / 2 + t, marco)
        box(M, cx - ww / 2, cx + ww / 2, m0, m1, zc - wh / 2 - t, zc - wh / 2, marco)
        n0, n1 = o(0.0, 0.07)
        box(M, cx - 0.03, cx + 0.03, n0, n1, zc - wh / 2, zc + wh / 2, marco)
        box(M, cx - ww / 2, cx + ww / 2, n0, n1, zc + 0.09, zc + 0.15, marco)
        s0, s1 = o(0.0, 0.24)
        box(M, cx - ww / 2 - 0.16, cx + ww / 2 + 0.16, s0, s1, zc - wh / 2 - 0.20, zc - wh / 2 - t, mult(marco, 0.9), marco)
        l0, l1 = o(0.0, 0.16)
        box(M, cx - ww / 2 - 0.14, cx + ww / 2 + 0.14, l0, l1, zc + wh / 2 + t, zc + wh / 2 + t + 0.14, mult(col, 0.92))
        if con_postigo:
            for sx in (-1, 1):
                x0 = cx + sx * (ww / 2 + t + 0.02)
                p0, p1 = o(0.0, 0.07)
                xa, xb = (x0, x0 + 0.5) if sx > 0 else (x0 - 0.5, x0)
                box(M, xa, xb, p0, p1, zc - wh / 2 - t, zc + wh / 2 + t, post)
                for q in range(4):
                    zz = zc - wh / 2 + wh * (q + 0.5) / 4
                    s0_, s1_ = o(0.07, 0.10)
                    box(M, xa + 0.04, xb - 0.04, s0_, s1_, zz - 0.03, zz + 0.03, mult(post, 0.8))
        if flor:
            f0, f1 = o(0.0, 0.30)
            box(M, cx - ww / 2 - 0.05, cx + ww / 2 + 0.05, f0, f1, zc - wh / 2 - 0.45, zc - wh / 2 - 0.20, (0.36, 0.22, 0.12))
            for q in range(5):
                xx = cx - ww / 2 + ww * (q + 0.5) / 5
                fl0, fl1 = o(0.04, 0.26)
                box(M, xx - 0.07, xx + 0.07, fl0, fl1, zc - wh / 2 - 0.20, zc - wh / 2 - 0.02 + 0.12 * (q % 2), (0.18, 0.46, 0.16) if q % 2 else (0.78, 0.16, 0.18))

    ww, wh = 0.98, min(1.7, fh * 0.46)
    for f in range(nf):
        zc = f * fh + fh * 0.56
        for c in range(nc):
            cx = -w / 2 + sp * (c + 0.5)
            if not (f == 0 and c == puerta):
                ventana(cx, zc, ww, wh, fy, -1, rnd.random() < 0.3, (c + f + k) % 3 != 1, f > 0 and rnd.random() < 0.45)
            ventana(-cx, zc, ww, wh, by, 1, rnd.random() < 0.3, False, False)
        nl = max(1, round(d / 4.5))
        for q in range(nl):
            yy = fy + d * (q + 0.5) / nl
            ww2, wh2 = 0.8, wh * 0.9
            z0_, z1_ = zc - wh2 / 2, zc + wh2 / 2
            for sx in (-1, 1):
                xx = sx * w / 2
                xs = (xx - 0.09, xx) if sx < 0 else (xx, xx + 0.09)
                box(M, xx - 0.05 if sx < 0 else xx - 0.03, xx + 0.03 if sx < 0 else xx + 0.05, yy - ww2 / 2, yy + ww2 / 2, z0_, z1_, VIDRIO_O)
                for (a, b, c_, d_) in ((yy - ww2 / 2 - 0.08, yy - ww2 / 2, z0_ - 0.08, z1_ + 0.08), (yy + ww2 / 2, yy + ww2 / 2 + 0.08, z0_ - 0.08, z1_ + 0.08),
                                       (yy - ww2 / 2, yy + ww2 / 2, z1_, z1_ + 0.08), (yy - ww2 / 2, yy + ww2 / 2, z0_ - 0.08, z0_)):
                    box(M, xs[0], xs[1], a, b, c_, d_, marco)
    # puerta
    px = -w / 2 + sp * (puerta + 0.5)
    pw, ph = 1.25, min(2.5, fh * 0.66)
    madera = (0.30, 0.17, 0.09) if k % 2 else (0.20, 0.30, 0.22)
    box(M, px - pw / 2 - 0.14, px + pw / 2 + 0.14, fy - 0.14, fy, 0.0, ph + 0.14, mult(marco, 0.95))
    box(M, px - pw / 2, px + pw / 2, fy - 0.10, fy - 0.02, 0.0, ph, madera)
    for q in range(2):
        for r in range(2):
            xa = px - pw / 2 + 0.10 + q * (pw / 2)
            box(M, xa, xa + pw / 2 - 0.2, fy - 0.14, fy - 0.10, 0.18 + r * (ph / 2 - 0.1), 0.18 + r * (ph / 2 - 0.1) + ph / 2 - 0.3, mult(madera, 1.18))
    box(M, px + pw / 2 - 0.25, px + pw / 2 - 0.15, fy - 0.2, fy - 0.12, ph * 0.46, ph * 0.46 + 0.09, (0.75, 0.62, 0.22))
    box(M, px - pw / 2 - 0.35, px + pw / 2 + 0.35, fy - 0.85, fy - 0.1, 0.0, 0.12, PIEDRA)
    box(M, px - pw / 2 - 0.2, px + pw / 2 + 0.2, fy - 0.55, fy - 0.14, 0.12, 0.24, mult(PIEDRA, 1.1))
    box(M, px - pw / 2 - 0.35, px + pw / 2 + 0.35, fy - 0.45, fy - 0.12, ph + 0.14, ph + 0.30, mult(col, 0.92))
    # balcón
    if k in (2, 5) and nf > 1 and nc >= 3:
        bz = fh
        cx = -w / 2 + sp * (nc // 2 + 0.5) if nc % 2 == 0 else 0.0
        bw = min(w * 0.5, 3.4)
        fe = (0.12, 0.12, 0.14)
        box(M, cx - bw / 2, cx + bw / 2, fy - 1.1, fy - 0.06, bz - 0.08, bz + 0.12, PIEDRA, mult(PIEDRA, 1.1))
        n = int(bw / 0.28)
        for q in range(n + 1):
            xx = cx - bw / 2 + 0.06 + q * (bw - 0.12) / n
            box(M, xx - 0.025, xx + 0.025, fy - 1.06, fy - 1.0, bz + 0.12, bz + 1.02, fe)
        box(M, cx - bw / 2, cx + bw / 2, fy - 1.1, fy - 0.96, bz + 1.0, bz + 1.08, fe)
        box(M, cx - bw / 2, cx - bw / 2 + 0.05, fy - 1.1, fy - 0.06, bz + 0.12, bz + 1.0, fe)
        box(M, cx + bw / 2 - 0.05, cx + bw / 2, fy - 1.1, fy - 0.06, bz + 0.12, bz + 1.0, fe)
    # tejado
    oh, od = 0.55, 0.55
    half = w / 2 + oh
    pend = 0.62
    rise = half * pend
    zr = lambda x: h + pend * (half - abs(x))
    for yy, sg in ((fy, -1), (by, 1)):
        pts = [(-w / 2, h), (w / 2, h), (w / 2, zr(w / 2) - 0.04), (0, h + rise - 0.04), (-w / 2, zr(w / 2) - 0.04)]
        cs = [mult(col, 0.95 + 0.06 * noise.noise(Vector((x, yy, z)))) for x, z in pts]
        vs = [M.v((x, yy, z)) for x, z in pts]
        if sg > 0:
            vs, cs = vs[::-1], cs[::-1]
        M.cara(vs, cs)
    ox, oz = 0.0, h + rise * 0.42
    for q in range(16):
        a0, a1 = 2 * math.pi * q / 16, 2 * math.pi * (q + 1) / 16
        r0, r1, yy = 0.34, 0.50, fy - 0.07
        M.cara([M.v((ox + math.cos(a0) * r0, yy, oz + math.sin(a0) * r0)), M.v((ox + math.cos(a1) * r0, yy, oz + math.sin(a1) * r0)),
                M.v((ox + math.cos(a1) * r1, yy - 0.03, oz + math.sin(a1) * r1)), M.v((ox + math.cos(a0) * r1, yy - 0.03, oz + math.sin(a0) * r1))], [marco] * 4)
        M.cara([M.v((ox, yy + 0.02, oz)), M.v((ox + math.cos(a0) * r0, yy + 0.02, oz + math.sin(a0) * r0)), M.v((ox + math.cos(a1) * r0, yy + 0.02, oz + math.sin(a1) * r0))],
               [VIDRIO_L if k % 2 else VIDRIO_O] * 3)
    nr, nt = 10, max(10, round((d + 2 * od) / 0.5))
    y0, y1 = fy - od, by + od
    for sg in (-1, 1):
        for r in range(nr):
            t0, t1 = r / nr, (r + 1) / nr
            xa, xb = sg * (half - half * t0), sg * (half - half * t1)
            za, zb = zr(xa), zr(xb)
            for c in range(nt):
                ya, yb = y0 + (y1 - y0) * c / nt, y0 + (y1 - y0) * (c + 1) / nt
                tono = mult(TEJA, 0.78 + 0.34 * rnd.random() + 0.06 * (c % 2))
                tono = mez(tono, (0.35, 0.18, 0.12), 0.25 * max(0, noise.noise(Vector((c * 0.3, r * 0.4, k)))))
                lip = 0.06
                v = lambda x, y, z: M.v((x, y, z))
                a, b, c_, d_ = v(xa, ya, za), v(xa, yb, za), v(xb, yb, zb + lip), v(xb, ya, zb + lip)
                if sg < 0:
                    M.cara([a, b, c_, d_], [mult(tono, 0.72)] * 2 + [tono] * 2)
                else:
                    M.cara([a, d_, c_, b], [mult(tono, 0.72), tono, tono, mult(tono, 0.72)])
                e, f_ = v(xa, ya, za - 0.07), v(xa, yb, za - 0.07)
                M.cara([e, f_, b, a] if sg < 0 else [e, a, b, f_], [mult(tono, 0.5)] * 4)
    box(M, -0.22, 0.22, y0 - 0.05, y1 + 0.05, h + rise - 0.04, h + rise + 0.22, mult(TEJA, 0.85))
    for sg in (-1, 1):
        for yy in (y0 - 0.02, y1 + 0.02):
            for q in range(10):
                xa, xb = sg * (half - half * q / 10), sg * (half - half * (q + 1) / 10)
                a0, a1 = yy - 0.07, yy + 0.07
                M.cara([M.v((xa, a0, zr(xa) + 0.14)), M.v((xb, a0, zr(xb) + 0.14)), M.v((xb, a1, zr(xb) + 0.14)), M.v((xa, a1, zr(xa) + 0.14))], [mult(marco, 0.95)] * 4)
                M.cara([M.v((xa, a0, zr(xa) - 0.12)), M.v((xa, a1, zr(xa) - 0.12)), M.v((xb, a1, zr(xb) - 0.12)), M.v((xb, a0, zr(xb) - 0.12))], [mult(marco, 0.7)] * 4)
                M.cara([M.v((xa, a0, zr(xa) - 0.12)), M.v((xb, a0, zr(xb) - 0.12)), M.v((xb, a0, zr(xb) + 0.14)), M.v((xa, a0, zr(xa) + 0.14))], [mult(marco, 0.9)] * 4)
    cxh = w * 0.25
    zb_ = zr(cxh) - 0.6
    box(M, cxh - 0.38, cxh + 0.38, -0.38, 0.38, zb_, h + rise + 1.5, (0.55, 0.38, 0.30), (0.5, 0.4, 0.34))
    box(M, cxh - 0.48, cxh + 0.48, -0.48, 0.48, h + rise + 1.5, h + rise + 1.7, PIEDRA)
    box(M, cxh - 0.26, cxh + 0.26, -0.26, 0.26, h + rise + 1.7, h + rise + 1.74, (0.05, 0.05, 0.06))
    return M.objeto()


def casa_lod(nombre, w, h, d, k):
    """versión lejana (~200 triángulos): volumen, ventanas pintadas, tejado y chimenea"""
    rnd = random.Random(300 + k)
    M = Malla(nombre)
    col = YESO[k]
    fy, by = -d / 2, d / 2
    box(M, -w / 2, w / 2, fy, by, 0.0, 0.7, PIEDRA)
    box(M, -w / 2, w / 2, fy, by, 0.7, h, col)
    nf = max(1, round(h / 3.6)); fh = h / nf
    nc = max(2, round(w / 2.6)); sp = w / nc
    for f in range(nf):
        for c in range(nc):
            cx = -w / 2 + sp * (c + 0.5); zc = f * fh + fh * 0.56
            cv = VIDRIO_L if rnd.random() < 0.3 else VIDRIO_O
            box(M, cx - 0.5, cx + 0.5, fy - 0.07, fy, zc - 0.85, zc + 0.85, cv)
            box(M, -cx - 0.5, -cx + 0.5, by, by + 0.07, zc - 0.85, zc + 0.85, cv)
    oh = 0.55; half = w / 2 + oh; pend = 0.62; rise = half * pend
    zr = lambda x: h + pend * (half - abs(x))
    for yy, sg in ((fy, -1), (by, 1)):
        pts = [(-w / 2, h), (w / 2, h), (w / 2, zr(w / 2)), (0, h + rise), (-w / 2, zr(w / 2))]
        vs = [M.v((x, yy, z)) for x, z in pts]; cs = [col] * 5
        if sg > 0: vs, cs = vs[::-1], cs[::-1]
        M.cara(vs, cs)
    y0, y1 = fy - 0.55, by + 0.55
    for sg in (-1, 1):
        a = M.v((sg * half, y0, h)); b = M.v((sg * half, y1, h)); c = M.v((0, y1, h + rise)); d_ = M.v((0, y0, h + rise))
        M.cara([a, b, c, d_] if sg < 0 else [a, d_, c, b], [mult(TEJA, 0.85)] * 4)
    box(M, w * 0.25 - 0.4, w * 0.25 + 0.4, -0.4, 0.4, zr(w * 0.25) - 0.4, h + rise + 1.6, (0.55, 0.38, 0.30))
    return M.objeto()

def murete(nombre):
    """muro bajo de piedra de 4 x 0.9 x 0.6 m: hileras de sillares irregulares y albardilla"""
    rnd = random.Random(7)
    M = Malla(nombre)
    for r in range(4):
        x = -2.0
        z0 = r * 0.2
        while x < 2.0 - 0.05:
            L = min(rnd.uniform(0.55, 0.95), 2.0 - x)
            t = 0.5 + 0.1 * rnd.random()
            c = mez((0.55, 0.50, 0.44), (0.72, 0.66, 0.58), rnd.random())
            box(M, x + 0.015, x + L - 0.015, -0.28 + rnd.uniform(0, 0.03), 0.28 - rnd.uniform(0, 0.03), z0, z0 + 0.19, c, mult(c, 1.1))
            x += L
    box(M, -2.14, 2.14, -0.42, 0.42, -0.12, 0.07, (0.22, 0.19, 0.16))  # zanja de tierra: asienta el muro
    box(M, -2.04, 2.04, -0.32, 0.32, 0.8, 0.92, (0.74, 0.70, 0.64), (0.80, 0.76, 0.70))
    return M.objeto()

def farola(nombre):
    """farola de hierro de 4,6 m: base acanalada, fuste, brazo curvo y linterna con cristal encendido"""
    M = Malla(nombre)
    fe, fe2 = (0.10, 0.11, 0.13), (0.18, 0.19, 0.22)
    def anillo(z0, z1, r0, r1, col, n=14):
        a = [M.v((math.cos(2 * math.pi * i / n) * r0, math.sin(2 * math.pi * i / n) * r0, z0)) for i in range(n)]
        b = [M.v((math.cos(2 * math.pi * i / n) * r1, math.sin(2 * math.pi * i / n) * r1, z1)) for i in range(n)]
        for i in range(n):
            j = (i + 1) % n
            M.cara([a[i], a[j], b[j], b[i]], [col] * 4)
    anillo(0.0, 0.18, 0.26, 0.20, fe2); anillo(0.18, 0.55, 0.20, 0.11, fe); anillo(0.55, 0.62, 0.15, 0.15, fe2)
    anillo(0.62, 3.9, 0.075, 0.06, fe); anillo(3.9, 3.98, 0.12, 0.12, fe2)
    # brazo curvo hacia +x
    pts = [(0.0, 3.95), (0.12, 4.35), (0.45, 4.58), (0.9, 4.5)]
    for q in range(len(pts) - 1):
        (x0, z0), (x1, z1) = pts[q], pts[q + 1]
        box(M, x0 - 0.035, x1 + 0.035, -0.035, 0.035, min(z0, z1) - 0.035, max(z0, z1) + 0.035, fe)
    # linterna
    cx, cz = 0.9, 4.1
    box(M, cx - 0.2, cx + 0.2, -0.2, 0.2, cz - 0.06, cz, fe2)
    box(M, cx - 0.16, cx + 0.16, -0.16, 0.16, cz, cz + 0.32, (1.0, 0.86, 0.50))
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(M, cx + sx * 0.17 - 0.015, cx + sx * 0.17 + 0.015, sy * 0.17 - 0.015, sy * 0.17 + 0.015, cz, cz + 0.34, fe)
    box(M, cx - 0.23, cx + 0.23, -0.23, 0.23, cz + 0.32, cz + 0.4, fe2)
    box(M, cx - 0.12, cx + 0.12, -0.12, 0.12, cz + 0.4, cz + 0.5, fe)
    for v in M.bm.verts:
        v.co.x, v.co.y = v.co.y, -v.co.x
    return M.objeto()

if __name__ == "__main__":
    limpia()
    tip = [(8, 8, 9), (7, 6.4, 8), (9, 9.6, 10), (6.5, 7.2, 7), (8.4, 6.4, 8), (7, 10.4, 7.5)]
    obs = [casa(f"casa{i}", *t, i) for i, t in enumerate(tip)] + [casa_lod(f"casaL{i}", *t, i) for i, t in enumerate(tip)] + [murete("murete"), farola("farola")]
    for o in obs:
        print(o.name, "tri≈", sum(len(p.vertices) - 2 for p in o.data.polygons))
    exporta(obs, OUT)
    print("OK", OUT)
