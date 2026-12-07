# MADMINE v2 · deja en PNG, al tamaño final, las texturas que después pasan a KTX2 (ktx2.mjs), y las dos sueltas del banco de la vagoneta.
# Uso: python3 prepara_ktx.py <tex de trabajo (jpg + png)> <carpeta png> <packs/onride/madmine/tex>
import sys, os
from PIL import Image
S, D, PACK = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(D, exist_ok=True)
lados = dict(risco=2048, roca=2048, gruta=2048, tierra=1024, tabla=1024, viga=1024, chapa=1024, grava=1024)
usados = 'arbol barril caido caja cajas cajon carretilla cofre cubo escalera farol hacha hoguera lechera mecedora mesa olla pala ramas roca1 roca2 roca3 roca4 sarten taburete tronco ukelele'.split()
for n in usados: lados['a_' + n] = 1024 if n in ('roca1', 'arbol') else 512
for n, l in lados.items():
    for suf, ext in (('_1', '.jpg'), ('_2', '.png')):
        im = Image.open(f'{S}/{n}{suf}{ext}').convert('RGBA')
        if im.size[0] > l: im = im.resize((l, l), Image.LANCZOS)
        im.save(f'{D}/{n}{suf}.png')
Image.open(f'{S}/viga_1.jpg').resize((512, 512), Image.LANCZOS).save(f'{PACK}/banco_1.jpg', quality=86)
Image.open(f'{S}/viga_2.png').resize((512, 512), Image.LANCZOS).save(f'{PACK}/banco_2.png', optimize=True)
