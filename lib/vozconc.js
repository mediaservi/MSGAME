/* MSGAME · TV SHOW · voz de Mevi para LETRA A LETRA, LA CLAVE y EL GRAN SHOW (v52.15)
   Cada frase se busca por huella (la misma que VERDAD O MENTIRA) en packs/concursos/voz/<idioma>.json y suena packs/concursos/voz/<idioma>/<huella>.mp3.
   Sin audio de Mevi no suena nada (nunca la voz del navegador). Una frase puede ir en trozos que se encadenan. */
(function () {
  var V = '52.15', IDX = {}, LISTA = null, AU = null, TOK = 0;
  function huella(t) { var h = 0x811c9dc5; for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); h ^= c & 255; h = Math.imul(h, 0x01000193) >>> 0; h ^= c >> 8; h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  function carga(l) { if (IDX[l] !== undefined) return; IDX[l] = null; fetch('../packs/concursos/voz/' + l + '.json?v=' + V).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { IDX[l] = j || {}; }).catch(function () { IDX[l] = {}; }); }
  function calla() { TOK++; try { if (AU) { AU.pause(); AU = null; } } catch (e) {} }
  /* di(lg, trozo | [trozos]) · true si había audio de Mevi para todos los trozos */
  function di(l, t) {
    calla(); carga(l); var m = IDX[l], L = (Array.isArray(t) ? t : [t]).filter(Boolean).map(function (x) { return String(x).trim(); }).filter(Boolean);
    if (!m || !L.length) return false;
    var H = L.map(huella); if (H.some(function (h) { return !m[h]; })) return false;
    var mi = ++TOK, i = 0;
    (function sig() { if (mi !== TOK || i >= H.length) return; var a = new Audio('../packs/concursos/voz/' + l + '/' + H[i++] + '.mp3?v=' + V); a.volume = .95; AU = a; a.onended = sig; a.onerror = sig; a.play().catch(function () {}); })();
    return true;
  }
  window.MVOZ = { di: di, calla: calla, huella: huella, carga: carga, activo: function () { return !!(AU && !AU.paused); } };
  ['es', 'en', 'ca'].forEach(carga);
})();
