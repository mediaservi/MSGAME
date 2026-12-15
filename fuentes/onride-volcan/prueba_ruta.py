#!/usr/bin/env python3
# VULKAN · prueba EJECUTABLE de la ruta (v53.27): comprueba números reales sobre packs/onride/volcan/ruta.json, no solo texto del código.
# Uso: python3 fuentes/onride-volcan/prueba_ruta.py [raíz del repo]   → sale con código 1 si algo falla.
import json, math, re, sys, os
raiz = sys.argv[1] if len(sys.argv) > 1 else '.'
R = json.load(open(os.path.join(raiz, 'packs/onride/volcan/ruta.json')))
js = open(os.path.join(raiz, 'borradores/onride-volcan.js'), encoding='utf-8').read()
P, F, V, Z, paso = R['P'], R['F'], R['V'], R['zona'], R['paso']
n = len(P); fallos = []
def ok(c, msg):
    print(('  OK  ' if c else '  MAL ') + msg)
    if not c: fallos.append(msg)
# 1) el volumen de luz cubre todo el recorrido (si no, la luz sale desalineada o la cueva vacía)
vol = R['vol']; lo, nn, ps = vol['lo'], vol['n'], vol['paso']
hi = [lo[k] + nn[k] * ps for k in range(3)]
n0, n1 = R['ext']['n'], R['ext']['n1']
fuera = [i for i in range(n0, n1) if not all(lo[k] <= P[i][k] <= hi[k] for k in (0, 2))]
ok(not fuera, 'el interior queda dentro del volumen de luz (%d muestras fuera; lo=%s n=%s)' % (len(fuera), lo, nn))
# 2) pendientes (ventana de 4 muestras)
def pend(i): a, b = P[i], P[i + 4]; return abs(math.degrees(math.atan((b[1] - a[1]) / (math.hypot(b[0] - a[0], b[2] - a[2]) + 1e-9))))
mi = max(pend(i) for i in range(n0, n1 - 4)); ok(mi <= 21.0, 'pendiente máxima del interior %.1f° ≤ 21°' % mi)
mt = max([pend(i) for i in range(n0, n1 - 4) if Z[i] == 7] or [0]); ok(mt <= 21.0, 'pendiente máxima del tubo final %.1f° ≤ 21°' % mt)
# 3) el chirrido de las ruedas se dispara de verdad (mismo cálculo que donde())
k = float(re.search(r'kChir:\s*([0-9.]+)', js).group(1)); disp = 0
for i in range(n - 4):
    a, b = F[i], F[i + 4]; yr = (a[0] * b[2] - a[2] * b[0]) / (4 * paso + 1e-6)
    if abs(yr * V[i]) > k and V[i] > 5: disp += 1
ok(disp * paso > 20, 'el chirrido (umbral %.2f) se dispara en %.0f m de recorrido (>20 m)' % (k, disp * paso))
# 4) frecuencia de los baches a la velocidad máxima
w = float(re.search(r'w:\s*([0-9.]+)', js[js.index('const SUSP'):]).group(1)); f = w * max(V) / (2 * math.pi)
ok(f <= 2.2, 'baches a v=%.1f m/s: %.1f Hz ≤ 2,2 Hz (w=%.2f rad/m)' % (max(V), f, w))
# 5) tiempos: duración total razonable y eventos dentro del recorrido
t = sum(paso / v for v in V); ok(190 <= t <= 215, 'duración total %.1f s' % t)
ev = [e['a'] for e in R['ev']]
ok(all(0 <= e <= R['L'] for e in ev), 'eventos dentro del recorrido')
# 6) confort y núcleo de lava (estático sobre el código): suavizado solo con gafas reales y domo lejos de la vía
ok('const soft = () => CONF || XRON' in js and 'navigator.xr' not in js[js.index('const soft'):js.index('const soft') + 400], 'soft() usa XRON (gafas reales), no navigator.xr')
m = re.search(r'const NU = \{ x: (-?[0-9.]+), z: (-?[0-9.]+), rx: ([0-9.]+), h: ([0-9.]+), ext: ([0-9.]+) \}', js)
if m:
    nx, nz, nrx, nh, ext = [float(m.group(i)) for i in range(1, 6)]
    ok(nrx * 1.14 <= ext and nrx * .97 + 2.4 <= ext, 'ext=%.1f cubre el perfil con ruido (×1,14 = %.1f) y la costra (%.1f)' % (ext, nrx * 1.14, nrx * .97 + 2.4))
    dm = min(math.hypot(P[i][0] - nx, P[i][2] - nz) for i in range(n0, n1)) - ext
    ok(dm >= 8, 'el domo (radio real %.1f m) queda a %.1f m del borde de la vía (≥8 m)' % (ext, dm))
    cm = min(math.hypot(c[0] - nx, c[1] - nz) - c[2] - ext for c in R['columnas'] if c[1] > -125)
    print('  (info) separación a la columna horneada más próxima: %.1f m (negativa = el domo la rodea; las columnas van de la lava al techo)' % cm)
else: ok(False, 'no se encuentra el domo NU')
print('RESULTADO:', 'TODO OK' if not fallos else '%d FALLOS' % len(fallos)); sys.exit(1 if fallos else 0)
