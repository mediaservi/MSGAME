# VULKAN · v53.21 · cambia SOLO el interior de un ruta.json ya unido (sin repetir isla.py): conserva el exterior (ida y vuelta), la isla y el pantalán tal cual
# y sustituye el tramo de dentro por el nuevo ruta.json de cueva.py. Sirve porque el interior tiene siempre las mismas muestras (ruta.py: N_FIJO = 1609),
# así que nada de lo que va por distancia en el exterior se mueve.
# Uso: python3 une_interior.py <ruta.json de cueva.py> <ruta.json unido actual> <ruta.json de salida>
import json, sys
NEW, OLD, OUT = sys.argv[1:4]
N = json.load(open(NEW)); O = json.load(open(OLD))
n0, n1 = O['ext']['n'], O['ext']['n1']; ni = n1 - n0; s0 = n0 * O['paso']
assert len(N['P']) == ni, ('el interior nuevo tiene %d muestras y hacen falta %d' % (len(N['P']), ni))
R = dict(N)
for k in ('P', 'F', 'U'): R[k] = O[k][:n0] + N[k] + O[k][n1:]
Vi = [max(v, 3.0) if i < 50 else v for i, v in enumerate(N['V'])]
R['V'] = O['V'][:n0] + Vi + O['V'][n1:]
for k in ('zona', 'sala'): R[k] = O[k][:n0] + N[k] + O[k][n1:]
R['amb'] = O['amb'][:3*n0] + N['amb'] + O['amb'][3*n1:]
ev = []
for e in N['ev']:
    e = dict(e)
    for k in ('a', 'b', 'c'):
        if k in e: e[k] += s0
    ev.append(e)
ev += [e for e in O['ev'] if e['t'] == 'freno']
R['ev'] = ev
R['faroles'] = [dict(f, s=f['s'] + s0) for f in N['faroles']]
cab = O['caballetes']
R['caballetes'] = [c for c in cab if c[0] < n0] + [[c[0] + n0] + c[1:] for c in N['caballetes']] + [c for c in cab if c[0] >= n1]
for k in ('ext', 'isla', 'L', 'atras', 'paso'):   # 'vol' (rejilla del volumen de luz: lo/n) viene SIEMPRE de la cueva nueva: luz.png y cueva.glb van con ella (error v53.25: se conservaba el viejo y la luz salía desalineada)
    if k in O: R[k] = O[k]
json.dump(R, open(OUT, 'w'), separators=(',', ':'))
t = sum(R['paso'] / v for v in R['V']); ti = sum(R['paso'] / v for v in Vi)
print('unido:', len(R['P']), 'muestras ·', round(R['L'], 1), 'm ·', round(t, 1), 's · interior', round(ti, 1), 's · eventos', [(e['t'], round(e['a'], 1)) for e in ev])
