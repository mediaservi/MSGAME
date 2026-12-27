# MSGAME

Juegos de fiesta sencillos y clásicos para una pantalla o una sala inmersiva, con el móvil como mando.

**Web:** https://msgame.mediaservi.com · **Versión actual:** v53.88 · **Licencia:** [GPL-3.0](LICENSE)

## Funciones
- Videoclub en 3D como menú: eliges un cartucho de la estantería y juegas.
- Hasta 4 jugadores con el móvil como mando (sin instalar nada), o con ratón, teclado, pantalla táctil, mando de la tele, la mano o el cuerpo ante la cámara.
- Gafas de realidad virtual (WebXR): cualquier juego en una pantalla gigante dentro de las gafas, jugando con el mando o las manos.
- Salas inmersivas: cada pantalla en su monitor, mezcla de bordes, corrección y mapeo.
- Más de veinte juegos y concursos; las fichas, con sus créditos, están más abajo.
- Funciona sin conexión («modo feria») e instalable (PWA) · español, inglés y catalán.

## Cambios de la versión actual (v53.88)
- HOLIDAY WORLD · rediseño parcial, solo en beta: sin rótulos duplicados en el hall, textos v2 de las fiestas, túneles de piedra y menos triángulos en pantalla plana (detalle en el CHANGELOG).
- (anterior v53.84)
- Créditos · el «coworker» pasa a decir «diferentes IAs o Superinteligencias» en todos los juegos (es/en/ca), README y fichas; sello nuevo «IAs + MEDIASERVI» (logos/sello-ias.png/svg) y cinta BITIAS en la sala.
- (anterior v53.83)
- VULKAN · correcciones de memoria y cueva, solo en beta (nota real 40/100, no terminado): libera mipmaps al cerrar, debug solo con ?vdebug=1, ménsulas finas sin tirantes, cueva más clara, buggy decimado a 2,6 MB.
- (anterior v53.82)
- MEVILAND · sexta tanda de pulido (sigue en curso): las fichas de la Sopa de Letras ya no se hunden en el caldo (se veían cortadas por la mitad); la pantalla final deja ver la escena (la bola de nieve con sus fuegos ya no queda tapada por un velo casi opaco).
- (anterior v53.81)
- MEVILAND · quinta tanda de pulido (sigue en curso): Biblioteca convertida en sala de torre cerrada con estanterías altas, tapices y lámpara de velas; Río de Chocolate con brillo líquido y caramelos en tres carriles que ya no se cruzan; Cueva de Cristales con prismas tallados, roca con relieve, estalagmitas y guijarros; castillo de la plaza con cornisas, zócalo y almenas biseladas, y fuente con chorros; feria de las salas con valla de lona, casetas y carpas; guirnaldas y fuegos en la Montaña (antes no llegaban a encenderse); estrella pequeña en el capó del coche; estrellas que encogen al pasar junto a la cámara; reyes visibles en el palco; ficha de color junto a la barra de progreso y Mevi entera en la Lavadora. Pendiente: arte de la sopa y de los finales, y comprobación en móvil vertical, gafas y mando.
- MEVILAND · v53.80 (anterior) · cuarta tanda de pulido (sigue en curso): caramelos del Río de Chocolate medio hundidos y con su onda; toldo del carrusel de lona con caída curva y faldón de festones; columnillas torneadas con sombra en los túneles; suelo de Fantasía sin costura; fuegos artificiales de colores sin destello blanco. Pendiente: arte de varias salas y comprobación en móvil vertical, gafas y mando.
- MEVILAND · v53.79 (anterior) · tercera tanda de pulido (sigue en curso): noria nueva en la Feria y en la montaña rusa (dos aros, radios hasta el aro, cabinas redondas con techo, bombillas y caballetes con zapata); cipreses de jardín en macetones de piedra en la plaza; pilastras de piedra con basa y capitel en los túneles; roca de la Cueva de los Cristales con estratos, grietas y vetas; fuegos artificiales con estela limpia; traviesas de la montaña rusa apoyadas en la viga y capó del coche con franja y salpicadero; copa final más grande. Pendiente: arte de varias salas y comprobación en móvil vertical, gafas y mando.
- MEVILAND · v53.78 (anterior) · segunda tanda de pulido (sigue en curso): puertas de Nonsense rehechas como neveras retro esmaltadas de colores, con dos hojas, tiradores cromados, placa e imanes de letras; en la montaña rusa la vista va fija al coche (centrada y a nivel) y gira menos al mirar a los lados; dianas del tiro que se levantan en su sitio sin solaparse; postes del carrusel hasta el toldo; baldas de cristal visibles en la nevera; estalactitas unidas a la bóveda; almenas con sillares y bombillas de túnel con volumen; letras de la sopa más bajas, siempre dentro de la olla. Pendiente: arte de varias salas y comprobación en móvil vertical, gafas y mando.
- MEVILAND · v53.77 (anterior) · versión intermedia de pulido (sigue en curso): montaña rusa con coche nuevo alineado con la vía, vía de acero continua con soportes apoyados y cámara desde el asiento; relojes de pared completos y bien colocados en el pasillo y los muros de Nonsense (uno por hueco); torres redondas con tejado de pizarra; río de chocolate marrón; nevera sin objetos flotando; galletas con volumen; carrusel con suelo y eje nuevos; copa final sobre pedestal; letras de la sopa siempre dentro de la olla; marcador con fondo; créditos en el idioma elegido. Pendiente: arte de varias salas (cristales, sopa, fachadas de Nonsense) y comprobación en móvil vertical, gafas y mando.
- VULKAN (BETA) · v53.73 · la mancha negra junto al núcleo de lava era un HUECO sin caras en la malla horneada de la cueva (los rayos no impactan; con la cueva anulada se ve la forma del agujero): se rellena con una cúpula de roca oscura y cálida (radio 100 m, centrada en el domo, más caliente abajo por la lava) que solo se dibuja con la cámara a menos de 85 m (s 448–604 y 645–809 según `ruta.json`; solo rellena píxeles vacíos); el exterior no cambia. Sin coste apreciable: 1 llamada, ≈700 triángulos.
- VULKAN (BETA) · v53.72 (anterior) · micro-pase de la ronda 15: docs con el g de los botes recalculado (≈0,75 g, estimación 3,7 g × `SOFTK.botes` .2) y reglas VK-F1..F21; costra del domo en marrón oscuro cálido (antes salía grisácea) y bloques con menos facetas. La mancha negra de la cueva quedó pendiente en esta versión y se resuelve en v53.73.
- VULKAN (BETA) · v53.71 (anterior) · último pase de la ronda 14: quitado un pilar horneado que parecía una hoja flotando sobre la lava; arreglado el anillo de costra del domo (se deformaba desde el origen del mundo y salía una falda de pinchos grises); piedras de las antorchas con volumen y sombreado; bloques de lava con relieve suave y más hundidos; LEEME con `botes .2` y reglas VK-F1..F21.
- VULKAN (BETA) · v53.70 (anterior) · micro-pase de la ronda 13: cada antorcha de la isla lleva piedras y tierra en la base (el palo ya no parece suelto contra el talud), cabeceo del salto atenuado en gafas (`SOFTK.salto`), piedras `gP` de la isla suaves, `prueba_luau.js` rechaza `%00` y usa 127.0.0.1, `console.log` del decorado solo con `ORVULKAN_DEBUG`.
- VULKAN (BETA) · v53.69 · pase de la ronda 12: rocas de lava de la isla y cimientos pasan de icosaedros sin índice (caras planas) a esferas indexadas con normales suaves; domo y costra con culling; confort VR en `SOFTK.sala` y viñeta con balanceo más proporcionada (`bal*3`); cifras de triángulos corregidas (≈26 k); el «sin BETA» del v52.0 queda como histórico.
- Monitor del Home · clips al día (BETA): regrabados con el juego actual los clips que habían quedado obsoletos: CITY RUNNER (corredora riggada y ciudad 3D, antes la versión primera low poly), DUSTY RUN (rally 3D actual), BALLHOP y BASKET (recreativas nuevas), LUCKY DUCK (antes PATOPESCA), VULKAN y WILD WATERS (vehículo actual, a mitad de recorrido, con la barra y la pegatina BETA). 512×384, 20 fps, 7 s, sin audio. Pendientes de regrabar (el aviso los lista): MEVILAND y HOLIDAY WORLD.
- AVISO de clips desfasados: `tools/clips/clips.json` guarda, por clip, sus fuentes visuales, su rev y el sello (versión + huella) con que se grabó; `node tools/clips/clips.mjs comprobar` lista los desfasados (huella cambiada, rev subida con `subir`, sin sello o muy antiguo) y la puerta `antes-de-publicar.sh` lo muestra en el paso 1c sin bloquear. Grabadores con reloj virtual a 20 fps: `tools/clips/grabar.mjs` (juegos) y `tools/clips/viaje.mjs` (viajes OnRide); hoja lado a lado con `tools/clips/hoja.sh`. Norma en fuentes/regresion/LEEME.md.
- VULKAN (BETA) · v53.67 · arreglos de la ronda 11: costra y bloques del domo con esferas indexadas (normales suaves), detalle fino y sombreado horneado (≈26 k triángulos, 2 llamadas; la costra va sin índice y con MeshBasic); fragmento triangular suelto de la malla de la cueva (s10012) eliminado; palos de antorcha hundidos 0,8 m; confort VR: peralte de las salas y sacudida a la mitad con gafas/confort y la viñeta cuenta balanceo y cabeceo; cifras de g del LEEME marcadas como estimaciones; `prueba_luau.js` solo escucha en 127.0.0.1 y exige ≥ 8 cm; reglas VK-F14…F18 y VK-F12 fija `JOIN.L` 15.
- VULKAN (BETA) · v53.65 · empalme interior→exterior repartido en 15 m (antes 8 m): menos giro de cámara en el corte de ruta.
- VULKAN (BETA) · v53.64 · traviesas de la cueva un 45 % más claras (se veían como losas negras planas en primer plano; ahora se lee la veta de la madera).
- VULKAN (BETA) · v53.63 · `DON.kurv` (yaw·V, rad/s) ya no cruza el empalme interior→exterior (daba un pico falso que disparaba viñeta, chirrido y balanceo).
- VULKAN (BETA) · v53.62 · el ukelelista y el percusionista de la estación y la playa ya NO atraviesan el instrumento con el brazo: instrumento más bajo y a la izquierda, mano y codo recolocados; prueba automática `fuentes/onride-volcan/prueba_luau.js` (distancia antebrazo/brazo/mano a la superficie del instrumento en 24 instantes del ciclo, exige ≥ 8 cm de antebrazo).
- VULKAN (BETA · histórico, la cifra de triángulos quedó superada por ≈26 k en v53.66) · v53.60 · norma de calidad Blender: el domo de lava pasa de 40×16 a 96×40 con tres octavas de ruido y UV equidistantes (sin vetas estiradas), la costra y los 7 bloques ganan relieve (icosaedros subdivididos, anillo 16×64), normales suaves y color por vértice (roca oscura, grietas incandescentes y resplandor hacia el domo). ≈13 k triángulos en 2 mallas (antes ≈2 k). Sin medir fps en gafas.
- MEVILAND (BETA) · estrellas de la montaña un 40 % mayores con halo, Mevi más hacia dentro de la pantalla y cueva de cristales con charcos de luz de colores.
- Sala 3D: siete voces de Mevi regrabadas y subtítulo catalán de MADMINE.
- HOLIDAY WORLD (BETA): dragón de Fin de Año sobre nueve ciudades.
- WILD WATERS: Gran Cascada épica de 48 m (herradura, cortina con volumen, bruma, arcoíris y chapuzón; tiempos y música recalculados)
- WILD WATERS: una serpiente estelar, primera fila más adelante, calavera de ZOMBIELAND, operador nuevo visible y oro liso
- WILD WATERS: cañonazos con fogonazo, humo, splash y audio propio; física de vegetación, nenúfares y V de proa
- OnRide: encargado nuevo en la estación y tres personas más en la cola
- WILD WATERS: cascada con más volumen, calavera mate, serpiente que se hunde y operario nuevo en los seis viajes
- Sala 3D: 12 clips de monitor con grabaciones del juego real.
- Sala 3D: hover con contorno fino de la caja, sin teñir la carátula.
- Sala 3D: hover con marco pegado a la carátula; Mevi solo mueve la boca mientras suena su audio.
- Sala 3D: 23 clips de monitor para las recomendaciones de Mevi.
- Sala 3D: el resplandor del hover ya no vela la carátula.
- Sala 3D: el resplandor del hueco del cartucho sigue su posición y se apaga cuando Mevi lo coge.
- MADMINE: salto más espectacular, con mirada al abismo y cristales en ingravidez.
- Sala 3D: voces de Mevi regrabadas (7 frases) y cartucho entero por delante.
- Sala 3D: retirados siete audios de la voz de Mevi que no convencían (se regrabarán).
- Sala 3D: voz de Mevi para las recomendaciones nuevas (es/en/ca; sin los dos clips catalanes de RUNAS y ENCESTA CALLE, pendientes de oír).
- MADMINE: cactus orgánicos, losa en la sala del ascensor, cristales y setas suaves.
- Sala: Mevi sin la variante del brazo suelto (dedo).
- VULKAN: músicos que agarran el instrumento sin atravesarlo y caras limpias.
- KRAZYGOLF (SIMULADOR): torneo de 18 hoyos, comparar golpes y rough con parches.
- VULKAN: hoguera lejana a la izquierda, traqueteo más audible, bailarines con caras limpias y manos sobre el instrumento.
- DUSTY RUN (BETA): rally 3D de 4 etapas con retos, estrellas y récord.
- KRAZYGOLF: PUTTING con greens de caídas, estadísticas, repetición lenta y KRAZY con palos, potenciadores y eventos de caos.
- VULKAN: soportes colgantes sobre la lava, mecha TNT fina y FX de explosión de Josep.
- VULKAN: FX de cascada y jungla de Josep y eco en la puerta de la cueva.
- VULKAN: pájaros solo hasta la cascada y exterior cortado en la boca de la cueva.
- OnRide: la música suena desde que entras en la estación, antes de salir.
- (v52.0) OnRide, auditoría de los 6 viajes (cada uno jugado entero por revisores independientes, con corrección de lo hallado): VULKAN aprobado (sin BETA); lava que fluye pegada al relieve, cascada con manantial, tikis con peana, tiburón de frente con gotas, pantalán con pilotes, cueva con luz y setas/cristales asentados. WILD WATERS: fauna nueva en las laderas (leones, elefantes, jirafas, cocodrilos, tortugas, serpiente, monos), cadena de subida con «clac», chapuzón y cañonazos con sonido, barca más fiel al cartel, agua continua, gruta y salida sin fallos. MADMINE: cartel metálico nuevo, cadena de subida, gemas y setas con volumen, cascada del pozo con tubería. CYBERTRIP: panel de mandos vivo, robots y City Runner, tiendas y edificios variados, persecución y coche en picado visibles. MEVI SKY: gaviotas sólidas, islas con roca, cascadas con espuma. HOLIDAY WORLD: andén a su altura. Estaciones de los 6: rótulos LED de puntos, semáforo temático, el operador ayuda a bajar a Mevi y le da el globo (el final espera a que acabe). Sonido: rodar de los vehículos, música de VULKAN por tramos, cuenta atrás 3-2-1. Créditos de la fauna dentro del viaje.

## (v53.54)
- MEVILAND (BETA) · Mevi algo menos grande (+10 % en vez de +20 %) para que no se recorte en los bordes.

## (v53.53)
- MEVILAND (BETA) · pase de arte: lavandería cósmica (espuma, pompas, botes de detergente, luz del tambor), nevera con carámbanos, rayo de luz y niebla fría, montaña con planeta anillado, noria iluminada y guirnaldas, y Mevi un 20 % más grande.

## (v53.52)
- MEVILAND (BETA) · el récord de tiempo ya no se guarda en pruebas ni demo y se valida (sin NaN), y solo se guardan pegatinas de salas reales.

## (v53.51)
- VULKAN (BETA) · v53.51: la cámara ya no se teletransporta en el empalme interior→exterior (s≈1243,5: salto de 1,86 m y 15° absorbido en 8 m, `JOIN`; desde v53.65 en 15 m) y los botes en gafas/confort bajan (`SOFTK.botes` .35 → .2). Sin medir con gafas.
- VULKAN (BETA) · v53.49: docs y comentarios al día con los valores reales (giro real ≈28°/≈14°, g con dos cálculos, entradas anteriores marcadas «histórico»), unidades de `DON.kurv` (yaw·V, rad/s) aclaradas, lava del domo menos saturada (1,45 → 1,2) y costra más oscura.
- VULKAN (BETA) · núcleo de lava delante de la vía: domo de magma de perfil irregular (radio base 8 m, máximo 9,8 m en los vértices y 10,2 m con la costra) en (3, −89), a ≈30° del rumbo en s 680–715 (hasta ≈80° al final de la mirada) y con un mínimo global de 8,5 m al eje de la vía contando el borde máximo (en s≈515, `prueba_ruta.py`); la cámara gira hacia él en s 676–728 (rampa de 24 m; topes de giro 60° pantalla y 23° gafas/confort; giro real medido sobre ruta.json ≈28° y ≈14°, sin solape con salto 636–661, botes 661–674 ni derrumbe 730,5). Cifras de aceleración vertical con modo suave (gafas o `?confort=1`): botes ≈0,75 g (estimación: 3,7 g de pantalla plana × `SOFTK.botes` .2) y salto ≈1,1 g (ventana 0,1 s; dos cálculos distintos); en pantalla normal botes ≈3,7 g y salto ≈2,2 g (sin medir con gafas). Sin cambios de audio.
- HOLIDAY WORLD (BETA) · dragón, lote 8: rótulo un 16 % mayor con la ciudad siguiente en todas, velas de los juncos como conos, menos carteles rojos y taxis más grandes en Nueva York, rótulo reescrito en funciones legibles y verificador que también comprueba las 9 ciudades y sus textos es/en/ca.
- MEVILAND (BETA) · segunda ronda de jueces: fuga de texturas corregida (sombras y esqueletos liberados; 72 texturas estables tras 4 ciclos de salas), pegatinas ilustradas (12 dibujos) con pistas en el álbum, trampa de foco y botones de la esquina inertes bajo los paneles, pausa que oculta el pergamino, pantalla final sin desbordes en 844×390, tipografías mínimas de 11-12 px, fusión de mallas estáticas por firma de material y `?v=` de los scripts al día.

## (v53.42)
- HOLIDAY WORLD (BETA) · dragón, lote 7: rótulo en tres líneas (el subtítulo de campanadas y el aviso de la ciudad siguiente van en su línea y más grandes), balizas pequeñas en lugar de bloques rojos planos, taxis en Nueva York, Burj Al Arab en Dubái y verificador de que el bundle coincide con la fuente (fuentes/onride-holidayworld/verifica-dragon.js).
- HOLIDAY WORLD (BETA) · dragón, lote 6: ventanas propias por ciudad (frías en HK/Sídney/Tokio, cálidas y grandes en Dubái/Madrid/Barcelona), subtítulo de campanadas (♪ n/N) y aviso de la ciudad siguiente en el rótulo, fuegos a la mitad y fuente sin parpadeo rápido con movimiento reducido, torres venecianas flanqueando la fuente, rastro del dragón sin asignaciones por fotograma.
- VULKAN (BETA · histórico, superado en v53.45: ver la entrada de arriba) · núcleo de lava = domo de magma de perfil irregular (radio máximo 14 m, a 12,3 m del eje de la vía; `prueba_ruta.py`) con costra y bloques en una sola malla (2 llamadas de dibujo) y halo ancho; en la bajada (s 676–722, ya fuera del salto y los botes) la cámara gira hacia él (gira .8 / tope .8 rad en pantalla; .35 / .4 en gafas o confort). Botes ×.35 en suave. Cifras de g medidas solo con h y x (sin gafas): salto 1,0 g (0,2 s) / 1,25 g (0,1 s); descarrila lateral 0,65–0,9 g; botes ≈0,5 g (0,2 s) / ≈1,3 g (0,1 s) (escaladas desde la medición con .45). Quedan picos de unos 3,8 g a 0,05 s en un bote.

## (v53.39)
- HOLIDAY WORLD (BETA) · dragón, lote 5 (revisión de código): el horizonte de Madrid ya respeta la ruta, rastro del dragón sin desplazamientos costosos, el rótulo se desvanece al alejarse, cabeza del dragón un 40 % mayor, haces de Hong Kong más anchos y menos ondulación con movimiento reducido.
- HOLIDAY WORLD (BETA) · dragón, lote 4: Cristo, Big Ben, torre del reloj de Madrid y Estatua de la Libertad mayores, pinchos del Parlamento más discretos y rótulo de ciudad un 30 % mayor.
- HOLIDAY WORLD (BETA) · dragón, lote 3: Torre de Tokio y Cristo por delante del rumbo, Banco de China alejado, haces de luz en Hong Kong, Estatua de la Libertad, torres venecianas con pilastras y guirnalda, ventanas en Correos y el Parlamento, solo se dibuja la ciudad cercana (menos llamadas y sin cameos de otras ciudades), subtítulo del rótulo ajustado al panel y más opaco.
- VULKAN (BETA · histórico, superado en v53.45: ver la entrada de arriba) · el núcleo de lava es un domo de magma de perfil irregular (radio real 13 m, a 13 m del borde de la vía, comprobado en `prueba_ruta.py`) con costra y bloques oscuros fundidos en una malla (2 llamadas de dibujo); en la bajada la cámara gira hacia él (en gafas/confort mucho menos, 0,2 frente a 0,5). Botes y pulso del descarrila sin cúspides (picos de 1,0–2,2 g medidos a 0,1 s con el modo suave; 0,7–1,3 g a 0,2 s; sin medir con gafas). `kurv` pasa a `DON.kurv`.

## (v53.35)
- HOLIDAY WORLD (BETA) · dragón de fin de año (v53.31–53.35 reunidas): 9 ciudades (Hong Kong a Barcelona), capa de color propia por ciudad, Cristo, torre del reloj de Madrid, puente y Ópera de Sídney, dragón más detallado, rótulo es/en/ca más alto y grande; el dragón se oculta al salir, la campana ya no se duplica y suena la música de fuegos.
- MEVILAND (BETA): piezas fijas fundidas en la plaza y el desfile, niebla del damero en las salas del Absurdo.

## (v53.32)
- HOLIDAY WORLD (BETA) · dragón, ronda 1 de jueces: el dragón se oculta al salir (antes seguía dibujándose en el hall: ~45 llamadas de más), la campana del dragón ya no la pisa la antigua (sonaba ~10 veces más fuerte), el dragón suena con la música de fuegos y el rótulo de ciudad sube y gana tamaño.
- HOLIDAY WORLD (BETA) · DRAGÓN DE FIN DE AÑO: tras la Nochevieja aparece el dragón chino, gira y se pone bajo el caldero; vuelo de 345 s sobre 9 ciudades (Hong Kong, Sídney, Tokio, Dubái, Madrid, Londres, Río, Nueva York, Barcelona la última) con rótulo es/en/ca, fuegos, campanadas y el reloj de cada una. Medido en un ojo: 33–54 llamadas y 110–135k triángulos. Sin probar aún en gafas ni oído el sonido.
- VULKAN (BETA · histórico, superado en v53.45: ver la entrada de arriba) · núcleo de lava = domo de magma con halo en el lago de la gran sala; `soft()` solo con gafas reales (WebXR) o confort, constantes en `SOFTK`; prueba ejecutable ampliada.

## (v53.29)
- VULKAN (BETA · histórico, superado en v53.45: ver la entrada de arriba) · camino al 90: en la bajada al lago de la gran sala (t≈98–104 s) el cabeceo baja la vista hacia el núcleo de lava, que ahora ocupa el centro del encuadre; en gafas/confort el descarrilamiento y el salto se suavizan (≤ ~1,2 g); constantes de la viñeta agrupadas en `VIN`. Medido: con `?confort=1` los bordes de la imagen se oscurecen un 33 % y el centro no cambia.

## (v53.28)
- VULKAN (BETA) · ronda 3 de jueces: la vibración fina de 30 Hz se atenúa en gafas (×.45) y en confort (×.2), y la viñeta se libera al salir. Modo confort: `?confort=1` (o movimiento reducido) baja baches al 50 %, cabeceo y balanceo al 60 % y la viñeta base a .4; `?confort=0` lo apaga.

## (v53.27)
- VULKAN (BETA) · confort en gafas: viñeta dinámica (se cierra con las curvas, el salto y las sacudidas), modo confort (`?confort=1` o movimiento reducido: baches, cabeceo y balanceo a ~50 %), cabeceo con tope y el salto despega con rampa (sin velocidad vertical brusca). Prueba ejecutable de la ruta: `fuentes/onride-volcan/prueba_ruta.py`.

## (v53.26)
- VULKAN (BETA) · ronda 2 de jueces: corregida la luz del volumen (`vol` de ruta.json se conservaba viejo y la luz de la cueva salía desalineada; ahora sale de la cueva nueva), baches con entrada suave de 1,5 m y 1,9 Hz a 17 m/s, comentarios y reglas al día.

## (v53.25)
- VULKAN (BETA) · tubo final con recorrido sinuoso y pendiente máx. ~20° (antes 27°, marea en gafas), rejilla de la cueva ampliada hacia el oeste, grietas de lava a pie de pared en galerías y gruta (más brillo naranja por delante), interior +2,8 s (206,9 s en total; los eventos del salto, derrumbe y explosión conservan su tiempo ±0,5 s).

## (v53.24)
- VULKAN (BETA) · ronda 1 de jueces (≈69/100) corregida: el chirrido de las ruedas ahora SÍ se dispara en las curvas (umbral 0,45 m/s²; antes 2,2 era inalcanzable), baches más suaves y de baja frecuencia (menos mareo en gafas), entradas suaves sin escalones, balanceo en curva visible, interior más luminoso (luz ×1,35, exposición hasta 2,9) y gancho de depuración de las manos protegido.

## (v53.23)
- VULKAN (BETA · histórico, superado en v53.45: ver la entrada de arriba) · el núcleo de lava del lago de la gran sala ilumina ~80 % más (se ve y se refleja en vía y paredes al bajar hacia él).

## (v53.22)
- VULKAN (BETA) · recorrido interior con carácter: mirador alto antes de la gran sala, descenso hasta rozar el lago de lava (8-10 m sobre él), repecho, bajada hacia la cascada de lava; pendientes de hasta 20°, mismo número de muestras (el exterior no se mueve), 0,7 s menos de viaje.

## (v53.21)
- HOLIDAY WORLD (BETA): créditos de música verificados (hall: Turning_Pages; túneles: The_Mountain).
- VULKAN (BETA) · más emoción: suspensión que rebota con baches cada ~5 m (subida y cabeceo), chasis que se inclina en las curvas, peralte que se ladea en el salón y galerías de lava, chirrido de metal (fx-chirrido de Josep) en cada curva y rodadura metálica más presente; salida del volcán sin planta flotante y con luz que se abre en los últimos 40 m y se readapta fuera. Sin cambiar el trazado.

## (v53.19)
- WILD WATERS (BETA): pasadas 8 a 10 (cascada con vista al abismo, dársena en la estación, barca sin timón, duelo y kraken legibles, modo confort, menos llamadas de dibujo) y encargado nuevo en las estaciones
- MEVILAND (BETA): correcciones de la auditoría (fuga de texturas, álbum de pegatinas consultable desde menú y pausa, pausa y pergamino, accesibilidad y salas más pulidas).
- VULKAN (BETA) · la cascada suena solo al pasar junto a ella (25–34 s, con fundidos) y 6,5 dB más baja (de −14 a −21,5 LUFS).

## (v53.14)
- Sala 3D · monitor: regrabados 12 clips con juego real en acción (sin menú, carga ni cuenta atrás «GO!»): PALOTERAPIA ZOMBIES/DISCO/HALLOWEEN/SPORTS, PUNTERÍA ALPINE/GALAXY/WARFRONT/ZOMBIELAND, MEVILAND, WONDERWALK (ya no es la foto del castillo), HOLIDAY WORLD y KRAZYGOLF; 512×384, 20 fps, 7 s, sin audio.
- Sala 3D · hover: el brillo es un contorno fino de las 12 aristas de la caja de plástico, con el interior transparente (ya no tiñe la carátula).
- Sala 3D · hover: el brillo es ahora un marco pegado a la propia carátula (misma matriz que su caja, con su perspectiva y la estantería girada), en lugar de un sprite a profundidad fija; ya no queda desplazado entre dos juegos.
- Sala 3D · Mevi mueve la boca y los gestos de hablar solo mientras suena de verdad su grabación en el idioma activo (no al escribirse el bocadillo, ni cuando acaba o falla el audio, ni si el bocadillo no tiene audio); si cambias de idioma a media frase se repite en el nuevo.

## (v53.8)
- Sala 3D · el monitor enseña un clip real del juego (7 s, 512×384) cuando Mevi lo recomienda: añadidos 23 clips (PALOTERAPIA HALLOWEEN/SPORTS/DISCO, PUNTERÍA GALAXY/ZOMBIELAND/ALPINE/WARFRONT, DUSTY RUN, ENCESTA CALLE, DIANA, RUNAS, MEVILAND, TRACA, TV SHOW, LA PARED, BURBUJAS y los 6 viajes OnRide); ya ningún juego recomendado cae a la carátula con zoom.

## (v53.6)
- Sala 3D · hover: el resplandor amarillo ya no vela media carátula ni parte de la vecina con un borde recto (era un sprite cuadrado a la altura de la carátula que la estantería girada cortaba en diagonal); ahora va detrás de la caja y la enmarca.

## (v53.4)
- Sala 3D · el resplandor que parpadea al pasar el ratón por una carátula sigue ahora al cartucho: se recalcula cada fotograma con la posición actual de su hueco (antes se quedaba en la posición antigua si el cartucho se movía) y se apaga si Mevi lo coge de la balda.

## (v53.2)
- Sala 3D · voz de Mevi: regrabadas las 7 frases que Josep marcó mal (Al-pine, EK CHUÁ, ZÓMBILAND, «Sity Ràner»); textos catalanes nuevos de MADMINE («Atreveix-te i baixa a la MINA BOJA!») y HOLIDAY WORLD («Endinsa't al Món de les Festivitats i aprèn el seu origen.»). Josep las oyó y dio todas por buenas.

## (v53.00)
- Sala 3D · el cartucho que Mevi recomienda se pinta siempre entero por delante de la mesa y el monitor (antes, con Mevi asomada detrás de la mesa, al subir a lo alto del monitor un trozo quedaba delante y otro detrás).

## (v52.98)
- Sala 3D · voz de Mevi (la de la sala, Clipchamp «Xiaoyou», tono alto) para las 24 recomendaciones nuevas, en español, inglés y catalán (72 audios, mp3 mono 24 kHz, −16 LUFS). Las frases 2 (RUNAS) y 11 en catalán están pendientes de que Josep las oiga.

## (v52.96)
- VULKAN (BETA) · los músicos de la estación (ukelele e ipu) agarran el instrumento por encima, sin que brazo ni mano lo atraviesen; caras de bailarines y músicos sin manchas pálidas.

## (v52.95)
- Sala 3D: fuera el brazo suelto que señalaba una caja de la estantería al otro lado de Mevi (mal hecho y sin unir a ella). Cuando Mevi recomienda, el juego aparece junto a ella con el efecto de píxeles y, al terminar, vuelve a su sitio en la estantería.

## (v52.86)
- VULKAN (BETA) · soportes del raíl sobre la lava: cuelgan de las paredes con vigas y tirantes de hierro con placas de anclaje (nada apoyado en lava); mecha del barril TNT fina y pegada al costado, entra por la tapa sin atravesar; todas las explosiones (géiseres, reventón del falso final, barril, reventones al salir por la boca, derrumbes, final) con los FX de explosión de Josep en su posición.

## (v52.83)
- KRAZYGOLF (BETA). SIMULADOR: modo PUTTING con nueve greens de caídas (flechas que apuntan cuesta abajo, más largas y rojas cuanto más pendiente, y velocidad de green propia en cada uno); estadísticas de la ronda (calles, greens en regulación, putts y putts por hoyo, por jugador) con botón en la tarjeta; REPETICIÓN del último golpe a cámara lenta (botón o tecla R, cualquier toque la salta) y cámara lenta automática al embocar; menú de modos sin solapes en el móvil apaisado y textos propios en inglés y catalán (sin consultar traductores externos). KRAZY: un palo ridículo por hoyo (escobilla, baguette, matamoscas, flotador) además de la pelota absurda, cinco potenciadores que flotan sobre el campo y se gastan en el golpe siguiente (imán, fantasma, golpe doble, hoyo gigante y, con varios jugadores, travesura: mando al revés o palo cambiado al siguiente), con rótulo de palo y potenciador en pantalla.
- HOLIDAY WORLD (BETA): ascensor con el lado del salón abierto (la olla ya no roza la madera al salir), los dos muñecos del hall ya no saltan (en reposo) y la hechicera es más grande y violeta.
- MEVILAND (BETA): salas pulidas (cristales, río, galletas, montaña con fuegos), Mevi que reacciona a la partida y álbum de pegatinas guardado en el aparato.
- HOLIDAY WORLD (BETA): vitrales pintados, sin rótulo duplicado en las puertas y la hechicera en el hall.
- OnRide WILD WATERS (integración 13-12 de las pasadas de estación, barca, fauna, cueva y sonido, sobre main v52.76): fauna con menos animales, más lejanos y con idle perceptible, serpientes que nadan hacia la barca con cuerpo por loft (sin facetas), cocodrilos nuevos modelados por loft (~4-5k triángulos por instancia) y el del salto de cara, caseta de madera en la estación, orilla de rampa y montículos de salida, árboles apoyados en el suelo; barca con interior de tablones y cuadernas, panel de proa nítido y timón rediseñado con consola (GLB regenerado con `wildwaters-p3-glb.py` y después `wildwaters-quita-postes.py`); estación con cuerdas trenzadas (también en VULKAN y MADMINE), canal a nivel de agua, rampa de varada y precalentado; mapa del tesoro en tablón con la ruta de la atracción y la X en el tesoro; cueva pirata con esqueletos y capitán que se baten en duelo, kraken amenazante (sin el pulpo amable), sin pop-in en la salida (con plantas y rocas apoyadas en la vaguada de la boca) y sin los postes delanteros del toldo que tapaban el encuadre; sonido: raíles de VULKAN, cadena de MADMINE, chapuzón y cañonazos con la explosión de VULKAN; primera fila por defecto en todos los viajes (ojos más altos y adelantados por vehículo, `INFO[id].ojo`) y segunda fila opcional con selector en WILD WATERS (0,85 m) y MEVI SKY (0,76 m); CYBERTRIP y HOLIDAY WORLD sin segunda fila a propósito.
- (v52.76) PLOP! (JV-28, JV-29): seis fondos ilustrados (juegos/plop/fondos/*.webp, ~0,85 MB en total) que cambian cada partida al azar, sin repetir el anterior; delante de cada fondo va una capa dinámica propia (motas y brillos en el baño, nieve y estrellas con aurora, mariposas y pétalos en el prado, confeti en la feria, vapor en la fábrica, ondas y libélulas en el estanque) y desaparecen los focos de plató. El menú se simplifica: solo destaca «¡A jugar!» (grande, con latido) y jugadores, modo, cámara, logo y cómo se juega quedan tras «Ajustes ▾». Piloto de PLOP; el resto de juegos pendiente de visto bueno.
- OnRide MEVI SKY: carros de heno con buey y veleros en el mar de nubes (los pueblos cobran vida) y más fauna: palomas, colibríes, lechuzas, tortugas y gansos.
- Sala 3D: Mevi recomienda UN juego una sola vez cada ronda (antes las «estrella» repetían: EK CHUAH ×4, WONDERWALK ×4…). Baraja de 39 frases, una por juego/viaje, mezclada al cargar. Frases nuevas (es/en/ca) para los 6 viajes de ONRIDE LAB, SHRINK RALLY, PALOTERAPIA HALLOWEEN/SPORTS/DISCO, PUNTERÍA GALAXY/ZOMBIELAND/ALPINE, CITY RUNNER, ENCESTA CALLE, LA PARED, BURBUJAS y LETRA A LETRA/LA CLAVE/EL GRAN SHOW; EK CHUAH invita a la selva maya con sus guías Eduardo y Naomi. Las frases nuevas salen sin voz hasta que se graben (solo bocadillo).
- Gafas VR: guarda anti doble toque (no se abren dos pantallas a la vez).
- Puerta de publicación `fuentes/regresion/`: regresión de las peticiones de Josep y coherencia de versiones antes de cada subida a main.
- MADMINE: raíl del pozo apoyado (viga a la pared cada 3 m) con comprobación automática de apoyos; monstruo dentro del agua y sin campana (v52.64).
- MADMINE: el monstruo del agua sale del agua en su sitio (dentro del agua) y se quita la campana.
- Estanterías llenas (v52.62): la sala no deja huecos, con variantes de carátula y repetidos espaciados.

- Sala 3D: BASKET y CALLE de ENCESTA con carátula propia.
- (v52.68) VULKAN (v52.68, beta): oleaje de fondo en el mar; mecha TNT sin sonido sintético.
- VULKAN (v52.67, beta): cueva con más luz, mecha que chisporrotea, soplos con vapor de Josep, humuhumu que salpica.
- Comparte con tus amigos: botón con icono y texto en la lista de juegos, en el menú de cada juego y en AJUSTES; abre las opciones de compartir y, si no hay, copia el enlace (con el juego y el idioma).
- Sala 3D: estanterías llenas, con variantes de carátula y repetidos espaciados; los principales, arriba.
- (v52.60) Carátulas ONRIDE (v52.60): placa de acero en las 7 y logo ONRIDE grande a los dos lados.- CYBERTRIP (BETA, v52.59): montaje de drones reencuadrado (formas más grandes, centradas en pantalla y en el tramo abierto de la bajada; cubo de aristas nítido).
- (v52.58) Al acabar la recomendación, el cartucho sobre el monitor se evapora en píxeles hacia su hueco de la estantería o la caja de cartón; el que lleva en la mano desde la estantería lo devuelve a su balda (v52.58).

- OnRide MADMINE (BETA): monstruo con dos apariciones, topos con arco y hachas contra pistoleros variados y disparos reales del juego WESTERN.
- HOLIDAY WORLD (BETA): arreglos de la revisión (puerta visitada cerrada al volver, tope de la parada del pergamino).
- (v52.55) - CYBERTRIP (BETA, v52.55): montaje de drones (esfera, hélice, cubo, dragón) y drones de colores que se pierden en el cielo; antes, +25% de velocidad, lluvia y persecución con disparos
- (v52.54) HOLIDAY WORLD (BETA): pergamino y voz en el túnel con parada, niebla del color del portal y túneles sin arcos cruzados.
- (v52.53) Si el juego que Mevi recomienda está en una estantería, alterna tres variantes: lo coge de la balda y lo pone sobre el monitor, lo lleva en la mano (con halo, pulsable) o lo señala con una mano de tres dedos sin cogerlo (v52.53).

- CYBERTRIP (BETA, v52.55): montaje de drones y dragón que se deshace en drones de colores
- Sala 3D: zócalo y fondo de las baldas con la misma madera maciza de la estantería (sin el tono pastel).
- (v52.51) Mevi saca de una caja de cartón (detrás de la mesa) el cartucho que recomienda: lo deja sobre el monitor o lo lleva en las manos, a un lado de la consola, con halo y pulsable (v52.51).

- (v52.50) Sala 3D: las estanterías empiezan más arriba y las baldas tienen más aire (paso 0,34 en vez de 0,31 entre filas, columnas más separadas); 5 filas de juegos y, en la base, un zócalo marrón sin carátulas (ninguna a media altura). Premium = las dos primeras filas de cada lado. Visibles ahora 3 filas por lado.
- (v52.49) Sala 3D: estanterías rediseñadas de 5 filas × 5 columnas (25 huecos cada una), sin la cabecera con banda negra y logo (el título ya está en el header). Premium = las dos primeras filas de cada lado (10 + 10): viajes de ONRIDE LAB, SHRINK RALLY y títulos principales; debajo, el resto. Las filas de abajo quedan vacías porque la mesa las tapa. Mesa más estrecha (1,46 → 1,18 m) con casete, mando, lata y teléfono más juntos para tapar menos las carátulas; monitor y consola no cambian de tamaño.
- (v52.47) OnRide MEVI SKY: quitado el audio de rodadura que llevaba personas hablando (era una grabación de cabina de avión); la rodadura vuelve a ser el rumor sintético.
- MADMINE (v52.46): la carátula de la sala ya lleva el logotipo de acero con la «I» de dinamita (antes el de madera).

- Mevi recomienda (v52.45): cuando recomienda un juego, su carátula aparece apoyada encima del monitor, junto al cubo de Rubik, con un destello mientras habla; al pulsarla se abre el juego. Ya no brilla la caja en la estantería, así que puede recomendar juegos que no estén en ella (puesto comodín). Arreglo: las chispas del destello daban error por un comentario mal cerrado.
- Sala 3D: reparto PREMIUM de las estanterías. Las dos primeras filas de cada lado (I1–I8 y D1–D8) llevan los títulos principales: los 6 viajes de ONRIDE LAB, SHRINK RALLY y ONRIDE LAB genérica a la izquierda; MEVILAND, WONDERWALK, TV SHOW, EK CHUAH, PUNTERÍA, PALOTERAPIA, ENCESTA y LA FORTUNA a la derecha. Debajo, el resto (PLOP!, DIANA, KRAZYGOLF, LA PARED, TRACA, RUNAS, BOLERA, LUCKY DUCK, GRAFFER, SHATEKI, CITY RUNNER). Posiciones fake (tapadas por mesa, teléfono o Mevi): I13, I15, I16, D13 (DUSTY RUN), D14.
- WONDERWALK (v52.43): el monitor de la home, cuando Mevi lo recomienda, enseña un paseo por el castillo (la misma imagen de la promoción, `juegos/demo/walk.mp4`, 640×480, 8 s, 113 KB) en lugar del prado. La v52.41 (cambio del fondo de la sala) se deshace.
- SHRINK RALLY (v52.42): el viaje que era MICROCOASTER ya lleva su nombre y su carátula (con BETA) en el menú de OnRide y en una balda de la sala.
- WONDERWALK (v52.41): en la sala, el monitor donde Mevi presenta el juego enseña un trozo del castillo (la misma imagen de la promoción) en lugar de la carátula desenfocada.
- VULKAN (v52.40): hoguera con tu audio de fogata (amb-antorchas), ballena con salpicadura y chapuzón, traqueteo audible (módulo común `ORMUNDOS.traqueteo`), clac y clan-clon del salto.
- (v52.39) Sala 3D: se acabaron las carátulas repetidas en las estanterías (PALOTERAPIA, PUNTERÍA, CITY RUNNER, LA FORTUNA, MEVILAND y SHATEKI aparecen una sola vez). Los huecos pasan a los seis viajes de ONRIDE LAB (VULKAN, MADMINE, WILD WATERS, CYBERTRIP, MEVI SKY, HOLIDAY WORLD) con su carátula (juegos/caratulas/onride-<viaje>.webp) y pegatina BETA en los no aprobados (lista OR_APROB en index.html, la misma que APROBADO de onride.html: al aprobar uno, añadirlo en las dos). Al elegir una, el cartucho entra y el viaje se abre directo (?viaje=<id> en borradores/onride.html). Las baldas sobrantes quedan vacías (['-']).
- (v52.38) OnRide (todos los viajes): la cuenta atrás del semáforo va al doble de velocidad (aprobada por Josep) y la pre-estación pasa de 10 a 7 s (3 golpes + ¡YA!); el ¡YA! se apaga con un fundido al salir para dejar paso a la música.
- (v52.37) OnRide (todos los viajes): fuera el «tiqui» del torniquete que sonaba nada más entrar en la estación y el «ding dong» de timbre; la cuenta atrás y los golpes de llegada siguen igual.
- (v52.36) OnRide VULKAN: música (Josep 13-12): se elimina el tema «Hawaii» que sonaba justo antes de entrar en la boca del volcán y el anterior («Happy Hawaii Hip Hop») se alarga hasta la entrada, como único tema del doble tramo (isla hasta la boca); se quita el golpe de tambores de la transición que ya no existe. El archivo isla2.m4a queda sin usar en la carpeta
- TV SHOW (VERDAD O MENTIRA, LETRA A LETRA, LA CLAVE y EL GRAN SHOW): la respuesta correcta suena con el audio de Josep (efecto nuevo «acierto-tv»). Fallo, tiempo y voces no cambian.
- (v52.34) OnRide VULKAN: el salto del tramo cortado se ve venir: la cámara ya no se levanta hacia el techo (mira al hueco y a la otra orilla), cuatro balizas de fuego marcan los bordes del corte y llamaradas lamen el fondo desde 55 m antes. La elección «Primera / Segunda fila» ya no se guarda entre visitas (solo durante la sesión): al entrar siempre empiezas en la primera fila, pegado al volante, salvo que la cambies en el menú
- OnRide MEVI SKY: mantas, delfines y bancos de peces con animación propia, y vecinos que pasean entre las casas, aplauden al pasar y guirnaldas de bombillas y banderines en los pueblos.
- OnRide (todos los viajes): la cuenta atrás del semáforo usa el audio de Josep (3 golpes de cuenta atrás y un ¡YA! largo) en lugar de los pitidos; luces 3 · 2 · 1 sincronizadas con los golpes y golpes de llegada al entrar en la estación.
- (v52.31) OnRide MEVI SKY: un zepelín steampunk (latón, cobre, remaches, hélices de madera, engranajes, chimeneas con vapor y faroles), un ornitóptero de madera y lona de alas batientes y un tornillo aéreo con piloto vuelan por el recorrido.
- OnRide VULKAN: barril TNT con la mecha libre (se quitan barriles y cajas de su tramo): salpicadura de lava a 30 m, la mecha arde mientras pasas y revienta el barril; guacamayo que acompaña sin saltos ni parpadeo (posición interpolada); fiesta en la playa a la izquierda de la estación (hoguera con llamas, troncos, piedras, brasas y cuatro antorchas) con crepitar sintético que suena en la estación de salida y al llegar
- OnRide MEVI SKY: un zepelín steampunk (latón, cobre, remaches, hélices de madera, engranajes, chimeneas con vapor y faroles), un ornitóptero de madera y lona de alas batientes y un tornillo aéreo con piloto vuelan por el recorrido.
- OnRide MEVI SKY: castillo nuevo, un palacio de fantasía de colores vivos (amarillo, rojo, ocre) con cúpulas, torres, almenas, arcos de herradura y ventanas apuntadas, sobre una cima rocosa entre las nubes.
- OnRide MEVI SKY: bases de las islas flotantes macizas (antes se veían huecas): roca con costillas, columnas colgantes, raíces, lianas y cascada en las islas grandes.
- OnRide (todos los viajes): la música arranca con un reloj propio desde que existe el motor, sin esperar al primer fotograma con el mundo cargando; y los scripts de música y VULKAN llevan versión nueva en la URL (el service worker servía la copia vieja una vez más: de ahí «me sale 52.6» y «la música no suena al empezar»)
- OnRide VULKAN: barril de dinamita antes del reventón (TNT en sello negro antiguo, mecha encendida por una salpicadura de lava que explota al final) y ojos limpios en los bailarines de luau
- (v52.24) OnRide VULKAN: la rodadura usa los audios de tren de Josep (se baja el «ta-tac» sintético), los 3 golpes de drums suenan más fuertes entre canciones y la música tiki de la estación se descarga antes para sonar desde el primer momento (se quita el ukelele ambiente de la salida)
- (v52.23) OnRide VULKAN (BETA de pruebas, v52.23): el lava-flow de Josep suena en el centro del volcán y los 3 golpes de drums cortados marcan los cambios de canción y de zona
- (v52.22) HOLIDAY WORLD (BETA): narraciones provisionales de las 8 fiestas de Cataluña en es/en/ca.
- (v52.21) OnRide VULKAN (BETA de pruebas, v52.21): 10 criaturas de Hawái en calidad repartidas por el recorrido (nēnē, foca monje, honu, ʻiʻiwi, humuhumunukunukuāpuaʻa, ballena jorobada que salta, ʻōhiʻa lehua, espada de plata, araña de cara feliz y pueo), paneles de celosía cerámica tiki con bambú quemado y cuerda en la estación, bailarines de hula/luau y ukelele ambiente
- (v52.20) HOLIDAY WORLD (BETA): la jaula del ascensor es más ancha y el caldero ya no atraviesa las maderas.
- (v52.19) CYBERTRIP: +25% de velocidad, lluvia, persecución con disparos y explosiones
- (v52.18) CYBERTRIP (BETA, v52.18): la escolta se va en formación y se pierde por el horizonte
- (v52.17) OnRide MADMINE (BETA, v52.17): cadenas más bajas, todos los topos suenan, raíl apoyado en caballetes, cartucho y mecha mejorados, monstruo que llega desde lejos, más tipos de pistoleros y más topos armados con disparos sonoros.
- (v52.16) OnRide VULKAN (BETA de pruebas): cangrejos nuevos de malla suave (8 patas, pinzas que se mueven, se apartan de lado), mariposas repartidas (una cada 16 m en vez de 132), sonido real de tren sobre la vía, grava al descarrilar, río de lava donde hay lava y explosiones del volcán.

- (v52.15) TV SHOW: LETRA A LETRA, LA CLAVE y EL GRAN SHOW con la voz oficial de Mevi (1.380 audios; sin audio de Mevi, silencio).
- (v52.14) OnRide MADMINE (BETA): música por encima de los efectos; explosión de la dinamita con fuego, humo, onda y gran BOOM; monstruo marino de malla suave por la izquierda; pistoleros del Oeste a la salida de la mina, topos con arma que nos cubren y balas furtivas que rebotan en la vagoneta con chispas.
- (v52.13) CYBERTRIP: dragón de drones que serpentea, te embiste y se deshace en luces
- (v52.12) CYBERTRIP (BETA): cuadro de mandos nuevo con radar, anillos, gráfica y velocímetro en vivo.
- (v52.11) CYBERTRIP (BETA): la pirotecnia suena con las grabaciones de fuegos artificiales que ya teníamos, sincronizadas con cada estallido.
- (v52.10) CYBERTRIP (BETA): fuera los arcos rectos, las rayas discontinuas y los recuadros de palos; en su lugar, flechas holograma gruesas y semitransparentes que marcan el sentido del camino, solo en un lateral cada vez.
- (v52.9) OnRide: la salida ya no pita; el semáforo suena con una **cuenta atrás** (golpe final en el ¡YA!). CYBERTRIP (BETA): la moto suena con audios nuevos (turbina que baja, nitro, riser).
- (v52.8) CYBERTRIP (BETA): la moto por la vía suena a «fluosh» moderno (aire que se desliza y ráfagas suaves), sin chasquidos ni tintineo metálico.
- (v52.7) HOLIDAY WORLD (BETA): puertas cerradas con nombre y emblema tallados, cámara del salón más alta y menos calabazas.
- (v52.6) PUNTERÍA HAUNTED (y ZOMBIELAND): los relámpagos ahora suenan, con trueno sintetizado que acompaña a cada destello.
- (v52.5) HOLIDAY WORLD (BETA): el viaje empieza bajando al salón en un ascensor de madera estilo Leonardo y se vuelve a él tras cada fiesta.
- (v52.4) Actualización automática: el modo sin conexión borra las copias de versiones anteriores al actualizarse, para que nadie vea contenido antiguo.
- (v52.3) OnRide (BETA): MADMINE con gran salto espectacular (rampa, vuelo, lava, aterrizaje), dinamita que pasa de topo en topo con explosión y empujón, ascensor con aspas fijadas, murciélagos y voz propia por topo, logo nuevo y vagoneta de 2 filas; VULKAN, MEVI SKY y CYBERTRIP con 2.ª fila (selector Primera/Segunda fila); jugador y Mevi siempre en la primera por defecto; semáforo común rehecho; brazos y manos del operador bien riggeados; el globo del niño Héctor pasa a Mevi; ruedas sobre raíl, gravilla y chirridos audibles, cadena más baja que la música, FX de tramo cortados y música de estación al llegar; GAFAS VR solo en gafas reales y menú sin cortes en móvil.
- (v52.1) OnRide MICROCOASTER en 3D (BETA): encoges al tamaño de una hormiga y recorres en carrito de hojalata, con Mevi a tu lado, un circuito cerrado de tres mundos. DESAYUNO: mantel con azucarillos, subida por una espátula hasta la caja de cereales, tostadora que dispara tostadas, charco de leche entre aros de cereal y salto desde el borde de la mesa a un portal. TALLER: banco de carpintero con martillo, tornillos, tuercas, cinta métrica y virutas. ESCRITORIO: teclado con teclas que se hunden, libro que se cierra, grapadora que dispara, hoja de libreta, regla, monedas, clips y flexo con charco de luz. Vuelta por la mesa del desayuno hasta la estación del cielo, donde el niño de la familia le da su globo rojo a Mevi. Tres carriles, música y sonido propios y subtítulos en tres idiomas.

- (v52.0) OnRide, auditoría de los 6 viajes (cada uno jugado entero por revisores independientes, con corrección de lo hallado): VULKAN aprobado (sin BETA en esa fecha; la versión actual vuelve a ser BETA mientras no pase la auditoría AAA); lava que fluye pegada al relieve, cascada con manantial, tikis con peana, tiburón de frente con gotas, pantalán con pilotes, cueva con luz y setas/cristales asentados. WILD WATERS: fauna nueva en las laderas (leones, elefantes, jirafas, cocodrilos, tortugas, serpiente, monos), cadena de subida con «clac», chapuzón y cañonazos con sonido, barca más fiel al cartel, agua continua, gruta y salida sin fallos. MADMINE: cartel metálico nuevo, cadena de subida, gemas y setas con volumen, cascada del pozo con tubería. CYBERTRIP: panel de mandos vivo, robots y City Runner, tiendas y edificios variados, persecución y coche en picado visibles. MEVI SKY: gaviotas sólidas, islas con roca, cascadas con espuma. HOLIDAY WORLD: andén a su altura. Estaciones de los 6: rótulos LED de puntos, semáforo temático, el operador ayuda a bajar a Mevi y le da el globo (el final espera a que acabe). Sonido: rodar de los vehículos, música de VULKAN por tramos, cuenta atrás 3-2-1. Créditos de la fauna dentro del viaje.

- (v50.8) TV SHOW: solo suena la voz oficial de Mevi (se quita la voz del navegador; sin audio de Mevi, silencio).
- (v50.7) Icono de la app (Quest y otros): manifiesto con `id`, `scope`, `start_url` coherente y `display: standalone`, para que no abra dos ventanas; guarda anti doble toque al abrir las gafas (VR HEADSET y GAFAS VR de OnRide). Si persiste, desinstalar y reinstalar el icono.
- (v50.5) OnRide VULKAN: la cascada de la laguna ya no nace en el aire (nace de un manantial en la ladera y baja pegada a la roca hasta la laguna); la lava de fuera serpentea con ancho y bordes de costra irregulares y se apoya en el suelo real (sigue habiendo cauce excavado, mejorable); un tiburón salta de frente en diagonal en el pantalán; la música cambia al entrar en el volcán (provisional: pista de cueva de MADMINE hasta tener una propia) y el rodar de la vagoneta se oye más. MADMINE: la mandolina ya no suena dentro de la mina. Estaciones: los aplausos juntan las manos.
- (v50.4) Página `/que-es.html` con el texto de la herramienta para buscadores, enlazada desde la ventana de información; `sitemap.xml` y `robots.txt` nuevos.
- (v50.3) VULKAN: máscara propia del capó del buggy.
- (v50.2) Carteles y carátulas de OnRide con versión en la dirección: ya no se ve el cartel antiguo tras actualizar.
- (v50.1) OnRide · **HOLIDAY WORLD**: rótulos de las puertas en es/en/ca, portal de Cosecha legible, túnel de entrada gótico y charcos de luz en el suelo.
- (v50.0) OnRide · **HOLIDAY WORLD**: salón gótico afinado (más oscuro y cálido), portales de Pascua y Fuegos más legibles y entrada oeste de piedra gótica.
- (v49.9) OnRide · **HOLIDAY WORLD**: salón central gótico (piedra, bóveda, velas, arcos ojivales con cada portal de fiesta) como en la carátula.
- (v49.8) Ride VULKAN: máscara del capó del buggy con la cara de los tikis del recorrido.
- (v49.7) OnRide · **HOLIDAY WORLD**: portal de Pascua pastel, túneles sin hueco bajo el portal, arcos de rosas en San Valentín y pergamino más legible en móvil horizontal.
- (v49.6) OnRide · **HOLIDAY WORLD, cambio maestro**: sala central con seis puertas (eliges mirando o tocando, o al azar sin repetir), túneles con portal por fiesta, mundos rehechos, mansión con danza de esqueletos y fantasma cocinero, y música por zonas.
- (v49.5) OnRide · **CYBERTRIP**: edificios distintos (torres redondas y escalonadas, cinco materiales de fachada, azoteas con detalle), treinta y dos comercios con rótulo y escaparate propios, la corredora de MSGAME corriendo por la calle del taller y Mevi sentada en la butaca del sidecar.
- (v49.3) OnRide VULKAN: buggy fiel al cartel e interior rehecho (butacas de mimbre y cuero, volante con columna, salpicadero con relojes).
- (v49.2) OnRide · **carteles de los 6 viajes** con la placa ONRIDE nueva (el resto del cartel, igual).
- (v49.1) OnRide · **logo ONRIDE nuevo** (placa de acero) en todas partes: cabecera, menú de las gafas, carátula, rótulo del juego y estaciones (arco, pantalla de la consola y polo del operador).
- (v49.0) OnRide · **MADMINE**: el candil cuelga por fuera de la vagoneta, como en el cartel, y Mevi va bien sentada con las manos en su asidero, sin la barra que tapaba la vista.
- (v48.9) OnRide · **operador de las estaciones** con cuello de polo y tapeta, gorra de seis gajos con visera, y semáforo con los cuatro pitidos de salida de siempre.
- (v48.8) OnRide · **operador de las estaciones** con polo negro liso, logo ONRIDE LAB bordado en el pecho y gorra negra con el isotipo de AVHUB.
- (v48.7) OnRide · **VULKAN**: antorchas de cesto trenzado junto a los tikis grandes y barba más redonda.
- (v48.6) OnRide · **VULKAN**: tikis grandes con la nariz y la boca abierta del cartel, de frente al pasajero, y antorchas gruesas de llama grande.
- (v48.5) OnRide · **VULKAN**: los tikis grandes, retallados como los de su cartel (nariz, boca con dos filas de dientes, barba, ojos de brasa), con los pies a la vista y antorchas a la altura de la cara.
- (v48.4) OnRide · pegatina **BETA** en los viajes que aún están en pruebas (tarjeta, cartel de carga, barra del viaje y gafas); se quita al aprobarlos.
- (v48.3) OnRide · **VULKAN**: los dos grandes tikis de su cartel, a los lados de la vía de cara al volcán, con lava a sus pies y antorchas.
- (v48.2) OnRide: sonido real del Buzón FX en MEVI SKY, CYBERTRIP, HOLIDAY WORLD (con música propia por fiesta), WILD WATERS (música pirata en la gruta) y MADMINE (banjo al llegar).
- (v48.1) OnRide: el ultraligero de **MEVI SKY** con morro redondeado y parabrisas de burbuja, como en su cartel.
- (v48.0) OnRide MEVI SKY: un 15 % menos de triángulos (versiones sencillas de lejos)
- (v47.9) OnRide · **estaciones más ligeras** en los seis viajes: las piezas fijas del andén se dibujan juntas (de unas 118 a unas 53), con el mismo aspecto y las puertas y el torniquete moviéndose igual.
- (v47.8) OnRide: la vagoneta de **MADMINE**, más alta, con marco de acero gris y cojines gordos de capitoné, como en su cartel.
- (v47.7) OnRide · **VULKAN**, más ligero para las gafas: raíles y traviesas solo del tramo cercano, vegetación en versión ligera a distancia y fondos graves del sonido una octava más arriba.
- (v47.6) OnRide MEVI SKY: casi la mitad de llamadas de dibujo (globos, cometas, pájaros y conejitos por lotes)
- (v47.5) OnRide · **WILD WATERS**, segunda ronda de aligerado: un tercio menos de mallas que al empezar (árboles y palmeras lejanos en una sola pieza, menos variantes de planta, aves y monos solo cuando están cerca) y las bandadas llegan por un lado y acompañan a la barca sin pasar por encima del recorrido.
- (v47.4) OnRide · **arreglos comunes a todos los viajes**: sonido sin distorsión (fuera el subgrave, limitador también en la música y efectos por debajo de ella), el cartel del viaje en lugar de la pantalla negra mientras carga, subtítulos en inglés y catalán, logos nítidos en los rótulos 3D (también en la estación de HOLIDAY WORLD), un solo cargador de texturas y medidor de rendimiento comunes, y el robot con el esqueleto de los personajes para que baile y salude.
- (v47.3) OnRide: la barca de **WILD WATERS** se acerca a la de su cartel (casco turquesa, franja coral con zigzag, postes pintados y cubierta despejada).
- (v47.2) OnRide · **CYBERTRIP**: gente animada que baila y saluda en el club y la plaza, escaparates con género y club más ligero; el menú de OnRide cabe entero sin scroll en TV y ordenador, con RESTABLECER en la emisora y en «Mis viajes»; cabecera del menú de gafas corregida.
- (v47.1) OnRide: el ultraligero de **MEVI SKY** se pinta como el de su cartel (cabina azul metalizada, cuero marrón, ala roja y blanca, hélice negra).
- (v47.0) OnRide · **HOLIDAY WORLD**: música propia provisional (vals, fiestas y fin de año), créditos a la vista al acabar el viaje y candelabros de la sala de las puertas apartados del paso del caldero.
- (v46.9) OnRide · **HOLIDAY WORLD**: caldero definitivo (sin ruedas, una calabaza delante, bastón de caramelo y regalo a los lados), menos calabazas y bastones repetidos, mariposas nuevas, sonido más limpio y más ligero de dibujar.
- (v46.8) OnRide: la vagoneta de **MADMINE** se acerca a la de su cartel y su candil es ahora de llama de gas, con parpadeo y resplandor, y se balancea con curvas, frenadas y pendientes.
- (v46.7) OnRide MEVI SKY: ovejas que andan, conejos de peluche articulados y árboles frondosos
- (v46.6) OnRide · **MADMINE**: bandadas de murciélagos y cuervos que se te cruzan por fuera de la vagoneta, buitres y murciélagos con cuerpo y alas que baten de verdad, la criatura del mar subterráneo como serpiente de luz de una pieza, barra de seguridad para Mevi, galería sin tono verdoso y topos más ligeros de dibujar.
- (v46.5) OnRide · **VULKAN**: mariposas a la altura de la vista, tiburón articulado que salta por delante en el pantalán y paso del vehículo comprobado en todo el recorrido.
- (v46.4) OnRide · **WILD WATERS** más ligero y más vivo: se dibuja mucho menos a la vez (dentro de la gruta ya no se pinta la selva; árboles y rocas pasan a su versión ligera con la distancia), cielo propio de mediodía tropical, laguna turquesa, espuma a vetas en el borde de la cascada, mariposas con alas dibujadas que acompañan a la barca, nenúfares con flor de pétalos y aletas de tiburón modeladas.
- (v46.3) OnRide · **MEVI SKY**: mariposas en la pista, el búho, el brócoli y el maestro de MEVILAND saludando desde nubes, castillo sin costuras con tejas, lana suave y confeti al cruzar el arcoíris.
- (v46.2) OnRide: la moto de **CYBERTRIP** se rehace para ser la de su cartel (carenado plateado, turbina cromada, bronce, escapes de cobre y sidecar de cápsula), sobre los dos raíles de neón.
- (v46.1) OnRide · **estaciones vivas en los seis viajes**: la familia hace cola, anima a la salida y aplaude a la llegada; torniquete de entrada, puertas del andén y salida aparte; el golfista hace de operador con polo ONRIDE LAB; y un semáforo ambientado en cada viaje se enciende con los pitidos (PREPARADOS, LISTOS, ¡YA!) durante 10 segundos de espera animada.
- (v46.0) OnRide · **MEVI SKY**: una avioneta viene de frente y te cruza con la corredora aviadora saludando, y conejitos de peluche brincan por nubes de algodón comiendo zanahorias de gominola (sustituyen a las jirafas).
- (v45.9) OnRide: Escape, la ✕ y el «atrás» del mando, dentro de un viaje, vuelven al menú de OnRide; solo desde ese menú se sale al videoclub.
- (v45.8) OnRide · **WILD WATERS**, la cámara del tesoro: el oro es metal de verdad (refleja las antorchas y el farol de la barca y centellea), con monedas sueltas por los montones y hasta el agua, pilas de monedas, copas, bandejas y lingotes; y los reflejos del agua bailan sobre el oro y la roca de toda la gruta.
- (v45.7) OnRide · **HOLIDAY WORLD** (BETA): viaje nuevo sin vía, en un caldero encantado que gira solo hacia cada escena, sube y cae; mansión encantada, cementerio, sala de las puertas y seis mundos de fiesta (Navidad, Pascua, San Valentín, San Patricio, la Cosecha y la Noche de Fuegos). Sustituye a CAÑÓN, que desaparece.
- (v45.6) OnRide: el buggy de **VULKAN** sale limpio, sin antorchas ni máscaras sobre el capó de cara al pasajero.
- (v45.5) OnRide · **los rótulos de las estaciones llevan el logo de cada viaje** en lugar de letras escritas: el pórtico y los carteles de MADMINE, el rótulo tallado de VULKAN, el de WILD WATERS, la puerta de neón de CYBERTRIP y el cartel del hangar de MEVI SKY.
- (v45.4) OnRide · **MEVI SKY**: Mevi va sentada en el asiento amarillo de al lado con su arnés (sin la sillita roja), con sus colores bien, y las pompas de jabón ya suenan.
- (v45.3) OnRide · **VULKAN**, todo apoyado en el suelo: la grava de la vía es un terraplén que baja hasta tocar tierra, con caballetes de madera donde hay vacío; sin la franja de camino bajo la vía en la isla; cuadros de madera, barriles y cajas asentados en el suelo real.
- (v45.2) OnRide · **MADMINE**: topos como los del cartel (pelaje, mofletes, ojos risueños, bigotes y manos con dedos), el topo del andén ya no queda pegado a la vagoneta, Mevi se ve sentada a tu lado y en la llegada ya no suena el ukelele.
- (v45.1) OnRide · **WILD WATERS**, retoques tras la prueba: las lianas cuelgan de árboles frondosos de la orilla (nunca del aire); guacamayos y monos nuevos, de formas suaves y articulados; peces y delfines que saltan de cabeza, en momentos contados y nunca más de dos a la vez; en la cascada el agua ya no entra en la barca y al caer hay un salpicón enorme con gotas en el visor; y la entrada de la gruta es un peñón con un kraken tallado en la roca, braseros y niebla.
- (v45.0) OnRide · **VULKAN**: el buggy sale tal cual es su modelo, sin las dos máscaras añadidas en el capó de cara al pasajero.
- (v44.9) OnRide · **cada viaje enseña su logo** arriba a la izquierda en vez del nombre escrito (VULKAN, MADMINE, WILD WATERS, CYBERTRIP, MEVI SKY y HOLIDAY WORLD), sin tapar el botón ✕ de salir; y los carteles de MEVI SKY y el horizontal de CYBERTRIP llevan ya el filo dorado.
- (v44.8) OnRide · **CYBERTRIP**: los peces de la bahía saltan de cabeza, solo en momentos puntuales y como mucho dos a la vez, cada uno con su trayectoria y su tamaño.
- (v44.7) OnRide · **VULKAN** con el ambiente de su cartel: atardecer morado y naranja, volcán en erupción todo el viaje (humo oscuro, bombas con estela, coladas por el cono), ríos de lava a los lados de la vía entre roca negra agrietada, vía de tablones gruesos sobre grava volcánica con ascuas, chispas en las curvas, tallas tiki con ojos y boca encendidos, más antorchas y selva, pavesas que cruzan por delante, peces que saltan solo a ratos (dos como mucho) y mariposas nuevas de alas dibujadas.
- (v44.6) OnRide: el buggy de **VULKAN** ya no lleva las dos antorchas delanteras; delante se ven las máscaras tiki del capó.
- (v44.5) OnRide · la carátula del juego coloca el logo ONRIDE sin pisar el rótulo «LAB».
- (v44.4) OnRide: el buggy de **VULKAN** se rehace para ser el de su cartel: estera dorada y bambú, gran máscara tallada en el morro, puerta con el 01, llantas de bronce, techo de paja a dos aguas y cuatro antorchas.
- (v44.3) OnRide · **el cartel ONRIDE es ya el logo**: en la cabecera, la barra del viaje, el menú de las gafas y la carátula del juego; y los títulos de los carteles llevan un filo dorado para leerse mejor.
- (v44.2) OnRide · **MADMINE**, los detalles que faltaban de su cartel: repisas de roca para los topos, cuerdas en los entibados y mazos de dinamita con la mecha chispeando.
- (v44.1) OnRide · **CYBERTRIP**, segunda versión: recorrido de 3 km con cima, caídas, dos lanzamientos y espirales; se atraviesan por dentro un club de fiesta (pista de luz, DJ, barra, láseres) y un megabloque de viviendas; androides articulados, aerocoches, tiburones que saltan, peces y gaviotas; nada sobre el agua; y muchos más efectos de luz y sonido.
- (v44.0) OnRide · **MADMINE** se acerca a su cartel: vía de hierro oxidado con traviesas viejas y chispas en las ruedas, grandes cristales de amatista, esmeralda y rubí que iluminan la roca, y topos que vitorean con el pico en alto al pasar.
- (v43.9) OnRide · **WILD WATERS** con el ambiente de su cartel: agua turquesa-esmeralda con más espuma, rayos de sol dorados entre los árboles, lianas, templos escalonados con glifos asomando en la selva, más cascadas junto a la grande, vía de acero oscuro sobre traviesas mojadas y un **kraken morado y simpático** (con su cría saludando en la bahía, junto al galeón).
- (v43.8) OnRide · **MEVI SKY** con el ambiente de su cartel: amanecer pastel con nubes doradas y rosadas, islas apoyadas en nubes, casitas de tejado naranja, molino de aspas rojas, globos pastel, ballenas lavanda y gaviotas blancas. Detalle en [CHANGELOG.md](CHANGELOG.md).

## Fichas de los juegos


### ENCESTA
<img src="logos/sello-ias.png" alt="Sello IAs + MEDIASERVI" width="72" align="right">

- **Sellos:** 👤 1–4 jugadores · edad recomendada +3 · sello **IAs + MEDIASERVI** (juego hecho en cowork con diferentes IAs o Superinteligencias)
- **De qué va:** tres juegos de lanzar en un cartucho. BALLHOP: la bola sube por la rampa, salta y cae en los aros. BASKET: canasta de recreativa por niveles. STREET: la misma canasta en una cancha de barrio al atardecer.
- **Jugadores y controles:** de 1 a varios, por turnos; ratón, dedo, mando o el móvil como mando. Apuntar y lanzar (en FÁCIL, BALLHOP se lanza con un toque).
- **Una idea de:** Josep · mediaservi.com
- <img src="logos/sello-ias.png" alt="" width="28" align="top"> **Coworker:** diferentes IAs o Superinteligencias. El diseño, el código, las texturas y las escenas 3D de ENCESTA están creados en un 95 % en cowork con diferentes IAs.
- **Referencias e inspiración:** las máquinas de feria de bolas y de canastas, y las canchas de barrio con vallas y muros pintados.
- **Assets:** modelos 3D de las máquinas de bolas y balón de neón · mediaservi. Texturas y escenas · dibujados por código. Fondo de STREET (cancha de barrio al atardecer) · mediaservi.

### DIANA
- **Dirección directa:** [msgame.mediaservi.com/diana/](https://msgame.mediaservi.com/diana/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +7
- **De qué va:** cinco formas de acertar al centro en un cartucho. HACHAS Y ARCO en un campamento vikingo, con viento; DARDOS de taberna a 301; AL BARREÑO, la caseta de feria que tira a Bonifacio al agua; TARTAZOS a los personajes que asoman; y BOMBEROS, con la manguera contra los fuegos.
- **Jugadores y controles:** por turnos; en TARTAZOS y BOMBEROS, todos a la vez con su móvil (cada uno con su punto de mira y sus puntos). Ratón, dedo, teclado, mando de la tele o el móvil como mando. Apuntar y lanzar; en BOMBEROS se mantiene pulsado.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** las casetas de tiro de las ferias de pueblo, el tiro con hacha y con arco de los campamentos nórdicos, los dardos de taberna (la partida de 301), el barreño de feria, los tartazos de teatrillo y los bomberos de barrio.
- **Assets:** personajes y modelos 3D, fondos e ilustraciones · mediaservi. Música (Pixabay): «Ancient Wind» · harumachimusic (sala de inicio), «Against All Gods» · joelfazhari (hachas), «Irish Jig» · musictown (dardos), «Comedy Circus» · top_sue (barreño), «Show» · kulakovka (tartazos), «Fire» · alexrockbeat (bomberos). Efectos de sonido · biblioteca de Pixabay y Freesound («Dart Thud 3» · CosmicEmbers, CC BY 3.0; «Splats» · jjxmf y «Air Puff» · waymonds, CC0); detalle en `packs/diana/fx/CREDITOS.md`. Fuentes: Luckiest Guy (Apache 2.0), Barlow Semi Condensed y Sedgwick Ave Display (OFL).

### PALOTERAPIA
- **Dirección directa:** [msgame.mediaservi.com/paloterapia/](https://msgame.mediaservi.com/paloterapia/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +7
- **De qué va:** golpear lo que sale antes de que se esconda, en cinco ambientes: HALLOWEEN, ZOMBIES, ALIENS, SPORTS y DISCO.
- **Jugadores y controles:** por turnos o a la vez; ratón, dedo, la mano ante la cámara o el móvil como mando.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** las casetas de feria de dar con el mazo, las noches de disfraces, los estadios y las pistas de baile.
- **Assets:** personajes y escenarios · mediaservi. Música · psychronic, slimeyfox, reganati, bombinsound, sound4stock, hd-studio, lnplusmusic, tolsetmusic y serhii_kliets (licencia de contenido de Pixabay; detalle en `packs/musica/CREDITOS.md`).

### PUNTERÍA
- **Dirección directa:** [msgame.mediaservi.com/punteria/](https://msgame.mediaservi.com/punteria/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +7 (HAUNTED, WESTERN, GALAXY y ALPINE) y +12 (ZOMBIELAND y WARFRONT; el cartucho único, +12)
- **De qué va:** galería de tiro con seis escenas; antes de empezar, la tarjeta de reglas enseña a qué se dispara y a qué no.
- **Jugadores y controles:** por turnos o a la vez; ratón, dedo o el móvil como mando (apuntar, disparar y recargar).
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** las casetas de tiro de las ferias y el cine del Oeste, de casas encantadas y de aventuras.
- **Assets:** personajes y modelos 3D · mediaservi; personajes de ZOMBIELAND · Robert Pinero (uso citando al autor); animales y fusil · Quaternius (CC0). Música · grumpynora, kaazoom, music_for_creators, soundtracklegends, monume, villatic_music y moodmode (licencia de contenido de Pixabay; detalle en `packs/musica/CREDITOS.md`). Efectos de ZOMBIELAND · Cyber Apps; detalle en `packs/zombieland/CREDITOS.md`.

### LUCKY DUCK
- **Dirección directa:** [msgame.mediaservi.com/luckyduck/](https://msgame.mediaservi.com/luckyduck/) (sigue valiendo /patopesca/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +3
- **De qué va:** pescar patitos de goma por el aro antes de que se acabe el tiempo; cada color vale distinto y el pirata resta.
- **Jugadores y controles:** por turnos; ratón, dedo o el móvil como mando.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** la caseta de pescar patitos de las ferias.
- **Assets:** escena dibujada por código; patitos · mediaservi. Música (Pixabay) · «Comedy Cartoon Background Music» de FreeBeatsOfficial y «Bienvenue au cirque» de Jean-Paul V; detalle en `packs/patopesca/CREDITOS.md` y `packs/circo/CREDITOS.md`.

### LA FORTUNA
- **Dirección directa:** [msgame.mediaservi.com/fortuna/](https://msgame.mediaservi.com/fortuna/)
- **Sellos:** 👤 para eventos · edad recomendada +18
- **De qué va:** una plaza de feria con tres puestos que reparten la misma lista de premios, con existencias reales: LA ADIVINA (tres cartas y la bola de cristal), LA RULETA y LA TRAGAPERRAS (tres rodillos y palanca).
- **Jugadores y controles:** uno tras otro; ratón, dedo, teclado, mando de la tele o el móvil como mando.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** las ferias circenses de antes, las tómbolas, las carpas de adivina y las máquinas de rodillos de salón.
- **Assets:** plaza, puestos, máquina, carpa, cartas y símbolos · mediaservi; la hechicera es el modelo 3D de WONDERWALK. Música y efectos · Pixabay y Freesound (CC0 y CC BY); detalle en `packs/fortuna/CREDITOS.md`.

### BOLERA
- **Dirección directa:** [msgame.mediaservi.com/bolera/](https://msgame.mediaservi.com/bolera/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +3
- **De qué va:** una partida de bolos de diez cuadros.
- **Jugadores y controles:** por turnos; ratón, dedo, teclado o el móvil como mando.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** las boleras de barrio de toda la vida.
- **Assets:** pista y bolos dibujados por código. Música · TRONIK FM, la radio de la sala (temas de Pixabay, cada uno con su autor; detalle en `packs/radio/CREDITOS.md`). OnRide · ONRIDE FM y la música de los viajes (Pixabay; detalle en `packs/onride/CREDITOS-MUSICA.md`).

### GRAFFER
- **Dirección directa:** [msgame.mediaservi.com/graffer/](https://msgame.mediaservi.com/graffer/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +3
- **De qué va:** pintar murales con espray sobre la pared; los murales se guardan y salen luego en otros juegos.
- **Jugadores y controles:** ratón, dedo o el móvil como espray.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** los murales y el arte urbano de barrio.
- **Assets:** paredes y esprays dibujados por código. Música · kromaspere, shimafm y u_98o9hlkn7r (licencia de contenido de Pixabay; detalle en `packs/musica/CREDITOS.md`).

### SHATEKI
- **Dirección directa:** [msgame.mediaservi.com/shateki/](https://msgame.mediaservi.com/shateki/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +7
- **De qué va:** tumbar a corchazos los premios del estante: solo cuenta lo que cae.
- **Jugadores y controles:** por turnos; ratón, dedo o el móvil como mando.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** el shateki, el tiro con corcho de los festivales japoneses.
- **Assets:** modelos 3D · mediaservi. Música (Pixabay) · «The Rising Sun» de kaazoom, diamond_tunes y oldways_music; detalle en `packs/shateki/CREDITOS.md`.

### CITY RUNNER
- **Dirección directa:** [msgame.mediaservi.com/cityrunner/](https://msgame.mediaservi.com/cityrunner/) (siguen valiendo /runner/ y ?juego=race)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +3
- **De qué va:** carrera a pie por la ciudad esquivando obstáculos al ritmo de la música.
- **Jugadores y controles:** ratón, dedo, teclado, el cuerpo ante la cámara o el móvil como mando.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** las carreras populares de ciudad.
- **Assets:** corredora, animaciones y ciudad · Quaternius (CC0); detalle en `packs/racer/CREDITOS.md`. Música · kulakovka (licencia de contenido de Pixabay; detalle en `packs/musica/CREDITOS.md`).

### DUSTY RUN
- **Dirección directa:** [msgame.mediaservi.com/dustyrun/](https://msgame.mediaservi.com/dustyrun/) (sigue valiendo /dirty/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +3
- **De qué va:** rally arcade en todoterreno por pistas de tierra, al ritmo de la música: esquiva fardos y vallas, recoge copas, banderas y rayos, y evita las obras y la policía.
- **Jugadores y controles:** ratón, dedo, teclado, el cuerpo ante la cámara o el móvil como mando.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** los rallyes por pistas de tierra.
- **Assets:** coches · Kenney (CC0); detalle en `packs/racer/CREDITOS.md`. Música (licencia de contenido de Pixabay; detalle en `packs/musica/CREDITOS.md`). Efectos de sonido (Pixabay): motor y choque · freesound_community, derrapes · floraphonic, frenazo · universfield; detalle en `packs/comun/CREDITOS.md` y `packs/comun/fx/fx.json`.

### RUNAS
- **Dirección directa:** [msgame.mediaservi.com/runas/](https://msgame.mediaservi.com/runas/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +3
- **De qué va:** dibuja runas en el aire para deshacer las que caen de la aurora boreal hacia el cristal que guarda un vikingo sabio, en un claro de bosque nórdico junto a un fiordo. Tormenta final y supermagia.
- **Jugadores y controles:** hasta 4 a la vez; la mano delante de la cámara, el móvil como mando (cada móvil con su varita y sus puntos), el ratón o el dedo. Al final, MVP de la tormenta.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** las runas del futhark antiguo, las auroras boreales y los fiordos del norte, y las piedras rúnicas escandinavas.
- **Assets:** vikingo sabio, lobo, oso e ilustraciones · mediaservi. Música (Pixabay): «Epic Eagle Flight» · juliush y «The Northmen Saga» · onecinematicstudio; detalle en `packs/musica/CREDITOS.md`. Efectos de sonido (Pixabay) · coghezzi, universfield y dragon-studio; detalle en `packs/comun/fx/fx.json`. Fuentes: Uncial Antiqua (OFL), Luckiest Guy (Apache 2.0) y Barlow Semi Condensed (OFL).

### TV SHOW
- **Dirección directa:** [msgame.mediaservi.com/tvshow/](https://msgame.mediaservi.com/tvshow/) (sigue valiendo /verdad/)
- **Concursos:** VERDAD o MENTIRA (su nombre sale en el idioma de la interfaz: TRUE or FALSE, VERITAT o MENTIDA) y LA CLAVE (deducir la palabra oculta con llaves de oro y de plata; cada móvil con su tablero y su teclado de letras; palabras y diccionario en es, en y ca: los diccionarios vienen de an-array-of-spanish-words y an-array-of-english-words, MIT, y de catalan-dict-tools de Softcatalà, LGPL 2.1; detalle en `packs/clave/CREDITOS.md`). LETRA A LETRA (un camino de estrellas con una definición por letra: acierta o salta, contra el reloj; por turnos o todos a la vez; ronda previa de VERDAD o MENTIRA para ganar segundos y modo presentador, que marca BIEN, MAL o SALTO desde la pantalla o su móvil; definiciones de fábrica en es, en y ca). EL GRAN SHOW (LA CADENA de respuestas, LA PRUEBA con 30 s de PLOP!, LA PARED o PREGUNTAS RÁPIDAS de 4 opciones y LA SUBASTA DE MEVI con tres cajas; temas de la cadena en es, en y ca).
- **Sellos:** 👤 1–4 jugadores con móvil y la sala entera con la cámara · edad recomendada +7
- **De qué va:** concurso de preguntas para showrooms, eventos y fiestas. Sale una frase y dos respuestas, una a cada lado de la pantalla; acertar suma 100 puntos y la rapidez hasta 50 más, y la pregunta comodín vale el triple. Podio final con los tres mejores. Modo equipos (izquierda contra derecha).
- **Jugadores y controles:** todos a la vez; dos pulsadores grandes en el móvil, las flechas del teclado o del mando de la tele, el ratón o el dedo y, con la cámara (Intel RealSense o cualquier webcam), la sala vota con el cuerpo: cada uno al lado de su respuesta. La imagen se procesa en el equipo y no se graba ni se envía.
- **Preguntas:** 10 packs de fábrica (es, en, ca), el pack MUNDIAL con 1.618 preguntas de Open Trivia Database (es, en, ca; CC BY-SA 4.0) y plantillas propias para cada evento, con editor e importación desde Excel en AJUSTES.
- **Voz de Mevi:** las preguntas de fábrica y sus respuestas, leídas con voz sintética propia en es, en y ca (Kokoro-82M · hexgrad, Apache 2.0; timbre con OpenVoice V2 · MyShell, MIT; catalán con Piper «ca_ES-upc_ona», corpus FestCat de la UPC, CC BY-SA 3.0 ES); detalle en [`packs/verdad/voz/CREDITOS.md`](packs/verdad/voz/CREDITOS.md). Las preguntas propias y las de OpenTDB, con la voz del navegador.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** los concursos de preguntas de la tele y los juegos de preguntas de las fiestas y los cumpleaños.
- **Assets:** escenario, focos e iconos dibujados por código · mediaservi; rótulo y carátula · mediaservi; preguntas de fábrica · mediaservi; pack MUNDIAL y PREGUNTAS RÁPIDAS · [Open Trivia Database](https://opentdb.com) (CC BY-SA 4.0), seleccionadas y traducidas por mediaservi. Música (Pixabay): «Carefree Disco Groove» · 9jackjack8 (tema común de MSGAME); detalle en `packs/musica/CREDITOS.md`. Efectos de sonido (Pixabay) · liecio, pw23check, universfield, soundreality, creatorshome y freesound_community; detalle en `packs/comun/fx/fx.json`. Fuentes: Lilita One y Barlow Semi Condensed (OFL).

### LA PARED
- **Dirección directa:** [msgame.mediaservi.com/pared/](https://msgame.mediaservi.com/pared/)
- **Sellos:** 👤 1–4 jugadores (1 o 2 a la vez; con 3 o 4, relevos por parejas: una pared cada pareja) · edad recomendada +3
- **De qué va:** la cinta te lleva hacia una pared con un hueco en forma de postura, quieta en su riel al fondo del plató. Ponte en esa postura antes de llegar: si encajas, pasas y sumas de 100 a 300 puntos; si no, la pared te arrastra. A los tres arrastrones se acaba. Al final, ticket con tu postura más absurda.
- **Jugadores y controles:** con la cámara (Intel RealSense o cualquier webcam), tu cuerpo es la silueta; la imagen se procesa en el equipo y no se graba ni se envía. Con el móvil: mantén el botón y apunta para cada brazo, y con un toque corto cambias las piernas. Con el teclado, el mando de la tele o un mando de juego: ←/→ eligen brazo o piernas y ↑/↓ los mueven. También tocando la silueta en la pantalla. Modo libre sin puntos para showroom.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** los concursos de la tele en los que hay que pasar por el hueco de la pared.
- **Assets:** plató, cinta, pared, huecos y ticket dibujados por código · mediaservi; jugador: el golfista de KRAZYGOLF con chándal, animado con Mixamo · mediaservi; rótulo y carátula · mediaservi. Música (Pixabay): «Sport Sports Rock» · lnplusmusic (tema SPORTS de PALOTERAPIA, provisional); detalle en `packs/musica/CREDITOS.md`. Efectos de sonido (Pixabay) · soundreality, freesound_community, universfield, pw23check, liecio, alexis_gaming_cam y floraphonic; detalle en `packs/comun/fx/fx.json`. Fuentes: Lilita One y Barlow Semi Condensed (OFL).

### PLOP!
- **Dirección directa:** [msgame.mediaservi.com/plop/](https://msgame.mediaservi.com/plop/) (sigue valiendo /burbujas/)
- **Sellos:** 👤 1–4 jugadores a la vez · edad recomendada +3
- **De qué va:** el plató se llena de burbujas y hay que reventar todas las que puedas antes de que se acabe el tiempo. Las normales dan 10 puntos, las doradas (rápidas) 50 y los globos, que explotan con confeti, 20. De vez en cuando PLOP regala una burbuja gigante: vuela hasta ella, la pica con el pico y estalla: 100 puntos y lluvia de burbujas.
- **Jugadores y controles:** con la cámara (cualquier webcam), tu silueta revienta las burbujas al tocarlas; la imagen se procesa en el equipo y no se graba ni se envía. Con el móvil: mueve el puntero y pulsa «Reventar». También con el dedo o el ratón en la pantalla, con el teclado o con un mando de juego. Modo FÁCIL (basta pasar por encima) y modo libre sin puntos para showroom, con tu logo dentro de las burbujas.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Assets:** plató, burbujas, globos y rótulo dibujados por código · mediaservi. PLOP (mascota, hoja de sprites y cartel) y carátula · mediaservi. El globo suena con el efecto de PALOTERAPIA. Música (Pixabay), un tema distinto en cada partida: «Bubbles» · alanajordan, «Bubbles in the Sky» · dupilupiworld, «Bubbles in the Air» · elephantgreen y «Happy Happy Music» · gr0za; detalle en `packs/musica/CREDITOS.md`. Efectos de sonido de la biblioteca común; detalle en `packs/comun/fx/fx.json`. Fuentes: Luckiest Guy (Apache 2.0) y Barlow Semi Condensed (OFL).

### ONRIDE LAB
- **Dirección directa:** [msgame.mediaservi.com/onride/](https://msgame.mediaservi.com/onride/)
- **Sellos:** 👤 1 jugador · edad recomendada +10
- **De qué va:** montañas rusas de verdad en primera persona. Eliges una de las 17 atracciones del catálogo (34 vídeos de YouTube, todos en 4K u 8K salvo uno en 1440p, y 5 viajes 360° de archivo con licencia libre) y tu asiento (primera fila, última fila, cámara VR o vídeo oficial), en plano, en 180° o en 360°. ¡SORPRÉNDEME! elige por ti, el modo infinito encadena viajes y con «Pon tu vídeo» montas cualquier vídeo de YouTube.
- **Jugadores y controles:** una persona, con el ratón, el dedo, el teclado o el mando de la tele. La radio se mezcla con el sonido del vídeo. En la franja de abajo, ⏮ y ⏭ saltan de un vídeo a otro, y la seta STOP para la imagen si alguien se marea. Con gafas de realidad virtual (Meta Quest y otras), GAFAS VR abre un menú dentro de las gafas con los viajes 360° de archivo; los de YouTube se abren en YouTube VR. La pantalla de la sala enseña lo mismo que las gafas.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Assets:** carátula · mediaservi. Vídeos: los de sus canales de YouTube (cada uno con su autor). Viajes 360° de archivo, de Wikimedia Commons: «Video 360 VR on board de Raul Sanchez en Bellpuig» · Fotos, Joel Molina · CC BY 3.0; «2021 06 12 PARA 360 Tolmin SokoleONE 2» · Sokole ONE · CC BY 3.0; «Fly Above Alaskan Glaciers in 360» · NASA Goddard · dominio público; «3-mins-in-360 on The Old Ghost Road» · 360 New Zealand Ltd · CC BY-SA 3.0; «Não veja este video 360 se tiver vertigens! Madeira - Cabo Girão» · Vasco Marques · CC BY 3.0. Radio: radio-browser.info. Viaje 3D VULKAN, con recursos CC0: rocas «Dark Rock» y «Dark Rock 02» · Amal Kumar (Poly Haven); «Lava001», «Planks037A», «Metal064» y «Gravel022» · ambientCG; farol «Lantern 01» · Rajil Jose Macatangay, barriles «Wooden Barrels 01» y caja «Wooden Crate 01» · James Ray Cock, llanta «Rusted Wheel Rim 01» · John Hutcheson y pico «Picke Dirty 01» · Dennis Halbeck (Poly Haven); detalle en `packs/onride/volcan/CREDITOS.md`. Viaje MEVI SKY: vídeo «Fly Above Alaskan Glaciers in 360» · NASA Goddard · dominio público (Wikimedia Commons); cabina, globos, pájaros y demás modelos, hechos para MSGAME; detalle en `packs/onride/mevisky/CREDITOS.md`.

### TRACA
- **Dirección directa:** [msgame.mediaservi.com/traca/](https://msgame.mediaservi.com/traca/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +7
- **De qué va:** fuegos artificiales al ritmo de la música sobre una azotea mediterránea de noche. Cada jugador lanza cohetes desde su mortero y los hace estallar dentro de las siluetas del cielo; al final, entre todos, se enciende una figura gigante. Modo Nochevieja y modo reclamo con QR.
- **Jugadores y controles:** hasta 4 a la vez; el móvil como mando, el ratón o el dedo, el teclado o un mando de consola.
- **Aviso:** antes de cada partida recuerda que los menores nunca deben manejar fuego ni pirotecnia sin la supervisión de un adulto.
- **Con:** Bluffy, el gato del antifaz.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** las tracas y castillos de fuegos de las fiestas mediterráneas y los pirotécnicos de las fiestas de pueblo.
- **Assets:** Bluffy, carátula, rótulo y fondo · mediaservi. Música (Pixabay), uno de estos temas al azar: «Disco» · electroanimals, «Disco Party» · atlasaudio, «Disco» · sub_clair, «Waka Waka Moon» · djovan y «Carefree Disco Groove» · 9jackjack8; en el modo Nochevieja, «A New Year» · starlight_music y «New Year» · artmylife; detalle en `packs/musica/CREDITOS.md`. Traca final: «Cohetes silbadores, explosiones» · impacrecords (Pixabay); detalle en `packs/wonderwalk/CREDITOS.md`. Cohetes y estallidos (Pixabay) · dragon-studio y u_xg7ssi08yr; detalle en `packs/traca/fx/CREDITOS.md`; efectos de público y victoria (Pixabay) · freesound_community, universfield, pw23check y creatorshome; detalle en `packs/comun/fx/fx.json`. Fuentes: Luckiest Guy (Apache 2.0) y Barlow Semi Condensed (OFL).

### EL MISTERIO DE EK CHUAH
- **Dirección directa:** [msgame.mediaservi.com/ekchuah/](https://msgame.mediaservi.com/ekchuah/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +7
- **De qué va:** aventura de vídeo interactivo en un templo maya: se elige guía, se entra al templo y se superan las pruebas del cetro solar antes de que se apaguen las tres antorchas. Dos rutas, la del cacao y la del jade.
- **Jugadores y controles:** ratón, dedo o el móvil como mando.
- **Una idea de:** Josep · mediaservi.com (guion y material)
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** la mitología maya, Ek Chuah (dios del cacao y de los mercaderes) y las ciudades mayas de la selva.
- **Assets:** vídeos e ilustraciones · mediaservi. Música (Pixabay): «The Jungle Citadel» y «Temple of the Sun» · onecinematicstudio. Efectos de sonido (Pixabay) · sergequadrado, fronbondi_skegs y freesound_community; detalle en `packs/comun/fx/fx.json`.

### WONDERWALK
- **Dirección directa:** [msgame.mediaservi.com/wonderwalk/](https://msgame.mediaservi.com/wonderwalk/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +3
- **De qué va:** un cuento interactivo en 3D: Mevi recorre el camino hasta un castillo inspirado en el de Cardona para recuperar, varita en mano, todo lo que los ladrones han escondido antes del gran banquete. Por el camino aparecen la Torre de la Minyona, la leyenda de Adalés y las cuevas de sal.
- **Jugadores y controles:** de 1 a 4, por turnos, con tres niveles (Fácil, Normal y Difícil); ratón, dedo, teclado o el móvil como varita mágica, conectado por código QR. El cuento inicial se puede escuchar narrado en español, catalán e inglés, con voces sintéticas.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** el castillo de Cardona (Bages), la Torre de la Minyona, la leyenda de Adalés y la Muntanya de Sal, en recreación libre.
- **Assets:** personajes y modelos 3D propios · mediaservi; detalle en `packs/wonderwalk/CREDITOS.md`. Dossier de prensa: [mediaservi.com/premsa/wonderwalk/](https://mediaservi.com/premsa/wonderwalk/)

### MEVILAND
- **Dirección directa:** [msgame.mediaservi.com/meviland/](https://msgame.mediaservi.com/meviland/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +3
- **De qué va:** el reino de fantasía de Mevi, en 3D y en primera persona: la gran plaza de la muralla al atardecer y cuatro mundos (Fantasía, Absurdo, Golosinas y Feria) con doce pruebas, puertas trampa y cuatro finales, uno secreto.
- **Jugadores y controles:** ratón, dedo, teclado o el móvil como mando.
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** el Castell de Montsoriu (Montseny), en recreación libre, y las ferias y los desfiles de pueblo.
- **Assets:** personajes y objetos · mediaservi; árboles · Quaternius (CC0); chispas · Kenney (CC0). Música (Pixabay): «Echoes of Brass 1» · surprising_media y «Circus Comes to Town» · moonpub. Efectos de sonido (Pixabay) · floraphonic y freesound_community. Fuentes: Bowlby One, Berkshire Swash, Dancing Script y UnifrakturMaguntia (OFL). Detalle en `packs/meviland/CREDITOS.md`.

### KRAZYGOLF
- **Dirección directa:** [msgame.mediaservi.com/krazygolf/](https://msgame.mediaservi.com/krazygolf/)
- **Sellos:** 👤 1–4 jugadores · edad recomendada +3
- **De qué va:** tres formas de jugar al golf en un cartucho: KRAZY (doce hoyos en la «Casa de fiesta», del dormitorio y la cocina a la piscina, el cine, la bodega y la pista de baile, con una pelota absurda que sale en la ruleta), MINIGOLF (doce hoyos de minigolf de jardín) y SIMULADOR (simulador de sala: campo de 3 o 12 hoyos con viento, arena y agua, campo de prácticas con dianas, MÁS CERCA y DRIVE MÁS LARGO, con los datos de cada golpe como en un monitor de lanzamiento). El golfista de la carátula juega cada golpe con su palo.
- **Jugadores y controles:** por turnos en cada hoyo, con el marcador de todos; ratón, dedo, teclado o mando de la tele (tres pulsaciones), el móvil como palo y, en el SIMULADOR, monitores de lanzamiento reales por el puente local (`tools/puente-golf.mjs`, con token y solo en este equipo por defecto).
- **Una idea de:** Josep · mediaservi.com
- **Coworker:** Diferentes IAs o Superinteligencias.
- **Referencias e inspiración:** los minigolf de jardín de toda la vida y los campos de golf junto al mar.
- **Assets:** golfista riggeado con Mixamo (animaciones putt, drive y chip); modelos 3D · Kenney, Minigolf Kit (CC0) y Kay Lousberg, KayKit Furniture Bits (CC0). Música (Pixabay): «Funny Bouncy Cartoon Mischief» · alex-morgan. Efectos de sonido (Pixabay) · freesound_community, floraphonic y ribhavagrawal. Fuentes del título: Lilita One y Fredericka the Great (OFL). Cielo, agua, hierba y texturas del SIMULADOR, hechos por código. Detalle en `packs/krazygolf/CREDITOS.md`.

## Licencia y aviso legal
Código abierto bajo la licencia **GNU GPL v3** (ver `LICENSE`): puedes usarlo, modificarlo y distribuirlo, también en eventos comerciales, siempre que las versiones modificadas que distribuyas sigan siendo abiertas con esta misma licencia.

**Excepción, las preguntas de OpenTDB:** `packs/verdad/opentdb.js` reúne preguntas de [Open Trivia Database](https://opentdb.com) (PIXELTAIL GAMES LLC y su comunidad), seleccionadas, traducidas al castellano y al catalán y adaptadas por mediaservi. Estos datos son **CC BY-SA 4.0**, no GPL-3.0: [creativecommons.org/licenses/by-sa/4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Quien los reparta o los cambie debe citar la fuente y mantener esa licencia; detalles en [`packs/verdad/LICENCIA-OpenTDB.md`](packs/verdad/LICENCIA-OpenTDB.md).

Software gratuito, hecho por afición y ofrecido «tal cual», sin garantías.
[Aviso legal](LEGAL.md) · [Garantías](DISCLAIMER.md) · [Privacidad](PRIVACY.md) · [Cookies](COOKIES.md) · [Licencia GPL-3.0](LICENSE)

Proyecto de [mediaservi.com](https://mediaservi.com) · parte de [AVHUB](https://avhub.mediaservi.com).
