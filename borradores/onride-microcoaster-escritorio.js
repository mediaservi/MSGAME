/* OnRide · MICROCOASTER · zona ESCRITORIO (escala mota de polvo, ×1000: 1 mm de verdad = 1 m del mundo; gravedad de luna).
   Sales de un portal muy alto y caes flotando sobre el teclado (una ciudad de teclas que se pulsan solas), bajas al escritorio,
   cruzas por dentro de un libro abierto en tienda de campaña (que se cierra de golpe a tu espalda), la grapadora te dispara una grapa
   por encima, pasas entre lápices y notas adhesivas y saltas desde el borde de la mesa (750 m de caída) al portal de vuelta.
   ORMUNDOS.microcoaster.rutas.escritorio y ORMUNDOS.microcoaster.zonas.escritorio(ctx) → { avanza, reinicia, quita, obstaculos, escala, pasa } */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.microcoaster) return;
  const MC = ORMUNDOS.microcoaster, TAU = Math.PI * 2, E = MC.CFG.mesa;
  const MESA = { x0: -520, x1: 720, z0: -420, z1: 305, grueso: 25 }, SUELO = -750, SOL = [-.72, .48, .5];   /* sol de media tarde, bajo: sombras largas de lápices y monedas */
  const TEC = { x0: -158, x1: 158, z0: -146, z1: -20, base: 12, tecla: 8 };   /* el teclado: 16 × 6 teclas de 17 m */
  const LIB = { x: 190, z0: 30, z1: 210, ancho: 110, ang: .7 };             /* el libro abierto boca abajo */
  const GRA = { x: 44, z0: 88, z1: 228 };                                    /* la grapadora, con la boca hacia la vía */
  const RUTA = [
    [-110, 80, -64], [-92, 74, -64], [-74, 60, -64], [-58, 44, -64], [-44, 33, -64],      /* del portal, flotando, al teclado */
    [-24, 31, -64], [6, 31, -66], [36, 31, -62], [66, 31, -64], [96, 31, -66], [120, 30.5, -64],   /* por encima de las teclas */
    [138, 28, -60], [154, 21, -52], [167, 10, -36], [177, E, -14], [185, E, 10],          /* bajada al escritorio */
    [190, E, 40], [190, E, 80], [190, E, 120], [190, E, 160], [188, E, 200],              /* por dentro del libro */
    [178, E, 228], [156, E, 246], [126, E, 254], [94, E, 252], [62, E, 248],              /* curva: la grapadora a la derecha */
    [30, E, 248], [0, E, 251], [-28, E, 258], [-48, E, 272], [-58, 2, 286], [-62, 6, 297], [-63, 9.5, 304]];   /* notas, lápiz y la rampa del borde */
  const SALTO = [[-63.4, 12, 314], [-63.8, 13.2, 326], [-64.2, 11.6, 338], [-64.6, 6, 350], [-65, -4, 362], [-65.4, -20, 373], [-65.8, -40, 383], [-66.2, -64, 392], [-66.6, -90, 400]];
  MC.rutas.escritorio = { zona: 'escritorio', ruta: RUTA, salto: SALTO, pos: [-6000, 0, 0],
    op: { energia: true, g: .35, v0: 10, vmin: 15, vmax: p => p.y - MC.CFG.ojo < 3 ? 18 : 22, roz: .01, portalY: -60, asoma: .45, esperaBorde: .9,
      suelo: (x, y, z) => (x > TEC.x0 && x < TEC.x1 && z > TEC.z0 && z < TEC.z1) ? TEC.base + TEC.tecla : 0 } };

  MC.zonas.escritorio = function (X) {
    const { T, K, W, R, std, tira, lienzo, normales, fbm, vn, semilla, ss, cl, mz, CFG, S } = X;
    const rnd = semilla(1000), o3 = new T.Object3D(), V3 = (x, y, z) => new T.Vector3(x, y, z), solV = V3(SOL[0], SOL[1], SOL[2]).normalize();
    const Z = { obstaculos: [], escala: 1000 }; let fin = false;
    const NIEBLA = 0xb9a68d; S.background = K(NIEBLA); S.fog = new T.Fog(K(NIEBLA), 280, 1900);   /* luz de ventana y aire con motas; la habitación, desenfocada como en una foto macro */
    const sCerca = (x, z) => { let m = 1e18, b = 0; for (let i = 0; i < R.iBorde; i++) { const d = (R.P[i].x - x) ** 2 + (R.P[i].z - z) ** 2; if (d < m) { m = d; b = i; } } return b * R.ds; };
    const malla = (g, m, x, y, z, padre) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; (padre || W).add(o); return o; };
    const caja = (w, h, d, m, x, y, z, padre) => malla(new T.BoxGeometry(w, h, d), m, x, y, z, padre);
    const halo = lienzo(T, 64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, tira);
    const texto = (w, h, fondo, f) => lienzo(T, w, h, (x) => { x.fillStyle = fondo; x.fillRect(0, 0, w, h); f(x, w, h); }, tira);

    /* --- luz: ventana a la izquierda (sol blanco) y el cielo frío de la habitación --- */
    W.add(new T.HemisphereLight(K(0xdfe2ff), K(0x6b5a4a), X.env ? .24 : .72));
    const sol = new T.DirectionalLight(K(0xffd6a2), 1.85); sol.position.copy(solV).multiplyScalar(300); W.add(sol, sol.target);
    if (X.sombras) { sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const c = sol.shadow.camera; c.left = c.bottom = -70; c.right = c.top = 70; c.near = 1; c.far = 700; sol.shadow.bias = -.0006; sol.shadow.normalBias = .05; sol.shadow.radius = 3; }

    const tubo = (a, b, r, m, padre) => { const d = b.clone().sub(a), o = malla(new T.CylinderGeometry(r, r, d.length(), 16), m, 0, 0, 0, padre); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return o; };
    const brillo = (c, tam, x, y, z, padre) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: halo, color: K(c), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); sp.scale.setScalar(tam); sp.position.set(x, y, z); (padre || W).add(sp); return sp; };

    /* --- la habitación alrededor, desenfocada (bokeh): ventana con luz a la izquierda, estantería, planta y lucecitas; cúpula a 1,5 km (cabe en el plano lejano de 2 km) --- */
    { const fondo = lienzo(T, 2048, 1024, (x, w, h) => {
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#83786c'); g.addColorStop(.32, '#ab9c89'); g.addColorStop(.5, '#bba98f'); g.addColorStop(.56, '#9c8a76'); g.addColorStop(1, '#4f453c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        const rect = (u0, u1, v0, v1, col) => { c.fillStyle = col; c.fillRect(u0 * w, v0 * h, (u1 - u0) * w, (v1 - v0) * h); };
        /* la ventana (hacia el sol) con su resplandor y cortina */
        const gw = c.createRadialGradient(.09 * w, .36 * h, 10, .09 * w, .36 * h, .2 * w); gw.addColorStop(0, 'rgba(255,252,240,.95)'); gw.addColorStop(1, 'rgba(255,248,230,0)'); c.fillStyle = gw; c.fillRect(0, 0, .35 * w, h); c.fillStyle = gw; c.save(); c.translate(w, 0); c.fillRect(-.12 * w, 0, .12 * w, h); c.restore();
        rect(.02, .16, .18, .5, '#f4fbff'); rect(.03, .085, .2, .48, '#cfe6fb'); rect(.095, .15, .2, .48, '#d8ecfc'); rect(.03, .15, .33, .345, '#fffef8'); rect(.0, .02, .14, .56, '#e9d9c2'); rect(.16, .19, .14, .56, '#e2cfb6');
        /* planta en el alféizar */
        for (let i = 0; i < 26; i++) { c.fillStyle = ['#4f7f3c', '#6a9a48', '#3e6a33'][i % 3]; c.beginPath(); c.ellipse((.21 + rnd() * .06) * w, (.4 + rnd() * .1) * h, 18 + rnd() * 26, 10 + rnd() * 14, rnd() * 3, 0, TAU); c.fill(); } rect(.215, .265, .49, .55, '#b0653f');
        /* cuadro y póster */
        rect(.33, .38, .27, .36, '#8a7258'); rect(.334, .376, .28, .35, '#a9c3cc'); rect(.334, .376, .32, .35, '#97a77c'); rect(.43, .455, .25, .37, '#c99a86');
        /* estantería con lomos de libros de colores */
        rect(.58, .7, .2, .6, '#6e5644'); for (const v of [.27, .37, .47, .57]) { let u = .585; while (u < .695) { const a = .006 + rnd() * .008; rect(u, v - .06 - rnd() * .02, u + a, v, ['#a5574c', '#5f84a0', '#c9ad62', '#6f9470', '#8a7096', '#e4ddd2', '#c08458', '#55606c'][(rnd() * 8) | 0]); u += a + .001; } rect(.58, v, .7, v + .008, '#4a3424'); }
        /* puerta */ rect(.84, .92, .16, .58, '#bba48a'); rect(.905, .915, .36, .38, '#d8c27a');
        c.globalAlpha = .55; rect(0, .52, 1, .58, '#6d5a49'); c.globalAlpha = 1;   /* el borde de la mesa del fondo */
        c.globalAlpha = .22; c.fillStyle = '#b8a68e'; c.fillRect(0, 0, w, .56 * h); c.globalAlpha = 1;   /* el aire entre la mesa y la pared lava los colores */
        x.filter = 'blur(34px)'; x.drawImage(cv, 0, 0); x.filter = 'none';
        /* bokeh: discos de luz de borde nítido (como los de un objetivo macro), cálidos junto a la guirnalda y blancos en la ventana */
        const disco = (u, v, r, col, a) => { const gg = x.createRadialGradient(u * w, v * h, 0, u * w, v * h, r); gg.addColorStop(0, col.replace('A', a * .7)); gg.addColorStop(.85, col.replace('A', a)); gg.addColorStop(1, col.replace('A', 0)); x.fillStyle = gg; x.beginPath(); x.arc(u * w, v * h, r, 0, TAU); x.fill(); };
        for (let i = 0; i < 46; i++) { const u = .26 + i / 46 * .62, v = .2 + Math.sin(i * .9) * .015 + Math.pow((i % 12) / 12 - .5, 2) * .12; disco(u, v, 12 + rnd() * 16, ['rgba(255,196,110,A)', 'rgba(255,170,90,A)', 'rgba(255,226,160,A)'][i % 3], .55 + rnd() * .3); }
        for (let i = 0; i < 30; i++) disco(.01 + rnd() * .2, .16 + rnd() * .36, 10 + rnd() * 30, 'rgba(255,255,250,A)', .25 + rnd() * .3);
        for (let i = 0; i < 24; i++) disco(rnd(), .1 + rnd() * .45, 8 + rnd() * 20, ['rgba(255,230,200,A)', 'rgba(200,225,255,A)'][i % 2], .12 + rnd() * .15);
      }, tira);
      const cu = new T.Mesh(new T.SphereGeometry(1500, 64, 32), new T.MeshBasicMaterial({ map: fondo, side: T.BackSide, fog: false })); cu.position.set(40, 0, 150); cu.renderOrder = -1; W.add(cu); }

    /* --- el flexo: brazo articulado gigante que ilumina la bajada del teclado (charco de luz cálida) --- */
    { const FLX = new T.Group(), mFl = std({ color: K(0x2a5c8f), roughness: .3, metalness: .4, envMapIntensity: .7 }), mCr = std({ color: K(0xe3e6eb), roughness: .15, metalness: 1, envMapIntensity: 1.2 });
      const P0 = V3(470, 18, -260), P1 = V3(440, 470, -330), P2 = V3(250, 430, -60);
      malla(new T.CylinderGeometry(80, 92, 20, 40), mFl, P0.x, 10, P0.z, FLX); tubo(P0, P1, 9, mFl, FLX); tubo(P1, P2, 8, mFl, FLX);
      [P0, P1].forEach(q => { const e = malla(new T.CylinderGeometry(15, 15, 30, 20), mCr, q.x, q.y, q.z, FLX); e.rotation.x = Math.PI / 2; });
      tubo(V3(P0.x + 18, 60, P0.z), V3(P1.x + 14, P1.y - 120, P1.z), 2.2, mCr, FLX); tubo(V3(P0.x - 18, 60, P0.z), V3(P1.x - 10, P1.y - 120, P1.z), 2.2, mCr, FLX);   /* los muelles */
      const pan = new T.Mesh(new T.CylinderGeometry(26, 88, 110, 40, 1, true), std({ color: K(0x2a5c8f), roughness: .3, metalness: .4, side: T.DoubleSide })); pan.position.set(P2.x, P2.y - 40, P2.z); pan.castShadow = true; FLX.add(pan);
      malla(new T.SphereGeometry(30, 20, 12), mFl, P2.x, P2.y + 12, P2.z, FLX);
      const bom = new T.Mesh(new T.SphereGeometry(30, 20, 12), new T.MeshBasicMaterial({ color: K(0xfff2c8) })); bom.position.set(P2.x, P2.y - 70, P2.z); FLX.add(bom); brillo(0xffd890, 260, P2.x, P2.y - 90, P2.z, FLX);
      const cono = lienzo(T, 32, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,230,170,.5)'); g.addColorStop(1, 'rgba(255,230,170,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, tira);
      const lc = new T.Mesh(new T.CylinderGeometry(80, 230, 330, 48, 1, true), new T.MeshBasicMaterial({ map: cono, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false, opacity: .3 })); lc.position.set(P2.x, P2.y - 95 - 165, P2.z); FLX.add(lc);
      const pool = new T.Mesh(new T.CircleGeometry(240, 60), new T.MeshBasicMaterial({ map: halo, color: K(0xffc070), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .38 })); pool.rotation.x = -Math.PI / 2; pool.position.set(P2.x, .08, P2.z); FLX.add(pool);
      const sp = new T.SpotLight(K(0xffd59a), 1.3, 900, .62, .7, 1); sp.position.set(P2.x, P2.y - 80, P2.z); sp.target.position.set(P2.x, 0, P2.z); FLX.add(sp, sp.target);
      W.add(FLX); }

    /* --- la mesa: laminado de roble claro (veta de 1 mm = 1 m), canto y el suelo de la habitación muy abajo --- */
    const LAM = lienzo(T, 1024, 1024, (x, w, h) => { const im = x.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i / w, v = j / h, g = fbm(u * 2, v * 22, 31, 3), ve = Math.pow(Math.sin((v * 60 + g * 9) * TAU) * .5 + .5, 8), k = (j * w + i) * 4, m = .9 + g * .16 - ve * .24 + (vn(i * .7, j * .05, 5) - .5) * .08;
        d[k] = 190 * m; d[k + 1] = 140 * m; d[k + 2] = 96 * m; d[k + 3] = 255; } x.putImageData(im, 0, 0); }, tira);
    LAM.wrapS = LAM.wrapT = T.RepeatWrapping; LAM.repeat.set((MESA.x1 - MESA.x0) / 140, (MESA.z1 - MESA.z0) / 140);
    { const top = new T.Mesh(new T.BoxGeometry(MESA.x1 - MESA.x0, MESA.grueso, MESA.z1 - MESA.z0), [std({ color: K(0xa8784c), roughness: .6 }), std({ color: K(0xa8784c), roughness: .6 }), std({ map: LAM, roughness: .38, envMapIntensity: .6 }), std({ color: K(0x6a4a30) }), std({ color: K(0xb8865a), roughness: .55 }), std({ color: K(0xa8784c), roughness: .6 })]);
      top.position.set((MESA.x0 + MESA.x1) / 2, -MESA.grueso / 2, (MESA.z0 + MESA.z1) / 2); top.receiveShadow = true; W.add(top);
      const ft = lienzo(T, 256, 256, (x, w, h) => { x.fillStyle = '#7b6a5c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)'; x.fillRect(rnd() * w, rnd() * h, 2, 2); } }, tira); ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(30, 30);
      const sue = new T.Mesh(new T.PlaneGeometry(9000, 9000), std({ map: ft, roughness: 1, envMapIntensity: .05 })); sue.rotation.x = -Math.PI / 2; sue.position.y = SUELO; W.add(sue);
      const mPata = std({ color: K(0xcfd3d9), roughness: .3, metalness: .85, envMapIntensity: .8 }); [[-480, -380], [680, -380], [-480, 270], [680, 270]].forEach(q => caja(40, -SUELO - MESA.grueso, 40, mPata, q[0], (SUELO - MESA.grueso) / 2, q[1])); }
    /* alfombrilla de fieltro bajo el teclado y un cerco de café */
    { const fe = lienzo(T, 512, 512, (x, w, h) => { x.fillStyle = '#5f6670'; x.fillRect(0, 0, w, h); const im = x.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const m = .88 + rnd() * .2; d[i] *= m; d[i + 1] *= m; d[i + 2] *= m; } x.putImageData(im, 0, 0); x.strokeStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 900; i++) { const a = rnd() * TAU, px = rnd() * w, py = rnd() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 9, py + Math.sin(a) * 9); x.stroke(); } }, tira);
      fe.wrapS = fe.wrapT = T.RepeatWrapping; fe.repeat.set(5, 3); const g = new T.BoxGeometry(360, 2, 230); const m = malla(g, std({ map: fe, roughness: .95, envMapIntensity: .05 }), -10, 1, -80); m.castShadow = false;
      const cerco = new T.Mesh(new T.RingGeometry(36, 41, 64), new T.MeshBasicMaterial({ color: K(0x8a5a2e), transparent: true, opacity: .32, depthWrite: false })); cerco.rotation.x = -Math.PI / 2; cerco.position.set(110, .06, 150); W.add(cerco); }

    /* --- el teclado: una ciudad de teclas (cada tecla 17 m, con su letra), sobre una base de aluminio; se pulsan solas --- */
    const FILAS = [['ESC', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'IMPR', 'INS', 'SUPR'],
      ['º', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', "'", '¡', 'BORRA', 'BORRA', 'INICIO'],
      ['TAB', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '`', '+', 'INTRO', 'INTRO', 'RE PÁG'],
      ['BLOQ', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ', '´', 'Ç', 'INTRO', 'INTRO', 'AV PÁG'],
      ['MAYÚS', '<', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '-', 'MAYÚS', 'MAYÚS', '↑', 'FIN'],
      ['CTRL', 'FN', '◆', 'ALT', ' ', ' ', ' ', ' ', ' ', ' ', 'ALT GR', '≡', 'CTRL', '←', '↓', '→']];
    const ETQ = [...new Set(FILAS.flat())].concat(['_lado']), celda = l => ETQ.indexOf(l), NC = 8;
    const ATL = lienzo(T, 1024, 1024, (x, w, h) => { const c = w / NC; ETQ.forEach((l, i) => { const cx = (i % NC) * c, cy = Math.floor(i / NC) * c, esp = l === 'ESC' ? '#ff8a3a' : /INTRO/.test(l) ? '#5b8def' : l.length > 2 || l === '◆' || l === '≡' ? '#cfd0cc' : '#f2f1ec';
      x.fillStyle = l === '_lado' ? '#a9aaa6' : esp; x.fillRect(cx, cy, c, c); if (l === '_lado') return; x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(cx, cy + c - 10, c, 10); x.fillRect(cx + c - 8, cy, 8, c);
      x.fillStyle = l === 'ESC' || /INTRO/.test(l) ? '#ffffff' : '#2a2b30'; x.font = (l.length > 3 ? '700 22px' : l.length > 1 ? '700 32px' : '700 62px') + ' Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(l, cx + c / 2, cy + c / 2 + 2); }); }, tira);
    const TECLAS = []; let gTec; { const pos = [], nor = [], uv = [], idx = []; const base = new T.BoxGeometry(1, 1, 1);
      const pon = (x, z, w, l) => { const k0 = pos.length / 3, ci = celda(l), cs = celda('_lado'), cell = (i, u, v) => [((i % NC) + .06 + u * .88) / NC, 1 - (Math.floor(i / NC) + .06 + (1 - v) * .88) / NC];
        const bp = base.attributes.position, bn = base.attributes.normal, bu = base.attributes.uv; for (let i = 0; i < bp.count; i++) { const top = i >= 8 && i < 12; pos.push(x + bp.getX(i) * w, TEC.base + (bp.getY(i) + .5) * TEC.tecla, z + bp.getZ(i) * 17); nor.push(bn.getX(i), bn.getY(i), bn.getZ(i));
          const q = top ? cell(ci, w > 18 ? bu.getX(i) * .9 + .05 : bu.getX(i), bu.getY(i)) : cell(cs, .5, .5); uv.push(q[0], q[1]); }
        const bi = base.index; for (let i = 0; i < bi.count; i++) idx.push(bi.getX(i) + k0); TECLAS.push({ k0, n: bp.count, l, x, z, p: 0, t: -9 }); };
      FILAS.forEach((fila, r) => { const z = TEC.z0 + 9.5 + 3 + r * 19; let c = 0; while (c < 16) { const l = fila[c]; let n = 1; while (c + n < 16 && fila[c + n] === l && (l === ' ' || l === 'INTRO' || l === 'BORRA' || l === 'MAYÚS')) n++; const w = n * 19 - 2, x = -152 + c * 19 + (n - 1) * 9.5; pon(x, z, w, l); c += n; } });
      gTec = new T.BufferGeometry(); gTec.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gTec.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); gTec.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); gTec.setIndex(idx); gTec.userData.y0 = Float32Array.from(pos.filter((v, i) => i % 3 === 1)); base.dispose();
      const m = malla(gTec, std({ map: ATL, roughness: .45, envMapIntensity: .55 })); m.frustumCulled = false; m.name = 'teclas';
      const marco = malla(new T.BoxGeometry(TEC.x1 - TEC.x0 + 12, TEC.base, TEC.z1 - TEC.z0 + 10), std({ color: K(0x7d8188), roughness: .32, metalness: .8, envMapIntensity: .9 }), 0, TEC.base / 2, (TEC.z0 + TEC.z1) / 2);
      const luz = new T.Mesh(new T.PlaneGeometry(18, 2.2), new T.MeshBasicMaterial({ color: K(0x6cff9a) })); luz.position.set(TEC.x1 - 20, TEC.base + .05, TEC.z0 - 1); luz.rotation.x = -Math.PI / 2; W.add(luz); }
    const teclaEn = l => TECLAS.find(q => q.l === l);
    const PALABRA = ['M', 'E', 'V', 'I'].map(teclaEn);   /* al pasar, el teclado escribe MEVI solo */

    /* --- el libro abierto boca abajo (tienda de campaña): páginas con texto por dentro; a tu espalda se cierra de golpe --- */
    const LIBRO = new T.Group(); LIBRO.position.set(LIB.x, 0, (LIB.z0 + LIB.z1) / 2); W.add(LIBRO); const MIT = [];
    { const L = LIB.z1 - LIB.z0, pag = texto(1024, 1024, '#f7f1e3', (x, w, h) => { x.fillStyle = '#3a3530'; x.font = '26px Georgia, serif'; const frases = ['Érase una vez una hormiga que quiso ver el mundo desde una montaña rusa.', 'El carrito de hojalata subió por la espátula y saltó al vacío.', 'Mevi gritó de alegría: ¡más rápido, más alto, más pequeño!', 'En el taller, el ventilador soplaba como un huracán.', 'Y sobre el escritorio, cada tecla era un edificio.'];
        let y = 60; for (let i = 0; y < h - 40; i++) { x.fillText(frases[i % frases.length], 40, y); y += 40; } x.font = 'italic 22px Georgia, serif'; x.fillText('— 47 —', w / 2 - 40, h - 20); }, tira);
      const borde = texto(64, 512, '#f2ead8', (x, w, h) => { for (let i = 0; i < h; i += 2) { x.fillStyle = i % 4 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.5)'; x.fillRect(0, i, w, 1); } }, tira);
      const tapa = texto(512, 512, '#8d1f2c', (x, w, h) => { x.strokeStyle = '#e0b860'; x.lineWidth = 8; x.strokeRect(30, 30, w - 60, h - 60); x.fillStyle = '#e0b860'; x.font = '900 64px Georgia, serif'; x.textAlign = 'center'; x.fillText('CUENTOS', w / 2, h / 2 - 20); x.font = 'italic 36px Georgia, serif'; x.fillText('de bolsillo', w / 2, h / 2 + 40); }, tira);
      const mTapa = std({ map: tapa, roughness: .55, envMapIntensity: .3 }), mPag = std({ map: pag, roughness: .8, envMapIntensity: .15, side: T.DoubleSide }), mBor = std({ map: borde, roughness: .8 });
      [-1, 1].forEach(sg => { const piv = new T.Group(); piv.userData.sg = sg; LIBRO.add(piv); MIT.push(piv);
        const bloque = new T.Mesh(new T.BoxGeometry(12, LIB.ancho, L), [mBor, mBor, mBor, mBor, mBor, mBor]); bloque.position.set(sg * 6, -LIB.ancho / 2, 0); bloque.castShadow = bloque.receiveShadow = true; piv.add(bloque);
        const cara = new T.Mesh(new T.PlaneGeometry(L, LIB.ancho), mPag); cara.rotation.y = Math.PI / 2; cara.position.set(sg * -.06, -LIB.ancho / 2, 0); cara.receiveShadow = true; piv.add(cara);
        const cub = new T.Mesh(new T.BoxGeometry(2, LIB.ancho + 4, L + 6), mTapa); cub.position.set(sg * 13, -LIB.ancho / 2, 0); cub.castShadow = cub.receiveShadow = true; piv.add(cub); });
      const lomo = new T.Mesh(new T.CylinderGeometry(14, 14, L + 6, 20, 1, true, 0, Math.PI), mTapa); lomo.rotation.x = Math.PI / 2; lomo.rotation.z = Math.PI / 2; lomo.position.y = 2; LIBRO.add(lomo); LIBRO.userData.lomo = lomo; }
    const ponLibro = k => { const a = mz(LIB.ang, 0, k), y = LIB.ancho * Math.cos(a) + 1; MIT.forEach(p => { p.position.y = y; p.rotation.z = -p.userData.sg * a; }); LIBRO.userData.lomo.position.y = y + 2; };   /* k = 0 abierto en tienda, 1 cerrado de pie */
    ponLibro(0);
    const tCierra = R.tDe(sCerca(LIB.x, LIB.z1 + 40));

    /* --- la grapadora: brazo levantado que se cierra de golpe y dispara una grapa por encima de la vía --- */
    const GRAP = new T.Group(), BRAZO = new T.Group(), GRAPA = new T.Group(); GRAP.position.set(GRA.x, 0, GRA.z0); W.add(GRAP);
    { const L = GRA.z1 - GRA.z0, mNegro = std({ color: K(0x23252b), roughness: .35, envMapIntensity: .5 }), mCrom = std({ color: K(0xe3e6eb), roughness: .15, metalness: 1, envMapIntensity: 1.3 }), mRojo = std({ color: K(0xd2262a), roughness: .3, envMapIntensity: .6 });
      caja(40, 10, L, mNegro, 0, 5, L / 2, GRAP); caja(30, 2, 26, mCrom, 0, 10.8, L - 16, GRAP);
      BRAZO.position.set(0, 14, 6); GRAP.add(BRAZO); caja(34, 12, L - 4, mRojo, 0, 4, (L - 4) / 2, BRAZO); caja(30, 6, L - 10, mCrom, 0, -3, (L - 4) / 2, BRAZO);
      const ej = malla(new T.CylinderGeometry(5, 5, 42, 20), mCrom, 0, 0, 0, BRAZO); ej.rotation.z = Math.PI / 2;
      const et = texto(256, 64, '#d2262a', (x, w, h) => { x.fillStyle = '#ffffff'; x.font = '900 40px Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('GRAP!', w / 2, h / 2); }, tira);
      const pl = new T.Mesh(new T.PlaneGeometry(26, 6.5), new T.MeshBasicMaterial({ map: et })); pl.position.set(20.2, 4, L / 2); pl.rotation.y = Math.PI / 2; BRAZO.add(pl);
      [[-5.5, 0], [5.5, 0], [0, 5.4]].forEach((q, i) => caja(i < 2 ? .9 : 12, i < 2 ? 6 : .9, .9, mCrom, q[0], q[1] ? q[1] - 3 : -3, 0, GRAPA)); GRAPA.visible = false; W.add(GRAPA); }
    const sGrapa = sCerca(GRA.x, 248), tGrapa = R.tDe(sGrapa - 30);

    /* --- lápices tumbados, notas adhesivas, taza y la pantalla al fondo --- */
    const lapiz = (x0, x1, z, col, giro) => { const g = new T.Group(), L = Math.abs(x1 - x0), mL = std({ color: K(col), roughness: .4, envMapIntensity: .4 }), mMad = std({ color: K(0xe9c38f), roughness: .8 }), mGraf = std({ color: K(0x3a3b40), roughness: .4, metalness: .4 });
      const c = malla(new T.CylinderGeometry(3.6, 3.6, L - 24, 6), mL, 0, 0, 0, g); c.rotation.z = Math.PI / 2; const pu = malla(new T.CylinderGeometry(0, 3.5, 20, 6), mMad, -(L - 24) / 2 - 10, 0, 0, g); pu.rotation.z = -Math.PI / 2; const gr = malla(new T.CylinderGeometry(0, 1.2, 6.8, 12), mGraf, -(L - 24) / 2 - 16.6, 0, 0, g); gr.rotation.z = -Math.PI / 2;
      const vi = malla(new T.CylinderGeometry(3.7, 3.7, 6, 16), std({ color: K(0xd0d3d8), roughness: .25, metalness: .9, envMapIntensity: 1 }), (L - 24) / 2 + 3, 0, 0, g); vi.rotation.z = Math.PI / 2; const go = malla(new T.CylinderGeometry(3.5, 3.5, 5, 16), std({ color: K(0xf08fa0), roughness: .7 }), (L - 24) / 2 + 8.5, 0, 0, g); go.rotation.z = Math.PI / 2;
      g.position.set((x0 + x1) / 2, 3.6, z); g.rotation.y = giro || 0; if (x1 > x0) g.rotation.y += Math.PI; W.add(g); return g; };
    lapiz(200, 25, 280, 0xf5c21b); lapiz(330, 160, 120, 0x2d7fd6, Math.PI / 2 - .2); lapiz(-230, -60, 160, 0xe0402e, .25);
    /* monedas (23 m de diámetro: la de un euro) y clips de 34 m: dan la escala al pasar */
    { const mOro = std({ color: K(0xc9a24a), roughness: .42, metalness: 1, envMapIntensity: .9 }), mPla = std({ color: K(0xbfc3c8), roughness: .38, metalness: 1, envMapIntensity: .9 });
      const moneda = (x, y, z, rx, rz) => { const g = new T.Group(); malla(new T.CylinderGeometry(11.6, 11.6, 2.3, 48), mOro, 0, 0, 0, g); malla(new T.CylinderGeometry(8.2, 8.2, 2.5, 40), mPla, 0, 0, 0, g); g.position.set(x, y, z); g.rotation.set(rx || 0, 0, rz || 0); W.add(g); return g; };
      [0, 1, 2, 3, 4].forEach(i => moneda(-6 + i * .4, 1.15 + i * 2.3, 214 + i * .3, 0, 0)); moneda(16, 1.15, 222); moneda(100, 1.15, 228); moneda(-78, 1.15, 236);
      const clip = (x, z, ry, col) => { const P = [], arco = (cx, cy, r, a0, a1) => { for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; P.push(V3(cx + Math.cos(a) * r, 0, cy + Math.sin(a) * r)); } };
        P.push(V3(-2, 0, 10)); arco(0, -14, 2, Math.PI, TAU); P.push(V3(2, 0, 14)); arco(-.5, 16, 2.5, 0, Math.PI); arco(0, -18, 3, Math.PI, TAU); P.push(V3(3, 0, 8));
        const cur = new T.CatmullRomCurve3(P, false, 'centripetal'); const m = malla(new T.TubeGeometry(cur, 160, .55, 8), col ? std({ color: K(col), roughness: .35, envMapIntensity: .5 }) : mPla, x, .55, z); m.rotation.y = ry; return m; };
      clip(60, 225, .4); clip(-40, 280, -1.1, 0xe0402e); clip(230, 120, 2.2, 0x2d7fd6); clip(-232, 20, .9); clip(262, -150, -.3, 0x3fb36a); }
    /* una hoja de libreta bajo la recta de las notas (la vía pasa por encima de la letra), una regla transparente, un rollo de celo y chinchetas */
    { const hoja = texto(1024, 1448, '#d6cdb8', (x, w, h) => { x.strokeStyle = 'rgba(60,100,190,.6)'; x.lineWidth = 5; for (let y = 150; y < h; y += 92) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
        x.strokeStyle = 'rgba(210,60,60,.7)'; x.lineWidth = 6; x.beginPath(); x.moveTo(120, 0); x.lineTo(120, h); x.stroke(); x.fillStyle = '#1d2f66'; x.font = 'italic 700 66px "Comic Sans MS", "Segoe Print", cursive';
        ['Querida Mevi:', 'he encogido tanto', 'que una mota de polvo', 'es una montaña.', 'El teclado es una ciudad', 'y la grapadora,', 'un dragón. ¡Agárrate!', '', '        — M.'].forEach((l, i) => x.fillText(l, 145, 232 + i * 138)); }, tira);
      const m = new T.Mesh(new T.PlaneGeometry(210, 297), std({ map: hoja, roughness: .85, envMapIntensity: .2 })); m.rotation.set(-Math.PI / 2, 0, Math.PI / 2 + .06); m.position.set(40, .1, 196); m.receiveShadow = true; W.add(m);
      const reg = texto(1024, 128, 'rgba(0,0,0,0)', (x, w, h) => { x.fillStyle = 'rgba(160,215,255,.55)'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d3550'; x.font = '700 22px Arial, sans-serif'; x.textAlign = 'center';
        for (let i = 0; i <= 300; i++) { const px = 12 + i * (w - 24) / 300, l = i % 10 === 0 ? 46 : i % 5 === 0 ? 32 : 20; x.fillRect(px - 1, 0, 2, l); if (i % 10 === 0) x.fillText(String(i / 10), px, 74); } }, tira);
      const rg = malla(new T.BoxGeometry(310, 2.2, 34), [std({ color: K(0xa8d8ff), transparent: true, opacity: .5, roughness: .1 }), std({ color: K(0xa8d8ff), transparent: true, opacity: .5, roughness: .1 }), std({ map: reg, transparent: true, roughness: .08, envMapIntensity: 1 }), std({ color: K(0xa8d8ff), transparent: true, opacity: .4 }), std({ color: K(0xa8d8ff), transparent: true, opacity: .5 }), std({ color: K(0xa8d8ff), transparent: true, opacity: .5 })], -175, 1.1, 196); rg.rotation.y = .05; rg.castShadow = false;
      const mAmb = std({ color: K(0xf2b544), transparent: true, opacity: .72, roughness: .15, envMapIntensity: 1, side: T.DoubleSide }), mCar = std({ color: K(0xc9a36e), roughness: .9, side: T.DoubleSide });
      const cel = new T.Group(); malla(new T.CylinderGeometry(38, 38, 19, 48, 1, true), mAmb, 0, 9.5, 0, cel); malla(new T.CylinderGeometry(27, 27, 19.4, 40, 1, true), mCar, 0, 9.5, 0, cel); const tapa = new T.Mesh(new T.RingGeometry(27, 38, 48), mAmb); tapa.rotation.x = -Math.PI / 2; tapa.position.y = 19; cel.add(tapa);
      cel.position.set(330, 0, 200); W.add(cel);
      const chin = (x, z, ry, col) => { const g = new T.Group(), mc = std({ color: K(col), roughness: .3, envMapIntensity: .6 }); malla(new T.CylinderGeometry(5, 5, 2.4, 24), mc, 0, 0, 0, g); malla(new T.CylinderGeometry(2.6, 3.4, 6, 18), mc, 0, 4, 0, g); malla(new T.CylinderGeometry(4.4, 4.4, 2, 24), mc, 0, 7.6, 0, g);
        const ag = malla(new T.CylinderGeometry(.45, .05, 9, 8), std({ color: K(0xd5d8dc), roughness: .2, metalness: 1 }), 0, -5.6, 0, g); g.rotation.set(0, ry, Math.PI / 2 - .12); g.position.set(x, 5, z); W.add(g); };
      chin(-20, 228, .4, 0xe8322e); chin(100, 297, 2.1, 0x2fa0e0); chin(-90, 300, 1.2, 0xffc23a); chin(240, 236, -.7, 0x4fc05a); }
    /* vade de piel verde bajo la grapadora y las notas, cubilete de lápices y una goma de borrar grande */
    { const va = texto(1024, 512, '#2f5a40', (x, w, h) => { const im = x.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const m = .9 + rnd() * .16; d[i] *= m; d[i + 1] *= m; d[i + 2] *= m; } x.putImageData(im, 0, 0);
        x.strokeStyle = '#6b3f22'; x.lineWidth = 44; x.strokeRect(22, 22, w - 44, h - 44); x.setLineDash([10, 9]); x.strokeStyle = 'rgba(240,220,170,.7)'; x.lineWidth = 3; x.strokeRect(52, 52, w - 104, h - 104); }, tira);
      const v = malla(new T.BoxGeometry(540, .06, 240), std({ map: va, roughness: .65, envMapIntensity: .3 }), 60, .03, 180); v.castShadow = false;
      const cub = new T.Group(); malla(new T.CylinderGeometry(40, 37, 100, 40, 1, true), std({ color: K(0x2f6fb0), roughness: .35, metalness: .3, side: T.DoubleSide, envMapIntensity: .7 }), 0, 50, 0, cub); malla(new T.CylinderGeometry(37, 37, 3, 40), std({ color: K(0x24507e) }), 0, 1.5, 0, cub);
      [[0xf5c21b, 9, 6, .12], [0xe0402e, -12, 10, -.1], [0x3fb36a, 4, -14, .18], [0x8a5ad8, -16, -8, -.2], [0xff8a2a, 18, -6, .08]].forEach(q => { const lp = new T.Group(), mL = std({ color: K(q[0]), roughness: .4 }); malla(new T.CylinderGeometry(3.6, 3.6, 150, 6), mL, 0, 75, 0, lp); malla(new T.CylinderGeometry(3.7, 3.7, 6, 16), std({ color: K(0xd0d3d8), roughness: .25, metalness: .9 }), 0, 152, 0, lp); malla(new T.CylinderGeometry(3.5, 3.5, 6, 16), std({ color: K(0xf08fa0), roughness: .7 }), 0, 158, 0, lp); lp.position.set(q[1], 2, q[2]); lp.rotation.set(q[3], 0, q[3] * .8); cub.add(lp); });
      cub.position.set(-170, 0, 120); W.add(cub);
      const gt = texto(512, 256, '#f3f1ea', (x, w, h) => { x.fillStyle = '#2d6fd0'; x.fillRect(150, 0, 360, h); x.fillStyle = '#ffffff'; x.font = '900 64px Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('GOMA', 330, h / 2); }, tira);
      const gm = std({ color: K(0xf3f1ea), roughness: .85 }); const go = malla(new T.BoxGeometry(62, 22, 26), [gm, gm, gm, gm, std({ map: gt, roughness: .8 }), std({ map: gt, roughness: .8 })], -190, 11, 232); go.rotation.y = .35; }
    const nota = (x, z, ry, col, txt, curva) => { const t = texto(256, 256, col, (c, w, h) => { c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(0, 0, w, 40); c.fillStyle = '#2b2b34'; c.font = '700 44px "Comic Sans MS", "Marker Felt", cursive'; c.textAlign = 'center'; c.textBaseline = 'middle'; txt.split('\n').forEach((l, i, a) => c.fillText(l, w / 2, h / 2 + (i - (a.length - 1) / 2) * 52)); }, tira);
      const g = new T.PlaneGeometry(76, 76, 1, 12); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, Math.pow((38 - y) / 76, 2) * (curva || 14)); } g.computeVertexNormals(); g.translate(0, 38, 0);
      const m = malla(g, std({ map: t, roughness: .7, side: T.DoubleSide, envMapIntensity: .2 }), x, 0, z); m.rotation.y = ry; return m; };
    nota(150, 150, .3, '#ff9ec4', '¡HOLA,\nMOTA!'); nota(-14, 222, -.15, '#9df0a8', 'MEVI ♥'); nota(-104, 256, Math.PI / 2 - .3, '#fff07a', '¡SALTA!', 20); nota(260, 268, -.6, '#8fd3ff', 'TO DO:\n✓ encoger');
    { const t = texto(256, 64, '#fff07a', () => {}); const g = new T.BoxGeometry(76, 22, 76); malla(g, std({ map: t, color: K(0xfff07a), roughness: .75 }), -140, 11, 196).rotation.y = .2; }
    { /* la rampa del borde: una nota amarilla enroscada bajo la vía */ const g = new T.PlaneGeometry(14, 34, 1, 16); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = (y + 17) / 34; p.setZ(i, -Math.pow(u, 2.2) * 10); } g.computeVertexNormals(); const m = malla(g, std({ color: K(0xfff07a), roughness: .7, side: T.DoubleSide }), -61, .3, 288); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI + .05; }
    /* la pantalla del ordenador al fondo (brilla) */
    { const t = texto(1024, 576, '#0d1020', (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#24145a'); g.addColorStop(1, '#0a5a8a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = '900 110px Arial Black, sans-serif'; x.textAlign = 'center'; x.fillText('MICROCOASTER', w / 2, h / 2); x.fillStyle = '#ffd23a'; x.font = '700 40px Arial, sans-serif'; x.fillText('ESCALA ×1000', w / 2, h / 2 + 80); }, tira);
      const pan = new T.Mesh(new T.PlaneGeometry(620, 350), new T.MeshBasicMaterial({ map: t, fog: true })); pan.position.set(40, 330, -392); W.add(pan); caja(650, 380, 18, std({ color: K(0x1c1d22), roughness: .4 }), 40, 330, -402); caja(60, 150, 30, std({ color: K(0xb9bdc4), roughness: .3, metalness: .8 }), 40, 75, -405); caja(260, 6, 160, std({ color: K(0xb9bdc4), roughness: .3, metalness: .8 }), 40, 3, -380); }
    /* el tornillo de la lámpara y la taza: atrezo CC0 */
    X.glb('packs/onride/holidayworld/atrezo-fiestas.glb').then(G => { if (fin) return; const pieza = (n, x, z, ry, alto) => { const src = G[n]; if (!src) return; const m = src.clone(); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, k = alto / ((b.max.y - b.min.y) || 1); m.position.set(x - (b.min.x + b.max.x) / 2 * k, -b.min.y * k, z - (b.min.z + b.max.z) / 2 * k); m.scale.setScalar(k); m.rotation.set(0, 0, 0); const piv = new T.Group(); piv.add(m); m.castShadow = m.receiveShadow = true; W.add(piv); piv.rotation.y = ry; };
      pieza('tea_set_01_0', 340, 170, 0, 95); pieza('dining_chair_02', -120, 620, 2.8, 950); });

    /* --- obstáculos: pelusas sobre el teclado y migas de goma en la recta de las notas --- */
    const pelG = new T.IcosahedronGeometry(1.2, 2); { const p = pelG.attributes.position; for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)), n = .75 + .55 * vn(v.x * 3 + 9, v.y * 3 + v.z * 2, 4); p.setXYZ(i, v.x * n, v.y * n, v.z * n); } pelG.computeVertexNormals(); }
    const gomaG = new T.CapsuleGeometry(.6, 1.6, 4, 10); { const p = gomaG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 2.2) * .25); } gomaG.rotateZ(Math.PI / 2); gomaG.computeVertexNormals(); }
    const OBST = [], fila = (s0, pat, tipo) => pat.forEach((c, i) => { if (c === null) return; [].concat(c).forEach(cc => OBST.push([tipo, s0 + i * 26, cc])); });
    fila(sCerca(-10, -64), [1, [0, -1], 0, [1, 0]], 'pelusa'); fila(sCerca(110, 254), [[0, 1], -1, [0, -1], 1], 'goma');
    const PEL = new T.InstancedMesh(pelG, std({ color: K(0xb5b0ab), roughness: 1, envMapIntensity: .1 }), 60), GOM = new T.InstancedMesh(gomaG, std({ color: K(0xf3a1b0), roughness: .8, envMapIntensity: .2 }), 40);
    [PEL, GOM].forEach(I => { I.frustumCulled = false; I.castShadow = I.receiveShadow = true; W.add(I); }); let kp = 0, kg = 0; const pq = V3(0, 0, 0);
    OBST.forEach(q => { const [tipo, s, c] = q; R.en(s, c * CFG.carril, tipo === 'pelusa' ? 1.1 : .55, pq, true); o3.position.copy(pq); o3.rotation.set(rnd() * 3, rnd() * 3, 0); o3.scale.setScalar(tipo === 'pelusa' ? 1 : 1.1); o3.updateMatrix(); if (tipo === 'pelusa') PEL.setMatrixAt(kp++, o3.matrix); else GOM.setMatrixAt(kg++, o3.matrix); Z.obstaculos.push({ s, carril: c, activo: true, tipo }); });
    for (let t = 0; kg < 40 && t < 400; t++) { const x = -30 + rnd() * 200, z = 200 + rnd() * 95; if (R.cerca(x, z) < 6) continue; o3.position.set(x, .6, z); o3.rotation.set(0, rnd() * TAU, 0); o3.scale.setScalar(.8 + rnd() * .5); o3.updateMatrix(); GOM.setMatrixAt(kg++, o3.matrix); }
    for (let t = 0; kp < 60 && t < 400; t++) { const x = TEC.x0 + rnd() * (TEC.x1 - TEC.x0), z = TEC.z0 + rnd() * (TEC.z1 - TEC.z0); o3.position.set(x, TEC.base + TEC.tecla + .9, z); o3.rotation.set(rnd() * 3, rnd() * 3, 0); o3.scale.setScalar(.7 + rnd() * .6); o3.updateMatrix(); PEL.setMatrixAt(kp++, o3.matrix); }
    PEL.count = kp; GOM.count = kg;

    /* --- los pilares: de las teclas o de la mesa; tubos transparentes de cristal --- */
    if (X.via.userData.mPilar) { const m = X.via.userData.mPilar; m.map = null; m.color = K(0xc9ced6); m.metalness = .9; m.roughness = .25; m.envMapIntensity = 1.1; m.needsUpdate = true; }
    if (X.via.userData.pon) X.via.userData.pon(q => { const x = q[0], z = q[2]; if (x > TEC.x0 && x < TEC.x1 && z > TEC.z0 && z < TEC.z1) return TEC.base + TEC.tecla; if (x < MESA.x0 || x > MESA.x1 || z < MESA.z0 || z > MESA.z1) return null; return 0; });

    /* --- portales y motas de polvo flotando a tu alrededor --- */
    const PIN = X.util.portal(X, [.55, .35, 1], [1, .85, .3]); PIN.position.copy(R.en(0, 0, CFG.ojo)).addScaledVector(R.F[0], -6); PIN.lookAt(PIN.position.clone().add(R.F[0])); W.add(PIN);
    const POUT = X.util.portal(X, [.55, .35, 1], [1, .85, .3]); POUT.position.copy(R.en(R.sPortal, 0, CFG.ojo)); POUT.lookAt(R.en(R.sPortal + 1, 0, CFG.ojo)); POUT.scale.setScalar(1.6); W.add(POUT);
    const NM = 320, MOTAS = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: K(0xf4f1ea), size: 2.4, transparent: true, opacity: .55, depthWrite: false, map: lienzo(T, 64, 64, (x, w, h) => { for (let i = 0; i < 40; i++) { const a = rnd() * TAU, r = rnd() * 22; x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(32 + Math.cos(a) * r, 32 + Math.sin(a) * r, 2 + rnd() * 6, 0, TAU); x.fill(); } }, tira) }));
    const mV = []; { const p = new Float32Array(NM * 3); for (let i = 0; i < NM; i++) { mV.push([(rnd() - .5) * 240, rnd() * 90, (rnd() - .5) * 240, rnd() * 6]); } MOTAS.geometry.setAttribute('position', new T.BufferAttribute(p, 3)); MOTAS.frustumCulled = false; W.add(MOTAS); }

    /* ---------- animación ---------- */
    let ya = {}, tTec = 0;
    Z.carrilEn = s => { const ob = Z.obstaculos.filter(q => q.s > s - 2 && q.s < s + 20); if (!ob.length) return 0; const ocup = new Set(ob.map(q => q.carril)); const l = [0, -1, 1].filter(x => !ocup.has(x)); return l.length ? l[0] : 0; };
    Z.reinicia = () => { ya = {}; TECLAS.forEach(q => { q.t = -9; }); };
    const sLibro = sCerca(LIB.x, LIB.z0);
    Z.pasa = (s0, s1, SN) => { const pasa = x => s0 < x && s1 >= x; if (pasa(sLibro)) SN.fx('hoja', 0); };
    const y0 = gTec.userData.y0, PA = gTec.attributes.position;
    Z.avanza = (dt, tR, tt, est, o, corre, q0) => {
      if (X.sombras && q0) { sol.target.position.set(q0.x, Math.min(q0.y, 40), q0.z + (est.salto ? 5000 : 0)); sol.position.copy(sol.target.position).addScaledVector(solV, 300); sol.target.updateMatrixWorld(); }
      /* el teclado se pulsa solo: teclas al azar cerca del carrito y, al pasar, M-E-V-I */
      const sobre = o.p.x > TEC.x0 - 60 && o.p.x < TEC.x1 + 40 && o.p.z < TEC.z1 + 40;
      if (sobre && corre && (tTec -= dt) < 0) { tTec = .12 + rnd() * .2; const cand = TECLAS.filter(q => Math.abs(q.x - o.p.x) < 90 && Math.abs(q.z - o.p.z) < 60 && tt - q.t > .6); if (cand.length) { const q = cand[Math.floor(rnd() * cand.length)]; q.t = tt; if (Z.son) Z.son('tecla', V3(q.x, 20, q.z), .7); } }
      const tM = R.tDe(sCerca(-20, -64)); PALABRA.forEach((q, i) => { if (q && tt > tM + i * .45 && q.t < tM) { q.t = tt; if (corre && Z.son) Z.son('tecla', V3(q.x, 20, q.z), 1.4); } });
      let mod = false; TECLAS.forEach(q => { const e = tt - q.t, p = e >= 0 && e < .5 ? Math.sin(Math.min(1, e / .5) * Math.PI) : 0; if (Math.abs(p - q.p) < .01) return; q.p = p; mod = true; for (let i = 0; i < q.n; i++) PA.setY(q.k0 + i, y0[q.k0 + i] - p * 4.5); }); if (mod) PA.needsUpdate = true;
      /* el libro se cierra a tu espalda */
      { const e = tt - tCierra, k = e < 0 ? 0 : ss(0, .5, e); ponLibro(k); if (corre && e > .35 && !ya.libro) { ya.libro = 1; if (Z.son) Z.son('golpe', V3(LIB.x, 40, LIB.z1)); } }
      /* la grapadora: el brazo baja de golpe y la grapa sale volando por encima de la vía */
      { const e = tt - tGrapa, a = e < 0 ? .45 : e < .12 ? mz(.45, .02, e / .12) : mz(.02, .45, ss(1.2, 3.5, e)); BRAZO.rotation.x = -a; if (corre && e > 0 && !ya.grapa) { ya.grapa = 1; if (Z.son) Z.son('trampa', V3(GRA.x, 10, GRA.z1)); }
        GRAPA.visible = e > .1 && e < 2.2; if (GRAPA.visible) { const u = e - .1; GRAPA.position.set(GRA.x, 13 + u * 14 - u * u * 6, GRA.z1 + u * 48); GRAPA.rotation.set(u * 9, 0, u * 2); } }
      /* motas de polvo: flotan y siguen al carrito */
      { const P = MOTAS.geometry.attributes.position; for (let i = 0; i < NM; i++) { const q = mV[i], x = ((q[0] + tR * .8 - o.p.x) % 240 + 360) % 240 - 120, z = ((q[2] + Math.sin(tR * .2 + q[3]) * 6 - o.p.z) % 240 + 360) % 240 - 120; P.setXYZ(i, o.p.x + x, Math.max(1, o.p.y - 40 + q[1] + Math.sin(tR * .5 + q[3]) * 3), o.p.z + z); } P.needsUpdate = true; }
      PIN.userData.avanza(tR); POUT.userData.avanza(tR); };
    Z.fundidas = X.util.funde(T, W, [LIBRO, GRAP, GRAPA, PIN, POUT, MOTAS, W.getObjectByName('teclas')]);
    Z.quita = () => { fin = true; try { sol.shadow.dispose(); } catch (e) {} };
    return Z; };
})();
