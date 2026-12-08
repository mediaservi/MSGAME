# Robot riggeado (a3D-robot-rig / -lite)

`rig.py` (Blender 5.x por `pip install bpy`) copia el esqueleto de 22 huesos de `a3D-aldeano-rig.glb`, coloca cada articulación en su sitio del robot (medidas en su vista frontal, T-pose) sin cambiar la orientación de los huesos, y pesa cada pieza al hueso más cercano (la cabeza entera a `Head`, las herramientas del cinturón a `Hips`, mezcla suave solo en las juntas).

1. Descomprimir antes (Blender no lee meshopt): `npx gltf-transform copy packs/modelos/a3D-robot.glb robot.glb` y lo mismo con `a3D-aldeano-rig.glb` → `aldeano.glb`.
2. `python3 rig.py -- robot-rig.glb`
3. Completo: `gltf-transform resize --width 1024` → `webp --quality 85` → `meshopt`. Ligero: `simplify --ratio 0.3 --error 0.002` → `resize 512` → `webp 80` → `meshopt`.

Las animaciones se aplican por nombre de hueso (como `clipsMix` de wonderwalk.html): las 23 de Mevi (`packs/comun/mevi/mevi.glb`) y las 12 de `packs/wonderwalk/mixamo-clips.glb`. Con los brazos arriba (Cheering) las manos rozan la cabeza, que es muy grande.
