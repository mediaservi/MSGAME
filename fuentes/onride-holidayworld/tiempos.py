"""Pone en musica.json los segundos de cada cambio de tema a partir de las etiquetas del recorrido.
   Uso: python3 tiempos.py '{"pNavidad": 97.5, ...}'   (el JSON sale de la página de pruebas: ver LEEME, «tiempos»)
   En musica.json cada tramo/ambiente lleva «et» (o «etDesde»/«etHasta») con la etiqueta; aquí se rellenan «en», «desde» y «hasta»."""
import json, sys
T = json.loads(sys.argv[1]); F = __file__.rsplit('/', 3)[0] + '/packs/onride/holidayworld/musica/musica.json'
j = json.load(open(F))
for p in j.get('tramos', []) + j.get('fx', []):
    if 'et' in p: p['en'] = round(T[p['et']], 1)
for p in j.get('amb', []):
    if 'etDesde' in p: p['desde'] = round(T[p['etDesde']], 1)
    if 'etHasta' in p: p['hasta'] = round(T[p['etHasta']], 1)
open(F, 'w').write(json.dumps(j, ensure_ascii=False, indent=1) + '\n'); print('ok', F)
