# MEVILAND · modelos Blender

Guiones de bpy 5.x (`pip install bpy`) que modelan por código, con bisel, juntas y materiales PBR, los objetos de las salas y los exportan a GLB (`packs/modelos/meviland-*.glb`).

- `comun.py`: materiales `pm()`, booleanos, exportación y vistas previas (usa `../onride-vehiculos/lib.py`).
- `lavadora.py` → `meviland-lavadora.glb` (ojo de buey abierto, tambor perforado, mandos). Vacíos `centro`, `fondo`, `borde` que lee la sala.
- `nevera.py` → `meviland-nevera.glb` (interior con baldas, cajones, botellas, carámbanos).
- `estrella.py` → `meviland-estrella3d.glb` (objetivo de la Montaña Rusa Estelar).

Uso: `cd fuentes/meviland-modelos && MEV_OUT=/ruta/salida/ python3 lavadora.py [prev]` (con `prev` saca vistas previas). Copiar el GLB a `packs/modelos/` y añadirlo a la carga de `meviland-motor.js`. Los metales sin mapa de entorno se ven negros: usar metal ≤ 0,3.
