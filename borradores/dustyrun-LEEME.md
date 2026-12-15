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
