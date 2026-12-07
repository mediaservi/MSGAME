# MADMINE v2 · props.json: lo que el motor necesita saber del terreno (lo calcula cueva.py y lo deja en extra.json).
# Uso: python3 props.py <carpeta de trabajo> <packs/onride/madmine>
import json, sys
D, SAL = sys.argv[1], sys.argv[2]
e = json.load(open(f'{D}/extra.json'))
json.dump({k: e[k] for k in ('suelo', 'pozo', 'sala')}, open(f'{SAL}/props.json', 'w'), separators=(',', ':'))
