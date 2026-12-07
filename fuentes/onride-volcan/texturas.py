# VOLCÁN · texturas (v2): empaqueta los mapas CC0 (Poly Haven y ambientCG) en dos imágenes RGBA por material
#   <nombre>_1.png = color (sRGB) + rugosidad en alfa        <nombre>_2.png = normal XY + oclusión + relieve (o metal en los modelos) en alfa
# Después, ktx2.js las pasa a KTX2 (Basis Universal). Uso: python3 texturas.py <carpeta cc0> <carpeta de salida>
import sys, os, numpy as np
from PIL import Image
CC0, SAL = sys.argv[1], sys.argv[2]; os.makedirs(SAL, exist_ok=True)
def lee(p, n, L=False):
    im = Image.open(os.path.join(CC0, p)); im = im.convert('L' if L else 'RGB')
    if im.size[0] != n: im = im.resize((n, n), Image.LANCZOS)
    return np.asarray(im)
def blanco(n): return np.full((n, n), 255, np.uint8)
def guarda(nombre, color, rug, nor, ao, alfa2):
    Image.fromarray(np.dstack([color, rug])).save(os.path.join(SAL, nombre+'_1.png'))
    Image.fromarray(np.dstack([nor[..., 0], nor[..., 1], ao, alfa2])).save(os.path.join(SAL, nombre+'_2.png'))
    print(nombre, color.shape, 'color medio', color.reshape(-1, 3).mean(0).round(), 'rug', rug.mean().round())
T = 'texturas/'
for nombre, d, n in (('rocaA', 'dark_rock', 2048), ('rocaB', 'dark_rock_02', 2048)):
    b = T+d+'/'+d
    guarda(nombre, lee(b+'_diff_2k.jpg', n), lee(b+'_rough_2k.jpg', n, 1), lee(b+'_nor_gl_2k.jpg', n), lee(b+'_ao_2k.jpg', n, 1), lee(b+'_disp_2k.jpg', n, 1))
for nombre, d, n in (('madera', 'Planks037A', 2048), ('grava', 'Gravel022', 1024)):
    b = T+d+'/'+d+'_2K_'
    guarda(nombre, lee(b+'Color.jpg', n), lee(b+'Roughness.jpg', n, 1), lee(b+'NormalGL.jpg', n), lee(b+'AmbientOcclusion.jpg', n, 1), lee(b+'Displacement.jpg', n, 1))
b = T+'Metal064/Metal064_2K_'; n = 1024
guarda('hierro', lee(b+'Color.jpg', n), lee(b+'Roughness.jpg', n, 1), lee(b+'NormalGL.jpg', n), blanco(n), lee(b+'Metalness.jpg', n, 1))
# lava: _1 = costra (color + rugosidad) · _2 = emisión (sRGB) + relieve
b = T+'Lava001/Lava001_2K_'; n = 2048
Image.fromarray(np.dstack([lee(b+'Color.jpg', n), lee(b+'Roughness.jpg', n, 1)])).save(os.path.join(SAL, 'lava_1.png'))
Image.fromarray(np.dstack([lee(b+'Emission.jpg', n), lee(b+'Displacement.jpg', n, 1)])).save(os.path.join(SAL, 'lava_2.png'))
# modelos de Poly Haven: difuso + ARM (oclusión, rugosidad, metal) + normal
M = 'modelos/'
for nombre, d, pre in (('farol', 'Lantern_01', 'Lantern_01_brass'), ('pico', 'picke_dirty_01', 'picke_dirty_01'), ('llanta', 'rusted_wheel_rim_01', 'rusted_wheel_rim_01'),
                       ('barril1', 'wooden_barrels_01', 'wooden_barrels_01_barrel01'), ('barril2', 'wooden_barrels_01', 'wooden_barrels_01_barrel02'), ('caja', 'wooden_crate_01', 'wooden_crate_01')):
    b = M+d+'/textures/'+pre; n = 1024; arm = lee(b+'_arm_1k.jpg', n)
    guarda(nombre, lee(b+'_diff_1k.jpg', n), arm[..., 1], lee(b+'_nor_gl_1k.jpg', n), arm[..., 0], arm[..., 2])
