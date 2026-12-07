/* MSGAME · OnRide Lab · fase 2 · reproductor WebXR para gafas (Meta Quest 3) · v37.9 · GPL-3.0 · mediaservi.com
   Los vídeos de YouTube van en un iframe de otro dominio: el navegador no deja leer sus fotogramas, así que no se pueden pintar
   dentro de una sesión WebXR. Este reproductor es para vídeos de ARCHIVO (MP4/WebM del propio sitio o de un servidor con CORS):
   · 360      → esfera completa alrededor;
   · 360-TB   → 360° 3D, arriba ojo izquierdo y abajo el derecho;
   · 180-LR   → 180° 3D, lado a lado (izquierdo | derecho), media esfera delante;
   · plano    → cine virtual: una pantalla grande en una sala oscura.
   ORXR.soporta()                → Promise<bool> (immersive-vr disponible)
   ORXR.ventana(caja, video, f)  → vista en la pantalla (arrastrar para mirar alrededor) para 360/180; devuelve {quita()}
   ORXR.gafas(video, f, alSalir) → entra en las gafas; el gatillo pausa y sigue; al salir llama alSalir() */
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
    const T = THREE, S = new T.Scene(), tx = textura(video), mat = new T.MeshBasicMaterial({ map: tx }), add = (g, capa) => { const m = new T.Mesh(g, mat); if (!/^180/.test(f)) m.rotation.y = -Math.PI / 2; if (capa) m.layers.set(capa); S.add(m); return m; };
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
    soporta() { try { return navigator.xr && navigator.xr.isSessionSupported ? navigator.xr.isSessionSupported('immersive-vr').then(ok => { if (ok) three().catch(() => {}); return ok; }).catch(() => false) : Promise.resolve(false); } catch (e) { return Promise.resolve(false); } },   /* v38.5 · si hay gafas, three.js se carga ya, para que entrar sea inmediato */
    /* en la pantalla: la vista desde dentro, arrastrando para mirar (para el ojo izquierdo en los formatos 3D) */
    async ventana(caja, video, f) { await three(); const T = THREE, { S, tx } = escena(video, f), cam = new T.PerspectiveCamera(75, 1, .1, 200), R = new T.WebGLRenderer({ antialias: true });
      cam.layers.enable(1); R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); if (T.sRGBEncoding) R.outputEncoding = T.sRGBEncoding; caja.innerHTML = ''; caja.appendChild(R.domElement); R.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;cursor:grab';
      let yaw = 0, pit = 0, arr = null, vivo = true; const mide = () => { const w = Math.max(1, caja.clientWidth), h = Math.max(1, caja.clientHeight); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
      const el = R.domElement; el.addEventListener('pointerdown', e => { arr = [e.clientX, e.clientY, yaw, pit]; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
      el.addEventListener('pointermove', e => { if (!arr) return; const k = cam.fov / Math.max(1, caja.clientHeight) * Math.PI / 180; yaw = arr[2] + (e.clientX - arr[0]) * k; pit = Math.max(-1.4, Math.min(1.4, arr[3] + (e.clientY - arr[1]) * k)); });
      el.addEventListener('pointerup', () => { arr = null; el.style.cursor = 'grab'; }); addEventListener('resize', mide); mide();
      const lim = /^180/.test(f) ? 1.4 : 99; R.setAnimationLoop(() => { if (!vivo) return; yaw = Math.max(-lim, Math.min(lim, yaw)); cam.rotation.set(pit, yaw, 0, 'YXZ'); R.render(S, cam); });
      return { quita() { vivo = false; R.setAnimationLoop(null); removeEventListener('resize', mide); tx.dispose(); R.dispose(); caja.innerHTML = ''; }, girar(y, p) { yaw = y; pit = p || 0; } }; },
    /* en las gafas */
    async gafas(video, f, alSalir) { const pide = navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });   /* v38.5 · la sesión se pide en el mismo toque, antes de cargar nada: si se espera a three.js, el navegador de las gafas ya no lo cuenta como pulsación y no abre */
      const ses = await pide; try { await three(); } catch (e) { ses.end().catch(() => {}); throw e; } const T = THREE;
      const { S, tx } = escena(video, f), cam = new T.PerspectiveCamera(75, 1, .1, 200), R = new T.WebGLRenderer({ antialias: true }); cam.layers.enable(1);
      if (T.sRGBEncoding) R.outputEncoding = T.sRGBEncoding; R.xr.enabled = true; R.xr.setReferenceSpaceType('local'); R.domElement.style.display = 'none'; document.body.appendChild(R.domElement);
      await R.xr.setSession(ses); ses.addEventListener('select', () => { if (video.paused) video.play().catch(() => {}); else video.pause(); });   /* el gatillo: pausa y sigue */
      R.setAnimationLoop(() => R.render(S, cam)); video.play().catch(() => {});
      ses.addEventListener('end', () => { R.setAnimationLoop(null); tx.dispose(); R.dispose(); R.domElement.remove(); try { alSalir && alSalir(); } catch (e) {} });
      return ses; }
  };
  window.ORXR = ORXR;
})();
