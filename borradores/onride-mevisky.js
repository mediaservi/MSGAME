/* OnRide · MEVI SKY — vuelo tranquilo para los más pequeños, con Mevi de copiloto (v41.4)
   Base: el vídeo 360 «Fly Above Alaskan Glaciers in 360» (NASA Goddard, dominio público, Wikimedia Commons), grabado bajo el ala de una avioneta roja.
   Encima, en 3D: una cabina de dos plazas colgada del ala, Mevi a tu lado, globos aerostáticos, racimos de globos, pájaros de colores, un arcoíris y pompas de jabón.
   Se cuelga de ORMUNDOS (onride-mundos.js): ORMUNDOS.monta('mevisky', escena, { raiz, R, cam, mevi }) → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }
   Recursos en packs/onride/mevisky/ (generados con fuentes/onride-mevisky/):
     pista.json  cada 0,5 s: giro de la avioneta dentro del fotograma (q), alabeo y rumbo. Con q la avioneta queda quieta sobre tu cabeza y el paisaje se mueve como en un vuelo de verdad;
                 con el alabeo y el rumbo, los globos se quedan clavados al horizonte y al paisaje, aunque la avioneta se incline o gire.
     avion.png   silueta de la avioneta (ala, montante y fuselaje) vista desde la cámara: tapa lo que pasa por detrás.
   MÚSICA: hueco preparado en CFG.musica (intro, durante, outro). Mientras esté vacío sigue sonando la radio del menú. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const VER = '41.4', TAU = Math.PI * 2, RAD = Math.PI / 180;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mz = (a, b, t) => a + (b - a) * t;
  const COMMONS = 'https://upload.wikimedia.org/wikipedia/commons/transcoded/9/95/Fly_Above_Alaskan_Glaciers_in_360_Y2eysSmn9VU.webm/Fly_Above_Alaskan_Glaciers_in_360_Y2eysSmn9VU.webm';
  const CFG = {
    fuentes: [COMMONS + '.1440p.vp9.webm', COMMONS + '.1080p.vp9.webm'],   /* la de 1440p primero; si no arranca, la de 1080p */
    t0: 58, t1: 256,          /* segundos del vídeo: del arranque del motor en la playa al último tramo sobre el valle */
    vel: 25,                  /* m/s a los que pasan los globos */
    /* HUECO DE MÚSICA · pon aquí los nombres de los archivos de packs/onride/mevisky/musica/ cuando lleguen (mp3 u ogg).
       intro suena una vez al despegar, durante se repite en bucle y outro entra al final. Con los tres en null sigue la radio del menú. */
    musica: { intro: null, durante: null, outro: null, vol: .7 }
  };
  const PALETA = [0xff4d6d, 0xffa62b, 0xffd23f, 0x4cd964, 0x35c9f2, 0x6b7cff, 0xc77dff, 0xff7ab8];

  /* ---------- póster del menú ---------- */
  function poster() { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d');
    let g = x.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#2f8fe6'); g.addColorStop(.55, '#a9defa'); g.addColorStop(.72, '#f4fbff'); g.addColorStop(1, '#7fd0d8'); x.fillStyle = g; x.fillRect(0, 0, 480, 280);
    x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(0, 215); [[60, 150], [110, 190], [170, 128], [240, 196], [300, 150], [360, 200], [430, 140], [480, 185]].forEach(p => x.lineTo(p[0], p[1])); x.lineTo(480, 230); x.lineTo(0, 230); x.fill();
    x.fillStyle = '#cfe8f5'; x.beginPath(); x.moveTo(170, 128); x.lineTo(205, 196); x.lineTo(150, 196); x.fill(); x.beginPath(); x.moveTo(430, 140); x.lineTo(455, 200); x.lineTo(410, 200); x.fill();
    g = x.createLinearGradient(0, 225, 0, 280); g.addColorStop(0, '#5fc3cf'); g.addColorStop(1, '#2a8fa8'); x.fillStyle = g; x.fillRect(0, 225, 480, 55);
    const globo = (cx, cy, r, cols) => { for (let i = 0; i < cols.length; i++) { x.fillStyle = cols[i]; x.beginPath(); const a = -r + i * 2 * r / cols.length, b = a + 2 * r / cols.length; x.moveTo(cx + a * .25, cy + r * 1.25); x.bezierCurveTo(cx + a * 1.5, cy + r * .3, cx + a * 1.2, cy - r, cx + (a + b) / 2 * .3, cy - r); x.bezierCurveTo(cx + b * 1.2, cy - r, cx + b * 1.5, cy + r * .3, cx + b * .25, cy + r * 1.25); x.fill(); }
      x.fillStyle = '#8a5a2b'; x.fillRect(cx - r * .2, cy + r * 1.45, r * .4, r * .3); x.strokeStyle = '#6b4a2e'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx - r * .25, cy + r * 1.25); x.lineTo(cx - r * .2, cy + r * 1.45); x.moveTo(cx + r * .25, cy + r * 1.25); x.lineTo(cx + r * .2, cy + r * 1.45); x.stroke(); };
    globo(372, 118, 34, ['#ff4d6d', '#ffa62b', '#ffd23f', '#4cd964', '#35c9f2', '#6b7cff']); globo(70, 96, 20, ['#ff7ab8', '#fff', '#ff7ab8', '#fff']); globo(268, 70, 13, ['#35c9f2', '#ffd23f', '#35c9f2']);
    x.strokeStyle = '#fff'; x.lineWidth = 3; x.lineCap = 'round'; [[150, 60], [176, 48], [128, 44]].forEach(p => { x.beginPath(); x.moveTo(p[0] - 9, p[1] - 4); x.quadraticCurveTo(p[0] - 4, p[1] - 9, p[0], p[1]); x.quadraticCurveTo(p[0] + 4, p[1] - 9, p[0] + 9, p[1] - 4); x.stroke(); });
    x.fillStyle = '#d5202a'; x.beginPath(); x.moveTo(0, 0); x.lineTo(480, 0); x.lineTo(480, 16); x.quadraticCurveTo(240, 44, 0, 20); x.fill();
    x.fillStyle = '#fff'; x.font = '900 52px Russo, sans-serif'; x.textAlign = 'center'; x.shadowColor = '#0b4f8a'; x.shadowBlur = 14; x.fillText('MEVI SKY', 240, 262); x.shadowBlur = 0; return cv.toDataURL('image/jpeg', .88); }

  /* ---------- utilidades de modelado ---------- */
  /* malla sobre una rejilla (a, t) de 0 a 1; «cierra» une la costura en a y promedia sus normales */
  function rejilla(T, na, nt, f, cierra, inv) { const pos = [], uv = [], idx = [];
    for (let j = 0; j <= nt; j++) for (let i = 0; i <= na; i++) { const p = f(i / na, j / nt); pos.push(p[0], p[1], p[2]); uv.push(i / na, 1 - j / nt); }
    for (let j = 0; j < nt; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + 1, c = a + na + 1, d = c + 1; if (inv) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (cierra) { const n = g.attributes.normal; for (let j = 0; j <= nt; j++) { const a = j * (na + 1), b = a + na, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
    return g; }
  const lienzo = (T, w, h, f, tira) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; t.anisotropy = 8; tira.push(t); return t; };
  const css = h => '#' + h.toString(16).padStart(6, '0');

  /* ---------- la cabina: una barquilla brillante de dos plazas colgada del ala ---------- */
  const superR = (a, X, Zf, Zb, n) => { const s = Math.abs(Math.sin(a)) / X, c = Math.abs(Math.cos(a)) / (Math.cos(a) > 0 ? Zf : Zb); return 1 / Math.pow(Math.pow(s, n) + Math.pow(c, n), 1 / n); };
  const CAS = { yc: -.80, aT: .40, aB: .50, e: .7 };
  const rCasco = a => superR(a, .98, 1.5, .95, 2.4), rBoca = a => superR(a, .80, .58, .50, 3.2);
  function casco(a01, t) { const a = a01 * TAU, R = rCasco(a), th0 = Math.asin(Math.pow(rBoca(a) / R, 1 / CAS.e)), th = th0 + (Math.PI - th0) * t, c = Math.cos(th), ro = R * Math.pow(Math.max(0, Math.sin(th)), CAS.e);
    return [Math.sin(a) * ro, CAS.yc + (c >= 0 ? CAS.aT : -CAS.aB) * Math.pow(Math.abs(c), CAS.e), -Math.cos(a) * ro]; }
  function cabina(T, K, tira, env) { const G = new T.Group(), M = (o) => new T.MeshStandardMaterial(Object.assign({ envMap: env, envMapIntensity: .75 }, o));
    /* pintura: amarillo arriba, filete blanco, rojo abajo (los colores de la avioneta) y el morro blanco; se pinta siguiendo la forma */
    const pint = lienzo(T, 1024, 256, (x, w, h) => { const im = x.createImageData(w, h), d = im.data, col = [[255, 196, 30], [255, 255, 255], [222, 34, 44], [250, 250, 246]];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = casco(i / w, j / (h - 1)); let c = p[1] > -.63 ? 0 : p[1] > -.70 ? 1 : 2; if (p[2] < -1.25) c = 3; else if (p[2] < -1.20) c = 2; const k = (j * w + i) * 4; d[k] = col[c][0]; d[k + 1] = col[c][1]; d[k + 2] = col[c][2]; d[k + 3] = 255; } x.putImageData(im, 0, 0); }, tira);
    pint.wrapS = T.RepeatWrapping;
    const laca = new T.MeshPhysicalMaterial({ map: pint, roughness: .38, metalness: 0, clearcoat: 1, clearcoatRoughness: .06, envMap: env, envMapIntensity: .55 });
    const cromo = M({ color: K(0xf2f4f7), metalness: 1, roughness: .1 }), piel = M({ color: K(0xfff1dc), roughness: .6 }), rojo = M({ color: K(0xde222c), roughness: .5 }), tapiz = M({ color: K(0x1d3557), roughness: .88, side: T.DoubleSide }), goma = M({ color: K(0x20242c), roughness: .7 });
    G.add(new T.Mesh(rejilla(T, 128, 44, (a, t) => { const p = casco(a, t); return [p[0], p[1], p[2]]; }, true, true), laca));
    /* interior acolchado: paredes hasta el suelo */
    const yS = -1.22; G.add(new T.Mesh(rejilla(T, 96, 16, (a, t) => { const b = casco(a, 0), k = t < .7 ? 1 - .06 * (t / .7) : .94 * (1 - ss(.7, 1, t)) , y = t < .7 ? mz(b[1] - .01, yS, Math.pow(t / .7, .9)) : yS; return [b[0] * k * .975, y, b[2] * k * .975]; }, true), tapiz));
    /* borde acolchado de la boca */
    const borde = (a, s, r, sube) => { const b = casco(a, 0), an = a * TAU, ox = Math.sin(an), oz = -Math.cos(an), f = s * TAU; return [b[0] + ox * Math.cos(f) * r, b[1] + sube + Math.sin(f) * r, b[2] + oz * Math.cos(f) * r]; };
    G.add(new T.Mesh(rejilla(T, 128, 12, (a, s) => borde(a, s, .055, .012), true), piel));
    /* parabrisas curvo con su aro cromado */
    const A0 = -64 * RAD, A1 = 64 * RAD, pb = (u, s) => { const a = mz(A0, A1, u), b = casco(a / TAU, 0), ox = Math.sin(a), oz = -Math.cos(a), h = (.27 * (1 - Math.pow(Math.abs(2 * u - 1), 3.2) * .88) + .015) * s; return [b[0] - ox * (.02 + h * .5), b[1] + .05 + h * .86, b[2] - oz * (.02 + h * .5)]; };
    const cristal = new T.MeshPhysicalMaterial({ color: K(0xcfefff), roughness: .04, metalness: 0, transparent: true, opacity: .2, envMap: env, envMapIntensity: 1.6, side: T.DoubleSide, depthWrite: false, clearcoat: 1 });
    const mpb = new T.Mesh(rejilla(T, 48, 8, pb), cristal); mpb.renderOrder = 6; G.add(mpb);
    { const pts = []; for (let i = 0; i <= 40; i++) { const p = pb(i / 40, 1); pts.push(new T.Vector3(p[0], p[1], p[2])); } G.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, .009, 8), cromo));
      const pts2 = []; for (let i = 0; i <= 40; i++) { const p = pb(i / 40, 0); pts2.push(new T.Vector3(p[0], p[1], p[2])); } G.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts2), 80, .011, 8), cromo)); }
    /* barra de seguridad con su almohadilla */
    { const c = new T.CatmullRomCurve3([[-.77, -.62, .0], [-.74, -.55, -.28], [-.46, -.53, -.50], [-.06, -.50, -.47], [.34, -.47, -.40], [.70, -.50, -.22], [.77, -.60, .05]].map(p => new T.Vector3(p[0], p[1], p[2])));
      G.add(new T.Mesh(new T.TubeGeometry(c, 90, .024, 12), cromo)); { const al = new T.Mesh(new T.CapsuleGeometry(.042, .24, 8, 20), rojo); al.rotation.z = Math.PI / 2; al.position.set(.37, -.468, -.392); al.rotation.y = -.18; G.add(al); } }
    /* respaldos, asiento y el escalón de Mevi */
    const rr = (w, h, r) => { const s = new T.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; };
    const cojin = (w, h, f) => new T.ExtrudeGeometry(rr(w, h, .12), { depth: f, bevelEnabled: true, bevelThickness: .045, bevelSize: .045, bevelSegments: 8, curveSegments: 16 });
    [-.37, .37].forEach(xs => { const r = new T.Mesh(cojin(.56, .58, .05), piel); r.position.set(xs, -.74, .33); r.rotation.x = -.16; G.add(r); });
    { const a = new T.Mesh(cojin(.56, .50, .06), piel); a.rotation.x = -Math.PI / 2; a.position.set(.37, -.93, .06); G.add(a);
      const e = new T.Mesh(new T.CylinderGeometry(.27, .29, .2, 40), piel); e.position.set(-.37, yS + .06, -.02); e.scale.y = .6; G.add(e); const e2 = new T.Mesh(new T.TorusGeometry(.27, .02, 10, 40), cromo); e2.rotation.x = Math.PI / 2; e2.position.set(-.37, yS + .12, -.02); G.add(e2); }
    /* hélice de molinillo en el morro */
    const hel = new T.Group(); hel.position.set(0, CAS.yc, -1.53); G.add(hel);
    { const pf = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pf.push(new T.Vector2(.115 * Math.sqrt(1 - t * t) + .001, -t * .2)); } const cono = new T.Mesh(new T.LatheGeometry(pf.reverse(), 40), cromo); cono.rotation.x = Math.PI / 2; hel.add(cono);
      const s = new T.Shape(); s.moveTo(0, .02); s.bezierCurveTo(.16, .06, .2, .3, .05, .44); s.bezierCurveTo(-.04, .46, -.09, .3, 0, .02); const gp = new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2, curveSegments: 16 });
      for (let i = 0; i < 6; i++) { const b = new T.Mesh(gp, M({ color: K(PALETA[[0, 2, 4, 6, 1, 3][i]]), roughness: .3 })); const piv = new T.Group(); piv.rotation.z = i * TAU / 6; b.rotation.y = .3; b.scale.setScalar(.66); piv.add(b); hel.add(piv); }
      const disco = new T.Mesh(new T.CircleGeometry(.3, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .08, depthWrite: false, side: T.DoubleSide })); disco.position.z = .004; hel.add(disco); }
    /* aleta de cola y el soporte que sube hasta el ala */
    { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.1, .22, .3, .36, .5, .36); s.bezierCurveTo(.56, .2, .5, .06, .42, 0); s.lineTo(0, 0); const al = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelSegments: 3, curveSegments: 14 }), M({ color: K(0xde222c), roughness: .35 })); al.rotation.y = -Math.PI / 2; al.position.set(.015, -.43, .50); G.add(al);
      const c = new T.CatmullRomCurve3([[0, -.5, .62], [0, -.1, .66], [.06, .2, .6], [.1, .36, .5]].map(p => new T.Vector3(p[0], p[1], p[2]))); G.add(new T.Mesh(new T.TubeGeometry(c, 40, .038, 14), M({ color: K(0xde222c), roughness: .3, metalness: .1 })));
      const pl = new T.Mesh(new T.CylinderGeometry(.11, .11, .03, 28), cromo); pl.position.set(.1, .37, .5); G.add(pl); }
    /* la pompera: una trompetilla cromada delante de Mevi */
    const boca = new T.Vector3(-.40, -.34, -.80);
    { const pf = [[.012, 0], [.014, .1], [.02, .16], [.045, .2], [.05, .205]].map(p => new T.Vector2(p[0], p[1])), tr = new T.Mesh(new T.LatheGeometry(pf, 28), cromo); tr.material = cromo; tr.position.set(boca.x, boca.y - .2, boca.z + .05); tr.rotation.x = -.25; G.add(tr); tr.material.side = T.DoubleSide; }
    G.userData = { hel, boca, goma }; return G; }

  /* ---------- globo aerostático ---------- */
  function texGlobo(T, est, tira) { return lienzo(T, 512, 512, (x, w, h) => { const P = PALETA.map(css);
      if (est === 0) { for (let i = 0; i < 14; i++) { x.fillStyle = P[i % 7]; x.fillRect(i * w / 14, 0, w / 14 + 1, h); } }
      else if (est === 1) { const c = ['#ffd23f', '#ff7ab8', '#ffa62b', '#c77dff', '#ff4d6d']; for (let b = 0; b < 9; b++) { x.fillStyle = c[b % 5]; x.beginPath(); x.moveTo(0, b * 64 - 40); for (let i = 0; i <= 28; i++) x.lineTo(i * w / 28, b * 64 - 40 + (i % 2 ? 40 : 0)); x.lineTo(w, h); x.lineTo(0, h); x.fill(); } }
      else if (est === 2) { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); const c = ['#35c9f2', '#6b7cff', '#35c9f2', '#4cd964']; for (let k = -8; k < 16; k += 2) { x.fillStyle = c[((k / 2) % 4 + 4) % 4]; x.beginPath(); x.moveTo(k * 64, 0); x.lineTo(k * 64 + 64, 0); x.lineTo(k * 64 + 64 - 256, h); x.lineTo(k * 64 - 256, h); x.fill(); } }
      else if (est === 3) { x.fillStyle = '#ff7ab8'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) { x.beginPath(); x.ellipse(i * 64 + (j % 2 ? 32 : 0) + 16, j * 60 + 20, 13, 17, 0, 0, TAU); x.fill(); } x.fillStyle = '#c77dff'; x.fillRect(0, 380, w, 40); }
      else { x.fillStyle = '#2f6fe0'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23f'; const est5 = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2, rr = i % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(a) * rr * .8, cy + Math.sin(a) * rr); } x.fill(); }; for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) est5(i * 73 + (j % 2 ? 36 : 0) + 18, j * 72 + 30, 20); x.fillStyle = '#ff4d6d'; x.fillRect(0, 0, w, 44); x.fillRect(0, 400, w, 34); }
      x.fillStyle = 'rgba(0,0,0,.10)'; for (let i = 0; i < 14; i++) x.fillRect(i * w / 14 - 1, 0, 2, h);   /* costuras de los gajos */ }, tira); }
  function globo(T, K, est, tex, env, comun) { const G = new T.Group(), Rm = 8;
    const env0 = rejilla(T, 56, 30, (a, s) => { const th = s * Math.PI * .8, gajo = 1 + .022 * Math.abs(Math.sin(a * TAU * 7)), r = Rm * Math.sin(th) * (1 - .62 * ss(.55, 1, s)) * gajo; return [Math.sin(a * TAU) * r, 9.5 * Math.cos(th) - 4 * s * s * s, Math.cos(a * TAU) * r]; }, true);
    const tela = new T.MeshStandardMaterial({ map: tex, roughness: .62, metalness: 0, envMap: env, envMapIntensity: .5, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .16, side: T.DoubleSide });
    G.add(new T.Mesh(env0, tela)); const yb = 9.5 * Math.cos(Math.PI * .8) - 4, rb = Rm * Math.sin(Math.PI * .8) * .38;
    const aro = new T.Mesh(new T.TorusGeometry(rb, .09, 8, 28), comun.metal); aro.rotation.x = Math.PI / 2; aro.position.y = yb; G.add(aro);
    const cesta = new T.Mesh(comun.gCesta, comun.mimbre); cesta.position.y = yb - 4.6; G.add(cesta); const rib = new T.Mesh(comun.gRib, comun.cuero); rib.rotation.x = Math.PI / 2; rib.position.y = yb - 3.7; G.add(rib);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .39, p0 = new T.Vector3(Math.sin(a) * rb, yb, Math.cos(a) * rb), p1 = new T.Vector3(Math.sin(a) * 1.25, yb - 3.7, Math.cos(a) * 1.25), c = new T.Mesh(comun.gCuerda, comun.cuero); c.position.copy(p0).add(p1).multiplyScalar(.5); c.scale.y = p0.distanceTo(p1); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); G.add(c); }
    const quem = new T.Mesh(new T.CylinderGeometry(.28, .22, .5, 14), comun.metal); quem.position.y = yb - 2.6; G.add(quem);
    const llama = new T.Mesh(comun.gLlama, comun.fuego); llama.position.y = yb - 1.5; G.add(llama); G.userData = { llama, est }; return G; }

  /* ---------- pájaro de colores ---------- */
  function pajaro(T, K, c1, c2, comun) { const G = new T.Group(), m1 = new T.MeshStandardMaterial({ color: K(c1), roughness: .55, envMap: comun.env, envMapIntensity: .4, side: T.DoubleSide }), m2 = new T.MeshStandardMaterial({ color: K(c2), roughness: .55, envMap: comun.env, envMapIntensity: .4, side: T.DoubleSide });
    const cuerpo = new T.Mesh(comun.gCuerpo, m1); G.add(cuerpo); const panza = new T.Mesh(comun.gCuerpo, m2); panza.scale.set(.86, .8, .8); panza.position.set(0, -.045, -.03); G.add(panza);
    const cab = new T.Mesh(comun.gCabeza, m1); cab.position.set(0, .1, -.36); G.add(cab);
    const pico = new T.Mesh(comun.gPico, comun.mPico); pico.rotation.x = -Math.PI / 2; pico.position.set(0, .07, -.56); G.add(pico);
    [-1, 1].forEach(s => { const o = new T.Mesh(comun.gOjo, comun.mOjoB); o.position.set(s * .1, .15, -.44); G.add(o); const p = new T.Mesh(comun.gOjo, comun.mOjoN); p.scale.setScalar(.55); p.position.set(s * .125, .155, -.47); G.add(p); });
    const cola = new T.Mesh(comun.gCola, m2); cola.position.set(0, .02, .3); cola.rotation.x = -.12; G.add(cola);
    const alas = [-1, 1].map(s => { const h = new T.Group(); h.position.set(s * .1, .08, -.05); const a1 = new T.Mesh(comun.gAla1, m1); a1.scale.x = s; h.add(a1); const co = new T.Group(); co.position.set(s * .42, 0, 0); const a2 = new T.Mesh(comun.gAla2, m2); a2.scale.x = s; co.add(a2); h.add(co); G.add(h); return { h, co, s }; });
    G.userData = { alas, f: Math.random() * TAU, v: 7.5 + Math.random() * 1.5 }; return G; }
  function piezasPajaro(T, K, env) { const ala = (pts) => { const s = new T.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 3) s.bezierCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i + 2][0], pts[i + 2][1]); const g = new T.ShapeGeometry(s, 14); g.rotateX(-Math.PI / 2); return g; };
    const gC = new T.SphereGeometry(.2, 28, 20); gC.scale(.85, .8, 2.05);
    return { env, gCuerpo: gC, gCabeza: new T.SphereGeometry(.15, 24, 18), gPico: new T.ConeGeometry(.05, .16, 16), gOjo: new T.SphereGeometry(.04, 14, 10),
      gAla1: ala([[0, -.2], [.12, -.3], [.3, -.3], [.44, -.2], [.46, -.05], [.44, .12], [.4, .17], [.25, .22], [.1, .2], [0, .16], [0, .05], [0, -.1], [0, -.2]]),
      gAla2: ala([[-.02, -.2], [.15, -.3], [.4, -.26], [.62, -.02], [.5, .08], [.3, .16], [-.02, .17], [-.02, .05], [-.02, -.1], [-.02, -.2]]),
      gCola: ala([[-.07, 0], [-.2, .12], [-.22, .34], [-.12, .4], [-.04, .37], [.04, .37], [.12, .4], [.22, .34], [.2, .12], [.07, 0], [.03, 0], [-.03, 0], [-.07, 0]]),
      mPico: new T.MeshStandardMaterial({ color: K(0xffa62b), roughness: .4 }), mOjoB: new T.MeshStandardMaterial({ color: 0xffffff, roughness: .3 }), mOjoN: new T.MeshStandardMaterial({ color: 0x111111, roughness: .2 }) }; }

  /* ---------- cielo de reflejos (para que la pintura y el cromo brillen) ---------- */
  function reflejos(T, R, tira) { if (!R) return null; let pm = null, rt = null; const xr = R.xr.enabled;
    try { const t = lienzo(T, 512, 256, (x, w, h) => { let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b01a26'); g.addColorStop(.36, '#d9303a'); g.addColorStop(.40, '#3f96e8'); g.addColorStop(.5, '#dff1ff'); g.addColorStop(.53, '#c3d6dd'); g.addColorStop(.75, '#7fb4ba'); g.addColorStop(1, '#4d8590'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        g = x.createRadialGradient(w * .56, h * .3, 0, w * .56, h * .3, 60); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,250,225,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, tira);
      t.mapping = T.EquirectangularReflectionMapping; R.xr.enabled = false; pm = new T.PMREMGenerator(R); rt = pm.fromEquirectangular(t); }
    catch (e) { console.warn('MEVI SKY reflejos', e); }
    R.xr.enabled = xr; if (pm) pm.dispose(); if (rt) tira.push(rt); return rt ? rt.texture : null; }

  /* ---------- sonido: viento, motor suave, trinos y campanillas ---------- */
  function sonido() { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; let A; try { A = new AC(); } catch (e) { return null; }
    const sal = A.createGain(); sal.gain.value = 0; sal.connect(A.destination); sal.gain.linearRampToValueAtTime(1, A.currentTime + 2);
    const buf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = buf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .97 + (Math.random() * 2 - 1) * .03; d[i] = b * 6; }
    const rui = A.createBufferSource(); rui.buffer = buf; rui.loop = true; const fv = A.createBiquadFilter(); fv.type = 'bandpass'; fv.frequency.value = 420; fv.Q.value = .5; const gv = A.createGain(); gv.gain.value = .0; rui.connect(fv); fv.connect(gv); gv.connect(sal); rui.start();
    const gm = A.createGain(); gm.gain.value = 0; const fm = A.createBiquadFilter(); fm.type = 'lowpass'; fm.frequency.value = 150; fm.connect(gm); gm.connect(sal); const os = [55, 82.6, 110.4].map(f => { const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(fm); o.start(); return o; });
    const nota = (f, vol, dur, tipo, f2, pan) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime; o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      let fin = g; if (A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = pan || 0; g.connect(p); fin = p; } o.connect(g); fin.connect(sal); o.start(t); o.stop(t + dur + .05); };
    return { A, viento(v) { gv.gain.setTargetAtTime(v, A.currentTime, .4); }, motor(v, rpm) { gm.gain.setTargetAtTime(v, A.currentTime, .5); os.forEach((o, i) => o.frequency.setTargetAtTime([55, 82.6, 110.4][i] * rpm, A.currentTime, .6)); },
      trino(pan) { const f = 2300 + Math.random() * 1400; nota(f, .035, .09, 'sine', f * 1.35, pan); setTimeout(() => nota(f * 1.2, .03, .08, 'sine', f * .9, pan), 110); },
      pompa(pan) { nota(900 + Math.random() * 900, .03, .07, 'sine', 2600, pan); }, campana(f, pan) { nota(f, .05, 1.6, 'sine', 0, pan); nota(f * 2.01, .018, 1.1, 'sine', 0, pan); },
      pausa(p) { try { p ? A.suspend() : A.resume(); } catch (e) {} }, para() { try { sal.gain.setTargetAtTime(0, A.currentTime, .15); setTimeout(() => { try { A.close(); } catch (e) {} }, 500); } catch (e) {} } }; }

  /* ================= el viaje ================= */
  function monta(S, op) { op = op || {}; const T = THREE, raiz = op.raiz || '../', base = raiz + 'packs/onride/mevisky/', tira = [], DUR = CFG.t1 - CFG.t0;
    const K = h => { const c = new T.Color(h); return T.sRGBEncoding ? c.convertSRGBToLinear() : c; };
    const A = new T.Group(); S.add(A);   /* todo cuelga de aquí: «centrar la vista» gira este grupo */
    let fin = false, pausa = false, tt = 0, acabado = false, yaw = 0, MV = null, SN = null, volMus = null, PISTA = null, videoOK = false, sinVideo = false, tReloj = 0, cuenta = 3;
    const fondoAntes = S.background, envAntes = S.environment; S.background = new T.Color(0xbfe3ff);
    const env = reflejos(T, op.R, tira);

    /* --- el vídeo, en una esfera «en el infinito»; uRot lleva de tu mirada al fotograma (así la avioneta queda quieta) --- */
    const vid = document.createElement('video'); vid.crossOrigin = 'anonymous'; vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.muted = true; vid.preload = 'auto';
    const vtx = new T.VideoTexture(vid); vtx.minFilter = T.LinearFilter; vtx.magFilter = T.LinearFilter; vtx.generateMipmaps = false; tira.push(vtx);
    const VERT = 'varying vec3 vD; uniform float uRadio; void main(){ vD = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * (mat3(modelMatrix) * (position * uRadio)), 1.0); }';
    const uCielo = { map: { value: vtx }, uRot: { value: new T.Matrix3() }, uMix: { value: 0 }, uVelo: { value: 1 }, uRadio: { value: 400 }, uT: { value: 0 } };
    const cielo = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({ uniforms: uCielo, vertexShader: VERT, side: T.BackSide, depthTest: false, depthWrite: false, fragmentShader: `
      precision highp float; varying vec3 vD; uniform sampler2D map; uniform mat3 uRot; uniform float uMix, uVelo, uT;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ vec3 v = normalize(vD);
        /* cielo de espera (y de reserva si el vídeo no llega): azul, horizonte claro y un mar de nubes */
        float e = v.y; vec3 c = mix(vec3(.78, .90, 1.), vec3(.22, .52, .92), smoothstep(0., .9, e));
        vec2 q = v.xz / (abs(e) + .25) * 2.2 + vec2(uT * .02, 0.); float nb = n(q) * .6 + n(q * 2.1) * .3 + n(q * 4.3) * .1;
        c = mix(c, vec3(1.), smoothstep(.52, .8, nb) * smoothstep(.02, .3, e) * .9);
        c = mix(c, mix(vec3(.80, .90, .97), vec3(1.), smoothstep(.3, .75, nb)), smoothstep(.02, -.12, e));
        if (uMix > 0.) { vec3 d = normalize(uRot * v); vec2 uv = vec2(atan(d.x, -d.z) / 6.2831853 + .5, .5 + asin(clamp(d.y, -1., 1.)) / 3.14159265); c = mix(c, texture2D(map, uv).rgb, uMix); }
        gl_FragColor = vec4(mix(c, vec3(.94, .97, 1.), uVelo), 1.); }` }));
    cielo.frustumCulled = false; cielo.renderOrder = -10; A.add(cielo);
    /* --- la silueta de la avioneta: no pinta nada, solo ocupa su sitio para tapar lo que pasa por detrás --- */
    const uMasc = { map: { value: null }, uRot: { value: new T.Matrix3() }, uRadio: { value: 3.4 } };
    const masc = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({ uniforms: uMasc, vertexShader: VERT, side: T.BackSide, colorWrite: false, fragmentShader: `
      precision highp float; varying vec3 vD; uniform sampler2D map; uniform mat3 uRot;
      void main(){ vec3 d = normalize(uRot * normalize(vD)); vec2 uv = vec2(atan(d.x, -d.z) / 6.2831853 + .5, .5 + asin(clamp(d.y, -1., 1.)) / 3.14159265); if (texture2D(map, uv).r < .5) discard; gl_FragColor = vec4(0.); }` }));
    masc.frustumCulled = false; masc.renderOrder = -5; masc.visible = false; A.add(masc);
    new T.TextureLoader().load(base + 'avion.png?v=' + VER, t => { if (fin) { t.dispose(); return; } t.minFilter = T.LinearFilter; t.generateMipmaps = false; tira.push(t); uMasc.map.value = t; masc.visible = true; });
    fetch(base + 'pista.json?v=' + VER).then(r => r.json()).then(d => { PISTA = d; const yf = new T.Matrix4().makeRotationY(d.azf * RAD); mYf.copy(yf); uMasc.uRot.value.setFromMatrix4(yf.clone().transpose()); integra(); }).catch(e => console.warn('MEVI SKY pista', e));
    const mYf = new T.Matrix4(), mR = new T.Matrix4(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), m4 = new T.Matrix4();
    /* posición de la avioneta en el mundo de los globos: se integra el rumbo a velocidad constante */
    let POS = null; function integra() { const n = PISTA.rumbo.length; POS = new Float32Array(n * 2); for (let i = 1; i < n; i++) { const h = PISTA.rumbo[i] * RAD; POS[i * 2] = POS[i * 2 - 2] + Math.sin(h) * CFG.vel * PISTA.dt; POS[i * 2 + 1] = POS[i * 2 - 1] - Math.cos(h) * CFG.vel * PISTA.dt; } }
    const est = { alabeo: 0, rumbo: 0, x: 0, z: 0 };
    function pista(tv) { if (!PISTA) return; const n = PISTA.rumbo.length, f = cl((tv - PISTA.t0) / PISTA.dt, 0, n - 1.001), i = Math.floor(f), k = f - i, Q = PISTA.q;
      q0.set(Q[i * 4], Q[i * 4 + 1], Q[i * 4 + 2], Q[i * 4 + 3]); q1.set(Q[i * 4 + 4], Q[i * 4 + 5], Q[i * 4 + 6], Q[i * 4 + 7]); q0.slerp(q1, k); mR.makeRotationFromQuaternion(q0); m4.copy(mR).multiply(m4b.copy(mYf).transpose()); uCielo.uRot.value.setFromMatrix4(m4);
      est.alabeo = mz(PISTA.alabeo[i], PISTA.alabeo[i + 1], k) * RAD; est.rumbo = mz(PISTA.rumbo[i], PISTA.rumbo[i + 1], k) * RAD; est.x = mz(POS[i * 2], POS[i * 2 + 2], k); est.z = mz(POS[i * 2 + 1], POS[i * 2 + 3], k); }
    const m4b = new T.Matrix4();
    let iF = 0, tArr = 0, tUlt = -1, tAtasco = 0;
    function fuente(i) { iF = i; if (i >= CFG.fuentes.length) { sinVideo = true; videoOK = false; console.warn('MEVI SKY: sin vídeo, sigue con el cielo de reserva'); return; } tArr = performance.now(); videoOK = false; vid.src = CFG.fuentes[i]; vid.load(); }
    vid.addEventListener('loadedmetadata', () => { try { vid.currentTime = CFG.t0 + tt; } catch (e) {} });
    vid.addEventListener('error', () => { if (!fin) fuente(iF + 1); });
    vid.addEventListener('playing', () => { videoOK = true; });
    fuente(0);

    /* --- luces --- */
    const hemi = new T.HemisphereLight(K(0xdff0ff), K(0xe9eef0), env ? .32 : 1.0); A.add(hemi);
    if (env) S.environment = env;

    /* --- grupos: MUNDO (clavado al paisaje: globos) · NIVEL (va contigo pero con el horizonte recto: pájaros) · LEJOS (solo gira: arcoíris y sol) --- */
    const MUNDO = new T.Group(), NIVEL = new T.Group(), LEJOS = new T.Group(); MUNDO.matrixAutoUpdate = false; A.add(MUNDO, NIVEL, LEJOS);
    const sol = new T.DirectionalLight(K(0xfff3d6), .75); sol.position.set(Math.sin(20 * RAD) * 60, 70, -Math.cos(20 * RAD) * 60); LEJOS.add(sol); LEJOS.add(sol.target);

    /* --- la cabina y Mevi --- */
    const POD = cabina(T, K, tira, env); POD.position.set(-.37, 0, -.2); A.add(POD);
    if (op.mevi) op.mevi(A).then(m => { MV = m; if (fin) { m.quita(); return; } m.piv.position.set(-.74, -1.1, -.12); m.piv.scale.set(-.98, .98, .98); m.piv.rotation.y = 2.5; m.gira(2.5); m.gesto('saluda'); }).catch(() => {});

    /* --- globos aerostáticos: van saliendo por delante, a la izquierda (el lado abierto), y se quedan en su sitio mientras pasas --- */
    const comun = { metal: new T.MeshStandardMaterial({ color: K(0xd9dde2), metalness: .9, roughness: .3, envMap: env }), cuero: new T.MeshStandardMaterial({ color: K(0x6b4a2e), roughness: .8 }),
      gCuerda: new T.CylinderGeometry(.035, .035, 1, 6), gRib: new T.TorusGeometry(1.32, .13, 10, 36), gLlama: new T.ConeGeometry(.5, 2.2, 14), fuego: new T.MeshBasicMaterial({ color: K(0xffb347), transparent: true, opacity: .9 }),
      gCesta: (() => { const pf = [[0, 0], [1.05, 0], [1.2, .12], [1.3, .9], [1.3, .98]].map(p => new T.Vector2(p[0], p[1])); return new T.LatheGeometry(pf, 36); })(),
      mimbre: new T.MeshStandardMaterial({ roughness: .9, side: T.DoubleSide, map: lienzo(T, 256, 128, (x, w, h) => { x.fillStyle = '#b07a3f'; x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = 0; i < 32; i++) { x.fillStyle = (i + j) % 2 ? '#8a5a2b' : '#c99555'; x.fillRect(i * 8 + 1, j * 8 + 1, 6, 6); } }, tira) }) };
    const texG = [0, 1, 2, 3, 4].map(e => texGlobo(T, e, tira)), GLOBOS = [];
    for (let i = 0; i < 7; i++) { const g = globo(T, K, i % 5, texG[i % 5], env, comun); g.visible = false; MUNDO.add(g); GLOBOS.push({ g, vivo: false, f: i * 1.7, y0: 0 }); }
    let sigGlobo = 14, nGlobo = 0; const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(20261207);
    function sueltaGlobo(dPrim) { const o = GLOBOS.find(x => !x.vivo); if (!o) return; const h = est.rumbo, fx = Math.sin(h), fz = -Math.cos(h), rx = Math.cos(h), rz = Math.sin(h);
      const cerca = nGlobo % 4 === 2, d = (dPrim || 300 + rnd() * 240), lat = cerca ? -(34 + rnd() * 16) : -(70 + rnd() * 200) * (rnd() < .88 ? 1 : -.5), alt = cerca ? -13 - rnd() * 6 : -22 - rnd() * 80;
      /* compensa lo que vas a girar: el punto se adelanta en el rumbo de dentro de unos segundos */
      const h2 = rumboEn(tt + d / CFG.vel * .5), f2x = Math.sin(h2), f2z = -Math.cos(h2); o.g.position.set(est.x + (fx + f2x) * .5 * d + rx * lat, alt, est.z + (fz + f2z) * .5 * d + rz * lat); o.y0 = alt; o.g.rotation.y = rnd() * TAU; const s = cerca ? 1 : 1 + rnd() * .5; o.g.scale.setScalar(.001); o.s = s; o.nace = tt; o.vivo = true; o.g.visible = true; o.cerca = cerca; o.avis = false; nGlobo++; }
    function rumboEn(t2) { if (!PISTA) return 0; const n = PISTA.rumbo.length, f = cl((t2 + CFG.t0 - PISTA.t0) / PISTA.dt, 0, n - 1); return PISTA.rumbo[Math.round(f)] * RAD; }

    /* --- racimos de globos de fiesta que suben --- */
    const gGl = new T.SphereGeometry(1, 28, 20); gGl.scale(1, 1.18, 1); const RACIMOS = [];
    for (let r = 0; r < 4; r++) { const G = new T.Group(); for (let i = 0; i < 7; i++) { const a = i * TAU / 6, c = i === 6, b = new T.Mesh(gGl, new T.MeshStandardMaterial({ color: K(PALETA[(i + r * 3) % 8]), roughness: .16, metalness: 0, envMap: env, envMapIntensity: 1.2, transparent: true, opacity: .93 }));
        b.position.set(c ? 0 : Math.cos(a) * 1.5, c ? 1.5 : Math.sin(i * 2.3) * .5, c ? 0 : Math.sin(a) * 1.5); b.scale.setScalar(1.05); G.add(b); const hilo = new T.Mesh(comun.gCuerda, comun.cuero); const p1 = new T.Vector3(0, -4.2, 0), p0 = b.position.clone().add(new T.Vector3(0, -1.2, 0)); hilo.position.copy(p0).add(p1).multiplyScalar(.5); hilo.scale.set(.5, p0.distanceTo(p1), .5); hilo.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); G.add(hilo); }
      G.visible = false; MUNDO.add(G); RACIMOS.push({ g: G, vivo: false }); }
    const T_RACIMOS = [52, 96, 128, 168]; let iRac = 0;

    /* --- pájaros: una bandada que se pone a tu izquierda y vuela contigo un rato --- */
    const pz = piezasPajaro(T, K, env), BAND = new T.Group(); NIVEL.add(BAND); const PAJ = [];
    [[0x35c9f2, 0xffd23f], [0xff4d6d, 0xffa62b], [0x4cd964, 0xffd23f], [0xff7ab8, 0xffffff], [0x6b7cff, 0x35c9f2], [0xffffff, 0xffa62b], [0xc77dff, 0xff7ab8]].forEach((c, i) => { const p = pajaro(T, K, c[0], c[1], pz), fila = Math.ceil(i / 2), lado = i % 2 ? 1 : -1;
      p.userData.base = new T.Vector3(i ? lado * fila * 1.25 : 0, (i % 3) * .22 - fila * .1, fila * 1.35); p.scale.setScalar(1.25); BAND.add(p); PAJ.push(p); });
    BAND.visible = false; const VENTANAS_PAJ = [[30, 66], [112, 142], [150, 184]];

    /* --- arcoíris, lejos, apoyado en el horizonte --- */
    const arco = new T.Mesh(new T.RingGeometry(.9, 1, 128, 1, 0, Math.PI), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uA: { value: 0 } }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'precision highp float; varying vec2 vP; uniform float uA; void main(){ float r = (length(vP) - .9) / .1; vec3 c = .5 + .5 * cos(6.2831853 * (vec3(0., .33, .67) + (1. - r) * .78 + .02)); c = mix(c, vec3(1.), .12); float a = smoothstep(0., .18, r) * smoothstep(1., .82, r) * smoothstep(.5, .78, vP.y) * uA; gl_FragColor = vec4(c, a * .5); }' }));
    arco.scale.setScalar(680); arco.renderOrder = 2; arco.visible = false; LEJOS.add(arco); const T_ARCO = [84, 132]; let arcoPuesto = false;

    /* --- pompas de jabón --- */
    const NB = 70, pomG = new T.SphereGeometry(1, 22, 16), pomM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 } },
      vertexShader: 'attribute float fase; varying vec3 vN, vV; varying float vF; void main(){ vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); vV = normalize(-mv.xyz); vF = fase; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'precision highp float; varying vec3 vN, vV; varying float vF; uniform float uT; void main(){ vec3 n = normalize(vN); float f = pow(1. - abs(dot(n, vV)), 2.2); vec3 iri = .55 + .45 * cos(6.2831853 * (vec3(0., .33, .67) + f * 1.3 + vF + uT * .08)); vec3 h = normalize(vV + normalize(vec3(.4, .8, .45))); float sp = pow(max(dot(n, h), 0.), 90.) + .5 * pow(max(dot(n, normalize(vV + vec3(-.5, -.3, .4))), 0.), 60.); gl_FragColor = vec4(mix(vec3(1.), iri, .75) + sp, clamp(.06 + f * .8 + sp, 0., 1.)); }' });
    const pomI = new T.InstancedMesh(pomG, pomM, NB); pomI.frustumCulled = false; pomI.renderOrder = 8; pomG.setAttribute('fase', new T.InstancedBufferAttribute(new Float32Array(NB).map(() => Math.random()), 1)); A.add(pomI);
    const POM = []; for (let i = 0; i < NB; i++) POM.push({ v: 0, p: new T.Vector3(), w: new T.Vector3(), r: 0, t: 0, d: 1 }); const o3 = new T.Object3D(); let tPom = 0; const VENTANAS_POM = [[20, 40], [70, 92], [140, 160], [184, 198]];
    const enVentana = (V, t) => V.some(v => t >= v[0] && t < v[1]);

    /* --- música propia (cuando llegue) --- */
    let mus = null, musFase = '';
    function musica(fase) { const m = CFG.musica; if (!m.durante && !m.intro) return; if (fase === musFase) return; musFase = fase; const f = fase === 'outro' ? m.outro : fase === 'intro' ? (m.intro || m.durante) : m.durante; if (!f) return;
      try { if (typeof menuAud !== 'undefined' && volMus === null) { volMus = menuAud.volume; menuAud.volume = 0; } } catch (e) {}
      const a = new Audio(base + 'musica/' + f); a.volume = m.vol; a.loop = fase === 'durante'; if (fase === 'intro' && m.intro) a.addEventListener('ended', () => { if (!fin) musica('durante'); }); const viejo = mus; mus = a; a.play().catch(() => {}); if (viejo) { let v = viejo.volume; const iv = setInterval(() => { v -= .06; if (v <= 0) { clearInterval(iv); viejo.pause(); } else viejo.volume = v; }, 60); } }

    /* --- reloj del viaje (se maneja como un vídeo) --- */
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => acabado }, duration: { get: () => DUR }, readyState: { get: () => 4 },
      currentTime: { get: () => tt, set: v => { tt = cl(v, 0, DUR); acabado = false; reinicia(); try { if (vid.readyState > 0) vid.currentTime = CFG.t0 + tt; } catch (e) {} } } });
    ctrl.play = () => { pausa = false; if (!sinVideo) vid.play().catch(() => {}); if (SN) SN.pausa(false); if (mus) mus.play().catch(() => {}); if (!SN) { SN = sonido(); } return Promise.resolve(); };
    ctrl.pause = () => { pausa = true; vid.pause(); if (SN) SN.pausa(true); if (mus) mus.pause(); };
    function reinicia() { GLOBOS.forEach(o => { o.vivo = false; o.g.visible = false; }); RACIMOS.forEach(o => { o.vivo = false; o.g.visible = false; }); POM.forEach(p => { p.v = 0; }); sigGlobo = Math.max(14, tt + 1); iRac = T_RACIMOS.findIndex(x => x > tt); if (iRac < 0) iRac = 99; arcoPuesto = false; arco.visible = false; musFase = ''; }
    ctrl.play();

    const qz = new T.Quaternion(), qy = new T.Quaternion(), ejeZ = new T.Vector3(0, 0, 1), ejeY = new T.Vector3(0, 1, 0), v3 = new T.Vector3(), mt = new T.Matrix4();
    const M = { ctrl, dur: DUR, cfg: CFG, est,
      avanza(dt, B) { if (fin) return; tReloj += dt; uCielo.uT.value = tReloj; pomM.uniforms.uT.value = tReloj;
        /* el vídeo manda: el reloj del viaje es el suyo. Si no arranca en 12 s se prueba la copia siguiente; sin ninguna, cielo de reserva y reloj propio */
        let corre = false;
        if (!pausa && !acabado) { if (sinVideo) { tt += dt; corre = true; }
          else if (videoOK && vid.readyState >= 2) { const tv = vid.currentTime - CFG.t0; if (vid.paused) vid.play().catch(() => {}); if (tv > tt - .5) { corre = tv !== tUlt; tt = Math.max(0, tv); } else { try { vid.currentTime = CFG.t0 + tt; } catch (e) {} } if (tv === tUlt) { tAtasco += dt; if (tAtasco > 10) { tAtasco = 0; fuente(iF + 1); } } else tAtasco = 0; tUlt = tv; }
          else { if (vid.paused && vid.readyState >= 1) vid.play().catch(() => {}); if (performance.now() - tArr > 12000) fuente(iF + 1); } }
        if (tt >= DUR && !acabado) { tt = DUR; acabado = true; pausa = true; vid.pause(); musica('outro'); ctrl.dispatchEvent(new Event('ended')); }
        uCielo.uMix.value += ((videoOK && !sinVideo ? 1 : 0) - uCielo.uMix.value) * Math.min(1, dt * 2.5);
        uCielo.uVelo.value = Math.max(1 - ss(0, 2.5, tt) * (sinVideo || videoOK ? 1 : 0), ss(DUR - 3, DUR - .3, tt)) * (videoOK || sinVideo ? 1 : .0) ;
        if (sinVideo) { const s = tt * .5, n = PISTA ? PISTA.rumbo.length : 0; if (n) { /* sin vídeo: vuelo recto y nivelado */ est.alabeo = 0; est.rumbo = 0; est.x = 0; est.z = -tt * CFG.vel; } } else pista(CFG.t0 + tt);
        A.rotation.y = yaw;
        /* marcos */
        qz.setFromAxisAngle(ejeZ, est.alabeo); qy.setFromAxisAngle(ejeY, est.rumbo); NIVEL.quaternion.copy(qz); LEJOS.quaternion.copy(qz).multiply(qy);
        MUNDO.matrix.makeRotationFromQuaternion(LEJOS.quaternion).multiply(mt.makeTranslation(-est.x, 0, -est.z)); MUNDO.matrixWorldNeedsUpdate = true;
        const enAire = ss(11, 17, tt), vivo = corre ? 1 : 0;
        /* globos */
        if (PISTA && tt > sigGlobo && tt < DUR - 16) { if (!GLOBOS.some(o => o.vivo)) { sueltaGlobo(170); sueltaGlobo(290); } sueltaGlobo(); sigGlobo = tt + 5 + rnd() * 3; }
        GLOBOS.forEach(o => { if (!o.vivo) return; const g = o.g, e = tt - o.nace; g.scale.setScalar(o.s * ss(0, 3, e)); g.position.y = o.y0 + Math.sin(tReloj * .5 + o.f) * 1.4; g.rotation.y += dt * .05; g.userData.llama.scale.set(1, .6 + .5 * Math.abs(Math.sin(tReloj * 9 + o.f)) * (Math.sin(tReloj * .7 + o.f) > .2 ? 1 : .15), 1);
          v3.set(g.position.x - est.x, 0, g.position.z - est.z); const del = v3.x * Math.sin(est.rumbo) - v3.z * Math.cos(est.rumbo), dist = v3.length();
          if (o.cerca && !o.avis && dist < 170) { o.avis = true; if (MV) MV.gesto('senala'); if (SN) SN.campana(880, -.5); }
          if ((del < -160 && dist > 200) || dist > 1100 || e > 80) { o.vivo = false; g.visible = false; } });
        /* racimos */
        if (PISTA && iRac < T_RACIMOS.length && tt > T_RACIMOS[iRac]) { iRac++; RACIMOS.forEach((o, k) => { const h = rumboEn(tt + 4), d = 150 + k * 55, lat = -(26 + k * 13); o.g.position.set(est.x + Math.sin(h) * d + Math.cos(h) * lat, -42 - k * 9, est.z - Math.cos(h) * d + Math.sin(h) * lat); o.vivo = true; o.g.visible = true; o.nace = tt; o.g.rotation.y = k; }); if (MV) MV.gesto('sorpresa'); }
        RACIMOS.forEach((o, k) => { if (!o.vivo) return; if (corre) o.g.position.y += dt * (3.1 + k * .35); o.g.rotation.y += dt * .25; o.g.rotation.z = Math.sin(tReloj * .9 + k) * .06; if (tt - o.nace > 26) { o.vivo = false; o.g.visible = false; } });
        /* pájaros */
        { let k = 0; VENTANAS_PAJ.forEach(v => { k = Math.max(k, ss(v[0], v[0] + 7, tt) * (1 - ss(v[1] - 6, v[1], tt))); }); const dentro = enVentana(VENTANAS_PAJ, tt); BAND.visible = dentro && tt > 12;
          if (BAND.visible) { const sale = VENTANAS_PAJ.find(v => tt >= v[0] && tt < v[1]), u = sale ? ss(sale[1] - 6, sale[1], tt) : 0, ent = sale ? 1 - ss(sale[0], sale[0] + 7, tt) : 0;
            BAND.position.set(-8.5 - u * 14 + Math.sin(tReloj * .23) * .7, -.7 + u * 5 - ent * 3 + Math.sin(tReloj * .31) * .35, -7.5 + ent * 26 - u * 30 + Math.sin(tReloj * .17) * 1.1); BAND.rotation.y = .1 + u * .5; BAND.rotation.z = -u * .25;
            PAJ.forEach((p, i) => { const d = p.userData, w = tReloj * d.v + d.f, b = d.base; p.position.set(b.x + Math.sin(tReloj * .6 + d.f) * .15, b.y + Math.sin(w) * -.06 + Math.sin(tReloj * .8 + d.f * 2) * .12, b.z + Math.cos(tReloj * .5 + d.f) * .15); p.rotation.z = Math.sin(tReloj * .7 + d.f) * .08;
              d.alas.forEach(a => { a.h.rotation.z = a.s * (Math.sin(w) * .62 + .1); a.co.rotation.z = a.s * (Math.sin(w - 1.0) * .5 - .05); }); });
            if (SN && corre && Math.random() < dt * 1.1) SN.trino(-.7 + Math.random() * .4); } }
        /* arcoíris */
        if (tt >= T_ARCO[0] && tt < T_ARCO[1]) { if (!arcoPuesto) { arcoPuesto = true; const h = est.rumbo + (-52 + 35) * RAD; arco.position.set(Math.sin(h) * 700, -520, -Math.cos(h) * 700); arco.rotation.y = -h; arco.visible = true; if (MV) MV.gesto('emocion'); if (SN) [660, 784, 988].forEach((f, i) => setTimeout(() => SN && SN.campana(f, -.3), i * 260)); }
          arco.material.uniforms.uA.value = ss(T_ARCO[0], T_ARCO[0] + 6, tt) * (1 - ss(T_ARCO[1] - 7, T_ARCO[1], tt)); } else if (arco.visible) { arco.visible = false; arcoPuesto = false; }
        /* pompas */
        if (corre && enVentana(VENTANAS_POM, tt) && (tPom -= dt) < 0) { tPom = .09 + Math.random() * .12; const p = POM.find(x => x.v <= 0); if (p) { p.v = 1; p.t = 0; p.d = 5 + Math.random() * 4; p.r = .028 + Math.random() * .055; p.p.copy(POD.userData.boca).add(POD.position); p.w.set((Math.random() - .5) * .9 + .25, .35 + Math.random() * .7, .9 + Math.random() * 1.3); if (SN && Math.random() < .3) SN.pompa(-.4); } }
        let nP = 0; POM.forEach((p, i) => { if (p.v > 0) { if (corre) { p.t += dt; p.w.x += (Math.sin(tReloj * 1.7 + i) * .25 - p.w.x * .1) * dt; p.w.y += (.12 + Math.sin(tReloj * 1.3 + i * 2.1) * .3 - p.w.y * .5) * dt; p.w.z += (.55 - p.w.z) * dt * .5; p.p.addScaledVector(p.w, dt); if (p.t > p.d) p.v = 0; }
            const s = p.r * Math.min(1, p.t * 3 + .15) * (1 + .06 * Math.sin(tReloj * 7 + i)) * (p.t > p.d - .12 ? 1.5 : 1); o3.position.copy(p.p); o3.scale.setScalar(s); } else o3.scale.setScalar(0); o3.updateMatrix(); pomI.setMatrixAt(i, o3.matrix); nP++; }); pomI.instanceMatrix.needsUpdate = true;
        /* cabina: la hélice gira y todo tiembla un poco al rodar por la playa */
        POD.userData.hel.rotation.z -= dt * (4 + enAire * 14) * vivo; const rod = (1 - enAire) * ss(3, 6, tt) * vivo; POD.position.y = Math.sin(tReloj * 31) * .004 * rod + Math.sin(tReloj * 1.1) * .004 * enAire; POD.rotation.z = Math.sin(tReloj * .7) * .006 * enAire;
        /* Mevi */
        if (MV) { MV.avanza(dt); MV.piv.position.y = -1.1 + POD.position.y; if (corre && (cuenta -= dt) < 0) { cuenta = 6.5 + Math.random() * 3; const fase = tt < 10 ? ['saluda', 'emocion'] : tt > DUR - 12 ? ['saluda', 'aplaude', 'feliz'] : ['feliz', 'mira', 'senala', 'rie', 'emocion', 'aplaude', 'contenta', 'asiente']; MV.gesto(fase[Math.floor(Math.random() * fase.length)]); MV.gira(Math.random() < .4 ? 1.75 : 2.6); } }
        /* sonido y música */
        if (SN) { SN.viento(enAire * .055 * vivo + .004); SN.motor((.016 + .012 * (1 - enAire)) * (vivo ? 1 : .4), .8 + .25 * ss(2, 12, tt)); try { if (typeof menuAud !== 'undefined' && volMus === null && !CFG.musica.durante) { /* la radio sigue, un poco más baja */ } } catch (e) {} }
        if (corre) musica(tt > DUR - 14 && CFG.musica.outro ? 'outro' : tt < 1 ? 'intro' : musFase || 'intro'); },
      recentra(a) { yaw = a; },
      quita() { fin = true; try { vid.pause(); vid.removeAttribute('src'); vid.load(); } catch (e) {} if (MV) MV.quita(); if (SN) SN.para(); SN = null; if (mus) { try { mus.pause(); } catch (e) {} mus = null; }
        try { if (volMus !== null && typeof menuAud !== 'undefined') menuAud.volume = volMus; } catch (e) {}
        S.remove(A); S.background = fondoAntes || null; S.environment = envAntes || null; const ya = new Set(); A.traverse(o => { if (o.geometry && !ya.has(o.geometry)) { ya.add(o.geometry); o.geometry.dispose(); } if (o.material) [].concat(o.material).forEach(m => { if (!ya.has(m)) { ya.add(m); m.dispose(); } }); }); tira.forEach(x => { try { x.dispose(); } catch (e) {} }); } };
    M.avanza(0, null); return M; }

  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => id === 'mevisky' ? monta(S, op) : montaAntes(id, S, op);
  ORMUNDOS.lista.push({ id: 'mevisky', titulo: 'MEVI SKY', sub: 'Vuelo tranquilo con Mevi: globos, pájaros y arcoíris', poster: poster() });
  ORMUNDOS.mevisky = { monta, CFG };
})();
