# OnRide · vehículos · cómo se generan

Cada vehículo es un guion de Blender (bpy 5.x, sin interfaz) que lo modela por código, le pone materiales PBR y lo funde todo en un atlas de 2048 px.

| Archivo | Qué es |
|---|---|
| `lib.py` | Biblioteca común: formas (cajas biseladas, tubos, tornos, lonas, cojines, remaches, rótulos, cañas de bambú, faroles, bogies), materiales `M(...)`, horneado `finalize(...)` y exportación `export(...)`. |
| `madmine.py`, `volcan.py`, `wildwaters.py`, `cybertrip.py`, `mevisky.py`, `holidayworld.py` | Un vehículo cada uno. |
| `empaqueta.sh`, `ktx2.mjs` | Copian el GLB al repo y pasan el atlas a KTX2 (npm `ktx2-encoder` y `pngjs`). |

## Pasos

1. `pip install bpy` y una carpeta de trabajo (en los guiones, `/home/user/veh`) con `cc0/` (texturas CC0 de Poly Haven a 1k, cada una en su carpeta, las tipografías en .ttf y un cielo `cielo.hdr` para las vistas previas) y `out/`.
2. `python3 madmine.py prev` saca vistas previas rápidas; `python3 madmine.py 2048` hornea y exporta (unos 8 minutos por vehículo en CPU): `out/<id>.glb` y `out/<id>_{color,normal,orm,emis}.png`.
3. `./empaqueta.sh <id>` deja `packs/onride/vehiculos/<id>/vehiculo.glb` y los cuatro `.ktx2` (color y normal en UASTC, ORM y emisivo en ETC1S).

## Convenio (lo comparten todos los viajes)

- Blender: x derecha, y adelante, z arriba. En three.js queda (x, z, −y). **El origen son los ojos de quien viaja.**
- Quien viaja va en x = +0,27 y Mevi en x = −0,27 (en CYBERTRIP, en el sidecar, x = −0,50). El eje del vehículo (x = 0) va sobre el eje de la vía.
- Vía en z = −1,25, raíles en x = ±0,55; suelo en −0,84, asiento hacia −0,71; barra en y = −0,43, z = −0,36.
- Mevi tiene los brazos cortos: `alza(...)` le pone un cojín alto sobre su asiento con un asidero en arco a su medida (en CYBERTRIP usa el asidero del sidecar y en MEVI SKY va de pie en una peana). El vacío `mevi` es donde apoya (altura del alza y posición de las caderas) y `agarre_mevi`, donde pone las manos.
- HOLIDAY WORLD no tiene vía ni ruedas: el caldero apoya en tres patas sobre un aro de hierro con runas moradas (base en z = −1,38; el suelo de la sala está en −1,45) y no exporta piezas `rueda*`.
- Las piezas que se mueven llevan el atributo de cara `part` y salen como mallas aparte con su pivote: `rueda0…3`, `barra`, `farol`, `llama0…3`, `timon`, `turbina`, `helice`, `ala`. Lo transparente se llama `cristal_*`.
- Los vacíos `ojo`, `mevi`, `agarre`, `agarre_mevi`, `foco_i` y `foco_d` marcan los puntos que usa `ORMUNDOS.vehiculo` (borradores/onride-vehiculos.js).
- El atlas da más superficie a lo que queda cerca de los ojos. El color lleva la luz de contacto ya multiplicada; ORM = oclusión, rugosidad y metal.
- Gálibo de VULKAN: techo dentro de ±0,75 de ancho y +0,60 sobre los ojos.

## v52.3 · MADMINE con dos filas

Josep (13-12): «en la vagoneta caben 2 filas de asientos pero has puesto solo 1 y van sentados muy atrás, de tal forma que la vista se tapa con el frontal vacío». El `vehiculo.glb` de `madmine` de la v52.3 sale de **`madmine-dosfilas.py`** (solo numpy y scipy): parte del GLB de la v52.2 y lo reordena sin volver a hornear (se reutilizan el atlas y las UV, así que los `.ktx2` no cambian):

- el frontal y el tren delantero se acercan 0,50 m a los ojos, y el frontal pierde su tablón alto (remate, asa interior y remaches bajan 19 cm): la vía se ve desde ~1,3 m;
- los costados traseros se estiran 0,35 m, el arcón trasero se quita y la segunda fila es copia del banco (cojines de la derecha, espejados, con su tabla de respaldo); el tren trasero viaja con la trasera;
- la primera fila, la barra, las bisagras, los ojos y los puntos `ojo`/`mevi`/`agarre`/`agarre_mevi` no cambian de sitio.

Los guiones `madmine.py` y `lib.py` siguen generando la vagoneta de una fila: para regenerar la de la v52.3 hay que pasar después `madmine-dosfilas.py` (o portar sus cambios al guion cuando se vuelvan a tener las texturas CC0). El gálibo de MADMINE pasa a `atras: 1.5` (la trasera llega a 1,42 m del asiento).
