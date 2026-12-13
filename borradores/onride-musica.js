/* MSGAME · OnRide · MÚSICA DINÁMICA de los viajes 3D (v41.8) y BUS COMÚN DE SONIDO (v47.4) · mediaservi.com · GPL-3.0
   Se cuelga de ORMUNDOS.monta sin tocar los viajes: si el viaje tiene packs/onride/<id>/musica/musica.json, suena su música
   en vez de la radio del menú (ONRIDE FM), siguiendo el reloj del viaje (ctrl.currentTime):
     intro      → al empezar (opcional)
     durante    → a continuación, en bucle limpio (lazo: [inicio, fin] en segundos dentro del archivo; la costura ya va fundida en el archivo)
     tramos[]   → cambios de tema a mitad de viaje (en: segundo del viaje), con fundido
     outro      → colocado para que acabe justo al llegar (empieza en duración − lo que dura)
     amb[]      → capas de ambiente en bucle entre «desde» y «hasta» (negativo = contando desde el final; null = hasta el final)
     fx[]       → efectos sueltos al pasar por «en»
   Los tiempos pueden ser segundos o el nombre de un evento de la ruta del viaje (packs/onride/<id>/ruta.json, campo ev[].t):
   «derrumbe», «derrumbe+2.5», «caverna-1», «freno.b» (el final del evento). Así, si cambia el recorrido, la música le sigue.
   Todo por WebAudio (un solo AudioContext que se despierta con el primer toque): bucles sin hueco, pausa y «otra vez» exactos.
   Para un viaje nuevo basta con su carpeta musica/ y añadir el id a CON. */
/* v47.4 · BUS COMÚN DE SONIDO de OnRide (auditoría 08-12): cada contexto de audio que se crea en OnRide (la música de los viajes, los ruidos de cada viaje,
   la estación, la radio del menú) sale por la misma cadena antes de llegar a los altavoces:
     entrada (nivel del grupo) → paso alto 100 Hz de 4.º orden (fuera el subgrave: en los altavoces de las gafas no se oye y solo distorsiona)
     → limitador con techo a −1,5 dBFS → compensación de su subida automática → altavoces
   Y los compresores que crea cada viaje dejan de SUBIR la ganancia sola (WebAudio les añade una «ganancia de compensación» automática):
   detrás de cada uno se pone una ganancia que la anula, medida con el mismo motor del navegador.
   Grupos: «musica» (temas de los viajes y radio del menú) a 0 dB; los efectos de cada viaje y de la estación, por debajo (ORBUS.NIVEL; medido para que queden ≥ 6 dB bajo la música).
   ORBUS.mide() → nivel RMS de cada grupo en dBFS (para las pruebas); ORBUS.lista → contextos con su grupo. */
(function () {
  'use strict';
  const N = window.AudioContext || window.webkitAudioContext; if (!N || window.ORBUS) return;
  /* niveles medidos el 08-12 (RMS en 5 tramos de cada viaje): los efectos quedan de 6 a 16 dB por debajo de la música; la estación recupera el nivel que tenía antes */
  const NIVEL = { musica: 1, menu: 1, estacion: 1.6, viaje: .6 };
  const FIJO = { 'onride-madmine.js': .24, 'onride-mevisky.js': .36, 'onride-holidayworld.js': 2.5, 'onride-wildwaters.js': .38, 'onride-cybertrip.js': .36 };   /* v52.3 · pasada de mezcla (13-12): ruedas, cadena, grava y efectos del viaje a 8-12 dB de la música a velocidad media (medido en el audio real; antes: -1 a -7 dB) */   /* por archivo del viaje: MADMINE y MEVI SKY tenían tramos a 4 dB de la música; HOLIDAY WORLD quedaba 20 dB por debajo */
  const HP = 100, TECHO = -1.5;
  const lista = [];
  /* quién crea el contexto: el primer onride-*.js de la pila que no sea este */
  function grupo() { const s = String((new Error()).stack || ''), m = s.match(/onride-[a-z-]+\.js/g) || []; const f = m.find(x => x !== 'onride-musica.js');
    if (!f) return m.length ? { g: 'musica', f: 'onride-musica.js' } : { g: 'menu', f: 'onride.html' };
    return { g: f === 'onride-estacion.js' ? 'estacion' : f === 'onride-xr.js' ? 'menu' : 'viaje', f }; }
  /* subida automática de un compresor (dB) con esos ajustes: se mide una vez con una señal muy baja (por debajo del umbral, solo actúa la compensación) */
  const CACHE = new Map();
  function subida(th, kn, ra) { const k = th.toFixed(1) + '|' + kn.toFixed(1) + '|' + ra.toFixed(2); if (CACHE.has(k)) return CACHE.get(k);
    const aprox = Math.max(0, -.6 * th * (1 - 1 / ra)) * (kn > 0 ? 1 + kn / 40 : 1); const r = { db: aprox, listo: null };
    try { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = 22050, n = Math.round(sr * .25), oc = new O(1, n, sr), b = oc.createBuffer(1, n, sr), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = .001 * Math.sin(i * .3);
      const s = oc.createBufferSource(); s.buffer = b; const c = oc.createDynamicsCompressor(); c.threshold.value = th; c.knee.value = kn; c.ratio.value = ra; c.attack.value = .003; c.release.value = .1; s.connect(c); c.connect(oc.destination); s.start();
      r.listo = oc.startRendering().then(o => { const x = o.getChannelData(0); let a = 0, e = 0; for (let i = n >> 1; i < n; i++) { a += x[i] * x[i]; e += d[i] * d[i]; } if (e > 0 && a > 0) r.db = 10 * Math.log10(a / e); return r.db; }).catch(() => r.db);
    } catch (e) {}
    CACHE.set(k, r); return r; }
  function instala(c) { const q = grupo(); let dest = c.destination;
    const cdc = c.createDynamicsCompressor.bind(c), ent = c.createGain(), h1 = c.createBiquadFilter(), h2 = c.createBiquadFilter(), lim = cdc(), cmp = c.createGain(), an = c.createAnalyser();
    h1.type = h2.type = 'highpass'; h1.frequency.value = h2.frequency.value = HP; h1.Q.value = -5.33; h2.Q.value = 2.32;   /* Butterworth de 4.º orden */
    lim.threshold.value = TECHO; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12;
    const fijaC = (k, g) => { const r = subida(k.threshold.value, k.knee.value, k.ratio.value); g.gain.value = Math.pow(10, -r.db / 20); if (r.listo) r.listo.then(db => { g.gain.value = Math.pow(10, -db / 20); }); };
    fijaC(lim, cmp); ent.gain.value = FIJO[q.f] != null ? FIJO[q.f] : NIVEL[q.g];
    an.fftSize = 2048; ent.connect(h1); h1.connect(h2); h2.connect(lim); lim.connect(cmp); cmp.connect(dest); cmp.connect(an);
    try { Object.defineProperty(c, 'destination', { value: ent, configurable: true }); } catch (e) { return c; }
    /* los compresores del viaje, sin subida automática */
    c.createDynamicsCompressor = function () { const k = cdc(), g = c.createGain(), kc = k.connect.bind(k), kd = k.disconnect.bind(k); kc(g); fijaC(k, g);
      [k.threshold, k.knee, k.ratio].forEach(p => { const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(p), 'value'); if (!d || !d.set) return;
        Object.defineProperty(p, 'value', { get() { return d.get.call(p); }, set(v) { d.set.call(p, v); fijaC(k, g); }, configurable: true }); });
      k.connect = function () { return g.connect.apply(g, arguments); }; k.disconnect = function () { return arguments.length ? g.disconnect.apply(g, arguments) : g.disconnect(); }; k._kd = kd; return k; };
    const x = { c, grupo: q.g, archivo: q.f, ent, an, h1, h2, buf: new Float32Array(2048) }; lista.push(x);
    for (let i = lista.length - 1; i >= 0; i--) if (lista[i].c.state === 'closed') lista.splice(i, 1);
    return c; }
  const P = function (o) { const c = o === undefined ? new N() : new N(o); return instala(c); }; P.prototype = N.prototype;
  window.AudioContext = P; if (window.webkitAudioContext) window.webkitAudioContext = P;
  /* v52.7 · duck(dB, mantén s, vuelta s): baja un momento la música (ducking breve) para que un golpe puntual, como la explosión de MADMINE, destaque sin enterrarla */
  function duck(db, hold, rel) { lista.forEach(x => { if (x.grupo !== 'musica' || x.c.state !== 'running') return; const g = x.ent.gain, t = x.c.currentTime, b = NIVEL.musica, d = b * Math.pow(10, -(db || 8) / 20); try { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(d, t + .04); g.setValueAtTime(d, t + (hold || .3)); g.linearRampToValueAtTime(b, t + (hold || .3) + (rel || 1.6)); } catch (e) {} }); }
  window.ORBUS = { NIVEL, FIJO, HP, TECHO, lista, instala, subida, duck,
    /* v52.32 · baja el paso alto de un contexto (la cuenta atrás de Josep tiene graves por debajo de 100 Hz que el bus recortaría) */
    graves(c, hz) { const x = lista.find(y => y.c === c); if (x) { x.h1.frequency.value = x.h2.frequency.value = hz || 30; } return !!x; },
    mide() { const o = {}; lista.forEach(x => { if (x.c.state !== 'running') return; x.an.getFloatTimeDomainData(x.buf); let s = 0; for (let i = 0; i < x.buf.length; i++) s += x.buf[i] * x.buf[i]; const db = 10 * Math.log10(s / x.buf.length + 1e-12); const k = x.grupo === 'viaje' ? x.archivo : x.grupo; o[k] = Math.max(o[k] == null ? -120 : o[k], db); }); return o; } };
})();
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const CON = ['volcan', 'madmine', 'mevisky', 'wildwaters', 'cybertrip', 'holidayworld', 'microcoaster'];
  const XF = 2.2, XA = 2.0;   /* fundidos: cambio de tema y capas de ambiente (s) */
  let AC = null;
  const ctx = () => { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { AC = new C({ latencyHint: 'playback' }); } catch (e) { try { AC = new C(); } catch (e2) { return null; } } } return AC; };
  /* el navegador solo deja sonar audio tras un toque: el primero que haya, lo despierta */
  const despierta = () => { const A = ctx(); if (A && A.state === 'suspended' && VIVO) A.resume().catch(() => {}); };
  ['pointerdown', 'keydown', 'touchend'].forEach(e => addEventListener(e, despierta, { capture: true, passive: true }));
  let VIVO = null;   /* el motor que está sonando (solo uno a la vez) */

  const VERM = '52.30';   /* v52.0 · versión de la app: que musica.json/fx.json no salgan viejos de la caché */
  const json = u => fetch(u + (u.indexOf('?') < 0 ? '?v=' + VERM : '')).then(r => r.ok ? r.json() : null).catch(() => null);
  const BUF = new Map();
  function buffer(u) { if (!BUF.has(u)) BUF.set(u, fetch(u).then(r => { if (!r.ok) throw new Error(r.status + ' ' + u); return r.arrayBuffer(); })
      .then(ab => new Promise((ok, ko) => { const p = ctx().decodeAudioData(ab, ok, ko); if (p && p.then) p.then(ok, ko); }))
      .catch(e => { console.warn('OnRide música', e); BUF.delete(u); return null; }));
    return BUF.get(u); }

  /* tiempos de los eventos de la ruta: el mismo reloj que usan los viajes (paso / velocidad media, mínimo 0,4 m/s) */
  function tiemposRuta(r) { if (!r || !r.V || !r.ev) return null; const n = r.V.length, paso = r.paso || (r.L / n), t = new Float32Array(n);
    for (let i = 1; i < n; i++) t[i] = t[i - 1] + paso / Math.max(.4, (r.V[i] + r.V[i - 1]) / 2);
    const en = s => t[Math.max(0, Math.min(n - 1, Math.round(s / paso)))], E = {};
    r.ev.forEach(e => { if (!(e.t in E)) E[e.t] = { a: en(e.a), b: e.b != null ? en(e.b) : en(e.a) }; }); E.fin = { a: t[n - 1], b: t[n - 1] }; return E; }

  function motor(id, cfg, ruta, base, ctrl) {
    const A = ctx(); if (!A) return null;
    const sal = A.createGain(); sal.gain.value = cfg.vol != null ? cfg.vol : .8;
    /* v43.5 · la música sale limpia por su lado (`salM`); ambientes y efectos pasan por un filtro que les quita el subgrave (en unas gafas solo distorsiona)
       y por un limitador que ya no toca la música (antes, un efecto fuerte la agachaba y parecía que se iba) */
    const salM = A.createGain(); salM.gain.value = Math.min(1, sal.gain.value * 1.2); salM.connect(A.destination);
    try { const pa = A.createBiquadFilter(); pa.type = 'highpass'; pa.frequency.value = 85; pa.Q.value = .7; const lim = A.createDynamicsCompressor(); lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 10; lim.attack.value = .005; lim.release.value = .3; const pos = A.createGain(); pos.gain.value = 1; sal.connect(pa); pa.connect(lim); lim.connect(pos); pos.connect(A.destination); }   /* v47.4 · la subida automática del limitador ya la anula el bus común (antes se compensaba a mano con .62) */ catch (e) { sal.connect(A.destination); }
    const dur = () => { const d = +ctrl.duration; return isFinite(d) && d > 0 ? d : 60; };
    /* «12», «-5», «derrumbe+2.5», «freno.b» → segundos del viaje (null si no se puede) */
    const T = v => { if (v == null) return null; if (typeof v === 'number') return v < 0 ? dur() + v : v;
      const m = /^([a-zñ0-9_]+)(\.b)?([+-][\d.]+)?$/i.exec(String(v).trim()); if (!m || !ruta || !ruta[m[1]]) return null; return ruta[m[1]][m[2] ? 'b' : 'a'] + (m[3] ? parseFloat(m[3]) : 0); };
    const url = p => base + p.f;

    /* guion de temas: cada pieza con su inicio en el reloj del viaje */
    function guion() { const L = []; let t0 = 0; if (cfg.zonas) return L;   /* modo ZONAS: el viaje dice en qué zona está (ctrl.zona) y suena el tema de esa zona, con fundido */
      if (cfg.intro) { L.push({ p: cfg.intro, ini: 0, sig: cfg.durante && cfg.durante.pegado !== false }); t0 = cfg.intro.dur - (cfg.durante && cfg.durante.pegado !== false ? 0 : XF * .7); }
      if (cfg.durante) L.push({ p: cfg.durante, ini: Math.max(0, t0), loop: true });
      (cfg.tramos || []).forEach(tr => { const e = T(tr.en); if (e != null) L.push({ p: tr, ini: e, loop: true }); });
      if (cfg.outro) L.push({ p: cfg.outro, ini: Math.max(0, dur() - cfg.outro.dur), fin: true });
      return L.sort((a, b) => a.ini - b.ini); }
    let G = guion(), dUlt = dur();

    const voces = new Set(); let tema = null, temaPieza = null, capas = new Map(), tPrev = -1, aPrev = 0, parado = false;
    let llV = null;   /* v52.3 · tema de la ESTACIÓN FINAL (cfg.llegada): entra con fundido suave poco antes de llegar y sigue en bucle hasta «otra vez» o salir */
    function voz(b, p, off, cuando, vol, fundeEn, loop, mus) { const s = A.createBufferSource(), g = A.createGain(); s.buffer = b;
      if (loop) { s.loop = true; const lz = p.lazo || [0, b.duration]; s.loopStart = Math.min(lz[0], b.duration - .05); s.loopEnd = Math.min(lz[1], b.duration);
        if (off >= s.loopEnd) off = s.loopStart + (off - s.loopStart) % Math.max(.05, s.loopEnd - s.loopStart); }
      if (!loop && off >= b.duration) return null;
      g.gain.value = fundeEn ? 0 : vol; if (fundeEn) { g.gain.setValueAtTime(0, cuando); g.gain.linearRampToValueAtTime(vol, cuando + fundeEn); }
      s.connect(g); g.connect(mus ? salM : sal); s.start(cuando, Math.max(0, off)); const v = { s, g, f: p.f }; voces.add(v); s.onended = () => voces.delete(v); return v; }
    /* v52.27 · CREPITAR DE UNA HOGUERA en la estación (cfg.fuego = { vol, hasta, pan }): una capa sintética (brasa grave + chasquidos al azar) a un lado, mientras estás en la estación de salida (t < hasta) y al llegar a la final, también con el viaje parado */
    let fgV = null, fgB = null;
    function fuegoBuf() { if (fgB) return fgB; const sr = A.sampleRate, n = sr * 8 | 0; fgB = A.createBuffer(1, n, sr); const d = fgB.getChannelData(0); let b0 = 0, lp = 0, env = 0, amp = 0;
      for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b0 = (b0 + .03 * w) / 1.03; lp += (w - lp) * .5;
        if (Math.random() < 9 / sr * (1 + 2 * Math.random())) { env = 1; amp = .25 + Math.random() * .75; }   /* chasquido: ruido agudo que se apaga en unas centésimas */
        env *= Math.exp(-1 / (sr * (.004 + .02 * Math.random()))); d[i] = b0 * 1.4 + (w - lp) * env * amp * 1.6; }
      const f = sr * .05 | 0; for (let i = 0; i < f; i++) { const k = i / f; d[i] *= k; d[n - 1 - i] *= k; } return fgB; }
    function fuegoTic(t, d) { const F = cfg.fuego; if (!F || parado) return; const on = t < (F.hasta != null ? F.hasta : 16) || t >= d - XL;
      if (on && !fgV) { const s0 = A.createBufferSource(), g = A.createGain(); s0.buffer = fuegoBuf(); s0.loop = true; g.gain.value = 0; g.gain.setValueAtTime(0, A.currentTime); g.gain.linearRampToValueAtTime(F.vol != null ? F.vol : 1, A.currentTime + 2); s0.connect(g);
        let sk = g; try { const pn = A.createStereoPanner(); pn.pan.value = F.pan != null ? F.pan : -.55; g.connect(pn); sk = pn; } catch (e) {} sk.connect(sal); s0.start(0, Math.random() * 4); fgV = { s: s0, g, f: 'fuego' }; voces.add(fgV); s0.onended = () => { voces.delete(fgV); }; }
      else if (!on && fgV) { calla(fgV, 1.5); fgV = null; } }
    function calla(v, f) { if (!v) return; const n = A.currentTime; try { v.g.gain.cancelScheduledValues(n); v.g.gain.setValueAtTime(v.g.gain.value, n); v.g.gain.linearRampToValueAtTime(0, n + f); v.s.stop(n + f + .05); } catch (e) {} }
    function callaTodo(f) { voces.forEach(v => calla(v, f)); tema = null; temaPieza = null; capas = new Map(); llV = null; fgV = null; }

    /* qué pieza toca en el instante t */
    const toca = t => { let x = null; for (const g of G) if (g.ini <= t + 1e-3) x = g; return x; };
    const rotulo = g => { try { window.ORMUSICA.actual = g && g.p.t ? { t: g.p.t, a: g.p.a || '' } : null; window.ORMUSICA.alCambiar && window.ORMUSICA.alCambiar(window.ORMUSICA.actual); } catch (e) {} };

    /* modo ZONAS: cada zona trae su tema («f») y, si quiere, «amb»: [{f, vol}] bucles de ambiente mientras estás en ella y «una»: [{f, vol, en}] sonidos sueltos (en = segundos tras entrar) */
    let zonaAct = null, zonaT = 0, zonaV = [];
    function zonaCapas(zp, t, salto) { zonaV.forEach(v => { if (v.tm) clearTimeout(v.tm); if (v.v) calla(v.v, XA); }); zonaV = [];
      (zp.amb || []).forEach(c => { const o = { v: null }; zonaV.push(o); buffer(url(c)).then(b => { if (parado || !b || zonaV.indexOf(o) < 0) return; o.v = voz(b, c, 0, A.currentTime + .02, c.vol != null ? c.vol : .5, salto ? .4 : XA, true); }); });
      (zp.una || []).forEach(c => { const o = { tm: setTimeout(() => { if (parado) return; buffer(url(c)).then(b => { if (!parado && b && zonaV.indexOf(o) >= 0) voz(b, c, 0, A.currentTime, c.vol != null ? c.vol : .6, 0, false); }); }, Math.max(0, (c.en || 0) * 1000)) }; zonaV.push(o); }); }
    let programada = null;   /* el bucle que ya está colocado para entrar pegado a la intro */
    function pon(g, t, salto) {
      if (programada && programada.g === g && !salto) { tema = programada.v; temaPieza = g; programada = null; rotulo(g); return; }
      const fundir = !salto && !!temaPieza && t - g.ini < 1.2, aEnc = A.currentTime;
      if (programada) { calla(programada.v, .25); programada = null; }
      if (tema) calla(tema, fundir ? XF : .25); tema = null; temaPieza = g; rotulo(g);
      buffer(url(g.p)).then(b => { if (parado || !b || temaPieza !== g) return;
        const off = (g.p.inicio || 0) + Math.max(0, t - g.ini) + (A.currentTime - aEnc), cuando = A.currentTime + .02;
        const v = voz(b, g.p, off, cuando, 1, salto ? .25 : fundir ? XF : 0, !!g.loop, true); tema = v;
        /* intro pegada: el bucle empieza justo cuando acaba la entrada, a la muestra */
        if (g.sig && v) { const sg = G[G.indexOf(g) + 1]; if (sg) buffer(url(sg.p)).then(b2 => { if (!b2 || parado || temaPieza !== g) return;
          const ini = cuando + (b.duration - off); if (ini < A.currentTime + .01) return; programada = { g: sg, v: voz(b2, sg.p, sg.p.inicio || 0, ini, 1, 0, true, true) }; }); }
      }); }

    function capasEn(t, salto) { const d = dur();
      (cfg.amb || []).forEach((c, i) => { const a = T(c.desde), h = c.hasta == null ? d + 5 : T(c.hasta); if (a == null || h == null) return;
        const dentro = t >= a && t < h, v = capas.get(i);
        if (dentro && !v) { capas.set(i, 'cargando'); buffer(url(c)).then(b => { if (parado || !b || capas.get(i) !== 'cargando') return; const tt = +ctrl.currentTime || 0;
            capas.set(i, voz(b, c, Math.max(0, tt - a), A.currentTime + .02, c.vol != null ? c.vol : .6, salto ? .4 : XA, true)); }); }
        else if (!dentro && v) { if (v !== 'cargando') calla(v, XA); capas.delete(i); } });
      if (!salto && tPrev >= 0) (cfg.fx || []).forEach(f => { const e = T(f.en); if (e != null && tPrev < e && t >= e) buffer(url(f)).then(b => { if (!parado && b) voz(b, f, 0, A.currentTime, f.vol != null ? f.vol : .8, 0, false); }); }); }

    /* v52.3 · ESTACIÓN FINAL (Josep 13-12: «al llegar debe sonar solo la música estilo estación»): los efectos de tramo los corta ORMUNDOS.finSonido; aquí la música.
       cfg.llegada = { f, lazo, dur, vol?, inicio? }: el tema de la estación, que entra con fundido de XL s empezando XL·.66 s antes de llegar (sobre la cola del outro) y se queda en bucle
       con el viaje parado (también tras 'ended'). Si el viaje ya acaba en un tema en bucle (VULKAN: estacion.m4a) no hace falta. «Otra vez», retroceso o salir lo callan (callaTodo / quita). */
    const XL = 3;
    function llegadaOn(t, d) { const L = cfg.llegada; if (!L || llV || parado || !isFinite(+ctrl.duration) || t < d - XL * .66) return; const tk = llV = { cargando: 1 };
      buffer(url(L)).then(b => { if (llV !== tk) return; if (parado || !b) { llV = null; return; }
        const v = llV = voz(b, L, L.inicio != null ? L.inicio : (L.lazo ? L.lazo[0] : 0), A.currentTime + .02, L.vol != null ? L.vol : .8, XL, true, true); if (v) v.s.addEventListener('ended', () => { if (llV === v) llV = null; }); }); }

    /* prepara lo primero que va a sonar y luego el resto, sin bloquear */
    const orden = [cfg.intro, cfg.durante].concat(cfg.tramos || [], [cfg.outro, cfg.llegada], cfg.amb || [], cfg.fx || [], cfg.zonas ? Object.keys(cfg.zonas).reduce((a, k) => a.concat([cfg.zonas[k]], cfg.zonas[k].amb || [], cfg.zonas[k].una || []), []) : []).filter(p => p && p.f);
    orden.reduce((pr, p) => pr.then(() => buffer(url(p))), Promise.resolve());

    const M = {
      get info() { return { id, tema: temaPieza && temaPieza.p.f, programada: programada && programada.g.p.f, capas: [...capas.keys()].map(i => cfg.amb[i].f), voces: [...voces].map(v => v.f).join(','), ctx: A.state, t: +ctrl.currentTime || 0 }; },
      tic() { if (parado) return; const t = +ctrl.currentTime || 0, pausa = !!ctrl.paused && !ctrl.ended;
        if (pausa) { if (llV && llV.s && t < dur() - XL - .3) { const v = llV; llV = null; try { v.g.gain.cancelScheduledValues(A.currentTime); v.g.gain.value = 0; v.s.stop(); } catch (e) {} voces.delete(v); }   /* v52.3 · «otra vez» desde la estación final (el reloj vuelve atrás y el viaje espera en la pre-estación con el contexto suspendido): el tema de llegada se corta ya, no al reanudar */
          if (A.state === 'running') A.suspend().catch(() => {}); return; }
        if (A.state === 'suspended') { A.resume().catch(() => {}); }
        if (A.state !== 'running') return;
        const d = dur(); if (Math.abs(d - dUlt) > .5) { dUlt = d; G = guion(); const igual = x => x && G.find(g => g.p === x.p) || null; temaPieza = igual(temaPieza); if (programada) programada.g = igual(programada.g) || programada.g; }   /* la duración llega cuando el viaje acaba de cargar: se recoloca el guion sin cortar lo que suena */
        /* salto (otra vez, centrar a mano el reloj…): se recoloca todo al instante */
        const dA = A.currentTime - aPrev; aPrev = A.currentTime; const salto = tPrev >= 0 && (t < tPrev - .3 || t > tPrev + Math.max(1.5, dA * 3 + .5));
        if (salto) { callaTodo(.25); programada = null; zonaAct = null; }
        fuegoTic(t, d); if (!cfg.zonas && t >= d - XL) llegadaOn(t, d);   /* v52.3 */
        if (ctrl.ended || t >= d - .01) { tPrev = t; return; }   /* al llegar, el final sigue sonando hasta acabar */
        if (cfg.zonas) { const zid = ctrl.zona, zp = cfg.zonas[zid]; if (zp && zid !== zonaAct) { zonaAct = zid; zonaT = t; const g = { p: zp, ini: t, loop: true }; pon(g, t, salto || tPrev < 0); zonaCapas(zp, t, salto || tPrev < 0); } tPrev = t; return; }
        const g = toca(t); if (g && g !== temaPieza) pon(g, t, salto || tPrev < 0);
        capasEn(t, salto || tPrev < 0); tPrev = t; },
      /* baja la música mientras un viaje narra algo (k = 1 la devuelve) */ agacha(k) { try { salM.gain.setTargetAtTime(Math.min(1, sal.gain.value * 1.2) * k, A.currentTime, .3); } catch (e) {} },
      quita() { parado = true; const n = A.currentTime; voces.forEach(v => calla(v, .6)); setTimeout(() => { try { sal.disconnect(); salM.disconnect(); } catch (e) {} if (VIVO === M) { VIVO = null; if (A.state === 'running') A.suspend().catch(() => {}); } }, 900); rotulo(null); }
    };
    return M;
  }

  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => {
    const V = montaAntes(id, S, op); if (!V || CON.indexOf(id) < 0) return V;
    const raiz = (op && op.raiz) || '../', base = raiz + 'packs/onride/' + id + '/musica/';
    let mot = null, vivo = true, reloj = 0;
    json(base + 'musica.json').then(cfg => { if (!vivo) return null;
      if (cfg && window.ORMUSICA && typeof ORMUSICA.filtro === 'function') try { cfg = ORMUSICA.filtro(id, cfg) || cfg; } catch (e) {}   /* v46.1 · la estación de cada viaje quita los pitidos y aplausos que ya pone ella */
      if (!cfg || cfg.pendiente) { try { if (typeof musicaMenu === 'function') musicaMenu(true); } catch (e) {} return null; }
      try { [cfg.intro, cfg.durante, (cfg.tramos || [])[0]].forEach(p => { if (p && p.f) buffer(base + p.f).catch(() => {}); }); } catch (e) {}   /* v52.24 · el primer tema se descarga ya, mientras llega la ruta: suena desde el primer momento */   /* sin música propia: la radio de siempre */
      const usaRuta = JSON.stringify(cfg).match(/"(en|desde|hasta)":"/);
      return (usaRuta ? json(raiz + 'packs/onride/' + id + '/ruta.json') : Promise.resolve(null)).then(r => {
        if (!vivo) return; mot = motor(id, cfg, tiemposRuta(r), base, V.ctrl); if (!mot) return;
        /* v52.26 · la música no espera al primer fotograma del viaje (con el mundo cargando tardaba en llegar): un reloj propio la lleva desde que el motor existe */
        clearInterval(reloj); const m0 = mot; reloj = setInterval(() => { if (mot === m0) { try { m0.tic(); } catch (e) {} } else clearInterval(reloj); }, 100);
        if (VIVO && VIVO !== mot) VIVO.quita(); VIVO = mot; despierta();
        /* la radio del menú se calla mientras suena la música del viaje (vuelve sola al volver al menú) */
        try { if (typeof menuAud !== 'undefined') menuAud.pause(); if (typeof fmFx !== 'undefined') fmFx.pause(); } catch (e) {} });   /* v42.8 · también la sintonía o la cortinilla de ONRIDE FM */
    });
    const av = V.avanza, qu = V.quita;
    V.avanza = function (dt, B) { const r = av.apply(this, arguments); if (mot) mot.tic(); return r; };
    V.quita = function () { vivo = false; clearInterval(reloj); if (mot) mot.quita(); mot = null; return qu.apply(this, arguments); };
    return V;
  };
  window.ORMUSICA = { CON, actual: null, alCambiar: null, ctx, agacha(k) { if (VIVO && VIVO.agacha) VIVO.agacha(k); }, get info() { return VIVO ? VIVO.info : null; } };
})();
