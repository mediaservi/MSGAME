# WILD WATERS — libro de instrucciones de Josep

Área: `wildwaters` (OnRide WILD WATERS: barca raíl+agua, cascada, galeón, kraken, piratas/selva, capibaras…).
Reglas automáticas: `regresion/reglas-wildwaters.json` (45 reglas, ids `WW-NN`).

**Estado del repo cuando se hizo (13-12-2026, solo lectura):**
- `main` servida: v52.63 `7478d5f` (ahora `6863d26` v52.64; esa subida solo toca MADMINE/estación/index/sw/README, los ficheros de WILD WATERS no cambian).
- `beta`: `48099a6`. Los ficheros de WILD WATERS son idénticos a main (VER `52.0`), así que **nada de WILD WATERS está solo en beta**.
- Ramas **sin publicar** (ni en main ni en beta): `claude/ww-integracion` `511b68e` (v52.41: fauna/serpiente/precarga, cueva+kraken, sonido, barca, estación, primera fila), `claude/ww-p3-cueva` `86fac4e` (pasada 3: duelo de esqueletos, kraken más suave de caras, salida sin pop-in), `claude/barca-ww` `92105db`, `claude/estacion-ww` `150fb5b`. Todo lo que Josep pidió el 13-12 (2.ª pasada) está ahí y no en lo servido, por eso figura como PENDIENTE.
- Los binarios (m4a, glb, webp, ktx2) se verificaron con `git ls-tree origin/main`; las reglas que dependen de binarios solo los comprueban si el árbol extraído los trae (si es solo texto, dan por bueno ese punto y la nota lo dice).
- Comprobación: las 45 reglas pasan al 100 % en un árbol «main + ficheros de la rama ww-integracion»; en `main` y en `beta` pasan 29 y fallan 16 (las 16 pérdidas).

Leyenda de estado: HECHO-MAIN · SOLO-BETA · PENDIENTE · REVERTIDO · NO-VERIFICABLE · SUPERADO.

| ID | Fecha | Cita corta de Josep | Estado | Dónde en el código / cómo comprobarlo | Regla |
|---|---|---|---|---|---|
| WW-01 | 07-12 | «un bote como vehiculo que va por tracks y por el agua en diferentes tramos» | HECHO-MAIN | `borradores/onride-wildwaters.js` `const RUTA`: 39 puntos con zonas v (vía), a (agua), r (rápidos), c (cascada), g (gruta), t (túnel) | WW-01 |
| WW-02 | 07-12 | «JUNGLE BOAT para a llamarse WILD BALSA» | SUPERADO | Lo cambió él mismo: «WILD BALSA cambio a WILD WATERS» (WW-03). Los nombres viejos no deben reaparecer en `borradores/onride*.js`, `onride.html`, `musica.json` | WW-02 |
| WW-03 | 07-12 | «WILD BALSA cambio a WILD WATERS con cascada incluida» | HECHO-MAIN | `onride-wildwaters.js`: `ORMUNDOS.lista.push({ id: ID, titulo: 'WILD WATERS', sub: 'LA GRUTA DEL KRAKEN'…})`; zona `c` en la ruta | WW-03 |
| WW-04 | 07-12 | «el final no puede acabar… vía muerta» (circuito con estación, inicio = fin) | HECHO-MAIN | `RUTA` primer punto `[0,1.6,16,'v']` y último `[-2,1.6,26,'v']`: circuito cerrado a ~10 m | WW-04 |
| WW-05 | 07-12 | «Mevi “sentada a tu lado”» | HECHO-MAIN | `sientaMevi` / `ORXR.mevi` en `onride-wildwaters-escenas.js` y motor | WW-05 |
| WW-06 | 07-12 | «objetos en medio del circuito… No pueden tocar el carro» | NO-VERIFICABLE | Es geométrico: ejecutar `node fuentes/onride-wildwaters/galibo.js` (y `suelo_todo.js`). La regla solo comprueba que el script exista | WW-06 |
| WW-07 | 12-12 | «Los monos siguen siendo una penita. Busca algo que esté ya hecho» | HECHO-MAIN | `escenas.js`: monos libres `PZ.capuchino_0 && PZ.orangutan_0 && PZ.chimpance_0` (CC-BY, biblioteca `packs/modelos/fauna/LICENCIAS.md`); baked `packs/onride/wildwaters/modelos/fauna.glb` | WW-07 |
| WW-08 | 08-12 | «los pajaros y los monos en ultra low poly» | NO-VERIFICABLE | Es calidad visual. Ver el viaje y las aves (`gAve`, aves de cruce) o la pasada visual de `onride-wildwaters/auditoria-ecc/`. Los monos se rehicieron el 12-12 (WW-07) | — |
| WW-09 | 08-12 | «lianas que cuelgan del cielo y no de frondosos manglares o arboles de la jungla» | HECHO-MAIN | `escenas.js` `arbol_hojas`: las lianas nacen de las copas | WW-09 |
| WW-10 | 08-12 | «los peces saltan al reves… solo en casos puntuales y maximo 2 a la vez diferente trayectoria y tamaño» | HECHO-MAIN | `escenas.js` `banco(k,…)` (8 bancos de 2 peces) y orientación `Math.atan2(-v2.x, -v2.z)` | WW-10 |
| WW-11 | 08-12 | «mariposas mejorarlas como en wonderwalk mínimo» | HECHO-MAIN | `escenas.js`: mariposas con «alas dibujadas» (juicio visual, regla en aviso) | WW-11 |
| WW-12 | 08-12 | «la barca al caer por la cascada "se inunda" y necesito al caer un splax brutal, no tan tímido» | HECHO-MAIN | `onride-wildwaters.js`: `tapaCasco` (×2), `splax(` (×2), gotas `GOT`, `SN.zambo` | WW-12 |
| WW-13 | 08-12 | «la entrada de cueva craken que no sea un chiste mal dibujado» | HECHO-MAIN | `escenas.js` «la roca del kraken» (peñón tallado); juicio visual, aviso. La 2.ª pasada de la cueva está sin publicar (WW-47/49) | WW-13 |
| WW-14 | 08-12 | «la cueva del tesoro apliquemos un toque allí de hiperrealismo» | HECHO-MAIN | `escenas.js` materiales `oro: 1` (cámara del tesoro, monedas); juicio visual, aviso | WW-14 |
| WW-15 | 08-12 | «busquemos musica de cueva pirata no la actual» | HECHO-MAIN | `packs/onride/wildwaters/musica/musica.json`: tramo `pirata.m4a` («Pirate», Alex_Besss, buzón FX) entra en 172.9 s; el audio existe en `origin/main` | WW-15 |
| WW-16 | 08-12 | «pegatina BETA hasta aprobación 100 %» | HECHO-MAIN | `borradores/onride.html` `const APROBADO={volcan:1};` WILD WATERS no está aprobado (sigue BETA). Actualizar la regla cuando Josep apruebe | WW-16 |
| WW-17 | 08-12 | «nuevo logo ONRIDE… everywhere» / «los logos deben aparecer en vez del texto» | HECHO-MAIN | `onride.html` `CARTEL/LOGO/SUBT/CRED` incluyen `wildwaters`; `packs/onride/logos/wildwaters.webp`, `carteles/wildwaters-h/v.webp` existen en `origin/main` | WW-17 |
| WW-18 | 08-12 | «AUDITORES ECC… luego ya me presentas versiones pulidas» | NO-VERIFICABLE | Es un proceso: ver `/mnt/project-files/onride-wildwaters/auditoria-ecc/informe-auditoria-visual.md` y `auditoria-onride-2026-12-12/wildwaters.md`. La 2.ª pasada auditada (veredicto «CASI FIEL») es de la rama sin publicar | — |
| WW-19 | 08-12 | «Los rotulos de info de las estaciones en tipo de texto ambar pixel dots» | HECHO-MAIN | `borradores/onride-estacion.js` «PANELES DE TEXTO LED DE PUNTOS» (v50.6); repetido el 12-12 («paneles de texto led por puntos») | WW-19 |
| WW-20 | 12-12 | «Los semaforos parecen de la calle, no están “tuneados” con el ambiente de cada juego» | HECHO-MAIN | `onride-estacion.js` TEMA `wildwaters: { logo:'wildwaters', estilo:'barco' … }` y semáforo por estilo | WW-20 |
| WW-21 | 12-12 | «feltan cocodrilos incluso en la estacion, alguna tortuga o ave pasando, esta muy sosa» | HECHO-MAIN | `escenas.js` «FAUNA DEL EMBARCADERO» (v50.6). Pero luego dijo que los cocodrilos son «bloques de Lego» (WW-39) | WW-21 |
| WW-22 | 12-12 | «la guacamaya de la estacion… nos ha de mirar de frente y busco que diga algo» | HECHO-MAIN | `escenas.js` `LORO`; `musica.json` fx `fx-loro-habla.m4a` en 9.32 s; audio existe en `origin/main` | WW-22 |
| WW-23 | 12-12 | «a mitad de la pantalla han desaparecido» (3 guacamayas) | HECHO-MAIN | `escenas.js` aves `a.tipo === 'cruce'` con ciclo propio (aviso: confirmar jugando) | WW-23 |
| WW-24 | 12-12 | «un rail central de cadena que lo tire hacia arriba con el ruido de clac, clac, clac» | HECHO-MAIN | `onride-wildwaters.js` `function hazCadena` + «clac» del trinquete (v50.7). El sonido concreto cambió el 13-12 (WW-34) | WW-24 |
| WW-25 | 12-12 | «busca cocodrilos… o tortugas… lo que tienes es penoso de cocodrilo» | HECHO-MAIN | `escenas.js` cocodrilo/tortuga de modelo libre (jeremy CC-BY, `PZ.tortuga_0`) v50.7. Insuficiente para él el 13-12 (WW-39/46) | WW-25 |
| WW-26 | 12-12 | «Creí haberte dado FX de cuando la barca impacta en el agua… Búscalos» / «Los FX de los cañones del barco pirata tampoco están bien» | SUPERADO | Se aplicó `chapuzon.mp3` y `fx-canonazo2.m4a`; el 13-12 dijo que no valen y lo sustituye WW-35 | — |
| WW-27 | 12-12 | «Tenemos que poner muchísimos animales en las laderas» | SUPERADO | Lo contradice el 13-12: «hay demasiados animales, reparte y algunos mas distantes» (WW-43). La biblioteca común sí existe en `packs/modelos/fauna/` | — |
| WW-28 | 12-12 | «a la izquierda quedan como 3 o 4 baúles flotando en el aire… me parece a mí que es un fake de narices» | HECHO-MAIN | Baúles dentro de la tarima (v50.8); comprobaciones `fuentes/onride-wildwaters/suelo_todo.js`, `suelo_fauna.js` (hay que ejecutarlas) | WW-28 |
| WW-29 | 12-12 | «me tienes que explicar lo de la auditoría» (audit jugando el viaje entero) | NO-VERIFICABLE | Método, no código: recorrer el viaje completo con una captura cada 2-3 s y revisar las imágenes. Ver `auditoria-onride-2026-12-12/wildwaters.md` | — |
| WW-30 | 12-12 | «elefantes, monos… deberían aparecer en la colina arriba, a la parte izquierda, cerca del templo» | HECHO-MAIN | `escenas.js` `ORWILD_HIL` «la colina de la estación» (elefantes/monos/capibaras de lejos) | WW-30 |
| WW-31 | 08-12 | «busquemos musica» (música por tramos) | HECHO-MAIN | `musica.json`: `durante` + tramos `aventura` y `pirata` (aviso) | WW-31 |
| WW-32 | 12-12 | «Creí haberte dado FX… Búscalos» (los audios existen) | HECHO-MAIN | Todos los `f` de `musica.json` existen en `origin/main` | WW-32 |
| WW-33 | 13-12 | «Para los raíles usa el sonido de los raíles de Vulkan» | PENDIENTE | Hecho en `claude/ww-integracion` (`amb-tren-a`); main usa `amb-rodar.m4a` | WW-33 |
| WW-34 | 13-12 | «para la cadena de estiramiento la de MadMine» | HECHO-MAIN | `musica.json` `../../fx/amb-cadena.m4a` (mismo fichero que la cadena de MADMINE) | WW-34 |
| WW-35 | 13-12 | «los sonidos de cañonazos y cuando entran al agua no son válidos» | PENDIENTE | Rama: `fx-explosion` y `fx-chapuzon`; main sigue con `fx-canonazo2` ×6 y `chapuzon.mp3` | WW-35 |
| WW-36 | 13-12 | «siempre, si no se dice nada, las personas deberían ir en la primera fila» | PENDIENTE | Rama v52.35: `onride-vehiculos.js` `wildwaters: { r:.09, ojo:[.05,0] … }`; main sin `ojo:` | WW-36 |
| WW-37 | 12-12 / 13-12 | «el volante de la barca es un poco feucho. Mira de que se parezca todo un poquito también a la carátula original» | PENDIENTE | Rama: `fuentes/onride-vehiculos/wildwaters-casco.py` (barca fiel a la ficha, interior liso, panel pixelado, timón). En main no existe | WW-37 |
| WW-38 | 13-12 | «El encaje y posición del agua están fatal» | PENDIENTE | Rama: «la dársena del pantalán» en `onride-wildwaters.js` | WW-38 |
| WW-39 | 13-12 | «Los cocodrilos parecen bloques de Lego» | PENDIENTE | Rama: `const crocG` (cocodrilo por código) en `escenas.js` | WW-39 |
| WW-40 | 13-12 | «Las cuerdas no parecen cuerdas, parecen trozos rectos… cuerdas de verdad, bien trenzadas» | PENDIENTE | Rama v52.31: `function cuerdaAnade` (cuerda trenzada con catenaria) | WW-40 |
| WW-41 | 13-12 | «el mapa del tesoro… marcando con la X donde está el tesoro… pergamino creíble» | PENDIENTE | Rama: mapa «RECORRIDO REAL del viaje» (lienzo 1536×940). Main: mapa canvas 512×384 sin recorrido real | WW-41 |
| WW-42 | 13-12 | «la mayoría del decorado se pinta conforme pasa. Estás viendo cómo se crea en ese momento. Es horrible» | PENDIENTE | Rama: «precarga contra la aparición brusca» (+ salida sin pop-in en `claude/ww-p3-cueva`). Main sin precarga | WW-42 |
| WW-43 | 13-12 | «wild waters demasiados animales, reparte y algunos mas distantes» | PENDIENTE | Rama: `const PAC =` (menos animales y más lejos). Main sigue con las manadas `MAN` | WW-43 |
| WW-44 | 13-12 | «no están animados, están ahí inmóviles» | PENDIENTE | Rama: `const anim = nom` (idle de los modelos) | WW-44 |
| WW-45 | 13-12 | «La serpiente queda fatal, no parece que esté nadando por el agua ni que te venga hacia ti la barca» | PENDIENTE | Rama: «serpientes que NADAN». Main: serpiente erguida y estática | WW-45 |
| WW-46 | 13-12 | «el cocodrilo último creo que está como al revés, no te da susto» | PENDIENTE | Rama: «boca abierta hacia la barca» | WW-46 |
| WW-47 | 13-12 | «es una cueva pirata… esqueletos rigueados… que luchen uno con otro» | PENDIENTE | Rama: `borradores/onride-wildwaters-cueva.js` cargado por el motor (duelo con hueso blanco en `claude/ww-p3-cueva`). En main no existe el fichero | WW-47 |
| WW-48 | 13-12 | «No sé qué pinta ahí el mono de oro» | PENDIENTE | Main aún tiene `new T.Mesh(GM.o, mOroC)` en `escenas.js:725`; la rama lo quita | WW-48 |
| WW-49 | 13-12 | «el pulpo este, que es más bien amable, no da nada de miedo» | PENDIENTE | Rama: `onride-wildwaters-cueva.js` «ojos ámbar de pupila rasgada», kraken amenazante. Main: «un kraken simpático» | WW-49 |
| WW-50 | 08-12 | «la entrada de cueva craken…» (kraken morado y simpático, versión 08-12) | SUPERADO | Lo contradice «el pulpo… es más bien amable, no da nada de miedo» (13-12, WW-49) | — |
| WW-51 | 13-12 | «Hay que darle una segunda pasada y no entiendo cómo una auditoría de estilo pasa esto» | PENDIENTE | La 2.ª pasada (con auditoría contra el cartel, veredicto «CASI FIEL») existe solo en `claude/ww-integracion` y `claude/ww-p3-cueva`; no está en main ni beta | — |
| WW-52 | 12-12 | «¿Cómo puede ser que una cascada nazca desde el aire, desde el cielo?» | HECHO-MAIN | `onride-wildwaters.js` v50.9 «la lámina llega hasta la orilla de roca de cada lado» (antes flotaba sobre las laderas). Juicio visual: confirmar en el recorrido | WW-52 |

## Resumen

- Instrucciones: **52**
- HECHO-MAIN: **27** · SOLO-BETA: **0** · PENDIENTE: **17** · REVERTIDO: **0** · NO-VERIFICABLE: **4** · SUPERADO: **4**
- Reglas automáticas: **45** (7 filas sin regla: WW-08, 18, 26, 27, 29, 50 y 51). En `main` pasan **29** y fallan **16**; en `beta` igual. En un árbol main + rama `ww-integracion` pasan las 45.
- No hay nada REVERTIDO: la causa de las pérdidas no es que se pisara, sino que **toda la 2.ª pasada de Josep (13-12) se hizo en ramas que no se han integrado**.

## PERDIDAS (lo que Josep pidió y no está en lo servido)

Todas son PENDIENTE (hechas en `claude/ww-integracion` / `claude/ww-p3-cueva`, no publicadas). Hilo que debe arreglarlo: «Auditar y refinar los 6 viajes OnRide» (integrar la rama); la publicación debe hacerla el hilo único «AUDITA: recuperar todo lo perdido en main».

- WW-33 «Para los raíles usa el sonido de los raíles de Vulkan» · PENDIENTE
- WW-35 «los sonidos de cañonazos y cuando entran al agua no son válidos» · PENDIENTE
- WW-36 «las personas deberían ir en la primera fila» · PENDIENTE
- WW-37 «el volante de la barca es un poco feucho… que se parezca a la carátula» · PENDIENTE
- WW-38 «El encaje y posición del agua están fatal» · PENDIENTE
- WW-39 «Los cocodrilos parecen bloques de Lego» · PENDIENTE
- WW-40 «Las cuerdas no parecen cuerdas… bien trenzadas» · PENDIENTE
- WW-41 «el mapa del tesoro… marcando con la X» · PENDIENTE
- WW-42 «el decorado se pinta conforme pasa. Es horrible» · PENDIENTE
- WW-43 «demasiados animales, reparte y algunos mas distantes» · PENDIENTE
- WW-44 «no están animados, están ahí inmóviles» · PENDIENTE
- WW-45 «La serpiente… no parece que esté nadando» · PENDIENTE
- WW-46 «el cocodrilo último… como al revés» · PENDIENTE
- WW-47 «cueva pirata… esqueletos rigueados… que luchen» · PENDIENTE
- WW-48 «No sé qué pinta ahí el mono de oro» · PENDIENTE
- WW-49 «el pulpo… no da nada de miedo» · PENDIENTE
- WW-51 «Hay que darle una segunda pasada…» (2.ª pasada auditada) · PENDIENTE

## Lista de Josep del 17-12 (26 puntos; texto íntegro en /mnt/project-files/instrucciones-josep/wildwaters-lista-17-12.md)
Confirmada por Josep el 19-12 («Sí, arréglalo aquí»): toda sigue viva. Tanda v53.75 (solo beta).

| ID | Cita corta | Estado | Dónde / cómo comprobarlo | Regla |
|---|---|---|---|---|
| WW-53 | «doble halo hasta el pivote del frontal… fondo transparente» | SOLO-BETA | Quitadas las cintas en V y la media luna de proa de `escenas.js`; estela de espuma estrechada en `onride-wildwaters.js`. Captura t=136 antes/después | WW-53 |
| WW-54 | «nenúfares… apartarse menos, incluso chocar con la proa» | SOLO-BETA | `fisK: .26` en `escenas.js` | WW-54 |
| WW-55 | «la vegetación crece delante de tus ojos / piedras aparecen» | SOLO-BETA | `uAlcF`: bruma de alcance en objetos y follaje; sin encogimiento al borde. Falta medir con vídeo | WW-55 |
| WW-56 | «pájaros y gaviotas no hacen sonido» | SOLO-BETA (no oído) | `sn.grito`, `fx-loro-grito-a/b/c.m4a`, `fx-gaviotas.m4a` en `musica.json` | WW-56 |
| WW-57 | «los cañonazos no suenan» | SOLO-BETA (no oído) | Volumen ×1,5 y sin paso bajo. Comprobado que se dispara (4 estampidos + silbido t=118-158) | WW-57 |
| WW-58 | «splash de la bajada con retraso» | SOLO-BETA (no oído) | `CAIDA.sono`: suena en `tPie` | WW-58 |
| WW-59 | «música que se intensifica en subidas y bajadas» | SOLO-BETA (no oído) | `fx-subida.m4a` (62 s), `fx-bajada.m4a` (123 s); sintetizados | WW-59 |
| WW-60 | «piratas muy grandes» | SOLO-BETA | Escalas bajadas en `cueva.js`; sigue pendiente su aspecto (arcilla) | WW-60 |

Sin arreglar todavía (sin regla): puntos 1, 2, 4, 5, 8, 9, 10, 11 (parcial), 14, 15, 16, 17, 18, 19 (luchar legible), 20, 21, 22 y la pasada visual de realismo de fauna.
