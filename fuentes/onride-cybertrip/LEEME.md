# OnRide · CYBERTRIP — cómo está hecho

Todo el viaje se genera por código al abrirlo (≈ 0,2 s de montaje); no hay modelos ni texturas que descargar, salvo la moto (`packs/onride/vehiculos/cybertrip/`) y la música.

| Archivo | Qué es |
|---|---|
| `borradores/onride-cybertrip.js` | Todo el viaje: recorrido, ciudad, rótulos, estación, vida, efectos, sonido sintetizado y reloj. Sustituye a la entrada genérica `cybertrip` de `onride-mundos.js`. |
| `packs/onride/cybertrip/musica/` | Entrada, tema, final, efectos y `musica.json` (motor: `borradores/onride-musica.js`). |
| `_pv.html`, `foto.mjs`, `galibo.mjs`, `flujo.mjs` | Banco de pruebas (ver abajo). |

## Recorrido
- Tabla `RUTA` (x, altura de los ojos, z) con etiquetas `KP`: est, puerta, boca, pica, avenida, media, plaza, plazaFin, mercado, taller, giro, portal, salida, bahia, helice, media2, cima, freno.
- Velocidades por etiqueta en `VEL`. Con ellas el circuito mide 2539 m y dura 200,9 s.
- Todo se coloca «en la etiqueta»: `R.sK('plaza+20')` (metros), `R.tK('portal')` (segundo), `R.en(s, lateral, altura)` (punto junto a la vía; lateral + = derecha).
- Segundos de referencia: lanzamiento 15,7 · avenida 32 · plaza 55 · mercado 75 · taller 88 · portal 112,6 · salida 125,5 · bahía 132 · hélice 144 · cima 179 · freno 190.

## Reglas
- Circuito cerrado: la última muestra es la primera (la terminal). Vía a 1,25 m bajo los ojos, raíles a ±0,55 m.
- Nada cruza ni toca la vía: los coches van por carriles apartados y el dragón, los drones y los peces pasan por encima del gálibo (±1,2 m de ancho, 2,25 m sobre el raíl).
- Los sombreados escriben el color ya listo para pantalla; por eso las texturas de lienzo van sin conversión sRGB.
- Dentro del túnel del ciberespacio la ciudad (`CIU`) se oculta y se enseña `CIB`.
- ES2018, sin encadenamiento opcional.

## Música y efectos
Tiempos en segundos en `packs/onride/cybertrip/musica/musica.json` (y en la llamada `escribe()` de CYBERTRIP en `fuentes/onride-musica/monta.py`). Si cambian `RUTA` o `VEL`, retocar: megafonía 0,3 · carga 11,4 · lanzamiento 15,6 · portal 112 · salida 124,9 · frenos 189,6 · gentío de 52 a 92.
Los efectos salen de la biblioteca común (`packs/comun/fx`: laser-carga, whoosh-scifi, portal, gentio) pasados a AAC con ffmpeg; el gentío lleva la cola fundida sobre la cabeza para que el bucle de 10,5 s no se note.

## Pruebas
Desde la raíz del repositorio, con Playwright y Chromium:
```
cp fuentes/onride-cybertrip/_pv.html borradores/_pv_ct.html     # no subirlo
node fuentes/onride-cybertrip/foto.mjs /tmp/fotos 1280x720 "47,0,0,80,2;96,-40,5,80,2"   # segundo, giro, cabeceo, campo, segundos de simulación previa
node fuentes/onride-cybertrip/galibo.mjs          # recorre el viaje lanzando rayos por el hueco de la moto; solo deben salir los dos discos del portal
node fuentes/onride-cybertrip/flujo.mjs /tmp/flujo  # el viaje dentro de onride.html en TV, ordenador, tablet y móvil
```
`?sinmevi=1&sinveh=1` quitan a Mevi y la moto.

## Menú de las gafas y silencio (v43.2)
Con el simulador de gafas IWER (`npm i iwer` en una carpeta aparte; su ruta en la variable `IWER`, por defecto `/tmp/iw/node_modules`):
```
node fuentes/onride-cybertrip/gafas.mjs /tmp/menu.png es     # captura del menú de las gafas (tarjetas)
node fuentes/onride-cybertrip/silencio.mjs                   # oculta la pestaña, quita las gafas y sale: no debe quedar nada sonando
```
