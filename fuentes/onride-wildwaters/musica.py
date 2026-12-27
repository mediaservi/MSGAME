#!/usr/bin/env python3
"""OnRide · WILD WATERS — escribe packs/onride/wildwaters/musica/musica.json con los tiempos del viaje.

Los tiempos salen del propio viaje: en la consola de borradores/_pv.html (o de onride.html con el viaje abierto) `M.tiempos()` los devuelve.
Si cambia RUTA en borradores/onride-wildwaters.js, copiar aquí los nuevos y volver a ejecutar:  python3 fuentes/onride-wildwaters/musica.py
Los audios los monta fuentes/onride-musica/monta.py (temas y ambientes) y salen de la biblioteca común (barca, loros, explosión: ver CREDITOS-MUSICA.md)."""
import json, os
T = {"rampa": 19.2, "rio": 20.4, "idolo": 40.9, "cocodrilos": 55.3, "cadena": 61.7, "cima": 88.3, "copas": 90.6, "rapidos": 104.2, "borde": 121.3, "caida": 125.7,
     "chapuzon": 128.6, "laguna": 130.2, "bahia": 142.5, "galeon": 147.9, "boca": 173, "tesoro": 183.1, "kraken": 194.9, "salida": 212.1, "velo": 215.2, "llegada": 225, "dur": 232.3}   # pasada 7 · cascada: la barca se asoma ~3 s al labio antes de caer (M.tiempos())
# p6 · los seis cañonazos ya NO van en la línea de tiempo: los dispara el decorado a la vez que el fogonazo (SN.canon / SN.bala / SN.plof, fx-canon-*, fx-silbido — el whizz grabado del banco desde el 27-12; antes fx-bala sintetizado —, fx-plof-*; fuentes/onride-wildwaters/sonido_fx.py)
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../packs/onride/wildwaters/musica')
amb = lambda f, dur, desde, hasta, vol, lazo=None: {"lazo": lazo or [0, dur], "f": f, "dur": dur, "desde": desde, "hasta": hasta, "vol": vol}
j = {
 "titulo": "WILD WATERS", "vol": .8, "manual": "tiempos de fuentes/onride-wildwaters/musica.py (monta.py no lo pisa)",
 "durante": {"lazo": [55.5795, 105.581], "f": "durante.m4a", "dur": 105.581, "t": "Wild Amazons", "a": "Luminewave"},
 "tramos": [{"lazo": [19.669, 73.7932], "f": "aventura.m4a", "dur": 73.7932, "en": T["laguna"], "t": "African Adventure", "a": "Mickeyscat"},
            {"lazo": [0, 92.63], "f": "pirata.m4a", "dur": 92.63, "en": T["boca"], "t": "Pirate", "a": "Alex_Besss", "o": "buzón FX"}],   # v48 · música de cueva pirata de Josep: de la boca a la salida (el final entra solo en dur − 21,8)
 "outro": {"f": "durante-outro.m4a", "dur": 21.7939, "t": "Wild Amazons", "a": "Luminewave"},
 "amb": [
  amb("amb-selva.m4a", 55.1534, 0, T["cadena"] + 4, .5),
  amb("amb-barca.m4a", 7.989, T["rio"], T["cadena"], .4),
  amb("amb-loros.m4a", 38.956, T["idolo"] - 14, T["cocodrilos"] + 4, .4),
  amb("amb-cadena.m4a", 28.0, T["cadena"] + .5, T["cima"] - 1, .45),
  amb("amb-jungla.m4a", 29.5384, T["cima"] - 4, T["rapidos"] + 3, .55),
  amb("amb-cascada.m4a", 38.1205, T["rapidos"], T["laguna"] + 9, .8),
  amb("amb-barca.m4a", 7.989, T["laguna"] + 2, T["salida"] - 1, .4),
  amb("amb-bosque.m4a", 55.5058, T["salida"] + 2, -3, .55),
  dict(amb("amb-gotas.m4a", 18.23, T["boca"] + 1, T["salida"], .7), o="buzón FX")],   # v48 · goteo de la gruta
 "fx": [{"f": "fx-loro-habla.m4a", "dur": 5.2, "en": 9.32, "vol": .6, "o": "la guacamaya del embarcadero habla al pasar la barca (tK(1,2) - 3,5 s; si cambia el tiempo de salida, ajustar aquí y en onride-wildwaters-escenas.js)"},
        {"f": "../../fx/fx-salida.m4a", "dur": 3.553, "en": 2.2, "vol": .5},
        {"f": "fx-animales.m4a", "dur": 42.7102, "en": T["rio"] + 3, "vol": .45}]
       + [{"f": "fx-risa-pirata.m4a", "dur": 2.83, "en": t, "vol": .55, "o": "buzón FX"} for t in (T["tesoro"] + .8, T["kraken"] + 2.5)]   # v48 · carcajada pirata en el tesoro y ante el kraken
       + [{"f": "../../fx/fx-frenos.m4a", "dur": 4.5, "en": -5.5, "vol": .5}, {"f": "../../fx/fx-llegada.m4a", "dur": 6.873, "en": -3, "vol": .5}],
 "creditos": "Pixabay (licencia de contenido de Pixabay)",
 "llegada": {"lazo": [55.5795, 105.581], "f": "durante.m4a", "dur": 105.581, "t": "Wild Amazons", "a": "Luminewave", "inicio": 0, "vol": .8}}
with open(os.path.join(D, 'musica.json'), 'w') as f: json.dump(j, f, ensure_ascii=False, indent=1)
print('musica.json escrito:', len(j['amb']), 'ambientes,', len(j['fx']), 'efectos')
