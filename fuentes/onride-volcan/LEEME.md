# OnRide · VOLCÁN — cómo se generan los recursos

Todo se rehace con Python 3.13 y los paquetes numpy, scipy, scikit-image, trimesh, fast-simplification y pillow (bpy 5.3 es opcional).

1. `ruta.py` → `ruta.json`: el recorrido. Lleva los puntos de control, una muestra cada 0,5 m con su marco, la velocidad y los eventos (salto, botes, descarrila y freno). La gran sala es un elipsoide en `HALL`.
2. `texturas.py` → `tex/*.jpg`: texturas propias de 2K que se repiten sin costuras. Son roca (color, normal, rugosidad y emisión), lava, madera y hierro.
3. `cueva.py` → `cueva_raw.glb`: la caverna. Se construye con un campo de distancias (túnel alrededor de la vía + sala + andenes + ruido), marching cubes, simplificación y AO por el propio campo. El color de vértice guarda tres datos: r = oclusión, g = calor de la lava y b = altura.
4. Copiar a `packs/onride/volcan/`: `cueva.glb`, `ruta.json` (redondeado) y `tex/`.

Para ver el viaje en el escritorio sin gafas, copia `_pv.html` a `borradores/` y sírvelo desde la raíz del repositorio. Luego, en la consola, llama a `ver(t)` con los segundos del viaje.

Recursos CC0 descargados (Poly Haven y ambientCG, con su CREDITOS.txt): están en el Mac, en ~/Desktop/onride/volcan-cc0/, pendientes de subir.
