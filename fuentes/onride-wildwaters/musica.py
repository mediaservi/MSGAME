#!/usr/bin/env python3
"""OnRide · WILD WATERS — escribe packs/onride/wildwaters/musica/musica.json con los tiempos del viaje.

Los tiempos salen del propio viaje: en la consola de borradores/_pv.html (o de onride.html con el viaje abierto) `M.tiempos()` los devuelve.
Si cambia RUTA en borradores/onride-wildwaters.js, copiar aquí los nuevos y volver a ejecutar:  python3 fuentes/onride-wildwaters/musica.py
Los audios los monta fuentes/onride-musica/monta.py (temas y ambientes) y salen de la biblioteca común (barca, loros, cañonazo: ver CREDITOS.md)."""
import json, os
T = {"rampa": 19.2, "rio": 20.4, "idolo": 40.9, "cocodrilos": 55.3, "cadena": 61.7, "cima": 87.4, "copas": 89.8, "rapidos": 103.3, "borde": 119.6, "caida": 122.5,
     "chapuzon": 128.3, "laguna": 130.7, "bahia": 142.5, "galeon": 147.9, "boca": 172.9, "tesoro": 183.0, "kraken": 194.8, "salida": 212.0, "velo": 215.1, "llegada": 224.9, "dur": 232.3}
CANON = [round(145.4 + d, 1) for d in (-1.0, .7, 2.3, 3.9, 5.5, 7.4)]   # tK(27,05) + los seis disparos del galeón (onride-wildwaters-escenas.js)
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../packs/onride/wildwaters/musica')
amb = lambda f, dur, desde, hasta, vol, lazo=None: {"lazo": lazo or [0, dur], "f": f, "dur": dur, "desde": desde, "hasta": hasta, "vol": vol}
j = {
 "titulo": "WILD WATERS", "vol": .8, "manual": "tiempos de fuentes/onride-wildwaters/musica.py (monta.py no lo pisa)",
 "durante": {"lazo": [55.5795, 105.581], "f": "durante.m4a", "dur": 105.581, "t": "Wild Amazons", "a": "Luminewave"},
 "tramos": [{"lazo": [19.669, 73.7932], "f": "aventura.m4a", "dur": 73.7932, "en": T["laguna"], "t": "African Adventure", "a": "Mickeyscat"}],
 "outro": {"f": "durante-outro.m4a", "dur": 21.7939, "t": "Wild Amazons", "a": "Luminewave"},
 "amb": [
  amb("amb-selva.m4a", 55.1534, 0, T["cadena"] + 4, .5),
  amb("amb-barca.m4a", 7.989, T["rio"], T["cadena"], .4),
  amb("amb-loros.m4a", 38.956, T["idolo"] - 14, T["cocodrilos"] + 4, .4),
  amb("../../fx/amb-cadena.m4a", 28.0, T["cadena"] + .5, T["cima"] - 1, .45),
  amb("amb-jungla.m4a", 29.5384, T["cima"] - 4, T["rapidos"] + 3, .55),
  amb("amb-cascada.m4a", 38.1205, T["rapidos"], T["laguna"] + 9, .8),
  amb("amb-barca.m4a", 7.989, T["laguna"] + 2, T["salida"] - 1, .4),
  amb("amb-bosque.m4a", 55.5058, T["salida"] + 2, None, .55)],
 "fx": [{"f": "../../fx/fx-salida.m4a", "dur": 3.553, "en": 2.2, "vol": .5},
        {"f": "fx-animales.m4a", "dur": 42.7102, "en": T["rio"] + 3, "vol": .45}]
       + [{"f": "fx-canonazo.m4a", "dur": 1.581, "en": t, "vol": .85} for t in CANON]
       + [{"f": "../../fx/fx-frenos.m4a", "dur": 4.5, "en": -5.5, "vol": .5}, {"f": "../../fx/fx-llegada.m4a", "dur": 6.873, "en": -3, "vol": .5}],
 "creditos": "Pixabay (licencia de contenido de Pixabay)"}
with open(os.path.join(D, 'musica.json'), 'w') as f: json.dump(j, f, ensure_ascii=False, indent=1)
print('musica.json escrito:', len(j['amb']), 'ambientes,', len(j['fx']), 'efectos')
