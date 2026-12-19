/* OnRide · MOON EXPLORER · la Luna: terreno por niveles, sol, estrellas y la Tierra (v53.76, BETA) · mediaservi.com · GPL-3.0
   ORMUNDOS.moonexplorer.luna(ctx) → Promise<{ grupo, altura(x, z), normal(x, z, v), avanza(dt, t, ojo), uni, sol, quita() }>
   · Terreno: tres mapas de altura (cerca 512 m a 25 cm, medio 4 km, lejos 24 km) generados por fuentes/onride-moonexplorer/terreno.py.
     La malla es un «clipmap»: anillos de rejilla centrados en quien mira, cada uno el doble de grueso que el anterior; la altura se lee en el
     sombreador de vértices y cada anillo se funde con el siguiente en su borde (sin grietas).
   · Sombras del relieve: «margen de sol» precalculado (canal R de luz-*.png): 128 = filo de la sombra; el sombreador lo afila a cualquier distancia.
   · Luz del regolito: Lommel-Seeliger (sin oscurecimiento de borde, como el polvo lunar) + realce de oposición + luz rebotada del suelo.
   · La curvatura real de la Luna (radio 1737 km) baja el horizonte a unos 2,4 km. */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.moonexplorer) return;
  const ME = ORMUNDOS.moonexplorer, RUTA = 'packs/onride/moonexplorer/';
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));

  /* PNG → píxeles sin tocar (ni perfil de color ni alfa premultiplicado) */
  function pixeles(url) { return fetch(url).then(r => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.blob(); }).then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })).then(bm => {
    const cv = document.createElement('canvas'); cv.width = bm.width; cv.height = bm.height; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(bm, 0, 0); if (bm.close) bm.close();
    return x.getImageData(0, 0, cv.width, cv.height); }); }

  /* altura en dos bytes (R alto, G bajo) → Float32 en metros, y su textura de media precisión con todos sus niveles de detalle */
  function alturas(T, im, n, ref, tira) { const N = im.width, d = im.data, H = new Float32Array(N * N); for (let i = 0, j = 0; i < N * N; i++, j += 4) H[i] = n.h0 + (d[j] * 256 + d[j + 1]) * n.esc;
    const mips = []; let w = N, a = H; const h16 = f => { const o = new Uint16Array(f.length); for (let i = 0; i < f.length; i++) o[i] = T.DataUtils.toHalfFloat(f[i] - ref); return o; };
    for (;;) { mips.push({ data: h16(a), width: w, height: w }); if (w === 1) break; const w2 = w >> 1, b = new Float32Array(w2 * w2); for (let y = 0; y < w2; y++) for (let x = 0; x < w2; x++) { const k = (y * 2) * w + x * 2; b[y * w2 + x] = (a[k] + a[k + 1] + a[k + w] + a[k + w + 1]) * .25; } a = b; w = w2; }
    const t = new T.DataTexture(mips[0].data, N, N, T.RedFormat, T.HalfFloatType); t.mipmaps = mips; t.generateMipmaps = false; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.internalFormat = 'R16F'; t.needsUpdate = true; tira.push(t);
    return { H, N, tex: t }; }
  function texLuz(T, im, tira) { const t = new T.DataTexture(new Uint8Array(im.data.buffer), im.width, im.height, T.RGBAFormat, T.UnsignedByteType); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.needsUpdate = true; tira.push(t); return t; }

  /* ---------- sombreadores del terreno ---------- */
  const COMUN = `
  uniform sampler2D tAltC, tAltM, tAltL; uniform vec4 uC, uM, uL;   /* cx, cz, lado, píxel */
  uniform float uRef;
  float pesoNivel(vec2 p, vec4 n, float banda) { vec2 d = abs(p - n.xy); return clamp((n.z * .5 - banda * 1.2 - max(d.x, d.y)) / banda, 0., 1.); }
  float altN(sampler2D t, vec4 n, vec2 p, float paso) { vec2 uv = (p - n.xy) / n.z + .5; return textureLod(t, uv, max(0., log2(paso / n.w))).r; }
  float alt(vec2 p, float paso) {
    float wC = pesoNivel(p, uC, 14.), wM = pesoNivel(p, uM, 160.), h;
    if (wC >= 1.) return altN(tAltC, uC, p, paso) + uRef;
    if (wM >= 1.) h = altN(tAltM, uM, p, paso); else { h = altN(tAltL, uL, p, paso); if (wM > 0.) h = mix(h, altN(tAltM, uM, p, paso), wM); }
    if (wC > 0.) h = mix(h, altN(tAltC, uC, p, paso), wC);
    return h + uRef; }`;
  const VERT = `
  uniform vec2 uCentro, uHueco; uniform float uEsc, uMitad, uCurva, uComp; uniform vec3 uOjo;
  varying vec3 vP; varying float vD;
  ${COMUN}
  void main() {
    vec2 p = position.xz * uEsc + uCentro;
    float h = alt(p, uEsc);
    /* borde del anillo: se funde con la rejilla del anillo siguiente (el doble de gruesa) para que no haya grietas */
    vec2 dc = abs(position.xz); float m = clamp((max(dc.x, dc.y) - (uMitad - 7.)) / 5., 0., 1.);
    if (m > 0.) { vec2 f = fract(p / (2. * uEsc) + .001); bool fx = f.x > .25, fz = f.y > .25; float e2 = uEsc * 2., hg = h;
      if (fx && fz) hg = .5 * (alt(p + vec2(-uEsc, uEsc), e2) + alt(p + vec2(uEsc, -uEsc), e2));
      else if (fx) hg = .5 * (alt(p + vec2(-uEsc, 0.), e2) + alt(p + vec2(uEsc, 0.), e2));
      else if (fz) hg = .5 * (alt(p + vec2(0., -uEsc), e2) + alt(p + vec2(0., uEsc), e2));
      else hg = alt(p, e2);
      h = mix(h, hg, m); }
    if (position.y < 0.) h -= uEsc * 6.;                                  /* faldón del último anillo */
    vec2 dh = p - uOjo.xz; h -= dot(dh, dh) * uCurva;                    /* curvatura de la Luna */
    vP = vec3(p.x, h, p.y);
    vec4 mv = modelViewMatrix * vec4(vP, 1.); float d = length(mv.xyz); vD = d;
    /* lo lejano se acerca (sin cambiar hacia dónde está) para caber antes del plano lejano de la cámara */
    if (d > 900.) mv.xyz *= (900. + (d - 900.) * uComp) / d;
    gl_Position = projectionMatrix * mv; }`;
  const FRAG = `
  uniform sampler2D tLuzC, tLuzM, tLuzL, tDet; uniform vec3 uSol, uOjo, uColSol, uAmb; uniform vec2 uCentro, uHueco; uniform float uEsc, uHuecoMitad, uKsC, uKsM, uExp, uGris;
  varying vec3 vP; varying float vD;
  ${COMUN}
  vec2 gPx, gPy;   /* derivadas de la posición, calculadas fuera de las ramas (dentro, el nivel de detalle de la textura saltaba en los bordes de cada nivel) */
  vec4 luzN(sampler2D t, vec4 n, vec2 p) { return textureGrad(t, (p - n.xy) / n.z + .5, gPx / n.z, gPy / n.z); }
  vec2 pend(sampler2D t, vec4 n, vec2 p, float pie) { float e = max(n.w, pie); float h0 = altN(t, n, p, e); return vec2(h0 - altN(t, n, p + vec2(e, 0.), e), h0 - altN(t, n, p + vec2(0., e), e)) / e; }
  #include <common>
  #include <packing>
  #include <dithering_pars_fragment>
  /* sombra de lo construido (módulo, base, vehículos, tú): el mapa de sombras del sol, que monta onride-moonexplorer-base.js */
  uniform sampler2D tSom; uniform mat4 uSomM; uniform float uSomOn, uSomPx;
  float somObj(vec3 q) { if (uSomOn < .5) return 1.; vec4 s = uSomM * vec4(q, 1.); vec3 c = s.xyz / s.w; if (c.x < .002 || c.x > .998 || c.y < .002 || c.y > .998 || c.z > 1.) return 1.;
    /* 4 × 4 muestras con peso bilineal: el borde de la sombra queda en degradado, sin escalones de píxel */
    vec2 t = c.xy / uSomPx - .5, f = fract(t), b = (floor(t) + .5) * uSomPx; float l = 0.;
    for (int i = -1; i <= 2; i++) for (int j = -1; j <= 2; j++) { float wx = i == -1 ? 1. - f.x : (i == 2 ? f.x : 1.), wy = j == -1 ? 1. - f.y : (j == 2 ? f.y : 1.);
      l += wx * wy * step(c.z - .0005, unpackRGBAToDepth(texture2D(tSom, b + vec2(float(i), float(j)) * uSomPx))); } return l / 9.; }
  void main() {
    vec2 p = vP.xz; gPx = dFdx(p); gPy = dFdy(p);
    /* lo que ya pinta el anillo fino de dentro no se repite */
    vec2 dq = abs(p - uHueco); if (max(dq.x, dq.y) < uHuecoMitad - uEsc * .3) discard;   /* se solapan un poco: sin rendijas */
    /* normal del relieve: de cada mapa de alturas con su propio paso (nunca más fino que su píxel: si no, salen facetas) y mezclada entre niveles */
    float pie = vD * .0011, wC = pesoNivel(p, uC, 14.), wM = pesoNivel(p, uM, 160.); vec2 g;
    if (wC >= 1.) g = pend(tAltC, uC, p, pie);
    else { if (wM >= 1.) g = pend(tAltM, uM, p, pie); else { g = pend(tAltL, uL, p, pie); if (wM > 0.) g = mix(g, pend(tAltM, uM, p, pie), wM); } if (wC > 0.) g = mix(g, pend(tAltC, uC, p, pie), wC); }
    vec3 n = normalize(vec3(g.x, 1., g.y));
    /* grano fino: dos escalas de detalle giradas entre sí (guijarros y microcráteres), que se apagan con la distancia */
    vec3 d1 = texture2D(tDet, p * .31).xyz, d2 = texture2D(tDet, vec2(p.x * .7 + p.y * .7, p.y * .7 - p.x * .7) * .047 + .37).xyz;
    float k1 = 1. - smoothstep(6., 34., vD), k2 = 1. - smoothstep(60., 320., vD);
    vec2 dn = (d1.xy - .5) * 1.5 * k1 + (d2.xy - .5) * 1.1 * k2; n = normalize(n + vec3(dn.x, 0., dn.y));
    /* luz: margen de sol del relieve (se afila aquí), huellas y albedo */
    vec4 lz; float ks;
    if (wC >= 1.) { lz = luzN(tLuzC, uC, p); ks = uKsC; }
    else { vec4 a = luzN(tLuzL, uL, p), b = luzN(tLuzM, uM, p); lz = mix(a, b, wM); ks = uKsM; if (wC > 0.) { vec4 c = luzN(tLuzC, uC, p); lz = mix(lz, vec4((c.r - .502) * uKsM / uKsC + .502, c.gba), wC); } }
    float mar = (lz.r - .502) / (.5 * ks);                                 /* tan(sol) − pendiente del horizonte */
    float fil = max(fwidth(mar) * 1.2, .004 + vD * .00002); float sol = smoothstep(-fil, fil, mar); if (vD < 140.) sol *= somObj(vP);
    vec3 V = normalize(uOjo - vP); float mu0 = max(dot(n, uSol), 0.), mu = max(dot(n, V), .02);
    float ls = 2. * mu0 / (mu0 + mu);                                     /* Lommel-Seeliger */
    float lam = mix(ls, mu0 * 2.1, .5);
    float opo = pow(max(dot(V, uSol), 0.), 40.);                          /* realce de oposición: halo claro alrededor de tu propia sombra */
    float alb = (.86 + (lz.b - .43) * .9) * (.93 + (d1.z - .5) * .22 * k1 + (d2.z - .5) * .2 * k2);
    alb *= 1. - lz.g * .34;                                               /* huellas: el suelo removido es más oscuro */
    vec3 base = vec3(.112, .105, .096) * uGris * alb;
    vec3 c = base * (uColSol * (lam * sol * (1. + opo * .55)) + uAmb * (.55 + .45 * n.y));
    c *= uExp;
    gl_FragColor = vec4(c, 1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    #include <dithering_fragment>
  }`;

  /* rejilla de n × n celdas, de −n/2 a n/2, con la diagonal siempre igual; faldon = vuelta de triángulos hacia abajo en el borde */
  function rejilla(T, n, faldon) { const m = n + 1, pos = [], idx = []; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) pos.push(i - n / 2, 0, j - n / 2);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * m + i, b = a + 1, c = a + m, d = c + 1; idx.push(a, c, b, b, c, d); }
    if (faldon) { const b0 = pos.length / 3, B = []; for (let i = 0; i < n; i++) B.push([i, 0]); for (let j = 0; j < n; j++) B.push([n, j]); for (let i = n; i > 0; i--) B.push([i, n]); for (let j = n; j > 0; j--) B.push([0, j]);
      B.forEach(q => pos.push(q[0] - n / 2, -1, q[1] - n / 2)); B.forEach((q, k) => { const a = q[1] * m + q[0], q2 = B[(k + 1) % B.length], b = q2[1] * m + q2[0], c = b0 + k, d = b0 + (k + 1) % B.length; idx.push(a, b, c, b, d, c); }); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g; }

  /* grano fino: mapa repetible de normales (RG) y tono (B) con microcráteres, guijarros y polvo */
  function detalle(T, tira) { const N = 512, H = new Float32Array(N * N), A = new Float32Array(N * N); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const pon = (cx, cy, r, f) => { const r2 = Math.ceil(r * 1.6); for (let y = -r2; y <= r2; y++) for (let x = -r2; x <= r2; x++) { const d = Math.hypot(x, y) / r; if (d > 1.6) continue; const k = ((cy + y + N * 4) % N) * N + (cx + x + N * 4) % N; f(k, d); } };
    for (let i = 0; i < 150; i++) { const r = 2 + Math.pow(rnd(), 3.2) * 20, cx = rnd() * N | 0, cy = rnd() * N | 0, pr = (.5 + rnd() * .5) * r * .34; pon(cx, cy, r, (k, d) => { H[k] += d < 1 ? (d * d - 1) * pr + pr * .16 : pr * .16 * Math.max(0, 1.6 - d) / .6; }); }   /* microcráteres */
    for (let i = 0; i < 1500; i++) { const r = 1 + Math.pow(rnd(), 4) * 6.5, cx = rnd() * N | 0, cy = rnd() * N | 0, al = r * (.5 + rnd() * .6), to = (rnd() - .35) * .5; pon(cx, cy, r, (k, d) => { if (d < 1) { H[k] += Math.sqrt(1 - d * d) * al; A[k] += to * (1 - d); } }); }                  /* guijarros */
    for (let k = 0; k < N * N; k++) { H[k] += (rnd() - .5) * .55; A[k] += (rnd() - .5) * .5; }                                                                                                                                             /* polvo */
    const d = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = y * N + x, dx = H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N], dy = H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x];
      d[k * 4] = cl(128 - dx * 34, 0, 255); d[k * 4 + 1] = cl(128 - dy * 34, 0, 255); d[k * 4 + 2] = cl(128 + A[k] * 150 + H[k] * 3, 0, 255); d[k * 4 + 3] = 255; }
    const t = new T.DataTexture(d, N, N, T.RGBAFormat, T.UnsignedByteType); t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; tira.push(t); return t; }

  /* ---------- la Tierra ---------- */
  /* normal y posición en coordenadas del mundo lunar (el grupo W se mueve con quien mira): se calculan con la matriz local uLocal */
  const T_VERT = `varying vec2 vUv; varying vec3 vN, vPm; uniform mat4 uLocal; void main() { vUv = uv; vN = normalize(mat3(uLocal) * normal); vec4 w = uLocal * vec4(position, 1.); vPm = w.xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
  const T_FRAG = `
  uniform sampler2D tDia, tNoche, tBrn; uniform vec3 uSolT, uOjoT; uniform float uNubes, uExpT;
  varying vec2 vUv; varying vec3 vN, vPm;
  void main() { vec3 N = normalize(vN), V = normalize(uOjoT - vPm);
    vec3 brn = texture2D(tBrn, vUv).rgb; float nub = smoothstep(.18, .95, texture2D(tBrn, vUv + vec2(uNubes, 0.)).b);
    /* relieve: el canal R es altura */
    float e = 1. / 2048.; float hx = texture2D(tBrn, vUv + vec2(e, 0.)).r - brn.r, hy = texture2D(tBrn, vUv + vec2(0., e)).r - brn.r;
    vec3 Tg = normalize(cross(vec3(0., 1., 0.), N)), Bt = cross(N, Tg); vec3 Nb = normalize(N - (Tg * hx + Bt * hy) * 6.);
    float l = dot(N, uSolT), lb = dot(Nb, uSolT), dia = smoothstep(-.12, .28, l);
    vec3 col = texture2D(tDia, vUv).rgb; col = pow(col, vec3(2.2));
    vec3 c = col * max(lb, 0.) * 1.25;
    /* mar: brillo del sol */
    vec3 Hh = normalize(uSolT + V); float mar = 1. - brn.g; c += vec3(1., .93, .8) * pow(max(dot(N, Hh), 0.), 60.) * mar * .55 * step(0., l);
    /* nubes con su propia luz */
    c = mix(c, vec3(1.) * (max(l, 0.) * 1.3 + .02), nub * .92);
    /* de noche: las ciudades */
    vec3 noche = pow(texture2D(tNoche, vUv).rgb, vec3(2.2)); c += noche * (1. - dia) * (1. - nub * .7) * 1.4;
    /* atmósfera: azul en el borde y naranja en el terminador */
    float fr = pow(1. - max(dot(N, V), 0.), 2.6); vec3 atm = mix(vec3(.9, .45, .2), vec3(.3, .58, 1.), smoothstep(-.05, .32, l));
    c += atm * fr * smoothstep(-.22, .45, l) * 1.1;
    c *= uExpT;
    gl_FragColor = vec4(c, 1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
  }`;
  const H_FRAG = `uniform vec3 uSolT, uOjoT; uniform float uExpT; varying vec3 vN, vPm; varying vec2 vUv;
  void main() { vec3 N = normalize(vN), V = normalize(uOjoT - vPm); float a = max(dot(-N, V), 0.); float l = smoothstep(-.35, .45, dot(N, uSolT));
    float k = pow(a, 3.) * smoothstep(0., .22, a); gl_FragColor = vec4(vec3(.3, .55, 1.) * k * l * 2.2 * uExpT, 1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
  }`;

  ME.luna = function (ctx) { const T = ctx.T, raiz = ctx.raiz, tira = ctx.tira, G = new T.Group(); G.name = 'luna';
    const base = raiz + RUTA + 'terreno/', v = '?v=' + ME.VER;
    const cargaTex = u => new Promise(ok => new T.TextureLoader().load(raiz + RUTA + u + v, t => { t.anisotropy = 8; tira.push(t); ok(t); }, undefined, () => ok(null)));
    return fetch(base + 'terreno.json' + v).then(r => r.json()).then(meta => Promise.all([meta, pixeles(base + 'alt-cerca.png' + v), pixeles(base + 'alt-medio.png' + v), pixeles(base + 'alt-lejos.png' + v), pixeles(base + 'luz-cerca.png' + v), pixeles(base + 'luz-medio.png' + v), pixeles(base + 'luz-lejos.png' + v),
      cargaTex('tierra/dia.jpg'), cargaTex('tierra/noche.jpg'), cargaTex('tierra/relieve-mar-nubes.jpg')])).then(q => {
      const meta = q[0], nv = meta.niveles, REF = nv.cerca.h0;                         /* las alturas se guardan respecto a la de la zona, para no perder precisión */
      const AC = alturas(T, q[1], nv.cerca, REF, tira), AM = alturas(T, q[2], nv.medio, REF, tira), AL = alturas(T, q[3], nv.lejos, REF, tira);
      const LC = texLuz(T, q[4], tira), LM = texLuz(T, q[5], tira), LL = texLuz(T, q[6], tira);
      const v4 = n => new T.Vector4(n.cx, n.cz, n.L, n.L / n.N), SOL = new T.Vector3().fromArray(meta.sol).normalize();
      /* altura en la CPU (para pisar el suelo y asentar objetos): bilineal, el mismo criterio que el sombreador */
      const lee = (A, n, x, z) => { const u = (x - n.cx) / n.L * n.N + n.N / 2 - .5, w = (z - n.cz) / n.L * n.N + n.N / 2 - .5, i = cl(Math.floor(u), 0, n.N - 2), j = cl(Math.floor(w), 0, n.N - 2), fu = cl(u - i, 0, 1), fw = cl(w - j, 0, 1), H = A.H, k = j * n.N + i;
        return (H[k] * (1 - fu) + H[k + 1] * fu) * (1 - fw) + (H[k + n.N] * (1 - fu) + H[k + n.N + 1] * fu) * fw; };
      const peso = (n, x, z, b) => cl((n.L * .5 - b * 1.2 - Math.max(Math.abs(x - n.cx), Math.abs(z - n.cz))) / b, 0, 1);
      const altura = (x, z) => { const wC = peso(nv.cerca, x, z, 14); if (wC >= 1) return lee(AC, nv.cerca, x, z); const wM = peso(nv.medio, x, z, 160); let h = wM >= 1 ? lee(AM, nv.medio, x, z) : lee(AL, nv.lejos, x, z) * (1 - wM) + (wM > 0 ? lee(AM, nv.medio, x, z) * wM : 0); if (wC > 0) h = h * (1 - wC) + lee(AC, nv.cerca, x, z) * wC; return h; };
      const normal = (x, z, o, e) => { e = e || .5; const h = altura(x, z); return o.set(h - altura(x + e, z), e, h - altura(x, z + e)).normalize(); };

      /* --- terreno --- */
      const NC = 64, NIV = 11, E0 = .25, det = detalle(T, tira);
      const uni = { tAltC: { value: AC.tex }, tAltM: { value: AM.tex }, tAltL: { value: AL.tex }, tLuzC: { value: LC }, tLuzM: { value: LM }, tLuzL: { value: LL }, tDet: { value: det },
        uC: { value: v4(nv.cerca) }, uM: { value: v4(nv.medio) }, uL: { value: v4(nv.lejos) }, uRef: { value: REF }, uSol: { value: SOL }, uOjo: { value: new T.Vector3() },
        uColSol: { value: new T.Vector3(1, .985, .95).multiplyScalar(3.7) }, uAmb: { value: new T.Vector3(.44, .445, .47) }, uKsC: { value: nv.cerca.sombraK }, uKsM: { value: nv.medio.sombraK },
        tSom: { value: null }, uSomM: { value: new T.Matrix4() }, uSomOn: { value: 0 }, uSomPx: { value: 1 / 2048 },
        uCurva: { value: 1 / (2 * 1737400) }, uComp: { value: .044 }, uExp: { value: 1 }, uGris: { value: 1 } };
      const anillos = [], gA = rejilla(T, NC, false), gF = rejilla(T, NC, true); tira.push(gA, gF);
      for (let k = 0; k < NIV; k++) { const u = Object.assign({}, uni, { uEsc: { value: E0 * Math.pow(2, k) }, uCentro: { value: new T.Vector2() }, uHueco: { value: new T.Vector2() }, uHuecoMitad: { value: k ? NC / 4 * E0 * Math.pow(2, k) : -1 }, uMitad: { value: NC / 2 } });
        const m = new T.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, extensions: { derivatives: true }, dithering: true }); tira.push(m);
        const me = new T.Mesh(k === NIV - 1 ? gF : gA, m); me.frustumCulled = false; me.renderOrder = -5 + k * .01; me.name = 'terreno' + k; G.add(me); anillos.push(me); }

      /* --- cielo: estrellas (no titilan: no hay aire) --- */
      { const n = 3800, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), tam = new Float32Array(n); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < n; i++) { let x, y, z, l; do { x = rnd() * 2 - 1; y = rnd() * 2 - 1; z = rnd() * 2 - 1; l = x * x + y * y + z * z; } while (l > 1 || l < .01); l = Math.sqrt(l);
          /* una banda más densa: la Vía Láctea */
          if (i % 3 === 0) { const a = rnd() * 6.283, b = (rnd() + rnd() + rnd() - 1.5) * .22; x = Math.cos(a) * Math.cos(b); y = Math.sin(b) * .8 + Math.sin(a) * .5; z = Math.sin(a) * Math.cos(b) * .86 - Math.sin(b) * .3; l = Math.hypot(x, y, z); }
          pos[i * 3] = x / l * 1960; pos[i * 3 + 1] = y / l * 1960; pos[i * 3 + 2] = z / l * 1960; const m = Math.pow(rnd(), 5.5), te = rnd(); tam[i] = 1.1 + m * 3.6; const br = .32 + m * .95;
          col[i * 3] = br * (te > .7 ? 1 : .82 + te * .2); col[i * 3 + 1] = br * (.86 + (te > .5 ? .1 : 0)); col[i * 3 + 2] = br * (te < .35 ? 1 : .78 + te * .1); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('tam', new T.BufferAttribute(tam, 1));
        const m = new T.ShaderMaterial({ uniforms: { uPx: { value: 1 }, uBr: { value: 1 }, uOjo: uni.uOjo }, vertexShader: 'attribute float tam; attribute vec3 color; uniform float uPx; uniform vec3 uOjo; varying vec3 vC; void main() { vC = color; vec4 mv = modelViewMatrix * vec4(position + uOjo, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = tam * uPx; }',
          fragmentShader: 'varying vec3 vC; uniform float uBr; void main() { vec2 d = gl_PointCoord - .5; float a = smoothstep(.5, .08, length(d)); gl_FragColor = vec4(vC * uBr * a, 1.); }', blending: T.AdditiveBlending, depthWrite: false, depthTest: true, transparent: true });
        const P = new T.Points(g, m); P.frustumCulled = false; P.renderOrder = -20; P.name = 'estrellas'; G.add(P); G.userData.estrellas = P; tira.push(g, m); }

      /* --- la Tierra: al norte, sobre la base. Mucho más grande que en la realidad (2°) para que sea el ancla de la escena --- */
      const TIERRA = new T.Group(), dirT = new T.Vector3(-.2, .37, -1).normalize(), RT = 228, DT = 1760; G.add(TIERRA); TIERRA.name = 'tierra';
      const uT = { tDia: { value: q[7] }, tNoche: { value: q[8] }, tBrn: { value: q[9] }, uSolT: { value: SOL }, uOjoT: uni.uOjo, uNubes: { value: 0 }, uExpT: { value: 1 } };
      const gT = new T.SphereGeometry(RT, 96, 64), mT = new T.ShaderMaterial({ uniforms: uT, vertexShader: T_VERT, fragmentShader: T_FRAG }); const globo = new T.Mesh(gT, mT); globo.frustumCulled = false; tira.push(gT, mT);
      /* todo lo del sombreador de la Tierra va en coordenadas del mundo lunar (el grupo W se mueve con el asiento): normal y posición se calculan con la matriz local */
      uT.uLocal = { value: new T.Matrix4() };
      const giro = new T.Group(), eje = new T.Group(); eje.rotation.set(.92, 0, -.22, 'ZXY'); eje.add(giro); giro.add(globo); TIERRA.add(eje);
      const gH = new T.SphereGeometry(RT * 1.06, 64, 48), mH = new T.ShaderMaterial({ uniforms: uT, vertexShader: T_VERT, fragmentShader: H_FRAG, side: T.BackSide, blending: T.AdditiveBlending, transparent: true, depthWrite: false }); const halo = new T.Mesh(gH, mH); halo.frustumCulled = false; giro.add(halo); tira.push(gH, mH);
      globo.renderOrder = -15; halo.renderOrder = -14;

      /* --- el sol: disco pequeño y cegador con su destello --- */
      const solG = new T.Group(); G.add(solG); { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.05, 'rgba(255,255,250,1)'); g.addColorStop(.09, 'rgba(255,250,235,.55)'); g.addColorStop(.25, 'rgba(255,240,215,.14)'); g.addColorStop(.6, 'rgba(255,235,210,.03)'); g.addColorStop(1, 'rgba(255,235,210,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
        x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { x.save(); x.translate(128, 128); x.rotate(i * Math.PI / 6 + .2); const gg = x.createLinearGradient(-128, 0, 128, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(.5, 'rgba(255,250,240,.5)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.fillRect(-128, -1.2, 256, 2.4); x.restore(); }
        const t = new T.CanvasTexture(cv); tira.push(t); const sm = new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }); const sp = new T.Sprite(sm); sp.scale.set(620, 620, 1); sp.renderOrder = -12; solG.add(sp); tira.push(sm); G.userData.sol = sp; }

      const ojo = new T.Vector3(), c2 = new T.Vector2(), ant = new T.Vector2();
      const L = { grupo: G, meta, SOL, altura, normal, uni, uT, tierra: TIERRA, anillos,
        /* o = posición de quien mira en coordenadas del mundo lunar; alto = alto del lienzo en píxeles (tamaño de las estrellas) */
        avanza(dt, t, o, alto) { ojo.copy(o); uni.uOjo.value.copy(ojo);
          for (let k = 0; k < NIV; k++) { const e = E0 * Math.pow(2, k), u = anillos[k].material.uniforms; c2.set(Math.floor(ojo.x / (2 * e) + .5) * 2 * e, Math.floor(ojo.z / (2 * e) + .5) * 2 * e); u.uCentro.value.copy(c2); if (k) u.uHueco.value.copy(ant); ant.copy(c2); }
          TIERRA.position.copy(ojo).addScaledVector(dirT, DT); giro.rotation.y = -1.32 + t * .0006; uT.uNubes.value = t * .00012;
          TIERRA.updateMatrix(); eje.updateMatrix(); giro.updateMatrix(); globo.updateMatrix(); uT.uLocal.value.copy(TIERRA.matrix).multiply(eje.matrix).multiply(giro.matrix).multiply(globo.matrix);
          solG.position.copy(ojo).addScaledVector(SOL, 1850);
          G.userData.estrellas.material.uniforms.uPx.value = Math.max(1, (alto || 900) / 900); },
        quita() {} };
      return L; });
  };
})();
