# SHRINK RALLY · cómo se prueba y se regenera

- Camión: `fuentes/onride-vehiculos/shrinkrally.py` (bpy + lib.py). `python3 shrinkrally.py prev` saca vistas previas; `python3 shrinkrally.py 2048` hornea y exporta (~8 min); `empaqueta.sh shrinkrally` lo deja en packs/onride/vehiculos/shrinkrally/. Suelo en z = -2,1 (ojos a 2,1 m del camino), ruedas de 0,66 m, piezas móviles rueda0…3, muelle0…3, eje0/1.
- Motor: `borradores/onride-microcoaster.js` entra en «modo rally» cuando existe `ORMUNDOS.microcoaster.rally` (se activa con `?rally=1`); la lista de tramos, el camino (`camino`) y las zonas están en `borradores/onride-shrinkrally.js`.
- Pruebas: copiar `fuentes/onride-microcoaster/_pv.html` a `borradores/_pvmc.html` añadiendo `onride-vehiculos.js` y `onride-shrinkrally.js` (con `?rally=1`), y usar `fuentes/onride-microcoaster/foto.cjs`. No commitear el arnés.
