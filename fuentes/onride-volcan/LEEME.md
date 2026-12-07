# OnRide · VULKAN (id «volcan») — cómo se generan los recursos

Hace falta Python 3 con numpy, scipy, scikit-image, fast-simplification y pillow, y Node con los paquetes `ktx2-encoder`, `pngjs` y `meshoptimizer` (npm).

1. `python3 ruta.py SALIDA` → `ruta_base.json`: el recorrido (632 m, 69 s). Puntos de control, una muestra cada 0,5 m con su marco y su velocidad, las cavernas (`CAVS`), el cráter y los eventos: salto, botes, derrumbe, descarrila y freno.
2. `python3 cueva.py SALIDA 0.45 300000` (unos 4 minutos y 6 GB de memoria) → `cueva.glb`, `luz.png` y `ruta.json`. La caverna es un campo de distancias en una rejilla de 0,45 m (galerías con suelo, gran sala, gruta, cascada, cráter, columnas, islas, el montón del derrumbe y estalactitas), pasado a malla, simplificado a 300 000 triángulos y partido en trozos por tramo de vía. La luz se hornea por vértice (lava, faroles, cristales, luna, un rebote y oclusión) y también en dos volúmenes de 2,4 m (`luz.png`) para la vagoneta, el atrezo y la niebla. `ruta.json` añade faroles, cristales, columnas, rocas, cascada, río, caballetes y ambiente.
   - Ojo: el suelo de las galerías se rellena después del ruido grande y el río de lava se excava al final. Al revés, el ruido abre fosos bajo la vía.
3. `python3 texturas.py CC0 SALIDA/tex_png` → por cada material, `nombre_1.png` (color + rugosidad) y `nombre_2.png` (normal XY + oclusión + relieve o metal), a partir de los mapas CC0 (ver `packs/onride/volcan/CREDITOS.md`).
4. `node ktx2.mjs SALIDA/tex_png SALIDA/tex` → KTX2 de 2K: `_1` en ETC1S y `_2` en UASTC con zstd.
5. `node atrezo.mjs CC0/modelos SALIDA/atrezo.glb` → farol, cristal del farol, pico, llanta, barriles y caja, simplificados.
6. Copiar a `packs/onride/volcan/`: `cueva.glb`, `luz.png`, `ruta.json`, `atrezo.glb` y `tex/`.

## La isla (exterior, desde la v41.5)

El interior conserva sus coordenadas: la vía de fuera termina en el origen del interior y entra por la boca (z = 23). Con Python hace falta además `opencv-python-headless`.

7. `python3 isla.py ISLA ISLA/mapa.png` → `isla.glb` (relieve en 24 trozos, con la sombra del sol y el cielo visible horneados por vértice, y la mezcla arena / roca / roca volcánica), `isla.json` (dónde va cada palmera, árbol, planta, roca, talla, antorcha y cabaña) y `ruta_ext.json` (439 m, 70 s). `mapa.png` es una vista de pájaro para comprobar.
8. `python3 tikis.py ISLA` → `tikis.glb`: tres tallas y la gran cara de roca, esculpidas con un campo de distancias.
9. `python3 -I texturas_isla.py CC0-TIKI ISLA/tex_png ISLA/cielo.jpg` → texturas de la isla y el cielo (la franja de arriba del HDRI, con curva de tonos).
10. `node ktx2.mjs ISLA/tex_png ISLA/tex` (la carpeta de salida tiene que existir).
11. `node isla-atrezo.mjs CC0-TIKI/modelos isla-atrezo.glb` → plantas, árbol (cada hoja pasa a ser un rectángulo con su recorte) y rocas, simplificados.
12. `python3 une.py SALIDA ISLA packs/onride/volcan/ruta.json` → une el recorrido de fuera con el de dentro (1070 m, 2 min 18 s) y desplaza los eventos del interior.
13. Copiar a `packs/onride/volcan/`: `isla.glb`, `tikis.glb`, `isla-atrezo.glb`, `cielo.jpg` y los KTX2 nuevos.

El exterior se dibuja con `borradores/onride-vulkan-isla.js`, que `onride-volcan.js` carga solo cuando `ruta.json` trae `isla`.

`lib/ktx2.js` es el KTX2Loader de three.js r149 empaquetado como script clásico (esbuild, formato IIFE, con `three` apuntando a `window.THREE`); `lib/basis/` es el transcodificador que acompaña a three.js.

Para ver un instante del viaje sin gafas: copia `_pv.html` a `borradores/`, sirve el repositorio desde la raíz y llama en la consola a `ir(t, giro, inclinacion)` con los segundos del viaje (la isla va de 0 a 70 y el interior de 70 a 138), o a `corre(t0, t1, n)`.

Los recursos CC0 en bruto no van en el repositorio: se bajan de Poly Haven y ambientCG con los enlaces de los créditos.
