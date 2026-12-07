/* MSGAME · LA PARED en 3D (v36.9: P3.foto, el jugador de frente para el ticket del final; v36.1; v36.3: la muñeca recta con el brazo arriba; v36.2: el jugador viaja hacia la pared, cámara alta y plató de TV como la carátula) · GPL-3.0 · mediaservi.com
   El escenario replica la carátula aprobada (juegos/caratulas/lapared.webp):
   · plató de televisión: suelo morado oscuro brillante, tubos de neón cian con remates magenta como aceras a los dos lados de la cinta
     (con su reflejo en el suelo), focos colgados con haces morados y cian, cabezas móviles a los lados apuntando al escenario,
     y al fondo paneles curvos con franjas horizontales de neón;
   · cinta transportadora EMPOTRADA a ras del suelo, con chevrons amarillos y negros que APUNTAN A LA PARED y corren hacia ella;
   · v36.2 · LA PARED ESTÁ QUIETA EN SU RIEL: lo que avanza es el jugador, montado en la cinta, hacia ella. En el código la pared sigue
     acercándose (la jugabilidad y los tiempos no cambian), pero el plató entero (suelo, aceras, focos, riel, techo) se mueve con ella:
     lo que se ve es al jugador viajando hacia una pared quieta. Si pasa, atraviesa el hueco; si falla, choca y rebota, y la pared se queda
     delante hasta que la siguiente se coloca en el riel, al fondo;
   · v36.2 · cámara más alta y más picada, de espaldas: el hueco se ve entero por encima de la cabeza del jugador desde que la pared aparece;
   · la luz blanca y cian atraviesa el hueco (un panel de luz detrás del muro y su reflejo en el suelo);
   · la pared (hormigón con zonas de ladrillo) apoyada en la cinta y guiada arriba por un único riel de acero en el techo con dos carros,
     como una puerta corredera (sin engranajes, pistones ni vías);
   · el protagonista es el golfista de KRAZYGOLF con el chándal turquesa (packs/modelos/pared-jugador.glb, esqueleto Mixamo), de espaldas;
     v37.0: o la corredora de CITY RUNNER con chándal carmín (packs/modelos/pared-jugadora.glb), a elegir por jugador en el menú.
   Cada postura se hace girando los huesos del esqueleto (brazos, antebrazos, muslos y piernas) según la tabla de posturas del juego.
   El hueco de la pared se calcula A PARTIR DE ESA MISMA POSTURA: el modelo posado se pinta en ortográfica, de espaldas, a una máscara;
   la máscara se ensancha un poco y se quita todo trozo de muro que no esté unido al marco (arriba o a los lados): así el hueco queda
   siempre abierto por abajo, hasta el suelo, entre las piernas, y el muro es una sola pieza en U invertida. El jugador nunca salta.
   API: PARED3D.init(st) → promesa; PARED3D.ok; PARED3D.frame(estado); PARED3D.reparto(n, W, H) → { cx[], yF, fh } para el marcador 2D.
   Punto de enganche del modelo: PARED3D.MODELO (cámbialo antes de init para usar otro .glb con esqueleto Mixamo). */
(function () {
  'use strict';
  const P3 = window.PARED3D = { ok: false, fallo: false, MODELO: '../packs/modelos/pared-jugador.glb?v=36.1',
    /* v37.0 · dos personajes a elegir por jugador: «el» (el golfista) y «ella» (la corredora de CITY RUNNER, chándal carmín). Si ella no carga, todos juegan con él */
    MODELOS: { ella: '../packs/modelos/pared-jugadora.glb?v=37.0' }, ALTO: { el: 1.78, ella: 1.68 }, raices: {} };
  const PER = 12;   /* v36.2 · el plató se repite cada 12 m: así se desplaza sin fin con la pared */
  const sc = u => new Promise((res, rej) => { const s = document.createElement('script'); s.src = u; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  const ZF = -24, WH = 2.8, MW = 240, MH = 260, MX = 1.2, MY = 2.6;   /* salida de la pared, alto del muro y la ventana de la máscara (cm) */
  const ANG = [16, 90, 138, 172], RAIL = 3.5;
  let T, R, S, CAM, MS, MCAM, RT, cvs, base = null, BH = 1.78, RIG = [], FANT = [], RIGS = {}, FANTS = {}, MRIG = {}, MASK = null, muro = null, cinta = null, chev = null, carro = null, aros = [], W = 0, H = 0, ANCHO = 3.2, NACT = 1, lastW = null, lastN = -1, lastPj = '', lastT = 0, offC = 0, mundo = null, aceras = [], viaje = 0, zPrev = null, wPrev = null;
  const V = () => new T.Vector3(), Qn = () => new T.Quaternion();

  P3.init = st => {
    try { const t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) throw new Error('sin WebGL'); } catch (e) { P3.fallo = true; return Promise.resolve(false); }
    return (window.THREE ? Promise.resolve() : sc('../lib/three.min.js')).then(() => window.MeshoptDecoder ? 0 : sc('../lib/meshopt.js')).then(() => THREE.GLTFLoader ? 0 : sc('../lib/gltf.js'))
      .then(() => { T = THREE; try { if (T.ColorManagement) T.ColorManagement.legacyMode = false; } catch (e) {} monta(st); return carga(); }).then(() => { P3.ok = true; return true; })
      .catch(e => { console.warn('LA PARED 3D', e); P3.fallo = true; try { if (cvs) cvs.remove(); } catch (x) {} return false; });
  };

  /* ---------------- texturas pintadas por código ---------------- */
  function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  function rnd(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  /* hormigón con poros, manchas y grietas, y dos zonas de ladrillo visto (como en la carátula) */
  const HORM = {};
  function hormigon(wcm) { if (HORM[wcm]) return HORM[wcm]; const k = 2, [c, g] = lienzo(wcm * k, WH * 100 * k), w = c.width, h = c.height, r = rnd(7 + wcm);
    let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#b9b6b2'); gr.addColorStop(1, '#8f8b88'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 260; i++) { const v = 90 + r() * 110 | 0; g.fillStyle = 'rgba(' + v + ',' + v + ',' + (v - 4) + ',' + (.12 + r() * .25).toFixed(2) + ')'; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
    for (let i = 0; i < 26; i++) { const x0 = r() * w, y0 = r() * h, rr = 30 + r() * 140, q = g.createRadialGradient(x0, y0, 0, x0, y0, rr); q.addColorStop(0, 'rgba(60,55,52,' + (.05 + r() * .12).toFixed(2) + ')'); q.addColorStop(1, 'rgba(60,55,52,0)'); g.fillStyle = q; g.fillRect(x0 - rr, y0 - rr, rr * 2, rr * 2); }
    /* ladrillo: arriba a la izquierda y abajo a la derecha, con el borde roto */
    [[0, 0, .26, .3], [.74, .62, .26, .38], [.8, 0, .2, .16]].forEach(([fx, fy, fw, fh]) => { const X = fx * w, Y = fy * h, BW = fw * w, BHh = fh * h, lw = 23 * k, lh = 7.5 * k; g.save(); g.beginPath();
      for (let a = 0; a <= 24; a++) { const t = a / 24 * Math.PI * 2, rx = BW / 2 * (.85 + r() * .25), ry = BHh / 2 * (.85 + r() * .25); g.lineTo(X + BW / 2 + Math.cos(t) * rx, Y + BHh / 2 + Math.sin(t) * ry); } g.closePath(); g.clip();
      g.fillStyle = '#6d6560'; g.fillRect(X - 10, Y - 10, BW + 20, BHh + 20);
      for (let yy = Y - lh; yy < Y + BHh + lh; yy += lh) { const of = (Math.round((yy - Y) / lh) % 2) * lw / 2; for (let xx = X - lw + of; xx < X + BW + lw; xx += lw) { const v = r(); g.fillStyle = 'rgb(' + (150 + v * 50 | 0) + ',' + (68 + v * 30 | 0) + ',' + (52 + v * 18 | 0) + ')'; g.fillRect(xx + k, yy + k, lw - 2 * k, lh - 2 * k); } }
      g.restore(); });
    /* grietas */ g.strokeStyle = 'rgba(40,36,34,.55)'; g.lineWidth = 1.4 * k; for (let i = 0; i < 9; i++) { let x0 = r() * w, y0 = r() * h; g.beginPath(); g.moveTo(x0, y0); for (let s = 0; s < 7; s++) { x0 += (r() - .5) * 60 * k; y0 += (r() - .3) * 40 * k; g.lineTo(x0, y0); } g.stroke(); }
    /* juntas del encofrado */ g.strokeStyle = 'rgba(50,46,44,.35)'; g.lineWidth = 2 * k; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, h * i / 4); g.lineTo(w, h * i / 4); g.stroke(); }
    return (HORM[wcm] = c); }
  function chevrones() { const [c, g] = lienzo(256, 256); g.fillStyle = '#121014'; g.fillRect(0, 0, 256, 256);
    g.save(); g.setTransform(1, 0, 0, -1, 0, 256);   /* v36.2 · la punta de cada chevron, arriba en la textura = hacia la pared (antes apuntaban a la cámara) */
    g.fillStyle = '#ffc61a'; for (let k = 0; k < 2; k++) { const y = k * 128; g.beginPath(); g.moveTo(0, y + 20); g.lineTo(128, y + 84); g.lineTo(256, y + 20); g.lineTo(256, y + 66); g.lineTo(128, y + 130); g.lineTo(0, y + 66); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, y - 108); g.lineTo(128, y - 44); g.lineTo(256, y - 108); g.lineTo(256, y - 62); g.lineTo(128, y + 2); g.lineTo(0, y - 62); g.closePath(); g.fill(); }
    g.restore(); g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 256; i += 8) g.fillRect(0, i, 256, 2);   /* lamas de la banda */
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; }

  /* ---------------- el plató ---------------- */
  function caja(w, h, d, col, x, y, z, basic) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), basic ? new T.MeshBasicMaterial({ color: col }) : new T.MeshLambertMaterial({ color: col })); m.position.set(x, y, z); S.add(m); return m; }
  function monta(st) {
    cvs = document.createElement('canvas'); cvs.id = 'cv3'; cvs.setAttribute('aria-hidden', 'true'); const c2 = st.querySelector('#cv'); st.insertBefore(cvs, c2 || st.firstChild);
    R = new T.WebGLRenderer({ canvas: cvs, antialias: true, alpha: false, powerPreference: 'high-performance' }); R.outputEncoding = T.sRGBEncoding; R.setClearColor(0x07061a);
    S = new T.Scene(); S.fog = new T.Fog(0x0a0620, 20, 58);
    CAM = new T.PerspectiveCamera(50, 1, .1, 90);
    S.add(new T.HemisphereLight(0xb9a8ff, 0x1a0d33, .6)); const dl = new T.DirectionalLight(0xffffff, .95); dl.position.set(1.5, 5, 6); S.add(dl);
    const p1 = new T.PointLight(0xb46bff, 1.4, 22); p1.position.set(-4, 3.2, -5); S.add(p1); const p2 = new T.PointLight(0x3bf3ff, 1.2, 22); p2.position.set(4, 3.2, -5); S.add(p2);
    const NEON_C = 0x3bf3ff, NEON_M = 0xd23bff, basic = c => new T.MeshBasicMaterial({ color: c }), aditivo = (tex, c, o) => new T.MeshBasicMaterial({ map: tex || null, color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
    /* degradados pintados una vez: el halo de los neones (reflejo en el suelo) y el haz de los focos (se apaga hacia la punta) */
    const halo = (() => { const [c, g] = lienzo(64, 8), gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 8); return new T.CanvasTexture(c); })();
    const hazT = (() => { const [c, g] = lienzo(8, 128), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 128); return new T.CanvasTexture(c); })();
    /* suelo del plató, morado oscuro y brillante, y la cinta empotrada a ras (misma altura: no hay rampa ni escalón) */
    const suelo = new T.Mesh(new T.PlaneGeometry(40, 90), new T.MeshPhongMaterial({ color: 0x1a0d36, specular: 0x6a4cff, shininess: 60 })); suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, 0, -25); S.add(suelo);
    chev = chevrones(); cinta = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: chev, color: 0xd8d0c0 })); cinta.rotation.x = -Math.PI / 2; S.add(cinta);
    /* v36.2 · el plató que viaja con la pared: va en «mundo» y se desplaza con ella (módulo 12 m) */
    mundo = new T.Group(); S.add(mundo); const caM = (w, h, d, col, x, y, z, bas) => { const m = caja(w, h, d, col, x, y, z, bas); S.remove(m); mundo.add(m); return m; };
    /* rejilla de neón del suelo */ const lin = new T.LineBasicMaterial({ color: 0x6a3cff, transparent: true, opacity: .3 }), pts = []; for (let i = -9; i <= 9; i++) { pts.push(new T.Vector3(i * 2, .001, 14), new T.Vector3(i * 2, .001, -50)); } for (let z = 14; z >= -50; z -= 2) pts.push(new T.Vector3(-18, .001, z), new T.Vector3(18, .001, z)); mundo.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), lin));
    /* aceras de luz: tubos de neón cian tumbados a lo largo de la cinta, con remates magenta y su reflejo en el suelo (la x se ajusta al ancho de la cinta en cada fotograma) */
    [-1, 1].forEach(sg => { const a0 = new T.Group(); a0.userData.s = sg; mundo.add(a0); aceras.push(a0);
      const tubo = new T.CylinderGeometry(.13, .13, 5.5, 12), tapa = new T.CylinderGeometry(.16, .16, .5, 12); for (let z = 14; z > -50; z -= 6) { const t1 = new T.Mesh(tubo, basic(NEON_C)); t1.rotation.x = Math.PI / 2; t1.position.set(0, .16, z - 3); a0.add(t1); const t2 = new T.Mesh(tapa, basic(NEON_M)); t2.rotation.x = Math.PI / 2; t2.position.set(0, .16, z); a0.add(t2); }
      const refl = new T.Mesh(new T.PlaneGeometry(1.6, 64), aditivo(halo, NEON_C, .32)); refl.rotation.x = -Math.PI / 2; refl.position.set(0, .006, -18); a0.add(refl);
      const bri = new T.Mesh(new T.PlaneGeometry(.9, 64), aditivo(halo, 0xffffff, .22)); bri.position.set(0, .16, -18); bri.rotation.y = Math.PI / 2; a0.add(bri); });
    /* paredes del plató a los lados, oscuras, con franjas horizontales de neón y luces (las costillas y las luces viajan con el mundo) */
    [-1, 1].forEach(sg => { caja(.3, 7, 40, 0x120a26, sg * 8, 3.5, -12); [[.9, NEON_M], [1.25, NEON_C], [3.2, NEON_C], [3.55, NEON_M], [6.2, NEON_M]].forEach(([y, c]) => caja(.06, .07, 40, c, sg * 7.82, y, -12, true));
      for (let z = 14; z > -50; z -= 3) { caM(.12, 7, .18, 0x1d1238, sg * 7.8, 3.5, z); caM(.05, .14, .14, 0xfff2d8, sg * 7.78, 2.2, z - 1.5, true); caM(.05, .1, .1, (z / 3) % 2 ? NEON_C : NEON_M, sg * 7.78, 4.6, z - 1.5, true); } });
    /* fondo de plató de televisión: paneles curvos oscuros con franjas horizontales de neón morado y cian y gradas de luces */
    { const R0 = 9.6, zc = -34, fondo = new T.Mesh(new T.CylinderGeometry(R0, R0, 8, 40, 1, true, -Math.PI / 2, Math.PI), new T.MeshLambertMaterial({ color: 0x150b2e, side: T.BackSide })); fondo.position.set(0, 4, zc); fondo.rotation.y = Math.PI; S.add(fondo);
      [[.6, NEON_M], [1.1, NEON_C], [2.4, NEON_M], [2.8, NEON_C], [4.4, NEON_C], [4.8, NEON_M], [6.6, NEON_C]].forEach(([y, c]) => { const ar = new T.Mesh(new T.TorusGeometry(R0 - .15, .045, 6, 64, Math.PI), basic(c)); ar.rotation.x = Math.PI / 2; ar.rotation.z = Math.PI; ar.position.set(0, y, zc); S.add(ar); });
      for (let k = 0; k < 4; k++) { const gr = new T.Mesh(new T.CylinderGeometry(R0 - .5 - k * .5, R0 - .5 - k * .5, .35, 40, 1, true, -Math.PI / 2, Math.PI), new T.MeshLambertMaterial({ color: 0x241446, side: T.BackSide })); gr.position.set(0, .18 + k * .35, zc); gr.rotation.y = Math.PI; S.add(gr); }
      for (let i = 0; i < 26; i++) { const an = Math.PI * (i + .5) / 26 - Math.PI / 2, rr = R0 - .2; caja(.12, .12, .05, i % 2 ? 0xfff2d8 : NEON_C, Math.sin(an) * rr, 3.6, zc + Math.cos(an) * rr, true); } }
    /* techo: celosía y el ÚNICO riel de acero por donde corren los dos carros de la pared */
    const acero = new T.MeshLambertMaterial({ color: 0x9aa3ad }); const riel = new T.Mesh(new T.BoxGeometry(.18, .16, 70), acero); riel.position.set(0, RAIL + .2, -18); mundo.add(riel);
    for (let z = 14; z > -50; z -= 3) { caM(15, .12, .12, 0x2a2240, 0, 6.3, z); caM(.08, 6.3 - RAIL - .2, .08, 0x5a5f68, 0, (6.3 + RAIL + .2) / 2, z); }
    /* focos de plató colgados del techo, con su haz (conos aditivos que se apagan hacia abajo), y cabezas móviles a los lados apuntando al escenario */
    const foco = (x0, y0, z0, tx, ty, tz, col, rad, op) => { const g = new T.Group(); g.position.set(x0, y0, z0); mundo.add(g); const cu = new T.Mesh(new T.CylinderGeometry(.18, .24, .36, 12), new T.MeshLambertMaterial({ color: 0x23202c })); g.add(cu); const le = new T.Mesh(new T.CircleGeometry(.17, 16), basic(0xffffff)); g.add(le);
      const d = new T.Vector3(tx - x0, ty - y0, tz - z0), L = d.length(); d.normalize(); const geo = new T.ConeGeometry(rad, L, 24, 1, true); geo.translate(0, -L / 2, 0); const cn = new T.Mesh(geo, aditivo(hazT, col, op)); g.add(cn);
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -1, 0), d); cn.quaternion.copy(q); cu.quaternion.copy(q); le.quaternion.copy(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), d)); le.position.copy(d).multiplyScalar(.19); };
    for (let z = 12; z > -50; z -= PER) { foco(-3.6, 6.1, z - 4, -2.2, 0, z - 5, 0xb46bff, 1.4, .2); foco(3.6, 6.1, z - 4, 2.2, 0, z - 5, 0x8f5cff, 1.4, .2); foco(-6.9, .45, z - 9, -1.2, 6.2, z - 14, NEON_C, 1.1, .22); foco(6.9, .45, z - 9, 1.2, 6.2, z - 14, NEON_C, 1.1, .22); }
    /* la pared y sus herrajes */
    muro = new T.Group(); S.add(muro);
    carro = new T.Group(); muro.add(carro);
    /* la máscara: escena aparte, blanca sobre negro, en ortográfica y de espaldas (como la ve la cámara) */
    MS = new T.Scene(); MS.background = new T.Color(0x000000); MS.overrideMaterial = new T.MeshBasicMaterial({ color: 0xffffff });
    MCAM = new T.OrthographicCamera(-MX, MX, MY, 0, .1, 20); MCAM.position.set(0, 0, 6); MCAM.lookAt(0, 0, -1);
    RT = new T.WebGLRenderTarget(MW, MH); MASK = new Uint8Array(MW * MH * 4);
  }

  /* ---------------- el jugador: carga, orientación y posturas ---------------- */
  function uno(url, pj) { return new Promise((ok, mal) => { const L = new T.GLTFLoader(); L.setMeshoptDecoder(window.MeshoptDecoder); L.load(url, gl => { try { prepara(gl.scene, pj); ok(); } catch (e) { mal(e); } }, null, mal); }); }
  function carga() { return uno(P3.MODELO, 'el').then(() => Promise.all(Object.keys(P3.MODELOS).map(pj => uno(P3.MODELOS[pj], pj).catch(e => console.warn('LA PARED 3D: sin ' + pj, e)))))
    .then(() => { Object.keys(P3.raices).forEach(pj => { RIGS[pj] = []; FANTS[pj] = []; for (let i = 0; i < 2; i++) { RIGS[pj].push(nuevoRig(false, i, pj)); FANTS[pj].push(nuevoRig(true, i, pj)); } MRIG[pj] = nuevoRig(null, 0, pj); MS.add(MRIG[pj].g); });
      RIG = RIGS.el; FANT = FANTS.el; P3._RIG = RIG; P3._FANT = FANT; P3.mRig = MRIG.el; P3._huecos = huecos; }); }
  const pjOk = pj => (pj && P3.raices[pj]) ? pj : 'el';
  function prepara(sc0, pj) { const BH = P3.ALTO[pj] || 1.78, base = sc0; base.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = false; if (o.material) { o.material.side = T.FrontSide; } } });
    /* tamaño: unos 1,78 m con los pies en el suelo; de espaldas a la cámara (mirando a la pared, hacia -Z) */
    const raiz = new T.Group(); raiz.add(base); raiz.updateMatrixWorld(true);
    /* la talla se mide por el esqueleto (la caja de una malla con huesos no sirve: la dibujan los huesos) */
    const hb = n => base.getObjectByName('mixamorig:' + n) || base.getObjectByName('mixamorig' + n), wy = n => { const v = V(); hb(n).getWorldPosition(v); return v; };
    const alto = () => (hb('HeadTop_End') ? wy('HeadTop_End').y : wy('Head').y * 1.06) - Math.min(wy('LeftToeBase').y, wy('RightToeBase').y);
    base.scale.multiplyScalar(BH * .985 / (alto() || 1)); raiz.updateMatrixWorld(true);
    base.position.y -= Math.min(wy('LeftToeBase').y, wy('RightToeBase').y) - .025; raiz.updateMatrixWorld(true);
    const pl = V(), pr = V(); hb('LeftArm').getWorldPosition(pl); hb('RightArm').getWorldPosition(pr); const izq = pl.sub(pr); izq.y = 0; izq.normalize();
    /* queremos su izquierda hacia -X (de espaldas, su brazo izquierdo sale a la izquierda de la pantalla) */
    const a = Math.atan2(izq.z, izq.x), b = Math.atan2(0, -1); base.rotation.y += a - b; raiz.updateMatrixWorld(true);
    { const c = wy('Hips'); base.position.x -= c.x; base.position.z -= c.z; raiz.updateMatrixWorld(true); }
    if (pj === 'ella') base.traverse(o => { const t = o.isMesh && o.material && o.material.map; if (t) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.needsUpdate = true; } });   /* su atlas tiene islas muy pequeñas: sin mipmaps no se mezclan piel y tela de lejos */
    P3.raices[pj] = raiz; if (pj === 'el') P3.raiz0 = raiz;
  }
  function nuevoRig(fant, i, pj) {
    const g = T.SkeletonUtils.clone(P3.raices[pjOk(pj)]), hb = n => g.getObjectByName('mixamorig:' + n) || g.getObjectByName('mixamorig' + n), B = {};
    ['Hips', 'Spine', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase', 'Head'].forEach(n => { B[n] = hb(n); });
    const rest = new Map(); g.traverse(o => { if (o.isBone) rest.set(o, o.quaternion.clone()); });
    g.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (fant) o.material = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .22, depthWrite: false }); else if (fant === false) { o.material = o.material.clone(); o.material.transparent = true; } } });
    const r = { g, B, rest, pj: pjOk(pj), cur: { a: [ANG[0], ANG[0]], l: [legDir(0, -1), legDir(0, 1)] }, y0: 0, fant };
    if (fant !== null) { S.add(g); if (!fant) { const aro = new T.Mesh(new T.RingGeometry(.42, .52, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, side: T.DoubleSide })); aro.rotation.x = -Math.PI / 2; aro.position.y = .012; S.add(aro); r.aro = aro; } }
    g.updateMatrixWorld(true); const f = V(); r.B.LeftFoot.getWorldPosition(f); r.pie0 = f.y; return r;
  }
  /* dirección del muslo y de la pierna según el estado de las piernas: 0 juntas · 1 abiertas · 2 rodilla izquierda arriba · 3 rodilla derecha arriba */
  function legDir(l, s) { const sube = (l === 2 && s < 0) || (l === 3 && s > 0);
    if (sube) return [[s * .78, -.5, -.38], [s * .12, -1, .05]];
    if (l === 1) return [[s * .36, -.93, 0], [s * .36, -.93, 0]];
    return [[s * .05, -1, 0], [s * .05, -1, 0]]; }
  const tq = { a: null, b: null, c: null, d: null };
  function apunta(b, hijo, dir) { if (!b || !hijo) return; const pa = tq.a || (tq.a = V()), pc = tq.b || (tq.b = V()); b.getWorldPosition(pa); hijo.getWorldPosition(pc); const cur = pc.sub(pa); if (cur.lengthSq() < 1e-10) return; cur.normalize();
    const d = (tq.c || (tq.c = V())).set(dir[0], dir[1], dir[2]).normalize(), q = Qn().setFromUnitVectors(cur, d), wq = b.getWorldQuaternion(Qn()), pq = b.parent.getWorldQuaternion(Qn()).invert();
    b.quaternion.copy(pq.multiply(q.multiply(wq))); b.updateMatrixWorld(true); }
  /* pone el esqueleto en la postura: ángulos de los brazos (grados desde abajo) y direcciones de las piernas */
  function posa(r, aL, aR, lL, lR) { const B = r.B; r.rest.forEach((q, b) => b.quaternion.copy(q)); r.g.updateMatrixWorld(true);
    [[B.LeftArm, B.LeftForeArm, B.LeftHand, aL, -1], [B.RightArm, B.RightForeArm, B.RightHand, aR, 1]].forEach(([ar, fa, ha, ang, s]) => { const t = ang * Math.PI / 180, d = [s * Math.sin(t), -Math.cos(t), -.06]; apunta(ar, fa, d); apunta(fa, ha, d); endereza(ha, d, ang, s); });
    [[B.LeftUpLeg, B.LeftLeg, B.LeftFoot, lL], [B.RightUpLeg, B.RightLeg, B.RightFoot, lR]].forEach(([ul, lg, ft, dd]) => { apunta(ul, lg, dd[0]); apunta(lg, ft, dd[1]); });
    /* los pies, en el suelo: se baja el cuerpo lo que suban los pies de apoyo */
    const f1 = V(), f2 = V(); B.LeftFoot.getWorldPosition(f1); B.RightFoot.getWorldPosition(f2); const y0 = r.g.position.y; const apoyo = Math.min(lL[0][1] < -.8 ? f1.y : 9, lR[0][1] < -.8 ? f2.y : 9); if (apoyo < 9) { r.g.position.y = y0 - (apoyo - r.pie0); r.g.updateMatrixWorld(true); } }
  /* v36.3 · la muñeca: el esqueleto no tiene dedos, así que la mano no se podía «apuntar» y conservaba el giro de reposo; con el brazo arriba
     quedaba doblada hacia fuera. Ahora su eje (+Y del hueso, que en Mixamo va hacia la punta de los dedos) sigue al antebrazo: recta arriba
     y con un leve gesto natural abajo, en reposo (de 0 a 100 % según sube el brazo) */
  const MUNECA = { k: .5 };   /* lo que la malla de la mano viene torcida hacia fuera respecto a su hueso (radianes), medido en las capturas */
  function endereza(h, dir, ang, s) { if (!h || !h.parent) return; const k = Math.max(0, Math.min(1, (ang - 25) / 60)); if (k <= 0) return;
    const wq = h.getWorldQuaternion(Qn()), cur = (tq.d || (tq.d = V())).set(0, 1, 0).applyQuaternion(wq).normalize(), d = V().set(dir[0], dir[1], dir[2]).normalize(), q = Qn().setFromUnitVectors(cur, d), q0 = Qn();
    q0.slerp(q, k); const e = Math.max(0, Math.min(1, (ang - 60) / 112)); if (e > 0) q0.premultiply(Qn().setFromAxisAngle(V().set(0, 0, 1), s * MUNECA.k * e));   /* y se gira hacia dentro, en el plano de la pared, cuanto más arriba va el brazo */
    const pq = h.parent.getWorldQuaternion(Qn()).invert(); h.quaternion.copy(pq.multiply(q0.multiply(wq))); h.updateMatrixWorld(true); }
  const mix = (a, b, k) => a.map((v, i) => Array.isArray(v) ? mix(v, b[i], k) : v + (b[i] - v) * k);

  /* ---------------- el hueco: máscara del modelo posado → muro en U invertida ---------------- */
  function mascara(p, pj) { const r = MRIG[pjOk(pj)] || P3.mRig; Object.values(MRIG).forEach(m => { m.g.visible = m === r; }); r.g.position.set(0, 0, 0); posa(r, ANG[p.a[0]], ANG[p.a[1]], legDir(p.l, -1), legDir(p.l, 1));
    R.setRenderTarget(RT); R.setClearColor(0x000000); R.clear(); R.render(MS, MCAM); R.readRenderTargetPixels(RT, 0, 0, MW, MH, MASK); R.setRenderTarget(null); R.setClearColor(0x07061a);
    const m = new Uint8Array(MW * MH); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) m[(MH - 1 - y) * MW + x] = MASK[(y * MW + x) * 4] > 100 ? 1 : 0; return m; }
  function dilata(h, w, hh, n) { let a = h; for (let k = 0; k < n; k++) { const b = new Uint8Array(a); const sq = k % 2; for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { if (a[y * w + x]) continue; const L = x > 0 && a[y * w + x - 1], Rr = x < w - 1 && a[y * w + x + 1], U = y > 0 && a[(y - 1) * w + x], D = y < hh - 1 && a[(y + 1) * w + x];
        let on = L || Rr || U || D; if (!on && sq) on = (x > 0 && y > 0 && a[(y - 1) * w + x - 1]) || (x < w - 1 && y > 0 && a[(y - 1) * w + x + 1]) || (x > 0 && y < hh - 1 && a[(y + 1) * w + x - 1]) || (x < w - 1 && y < hh - 1 && a[(y + 1) * w + x + 1]); if (on) b[y * w + x] = 1; } a = b; } return a; }
  function huecos(P, xs) { const wc = Math.round(ANCHO * 100), hc = WH * 100; let h = new Uint8Array(wc * hc);
    P.forEach((p, i) => { if (!p) return; const m = mascara(p, (P3.pjs || [])[i]), ox = Math.round((xs[i] - MX + ANCHO / 2) * 100), oy = Math.round((WH - MY) * 100); for (let y = 0; y < MH; y++) { const Y = oy + y; if (Y < 0 || Y >= hc) continue; for (let x = 0; x < MW; x++) { const X = ox + x; if (X >= 0 && X < wc && m[y * MW + x]) h[Y * wc + X] = 1; } } });
    h = dilata(h, wc, hc, 6);   /* holgura alrededor del cuerpo */
    /* el muro tiene que ser UNA pieza colgada del marco: todo trozo que no se una al borde de arriba o a los lados (la isla entre las piernas) se quita */
    const vis = new Uint8Array(wc * hc), cola = new Int32Array(wc * hc); let a = 0, z = 0; const mete = i => { if (!h[i] && !vis[i]) { vis[i] = 1; cola[z++] = i; } };
    for (let x = 0; x < wc; x++) mete(x); for (let y = 0; y < hc; y++) { mete(y * wc); mete(y * wc + wc - 1); }
    while (a < z) { const i = cola[a++], x = i % wc, y = (i / wc) | 0; if (x > 0) mete(i - 1); if (x < wc - 1) mete(i + 1); if (y > 0) mete(i - wc); if (y < hc - 1) mete(i + wc); }
    for (let i = 0; i < h.length; i++) if (!vis[i]) h[i] = 1;
    return { h, wc, hc }; }
  const CAPAS = 7, GRUESO = .32;
  function montaMuro(P, xs) { while (muro.children.length > 1) { const c = muro.children.pop(); c.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
    const { h, wc, hc } = huecos(P, xs), base0 = hormigon(wc), k = base0.width / wc, [c, g] = lienzo(base0.width, base0.height);
    const hcv = lienzo(wc, hc), id = hcv[1].createImageData(wc, hc); for (let i = 0; i < h.length; i++) if (h[i]) { id.data[i * 4 + 3] = 255; } hcv[1].putImageData(id, 0, 0);
    const borde = dilata(h, wc, hc, 4), bcv = lienzo(wc, hc), id2 = bcv[1].createImageData(wc, hc); for (let i = 0; i < borde.length; i++) if (borde[i]) { id2.data[i * 4] = 40; id2.data[i * 4 + 1] = 36; id2.data[i * 4 + 2] = 38; id2.data[i * 4 + 3] = 200; } bcv[1].putImageData(id2, 0, 0);
    g.drawImage(base0, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(bcv[0], 0, 0, wc * k, hc * k);
    g.globalCompositeOperation = 'destination-out'; g.drawImage(hcv[0], 0, 0, wc * k, hc * k); g.globalCompositeOperation = 'source-over';
    /* marco de acero del muro (arriba y a los lados) */ g.strokeStyle = '#4a4e55'; g.lineWidth = 6 * k; g.beginPath(); g.moveTo(3 * k, c.height); g.lineTo(3 * k, 3 * k); g.lineTo(c.width - 3 * k, 3 * k); g.lineTo(c.width - 3 * k, c.height); g.stroke();
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    const geo = new T.PlaneGeometry(ANCHO, WH); geo.translate(0, WH / 2, 0);
    const fr = new T.Mesh(geo, new T.MeshLambertMaterial({ map: tex, alphaTest: .5, transparent: false })); muro.add(fr);
    const dentro = new T.MeshBasicMaterial({ map: tex, color: 0x3a3442, alphaTest: .5 }); for (let i = 1; i <= CAPAS; i++) { const m = new T.Mesh(geo, dentro); m.position.z = -GRUESO * i / CAPAS; muro.add(m); }
    /* viga de acero arriba y los dos colgadores hasta el yugo del riel */
    const ac = new T.MeshLambertMaterial({ color: 0x8b939c }); const viga = new T.Mesh(new T.BoxGeometry(ANCHO + .1, .16, GRUESO + .06), ac); viga.position.set(0, WH + .08, -GRUESO / 2); muro.add(viga);
    [-1, 1].forEach(s => { const cg = new T.Mesh(new T.BoxGeometry(.08, RAIL - WH - .1, .08), ac); cg.position.set(s * ANCHO * .3, (RAIL + WH) / 2 + .03, -GRUESO / 2); muro.add(cg); });
    const yugo = new T.Mesh(new T.BoxGeometry(ANCHO * .6 + .1, .1, .12), ac); yugo.position.set(0, RAIL - .04, -GRUESO / 2); muro.add(yugo);
    /* v36.2 · la luz blanca y cian que atraviesa el hueco: un panel de luz detrás del muro (solo se ve por el hueco) y su reflejo en el suelo */
    const luzT = (() => { const [lc, lg] = lienzo(8, 128), gr = lg.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#9ff4ff'); gr.addColorStop(.55, '#f4feff'); gr.addColorStop(1, '#ffffff'); lg.fillStyle = gr; lg.fillRect(0, 0, 8, 128); const t = new T.CanvasTexture(lc); t.encoding = T.sRGBEncoding; return t; })();
    const luz = new T.Mesh(new T.PlaneGeometry(ANCHO - .04, WH - .02), new T.MeshBasicMaterial({ map: luzT, fog: false })); luz.position.set(0, WH / 2, -GRUESO - .03); muro.add(luz);
    const suelL = new T.Mesh(new T.PlaneGeometry(ANCHO * .8, 2.2), new T.MeshBasicMaterial({ color: 0x9ff4ff, transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false })); suelL.rotation.x = -Math.PI / 2; suelL.position.set(0, .008, .9); muro.add(suelL);
    const sombra = new T.Mesh(new T.PlaneGeometry(ANCHO + .3, .5), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .45, depthWrite: false })); sombra.rotation.x = -Math.PI / 2; sombra.position.set(0, .006, .1); muro.add(sombra); }
  function montaCarros() { const ac = new T.MeshLambertMaterial({ color: 0xb8c0c8 }), rueda = new T.MeshLambertMaterial({ color: 0x2a2d33 });
    [-.42, .42].forEach(dz => { const cj = new T.Mesh(new T.BoxGeometry(.32, .2, .3), ac); cj.position.set(0, RAIL + .04, -GRUESO / 2 + dz); carro.add(cj); [-1, 1].forEach(s => { const rd = new T.Mesh(new T.CylinderGeometry(.07, .07, .05, 14), rueda); rd.rotation.z = Math.PI / 2; rd.position.set(s * .13, RAIL + .2, -GRUESO / 2 + dz); carro.add(rd); }); });
    const barra = new T.Mesh(new T.BoxGeometry(.1, .1, .95), ac); barra.position.set(0, RAIL, -GRUESO / 2); carro.add(barra); }

  /* ---------------- encuadre ---------------- */
  function xsDe(n) { return n === 1 ? [0] : [-1.15, 1.15]; }
  /* v36.2 · cámara alta y picada, de espaldas: el hueco se ve por encima de la cabeza del jugador durante todo el avance, y abajo la cinta con las flechas.
     En vertical se aleja y se sube un poco más (el campo vertical es mayor) sin pasar del riel del techo. */
  function encuadra() { const asp = W / Math.max(1, H), dz = asp < 1 ? 6.4 : 5.6, half = ANCHO / 2 + .7; let fov = 50; const hf = 2 * Math.atan(half / dz), vf = 2 * Math.atan(Math.tan(hf / 2) / asp) * 180 / Math.PI; if (vf > fov) fov = Math.min(96, vf);
    const cy = Math.min(RAIL - .1, 3.05 + (fov - 50) * .006); CAM.fov = fov; CAM.aspect = asp; CAM.position.set(0, cy, dz); CAM.lookAt(0, asp < 1 ? .55 : 1.0, -6); CAM.updateProjectionMatrix(); }
  /* v36.9 · FOTO PARA EL TICKET DEL FINAL: el mismo personaje, DE FRENTE, en la postura de esa jugada, con buena luz y fondo transparente.
     Va en un renderizador aparte, pequeño y con alfa (no toca el plató ni su encuadre); se crea la primera vez que hace falta.
     P3.foto({ a:[angIzq, angDer], l }, ancho, alto) → { c: lienzo, cab: [u, v] } (cab: la cabeza, en fracción del lienzo) o null */
  let FR = null, FS = null, FCAM = null; const FRIGS = {}, FCACHE = new Map();
  P3.foto = (p, w, h, pj) => { pj = pjOk(pj); if (!P3.ok || !p) return null; w = Math.max(32, Math.round(w)); h = Math.max(32, Math.round(h));
    const k = [pj, Math.round(p.a[0]), Math.round(p.a[1]), p.l, w, h].join(','); if (FCACHE.has(k)) return FCACHE.get(k);
    try {
      if (!FR) { const c = document.createElement('canvas'); FR = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); FR.outputEncoding = T.sRGBEncoding; FR.setClearColor(0x000000, 0); FR.setPixelRatio(1);
        FS = new T.Scene(); FS.add(new T.HemisphereLight(0xffffff, 0x8a7a9a, .85)); const d1 = new T.DirectionalLight(0xffffff, 1.05); d1.position.set(1.2, 3, -5); FS.add(d1); const d2 = new T.DirectionalLight(0xbfe9ff, .45); d2.position.set(-3, 2, -2); FS.add(d2); const d3 = new T.DirectionalLight(0xffffff, .35); d3.position.set(0, 3, 4); FS.add(d3);
        FCAM = new T.OrthographicCamera(-1, 1, 1, -1, .1, 30); }
      if (!FRIGS[pj]) { FRIGS[pj] = nuevoRig(null, 0, pj); FS.add(FRIGS[pj].g); } const FRIG = FRIGS[pj]; Object.values(FRIGS).forEach(f => { f.g.visible = f === FRIG; });
      FR.setSize(w, h, false); FRIG.g.position.set(0, 0, 0); posa(FRIG, p.a[0], p.a[1], legDir(p.l, -1), legDir(p.l, 1)); FRIG.g.updateMatrixWorld(true);
      /* encuadre fijo para todas las posturas (brazos arriba, abiertos o rodilla levantada caben): de los pies a 2,44 m y ±1,3 m; de frente = desde -Z */
      const yc = 1.2, hh = 1.24, hw = Math.max(1.3, hh * w / h), vh = Math.max(hh, hw * h / w); FCAM.left = -hw; FCAM.right = hw; FCAM.top = vh; FCAM.bottom = -vh; FCAM.position.set(0, yc, -8); FCAM.lookAt(0, yc, 0); FCAM.updateProjectionMatrix();
      FR.render(FS, FCAM); const out = document.createElement('canvas'); out.width = w; out.height = h; out.getContext('2d').drawImage(FR.domElement, 0, 0);
      const v = V(); (FRIG.B.Head || FRIG.B.Hips).getWorldPosition(v); v.y += .34; v.project(FCAM);   /* el centro de la órbita, justo por encima del pelo */
      const r = { c: out, cab: [(v.x + 1) / 2, (1 - v.y) / 2] }; FCACHE.set(k, r); if (FCACHE.size > 12) FCACHE.delete(FCACHE.keys().next().value); return r;
    } catch (e) { console.warn('LA PARED foto', e); return null; } };
  P3.reparto = (n, w0, h0) => { if (!P3.ok) return null; if (w0 !== W || h0 !== H || n !== NACT) { W = w0; H = h0; NACT = n; ANCHO = n === 1 ? 3.2 : 5.2; encuadra(); }
    const xs = xsDe(n), a = V(), b = V(); const cx = xs.map(x0 => { a.set(x0, 0, 0).project(CAM); return (a.x + 1) / 2 * W; }); a.set(0, 0, 0).project(CAM); b.set(0, BH, 0).project(CAM); const yF = (1 - a.y) / 2 * H, yT = (1 - b.y) / 2 * H; return { cx, yF, fh: Math.max(40, yF - yT) }; };

  /* ---------------- cada fotograma ----------------
     s = { W, H, dt, t, act:[{ ang:[izq,der], l, c, golpe, out }], muro:{ P, z, tr, temblor, id } | null, guia:[bool] } */
  P3.frame = s => { if (!P3.ok) return; const n = Math.max(1, s.act.length || 1);
    if (s.W !== W || s.H !== H || n !== NACT || !R.__tam) { W = s.W; H = s.H; NACT = n; ANCHO = n === 1 ? 3.2 : 5.2; R.setPixelRatio(Math.min(s.lite ? 1 : 1.5, window.devicePixelRatio || 1)); R.setSize(W, H, false); R.__tam = true; encuadra(); lastW = null; }
    const xs = xsDe(n);
    /* la cinta: de la salida de la pared hasta debajo de los pies del jugador (y un poco más), a ras del suelo */
    const largo = -ZF + 2.4; cinta.scale.set(ANCHO + .2, largo, 1); cinta.position.set(0, .004, ZF + largo / 2); chev.repeat.set(1, largo / 2.6);   /* v36.2 · chevrons más largos: la punta se lee mejor desde la cámara alta */
    aceras.forEach(a0 => { a0.position.x = a0.userData.s * (ANCHO / 2 + .5); });
    const w = s.muro, D = w ? w.D || 5 : 5, vel = w && !w.res ? -ZF / D : 1.1; offC = ((offC - vel * s.dt / 2.6) % 1 + 1) % 1; chev.offset.y = offC;   /* v36.2 · las flechas corren hacia la pared */
    /* la pared */
    P3.pjs = s.act.map(j => pjOk(j && j.pj)); const pjk = P3.pjs.join(',');   /* v37.0 · el hueco se recorta con la silueta del personaje de cada jugador */
    if (w) { if (w !== lastW || n !== lastN || pjk !== lastPj) { lastW = w; lastN = n; lastPj = pjk; if (!carro.children.length) montaCarros(); montaMuro(w.P, xs); }
      let zw = w.z <= 1 ? ZF * (1 - w.z) : (w.z - 1) * 11; if (w.res && !w.res.some(r => r && r.ok)) zw = Math.min(zw, 0);   /* v36.2 · si nadie pasa, se choca: la pared se queda delante (no atraviesa al jugador) hasta que llega la siguiente */
      if (w === wPrev && zPrev !== null && zw > zPrev && zw - zPrev < 2) viaje += zw - zPrev; wPrev = w; zPrev = zw;   /* el plató avanza lo mismo que la pared: se ve una pared quieta en su riel y al jugador viajando hacia ella */
      muro.visible = zw < 3; muro.position.set(s.temblor ? (Math.random() - .5) * s.temblor * .12 : 0, 0, zw); }
    else { muro.visible = false; wPrev = null; zPrev = null; }
    mundo.position.z = viaje % PER;
    /* los jugadores: postura suave hacia la que piden */
    Object.keys(RIGS).forEach(pm => RIGS[pm].forEach((r, i) => { const j = s.act[i], vis = !!j && P3.pjs[i] === pm, f = FANTS[pm][i]; if (!vis) f.g.visible = false; r.g.visible = vis; if (r.aro) r.aro.visible = vis; if (!vis) return;
      const k = Math.min(1, s.dt * 10); r.cur.a = mix(r.cur.a, j.ang, k); r.cur.l = mix(r.cur.l, [legDir(j.l, -1), legDir(j.l, 1)], k);
      r.g.position.set(xs[i], 0, 0); r.g.rotation.set(0, 0, 0); posa(r, r.cur.a[0], r.cur.a[1], r.cur.l[0], r.cur.l[1]);
      if (j.golpe > 0) { const g = 1.6 - j.golpe, e = g < .25 ? g / .25 : Math.max(0, 1 - (g - .25) / 1.2); r.g.rotation.x = e * .55; r.g.position.z += e * .9; }   /* ¡ZAS!: choca contra el muro y rebota hacia atrás */
      r.g.traverse(o => { if (o.isMesh) o.material.opacity = j.out ? .35 : 1; });
      if (r.aro) { r.aro.position.set(xs[i], .012, 0); r.aro.material.color.set(j.c || '#ffffff'); }
      const gp = s.guia && s.guia[i]; f.g.visible = !!gp; if (gp) { f.g.position.set(xs[i], 0, -.02); posa(f, ANG[gp.a[0]], ANG[gp.a[1]], legDir(gp.l, -1), legDir(gp.l, 1)); f.g.traverse(o => { if (o.isMesh) o.material.opacity = gp.o; }); } }));
    R.render(S, CAM); };
})();
