# OnRide · MEVI SKY — cómo está hecho (v43.4)

Desde la v42.2 el viaje no usa vídeo: es un mundo 3D generado por código al abrirlo (`borradores/onride-mevisky.js`), sin recursos que preparar.

- **Recorrido:** la tabla `RUTA` (x, altura de los ojos, z), una curva cerrada que sale de la pista de la isla de Mevi y vuelve a ella. La duración es `CFG.dur` (198 s): la velocidad de crucero se ajusta sola para que el viaje dure eso, así la música (`packs/onride/mevisky/musica/musica.json`) no hay que tocarla.
- **Dónde va cada cosa:** casi todo se coloca «en el punto k» de `RUTA` con `R.sK(k)` (metros) y `R.tK(k)` (segundo), y `R.en(s, lateral, altura)`. Si se mueve un punto, lo suyo le sigue.
- **Vehículo:** `trike()` (origen = ojos; viajero a x = +0,27; Mevi a la izquierda). Si existe `ORMUNDOS.vehiculo(T, 'mevisky', { raiz, R })` y devuelve un modelo, lo sustituye (`CFG.vehiculo`).
- **Si va justo en las gafas:** bajar cúmulos (36), árboles (`planta`), la rejilla del mar (`NM`) u ovejas.
- **Ver un instante sin gafas:** copiar `_pv.html` a `borradores/`, servir el repositorio desde la raíz y, en la consola, `foto(segundo, giro, cabeceo, campo)`.

## v43.4 · decorado y vida (`borradores/onride-mevisky-vida.js`)

- Lo carga `onride-mevisky.js` al montar (mientras llega, el mundo no se enseña y el reloj no corre). Si falla, el viaje sale igual, sin árboles ni casas.
- Usa los modelos y texturas CC0 de `packs/onride/volcan/` (árbol, pachira, helecho, anturio, rocas, barril, caja; `madera_1`, `paja_1/_2`). `mat({ map, nor, recorte, viento… })` es un MeshStandard con el parche para el formato de esos KTX2.
- `obra()` junta piezas por material (yeso, madera, paja, piedra, pinta, cristal) con coordenadas de textura a escala real: así están hechas la casa (`casa(tp)`), el molino y las balas.
- Lo menudo (ovejas, conejos, hierba, flores, helechos, rocas) va en un grupo por isla (`gIsla`) que solo se dibuja a menos de 240 m; los árboles de detalle, a menos de 170 m.
- Ovejas: cuerpo y cabeza son mallas por instancias distintas; la cabeza gira en la nuca (`pasta` 1 = comiendo, 0 = levantada; a menos de 48 m te miran). Conejos: tandas de brincos alrededor de su sitio.
- Mevi sentada: `sientaM()` en `onride-mevisky.js` (usa `ORMUNDOS.sientaMevi` de onride-madmine.js) y construye la sillita, la barra y el arnés a la medida de sus huesos.
- Sonido: `sonido(raiz)` baja las grabaciones de `packs/comun/fx/` (`toca(nombre, volumen, lado, velocidad)`) y hace con ruido el quemador, el soplo, la rodadura, el molino y la cascada. Para cambiar un efecto hecho con ruido por una grabación: `carga('nombre', 'archivo')` y `toca` en su sitio.
- `_pv.html` necesita también `onride-vehiculos.js` y `onride-madmine.js` (ya van en la copia). `vista(t, x,y,z, hacia x,y,z, campo, dt)` mira desde fuera y `cab(...)` desde dentro de la cabina.
- Triángulos (sin recorte por cámara): media ≈ 0,54 M mirando al frente, máximo ≈ 0,66 M en la pista. Si va justo: `planta(CASA, 28…)`, `siembra(…)`, ovejas (`pone`) y `a.d < 42` (árboles de detalle).

## v46 · avioneta y conejitos de nube (`borradores/onride-mevisky-cielo.js`)
- Tercer archivo del viaje; lo carga `onride-mevisky.js` después del decorado (`ORMEVISKY_CIELO(ctx)` → `{ AV, CONEJOS, PILOTO, avanza, quita }`; `M.cielo()` lo devuelve en las pruebas).
- **Avioneta**: biplano hecho por código (una malla con color por vértice). Viene por la ruta en sentido contrario desde `sK(9.9)` (`sAvion`), a 7,6 m a la derecha y algo por debajo; lejos corre y cerca va despacio para que dé tiempo a ver el saludo. La piloto es `packs/racer/corredora.glb`: se le recogen las piernas, se le posan los brazos hueso a hueso (`apunta`), gira la cabeza hacia quien pasa y lleva gafas (medidas sobre la malla de los ojos), bufanda y cazadora pintada en el sombreado (`traje`).
- **Conejitos**: seis nubes de algodón (`NUBCON` en el archivo principal, donde antes estaban las jirafas) con 3 o 4 conejos de peluche: unos roen una zanahoria de gominola que se acorta y otros brincan en corro. Solo se dibujan a menos de 105 m.
- Pruebas: `cielo.mjs` + lista de tomas (misma página `_pv.html`).
- v46.3 (lote de la revisión del 08-12): mariposas (`gMar`, aleteo en el sombreado; tramos `tramosMariposa` y el par de la cabina `sMarC`), confeti al cruzar `sArco`, amigos de MEVILAND en `NUBAMI` (buho, brocoli, maestro: GLB con meshopt y `AnimationMixer`, visibles a < 85 m; su altura se mide con `boneTransform`, no con `Box3`), castillo con piedra por tres ejes y teja en los tejados (`tri` en `parche` de vida.js) y lana con velo de peluche (`peluche`). La gaviota de CYBERTRIP no tiene esqueleto: se quedan los pájaros propios, que sí aletean.

## v46.7 · ovejas que andan, conejos de peluche en el prado y árboles frondosos
- Ovejas (onride-mevisky-vida.js): el cuerpo, las 4 patas (origen en la cadera, `OV.PATAS`) y la cabeza son mallas por instancias aparte; `ovPon(o, baja, gira, reloj)` las coloca. Cada tanto dan unos pasos a otro pasto a menos de ~2,3 m de su sitio (`o.hx`, `o.hz`), con trote en diagonal; nunca hacia la pista.
- Conejos del prado: vida sigue llevando el movimiento y deja el estado en `o.st`; a menos de 62 m (`o.fino`) los dibuja onride-mevisky-cielo.js (`mueveGranja`) con el peluche de las nubes (cuerpo, cabeza y 2 orejas por instancias, `count` = los cercanos). De lejos queda el modelo sencillo.
- Árboles: `arbG(tipo, lod)` por código (tronco + copa de bolas con color por vértice), 2 portes × 2 detalles; ya no se cargan arbol_*/pachira_*.
- Triángulos tras el cambio: máximo 0,64 M, media 0,53 M.

## v47.6 · menos llamadas de dibujo (gafas)
- `lote(T, ref)` en onride-mevisky.js: `absorbe(grupo, {max})` deja las mallas del grupo como soportes (capa 31) y las dibuja por instancias juntando las que comparten geometría y tipo de material (el color va por instancia); `monta()` crea las mallas; `tic(pos)` cada fotograma. Lo usan globos y cometas (`LT`), la bandada (`LTB`, referencia `BANDA`) y los conejitos de nube (`LTC` en cielo.js, llega por `ctx.lote`). Para que algo se junte, tiene que COMPARTIR geometría (por eso `comun.gEnv/gAro/gQuem`).
- Nubes en celdas de 900 m (antes 420). Pompas ocultas si no hay ninguna. Patas de oveja con menos lados; conejos de peluche a < 44 m.
- Medido (prueba sin estación común, cada 4 s): llamadas mediana 132 y pico 186 (antes 235 / 403); triángulos mediana 527 k, pico 605 k.

## v48.0 · por debajo de 500 k triángulos
- Ovejas con dos niveles: a < 56 m la articulada; más lejos `Gl` (una pieza por material). Se dibujan solo las que tocan (`OV.ISL`: huecos compactos y `count`); poner escala 0 NO ahorra triángulos.
- Conejos de peluche a < 36 m y con menos lados; nubes de conejitos a < 82 m; nubes a > 240 m del recorrido con bola de detalle 1 y en un solo lote; mar de nubes 112×112; pájaros con menos lados; árboles de detalle cuando la isla queda a < 110 m.
- Medido (sin estación común): triángulos media 436 k, pico 510 k (antes 516 k / 603 k); llamadas mediana 130.
