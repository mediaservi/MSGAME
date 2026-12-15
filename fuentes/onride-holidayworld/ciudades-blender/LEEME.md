# Monumentos de las 9 ciudades del dragón (Blender, procedural)

GLB en `packs/onride/holidayworld/ciudades/<ciudad>-<nombre>.glb`. Tabla de colocación: `ciudades.json`.

## Regenerar
Requiere `pip install bpy numpy pillow` (bpy 5.x, sin interfaz, CPU).

```
cd fuentes/onride-holidayworld/ciudades-blender
python3 genera.py <hk|sy|tk|ld|ny|bc|db|md|rj|gen> [id ...]   # modela, hornea luz, exporta GLB, saca la hoja de contacto y actualiza ciudades.json
python3 resumen.py                                           # totales por ciudad en ciudades.json
```
Las hojas de contacto salen a `/mnt/project-files/holidayworld/dragon/blender/<ciudad>-hoja*.jpg` (3 vistas por monumento, con el color y el emisivo tal como los verá el motor; las caras al revés salen en magenta).

## Piezas
- `atlas.py`: atlas común 512 px (8x8 baldosas de 64): fachadas con ventanas encendidas (oficinas cálidas/frías/mezcla, piedra con arcos, cristal, pantallas LED, balcones), piedra, ladrillo, tejas, roca, metal, esfera de reloj y colores emisivos. Color neutro + emisivo aparte; genera `atlas_color.png` y `atlas_emis.png`.
- `cl.py`: biblioteca (ejes three.js y paso a Blender): `loft`, `block/box`, `wall4` (fachadas por trozos de baldosa), `lathe`, `tube/beam`, `surf` (superficies paramétricas), `terrain`, `piers/bands`; horneado de luz (AO + luz clave con sombra, trazado de rayos con BVH) en el color de vértice; material único (color de atlas x color de vértice + emisivo); exportación GLB.
- `genera.py`, `vista.py`, `resumen.py`: ejecución, vistas previas (Cycles CPU) y totales.
- `c_<ciudad>.py`: un archivo por ciudad con los monumentos (`MON`: id, nombre, posición local y escala respecto al real).

## Convenio
+Y arriba, 1 unidad = 1 m, origen en el centro de la base a nivel del suelo, frente hacia +Z. `pos` en `ciudades.json` = (x, z) local de la ciudad y `giro` (rad, eje Y) según `47-dragon.js`. Los monumentos muy altos se han reducido (campo `escala`) para que ninguno pase de ~135 m. `rueda` (London Eye, noria de Barcelona) es un nodo aparte con el pivote en el cubo: gira sobre Z. Un material y 1-2 mallas por archivo.
