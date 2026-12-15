# OnRide · VULKAN (id «volcan») — cómo se generan los recursos

Hace falta Python 3 con numpy, scipy, scikit-image, fast-simplification y pillow, y Node con los paquetes `ktx2-encoder`, `pngjs` y `meshoptimizer` (npm).

1. `python3 ruta.py SALIDA` → `ruta_base.json`: el recorrido del interior (804 m). Puntos de control, una muestra cada 0,5 m con su marco y su velocidad, las cavernas (`CAVS`), el cráter y los eventos: salto, botes, derrumbe, descarrila, explosion (el falso final) y lanza (el tubo de lava, que se corta en `SALE_Z`).
2. `python3 cueva.py SALIDA 0.45 300000` (unos 4 minutos y 6 GB de memoria) → `cueva.glb`, `luz.png` y `ruta.json`. La caverna es un campo de distancias en una rejilla de 0,45 m (galerías con suelo, gran sala, gruta, cascada, cráter, columnas, islas, el montón del derrumbe y estalactitas), pasado a malla, simplificado a 300 000 triángulos y partido en trozos por tramo de vía. La luz se hornea por vértice (lava, faroles, cristales, luna, un rebote y oclusión) y también en dos volúmenes de 2,4 m (`luz.png`) para la vagoneta, el atrezo y la niebla. `ruta.json` añade faroles, cristales, columnas, rocas, cascada, río, caballetes y ambiente.
   - Ojo: el suelo de las galerías se rellena después del ruido grande y el río de lava se excava al final. Al revés, el ruido abre fosos bajo la vía.
3. `python3 texturas.py CC0 SALIDA/tex_png` → por cada material, `nombre_1.png` (color + rugosidad) y `nombre_2.png` (normal XY + oclusión + relieve o metal), a partir de los mapas CC0 (ver `packs/onride/volcan/CREDITOS.md`).
4. `node ktx2.mjs SALIDA/tex_png SALIDA/tex` → KTX2 de 2K: `_1` en ETC1S y `_2` en UASTC con zstd.
5. `node atrezo.mjs CC0/modelos SALIDA/atrezo.glb` → farol, cristal del farol, pico, llanta, barriles y caja, simplificados.
6. Copiar a `packs/onride/volcan/`: `cueva.glb`, `luz.png`, `ruta.json`, `atrezo.glb` y `tex/`.

## La isla (exterior, desde la v41.5)

El interior conserva sus coordenadas: la vía de fuera termina en el origen del interior y entra por la boca (z = 23). Con Python hace falta además `opencv-python-headless`.

7. `python3 isla.py ISLA ISLA/mapa.png 90000 SALIDA/ruta_base.json` → `isla.glb` (relieve en 24 trozos, con la sombra del sol y el cielo visible horneados por vértice, y la mezcla arena / roca / roca volcánica), `isla.json` (dónde va cada palmera, árbol, planta, roca, talla, antorcha y cabaña) `ruta_ext.json` (439 m, 70 s) y, si se le pasa el `ruta_base.json` del interior, `ruta_fin.json`: el tramo final (`FIN`), de la salida del tubo de lava a la estación por la costa oeste y el pantalán del mar (700 m, 57 s); acaba en la primera muestra del recorrido, así que el circuito se cierra. Donde la vuelta va sobre el mar (`PANTALAN_Z`) no se rellena el relieve y `fin.postes` da los pilotes. `mapa.png` es una vista de pájaro para comprobar.
   Desde la v44.7 `isla.py` traza también la lava de fuera: `rios` (cauces a ±7,6 m de la vía, siempre cuesta abajo desde la cresta; allana el terreno a su paso, lo tiñe de roca volcánica y quita lo plantado), `coladas` (del borde del cráter, por la máxima pendiente) y `manantiales`. El motor monta encima la cinta de lava, los caballones de roca agrietada, la poza final y las rocas. No toca el recorrido: `ruta_ext.json` y `ruta_fin.json` salen idénticos.
8. `python3 tikis.py ISLA` → `tikis.glb`: tres tallas y la gran cara de roca, esculpidas con un campo de distancias.
   `python3 tiki_cartel.py ISLA` → `tiki-cartel.glb` (v48.3): los dos tótems altos del cartel (`tikiA`, `tikiB`, 40.000 triángulos cada uno, oclusión por vértice; dientes claros y fondo de la boca oscuro marcados al final del guion); se copia a `packs/onride/volcan/`. Los coloca `onride-vulkan-isla.js` (lista `TKC`: punto de la vía y altura), que les pone la madera, los ojos encendidos, la poza de lava y las antorchas.
   `python3 mascara.py ISLA` → `mascara.glb` (v43.1): las dos máscaras pintadas del capó del buggy (color por vértice, sin texturas); se copia a `packs/onride/volcan/`.
9. `python3 -I texturas_isla.py CC0-TIKI ISLA/tex_png ISLA/cielo.jpg` → texturas de la isla y el cielo (la franja de arriba del HDRI, con curva de tonos).
    `python3 atardecer.py cielo-dia.jpg packs/onride/volcan/cielo.jpg` (v44.7): el cielo del atardecer. Parte del cielo de día que saca el paso anterior (guardado aquí como `cielo-dia.jpg`), se queda con la forma de las nubes y lo repinta (morado arriba, naranja en el horizonte por el lado del sol, nubes oscuras con el vientre en brasa). El sol va en `SOL` de `isla.py` (bajo, unos 17°, al oeste): si se cambia, hay que volver a pasar `isla.py` (hornea las sombras) y este paso con la misma elevación.
10. `node ktx2.mjs ISLA/tex_png ISLA/tex` (la carpeta de salida tiene que existir).
11. `node isla-atrezo.mjs CC0-TIKI/modelos isla-atrezo.glb` → plantas, árbol (cada hoja pasa a ser un rectángulo con su recorte) y rocas, simplificados.
12. `python3 une.py SALIDA ISLA packs/onride/volcan/ruta.json` → une la isla, el interior y el tramo final (1943 m, 3 min 25 s; `R.ext.cierra` avisa de que el circuito es cerrado) y desplaza los eventos del interior. `R.ext` guarda dónde se entra (`s0`) y dónde se sale (`s1`).
13. Copiar a `packs/onride/volcan/`: `isla.glb`, `tikis.glb`, `isla-atrezo.glb`, `cielo.jpg` y los KTX2 nuevos.

El exterior se dibuja con `borradores/onride-vulkan-isla.js`, que `onride-volcan.js` carga solo cuando `ruta.json` trae `isla`. Ahí están también la estación (casa tiki, en la muestra 12), la vida (peces, aves, mariposas, cangrejos y murciélagos: geometría propia, colocados por tramo de vía) y las llamas; las bolas de fuego (`FGO`) y la textura de ruido (`tRuido`) están en `onride-volcan.js`.

`lib/ktx2.js` es el KTX2Loader de three.js r149 empaquetado como script clásico (esbuild, formato IIFE, con `three` apuntando a `window.THREE`); `lib/basis/` es el transcodificador que acompaña a three.js.

Para ver un instante del viaje sin gafas: copia `_pv.html` a `borradores/`, sirve el repositorio desde la raíz y llama en la consola a `ir(t, giro, inclinacion)` con los segundos del viaje (la isla va de 0 a 70, el interior de 70 a 147 y la vuelta de 147 a 205; `ir2` avanza segundo y medio antes de la foto, para ver las explosiones), o a `corre(t0, t1, n)`.

Los recursos CC0 en bruto no van en el repositorio: se bajan de Poly Haven y ambientCG con los enlaces de los créditos.

## Perfil del interior (v53.21)
`ruta.py` ahora remuestrea el interior a **1609 muestras fijas** (804,5 m de etiqueta) y escala la velocidad: así nada de lo que va por distancia fuera del interior (isla, pantalán, fauna, luau) se mueve. Para cambiar solo el interior de un `ruta.json` ya unido, sin la isla (que no está en el repositorio): `ruta.py` → `cueva.py` → `python3 une_interior.py <cueva>/ruta.json packs/onride/volcan/ruta.json <salida>` y copiar `cueva.glb`, `luz.png` y el `ruta.json` unido. Si cambia el número de muestras, el script se niega.

## Tubo final, rejilla y luces (v53.25)
- `ruta.py`: el tubo final da una vuelta hacia el oeste (x hasta -148) para subir a ≤~20° (antes 27°). `cueva.py`: rejilla `LO=[-158,-82,-248]` (si el tubo sale de la rejilla, la cueva queda vacía) y grietas de lava a pie de pared en galerías/gruta (`LE*7`).
- `une_interior.py` toma `vol` (lo/n del volumen de luz) de la cueva nueva: si se conserva el viejo, `luz.png` se lee desalineada (error de v53.25 detectado por QA).
- Comprobación rápida tras regenerar: `ruta.json['vol']['lo'][0]` debe ser -158 y `n[0]` = 108; el tubo (zona 7) debe quedar dentro del volumen.

## Prueba ejecutable (v53.27)
`python3 fuentes/onride-volcan/prueba_ruta.py .` comprueba sobre ruta.json: volumen de luz que cubre el interior, pendientes ≤21°, que el chirrido se dispara y la frecuencia de los baches. Correrla tras regenerar la cueva.

## Modo confort y viñeta (v53.27-28)
`?confort=1` (o prefers-reduced-motion) activa el modo confort; `?confort=0` lo apaga. Constantes: `SUSP` (baches), `CONF` (×.5 baches, ×.6 cabeceo/balanceo, viñeta base .4), viñeta base .12 en gafas + curvas/salto/sacudidas. La viñeta es una esfera negra que sigue la cabeza (op.cam) y se libera en quita().

## v53.29
`SOFT` (gafas o confort) suaviza el descarrilamiento (rampa 26 % del evento) y el salto (×.55). Mirada al núcleo de lava: `cab -= …` en s 645–715 de donde(). `VIN` agrupa las constantes de la viñeta.

## v53.30 · núcleo de lava y confort
- `NU` (onride-volcan.js, bloque «EL NÚCLEO DE LAVA»): domo de magma en (14, Lv, -122) con halo; comprobar con `prueba_ruta.py` que queda ≥8 m del borde de la vía.
- `soft()` = `CONF || XRON` (XRON se actualiza cada fotograma con `xr.isPresenting`); las constantes del modo suave están en `SOFTK` (salto .5, rampa descarrila .32, mirada .06).

## v53.33
- (v53.33, sustituido en v53.36) domo r14.
- Cifras de g (jueces R5, diferencias centrales a 0,1–0,2 s, sin cabeceo/balanceo): salto 1,0–1,25 g con suave (2,0–2,5 sin él); descarrila lateral 0,7–0,9 g con suave; los picos verticales residuales del final del descarrila se han reducido pero no se han vuelto a medir con gafas.

## v53.36 · núcleo de lava (definitivo)
- `NU = { x: 17, z: -120, rx: 10.5, h: 19, ext: 13 }` (onride-volcan.js, junto a `lamparas`): `ext` es el radio máximo real (perfil con ruido ×1,14 = 12,0 y costra 12,6). `prueba_ruta.py` lo lee y exige ≥8 m entre `ext` y el borde de la vía (hoy 13,3 m). Rodea una o dos columnas horneadas de la cueva (van de la lava al techo): se ve como magma alrededor de la columna.
- La cámara gira hacia el núcleo entre s 645 y 715 (`MIRA`, `SOFTK.gira` .5 / `giraS` .2) y la costra y los 7 bloques son una sola malla (`mc`, 0x070302).
- `DON.kurv` (antes `kurv` global): aceleración lateral con signo que `donde()` deja para la viñeta y el chirrido.
- Cifras de g (jueces R6, solo h y x, sin cabeceo/balanceo): salto 1,0 g (0,2 s) / 1,25 g (0,1 s) con suave; descarrila lateral 0,7–0,9 g; botes con suave 0,8–2,2 g según la ventana. Ningún dato con gafas.
