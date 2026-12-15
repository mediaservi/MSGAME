# DUSTY RUN · notas técnicas

Rally arcade 3D de 4 etapas (bosque, pueblo, granja, montaña). Un jugador por partida; la consola reparte los turnos. Solo en beta mientras no lo apruebe Josep.

## Módulos y orden de carga (`dustyrun.html`)
| Archivo | Qué hace | Toca el DOM |
|---|---|---|
| `dustyrun-pista.js` | Etapas (`ETAPAS`: tiempos, retos, tramos) y geometría de la pista (`construye`, `at`, `mundo`, `proy`) | no |
| `dustyrun-juego.js` | Lógica pura: colocación (`coloca`), física de dos ejes (`paso`), colisiones, retos, puntos, piloto automático (`piloto`, `simula`). Corre en Node | no |
| `dustyrun-piezas.js` | Modelos: todoterreno, pino, fardos, vallas, premios | no (usa canvas) |
| `dustyrun-mundo.js` | Terreno, cielo, luces, decorado instanciado, espectadores | no |
| `dustyrun-objetos.js` | Obstáculos, premios, arcos y coches dinámicos | no |
| `dustyrun-motor.js` | Renderer, entrada (teclado, puntero, mando, consola), HUD, flujo (menú → carga → cuenta → carrera → resultados → final), sonido, fantasma | sí |

Contrato de globales: `DR_PISTA`, `DR_JUEGO`, `DR_PIEZAS`, `DR_MUNDO`, `DR_OBJETOS`, `DR_LOGO`. `window.DUSTY` (depuración) solo en localhost o con `?debug=1`. `?auto=1` (piloto automático) solo en localhost.

## Pruebas
`node borradores/dustyrun-tests/fisica.test.js` (sale con código 1 si falla): el piloto llega a meta en las 4 etapas, también con retardo de mando humano; un roce con el muro no deja el coche parado; el volante a fondo no provoca trompos; el freno de mano sí deriva.

## Reglas de juego
- Reloj = límite de la etapa + bonus por cada puerta cruzada. Si se agota, 0 estrellas.
- Rally: 2 repeticiones (`Intentos`); si se agota el tiempo y no quedan, termina el rally.
- Etapas sueltas: Bosque abierta; Pueblo con 1 ★ en total, Granja con 3 ★, Montaña con 5 ★.
- Fantasma: el mejor tiempo de cada etapa se guarda en `MSGAME_DUSTYRUN_G` (se valida al leer) y corre como coche translúcido.
- Récords en `MSGAME_DUSTYRUN` (se sanea al leer).

## Seguridad
CSP en la página, `postMessage` solo del padre y del mismo origen, nada de `eval`, textos traducidos solo en contenido de elementos.

## Pase 2 (v53.5x)
- Puertas: bonus solo si se cruzan dentro del carril (`P.mitad + 2.4`); si no, evento `puertaFalla`.
- Rivales: 2 coches IA (`J.piloto`, niveles .8/.62), sin colisión entre coches; posición en HUD y bonus +500/+250.
- Skins: 4 colores desbloqueables por estrellas totales (0/3/6/9).
- Mando: navegación D-pad/stick por el menú, Start pausa, pausa si se pierde el mando.
- Límite conocido del test de física: el teclado de 3 estados no se simula (proxy cuantizado a 0.5).

## Pase 3 y 4 (v53.57–53.58)
- Mando: se lee también en menú, resultados y pausa (`entrada()` en `bucleP`); A, B, Start y cruceta; la cruceta dirige en carrera; en pausa el foco queda dentro del diálogo.
- Rivales: `fusionaCoche()` funde las mallas por material (169→21 por coche) y las ruedas por separado; se ocultan al solaparse con el jugador o la cámara; banda elástica `±0,12` según la distancia al jugador. No hay colisión entre coches (declarado).
- Puntuación: cada choque resta 40. Récord de etapa: conserva el máximo de estrellas.
- Tutorial de la primera partida (dos mensajes) y bloqueo de etapas con «te faltan N ★»; `?etapa=` respeta el bloqueo salvo en localhost.
- Calidad: las sombras se apagan tras 3 intervalos malos y pueden volver (máx. 2 veces) si hay fps de sobra; los rivales no proyectan sombra en táctil.
- Consola: `fin` cierra el iframe como en el resto de juegos; el podio/final lo pinta la consola (la pantalla final propia solo se ve en modo suelto).
- Pruebas: `dustyrun-tests/fisica.test.js` (Node) y `dustyrun-tests/flujo.test.js` (Playwright + servidor en :8123: mando, pausa y HUD en 360x740).

## Arte en Blender (v53.59)
- Fuentes en `fuentes/dustyrun/` (`bpy` headless: `pip install bpy`): `decorado.py` (pinos, rocas, enebros, helechos, troncos), `agujas.py`/`hojas.py` (texturas con alfa de rama y hojas), `granja.py` (robles, paca, silo, granero, molino), `objetos.py` (cajas, barriles, tronco, vaca + 4 patas, tractor, 6 espectadores), `casas.py` (6 casas + 6 versiones lejanas, farola, murete). Cada script escribe un `.glb` en `/home/user/dr3d/out/`; se copian a `juegos/dustyrun/`.
- Convenio: Blender Z arriba, la pieza apoya en z=0; color de vértice (sRGB→lineal con `**2.2`) con la luz de contacto horneada; sin materiales: el motor usa `MeshStandardMaterial({vertexColors:true})` (copas y hojas con alfa y normales suaves calculadas en JS; casas con `DoubleSide`).
- LOD: cerca/lejos con `Dispersa(..., {win})` y `{ex}` (mismo rango en el par); presupuesto medido (swiftshader, no fps reales): 160–460 k triángulos y ~130–160 llamadas por etapa (coche del jugador fusionado).
- `cargaDeco()` (motor) carga `decorado`, `granja`, `objetos`, `casas` y las texturas; si algo falla, el mundo vuelve a la geometría procedural antigua.

## Estado v53.64 (15-12) · PAUSADO, sin publicar
Hecho: contacto con rivales, cámara del pueblo centrada, garaje con billetes (3 mejoras × 3 niveles, localStorage `MSGAME_DUSTYRUN_B`), reto «racha» en el bosque, botón «Foto del podio» (PNG 2D). Ronda 8 de 8 jueces ≈87/100 (no aprobada; informes en /mnt/project-files/dustyrun/informes-ronda8/).

Bloqueos para el 90, por prioridad:
1. Coche con la identidad del cartel (Duster naranja, rayas, dorsal 30 en capó, techo claro, barro) — pasar por Blender.
2. Efectos del garaje visibles (+8–10 % por nivel) e indicador en pantalla.
3. Más retos de habilidad en pueblo/granja/montaña y racha con puertas más estrechas.
4. Foto de podio con captura real WebGL (coche + dorsal 30).
5. Recapturar pueblo, granja y montaña (cámara, muretes/farola, nieve y acantilado planos).
6. Tutorial práctico (derrape y nitro); rivales con variantes y errores.
7. No medible aquí: fps en GPU real, MSAA, audio, mando, jugadores humanos.
