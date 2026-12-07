# OnRide · MEVI SKY — cómo está hecho (v42.2)

Desde la v42.2 el viaje no usa vídeo: es un mundo 3D generado por código al abrirlo (`borradores/onride-mevisky.js`), sin recursos que preparar.

- **Recorrido:** la tabla `RUTA` (x, altura de los ojos, z), una curva cerrada que sale de la pista de la isla de Mevi y vuelve a ella. La duración es `CFG.dur` (198 s): la velocidad de crucero se ajusta sola para que el viaje dure eso, así la música (`packs/onride/mevisky/musica/musica.json`) no hay que tocarla.
- **Dónde va cada cosa:** casi todo se coloca «en el punto k» de `RUTA` con `R.sK(k)` (metros) y `R.tK(k)` (segundo), y `R.en(s, lateral, altura)`. Si se mueve un punto, lo suyo le sigue.
- **Vehículo:** `trike()` (origen = ojos; viajero a x = +0,27; Mevi a la izquierda). Si existe `ORMUNDOS.vehiculo(T, 'mevisky', { raiz, R })` y devuelve un modelo, lo sustituye (`CFG.vehiculo`).
- **Si va justo en las gafas:** bajar cúmulos (36), árboles (`planta`), la rejilla del mar (`NM`) u ovejas.
- **Ver un instante sin gafas:** copiar `_pv.html` a `borradores/`, servir el repositorio desde la raíz y, en la consola, `foto(segundo, giro, cabeceo, campo)`.
