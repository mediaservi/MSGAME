#!/usr/bin/env bash
# ejecutar_local.sh — canalizacion local en el Mac Studio (M2 Max): escena -> GLB -> optimizar -> capturas -> regresion.
# NO VERIFICADO EN EL MAC: se escribio y probo en la nube (sintaxis + montar_escena.py con bpy de la nube). Rutas marcadas "POR CONFIRMAR".
# Uso:   bash ejecutar_local.sh <guion.py|escena.json> <directorio_salida>
#   - si es .py:   python3/blender ejecuta el guion con <directorio_salida> como argumento
#   - si es .json: lo monta montar_escena.py (misma carpeta) y exporta <dir>/escena.glb
# Solo imprime errores si falla (todo lo demas va a <dir>/log.txt). Codigo de salida != 0 si algo falla.
set -u
ENTRADA="${1:-}"; DIR="${2:-}"
[ -n "$ENTRADA" ] && [ -n "$DIR" ] || { echo "Uso: bash ejecutar_local.sh <guion.py|escena.json> <dir_salida>"; exit 2; }

# ---- VARIABLES (POR CONFIRMAR en el Mac; cambialas aqui, no inventes rutas en otro sitio) ----
RAIZ_REPO="${RAIZ_REPO:-$HOME/msgame}"                                    # POR CONFIRMAR: donde esta clonado msgame
BLENDER="${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}"    # POR CONFIRMAR: ruta de Blender nativo (usa Metal)
USAR_BLENDER="${USAR_BLENDER:-1}"                                         # 1 = blender -b -P (Metal nativo) ; 0 = python3 con modulo bpy
FOTO_CJS="${FOTO_CJS:-$RAIZ_REPO/fuentes/onride-holidayworld/foto.cjs}"  # existe en el repo; POR CONFIRMAR cual usar por viaje
MEDIDA_CJS="${MEDIDA_CJS:-$RAIZ_REPO/fuentes/medida-gafas.cjs}"          # POR CONFIRMAR: NO esta en el repo; si no existe se avisa y se omite
CAPTURAS="${CAPTURAS:-}"                                                  # expresiones de foto.cjs separadas por ';;' (vacio = omitir capturas)
CAPTURA_QUERY="${CAPTURA_QUERY:-}"                                        # query de foto.cjs (requiere servidor local en :8377, ver foto.cjs)
AQUI="$(cd "$(dirname "$0")" && pwd)"
# ---------------------------------------------------------------------------------------------

mkdir -p "$DIR" || exit 1; DIR="$(cd "$DIR" && pwd)"; LOG="$DIR/log.txt"; : > "$LOG"; fallos=0
paso() { echo "== $*" >> "$LOG"; }
falla() { echo "ERROR [$1]: $2 (detalle completo en $LOG)"; { grep -E '✗|Error|ERROR|Traceback' "$LOG" | tail -n 25; } || tail -n 15 "$LOG"; fallos=$((fallos+1)); }

# a) escena -> GLB
GLB="$DIR/escena.glb"
case "$ENTRADA" in
  *.json) SCRIPT="$AQUI/montar_escena.py"; ARGS=("$ENTRADA" "$GLB");;
  *.py)   SCRIPT="$ENTRADA";               ARGS=("$DIR");;
  *) echo "ERROR: la entrada debe ser .py o .json"; exit 2;;
esac
paso "a) montar escena: $SCRIPT"
if [ "$USAR_BLENDER" = "1" ]; then
  [ -x "$BLENDER" ] || { echo "ERROR: no encuentro Blender en $BLENDER (POR CONFIRMAR). Exporta BLENDER=... o USAR_BLENDER=0"; exit 1; }
  "$BLENDER" -b -P "$SCRIPT" -- "${ARGS[@]}" >> "$LOG" 2>&1 || falla montar "Blender devolvio error"
else
  python3 "$SCRIPT" "${ARGS[@]}" >> "$LOG" 2>&1 || falla montar "python3/bpy devolvio error"
fi
[ -f "$GLB" ] || { [ "${ENTRADA##*.}" = "py" ] && GLB="$(ls -t "$DIR"/*.glb 2>/dev/null | head -1)"; }
[ -n "${GLB:-}" ] && [ -f "$GLB" ] || falla glb "no se genero ningun .glb en $DIR"

# b) optimizar (meshopt; posiciones a 16 bits y color 12 bits; KTX2 solo si hay texturas y existe toktx)
if [ -n "${GLB:-}" ] && [ -f "$GLB" ]; then
  OPT="${GLB%.glb}.opt.glb"; paso "b) gltf-transform meshopt"
  npx --yes @gltf-transform/cli meshopt "$GLB" "$OPT" --level medium --quantize-position 16 --quantize-color 12 >> "$LOG" 2>&1 || falla optimizar "gltf-transform meshopt"
  if command -v toktx >/dev/null 2>&1; then
    npx --yes @gltf-transform/cli etc1s "$OPT" "$OPT" >> "$LOG" 2>&1 || falla ktx2 "gltf-transform etc1s (KTX2)"
  else echo "aviso: toktx no instalado, texturas sin KTX2 (brew install ktx-software)" >> "$LOG"; fi
  npx --yes @gltf-transform/cli inspect "$OPT" >> "$LOG" 2>&1 || true
fi

# c) capturas y medida de gafas
if [ -n "$CAPTURAS" ]; then
  [ -f "$FOTO_CJS" ] && { paso "c) foto.cjs"; (cd "$RAIZ_REPO" && node "$FOTO_CJS" "$DIR/captura.jpg" "$CAPTURAS" "$CAPTURA_QUERY") >> "$LOG" 2>&1 || falla foto "foto.cjs"; } || falla foto "no existe $FOTO_CJS (POR CONFIRMAR)"
fi
if [ -f "$MEDIDA_CJS" ]; then paso "c) medida-gafas.cjs (<=150 llamadas / <=500k triangulos)"; (cd "$RAIZ_REPO" && node "$MEDIDA_CJS" "$DIR") >> "$LOG" 2>&1 || falla medida "medida-gafas.cjs"
else echo "aviso: no existe $MEDIDA_CJS; medida de gafas OMITIDA (montar_escena.py ya comprueba el presupuesto de su propia escena)"; fi

# d) regresion de instrucciones de Josep (488 reglas) y puerta previa a publicar: solo se muestran errores
if [ -d "$RAIZ_REPO/fuentes/regresion" ]; then
  paso "d) regresion.mjs"; (cd "$RAIZ_REPO" && node fuentes/regresion/regresion.mjs "$RAIZ_REPO") >> "$LOG" 2>&1 || falla regresion "regresion.mjs (reglas incumplidas)"
  paso "d) antes-de-publicar.sh"; (cd "$RAIZ_REPO" && bash fuentes/regresion/antes-de-publicar.sh) >> "$LOG" 2>&1 || falla puerta "antes-de-publicar.sh (puerta cerrada)"
else falla regresion "no existe $RAIZ_REPO/fuentes/regresion (POR CONFIRMAR RAIZ_REPO)"; fi

[ $fallos -eq 0 ] && { echo "OK sin errores. GLB: ${GLB:-?}  (log: $LOG)"; exit 0; } || exit 1
