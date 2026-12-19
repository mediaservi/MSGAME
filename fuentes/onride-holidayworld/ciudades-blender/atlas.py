# Atlas común de los monumentos (512 px = 8x8 baldosas de 64 px): color y emisivo. Determinista.
# El color de cada baldosa es NEUTRO (grises): el tinte y la luz horneada (AO + luz clave) van en el color de vértice.
# El emisivo lleva las ventanas encendidas, pantallas, focos y neón.
import numpy as np, os
from PIL import Image, ImageDraw, ImageFilter

AT, TS, PER = 512, 64, 8
S = 4                       # supermuestreo al dibujar
TILE, FAM, _order = {}, {}, []
HERE = os.path.dirname(os.path.abspath(__file__))


def reg(name, fam=None):
    TILE[name] = (len(_order) % PER, len(_order) // PER); _order.append(name)
    if fam: FAM.setdefault(fam, []).append(name)


def _rnd(seed): return np.random.default_rng(seed)

WARM = [(255, 200, 120), (255, 214, 150), (255, 186, 96), (255, 228, 180)]
COOL = [(170, 210, 255), (200, 228, 255), (150, 196, 255)]
MIX = WARM * 3 + COOL * 2 + [(255, 120, 190), (140, 255, 220)]


def _tile():
    n = TS * S
    return Image.new('RGB', (n, n), (0, 0, 0)), Image.new('RGB', (n, n), (0, 0, 0))


def office(seed, p, cols):
    c, e = _tile(); dc, de = ImageDraw.Draw(c), ImageDraw.Draw(e); r = _rnd(seed); n = TS * S; cell = n // 4
    for j in range(4):
        for i in range(4):
            x0, y0 = i * cell, j * cell
            dc.rectangle([x0, y0, x0 + cell, y0 + cell], fill=(214, 212, 208))
            dc.rectangle([x0, y0 + cell - cell // 8, x0 + cell, y0 + cell], fill=(160, 160, 166))      # canto de forjado
            wx0, wx1, wy0, wy1 = x0 + cell // 10, x0 + cell - cell // 10, y0 + cell // 7, y0 + cell - cell // 6
            dc.rectangle([wx0, wy0, wx1, wy1], fill=(26, 36, 58))
            dc.rectangle([wx0, wy0, wx1, wy0 + (wy1 - wy0) // 3], fill=(44, 62, 96))                   # reflejo de cielo
            dc.line([(x0 + cell // 2, wy0), (x0 + cell // 2, wy1)], fill=(150, 152, 160), width=S)
            if r.random() < p:
                col = cols[r.integers(len(cols))]; b = r.uniform(.55, 1.0)
                col = tuple(int(v * b) for v in col)
                de.rectangle([wx0 + S, wy0 + S, wx1 - S, wy1 - S], fill=col)
                de.line([(x0 + cell // 2, wy0), (x0 + cell // 2, wy1)], fill=(0, 0, 0), width=S)
    return c, e


def old(seed, p):
    c, e = _tile(); dc, de = ImageDraw.Draw(c), ImageDraw.Draw(e); r = _rnd(seed); n = TS * S; cell = n // 4
    for j in range(4):
        for i in range(4):
            x0, y0 = i * cell, j * cell
            dc.rectangle([x0, y0, x0 + cell, y0 + cell], fill=(226, 220, 204))
            dc.rectangle([x0, y0 + cell - cell // 12, x0 + cell, y0 + cell], fill=(184, 178, 164))   # cornisa
            wx0, wx1, wy0, wy1 = x0 + cell * .3, x0 + cell * .7, y0 + cell * .14, y0 + cell * .78
            dc.rectangle([wx0 - S, wy0 - S, wx1 + S, wy1 + S], fill=(250, 246, 232))                 # jamba clara
            dc.rectangle([wx0, wy0 + (wx1 - wx0) / 2, wx1, wy1], fill=(30, 28, 34))
            dc.pieslice([wx0, wy0, wx1, wy0 + (wx1 - wx0)], 180, 360, fill=(30, 28, 34))
            dc.rectangle([wx0 - 2 * S, wy1, wx1 + 2 * S, wy1 + 2 * S], fill=(250, 246, 232))        # alféizar
            if r.random() < p:
                col = WARM[r.integers(len(WARM))]; b = r.uniform(.6, 1.0); col = tuple(int(v * b) for v in col)
                de.rectangle([wx0 + S, wy0 + (wx1 - wx0) / 2, wx1 - S, wy1 - S], fill=col)
                de.pieslice([wx0 + S, wy0 + S, wx1 - S, wy0 + (wx1 - wx0) - S], 180, 360, fill=col)
                de.line([((wx0 + wx1) / 2, wy0 + S), ((wx0 + wx1) / 2, wy1)], fill=(0, 0, 0), width=S)
    return c, e


def glass(seed, p):
    c, e = _tile(); dc, de = ImageDraw.Draw(c), ImageDraw.Draw(e); r = _rnd(seed); n = TS * S; g = 8; cell = n // g
    for j in range(g):
        for i in range(g):
            x0, y0 = i * cell, j * cell
            t = j / g
            dc.rectangle([x0, y0, x0 + cell, y0 + cell], fill=(150, 160, 178))
            dc.rectangle([x0 + S, y0 + S, x0 + cell - S, y0 + cell - S], fill=(int(30 + 30 * t), int(48 + 30 * t), int(80 + 36 * t)))
            if r.random() < p:
                col = COOL[r.integers(3)] if r.random() < .7 else WARM[r.integers(4)]; b = r.uniform(.5, 1)
                de.rectangle([x0 + S, y0 + S, x0 + cell - S, y0 + cell - S], fill=tuple(int(v * b) for v in col))
    return c, e


def screens(seed):
    c, e = _tile(); dc, de = ImageDraw.Draw(c), ImageDraw.Draw(e); r = _rnd(seed); n = TS * S; h = n // 2
    pal = [(255, 60, 120), (60, 220, 255), (255, 220, 60), (120, 255, 120), (255, 120, 40), (190, 100, 255), (255, 255, 255)]
    for j in range(2):
        for i in range(2):
            x0, y0 = i * h, j * h
            dc.rectangle([x0, y0, x0 + h, y0 + h], fill=(70, 70, 78)); dc.rectangle([x0 + 3 * S, y0 + 3 * S, x0 + h - 3 * S, y0 + h - 3 * S], fill=(16, 16, 20))
            a, b = pal[r.integers(7)], pal[r.integers(7)]
            for yy in range(3 * S, h - 3 * S):                                # degradado
                t = yy / h; col = tuple(int(a[k] * (1 - t) + b[k] * t) for k in range(3))
                de.line([(x0 + 3 * S, y0 + yy), (x0 + h - 3 * S, y0 + yy)], fill=col)
            for k in range(r.integers(2, 5)):                                 # figuras y letras
                col = pal[r.integers(7)]; xx = x0 + r.integers(6 * S, h - 20 * S); yy = y0 + r.integers(6 * S, h - 14 * S)
                if r.random() < .5: de.ellipse([xx, yy, xx + r.integers(8 * S, 20 * S), yy + r.integers(8 * S, 16 * S)], fill=col)
                else: de.rectangle([xx, yy, xx + r.integers(10 * S, 24 * S), yy + r.integers(3 * S, 7 * S)], fill=col)
            de.rectangle([x0 + 3 * S, y0 + 3 * S, x0 + h - 3 * S, y0 + 5 * S], fill=(255, 255, 255))
    return c, e


def balcon(seed, p):
    c, e = _tile(); dc, de = ImageDraw.Draw(c), ImageDraw.Draw(e); r = _rnd(seed); n = TS * S; cell = n // 4
    for j in range(4):
        for i in range(4):
            x0, y0 = i * cell, j * cell
            dc.rectangle([x0, y0, x0 + cell, y0 + cell], fill=(224, 216, 202))
            wx0, wx1, wy0, wy1 = x0 + cell * .2, x0 + cell * .8, y0 + cell * .1, y0 + cell * .64
            dc.rectangle([wx0, wy0, wx1, wy1], fill=(30, 32, 40))
            dc.rectangle([x0, y0 + cell * .72, x0 + cell, y0 + cell * .84], fill=(246, 242, 232))        # losa del balcón
            for k in range(7):                                                                           # barandilla
                xx = x0 + cell * (.06 + k * .14); dc.line([(xx, y0 + cell * .5), (xx, y0 + cell * .72)], fill=(70, 70, 76), width=S)
            dc.line([(x0, y0 + cell * .5), (x0 + cell, y0 + cell * .5)], fill=(70, 70, 76), width=S)
            dc.rectangle([x0, y0 + cell * .84, x0 + cell, y0 + cell], fill=(170, 164, 152))
            if r.random() < p:
                col = WARM[r.integers(4)]; b = r.uniform(.6, 1); col = tuple(int(v * b) for v in col)
                de.rectangle([wx0 + S, wy0 + S, wx1 - S, wy1 - S], fill=col)
                de.line([((wx0 + wx1) / 2, wy0), ((wx0 + wx1) / 2, wy1)], fill=(0, 0, 0), width=S)
    return c, e


def noisy(base, amp, seed, blur=0.0, stretch=None):
    r = _rnd(seed); n = TS * S
    a = r.normal(0, amp, (n, n)) if stretch is None else np.repeat(r.normal(0, amp, (n, n // stretch)), stretch, axis=1)
    im = Image.fromarray(np.clip(base + a, 0, 255).astype(np.uint8)).convert('RGB')
    return im.filter(ImageFilter.GaussianBlur(blur)) if blur else im


def stone(seed, kind):
    n = TS * S; im = noisy(205, 7, seed, 1.2); d = ImageDraw.Draw(im); r = _rnd(seed + 1)
    if kind == 'stone':
        rows = 4; h = n // rows
        for j in range(rows):
            off = (h // 2) if j % 2 else 0; w = n // 2
            for i in range(-1, 3):
                x0 = i * w + off; b = int(r.uniform(-14, 10))
                d.rectangle([x0 + S, j * h + S, x0 + w - S, (j + 1) * h - S], fill=(205 + b, 203 + b, 198 + b))
                d.line([(x0, j * h), (x0 + w, j * h)], fill=(120, 118, 112), width=S); d.line([(x0, j * h), (x0, (j + 1) * h)], fill=(120, 118, 112), width=S)
    elif kind == 'brick':
        rows = 16; h = n // rows
        for j in range(rows):
            off = (n // 16) if j % 2 else 0; w = n // 8
            for i in range(-1, 9):
                x0 = i * w + off; b = int(r.uniform(-26, 18))
                d.rectangle([x0 + S // 2, j * h + S // 2, x0 + w - S // 2, (j + 1) * h - S // 2], fill=(200 + b, 196 + b, 192 + b))
    elif kind == 'roof':
        rows = 8; h = n // rows
        for j in range(rows):
            for i in range(0, 8):
                x0 = i * (n // 8) + ((n // 16) if j % 2 else 0); b = int(r.uniform(-12, 8))
                d.pieslice([x0, j * h - h, x0 + n // 8, j * h + h], 0, 180, fill=(190 + b, 190 + b, 194 + b))
            d.line([(0, (j + 1) * h), (n, (j + 1) * h)], fill=(90, 90, 96), width=S)
    return im.resize((n, n)), Image.new('RGB', (n, n), (0, 0, 0))


def clock():
    c, e = _tile(); dc, de = ImageDraw.Draw(c), ImageDraw.Draw(e); n = TS * S; m = n // 2
    dc.rectangle([0, 0, n, n], fill=(196, 190, 170)); dc.ellipse([3 * S, 3 * S, n - 3 * S, n - 3 * S], fill=(184, 142, 50))
    dc.ellipse([8 * S, 8 * S, n - 8 * S, n - 8 * S], fill=(236, 230, 205)); de.ellipse([8 * S, 8 * S, n - 8 * S, n - 8 * S], fill=(255, 232, 160))
    import math
    for k in range(12):
        a = k * math.pi / 6; r0, r1 = m * .74, m * .9
        for D in (dc, de): D.line([(m + r0 * math.sin(a), m - r0 * math.cos(a)), (m + r1 * math.sin(a), m - r1 * math.cos(a))], fill=(10, 8, 6), width=3 * S)
    for D in (dc, de):
        D.line([(m, m), (m + m * .42, m - m * .1)], fill=(10, 8, 6), width=4 * S); D.line([(m, m), (m - m * .05, m - m * .66)], fill=(10, 8, 6), width=3 * S)
    return c, e


EMI = {'e_warm': (255, 196, 110), 'e_white': (255, 250, 240), 'e_blue': (80, 140, 255), 'e_cyan': (60, 230, 255), 'e_red': (255, 50, 50),
       'e_green': (80, 255, 120), 'e_pink': (255, 70, 190), 'e_gold': (255, 205, 60), 'e_orange': (255, 120, 30), 'e_purple': (170, 90, 255)}


def build():
    TILE.clear(); FAM.clear(); _order.clear()
    imgs = {}
    def put(name, cim, eim, fam=None): reg(name, fam); imgs[name] = (cim, eim)
    for i in range(5): put(f'off_w{i}', *office(100 + i, .55, WARM), fam='off_w')
    for i in range(5): put(f'off_b{i}', *office(200 + i, .6, COOL), fam='off_b')
    for i in range(5): put(f'off_m{i}', *office(300 + i, .55, MIX), fam='off_m')
    for i in range(6): put(f'old{i}', *old(400 + i, .5), fam='old')
    for i in range(3): put(f'glass{i}', *glass(500 + i, .22), fam='glass')
    for i in range(5): put(f'scr{i}', *screens(600 + i), fam='screen')
    for i in range(3): put(f'bal{i}', *balcon(700 + i, .5), fam='balcon')
    for k in ('stone', 'brick', 'roof'): put(k, *stone(800 + len(_order), k), fam=k)
    n = TS * S; blk = Image.new('RGB', (n, n), (0, 0, 0))
    put('plain', noisy(222, 5, 11, 1.0), blk); put('dark', noisy(70, 6, 12, 1.0), blk); put('rock', noisy(170, 34, 13, 3.0), blk)
    put('metal', noisy(190, 14, 14, .6, stretch=8), blk)
    put('clock', *clock())
    for k, col in EMI.items():
        put(k, Image.new('RGB', (n, n), (22, 22, 24)), Image.new('RGB', (n, n), col))
    put('water', Image.new('RGB', (n, n), (14, 34, 78)), Image.new('RGB', (n, n), (30, 70, 150)))
    AC, AE = Image.new('RGB', (AT, AT), (0, 0, 0)), Image.new('RGB', (AT, AT), (0, 0, 0))
    for nm, (c, e) in imgs.items():
        col, row = TILE[nm]; AC.paste(c.resize((TS, TS), Image.LANCZOS), (col * TS, row * TS)); AE.paste(e.resize((TS, TS), Image.LANCZOS), (col * TS, row * TS))
    return AC, AE


def save(dirout=HERE):
    AC, AE = build(); AC.save(os.path.join(dirout, 'atlas_color.png')); AE.save(os.path.join(dirout, 'atlas_emis.png'))
    # ficha de baldosas para la vista
    return AC, AE


if __name__ == '__main__':
    save(); print(len(_order), 'baldosas de 64')
