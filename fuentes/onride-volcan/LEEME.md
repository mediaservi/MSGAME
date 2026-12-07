# OnRide · VULKAN (id «volcan») — cómo se generan los recursos

Hace falta Python 3 con numpy, scipy, scikit-image, fast-simplification y pillow, y Node con los paquetes `ktx2-encoder`, `pngjs` y `meshoptimizer` (npm).

1. `python3 ruta.py SALIDA` → `ruta_base.json`: el recorrido (632 m, 69 s). Puntos de control, una muestra cada 0,5 m con su marco y su velocidad, las cavernas (`CAVS`), el cráter y los eventos: salto, botes, derrumbe, descarrila y freno.
2. `python3 cueva.py SALIDA 0.45 300000` (unos 4 minutos y 6 GB de memoria) → `cueva.glb`, `luz.png` y `ruta.json`. La caverna es un campo de distancias en una rejilla de 0,45 m (galerías con suelo, gran sala, gruta, cascada, cráter, columnas, islas, el montón del derrumbe y estalactitas), pasado a malla, simplificado a 300 000 triángulos y partido en trozos por tramo de vía. La luz se hornea por vértice (lava, faroles, cristales, luna, un rebote y oclusión) y también en dos volúmenes de 2,4 m (`luz.png`) para la vagoneta, el atrezo y la niebla. `ruta.json` añade faroles, cristales, columnas, rocas, cascada, río, caballetes y ambiente.
   - Ojo: el suelo de las galerías se rellena después del ruido grande y el río de lava se excava al final. Al revés, el ruido abre fosos bajo la vía.
3. `python3 texturas.py CC0 SALIDA/tex_png` → por cada material, `nombre_1.png` (color + rugosidad) y `nombre_2.png` (normal XY + oclusión + relieve o metal), a partir de los mapas CC0 (ver `packs/onride/volcan/CREDITOS.md`).
4. `node ktx2.mjs SALIDA/tex_png SALIDA/tex` → KTX2 de 2K: `_1` en ETC1S y `_2` en UASTC con zstd.
5. `node atrezo.mjs CC0/modelos SALIDA/atrezo.glb` → farol, cristal del farol, pico, llanta, barriles y caja, simplificados.
6. Copiar a `packs/onride/volcan/`: `cueva.glb`, `luz.png`, `ruta.json`, `atrezo.glb` y `tex/`.

`lib/ktx2.js` es el KTX2Loader de three.js r149 empaquetado como script clásico (esbuild, formato IIFE, con `three` apuntando a `window.THREE`); `lib/basis/` es el transcodificador que acompaña a three.js.

Para ver un instante del viaje sin gafas: copia `_pv.html` a `borradores/`, sirve el repositorio desde la raíz y llama en la consola a `ir(t, giro, inclinacion)` con los segundos del viaje, o a `corre(t0, t1, n)`.

Los recursos CC0 en bruto no van en el repositorio: se bajan de Poly Haven y ambientCG con los enlaces de los créditos.
