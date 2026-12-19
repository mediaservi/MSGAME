#!/bin/sh
# Rehace las texturas de los nueve decorados: sh herr/todos.sh <carpeta con los Ref_Limpia_*.jpg>
d=$(dirname "$0"); R=${1:?carpeta de imágenes}
for p in "hk 01_Hong_Kong" "syd 03_Sidney" "tok 04_Tokio" "dub 05_Dubai" "lon 06_Londres" "rio 07_Rio_Janeiro" "nyc 08_Nueva_York" "mad 09_Madrid_Puerta_del_Sol" "bcn 10_Barcelona_Montjuic"; do
  set -- $p; python3 "$d/decorado.py" "$1" "$R/Ref_Limpia_$2.jpg" || exit 1
done
