# Dragón chino de Holiday World (Blender)

Regenerar todo (bpy 5.3, sin interfaz, CPU): `python3 dragon.py todo` (o `segmento|cabeza|cresta|garra|cola`). Tarda ~2 min.
Salida: `packs/onride/holidayworld/dragon/dragon-{segmento,cabeza,cresta,garra,cola}.glb`.
Verificación con renders (Cycles CPU): `python3 render.py cabeza|cuerpo|conjunto|piezas|caras <prefijo_salida>`
(`caras` pinta de magenta las caras vistas por detrás para comprobar la orientación).

Se modela en coordenadas three.js (+Z delante, +Y arriba) y se convierte a Blender al crear la malla.
Materiales: PBR con color en el atributo de vértice `color` (AO horneada con Cycles y multiplicada dentro) más
normal map teselable (segmento, 256 px) o color+normal 1024 (cabeza). Todo con culling de caras traseras (`doubleSided:false`).

| GLB | malla(s) | notas |
|---|---|---|
| dragon-segmento | `segmento` | z de -0.5 a 0.5, radio máx. ~1.0. Escamas blancas (el motor las tiñe), vientre crema. Se conectan con el segmento vecino (puntas de la última fila pasan 0.06 del extremo). |
| dragon-cabeza | `craneo`, `mandibula`, `ojo_i`, `ojo_d`, vacíos `bigote_i`, `bigote_d` | origen en la nuca; `mandibula` tiene el pivote en la bisagra (0,-0.48,1.0): abrir = rotación +X. Los ojos usan el mismo material (amarillo por color de vértice): el motor puede darles un material emisivo por nombre. |
| dragon-cresta | `cresta` | base en y=0, z de -0.5 a 0.5, altura 1. |
| dragon-garra | `garra` | origen en la unión con el cuerpo; baja por -Y, dedos hacia +Z. Simétrica: para el lado contrario, escala x=-1 (con culling hay que voltear). |
| dragon-cola | `cola_punta` | empalme en el origen, penacho hacia -Z (~3 m). |

El color blanco/crema del segmento se multiplica por el tinte del motor: el vientre crema también se tiñe salvo que el shader lo excluya por saturación.
