# OnRide · MADMINE: cómo se generan los recursos

El viaje son dos archivos de código y un paquete de recursos:

- `borradores/onride-madmine.js`: el motor (terreno, cielo, luz, vía, vagoneta, Mevi sentada, gálibo y sonido).
- `borradores/onride-madmine-escenas.js`: el decorado, los personajes y las historias. Se carga solo y recibe el `ctx` del motor.
- `packs/onride/madmine/`: `ruta.json`, `mina.glb`, `props.json`, `atrezo.glb` y `tex/`.

Hace falta Python 3.13 con numpy, scipy, scikit-image, trimesh, fast-simplification, pillow y bpy (Blender como módulo), y Node con `ktx2-encoder` y `pngjs`. `ruta.py` usa `catmull` de `fuentes/onride-volcan/ruta.py`.

Los modelos y las texturas de origen son CC0 (Poly Haven) y no van al repositorio: se descargan en una carpeta aparte con `modelos/<nombre>/` (glTF a 1k), `texturas/<nombre>/` (2k) y `cielos/`. La lista está en `packs/onride/madmine/CREDITOS.md`.

## Pasos

1. `python3 ruta.py <trabajo>` escribe `ruta.json`: una muestra cada 0,5 m con posición, marco y velocidad; la zona de cada muestra (0 cañón, 1 mina, 2 pozo, 3 caverna, 4 túnel y ascensor, 5 cañón de vuelta); los tramos sin vía (salto y ascensor) y los eventos (cadena, portal, gemas, derrumbe, salto, botes, pozo, caverna, tunel, freno, ascensor, salida, vuelta, giro y llegada). Si la vía no cambia de sitio, conserva la luz del asiento que añade el paso siguiente.
2. `python3 cueva.py <trabajo> 0.74` (unos 80 s) genera el terreno a partir de un campo de distancias: cañón, cerro, galerías, pozo, caverna, sala de máquinas y pozo del ascensor. Lo pasa por marching cubes, lo simplifica, hornea la luz en el color de vértice (r oclusión, g cielo visible, b caverna, a sol) y lo trocea (`e_*` exterior, `t_*` galerías cada 50 m, `c_*` caverna). Deja `mina_raw.glb` (el que se copia como `mina.glb`), `extra.json` y añade a `ruta.json` la luz del cielo y del sol en el asiento.
3. `python3 props.py <trabajo> <pack>` copia a `props.json` el suelo bajo la vía, el pozo y la sala.
4. `python3 texturas.py <cc0> <trabajo>/tex` empaqueta las texturas del terreno y de la obra: `<nombre>_1` color con la oclusión mezclada y `<nombre>_2` normal XY con la rugosidad en el azul. También prepara `cielo.jpg`.
5. `python3 atrezo.py <cc0> <trabajo>/atrezo.glb <trabajo>/tex` simplifica en Blender los modelos CC0, les quita cristales y llamas, y modela el topo minero por piezas (cuerpo, cabeza, gafas, casco, lámpara, brazos y pañuelo, cada una con su pivote) y el pico. Las texturas de cada modelo salen como `a_<nombre>_1` y `a_<nombre>_2`.
6. `python3 prepara_ktx.py <trabajo>/tex <trabajo>/png <pack>/tex` y después `node ktx2.mjs <trabajo>/png <pack>/tex` pasan todo a KTX2 (color en ETC1S, normales en UASTC). Tarda unos 20 minutos. Se quedan sin comprimir `cielo.jpg`, `geoda_emi.jpg` y las dos del banco de la vagoneta.
7. `python3 topo.py <trabajo>/topo.glb` modela el topo minero: piel de una pieza (elipsoides fundidos por vóxeles, alisados y reducidos a 7000 triángulos), color y pesos por vértice, esqueleto de 7 huesos y accesorios rígidos (cara, gafas, casco, lámpara, pañuelo, pico). Los topos de `atrezo.glb` ya no se usan.
8. Copiar al paquete `ruta.json`, `mina.glb`, `atrezo.glb` y `topo.glb`. `ruta.py` empalma el final con el principio (`cierra`).
9. v52.2 · el salto: `vuelo(R)` (al final de `ruta.py`) corta la vía en 13 m (418,5–431,0), baja la velocidad en la rampa y en lo alto del arco (V mínima 4 m/s: cámara lenta natural), la sube al caer y añade el evento `vuelo` {a: despegue, b: aterrizaje, rampa, hr, h}. No cambia la forma de la ruta: el hueco del terreno (`cueva.py`) sigue usando el evento `salto` original. El motor deriva de `vuelo` la rampa (raíl y traviesas elevados hasta 0,9 m), el arco (parábola en el tiempo, 3,5 m de altura), el cabeceo, el giro de la vista, el impacto y los FX; la duración total pasa de 145,9 a 147,5 s (la música va por nombres de evento, así que sigue sola).

10. v52.5 · la dinamita en cadena: `empuje(R)` (al final de `ruta.py`, tras `vuelo`) mantiene la vagoneta a 5,6 m/s desde el final de las gemas hasta el estallido y la EMPUJA (pico de 17,8 m/s en 2,5 m, luego 14,5-15 m/s). Añade el evento `empuje` {a: 331,8 (3,3 m tras el inicio del derrumbe: t(derrumbe)+0,55 s, donde suena `fx-dinamita`), b}. La duración total pasa de 147,5 a 150,0 s (+2,5 s); `musica.json` va por nombres de evento y sigue sola (los eventos posteriores al estallido se retrasan 2,5 s, como el resto de la ruta). Para aplicarlo sin regenerar la vía: `empuje(json.load(ruta.json))` y volver a escribir.

## Gálibo

Nada del decorado puede entrar en la caja que barre la vagoneta (`GALIBO` en el motor: 1,2 m a cada lado, de 0,2 m bajo el raíl a 2,9 m sobre él, 1,5 m por detrás (v52.3: la segunda fila alarga la vagoneta; antes 1,1 m) y 1,7 m por delante del asiento; en el salto, la caja sigue el arco).

- Al colocar cada pieza, las escenas llaman a `choca()` o `segLibre()` y la descartan si invade la caja. La consola dice cuántas se han descartado.
- `galibo.js` es la comprobación final: se evalúa en la página con el viaje cargado (expuesto como `M`) y recorre todos los triángulos del decorado y del terreno, con un punto cada 35 cm. Tiene que devolver `res: {}`. Hay que pasarla cada vez que cambie la vía, el terreno o una escena.
- `apoyos.js` (v52.65) comprueba que el raíl siempre apoya: el viaje apunta cada 3 m qué lo sostiene (`ORMUNDOS.madmine.apoyos`) y falla si hay un hueco de más de 6 m sin balasto, caballete o viga del pozo (salvo salto y ascensor). Pasarla junto con galibo.js.
- `galibo-corre.js` (v52.65) abre el viaje en un navegador sin pantalla y evalúa galibo.js (necesita playwright y el servidor en :8123). Las mallas que salen siempre (#112, #113 instanciada, #114, #487 instanciada: carro/vía del arnés) son la línea base de v52.64; lo que importa es que no aparezcan más ni suban sus cifras.
- Lo que se mueve (rocas del derrumbe, murciélagos, la criatura, el contrapeso) se comprueba en su propio código, a lo largo de todo su recorrido.

## Música

`packs/onride/madmine/musica/musica.json` va por nombres de evento de `ruta.json`. Si cambian los eventos o la duración, hay que revisarlo junto con `fuentes/onride-musica/monta.py`.
