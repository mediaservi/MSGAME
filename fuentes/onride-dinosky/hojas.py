# Atlas 2x2 de racimos de hojas (RGBA) para las copas de DINO SKY. Uso: python3 hojas.py out/hojas.png
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops
S = 4; Q = 512; N = Q * 2
random.seed(7)
col = Image.new('RGB', (N * S, N * S), (62, 104, 34)); alf = Image.new('L', (N * S, N * S), 0)
dc = ImageDraw.Draw(col); da = ImageDraw.Draw(alf)
def hoja(cx, cy, ang, lon, anc, tono):
    pts = []; n = 14
    for i in range(n + 1):
        u = i / n; w = math.sin(math.pi * u ** .8) * anc * (1 - .25 * u)
        pts.append((u * lon, w))
    for i in range(n, -1, -1):
        u = i / n; w = math.sin(math.pi * u ** .8) * anc * (1 - .25 * u)
        pts.append((u * lon, -w))
    ca, sa = math.cos(ang), math.sin(ang)
    P = [((cx + x * ca - y * sa) * S, (cy + x * sa + y * ca) * S) for x, y in pts]
    r, g, b = tono
    da.polygon(P, fill=255); dc.polygon(P, fill=(r, g, b))
    # media hoja algo más oscura y nervio claro
    half = [((cx + x * ca - y * sa) * S, (cy + x * sa + y * ca) * S) for x, y in pts[:n + 1]] + [((cx + lon * ca) * S, (cy + lon * sa) * S), (cx * S, cy * S)]
    dc.polygon(half, fill=(int(r * .84), int(g * .86), int(b * .84)))
    dc.line([(cx * S, cy * S), ((cx + lon * ca) * S, (cy + lon * sa) * S)], fill=(min(255, int(r * 1.25 + 12)), min(255, int(g * 1.18 + 10)), int(b * 1.1)), width=max(1, int(S * .9)))
def racimo(ox, oy, estilo):
    c0 = (ox + Q / 2, oy + Q / 2); ramas = []
    nr = 7 if estilo != 2 else 9
    for k in range(nr):
        a = k / nr * math.tau + random.uniform(-.3, .3); L = Q * random.uniform(.30, .43)
        ramas.append((a, L))
    hojas = []
    for a, L in ramas:
        x, y = c0; aa = a; pasos = 9
        for i in range(pasos):
            aa += random.uniform(-.22, .22); x2 = x + math.cos(aa) * L / pasos; y2 = y + math.sin(aa) * L / pasos
            dc.line([(x * S, y * S), (x2 * S, y2 * S)], fill=(70, 56, 34), width=int(S * 2.2 * (1 - i / pasos) + S)); da.line([(x * S, y * S), (x2 * S, y2 * S)], fill=255, width=int(S * 2.2 * (1 - i / pasos) + S))
            x, y = x2, y2
            for lado in (-1, 1):
                if random.random() < .12: continue
                lon = Q * random.uniform(.085, .13) * (1.15 - .3 * i / pasos) * (1.25 if estilo == 1 else 1); anc = lon * random.uniform(.17, .25) * (1.4 if estilo == 3 else 1)
                la = aa + lado * random.uniform(.55, 1.15)
                d = math.hypot(x - c0[0], y - c0[1]) / (Q * .45)
                base = random.uniform(.72, 1.18) * (.72 + .4 * d)
                tono = (int(58 * base + random.uniform(-6, 14)), int(118 * base + random.uniform(-8, 12)), int(34 * base + random.uniform(-6, 6)))
                if random.random() < .06: tono = (int(150 * base), int(150 * base), int(40 * base))
                hojas.append((d + random.uniform(-.2, .2), x, y, la, lon, anc, tono))
        # hoja terminal
        hojas.append((1.2, x, y, aa, Q * .11, Q * .022, (70, 140, 40)))
    # relleno suelto en el centro
    for i in range(26):
        a = random.uniform(0, math.tau); r = Q * random.uniform(.02, .2); lon = Q * random.uniform(.08, .12)
        b = random.uniform(.55, .85); hojas.append((r / (Q * .45) - .5, c0[0] + math.cos(a) * r, c0[1] + math.sin(a) * r, random.uniform(0, math.tau), lon, lon * .2, (int(52 * b), int(104 * b), int(30 * b))))
    hojas.sort(key=lambda h: h[0])
    for h in hojas: hoja(*h[1:])
for i, (qx, qy) in enumerate([(0, 0), (Q, 0), (0, Q), (Q, Q)]): racimo(qx, qy, i)
col = col.resize((N, N), Image.LANCZOS); alf = alf.resize((N, N), Image.LANCZOS)
# dilata el color hacia el fondo para que los mipmaps no saquen halos
fondo = col.copy(); m = alf.point(lambda v: 255 if v > 100 else 0)
for _ in range(10):
    borr = fondo.filter(ImageFilter.BoxBlur(3)); mb = m.filter(ImageFilter.BoxBlur(3)); mb2 = mb.point(lambda v: 255 if v > 4 else 0)
    # normaliza
    import numpy as np
    A = np.asarray(borr).astype(float); Mb = np.asarray(mb).astype(float)[..., None] / 255; C = np.asarray(fondo).astype(float); M = np.asarray(m).astype(float)[..., None] / 255
    Cm = np.asarray((Image.composite(fondo, Image.new('RGB', (N, N)), m)).filter(ImageFilter.BoxBlur(3))).astype(float)
    nuevo = np.where(M > .5, C, np.where(Mb > .01, Cm / np.maximum(Mb, .01), C))
    fondo = Image.fromarray(np.clip(nuevo, 0, 255).astype('uint8')); m = Image.fromarray((np.maximum(M[..., 0], (Mb[..., 0] > .01)) * 255).astype('uint8'))
out = fondo.convert('RGBA'); out.putalpha(alf); out.save(sys.argv[1]); print('ok', out.size)
