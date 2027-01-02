# MSGAME · historial de cambios

## v53.99
- MADMINE · carátula corregida como máster nueva (aprobada por Josep el 02-01-2027): el logo ONRIDE limpio recolocado sobre la máster elimina la mancha marrón que tapaba la «D»; resto de la ilustración intacto. Derivadas regeneradas desde la máster nueva (cuadrada 1024×1024, 4:5 1080×1350, 16:9 1280×720, 9:16 con bandas difuminadas y la variante -beta con su pegatina). Los carteles de packs/onride/carteles/ ya llevaban el logo limpio y no se tocan.

## v53.98
- Caratulas de la home rehechas con la norma de Josep: una sola master vertical 2:3 (848x1264) por juego y el hueco de la estanteria ajustado a esa proporcion. Fuera la banda negra superior: el cartel ocupa la tarjeta entera y el logo MS y la pegatina de jugadores bajan a la fila inferior, alineados con el sello de edad. La marca BETA ya no va horneada sobre el cartel ni tapa el logo de ONRIDE: la dibuja la composicion en la fila inferior (o como cinta lateral fina si no cabe). Masters normalizadas a 2:3 sin estirar: EK CHUAH, MEVILAND y RUNAS adoptan su cartel completo; LA FORTUNA y ENCESTA extendidas por reflejo inferior, LA PARED y ENCESTA BASKET reencuadradas, ONRIDE LAB extendida; las variantes de PUNTERIA y PALOTERAPIA tienen por fin master 2:3 propia (el 9:16 queda como derivado de redes). Viveza corregida en la propia master de MEVI SKY, PLOP!, CRUZADAS y WILD WATERS, y derivados regenerados desde cada master nueva. Todo en beta, pendiente del OK de Josep.


## v53.92
- EK CHUAH v47.5.2 en producción: corregido el orden de la secuencia del cetro en la apertura (error de línea de tiempo cazado por Josep jugando la beta con Naomi). Ahora primero suena la intro del guía -«¡Mira! El templo de Ek Chuah se está abriendo. Toma el cetro solar…»- y después se ve la entrega del cetro; antes el jugador recibía el cetro antes de que el guía se lo ofreciera. La cadena de apertura es compartida, así que el arreglo vale igual para Naomi y para Eduardo. Mapa de precarga alineado al nuevo orden; nada más de la v47.5.1 se ha tocado. Verificado jugando en beta con los dos guías: orden intro (oferta) → entrega → puerta → antorcha → descenso, 0 excepciones.

## v53.91
- EK CHUAH v47.5.1 en producción: revisión de los fallos que Josep encontró jugando la v47.4. Solape de voces cerrado (cada voz resuelve su propia promesa y un rechazo tardío al cambiar de escena ya no duplica la voz siguiente ni cuelga el canal); la apertura del templo suena con su tema (tramo santuario, «Temple of the Sun», desde que entra el vídeo de la puerta, no la música inicial); el audio nativo del vídeo de la puerta vuelve (el fichero integrado había perdido la pista de sonido: sustituido por el máster aprobado, con el golpe de la piedra); salto de vídeo sin excepciones al pulsar «Saltar» antes de que carguen los metadatos; y nivel FÁCIL rehecho para niños de 5-6 años (secuencias más cortas y lentas — el Simón de Jade pasa a 2 rondas de 2/3 a 1400 ms —, tiempo ×2, fallar no quita antorcha y agotar el tiempo reinicia el reloj sin fallo). MEDIA y DIFÍCIL, sin cambios. Verificado jugando en beta: 5 rutas completas, 0 solapes de voz y 0 excepciones.

## v53.90
- MADMINE · traqueteo adaptativo: los golpes de engranaje que eligió Josep (6 muestras recortadas de su archivo) suenan por distancia recorrida, con intensidad y ritmo según la velocidad y el tramo (más en la caverna y con eco, menos en el pozo), y callan en paradas, en el aire, en el ascensor y en la subida de cadena. El bucle amb-rodar sale del montaje (era el ruido continuo de fondo) y la cadena queda confinada a su mecanismo. La audición fina queda para Josep.
- DUSTY RUN · las flechas del teclado ya llegan al juego cuando se juega embebido en la consola: el juego reclama el foco (canvas con tabindex) al mostrar el menú, en cada gesto dentro del juego y al empezar la cuenta atrás, sin tocar WASD, el táctil ni el resto de escenas.

## v53.89
- EK CHUAH v47.4 en producción: las huérfanas quedan conectadas. Clips nuevos del pasadizo del cacao (las tres vasijas: agua, sol y luna) y de la piedra de moler (los tres canales con sus compuertas), con las zonas recalibradas sobre los fotogramas finales de los clips: disparar a la vasija del agua o a la lunar suena noAgua/noLuna, y a los canales laterales del metate, noMolienda; el canal del sol con la compuerta cerrada sigue dando noPuerta y, al agotarse el tiempo en cada escena, noVasija/noMoliendaFin. Verificado jugando sobre el árbol fusionado: ruta Sol completa (2670 pts con las interceptaciones) y ruta Jade completa (2350 pts).

## v53.88
- Fusión de las ramas main y beta (27-12-2026): todo el trabajo de beta pasa a producción reconciliado con lo publicado en main, sin perder ningún cambio de ninguna rama. EK CHUAH v47–v47.3 completo en la consola (apertura con el cetro del guía elegido, puerta-rampa, tributo Zoomorfo, cierre de voces con la línea del túnel y el arreglo de la tecla «D»), carátulas aprobadas del 26-12 en la home (Paloterapia, Puntería y sus variantes, Zombieland v3), sello «IAs + MEDIASERVI», canonical SEO y service worker en v53.88. Las grabaciones noAgua/noLuna/noMolienda quedan en el pack sin conectar (los clips de vasijas y molienda no muestran los objetos que las harían sonar; pendiente de decisión).

## v53.85
- HOLIDAY WORLD · rediseño parcial, SOLO EN BETA (HW-24, HW-61, HW-48, HW-40 y presupuesto de triángulos): sin rótulo duplicado ni «LAS FIESTAS» en el hall, textos v2 de las 7 fiestas en el pergamino (la voz sigue siendo la anterior), túneles de los portales con sillares de piedra y ventana corta de zonas vecinas en pantalla plana con hall (picos de 770 k a 450 k). Quedan sin desarrollar las 8 puertas por hilos, escenas hobbit y taller, póster en la pared y banderas (ver informe en REVISION_IAS).

## v53.84
- Créditos · el «coworker» pasa a decir «diferentes IAs o Superinteligencias» en todos los juegos (es/en/ca), README y fichas; sello nuevo «IAs + MEDIASERVI» (logos/sello-ias.png/svg) y cinta BITIAS en la sala.

## v53.83
- VULKAN · correcciones de memoria y cueva, SOLO EN BETA (nota real 40/100, no terminado): al cerrar el viaje se liberan los mipmaps KTX2 y se retiran scripts y globales ORVULKAN; ORVULKAN_DEBUG solo con ?vdebug=1; ménsulas de hierro finas y oscuras sin tirantes diagonales, menos riostras en los caballetes, cueva más clara, mecha del TNT parda oscura; buggy decimado de 6,0 a 2,6 MB. Abiertos: antorchas inclinadas, roca de lava facetada, tablones de cueva, 0,8–1,2 M triángulos, fuga residual (~29 MB por ciclo), Quest 3 y sonido sin verificar.

## v53.82
- MEVILAND · sexta tanda de pulido (sigue en curso): las fichas de la Sopa de Letras ya no se hunden en el caldo (se veían cortadas por la mitad); la pantalla final deja ver la escena (la bola de nieve con sus fuegos ya no queda tapada por un velo casi opaco).

## v53.81
- MEVILAND · quinta tanda de pulido (sigue en curso): Biblioteca convertida en sala de torre cerrada con estanterías altas, tapices y lámpara de velas; Río de Chocolate con brillo líquido y caramelos en tres carriles que ya no se cruzan; Cueva de Cristales con prismas tallados, roca con relieve, estalagmitas y guijarros; castillo de la plaza con cornisas, zócalo y almenas biseladas, y fuente con chorros; feria de las salas con valla de lona, casetas y carpas; guirnaldas y fuegos en la Montaña (antes no llegaban a encenderse); estrella pequeña en el capó del coche; estrellas que encogen al pasar junto a la cámara; reyes visibles en el palco; ficha de color junto a la barra de progreso y Mevi entera en la Lavadora. Pendiente: arte de la sopa y de los finales, y comprobación en móvil vertical, gafas y mando.

## v53.80
- MEVILAND · cuarta tanda de pulido (sigue en curso): caramelos del Río de Chocolate medio hundidos y con su onda; toldo del carrusel de lona con caída curva y faldón de festones; columnillas torneadas con sombra en los túneles; suelo de Fantasía sin costura; fuegos artificiales de colores sin destello blanco. Pendiente: arte de varias salas y comprobación en móvil vertical, gafas y mando.

## v53.79
- MEVILAND · tercera tanda de pulido (sigue en curso): noria nueva en la Feria y en la montaña rusa (dos aros, radios hasta el aro, cabinas redondas con techo, bombillas y caballetes con zapata); cipreses de jardín en macetones de piedra en la plaza; pilastras de piedra con basa y capitel en los túneles; roca de la Cueva de los Cristales con estratos, grietas y vetas; fuegos artificiales con estela limpia; traviesas de la montaña rusa apoyadas en la viga y capó del coche con franja y salpicadero; copa final más grande. Pendiente: arte de varias salas y comprobación en móvil vertical, gafas y mando.

## v53.78
- MEVILAND · segunda tanda de pulido (sigue en curso): puertas de Nonsense rehechas como neveras retro esmaltadas de colores, con dos hojas, tiradores cromados, placa e imanes de letras; en la montaña rusa la vista va fija al coche (centrada y a nivel) y gira menos al mirar a los lados; dianas del tiro que se levantan en su sitio sin solaparse; postes del carrusel hasta el toldo; baldas de cristal visibles en la nevera; estalactitas unidas a la bóveda; almenas con sillares y bombillas de túnel con volumen; letras de la sopa más bajas, siempre dentro de la olla. Pendiente: arte de varias salas y comprobación en móvil vertical, gafas y mando.

## v53.77
- MEVILAND · versión intermedia de pulido (sigue en curso): montaña rusa con coche nuevo alineado con la vía, vía de acero continua con soportes apoyados y cámara desde el asiento; relojes de pared completos y bien colocados en el pasillo y los muros de Nonsense (uno por hueco); torres redondas con tejado de pizarra; río de chocolate marrón; nevera sin objetos flotando; galletas con volumen; carrusel con suelo y eje nuevos; copa final sobre pedestal; letras de la sopa siempre dentro de la olla; marcador con fondo; créditos en el idioma elegido. Pendiente: arte de varias salas (cristales, sopa, fachadas de Nonsense) y comprobación en móvil vertical, gafas y mando.

## v53.76
- WILD WATERS (BETA) · cocodrilo del río como pidió Josep: viene nadando por el agua hacia la barca con solo el lomo, los ojos y el hocico fuera, abre la boca (cabeza algo alzada, dientes y paladar a la vista) y pasa de largo por la izquierda a 3 m; ya no salta ni se alza. Banderas de la cueva con más malla y doble onda.

## v53.75
- WILD WATERS (BETA) · tanda de la lista de Josep del 17-12: quitado el «doble halo» de proa (cintas en V y media luna de espuma), estela de espuma más estrecha; lo sembrado se funde con la bruma en el borde del alcance (sin «crecer» delante de los ojos); nenúfares se apartan 4 veces menos; guacamayos que graznan al pasar y gaviotas en la bahía; cañonazo más fuerte; chapuzón de la gran caída sincronizado con el golpe de proa; músicas de tensión en la subida y en la caída; piratas más pequeños; mapa del andén sin travesaños que lo cortan, con pies propios; cauce de vuelta excavado desde el túnel (el agua ya no flota sobre la hierba). Reglas WW-53 a WW-60.

## v53.74
- OnRide (BETA) · modo gafas común (`?q=gafas` / XR real, módulo onride-gafas.js): presupuesto 150 llamadas / 500 k tri en los 6 viajes salvo MEVI SKY (estación, parcial); estación y encargado completos, pies asentados. Escritorio sin cambios.

## v53.73
- VULKAN (BETA) · hueco de la malla de la cueva junto al núcleo rellenado con cúpula de roca (regla VK-F22); la mancha negra ya no se ve.

## v53.72
- VULKAN (BETA) · micro-pase ronda 15: g de botes ≈0,75 g y reglas F1..F21 en los docs, costra del domo más oscura y cálida, bloques menos facetados. Mancha negra de la cueva: pendiente (resuelta en v53.73).

## v53.71
- VULKAN (BETA) · último pase ronda 14: pilar horneado s10011 quitado, anillo de costra del domo deformado centrado (sin falda de pinchos), piedras de antorcha con volumen, bloques de lava suaves, LEEME coherente (botes .2 ≈0,75 g estimado, reglas VK-F1..F21).

## v53.70
- VULKAN (BETA) · micro-pase ronda 13: base de piedras en las antorchas, cabeceo del salto con SOFTK.salto, gP suave, prueba_luau segura.

## v53.69
- VULKAN (BETA) · ronda 12: rocas de lava y cimientos suavizados (SphereGeometry indexada), culling del domo/costra, SOFTK.sala, viñeta bal*3, cifras ≈26 k tri.

## v53.68
- Monitor del Home · clips al día (BETA): regrabados con el juego actual los clips que habían quedado obsoletos: CITY RUNNER (corredora riggada y ciudad 3D, antes la versión primera low poly), DUSTY RUN (rally 3D actual), BALLHOP y BASKET (recreativas nuevas), LUCKY DUCK (antes PATOPESCA), VULKAN y WILD WATERS (vehículo actual, a mitad de recorrido, con la barra y la pegatina BETA). 512×384, 20 fps, 7 s, sin audio. Pendientes de regrabar (el aviso los lista): MEVILAND y HOLIDAY WORLD.
- AVISO de clips desfasados: `tools/clips/clips.json` guarda, por clip, sus fuentes visuales, su rev y el sello (versión + huella) con que se grabó; `node tools/clips/clips.mjs comprobar` lista los desfasados (huella cambiada, rev subida con `subir`, sin sello o muy antiguo) y la puerta `antes-de-publicar.sh` lo muestra en el paso 1c sin bloquear. Grabadores con reloj virtual a 20 fps: `tools/clips/grabar.mjs` (juegos) y `tools/clips/viaje.mjs` (viajes OnRide); hoja lado a lado con `tools/clips/hoja.sh`. Norma en fuentes/regresion/LEEME.md.

## v53.67
- VULKAN (BETA) · ronda 11: domo/costra suavizados (≈26 k tri), fragmento flotante de la cueva quitado, postes de antorcha hundidos, confort VR (zf, DON.bal/cab en la viñeta), g como estimaciones, prueba_luau segura, reglas VK-F14–F18.

## v53.66
- HOLIDAY WORLD (BETA): montes de Hong Kong, Río y Tokio rehechos en Blender (terreno suave con relieve); los 41 GLB se cargan tras empezar el viaje (arranque más rápido) y, si falta alguno, se usa el dibujo antiguo completo; correas doradas atan la olla al dragón; `M.dragonListo()`.

## v53.65
- VULKAN (BETA) · JOIN.L 15 m.

## v53.64
- VULKAN (BETA) · traviesas de la cueva más claras (tinte .34/.235/.17).

## v53.63
- VULKAN (BETA) · `DON.kurv` no cruza el empalme n1 (pico falso de viñeta/chirrido/balanceo).

## v53.62
- VULKAN (BETA) · brazos de ukelelista y percusionista fuera del instrumento (pose nueva + `fuentes/onride-volcan/prueba_luau.js`, resultado «sin penetraciones»: ukelele antebrazo .104 m, ipu .132 m).

## v53.61
- HOLIDAY WORLD (BETA) · dragón y ciudades REHECHOS con modelos de Blender (nada de prismas): dragón chino con escamas en relieve, cabeza con colmillos, cuernos, melena y ojos, cresta de llamas; 36 monumentos de las 9 ciudades (IFC, Banco de China, Ópera y puente de Sídney, Tokyo Tower, Fuji, Burj Khalifa, Big Ben, Tower Bridge, London Eye, Shard, Cristo, Libertad, Empire State, Brooklyn, Sagrada Família, Font Màgica…) y 4 edificios genéricos instanciados; el caldero se asienta sobre una montura en el lomo del dragón; el encargado de la estación pisa un andén de tablones (antes colgaba en el aire). Carga ~14 MB de GLB (packs/onride/holidayworld/dragon y ciudades); si faltan, vuelve el dibujo antiguo. Medido (un ojo, pantalla plana): 37-98 llamadas, 252k triángulos. Solo beta.

## v53.60
- VULKAN (BETA · histórico, la cifra de triángulos quedó superada por ≈26 k en v53.66) · v53.60 · norma de calidad Blender: el domo de lava pasa de 40×16 a 96×40 con tres octavas de ruido y UV equidistantes (sin vetas estiradas), la costra y los 7 bloques ganan relieve (icosaedros subdivididos, anillo 16×64), normales suaves y color por vértice (roca oscura, grietas incandescentes y resplandor hacia el domo). ≈13 k triángulos en 2 mallas (antes ≈2 k). Sin medir fps en gafas.

## v53.59
- Sala 3D · voz de Mevi: siete frases regrabadas, elegidas por Josep oyéndolas (EK CHUAH es, ZOMBIELAND es, ALPINE es/ca, CITY RUNNER ca, MADMINE ca, HOLIDAY WORLD ca), y subtítulo catalán de MADMINE.
- MEVILAND (BETA) · norma de calidad Blender: lavadora (ojo de buey abierto, tambor perforado, mandos), interior de la nevera (baldas de cristal, cajones, botellas, carámbanos) y estrellas 3D de la montaña, modelados con bpy (`fuentes/meviland-modelos/`); calcetines mayores y bloques de hielo con más contraste.

## v53.58
- Voz de Mevi (BETA): 7 frases regrabadas y elegidas por Josep — es 03 EK CHUAH, 08 ZOMBIELAND, 09 ALPINE; ca 09 ALPINE, 10 CITY RUNNER, 15 MADMINE («Endinsa't a la mina, amb compte!», con subtítulo catalán nuevo) y 19 HOLIDAY WORLD. Sustituidos 7 mp3 y sus duraciones; las otras 44 frases no se tocan.

## v53.57
- HOLIDAY WORLD (BETA): dragón chino de Fin de Año tras el mundo de Nochevieja. Vuelo de 345 s sobre nueve ciudades (Hong Kong, Sídney, Tokio, Dubái, Madrid, Londres, Río, Nueva York y Barcelona) con rótulo es/en/ca, fuegos propios, campanadas y su monumento; con «movimiento reducido» los fuegos y la ondulación bajan. Créditos de la música del hall y los túneles. Rendimiento medido con un ojo en pantalla plana (máx. 90 llamadas); en gafas sin medir.

## v53.56
- HOLIDAY WORLD (BETA) · la zona del dragón se llama siempre `SN.zona(za.id)` (regla HW-14); el mapeo dragón→música de fuegos vive dentro de `SN.zona`. Sin cambios audibles.

## v53.55
- MEVILAND (BETA) · estrellas de la montaña un 40 % mayores con halo, Mevi más hacia dentro de la pantalla y cueva de cristales con charcos de luz de colores.

## v53.54
- MEVILAND (BETA) · Mevi algo menos grande (+10 % en vez de +20 %) para que no se recorte en los bordes.

## v53.53
- MEVILAND (BETA) · pase de arte: lavandería cósmica (espuma, pompas, botes de detergente, luz del tambor), nevera con carámbanos, rayo de luz y niebla fría, montaña con planeta anillado, noria iluminada y guirnaldas, y Mevi un 20 % más grande.

## v53.52
- MEVILAND (BETA) · el récord de tiempo ya no se guarda en pruebas ni demo y se valida (sin NaN), y solo se guardan pegatinas de salas reales.

## v53.51
- VULKAN (BETA) · v53.51: la cámara ya no se teletransporta en el empalme interior→exterior (s≈1243,5: salto de 1,86 m y 15° absorbido en 8 m, `JOIN`) y los botes en gafas/confort bajan (`SOFTK.botes` .35 → .2). Sin medir con gafas.

## v53.50
- HOLIDAY WORLD (BETA) · dragón, lote 12: líneas largas partidas (ninguna >200 caracteres), la prueba de vuelo exige 12 campanadas en Madrid y Londres y rango en Tokio, nota de estéreo y cuenta simbólica de Tokio en el doc. Solo beta.

## v53.49
- VULKAN (BETA) · v53.49: docs y comentarios al día con los valores reales (giro real ≈28°/≈14°, g con dos cálculos, entradas anteriores marcadas «histórico»), unidades de `DON.kurv` (yaw·V, rad/s) aclaradas, lava del domo menos saturada (1,45 → 1,2) y costra más oscura.

## v53.48
- HOLIDAY WORLD (BETA) · dragón, lote 11: Fuente Mágica de Barcelona con chorros más altos y visibles, llaves redundantes de FXC fuera, líneas largas partidas, la prueba de vuelo comprueba campanadas (Tokio, Madrid, Londres) y cifras de rendimiento corregidas en el doc. Solo beta.

## v53.47
- HOLIDAY WORLD (BETA) · dragón, lote 10 (calidad de código y pruebas): efectos por ciudad en una tabla `FXC`, textos unificados en `TXT` (es/en/ca), líneas largas partidas, empalme del bundle por script (`empalma-dragon.py`), verificador ampliado y nueva prueba de vuelo completo en navegador (`prueba-dragon.cjs`: 9 ciudades en orden, ≤150 llamadas de dibujo, sin errores), Fuente Mágica de Barcelona más visible. Sin cambios de aspecto. Solo beta.

## v53.46
- HOLIDAY WORLD (BETA) · dragón, lote 9: rótulo de 3 líneas (título 64 px, subtítulo 46 px, línea dorada 60 px con campanadas ♪ n/N y «→ ciudad siguiente»), despedida en Barcelona («Gracias por volar con nosotros» es/en/ca), velas de los juncos de Hong Kong más oscuras con farol, carteles de Shibuya más pequeños, taxis con cabina y luz, textos en tabla (NCAMP/TCAMP) y `ocultaLejanas`/`lineaExtra` fuera de z.ani, verificador ampliado. Solo beta.

## v53.45
- VULKAN (BETA) · el núcleo de lava pasa a estar DELANTE de la vía (domo radio base 8 m, máx. 10,2 m con costra, en (3, −89), ~30° del rumbo, a 8,5 m del eje) tras comprobar sobre ruta.json que el anterior quedaba a 60–136° del rumbo y el tope de giro saturaba; la cámara gira hacia él en s 676–728 con rampa de 24 m (pantalla hasta 60°, gafas/confort hasta 23°). Sin solape con salto, botes ni derrumbe. Aceleraciones verticales de los botes solo con modo suave (gafas o confort). Sin cambios de audio.

## v53.44
- HOLIDAY WORLD (BETA) · dragón, lote 8: rótulo un 16 % mayor con la ciudad siguiente en todas, velas de los juncos como conos, menos carteles rojos y taxis más grandes en Nueva York, rótulo reescrito en funciones legibles y verificador que también comprueba las 9 ciudades y sus textos es/en/ca.

## v53.43
- MEVILAND (BETA) · segunda ronda de jueces: fuga de texturas corregida (sombras y esqueletos liberados; 72 texturas estables tras 4 ciclos de salas), pegatinas ilustradas (12 dibujos) con pistas en el álbum, trampa de foco y botones de la esquina inertes bajo los paneles, pausa que oculta el pergamino, pantalla final sin desbordes en 844×390, tipografías mínimas de 11-12 px, fusión de mallas estáticas por firma de material y `?v=` de los scripts al día.

## v53.42
- HOLIDAY WORLD (BETA) · dragón, lote 7: rótulo en tres líneas (el subtítulo de campanadas y el aviso de la ciudad siguiente van en su línea y más grandes), balizas pequeñas en lugar de bloques rojos planos, taxis en Nueva York, Burj Al Arab en Dubái y verificador de que el bundle coincide con la fuente (fuentes/onride-holidayworld/verifica-dragon.js).

## v53.41
- HOLIDAY WORLD (BETA) · dragón, lote 6: ventanas propias por ciudad (frías en HK/Sídney/Tokio, cálidas y grandes en Dubái/Madrid/Barcelona), subtítulo de campanadas (♪ n/N) y aviso de la ciudad siguiente en el rótulo, fuegos a la mitad y fuente sin parpadeo rápido con movimiento reducido, torres venecianas flanqueando la fuente, rastro del dragón sin asignaciones por fotograma.

## v53.40
- VULKAN (BETA) · pase hacia el 90: domo NU (perfil con ruido ×1,23, ext 14, a 12,3 m del eje de la vía) con halo ancho y bloques marrón oscuro; la cámara gira hacia él en s 676–722 (MIRA, fuera del salto y los botes; SOFTK.gira .8 / giraS .35, tope .8 / .4 rad); `SOFTK.botes` .35; `prueba_ruta.py` mide el radio real. Cifras de g en el README (solo h y x, sin gafas).

## v53.39
- HOLIDAY WORLD (BETA) · dragón, lote 5 (revisión de código): el horizonte de Madrid ya respeta la ruta, rastro del dragón sin desplazamientos costosos, el rótulo se desvanece al alejarse, cabeza del dragón un 40 % mayor, haces de Hong Kong más anchos y menos ondulación con movimiento reducido.

## v53.38
- HOLIDAY WORLD (BETA) · dragón, lote 4: Cristo, Big Ben, torre del reloj de Madrid y Estatua de la Libertad mayores, pinchos del Parlamento más discretos y rótulo de ciudad un 30 % mayor.

## v53.37
- HOLIDAY WORLD (BETA) · dragón, lote 3: Torre de Tokio y Cristo por delante del rumbo, Banco de China alejado, haces de luz en Hong Kong, Estatua de la Libertad, torres venecianas con pilastras y guirnalda, ventanas en Correos y el Parlamento, solo se dibuja la ciudad cercana (menos llamadas y sin cameos de otras ciudades), subtítulo del rótulo ajustado al panel y más opaco.

## v53.36
- VULKAN (BETA) · pase completo hacia el 90: domo de magma NU (centro 17,−120; radio real 13 m; a 13 m del borde de la vía) con costra y bloques en una geometría fundida; la cámara gira hacia el núcleo en la bajada (`SOFTK.gira` .5; .2 con suave); `SOFTK.botes` .45; `kurv` → `DON.kurv`; `prueba_ruta.py` mide el radio real (ext); reglas VK-F8/F9/F10/F11.

## v53.35
- HOLIDAY WORLD (BETA) · dragón de fin de año (v53.31–53.35 reunidas): 9 ciudades (Hong Kong a Barcelona), capa de color propia por ciudad, Cristo, torre del reloj de Madrid, puente y Ópera de Sídney, dragón más detallado, rótulo es/en/ca más alto y grande; el dragón se oculta al salir, la campana ya no se duplica y suena la música de fuegos.

## v53.34
- MEVILAND (BETA): las piezas fijas de la plaza y del patio del desfile que comparten material se funden en una sola malla (menos llamadas de dibujo, imagen idéntica), niebla más cercana en las salas del Absurdo para que el damero deje de repetirse hasta el horizonte y aviso de la mitad de Mevi que no se pierde.

## v53.33
- VULKAN (BETA) · último parche hacia el 90: domo de magma r14 irregular con costra y fragmentos; `botes` con sin² (sin cúspides) y suavizado; pulso final del descarrila ×.5 en suave y ancho; descarrila a 1,1 rad/m y componente de alta frecuencia ×.15 en suave; `MIRA` agrupa el tramo de la mirada. Medición (jueces R5, diferencias a 0,1–0,2 s): salto con suave ≈1,0–1,25 g, lateral del descarrila 0,7–0,9 g; picos residuales sin medir con gafas.

## v53.32
- HOLIDAY WORLD (BETA) · dragón, ronda 1 de jueces: el dragón se oculta al salir (antes seguía dibujándose en el hall: ~45 llamadas de más), la campana del dragón ya no la pisa la antigua (sonaba ~10 veces más fuerte), el dragón suena con la música de fuegos y el rótulo de ciudad sube y gana tamaño.

## v53.31
- HOLIDAY WORLD (BETA) · DRAGÓN DE FIN DE AÑO: tras la Nochevieja aparece el dragón chino, gira y se pone bajo el caldero; vuelo de 345 s sobre 9 ciudades (Hong Kong, Sídney, Tokio, Dubái, Madrid, Londres, Río, Nueva York, Barcelona la última) con rótulo es/en/ca, fuegos, campanadas y el reloj de cada una. Medido en un ojo: 33–54 llamadas y 110–135k triángulos. Sin probar aún en gafas ni oído el sonido.

## v53.30
- VULKAN (BETA) · camino al 90: domo de magma (núcleo de lava) con halo en el lago de la gran sala, visible de frente en la bajada (t≈98–104 s); `soft()` depende de gafas reales (XRON), no de `navigator.xr`; descarrila sin `abs(sin)` (sin cúspides), rampa .32 y salto ×.5 en suave; constantes `SOFTK`; `prueba_ruta.py` y reglas VK-F9/F10.

## v53.29
- VULKAN (BETA) · camino al 90: en la bajada al lago de la gran sala (t≈98–104 s) el cabeceo baja la vista hacia el núcleo de lava, que ahora ocupa el centro del encuadre; en gafas/confort el descarrilamiento y el salto se suavizan (≤ ~1,2 g); constantes de la viñeta agrupadas en `VIN`. Medido: con `?confort=1` los bordes de la imagen se oscurecen un 33 % y el centro no cambia.

## v53.28
- VULKAN (BETA) · ronda 3 de jueces: la vibración fina de 30 Hz se atenúa en gafas (×.45) y en confort (×.2), y la viñeta se libera al salir. Modo confort: `?confort=1` (o movimiento reducido) baja baches al 50 %, cabeceo y balanceo al 60 % y la viñeta base a .4; `?confort=0` lo apaga.

## v53.27
- VULKAN (BETA) · confort en gafas: viñeta dinámica (se cierra con las curvas, el salto y las sacudidas), modo confort (`?confort=1` o movimiento reducido: baches, cabeceo y balanceo a ~50 %), cabeceo con tope y el salto despega con rampa (sin velocidad vertical brusca). Prueba ejecutable de la ruta: `fuentes/onride-volcan/prueba_ruta.py`.

## v53.26
- VULKAN (BETA) · ronda 2 de jueces: corregida la luz del volumen (`vol` de ruta.json se conservaba viejo y la luz de la cueva salía desalineada; ahora sale de la cueva nueva), baches con entrada suave de 1,5 m y 1,9 Hz a 17 m/s, comentarios y reglas al día.

## v53.25
- VULKAN (BETA) · tubo final con recorrido sinuoso y pendiente máx. ~20° (antes 27°, marea en gafas), rejilla de la cueva ampliada hacia el oeste, grietas de lava a pie de pared en galerías y gruta (más brillo naranja por delante), interior +2,8 s (206,9 s en total; los eventos del salto, derrumbe y explosión conservan su tiempo ±0,5 s).

## v53.24
- VULKAN (BETA) · ronda 1 de jueces (≈69/100) corregida: el chirrido de las ruedas ahora SÍ se dispara en las curvas (umbral 0,45 m/s²; antes 2,2 era inalcanzable), baches más suaves y de baja frecuencia (menos mareo en gafas), entradas suaves sin escalones, balanceo en curva visible, interior más luminoso (luz ×1,35, exposición hasta 2,9) y gancho de depuración de las manos protegido.

## v53.23
- VULKAN (BETA) · lago de lava de la gran sala más luminoso.

## v53.22
- VULKAN (BETA) · interior con subidas, un descenso al lago de lava y un repecho; cueva regenerada, exterior intacto.

## v53.21
- HOLIDAY WORLD (BETA): créditos reales de las músicas del hall (The Forgotten Relic, Turning_Pages, Pixabay 492095) y de los túneles (Documentary Cinematic, The_Mountain, Pixabay 645583); sustituye al «pendiente autor/licencia».
OnRide MICROCOASTER en 3D (BETA): encoges al tamaño de una hormiga y recorres en carrito de hojalata, con Mevi a tu lado, un circuito cerrado de tres mundos. DESAYUNO: mantel con azucarillos, subida por una espátula hasta la caja de cereales, tostadora que dispara tostadas, charco de leche entre aros de cereal y salto desde el borde de la mesa a un portal. TALLER: banco de carpintero con martillo, tornillos, tuercas, cinta métrica y virutas. ESCRITORIO: teclado con teclas que se hunden, libro que se cierra, grapadora que dispara, hoja de libreta, regla, monedas, clips y flexo con charco de luz. Vuelta por la mesa del desayuno hasta la estación del cielo, donde el niño de la familia le da su globo rojo a Mevi. Tres carriles, música y sonido propios y subtítulos en tres idiomas.

## v53.20
- VULKAN (BETA) · amortiguación, peralte, chirrido de metal en curvas, salida del volcán con transición de luz y sin planta flotante.

## v53.19
- WILD WATERS (segunda pasada completa): Gran Cascada épica de 48 m (herradura, cortina con volumen, bruma, arcoíris real, borde, caída y chapuzón; tiempos y música recalculados).
- WILD WATERS: una sola serpiente estelar en lugar de varias; la primera fila va más adelante (ojo [.05,.30]) y ya no se queda detrás del casco.
- WILD WATERS: calavera detallada de ZOMBIELAND (calavera-zombie.glb), operador nuevo visible en pie sobre el suelo, oro liso y banderas nuevas.
- WILD WATERS: cañonazos con fogonazo, humo, balanceo del galeón y audio propio (estampido, madera, eco de bahía, bala, plof y chapuzón); columnas de agua y splash al entrar.
- WILD WATERS: física de vegetación y agua: el casco aparta hierbas, juncos, helechos, nenúfares modelados y ramas, con V de proa, anillos y salpicaduras; los animales se apartan.
- OnRide: encargado nuevo en la estación (abuelo con polo negro, gorra AVHUB y ONRIDE LAB) y tres personas más en la cola; sube también onride-estacion.js para vencer la caché.
- WILD WATERS (pasadas 8 y 9): cascada con muros de agua con volumen, labio lobulado y zambullida con corona, alas y ola radial; calavera de hueso mate, serpiente sin cubo en el cuello que se hunde con splash, sin astilla amarilla en la salida, entrada al agua con ola de proa y operario nuevo visible en los seis viajes.
- WILD WATERS (pasada 10): cascada con vista al abismo desde la cresta, dársena y cauce con agua en la estación, barca de primera fila sin timón (barra de agarre del cartel), duelo de esqueletos legible con desaparición mágica, kraken centrado, puestos piratas en la cueva, modo confort de movimiento, serpiente que nada en horizontal, cocodrilo fuera de la proa, humo de cañón suave, menos llamadas de dibujo.

## v53.18
- WILD WATERS (segunda pasada completa): Gran Cascada épica de 48 m (herradura, cortina con volumen, bruma, arcoíris real, borde, caída y chapuzón; tiempos y música recalculados).
- WILD WATERS: una sola serpiente estelar en lugar de varias; la primera fila va más adelante (ojo [.05,.30]) y ya no se queda detrás del casco.
- WILD WATERS: calavera detallada de ZOMBIELAND (calavera-zombie.glb), operador nuevo visible en pie sobre el suelo, oro liso y banderas nuevas.
- WILD WATERS: cañonazos con fogonazo, humo, balanceo del galeón y audio propio (estampido, madera, eco de bahía, bala, plof y chapuzón); columnas de agua y splash al entrar.
- WILD WATERS: física de vegetación y agua: el casco aparta hierbas, juncos, helechos, nenúfares modelados y ramas, con V de proa, anillos y salpicaduras; los animales se apartan.
- OnRide: encargado nuevo en la estación (abuelo con polo negro, gorra AVHUB y ONRIDE LAB) y tres personas más en la cola; sube también onride-estacion.js para vencer la caché.
- WILD WATERS (pasadas 8 y 9): cascada con muros de agua con volumen, labio lobulado y zambullida con corona, alas y ola radial; calavera de hueso mate, serpiente sin cubo en el cuello que se hunde con splash, sin astilla amarilla en la salida, entrada al agua con ola de proa y operario nuevo visible en los seis viajes.
- WILD WATERS (pasada 10): cascada con vista al abismo desde la cresta, dársena y cauce con agua en la estación, barca de primera fila sin timón (barra de agarre del cartel), duelo de esqueletos legible con desaparición mágica, kraken centrado, puestos piratas en la cueva, modo confort de movimiento, serpiente que nada en horizontal, cocodrilo fuera de la proa, humo de cañón suave, menos llamadas de dibujo.
- MEVILAND (BETA), correcciones tras la auditoría de ocho jueces: fuga de texturas al cambiar de sala reducida (de +42 a +11 por vuelta; las texturas de lienzo ya se liberan), fuegos de la montaña sin acumular animadores, la pegatina se guarda en el momento de superar la sala (aviso «¡Pegatina nueva!») y el álbum se consulta desde el menú y la pausa, con pegatinas ilustradas, pista de la tierra en las que faltan y datos del almacenamiento validados; el modo DEMO y ?ver= ya no escriben álbum ni récords; pausar durante el desfile ya no congela el juego y salir desde la pausa cierra el pergamino; textos de Mevi traducidos; paneles con rol de diálogo y foco, botón de pausa con nombre, objetivos táctiles de 48 px, movimiento reducido y subtítulo que no tapa los paneles; cristales de torno en lugar de octaedros facetados, luna menos deslumbrante, nevera y biblioteca decoradas y lavadora con acabado metálico; comprobación de origen en el mensaje de voces y escape de los datos de la pantalla final.

## v53.17
- VULKAN: la cascada suena más corta y más baja (25–34 s, volumen .42).

## v53.16
- VULKAN (BETA) · cascada más corta (19 s → 9 s) y más baja (−14 → −21,5 LUFS).

## v53.15
- Sala 3D: 12 clips de monitor sustituidos por grabaciones del juego real (PALOTERAPIA, PUNTERÍA, MEVILAND, WONDERWALK, HOLIDAY WORLD, KRAZYGOLF).

## v53.14
- Sala 3D · monitor: regrabados 12 clips con juego real en acción (sin menú, carga ni cuenta atrás «GO!»): PALOTERAPIA ZOMBIES/DISCO/HALLOWEEN/SPORTS, PUNTERÍA ALPINE/GALAXY/WARFRONT/ZOMBIELAND, MEVILAND, WONDERWALK (ya no es la foto del castillo), HOLIDAY WORLD y KRAZYGOLF; 512×384, 20 fps, 7 s, sin audio.

## v53.13
- Sala 3D: el hover de la home pasa a un contorno fino de las 12 aristas de la caja y ya no tiñe la carátula.

## v53.12
- Sala 3D · hover: el brillo pasa a ser un contorno fino de las 12 aristas de la caja de plástico (núcleo + halo suave), con el interior transparente: ya no tiñe la carátula (el marco anterior se pintaba hacia dentro). Sigue la matriz de la caja cada fotograma.

## v53.11
- Sala 3D: el brillo del hover pasa de sprite a marco pegado a la propia carátula (proyección exacta con la estantería girada, probado en 5 carátulas).
- Mevi: la boca y los gestos de hablar solo se mueven mientras suena su audio real en el idioma activo; si el audio acaba, falla o no existe, se queda quieta; al cambiar de idioma a media frase repite en el nuevo.

## v53.10
- Sala 3D · hover: el brillo es ahora un marco pegado a la propia carátula (misma matriz que su caja, con su perspectiva y la estantería girada), en lugar de un sprite a profundidad fija; ya no queda desplazado entre dos juegos.
- Sala 3D · Mevi mueve la boca y los gestos de hablar solo mientras suena de verdad su grabación en el idioma activo (no al escribirse el bocadillo, ni cuando acaba o falla el audio, ni si el bocadillo no tiene audio); si cambias de idioma a media frase se repite en el nuevo.

## v53.9
- Sala 3D: 23 clips de monitor nuevos (7 s, 512×384) para las recomendaciones de Mevi; ya todas las del repertorio tienen clip en lugar de caer a la carátula (ENCESTA CALLE como calle.mp4).

## v53.8
- Sala 3D · el monitor enseña un clip real del juego (7 s, 512×384) cuando Mevi lo recomienda: añadidos 23 clips (PALOTERAPIA HALLOWEEN/SPORTS/DISCO, PUNTERÍA GALAXY/ZOMBIELAND/ALPINE/WARFRONT, DUSTY RUN, ENCESTA CALLE, DIANA, RUNAS, MEVILAND, TRACA, TV SHOW, LA PARED, BURBUJAS y los 6 viajes OnRide); ya ningún juego recomendado cae a la carátula con zoom.

## v53.7
- Sala 3D: el resplandor del hover va detrás de la caja y ya no vela la carátula ni la de la vecina (antes un cuadrado cortaba en diagonal con la estantería girada).

## v53.6
- Sala 3D · hover: el resplandor amarillo ya no vela media carátula ni parte de la vecina con un borde recto (era un sprite cuadrado a la altura de la carátula que la estantería girada cortaba en diagonal); ahora va detrás de la caja y la enmarca.

## v53.5
- Sala 3D: el resplandor que parpadea en el hueco del cartucho se recalcula cada fotograma con la posición actual y se apaga cuando Mevi coge el cartucho.

## v53.4
- Sala 3D · el resplandor que parpadea al pasar el ratón por una carátula sigue ahora al cartucho: se recalcula cada fotograma con la posición actual de su hueco (antes se quedaba en la posición antigua si el cartucho se movía) y se apaga si Mevi lo coge de la balda.

## v53.3
- MADMINE: salto más espectacular (mirada al abismo, cristales y motas en ingravidez).

## v53.2
- Sala 3D · voz de Mevi: regrabadas y recuperadas las siete frases que Josep marcó mal (ALPINE es/ca, CITY RUNNER ca, MADMINE ca, HOLIDAY WORLD ca, EK CHUAH es, ZOMBIELAND es), ahora aprobadas; textos catalanes nuevos de MADMINE y HOLIDAY WORLD.
- Cartucho de las recomendaciones de Mevi entero por delante (ya no se corta contra la mesa ni el monitor).
- MADMINE (BETA): el gran salto, más espectacular: en lo alto del arco la mirada cae al abismo de lava (antes miraba al techo), cristales y motas de oro flotan en ingravidez fuera del gálibo. Logo de metal con la dinamita se mantiene.

## v53.1
- Sala 3D · voz de Mevi: regrabadas las 7 frases que Josep marcó mal (Al-pine, EK CHUÁ, ZÓMBILAND, «Sity Ràner»); textos catalanes nuevos de MADMINE («Atreveix-te i baixa a la MINA BOJA!») y HOLIDAY WORLD («Endinsa't al Món de les Festivitats i aprèn el seu origen.»). Josep las oyó y dio todas por buenas.

## v53.0
- Sala 3D · retirados de la voz de Mevi los siete audios que Josep marcó como mal (ALPINE es/ca, CITY RUNNER ca, MADMINE ca, HOLIDAY WORLD ca, EK CHUAH es, ZOMBIELAND es): sin audio, Mevi calla en esas frases hasta que se regraben.

## v53.00
- Sala 3D · el cartucho que Mevi recomienda se pinta siempre entero por delante de la mesa y el monitor (antes, con Mevi asomada detrás de la mesa, al subir a lo alto del monitor un trozo quedaba delante y otro detrás).

## v52.99
- Sala 3D · voz de Mevi (Clipchamp «Xiaoyou», tono alto) para las recomendaciones nuevas, en español, inglés y catalán (70 audios). Los de RUNAS y ENCESTA CALLE en catalán quedan pendientes de que Josep los oiga.

## v52.98
- Sala 3D · voz de Mevi (la de la sala, Clipchamp «Xiaoyou», tono alto) para las 24 recomendaciones nuevas, en español, inglés y catalán (72 audios, mp3 mono 24 kHz, −16 LUFS). Las frases 2 (RUNAS) y 11 en catalán están pendientes de que Josep las oiga.

## v52.97
- MADMINE: cactus orgánicos (saguaro, nopal con tunas, biznaga con flores), losa que tapa un hueco negro del terreno en la sala del ascensor y cristales y setas suaves al estilo del cartel.
- Sala: fuera el brazo suelto con guante que señalaba cajas de la estantería (variante «dedo»); Mevi recomienda solo con el monitor o con el cartucho en la mano (a petición de Josep).
- VULKAN: los músicos de la estación agarran el instrumento sin atravesarlo y las caras salen limpias.

## v52.96
- VULKAN (BETA) · manos de los músicos sobre el instrumento y caras sin manchas.

## v52.95
- MADMINE (BETA): cristales y setas rehechos al estilo suave del cartel (prismas hexagonales con normales suavizadas y brillo; setas de pie panzudo y sombrero redondo de 28 lados). Cactus recortados para el presupuesto de gafas: ~37 k triángulos y 4 llamadas.

## v52.94
- Sala 3D (BETA): eliminada por completo la variante «dedo» de las recomendaciones de Mevi (el brazo cilíndrico con guante que se alargaba hasta una caja de la estantería sin estar unido a ella): borrados `dedoBuild`, `recDedo`, el aura de la caja de la balda y su rama en `recModo` y en la pose de señalar. Quedan solo `mon` (el juego aparece sobre el monitor) y `mano` (aparece junto a Mevi con el efecto de píxeles y vuelve a la estantería).

## v52.93
- KRAZYGOLF · SIMULADOR: torneo de 18 hoyos, comparación de golpes y rough con parches de hierba.
- VULKAN: hoguera de la estación solo a la izquierda, lejana y baja; traqueteo +6 dB y más agudo; caras de los bailarines sin manchones y muñecas atrasadas para que la palma quede sobre el instrumento.
- MADMINE (beta): cactus rehechos con la calidad del resto (saguaro de varios brazos, nopal con tunas, biznaga con flores; costillas, espinas, color por vértice); losa de roca que tapa un hueco negro del terreno en la sala del ascensor; la sección del oeste ya no altera la semilla de las demás escenas.

## v52.92
- VULKAN (BETA) · hoguera de la estación a la izquierda y lejos, traqueteo más audible, ojos limpios y manos sobre el instrumento.

## v52.91
- DUSTY RUN (BETA): juego propio de rally 3D arcade en `borradores/dustyrun.html`, cuatro etapas de ~90 s (BOSQUE, PUEBLO, GRANJA y MONTAÑA) con todoterreno naranja, derrape, turbo, rampas, puertas de tiempo, billetes, vacas, tractor, policía y rocas; tres retos por etapa con estrellas, puntuación y récord; mandos de móvil, teclado, mando y táctil; textos es/en/ca. Rayos de sol, polvo y barro en los derrapes, rayas del coche y dorsal 30 como la carátula; arreglos de auditoría (reintentos de etapa, pausa, fugas de GPU, textos traducidos saneados; el piloto automático solo funciona en localhost).
- KRAZYGOLF · SIMULATOR: torneo de 18 hoyos (par 72, seis hoyos nuevos y tarjeta por IDA/VUELTA), cada golpe se compara con el anterior del mismo hoyo, y el rough del terreno gana parches secos y manchas de tono.

## v52.90
- DUSTY RUN (BETA): rayos de sol en bosque y montaña, más polvo en los derrapes con trozos de barro, rayas grises del coche y dorsal 30 como la carátula; arreglos de la auditoría (reintentos de etapa, pausa, fugas de GPU, rocas que no sumaban choques seguidos, textos traducidos saneados, piloto automático solo en localhost).

## v52.89
- DUSTY RUN (BETA, solo beta): juego propio de rally 3D arcade en `borradores/dustyrun.html` (antes era una variante del corredor de ritmo). Cuatro etapas de ~90 s: BOSQUE (hora dorada), PUEBLO (calles empedradas), GRANJA (vacas, puente y río) y MONTAÑA (barro, nieve y precipicios). Todoterreno naranja con derrape, turbo, rampas, puertas de tiempo, billetes, copa, vacas, tractor, policía y rocas rodantes; tres retos por etapa con estrellas, puntuación y récord. Mandos: móvil (giro), teclado, mando, botones táctiles y ratón; textos es/en/ca; DEMO con piloto automático; sin scroll en TV, escritorio, tablet y móvil. Sonido con los FX existentes. El selector «race · DUSTY RUN» abre el juego nuevo; CITY RUNNER no cambia.

## v52.88
- KRAZYGOLF. SIMULADOR: modo PUTTING con nueve greens de caídas (flechas que apuntan cuesta abajo, más largas y rojas cuanto más pendiente, y velocidad de green propia en cada uno); estadísticas de la ronda (calles, greens en regulación, putts y putts por hoyo, por jugador) con botón en la tarjeta; REPETICIÓN del último golpe a cámara lenta (botón o tecla R, cualquier toque la salta) y cámara lenta automática al embocar; menú de modos sin solapes en el móvil apaisado y textos propios en inglés y catalán (sin consultar traductores externos). KRAZY: un palo ridículo por hoyo (escobilla, baguette, matamoscas, flotador) además de la pelota absurda, cinco potenciadores que flotan sobre el campo y se gastan en el golpe siguiente (imán, fantasma, golpe doble, hoyo gigante y, con varios jugadores, travesura: mando al revés o palo cambiado al siguiente), con rótulo de palo y potenciador en pantalla.
- KRAZYGOLF · KRAZY: eventos de caos (ráfaga, hipo), polvo por palo, estela de chispas con el potenciador, bola fantasma translúcida y frases al embocar; PUTTING y estadísticas del SIMULATOR ya probados jugando.

## v52.87
- VULKAN · soportes del raíl sobre la lava colgados de las paredes (vigas y tirantes de hierro con placas de anclaje; nada apoyado en lava), mecha del barril TNT fina y pegada al costado, y FX de explosión de Josep (fx-expl-a/b/c) en cada explosión visible. Reglas VK-51 a VK-53b.
- KRAZYGOLF · KRAZY: eventos de caos (ráfaga, hipo), polvo por palo, estela de chispas con el potenciador, bola fantasma translúcida y frases al embocar; PUTTING y estadísticas del SIMULATOR ya probados jugando.

## v52.86
- VULKAN (BETA) · soportes colgantes de hierro sobre la lava, mecha del barril TNT bien encajada y fina, y FX de explosión (fx-expl-a/b/c de Josep) en cada explosión visible.

## v52.85
- VULKAN · los dos FX de Josep: cascada de agua (21–40 s, junto a la cascada de la izquierda) y jungla (34–66,6 s, previo a la cueva, relevando a la selva); al cruzar la puerta de la cueva, un último eco hecho con la propia jungla (66 s) y después nada del exterior. Créditos en CREDITOS.md.
- VULKAN · sonido de la isla ordenado (Josep 14-12): los pájaros suenan solo hasta el tramo previo a la cascada (t 24 s); la selva y la erupción de fondo se cortan en la boca de la cueva (66,6 s) para que dentro no suene nada del exterior. Casillas preparadas en musica.json (`pendiente_josep`, el motor las ignora) para su FX de cascada (a la izquierda, t 22–38 s) y su FX de jungla (36–66,6 s). Regla VK-50b.

## v52.84
- VULKAN (BETA) · los dos FX de Josep: cascada de agua (21–40 s, junto a la cascada de la izquierda) y jungla (34–66,6 s, previo a la cueva, relevando a la selva); al cruzar la puerta de la cueva, un último eco hecho con la propia jungla (66 s) y después nada del exterior. Créditos en CREDITOS.md.

## v52.83
- KRAZYGOLF (BETA). SIMULADOR: modo PUTTING con nueve greens de caídas (flechas que apuntan cuesta abajo, más largas y rojas cuanto más pendiente, y velocidad de green propia en cada uno); estadísticas de la ronda (calles, greens en regulación, putts y putts por hoyo, por jugador) con botón en la tarjeta; REPETICIÓN del último golpe a cámara lenta (botón o tecla R, cualquier toque la salta) y cámara lenta automática al embocar; menú de modos sin solapes en el móvil apaisado y textos propios en inglés y catalán (sin consultar traductores externos). KRAZY: un palo ridículo por hoyo (escobilla, baguette, matamoscas, flotador) además de la pelota absurda, cinco potenciadores que flotan sobre el campo y se gastan en el golpe siguiente (imán, fantasma, golpe doble, hoyo gigante y, con varios jugadores, travesura: mando al revés o palo cambiado al siguiente), con rótulo de palo y potenciador en pantalla.

## v52.82
- OnRide (común, todos los viajes con música): la música suena desde que entras en la estación, antes de salir. El motor ya no se suspende mientras el viaje espera parado en la estación (`tic()`: la pausa solo cuenta pasado el primer medio segundo); antes no sonaba nada hasta salir. Regla VK-27c.
- VULKAN (BETA) · sonido de la isla ordenado (Josep 14-12): los pájaros suenan solo hasta el tramo previo a la cascada (t 24 s); la selva y la erupción de fondo se cortan en la boca de la cueva (66,6 s) para que dentro no suene nada del exterior. Casillas preparadas en musica.json (`pendiente_josep`) para su FX de cascada (a la izquierda, t 22–38 s) y su FX de jungla (36–66,6 s).

## v52.81
- OnRide (todos los viajes con música) · la música suena desde que entras en la estación, con el viaje aún parado (antes el motor se suspendía mientras el viaje esperaba y no sonaba nada hasta salir). Solo se calla en una pausa de verdad (a partir de 0,5 s de viaje).

## v52.80
- HOLIDAY WORLD (BETA): jaula del ascensor con el lado hacia el salón libre de barandas y tornapuntas (la olla salía rozando la madera); los dos muñecos del hall pasan a reposo (saltaban); hechicera a 1,45 de escala y tintada de violeta.

## v52.79
- MEVILAND (BETA): cueva de cristales pulida (cristales lisos de torno, rocas redondeadas, suelo brillante, estalactitas y cristales menores que respiran, sin facetas); RÍO y GALLETAS con bosque de piruletas, casitas de pan de jengibre y montículos de gominolas; fuegos artificiales sobre la montaña rusa; Mevi viva (aviso a la mitad, a los diez últimos segundos, en las rachas y ánimo tras un fallo, en es/en/ca); álbum de pegatinas (una por sala superada, 12 en total, guardado en el aparato y mostrado en la pantalla final con las nuevas marcadas).

## v52.78
- HOLIDAY WORLD (BETA): vitrales de plomo pintados (celdas de colores entre plomos oscuros), sin rótulo duplicado sobre las puertas (el nombre va tallado) y la hechicera en una esquina del hall, ya visible (entre las puertas 2 y 3).

## v52.77
- OnRide WILD WATERS (integración 13-12 de las pasadas de estación, barca, fauna, cueva y sonido, sobre main v52.76): fauna con menos animales, más lejanos y con idle perceptible, serpientes que nadan hacia la barca con cuerpo por loft (sin facetas), cocodrilos nuevos modelados por loft (~4-5k triángulos por instancia) y el del salto de cara, caseta de madera en la estación, orilla de rampa y montículos de salida, árboles apoyados en el suelo; barca con interior de tablones y cuadernas, panel de proa nítido y timón rediseñado con consola (GLB regenerado con `wildwaters-p3-glb.py` y después `wildwaters-quita-postes.py`); estación con cuerdas trenzadas (también en VULKAN y MADMINE), canal a nivel de agua, rampa de varada y precalentado; mapa del tesoro en tablón con la ruta de la atracción y la X en el tesoro; cueva pirata con esqueletos y capitán que se baten en duelo, kraken amenazante (sin el pulpo amable), sin pop-in en la salida (con plantas y rocas apoyadas en la vaguada de la boca) y sin los postes delanteros del toldo que tapaban el encuadre; sonido: raíles de VULKAN, cadena de MADMINE, chapuzón y cañonazos con la explosión de VULKAN; primera fila por defecto en todos los viajes (ojos más altos y adelantados por vehículo, `INFO[id].ojo`) y segunda fila opcional con selector en WILD WATERS (0,85 m) y MEVI SKY (0,76 m); CYBERTRIP y HOLIDAY WORLD sin segunda fila a propósito.

## v52.76
- PLOP! (JV-28, JV-29): seis fondos ilustrados (juegos/plop/fondos/*.webp, ~0,85 MB en total) que cambian cada partida al azar, sin repetir el anterior; delante de cada fondo va una capa dinámica propia (motas y brillos en el baño, nieve y estrellas con aurora, mariposas y pétalos en el prado, confeti en la feria, vapor en la fábrica, ondas y libélulas en el estanque) y desaparecen los focos de plató. El menú se simplifica: solo destaca «¡A jugar!» (grande, con latido) y jugadores, modo, cámara, logo y cómo se juega quedan tras «Ajustes ▾». Piloto de PLOP; el resto de juegos pendiente de visto bueno.
- MADMINE (beta): pendientes del libro de instrucciones. Raíl apoyado también en la rampa del salto y a la salida del ascensor (MM-60); candil de exterior con poste y brazo donde estaba la campana (MM-25); cactus por el cañón, caravana de toldo, carro viejo y cabria (MM-26).

## v52.74
- Sala 3D : Mevi ya no repite juego. Las recomendaciones pasan a una baraja de 39 frases, una por juego o viaje, que se mezcla al cargar y se recorre entera antes de repetir (`MEVI_REC0` + baraja; antes 13 frases «estrella» repetían EK CHUAH ×4, WONDERWALK ×4, MEVILAND/RUNAS/TRACA ×3). 20 frases nuevas en es/en/ca (diccionario `D`): VULKAN, MADMINE, WILD WATERS, CYBERTRIP, MEVI SKY, HOLIDAY WORLD, SHRINK RALLY, PALOTERAPIA HALLOWEEN/SPORTS/DISCO, PUNTERÍA GALAXY/ZOMBIELAND/ALPINE, CITY RUNNER, ENCESTA CALLE, LA PARED, BURBUJAS, LETRA A LETRA, LA CLAVE, EL GRAN SHOW. EK CHUAH: «¡Te invitamos a la selva maya! Eduardo y Naomi te guían en EK CHUAH.» Las frases nuevas no tienen voz todavía (solo bocadillo) y los juegos sin clip siguen con la carátula en movimiento en el monitor.
- Gafas de realidad virtual: guarda anti doble toque; un segundo toque al icono mientras se abre la sesión ya no pide otra, y por eso no se abren dos pantallas a la vez (`MSXR.pide`, `ORXR.pidiendo`).
- Control de publicación: `fuentes/regresion/` (motor, reglas con las peticiones de Josep, libros y `antes-de-publicar.sh`). Nada va a main si hay una regresión nueva o si `?v=`, `VER`/`VERM`, `sw.js` y `APP_VERSION` no coinciden.
- OnRide MEVI SKY (MS-29, MS-30): módulo nuevo onride-mevisky-extra.js. Carros de heno tirados por un buey que van y vienen por los prados de la granja y la isla de salida (fuera de la vía), 5 veleros que navegan por el mar de nubes junto al recorrido, bandadas de palomas sobre los pueblos y el castillo, y fauna de VULKAN (fauna.glb): colibríes iiwi, lechuzas pueo sobre el castillo, tortugas honu planeando sobre las nubes y gansos nene en la granja. La fauna del GLB llega cuando llega y no retrasa el inicio del viaje.

## v52.69
- Sala 3D: ENCESTA «basket» y ENCESTA «calle» con carátula propia (placa BASKET / CALLE; la de calle con el fondo en otro tono), ya no comparten la de ENCESTA.

## v52.68
- VULKAN (BETA): oleaje de fondo en el mar (de cerca se veía plano); la mecha del barril vuelve a no tener sonido sintético (queda pendiente su FX de Josep).

## v52.67
- VULKAN (BETA, noche 13-12): cueva con más luz de fondo (la sala del salto y la cueva se veían casi negras), la mecha del barril chisporrotea y silba al arder, los soplos de fuego de las tallas suenan con tu fx-vapor, el humuhumu salpica y chapotea al salir y al entrar.

## v52.66
- MADMINE (beta): revisión del raíl del pozo (v52.65) pasada: gálibo sin invasiones nuevas, revisión de código y seguridad sin fallos. Nuevo arnés fuentes/onride-madmine/galibo-corre.js; el escenario solo se expone con ?prueba=1.

## v52.65
- MADMINE (beta): el raíl del pozo ya no flota: viga a la pared cada 3 m (antes cada 6 m y ninguna en los 26 m tras el aterrizaje), con otras direcciones o un puntal si la recta choca. Nueva comprobación automática de apoyos (fuentes/onride-madmine/apoyos.js): sin hueco de más de 6 m sin soporte.

## v52.64
- MADMINE (beta): el monstruo acuático va dentro del agua (solo asoma la cabeza, con ondas y salpicaduras) y se ve dos veces: curva izquierda y, bajo la vía, curva derecha. Quitada la campana de MADMINE (escena, estación y sonido).

## v52.63
- **Comparte con tus amigos**: icono y texto en la lista de todos los juegos (uno por fila), en el menú de cada juego (hueco a la derecha del logo MSGAME) y en AJUSTES. Abre las opciones de compartir del móvil u ordenador (Web Share) y, si no las hay, copia el enlace con el aviso «Enlace copiado». El enlace usa las direcciones que ya existían (`?juego=…`) y añade `&lang=es|en|ca` con el idioma en que se juega; el texto sale en ese idioma. Juego e idioma salen de una tabla cerrada y una lista blanca (nada se copia de la dirección).

## v52.62
- Sala 3D (Josep 13-12): estanterías TODAS llenas, sin huecos; se repiten juegos y salen variantes con su propia carátula (escenarios de PUNTERÍA, temas de PALOTERAPIA, viajes ONRIDE), sin repetir el mismo juego pegado; los títulos principales siguen en las dos primeras filas.
- En main (integración 13-12): se mantienen retenidas en beta las voces nuevas de los concursos y de las fiestas de Cataluña de HOLIDAY WORLD, y se vuelven a fijar las versiones `?v` de `onride-mundos.js` y `onride-musica.js` (52.62) para que la caché no sirva copias viejas.

## v52.61
- Segunda integración beta → main (13-12, 21:07: «todos los avances que ya tengas, pásalos a main»). Entra todo lo de beta hasta la v52.60: MADMINE (monstruo con dos apariciones, topos con arco y hacha, pistoleros variados con textura propia, disparos reales), HOLIDAY WORLD (pergamino y voz en el túnel con parada, niebla del color del portal, túnel sin arcos, arreglos de revisión), CYBERTRIP (montaje de drones y dragón que se deshace), Mevi recomienda (caja de cartón, cartucho que se evapora en píxeles, juegos de estantería) y MEVI SKY sin voces de pasajeros. Sigue retenido en beta lo que Josep aún no ha oído: voces de los concursos (`lib/vozconc.js`, `packs/concursos/voz`) y voces de las 8 fiestas de Cataluña de HOLIDAY WORLD. WILD WATERS (segunda pasada) no se publica: falta auditarla.
- Las estanterías 5×5 de la v52.53 de main y las de beta (v52.49–52.53) eran la misma idea con dos historias; se conserva el resultado de beta y se comprueba que no pierde nada de main.
- Incluye las carátulas ONRIDE de la sala rehechas (v52.60 de beta): placa de acero en las 7 y logo grande a cada lado. Se sube la versión a v52.61 para no repetir el número de beta.

## v52.60
- Carátulas de ONRIDE LAB de la sala (las 7, con y sin BETA): rehechas desde los carteles vigentes, con la placa de acero ONRIDE (5 llevaban todavía la pastilla vieja) y el logo ONRIDE grande a cada lado, girado hacia dentro (izquierdo y derecho invertidos), sin tapar el arte.

## v52.59
- CYBERTRIP · montaje de drones reencuadrado: formas un 25 % mayores que siguen la bajada y quedan centradas en pantalla, cubo de aristas (sin caras borrosas), cola del dragón sin amontonarse.

## v52.58
- Mevi recomienda: al acabar, el cartucho que estaba sobre el monitor (o en la mano si venía de la caja) se evapora en píxeles —la misma evaporación digital de cuando se expulsa un cartucho— y los píxeles vuelan hacia su hueco de la estantería (donde se recompone la caja) o hacia la caja de cartón. Si lo llevaba en la mano desde la estantería, lo devuelve a su balda. Los juegos sin estantería salen de la caja de cartón: sobre el monitor si Mevi está detrás de la mesa, y en la mano si está delante.

## v52.57
- **OnRide MADMINE (BETA)**: el monstruo del agua hace dos apariciones (sube desde el fondo en la primera curva a la izquierda y cruza por debajo de la vía en la curva a la derecha), más grande y visible; los topos de la derecha ya no llevan rifles: tensan el arco o lanzan hachas de verdad contra los pistoleros, a los que miran de frente; el resto de topos se giran hacia la vagoneta; los pistoleros del Oeste son 9 aspectos distintos (3 personajes × 3 colores de ropa) y reaccionan al ser alcanzados; los disparos usan la grabación real del juego WESTERN, con eco y panorama, y los arcos y hachas los sonidos de HACHAS Y ARCO.

## v52.56
- **HOLIDAY WORLD (BETA)**: arreglos de la revisión: la puerta visitada se cierra al volver por el ascensor, la parada del pergamino tiene tope y se corrige la URL de las escenas.

## v52.55
- CYBERTRIP · montaje de drones: en la bajada, ~1.300 luces forman en el cielo una esfera, una doble hélice y un cubo (con transformación), se funden en el dragón, que zigzaguea hacia ti; 4,4 s antes del club se separa en drones de colores que suben y se pierden en el cielo. Dragón más grande y puntos más visibles

## v52.54
- **HOLIDAY WORLD (BETA)**: la explicación de cada fiesta sale **en el túnel** (el caldero se detiene ante el pergamino mientras suena la voz, y al entrar en el mundo ya no se explica nada); niebla del color del portal al abrirse la puerta; túneles sin los cuatro arcos de oro cruzados; el decorado se carga con versión para no ver copias viejas.

## v52.53
- Mevi y los juegos de estantería: si el juego recomendado está en una estantería, alterna tres variantes: (1) lo coge de su balda (queda el hueco vacío) y lo pone sobre el monitor; (2) lo coge y lo lleva en la mano a un lado de la consola, con halo y pulsable; (3) lo señala en la estantería con una mano de tres dedos (nunca uno) que toca la caja, con halo, y se puede elegir pulsándola. Si no está en la estantería, lo saca de la caja de cartón (v52.51).

## v52.53 (estanterías 5×5, publicada en main antes de esta integración)
- Sala 3D (aprobado por Josep): estanterías rediseñadas de 5 filas × 5 columnas (25 huecos cada una) sin la cabecera con banda negra, empezando más arriba y con más aire entre baldas; zócalo y baldas de la misma madera maciza; mesa más estrecha (misma consola y monitor) para tapar menos carátulas. Es el contenido de beta v52.49–v52.52 salvo la caja de cartón con el cartucho de Mevi, que sigue en pruebas.

## v52.52
- Sala 3D: el zócalo y el fondo de las baldas pasan a la misma madera maciza y con veta que el resto de la estantería (antes un marrón plano y un fondo más claro, tono pastel). Solo color/material; la geometría no cambia.

## v52.51
- Sala: caja de cartón con cartuchos en el suelo, detrás de la mesa (se ve por el hueco de debajo del tablero). Mevi saca de ella el cartucho que recomienda: variante «monitor» (desde detrás de la mesa lo pasa a su mano y lo deja sobre el monitor junto al cubo, y al acabar lo recoge y lo guarda) y variante «manos» (lo lleva en la mano, a un lado de la consola, con el halo; se puede elegir pulsándolo). Alternan en cada recomendación. El cartucho en la mano se pinta por delante de Mevi.

## v52.50
- Sala 3D: las estanterías empiezan más arriba y las baldas tienen más aire (paso 0,34 en vez de 0,31 entre filas, columnas más separadas); 5 filas de juegos y, en la base, un zócalo marrón sin carátulas (ninguna a media altura). Premium = las dos primeras filas de cada lado. Visibles ahora 3 filas por lado.

## v52.49
- Sala 3D: estanterías rediseñadas de 5 filas × 5 columnas (25 huecos cada una), sin la cabecera con banda negra y logo (el título ya está en el header). Premium = las dos primeras filas de cada lado (10 + 10): viajes de ONRIDE LAB, SHRINK RALLY y títulos principales; debajo, el resto. Las filas de abajo quedan vacías porque la mesa las tapa. Mesa más estrecha (1,46 → 1,18 m) con casete, mando, lata y teléfono más juntos para tapar menos las carátulas; monitor y consola no cambian de tamaño.

## v52.48
- Integración beta → main (auditoría de pérdidas 13-12). Main se había quedado atrás: lo publicado en beta desde la v52.3 no estaba en la web pública. Ahora main = beta + el workflow de Pages, salvo lo retenido abajo. Entra en main: **MADMINE** (v52.7–52.17: música sobre los FX, explosión con fuego/humo/BOOM, monstruo marino suave, pistoleros del Oeste, topos armados y balas furtivas, cadenas bajas, topos sonoros, raíl apoyado, mecha); **CYBERTRIP** (v52.8–52.19: moto «fluosh» con los audios de Josep, flechas holograma, pirotecnia, cuadro de mandos, dragón de drones, escolta en formación, +25 % de velocidad, lluvia y persecución); **HOLIDAY WORLD** (v52.2–52.20: música del hall y los pasillos, ascensor de Leonardo, puertas cerradas con nombre tallado, cámara más alta, jaula del ascensor más ancha); cuenta atrás del semáforo (`fx-cuenta.m4a`); y el monitor de WONDERWALK con el cartucho recomendado (v52.41–52.46).
- Retenido en beta hasta que Josep lo oiga: voz de Mevi en LETRA A LETRA, LA CLAVE y EL GRAN SHOW (v52.15, 1.380 audios) y voces provisionales de las 8 fiestas de Cataluña de HOLIDAY WORLD (v52.22). No se pierden: siguen en beta.
- Sin pérdidas de VULKAN, MEVI SKY, semáforo ni estanterías (ya estaban en ambas ramas). Incluye también lo último de beta (v52.47, MEVI SKY sin el audio de voces de pasajeros). Se sube la versión de `onride-mundos.js` y de `onride-musica.js` (y `VERM`) para que ningún navegador sirva la copia vieja.

## v52.47
- OnRide MEVI SKY: se cuela de menos gente. Se quita packs/onride/mevisky/musica/amb-rodadura.m4a (grabación de cabina de avión con pasajeros hablando, detectada en el espectrograma) y la rodadura usa solo el rumor sintético ya existente.

## v52.46
- MADMINE: la carátula de la estantería de la sala (`juegos/caratulas/onride-madmine[-beta].webp`) llevaba todavía el logotipo de madera; ahora lleva el autorizado de acero con la «I» de cartucho de dinamita y la placa ONRIDE nueva (la misma arte que los carteles de `packs/onride/carteles/` y el logo de los rótulos, que ya eran los buenos).

## v52.45
- Home: la recomendación de Mevi ya no hace brillar la caja en la estantería: su carátula (la del propio juego o variante recomendada) aparece apoyada sobre el monitor, centrada junto al cubo de Rubik, con destello mientras habla; clicable, abre el juego. Usa las recomendaciones ya grabadas (MEVI_REC/MEVI_TGT), sin regrabar. Un viaje de ONRIDE recomendado sin caja propia abre ese viaje. Arreglo: las chispas del destello fallaban por un comentario que se comía una línea.

## v52.44
- Sala 3D: reparto PREMIUM de las estanterías. Las dos primeras filas de cada lado (I1–I8 y D1–D8) llevan los títulos principales: los 6 viajes de ONRIDE LAB, SHRINK RALLY y ONRIDE LAB genérica a la izquierda; MEVILAND, WONDERWALK, TV SHOW, EK CHUAH, PUNTERÍA, PALOTERAPIA, ENCESTA y LA FORTUNA a la derecha. Debajo, el resto (PLOP!, DIANA, KRAZYGOLF, LA PARED, TRACA, RUNAS, BOLERA, LUCKY DUCK, GRAFFER, SHATEKI, CITY RUNNER). Posiciones fake (tapadas por mesa, teléfono o Mevi): I13, I15, I16, D13 (DUSTY RUN), D14.

## v52.43
- WONDERWALK: el vídeo del monitor de la home (`juegos/demo/walk.mp4`) pasa de un prado a un paseo lento por el castillo de la promoción (640×480, 8 s, sin audio). Se deshace la v52.41, que había cambiado otra imagen (`juegos/wonderwalk.webp`).

## v52.42
- SHRINK RALLY (el viaje que era MICROCOASTER, mismo id interno `microcoaster`): ya sale con su nombre y su carátula aprobada (cocina, camión nº 7, logo ONRIDE metálico, filo dorado) en el menú de OnRide, la tarjeta y el menú de gafas (`packs/onride/carteles/shrinkrally-h/-v.webp`), y en una balda de la sala (`juegos/caratulas/onride-shrinkrally[-beta].webp`), con pegatina BETA (no está en APROBADO). Al elegirla abre el viaje actual (aún la versión anterior: el camión nuevo sigue en otra rama).

## v52.41
- WONDERWALK: la imagen de fondo de `juegos/wonderwalk.webp` (monitor de Mevi en la sala y pantallas de la bolera) pasa a ser el castillo de la promoción (1920×1080, 87 KB, antes 137 KB). Solo cambia ese archivo, la versión y el caché.

## v52.40
- VULKAN: la hoguera de la playa suena con TU audio de fogata (amb-antorchas), colocado en la hoguera; quitado el crepitar sintético. Ballena: salpicadura grande (columna, gotas, onda) y chapuzón grave al salir y al entrar, más cerca del coche. Bombas de lava al mar con chapuzón. Traqueteo común (`ORMUNDOS.traqueteo`, reutilizable en WILD WATERS): los lazos de rodar en banda 300 Hz–3 kHz + clac de junta cada 6 m; los efectos del viaje suben unos 7 dB (de −14 a −7 dB bajo la música). Salto: clac al despegar y clan-clon al caer (fx-clac + fx-rail-enganche de Josep), chirrido al descarrilar y erupción al salir del tubo.

## v52.39
- Sala 3D: se acabaron las carátulas repetidas en las estanterías (PALOTERAPIA, PUNTERÍA, CITY RUNNER, LA FORTUNA, MEVILAND y SHATEKI aparecen una sola vez). Los huecos pasan a los seis viajes de ONRIDE LAB (VULKAN, MADMINE, WILD WATERS, CYBERTRIP, MEVI SKY, HOLIDAY WORLD) con su carátula (juegos/caratulas/onride-<viaje>.webp) y pegatina BETA en los no aprobados (lista OR_APROB en index.html, la misma que APROBADO de onride.html: al aprobar uno, añadirlo en las dos). Al elegir una, el cartucho entra y el viaje se abre directo (?viaje=<id> en borradores/onride.html). Las baldas sobrantes quedan vacías (['-']).

## v52.38
- OnRide: cuenta atrás de Josep a doble velocidad, pre-estación de 7 s (antes 10), fundido del ¡YA! al salir y golpes de llegada recortados del mismo audio.
- OnRide: cuenta atrás de Josep a doble velocidad (golpes a 1,33 s, ¡YA! a los 4 s, fundido de 3 s a partir de 3 s después del ¡YA!); la pre-estación dura 7 s (antes 10) y las luces 3 · 2 · 1 siguen los golpes; golpes de llegada recortados del mismo audio.

## v52.37
- OnRide (estación de todos los viajes): se eliminan el «tiqui» (clic del torniquete) y el «ding dong» (dos campanas a los 5 s de la pre-estación). La cuenta atrás de Josep y los golpes de llegada no se tocan.

## v52.35
- OnRide VULKAN: música (Josep 13-12): se elimina el tema «Hawaii» que sonaba justo antes de entrar en la boca del volcán y el anterior («Happy Hawaii Hip Hop») se alarga hasta la entrada, como único tema del doble tramo (isla hasta la boca); se quita el golpe de tambores de la transición que ya no existe. El archivo isla2.m4a queda sin usar en la carpeta
- TV SHOW (VERDAD O MENTIRA, LETRA A LETRA, LA CLAVE y EL GRAN SHOW): la respuesta correcta suena ahora con el audio de Josep (efecto nuevo «acierto-tv», 1,3 s, nivel como el resto de efectos) en lugar de «puntos» y «magia-acierto». Fallo, tiempo, voces y los demás juegos no cambian.

## v52.34
- OnRide VULKAN: el salto del tramo cortado se ve venir: la cámara ya no se levanta hacia el techo (mira al hueco y a la otra orilla), cuatro balizas de fuego marcan los bordes del corte y llamaradas lamen el fondo desde 55 m antes. La elección «Primera / Segunda fila» ya no se guarda entre visitas (solo durante la sesión): al entrar siempre empiezas en la primera fila, pegado al volante, salvo que la cambies en el menú

## v52.33
- OnRide MEVI SKY: más vida. Fauna de cielo (mantas, delfines y bancos de peces, modelos CC0 con animación) y pueblos vivos: ocho vecinos por pueblo que pasean y aplauden al verte, guirnaldas de bombillas que parpadean y banderines que ondean (archivos nuevos onride-mevisky-fauna.js y onride-mevisky-pueblo.js).

## v52.32
- OnRide: semáforo con la cuenta atrás de Josep (packs/onride/fx/cuenta-atras.m4a), que sustituye al audio provisional fx-cuenta y a los pitidos: tres golpes (3 · 2 · 1) y ¡YA! largo sincronizados con las luces y el panel; golpes de llegada (llegada-golpes.m4a) al entrar en la estación; el bus de sonido deja pasar sus graves en la estación (paso alto a 30 Hz).

## v52.31
- OnRide MEVI SKY: tres ingenios voladores de fantasía con toque steampunk (archivo nuevo onride-mevisky-aero.js): un zepelín grande que avanza despacio por el interior del bucle (latón y cobre, remaches, hélices de madera que giran, engranajes, chimeneas con vapor, ojos de buey y faroles con luz), un ornitóptero de madera y lona de alas batientes con piloto y caldera humeante que pasa muy cerca por la derecha, y un tornillo aéreo con piloto que gira despacio. Solo se dibujan de cerca.

## v52.30
- OnRide VULKAN: barril TNT con la mecha libre (se quitan barriles y cajas de su tramo): salpicadura de lava a 30 m, la mecha arde mientras pasas y revienta el barril; guacamayo que acompaña sin saltos ni parpadeo (posición interpolada); fiesta en la playa a la izquierda de la estación (hoguera con llamas, troncos, piedras, brasas y cuatro antorchas) con crepitar sintético que suena en la estación de salida y al llegar
- OnRide MEVI SKY: tres ingenios voladores de fantasía con toque steampunk (archivo nuevo onride-mevisky-aero.js): un zepelín grande que avanza despacio por el interior del bucle (latón y cobre, remaches, hélices de madera que giran, engranajes, chimeneas con vapor, ojos de buey y faroles con luz), un ornitóptero de madera y lona de alas batientes con piloto y caldera humeante que pasa muy cerca por la derecha, y un tornillo aéreo con piloto que gira despacio. Solo se dibujan de cerca.

## v52.29
- OnRide MEVI SKY: el castillo de cuento se sustituye por un palacio de fantasía de colores vivos (alas amarilla y roja, torre del reloj de tejado rojo, torres con cúpulas, almenas, puerta de arco de herradura, ventanas apuntadas) sobre una cima rocosa; las banderas y cometas siguen en lo alto de sus torres.

## v52.28
- OnRide MEVI SKY: pulido de las bases de las islas (sin costura de sombreado vertical, columnas redondas en la isla alargada).

## v52.27
- OnRide MEVI SKY: las bases de las islas flotantes se veían como cáscaras huecas (la malla estaba del revés y solo se veía el interior); ahora son roca maciza con costillas verticales, columnas de roca colgando por debajo, raíces y lianas, y las islas grandes tienen una cascada que cae del borde a las nubes.

## v52.26
- OnRide (todos los viajes): la música arranca con un reloj propio desde que existe el motor, sin esperar al primer fotograma con el mundo cargando; y los scripts de música y VULKAN llevan versión nueva en la URL (el service worker servía la copia vieja una vez más: de ahí «me sale 52.6» y «la música no suena al empezar»)

## v52.25
- OnRide VULKAN: justo antes del reventón del falso final hay un barril de dinamita con «TNT» estampado como un sello negro antiguo sobre madera vieja; una salpicadura de lava enciende su mecha, la chispa corre por el suelo mientras pasas y la mecha es la que revienta el barril. Los bailarines y músicos de luau conservan el color de su cara (ojos, cejas y boca): antes salían manchados.

## v52.24
- OnRide VULKAN: sobre raíl suenan los audios de tren de Josep (el «ta-tac» sintético de la rodadura baja a un rumor de fondo y sus juntas se espacian), drums de transición a 0,65 y el primer tema se precarga para que la música tiki suene desde el segundo 0; se quita el ukelele ambiente de la salida para que no se pise con la música.

## v52.23
- OnRide VULKAN (BETA de pruebas): sonido del centro del volcán con el lava-flow elegido (los demás lazos de lava quedan de fondo) y el track de 3 drums cortado en tres golpes que se oyen en cada cambio de tema (30, 50, 65,5, 147 y 187 s).

## v52.22
- **HOLIDAY WORLD (BETA)**: narraciones provisionales de las 8 fiestas del hilo de Cataluña (castanyada, tió, mona, Sant Jordi, Solsona, castells, falles y Patum) en es/en/ca; las voces están en una sola carpeta para poder cambiarlas.

## v52.21
- OnRide VULKAN (BETA de pruebas): diez criaturas de Hawái en calidad (malla suave con color por vértice, piezas que se mueven): nēnē que pasea, foca monje en la orilla, honu que nada, ʻiʻiwi que revolotea en las ʻōhiʻa lehua, humuhumunukunukuāpuaʻa que salta, ballena jorobada que sale del mar, espada de plata en las laderas, araña de cara feliz sobre su hoja y pueo que cruza la vía. Solo se dibujan las cercanas. Estación con 24 paneles de celosía cerámica verde-azulada en marcos de bambú quemado atados con cuerda, y cuatro bailarines de luau (hula, falda de hojas, ukelele, percusión) sobre el esqueleto común, con ukelele ambiente; grupo de hula en la playa. Si una animación falla, se desactiva sola sin romper el viaje.

## v52.20
- **HOLIDAY WORLD (BETA)**: la jaula del ascensor es más ancha y el caldero ya no atraviesa las maderas; las cuerdas llegan a una viga en cruz.

## v52.19
- CYBERTRIP más rápido y más adulto: velocidad de crucero +25% (viaje de 197 s a 167 s, música y efectos reajustados), lluvia de neón, niebla más densa, persecución de tres patrulleros que disparan trazadoras y revientan fachadas por delante (salida de la plaza y mercado→portal)

## v52.18
- CYBERTRIP: los aerocoches de escolta ya no se juntan ni desaparecen: van a tu lado y, al final de la bajada, se marchan en formación en V (carriles propios) y suben hasta perderse por el horizonte de la ciudad

## v52.17
OnRide MADMINE (BETA): cadena del ascensor y su «clac» mucho más bajos (música ~17 dB por encima de los efectos); los topos suenan todos al pasar (radio mayor, voz propia cada uno); caballetes y vigas pegados a las traviesas (el raíl ya no flota); el cartucho encendido pasa en arco por un lado y más alto y lejos de la cara, con sonido de mecha con panorama más abierto; el monstruo marino ya no sigue a la vagoneta: nada desde lejos hacia ti, sin parpadeo; pistoleros del Oeste de tres tipos (bandido, malo y Annie) con tintes, tamaños y giros distintos; nueve topos más armados a la derecha; los disparos suenan más fuertes y con eco en la galería.

## v52.16
OnRide VULKAN: cangrejos rehechos con malla suave y color por vértice (caparazón, ojos en pedúnculo, ocho patas y dos pinzas que se abren y cierran), más grandes y junto a la vía; se vuelven de cara a ti y se apartan de lado al pasar. Mariposas repartidas: una cada 16 m a trechos, con huecos (antes 132 en el recorrido). Sonido: el rodar sobre la vía es ahora el de dos trenes reales que se mezclan con la velocidad, la carreta descarrilada suena sobre grava, el río de lava suena donde hay lava (y en el volcán), y las explosiones del volcán usan los FX reales (la de la carreta que sale despedida, la del falso final y erupciones lejanas al verlo).

## v52.15
TV SHOW: LETRA A LETRA, LA CLAVE y EL GRAN SHOW suenan con la voz oficial de Mevi (1.380 audios en es, en y ca; 240 definiciones, palabras y frases de la clave, presentaciones de bloque). Sin audio de Mevi (preguntas propias, OpenTDB, frases con nombre) no suena nada: ya no entra la voz del navegador. El catalán deja de estar mudo en estos tres concursos. Créditos de voz como en VERDAD O MENTIRA.

## v52.14
OnRide MADMINE (BETA): la música se oye por encima de los efectos (efectos más bajos y música algo más alta, con un bajón breve de la música solo en la explosión). La explosión de la dinamita ahora se ve y se oye: fogonazo, bola de fuego, humo oscuro que sube, onda de choque, brasas, luz naranja, cámara temblando y un gran BOOM grave con eco y cola. El monstruo acuático de la caverna se rehace con malla suave (caballito de mar de luz: piel azul con puntitos luminosos, cresta y filamentos con la punta encendida, ojos dorados) y asoma por el lado izquierdo mirándote. A la salida de la mina, pistoleros del Oeste (los de WESTERN) disparan desde la izquierda; los topos de la derecha llevan fusil o pistola y nos cubren; de vez en cuando una bala furtiva golpea el metal de la vagoneta con chispas y rebote sonoro.

## v52.13
- CYBERTRIP: el dragón ahora es un DRAGÓN DE DRONES (≈1.700 puntos de luz en una sola llamada): se ve serpentear desde lejos sobre la plaza, baja hacia ti con la boca abierta y se deshace en luces que se separan, con zumbido de enjambre y soplo al romperse

## v52.12
- **CYBERTRIP (BETA)**: **cuadro de mandos nuevo** de la moto: marco biselado con luces ámbar y cian, radar con barrido y puntos, arco segmentado de velocidad con km/h grande, tres anillos de porcentaje, gráfica de velocidad en vivo, cuatro barras de energía, aviso BOOST/BRAKE y ecualizador de la música. Lienzo de 512×256 a ~15 Hz sobre las barritas en relieve del modelo (que quedan tapadas), todo ligado a la velocidad real.

## v52.11
- **CYBERTRIP (BETA)**: la pirotecnia de la costa y de la cima suena con las grabaciones «Cake Firework and Mortars» (tommylynn, Pixabay) que ya usa HOLIDAY WORLD, una por estallido y casi sin retardo, por el bus de sonido de OnRide.

## v52.10
- **CYBERTRIP (BETA)**: se quitan los arcos rectos de pilonaje, las rayas de pista discontinuas y los carteles de «palos». Los sustituyen **flechas holograma** gruesas (dos chevrones con relleno tenue que corre y contorno de luz), de pie junto a la vía a 4,6-6,3 m del eje, en tandas de unas 5 en el lado izquierdo y luego en el derecho. Una sola llamada de dibujo.

## v52.9
- **OnRide, todos los viajes**: se quitan los pitidos del semáforo de salida y el pitido inicial. Suena en su lugar una **cuenta atrás** (`fx-cuenta.m4a`, «Hybrid Teaser Countdown Ident», alineada para que su golpe final caiga en el ¡YA! y se apague en 3 s); sigue los reinicios («otra vez») y las pausas.
- **CYBERTRIP (BETA)**: el «fluosh» de la moto usa los audios de Josep: turbina que baja en bucle (tono según velocidad), pasadas que caen de tono cada 40 m y empuje de nitro + riser al acelerar fuerte. El zumbido del motor pasa a senos suaves (sin dientes de sierra). Créditos en `packs/onride/CREDITOS-MUSICA.md`.

## v52.8
- **CYBERTRIP (BETA)**: el sonido de la moto por la vía es ahora un **«fluosh» moderno**: rumor de aire que respira con la velocidad y ráfagas suaves que suben y bajan de tono cada pocos metros; desaparecen el ta-tac de juntas, el tintineo y el chirrido metálico. Opción `fluido` en `ORMUNDOS.rodadura` (los demás viajes no cambian).

## v52.7
- **HOLIDAY WORLD (BETA)**: las seis puertas del salón están **cerradas**, de madera con el nombre y el emblema de la fiesta tallados; se abren hacia dentro al elegirla. En pantalla plana la cámara del salón mira algo hacia arriba para leer los rótulos (en gafas manda la cabeza). Quedan solo las calabazas del arco de entrada.

## v52.6
PUNTERÍA HAUNTED y ZOMBIELAND: los relámpagos tenían destello pero ningún sonido; ahora cada uno lleva un trueno sintetizado (chasquido y rumor grave), con el volumen de los efectos del juego.

## v52.5
- **HOLIDAY WORLD (BETA)**: el viaje ya no sale de una estación: empieza bajando al salón en un **ascensor de madera estilo Leonardo** (jaula, cuerdas, poleas y contrapeso, con crujidos), el caldero avanza al centro y el salón gira despacio una vuelta para ver las seis puertas; si no eliges, decide solo tras la cuenta atrás. Al volver de cada fiesta se baja otra vez por el mismo ascensor. `?estacion=1` recupera el arranque antiguo.

## v52.4
Actualización automática: el service worker borra las copias guardadas de versiones anteriores al activarse (caché por versión), para que no se vea contenido antiguo.

## v52.3
OnRide (BETA): MADMINE con gran salto espectacular (rampa, vuelo, lava, aterrizaje), dinamita que pasa de topo en topo con explosión y empujón, ascensor con aspas fijadas, murciélagos y voz propia por topo, logo nuevo y vagoneta de 2 filas; VULKAN, MEVI SKY y CYBERTRIP con 2.ª fila (selector Primera/Segunda fila); jugador y Mevi siempre en la primera por defecto; semáforo común rehecho; brazos y manos del operador bien riggeados; el globo del niño Héctor pasa a Mevi; ruedas sobre raíl, gravilla y chirridos audibles, cadena más baja que la música, FX de tramo cortados y música de estación al llegar; GAFAS VR solo en gafas reales y menú sin cortes en móvil.

## v52.1
OnRide MICROCOASTER en 3D (BETA): encoges al tamaño de una hormiga y recorres en carrito de hojalata, con Mevi a tu lado, un circuito cerrado de tres mundos. DESAYUNO: mantel con azucarillos, subida por una espátula hasta la caja de cereales, tostadora que dispara tostadas, charco de leche entre aros de cereal y salto desde el borde de la mesa a un portal. TALLER: banco de carpintero con martillo, tornillos, tuercas, cinta métrica y virutas. ESCRITORIO: teclado con teclas que se hunden, libro que se cierra, grapadora que dispara, hoja de libreta, regla, monedas, clips y flexo con charco de luz. Vuelta por la mesa del desayuno hasta la estación del cielo, donde el niño de la familia le da su globo rojo a Mevi. Tres carriles, música y sonido propios y subtítulos en tres idiomas.

## v52.0
OnRide, auditoría de los 6 viajes (cada uno jugado entero por revisores independientes, con corrección de lo hallado): VULKAN aprobado (sin BETA); lava que fluye pegada al relieve, cascada con manantial, tikis con peana, tiburón de frente con gotas, pantalán con pilotes, cueva con luz y setas/cristales asentados. WILD WATERS: fauna nueva en las laderas (leones, elefantes, jirafas, cocodrilos, tortugas, serpiente, monos), cadena de subida con «clac», chapuzón y cañonazos con sonido, barca más fiel al cartel, agua continua, gruta y salida sin fallos. MADMINE: cartel metálico nuevo, cadena de subida, gemas y setas con volumen, cascada del pozo con tubería. CYBERTRIP: panel de mandos vivo, robots y City Runner, tiendas y edificios variados, persecución y coche en picado visibles. MEVI SKY: gaviotas sólidas, islas con roca, cascadas con espuma. HOLIDAY WORLD: andén a su altura. Estaciones de los 6: rótulos LED de puntos, semáforo temático, el operador ayuda a bajar a Mevi y le da el globo (el final espera a que acabe). Sonido: rodar de los vehículos, música de VULKAN por tramos, cuenta atrás 3-2-1. Créditos de la fauna dentro del viaje.

## v50.8
TV SHOW: solo suena la voz oficial de Mevi. Se quita la voz del navegador que entraba en las preguntas propias, las de OpenTDB y en LETRA A LETRA, LA CLAVE y EL GRAN SHOW: sin audio de Mevi, silencio. Comprobado: las 395 preguntas de fábrica por idioma tienen audio de Mevi.

## v50.7
Icono de la app (Quest y otros): manifiesto con `id`, `scope`, `start_url` coherente y `display: standalone`, para que no abra dos ventanas; guarda anti doble toque al abrir las gafas (VR HEADSET y GAFAS VR de OnRide). Si persiste, desinstalar y reinstalar el icono.

## v50.5
OnRide VULKAN: la cascada de la laguna ya no nace en el aire (nace de un manantial en la ladera y baja pegada a la roca hasta la laguna); la lava de fuera serpentea con ancho y bordes de costra irregulares y se apoya en el suelo real (sigue habiendo cauce excavado, mejorable); un tiburón salta de frente en diagonal en el pantalán; la música cambia al entrar en el volcán (provisional: pista de cueva de MADMINE hasta tener una propia) y el rodar de la vagoneta se oye más. MADMINE: la mandolina ya no suena dentro de la mina. Estaciones: los aplausos juntan las manos.

## v50.4
Página `/que-es.html` con el texto de la herramienta para buscadores, enlazada desde la ventana de información; `sitemap.xml` y `robots.txt` nuevos.

## v50.3
Buggy de VULKAN: máscara del capó propia, más grande y de más relieve (ceño, ojos hondos, boca con dientes).

## v50.2
- **Carteles y carátulas siempre al día**: las imágenes de las carátulas de la sala y los carteles de OnRide llevan ahora la versión en la dirección, así que el modo feria (copia guardada) y el navegador no enseñan el cartel antiguo tras una actualización.

## v50.1
- OnRide · **HOLIDAY WORLD, salón gótico**: rótulos de las puertas en español, inglés y catalán (iguales que los del pergamino), portal de Cosecha con campo de trigo, luna y calabazas, galería gótica al fondo del túnel de entrada, charcos de luz en el suelo con el color de cada portal.

## v50.0
- OnRide · **HOLIDAY WORLD, salón gótico afinado**: tono más oscuro y cálido como la carátula (sillería casi negra, losas brillantes, luz de velas), rosa de los vientos fina en dorado alineada con cada puerta, calabazas asentadas sin pisar el atrezo, murciélagos dentro de la sala, portales de Pascua (prado con huevos y conejos) y Fuegos (noche con cohetes) que se leen mejor, y entrada oeste vestida de piedra gótica con velas. La puerta recién usada ya no se ve «elegida» al volver.

## v49.9
- OnRide · **HOLIDAY WORLD, salón gótico**: el salón central de las puertas pasa a ser un gran salón de piedra oscura con bóveda de nervios, velas, araña de luz, arcos ojivales con vidriera y cada portal de fiesta asomando, calabazas, fantasmitas y murciélagos, como en la carátula. Corregido un fallo de color en el portal de San Valentín.

## v49.8
OnRide VULKAN: la máscara del capó del buggy es ahora la misma talla de los tikis del recorrido (cejas en uve, ojos rasgados con brasa, nariz ancha, boca abierta con dientes), pequeña y a ras del morro, con la cara de madera oscura tallada.

## v49.7
- OnRide · **HOLIDAY WORLD, pulido**:
  - Portal de Pascua en tonos pastel y suelo del túnel hasta el portal, sin hueco oscuro.
  - Arcos de San Valentín cubiertos de rosas (antes eran postes lisos).
  - Pergamino más grande y legible en móviles en horizontal.

## v49.6
- OnRide · **HOLIDAY WORLD, cambio maestro**:
  - **Sala central con puertas**: el viaje empieza en un salón con seis puertas, una por fiesta (Navidad, Pascua, San Valentín, San Patricio, Cosecha y Fin de año), cada una con su emblema. Eliges mirándola un momento o tocando; si no haces nada, el sistema elige una al azar sin repetir. Cada puerta da a un túnel con portal ambientado en su fiesta; al acabar el mundo vuelves a la sala, y tras las seis termina el viaje. El modo demo usa el mismo sistema.
  - **Mundos rehechos**, con identidad propia: aurora y casitas de jengibre, jardín gigante de Pascua, jardín de rosas, costa irlandesa, granja con molino y plaza con torre de reloj y dragón de linternas.
  - **Mansión**: sin la sala de baile; ahora «El baile de las doce», una danza de esqueletos alrededor de un gran reloj, con el fantasma cocinero y paredes rematadas.
  - **Música por zonas**: cada sala o mundo corta la anterior con fundido y suena la suya; los cascabeles de Navidad suenan solo dos veces; pista neutra propia en la sala. Cascabeles y borboteo del caldero solo en los portales.
  - **Pergamino con voz** de cada fiesta, en español, inglés y catalán.

## v49.5
OnRide **CYBERTRIP**: retoques de limpieza.
- Al salir del viaje se paran las animaciones de la corredora, la gente y los peces.
- Si Mevi no puede sentarse a la primera, ya no vuelve al cojín antiguo.

## v49.4
OnRide **CYBERTRIP**: una ciudad menos repetida.
- **Edificios distintos**: torres redondas, torres escalonadas en dos o tres cuerpos y cinco materiales de fachada (vidrio oscuro, hormigón con pilastras, bronce con antepechos, muro cortina azulado y ladrillo con ventanal). Cornisas, balcones y aletas por la calle; en las azoteas, depósitos de agua, climatización, conductos, antenas con luz roja, helipuertos, remates en pirámide y vallas luminosas.
- **Treinta y dos comercios, cada uno distinto**: en lugar de repetir siempre «TRONIK», cada bajo lleva su nombre, su rótulo (cinco estilos: cajón, marco de neón, bombillas, panel liso…), su escaparate con género según el oficio (clínicas de implantes, fideos, armería, bar de bebidas, arcade, tatuajes, criogenia, veterinario…) y su toldo o visera. Se pintan en el propio código.
- **La corredora de MSGAME** corre por la acera de la calle del taller, en tu mismo sentido, con su ropa de correr y una estela de luz; la dejas atrás a media calle.
- **Mevi, bien sentada**: ya no va subida en un cojín delante del asiento; va en la butaca del sidecar, con la espalda en el respaldo y una barra de seguridad a la altura de las manos.
- Todo el detalle nuevo se dibuja solo en el tramo de calle donde vas (y no dentro del club), para no pasar de los 500 000 triángulos.

## v49.3
OnRide VULKAN: buggy ajustado a su cartel (máscara tallada a ras del morro con ojos encendidos, placa del techo, ataduras de cuerda en las uniones, tabla turquesa atada al costado, puerta 01) e interior rehecho: butacas de mimbre y cuero con marco de caña, volante de cuatro radios con aro forrado, columna y brida, relojes en el salpicadero, asideros y barra con anclajes.

## v49.2
- OnRide · **carteles de los 6 viajes** (horizontal y vertical) con la **placa ONRIDE nueva** en lugar de la pastilla de madera; título, filo dorado y escena se quedan igual. Se ven en las tarjetas, el cartel de carga y el menú de las gafas.

## v49.1
- OnRide · **logo ONRIDE nuevo** (placa de acero con franjas de aviso) en todas partes, en alta y con fondo transparente:
  - **Cabecera** de OnRide: mismo ancho que el logo anterior, sin mover ni cortar nada en TV, ordenador, tablet y móvil.
  - **Menú de las gafas**: el logo apaisado con ancho tope, para que el título y la ayuda sigan enteros.
  - **Carátula** de la portada de MSGAME y **rótulo** del juego (con «LAB» rehecho, ya sin cortar por abajo).
  - **Estaciones**: arco de entrada, pantalla de la consola (logo en vez de letras) y polo del operador (pecho y espalda).

## v49.0
- OnRide · **MADMINE**, vagoneta como la del cartel:
  - **El candil cuelga por fuera** del costado, en su brazo: ya no se cruza con la barra desde ningún ángulo. Sigue balanceándose y con su llama de gas.
  - **Mevi va bien sentada** en su asiento, con las manos en su asidero, y se quita la barra añadida que se metía en la vista.

## v48.9
- OnRide · **operador de las estaciones**, uniforme revisado:
  - **Polo de verdad**: cuello de polo con sus puntas que rodea el cuello y tapeta negra con dos botones en lugar del pico con camiseta blanca; sin las motas claras del tejido.
  - **Gorra**: copa de seis gajos con costuras y botón, más ceñida, visera más larga unida a la copa (sin hueco por el que se viera la frente) y negro de verdad; el isotipo de AVHUB, plano, centrado en el panel delantero y bien orientado.
  - **Logo del pecho**: algo más a su izquierda y más arriba, con LAB más pegado.
- OnRide · el **semáforo de las estaciones** usa los cuatro pitidos de salida de siempre (rojo, rojo, ámbar y verde en el ¡YA!) en lugar de pitidos sintéticos.

## v48.8
- OnRide · **el operador de todas las estaciones**, nuevo uniforme:
  - **Polo negro liso**: fuera el punto de lana (la malla se alisa y el color queda uniforme).
  - **Logo ONRIDE LAB bordado** en el pecho, a su izquierda, con puntada, canto marcado y algo de relieve, sin brillo; ONRIDE LAB · STAFF también bordado en la espalda.
  - **Gorra negra** con el isotipo de AVHUB bordado en sus colores, ceñida a la cabeza (tapa todo el pelo) y con visera; va pegada a la cabeza y sigue todos sus gestos.

## v48.7
- OnRide · **VULKAN**: último retoque de los tikis grandes: las antorchas llevan cesto trenzado (aros de caña y costillas) y la barba es más grande y redonda bajo el labio.

## v48.6
- OnRide · **VULKAN**: los tikis grandes, aún más cerca de su cartel: la nariz manda en la cara (bola ancha con orificios hondos), la boca va abierta de par en par con el fondo negro entre las dos filas de dientes, la corona tiene el borde liso, y bajan a 4,5 m algo vencidos hacia la vía para que la cara se lea de frente desde el asiento. Sus antorchas pasan a ser de estaca gruesa con cesto grande y llama grande.

## v48.5
- OnRide · **VULKAN**: los dos tikis grandes, retallados para que sean los de su cartel: nariz ancha y redonda con sus aletas, boca abierta de labios gruesos con dos filas de dientes bien separadas y el fondo oscuro, barba redonda con vetas, ojos almendrados más grandes de brasa naranja, madera con veta fina y nítida. Ahora se les ven los pies sobre una losa de basalto, y llevan una antorcha a cada lado con la llama a la altura de la cara.

## v48.4
- OnRide · pegatina **BETA** en todo viaje que aún está en pruebas: cinta diagonal en su tarjeta del menú, en el cartel de carga, junto al logo durante el viaje y en su tarjeta del menú de las gafas. Una sola lista de viajes aprobados en onride.html (`APROBADO`): al aprobar uno, se añade allí y la pegatina desaparece en todas partes. De momento ninguno está aprobado.

## v48.3
- OnRide · **VULKAN**: los dos grandes tikis de su cartel ya están en el viaje. Dos tótems de casi 6 m tallados como los del cartel (corona con escudo, ceño en V, ojos rasgados que arden, boca abierta con dos filas de dientes, barba y manos sobre la barriga), uno a cada lado de la vía en la subida de cara al volcán en erupción, con lava a sus pies, bloques de basalto y antorchas a los lados. Las tallas que ya había por el recorrido siguen en su sitio.

## v48.2
- OnRide · **sonido real** del Buzón FX en cinco viajes (43 grabaciones, sin graves bajo 100 Hz y al menos 6 dB por debajo de la música): **MEVI SKY** (ballena, quemador, viento, campanas, arcoíris, nube, cascada, molino, granja, conejos, ruedas, niños y pompas), **CYBERTRIP** (club, vítores, coches voladores, láser, humo, androides, recreativos, comidas, gaviotas, surtidores, neón y ciudad), **HOLIDAY WORLD** (música propia de la mansión, San Valentín, San Patricio y la cosecha; órgano, bruja, caldero, puerta mágica, cascabeles, pájaros, banquete y fuegos), **WILD WATERS** (música pirata en la gruta del tesoro y el kraken, goteo y carcajada) y **MADMINE** (banjo al llegar a la estación).

## v48.1
- OnRide · **MEVI SKY**: el ultraligero afina su silueta: morro redondeado y parabrisas de burbuja más grande, como en su cartel.

## v48.0
OnRide MEVI SKY por debajo del tope de triángulos de las gafas sin cambiar lo que se ve: ovejas y conejos con versión sencilla de lejos, nubes lejanas y mar de nubes más ligeros

## v47.9
- OnRide · **estaciones más ligeras** en los seis viajes: las piezas fijas del andén (barandillas, postes, consola, semáforo, arco y puertas) se dibujan juntas por color, de unas 118 piezas a unas 53, con el mismo aspecto. Las puertas, el torniquete y la campana se siguen moviendo igual. Menos tirones al salir y al llegar, sobre todo en las gafas.

## v47.8
- OnRide · **MADMINE**: segunda pasada a la vagoneta para parecerse más a la de su cartel: caja más alta, marco y tubos de acero gris con óxido, y cojines gordos de cuero con capitoné y botones de latón, con el respaldo asomando por encima de la caja.

## v47.7
- OnRide · **VULKAN**, más ligero para las gafas (de 0,8-1,2 millones de triángulos por fotograma a 0,26-0,67 según el tramo, sin cambiar lo que se ve):
  - Raíles y traviesas: solo se dibuja el tramo cercano (antes, los 1.943 m enteros en cada fotograma).
  - Palmeras y árboles pasan a su versión ligera a más de 45 m; las plantas del suelo solo se dibujan de cerca; los árboles lejanos van sin malla de ramas; las hojas de palmera llevan menos piezas.
  - Mariposas, aves, peces y cangrejos ya no gastan en huecos vacíos; los apoyos de madera del interior no se dibujan en la isla.
  - Sonido: los fondos graves del viaje (retumbo, volcán, lago, mar, cascadas, burbujas, estampidos) suben una octava para que se oigan con el filtro común de graves.

## v47.6
OnRide MEVI SKY más ligero para las gafas: globos, cometas, pájaros y conejitos de nube se dibujan por lotes (casi la mitad de llamadas de dibujo), nubes agrupadas y menos triángulos en patas, conejos lejanos y pompas

## v47.5
- OnRide · **WILD WATERS**, segunda ronda de aligerado:
  - De media se dibujan 213 mallas (eran 240 y, al empezar, 318) y 533 k triángulos (eran 565 k y 776 k).
  - El árbol ligero lleva tronco y ramas en una pieza, y las palmeras lejanas tronco y penacho; cinco plantas de sotobosque en vez de siete; las aves posadas y los monos solo se dibujan cuando están cerca.
  - Las bandadas de guacamayos llegan desde un lado y acompañan a la barca, sin pasar por encima del recorrido.

## v47.4
- OnRide · **arreglos comunes a todos los viajes**:
  - **Sonido sin distorsión**: todo lo que suena en OnRide (la música de cada viaje, sus efectos, la estación y la radio del menú) pasa por la misma cadena antes de los altavoces: filtro que quita el subgrave por debajo de 100 Hz (en las gafas y en altavoces pequeños solo distorsionaba), limitador de seguridad también para la música, y los compresores de cada viaje ya no suben el volumen solos. Los efectos quedan por debajo de la música (de 7 a 17 dB, medido en cinco tramos de cada viaje).
  - **El cartel del viaje mientras carga**: en lugar de la pantalla negra con la música sonando, el cartel del viaje (el vertical en móvil y tableta de pie) con el rótulo «Cargando…» hasta que el mundo está listo.
  - **Subtítulos en inglés y catalán** de los seis viajes, en el menú y en el menú de las gafas.
  - **Logos nítidos en 3D**: los rótulos de las estaciones y el arco de entrada usan los logos a unos 1.000 px (antes 200 px, borrosos en las gafas); la estación de **HOLIDAY WORLD** lleva también su logo.
  - **Rendimiento**: un solo cargador de texturas comprimidas para todo OnRide (antes cada viaje creaba el suyo) y una herramienta común que mide cada fotograma (llamadas de dibujo y triángulos) y ayuda a juntar copias, recortar por distancia y poner niveles de detalle. Con `?rend=1` se ve un marcador encima del viaje.
  - **Robot con esqueleto**: el robot de MSGAME tiene ya el esqueleto común de los personajes, así baila, saluda y anda con las mismas animaciones que Mevi y la familia (versión completa y ligera).
  - Saltar a otro punto del viaje durante la espera de la estación ya no lo deja en pausa.

## v47.3
- OnRide · **WILD WATERS**: la barca se acerca a la de su cartel: casco turquesa gastado más vivo, franja coral con zigzag, postes del toldo pintados de turquesa y cubierta despejada (sin rótulos, foco, farol, salvavidas ni remos).

## v47.2
- OnRide · **CYBERTRIP**, repaso general:
  - **Gente de verdad en la fiesta**: en los podios y la pista del club y alrededor del globo de la plaza hay personas animadas que bailan, saludan y aplauden (los androides siguen en el resto de la ciudad).
  - **Escaparates con género**: las tiendas a pie de calle enseñan estanterías con productos de colores en lugar de un cristal vacío.
  - **Club más ligero**: menos androides detallados a la vez dentro del club.
  - Los dos tiburones comparten un solo modelo (se descarga una vez).
- OnRide · **menú**:
  - **Sin scroll en TV y ordenador**: las tarjetas se encogen y se reparten en más columnas hasta caber enteras en pantalla (en el móvil sigue habiendo desplazamiento).
  - **RESTABLECER** en la emisora (vuelve a ONRIDE FM) y en «Mis viajes» (los borra todos, con confirmación de dos toques).
  - En gafas, OnRide abre directamente el modo de ver sin preguntar; el espejo reintenta la conexión con pausas en vez de sin parar.
  - Ventanas de emisora y de «tu vídeo» con nombre para lectores de pantalla.
- OnRide · **menú de gafas**: «LAB» ya no cae encima del logo y la ayuda va en dos líneas, sin cortarse.

## v47.1
- OnRide · **MEVI SKY**: el ultraligero se pinta como el de su cartel: cabina azul metalizada, asientos de cuero marrón con costuras, ala roja por arriba y blanca por debajo con el borde rojo, carenados de rueda rojos y hélice negra de dos palas con cono plateado (sin aro ni rótulo).

## v47.0
- OnRide · **HOLIDAY WORLD**:
  - **Música propia (provisional)**: vals de la mansión, tema de las fiestas y fin de año en los fuegos, con cierre al llegar. Son temas libres que ya estaban en la biblioteca; se cambiarán por los definitivos cuando lleguen.
  - **Créditos a la vista**: al acabar el viaje, junto a «otra vez», sale el texto de créditos en español, inglés y catalán.
  - **Sala de las puertas**: un candelabro quedaba demasiado cerca del paso del caldero; ahora hay dos, uno a cada lado de la entrada y bien apartados.

## v46.9
- OnRide · **HOLIDAY WORLD**, repaso completo:
  - **Caldero definitivo**: flota sin chasis ni ruedas sobre un aro de runas moradas, con una sola calabaza delante, un bastón de caramelo a un lado y un regalo al otro.
  - **Menos repetición**: una calabaza gigante con su corro en el huerto y pocas más (21 en todo el viaje en vez de 122), ocho bastones de caramelo alternos y el carrusel de la sala de las puertas sin calabaza repetida.
  - **Mariposas nuevas**: ala pintada, bisagra en el cuerpo y de cara a donde vuelan, apartadas del paso del caldero.
  - **Más ligero**: las calabazas se dibujan por grupos, las parejas del vals solo cuando entras en el salón y una sola luz móvil a la vez.
  - **Sonido más limpio** en altavoces pequeños y gafas: trueno, latido y petardos sin graves que retumban, y limitador solo de seguridad.
  - El subtítulo sale también en inglés y catalán.

## v46.8
- OnRide · **MADMINE**: la vagoneta se acerca a la de su cartel (hierro rojizo de óxido, madera más oscura, cuero marrón con capitoné, tubo que enmarca la puerta, ruedas de disco con agujeros, faros pequeños abajo, sin rótulos ni arcón) y el **candil** pasa a ser de **llama de gas**: dardo azul y penacho cálido que parpadea, con su resplandor, y se **balancea como un péndulo** con las curvas, las frenadas, las aceleraciones y las pendientes.

## v46.7
OnRide MEVI SKY más pulido: las ovejas ya andan (patas articuladas, dan unos pasos a otro pasto y vuelven a pacer), los conejos del prado son peluches articulados como los de las nubes (cabeza que te mira, orejas que se echan atrás al saltar) y los árboles son frondosos de copa redonda y hay más

## v46.6
- OnRide · **MADMINE**, más vida y mejor acabado:
  - **Bandadas que se te cruzan**: murciélagos que salen espantados por la galería tras el barreno y otros que vienen de frente, más en el túnel de frenado, y cuervos que pasan rasantes en la vuelta por el cañón. Siempre por fuera del hueco de la vagoneta.
  - **Buitres y murciélagos con cuerpo**: cabeza, orejas o pico, y alas de dos tramos que baten desde el hombro y la muñeca.
  - **La criatura del mar subterráneo** es ahora una serpiente de una pieza, con lomo, aleta que ondea, vientre claro y manchas que brillan.
  - **Mevi lleva su barra de seguridad** acolchada sobre el regazo.
  - La galería de la mina tira a **roca cálida**, sin el tono verdoso.
  - Topos más ligeros de dibujar: la cara va con la piel y la lámpara con el casco (de 4 o 5 piezas a 2 o 3 por topo), y comparten material.
  - Menos trabajo por fotograma (sin objetos nuevos en cada paso) y aviso en la consola si falta el modelo de los topos o el del atrezo.

## v46.5
- OnRide · **VULKAN**, repaso tras la revisión:
  - **Mariposas** a la altura de la vista y a los lados y más grandes (antes casi no se veían), siempre fuera del paso del vehículo.
  - **Tiburón articulado** en el pantalán: salta por delante del buggy, de lado a lado, moviendo el cuerpo y la cola (sustituye al pez grande de antes). Los demás saltos del mar se reparten para que nunca coincidan más de dos.
  - Recorrido entero comprobado con rayos: nada sólido entra en el paso del vehículo.

## v46.4
- OnRide · **WILD WATERS**, más ligero y más vivo:
  - **Rendimiento**: de media se dibuja un 27 % menos de triángulos y un 25 % menos de mallas. Dentro de la gruta ya no se pinta nada de la selva (menos de la mitad que antes); los árboles de la orilla y las rocas pasan a su versión ligera con la distancia, el relieve va en trozos más grandes y hay menos variantes de palmera lejana.
  - **Cielo propio**: mediodía tropical azul con cúmulos y calima en el horizonte, pintado al abrir (antes compartía el cielo de otro viaje).
  - **Agua**: la laguna y la bahía son turquesa también en lo hondo, y en el borde de la cascada la espuma va a vetas sobre el agua en vez de ser una lámina blanca.
  - **Mariposas**: alas dibujadas con borde oscuro, color y lunares, que baten por la bisagra del cuerpo y reciben la luz del sol; unas revolotean en las orillas y otras acompañan a la barca por los lados, sin cruzar por delante.
  - **Detalles**: nenúfares redondos con flor de dos coronas de pétalos, y aletas de tiburón con perfil curvo y grosor.
  - Por dentro: si se sale durante la carga se libera lo que llega después, y menos memoria movida en cada fotograma.

## v46.3
- OnRide · **MEVI SKY**, lote de la revisión:
  - **Mariposas**: revolotean junto a la pista al salir y al volver, y dos acompañan a la cabina durante el despegue. Alas de dos lóbulos con anillos de color que baten cerrándose en V.
  - **Amigos de MEVILAND en las nubes**: el Profesor Búho, el Señor Brócoli y el Maestro de Ceremonias, articulados y animados, saludan o bailan desde su nube y se giran hacia ti al pasar.
  - **Castillo**: la piedra ya no hace costuras en las torres redondas y los tejados llevan teja de escama.
  - **Ovejas**: lana más suave, sin facetas a la vista.
  - **Confeti** al cruzar el arcoíris, que cae por dentro de la cabina.

## v46.2
- OnRide · **CYBERTRIP**: la moto se rehace para ser la de su cartel: carenado plateado con ojos de luz cian y visera magenta, gran turbina cromada delante, depósito y casco de bronce, colín con dos escapes de cobre, cúpula de cristal, y sidecar de cápsula plateada y bronce con franja de luz y barandilla cromada. Rueda sobre los dos raíles de neón del viaje.

## v46.1
- OnRide · **estaciones vivas en los seis viajes** (VULKAN, MADMINE, WILD WATERS, CYBERTRIP, MEVI SKY y HOLIDAY WORLD), con 10 segundos de espera animada antes de arrancar:
  - **La familia hace cola** tras las barandillas, charla, mira el móvil y saluda; **anima a la salida** con los brazos en alto y **aplaude a la llegada**. Una madre y su hijo con globo esperan el siguiente turno en el andén.
  - **Barreras de entrada y salida**: torniquete con su rótulo ENTRADA, puertas del andén que se abren al llegar y puerta de SALIDA aparte.
  - **Operador de la atracción**: el jugador de golf con polo rojo del parque y el logo ONRIDE LAB en pecho y espalda («STAFF»), junto a su consola; da la salida con el brazo y despide al pasajero.
  - **Semáforo ambientado en cada viaje** que se enciende con los pitidos: PREPARADOS (rojo), LISTOS (ámbar), ¡YA! (verde) con confeti y destellos. Antorchas tiki en VULKAN, farol de mina en MADMINE, luces de barco en WILD WATERS, neón en CYBERTRIP, globos en MEVI SKY y calabazas en HOLIDAY WORLD; panel con cuenta atrás en español, inglés y catalán.
  - **Arco de entrada** con el logo del viaje y ONRIDE LAB, guirnaldas y sonido de gente esperando. Nada cruza ni roza la vía.

## v46.0
- OnRide · **MEVI SKY**:
  - **Avioneta de frente**: un biplano azul y marfil viene hacia ti por el cielo y te cruza por la derecha, muy cerca. Lo pilota la corredora de MSGAME con gafas de aviadora, cazadora y bufanda roja al viento: levanta el brazo, te saluda y te sigue con la mirada. Motor con cambio de tono al pasar.
  - **Conejitos de nube** (en lugar de las jirafas): seis nubes de algodón a los lados con conejos de peluche; unos roen zanahorias de gominola que se van acortando y otros brincan en corro como en una cama elástica. Mueven las orejas y te miran al pasar. Zanahorias de gominola gigantes plantadas en las nubes.

## v45.9
- OnRide · **salir de un viaje vuelve al menú de OnRide**: Escape, la ✕ (cualquiera de las dos) y el botón «atrás» del mando de la tele ya no sacan al videoclub desde dentro de un viaje, de un vídeo o de una ventana; solo desde el menú de OnRide se sale al cartucho. En las gafas, de un viaje se vuelve a su menú.

## v45.8
- OnRide · **WILD WATERS**, la cámara del tesoro:
  - **Oro de metal**: los montones, el ídolo, los cofres y los monos dorados de las ruinas reflejan las antorchas, el farol de la barca y el sol, con el brillo blanco en el canto y destellos que se encienden y se apagan.
  - **Más tesoro**: monedas sueltas apoyadas en los montones y desparramadas hasta el agua, pilas de monedas, copas, bandejas y lingotes medio hundidos, y más joyas.
  - **Cáusticas**: los reflejos del agua bailan sobre el oro y sobre la roca de toda la gruta.

## v45.7
- OnRide · **HOLIDAY WORLD** (BETA), viaje nuevo que ocupa el sitio de CAÑÓN, que desaparece:
  - **Sin vía (trackless)**: vas con Mevi en un caldero encantado que se desliza libre sobre un resplandor morado, gira solo para encararse a cada escena, sube como un ascensor y cae.
  - **El recorrido** (circuito cerrado, 4 min 40 s): el vestíbulo de la mansión encantada (estación), la galería de retratos que te siguen con la mirada, el salón de baile de los fantasmas (lo cruzas flotando), el cementerio con esqueletos que salen de sus tumbas, murciélagos y huerto de calabazas, y la SALA DE LAS PUERTAS, con una puerta para cada fiesta.
  - **Seis mundos de fiesta**: NAVIDAD (pueblo nevado, tren de juguete, duendes que tiran bolas de nieve y bajada rápida entre bastones de caramelo), PASCUA (huevos gigantes, conejos, mariposas y el gran huevo que se abre), SAN VALENTÍN (lago con cisnes, globos y cenador), SAN PATRICIO (arcoíris, duendes y la olla de oro que salpica monedas), la COSECHA (el banquete de otoño) y la NOCHE DE FUEGOS (la plaza en fiestas, el ascensor-cohete entre fuegos artificiales y la caída hasta la puerta de la mansión).
  - Personajes con esqueleto y animación, atrezo y texturas de licencia libre (CC0): ver `packs/onride/holidayworld/CREDITOS.md`. Cartel propio en el menú.
  - Pendiente en esta beta: caldero definitivo (sin ruedas, con una sola calabaza), sonidos grabados, música propia y prueba en gafas.

## v45.6
- OnRide · **VULKAN**: el buggy sale limpio, tal como es en su cartel: sin ninguna antorcha en el vehículo y sin máscaras sobre el capó de cara al pasajero; queda la máscara tallada del morro.

## v45.5
- OnRide · **logo de cada viaje en sus rótulos 3D**: el pórtico de la estación y los carteles colgados de MADMINE, el rótulo tallado de los hastiales de VULKAN, el de WILD WATERS, la puerta de neón de CYBERTRIP y el cartel sobre el hangar de MEVI SKY pintan el logo de la atracción en vez del nombre escrito. Si el logo no carga se queda el nombre. Nuevo `ORMUNDOS.rotuloLogo` para que cualquier viaje (también HOLIDAY WORLD) lo use en sus rótulos.

## v45.4
- OnRide · **MEVI SKY**:
  - **Mevi va en el asiento amarillo de tu izquierda**, a la medida del asiento y con su arnés de cinco puntos; desaparecen la sillita roja y el cojín elevado de delante, y ya nada le atraviesa la cabeza ni queda su pelo pegado a tus ojos.
  - **Color de Mevi**: con la luz clara del amanecer se quemaba (manos y pies en amarillo chillón); ahora se ve con sus colores.
  - **Pompas de jabón con sonido**: burbujeo al salir (más agudo cuanto más pequeña la pompa) y un «pop» cuando estalla cada una, por su lado y más flojo cuanto más lejos.

## v45.3
- OnRide · **VULKAN**, todo apoyado en el suelo:
  - **La vía**: la grava ya no es una franja de ancho fijo pegada encima del terreno. Se mide el suelo a cada metro: es un terraplén cuyo talud baja hasta tocar tierra; donde el suelo se va, la vía pasa sobre caballetes de madera con los postes hasta el fondo, y si solo falta por un lado, ese borde lo sujeta un muro de troncos.
  - **En la isla** desaparece la franja ancha de tierra que parecía un camino pegado bajo la vía: queda un arcén estrecho al pie del terraplén.
  - **En las galerías**: los pies de los cuadros de madera bajan hasta el suelo de verdad (donde no hay suelo, no hay cuadro); barriles, cajas y llantas solo se ponen donde toda su base toca suelo, y el pico ya no se queda de pie solo.

## v45.2
- OnRide · **MADMINE**, topos como los del cartel:
  - **Topo nuevo**: pelaje gris pardo con mechones y pelusa al contraluz, panza y morro claros, mofletes, ojos risueños, boca abierta con su paleta, bigotes, orejas, manos rosas con cuatro dedos y pulgar, y pies con dedos. Casco con banda y una lámpara grande y redonda. Ya no llevan gafas ni pañuelo.
  - El topo del andén que quedaba **pegado a la vagoneta** se aparta, y los demás se retiran un poco del borde.
  - **Mevi se ve a tu lado**: iba sentada, pero quedaba fuera de la vista con la vagoneta nueva; ahora va un palmo por delante.
  - En la llegada **ya no suena el ukelele**.

## v45.1
- OnRide · **WILD WATERS**, retoques tras la prueba:
  - **Lianas**: ya no cuelgan del aire. Nacen dentro de la copa de los árboles (grandes árboles nuevos en la misma orilla del río, con las ramas sobre el agua) y caen con sus hojas; algunas van de rama a rama. Los monos que se columpian cuelgan también de un árbol.
  - **Guacamayos y gaviotas** nuevos: cuerpo liso, cabeza con pico de gancho y ojos, cola de plumas largas y alas de dos tramos con sus hileras de plumas, que baten doblando la punta. Posados pliegan las alas y miran a los lados.
  - **Monos** nuevos: capuchinos de formas suaves, con cara, orejas, manos y cola enroscada; mueven cabeza, hombros y codos, se rascan y levantan los brazos cuando pasas. Los piratas llevan pañuelo, parche, aro y camiseta de rayas.
  - **Peces y delfines**: saltan solo en momentos contados y nunca más de dos a la vez, cada uno con su arco, su distancia y su tamaño, y siempre de cabeza en el sentido del salto.
  - **Cascada**: el agua ya no se ve dentro de la barca (ni al asomarse al borde, ni en la caída, ni al zambullirse); la lámina de agua es turquesa con vetas de espuma. Al caer, un **salpicón enorme**: dos muros de agua que se abren a los lados, la ola de proa que atraviesas, lluvia de gotas, nube de rocío, gotas que resbalan por el visor y un golpe de sonido grave.
  - **Entrada de la gruta**: un peñón de roca con la cabeza de un kraken tallada sobre el arco, tentáculos de piedra que bajan por los lados y salen del agua, estalactitas, musgo, dos braseros y niebla que sale de dentro.
  - Mevi ya no se queda en el aire después de un chapuzón: da un respingo y vuelve a su asiento.

## v45.0
- OnRide · **VULKAN**: el buggy sale tal cual es su modelo, sin las dos máscaras añadidas en el capó de cara al pasajero.

## v44.9
- OnRide · **logo de cada atracción dentro del viaje**: la barra de arriba enseña el logo de VULKAN, MADMINE, WILD WATERS, CYBERTRIP, MEVI SKY o HOLIDAY WORLD en lugar del nombre escrito (si el logo no carga, vuelve el nombre). Dentro de la consola deja sitio al botón ✕ de salir de arriba a la izquierda, y el tema que suena baja lo justo para no tocarlo. Probado en tele, ordenador, tableta y móvil, en vertical y horizontal.
- OnRide · **filo dorado** en los carteles que faltaban: MEVI SKY (horizontal y vertical) y CYBERTRIP (horizontal).

## v44.8
- OnRide · **CYBERTRIP**, peces de la bahía: saltan de cabeza en el sentido del salto, solo en momentos puntuales y como mucho dos a la vez (dos tiburones de distinto tamaño y trayectoria sobre la vía, y peces sueltos a los lados, cada uno con su arco, su distancia y su tamaño, que suben hasta tu altura).

## v44.7
- OnRide · **VULKAN** con el ambiente de su cartel:
  - **Atardecer**: cielo morado con el horizonte en naranja, sol bajo que alarga las sombras, bruma cálida hacia poniente y su reflejo sobre el mar y la laguna. El mar ya no se ve plano: tiene oleaje, espuma y el camino de luz del sol.
  - **Volcán en erupción todo el viaje**: columna de humo oscuro con el vientre encendido, bombas de lava con estela y coladas que bajan por el cono desde el cráter. La roca del volcán es negra, con grietas al rojo.
  - **Ríos de lava a los lados de la vía**, en la subida al volcán y a la salida del tubo de lava: nacen bajo un montón de bloques, corren por su cauce entre caballones de roca agrietada y acaban en una poza. Resplandor naranja sobre la lava.
  - **Vía**: tablones gruesos, anchos y bastos de madera oscura, cada uno a su aire; raíles de acero oscuro; balasto de grava volcánica negra con ascuas; **chispas en la rueda de fuera** en las curvas cerradas.
  - **Decorado**: las tallas tiki arden por dentro (ojos y boca encendidos), antorchas a los dos lados cada pocos metros, más palmeras y matas junto a la vía, y **pavesas y jirones de humo** que cruzan por delante.
  - **Peces**: saltan solo de vez en cuando y nunca más de dos a la vez, cada uno por su lado, con su altura, su largo de salto y su tamaño, de cabeza hacia donde van.
  - **Mariposas nuevas**: alas de dos lóbulos con centro claro, banda de otro color y filo oscuro, en ocho colores; baten cerrándose hacia arriba y revolotean a botecitos.

## v44.6
- OnRide · **VULKAN**: el buggy ya no lleva las dos antorchas delanteras; quedan las dos de atrás y, delante, las máscaras tiki del capó a la vista desde el asiento.

## v44.5
- OnRide · **carátula del juego**: el logo ONRIDE ya no pisa el rótulo «LAB» de la escena; el logo es algo más pequeño, la franja de arriba queda limpia y «LAB» se lee entero y separado.

## v44.4
- OnRide · **VULKAN**, el buggy tiki se rehace para ser el de su cartel: carrocería de estera dorada con cañas de bambú, **una gran máscara tallada en el morro** entre dos faros con corona de hojas, parachoques de bambú grueso, capó con rejilla de cañas, volante, puerta pintada con el **01** en turquesa, naranja y rojo, cenefa de triángulos en la caja trasera, llantas de bronce, asientos oscuros, **techo de paja a dos aguas** con escudo tallado y flecos, cuatro antorchas encendidas (las delanteras en los postes del parabrisas), tabla de surf en la aleta y plantas en la caja.

## v44.3
- OnRide · **el cartel ONRIDE pasa a ser el logo**: sustituye al rótulo escrito en la cabecera de OnRide (pantalla, móvil y tableta), en la ventana de «¿Con qué lo vas a ver?», en la barra del viaje, en el menú de las gafas, en la carátula del juego y en su rótulo de las tarjetas para compartir.
- OnRide · **títulos de los carteles con filo dorado** para que se lean mejor en las tarjetas: VULKAN, MADMINE y WILD WATERS (horizontal y vertical) y CYBERTRIP (vertical). Los demás llegarán en la próxima versión.

## v44.2
- OnRide · **MADMINE**, los detalles que faltaban de su cartel:
  - **Repisas de roca**: los topos mineros ya no están en tarimas de madera, sino en repisas de roca que salen de la pared.
  - **Cuerdas en los entibados**: amarres de cuerda en lo alto de los postes y cuerdas con comba entre ellos.
  - **Dinamita**: mazos de cartuchos atados con la mecha chispeando, junto a cada topo y por el suelo de la galería antes del barreno.

## v44.1
- OnRide · **CYBERTRIP**, segunda versión tras la revisión:
  - **Recorrido con mucha más acción** (3 km, 197 s): subida a una cima y caída a la avenida, dos lanzamientos, vuelta y media en espiral al globo de la plaza rozando los edificios, brincos por el mercado, salto sobre la bahía y la espiral de la megatorre.
  - **Edificios que se atraviesan por dentro**: un **club de fiesta** (pista de baldosas de luz, cabina de DJ con pantalla gigante, barra con camareros, tarimas, láseres, bola de espejos, humo y confeti) y un **megabloque de viviendas** (casa de comidas, patio de vecinos con balcones, ropa tendida, pasarelas y farolillos, y salón recreativo).
  - **Personajes y animales nuevos**: androides articulados que bailan, pinchan, sirven, juegan, pasean y saludan (sustituyen a los robots sencillos); aerocoches en el tráfico, en la escolta y cruzando por delante; tiburones que saltan sobre la vía, banco de peces, gaviotas en los postes y bandadas en vuelo.
  - **Nada sobre el agua**: la megatorre queda en una península y la bahía se abre limpia hasta el horizonte.
  - **Muchos más efectos**: chispas en los raíles al frenar, estelas de luz a gran velocidad, fuegos en la cima y en la plaza, surtidores que se disparan a tu paso, chorros de humo en las puertas; y sonidos nuevos (vítores, láseres, chapuzones, gaviotas, máquinas recreativas, eco al entrar en los edificios).
  - **Vía futurista como en el cartel**: dos vigas oscuras con tira de neón cian, sin traviesas; y el dragón, cian con melena magenta.
  - Si los modelos no cargan, el viaje sigue con la versión sencilla.

## v44.0
- OnRide · **MADMINE** se acerca a su cartel:
  - **Vía de hierro oxidado**: raíles marrón rojizo, más estrechos, con el canto de rodadura pulido; traviesas viejas torcidas, desiguales y de tonos distintos; **chispas en las ruedas** cuando la vagoneta corre.
  - **Cristales grandes**: racimos de prismas gruesos de amatista (los que más), esmeralda, rubí y violeta, que iluminan la roca con su color. La galería queda en tonos marrón-morados, con la luz cálida de los faroles de aceite.
  - **Los topos vitorean**: al pasar la vagoneta dejan de picar, levantan el pico y saltan.

## v43.9
- OnRide · **WILD WATERS** con el ambiente de su cartel:
  - **Agua y luz**: río turquesa-esmeralda, más espuma al paso de la barca, rayos de sol dorados entre los árboles y más cascadas (con su bruma) a los lados de la grande.
  - **Decorado**: seis templos escalonados de piedra con escalinata, santuario y glifos asoman entre la selva; lianas que cuelgan sobre las orillas; raíles de acero oscuro sobre traviesas de madera mojada.
  - **Vida**: el kraken de la gruta ahora es morado y simpático (ojos grandes, sonrisa y mofletes) y su cría saluda en la bahía, entre la barca y el galeón.

## v43.8
- OnRide · **MEVI SKY** con el ambiente de su cartel:
  - **Amanecer pastel**: cielo de lavanda arriba a melocotón y rosa en el horizonte, sol bajo y cálido, y mar de nubes doradas y rosadas.
  - **Islas sobre nube**: las islas flotantes ya no tienen base de roca; se apoyan en nubes algodonosas.
  - **Casitas de tejado naranja** de teja y **molino de aspas rojas** con caperuza roja.
  - **Globos de rayas pastel**, **ballenas azul lavanda** de vientre claro y **gaviotas blancas**.

## v43.7
- OnRide · **VULKAN**: la gruta y las galerías cambian los cristales de colores por **flora luminiscente** propia (las gemas quedan para MADMINE): corros de setas de sombrero moteado con las laminillas encendidas, cortinas de zarcillos que cuelgan del techo con pulsos de luz que bajan, hongos de repisa en las paredes, manchas de liquen y esporas flotando. Todo late despacio y se aviva cuando pasas cerca; nada invade el paso del buggy.

## v43.6
- OnRide · **carteles oficiales** de los cinco viajes propios: VULKAN, MADMINE, WILD WATERS, CYBERTRIP y MEVI SKY. Estilo común de película de animación, con Mevi en su asiento junto al tuyo, el vehículo de cada viaje y el título en letras temáticas.
  - Sustituyen a las miniaturas dibujadas por código en las tarjetas del menú y en el menú de las gafas (versión horizontal, 1280×720).
  - El subtítulo de cada viaje sigue saliendo de la app, en español, inglés y catalán.
  - Se guardan para el modo sin conexión.

## v43.5
- OnRide · **VULKAN**, sonido rehecho tras escucharlo en las gafas (medido segundo a segundo en el viaje real):
  - **La música ya no desaparece**: los ruidos graves del propio viaje (retumbo, volcán, mar) sonaban más fuerte que ella y la tapaban; ahora van unos 6 dB por debajo y sin subgrave, y la música sale por su propio camino, sin que ningún efecto la agache.
  - **Explosiones limpias**: el efecto era casi todo subgrave (en unas gafas solo distorsiona); se ha rehecho con cuerpo en medios, estallido y cola, y pico controlado. La erupción, igual.
  - **Traqueteo que se oye**: rodar con los medios delante, que sube y se acelera con la velocidad, y un «clac-clac» de chapa en cada junta del raíl.
  - Ambientes de la vuelta por la costa (olas, pájaros, selva) algo más bajos para no pisar la música.
- En todos los viajes, ambientes y efectos pasan por un filtro de subgrave y un limitador que ya no toca la música.

## v43.4
- OnRide · **MEVI SKY**, pase de calidad tras la revisión:
  - **Decorado de verdad**: árboles con tronco, ramas y hojas que se mecen, helechos y rocas; casas de entramado de madera con zócalo de piedra, tejado grueso de paja, chimenea que humea, puerta de arco, contraventanas y jardineras; molino de sillares con galería de madera y aspas de celosía con lona; balas de paja, almiar, valla, barriles y cajas; castillo y torres con sus hiladas de piedra y tejas; tarima de tablones en el hangar; matas de hierba y flores por las islas.
  - **Ovejas que pastan**: ya no dan saltitos. Bajan la cabeza a comer, mastican, la levantan a ratos y te miran cuando pasas cerca.
  - **Conejitos**: brincan a tandas junto a la pista y por la granja, y se sientan a mirar.
  - **Mevi va sentada**: en su sillita a tu izquierda, con arnés de cinco puntos y su barra para agarrarse (antes iba de pie). Tú vas en el asiento derecho de la cabina.
  - **Muchos más sonidos**: balidos, patos en los estanques, pájaros al acercarte a cada isla, el quemador de cada globo y el soplo al pasar a su lado, el molino que cruje, las cascadas, la rodadura por la pista y la toma de tierra, la nube que lo apaga todo un instante, campanas en el castillo, arpa en el arcoíris y chapuzón de las ballenas. Todo pasa por un limitador para que nada sature.
  - El detalle menudo de cada isla solo se dibuja cuando la tienes cerca, para no cargar las gafas.

## v43.3
- OnRide · **MADMINE**, retoques tras la revisión:
  - **Vía empalmada en la estación**: el recorrido acababa 2,7 m antes del punto de salida y quedaba un corte de vía. Ahora el final llega exactamente al principio: es un circuito cerrado de verdad y el raíl es continuo por delante y por detrás del andén.
  - **Topos nuevos**: el topo minero es ahora un personaje de una sola pieza, con piel continua y esqueleto (cuerpo, cabeza, brazos y manos). Los brazos se doblan desde el hombro sin juntas a la vista, mueve las muñecas al saludar y la cabeza sigue a la vagoneta. Ojos más grandes tras las gafas.
  - **Cascos de colores**: ocho colores vivos (amarillo, rojo, blanco, azul, verde, naranja, morado y turquesa) y pañuelos a juego.

## v43.2
- OnRide · **tarjetas del menú de las gafas**: el cartel de cada viaje 3D se enseña entero (antes se recortaba por abajo y se comía su rótulo), el texto de la tarjeta baja con él y la etiqueta «3D · VR» pasa a la franja de texto para no tapar el cartel.
- OnRide · **descripciones cortas y en mayúsculas** en todos los viajes: VULKAN «ATRAVIESA LA ISLA VOLCÁN», MADMINE «LA MINA ABANDONADA», CYBERTRIP «LA CIUDAD DE NEÓN», WILD WATERS «LA GRUTA DEL KRAKEN», MEVI SKY «VUELA SOBRE LAS NUBES» y CAÑÓN «EL DESIERTO AL SOL».
- OnRide · **silencio al salir**: al ocultar la pestaña, cerrar la página o quitarse las gafas (o abrir el menú del sistema) el viaje se pausa y calla todo: música del viaje, ONRIDE FM, radio y efectos. Al volver sigue donde estaba. Y al salir de un viaje o de las gafas ya no queda ningún sonido en marcha.

## v43.1
- OnRide · **VULKAN**, retoques tras la prueba en gafas:
  - **Mevi sin manchas**: su piel y su ropa se pintan con colores limpios (antes, las piezas de su textura se manchaban unas a otras y «chispeaban» al moverse); al sol ya no se quema a blanco. Vale para todos los viajes.
  - **Mevi sin tirones** al ir sentada: su balanceo sigue la aceleración suavizada del buggy.
  - **Buggy**: fuera las dos antorchas de delante; en el capó, **dos máscaras tiki** talladas y pintadas, una a cada lado, de cara a quien viaja.
  - **Nada en el aire**: barriles, cajas, llantas, picos y postes del interior se apoyan en el suelo real de la cueva; tallas, antorchas, rocas, palmeras y cabañas de la isla, en el terreno que se ve.
  - **Guacamayos**: de quince cruces iguales a cuatro apariciones distintas (una pareja cruza, otra te acompaña volando al lado, una bandada lejana).
  - **Sonido**: niveles igualados (la selva, la lava, los pájaros y las olas ya se oyen bajo la música), limitador para que los golpes fuertes no saturen, **rodar sobre el raíl grabado** que sube con la velocidad, y efectos nuevos: chapuzón de los peces, guacamayos, murciélagos y crepitar de antorchas en la estación.

## v43.0
- OnRide · nuevo viaje **CYBERTRIP** («A TODA LUZ POR LA CIUDAD DE NEÓN»), 3 min 21 s en moto a reacción con sidecar por una ciudad futurista de noche, en circuito cerrado (se sale y se vuelve a la misma terminal) y con Mevi sentada a tu lado:
  - **Terminal y lanzamiento**: andenes con robots que te despiden, marcador con cuenta atrás 3, 2, 1 y disparo por un tubo de anillos de luz.
  - **Avenida y plaza**: picado entre rascacielos con ventanas encendidas, rótulos de neón a los dos lados, tráfico de coches voladores en sus carriles, calles mojadas que reflejan la ciudad, el globo holográfico de la plaza y un dragón de neón que te sobrevuela.
  - **Mercado y taller**: puestos con farolillos, chorros de vapor, robots que saludan y bailan, brazos soldadores que sueltan chispas y un robot gigante que te sigue con la cabeza y alarga la mano.
  - **Portal y ciberespacio**: túnel de datos con cubos de luz que giran alrededor y destello al entrar y al salir.
  - **Bahía y megatorre**: medusas luminosas sobre el agua, peces que saltan por encima de la moto con su salpicadura, fuegos artificiales reflejados, enjambres de drones que te escoltan y subida en hélice a la torre de anillos, que late con la música.
  - Nada cruza ni toca la vía (comprobado en 3015 posiciones del recorrido). Todo se genera por código al abrir, sin descargas grandes.
- **Música y sonido de CYBERTRIP**: entrada, tema y final propios, megafonía en la terminal, carga y lanzamiento, portal, gentío en la plaza y el mercado, frenada y aplausos al llegar (créditos en `packs/onride/CREDITOS-MUSICA.md`).

## v42.9
- OnRide · nuevo viaje **WILD WATERS** («LA GRAN CASCADA Y LA GRUTA DEL KRAKEN»), 3 min 50 s en una barca de dos plazas que alterna raíl y agua, en circuito cerrado (se sale y se vuelve al mismo embarcadero) y con Mevi sentada a tu lado:
  - **Embarcadero y río de la selva**: estación de madera y paja con su rótulo, mapa del tesoro y loros; rampa y primer chapuzón; nenúfares, mariposas, guacamayos, capibaras, monos que se columpian en lianas, bancos de peces que saltan por encima de la proa, un puente de cuerda con monos (uno deja caer un coco al agua), un ídolo de piedra que escupe un chorro por encima de la barca y cocodrilos (uno se lanza desde la orilla).
  - **Ruinas y subida**: la cadena engancha la barca y la sube entre columnas rotas y antorchas hasta la puerta de la cima, con sus monos de oro.
  - **Rápidos y la gran cascada**: carrera por la meseta, río bravo con rocas y espuma, el borde, la caída de 30 m entre bruma y un arcoíris, y el gran chapuzón.
  - **Laguna y bahía**: delfines que saltan a tu lado, tiburones que rondan, barriles a la deriva, un campamento en la playa y un galeón de monos piratas que dispara seis cañonazos: fogonazo, humo, bala en arco y columna de agua junto a la barca.
  - **La gruta del kraken**: la roca con ojos y tentáculos de piedra, estalactitas, cristales de colores que alumbran, un pecio, la cámara del tesoro (montones de oro, cofres, joyas y un ídolo dorado) y el kraken, que saca la cabeza, alza ocho tentáculos y azota el agua. Salida por detrás de un velo de agua y vuelta entre antorchas.
  - Música propia (tema de selva, tema de aventura desde la laguna y final al llegar) con ambientes de selva, barca, cadena, cascada y loros, y cañonazos a su hora. Nada del decorado entra en el gálibo de la barca (comprobado por trazado de rayos en todo el recorrido).
- El contador de visitas anónimo y el botón de avisar de un fallo envían además un número al azar de un solo uso (se crea al abrir la página, cambia en cada visita y no se guarda) para frenar abusos. PRIVACY.md lo detalla.

## v42.8
- OnRide · **todos los efectos del buzón FX ya suenan**, cada uno en su momento del viaje:
  - **MADMINE**: viento del desierto en el cañón, subida con cadena, buitres, la hoguera del campamento, chapa del raíl al entrar en la mina, murciélagos, la mecha antes de la dinamita, rocas que caen tras el derrumbe, golpe al aterrizar del salto, gruta misteriosa y criatura del mar subterráneo, chirrido de frenos, jaula del ascensor, ukelele al llegar y los topos celebrando (gemas, salto, ascensor, vuelta y llegada).
  - **MEVI SKY**: motor suave del ultraligero todo el vuelo, cuenta atrás en la pista y «¡yupi!» de niños al despegar, en el arcoíris, con las ballenas y al aterrizar.
  - **Los tres viajes** acaban con la frenada de aire y aplausos en la estación.
- **ONRIDE FM**: sintonía con guitarra al encender la emisora (y cada cuatro temas) y una cortinilla entre tema y tema.

## v42.7
- OnRide · **cada viaje estrena vehículo propio**, modelado con formas suaves y materiales reales (madera, hierro, cuero, bambú, lona, pintura metalizada), con dos plazas lado a lado y barra de seguridad. **Mevi va a tu lado, mirando adelante, sentada en su alza y agarrada a su propio asidero**:
  - **MADMINE**: vagoneta de mina de tablones con flejes y remaches de hierro, banco de cuero, barra de seguridad, faros, arcón con cuerda y un farol que se mece con los frenazos.
  - **VULKAN**: ya no va en vagoneta de mina. Lleva un **buggy tiki** de bambú y estera, con máscara tallada en el morro, ruedas todoterreno, techo de paja con tablas de surf y cuatro antorchas encendidas.
  - **CYBERTRIP** (el viaje que antes se llamaba NEÓN): **moto a reacción con sidecar**, carenado negro con líneas de neón que laten con la música, turbina que gira, tobera y pantalla en el manillar. Tú vas en la moto y Mevi en el sidecar.
  - **MEVI SKY**: el ultraligero pasa a su versión detallada: cabina blanca de morro rojo, parabrisas de burbuja, ala delta que se inclina en los virajes, motor con hélice y tres ruedas con carenado. Mevi va de pie en su peana, asomada al parabrisas.
  - **WILD WATERS**: la barca de exploración (casco de madera pintada con cenefa, toldo de lona, timón y foco de proa) queda preparada para cuando llegue su viaje.
- Las ruedas giran con la velocidad real, las llamas de las antorchas tiemblan y se tumban con el viento, y la carrocería refleja la luz de cada mundo.
- Ligeros para las gafas: entre 24 000 y 66 000 triángulos y un solo juego de texturas comprimidas por vehículo. Si un vehículo no llegara a cargar, el viaje sale con el de antes.
- Interno: `borradores/onride-vehiculos.js` (`ORMUNDOS.vehiculo`), recursos en `packs/onride/vehiculos/` y guiones de modelado en `fuentes/onride-vehiculos/` (ver su LEEME).

## v42.6
- OnRide · **efectos de sonido reales** (los del buzón FX) en **VULKAN** y **MADMINE**, cada uno en su momento del recorrido y sin quitar los que ya había.
- **VULKAN**: tambores tiki en la estación al salir y al volver, pájaros de selva en la isla, retumbo del volcán al acercarte a la gran cara, chorros de vapor en los géiseres del lago de lava, madera que cruje antes del salto, rocas en el derrumbe, golpe metálico al volver a los raíles, explosión y erupción en el lanzamiento, olas en la costa y más fuertes en el pantalán, frenada de hierro, ukelele con pájaros en la llegada y gran explosión final.
- **MADMINE**: silbato de vapor al salir, ruedas de la vagoneta sobre el raíl, goteo en la mina y en el túnel, tintineo de gemas y picos de los topos, dinamita con eco y derrumbe de rocas, cascada subterránea en el mundo de abajo, máquina de vapor y silbato en el ascensor.

## v42.5
- OnRide · **VULKAN**: los ambientes siguen al circuito cerrado de 3 min 25 s. Selva en la isla hasta entrar en el volcán (70 s), lava dentro, lava fuerte en la explosión y el tubo, y en la vuelta, selva por la costa con el rugido del volcán apagándose al alejarte (hasta el pantalán). La música sigue acabando justo al llegar a la estación.

## v42.4
- OnRide · **VULKAN** es ahora un **circuito cerrado** de 1943 m y 3 min 25 s: se sale de la estación y se vuelve a ella. Al escapar del tubo de lava la vía baja por la costa oeste entre la selva, sale al mar por un **pantalán de madera**, gira de cara al volcán en erupción y entra en la estación por detrás.
- **La estación es una casa tiki**: tarimas a los dos lados, postes y vigas de madera, gran tejado de paja a dos aguas con las vigas cruzadas en los hastiales, paredes de bambú, farolillos encendidos, guirnaldas de flores, el rótulo tallado y cuatro tallas de guardia con sus antorchas.
- **Más vida y cosas que saltan**: peces que saltan por encima de la vía en el puente de la laguna y en el pantalán (con su chapuzón y su salpicadura, y dos peces grandes en mitad del mar), guacamayos que cruzan en diagonal por delante, gaviotas sobre la playa y el mar, mariposas en la selva, cangrejos que se apartan en la arena y una desbandada de murciélagos al entrar en la galería.
- **Efectos nuevos**: las tallas de la explanada escupen fuego al pasar y las bombas de lava de la erupción caen al mar junto al pantalán, con su columna de agua y vapor.
- **Fuego rehecho**: las explosiones son nubes con volumen que nacen blancas y amarillas, se enrojecen al enfriarse y acaban en humo oscuro, con pavesas que salen despedidas. Las antorchas, los farolillos y los ojos de la gran cara tienen llama de verdad (núcleo claro, lenguas que se deshacen, base azulada), resplandor que parpadea y chispas que suben. La luz del fuego sobre la roca tiembla.
- Más palmeras, plantas y rocas en la parte nueva del recorrido. La carátula del viaje dice «ATRAVIESA LA ISLA VOLCÁN».

## v42.3
- OnRide · la música de **MADMINE** se ajusta al circuito nuevo de 2 min 25 s: entrada épica en la subida, persecución por la mina, coro oscuro en el mundo subterráneo, ambiente de mina otra vez en el túnel y el ascensor, **la persecución vuelve al salir a la luz** y el final es ahora el cierre enérgico de ese tema, colocado para acabar justo al llegar a la estación (antes acababa con el coro oscuro).

## v42.2
- OnRide · **MEVI SKY**, rehecho de arriba abajo: fuera el vídeo real; ahora es un **mundo 3D propio**, todo original. Dura lo mismo (3 min 18 s) y es un **circuito cerrado**: sales de la estación y vuelves a ella.
- **Vehículo nuevo**: un ultraligero de ala delta de dos plazas lado a lado (cabina blanca de morro rojo, parabrisas de burbuja, trapecio de mando, ala roja y gris, hélice detrás y tres ruedas con carenado). Tú vas a la derecha y **Mevi a tu izquierda, mirando adelante**; en los momentos señalados se gira a mirarte, señala o aplaude. En los virajes se inclina el ala, no el horizonte.
- **La estación**: un hangar de rayas con tarima, guirnalda de bombillas y cartel, torre de control con manga de viento, pista de hierba con banderines y un globo amarrado, en la isla flotante de Mevi.
- **El recorrido**, sobre un mar de nubes: globos aerostáticos; una isla-granja con molino, casitas, ovejas y cascada; **jirafas gigantes** que asoman el cuello entre las nubes y te siguen con la mirada; una nube que atraviesas y, al salir, un **arcoíris** enorme con destellos por el que pasas por debajo; **ballenas voladoras** que nadan a tu lado; un **castillo de cuento** con cometas y banderas; y el aterrizaje en casa.
- **Vida que salta**: ballenatos que brincan de las nubes por delante del morro, una ballena grande que salta a lo lejos, ovejas que dan brincos cuando pasas o llegas, una bandada de pájaros de colores que vuela contigo, pompas de jabón y racimos de globos que suben al cruzar el arcoíris y al aterrizar.
- Nada facetado: nubes, copas, animales y torres son de formas lisas; hierba y roca con textura y relieve pintados por código; sombras de contacto; cielo propio con sol y cirros.
- Música: la misma (entrada, Playground Adventure, Morning Coffee y final); el cambio de tema cae ahora al atravesar la nube, justo antes del arcoíris.
- Queda preparado para cambiar el vehículo por el modelo del taller de vehículos en cuanto exista (`CFG.vehiculo`).
- NEÓN y CAÑÓN ya eran circuito cerrado con estación (salen y vuelven al mismo andén).

## v42.1
- OnRide · **MADMINE**, rehecho de arriba abajo. Ahora es un **circuito cerrado** de 1150 m y 2 min 25 s: sales de la estación, y vuelves a ella. Ya no acaba en vía muerta.
- **Final nuevo**: después del mundo subterráneo la vagoneta frena en la sala de máquinas, un topo maquinista baja la palanca de la máquina de vapor, suena el silbato y la jaula del **ascensor de la mina** te sube 94 m de golpe hasta el castillete. Sales a la luz en lo alto del cerro, bajas por el cañón y entras en la estación entre banderines, con los topos saltando y la campana.
- **Mevi va sentada a tu izquierda**, de espaldas como tú, mirando al frente y agarrada con las dos manos a la barra de la vagoneta. Se inclina en los frenazos y bota en los aterrizajes. Nunca se gira hacia ti.
- **Nada toca la vagoneta**. El decorado respeta una caja libre alrededor de la vía en todo el recorrido (también en el arco del salto y dentro del ascensor). Cada pieza se comprueba al colocarla, y una revisión final repasa todos los triángulos del decorado y del terreno: 12,8 millones de puntos, ninguno dentro.
- **Escenas y personajes**. Los protagonistas son los **topos mineros** (modelo propio, con casco, lámpara, gafas y pañuelo): despiden en el andén, uno toca el ukelele junto a la hoguera de su campamento, cinco pican gemas en la galería (el golpe suena y la gema destella), uno baja el émbolo del detonador a tu paso, otro agita banderas rojas antes de la vía rota, viven en un poblado de casas-seta junto al mar subterráneo y pescan desde una barca.
- **La dinamita**: la mecha corre por la pared por delante de ti, revienta el barreno y el techo se viene abajo: rocas que caen a los lados, entibado torcido, polvo y la vía cortada que obliga al salto.
- **Interiores nuevos**: roca fotográfica en el cañón, la mina y la gruta, con la luz del sol y la sombra horneadas; cielo real; estación con andén, apeadero, depósito de agua, molino de viento y pórtico; telégrafo y buitres en el cañón; bocamina de madera; entibado y faroles en toda la mina; vetas de gemas talladas que laten; pozo en espiral con cascada y murciélagos; mundo subterráneo con mar, cristales gigantes que salen del agua, bosque de setas luminosas, estalactitas, luciérnagas y una criatura de luz que nada a tu lado.
- La galería de las gemas se recorre más despacio para que dé tiempo a verla.
- Treinta modelos y ocho texturas de dominio público (CC0, Poly Haven), simplificados; lista en `packs/onride/madmine/CREDITOS.md`. Texturas en KTX2, comprimidas también en la memoria de las gafas.
- Para otros viajes: `ORMUNDOS.sientaMevi` sienta a Mevi en cualquier vehículo y le pone las manos en la barra.
- Cómo se genera todo y cómo se pasa la revisión de gálibo: `fuentes/onride-madmine/LEEME.md`.

## v42.0
- OnRide · el vuelo **BAHÍA** sale del menú de viajes de momento.

## v41.9
- OnRide · el subtítulo de **VULKAN** en el menú de viajes pasa a ser «ATRAVIESA LA ISLA VOLCÁN».

## v41.8
- OnRide · **música propia en cada viaje 3D**, que sigue el reloj del viaje: entrada al arrancar, tema en **bucle sin cortes** (punto de bucle buscado a ritmo y costura fundida) y **final colocado para acabar justo al llegar**. Pausa, «Otra vez» y saltos recolocan la música al instante.
- **VULKAN**: Happy Hawaii Hip Hop todo el viaje; selva en la isla, lava en el interior, lava fuerte en la explosión y el tubo, y selva con el volcán rugiendo en el mirador.
- **MADMINE**: entrada épica en la subida con cadena, persecución orquestal por la mina, coro oscuro al llegar al mundo subterráneo y su final; ambiente de mina, aullido de lobo en el cañón y rocas en el derrumbe. Los momentos se leen por nombre de los eventos de la ruta, así que siguen al recorrido aunque cambie.
- **MEVI SKY**: sintonía de estudio al despegar, Playground Adventure durante el vuelo y Morning Coffee para la segunda mitad y el aterrizaje.
- Nueva emisora **ONRIDE FM** con nueve temas de los viajes: sustituye a TRONIK FM en el menú de OnRide, en el selector de emisora y en las gafas. En el viaje 3D en pantalla, un rótulo dice qué suena (tema y autor).
- Guardada la música de **WILD WATERS** y **CYBERTRIP** (entrada, bucle, final, ambientes de selva, bosque y cascada, y efectos) para cuando existan esos viajes.
- Todo nivelado por sonoridad (música, ambientes y efectos a niveles fijos) y en AAC (.m4a), que leen Chrome, Safari, Edge, Firefox y las gafas. Montaje reproducible en `fuentes/onride-musica/`.

## v41.7
- OnRide · **VULKAN** estrena final y explosiones. El viaje dura ahora 2 min 49 s y recorre 1445 m.
- **Falso final**: la vagoneta frena en el andén del fondo, la galería retumba… y una **explosión** por detrás la lanza cuesta arriba por un **tubo de lava**, con la lengua de fuego persiguiéndola, chispas que la adelantan y reventones en las paredes.
- **Salida a la luz** por la ladera oeste del volcán: cresta, bajada en curva entre palmeras y tallas tiki y llegada a un **andén-mirador** de cara al volcán, que ha entrado en **erupción**: columna de ceniza, resplandor y bombas de lava en parábola. Al parar, la gran explosión de remate.
- En la gran sala, **géiseres de lava** revientan en el lago al pasar, con su resplandor sobre la roca y el temblor en la vagoneta.
- La luz del fuego ilumina de verdad la roca, la vía y la vagoneta. Sonido propio de explosiones, retumbos y truenos del cráter, a la espera de los efectos reales.

## v41.6
- TV SHOW · **voz nueva de Mevi** en VERDAD o MENTIRA, elegida por Josep en el probador: la misma voz juvenil en español, inglés y catalán (Kokoro-82M en es y en, Piper «ca_ES-upc_ona» en ca, todas pasadas al timbre de Mevi con OpenVoice V2). Sustituye a las grabaciones anteriores, que en inglés sonaban con acento español.
- TV SHOW · Mevi lee ahora la pregunta **y sus dos respuestas**, en el orden en que salen en pantalla (hay un audio por cada orden, porque las respuestas cambian de lado); en las de VERDAD o MENTIRA, solo la frase.
- TV SHOW · el catalán vuelve a tener voz (estaba apagado desde la v34.3).
- 1.185 audios (395 por idioma) en `packs/verdad/voz/`, MP3 mono 24 kHz a −16 LUFS, revisados con Whisper (es 95 %, en 98 %, ca 89 % de palabras reconocidas). Las preguntas propias y las de OpenTDB siguen con la voz del navegador, que ahora también dice las dos respuestas.
- Créditos · bloque **VOZ** (VOICE, VEU) en los títulos finales (`lib/creditos.js`, opcional en cada juego) y `packs/verdad/voz/CREDITOS.md` con las licencias (Apache 2.0, MIT y CC BY-SA 3.0 ES).

## v41.5
- OnRide · **VULKAN** estrena su primera mitad: una **isla tropical con ambiente tiki**. El viaje dura ahora 2 min 18 s y recorre 1070 m: sales de un andén de bambú y paja en la playa, cruzas el palmeral y el poblado, pasas la **laguna turquesa** por un puente de caballetes con la cascada al fondo, subes por la selva y bajas hacia el volcán, que humea sobre la isla.
- El momento estrella: la vía entra en el volcán por las **fauces de una gran cara de roca** con colmillos, cubierta de musgo y con fuego en los ojos, entre tallas tiki y antorchas. Dentro sigue el recorrido de siempre: galerías, gruta de cristales, lago de lava, salto, derrumbe y cascada de lava.
- Isla modelada entera: relieve con playa, lomas, laguna, desagüe al mar y cono del volcán, con la sombra del sol horneada; mar con reflejo del cielo y espuma en la orilla; cielo real de nubes; humo sobre el cráter.
- Vegetación: más de 200 palmeras (propias, con las hojas al viento), árboles de selva, helechos y plantas tropicales, y rocas con musgo, a partir de modelos y texturas de dominio público (CC0). Quince tallas tiki de tres modelos y la gran cara, esculpidas para este viaje.
- La luz se adapta sola al pasar del sol de la isla a la oscuridad de la galería. Sonido de fuera: rompiente, brisa, pájaros, la cascada y el fuego de los ojos; sin eco hasta que entras en la roca.
- Mientras carga ya no se ve la caverna vacía. Lo que solo está dentro del volcán no se dibuja mientras viajas por la isla, y al revés.
- Pendiente de la música propia del viaje (entrada, bucle y final).

## v41.4
- OnRide · nuevo viaje **MEVI SKY** (en gafas y en pantalla), pensado para los más pequeños: lento, tranquilo y alegre. Dura 3 min 18 s.
- La base es un vídeo 360 real, «Fly Above Alaskan Glaciers in 360» (NASA Goddard, dominio público): despegas de una playa junto a un glaciar y vuelas sobre un fiordo con hielo, bosque, lagos y cascadas, colgado bajo el ala de una avioneta roja.
- Encima, en 3D: una **cabina de dos plazas** con pintura brillante en los colores de la avioneta, parabrisas, barra de seguridad, asientos acolchados, hélice de molinillo y pompera cromada; y **Mevi a tu lado**, de copiloto, que saluda, señala los globos y se ríe.
- Por el camino: **globos aerostáticos** de cinco diseños que se quedan en su sitio mientras pasas (algunos, muy cerca), racimos de globos de fiesta que suben, una **bandada de pájaros** de colores que vuela contigo, un **arcoíris** sobre el horizonte y **pompas de jabón**.
- Para que no maree: se ha seguido el movimiento de la avioneta fotograma a fotograma, así que el ala y la cabina se quedan quietas sobre tu cabeza y el paisaje se mueve como en un vuelo de verdad; los globos, los pájaros y el arcoíris van clavados al horizonte aunque la avioneta se incline o gire, y pasan por detrás del ala y del fuselaje.
- Sonido propio y suave: viento, motor, trinos y campanillas. La radio del menú sigue sonando; queda preparado el hueco para la música propia del viaje (entrada, bucle y final).
- Si el vídeo no llega (sin conexión), el viaje sigue con un cielo de nubes propio. Vídeo a 1440p con paso automático a 1080p.
- Centrar la vista con A, X o el joystick, pausa y salida, como en los demás viajes.

## v41.3
- Sala · cuando Mevi se asoma detrás de la mesa ya no flota: está subida a un **taburete de madera** y, por el hueco de debajo del tablero, se le ven las zapatillas y las piernas. En pantallas 4:3 (tableta) se la ve de pie en el suelo, con las piernas enteras. Al agacharse para esconderse se recorta como antes.

## v41.2
- OnRide · nuevo viaje 3D **MADMINE** (en gafas y en pantalla), el segundo de la lista después de VULKAN: 816 m y 1 min 38 s en la misma vagoneta de mina, con Mevi delante.
- Recorrido: estación de madera en un cañón de roca roja con agujas y paredes en terrazas, subida con cadena por un caballete, bajada por el cañón y entrada en el cerro por una boca de mina con vigas.
- Dentro: galerías entibadas con faroles y vetas de gemas de colores que brillan; **derrumbe** a tu paso (caen rocas detrás y alguna justo delante, los marcos se vienen abajo, polvo y retumbo) y **salto** sobre un hueco de la vía.
- Bajada en espiral por un pozo sobre andamios de madera hasta un **mundo subterráneo**: un mar con olas y reflejos de colores, cristales gigantes que salen de la roca y del agua, setas enormes con puntos que brillan, estalactitas y esporas flotando. Frena en una gruta de cristales.
- Todo es original: terreno y mina modelados con un campo de distancias, sombras horneadas, texturas propias (arenisca con estratos, roca de mina, roca de caverna con vetas minerales) y atrezo colocado sobre la roca de verdad.
- Sonido propio: cadena de la subida, juntas del raíl, viento del cañón, eco de la mina, gotas, retumbo del derrumbe, campanillas de cristal y agua. TRONIK FM baja durante el viaje.

## v41.1
- OnRide · el viaje del volcán se llama ahora **VULKAN** y estrena su versión de calidad alta, rehecha de arriba abajo.
- Recorrido nuevo de 632 m y 69 s: andén de mina, galerías con entibado, una gruta de cristales, la gran sala del lago de lava bajo el cráter (se ve el cielo y entra la luz de la luna), el **salto** con la vía rota y las tablas cayendo, botes al aterrizar, un **derrumbe** que tapa la vía y obliga a la vagoneta a salirse y rodar por la cornisa junto a un río de lava, la sala de la cascada de lava y la frenada con chispas.
- Caverna nueva: paredes con estratos y grietas, columnas, islas, estalactitas y estalagmitas en racimos, y suelo de galería de verdad. La luz va horneada (lava, faroles, cristales, luna, rebote y sombras de contacto) y hay un volumen de luz que alumbra la vagoneta, el atrezo y la niebla.
- Texturas y modelos reales de dominio público (CC0), en KTX2 de 2K: dos rocas volcánicas, lava, tablones, hierro oxidado y grava; faroles de mina, barriles, cajas, picos y llantas.
- Luz de cine: exposición que se adapta al pasar de la galería oscura a la sala de lava, niebla con color, rayos de luz desde el cráter, brillos en los faroles y los cristales, roca mojada y brasas.
- La vagoneta es más baja por delante para ver bien la vía, con tablones, flejes y remaches, llantas que giran y un farol; Mevi va más pequeña, a la izquierda.
- Sonido en 3D (HRTF) con reverberación de galería y de caverna: lava, cascada, río, goteos, faroles, el crujido de la vía rota, las rocas del derrumbe y los golpes de la vagoneta.
- Rendimiento para gafas: 300 000 triángulos repartidos en trozos que se ocultan según por dónde vas, texturas comprimidas, sin luces dinámicas y con menos resolución en los bordes de la vista (foveación).
- Para otros viajes: `ORMUNDOS.vagoneta(T, { raiz, R, lampara })` devuelve la misma vagoneta con materiales normales.

## v41.0
- Sala · **pasos nuevos de Mevi** cuando pasea por el menú principal: en lugar del «squeak» de zapato de dibujos, dos pisadas reales de zapatilla sobre baldosa (una por pie), recortadas y limpiadas del sonido que eligió Josep (Pixabay, freesound_community, 33003). Suenan en cada paso de la animación, con el volumen igualado al resto de efectos; respetan el silencio y el volumen de efectos.

## v40.9
- OnRide · los **viajes 3D propios** (VOLCÁN, NEÓN, CAÑÓN y BAHÍA) salen ahora los primeros de la lista también en el ordenador, la tele o el móvil, sin gafas. Se abren a pantalla completa: se mira alrededor arrastrando (o con las flechas), con pausa, centrar la vista, «otra vez» al acabar y salir (también con Escape). Suena TRONIK FM, como en las gafas.
- OnRide VR · arreglo: Mevi no se veía en el segundo viaje (ni en el viaje después del menú en algunos casos) porque sus ojos y su boca se cargaban dos veces sobre el mismo material; ahora cada Mevi lleva su propio material.
- OnRide VR · la miniatura de VOLCÁN se ve bien en el menú de las gafas.

## v40.8
- OnRide VR · dos vídeos 360° nuevos de archivo libre (Wikimedia Commons, comprobados con CORS para verse dentro de las gafas): **Esquí 360°** (10 min 16 s, Medical News Minute, CC BY 3.0) y **Avioneta Newport**, un vuelo en Cessna por la costa de Newport y Laguna (2 min 23 s, Don Ramey Logan, CC BY 4.0).
- OnRide VR · los vídeos 360° admiten un giro inicial (`giro`, en grados) para que «delante» quede delante al entrar; la avioneta lo usa porque su cámara mira de lado.

## v40.7
- OnRide VR · nuevo viaje 3D **VOLCÁN** (primera versión, base del piloto de calidad alta), el primero de la lista de viajes propios: una vagoneta de mina de madera y hierro, con Mevi delante, cruza túneles de roca basáltica y una gran caverna con un lago de lava.
- Coreografía hecha a mano: la vía se corta sobre la lava y la vagoneta salta el hueco, cae con botes, más adelante se sale de la vía, rueda por la roca, vuelve a la vía y frena con chispas al llegar.
- Caverna modelada por campo de distancias, con sombras de contacto horneadas y el calor de la lava en la roca; texturas propias 2K (roca con vetas incandescentes, lava, madera, hierro oxidado) puestas sin estirar; lava que fluye, brasas que suben, faroles de mina con llama y un foco en la vagoneta.
- Sonido propio generado en el momento: retumbo, golpes de las juntas del raíl, chirrido en las curvas, viento, burbujeo de la lava, roca al ir fuera de la vía e impactos. TRONIK FM baja de volumen durante el viaje y vuelve al salir.
- OnRide VR · nuevo vídeo 360° de archivo: el vuelo largo en parapente de Tolmin (4 min 35 s, Sokole ONE, CC BY 3.0, Wikimedia Commons).

## v40.6
- Sala inmersiva · ajuste juego a juego: Mevi tiene ahora dos o tres pistas propias en cada juego (GRAFFER, LA FORTUNA, LUCKY DUCK, BALLHOP, SHATEKI, KRAZYGOLF, EK CHUAH, DIANA, RUNAS, MEVILAND, TRACA, TV SHOW, VERDAD O MENTIRA, LA PARED, PLOP!, BURBUJAS, PALOTERAPIA, CITY RUNNER y WONDERWALK) y una para ONRIDE, en español, inglés y catalán. Van rotando cada 9 s en la pared de apoyo, mezcladas con las de ánimo.

## v40.5
- Gafas VR · el botón **🥽 GAFAS VR** se ve mucho más: al empezar cada juego sale grande arriba, en el centro, unos 9 segundos con «Pulsa aquí para jugar dentro de las gafas», y luego se queda abajo a la izquierda más grande que antes y con un brillo que late.
- Gafas VR · en el navegador de unas gafas (Meta Quest, Pico, Wolvic…) el botón sale siempre, aunque la comprobación de WebXR tarde o falle; si no se pueden abrir, avisa.
- Gafas VR · arreglo: el botón no se escondía bien en OnRide ni en el modo mando del móvil (el estilo en línea ganaba al atributo «hidden»).

## v40.4
- Sala inmersiva · **5.ª salida**: con 4 paredes y suelo, el suelo va en su propia ventana («⬛ Abrir la 5.ª salida (suelo)», también con «▶ Simular sala»). Se lleva al proyector del suelo y se pone a pantalla completa con un clic; las teclas de esa ventana llegan al juego. El esquema la marca como SCREEN 5.
- Sala inmersiva · vista continua de BASKET: los lados ya no salen negros. La escena 3D se pinta con fondo transparente sobre un decorado quieto (cielo morado y rejilla neón que fuga hacia la frontal, sin movimiento para no marear). Sigue siendo de prueba y se enciende a mano.
- «Forma de la sala»: los botones de 1 pantalla y 2, 3 o 4 paredes, traducidos al inglés y al catalán.

## v40.3
- **Todos los juegos en gafas de realidad virtual** (WebXR: Meta Quest, Pico, Vision Pro, Android XR y PC VR, sin instalar nada). Si el aparato tiene gafas, sale el botón flotante **🥽 GAFAS VR** (abajo a la izquierda); al pulsarlo, el juego pasa a una pantalla gigante dentro de las gafas, en el escenario de MSGAME (cielo morado, sol, rejilla y montañas) con Mevi al lado.
- Gafas · dos pantallas: **CINE** (curva, de frente) y **180°** (envolvente). Se cambia con el botón de la consola y se recuerda.
- Gafas · se juega apuntando con el mando o con la mano: el rayo es el ratón (gatillo o pellizco = clic; mantener = arrastrar), el joystick son las flechas, A/X es OK (Enter) y B/Y la pausa (Escape). Bajo la pantalla, una consola con PAUSA, PANTALLA y SALIR.
- Gafas · también se ven los menús, reglas y botones hechos en HTML («¿Cómo juegas?», «Jugar», las fichas de la tele del videoclub): se pintan en la pantalla de las gafas unas 5 veces por segundo (sin sombras ni pseudo-elementos).
- Gafas · los juegos no se congelan dentro de las gafas: cada página carga `lib/msxr.js` lo primero y su `requestAnimationFrame` también lo mueve el bucle de las gafas. En unas gafas, los lienzos WebGL guardan su último fotograma (si no, los menús 3D que no se repintan saldrían en negro). Fuera de las gafas todo funciona igual que antes.
- OnRide sigue con sus propias gafas (menú de atracciones y viajes 3D); el botón común no sale ahí.
- Pendiente (fase 2, juego a juego): vista 3D de verdad dentro del juego en ENCESTA, BOLERA y KRAZYGOLF, manos en los de puntería y espejo de lo que ve quien lleva las gafas en otra pantalla.

## v40.2
- Sala inmersiva · fase 4 (piloto en BASKET): **vista continua del decorado** en las laterales. Cada pared se pinta en 3D desde el mismo ojo que la frontal, con su encuadre fuera de eje, para que las esquinas casen con la imagen del juego. La cámara de las paredes es la de reposo del juego (nunca se mueve, para no marear) y no lleva blancos ni marcador: se sigue jugando mirando al frente.
- Con la vista continua, la lateral derecha (o la única, con 2 paredes) lleva abajo una franja con el QR y quién va después; la trasera sigue para el público.
- Solo en ordenador y solo con las ventanas de salida abiertas: una pared por fotograma, sin recalcular sombras. En tele, versión ligera o equipos flojos sale el apoyo de siempre. Va APAGADA por defecto: se enciende con «Vista continua del decorado (prueba, solo BASKET)» en «Forma de la sala». En BASKET los lados de la máquina quedan casi a oscuras (la escena no tiene decorado a los lados), así que de momento el apoyo con Mevi luce más.

## v40.1
- OnRide · VIAJES 3D PROPIOS en las gafas (`borradores/onride-mundos.js`): NEÓN (montaña rusa de noche, estilo del menú de MSGAME, columnas de neón y raíles que laten con la música), CAÑÓN (montaña rusa de madera roja en el desierto, de día) y BAHÍA (vuelo en ala delta sobre un mar con islas y palmeras). Recorrido con curvas suaves, subida con cadena, velocidad por la altura (con rozamiento), peralte en las curvas y frenos al llegar; el suelo se aparta de la vía. Vas en el vagón con Mevi sentada delante mirándote y animando; TRONIK FM sigue sonando. Salen los primeros en el menú de las gafas, con su póster.
- OnRide · centrar la vista: botón A o X, o pulsar el joystick. En los 360° gira la esfera para que su «delante» quede donde miras (y se centra solo al empezar); en los viajes 3D gira el vagón.

## v40.0
- Sala inmersiva · fase 2 (sala común): nueva «Forma de la sala» en Salida → Pantallas (1 pantalla, 2, 3 o 4 paredes, suelo, lado de la lateral con 2 paredes, vista continua y RESTABLECER), con el esquema de la sala desplegada en cruz y lo que pinta cada pared. Al elegir la forma se ajusta el número de salidas y el reparto solo. «▶ Simular sala» abre una ventana por pared para probarlo en un portátil.
- Sala inmersiva · modos nuevos de cada pantalla: **Apoyo** (fondo del juego, Mevi con pistas y ánimo propios de cada juego, marcador en vivo; con 2 paredes también el QR y los turnos), **Público** (récords, tele retro y Mevi en el videoclub, cada 20 s), **Carátula**, **Mevi en el videoclub** y **Suelo**.
- Sala inmersiva · suelo fijo y tenue (como mucho un 55 % de brillo), orientado hacia la frontal y fundido a negro en la costura: línea de tiro o de lanzamiento, carriles en CITY RUNNER y DUSTY RUN, corro en los concursos y la marca de cada jugador con su color. Nada se desplaza.
- Sala inmersiva · al acertar (el marcador sube), las paredes de apoyo y el suelo dan un destello suave (como mucho 3 por segundo y ninguno con «reducir movimiento») y Mevi lo celebra.
- Reparto por defecto (plantilla B): frontal = juego; izquierda = apoyo; derecha = turnos y QR; trasera = público; suelo = suelo. Los juegos con la cámara en movimiento siguen solo en la frontal.
- Los juegos en su propia página (WONDERWALK, KRAZYGOLF, MEVILAND, DIANA…) reciben cómo es la sala (`{t:'sala'}`).
- Nuevo `lib/sala.js` (modelo de la sala, papeles, pistas de Mevi en es/en/ca y pintores de cada pared). Pendiente: 5.ª salida para 4 paredes + suelo y vista continua 3D (fase 4, piloto en BASKET).

## v39.7
- OnRide · ARREGLO: los 360° de archivo no se reproducían en las gafas desde la v39.5. Se pedía antes la copia 4K de Wikimedia Commons; las Quest leen sus datos pero no la descodifican y, como el aviso de error ya se había quitado, el vídeo se quedaba en negro. Ahora se pide la de 1440p y, si no empieza en 9 s, da error o se atasca 6 s, pasa sola a la de 1080p en el mismo segundo. En las gafas, «Cargando…» sigue visible hasta que el vídeo se mueve; a los 30 s sin arrancar, aviso y vuelta al menú.
- OnRide · el menú de las gafas ya no ofrece los 360° de YouTube (no se pueden reproducir dentro de una sesión de realidad virtual).
- Mevi · la textura se limpia en el propio modelo (`packs/comun/mevi/mevi.glb`): colores planos, vetas quitadas, piel suavizada con su rubor y los bordes de cada pieza del atlas pintados con su propio color y rellenados 8 px por fuera, para que no se cuelen motas de la pieza de al lado. Se nota también en la sala.

## v39.6
- OnRide · fondo del menú de las gafas: el del menú de MSGAME en 3D y alrededor (cielo morado con estrellas, sol a rayas que late con los graves, rejilla magenta que avanza hacia quien mira) y dos cordilleras de montañas de alambre, magenta y cian, que crecen al ritmo de la música.
- OnRide · la música del menú va por un reproductor propio con analizador (16 bandas); la radio del viaje sigue aparte, así las emisoras de fuera no se quedan mudas.
- OnRide · Mevi limpia: su textura se limpia al cargar (cada color plano a su tono, la piel con su rubor) y se usa con mipmaps y filtro anisótropo, sin vetas ni puntitos que parpadean en las gafas.
- OnRide · el rótulo «♪ TRONIK FM» pasa al centro, bajo los botones: antes se metía en la cabeza de Mevi.

## v39.5
- OnRide · calidad de los 360° de archivo (Wikimedia Commons): se pedía la copia de 1080p, que repartida en toda la esfera se veía muy borrosa en las Quest 3. Ahora se prueba la de 2160p (4K), luego la de 1440p y, si Commons no tiene esas copias, la de 1080p de siempre.

## v39.4
- OnRide · menú de las gafas VR: Mevi en 3D (la misma de la sala, con su cara) de pie sobre la malla, a la izquierda de los paneles; saluda al entrar y luego los señala, se alegra al elegir y pone cara de duda en los de YouTube. Al apuntar a un panel, vuelve a señalar.
- OnRide · menú de las gafas VR: música de TRONIK FM mientras se elige (siempre TRONIK, algo más baja), con un rótulo «♪ TRONIK FM · tema · autor»; calla al empezar el viaje y vuelve al regresar al menú.
- OnRide · 360° de YouTube en las Quest: ya no se abre YouTube desde las gafas (salía plano, en baja calidad y en una ventana que no se podía cerrar). Ahora un panel explica qué buscar en la app YouTube VR, con VOLVER y SALIR. Fuera de las gafas, en las Quest se ven en el propio reproductor de OnRide; solo dentro de la sala de MSGAME se abren en YouTube.

## v39.3
- Sala: ninguna carátula se ve dos veces a la vez. En los huecos que sobran van carátulas de escenarios y modos (PUNTERÍA, PALOTERAPIA, ENCESTA), que abren el juego con ese escenario elegido; las repetidas quedan solo tras la mesa o el teléfono.

## v39.2
- LUCKY DUCK: el aro de los patitos asoma solo por arriba, clavado en la cabeza como en la carátula (en la partida y en las reglas, también el dorado y el pirata).

## v39.1
- Monitor y menú con el título real de cada carátula nueva (BOLERA, SHATEKI, LUCKY DUCK, LA FORTUNA, ONRIDE LAB, KRAZYGOLF, MEVILAND, TRACA, CITY RUNNER, DUSTY RUN).
- PUNTERÍA, PALOTERAPIA y ENCESTA con carátula y título en inglés y catalán.
- Versión ligera: foto nueva del equipo y cartucho a juego.

## v39.0
- Cartuchos con el título de su carátula, sin repetirlo, y con los sellos de la caja (jugadores, edad, IAs + MEDIASERVI); ENCESTA con su carátula y rótulo en todos los modos.
- Pegatina de jugadores en la cabecera de las carátulas y lemas traducidos.
- Versión ligera: cartucho en la consola para todos los juegos y balda con un cartucho por juego.
- KRAZYGOLF · SIMULADOR: tarjeta del hoyo ajustada al plano en el móvil en vertical.
- Archivo de show sin la llave del mando; al importar tampoco se acepta.
- PUNTERÍA WESTERN y ALPINE, +7; edades completas en LEGAL.md.
- Cartuchos con el título de su carátula, sin repetirlo, y con los sellos de la caja (jugadores, edad, CLAUDE + MEDIASERVI); ENCESTA con su carátula y rótulo en todos los modos.

## v38.9
- OnRide: los 360° de YouTube se abren en YouTube VR en su propia pestaña (dentro de la sala de MSGAME YouTube rechazaba la conexión) y botón «Abrir en YouTube» si un vídeo no se deja insertar.

## v38.8
- OnRide: ESPEJO en otra pantalla con el código de 4 cifras que sale en las gafas (antes solo en otra ventana del mismo navegador).

## v38.7
- OnRide: MODO GAFAS (piloto). Al entrar, «¿Con qué lo vas a ver?» (PANTALLA, MÓVIL o GAFAS VR, preseleccionada si hay realidad virtual); menú VR dentro de las gafas con rayo y gatillo o mano; cinco viajes 360° de archivo con licencia libre (Wikimedia Commons); los 360° de YouTube, a YouTube VR; la pantalla hace de espejo de las gafas.

## v38.6
- KRAZYGOLF · SIMULADOR: la rueda del ratón apunta (Mayús + rueda cambia de palo) y tira de controles según el mando, que se puede ocultar.

## v38.5
- OnRide: «Ver en gafas» entra en VR al primer toque (Meta Quest y otras gafas), también dentro de la sala.

## v38.4
- TV SHOW: música propia para LA CLAVE, LETRA A LETRA y EL GRAN SHOW.

## v38.3
- Textos del repositorio y comentarios más breves; modelos 3D con nombres neutros.

## v38.2
- KRAZYGOLF con 12 hoyos en cada modalidad y SIMULADOR pulido.
- CITY RUNNER y DUSTY RUN sin selector; efectos nuevos para DUSTY RUN y música propia para PLOP!.

## v38.1
- El envío de la cámara desde el móvil se verifica con un código.

## v38.0
- KRAZYGOLF: SIMULADOR de golf de sala con datos de cada golpe y campo de prácticas.

## v37.0 – v37.9
- ONRIDE LAB en gafas de realidad virtual, focos del plató en TV SHOW y botón de arranque de la consola.
- ENCESTA STREET, LA PARED con personaje a elegir y KRAZYGOLF sin conexión.

## v30.0 – v36.9
- Concursos de TV SHOW (VERDAD o MENTIRA, LA CLAVE, LETRA A LETRA y EL GRAN SHOW), LA PARED, PLOP!, ONRIDE LAB, TRACA y MEVILAND.

## v1.0 – v29.9
- Primeras versiones: el videoclub 3D, el móvil como mando, salas inmersivas y los primeros juegos.
