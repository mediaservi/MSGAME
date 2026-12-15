"""DUSTY RUN · textura de racimo de hojas de roble/olmo (RGBA 512x512): hojas con nervio, tonos variados, huecos de cielo.
Uso: python3 hojas.py [salida.png]"""
import math, random, sys
from PIL import Image, ImageDraw
SS, N = 2, 512
OUT = sys.argv[1] if len(sys.argv) > 1 else "/home/user/dr3d/out/hojas.png"
rnd = random.Random(21)
im = Image.new("RGBA", (N * SS, N * SS), (60, 110, 40, 0))
d = ImageDraw.Draw(im)
def hoja(cx, cy, L, ang, t):
    # contorno lobulado de hoja de roble
    pts = []
    pasos = 26
    for i in range(pasos + 1):
        u = i / pasos
        w = L * 0.30 * math.sin(math.pi * u) ** 0.8 * (1 + 0.28 * math.sin(u * 22))
        pts.append((u * L, w))
    for i in range(pasos, -1, -1):
        u = i / pasos
        w = L * 0.30 * math.sin(math.pi * u) ** 0.8 * (1 + 0.28 * math.sin(u * 22 + 1.7))
        pts.append((u * L, -w))
    ca, sa = math.cos(ang), math.sin(ang)
    poly = [(cx + x * ca - y * sa, cy + x * sa + y * ca) for x, y in pts]
    verdes = [(38, 82, 28), (52, 104, 34), (70, 128, 40), (96, 148, 48), (120, 160, 52)]
    c = verdes[min(len(verdes) - 1, int(t * len(verdes)))]
    j = rnd.uniform(0.85, 1.12)
    c = tuple(max(0, min(255, int(v * j))) for v in c) + (255,)
    d.polygon(poly, fill=c)
    # nervio
    d.line([(cx, cy), (cx + L * ca, cy + L * sa)], fill=tuple(min(255, int(v * 1.35)) for v in c[:3]) + (255,), width=int(1.6 * SS))
# ramita central
d.line([(N * SS * 0.5, N * SS * 0.98), (N * SS * 0.5, N * SS * 0.3)], fill=(70, 50, 30, 255), width=4 * SS)
for k in range(150):
    cx = N * SS * (0.5 + rnd.uniform(-0.40, 0.40))
    cy = N * SS * (0.95 - rnd.random() ** 0.8 * 0.85)
    t = (1 - cy / (N * SS)) * 0.9 + rnd.random() * 0.3
    L = rnd.uniform(60, 96) * SS
    ang = rnd.uniform(0, 2 * math.pi)
    # evita que los racimos se salgan del lienzo
    if cx - L < 0 or cx + L > N * SS or cy - L < 0 or cy + L > N * SS:
        continue
    hoja(cx, cy, L, ang, min(0.999, t))
im = im.convert("RGBa").resize((N, N), Image.LANCZOS).convert("RGBA")
im.save(OUT)
print("OK", OUT)
