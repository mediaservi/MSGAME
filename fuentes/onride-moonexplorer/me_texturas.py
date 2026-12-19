"""MOON EXPLORER · texturas repetibles hechas con numpy (sin descargas): color y relieve (mapa de normales) de cada acabado.
   Cada juego mide N×N px y se repite sin costura. `genera(carpeta)` las guarda como PNG y devuelve {nombre: {'color': ruta|None, 'normal': ruta}}."""
import os
import math
import numpy as np
from PIL import Image

N = 512
REALES = {'panel': ('MetalPlates001', .22, .5), 'suelo': ('MetalPlates015A', .55, .42), 'fino': ('Plastic013A', .08, .5)}   # textura del guion -> (material CC0, cuánto contraste del dibujo se conserva, rugosidad media)


def ruido(beta, semilla, n=N):
    """ruido repetible con espectro 1/f^beta, entre 0 y 1"""
    r = np.random.default_rng(semilla)
    f = np.fft.fftfreq(n)
    fx, fy = np.meshgrid(f, f)
    k = np.hypot(fx, fy)
    k[0, 0] = 1
    a = np.fft.ifft2(np.fft.fft2(r.standard_normal((n, n))) / k ** beta).real
    a -= a.min()
    return a / a.max()


def normal(h, fuerza):
    """altura → mapa de normales (convenio glTF: +Y hacia arriba de la imagen)"""
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * fuerza
    dy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * .5 * fuerza
    l = np.sqrt(dx * dx + dy * dy + 1)
    return np.stack([(-dx / l) * .5 + .5, (-dy / l) * .5 + .5, (1 / l) * .5 + .5], -1)


def suave(a, r):
    """desenfoque repetible"""
    f = np.fft.fftfreq(a.shape[0])
    fx, fy = np.meshgrid(f, f)
    return np.fft.ifft2(np.fft.fft2(a) * np.exp(-(fx * fx + fy * fy) * (r * 4.44) ** 2)).real


def _guarda(carpeta, nombre, color, alt, fuerza):
    os.makedirs(carpeta, exist_ok=True)
    o = {'color': None, 'normal': os.path.join(carpeta, nombre + '_n.png')}
    Image.fromarray((np.clip(normal(alt, fuerza), 0, 1) * 255).astype(np.uint8)).save(o['normal'])
    if color is not None:
        if color.ndim == 2:
            color = np.stack([color] * 3, -1)
        o['color'] = os.path.join(carpeta, nombre + '_c.png')
        Image.fromarray((np.clip(color, 0, 1) * 255).astype(np.uint8)).save(o['color'])
    return o


def genera(carpeta):
    T = {}
    y, x = np.mgrid[0:N, 0:N].astype(np.float64)

    # lámina térmica arrugada (oro / kapton): pliegues vivos
    h = np.zeros((N, N))
    for i, (b, w) in enumerate(((2.2, 1.), (1.7, .55), (1.3, .3))):
        h += np.abs(ruido(b, 10 + i) - .5) * 2 * w
    h = suave(h, .6)
    T['foil'] = _guarda(carpeta, 'foil', .86 + .14 * ruido(1.6, 14), h, 26)

    # manta acolchada (tela beta blanca cosida en rombos)
    d = 64
    u, v = (x + y) / d, (x - y) / d
    cu, cv = np.abs((u % 1) - .5) * 2, np.abs((v % 1) - .5) * 2
    alm = np.sqrt(np.clip(1 - cu ** 2, 0, 1)) * np.sqrt(np.clip(1 - cv ** 2, 0, 1))
    h = alm * 1.0 + ruido(1.6, 21) * .22
    col = .9 + .08 * alm + (ruido(1.9, 22) - .5) * .1
    T['manta'] = _guarda(carpeta, 'manta', col, suave(h, .8), 9)

    # paneles de casco: 2 × 2 paneles por loseta, juntas hundidas y remaches
    p = N // 2
    xx, yy = x % p, y % p
    borde = np.minimum(np.minimum(xx, p - xx), np.minimum(yy, p - yy))
    h = np.clip(borde / 3.0, 0, 1)
    rem = np.zeros((N, N))
    for cx in range(0, N, p):
        for cy in range(0, N, p):
            for k in range(8):
                for (px, py) in ((cx + 16 + k * 32, cy + 12), (cx + 16 + k * 32, cy + p - 12), (cx + 12, cy + 16 + k * 32), (cx + p - 12, cy + 16 + k * 32)):
                    dd = np.hypot((x - px + N / 2) % N - N / 2, (y - py + N / 2) % N - N / 2)
                    rem = np.maximum(rem, np.clip(1 - dd / 3.2, 0, 1))
    h = h + rem * .6 + ruido(2.2, 31) * .12
    tono = np.zeros((N, N))
    r = np.random.default_rng(32)
    for cx in range(2):
        for cy in range(2):
            tono[cy * p:(cy + 1) * p, cx * p:(cx + 1) * p] = r.uniform(-.035, .035)
    suc = ruido(1.0, 33)
    col = .95 + tono - (1 - np.clip(borde / 7.0, 0, 1)) * .14 - (suc - .5) * .035
    T['panel'] = _guarda(carpeta, 'panel', col, suave(h, .7), 8)

    # pintura / material compuesto: grano fino
    T['fino'] = _guarda(carpeta, 'fino', .97 + (ruido(.7, 41) - .5) * .05, ruido(.9, 42) * .6 + ruido(2.0, 43) * .5, 3.2)      # grano fino de verdad: con manchas grandes el techo parecía tener humedades

    # metal cepillado: rayas a lo largo de u
    ray = suave(np.random.default_rng(51).standard_normal((N, N)), .01)
    ray = np.repeat(np.random.default_rng(52).standard_normal((N, 1)), N, 1) * .6 + ray * .2
    T['cepillado'] = _guarda(carpeta, 'cepillado', .94 + (ruido(2.0, 53) - .5) * .1, ray, 1.6)

    # tela (bandera, fundas): trama
    h = (np.sin(x * np.pi / 2) * np.sin(y * np.pi / 2)) * .5 + ruido(1.5, 61) * .5
    T['tela'] = _guarda(carpeta, 'tela', .95 + (ruido(1.9, 62) - .5) * .1, h, 2.4)

    # células solares: 4 × 4 por loseta, hilos plateados
    c = N // 4
    xx, yy = x % c, y % c
    junta = np.minimum(np.minimum(xx, c - xx), np.minimum(yy, c - yy))
    cel = np.clip(junta / 2.5, 0, 1)
    hilo = (np.abs((xx % 16) - 8) < .8) | (np.abs(yy - c / 3) < 1.6) | (np.abs(yy - 2 * c / 3) < 1.6)
    azul = np.stack([.035 + .02 * ruido(2, 71), .06 + .04 * ruido(2, 72), .22 + .1 * ruido(2, 73)], -1)
    col = azul * cel[..., None] + (1 - cel[..., None]) * np.array([.55, .57, .6])
    col = np.where(hilo[..., None] & (cel[..., None] > .9), np.array([.5, .53, .58]), col)
    T['celdas'] = _guarda(carpeta, 'celdas', col, cel * .5 + hilo * .25, 3)

    # suelo interior: losetas de 1/2 loseta con botones antideslizantes
    p = N // 2
    xx, yy = x % p, y % p
    borde = np.minimum(np.minimum(xx, p - xx), np.minimum(yy, p - yy))
    bot = np.clip(1.3 - np.hypot((x % 32) - 16, (y % 32) - 16) / 5.5, 0, 1) * (borde > 14)
    h = np.clip(borde / 2.5, 0, 1) * .6 + bot * .5 + ruido(2.0, 81) * .08
    col = .9 + (ruido(2.1, 82) - .5) * .16 - (1 - np.clip(borde / 5.0, 0, 1)) * .2 + bot * .03
    T['suelo'] = _guarda(carpeta, 'suelo', col, suave(h, .7), 7)

    # goma de rueda: tacos en espiga (u = a lo ancho, v = a lo largo)
    t = ((y + np.abs(x - N / 2) * .8) % 64) / 64
    taco = np.clip((np.minimum(t, 1 - t) - .16) * 14, 0, 1) * (np.abs(x - N / 2) > 10)
    T['taco'] = _guarda(carpeta, 'taco', .82 + .18 * taco + (ruido(1.8, 91) - .5) * .1, suave(taco, 1.2) * 1.0 + ruido(1.2, 92) * .1, 12)

    # malla de alambre (ruedas de malla del todoterreno): rombos
    d = 32
    u, v = ((x + y) % d) / d, ((x - y + N * 4) % d) / d
    al = np.clip(1 - np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)) * 9, 0, 1)
    T['malla'] = _guarda(carpeta, 'malla', .55 + .45 * al, suave(al, .8), 8)

    # regolito apilado (sacos y bermas sobre los módulos)
    h = ruido(2.4, 101) * 1.2 + ruido(1.4, 102) * .4
    T['regolito'] = _guarda(carpeta, 'regolito', .8 + (ruido(2.2, 103) - .5) * .3 + (ruido(1.2, 104) - .5) * .12, h, 16)

    # hojas (cultivos): u a lo ancho (nervio central en u = 0,12·k), v a lo largo; verdes con nervios
    hj = ruido(1.7, 111)
    ner = np.exp(-(((x / N / .12 + .5) % 1 - .5) * 9) ** 2)                   # nervio central de cada hoja
    lat = np.exp(-((((y + np.abs(((x / N / .12 + .5) % 1 - .5)) * 300) % 40) - 20) / 4.) ** 2) * .5
    v = np.clip(.75 + .5 * (hj - .5) - .25 * ner - .12 * lat, 0, 1)
    col = np.stack([.05 + .12 * v * hj, .13 + .30 * v, .03 + .06 * v * (1 - hj)], -1) + (ner[..., None] * np.array([.10, .14, .05]))      # verde de huerta, no de rotulador
    T['hojas'] = _guarda(carpeta, 'hojas', col, ner * 1.5 + lat + ruido(1.3, 113) * .4, 5)

    # monitores: cuatro pantallas con contenido (gráfica, mapa de la Luna con rumbo, barras de energía y esquema de la base); sin letras: valen en cualquier idioma
    from PIL import ImageDraw
    im = Image.new('RGB', (N, N), (4, 14, 24))
    dr = ImageDraw.Draw(im)
    H = N // 2
    CI, LI, AM, BL, RO = (60, 215, 245), (150, 240, 70), (250, 180, 40), (225, 240, 250), (250, 80, 60)
    r = np.random.default_rng(121)
    for k in range(4):
        ox, oy = (k % 2) * H, (1 - k // 2) * H                 # la v de la textura crece hacia arriba: el cuadrante 0 queda abajo a la izquierda
        dr.rectangle((ox + 3, oy + 3, ox + H - 4, oy + H - 4), outline=(20, 70, 95), width=2)
        dr.rectangle((ox + 10, oy + 10, ox + H - 11, oy + 30), fill=(10, 45, 66))
        for i in range(3):
            dr.ellipse((ox + 16 + i * 16, oy + 15, ox + 26 + i * 16, oy + 25), fill=(LI, AM, CI)[i])
        dr.line((ox + 80, oy + 20, ox + 80 + int(r.uniform(60, 130)), oy + 20), fill=BL, width=4)
        if k == 0:                                             # gráfica con rejilla
            for i in range(1, 7):
                dr.line((ox + 14 + i * 32, oy + 44, ox + 14 + i * 32, oy + H - 24), fill=(14, 52, 72), width=1)
                dr.line((ox + 14, oy + 40 + i * 28, ox + H - 14, oy + 40 + i * 28), fill=(14, 52, 72), width=1)
            for c, f, a in ((CI, 1.0, 50), (LI, 1.7, 30), (AM, .6, 22)):
                pts = [(ox + 14 + i * 4, oy + 150 + int(a * math.sin(i * .11 * f + f) + 8 * math.sin(i * .5 * f))) for i in range(57)]
                dr.line(pts, fill=c, width=3)
        elif k == 1:                                           # mapa de la Luna con cráteres y una ruta
            cx, cy = ox + 96, oy + 142
            dr.ellipse((cx - 78, cy - 78, cx + 78, cy + 78), fill=(22, 60, 80), outline=CI, width=3)
            for _ in range(22):
                a, d, rr = r.uniform(0, 6.28), r.uniform(0, 62), r.uniform(4, 13)
                dr.ellipse((cx + math.cos(a) * d - rr, cy + math.sin(a) * d - rr, cx + math.cos(a) * d + rr, cy + math.sin(a) * d + rr), outline=(60, 130, 160), width=2)
            dr.line([(cx - 50, cy + 30), (cx - 20, cy + 5), (cx + 15, cy + 12), (cx + 40, cy - 30)], fill=AM, width=3)
            dr.ellipse((cx + 34, cy - 36, cx + 46, cy - 24), fill=RO)
            for i in range(6):
                w = int(r.uniform(20, 58))
                dr.rectangle((ox + 186, oy + 60 + i * 28, ox + 186 + w, oy + 72 + i * 28), fill=(CI, LI, BL)[i % 3])
        elif k == 2:                                           # barras de energía
            for i in range(5):
                h = int(r.uniform(40, 170))
                c = LI if h > 80 else AM if h > 55 else RO
                dr.rectangle((ox + 20 + i * 25, oy + H - 26 - h, ox + 38 + i * 25, oy + H - 26), fill=c)
                dr.rectangle((ox + 20 + i * 25, oy + H - 20, ox + 38 + i * 25, oy + H - 16), fill=BL)
            dr.arc((ox + 150, oy + 40, ox + 236, oy + 126), 150, 30, fill=CI, width=8)
            dr.line((ox + 193, oy + 83, ox + 222, oy + 60), fill=BL, width=4)
        else:                                                  # esquema de la base: salas y pasillos
            nod = [(60, 70), (128, 60), (196, 80), (90, 140), (166, 150), (128, 205), (60, 200)]
            for a, b in ((0, 1), (1, 2), (0, 3), (1, 4), (3, 4), (4, 5), (3, 6), (5, 6)):
                dr.line((ox + nod[a][0], oy + nod[a][1], ox + nod[b][0], oy + nod[b][1]), fill=(40, 120, 150), width=5)
            for i, (x0, y0) in enumerate(nod):
                rr = 15 if i in (1, 4) else 11
                dr.ellipse((ox + x0 - rr, oy + y0 - rr, ox + x0 + rr, oy + y0 + rr), fill=(10, 45, 66), outline=(LI, CI, AM)[i % 3], width=4)
            dr.ellipse((ox + 160, oy + 144, ox + 172, oy + 156), fill=BL)
    mon = np.asarray(im).astype(np.float64) / 255.
    T['monitor'] = _guarda(carpeta, 'monitor', mon, np.zeros((N, N)), 0.)
    # materiales reales (CC0, ambientCG; ver cc0/CREDITOS.md): sustituyen a los generados donde hay carpeta
    for clave, (nombre, gama, rug) in REALES.items():
        d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cc0', nombre)
        if not os.path.isfile(os.path.join(d, 'Color.jpg')):
            continue
        c = np.asarray(Image.open(os.path.join(d, 'Color.jpg')).convert('RGB'), np.float64) / 255
        if os.path.isfile(os.path.join(d, 'AmbientOcclusion.jpg')):
            c = c * (np.asarray(Image.open(os.path.join(d, 'AmbientOcclusion.jpg')).convert('L'), np.float64) / 255)[..., None] ** .8
        g = c.mean(-1)
        lo, hi = np.percentile(g, 2), np.percentile(g, 98)
        c = np.clip(1 - gama + gama * (c - lo) / max(1e-3, hi - lo), 0, 1)       # el dibujo real, llevado a blanco: el tinte de cada pieza va en el color de vértice
        o = {'color': os.path.join(carpeta, clave + '_c.png'), 'normal': os.path.join(carpeta, clave + '_n.png'), 'rug': os.path.join(carpeta, clave + '_r.png')}
        Image.fromarray((c * 255).astype(np.uint8)).save(o['color'])
        Image.open(os.path.join(d, 'NormalGL.jpg')).convert('RGB').save(o['normal'])
        r = np.asarray(Image.open(os.path.join(d, 'Roughness.jpg')).convert('L'), np.float64) / 255
        Image.fromarray((np.clip(r / max(.05, r.mean()) * rug, 0, 1) * 255).astype(np.uint8)).save(o['rug'])   # la textura real varía la rugosidad alrededor de la media pedida
        T[clave] = o
    return T


if __name__ == '__main__':
    import sys
    print(genera(sys.argv[1] if len(sys.argv) > 1 else 'tex'))
