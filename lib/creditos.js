/* MSGAME · títulos de crédito finales para los juegos incrustados (v23.6).
   MSCRED.muestra({ titulo, bloques: [[cabecera, [líneas…]], …], fin, color, color2, fuente, lado }) los hace subir despacio por una columna
   lateral que no recibe clics (no tapa los botones de volver a jugar o salir); MSCRED.quita() los retira. En pantallas estrechas no salen. */
(function () {
  let caja = null, an = null;
  const e = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function quita() { if (an) { try { an.cancel(); } catch (x) {} an = null; } if (caja) { caja.remove(); caja = null; } }
  function muestra(o) {
    quita(); if (innerWidth / innerHeight < 1.25) return;
    const col = o.color || '#ffd23f', col2 = o.color2 || '#fff4d2', fu = o.fuente || 'inherit', izq = o.lado === 'izq';
    caja = document.createElement('div'); caja.setAttribute('aria-hidden', 'true');
    caja.style.cssText = 'position:fixed;' + (izq ? 'left' : 'right') + ':1.5%;top:8%;bottom:8%;width:' + (o.ancho || 22) + '%;overflow:hidden;pointer-events:none;text-align:center;z-index:' + (o.z || 60) + ';-webkit-mask-image:linear-gradient(transparent,#000 16%,#000 84%,transparent);mask-image:linear-gradient(transparent,#000 16%,#000 84%,transparent)';
    const el = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;right:0;top:100%';
    const H = t => '<div style="margin:2.6vh 0 .6vh;font:400 1.9vh/1.15 ' + fu + ';letter-spacing:.08em;color:' + col + ';text-shadow:0 .2vh .4vh #000">' + e(t) + '</div>', P = t => '<div style="margin:.35vh 0;font:700 1.85vh/1.25 system-ui,sans-serif;color:' + col2 + ';text-shadow:0 .15vh .5vh #000">' + e(t) + '</div>';
    el.innerHTML = '<div style="font:400 4vh/1 ' + fu + ';color:' + col + ';text-shadow:0 .3vh .6vh #000;margin:0 0 1vh">' + e(o.titulo) + '</div>' + o.bloques.map(([h, L]) => H(h) + L.map(P).join('')).join('') + '<div style="margin:7vh 0 0;font:400 3.4vh/1 ' + fu + ';color:' + col + ';text-shadow:0 .3vh .6vh #000">' + e(o.fin || 'FIN') + '</div>';
    caja.appendChild(el); document.body.appendChild(caja);
    requestAnimationFrame(() => { if (!caja) return; const bh = caja.clientHeight, ih = el.scrollHeight, fin = el.lastElementChild, fh = fin ? fin.offsetHeight : 0, d = ih - fh / 2 + bh / 2; if (!bh || !el.animate) { el.style.transform = 'translateY(' + -d + 'px)'; return; } an = el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(' + -d + 'px)' }], { duration: d / (bh * .075) * 1000, easing: 'linear', fill: 'forwards', delay: 900 }); });
  }
  /* cabeceras comunes en es/en/ca y montaje de la ficha: MSCRED.ficha(lg, { titulo, puntos, con, refs: {es, en, ca}, modelos, ilus, musica, fx, voz: {es, en, ca}, fuentes, … }) */
  const CAB = { es: { pts: 'PUNTUACIÓN', con: 'CON', idea: 'UNA IDEA DE', cow: 'COWORKER', cowN: 'Diferentes IAs o Superinteligencias', ref: 'REFERENCIAS E INSPIRACIÓN', mod: 'MODELOS 3D', ilu: 'ILUSTRACIÓN Y ESCENAS', mus: 'MÚSICA', fx: 'EFECTOS DE SONIDO', voz: 'VOZ', fu: 'FUENTES', cart: 'UN CARTUCHO DE MSGAME', hecho: 'hecho con ♥ by mediaservi.com', fin: 'FIN' },
    en: { pts: 'SCORE', con: 'STARRING', idea: 'AN IDEA BY', cow: 'COWORKER', cowN: "Different AIs or Super Intelligences", ref: 'REFERENCES AND INSPIRATION', mod: '3D MODELS', ilu: 'ILLUSTRATION AND SCENES', mus: 'MUSIC', fx: 'SOUND EFFECTS', voz: 'VOICE', fu: 'FONTS', cart: 'AN MSGAME CARTRIDGE', hecho: 'made with ♥ by mediaservi.com', fin: 'THE END' },
    ca: { pts: 'PUNTUACIÓ', con: 'AMB', idea: 'UNA IDEA DE', cow: 'COWORKER', cowN: "Diferents IAs o Superintel·ligències", ref: 'REFERÈNCIES I INSPIRACIÓ', mod: 'MODELS 3D', ilu: 'IL·LUSTRACIÓ I ESCENES', mus: 'MÚSICA', fx: 'EFECTES DE SO', voz: 'VEU', fu: 'FONTS', cart: 'UN CARTUTX DE MSGAME', hecho: 'fet amb ♥ by mediaservi.com', fin: 'FI' } };
  function ficha(lg, o) { const C = CAB[lg] || CAB.es, B = [], pon = (h, L) => { if (L && L.length) B.push([h, L]); };
    if (o.puntos !== undefined && o.puntos !== null) pon(C.pts, [String(o.puntos)]); pon(C.con, o.con && (o.con[lg] || o.con.es)); pon(C.idea, ['Josep · mediaservi.com']); pon(C.cow, [C.cowN]); pon(C.ref, o.refs && (o.refs[lg] || o.refs.es));
    pon(C.mod, o.modelos); pon(C.ilu, o.ilus); pon(C.mus, o.musica); pon(C.fx, o.fx); pon(C.voz, o.voz && (o.voz[lg] || o.voz.es)); pon(C.fu, o.fuentes); pon(C.cart, ['mediaservi GAME SYSTEM', C.hecho]);
    muestra(Object.assign({}, o, { bloques: B, fin: C.fin })); }
  window.MSCRED = { muestra, quita, ficha };
})();
