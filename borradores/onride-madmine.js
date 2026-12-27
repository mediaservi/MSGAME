/* OnRide · MADMINE — tren minero de aventura en circuito cerrado (v2):
   estación del Oeste → cañón → mina de gemas con derrumbe → pozo en espiral → mundo subterráneo → ascensor de mina → salida a la luz → vuelta a la estación.
   Se cuelga de ORMUNDOS (onride-mundos.js): ORMUNDOS.monta('madmine', escena, { mevi, raiz, R, cam }) → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }

   Recursos en packs/onride/madmine/ (se generan con fuentes/onride-madmine/, ver su LEEME):
     ruta.json    muestras cada 0,5 m: posición, marco, velocidad, zona (0 cañón · 1 mina · 2 pozo · 3 caverna · 4 túnel y ascensor · 5 cañón de vuelta),
                  luz del cielo y del sol en el asiento, tramos sin vía (salto y ascensor) y eventos
     mina.glb     terreno troceado (e_* exterior · t_* galerías por tramo · c_* caverna); color de vértice: r oclusión · g cielo visible · b caverna · a sol
     props.json   atrezo colocado sobre la roca (gemas, cristales, setas, estalactitas, faroles, entibado) y el suelo bajo la vía
     atrezo.glb   modelos CC0 simplificados
     topo.glb     el topo minero: piel de una pieza con esqueleto, casco, gafas, pañuelo y pico
     tex/         texturas: <nombre>_1 color · <nombre>_2 normal XY + rugosidad

   Este archivo es el motor (terreno, cielo, luz, vía, vagoneta, Mevi, gálibo, sonido). El decorado y las escenas van en onride-madmine-escenas.js, que se carga solo.
   GÁLIBO: nada del decorado puede entrar en la caja que barre la vagoneta (ORMUNDOS.madmine.GALIBO); `galibo(p)` lo comprueba para cualquier punto. */
(function () {
  if (!window.ORMUNDOS) return;
  const TAU = Math.PI * 2, cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
  const VER = '53.85';
  const GEMA = [0xb45cff, 0x38e070, 0xff3d4f, 0x7d6bff];   /* amatista, esmeralda, rubí y violeta azulado, como en el cartel */
  /* caja libre alrededor de la vía, en el marco de cada muestra (m): a los lados, por debajo y por encima del raíl, y por detrás y por delante del asiento */
  const GALIBO = { lado: 1.2, bajo: -.2, alto: 2.9, atras: 1.5, delante: 1.7 };
  const OJO = 1.25, OX = .27;        /* el asiento: altura de los ojos sobre el raíl y desplazamiento a la derecha (Mevi va a la izquierda) */

  function poster() { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d');
    let g = x.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#2c5f9e'); g.addColorStop(.5, '#f2a96a'); g.addColorStop(1, '#7a3018'); x.fillStyle = g; x.fillRect(0, 0, 480, 280);
    x.fillStyle = '#a8492a'; x.beginPath(); x.moveTo(0, 280); x.lineTo(0, 120); x.lineTo(70, 118); x.lineTo(80, 150); x.lineTo(150, 150); x.lineTo(160, 96); x.lineTo(260, 92); x.lineTo(270, 130); x.lineTo(480, 128); x.lineTo(480, 280); x.fill();
    x.fillStyle = '#6e2a16'; for (let i = 0; i < 6; i++) x.fillRect(0, 160 + i * 18, 480, 4);
    x.fillStyle = '#1a0d08'; x.beginPath(); x.arc(330, 230, 52, Math.PI, 0); x.lineTo(382, 280); x.lineTo(278, 280); x.fill();
    x.fillStyle = '#6b4424'; x.fillRect(272, 172, 12, 108); x.fillRect(376, 172, 12, 108); x.fillRect(266, 168, 128, 12);
    GEMA.forEach((c, i) => { x.fillStyle = '#' + c.toString(16).padStart(6, '0'); x.shadowColor = x.fillStyle; x.shadowBlur = 14; x.beginPath(); const cx = 300 + i * 18, cy = 258 - (i % 2) * 10; x.moveTo(cx, cy - 14); x.lineTo(cx + 6, cy); x.lineTo(cx, cy + 8); x.lineTo(cx - 6, cy); x.fill(); });
    x.shadowBlur = 0; x.strokeStyle = '#3a2a20'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 262); x.quadraticCurveTo(150, 200, 300, 268); x.stroke();
    x.fillStyle = '#fff'; x.font = '900 50px Russo, sans-serif'; x.textAlign = 'center'; x.shadowColor = '#ff7a1a'; x.shadowBlur = 16; x.fillText('MADMINE', 200, 70);
    x.shadowBlur = 0; x.font = '400 19px "Share Tech Mono", monospace'; x.fillStyle = '#ffe2c0'; x.fillText('TREN MINERO · 3D', 200, 96); return cv.toDataURL('image/jpeg', .86); }

  /* ---------- el recorrido: vectores, tiempos y la rejilla del gálibo ---------- */
  function prepara(T, r) { const N = r.V.length, v3 = (a, i) => new T.Vector3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]);
    const P = [], F = [], U = [], Lt = [], tAc = new Float32Array(N), plano = a => Array.isArray(a[0]) ? a.flat() : a, rP = plano(r.P), rF = plano(r.F), rU = plano(r.U);
    for (let i = 0; i < N; i++) { P.push(v3(rP, i)); F.push(v3(rF, i).normalize()); U.push(v3(rU, i).normalize()); Lt.push(new T.Vector3().crossVectors(F[i], U[i]).normalize()); }
    for (let i = 1; i < N; i++) tAc[i] = tAc[i - 1] + r.paso / Math.max(.08, (r.V[i] + r.V[i - 1]) / 2);
    const E = {}; r.ev.forEach(e => { E[e.t] = e; });
    const R = { N, P, F, U, L: Lt, V: r.V, zona: r.zona, paso: r.paso, tAc, dur: tAc[N - 1], ev: r.ev, E, cav: r.hall, mar: r.mar, mesa: r.mesa, largo: r.L, sinvia: r.sinvia || [], asc: r.asc, sol: r.sol, cielo: r.cielo || [], sombra: r.sombra || [] };
    R.sinVia = s => R.sinvia.some(h => s > h[0] && s < h[1]);
    R.tDe = s => { const x = cl(s / R.paso, 0, N - 1), i = Math.min(N - 2, Math.floor(x)); return lerp(tAc[i], tAc[i + 1], x - i); };
    /* rejilla de muestras (celdas de 4 m) para saber deprisa qué tramo de vía pasa cerca de un punto */
    const CEL = 4, H = new Map(), kk = (x, y, z) => (Math.floor(x / CEL) + 512) + (Math.floor(y / CEL) + 512) * 1024 + (Math.floor(z / CEL) + 512) * 1048576;
    for (let i = 0; i < N; i++) { const k = kk(P[i].x, P[i].y, P[i].z); let a = H.get(k); if (!a) H.set(k, a = []); a.push(i); }
    /* v52.2 · EL SALTO: rampa que sube (hr) hasta el despegue, arco con ralentí en lo alto (la V de ruta.json baja a 4 m/s) y caída que acelera.
       hVuelo(s) = altura de la vagoneta sobre el raíl en s; el arco es una parábola en el TIEMPO (se empalma con la pendiente de la rampa, con tope por el techo) */
    const VU = E.vuelo;
    if (VU) { const s0 = VU.a - VU.rampa, tA = R.tDe(VU.a), tB = R.tDe(VU.b), TF = tB - tA, V0 = R.V[Math.round(VU.a / R.paso)], Hp = Math.min(VU.h - VU.hr * .5, (VU.hr + 2 * VU.hr / VU.rampa * V0 * TF) / 4);
      R.vuelo = { s0, tA, tB, TF, Hp, tRampa: R.tDe(s0) };
      R.hRampa = s => s > s0 && s <= VU.a ? VU.hr * Math.pow((s - s0) / VU.rampa, 2) : 0;
      R.tau = tt => cl((tt - tA) / TF, 0, 1);
      R.hVuelo = s => { if (s <= s0 || s >= VU.b) return 0; if (s <= VU.a) return R.hRampa(s); const u = R.tau(R.tDe(s)); return VU.hr * (1 - u) + 4 * Hp * u * (1 - u); }; R.vuelo.cabB = .55 * Math.atan(-R.hVuelo(VU.b - .5) / .5);
      /* v53.22 · MM-65 · la spline entre el despegue y el aterrizaje se abomba hacia la derecha (Josep 27-12: «si siguiera la trayectoria actual caería por el hueco, hacia la derecha»): se mide la desviación lateral de la spline respecto a la cuerda despegue→aterrizaje; en el punto de máxima desviación estalla la carga de la pared (sección 12 de las escenas) y su onda recoloca la vagoneta sobre la cuerda — ver el empuje en donde() */
      { const ia = Math.round(VU.a / R.paso), ib = Math.round(VU.b / R.paso), A = P[ia], Bp = P[ib]; let mx = -1, sMx = VU.a;
        for (let i = ia; i <= ib; i++) { const lam = (i - ia) / Math.max(1, ib - ia), dx = A.x + (Bp.x - A.x) * lam - P[i].x, dz = A.z + (Bp.z - A.z) * lam - P[i].z, d = Math.hypot(dx, dz); if (d > mx) { mx = d; sMx = i * R.paso; } }
        R.vuelo.devMax = mx; R.vuelo.empujeS = sMx; R.vuelo.tEmpuje = R.tDe(sMx); R.vuelo.A = A; R.vuelo.Bp = Bp; } }
    const d = new T.Vector3(), sal = E.salto;
    /* galibo(p, margen, salvo): ¿el punto p (coordenadas del mundo) invade la caja de la vagoneta en algún tramo? Devuelve null o { i, lado, alto, av }.
       `salvo` = [i0, i1]: muestras que no cuentan (para lo que pertenece a ese mismo tramo, como sus propios caballetes) */
    R.galibo = (p, m, salvo) => { m = m || 0; const cx = Math.floor(p.x / CEL), cy = Math.floor(p.y / CEL), cz = Math.floor(p.z / CEL);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const lis = H.get((cx + a + 512) + (cy + b + 512) * 1024 + (cz + c + 512) * 1048576); if (!lis) continue;
        for (let n = 0; n < lis.length; n++) { const i = lis[n]; if (salvo && i >= salvo[0] && i <= salvo[1]) continue; d.subVectors(p, P[i]); const av = d.dot(F[i]); if (av < -GALIBO.atras - m - .3 || av > GALIBO.delante + m + .3) continue;
          const s = i * R.paso, enAsc = R.asc && s >= E.ascensor.a && s <= E.ascensor.b; if (!enAsc && Math.abs(av) > .3) continue;       /* en la vía normal cada muestra responde de su rebanada; en el ascensor, de toda la jaula */
          const la = d.dot(Lt[i]); if (Math.abs(la) > GALIBO.lado + m) continue; let al = d.dot(U[i]), techo = GALIBO.alto, bajo = GALIBO.bajo;
          if (VU) { if (s > VU.a - VU.rampa - 1 && s < VU.b + 1) { techo += R.hVuelo(Math.min(s, VU.b)) + .4; if (s < VU.a) bajo += R.hRampa(s); } }                  /* la rampa y el arco del salto */
          else if (sal && s > sal.a - 1 && s < sal.b + 1) { const u = cl((s - sal.a) / (sal.b - sal.a), .12, .88); techo += sal.h * 4 * u * (1 - u) + .4; }
          if (al > bajo - m && al < techo + m) return { i, lado: la, alto: al, av }; } }
      return null; };
    return R; }

  /* v50.7 · CADENA DE LA SUBIDA: viga central con cremallera de trinquete y cajones de cabeza, eslabones que avanzan a la velocidad de la subida
     (un InstancedMesh) y el enganche bajo el vehículo. fr[i] = {p (eje de la cadena), f, u} cada ds metros; en total +3 llamadas de dibujo. */
  const cadV = (x, y, z) => new THREE.Vector3(x, y, z); let cadMb = null;
  function cadCaja(L, w, h, l, p, s, u, f, dx, dy, dz) { const T = THREE, g = new T.BoxGeometry(w, h, l); if (!cadMb) cadMb = new T.Matrix4(); cadMb.makeBasis(s, u, cadV(-f.x, -f.y, -f.z)); cadMb.setPosition(p.x + s.x * dx + u.x * dy + f.x * dz, p.y + s.y * dx + u.y * dy + f.y * dz, p.z + s.z * dx + u.z * dy + f.z * dz); g.applyMatrix4(cadMb); L.push(g); }
  function cadUne(lista, geos) { const T = THREE, pos = [], nor = [], idx = []; lista.forEach(g => { const b = pos.length / 3, p = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(nn.getX(i), nn.getY(i), nn.getZ(i)); } for (let i = 0; i < g.index.count; i++) idx.push(b + g.index.getX(i)); g.dispose(); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); geos.push(g); return g; }
  /* el enganche: el perro del carro que agarra la cadena, sus dos uñas de trinquete y el vástago hasta el casco; y0 = altura del eje de la cadena en el sistema del vehículo */
  function hazGancho(T, y0, mat, geos) { const L = [], I = cadV(1, 0, 0), J = cadV(0, 1, 0), Kz = cadV(0, 0, -1), c0 = cadV(0, 0, 0);
    cadCaja(L, .09, .3, .3, c0, I, J, Kz, 0, y0 + .15, 0); cadCaja(L, .2, .035, .34, c0, I, J, Kz, 0, y0 + .02, 0); [-1, 1].forEach(sg => cadCaja(L, .03, .13, .28, c0, I, J, Kz, sg * .135, y0 + .08, .02)); cadCaja(L, .05, .1, .12, c0, I, J, Kz, 0, y0 + .33, 0);
    const m = new T.Mesh(cadUne(L, geos), mat); m.frustumCulled = false; m.visible = false; return m; }
  function hazCadena(T, fr, ds, mViga, mEsl, geos) {
    const n = fr.length, Lc = (n - 1) * ds, NE = Math.max(2, 2 * Math.round(Lc / .2 / 2)), PE = Lc / NE, DIENTE = 1.2, mb = new T.Matrix4(), V = cadV;
    const en = (u0, o) => { const f = Math.min(n - 2, Math.max(0, u0 / ds)), i = Math.floor(f), t = f - i, a = fr[i], b = fr[i + 1]; o.p.lerpVectors(a.p, b.p, t); o.f.lerpVectors(a.f, b.f, t).normalize(); o.u.lerpVectors(a.u, b.u, t).normalize(); o.s.crossVectors(o.f, o.u).normalize(); o.u.crossVectors(o.s, o.f); return o; };
    const M = { p: V(0, 0, 0), f: V(0, 0, 0), u: V(0, 0, 0), s: V(0, 0, 0) }, L = [];
    /* viga con dientes de trinquete a cada lado y un cajón en cada extremo (por donde la cadena se hunde) */
    for (let i = 0; i < n; i++) { const q = fr[i]; M.p.copy(q.p); M.f.copy(q.f); M.u.copy(q.u); M.s.crossVectors(q.f, q.u).normalize(); cadCaja(L, .2, .075, ds * 1.08, M.p, M.s, M.u, M.f, 0, -.07, 0); }
    for (let d = DIENTE * .5; d < Lc - .3; d += DIENTE) { en(d, M); [-1, 1].forEach(sg => { cadCaja(L, .045, .075, .17, M.p, M.s, M.u, M.f, sg * .14, .005, 0); cadCaja(L, .045, .04, .12, M.p, M.s, M.u, M.f, sg * .14, -.03, -.13); }); }
    [[0, -1], [Lc, 1]].forEach(e => { en(e[0], M); cadCaja(L, .5, .3, .55, M.p, M.s, M.u, M.f, 0, -.19, e[1] * .12); });
    const viga = new T.Mesh(cadUne(L, geos), mViga); viga.frustumCulled = false; viga.visible = false;
    /* eslabones: aros alargados, uno plano y el siguiente de canto */
    const gE = new T.TorusGeometry(.04, .0125, 4, 8); gE.rotateX(Math.PI / 2); gE.scale(1.6, 1.6, 2.7); geos.push(gE);
    const esl = new T.InstancedMesh(gE, mEsl, NE); esl.frustumCulled = false; esl.visible = false;
    const q1 = new T.Quaternion(), qA = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2), sc = V(1, 1, 1), X = { p: V(0, 0, 0), f: V(0, 0, 0), u: V(0, 0, 0), s: V(0, 0, 0) }; let fase = 0;
    const coloca = () => { for (let e = 0; e < NE; e++) { let u0 = (e * PE + fase) % Lc; if (u0 < 0) u0 += Lc; en(u0, X); mb.makeBasis(X.s, X.u, sc.copy(X.f).negate()); q1.setFromRotationMatrix(mb); if (e & 1) q1.multiply(qA); sc.setScalar(Math.max(.001, Math.min(1, u0 / .6, (Lc - u0) / .6))); mb.compose(X.p, q1, sc); esl.setMatrixAt(e, mb); } esl.instanceMatrix.needsUpdate = true; };
    return { viga, esl, Lc, DIENTE, add(W) { W.add(viga, esl); }, vis(b) { viga.visible = esl.visible = b; }, anima(dt, v) { fase += v * dt; coloca(); } };
  }

  /* ---------- sonido procedural ---------- */
  let RAIZ = '../';
  function sonido() { let A; try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } try { A.resume(); } catch (e) {}
    const M = A.createGain(); M.gain.value = .9; M.connect(A.destination);
    const nb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const br = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), e = br.getChannelData(0); let b = 0; for (let i = 0; i < e.length; i++) { b = (b + .02 * (Math.random() * 2 - 1)) / 1.02; e[i] = b * 3.5; }
    const capa = (buf, tipo, f, q) => { const s = A.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); const fl = A.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q || .7; const g = A.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(M); return { g, fl }; };
    const cadn = capa(nb, 'bandpass', 2600, 1.3), retumbo = capa(br, 'lowpass', 110), viento = capa(nb, 'bandpass', 700, .4), chirrido = capa(nb, 'bandpass', 3100, 9), derr = capa(br, 'lowpass', 420), agua = capa(nb, 'lowpass', 520), eco = capa(nb, 'bandpass', 240, .8), vapor = capa(nb, 'highpass', 2400, .5), cascada = capa(nb, 'bandpass', 900, .3), aire = capa(nb, 'bandpass', 900, 1.6);   /* aire: el silbido del salto */
    const golpe = (vol, f0, dur, pan) => { const t = A.currentTime, s = A.createBufferSource(); s.buffer = nb; const fl = A.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = f0; fl.Q.value = 1.4; const g = A.createGain(), p = A.createStereoPanner(); p.pan.value = cl(pan || 0, -1, 1);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(fl); fl.connect(g); g.connect(p); p.connect(M); s.start(t, Math.random()); s.stop(t + dur + .05); };
    /* v50.7 · trinquete de la subida: «clac» de chapa (ruido de 2-4 kHz, tonos metálicos sobre 400 Hz y un golpe seco de 200-300 Hz; nada por debajo de 150 Hz, que el altavoz pequeño no reproduce) y un «tac» flojo detrás; vel acelera el tono y sube el volumen */
    const trinq = (vel, vol) => { const t = A.currentTime, k = .88 + Math.min(vel, 8) / 8 * .3, v = 0.055 * (vol || 1) * (.7 + Math.min(vel, 8) / 8 * .3);   /* v52.3 · el clac de la cadena sobresalía de la música (Josep 13-12): -6 dB */
      [[0, 1], [.052, .42]].forEach(h => { const t0 = t + h[0], w = h[1] * v, s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = nb; f.type = 'bandpass'; f.frequency.value = (h[0] ? 3100 : 2300) * k; f.Q.value = .8; g.gain.setValueAtTime(1.1 * w, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .055); s.connect(f); f.connect(g); g.connect(M); s.start(t0, Math.random()); s.stop(t0 + .07);
        [[h[0] ? 1480 : 1090, .3, .06, 'triangle'], [h[0] ? 540 : 410, .5, .09, 'square'], [h[0] ? 270 : 215, .55, .07, 'sine']].forEach(q => { const o = A.createOscillator(), gg = A.createGain(); o.type = q[3]; o.frequency.setValueAtTime(q[0] * k, t0); o.frequency.exponentialRampToValueAtTime(q[0] * k * .8, t0 + q[2]); gg.gain.setValueAtTime(q[1] * w, t0); gg.gain.exponentialRampToValueAtTime(.0001, t0 + q[2]); o.connect(gg); gg.connect(M); o.start(t0); o.stop(t0 + q[2] + .02); }); }); };
    const engancha = () => { const t = A.currentTime; trinq(2, 1.8); [[0, 310, 0.250], [.09, 520, 0.200], [.17, 760, 0.150]].forEach(q => { const o = A.createOscillator(), g = A.createGain(); o.type = 'square'; o.frequency.setValueAtTime(q[1], t + q[0]); o.frequency.exponentialRampToValueAtTime(q[1] * .7, t + q[0] + .12); g.gain.setValueAtTime(q[2], t + q[0]); g.gain.exponentialRampToValueAtTime(.0001, t + q[0] + .14); o.connect(g); g.connect(M); o.start(t + q[0]); o.stop(t + q[0] + .16); }); };
    const bum = vol => { const t = A.currentTime, o = A.createOscillator(), g = A.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(30, t + .45); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .6); o.connect(g); g.connect(M); o.start(t); o.stop(t + .65); golpe(vol * .9, 380, .4); golpe(vol * .4, 2200, .15); };
    const nota = (f, vol, dur, pan, tipo, t0) => { const t = A.currentTime + (t0 || 0), o = A.createOscillator(), g = A.createGain(), p = A.createStereoPanner(); p.pan.value = cl(pan || 0, -1, 1); o.type = tipo || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(p); p.connect(M); o.start(t); o.stop(t + dur + .05); };
    const campana = (vol, pan) => { const f = [880, 1175, 1318, 1568, 1760, 2093][Math.floor(Math.random() * 6)]; [1, 2.76, 5.4].forEach((k, j) => nota(f * k, vol / (j + 1), 2.2 / (j + 1), pan)); };
    const pico = (vol, pan) => { nota(2300 + Math.random() * 500, vol, .22, pan, 'triangle'); nota(4100 + Math.random() * 600, vol * .5, .12, pan); golpe(vol * .8, 1900, .05, pan); };
    const gota = (vol, pan) => { const t = A.currentTime, o = A.createOscillator(), g = A.createGain(), p = A.createStereoPanner(); p.pan.value = cl(pan, -1, 1); const f = 900 + Math.random() * 900; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.2, t + .05);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .09); o.connect(g); g.connect(p); p.connect(M); o.start(t); o.stop(t + .1); };
    const silbato = (vol, dur) => { [587, 740, 880].forEach((f, j) => { const t = A.currentTime, o = A.createOscillator(), g = A.createGain(); o.type = 'square'; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .12); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol / (2 + j), t + .06); g.gain.setValueAtTime(vol / (2 + j), t + dur - .12); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
        const fl = A.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 2600; o.connect(fl); fl.connect(g); g.connect(M); o.start(t); o.stop(t + dur + .05); }); golpe(vol * .5, 5200, dur, 0); };
    /* v52.2 · FX del salto (sintetizados): crujido de madera (diente de sierra que cae de tono por un filtro estrecho + chasquidos), impacto metálico (parciales inarmónicos + golpe + roca) y el gritito de Mevi (voz con vibrato y dos formantes) */
    const crujido = (vol, dur, pan) => { const t = A.currentTime, d = dur || .7, o = A.createOscillator(), f = A.createBiquadFilter(), g = A.createGain(), p = A.createStereoPanner(); p.pan.value = cl(pan || 0, -1, 1); o.type = 'sawtooth'; o.frequency.setValueAtTime(170, t);
      for (let k = 1; k < 9; k++) o.frequency.setValueAtTime(95 + Math.random() * 150, t + k * d / 9); f.type = 'bandpass'; f.frequency.value = 560 + Math.random() * 200; f.Q.value = 6; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol * .32, t + .05); g.gain.setValueAtTime(vol * .32, t + d * .6); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(f); f.connect(g); g.connect(p); p.connect(M); o.start(t); o.stop(t + d + .05); for (let k = 0; k < 4; k++) setTimeout(() => golpe(vol * (.5 + Math.random() * .4), 1100 + Math.random() * 1500, .035, pan), (60 + Math.random() * d * 800)); };
    const impacto = vol => { bum(vol * 1.15); [[310, 1], [830, .6], [1390, .5], [2210, .35], [3180, .22]].forEach(([f, k], j) => nota(f * (.97 + Math.random() * .06), vol * .5 * k, .9 / (1 + j * .6), (j % 2 ? .3 : -.3), j % 2 ? 'square' : 'triangle')); golpe(vol, 3300, .22, 0); golpe(vol * .8, 700, .35, 0);
      for (let k = 0; k < 7; k++) setTimeout(() => golpe(vol * (.25 + Math.random() * .3), 400 + Math.random() * 1400, .07, Math.random() * 2 - 1), 120 + k * 95 + Math.random() * 80); };
    const grito = (vol, pan) => { const t = A.currentTime, d = .95, o = A.createOscillator(), vb = A.createOscillator(), vg = A.createGain(), f1 = A.createBiquadFilter(), f2 = A.createBiquadFilter(), g = A.createGain(), p = A.createStereoPanner(); p.pan.value = cl(pan || 0, -1, 1); o.type = 'sawtooth';
      o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(1180, t + .3); o.frequency.setValueAtTime(1180, t + .55); o.frequency.exponentialRampToValueAtTime(760, t + d); vb.frequency.value = 7; vg.gain.value = 26; vb.connect(vg); vg.connect(o.frequency);
      f1.type = 'bandpass'; f1.frequency.value = 900; f1.Q.value = 4; f2.type = 'bandpass'; f2.frequency.value = 2900; f2.Q.value = 5; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol * .5, t + .08); g.gain.setValueAtTime(vol * .5, t + .6); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(p); p.connect(M); o.start(t); vb.start(t); o.stop(t + d + .05); vb.stop(t + d + .05); };
    const pon = (c, v) => c.g.gain.setTargetAtTime(v, A.currentTime, .1);
    /* v52.4 · FX del GRAN SALTO (SN.salto*): sincronizados con el reloj del viaje y por el bus ORBUS (paso alto 100 Hz): el golpe grave se refuerza con armónicos de 150-800 Hz.
       Despegue = crujido de la rampa + whoosh que sube + golpe seco del labio + jadeo del carro · Vuelo = silbido agudo que baja de tono + aire · Aterrizaje = impacto metálico + rebote de suspensión + chirrido de chispas (2-6 kHz) + roca y polvo + reverb de túnel */
    const FS = A.createGain(), rev = A.createConvolver(), rv = A.createGain(), sh = A.createWaveShaper(); FS.gain.value = .95; FS.connect(sh); sh.connect(M);   /* FS: ganancia 2,2 y saturador suave (tanh) con techo propio: el golpe sube de volumen sin pasarse del limitador del bus */
    { const c = new Float32Array(2049); for (let i = 0; i < 2049; i++) c[i] = 1.5 * Math.tanh(3 * (i / 1024 - 1) / 1.5); sh.curve = c; sh.oversample = '2x'; } rv.gain.value = .6; rev.connect(rv); rv.connect(FS);
    { const n = Math.round(A.sampleRate * 2.6), ib = A.createBuffer(2, n, A.sampleRate); for (let c = 0; c < 2; c++) { const x = ib.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const tt = i / A.sampleRate; lp += (Math.random() * 2 - 1 - lp) * Math.max(.1, .75 - tt * .35); x[i] = lp * Math.exp(-tt * 2.4) * (i < 300 ? i / 300 : 1); } } rev.buffer = ib; }   /* cola de túnel: ruido que se oscurece y decae en ~2 s */
    const fxSaltoVia = (nodo, env) => { nodo.connect(FS); if (env) { const s = A.createGain(); s.gain.value = env; nodo.connect(s); s.connect(rev); } };
    const fxSaltoRuido = (t0, dur, tipo, f0, f1, Q, vol, atk, env, pan) => { const s = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(), p = A.createStereoPanner(); s.buffer = nb; s.loop = true; fl.type = tipo; fl.frequency.setValueAtTime(f0, t0); if (f1 !== f0) fl.frequency.exponentialRampToValueAtTime(f1, t0 + dur); fl.Q.value = Q; p.pan.value = cl(pan || 0, -1, 1);
      g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + atk); g.gain.exponentialRampToValueAtTime(.0005, t0 + dur); s.connect(fl); fl.connect(g); g.connect(p); fxSaltoVia(p, env); s.start(t0, Math.random()); s.stop(t0 + dur + .05); };
    const fxSaltoTono = (t0, dur, tipo, f0, f1, vol, atk, env, pan) => { const o = A.createOscillator(), g = A.createGain(), p = A.createStereoPanner(); o.type = tipo; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur); p.pan.value = cl(pan || 0, -1, 1);
      g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + atk); g.gain.exponentialRampToValueAtTime(.0005, t0 + dur); o.connect(g); g.connect(p); fxSaltoVia(p, env); o.start(t0); o.stop(t0 + dur + .05); };
    const fxSaltoCrujido = (t0, d, vol) => { const o = A.createOscillator(), f = A.createBiquadFilter(), g = A.createGain(), p = A.createStereoPanner(); o.type = 'sawtooth'; o.frequency.setValueAtTime(190, t0); for (let k = 1; k < 10; k++) o.frequency.setValueAtTime(95 + Math.random() * 170, t0 + k * d / 10);
      f.type = 'bandpass'; f.frequency.value = 640 + Math.random() * 160; f.Q.value = 4; g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol * 1.5, t0 + .06); g.gain.setValueAtTime(vol * 1.5, t0 + d * .6); g.gain.exponentialRampToValueAtTime(.001, t0 + d); o.connect(f); f.connect(g); g.connect(p); fxSaltoVia(p, .15); o.start(t0); o.stop(t0 + d + .05);
      for (let k = 0; k < 6; k++) fxSaltoRuido(t0 + .04 + Math.random() * d * .85, .04, 'bandpass', 900 + Math.random() * 1800, 700, 2.2, vol * (.7 + Math.random() * .6), .002, .1, Math.random() - .5); };   /* madera que cruje: sierra de tono errático por un filtro estrecho + chasquidos */
    const saltoRampa = () => fxSaltoCrujido(A.currentTime + .01, .9, .75);
    const saltoDespegue = () => { const t = A.currentTime + .01;
      fxSaltoCrujido(t, .6, 1.1);                                                                         /* la madera de la rampa cede */
      fxSaltoRuido(t, 1.25, 'bandpass', 450, 3300, 1.1, 2.1, .18, .3);                                  /* whoosh: aire que sube */
      fxSaltoRuido(t, .07, 'bandpass', 850, 600, .9, 1.5, .002, .2); fxSaltoTono(t, .14, 'square', 430, 190, .5, .002, .15, 0); fxSaltoTono(t, .18, 'triangle', 280, 150, .7, .002, .15, 0);   /* golpe seco del labio: ruido + armónicos de 150-430 Hz */
      fxSaltoRuido(t + .22, .13, 'bandpass', 950, 700, 1.3, .7, .02, .1, -.2); fxSaltoRuido(t + .42, .17, 'bandpass', 800, 600, 1.3, .55, .02, .1, .2); };   /* el jadeo del carro al soltarse */
    const saltoAterriza = () => { const t = A.currentTime + .005;
      fxSaltoRuido(t, .1, 'bandpass', 1000, 500, .8, 1.4, .001, .3); fxSaltoRuido(t, .5, 'bandpass', 380, 200, 1, 1.5, .002, .3);     /* golpe seco */
      [[160, .9, .5], [240, .8, .45], [330, .7, .42], [470, .55, .36], [700, .4, .3]].forEach(([f, v, d], j) => fxSaltoTono(t, d, j % 2 ? 'triangle' : 'square', f * 1.15, f * .8, v * .38, .002, .25, j % 2 ? .2 : -.2));   /* cuerpo: armónicos 150-800 Hz (el bus quita lo grave) */
      [[310, .6], [830, .45], [1390, .34], [2210, .25], [3180, .16]].forEach(([f, v], j) => fxSaltoTono(t, 1.2 / (1 + j * .5), 'sine', f * (.97 + Math.random() * .06), f * .96, v * .42, .002, .4, j % 2 ? .4 : -.4));   /* campana metálica del chasis */
      [[.17, .6, 300], [.36, .34, 340]].forEach(([d, v, f]) => { fxSaltoRuido(t + d, .1, 'bandpass', 700, 450, 1, v * 1.7, .002, .2); fxSaltoTono(t + d, .22, 'triangle', f * 1.3, f * .7, v * .6, .003, .2, 0); fxSaltoTono(t + d, .2, 'square', f * .75, f * .5, v * .35, .003, .15, 0); });   /* rebote de la suspensión */
      fxSaltoRuido(t + .02, 1.05, 'bandpass', 4300, 2500, .7, 1.8, .01, .1, 0);                                              /* chirrido de las chispas: ráfaga de 2-6 kHz y 70 granos */
      for (let k = 0; k < 70; k++) { const u = Math.pow(Math.random(), 1.7), tk = t + .03 + u * 1.0; fxSaltoRuido(tk, .015 + Math.random() * .03, 'bandpass', 2000 + Math.random() * 4200, 2000 + Math.random() * 3000, 2, .9 * (1 - u * .8), .001, .12, Math.random() * 2 - 1); }
      fxSaltoRuido(t + .03, 1.7, 'bandpass', 450, 190, .6, 2.8, .02, .45); fxSaltoRuido(t + .05, .9, 'bandpass', 700, 300, .8, 1.6, .02, .3);                                                 /* roca y polvo: rumor de 150-800 Hz */
      for (let k = 0; k < 9; k++) fxSaltoRuido(t + .15 + Math.random() * 1.1, .05, 'bandpass', 500 + Math.random() * 1100, 400, 1.5, .5 + Math.random() * .4, .002, .2, Math.random() * 2 - 1); };   /* piedrecitas */
    const silbo = capa(nb, 'bandpass', 2800, 24);   /* silbido agudo del viento en el vuelo (ruido por filtro muy estrecho) */
    const saltoVuelo = u => { const t = A.currentTime, e = u < 0 ? 0 : ss(0, .1, u) * (1 - .35 * ss(.75, 1, u)), fin = 1 - ss(.88, .99, u);   /* el viento se corta justo antes del golpe: así el impacto manda */
      pon(silbo, 8 * e * fin); if (u >= 0) silbo.fl.frequency.setTargetAtTime(3100 - 1750 * ss(0, 1, u) + 60 * Math.sin(u * 40), t, .05);                       /* baja de tono */
      pon(aire, u >= 0 ? (.38 + .95 * ss(.2, 1, u)) * fin : 0); if (u >= 0) aire.fl.frequency.setTargetAtTime(650 + 3300 * ss(.15, 1, u), t, .06); };                /* el aire que sube al caer */
    /* v52.5 · murciélagos (aleteo y chillido, estéreo), mecha que viaja con la dinamita (crepitar con efecto Doppler: tono y volumen según la velocidad radial y la distancia) y EXPLOSIÓN (golpe grave + armónicos de 150-800 Hz + chasquido + estruendo + piedrecitas) */
    const aleteo = (vol, pan, f) => { const t = A.currentTime, s = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(), p = A.createStereoPanner(), o = A.createOscillator(), og = A.createGain(); s.buffer = nb; fl.type = 'bandpass'; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(f * .55, t + .12); fl.Q.value = 1.1;
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol * 1.9, t + .02); g.gain.exponentialRampToValueAtTime(.0005, t + .16); p.pan.value = cl(pan, -1, 1); s.connect(fl); fl.connect(g); g.connect(p); s.start(t, Math.random()); s.stop(t + .2);
      o.type = 'triangle'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(130, t + .14); og.gain.setValueAtTime(.0001, t); og.gain.linearRampToValueAtTime(vol * .8, t + .02); og.gain.exponentialRampToValueAtTime(.0005, t + .15); o.connect(og); og.connect(p); p.connect(M); o.start(t); o.stop(t + .2); };
    const chillido = (vol, pan) => { const t = A.currentTime, p = A.createStereoPanner(); p.pan.value = cl(pan, -1, 1); p.connect(M); [0, .09].forEach((d, j) => { const o = A.createOscillator(), g = A.createGain(); o.type = j ? 'triangle' : 'sine'; o.frequency.setValueAtTime(4300 + Math.random() * 900, t + d); o.frequency.exponentialRampToValueAtTime(7400 + Math.random() * 900, t + d + .07); o.frequency.exponentialRampToValueAtTime(5200, t + d + .13);
        g.gain.setValueAtTime(.0001, t + d); g.gain.linearRampToValueAtTime(vol * 1.0, t + d + .01); g.gain.exponentialRampToValueAtTime(.0005, t + d + .14); o.connect(g); g.connect(p); o.start(t + d); o.stop(t + d + .16); }); };
    const crep = (() => { const n = A.sampleRate * 2, b = A.createBuffer(1, n, A.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() < .014 ? (Math.random() * 2 - 1) * 2 : 0) + (Math.random() < .5 ? (Math.random() * 2 - 1) * .22 : 0); return b; })();
    const mchS = A.createBufferSource(); mchS.buffer = crep; mchS.loop = true; mchS.start(); const mchF = A.createBiquadFilter(), mchH = A.createBiquadFilter(), mchG = A.createGain(), mchP = A.createStereoPanner(); mchF.type = 'bandpass'; mchF.frequency.value = 4200; mchF.Q.value = .9; mchH.type = 'highpass'; mchH.frequency.value = 1500; mchG.gain.value = 0; mchS.connect(mchH); mchH.connect(mchF); mchF.connect(mchG); mchG.connect(mchP); mchP.connect(M);
    const mecha = (vol, pan, rate, bri) => { const t = A.currentTime; mchG.gain.setTargetAtTime(vol, t, .03); mchP.pan.setTargetAtTime(cl(pan || 0, -1, 1), t, .03); mchS.playbackRate.setTargetAtTime(rate || 1, t, .03); mchF.frequency.setTargetAtTime(cl(bri || 4200, 200, 12000), t, .05);   /* v52.3 · acotado: un salto de distancia de la luz daba -44375 Hz (aviso de rango) */ };
    const exR = (t0, dur, tipo, f0, f1, Q, vol, atk, pan) => { const s = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(), p = A.createStereoPanner(); s.buffer = nb; s.loop = true; fl.type = tipo; fl.frequency.setValueAtTime(f0, t0); fl.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur); fl.Q.value = Q; p.pan.value = cl(pan || 0, -1, 1);
      g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + atk); g.gain.exponentialRampToValueAtTime(.0005, t0 + dur); s.connect(fl); fl.connect(g); g.connect(p); p.connect(M); s.start(t0, Math.random()); s.stop(t0 + dur + .05); };
    const exT = (t0, dur, tipo, f0, f1, vol, atk, pan) => { const o = A.createOscillator(), g = A.createGain(), p = A.createStereoPanner(); o.type = tipo; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur); p.pan.value = cl(pan || 0, -1, 1);
      g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + atk); g.gain.exponentialRampToValueAtTime(.0005, t0 + dur); o.connect(g); g.connect(p); p.connect(M); o.start(t0); o.stop(t0 + dur + .05); };
    const explosion = vol => { const t = A.currentTime + .005, v = vol || 1; bum(.9 * v);
      exR(t, .12, 'bandpass', 1400, 600, .7, 1.5 * v, .001, 0);                    /* chasquido */
      exR(t, .9, 'bandpass', 420, 160, .6, 1.6 * v, .004, 0);                      /* cuerpo: rumor de 150-800 Hz */
      exR(t + .03, 2.4, 'lowpass', 600, 120, .5, 1.3 * v, .02, 0);                 /* estruendo con cola */
      [[80, 1, .9], [165, .9, .8], [240, .8, .7], [330, .7, .6], [470, .5, .5], [700, .4, .4]].forEach(([f, k, d], j) => exT(t, d, j % 2 ? 'triangle' : 'square', f * 1.2, f * .7, k * .32 * v, .002, j % 2 ? .3 : -.3));
      exT(t, 3.4, 'sine', 62, 24, 2.2 * v, .004, 0);                              /* v52.7 · BOOM: bajo profundo que se hunde, con cola larga */
      exT(t + .02, 1.2, 'sine', 110, 40, 1.4 * v, .003, 0);
      exR(t, 4.2, 'lowpass', 380, 55, .4, 2.2 * v, .01, 0);                       /* estruendo grave que rueda por la mina */
      exR(t + .35, 2.8, 'lowpass', 900, 150, .3, .7 * v, .25, -.5); exR(t + .55, 2.8, 'lowpass', 900, 150, .3, .7 * v, .25, .5);   /* eco que vuelve de las paredes */
      for (let k = 0; k < 14; k++) exR(t + .2 + Math.random() * 1.6, .05, 'bandpass', 500 + Math.random() * 1500, 400, 1.5, (.35 + Math.random() * .4) * v, .002, Math.random() * 2 - 1); };    /* piedrecitas */
    /* v52.7 · TIROTEO: disparo (chasquido + cuerpo + retumbo; más apagado cuanto más lejos), rebote metálico de una bala en la vagoneta (campanilla de cuatro parciales + chasquido seco + silbido que se va) y zumbido de bala que pasa */
    /* v52.52 · grabaciones reales: el disparo del juego WESTERN y los sonidos de arco y hacha de HACHAS Y ARCO; si aún no han cargado, suena la síntesis */
    const MU = {}, MURL = { disparo: 'sonidos/fx_gunshot.mp3', arco: 'packs/diana/fx/arcosuelta.mp3', flecha: 'packs/diana/fx/flecha.mp3', flechaclava: 'packs/diana/fx/flechaclava.mp3', hachavuela: 'packs/diana/fx/hachavuela.mp3', hachaclava: 'packs/diana/fx/hachaclava-1.mp3', hachaclava2: 'packs/diana/fx/hachaclava-2.mp3',
      /* v53.22 · MM-67 · disparos elegidos por Josep (27-12): fusil/rifle = nº 1 de Puntería; pistola/revólver cerca = nº 3; lejos = nº 8 común. Banco de balas (impacto, impacto en metal y paso silbando) para el tiroteo. Patada del cartucho (FX de Josep) y derrumbe del propio pack para los desprendimientos del ascensor. arcotensa: el tensado del arco de Diana */
      dispFusil: 'packs/onride/madmine/musica/fx-disparo-fusil.mp3', dispCerca: 'packs/onride/madmine/musica/fx-disparo-cerca.mp3', dispLejos: 'packs/onride/madmine/musica/fx-disparo-lejos.mp3',
      balaImpacto: 'packs/onride/madmine/musica/fx-bala-impacto.mp3', balaMetal: 'packs/onride/madmine/musica/fx-bala-metal.mp3', balaPaso: 'packs/onride/madmine/musica/fx-bala-paso.mp3',
      patada: 'packs/onride/madmine/musica/fx-patada.m4a', derrumbe: 'packs/onride/madmine/musica/fx-derrumbe.m4a', rocas: 'packs/onride/madmine/musica/fx-rocas.m4a', arcotensa: 'packs/diana/fx/arcotensa.mp3' };
    Object.keys(MURL).forEach(k => { try { fetch(RAIZ + MURL[k]).then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(x => { MU[k] = x; }).catch(() => {}); } catch (e) {} });
    const muestra = (k, vol, pan, rate, lp, eco) => { const b = MU[k]; if (!b || A.state === 'closed') return false; const t = A.currentTime + .005;
      const una = (dt, v, p, f) => { const s_ = A.createBufferSource(), g = A.createGain(), pn = A.createStereoPanner(), fl = A.createBiquadFilter(); s_.buffer = b; s_.playbackRate.value = rate || 1; fl.type = 'lowpass'; fl.frequency.value = f || 12000; g.gain.value = v; pn.pan.value = cl(p || 0, -1, 1); s_.connect(fl); fl.connect(g); g.connect(pn); pn.connect(A.destination); s_.start(t + dt); };
      una(0, vol, pan, lp); if (eco) { una(.19, vol * .34, -(pan || 0) * .5, 2600); una(.41, vol * .16, (pan || 0) * .4, 1500); } return true; };
    const arcoSuelta = (vol, pan) => muestra('arco', 1.3 * (vol || 1), pan, 1, 9000, false), hachaVuela = (vol, pan) => muestra('hachavuela', 1.3 * (vol || 1), pan, 1, 9000, false), clava = (tipo, vol, pan) => muestra(tipo === 'hacha' ? (Math.random() < .5 ? 'hachaclava' : 'hachaclava2') : 'flechaclava', 1.3 * (vol || 1), pan, .96 + Math.random() * .1, 9000, false);
    /* v53.22 · MM-67/MM-68 · la patada del cartucho (volumen medio: 0,5 de referencia), los impactos y el paso de bala del banco, el derrumbe del ascensor y el tensado del arco */
    const patada = (vol, pan) => muestra('patada', 1.7 * (vol == null ? .5 : vol), pan, .97 + Math.random() * .06, 8000, false),
      balaMetal = (vol, pan) => muestra('balaMetal', 1.15 * (vol || 1), pan, .95 + Math.random() * .1, 9000, false),
      balaImpacto = (vol, pan) => muestra('balaImpacto', 1.1 * (vol || 1), pan, .95 + Math.random() * .1, 8000, false),
      balaPaso = (vol, pan) => muestra('balaPaso', 1.05 * (vol || 1), pan, .97 + Math.random() * .06, 11000, false),
      derrumbeM = (vol, pan, grande) => muestra(grande ? 'rocas' : 'derrumbe', 1.15 * (vol || 1), pan, .94 + Math.random() * .1, 6000, false),
      arcoTensa = (vol, pan) => muestra('arcotensa', 1.1 * (vol || 1), pan, 1, 7000, false),
      flechaVuela = (vol, pan) => muestra('flecha', 1.3 * (vol || 1), pan, 1, 9000, false);
    /* v53.22 · MM-67 · el disparo suena según el arma y la distancia REAL al viajero (regla de Josep 27-12): arma larga → fusil (nº 1); pistola/revólver a menos de 20 m → nº 3; a 20 m o más → nº 8 (con su paso bajo y su eco). Si las muestras no han cargado, la síntesis de antes */
    const disparo = (vol, pan, dist, larga) => { const d = dist || 0; if (muestra(larga ? 'dispFusil' : d < 20 ? 'dispCerca' : 'dispLejos', 1.8 * (vol || 1), pan, .94 + Math.random() * .12, cl(9000 - d * 90, 1800, 9000), true)) return; if (muestra('disparo', 1.8 * (vol || 1), pan, .94 + Math.random() * .12, cl(9000 - d * 90, 1800, 9000), true)) return; const t = A.currentTime + .003, v = (vol || 1) * 2.4, lp = cl(5200 - (dist || 0) * 55, 1300, 5200);
      exR(t, .05, 'highpass', 2200, 2200, .7, 1.0 * v, .0008, pan); exR(t, .24, 'bandpass', lp, 360, .8, 1.5 * v, .001, pan); exR(t + .02, .55, 'lowpass', 520, 110, .5, .8 * v, .004, pan); exT(t, .16, 'triangle', 190, 65, .55 * v, .001, pan);
      exR(t + .21, .4, 'bandpass', 1500, 380, .8, .5 * v, .01, -(pan || 0) * .6); exR(t + .43, .6, 'lowpass', 900, 200, .6, .26 * v, .03, (pan || 0) * .4); };   /* v52.15 · eco que rebota en la galería */
    const rebote = (vol, pan) => { const t = A.currentTime + .003, v = vol || 1; exR(t, .03, 'highpass', 3500, 3500, .7, 1.7 * v, .0006, pan);
      [[1750, 1, .6], [2630, .7, .45], [3920, .5, .32], [5400, .28, .22]].forEach(([f, k, d]) => exT(t, d, 'sine', f * 1.01, f * .985, .6 * k * v, .0008, pan));
      exT(t + .1, .5, 'sine', 3400, 1400, .14 * v, .02, pan); exR(t + .08, .35, 'bandpass', 4200, 1300, 3, .28 * v, .03, pan); };
    const silbido = (vol, pan) => { const t = A.currentTime + .003; exT(t, .24, 'sine', 5600, 2400, .3 * (vol || 1), .03, pan); exR(t, .22, 'bandpass', 4800, 2000, 2.5, .22 * (vol || 1), .04, pan); };
    /* v52.3 · rodadura común (ORMUNDOS.rodadura): ruedas de hierro sobre el raíl, juntas, chirrido en curva, gravilla del cañón y tablones de la mina */
    const rodC = window.ORMUNDOS && ORMUNDOS.rodadura ? ORMUNDOS.rodadura(A, M, { tipo: 'metal', nivel: .2, techo: -10, junta: 1e6 }) : null;   /* v53.20 · junta a 1e6: los golpes de junta dejan de sintetizarse en la rodadura; los da el TRAQUETEO ADAPTATIVO con muestras reales. Quedan su rumor, el chirrido en curva y la gravilla */
    /* v53.20 · TRAQUETEO ADAPTATIVO (Josep 27-12: «el rodar de la vagoneta está mal»; el traqueteo debe ser «uno o varios golpes»
       con «mayor o menor intensidad según el tramo y la velocidad»): golpes REALES disparados por DISTANCIA — una junta cada TRAQ.junta m
       y su segundo eje TRAQ.eje m detrás —, nunca un bucle de fondo. Las muestras son 6 clancs recortados del cuerpo del mecanismo
       de engranajes que pasó Josep (fx-traqueteo-nuevo-josep.mp3, «ancient mechanical gears» de Dragon Studio), en rotación.
       Intensidad = velocidad (0,3 + 0,7·v/16,5) × factor de tramo TRAQ.zona (0 cañón, 1 mina, 2 pozo, 3 caverna, 4 túnel/ascensor, 5 cañón de vuelta);
       en la caverna se añade un eco corto. Calla en pausa, en el aire del salto, en el ascensor y en la subida de la cadena (ahí manda la cadena)
       y por debajo de 0,5 m/s. Si las muestras no cargan, vuelve el doble golpe sintetizado de antes.
       PUNTO ÚNICO DE CONFIGURACIÓN: TRAQ (ficheros, junta, eje, nivel y factores de tramo). */
    const TRAQ = { f: ['fx-traqueteo2-1.m4a', 'fx-traqueteo2-2.m4a', 'fx-traqueteo2-3.m4a', 'fx-traqueteo2-4.m4a', 'fx-traqueteo2-5.m4a', 'fx-traqueteo2-6.m4a'], junta: 2.4, eje: 1.35, nivel: .85, zona: [1, .85, .8, 1.15, .9, 1] };
    const TQB = [];
    TRAQ.f.forEach((n, i) => { try { fetch(RAIZ + 'packs/onride/madmine/musica/' + n).then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(x => { TQB[i] = x; }).catch(() => {}); } catch (e) {} });
    let tqS = null, tqD = 0, tqN = 0;
    const tqUno = (b, vol, pan, rate, dt2, lp) => { const t = A.currentTime + .003 + (dt2 || 0), s_ = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(), pn = A.createStereoPanner(); s_.buffer = b; s_.playbackRate.value = rate; fl.type = 'lowpass'; fl.frequency.value = lp || 9500; g.gain.value = vol; pn.pan.value = cl(pan, -1, 1); s_.connect(fl); fl.connect(g); g.connect(pn); pn.connect(M); s_.start(t); };
    const tqGolpe = (vol, pan, rate, eco) => { const bs = TQB.filter(Boolean); if (!bs.length) return false; const b = bs[tqN++ % bs.length]; tqUno(b, vol, pan, rate, 0); if (eco) tqUno(b, vol * .22, -pan * .6, rate, .13, 1700); return true; };
    const traq = (dt, st) => { const v = st.v || 0; if (st.pausa || st.aire || st.enAsc || v < .5 || A.state === 'closed') { tqS = null; return; }
      if (tqS === null) { tqS = st.s; return; }
      let ds = st.s - tqS; tqS = st.s; if (ds < 0) ds = 0; if (ds > 2) { tqD = 0; return; }   /* salto del reloj («otra vez»): se rearma sin disparar */
      tqD += ds; if (tqD < TRAQ.junta) return; tqD %= TRAQ.junta;
      const sp = cl(v / 16.5, 0, 1), zk = TRAQ.zona[st.z] != null ? TRAQ.zona[st.z] : 1, vol = TRAQ.nivel * (.3 + .7 * sp) * zk, rate = .92 + .16 * sp + Math.random() * .05, eco = st.z === 3, pan = tqN % 2 ? .16 : -.16;
      if (!tqGolpe(vol, pan, rate, eco)) { golpe(.6 + sp * .5, 1700, .06, -.2); setTimeout(() => { try { golpe(.5 + sp * .4, 1500, .06, .2); } catch (e) {} }, 1.4 / Math.max(v, 1) * 1000); return; }
      const v2 = vol * .68, d2 = cl(TRAQ.eje / v, .05, .3) * 1000; setTimeout(() => { if (A.state !== 'closed') tqGolpe(v2, -pan, rate * .97, eco); }, d2); };
    return { A, rodC, traq, fin: window.ORMUNDOS && ORMUNDOS.finSonido ? ORMUNDOS.finSonido(A, M, .9) : null, aleteo, chillido, mecha, explosion, disparo, patada, balaMetal, balaImpacto, balaPaso, derrumbeM, arcoTensa, flechaVuela, arcoSuelta, hachaVuela, clava, rebote, silbido, saltoRampa, saltoDespegue, saltoVuelo, saltoAterriza, crujido, impacto, grito, aire, trinq, engancha, cadena(v) { pon(cadn, v, 2200); }, retumbo, viento, chirrido, derr, agua, eco, vapor, cascada, golpe, bum, nota, campana, pico, gota, silbato, pon, para() { try { M.gain.setTargetAtTime(0, A.currentTime, .1); setTimeout(() => A.close(), 400); } catch (e) {} } }; }

  /* ---------- acumulador de piezas: muchas cajas, cilindros o mallas en una sola geometría (una llamada de dibujo) ---------- */
  function hazAcum(T) { const pos = [], nor = [], uv = [], idx = [], m4 = new T.Matrix4(), n3 = new T.Matrix3(), v = new T.Vector3(), e = new T.Euler(), q = new T.Quaternion(), s1 = new T.Vector3(1, 1, 1);
    const A = { n: 0,
      geo(g, mat, k) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, base = pos.length / 3; if (mat) n3.getNormalMatrix(mat);
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (mat) v.applyMatrix4(mat); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i); if (mat) v.applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); uv.push(u ? u.getX(i) * (k || 1) : 0, u ? u.getY(i) * (k || 1) : 0); }
        if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i)); else for (let i = 0; i < p.count; i++) idx.push(base + i); A.n++; return A; },
      /* caja de w × h × d centrada en (x, y, z) y girada (rx, ry, rz); las UV salen en metros × k para que la veta no se estire */
      caja(w, h, d, x, y, z, rx, ry, rz, k, base) { const g = new T.BoxGeometry(w, h, d), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; k = k || 1;
        for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); if (ax > .5) u.setXY(i, p.getZ(i) * k, p.getY(i) * k); else if (ay > .5) u.setXY(i, p.getX(i) * k, p.getZ(i) * k); else u.setXY(i, p.getX(i) * k, p.getY(i) * k); }
        m4.compose(v.set(x, y, z), q.setFromEuler(e.set(rx || 0, ry || 0, rz || 0, 'YXZ')), s1); if (base) m4.premultiply(base); A.geo(g, m4); g.dispose(); return A; },
      /* viga entre dos puntos, de sección a × b */
      viga(p0, p1, a, b, k, base) { const L = p0.distanceTo(p1); if (L < 1e-4) return A; const g = new T.BoxGeometry(a, L, b || a), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; k = k || 1;
        for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); if (ay > .5) u.setXY(i, p.getX(i) * k, p.getZ(i) * k); else if (ax > .5) u.setXY(i, p.getZ(i) * k, p.getY(i) * k); else u.setXY(i, p.getX(i) * k, p.getY(i) * k); }
        q.setFromUnitVectors(v.set(0, 1, 0), new T.Vector3().subVectors(p1, p0).normalize()); m4.compose(new T.Vector3().addVectors(p0, p1).multiplyScalar(.5), q, s1); if (base) m4.premultiply(base); A.geo(g, m4); g.dispose(); return A; },
      /* tubo entre dos puntos */
      tubo(p0, p1, r, lados, k, base) { const L = p0.distanceTo(p1); if (L < 1e-4) return A; const g = new T.CylinderGeometry(r, r, L, lados || 8, 1, true), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * TAU * r * (k || 1), u.getY(i) * L * (k || 1));
        q.setFromUnitVectors(v.set(0, 1, 0), new T.Vector3().subVectors(p1, p0).normalize()); m4.compose(new T.Vector3().addVectors(p0, p1).multiplyScalar(.5), q, s1); if (base) m4.premultiply(base); A.geo(g, m4); g.dispose(); return A; },
      malla(mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const o = new T.Mesh(g, mat); return o; } };
    return A; }

  /* ---------- Mevi sentada: ORMUNDOS.sientaMevi(T, C, mevi, { x, esc, asiento, barra: { y, z } }) → { ok, x, z, posa(dt), bote, inclina }
     `C` es el grupo de la vagoneta (origen en los ojos de quien viaja, −z hacia delante), `mevi` lo que devuelve ORXR.mevi(C), `asiento` la altura del asiento y `barra` dónde agarra.
     Coloca los huesos a mano en cada cuadro: caderas y piernas sentadas, brazos hasta la barra (dos huesos, codo abajo y afuera) y cabeza al frente o hacia fuera. ---------- */
  function sientaMevi(T, C, m, o) { const MP = { x: o.x, z: .12, esc: o.esc || .7, ok: false, bote: 0, inclina: 0, brazo: 0, mira: 0, miraObj: 0, cab: 0, cabObj: 0, tMira: 2 }, H = {}, rest = {}, BAR = o.barra;
    const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), qC = new T.Quaternion();
    const giraW = (b, q) => { b.parent.getWorldQuaternion(q2); b.getWorldQuaternion(q3); q3.premultiply(q); b.quaternion.copy(q2.invert().multiply(q3)); b.updateMatrixWorld(true); };          /* gira un hueso con un cuaternión dado en el mundo */
    const apunta = (b, hijo, dir) => { b.getWorldPosition(v1); hijo.getWorldPosition(v2); v2.sub(v1).normalize(); q1.setFromUnitVectors(v2, dir); giraW(b, q1); };
    const dirC = (x, y, z) => v3.set(x, y, z).normalize().applyQuaternion(qC).clone();
    m.piv.traverse(b => { if (b.isBone) { const n = b.name.replace(/^mixamorig:?/, ''); H[n] = b; rest[n] = { q: b.quaternion.clone(), p: b.position.clone() }; } });
    MP.ok = !!(H.Hips && H.LeftArm && H.LeftForeArm && H.LeftHand && H.RightArm && H.RightForeArm && H.RightHand && H.LeftUpLeg && H.LeftLeg && H.LeftFoot && H.Head && H.Neck && H.Spine && H.Spine2); if (!MP.ok) return MP;
    { const piv = m.piv; piv.position.set(0, 0, 0); piv.rotation.set(0, 0, 0); piv.scale.setScalar(1); piv.updateMatrixWorld(true); const y0 = piv.getWorldPosition(new T.Vector3()).y, hh = H.Hips.getWorldPosition(new T.Vector3()).y - y0;
      MP.y0 = o.asiento + .085 * MP.esc - hh * MP.esc; const largo = H.LeftArm.getWorldPosition(new T.Vector3()).distanceTo(H.LeftHand.getWorldPosition(new T.Vector3())) * MP.esc, hom = (H.LeftArm.getWorldPosition(new T.Vector3()).y - y0) * MP.esc + MP.y0, dy = hom - .05 - BAR.y;
      MP.z = o.z !== undefined ? o.z : BAR.z + Math.sqrt(Math.max(.01, Math.pow(largo * .9, 2) - dy * dy)) + .03; if (m.gesto) m.gesto('reposo'); }
    MP.posa = dt => { const piv = m.piv; C.getWorldQuaternion(qC);
      for (const n in rest) { H[n].quaternion.copy(rest[n].q); H[n].position.copy(rest[n].p); }
      piv.rotation.set(0, Math.PI, 0); piv.scale.setScalar(MP.esc); piv.position.set(MP.x, MP.y0 + MP.bote, MP.z + MP.inclina * .04); piv.updateMatrixWorld(true);
      const eX = v4.set(1, 0, 0).applyQuaternion(qC).clone(), eY = new T.Vector3(0, 1, 0).applyQuaternion(qC);
      giraW(H.Hips, q1.setFromAxisAngle(eX, .10 + MP.inclina * .5)); giraW(H.Spine, q1.setFromAxisAngle(eX, -.20 + MP.brazo * .2 - MP.inclina * .35)); giraW(H.Spine2, q1.setFromAxisAngle(eX, -.06));    /* un poco echada hacia delante, hacia la barra */
      [['Left', -1], ['Right', 1]].forEach(([L, s]) => {       /* ojo: su izquierda es nuestra izquierda (mira al frente, como nosotros) */
        apunta(H[L + 'UpLeg'], H[L + 'Leg'], dirC(s * .16, .05, -1)); apunta(H[L + 'Leg'], H[L + 'Foot'], dirC(s * .03, -1, -.42)); if (H[L + 'ToeBase']) apunta(H[L + 'Foot'], H[L + 'ToeBase'], dirC(s * .1, -.25, -1));
        /* brazos: de hombro a la barra con el codo hacia abajo y afuera */
        const A = H[L + 'Arm'], Fa = H[L + 'ForeArm'], Ha = H[L + 'Hand']; A.scale.setScalar(1 + .5 * MP.brazo); A.updateMatrixWorld(true); A.getWorldPosition(v1);   /* v52.6 · en el salto los brazos se estiran un 50 % (los de Mevi son cortos y apenas se leían) */ const a = v1.clone(); Fa.getWorldPosition(v2); const l1 = v2.distanceTo(a); Ha.getWorldPosition(v3); const l2 = v3.distanceTo(v2);
        const tg = new T.Vector3(MP.x + s * .135, BAR.y + .035, BAR.z + .012); C.localToWorld(tg); if (MP.brazo > .01) tg.lerp(a.clone().addScaledVector(dirC(s * (.5 + .12 * Math.sin(performance.now() * .011 + s)), 1, .12), (l1 + l2) * 1.0), MP.brazo);   /* v52.2 · brazos en alto (el salto) */ const d0 = tg.clone().sub(a), d = Math.max(.05, Math.min((l1 + l2) * .995, d0.length())), dn = d0.clone().normalize();
        const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), polo = dirC(s * .55, -1, .1); polo.addScaledVector(dn, -polo.dot(dn)).normalize();
        const codo = a.clone().addScaledVector(dn, x).addScaledVector(polo, h); apunta(A, Fa, codo.clone().sub(a).normalize()); Fa.getWorldPosition(v2); apunta(Fa, Ha, a.clone().addScaledVector(dn, d).sub(v2).normalize());
        giraW(Ha, q1.setFromAxisAngle(eX, -.5)); });
      /* cabeza: mira al frente y de vez en cuando hacia fuera (a su izquierda) o arriba; hacia la derecha, donde vas tú, casi nada */
      if ((MP.tMira -= dt) < 0) { MP.tMira = 1.6 + Math.random() * 3; const r = Math.random(); MP.miraObj = r < .45 ? 0 : r < .85 ? .25 + Math.random() * .55 : -.12; MP.cabObj = (Math.random() - .35) * .3; }
      MP.mira += (MP.miraObj - MP.mira) * Math.min(1, dt * 2.2); MP.cab += (MP.cabObj - MP.cab) * Math.min(1, dt * 2.2);
      giraW(H.Neck, q1.setFromAxisAngle(eY, MP.mira * .4)); giraW(H.Head, q1.setFromAxisAngle(eY, MP.mira * .6)); giraW(H.Head, q1.setFromAxisAngle(eX, .16 + MP.cab + MP.inclina * .3)); };
    MP.posa(0); return MP; }

  function monta(S, op) { op = op || {}; const T = THREE, raiz = RAIZ = op.raiz || '../', B = raiz + 'packs/onride/madmine/', q = '?v=' + VER;
    const K = h => { const c = new T.Color(h); return T.sRGBEncoding ? c.convertSRGBToLinear() : c; };
    const W = new T.Group(); W.matrixAutoUpdate = false; W.visible = false; S.add(W); const C = new T.Group(); C.visible = false; S.add(C);   /* ocultos mientras carga */
    const NIEB = { ext: K(0xd6c9bd), mina: K(0x160d15), cav: K(0x0a1630) }, colF = new T.Color();
    S.background = NIEB.ext.clone(); S.fog = new T.FogExp2(NIEB.ext.clone(), .0026);
    const TL = new T.TextureLoader(), texs = [], tira = [], mats = [], geos = [];
    let R = null, PR = null, listo = false, fin = false, t = 0, pausa = true, yaw = 0, MV = null, SN = null, volMus = null, ESC = null;
    let wExt = 1, wCav = 0; const lamparas = [], animas = [], tramos = [], trozos = [];

    /* ---------- luz común: todo material pasa por ilum() y recibe el cielo, el sol (con su sombra horneada), el brillo de la caverna y los 12 faroles más cercanos ---------- */
    const UL = { uT: { value: 0 }, uLamp: { value: Array.from({ length: 12 }, () => new T.Vector4(0, -999, 0, 0)) }, uLampC: { value: Array.from({ length: 12 }, () => new T.Vector3(1, .62, .3)) },
      uWinv: { value: new T.Matrix4() }, uWrot: { value: new T.Matrix3() }, uSol: { value: new T.Vector3(0, 1, 0) }, uSolC: { value: new T.Vector3(1.75, 1.55, 1.25) },
      uCieA: { value: new T.Vector3(.50, .62, .82) }, uCieB: { value: new T.Vector3(.42, .30, .22) }, uCav: { value: new T.Vector3(.10, .16, .30) }, uLuzC: { value: new T.Vector3(1, 1, 0) } };
    const GLSL_LUZ = `uniform vec4 uLamp[12];uniform vec3 uLampC[12];uniform vec3 uSol,uSolC,uCieA,uCieB,uCav;uniform float uT;
vec3 luzMM(vec3 n,vec3 p,vec3 lz){vec3 li=mix(uCieB,uCieA,n.y*.5+.5)*lz.x+uSolC*max(dot(n,uSol),0.)*lz.y+uCav*lz.z*(.65+.35*n.y);
for(int i=0;i<12;i++){vec3 L=uLamp[i].xyz-p;float d2=dot(L,L);li+=uLampC[i]*(uLamp[i].w*max(dot(n,L*inversesqrt(d2))*.85+.15,0.)/(1.+d2*.09));}return li;}`;
    /* ilum(material, opciones): 'cart' = va con la vagoneta (toma la luz del asiento) · 'pack' = textura _2 con normal XY + rugosidad · 'luz' = [cielo, sol, caverna] fijos */
    function ilum(m, o) { o = o || {}; const antes = m.onBeforeCompile, fija = o.luz ? new T.Vector3().fromArray(o.luz) : null, clave = 'mm' + (o.cart ? 'c' : fija ? 'f' : 'a') + (o.pack ? 'p' : '');
      m.onBeforeCompile = (sh, r) => { if (antes) antes(sh, r); Object.assign(sh.uniforms, UL); if (fija) sh.uniforms.uLuzF = { value: fija };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uWinv;varying vec3 vWPm;varying vec3 vLzm;' + (o.cart ? 'uniform vec3 uLuzC;' : fija ? 'uniform vec3 uLuzF;' : 'attribute vec3 aLuz;'))
          .replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 wp_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp_=instanceMatrix*wp_;\n#endif\nvWPm=(uWinv*(modelMatrix*wp_)).xyz;vLzm=' + (o.cart ? 'uLuzC' : fija ? 'uLuzF' : 'aLuz') + ';}');
        let fs = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform mat3 uWrot;varying vec3 vWPm;varying vec3 vLzm;\n' + GLSL_LUZ);
        if (o.pack) fs = fs.replace('#include <normal_fragment_maps>', T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.z=sqrt(max(0.,1.-dot(mapN.xy,mapN.xy)));mapN.xy*=normalScale;'))
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness;\n#ifdef USE_NORMALMAP\nroughnessFactor*=texture2D(normalMap,vUv).b;\n#endif');
        /* justo antes de sumar las luces de three.js (después de cualquier otro retoque del material, como la cara de Mevi) */
        fs = fs.replace('#include <lights_physical_fragment>', '{vec3 nW_=normalize(uWrot*inverseTransformDirection(normal,viewMatrix));totalEmissiveRadiance+=diffuseColor.rgb*luzMM(nW_,vWPm,vLzm)' + (o.emi ? '+' + o.emi : '') + ';}\n#include <lights_physical_fragment>');
        sh.fragmentShader = fs; };
      m.customProgramCacheKey = () => clave + (o.emi || ''); m.needsUpdate = true; mats.push(m); return m; }
    /* atributo de luz por instancia o por vértice: [cielo, sol, caverna] */
    const luzGeo = (g, lz, inst) => { const n = inst || g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(lz, i * 3); g.setAttribute('aLuz', inst ? new T.InstancedBufferAttribute(a, 3) : new T.BufferAttribute(a, 3)); return g; };

    /* ---------- texturas: <nombre>_1 color (sRGB) y <nombre>_2 normal XY + rugosidad ---------- */
    /* Las de los paquetes van en KTX2 (comprimidas también en la memoria de las gafas). Mientras llega cada una se usa un píxel neutro y,
       al llegar, se cambia en todos los materiales (`mats`) y en las ranuras de uniformes (`ranuras`). Con `ext` se carga un JPG o PNG normal. */
    const tcache = {}, ranuras = [], esperas = []; let KL = null, rProp = null;
    const pixel = (r, g, b) => { const t = new T.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; texs.push(t); return t; };
    const releva = (ph, tx) => { mats.forEach(m => { ['map', 'normalMap', 'emissiveMap'].forEach(k => { if (m[k] === ph) m[k] = tx; }); }); ranuras.forEach(u => { if (u.value === ph) u.value = tx; }); };
    const tex = (n, srgb, ext) => { const k = n + (ext || ''); if (tcache[k]) return tcache[k];
      if (ext) { const tx = TL.load(B + 'tex/' + n + ext + q); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 4; if (srgb && T.sRGBEncoding) tx.encoding = T.sRGBEncoding; texs.push(tx); return tcache[k] = tx; }
      const ph = srgb ? pixel(120, 100, 85) : pixel(128, 128, 255); ph.wrapS = ph.wrapT = T.RepeatWrapping; if (srgb && T.sRGBEncoding) ph.encoding = T.sRGBEncoding; tcache[k] = ph;
      esperas.push(new Promise(ok => { const pide = () => KL.load(B + 'tex/' + n + '.ktx2' + q, tx => { tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 4; tx.encoding = srgb && T.sRGBEncoding ? T.sRGBEncoding : T.LinearEncoding; tx.minFilter = T.LinearMipmapLinearFilter; tx.magFilter = T.LinearFilter; tx.needsUpdate = true; if (fin) { tx.dispose(); ok(); return; } texs.push(tx); tcache[k] = tx; releva(ph, tx); ok(); }, undefined, e => { console.warn('madmine · textura', n, e); ok(); });
        if (KL) pide(); else cuandoKL.push(pide); })); return ph; };
    const cuandoKL = [];
    /* material normal con el paquete de texturas `n` (o solo color): std('viga', { rep, color, rug, metal, luz, cart }) */
    const std = (n, o) => { o = o || {}; const m = new T.MeshStandardMaterial({ color: o.color === undefined ? 0xffffff : o.color, roughness: o.rug === undefined ? 1 : o.rug, metalness: o.metal || 0 });
      if (n) { m.map = tex(n + '_1', 1, o.suelta ? '.jpg' : 0); if (!o.sinNormal) m.normalMap = tex(n + '_2', 0, o.suelta ? '.png' : 0); } if (o.emisivo !== undefined) { m.emissive = K(o.emisivo); m.emissiveIntensity = o.emiK === undefined ? 1 : o.emiK; } if (o.doble) m.side = T.DoubleSide; if (o.alfa) { m.alphaTest = o.alfa; }
      return ilum(m, { pack: !!n && !o.sinNormal, cart: o.cart, luz: o.luz, emi: o.emi }); };

    /* ---------- la vagoneta (la de VULKAN), con banco, barra para agarrarse y el asiento desplazado: tú a la derecha, Mevi a la izquierda ---------- */
    const foco = new T.SpotLight(K(0xffd2a0), 0, 60, .6, .7, 1.2); foco.position.set(.5 - OX, -.44, -1.1); foco.target.position.set(-OX + .1, -1.2, -14); C.add(foco, foco.target);
    const carro = new T.Group(); carro.position.x = -OX; C.add(carro); let ruedas = [], vagon = null;
    let CAD = null, dCad = 0; const GAN = hazGancho(T, .06 - OJO, new T.MeshStandardMaterial({ color: K(0x4a3426), metalness: .35, roughness: .75 }), geos); carro.add(GAN); mats.push(GAN.material);
    const mViga = std('banco', { cart: 1, suelta: 1 }), mHierro = ilum(new T.MeshStandardMaterial({ color: K(0x5a5350), roughness: .5, metalness: .85 }), { cart: 1 });
    const Y0 = -.84, BAR = { y: -.43, z: -.36 }, BANCO = { y: Y0 + .13, z0: .08, z1: .42 }, ALZA = .2;
    { const a = hazAcum(T), h = hazAcum(T);
      a.caja(.94, .05, BANCO.z1 - BANCO.z0, 0, BANCO.y, (BANCO.z0 + BANCO.z1) / 2, 0, 0, 0, 1.4); [-.3, .3].forEach(x => a.caja(.06, BANCO.y - Y0, .28, x, (BANCO.y + Y0) / 2, .25, 0, 0, 0, 1.4));     /* banco bajo */
      h.tubo(new T.Vector3(-.575, BAR.y, BAR.z), new T.Vector3(.575, BAR.y, BAR.z), .017, 10); [-1, 1].forEach(s => h.caja(.02, .09, .09, s * .567, BAR.y, BAR.z, 0, 0, -s * .23));                    /* barra para agarrarse, de costado a costado */
      const b1 = a.malla(mViga), b2 = h.malla(mHierro); b1.frustumCulled = b2.frustumCulled = false; carro.add(b1, b2); geos.push(b1.geometry, b2.geometry); carro.userData.propios = [b1, b2]; }
    /* el cajón donde va sentada Mevi (se coloca cuando se sabe hasta dónde le llegan los brazos) */
    const cajon = new T.Mesh(new T.BoxGeometry(.34, 1, .3), mViga); cajon.visible = false; cajon.frustumCulled = false; C.add(cajon); geos.push(cajon.geometry);
    const vagonPropio = () => { const a = hazAcum(T), h = hazAcum(T), H = .46, Z0 = -1.06, Z1 = .52, LZ = Z1 - Z0, ZC = (Z0 + Z1) / 2;
      a.caja(1.0, .05, LZ, 0, Y0, ZC, 0, 0, 0, 1.4); [-1, 1].forEach(s => { a.caja(.05, H, LZ, s * .53, Y0 + H / 2, ZC, 0, 0, -s * .2, 1.4); h.caja(.06, .05, LZ + .1, s * .6, Y0 + H + .01, ZC); }); a.caja(1.1, .3, .05, 0, Y0 + .15, Z0, -.2, 0, 0, 1.4); a.caja(1.2, .54, .05, 0, Y0 + .27, Z1, .12, 0, 0, 1.4);
      const g = new T.Group(), m1 = a.malla(mViga), m2 = h.malla(mHierro); g.add(m1, m2); geos.push(m1.geometry, m2.geometry);
      const rg = new T.CylinderGeometry(.2, .2, .08, 20); rg.rotateZ(Math.PI / 2); geos.push(rg); [[-1, Z0 + .3], [1, Z0 + .3], [-1, Z1 - .32], [1, Z1 - .32]].forEach(([s, z]) => { const r = new T.Mesh(rg, mHierro); r.position.set(s * .55, -.905, z); g.add(r); ruedas.push(r); });
      carro.add(g); vagon = g; };
    /* v42.7 · la vagoneta nueva (ORMUNDOS.vehiculo, onride-vehiculos.js); si no carga, la común de antes */
    const pideVagon = () => ORMUNDOS.vehiculo ? ORMUNDOS.vehiculo(T, 'madmine', { raiz, R: op.R, envInt: .45 }).catch(e => { console.warn('MADMINE · vagoneta nueva', e); if (!ORMUNDOS.vagoneta) throw e; return ORMUNDOS.vagoneta(T, { raiz, R: op.R, lampara: true }); }) : ORMUNDOS.vagoneta(T, { raiz, R: op.R, lampara: true });
    if (ORMUNDOS.vehiculo || ORMUNDOS.vagoneta) pideVagon().then(G => { if (fin) { G.userData.quita && G.userData.quita(); return; } carro.add(G); vagon = G; G.userData.mundo = W;   /* v46.3 · el candil se balancea con el movimiento real: aquí se mueve el mundo, no la vagoneta */
      ruedas = G.userData.avanza ? [] : G.userData.ruedas || []; reSienta();
      { const ya = new Set(); G.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial && !ya.has(o.material)) { ya.add(o.material); ilum(o.material, { cart: 1 }); } }); } if (G.userData.luz) { G.userData.luz.intensity = 0; } }).catch(e => { console.warn('vagoneta común', e); if (!fin) vagonPropio(); });
    else vagonPropio();

    /* ---------- Mevi: sentada a tu izquierda, mirando al frente y agarrada a la barra (ORMUNDOS.sientaMevi). Nunca se vuelve hacia quien viaja ---------- */
    let MS = null; const MP = { bote: 0, inclina: 0 };
    /* v42.7 · con la vagoneta nueva, Mevi va en el alza del propio modelo y se agarra a su asidero: sobran el banco bajo, la barra y el cajón de antes */
    let asAct = BANCO.y + .025 + ALZA; const reSienta = () => { const u = vagon && vagon.userData; if (!u || !u.avanza) return; (carro.userData.propios || []).forEach(o => { o.visible = false; }); cajon.visible = false;
      if (MS && MS.ok) { MS.y0 += u.mevi.y - asAct; asAct = u.mevi.y; MS.x = u.mevi.x - OX; MS.z = u.mevi.z;   /* en su alza del banco, con las manos en su asidero, como en el cartel */ BAR.y = u.agarreMevi.y; BAR.z = u.agarreMevi.z; } };
    if (op.mevi) op.mevi(C).then(m => { if (fin) { m.quita(); return; } MV = m; m.piv.traverse(o => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial) ilum(o.material, { cart: 1 }); });
      const asiento = BANCO.y + .025 + ALZA; MS = ORMUNDOS.sientaMevi(T, C, m, { x: -OX - .25, esc: .7, asiento, barra: BAR });
      if (MS.ok) { const alto = asiento - Y0 - .025; cajon.scale.y = alto; cajon.position.set(MS.x, Y0 + .025 + alto / 2, MS.z + .03); cajon.rotation.y = .05; cajon.visible = true; reSienta(); } else { m.piv.position.set(-OX - .25, Y0, .1); m.piv.scale.setScalar(.7); m.piv.rotation.y = Math.PI; }
    }).catch(e => console.warn('Mevi', e));

    /* ---------- partículas en el espacio de la vagoneta: chispas y polvo ---------- */
    const NCH = 520, chP = new Float32Array(NCH * 3), chV = new Float32Array(NCH * 3), chVi = new Float32Array(NCH), chT = new Float32Array(NCH); let chI = 0;
    const chG = new T.BufferGeometry(); chG.setAttribute('position', new T.BufferAttribute(chP, 3)); chG.setAttribute('vida', new T.BufferAttribute(chVi, 1)); chG.setAttribute('tipo', new T.BufferAttribute(chT, 1));
    const chM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float vida;attribute float tipo;varying float vV;varying float vT;void main(){vV=vida;vT=tipo;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp((tipo>.5?90.:22.)*vida/-mv.z,1.,tipo>.5?60.:14.);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'varying float vV;varying float vT;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vV<=0.)discard;vec3 c=vT>.5?vec3(.42,.34,.26)*vV*.35:mix(vec3(1.,.3,.05),vec3(1.,.9,.6),vV)*1.6;gl_FragColor=vec4(c*(1.-d*2.),1.);}' });
    const chPts = new T.Points(chG, chM); chPts.frustumCulled = false; C.add(chPts);
    const chispa = (n, x, z, fuerza, polvo) => { for (let k = 0; k < n; k++) { const i = chI = (chI + 1) % NCH; chP.set([x + (Math.random() - .5) * (polvo ? 2 : .1), polvo ? Math.random() * 2 - .5 : -1.2, z], i * 3);
      chV.set(polvo ? [(Math.random() - .5) * 2, (Math.random() - .2) * 1.2, 2 + Math.random() * 4] : [(Math.random() - .5) * 2.2 * fuerza, Math.random() * 2.2 * fuerza, 3 + Math.random() * 5 * fuerza], i * 3); chVi[i] = 1; chT[i] = polvo ? 1 : 0; } };

    /* v52.7 · chispas en un punto concreto (impacto de bala en el metal de la vagoneta): salen despedidas hacia arriba y hacia dentro */
    const chispaEn = (n, x, y, z, fuerza) => { for (let k = 0; k < n; k++) { const i = chI = (chI + 1) % NCH; chP.set([x + (Math.random() - .5) * .08, y + (Math.random() - .5) * .08, z + (Math.random() - .5) * .12], i * 3); chV.set([(Math.random() * 2.2 - .5) * fuerza, (.4 + Math.random() * 1.6) * fuerza, (Math.random() - .35) * 3.2 * fuerza], i * 3); chVi[i] = 1; chT[i] = 0; } };

    /* ---------- carga del mundo ---------- */
    const guion = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
    const glb = (u, opc) => new Promise((ok, ko) => new T.GLTFLoader().load(B + u + q, ok, undefined, opc ? () => ok(null) : ko));
    const carga = (async () => {
      if (!T.GLTFLoader) await guion('lib/gltf.js');
      if (!T.KTX2Loader) await guion('lib/ktx2.js?v=' + VER); if (fin) return;
      rProp = op.R ? null : new T.WebGLRenderer(); KL = new T.KTX2Loader().setTranscoderPath(raiz + 'lib/basis/').detectSupport(op.R || rProp); cuandoKL.splice(0).forEach(f => f());
      const [ruta, props, gl, atr, tpo] = await Promise.all([fetch(B + 'ruta.json' + q).then(r => r.json()), fetch(B + 'props.json' + q).then(r => r.json()), glb('mina.glb'), glb('atrezo.glb', true), glb('topo.glb', true),
        window.MADMINE_ESCENAS ? 0 : guion('borradores/onride-madmine-escenas.js' + q).catch(e => console.warn('escenas', e))]);
      if (!atr) console.warn('MADMINE · no ha cargado atrezo.glb: el viaje sale sin atrezo'); if (!tpo) console.warn('MADMINE · no ha cargado topo.glb: el viaje sale sin topos');
      if (fin) return; R = prepara(T, ruta); PR = props; const P = R.P, N = R.N, E = R.E;
      UL.uSol.value.fromArray(R.sol || [-.3, .74, .6]).normalize();

      /* cielo: la franja de arriba de un HDRI del desierto, girada para que su sol coincida con el de la luz horneada */
      { const TH = 100.8 * Math.PI / 180, g = new T.SphereGeometry(1500, 48, 20, 0, TAU, 0, TH), tx = tex('cielo', 1, '.jpg'); tx.wrapS = T.RepeatWrapping; tx.wrapT = T.ClampToEdgeWrapping; tx.anisotropy = 1;
        const cielo = new T.Mesh(g, new T.MeshBasicMaterial({ map: tx, side: T.BackSide, fog: false, depthWrite: false })); cielo.renderOrder = -2; cielo.frustumCulled = false; geos.push(g); mats.push(cielo.material);
        const uS = .6074, aImg = Math.atan2(Math.sin(TAU * uS), -Math.cos(TAU * uS)), aSol = Math.atan2(UL.uSol.value.z, UL.uSol.value.x); cielo.rotation.y = aImg - aSol; W.add(cielo); W.userData.cielo = cielo; }

      /* terreno y mina: triplanar con las texturas de cada sitio (risco y tierra al aire, roca de galería, roca de la caverna con vetas que brillan) */
      const tx = n => [tex(n + '_1', 1), tex(n + '_2')], tR = tx('risco'), tS = tx('tierra'), tM = tx('roca'), tG = tx('gruta'), tGe = tex('geoda_emi', 0, '.jpg');
      const mTerr = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
      const UT = { tR1: { value: tR[0] }, tR2: { value: tR[1] }, tS1: { value: tS[0] }, tS2: { value: tS[1] }, tM1: { value: tM[0] }, tM2: { value: tM[1] }, tG1: { value: tG[0] }, tG2: { value: tG[1] }, tGe: { value: tGe }, uMar: { value: R.mar } }; for (const k in UT) ranuras.push(UT[k]);
      mTerr.onBeforeCompile = sh => { Object.assign(sh.uniforms, UL, UT);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aoc;varying vec3 vOP;varying vec3 vON;varying vec4 vAO;varying vec3 vNx;varying vec3 vNy;varying vec3 vNz;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;vON=normal;vAO=aoc;vNx=normalMatrix*vec3(1.,0.,0.);vNy=normalMatrix*vec3(0.,1.,0.);vNz=normalMatrix*vec3(0.,0.,1.);');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tR1,tR2,tS1,tS2,tM1,tM2,tG1,tG2,tGe;uniform float uMar;varying vec3 vOP;varying vec3 vON;varying vec4 vAO;varying vec3 vNx;varying vec3 vNy;varying vec3 vNz;
${GLSL_LUZ}
vec3 BW;vec3 P3;float RG;vec3 EMI;vec3 NN;
vec4 tri(sampler2D s){return texture2D(s,P3.zy)*BW.x+texture2D(s,P3.xz)*BW.y+texture2D(s,P3.xy)*BW.z;}
vec3 dn(vec4 c){vec2 n=c.xy*2.-1.;return vec3(n,sqrt(max(0.,1.-dot(n,n))));}
vec3 triN(sampler2D s,vec3 n0,out float rg){vec4 cx=texture2D(s,P3.zy),cy=texture2D(s,P3.xz),cz=texture2D(s,P3.xy);rg=cx.b*BW.x+cy.b*BW.y+cz.b*BW.z;vec3 nx=dn(cx),ny=dn(cy),nz=dn(cz);
nx=vec3(nx.xy+n0.zy,abs(nx.z)*n0.x);ny=vec3(ny.xy+n0.xz,abs(ny.z)*n0.y);nz=vec3(nz.xy+n0.xy,abs(nz.z)*n0.z);return nx.zyx*BW.x+ny.xzy*BW.y+nz.xyz*BW.z;}`)
          .replace('#include <map_fragment>', `vec3 n0=normalize(vON);BW=pow(abs(n0),vec3(4.));BW/=BW.x+BW.y+BW.z;
float wE=smoothstep(.03,.22,vAO.g);float wC=vAO.b*(1.-wE);float wM=max(0.,1.-wE-wC);
vec3 alb=vec3(0.);RG=0.;NN=vec3(0.);EMI=vec3(0.);float r_;
if(wE>.01){float llano=smoothstep(.72,.9,n0.y);
P3=vec3(vOP.x,vOP.y*1.25,vOP.z)*.085;vec3 a=tri(tR1).rgb;float st=fract(vOP.y*.17+.12*sin(vOP.x*.045)+.1*sin(vOP.z*.06));
vec3 band=mix(vec3(1.12,.86,.7),vec3(.95,.62,.46),smoothstep(.15,.45,st));band=mix(band,vec3(1.2,1.02,.84),smoothstep(.72,.92,st));band=mix(band,vec3(.8,.5,.4),smoothstep(.95,1.,st));
vec3 nr=triN(tR2,n0,r_);float rr=r_;P3=vOP*.22;vec3 as=tri(tS1).rgb*vec3(1.15,.95,.8);vec3 ns=triN(tS2,n0,r_);
alb+=mix(a*band*1.25,as,llano)*wE;RG+=mix(rr,r_,llano)*wE;NN+=mix(nr,ns,llano)*wE;}
if(wM>.01){P3=vOP*.13;alb+=tri(tM1).rgb*vec3(1.1,.88,.84)*wM;NN+=triN(tM2,n0,r_)*wM;RG+=r_*wM;}
if(wC>.01){P3=vOP*.1;alb+=tri(tG1).rgb*wC;NN+=triN(tG2,n0,r_)*wC;RG+=r_*.7*wC;P3=vOP*.15;float e=tri(tGe).r;vec3 hue=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+vOP.x*.013+vOP.z*.011));EMI=e*hue*wC*(1.5+.7*sin(uT*1.3+vOP.y*.4));}
RG*=mix(1.,.45,smoothstep(uMar+7.,uMar,vOP.y)*wC);
diffuseColor.rgb*=alb*mix(.2,1.,vAO.r);`)
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(RG,.3,1.);')
          .replace('#include <normal_fragment_maps>', `{vec3 on=normalize(NN);normal=normalize(mat3(vNx,vNy,vNz)*on);
totalEmissiveRadiance+=diffuseColor.rgb*luzMM(on,vOP,vec3(vAO.g,vAO.a,wC))+EMI;}`)
          .replace('#include <emissivemap_fragment>', ''); };
      mats.push(mTerr);
      gl.scene.traverse(o => { if (!o.isMesh) return; const g = o.geometry; if (g.attributes.color) { g.setAttribute('aoc', g.attributes.color); g.deleteAttribute('color'); } g.computeBoundingSphere(); o.material = mTerr; const n = o.name || (o.parent && o.parent.name) || '';
        const tz = { m: o, tipo: n[0], s: n[0] === 't' ? +n.slice(2) : 0 }; trozos.push(tz); geos.push(g); });
      W.add(gl.scene); W.userData.terreno = gl.scene;

      /* ---------- vía: raíles con perfil, traviesas, balasto, caballetes y la cadena de la subida ---------- */
      const s_ = i => i * R.paso, sinVia = i => R.sinVia(s_(i));
      const mRail = ilum(new T.MeshStandardMaterial({ vertexColors: true, roughness: .58, metalness: .55 }))   /* hierro oxidado con el canto de rodadura pulido */, mTrav = std('viga'), mGrava = std('grava', { color: K(0xe6b896) }); mGrava.vertexColors = true;
      const lzDe = i => [R.cielo[i] === undefined ? 1 : R.cielo[i], R.sombra[i] === undefined ? 1 : R.sombra[i], R.zona[i] === 3 ? 1 : 0];
      const railGeo = lado => { const pos = [], uv = [], idx = [], lz = [], col = [], prof = [[-.04, 0], [.04, 0], [.022, .095], [.042, .1], [.036, .14], [-.036, .14], [-.042, .1], [-.022, .095]], OX1 = K(0x6e3a24), OX2 = K(0x4a2a1e), PUL = K(0x86705c); let tramo = 0;
        for (let i = 0; i < N; i++) { if (sinVia(i)) { tramo = 0; continue; } const c = P[i].clone().addScaledVector(R.L[i], lado * .55).addScaledVector(R.U[i], R.hRampa ? R.hRampa(s_(i)) : 0), base = pos.length / 3, l = lzDe(i);   /* la rampa del salto sube el raíl */
          prof.forEach(([x, y], k) => { const p = c.clone().addScaledVector(R.L[i], x).addScaledVector(R.U[i], y); pos.push(p.x, p.y, p.z); uv.push(k / 8, s_(i) * .5); lz.push(l[0], l[1], l[2]); const ox = .5 + .5 * Math.sin(i * 1.7 + k * 2.1) * Math.sin(i * .23), c3 = k === 4 || k === 5 ? PUL : OX1; col.push(c3.r + (OX2.r - OX1.r) * (c3 === PUL ? 0 : ox), c3.g + (OX2.g - OX1.g) * (c3 === PUL ? 0 : ox), c3.b + (OX2.b - OX1.b) * (c3 === PUL ? 0 : ox)); });
          if (tramo) for (let k = 0; k < 8; k++) { const a = base - 8 + k, b2 = base - 8 + (k + 1) % 8, c2 = base + k, d2 = base + (k + 1) % 8; idx.push(a, c2, b2, b2, c2, d2); } tramo = 1; }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aLuz', new T.Float32BufferAttribute(lz, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); geos.push(g); return g; };
      [-1, 1].forEach(l => { const r = new T.Mesh(railGeo(l), mRail); r.frustumCulled = false; r.userData.via = 1; W.add(r); });
      const o = new T.Object3D(), mb = new T.Matrix4(), up = new T.Vector3(0, 1, 0);
      { const ntr = Math.floor(N * R.paso / .8), g = new T.BoxGeometry(1.62, .13, .22), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 1.6, u.getY(i) * .22); const lz = new Float32Array(ntr * 3);
        const trav = new T.InstancedMesh(g, mTrav, ntr), cTr = new T.Color(); let k = 0; geos.push(g);   /* traviesas viejas: torcidas, desiguales y de tonos distintos */
        for (let j = 0; j < ntr; j++) { const i = Math.min(N - 1, Math.round(j * .8 / R.paso)); if (sinVia(i)) continue; mb.makeBasis(R.L[i], R.U[i], R.F[i].clone().negate()); o.quaternion.setFromRotationMatrix(mb); o.rotateY(Math.sin(j * 12.9898) * .1); o.rotateZ(Math.sin(j * 5.31) * .03);
          { const sj = s_(i), hr = R.hRampa ? R.hRampa(sj) : 0; if (hr > 0) o.rotateX(Math.atan((R.hRampa(sj + .2) - R.hRampa(sj - .2)) / .4)); o.position.copy(P[i]).addScaledVector(R.U[i], -.07 + hr).addScaledVector(R.L[i], Math.sin(j * 78.233) * .09); } o.scale.set(1 + Math.sin(j * 3.7) * .1, 1, 1 + Math.sin(j * 9.1) * .22); o.updateMatrix(); lz.set(lzDe(i), k * 3); const tv = .62 + .38 * (.5 + .5 * Math.sin(j * 4.7 + Math.sin(j * 1.3) * 3)); trav.setColorAt(k, cTr.setRGB(tv, tv * .93, tv * .86)); trav.setMatrixAt(k++, o.matrix); }
        trav.count = k; g.setAttribute('aLuz', new T.InstancedBufferAttribute(lz, 3)); trav.frustumCulled = false; trav.userData.via = 1; W.add(trav); }
      /* v50.7 · cadena de la subida: viga central con cremallera de trinquete, eslabones que avanzan a la velocidad de la subida (InstancedMesh) y enganche bajo la vagoneta */
      { const a = Math.round(E.cadena.a / R.paso), b = Math.round(E.cadena.b / R.paso), fr = []; for (let i = a - 2; i <= b + 2; i++) { const im = cl(i, 0, N - 1); fr.push({ p: P[im].clone().addScaledVector(R.U[im], .06), f: R.F[im].clone(), u: R.U[im].clone() }); }
        CAD = hazCadena(T, fr, R.paso, ilum(new T.MeshStandardMaterial({ color: K(0x4a392f), metalness: .4, roughness: .72 }), { luz: [1, 1, 0] }), ilum(new T.MeshStandardMaterial({ color: K(0x7a5640), metalness: .45, roughness: .66 }), { luz: [1, 1, 0] }), geos);
        CAD.add(W); CAD.s0 = (a - 2) * R.paso; CAD.s1 = (b + 2) * R.paso; CAD.sg = a * R.paso; CAD.sh = b * R.paso; }
      /* balasto donde el suelo queda cerca, caballetes donde queda lejos (si no cruzan otro tramo de vía) y ménsulas a la pared en el pozo */
      { const pos = [], uv = [], idx = [], lz = [], col = [], aV = hazAcum(T), POZ = props.pozo, cab = new T.Vector3(), pie = new T.Vector3(), pr = new T.Vector3();
        const libre = (a, b, i, ex) => { const n = Math.max(4, Math.ceil(a.distanceTo(b) / .3)); ex = ex === undefined ? 30 : ex; for (let k = 0; k <= n; k++) { pr.lerpVectors(a, b, k / n); if (R.galibo(pr, .2, [i - ex, i + ex])) return false; } return true; }; let ult = -9; const AP = [];   /* v52.65 · registro de apoyos: cada 3 m dice qué sostiene el raíl (balasto, caballete, viga del pozo o nada y por qué); lo lee la comprobación automática */
        props.suelo.forEach((gy, j) => { const i = j * 6; if (i >= N) return; if (gy === null || sinVia(i)) { AP.push([i, 0, gy === null ? 'sin-suelo' : 'sin-via']); return; } const p = P[i], z = R.zona[i], suelo = z === 3 ? Math.max(gy, R.mar - 3) : gy, h = p.y - .2 - suelo, ld = R.L[i].clone().setY(0).normalize(), l = lzDe(i);
          if (z === 2 && POZ) {       /* pozo: una viga hasta la pared y su jabalcón cada 3 m; si la recta choca con otro tramo, prueba otras dos direcciones (v52.65: antes saltaba 1 de cada 2 y los 26 m tras el aterrizaje, y el raíl quedaba flotando) */
            const q = new T.Vector3(p.x - POZ[0], 0, p.z - POZ[1]), r = q.length(), baja = .255 * R.U[i].y; let puesto = false;   /* v53.22 · MM-66 · la viga del pozo cuelga de la cara inferior de las traviesas (P − U·,135, con su medio grueso): antes el fudge en Y mundial la dejaba flotando bajo la vía en los tramos peraltados */
            for (const ang of [0, .45, -.45, .9, -.9]) { if (puesto) break; const c = Math.cos(ang), sn = Math.sin(ang), qn = q.clone().normalize(), out = new T.Vector3(qn.x * c - qn.z * sn, 0, qn.x * sn + qn.z * c), qo = q.dot(out), tt = -qo + Math.sqrt(Math.max(0, qo * qo - r * r + 17.2 * 17.2)), pared = p.clone().addScaledVector(out, tt).setY(p.y - baja), a0 = p.clone().addScaledVector(out, -1.0).setY(p.y - baja);
              const a1 = p.clone().addScaledVector(out, .4).setY(p.y - baja - .12), pa2 = pared.clone().setY(p.y - 3.4 - Math.abs(ang) * 3);
              if (libre(a0, pared, i, -1) && libre(a1, pa2, i, -1)) { aV.viga(a0, pared, .24, .24, 1); aV.viga(a1, pa2, .2, .2, 1); puesto = true; } }
            if (!puesto) { const top = p.clone().addScaledVector(R.U[i], -.05); const ld2 = R.L[i].clone().setY(0).normalize(); for (const k of [0, 1, -1]) { const t0 = top.clone().addScaledVector(ld2, k * .6), t1 = t0.clone(); t1.y = suelo - .3; if (libre(t0, t1, i)) { aV.viga(t0, t1, .3, .3, 1); puesto = true; break; } } }   /* sin pared libre: un puntal vertical al fondo */
            AP.push([i, h, puesto ? 'pozo' : 'pozo-no']); return; }
          if (h < 1.5) {              /* balasto: un lomo de grava desde las traviesas hasta el suelo */
            if (z === 3 || h < -.6) { AP.push([i, h, z === 3 ? 'agua' : 'enterrado']); return; } AP.push([i, h, 'balasto']); const hh = Math.max(.12, h + .25), b0 = pos.length / 3; [[-1.05, 0], [1.05, 0], [1.05 + hh * 1.8, -hh - .1], [-1.05 - hh * 1.8, -hh - .1]].forEach(([x, y], k) => { const v = p.clone().addScaledVector(ld, x); v.y += y - .13; pos.push(v.x, v.y, v.z); { const fk = E.vuelo && s_(i) > E.vuelo.a - 34 && s_(i) < E.vuelo.a + 1 ? .68 : 1; col.push(fk, (k > 1 ? .68 : .9) * fk, (k > 1 ? .52 : .8) * fk); }   /* v52.6 · el balasto antes del salto, menos chillón (la losa naranja lisa) */ uv.push(x * .5, i * R.paso * .5 + (k > 1 ? .37 : 0)); lz.push(l[0], l[1], l[2]); });
            if (ult === j - 1) { const a = b0 - 4; idx.push(a, a + 1, b0, a + 1, b0 + 1, b0, a + 1, a + 2, b0 + 1, a + 2, b0 + 2, b0 + 1, a + 3, a, b0 + 3, a, b0, b0 + 3); } ult = j; return; }
          if (j % 2) { AP.push([i, h, 'cab-salta']); return; }          /* caballetes cada 6 m: dos pies abiertos, riostras en aspa y travesaños */
          /* v53.22 · MM-66 · el caballete se ancla EN EL MARCO DE LA VÍA (Josep 27-12: «los soportes siguen sin estar anclados a la vía»): el travesaño superior va de P−L·1,05 a P+L·1,05 a la altura de la cara inferior de las traviesas (P − U·,26 con medio grueso ,13 = contacto), siguiendo peralte y pendiente; los pies salen del travesaño y las riostras bajan por el marco (−U). Antes todo colgaba de un punto bajado en Y mundial con |L.y|·1,4 + |F.y|·,35: en curva peraltada (el puente del lago) el travesaño quedaba hasta ~0,5 m por debajo de las traviesas */
          const cen = p.clone().addScaledVector(R.U[i], -.26 + (R.hRampa ? R.hRampa(s_(i)) : 0)), eL = cen.clone().addScaledVector(R.L[i], -1.05), eR = cen.clone().addScaledVector(R.L[i], 1.05); let hecho = false;
          [-1, 1].forEach(s => { cab.copy(cen).addScaledVector(R.L[i], s * .78); pie.copy(cab).addScaledVector(ld, s * h * .09); pie.y = suelo - .3; if (!libre(cab, pie, i)) return; aV.viga(cab, pie, .26, .26, 1); hecho = true; });
          AP.push([i, h, hecho ? 'cab' : 'cab-no']); if (hecho) { aV.viga(eL, eR, .22, .26, 1); for (let y = 3.2; y < h - .6; y += 3.6) { const a = cen.clone().addScaledVector(R.L[i], -(.78 + y * .09) - .12).addScaledVector(R.U[i], -y), b = cen.clone().addScaledVector(R.L[i], .78 + y * .09 + .12).addScaledVector(R.U[i], -y); if (libre(a, b, i)) aV.viga(a, b, .16, .2, 1);
              const c = cen.clone().addScaledVector(R.L[i], -(.78 + (y - 3.2) * .09)).addScaledVector(R.U[i], -(y - 3.2) - .3), d = cen.clone().addScaledVector(R.L[i], .78 + y * .09).addScaledVector(R.U[i], -y); if (libre(c, d, i)) aV.viga(c, d, .12, .16, 1); } } });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aLuz', new T.Float32BufferAttribute(lz, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); geos.push(g);
        const bal = new T.Mesh(g, mGrava); bal.frustumCulled = false; bal.userData.via = 1; W.add(bal);
        const cabs = aV.malla(std('viga', { luz: [.8, .8, .25] })); cabs.frustumCulled = false; geos.push(cabs.geometry); W.add(cabs); W.userData.caballetes = cabs; W.userData.apoyos = AP; try { (window.ORMUNDOS.madmine || {}).apoyos = AP; if (/[?&]prueba=1/.test(location.search)) window.ORMUNDOS.madmine.mundo = { R, W }; } catch (e) {} }   /* v52.65 · expuestos para las comprobaciones (galibo.js, apoyos.js) */

      /* ---------- las escenas (decorado, personajes, historias) ---------- */
      const ctx = { T, W, C, R, E, P, K, VER, B, q, raiz, props, atrezo: atr, topo: tpo, GEMA, GALIBO, OJO, OX, hazAcum: () => hazAcum(T), ilum, std, tex, luzGeo, lzDe, geos, mats, tira, UL, chispa, lamparas, chispaEn,
        get SN() { return SN; }, get mevi() { return MV; }, terreno: gl.scene,
        /* punto del mundo a partir de la vía: s (m), a la derecha (+) o izquierda (−), por encima del raíl y hacia delante */
        en(s, lado, alto, av) { const i = cl(Math.round(s / R.paso), 0, N - 1); return P[i].clone().addScaledVector(R.L[i], lado || 0).addScaledVector(R.U[i], alto || 0).addScaledVector(R.F[i], av || 0); },
        idx: s => cl(Math.round(s / R.paso), 0, N - 1),
        /* grupo que solo se dibuja cuando la vagoneta anda entre s0 − antes y s1 + despues */
        tramo(s0, s1, antes, despues) { const g = new T.Group(); g.userData.t = [s0 - (antes === undefined ? 90 : antes), s1 + (despues === undefined ? 40 : despues)]; W.add(g); tramos.push(g); return g; },
        anima(fn) { animas.push(fn); }, sacude(v) { sacude = Math.max(sacude, v); }, farol(p, k, col, s) { const l = { p: p.clone(), k: k || 9, c: col ? new T.Vector3().fromArray(col) : new T.Vector3(1, .62, .3), f: Math.random() * 10, s: s === undefined ? ctx.sDe(p) : s, fijo: !!col }; lamparas.push(l); return l; },
        sDe(p) { let best = 0, bd = 1e9; for (let i = 0; i < N; i += 4) { const d = P[i].distanceToSquared(p); if (d < bd) { bd = d; best = i; } } return best * R.paso; },
        /* suelo bajo un punto (rayo hacia abajo contra el terreno) */
        suelo: (() => { const rc = new T.Raycaster(), dn = new T.Vector3(0, -1, 0); return (x, y, z, lejos) => { rc.set(new T.Vector3(x, y, z), dn); rc.far = lejos || 60; const h = rc.intersectObject(gl.scene, true); return h.length ? h[0].point.y : null; }; })(),
        rayo: (() => { const rc = new T.Raycaster(); return (o, d, lejos) => { rc.set(o, d); rc.far = lejos || 60; const h = rc.intersectObject(gl.scene, true); return h.length ? h[0] : null; }; })() };
      W.updateMatrixWorld(true);
      if (window.MADMINE_ESCENAS) { try { ESC = await window.MADMINE_ESCENAS(ctx); } catch (e) { console.warn('madmine · escenas', e); } }
      await Promise.all(esperas); if (fin) return;
      /* v53.19 · MODO GAFAS: los 24 trozos del terreno exterior (e_i_j, una llamada de dibujo cada uno) se unen en cuadrantes (6 trozos por malla); el resto del viaje los sigue tratando como un trozo más.
         Los originales se quedan en el terreno, ocultos (los rayos del decorado ya se lanzaron contra ellos). */
      if (window.ORQ && ORQ.gafas) try { const por = {}; trozos.forEach(z => { const m = z.tipo === 'e' && z.m.geometry.index && z.m.matrix.equals(new T.Matrix4()) && /e_(\d+)_(\d+)/.exec(z.m.name || ''); if (m) { const k = (m[1] >> 1) + ',' + Math.floor(m[2] / 3); (por[k] = por[k] || []).push(z); } });
        Object.keys(por).forEach(k => { const L = por[k]; if (L.length < 2) return; const g0 = L[0].m.geometry, nombres = Object.keys(g0.attributes); if (L.some(z => z.m.material !== L[0].m.material || Object.keys(z.m.geometry.attributes).join() !== nombres.join() || nombres.some(n => z.m.geometry.attributes[n].array.constructor !== g0.attributes[n].array.constructor))) return;
          let nv = 0, ni = 0; L.forEach(z => { nv += z.m.geometry.attributes.position.count; ni += z.m.geometry.index.count; }); const gm = new T.BufferGeometry(), at = {}; nombres.forEach(n => { at[n] = new g0.attributes[n].array.constructor(nv * g0.attributes[n].itemSize); }); const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v0 = 0, i0 = 0;
          L.forEach(z => { const g = z.m.geometry; nombres.forEach(n => at[n].set(g.attributes[n].array, v0 * g.attributes[n].itemSize)); for (let i = 0; i < g.index.count; i++) idx[i0 + i] = g.index.array[i] + v0; v0 += g.attributes.position.count; i0 += g.index.count; });
          nombres.forEach(n => gm.setAttribute(n, new T.BufferAttribute(at[n], g0.attributes[n].itemSize, g0.attributes[n].normalized))); gm.setIndex(new T.BufferAttribute(idx, 1)); gm.computeBoundingSphere(); geos.push(gm);
          const mm = new T.Mesh(gm, L[0].m.material); mm.name = 'e_unido'; mm.renderOrder = L[0].m.renderOrder; W.add(mm); L.forEach((z, j) => { z.m.visible = false; if (j) trozos.splice(trozos.indexOf(z), 1); }); L[0].m = mm; }); } catch (e) { console.warn('MADMINE · terreno de gafas', e); }
      M.ctx = ctx; W.visible = C.visible = true; listo = true; ctrl.dispatchEvent(new Event('canplay'));
    })().catch(e => { console.warn('madmine', e); ctrl.dispatchEvent(new Event('error')); });

    /* ---------- reloj (como un <video>) ---------- */
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => !!R && t >= R.dur }, duration: { get: () => R ? R.dur : 142 }, currentTime: { get: () => t, set: v => { t = Math.max(0, Math.min(R ? R.dur : 142, v)); } }, readyState: { get: () => listo ? 4 : 0 } });
    const arranca = () => { if (!SN) { SN = sonido(); try { if (typeof menuAud !== 'undefined' && volMus === null) { volMus = menuAud.volume; menuAud.volume = Math.min(volMus, .22); } } catch (e) {} } else try { SN.A.resume(); } catch (e) {} };
    ctrl.play = () => { pausa = false; arranca(); return carga; }; ctrl.pause = () => { pausa = true; try { SN && SN.A.suspend(); } catch (e) {} };
    pausa = false; arranca();

    const mt = new T.Matrix4(), mr = new T.Matrix4(), ry = new T.Matrix4(), pos = new T.Vector3(), fw = new T.Vector3(), up = new T.Vector3(), sd = new T.Vector3(), qx = new T.Quaternion(), qz = new T.Quaternion(), qy = new T.Quaternion();
    const salF = [false, false, false, false]; let salDuck = false, cadDuck = false;
    let hAnt = 0, vAnt = 0, tPrev = -1, sAnt = 0, aire = false, sacude = 0, tCad = 0, tCamp = 0, velAnt = 0, acel = 0;
    const railV = new T.Vector3(), fwN = new T.Vector3(), ST = {}, cerca = [], porD = (a, b) => a.d - b.d;   /* se reutilizan: nada de basura por fotograma */
    const XRK = () => op.R && op.R.xr && op.R.xr.isPresenting ? .45 : 1;   /* v52.6 · en las gafas, la mitad de bamboleo y de giros */
    function donde(tt) { let lo = 0, hi = R.N - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R.tAc[m] <= tt) lo = m; else hi = m; }
      const f = cl((tt - R.tAc[lo]) / Math.max(1e-6, R.tAc[lo + 1] - R.tAc[lo]), 0, 1), j = lo + 1, s = (lo + f) * R.paso;
      pos.copy(R.P[lo]).lerp(R.P[j], f); fw.copy(R.F[lo]).lerp(R.F[j], f).normalize(); up.copy(R.U[lo]).lerp(R.U[j], f).normalize(); sd.crossVectors(fw, up).normalize(); up.crossVectors(sd, fw).normalize();
      const rail = railV.copy(pos); let h = 0, cab = 0, bal = 0, gir = 0; aire = false; const E = R.E;
      const VU = E.vuelo;
      if (VU) { const V1 = R.vuelo, kx = XRK(), sc = a => .35 * Math.tanh(a / .35);   /* v52.6 · kx: en gafas el bamboleo y los giros del salto valen el 45 %; sc: el cabeceo del salto nunca pasa de ±20° (tope suave) */
        let cj = 0, bj = 0;
        if (s > V1.s0 && s < VU.b) { h += R.hVuelo(s); const pen = (R.hVuelo(Math.min(s + .25, VU.b)) - R.hVuelo(Math.max(s - .25, V1.s0))) / (Math.min(s + .25, VU.b) - Math.max(s - .25, V1.s0)); cj += .55 * Math.atan(pen);   /* cabeceo: arriba al despegar, abajo al caer */
          if (s > VU.a) { const u = R.tau(tt); bj += .14 * Math.sin(u * TAU) * Math.sin(u * Math.PI); cj -= .62 * Math.sin(u * Math.PI); gir = -.3 * Math.pow(Math.sin(u * Math.PI), 1.4) * kx; aire = true; }
          /* v53.22 · MM-65 · el empuje: tras el estallido (tEmpuje) la posición en planta se cose a la cuerda despegue→aterrizaje en ~1,1 s (sin teletransporte: al despegar y al aterrizar la cuerda y la spline coinciden) y la onda sacude y balancea la vagoneta */
          if (s > VU.a && V1.tEmpuje) { const w = ss(V1.tEmpuje, V1.tEmpuje + 1.1, tt); if (w > 0) { const lam = (s - VU.a) / (VU.b - VU.a), A = V1.A, Bp = V1.Bp; pos.x += (A.x + (Bp.x - A.x) * lam - pos.x) * w; pos.z += (A.z + (Bp.z - A.z) * lam - pos.z) * w; }
            const dp = tt - V1.tEmpuje; if (dp > 0 && dp < .6) { sacude = Math.max(sacude, .9 * (1 - dp / .6)); bal += .09 * Math.sin(Math.min(1, dp / .6) * Math.PI) * kx; } } }   /* en lo alto, la mirada cae hacia el abismo y la vía de abajo */
        if (PR && PR.pozo && tt - V1.tB > .3 && tt - V1.tB < 4.6) { const w = Math.pow(Math.sin(Math.PI * (tt - V1.tB - .3) / 4.3), 2), dx = PR.pozo[0] - pos.x, dz = PR.pozo[1] - pos.z, an = Math.atan2(dx * sd.x + dz * sd.z, dx * fw.x + dz * fw.z); gir -= cl(an * .4, -.3, .3) * w * kx; cj -= .12 * w; }   /* v52.3 · tras aterrizar la mirada se vuelve despacio hacia el pozo y baja un poco: se ve el abismo y su lava, no la pared (ventana suave de 4,3 s; el cabeceo sigue topado a ±20°) */
        const dd = tt - V1.tB; if (dd > 0 && dd < 2.4) { const e = Math.exp(-5 * dd); h -= .07 * e * Math.abs(Math.sin(10 * dd)); cj += V1.cabB * Math.exp(-2.1 * dd) + .03 * e * Math.sin(9 * dd); bj += .035 * Math.exp(-4 * dd) * Math.sin(11 * dd); }   /* el impacto: la suspensión se hunde un palmo (el suelo de la vagoneta no puede bajar del raíl) y la cabeza se recupera despacio (≤ 60°/s) */
        cab += kx * sc(cj); bal += kx * bj; }
      else if (s > E.salto.a && s < E.salto.b) { const u = (s - E.salto.a) / (E.salto.b - E.salto.a); h += E.salto.h * 4 * u * (1 - u); cab += .2 * (1 - 2 * u); bal += .05 * Math.sin(u * TAU); aire = u > .08 && u < .97; }
      if (s > E.botes.a && s < E.botes.b) { const u = (s - E.botes.a) / (E.botes.b - E.botes.a); h += E.botes.h * Math.abs(Math.sin(u * Math.PI * 3)) * Math.pow(1 - u, 1.6); }
      if (s > E.derrumbe.a && s < E.derrumbe.b) sacude = Math.max(sacude, .45);
      if (E.empuje) { const dd = tt - R.tDe(E.empuje.a); if (dd > 0 && dd < 1.4) cab += .1 * Math.exp(-3.2 * dd) * Math.sin(Math.min(1, dd / .12) * Math.PI / 2) - .04 * Math.exp(-5 * dd) * Math.sin(14 * dd); }   /* v52.5 · el empujón de la dinamita: la cabeza se echa atrás (mira arriba) y rebota */
      const enAsc = s > E.ascensor.a && s < E.ascensor.b; if (enAsc) sacude = Math.max(sacude, .22 * ss(0, 6, R.V[lo]));
      const v = lerp(R.V[lo], R.V[j], f); h += (enAsc ? 0 : .008 * Math.sin(s * 11) * v / 12) + Math.min(sacude, 1.2) * .012 * Math.sin(tt * 61) * (1 + .5 * Math.min(1, sacude / 1.5)); { const sr = Math.min(sacude, .5) * (VU ? XRK() : 1); bal += sr * .012 * Math.sin(tt * 47); cab += sr * sr * .0035 * Math.sin(tt * 53); }
      pos.addScaledVector(up, OJO + h).addScaledVector(sd, OX);
      if (gir) { qy.setFromAxisAngle(up, gir); fw.applyQuaternion(qy); sd.crossVectors(fw, up).normalize(); }   /* en lo alto la vista se vuelve hacia el pozo (derecha, donde la vía gira) y la vía de abajo */
      qx.setFromAxisAngle(sd, cab); qz.setFromAxisAngle(fw, -bal); fw.applyQuaternion(qx).applyQuaternion(qz); up.applyQuaternion(qx).applyQuaternion(qz); sd.crossVectors(fw, up).normalize();
      mt.makeBasis(sd, up, fwN.copy(fw).negate()); mt.setPosition(pos); ST.lo = lo; ST.f = f; ST.s = s; ST.h = h; ST.v = v; ST.z = R.zona[lo]; ST.t = tt; ST.rail = rail; ST.cab = cab; ST.bal = bal; ST.enAsc = enAsc; ST.aire = aire; ST.pos = pos; return ST; }

    const cabeza = new T.Vector3();
    const M = { ctrl, get dur() { return R ? R.dur : 142; }, get R() { return R; }, get SN() { return SN; }, W, C, GALIBO,
      avanza(dt, B) { if (fin) return; UL.uT.value += dt; C.rotation.y = yaw;
        if (MV) { MV.avanza(dt); if (MS && MS.ok) { MS.bote = MP.bote; MS.inclina = MP.inclina; const V1 = R && R.vuelo, ms = M.st; MS.brazo += ((V1 && ms && ms.s > V1.s0 + 1 && ms.t < V1.tB + .45 ? 1 : 0) - MS.brazo) * Math.min(1, dt * 7); MS.posa(dt); } }   /* Mevi levanta las manos en el salto */
        if (!listo || !R) return;
        if (!pausa) { t += dt; if (t >= R.dur) { t = R.dur; pausa = true; ctrl.dispatchEvent(new Event('ended')); } }
        const st = donde(t); ry.makeRotationY(-yaw); mr.copy(mt).multiply(ry); W.matrix.copy(mr).invert(); W.matrixWorldNeedsUpdate = true; const E = R.E; st.dt = dt; st.pausa = pausa; st.B = B;
        UL.uWinv.value.copy(mr); UL.uWrot.value.setFromMatrix4(mr);
        /* zona: niebla, luz del asiento, foco */
        const ext = st.z === 0 || st.z === 5; wExt += ((ext ? 1 : 0) - wExt) * Math.min(1, dt * 1.6); wCav += ((st.z === 3 ? 1 : 0) - wCav) * Math.min(1, dt * .9); st.wExt = wExt; st.wCav = wCav;
        const lc = lerp(R.cielo[st.lo] === undefined ? wExt : R.cielo[st.lo], R.cielo[st.lo + 1] === undefined ? wExt : R.cielo[st.lo + 1], st.f), ls = lerp(R.sombra[st.lo] === undefined ? wExt : R.sombra[st.lo], R.sombra[st.lo + 1] === undefined ? wExt : R.sombra[st.lo + 1], st.f);
        UL.uLuzC.value.set(lc, ls, wCav); st.cielo = lc; const luzF = cl(Math.max(lc * 1.6, wExt), 0, 1);
        colF.copy(NIEB.mina).lerp(NIEB.cav, wCav).lerp(NIEB.ext, luzF); S.fog.color.copy(colF); S.background.copy(colF); S.fog.density = .0026 * luzF + (1 - luzF) * (.026 * (1 - wCav) + .009 * wCav);
        foco.intensity = 2.4 * (1 - luzF); if (vagon && vagon.userData.luz) vagon.userData.luz.intensity = 1.1 * (1 - luzF);
        if (W.userData.cielo) { W.userData.cielo.position.copy(st.pos); W.userData.cielo.visible = luzF > .01 && (st.s < E.portal.b + 40 || st.s > E.ascensor.b - 40); }
        /* qué se dibuja: trozos del terreno y tramos del decorado cerca de la vagoneta */
        const cercaExt = luzF > .01 || st.s < E.portal.b + 60 || st.s > E.ascensor.b - 30;
        const enCav = st.s > E.caverna.a - 60 && st.s < E.caverna.b + 30;
        for (let i = 0; i < trozos.length; i++) { const z = trozos[i]; z.m.visible = z.tipo === 'e' ? cercaExt : z.tipo === 'c' ? (st.s > E.caverna.a - 90 && st.s < E.caverna.b + 60) : ((st.s > z.s - 130 && st.s < z.s + 160) || (enCav && z.s > E.portal.b && z.s < E.ascensor.a + 40)); }
        for (let i = 0; i < tramos.length; i++) { const g = tramos[i]; g.visible = st.s >= g.userData.t[0] && st.s <= g.userData.t[1]; }
        /* v50.7 · cadena: los eslabones corren a la velocidad de la vagoneta; el trinquete marca un «clac» por diente (1,2 m), así que su ritmo es la velocidad */
        if (CAD) { const cerc = st.s > CAD.s0 - 45 && st.s < CAD.s1 + 8, eng = st.s > CAD.sg - .4 && st.s < CAD.sh + .6; if (cerc !== CAD.on) { CAD.on = cerc; CAD.vis(cerc); } if (cerc) CAD.anima(pausa ? 0 : dt, st.v);
          GAN.visible = eng; if (eng && !CAD.eng && !pausa && SN) { SN.engancha(); dCad = 0; } CAD.eng = eng;
          if (eng && !pausa && st.v > .2) { dCad += st.v * dt; if (dCad >= CAD.DIENTE) { dCad %= CAD.DIENTE; if (SN) SN.trinq(st.v, 1); } } if (SN) SN.cadena(eng && !pausa ? (0.011 + 0.008 * cl(st.v / 6, 0, 1)) : 0);
          if (eng !== cadDuck) { cadDuck = eng; try { if (window.ORMUSICA && ORMUSICA.agacha) ORMUSICA.agacha(eng ? .5 : 1); } catch (e) {} } }   /* v53.21 · MM-64 · mientras la cadena tira, la música se agacha 6 dB: la intro a pelo enmascara amb-cadena y «no se oía nunca» (Josep 27-12, «la cadena debería sonar desde este frame») */
        /* aterrizajes */
        const V1 = R.vuelo, vh = (st.h - hAnt) / Math.max(dt, 1e-3), enVu = V1 && st.t > V1.tA - 1 && st.t < V1.tB + 1.7;
        /* v52.4 · el gran salto, por ESTADO del reloj (no por cruce entre dos fotogramas): suena aunque se salte con currentTime dentro de la ventana, no se repite al seguir en ella, se rearma al volver atrás («otra vez») y calla en pausa */
        if (V1 && !pausa) { const K = [[V1.tRampa - .05, .8, 0], [V1.tA, 1.2, 1], [V1.tA + .42 * V1.TF, 1, 2], [V1.tB, 1.6, 3]];
          for (let k = 0; k < 4; k++) { const x = K[k][0]; if (st.t < x - .02) { salF[k] = false; continue; } if (salF[k]) continue; salF[k] = true; if (st.t > x + K[k][1]) continue;
            if (k === 0) { if (SN) SN.saltoRampa(); }
            else if (k === 1) { if (SN) SN.saltoDespegue(); chispa(40, -OX, -.4, 1.6); sacude = Math.max(sacude, .7); }
            else if (k === 2) { if (SN) SN.grito(.8, -.7); }
            else { if (SN) SN.saltoAterriza(); chispa(150, -OX, -.4, 3.2); chispa(60, -OX, -.4, 1, true); sacude = Math.max(sacude, 2.4); MP.bote = -.09; MP.inclina = .35; } }
          const duck = st.t > V1.tRampa - .1 && st.t < V1.tB + 1.5; if (duck !== salDuck) { salDuck = duck; try { if (window.ORMUSICA && ORMUSICA.agacha) ORMUSICA.agacha(duck ? (st.t > V1.tB - .1 ? .25 : .5) : 1); } catch (e) {} } }   /* la música baja 6 dB en el despegue y el vuelo y 10 dB en el aterrizaje (se recupera en ~1 s) */
        else if (salDuck) { salDuck = false; try { if (window.ORMUSICA && ORMUSICA.agacha) ORMUSICA.agacha(1); } catch (e) {} }
        tPrev = st.t;
        if (!enVu && vAnt < -1.2 && vh >= -.2 && st.h < .25) { const i = cl(-vAnt / 9, .2, 1); if (SN) SN.bum(i); chispa(Math.round(40 * i), -OX, -.4, 1 + i); sacude = Math.max(sacude, i); MP.bote = -.03 * i; } vAnt = vh; hAnt = st.h; sacude = Math.max(0, sacude - dt * 1.2);
        /* Mevi acompaña los frenazos y los acelerones, y bota un poco */
        acel += ((st.v - velAnt) / Math.max(dt, 1e-3) - acel) * Math.min(1, dt * 3); velAnt = st.v; MP.inclina += (cl(-acel / 14, -.35, .35) + (st.enAsc ? -.12 : 0) - MP.inclina) * Math.min(1, dt * 3); MP.bote += (0 - MP.bote) * Math.min(1, dt * 6); MP.bote += sacude * .004 * Math.sin(t * 40);
        /* escenas */
        for (let i = 0; i < animas.length; i++) animas[i](dt, st);
        /* sonido */
        if (SN) { const sp = st.v / 16.5; SN.pon(SN.retumbo, aire || st.enAsc ? .05 : .22 + sp * .45); SN.pon(SN.viento, (.04 + sp * sp * .3) * (.6 + .4 * wExt)); { const V2 = R.vuelo, u = V2 && st.s > V2.s0 - 1.5 && st.t < V2.tB + .25 ? R.tau(st.t) : -1; SN.saltoVuelo(u); }   /* silbido y aire del salto */ SN.pon(SN.agua, wCav * .3); SN.pon(SN.eco, (1 - wExt) * (1 - wCav) * .12 + (st.z === 2 ? .2 : 0));
          SN.pon(SN.chirrido, aire || st.enAsc ? 0 : cl((1 - Math.abs(R.U[st.lo].y)) * 2.2, 0, 1) * .12 * sp);
          if (SN.fin) SN.fin(t >= R.dur);
          if (SN.rodC) SN.rodC.tick(dt, { v: st.enAsc ? 0 : st.v, s: st.s, fx: R.F[st.lo].x, fz: R.F[st.lo].z, pausa, aire: aire ? 1 : 0, suelo: { grava: st.z === 0 || st.z === 5 ? .9 : st.z === 2 ? .3 : 0, madera: st.z === 1 ? .6 : 0 }, tunel: st.z === 1 || st.z === 4 ? 1 : st.z === 3 ? .8 : st.z === 2 ? .4 : 0 });
          if (SN.traq) SN.traq(dt, st);   /* v53.20 · TRAQUETEO ADAPTATIVO: golpes reales por distancia (sustituye al doble golpe sintetizado cada 1,8 m) */
          if (((st.s > E.gemas.a && st.s < E.gemas.b) || wCav > .5) && (tCamp -= dt) < 0) { tCamp = .35 + Math.random() * 1.1; }
          if (wExt < .5 && Math.random() < dt * 1.5) SN.gota(.08, Math.random() * 2 - 1); }
        /* frenos: chispas en las ruedas antes del ascensor y al llegar */
        const fr = (st.s > E.freno.a && st.s < E.freno.b - 3) || (st.s > E.llegada.a && st.s < E.llegada.b - 4);
        if (!pausa && !aire && !st.enAsc && st.v > 8.5 && Math.random() < dt * (st.v - 7.5) * 1.5) chispa(2, -OX + (Math.random() < .5 ? -1 : 1) * .55, (Math.random() < .5 ? -.75 : .2), .55);   /* chispas en las ruedas cuando corre */
        if (fr && !pausa && st.v > 1.2 && Math.random() < dt * 30) { chispa(4, -OX + (Math.random() < .5 ? -1 : 1) * .55, (Math.random() < .5 ? -.75 : .2), .9); if (SN && Math.random() < dt * 12) SN.golpe(.12, 3500, .25, 0); }
        sAnt = st.s;
        /* los 12 faroles más cercanos (los de las escenas incluidos) */
        const L = UL.uLamp.value, LC = UL.uLampC.value; let n = 0; cabeza.copy(st.pos);
        for (let i = 0; i < lamparas.length; i++) { const l = lamparas[i]; l.d = Math.abs(l.s - st.s) < 70 && l.k > 0 ? l.p.distanceToSquared(cabeza) : 1e9; }
        cerca.length = 0; for (let i = 0; i < lamparas.length; i++) if (lamparas[i].d < 1e8) cerca.push(lamparas[i]); cerca.sort(porD);
        for (let i = 0; i < cerca.length && n < 12; i++) { const l = cerca[i], fl = l.fijo ? .9 + .1 * Math.sin(UL.uT.value * 2.1 + l.f) : .8 + .2 * Math.sin(UL.uT.value * 13 + l.f) * Math.sin(UL.uT.value * 7.3 + l.f * 2); L[n].set(l.p.x, l.p.y, l.p.z, l.k * fl); LC[n].copy(l.c); n++; } for (; n < 12; n++) L[n].set(0, -999, 0, 0);
        for (let i = 0; i < NCH; i++) { if (chVi[i] <= 0) continue; chVi[i] -= dt * (chT[i] ? .8 : 1.6); if (!chT[i]) chV[i * 3 + 1] -= 9.8 * dt; chP[i * 3] += chV[i * 3] * dt; chP[i * 3 + 1] += chV[i * 3 + 1] * dt; chP[i * 3 + 2] += chV[i * 3 + 2] * dt; }
        chG.attributes.position.needsUpdate = true; chG.attributes.vida.needsUpdate = true; chG.attributes.tipo.needsUpdate = true;
        if (!st.enAsc) ruedas.forEach(o => { o.rotation.x -= st.v * dt / .2; }); if (vagon && vagon.userData.avanza) { vagon.userData.acelera(st.v); vagon.userData.avanza(dt, st.enAsc ? 0 : st.v); } M.st = st; },
      recentra(a) { yaw = a; },
      quita() { fin = true; if (MV) MV.quita(); if (SN) SN.para(); SN = null; try { if (volMus !== null && typeof menuAud !== 'undefined') menuAud.volume = volMus; } catch (e) {} if (ESC && ESC.quita) try { ESC.quita(); } catch (e) {}
        if (vagon && vagon.userData.quita) vagon.userData.quita(); S.remove(W, C); S.fog = null; const ya = new Set(); [W, C].forEach(G0 => G0.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !ya.has(o.geometry)) { ya.add(o.geometry); o.geometry.dispose(); } if (o.material) [].concat(o.material).forEach(m => m.dispose()); })); geos.forEach(g => g.dispose()); texs.forEach(x => x.dispose()); tira.forEach(x => x.dispose()); try { if (KL) KL.dispose(); if (rProp) rProp.dispose(); } catch (e) {} } };
    if (window.ORQ && ORQ.gafas) { const id = 'madmine'; (ORQ.pB || (ORQ.pB = new Promise(ok => { const s = document.createElement('script'); s.src = raiz + 'lib/onride-gafas-b.js?v=' + VER; s.onload = s.onerror = () => ok(); document.head.appendChild(s); }))).then(() => { if (ORQ.b && !fin) ORQ.b.activa(M, S, { raiz, id, cam: op.cam, niebla: true, lejos: { sprite: 70, piel: 70 } }); }); }   /* v53.19 · modo gafas (parte b): aligera las geometrías pesadas */
    return M; }

  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => id === 'madmine' ? monta(S, op) : montaAntes(id, S, op);
  const pos = ORMUNDOS.lista.findIndex(m => m.id === 'volcan'); const item = { id: 'madmine', titulo: 'MADMINE', sub: 'LA MINA ABANDONADA', poster: poster() };
  ORMUNDOS.lista.splice(pos >= 0 ? pos + 1 : 0, 0, item);
  ORMUNDOS.madmine = { monta, prepara, GALIBO, OJO, OX };
  ORMUNDOS.sientaMevi = sientaMevi;
})();
