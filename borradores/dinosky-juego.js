/* MSGAME · ONRIDE: DINO SKY / SAUROVAL · EL JUEGO (v53.60 beta) · mediaservi.com · GPL-3.0
   Estación Base → montura Pteranodon biplaza con Mevi a tu lado → vuelo POV frontal (cero alabeo de la vista) → aterrizar, bajar y caminar.
   Todo se comunica con iconos (sin texto): radar de iconos en la barra de la silla, aros y burbujas de acción, viñeta de confort.
   Controles: PC WASD/flechas (volar: W/↑ sube, S/↓ baja, A/D gira) + ratón (mirar) + Espacio (aleteo) + E (montar/bajar/despegar) + Mayús (rápido) + Ctrl/X (frenar y aterrizar)
              móvil: joystick + botones grandes · Quest 3: stick izquierdo (mover/pilotar), stick derecho (giro de 30°), gatillo = aleteo, A = acción, B = frenar.
   DS.juego.* (depuración y pruebas): estado, paso(dt, n), tecla(k, abajo), tp(x, z). */
(function () {
  'use strict';
  const DS = window.DS = window.DS || {}, T = THREE, TAU = Math.PI * 2, cl = (v, a, b) => Math.max(a, Math.min(b, v)), SS = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const Q = new URLSearchParams(location.search), EMB = Q.get('emb') === '1', VER = '53.60';
  const UA = navigator.userAgent || '', QUEST = /OculusBrowser|Quest|Pico|Wolvic/i.test(UA), MOVIL = /Android|iPhone|iPad|Mobile/i.test(UA) || ('ontouchstart' in window && Math.min(screen.width, screen.height) < 900);
  let cal = Q.get('cal') || (QUEST ? 'media' : MOVIL ? 'baja' : 'alta'); if (!/^(alta|media|baja)$/.test(cal)) cal = 'alta';
  if (EMB) document.body.classList.add('emb'); if (MOVIL && !QUEST) document.body.classList.add('tactil');
  const $ = id => document.getElementById(id);
  const cv = $('c'); let R;
  try { R = new T.WebGLRenderer({ canvas: cv, antialias: cal !== 'baja', powerPreference: 'high-performance' }); } catch (e) { $('nodisp').style.display = 'grid'; return; }
  R.outputEncoding = T.sRGBEncoding; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, cal === 'alta' ? 1.75 : cal === 'media' ? 1.25 : 1));
  R.xr.enabled = true; try { R.xr.setReferenceSpaceType('local'); } catch (e) {}
  const escena = new T.Scene(), cam = new T.PerspectiveCamera(72, 1, .08, 2600), rig = new T.Group(); rig.add(cam); escena.add(rig);
  const raiz = '../', V = '?v=' + VER;
  const J = DS.juego = { cal, estado: 'carga', t: 0 };

  /* ---------- sonido (sale por el bus ORBUS de OnRide: paso alto 100 Hz + limitador −1,5 dBFS) ---------- */
  const Son = { c: null, viento: null, gV: null, gF: null, ruido: null,
    inicia() { if (Son.c) return; try { Son.c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } const c = Son.c, n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let s = 0; for (let i = 0; i < n; i++) { s = s * .96 + (Math.random() * 2 - 1) * .1; d[i] = s * 3; } Son.ruido = b;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = .6; const g = c.createGain(); g.gain.value = 0; const src = c.createBufferSource(); src.buffer = b; src.loop = true; src.connect(f); f.connect(g); g.connect(c.destination); src.start(); Son.viento = f; Son.gV = g; },
    reanuda() { if (Son.c && Son.c.state === 'suspended') Son.c.resume(); },
    soplo(v) { if (!Son.c) return; Son.gV.gain.setTargetAtTime(v * .22, Son.c.currentTime, .15); Son.viento.frequency.setTargetAtTime(500 + v * 1400, Son.c.currentTime, .2); },
    golpe(v, hz, dur, tipo) { const c = Son.c; if (!c) return; const t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); g.connect(c.destination);
      if (tipo === 'r') { const s = c.createBufferSource(); s.buffer = Son.ruido; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(hz, t); f.frequency.exponentialRampToValueAtTime(hz * .3, t + dur); s.connect(f); f.connect(g); s.start(t, Math.random()); s.stop(t + dur); }
      else { const o = c.createOscillator(); o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * .5, t + dur); o.connect(g); o.start(t); o.stop(t + dur); } },
    aleteo() { Son.golpe(.55, 900, .34, 'r'); }, paso(s) { Son.golpe(.25, s ? 700 : 420, .09, 'r'); }, choque() { Son.golpe(.9, 140, .35, 'o'); Son.golpe(.6, 600, .25, 'r'); }, pip() { Son.golpe(.2, 880, .12, 'o'); } };

  /* ---------- entrada ---------- */
  const K = {}, JOY = { x: 0, y: 0 }, TQ = { al: 0, fre: 0, acc: 0 }, X = { mx: 0, my: 0 };
  const pulsa = k => !!K[k];
  addEventListener('keydown', e => { if (e.repeat) return; K[e.code] = 1; if (e.code === 'KeyE' || e.code === 'Enter') TQ.acc = 1; if (e.code === 'Escape' && EMB) salir(); if (/^(Space|Arrow|Tab)/.test(e.code)) e.preventDefault(); Son.reanuda(); });
  addEventListener('keyup', e => { K[e.code] = 0; });
  let arrastra = false, ul = null; cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && e.clientX < innerWidth * .4 && e.clientY > innerHeight * .5) return; arrastra = true; ul = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); Son.reanuda(); });
  addEventListener('pointerup', () => { arrastra = false; ul = null; });
  addEventListener('pointermove', e => { if (!arrastra || !ul || R.xr.isPresenting) return; X.mx += (e.clientX - ul[0]) * .0042; X.my += (e.clientY - ul[1]) * .0042; ul = [e.clientX, e.clientY]; });
  function salir() { try { if (EMB) parent.postMessage({ msg: 'cerrar' }, '*'); else history.back(); } catch (e) {} }
  $('sal').onclick = salir;
  { const j = $('joy'), p = j.firstElementChild; let id = null; const mv = e => { const b = j.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2), r = b.width / 2, l = Math.min(1, Math.hypot(dx, dy) / r), a = Math.atan2(dy, dx); JOY.x = Math.cos(a) * l; JOY.y = Math.sin(a) * l; p.style.transform = `translate(${JOY.x * 38}px,${JOY.y * 38}px)`; };
    j.addEventListener('pointerdown', e => { id = e.pointerId; j.setPointerCapture(id); mv(e); Son.reanuda(); }); j.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); }); const fin = e => { if (e.pointerId === id) { id = null; JOY.x = JOY.y = 0; p.style.transform = ''; } }; j.addEventListener('pointerup', fin); j.addEventListener('pointercancel', fin);
    const bt = (el, f) => { el.addEventListener('pointerdown', e => { f(1); el.classList.add('on'); e.preventDefault(); Son.reanuda(); }); const o = () => { f(0); el.classList.remove('on'); }; el.addEventListener('pointerup', o); el.addEventListener('pointercancel', o); };
    bt($('bAle'), v => { TQ.al = v; }); bt($('bFre'), v => { TQ.fre = v; }); bt($('bAcc'), v => { if (v) TQ.acc = 1; }); }

  /* ---------- carga: mundo, montura, Mevi ---------- */
  const barra = f => { $('carga').style.width = Math.round(f * 100) + '%'; };
  let W = null, F = null, PT = null, PT2 = null, MEVI = null, MS = null, C = null, MONTURA = null;
  const sc = u => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => ko(new Error(u)); document.head.appendChild(s); });
  const glb = u => new Promise((ok, ko) => { const L = new T.GLTFLoader(); if (window.MeshoptDecoder) L.setMeshoptDecoder(window.MeshoptDecoder); L.load(u, ok, undefined, ko); });
  const v3 = (x, y, z) => new T.Vector3(x, y, z), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), vA = new T.Vector3();
  const giraW = (b, qr) => { b.parent.getWorldQuaternion(q2); b.getWorldQuaternion(q3); q3.premultiply(qr); b.quaternion.copy(q2.invert().multiply(q3)); b.updateMatrixWorld(true); };

  /* ---------- la montura: modelo con huesos, aleteo, cuello vivo ---------- */
  function Montura(gl, ojo) {
    const raizM = T.SkeletonUtils.clone(gl.scene), B = {}, rest = {}; raizM.traverse(o => { if (o.isBone) { B[o.name] = o; rest[o.name] = o.quaternion.clone(); } if (o.isMesh || o.isSkinnedMesh) { o.frustumCulled = false; if (o.material) { o.material = o.material.clone(); if (/memb/i.test(o.name) || /memb/i.test(o.material.name)) o.material.side = T.DoubleSide; } } });
    const g = new T.Group(); g.add(raizM); const m = { g, B, ph: Math.random() * 6, mod: 'posado', ala: 0, cuello: 0 };
    const eje = new T.Vector3(), qa = new T.Quaternion(), dir = new T.Vector3(), der = new T.Vector3();
    /* a1..a3: ángulos (rad) del ala interior, media y punta en torno al eje de avance; + sube el ala derecha */
    m.pose = (a1, a2, a3, cab, cabY) => { for (const k in B) B[k].quaternion.copy(rest[k]); g.updateMatrixWorld(true); g.getWorldQuaternion(q1); eje.set(0, 0, -1).applyQuaternion(q1); der.set(1, 0, 0).applyQuaternion(q1); const up = dir.set(0, 1, 0).applyQuaternion(q1).clone();
      for (const [lado, s] of [['R', 1], ['L', -1]]) { giraW(B['wing_in_' + lado], qa.setFromAxisAngle(eje, a1 * s)); giraW(B['wing_mid_' + lado], qa.setFromAxisAngle(eje, a2 * s)); giraW(B['wing_out_' + lado], qa.setFromAxisAngle(eje, a3 * s)); }
      giraW(B.neck1, qa.setFromAxisAngle(der, -cab * .35)); giraW(B.neck2, qa.setFromAxisAngle(der, -cab * .45)); giraW(B.head, qa.setFromAxisAngle(der, -cab * .6)); if (cabY) { giraW(B.neck2, qa.setFromAxisAngle(up, cabY * .5)); giraW(B.head, qa.setFromAxisAngle(up, cabY * .7)); } };
    return m; }

  /* ---------- estado de la montura jugable ---------- */
  const MZ = { pos: v3(0, 0, 0), yaw: 0, pitch: 0, roll: 0, vel: 0, vy: 0, mod: 'posado', t: 0, ale: 0, flapT: 0, brazoL: 0, giro: 0, cabY: 0, fase: 0, noche: 0 };
  const SEAT = v3(.29, 1.40, -.02), DESM = v3(2.3, 0, .2);
  const P = { pos: v3(0, 0, 0), yaw: 0, pitch: 0, vyl: 0, modo: 'pie', t: 0, pasoT: 0, ojo: 1.62, viewYaw: 0, viewPitch: 0, trans: null, snapL: 0 };

  function qVuelo(out, yaw, pitch) { return out.setFromEuler(new T.Euler(pitch, yaw, 0, 'YXZ')); }
  const fwd = (yaw, pitch, o) => (o || new T.Vector3()).set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));

  /* ---------- radar de iconos en la barra de la silla + burbujas de acción ---------- */
  function Radar() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), tx = new T.CanvasTexture(c); if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    const m = new T.Mesh(new T.CircleGeometry(.2, 48), new T.MeshBasicMaterial({ map: tx, transparent: true })); const marco = new T.Mesh(new T.TorusGeometry(.205, .014, 10, 48), new T.MeshStandardMaterial({ color: 0xd8a63a, metalness: .85, roughness: .3 })); const gr = new T.Group(); gr.add(m, marco);
    const icono = (k, px, py, r, col) => { x.save(); x.translate(px, py); x.fillStyle = col; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.strokeStyle = '#102030'; x.lineWidth = 2.2; x.stroke(); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = r * .22; x.lineCap = x.lineJoin = 'round'; const s = r / 10;
      if (k === 'estacion') { x.beginPath(); x.moveTo(-6 * s, 0); x.lineTo(0, -6 * s); x.lineTo(6 * s, 0); x.lineTo(4.5 * s, 0); x.lineTo(4.5 * s, 5.5 * s); x.lineTo(-4.5 * s, 5.5 * s); x.lineTo(-4.5 * s, 0); x.closePath(); x.fill(); }
      else if (k === 'torre') { x.beginPath(); for (let i = 0; i < 4; i++) { x.moveTo(-6 * s + i * 3.4 * s, 6 * s - i * 3.4 * s); x.lineTo(-3 * s + i * 3.4 * s, 6 * s - i * 3.4 * s); x.lineTo(-3 * s + i * 3.4 * s, 3 * s - i * 3.4 * s); } x.stroke(); }
      else if (k === 'muelle') { x.beginPath(); x.moveTo(-7 * s, 1 * s); x.lineTo(7 * s, 1 * s); x.moveTo(-5 * s, 1 * s); x.lineTo(-5 * s, 6 * s); x.moveTo(5 * s, 1 * s); x.lineTo(5 * s, 6 * s); x.moveTo(0, -6 * s); x.lineTo(0, 1 * s); x.stroke(); }
      else { x.beginPath(); x.arc(0, 0, 3 * s, 0, TAU); x.fill(); } x.restore(); };
    const col = { estacion: '#e8a13a', muelle: '#3aa3e8', torre: '#52b36a' };
    return { gr, dibuja(p, yaw) { x.clearRect(0, 0, 256, 256); const g = x.createRadialGradient(128, 128, 20, 128, 128, 126); g.addColorStop(0, 'rgba(18,44,64,.92)'); g.addColorStop(1, 'rgba(8,22,34,.96)'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 126, 0, TAU); x.fill();
        x.strokeStyle = 'rgba(160,220,255,.28)'; x.lineWidth = 2; for (const r of [42, 84, 120]) { x.beginPath(); x.arc(128, 128, r, 0, TAU); x.stroke(); } x.beginPath(); x.moveTo(128, 8); x.lineTo(128, 248); x.moveTo(8, 128); x.lineTo(248, 128); x.stroke();
        x.fillStyle = '#fff'; x.beginPath(); x.moveTo(128, 112); x.lineTo(140, 142); x.lineTo(128, 134); x.lineTo(116, 142); x.closePath(); x.fill();
        for (const o of W.pois) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz), rel = Math.atan2(dx, -dz) - (-yaw), a = Math.atan2(Math.sin(rel + yaw * 0), Math.cos(rel)); const ang = Math.atan2(dx, -dz) + yaw; const rr = Math.min(1, Math.pow(d / 420, .55)) * 106, px = 128 + Math.sin(ang) * rr, py = 128 - Math.cos(ang) * rr; icono(o.tipo, px, py, d > 420 ? 11 : 15, col[o.tipo] || '#aaa'); }
        tx.needsUpdate = true; } }; }
  const Burbuja = (k) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = 'rgba(14,30,46,.82)'; x.beginPath(); x.arc(64, 64, 58, 0, TAU); x.fill(); x.strokeStyle = '#f2d27a'; x.lineWidth = 6; x.stroke(); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 9; x.lineCap = x.lineJoin = 'round';
    if (k === 'monta') { x.beginPath(); x.moveTo(30, 82); x.quadraticCurveTo(64, 20, 98, 82); x.stroke(); x.beginPath(); x.moveTo(40, 92); x.lineTo(88, 92); x.stroke(); }
    else if (k === 'baja') { x.beginPath(); x.moveTo(64, 28); x.lineTo(64, 90); x.moveTo(38, 66); x.lineTo(64, 94); x.lineTo(90, 66); x.stroke(); }
    else { x.beginPath(); x.moveTo(24, 76); x.quadraticCurveTo(44, 34, 64, 62); x.quadraticCurveTo(84, 34, 104, 76); x.stroke(); x.beginPath(); x.moveTo(64, 62); x.lineTo(64, 98); x.stroke(); }
    const tx = new T.CanvasTexture(c); if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true })); s.scale.setScalar(.9); s.renderOrder = 50; s.visible = false; return s; };
  const bMonta = Burbuja('monta'), bBaja = Burbuja('baja'), bVuela = Burbuja('vuela');

  /* ---------- viñeta de confort (también en las gafas: un anillo pegado a la cámara) ---------- */
  const VIG = { u: { v: { value: 0 } } };
  { const g = new T.PlaneGeometry(2.4, 2.4), m = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uV: VIG.u.v }, vertexShader: 'varying vec2 vU; void main(){ vU = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 vU; uniform float uV; void main(){ float r = length(vU) / 1.1; float a = smoothstep(.62 - uV*.34, 1.05, r) * uV; gl_FragColor = vec4(0.,0.,0., clamp(a*1.25,0.,.92)); }' });
    const vm = new T.Mesh(g, m); vm.position.z = -.32; vm.renderOrder = 100; vm.frustumCulled = false; cam.add(vm); VIG.mesh = vm; }

  /* ---------- puesta en marcha ---------- */
  async function carga() {
    barra(.05); W = DS.mundo(T, escena, { cal }); F = W.F; barra(.35);
    const g1 = await glb(raiz + 'packs/dinosky/pteranodon.glb' + V); barra(.55);
    PT = Montura(g1); PT2 = Montura(g1); escena.add(PT.g, PT2.g); MONTURA = PT;
    const dA = W.dock.A, dB = W.dock.B; MZ.pos.set(dA.x, dA.y + .62, dA.z); MZ.yaw = -Math.PI / 2; PT2.g.position.set(dB.x, dB.y + .62, dB.z); PT2.g.rotation.y = -Math.PI / 2 - .12;
    C = new T.Group(); C.position.copy(SEAT); PT.g.add(C);
    const radar = J.radar = Radar(); radar.gr.position.set(0, .93, -.34); radar.gr.rotation.x = -1.02; PT.g.add(radar.gr);
    PT.g.add(bVuela); escena.add(bMonta, bBaja);
    P.pos.set(W.spawn.x, W.spawn.y, W.spawn.z); P.yaw = -Math.PI / 2; barra(.7);
    try { MEVI = await ORXR.mevi(C, { raiz, halo: false }); barra(.9); MEVI.piv.traverse(o => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial) { o.material.roughness = Math.max(.6, o.material.roughness); } }); const u = { x: -.59, esc: .7, asiento: -.76, barra: { y: -.47, z: -.44 } }; if (ORMUNDOS.sientaMevi) MS = ORMUNDOS.sientaMevi(T, C, MEVI, u); } catch (e) { console.warn('Mevi', e); }
    barra(1); J.estado = 'listo'; $('botones').style.visibility = 'visible'; try { const ok = await (window.MSXR ? MSXR.soporta() : Promise.resolve(false)); if (ok || (navigator.xr && QUEST)) $('bVr').style.display = 'grid'; } catch (e) {}
    ajusta(); R.setAnimationLoop(bucle); }
  carga().catch(e => { console.error(e); J.estado = 'error'; J.error = String(e && e.stack || e); });

  function ajusta() { const w = innerWidth, h = innerHeight; if (R.xr.isPresenting) return; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1 ? 86 : 72; cam.updateProjectionMatrix(); }
  addEventListener('resize', ajusta);
  $('bJug').onclick = () => { Son.inicia(); Son.reanuda(); $('ini').classList.add('fuera'); J.estado = 'pie'; P.modo = 'pie'; if (!MOVIL && cv.requestPointerLock && 0) cv.requestPointerLock(); };
  $('bCal').onclick = () => { const o = ['alta', 'media', 'baja'], n = o[(o.indexOf(cal) + 1) % 3]; location.search = '?cal=' + n + (EMB ? '&emb=1' : ''); };
  $('bVr').onclick = async () => { Son.inicia(); try { const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] }); R.setPixelRatio(1); await R.xr.setSession(s); R.xr.setFoveation && R.xr.setFoveation(1); $('ini').classList.add('fuera'); J.estado = 'pie'; s.addEventListener('end', () => { ajusta(); }); } catch (e) { console.warn('XR', e); } };

  /* ---------- gafas: mandos ---------- */
  const XR = { snapOk: true, aL: 0, bL: 0, gat: 0 };
  function leeMandos() { const s = R.xr.getSession && R.xr.getSession(); const o = { mx: 0, my: 0, tx: 0, al: 0, a: 0, b: 0 }; if (!s) return o;
    for (const src of s.inputSources) { const gp = src.gamepad; if (!gp) continue; const ax = gp.axes, bt = gp.buttons, sx = ax.length >= 4 ? ax[2] : ax[0], sy = ax.length >= 4 ? ax[3] : ax[1];
      if (src.handedness === 'left') { o.mx = Math.abs(sx) > .15 ? sx : 0; o.my = Math.abs(sy) > .15 ? sy : 0; if (bt[0] && bt[0].pressed) o.al = 1; if (bt[4] && bt[4].pressed) o.a = 1; if (bt[5] && bt[5].pressed) o.b = 1; }
      else { o.tx = Math.abs(sx) > .1 ? sx : 0; if (bt[0] && bt[0].pressed) o.al = 1; if (bt[4] && bt[4].pressed) o.a = 1; if (bt[5] && bt[5].pressed) o.b = 1; } }
    return o; }

  /* ---------- bucle ---------- */
  const tmp = new T.Vector3(), tmp2 = new T.Vector3(), qM = new T.Quaternion(), qN = new T.Quaternion(), vv = new T.Vector3();
  const cerca = (a, b, r) => Math.hypot(a.x - b.x, a.z - b.z) < r;
  function entrada() { const xr = R.xr.isPresenting ? leeMandos() : null;
    let ix = (pulsa('KeyD') || pulsa('ArrowRight') ? 1 : 0) - (pulsa('KeyA') || pulsa('ArrowLeft') ? 1 : 0) + JOY.x, iy = (pulsa('KeyW') || pulsa('ArrowUp') ? 1 : 0) - (pulsa('KeyS') || pulsa('ArrowDown') ? 1 : 0) - JOY.y;
    let al = pulsa('Space') || TQ.al, fre = pulsa('ControlLeft') || pulsa('KeyX') || TQ.fre, rap = pulsa('ShiftLeft') || pulsa('ShiftRight');
    if (xr) { if (Math.abs(xr.mx) > Math.abs(ix)) ix = xr.mx; if (Math.abs(xr.my) > 0) iy = -xr.my; al = al || xr.al; fre = fre || xr.b; if (xr.a && !XR.aL) TQ.acc = 1; XR.aL = xr.a; if (Math.abs(xr.tx) > .7 && XR.snapOk) { const s = Math.sign(xr.tx) * Math.PI / 6; if (P.modo === 'pie') P.yaw -= s; else P.viewYaw -= s; XR.snapOk = false; } else if (Math.abs(xr.tx) < .35) XR.snapOk = true; }
    return { ix: cl(ix, -1, 1), iy: cl(iy, -1, 1), al: !!al, fre: !!fre, rap }; }

  /* ---- a pie ---- */
  const asientoMundo = v => { qVuelo(qM, MZ.yaw, MZ.pitch); return v.copy(SEAT).applyQuaternion(qM).add(MZ.pos); };
  function actualizaPie(dt, e) {
    const sp = (e.rap ? 5.2 : 2.9) * dt; P.yaw -= X.mx; X.mx = 0; P.viewPitch = cl(P.viewPitch - X.my, -1.3, 1.3); X.my = 0;
    const fy = P.yaw + P.viewYaw, mx = e.ix, mz = e.iy; if (mx || mz) { const l = Math.min(1, Math.hypot(mx, mz)); const ang = Math.atan2(mx, mz); const d = fy + Math.PI - 0 * ang; const ax = -Math.sin(fy) * mz + Math.cos(fy) * mx, az = -Math.cos(fy) * mz - Math.sin(fy) * mx; F.pie(P.pos, ax * sp / Math.max(1, Math.hypot(ax, az)) * l, az * sp / Math.max(1, Math.hypot(ax, az)) * l, .35, 1.7, .5);
      P.pasoT -= dt * (e.rap ? 1.7 : 1); if (P.pasoT < 0) { P.pasoT = .45; Son.paso(Math.hypot(P.pos.x, P.pos.z) < 36); } } else F.pie(P.pos, 0, 0, .35, 1.7, .5);
    rig.position.set(P.pos.x, P.pos.y + P.ojo, P.pos.z); rig.rotation.set(0, P.yaw, 0); cam.rotation.set(R.xr.isPresenting ? 0 : P.viewPitch, 0, 0); Son.soplo(.06);
    /* ¿hay montura cerca? */
    const cMont = cerca(P.pos, MZ.pos, 3.6) && Math.abs(P.pos.y - (MZ.pos.y - .55)) < 3 && MZ.mod === 'posado'; bMonta.visible = cMont; if (cMont) bMonta.position.set(MZ.pos.x, MZ.pos.y + 2.6, MZ.pos.z);
    if (cMont && TQ.acc) { TQ.acc = 0; sube(); } TQ.acc = 0; }
  function sube() { P.modo = 'sube'; P.trans = { t: 0, de: rig.position.clone(), yaw0: P.yaw }; Son.pip(); }

  /* ---- sentado / vuelo ---- */
  function orientaMontura(dt) { PT.g.position.copy(MZ.pos); PT.g.rotation.set(MZ.pitch, MZ.yaw, MZ.roll, 'YXZ'); }
  function camaraMontura(dt, look) { asientoMundo(tmp); const dy = P.viewYaw; rig.position.copy(tmp); qVuelo(qM, MZ.yaw, MZ.pitch); qN.setFromAxisAngle(vv.set(0, 1, 0), dy); rig.quaternion.copy(qM).multiply(qN); cam.rotation.set(R.xr.isPresenting ? 0 : P.viewPitch, 0, 0); }
  function actualizaSube(dt) { const tr = P.trans; tr.t += dt / .9; const k = SS(0, 1, tr.t); asientoMundo(tmp); rig.position.lerpVectors(tr.de, tmp, k); qVuelo(qM, MZ.yaw, MZ.pitch); rig.quaternion.slerp(qM, k); cam.rotation.set(R.xr.isPresenting ? 0 : P.viewPitch * (1 - k), 0, 0); VIG.u.v.value = Math.max(VIG.u.v.value, Math.sin(k * Math.PI) * .5);
    if (tr.t >= 1) { P.modo = 'sentado'; P.viewYaw = 0; P.viewPitch = 0; MZ.mod = 'posado'; P.trans = null; if (MEVI && MEVI.gesto) { /* sentada: sin gestos */ } } }
  function actualizaSentado(dt, e) {
    P.viewYaw = cl(P.viewYaw - X.mx, -2.6, 2.6); X.mx = 0; P.viewPitch = cl(P.viewPitch - X.my, -1.1, 1.1); X.my = 0; if (!R.xr.isPresenting) { P.viewYaw *= (1 - Math.min(1, dt * .06)); }
    orientaMontura(dt); camaraMontura(dt); const enAire = MZ.mod !== 'posado'; Son.soplo(.04);
    bVuela.visible = true; bVuela.position.set(0, 2.9, -.2); bBaja.visible = false; bMonta.visible = false;
    if (TQ.acc && e.fre) { } if (TQ.acc) { TQ.acc = 0; if (cerca(MZ.pos, MZ.pos, 1)) baja(); }
    if (e.al) despega(); }
  function baja() { P.modo = 'baja'; P.trans = { t: 0, de: rig.position.clone() }; const out = v3(0, 0, 0); qVuelo(qM, MZ.yaw, 0); out.set(DESM.x * 0 + 2.4, 0, .4).applyQuaternion(qM); P.destino = new T.Vector3(MZ.pos.x + out.x, 0, MZ.pos.z + out.z); P.destino.y = F.suelo(P.destino.x, P.destino.z, MZ.pos.y, 1.2); P.yaw = MZ.yaw; P.viewYaw = 0; }
  function actualizaBaja(dt) { const tr = P.trans; tr.t += dt / .8; const k = SS(0, 1, tr.t); const fin = v3(P.destino.x, P.destino.y + P.ojo, P.destino.z); rig.position.lerpVectors(tr.de, fin, k); rig.rotation.set(0, P.yaw, 0); VIG.u.v.value = Math.max(VIG.u.v.value, Math.sin(k * Math.PI) * .45); cam.rotation.set(0, 0, 0);
    if (tr.t >= 1) { P.modo = 'pie'; P.pos.copy(P.destino); P.trans = null; bBaja.visible = false; } orientaMontura(dt); }
  function despega() { if (MZ.mod !== 'posado') return; P.modo = 'vuelo'; MZ.mod = 'despega'; MZ.vel = .5; MZ.t = 0; Son.aleteo(); }

  const esf = [{ x: 0, y: .35, z: 0, r: 1.05 }, { x: 1.7, y: .5, z: -.1, r: .8 }, { x: -1.7, y: .5, z: -.1, r: .8 }, { x: 3.2, y: .5, z: -.4, r: .6 }, { x: -3.2, y: .5, z: -.4, r: .6 }, { x: 0, y: .95, z: -2.7, r: .42 }, { x: 0, y: .78, z: -3.9, r: .25 }, { x: 0, y: .3, z: 1.6, r: .5 }];
  const eW = esf.map(o => ({ x: 0, y: 0, z: 0, r: o.r }));
  function actualizaVuelo(dt, e) {
    const modo = MZ.mod; MZ.t += dt; const quieto = modo === 'posado';
    P.viewYaw = cl(P.viewYaw - X.mx, -2.8, 2.8); X.mx = 0; P.viewPitch = cl(P.viewPitch - X.my, -1.2, 1.2); X.my = 0; if (!R.xr.isPresenting) { P.viewYaw *= (1 - Math.min(1, dt * .12)); P.viewPitch *= (1 - Math.min(1, dt * .12)); }
    let base = 16;
    if (modo === 'despega') { MZ.vel = Math.min(15, MZ.vel + 5.2 * dt); const f = fwd(MZ.yaw, 0, tmp); MZ.pos.x += f.x * MZ.vel * dt; MZ.pos.z += f.z * MZ.vel * dt; const x1 = W.dock.x1; const sobre = MZ.pos.x > x1 - 8; if (sobre) { MZ.pitch += (.2 - MZ.pitch) * Math.min(1, dt * 1.6); MZ.pos.y += Math.max(0, MZ.vel - 9) * .55 * dt; } if (MZ.pos.x > x1 + 1.5 && MZ.vel > 13) { MZ.mod = 'vuelo'; } }
    else if (modo === 'vuelo') {
      const giro = -e.ix * (pulsa('ArrowLeft') || pulsa('ArrowRight') || pulsa('KeyA') || pulsa('KeyD') ? 1 : 1) * .62; MZ.giro += (giro - MZ.giro) * Math.min(1, dt * 3); MZ.yaw += MZ.giro * dt * (R.xr.isPresenting ? .8 : 1);
      const cab = e.iy; if (Math.abs(cab) > .05) MZ.pitch += cab * .7 * dt; else MZ.pitch += (0 - MZ.pitch) * Math.min(1, dt * .55); MZ.pitch = cl(MZ.pitch, -.62, .55);
      const obj = (e.rap ? 24 : e.fre ? 8 : 16) - MZ.pitch * 12; MZ.vel += (cl(obj, 7, 30) - MZ.vel) * Math.min(1, dt * .8); if (e.al) { MZ.ale = Math.min(1, MZ.ale + dt * 5); MZ.vy += (4.2 - MZ.vy) * Math.min(1, dt * 3); } else { MZ.ale = Math.max(0, MZ.ale - dt * 2); MZ.vy *= (1 - Math.min(1, dt * 1.8)); }
      MZ.roll += (-MZ.giro * .8 - MZ.roll) * Math.min(1, dt * 2.5);
      fwd(MZ.yaw, MZ.pitch, tmp); vv.copy(tmp).multiplyScalar(MZ.vel); vv.y += MZ.vy; const v0 = vv.length();
      qVuelo(qM, MZ.yaw, MZ.pitch); for (let i = 0; i < esf.length; i++) { tmp2.set(esf[i].x, esf[i].y, esf[i].z).applyQuaternion(qM); eW[i].x = tmp2.x; eW[i].y = tmp2.y; eW[i].z = tmp2.z; }
      const px = MZ.pos.x + vv.x * dt, py = MZ.pos.y + vv.y * dt, pz = MZ.pos.z + vv.z * dt; const pp = { x: px, y: py, z: pz }; const hit = F.vuela(eW, pp, vv, .15); MZ.pos.set(pp.x, pp.y, pp.z);
      if (hit.n) { const pen = hit.pen; const imp = v0 > 0 ? Math.max(0, 1 - vv.length() / v0) : 0; if (imp > .08 && MZ.fase < .1) { Son.choque(); MZ.fase = .5; J.choques = (J.choques || 0) + 1; VIG.u.v.value = Math.max(VIG.u.v.value, .5); }
        MZ.vel = Math.max(5, vv.length() * (vv.dot(tmp) > 0 ? 1 : .6)); MZ.vy = vv.y * .5; if (hit.ny > .5 * hit.n) MZ.pitch = Math.max(MZ.pitch, .0); }
      if (MZ.pos.y - .6 < W.SEA + .35) { MZ.pos.y = W.SEA + .95; if (MZ.vy < 0) MZ.vy = 0; if (MZ.pitch < 0) MZ.pitch *= .6; } if (MZ.pos.y > 360) { MZ.pos.y = 360; MZ.pitch = Math.min(0, MZ.pitch); }
      MZ.fase = Math.max(0, MZ.fase - dt);
      /* aterrizar: despacio, cerca del suelo y frenando */
      const suelo = F.suelo(MZ.pos.x, MZ.pos.z, MZ.pos.y, 1.6), agl = MZ.pos.y - .62 - suelo; MZ.agl = agl; W.normal(MZ.pos.x, MZ.pos.z, vA.set(0, 0, 0).toArray()); const nn = W.normal(MZ.pos.x, MZ.pos.z, []);
      if (e.fre && MZ.vel < 11 && agl < 2.6 && nn[1] > .9 && suelo > W.SEA + .2) { MZ.mod = 'aterriza'; MZ.t = 0; }
    }
    else if (modo === 'aterriza') { MZ.vel = Math.max(0, MZ.vel - 6 * dt); fwd(MZ.yaw, 0, tmp); MZ.pos.x += tmp.x * MZ.vel * dt; MZ.pos.z += tmp.z * MZ.vel * dt; const s = F.suelo(MZ.pos.x, MZ.pos.z, MZ.pos.y, 1.6), ob = s + .62; MZ.pos.y += (ob - MZ.pos.y) * Math.min(1, dt * 2.2); MZ.pitch += (-.04 - MZ.pitch) * Math.min(1, dt * 2); MZ.roll *= (1 - Math.min(1, dt * 3));
      if (MZ.vel < .2 && Math.abs(MZ.pos.y - ob) < .06) { MZ.mod = 'posado'; MZ.pitch = 0; MZ.vel = 0; P.modo = 'sentado'; Son.golpe(.4, 150, .3, 'o'); if (MEVI) try { MEVI.gesto('aplaude'); } catch (er) {} } }
    orientaMontura(dt); camaraMontura(dt);
    const v = cl(MZ.vel / 24, 0, 1); Son.soplo(modo === 'posado' ? .04 : .2 + v * .9);
    const turb = Math.abs(MZ.giro) + Math.abs(MZ.pitch) * .7 + (modo === 'despega' ? .25 : 0); VIG.u.v.value += (cl(turb * .9, 0, .62) - VIG.u.v.value) * Math.min(1, dt * 2.2);
    const ahora = MZ.mod; bVuela.visible = ahora === 'posado'; bMonta.visible = false; }
  function actualizaPosado(dt, e) { }

  /* ---- animación de aleteo, cuello y Mevi ---- */
  function anima(dt) {
    const ph = MZ.mod; let a1 = 0, a2 = 0, a3 = 0, cab = 0, cabY = 0;
    if (ph === 'posado' || P.modo === 'pie' || P.modo === 'sube' || P.modo === 'baja') { MZ.flapT += dt * 1.1; a1 = 1.05 + Math.sin(MZ.flapT * 1.3) * .03; a2 = .22; a3 = -.15; cab = -.18 + Math.sin(MZ.flapT * .9) * .06; cabY = Math.sin(MZ.flapT * .6) * .25; }
    else { const fr = ph === 'despega' ? 2.6 : (MZ.ale > .1 ? 2.4 : 1.1 + Math.max(0, -MZ.pitch) * .4); MZ.flapT += dt * fr * TAU * .5; const A = ph === 'despega' ? .62 : (MZ.ale > .1 ? .6 : .13 + .04 * Math.sin(MZ.flapT * .2)); const f = MZ.flapT; a1 = Math.sin(f) * A * .7; a2 = Math.sin(f - .55) * A * .75; a3 = Math.sin(f - 1.15) * A * 1.0; cab = MZ.pitch * .5 + Math.sin(f * .5) * .04;
      if ((ph === 'despega' || MZ.ale > .1) && Math.sin(f) > .985 && !MZ.sonoAl) { Son.aleteo(); MZ.sonoAl = 1; } if (Math.sin(f) < 0) MZ.sonoAl = 0; }
    PT.pose(a1, a2, a3, cab, cabY);
    PT2.ph += dt; PT2.pose(1.05 + Math.sin(PT2.ph * 1.4) * .03, .22, -.15, -.15 + Math.sin(PT2.ph * .8) * .08, Math.sin(PT2.ph * .5) * .35);
    if (MEVI) { MEVI.avanza(dt); if (MS && MS.ok) { MS.inclina = MZ.pitch * 0; MS.bote = Math.sin(MZ.flapT * 2) * .01 * (ph === 'vuelo' ? 1 : 0); MS.posa(dt); } } }

  let tAnt = 0;
  function actualiza(dt) {
    J.t += dt; const e = entrada(); W.actualiza(J.t, cam);
    if (J.estado === 'listo' || J.estado === 'carga' || J.estado === 'error') { rig.position.set(P.pos.x, P.pos.y + 2.6, P.pos.z); rig.rotation.set(0, Math.sin(J.t * .1) * .4 - Math.PI / 2, 0); cam.rotation.set(-.08, 0, 0); anima(dt); return; }
    P.t += dt; bVuela.visible = false;
    switch (P.modo) { case 'pie': actualizaPie(dt, e); bBaja.visible = false; break; case 'sube': actualizaSube(dt); break; case 'sentado': actualizaSentado(dt, e); if (MZ.mod !== 'posado') {} break; case 'vuelo': actualizaVuelo(dt, e); break; case 'baja': actualizaBaja(dt); break; }
    if (P.modo === 'sentado' && MZ.mod === 'posado' && TQ.acc) { }
    if (P.modo === 'sentado') { bBaja.visible = true; bBaja.position.set(PT.g.position.x, PT.g.position.y + 2.6, PT.g.position.z - 0); bBaja.position.x += 0; const eS = e; bBaja.visible = false; }
    if (P.modo !== 'pie') { VIG.u.v.value += (0 - VIG.u.v.value) * Math.min(1, dt * (P.modo === 'sentado' ? 2 : .0)); }
    if (P.modo === 'pie') VIG.u.v.value += (0 - VIG.u.v.value) * Math.min(1, dt * 3);
    if (J.radar && (J.t * 10 | 0) !== (tAnt * 10 | 0)) J.radar.dibuja({ x: MZ.pos.x, z: MZ.pos.z }, MZ.yaw); tAnt = J.t;
    anima(dt); }
  /* el botón «bajar» desde sentado (E con la montura posada); con la montura en el aire, E no hace nada */
  const _act = actualiza;
  function actualiza2(dt) { if (P.modo === 'sentado' && MZ.mod === 'posado' && TQ.acc) { TQ.acc = 0; baja(); } _act(dt); }

  let tPrev = performance.now() / 1000;
  function bucle() { const ahora = performance.now() / 1000, dt = Math.min(.05, ahora - tPrev); tPrev = ahora; actualiza2(dt); R.render(escena, R.xr.isPresenting ? cam : cam); }
  /* ---- API de pruebas ---- */
  J.paso = (dt, n) => { for (let i = 0; i < (n || 1); i++) actualiza2(dt); };
  J.tecla = (k, v) => { K[k] = v ? 1 : 0; if (v && (k === 'KeyE')) TQ.acc = 1; };
  J.tp = (x, z) => { P.pos.set(x, F.suelo(x, z, 99, 99), z); };
  J.P = P; J.MZ = MZ; J.render = () => R.render(escena, cam); J.escena = escena; J.cam = cam; J.rig = rig; J.R = R; J.Son = Son; J.ent = () => entrada();
  Object.defineProperty(J, 'W', { get: () => W }); Object.defineProperty(J, 'MS', { get: () => MS }); Object.defineProperty(J, 'MEVI', { get: () => MEVI });
})();
