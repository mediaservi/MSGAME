"""DUSTY RUN · granja en Blender: robles con hojas en tarjetas, pacas, granero, silo y molino.
Uso: python3 granja.py [salida.glb]   (usa Malla y helpers de decorado.py)"""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from decorado import Malla, mez, mult, limpia, exporta

OUT = sys.argv[-1] if sys.argv[-1].endswith(".glb") else "/home/user/dr3d/out/granja.glb"

def tubo(M, pts, radios, segs, col0, col1, rnd_s=0, ruido=0.0):
    """tubo a lo largo de una polilínea; devuelve la lista de anillos"""
    anillos = []
    n = len(pts)
    for k, p in enumerate(pts):
        t = k / (n - 1)
        d = (pts[min(k + 1, n - 1)] - pts[max(k - 1, 0)]).normalized()
        a = d.cross(Vector((0, 0, 1)))
        if a.length < 1e-3:
            a = Vector((1, 0, 0))
        a.normalize()
        b = d.cross(a).normalized()
        r = radios[0] + (radios[1] - radios[0]) * t
        fila = []
        for i in range(segs):
            th = 2 * math.pi * i / segs
            nz = noise.noise(Vector((math.cos(th) * 2 + rnd_s, math.sin(th) * 2, t * 3))) * ruido
            v = p + (a * math.cos(th) + b * math.sin(th)) * r * (1 + nz)
            fila.append(M.v(v))
        anillos.append(fila)
    for k in range(n - 1):
        t = (k + 0.5) / (n - 1)
        c = mez(col0, col1, t)
        for i in range(segs):
            i2 = (i + 1) % segs
            M.cara([anillos[k][i], anillos[k][i2], anillos[k + 1][i2], anillos[k + 1][i]], [c, c, mult(c, 1.05), mult(c, 1.05)])
    return anillos

# ---------- roble ----------
def roble(nombre, semilla, near=True):
    rnd = random.Random(semilla)
    T = Malla(nombre + "_tr")
    H = rnd.uniform(5.4, 6.4)
    cb0, cb1 = (0.22, 0.16, 0.11), (0.42, 0.32, 0.22)
    # tronco con raíces ensanchadas
    segs = 12 if near else 6
    pts = [Vector((0.05 * math.sin(k), 0.04 * math.cos(k * 1.3), H * k / 6)) for k in range(7)]
    tubo(T, pts, (0.62, 0.34), segs, cb0, cb1, semilla, 0.10 if near else 0)
    # ramas principales que suben hacia la copa
    nr = 4 if near else 3
    puntas = []
    for r in range(nr):
        ang = 2 * math.pi * r / nr + rnd.uniform(-0.3, 0.3)
        base = Vector((0, 0, H * rnd.uniform(0.6, 0.78)))
        fin = Vector((math.cos(ang) * rnd.uniform(2.2, 3.4), math.sin(ang) * rnd.uniform(2.2, 3.4), H + rnd.uniform(1.4, 2.6)))
        med = (base + fin) / 2 + Vector((0, 0, 0.3))
        tubo(T, [base, med, fin], (0.24, 0.07), 7 if near else 4, cb1, cb0, semilla + r, 0.06 if near else 0)
        puntas.append(fin)
    C = Malla(nombre + "_copa")
    centro = Vector((0, 0, H + 1.3))
    ncards = 190 if near else 80
    tam = 2.4 if near else 3.4
    for k in range(ncards):
        # punto dentro de un elipsoide achatado, más denso en la cáscara
        while True:
            q = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.8, 1)))
            if q.length <= 1:
                break
        q = q * (0.55 + 0.45 * q.length)
        pos = centro + Vector((q.x * 4.6, q.y * 4.6, q.z * 3.3))
        dist = min(1.0, q.length)
        # ejes de la tarjeta: orientación aleatoria con sesgo a mirar hacia fuera
        n = (Vector((q.x, q.y, q.z * 0.5)).normalized() * 0.6 + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * 0.7).normalized()
        a = n.cross(Vector((0, 0, 1)))
        if a.length < 1e-3:
            a = Vector((1, 0, 0))
        a.normalize()
        b = n.cross(a).normalized()
        s = tam * rnd.uniform(0.8, 1.2) / 2
        ca = [pos + (a * x + b * y) * s for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        tono = rnd.uniform(0.85, 1.15) * (0.55 + 0.45 * dist) * (0.85 + 0.15 * max(0.0, q.z))
        col = (tono, tono, tono * 0.96)
        vs = [C.v(c) for c in ca]
        C.cara(vs, [col] * 4, [(0, 0), (1, 0), (1, 1), (0, 1)])
    return T.objeto(), C.objeto()

# ---------- paca redonda ----------
def paca(nombre, semilla, sub=36):
    rnd = random.Random(semilla)
    M = Malla(nombre)
    R, Lg = 0.9, 1.3
    # perfil con bordes redondeados: (x, r)
    perfil = [(-Lg / 2, 0.0), (-Lg / 2, R * 0.78), (-Lg / 2 + 0.05, R * 0.95), (-Lg / 2 + 0.14, R), (Lg / 2 - 0.14, R), (Lg / 2 - 0.05, R * 0.95), (Lg / 2, R * 0.78), (Lg / 2, 0.0)]
    anil = []
    for (x, r) in perfil:
        fila = []
        for i in range(sub):
            th = 2 * math.pi * i / sub
            rr = r * (1 + 0.025 * noise.noise(Vector((x * 5 + semilla, math.cos(th) * 3, math.sin(th) * 3)))) if r > 0 else 0
            fila.append((M.v((x, math.cos(th) * rr, 0.9 + math.sin(th) * rr)), x, r, th))
        anil.append(fila)
    for j in range(len(perfil) - 1):
        for i in range(sub):
            i2 = (i + 1) % sub
            a, b, c, d = anil[j][i], anil[j][i2], anil[j + 1][i2], anil[j + 1][i]
            def col(p):
                _, x, r, th = p
                franja = 0.5 + 0.5 * math.sin(x * 55 + noise.noise(Vector((th * 2, x * 3, semilla))) * 3)
                base = mez((0.62, 0.48, 0.17), (0.80, 0.64, 0.26), franja)
                banda = 1.0
                if abs(x - 0.30) < 0.015 or abs(x + 0.30) < 0.015:
                    banda = 0.55  # cuerda
                if r < R * 0.7:  # tapas: anillos de espiral
                    base = mez((0.55, 0.40, 0.14), (0.78, 0.60, 0.22), 0.5 + 0.5 * math.sin(r * 38))
                return mult(base, banda * (0.72 + 0.28 * max(0.0, math.sin(th) * 0.6 + 0.5)))
            M.cara([a[0], b[0], c[0], d[0]], [col(a), col(b), col(c), col(d)])
    return M.objeto()

def cilindro_acanalado(M, R, H, z0, segs, nervios, col_a, col_b, amp=0.04):
    fil = []
    pasos = 10
    for j in range(pasos + 1):
        z = z0 + H * j / pasos
        fila = []
        for i in range(segs):
            th = 2 * math.pi * i / segs
            r = R * (1 + amp * math.sin(th * nervios))
            fila.append(M.v((math.cos(th) * r, math.sin(th) * r, z)))
        fil.append(fila)
    for j in range(pasos):
        for i in range(segs):
            i2 = (i + 1) % segs
            c = mez(col_a, col_b, j / pasos)
            sh = 0.8 + 0.2 * math.sin(2 * math.pi * i / segs * nervios)
            M.cara([fil[j][i], fil[j][i2], fil[j + 1][i2], fil[j + 1][i]], [mult(c, sh)] * 4)
    return fil

# ---------- silo ----------
def silo(nombre):
    M = Malla(nombre)
    R, H = 2.0, 11.0
    cilindro_acanalado(M, R, H, 0.25, 40, 20, (0.78, 0.80, 0.82), (0.85, 0.87, 0.88), 0.03)
    # anillos de refuerzo
    for z in (2.0, 4.6, 7.2, 9.8):
        cilindro_acanalado(M, R * 1.03, 0.12, z, 40, 20, (0.55, 0.57, 0.6), (0.6, 0.62, 0.65), 0.0)
    # base de hormigón
    cilindro_acanalado(M, R * 1.12, 0.35, 0.0, 40, 1, (0.52, 0.5, 0.47), (0.58, 0.56, 0.52), 0.0)
    # cúpula con tapa
    n = 12
    base = []
    for k in range(n + 1):
        ph = (math.pi / 2) * k / n
        fila = []
        for i in range(40):
            th = 2 * math.pi * i / 40
            r = R * math.cos(ph)
            fila.append(M.v((math.cos(th) * r, math.sin(th) * r, 11.25 + R * 0.62 * math.sin(ph))))
        base.append(fila)
    for k in range(n):
        for i in range(40):
            i2 = (i + 1) % 40
            c = mez((0.58, 0.60, 0.64), (0.78, 0.8, 0.84), k / n)
            M.cara([base[k][i], base[k][i2], base[k + 1][i2], base[k + 1][i]], [c] * 4)
    # escalera de gato y jaula
    for i in range(10):
        z = 1.0 + i
        M.cara([M.v((R * 1.06, -0.25, z)), M.v((R * 1.2, -0.25, z)), M.v((R * 1.2, 0.25, z)), M.v((R * 1.06, 0.25, z))], [(0.2, 0.2, 0.22)] * 4)
    for y in (-0.25, 0.25):
        M.cara([M.v((R * 1.06, y, 0.6)), M.v((R * 1.2, y, 0.6)), M.v((R * 1.2, y, 11.0)), M.v((R * 1.06, y, 11.0))], [(0.22, 0.22, 0.25)] * 4)
    return M.objeto()

# ---------- granero ----------
def caja(M, x0, x1, y0, y1, z0, z1, col, col_sup=None):
    v = lambda x, y, z: M.v((x, y, z))
    p = [v(x0, y0, z0), v(x1, y0, z0), v(x1, y1, z0), v(x0, y1, z0), v(x0, y0, z1), v(x1, y0, z1), v(x1, y1, z1), v(x0, y1, z1)]
    cs = col_sup or col
    for idx, c in (((0, 3, 2, 1), mult(col, 0.5)), ((4, 5, 6, 7), cs), ((0, 1, 5, 4), col), ((1, 2, 6, 5), mult(col, 0.9)), ((2, 3, 7, 6), col), ((3, 0, 4, 7), mult(col, 0.9))):
        M.cara([p[i] for i in idx], [c] * 4)

def granero(nombre):
    M = Malla(nombre)
    rojo, rojo2 = (0.50, 0.12, 0.07), (0.62, 0.17, 0.10)
    blanco = (0.88, 0.86, 0.80)
    W, D, H = 10.0, 14.0, 6.0
    # cimiento de piedra
    caja(M, -W / 2 - 0.15, W / 2 + 0.15, -D / 2 - 0.15, D / 2 + 0.15, -0.3, 0.55, (0.42, 0.40, 0.36))
    rnd = random.Random(5)
    # paredes de tablones verticales (cada tablón un prisma)
    ancho = 0.34
    def paredes(fijo, lado_y):
        n = int(W / ancho) if lado_y else int(D / ancho)
        for k in range(n):
            t = rnd.uniform(0.9, 1.1)
            c = mult(rojo if k % 2 else rojo2, t)
            if lado_y:  # pared frontal/trasera (a lo ancho de X)
                x0 = -W / 2 + k * ancho
                y = fijo
                sg = 1 if fijo > 0 else -1
                caja(M, x0 + 0.012, x0 + ancho - 0.012, y if sg > 0 else y - 0.1, y + 0.1 if sg > 0 else y, 0.5, H, c)
            else:
                y0 = -D / 2 + k * ancho
                x = fijo
                sg = 1 if fijo > 0 else -1
                caja(M, x if sg > 0 else x - 0.1, x + 0.1 if sg > 0 else x, y0 + 0.012, y0 + ancho - 0.012, 0.5, H, c)
    paredes(D / 2, True); paredes(-D / 2, True); paredes(W / 2, False); paredes(-W / 2, False)
    # cartelas de las puertas: marco blanco con aspas en la fachada frontal (+Y)
    yf = D / 2 + 0.11
    for (xa, xb) in ((-2.6, -0.04), (0.04, 2.6)):
        caja(M, xa, xb, yf - 0.01, yf + 0.05, 0.55, 4.7, mult(rojo2, 0.8))
        for (x0, x1, z0, z1) in ((xa, xb, 0.55, 0.78), (xa, xb, 4.47, 4.7), (xa, xa + 0.22, 0.55, 4.7), (xb - 0.22, xb, 0.55, 4.7)):
            caja(M, x0, x1, yf, yf + 0.09, z0, z1, blanco)
        # aspa
        for sgn in (1, -1):
            a = M.v((xa + 0.1, yf + 0.07, 0.65 if sgn > 0 else 4.55)); b = M.v((xb - 0.1, yf + 0.07, 4.55 if sgn > 0 else 0.65))
            c_ = M.v((xb - 0.1, yf + 0.07, 4.35 if sgn > 0 else 0.85)); d_ = M.v((xa + 0.1, yf + 0.07, 0.85 if sgn > 0 else 4.35))
            M.cara([a, b, c_, d_], [blanco] * 4)
    # ventana del henil y marco
    caja(M, -0.8, 0.8, yf - 0.01, yf + 0.06, 5.0, 6.0, (0.12, 0.09, 0.07))
    caja(M, -0.95, 0.95, yf, yf + 0.1, 4.92, 5.06, blanco); caja(M, -0.95, 0.95, yf, yf + 0.1, 5.94, 6.08, blanco)
    caja(M, -0.95, -0.82, yf, yf + 0.1, 4.92, 6.08, blanco); caja(M, 0.82, 0.95, yf, yf + 0.1, 4.92, 6.08, blanco)
    # cubierta a dos aguas quebrada (gambrel): perfil en XZ extruido a lo largo de Y
    perfil = [(-W / 2 - 0.5, 5.7), (-W / 2 + 0.6, 7.6), (0.0, 9.6), (W / 2 - 0.6, 7.6), (W / 2 + 0.5, 5.7)]
    Y0, Y1 = -D / 2 - 0.7, D / 2 + 0.7
    gro = 0.18
    for k in range(len(perfil) - 1):
        (xa, za), (xb, zb) = perfil[k], perfil[k + 1]
        n = int(D / 0.5)
        for j in range(n):
            ya = Y0 + (Y1 - Y0) * j / n; yb = Y0 + (Y1 - Y0) * (j + 1) / n
            c = mez((0.30, 0.31, 0.33), (0.42, 0.43, 0.45), 0.5 + 0.5 * math.sin(j * 1.7 + k))
            # lámina ondulada: dos caras con una arista central elevada
            xm, zm = (xa + xb) / 2, (za + zb) / 2 + gro
            nx, nz = -(zb - za), (xb - xa)
            ln = math.hypot(nx, nz); nx, nz = nx / ln * gro, nz / ln * gro
            a = M.v((xa, ya, za + gro * 0.2)); b = M.v((xb, ya, zb + gro * 0.2)); c1 = M.v((xb, yb, zb + gro * 0.2)); d = M.v((xa, yb, za + gro * 0.2))
            if k >= 2:
                M.cara([a, d, c1, b], [c] * 4)
            else:
                M.cara([a, d, c1, b][::-1] if False else [a, d, c1, b], [c] * 4)
    # frontones: triángulos/polígono de la cubierta rellenados con tablones
    for yy, sg in ((D / 2, 1), (-D / 2, -1)):
        pol = [(-W / 2, 5.95), (-W / 2 + 0.5, 7.5), (0.0, 9.45), (W / 2 - 0.5, 7.5), (W / 2, 5.95), (W / 2, 5.9), (-W / 2, 5.9)]
        vs = [M.v((x, yy + 0.04 * sg, z)) for x, z in pol]
        M.cara(vs if sg > 0 else vs[::-1], [mult(rojo, 0.95)] * len(vs))
    # veleta
    caja(M, -0.04, 0.04, -0.04, 0.04, 9.6, 11.0, (0.12, 0.12, 0.12))
    caja(M, -0.5, 0.5, -0.03, 0.03, 10.6, 10.75, (0.12, 0.12, 0.12))
    return M.objeto()

# ---------- molino ----------
def molino_torre(nombre):
    M = Malla(nombre)
    R0, R1, H = 1.6, 0.8, 14.0
    anil = []
    n = 16
    for j in range(15):
        z = H * j / 14
        r = R0 + (R1 - R0) * j / 14
        fila = []
        for i in range(n):
            th = 2 * math.pi * i / n
            hilada = 0.03 * math.sin(z * 7.0)
            fila.append(M.v((math.cos(th) * r * (1 + hilada), math.sin(th) * r * (1 + hilada), z)))
        anil.append(fila)
    for j in range(14):
        for i in range(n):
            i2 = (i + 1) % n
            k = 0.82 + 0.18 * math.sin(j * 2.1 + i * 0.7)
            c = mult((0.80, 0.76, 0.68), k)
            M.cara([anil[j][i], anil[j][i2], anil[j + 1][i2], anil[j + 1][i]], [c] * 4)
    # cúpula de teja
    base = []
    nn = 8
    for k in range(nn + 1):
        t = k / nn
        r = (R1 + 0.5) * (1 - t ** 1.4)
        fila = []
        for i in range(n):
            th = 2 * math.pi * i / n
            fila.append(M.v((math.cos(th) * r, math.sin(th) * r, H + 0.1 + 2.1 * t ** 0.8)))
        base.append(fila)
    for k in range(nn):
        for i in range(n):
            i2 = (i + 1) % n
            c = mult((0.42, 0.18, 0.12), 0.8 + 0.2 * math.sin(k * 3 + i))
            M.cara([base[k][i], base[k][i2], base[k + 1][i2], base[k + 1][i]], [c] * 4)
    # puerta y ventanas
    caja(M, -0.45, 0.45, -R0 - 0.02, -R0 + 0.1, 0.0, 1.9, (0.25, 0.15, 0.08))
    for z in (5.0, 8.5, 11.5):
        caja(M, -0.28, 0.28, -(R0 + (R1 - R0) * z / H) - 0.01, -(R0 + (R1 - R0) * z / H) + 0.1, z, z + 0.8, (0.1, 0.12, 0.16))
    # balcón
    for i in range(n):
        th = 2 * math.pi * i / n
        r = 1.35
        caja(M, math.cos(th) * r - 0.04, math.cos(th) * r + 0.04, math.sin(th) * r - 0.04, math.sin(th) * r + 0.04, 9.4, 10.4, (0.30, 0.2, 0.12))
    return M.objeto()

def molino_aspas(nombre):
    """aspas centradas en el origen mirando a +Y (Blender) = -z en three; el juego las gira sobre z"""
    M = Malla(nombre)
    madera, tela = (0.32, 0.22, 0.14), (0.93, 0.9, 0.82)
    caja(M, -0.35, 0.35, -0.2, 0.55, -0.35, 0.35, (0.2, 0.14, 0.1))
    for k in range(4):
        ang = k * math.pi / 2
        c, s = math.cos(ang), math.sin(ang)
        rot = lambda x, z: (x * c - z * s, z * c + x * s)
        def P(x, y, z):
            xx, zz = rot(x, z)
            return M.v((xx, y, zz))
        # larguero y travesaños
        def barra(x0, x1, z0, z1, y0=0.0, y1=0.12):
            pts = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
            a = [P(x, y0, z) for x, z in pts]; b = [P(x, y1, z) for x, z in pts]
            for i in range(4):
                M.cara([a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], [madera] * 4)
            M.cara(b, [mult(madera, 1.15)] * 4)
            M.cara(a[::-1], [mult(madera, 0.7)] * 4)
        barra(-0.07, 0.07, 0.3, 7.6)
        barra(0.5, 1.12, 0.4, 0.5); barra(0.5, 1.12, 7.5, 7.6)
        for zz in [0.4 + i * 0.5 for i in range(15)]:
            barra(0.07, 1.12, zz, zz + 0.05)
        barra(1.08, 1.12, 0.4, 7.6)
        # tela entre travesaños
        for i in range(3, 14):
            z0, z1 = 0.45 + i * 0.5, 0.45 + (i + 1) * 0.5
            M.cara([P(0.08, 0.05, z0), P(1.07, 0.05, z0), P(1.07, 0.05, z1), P(0.08, 0.05, z1)], [mult(tela, 0.9 + 0.1 * (i % 2))] * 4)
    return M.objeto()

if __name__ == "__main__":
    limpia()
    obs = []
    for i, sd in enumerate((3, 13, 23)):
        obs.extend(roble(f"roble{i}", sd, True))
        obs.extend(roble(f"robleL{i}", sd, False))
    obs.append(paca("paca0", 2))
    obs.append(silo("silo0"))
    obs.append(granero("granero0"))
    obs.append(molino_torre("molino_torre"))
    obs.append(molino_aspas("molino_aspas"))
    for o in obs:
        print(o.name, "tri≈", sum(len(p.vertices) - 2 for p in o.data.polygons))
    exporta(obs, OUT)
    print("OK", OUT)
