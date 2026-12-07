# VULKAN · une el recorrido de fuera (isla.py) con el de dentro (cueva.py) en un solo ruta.json: las muestras de la isla van delante
# y todo lo que dentro se cuenta por distancia o por muestra se desplaza. Uso: python3 une.py <carpeta del interior> <carpeta de la isla> <ruta.json de salida>
import json, sys
INT, ISL, OUT = sys.argv[1:4]
R = json.load(open(INT+'/ruta.json')); E = json.load(open(ISL+'/ruta_ext.json')); I = json.load(open(ISL+'/isla.json')); K = json.load(open(ISL+'/tikis.json'))
n0 = len(E['P']); s0 = n0*R['paso']; bz = R['boca']['z']
for k in ('P', 'F', 'U'): R[k] = E[k]+R[k]
V = R['V']; R['V'] = E['V']+[max(v, 3.0) if i < 50 else v for i, v in enumerate(V)]
zx = [4 if p[2] < bz+1 else 5 for p in E['P']]; R['zona'] = zx+R['zona']; R['sala'] = [0]*n0+R['sala']
for e in R['ev']:
    for k in ('a', 'b', 'c'):
        if k in e: e[k] += s0
for f in R['faroles']: f['s'] += s0
R['caballetes'] = [[c[0]+n0]+c[1:] for c in R['caballetes']]
pu = I['puente']                                            # el puente de la laguna: zona 6 (sin balasto) y caballetes hasta el cauce
if pu:
    for i in range(pu[0]['i']-6, pu[-1]['i']+7): R['zona'][i] = 6
    R['caballetes'] = [[c['i'], round(E['P'][c['i']][1]-c['y'], 2), round(E['P'][c['i']][1]-c['y'], 2)] for c in pu]+R['caballetes']
R['amb'] = [3.0, 3.0, 3.0]*n0+R['amb']
R['atras'] = []; R['L'] = R['L']+s0; R['ext'] = dict(n=n0, s0=s0); I['ojos'] = K['ojos']; R['isla'] = I
json.dump(R, open(OUT, 'w'), separators=(',', ':'))
t = sum(R['paso']/v for v in R['V']); print('unido:', len(R['P']), 'muestras ·', round(R['L'], 1), 'm ·', round(t, 1), 's · exterior', n0, 'muestras', s0, 'm')
