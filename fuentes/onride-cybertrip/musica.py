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
chap = pasa('chapuzon.mp3', 'fx-chapuzon.m4a'); las = pasa('laser.mp3', 'fx-laser.m4a'); ooh = pasa('ooh.mp3', 'fx-ooh.m4a'); pop = pasa('pop.mp3', 'fx-pop.m4a')
with open(os.path.join(D, 'musica.json')) as f: j = json.load(f)
B = 'buzón FX'
j['manual'] = True
j['fx'] = [
 dict(f='fx-noticia.m4a', dur=10.392, en=.3, vol=.45, nota='megafonía de la terminal'),
 dict(f='fx-carga.m4a', dur=4.388, en=11.4, vol=.6, o=B, nota='carga del tubo de lanzamiento (sale en 15,6)'),
 dict(f='fx-whoosh.m4a', dur=1.757, en=15.6, vol=.7, o=B, nota='lanzamiento'),
 dict(ooh, en=43.4, vol=.5, nota='entras en el club'),
 dict(las, en=45.2, vol=.3, nota='láseres del club'), dict(pop, en=46.6, vol=.4, nota='confeti'), dict(las, en=48.4, vol=.3), dict(pop, en=49.6, vol=.4),
 dict(f='fx-carga.m4a', dur=4.388, en=49.2, vol=.45, o=B, nota='carga del segundo lanzamiento (sale del club en 53,5)'),
 dict(f='fx-whoosh.m4a', dur=1.757, en=53.4, vol=.7, o=B, nota='segundo lanzamiento'),
 dict(f='fx-whoosh.m4a', dur=1.757, en=82.3, vol=.45, o=B, nota='entra en el megabloque'),
 dict(f='fx-portal.m4a', dur=1.97, en=119.6, vol=.6, nota='entra en el portal'),
 dict(f='fx-whoosh.m4a', dur=1.757, en=126.5, vol=.7, o=B, nota='sale del ciberespacio'),
] + [dict(chap, en=t, vol=.5, nota='salta un tiburón') for t in (130.7, 133.3, 136.2, 138.9)] + [
 dict(f='../../fx/fx-frenos.m4a', dur=4.5, en=185.5, vol=.4, o=B),
 dict(f='../../fx/fx-llegada.m4a', dur=6.873, en=-4, vol=.5, o=B)]
j['amb'] = [dict(lazo=[0, 10.5], f='amb-gentio.m4a', dur=10.5, desde=42.6, hasta=54, vol=.42, nota='el club'),
            dict(lazo=[0, 10.5], f='amb-gentio.m4a', dur=10.5, desde=58, hasta=98, vol=.26, nota='plaza, megabloque y mercado')]
with open(os.path.join(D, 'musica.json'), 'w') as f: json.dump(j, f, ensure_ascii=False, indent=1)
print('ok', len(j['fx']), 'fx')
