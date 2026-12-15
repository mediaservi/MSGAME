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
