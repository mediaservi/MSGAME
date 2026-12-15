#!/usr/bin/env python3
"""Empalma escenas/47-dragon.js en borradores/onride-holidayworld-escenas.js (el bundle se edita a mano: NO usar une.sh).
Uso: python3 fuentes/onride-holidayworld/empalma-dragon.py   (y después: node fuentes/onride-holidayworld/verifica-dragon.js)"""
import os
raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
p = os.path.join(raiz, 'borradores', 'onride-holidayworld-escenas.js')
d = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'escenas', '47-dragon.js'), encoding='utf8').read().strip('\n') + '\n'
s = open(p, encoding='utf8').read()
ini = s.index("  /* =====================================================================================================\n     v53.22 · EL DRAGÓN")
k = s.index("  ES.ascensor = X =>")
fin = s.rfind("  /* =====", 0, k)
assert fin > ini, 'no se encuentra el bloque del dragón en el bundle'
open(p, 'w', encoding='utf8').write(s[:ini] + d + s[fin:])
print('empalmado: %d caracteres' % len(d))
