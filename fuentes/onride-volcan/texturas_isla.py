# VULKAN · texturas de la isla: empaqueta los mapas CC0 de Poly Haven igual que texturas.py (_1 = color + rugosidad, _2 = normal XY + oclusión + relieve)
# y prepara el cielo (HDRI → JPG con curva de tonos). Uso: python3 texturas_isla.py <carpeta cc0-tiki> <carpeta png de salida> <cielo.jpg>
import sys, os, numpy as np
from PIL import Image
CC0, SAL, CIELO = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(SAL, exist_ok=True)
def lee(p, n, L=False):
    im = Image.open(os.path.join(CC0, p)).convert('L' if L else 'RGB')
    return np.asarray(im.resize((n, n), Image.LANCZOS) if im.size[0] != n else im)
def guarda(nombre, color, rug, nor=None, ao=None, alfa2=None):
    Image.fromarray(np.dstack([color, rug])).save(os.path.join(SAL, nombre+'_1.png'))
    if nor is not None: Image.fromarray(np.dstack([nor[..., 0], nor[..., 1], ao, alfa2])).save(os.path.join(SAL, nombre+'_2.png'))
    print(nombre, color.shape, 'color medio', color.reshape(-1, 3).mean(0).round())
for nombre, d, n, dif in (('arena', 'coast_sand_01', 1024, 'diff'), ('hojas', 'forest_leaves_02', 1024, 'diffuse'), ('musgo', 'mossy_rock', 1024, 'diff'), ('palma', 'palm_tree_bark', 1024, 'diff'),
                          ('bambu', 'bamboo_wall', 1024, 'diff'), ('paja', 'thatch_roof_angled', 1024, 'diff')):
    b = 'texturas/'+d+'/'+d
    guarda(nombre, lee(b+'_%s_2k.jpg' % dif, n), lee(b+'_rough_2k.jpg', n, 1), lee(b+'_nor_gl_2k.jpg', n), lee(b+'_ao_2k.jpg', n, 1), lee(b+'_disp_2k.jpg', n, 1))
M = 'modelos/'
for nombre, d, pre, n, nor in (('helecho', 'fern_02', 'fern_02', 1024, 0), ('calatea', 'calathea_orbifolia_01', 'calathea_orbifolia_01', 1024, 0), ('anturio', 'anthurium_botany_01', 'anthurium_botany_01', 1024, 0),
                               ('pachira_tronco', 'pachira_aquatica_01', 'pachira_aquatica_01_bark', 512, 0), ('pachira_hojas', 'pachira_aquatica_01', 'pachira_aquatica_01_leaves', 1024, 0),
                               ('arbol_tronco', 'island_tree_02', 'island_tree_02', 1024, 1), ('arbol_ramas', 'island_tree_02', 'island_tree_02_branches', 512, 0), ('arbol_hojas', 'island_tree_02', 'island_tree_02_leaves', 1024, 0),
                               ('costa', 'coast_rocks_01', 'coast_rocks_01', 1024, 1)):
    b = M+d+'/textures/'+pre; arm = lee(b+'_arm_1k.jpg', n)
    guarda(nombre, lee(b+'_diff_1k.jpg', n), arm[..., 1], *((lee(b+'_nor_gl_1k.jpg', n), arm[..., 0], arm[..., 2]) if nor else ()))
b = M+'rock_moss_set_01/textures/rock_moss_set_01'; n = 1024
guarda('roca', lee(b+'_diff_1k.jpg', n), lee(b+'_rough_1k.jpg', n, 1), lee(b+'_nor_gl_1k.jpg', n), np.full((n, n), 255, np.uint8), np.full((n, n), 128, np.uint8))
# el cielo: de 9° bajo el horizonte al cénit, con el sol recortado y una curva suave; el JPG va en sRGB
import cv2
im = cv2.imread(os.path.join(CC0, 'hdri/kloofendal_48d_partly_cloudy_puresky_4k.hdr'), cv2.IMREAD_UNCHANGED)[:, :, ::-1].astype(np.float32); h, w = im.shape[:2]
l = cv2.GaussianBlur(im.sum(2), (0, 0), 6); i = np.unravel_index(np.argmax(l), l.shape); print('sol: elevación', round(90-i[0]/h*180, 1), '· u', round(i[1]/w, 4))
im = im[:int(h*(99/180))]; x = im*.62; t = (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); t = np.clip(t, 0, 1)**(1/2.2)
Image.fromarray((t*255).astype(np.uint8)).save(CIELO, quality=90); print('cielo', t.shape, round(os.path.getsize(CIELO)/1e6, 2), 'MB')
