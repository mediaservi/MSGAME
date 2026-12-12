# OnRide · CYBERTRIP — cómo está hecho

La ciudad se genera por código al abrir el viaje (≈ 0,2 s de montaje). Aparte llegan la moto (`packs/onride/vehiculos/cybertrip/`), la música y, desde la v44.1, los modelos de `packs/onride/cybertrip/modelos/` (2,6 MB): si no cargan, quedan los robots, coches y peces sencillos.

| Archivo | Qué es |
|---|---|
| `borradores/onride-cybertrip.js` | Todo el viaje: recorrido, ciudad, interiores, rótulos, estación, vida, efectos, sonido sintetizado y reloj. |
| `packs/onride/cybertrip/modelos/` | Androide y aerocoche propios (con versión ligera `_lod`), tiburón, pez y gaviota libres. Créditos en `packs/onride/cybertrip/CREDITOS.md`. |
| `packs/onride/cybertrip/musica/` | Entrada, tema, final, efectos y `musica.json` (motor: `borradores/onride-musica.js`). |
| `modelos/modelos.py`, `opt.mjs`, `lod.mjs`, `gente.mjs` | Cómo se hacen los modelos (ver abajo). |
| `musica.py`, `marcas.mjs` | Tiempos de la música y los efectos. |
| `_pv.html`, `foto.mjs`, `aerea.mjs`, `tris.mjs`, `galibo.mjs`, `flujo.mjs` | Banco de pruebas (ver abajo). |

## Recorrido (v44.1)
- Tabla `RUTA` (x, altura de los ojos, z) con etiquetas `KP`: est, puerta, boca, pica, avenida, media, club, clubFin, plaza, orbita, plazaFin, bloque, mercado, taller, giro, portal, salida, bahia, salto, helice, media2, cima, freno.
- Velocidades por etiqueta en `VEL`. Con ellas el circuito mide 3044 m y dura 196,7 s. Dos lanzamientos: el de la estación y el de la salida del club.
- Todo se coloca «en la etiqueta»: `R.sK('plaza+20')` (metros), `R.tK('portal')` (segundo), `R.en(s, lateral, altura)` (punto junto a la vía; lateral + = derecha).
- Segundos de referencia: lanzamiento 15,6 · cima 26,6 · avenida 36 · club 43,2–51,6 (relanzamiento 53,5) · plaza 59 (dos vueltas hasta 81) · megabloque 82,6–85,8 · mercado 88 · taller 98,5 · portal 120 · salida 127 · bahía 128 (salto 136) · hélice 146 · cima 176 · freno 186.

## Edificios que se atraviesan
- `CLUB` y `BLOQ` (con el patio `PAT`) son huecos en la cuadrícula. Por fuera son cajas de la ciudad (`edificio(..., { sin: 1 })`: paredes delgadas, dintel y cubierta); por dentro llevan paredes, suelo y techo propios (`mMuro`) metidos 15 cm.
- El contenido de cada uno cuelga de un grupo (`GK`, `GB`) que solo se pinta en su tramo (`zona(objeto, desde, hasta)`).
- Nada del interior se acerca a menos de 3,4 m del eje de la vía.

## Modelos y vida
- `mPBR`: sombreado propio para modelos con textura (color, ORM, luces propias), con las dos luces de neón de la ciudad, reflejo de un entorno pintado por código, niebla y esqueleto. Las texturas van sin conversión sRGB.
- Androides: once piezas rígidas, cada una en su malla instanciada. `androide(x, y, z, giro, pose, { e, c, gira, mira, holo })` los apunta en `AND`; cada fotograma se resuelven solo los próximos (6 con todo el detalle, 46 en versión ligera). Poses en `POSE` (quieto, saluda, baila ×4, fiesta, dj, barra, sentado, camina, apoya, juega, aplaude). `robot()` sigue existiendo: crea el robot sencillo y su androide.
- Tráfico: cajas a lo lejos; los 40 coches más próximos se pintan como aerocoches.
- Tiburón: dos copias con su animación; saltan donde hay agua a los dos lados de la vía. Peces: banco instanciado con coleteo en el sombreado. Gaviotas: en postes junto a la vía; las bandadas que vuelan son de código.
- Efectos a tu paso: bloque «efectos a tu paso» (`una(clave, s, s0, f)` dispara una vez al cruzar el metro `s0`).

### Rehacer los modelos
```
pip install bpy                                   # Blender como módulo
python3 fuentes/onride-cybertrip/modelos/modelos.py androide 1024     # o aerocoche; «prev» = solo vista previa. Usa lib.py de fuentes/onride-vehiculos (CT_LIB = su carpeta)
npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
node fuentes/onride-cybertrip/modelos/opt.mjs entrada.glb salida.glb 512 nado 80   # modelos libres: JPEG y solo la animación que se usa
node fuentes/onride-cybertrip/modelos/lod.mjs      # versiones ligeras (_lod)
node fuentes/onride-cybertrip/modelos/gente.mjs    # público (gente-1…5.glb, 7k triángulos) y sus animaciones (gente-clips.glb) a partir de la familia de DIANA y de Mevi; necesita también sharp
```

## Ciudad: edificios, comercios y corredora
- **Formas**: en el bucle de lotes, un azar aparte (`rn2`) decide torre redonda (`cil`, malla de cilindro con el mismo sombreado y `#define CIL`), torre escalonada en dos o tres cuerpos o la caja de antes. Para no mover el resto de la ciudad, la caja original se sigue «construyendo» en mudo (`mudo = true`: gasta el mismo azar y no se añade).
- **Fachadas**: `FS_EDI` elige una de 5 familias de material por edificio (`mt`): vidrio oscuro, hormigón con pilastras, bronce con antepechos, muro cortina azulado y ladrillo con ventanal partido.
- **Comercios** (bloque «comercios»): tabla `TIENDAS` (nombre, oficio, dos colores de `NEON`). `HT` pinta dos hojas de 2048: rótulos (32 de 1024 × 128, 5 estilos) y escaparates (32 de 512 × 256; un pintor por oficio en `P`). Los edificios con calle a menos de 100 m de la vía llevan `tda = 1`: su planta baja se pinta lisa y encima van los frentes (`FRE`), con toldo, visera, marco de luz o cajón según la tienda. Para añadir una tienda: una fila en `TIENDAS` (hay sitio para 32) y, si el oficio es nuevo, su pintor.
- **Relieve y azoteas**: cajas con color por pieza (`CAJ` mate, `LUC` de luz) para marquesinas, pilastras, aletas, balcones y cornisas; piezas de azotea (`TAN` depósitos, `CLI` climatización, `ANT` antenas, `PIR` remates, `HEL` helipuertos, `DUC` conductos) y vallas.
- **Por tramos**: todo ese detalle se reparte con `porTramo(lista, radio, constructor)` en tramos de 300 m de vía y solo se dibuja el tramo en el que vas (`TRAMOS`, `tramoAct`); dentro del club no se dibuja.
- **Corredora**: `COR` (carril `lat`, velocidad `v`, salida `z0`): corre por la acera derecha de la calle del taller desde que entras (`R.tK('taller')`). La ropa se pinta por huesos con dos atributos (`aTraje`, `aZapa`), igual que en el juego.
- **Mevi en el sidecar**: `BUT` (altura y fondo de la butaca) y `quitaAlza()` (borra de la malla de la moto el cojín suelto de delante). Si la moto cambia y el cojín no aparece, Mevi vuelve a los anclajes del modelo.

## Reglas
- Circuito cerrado: la última muestra es la primera (la terminal). Vía a 1,25 m bajo los ojos, raíles a ±0,55 m.
- Nada cruza ni toca la vía: los coches van por carriles apartados y el dragón, los drones y los peces pasan por encima del gálibo (±1,2 m de ancho, 2,25 m sobre el raíl).
- Los sombreados escriben el color ya listo para pantalla; por eso las texturas de lienzo van sin conversión sRGB.
- Dentro del túnel del ciberespacio la ciudad (`CIU`) se oculta y se enseña `CIB`.
- ES2018, sin encadenamiento opcional.

## Música y efectos
`packs/onride/cybertrip/musica/musica.json` lleva `"manual": true`: lo escribe `python3 fuentes/onride-cybertrip/musica.py` (no `monta.py`). Los segundos salen de `node fuentes/onride-cybertrip/marcas.mjs` (saltos del tiburón, puertas del club y del megabloque…). Si cambian `RUTA` o `VEL`, volver a ponerlos en `musica.py`.
Efectos de la biblioteca común (`packs/comun/fx`) pasados a AAC: portal, gentío, chapuzón, láser, ooh, pop. Lo que falta por grabar está pedido en el Buzón FX (casillas `cyber.*`).

## Pruebas
Desde la raíz del repositorio, con Playwright y Chromium:
```
cp fuentes/onride-cybertrip/_pv.html borradores/_pv_ct.html     # no subirlo
node fuentes/onride-cybertrip/foto.mjs /tmp/fotos 1280x720 "47,0,0,80,2;96,-40,5,80,2"   # segundo, giro, cabeceo, campo, segundos de simulación previa
node fuentes/onride-cybertrip/galibo.mjs          # recorre el viaje lanzando rayos por el hueco de la moto; solo deben salir los dos discos del portal
node fuentes/onride-cybertrip/flujo.mjs /tmp/flujo  # el viaje dentro de onride.html en TV, ordenador, tablet y móvil
node fuentes/onride-cybertrip/aerea.mjs /tmp/aire "130,-150,260,520,-150,0,180,60"   # vista aérea: segundo, cámara x y z, mira a x y z, campo
node fuentes/onride-cybertrip/tris.mjs 47 84 134   # triángulos a la vista en esos segundos y qué mallas pesan más
```
`?sinmevi=1&sinveh=1` quitan a Mevi y la moto.

## Menú de las gafas y silencio (v43.2)
Con el simulador de gafas IWER (`npm i iwer` en una carpeta aparte; su ruta en la variable `IWER`, por defecto `/tmp/iw/node_modules`):
```
node fuentes/onride-cybertrip/gafas.mjs /tmp/menu.png es     # captura del menú de las gafas (tarjetas)
node fuentes/onride-cybertrip/silencio.mjs                   # oculta la pestaña, quita las gafas y sale: no debe quedar nada sonando
```
