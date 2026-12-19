/* MSGAME · OnRide · DINO SKY · los lugares del valle · mediaservi.com · GPL-3.0
   Parte «lugares» de onride-dinosky.js: partículas comunes (bruma, humo, chispas, resplandores), la Gran Cascada con sus rápidos, su bruma y su arcoíris,
   la Gruta de Cristal (galería de roca con cristales que dan luz), el Volcán Sol (coladas de lava, penacho de humo, géiseres), el corral del T-Rex y la
   estación del acantilado (tarima de tablones con el nido del Pteranodon). Todo es geometría propia en coordenadas del valle. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const P = ORMUNDOS.dinoskyPartes = ORMUNDOS.dinoskyPartes || {};
  P.lugares = async function (c) {
    const T = c.T, W = c.W, GL = c.GL, R = c.R, alto = c.alto, LUG = c.LUG, NIVEL = c.NIVEL, cl = c.cl, mz = c.mz, ss = c.ss, fbm = c.fbm, TAU = Math.PI * 2;
    const rnd = c.semilla(60606), rr = (a, b) => a + (b - a) * rnd(), V3 = (x, y, z) => new T.Vector3(x, y, z), M = c.mat, S = c.siembra;
    const F32 = (a, n) => new T.Float32BufferAttribute(a, n);
    const nuevo = () => ({ pos: [], nor: [], uv: [], col: [], idx: [] });
    const geo = (A, o) => { const g = new T.BufferGeometry(); g.setAttribute('position', F32(A.pos, 3)); if (A.uv.length) g.setAttribute('uv', F32(A.uv, 2)); if (A.col.length) g.setAttribute('color', F32(A.col, 3)); if (A.luz) g.setAttribute('aL', F32(A.luz, 4)); g.setIndex(A.idx);
      if (A.nor.length) g.setAttribute('normal', F32(A.nor, 3)); else g.computeVertexNormals(); return g; };
    const malla = (g, m, orden) => { const o = new T.Mesh(g, m); if (!g.boundingSphere) g.computeBoundingSphere(); o.frustumCulled = g.boundingSphere.radius > 3 && g.boundingSphere.radius < 400; g.boundingSphere.radius += 3; if (orden) o.renderOrder = orden; W.add(o); return o; };

    /* ================= partículas: carteles que miran a la cámara, sin estado (todo sale del reloj) ================= */
    /* tipo 0 = bruma o humo (iluminado por el sol), 1 = chispa o luciérnaga, 2 = resplandor fijo que late */
    function particulas(n, o) { o = o || {}; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', F32([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]);
      const aO = new Float32Array(n * 4), aV = new Float32Array(n * 4), aS = new Float32Array(n * 4), aK = new Float32Array(n * 4); let k = 0;
      const m = c.sm({ transparent: true, depthWrite: false, blending: o.aditivo ? T.AdditiveBlending : T.NormalBlending, uniforms: { uG: { value: V3.apply(null, o.g || [0, 0, 0]) } },
        vertexShader: `attribute vec4 aO,aV,aS,aK;uniform vec3 uG;uniform float uT;varying vec2 vQ;varying vec4 vK;varying vec3 vP;varying float vE,vTp;
void main(){float e=fract(uT/aV.w+aO.w);float tt=e*aV.w;vec3 p=aO.xyz+aV.xyz*tt+uG*tt*tt*.5;
 p.x+=sin(uT*.7+aO.w*40.+tt*.8)*aS.z*e;p.z+=cos(uT*.6+aO.w*31.+tt*.7)*aS.z*e;
 float s=mix(aS.x,aS.y,e);vQ=position.xy;vK=aK;vE=e;vTp=aS.w;vP=p;vec4 mv=modelViewMatrix*vec4(p,1.);mv.xy+=position.xy*s;gl_Position=projectionMatrix*mv;}`,
        fragmentShader: GL + `varying vec2 vQ;varying vec4 vK;varying vec3 vP;varying float vE,vTp;
void main(){float r=length(vQ);if(r>1.)discard;float f=1.-r,a;vec3 col=vK.rgb;
 if(vTp<.5){float n=dsF(vQ*1.6+vK.rg*17.+vE*.6+vP.y*.01);a=smoothstep(0.,.75,f*(.5+n*.95))*vK.a*smoothstep(0.,.12,vE)*(1.-smoothstep(.5,1.,vE));
  col=vK.rgb*(uSolC*.34+mix(uSueloC,uCieloC,.75)*1.1)*mix(.72,1.08,n);col=dsNiebla(col,vP);}
 else if(vTp<1.5){a=(pow(f,3.)+.22*f)*vK.a*smoothstep(0.,.1,vE)*(1.-smoothstep(.7,1.,vE));}
 else{a=pow(f,2.2)*vK.a*(.78+.22*sin(uT*1.7+vK.r*20.+vP.x));}
 gl_FragColor=vec4(dsSal(col),a);}` });
      const me = new T.Mesh(g, m); me.frustumCulled = false; me.renderOrder = o.orden || 6; W.add(me);
      return { m: me, pon(x, y, z, vx, vy, vz, vida, s0, s1, col, a, vaiven, tipo) { if (k >= n) return; aO.set([x, y, z, rnd()], k * 4); aV.set([vx, vy, vz, vida], k * 4); aS.set([s0, s1, vaiven || 0, tipo || 0], k * 4); aK.set([col[0], col[1], col[2], a], k * 4); k++; },
        fin() { g.instanceCount = k; [['aO', aO], ['aV', aV], ['aS', aS], ['aK', aK]].forEach(([nm, ar]) => g.setAttribute(nm, new T.InstancedBufferAttribute(ar, 4))); return this; } }; }
    c.fx = { particulas };
    const bruma = particulas(420), humo = particulas(170, { orden: 5 }), chispas = particulas(420, { aditivo: true }), brasas = particulas(300, { aditivo: true, g: [0, -7, 0] }), chorro = particulas(90, { g: [0, -7.5, 0] });

    /* cajas orientadas (tablones, vigas) con uv a lo largo de la veta */
    function caja(A, cx, cy, cz, hx, hy, hz, ux, uz, tono) { const b0 = A.pos.length / 3, uy = V3(0, 1, 0), ej = [ux, uy, uz], h = [hx, hy, hz], largo = hx >= hz ? 0 : 2, otro = 2 - largo, tn = tono || 1, loc = [0, 0, 0];
      [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]].forEach(([e, s]) => { const n = ej[e], ia = (e + 1) % 3, ib = (e + 2) % 3, a = ej[ia], b = ej[ib], q0 = A.pos.length / 3;
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => { loc[e] = s * h[e]; loc[ia] = i * h[ia]; loc[ib] = j * h[ib]; A.pos.push(cx + ux.x * loc[0] + uz.x * loc[2], cy + loc[1], cz + ux.z * loc[0] + uz.z * loc[2]); A.nor.push(n.x * s, n.y * s, n.z * s);
          A.uv.push((e === largo ? loc[otro] : loc[largo]) / 1.6 + b0 * .137, (e === 1 ? loc[otro] : loc[1]) / .42 + b0 * .31); A.col.push(tn, tn, tn); });
        if (s > 0) A.idx.push(q0, q0 + 1, q0 + 2, q0 + 1, q0 + 3, q0 + 2); else A.idx.push(q0, q0 + 2, q0 + 1, q0 + 1, q0 + 2, q0 + 3); }); }
    /* tronco o poste: cilindro con punta opcional entre dos puntos */
    function poste(A, p0, p1, r0, r1, lados, punta, tono) { const b0 = A.pos.length / 3, d = p1.clone().sub(p0), L = d.length(); d.normalize(); const n1 = (Math.abs(d.y) > .9 ? V3(1, 0, 0) : V3(0, 1, 0)).cross(d).normalize(), n2 = d.clone().cross(n1), tn = tono || 1, ani = punta ? 3 : 2;
      for (let i = 0; i < ani; i++) { const u = i === 2 ? 1 + punta / L : i, r = i === 2 ? .02 : mz(r0, r1, i); for (let j = 0; j <= lados; j++) { const a = j / lados * TAU, nx = n1.x * Math.cos(a) + n2.x * Math.sin(a), ny = n1.y * Math.cos(a) + n2.y * Math.sin(a), nz = n1.z * Math.cos(a) + n2.z * Math.sin(a);
          A.pos.push(p0.x + d.x * L * u + nx * r, p0.y + d.y * L * u + ny * r, p0.z + d.z * L * u + nz * r); A.nor.push(nx, ny + (i === 2 ? .5 : 0), nz); A.uv.push(j / lados * 2 * Math.max(1, Math.round(r0 * 3)), u * L * .7); A.col.push(tn, tn, tn); } }
      for (let i = 0; i < ani - 1; i++) for (let j = 0; j < lados; j++) { const a = b0 + i * (lados + 1) + j, b = a + 1, e = a + lados + 1, f = e + 1; A.idx.push(a, b, e, b, f, e); }
      if (!punta) { const c0 = A.pos.length / 3; A.pos.push(p1.x, p1.y, p1.z); A.nor.push(d.x, d.y, d.z); A.uv.push(.5, .5); A.col.push(tn * .8, tn * .8, tn * .8); for (let j = 0; j < lados; j++) A.idx.push(b0 + lados + 1 + j, b0 + lados + 2 + j, c0); } }

    /* ================= la Gran Cascada ================= */
    { const z0 = -34, z1 = -16, NZ = 18, NU = 16, A = nuevo(), tope = z => alto(157.6, z) + .4, bajo = NIVEL + .05;
      /* la caída */
      for (let i = 0; i <= NZ; i++) { const z = mz(z0, z1, i / NZ), yt = tope(z); for (let j = 0; j <= NU; j++) { const u = j / NU; A.pos.push(156.9 - 8.0 * Math.pow(u, .82) - .5 * Math.sin(i * .9) * u, yt - (yt - bajo) * Math.pow(u, 1.85), z + (i / NZ - .5) * 2.5 * u); A.uv.push(i / NZ, .2 + .8 * u); } }
      for (let i = 0; i < NZ; i++) for (let j = 0; j < NU; j++) { const a = i * (NU + 1) + j, b = a + 1, d = a + NU + 1, e = d + 1; A.idx.push(a, b, d, b, e, d); }
      /* los rápidos de arriba: el agua baja por la ladera hasta el borde */
      { const b0 = A.pos.length / 3, NX = 22, NA = 6; for (let i = 0; i <= NX; i++) { const t = i / NX, x = mz(157.4, 196, t), zc = -25 + 3.2 * Math.sin(x * .11) * t, w = mz(9, 3.2, t); for (let j = 0; j <= NA; j++) { const q = j / NA, z = zc + (q - .5) * 2 * w; A.pos.push(x, alto(x, z) + .32 + .25 * Math.sin(Math.PI * q), z); A.uv.push(t > .93 ? 0 : q, .12); } }
        for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) { const a = b0 + i * (NA + 1) + j, b = a + 1, d = a + NA + 1, e = d + 1; A.idx.push(a, d, b, b, d, e); }
        for (let k = 0; k < 46; k++) { const t = rnd(), x = mz(162, 196, t), lado = rnd() < .5 ? -1 : 1, z = -25 + 3.2 * Math.sin(x * .11) * t + lado * (mz(9, 3.2, t) + rr(-.6, 2.2)), e = rr(1.1, 2.8), q = rr(.75, 1.05); S.pon(S.eRoca[k % 2], x, S.asienta(x, z, e), z, e, rr(0, TAU), [q, q, q], rr(-.12, .12), rr(-.12, .12), e * rr(.8, 1.1)); }
        for (let k = 0; k < 9; k++) { const z = rr(z0 - 1, z1 + 1), e = rr(1.2, 2.4), q = rr(.7, 1); S.pon(S.eRoca[k % 2], rr(146, 149.5), NIVEL - e * .45, z, e, rr(0, TAU), [q, q, q], rr(-.3, .3), rr(-.3, .3), e); } }
      const m = M.mat({}, `void main(){float n1=dsF(vec2(vP.z*1.3,vP.y*.22+uT*2.6)),n2=dsF(vec2(vP.z*3.7+4.,vP.y*.5+uT*4.3));float n=n1*.6+n2*.4;
 float ed=smoothstep(0.,.2,vU.x+(n2-.5)*.14)*smoothstep(1.,.8,vU.x+(n2-.5)*.14);float hilo=smoothstep(.3,.72,n);
 vec3 agua=mix(vec3(.24,.62,.68),vec3(.90,.97,.98),hilo);agua=mix(agua,vec3(1.),smoothstep(.72,1.,vU.y)*.85);
 vec3 c=agua*(uSolC*.36+mix(uSueloC,uCieloC,.8)*1.15);gl_FragColor=vec4(dsSal(dsNiebla(c,vP)),ed*mix(.74,1.,hilo));}`, { lado: T.DoubleSide });
      m.transparent = true; m.depthWrite = false; malla(geo(A), m, 3);
      /* espuma en la poza */
      { const B = nuevo(), N = 28; B.pos.push(148.2, NIVEL + .07, -25); B.uv.push(0, 0); for (let i = 0; i <= N; i++) { const a = i / N * TAU; B.pos.push(148.2 + Math.cos(a) * 9, NIVEL + .07, -25 + Math.sin(a) * 13); B.uv.push(1, a); if (i) B.idx.push(0, i + 1, i); }
        const me = M.mat({}, `void main(){float r=vU.x;vec2 q=vP.xz;float n=dsF(q*.7+vec2(uT*.35,0.))*.6+dsF(q*2.1-vec2(uT*.5,uT*.2))*.4;float a=smoothstep(1.,.25,r)*smoothstep(.34,.62,n+(.5-r)*.5);
 vec3 c=vec3(.97)*(uSolC*.36+mix(uSueloC,uCieloC,.8)*1.1);gl_FragColor=vec4(dsSal(dsNiebla(c,vP)),a*.9);}`, { lado: T.DoubleSide }); me.transparent = true; me.depthWrite = false; malla(geo(B), me, 3); }
      /* bruma al pie y salpicaduras */
      for (let i = 0; i < 70; i++) { const z = rr(z0 - 2, z1 + 2); bruma.pon(rr(145.5, 150.5), NIVEL + rr(.3, 2.5), z, rr(-2.2, -.5), rr(1.0, 2.6), rr(-.6, .6), rr(5, 9), rr(2.5, 4.5), rr(8, 13), [1, 1, 1], rr(.16, .3), .8, 0); }
      for (let i = 0; i < 26; i++) { const z = rr(z0, z1); bruma.pon(156, tope(z) + .5, z, rr(-2.6, -1.4), rr(.2, 1.2), rr(-.3, .3), rr(2.5, 4), 1.4, rr(4, 6), [1, 1, 1], .2, .3, 0); }
      /* arcoíris: se ve con el sol a la espalda, como llega el vuelo */
      { const B = nuevo(), N = 48, r0 = 23, r1 = 27.5, cy = NIVEL + 1, cz = -25, x = 143.5; for (let i = 0; i <= N; i++) { const a = mz(.1, Math.PI - .1, i / N); [r0, r1].forEach((r, k) => { B.pos.push(x, cy + Math.sin(a) * r, cz + Math.cos(a) * r); B.uv.push(k, i / N); }); if (i) { const q = i * 2; B.idx.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
        const ma = M.mat({}, `void main(){float t=vU.x;vec3 c=clamp(vec3(1.5-abs(t*4.-3.2),1.4-abs(t*4.-2.1),1.5-abs(t*4.-.9)),0.,1.);c.r+=clamp(1.-abs(t*4.-.2)*2.,0.,1.)*.4;
 float a=pow(sin(3.1416*t),.8)*smoothstep(0.,.16,vU.y)*smoothstep(1.,.84,vU.y)*(1.-uTarde)*(1.-uCueva)*smoothstep(-.2,.5,normalize(uCam-vP).x*-1.);
 gl_FragColor=vec4(c,a*.34);}`, { lado: T.DoubleSide }); ma.transparent = true; ma.depthWrite = false; ma.blending = T.AdditiveBlending; malla(geo(B), ma, 7); }
    }

    /* ================= la Gruta de Cristal ================= */
    const GRU = (() => { const v = V3(0, 0, 0); const sIn = R.sIn, sOut = R.sOut; if (R.desfiladero) return { sIn, sOut, sitios: [] };
      const s0 = sIn - 34, s1 = sOut + 34, NS = 24, PASO = 1, NR = Math.ceil((s1 - s0) / PASO), A = nuevo(), SUELO = -5.25, cen = [], lad = [];
      const radio = (s, a) => { const fin = Math.min(s - sIn + 7, sOut + 7 - s), boca = ss(20, 6, fin); return mz(8.6 + 2.6 * (fbm(s * .06 + Math.cos(a) * 1.4, Math.sin(a) * 1.4 + 3 + s * .013, 3) - .5) * 2, 6.75, boca); };
      const punto = (s, a, o, hund) => { const f = cl(s / R.ds, 0, R.N - .001), i = Math.floor(f), F = R.F[i], l = Math.hypot(F.x, F.z) || 1, sx = -F.z / l, sz = F.x / l; R.en(s, 0, 0, v); const r = radio(s, a) + (hund || 0), y = Math.max(Math.sin(a) * r, SUELO + .7 * (fbm(s * .2, Math.cos(a) * 3, 2) - .5) - (hund || 0)); return o.set(v.x + sx * Math.cos(a) * r, v.y + y, v.z + sz * Math.cos(a) * r); };
      const p = V3(0, 0, 0);
      for (let i = 0; i <= NR; i++) { const s = s0 + i * PASO; R.en(s, 0, 0, v); cen.push(v.clone()); for (let j = 0; j < NS; j++) { punto(s, j / NS * TAU, p); const ht = alto(p.x, p.z); A.pos.push(p.x, p.y, p.z); A.uv.push(p.y - ht - (p.y - v.y < SUELO + .5 ? -.05 : .22), 0);   /* el suelo de la galería nunca asoma sobre la hierba */ lad.push(p.y - ht); } }   /* lo que asoma por encima de la ladera se descarta en el sombreador: corte limpio contra el terreno */
      for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS, d = a + NS, e = b + NS; /* fuera del cerro la gruta no existe: sin esto el techo caía al suelo y tapaba la salida */ A.idx.push(a, b, d, b, e, d); } lad.length = 0;
      /* las bocas: un cerco de peñascos donde la galería corta la ladera, para que se lea como roca abierta y no como un óvalo recortado */
      { const hechas = []; [[sIn - 7, sIn + 18], [sOut - 18, sOut + 7]].forEach(tr => { for (let s = tr[0]; s <= tr[1]; s += .8) for (let j = 0; j < 40; j++) { const a = j / 40 * TAU; if (Math.sin(a) < -.45 || Math.sin(a) > .8 && s > sIn + 30) continue;   /* en la salida, que se ve desde dentro, sin peñascos colgando del dintel */ punto(s, a, p, 3.4); const ht = alto(p.x, p.z); if (Math.abs(p.y - ht) > .8) continue; if (hechas.some(q => q.distanceToSquared(p) < 9)) continue; hechas.push(p.clone());
          const e = rr(2.3, 3.4) * (Math.sin(a) > .6 ? 1.15 : 1), k = rr(.62, .86), nx = alto(p.x - 1, p.z) - alto(p.x + 1, p.z), nz = alto(p.x, p.z - 1) - alto(p.x, p.z + 1), nl = Math.hypot(nx, 2, nz), hu = e * .5;   /* hundidos en la ladera según su normal: solo asoma la panza */
          S.pon(S.eRoca[Math.floor(rnd() * 2)], p.x - nx / nl * hu, ht - 2 / nl * hu * .4 - e * .3, p.z - nz / nl * hu, e, rr(0, TAU), [k, k * rr(.94, 1), k * rr(.92, 1.04)], rr(-.5, .5), rr(-.5, .5), e * rr(1.3, 1.7)); } }); }
      /* cristales: racimos de prismas de seis caras con punta */
      const prisma = (() => { const B = nuevo(); for (let j = 0; j < 6; j++) { const a0 = j / 6 * TAU, a1 = (j + 1) / 6 * TAU, x0 = Math.cos(a0), z0 = Math.sin(a0), x1 = Math.cos(a1), z1 = Math.sin(a1), am = (a0 + a1) / 2, nx = Math.cos(am), nz = Math.sin(am), q = B.pos.length / 3;
            B.pos.push(x0, 0, z0, x1, 0, z1, x0 * .92, .8, z0 * .92, x1 * .92, .8, z1 * .92, x0 * .92, .8, z0 * .92, x1 * .92, .8, z1 * .92, 0, 1, 0); for (let k = 0; k < 4; k++) B.nor.push(nx, .08, nz); for (let k = 0; k < 3; k++) B.nor.push(nx * .75, .66, nz * .75); B.idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3, q + 4, q + 6, q + 5); } return geo(B); })();
      const COL = [[.18, .95, 1.0], [1.0, .22, .88], [.45, .5, 1.0], [.2, 1.0, .75]], sitios = [], cris = [];
      const nSit = Math.round((sOut - sIn) / 1.15); for (let k = 0; k < nSit; k++) { const s = mz(sIn + 3, sOut - 3, (k + rnd()) / nSit); let a = rr(0, TAU); if (Math.sin(a) < -.55 && Math.abs(Math.cos(a)) < .45) a += 1.2; const zona = Math.sin(s * .13 + 1) > 0 ? 0 : 1, col = COL[rnd() < .72 ? zona : 2 + Math.floor(rnd() * 2)]; const q = punto(s, a, V3(0, 0, 0), .85); if (q.y > alto(q.x, q.z) - 2.5) continue;   /* donde la galería ya ha salido del cerro no hay pared: un cristal ahí quedaría en el aire */ const n = cen[cl(Math.round((s - s0) / PASO), 0, NR)].clone().sub(q); n.y += Math.sin(a) < -.4 ? 3 : 0; n.normalize();
        const lat = Math.abs(Math.cos(a)), gran = (Math.sin(a) < -.3 ? rr(1.2, 2.6) : lat > .6 ? rr(.9, 1.9) : rr(1.1, 2.6)) * (rnd() < .2 ? 1.5 : 1); sitios.push({ p: q, n, col, e: gran });
        const nc = 12 + Math.floor(rnd() * 7); for (let i = 0; i < nc; i++) { const menor = i > 5, ab = menor ? 1.25 : .6, d = n.clone().add(V3(rr(-ab, ab), rr(-ab, ab), rr(-ab, ab))).normalize(), lon = gran * (i ? (menor ? rr(.18, .4) : rr(.4, .85)) : 1.1) + .8, jt = V3(rr(-.5, .5), rr(-.5, .5), rr(-.5, .5)).multiplyScalar(gran * (menor ? .55 : .3)), b = q.clone().add(jt.addScaledVector(n, -jt.dot(n) - .15));   /* el desplazamiento solo corre por la pared, nunca hacia dentro de la galería */   /* base hundida en la roca: que ninguno quede en el aire */ cris.push([b, d, lon, (lon - .8) * rr(.12, .18) + .1, col]); } }
      const mC = M.mat({}, `void main(){vec3 n=normalize(vN);vec3 v=normalize(uCam-vP);float fr=pow(1.-abs(dot(n,v)),2.);float lat=.6+.4*sin(vL.y*5.-uT*1.4+vK.g*9.+vP.x*.3);
 float h=clamp(vL.y,0.,1.);vec3 hn=normalize(n+vec3(.3,.8,.2));float esp=pow(max(dot(reflect(-v,n),hn),0.),24.);
 vec3 fondo=vK*vK*.1;vec3 c=mix(fondo,vK*vK*(.5+.5*lat),smoothstep(0.,.85,h))*(.55+.8*fr)+vK*.5*pow(h,3.)*lat+vec3(1.)*(pow(fr,6.)*.12+esp*.5);gl_FragColor=vec4(dsSal(dsNiebla(c,vP)),1.);}`, {});
      { const im = new T.InstancedMesh(prisma, mC, cris.length), o = new T.Object3D(), up = V3(0, 1, 0), k = new T.Color(); im.frustumCulled = false; cris.forEach((q, i) => { o.position.copy(q[0]); o.quaternion.setFromUnitVectors(up, q[1]); o.scale.set(q[3], q[2], q[3]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const b = rr(.8, 1.15); im.setColorAt(i, k.setRGB(q[4][0] * b, q[4][1] * b, q[4][2] * b)); }); W.add(im); }
      sitios.forEach(q => { chispas.pon(q.p.x + q.n.x * q.e * .5, q.p.y + q.n.y * q.e * .5, q.p.z + q.n.z * q.e * .5, 0, 0, 0, 9, q.e * 2.6, q.e * 2.6, q.col, .16, 0, 2); });
      /* motas de luz que flotan en la galería */
      for (let i = 0; i < 150; i++) { const s = rr(sIn + 2, sOut - 2), a = rr(0, TAU); punto(s, a, p, -rr(1.5, 6)); if (p.y < cen[0].y + SUELO + .6) p.y += 2; const col = COL[Math.floor(rnd() * 4)]; chispas.pon(p.x, p.y, p.z, rr(-.2, .2), rr(-.1, .25), rr(-.2, .2), rr(6, 11), rr(.07, .16), rr(.05, .1), [col[0] * 1.6, col[1] * 1.6, col[2] * 1.6], .9, .5, 1); }
      /* estalactitas y estalagmitas, unidas a la roca */
      const cono = (base, d, lon, rad) => { const b0 = A.pos.length / 3, L = 7, AN = 5, n1 = (Math.abs(d.y) > .9 ? V3(1, 0, 0) : V3(0, 1, 0)).cross(d).normalize(), n2 = d.clone().cross(n1); for (let i = 0; i <= AN; i++) { const u = i / AN, r = rad * Math.pow(1 - u, 1.35) * (1 + .25 * Math.sin(u * 9 + base.x)) + .015; for (let j = 0; j < L; j++) { const a = j / L * TAU; A.pos.push(base.x + d.x * lon * (u - .08) + (n1.x * Math.cos(a) + n2.x * Math.sin(a)) * r, base.y + d.y * lon * (u - .08) + (n1.y * Math.cos(a) + n2.y * Math.sin(a)) * r, base.z + d.z * lon * (u - .08) + (n1.z * Math.cos(a) + n2.z * Math.sin(a)) * r); } }
        for (let i = 0; i < AN; i++) for (let j = 0; j < L; j++) { const a = b0 + i * L + j, b = b0 + i * L + (j + 1) % L, e = a + L, f = b + L; A.idx.push(a, b, e, b, f, e); } };
      for (let k = 0; k < 130; k++) { const s = rr(sIn + 4, sOut - 4), techo = rnd() < .62, a = techo ? rr(.25, Math.PI - .25) : rr(Math.PI + .5, TAU - .5); punto(s, a, p, .3); if (p.y > alto(p.x, p.z) - 2) continue; const lat = Math.abs(Math.cos(a));
        if (techo) cono(p.clone(), V3(rr(-.08, .08), -1, rr(-.08, .08)).normalize(), lat > .5 ? rr(.6, 1.5) : rr(1.2, 3.6), rr(.22, .5)); else cono(p.clone(), V3(rr(-.1, .1), 1, rr(-.1, .1)).normalize(), rr(.7, 2.0), rr(.3, .6)); }
      /* luz de los cristales cocida en la roca; la del día solo entra por las bocas */
      const nv = A.pos.length / 3; A.luz = new Array(nv * 4); const g0 = geo(A), pa = g0.attributes.position, na = g0.attributes.normal, nrm = V3(0, 0, 0), dd = V3(0, 0, 0);
      { /* que las caras miren hacia dentro */ p.fromBufferAttribute(pa, 0); nrm.fromBufferAttribute(na, 0); if (nrm.dot(dd.copy(cen[0]).sub(p)) < 0) { const ix = g0.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g0.computeVertexNormals(); } }
      const luz = g0.attributes.aL.array; for (let i = 0; i < nv; i++) { p.fromBufferAttribute(pa, i); nrm.fromBufferAttribute(na, i); let r = 0, g = 0, b = 0; for (let k = 0; k < sitios.length; k++) { const q = sitios[k]; dd.copy(q.p).addScaledVector(q.n, q.e * .5).sub(p); const d2 = dd.lengthSq(); if (d2 > 520) continue; const d = Math.sqrt(d2) || 1, w = q.e * (.2 + .8 * Math.max(0, nrm.dot(dd) / d)) / (1 + d2 / 5); r += q.col[0] * w; g += q.col[1] * w; b += q.col[2] * w; }
        let dm = 1e9; for (let k = 0; k < cen.length; k++) { const d = cen[k].distanceToSquared(p); if (d < dm) { dm = d; lad[0] = k; } } const sv = s0 + lad[0] * PASO, ab = Math.max(ss(sIn + 14, sIn - 6, sv), ss(sOut - 14, sOut + 6, sv));
        const kb = 1.25 * (1 - .92 * Math.max(ss(sIn + 42, sIn + 12, sv), ss(sOut - 42, sOut - 12, sv))); luz[i * 4] = r * kb; luz[i * 4 + 1] = g * kb; luz[i * 4 + 2] = b * kb; luz[i * 4 + 3] = ab; }
      malla(g0, M.tri(c.tRoca, { tinte: [.30, .27, .32], esc: .045, nor: 1.0, luzv: true, corte: true }));
      return { sIn, sOut, sitios }; })();
    c.gruta = GRU;

    /* ================= el Volcán Sol ================= */
    { const vx = LUG.volcan[0], vz = LUG.volcan[1], A = nuevo(), yC = alto(vx, vz);
      const colada = (az0, r0, r1, w0, w1, sem) => { /* la lava no sube cuestas: se corta donde el terreno deja de bajar */ { let hm = 1e9; for (let r = r0; r < r1; r += 1.5) { const az = az0 + .2 * Math.sin(r * .055 + sem) * (r - r0) / (r1 - r0) + .08 * Math.sin(r * .17 + sem * 2), h = alto(vx + Math.cos(az) * r, vz + Math.sin(az) * r); if (h > hm + .8) { r1 = r; break; } hm = Math.min(hm, h); } } const N = 150, b0 = A.pos.length / 3, pts = []; for (let i = 0; i <= N; i++) { const t = i / N, r = mz(r0, r1, t), az = az0 + .2 * Math.sin(r * .055 + sem) * t + .08 * Math.sin(r * .17 + sem * 2); pts.push([vx + Math.cos(az) * r, vz + Math.sin(az) * r, r, t]); }
        for (let i = 0; i <= N; i++) { const q = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1, w = mz(w0, w1, q[3]) * (1 + .25 * Math.sin(q[2] * .3 + sem)); for (let j = -4; j <= 4; j++) { const x = q[0] - tz / l * w * j / 4, z = q[1] + tx / l * w * j / 4; A.pos.push(x, Math.max(alto(x, z), alto(x + 1.2, z), alto(x - 1.2, z), alto(x, z + 1.2), alto(x, z - 1.2)) + .2 + .3 * (1 - j * j / 16), z); A.uv.push(j / 4, q[2]); A.col.push(q[3], 0, 0); } }
        for (let i = 0; i < N; i++) for (let j = 0; j < 8; j++) { const a = b0 + i * 9 + j, b = a + 1, d = a + 9, e = d + 1; A.idx.push(a, b, d, b, e, d); } return pts; };
      const C1 = colada(2.22, 23, 124, 1.8, 4.2, 1), C2 = colada(2.56, 24, 132, 2.2, 5, 4), C3 = colada(2.92, 23, 118, 1.7, 3.8, 7), C4 = colada(1.62, 24, 126, 2.0, 4.5, 9);
      /* el lago del cráter */
      { const b0 = A.pos.length / 3, N = 26; A.pos.push(vx, yC + 2.2, vz); A.uv.push(0, 0); A.col.push(0, 1, 0); for (let i = 0; i <= N; i++) { const a = i / N * TAU; A.pos.push(vx + Math.cos(a) * 21, yC + 2.2, vz + Math.sin(a) * 21); A.uv.push(0, 21); A.col.push(0, 1, 0); if (i) A.idx.push(b0, b0 + i + 1, b0 + i); } }
      const mL = M.mat({}, `void main(){float fl=vU.y*.11-uT*.2;float n=dsF(vec2(vU.x*1.5+vK.g*vP.x*.1,fl+vK.g*vP.z*.1)),n2=dsF(vec2(vU.x*4.+7.,vU.y*.4-uT*.55)+vK.g*vP.xz*.3);
 float bx=abs(vU.x);float calor=n*.62+n2*.38+(1.-bx*bx*2.1)*.3-vK.r*.2+vK.g*.1;float vivo=smoothstep(.47,.56,calor);
 vec3 costra=vec3(.075,.05,.045)*(.55+.9*dsF(vU*vec2(5.,.9)+3.))*(uSolC*.3+uCieloC)+vec3(.9,.16,.02)*smoothstep(.36,.47,calor)*.5;vec3 lava=mix(vec3(1.5,.16,.01),vec3(3.6,1.7,.28),smoothstep(.5,.85,calor));
 vec3 c=mix(costra,lava,vivo);float a=smoothstep(1.,.8,bx+(n2-.5)*.3)*smoothstep(0.,.04,vK.r+vK.g)*smoothstep(1.,.9,vK.r);
 gl_FragColor=vec4(dsSal(mix(dsNiebla(c,vP),c,vivo*.5)),a);}`, { color: true, lado: T.DoubleSide }); mL.transparent = true; mL.depthWrite = false; mL.polygonOffset = true; mL.polygonOffsetFactor = -2; mL.polygonOffsetUnits = -2; malla(geo(A), mL, 1);
      /* resplandor del cráter y de las coladas, brasas que saltan */
      chispas.pon(vx, yC + 12, vz, 0, 0, 0, 7, 62, 62, [1.9, .55, .08], .5, 0, 2);
      [C1, C2, C3, C4].forEach(pts => { for (let i = 4; i < pts.length; i += 5) { const q = pts[i]; chispas.pon(q[0], alto(q[0], q[1]) + 1.2, q[1], 0, 0, 0, 5, 9 + rnd() * 4, 9, [1.7, .42, .05], .2, 0, 2); if (i % 2) for (let k = 0; k < 2; k++) chispas.pon(q[0] + rr(-2, 2), alto(q[0], q[1]) + .4, q[1] + rr(-2, 2), rr(-.5, .5), rr(1.2, 3.2), rr(-.5, .5), rr(2.5, 5), rr(.2, .34), .05, [3, 1.1, .2], 1, .7, 1); } });
      for (let i = 0; i < 90; i++) { const a = rr(0, TAU), d = rr(0, 16); brasas.pon(vx + Math.cos(a) * d, yC + 4, vz + Math.sin(a) * d, rr(-5, 5), rr(15, 27), rr(-5, 5), rr(3, 5), rr(.6, 1.1), .25, [3.2, 1.2, .2], 1, 0, 1); }
      /* la erupción: surtidor de lava que sube en chorro y cae en bombas, con columna de ceniza oscura */
      for (let i = 0; i < 110; i++) { const a = rr(0, TAU), d = rr(0, 7), sp = rr(3, 13); brasas.pon(vx + Math.cos(a) * d, yC + 5, vz + Math.sin(a) * d, Math.cos(a) * sp, rr(30, 52), Math.sin(a) * sp, rr(5.5, 8), rr(3, 6), 1.2, [1.25, rr(.2, .38), .02], .85, 0, 1); }
      for (let i = 0; i < 26; i++) { const a = rr(0, TAU), d = rr(0, 6); chispas.pon(vx + Math.cos(a) * d, yC + rr(8, 30), vz + Math.sin(a) * d, 0, rr(6, 14), 0, rr(2, 3.5), rr(12, 20), rr(22, 34), [2.2, .5, .06], .4, 2, 1); }
      for (let i = 0; i < 46; i++) { const a = rr(0, TAU), d = rr(0, 9), g = rr(.16, .3); humo.pon(vx + Math.cos(a) * d, yC + rr(6, 14), vz + Math.sin(a) * d, rr(1.8, 3.2), rr(11, 16), rr(-1.8, -.8), rr(16, 22), rr(10, 15), rr(42, 60), [g * 1.15, g, g * .95], rr(.6, .8), 3, 0); }
      /* el penacho: se lo lleva el viento del valle */
      for (let i = 0; i < 64; i++) { const a = rr(0, TAU), d = rr(0, 13), g = rr(.5, .7); humo.pon(vx + Math.cos(a) * d, yC + rr(4, 10), vz + Math.sin(a) * d, rr(2.6, 4.2), rr(6.5, 9.5), rr(-2.4, -1.2), rr(22, 30), rr(13, 19), rr(55, 80), [g, g * .96, g * .93], rr(.5, .72), 3.5, 0); }
      /* géiseres en la ladera, junto al paso del vuelo */
      const v = V3(0, 0, 0); c.geiseres = []; [[1258, -15], [1292, 13], [1330, -12], [1352, 14]].forEach(([s, lat]) => { R.en(s, lat, 0, v); const y = alto(v.x, v.z); c.geiseres.push([v.x, y, v.z]);
        for (let k = 0; k < 20; k++) chorro.pon(v.x + rr(-.3, .3), y + .2, v.z + rr(-.3, .3), rr(-1.2, 1.2), rr(11, 16), rr(-1.2, 1.2), rr(2.2, 3.2), rr(.7, 1.1), rr(3.5, 5.5), [1, 1, 1], .34, .2, 0);
        for (let k = 0; k < 5; k++) bruma.pon(v.x, y + 1, v.z, rr(1, 2), rr(2, 3.5), rr(-1, 0), rr(6, 9), 2, rr(8, 11), [1, 1, 1], .2, 1, 0);
        for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + rr(-.2, .2), e = rr(.6, 1.2), d = rr(1.3, 2); const gx = v.x + Math.cos(a) * d, gz = v.z + Math.sin(a) * d; if (c.pend(gx, gz, alto(gx, gz)) > .9) continue; S.pon(S.eRoca[k % 2], gx, S.asienta(gx, gz, e), gz, e, rr(0, TAU), [.35, .33, .33], rr(-.3, .3), rr(-.3, .3), e); } });
    }

    /* ================= el corral del T-Rex ================= */
    { const tx = LUG.trex[0], tz = LUG.trex[1], A = nuevo(), linea = [[-20, 188], [-19.6, 179], [-17.5, 171.5], [-11, 168.6], [-2, 168.2], [7, 168.5], [13, 169.4], [18, 172.5], [20.4, 180], [20, 189]], pts = [];
      for (let k = 0; k < linea.length - 1; k++) { const a = linea[k], b = linea[k + 1], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .58); for (let i = 0; i < n; i++) pts.push([mz(a[0], b[0], i / n) + tx, mz(a[1], b[1], i / n) - 177 + tz]); }
      pts.forEach((q, i) => { if (i > 59 && i < 64) return; const x = q[0] + rr(-.06, .06), z = q[1] + rr(-.06, .06), y = alto(x, z), h = rr(2.3, 3.0) - (i > 56 && i < 67 ? 1.1 : 0), r = rr(.2, .27); poste(A, V3(x, y - .5, z), V3(x + rr(-.09, .09), y + h, z + rr(-.09, .09)), r * 1.1, r * .85, 8, .45, rr(.75, 1.1)); });
      for (let k = 0; k < linea.length - 1; k++) { const a = linea[k], b = linea[k + 1]; [1.0, 1.9].forEach(h => { const x0 = a[0] + tx, z0 = a[1] - 177 + tz, x1 = b[0] + tx, z1 = b[1] - 177 + tz; poste(A, V3(x0, alto(x0, z0) + h, z0 + .26), V3(x1, alto(x1, z1) + h, z1 + .26), .09, .08, 6, 0, .9); }); }
      /* antorchas a los lados */
      c.antorchas = []; [[-18.3, 172.4], [18.8, 173.4], [-6.5, 167.8], [9.5, 168.0]].forEach(([dx, dz]) => { const x = tx + dx, z = dz - 177 + tz, y = alto(x, z); poste(A, V3(x, y - .4, z), V3(x, y + 3.5, z), .1, .075, 7, 0, .8); poste(A, V3(x, y + 3.3, z), V3(x, y + 3.75, z), .08, .19, 7, 0, .55); c.antorchas.push([x, y + 3.9, z]); });
      malla(geo(A), M.conUV(c.tex.tMad, { tinte: [1.05, .82, .6], color: true }));
      c.pinta(tx, tz + .5, 11, 1); for (let i = 0; i < 26; i++) { const a = rr(0, TAU), d = rr(8.5, 12); if (Math.sin(a) * d < -6) continue; S.ponPlanta(tx + Math.cos(a) * d, tz + Math.sin(a) * d); }
    }

    /* ================= la estación del acantilado ================= */
    { const E = R.P[0], F = R.F[0], l = Math.hypot(F.x, F.z), ax = V3(-F.z / l, 0, F.x / l), az = V3(-F.x / l, 0, -F.z / l), yD = E.y - c.OJO, A = nuevo(), Pj = nuevo(), ptoL = (lx, y, lz) => V3(E.x + ax.x * lx + az.x * lz, y, E.z + ax.z * lx + az.z * lz);
      const X0 = -7.6, X1 = 8.2, Z0 = -10.6, Z1 = 7.2, HX = 1.75, HZ0 = -3.4, HZ1 = 3.1;
      /* tablones */
      for (let z = Z0 + .16; z < Z1; z += .33) { const tn = rr(.78, 1.12), dy = rr(-.012, .012), tramo = (a, b) => { const p = ptoL((a + b) / 2, yD - .045 + dy, z); caja(A, p.x, p.y, p.z, (b - a) / 2, .045, .155, ax, az, tn); };
        if (z > HZ0 && z < HZ1) { tramo(X0 + rr(0, .12), -HX); tramo(HX, X1 - rr(0, .12)); } else tramo(X0 + rr(0, .12), X1 - rr(0, .12)); }
      /* canto y vigas hasta el suelo */
      [[X0, Z0, X1, Z0], [X0, Z1, X1, Z1]].forEach(([a, b, d, e]) => { const p = ptoL((a + d) / 2, yD - .34, b); caja(A, p.x, p.y, p.z, (d - a) / 2 + .1, .26, .1, ax, az, .7); });
      [X0, X1].forEach(x => { const p = ptoL(x, yD - .34, (Z0 + Z1) / 2); caja(A, p.x, p.y, p.z, .1, .26, (Z1 - Z0) / 2 + .1, ax, az, .7); });
      [[-HX, HZ0, HX, HZ0], [-HX, HZ1, HX, HZ1]].forEach(([a, b, d, e]) => { const p = ptoL(0, yD - .2, b); caja(A, p.x, p.y, p.z, HX, .2, .07, ax, az, .62); }); [-HX, HX].forEach(x => { const p = ptoL(x, yD - .2, (HZ0 + HZ1) / 2); caja(A, p.x, p.y, p.z, .07, .2, (HZ1 - HZ0) / 2, ax, az, .62); });
      /* pilotes en las esquinas y a lo largo del canto: bajan hasta el suelo de verdad */
      const pil = []; for (let x = X0; x <= X1 + .01; x += (X1 - X0) / 5) { pil.push([x, Z0], [x, Z1]); } for (let z = Z0 + 3.56; z < Z1 - 1; z += 3.56) { pil.push([X0, z], [X1, z]); }
      pil.forEach(([lx, lz]) => { const p = ptoL(lx + (lx < 0 ? -.16 : .16) * (Math.abs(lx - X0) < .1 || Math.abs(lx - X1) < .1 ? 1 : 0), 0, lz + (lz < 0 ? -.16 : .16) * (Math.abs(lz - Z0) < .1 || Math.abs(lz - Z1) < .1 ? 1 : 0)), y = alto(p.x, p.z); poste(Pj, V3(p.x, y - .8, p.z), V3(p.x, yD + .16, p.z), .15, .13, 8, 0, rr(.7, .95)); });
      /* barandilla de troncos en el lado libre y detrás; el lado del andén lo ponen las barreras de la estación común */
      const bar = (a, b) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.9)); for (let i = 0; i <= n; i++) { const p = ptoL(mz(a[0], b[0], i / n), 0, mz(a[1], b[1], i / n)); poste(Pj, V3(p.x, yD - .05, p.z), V3(p.x, yD + 1.12, p.z), .065, .055, 7, 0, .9); }
        [.58, 1.02].forEach(h => { const p0 = ptoL(a[0], yD + h, a[1]), p1 = ptoL(b[0], yD + h, b[1]); poste(Pj, p0, p1, .045, .045, 6, 0, 1); }); };
      bar([X0 + .15, Z0 + 2.2], [X0 + .15, Z1 - .15]); bar([X0 + .15, Z1 - .15], [-2.4, Z1 - .15]); bar([X0 + .15, Z0 + 2.2], [-3.2, Z0 + .2]);
      /* tótems con antorcha en las esquinas */
      [[X0 + .3, Z0 + .3], [X1 - .3, Z0 + .3], [X0 + .3, Z1 - .3], [X1 - .3, Z1 - .3]].forEach(([lx, lz]) => { const p = ptoL(lx, 0, lz); poste(Pj, V3(p.x, yD - .1, p.z), V3(p.x, yD + 3.3, p.z), .17, .13, 9, 0, .8); poste(Pj, V3(p.x, yD + 3.1, p.z), V3(p.x, yD + 3.62, p.z), .12, .26, 9, 0, .5); c.antorchas.push([p.x, yD + 3.8, p.z]); });
      malla(geo(A), M.conUV(c.tex.tMad, { tinte: [1.25, .98, .72], color: true })); malla(geo(Pj), M.conUV(c.tex.tMad, { tinte: [.9, .7, .5], color: true }));
      /* el nido: un rosco de ramas y paja en el hueco de la tarima */
      { const N = nuevo(), NA = 40, RX = 1.52, RZ = 2.75, cz0 = (HZ0 + HZ1) / 2;
        /* la corona del nido: raíces y ramas viejas entrelazadas alrededor del hueco */ const NN = window.ORQ && ORQ.gafas ? 14 : 22; for (let k = 0; k < NN; k++) { const a = k / NN * TAU + rr(-.08, .08), q = rr(-.12, .12), p0 = ptoL(Math.cos(a) * (RX + q), 0, cz0 + Math.sin(a) * (RZ + q)), p1 = ptoL(Math.cos(a + .1) * (RX + q), 0, cz0 + Math.sin(a + .1) * (RZ + q)), e = rr(1.25, 1.75) * 22 / NN, kq = rr(.8, 1.05); S.pon(S.eRaiz, p0.x, yD - .2 + rr(0, .12), p0.z, e, Math.atan2(-(p1.z - p0.z), p1.x - p0.x) + (k % 2 ? Math.PI : 0), [kq, kq * .95, kq * .85], rr(-.25, .25), rr(-.2, .2), e * rr(.9, 1.2)); }
        const b0 = N.pos.length / 3, pc = ptoL(0, yD - .36, cz0); N.pos.push(pc.x, pc.y, pc.z); for (let i = 0; i <= NA; i++) { const a = i / NA * TAU, p = ptoL(Math.cos(a) * RX, yD - .3, cz0 + Math.sin(a) * RZ); N.pos.push(p.x, p.y, p.z); if (i) N.idx.push(b0, b0 + i + 1, b0 + i); }
        malla(geo(N), M.tri(c.tex.tPaj, { tinte: [.30, .235, .12], esc: .6, nor: 1.5 })); }
      c.est = { E, ax, az, yD };
    }
    /* fuego de las antorchas */
    c.antorchas.forEach(q => { chispas.pon(q[0], q[1] + .5, q[2], 0, 0, 0, 3, 2.6, 2.6, [1.6, .6, .1], .34, 0, 2); for (let k = 0; k < 7; k++) chispas.pon(q[0] + rr(-.08, .08), q[1], q[2] + rr(-.08, .08), rr(-.15, .15), rr(1.0, 1.9), rr(-.15, .15), rr(.5, .9), rr(.3, .42), .06, [2.6, 1.1, .22], .9, .12, 1); });
    [bruma, humo, chispas, brasas, chorro].forEach(q => q.fin());
    return { avanza() {}, quita() {} };
  };
})();
