#!/usr/bin/env python3
"""Prepara las tres texturas de un decorado: <id>.jpg (imagen), <id>-b.jpg (relleno tras los volúmenes) y <id>-m.png
(máscara: R cielo que parpadea, G agua, B gente). Uso: python3 decorado.py id imagen.jpg"""
import sys, os, re, json, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
aqui = os.path.dirname(os.path.abspath(__file__)); raiz = os.path.join(aqui, '..', '..', '..', '..')
src = open(os.path.join(aqui, '..', '34-decorado-datos.js'), encoding='utf8').read()
DEC = json.loads(src[src.index('const DEC = ') + 12:src.rindex('}') + 1])
cid, img = sys.argv[1], sys.argv[2]; d = DEC[cid]; W, H = d['W'], d['H']
dst = os.path.join(raiz, 'packs', 'onride', 'holidayworld', 'nochevieja'); os.makedirs(dst, exist_ok=True)
im = Image.open(img).convert('RGB'); k = im.size[0] / W
# retoques de la imagen: parches (copiar una zona sobre otra) y tapas (borrar cifras de año y marcas rehaciendo el fondo)
for q in d.get('parches', []):
    sx, sy, sw, sh = [int(v * k) for v in q['de']]; dx, dy, dw, dh = [int(v * k) for v in q['a']]
    trozo = im.crop((sx, sy, sx + sw, sy + sh)).resize((dw, dh), Image.LANCZOS)
    if q.get('espejo'): trozo = trozo.transpose(Image.FLIP_LEFT_RIGHT)
    mm = Image.new('L', (dw, dh), 0); ImageDraw.Draw(mm).rectangle([3, 3, dw - 4, dh - 4], fill=255); im.paste(trozo, (dx, dy), mm.filter(ImageFilter.GaussianBlur(2)))
if d.get('tapas'):
    mt = Image.new('L', im.size, 0)
    for x, y, w, h in d['tapas']: ImageDraw.Draw(mt).rectangle([x * k, y * k, (x + w) * k, (y + h) * k], fill=255)
    im = Image.fromarray(cv2.cvtColor(cv2.inpaint(cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR), np.array(mt), 7, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB))
im.save(os.path.join(dst, cid + '.jpg'), quality=90, subsampling=0 if im.size[0] <= 1600 else 2)
# relleno: se borran cajas y cartas y se rehace el fondo por vecindad
m = Image.new('L', (W, H), 0); dr = ImageDraw.Draw(m)
for c in d.get('cajas', []):
    x, y = c['b']; a = c['an'] / 2; dr.rectangle([x - a, c['top'], x + a, y + 4], fill=255)
    if 'ap' in c: dr.polygon([(x - a * 1.15, c['top']), (x + a * 1.15, c['top']), (x, c['ap'])], fill=255)
for c in d.get('cartas', []) + [{'pol': q} for q in d.get('quita', [])]: dr.polygon([tuple(p) for p in c['pol']], fill=255)
m = m.filter(ImageFilter.MaxFilter(13))
a = cv2.cvtColor(np.array(im.resize((W // 2, H // 2), Image.LANCZOS)), cv2.COLOR_RGB2BGR)
mk = (np.array(m.resize((W // 2, H // 2))) > 127).astype(np.uint8)
# cada hueco se rellena con lo que tiene al lado, en espejo (da ciudad o agua creíbles, sin borrones); el resto, por vecindad
a0 = a.copy(); n, et, st, _ = cv2.connectedComponentsWithStats(mk, 8)
resto = np.zeros_like(mk)
for k in range(1, n):
    x0, y0, w, h = st[k][:4]; x1 = x0 + w - 1
    ys, xs = np.nonzero(et == k)
    xi, xd = 2 * x0 - 1 - xs, 2 * x1 + 1 - xs
    vi = (xi >= 0); vi[vi] &= mk[ys[vi], xi[vi]] == 0
    vd = (xd < mk.shape[1]) & ~vi; vd[vd] &= mk[ys[vd], xd[vd]] == 0
    a[ys[vi], xs[vi]] = a[ys[vi], xi[vi]]; a[ys[vd], xs[vd]] = a[ys[vd], xd[vd]]
    resto[ys[~(vi | vd)], xs[~(vi | vd)]] = 255
borde = cv2.morphologyEx(mk * 255, cv2.MORPH_GRADIENT, np.ones((5, 5), np.uint8))
suave = cv2.inpaint(a0, mk * 255, 6, cv2.INPAINT_TELEA)
b = cv2.inpaint(a, cv2.max(resto, borde), 4, cv2.INPAINT_TELEA)
w = cv2.GaussianBlur(cv2.erode(mk * 255, np.ones((25, 25), np.uint8)).astype(np.float32) / 255, (0, 0), 9)[..., None]   # el espejo, hacia dentro; en el borde, un fundido suave
b = np.where(mk[..., None] > 0, b * w + suave * (1 - w), b).astype(np.uint8)
cv2.imwrite(os.path.join(dst, cid + '-b.jpg'), b, [cv2.IMWRITE_JPEG_QUALITY, 84])
# máscara
S = 4; R = Image.new('L', (W, H), 0); G = Image.new('L', (W, H), 0); B = Image.new('L', (W, H), 0)
ImageDraw.Draw(R).polygon([tuple(p) for p in d['cielo']], fill=255)
for p in d.get('cielo2', []): ImageDraw.Draw(R).polygon([tuple(q) for q in p], fill=255)
for x, y, r in d.get('discos', []): ImageDraw.Draw(R).ellipse([x - r, y - r, x + r, y + r], fill=0)
for p in d.get('haces', []): ImageDraw.Draw(R).polygon([tuple(q) for q in p], fill=0)
for p in d.get('gente', []): ImageDraw.Draw(B).polygon([tuple(q) for q in p], fill=255)
for p in d.get('agua', []): ImageDraw.Draw(G).polygon([tuple(q) for q in p], fill=255); ImageDraw.Draw(B).polygon([tuple(q) for q in p], fill=0)
R = R.filter(ImageFilter.GaussianBlur(5)); G = G.filter(ImageFilter.GaussianBlur(8)); B = B.filter(ImageFilter.GaussianBlur(10))
Image.merge('RGB', (R, G, B)).resize((W // S, H // S), Image.LANCZOS).save(os.path.join(dst, cid + '-m.png'), optimize=True)
print(cid, [(f, os.path.getsize(os.path.join(dst, f))) for f in sorted(os.listdir(dst)) if f.startswith(cid)])
