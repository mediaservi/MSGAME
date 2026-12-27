#!/usr/bin/env bash
# Hoja comparada lado a lado: clip actual (juegos/demo, a 1, 3 y 6 s) | juego ahora (grabar.mjs --audit).
# Uso, desde la raíz: tools/clips/hoja.sh <dir de grabar.mjs> <salida.jpg> clave...
D="$1"; O="$2"; shift 2; T=$(mktemp -d)
for k in "$@"; do
  for s in 1 3 6; do ffmpeg -loglevel error -y -ss $s -i juegos/demo/$k.mp4 -frames:v 1 -vf "scale=240:180" $T/$k-o$s.png; done
  n=0; for f in 020 060 120; do n=$((n+1)); ffmpeg -loglevel error -y -i $D/$k/$f.png -vf "scale=240:180" $T/$k-n$n.png; done
  ffmpeg -loglevel error -y -i $T/$k-o1.png -i $T/$k-o3.png -i $T/$k-o6.png -i $T/$k-n1.png -i $T/$k-n2.png -i $T/$k-n3.png -filter_complex "[0][1][2]hstack=3[a];[3][4][5]hstack=3[b];[a]pad=iw+16:ih[a2];[a2][b]hstack" $T/$k-row.png
done
ARGS=(); for k in "$@"; do ARGS+=(-i $T/$k-row.png); done
ffmpeg -loglevel error -y "${ARGS[@]}" -filter_complex "vstack=inputs=$#" -q:v 3 "$O"
