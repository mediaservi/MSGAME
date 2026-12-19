/* OnRide · MOON EXPLORER — viaje a la Luna y paseo libre por la base lunar (v53.76, BETA) · mediaservi.com · GPL-3.0
   Se cuelga de ORMUNDOS (onride-mundos.js): ORMUNDOS.monta('moonexplorer', escena, { raiz, R, cam, mevi }) → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }
   Cómo se mueve: el mundo (W) se coloca con la inversa de la pose de quien mira; lo que va pegado al cuerpo (visor del casco, manos, vehículo) cuelga de C.
   Unidades: metros reales. Ejes: x = este, y = arriba, z = sur. El origen es el punto de alunizaje.
   Partes (cada una en su archivo, se registran en ORMUNDOS.moonexplorer): luna (terreno, cielo, Tierra), base, viaje (acto 1), paseo (acto 3), sonido. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const ID = 'moonexplorer', VER = '53.76';
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mz = (a, b, t) => a + (b - a) * t;
  const CFG = { ojo: 1.62, exposicion: 1.0 };
  const ME = { VER, CFG, cl, ss, mz };

  function monta(S, op) { op = op || {}; const T = THREE, raiz = op.raiz || '../', tira = [], RR = op.R;
    const W = new T.Group(); W.matrixAutoUpdate = false; S.add(W); const C = new T.Group(); S.add(C);
    const antes = { fondo: S.background, env: S.environment, niebla: S.fog, tm: RR ? RR.toneMapping : 0, ex: RR ? RR.toneMappingExposure : 1, far: op.cam ? op.cam.far : 0 };
    S.background = new T.Color(0x000000); S.fog = null;
    if (RR) { RR.toneMapping = T.ACESFilmicToneMapping; RR.toneMappingExposure = CFG.exposicion; }
    let pausa = false, acabado = false, fin = false, listo = false, tt = 0, tReloj = 0, yaw = 0, LUNA = null, BASE = null, DIR = null, PAS = null, SN = null, pose = false;
    /* la pose de quien mira en el mundo lunar: posición de los ojos y rumbo (0 = norte, −z; positivo hacia el este) */
    const P = { x: 0, y: 0, z: 0, rumbo: 0, alto: CFG.ojo, vuelo: 0 };
    const ctx = { T, S, W, C, raiz, tira, op, R: RR, ME, P, yaw: () => yaw, SN: null, acaba: () => { if (acabado) return; acabado = true; pausa = true; if (SN) SN.reposo(); ctrl.dispatchEvent(new Event('ended')); } };
    const TM = ME.TM || { libre: 0 }, DUR = 600;
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => acabado }, duration: { get: () => DUR }, readyState: { get: () => listo ? 4 : 1 },
      currentTime: { get: () => tt, set: v => { tt = cl(v, 0, DUR); acabado = false; if (DIR) DIR.salta(); if (PAS && tt < TM.libre) PAS.reinicia(); } } });
    /* el sonido arranca solo al acabar la carga (el anfitrión de pantalla plana no llama a play() al montar) y, si el navegador lo deja suspendido, con el primer toque o tecla */
    let probado = false; const arranca = () => { if (fin || SN || probado || op.mudo || !ME.sonido) return; probado = true; SN = ctx.SN = ME.sonido(raiz, ['es', 'en', 'ca'][ctx.U ? ctx.U.IDI : 0]); if (DIR) DIR.salta();
      try { if (typeof menuAud !== 'undefined') menuAud.pause(); if (typeof fmFx !== 'undefined') fmFx.pause(); } catch (e) {} };   /* música propia: la radio del menú calla durante el viaje y vuelve sola al salir */
    const gesto = () => { if (!fin && SN && !pausa) SN.pausa(false); }; addEventListener('pointerdown', gesto, true); addEventListener('keydown', gesto, true);
    ctrl.play = () => { if (fin) return Promise.resolve(); pausa = false; if (SN) SN.pausa(false); else arranca(); return Promise.resolve(); };
    ctrl.pause = () => { pausa = true; if (SN) SN.pausa(true); };
    const sigo = () => { if (fin) throw new Error('salida durante la carga'); };   /* si se sale a media carga, la cadena se corta en la etapa siguiente: no se bajan más modelos */
    ME.luna(ctx).then(L => { ctx.L = L; sigo(); W.add(L.grupo); return ME.base(ctx, L); }).then(Bs => { ctx.B = Bs; sigo(); if (Bs) W.add(Bs.grupo); ctx.U = ME.util(ctx); return ME.viaje(ctx); }).then(D => { ctx.D = D; sigo(); return ME.paseo ? ME.paseo(ctx) : null; })
      .then(Ps => { if (fin) { /* se salió mientras cargaba: lo que acaba de llegar se suelta aquí */ [Ps, ctx.D, ctx.U, ctx.B].forEach(x => { try { if (x && x.quita) x.quita(); } catch (e) {} }); libera(); return; }
        LUNA = ctx.L; BASE = ctx.B; DIR = ctx.D; PAS = Ps; listo = true; ctrl.dispatchEvent(new Event('canplay')); })
      .catch(e => { if (fin) { [ctx.D, ctx.U, ctx.B].forEach(x => { try { if (x && x.quita) x.quita(); } catch (e2) {} }); libera(); return; } console.warn('MOON EXPLORER', e); ctrl.dispatchEvent(new Event('error'));
        /* si un archivo no llega, se dice en pantalla (el cartel de carga no se queda esperando en negro) */
        [ctx.D, ctx.U, ctx.B].forEach(x => { try { if (x && x.quita) x.quita(); } catch (e2) {} });   /* lo que llegó a montarse antes del fallo se suelta */
        aviso = document.createElement('div'); aviso.textContent = ['No se ha podido cargar el viaje. Sal y vuelve a entrar.', 'The ride could not be loaded. Leave and come back in.', 'No s’ha pogut carregar el viatge. Surt i torna a entrar.'][ME.idioma ? ME.idioma() : 0];
        try { /* el mismo aviso dentro del mundo, delante de los ojos: en gafas la página no se ve */
          const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = 'rgba(5,9,16,.94)'; c.fillRect(0, 0, 1024, 256); c.strokeStyle = '#5adcff'; c.lineWidth = 6; c.strokeRect(6, 6, 1012, 244);
          c.fillStyle = '#fff'; c.font = '600 38px system-ui, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(aviso.textContent, 512, 128, 960);
          const pl = new T.Mesh(new T.PlaneGeometry(1.6, .4), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthTest: false, toneMapped: false })); pl.position.set(0, 0, -1.6); pl.renderOrder = 999; C.add(pl); } catch (e2) {}
        aviso.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);max-width:80vw;padding:18px 26px;border-radius:14px;background:rgba(5,9,16,.92);border:2px solid #5adcff;color:#fff;font:600 20px system-ui,Arial,sans-serif;text-align:center;z-index:99999';
        document.body.appendChild(aviso); const mc = document.getElementById('mCarga'); if (mc) mc.remove(); });
    let aviso = null;
    const libera = () => { const ya = new Set(), suelta = m => { if (!m || ya.has(m)) return; ya.add(m); ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap', 'envMap'].forEach(k => { const x = m[k]; if (x && x.isTexture && !ya.has(x)) { ya.add(x); try { x.dispose(); } catch (e) {} } }); try { m.dispose(); } catch (e) {} };
      [W, C].forEach(G0 => G0.traverse(q => { if (q.isInstancedMesh) q.dispose(); if (q.geometry && !ya.has(q.geometry)) { ya.add(q.geometry); q.geometry.dispose(); } if (q.material) [].concat(q.material).forEach(suelta); }));
      tira.forEach(t => { try { t.dispose(); } catch (e) {} }); };
    const mt = new T.Matrix4(), ojo = new T.Vector3(), tam = new T.Vector2();
    const M = { ctrl, dur: DUR, cfg: CFG, P, ctx, get luna() { return LUNA; }, get base() { return BASE; }, get paseo() { return PAS; }, W, C,
      /* pruebas: libre(true) = foto libre del mundo (sin director); libre(false) = el viaje manda */
      libre(b) { pose = !!b; if (b && DIR) DIR.pose(); },
      avanza(dt, B) { if (fin) return; tReloj += dt; const corre = !pausa && !acabado; if (corre && listo) tt = Math.min(DUR - .5, tt + dt);
        if (listo && !pose) { DIR.avanza(dt, tt, corre); if (PAS) PAS.avanza(dt, tt, corre, tt >= TM.libre); }
        if (listo) { const suelo = LUNA.altura(P.x, P.z); P.y = suelo + P.alto + P.vuelo; }
        ojo.set(P.x, P.y, P.z); mt.makeRotationY(-P.rumbo - yaw); mt.setPosition(ojo); W.matrix.copy(mt).invert(); W.matrixWorldNeedsUpdate = true; C.rotation.y = yaw + (ctx.giro || 0);
        if (listo) { if (!SN && !pausa) arranca(); if (RR) RR.getSize(tam); LUNA.avanza(dt, tReloj, ojo, tam.y * (RR ? RR.getPixelRatio() : 1)); BASE.avanza(dt, tReloj, ojo); ctx.U.avanza(corre ? dt : 0, op.cam); if (SN && corre) SN.avanza(dt); } },
      recentra(a) { yaw = a; },
      quita() { fin = true; removeEventListener('pointerdown', gesto, true); removeEventListener('keydown', gesto, true); if (SN) SN.quita(); if (PAS) PAS.quita(); if (DIR) DIR.quita(); if (ctx.U) ctx.U.quita(); if (BASE) BASE.quita(); S.remove(W, C); S.background = antes.fondo || null; S.environment = antes.env || null; S.fog = antes.niebla || null; if (RR) { RR.toneMapping = antes.tm; RR.toneMappingExposure = antes.ex; }
        if (aviso) aviso.remove(); libera(); } };
    M.avanza(0, null); return M; }

  /* póster provisional del menú (el cartel oficial va en packs/onride/carteles/moonexplorer-h.webp) */
  function poster() { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d'); x.fillStyle = '#03040a'; x.fillRect(0, 0, 480, 280);
    x.fillStyle = '#8d8a86'; x.beginPath(); x.ellipse(240, 330, 380, 120, 0, 0, 7); x.fill(); x.fillStyle = '#2b6fd6'; x.beginPath(); x.arc(360, 90, 46, 0, 7); x.fill();
    x.font = '900 44px Arial Black, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#e8f4ff'; x.fillText('MOON EXPLORER', 240, 150); return cv.toDataURL('image/jpeg', .85); }

  ORMUNDOS.moonexplorer = Object.assign(ME, { monta });
  const montaAntes = ORMUNDOS.monta; ORMUNDOS.monta = (id, S, op) => id === ID ? monta(S, op) : montaAntes(id, S, op);
  const ficha = { id: ID, titulo: 'MOON EXPLORER', sub: 'TU PRIMER PASEO POR LA LUNA', poster: poster() }, k0 = ORMUNDOS.lista.findIndex(m => m.id === ID); if (k0 >= 0) ORMUNDOS.lista[k0] = ficha; else ORMUNDOS.lista.push(ficha);
})();
