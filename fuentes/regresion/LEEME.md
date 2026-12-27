# Regresión de las instrucciones de Josep (MSGAME)

Para que **ninguna instrucción de Josep se pierda**: cada cosa que pide (o manda quitar) queda en un libro, con una regla automática que lee el código y falla si vuelve a faltar o a aparecer.

## Qué hay
- `regresion.mjs` · motor (Node, sin dependencias, solo lee archivos). `node fuentes/regresion/regresion.mjs [raíz] [--area madmine] [--todo] [--json]`. Sale con código 1 si falla una regla que **bloquea** (`nivel` omitido); las de `nivel: "aviso"` son peticiones aún sin hacer y solo se listan.
- `reglas-<área>.json` · las reglas, una por instrucción comprobable (`ausente`, `presente`, `maximo`, `existe`, `noExiste`, `jsonAusente`, `exprJs`). Cada una lleva la cita de Josep, la fecha y el id de su fila del libro.
- `libros/<área>.md` · una fila por instrucción: fecha, cita, estado verificado contra main (HECHO-MAIN, SOLO-BETA, PENDIENTE, REVERTIDO, NO-VERIFICABLE, SUPERADO), dónde está en el código y cómo comprobarlo.
- `antes-de-publicar.sh` · puerta previa: regresión + «lo que publicas contiene todo origin/main» + «la versión sube».

## Norma de publicación (propuesta 13-12-2026)
1. **Un mensaje de Josep = una fila de libro + una regla.** Quien recibe la petición (hilo del viaje) la apunta en su libro y escribe la regla el mismo día. «Quitar X» = regla `ausente`; «añadir X» = regla `presente`.
2. **Nada va a main sin pasar la puerta:** `bash fuentes/regresion/antes-de-publicar.sh` en el árbol exacto que se empuja. Si algo bloquea (✗) no se publica. Las reglas en `aviso` se cierran antes de decirle a Josep que está hecho.
3. **Un único publicador de main** (hilo de auditoría). Fusiones sin `-X theirs` ni `-s ours`; beta siempre contiene a main; `.github/workflows/pages.yml` no se pierde.
4. **Tras publicar**, comprobar la versión servida (`sw.js` y `?v=` coherentes) antes de avisar a Josep.
5. **Los hilos no dan por hecho:** «hecho» = regla en verde en main + captura o medida de lo visual/sonoro.
6. **Si Josep corrige o contradice una instrucción**, la antigua pasa a SUPERADO (con la fecha) y su regla se cambia, no se borra en silencio.
7. Binarios (`.glb`, `.webp`, `.m4a`, `.ktx2`): las reglas de existencia necesitan el repo completo, no un volcado solo de texto.

## Norma de ramas (14-12)
- **Nunca fusionar beta→main.** El árbol de beta puede ser antiguo y una fusión devolvería cosas ya quitadas o borraría trabajo nuevo de main. Main se actualiza **por parche del publicador**: `git diff --binary <último-enlace-de-beta> <beta-nuevo> | git apply --3way` sobre un worktree de origin/main, resolver README/CHANGELOG/`onride.html`, subir la versión (> máximo de main y beta), pasar `bash fuentes/regresion/antes-de-publicar.sh` y empujar a main.
- Después, beta se enlaza a main (`merge -s ours`) y su árbol debe quedar siendo el de main más lo retenido a propósito (hoy, las voces pendientes de oír). Si no, el publicador lo rehace antes de seguir.
- Los hilos trabajan en beta o en su rama; solo el publicador empuja a main.

## Clips del monitor al día (norma 15-12)
Los clips de `juegos/demo/*.mp4` son los que enseña el monitor de la sala del Home (demo de la tele y recomendaciones de Mevi). Si un juego cambia mucho (modelos, personajes, escenas, versión mayor), su clip se queda enseñando la versión vieja (caso CITY RUNNER: clip con la corredora low poly cuando ya tenía la riggada).
- **Manifiesto** `tools/clips/clips.json`: por clip, qué juego/variante enseña, sus **fuentes visuales** (`fuentes`: .glb, packs, scripts del viaje…), su **rev** y el **sello** `grabado` (versión de la app + huella de esas fuentes cuando se grabó).
- **Aviso** `node tools/clips/clips.mjs comprobar`: lista los clips **desfasados** (la huella de sus fuentes cambió, la `rev` subió, falta el sello o el mp4, o el clip tiene más de 60 versiones). Es **suave**: no bloquea, solo lista; la puerta `antes-de-publicar.sh` lo muestra en el paso 1c. Con `--estricto` sale con código 1.
- **Cambio sustancial dentro de `index.html`** (el código de PALOTERAPIA, PUNTERÍA, GRAFFER, BOLERA… no tiene archivo propio que hashear): quien lo hace ejecuta `node tools/clips/clips.mjs subir <clave> "qué cambió"` y el clip aparece como desfasado hasta que se regrabe.
- **Regrabar** (solo en beta): `node tools/clips/grabar.mjs <clave> --out /tmp/clips` (reloj virtual a 20 fps, 512×384, 7 s, sin audio, solo juego en acción; el jugador es el mismo de la demo), copiar `/tmp/clips/<clave>.mp4` a `juegos/demo/`, mirar la hoja con `tools/clips/hoja.sh` y **sellar** con `node tools/clips/clips.mjs sellar <clave>`.
- Quien publica un cambio sustancial de un juego regraba su clip **en la misma entrega** o deja la fila en el informe de publicación («clip pendiente»).
