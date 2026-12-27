#!/usr/bin/env bash
# respaldar_binarios.sh — copia (rsync, SIN borrar nada) binarios del Mac al Drive de escritorio para que macOS los suba solo.
# NO EJECUTADO por Claude: se escribio sin acceso al Mac. Rutas de origen POR CONFIRMAR (editalas aqui arriba).
# Uso: bash respaldar_binarios.sh          (simulacion:  bash respaldar_binarios.sh --simular)
# Nota: lo que solo esta en la nube de Claude (/mnt/project-files) NO es visible desde el Mac y no lo copia este script.
set -u
SIM=""; [ "${1:-}" = "--simular" ] && SIM="--dry-run"
ORIGENES=(                                   # POR CONFIRMAR: ajusta/anade rutas reales
  "$HOME/Downloads/ONRIDE"
  "$HOME/Downloads/dinosky-modelos"
  "$HOME/Downloads/_nochevieja-material"
  "$HOME/msgame" "$HOME/avhub" "$HOME/screens" "$HOME/systems" "$HOME/adposter" "$HOME/vjshow" "$HOME/mediaservi"
)
DRIVE_RAIZ=$(ls -d "$HOME"/Library/CloudStorage/GoogleDrive-*/ 2>/dev/null | head -1)   # si hay varias cuentas, elige la de Josep
[ -n "$DRIVE_RAIZ" ] || { echo "ERROR: no encuentro ~/Library/CloudStorage/GoogleDrive-* (¿Drive de escritorio instalado y abierto?)"; exit 1; }
DESTINO="${DRIVE_RAIZ}Mi unidad/04 MEDIASERVI Y APPS/00 SISTEMA IA/RESPALDO_BINARIOS"   # POR CONFIRMAR el nombre de «Mi unidad» (puede ser «My Drive»)
[ -d "${DRIVE_RAIZ}Mi unidad" ] || { echo "ERROR: no existe ${DRIVE_RAIZ}Mi unidad (revisa el nombre: «My Drive»?)"; exit 1; }
mkdir -p "$DESTINO" || exit 1; fallos=0
for o in "${ORIGENES[@]}"; do
  if [ ! -e "$o" ]; then echo "AVISO: no existe $o (omitido)"; continue; fi
  n="$(basename "$o")"
  # sin --delete; repos: se excluye .git/node_modules para no subir ruido (el codigo ya esta en GitHub)
  rsync -a $SIM --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' "$o/" "$DESTINO/$n/" 2>>"$DESTINO/errores.txt" || { echo "ERROR copiando $o"; fallos=$((fallos+1)); }
done
echo "Destino: $DESTINO"; [ $fallos -eq 0 ] && echo "OK (sin errores). Drive subira los ficheros solo; vigila el icono de Drive." || { echo "$fallos origen(es) con error; ver $DESTINO/errores.txt"; exit 1; }
