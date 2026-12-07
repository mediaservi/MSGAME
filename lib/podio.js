/* MSGAME · clasificación común con empates (v36.0) · mediaservi.com · GPL-3.0
   La usan la consola (index.html) y los juegos de borradores/ para que todos los podios digan lo mismo:
   - el puesto es 1 + cuántos jugadores tienen más puntos: los empatados comparten puesto (1, 1, 3…);
   - si dos o más comparten el primer puesto con puntos, es «¡EMPATE!» y no hay un único ganador;
   - con todos a 0 no se anuncia ganador.
   Uso:
     const R = MSPODIO.resumen(lista, 'pts');   // o una función j => puntos
     R.L          → la lista ordenada; cada elemento con .puesto (1, 1, 3…)
     R.ganadores  → los del primer puesto, solo si tienen puntos
     R.empate     → true si hay más de un ganador
     R.nadie      → true si nadie ha puntuado
     R.corona(j)  → true si j merece corona (primer puesto con puntos)
     MSPODIO.t(lg, 'empate' | 'nadie' | 'ganador' | 'mvp')  → el texto en es / en / ca */
(function () {
  'use strict';
  const TX = {
    es: { empate: '¡EMPATE!', nadie: 'Nadie ha puntuado', ganador: '¡GANADOR!', ganadores: '¡GANADORES!', mvp: 'MVP' },
    en: { empate: "IT'S A TIE!", nadie: 'Nobody scored', ganador: 'WINNER!', ganadores: 'WINNERS!', mvp: 'MVP' },
    ca: { empate: 'EMPAT!', nadie: 'Ningú no ha puntuat', ganador: 'GUANYADOR!', ganadores: 'GUANYADORS!', mvp: 'MVP' }
  };
  const val = (k, j) => { const v = typeof k === 'function' ? k(j) : j[k || 'pts']; return isFinite(+v) ? +v : 0; };
  function puestos(lista, k) {
    const L = (lista || []).slice().sort((a, b) => val(k, b) - val(k, a));
    L.forEach(j => { const v = val(k, j); j.puesto = 1 + L.filter(q => val(k, q) > v).length; });
    return L;
  }
  function resumen(lista, k) {
    const L = puestos(lista, k), top = L.length ? val(k, L[0]) : 0, ganadores = top > 0 ? L.filter(j => j.puesto === 1) : [];
    return { L, ganadores, empate: ganadores.length > 1, nadie: top <= 0, top, corona: j => top > 0 && j && j.puesto === 1 };
  }
  const t = (lg, k) => { const l = String(lg || 'es').slice(0, 2).toLowerCase(); return (TX[l] || TX.es)[k] || TX.es[k] || k; };
  window.MSPODIO = { puestos, resumen, t, TX };
})();
