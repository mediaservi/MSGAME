# Uso: python3 genera.py <ciudad> [id ...]   -> modela, hornea, exporta los GLB, renderiza las hojas de contacto y actualiza ciudades.json
import sys, os, json, importlib, time, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import cl
from cl import G
import vista
from PIL import Image, ImageDraw, ImageFont

city = sys.argv[1]; only = sys.argv[2:]
mod = importlib.import_module('c_' + city)
JS = os.path.join(HERE, 'ciudades.json'); TMP = '/tmp/ciudades_prev'; os.makedirs(TMP, exist_ok=True)
res = []
for mon in mod.MON:
    if only and mon['id'] not in only: continue
    t0 = time.time(); cl.reset()
    g = G(mon['id'], seed=hash(mon['id']) % 1000)
    extras = mon['build'](g) or []
    gs = [g] + list(extras)
    for x in gs: x.finish()
    for x in gs: x.bake([o.tri_data() for o in gs if o is not x])
    st = cl.stats(gs)
    fn = f"{city}-{mon['id']}.glb"; path = cl.OUTDIR + fn
    cl.export(gs, path)
    kb = os.path.getsize(path) / 1024
    lim = mon.get('lim', 6000)
    print(f"{fn}: {st['tris']} tris (lim {lim}) {kb:.0f} KB  h={st['h']:.1f} dx={st['dx']:.1f} dz={st['dz']:.1f}  [{time.time() - t0:.0f}s]", 'AVISO TRIS' if st['tris'] > lim else '')
    res.append(dict(mon=mon, st=st, fn=fn, kb=kb, path=path))
# vistas
rows = []
for r in res:
    outs = vista.hoja_vistas(r['path'], f"{TMP}/{city}_{r['mon']['id']}")
    rows.append((r, outs))
if not rows: sys.exit()
W, Hh = 480, 360
pages = [rows[i:i + 4] for i in range(0, len(rows), 4)]
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
except Exception: font = ImageFont.load_default()
for pi, pg in enumerate(pages):
    sh = Image.new('RGB', (W * 3, Hh * len(pg)), (0, 0, 0)); d = ImageDraw.Draw(sh)
    for ri, (r, outs) in enumerate(pg):
        for ci, o in enumerate(outs): sh.paste(Image.open(o).convert('RGB'), (ci * W, ri * Hh))
        d.rectangle([0, ri * Hh, 520, ri * Hh + 22], fill=(0, 0, 0))
        d.text((6, ri * Hh + 3), f"{r['fn']}  {r['st']['tris']} tri  {r['kb']:.0f} KB  h={r['st']['h']:.0f} m", fill=(255, 255, 255), font=font)
    nm = f"{cl.SHEETS}{city}-hoja{pi + 1}.jpg" if len(pages) > 1 else f"{cl.SHEETS}{city}-hoja.jpg"
    os.makedirs(cl.SHEETS, exist_ok=True); sh.save(nm, quality=90); print('hoja', nm)
# json
data = json.load(open(JS)) if os.path.exists(JS) else {'monumentos': []}
by = {m['archivo']: m for m in data['monumentos']}
for r in res:
    m, st = r['mon'], r['st']
    by[r['fn']] = dict(archivo=r['fn'], ciudad=city, nombre=m['nombre'], altura=round(st['h'], 1), ancho=round(max(st['dx'], st['dz']), 1),
                       huella=[round(st['dx'], 1), round(st['dz'], 1)], pos=[dict(x=p[0], z=p[1], giro=p[2]) for p in m['pos']],
                       triangulos=st['tris'], kb=round(r['kb']), **{k: v for k, v in m.items() if k in ('altura_real', 'escala', 'nota', 'partes')})
data['monumentos'] = sorted(by.values(), key=lambda m: m['archivo'])
json.dump(data, open(JS, 'w'), ensure_ascii=False, indent=1)
