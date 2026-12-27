# Canalización local (Mac Studio) — NO verificada en el Mac
- `ejecutar_local.sh <guion.py|escena.json> <dir>`: monta escena (Blender nativo/Metal o módulo bpy) → GLB → `gltf-transform meshopt` (posición 16 bits) → capturas `foto.cjs` → `medida-gafas.cjs` → `regresion.mjs` → `antes-de-publicar.sh`. Solo imprime errores; log en `<dir>/log.txt`.
- `montar_escena.py` + `escena_base.json`: la IA solo escribe el JSON (objetos, luces, cámara); el script comprueba ≤150 mallas y ≤500k triángulos.
- Rutas por confirmar (variables al inicio del .sh): `RAIZ_REPO`, `BLENDER`, `MEDIDA_CJS`. `medida-gafas.cjs` NO existe en este repo: se omite con aviso.
- Probado en la nube (Linux, bpy 5.3.1 CPU): montar_escena.py → GLB 55 KB → meshopt 21 KB; regresion.mjs y antes-de-publicar.sh se ejecutan. No probado: Blender/Metal del Mac, KTX2 (toktx), foto.cjs.
