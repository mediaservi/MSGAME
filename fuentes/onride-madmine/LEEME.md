# OnRide · MADMINE: cómo se generan los recursos

Hace falta Python 3.13 con numpy, scipy, scikit-image, trimesh, fast-simplification y pillow. Se apoya en `fuentes/onride-volcan/` (catmull de `ruta.py` y ruido de `texturas.py`).

1. `ruta.py` genera `ruta.json`. Contiene:
   - los puntos de control;
   - una muestra cada 0,5 m, con su marco y su velocidad;
   - la zona de cada muestra: 0 cañón, 1 mina, 2 pozo, 3 caverna;
   - los eventos: cadena, portal, gemas, derrumbe, salto, botes, pozo, caverna y freno.
2. `texturas.py` genera `tex/` con arenisca, mina y geoda (color, normal, rugosidad y emisión), que se repiten sin costuras.
3. `cueva.py` genera `mina_raw.glb`. Es un solo campo de distancias: terreno del cañón (paredes en terrazas y agujas) + cerro + galerías + pozo + caverna. Después pasa por marching cubes, se simplifica y se hornea la oclusión. El color de vértice guarda: r = oclusión, g = cielo abierto, b = caverna. También deja `campo.npy` y `extra.json` (el suelo bajo la vía).
4. `props.py` genera `props.json`, con el atrezo colocado sobre la roca real: gemas, faroles, marcos (los del derrumbe caen), cristales gigantes, setas y estalactitas.
5. Copiar a `packs/onride/madmine/`: `mina.glb`, `ruta.json` (redondeado), `props.json` y `tex/` (las texturas de madera y hierro de la vía son las de `fuentes/onride-volcan/texturas.py`).
