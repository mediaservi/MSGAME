# OnRide · HOLIDAY WORLD · cómo está hecho

- `borradores/onride-holidayworld.js`: el motor (recorrido `RUTA`, velocidades `VEL`, giros del caldero `GIRO`, ascensores y caídas `ALZA`, zonas, portales, luces, partículas, sonido).
- `borradores/onride-holidayworld-escenas.js`: el decorado y la vida de cada mundo. **Se genera** uniendo `escenas/*.js` con `une.sh` (ajustar las rutas): se edita por partes y se une.
- `pers.py` (Blender bpy): junta los personajes CC0 de KayKit en `personajes.glb` con las animaciones elegidas. `atrezo.py`: junta y aligera los modelos CC0 de Poly Haven en `atrezo-mansion.glb` y `atrezo-fiestas.glb`. Después: `gltf-transform resize --width 512 --height 512`, `webp` y `meshopt`.
- Texturas `tex/<nombre>_c.jpg` (1024) y `_n.jpg` (512): de Poly Haven a 2k, reducidas.
- Pruebas: copiar `_pv.html` a `borradores/`, servir el repositorio (`python3 -m http.server 8377`) y `node foto.cjs salida.jpg "foto('lago-6',0,0,80,3);;…" "sinmevi=1&solo=valentin"` (Playwright + swiftshader). `foto(segundo | 'etiqueta±metros', giro, cabeceo, campo, segundos de rodaje previos)`.
- Tamaño de las partículas: en metros. Opacas (último parámetro 1): copos, pétalos, monedas.

> **Aviso 13-12:** desde la v52.3 el archivo canónico de escenas es `borradores/onride-holidayworld-escenas.js` (se editó a mano en varias versiones); las partes de `escenas/` ya no coinciden con él, salvo `98-ascensor.js`. Editar el archivo unido y no regenerarlo con `une.sh`.
