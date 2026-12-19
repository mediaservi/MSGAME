# Añade a ciudades.json los totales por ciudad (triángulos, KB) y las notas de uso. Ejecutar tras genera.py.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); JS = os.path.join(HERE, 'ciudades.json')
d = json.load(open(JS)); tot = {}
for m in d['monumentos']:
    t = tot.setdefault(m['ciudad'], dict(triangulos=0, kb=0, archivos=0)); t['triangulos'] += m['triangulos']; t['kb'] += m['kb']; t['archivos'] += 1
d['por_ciudad'] = tot
d['convenio'] = ('GLB con +Y arriba, 1 unidad = 1 m, origen en el centro de la base a nivel del suelo; frente del monumento hacia +Z. pos = (x, z) locales de la ciudad como en '
                 '47-dragon.js y giro = rotación sobre Y en radianes (three.js). Un material por archivo (atlas 512 px de color + emisivo, JPEG embebido), luz y AO en el color de vértice (COLOR_0). '
                 'Las piezas que giran (rueda de la noria y del London Eye) son un segundo nodo llamado "rueda" con su pivote en el cubo (eje Z).')
d['genericos'] = 'gen-*: sin posición fija, para repartir con instancias (se ven por todas partes).'
json.dump(d, open(JS, 'w'), ensure_ascii=False, indent=1); print(json.dumps(tot, indent=1))
