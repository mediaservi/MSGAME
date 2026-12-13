#!/usr/bin/env bash
# Puerta previa a publicar en main (MSGAME). Uso, desde la raíz del repo con el árbol que se va a publicar:
#   bash fuentes/regresion/antes-de-publicar.sh
# 1) regresión de las instrucciones de Josep (reglas*.json)  2) lo que se publica contiene todo origin/main (sin pérdidas por fusión)
# 3) la versión sube respecto a la de main servida.  Sale con código 1 si algo bloquea. No empuja nada.
set -u
RAIZ="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$RAIZ"; fallo=0
echo "== 1/3 Regresión de instrucciones de Josep"; node fuentes/regresion/regresion.mjs "$RAIZ" || fallo=1
if git rev-parse --git-dir >/dev/null 2>&1; then
  git fetch -q origin main beta 2>/dev/null || echo "   (aviso: no pude hacer fetch; uso lo que haya en local)"
  echo "== 2/3 ¿Lo que se publica contiene todo lo que ya hay en origin/main?"
  if git rev-parse -q --verify origin/main >/dev/null; then
    if git merge-base --is-ancestor origin/main HEAD 2>/dev/null; then echo "   OK: HEAD desciende de origin/main"; else echo "   ✗ HEAD NO desciende de origin/main: publicar así puede perder cambios de otros hilos. Fusiona main antes (sin -X theirs)."; fallo=1; fi
    echo "== 3/3 ¿Sube la versión?"
    vm=$(git show origin/main:sw.js 2>/dev/null | grep -o -E "CACHE *= *'[^']*v[0-9]+\.[0-9]+'" | grep -o -E "[0-9]+\.[0-9]+'" | tr -d "'")
    vh=$(grep -o -E "CACHE *= *'[^']*v[0-9]+\.[0-9]+'" sw.js | grep -o -E "[0-9]+\.[0-9]+'" | tr -d "'")
    echo "   main v$vm · este árbol v$vh"
    if [ "$vm" = "$vh" ]; then echo "   △ misma versión que main (solo vale si no cambia el juego)"
    elif [ "$(printf '%s\n%s\n' "$vm" "$vh" | sort -V | tail -1)" = "$vh" ]; then echo "   OK: sube"
    else echo "   ✗ la versión baja respecto a main"; fallo=1; fi
  fi
fi
[ $fallo -eq 0 ] && echo "== PUERTA ABIERTA: puedes publicar" || echo "== PUERTA CERRADA: corrige lo marcado ✗ antes de publicar a main"
exit $fallo
