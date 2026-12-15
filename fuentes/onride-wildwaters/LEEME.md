# OnRide · WILD WATERS — cómo está hecho

Todo el viaje se genera por código al abrirlo (≈ 2–5 s); no hay paso de «horneado».

| Archivo | Qué es |
|---|---|
| `borradores/onride-wildwaters.js` | El motor: tabla `RUTA` (39 puntos: x, altura de los ojos, z, zona, anchura del agua, velocidad), relieve, agua, gruta, raíles, barca, luces, partículas, sonido y reloj. |
| `borradores/onride-wildwaters-escenas.js` | El decorado y la vida, por orden de viaje. Lo carga el motor y recibe su contexto (`ctx`). |
| `borradores/onride-wildwaters-cueva.js` | La cueva pirata: tres embarcaderos (guardia, capitán, duelo), calaveras, cofres, cañones, banderas, telarañas y velas; el ídolo de roca; los personajes riggeados (esqueletos KayKit y el herrero repintado como capitán) con el duelo en bucle; y el kraken amenazador. Lo carga el motor tras las escenas; `escenas` solo le pasa sus ayudantes. |
| `packs/onride/wildwaters/musica/` | Temas, ambientes, efectos y `musica.json` (lo escribe `musica.py`). |
| `musica.py` | Tiempos de la música. Si cambia `RUTA`, copiar los de `M.tiempos()` y ejecutarlo. |
| `_pv.html`, `foto.js`, `galibo.js` | Banco de pruebas (ver abajo). |

Texturas, plantas, rocas y cielo son los CC0 de VULKAN (`packs/onride/volcan/`): no se duplican.

## Zonas de la ruta
`v` vía sobre el terreno o caballetes · `a` agua baja (nivel 0) · `r` río de arriba (nivel `ALTO` = 32 m) · `c` la cascada · `g` gruta · `t` túnel de salida, ya sobre raíl.
Todo se coloca «en el punto k» de `RUTA` con `en(k, lateral, altura)` (lateral + = derecha) y a su hora con `tK(k)`.

## Reglas
- Circuito cerrado: el último punto enlaza con el primero (el embarcadero).
- Nada entra en el gálibo de la barca (±1,25 m, de −0,75 a +1,5 m desde los ojos). Lo que salta, pasa por encima o cae a los lados.
- Lo que alumbra dentro de la gruta usa materiales con `cueva: 1` y luces `c.luz(...)` (se usan las seis más cercanas).
- Rendimiento: lo sembrado lleva alcance propio (`siembra(..., alcance, celda)`) y no se dibuja lo que queda a la espalda de quien mira. Medido: 0,65–1,0 M de triángulos y 220–340 llamadas por fotograma.

## Pruebas
```
cp fuentes/onride-wildwaters/_pv.html borradores/        # no se publica: borrarlo al acabar
cd fuentes/onride-wildwaters
node foto.js "40,0,-5,80,2" "198,30,10,80,5"             # t, giro, cabeceo, campo, segundos en marcha antes de la foto
node foto.js --ak="7,13.5,22,5,5,44"                     # vista de cerca del punto k: k, lateral, distancia, altura, alto del blanco, t
node foto.js --jsf=galibo.js                             # rayos a lo ancho del gálibo cada 2,5 m: debe dar hits=0
```
Playwright con Chromium (swiftshader). Las capturas salen en `/tmp/wildwaters` (o `SALIDA=...`).

## Fauna libre (v50.7)
- `fauna_hornea.py` (bpy en un venv; `LITE=1` para las versiones ligeras) prepara los modelos de Poly Pizza (`_cc0/fauna2/`) → `packs/modelos/fauna/*.glb` (biblioteca común con `LICENCIAS.md`). Se unen con `une.py` a `packs/onride/wildwaters/modelos/fauna.glb` (lo único que carga el motor): `<nombre>_N` fotogramas y `<nombre>L_N` versión ligera.
- En `onride-wildwaters-escenas.js`: monos (puente, lianas, piratas), cocodrilos, tortugas, cobras y el bloque «fauna de las laderas» (manadas fundidas por celda de 100 m, una llamada por celda; encogen entre 205 y 260 m antes de ocultarse a 290 m) usan esos modelos; si no llegan, quedan los de código.
- `suelo_fauna.js`: comprobación automática de suelo. Cada colocación se apunta en `window.ORWILD_FAUNA` (con sus cuatro apoyos) y el script lanza rayos contra la malla real del relieve: `node suelo_fauna.js [--lista]` debe salir con 0 fuera de norma.

## suelo_todo.js (v50.8)
Comprobacion automatica de TODO el decorado: lanza rayos hacia abajo desde cada instancia y lista las que flotan (>0.05 m) o estan hundidas. Uso: `export NODE_PATH=$(npm root -g); node suelo_todo.js [--max=.05 --lista --json=out.json]`. Ver cabecera del script. Estado v50.8: quedan categorias por depurar (coronas de palmera, lianas, troncos en bordes de acantilado, rocas bajo el agua).

Excepciones documentadas de suelo_todo.js (v50.8, no son fallos): VEG = troncos y matas arraigadas (enterrados ~.4 m, tolerancia .5 en pendiente); nenufares (.1 sobre el agua); EXC = lianas, carteles del hastial, velos de agua (PlaneGeometry), monos colgados, mariposas/aves y mallas sueltas sin nombre; copas de arbol/palma (cuelgan de su tronco). Resultado v50.8: flotan 0. suelo_fauna.js: 0 fuera de norma (247 colocados).

## Física entre elementos (v53.4, Josep 14-12: «las hierbas se atraviesan cual fantasma; deben apartarse con el casco»)
Motor COMÚN en `borradores/onride-mundos.js` → `ORMUNDOS.fisica` (`crea`, `GLSL_V`, `GLSL_F`). Todo el coste va en el sombreador de vértice (cero colisiones por planta en la CPU) y cabe en 12 poses del casco (una cada 0,115 s) más unos pocos uniformes (`uFisA/B/C/D/E`).
- **Cómo se mueve la planta**: de cada pose sale un empuje que la aleja del eje del casco (cápsula proa 1,92 · popa 1,5 · semi 0,68 m) con caída suave hasta 0,75 m del costado (+ la mitad de su altura), más fuerte hacia la proa, y vuelve con `exp(-1,7·t)·cos(4,6·t)`: rebote elástico y temblor al volver. Se queda con la pose más influyente (no suma: una barca parada no la dispara). Modo 1 = vara que se inclina conservando su largo (más arriba, más ángulo; si queda bajo el casco se pisa y se aplasta); modo 2 = flotante (nenúfar: se desliza y ondula); modo 3 = rama/liana/hoja colgante (a < ~0,8 m del costado).
- **Agua** (`fisAgua`, en `AGUA_F`): V de proa (ola de Kelvin ≈ 19°) con crestas de espuma y anillos que salen de las poses guardadas; modifican la inclinación del agua y la espuma, también en la gruta.
- **Contactos**: `FIS.registra(lista, geo, fn, tipo)` (lo hace `siembra()` solo para materiales con `userData.fisReg`) mete cada planta/roca/tronco en una rejilla de 4 m; `FIS.alTocar(tipo, x, y, z, nx, nz, fuerza)` (en el motor: abanico de gotas por el costado, mayor con rocas y troncos). El sonido de ese roce NO está puesto: engancharlo en `alTocar` con `SN.chapa(v, rate)` cuando haya el FX definitivo.
- **Animales que se apartan**: `FIS.huye(instancedMesh, { radio, dist, sumerge })` + `FIS.antes()/despues(dt, pos, fw)` alrededor de `ESC.avanza` (ya puesto). Desplazan la matriz de cada instancia (se aleja y se hunde un poco; vuelve despacio). Registrados: cocodrilos nadando y tortugas del embarcadero.
- **Cómo usarlo en un material**: `c.objeto({ …, fis: 1|2|3, fisK: ganancia, fisH: altura en m del modelo })` o `c.hoja(tex, { …, fis })` (las hojas bajas, `alto ≤ 3` y con viento, son modo 1 por defecto). En WILD WATERS: helechos, calateas, anturios y pachiras (auto), juncos (1), nenúfares y flores (2), copas, palmas y lianas (3); rocas y troncos son `fisReg = 'dura'` (solo salpican).
- **Para otro viaje (VULKAN, MEVI SKY…)**: (1) `const F = ORMUNDOS.fisica.crea(T, { casco: { proa, popa, semi }, alcance })` y `Object.assign(UG, F.U)`; (2) anteponer `ORMUNDOS.fisica.GLSL_V` al prefijo de vértice común (usa `uInv` y `uT`) y `GLSL_F` al del agua; (3) en el vértice del material: `#ifdef FIS … wp.xyz += fisMueve(wp, alturaSobreLaBase, uFisM);` (ver `OBJ_V`/`FOL_V` de `onride-wildwaters.js`); (4) cada fotograma `F.avanza(dt, tReloj, pos, fw, v, agua, nivelAgua, corre)` con `pos` en el mismo espacio que `P = uInv * wp`; (5) `F.limpia()` al saltar en el reloj.
- **Banco de pruebas** `fisica_fotos.js`: `node fisica_fotos.js --s=21 --seq="0,40,-22,85,16,.2" --n=ju` (16 fotos cada 0,2 s desde el punto s de la ruta; `--sin` apaga la física para el «antes»; `--sonda --d=2.6` lista las plantas registradas cerca del eje; `--jsf`, `--js` y `RAIZ=` como en `foto.js`).
- Medido (v53.4): +0 llamadas de dibujo; +1–2 k triángulos (60 nenúfares y los juncos del bajío); toda la vuelta (4 635 pasos de 50 ms) en 0,9 s de CPU con la física activa; contactos 0,0005 ms. `galibo.js`: dos golpes (s=18 y s=38), idénticos a la base; `suelo_todo.js`: flotan 0; `regresion.mjs` WILD WATERS 45/45.

## Rendimiento (v53.19 · pasada 10)
Tope de Quest 3: 150 llamadas de dibujo y 500 k triángulos por fotograma. **`presupuesto.js`** lo mide (renderer.info, reloj EN MARCHA, nivel alto, swiftshader; no da fps): `node presupuesto.js [--viaje=wildwaters] [--t=3,30,100,122,126,225] [--xr] [--aviso] [--json=ruta]` (t negativo = duración − t; sale con 1 si un punto lo supera; `WW_RAIZ=ruta` mide otro árbol del repo para el «antes»). Regla de regresión no bloqueante WW-50.
- **Alcance**: `TOPE_ALC = 200 m` (antes cada pieza llevaba hasta 330 m y el terreno lejano 858 m) y `TOPE_XR = 150 m` en gafas. Comprobado con reloj congelado y la misma cámara (suelo de ruido 0,00 %): 330 → 200 m cambia entre el 0,00 y el 0,17 % de los píxeles (> 24 niveles) en t = 3, 12, 20, 30, 100, 122, 126, 215 y 225 (≤ 0,09 % en las estaciones). Un recorte proporcional (todo ×0,3) sí se notaba (copas de los árboles a 60-100 m desaparecían): por eso el tope es absoluto y respeta el alcance propio de cada pieza.
- **Terreno (probado y descartado)**: bajar el LOD del terreno (bloques de 2 y de 4 celdas desde 60 / 140 m en vez de 240 / 420 m) ahorraba 15-30 k triángulos sin cambiar el dibujo (≤ 0,02 % de píxeles), pero `suelo_todo.js` dio 30 plantas flotando (hasta 1,6 m en el borde de la meseta) y `galibo.js` 3 golpes nuevos; con la condición «bloque casi plano (≤ 4 cm)» no ahorra nada medible. Se deja como estaba.
- **Estación (compartida por los 6 viajes)**: `recortaGente()` en `onride-estacion.js` oculta el dibujo de la gente fuera del cono de visión (en pantalla) o tras el plano de los ojos (gafas); sus mallas llevaban `frustumCulled = false` y se pintaban a la espalda (hasta 15 k triángulos cada una). La animación sigue.
- **Cueva**: se entrega por `ESC.cueva` (sin `window.ORWILD_CUEVA_LISTA` / `ORWILD_CUEVA_H`); la descarga de los GLB reintenta hasta 3 veces; si pasan 8 s el viaje sale igualmente y los esqueletos se unen al llegar (la cueva queda lejos de la salida). `cueva_lenta.js` lo prueba con la red retrasada 10 s.
- **suelo_todo.js** ahora clasifica las OCULTA: las que viven DENTRO de la gruta (monedas, estalagmitas; el relieve las cubre por arriba pero se ven desde dentro) no son siembras perdidas; lista aparte las ENTERRADAS de verdad.
- No resuelto (ver informe de la pasada 10): las estaciones siguen por encima del tope (el paisaje que se ve desde ellas es real: a menos alcance cambian los píxeles del horizonte); las personas de cola son de 15 k triángulos cada una.

## Estaciones al presupuesto (pasada 12) · PARCIAL
- **`presupuesto_desglose.js`** reparte llamadas y triángulos REALES por tipo de pieza (ganchos onBeforeRender/onAfterRender, una sola pasada). Medido en t = 3 y 220 (nivel alto, swiftshader): la estación (`onride-estacion.js`) cuesta **58 llamadas / 54 k tri** en t = 3 y **83 / 145 k** en t = 220 (ocho personas de 15 k tri, cuerda trenzada 15,7 k, ~30 piezas sueltas de matcap); el resto, **167 / 678 k** y **255 / 798 k**, es mundo (terreno 59-75 mallas ≈ 200-240 k tri, árboles cercanos ≈ 120 k, el muelle 17 mallas / 62 k, decorado suelto). Ocultar la estación entera no basta para llegar a 150 / 500 k.
- **Probado y sin efecto**: alcance 200 → 150 m (−8 llamadas / −13 k tri en t = 3; −25 / −27 k en t = 220); ampliar la fusión de `onride-estacion.js` a matcap con textura (0 llamadas menos en los 6 viajes: no se deja).
- **Fusión por material del decorado** (`FUS`, en `onride-wildwaters.js`): dentro de cada grupo, las mallas sueltas opacas con el mismo material de objeto u hoja y matriz identidad se funden en una; las fuentes quedan ocultas y cada 15 fotogramas se vigila que nadie las mueva, muestre, cambie de material o saque del grupo (si ocurre, el grupo se deshace solo). Excluye cueva, estación, vehículo, mallas con nombre/datos/renderOrder. Resultado: 14 grupos, 40 mallas → 10-11 activos; −5 a −14 llamadas en las estaciones (t = 3: 225 → 211-220; t = 220: 338 → 323), 0 triángulos. `ORWILD_FUS` (solo con `ORDEBUG`) da `n()`, `REC` y `deshaz()`.
- **Siguiente palanca (no hecha)**: ≈ 90 mallas elegibles quedan solas en su grupo (t = 220); fundirlas exige agruparlas por celda y material respetando el alcance/cono de cada pieza (`VIS`). Las personas (15 k tri cada una) piden una versión decimada del esqueleto.
