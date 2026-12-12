/* MSGAME · SALA INMERSIVA (v40.0 · vista continua v40.2) · mediaservi.com · GPL-3.0
   El modelo de la sala y lo que pinta cada pared que no es la frontal.
   NORMA de Josep (26-11-2026): todos los juegos, de 1 pantalla a una sala completa, con o sin suelo. Si la vista continua marea o es peor,
   el juego queda al frente y las demás paredes llevan escenas de apoyo (Mevi con pistas o ánimo, fondo del juego, QR, carátula, récords).

   SALA.cfg()            ajustes: { paredes: 1–4 | 0 (= las que diga «Pantallas»), suelo, lado2: 'izq'|'der', vista: 'auto'|'apoyo' }
   SALA.set(o) · SALA.on(fn) · SALA.reset()
   SALA.roles(n)         papel de cada salida en orden: 'frontal', 'izq', 'der', 'trasera', 'suelo' (máx. 4 salidas)
   SALA.reparto(n)       modo de ROOM de cada salida según su papel (plantilla B: frontal + apoyo)
   SALA.modoJuego(id)    'vista' (vista continua fija, fase 4) o 'apoyo'
   SALA.pinta(md, x, w, h, t, i)   pinta los modos nuevos de ROOM: apoyo, mevi, caratula, suelo y publico
   SALA.enlaza(H)        ROOM le pasa sus piezas: T, info, bg, txt, panel, fit, qr, next, rank, retro, preset, ui, src */
(function () {
  'use strict';
  const LSK = 'MSGAME_SALA', DEF = { paredes: 0, suelo: false, lado2: 'der', vista: 'auto', vista3d: false, asp: 16 / 9 };   /* vista3d: la vista continua se enciende a mano (piloto) */
  let C = Object.assign({}, DEF), H = null; const subs = [];
  try { const v = JSON.parse(localStorage.getItem(LSK) || 'null'); if (v && typeof v === 'object') C = Object.assign(C, v); } catch (e) {}
  const save = () => { try { localStorage.setItem(LSK, JSON.stringify(C)); } catch (e) {} };
  const avisa = () => subs.forEach(f => { try { f(cfg()); } catch (e) {} });
  const cfg = () => Object.assign({}, C);
  const set = o => { C = Object.assign(C, o || {}); C.paredes = Math.max(0, Math.min(4, +C.paredes || 0)); save(); avisa(); };
  const reset = () => { C = Object.assign({}, DEF); save(); avisa(); };
  const nImN = () => { const s = document.getElementById('imN'); return Math.max(1, Math.min(4, +(s && s.value) || 1)); };
  const nParedes = () => C.paredes || nImN();

  /* ---------- papeles ---------- */
  function rolesSala() {
    const p = nParedes(), R = ['frontal'];
    if (p === 2) R.push(C.lado2 === 'izq' ? 'izq' : 'der');
    if (p >= 3) R.push('izq', 'der');
    if (p === 4) R.push('trasera');
    if (C.suelo && R.length < 4) R.push('suelo');
    return R;
  }
  const sinSuelo = () => C.suelo && nParedes() === 4;   /* 4 paredes + suelo = 5 salidas: el suelo va en su propia ventana (quinta) */
  function roles(n) { const R = rolesSala(); n = n || R.length; const out = R.slice(0, n); while (out.length < n) out.push('extra'); return out; }
  const solo = () => nParedes() === 2;   /* una sola lateral: lleva el apoyo, los turnos y el QR juntos */
  function reparto(n) {
    return roles(n).map(r => r === 'frontal' ? 'game' : r === 'suelo' ? 'suelo' : r === 'trasera' ? 'publico' : r === 'extra' ? 'rank'
      : solo() ? 'apoyo' : r === 'izq' ? 'apoyo' : 'next');
  }

  /* ---------- vista continua o apoyo ---------- */
  const VISTA = new Set(['basket']);   /* fase 4 (v40.2): juegos con la cámara quieta que pintan su decorado en las paredes. Piloto: BASKET */
  function modoJuego(id) {
    if (!C.vista3d || !VISTA.has(id)) return 'apoyo';
    try { if (window.MSGAME_LITE) return 'apoyo'; if (window.GAMES && GAMES.cal && GAMES.cal.n >= 2) return 'apoyo'; } catch (e) {}
    return 'vista';
  }

  /* ---------- textos: pistas y ánimo de Mevi por juego (es · en · ca; los demás idiomas, por el traductor de la interfaz) ---------- */
  const P = {
    _: [['¡Vamos, que tú puedes!', 'Come on, you can do it!', 'Som-hi, que tu pots!'], ['Mira siempre a la pantalla de delante.', 'Always look at the front screen.', 'Mira sempre la pantalla del davant.'], ['¿Quién será el siguiente? Escanea el QR y únete.', 'Who\'s next? Scan the QR and join.', 'Qui serà el següent? Escaneja el QR i uneix-t\'hi.']],
    ok: [['¡Toma ya!', 'Nice one!', 'Toma ja!'], ['¡Qué puntería!', 'What an aim!', 'Quina punteria!'], ['¡Así se hace!', 'That\'s the way!', 'Així es fa!'], ['¡Sigue así!', 'Keep it up!', 'Continua així!']],
    hit: [['Golpea fuerte, pero con ritmo.', 'Hit hard, but keep the rhythm.', 'Pica fort, però amb ritme.'], ['Encadena golpes para subir el combo.', 'Chain hits to raise your combo.', 'Encadena cops per pujar el combo.'], ['¡Cuidado con lo que no debes golpear!', 'Watch out for what you shouldn\'t hit!', 'Compte amb el que no has de picar!']],
    shoot: [['Apunta con calma: cada bala cuenta.', 'Aim calmly: every shot counts.', 'Apunta amb calma: cada bala compta.'], ['¡Ojo! No dispares a los amigos.', 'Careful! Don\'t shoot the friendly ones.', 'Compte! No disparis als amics.']],
    race: [['Muévete a izquierda y derecha para esquivar.', 'Move left and right to dodge.', 'Mou-te a esquerra i dreta per esquivar.'], ['¡Salta los muros!', 'Jump over the walls!', 'Salta els murs!'], ['Recoge las bebidas y las medallas.', 'Grab the drinks and the medals.', 'Recull les begudes i les medalles.']],
    paint: [['Pinta rápido y que no te pillen.', 'Paint fast and don\'t get caught.', 'Pinta ràpid i que no t\'enxampin.'], ['Cambia de pared cuando venga la policía.', 'Switch walls when the police come.', 'Canvia de paret quan vingui la policia.']],
    wheel: [['¡Gira la rueda y cruza los dedos!', 'Spin the wheel and cross your fingers!', 'Gira la roda i creua els dits!'], ['Cada premio que sale se acaba: ¡date prisa!', 'Every prize that comes out runs out: hurry!', 'Cada premi que surt s\'acaba: afanya\'t!']],
    bowl: [['Apunta al centro de los bolos.', 'Aim for the middle of the pins.', 'Apunta al centre dels bitlles.'], ['¡A por el pleno!', 'Go for the strike!', 'A pel ple!']],
    duck: [['Pesca los patitos dorados: valen más.', 'Catch the golden ducks: they\'re worth more.', 'Pesca els aneguets daurats: valen més.'], ['Engancha el pato por el aro de la cabeza.', 'Hook the duck by the ring on its head.', 'Enganxa l\'ànec per l\'anella del cap.']],
    ballhop: [['Tira cuando la cesta pase por delante.', 'Shoot when the hoop passes in front.', 'Tira quan la cistella passi pel davant.'], ['Los aros del centro valen más.', 'The middle rings are worth more.', 'Els anells del centre valen més.']],
    basket: [['Calcula la fuerza y ¡a canasta!', 'Judge the power and shoot!', 'Calcula la força i a cistella!'], ['Los triples valen más.', 'Three-pointers are worth more.', 'Els triples valen més.']],
    osaka: [['Apunta a los premios grandes.', 'Aim at the big prizes.', 'Apunta als premis grans.'], ['Tumba el premio: tiene que caer de la balda.', 'Knock the prize off: it has to fall off the shelf.', 'Tomba el premi: ha de caure del prestatge.']],
    walk: [['Busca solo lo de tu lista.', 'Look only for what\'s on your list.', 'Busca només el que hi ha a la teva llista.'], ['¡Espanta a los ladrones con la varita!', 'Scare the thieves away with the wand!', 'Espanta els lladres amb la vareta!'], ['Lo que no está en tu lista resta.', 'Anything not on your list costs points.', 'El que no és a la llista resta.']],
    golf: [['Menos golpes, más puntos.', 'Fewer strokes, more points.', 'Menys cops, més punts.'], ['Mira la flecha antes de soltar.', 'Check the arrow before letting go.', 'Mira la fletxa abans de deixar anar.']],
    ekchuah: [['Ilumina lo que te pida tu guía.', 'Light up what your guide asks for.', 'Il·lumina el que et demani el teu guia.'], ['Cada fallo apaga una antorcha.', 'Every miss puts out a torch.', 'Cada error apaga una torxa.']],
    diana: [['Respira, apunta y ¡suelta!', 'Breathe, aim and release!', 'Respira, apunta i deixa anar!'], ['En los dardos, el centro vale 50.', 'In darts, the bullseye is worth 50.', 'Als dards, el centre val 50.']],
    runas: [['Dibuja la runa con la mano.', 'Draw the rune with your hand.', 'Dibuixa la runa amb la mà.'], ['Despacio: la runa tiene que verse clara.', 'Slowly: the rune has to look clear.', 'A poc a poc: la runa s\'ha de veure clara.']],
    meviland: [['¡Bienvenidos a mi parque!', 'Welcome to my park!', 'Benvinguts al meu parc!'], ['Busca las puertas: cada sala es una sorpresa.', 'Find the doors: every room is a surprise.', 'Busca les portes: cada sala és una sorpresa.']],
    traca: [['¡Revienta los petardos a tiempo!', 'Pop the firecrackers in time!', 'Esclata els petards a temps!'], ['Cuanto más cerca del final, más puntos.', 'The closer to the end, the more points.', 'Com més a prop del final, més punts.']],
    tvshow: [['Piensa rápido: el tiempo corre.', 'Think fast: the clock is ticking.', 'Pensa ràpid: el temps corre.'], ['Si no lo sabes, arriesga: no restas.', 'If you don\'t know, take a guess: you lose nothing.', 'Si no ho saps, arrisca: no restes.']],
    verdad: [['¿Verdad o mentira? ¡Elige lado!', 'True or false? Pick a side!', 'Veritat o mentida? Tria costat!'], ['Contestar rápido da puntos extra.', 'Answering fast gives extra points.', 'Respondre ràpid dona punts extra.']],
    pared: [['Cabe por el hueco de la pared.', 'Fit through the hole in the wall.', 'Passa pel forat de la paret.'], ['Imita la silueta con todo el cuerpo.', 'Copy the outline with your whole body.', 'Imita la silueta amb tot el cos.']],
    plop: [['¡Plop! Explota los globos.', 'Pop! Burst the balloons.', 'Plop! Esclata els globus.'], ['Los globos dorados valen el doble.', 'Golden balloons are worth double.', 'Els globus daurats valen el doble.']],
    onride: [['Agárrate fuerte y mira al frente.', 'Hold on tight and look ahead.', 'Agafa\'t fort i mira endavant.']],
    burbujas: [['Explota las burbujas antes de que se escapen.', 'Burst the bubbles before they float away.', 'Esclata les bombolles abans que s\'escapin.'], ['Las burbujas grandes se parten en pequeñas.', 'Big bubbles split into small ones.', 'Les bombolles grans es parteixen en petites.']]
  };
  const lang = () => String(document.documentElement.lang || 'es').slice(0, 2);
  function frase(f) { const l = lang(), k = l === 'en' ? 1 : l === 'ca' ? 2 : 0; if (k || l === 'es') return f[k]; return H && H.T ? H.T(f[0]) : f[0]; }
  function pista(id, t) { const L = (P[id] || []).concat(P._), k = Math.floor(t / 9) % L.length; return frase(L[k]); }

  /* ---------- imágenes ---------- */
  const IMG = {};
  function img(u) { if (!u) return null; let o = IMG[u]; if (!o) { o = IMG[u] = new Image(); o.decoding = 'async'; o.src = u + (/^(juegos|packs)\//.test(u) && typeof APP_VERSION !== 'undefined' ? '?v=' + APP_VERSION : ''); } return o.complete && o.naturalWidth ? o : null; }
  const FON = {};   /* fondo de cada juego: juegos/<clave>.webp|png|jpg; si no hay, la carátula */
  function fondoImg(k) { if (!k) return null; let f = FON[k]; if (!f) { f = FON[k] = { im: null, i: 0 }; const EXT = ['webp', 'png', 'jpg'], prueba = () => { if (f.i >= EXT.length) return; const im = new Image(); im.onload = () => { f.im = im; }; im.onerror = () => { f.i++; prueba(); }; im.src = 'juegos/' + k + '.' + EXT[f.i]; }; prueba(); } return f.im; }
  function claveFondo(id) { const $ = i => document.getElementById(i);
    try { switch (id) { case 'hit': return 'hit_' + ($('hhTheme') ? $('hhTheme').value : 'halloween'); case 'shoot': return 'shoot_' + ($('shScene') ? $('shScene').value : 'western');
      case 'race': return $('rcVeh') && $('rcVeh').value === 'dirty' ? 'racer_dirty' : 'racer_runner'; case 'bowl': return 'bolera'; case 'wheel': return 'fortuna'; case 'duck': return 'patopesca'; case 'pared': return 'lapared'; case 'walk': return 'wonderwalk'; case 'golf': return 'krazygolf'; default: return id; } } catch (e) { return id; } }
  const CAR = { hit: 'paloterapia*', shoot: 'punteria*', ballhop: 'caratulas/encesta*', basket: 'caratulas/encesta*', hoop: 'caratulas/encesta*', bowl: 'caratulas/bolera', wheel: 'caratulas/fortuna', paint: 'caratulas/graffer', duck: 'caratulas/luckyduck', osaka: 'caratulas/shateki',
    walk: 'wonderwalk_caratula', golf: 'caratulas/krazygolf', ekchuah: 'caratulas/ekchuah', diana: 'caratulas/diana', meviland: 'caratulas/meviland', pared: 'caratulas/lapared', plop: 'caratulas/plop', verdad: 'caratulas/verdad', onride: 'caratulas/onride', traca: 'traca', burbujas: 'burbujas', runas: 'runas' };
  function arte(id) { let c = CAR[id]; if (id === 'race') { const v = document.getElementById('rcVeh'); c = 'caratulas/' + (v && v.value === 'dirty' ? 'dustyrun' : 'cityrunner'); }
    if (!c) return null; const l = lang(); if (c.endsWith('*')) c = c.slice(0, -1) + (l === 'en' || l === 'ca' ? '-' + l : ''); return img('juegos/' + c + '.webp'); }
  function fondoDe(id) { return fondoImg(claveFondo(id)) || arte(id); }
  const cover = (x, im, X, Y, w, h, z) => { const k = Math.max(w / im.naturalWidth, h / im.naturalHeight) * (z || 1), dw = im.naturalWidth * k, dh = im.naturalHeight * k; x.drawImage(im, X + (w - dw) / 2, Y + (h - dh) / 2, dw, dh); };
  const contain = (x, im, X, Y, w, h) => { const k = Math.min(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * k, dh = im.naturalHeight * k; x.drawImage(im, X + (w - dw) / 2, Y + (h - dh) / 2, dw, dh); };
  const MEVI = n => img('borradores/mevi2d/img/mevi-' + n + '.webp');
  ['saluda', 'senala', 'andar'].forEach(a => { for (let i = 1; i <= 8; i++) MEVI(a + i); });

  /* ---------- aciertos: el marcador sube → destello suave (como mucho 3 por segundo, nada si «reducir movimiento») ---------- */
  const REDUCE = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
  let ult = { g: null, sc: 0 }, golpe = -9, okFrase = 0;
  function sigue(I, t) { if (!I || !I.g) { ult = { g: null, sc: 0 }; return; } if (I.g !== ult.g) ult = { g: I.g, sc: I.sc }; if (I.sc > ult.sc && (I.ph === 'play') && t - golpe > .34) { golpe = t; okFrase = (okFrase + 1) % P.ok.length; } ult.sc = I.sc; }
  const brillo = t => REDUCE ? 0 : Math.max(0, 1 - (t - golpe) / .3);

  /* ---------- pintores ---------- */
  const NOM = id => { try { return (window.MKT && MKT.names && MKT.names[id]) || String(id || '').toUpperCase(); } catch (e) { return String(id || ''); } };
  function burbuja(x, s, X, Y, w, h) {   /* bocadillo de Mevi: grande, para leerse a 3–5 m */
    x.save(); x.fillStyle = 'rgba(255,255,255,.95)'; x.strokeStyle = '#17141f'; x.lineWidth = Math.max(2, h * .035);
    x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, h * .22) : x.rect(X, Y, w, h); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(X + h * .05, Y + h * .62); x.lineTo(X - h * .28, Y + h * .9); x.lineTo(X + h * .05, Y + h * .84); x.closePath(); x.fill(); x.stroke();
    let z = h * .34; const fam = '"Russo One","Arial Black",sans-serif', mw = w * .9; x.font = `${z}px ${fam}`;
    const ps = String(s).split(' '); let L; const parte = () => { const A = []; let l = ''; ps.forEach(p => { const q = l ? l + ' ' + p : p; if (l && x.measureText(q).width > mw) { A.push(l); l = p; } else l = q; }); if (l) A.push(l); return A; };
    do { x.font = `${z}px ${fam}`; L = parte(); z *= .94; } while (z > 8 && (L.length * z * 1.25 > h * .86 || L.some(q => x.measureText(q).width > mw)));
    z /= .94; x.fillStyle = '#1a1026'; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((q, i) => x.fillText(q, X + w / 2, Y + h / 2 + (i - (L.length - 1) / 2) * z * 1.2)); x.restore();
  }
  function meviFig(x, X, Y, hh, t, anim) { const f = MEVI(anim + (1 + Math.floor(t * 6) % 8)); if (f) { const ww = hh * f.naturalWidth / f.naturalHeight; x.drawImage(f, X, Y, ww, hh); return ww; } return hh * .87; }
  function fondo(x, w, h, t, id, i) { const im = id && fondoDe(id); if (im) { x.fillStyle = '#05040a'; x.fillRect(0, 0, w, h); cover(x, im, 0, 0, w, h, 1.06 + Math.sin(t * .05 + i) * .03); x.fillStyle = 'rgba(4,2,12,.5)'; x.fillRect(0, 0, w, h); } else H.bg(x, w, h, t, 4 + i); }
  function vivo(x, w, h, I, m) {   /* franja de arriba: juego, quién juega y puntos */
    const g = I && I.g, s = h * .07; H.panel(x, m, m, w - m * 2, s * 1.9, '', '#3bf3ff');
    H.txt(x, g ? NOM(g) : 'MSGAME', m * 2, m + s * .45, s, '#fff', 'left', '#ff2bd6', w * .5);
    if (g && (I.ph === 'play' || I.ph === 'count')) H.txt(x, (I.pn || '') + ' · ' + Number(I.sc || 0).toLocaleString('es-ES'), w - m * 2, m + s * .5, s * .9, '#ffd23f', 'right', null, w * .4);
  }
  function apoyo(x, w, h, t, i) {
    const I = H.info(), id = I && I.g, m = Math.min(w, h) * .04; fondo(x, w, h, t, id, i); vivo(x, w, h, I, m);
    const jugando = I && I.ph === 'play', mh = h * .6, my = h - mh - m * .5, mw = meviFig(x, m, my, mh, t, jugando ? 'senala' : 'saluda');
    const reciente = t - golpe < 2.2, s = reciente ? frase(P.ok[okFrase]) : id ? pista(id, t + i * 4) : frase(P._[2]);
    const qs = solo() ? Math.min(h * .3, w * .22) : 0, bx = m + mw + h * .06, bw = w - bx - m * 2 - (qs ? qs + m : 0);
    burbuja(x, s, bx, h * .3, Math.max(w * .25, bw), h * .24);
    if (qs) { const q = H.qr(), qx = w - m - qs, qy = h - m - qs - h * .05; if (q) { x.fillStyle = '#fff'; x.fillRect(qx, qy, qs, qs); x.drawImage(q, qx + qs * .05, qy + qs * .05, qs * .9, qs * .9); H.txt(x, H.T('JUEGA CON TU MÓVIL'), qx + qs / 2, qy + qs + h * .008, h * .03, '#ffd23f', 'center', null, qs * 1.1); }
      if (I && I.match && I.match.next) H.txt(x, H.T('SIGUIENTE') + ': ' + I.match.next.n, qx + qs / 2, qy - h * .06, h * .04, I.match.next.c || '#fff', 'center', null, qs * 1.6); }
    marco(x, w, h, t);
  }
  function marco(x, w, h, t) { const b = brillo(t); if (b <= 0) return; x.save(); x.strokeStyle = `rgba(255,210,63,${b * .7})`; x.lineWidth = Math.min(w, h) * .02; x.shadowColor = '#ffd23f'; x.shadowBlur = Math.min(w, h) * .05; x.strokeRect(0, 0, w, h); x.restore(); }
  function mevi(x, w, h, t, i) {   /* Mevi en su videoclub, para el público */
    const I = H.info(), l = lang(), fo = img('juegos/lite/sala-h-' + (['es', 'en', 'ca'].includes(l) ? l : 'en') + '.webp');
    if (fo) { cover(x, fo, 0, 0, w, h, 1.04 + Math.sin(t * .04) * .02); x.fillStyle = 'rgba(4,2,12,.35)'; x.fillRect(0, 0, w, h); } else H.bg(x, w, h, t, 5);
    const mh = h * .62, ww = mh * .87, cyc = 24, ph = (t % cyc) / cyc, X = -ww + (w + ww) * ph;   /* cruza despacio la pared */
    meviFig(x, X, h - mh - h * .04, mh, t, 'andar');
    burbuja(x, I && I.g ? pista(I.g, t) : frase(P._[2]), w * .3, h * .08, w * .4, h * .2);
  }
  function caratula(x, w, h, t) {
    const I = H.info(), ids = ['hit', 'shoot', 'basket', 'bowl', 'wheel', 'walk', 'golf', 'meviland', 'diana', 'plop'], id = I && I.g ? I.g : ids[Math.floor(t / 8) % ids.length], im = arte(id);
    x.fillStyle = '#05040a'; x.fillRect(0, 0, w, h);
    const bg = fondoDe(id); if (bg) { x.save(); x.globalAlpha = .28; cover(x, bg, 0, 0, w, h, 1.1); x.restore(); }
    if (im) { x.save(); x.shadowColor = 'rgba(255,43,214,.6)'; x.shadowBlur = h * .06 * (.7 + .3 * Math.sin(t * .8)); contain(x, im, w * .06, h * .05, w * .88, h * .9); x.restore(); }
    if (!im) H.txt(x, NOM(id), w / 2, h * .45, h * .09, '#fff', 'center', '#ff2bd6', w * .9); marco(x, w, h, t);
  }
  function publico(x, w, h, t, i) { const k = Math.floor(t / 20) % 3; if (k === 0) H.rank(x, w, h, t); else if (k === 1) H.retro(x, w, h, t); else mevi(x, w, h, t, i); }

  /* suelo: fijo, tenue (≤ 55 %), orientado hacia la frontal (arriba = pie de la frontal), nada imprescindible bajo los jugadores */
  const TIPO = { shoot: 'tiro', hit: 'tiro', diana: 'tiro', osaka: 'tiro', duck: 'tiro', plop: 'tiro', traca: 'tiro', burbujas: 'tiro', pared: 'tiro', runas: 'tiro',
    bowl: 'pista', golf: 'pista', ballhop: 'pista', basket: 'pista', race: 'carriles', wheel: 'corro', tvshow: 'corro', verdad: 'corro', paint: 'tiro' };
  const BASE = { k: '', c: null };
  function sueloBase(id, w, h) { const fi = () => id && fondoImg(claveFondo(id)), k = id + ':' + w + 'x' + h + ':' + (!!fi()); if (BASE.k === k) return BASE.c; const c = BASE.c || document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    x.fillStyle = '#06050c'; x.fillRect(0, 0, w, h); const im = fi();   /* solo el fondo del juego: la carátula, con su título, distrae en el suelo */ if (im) { x.save(); try { x.filter = 'blur(' + Math.round(Math.min(w, h) * .01) + 'px)'; } catch (e) {} x.globalAlpha = .4; cover(x, im, 0, 0, w, h, 1.15); x.restore(); }
    BASE.k = k; BASE.c = c; return c; }
  function suelo(x, w, h, t) {
    const I = H.info(), id = I && I.g, tp = TIPO[id] || 'calma', m = Math.min(w, h) * .05, b = brillo(t), lw = Math.max(2, h * .008);
    x.drawImage(sueloBase(id || '', w, h), 0, 0);
    x.save(); x.lineWidth = lw; x.strokeStyle = 'rgba(59,243,255,.55)'; x.fillStyle = 'rgba(59,243,255,.08)';
    if (tp === 'tiro' || tp === 'pista') { const ly = h * .3; x.setLineDash([lw * 4, lw * 3]); x.beginPath(); x.moveTo(m, ly); x.lineTo(w - m, ly); x.stroke(); x.setLineDash([]);
      H.txt(x, H.T(tp === 'pista' ? 'LÍNEA DE LANZAMIENTO' : 'LÍNEA DE TIRO'), w / 2, ly - h * .065, h * .04, 'rgba(255,255,255,.6)', 'center', null, w * .8);
      if (tp === 'pista') { x.beginPath(); x.moveTo(w * .38, ly); x.lineTo(w * .44, 0); x.moveTo(w * .62, ly); x.lineTo(w * .56, 0); x.stroke(); } }
    if (tp === 'carriles') { [1 / 3, 2 / 3].forEach(f => { x.beginPath(); x.moveTo(w * f, h * .12); x.lineTo(w * f, h - m); x.stroke(); }); ['◀', '●', '▶'].forEach((s, k) => H.txt(x, s, w * (k + .5) / 3, h * .16, h * .06, 'rgba(255,255,255,.45)', 'center')); }
    if (tp === 'corro') { x.beginPath(); x.ellipse(w / 2, h * .62, w * .3, h * .26, 0, 0, Math.PI * 2); x.fill(); x.stroke(); }
    /* marcas de cada jugador (su color), en fila detrás de la línea */
    const pl = (I && I.pl) || [], n = Math.max(1, pl.length), r = Math.min(h * .09, w / (n * 3.2));
    if (tp !== 'calma' && tp !== 'carriles') pl.forEach((p, k) => { const cx = w * (k + 1) / (n + 1), cy = tp === 'corro' ? h * .62 : h * .55, on = I.pn === p.n; x.save(); x.strokeStyle = p.c || '#fff'; x.globalAlpha = on ? .85 : .45; x.lineWidth = lw * 1.6; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke(); x.restore(); H.txt(x, p.n, cx, cy + r * 1.15, r * .45, p.c || '#fff', 'center', null, r * 3); });
    if (tp === 'calma') { const a = .25 + .1 * Math.sin(t * .3); x.strokeStyle = `rgba(255,43,214,${a})`; x.beginPath(); x.ellipse(w / 2, h / 2, w * .34, h * .3, 0, 0, Math.PI * 2); x.stroke(); }
    x.restore();
    if (b > 0) { x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = `rgba(255,210,63,${b * .18})`; x.fillRect(0, 0, w, h * .34); x.restore(); }
    const gr = x.createLinearGradient(0, 0, 0, h * .14); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h * .14);   /* costura con la frontal: nada continúa */
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, 0, w, h);   /* tenue: no deslumbra ni lava las paredes */
  }
  /* ---------- fase 4 · vista continua fija del decorado (solo PC, solo juegos de VISTA) ----------
     Proyección en perspectiva generalizada (Kooima): la frontal conserva la cámara y el campo de visión del juego; de ahí sale la distancia del ojo,
     y cada pared se pinta desde ese mismo ojo con su frustum fuera de eje, para que las costuras cuadren. La cámara de pared usa la pose de REPOSO
     (la primera del juego), nunca la viva: así no hay flujo lateral que maree. Una pared por fotograma y solo si su ventana de salida está abierta. */
  const V = { cv: {}, t: {}, f: 0, pose: null, cam: null, forzar: false };
  const LAT = r => r === 'izq' || r === 'der';   /* la trasera sigue siendo del público (récords, tele retro, Mevi) */
  function esquinas(rol, wf, d, S) { const y0 = -.5, y1 = .5, zf = -d, zb = -d + S, xl = -wf / 2, xr = wf / 2;
    return rol === 'izq' ? [[xl, y0, zb], [xl, y0, zf], [xl, y1, zb]] : rol === 'der' ? [[xr, y0, zf], [xr, y0, zb], [xr, y1, zf]] : [[xr, y0, zb], [xl, y0, zb], [xr, y1, zb]]; }
  function pinta3D(r, sc, cam, cv, id) { const T3 = window.THREE; if (!T3 || !H || modoJuego(id) !== 'vista') return;
    const R = roles(4), abiertas = V.forzar || (window.__outsOn && window.__outsOn()); if (!abiertas) return;
    const quiere = R.map((rol, i) => [rol, i]).filter(([rol, i]) => LAT(rol) && /^(apoyo|next)$/.test(H.src(i))); if (!quiere.length) return;
    if (!V.pose || V.pose.cam !== cam || V.pose.id !== id) V.pose = { cam, id, p: cam.position.clone(), q: cam.quaternion.clone(), fov: cam.fov, asp: cam.aspect };
    const [rol] = quiere[V.f++ % quiere.length], P0 = V.pose, wf = P0.asp, d = .5 / Math.tan(P0.fov * Math.PI / 360), S = Math.max(d + .35, C.asp || 16 / 9);
    const [pa, pb, pc] = esquinas(rol, wf, d, S).map(v => new T3.Vector3(v[0], v[1], v[2])), vr = pb.clone().sub(pa).normalize(), vu = pc.clone().sub(pa).normalize(), vn = vr.clone().cross(vu).normalize();
    const n = cam.near, fa = cam.far, dist = -pa.dot(vn), l = vr.dot(pa) * n / dist, rr = vr.dot(pb) * n / dist, b = vu.dot(pa) * n / dist, t = vu.dot(pc) * n / dist;
    const c = V.cam || (V.cam = new T3.PerspectiveCamera()); c.near = n; c.far = fa; c.position.copy(P0.p); c.quaternion.copy(P0.q).multiply(new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().makeBasis(vr, vu, vn)));
    c.updateMatrixWorld(true); c.projectionMatrix.makePerspective(l, rr, t, b, n, fa); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const au = r.shadowMap.autoUpdate, fb = sc.background, cc = r.getClearColor(new T3.Color()), ca = r.getClearAlpha(); r.shadowMap.autoUpdate = false; sc.background = null; r.setClearColor(0x000000, 0);   /* fondo transparente: detrás va un decorado quieto */
    try { r.render(sc, c); } finally { r.shadowMap.autoUpdate = au; sc.background = fb; r.setClearColor(cc, ca); }
    const ww = Math.round(Math.min(960, cv.width / 2)), hh = Math.round(ww / (C.asp || 16 / 9)), o = V.cv[rol] || (V.cv[rol] = document.createElement('canvas')); if (o.width !== ww || o.height !== hh) { o.width = ww; o.height = hh; }
    const ox = o.getContext('2d'); ox.clearRect(0, 0, ww, hh); ox.drawImage(cv, 0, 0, ww, hh); V.t[rol] = performance.now(); }
  /* decorado lateral quieto (v40.3): la escena 3D no tiene nada a los lados, así que detrás va la rejilla neón de MSGAME congelada (no se desplaza: no marea)
     y, encima, el fondo del juego difuminado y tenue; se cachea por tamaño y juego */
  const DEC = {};
  function decorado(x, w, h, id, rol) { const k = id + rol + w + 'x' + h, fi = fondoImg(claveFondo(id)); let d = DEC[k]; if (!d || d.fi !== !!fi) { d = DEC[k] = { c: document.createElement('canvas'), fi: !!fi }; d.c.width = w; d.c.height = h; const y = d.c.getContext('2d');
      const sky = y.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#07051a'); sky.addColorStop(.6, '#1d0f3a'); sky.addColorStop(1, '#0a0614'); y.fillStyle = sky; y.fillRect(0, 0, w, h);
      { const hz = h * .58, vx = rol === 'izq' ? w * 1.1 : -w * .1; y.save(); y.strokeStyle = 'rgba(255,43,214,.28)'; y.lineWidth = Math.max(1, h * .003);   /* rejilla neón quieta que fuga hacia la frontal */
        for (let k = 1; k < 12; k++) { const yy = hz + (h - hz) * Math.pow(k / 12, 1.8); y.beginPath(); y.moveTo(0, yy); y.lineTo(w, yy); y.stroke(); }
        y.strokeStyle = 'rgba(59,243,255,.22)'; for (let k = -10; k <= 20; k++) { y.beginPath(); y.moveTo(vx, hz); y.lineTo(vx + (k - 5) * w * .25, h * 1.4); y.stroke(); } y.restore(); }
      if (fi) { y.save(); try { y.filter = 'blur(' + Math.round(h * .012) + 'px)'; } catch (e) {} y.globalAlpha = .35; if (rol === 'izq') { y.translate(w, 0); y.scale(-1, 1); } cover(y, fi, 0, 0, w, h, 1.2); y.restore(); }
      const g = y.createLinearGradient(rol === 'izq' ? w : 0, 0, rol === 'izq' ? 0 : w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); y.fillStyle = g; y.fillRect(0, 0, w, h); }
    x.drawImage(d.c, 0, 0); }
  function vista(x, w, h, t, i) {   /* la pared con la vista del decorado; en la derecha (o la trasera con 4), una franja con los turnos y el QR */
    const I = H.info(), rol = roles(4)[i], o = V.cv[rol]; if (!I || !I.g || modoJuego(I.g) !== 'vista' || !o || performance.now() - (V.t[rol] || 0) > 1500) return false;
    decorado(x, w, h, I.g, rol); cover(x, o, 0, 0, w, h);
    if (rol === 'der' || (rol === 'izq' && solo())) { const fh = h * .2, q = H.qr(), m = fh * .1; x.save(); x.fillStyle = 'rgba(6,4,16,.78)'; x.fillRect(0, h - fh, w, fh); x.restore();
      if (q) { x.fillStyle = '#fff'; x.fillRect(m, h - fh + m, fh - m * 2, fh - m * 2); x.drawImage(q, m * 1.4, h - fh + m * 1.4, fh - m * 2.8, fh - m * 2.8); }
      const nx = I.match && I.match.next; H.txt(x, nx ? H.T('SIGUIENTE') + ': ' + nx.n : H.T('Únete con tu móvil: escanea el QR'), fh + m, h - fh * .62, fh * .28, nx ? (nx.c || '#fff') : '#ffd23f', 'left', null, w - fh - m * 3); }
    marco(x, w, h, t); return true; }
  const PINTA = { apoyo, mevi, caratula, suelo, publico };
  function pinta(md, x, w, h, t, i) { if (!H) return false; if (/^(apoyo|next)$/.test(md) && vista(x, w, h, t, i || 0)) return true; if (!PINTA[md]) return false; sigue(H.info(), t); PINTA[md](x, w, h, t, i || 0); return true; }

  /* ---------- tarjeta «Forma de la sala» (pestaña Pantallas) ---------- */
  const NOMR = { frontal: 'FRONTAL', izq: 'IZQUIERDA', der: 'DERECHA', trasera: 'TRASERA', suelo: 'SUELO', extra: 'EXTRA' };
  function esquema(cv) { if (!cv || !H) return; const x = cv.getContext('2d'), W = cv.width, Hh = cv.height, R = rolesSala(), s = Math.min(W / 3.3, Hh / 3.3), cx = W / 2, cy = Hh / 2;
    x.clearRect(0, 0, W, Hh); x.fillStyle = '#0b0d12'; x.fillRect(0, 0, W, Hh);
    const POS = { frontal: [cx - s / 2, cy - s * 1.55], izq: [cx - s * 1.55, cy - s / 2], der: [cx + s * .55, cy - s / 2], trasera: [cx - s / 2, cy + s * .55], suelo: [cx - s / 2, cy - s / 2] };
    const MODN = {}; ((H.modes) || []).forEach(([v, l]) => { MODN[v] = l; });
    Object.keys(POS).forEach(r => { const k = r === 'suelo' && sinSuelo() ? 4 : R.indexOf(r), on = k >= 0, [X, Y] = POS[r]; x.save(); x.fillStyle = on ? (r === 'frontal' ? 'rgba(255,43,214,.25)' : r === 'suelo' ? 'rgba(255,210,63,.16)' : 'rgba(59,243,255,.16)') : 'rgba(255,255,255,.03)'; x.strokeStyle = on ? (r === 'frontal' ? '#ff2bd6' : r === 'suelo' ? '#ffd23f' : '#3bf3ff') : 'rgba(255,255,255,.12)'; x.lineWidth = 2; x.fillRect(X + 2, Y + 2, s - 4, s - 4); x.strokeRect(X + 2, Y + 2, s - 4, s - 4);
      x.fillStyle = on ? '#fff' : 'rgba(255,255,255,.3)'; x.textAlign = 'center'; x.font = `bold ${Math.round(s * .13)}px system-ui,sans-serif`; x.fillText(H.T(NOMR[r]), X + s / 2, Y + s * .3);
      if (on) { x.font = `${Math.round(s * .11)}px system-ui,sans-serif`; x.fillStyle = '#ffd23f'; x.fillText('SCREEN ' + (k + 1), X + s / 2, Y + s * .52); x.fillStyle = '#cfd6dc'; const md = k === 4 ? 'suelo' : H.src ? H.src(k) : ''; x.fillText(String(H.T(MODN[md] || md)).replace(/^\S+\s/, ''), X + s / 2, Y + s * .74, s * .92); }
      x.restore(); }); }
  function ui() { const rc = document.getElementById('roomCard'); if (!rc || !H || document.getElementById('salaForma')) return;
    const T = H.T, d = document.createElement('div'); d.id = 'salaForma'; d.className = 'msg-only';
    d.innerHTML = `<div class="ttl sub">${T('Forma de la sala')}</div>
      <div class="row" role="group" aria-label="${T('Paredes')}">${[1, 2, 3, 4].map(n => `<button class="btn tgl tv-focusable" data-sp="${n}"><i class="tsw" aria-hidden="true"></i><span>${T(n === 1 ? '1 pantalla' : n + ' paredes')}</span></button>`).join('')}</div>
      <div class="row"><button class="btn tgl tv-focusable" id="salaSuelo"><i class="tsw" aria-hidden="true"></i><span>${T('Suelo')}</span></button><button class="btn tgl tv-focusable" id="salaLado"><i class="tsw" aria-hidden="true"></i><span></span></button><button class="btn tgl tv-focusable" id="salaVista"><i class="tsw" aria-hidden="true"></i><span>${T('Vista continua del decorado (prueba, solo BASKET)')}</span></button></div>
      <canvas id="salaMapa" width="360" height="300" style="width:100%;max-width:360px;display:block;margin:.4rem auto;border-radius:.4rem" aria-label="${T('Esquema de la sala')}"></canvas>
      <p id="salaAviso" class="hint"></p>
      <div class="row"><button class="btn pri tv-focusable" id="salaSim"><span>▶ ${T('Simular sala')}</span></button><button class="btn tv-focusable" id="salaQuinta"><span>⬛ ${T('Abrir la 5.ª salida (suelo)')}</span></button><button class="btn tv-focusable" id="salaReset"><span>↺ ${T('RESTABLECER')}</span></button></div>
      <p class="hint">${T('La frontal lleva el juego. Las laterales, a Mevi con pistas y los turnos con el QR; la trasera, récords, tele retro y Mevi para el público; el suelo, fijo y tenue, la línea de tiro y la marca de cada jugador. Simular sala abre una ventana por pared para probarlo en un portátil.')}</p>`;
    rc.insertBefore(d, rc.querySelector('#roomOuts')); pinUI();
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.sp) aplica({ paredes: +b.dataset.sp }); else if (b.id === 'salaSuelo') aplica({ suelo: !C.suelo }); else if (b.id === 'salaLado') aplica({ lado2: C.lado2 === 'izq' ? 'der' : 'izq' });
      else if (b.id === 'salaVista') { set({ vista3d: !C.vista3d }); pinUI(); }
      else if (b.id === 'salaReset') { reset(); aplica({}); }
      else if (b.id === 'salaQuinta') quinta();
      else if (b.id === 'salaSim') { if (!C.paredes) aplica({ paredes: nImN() }); const o = document.getElementById('imOpenAll'); if (o) o.click(); if (sinSuelo()) quinta(); } }); }
  function aplica(o) { set(o); if (!C.paredes) C.paredes = nImN(); const s = document.getElementById('imN'), n = rolesSala().length; if (s && +s.value !== n) { s.value = String(n); s.dispatchEvent(new Event('change', { bubbles: true })); }
    if (H && H.preset) H.preset('game'); pinUI(); }
  function pinUI() { const d = document.getElementById('salaForma'); if (!d || !H) return; const T = H.T, p = nParedes();
    d.querySelectorAll('[data-sp]').forEach(b => b.classList.toggle('on', +b.dataset.sp === p));
    d.querySelector('#salaSuelo').classList.toggle('on', !!C.suelo); d.querySelector('#salaVista').classList.toggle('on', !!C.vista3d);
    const la = d.querySelector('#salaLado'); la.style.display = p === 2 ? '' : 'none'; la.classList.add('on'); la.querySelector('span').textContent = T(C.lado2 === 'izq' ? 'Lateral a la izquierda' : 'Lateral a la derecha');
    d.querySelector('#salaAviso').textContent = sinSuelo() ? T('Con 4 paredes y suelo, el suelo va en una 5.ª ventana: ábrela, llévala al proyector del suelo y haz clic en ella para pantalla completa.') : '';
    d.querySelector('#salaQuinta').style.display = sinSuelo() ? '' : 'none';
    esquema(d.querySelector('#salaMapa')); }

  /* ---------- 5.ª salida (v40.4): con 4 paredes y suelo, el suelo va en su propia ventana, fuera de las 4 salidas de siempre ---------- */
  const Q = { w: null, c: null, tl: 0 };
  function quinta() { if (Q.w && !Q.w.closed) { try { Q.w.focus(); } catch (e) {} return; }
    const w = open('', 'msgame_suelo', 'popup,width=640,height=360'); if (!w) { try { showToast(H.T('El navegador ha bloqueado la ventana: permite las ventanas emergentes')); } catch (e) {} return; }
    w.document.title = 'SCREEN 5 · ' + H.T('SUELO'); w.document.body.style.cssText = 'margin:0;background:#000;overflow:hidden;cursor:none';
    w.document.body.innerHTML = '<canvas id="c" style="width:100vw;height:100vh;display:block"></canvas>'; Q.w = w; Q.c = w.document.getElementById('c');
    w.document.addEventListener('click', () => { try { w.document.documentElement.requestFullscreen(); } catch (e) {} });
    w.addEventListener('keydown', e => { try { dispatchEvent(new KeyboardEvent('keydown', { key: e.key, code: e.code, bubbles: true })); } catch (x) {} });   /* las teclas llegan al juego, como en las demás salidas */
    const pump = () => { if (!Q.w || Q.w.closed) { Q.w = null; return; } try { Q.w.requestAnimationFrame(pump); } catch (e) { return; } const now = performance.now(); if (now - Q.tl < 33) return; Q.tl = now;
      const c = Q.c, W = Math.min(1920, Math.round(w.innerWidth * (w.devicePixelRatio || 1))), Hh = Math.min(1080, Math.round(w.innerHeight * (w.devicePixelRatio || 1))); if (!W || !Hh) return; if (c.width !== W || c.height !== Hh) { c.width = W; c.height = Hh; }
      try { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); if (!pinta('suelo', x, W, Hh, now / 1000, 4)) { x.fillStyle = '#000'; x.fillRect(0, 0, W, Hh); } } catch (e) {} };
    w.requestAnimationFrame(pump); }
  function enlaza(h) { H = h; if (document.readyState === 'loading') addEventListener('DOMContentLoaded', ui); else ui(); }
  window.SALA = { cfg, set, on: f => subs.push(f), reset, roles, reparto, modoJuego, pinta, pista: (id, t) => pista(id, t || 0), enlaza, ui: pinUI, modos: Object.keys(PINTA), pinta3D, _v: V };
})();
