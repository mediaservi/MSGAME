/* MSGAME · OnRide Lab · fase 2 · reproductor WebXR para gafas (Meta Quest 3) · v37.9 · GPL-3.0 · mediaservi.com
   Los vídeos de YouTube van en un iframe de otro dominio: el navegador no deja leer sus fotogramas, así que no se pueden pintar
   dentro de una sesión WebXR. Este reproductor es para vídeos de ARCHIVO (MP4/WebM del propio sitio o de un servidor con CORS):
   · 360      → esfera completa alrededor;
   · 360-TB   → 360° 3D, arriba ojo izquierdo y abajo el derecho;
   · 180-LR   → 180° 3D, lado a lado (izquierdo | derecho), media esfera delante;
   · plano    → cine virtual: una pantalla grande en una sala oscura.
   ORXR.soporta()                → Promise<bool> (immersive-vr disponible)
   ORXR.ventana(caja, video, f)  → vista en la pantalla (arrastrar para mirar alrededor) para 360/180; devuelve {quita()}
   ORXR.gafas(video, f, alSalir) → entra en las gafas; el gatillo pausa y sigue; al salir llama alSalir()
   ORXR.menu(op)                 → v38.7 · MODO GAFAS: abre las gafas con un menú propio (paneles flotantes) para elegir atracción, verla dentro
                                   y volver al menú sin salir de la sesión; devuelve Promise<{fin()}> (ver más abajo) */
(function () {
  'use strict';
  if (window.ORXR) return;
  let carga = null;
  const three = () => carga || (carga = window.THREE ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = '../lib/three.min.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }));
  function textura(video) { const T = THREE, tx = new T.VideoTexture(video); tx.minFilter = T.LinearFilter; tx.magFilter = T.LinearFilter; tx.generateMipmaps = false; if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding; return tx; }
  /* la geometría con las coordenadas de textura de un ojo: «u0, du» en horizontal, «v0, dv» en vertical */
  function esfera(media, u0, du, v0, dv) { const T = THREE, g = media ? new T.SphereGeometry(50, 64, 32, Math.PI, Math.PI) : new T.SphereGeometry(50, 96, 48); g.scale(-1, 1, 1);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * du, v0 + uv.getY(i) * dv); uv.needsUpdate = true; return g; }
  function escena(video, f) {
    const T = THREE, S = new T.Scene(), tx = textura(video), mat = new T.MeshBasicMaterial({ map: tx }), add = (g, capa) => { const m = new T.Mesh(g, mat); if (!/^180/.test(f)) m.rotation.y = -Math.PI / 2 - (+(video.dataset && video.dataset.giro) || 0) * Math.PI / 180; if (capa) m.layers.set(capa); S.add(m); return m; };
    if (f === '360') add(esfera(false, 0, 1, 0, 1));
    else if (f === '360-TB') { add(esfera(false, 0, 1, .5, .5), 1); add(esfera(false, 0, 1, 0, .5), 2); }
    else if (f === '180-LR') { add(esfera(true, 0, .5, 0, 1), 1); add(esfera(true, .5, .5, 0, 1), 2); }
    else {   /* cine virtual: sala oscura, la pantalla a 4 m, de 4,4 m de ancho, sobre un suelo oscuro */
      S.background = new T.Color(0x010203); const k = (video.videoWidth || 16) / (video.videoHeight || 9), w = 4.4, h = w / k;
      const p = new T.Mesh(new T.PlaneGeometry(w, h), mat); p.position.set(0, 0, -4); S.add(p);
      const marco = new T.Mesh(new T.PlaneGeometry(w + .16, h + .16), new T.MeshBasicMaterial({ color: 0x03060a })); marco.position.set(0, 0, -4.01); S.add(marco);
      const suelo = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshBasicMaterial({ color: 0x010204 })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -1.6; S.add(suelo); }
    return { S, tx };
  }
  const ORXR = {
    soporta() { try { return (window.MSXR && MSXR.soporta ? MSXR.soporta() : navigator.xr && navigator.xr.isSessionSupported ? navigator.xr.isSessionSupported('immersive-vr') : Promise.resolve(false)).then(ok => { if (ok) three().catch(() => {}); return ok; }).catch(() => false); } catch (e) { return Promise.resolve(false); } },   /* v52.3 · usa la detección de MSXR (un móvil normal no cuenta como gafas; ?gafas=1 fuerza); v38.5 · si hay gafas, three.js se carga ya, para que entrar sea inmediato */
    /* en la pantalla: la vista desde dentro, arrastrando para mirar (para el ojo izquierdo en los formatos 3D) */
    async ventana(caja, video, f) { await three(); const T = THREE, { S, tx } = escena(video, f), cam = new T.PerspectiveCamera(75, 1, .1, 200), R = new T.WebGLRenderer({ antialias: true });
      cam.layers.enable(1); R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); if (T.sRGBEncoding) R.outputEncoding = T.sRGBEncoding; caja.innerHTML = ''; caja.appendChild(R.domElement); R.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;cursor:grab';
      let yaw = 0, pit = 0, arr = null, vivo = true; const mide = () => { const w = Math.max(1, caja.clientWidth), h = Math.max(1, caja.clientHeight); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
      const el = R.domElement; el.addEventListener('pointerdown', e => { arr = [e.clientX, e.clientY, yaw, pit]; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
      el.addEventListener('pointermove', e => { if (!arr) return; const k = cam.fov / Math.max(1, caja.clientHeight) * Math.PI / 180; yaw = arr[2] + (e.clientX - arr[0]) * k; pit = Math.max(-1.4, Math.min(1.4, arr[3] + (e.clientY - arr[1]) * k)); });
      el.addEventListener('pointerup', () => { arr = null; el.style.cursor = 'grab'; }); addEventListener('resize', mide); mide();
      const lim = /^180/.test(f) ? 1.4 : 99; R.setAnimationLoop(() => { if (!vivo) return; yaw = Math.max(-lim, Math.min(lim, yaw)); cam.rotation.set(pit, yaw, 0, 'YXZ'); R.render(S, cam); });
      return { quita() { vivo = false; R.setAnimationLoop(null); removeEventListener('resize', mide); tx.dispose(); R.dispose(); caja.innerHTML = ''; }, girar(y, p) { yaw = y; pit = p || 0; } }; },
    /* v40.9 · VIAJE 3D PROPIO en la pantalla (sin gafas): la misma escena de ORMUNDOS, arrastrando para mirar alrededor */
    async mundo(caja, id, op) { op = op || {}; await three(); const T = THREE, S = new T.Scene(), cam = new T.PerspectiveCamera(75, 1, .05, 2000), R = new T.WebGLRenderer({ antialias: true });
      R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); if (T.sRGBEncoding) R.outputEncoding = T.sRGBEncoding; caja.innerHTML = ''; caja.appendChild(R.domElement); R.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;cursor:grab';
      const M = ORMUNDOS.monta(id, S, { raiz: op.raiz, R, cam, mevi: C => mevi(C, { raiz: op.raiz, halo: false }) });
      let yaw = 0, pit = -.12, arr = null, vivo = true, tA = 0; const mide = () => { const w = Math.max(1, caja.clientWidth), h = Math.max(1, caja.clientHeight); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1 ? 90 : 75; cam.updateProjectionMatrix(); };
      const el = R.domElement; el.addEventListener('pointerdown', e => { arr = [e.clientX, e.clientY, yaw, pit]; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
      el.addEventListener('pointermove', e => { if (!arr) return; const k = cam.fov / Math.max(1, caja.clientHeight) * Math.PI / 180; yaw = arr[2] + (e.clientX - arr[0]) * k; pit = Math.max(-1.4, Math.min(1.4, arr[3] + (e.clientY - arr[1]) * k)); });
      el.addEventListener('pointerup', () => { arr = null; el.style.cursor = 'grab'; }); addEventListener('resize', mide); mide();
      const tecla = e => { const d = .08; if (e.key === 'ArrowLeft') yaw += d; else if (e.key === 'ArrowRight') yaw -= d; else if (e.key === 'ArrowUp') pit = Math.min(1.4, pit + d); else if (e.key === 'ArrowDown') pit = Math.max(-1.4, pit - d); }; addEventListener('keydown', tecla);
      R.setAnimationLoop(tt => { if (!vivo) return; const dt = tA ? Math.min(.1, (tt - tA) / 1000) : 0; tA = tt; let B = null; try { B = op.nivel ? op.nivel() : null; } catch (e) {} M.avanza(dt, B); cam.rotation.set(pit, yaw, 0, 'YXZ'); R.render(S, cam); });
      return { ctrl: M.ctrl, centra() { yaw = 0; pit = -.12; }, quita() { vivo = false; R.setAnimationLoop(null); removeEventListener('resize', mide); removeEventListener('keydown', tecla); try { M.quita(); } catch (e) {} R.dispose(); caja.innerHTML = ''; } }; },
    /* en las gafas */
    async gafas(video, f, alSalir) { const pide = navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });   /* v38.5 · la sesión se pide en el mismo toque, antes de cargar nada: si se espera a three.js, el navegador de las gafas ya no lo cuenta como pulsación y no abre */
      const ses = await pide; try { await three(); } catch (e) { ses.end().catch(() => {}); throw e; } const T = THREE;
      const { S, tx } = escena(video, f), cam = new T.PerspectiveCamera(75, 1, .1, 200), R = new T.WebGLRenderer({ antialias: true }); cam.layers.enable(1);
      if (T.sRGBEncoding) R.outputEncoding = T.sRGBEncoding; R.xr.enabled = true; R.xr.setReferenceSpaceType('local'); R.domElement.style.display = 'none'; document.body.appendChild(R.domElement);
      await R.xr.setSession(ses); ses.addEventListener('select', () => { if (video.paused) video.play().catch(() => {}); else video.pause(); });   /* el gatillo: pausa y sigue */
      let seg = false; ses.addEventListener('visibilitychange', () => { if (ses.visibilityState !== 'visible') { seg = !video.paused; if (seg) video.pause(); } else if (seg) { seg = false; video.play().catch(() => {}); } });   /* v43.2 · al quitarse las gafas, pausa */
      R.setAnimationLoop(() => R.render(S, cam)); video.play().catch(() => {});
      ses.addEventListener('end', () => { R.setAnimationLoop(null); tx.dispose(); R.dispose(); R.domElement.remove(); try { alSalir && alSalir(); } catch (e) {} });
      return ses; },
    /* v38.7 · MODO GAFAS. op = { items:[{titulo, sub, poster, formato, tipo:'vr'|'yt'}], foco: índice preseleccionado, tx:{textos},
         alElegir(item) → <video> (o Promise) que hay que pintar, alVolver(), alYT(item), alSalir(), alEstado({fase, item}), alMirada(yaw, pitch) }.
       Se apunta con el rayo del mando o de la mano y se elige con el gatillo o pellizcando (el «select» de WebXR, que también da la mirada si no hay mando).
       En el vídeo: el gatillo saca la barra (MENÚ · PAUSA · SALIR); el botón lateral (agarre) vuelve al menú directamente. */
    menu(op) { if (ORXR.pidiendo) return Promise.reject(new Error('xr-pidiendo'));   /* v50.6 · un segundo toque mientras se abren las gafas no pide otra sesión */
      const pide = navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] });   /* en el mismo toque, antes de cualquier espera */
      ORXR.pidiendo = true; pide.then(() => { ORXR.pidiendo = false; }, () => { ORXR.pidiendo = false; });
      return pide.then(ses => menuVR(ses, op)); }
  };
  /* v39.4 · MEVI en 3D de pie sobre la malla del menú, a la izquierda de los paneles, señalándolos.
     Es la misma Mevi de la sala (packs/comun/mevi/mevi.glb, Mixamo, 1 de alto con los pies en y = 0) con sus ojos y boca (lib/mevicara.js).
     ORXR.mevi(escena, { raiz, suelo, pos:[x, z], alto }) → Promise<{ avanza(dt), gira(ang), gesto(nombre), quita() }>; si el modelo no llega, la promesa falla y el menú sigue sin ella. */
  const sc = (u, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = () => ko(new Error(u)); document.head.appendChild(e); });
  let meviP = null;
  function meviGlb(raiz) { if (meviP) return meviP; const T = THREE;
    meviP = sc(raiz + 'lib/meshopt.js', () => window.MeshoptDecoder).then(() => sc(raiz + 'lib/gltf.js', () => T.GLTFLoader && T.SkeletonUtils)).then(() => sc(raiz + 'lib/mevicara.js', () => window.MEVICARA).catch(() => {}))
      .then(() => new Promise((ok, ko) => { const L = new T.GLTFLoader(); L.setMeshoptDecoder(window.MeshoptDecoder); L.load(raiz + 'packs/comun/mevi/mevi.glb?v=40.1', ok, undefined, ko); }));
    meviP.catch(() => { meviP = null; }); return meviP; }
  /* v39.7 · la textura de Mevi ya viene limpia en packs/comun/mevi/mevi.glb (colores planos, sin vetas). Aquí solo se elige el filtro:
     con mipmaps se mezclan los bordes de las piezas del atlas y salen manchas oscuras; sin ellos, «brilla». Se usa el filtro sin mezcla entre mipmaps. */
  function texLimpia(mp) { const T = THREE; if (window.__meviMip === 0) { mp.generateMipmaps = false; mp.minFilter = T.LinearFilter; } else { mp.generateMipmaps = true; mp.minFilter = T.LinearMipmapLinearFilter; mp.anisotropy = 8; } mp.needsUpdate = true; return mp; }
  /* v43.1 · la piel de Mevi sin manchas: su textura es un mosaico de piezas pegadas unas a otras, y al filtrarla (de lejos, de lado o en movimiento) cada pieza se manchaba
     con el color de la vecina y «chispeaba». Sus colores son planos, así que se pasan una sola vez a los vértices (color leído hacia el centro de cada triángulo) y el
     modelo deja de usar la textura. `window.__meviTex = 1` vuelve a la textura. */
  function meviPinta(g) { const T = THREE; if (window.__meviTex) return;
    g.scene.traverse(o => { if (!o.isMesh || o.geometry.attributes.aMC) return; const mp = o.material.map; if (!mp || !mp.image || !o.geometry.attributes.uv) return;
      let px, W, H; try { const im = mp.image; W = im.width; H = im.height; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); px = x.getImageData(0, 0, W, H).data; } catch (e) { return; }
      /* cada triángulo con sus tres vértices propios: así el borde entre dos colores (pelo y piel) queda dentro de un triángulo y no se corre a los vecinos */
      const G = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, uv = G.attributes.uv, n = uv.count, ac = new Float32Array(n * 3), U = [0, 0, 0, 0, 0, 0]; mp.updateMatrix(); const e = mp.matrix.elements, fy = mp.flipY;
      const lin = c => { c /= 255; return c < .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
      for (let t = 0; t < n; t += 3) { for (let k = 0; k < 3; k++) { const u = uv.getX(t + k), v = uv.getY(t + k); U[k * 2] = e[0] * u + e[3] * v + e[6]; U[k * 2 + 1] = e[1] * u + e[4] * v + e[7]; }
        const cu = (U[0] + U[2] + U[4]) / 3, cv = (U[1] + U[3] + U[5]) / 3;
        for (let k = 0; k < 3; k++) { let u = U[k * 2] + (cu - U[k * 2]) * .3, v = U[k * 2 + 1] + (cv - U[k * 2 + 1]) * .3; u -= Math.floor(u); v -= Math.floor(v); if (fy) v = 1 - v;
          const p = (Math.min(H - 1, v * H | 0) * W + Math.min(W - 1, u * W | 0)) * 4, j = (t + k) * 3; ac[j] = lin(px[p]); ac[j + 1] = lin(px[p + 1]); ac[j + 2] = lin(px[p + 2]); } }
      G.setAttribute('aMC', new T.BufferAttribute(ac, 3)); o.geometry = G; }); }
  async function mevi(S, op) { op = op || {}; const raiz = op.raiz || '../'; await three(); const g = await meviGlb(raiz); const T = THREE; try { meviPinta(g); } catch (e) { console.warn('Mevi color', e); }
    const m = T.SkeletonUtils.clone(g.scene); m.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.material = o.material.clone();   /* v40.9 · material propio: si no, los ojos y la boca (mevicara) se inyectaban dos veces al montar la segunda Mevi y no se veía */
        const mp = o.material.map; if (mp && o.geometry.attributes.aMC) { o.material.map = null; o.material.roughness = .85;   /* el color va antes que los ojos y la boca (que se pintan en <map_fragment>) */
          o.material.onBeforeCompile = sh => { sh.vertexShader = 'attribute vec3 aMC;\nvarying vec3 vMC;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vMC = aMC;');
            sh.fragmentShader = 'varying vec3 vMC;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= vMC;\n#include <map_fragment>'); }; o.material.customProgramCacheKey = () => 'mevicol'; }
        else if (mp) { o.material.map = texLimpia(mp); o.material.roughness = .85; } } });
    const piv = new T.Group(), alto = op.alto || 1.15, pos = op.pos || [-1.75, -1.5]; piv.add(m); piv.scale.set(-alto, alto, alto); piv.position.set(pos[0], op.suelo === undefined ? -1.5 : op.suelo, pos[1]);   /* en espejo: señala con la mano izquierda, hacia los paneles, sin dar la espalda */
    piv.rotation.y = Math.atan2(-pos[0], -pos[1]) + (op.giro === undefined ? .35 : op.giro);   /* mira a quien lleva las gafas, un poco vuelta hacia el menú */
    /* su propia luz: el menú es de paneles sin sombrear y la escena no tenía ninguna */
    const luz = new T.Group(), hemi = new T.HemisphereLight(0xffffff, 0x2a3550, 1.05), sol = new T.DirectionalLight(0xffffff, .95); sol.position.set(pos[0] + 1.2, 1.6, pos[1] + 2.2); sol.target = piv; luz.add(hemi, sol);
    /* un halo cian en el suelo, a sus pies, para que no flote sobre la rejilla */
    const halo = new T.Mesh(new T.RingGeometry(.22, .42, 48), new T.MeshBasicMaterial({ color: 0x38e6ff, transparent: true, opacity: .35, depthWrite: false })); halo.rotation.x = -Math.PI / 2; halo.position.set(pos[0], piv.position.y + .005, pos[1]);
    if (op.halo === false) S.add(piv); else S.add(piv, luz, halo);
    const mx = new T.AnimationMixer(m), acc = {}; g.animations.forEach(c => { acc[c.name] = mx.clipAction(c); });
    let cara = null; try { if (window.MEVICARA) cara = MEVICARA(T, m, raiz + 'packs/comun/mevi/caras.png'); } catch (e) {}
    let act = null, tGesto = 0, sig = 0, t = 0, yaw = piv.rotation.y, yawObj = yaw;
    const pon = (n, una) => { const a = acc[n]; if (!a) return; if (a === act) { if (una) a.reset(); return; } a.reset(); a.setLoop(una ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = !!una; a.setEffectiveWeight(1); a.play(); if (act) act.crossFadeTo(a, .35, false); act = a; tGesto = t; };
    /* el ciclo: saluda al entrar, luego señala los paneles y, de vez en cuando, invita, se alegra o se balancea */
    const CICLO = ['senala', 'invita', 'senala', 'feliz', 'senala', 'balancea', 'senala', 'asiente'];
    pon('saluda', true); let fin = false;
    const M = { piv,
      avanza(dt) { if (fin) return; t += dt; mx.update(dt); yaw += (yawObj - yaw) * Math.min(1, dt * 3); piv.rotation.y = yaw;
        const dur = act && act.getClip() ? act.getClip().duration : 3; if (t - tGesto > Math.max(3.2, dur * (act && act.loop === T.LoopOnce ? 1 : 2))) { pon(CICLO[sig++ % CICLO.length], act === acc.saluda ? false : CICLO[(sig - 1) % CICLO.length] !== 'senala'); }
        if (cara) try { cara.parpa(t); } catch (e) {} },
      gira(a) { yawObj = a; }, gesto(n) { pon(n, n !== 'senala'); },
      quita() { fin = true; mx.stopAllAction(); S.remove(piv, luz, halo); halo.geometry.dispose(); halo.material.dispose(); } };
    return M; }
  ORXR.mevi = mevi; ORXR.fondo = (S, y) => fondo(S, y);
  /* v39.6 · FONDO del menú de las gafas, el del menú de MSGAME (sol a rayas, cielo morado y rejilla magenta) en 3D y alrededor:
     dos cordilleras de montañas de alambre en el horizonte que crecen con la música (nivel() → 16 bandas de 0 a 1), el sol late con los graves
     y la rejilla del suelo avanza hacia quien mira. fondo(escena, suelo) → { avanza(dt, bandas), quita() } */
  function fondo(S, y0) { const T = THREE, G = new T.Group(), tira = [], K = h => { const c = new T.Color(h); return T.sRGBEncoding ? c.convertSRGBToLinear() : c; };   /* colores tal cual se ven (la salida es sRGB) */
    const tex = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; tira.push(t); return t; };
    /* cielo: degradado de negro azulado arriba a morado y rosa en el horizonte */
    const cielo = new T.Mesh(new T.SphereGeometry(95, 48, 24), new T.MeshBasicMaterial({ side: T.BackSide, depthWrite: false, fog: false, map: tex(8, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#02000a'); g.addColorStop(.3, '#05001a'); g.addColorStop(.47, '#2a0a5e'); g.addColorStop(.5, '#ff2d95'); g.addColorStop(.53, '#1a0433'); g.addColorStop(1, '#05000f'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) }));
    cielo.position.y = y0; cielo.renderOrder = -2; G.add(cielo);
    /* estrellas */
    { const n = 700, P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, e = .08 + Math.random() * 1.3, r = 90; P[i * 3] = Math.cos(a) * Math.cos(e) * r; P[i * 3 + 1] = y0 + Math.sin(e) * r; P[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); G.add(new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: .8, depthWrite: false }))); }
    /* sol a rayas detrás del menú */
    const sol = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: tex(512, 512, (x, w, h) => { x.save(); x.beginPath(); x.arc(w / 2, h / 2, w * .48, 0, 7); x.clip(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff176'); g.addColorStop(.5, '#ff9a3c'); g.addColorStop(1, '#ff2d95'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 8; i++) { const yy = h * (.52 + i * .062), hh = 3 + i * 3.2; x.fillRect(0, yy, w, hh); } x.restore(); }) }));
    sol.scale.setScalar(26); sol.position.set(0, y0 + 27, -80);   /* por encima de los paneles, que si no lo tapan */ G.add(sol);
    const brillo = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, map: tex(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,90,170,.55)'); g.addColorStop(1, 'rgba(255,45,149,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) }));
    brillo.scale.setScalar(70); brillo.position.set(0, y0 + 26, -81); G.add(brillo);
    /* rejilla del suelo magenta, que avanza */
    /* suelo: rejilla magenta en una textura que se repite (líneas gruesas y suaves, sin parpadeo en las gafas) y que avanza hacia quien mira */
    const tRej = tex(128, 128, (x, w, h) => { x.fillStyle = '#07000f'; x.fillRect(0, 0, w, h); x.shadowColor = '#ff2d95'; x.shadowBlur = 10; x.fillStyle = '#ff3fa4'; x.fillRect(0, 0, w, 5); x.fillRect(0, 0, 5, h); x.shadowBlur = 0; x.fillStyle = '#ffd0ea'; x.fillRect(0, 1, w, 2); x.fillRect(1, 0, 2, h); });
    tRej.wrapS = tRej.wrapT = T.RepeatWrapping; tRej.repeat.set(120, 120); tRej.anisotropy = 8; tRej.generateMipmaps = true; tRej.minFilter = T.LinearMipmapLinearFilter;
    const suelo = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshBasicMaterial({ map: tRej })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = y0 - .005; G.add(suelo);
    /* niebla de horizonte para que la rejilla se funda con las montañas */
    const nieb = new T.Mesh(new T.CylinderGeometry(58, 58, 6, 64, 1, true), new T.MeshBasicMaterial({ side: T.BackSide, transparent: true, depthWrite: false, map: tex(4, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,45,149,0)'); g.addColorStop(.75, 'rgba(120,20,140,.35)'); g.addColorStop(1, 'rgba(7,0,15,.9)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) })); nieb.position.y = y0 + 3; G.add(nieb);
    /* cordilleras: un anillo de picos por cordillera; cada pico, con su banda de la música */
    function cordillera(r, alto, nPicos, col, lin, fase) { const N = nPicos * 2, pos = new Float32Array((N + 1) * 2 * 3), base = [];
      for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), s2 = Math.sin(a), pico = i % 2 === 0, h = pico ? alto * (.45 + .55 * Math.abs(Math.sin(i * 1.7 + fase) * Math.cos(i * .61 + fase * 2))) : alto * (.12 + .18 * Math.abs(Math.sin(i * 2.3 + fase)));
        base.push(h); pos.set([c * r, y0, s2 * r, c * r * .985, y0 + h, s2 * r * .985], i * 6); }
      const idx = []; for (let i = 0; i < N; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, b, c, d); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx);
      const relleno = new T.Mesh(g, new T.MeshBasicMaterial({ color: K(col), side: T.DoubleSide })), alambre = new T.Mesh(g, new T.MeshBasicMaterial({ color: K(lin), wireframe: true, transparent: true, opacity: .9 }));
      G.add(relleno, alambre); return { g, pos, base, N }; }
    const C1 = cordillera(70, 16, 40, 0x12002a, 0xff2d95, 0), C2 = cordillera(48, 7, 56, 0x1a0538, 0x38e6ff, 1.3);
    S.add(G); let t = 0, graves = 0;
    return { avanza(dt, B) { t += dt; tRej.offset.y = (t * 1.2) % 1;
        const bajo = B ? (B[0] + B[1] + B[2]) / 3 : 0; graves += (bajo - graves) * Math.min(1, dt * 10); sol.scale.setScalar(26 * (1 + graves * .12)); brillo.material.opacity = .55 + graves * .45;
        [[C1, 1.1], [C2, 1.6]].forEach(([C, k]) => { for (let i = 0; i <= C.N; i++) { if (i % 2) continue; const bi = Math.min(15, Math.round(Math.abs(((i / C.N) * 2 - 1)) * 15)), v = B ? B[15 - bi] : 0, h = C.base[i] * (1 + v * k) + Math.sin(t * .8 + i) * .15; C.pos[i * 6 + 4] = y0 + h; } C.g.attributes.position.needsUpdate = true; }); },
      quita() { S.remove(G); G.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); tira.forEach(x => x.dispose()); } }; }
  async function menuVR(ses, op) {
    try { await three(); } catch (e) { ses.end().catch(() => {}); throw e; }
    try { await Promise.all([document.fonts.load('400 40px Russo'), document.fonts.load('600 30px Barlow'), document.fonts.load('400 40px Audiowide')]); } catch (e) {}
    const T = THREE, tx = Object.assign({ titulo: 'Elige atracción', vr: 'VR', yt: 'Solo en la app YouTube VR', volver: 'VOLVER', menu: 'MENÚ', pausa: 'PAUSA', seguir: 'SEGUIR', salir: 'SALIR', cargando: 'Cargando…', pagina: 'Página', ayuda: 'Apunta y pulsa el gatillo · o pellizca' }, op.tx || {});
    const R = new T.WebGLRenderer({ antialias: true }); if (T.sRGBEncoding) R.outputEncoding = T.sRGBEncoding; R.xr.enabled = true; R.xr.setReferenceSpaceType('local');
    R.domElement.style.display = 'none'; document.body.appendChild(R.domElement); await R.xr.setSession(ses);
    const C = { cian: '#38e6ff', oro: '#ffa63a', texto: '#e9f3ff', tenue: '#9fb5cc', panel: '#101824', borde: '#22344a', fondo: '#070b12' };
    /* lienzo → textura → plano; «pinta(ctx, w, h, hover)» dibuja el panel */
    const quitar = []; let VS = null, fase = 'menu', actual = null, cargando = 0, hover = null, fin = false;
    function panel(w, h, pw, ph, pinta) { const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph; const x = cv.getContext('2d'), t = new T.CanvasTexture(cv);
      if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true }));
      m.userData.pinta = hv => { x.clearRect(0, 0, pw, ph); pinta(x, pw, ph, hv); t.needsUpdate = true; }; m.userData.pinta(false); quitar.push(t, m.geometry, m.material); return m; }
    const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
    const corta = (x, s, w) => { s = String(s || ''); if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; };
    function boton(w, h, txt, tipo) { return panel(w, h, Math.round(w * 640), Math.round(h * 640), (x, W, H, hv) => {
      const g = x.createLinearGradient(0, 0, 0, H), on = tipo === 'oro', rojo = tipo === 'rojo';
      g.addColorStop(0, on ? '#ffb04a' : rojo ? '#ff5a4a' : hv ? '#1fd3f0' : '#1b2a3f'); g.addColorStop(1, on ? '#e8701a' : rojo ? '#c4121c' : hv ? '#0aa2c8' : '#101a28');
      rr(x, 4, 4, W - 8, H - 8, H * .28); x.fillStyle = g; x.fill(); x.lineWidth = hv ? 8 : 4; x.strokeStyle = hv ? '#c9fbff' : on ? '#ffc27a' : rojo ? '#ffb3aa' : C.borde; x.stroke();
      x.fillStyle = on || hv ? '#04141a' : '#fff'; x.font = '400 ' + Math.round(H * .42) + 'px Russo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(corta(x, typeof txt === 'function' ? txt() : txt, W - 30), W / 2, H / 2 + 2); }); }
    /* --- MENÚ --- */
    const SM = new T.Scene(); SM.background = new T.Color(0x000000);
    const FON = fondo(SM, -1.5);   /* v39.6 · el fondo del menú de MSGAME, que se mueve con la música */
    /* v44.2 · el cartel ONRIDE es el logo: se dibuja la imagen (si aún no ha llegado, el texto de antes) */
    const LOGO = new Image(); LOGO.src = (op.raiz || '../') + 'packs/onride/logo-onride.webp?v=49.1';
    const cab = panel(1.9, .27, 1520, 216, (x, W, H) => { x.textBaseline = 'middle'; x.textAlign = 'left'; let w1;   /* el lienzo guarda la alineación de la pintura anterior: sin esto «LAB» caía encima del logo */
      if (LOGO.complete && LOGO.naturalWidth) { const ra = LOGO.naturalWidth / LOGO.naturalHeight, lw = Math.round(Math.min(176 * ra, 640)), lh = Math.round(lw / ra); x.drawImage(LOGO, 10, (H - lh) / 2, lw, lh);   /* v49.1 · logo apaisado: ancho tope para que quepa el título */ w1 = lw - 10; }
      else { x.font = '400 104px Audiowide, sans-serif'; const g = x.createLinearGradient(0, 30, 0, 170); g.addColorStop(0, '#ffe08a'); g.addColorStop(1, '#ff8a1e'); x.fillStyle = g; x.fillText('OnRide', 20, 92); w1 = x.measureText('OnRide').width; }
      x.font = '400 62px Russo, sans-serif'; x.fillStyle = C.cian; x.fillText('LAB', 40 + w1, 98);
      x.font = '600 50px Barlow, sans-serif'; x.fillStyle = C.texto; x.textAlign = 'right'; x.fillText(corta(x, tx.titulo, W - w1 - 260), W - 20, 58); x.fillStyle = C.tenue; x.font = '600 32px Barlow, sans-serif'; const ay = String(tx.ayuda || '').split(' · '), l1 = ay.shift(), l2 = ay.join(' · '); x.fillText(corta(x, l1, W - w1 - 260), W - 20, l2 ? 118 : 140); if (l2) x.fillText(corta(x, l2, W - w1 - 260), W - 20, 164); x.textAlign = 'left'; });   /* la ayuda, en dos líneas: ya no se corta */
    cab.position.set(0, .86, -2.2); SM.add(cab); LOGO.onload = () => { if (!fin) cab.userData.pinta(false); };
    /* v39.4 · Mevi en 3D sobre la malla, a la izquierda de los paneles, señalándolos; y encima, lo que suena en ONRIDE FM */
    let MV = null, musTxt = '';
    mevi(SM, { raiz: op.raiz }).then(M => { if (fin) M.quita(); else MV = M; }).catch(e => console.warn('Mevi VR', e));
    const mus = panel(.95, .13, 760, 104, (x, W, H) => { if (!musTxt) return; rr(x, 3, 3, W - 6, H - 6, H * .3); x.fillStyle = 'rgba(16,24,36,.88)'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#7a3cff'; x.stroke();
      x.textBaseline = 'middle'; x.font = '400 40px Audiowide, sans-serif'; x.fillStyle = '#c9a8ff'; x.fillText('♪ ONRIDE FM', 22, H / 2 + 2); const w = x.measureText('♪ ONRIDE FM').width;
      x.font = '600 34px Barlow, sans-serif'; x.fillStyle = C.texto; x.fillText(corta(x, musTxt, W - w - 64), w + 42, H / 2 + 2); });
    mus.position.set(0, -.66, -2.2); mus.visible = false; SM.add(mus);   /* v39.6 · centrado bajo los botones, lejos de Mevi (antes se le metía en la cabeza) */
    function musica(t) { musTxt = t || ''; mus.userData.pinta(false); mus.visible = !!musTxt; }
    const items = op.items || [], N = 8, pags = Math.max(1, Math.ceil(items.length / N)); let pag = Math.floor(Math.max(0, op.foco | 0) / N), foco = op.foco | 0;
    const imgs = {}; function imagen(src) { if (!src) return null; if (imgs[src]) return imgs[src]; const im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async'; im.ok = false;
      im.onload = () => { im.ok = true; tiles.forEach(m => m.userData.pinta(m === hover)); }; im.onerror = () => { im.ok = false; }; im.src = src; return imgs[src] = im; }
    const tiles = [], CW = .6, CH = .43, ANG = [-.45, -.15, .15, .45], RAD = 2.25;
    for (let k = 0; k < N; k++) { const m = panel(CW, CH, 600, 430, (x, W, H, hv) => { const it = items[pag * N + k]; if (!it) return; const yt = it.tipo === 'yt', im = imagen(it.poster), es = pag * N + k === foco;
        /* v43.2 · el cartel de un viaje 3D lleva su propio rótulo: se enseña entero (antes se recortaba por abajo) y el texto de la tarjeta baja con él */
        const hi = it.tipo === 'mundo' && im && im.ok ? Math.max(280, Math.min(344, Math.round((W - 12) * im.height / im.width))) : 280, alto = hi > 300;
        rr(x, 6, 6, W - 12, H - 12, 22); x.fillStyle = C.panel; x.fill(); x.save(); rr(x, 6, 6, W - 12, H - 12, 22); x.clip();
        if (im && im.ok) { const k2 = Math.max((W - 12) / im.width, hi / im.height), iw = im.width * k2, ih = im.height * k2; x.drawImage(im, 6 + (W - 12 - iw) / 2, 6 + (hi - ih) / 2, iw, ih); }
        else { const g = x.createLinearGradient(0, 0, W, 286); g.addColorStop(0, yt ? '#3a0d12' : '#0e2a3a'); g.addColorStop(1, '#070b12'); x.fillStyle = g; x.fillRect(6, 6, W - 12, 280); x.fillStyle = yt ? '#ff4d5e' : C.cian; x.font = '400 64px Russo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(yt ? '▶' : '360°', W / 2, 146); x.textAlign = 'left'; }
        x.fillStyle = 'rgba(7,11,18,.92)'; x.fillRect(6, hi + 6, W - 12, H - hi - 12);
        /* v48.4 · pegatina BETA (cinta diagonal arriba a la izquierda) en los viajes sin aprobar: lejos del chip y del título */
        if (it.beta) { x.save(); x.translate(56, 56); x.rotate(-Math.PI / 4); const g2 = x.createLinearGradient(0, -22, 0, 22); g2.addColorStop(0, '#ffc35a'); g2.addColorStop(1, '#ffa020'); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 10; x.shadowOffsetY = 3;
          x.fillStyle = g2; x.fillRect(-120, -22, 240, 44); x.shadowColor = 'transparent'; x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(-120, 20, 240, 2); x.fillStyle = '#120a00'; x.font = '400 28px Russo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('B E T A', 0, 2); x.restore(); }
        x.restore();
        const chip = yt ? 'YouTube' : it.tipo === 'mundo' ? '3D · VR' : (it.formato === '360' ? '360°' : it.formato === '360-TB' ? '360° 3D' : it.formato === '180-LR' ? '180° 3D' : tx.vr); x.font = '400 28px Russo, sans-serif'; const cw = x.measureText(chip).width + 28;
        const cy = alto ? hi + 21 : 20; rr(x, W - cw - 20, cy, cw, 46, 10); x.fillStyle = 'rgba(0,0,0,.72)'; x.fill(); x.lineWidth = 3; x.strokeStyle = yt ? '#ff4d5e' : C.cian; x.stroke(); x.fillStyle = yt ? '#ff9aa4' : C.cian; x.textBaseline = 'alphabetic'; x.fillText(chip, W - cw - 6, cy + 34);
        const aw = alto ? W - cw - 60 : W - 44; x.fillStyle = C.texto; x.font = '400 ' + (alto ? 32 : 36) + 'px Russo, sans-serif'; x.textBaseline = 'alphabetic'; x.fillStyle = C.texto; x.fillText(corta(x, it.titulo, aw), 22, alto ? hi + 39 : 334);
        x.font = '600 ' + (alto ? 25 : 28) + 'px Barlow, sans-serif'; x.fillStyle = yt ? '#ff9aa4' : C.tenue; x.fillText(corta(x, yt ? tx.yt : it.sub, aw), 22, alto ? hi + 67 : 374); if (yt && it.sub) { x.fillStyle = C.tenue; x.fillText(corta(x, it.sub, W - 44), 22, 408); }
        rr(x, 6, 6, W - 12, H - 12, 22); x.lineWidth = hv ? 12 : es ? 9 : 3; x.strokeStyle = hv ? C.cian : es ? C.oro : C.borde; x.stroke(); });
      const c = k % 4, f = k / 4 | 0, a = ANG[c]; m.position.set(Math.sin(a) * RAD, .42 - f * .49, -Math.cos(a) * RAD); m.lookAt(0, m.position.y, 0);
      m.userData.accion = () => { const i = pag * N + k; if (items[i]) elige(i); }; tiles.push(m); SM.add(m); }
    const bAnt = boton(.36, .13, '◀'), bSig = boton(.36, .13, '▶'), bFuera = boton(.5, .13, tx.salir, 'rojo'), nPag = panel(.5, .1, 400, 80, (x, W, H) => { x.fillStyle = C.tenue; x.font = '600 40px Barlow, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tx.pagina + ' ' + (pag + 1) + ' / ' + pags, W / 2, H / 2); });
    [[bAnt, -.45], [nPag, -.15], [bSig, .15], [bFuera, .45]].forEach(([m, a]) => { m.position.set(Math.sin(a) * RAD, -.43, -Math.cos(a) * RAD); m.lookAt(0, m.position.y, 0); SM.add(m); });
    bAnt.userData.accion = () => { pag = (pag - 1 + pags) % pags; repinta(); }; bSig.userData.accion = () => { pag = (pag + 1) % pags; repinta(); }; bFuera.userData.accion = () => ses.end().catch(() => {});
    bAnt.visible = bSig.visible = nPag.visible = pags > 1;
    let avisoTxt = '';
    const aviso = panel(1.2, .2, 960, 160, (x, W, H) => { rr(x, 4, 4, W - 8, H - 8, 24); x.fillStyle = 'rgba(16,24,36,.96)'; x.fill(); x.lineWidth = 4; x.strokeStyle = C.cian; x.stroke(); x.fillStyle = C.texto; x.font = '400 60px Russo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(corta(x, avisoTxt || tx.cargando, W - 40), W / 2, H / 2); });
    aviso.position.set(0, .1, -1.6); aviso.visible = false; SM.add(aviso);
    /* v39.4 · los 360 de YouTube no se pueden pintar dentro de las gafas y abrir YouTube desde aquí dejaba una ventana plana atrapada en las Quest:
       ahora se explica aquí mismo cómo verlo en la app YouTube VR, sin abrir nada */
    let ytIt = null;
    const ytPan = panel(1.5, .78, 1200, 624, (x, W, H) => { const it = ytIt; if (!it) return; rr(x, 6, 6, W - 12, H - 12, 34); x.fillStyle = 'rgba(12,18,28,.97)'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#ff4d5e'; x.stroke();
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 58px Russo, sans-serif'; x.fillStyle = C.texto; x.fillText(corta(x, it.titulo, W - 80), W / 2, 80);
      x.font = '600 38px Barlow, sans-serif'; x.fillStyle = C.tenue; x.fillText(corta(x, tx.ytNo1 || 'YouTube no deja ver este viaje dentro de OnRide.', W - 80), W / 2, 160);
      x.fillStyle = C.texto; x.fillText(corta(x, tx.ytNo2 || 'Para verlo en 360°: SALIR · abre la app YouTube VR · busca:', W - 80), W / 2, 230);
      rr(x, 70, 280, W - 140, 104, 22); x.fillStyle = '#1b2a3f'; x.fill(); x.lineWidth = 4; x.strokeStyle = C.oro; x.stroke(); x.font = '400 50px Russo, sans-serif'; x.fillStyle = C.oro; x.fillText(corta(x, it.busca || it.titulo, W - 190), W / 2, 334); x.textAlign = 'left'; });
    ytPan.position.set(0, .2, -1.75); ytPan.visible = false; SM.add(ytPan);
    const bYtOk = boton(.5, .14, tx.volver || 'VOLVER', 'oro'), bYtSal = boton(.5, .14, tx.salir, 'rojo'); bYtOk.position.set(-.3, -.28, -1.74); bYtSal.position.set(.3, -.28, -1.74); bYtOk.visible = bYtSal.visible = false; SM.add(bYtOk, bYtSal);
    function ytVer(it) { ytIt = it; const on = !!it; ytPan.visible = bYtOk.visible = bYtSal.visible = on; if (on) ytPan.userData.pinta(false); ponHover(null); if (MV) MV.gesto(on ? 'duda' : 'senala'); }
    bYtOk.userData.accion = () => ytVer(null); bYtSal.userData.accion = () => ses.end().catch(() => {});
    function avisa(t) { avisoTxt = t; aviso.userData.pinta(false); aviso.visible = !!t; }
    function repinta() { tiles.forEach(m => { m.visible = !!items[pag * N + tiles.indexOf(m)]; m.userData.pinta(m === hover); }); nPag.userData.pinta(false); }
    /* --- barra del vídeo: MENÚ · PAUSA · SALIR, delante de donde se mira --- */
    const barra = new T.Group(), bMenu = boton(.42, .14, tx.menu, 'oro'), bPausa = boton(.42, .14, () => VS && VS.video.paused ? tx.seguir : tx.pausa), bSal = boton(.42, .14, tx.salir, 'rojo');
    [[bMenu, -.47], [bPausa, 0], [bSal, .47]].forEach(([m, xx]) => { m.position.x = xx; barra.add(m); }); barra.visible = false;
    bMenu.userData.accion = () => alMenu(); bPausa.userData.accion = () => { const v = VS && VS.video; if (!v) return; if (v.paused) v.play().catch(() => {}); else v.pause(); bPausa.userData.pinta(true); muestraBarra(); }; bSal.userData.accion = () => ses.end().catch(() => {});
    let barraT = 0; function muestraBarra() { const cam = R.xr.getCamera(), p = new T.Vector3(), d = new T.Vector3(); cam.getWorldPosition(p); cam.getWorldDirection(d); d.y = 0; if (d.lengthSq() < 1e-4) d.set(0, 0, -1); d.normalize();
      if (!barra.visible) { barra.position.copy(p).addScaledVector(d, 1.4); barra.position.y = p.y - .38; barra.lookAt(p.x, barra.position.y, p.z); } barra.visible = true; barraT = performance.now(); bPausa.userData.pinta(hover === bPausa); }
    /* --- rayos (mando o mano) y punto de mira --- */
    const rayos = new T.Group(), ray = new T.Raycaster(), mt = new T.Matrix4(), MAXR = 2;
    const lineas = []; for (let i = 0; i < MAXR; i++) { const g = new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(0, 0, -1)]), l = new T.Line(g, new T.LineBasicMaterial({ color: 0x38e6ff, transparent: true, opacity: .85 }));
      const pto = new T.Mesh(new T.RingGeometry(.012, .02, 24), new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false })); pto.renderOrder = 9; l.matrixAutoUpdate = false; l.visible = pto.visible = false; rayos.add(l, pto); lineas.push({ l, pto }); quitar.push(g, l.material, pto.geometry, pto.material); }
    const objetivos = () => (VS ? (barra.visible ? [bMenu, bPausa, bSal] : []) : ytIt ? [bYtOk, bYtSal] : [...tiles.filter(m => m.visible), bAnt, bSig, bFuera].filter(m => m.visible));
    function apunta(pose) { const m = mt.fromArray(pose.transform.matrix), o = new T.Vector3().setFromMatrixPosition(m), d = new T.Vector3(0, 0, -1).transformDirection(m); ray.set(o, d);
      const h = ray.intersectObjects(objetivos(), false)[0]; return { o, d, h }; }
    const ponHover = m => { if (m === hover) return; const a = hover; hover = m; if (a) a.userData.pinta(false); if (m) m.userData.pinta(true); if (m && MV && tiles.includes(m)) MV.gesto('senala'); };   /* v39.4 · al apuntar a un panel, Mevi lo señala */
    /* --- vídeo --- */
    const estado = () => { try { op.alEstado && op.alEstado({ fase, item: actual }); } catch (e) {} };
    async function elige(i) { const it = items[i]; if (!it || cargando) return; foco = i;
      if (it.tipo === 'yt') { ytVer(it); try { op.alYT && op.alYT(it); } catch (e) {} return; }
      /* v39.8 · VIAJE 3D PROPIO (onride-mundos.js): se monta aquí mismo; la música del menú (ONRIDE FM) sigue sonando, salvo que el viaje traiga la suya (onride-musica.js) */
      if (it.tipo === 'mundo') { if (!window.ORMUNDOS) return; cargando = 1; avisa(tx.cargando); if (MV) MV.gesto('feliz');
        try { await new Promise(r => setTimeout(r, 30)); const S = new T.Scene(), M = ORMUNDOS.monta(it.id, S, { raiz: op.raiz, R, cam: R.xr.getCamera(), mevi: C => mevi(C, { raiz: op.raiz, halo: false }) });
          if (!ses || fin) { M.quita(); return; } VS = { S, tx: { dispose() {} }, video: M.ctrl, mundo: M }; actual = it; fase = 'video'; ponHover(null); barra.visible = false; S.add(rayos, barra);
          M.ctrl.addEventListener('ended', alAcabar); recentra(); avisa(''); try { op.alMundo && op.alMundo(it); } catch (e) {} estado(); }
        catch (e) { console.warn('mundo', e); avisa(tx.error || '⚠'); setTimeout(() => avisa(''), 2600); }
        finally { cargando = 0; } return; }
      cargando = 1; avisa(tx.cargando); if (MV) MV.gesto('feliz');
      try { const v = await op.alElegir(it); if (!v) throw new Error('sin vídeo');
        if (it.formato === 'plano' && !v.videoWidth) await new Promise(ok => { const t = setTimeout(ok, 8000); v.addEventListener('loadedmetadata', () => { clearTimeout(t); ok(); }, { once: true }); });
        if (!ses || fin) return; const e = escena(v, it.formato); VS = { S: e.S, tx: e.tx, video: v }; actual = it; fase = 'video'; ponHover(null); barra.visible = false; e.S.add(rayos, barra);
        v.addEventListener('ended', alAcabar); v.play().catch(() => {}); recentra(); estado();
        /* v39.7 · «Cargando…» hasta que el vídeo se mueve de verdad; si a los 30 s no ha arrancado, aviso y de vuelta al menú */
        const yaVa = () => !v.paused && v.readyState >= 3 && v.currentTime > 0;
        if (yaVa()) avisa(''); else { const vs = VS; e.S.add(aviso); aviso.position.set(0, 0, -1.6);
          const listo = () => { clearTimeout(tm); if (VS === vs) { avisa(''); VS.S.remove(aviso); SM.add(aviso); } };
          const tm = setTimeout(() => { v.removeEventListener('playing', listo); if (VS === vs) { alMenu(); avisa(tx.error || '⚠'); setTimeout(() => avisa(''), 3500); } }, 30000);
          v.addEventListener('playing', listo, { once: true }); } }
      catch (e) { avisa(tx.error || '⚠'); setTimeout(() => avisa(''), 2600); }
      finally { cargando = 0; } }
    function alAcabar() { if (fase === 'video') alMenu(); }
    function sueltaVideo() { if (!VS) return; if (VS.mundo) { VS.video.removeEventListener('ended', alAcabar); VS.S.remove(rayos, barra, aviso); SM.add(aviso); VS.mundo.quita(); VS = null; return; } VS.video.removeEventListener('ended', alAcabar); VS.S.remove(rayos, barra, aviso); SM.add(aviso); VS.S.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); VS.tx.dispose(); VS = null; }
    function alMenu() { if (fin) return; sueltaVideo(); ytVer(null); fase = 'menu'; actual = null; barra.visible = false; ponHover(null); SM.add(rayos, barra); repinta(); try { op.alVolver && op.alVolver(); } catch (e) {} estado(); }
    SM.add(rayos, barra);
    /* --- entrada: gatillo / pellizco / mirada; agarre = volver --- */
    const ref = () => R.xr.getReferenceSpace();
    ses.addEventListener('select', e => { let p = null; try { p = e.frame.getPose(e.inputSource.targetRaySpace, ref()); } catch (x) {} const h = p ? apunta(p).h : null;
      if (h && h.object.userData.accion) { h.object.userData.accion(); if (VS && barra.visible) barraT = performance.now(); return; }
      if (VS) { if (barra.visible) barra.visible = false; else muestraBarra(); } });
    ses.addEventListener('squeeze', () => { if (VS) alMenu(); });
    /* v39.8 · CENTRAR LA VISTA: botón A o X, o pulsar el joystick. En un 360 gira la esfera para que su «delante» quede donde miras; en un viaje 3D, el vagón */
    const pulsado = new Set();
    function yawCab() { const c = R.xr.getCamera(), d = new T.Vector3(); c.getWorldDirection(d); return Math.atan2(-d.x, -d.z); }
    function recentra() { if (!VS) return; const a = yawCab(); if (VS.mundo) { VS.mundo.recentra(a); return; }
      VS.S.children.forEach(o => { if (o.isMesh && o.material && o.material.map === VS.tx) { if (o.userData.ry0 === undefined) o.userData.ry0 = o.rotation.y; o.rotation.y = o.userData.ry0 + a; } }); }
    function mandos() { for (const src of ses.inputSources) { const gp = src.gamepad; if (!gp) continue; const b = gp.buttons, on = !!((b[3] && b[3].pressed) || (b[4] && b[4].pressed)), k = src.handedness || 'x';
        if (on && !pulsado.has(k)) { pulsado.add(k); recentra(); } else if (!on) pulsado.delete(k); } }
    const cam0 = new T.PerspectiveCamera(75, 1, .05, 2000); let mira = 0, tAnt = 0; const eu = new T.Euler(0, 0, 0, 'YXZ');
    R.setAnimationLoop((t, frame) => { if (!frame) return;   /* solo los fotogramas de las gafas (en el ordenador también llegan los de la ventana, sin «frame») */
      let caz = null; const fuentes = [...ses.inputSources];
      lineas.forEach((L, i) => { const src = fuentes.filter(s => s.targetRayMode !== 'screen')[i]; let p = null; if (src) try { p = frame.getPose(src.targetRaySpace, ref()); } catch (x) {}
        if (!p) { L.l.visible = L.pto.visible = false; return; } const a = apunta(p); L.l.matrix.copy(mt); L.l.visible = src.targetRayMode === 'tracked-pointer'; const dist = a.h ? a.h.distance : 3; L.l.matrix.scale(new T.Vector3(1, 1, dist));
        L.pto.visible = true; L.pto.position.copy(a.o).addScaledVector(a.d, dist - .01); L.pto.lookAt(a.o); if (a.h && !caz) caz = a.h.object; });
      ponHover(caz);
      mandos(frame);
      const dt = tAnt ? Math.min(.1, (t - tAnt) / 1000) : 0; tAnt = t; if (VS && VS.mundo) { let B = null; try { B = op.nivel ? op.nivel() : null; } catch (e) {} VS.mundo.avanza(dt, B); }
      if (!VS) { if (MV) MV.avanza(dt); let B = null; try { B = op.nivel ? op.nivel() : null; } catch (e) {} FON.avanza(dt, B); }
      if (VS && barra.visible && !VS.video.paused && !hover && performance.now() - barraT > 6000) barra.visible = false;
      if (op.alMirada && t - mira > 100) { mira = t; try { const c = R.xr.getCamera(); eu.setFromQuaternion(c.quaternion); op.alMirada(eu.y, eu.x); } catch (x) {} }
      R.render(VS ? VS.S : SM, cam0); });
    /* v43.2 · al quitarse las gafas (o abrir el menú del sistema) el viaje se pausa y todo calla; al volver, sigue donde estaba */
    let ocu = false, seguia = false;
    function oculta(o) { o = !!o; if (o === ocu) return; ocu = o; const v = VS && VS.video;
      if (o) { seguia = !!(v && !v.paused && !v.ended); if (seguia) v.pause(); } else if (seguia && v) { seguia = false; try { const r = v.play(); if (r && r.catch) r.catch(() => {}); } catch (e) {} } }
    ses.addEventListener('visibilitychange', () => { const o = ses.visibilityState !== 'visible'; oculta(o); try { op.alOcultar && op.alOcultar(o); } catch (e) {} });
    ses.addEventListener('end', () => { fin = true; if (MV) { MV.quita(); MV = null; } FON.quita(); R.setAnimationLoop(null); sueltaVideo(); quitar.forEach(o => { try { o.dispose(); } catch (e) {} }); R.dispose(); R.domElement.remove(); ORXR.activo = null; fase = 'fuera'; estado(); try { op.alSalir && op.alSalir(); } catch (e) {} });
    repinta(); estado();
    const H = { ses, fin: () => ses.end().catch(() => {}), get fase() { return fase; }, get item() { return actual; }, get pagina() { return pag; }, get apuntado() { return hover ? objetivos().indexOf(hover) : -1; }, elige, menu: alMenu, objetivos, recentra, musica, oculta, get mevi() { return MV; }, get yt() { return ytIt; }, avisa: t => { avisa(t); setTimeout(() => avisa(''), 3200); } };
    ORXR.activo = H; return H;
  }
  window.ORXR = ORXR;
})();
