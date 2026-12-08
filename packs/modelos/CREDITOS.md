# Modelos 3D propios (packs/modelos)

58 modelos generados para MSGAME con Meshy (plan de pago, uso comercial) a partir de ilustraciones propias de mediaservi.com.
Optimizados para web: mallas simplificadas (unos 25 000 triángulos los objetos y 50 000 los personajes), texturas 1024 px WebP, EXT_meshopt_compression y KHR_mesh_quantization.
Se cargan con GLTFLoader + MeshoptDecoder. Escala de origen: lado mayor de unas 1,9 unidades (se ajusta en cada juego).

- `a3D-mevi.glb`: Mevi, la mascota.
- `krazygolf-golfista.glb` (v36.3): el golfista de KRAZYGOLF (`a3D-golfer.glb`) riggeado con Mixamo (Adobe), esqueleto de 25 huesos sin dedos, con sus animaciones de Mixamo `putt`, `drive` y `chip`; meshopt y texturas webp.
- El resto: personajes y objetos de los cartuchos (inventario «Assets 3D»).

## Armas (v18.1)
Fusil de asalto «AssaultRifle_1» del **Ultimate Gun Pack** (julio de 2019) de **Quaternius** — licencia **CC0 1.0** (dominio público). Lo lleva en la mano el soldado de PUNTERÍA WARFRONT (`juegos/hit3d/soldado-anim.webp`).
- `a3D-robot-rig.glb` y `a3D-robot-lite.glb` (v47.4): el robot de Meshy (`a3D-robot.glb`) riggeado en MSGAME con el esqueleto común de 22 huesos `mixamorig` (el de Mevi, la familia y los `a3D-*-rig`), así le sirven las animaciones de Mevi y de `packs/wonderwalk/mixamo-clips.glb`. Pesos rígidos por pieza. Guion: `fuentes/onride-robot/rig.py`. El ligero, 15 k triángulos y textura de 512 px.
