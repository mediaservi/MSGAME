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
R['atras'] = []; R['L'] = R['L']+s0; R['ext'] = dict(n=n0, s0=s0)
# el tramo final (ruta_fin.json): otra vez por la isla, de la salida del tubo de lava a la estación de la playa por la costa oeste y el pantalán
import os
if os.path.exists(ISL+'/ruta_fin.json') and I.get('fin'):
    B = json.load(open(ISL+'/ruta_fin.json')); n1 = len(R['P']); nb = len(B['P']); s1 = n1*R['paso']
    for k in ('P', 'F', 'U', 'V'): R[k] = R[k]+B[k]
    R['zona'] += [5]*nb; R['sala'] += [0]*nb; R['amb'] += [3.0, 3.0, 3.0]*nb; R['L'] = (n1+nb-1)*R['paso']; R['ext'].update(n1=n1, s1=s1)
    R['ev'].append(dict(t='freno', a=R['L']-50, b=R['L']))
    po = I['fin'].get('postes') or []                       # el pantalán sobre el mar: zona 6 (sin balasto) y postes hasta el fondo
    if po:
        for i in range(po[0]['i']-4, po[-1]['i']+5): R['zona'][n1+i] = 6
        R['caballetes'] += [[n1+c['i'], round(B['P'][c['i']][1]-c['y'], 2), round(B['P'][c['i']][1]-c['y'], 2)] for c in po]
    R['ext']['cierra'] = 1                                  # circuito cerrado: la última muestra es la primera

I['ojos'] = K['ojos']; R['isla'] = I
json.dump(R, open(OUT, 'w'), separators=(',', ':'))
t = sum(R['paso']/v for v in R['V']); print('unido:', len(R['P']), 'muestras ·', round(R['L'], 1), 'm ·', round(t, 1), 's · exterior', n0, 'muestras', s0, 'm')
