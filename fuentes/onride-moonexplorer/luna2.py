"""Recorta con croma las 25 láminas pintadas de la Luna (Gemini) y las deja en packs/onride/moonexplorer/luna/*.webp.
Uso: python3.13 luna2.py <carpeta con las láminas bajadas> ; los nombres de archivo de origen están en F (id de la descarga)."""
import numpy as np, sys, os, json
from PIL import Image
from scipy import ndimage as ND
B = sys.argv[1].rstrip('/') + '/'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../packs/onride/moonexplorer/luna/')
os.makedirs(OUT, exist_ok=True)
F = {'modulo':'1797705270071-dd2eb2','capsula':'1797705269981-e1vnlf','bandera':'1797705269855-uu8she','base-frente':'1797705270004-1nqmng','invernadero':'1797705270271-8c8gyq',
 'paneles':'1797705270263-qegxi2','rover-lado':'1797705270145-fxdm5s','mevi-de-pie':'1797705269969-2civqi','mevi-saluda':'1797705270068-9qob8w','mevi-senala':'1797705270041-qnghow',
 'mevi-feliz':'1797705270016-btj4si','mevi-busto':'1797705270155-6vvwhb','rover-puesto':'1797706313422-kxx3pj','rover-atras':'1797706312957-acq3x2','antena':'1797706313017-dkp2f4',
 'farola':'1797706313050-3ipahs','panel-limpio':'1797706312971-drva93','panel-sucio':'1797706313127-drtym9','armario':'1797706313540-3fvbkr','armario-lleno':'1797706313401-dc5ok8',
 'consola':'1797706313366-y168du','bateria':'1797706313282-2aj0t3','mevi-anda-1':'1797706312880-6zj7rr','mevi-anda-2':'1797706312807-t65t79','mevi-espalda':'1797706312811-lvn5j2'}
LADO = {'modulo':1100,'capsula':900,'bandera':800,'base-frente':1700,'invernadero':1200,'paneles':1400,'rover-lado':1300,'rover-puesto':1700,'rover-atras':900,'antena':700,'farola':800,
 'panel-limpio':700,'panel-sucio':700,'armario':800,'armario-lleno':800,'consola':900,'bateria':600}
def carga(n): return np.asarray(Image.open(B + 'mcp-Google_Drive-blob-' + F[n] + '.jpg').convert('RGB')).astype(np.float32)
def clave(a, lo=60, an=90):
    R, G, Bc = a[..., 0], a[..., 1], a[..., 2]; ex = G - np.maximum(R, Bc); al = 1 - np.clip((ex - lo) / an, 0, 1)
    al = ND.minimum_filter(al, 3); al = ND.gaussian_filter(al, .7)
    cerca = ND.maximum_filter((al < .98).astype(np.float32), 7) > 0
    o = a.copy(); o[..., 1] = np.where(cerca, np.minimum(G, np.maximum(R, Bc)), G); o[al < .02] = 0
    return np.dstack([o, al[..., None] * 255]).clip(0, 255).astype(np.uint8)
def caja(k, pad=6):
    m = k[..., 3] > 20; ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]; return (xs[0], ys[0], xs[-1] + 1, ys[-1] + 1)
K = {}; M = {}
for n in F:
    K[n] = clave(carga(n), 60 if n != 'rover-puesto' else 60); M[n] = caja(K[n])
# Mevi de cuerpo entero: una caja común para que cambien de pose sin saltar (pies siempre abajo, misma escala)
PO = ['mevi-de-pie','mevi-saluda','mevi-senala','mevi-feliz','mevi-anda-1','mevi-anda-2','mevi-espalda']
U = (min(M[n][0] for n in PO), min(M[n][1] for n in PO), max(M[n][2] for n in PO), max(M[n][3] for n in PO))
sal = {}
for n in F:
    c = U if n in PO else M[n]
    if n == 'rover-puesto': c = (0, M[n][1], K[n].shape[1], K[n].shape[0])   # el salpicadero ocupa el ancho completo
    x0, y0, x1, y1 = max(0, c[0] - 6), max(0, c[1] - 6), min(K[n].shape[1], c[2] + 6), min(K[n].shape[0], c[3] + 6)
    k = K[n][y0:y1, x0:x1]; h, w = k.shape[:2]
    lado = LADO.get(n, 560 if n in PO else 520); s = min(1, lado / max(h, w)) if n not in PO else 700 / h
    im = Image.fromarray(k, 'RGBA').resize((round(w * s), round(h * s)), Image.LANCZOS); im.save(OUT + 'luna-' + n + '.webp', quality=88, method=6)
    sal[n] = [im.size[0], im.size[1]]; print(n, im.size, os.path.getsize(OUT + 'luna-' + n + '.webp') // 1024, 'KB')
json.dump(sal, open(OUT + 'luna.json', 'w'))
