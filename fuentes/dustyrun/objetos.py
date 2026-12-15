"""DUSTY RUN · obstáculos y gente en Blender: caja, barril, tronco, vaca (con patas sueltas), tractor y espectadores.
Uso: python3 objetos.py [salida.glb]"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from decorado import Malla, mez, mult, limpia, exporta
from granja import tubo, caja

OUT = sys.argv[-1] if sys.argv[-1].endswith(".glb") else "/home/user/dr3d/out/objetos.glb"

def esfera(M, c, r, n=14, m=9, col=lambda p: (0.5, 0.5, 0.5), esc=(1, 1, 1), z_min=None, ruido=0.0, sem=0):
    """elipsoide por paralelos; devuelve lista de anillos"""
    pol = M.v((c[0], c[1], c[2] + r * esc[2]))
    anil = []
    for j in range(1, m):
        ph = math.pi * j / m
        fila = []
        for i in range(n):
            th = 2 * math.pi * i / n
            f = 1 + ruido * noise.noise(Vector((math.cos(th) * 2 + sem, math.sin(th) * 2, ph * 2)))
            p = Vector((c[0] + math.sin(ph) * math.cos(th) * r * esc[0] * f, c[1] + math.sin(ph) * math.sin(th) * r * esc[1] * f, c[2] + math.cos(ph) * r * esc[2] * f))
            if z_min is not None and p.z < z_min:
                p.z = z_min
            fila.append(M.v(p))
        anil.append(fila)
    sur = M.v((c[0], c[1], c[2] - r * esc[2] if z_min is None else z_min))
    for i in range(n):
        i2 = (i + 1) % n
        M.cara([pol, anil[0][i2], anil[0][i]], [col(pol.co)] * 3)
        for j in range(len(anil) - 1):
            a, b, c2, d = anil[j][i], anil[j][i2], anil[j + 1][i2], anil[j + 1][i]
            M.cara([a, b, c2, d], [col(v.co) for v in (a, b, c2, d)])
        M.cara([anil[-1][i], anil[-1][i2], sur], [col(anil[-1][i].co), col(anil[-1][i2].co), col(sur.co)])
    return anil

# ---------- caja de madera ----------
def caja_madera(nombre, s=0.9, semilla=1):
    rnd = random.Random(semilla)
    M = Malla(nombre)
    mad = (0.55, 0.38, 0.20); osc = (0.30, 0.20, 0.10); borde = (0.40, 0.27, 0.14)
    h = s / 2
    grosor = 0.07
    # esquinas
    for sx in (-1, 1):
        for sy in (-1, 1):
            caja(M, sx * h - 0.06 if sx < 0 else sx * h - 0.06 + 0.0, sx * h + 0.06 if sx > 0 else sx * h + 0.06, sy * h - 0.06, sy * h + 0.06, 0, s, borde)
    # tablillas en las 4 caras
    nt = 4
    ancho = (s - 0.12) / nt
    for cara in range(4):
        for k in range(nt):
            t0 = -h + 0.06 + k * ancho
            col = mult(mez(mad, (0.64, 0.46, 0.26), rnd.random()), rnd.uniform(0.9, 1.08))
            z0, z1 = 0.0 + 0.02, s - 0.02
            if cara == 0: caja(M, -h + 0.0, h, t0 + 0.012, t0 + ancho - 0.012, 0.03, s - 0.03, col) if False else None
    # (paredes sólidas con ranuras: cada cara = N tablones horizontales)
    for cara in range(4):
        for k in range(5):
            z0 = 0.04 + k * (s - 0.08) / 5; z1 = z0 + (s - 0.08) / 5 - 0.012
            col = mult(mez(mad, (0.66, 0.47, 0.26), rnd.random()), rnd.uniform(0.9, 1.08))
            if cara == 0: caja(M, -h + 0.05, h - 0.05, -h, -h + grosor, z0, z1, col)
            if cara == 1: caja(M, -h + 0.05, h - 0.05, h - grosor, h, z0, z1, col)
            if cara == 2: caja(M, -h, -h + grosor, -h + 0.05, h - 0.05, z0, z1, col)
            if cara == 3: caja(M, h - grosor, h, -h + 0.05, h - 0.05, z0, z1, col)
    # tapa y fondo
    caja(M, -h + 0.04, h - 0.04, -h + 0.04, h - 0.04, 0.0, 0.05, osc)
    caja(M, -h, h, -h, h, s - 0.05, s, mad)
    # aspa en dos caras opuestas
    for sy in (-1, 1):
        for d in (1, -1):
            a = M.v((-h + 0.06, sy * (h + 0.01), 0.08 if d > 0 else s - 0.08)); b = M.v((h - 0.06, sy * (h + 0.01), s - 0.08 if d > 0 else 0.08))
            c_ = M.v((h - 0.06, sy * (h + 0.04), s - 0.14 if d > 0 else 0.14)); d_ = M.v((-h + 0.06, sy * (h + 0.04), 0.14 if d > 0 else s - 0.14))
            M.cara([a, b, c_, d_] if sy > 0 else [d_, c_, b, a], [borde] * 4)
    return M.objeto()

# ---------- barril metálico ----------
def barril(nombre, color):
    M = Malla(nombre)
    n, R, Hh = 28, 0.44, 0.95
    perfil = [(0.0, 0.0), (0.34, 0.0), (0.40, 0.02), (0.42, 0.06), (0.43, 0.12), (0.47, 0.18), (0.47, 0.22), (0.45, 0.27), (0.44, 0.45), (0.45, 0.65), (0.45, 0.72), (0.47, 0.78), (0.47, 0.82), (0.43, 0.88), (0.42, 0.92), (0.40, 0.95), (0.33, 0.95), (0.33, 0.93), (0.0, 0.93)]
    fil = []
    for r, z in perfil:
        fila = []
        for i in range(n):
            th = 2 * math.pi * i / n
            fila.append(M.v((math.cos(th) * r, math.sin(th) * r, z)))
        fil.append(fila)
    for j in range(len(perfil) - 1):
        z = (perfil[j][1] + perfil[j + 1][1]) / 2
        aro = z < 0.30 or z > 0.70
        base = color
        c0 = mult(base, 0.85 if aro else 1.0)
        for i in range(n):
            i2 = (i + 1) % n
            rasp = 0.85 + 0.15 * noise.noise(Vector((i * 0.7, z * 6, 1.0)))
            if perfil[j][0] == 0.0 or perfil[j + 1][0] == 0.0:
                c1 = mult(base, 0.9)
            else:
                c1 = mult(c0, rasp)
            if j == 0 or j == len(perfil) - 2:
                M.cara([fil[j][i], fil[j + 1][i], fil[j + 1][i2], fil[j][i2]], [c1] * 4)
            else:
                M.cara([fil[j][i], fil[j][i2], fil[j + 1][i2], fil[j + 1][i]], [c1] * 4)
    # tapón
    esfera(M, (0.18, 0.08, 0.95), 0.045, 8, 4, lambda p: (0.12, 0.12, 0.12), (1, 1, 0.5))
    return M.objeto()

# ---------- tronco cortado ----------
def tronco(nombre, semilla=7):
    M = Malla(nombre)
    Lg, r0 = 1.0, 0.38
    segs, anil = 18, 8
    fil = []
    for j in range(anil + 1):
        x = Lg * (j / anil - 0.5)
        fila = []
        for i in range(segs):
            a = 2 * math.pi * i / segs
            n = noise.noise(Vector((x * 2 + semilla, math.cos(a) * 2.4, math.sin(a) * 2.4)))
            r = r0 * (1 + 0.12 * n + (0.09 if i % 2 else 0)) * (1 + (0.12 if j in (0, anil) else 0) * 0)
            fila.append(M.v((x, math.cos(a) * r, math.sin(a) * r + r0 * 1.05)))
        fil.append(fila)
    for j in range(anil):
        for i in range(segs):
            i2 = (i + 1) % segs
            f = lambda: mult(mez((0.11, 0.07, 0.045), (0.28, 0.19, 0.12), random.random()), 1.0)
            M.cara([fil[j][i], fil[j][i2], fil[j + 1][i2], fil[j + 1][i]], [f(), f(), f(), f()])
    for fila, sg in ((fil[0], -1), (fil[-1], 1)):
        cen = M.v((sg * Lg / 2, 0, r0 * 1.05))
        cols = lambda v: mez((0.62, 0.46, 0.28), (0.45, 0.32, 0.18), 0.5 + 0.5 * math.sin(math.hypot(v.co.y, v.co.z - r0 * 1.05) * 60))
        for i in range(segs):
            i2 = (i + 1) % segs
            vs = [fila[i], fila[i2], cen] if sg > 0 else [fila[i2], fila[i], cen]
            M.cara(vs, [cols(v) for v in vs])
    return M.objeto()

# ---------- vaca ----------
def vaca(nombre):
    rnd = random.Random(11)
    blanco, negro, rosa = (0.90, 0.88, 0.84), (0.07, 0.07, 0.08), (0.88, 0.60, 0.58)
    def manchas(p):
        n = noise.noise(Vector((p.x * 2.4 + 5, p.y * 2.0 + 2, p.z * 2.4)))
        return negro if n > 0.12 else blanco
    def piel(p, k=1.0):
        return mult(manchas(p), k)
    # el cuerpo mira hacia -Y en Blender (= +z en three)
    M = Malla(nombre + "_cuerpo")
    # torso: elipsoide largo
    esfera(M, (0, 0.0, 1.0), 0.50, 18, 11, lambda p: piel(p, 0.85 + 0.2 * max(0.0, min(1.0, (p.z - 0.5)))), (0.95, 1.7, 0.80), None, 0.03, 3)
    # grupa y pecho
    esfera(M, (0, 0.55, 1.05), 0.46, 14, 9, lambda p: piel(p, 0.95), (0.92, 1.0, 0.85), None, 0.03, 7)
    esfera(M, (0, -0.55, 1.02), 0.42, 14, 9, lambda p: piel(p, 0.95), (0.9, 1.0, 0.85), None, 0.03, 9)
    # cuello y cabeza
    tubo(M, [Vector((0, -0.8, 1.15)), Vector((0, -1.05, 1.18)), Vector((0, -1.28, 1.12))], (0.27, 0.20), 12, (0.2, 0.2, 0.2), (0.2, 0.2, 0.2), 0, 0.02)
    esfera(M, (0, -1.38, 1.05), 0.21, 14, 9, lambda p: piel(p, 1.0), (0.9, 1.15, 1.0), None, 0.0, 0)
    # hocico rosado
    esfera(M, (0, -1.58, 0.98), 0.14, 12, 7, lambda p: rosa, (1.0, 0.9, 0.8))
    for sx in (-1, 1):
        esfera(M, (sx * 0.055, -1.69, 0.99), 0.022, 6, 4, lambda p: (0.35, 0.18, 0.18), (1, 1, 1))
        esfera(M, (sx * 0.14, -1.45, 1.13), 0.034, 8, 5, lambda p: (0.03, 0.03, 0.04), (1, 1, 1))  # ojos
        # orejas
        esfera(M, (sx * 0.27, -1.33, 1.12), 0.09, 8, 5, lambda p: negro, (1.4, 0.35, 0.7))
        # cuernos
        tubo(M, [Vector((sx * 0.14, -1.32, 1.24)), Vector((sx * 0.22, -1.32, 1.33)), Vector((sx * 0.25, -1.34, 1.42))], (0.03, 0.008), 6, (0.9, 0.86, 0.76), (0.9, 0.86, 0.76))
    # ubre
    esfera(M, (0, 0.55, 0.60), 0.17, 10, 6, lambda p: rosa, (1.0, 1.1, 0.85))
    for sx in (-1, 1):
        tubo(M, [Vector((sx * 0.05, 0.55, 0.52)), Vector((sx * 0.05, 0.55, 0.44))], (0.025, 0.02), 6, rosa, rosa)
    # cola
    tubo(M, [Vector((0, 0.95, 1.2)), Vector((0, 1.08, 1.0)), Vector((0, 1.1, 0.6))], (0.03, 0.02), 6, (0.1, 0.1, 0.1), (0.1, 0.1, 0.1))
    esfera(M, (0, 1.1, 0.52), 0.06, 8, 5, lambda p: (0.06, 0.05, 0.05), (0.7, 0.7, 1.4))
    cuerpo = M.objeto()
    patas = []
    for k, (sx, y) in enumerate(((-1, -0.55), (1, -0.55), (-1, 0.62), (1, 0.62))):
        P = Malla(f"{nombre}_pata{k}")
        # pata con origen en la cadera (0,0,0) -> se coloca el objeto en la cadera
        tubo(P, [Vector((0, 0, 0.0)), Vector((0, 0, -0.28)), Vector((0, 0, -0.55)), Vector((0, 0, -0.78))], (0.12, 0.055), 10, (0.88, 0.86, 0.82) if (k % 2 == 0) else (0.09, 0.09, 0.1), (0.8, 0.78, 0.74))
        esfera(P, (0, 0.0, -0.80), 0.075, 8, 5, lambda p: (0.1, 0.09, 0.08), (1, 1.3, 0.55))
        o = P.objeto()
        o.location = (sx * 0.32, y, 0.88)
        patas.append(o)
    return [cuerpo] + patas

# ---------- tractor ----------
def tractor(nombre):
    M = Malla(nombre)
    verde, verde2, neg, vidrio, amarillo = (0.16, 0.50, 0.17), (0.10, 0.34, 0.11), (0.06, 0.06, 0.07), (0.28, 0.42, 0.52), (0.85, 0.72, 0.15)
    # capó, motor y rejilla (frente hacia -Y)
    caja(M, -0.62, 0.62, -1.9, -0.2, 0.75, 1.55, verde)
    caja(M, -0.66, 0.66, -1.95, -1.88, 0.80, 1.40, (0.78, 0.8, 0.82))
    for k in range(8):
        caja(M, -0.55 + k * 0.14, -0.50 + k * 0.14, -1.97, -1.94, 0.86, 1.34, neg)
    # chasis
    caja(M, -0.55, 0.55, -1.7, 1.05, 0.55, 0.85, (0.20, 0.22, 0.24))
    # cabina
    caja(M, -0.65, 0.65, -0.1, 1.2, 0.85, 1.05, verde2)
    for (x0, x1) in ((-0.64, -0.56), (0.56, 0.64)):
        caja(M, x0, x1, 0.0, 0.1, 1.05, 2.45, verde2); caja(M, x0, x1, 1.05, 1.15, 1.05, 2.45, verde2)
    caja(M, -0.66, 0.66, -0.1, 1.2, 2.45, 2.58, verde2)
    for (x0, x1, y0, y1) in ((-0.62, 0.62, -0.02, 0.0), (-0.62, 0.62, 1.1, 1.12)):
        caja(M, x0, x1, y0, y1, 1.1, 2.4, vidrio)
    caja(M, -0.62, -0.60, 0.1, 1.05, 1.1, 2.4, vidrio); caja(M, 0.60, 0.62, 0.1, 1.05, 1.1, 2.4, vidrio)
    # escape, faros
    tubo(M, [Vector((0.45, -1.3, 1.55)), Vector((0.45, -1.3, 2.1)), Vector((0.45, -1.3, 2.3))], (0.05, 0.05), 8, neg, neg)
    for sx in (-1, 1):
        esfera(M, (sx * 0.45, -1.97, 1.15), 0.09, 8, 5, lambda p: (1.0, 0.95, 0.7), (1, 0.5, 1))
    # ruedas con tacos
    def rueda(cx, cy, r, ancho):
        n = 22
        for lado in (-1, 1):
            pass
        anil = []
        for j, (x, rr) in enumerate([(-ancho / 2, r * 0.82), (-ancho / 2 + 0.05, r), (ancho / 2 - 0.05, r), (ancho / 2, r * 0.82)]):
            fila = []
            for i in range(n):
                th = 2 * math.pi * i / n
                taco = 1.0 + (0.07 if (i % 2 and j in (1, 2)) else 0)
                fila.append(M.v((cx + x, cy + math.cos(th) * rr * taco, r + math.sin(th) * rr * taco)))
            anil.append(fila)
        for j in range(3):
            for i in range(n):
                i2 = (i + 1) % n
                M.cara([anil[j][i], anil[j][i2], anil[j + 1][i2], anil[j + 1][i]], [mult(neg, 1.5 if (i % 2) else 1.0)] * 4)
        for xo, sgn in ((-ancho / 2, -1), (ancho / 2, 1)):
            cen = M.v((cx + xo + 0.012 * sgn, cy, r))
            fila = anil[0] if sgn < 0 else anil[3]
            for i in range(n):
                i2 = (i + 1) % n
                M.cara([fila[i], fila[i2], cen] if sgn > 0 else [fila[i2], fila[i], cen], [(0.75, 0.62, 0.12)] * 3)
    rueda(-0.92, 0.75, 0.78, 0.50); rueda(0.92, 0.75, 0.78, 0.50)
    rueda(-0.78, -1.2, 0.48, 0.30); rueda(0.78, -1.2, 0.48, 0.30)
    return M.objeto()

# ---------- espectadores ----------
def espectador(nombre, camisa, pantalon, piel, pelo, brazos_arriba=False, nino=False, semilla=1):
    rnd = random.Random(semilla)
    M = Malla(nombre)
    k = 0.82 if nino else 1.0
    cab = 1.62 * k
    # piernas
    for sx in (-1, 1):
        tubo(M, [Vector((sx * 0.10 * k, 0, 0.05)), Vector((sx * 0.10 * k, 0.0, 0.5 * k)), Vector((sx * 0.11 * k, 0, 0.92 * k))], (0.065 * k, 0.085 * k), 9, pantalon, pantalon)
        esfera(M, (sx * 0.10 * k, -0.06 * k, 0.04), 0.07 * k, 8, 5, lambda p: (0.07, 0.06, 0.06), (0.9, 1.5, 0.6))
    # torso
    tubo(M, [Vector((0, 0, 0.90 * k)), Vector((0, 0, 1.12 * k)), Vector((0, 0, 1.38 * k))], (0.17 * k, 0.19 * k), 12, camisa, mult(camisa, 1.08))
    esfera(M, (0, 0, 1.40 * k), 0.185 * k, 12, 6, lambda p: mult(camisa, 1.05), (1.0, 0.7, 0.55))
    # cuello y cabeza
    tubo(M, [Vector((0, 0, 1.44 * k)), Vector((0, 0, 1.52 * k))], (0.06 * k, 0.055 * k), 8, piel, piel)
    esfera(M, (0, 0, cab), 0.115 * k, 14, 9, lambda p: piel, (0.9, 1.0, 1.1), None, 0.0)
    # pelo
    esfera(M, (0, 0.015 * k, cab + 0.03 * k), 0.12 * k, 12, 6, lambda p: pelo if p.z > cab + 0.0 or p.y > 0.04 else piel, (0.96, 1.0, 0.92))
    # ojos y nariz (el espectador mira a -Y)
    for sx in (-1, 1):
        esfera(M, (sx * 0.04 * k, -0.105 * k, cab + 0.015 * k), 0.016 * k, 6, 4, lambda p: (0.05, 0.05, 0.06))
    esfera(M, (0, -0.115 * k, cab - 0.02 * k), 0.02 * k, 6, 4, lambda p: mult(piel, 0.92))
    # brazos
    for sx in (-1, 1):
        if brazos_arriba:
            pts = [Vector((sx * 0.2 * k, 0, 1.34 * k)), Vector((sx * 0.34 * k, -0.05 * k, 1.5 * k)), Vector((sx * 0.4 * k, -0.08 * k, 1.78 * k))]
        else:
            pts = [Vector((sx * 0.2 * k, 0, 1.34 * k)), Vector((sx * 0.25 * k, -0.02 * k, 1.08 * k)), Vector((sx * 0.24 * k, -0.12 * k, 0.86 * k))]
        tubo(M, pts, (0.05 * k, 0.04 * k), 8, camisa, piel)
        esfera(M, (pts[-1].x, pts[-1].y, pts[-1].z + (0.04 if brazos_arriba else -0.03)), 0.05 * k, 8, 5, lambda p: piel)
    return M.objeto()

if __name__ == "__main__":
    limpia()
    obs = [caja_madera("caja0", 0.9, 1), caja_madera("caja1", 0.77, 2), barril("barril_azul", (0.10, 0.28, 0.65)), barril("barril_rojo", (0.62, 0.12, 0.08)), tronco("tronco_c", 7)]
    obs.extend(vaca("vaca"))
    obs.append(tractor("tractor"))
    cam = [(0.65, 0.12, 0.09), (0.12, 0.28, 0.62), (0.78, 0.62, 0.08), (0.10, 0.45, 0.22), (0.90, 0.88, 0.84), (0.45, 0.15, 0.55)]
    pie = [(0.80, 0.60, 0.46), (0.55, 0.38, 0.27), (0.88, 0.70, 0.56), (0.38, 0.26, 0.18), (0.82, 0.62, 0.48), (0.62, 0.44, 0.32)]
    pel = [(0.12, 0.08, 0.05), (0.45, 0.28, 0.12), (0.08, 0.06, 0.05), (0.62, 0.50, 0.22), (0.25, 0.16, 0.10), (0.75, 0.72, 0.70)]
    pan = [(0.16, 0.20, 0.33), (0.22, 0.22, 0.24), (0.25, 0.20, 0.14), (0.18, 0.26, 0.30), (0.30, 0.28, 0.22), (0.14, 0.14, 0.18)]
    for i in range(6):
        obs.append(espectador(f"gente{i}", cam[i], pan[i], pie[i], pel[i], brazos_arriba=(i % 2 == 0), nino=(i == 3), semilla=i))
    for o in obs:
        print(o.name, "tri≈", sum(len(p.vertices) - 2 for p in o.data.polygons))
    exporta(obs, OUT)
    print("OK", OUT)
