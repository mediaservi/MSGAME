/* OnRide · MEVI SKY — vuelo tranquilo para los más pequeños, con Mevi de copiloto (v42.2)
   Un mundo propio, hecho entero por código: despegas en un ultraligero de ala delta desde la isla flotante de Mevi y das una vuelta
   por encima de un mar de nubes: globos aerostáticos, una isla-granja con su molino, conejitos que brincan por nubes de algodón, una avioneta que te saluda,
   un arcoíris que se cruza por debajo, ballenas voladoras, un castillo de cuento con cometas y vuelta a casa, donde te esperan las ovejas.
   Se cuelga de ORMUNDOS (onride-mundos.js): ORMUNDOS.monta('mevisky', escena, { raiz, R, cam, mevi }) → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }
   Cómo se mueve: el mundo entero (W) se coloca con la inversa del asiento; el ultraligero y Mevi (C) van pegados a la cabeza. Para que no maree,
   el horizonte casi no se inclina: en los virajes se inclina sobre todo el ala.
   VEHÍCULO: CFG.vehiculo. Lleva un ultraligero propio (trike de dos plazas lado a lado, según la ficha). Si existe ORMUNDOS.vehiculo(T, id, { raiz, R })
   y devuelve un modelo, lo sustituye (origen = ojos, −z delante; userData.helice, userData.ala y userData.mevi opcionales).
   MÚSICA: packs/onride/mevisky/musica/musica.json (la lleva onride-musica.js siguiendo el reloj del viaje). La duración es CFG.dur. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const VER = '53.79', TAU = Math.PI * 2, RAD = Math.PI / 180;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mz = (a, b, t) => a + (b - a) * t;
  const CFG = {
    dur: 198,                 /* segundos: los mismos de siempre, así la música encaja sin tocarla */
    vehiculo: 'mevisky',      /* id que se pide a ORMUNDOS.vehiculo si existe; null = siempre el ultraligero propio */
    espera: 2.5               /* segundos parado en la pista antes de arrancar */
  };
  const PALETA = [0xff4d6d, 0xffa62b, 0xffd23f, 0x4cd964, 0x35c9f2, 0x6b7cff, 0xc77dff, 0xff7ab8];
  /* el recorrido: [x, altura de los ojos, z]. Sale de la pista de la isla de Mevi (hacia −z), da una vuelta a izquierdas y vuelve a aterrizar en ella */
  const RUTA = [[0, 1.45, 60], [0, 1.45, 0], [0, 1.45, -60],   /* v52.1 · ojos a 1,45 (antes 1,25): las ruedas (a −1,35 de los ojos) quedan sobre la tarima (y=0,1) en vez de hundidas 20 cm */
      [0, 2.6, -120], [-6, 12, -200], [-40, 26, -300], [-110, 36, -390], [-210, 40, -455], [-330, 35, -482], [-450, 32, -455],
    [-550, 20, -390], [-620, 3, -290], [-655, -5, -170], [-660, 4, -40], [-640, 17, 90], [-590, 26, 210], [-510, 23, 310], [-400, 19, 380], [-280, 25, 415], [-160, 33, 410],
    [-70, 29, 370], [-18, 16, 300], [0, 4.6, 220], [0, 1.45, 140]];
  const SOL = [-.50, .52, -.62];   /* de dónde viene el sol */
  const NIEBLA = 0xffdcc6, MAR_Y = -40;

  /* ---------- ruido ---------- */
  function h2(ix, iz, s) { let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(s | 0, 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vn(x, z, s, per) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz), m = per ? (v => ((v % per) + per) % per) : (v => v);
    const a = h2(m(ix), m(iz), s), b = h2(m(ix + 1), m(iz), s), c = h2(m(ix), m(iz + 1), s), d = h2(m(ix + 1), m(iz + 1), s); return mz(mz(a, b, ux), mz(c, d, ux), uz); }
  function fbm(x, z, s, oct, per) { let v = 0, a = .5, f = 1, n = 0; for (let i = 0; i < (oct || 4); i++) { v += a * vn(x * f, z * f, s + i * 17, per ? per * f : 0); n += a; a *= .5; f *= 2; } return v / n; }
  const semilla = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  /* ---------- póster del menú ---------- */
  function poster() { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d');
    let g = x.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#2a7fe0'); g.addColorStop(.6, '#9fd6fa'); g.addColorStop(.8, '#eaf6ff'); x.fillStyle = g; x.fillRect(0, 0, 480, 280);
    /* arcoíris */ ['#ff4d6d', '#ffa62b', '#ffd23f', '#4cd964', '#35c9f2', '#6b7cff', '#c77dff'].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 7; x.globalAlpha = .85; x.beginPath(); x.arc(250, 250, 200 - i * 7, Math.PI, TAU); x.stroke(); }); x.globalAlpha = 1;
    /* isla flotante */ x.fillStyle = '#8a6a55'; x.beginPath(); x.moveTo(40, 150); x.quadraticCurveTo(90, 235, 105, 215); x.quadraticCurveTo(120, 240, 150, 150); x.fill(); x.fillStyle = '#5fc24a'; x.beginPath(); x.ellipse(95, 150, 60, 13, 0, 0, TAU); x.fill();
    x.fillStyle = '#fff'; x.fillRect(84, 112, 16, 38); x.fillStyle = '#ff4d6d'; x.beginPath(); x.moveTo(80, 114); x.lineTo(92, 96); x.lineTo(104, 114); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(72, 104); x.lineTo(112, 124); x.moveTo(112, 104); x.lineTo(72, 124); x.stroke();
    /* mar de nubes */ x.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(i * 34 - 10, 250 + (i % 3) * 8, 30 + (i * 7 % 13), 0, TAU); x.fill(); }
    const globo = (cx, cy, r, cols) => { for (let i = 0; i < cols.length; i++) { x.fillStyle = cols[i]; x.beginPath(); const a = -r + i * 2 * r / cols.length, b = a + 2 * r / cols.length; x.moveTo(cx + a * .25, cy + r * 1.25); x.bezierCurveTo(cx + a * 1.5, cy + r * .3, cx + a * 1.2, cy - r, cx + (a + b) / 2 * .3, cy - r); x.bezierCurveTo(cx + b * 1.2, cy - r, cx + b * 1.5, cy + r * .3, cx + b * .25, cy + r * 1.25); x.fill(); }
      x.fillStyle = '#8a5a2b'; x.fillRect(cx - r * .2, cy + r * 1.45, r * .4, r * .3); };
    globo(392, 96, 30, ['#ff4d6d', '#ffa62b', '#ffd23f', '#4cd964', '#35c9f2', '#6b7cff']); globo(196, 56, 14, ['#ff7ab8', '#fff', '#ff7ab8', '#fff']);
    /* el ultraligero: ala roja y gris, cabina blanca */ x.fillStyle = '#d5202a'; x.beginPath(); x.moveTo(214, 128); x.lineTo(350, 112); x.lineTo(356, 120); x.lineTo(220, 138); x.fill(); x.strokeStyle = '#c9ced6'; x.lineWidth = 2; x.beginPath(); x.moveTo(286, 124); x.lineTo(280, 160); x.moveTo(286, 124); x.lineTo(300, 158); x.stroke();
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(288, 166, 26, 11, -.08, 0, TAU); x.fill(); x.fillStyle = '#d5202a'; x.beginPath(); x.ellipse(268, 168, 8, 8, 0, 0, TAU); x.fill();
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
  /* une piezas en una sola malla con color por vértice: [geometría, color (hex o función (x, y, z, nx, ny, nz) → [r, g, b] lineal), matriz o función que la coloca] */
  function fusion(T, K, piezas) { const P = [], N = [], C = [], I = []; let base = 0; const v = new T.Vector3(), n = new T.Vector3(), nm = new T.Matrix3(), o = new T.Object3D();
    piezas.forEach(pz => { let g = pz[0]; const col = pz[1]; let m = pz[2]; if (typeof m === 'function') { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); m(o); o.updateMatrix(); m = o.matrix.clone(); } if (!m) m = new T.Matrix4();
      nm.getNormalMatrix(m); const p = g.attributes.position, nn = g.attributes.normal, k = typeof col === 'function' ? null : K(col), inv = m.determinant() < 0;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); n.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize(); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); if (k) C.push(k.r, k.g, k.b); else { const c = col(v.x, v.y, v.z, n.x, n.y, n.z); C.push(c[0], c[1], c[2]); } }
      const ix = g.index ? g.index.array : null, nt = ix ? ix.length : p.count; for (let i = 0; i < nt; i += 3) { const a = ix ? ix[i] : i, b = ix ? ix[i + 1] : i + 1, c = ix ? ix[i + 2] : i + 2; if (inv) I.push(base + a, base + c, base + b); else I.push(base + a, base + b, base + c); }
      base += p.count; g.dispose(); });
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setIndex(I); return G; }
  /* bola abollada y lisa (copas de árbol, lana, nubes): una icosfera con las normales recalculadas tras deformarla */
  function bola(T, det, f) { const g0 = new T.IcosahedronGeometry(1, det), p0 = g0.attributes.position, mapa = new Map(), P = [], I = [];
    for (let i = 0; i < p0.count; i++) { const x = p0.getX(i), y = p0.getY(i), z = p0.getZ(i), k = Math.round(x * 4096) + ',' + Math.round(y * 4096) + ',' + Math.round(z * 4096); let j = mapa.get(k); if (j === undefined) { j = P.length / 3; mapa.set(k, j); const r = f ? f(x, y, z) : 1; P.push(x * r, y * r, z * r); } I.push(j); }
    g0.dispose(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }

  /* ---------- texturas pintadas por código (color y relieve), que se repiten sin costura ---------- */
  function texturas(T, tira) { const N = 512, par = (alto, pinta, fz) => { const H = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = alto(i / N, j / N);
      const c = lienzo(T, N, N, (x) => { const im = x.createImageData(N, N), d = im.data; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 4, p = pinta(i / N, j / N, H[j * N + i]); d[k] = p[0]; d[k + 1] = p[1]; d[k + 2] = p[2]; d[k + 3] = 255; } x.putImageData(im, 0, 0); }, tira);
      const n = lienzo(T, N, N, (x) => { const im = x.createImageData(N, N), d = im.data; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 4, dx = (H[j * N + (i + 1) % N] - H[j * N + (i + N - 1) % N]) * fz, dy = (H[((j + 1) % N) * N + i] - H[((j + N - 1) % N) * N + i]) * fz, l = Math.hypot(dx, dy, 1); d[k] = (-dx / l * .5 + .5) * 255; d[k + 1] = (dy / l * .5 + .5) * 255; d[k + 2] = (1 / l * .5 + .5) * 255; d[k + 3] = 255; } x.putImageData(im, 0, 0); }, tira);
      n.encoding = T.LinearEncoding; [c, n].forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; }); return { c, n }; };
    /* césped: verde vivo con manchas claras y oscuras, briznas y florecillas */
    const flores = []; { const r = semilla(77); for (let i = 0; i < 90; i++) flores.push([r(), r(), Math.floor(r() * 4)]); }
    const hierba = par((u, v) => fbm(u * 8, v * 8, 3, 5, 8) * .6 + vn(u * 96, v * 96, 9, 96) * .4, (u, v, h) => { const m = fbm(u * 4, v * 4, 21, 3, 4), b = vn(u * 128, v * 128, 5, 128), k = .78 + h * .42; let r = mz(88, 150, m) * k, g = mz(176, 214, m) * k, bl = mz(62, 70, m) * k; if (b > .86) { r *= 1.12; g *= 1.08; } return [r, g, bl]; }, 6);
    { const x = hierba.c.image.getContext('2d'), col = ['#ffffff', '#ffe14d', '#ff9ecb', '#ffffff']; flores.forEach(f => { x.fillStyle = col[f[2]]; x.beginPath(); x.arc(f[0] * N, f[1] * N, 2.1, 0, TAU); x.fill(); x.fillStyle = '#ffb000'; x.beginPath(); x.arc(f[0] * N, f[1] * N, .8, 0, TAU); x.fill(); }); hierba.c.needsUpdate = true; }
    /* roca: estratos ondulados en tonos cálidos */
    const roca = par((u, v) => { const w = fbm(u * 4, v * 4, 31, 4, 4); return .55 * (.5 + .5 * Math.sin((v * 9 + w * 2.2) * TAU)) + .45 * fbm(u * 16, v * 16, 37, 4, 16); }, (u, v, h) => { const w = fbm(u * 3, v * 3, 41, 3, 3), k = .62 + h * .55; return [mz(196, 232, w) * k, mz(160, 190, w) * k, mz(140, 150, w) * k]; }, 9);
    return { hierba, roca }; }

  /* ---------- el ultraligero: trike de ala delta, dos plazas lado a lado (tú a la derecha, Mevi a la izquierda). Origen = tus ojos ---------- */
  const superR = (a, X, Zf, Zb, n) => { const s = Math.abs(Math.sin(a)) / X, c = Math.abs(Math.cos(a)) / (Math.cos(a) > 0 ? Zf : Zb); return 1 / Math.pow(Math.pow(s, n) + Math.pow(c, n), 1 / n); };
  const CAS = { yc: -.86, aT: .30, aB: .44, e: .72 };
  const rCasco = a => superR(a, .72, 1.85, .82, 2.3), rBoca = a => superR(a, .62, 1.02, .68, 2.9);
  function casco(a01, t) { const a = a01 * TAU, R = rCasco(a), th0 = Math.asin(Math.pow(rBoca(a) / R, 1 / CAS.e)), th = th0 + (Math.PI - th0) * t, c = Math.cos(th), ro = R * Math.pow(Math.max(0, Math.sin(th)), CAS.e);
    return [Math.sin(a) * ro, CAS.yc + (c >= 0 ? CAS.aT : -CAS.aB) * Math.pow(Math.abs(c), CAS.e), -Math.cos(a) * ro]; }
  function trike(T, K, tira, env) { const G = new T.Group(), M = (o) => new T.MeshStandardMaterial(Object.assign({ envMap: env, envMapIntensity: .8 }, o)), V = (x, y, z) => new T.Vector3(x, y, z);
    const tubo = (a, b, r, mat, seg) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, seg || 12), mat); m.position.copy(a).add(b).multiplyScalar(.5); m.scale.y = a.distanceTo(b); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return m; };
    /* pintura de la cabina: blanca, morro rojo, filete rojo y panza grafito */
    const pint = lienzo(T, 1024, 256, (x, w, h) => { const im = x.createImageData(w, h), d = im.data, col = [[250, 250, 247], [214, 30, 40], [58, 62, 72]];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = casco(i / w, j / (h - 1)); let c = p[1] < -1.08 ? 2 : p[1] < -1.045 ? 1 : 0; if (p[2] < -1.42 - (p[1] + .86) * .5) c = 1; const k = (j * w + i) * 4; d[k] = col[c][0]; d[k + 1] = col[c][1]; d[k + 2] = col[c][2]; d[k + 3] = 255; } x.putImageData(im, 0, 0); }, tira);
    pint.wrapS = T.RepeatWrapping;
    const laca = new T.MeshPhysicalMaterial({ map: pint, roughness: .36, metalness: 0, clearcoat: 1, clearcoatRoughness: .06, envMap: env, envMapIntensity: .6 });
    const alu = M({ color: K(0xdfe3e8), metalness: 1, roughness: .28 }), negro = M({ color: K(0x23262d), roughness: .62 }), rojo = M({ color: K(0xd61e28), roughness: .42 }), tapiz = M({ color: K(0x3a3f4a), roughness: .9, side: T.DoubleSide }), goma = M({ color: K(0x15171b), roughness: .85 });
    G.add(new T.Mesh(rejilla(T, 128, 44, (a, t) => casco(a, t), true, true), laca));
    /* interior: paredes hasta el suelo */
    const yS = -1.20; G.add(new T.Mesh(rejilla(T, 96, 16, (a, t) => { const b = casco(a, 0), k = t < .7 ? 1 - .06 * (t / .7) : .94 * (1 - ss(.7, 1, t)), y = t < .7 ? mz(b[1] - .01, yS, Math.pow(t / .7, .9)) : yS; return [b[0] * k * .975, y, b[2] * k * .975]; }, true), tapiz));
    /* borde acolchado de la boca */
    G.add(new T.Mesh(rejilla(T, 128, 12, (a, s) => { const b = casco(a, 0), an = a * TAU, ox = Math.sin(an), oz = -Math.cos(an), f = s * TAU, r = .04; return [b[0] + ox * Math.cos(f) * r, b[1] + .008 + Math.sin(f) * r, b[2] + oz * Math.cos(f) * r]; }, true), negro));
    /* parabrisas de burbuja con su aro */
    const A0 = -72 * RAD, A1 = 72 * RAD, pb = (u, s) => { const a = mz(A0, A1, u), b = casco(a / TAU, 0), ox = Math.sin(a), oz = -Math.cos(a), h = (.36 * (1 - Math.pow(Math.abs(2 * u - 1), 3.0) * .9) + .012) * s; return [b[0] - ox * (.02 + h * .62), b[1] + .04 + h * .82 - h * h * .5, b[2] - oz * (.02 + h * .62)]; };
    const cristal = new T.MeshPhysicalMaterial({ color: K(0xcfefff), roughness: .04, metalness: 0, transparent: true, opacity: .17, envMap: env, envMapIntensity: 1.5, side: T.DoubleSide, depthWrite: false, clearcoat: 1 });
    const mpb = new T.Mesh(rejilla(T, 48, 10, pb), cristal); mpb.renderOrder = 6; G.add(mpb);
    { const pts = []; for (let i = 0; i <= 40; i++) { const p = pb(i / 40, 1); pts.push(V(p[0], p[1], p[2])); } G.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 80, .008, 8), alu)); }
    /* asientos: dos butacas con reposacabezas y vivo rojo */
    const rr = (w, h, r) => { const s = new T.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; };
    const cojin = (w, h, f, r) => new T.ExtrudeGeometry(rr(w, h, r || .1), { depth: f, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 8, curveSegments: 16 });
    [-.27, .27].forEach(xs => { const r = new T.Mesh(cojin(.42, .56, .05), negro); r.position.set(xs, -.60, .40); r.rotation.x = -.2; G.add(r); const c = new T.Mesh(cojin(.22, .16, .05, .07), negro); c.position.set(xs, -.22, .485); c.rotation.x = -.2; G.add(c);
      const v = new T.Mesh(new T.TorusGeometry(.2, .012, 8, 40), rojo); v.scale.set(1, 1.32, 1); v.position.set(xs, -.60, .395); v.rotation.x = -.2; G.add(v);
      const a = new T.Mesh(cojin(.42, .44, .06), negro); a.rotation.x = -Math.PI / 2; a.position.set(xs, -.96, .12); G.add(a); });
    { const al = new T.Mesh(new T.CylinderGeometry(.17, .19, .2, 28), rojo); al.position.set(-.34, -.94, -.30); G.add(al); }   /* el alza de Mevi */
    /* salpicadero con relojes */
    { const tx = lienzo(T, 256, 128, (x, w, h) => { x.fillStyle = '#20232a'; x.fillRect(0, 0, w, h); [[52, 64, 34, '#35c9f2'], [128, 64, 40, '#ffd23f'], [204, 64, 34, '#4cd964']].forEach((r, i) => { x.fillStyle = '#0c0d10'; x.beginPath(); x.arc(r[0], r[1], r[2], 0, TAU); x.fill(); x.strokeStyle = '#e8ecf0'; x.lineWidth = 3; x.stroke(); x.strokeStyle = r[3]; x.lineWidth = 4; x.beginPath(); x.arc(r[0], r[1], r[2] - 8, Math.PI * .8, Math.PI * (1.5 + i * .3)); x.stroke(); x.strokeStyle = '#ff4d6d'; x.lineWidth = 3; x.beginPath(); x.moveTo(r[0], r[1]); x.lineTo(r[0] + Math.cos(-1 + i) * (r[2] - 10), r[1] + Math.sin(-1 + i) * (r[2] - 10)); x.stroke(); }); }, tira);
      const p = new T.Mesh(cojin(.46, .2, .06, .06), [negro, negro]); p.position.set(0, -.60, -.98); p.rotation.x = -.5; G.add(p); const c = new T.Mesh(new T.PlaneGeometry(.44, .2), new T.MeshBasicMaterial({ map: tx })); c.position.set(0, -.553, -.888); c.rotation.x = -.5; G.add(c); }
    /* estructura: mástil, tirante delantero y trapecio de mando con su barra */
    const H = V(0, 1.40, .22);
    G.add(tubo(V(0, -.80, .74), H, .032, alu), tubo(V(0, -.66, -1.42), V(0, 1.36, .12), .012, alu));
    const ala = new T.Group(); ala.position.copy(H); G.add(ala); const L = (x, y, z) => V(x - H.x, y - H.y, z - H.z);
    { const kq = L(0, 1.52, -.2), e1 = L(-.76, -.44, -.60), e2 = L(.76, -.44, -.60); ala.add(tubo(kq, e1, .011, alu), tubo(kq, e2, .011, alu), tubo(e1, e2, .015, alu));
      [-.27, .27].forEach(xs => { const g = new T.Mesh(new T.CapsuleGeometry(.026, .2, 6, 16), negro); g.rotation.z = Math.PI / 2; g.position.set(xs, e1.y, e1.z); ala.add(g); });
      const hilo = M({ color: K(0xb8bec6), metalness: .9, roughness: .4 }); [[-1, -1.25], [1, -1.25], [-1, 1.0], [1, 1.0]].forEach(q => ala.add(tubo(q[0] < 0 ? e1 : e2, L(q[0] * (q[1] < 0 ? .1 : 2.3), 1.55, q[1]), .004, hilo, 5))); }
    /* el ala delta: vela gris clara con borde de ataque y puntas rojas, quilla y sables */
    { const ENV = 4.6, forma = (u, v) => { const s = 2 * u - 1, as = Math.abs(s), le = -1.62 + Math.pow(as, 1.15) * 2.55, cu = 2.75 - as * 1.95, z = le + v * cu; return [s * ENV, 1.60 - as * as * .14 + .10 * Math.sin(Math.PI * Math.min(1, v * 1.25)) * (1 - as * .6) - v * v * .05 * (1 + Math.sin(as * 14) * .25), z]; };
      const tv = lienzo(T, 1024, 256, (x, w, h) => { x.fillStyle = '#e6e9ee'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(180,188,200,.5)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.fillStyle = '#d61e28'; x.fillRect(0, 0, w, h * .2); x.fillRect(0, 0, w * .075, h); x.fillRect(w * .925, 0, w * .075, h); x.fillStyle = '#ffffff'; x.fillRect(0, h * .2, w, 5);
        x.strokeStyle = 'rgba(90,100,115,.35)'; x.lineWidth = 2; for (let i = 1; i < 16; i++) { if (i === 8) continue; x.beginPath(); x.moveTo(i * w / 16, h * .2); x.lineTo(i * w / 16, h); x.stroke(); } }, tira);
      const vela = new T.Mesh(rejilla(T, 64, 14, (u, v) => { const p = forma(u, v); return [p[0] - H.x, p[1] - H.y, p[2] - H.z]; }), new T.MeshStandardMaterial({ map: tv, roughness: .7, side: T.DoubleSide, envMap: env, envMapIntensity: .3, emissive: 0xffffff, emissiveMap: tv, emissiveIntensity: .22 })); ala.add(vela);
      [-1, 1].forEach(sg => { const pts = []; for (let i = 0; i <= 16; i++) { const p = forma(.5 + sg * i / 32, 0); pts.push(L(p[0], p[1] - .012, p[2])); } ala.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .042, 10), rojo)); });
      ala.add(tubo(L(0, 1.565, -1.6), L(0, 1.50, 1.3), .03, alu)); const nar = new T.Mesh(new T.SphereGeometry(.06, 16, 12), rojo); nar.position.copy(L(0, 1.585, -1.63)); ala.add(nar);
      const blq = new T.Mesh(cojin(.14, .12, .1, .03), alu); blq.position.set(-.0, .06, -.05); ala.add(blq); }
    /* motor y hélice de empuje, detrás */
    const hel = new T.Group(); hel.position.set(0, -.34, 1.34); G.add(hel);
    { const mo = new T.Mesh(cojin(.34, .3, .3, .08), M({ color: K(0x3a3f4a), roughness: .5, metalness: .5 })); mo.position.set(0, -.36, .9); G.add(mo);
      const pf = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pf.push(new T.Vector2(.075 * Math.sqrt(1 - t * t) + .001, t * .15)); } const cono = new T.Mesh(new T.LatheGeometry(pf, 28), rojo); cono.rotation.x = Math.PI / 2; hel.add(cono);
      const s = new T.Shape(); s.moveTo(0, .03); s.bezierCurveTo(.09, .1, .1, .5, .03, .8); s.bezierCurveTo(-.02, .82, -.06, .5, 0, .03); const gp = new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2, curveSegments: 16 });
      for (let i = 0; i < 3; i++) { const b = new T.Mesh(gp, negro), piv = new T.Group(); piv.rotation.z = i * TAU / 3; b.rotation.y = .32; piv.add(b); hel.add(piv); }
      const disco = new T.Mesh(new T.CircleGeometry(.82, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .07, depthWrite: false, side: T.DoubleSide })); hel.add(disco); hel.userData.disco = disco; }
    /* tren de aterrizaje: tres ruedas con carenado rojo */
    const ruedas = []; { const gR = new T.TorusGeometry(.13, .06, 12, 28), gC = new T.SphereGeometry(1, 28, 18), gL = new T.CylinderGeometry(.09, .09, .1, 20);
      [[-.98, .62], [.98, .62], [0, -1.38]].forEach((q, i) => { const r = new T.Group(); r.position.set(q[0], -1.06, q[1]); const n = new T.Mesh(gR, goma); n.rotation.y = Math.PI / 2; r.add(n); const ll = new T.Mesh(gL, alu); ll.rotation.z = Math.PI / 2; r.add(ll); G.add(r); ruedas.push(r);
        if (i < 2) { const c = new T.Mesh(gC, laca.clone()); c.material.map = null; c.material.color = K(0xd61e28); c.scale.set(.13, .2, .46); c.position.set(q[0], -.93, q[1] - .02); G.add(c); G.add(tubo(V(q[0] * .55, -.95, .5), V(q[0], -.96, .6), .022, alu), tubo(V(q[0] * .5, -.9, -.1), V(q[0], -.96, .56), .016, alu)); } }); }
    G.userData = { helice: hel, ala, ruedas, mevi: V(-.34, -.84, -.30), boca: V(-.42, -.38, -.9), propio: true }; return G; }
  /* ---------- globo aerostático ---------- */
  function texGlobo(T, est, tira) { return lienzo(T, 512, 512, (x, w, h) => { const P = ['#f7a8b4', '#fbc78d', '#fdeea6', '#b5e3c6', '#a6d8ec', '#b9b6ea', '#e6bfe9'];
      if (est === 0) { for (let i = 0; i < 14; i++) { x.fillStyle = P[i % 7]; x.fillRect(i * w / 14, 0, w / 14 + 1, h); } }
      else if (est === 1) { const c = ['#fdeea6', '#f7a8b4', '#fbc78d', '#d9b9ee', '#f58fa0']; for (let b = 0; b < 9; b++) { x.fillStyle = c[b % 5]; x.beginPath(); x.moveTo(0, b * 64 - 40); for (let i = 0; i <= 28; i++) x.lineTo(i * w / 28, b * 64 - 40 + (i % 2 ? 40 : 0)); x.lineTo(w, h); x.lineTo(0, h); x.fill(); } }
      else if (est === 2) { x.fillStyle = '#fff7ee'; x.fillRect(0, 0, w, h); const c = ['#a6d8ec', '#b9b6ea', '#a6d8ec', '#b5e3c6']; for (let k = -8; k < 16; k += 2) { x.fillStyle = c[((k / 2) % 4 + 4) % 4]; x.beginPath(); x.moveTo(k * 64, 0); x.lineTo(k * 64 + 64, 0); x.lineTo(k * 64 + 64 - 256, h); x.lineTo(k * 64 - 256, h); x.fill(); } }
      else if (est === 3) { x.fillStyle = '#f7a8c4'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff7ee'; for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) { x.beginPath(); x.ellipse(i * 64 + (j % 2 ? 32 : 0) + 16, j * 60 + 20, 13, 17, 0, 0, TAU); x.fill(); } x.fillStyle = '#d9b9ee'; x.fillRect(0, 380, w, 40); }
      else { x.fillStyle = '#8fa8e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#fdeea6'; const est5 = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2, rr = i % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(a) * rr * .8, cy + Math.sin(a) * rr); } x.fill(); }; for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) est5(i * 73 + (j % 2 ? 36 : 0) + 18, j * 72 + 30, 20); x.fillStyle = '#f58fa0'; x.fillRect(0, 0, w, 44); x.fillRect(0, 400, w, 34); }
      x.fillStyle = 'rgba(0,0,0,.10)'; for (let i = 0; i < 14; i++) x.fillRect(i * w / 14 - 1, 0, 2, h);   /* costuras de los gajos */ }, tira); }
  function globo(T, K, est, tex, env, comun) { const G = new T.Group(), Rm = 8;
    const env0 = comun.gEnv || (comun.gEnv = rejilla(T, 34, 16, (a, s) => { const th = s * Math.PI * .8, gajo = 1 + .022 * Math.abs(Math.sin(a * TAU * 7)), r = Rm * Math.sin(th) * (1 - .62 * ss(.55, 1, s)) * gajo; return [Math.sin(a * TAU) * r, 9.5 * Math.cos(th) - 4 * s * s * s, Math.cos(a * TAU) * r]; }, true));
    const tela = new T.MeshStandardMaterial({ map: tex, roughness: .62, metalness: 0, envMap: env, envMapIntensity: .5, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .16, side: T.DoubleSide });
    G.add(new T.Mesh(env0, tela)); const yb = 9.5 * Math.cos(Math.PI * .8) - 4, rb = Rm * Math.sin(Math.PI * .8) * .38;
    const aro = new T.Mesh(comun.gAro || (comun.gAro = new T.TorusGeometry(rb, .09, 8, 28)), comun.metal); aro.rotation.x = Math.PI / 2; aro.position.y = yb; G.add(aro);
    const cesta = new T.Mesh(comun.gCesta, comun.mimbre); cesta.position.y = yb - 4.6; G.add(cesta); const rib = new T.Mesh(comun.gRib, comun.cuero); rib.rotation.x = Math.PI / 2; rib.position.y = yb - 3.7; G.add(rib);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .39, p0 = new T.Vector3(Math.sin(a) * rb, yb, Math.cos(a) * rb), p1 = new T.Vector3(Math.sin(a) * 1.25, yb - 3.7, Math.cos(a) * 1.25), c = new T.Mesh(comun.gCuerda, comun.cuero); c.position.copy(p0).add(p1).multiplyScalar(.5); c.scale.y = p0.distanceTo(p1); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); G.add(c); }
    const quem = new T.Mesh(comun.gQuem || (comun.gQuem = new T.CylinderGeometry(.28, .22, .5, 14)), comun.metal); quem.position.y = yb - 2.6; G.add(quem);
    const llama = new T.Mesh(comun.gLlama, comun.fuego); llama.position.y = yb - 1.5; G.add(llama); G.userData = { llama, est }; return G; }

  /* ---------- v47.6 · lotes: muchas piezas iguales que se mueven cada una con su grupo, en UNA sola llamada de dibujo ----------
     absorbe(grupo) deja las mallas del grupo como simples soportes (capa 31: no se pintan) y las dibuja por instancias, juntando las que comparten
     geometría y tipo de material; el color de cada una viaja como color de instancia. tic(pos) recoloca las instancias de lo que esté visible. */
  function lote(T, ref) { const B = new Map(), RA = [], mR = new T.Matrix4(), mI = new T.Matrix4(), ESP = new T.Matrix4().makeScale(-1, 1, 1), BL = new T.Color(1, 1, 1); let nid = 0;
    const idm = m => { const u = m.userData; return u.__lt || (u.__lt = ++nid); };
    const clave = (m, esp) => { const a = m.material; return m.geometry.uuid + '|' + a.type + '|' + (a.map ? a.map.uuid : '') + '|' + a.side + '|' + (a.transparent ? a.opacity : 1) + '|' + (a.roughness || 0) + '|' + (a.metalness || 0) + '|' + (a.vertexColors ? 1 : 0) + '|' + (a.onBeforeCompile && a.userData && a.userData.lote ? a.userData.lote : '') + '|' + esp; };
    return { B,
      absorbe(raiz, o) { o = o || {}; const it = { raiz, max: o.max || 0, L: [] }; raiz.updateWorldMatrix(true, true); raiz.traverse(m => { if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.userData.suelto) return; const esp = m.matrixWorld.determinant() * ref.matrixWorld.determinant() < 0 ? 1 : 0, k = clave(m, esp); let b = B.get(k);
          if (!b) { const mt = m.material.clone(); mt.color.set(0xffffff); if (m.material.onBeforeCompile) { mt.onBeforeCompile = m.material.onBeforeCompile; mt.customProgramCacheKey = m.material.customProgramCacheKey; } b = { geo: m.geometry, mat: mt, esp, L: [], I: null }; B.set(k, b); } const e = { m, col: m.material.color, b }; b.L.push(e); it.L.push(e); m.layers.set(31); }); RA.push(it); return it; },
      monta() { B.forEach(b => { if (b.I) { if (b.I.instanceMatrix.count >= b.L.length) return; ref.remove(b.I); b.I.dispose(); } const I = new T.InstancedMesh(b.geo, b.mat, b.L.length); I.frustumCulled = false; I.count = 0; I.setColorAt(0, BL); if (b.esp) I.scale.x = -1; ref.add(I); b.I = I;
          if (b.IL) { ref.remove(b.IL); b.IL.dispose(); b.IL = null; b.lej = 0; } }); if (this.conLejos) this.lejos(); },
      lejos() { this.conLejos = true; if (!(window.ORQ && ORQ.gafas && ORQ.geoLigera)) return; B.forEach(b => { if (!b.I || b.lej) return; b.lej = 1; const nT = (b.geo.index ? b.geo.index.count : b.geo.attributes.position.count) / 3; if (nT < 3000) return;   /* gafas (fase 3): de lejos (>40 m) la misma pieza con malla aligerada de silueta suave; cerca, la completa */
          const gl = b.gl || (b.gl = ORQ.geoLigera(b.geo, .3, .01)); if (gl === b.geo) return; const IL = new T.InstancedMesh(gl, b.mat, b.L.length); IL.frustumCulled = false; IL.count = 0; IL.visible = false; IL.setColorAt(0, BL); if (b.esp) IL.scale.x = -1; ref.add(IL); b.IL = IL; }); },
      tic(pos) { B.forEach(b => { b.n = 0; b.nl = 0; }); mR.copy(ref.matrixWorld).invert();
        RA.forEach(it => { const r = it.raiz; let p = r, ve = true; while (p && p !== ref) { if (!p.visible) { ve = false; break; } p = p.parent; } if (!ve) return; if (it.max && pos && r.position.distanceTo(pos) > it.max) return; r.updateMatrixWorld(true);
          it.L.forEach(e => { const m = e.m; if (!m.visible) return; let q = m.parent, v2 = true; while (q && q !== r) { if (!q.visible) { v2 = false; break; } q = q.parent; } if (!v2) return; const b = e.b; if (!b.I) return; mI.multiplyMatrices(mR, m.matrixWorld); if (b.esp) mI.premultiply(ESP); const E = mI.elements;
            if (b.IL && pos && (E[12] - pos.x) ** 2 + (E[13] - pos.y) ** 2 + (E[14] - pos.z) ** 2 > 1600) { b.IL.setMatrixAt(b.nl, mI); b.IL.setColorAt(b.nl, e.col); b.nl++; return; } b.I.setMatrixAt(b.n, mI); b.I.setColorAt(b.n, e.col); b.n++; }); });
        B.forEach(b => { if (!b.I) return; b.I.count = b.n; b.I.visible = b.n > 0; if (b.n) { b.I.instanceMatrix.needsUpdate = true; b.I.instanceColor.needsUpdate = true; } const L = b.IL; if (L) { L.count = b.nl; L.visible = b.nl > 0; if (b.nl) { L.instanceMatrix.needsUpdate = true; L.instanceColor.needsUpdate = true; } } }); },
      quita() { B.forEach(b => { if (b.IL) { ref.remove(b.IL); b.IL.dispose(); } if (b.I) { ref.remove(b.I); b.I.dispose(); b.mat.dispose(); } }); } }; }

  /* ---------- pájaro de colores ---------- */
  function pajaro(T, K, c1, c2, comun) { const G = new T.Group(), m1 = new T.MeshStandardMaterial({ color: K(c1), roughness: .55, envMap: comun.env, envMapIntensity: .4, side: T.DoubleSide, emissive: K(0x9aa0b2) }), m2 = new T.MeshStandardMaterial({ color: K(c2), roughness: .55, envMap: comun.env, envMapIntensity: .4, side: T.DoubleSide, emissive: K(0x9aa0b2) });   /* v52.1 · emisivo suave: la cara en sombra de las alas ya no se ve lila ni translúcida */
    const cuerpo = new T.Mesh(comun.gCuerpo, m1); G.add(cuerpo); const panza = new T.Mesh(comun.gCuerpo, m2); panza.scale.set(.86, .8, .8); panza.position.set(0, -.045, -.03); G.add(panza);
    const cab = new T.Mesh(comun.gCabeza, m1); cab.position.set(0, .1, -.36); G.add(cab);
    const pico = new T.Mesh(comun.gPico, comun.mPico); pico.rotation.x = -Math.PI / 2; pico.position.set(0, .07, -.56); G.add(pico);
    [-1, 1].forEach(s => { const o = new T.Mesh(comun.gOjo, comun.mOjoB); o.position.set(s * .1, .15, -.44); G.add(o); const p = new T.Mesh(comun.gOjo, comun.mOjoN); p.scale.setScalar(.55); p.position.set(s * .125, .155, -.47); G.add(p); });
    const cola = new T.Mesh(comun.gCola, m2); cola.position.set(0, .02, .3); cola.rotation.x = -.12; G.add(cola);
    const alas = [-1, 1].map(s => { const h = new T.Group(); h.position.set(s * .1, .08, -.05); const a1 = new T.Mesh(comun.gAla1, m1); a1.scale.x = s; h.add(a1); const co = new T.Group(); co.position.set(s * .42, 0, 0); const a2 = new T.Mesh(comun.gAla2, m2); a2.scale.x = s; co.add(a2); h.add(co); G.add(h); return { h, co, s }; });
    G.userData = { alas, f: Math.random() * TAU, v: 7.5 + Math.random() * 1.5 }; return G; }
  function piezasPajaro(T, K, env) { const ala = (pts) => { const s = new T.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 3) s.bezierCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i + 2][0], pts[i + 2][1]); const g = new T.ShapeGeometry(s, 14); g.rotateX(-Math.PI / 2); return g; };
    const gC = new T.SphereGeometry(.2, 18, 12); gC.scale(.85, .8, 2.05);
    return { env, gCuerpo: gC, gCabeza: new T.SphereGeometry(.15, 16, 11), gPico: new T.ConeGeometry(.05, .16, 16), gOjo: new T.SphereGeometry(.04, 8, 6),
      gAla1: ala([[0, -.2], [.12, -.3], [.3, -.3], [.44, -.2], [.46, -.05], [.44, .12], [.4, .17], [.25, .22], [.1, .2], [0, .16], [0, .05], [0, -.1], [0, -.2]]),
      gAla2: ala([[-.02, -.2], [.15, -.3], [.4, -.26], [.62, -.02], [.5, .08], [.3, .16], [-.02, .17], [-.02, .05], [-.02, -.1], [-.02, -.2]]),
      gCola: ala([[-.07, 0], [-.2, .12], [-.22, .34], [-.12, .4], [-.04, .37], [.04, .37], [.12, .4], [.22, .34], [.2, .12], [.07, 0], [.03, 0], [-.03, 0], [-.07, 0]]),
      mPico: new T.MeshStandardMaterial({ color: K(0xffa62b), roughness: .4 }), mOjoB: new T.MeshStandardMaterial({ color: 0xffffff, roughness: .3 }), mOjoN: new T.MeshStandardMaterial({ color: 0x111111, roughness: .2 }) }; }

  /* ---------- cielo de reflejos (para que la pintura y el cromo brillen) ---------- */
  function reflejos(T, R, tira) { if (!R) return null; let pm = null, rt = null; const xr = R.xr.enabled;
    try { const t = lienzo(T, 512, 256, (x, w, h) => { let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6f7fd6'); g.addColorStop(.3, '#b7a3e2'); g.addColorStop(.47, '#ffc9c4'); g.addColorStop(.5, '#ffe6d2'); g.addColorStop(.56, '#fff3e6'); g.addColorStop(.8, '#f3d6dc'); g.addColorStop(1, '#d9bcd6'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        g = x.createRadialGradient(w * .56, h * .3, 0, w * .56, h * .3, 60); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,226,170,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, tira);
      t.mapping = T.EquirectangularReflectionMapping; R.xr.enabled = false; pm = new T.PMREMGenerator(R); rt = pm.fromEquirectangular(t); }
    catch (e) { console.warn('MEVI SKY reflejos', e); }
    R.xr.enabled = xr; if (pm) pm.dispose(); if (rt) tira.push(rt); return rt ? rt.texture : null; }

  /* ---------- sonido: viento, motor suave, trinos y campanillas ---------- */
  function sonido(raiz) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; let A; try { A = new AC(); } catch (e) { return null; }
    const sal = A.createGain(); sal.gain.value = 0; const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; const lim = A.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 10; lim.attack.value = .004; lim.release.value = .2; sal.connect(lp); lp.connect(lim); lim.connect(A.destination); sal.gain.linearRampToValueAtTime(1, A.currentTime + 2);
    const buf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = buf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .97 + (Math.random() * 2 - 1) * .03; d[i] = b * 6; }
    const rui = A.createBufferSource(); rui.buffer = buf; rui.loop = true; const fv = A.createBiquadFilter(); fv.type = 'bandpass'; fv.frequency.value = 420; fv.Q.value = .5; const gv = A.createGain(); gv.gain.value = .0; rui.connect(fv); fv.connect(gv); gv.connect(sal); rui.start();
    const gm = A.createGain(); gm.gain.value = 0; const fm = A.createBiquadFilter(); fm.type = 'lowpass'; fm.frequency.value = 150; fm.connect(gm); gm.connect(sal); const os = [55, 82.6, 110.4].map(f => { const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(fm); o.start(); return o; });
    const nota = (f, vol, dur, tipo, f2, pan) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime; o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      let fin = g; if (A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = pan || 0; g.connect(p); fin = p; } o.connect(g); fin.connect(sal); o.start(t); o.stop(t + dur + .05); };
    /* v43.4 · grabaciones de la biblioteca común (ovejas, patos, pájaros, chapuzón, arpa, pompas) y efectos hechos con ruido: quemador de los globos, paso junto a algo, rodadura, molino, cascada */
    const MU = {}, FX = (raiz || '../') + 'packs/comun/fx/', carga = (n, a) => fetch(FX + a).then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { MU[n] = b; return b; }).catch(() => null);
    [['oveja1', 'oveja-1.mp3'], ['oveja2', 'oveja-2.mp3'], ['oveja3', 'oveja-3.mp3'], ['pato', 'pato-cuac.mp3'], ['chof', 'chapuzon.mp3'], ['arpa', 'tesoro-arpa.mp3'], ['magia', 'magia-acierto.mp3'], ['pop', 'pop.mp3'], ['burbuja', 'burbuja.mp3']].forEach(q => carga(q[0], q[1]));
    const conPan = (g, pan) => { if (!A.createStereoPanner) return g; const p = A.createStereoPanner(); p.pan.value = cl(pan || 0, -1, 1); g.connect(p); return p; };
    const toca = (n, vol, pan, vel) => { const b = MU[n]; if (!b || !(vol > .004) || A.state !== 'running') return false; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = vel || 1; g.gain.value = vol; s.connect(g); conPan(g, pan).connect(sal); s.start(); return true; };
    const soplo = (pan, vol, dur, f0, f1, Q, sube) => { if (!(vol > .003)) return; const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime; s.buffer = buf; s.loop = true; f.type = 'bandpass'; f.Q.value = Q || .7; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur * (sube || .5)); if (sube) f.frequency.exponentialRampToValueAtTime(f0, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * (sube || .2)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); conPan(g, pan).connect(sal); s.start(t, Math.random()); s.stop(t + dur + .05); };
    const capa = (f0, Q, tipo) => { const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = buf; s.loop = true; f.type = tipo || 'lowpass'; f.frequency.value = f0; f.Q.value = Q || .5; g.gain.value = 0; s.connect(f); f.connect(g); const p = conPan(g, 0); p.connect(sal); s.start(0, Math.random()); return { g, p, f }; };
    /* v48 · grabaciones del Buzón FX (packs/onride/mevisky/musica/): sustituyen al ruido y a la síntesis en cuanto llegan; mientras, suena lo de antes */
    const GR = (raiz || '../') + 'packs/onride/mevisky/musica/', cargaG = (n, a) => fetch(GR + a).then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { MU[n] = b; return b; }).catch(() => null);
    [['ballena', 'fx-ballena.m4a'], ['quemador', 'fx-quemador.m4a'], ['campanas', 'fx-campanas.m4a'], ['arcoiris', 'fx-arcoiris.m4a'], ['nube', 'fx-nube.m4a'], ['molino', 'fx-molino.m4a'], ['conejo', 'fx-conejo.m4a'], ['ninos', 'fx-ninos.m4a'], ['pompaG', 'fx-pompa.m4a'], ['popG', 'fx-pop.m4a']].forEach(q => cargaG(q[0], q[1]));
    /* trozo de una grabación (el molino cruje cada vez en un sitio distinto) */
    const trozo = (n, vol, pan, dur) => { const b = MU[n]; if (!b || !(vol > .004) || A.state !== 'running') return false; const s = A.createBufferSource(), g = A.createGain(), t = A.currentTime, o = Math.random() * Math.max(0, b.duration - dur); s.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .05); g.gain.setValueAtTime(vol, t + dur - .3); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(g); conPan(g, pan).connect(sal); s.start(t, o, dur); return true; };
    /* ambientes en bucle de grabación: el nivel lo lleva el viaje igual que con el ruido */
    const lazoG = (a, k) => { const g = A.createGain(); g.gain.value = 0; const p = conPan(g, 0); p.connect(sal); const L = { g, p, ok: false }; cargaG('_' + a, a).then(b => { if (!b || A.state === 'closed') return; const s = A.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(0, Math.random() * b.duration); L.ok = true; }); return L; };
    let tBal = -99;   /* el canto de la ballena dura 20 s: no se pisa */
    const gViG = lazoG('amb-viento.m4a'), gCaG = lazoG('amb-cascada.m4a'), gRoG = { ok: false } /* v52.34: amb-rodadura.m4a (cabina de avión) llevaba pasajeros hablando; se queda el rumor sintético */, gGrG = lazoG('amb-granja.m4a');
    const cRod = capa(110, .7), cCas = capa(1500, .35, 'bandpass'); const gPaj = A.createGain(); gPaj.gain.value = 0; gPaj.connect(sal); carga('paj', 'ambiente-pajaros.mp3').then(b => { if (!b || A.state === 'closed') return; const s = A.createBufferSource(); s.buffer = b; s.loop = true; s.connect(gPaj); s.start(); });
    return { A, sal, fin: window.ORMUNDOS && ORMUNDOS.finSonido ? ORMUNDOS.finSonido(A, sal, 1) : null, toca, soplo,
      pajaros(v) { gPaj.gain.setTargetAtTime(v * .55, A.currentTime, .8); }, granja(v) { if (gGrG.ok) gGrG.g.gain.setTargetAtTime(v * .55, A.currentTime, .8); },
      rodar(v) { const g = gRoG.ok; cRod.g.gain.setTargetAtTime(g ? 0 : v * 1.0, A.currentTime, .12); cRod.f.frequency.setTargetAtTime(80 + v * 90, A.currentTime, .2); if (g) gRoG.g.gain.setTargetAtTime(v * 1.0, A.currentTime, .12); },
      cascada(v, pan) { const g = gCaG.ok; cCas.g.gain.setTargetAtTime(g ? 0 : v * .16, A.currentTime, .4); if (cCas.p.pan) cCas.p.pan.setTargetAtTime(cl(pan, -1, 1), A.currentTime, .3); if (g) { gCaG.g.gain.setTargetAtTime(v * .7, A.currentTime, .4); if (gCaG.p.pan) gCaG.p.pan.setTargetAtTime(cl(pan, -1, 1), A.currentTime, .3); } },
      nube(k) { lp.frequency.setTargetAtTime(18000 * Math.pow(.045, k), A.currentTime, .25); },
      boing(pan, vol) { if (toca('conejo', .3 * vol, pan, .95 + Math.random() * .2)) return; nota(300 + Math.random() * 60, .028 * vol, .13, 'sine', 640, pan); },
      cruje(pan, vol) { if (trozo('molino', .6 * vol, pan, 2.2)) return; nota(74 + Math.random() * 14, .035 * vol, .55, 'sawtooth', 58, pan); soplo(pan, .07 * vol, 1.5, 180, 420, .8, .5); },
      quemador(pan, vol) { if (toca('quemador', .55 * vol, pan, .9 + Math.random() * .2)) return; soplo(pan, .3 * vol, 1.7, 1100, 520, .35); soplo(pan, .16 * vol, 1.7, 160, 110, .6); },
      paso(pan, vol) { if (toca('nube', .4 * vol, pan, .9 + Math.random() * .2)) return; soplo(pan, .26 * vol, 1.1, 260, 1500, .9, .45); },
      golpe(vol) { nota(95, .3 * vol, .28, 'sine', 42, 0); soplo(0, .25 * vol, .35, 500, 160, .6); setTimeout(() => toca('ninos', .4, 0), 700); },
      arcoiris(pan) { if (!toca('arcoiris', .5, pan)) toca('magia', .2, pan, 1.2); },
      campanas(pan) { if (toca('campanas', .6, pan)) return; [523.3, 659.3, 784, 1046.5, 784, 1046.5].forEach((f, i) => setTimeout(() => { if (A.state !== 'running') return; nota(f, .05, 2.2, 'sine', 0, pan); nota(f * 2.76, .014, 1.2, 'sine', 0, pan); nota(f * 5.4, .006, .6, 'sine', 0, pan); }, i * 330)); },
      viento(v) { const g = gViG.ok; gv.gain.setTargetAtTime(g ? 0 : v, A.currentTime, .4); if (g) gViG.g.gain.setTargetAtTime(v * 9, A.currentTime, .4); }, motor(v, rpm) { gm.gain.setTargetAtTime(v, A.currentTime, .5); os.forEach((o, i) => o.frequency.setTargetAtTime([55, 82.6, 110.4][i] * rpm, A.currentTime, .6)); },
      trino(pan) { const f = 2300 + Math.random() * 1400; nota(f, .035, .09, 'sine', f * 1.35, pan); setTimeout(() => nota(f * 1.2, .03, .08, 'sine', f * .9, pan), 110); },
      /* v45.4 · pompas: burbujeo al salir (más agudo cuanto más pequeña) y «pop» al estallar, con su lado y su distancia */
      pompa(pan, k) { if (toca('pompaG', .3, pan, .95 + (k || 0) * .5 + Math.random() * .2)) return; if (!toca('burbuja', .2, pan, 1.05 + (k || 0) * .7 + Math.random() * .25)) nota(700 + Math.random() * 700, .05, .09, 'sine', 2200, pan); },
      estalla(pan, vol) { const f = 1300 + Math.random() * 1500; if (!toca('popG', .4 * vol, pan, .95 + Math.random() * .4)) toca('pop', .34 * vol, pan, 1.15 + Math.random() * .9); nota(f, .03 * vol, .05, 'sine', f * 1.9, pan); }, campana(f, pan) { nota(f, .05, 1.6, 'sine', 0, pan); nota(f * 2.01, .018, 1.1, 'sine', 0, pan); },
      ballena(pan) { if (MU.ballena) { if (A.currentTime - tBal > 12 && toca('ballena', .6, pan)) tBal = A.currentTime; return; } const o = A.createOscillator(), g = A.createGain(), t = A.currentTime, f0 = 150 + Math.random() * 60; o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 2.1, t + .9); o.frequency.exponentialRampToValueAtTime(f0 * .8, t + 2.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .3); g.gain.linearRampToValueAtTime(.05, t + 1.6); g.gain.exponentialRampToValueAtTime(.0001, t + 2.6);
        let fin = g; if (A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = pan || 0; g.connect(p); fin = p; } o.connect(g); fin.connect(sal); o.start(t); o.stop(t + 2.7); },
      chof(pan) { toca('chof', .45, pan, .7 + Math.random() * .2); const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime; s.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(2400, t); f.frequency.exponentialRampToValueAtTime(300, t + 1.2); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + 1.4); let fin = g; if (A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = pan || 0; g.connect(p); fin = p; } s.connect(f); f.connect(g); fin.connect(sal); s.start(t); s.stop(t + 1.5); },
      bee(pan) { const f = 420 + Math.random() * 90; [0, .09, .18, .27].forEach((d, i) => setTimeout(() => nota(f * (1 + (i % 2) * .06), .03, .12, 'sawtooth', f * .92, pan), d * 1000)); },
      pausa(p) { try { p ? A.suspend() : A.resume(); } catch (e) {} }, para() { try { sal.gain.setTargetAtTime(0, A.currentTime, .15); setTimeout(() => { try { A.close(); } catch (e) {} }, 500); } catch (e) {} } }; }

  /* ---------- recorrido: curva cerrada, velocidad, tiempos y alabeo ---------- */
  function recorrido(T) { const cur = new T.CatmullRomCurve3(RUTA.map(p => new T.Vector3(p[0], p[1], p[2])), true, 'centripetal'); cur.arcLengthDivisions = 4000; const L = cur.getLength(), N = Math.round(L), ds = L / N, P = [], F = [];
    for (let i = 0; i < N; i++) { const p = cur.getPointAt(i / N); if (Math.abs(p.x) < 10 && p.z > -135 && p.z < 245) p.y = Math.max(p.y, 1.45); P.push(p); }
    for (let i = 0; i < N; i++) F.push(P[(i + 1) % N].clone().sub(P[(i - 1 + N) % N]).normalize());
    /* índice de la muestra más cercana a cada punto de control (para colocar cosas y momentos «en el punto 12,4») */
    const iPt = RUTA.map((q, k) => { let b = 0, bd = 1e9; for (let i = 0; i < N; i++) { const d = (P[i].x - q[0]) ** 2 + (P[i].z - q[2]) ** 2 + (P[i].y - q[1]) ** 2; if (d < bd) { bd = d; b = i; } } return k === 0 ? 0 : b; }); iPt.push(N);
    const sK = k => { const a = Math.floor(k), f = k - a; return mz(iPt[a], iPt[a + 1], f) * ds; };
    /* más despacio donde hay cosas que mirar de cerca */
    const lento = s => 1 - .22 * ss(sK(10.6), sK(11.2), s) * (1 - ss(sK(12.9), sK(13.4), s)) - .14 * ss(sK(16.6), sK(17.2), s) * (1 - ss(sK(18.6), sK(19.2), s)) - .30 * ss(sK(20.6), sK(22.6), s);
    const vel = (vc, i) => { const s = i * ds; return Math.max(.35, Math.min(vc * lento(s), Math.sqrt(2 * 2.0 * s) + .35, Math.sqrt(2 * 1.05 * (L - s)) + .3)); };
    let a = 5, b = 40, vc = 14; for (let k = 0; k < 40; k++) { vc = (a + b) / 2; let t = CFG.espera; for (let i = 0; i < N; i++) t += ds / vel(vc, i); if (t > CFG.dur) a = vc; else b = vc; }
    const V = new Float32Array(N), tAc = new Float32Array(N + 1); tAc[0] = CFG.espera; for (let i = 0; i < N; i++) { V[i] = vel(vc, i); tAc[i + 1] = tAc[i] + ds / V[i]; }
    /* alabeo de viraje coordinado, suavizado */
    const up = new T.Vector3(0, 1, 0), b0 = new Float32Array(N), ban = new Float32Array(N), sd = new T.Vector3();
    for (let i = 0; i < N; i++) { const fa = F[(i - 6 + N) % N], fb = F[(i + 6) % N]; sd.crossVectors(F[i], up).normalize(); const k = fb.clone().sub(fa).dot(sd) / (12 * ds); b0[i] = cl(Math.atan(V[i] * V[i] * k / 9.81), -.5, .5) * ss(3, 12, P[i].y); }
    for (let i = 0; i < N; i++) { let s = 0; for (let j = -25; j <= 25; j++) s += b0[(i + j + N) % N]; ban[i] = s / 51; }
    const R = { L, N, ds, P, F, V, tAc, ban, vc, sK,
      tDe(s) { const f = cl(s / ds, 0, N - .001), i = Math.floor(f); return mz(tAc[i], tAc[i + 1], f - i); }, tK(k) { return R.tDe(sK(k)); },
      sDe(t) { if (t <= tAc[0]) return 0; if (t >= tAc[N]) return L; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tAc[m] <= t) lo = m; else hi = m; } return (lo + (t - tAc[lo]) / Math.max(1e-6, tAc[lo + 1] - tAc[lo])) * ds; },
      /* punto del mundo junto al recorrido: s metros de recorrido, «lat» metros a la derecha (negativo = izquierda) y «dy» de altura sobre los ojos */
      en(s, lat, dy, sal) { const f = (((s / ds) % N) + N) % N, i = Math.floor(f), j = (i + 1) % N, k = f - i, o = sal || new T.Vector3(); o.copy(P[i]).lerp(P[j], k); sd.set(-(F[i].z + (F[j].z - F[i].z) * k), 0, F[i].x + (F[j].x - F[i].x) * k).normalize(); return o.addScaledVector(sd, lat || 0).setY(o.y + (dy || 0)); },
      rumbo(s) { const i = Math.floor((((s / ds) % N) + N) % N); return Math.atan2(-F[i].x, -F[i].z); },
      cerca(x, z) { let d = 1e9; for (let i = 0; i < N; i += 4) { const q = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (q < d) d = q; } return Math.sqrt(d); } };
    return R; }

  /* ---------- sombreados propios: cielo, nubes, cascada, arcoíris, pompas ---------- */
  const NIEBLA_GL = 'uniform vec3 uFogC; uniform vec2 uFog; vec3 niebla(vec3 c, float d){ return mix(c, uFogC, smoothstep(uFog.x, uFog.y, d) * .96); }';
  const NUBE_V = `varying vec3 vN, vP; varying float vAlt, vD; attribute float alt;
    void main(){ vec3 p = position; vec3 n = normal;
      #ifdef USE_INSTANCING
        p = (instanceMatrix * vec4(p, 1.0)).xyz; n = normalize(mat3(instanceMatrix) * n);
      #endif
      vN = n; vP = p; vAlt = alt; vec4 mv = modelViewMatrix * vec4(p, 1.0); vD = length(mv.xyz); gl_Position = projectionMatrix * mv; }`;
  const NUBE_F = `precision highp float; varying vec3 vN, vP; varying float vAlt, vD; uniform vec3 uSol, uCam; uniform float uMar; ${NIEBLA_GL}
    float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
    void main(){ vec3 n = normalize(vN), v = normalize(uCam - vP); float d = dot(n, uSol), luz = mix(smoothstep(-.6, .9, d), smoothstep(.50, .84, d), uMar);
      vec3 c = mix(vec3(.86, .62, .76), vec3(1., .94, .80), luz); c = mix(c, vec3(.90, .62, .70), smoothstep(.15, -1., n.y) * .55);
      c = mix(c, c * mix(vec3(.80, .62, .84), vec3(1.04, 1.0, .96), smoothstep(.22, .8, vAlt)), uMar); if (uMar > .5) { float m = 1. - abs(2. * n1(vP.xz * .085) - 1.), m2 = 1. - abs(2. * n1(vP.xz * .21 + 7.) - 1.); float bz = m * .65 + m2 * .35; c = mix(c * vec3(.92, .78, .88), c, smoothstep(.25, .8, bz) * (1. - smoothstep(60., 420., vD)) + smoothstep(60., 420., vD)); }
      c += pow(1. - max(dot(n, v), 0.), 2.6) * .22 * vec3(1., .86, .62);
      gl_FragColor = vec4(niebla(c, vD), 1.);
      #include <encodings_fragment>
    }`;
  const CIELO_V = 'varying vec3 vD; uniform float uRadio; void main(){ vD = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * (mat3(modelMatrix) * (position * uRadio)), 1.0); }';
  const CIELO_F = `precision highp float; varying vec3 vD; uniform vec3 uSol, uFogC; uniform float uT;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main(){ vec3 v = normalize(vD); float e = v.y;
      vec3 c = mix(uFogC, vec3(.94, .58, .66), smoothstep(-.02, .22, e) * .8); c = mix(c, vec3(.52, .45, .80), smoothstep(.10, .55, e)); c = mix(c, vec3(.24, .30, .72), smoothstep(.45, 1., e) * .75);
      float s = max(dot(v, uSol), 0.); c += vec3(1., .78, .5) * pow(s, 5.) * .30 + vec3(1., .95, .8) * pow(s, 90.) * .5 + vec3(1.) * smoothstep(.9992, .9996, s) * 2.;
      /* cirros altos, muy suaves */
      vec2 q = v.xz / (e + .32) * 1.6 + vec2(uT * .004, 0.); float nb = n(q * vec2(1., 2.6)) * .55 + n(q * vec2(2.3, 5.)) * .3 + n(q * 7.) * .15;
      c = mix(c, vec3(1., .86, .80), smoothstep(.56, .86, nb) * smoothstep(.08, .42, e) * .55);
      c = mix(c, uFogC, smoothstep(.06, -.04, e));
      gl_FragColor = vec4(c, 1.);
      #include <encodings_fragment>
    }`;

  /* ---------- isla flotante: prado ondulado arriba y roca que se afila hacia abajo ---------- */
  function isla(T, K, TX, o) { const NA = o.na || 120, NR = o.nr || 30, NT = o.nr || 26, f1 = o.sem * 1.7, f2 = o.sem * 2.9, f3 = o.sem * 4.3;
    const borde = th => 1 + .10 * Math.sin(3 * th + f1) + .06 * Math.sin(7 * th + f2) + .035 * Math.sin(13 * th + f3);
    const r01 = (x, z) => { const th = Math.atan2(z / o.rz, x / o.rx); return Math.hypot(x / o.rx, z / o.rz) / borde(th); };
    const alto = (x, z) => o.alto ? o.alto(x, z) : 0;
    const cima = rejilla(T, NA, NR, (a, r) => { const th = a * TAU, b = borde(th), rr = Math.pow(r, .8), x = Math.cos(th) * o.rx * b * rr, z = Math.sin(th) * o.rz * b * rr; return [x, alto(x, z) * (1 - Math.pow(rr, 6)) - 3.2 * Math.pow(rr, 9), z]; }, true, true);
    { const p = cima.attributes.position, uv = cima.attributes.uv, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), m = fbm((x + o.x) / 38, (z + o.z) / 38, 91, 3), q = r01(x, z), s = 1 - .35 * ss(.9, 1, q); uv.setXY(i, (x + o.x) / 11, (z + o.z) / 11);
        col[i * 3] = mz(.86, 1.22, m) * s; col[i * 3 + 1] = mz(.9, 1.05, m) * s; col[i * 3 + 2] = mz(.95, .8, m) * s; } cima.setAttribute('color', new T.BufferAttribute(col, 3)); }
    /* v52.27 · base MACIZA: cono de roca con costillas verticales, columnas colgantes que sobresalen por debajo, raíces y lianas, y (en las grandes) una cascada; todo en UNA malla con color por vértice */
    const D = o.hondo, NC = 6 + (o.sem % 4) * 2, RID = [];
    const pal = (c, t, rid) => { const c0 = K(0x9fcf6a), c1 = K(0xfffaf2), c2 = K(0xffe2d6), c3 = K(0xd6b9e0); if (t < .05) c.copy(c0).lerp(c1, t / .05); else if (t < .5) c.copy(c1).lerp(c2, (t - .05) / .45); else c.copy(c2).lerp(c3, (t - .5) / .5); c.multiplyScalar((1.12 - .14 * t) * (.8 + .34 * rid)); };
    const bajo = rejilla(T, NA, NT, (a, t) => { const th = a * TAU, b = borde(th), n1 = fbm(a * 9, t * 3, o.sem + 5, 3, 9), n2 = fbm(a * 5, .3, o.sem + 9, 2, 5), n3 = fbm(a * 6, t * 2, o.sem + 3, 2, 6),
        rid = Math.abs(Math.sin(th * NC / 2 + n3 * 2.4)), sw = Math.sin(Math.PI * Math.min(1, t * 1.2));
      RID.push(rid); const rad = Math.pow(1 - t, .78) * (1 + (n1 - .5) * .42 * sw + (rid - .5) * .34 * sw);
      const x0 = Math.cos(th) * o.rx * b, z0 = Math.sin(th) * o.rz * b; return [x0 * rad, -3.2 - D * 1.3 * Math.pow(t, .8) * (.72 + n2 * .56), z0 * rad]; }, true, true);
    const P = [], U = [], C = [], I = [], N = []; let nv = 0;
    const fusiona = (g, col) => { const p = g.attributes.position, u = g.attributes.uv, ix = g.index.array; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); U.push(u.getX(i), u.getY(i)); col(i, p.getY(i)); } for (let i = 0; i < ix.length; i++) I.push(ix[i] + nv); nv += p.count; };
    const c = new T.Color(), per = Math.max(4, Math.round((o.rx + o.rz) * Math.PI / 26));
    { const u = bajo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * per, bajo.attributes.position.getY(i) / 26); }
    fusiona(bajo, (i) => { const j = (i / (NA + 1)) | 0; pal(c, j / NT, RID[i]); C.push(c.r, c.g, c.b); });
    const rr = semilla(Math.floor(o.sem * 977) + 13), ref = o.rx + o.rz;
    /* columnas colgantes */
    const ns = Math.max(2, Math.min(6, Math.round(ref / 55)));
    for (let k = 0; k < ns; k++) { const th = (k + rr() * .6) / ns * TAU + o.sem, t0 = .22 + rr() * .2, R0 = Math.pow(1 - t0, .78), fr = .4 + rr() * .12, cx = Math.cos(th) * o.rx * R0 * fr, cz = Math.sin(th) * o.rz * R0 * fr, y0 = -3.2 - D * 1.3 * Math.pow(t0, .8) * .9, r0 = Math.min(o.rx, o.rz) * R0 * (.2 + rr() * .08), len = D * (.7 + rr() * .7), sm = rr() * 50, nc = 5 + Math.floor(rr() * 4);
      const g = rejilla(T, 18, 9, (a, t) => { const q = a * TAU, ri = Math.abs(Math.sin(q * nc / 2 + t * 1.5 + sm)), rd = r0 * Math.pow(1 - t, .7) * (1 + .3 * (ri - .5) + .25 * (fbm(a * 6, t * 3, sm, 2, 6) - .5)) + .25 * (1 - t); return [cx + Math.cos(q) * rd, y0 - len * t, cz + Math.sin(q) * rd]; }, true, true);
      const ru = g.attributes.uv; for (let i = 0; i < ru.count; i++) ru.setXY(i, ru.getX(i) * Math.max(2, per / 3), ru.getY(i) * len / 26);
      fusiona(g, (i, y) => { const j = (i / 19) | 0; pal(c, Math.min(1, (-y - 3.2) / (D * 1.3)), .75 + .25 * Math.sin(j * 1.7 + i)); C.push(c.r, c.g, c.b); }); }
    /* raíces y lianas colgando del borde */
    const nr = Math.max(5, Math.round(ref / 14));
    for (let k = 0; k < nr; k++) { const th = rr() * TAU, b = borde(th), x0 = Math.cos(th) * o.rx * b * .95, z0 = Math.sin(th) * o.rz * b * .95, lia = rr() < .6, L = (lia ? 9 + rr() * 16 : 6 + rr() * 9) * (.6 + ref / 220), rw = (lia ? .35 : .5) + rr() * .2, sx = (rr() - .5) * 3, sz = (rr() - .5) * 3, ph = rr() * 6;
      const g = rejilla(T, 6, 7, (a, t) => { const q = a * TAU, rd = rw * (1 - .8 * t); return [x0 + sx * t + Math.sin(t * 3 + ph) * .7 + Math.cos(q) * rd, -3.4 - L * t, z0 + sz * t + Math.cos(t * 2.4 + ph) * .6 + Math.sin(q) * rd]; }, true, true);
      fusiona(g, (i) => { const j = (i / 7) | 0; if (lia) c.set(0x6fae4a).multiplyScalar(.85 + .3 * (j / 7)); else c.set(0x8a6a55); C.push(c.r * 1.6, c.g * 1.6, c.b * 1.6); }); }
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); bg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); bg.setAttribute('color', new T.Float32BufferAttribute(C, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); bg.setIndex(I);
    const G = new T.Group(); G.position.set(o.x, o.y, o.z); G.add(new T.Mesh(cima, o.mHierba), new T.Mesh(bg, o.mRoca)); G.userData = { r01 };
    /* cascada que cae del borde a la nube (solo islas grandes) */
    if (o.rx > 60) { const th = o.sem * 2.2, b = borde(th), x0 = Math.cos(th) * o.rx * b * .96, z0 = Math.sin(th) * o.rz * b * .96, W = 2.6 + ref / 80, L = D * 1.15, nx = Math.cos(th), nz = Math.sin(th);
      const cg = rejilla(T, 6, 14, (a, t) => { const w = (a - .5) * W * (1 + t * .8); return [x0 + nx * (t * 2.4 + 1.2) - nz * w, -2.6 - L * t, z0 + nz * (t * 2.4 + 1.2) + nx * w]; }, false, false), ccol = new Float32Array(cg.attributes.position.count * 3); for (let i = 0; i < ccol.length; i += 3) { ccol[i] = 1; ccol[i + 1] = .97; ccol[i + 2] = 1; } cg.setAttribute('color', new T.BufferAttribute(ccol, 3));
      const cm = new T.Mesh(cg, new T.MeshBasicMaterial({ color: 0xf2e6ff, vertexColors: true, transparent: true, opacity: .55, depthWrite: false, side: T.DoubleSide })); cm.renderOrder = 2; G.add(cm); }
    return { g: G, o, r01: (x, z) => r01(x - o.x, z - o.z), alto: (x, z) => { const q = Math.pow(r01(x - o.x, z - o.z), .8); return o.y + alto(x - o.x, z - o.z) * (1 - Math.pow(Math.min(1, q), 6)); } }; }

  /* ---------- piezas de animales y edificios ---------- */
  function torre(T, pz, x, z, r, h, y0, tejado, o2) { o2 = o2 || {}; const pf = [[r * 1.12, 0], [r, h * .06], [r * .94, h * .82], [r * 1.14, h * .86], [r * 1.14, h * .93], [r * .98, h * .93], [r * .98, h]].map(p => new T.Vector2(p[0], p[1]));
    pz.push([new T.LatheGeometry(pf, 28), o2.pared || 0xf6eadb, o => o.position.set(x, y0, z)], [new T.ConeGeometry(r * 1.32, r * (o2.pico || 2.6), 28), tejado, o => o.position.set(x, y0 + h + r * (o2.pico || 2.6) / 2, z)], [new T.SphereGeometry(r * .16, 12, 10), 0xffd23f, o => o.position.set(x, y0 + h + r * (o2.pico || 2.6) + r * .1, z)]);
    const nv = Math.max(1, Math.round(h / 9)); for (let k = 0; k < nv; k++) for (let j = 0; j < 3; j++) { const a = j * TAU / 3 + k * .9 + x; pz.push([new T.BoxGeometry(r * .3, r * .55, .25), 0x5a78c8, o => { o.position.set(x + Math.sin(a) * r * .96, y0 + h * (.3 + .5 * k / nv), z + Math.cos(a) * r * .96); o.rotation.y = a; }]); } }
  /* v52.29 · palacio de fantasía sobre una cima rocosa: alas amarilla y roja, torre del reloj de tejado rojo, torres redondas con cúpulas, almenas, arcos de herradura y ventanas apuntadas (inspiración, todo propio) */
  function gCastillo(T, K) { const pz = [], AMA = 0xffc83a, ROJ = 0xd9433b, OCRE = 0xe39a45, CRE = 0xfff0cf, TUR = 0x3fb0cf, ORO = 0xffd23f, ROC = 0x946e52, ROC2 = 0xb98e68, OSC = 0x4a3354, Y0 = 12;
    const cil = (x, z, r, y1, y2, c, r2, seg) => pz.push([new T.CylinderGeometry(r2 || r, r, y2 - y1, seg || 28), c, o => o.position.set(x, (y1 + y2) / 2, z)]);
    const caja = (x, y, z, w, h, d, c, ry) => pz.push([new T.BoxGeometry(w, h, d), c, o => { o.position.set(x, y, z); if (ry) o.rotation.y = ry; }]);
    const cono = (x, z, r, y1, h, c, seg, ry) => pz.push([new T.ConeGeometry(r, h, seg || 28), c, o => { o.position.set(x, y1 + h / 2, z); if (ry) o.rotation.y = ry; }]);
    const cupula = (x, z, r, y, c, alto) => { pz.push([new T.SphereGeometry(r, 28, 16, 0, TAU, 0, Math.PI / 2), c, o => { o.position.set(x, y, z); o.scale.y = alto || 1.25; }]); pz.push([new T.TorusGeometry(r * .98, r * .09, 8, 32), ORO, o => { o.position.set(x, y + .1, z); o.rotation.x = Math.PI / 2; }]); };
    const remate = (x, z, y, h) => { pz.push([new T.CylinderGeometry(.14, .14, h, 6), ORO, o => o.position.set(x, y + h / 2, z)], [new T.SphereGeometry(.55, 12, 10), ORO, o => o.position.set(x, y + h * .35, z)]); };
    /* almenas a lo largo de un lado */
    const almenas = (x0, z0, x1, z1, y, c) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / 2.4)), ang = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i <= n; i++) { const u = i / n; caja(x0 + (x1 - x0) * u, y + .8, z0 + (z1 - z0) * u, 1.3, 1.6, 1, c, ang); } };
    /* ventana apuntada: marco claro, hueco oscuro y remate de medio círculo */
    const ventana = (x, y, z, ry, w, h) => { const nx = Math.sin(ry), nz = Math.cos(ry), cir = (r, c, d, yy) => pz.push([new T.CylinderGeometry(r, r, .3, 14), c, o => { o.rotation.order = 'YXZ'; o.rotation.set(Math.PI / 2, ry, 0); o.position.set(x + nx * d, yy, z + nz * d); }]), cja = (ww, hh, c, d) => pz.push([new T.BoxGeometry(ww, hh, .3), c, o => { o.position.set(x + nx * d, y, z + nz * d); o.rotation.y = ry; }]);
      cja(w + .7, h + .7, CRE, .05); cir((w + .7) / 2, CRE, .05, y + (h + .7) / 2 - .35); cja(w, h, OSC, .2); cir(w / 2, OSC, .2, y + h / 2); };
    /* cima rocosa entre las nubes: peñasco de capas con riscos y bloques */
    { const pf = [[31, -6], [29, -1], [30, 3], [25, 6], [26, 9.5], [21, 11.4], [19.5, 12]].map(q => new T.Vector2(q[0], q[1])); pz.push([new T.LatheGeometry(pf, 22), (x, y, z) => { const k = .84 + .16 * Math.sin(y * 1.9 + x * .3) + .06 * Math.sin(z * .7); const c = new T.Color(ROC).lerp(new T.Color(ROC2), .5 + .5 * Math.sin(y * 1.3)); return [c.r * k, c.g * k, c.b * k]; }]);
      const rr = semilla(77); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + rr() * .3, rd = 20 + rr() * 8, sz = 2.6 + rr() * 3.2; pz.push([new T.DodecahedronGeometry(1, 0), rr() < .5 ? ROC : ROC2, o => { o.position.set(Math.sin(a) * rd, 3 + rr() * 7, Math.cos(a) * rd); o.scale.set(sz, sz * (.9 + rr() * .8), sz); o.rotation.set(rr() * 3, rr() * 3, rr() * 3); }]); }
      cil(0, 0, 20, Y0 - .6, Y0 + .4, CRE, 20.6, 40); }
    /* muralla de terraza con almenas y puerta de herradura */
    for (let i = 0; i < 40; i++) { const a = i * TAU / 40; if (Math.abs(((a + Math.PI) % TAU) - Math.PI) < .22) continue; caja(Math.sin(a) * 19.2, Y0 + 1.6, Math.cos(a) * 19.2, 2.2, 3.2, 1.2, OCRE, a); if (i % 2) caja(Math.sin(a) * 19.2, Y0 + 3.7, Math.cos(a) * 19.2, 1.2, 1.2, 1.1, CRE, a); }
    caja(0, Y0 + 5.2, 19.5, 9, 10.4, 4.4, ROJ); almenas(-4.2, 19.5, 4.2, 19.5, Y0 + 10.4, CRE);
    pz.push([new T.TorusGeometry(2.4, .5, 8, 24), CRE, o => o.position.set(0, Y0 + 5.6, 21.75)], [new T.CircleGeometry(2.3, 24), OSC, o => o.position.set(0, Y0 + 5.6, 21.74)], [new T.BoxGeometry(4.2, 5.6, .1), OSC, o => o.position.set(0, Y0 + 2.8, 21.74)]);
    /* ala amarilla larga (fachada principal) */
    caja(2, Y0 + 7, 1, 28, 14, 10, AMA); almenas(-12, 6, 16, 6, Y0 + 14, CRE); almenas(-12, -4, 16, -4, Y0 + 14, CRE); caja(2, Y0 + 14.2, 1, 28.4, .8, 10.4, OCRE);
    for (let i = 0; i < 6; i++) { ventana(-8 + i * 4.4, Y0 + 7.6, 6.05, 0, 1.7, 3.6); ventana(-8 + i * 4.4, Y0 + 7.6, -4.05, Math.PI, 1.7, 3.6); }
    /* ala roja con arcos */
    caja(13, Y0 + 8, -6, 14, 16, 9, ROJ); almenas(6, -1.5, 20, -1.5, Y0 + 16, CRE); caja(13, Y0 + 16.2, -6, 14.4, .8, 9.4, CRE);
    for (let i = 0; i < 3; i++) ventana(8.5 + i * 4.5, Y0 + 9.5, -1.45, 0, 1.6, 4.4);
    /* torre del reloj: cuadrada, amarilla, tejado de pirámide roja y mástil dorado (arriba del todo) */
    caja(0, Y0 + 20, 0, 8, 40, 8, AMA); caja(0, Y0 + 39.5, 0, 9.4, 1.4, 9.4, OCRE); almenas(-4.7, 4.7, 4.7, 4.7, Y0 + 40.2, CRE); almenas(-4.7, -4.7, 4.7, -4.7, Y0 + 40.2, CRE);
    pz.push([new T.ConeGeometry(7, 17, 4), ROJ, o => { o.position.set(0, Y0 + 40.5 + 8.5, 0); o.rotation.y = Math.PI / 4; }]); remate(0, 0, Y0 + 57, 8.5);
    pz.push([new T.CylinderGeometry(2.1, 2.1, .4, 24), CRE, o => { o.position.set(0, Y0 + 32, 4.25); o.rotation.x = Math.PI / 2; }], [new T.BoxGeometry(.25, 1.7, .3), OSC, o => o.position.set(0, Y0 + 32.6, 4.5)], [new T.BoxGeometry(1.3, .25, .3), OSC, o => o.position.set(.5, Y0 + 32, 4.5)]);
    ventana(0, Y0 + 22, 4.05, 0, 1.6, 4); ventana(0, Y0 + 22, -4.05, Math.PI, 1.6, 4);
    /* torre redonda roja de tejado ocre */
    cil(-8.5, 3, 3.6, Y0, Y0 + 30, ROJ); cil(-8.5, 3, 4.3, Y0 + 28, Y0 + 30.8, OCRE, 4.3); cono(-8.5, 3, 4.6, Y0 + 30.8, 6.7, OCRE); remate(-8.5, 3, Y0 + 37.4, 4); for (let i = 0; i < 4; i++) ventana(-8.5 + Math.sin(i * 1.57 + .8) * 3.55, Y0 + 20, 3 + Math.cos(i * 1.57 + .8) * 3.55, i * 1.57 + .8, 1.1, 3);
    /* torre de cúpula morisca amarilla con franjas turquesa */
    cil(8, 4.5, 4, Y0, Y0 + 24, AMA); for (let k = 0; k < 3; k++) cil(8, 4.5, 4.12, Y0 + 5 + k * 6, Y0 + 6 + k * 6, TUR); cil(8, 4.5, 4.7, Y0 + 24, Y0 + 25, OCRE); cupula(8, 4.5, 4.6, Y0 + 25, OCRE, 1.2); remate(8, 4.5, Y0 + 30.5, 7);
    /* torre esbelta con tejado cónico */
    cil(3.5, -8.5, 2.8, Y0, Y0 + 38, AMA); cil(3.5, -8.5, 3.5, Y0 + 36.5, Y0 + 38.5, ROJ, 3.5); cono(3.5, -8.5, 3.9, Y0 + 38.5, 6.5, ROJ); remate(3.5, -8.5, Y0 + 44.5, 4.2); for (let k = 0; k < 3; k++) ventana(3.5 + Math.sin(k * 2.1) * 2.75, Y0 + 28, -8.5 + Math.cos(k * 2.1) * 2.75, k * 2.1, .9, 2.8);
    /* torrecilla con cúpula turquesa */
    cil(-5, -7.5, 2.4, Y0, Y0 + 20, OCRE); cupula(-5, -7.5, 2.9, Y0 + 20, TUR, 1.3); remate(-5, -7.5, Y0 + 23.6, 3.6);
    /* mirador redondeado en la esquina de la terraza, con cúpula amarilla */
    cil(-15, -9, 3, Y0, Y0 + 13, ROJ); cupula(-15, -9, 3.5, Y0 + 13, AMA, 1.1); remate(-15, -9, Y0 + 17, 3);
    return fusion(T, K, pz); }
  function gBallena(T, K) { const lomo = K(0x8d92dc), panza = K(0xfff0e4), col = new T.Color(), perfil = t => Math.pow(Math.sin(Math.PI * Math.pow(cl(t, 0, 1), .62)), .72);
    const cuerpo = rejilla(T, 40, 30, (a, t) => { const an = a * TAU, r = perfil(t * .93 + .003), sy = Math.cos(an), w = .21 * r, h = (sy > 0 ? .17 : .15) * r; return [Math.sin(an) * w, sy * h + .02 * Math.sin(t * Math.PI), -.5 + t * .93]; }, true, false);
    const pz = [[cuerpo, (x, y, z, nx, ny) => { const k = ss(-.55, .05, ny - (z < -.2 ? .25 * (-.2 - z) / .3 : 0)), surco = (ny < -.3 && z < .12) ? (.9 + .1 * ss(-.4, .4, Math.sin(Math.atan2(x, -y) * 26))) : 1; col.copy(panza).multiplyScalar(surco).lerp(lomo, k); return [col.r, col.g, col.b]; }, null]];
    [-1, 1].forEach(s => { pz.push([new T.SphereGeometry(1, 20, 14), 0x7f84d2, o => { o.position.set(s * .25, -.07, -.14); o.scale.set(.15, .03, .07); o.rotation.set(.0, s * -.5, s * -.45); }],
      [new T.SphereGeometry(.024, 14, 10), 0xffffff, o => o.position.set(s * .168, .03, -.33)], [new T.SphereGeometry(.014, 12, 8), 0x10131c, o => o.position.set(s * .182, .032, -.338)], [new T.SphereGeometry(.005, 8, 6), 0xffffff, o => o.position.set(s * .192, .04, -.343)],
      [new T.SphereGeometry(1, 14, 10), 0xff9ec0, o => { o.position.set(s * .176, -.025, -.31); o.scale.set(.008, .022, .03); }]); });
    pz.push([new T.SphereGeometry(1, 16, 10), 0x7f84d2, o => { o.position.set(0, .15, .1); o.scale.set(.012, .04, .07); o.rotation.x = -.5; }]);
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(.05, .02, .16, .0, .24, .10); sh.bezierCurveTo(.16, .09, .08, .1, 0, .06); sh.bezierCurveTo(-.08, .1, -.16, .09, -.24, .10); sh.bezierCurveTo(-.16, 0, -.05, .02, 0, 0);
    const gc = new T.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: true, bevelThickness: .02, bevelSize: .012, bevelSegments: 5, curveSegments: 20 }); gc.rotateX(Math.PI / 2); gc.translate(0, .006, -.01);
    /* v52.1 · la cola ya no es un palo plano de canto: más gruesa, con las puntas curvadas hacia arriba como una aleta de verdad */ { const q = gc.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i); q.setY(i, q.getY(i) + Math.min(.09, x * x * 1.5)); } gc.computeVertexNormals(); }
    return { cuerpo: fusion(T, K, pz), cola: fusion(T, K, [[gc, 0x6c7bd6, null]]) }; }
  /* ================= el viaje ================= */
  function monta(S, op) { op = op || {}; const T = THREE, raiz = op.raiz || '../', tira = [], DUR = CFG.dur;
    const K = h => { const c = new T.Color(h); return T.sRGBEncoding ? c.convertSRGBToLinear() : c; };
    const V3 = (x, y, z) => new T.Vector3(x, y, z), rnd = semilla(20261207), o3 = new T.Object3D(), solV = V3(SOL[0], SOL[1], SOL[2]).normalize();
    const W = new T.Group(); W.matrixAutoUpdate = false; S.add(W);   /* el mundo */
    const C = new T.Group(); S.add(C);                                /* el ultraligero, Mevi y lo que vuela contigo */
    const REF = {}, CASC = []; let VIDA = null, CIELO = null, AERO = null, FAUNA = null, PUEBLO = null, EXTRA = null, listo = false, enNube = 0, enSuelo = 1; let fin = false, pausa = false, tt = 0, acabado = false, yaw = 0, MV = null, SN = null, tReloj = 0, cuenta = 3;
    const fondoAntes = S.background, envAntes = S.environment, nieblaAntes = S.fog; const cN = K(NIEBLA); S.background = cN.clone(); S.fog = new T.Fog(cN.clone(), 380, 1500);
    const env = reflejos(T, op.R, tira); if (env) S.environment = env;
    const R = recorrido(T), TX = texturas(T, tira), sK = R.sK, tK = R.tK;
    const UF = { uFogC: { value: cN }, uFog: { value: new T.Vector2(380, 1500) }, uSol: { value: solV }, uCam: { value: V3(0, 0, 0) } };
    const std = o => new T.MeshStandardMaterial(Object.assign({ envMap: env, envMapIntensity: .45, roughness: .8 }, o)), mVC = std({ vertexColors: true, roughness: .72 }), mVC2 = std({ vertexColors: true, roughness: .72, side: T.DoubleSide });
    const inst = (g, m, n) => { const I = new T.InstancedMesh(g, m, n); I.frustumCulled = false; W.add(I); return I; };
    const pon = (I, i, x, y, z, sx, sy, sz, ry, col) => { o3.position.set(x, y, z); o3.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); o3.rotation.set(0, ry || 0, 0); o3.updateMatrix(); I.setMatrixAt(i, o3.matrix); if (col) I.setColorAt(i, col); };

    /* --- luz --- */
    W.add(new T.HemisphereLight(K(0xe4dcff), K(0xffd9c8), env ? .5 : .95)); const sol = new T.DirectionalLight(K(0xffe0b4), 1.05); sol.position.copy(solV).multiplyScalar(100); W.add(sol, sol.target);
    C.add(new T.HemisphereLight(K(0xe4dcff), K(0xffd9c8), env ? .3 : .8)); const solC = new T.DirectionalLight(K(0xffe0b4), .9); C.add(solC, solC.target);

    /* --- cielo --- */
    const uCielo = Object.assign({ uRadio: { value: 500 }, uT: { value: 0 } }, UF), cielo = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({ uniforms: uCielo, vertexShader: CIELO_V, fragmentShader: CIELO_F, side: T.BackSide, depthTest: false, depthWrite: false }));
    cielo.frustumCulled = false; cielo.renderOrder = -10; W.add(cielo);

    /* --- mar de nubes: un campo de borreguitos bajo el recorrido --- */
    const nubeMat = mar => new T.ShaderMaterial({ uniforms: Object.assign({ uMar: { value: mar } }, UF), vertexShader: NUBE_V, fragmentShader: NUBE_F });
    const altoMar = (x, z) => { const b1 = 1 - Math.abs(2 * vn(x / 105, z / 105, 501) - 1), b2 = 1 - Math.abs(2 * vn(x / 41, z / 41, 502) - 1), b3 = 1 - Math.abs(2 * vn(x / 19, z / 19, 503) - 1); return [MAR_Y + 17 * Math.pow(b1, 1.3) + 8 * b2 * (.4 + .6 * b1) + 3 * b3, b1 * .6 + b2 * .4]; };
    { const NM = 112, TAM = 3000, g = new T.PlaneGeometry(TAM, TAM, NM, NM); g.rotateX(-Math.PI / 2); g.translate(-330, 0, -30); const p = g.attributes.position, alt = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) { const h = altoMar(p.getX(i), p.getZ(i)); p.setY(i, h[0]); alt[i] = h[1]; } g.setAttribute('alt', new T.BufferAttribute(alt, 1)); g.computeVertexNormals(); const m = new T.Mesh(g, nubeMat(1)); m.frustumCulled = false; W.add(m);
      const lejos = new T.Mesh(new T.RingGeometry(1400, 6000, 48, 1), nubeMat(0)); lejos.geometry.rotateX(-Math.PI / 2); lejos.geometry.setAttribute('alt', new T.BufferAttribute(new Float32Array(lejos.geometry.attributes.position.count).fill(1), 1)); lejos.position.set(-330, MAR_Y + 9, -30); lejos.frustumCulled = false; W.add(lejos); }

    /* --- cúmulos: racimos de bolas lisas, repartidos por cubos para que solo se dibujen los que se ven --- */
    const NUBES = []; const nube = (x, y, z, s, n) => { const r = semilla(Math.round(Math.abs(x * 13 + z * 7 + y * 3)) + 11); for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.pow(r(), .7), rr = s * (.34 + r() * .3) * (1 - d * .35); NUBES.push([x + Math.cos(a) * d * s * 1.05, y + (r() - .2) * s * .36 + rr * .25, z + Math.sin(a) * d * s * .75, rr, .8 + r() * .1]); } };
    for (let k = 0, t = 0; k < 36 && t < 4000; t++) { const x = -330 + (rnd() - .5) * 1700, z = -30 + (rnd() - .5) * 1900, d = R.cerca(x, z); if (d < 70) continue; const y = -22 + rnd() * rnd() * 120; nube(x, y, z, 22 + rnd() * 34, 6 + Math.floor(rnd() * 3)); k++; }
    /* la nube que atraviesas antes del arcoíris, y los pies del arcoíris */
    const sVelo = sK(13.15), pVelo = R.en(sVelo, 0, 0); nube(pVelo.x - 6, pVelo.y - 14, pVelo.z, 46, 14); nube(pVelo.x + 30, pVelo.y + 4, pVelo.z + 20, 30, 9); nube(pVelo.x - 34, pVelo.y + 2, pVelo.z - 16, 28, 9);
    const sArco = sK(14.05), pArco = R.en(sArco, 0, 0), hArco = R.rumbo(sArco), R_ARCO = 78; [-1, 1].forEach(sg => { const p = R.en(sArco, sg * (R_ARCO - 4), 0); nube(p.x, MAR_Y + 26, p.z, 26, 10); });

    /* --- materiales del suelo --- */
    TX.hierba.c.repeat.set(1, 1); const mHierba = std({ map: TX.hierba.c, normalMap: TX.hierba.n, normalScale: new T.Vector2(.9, .9), vertexColors: true, roughness: .88, envMapIntensity: .25 }), mRoca = std({ vertexColors: true, roughness: 1, envMapIntensity: .3, color: K(0xdcd2dc), map: (() => {
      /* v52.1 · las bases de las islas ya no son conos blancos lisos: roca-nube suave con vetas y manchas (se repite sin costuras) */
      const r = semilla(4242), t = lienzo(T, 256, 256, (x, w, h) => { x.fillStyle = '#e4d9df'; x.fillRect(0, 0, w, h); const cols = ['rgba(176,156,190,', 'rgba(205,176,170,', 'rgba(150,140,170,', 'rgba(250,240,236,'];
        const mancha = (cx, cy, rr, c, a) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const g = x.createRadialGradient(cx + dx, cy + dy, 0, cx + dx, cy + dy, rr); g.addColorStop(0, c + a + ')'); g.addColorStop(1, c + '0)'); x.fillStyle = g; x.fillRect(cx + dx - rr, cy + dy - rr, rr * 2, rr * 2); } };
        for (let i = 0; i < 110; i++) mancha(r() * w, r() * h, 14 + r() * 38, cols[Math.floor(r() * 4)], .22 + r() * .25);
        for (let j = 0; j < 9; j++) { const y0 = (j + r() * .6) * h / 9; x.strokeStyle = 'rgba(120,100,140,' + (.1 + r() * .1) + ')'; x.lineWidth = 2 + r() * 4; x.beginPath(); for (let i = 0; i <= 16; i++) { const yy = y0 + Math.sin(i / 16 * TAU * 2 + j) * 5; if (i) x.lineTo(i * w / 16, yy); else x.moveTo(0, yy); } x.stroke(); }
        for (let i = 0; i < 360; i++) { x.fillStyle = 'rgba(' + (r() < .5 ? '110,95,125,' : '255,250,245,') + (.12 + r() * .18) + ')'; x.beginPath(); x.arc(r() * w, r() * h, .8 + r() * 2.2, 0, TAU); x.fill(); } }, tira); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })() });

    /* --- islas: la de Mevi (pista y estación), la granja y la del castillo, más unos islotes lejanos --- */
    const CASA = isla(T, K, TX, { x: 0, y: 0, z: 45, rx: 100, rz: 245, hondo: 75, sem: 1, mHierba, mRoca, na: 160, alto: (x, z) => 11 * fbm((x + 300) / 55, (z + 300) / 55, 7, 3) * ss(15, 60, Math.abs(x)) });
    const GRANJA = isla(T, K, TX, { x: -330, y: 21, z: -462, rx: 118, rz: 86, hondo: 62, sem: 2, mHierba, mRoca, alto: (x, z) => 6 * fbm((x + 500) / 45, (z + 500) / 45, 17, 3) - 1.5 });
    const REINO = isla(T, K, TX, { x: -338, y: 2, z: 282, rx: 70, rz: 64, hondo: 135, sem: 3, mHierba, mRoca, alto: (x, z) => 9 * ss(62, 20, Math.hypot(x, z)) + 3 * fbm((x + 90) / 30, (z + 90) / 30, 27, 3) });
    const ISLAS = [CASA, GRANJA, REINO]; ISLAS.forEach(I => { const o = I.o, n = Math.round((o.rx + o.rz) / 22); for (let k = 0; k < n; k++) { const a = k / n * TAU + o.sem; nube(o.x + Math.cos(a) * o.rx * .93, o.y - 20 - (k % 3) * 5, o.z + Math.sin(a) * o.rz * .93, 15 + (k % 2) * 5, 3); } });   /* v52.1 · más abajo: las bolas asomaban por la hierba del borde como óvalos blancos planos */   /* v43.7 · las islas flotan sobre nube, no sobre roca */ ISLAS.forEach(i => W.add(i.g));
    const ISLOTES = []; [[-120, 30, -150, 26, 4], [-470, 44, -170, 30, 5], [-250, 12, 40, 34, 6], [-820, 30, -260, 32, 7], [-470, 52, 60, 24, 8], [130, 36, -330, 28, 9], [-800, 18, 240, 36, 10], [-120, 46, 560, 30, 11], [-560, 60, -640, 34, 12], [160, 24, 380, 26, 13]].forEach(q => { const i = isla(T, K, TX, { x: q[0], y: q[1], z: q[2], rx: q[3], rz: q[3] * .85, hondo: q[3] * 1.5, sem: q[4], mHierba, mRoca, na: 56, nr: 12, alto: (x, z) => 5 * ss(q[3], 0, Math.hypot(x, z)) }); W.add(i.g); ISLOTES.push(i); nube(q[0] + 8, q[1] - q[3] * 1.3, q[2], q[3] * .8, 7); });

    /* --- la pista de hierba segada con sus balizas --- */
    { const tx = lienzo(T, 128, 1024, (x, w, h) => { for (let i = 0; i < 32; i++) { x.fillStyle = i % 2 ? '#67c24c' : '#79cf5a'; x.fillRect(0, i * 32, w, 32); } x.fillStyle = 'rgba(255,255,255,.92)'; x.fillRect(5, 0, 5, h); x.fillRect(w - 10, 0, 5, h); for (let i = 0; i < 16; i++) x.fillRect(w / 2 - 2.5, i * 64 + 12, 5, 34); }, tira); tx.wrapT = T.RepeatWrapping; tx.repeat.set(1, 3);
      const p = new T.Mesh(new T.PlaneGeometry(15, 372), std({ map: tx, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, envMapIntensity: .2 })); p.rotation.x = -Math.PI / 2; p.position.set(0, .06, 45); W.add(p); }

    /* --- la estación: un hangar de rayas abierto por los dos lados, con tarima, guirnalda de luces y torre de control. De aquí sales y aquí vuelves --- */
    const LUCES = std({ color: 0xffffff, emissive: K(0xffd98a), emissiveIntensity: 1.6, roughness: .4 });
    { const tx = lienzo(T, 1024, 512, (x, w, h) => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#fff8ee' : '#ff4d6d'; x.fillRect(i * w / 12, 0, w / 12 + 1, h); } x.fillStyle = 'rgba(0,0,0,.08)'; for (let j = 0; j < 8; j++) x.fillRect(0, j * 64, w, 3); }, tira);
      const tin = lienzo(T, 512, 512, (x, w, h) => { x.fillStyle = '#f3e3c6'; x.fillRect(0, 0, w, h); x.fillStyle = '#b98a55'; for (let j = 0; j < 9; j++) x.fillRect(0, j * 64 - 6, w, 12); x.fillStyle = 'rgba(140,100,60,.25)'; for (let i = 0; i < 16; i++) x.fillRect(i * 32, 0, 2, h); }, tira);
      const g = new T.CylinderGeometry(10, 10, 30, 48, 1, true, -Math.PI / 2, Math.PI); g.rotateX(-Math.PI / 2); const fuera = new T.Mesh(g, std({ map: tx, roughness: .55, envMapIntensity: .5 })), dentro = new T.Mesh(g, std({ map: tin, roughness: .85, side: T.BackSide })); dentro.scale.set(.985, .985, 1);
      const H = new T.Group(); H.position.set(0, 0, 62); H.add(fuera, dentro); W.add(H);
      const tar = lienzo(T, 256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = ['#c9965c', '#b98549', '#d1a268'][i % 3]; x.fillRect(i * 32, 0, 31, h); } x.fillStyle = 'rgba(70,40,10,.35)'; for (let i = 0; i < 8; i++) x.fillRect(i * 32 + 31, 0, 1, h); }, tira); tar.wrapS = tar.wrapT = T.RepeatWrapping; tar.repeat.set(4, 6);
      const suelo = new T.Mesh(new T.PlaneGeometry(19.4, 30), std({ map: tar, roughness: .8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = .1; H.add(suelo); REF.suelo = suelo;
      const pz = []; [-15, 15].forEach(z => { pz.push([new T.TorusGeometry(10, .28, 10, 48, Math.PI), 0xffd23f, o => o.position.set(0, 0, z)]); }); for (let k = -1; k <= 1; k++) pz.push([new T.TorusGeometry(9.8, .16, 8, 48, Math.PI), 0xb98a55, o => o.position.set(0, 0, k * 7.5)]);
      /* cartel de letras de colores sobre la boca: M E V I  S K Y */
      H.add(new T.Mesh(fusion(T, K, pz), mVC));
      const cartel = lienzo(T, 1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '900 165px Russo, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = 'MEVI SKY', cw = 112; for (let i = 0; i < L.length; i++) { x.lineWidth = 22; x.strokeStyle = '#ffffff'; x.strokeText(L[i], w / 2 + (i - 3.5) * cw, h / 2 + 8); x.fillStyle = css(PALETA[i % 8]); x.fillText(L[i], w / 2 + (i - 3.5) * cw, h / 2 + 8); } }, tira); if (ORMUNDOS.rotuloLogo) ORMUNDOS.rotuloLogo(cartel, 'mevisky', null, [.02, .02, .98, .98]);   /* v45.5 · el logo de MEVI SKY sobre el hangar */
      [-15.2, 15.2].forEach(z => { const c = new T.Mesh(new T.PlaneGeometry(15, 3.75), new T.MeshBasicMaterial({ map: cartel, transparent: true, alphaTest: .4, side: T.DoubleSide })); c.position.set(0, 12.2, z); if (z < 0) c.rotation.y = Math.PI; H.add(c); });
      /* guirnalda de bombillas por dentro */
      const nb = 60, B = new T.InstancedMesh(new T.SphereGeometry(.11, 10, 8), LUCES, nb); for (let i = 0; i < nb; i++) { const u = i / (nb - 1), a = Math.PI * (.08 + .84 * ((i % 20) / 19)), z = -12 + Math.floor(i / 20) * 12; o3.position.set(Math.cos(a) * 9.3, Math.sin(a) * 9.3 - .5 * Math.sin(Math.PI * ((i % 20) / 19) * 5) ** 2, z); o3.scale.setScalar(1); o3.rotation.set(0, 0, 0); o3.updateMatrix(); B.setMatrixAt(i, o3.matrix); } H.add(B);
      /* torre de control con su manga de viento */
      const tz = []; torre(T, tz, 0, 0, 2.6, 13, 0, 0x35c9f2, { pico: 1.6 }); tz.push([new T.CylinderGeometry(3.4, 3.0, 2.6, 28), 0x9fdcff, o => o.position.y = 11.2], [new T.CylinderGeometry(.12, .12, 9, 8), 0xdfe3e8, o => o.position.set(9, 4.5, -4)]);
      const tc = new T.Mesh(fusion(T, K, tz), mVC); tc.position.set(-21, CASA.alto(-21, 40), 40); W.add(tc); }
    const manga = new T.Mesh(rejilla(T, 16, 8, (a, t) => { const r = mz(.55, .22, t); return [t * 3.4, Math.cos(a * TAU) * r, Math.sin(a * TAU) * r]; }, true), std({ map: lienzo(T, 64, 16, (x, w, h) => { for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#ff4d6d'; x.fillRect(0, i * h / 5, w, h / 5 + 1); } }, tira), side: T.DoubleSide, roughness: .7 }));
    { const u = manga.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i), 1 - u.getY(i)); manga.position.set(-12, CASA.alto(-12, 36) + 9, 36); W.add(manga); }

    /* --- banderines a los lados de la pista --- */
    { const pts = []; for (let z = -120; z <= 30; z += 30) pts.push(z); const np = pts.length * 2, postes = inst(new T.CylinderGeometry(.09, .12, 5.2, 8), std({ color: K(0xf6eadb), roughness: .6 }), np), tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-.42, 0, 0, .42, 0, 0, 0, -.95, 0], 3)); tri.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
      const nf = (pts.length - 1) * 2 * 12, F = inst(tri, new T.MeshBasicMaterial({ side: T.DoubleSide }), nf); let k = 0, kp = 0; [-11.5, 11.5].forEach(x => pts.forEach((z, i) => { pon(postes, kp++, x, 2.6, z, 1); if (i) for (let j = 0; j < 12; j++) { const u = (j + .5) / 12; o3.position.set(x, 5.1 - Math.sin(Math.PI * u) * 1.2, pts[i - 1] + u * 30); o3.rotation.set(0, Math.PI / 2, 0); o3.scale.setScalar(1); o3.updateMatrix(); F.setMatrixAt(k, o3.matrix); F.setColorAt(k, K(PALETA[(k * 3) % 8])); k++; } })); }

    /* --- v43.4 · árboles, casas, molino, granja, ovejas, conejos, hierba y flores los pone onride-mevisky-vida.js cuando llegan sus recursos (ver más abajo) --- */
    const agua = std({ color: K(0x2fa8e6), roughness: .32, metalness: 0, envMapIntensity: .22, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), orilla = std({ color: K(0xf1e2b8), roughness: .95, envMapIntensity: .1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });   /* v52.1 · estanques: azul sin reflejo de cielo (antes salían como óvalos blancos) con orilla de arena */
    /* cascadas que caen al mar de nubes */
    const uCas = Object.assign({ uT: { value: 0 } }, UF), mCas = new T.ShaderMaterial({ uniforms: uCas, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 vU; varying float vD; void main(){ vU = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = length(mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: `precision highp float; varying vec2 vU; varying float vD; uniform float uT; ${NIEBLA_GL}
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ float v = 1. - vU.y, s = n(vec2(vU.x * 9., v * 5. - uT * 1.6)) * .6 + n(vec2(vU.x * 23., v * 11. - uT * 2.6)) * .4; vec3 c = mix(vec3(.20, .62, .96), vec3(1.), smoothstep(.35, .75, s) * .8 + v * .25);
          float a = smoothstep(0., .12, vU.x) * smoothstep(1., .88, vU.x) * (1. - smoothstep(.93, 1., v)) * (.84 + .16 * s) * smoothstep(0., .03, v + .02); gl_FragColor = vec4(niebla(c, vD * .55), a);
          #include <encodings_fragment>
        }` });
    /* v52.1 · cascadas con volumen: dos láminas en cruz (de canto ya no es un hilo), pie ensanchado con bruma/espuma de bolas blandas y estanque con orilla */
    const texEsp = lienzo(T, 128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.45, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, tira), mEsp = new T.SpriteMaterial({ map: texEsp, transparent: true, depthWrite: false, fog: false, color: 0xf4fbff });
    const cascada = (I, ang, ancho, alto) => { const o = I.o, th = ang, b = 1 + .10 * Math.sin(3 * th + o.sem * 1.7) + .06 * Math.sin(7 * th + o.sem * 2.9) + .035 * Math.sin(13 * th + o.sem * 4.3), ex = Math.cos(th) * o.rx * b, ez = Math.sin(th) * o.rz * b, nx = Math.cos(th), nz = Math.sin(th), tx = -nz, tz = nx;
      const px = o.x + ex * .86, pz = o.z + ez * .86, py = I.alto(px, pz) + .25; const lago = new T.Mesh(new T.CircleGeometry(ancho * 1.5, 40), agua); lago.rotation.x = -Math.PI / 2; lago.scale.y = .8; lago.rotation.z = -th; lago.position.set(px, py, pz); W.add(lago);
      const ori = new T.Mesh(new T.CircleGeometry(ancho * 1.85, 40), orilla); ori.rotation.x = -Math.PI / 2; ori.scale.y = .8; ori.rotation.z = -th; ori.position.set(px, py - .06, pz); W.add(ori); CASC.push([o.x + ex, o.z + ez]);
      const yv = v => v < .11 ? py : py - 3.2 * ss(.11, .2, v) - alto * Math.pow(Math.max(0, v - .14), 1.5), dv = v => (.86 + .14 * Math.min(1, v * 9)) + Math.sqrt(Math.max(0, v - .1)) * .09;
      const g = rejilla(T, 6, 28, (u, v) => { const w = ancho * (1 + v * .7 + .45 * ss(.78, 1, v)) * (u - .5), d = dv(v); return [o.x + ex * d + tx * w, yv(v), o.z + ez * d + tz * w]; }); const m = new T.Mesh(g, mCas); m.renderOrder = 3; m.frustumCulled = false; W.add(m);
      const g2 = rejilla(T, 6, 28, (u, v) => { const w = ancho * .62 * (1 + v * .7 + .3 * ss(.78, 1, v)) * (u - .5), d = dv(v); return [o.x + ex * d + nx * w, yv(v), o.z + ez * d + nz * w]; }); const m2 = new T.Mesh(g2, mCas); m2.renderOrder = 3; m2.frustumCulled = false; W.add(m2);
      /* bruma y espuma al pie y en el labio */ const dF = dv(1), fx = o.x + ex * dF, fz = o.z + ez * dF, fy = yv(1), rr = semilla(Math.round(Math.abs(fx * 7 + fz * 3)) + 5);
      for (let k = 0; k < 7; k++) { const sp = new T.Sprite(mEsp), a = rr() * TAU, q = rr(); sp.position.set(fx + Math.cos(a) * ancho * .7 * q, fy + 1 + k * ancho * .22, fz + Math.sin(a) * ancho * .7 * q); sp.scale.setScalar(ancho * (2.9 - k * .22) * (.8 + rr() * .4)); sp.renderOrder = 4; if (ESPQ) ESPQ.push(sp); else W.add(sp); }
      for (let k = 0; k < 3; k++) { const sp = new T.Sprite(mEsp); sp.position.set(o.x + ex * dv(.11) + tx * (k - 1) * ancho * .3, py + .5, o.z + ez * dv(.11) + tz * (k - 1) * ancho * .3); sp.scale.setScalar(ancho * .7); sp.renderOrder = 4; if (ESPQ) ESPQ.push(sp); else W.add(sp); }
      nube(o.x + ex * 1.05, py - alto * .78, o.z + ez * 1.05, ancho * 2.2, 7); };
    const ESPQ = window.ORQ && ORQ.gafas ? [] : null;   /* gafas (fase 3): la bruma de las cascadas, las mismas 40 manchas siempre de cara, en una sola llamada */
    cascada(GRANJA, 1.15, 8, 70); cascada(REINO, 2.2, 6.5, 90); cascada(REINO, 5.3, 5.5, 90); cascada(CASA, 3.2, 8, 80);
    if (ESPQ && ESPQ.length) { const mB = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: texEsp }, tinte: { value: new T.Color(0xf4fbff) } },
        vertexShader: 'varying vec2 vU; void main(){ vU = uv; vec4 mv = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.); mv.xy += position.xy * length(instanceMatrix[0].xyz); gl_Position = projectionMatrix * mv; }',
        fragmentShader: 'uniform sampler2D map; uniform vec3 tinte; varying vec2 vU; void main(){ vec4 t = texture2D(map, vU); gl_FragColor = vec4(tinte * t.rgb, t.a);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' });
      const IE = new T.InstancedMesh(new T.PlaneGeometry(1, 1), mB, ESPQ.length); ESPQ.forEach((sp, i) => { sp.updateMatrix(); IE.setMatrixAt(i, sp.matrix); }); IE.frustumCulled = false; IE.renderOrder = 4; IE.name = 'brumaQ'; W.add(IE); }

    /* --- el castillo de cuento, con banderas y cometas --- */
    const cas = new T.Mesh(gCastillo(T, K), mVC2); cas.position.set(REINO.o.x, REINO.alto(REINO.o.x, REINO.o.z) - .6, REINO.o.z); cas.rotation.y = Math.atan2(-400 + 338, 380 - 282); W.add(cas); REF.cas = cas;
    const COM = []; { const sh = new T.Shape(); sh.moveTo(0, 1.5); sh.lineTo(1, 0); sh.lineTo(0, -1.9); sh.lineTo(-1, 0); sh.lineTo(0, 1.5); const gk = new T.ShapeGeometry(sh), lazo = new T.BufferGeometry(); lazo.setAttribute('position', new T.Float32BufferAttribute([-.5, .25, 0, 0, 0, 0, -.5, -.25, 0, .5, .25, 0, .5, -.25, 0, 0, 0, 0], 3)); lazo.computeVertexNormals();
      [[0, 78, 0], [-40, 60, 26], [34, 66, -30], [-16, 92, -44], [48, 84, 30]].forEach((q, i) => { const g = new T.Group(), c = K(PALETA[(i * 3) % 8]), c2 = K(PALETA[(i * 3 + 4) % 8]), m = new T.Mesh(gk, new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.scale.setScalar(2.6); g.add(m);
        const cruz = new T.Mesh(gk.userData.cruz || (gk.userData.cruz = new T.PlaneGeometry(.18, 8.6)), new T.MeshBasicMaterial({ color: c2, side: T.DoubleSide })); cruz.position.set(0, -.5, .02); g.add(cruz); const cola = []; for (let k = 0; k < 7; k++) { const l = new T.Mesh(lazo, new T.MeshBasicMaterial({ color: k % 2 ? c : c2, side: T.DoubleSide })); l.scale.setScalar(1.3); g.add(l); cola.push(l); }
        g.position.set(REINO.o.x + q[0], q[1], REINO.o.z + q[2]); W.add(g); const an = i * 1.3 + 2.1, ax = REINO.o.x + Math.cos(an) * (30 + i * 2.5), az = REINO.o.z + Math.sin(an) * (26 + i * 2.5), ay = REINO.alto(ax, az) + .25;
        /* v52.1 · cada cometa lleva su cuerda blanca hasta un carrete en la hierba */ const carrete = new T.Mesh(new T.CylinderGeometry(.35, .35, .4, 10), new T.MeshBasicMaterial({ color: c2 })); carrete.position.set(ax, ay + .2, az); W.add(carrete); const cuerda = new T.Mesh(COM.gCu || (COM.gCu = new T.CylinderGeometry(.045, .045, 1, 4)), COM.mCu || (COM.mCu = new T.MeshBasicMaterial({ color: 0xffffff }))); cuerda.frustumCulled = false; W.add(cuerda); COM.push({ g, cola, p0: g.position.clone(), f: i * 1.9, cuerda, anc: V3(ax, ay + .4, az) }); }); }
    const BAND = []; { const gf = rejilla(T, 8, 2, (u, v) => [u * 3.2, (v - .5) * 1.7 * (1 - u * .55), 0]); [[0, 77.5, 0, 0], [-8.5, 49.5, 3, 5], [8, 43.5, 4.5, 2], [3.5, 56.5, -8.5, 7], [-5, 38.5, -7.5, 1]].forEach(q => { const m = new T.Mesh(gf, new T.MeshBasicMaterial({ color: K(PALETA[q[3]]), side: T.DoubleSide })); const d = V3(q[0], q[1], q[2]).applyAxisAngle(V3(0, 1, 0), cas.rotation.y); m.position.set(cas.position.x + d.x, cas.position.y + d.y, cas.position.z + d.z); W.add(m); BAND.push(m);
        const mastil = new T.Mesh(new T.CylinderGeometry(.07, .07, 3, 6), std({ color: K(0xffd23f), metalness: .6, roughness: .4 })); mastil.position.copy(m.position); mastil.position.y -= .7; W.add(mastil); }); }

    /* --- v46.0 · nubes de algodón de los conejitos (los pone onride-mevisky-cielo.js): a los lados, por debajo de quien pasa --- */
    const NUBCON = []; [[11.25, -8.2, 1], [11.65, 8.2, .95], [12.05, -8, 1.05], [12.35, 8.4, .9], [12.6, -8.2, 1], [12.85, 8, 1.05]].forEach((q, i) => { const s = sK(q[0]), p = R.en(s, q[1], 0), yo = R.en(s, 0, 0), rr = 3.5 * q[2], y = yo.y - 3.9 - (i % 2) * .4, n0 = NUBES.length; nube(p.x, y, p.z, rr, 9); nube(p.x, y - 3.5, p.z, rr * 1.5, 6); NUBCON.push({ x: p.x, y, z: p.z, r: rr, esf: NUBES.slice(n0, n0 + 9), yo: [yo.x, yo.y, yo.z] }); });

    /* --- v46.3 · nubes de los amigos de MEVILAND que saludan (los pone onride-mevisky-cielo.js) --- */
    const NUBAMI = []; [[6.6, 8.5, 'buho', 'Wave_One_Hand', 2.5], [8.6, -8.5, 'brocoli', 'Joyful_Dance_with_Hand_Sway', 2.4], [20.1, 8.5, 'maestro', 'Wave_One_Hand', 2.6]].forEach(q => { const s = sK(q[0]), p = R.en(s, q[1], 0), yo = R.en(s, 0, 0), y = yo.y - 4.6, n0 = NUBES.length; nube(p.x, y, p.z, 3.2, 8); nube(p.x, y - 3, p.z, 4.6, 5); NUBAMI.push({ x: p.x, y, z: p.z, r: 3.2, esf: NUBES.slice(n0, n0 + 8), yo: [yo.x, yo.y, yo.z], quien: q[2], clip: q[3], alto: q[4] }); });

    /* --- las nubes, ya con todas apuntadas --- */
    { const CUB = new Map(); NUBES.forEach(n => { const k = R.cerca(n[0], n[2]) - n[3] >= 240 ? 'L' : Math.floor((n[0] + 2000) / 900) + ',' + Math.floor((n[2] + 2000) / 900); if (!CUB.has(k)) CUB.set(k, []); CUB.get(k).push(n); }); const g2 = bola(T, 2), g3 = bola(T, 2), g1 = bola(T, 1), mN = nubeMat(0);
      CUB.forEach(L => { [L.filter(n => { const d = R.cerca(n[0], n[2]) - n[3]; return d >= 75 && d < 240; }), L.filter(n => R.cerca(n[0], n[2]) - n[3] < 75), L.filter(n => R.cerca(n[0], n[2]) - n[3] >= 240)].forEach((LL, cerca) => { if (!LL.length) return; const g = (cerca === 2 ? g1 : cerca ? g3 : g2).clone(), I = new T.InstancedMesh(g, mN, LL.length), bb = new T.Box3(); LL.forEach((n, i) => { pon(I, i, n[0], n[1], n[2], n[3], n[3] * n[4], n[3]); bb.expandByPoint(V3(n[0] - n[3], n[1] - n[3], n[2] - n[3])); bb.expandByPoint(V3(n[0] + n[3], n[1] + n[3], n[2] + n[3])); });
          g.boundingSphere = bb.getBoundingSphere(new T.Sphere()); g.setAttribute('alt', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); W.add(I); }); }); g2.dispose(); g3.dispose(); g1.dispose(); }

    /* --- globos aerostáticos: quietos en su sitio, meciéndose --- */
    const comun = { metal: std({ color: K(0xd9dde2), metalness: .9, roughness: .3 }), cuero: std({ color: K(0x6b4a2e), roughness: .8 }),
      gCuerda: new T.CylinderGeometry(.035, .035, 1, 6), gRib: new T.TorusGeometry(1.32, .13, 8, 24), gLlama: new T.ConeGeometry(.5, 2.2, 14), fuego: new T.MeshBasicMaterial({ color: K(0xffb347), transparent: true, opacity: .9 }),
      gCesta: (() => { const pf = [[0, 0], [1.05, 0], [1.2, .12], [1.3, .9], [1.3, .98]].map(p => new T.Vector2(p[0], p[1])); return new T.LatheGeometry(pf, 22); })(),
      mimbre: new T.MeshStandardMaterial({ roughness: .9, side: T.DoubleSide, map: lienzo(T, 256, 128, (x, w, h) => { x.fillStyle = '#b07a3f'; x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = 0; i < 32; i++) { x.fillStyle = (i + j) % 2 ? '#8a5a2b' : '#c99555'; x.fillRect(i * 8 + 1, j * 8 + 1, 6, 6); } }, tira) }) };
    const texG = [0, 1, 2, 3, 4].map(e => texGlobo(T, e, tira)), GLOBOS = [];
    [[4.5, -34, 2, 1], [5.2, 30, 12, 1.1], [5.9, -70, 26, 1.4], [6.5, 46, -4, 1], [7.1, -120, 40, 1.6], [9.6, 60, 10, 1.2], [13.9, 110, 30, 1.5], [15.3, 52, 6, 1], [16.1, -150, 46, 1.7], [19.4, 44, 2, 1], [20.1, -60, 20, 1.3], [21.0, 70, 22, 1.2], [3.2, 70, 34, 1.3], [18.2, 120, 50, 1.6]].forEach((q, i) => { const g = globo(T, K, i % 5, texG[i % 5], env, comun), p = R.en(sK(q[0]), q[1], q[2]); g.position.copy(p); g.scale.setScalar(q[3]); g.rotation.y = i * 1.3; W.add(g); GLOBOS.push({ g, y0: p.y, f: i * 1.7 }); });
    /* y un globo amarrado junto a la estación */
    { const g = globo(T, K, 0, texG[0], env, comun); g.position.set(26, CASA.alto(26, 66) + 15.5, 66); g.scale.setScalar(.8); W.add(g); GLOBOS.push({ g, y0: g.position.y, f: 9, amarrado: 1 }); }
    /* v47.6 · globos y cometas por lotes: de ~200 llamadas de dibujo a 14 */
    const LT = lote(T, W); GLOBOS.forEach(o => LT.absorbe(o.g, { max: 620 })); COM.forEach(c2 => LT.absorbe(c2.g)); LT.monta();

    /* --- racimos de globos de fiesta: suben al pasar el arcoíris y al aterrizar --- */
    const gGl = new T.SphereGeometry(1, 18, 13); gGl.scale(1, 1.18, 1); const RACIMOS = []; let RQ = null;
    const GAFQ = !!(window.ORQ && ORQ.gafas);   /* gafas (fase 2): los 7 globos de cada racimo en una malla instanciada (un material blanco, color por copia) y sus 7 hilos en otra: 2 llamadas en vez de 14 */
    for (let r = 0; r < 8; r++) { const G = new T.Group(); for (let i = 0; i < 7; i++) { const a = i * TAU / 6, c = i === 6, b = new T.Mesh(gGl, new T.MeshStandardMaterial({ color: K(PALETA[(i + r * 3) % 8]), roughness: .16, metalness: 0, envMap: env, envMapIntensity: 1.2, transparent: true, opacity: .93 }));
        b.position.set(c ? 0 : Math.cos(a) * 1.5, c ? 1.5 : Math.sin(i * 2.3) * .5, c ? 0 : Math.sin(a) * 1.5); b.scale.setScalar(1.05); G.add(b); const hilo = new T.Mesh(comun.gCuerda, comun.cuero); const p1 = V3(0, -4.2, 0), p0 = b.position.clone().add(V3(0, -1.2, 0)); hilo.position.copy(p0).add(p1).multiplyScalar(.5); hilo.scale.set(.5, p0.distanceTo(p1), .5); hilo.quaternion.setFromUnitVectors(V3(0, 1, 0), p1.clone().sub(p0).normalize()); G.add(hilo); }
      if (GAFQ) { const bs = G.children.filter(o => o.geometry === gGl), hs = G.children.filter(o => o.geometry !== gGl);   /* fase 3: los 8 racimos comparten las dos mallas (globos e hilos): 2 llamadas en total */
        if (!RQ) { const mB = bs[0].material.clone(); mB.color.setRGB(1, 1, 1); RQ = { B: new T.InstancedMesh(gGl, mB, 8 * 7), H: new T.InstancedMesh(hs[0].geometry, hs[0].material, 8 * 7), L: [], m: new T.Matrix4() }; RQ.B.frustumCulled = RQ.H.frustumCulled = false; RQ.B.count = RQ.H.count = 0; RQ.B.setColorAt(0, bs[0].material.color); W.add(RQ.B, RQ.H); }
        const q = { G, b: [], h: [] }; bs.forEach(b => { b.updateMatrix(); q.b.push({ m: b.matrix.clone(), c: b.material.color.clone() }); b.material.dispose(); G.remove(b); }); hs.forEach(h => { h.updateMatrix(); q.h.push(h.matrix.clone()); G.remove(h); }); RQ.L.push(q); }
      G.visible = false; W.add(G); RACIMOS.push({ g: G, p0: r < 4 ? R.en(sK(14.75) + r * 26, (r % 2 ? 1 : -1) * (12 + r * 4), -30) : V3([-13, 13, -16, 15][r - 4], 2, 58 - (r - 4) * 9), t0: r < 4 ? tK(14.2) + r * .6 : DUR - 5.5 + (r - 4) * .5, v: 3.4 + (r % 3) * .5 }); }

    /* --- arcoíris: un arco enorme con los pies en las nubes; pasas por debajo --- */
    const mArco = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uA: { value: 1 } }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'precision highp float; varying vec2 vP; uniform float uA; void main(){ float r = (length(vP) - .86) / .14; vec3 c = .5 + .5 * cos(6.2831853 * (vec3(0., .33, .67) + (1. - r) * .78 + .02)); c = mix(c, vec3(1.), .1); float a = smoothstep(0., .14, r) * smoothstep(1., .86, r) * smoothstep(.0, .22, vP.y) * uA; gl_FragColor = vec4(c, a * .8); }' });
    const arco = new T.Mesh(new T.RingGeometry(.86, 1, 160, 1, 0, Math.PI), mArco); arco.scale.setScalar(R_ARCO); arco.position.set(pArco.x, MAR_Y + 14, pArco.z); arco.rotation.y = hArco; arco.renderOrder = 2; W.add(arco);
    /* destellos alrededor del arco */
    const NCH = 220, chG = new T.BufferGeometry(); { const p = new Float32Array(NCH * 3), f = new Float32Array(NCH), r = semilla(31), ax = V3(Math.cos(hArco), 0, -Math.sin(hArco)), az = V3(-Math.sin(hArco), 0, -Math.cos(hArco)); for (let i = 0; i < NCH; i++) { const a = r() * Math.PI, rr = R_ARCO * (.8 + r() * .28), d = (r() - .5) * 40; p[i * 3] = pArco.x + ax.x * Math.cos(a) * rr + az.x * d; p[i * 3 + 1] = MAR_Y + 14 + Math.sin(a) * rr; p[i * 3 + 2] = pArco.z + ax.z * Math.cos(a) * rr + az.z * d; f[i] = r() * TAU; } chG.setAttribute('position', new T.BufferAttribute(p, 3)); chG.setAttribute('fase', new T.BufferAttribute(f, 1)); }
    const uCh = { uT: { value: 0 }, uPx: { value: 600 } }, chispas = new T.Points(chG, new T.ShaderMaterial({ uniforms: uCh, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float fase; varying float vB; uniform float uT, uPx; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vB = pow(.5 + .5 * sin(uT * 3.2 + fase), 4.); gl_PointSize = uPx * (.5 + vB) / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'precision highp float; varying float vB; void main(){ vec2 q = gl_PointCoord - .5; float d = length(q), s = max(0., 1. - d * 2.); float e = max(0., 1. - abs(q.x) * 14.) * s + max(0., 1. - abs(q.y) * 14.) * s; gl_FragColor = vec4(vec3(1., .96, .8) * (s * s + e) * vB, 1.); }' })); chispas.frustumCulled = false; W.add(chispas);

    /* --- ballenas voladoras: dos grandes y una cría nadando a tu lado, una que salta a lo lejos y ballenatos que brincan por delante --- */
    const BG = gBallena(T, K), mBal = std({ vertexColors: true, roughness: .42, envMapIntensity: .7 }), BAL = [];
    const ballena = (esc) => { const g = new T.Group(), c = new T.Mesh(BG.cuerpo, mBal), cola = new T.Mesh(BG.cola, mBal); cola.position.set(0, .012, .425); g.add(c, cola); g.scale.setScalar(esc); g.visible = false; W.add(g); return { g, cola, esc }; };
    const t16 = tK(15.2);
    BAL.push(Object.assign(ballena(30), { tipo: 'lado', s0: sK(15.2) + 26, t0: t16, t1: tK(18.3), v: R.vc * .8, lat: -30, dy: -7, f: 0 }), Object.assign(ballena(24), { tipo: 'lado', s0: sK(15.2) + 70, t0: t16, t1: tK(18.3), v: R.vc * .72, lat: 52, dy: -12, f: 2 }), Object.assign(ballena(10), { tipo: 'lado', s0: sK(15.2) + 62, t0: t16, t1: tK(18.3), v: R.vc * .72, lat: 40, dy: -9, f: 4 }));
    /* saltos: [punto del recorrido donde lo ves, de qué lado sale, tamaño, metros por delante] */
    [[11.0, -1, 5, 17], [11.9, 1, 4.5, 15], [12.75, -1, 5.5, 18], [15.75, 1, 6, 19], [16.6, -1, 5, 16], [20.3, 1, 5, 18]].forEach((q, i) => BAL.push(Object.assign(ballena(q[2]), { tipo: 'salto', s: sK(q[0]), t0: tK(q[0]) - 2.6, lado: q[1], del: q[3], dur: 3.4, sube: 8 + (i % 2) * 2 })));
    BAL.push(Object.assign(ballena(34), { tipo: 'salto', s: sK(16.25), t0: tK(16.25) - 7, lado: -1, del: 95, dur: 8, sube: 30, lejos: 70 }));
    /* salpicaduras de nube */
    const NSP = 60, spI = new T.InstancedMesh(bola(T, 1), nubeMat(0), NSP); spI.geometry.setAttribute('alt', new T.BufferAttribute(new Float32Array(spI.geometry.attributes.position.count).fill(1), 1)); spI.frustumCulled = false; W.add(spI); const SP = []; for (let i = 0; i < NSP; i++) SP.push({ v: 0, p: V3(0, 0, 0), w: V3(0, 0, 0), t: 0, r: 1 }); let iSP = 0;
    const salpica = (p, n, fz) => { for (let k = 0; k < n; k++) { const q = SP[iSP++ % NSP], a = Math.random() * TAU; q.v = 1; q.t = 0; q.r = (.8 + Math.random() * 1.2) * fz; q.p.copy(p); q.w.set(Math.cos(a) * 3 * fz, (5 + Math.random() * 6) * Math.sqrt(fz), Math.sin(a) * 3 * fz); } };

    /* --- el velo blanco al atravesar la nube --- */
    const velo = new T.Mesh(new T.SphereGeometry(30, 16, 12), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.BackSide, depthTest: false, depthWrite: false, fog: false })); velo.renderOrder = 20; velo.frustumCulled = false; C.add(velo);

    /* --- v43.4 · decorado de cerca y vida (árboles, casas, molino, ovejas, conejos, hierba): onride-mevisky-vida.js. Hasta que llega, el mundo no se enseña y el reloj no corre --- */
    W.visible = C.visible = false;
    { const ctxV = { T, K, W, C, R, lote: ref => lote(T, ref), op, raiz, tira, bola, fbm, semilla, cl, ss, mz, TAU, solV, env, CASA, GRANJA, REINO, ISLOTES, REF, VER, altoMar, MAR_Y, son: () => SN };
      (window.ORMEVISKY_VIDA ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + 'borradores/onride-mevisky-vida.js?v=' + VER; s.onload = ok; s.onerror = () => ko(new Error('onride-mevisky-vida.js')); document.head.appendChild(s); }))
        .then(() => window.ORMEVISKY_VIDA(ctxV)).then(v => { if (fin) { if (v) v.quita(); return; } VIDA = v; }).catch(e => { try { console.warn('MEVI SKY · decorado', e); } catch (x) {} })
        /* v46.0 · la avioneta de la aviadora y los conejitos de nube: onride-mevisky-cielo.js */
        .then(() => fin ? null : (window.ORMEVISKY_CIELO ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + 'borradores/onride-mevisky-cielo.js?v=' + VER; s.onload = ok; s.onerror = () => ko(new Error('onride-mevisky-cielo.js')); document.head.appendChild(s); }))
          .then(() => window.ORMEVISKY_CIELO(Object.assign({}, ctxV, { vida: () => VIDA, nubesConejo: NUBCON, nubesAmigo: NUBAMI, sAvion: sK(9.9), sArco, tramosMariposa: [[sK(.25), sK(2.3), 9], [sK(22.2), sK(23.9), 8]], sMarC: [sK(.35), sK(3.3)], fin: () => fin }))).then(v => { if (fin) { if (v) v.quita(); return; } CIELO = v; })).catch(e => { try { console.warn('MEVI SKY · cielo', e); } catch (x) {} })
        /* v52.30 · zepelín steampunk, ornitóptero y tornillo aéreo: onride-mevisky-aero.js */
        .then(() => fin ? null : (window.ORMEVISKY_AERO ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + 'borradores/onride-mevisky-aero.js?v=' + VER; s.onload = ok; s.onerror = () => ko(new Error('onride-mevisky-aero.js')); document.head.appendChild(s); }))
          .then(() => window.ORMEVISKY_AERO(Object.assign({}, ctxV, { sZep: 1480, sOrni: 960, sTorn: 2060 }))).then(v => { if (fin) { if (v) v.quita(); return; } AERO = v; })).catch(e => { try { console.warn('MEVI SKY · ingenios', e); } catch (x) {} })
        /* v52.32 · mantarrayas, delfines y bancos de peces de colores: onride-mevisky-fauna.js */
        .then(() => fin ? null : (window.ORMEVISKY_FAUNA ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + 'borradores/onride-mevisky-fauna.js?v=' + VER; s.onload = ok; s.onerror = () => ko(new Error('onride-mevisky-fauna.js')); document.head.appendChild(s); }))
          .then(() => window.ORMEVISKY_FAUNA(Object.assign({}, ctxV, { fin: () => fin }))).then(v => { if (fin) { if (v) v.quita(); return; } FAUNA = v; })).catch(e => { try { console.warn('MEVI SKY · fauna', e); } catch (x) {} })
        /* v52.32 · vecinos que aplauden y guirnaldas en los pueblos: onride-mevisky-pueblo.js */
        .then(() => fin ? null : (window.ORMEVISKY_PUEBLO ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + 'borradores/onride-mevisky-pueblo.js?v=' + VER; s.onload = ok; s.onerror = () => ko(new Error('onride-mevisky-pueblo.js')); document.head.appendChild(s); }))
          .then(() => window.ORMEVISKY_PUEBLO(Object.assign({}, ctxV, { fin: () => fin }))).then(v => { if (fin) { if (v) v.quita(); return; } PUEBLO = v; })).catch(e => { try { console.warn('MEVI SKY · pueblos', e); } catch (x) {} })
        /* carros con buey, veleros, palomas y fauna de VULKAN (MS-29, MS-30): onride-mevisky-extra.js */
        .then(() => fin ? null : (window.ORMEVISKY_EXTRA ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + 'borradores/onride-mevisky-extra.js?v=' + VER; s.onload = ok; s.onerror = () => ko(new Error('onride-mevisky-extra.js')); document.head.appendChild(s); }))
          .then(() => window.ORMEVISKY_EXTRA(Object.assign({}, ctxV, { fin: () => fin }))).then(v => { if (fin) { if (v) v.quita(); return; } EXTRA = v; })).catch(e => { try { console.warn('MEVI SKY · extras', e); } catch (x) {} })
        .then(() => { listo = true; if (!fin) W.visible = C.visible = true; if (!fin && window.ORQ && ORQ.gafas) { ORQ.simplificador(raiz).then(ok => { if (ok && !fin) { LT.lejos(); if (window.ORDEBUG) console.log('MEVI SKY · gafas · lote lejano'); } }); W.userData.fq = ORQ.fundeGrupos(W, { color: true }); if (ORQ.lodDist) W.userData.lq = ORQ.lodDist(W, { raiz }); if (ORQ.horneaInst) W.userData.hq = ORQ.horneaInst(W); W.userData.rq = ORQ.recorta(W, { aligera: { raiz } }); ORQ.aligera(W, { raiz }).then(r => { if (window.ORDEBUG) console.log('MEVI SKY · gafas · simplificadas', r); }).catch(e => console.warn('MEVI SKY · gafas', e)); } }); }   /* gafas (fase 2): recorte por vista con la esfera real; en pantalla nada cambia */

    /* --- el ultraligero y Mevi --- */
    let POD = trike(T, K, tira, env); C.add(POD);
    /* v45.4 · Mevi va SENTADA en el asiento amarillo de tu izquierda, a su medida, con arnés de cinco puntos anclado al respaldo y al cojín; se agarra a las cintas del pecho (ORMUNDOS.sientaMevi, de onride-madmine.js). Sin sillita aparte. Si no se puede, queda de pie como antes */
    let MS = null, SILLA = null, sinAlza = false;
    const ASI = { x: -.30, y: -.685, z: .37, esc: .74 };   /* asiento izquierdo en coordenadas del vehículo: centro, alto del cojín y cara del respaldo */
    const sienta = () => { if (!MV || MS) return; const p = POD.userData.mevi || V3(-.34, -.76, -.30); MV.piv.position.copy(p).add(POD.position); };
    /* el cojín elevado que había delante del asiento (era para llevarla de pie) se quita de la malla del vehículo */
    const quitaAlza = () => { if (sinAlza || !POD.userData.propio && !POD.userData.ojo) return; sinAlza = true; POD.traverse(o => { if (!o.isMesh || o.name !== 'mevisky' || !o.geometry.index) return; const g = o.geometry, P = g.attributes.position, I = g.index, sal = [], v = new T.Vector3(); let n = 0;
      const dentro = k => { v.fromBufferAttribute(P, k); return v.x > -.47 && v.x < -.07 && v.y > -.845 && v.y < -.70 && v.z > -.45 && v.z < -.07; };
      for (let k = 0; k < I.count; k += 3) { const a = I.getX(k), b = I.getX(k + 1), c = I.getX(k + 2); if (dentro(a) && dentro(b) && dentro(c)) n++; else sal.push(a, b, c); } if (n) g.setIndex(sal); }); };
    const sientaM = () => { if (!MV || fin || typeof ORMUNDOS.sientaMevi !== 'function') return; if (SILLA) { C.remove(SILLA); SILLA.traverse(o => { if (o.geometry) o.geometry.dispose(); }); SILLA = null; } MS = null;
      const u = POD.userData, veh = !!u.ojo, esc = veh ? ASI.esc : .6, k = esc / .6, px = (veh ? ASI.x : (u.mevi || V3(-.34, -.76, -.30)).x) + POD.position.x, asY = veh ? ASI.y : (u.mevi ? u.mevi.y : -.76) + .17; let z0 = veh ? ASI.z - .105 * k : -.3;
      try { MV.piv.scale.setScalar(esc); MS = ORMUNDOS.sientaMevi(T, C, MV, { x: px, esc, asiento: asY, z: z0, barra: { y: asY + .19 * k, z: z0 - .115 * k } }); } catch (e) { MS = null; }
      if (!MS || !MS.ok) { MS = null; const em = u.propio ? .6 : (u.escMevi || .6); MV.piv.scale.set(-em, em, em); MV.piv.rotation.y = Math.PI; sienta(); return; }
      if (veh) quitaAlza();
      const G = new T.Group(), mRojo = std({ color: K(0xe8384f), roughness: .55 }), mCinta = std({ color: K(0xffc21a), roughness: .7, side: T.DoubleSide }), mCromo = std({ color: K(0xdfe6ee), roughness: .25, metalness: .9, envMapIntensity: 1 }); z0 = MS.z;
      /* arnés: dos cintas por los hombros que salen del respaldo, dos por la cintura desde los lados del cojín y una entre las piernas, con hebilla redonda en el pecho */
      { const H = {}; MV.piv.traverse(b => { if (b.isBone) H[b.name.replace(/^mixamorig:?/, '')] = b; }); C.updateMatrixWorld(true); const loc = n => C.worldToLocal(H[n].getWorldPosition(new T.Vector3()));
        const hI = loc('LeftArm'), hD = loc('RightArm'), cad = loc('Hips'), pe = loc('Spine2'), gro = .085 * k, zF = pe.z - gro, heb = V3(px, mz(cad.y, pe.y, .55), zF - .012), zR = z0 + .105 * k;
        const cinta = pts => { const o = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 18, .012, 6, false), mCinta); o.scale.set(1, 1, 1); G.add(o); };
        [hI, hD].forEach(h => { const sx = h.x - px; cinta([V3(px + sx * .8, h.y - .02, h.z + .075 * k), V3(px + sx * .8, h.y + .04, h.z + .03), V3(px + sx * .8, h.y + .025, h.z - gro * .75), V3(px + sx * .45, mz(heb.y, h.y, .45), zF - .004), heb.clone()]); });
        [-1, 1].forEach(sd2 => cinta([V3(px + sd2 * .2, asY + .005, z0 + .06), V3(px + sd2 * .115 * k, cad.y + .02, cad.z - gro * .5), V3(px + sd2 * .06 * k, heb.y - .01, zF - .002), heb.clone()])); cinta([V3(px, asY + .005, z0 - .16 * k), V3(px, mz(asY, heb.y, .5), zF - .03), heb.clone()]);
        const hb = new T.Mesh(new T.CylinderGeometry(.036, .036, .014, 18), mCromo); hb.rotation.x = Math.PI / 2; hb.position.copy(heb); const hb2 = new T.Mesh(new T.CylinderGeometry(.019, .019, .018, 14), mRojo); hb2.rotation.x = Math.PI / 2; hb2.position.copy(heb); G.add(hb, hb2); }
      SILLA = G; C.add(G); };
    if (CFG.vehiculo && typeof ORMUNDOS.vehiculo === 'function') { try { Promise.resolve(ORMUNDOS.vehiculo(T, CFG.vehiculo, { raiz, R: op.R })).then(g => { if (!g || !g.isObject3D) return; if (fin) { if (g.userData && g.userData.quita) g.userData.quita(); return; } C.remove(POD); POD.traverse(o => { if (o.geometry) o.geometry.dispose(); }); POD = g; if (g.userData.ojo) POD.position.x = -g.userData.ojo.x; C.add(POD); sientaM(); }).catch(() => {}); } catch (e) {} }
    if (op.mevi) op.mevi(C).then(m => { MV = m; if (fin) { m.quita(); return; } if (window.ORQ && ORQ.gafas) ORQ.aligeraPiel(m.piv, .5, .008, raiz).catch(() => {});   /* gafas (fase 2): Mevi a la mitad de triángulos (error ≤ 0,8 %) */ /* v45.4 · con la luz clara del amanecer su color se quemaba (manos y pies en amarillo chillón): se atenúa y se le quita el reflejo del cielo */ m.piv.traverse(o => { if (o.isMesh && o.material && o.material.color) { o.material.color.setScalar(.66); if ('envMapIntensity' in o.material) o.material.envMapIntensity = .25; } }); m.gira(Math.PI); sientaM(); }).catch(() => {});

    /* --- pájaros: una bandada que se pone a tu izquierda y vuela contigo un rato --- */
    const pz = piezasPajaro(T, K, env), BANDA = new T.Group(); C.add(BANDA); const PAJ = [];
    [[0xffffff, 0xe3e7f0], [0xffffff, 0xd6dbe8], [0xfdfdfd, 0xe3e7f0], [0xffffff, 0xcfd5e4], [0xffffff, 0xe3e7f0], [0xfdfdfd, 0xd6dbe8], [0xffffff, 0xe3e7f0]].forEach((c, i) => { const p = pajaro(T, K, c[0], c[1], pz), fila = Math.ceil(i / 2), lado = i % 2 ? 1 : -1;
      p.userData.base = V3(i ? lado * fila * 1.25 : 0, (i % 3) * .22 - fila * .1, fila * 1.35); p.scale.setScalar(1); BANDA.add(p); PAJ.push(p); });
    const LTB = lote(T, BANDA); PAJ.forEach(p => LTB.absorbe(p)); LTB.monta();
    BANDA.visible = false; const VENTANAS_PAJ = [[tK(4.6), tK(7.2)], [tK(9.0), tK(10.6)], [tK(18.6), tK(21.2)]];

    /* --- pompas de jabón --- */
    const NB = 70, pomG = new T.SphereGeometry(1, 16, 11), pomM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 } },
      vertexShader: 'attribute float fase; varying vec3 vN, vV; varying float vF; void main(){ vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); vV = normalize(-mv.xyz); vF = fase; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'precision highp float; varying vec3 vN, vV; varying float vF; uniform float uT; void main(){ vec3 n = normalize(vN); float f = pow(1. - abs(dot(n, vV)), 2.2); vec3 iri = .55 + .45 * cos(6.2831853 * (vec3(0., .33, .67) + f * 1.3 + vF + uT * .08)); vec3 h = normalize(vV + normalize(vec3(.4, .8, .45))); float sp = pow(max(dot(n, h), 0.), 90.) + .5 * pow(max(dot(n, normalize(vV + vec3(-.5, -.3, .4))), 0.), 60.); gl_FragColor = vec4(mix(vec3(1.), iri, .75) + sp, clamp(.06 + f * .8 + sp, 0., 1.)); }' });
    const pomI = new T.InstancedMesh(pomG, pomM, NB); pomI.frustumCulled = false; pomI.renderOrder = 8; pomG.setAttribute('fase', new T.InstancedBufferAttribute(new Float32Array(NB).map(() => Math.random()), 1)); C.add(pomI);
    const POM = []; for (let i = 0; i < NB; i++) POM.push({ v: 0, p: V3(0, 0, 0), w: V3(0, 0, 0), r: 0, t: 0, d: 1 }); let tPom = 0, nPom = 0; const VENTANAS_POM = [[tK(7.6), tK(9.2)], [tK(13.6), tK(15)], [tK(18.2), tK(19.6)]];
    const enVentana = (Vn, t) => Vn.some(v => t >= v[0] && t < v[1]);

    /* --- momentos de Mevi y sonidos, por el reloj del viaje --- */
    const HITOS = [[tK(3.2), 'emocion'], [tK(4.6), 'senala', 'campana'], [tK(7.3), 'senala', 'bee'], [tK(10.9), 'sorpresa', 'campana'], [tK(11.9), 'rie'], [tK(13.0), 'mira'], [tK(13.75), 'emocion', 'arpa'], [tK(14.6), 'aplaude'], [t16 + 1, 'sorpresa', 'ballena'], [tK(16.0), 'senala', 'ballena'], [tK(17.0), 'feliz', 'ballena'], [tK(17.6), 'senala', 'campanas'], [tK(19.2), 'contenta'], [tK(21.6), 'senala'], [tK(23.2), 'saluda', 'bee'], [DUR - 4.5, 'aplaude', 'arpa']]; let iHito = 0;

    /* --- reloj del viaje (se maneja como un vídeo) --- */
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => acabado }, duration: { get: () => DUR }, readyState: { get: () => 4 },
      currentTime: { get: () => tt, set: v => { tt = cl(v, 0, DUR); acabado = false; reinicia(); } } });
    ctrl.play = () => { pausa = false; if (SN) SN.pausa(false); else SN = sonido(raiz); return Promise.resolve(); };
    ctrl.pause = () => { pausa = true; if (SN) SN.pausa(true); };
    function reinicia() { POM.forEach(p => { p.v = 0; }); SP.forEach(p => { p.v = 0; }); BAL.forEach(b => { b.chof = 0; b.voz = 0; }); iHito = HITOS.findIndex(h => h[0] > tt); if (iHito < 0) iHito = 99; }
    ctrl.play();

    const mt = new T.Matrix4(), mr = new T.Matrix4(), ry = new T.Matrix4(), rz = new T.Matrix4(), pos = V3(0, 0, 0), fw = V3(0, 0, 0), sd = V3(0, 0, 0), up = V3(0, 0, 0), v3 = V3(0, 0, 0), v4 = V3(0, 0, 0), q1 = new T.Quaternion(), UP = V3(0, 1, 0);
    const est = { s: 0, v: 0, ban: 0, y: 0 };
    function donde(t) { const s = R.sDe(t), f = cl(s / R.ds, 0, R.N - .001), i = Math.floor(f), j = (i + 1) % R.N, k = f - i; est.s = s; est.v = t <= CFG.espera || t >= DUR ? 0 : mz(R.V[i], R.V[j], k); est.ban = mz(R.ban[i], R.ban[j], k);
      pos.copy(R.P[i]).lerp(R.P[j], k); fw.copy(R.F[i]).lerp(R.F[j], k); fw.y *= .55; fw.normalize(); sd.crossVectors(fw, UP).normalize(); up.crossVectors(sd, fw).normalize(); mt.makeBasis(sd, up, v3.copy(fw).negate()); mt.setPosition(pos); est.y = pos.y; }
    const M = { ctrl, dur: DUR, cfg: CFG, est, R, vida: () => VIDA, cielo: () => CIELO, aero: () => AERO, fauna: () => FAUNA, pueblo: () => PUEBLO, extra: () => EXTRA, ref: REF,
      avanza(dt, B) { if (fin) return; if (W.userData.rq) W.userData.rq.tic(); tReloj += dt; const corre = !pausa && !acabado && listo; if (corre) { tt += dt; if (tt >= DUR) { tt = DUR; acabado = true; pausa = true; ctrl.dispatchEvent(new Event('ended')); } }
        donde(tt); const enAire = ss(1.5, 4.2, est.y), rueda = (1 - enAire) * cl(est.v / 8, 0, 1), vivo = corre ? 1 : 0;
        /* el mundo se coloca al revés que el asiento; el horizonte solo se inclina una pizca y el ala hace el resto */
        ry.makeRotationY(-yaw); rz.makeRotationZ(-est.ban * .2); mr.copy(mt).multiply(rz).multiply(ry); W.matrix.copy(mr).invert(); W.matrixWorldNeedsUpdate = true; C.rotation.y = yaw;
        UF.uCam.value.copy(pos); uCielo.uT.value = tReloj; uCas.uT.value = tReloj; uCh.uT.value = tReloj; pomM.uniforms.uT.value = tReloj; if (op.R) uCh.uPx.value = op.R.domElement.height * .9;
        /* el sol sobre el ultraligero, en su sitio aunque gires */
        v3.copy(solV).transformDirection(W.matrix); C.worldToLocal(v4.copy(v3)); solC.position.copy(v4).multiplyScalar(20);
        /* ultraligero: tiembla al rodar, se mece en el aire, el ala se inclina en los virajes y la hélice gira */
        const U = POD.userData || {}; if (SILLA) SILLA.position.y = POD.position.y; POD.position.y = Math.sin(tReloj * 33) * .005 * rueda + Math.sin(tReloj * 1.1) * .006 * enAire; POD.rotation.z = Math.sin(tReloj * .7) * .008 * enAire; POD.rotation.x = Math.sin(tReloj * .9 + 1) * .005 * enAire;
        if (U.ala) U.ala.rotation.z = -est.ban * .75 + Math.sin(tReloj * .8) * .012 * enAire; if (U.helice) { U.helice.rotation.z -= dt * (tt < 1.2 ? 6 : 26) * vivo; } if (U.ruedas) U.ruedas.forEach(r => { r.rotation.x -= est.v * dt / .19 * (1 - enAire); });
        /* velo de nube */
        { const d = Math.abs(est.s - sVelo); velo.material.opacity = 1 - ss(16, 44, d); velo.visible = d < 46; }
        /* molino, manga, banderas, cometas */
        manga.rotation.y = .5 + Math.sin(tReloj * .6) * .25; manga.rotation.z = -.12 + Math.sin(tReloj * 2.1) * .06;
        BAND.forEach((b, i) => { b.rotation.y = .6 + Math.sin(tReloj * 1.7 + i) * .35; b.scale.y = 1 + Math.sin(tReloj * 5 + i) * .08; });
        COM.forEach(c => { c.g.position.set(c.p0.x + Math.sin(tReloj * .5 + c.f) * 4, c.p0.y + Math.sin(tReloj * .8 + c.f * 2) * 2.5, c.p0.z + Math.cos(tReloj * .4 + c.f) * 3); c.g.rotation.set(-.5 + Math.sin(tReloj * .9 + c.f) * .1, c.f + Math.sin(tReloj * .3 + c.f) * .5, Math.sin(tReloj * 1.1 + c.f) * .2); c.cola.forEach((l, k) => { l.position.set(Math.sin(tReloj * 2.2 + c.f + k * .7) * (.4 + k * .22), -5.6 - k * 1.5, .3 + k * .25); l.rotation.z = Math.sin(tReloj * 3 + k) * .5; });
          v3.copy(c.g.position); v3.y -= 1.4; v4.copy(v3).sub(c.anc); const ln = v4.length(); c.cuerda.position.copy(c.anc).addScaledVector(v4, .5); c.cuerda.quaternion.setFromUnitVectors(UP, v4.multiplyScalar(1 / ln)); c.cuerda.scale.set(1, ln, 1); });
        if (VIDA) VIDA.avanza(dt, tReloj, pos, vivo, tt, est, fw); if (CIELO) CIELO.avanza(dt, tReloj, pos, vivo, est, fw); if (AERO) AERO.avanza(dt, tReloj, pos, est); if (FAUNA) FAUNA.avanza(dt, tReloj, pos, est); if (PUEBLO) PUEBLO.avanza(dt, tReloj, pos, est); if (EXTRA) EXTRA.avanza(dt, tReloj, pos, est);
        /* globos */
        GLOBOS.forEach(o => { const g = o.g; g.position.y = o.y0 + Math.sin(tReloj * .5 + o.f) * (o.amarrado ? .4 : 1.6); g.rotation.y += dt * .05; g.userData.llama.scale.set(1, .6 + .5 * Math.abs(Math.sin(tReloj * 9 + o.f)) * (Math.sin(tReloj * .7 + o.f) > .2 ? 1 : .15), 1); });
        RACIMOS.forEach((o, k) => { const e = tt - o.t0; o.g.visible = e > 0 && e < 40; if (o.g.visible) { o.g.position.set(o.p0.x + Math.sin(e * .5 + k) * 1.5, o.p0.y + e * o.v, o.p0.z); o.g.rotation.y = e * .25 + k; o.g.rotation.z = Math.sin(tReloj * .9 + k) * .06; } });
        if (RQ) { let nb = 0, nh = 0; RQ.L.forEach(q => { if (!q.G.visible) return; q.G.updateMatrix(); q.b.forEach(x => { RQ.m.multiplyMatrices(q.G.matrix, x.m); RQ.B.setMatrixAt(nb, RQ.m); RQ.B.setColorAt(nb++, x.c); }); q.h.forEach(m => { RQ.m.multiplyMatrices(q.G.matrix, m); RQ.H.setMatrixAt(nh++, RQ.m); }); });
          RQ.B.count = nb; RQ.H.count = nh; RQ.B.visible = nb > 0; RQ.H.visible = nh > 0; if (nb) { RQ.B.instanceMatrix.needsUpdate = RQ.H.instanceMatrix.needsUpdate = true; RQ.B.instanceColor.needsUpdate = true; } }
        /* ballenas */
        BAL.forEach(b => { const g = b.g; if (b.tipo === 'lado') { const e = tt - b.t0, vis = tt > b.t0 - 4 && tt < b.t1 + 6; g.visible = vis; if (!vis) return; const s = b.s0 + e * b.v, k = ss(b.t0 - 4, b.t0 + 3, tt) * (1 - ss(b.t1 - 2, b.t1 + 6, tt)), ond = Math.sin(tReloj * .9 + b.f);
              R.en(s, b.lat, 0, v3); const base = altoMar(v3.x, v3.z)[0]; g.position.set(v3.x, mz(base - b.esc * .3, R.en(s, 0, 0, v4).y + b.dy, k) + ond * b.esc * .045, v3.z); g.rotation.set(Math.cos(tReloj * .9 + b.f) * .1 - (1 - k) * .3 * (tt < b.t1 ? 1 : -1), R.rumbo(s), Math.sin(tReloj * .5 + b.f) * .05, 'YXZ'); b.cola.rotation.x = Math.sin(tReloj * 1.8 + b.f) * .38;
              if (!b.voz && e > 1 && SN) { b.voz = 1; } }
          else { const u = (tt - b.t0) / b.dur; g.visible = u > -.02 && u < 1.02; if (u > 0 && !b.chof) { b.chof = 1; R.en(b.s + b.del, -b.lado * (b.lejos || 0) - b.lado * 11, 0, v3); v3.y = altoMar(v3.x, v3.z)[0] + 1; salpica(v3, b.lejos ? 16 : 7, b.esc / 5); if (SN) SN.chof(-b.lado * .6); }
            if (u >= 1 && b.chof === 1) { b.chof = 2; R.en(b.s + b.del + (b.lejos ? 40 : 6), b.lado * 11 - b.lado * (b.lejos || 0), 0, v3); v3.y = altoMar(v3.x, v3.z)[0] + 1; salpica(v3, b.lejos ? 16 : 7, b.esc / 5); if (SN) SN.chof(b.lado * .6); }
            if (!g.visible) return; const uu = cl(u, 0, 1), ojos = R.en(b.s, 0, 0, v4).y, lat = (b.lejos ? -b.lado * b.lejos : 0) + b.lado * mz(-11, 11, uu), sA = b.s + b.del + uu * (b.lejos ? 40 : 6); R.en(sA, lat, 0, v3); const y0 = altoMar(v3.x, v3.z)[0] - b.esc * .3, yT = ojos + b.sube, y = y0 + (yT - y0) * 4 * uu * (1 - uu);
            g.position.set(v3.x, y, v3.z); const vy = (yT - y0) * 4 * (1 - 2 * uu) / b.dur, vh = 22 / b.dur; g.rotation.set(Math.atan2(vy, vh + (b.lejos ? 5 : 2)), R.rumbo(sA) - b.lado * (b.lejos ? .9 : 1.25), uu * b.lado * .6, 'YXZ'); b.cola.rotation.x = Math.sin(tReloj * 7) * .45; } });
        { let n = 0; SP.forEach((q, i) => { if (q.v) { if (corre) { q.t += dt; q.w.y -= 9 * dt; q.p.addScaledVector(q.w, dt); if (q.t > 1.6) q.v = 0; } o3.position.copy(q.p); o3.rotation.set(0, 0, 0); o3.scale.setScalar(q.r * (1 - q.t / 1.7)); } else o3.scale.setScalar(0); o3.updateMatrix(); spI.setMatrixAt(i, o3.matrix); n++; }); spI.instanceMatrix.needsUpdate = true; }
        /* arcoíris: se enciende al salir de la nube */
        mArco.uniforms.uA.value = .55 + .45 * ss(sVelo - 10, sVelo + 60, est.s);
        /* pájaros */
        { const sale = VENTANAS_PAJ.find(v => tt >= v[0] && tt < v[1]); BANDA.visible = !!sale;
          if (sale) { const u = ss(sale[1] - 9, sale[1], tt), ent = 1 - ss(sale[0], sale[0] + 7, tt);
            /* v52.1 · a 11 m a la izquierda como mínimo (antes 7,5) y escala 1: ya no son manchas enormes; al cerrar la ventana se alejan hacia fuera del campo y se encogen hasta ser un punto (no desaparecen de golpe a 38 m) */
            BANDA.position.set(-11 - u * 30 + Math.sin(tReloj * .23) * .7, .2 + u * 12 - ent * 3 + Math.sin(tReloj * .31) * .35, -8 + ent * 26 - u * 72 + Math.sin(tReloj * .17) * 1.1); BANDA.rotation.y = .1 + u * .5; BANDA.rotation.z = -u * .25; BANDA.scale.setScalar(1 - .94 * ss(.2, 1, u));
            PAJ.forEach(p => { const d = p.userData, w = tReloj * d.v + d.f, b = d.base; p.position.set(b.x + Math.sin(tReloj * .6 + d.f) * .15, b.y + Math.sin(w) * -.06 + Math.sin(tReloj * .8 + d.f * 2) * .12, b.z + Math.cos(tReloj * .5 + d.f) * .15); p.rotation.z = Math.sin(tReloj * .7 + d.f) * .08;
              d.alas.forEach(a => { a.h.rotation.z = a.s * (Math.sin(w) * .62 + .1); a.co.rotation.z = a.s * (Math.sin(w - 1.0) * .5 - .05); }); });
            if (SN && corre && Math.random() < dt * 1.1) SN.trino(-.7 + Math.random() * .4); } }
        /* pompas */
        if (corre && enVentana(VENTANAS_POM, tt) && (tPom -= dt) < 0) { tPom = .09 + Math.random() * .12; const p = POM.find(x => x.v <= 0); if (p) { p.v = 1; p.t = 0; p.d = 5 + Math.random() * 4; p.r = .028 + Math.random() * .055; p.p.copy(U.boca || v3.set(-.42, -.38, -.9)).add(POD.position); p.w.set((Math.random() - .5) * .9 + .25, .35 + Math.random() * .7, .9 + Math.random() * 1.3); if (SN && (nPom = (nPom + 1) % 3) === 0) SN.pompa(-.4, 1 - (p.r - .028) / .055); } }
        POM.forEach((p, i) => { if (p.v > 0) { if (corre) { p.t += dt; p.w.x += (Math.sin(tReloj * 1.7 + i) * .25 - p.w.x * .1) * dt; p.w.y += (.12 + Math.sin(tReloj * 1.3 + i * 2.1) * .3 - p.w.y * .5) * dt; p.w.z += (.55 - p.w.z) * dt * .5; p.p.addScaledVector(p.w, dt); if (p.t > p.d) { p.v = 0; if (SN) { const d2 = p.p.lengthSq(); if (d2 < 60) SN.estalla(cl(p.p.x * .7, -1, 1), 1 / (1 + d2 * .12)); } } }
            const s = p.r * Math.min(1, p.t * 3 + .15) * (1 + .06 * Math.sin(tReloj * 7 + i)) * (p.t > p.d - .12 ? 1.5 : 1); o3.position.copy(p.p); o3.rotation.set(0, 0, 0); o3.scale.setScalar(s); } else o3.scale.setScalar(0); o3.updateMatrix(); pomI.setMatrixAt(i, o3.matrix); }); pomI.instanceMatrix.needsUpdate = true; pomI.visible = POM.some(p => p.v > 0);
        /* Mevi: mira adelante y, en los momentos señalados, hace su gesto mirándote o señalando */
        if (MV) { MV.avanza(dt); if (MS) { MS.inclina = -est.ban * .4; MS.posa(dt); } else sienta();
          if (corre && iHito < HITOS.length && tt >= HITOS[iHito][0]) { const h = HITOS[iHito++]; MV.gesto(h[1]); MV.gira(h[1] === 'senala' || h[1] === 'mira' ? Math.PI + .45 : Math.PI - .8); cuenta = 5; if (SN && h[2]) { if (h[2] === 'arpa') { SN.toca('arpa', .3, -.2); setTimeout(() => SN && SN.toca('magia', .22, .3), 900); } if (h[2] === 'arpa') [660, 784, 988, 1175].forEach((f, i) => setTimeout(() => SN && SN.campana(f, -.3 + i * .2), i * 220)); else if (h[2] === 'campana') SN.campana(880, -.4); else SN[h[2]](-.3); } }
          else if (corre && (cuenta -= dt) < 0) { cuenta = 6 + Math.random() * 3; MV.gira(Math.random() < .3 ? Math.PI - .7 : Math.PI); MV.gesto(['feliz', 'contenta', 'asiente', 'rie', 'mira'][Math.floor(Math.random() * 5)]); } }
        else if (corre && iHito < HITOS.length && tt >= HITOS[iHito][0]) iHito++;
        /* v43.4 · sonidos del vuelo: rodadura y toma de tierra, el quemador de cada globo y el soplo al pasar junto a él, la nube que lo apaga todo un momento, las cascadas */
        if (SN) { const panDe = (x, z) => { const dx = x - pos.x, dz = z - pos.z, d = Math.hypot(dx, dz) || 1; return cl((-fw.z * dx + fw.x * dz) / d, -1, 1); }, kN = 1 - ss(8, 40, Math.abs(est.s - sVelo));
          if (SN.fin) SN.fin(acabado); SN.rodar(rueda * vivo); SN.nube(kN * .9); if (kN > .5 && !enNube) { enNube = 1; if (corre) SN.paso(0, 1.3); } else if (kN < .1) enNube = 0;
          if (corre) { const suelo = enAire < .04; if (suelo && !enSuelo && tt > DUR * .5) SN.golpe(1); enSuelo = suelo;
            GLOBOS.forEach(o => { const p = o.g.position, d = Math.hypot(p.x - pos.x, p.y - pos.y, p.z - pos.z); if (d < 120 && (o.tq = (o.tq || 0) - dt) < 0 && Math.sin(tReloj * .7 + o.f) > .2) { o.tq = 3.5 + Math.random() * 3; SN.quemador(panDe(p.x, p.z), ss(125, 25, d)); } if (d < 40 && !o.paso) { o.paso = 1; SN.paso(panDe(p.x, p.z), .4 + ss(42, 12, d)); } else if (d > 60) o.paso = 0; }); }
          let cv = 0, cp = 0; CASC.forEach(q => { const v = ss(160, 25, Math.hypot(q[0] - pos.x, q[1] - pos.z)); if (v > cv) { cv = v; cp = panDe(q[0], q[1]); } }); SN.cascada(cv * vivo, cp); }
        LT.tic(pos); if (BANDA.visible) LTB.tic();
        /* viento y motor */
        if (SN) { SN.viento(enAire * .05 * vivo * cl(est.v / 14, 0, 1) + .004); SN.motor((.012 + .012 * (1 - enAire)) * (vivo ? 1 : .35), .75 + .3 * cl(est.v / 14, 0, 1)); } },
      recentra(a) { yaw = a; },
      quita() { fin = true; try { if (W.userData.hq) W.userData.hq.deshaz(); if (W.userData.lq) W.userData.lq.deshaz(); if (W.userData.fq) W.userData.fq.deshaz(); if (W.userData.rq) W.userData.rq.deshaz(); } catch (e) {}   /* gafas (fase 2) */ LT.quita(); LTB.quita(); if (VIDA) VIDA.quita(); if (CIELO) CIELO.quita(); if (AERO) AERO.quita(); if (FAUNA) FAUNA.quita(); if (PUEBLO) PUEBLO.quita(); if (EXTRA) EXTRA.quita(); if (MV) MV.quita(); if (SN) SN.para(); SN = null; if (POD.userData && POD.userData.quita) try { POD.userData.quita(); } catch (e) {}
        S.remove(W, C); S.background = fondoAntes || null; S.environment = envAntes || null; S.fog = nieblaAntes || null; const ya = new Set(); [W, C].forEach(G0 => G0.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !ya.has(o.geometry)) { ya.add(o.geometry); o.geometry.dispose(); } if (o.material) [].concat(o.material).forEach(m => { if (!ya.has(m)) { ya.add(m); m.dispose(); } }); })); tira.forEach(x => { try { x.dispose(); } catch (e) {} }); } };
    reinicia(); M.avanza(0, null); return M; }

  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => id === 'mevisky' ? monta(S, op) : montaAntes(id, S, op);
  ORMUNDOS.lista.push({ id: 'mevisky', titulo: 'MEVI SKY', sub: 'VUELA SOBRE LAS NUBES', poster: poster() });
  ORMUNDOS.mevisky = { monta, CFG, RUTA };
})();
