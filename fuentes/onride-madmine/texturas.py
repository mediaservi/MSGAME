# MADMINE v2 · texturas: mapas CC0 de Poly Haven (ver CREDITOS.md) reducidos y empaquetados, el cielo y las propias de la caverna.
# Uso: python3 texturas.py <carpeta CC0> <salida tex> [solo]
#   <nombre>_1 = color (sRGB)   ·   <nombre>_2 = normal XY (rg) + rugosidad (b)   [la oclusión va multiplicada en el color, al 50 %]
import sys, os, glob, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
CC0, SAL = sys.argv[1], sys.argv[2]; SOLO = sys.argv[3:] ; os.makedirs(SAL, exist_ok=True)
def mapa(t, clave):
    f = [x for x in glob.glob(f'{CC0}/texturas/{t}/*') if clave in os.path.basename(x).lower()]
    return Image.open(f[0]) if f else None
def pack(nom, t, n=1024, tinte=(1, 1, 1), gamma=1.0, ao_k=.5):
    if SOLO and nom not in SOLO: return
    d = np.asarray(mapa(t, 'diff').convert('RGB').resize((n, n), Image.LANCZOS), np.float32) / 255
    arm = np.asarray(mapa(t, 'arm').convert('RGB').resize((n, n), Image.LANCZOS), np.float32) / 255
    nor = np.asarray(mapa(t, 'nor_gl').convert('RGB').resize((n, n), Image.LANCZOS), np.float32) / 255
    d = (d ** gamma) * np.array(tinte) * (1 - ao_k + ao_k * arm[..., :1])
    Image.fromarray((np.clip(d, 0, 1) * 255).astype(np.uint8)).save(f'{SAL}/{nom}_1.jpg', quality=88, optimize=True)
    p = np.dstack([nor[..., 0], nor[..., 1], arm[..., 1]]); Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8)).save(f'{SAL}/{nom}_2.png', optimize=True)
    print(nom, t, n)
pack('risco', 'cliff_side', 2048)                 # paredes del cañón (estratos)
pack('tierra', 'red_dirt_mud_01', 1024)           # suelo del cañón
pack('roca', 'rock_face_03', 2048, tinte=(.82, .78, .76))   # galerías de la mina
pack('veta', 'rock_06', 1024)                     # roca con mineral (tramo de las gemas)
pack('gruta', 'rock_boulder_cracked', 2048, tinte=(.42, .50, .78), gamma=1.5)   # mundo subterráneo, fría y oscura
pack('tabla', 'weathered_brown_planks', 1024)     # tablones (andenes, fachadas)
pack('viga', 'rough_wood', 1024, tinte=(.95, .8, .62))      # vigas y postes
pack('chapa', 'rusty_corrugated_iron', 1024)      # tejados
pack('grava', 'rocky_trail', 1024)                # balasto
if not SOLO or 'cielo' in SOLO:
    im = Image.open(f'{CC0}/cielos/goegap.jpg').convert('RGB'); W, H = im.size
    a = np.asarray(im.crop((0, 0, W, int(H * .56))).resize((4096, 1148), Image.LANCZOS), np.float32) / 255
    col = a.sum(2); y, x = np.unravel_index(np.argmax(col), col.shape); print('sol en u=%.4f v=%.4f (elevación %.1f°)' % (x / 4096, y / 1148 * .56, 90 - y / 1148 * .56 * 180))
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{SAL}/cielo.jpg', quality=90, optimize=True)
