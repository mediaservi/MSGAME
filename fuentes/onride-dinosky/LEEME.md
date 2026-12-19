# DINO SKY · fuentes

Viaje de OnRide: vuelo de 132 s a lomos de un Pteranodon sobre el valle de los dinosaurios.

## Código del viaje (borradores/)
- `onride-dinosky.js`: núcleo (ruta, relieve, cielo, luz, reloj, carga de las partes).
- `onride-dinosky-mundo.js`: selva sembrada por celdas con niveles de detalle, río, Árbol Milenario.
- `onride-dinosky-lugares.js`: Gran Cascada, Gruta de Cristal, Volcán Sol, corral del T-Rex, estación del acantilado, partículas.
- `onride-dinosky-vida.js`: dinosaurios, montura, Mevi, bandada, sonido sintetizado.

## Modelos (packs/onride/dinosky/)
Todos propios, generados con los guiones de esta carpeta (superficies implícitas → malla → atlas → horneado de color, normales y ORM):

    python3 ptero.py 2048 26000      # → out/ptero.glb + out/ptero_{color,normal,orm}.png
    python3 brachio_l.py 512 2600    # versión de lejos

`dlib.py` y `dcomun.py` son la biblioteca común; `hojas.py` pinta el atlas de hojas (`tex/hojas.webp`).
Las texturas se pasan a KTX2 con `fuentes/onride-vehiculos/ktx2.mjs`: `node ktx2.mjs out <id> packs/onride/dinosky/<id>`.
Cada animal tiene versión de cerca y de lejos (`_l`); el T-Rex solo de cerca.

## Pruebas (pruebas/)
- `vuelo.html` + `fotos.mjs`: banco sin estación. `node fotos.mjs nombre '["ir(20,0,-.2)","libre(20,x,y,z,tx,ty,tz)"]' 960 540 ['?q=gafas']` deja `prev/nombre_<i>.jpg` con llamadas y triángulos. `hoja.py` monta la hoja de contactos.
- `real.cjs`: abre `borradores/onride.html`, monta el viaje con la estación y hace capturas mirando a los lados.
- Medidas y fotogramas con la estación: `fuentes/onride-rendimiento/medida-gafas.cjs --viaje=dinosky` y `fotogramas.cjs --viaje=dinosky --pies`.

## Rendimiento medido (19-12, página real, modo gafas)
14 de 16 puntos dentro de 150 llamadas / 500 000 triángulos (46–145 llamadas, 267–493 mil). La llegada a la estación se pasa un 4–8 % en triángulos (la gente del andén). No se ha medido en unas gafas reales.

## Pendiente
Música definitiva y voces, logo suelto para el arco de la estación, prueba en gafas, oír el sonido.
