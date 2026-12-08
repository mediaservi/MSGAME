/* MSGAME · OnRide · MÚSICA DINÁMICA de los viajes 3D (v41.8) · mediaservi.com · GPL-3.0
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
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const CON = ['volcan', 'madmine', 'mevisky', 'wildwaters', 'cybertrip', 'holidayworld'];
  const XF = 2.2, XA = 2.0;   /* fundidos: cambio de tema y capas de ambiente (s) */
  let AC = null;
  const ctx = () => { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { AC = new C({ latencyHint: 'playback' }); } catch (e) { try { AC = new C(); } catch (e2) { return null; } } } return AC; };
  /* el navegador solo deja sonar audio tras un toque: el primero que haya, lo despierta */
  const despierta = () => { const A = ctx(); if (A && A.state === 'suspended' && VIVO) A.resume().catch(() => {}); };
  ['pointerdown', 'keydown', 'touchend'].forEach(e => addEventListener(e, despierta, { capture: true, passive: true }));
  let VIVO = null;   /* el motor que está sonando (solo uno a la vez) */

  const json = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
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
    try { const pa = A.createBiquadFilter(); pa.type = 'highpass'; pa.frequency.value = 85; pa.Q.value = .7; const lim = A.createDynamicsCompressor(); lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 10; lim.attack.value = .005; lim.release.value = .3; const pos = A.createGain(); pos.gain.value = .62; sal.connect(pa); pa.connect(lim); lim.connect(pos); pos.connect(A.destination); }   /* el limitador del navegador sube solo unos 4 dB: se compensa */ catch (e) { sal.connect(A.destination); }
    const dur = () => { const d = +ctrl.duration; return isFinite(d) && d > 0 ? d : 60; };
    /* «12», «-5», «derrumbe+2.5», «freno.b» → segundos del viaje (null si no se puede) */
    const T = v => { if (v == null) return null; if (typeof v === 'number') return v < 0 ? dur() + v : v;
      const m = /^([a-zñ0-9_]+)(\.b)?([+-][\d.]+)?$/i.exec(String(v).trim()); if (!m || !ruta || !ruta[m[1]]) return null; return ruta[m[1]][m[2] ? 'b' : 'a'] + (m[3] ? parseFloat(m[3]) : 0); };
    const url = p => base + p.f;

    /* guion de temas: cada pieza con su inicio en el reloj del viaje */
    function guion() { const L = []; let t0 = 0;
      if (cfg.intro) { L.push({ p: cfg.intro, ini: 0, sig: cfg.durante && cfg.durante.pegado !== false }); t0 = cfg.intro.dur - (cfg.durante && cfg.durante.pegado !== false ? 0 : XF * .7); }
      if (cfg.durante) L.push({ p: cfg.durante, ini: Math.max(0, t0), loop: true });
      (cfg.tramos || []).forEach(tr => { const e = T(tr.en); if (e != null) L.push({ p: tr, ini: e, loop: true }); });
      if (cfg.outro) L.push({ p: cfg.outro, ini: Math.max(0, dur() - cfg.outro.dur), fin: true });
      return L.sort((a, b) => a.ini - b.ini); }
    let G = guion(), dUlt = dur();

    const voces = new Set(); let tema = null, temaPieza = null, capas = new Map(), tPrev = -1, aPrev = 0, parado = false;
    function voz(b, p, off, cuando, vol, fundeEn, loop, mus) { const s = A.createBufferSource(), g = A.createGain(); s.buffer = b;
      if (loop) { s.loop = true; const lz = p.lazo || [0, b.duration]; s.loopStart = Math.min(lz[0], b.duration - .05); s.loopEnd = Math.min(lz[1], b.duration);
        if (off >= s.loopEnd) off = s.loopStart + (off - s.loopStart) % Math.max(.05, s.loopEnd - s.loopStart); }
      if (!loop && off >= b.duration) return null;
      g.gain.value = fundeEn ? 0 : vol; if (fundeEn) { g.gain.setValueAtTime(0, cuando); g.gain.linearRampToValueAtTime(vol, cuando + fundeEn); }
      s.connect(g); g.connect(mus ? salM : sal); s.start(cuando, Math.max(0, off)); const v = { s, g, f: p.f }; voces.add(v); s.onended = () => voces.delete(v); return v; }
    function calla(v, f) { if (!v) return; const n = A.currentTime; try { v.g.gain.cancelScheduledValues(n); v.g.gain.setValueAtTime(v.g.gain.value, n); v.g.gain.linearRampToValueAtTime(0, n + f); v.s.stop(n + f + .05); } catch (e) {} }
    function callaTodo(f) { voces.forEach(v => calla(v, f)); tema = null; temaPieza = null; capas = new Map(); }

    /* qué pieza toca en el instante t */
    const toca = t => { let x = null; for (const g of G) if (g.ini <= t + 1e-3) x = g; return x; };
    const rotulo = g => { try { window.ORMUSICA.actual = g && g.p.t ? { t: g.p.t, a: g.p.a || '' } : null; window.ORMUSICA.alCambiar && window.ORMUSICA.alCambiar(window.ORMUSICA.actual); } catch (e) {} };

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

    /* prepara lo primero que va a sonar y luego el resto, sin bloquear */
    const orden = [cfg.intro, cfg.durante].concat(cfg.tramos || [], [cfg.outro], cfg.amb || [], cfg.fx || []).filter(p => p && p.f);
    orden.reduce((pr, p) => pr.then(() => buffer(url(p))), Promise.resolve());

    const M = {
      get info() { return { id, tema: temaPieza && temaPieza.p.f, programada: programada && programada.g.p.f, capas: [...capas.keys()].map(i => cfg.amb[i].f), voces: [...voces].map(v => v.f).join(','), ctx: A.state, t: +ctrl.currentTime || 0 }; },
      tic() { if (parado) return; const t = +ctrl.currentTime || 0, pausa = !!ctrl.paused && !ctrl.ended;
        if (pausa) { if (A.state === 'running') A.suspend().catch(() => {}); return; }
        if (A.state === 'suspended') { A.resume().catch(() => {}); }
        if (A.state !== 'running') return;
        const d = dur(); if (Math.abs(d - dUlt) > .5) { dUlt = d; G = guion(); const igual = x => x && G.find(g => g.p === x.p) || null; temaPieza = igual(temaPieza); if (programada) programada.g = igual(programada.g) || programada.g; }   /* la duración llega cuando el viaje acaba de cargar: se recoloca el guion sin cortar lo que suena */
        /* salto (otra vez, centrar a mano el reloj…): se recoloca todo al instante */
        const dA = A.currentTime - aPrev; aPrev = A.currentTime; const salto = tPrev >= 0 && (t < tPrev - .3 || t > tPrev + Math.max(1.5, dA * 3 + .5));
        if (salto) { callaTodo(.25); programada = null; }
        if (ctrl.ended || t >= d - .01) { tPrev = t; return; }   /* al llegar, el final sigue sonando hasta acabar */
        const g = toca(t); if (g && g !== temaPieza) pon(g, t, salto || tPrev < 0);
        capasEn(t, salto || tPrev < 0); tPrev = t; },
      quita() { parado = true; const n = A.currentTime; voces.forEach(v => calla(v, .6)); setTimeout(() => { try { sal.disconnect(); salM.disconnect(); } catch (e) {} if (VIVO === M) { VIVO = null; if (A.state === 'running') A.suspend().catch(() => {}); } }, 900); rotulo(null); }
    };
    return M;
  }

  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => {
    const V = montaAntes(id, S, op); if (!V || CON.indexOf(id) < 0) return V;
    const raiz = (op && op.raiz) || '../', base = raiz + 'packs/onride/' + id + '/musica/';
    let mot = null, vivo = true;
    json(base + 'musica.json').then(cfg => { if (!vivo) return null;
      if (cfg && window.ORMUSICA && typeof ORMUSICA.filtro === 'function') try { cfg = ORMUSICA.filtro(id, cfg) || cfg; } catch (e) {}   /* v46.1 · la estación de cada viaje quita los pitidos y aplausos que ya pone ella */
      if (!cfg || cfg.pendiente) { try { if (typeof musicaMenu === 'function') musicaMenu(true); } catch (e) {} return null; }   /* sin música propia: la radio de siempre */
      const usaRuta = JSON.stringify(cfg).match(/"(en|desde|hasta)":"/);
      return (usaRuta ? json(raiz + 'packs/onride/' + id + '/ruta.json') : Promise.resolve(null)).then(r => {
        if (!vivo) return; mot = motor(id, cfg, tiemposRuta(r), base, V.ctrl); if (!mot) return;
        if (VIVO && VIVO !== mot) VIVO.quita(); VIVO = mot; despierta();
        /* la radio del menú se calla mientras suena la música del viaje (vuelve sola al volver al menú) */
        try { if (typeof menuAud !== 'undefined') menuAud.pause(); if (typeof fmFx !== 'undefined') fmFx.pause(); } catch (e) {} });   /* v42.8 · también la sintonía o la cortinilla de ONRIDE FM */
    });
    const av = V.avanza, qu = V.quita;
    V.avanza = function (dt, B) { const r = av.apply(this, arguments); if (mot) mot.tic(); return r; };
    V.quita = function () { vivo = false; if (mot) mot.quita(); mot = null; return qu.apply(this, arguments); };
    return V;
  };
  window.ORMUSICA = { CON, actual: null, alCambiar: null, ctx, get info() { return VIVO ? VIVO.info : null; } };
})();
