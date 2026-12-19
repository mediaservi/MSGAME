/* OnRide · MOON EXPLORER · sonido, música y voz (v53.76, BETA) · mediaservi.com · GPL-3.0
   ORMUNDOS.moonexplorer.sonido(raiz, idioma) → { pausa(b), avanza(dt), fx(nombre, pan, vol), musica(modo), casco(b), respira(v), cohete(v), motor(v), voz(id), quita() } | null
   · Todo sale de un AudioContext propio; la página lo mete en su bus común (ORBUS, grupo «viaje»), al que se le pide que deje pasar los graves. Los efectos son de la biblioteca común (packs/comun/fx).
   · Música propia, generada aquí (sin archivos ni licencias): «cine» (pianola de película muda, acto 1), «espacio» (colchón lento con campanas) y «base» (más cálida, con pulso).
   · En la superficie no hay aire: con el casco puesto los efectos suenan apagados, como a través del traje; la respiración y la radio, no.
   · Voz de Mevi: packs/onride/moonexplorer/voz/<idioma>/<id>.m4a. Si el archivo no está, suena el pitido de radio y queda el subtítulo. */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.moonexplorer) return;
  const ME = ORMUNDOS.moonexplorer, cl = ME.cl;
  const FXS = { canon: 'canonazo.mp3', whoosh: 'whoosh-scifi.mp3', portal: 'portal.mp3', pop: 'pop-grave.mp3', sorpresa: 'sorpresa.mp3', ooh: 'ooh.mp3', pato: 'pato-cuac.mp3', magia: 'magia-acierto.mp3', nivel: 'nivel.mp3',
    burbuja: 'burbuja.mp3', runa: 'runa-enciende.mp3', metal: 'aro-metal.mp3', carga: 'laser-carga.mp3', paso1: 'mevi-paso-1.mp3', paso2: 'mevi-paso-2.mp3', victoria: 'victoria.mp3', clic: 'ruleta-clic.mp3', caja: 'caja-1.mp3', puerta: 'piedra-puerta.mp3', timbre: 'telefono-timbre.mp3', cristal: 'cristal-1.mp3' };
  const mtof = n => 440 * Math.pow(2, (n - 69) / 12);

  ME.sonido = function (raiz, idi) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; let A; try { A = new AC(); } catch (e) { return null; } try { if (window.ORBUS && ORBUS.graves) ORBUS.graves(A, 30); } catch (e) {}   /* el bus común recorta por debajo de 100 Hz: se baja a 30 para que el cañonazo y el retumbo conserven el grave */
    const sal = A.createGain(); sal.gain.value = 0; sal.connect(A.destination); sal.gain.setTargetAtTime(1, A.currentTime, .4);
    /* los efectos pasan por un filtro: abierto dentro de la base y en la cápsula, cerrado con el casco puesto */
    const traje = A.createBiquadFilter(); traje.type = 'lowpass'; traje.frequency.value = 18000; traje.Q.value = .4; traje.connect(sal);
    const mus = A.createGain(); mus.gain.value = .5; mus.connect(sal);
    const eco = A.createDelay(1.2), ecoG = A.createGain(), ecoF = A.createBiquadFilter(); eco.delayTime.value = .46; ecoG.gain.value = .38; ecoF.type = 'lowpass'; ecoF.frequency.value = 1800; eco.connect(ecoF); ecoF.connect(ecoG); ecoG.connect(eco); ecoG.connect(mus);
    const ruido = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const pan = (g, p) => { if (!A.createStereoPanner) return g; const q = A.createStereoPanner(); q.pan.value = cl(p || 0, -1, 1); g.connect(q); return q; };
    const capa = (tipo, f, Q, a) => { const s = A.createBufferSource(), fi = A.createBiquadFilter(), g = A.createGain(); s.buffer = ruido; s.loop = true; fi.type = tipo; fi.frequency.value = f; fi.Q.value = Q || .7; g.gain.value = 0; s.connect(fi); fi.connect(g); g.connect(a || traje); s.start(0, Math.random()); return { g, f: fi }; };
    const trueno = capa('lowpass', 90, .9, sal), silbo = capa('bandpass', 900, .5, sal), aire = capa('bandpass', 1300, .9, sal), rueda = capa('lowpass', 220, .8), chorro = capa('bandpass', 2400, .6);
    /* motor eléctrico del todoterreno: dos sierras filtradas */
    const mo = A.createOscillator(), mo2 = A.createOscillator(), mf = A.createBiquadFilter(), mg = A.createGain(); mo.type = 'sawtooth'; mo2.type = 'square'; mo.frequency.value = 70; mo2.frequency.value = 141; mf.type = 'lowpass'; mf.frequency.value = 500; mg.gain.value = 0; mo.connect(mf); mo2.connect(mf); mf.connect(mg); mg.connect(traje); mo.start(); mo2.start();
    const MU = {}, FX = (raiz || '../') + 'packs/comun/fx/'; let vivo = true;
    Object.keys(FXS).forEach(k => fetch(FX + FXS[k]).then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => { const p = A.decodeAudioData(b, ok, ko); if (p && p.then) p.then(ok, ko); })).then(b => { MU[k] = b; }).catch(() => {}));
    const toca = (n, vol, p, vel, seco) => { const b = MU[n]; if (!b || A.state !== 'running') return false; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = vel || 1; g.gain.value = vol; s.connect(g); pan(g, p).connect(seco ? sal : traje); s.start(); return true; };
    const nota = (f, vol, dur, tipo, f2, p, dst, t0) => { if (A.state !== 'running') return; const o = A.createOscillator(), g = A.createGain(), t = t0 || A.currentTime; o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); (dst ? g : pan(g, p)).connect(dst || traje); o.start(t); o.stop(t + dur + .05); };

    /* ---- música generada: un planificador que va escribiendo notas un poco por delante del reloj ---- */
    let modo = '', tSig = 0, paso = 0, volM = 0;
    const piano = (n, t, v, dur) => { [1, 2.01, 3.02].forEach((h, i) => nota(mtof(n) * h, v * [.5, .22, .08][i], dur || .5, i ? 'sine' : 'triangle', 0, 0, mus, t)); };
    const colchon = (ns, t, dur, v) => ns.forEach((n, i) => { [-4, 5].forEach(dt => { const o = A.createOscillator(), g = A.createGain(), f = A.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = mtof(n); o.detune.value = dt + i; f.type = 'lowpass'; f.frequency.value = 650; f.Q.value = .5;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .35); g.gain.linearRampToValueAtTime(v * .8, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur + 1.5); o.connect(f); f.connect(g); g.connect(mus); g.connect(eco); o.start(t); o.stop(t + dur + 1.6); }); });
    const campana = (n, t, v) => { [1, 2.76, 5.4].forEach((h, i) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = mtof(n) * h; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * [1, .3, .1][i], t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 3.2 - i); o.connect(g); g.connect(mus); g.connect(eco); o.start(t); o.stop(t + 3.4); }); };
    const CINE = [[48, [64, 67, 72]], [43, [62, 65, 71]], [45, [64, 69, 72]], [41, [60, 65, 69]], [48, [64, 67, 72]], [45, [60, 64, 69]], [50, [62, 65, 69]], [43, [59, 62, 67]]], MEL = [76, 79, 84, 83, 79, 76, 77, 81, 84, 81, 77, 74, 76, 72, 74, 71];
    const ESP = [[45, 52, 59, 60, 64], [41, 48, 57, 60, 64], [48, 55, 59, 62, 67], [43, 50, 57, 59, 62]], BAS = [[50, 57, 61, 64, 66], [43, 50, 59, 62, 66], [45, 52, 61, 64, 68], [47, 54, 57, 62, 66]], PEN = [69, 72, 74, 76, 79, 81, 84];
    function compone() { if (A.state !== 'running' || !modo) return; const n = A.currentTime; if (tSig < n) { tSig = n + .08; }
      while (tSig < n + .6) { const t = tSig;
        if (modo === 'cine') { const c = CINE[(paso >> 2) % CINE.length], b = paso % 4;   /* pianola: bajo y acorde alternos, con una melodía saltarina */
          if (b % 2 === 0) piano(c[0] - (b ? 5 : 0), t, .16, .45); else c[1].forEach(x => piano(x, t, .07, .22)); if (paso % 2 === 0 || (paso * 7) % 5 === 0) piano(MEL[(paso >> 1) % MEL.length], t + (paso % 3 ? 0 : .13), .1, .3); tSig += .26; }
        else { const L = modo === 'base' ? BAS : ESP, c = L[paso % L.length], dur = modo === 'base' ? 6 : 8; colchon(c, t, dur, modo === 'base' ? .02 : .024);
          for (let i = 0; i < (modo === 'base' ? 5 : 3); i++) if (Math.random() < .75) campana(PEN[(Math.random() * PEN.length) | 0] + (modo === 'base' ? 2 : 0) - (Math.random() < .3 ? 12 : 0), t + .5 + Math.random() * (dur - 1), .035);
          if (modo === 'base') for (let i = 0; i < 12; i++) nota(mtof(c[0] - 12), .05, .25, 'sine', 0, 0, mus, t + i * .5);
          tSig += dur; }
        paso++; } }
    let tResp = 0, vResp = 0, vozAct = null, baja = 1;   /* baja: la música cede mientras habla Mevi y vuelve al acabar la frase */
    const SN = { A,
      pausa(b) { if (!vivo) return; try { if (b) A.suspend(); else A.resume(); } catch (e) {} },
      avanza(dt) { compone(); const n = A.currentTime; mus.gain.setTargetAtTime(volM * baja, n, .5);
        /* respiración dentro del casco: inspira (más agudo) y espira (más grave), unos 14 ciclos por minuto */
        tResp += dt; const f = (tResp % 4.2) / 4.2, ins = f < .42 ? Math.sin(f / .42 * Math.PI) : 0, esp = f > .5 ? Math.sin((f - .5) / .5 * Math.PI) : 0; aire.g.gain.setTargetAtTime(vResp * (ins * .05 + esp * .034), n, .05); aire.f.frequency.setTargetAtTime(ins > 0 ? 1700 : 950, n, .1); },
      musica(m, vol) { if (m !== modo) { modo = m; paso = 0; tSig = A.currentTime + (m ? .3 : 0); } volM = m ? (vol == null ? .5 : vol) : 0; },
      casco(b) { traje.frequency.setTargetAtTime(b ? 520 : 18000, A.currentTime, .25); vResp = b ? 1 : 0; },
      cohete(v, agudo) { const n = A.currentTime; trueno.g.gain.setTargetAtTime(v * .5, n, .12); trueno.f.frequency.setTargetAtTime(70 + 110 * v, n, .2); silbo.g.gain.setTargetAtTime((agudo || 0) * .09, n, .2); silbo.f.frequency.setTargetAtTime(500 + 1500 * (agudo || 0), n, .3); },
      chorro(v) { chorro.g.gain.setTargetAtTime(v * .16, A.currentTime, .05); },
      motor(v, rod) { const n = A.currentTime, k = cl(Math.abs(v) / 7, 0, 1); mg.gain.setTargetAtTime(rod ? .012 + .03 * k : 0, n, .15); mo.frequency.setTargetAtTime(60 + 90 * k, n, .15); mo2.frequency.setTargetAtTime(121 + 182 * k, n, .15); rueda.g.gain.setTargetAtTime(rod ? .2 * k : 0, n, .12); },
      fx(n, p, vol, vel) { vol = vol == null ? 1 : vol;
        if (n === 'canon') { if (!toca('canon', 1.1 * vol, 0, .8, true)) nota(90, .5, 1.2, 'sine', 30, 0, sal); nota(55, .5 * vol, 1.6, 'sine', 28, 0, sal); try { if (window.ORBUS && ORBUS.duck) ORBUS.duck(8, .5, 2); } catch (e) {} return; }
        if (n === 'boing') { nota(180, .22 * vol, .5, 'sine', 620, p, sal); nota(360, .08 * vol, .5, 'triangle', 1240, p, sal); return; }
        if (n === 'bum') { nota(110, .4 * vol, .5, 'sine', 38, p, sal); toca('caja', .5 * vol, p, .6, true); return; }
        if (n === 'radio') { nota(1320, .035 * vol, .09, 'square', 0, 0, sal); nota(990, .03 * vol, .07, 'square', 0, 0, sal, A.currentTime + .1); return; }
        if (n === 'ding') { nota(1760, .07 * vol, 1.4, 'sine', 0, p, sal); nota(2637, .025 * vol, .9, 'sine', 0, p, sal); return; }
        if (n === 'tic') { nota(900, .05 * vol, .05, 'square', 0, p, sal); return; }
        if (n === 'siseo') { const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime; s.buffer = ruido; f.type = 'highpass'; f.frequency.value = 3200; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16 * vol, t + .15); g.gain.exponentialRampToValueAtTime(.0005, t + (vel || 2.4)); s.connect(f); f.connect(g); g.connect(sal); s.start(t, Math.random()); s.stop(t + (vel || 2.4) + .1); return; }
        if (n === 'paso') { if (!toca(Math.random() < .5 ? 'paso1' : 'paso2', .16 * vol, p, .7 + Math.random() * .2)) nota(120, .05 * vol, .09, 'sine', 60, p); return; }
        if (n === 'ok') { [0, 4, 7, 12].forEach((s, i) => nota(mtof(72 + s), .09 * vol, .5, 'triangle', 0, 0, sal, A.currentTime + i * .09)); toca('magia', .35 * vol, 0, 1, true); return; }
        if (!toca(n, .5 * vol, p, vel)) { /* sin el archivo: un toque corto para no dejar el momento mudo */ nota(500, .05 * vol, .15, 'sine', 250, p); } },
      /* voz de Mevi: el archivo del idioma o, si falta, el pitido de la radio */
      voz(id) { SN.fx('radio'); const u = (raiz || '../') + 'packs/onride/moonexplorer/voz/' + idi + '/' + id + '.m4a?v=' + ME.VER;
        fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, ko) => { const p = A.decodeAudioData(b, ok, ko); if (p && p.then) p.then(ok, ko); })).then(b => { if (!vivo || A.state !== 'running') return;
          if (vozAct) { try { vozAct.stop(); } catch (e) {} } const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; g.gain.value = 1.5; s.connect(g); g.connect(sal); s.start(); vozAct = s; baja = .55; s.onended = () => { if (vozAct === s) { vozAct = null; baja = 1; } }; }).catch(() => {}); },
      reposo() { SN.cohete(0, 0); SN.chorro(0); SN.motor(0, false); },
      quita() { vivo = false; try { sal.gain.setTargetAtTime(0, A.currentTime, .08); setTimeout(() => { try { A.close(); } catch (e) {} }, 400); } catch (e) {} } };
    return SN; };
})();
