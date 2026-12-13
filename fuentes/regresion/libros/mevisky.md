# MEVI SKY — libro de instrucciones de Josep

Área `mevisky` (OnRide MEVI SKY: vuelo infantil 3D, ultraligero, islas flotantes, ovejas, conejos, castillo, cascadas, zepelín…).

Comprobado contra: `main` v52.63 (commit 7478d5f, árbol de texto `/tmp/claude-0/w/main`) y `beta` (405e421). Los ficheros `onride-mevisky*.js` y `packs/onride/mevisky/**` son idénticos en main y beta (`diff -rq` sin diferencias), por eso no hay ningún SOLO-BETA. Los binarios (m4a, glb, webp, ktx2) no están en el árbol de texto: su existencia se comprobó con `git ls-tree origin/main` y el GLB del vehículo se leyó con `git show origin/main:`.
«(coord.)» = paráfrasis de Josep relayada por el coordinador en un hilo, no literal del chat.
Las reglas se ejecutan con: `node /mnt/project-files/instrucciones-josep/regresion/regresion.mjs <árbol> --reglas /mnt/project-files/instrucciones-josep/regresion/reglas-mevisky.json --todo`.

| ID | Fecha | Cita corta de Josep | Estado | Dónde en el código / cómo comprobarlo | Regla |
|---|---|---|---|---|---|
| MS-01 | 2026-12-07 | «MEVI SKY pero ha de estar mucho mas currado no en low poly» | NO-VERIFICABLE | Calidad visual. Mirar las capturas del viaje completo (`mevi-sky-v52.*`) con `onride.html?v=mevisky` y comparar con el póster. | — |
| MS-02 | 2026-12-07 | «MEVI SKY elimina el video real y usa tu imaginación pero ya con el vehiculo que te propuse» | HECHO-MAIN | v42.2. Sin código de vídeo en `borradores/onride-mevisky*.js`; no existen `packs/onride/mevisky/pista.json` ni `avion.png`. | MS-02a, MS-02b |
| MS-03 | 2026-12-07 | «de momento elimina BAHIA» | HECHO-MAIN | `borradores/onride-mundos.js`: `bahia: { oculto: 1, …`; `ORMUNDOS.lista` filtra `oculto`. La definición se conserva. | MS-03 |
| MS-04 | 2026-12-07 | «el inicio y fin de los tracks no deben estar desconectados, es un circuito con estación de carga y lanzamiento» / «circuito cerrado todas las experiencias no solo vulkan» | HECHO-MAIN | `onride-mevisky.js`: `RUTA` de 24 puntos con `CatmullRomCurve3(…, true, 'centripetal')` (cerrada), empieza y acaba en el hangar/estación; `onride-estacion.js` `TEMA.mevisky` (estilo cielo). | MS-04a, MS-04b |
| MS-05 | 2026-12-07 | «mas vida y efectos que nos "salten"» | NO-VERIFICABLE | Ballenas que saltan, pompas, conejos, gaviotas, peces. Verlo en el viaje: comprobar que algo «salta» hacia el pasajero en varios momentos (capturas densas o recorrido de 198 s). | — |
| MS-06 | 2026-12-07 | «el vehiculo que te propuse» (ultraligero pendular del póster) | HECHO-MAIN | `packs/onride/vehiculos/mevisky/{vehiculo.glb,color,emis,normal,orm}.ktx2` en origin/main. GLB de 2 filas (nodo `helice` z=2.06; 1 fila sería 1.26). La regla lee el GLB; en el árbol de texto sin binarios devuelve true (no aplica). | MS-06 |
| MS-07 | 2026-12-07 | «Lo que no puede pasar es que haya objetos en medio del circuito del track que se mezclen con el carro» (mensaje 20:25 sobre MADMINE, norma para todos los viajes) / Mevi sentada a tu lado (coord., 22:45) | NO-VERIFICABLE | Gálibo de estación 1.45 m y barra/arco vs cabeza de Mevi. Hay que verlo en captura: nada debe cruzar la línea de visión ni la cabeza. | — |
| MS-08 | 2026-12-08 | «las ovejas no han de dar saltitos, pon conejitos si quieres y ovejas pastando, faltan fx» | HECHO-MAIN | `onride-mevisky-vida.js`: `OV.PATAS`/`ovPon`, ovejas pastan, mastican y miran al viajero, patas que caminan. Conejos en `NUBCON` y en tierra. FX: ver MS-11. | MS-08 |
| MS-09 | 2026-12-08 | «mevi no puede ir d pie ha de ir sentada con su arnes» | HECHO-MAIN | `onride-mevisky.js`: `ORMUNDOS.sientaMevi(T, C, MV, …)` en el asiento amarillo `ASI`, arnés de 5 puntos (`SILLA`). | MS-09 |
| MS-10 | 2026-12-08 | El mundo debe coincidir con el póster aprobado: amanecer pastel, islas sobre nubes, tejados naranjas, molino de aspas rojas, globos pastel, ballenas lavanda, gaviotas blancas (coord., 10:18) | NO-VERIFICABLE | Comparación visual con `packs/onride/carteles/mevisky-{h,v}.webp`. En código existen islas, molino (`fx-molino`), globos, ballena (`fx-ballena`), gaviotas; el parecido solo se juzga en captura. | — |
| MS-11 | 2026-12-08 | «fx para las burbujas en mevi sky» | HECHO-MAIN | `onride-mevisky.js` líneas ~698-699: `SN.pompa(` al crearse y `SN.estalla(` al estallar; ficheros `fx-pompa.m4a`, `fx-pop.m4a`. | MS-11 |
| MS-12 | 2026-12-08 | Mevi sentada en el asiento amarillo junto a él, bien iluminada (no negra, sin mano amarilla), sin silla roja alta, sin arco cruzándole la cabeza (coord., 10:25–10:27) | HECHO-MAIN | `onride-mevisky.js`: `ASI = { x:-.30, y:-.685, z:.37, esc:.74 }`, `quitaAlza()`, materiales de Mevi ×.66 y envMap .25. La iluminación real solo se ve en captura. | MS-12 |
| MS-13 | 2026-12-08 | «me falta una avioneta pasando frente y hacia nosotros que la puede conducir la runner con unas gafas de aviadora y saludarnos» | HECHO-MAIN | `onride-mevisky-cielo.js`: biplano con la runner de `packs/racer/corredora.glb`, gafas de aviadora, saluda. | MS-13 |
| MS-14 | 2026-12-08 | «las jirafas o las haces mejor o pon allí conejitos brincando por las nubes de algodón comiendo zanaorias de gominola (pero bien hechos)» | HECHO-MAIN | Jirafas eliminadas (sin `jirafa|giraffe`); `NUBCON` en `onride-mevisky.js`: conejos sobre nubes de algodón con zanahorias de gominola. | MS-14a, MS-14b |
| MS-15 | 2026-12-08 | «mariposas mejorarlas como en wonderwalk mínimo» (hilo VULKAN, aplica a todos los viajes con mariposas) | HECHO-MAIN | `onride-mevisky-cielo.js` `MARIPOSA` (v46.3). | MS-15 |
| MS-16 | 2026-12-08 | Versiones pulidas: ovejas y conejos articulados, árboles frondosos (coord., 11:09) | HECHO-MAIN | v46.7; cubierto por la comprobación de patas de MS-08. Calidad final solo en captura. | — |
| MS-17 | 2026-12-08 | Pegatina BETA en todo viaje sin la aprobación 100% de Josep | HECHO-MAIN | `onride.html:391 const APROBADO={volcan:1}` y `index.html:10459 OR_APROB = { volcan: 1 }`: MEVI SKY sigue BETA (carátula `onride-mevisky-beta.webp`). Regla en nivel aviso: si Josep aprueba MEVI SKY hay que actualizarla. | MS-17 |
| MS-18 | 2026-12-08 | Logo ONRIDE nuevo en todas partes, logos en vez de texto, sin tapar el botón de salida | HECHO-MAIN | Existen `packs/onride/logos/mevisky.webp`, `logos/hd/mevisky.webp`, `carteles/mevisky-{h,v}.webp`, `juegos/caratulas/onride-mevisky{,-beta}.webp`. La regla comprueba que existan (en árbol sin binarios devuelve true). | MS-18 |
| MS-19 | 2026-12-08 | «vamos a mirar de optimizar» (presupuesto ≤150 draw calls, ≤500k tris, coord.) | NO-VERIFICABLE | Última medida en v48.0 (media 436k tris, 130 calls). No se ha remedido tras v52.28–v52.33 (islas, castillo, zepelín). Medir con `onride.html?rend=1`. | — |
| MS-20 | 2026-12-12 | «cascada nazca desde el aire» (todos los juegos, 13:08) | NO-VERIFICABLE | Cascadas en volumen (v52.1) ancladas a los bordes de isla, fundido `1-smoothstep(.93,1,v)`. Hay que verlo en captura: el agua debe nacer del borde, no de la nada. | — |
| MS-21 | 2026-12-12 | «nada debe aparecer ni desaparecer a la vista» (extendido a todos los viajes) | NO-VERIFICABLE | Revisar en el recorrido completo (captura densa) que ningún objeto hace pop-in/pop-out al alcance de la cámara. | — |
| MS-22 | 2026-12-12 | Ningún viaje con la misma música todo el rato (tramos con fundido) | HECHO-MAIN | `packs/onride/mevisky/musica/musica.json`: intro, durante (lazo 14.57–62.57), tramo «Morning Coffee» en t=106, outro, `llegada`; fx-yupi ×4, fx-salida, fx-llegada. Los .m4a existen en origin/main. | MS-22a, MS-22b |
| MS-23 | 2026-12-12 | Aplausos/palmas de personajes riggeados deben juntarse las manos | NO-VERIFICABLE | En MEVI SKY `sientaMevi` fuerza la pose sentada y los HITOS aún llaman `MV.gesto('aplaude'/'senala')`. Ver en captura si Mevi aplaude de verdad. | — |
| MS-24 | 2026-12-12 | Estación común: paneles LED, semáforo ajustado por viaje, operador con polo negro y gorra AVHUB, cuenta atrás con su audio, Héctor da su globo a Mevi | NO-VERIFICABLE | Módulos comunes (`onride-estacion.js`, `cuenta-atras.m4a`); `TEMA.mevisky` existe (regla MS-04b). Audio/visual solo se juzga en el viaje. Área común, la audita el hilo de estación. | — |
| MS-25 | 2026-12-13 | «todos los vehículos deberían tener 2 filas y siempre, si no se dice nada, las personas deberían ir en la primera fila, tanto Mevi a la izquierda como el POU» / «Aquí se trata de ir en la primera fila por defecto, a no ser que el usuario elija ir en la segunda» (19:26) | HECHO-MAIN | GLB de 2 filas en main (MS-06); `onride.html:237` fila por defecto 1. MEVI SKY no tiene selector de fila (`INFO.mevisky` sin `fila2`), Mevi va en la fila 1. | MS-06, MS-25 |
| MS-26 | 2026-12-13 | «los conos de tierra aparecen como huecos, mejora algo parecido a estas montañas» (Zhangjiajie) | HECHO-MAIN | v52.28 (`657fc04`): `bajo = rejilla(…, true, true)` corrige la orientación de las caras (causa de los huecos), `fusiona(`, columnas colgantes, raíces y lianas, cascada en islas grandes. | MS-26a, MS-26b |
| MS-27 | 2026-12-13 | Más variedad de animales (coord.) | HECHO-MAIN | `onride-mevisky-fauna.js`: manta, delfín, bancos de peces (GLB Quaternius CC0 en `packs/onride/mevisky/fauna/`). La parte «fauna.glb de VULKAN y paloma» está en MS-30. | MS-27 |
| MS-28 | 2026-12-13 | Pueblos con vida: gente que se mueve, humo, luces, animales de granja (coord.) | HECHO-MAIN | `onride-mevisky-pueblo.js` (8 vecinos por pueblo con caminar/aplaudir, guirnaldas, banderines), humo de chimeneas en `-vida.js`, granja. Carros y barcos están en MS-29. | MS-28 |
| MS-29 | 2026-12-13 | Pueblos con vida: «carros» y «barcos» (coord.) | PENDIENTE | No hay carros ni barcos en `onride-mevisky*.js`. Hilo que debe resolverlo: «Mejorar islas flotantes de MEVI SKY». | — |
| MS-30 | 2026-12-13 | Usar `fauna.glb` de VULKAN (Hawái) y la paloma como fauna extra (coord.) | PENDIENTE | No se usan en `onride-mevisky*.js` (solo manta, delfín, peces). Mismo hilo. | — |
| MS-31 | 2026-12-13 | «todo aún más impresionante» (coord.) | NO-VERIFICABLE | Juicio estético. Revisar capturas del viaje completo tras v52.28–v52.33. | — |
| MS-32 | 2026-12-13 | Zepelín steampunk muy vistoso + artefacto tipo Leonardo con toque steampunk (coord.) | HECHO-MAIN | v52.31 (`96180e3`): `ORMEVISKY_AERO` con `sZep: 1480, sOrni: 960, sTorn: 2060` (zepelín, ornitóptero, tornillo aéreo; latón, engranajes, vapor, faroles). | MS-32 |
| MS-33 | 2026-12-13 | Quitar el castillo actual y hacer uno nuevo inspirado en el Palacio da Pena: amarillo/rojo/ocre, cúpulas, almenas, arcos de herradura, cima rocosa entre nubes (coord., 19:10) | HECHO-MAIN | v52.29 (`06eb72c`): `gCastillo(T, K)` con `AMA = 0xffc83a, ROJ = 0xd9433b, OCRE = 0xe39a45`, herraduras, almenas, cúpula, peñasco; colocado en `REINO`. | MS-33 |
| MS-34 | 2026-12-13 | «sin nombrarlo en nada público» (el palacio de referencia) (coord.) | HECHO-MAIN | Ninguna aparición de «Pena»/«Sintra» en `onride-mevisky*.js`. | MS-34 |
| MS-35 | 2026-12-13 | «un track de personas hablando que se ha colado» en MEVI SKY (coord., 20:32) | HECHO-MAIN | v52.47 quitó `amb-rodadura.m4a` (cabina con pasajeros); restaurado en main por la integración v52.48. `musica.json` sin `amb-rodadura`; el código solo lo menciona en un comentario. Las voces intencionadas (fx-yupi, fx-ninos, gentío) siguen. | MS-35a, MS-35b, MS-35c |
| MS-37 | 2026-12-13 | «A la derecha salta una ballena que cuando entra en el agua no hace ni un... No salpica nada» (19:39; el viaje no se nombra, MEVI SKY es el que tiene ballenas que saltan) | NO-VERIFICABLE | `onride-mevisky.js` ~682-683: al entrar y salir la ballena llama a `salpica(v3, 7|16, esc/5)` + `SN.chof()`; la salpicadura es pequeña/corta. Ver en captura que el chapuzón de la ballena levanta un chorro visible y suena. Si Josep se refería a otro viaje, pasar al área correspondiente. | MS-37 |
| MS-36 | 2026-12-07 | «hasta pensabe mezclar el render del parapente con Mevi de copiloto» | SUPERADO | Superado por su propia instrucción posterior (21:39): «el vehiculo que te propuse» = ultraligero pendular con 2 filas (MS-06). | — |

## Resumen

Total: 37 instrucciones.

| Estado | Nº |
|---|---|
| HECHO-MAIN | 23 |
| SOLO-BETA | 0 |
| PENDIENTE | 2 |
| REVERTIDO | 0 |
| NO-VERIFICABLE | 11 |
| SUPERADO | 1 |

Reglas: 30 en `reglas-mevisky.json`; las 30 pasan en main y en beta (4 de ellas son existencias de binarios o del GLB: en el árbol de texto devuelven true; se probaron contra un árbol con los binarios de origin/main y también pasan). Prueba negativa: con BAHÍA visible, una jirafa y `amb-rodadura` reintroducidos, las reglas MS-03, MS-14a, MS-35a y MS-35c fallan como deben.

## PERDIDAS

Ninguna instrucción REVERTIDO ni SOLO-BETA. La pérdida real que se detectó (voces de pasajeros, v52.47) ya estaba restaurada en main por la integración v52.48. PENDIENTE con petición explícita (relayada por el coordinador):

- MS-29 — «carros» y «barcos» en los pueblos (PENDIENTE). Hilo: «Mejorar islas flotantes de MEVI SKY».
- MS-30 — `fauna.glb` de VULKAN y paloma como fauna extra (PENDIENTE). Hilo: «Mejorar islas flotantes de MEVI SKY».

Riesgo no medido (no es pérdida): presupuesto de rendimiento (MS-19) sin remedir desde v48.0.
