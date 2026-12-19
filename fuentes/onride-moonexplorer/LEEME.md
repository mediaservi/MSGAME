# MOON EXPLORER · fuentes

Viaje de OnRide en tres actos: cañón de feria en blanco y negro e hipervelocidad con gags (acto 1), alunizaje y primer paso (acto 2) y paseo libre por la base lunar con propulsor, todoterreno y tres tareas sin «game over» (acto 3). Todo el arte sale de un único guion de Blender; no hay modelos de terceros.

## Qué hay aquí

| Archivo | Para qué |
|---|---|
| `moon_explorer.py` | Guion de Blender (bpy 4.2+/5.x). Monta la escena en cuatro colecciones (`01_Terreno_Y_Cielo`, `02_Aterrizaje_Y_Base`, `03_Camaras_Y_POV`, `04_Bloque_Viaje_Y_Rutas`) y exporta `exterior.glb`, `interior.glb`, `viaje.glb` y `modelos.json`. Se puede relanzar: limpia lo suyo antes de crear. |
| `me_util.py`, `me_texturas.py` | Utilidades de malla y texturas generadas (sin archivos externos). |
| `me_modulo.py`, `me_base.py`, `me_interior.py`, `me_rover.py`, `me_viaje.py`, `me_camaras.py` | Cada parte de la escena. |
| `terreno.py` | Mapa de alturas lunar en tres niveles y sombras de horizonte (numpy, scipy, Pillow) → `packs/onride/moonexplorer/terreno/`. |
| `comprime.mjs` | Aligera los GLB (texturas a WebP y mallas con meshopt). Las posiciones y los colores de vértice no se cuantizan: el código los lee. |
| `voces/gen_voces.py`, `voces/textos.json` | Voces de Mevi con Azure Speech (nivel de pago). La clave nunca va en el repositorio. |
| `foto.cjs`, `_pv.html` | Capturas del viaje suelto con Chromium (WebGL por software). |
| `prueba_real.cjs` | Prueba dentro de la página real de OnRide: tarjeta, carga, teclado, pausa, «otra vez» y salir. |

## Regenerar

```sh
python3 terreno.py ../../packs/onride/moonexplorer/terreno
python3 moon_explorer.py /tmp/me            # con el módulo bpy instalado, o dentro de Blender
node comprime.mjs /tmp/me/exterior.glb ../../packs/onride/moonexplorer/modelos/exterior.glb   # igual con interior y viaje
cp /tmp/me/modelos.json ../../packs/onride/moonexplorer/modelos/
```

`comprime.mjs` necesita `@gltf-transform/core`, `@gltf-transform/extensions`, `@gltf-transform/functions`, `meshoptimizer` y `sharp` (npm).

## Probar

```sh
node prueba_real.cjs /tmp/cap guion.json    # guion: [{n, t, espera, teclas, ms, js, clic}]
node foto.cjs /tmp/cap '[{"n":"w","foto":[100,0,0,75,0.5],"espera":2500},{"n":"luna","foto":[98,0,0,75,0.5]}]'
```

Entradas de `foto.cjs`: `foto:[t, giro, cabeceo, campo, dt]`, `sim:[t, giro, cabeceo, campo]` (deja que el guía automático haga el paseo hasta el segundo `t`), `pose:[x, z, rumbo, cabeceo, campo, alto]` y `js`.

## Código del juego

`borradores/onride-moonexplorer.js` (núcleo), `-luna.js` (terreno, cielo, Tierra), `-base.js` (modelos), `-viaje.js` (actos 1 y 2, textos ES/EN/CA, casco, Mevi), `-paseo.js` (acto 3) y `-sonido.js` (música y efectos generados, voces).

Convenios: metros; x = este, y = arriba, z = sur; el origen es el punto de alunizaje. El plano de la base (`modelos.json`) va en coordenadas propias: x del mundo = x, z del mundo = −178 − y.

Presupuesto en gafas: 150 llamadas de dibujo y 500 000 triángulos. Confort: sin balanceo, giro a saltos de 30°, viñeta al moverse y casco con luces solo en las esquinas.

## Licencias

Texturas de la Tierra: Solar System Scope (CC BY 4.0, modificadas). Modelos y materiales escaneados de Poly Haven y ambientCG (CC0). La feria del acto 1 son seis láminas en grabado generadas con Gemini por encargo (packs/onride/moonexplorer/feria/), montadas como teatro de papel en `borradores/onride-moonexplorer-viaje.js`. El resto es original (GPL-3.0, como el resto del proyecto). Detalle en `packs/onride/moonexplorer/CREDITOS.md`.

## Modelos y materiales libres (carpeta `cc0/`, no va en el repositorio: 76 MB)

Se bajan de Poly Haven y ambientCG (dominio público, CC0) y se dejan en `cc0/<nombre>/`. Sin ellos el guion usa las formas propias de reserva. Lista usada:

- MetalPlates001
- MetalPlates005
- MetalPlates015A
- Plastic013A
- modelos

## Recorte del 19-12 (tras la tercera revisión)

- La feria ya no se modela: `me_viaje.py` solo deja el tubo del cañón con su ánima. Lo de fuera son láminas pintadas.
- El interior de la base no se carga ni se publica (`me_interior.py` queda en fuentes por si se retoma). Las tareas del paseo están fuera: panel solar, armario de la batería y consola de riego junto al invernadero; se acaba en el mirador de la Tierra.

## Cabina y vecinos pintados (19-12, tras la cuarta revisión)

- Por dentro, la cápsula es un cuarto de seis láminas pintadas alrededor de los ojos (`packs/.../cabina/`), con los cristales recortados; la cápsula modelada solo se ve por fuera, posada en la Luna. Montaje en `onride-moonexplorer-viaje.js` (PIN, `pared`, `dentro`).
- Los vecinos del acto 2 son láminas que miran siempre a quien viaja (`packs/.../gags/`, `gagL` y `GAGS`); `me_viaje.py` ya no los modela. Las dos visitas del final del paseo son las mismas láminas.
- Las láminas llegan como imágenes con verde croma; se recortan con el guion `lam2.py` (clave G − max(R, B), sin derrame en el borde) y se guardan en WebP.
