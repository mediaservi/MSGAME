# OnRide · CYBERTRIP — créditos de los modelos

| Archivo (`modelos/`) | Qué es | Autor | Licencia | Origen |
|---|---|---|---|---|
| `androide.glb`, `androide_lod.glb`, `androide_*.jpg` | Androide articulado (once piezas) | MEDIASERVI | GPL-3.0 (como la app) | Propio: `fuentes/onride-cybertrip/modelos/modelos.py` |
| `aerocoche.glb`, `aerocoche_lod.glb`, `aerocoche_*.jpg` | Coche volador | MEDIASERVI | GPL-3.0 (como la app) | Propio: `fuentes/onride-cybertrip/modelos/modelos.py` |
| `tiburon.glb` | Tiburón con esqueleto y animación de nado | Babylon.js (Microsoft) | CC BY 4.0 | github.com/BabylonJS/Assets · `meshes/shark.glb` |
| `gaviota.glb` | Gaviota con auriculares | Babylon.js (Microsoft) | CC BY 4.0 | github.com/BabylonJS/Assets · `meshes/seagulf.glb` |
| `pez.glb` | Barramundi | Smithsonian / Khronos glTF Sample Assets | CC0 1.0 | github.com/KhronosGroup/glTF-Sample-Assets · `BarramundiFish` |
| `gente-1.glb` … `gente-5.glb` | Público del club y de la plaza: la familia de MSGAME (`juegos/diana/fam-1…5.glb`), aligerada a 7 000 triángulos | MEDIASERVI | Propios (como en DIANA) | `fuentes/onride-cybertrip/modelos/gente.mjs` |
| `gente-clips.glb` | Animaciones (baila, aplaude, feliz, saluda, emoción) sacadas de Mevi (`packs/comun/mevi/mevi.glb`), sin malla | MEDIASERVI; esqueleto y movimientos de Mixamo (Adobe) | Uso dentro de la app; no se redistribuyen sueltas | `fuentes/onride-cybertrip/modelos/gente.mjs` |
| (no está en esta carpeta) `packs/racer/corredora.glb` y `anim.glb` | La corredora de MSGAME que corre por la calle del taller: Universal Base Characters (Superhero Female, peinado Hair_Buns) y Universal Animation Library («Sprint_Loop») | Quaternius | CC0 1.0 | https://quaternius.itch.io/universal-base-characters · https://quaternius.itch.io/universal-animation-library |

Cambios sobre los originales: texturas pasadas a JPEG y reducidas, animaciones sin usar quitadas, mallas simplificadas (`fuentes/onride-cybertrip/modelos/opt.mjs` y `lod.mjs`).
Las texturas de los modelos propios se hornean con materiales por código; no llevan imágenes de terceros.
Música y efectos: `packs/onride/CREDITOS-MUSICA.md`.
Son propios y se pintan en el propio código (sin imágenes de terceros): los rótulos y escaparates de los comercios, las fachadas y las piezas de azotea. Los nombres de los comercios son inventados para esta ciudad.
