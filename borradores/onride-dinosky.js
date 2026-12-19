/* MSGAME · OnRide · DINO SKY · mediaservi.com · GPL-3.0
   Vuelo de algo más de dos minutos a lomos de un Pteranodon, con Mevi sentada a tu lado, por un valle prehistórico amable:
   estación en el acantilado · Árbol Milenario y el Brachiosaurus · río y manada · Cascada Prisma · gruta de cristales ·
   cañón de Dormilón · Volcán Sol al atardecer con la bandada · vuelta a la estación (circuito cerrado: se acaba donde se empieza).
   Este archivo es el NÚCLEO: forma del valle (alto(x, z)), recorrido y tiempos, luz del día y del atardecer, cielo, terreno, agua y el bucle del viaje.
   El resto se cuelga de aquí: onride-dinosky-mundo.js (selva, árbol, cascada, gruta, volcán, estación) y onride-dinosky-vida.js (dinosaurios, montura, Mevi, partículas y sonido).
   Modelos y texturas propios en packs/onride/dinosky/ (fuentes en fuentes/onride-dinosky/); texturas de suelo y plantas CC0 compartidas con VULKAN (packs/onride/volcan/).
   Comodidad: el horizonte no se inclina nunca (el alabeo lo hace el animal), el cabeceo se queda en ±20° y hay viñeta suave en los giros. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const VER = '53.77', DUR = 132, TAU = Math.PI * 2, NIVEL = .6;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mz = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const smax = (a, b, k) => { const h = cl(.5 + .5 * (a - b) / k, 0, 1); return mz(b, a, h) + k * h * (1 - h); };

  /* ---------- ruido con semilla fija (el valle sale siempre igual) ---------- */
  const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return mz(mz(h2(xi, yi), h2(xi + 1, yi), u), mz(h2(xi, yi + 1), h2(xi + 1, yi + 1), u), v); };
  const fbm = (x, y, o) => { let a = .5, s = 0, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y); n += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / n; };
  const semilla = s0 => { let s = s0; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

  /* ---------- el valle: lugares (x al este, z al sur, metros) ---------- */
  const LUG = { arbol: [-120, -10], cascada: [156, -25], volcan: [0, -255], est: [-92, 182], trex: [0, 177], lago: [-40, 88], altoCascada: 50 };
  const RIO = [[140, -25, 13], [118, -22, 7], [86, -31, 6], [45, -35, 6], [6, -30, 6.5], [-24, -6, 7], [-37, 38, 8], [-40, 70, 13], [-40, 88, 24]];   /* x, z, medio ancho: de la poza de la cascada a la laguna */
  const CAN = [[50, 157], [0, 160], [-58, 150]];                                  /* eje del cañón de Dormilón */
  /* el recorrido: x, altura de los ojos, z, velocidad deseada (m/s) */
  const RUTA = [[-92, 37.6, 182, 1.7], [-95, 37.2, 156, 11], [-112, 28, 112, 16], [-146, 19, 62, 16], [-158, 18, 8, 13], [-150, 19, -44, 11], [-112, 17.5, -62, 9.5],
    [-66, 12, -52, 13], [-8, 8, -40, 15], [56, 8.5, -30, 15], [108, 12, -30, 13], [136, 14.5, -4, 10], [141, 14, 46, 13], [133, 13, 92, 12],
    [124, 12, 112, 8.5], [104, 11, 133, 6.2], [78, 10, 148, 6], [40, 9, 158, 6.6], [0, 8.5, 159, 7], [-50, 10, 150, 10],
    [-80, 20, 106, 14], [-62, 34, 40, 16], [-36, 46, -40, 16], [-24, 56, -108, 15], [-42, 66, -160, 13], [-92, 72, -186, 13], [-146, 68, -160, 15],
    [-170, 62, -100, 16], [-150, 54, -30, 15], [-136, 49, 50, 15], [-134, 45, 120, 13], [-136, 42, 176, 10], [-130, 40, 208, 8], [-112, 39, 224, 7], [-93, 38.2, 212, 6]];
  const I_BOCA = 14, I_SALE = 17, I_CANON = 19;                                   /* puntos de RUTA: boca de la gruta, salida al cañón y fin del cañón */
  const DESFILADERO = true;   /* el cerro se cruza por un desfiladero abierto con selva (false = por la gruta de cristal) */
  const GAL = []; for (let i = 0; i < RUTA.length; i++) { const tajo = !(i < I_BOCA || i >= I_SALE); if (tajo && !DESFILADERO) continue; const j = (i + 1) % RUTA.length; GAL.push([RUTA[i][0], RUTA[i][1], RUTA[i][2], RUTA[j][0], RUTA[j][1], RUTA[j][2], tajo]); }
  const OJO = 1.45;                                                               /* de los ojos al entarimado de la estación */

  const dSeg = (px, pz, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, t = cl(((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); dSeg.t = t; return Math.hypot(px - ax - vx * t, pz - az - vz * t); };
  /* distancia al río (resta el medio ancho) y dirección de la corriente */
  function rio(x, z) { let m = 1e9, fx = 0, fz = 0; for (let i = 0; i < RIO.length - 1; i++) { const a = RIO[i], b = RIO[i + 1], d = dSeg(x, z, a[0], a[1], b[0], b[1]) - mz(a[2], b[2], dSeg.t); if (d < m) { m = d; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); fx = (b[0] - a[0]) / l; fz = (b[1] - a[1]) / l; } } rio.fx = fx; rio.fz = fz; return m; }
  let TUNEL = null;   /* [[x, y, z] × 5] eje de la gruta, sale del recorrido */
  function dTunel(x, z) { let m = 1e9; for (let i = 0; i < 4; i++) { const a = TUNEL[i], b = TUNEL[i + 1]; m = Math.min(m, dSeg(x, z, a[0], a[2], b[0], b[2])); } return m; }

  /* ---------- altura del terreno ---------- */
  function alto(x, z) {
    const r = Math.hypot(x, z), ca = x / (r || 1), sa = z / (r || 1);
    let h = 1.6 + 3.4 * fbm(x * .011 + 3.1, z * .011 + 7.7, 4) + 1.1 * fbm(x * .045 + 20, z * .045 + 5, 3);
    h += 4 * ss(70, 160, r) * fbm(x * .021 + 40, z * .021 + 13, 3);
    /* el río, la poza y la laguna */
    const dr = rio(x, z); h = mz(h, -1.5 - .5 * fbm(x * .1, z * .1, 2), ss(6, -2.5, dr)); if (dr < 30) h = mz(h, Math.min(h, 2.2), ss(30, 6, dr) * .7);
    /* el anillo de montañas que cierra el valle */
    const rr = 205 + 26 * (fbm(ca * 1.6 + 5, sa * 1.6 + 5, 3) - .5), hr = 80 + 56 * (fbm(ca * 2.4 + 11, sa * 2.4 + 2, 3) - .5), u = cl((r - (rr - 48)) / 48, 0, 1);
    let rim = r < rr ? hr * Math.pow(ss(0, 1, u), 1.2) : hr * (.36 + .64 * (1 - ss(rr, rr + 130, r)));
    rim += (fbm(x * .06, z * .06, 3) - .5) * 10 * ss(.12, .6, u) * (1 - ss(rr + 20, rr + 90, r));
    /* terrazas: farallones escalonados, con repisas donde crece la selva */
    { const paso = 13, t = (rim + 3 * fbm(x * .03 + 2, z * .03 + 6, 2)) / paso, ft = Math.floor(t); rim = mz(rim, (ft + ss(.3, .7, t - ft)) * paso, .72 * ss(4, 16, rim)); }
    h += rim + 70 * ss(300, 560, r) * fbm(x * .006 + 9, z * .006 + 4, 3);
    /* el farallón de la cascada, con el río de arriba */
    if (x > 120) { const wz = ss(64, 34, Math.abs(z + 25)); if (wz > 0) { const hc = LUG.altoCascada * ss(150, 159, x) + (fbm(x * .08, z * .08, 3) - .5) * 4 * ss(150, 156, x); h = mz(h, Math.max(h, hc), wz); if (x > 157) h -= 1.8 * ss(8, 3, Math.abs(z + 25)) * ss(157, 160, x) * (1 - ss(196, 230, x)); } }
    /* la loma del sur y el cerro de la gruta */
    { const d = dSeg(x, z, 62, 133, -38, 131); if (d < 30) h = smax(h, 24 * ss(28, 5, d) * (.8 + .4 * fbm(x * .04 + 3, z * .04, 2)), 4); }
    if (TUNEL) { const a = TUNEL[1], b = TUNEL[2], c = TUNEL[3]; const d = Math.min(dSeg(x, z, mz(a[0], b[0], -.3), mz(a[2], b[2], -.3), b[0], b[2]), dSeg(x, z, b[0], b[2], c[0], c[2])); if (d < 42) h = smax(h, 31 * ss(40, 12, d) * (.9 + .25 * fbm(x * .05 + 8, z * .05, 2)), 4); }
    /* el cañón y el corral de Dormilón */
    { let d = Math.min(dSeg(x, z, CAN[0][0], CAN[0][1], CAN[1][0], CAN[1][1]), dSeg(x, z, CAN[1][0], CAN[1][1], CAN[2][0], CAN[2][1])); d = Math.min(d, Math.hypot(x - LUG.trex[0], z - LUG.trex[1]) - 4);
      if (d < 20) h = mz(h, 3 + .8 * fbm(x * .09, z * .09, 2), ss(20, 10, d)); }
    /* el Volcán Sol */
    { const dv = Math.hypot(x - LUG.volcan[0], z - LUG.volcan[1]); if (dv < 160) { let c = 168 * Math.pow(cl(1 - dv / 142, 0, 1), 1.2) + (fbm(x * .05 + 7, z * .05, 3) - .5) * 14 * ss(142, 70, dv) * ss(14, 40, dv);
        if (dv < 26) c = 168 * Math.pow(1 - 26 / 142, 1.2) - 15 * ss(26, 9, dv); h = smax(h, c, 8); } }
    /* gálibo: por donde pasa el vuelo, el terreno queda siempre por debajo (collados en las crestas, tajo ante la boca de la gruta) */
    for (let i = 0; i < GAL.length; i++) { const g = GAL[i], d = dSeg(x, z, g[0], g[2], g[3], g[5]); if (d < 50) { const y = mz(g[1], g[4], dSeg.t) - (g[6] ? 8.5 : 5.5) + (g[6] ? Math.max(0, d - 7) * 1.7 + (fbm(x * .11, z * .11, 2) - .5) * 3 * ss(4, 12, d) : Math.max(0, d - 9) * .9); if (h > y - 3) h = -smax(-h, -y, 3); } }
    /* la repisa de la estación (después del gálibo: el entarimado se queda a su altura) */
    { const d = Math.hypot(x - LUG.est[0], z - LUG.est[1]); if (d < 24) h = mz(h, RUTA[0][1] - OJO - .32, ss(23, 13, d)); }
    return h;
  }

  /* ---------- recorrido: curva cerrada, velocidad, tiempos y alabeo ---------- */
  function recorrido(T) {
    const cur = new T.CatmullRomCurve3(RUTA.map(p => new T.Vector3(p[0], p[1], p[2])), true, 'centripetal'), nP = RUTA.length, M = 7000, pts = [], vel = [], acu = [0];
    for (let i = 0; i <= M; i++) { const u = i / M; pts.push(cur.getPoint(u)); const f = u * nP, k = Math.floor(f) % nP; vel.push(mz(RUTA[k][3], RUTA[(k + 1) % nP][3], ss(0, 1, f - Math.floor(f)))); if (i) acu.push(acu[i - 1] + pts[i].distanceTo(pts[i - 1])); }
    const L = acu[M], N = Math.round(L), ds = L / N, P = [], F = [], V = new Float32Array(N + 1), ban = new Float32Array(N + 1), U = new Float32Array(N + 1); let j = 0;
    for (let i = 0; i <= N; i++) { const s = Math.min(L, i * ds); while (j < M - 1 && acu[j + 1] < s) j++; const k = cl((s - acu[j]) / (acu[j + 1] - acu[j] || 1), 0, 1); P.push(pts[j].clone().lerp(pts[j + 1], k)); V[i] = mz(vel[j], vel[j + 1], k); U[i] = (j + k) / M * nP; }
    for (let i = 0; i <= N; i++) F.push(P[Math.min(N, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize());
    /* arranque y frenada suaves; después se escala todo para que dure DUR justos */
    for (let i = 0; i <= N; i++) V[i] = Math.min(V[i], Math.sqrt(.6 * .6 + 2 * 1.7 * i * ds), Math.sqrt(.5 * .5 + 2 * 1.3 * (L - i * ds)));
    let t0 = 0; for (let i = 0; i < N; i++) t0 += ds / ((V[i] + V[i + 1]) / 2); const kv = t0 / DUR; for (let i = 0; i <= N; i++) V[i] *= kv;
    const tK = new Float32Array(N + 1); for (let i = 0; i < N; i++) tK[i + 1] = tK[i] + ds / ((V[i] + V[i + 1]) / 2);
    /* alabeo: de la curvatura en planta (positivo = giro a la derecha), suavizado */
    const cru = new Float32Array(N + 1); for (let i = 0; i <= N; i++) { const a = F[Math.max(0, i - 6)], b = F[Math.min(N, i + 6)]; cru[i] = (a.x * b.z - a.z * b.x) / (12 * ds) * V[i] * V[i] / 9.8; }
    for (let i = 0; i <= N; i++) { let s = 0, n = 0; for (let k = -14; k <= 14; k++) { const q = cl(i + k, 0, N); s += cru[q]; n++; } ban[i] = cl(s / n, -.75, .75); }
    const sDe = t => { t = cl(t, 0, DUR); let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (tK[m] <= t) a = m; else b = m; } return (a + cl((t - tK[a]) / (tK[b] - tK[a] || 1), 0, 1)) * ds; };
    const tDe = s => { const f = cl(s / ds, 0, N - .001), i = Math.floor(f); return mz(tK[i], tK[i + 1], f - i); };
    const sDeU = u => { let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (U[m] <= u) a = m; else b = m; } return a * ds; };
    const en = (s, lat, alt, o) => { const f = cl(s / ds, 0, N - .001), i = Math.floor(f), k = f - i, p = P[i], q = P[i + 1], d = F[i], l = Math.hypot(d.x, d.z) || 1; return o.set(mz(p.x, q.x, k) - d.z / l * lat, mz(p.y, q.y, k) + alt, mz(p.z, q.z, k) + d.x / l * lat); };
    return { P, F, V, ban, N, ds, L, sDe, tDe, sDeU, en, kv };
  }

  /* ---------- GLSL común: luz, niebla y salida ---------- */
  const GL = `uniform vec3 uSol,uSolC,uCieloC,uSueloC,uFogC,uCam;uniform float uFogD,uT,uTarde,uCueva;
vec3 dsTono(vec3 c){return (c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);}
vec3 dsSal(vec3 c){return pow(clamp(dsTono(c),0.,1.),vec3(.4545));}
vec3 dsNiebla(vec3 c,vec3 p){vec3 v=p-uCam;float d=length(v);float f=1.-exp(-d*d*uFogD*uFogD);f*=mix(.45,1.,exp(-max(p.y,0.)*.011));float s=pow(max(dot(v/max(d,.01),uSol),0.),8.);return mix(c,uFogC+uSolC*.14*s*(1.-uCueva),f);}
vec3 dsLuz(vec3 n,vec3 a,float ao,float som){float nl=max(dot(n,uSol),0.);vec3 amb=mix(uSueloC,uCieloC,n.y*.5+.5);return a*(uSolC*nl*som+amb*ao);}
float dsH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float dsN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dsH(i),dsH(i+vec2(1.,0.)),f.x),mix(dsH(i+vec2(0.,1.)),dsH(i+vec2(1.,1.)),f.x),f.y);}
float dsF(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*dsN(p);p=p*2.03+vec2(17.1,9.7);a*=.5;}return s/.9375;}
`;
  const GL_CIELO = `uniform vec3 uCen,uHor,uNubL,uNubS;
vec3 dsCieloBase(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uCen,pow(h,.5));float s=max(dot(d,uSol),0.);c+=uSolC*(pow(s,24.)*.10+pow(s,4.)*.035*(1.+uTarde*3.));return mix(uFogC,c,smoothstep(-.06,.05,d.y));}
vec3 dsCielo(vec3 d){vec3 c=dsCieloBase(d);float s=max(dot(d,uSol),0.);
 if(d.y>.005){vec2 q=d.xz/(d.y+.16)*1.15+vec2(uT*.006,uT*.002);float n=dsF(q),n2=dsF(q*2.7+3.1);float cov=smoothstep(.50,.74,n*.75+n2*.25)*smoothstep(.005,.16,d.y);
  float luzN=smoothstep(.35,.85,dsF(q+uSol.xz*.12)-n*.4+.45);vec3 cc=mix(uNubS,uNubL,luzN)+uSolC*.22*pow(s,6.);c=mix(c,cc,cov*.93);}
 c+=uSolC*pow(s,900.)*4.;return c;}
`;

  /* ---------- la luz del viaje: día, atardecer y gruta ---------- */
  const DIA = { sol: [-.52, .74, .36], solC: [2.5, 2.33, 2.0], cielo: [.26, .38, .62], suelo: [.20, .24, .12], cen: [.07, .25, .72], hor: [.50, .74, .96], fog: [.56, .76, .94], fogD: .0012, nubL: [1.25, 1.22, 1.18], nubS: [.62, .70, .85] };
  const TARDE = { sol: [-.74, .21, -.62], solC: [3.4, 1.75, .62], cielo: [.42, .38, .56], suelo: [.36, .24, .15], cen: [.16, .22, .58], hor: [1.0, .64, .30], fog: [1.0, .66, .42], fogD: .0013, nubL: [1.7, 1.0, .55], nubS: [.56, .36, .46] };
  const GRUTA = { solC: [0, 0, 0], cielo: [.07, .13, .17], suelo: [.07, .05, .10], fog: [.015, .03, .05], fogD: .011 };

  function monta(S, op) {
    op = op || {}; const T = THREE, raiz = op.raiz || '../', B = raiz + 'packs/onride/dinosky/', BV = raiz + 'packs/onride/volcan/', q = '?v=' + VER, tira = [], V3 = (x, y, z) => new T.Vector3(x, y, z);
    const W = new T.Group(); W.matrixAutoUpdate = false; S.add(W);   /* el valle */
    const C = new T.Group(); S.add(C);                                /* el Pteranodon, Mevi y lo que vuela contigo */
    const R = recorrido(T);
    { const sA = R.sDeU(I_BOCA) - 16, sB = R.sDeU(I_SALE) + 6, v = V3(0, 0, 0); TUNEL = []; for (let i = 0; i < 5; i++) { R.en(mz(sA, sB, i / 4), 0, 0, v); TUNEL.push([v.x, v.y, v.z]); } R.sA = sA; R.sB = sB; R.sBoca = sA + 16; R.sCanon = R.sDeU(I_CANON);
      /* dónde entra y sale de verdad el vuelo bajo la roca */
      const den = s => { R.en(s, 0, 0, v); return v.y - alto(v.x, v.z) < -1.5; }; let a = sA, b = sB; while (a < sB && !den(a)) a += 1; while (b > a && !den(b)) b -= 1; if (DESFILADERO) { a = sA + 16; b = sB - 6; } R.sIn = a; R.sOut = b; R.desfiladero = DESFILADERO; R.hueco = []; for (let i = 0; i < 9; i++) { R.en(mz(a + 1, b - 1, i / 8), 0, 0, v); R.hueco.push(DESFILADERO ? V3(0, -9999, 0) : V3(v.x, v.y, v.z)); } }
    const fondoAntes = S.background, nieblaAntes = S.fog; S.background = new T.Color(0); S.fog = null;
    const col = a => new T.Vector3(a[0], a[1], a[2]);
    const UG = { uSol: { value: col(DIA.sol).normalize() }, uSolC: { value: col(DIA.solC) }, uCieloC: { value: col(DIA.cielo) }, uSueloC: { value: col(DIA.suelo) }, uFogC: { value: col(DIA.fog) }, uCam: { value: V3(0, 0, 0) }, uFogD: { value: DIA.fogD }, uT: { value: 0 }, uTarde: { value: 0 }, uCueva: { value: 0 },
      uCen: { value: col(DIA.cen) }, uHor: { value: col(DIA.hor) }, uNubL: { value: col(DIA.nubL) }, uNubS: { value: col(DIA.nubS) }, uTun: { value: R.hueco } };
    /* luces para los materiales estándar (dinosaurios, montura, Mevi): las mismas que usan los sombreadores del valle */
    const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1), solL = new T.DirectionalLight(0xffffff, 1), gruL = new T.DirectionalLight(0x66e0ff, 0); S.add(hemi, solL, solL.target, gruL, gruL.target);
    /* un material estándar con el mismo tono y la misma niebla que el valle */
    const matStd = m => { m.fog = false; m.onBeforeCompile = sh => { sh.uniforms.uFogC = UG.uFogC; sh.uniforms.uFogD = UG.uFogD;
        sh.fragmentShader = 'uniform vec3 uFogC;uniform float uFogD;\n' + sh.fragmentShader.replace('#include <tonemapping_fragment>', 'float dsD=length(vViewPosition);gl_FragColor.rgb=mix(gl_FragColor.rgb,uFogC,1.-exp(-dsD*dsD*uFogD*uFogD));gl_FragColor.rgb=(gl_FragColor.rgb*(2.51*gl_FragColor.rgb+.03))/(gl_FragColor.rgb*(2.43*gl_FragColor.rgb+.59)+.14);'); }; return m; };
    const sm = (o) => { const m = new T.ShaderMaterial(o); m.uniforms = Object.assign({}, UG, o.uniforms || {}); tira.push(m); return m; };

    /* --- carga --- */
    let KL = null; const texs = [];
    const kl = () => KL || (KL = new T.KTX2Loader().setTranscoderPath(raiz + 'lib/basis/').detectSupport(op.R || (kl.r = new T.WebGLRenderer())));
    const ktx = (u, srgb) => new Promise((ok, ko) => kl().load(u + q, tx => { tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 4; tx.encoding = srgb ? T.sRGBEncoding : T.LinearEncoding; tx.needsUpdate = true; if (fin) { tx.dispose(); ko(new Error('desmontado')); return; } texs.push(tx); ok(tx); }, undefined, ko));
    const carga = { ktx, par: n => Promise.all([ktx(BV + 'tex/' + n + '_1.ktx2', true), ktx(BV + 'tex/' + n + '_2.ktx2', false)]), uno: n => ktx(BV + 'tex/' + n + '_1.ktx2', true),
      glb: u => new Promise((ok, ko) => new T.GLTFLoader().load(u + q, ok, undefined, ko)), buf: u => fetch(u + q).then(r => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }), glbDe: b => new Promise((ok, ko) => new T.GLTFLoader().parse(b.slice(0), '', ok, ko)) };

    /* --- cielo --- */
    const cielo = new T.Mesh(new T.SphereGeometry(1, 32, 20), sm({ side: T.BackSide, depthWrite: false, depthTest: false,
      vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: GL + GL_CIELO + 'varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=dsCielo(d);c=mix(c,uFogC,uCueva);gl_FragColor=vec4(dsSal(c),1.);}' }));
    cielo.scale.setScalar(1500); cielo.renderOrder = -10; cielo.frustumCulled = false; W.add(cielo);

    /* --- terreno --- */
    const TER = terreno(T, sm, W);
    const c = { T, S, W, C, R, UG, GL, GL_CIELO, LUG, RIO, CAN, RUTA, NIVEL, OJO, TUNEL, alto, rio, dTunel, fbm, vn, cl, mz, ss, semilla, B, BV, raiz, q, carga, sm, matStd, tira, op, sombra: TER.sombra, pinta: TER.pinta, DUR, dia: DIA, tarde: TARDE,
      dSeg, add: o => { W.add(o); return o; }, partes: {}, listo: false };

    /* --- agua del río y la laguna --- */
    agua(T, sm, W);

    /* --- el resto del mundo y la vida --- */
    const P = ORMUNDOS.dinoskyPartes || {}, mods = []; let fin = false, listo = false;
    const arranca = async () => {
      { const lib = src => new Promise((ok, ko) => { const e = document.createElement('script'); e.src = raiz + src; e.onload = ok; e.onerror = ko; document.head.appendChild(e); }); if (!T.GLTFLoader) await lib('lib/gltf.js'); if (!T.KTX2Loader) await lib('lib/ktx2.js?v=' + VER); if (fin) return; }
      const [tH, tR, tA, tG] = await Promise.all([carga.par('musgo'), carga.par('rocaA'), carga.uno('arena'), carga.uno('grava')]); if (fin) return;
      Object.assign(TER.mat.uniforms, { tH1: { value: tH[0] }, tH2: { value: tH[1] }, tR1: { value: tR[0] }, tR2: { value: tR[1] }, tA1: { value: tA }, tG1: { value: tG } }); TER.mat.uniforms.uTex.value = 1; c.tRoca = tR; c.tMusgo = tH; c.tArena = tA;
      const r = []; for (const n of ['mundo', 'lugares', 'vida']) { if (!P[n] || fin) continue; try { r.push(await P[n](c)); } catch (e) { console.warn('DINO SKY ' + n, e); } }
      if (fin) { r.forEach(m => m && m.quita && m.quita()); return; } r.forEach(m => m && mods.push(m)); (c.alFinal || []).forEach(fn => fn()); TER.sube(); listo = true; c.listo = true; try { ctrl.dispatchEvent(new Event('canplay')); } catch (e) {} };
    arranca().catch(e => { console.warn('DINO SKY', e); /* si la carga falla, el viaje sale con lo que haya en vez de quedarse esperando */ try { TER.sube(); } catch (e2) {} listo = true; c.listo = true; try { ctrl.dispatchEvent(new Event('canplay')); } catch (e2) {} });

    /* --- reloj del viaje (se maneja como un vídeo) --- */
    let pausa = false, tt = 0, acabado = false, yaw = 0, tReloj = 0;
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => acabado }, duration: { get: () => DUR }, readyState: { get: () => listo ? 4 : 1 },
      currentTime: { get: () => tt, set: v => { tt = cl(v, 0, DUR); acabado = false; mods.forEach(m => m.reinicia && m.reinicia(tt)); } } });
    ctrl.play = () => { pausa = false; mods.forEach(m => m.pausa && m.pausa(false)); return Promise.resolve(); };
    ctrl.pause = () => { pausa = true; mods.forEach(m => m.pausa && m.pausa(true)); };

    const mt = new T.Matrix4(), mr = new T.Matrix4(), ry = new T.Matrix4(), pos = V3(0, 0, 0), fw = V3(0, 0, 0), sd = V3(0, 0, 0), up = V3(0, 0, 0), v3 = V3(0, 0, 0), UP = V3(0, 1, 0);
    const est = { s: 0, v: 0, ban: 0, y: 0, cab: 0, tarde: 0, cueva: 0, t: 0 }, tBoca = R.tDe(R.sIn + 6), tCanon = R.tDe(R.sOut - 4);
    function donde(t) { const s = R.sDe(t), f = cl(s / R.ds, 0, R.N - .001), i = Math.floor(f), j = i + 1, k = f - i; est.s = s; est.t = t; est.v = t <= 0 || t >= DUR ? 0 : mz(R.V[i], R.V[j], k); est.ban = mz(R.ban[i], R.ban[j], k);
      pos.copy(R.P[i]).lerp(R.P[j], k); fw.copy(R.F[i]).lerp(R.F[j], k).normalize(); est.cab = Math.asin(cl(fw.y, -1, 1)); fw.y = Math.sin(cl(est.cab * .55, -.35, .35)); const l = Math.hypot(fw.x, fw.z) || 1, ch = Math.sqrt(1 - fw.y * fw.y); fw.x *= ch / l; fw.z *= ch / l;
      sd.crossVectors(fw, UP).normalize(); up.crossVectors(sd, fw).normalize(); mt.makeBasis(sd, up, v3.copy(fw).negate()); mt.setPosition(pos); est.y = pos.y;
      est.tarde = ss(tBoca, tCanon, t); est.cueva = DESFILADERO ? 0 : ss(R.sIn - 3, R.sIn + 9, s) * (1 - ss(R.sOut - 10, R.sOut + 3, s)); }
    const lz = (o, a, b, k) => o.set(mz(a[0], b[0], k), mz(a[1], b[1], k), mz(a[2], b[2], k));
    function luz() { const k = est.tarde, g = est.cueva;
      lz(UG.uSol.value, DIA.sol, TARDE.sol, k).normalize(); lz(UG.uSolC.value, DIA.solC, TARDE.solC, k).multiplyScalar(1 - g); lz(UG.uCieloC.value, DIA.cielo, TARDE.cielo, k).lerp(v3.fromArray(GRUTA.cielo), g); lz(UG.uSueloC.value, DIA.suelo, TARDE.suelo, k).lerp(v3.fromArray(GRUTA.suelo), g);
      lz(UG.uFogC.value, DIA.fog, TARDE.fog, k).lerp(v3.fromArray(GRUTA.fog), g); UG.uFogD.value = mz(mz(DIA.fogD, TARDE.fogD, k), GRUTA.fogD, g); lz(UG.uCen.value, DIA.cen, TARDE.cen, k); lz(UG.uHor.value, DIA.hor, TARDE.hor, k); lz(UG.uNubL.value, DIA.nubL, TARDE.nubL, k); lz(UG.uNubS.value, DIA.nubS, TARDE.nubS, k);
      UG.uTarde.value = k; UG.uCueva.value = g;
      hemi.color.setRGB(UG.uCieloC.value.x, UG.uCieloC.value.y, UG.uCieloC.value.z); hemi.groundColor.setRGB(UG.uSueloC.value.x, UG.uSueloC.value.y, UG.uSueloC.value.z); solL.color.setRGB(UG.uSolC.value.x, UG.uSolC.value.y, UG.uSolC.value.z);
      /* en la gruta, una luz de cristal que cambia de cian a magenta */
      const w = .5 + .5 * Math.sin(est.s * .11); gruL.intensity = g * 1.5; gruL.color.setRGB(mz(.15, 1.0, w), mz(.95, .25, w), mz(1.0, .95, w)); }

    const M = { ctrl, dur: DUR, est, R, c, W, C, UG, alto, LUG,
      avanza(dt, Bn) { if (fin) return; tReloj += dt; const corre = !pausa && !acabado && listo; if (corre) { tt += dt; if (tt >= DUR) { tt = DUR; acabado = true; pausa = true; ctrl.dispatchEvent(new Event('ended')); } }
        donde(tt); luz(); UG.uT.value = tReloj; UG.uCam.value.copy(pos);
        /* el valle se coloca al revés que el asiento; el horizonte nunca se inclina */
        ry.makeRotationY(-yaw); mr.copy(mt).multiply(ry); W.matrix.copy(mr).invert(); W.matrixWorldNeedsUpdate = true; C.rotation.y = yaw;
        cielo.position.copy(pos);
        v3.copy(UG.uSol.value).transformDirection(W.matrix); solL.position.copy(v3).multiplyScalar(30); solL.target.position.set(0, 0, 0);
        v3.set(.2, 1, -.5).normalize(); gruL.position.copy(v3).multiplyScalar(20);
        for (let i = 0; i < mods.length; i++) mods[i].avanza(dt, tReloj, pos, corre ? 1 : 0, est, fw, tt, Bn); },
      recentra(a) { yaw = a; },
      quita() { fin = true; mods.forEach(m => { try { m.quita && m.quita(); } catch (e) {} }); S.remove(W, C, hemi, solL, solL.target, gruL, gruL.target); S.background = fondoAntes || null; S.fog = nieblaAntes || null;
        const ya = new Set(); [W, C].forEach(G0 => G0.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !ya.has(o.geometry)) { ya.add(o.geometry); o.geometry.dispose(); } if (o.material) [].concat(o.material).forEach(m => { if (!ya.has(m)) { ya.add(m); m.dispose(); } }); }));
        texs.forEach(x => { try { x.dispose(); } catch (e) {} }); tira.forEach(x => { try { x.dispose(); } catch (e) {} }); if (KL) try { KL.dispose(); } catch (e) {} if (kl.r) { try { kl.r.forceContextLoss(); } catch (e) {} kl.r.dispose(); } } };
    M.avanza(0, null); return M;

    /* ================= terreno ================= */
    function terreno(T, sm, W) {
      const N = window.ORQ && ORQ.gafas ? 186 : 204 /* en gafas, malla algo más abierta: margen para el tope de triángulos */, L = 265.2, n1 = N + 1, paso = 2 * L / N, nv = n1 * n1, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), co = new Float32Array(nv * 4), ma = new Float32Array(nv * 3), H = new Float32Array(nv), idx = new Uint32Array(N * N * 6);
      for (let iz = 0; iz < n1; iz++) for (let ix = 0; ix < n1; ix++) { const i = iz * n1 + ix, x = -L + ix * paso, z = -L + iz * paso, h = alto(x, z); H[i] = h; pos[i * 3] = x; pos[i * 3 + 1] = h; pos[i * 3 + 2] = z; }
      const hh = (ix, iz) => H[cl(iz, 0, N) * n1 + cl(ix, 0, N)];
      for (let iz = 0; iz < n1; iz++) for (let ix = 0; ix < n1; ix++) { const i = iz * n1 + ix, x = pos[i * 3], z = pos[i * 3 + 2], h = H[i], dx = (hh(ix + 1, iz) - hh(ix - 1, iz)) / (2 * paso), dz = (hh(ix, iz + 1) - hh(ix, iz - 1)) / (2 * paso), l = Math.hypot(dx, 1, dz); nor[i * 3] = -dx / l; nor[i * 3 + 1] = 1 / l; nor[i * 3 + 2] = -dz / l;
        /* oclusión: cuánto queda el punto por debajo de lo que lo rodea */
        let s = 0; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; s += hh(ix + Math.round(Math.cos(a) * 5), iz + Math.round(Math.sin(a) * 5)) + hh(ix + Math.round(Math.cos(a) * 2), iz + Math.round(Math.sin(a) * 2)); } const ao = 1 - cl((s / 16 - h) / 16, 0, .5);
        /* tinte de la hierba: manchas grandes de verdes distintos */
        const a = fbm(x * .012 + 5, z * .012 + 1, 3), b = fbm(x * .05 + 9, z * .05 + 3, 2), g1 = [.125, .27, .05], g2 = [.25, .33, .075], g3 = [.06, .175, .05], k1 = ss(.35, .7, a), k2 = ss(.42, .75, b);
        co[i * 4] = mz(mz(g3[0], g1[0], k1), g2[0], k2 * .6); co[i * 4 + 1] = mz(mz(g3[1], g1[1], k1), g2[1], k2 * .6); co[i * 4 + 2] = mz(mz(g3[2], g1[2], k1), g2[2], k2 * .6); co[i * 4 + 3] = ao;
        const dr = rio(x, z), dv = Math.hypot(x - LUG.volcan[0], z - LUG.volcan[1]), dc = Math.min(dSeg(x, z, CAN[0][0], CAN[0][1], CAN[1][0], CAN[1][1]), dSeg(x, z, CAN[1][0], CAN[1][1], CAN[2][0], CAN[2][1]), Math.hypot(x - LUG.trex[0], z - LUG.trex[1]) - 4);
        ma[i * 3] = ss(4.5, .5, dr) * ss(4.5, 1.2, h); ma[i * 3 + 1] = Math.max(ss(17, 9, dc), ss(.62, .8, fbm(x * .03 + 30, z * .03 + 8, 3)) * .8, ss(24, 6, Math.hypot(x - LUG.arbol[0], z - LUG.arbol[1])) * .9); ma[i * 3 + 2] = ss(150, 70, dv); }
      let k = 0; for (let iz = 0; iz < N; iz++) for (let ix = 0; ix < N; ix++) { const a = iz * n1 + ix, b = a + 1, d = a + n1, e = d + 1; idx[k++] = a; idx[k++] = d; idx[k++] = b; idx[k++] = b; idx[k++] = d; idx[k++] = e; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('aC', new T.BufferAttribute(co, 4)); g.setAttribute('aM', new T.BufferAttribute(ma, 3)); g.setIndex(new T.BufferAttribute(idx, 1));
      const mat = sm({ uniforms: { uTex: { value: 0 }, tH1: { value: null }, tH2: { value: null }, tR1: { value: null }, tR2: { value: null }, tA1: { value: null }, tG1: { value: null } },
        vertexShader: 'attribute vec4 aC;attribute vec3 aM;varying vec3 vP,vN,vM;varying vec4 vC;void main(){vP=position;vN=normal;vC=aC;vM=aM;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: GL + `varying vec3 vP,vN,vM;varying vec4 vC;uniform sampler2D tH1,tH2,tR1,tR2,tA1,tG1;uniform vec3 uTun[9];uniform float uTex;
vec2 dCap(vec3 p,vec3 a,vec3 b){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return vec2(length(pa-ba*h),a.y+ba.y*h);}
void main(){
 if(distance(vP,uTun[4])<90.){vec2 d=dCap(vP,uTun[0],uTun[1]),e;for(int i=1;i<8;i++){e=dCap(vP,uTun[i],uTun[i+1]);if(e.x<d.x)d=e;}if(d.x<6.25&&vP.y>d.y-4.4)discard;}
 vec3 n=normalize(vN);float pend=1.-n.y;vec2 u=vP.xz;
 vec3 dh=vec3(1.),dhf=vec3(1.),da=vec3(1.),dr=vec3(1.),dr2=vec3(1.);vec4 h2=vec4(.5,.5,1.,.5);vec3 r2x=vec3(.5,.5,1.),r2y=r2x,r2z=r2x;float rAlt=.5;vec3 w=pow(abs(n),vec3(6.));w/=(w.x+w.y+w.z);
 if(uTex>.5){vec3 hm=texture2D(tH1,u*.17,8.).rgb+.015;dh=clamp(texture2D(tH1,u*.17).rgb/hm,.35,2.2);dhf=clamp(texture2D(tH1,u*.023).rgb/hm,.5,1.7);h2=texture2D(tH2,u*.17);
  vec3 am=texture2D(tA1,u*.2,8.).rgb+.015;da=clamp(texture2D(tA1,u*.2).rgb/am,.4,2.);
  vec3 rm=texture2D(tR1,u*.11,8.).rgb+.01;dr=clamp((texture2D(tR1,vP.zy*.11).rgb*w.x+texture2D(tR1,vP.xz*.11).rgb*w.y+texture2D(tR1,vP.xy*.11).rgb*w.z)/rm,.45,1.9);
  vec4 a=texture2D(tR2,vP.zy*.11),b=texture2D(tR2,vP.xz*.11),c=texture2D(tR2,vP.xy*.11);r2x=a.xyz;r2y=b.xyz;r2z=c.xyz;rAlt=a.a*w.x+b.a*w.y+c.a*w.z;
  /* grano fino de la roca para los farallones que pasan cerca */
  vec2 ud=mix(vP.xz,(abs(n.x)>abs(n.z)?vP.zy:vP.xy),step(.45,pend));dr2=clamp(texture2D(tR1,ud*.29).rgb/rm,.5,1.7);}
 float kR=smoothstep(.17,.36,pend+(rAlt-.5)*.14+(dsN(u*.35)-.5)*.06);
 /* roca: estratos pintados, oscura y volcánica junto al Volcán Sol, verdín en lo que mira arriba */
 float e=vP.y*.085+dsN(u*.035)*1.3+dsN(u*.3)*.25;float banda=smoothstep(.15,.5,fract(e))*(1.-smoothstep(.6,.95,fract(e)));
 vec3 cr=mix(vec3(.62,.50,.37),vec3(.50,.39,.30),banda*.7);cr=mix(cr,vec3(.80,.67,.50),smoothstep(.55,.95,dsN(u*.05+vP.y*.03)));cr=mix(cr,vec3(.17,.13,.13),vM.z*.9);
 cr*=mix(vec3(1.),dr,.75)*mix(vec3(1.),dr2,.5);cr=mix(cr,vC.rgb*.75,smoothstep(.62,.9,n.y)*.55*(1.-vM.z));
 float bl=dsN(u*2.7)*dsN(u*8.3+3.);vec3 ah=vC.rgb*mix(vec3(1.),dh,.65)*mix(vec3(1.),dhf,.5)*mix(.78,1.28,bl);ah=mix(ah,vec3(.20,.15,.12)*dh,vM.z*.7);
 vec3 at=vec3(.40,.28,.17)*da;vec3 aa=vec3(.86,.76,.52)*mix(vec3(1.),da,.6);
 vec3 alb=mix(ah,at,vM.y*smoothstep(.25,.6,dsN(u*.22)+vM.y*.6));alb=mix(alb,aa,vM.x);alb=mix(alb,cr,kR);
 vec3 nh=normalize(n+vec3(h2.x*2.-1.,0.,h2.y*2.-1.)*.4);
 vec3 nr=normalize(n+(vec3(0.,r2x.y*2.-1.,r2x.x*2.-1.)*w.x+vec3(r2y.x*2.-1.,0.,r2y.y*2.-1.)*w.y+vec3(r2z.x*2.-1.,r2z.y*2.-1.,0.)*w.z)*1.1);
 vec3 nn=normalize(mix(nh,nr,kR));float ao=mix(h2.z,r2x.z*w.x+r2y.z*w.y+r2z.z*w.z,kR);ao=mix(1.,ao,.7)*vC.a;
 float hum=smoothstep(1.6,.5,vP.y)*(1.-kR);alb*=mix(1.,.62,hum);
 vec3 c=dsLuz(nn,alb,ao,smoothstep(.2,.95,vC.a));
 gl_FragColor=vec4(dsSal(dsNiebla(c,vP)),1.);}` });
      /* el relieve va en 3 x 3 trozos que comparten vértices: cada uno se deja de pintar cuando queda fuera de la vista */
      { const NC = 3, nq = N / NC; for (let cz = 0; cz < NC; cz++) for (let cx = 0; cx < NC; cx++) { const ix0 = cx * nq, iz0 = cz * nq, id = new Uint32Array(nq * nq * 6); let q = 0, y0 = 1e9, y1 = -1e9;
          for (let iz = iz0; iz < iz0 + nq; iz++) for (let ix = ix0; ix < ix0 + nq; ix++) { const a = iz * n1 + ix, b = a + 1, d = a + n1, e = d + 1; id[q++] = a; id[q++] = d; id[q++] = b; id[q++] = b; id[q++] = d; id[q++] = e; y0 = Math.min(y0, H[a]); y1 = Math.max(y1, H[a]); }
          const gc = new T.BufferGeometry(); ['position', 'normal', 'aC', 'aM'].forEach(n => gc.setAttribute(n, g.attributes[n])); gc.setIndex(new T.BufferAttribute(id, 1)); const lc = nq * paso / 2;
          gc.boundingSphere = new T.Sphere(new T.Vector3(-L + (ix0 + nq / 2) * paso, (y0 + y1) / 2, -L + (iz0 + nq / 2) * paso), Math.hypot(lc, lc, (y1 - y0) / 2) + 2); const mc = new T.Mesh(gc, mat); W.add(mc); tira.push(gc); } }
      /* el contorno lejano: malla más abierta, por fuera de la de cerca */
      { const P2 = (window.ORQ && ORQ.gafas) ? 24 : 12, L2 = 732, N2 = Math.round(2 * L2 / P2), m1 = N2 + 1, p = [], nn = [], cc = [], mm = [], ii = [], H2 = new Float32Array(m1 * m1);
        for (let iz = 0; iz < m1; iz++) for (let ix = 0; ix < m1; ix++) { const x = -L2 + ix * P2, z = -L2 + iz * P2; let h = alto(x, z); if (Math.abs(x) < L - .5 && Math.abs(z) < L - .5) h -= 1.2; H2[iz * m1 + ix] = h; p.push(x, h, z); const a = fbm(x * .012 + 5, z * .012 + 1, 3); cc.push(mz(.06, .15, a), mz(.18, .29, a), .055, 1); mm.push(0, 0, ss(150, 70, Math.hypot(x - LUG.volcan[0], z - LUG.volcan[1]))); }
        const g2 = (ix, iz) => H2[cl(iz, 0, N2) * m1 + cl(ix, 0, N2)];
        for (let iz = 0; iz < m1; iz++) for (let ix = 0; ix < m1; ix++) { const dx = (g2(ix + 1, iz) - g2(ix - 1, iz)) / (2 * P2), dz = (g2(ix, iz + 1) - g2(ix, iz - 1)) / (2 * P2), l = Math.hypot(dx, 1, dz); nn.push(-dx / l, 1 / l, -dz / l); }
        const lim = L - P2 - 1; for (let iz = 0; iz < N2; iz++) for (let ix = 0; ix < N2; ix++) { const x = -L2 + ix * P2, z = -L2 + iz * P2; if (x > -lim && x + P2 < lim && z > -lim && z + P2 < lim) continue; const a = iz * m1 + ix, b = a + 1, d = a + m1, e = d + 1; ii.push(a, d, b, b, d, e); }
        const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); gg.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); gg.setAttribute('aC', new T.Float32BufferAttribute(cc, 4)); gg.setAttribute('aM', new T.Float32BufferAttribute(mm, 3)); gg.setIndex(ii);
        const m2 = new T.Mesh(gg, mat); m2.frustumCulled = false; W.add(m2); }
      const at = g.attributes.aC, am = g.attributes.aM;
      /* oscurece el suelo bajo un árbol o un animal (sombra de contacto pintada en la malla) y ensucia de tierra */
      const toca = (x, z, r, fn) => { const x0 = Math.max(0, Math.floor((x - r + L) / paso)), x1 = Math.min(N, Math.ceil((x + r + L) / paso)), z0 = Math.max(0, Math.floor((z - r + L) / paso)), z1 = Math.min(N, Math.ceil((z + r + L) / paso));
        for (let iz = z0; iz <= z1; iz++) for (let ix = x0; ix <= x1; ix++) { const i = iz * n1 + ix, d = Math.hypot(pos[i * 3] - x, pos[i * 3 + 2] - z); if (d < r) fn(i, 1 - d / r); } };
      return { mat, sombra: (x, z, r, k) => toca(x, z, r, (i, w) => { co[i * 4 + 3] *= 1 - k * w * w * (3 - 2 * w); }), pinta: (x, z, r, k) => toca(x, z, r, (i, w) => { ma[i * 3 + 1] = Math.max(ma[i * 3 + 1], k * w); }), sube: () => { at.needsUpdate = true; am.needsUpdate = true; } };
    }

    /* ================= agua ================= */
    function agua(T, sm, W) {
      const P0 = 2.6, x0 = -74, x1 = 158, z0 = -48, z1 = 118, nx = Math.ceil((x1 - x0) / P0), nz = Math.ceil((z1 - z0) / P0), m1 = nx + 1, D = new Float32Array(m1 * (nz + 1)), p = [], a = [], ii = [];
      for (let iz = 0; iz <= nz; iz++) for (let ix = 0; ix <= nx; ix++) { const x = x0 + ix * P0, z = z0 + iz * P0, d = NIVEL - alto(x, z); D[iz * m1 + ix] = d; rio(x, z); p.push(x, NIVEL, z); a.push(d, rio.fx, rio.fz, ss(30, 6, Math.hypot(x - LUG.lago[0], z - LUG.lago[1]))); }
      for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) { const i = iz * m1 + ix, b = i + 1, d = i + m1, e = d + 1; if (Math.max(D[i], D[b], D[d], D[e]) < -.25) continue; ii.push(i, d, b, b, d, e); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aA', new T.Float32BufferAttribute(a, 4)); g.setIndex(ii);
      const mat = sm({ transparent: true, depthWrite: false,
        vertexShader: 'attribute vec4 aA;varying vec3 vP;varying vec4 vA;void main(){vP=position;vA=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: GL + GL_CIELO + `varying vec3 vP;varying vec4 vA;
void main(){float prof=vA.x;if(prof<0.)discard;vec2 fl=vA.yz*(1.-vA.w);vec2 u=vP.xz;
 vec2 q1=u*.55-fl*uT*.9,q2=u*1.3-fl*uT*1.5+vec2(uT*.05,uT*.04);
 float e=.12;float a0=dsF(q1)+dsF(q2)*.45;float ax=dsF(q1+vec2(e,0.))+dsF(q2+vec2(e,0.))*.45;float az=dsF(q1+vec2(0.,e))+dsF(q2+vec2(0.,e))*.45;
 vec3 n=normalize(vec3(-(ax-a0)/e*.16,1.,-(az-a0)/e*.16));
 vec3 v=normalize(uCam-vP);float fr=.03+.97*pow(1.-max(dot(v,n),0.),5.);
 vec3 rf=dsCielo(reflect(-v,n));
 vec3 base=mix(vec3(.16,.62,.55),vec3(.02,.20,.30),smoothstep(0.,2.2,prof));base=dsLuz(vec3(0.,1.,0.),base,1.,1.)*.75;
 vec3 c=mix(base,rf,fr)+uSolC*pow(max(dot(reflect(-uSol,n),v),0.),260.)*1.6;
 float esp=smoothstep(.34,.0,prof)*smoothstep(.35,.7,dsN(u*1.7+fl*uT*.6)+.25);c=mix(c,dsLuz(vec3(0.,1.,0.),vec3(.95),1.,1.),esp*.75);
 float al=smoothstep(0.,.22,prof)*mix(.72,.96,smoothstep(0.,1.6,prof));al=max(al,fr*smoothstep(0.,.1,prof));
 gl_FragColor=vec4(dsSal(dsNiebla(c,vP)),al);}` });
      const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 2; W.add(m); return { m };
    }
  }

  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => id === 'dinosky' ? monta(S, op) : montaAntes(id, S, op);
  ORMUNDOS.lista.push({ id: 'dinosky', titulo: 'DINO SKY', sub: 'VUELA SOBRE EL VALLE DE LOS DINOSAURIOS', poster: '../packs/onride/carteles/dinosky-h.webp' });
  ORMUNDOS.dinosky = { monta, RUTA, LUG, alto, DUR, VER };
  ORMUNDOS.dinoskyPartes = ORMUNDOS.dinoskyPartes || {};
})();
