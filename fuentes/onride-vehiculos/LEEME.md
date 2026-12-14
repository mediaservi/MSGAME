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

## v52.3 · VULKAN con dos filas

Mismo método con **`volcan-dosfilas.py`** (importa las utilidades de `madmine-dosfilas.py`; numpy y scipy): del `vehiculo.glb` de la v52.2 se quitan el arcón de carga (cocos, aro de cuerda, mata y su suelo de tablas), se alargan 0,30 m por detrás costados, suelo, guardabarros, techo y caballete (se estira el tramo z 0,50…1,00 y lo de atrás se desplaza; el tren trasero y las ruedas 2/3 avanzan 0,18 m) y la segunda fila es copia del banco 0,62 m detrás (cojines de la derecha espejados, respaldo, tapa y remates, con el alza y el asidero de Mevi a la izquierda). Primera fila, barra, ojos y puntos `ojo`/`mevi`/`agarre`/`agarre_mevi` no se tocan; se añaden los vacíos `agarre2` y `agarre_mevi2` (agarre en 2.ª fila, medido desde su ojo). Gálibo: ±0,92 m de ancho, +0,69 m sobre los ojos (+1,94 sobre el raíl), el vehículo llega a z = 1,49 (antes 1,19).

**Fila 2 (ORMUNDOS.fila / `?fila=2`)**: `ORMUNDOS.vehiculo(T, id, { fila: 2 })` o `ORMUNDOS.fila = 2` sientan a quien viaja y a Mevi en la 2.ª fila de los vehículos con `fila2` en `INFO` (madmine 0,66 m; volcan 0,62 m): el origen sigue siendo el ojo, así que todo el vehículo retrocede esa distancia (piezas, focos y llama del farol) y `ojo`/`mevi` no cambian. `ORMUNDOS.dosFilas` lista los vehículos que la tienen.

## v52.3 · dos filas en MEVI SKY y CYBERTRIP; WILD WATERS ya las tenía; HOLIDAY WORLD no las admite

Mismo método que MADMINE (numpy y scipy sobre el GLB, sin Blender; atlas y UV reutilizados, los `.ktx2` no cambian). Se parte del `vehiculo.glb` de la v52.2:

- **MEVI SKY** (`mevisky-dosfilas.py`): la bañera se alarga 0,80 m por detrás de los respaldos (tramo de ancho constante estirado, cola entera desplazada, con borda, franja y suelo); la segunda fila es copia de la primera 0,76 m más atrás; motor, bancada, hélice (nodo) y la mitad del tren trasero (0,40 m) viajan con la cola. Mástil, trapecio, ala, parabrisas y puntos `ojo`/`mevi`/`agarre` no se tocan.
- **CYBERTRIP** (`cybertrip-dosfilas.py`): el sidecar se alarga 0,66 m detrás de la butaca de Mevi (casco y neones) y lleva una segunda butaca con su arco, copia de la primera (sin el alza ni el asidero, que busca `onride-cybertrip.js`). La moto no se toca: no admite asiento de paquete (la rueda trasera con su carenado empieza a 0,55 m del respaldo).
- **WILD WATERS**: sin cambio. Fila delantera (viajero x = +0,27 y Mevi x = −0,27, ojos en la fila) y banco trasero.
- **HOLIDAY WORLD**: sin cambio. El caldero tiene suelo circular de 0,86 m de radio y tras los respaldos quedan solo 0,28 m hasta la pared; una segunda fila exigiría ovalarlo o agrandarlo (rompe la silueta, el aro de runas y el gálibo `lado: 1.25`).

## v52.6 · WILD WATERS: interior del casco, panel de proa y timón (Josep, 13-12)

Captura de Josep: interior del casco liso, rombos del panel pixelados y borde del panel flotando, timón pegado a la borda. **`wildwaters-casco.py`** (numpy, Pillow y scipy; sin Blender) parte del `vehiculo.glb` de la v50.7 y de sus tres atlas decodificados (`python3 wildwaters-casco.py <glb> <color.png> <orm.png> <normal.png> <salida>`; luego `ktx2.mjs` sobre `wildwaters_{color,normal,orm}.png`):

- El interior del casco (921 triángulos) se vuelve a desplegar anillo a anillo (u = largo, v = arco desde la borda; la parte bajo la cubierta, que no se ve, va comprimida) a 400 px/m (antes ~180) y se pinta en 2D: tablones de 10,8 cm con juntas a tope escalonadas, clavos, vetas y pintura turquesa descascarillada, con relieve en la normal y oclusión en el ORM.
- Seis cuadernas de madera por banda (z = -0,84 … 1,26) de la borda a la cubierta.
- El panel de proa se rehace: misma losa inclinada 12°, pero entra 2,5 cm en el casco por ambos lados (el borde ya no flota), con larguero de remate, zócalo y dos jambas de madera; la cara va en una isla nueva a 720 px/m con los rombos dibujados con antialiasing (4×).
- Timón y `timon_base`: x de -0,27 a -0,12 (el aro ya no roza la borda izquierda).
- Como el atlas estaba lleno, crece de 2048×2048 a **2048×2624** (todos los UV de las demás mallas se reescalan en v; `emis` es negro y no cambia). KTX2: 6,46 → 7,34 MB (+14 %).
- Sin tocar: `ojo`, `mevi`, `agarre`, `agarre_mevi`, alza, asientos, gálibo, `tapa_agua` (la crea el código) ni el aspecto del cartel.
