#!/usr/bin/env python3
"""CYBERTRIP · tiempos de la música y los efectos (v2 del recorrido). Uso: python3 fuentes/onride-cybertrip/musica.py
Pasa a AAC los efectos de la biblioteca común que usa el viaje y reescribe fx/amb de packs/onride/cybertrip/musica/musica.json.
Deja "manual": true para que fuentes/onride-musica/monta.py no lo pise. Los segundos salen de M.marcas() y de las etiquetas del recorrido
(node fuentes/onride-cybertrip/marcas.mjs): si cambian RUTA o VEL, hay que volver a ponerlos aquí."""
import json, os, subprocess
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(REPO, 'packs/onride/cybertrip/musica'); FX = os.path.join(REPO, 'packs/comun/fx')
def dur(f): return round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode()), 3)
def pasa(src, dst, filtro='loudnorm=I=-18:TP=-2'):
    o = os.path.join(D, dst)
    subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(FX, src), '-af', filtro, '-ac', '2', '-ar', '48000', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', o])
    return dict(f=dst, dur=dur(o))
chap = pasa('chapuzon.mp3', 'fx-chapuzon.m4a'); ooh = pasa('ooh.mp3', 'fx-ooh.m4a'); pop = pasa('pop.mp3', 'fx-pop.m4a')
with open(os.path.join(D, 'musica.json')) as f: j = json.load(f)
B = 'buzón FX'
LZ = dict(f='fx-laserzap.m4a', dur=1.51, o=B)   # v48 · láser del Buzón FX (el de la biblioteca común queda de respaldo)
lazo = lambda f, d, a, h, v, nota=None: dict(lazo=[0, d], f=f, dur=d, desde=a, hasta=h, vol=v, o=B, **({'nota': nota} if nota else {}))
j['manual'] = True
j['fx'] = [
 dict(f='fx-noticia.m4a', dur=10.392, en=.3, vol=.45, nota='megafonía de la terminal'),
 dict(f='fx-carga.m4a', dur=4.388, en=11.4, vol=.6, o=B, nota='carga del tubo de lanzamiento (sale en 15,6)'),
 dict(f='fx-whoosh.m4a', dur=1.757, en=15.6, vol=.7, o=B, nota='lanzamiento'),
 dict(ooh, en=39.0, vol=.5, nota='entras en el club'),
 dict(LZ, en=40.8, vol=.3, nota='láseres del club'), dict(pop, en=42.2, vol=.4, nota='confeti'), dict(LZ, en=44.0, vol=.3), dict(pop, en=45.2, vol=.4),
 dict(f='fx-carga.m4a', dur=4.388, en=44.8, vol=.45, o=B, nota='carga del segundo lanzamiento (sale del club en 53,5)'),
 dict(f='fx-whoosh.m4a', dur=1.757, en=49.0, vol=.7, o=B, nota='segundo lanzamiento'),
 dict(f='fx-whoosh.m4a', dur=1.757, en=72.7, vol=.45, o=B, nota='entra en el megabloque'),
 dict(f='fx-portal.m4a', dur=1.97, en=102.5, vol=.6, nota='entra en el portal'),
 dict(f='fx-whoosh.m4a', dur=1.757, en=108.1, vol=.7, o=B, nota='sale del ciberespacio'),
] + [dict(chap, en=t, vol=.5, nota='salta un tiburón') for t in (131.8, 134.4, 137.4, 140.0)] + [
 dict(f='../../fx/fx-frenos.m4a', dur=4.5, en=156.1, vol=.4, o=B),
 dict(f='../../fx/fx-llegada.m4a', dur=6.873, en=-4, vol=.5, o=B)]
j['amb'] = [lazo('amb-club.m4a', 28.57, 38.2, 49.6, .75, 'el club (Buzón FX)'),
            dict(lazo=[0, 10.5], f='amb-gentio.m4a', dur=10.5, desde=53.2, hasta=73.0, vol=.26, nota='plaza'),
            lazo('amb-recreativo.m4a', 28.0, 73.6, 80.4, .7, 'recreativos del megabloque'), lazo('amb-cocina.m4a', 39.15, 77.2, 86.0, .65, 'casa de comidas del mercado'),
            lazo('amb-ciudad.m4a', 57.0, 15.6, 38.6, .5, 'ciudad de noche'), lazo('amb-ciudad.m4a', 57.0, 49.6, 102.5, .45), lazo('amb-ciudad.m4a', 57.0, 108.5, 156.6, .5),
            lazo('amb-neon.m4a', 7.05, 21.4, 38.2, .4, 'zumbido de neón en la avenida'), lazo('amb-neon.m4a', 7.05, 50.6, 73.0, .35)]
with open(os.path.join(D, 'musica.json'), 'w') as f: json.dump(j, f, ensure_ascii=False, indent=1)
print('ok', len(j['fx']), 'fx')
