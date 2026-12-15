"""DUSTY RUN · textura de rama de pino con agujas (RGBA): tallo, ramitas y miles de agujas con tonos y puntas nuevas claras.
Uso: python3 agujas.py [salida.png]   (la rama va de izquierda (tronco) a derecha (punta))"""
import math, random, sys
from PIL import Image, ImageDraw

W, H, SS = 2048, 1024, 2
OUT = sys.argv[1] if len(sys.argv) > 1 else "/home/user/dr3d/out/pino_rama.png"
rnd = random.Random(7)
im = Image.new("RGBA", (W * SS, H * SS), (30, 62, 24, 0))
d = ImageDraw.Draw(im)

def col(t, sombra=1.0):
    # t 0 = viejo/oscuro, 1 = punta nueva clara
    a, b, c = (14, 38, 18), (38, 92, 36), (128, 164, 66)
    if t < 0.7:
        k = t / 0.7; p = tuple(a[i] + (b[i] - a[i]) * k for i in range(3))
    else:
        k = (t - 0.7) / 0.3; p = tuple(b[i] + (c[i] - b[i]) * k for i in range(3))
    j = rnd.uniform(0.82, 1.15) * sombra
    return tuple(max(0, min(255, int(x * j))) for x in p) + (255,)

def agujas_en(p0, p1, grosor, t0, t1, dens=2.6):
    # agujas a lo largo del segmento p0->p1 por los dos lados y hacia arriba
    L = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
    n = max(2, int(L / dens))
    ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    for i in range(n):
        u = i / n
        x = p0[0] + (p1[0] - p0[0]) * u; y = p0[1] + (p1[1] - p0[1]) * u
        t = t0 + (t1 - t0) * u
        for lado in (-1, 1):
            for _ in range(2):
                a = ang + lado * rnd.uniform(0.55, 1.25)
                l = rnd.uniform(15, 27) * SS * (0.55 + 0.45 * (1 - u * 0.35))
                d.line([(x, y), (x + math.cos(a) * l, y + math.sin(a) * l)], fill=col(t, 0.9 + 0.2 * rnd.random()), width=int(1.9 * SS))
        a = ang + rnd.uniform(-0.5, 0.5)
        l = rnd.uniform(12, 22) * SS
        d.line([(x, y), (x + math.cos(a) * l, y + math.sin(a) * l)], fill=col(min(1, t + 0.15)), width=int(1.9 * SS))

# tallo principal con ligera curva
cx = lambda u: (0.02 + 0.96 * u) * W * SS
cy = lambda u: (0.5 + 0.04 * math.sin(u * 3.0)) * H * SS
pasos = 90
pts = [(cx(i / pasos), cy(i / pasos)) for i in range(pasos + 1)]
for i in range(pasos):
    u = i / pasos
    d.line([pts[i], pts[i + 1]], fill=(70, 46, 26, 255), width=int((7 - 5 * u) * SS))
# ramitas laterales en dos filas, cada una con sus agujas
n_r = 26
for k in range(n_r):
    u = 0.05 + 0.92 * k / n_r
    x, y = cx(u), cy(u)
    for lado in (-1, 1):
        a = lado * rnd.uniform(0.85, 1.2) * (0.7 + 0.5 * (1 - u))
        a = -a  # ángulo respecto al eje +x (hacia delante)
        largo = (H * 0.46) * (0.35 + 0.65 * math.sin(math.pi * min(1, u * 1.15)) ** 0.8) * rnd.uniform(0.85, 1.1) * SS
        x1 = x + math.cos(a * 0.8) * largo * 0.55
        y1 = y + math.sin(a * 0.9) * largo
        d.line([(x, y), (x1, y1)], fill=(70, 46, 26, 255), width=int(2.4 * SS))
        agujas_en((x, y), (x1, y1), 2, 0.2 + 0.2 * u, 0.55 + 0.4 * u)
# agujas del tallo y punta nueva
agujas_en(pts[0], pts[-1], 2, 0.3, 1.0, dens=2.2)
# degradado de sombra hacia el tronco (izquierda): oscurece sin tocar alfa
im = im.convert("RGBa").resize((W, H), Image.LANCZOS).convert("RGBA")
px = im.load()
for yy in range(H):
    for xx in range(W):
        r, g, b, a = px[xx, yy]
        if a:
            k = 0.62 + 0.38 * min(1, xx / (W * 0.55))
            px[xx, yy] = (int(r * k), int(g * k), int(b * k), a)
# el alfa pasa de 0/255 con borde suave: se endurece un poco para alphaTest limpio
im.save(OUT)
print("OK", OUT, im.size)
