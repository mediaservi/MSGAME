#!/usr/bin/env python3
"""Une fuentes/onride-holidayworld/nochevieja/*.js (por orden de nombre) y lo empalma en borradores/onride-holidayworld-escenas.js
en el sitio de la escena del dragón (el resto del bundle se edita a mano: NO usar une.sh).
Uso: python3 fuentes/onride-holidayworld/empalma-dragon.py   (y después: node fuentes/onride-holidayworld/verifica-dragon.js)"""
import os, glob
aqui = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(aqui, '..', '..', 'borradores', 'onride-holidayworld-escenas.js')
partes = sorted(glob.glob(os.path.join(aqui, 'nochevieja', '*.js')))
d = ''.join(open(f, encoding='utf8').read().strip('\n') + '\n' for f in partes)
s = open(p, encoding='utf8').read()
CAB = "  /* =====================================================================================================\n     "
ini = s.find(CAB + "NOCHEVIEJA · VUELO DEL DRAGÓN")
if ini < 0: ini = s.index(CAB + "v53.22 · EL DRAGÓN")
k = s.index("  ES.ascensor = X =>")
fin = s.rfind("  /* =====", 0, k)
assert fin > ini, 'no se encuentra el bloque del dragón en el bundle'
open(p, 'w', encoding='utf8').write(s[:ini] + d + s[fin:])
print('empalmado: %d partes, %d caracteres' % (len(partes), len(d)))
