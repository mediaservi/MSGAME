/* OnRide · VULKAN — el exterior: la isla tiki (v42.4: circuito cerrado con estación, vida y fuego nuevo)
   Lo carga onride-volcan.js cuando ruta.json trae «isla». Todo cuelga del mismo grupo W (coordenadas de la caverna) y usa su sombreado común
   (sol, cielo, niebla y curva de cine). Recursos en packs/onride/volcan/: isla.glb (relieve con sombra del sol, cielo visible y mezcla de
   materiales por vértice), tikis.glb (tres tallas y la gran cara de la boca), isla-atrezo.glb (plantas, árbol y rocas CC0 aligerados),
   cielo.jpg (HDRI CC0 con curva de tonos) y tex/*.ktx2. Generadores en fuentes/onride-volcan/ (isla.py, tikis.py, isla-atrezo.mjs, texturas_isla.py, une.py).
   ORVULKAN_ISLA.monta(ctx) → Promise<{ avanza(st, dt, t, zona, expo), quita() }> */
(function () {
  'use strict';
  const CIELO_F = `uniform sampler2D tCielo;uniform float uOff;
vec3 cieloDe(vec3 d){float e=asin(clamp(d.y,-1.,1.));float u=atan(d.x,d.z)/6.2831853+uOff;float v=1.-(1.5708-e)/1.7279;
vec3 c=texture2D(tCielo,vec2(u,clamp(v,.006,.996))).rgb;c=pow(c,vec3(2.2));return mix(vec3(.30,.13,.18),c,smoothstep(-.02,.03,v));}`;
  const SKY_V = `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`;
  const SKY_F = `varying vec3 vD;uniform float uExp;` + CIELO_F + `
void main(){vec3 c=cieloDe(normalize(vD))*(uExp/.42);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);}`;
  const SOLC = 'vec3(2.7,1.15,.40)', AMB = 'mix(vec3(.28,.16,.13),vec3(.36,.26,.60),';   /* v44.7 · atardecer: sol bajo y naranja, cielo morado */

  function monta(c) {
    const T = c.T, W = c.W, R = c.R, I = R.isla, UG = c.UG, B = c.B, q = c.q, G_V = c.G_V, G_F = c.G_F, MAR = I.mar, N0 = R.ext.n, N1 = R.ext.n1 || 1e9, S1 = R.ext.s1 || 1e9, paso = R.paso;
    const cl = (v, a, b) => Math.max(a, Math.min(b, v)), propios = [], sectores = [], UCAM = { value: new T.Vector3() }, UALTO = { value: 800 };
    let s = 20260712; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
    const add = (o, sec, lejos) => { W.add(o); o.frustumCulled = false; if (sec !== undefined) sectores.push({ o, a: sec[0], b: sec[1], lejos: !!lejos }); propios.push(o); return o; };
    /* el tramo de vía más cercano a un punto (en metros de recorrido), para ocultar lo que queda lejos */
    const sDe = (x, z) => { let m = 1e9, k = 0; for (let i = 0; i < R.N; i += 6) { if (i >= N0 && i < N1) { i = N1 - 6; continue; } const p = R.P[i], d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z); if (d < m) { m = d; k = i; } } return k * paso; };
    const SEC = window.ORQ && ORQ.gafas ? 120 : 60, secDe = (x, z) => Math.floor(sDe(x, z) / SEC);   /* gafas (fase 2): sectores de siembra de 120 m (la mitad de llamadas; en pantalla, 60 m como siempre) */

    return (async () => {
      const [gi, gt, ga, cielo, tAr, tHo, tMu, tPal, tBam, tPaj, tRoc, tCos, tAtr, tAra, tHel, tCal, tAnt, tPaH, tPaT, tArH] = await Promise.all([c.glb('isla.glb'), c.glb('tikis.glb'), c.glb('isla-atrezo.glb'),
        new Promise((ok, ko) => new T.TextureLoader().load(B + 'cielo.jpg' + q, ok, undefined, ko)), c.par('arena'), c.par('hojas'), c.par('musgo'), c.par('palma'), c.par('bambu'), c.par('paja'), c.par('roca'), c.par('costa'), c.par('arbol_tronco'),
        c.ktx('arbol_ramas_1'), c.ktx('helecho_1'), c.ktx('calatea_1'), c.ktx('anturio_1'), c.ktx('pachira_hojas_1'), c.ktx('pachira_tronco_1'), c.ktx('arbol_hojas_1')]);
      cielo.wrapS = T.RepeatWrapping; cielo.wrapT = T.ClampToEdgeWrapping; cielo.minFilter = cielo.magFilter = T.LinearFilter; cielo.generateMipmaps = false; cielo.encoding = T.LinearEncoding; c.texs.push(cielo);
      /* la estación ocupa su sitio: nada plantado dentro de su huella */
      const EI = 12, EP = R.P[EI], EF = R.F[EI], ELx = -EF.z, ELz = EF.x, enEst = o => { const dx = o[0] - EP.x, dz = o[2] - EP.z, a = dx * EF.x + dz * EF.z, l = dx * ELx + dz * ELz; return Math.abs(a) < 21 && Math.abs(l) < 9.5; };
      ['palmeras', 'arboles', 'plantas', 'rocas', 'antorchas', 'tikis'].forEach(k => { I[k] = I[k].filter(o => !enEst(o)); });
      /* v53.17 · la boca de salida del volcán queda despejada: una planta flotaba en el aire junto al túnel (Josep 15-12) */
      { const SX = I.fin && I.fin.sale; if (SX) ['palmeras', 'arboles', 'plantas', 'rocas'].forEach(k => { I[k] = I[k].filter(o => Math.hypot(o[0] - SX[0], o[2] - SX[2]) > (k === 'plantas' ? 20 : 11)); }); }
      /* v43.1 · todo pisa el suelo que se ve: las alturas de isla.json salen del relieve fino y la malla del terreno está aligerada, así que tallas, antorchas, rocas o cabañas
         podían quedar medio palmo en el aire o hundidas. Se mide la malla (triángulos repartidos en una rejilla de 3 m) y cada cosa baja o sube a su sitio; las anchas, al punto más bajo de su base. */
      let altT = () => null;
      { const CE = 3, cel = new Map(), tri = []; gi.scene.traverse(o => { if (!o.isMesh || !o.geometry.index) return; const P = o.geometry.attributes.position, X = o.geometry.index;
          for (let t = 0; t < X.count; t += 3) { const a = X.getX(t), b = X.getX(t + 1), d = X.getX(t + 2), k = tri.length; tri.push(P.getX(a), P.getY(a), P.getZ(a), P.getX(b), P.getY(b), P.getZ(b), P.getX(d), P.getY(d), P.getZ(d));
            const x0 = Math.floor(Math.min(tri[k], tri[k + 3], tri[k + 6]) / CE), x1 = Math.floor(Math.max(tri[k], tri[k + 3], tri[k + 6]) / CE), z0 = Math.floor(Math.min(tri[k + 2], tri[k + 5], tri[k + 8]) / CE), z1 = Math.floor(Math.max(tri[k + 2], tri[k + 5], tri[k + 8]) / CE);
            if ((x1 - x0) * (z1 - z0) > 400) continue; for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const key = i * 4096 + j; let L = cel.get(key); if (!L) cel.set(key, L = []); L.push(k); } } });
        const alt = (x, z) => { const L = cel.get(Math.floor(x / CE) * 4096 + Math.floor(z / CE)); if (!L) return null; let m = null;
          for (let n = 0; n < L.length; n++) { const k = L[n], ax = tri[k], az = tri[k + 2], bx = tri[k + 3], bz = tri[k + 5], cx = tri[k + 6], cz = tri[k + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-9) continue;
            const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue; const y = u * tri[k + 1] + v * tri[k + 4] + w * tri[k + 7]; if (m === null || y > m) m = y; }
          return m; };
        altT = alt;
        const posa = (o, r) => { let y = alt(o[0], o[2]), yM = y; if (y === null) return 0; if (r) for (let k = 0; k < 6; k++) { const y2 = alt(o[0] + Math.cos(k * 1.047) * r, o[2] + Math.sin(k * 1.047) * r); if (y2 !== null) { if (y2 < y) y = y2; if (y2 > yM) yM = y2; } } if (Math.abs(y - o[1]) < 2.5) o[1] = y; return yM - y; };
        I.palmeras.forEach(o => posa(o, .15)); I.arboles.forEach(o => posa(o, .3)); I.plantas.forEach(o => posa(o, 0)); I.rocas.forEach(o => posa(o, .6 * (.7 + o[4] * 1.5)));   /* la roca, al punto más bajo de toda su huella: en cuesta queda clavada, no volada */ I.antorchas.forEach(o => posa(o, 0)); I.tikis = I.tikis.filter(o => posa(o, .2 * o[4]) < .2 * o[4]);   /* una talla en plena cuesta quedaba medio enterrada: fuera */ (I.cabanas || []).forEach(o => posa(o, 1.6)); }
      /* v48.3 · LOS TIKIS DE LA CARÁTULA: dos tótems altos como los del cartel (tiki-cartel.glb, fuentes/onride-volcan/tiki_cartel.py), uno a cada lado de la vía, con la lava
         a sus pies y una antorcha a cada lado, en la subida de cara al volcán (s = 308 m), entre los dos ríos de lava. Las tallas que ya había siguen en su sitio. */
      const TKC = []; [[308, 4.5]].forEach(([s0, alto]) => { const i = cl(Math.round(s0 / paso), 0, R.N - 1); if (R.zona[i] !== 5) return; const P0 = R.P[i], F0 = R.F[i], L0 = R.L[i];
        [-1, 1].forEach((sd, k) => { const o = [P0.x + L0.x * sd * 4.3, P0.y, P0.z + L0.z * sd * 4.3]; const y = altT(o[0], o[2]); o[1] = y === null ? P0.y - .45 : Math.min(y, P0.y + .3);
          TKC.push({ p: o, alto, ry: (q => Math.atan2(q.x - o[0], q.z - o[2]))(R.P[Math.max(0, i - 36)]), v: k, s: s0, P: P0, L: L0 });
          [-1, 1].forEach(e => { const a = [o[0] - F0.x * .4 + L0.x * e * 1.75, 0, o[2] - F0.z * .4 + L0.z * e * 1.75]; const ya = altT(a[0], a[2]); a[1] = ya === null ? o[1] : Math.max(ya, o[1] - .6); I.antorchas.push([a[0], a[1], a[2], 0, o[1] + 3.1 - a[1], 1]);   /* una a cada lado, con la llama a la altura de la cara */ }); }); });
      if (TKC.length) ['palmeras', 'arboles', 'plantas', 'rocas', 'tikis'].forEach(k => { const r = k === 'plantas' ? 3.4 : 4.6; I[k] = I[k].filter(o => !TKC.some(t => Math.hypot(o[0] - t.p[0], o[2] - t.p[2]) < r)); });
      I.antorchas = I.antorchas.filter((o, n) => n >= I.antorchas.length - TKC.length * 2 || !TKC.some(t => Math.hypot(o[0] - t.p[0], o[2] - t.p[2]) < 3.2));
      const sol = new T.Vector3().fromArray(I.sol); UG.uSol.value.copy(sol);
      const UC = { tCielo: { value: cielo }, uOff: { value: .595 - Math.atan2(sol.x, sol.z) / (2 * Math.PI) }, uMar: { value: MAR } };

      /* ---------- cielo: una cúpula que acompaña al viajero ---------- */
      const mSky = c.mat(SKY_V, SKY_F, UC, { side: T.BackSide, depthWrite: false, depthTest: true }); const sky = add(new T.Mesh(new T.SphereGeometry(900, 40, 20), mSky)); sky.renderOrder = -5; c.geos.push(sky.geometry);

      /* ---------- relieve ---------- */
      const TER_V = G_V + `attribute vec4 color;attribute vec4 aMix;varying vec3 vP;varying vec3 vN;varying vec4 vC;varying vec4 vMx;varying vec4 vF;varying vec3 vCam;
void main(){vec4 wp=modelMatrix*vec4(position,1.);vP=(uCueva*wp).xyz;vN=normal;vC=color;vMx=aMix;vCam=(uCueva*vec4(cameraPosition,1.)).xyz;vF=niebla(vP,vCam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
      const TER_F = `uniform sampler2D tAr1;uniform sampler2D tAr2;uniform sampler2D tHo1;uniform sampler2D tHo2;uniform sampler2D tMu1;uniform sampler2D tMu2;uniform sampler2D tVo1;uniform float uMar;uniform vec3 uSol;uniform vec3 uTor[4];
varying vec3 vP;varying vec3 vN;varying vec4 vC;varying vec4 vMx;varying vec4 vF;varying vec3 vCam;
` + G_F + `
void main(){vec3 n0=normalize(vN);vec2 uv=vP.xz;bool bo=vP.z>14.&&vP.z<36.&&abs(vP.x)<13.;vec2 ur=bo?uv:(abs(n0.x)>abs(n0.z)?vP.zy:vP.xy);float lejos=smoothstep(40.,160.,length(vP-vCam));   /* v52 · en los taludes de la boca el UV vertical se estiraba en rayas: ahi se proyecta en planta */
vec2 uh=(n0.y>.84||bo)?uv:ur;vec4 ar=texture2D(tAr1,uv*.33),ho=texture2D(tHo1,uh*.21),mu=texture2D(tMu1,ur*.15);vec3 vo=texture2D(tVo1,ur*.085).rgb;
vec4 ar2=texture2D(tAr2,uv*.33),ho2=texture2D(tHo2,uh*.21),mu2=texture2D(tMu2,ur*.15);float mac=texture2D(tHo2,uv*.013).a;
float wA=smoothstep(.3,.7,vMx.r+(.5-ho2.a)*.5*(1.-lejos));float wR=max(smoothstep(.32,.68,vMx.g+(mu2.a-.5)*.6),smoothstep(.80,.60,n0.y))*(1.-wA);
vec3 alb=pow(ho.rgb,vec3(2.2))*mix(vec3(.17,.50,.09),vec3(.40,.68,.16),smoothstep(.35,.75,mac))*1.15*mix(.5,1.08,smoothstep(.30,.62,texture2D(tMu2,uv*.0061).a));
alb=mix(alb,vec3(.16,.115,.075)*(.6+ho2.a),vC.b*.75);alb=mix(alb,pow(mu.rgb,vec3(2.2))*vec3(.60,.70,.46),wR);alb=mix(alb,pow(vo,vec3(2.2))*.62,vMx.b*(.55+.45*wR));alb=mix(alb,pow(ar.rgb,vec3(2.2))*vec3(1.75,1.6,1.3),wA);
vec2 g=(mix(ho2.xy,ar2.xy,wA)*2.-1.)*(1.-wR)*(1.-lejos*.8);vec2 g2=(mu2.xy*2.-1.)*wR;vec3 n=normalize(n0+vec3(g.x,0.,-g.y)*.9+vec3(g2.x,g2.y,0.)*.8);
float ao=mix(mix(ho2.b,ar2.b,wA),mu2.b,wR);float moj=smoothstep(uMar+1.0,uMar+.15,vP.y);alb*=mix(1.,.5,moj);
vec3 E=${SOLC}*max(dot(n,uSol),0.)*vC.r+${AMB}n.y*.5+.5)*1.2*vC.g*mix(1.,ao,.8);vec3 v=normalize(vCam-vP);
vec3 col=alb*E+${SOLC}*pow(max(dot(reflect(-uSol,n),v),0.),70.)*moj*.5*vC.r;
float gk=smoothstep(.5,.95,vMx.b);if(gk>0.){float gr=mix(grieta(vP*1.9)*.55,grieta(vP*.42),lejos);float fino=mix(.45,1.,lejos);col=col*(.5+.5*smoothstep(0.,.2*fino,gr))+vec3(1.,.25,.035)*smoothstep(.06*fino,0.,gr)*(1.+1.8*smoothstep(.022*fino,0.,gr))*gk*mix(.5*smoothstep(.38,.6,mac),1.5,lejos)*(1.+.3*sin(uT*.8+vP.x*.13+vP.z*.11));}
/* v52 · luz de las antorchas de la boca: los taludes de la trinchera no recibian sol ni cielo y se veian como planos negros */
{vec3 fl=vec3(0.);for(int i=0;i<4;i++){vec3 Lv=uTor[i]-vP;float d2=dot(Lv,Lv);fl+=max(dot(n,Lv*inversesqrt(d2+.01))*.6+.4,0.)/(1.+d2*.03);}col+=alb*vec3(1.,.55,.2)*fl*.9;}
col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
      const torBoca = I.antorchas.filter(o => Math.hypot(o[0] - I.boca[0], o[2] - I.boca[2]) < 20).slice(0, 4).map(o => new T.Vector3(o[0], o[1] + o[4] + .5, o[2])); while (torBoca.length < 4) torBoca.push(new T.Vector3(0, -999, 0));
      const mTer = c.mat(TER_V, TER_F, Object.assign({ uTor: { value: torBoca }, tAr1: { value: tAr[0] }, tAr2: { value: tAr[1] }, tHo1: { value: tHo[0] }, tHo2: { value: tHo[1] }, tMu1: { value: tMu[0] }, tMu2: { value: tMu[1] }, tVo1: { value: c.tRA[0] } }, UC));
      gi.scene.traverse(o => { if (!o.isMesh) return; const g = o.geometry; g.setAttribute('aMix', g.attributes._mix); g.deleteAttribute('_mix'); o.material = mTer; c.geos.push(g); }); add(gi.scene); gi.scene.traverse(o => { o.frustumCulled = true; });
      if (window.ORQ && ORQ.gafas) try { gi.scene.traverse(o => { if (!o.isMesh) return; const g = o.geometry; for (const k in g.attributes) { const A = g.attributes[k]; if (!A.isInterleavedBufferAttribute) continue; const B = new Float32Array(A.count * A.itemSize), F = [A.getX, A.getY, A.getZ, A.getW]; for (let i = 0; i < A.count; i++) for (let j = 0; j < A.itemSize; j++) B[i * A.itemSize + j] = F[j].call(A, i); g.setAttribute(k, new T.BufferAttribute(B, A.itemSize)); } });   /* (las normales vienen entrelazadas del glb: se copian sueltas para poder fundir) */
        gi.scene.userData.fusQ = ORQ.funde([gi.scene], { min: 2 }); } catch (e) { console.warn('VULKAN · relieve gafas', e); }   /* gafas (fase 2): los trozos del relieve, fijos y de un solo material, en una malla (una llamada en vez de ~15) */

      /* ---------- mar, laguna y desagüe ---------- */
      const MAR_V = G_V + `varying vec3 vP;varying vec4 vF;varying vec3 vCam;void main(){vec4 wp=modelMatrix*vec4(position,1.);vP=(uCueva*wp).xyz;vCam=(uCueva*vec4(cameraPosition,1.)).xyz;vF=niebla(vP,vCam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
      const MAR_F = `uniform sampler2D tAr2;uniform sampler2D tN;uniform vec3 uSol;uniform float uQuieta;varying vec3 vP;varying vec4 vF;varying vec3 vCam;
` + G_F + CIELO_F + `
void main(){vec2 p=vP.xz;float dist=length(vP-vCam);vec2 n1=texture2D(tAr2,p*.045+uT*vec2(.014,.009)).xy,n2=texture2D(tAr2,p*.115-uT*vec2(.011,.017)).xy,n3=texture2D(tAr2,p*.011+uT*vec2(.004,-.003)).xy;
vec2 g=((n1+n2)-1.)*.52/(1.+dist*.004)+(n3-.5)*.34;g*=mix(1.,.45,uQuieta);g+=vec2(sin(p.x*.33+uT*1.1)+sin(p.y*.27-uT*.9)+sin((p.x+p.y)*.6+uT*1.7)*.5,sin(p.y*.31+uT*1.0)+sin(p.x*.23+uT*.7)+sin((p.x-p.y)*.55-uT*1.5)*.5)*.26/(1.+dist*.008)*(1.-uQuieta);   /* v52.68 · oleaje de fondo: de cerca el mar se veía plano */vec3 n=normalize(vec3(g.x,1.,g.y));vec3 v=normalize(vCam-vP);float fr=min(.03+.97*pow(1.-max(dot(n,v),0.),5.),.5);
vec3 r=reflect(-v,n);r.y=abs(r.y)+.14;vec3 refl=cieloDe(normalize(r))*.8;
float qi=length((p-vec2(30.,150.))/vec2(285.,205.));float bajo=mix(smoothstep(1.62,1.03,qi),.9,uQuieta);
vec3 agua=mix(vec3(.008,.012,.06),vec3(.04,.15,.20),bajo*bajo)*1.4;agua=mix(agua,vec3(.11,.09,.10),pow(bajo,6.)*.5);
float sr=max(dot(normalize(r),uSol),0.);float riz=texture2D(tN,p*.011+uT*vec2(.006,.004)).r*texture2D(tN,p*.047-uT*vec2(.011,.006)).g;vec3 col=mix(agua,refl,fr)*(.5+2.1*riz)+${SOLC}*(pow(sr,420.)*14.+pow(sr,24.)*.5*(.4+1.2*n1.x*n2.y));   /* v44.7 · el camino de luz del sol bajo sobre el agua */
float ol=sin(qi*95.-uT*.55+n3.x*9.)*.5+.5;float esp=smoothstep(.10,1.45,ol+n1.x*.30);esp*=esp*smoothstep(1.16,1.035,qi)*smoothstep(.975,1.05,qi)*(1.-uQuieta);float fi=texture2D(tN,p*.19+uT*vec2(.02,-.015)).g;esp*=.55+.65*fi;col=mix(col,vec3(.62,.60,.66),clamp(esp,0.,1.)*.30);   /* v52 · espuma suave: bordes difusos, ruido fino y poca mezcla (antes manchas planas blanco/negro como un camuflaje) */
col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
      const agua = (quieta) => c.mat(MAR_V, MAR_F, Object.assign({ tAr2: { value: tAr[1] }, tN: { value: c.tRuido }, uQuieta: { value: quieta } }, UC));
      { const g = new T.PlaneGeometry(4200, 4200, 84, 84); g.rotateX(-Math.PI / 2);   /* en malla (50 m): la niebla va por vértice y con un solo rectángulo el mar entero salía del color de la bruma */ const m = add(new T.Mesh(g, agua(0))); m.position.set(30, MAR, 150); c.geos.push(g);
        const L = I.laguna, g2 = new T.CircleGeometry(1, 40); g2.rotateX(-Math.PI / 2); const lg = add(new T.Mesh(g2, agua(1))); lg.position.set(L.c[0], L.y, L.c[1]); lg.scale.set(L.r[0] * 1.5, 1, L.r[1] * 1.5); c.geos.push(g2);
        const g3 = new T.PlaneGeometry(96, 18); g3.rotateX(-Math.PI / 2); const rio = add(new T.Mesh(g3, lg.material)); rio.position.set(34, L.y - .5, 216); c.geos.push(g3); }

      /* ---------- la cascada de la laguna ---------- */
      let mCas = null;
      { const C2 = I.cascada, L = I.laguna, pos = [], uv = [], idx = [], NS = 14, x1 = L.c[0] - L.r[0] * .93, y0 = L.y - .1; let x0 = C2.x, yt = C2.y1;
        /* arranca donde la roca del escalón queda justo por debajo del labio */
        /* v50.5: si la ruta trae el perfil asentado sobre el relieve (fuentes/onride-volcan/cascada_perfil.py) el agua nace de un manantial en la ladera, cae por la roca y baja pegada al suelo: nunca en el aire */
        if (C2.perfil && C2.perfil.length > 1) { pos.length = 0; uv.length = 0; idx.length = 0; const PF = C2.perfil, n = PF.length - 1; PF.forEach((r, k) => { pos.push(r[0], r[2], r[1], r[0], r[4], r[3]); uv.push(0, k / n, 1, k / n); if (k) { const a = (k - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }); }
        else for (let k = 0; k <= NS; k++) { const t = k / NS, x = x0 + (x1 - x0) * Math.min(1, t * 1.25) * (.35 + .65 * t), y = yt + (y0 - yt) * t * t; [-1, 1].forEach(sd => { pos.push(x, y, C2.z + sd * (3.6 + t * 2.2)); uv.push(sd * .5 + .5, t); }); if (k) { const a = (k - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); c.geos.push(g);
        const CAS_V = G_V + `varying vec2 vUv;varying vec3 vP;varying vec4 vF;void main(){vUv=uv;vec4 wp=modelMatrix*vec4(position,1.);vP=(uCueva*wp).xyz;vF=niebla(vP,(uCueva*vec4(cameraPosition,1.)).xyz);gl_Position=projectionMatrix*viewMatrix*wp;}`;
        const CAS_F = `uniform sampler2D tAr2;varying vec2 vUv;varying vec3 vP;varying vec4 vF;` + G_F + `
void main(){float a=texture2D(tAr2,vec2(vUv.x*1.3,vUv.y*.5-uT*.55)).a,b=texture2D(tAr2,vec2(vUv.x*3.1+.3,vUv.y*1.1-uT*.9)).a;float h=a*b*2.6;float borde=smoothstep(0.,.18,vUv.x)*smoothstep(1.,.82,vUv.x);
vec3 col=mix(vec3(.25,.55,.60),vec3(1.9,2.0,2.05),smoothstep(.25,.9,h+vUv.y*.25))*1.25;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),borde*clamp(.5+h*.8+vUv.y*.3,0.,1.)*smoothstep(0.,.04,vUv.y));}`;
        /* v52 · LA CASCADA CON ORIGEN, VOLUMEN Y ESPUMA. El agua nace de un manantial entre bloques justo detrás del filo (los bloques se ponen más abajo, con las rocas de costa),
           corre hasta el borde, salta en parábola (el agua se despega de la pared y deja ver la roca detrás), cae a la base y baja por la ladera hasta la laguna. Dos láminas
           desfasadas dan grosor, la espuma crece donde se estrella y hay niebla fina que sube en el pie, en el filo y en la entrada a la laguna. */
        { const zc = C2.z, XS = -80.6, alto = (x, z) => { let m = null; for (let d = -.5; d <= .51; d += .25) { const y = altT(x + d, z); if (y !== null && (m === null || y > m)) m = y; } return m; };
          const hwF = x => x < -80 ? 1.5 : x < -77 ? 1.5 + (x + 80) / 3 : x < -72 ? 2.5 + (x + 77) / 5 * .7 : 0, PR = [];
          for (let x = XS; x <= -77.5; x += .25) { const y = alto(x, zc); if (y !== null) PR.push([x, y + .3, 0]); }
          { const xL = PR[PR.length - 1][0], yL = PR[PR.length - 1][1]; let xl = xL, yl = yL; for (let t = .05; t < 3; t += .05) { const x = xL + 1.8 * t, y = yL - 4.9 * t * t, g0 = altT(x, zc); if (g0 !== null && y <= g0 + .15) break; PR.push([x, y, 1]); xl = x; yl = y; }
            for (let x = xl + .3; x <= -51; x += .3) { const y = alto(x, zc); if (y !== null) PR.push([x, Math.min(PR[PR.length - 1][1], y + .3), 0]); }
            var XLAND = xl, YLAND = yl; }
          const FX = [-1, -.66, -.33, 0, .33, .66, 1], NC = FX.length, mkLayer = (off, wk, seed, al) => { const pos = [], uv = [], aW = [], idx = []; let d = 0;
            PR.forEach((p, i) => { const a = PR[Math.max(0, i - 1)], b = PR[Math.min(PR.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl; if (i) d += Math.hypot(p[0] - PR[i - 1][0], p[1] - PR[i - 1][1]);
              const hw = Math.max(hwF(p[0]), Math.hypot(0, 0) + (p[0] > -72 ? 1.1 + (p[0] + 72) / 21 * 4.4 : 0)) * wk * (1 + .1 * Math.sin(i * .37 + seed * 3)), fall = p[2] ? 1 : Math.max(0, 1 - (p[0] - XLAND) / 2.5) * (p[0] > XLAND ? 1 : 0), foam = Math.max(Math.max(0, 1.15 - Math.max(0, p[0] - XLAND) / 3.2) * (p[0] >= XLAND - .1 ? 1 : 0), p[2] ? .35 : 0, Math.max(0, (p[0] + 59) / 7) * .8, p[0] > -79 && p[0] < -77 ? .6 : 0);
              FX.forEach((fx, j) => { const q = Math.abs(fx) > .9 ? hw * .12 * Math.sin(i * .9 + j * 2.1 + seed * 5) : 0, z = zc + fx * hw + q, gc = alto(p[0], zc), gz = alto(p[0], z), dy = !p[2] && gc !== null && gz !== null ? Math.max(-.7, Math.min(.45, gz - gc)) : 0, o = off * (p[2] ? 1 : .45);
                pos.push(p[0] + nx * o, p[1] + dy + ny * o, z); uv.push(fx * .5 + .5, d); aW.push((1 - Math.abs(fx)) * Math.max(.12, Math.min(1, (-51.2 - p[0]) / 3.2 + .12)), fall, Math.min(1, foam)); });
              if (i) for (let j = 0; j < NC - 1; j++) { const a0 = (i - 1) * NC + j, b0 = i * NC + j; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); } });
            const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g2.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g2.setAttribute('aW', new T.Float32BufferAttribute(aW, 3)); g2.setIndex(idx); c.geos.push(g2); return g2; };
          const CS_V = G_V + `attribute vec3 aW;varying vec2 vUv;varying vec3 vW;varying vec3 vP;varying vec4 vF;void main(){vUv=uv;vW=aW;vec4 wp=modelMatrix*vec4(position,1.);vP=(uCueva*wp).xyz;vF=niebla(vP,(uCueva*vec4(cameraPosition,1.)).xyz);gl_Position=projectionMatrix*viewMatrix*wp;}`;
          const CS_F = `uniform sampler2D tN;uniform float uSeed;uniform float uAl;varying vec2 vUv;varying vec3 vW;varying vec3 vP;varying vec4 vF;
` + G_F + `
void main(){float t=uT,fall=vW.y,foam=vW.z,ed=1.-vW.x,sp=.5+1.6*fall;
float a=texture2D(tN,vec2(vUv.x*2.2+uSeed,vUv.y*.16-t*sp*.55)).r,b=texture2D(tN,vec2(vUv.x*5.1+.3-uSeed,vUv.y*.4-t*sp*.95)).g,c2=texture2D(tN,vec2(vUv.x*11.+uSeed*2.,vUv.y*.9-t*sp*1.5)).b;
float h=a*b*2.2+c2*.35,nz=texture2D(tN,vec2(vUv.y*.3,uSeed+vUv.x*.4)).a,borde=ed+(nz-.5)*.5,al=1.-smoothstep(.55,.95,borde);
float spume=clamp(foam*(.45+.8*h)+smoothstep(.5,.95,borde)*.6+fall*.25,0.,1.);
vec3 agua=mix(vec3(.10,.30,.36),vec3(.30,.52,.55),smoothstep(.2,.9,a));vec3 col=mix(agua,vec3(1.7,1.8,1.85),clamp(spume+h*(.25+.75*fall),0.,1.))*1.2;
float alfa=al*clamp(.55+.5*spume+.3*fall+h*.4,0.,1.)*uAl;if(alfa<.015)discard;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),alfa);}`;
          let mC0 = null; [[.12, 1, 0, 1], [.3, .8, 1.7, .7]].forEach(([off, wk, seed, al], k) => { const mC = c.mat(CS_V, CS_F, { tN: { value: c.tRuido }, uSeed: { value: seed }, uAl: { value: al } }, { transparent: true, side: T.DoubleSide, depthWrite: false }); mCas = mC; if (!k) mC0 = mC; const m = add(new T.Mesh(mkLayer(off, wk, seed, al), mC), [120, 320]); m.renderOrder = 3 + k * .1; });
          /* remanso de espuma en el pie: una charca blanca que sigue el suelo, para que la caída no acabe en una línea recta */
          { const NA = 20, NR = 3, cx = XLAND + 1.3, R = 4.6, pos = [], uv = [], aW = [], idx = [], gy = (x, z) => { const y = altT(x, z); return (y !== null ? y : YLAND) + .16; }, y0 = gy(cx, zc);
            pos.push(cx, y0, zc); uv.push(.5, 0); aW.push(1, 0, 1);
            for (let r = 1; r <= NR; r++) for (let a = 0; a < NA; a++) { const an = a / NA * 6.2832, rr = R * r / NR * (1 + .18 * Math.sin(an * 3 + 1) + .12 * Math.sin(an * 5)), x = cx + Math.cos(an) * rr * .9, z = zc + Math.sin(an) * rr * 1.25; pos.push(x, Math.min(gy(x, z), y0 + .8), z); uv.push((z - zc) / (R * 2.5) + .5, (cx - x) * .45); aW.push(1 - r / NR, 0, 1); }
            for (let a = 0; a < NA; a++) { const a1 = (a + 1) % NA; idx.push(0, 1 + a, 1 + a1); for (let r = 1; r < NR; r++) { const p0 = 1 + (r - 1) * NA, p1 = 1 + r * NA; idx.push(p0 + a, p1 + a, p0 + a1, p0 + a1, p1 + a, p1 + a1); } }
            const g3 = new T.BufferGeometry(); g3.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g3.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g3.setAttribute('aW', new T.Float32BufferAttribute(aW, 3)); g3.setIndex(idx); c.geos.push(g3);
            const m3 = add(new T.Mesh(g3, mC0), [120, 320]); m3.renderOrder = 3.2; }
          /* niebla fina: sube en el pie de la caída, en el filo, en el manantial y en la entrada a la laguna */
          { const pos = [], aP = [], aQ = [], yAt = (x, z, d0) => { const y = altT(x, z); return (y !== null ? y : d0) + .3; }, sp = (x, z, y, n, rx, rz, h, sz) => { for (let k = 0; k < n; k++) { pos.push(x + (rnd() - .5) * rx, y, z + (rnd() - .5) * rz); aP.push(0, 0, 0, rnd()); aQ.push(sz * (.7 + rnd() * .6), h); } };
            sp(XLAND + 1.2, zc, YLAND + .4, 46, 5, 5.5, 8, 4.2); sp(-77.4, zc, PR.filter(p => p[0] > -78 && p[0] < -77)[0][1], 14, 2, 4, 3, 2.2); sp(-80.6, zc, PR[0][1], 10, 2, 2.6, 2.6, 2); sp(-53, zc, L.y + .2, 24, 6, 9, 4, 4);
            const gM = new T.BufferGeometry(); gM.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gM.setAttribute('aP', new T.Float32BufferAttribute(aP, 4)); gM.setAttribute('aQ', new T.Float32BufferAttribute(aQ, 2)); c.geos.push(gM);
            const mM = c.mat(`attribute vec4 aP;attribute vec2 aQ;uniform float uAlto;uniform float uT;varying float vA;void main(){float ph=fract(aP.w+uT*(.06+.05*fract(aP.w*7.)));vec3 p=position;p.y+=ph*aQ.y;p.x+=sin(aP.w*40.+uT*.4)*(.5+ph*1.2)+ph*1.4;p.z+=cos(aP.w*31.+uT*.3)*(.5+ph);vec4 mv=modelViewMatrix*vec4(p,1.);float d=-mv.z;gl_PointSize=min(uAlto*aQ.x*(.5+ph)/max(d,1.),uAlto*.5);vA=sin(ph*3.1416)*(.35+.65*fract(aP.w*13.));gl_Position=projectionMatrix*mv;}`,
              `uniform float uExp;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.)*vA*.15;gl_FragColor=vec4(vec3(.82,.88,.95)*min(1.4,uExp/.42),a);}`, { uAlto: UALTO }, { transparent: true, depthWrite: false });
            const o = add(new T.Points(gM, mM), [120, 320]); o.renderOrder = 4; } }
      }

      /* ---------- materiales de fuera ---------- */
      const FOL_V = G_V + `attribute vec3 color;varying vec3 vP;varying vec3 vE;varying vec2 vUv;varying vec4 vF;varying vec3 vCam;varying vec3 vCol;varying float vTr;uniform float uT2;uniform float uViento;uniform float uAlto;
void main(){vec4 lp=vec4(position,1.);vec3 ln=normal;float h=max(position.y,0.)/uAlto;
#ifdef USE_INSTANCING
lp=instanceMatrix*lp;ln=normalize(mat3(instanceMatrix)*ln);
#endif
#ifdef USE_INSTANCING_COLOR
vCol=instanceColor;
#else
vCol=vec3(1.);
#endif
#ifdef DECOLOR
vCol*=color;
#endif
float f=uT2*1.25+lp.x*.21+lp.z*.17;lp.xz+=vec2(sin(f),cos(f*.83))*h*h*uViento;lp.y+=sin(f*1.7+lp.x)*h*uViento*.25;
vec4 wp=modelMatrix*lp;vP=(uCueva*wp).xyz;vec3 n=normalize(mat3(uCueva)*mat3(modelMatrix)*ln);vUv=uv;vCam=(uCueva*vec4(cameraPosition,1.)).xyz;
float nl=dot(n,uSol);float ao=mix(.42,1.,smoothstep(0.,.55,h));vE=(luzVol(vP,.5+.3*n.y)*ao+fuera(vP)*${SOLC}*(max(nl,0.)*.8+max(-nl,0.)*.42+.06)*mix(.55,1.,ao));
vTr=pow(max(dot(normalize(vP-vCam),uSol),0.),3.)*fuera(vP);vF=niebla(vP,vCam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
      const FOL_F = `uniform sampler2D t1;uniform vec3 uTinte;varying vec3 vP;varying vec3 vE;varying vec2 vUv;varying vec4 vF;varying vec3 vCam;varying vec3 vCol;varying float vTr;
` + G_F + `
void main(){
#ifdef SINTEX
vec3 alb=vCol*uTinte;
#else
vec4 tx=texture2D(t1,vUv);
#ifdef RECORTE
if(max(tx.r,max(tx.g,tx.b))<.07)discard;
#endif
vec3 alb=pow(tx.rgb,vec3(2.2))*uTinte*vCol;
#endif
vec3 col=alb*vE+alb*vec3(2.4,1.3,.3)*vTr*.8;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
      const hoja = (tx, o) => { o = o || {}; const d = {}; if (!tx) d.SINTEX = 1; if (o.recorte) d.RECORTE = 1; if (o.decolor) d.DECOLOR = 1;
        return c.mat(FOL_V, FOL_F, { t1: { value: tx || null }, uTinte: { value: new T.Vector3().fromArray(o.tinte || [1.5, 1.5, 1.5]) }, uT2: UG.uT, uViento: { value: o.viento === undefined ? .05 : o.viento }, uAlto: { value: o.alto || 1 } }, { side: T.DoubleSide, defines: d }); };
      const piezas = {}; ga.scene.traverse(o => { if (o.isMesh) { piezas[o.name] = o.geometry; o.geometry.name = o.name; c.geos.push(o.geometry); } });
      const m4 = new T.Matrix4(), qq = new T.Quaternion(), eu = new T.Euler(), v1 = new T.Vector3(), v2 = new T.Vector3(), col = new T.Color();
      /* reparte una lista de [x, y, z, giro, azar] en mallas instanciadas por sector de vía */
      /* gafas (fase 3): SIEMBRA POR INSTANCIAS CON LOD DE ALCANCE. En vez de una InstancedMesh por sector de 120 m (≈ 30 llamadas en la estación), UNA por especie para toda la isla
         (dos si tiene versión ligera): cada pocos fotogramas se eligen las copias que se ven (su tramo de vía, el cono de la vista y su propio alcance) y las lejanas (> 45 m) pasan a la
         versión ligera de su especie, como hacían los sectores pero copia a copia. Mismas piezas, materiales, colores y viento; en pantalla, los sectores de siempre. */
      /* las listas «lejos» de una especie (siempre con su pieza ligera) se juntan con las «cerca» de esa misma especie: las mismas dos mallas (completa y ligera) para todas */
      const SIQR = []; const siembraQ = (lista, geo, mate, fn, lejos, color, geoL) => { if (lista.length) SIQR.push({ lista, geo, mate, fn, lejos: !!lejos, color, geoL }); };
      function armaQ() { const E = [];
        SIQR.forEach(q => { let e = q.geoL ? null : E.find(x => x.geoL === q.geo && x.mate === q.mate && x.lejos === q.lejos && !x.color && !q.color);
          if (e) e.partes.push({ q, fuerza: true }); else { e = E.find(x => x.geo === q.geo && x.geoL === q.geoL && x.mate === q.mate && x.lejos === q.lejos && !x.color && !q.color); if (e) e.partes.push({ q, fuerza: false }); else E.push({ geo: q.geo, geoL: q.geoL, mate: q.mate, lejos: q.lejos, color: q.color, partes: [{ q, fuerza: false }] }); } });
        /* lo sembrado solo en ligera (sin especie cercana) se queda como estaba: una malla con esa pieza */
        E.forEach(e => { const geo = e.geo, N = e.partes.reduce((a, p) => a + p.q.lista.length, 0); if (!geo.boundingSphere) geo.computeBoundingSphere();
          const M0 = new Float32Array(N * 16), C0 = e.color ? new Float32Array(N * 3) : null, S0 = new Float32Array(N), P0 = new Float32Array(N * 3), R0 = new Float32Array(N), F0 = new Uint8Array(N), bs = geo.boundingSphere; let i = 0;
          e.partes.forEach(({ q, fuerza }) => q.lista.forEach(o => { const r = q.fn(o); eu.set(r.rx || 0, o[3], r.rz || 0); qq.setFromEuler(eu); v2.set(r.e, r.ey || r.e, r.e); m4.compose(v1.set(o[0], o[1] + (r.dy || 0), o[2]), qq, v2); m4.toArray(M0, i * 16);
            if (C0) { const cc = e.color(o); C0[i * 3] = cc[0]; C0[i * 3 + 1] = cc[1]; C0[i * 3 + 2] = cc[2]; } S0[i] = sDe(o[0], o[2]); v1.copy(bs.center).applyMatrix4(m4); P0[i * 3] = v1.x; P0[i * 3 + 1] = v1.y; P0[i * 3 + 2] = v1.z; R0[i] = bs.radius * Math.max(v2.x, v2.y, v2.z); F0[i] = fuerza ? 1 : 0; i++; }));
          const mk = g => { const im = new T.InstancedMesh(g, e.mate, N); im.name = g.name; im.count = 0; im.visible = false; if (C0) im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); add(im); return im; };
          if (e.geoL) geo.userData.simpQ = 1;   /* la versión cercana de las especies que tienen ligera para lejos, completa (norma de calidad: nada facetado de cerca) */
          SIQ.push({ N, M0, C0, S0, P0, R0, F0, lejos: e.lejos, A: mk(geo), B: e.geoL ? mk(e.geoL) : null }); });
        SIQR.length = 0; }
      const SQ = !!(window.ORQ && ORQ.gafas), SIQ = [];
      function siembra(lista, geo, mate, fn, lejos, color, geoL) { if (SQ) return siembraQ(lista, geo, mate, fn, lejos, color, geoL); const por = new Map(); lista.forEach(o => { const k = secDe(o[0], o[2]); if (!por.has(k)) por.set(k, []); por.get(k).push(o); });
        por.forEach((ls, k) => { const im = new T.InstancedMesh(geo, mate, ls.length); im.name = geo.name; ls.forEach((o, i) => { const r = fn(o); eu.set(r.rx || 0, o[3], r.rz || 0); qq.setFromEuler(eu); m4.compose(v1.set(o[0], o[1] + (r.dy || 0), o[2]), qq, v2.set(r.e, r.ey || r.e, r.e)); im.setMatrixAt(i, m4);
            if (color) { const cc = color(o); im.setColorAt(i, col.setRGB(cc[0], cc[1], cc[2])); } }); im.instanceMatrix.needsUpdate = true; add(im, [k * SEC, k * SEC + SEC], lejos); const cx = ls.reduce((a, o) => a + o[0], 0) / ls.length, cy = ls.reduce((a, o) => a + o[1], 0) / ls.length, cz = ls.reduce((a, o) => a + o[2], 0) / ls.length; let rad = 0; ls.forEach(o => { rad = Math.max(rad, Math.hypot(o[0] - cx, o[1] - cy, o[2] - cz)); }); const z = sectores[sectores.length - 1]; z.c = new T.Vector3(cx, cy + 4, cz); z.r = rad + 16; if (geoL) { z.gA = geo; z.gL = geoL; } }); }

      /* ---------- palmeras: tronco curvo de corteza y penacho de hojas (geometría propia) ---------- */
      { const tronco = (alto, curva, NA, NL) => { const pos = [], nor = [], uv = [], idx = []; for (let k = 0; k <= NA; k++) { const t = k / NA, r = .30 - .13 * t + .07 * Math.exp(-t * 9) + .025 * Math.sin(t * 40), x = curva * t * t * alto, y = alto * t;
              for (let j = 0; j <= NL; j++) { const a = j / NL * Math.PI * 2; pos.push(x + Math.cos(a) * r, y, Math.sin(a) * r); nor.push(Math.cos(a), .1, Math.sin(a)); uv.push(j / NL * 2, t * alto * .45); }
              if (k) for (let j = 0; j < NL; j++) { const a = (k - 1) * (NL + 1) + j, b = a + NL + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.name = 'palma_tronco'; c.geos.push(g); return g; };
        const penacho = (alto, curva, nh, seg, porSeg) => { const pos = [], nor = [], colr = [], idx = [], O = new T.Vector3(curva * alto, alto, 0), d = new T.Vector3(), lado = new T.Vector3(), up = new T.Vector3(0, 1, 0), p = new T.Vector3(), nrm = new T.Vector3(), a_ = new T.Vector3(), b_ = new T.Vector3();
            const quad = (A, Bq, Cq, Dq, c1, c2) => { const b0 = pos.length / 3; nrm.copy(Bq).sub(A).cross(a_.copy(Cq).sub(A)).normalize(); if (nrm.y < 0) nrm.negate(); [A, Bq, Cq, Dq].forEach((v, i) => { pos.push(v.x, v.y, v.z); nor.push(nrm.x, nrm.y, nrm.z); const cc = i < 2 ? c1 : c2; colr.push(cc[0], cc[1], cc[2]); }); idx.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2); };
            for (let h = 0; h < nh; h++) { const az = h * 2.399 + rnd() * .5, viejo = h / nh, el0 = 1.25 - viejo * 1.25 + rr(-.1, .1), largo = rr(3.3, 4.3) * (.8 + .2 * Math.sin(viejo * 3.1)), cae = .9 + viejo * 1.1, am = viejo > .8 ? rr(.3, .8) : 0;
              let el = el0; p.copy(O); const pts = [p.clone()]; for (let k = 1; k <= seg; k++) { el -= cae / seg * (.5 + k / seg); d.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)); p.addScaledVector(d, largo / seg); pts.push(p.clone()); }
              for (let k = 0; k < seg; k++) { const A = pts[k], Bp = pts[k + 1]; d.copy(Bp).sub(A).normalize(); lado.copy(d).cross(up).normalize(); const t0 = k / seg;
                /* el nervio */
                quad(a_.copy(A).addScaledVector(lado, -.035).clone(), a_.copy(A).addScaledVector(lado, .035).clone(), a_.copy(Bp).addScaledVector(lado, -.03).clone(), a_.copy(Bp).addScaledVector(lado, .03).clone(), [.30, .34, .10], [.30, .36, .10]);
                for (let j = 0; j < porSeg; j++) { const t = (k + (j + .5) / porSeg) / seg, base = b_.copy(A).lerp(Bp, (j + .5) / porSeg).clone(), ll = (.25 + 1.05 * Math.sin(Math.PI * Math.min(1, t * .92 + .1))) * rr(.85, 1.1), an = largo / seg / porSeg * .62;
                  [-1, 1].forEach(sd => { const pt = base.clone().addScaledVector(lado, sd * ll * .93).addScaledVector(d, ll * .34); pt.y -= ll * (.38 + viejo * .3) + rr(0, .08); const g1 = [.045 + am * .22, .15 + am * .10, .028], g2 = [.085 + am * .26, .23 + am * .06, .04];
                    quad(base.clone().addScaledVector(d, -an), base.clone().addScaledVector(d, an), pt.clone().addScaledVector(d, -an * .25), pt.clone().addScaledVector(d, an * .25), g1, g2); }); } } }
            /* cocos */
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.name = 'palma_hojas'; c.geos.push(g); return g; };
        const mTro = c.atrezo(tPal, { tinte: [1.25, 1.15, 1.0], rep: 1 }), mPen = hoja(null, { decolor: 1, tinte: [.62, .62, .62], viento: .16, alto: 11 });
        const VAR = [[9.5, .16, 13, 8, 2], [11.5, -.10, 14, 8, 2], [8, .24, 12, 8, 2]].map(([alto, curva, nh, seg, ps]) => ({ alto, t: tronco(alto, curva, 10, 8), tl: tronco(alto, curva, 4, 6), p: penacho(alto, curva, nh, seg, ps), pl: penacho(alto, curva, 9, 4, 2) }));
        const cerca = [[], [], []], lejos = [[], [], []]; I.palmeras.forEach((o, i) => { const p = R.P[cl(Math.round(sDe(o[0], o[2]) / paso), 0, R.N - 1)], d = Math.hypot(p.x - o[0], p.z - o[2]); (d < 34 ? cerca : lejos)[i % 3].push(o); });
        const fn = o => ({ e: .82 + o[4] * .38, rx: (o[4] - .5) * .14, rz: (((o[4] * 7) % 1) - .5) * .14, dy: -.25 });
        /* v47.7 · las palmeras y los árboles de junto a la vía pasan a su versión ligera cuando su lote queda a más de 45 m de la cámara; las plantas del suelo dejan de dibujarse a más de 45 m y los árboles y palmeras lejanos a más de 130 */
        VAR.forEach((v, k) => { siembra(cerca[k], v.t, mTro, fn, true, null, v.tl); siembra(cerca[k], v.p, mPen, fn, true, null, v.pl); siembra(lejos[k], v.tl, mTro, fn, true); siembra(lejos[k], v.pl, mPen, fn, true); }); }

      /* ---------- árboles de la selva, plantas y rocas (modelos CC0) ---------- */
      { const mTr = c.atrezo(tAtr, { tinte: [1.3, 1.25, 1.15] }), mRa = c.atrezo([tAra, tAtr[1]], { tinte: [1.2, 1.15, 1.05] }), mHo = hoja(tArH, { recorte: 1, tinte: [1.25, 1.9, .85], viento: .05, alto: 3.4 });
        const fa = o => ({ e: 3.0 + o[4] * 2.4, dy: -.4 }), aC = [], aL = []; I.arboles.forEach(o => { const p = R.P[cl(Math.round(sDe(o[0], o[2]) / paso), 0, R.N - 1)]; (Math.hypot(p.x - o[0], p.z - o[2]) < 42 ? aC : aL).push(o); });
        siembra(aC, piezas.arbol_tronco, mTr, fa, true, null, piezas.arbol_tronco_l); siembra(aC, piezas.arbol_ramas, mRa, fa, true, null, piezas.arbol_ramas_l); siembra(aC, piezas.arbol_hojas, mHo, fa, true, null, piezas.arbol_hojas_l); siembra(aL, piezas.arbol_tronco_l, mTr, fa, true); siembra(aL, piezas.arbol_hojas_l, mHo, fa, true);   /* v47.7 · los árboles lejanos van sin la malla de ramas: la copa las tapa */
        const tipos = [['helecho1', tHel, 2.3, .4], ['helecho2', tHel, 2.0, .4], ['calatea1', tCal, 2.4, .42], ['calatea2', tCal, 2.2, .3], ['anturio1', tAnt, 2.2, .49], ['anturio2', tAnt, 2.0, .46], ['pachira_hojas', tPaH, 1.9, 1.9]];
        const mats = tipos.map(tp => hoja(tp[1], { tinte: [1.5, 1.6, 1.2], viento: .035, alto: tp[3] })), listas = tipos.map(() => []), pt = [];
        I.plantas.forEach((o, i) => { const k = Math.floor(o[4] * 6.999); listas[k].push(o); if (k === 6) pt.push(o); });
        tipos.forEach((tp, k) => siembra(listas[k], piezas[tp[0]], mats[k], o => ({ e: tp[2] * (.7 + ((o[4] * 13) % 1) * .7), dy: -.04 }), false, o => { const v = .75 + ((o[4] * 31) % 1) * .4; return [v, v, v * .95]; }));
        siembra(pt, piezas.pachira_tronco, hoja(tPaT, { tinte: [1.6, 1.5, 1.3], viento: .0, alto: 9 }), o => ({ e: 1.9 * (.7 + ((o[4] * 13) % 1) * .7), dy: -.04 }));
        const mRo = c.atrezo(tRoc, { tinte: [1.7, 1.65, 1.5], metal: 0 }); const lr = [[], [], [], []]; I.rocas.forEach((o, i) => lr[i % 4].push(o));
        lr.forEach((ls, k) => siembra(ls, piezas['roca' + (k + 1)], mRo, o => ({ e: .7 + o[4] * 1.5, ey: .6 + ((o[4] * 5) % 1) * .9, dy: -.15, rx: (o[4] - .5) * .5 })));
        /* rocas de costa: al pie de la cascada, en la orilla de la laguna y a los lados de la boca */
        const mCo = c.atrezo(tCos, { tinte: [1.5, 1.45, 1.3] }), Lg = I.laguna, Cs = I.cascada; [[Cs.x + 4, Lg.y - .4, Cs.z, .3, .42, 1.7], [Lg.c[0] + 4, Lg.y - .9, Lg.c[1] + Lg.r[1] + 4, 2.2, .34, 1.2], [-17, 1.2, 33, 1.2, .26, 1.6], [18, 1.6, 34, 4.1, .26, 1.6]].forEach(([x, y, z, ry, e, ey]) => {
          const m = add(new T.Mesh(piezas.costa, mCo), [0, 1e9]); m.position.set(x, y, z); m.rotation.y = ry; m.scale.set(e, e * ey, e); sectores[sectores.length - 1].a = sDe(x, z) - 60; sectores[sectores.length - 1].b = sDe(x, z) + 60; });
          /* v52 · el manantial de la cascada: bloques de basalto alrededor del nacimiento del agua y a ambos lados del filo (visibles con la cascada) */
          const mRoS = c.atrezo(tRoc, { tinte: [.72, .68, .62], metal: 0 });
          [[-82.4, -1.8, .7, .34], [-82.1, 1.7, 1.1, .3], [-81.2, -2.9, .6, .36], [-80.9, 3.0, .6, .3], [-83.4, .2, .5, .46], [-79.9, -3.5, .9, .4], [-79.6, 3.5, .8, .34], [-78.4, -3.9, 2.2, .26], [-78.2, 3.9, 3.4, .3]].forEach(([x, dz, ry, e], i) => { const z = I.cascada.z + dz, y = altT(x, z); if (y === null) return; const m = add(new T.Mesh(piezas['roca' + (1 + i % 4)], mRoS), [120, 320]); m.position.set(x, y - .25, z); m.rotation.y = ry; m.scale.set(e * 4.6, e * 3.8, e * 4.6); }); }

      /* v52 · peana de basalto (fuste + collar) para una talla de escala sc cuya base está en y0; baja hasta gy. Sin padre, va al mundo por sectores; con padre, a su grupo */
      const mPlO = c.atrezo(tRoc, { tinte: [.55, .47, .42], metal: 0, rep: 1 }), mPl = c.atrezo(tRoc, { tinte: [.95, .88, .80], metal: 0, rep: 1 }), gPl = (() => { const g = new T.CylinderGeometry(.40, .50, 1, 8, 3), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = Math.sin(i * 12.9898) * 43758.5453, r = 1 + .09 * (h - Math.floor(h) - .5) + .05 * Math.sin(Math.atan2(z, x) * 3 + y * 5); p.setXYZ(i, x * r, y, z * r); uv.setXY(i, uv.getX(i) * 3.2, uv.getY(i) * 1.6); } g.computeVertexNormals(); c.geos.push(g); return g; })(),
        gAn = (() => { const g = new T.CylinderGeometry(.47, .50, 1, 8, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3.6, uv.getY(i) * .5); c.geos.push(g); return g; })();
      const peana = (x, y0, z, sc, ry, gy, sec, padre) => { const h = y0 + .22 - (gy - .3), f = new T.Mesh(gPl, mPl), a = new T.Mesh(gAn, mPl); f.position.set(x, gy - .3 + h / 2, z); f.scale.set(sc * .62, h, sc * .62); f.rotation.y = ry + .4; a.position.set(x, y0 + .02, z); a.scale.set(sc * .62, .08 + .03 * Math.min(sc, 4), sc * .62); a.rotation.y = ry;
        [f, a].forEach(m => { m.frustumCulled = false; if (padre) padre.add(m); else add(m, sec); }); };
      /* ---------- tallas tiki y la gran cara de la boca ---------- */
      let HOG = null, HOGc = null, HOGr = null, HOGp = null, tHog = 0; const llamas = [], tk = {}; let mTk, fuegoTiki = null;
      { gt.scene.traverse(o => { if (o.isMesh) tk[o.name] = o.geometry; });
        const conUV = (g, modo, k) => { const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
              if (modo === 'cil') { uv[i * 2] = Math.atan2(x, z) / (2 * Math.PI) * k * 1.6; uv[i * 2 + 1] = y * k; }
              else { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (az >= ax && az >= ay) { uv[i * 2] = x * k; uv[i * 2 + 1] = y * k; } else if (ax >= ay) { uv[i * 2] = z * k; uv[i * 2 + 1] = y * k; } else { uv[i * 2] = x * k; uv[i * 2 + 1] = z * k; } } }
            g.setAttribute('uv', new T.BufferAttribute(uv, 2)); c.geos.push(g); return g; };
        mTk = [0, 1, 2].map(k => c.atrezo(c.tMad, { tinte: [[1.5, .98, .62], [1.3, .92, .68], [1.6, 1.12, .72]][k], rep: 1, ex: { defines: { AOV: 1 }, side: T.DoubleSide } }));
        [1, 2, 3].forEach(k => conUV(tk['tiki' + k], 'cil', 1.6));
        /* v44.7 · las tallas arden por dentro: brasa en las cuencas de los ojos y tras los dientes, con su resplandor (medidas de tikis.py) */
        { const mFu = c.mat(`attribute float aG;varying vec2 vUv;varying float vG;void main(){vUv=uv;vG=aG;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
            `uniform sampler2D tN;uniform float uT;uniform float uExp;varying vec2 vUv;varying float vG;void main(){float K=min(1.4,uExp/.42);float n=texture2D(tN,vUv*.33+vec2(0.,-uT*.22)).r,m=texture2D(tN,vUv*.8+vec2(uT*.05,-uT*.45)).g;
if(vG>.5){float d=length(vUv);gl_FragColor=vec4(vec3(1.,.36,.06)*pow(max(0.,1.-d),2.4)*(.34+.16*n)*K,1.);return;}
vec3 col=mix(vec3(1.,.20,.02),vec3(1.,.80,.24),smoothstep(.3,.85,n*.65+m*.5));gl_FragColor=vec4(col*(1.2+1.3*n)*K,1.);}`, { tN: { value: c.tRuido } }, { transparent: true, blending: T.AdditiveBlending, depthWrite: false });
          fuegoTiki = [0, 1, 2].map(v => { const pos = [], uv = [], aG = [], idx = [], tri = (a, b, d) => idx.push(a, b, d), rx = v === 1 ? .066 : .075, ry = v === 1 ? .066 : .058, cur = v === 0 ? 2.2 : v === 2 ? -2.6 : 0, bw = v === 1 ? .13 : .165, bh = v === 1 ? .085 : .062;
              const halo = (x, y, z, w, h) => { const b = pos.length / 3; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, e]) => { pos.push(x + a * w, y + e * h, z); uv.push(a, e); aG.push(1); }); tri(b, b + 1, b + 2); tri(b, b + 2, b + 3); };
              [-1, 1].forEach(sd => { const b = pos.length / 3, ex = sd * .105, ey = .665; pos.push(ex, ey, .128); uv.push(ex * 9, ey * 9); aG.push(0); for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI * 2, x = ex + Math.cos(a) * rx * .72, y = ey + Math.sin(a) * ry * .72; pos.push(x, y, .128); uv.push(x * 9, y * 9); aG.push(0); if (k) tri(b, b + k, b + k + 1); } halo(ex, ey, .275, rx * 3.4, ry * 3.6); });
              { const b = pos.length / 3; for (let k = 0; k <= 8; k++) { const x = -bw + k / 8 * bw * 2, y = .335 + x * x * cur; pos.push(x, y - bh, .112, x, y + bh, .112); uv.push(x * 9, (y - bh) * 9, x * 9, (y + bh) * 9); aG.push(0, 0); if (k) { const a = b + k * 2; tri(a - 2, a, a - 1); tri(a - 1, a, a + 1); } } halo(0, .335, .275, bw * 2.5, bh * 4.6); }
              const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aG', new T.Float32BufferAttribute(aG, 1)); g.setIndex(idx); c.geos.push(g); return () => { const m = new T.Mesh(g, mFu); m.renderOrder = 4; m.frustumCulled = false; return m; }; }); fuegoTiki.mat = mFu; }
        /* v52 · las tallas de la laguna estaban hundidas hasta el cuello (el agua les tapaba el cuerpo y solo asomaba una cabeza flotando): suben a una peana que asoma medio metro sobre el agua */
        { const Lg = I.laguna; I.tikis.forEach(o => { const q = (o[0] - Lg.c[0]) / (Lg.r[0] * 1.5), w = (o[2] - Lg.c[1]) / (Lg.r[1] * 1.5); if (q * q + w * w < 1 && o[1] - .2 - .09 * o[4] < Lg.y + .45) o[1] = Lg.y + .5 + .2 + .09 * o[4]; else { const g0 = altT(o[0], o[2]); if (g0 !== null && Math.abs(g0 - o[1]) < 3 && o[1] - .2 - .09 * o[4] < g0 + .4) o[1] = g0 + .55 + .2 + .09 * o[4]; } }); }   /* en tierra: la talla se hundía hasta la barbilla (cabeza enterrada); ahora asienta sobre un fuste de medio metro */
        I.tikis.forEach(o => { const v = o[5] % 3, m = add(new T.Mesh(tk['tiki' + (v + 1)], mTk[v]), [sDe(o[0], o[2]) - 30, sDe(o[0], o[2]) + 10]); m.position.set(o[0], o[1] - .2 - .09 * o[4], o[2]); m.rotation.y = o[3]; m.scale.setScalar(o[4]); m.frustumCulled = true; m.add(fuegoTiki[v]()); });
        /* v52 · peana de piedra bajo cada talla: la estatua solo tiene cabeza y la barbilla plana, así que en la orilla y sobre el agua parecía una cabeza flotando.
           Un fuste de basalto de ocho caras (con su collar de remate) baja hasta el fondo real (malla del relieve; si no hay, 2,6 m) y se hunde un palmo. */
        I.tikis.forEach(o => { const sc = o[4], y0 = o[1] - .2 - .09 * sc; let gy = altT(o[0], o[2]); if (gy === null) gy = y0 - 2.6; if (gy > y0 - .25) return; peana(o[0], y0, o[2], sc, o[3], Math.max(gy, y0 - 7), [sDe(o[0], o[2]) - 30, sDe(o[0], o[2]) + 10]); });
        if (TKC.length) c.glb('tiki-cartel.glb').then(gc => { const gs = ['tikiA', 'tikiB'].map(nm => { const g = conUV(gc.scene.getObjectByName(nm).geometry, 'cil', .9), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i), u.getX(i)); return g; }),   /* la veta, de arriba abajo */ tx = (() => { const w = 16, h = 512, d1 = new Uint8Array(w * h * 4), d2 = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) { const q = y / h * 6.2832, veta = .80 + .06 * Math.sin(q * 3 + 1) + .05 * Math.sin(q * 11 + 2) + .05 * Math.sin(q * 37) + .04 * Math.sin(q * 83 + 1) + (y % 64 === 27 ? -.22 : y % 64 === 49 ? -.12 : 0);   /* sin costura: se repite entera */ for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, v = Math.max(.35, Math.min(1, veta + (rnd() - .5) * .06)) * 255; d1[i] = v; d1[i + 1] = v * .94; d1[i + 2] = v * .88; d1[i + 3] = 215; d2[i] = d2[i + 1] = 128; d2[i + 2] = 255; d2[i + 3] = 0; } }
              return [d1, d2].map(d => { const t = new T.DataTexture(d, w, h, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }); })(),   /* madera tallada lisa, con su veta fina: los tablones de c.tMad la hacían parecer de ladrillo */
            mC = c.atrezo(tx, { tinte: [.8, .45, .23], rep: 1, gr: [1, 2.0], ex: { defines: { AOV: 1, LAVALUZ: 1 }, side: T.DoubleSide } });
            /* ojos rasgados que arden, como en el cartel; la boca queda oscura por dentro */
            const pos = [], uv = [], aG = [], idx = [], po = [], uo = [], io = [], halo = (x, y, z, w, h) => { const b = pos.length / 3; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, e]) => { pos.push(x + a * w, y + e * h, z); uv.push(a, e); aG.push(1); }); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
            [-1, 1].forEach(sd => { const b = po.length / 3, ex = sd * .086, ey = .665, an = .30 * sd, ca = Math.cos(an), sa = Math.sin(an); po.push(ex, ey, .128); uo.push(0, 0);
              for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2, co = Math.cos(a), xr = co * .068, yr = Math.sin(a) * .039 * (1 - .38 * co * co); po.push(ex + xr * ca - yr * sa, ey + xr * sa + yr * ca, .124); uo.push(co, Math.sin(a)); if (k) io.push(b, b + k, b + k + 1); } halo(ex, ey, .27, .2, .13); });
            const gF = new T.BufferGeometry(); gF.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gF.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); gF.setAttribute('aG', new T.Float32BufferAttribute(aG, 1)); gF.setIndex(idx); c.geos.push(gF);
            const gO = new T.BufferGeometry(); gO.setAttribute('position', new T.Float32BufferAttribute(po, 3)); gO.setAttribute('uv', new T.Float32BufferAttribute(uo, 2)); gO.setIndex(io); c.geos.push(gO);
            /* el ojo: brasa naranja pareja, más clara en el centro (como en el cartel), sin el ruido amarillo de las otras tallas */
            const mOj = c.mat(`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `uniform float uT;uniform float uExp;varying vec2 vUv;void main(){float K=min(1.4,uExp/.42),d=length(vUv);vec3 col=mix(vec3(1.,.52,.10),vec3(.92,.22,.02),smoothstep(.05,1.,d));gl_FragColor=vec4(col*(1.0+.08*sin(uT*2.3))*K,1.);}`, {}, { side: T.DoubleSide });
            TKC.forEach(t => { const m = add(new T.Mesh(gs[t.v], mC), [t.s - 110, t.s + 30], true); m.position.set(t.p[0], t.p[1] + 1.2, t.p[2]); m.rotation.order = 'YXZ'; m.rotation.y = t.ry; m.rotation.x = .13;   /* algo vencidos hacia la vía: desde el asiento la cara se lee de frente */ m.scale.setScalar(t.alto); const f = new T.Mesh(gF, fuegoTiki.mat); f.renderOrder = 4; f.frustumCulled = false; m.add(f); const oj = new T.Mesh(gO, mOj); oj.frustumCulled = false; m.add(oj); }); }).catch(e => console.warn('VULKAN · tikis del cartel', e));
        /* v52 · la boca: UV de caja POR CARA (todos los vértices de un triángulo proyectan por el mismo eje, el de la normal media): el UV por vértice se estiraba en laberintos y hexágonos */
        const uvCaja = (g0, k) => { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, nn = g.attributes.normal, uv = new Float32Array(p.count * 2);
          for (let i = 0; i + 2 < p.count; i += 3) { const ax = Math.abs(nn.getX(i) + nn.getX(i + 1) + nn.getX(i + 2)), ay = Math.abs(nn.getY(i) + nn.getY(i + 1) + nn.getY(i + 2)), az = Math.abs(nn.getZ(i) + nn.getZ(i + 1) + nn.getZ(i + 2));
            for (let j = 0; j < 3; j++) { const x = p.getX(i + j), y = p.getY(i + j), z = p.getZ(i + j), o = (i + j) * 2; if (az >= ax && az >= ay) { uv[o] = x * k; uv[o + 1] = y * k; } else if (ax >= ay) { uv[o] = z * k; uv[o + 1] = y * k; } else { uv[o] = x * k; uv[o + 1] = z * k; } } }
          g.setAttribute('uv', new T.BufferAttribute(uv, 2)); c.geos.push(g); return g; };
        const mBo = c.atrezo(tMu, { tinte: [1.5, 1.55, 1.3], rep: 1, ex: { defines: { AOV: 1, FAUCES: 1 }, side: T.DoubleSide } }); add(new T.Mesh(uvCaja(tk.boca, .22), mBo), [I.sBoca - 110, I.sBoca + 60]).frustumCulled = true;
        I.ojos.forEach(o => llamas.push([o[0], o[1] - .9, o[2] + .5, 3.4, 2.6])); }

      /* ---------- antorchas, cabañas, andén ---------- */
      { const mBam = c.atrezo(tBam, { tinte: [1.5, 1.4, 1.15], rep: 1 }), mPaj = c.atrezo(tPaj, { tinte: [1.7, 1.55, 1.2], rep: 1, ex: { side: T.DoubleSide } }), mMadO = c.atrezo(c.tMad, { tinte: [.8, .62, .48], rep: 1 }), A = c.Acum();
        /* la estación: una casa tiki sobre la vía. Tarimas a los lados, postes, gran tejado de paja a dos aguas con las vigas cruzadas en los hastiales,
           paredes de bambú, farolillos, guirnaldas de flores, cuatro tallas de guardia y el rótulo tallado. De aquí se sale y aquí se vuelve. */
        { const G = new T.Group(); G.position.copy(EP); G.rotation.y = Math.atan2(-EF.x, -EF.z); G.updateMatrix(); add(G, [-70, 150]); const aW = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(G.matrix);
          const LH = 13, mad = c.Acum(), bam = c.Acum(), paj = c.Acum(), mMadC = c.atrezo(c.tMad, { tinte: [1.25, .92, .66], rep: 1 }), flores = [];
          [-1, 1].forEach(sd => { mad.caja(3.4, .14, LH * 2, sd * 3.0, -.45, 0, 0, 0, 0, 1.2); mad.caja(.16, 1.1, LH * 2, sd * 1.32, -1.05, 0, 0, 0, 0, 1.2); mad.caja(.16, 1.1, LH * 2, sd * 4.68, -1.05, 0, 0, 0, 0, 1.2);
            for (let k = 0; k < 5; k++) { const z = -12 + k * 6; mad.caja(.36, 5.6, .36, sd * 4.7, 1.2, z, 0, 0, 0, 1); mad.caja(.5, .16, .5, sd * 4.7, 3.2, z, 0, 0, 0, 1); mad.caja(1.5, .16, .2, sd * 4.0, 3.15, z, 0, 0, sd * .6, 1); }
            paj.caja(8.9, .26, LH * 2 + 3.4, sd * 3.3, 5.72, 0, 0, 0, -sd * .70, .35); paj.caja(1.3, .5, LH * 2 + 3.6, sd * 6.5, 2.95, 0, 0, 0, -sd * 1.0, .35);
            for (let z = -14; z <= 14.01; z += 2.8) bam.caja(8.4, .12, .12, sd * 3.2, 5.52, z, 0, 0, -sd * .70, 1);
            mad.caja(.26, .26, LH * 2 + 1.4, sd * 4.7, 3.95, 0, 0, 0, 0, 1);
            [[-9, 6, 3.5], [9, 6, 3.5], [0, 12, 1.05]].forEach(([z, l, h]) => { bam.caja(.12, h, l, sd * 4.86, -.4 + h / 2, z, 0, 0, 0, 1.4); mad.caja(.2, .14, l, sd * 4.86, -.4 + h + .05, z, 0, 0, 0, 1); });
            [-1, 1].forEach(e => { mad.caja(12.4, .28, .28, sd * 2.2, 6.1, e * (LH + 1.75) + sd * .14, 0, 0, -sd * .70, 1); });
            /* farolillos colgados de los tirantes y guirnaldas entre los postes */
            for (let k = 0; k < 5; k++) { const z = -12 + k * 6; mad.caja(.03, .6, .03, sd * 2.5, 3.2, z, 0, 0, 0, 1); bam.caja(.24, .05, .24, sd * 2.5, 2.92, z, 0, 0, 0, 1); bam.caja(.2, .05, .2, sd * 2.5, 2.5, z, 0, 0, 0, 1); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bam.caja(.025, .42, .025, sd * 2.5 + a * .09, 2.71, z + b * .09, 0, 0, 0, 1));
              const w = aW(sd * 2.5, 2.52, z); llamas.push([w.x, w.y, w.z, .26, .36]);
              if (k < 4) for (let j = 0; j <= 22; j++) { const u = j / 22; flores.push([sd * 4.5, 3.55 - Math.sin(u * Math.PI) * .75, z + u * 6, j]); } } });
          for (let k = 0; k < 5; k++) mad.caja(9.7, .24, .24, 0, 3.6, -12 + k * 6, 0, 0, 0, 1);
          bam.caja(.22, .22, LH * 2 + 3.6, 0, 8.42, 0, 0, 0, 0, 1);
          G.add(mad.malla(mMadO), bam.malla(mBam), paj.malla(mPaj));
          { const gs = new T.SphereGeometry(.07, 8, 6); c.geos.push(gs); const im = new T.InstancedMesh(gs, hoja(null, { tinte: [1, 1, 1], viento: 0, alto: .02 }), flores.length), CF = [[1.1, .10, .34], [1.15, .82, .08], [1.1, 1.05, 1.0], [1.15, .32, .05], [.42, .12, .8]];
            flores.forEach((o, i) => { const e = .8 + ((i * 7) % 5) * .12; m4.compose(v1.set(o[0] + Math.sin(i * 2.3) * .05, o[1] + Math.cos(i * 1.7) * .04, o[2]), qq.identity(), v2.setScalar(e)); im.setMatrixAt(i, m4); const cc = CF[(i * 3 + (i >> 2)) % 5]; im.setColorAt(i, col.setRGB(cc[0], cc[1], cc[2])); }); im.frustumCulled = false; G.add(im); }
          /* el rótulo tallado, en los dos hastiales */
          { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const x = cv.getContext('2d'); const fondo = x => { x.fillStyle = '#5b3a1e'; x.fillRect(0, 0, 1024, 256); for (let i = 0; i < 90; i++) { x.strokeStyle = 'rgba(' + (30 + i % 40) + ',' + (18 + i % 20) + ',8,.35)'; x.lineWidth = 1 + (i % 3); x.beginPath(); const y = (i * 37) % 256; x.moveTo(0, y); x.bezierCurveTo(300, y + (i % 9) - 4, 700, y - (i % 7) + 3, 1024, y + (i % 5) - 2); x.stroke(); }
            x.strokeStyle = '#2a1608'; x.lineWidth = 14; x.strokeRect(12, 12, 1000, 232); x.fillStyle = '#2a1608'; for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) { const cx = k ? 1024 - 70 : 70, cy = 40 + i * 35; x.beginPath(); x.moveTo(cx - 34, cy); x.lineTo(cx, cy - 15); x.lineTo(cx + 34, cy); x.lineTo(cx, cy + 15); x.fill(); } }; fondo(x);
            x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 170px Russo, Impact, sans-serif'; x.fillStyle = '#1e0f05'; x.fillText('VULKAN', 517, 141); x.fillStyle = '#f0b040'; x.fillText('VULKAN', 512, 134);
            const tx = new T.CanvasTexture(cv); tx.encoding = T.LinearEncoding; tx.anisotropy = 4; c.texs.push(tx); if (window.ORMUNDOS && ORMUNDOS.rotuloLogo) ORMUNDOS.rotuloLogo(tx, 'vulkan', fondo, [.12, .07, .88, .93]);   /* v45.5 · el logo de VULKAN en el rótulo */
            const mR = c.mat(G_V + `varying vec2 vUv;varying vec3 vE;varying vec4 vF;void main(){vUv=uv;vec4 wp=modelMatrix*vec4(position,1.);vec3 p=(uCueva*wp).xyz;vec3 n=normalize(mat3(uCueva)*mat3(modelMatrix)*normal);vE=luzVol(p,.6)+solDe(p,n)*.6;vF=niebla(p,(uCueva*vec4(cameraPosition,1.)).xyz);gl_Position=projectionMatrix*viewMatrix*wp;}`,
              `uniform sampler2D t1;varying vec2 vUv;varying vec3 vE;varying vec4 vF;` + G_F + `void main(){vec3 col=pow(texture2D(t1,vUv).rgb,vec3(2.2))*vE*1.5;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`, { t1: { value: tx } });
            const gr = new T.PlaneGeometry(5.6, 1.4); c.geos.push(gr); [-1, 1].forEach(e => { const m = new T.Mesh(gr, mR); m.position.set(0, 4.75, e * (LH + 2.05)); m.rotation.y = e > 0 ? 0 : Math.PI; m.frustumCulled = false; G.add(m); const tr = c.Acum(); tr.caja(5.8, 1.6, .12, 0, 4.75, e * (LH + 1.97), 0, 0, 0, 1); [-2.4, 2.4].forEach(xx => tr.caja(.06, 1.6, .06, xx, 6.1, e * (LH + 1.97), 0, 0, 0, 1)); G.add(tr.malla(mMadC)); }); }
          /* las cuatro tallas de guardia y sus antorchas */
          [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sd, e], k) => { const m = new T.Mesh(tk['tiki' + (k % 3 + 1)], mTk[k % 3]); const pw = aW(sd * 6.6, 0, e * (LH + 3.2)), gW = altT(pw.x, pw.z), gL = gW === null || Math.abs(gW - EP.y) > 4 ? -.9 : gW - EP.y;   /* v52 · el suelo real bajo cada guardia: la talla se posa sobre una peana que llega a él (antes flotaba o quedaba enterrada) */
            m.position.set(sd * 6.6, gL + .62, e * (LH + 3.2)); m.rotation.y = e > 0 ? -sd * .35 : Math.PI + sd * .35; m.scale.setScalar(4.6); m.frustumCulled = false; m.add(fuegoTiki[k % 3]()); G.add(m); peana(sd * 6.6, gL + .62, e * (LH + 3.2), 4.6, m.rotation.y, gL, null, G);
            const w = aW(sd * 4.2, -.5, e * (LH + 6.5)); I.antorchas.push([w.x, w.y, w.z, 0, 2.7]); const w2 = aW(sd * 8.6, -.6, e * (LH + 1.2)); I.antorchas.push([w2.x, w2.y, w2.z, 0, 3.0]); }); }
        /* ---------- v52.27 · FIESTA EN LA PLAYA (Josep 13-12): una hoguera con llamas, troncos de asiento, piedras, brasas y cuatro antorchas en la arena a la izquierda de la estación; crepita al llegar ---------- */
        { const iE = R.N - 1, cp = R.P[iE], Fe = R.F[iE], Le = R.L[iE], HF = (window.ORVULKAN_HOG && window.ORVULKAN_HOG.f) || 7, HL = (window.ORVULKAN_HOG && window.ORVULKAN_HOG.l) || -15, hx = cp.x + Fe.x * HF + Le.x * HL, hz = cp.z + Fe.z * HF + Le.z * HL, gy = altT(hx, hz), hy = (gy === null ? cp.y - .75 : gy) + .02;
          HOG = { p: [hx, hy + .5, hz], s: sDe(hx, hz) }; if (window.ORVULKAN_DEBUG) console.warn('VULKAN · hoguera', hx.toFixed(1), hy.toFixed(1), hz.toFixed(1), 'cp', cp.x.toFixed(1), cp.z.toFixed(1));
          [[0, 0, 1.25, 2.1], [.32, .1, .85, 1.5], [-.3, -.18, .95, 1.6], [.05, -.3, .7, 1.2]].forEach(([dx, dz, w, h]) => llamas.push([hx + dx, hy + .22, hz + dz, w, h]));
          { const gL = new T.CylinderGeometry(.2, .22, 1.9, 9), gF = new T.CylinderGeometry(.09, .11, 1.25, 7), gP = new T.SphereGeometry(.22, 8, 6); c.geos.push(gL, gF, gP);
            const iL = new T.InstancedMesh(gL, mMadO, 4), iF = new T.InstancedMesh(gF, mMadO, 5), mPi = new T.MeshBasicMaterial({ color: new T.Color(.22, .17, .14) }), iP = new T.InstancedMesh(gP, mPi, 11), mBr = new T.MeshBasicMaterial({ color: new T.Color(2.4, .8, .12) }); mBr.toneMapped = false;   /* una sola llamada de dibujo por tipo */
            const pz = (im, k, x, y, z, ex, ey, ez, sx, sy, sz) => { qq.setFromEuler(eu.set(ex, ey, ez)); m4.compose(v1.set(x, y, z), qq, v2.set(sx, sy, sz)); im.setMatrixAt(k, m4); };
            for (let k = 0; k < 4; k++) { const an = k * 1.5708 + .6, ox = hx + Math.cos(an) * 3.1, oz = hz + Math.sin(an) * 3.1, og = altT(ox, oz); pz(iL, k, ox, (og === null ? hy : og) + .22, oz, 0, -an + Math.PI / 2, Math.PI / 2, 1, 1, 1); }
            for (let k = 0; k < 5; k++) { const an = k * 1.2566 + .2; pz(iF, k, hx + Math.cos(an) * .4, hy + .18 + (k % 2) * .13, hz + Math.sin(an) * .4, 0, -an, Math.PI / 2 - .25, 1, 1, 1); }
            for (let k = 0; k < 11; k++) { const an = k * .5712, e = .9 + (k % 3) * .18; pz(iP, k, hx + Math.cos(an) * 1.15, hy + .1, hz + Math.sin(an) * 1.15, 0, k, 0, e, .62 * e, e); }
            [iL, iF, iP].forEach(im => { im.instanceMatrix.needsUpdate = true; add(im); });
            const br = new T.Mesh(new T.CircleGeometry(.95, 18), mBr); c.geos.push(br.geometry); br.rotation.x = -Math.PI / 2; br.position.set(hx, hy + .03, hz); add(br); }
          for (let k = 0; k < 4; k++) { const an = k * 1.5708 + .78, ox = hx + Math.cos(an) * 5.4, oz = hz + Math.sin(an) * 5.4, og = altT(ox, oz); I.antorchas.push([ox, og === null ? hy : og, oz, 0, 2.2]); } }
        const palo = new T.CylinderGeometry(.045, .06, 1, 7); palo.translate(0, .5, 0); const up = palo.attributes.uv; for (let i = 0; i < up.count; i++) up.setXY(i, up.getX(i) * .25, up.getY(i) * 1.5); c.geos.push(palo);
        const copa = new T.CylinderGeometry(.16, .06, .22, 8); c.geos.push(copa);
        const imP = new T.InstancedMesh(palo, mBam, I.antorchas.length), imC = new T.InstancedMesh(copa, mMadO, I.antorchas.length);
        I.antorchas.forEach((o, i) => { const g = o[5] ? 2.3 : 1;   /* v53.66 · el palo se hunde .8 m en el suelo (jueces R11: parecía colgar donde el terreno baja) */   /* las de los tikis del cartel: estaca gruesa, cesto grande y llama grande */ m4.compose(v1.set(o[0], o[1] - .8, o[2]), qq.identity(), v2.set(g, o[4] + .8, g)); imP.setMatrixAt(i, m4); m4.compose(v1.set(o[0], o[1] + o[4] + .08 * g * 1.3, o[2]), qq, v2.set(g, g * 1.5, g)); imC.setMatrixAt(i, m4); llamas.push([o[0], o[1] + o[4] + (o[5] ? .55 : .2), o[2], o[5] ? 1.15 : .55, o[5] ? 1.7 : .95]); });
        /* v48.7 · el cesto de las antorchas de los tikis del cartel: tres aros de caña y ocho costillas, como trenzado */
        { const gT = new T.TorusGeometry(1, .13, 5, 12); gT.rotateX(Math.PI / 2); c.geos.push(gT); const gC = new T.CylinderGeometry(.022, .022, 1, 5); c.geos.push(gC);
          const at = I.antorchas.filter(o => o[5]); if (at.length) { const iT = new T.InstancedMesh(gT, mBam, at.length * 4), iC = new T.InstancedMesh(gC, mBam, at.length * 8), y0 = .08 * 2.3 * 1.3, H = .22 * 2.3 * 1.5, r = y => .14 + (y / H + .5) * .23, v3 = new T.Vector3(), q2 = new T.Quaternion(); let nT = 0, nC = 0;
            at.forEach(o => { const by = o[1] + o[4];
              [-.36, -.04, .3, .47].forEach((f, k) => { const rr_ = r(f * H) + .015; m4.compose(v1.set(o[0], by + y0 + f * H, o[2]), qq.identity(), v2.set(rr_, k === 3 ? .34 : .26, rr_)); iT.setMatrixAt(nT++, m4); });
              for (let k = 0; k < 8; k++) { const a = k * .7854 + .39, r0 = r(-.5 * H) + .02, r1 = r(.5 * H) + .02, a1 = a + .5; v3.set(Math.cos(a1) * r1 - Math.cos(a) * r0, H, Math.sin(a1) * r1 - Math.sin(a) * r0); const L = v3.length(); q2.setFromUnitVectors(v2.set(0, 1, 0), v3.normalize());
                m4.compose(v1.set(o[0] + (Math.cos(a) * r0 + Math.cos(a1) * r1) / 2, by + y0, o[2] + (Math.sin(a) * r0 + Math.sin(a1) * r1) / 2), q2, v2.set(1, L, 1)); iC.setMatrixAt(nC++, m4); } });
            const s0 = sDe(at[0][0], at[0][2]); add(iT, [s0 - 110, s0 + 30], true); add(iC, [s0 - 110, s0 + 30], true); } }
        add(imP); add(imC);
        /* v53.70 · jueces R13: el palo se leía suelto contra el talud oscuro (sin base ni llama a la vista). Cada antorcha lleva un montón de piedras y tierra en la base (1 llamada instanciada). */
        { const gS = new T.SphereGeometry(.2, 14, 10); { const pp = gS.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), d = 1 + .16 * Math.sin(x * 31 + z * 17) * Math.sin(z * 23 - y * 19) + .07 * Math.sin((x + y + z) * 53); pp.setXYZ(i, x * d, y * d, z * d); } gS.computeVertexNormals(); const nn = gS.attributes.normal, cc = new Float32Array(nn.count * 3); for (let i = 0; i < nn.count; i++) { const sh = (.38 + .62 * Math.max(0, nn.getY(i) * .8 + nn.getX(i) * .35 + .1)) * (.78 + .44 * Math.abs(Math.sin(pp.getX(i) * 47 + pp.getZ(i) * 29 + pp.getY(i) * 61))); cc[i * 3] = cc[i * 3 + 1] = cc[i * 3 + 2] = sh; } gS.setAttribute('color', new T.BufferAttribute(cc, 3)); } /* sombreado horneado: arriba claro, abajo oscuro (el material no tiene luces) */ c.geos.push(gS); const nS = I.antorchas.length, NP = 7, imS = new T.InstancedMesh(gS, new T.MeshBasicMaterial({ color: 0xffffff, vertexColors: true }), nS * NP), cS = new T.Color(); let kS = 0;
          /* v53.71 · jueces R14: las piedras eran discos planos; ahora un montículo de tierra y seis piedras con volumen (casi esféricas, medio hundidas), de tono tierra */
          I.antorchas.forEach((o, i) => { const g = o[5] ? 2.3 : 1; for (let k = 0; k < NP; k++) { const h1 = Math.abs(Math.sin(i * 12.9 + k * 78.2) * 43758.5) % 1, h2 = Math.abs(Math.sin(i * 7.3 + k * 31.7) * 9631.1) % 1, an = k * 1.0472 + h1 * 1.0, r = (k ? .3 + .14 * h2 : 0) * g, e = (k ? .9 + .8 * h1 : 2.3) * g;
              m4.compose(v1.set(o[0] + Math.cos(an) * r, o[1] - (k ? .02 : .03), o[2] + Math.sin(an) * r), qq.setFromEuler(eu.set(.25 * h2, an, .2 * h1)), v2.set(e, k ? e * (.55 + .4 * h2) : 1.15 * g, e * (.8 + .3 * h2))); imS.setMatrixAt(kS, m4); k ? cS.setRGB(.026 + .02 * h1, .02 + .016 * h1, .013 + .01 * h2) : cS.setRGB(.028, .02, .013); imS.setColorAt(kS++, cS); } });
          imS.instanceMatrix.needsUpdate = true; imS.instanceColor.needsUpdate = true; add(imS);
          if (window.ORQ && ORQ.gafas && ORQ.lodInst) ORQ.lodInst(imS, { cerca: 18, max: 120, ratio: .3, error: .1 }); }   /* gafas (fase 3): 742 piedras × 220 tri = 163 k siempre; ahora completas a < 18 m y una versión ligera (mismas normales y color) hasta 120 m */
        const gPared = new T.CylinderGeometry(2.3, 2.3, 2.5, 14, 1, true); gPared.translate(0, 1.25, 0); { const u = gPared.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 6, u.getY(i) * 1.1); } const gTecho = new T.ConeGeometry(3.5, 2.9, 14, 3, true); gTecho.translate(0, 3.8, 0); { const u = gTecho.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 7, u.getY(i) * 1.6); } c.geos.push(gPared, gTecho);
        const imW = new T.InstancedMesh(gPared, mBam, I.cabanas.length), imT = new T.InstancedMesh(gTecho, mPaj, I.cabanas.length); I.cabanas.forEach((o, i) => { eu.set(0, o[3], 0); qq.setFromEuler(eu); m4.compose(v1.set(o[0], o[1] - .2, o[2]), qq, v2.setScalar(o[4])); imW.setMatrixAt(i, m4); imT.setMatrixAt(i, m4); }); add(imW, [0, 230]); add(imT, [0, 230]);
        if (I.fin) {
          /* rocas alrededor de la salida del tubo de lava */
          const mCo2 = c.atrezo(tCos, { tinte: [1.1, 1.0, .9] }), e = I.fin.sale; [[-6.2, -1.5, -1, .4, .22, 1.5], [6.2, -1.2, -1, 2.6, .22, 1.5], [0, 6.6, -3.5, 1.3, .30, .8]].forEach(([dx, dy, dz, ry2, es, ey]) => { const m = add(new T.Mesh(piezas.costa, mCo2), [S1 - 40, 1e9]); m.position.set(e[0] + dx, e[1] + dy, e[2] + dz); m.rotation.y = ry2; m.scale.set(es, es * ey, es); m.frustumCulled = true; }); } }

      /* ---------- v44.7 · la lava de fuera: ríos por su cauce a los lados de la vía, coladas que bajan por el cono y rocas negras agrietadas ----------
         isla.py da los ejes (rios, coladas, manantiales) y allana el terreno; aquí se monta el cauce: la cinta de lava (el mismo material que la de dentro),
         dos caballones de roca negra con grietas encendidas, la poza del final, el montón de roca del manantial y un resplandor que flota encima. */
      if (I.rios && c.lavaM) {
        const mLv = c.lavaM([0, -.075], 3.0, 1.5), mLv2 = c.lavaM([0, -.1], 2.4, 1.1), mCab = c.atrezo(tRoc, { tinte: [.34, .30, .31], rep: 1, gr: [.85, 1.9], ex: { defines: { GRIETAS: 1 }, side: T.DoubleSide } }), mRoL = c.atrezo(tRoc, { tinte: [.40, .36, .37], metal: 0, gr: [1.6, 2.0], ex: { defines: { GRIETAS: 1 } } });
        mLv.side = mLv2.side = T.DoubleSide; const rocL = [[], []], brillo = [];
        /* v52 · LAVA QUE FLUYE: cinta ancha pegada al suelo (cada vértice del corte se apoya en el relieve), centro encendido y costra fría rota hacia los bordes (alfa irregular),
           textura emisiva que corre cauce abajo. Sin chapas, ni alambres en el aire, ni bordes rectos. aE vale 1 en el centro y 0 en el borde. */
        const FL_V = G_V + `attribute float aE;varying vec3 vP;varying vec2 vUv;varying vec4 vF;varying vec3 vE;varying float vA;
void main(){vec4 wp=modelMatrix*vec4(position,1.);vP=(uCueva*wp).xyz;vUv=uv;vA=aE;vE=luzVol(vP+vec3(0.,1.5,0.),1.);vec3 cam=(uCueva*vec4(cameraPosition,1.)).xyz;vF=niebla(vP,cam);vF.a*=.55;gl_Position=projectionMatrix*viewMatrix*wp;}`;
        const FL_F = `uniform sampler2D tC;uniform sampler2D tE;uniform sampler2D tN;uniform vec2 uFlujo;uniform float uK;uniform float uViva;varying vec3 vP;varying vec2 vUv;varying vec4 vF;varying vec3 vE;varying float vA;
` + G_F + `
void main(){float t=uT;vec2 u=vUv;float ed=1.-vA;
float nz=texture2D(tN,u*vec2(.55,.3)+vec2(0.,-t*.004)).r,nb=texture2D(tN,u*vec2(1.7,.9)+vec2(.3,-t*.01)).g;
float borde=ed+(nz-.5)*.7+(nb-.5)*.25;float al=1.-smoothstep(.66,.98,borde);if(al<.02)discard;
vec2 w=.05*vec2(sin(u.y*3.+t*.31),cos(u.x*4.-t*.23));
vec2 f1=u*vec2(1.,.66)+uFlujo*t+w,f2=u*vec2(.62,.4)+uFlujo*t*.55-w*1.7+.37;
vec3 e1=pow(texture2D(tE,f1).rgb,vec3(2.2)),e2=pow(texture2D(tE,f2).rgb,vec3(2.2)),cr=pow(texture2D(tC,f1).rgb,vec3(2.2));
float pul=.8+.2*sin(t*.9+u.x*2.+u.y*1.7);vec3 em=e1*6.5+e2*2.4;float cal=max(em.r,max(em.g,em.b));
float costra=smoothstep(.38,.84,borde);
vec3 col=cr*vE*.6+(em*vec3(1.,.72,.5)+vec3(1.,.75,.35)*cal*cal*.22)*uK*pul*(1.-.85*costra);
col+=(vec3(1.,.30,.035)*uViva*(.45+.55*smoothstep(.02,.5,cal))+vec3(1.,.55,.14)*uViva*.35*(1.-smoothstep(0.,.5,ed)))*pul*(1.-costra);
col=mix(col,cr*vE*.35,costra*.6);
col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),al);}`;
        const mFl = c.mat(FL_V, FL_F, { tC: mLv.uniforms.tC, tE: mLv.uniforms.tE, tN: { value: c.tRuido }, uFlujo: { value: new T.Vector2(0, -.1) }, uK: { value: 2.6 }, uViva: { value: 1.3 } }, { transparent: true, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
        const cr1 = (a, b, c_, d, t) => .5 * (2 * b + (c_ - a) * t + (2 * a - 5 * b + 4 * c_ - d) * t * t + (3 * b - a - 3 * c_ + d) * t * t * t);
        const geoFl = (pos, uv, aE, idx) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aE', new T.Float32BufferAttribute(aE, 1)); g.setIndex(idx); c.geos.push(g); return g; };
        const fluye = (pts, anc, ds, n) => {
          const S = []; for (let k = 0; k < pts.length - 1; k++) { const a = pts[Math.max(0, k - 1)], b = pts[k], c1 = pts[k + 1], d = pts[Math.min(pts.length - 1, k + 2)], m = Math.max(1, Math.ceil(Math.hypot(c1[0] - b[0], c1[2] - b[2]) / ds));
            for (let i = 0; i < m; i++) { const t = i / m; S.push([cr1(a[0], b[0], c1[0], d[0], t), cr1(a[1], b[1], c1[1], d[1], t), cr1(a[2], b[2], c1[2], d[2], t), anc[k] * (1 - t) + anc[k + 1] * t, k + t]); } }
          const L = pts[pts.length - 1]; S.push([L[0], L[1], L[2], anc[anc.length - 1], pts.length - 1]);
          const FX = [-1.5, -1.2, -.8, -.4, 0, .4, .8, 1.2, 1.5], NC = FX.length, pos = [], uv = [], aE = [], idx = []; let d = 0;
          S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l; if (i) d += Math.hypot(p[0] - S[i - 1][0], p[2] - S[i - 1][2]);
            const hw = p[3] * (1 + .2 * Math.sin(p[4] * 1.9 + n * 2.7) + .12 * Math.sin(p[4] * 4.3 + n)), y0 = (() => { const y = altT(p[0], p[2]); return y !== null ? y : p[1]; })();
            /* hasta donde llega la lava a cada lado: se detiene al pie de la ladera (el suelo sube más de 45 cm sobre el cauce), no trepa por la pared */
            const ext = sd => { let e = 0; for (let m = .15; m <= 1.5 * hw + .001; m += .15) { const y = altT(p[0] + nx * sd * m, p[2] + nz * sd * m); if (y === null || y - y0 > .45) break; e = m; } return Math.max(e, .45); }, el = ext(-1), er = ext(1);
            FX.forEach((fx, j) => { const q = Math.abs(fx) > 1.1 ? hw * (.2 * Math.sin(p[4] * 3.1 + j * 1.9 + n * 5.3) + .15 * Math.sin(p[4] * 7.7 + j)) : 0, x = fx / 1.5 * (fx > 0 ? er : el) + q * Math.min(1, (fx > 0 ? er : el) / hw), gx = p[0] + nx * x, gz = p[2] + nz * x, ga = altT(gx, gz);
              pos.push(gx, (ga !== null ? Math.min(ga, y0 + .6) : p[1]) + .1, gz); uv.push(x * .085, d * .085); aE.push(1 - Math.abs(fx) / 1.5); });
            if (i) for (let j = 0; j < NC - 1; j++) { const a0 = (i - 1) * NC + j, b0 = i * NC + j; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); } });
          return geoFl(pos, uv, aE, idx); };
        const charca = (cx, cz, cy, R, n) => { const NA = 18, NR = 3, pos = [cx], uv = [cx * .085, cz * .085], aE = [1], idx = [], gy = (x, z) => { const y = altT(x, z); return (y !== null ? y : cy) + .1; }; pos.push(gy(cx, cz), cz);
          const y0 = gy(cx, cz) - .1, ex = []; for (let a = 0; a < NA; a++) { const an = a / NA * 6.2832, rm = R * (1 + .16 * Math.sin(an * 3 + n * 2) + .1 * Math.sin(an * 7 + n)); let e = 0; for (let m = .25; m <= rm + .001; m += .25) { const y = altT(cx + Math.cos(an) * m, cz + Math.sin(an) * m); if (y === null || y - y0 > .45) break; e = m; } ex.push(Math.max(e, .7)); }   /* la charca no trepa por la pared */
          for (let r = 1; r <= NR; r++) for (let a = 0; a < NA; a++) { const an = a / NA * 6.2832, rad = ex[a] * r / NR, x = cx + Math.cos(an) * rad, z = cz + Math.sin(an) * rad; pos.push(x, Math.min(gy(x, z), y0 + .6), z); uv.push(x * .085, z * .085); aE.push(1 - r / NR); }
          for (let a = 0; a < NA; a++) { const a1 = (a + 1) % NA; idx.push(0, 1 + a, 1 + a1); for (let r = 1; r < NR; r++) { const p0 = 1 + (r - 1) * NA, p1 = 1 + r * NA; idx.push(p0 + a, p1 + a, p0 + a1, p0 + a1, p1 + a, p1 + a1); } }
          return geoFl(pos, uv, aE, idx); };
        const barre = (pts, anc, perf, ku, ja) => { const pos = [], uv = [], idx = [], np = perf.length; let d = 0; for (let k = 0; k < pts.length; k++) { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, p = pts[k]; if (k) d += Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1], p[2] - pts[k - 1][2]);
              perf.forEach(([fx, ox, oy], j) => { const q = ja ? ja(k, j) : [0, 0]; const x = fx * anc[k] + ox + q[0], gx = p[0] + nx * x, gz = p[2] + nz * x, ga = altT(gx, gz); pos.push(gx, ga !== null ? ga + .12 + oy + q[1] : p[1] + oy + q[1], gz);   /* v50.5 · cada vértice se apoya en el suelo real: con el meandro la lava ya no flota */ uv.push(x * ku, d * ku); }); if (k) for (let j = 0; j < np - 1; j++) { const a0 = (k - 1) * np + j, b0 = k * np + j; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); } }
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); c.geos.push(g); return g; };
        I.rios.forEach((rio, n) => { const pts = rio.map(p => p.slice()), anc = pts.map((p, k) => Math.min(1.3, .45 + k * .22) * (.78 + .3 * Math.sin(k * 1.1 + n * 2.3) + .16 * Math.sin(k * 2.9 + n)));
          /* v50.5 · la lava no va por un canalón: serpentea (meandros), cambia de ancho, y sus bordes son costra de roca fría irregular */
          { const o = rio.map(p => p.slice()); for (let k = 1; k < pts.length; k++) { const a = o[Math.max(0, k - 1)], b = o[Math.min(o.length - 1, k + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, m = (.9 * Math.sin(k * .62 + n * 2.1) + .45 * Math.sin(k * 1.37 + n * .7)) * Math.min(1, k / 3); pts[k][0] += -dz / l * m; pts[k][2] += dx / l * m; } }
          const ja = (k, j) => { const h = Math.sin(k * 2.31 + j * 1.77 + n * 3.1) * .5 + Math.sin(k * 5.3 + j * 2.9) * .5; return [h * .55, h * .3 + (j === 1 ? .08 * Math.sin(k * 3.7 + n) : 0)]; };
          for (let k = 0; k < pts.length; k++) { const y = altT(pts[k][0], pts[k][2]); if (y !== null && y + .12 > pts[k][1]) pts[k][1] = y + .12; }
          const u = pts[pts.length - 1], sa = Math.min(sDe(pts[0][0], pts[0][2]), sDe(u[0], u[2])), sb = Math.max(sDe(pts[0][0], pts[0][2]), sDe(u[0], u[2])), sec = [sa - 25, sb + 25];
          const hwk = k => (.95 + Math.min(1, k / 5) * .75) * (.85 + .25 * Math.sin(k * 1.3 + n * 2.1)), anc2 = pts.map((p, k) => hwk(k)), lv = add(new T.Mesh(fluye(pts, anc2, .8, n), mFl), sec, true); lv.renderOrder = 1;
          /* v52 · sin caballones de chapa: la costra fría va en los bordes de la propia cinta */
          /* la poza donde acaba */
          { const m = add(new T.Mesh(charca(u[0], u[2], u[1], 3.8, n), mFl), sec, true); m.renderOrder = 1; for (let k = 0; k < 9; k++) { const a = k * .698 + n, rx = u[0] + Math.cos(a) * 4.5, rz = u[2] + Math.sin(a) * 4.5, ry = altT(rx, rz); rocL[k % 2].push([rx, (ry !== null ? ry : u[1]) - .15, rz, a * 3.1, .35 + rnd() * .5]); } brillo.push(u[0], u[1] + .8, u[2], 9); }
          /* rocas agrietadas en los caballones y resplandor sobre la lava */
          for (let k = 3; k < pts.length - 1; k++) { const a = pts[k - 1], b = pts[k + 1], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, p = pts[k]; if (k % 3 === 0) { const sd = (k / 3 + n) % 2 ? 1 : -1, la = sd * (hwk(k) * 1.55 + .3 + rnd() * .8), rx = p[0] - dz / l * la, rz = p[2] + dx / l * la, ry = altT(rx, rz); rocL[k % 2].push([rx, (ry !== null ? ry : p[1]) - .2, rz, rnd() * 6.28, rnd() * .55]); } if (k % 2 === 0) brillo.push(p[0], p[1] + .55, p[2], 6.5); } });
        TKC.forEach((t, n) => { const u = t.p, g = new T.CircleGeometry(2.3, 20), lat = (x, z) => Math.abs((x - t.P.x) * t.L.x + (z - t.P.z) * t.L.z); g.rotateX(-Math.PI / 2); const up = g.attributes.uv, pp = g.attributes.position; for (let i = 0; i < up.count; i++) up.setXY(i, (pp.getX(i) + u[0]) * .085, (pp.getZ(i) + u[2]) * .085); c.geos.push(g);
          const m = add(new T.Mesh(g, mLv), [t.s - 110, t.s + 30], true); m.position.set(u[0], u[1] + .1, u[2]); m.renderOrder = 1; for (let k = 0; k < 11; k++) { const a = k * .571 + n, r = 2.3 + (k % 3) * .2, x = u[0] + Math.cos(a) * r, z = u[2] + Math.sin(a) * r; if (lat(x, z) > 5.1) rocL[k % 2].push([x, u[1] - .25, z, a * 3.1, .05 + rnd() * .2]); }
          { const sc = [[1.95, 2.35, 1.25, .62], [1.45, 1.85, 1.2, 1.2]];   /* v52 · peana en dos escalones de basalto sin grietas (antes una losa plana y baja con grietas amarillas en zigzag): el tótem se alza sobre un zócalo de verdad */
            sc.forEach(([rt, rb, h, top], q_) => { const gb = new T.CylinderGeometry(rt, rb, h, 9, 2), pp = gb.attributes.position, uv = gb.attributes.uv; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), hh = Math.sin(i * 12.9898 + q_ * 7.1 + n) * 43758.5453, r = 1 + .08 * (hh - Math.floor(hh) - .5); pp.setXYZ(i, x * r, y, z * r); uv.setXY(i, uv.getX(i) * 3.4, uv.getY(i) * 1.4); } gb.computeVertexNormals(); c.geos.push(gb);
              const b = add(new T.Mesh(gb, mPlO), [t.s - 110, t.s + 30], true); b.position.set(u[0], u[1] + top - h / 2, u[2]); b.rotation.y = n * .4 + q_ * .5; }); }
          brillo.push(u[0], u[1] + .8, u[2], 9); });
        (I.manantiales || []).forEach((m, n) => { for (let k = 0; k < 7; k++) { const a = k * .9 + n * 1.3, r = k ? 1.3 + rnd() * 1.2 : 0; rocL[k % 2].push([m[0] + Math.cos(a) * r, m[1] - (k ? .7 : .3), m[2] + Math.sin(a) * r, a * 2.7, k ? .6 + rnd() * .6 : 1.5]); } brillo.push(m[0], m[1] + .6, m[2], 8); });   /* el manantial: la lava sale de debajo de un montón de bloques */
        /* rocas de pocas caras (80 triángulos): bloques de basalto partidos, hechos aquí */
        const rocaB = sem => { const g = new T.SphereGeometry(1, 18, 13), p = g.attributes.position, uv = new Float32Array(p.count * 2), hh = (x, y, z) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + sem) * 43758.5453; return v - Math.floor(v); };
            for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = .8 + .16 * Math.sin(x * 2.3 + sem) * Math.cos(z * 2.9 + y * 1.7) + .09 * Math.sin(x * 5.3 + sem) * Math.sin(z * 4.7 - y * 3.1 + sem * 1.7) + .05 * Math.sin((x + y + z) * 9.1 + sem); p.setXYZ(i, x * r, y * r * .72, z * r); uv[i * 2] = (x * .7 + z * .35) * .6; uv[i * 2 + 1] = (y * .7 + z * .35) * .6; }
            g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.computeVertexNormals(); g.name = 'roca_lava' + sem; c.geos.push(g); return g; };
        rocL.forEach((ls, k) => siembra(ls, rocaB(k * 7 + 3), mRoL, o => ({ e: .75 + o[4] * 1.1, ey: .7 + ((o[4] * 5) % 1) * .6, dy: -.28, rx: (o[4] - .5) * .5 })));   /* v53.71 · jueces R14: bloques de lava con relieve suave (antes escalonado = facetas) y más hundidos en el talud */
        /* coladas: cintas de lava tendidas sobre la ladera del cono, del cráter abajo; se ven desde toda la isla */
        (I.coladas || []).forEach(col_ => { const pos = [], uv = [], idx = []; let d = 0; col_.forEach((p, k) => { const a = col_[Math.max(0, k - 1)], b = col_[Math.min(col_.length - 1, k + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, w = p[3] * (k < 4 ? .4 + k * .15 : 1); if (k) d += Math.hypot(p[0] - col_[k - 1][0], p[1] - col_[k - 1][1], p[2] - col_[k - 1][2]);
            [-1, 0, 1].forEach(e => { const x = p[0] + nx * w * e, z = p[2] + nz * w * e, y = altT(x, z); pos.push(x, (y === null ? p[1] : Math.max(y, p[1] - 1.5)) + (e ? .5 : .95), z); uv.push(e * w * .05, d * .05); }); if (k) for (let j = 0; j < 2; j++) { const a0 = (k - 1) * 3 + j, b0 = k * 3 + j; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); } if (k % 5 === 2) brillo.push(p[0], p[1] + 2, p[2], 15); });
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); c.geos.push(g); const m = add(new T.Mesh(g, mLv2)); m.renderOrder = 1; });
        /* el resplandor: manchas blandas que suman luz naranja encima de la lava */
        { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(brillo.filter((_, i) => i % 4 < 3), 3)); g.setAttribute('aR', new T.Float32BufferAttribute(brillo.filter((_, i) => i % 4 === 3), 1)); c.geos.push(g);
          const mB = c.mat(`attribute float aR;uniform float uAlto;uniform float uT;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float d=-mv.z;gl_PointSize=min(uAlto*aR/max(d,1.),uAlto*.9);vA=smoothstep(1.5,7.,d)*(.8+.2*sin(uT*1.3+position.x*.7+position.z*.5));gl_Position=projectionMatrix*mv;}`,
            `uniform float uExp;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.36,.07)*pow(max(0.,1.-d),2.2)*.20*vA*min(1.4,uExp/.42),1.);}`, { uAlto: UALTO }, { transparent: true, blending: T.AdditiveBlending, depthWrite: false });
          const o = add(new T.Points(g, mB)); o.renderOrder = 4; } }

      /* ---------- v44.7 · pavesas y jirones de humo que cruzan por delante: una nube de puntos que acompaña al viajero (se repite en una caja a su alrededor) ---------- */
      { const NP = 300, NH = 16, pa = new Float32Array((NP + NH) * 3), pb = new Float32Array((NP + NH) * 2); for (let i = 0; i < NP + NH; i++) { pa.set([rnd(), rnd(), rnd()], i * 3); pb.set([i < NP ? 0 : 1, rnd()], i * 2); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pa, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(pb, 2)); c.geos.push(g);
        const PV = `attribute vec2 aK;uniform vec3 uCamC;uniform float uAlto;uniform float uT;uniform mat4 uCueva;varying float vA;varying float vH;varying float vS;
void main(){vH=aK.x;vS=aK.y;vec3 S=mix(vec3(36.,13.,36.),vec3(60.,10.,60.),vH);vec3 q=position*S+vec3(1.1,mix(.55,.12,vH),.7)*uT*(.6+aK.y*.9)*mix(1.,.55,vH);q.x+=sin(uT*.9+aK.y*40.)*.5*(1.-vH);
vec3 p=uCamC+(fract((q-uCamC)/S+.5)-.5)*S;p.y+=mix(1.5,3.,vH);vec4 mv=viewMatrix*modelMatrix*vec4(p,1.);float d=-mv.z;
vA=mix(smoothstep(.5,1.6,d)*smoothstep(18.,11.,d)*(.55+.45*sin(uT*(5.+aK.y*6.)+aK.y*70.)),smoothstep(4.,9.,d)*smoothstep(30.,22.,d),vH);
gl_PointSize=mix(clamp(uAlto*.05*(.5+aK.y)/max(d,.3),1.,uAlto*.012),min(uAlto*(6.+aK.y*5.)/max(d,1.),uAlto*.8),vH);gl_Position=projectionMatrix*mv;}`;
        const mP = c.mat(PV, `uniform sampler2D tN;uniform float uExp;uniform float uT;varying float vA;varying float vH;varying float vS;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;if(d>1.)discard;float K=min(1.4,uExp/.42);
if(vH>.5){float n=texture2D(tN,gl_PointCoord*.4+vec2(vS*7.,uT*.02+vS)).a;float a=pow(1.-d,1.6)*smoothstep(.25,.75,n)*.34*vA;gl_FragColor=vec4(vec3(.05,.035,.045)*a,a);}
else gl_FragColor=vec4(vec3(1.,.5,.12)*pow(1.-d,1.5)*1.9*vA*K,0.);}`, { tN: { value: c.tRuido }, uCamC: UCAM, uAlto: UALTO }, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, depthWrite: false });
        const o = add(new T.Points(g, mP)); o.renderOrder = 6; }

      /* ---------- llamas: antorchas y los ojos de la cara ---------- */
      let mLl = null;
      /* v42.4: cada llama son dos capas de ruido que sube (forma de lágrima que se deshace por arriba, núcleo blanco, base azulada), un resplandor
         que parpadea y pavesas que suben y se apagan */
      { const pos = [], uv = [], cen = [], idx = [], pp = [], ps = []; llamas.forEach(([x, y, z, w, h], k) => { for (let j = 0; j < 3; j++) { const b0 = pos.length / 3, gl_ = j === 2; [[-.5, 0], [.5, 0], [-.5, 1], [.5, 1]].forEach(([u, v]) => { pos.push(x, y, z); if (gl_) cen.push(u * w * 4.2, (v - .42) * h * 2.6, -(k * 1.7 + 1)); else cen.push(u * w * (1.25 - j * .25), v * h * (1 + j * .18), k * 1.7 + j * 2.1 + .5); uv.push(u + .5, v); }); idx.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2); }
          const np = w > 2 ? 9 : 4; for (let j = 0; j < np; j++) { pp.push(x, y + h * .3, z); ps.push(rnd(), w, h); } });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aCen', new T.Float32BufferAttribute(cen, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); c.geos.push(g);
        mLl = c.mat(`attribute vec3 aCen;varying vec2 vUv;varying float vFa;void main(){vUv=uv;vFa=aCen.z;vec4 mv=modelViewMatrix*vec4(position,1.);mv.xy+=aCen.xy;gl_Position=projectionMatrix*mv;}`,
          `uniform sampler2D tN;varying vec2 vUv;varying float vFa;uniform float uT;uniform float uExp;void main(){float y=vUv.y,x=(vUv.x-.5)*2.;float K=min(1.4,uExp/.42);
if(vFa<0.){float t=uT*1.6-vFa;float fl=.62+.38*texture2D(tN,vec2(t*.13,-vFa*.37)).r+.12*sin(t*9.);float d=length(vec2(x,(y-.5)*2.));gl_FragColor=vec4(vec3(1.,.40,.09)*pow(max(0.,1.-d),2.6)*.42*fl*K,1.);return;}
float t=uT*1.35+vFa;vec2 u=vec2(x*.20+vFa*.37,y*.30-t*.55);float n=texture2D(tN,u).r*.58+texture2D(tN,u*2.4+vec2(.31,-t*.45)).g*.30+texture2D(tN,u*5.+vec2(.7,-t*.9)).b*.12;
x+=(n-.5)*1.1*y*y+.10*sin(t*2.1+vFa)*y;float pf=.60*(1.-y)*(.36+y*1.9)+.045;float f=(pf-abs(x))/pf;
float ll=smoothstep(0.,.42,f+(n-.5)*1.25*(.22+y))*smoothstep(0.,.06,y)*smoothstep(1.02,.62,y+(1.-n)*.3);float cal=clamp(ll*(1.2-y*.95)+(n-.5)*.4,0.,1.);
vec3 c=mix(vec3(.85,.08,.0),vec3(1.,.42,.04),smoothstep(.08,.42,cal));c=mix(c,vec3(1.,.80,.33),smoothstep(.42,.78,cal));c=mix(c,vec3(1.,.96,.82),smoothstep(.8,1.,cal));c=mix(c,vec3(.25,.42,1.),smoothstep(.13,.0,y)*.45);
gl_FragColor=vec4(c*ll*(.30+cal*.9)*K,1.);}`, { tN: { value: c.tRuido } }, { transparent: true, blending: T.AdditiveBlending, depthWrite: false });
        const m = add(new T.Mesh(g, mLl)); m.renderOrder = 4;
        const gp = new T.BufferGeometry(); gp.setAttribute('position', new T.Float32BufferAttribute(pp, 3)); gp.setAttribute('aS', new T.Float32BufferAttribute(ps, 3)); c.geos.push(gp);
        const mp = c.mat(`attribute vec3 aS;uniform float uT;varying float vA;void main(){float k=fract(aS.x*7.31+uT*(.30+aS.x*.35));vec3 p=position;p.y+=k*aS.z*3.2;p.x+=sin(uT*2.3+aS.x*40.)*aS.y*.9*k;p.z+=cos(uT*1.9+aS.x*31.)*aS.y*.9*k;vA=(1.-k)*smoothstep(0.,.1,k);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(30.*(.5+aS.y)/-mv.z,1.,7.);gl_Position=projectionMatrix*mv;}`,
          `varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vec3(1.,.55,.14)*vA*(1.-d*2.)*1.6,1.);}`, {}, { transparent: true, blending: T.AdditiveBlending, depthWrite: false });
        const pts = add(new T.Points(gp, mp)); pts.renderOrder = 4; }

      /* ---------- la erupción: bombas de lava que salen del cráter en parábola ---------- */
      const UE = { value: 0 }, VC = new T.Vector3(I.volcan ? I.volcan[0] : 34, I.volcan ? I.volcan[1] : 118, I.volcan ? I.volcan[2] : -122);
      { const NB = 90, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(NB * 4); for (let i = 0; i < NB; i++) a.set([rnd() * 6.283, .35 + rnd() * .65, rnd(), 2.2 + rnd() * 3.6], i * 4);
        g.setAttribute('aB', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = NB; c.geos.push(g);
        const m = c.mat(`attribute vec4 aB;uniform float uT;uniform float uErup;uniform vec3 uBase;uniform mat4 uCueva;varying vec2 vQ;varying float vK;
void main(){float dur=7.+aB.z*5.;float t=fract(uT/dur+aB.z*7.31);float tt=t*dur;float v=(34.+aB.y*30.);vec3 d=vec3(cos(aB.x)*(.25+.5*aB.z),1.,sin(aB.x)*(.25+.5*aB.z));vec3 p=uBase+d*v*tt+vec3(0.,-4.9*tt*tt,0.);
float t2=max(tt-.85,0.);vec3 p2=uBase+d*v*t2+vec3(0.,-4.9*t2*t2,0.);   /* v44.7 · la estela: el rectángulo va de donde estaba hace un momento a donde está */
vK=step(aB.z,.25+uErup*.75)*(.55+.45*uErup)*smoothstep(0.,.03,t)*(1.-smoothstep(.75,1.,t))*step(uBase.y-95.,p.y);vec4 a=modelViewMatrix*vec4(p,1.),b=modelViewMatrix*vec4(p2,1.);vec2 dir=a.xy-b.xy;dir=dir/max(length(dir),1e-3);
float u=position.x*.5+.5;vec4 mv=mix(b,a,u);float w=aB.w*(1.5-.5*t)*step(.001,vK);mv.xy+=vec2(-dir.y,dir.x)*position.y*w+dir*position.x*w*.8;vQ=vec2(u,position.y);gl_Position=projectionMatrix*mv;}`,
          `varying vec2 vQ;varying float vK;uniform float uExp;void main(){float w=max(0.,1.-abs(vQ.y));float cab=max(0.,1.-length(vec2((vQ.x-.86)*5.,vQ.y)));float est=pow(w,2.4)*pow(vQ.x,2.2)*smoothstep(1.,.9,vQ.x);
gl_FragColor=vec4((vec3(1.,.34,.05)*est*1.5+vec3(1.,.46,.09)*pow(cab,2.)*3.2+vec3(1.,.9,.6)*pow(cab,5.)*2.2)*vK*min(1.2,uExp/.42),1.);}`, { uErup: UE, uBase: { value: VC } }, { transparent: true, blending: T.AdditiveBlending, depthWrite: false });
        const o = add(new T.Mesh(g, m)); o.renderOrder = 5; }
      /* ---------- el volcán humea: un penacho que mira siempre al viajero ---------- */
      { const g = new T.PlaneGeometry(1, 1, 1, 12); c.geos.push(g);
        const m = c.mat(G_V + `varying vec2 vUv;varying vec4 vF;uniform vec3 uBase;uniform float uErup;void main(){vUv=uv;vec3 cl=(uCueva*vec4(cameraPosition,1.)).xyz;vec3 a=normalize(vec3(cl.x-uBase.x,0.,cl.z-uBase.z));vec3 r=vec3(a.z,0.,-a.x);float y=uv.y;
vec3 p=uBase+r*(uv.x-.5)*150.*(.3+y*1.1)*(1.+uErup*.7)+vec3(0.,y*250.*(1.+uErup*.35),0.)+vec3(.9,0.,.35)*y*y*130.;vF=niebla(p,cl);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,
          `uniform sampler2D tN;uniform float uErup;varying vec2 vUv;varying vec4 vF;` + G_F + `
void main(){float y=vUv.y,x=vUv.x-.5;float vt=uT*(1.+uErup*5.);float n1=texture2D(tN,vec2(vUv.x*.9+y*.3,y*1.3-vt*.016)).a,n2=texture2D(tN,vec2(vUv.x*2.3-y*.2,y*3.1-vt*.03)+.37).a;float d=n1*.62+n2*.38;
float forma=smoothstep(.5,.05,abs(x)*(1.+.5*sin(y*9.+uT*.1)));float a=smoothstep(.24-uErup*.08,.56-uErup*.08,d*forma*1.75)*smoothstep(0.,.05,y)*smoothstep(1.,.5,y);
vec3 col=mix(vec3(.022,.018,.026),vec3(.40,.20,.20),smoothstep(.3,.85,n2+x*.9+.2))+vec3(1.3,.42,.10)*smoothstep(.6,.95,n1+x*1.3)*smoothstep(.1,.5,y)*.5+vec3(3.6,.95,.16)*smoothstep(.2,0.,y)*(.6+.4*n1);col=mix(col,col*vec3(.5,.42,.42)+vec3(4.,1.1,.15)*smoothstep(.55,0.,y)*n1*n2*2.6,uErup*.9);col=mix(col,vF.rgb,.22-uErup*.12);gl_FragColor=vec4(cine(col),min(1.,a*1.15));}`,
          { tN: { value: tMu[1] }, uErup: UE, uBase: { value: new T.Vector3(I.volcan ? I.volcan[0] : 34, I.volcan ? I.volcan[1] : 118, I.volcan ? I.volcan[2] : -122) } }, { transparent: true, depthWrite: false, side: T.DoubleSide });
        const o = add(new T.Mesh(g, m)); o.renderOrder = -3; }

      const SF = R.ext.s0;
      /* ---------- vida (v42.4): peces que saltan por encima de la vía, gaviotas, guacamayos que cruzan, mariposas, cangrejos y murciélagos ----------
         Cada especie es una malla instanciada con su geometría propia; las alas, la cola y las patas se mueven en el sombreado (aAla) y aquí
         solo se coloca cada animal. Los que «saltan» se disparan según por dónde va el viajero. */
      const FX = c.fx || {}, tN = c.tRuido, LTv = R.largo, CIEv = !!R.ext.cierra, ixs = s_ => cl(Math.round(s_ / paso), 0, R.N - 1), Lr = R.L;
      const sRel = (a, s_) => { let d = a - s_; if (CIEv) { if (d < -LTv / 2) d += LTv; else if (d > LTv / 2) d -= LTv; } return d; };
      const VIDA_V = G_V + `attribute vec3 color;attribute float aAla;attribute vec4 aFa;uniform float uT2;varying vec3 vE;varying vec3 vCol;varying vec4 vF;
void main(){vec3 lp=position;float w=sin(uT2*aFa.y+aFa.x);if(aFa.w>1.5){float an=abs(w)*1.2*aAla;lp.y+=abs(lp.x)*sin(an);lp.x*=cos(an);}else if(aFa.w<.5)lp.y+=abs(aAla)*(w+.15)*aFa.z;else lp.x+=aAla*w*aFa.z;
vec4 wp=modelMatrix*(instanceMatrix*vec4(lp,1.));vec3 p=(uCueva*wp).xyz;vec3 n=normalize(mat3(uCueva)*mat3(modelMatrix)*mat3(instanceMatrix)*normal);vec3 cam=(uCueva*vec4(cameraPosition,1.)).xyz;
float nl=dot(n,uSol);vE=luzVol(p,.5+.4*n.y)*(.8+.2*n.y)+fuera(p)*${SOLC}*(max(nl,0.)*.85+max(-nl,0.)*.2+.06);
vec3 cc=mix(instanceColor,(aFa.w<.5||aFa.w>1.5)?instanceColor.gbr:instanceColor*.5,color.g)*color.r;vCol=mix(cc,vec3(.8,.42,.04),color.b);vF=niebla(p,cam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
      const VIDA_F = `varying vec3 vE;varying vec3 vCol;varying vec4 vF;` + G_F + `void main(){vec3 col=vCol*vE;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
      const mVida = c.mat(VIDA_V, VIDA_F, { uT2: UG.uT }, { side: T.DoubleSide });
      const GB = () => { const P_ = [], N_ = [], C_ = [], A_ = [], X_ = []; return {
        esfera(rx, ry, rz, cx, cy, cz, colr, ala, nu, nv) { const g = new T.SphereGeometry(1, nu || 10, nv || 7), p = g.attributes.position, b = P_.length / 3; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = x / rx, ny = y / ry, nz = z / rz, l = Math.hypot(nx, ny, nz) || 1; P_.push(cx + x * rx, cy + y * ry, cz + z * rz); N_.push(nx / l, ny / l, nz / l);
            const cc = typeof colr === 'function' ? colr(x, y, z) : colr; C_.push(cc[0], cc[1], cc[2]); A_.push(typeof ala === 'function' ? ala(cx + x * rx, cy + y * ry, cz + z * rz) : (ala || 0)); } const ix = g.index.array; for (let i = 0; i < ix.length; i++) X_.push(b + ix[i]); g.dispose(); },
        cinta(pts, colr, ala, nor) { const b = P_.length / 3; pts.forEach((pr, k) => { pr.forEach((q_, j) => { P_.push(q_[0], q_[1], q_[2]); const n = nor || [0, 1, 0]; N_.push(n[0], n[1], n[2]); const cc = colr(k, j); C_.push(cc[0], cc[1], cc[2]); A_.push(ala(k, j, q_)); }); if (k) { const a = b + (k - 1) * 2; X_.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }); },
        /* lóbulo de ala: un abanico plano de anillos, cada uno con su color (del centro al filo) */
        lobulo(cx, cz, rx, rz, ang, capas, ala) { const b = P_.length / 3, NS = 12, ca = Math.cos(ang), sa = Math.sin(ang), pto = (r, a, cc) => { const u = Math.cos(a) * rx * r, v = Math.sin(a) * rz * r, x = cx + u * ca - v * sa, z = cz + u * sa + v * ca; P_.push(x, 0, z); N_.push(0, 1, 0); C_.push(cc[0], cc[1], cc[2]); A_.push(ala(x)); };
          pto(0, 0, capas[0][1]); for (let k = 1; k < capas.length; k++) for (let j = 0; j < NS; j++) pto(capas[k][0], j / NS * Math.PI * 2, capas[k][1]);
          for (let j = 0; j < NS; j++) { const j2 = (j + 1) % NS; X_.push(b, b + 1 + j, b + 1 + j2); for (let k = 1; k < capas.length - 1; k++) { const a0 = b + 1 + (k - 1) * NS, a1 = a0 + NS; X_.push(a0 + j, a1 + j, a0 + j2, a0 + j2, a1 + j, a1 + j2); } } },
        geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P_, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N_, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C_, 3)); g.setAttribute('aAla', new T.Float32BufferAttribute(A_, 1)); g.setIndex(X_); c.geos.push(g); return g; } }; };
      /* ave (gaviota, guacamayo y murciélago): mira a +z; envergadura 1,3 m a escala 1 */
      const gAve = (() => { const b = GB(); b.esfera(.07, .065, .22, 0, 0, 0, (x, y) => [y > -.2 ? 1 : .8, 0, 0], 0, 10, 7); b.esfera(.052, .05, .06, 0, .03, .22, [1, 0, 0], 0, 8, 6); b.esfera(.016, .016, .05, 0, .018, .295, [1, 0, 1], 0, 6, 4);
        [-1, 1].forEach(sd => { const pts = []; for (let k = 0; k <= 6; k++) { const u = k / 6, x = sd * (.05 + .6 * u), ch = .21 * (1 - .62 * Math.pow(u, 1.5)), z0 = .05 - .12 * u * u, y = .02 + .03 * Math.sin(u * 3.1); pts.push([[x, y, z0 + ch / 2], [x, y - .012, z0 - ch / 2]]); } b.cinta(pts, k => [1, k >= 5 ? 1 : k === 4 ? .55 : 0, 0], k => k / 6); });
        b.cinta([[[-.035, 0, -.18], [.035, 0, -.18]], [[-.085, .0, -.40], [.085, .0, -.40]]], k => [.9, k ? .6 : 0, 0], () => 0); return b.geo(); })();
      /* mariposa (v44.7, a la altura de las de WONDERWALK): cuerpo fino con antenas y, a cada lado, un ala grande arriba y otra pequeña abajo. Cada ala va por
         anillos: centro claro, banda del segundo color, color vivo y filo oscuro. Las alas baten girando sobre el cuerpo (se cierran en V hacia arriba), no subiendo y bajando. */
      const gMar = (() => { const b = GB(), CAP = [[0, [1.7, 0, 0]], [.34, [1.45, 0, 0]], [.58, [1.0, .8, 0]], [.76, [1.15, .1, 0]], [.92, [.95, 0, 0]], [1, [.07, 0, 0]]], al = x => Math.min(1, Math.abs(x) / .03);
        b.esfera(.011, .011, .085, 0, 0, 0, [.1, 0, 0], 0, 6, 4); b.esfera(.014, .014, .02, 0, .002, .085, [.12, 0, 0], 0, 6, 4);
        [-1, 1].forEach(sd => { b.lobulo(sd * .108, .048, .108, .08, sd * .5, CAP, al); b.lobulo(sd * .078, -.062, .074, .06, -sd * .45, CAP, al);
          b.cinta([[[sd * .004, .004, .09], [sd * .008, .004, .09]], [[sd * .03, .03, .15], [sd * .034, .03, .15]]], () => [.08, 0, 0], () => 0); }); return b.geo(); })();
      /* pez: mira a +z, 0,9 m a escala 1; la cola culebrea */
      const gPez = (() => { const b = GB(), col_ = (x, y, z) => [y > .35 ? .42 : y > -.2 ? .95 : 1.25, 0, 0], ala = (x, y, z) => z < 0 ? Math.pow(-z / .42, 2) * .55 : 0; b.esfera(.07, .13, .42, 0, 0, 0, col_, ala, 12, 8);
        b.cinta([[[0, .035, -.36], [0, -.035, -.36]], [[0, .13, -.50], [0, -.13, -.50]], [[0, .21, -.62], [0, -.21, -.62]]], () => [.8, .7, 0], (k, j, q_) => ala(0, 0, q_[2]), [1, 0, 0]);
        b.cinta([[[0, .11, .16], [0, .12, .16]], [[0, .10, -.04], [0, .25, -.10]], [[0, .08, -.22], [0, .10, -.24]]], () => [.7, .7, 0], (k, j, q_) => ala(0, 0, q_[2]), [1, 0, 0]);
        [-1, 1].forEach(sd => b.cinta([[[sd * .06, -.04, .14], [sd * .06, -.06, .10]], [[sd * .17, -.10, .02], [sd * .15, -.12, -.03]]], () => [.8, .7, 0], () => 0)); return b.geo(); })();
      /* cangrejo */
      const gCan = (() => { const b = GB(); b.esfera(.11, .05, .08, 0, 0, 0, (x, y) => [y > 0 ? 1 : .6, 0, 0], 0, 10, 6); [-1, 1].forEach(sd => { b.esfera(.04, .03, .055, sd * .13, .012, .085, [1.1, 0, 0], 0, 6, 4); b.esfera(.012, .012, .012, sd * .04, .06, .06, [.05, 0, 0], 0, 5, 3);
          for (let k = 0; k < 3; k++) { const z = .03 - k * .045; b.cinta([[[sd * .09, .0, z + .012], [sd * .09, .0, z - .012]], [[sd * .17, .03, z + .01], [sd * .17, .03, z - .01]], [[sd * .22, -.05, z + .006], [sd * .22, -.05, z - .006]]], () => [.8, 0, 0], k2 => k2 === 1 ? (k % 2 ? 1 : -1) : 0); } }); return b.geo(); })();
      const vivos = [], especie = (geo, n) => { const im = new T.InstancedMesh(geo, mVida, n), fa = new Float32Array(n * 4); geo.setAttribute('aFa', new T.InstancedBufferAttribute(fa, 4)); m4.makeScale(0, 0, 0); for (let i = 0; i < n; i++) { im.setMatrixAt(i, m4); im.setColorAt(i, col.setRGB(1, 1, 1)); } im.frustumCulled = false; W.add(im); vivos.push(im); let k = 0;
        return { im, nuevo(colr, f) { const i = Math.min(k++, n - 1); im.setColorAt(i, col.setRGB(colr[0], colr[1], colr[2])); fa.set(f, i * 4); return i; }, pinta(i, colr, f) { im.setColorAt(i, col.setRGB(colr[0], colr[1], colr[2])); im.instanceColor.needsUpdate = true; fa.set(f, i * 4); geo.attributes.aFa.needsUpdate = true; }, cierra() { im.count = Math.max(1, k); } }; };
      const eAve = especie(gAve, 96), eMar = especie(gMar, 28), ePez = especie(gPez, 72), eCan = especie(gCan, 24);
      const bx = new T.Vector3(), by = new T.Vector3(), bz = new T.Vector3(), UP = new T.Vector3(0, 1, 0), pA = new T.Vector3(), pB = new T.Vector3(), pD = new T.Vector3();
      const pon = (e, k, p, d, esc, ala) => { bz.copy(d).normalize(); bx.crossVectors(UP, bz); if (bx.lengthSq() < 1e-4) bx.set(1, 0, 0); bx.normalize(); by.crossVectors(bz, bx); if (ala) { bx.applyAxisAngle(bz, ala); by.applyAxisAngle(bz, ala); } m4.makeBasis(bx, by, bz); m4.scale(v2.setScalar(esc)); m4.setPosition(p); e.im.setMatrixAt(k, m4); e.sucio = 1; };
      const quita1 = (e, k) => { m4.makeScale(0, 0, 0); e.im.setMatrixAt(k, m4); e.sucio = 1; };
      /* salpicaduras y vapor: nubes blancas que suben y caen */
      let SALP = () => {};
      { const NS = 56, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const aC = new Float32Array(NS * 4), aK = new Float32Array(NS * 4).fill(-99); g.setAttribute('aC', new T.InstancedBufferAttribute(aC, 4)); g.setAttribute('aK', new T.InstancedBufferAttribute(aK, 4)); g.instanceCount = NS; c.geos.push(g);
        const m = c.mat(G_V + `attribute vec4 aC;attribute vec4 aK;uniform float uT2;varying vec2 vQ;varying float vL;varying float vS;varying vec4 vF;void main(){float l=(uT2-aK.x)/aK.y;vL=l;vS=aK.z;vec3 p=aC.xyz+vec3(0.,(l*1.6-l*l*1.25)*aC.w*aK.w,0.);vec4 mv=modelViewMatrix*vec4(p,1.);float sz=aC.w*(.3+.7*sqrt(clamp(l,0.,1.)));if(l<0.||l>1.)sz=0.;mv.xy+=position.xy*sz*vec2(1.,1.5);vQ=position.xy;vF=niebla((uCueva*modelMatrix*vec4(p,1.)).xyz,(uCueva*vec4(cameraPosition,1.)).xyz);gl_Position=projectionMatrix*mv;}`,
          `uniform sampler2D tN;varying vec2 vQ;varying float vL;varying float vS;varying vec4 vF;` + G_F + `void main(){float d=length(vQ);float n=texture2D(tN,vQ*.42+vec2(vS*3.1,vS*7.7-vL*.35)).r,n2=texture2D(tN,vQ*1.3+vec2(vS*5.,-vL*.8)).g;float b=(1.-d)*1.35+(n*.65+n2*.35-.5)*1.5;
float a=smoothstep(.22,.6,b)*(1.-vL)*(1.-vL)*.9*smoothstep(0.,.05,vL);vec3 col=vec3(1.75,1.9,2.0)*(.45+.55*n2);col=mix(col,vF.rgb,vF.a*.5);gl_FragColor=vec4(cine(col),a);}`, { uT2: UG.uT, tN: { value: tN } }, { transparent: true, depthWrite: false });
        const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 4; W.add(o); vivos.push(o); let ns = 0;
        SALP = (p, tam, dur, sube) => { const k = ns = (ns + 1) % NS; aC.set([p.x, p.y, p.z, tam], k * 4); aK.set([UG.uT.value, dur, Math.random(), sube === undefined ? 1 : sube], k * 4); g.attributes.aC.needsUpdate = true; g.attributes.aK.needsUpdate = true; }; }
      /* v52 · GOTAS de agua de verdad: puntos pequeños y brillantes con tiro parabólico (chorro central, corona abierta y rocío fino) que caen al mar; sustituyen a las nubes blancas que parecían humo */
      let GOTAS = () => {}, GUPD = () => {};
      { const ND = 320, dp = new Float32Array(ND * 3), dv = new Float32Array(ND * 3), dk = new Float32Array(ND * 2), dr = new Float32Array(ND), g = new T.BufferGeometry(); for (let i = 0; i < ND; i++) dp[i * 3 + 1] = -999; g.setAttribute('position', new T.BufferAttribute(dp, 3)); g.setAttribute('aK', new T.BufferAttribute(dk, 2)); c.geos.push(g);
        const m = c.mat(G_V + `attribute vec2 aK;uniform float uAlto;varying vec2 vK;varying vec4 vF;void main(){vK=aK;vec4 mv=viewMatrix*modelMatrix*vec4(position,1.);float d=-mv.z;gl_PointSize=aK.x>0.?clamp(aK.y*uAlto*.9/max(d,.4),1.5,uAlto*.05):0.;vF=niebla((uCueva*modelMatrix*vec4(position,1.)).xyz,(uCueva*vec4(cameraPosition,1.)).xyz);gl_Position=projectionMatrix*mv;}`,
          `varying vec2 vK;varying vec4 vF;` + G_F + `void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;if(d>1.||vK.x<=0.)discard;float a=smoothstep(1.,.35,d)*min(1.,vK.x*3.)*.9;vec3 col=vec3(1.5,1.72,1.9)*(.6+.8*(1.-d));col=mix(col,vF.rgb,vF.a*.5);gl_FragColor=vec4(cine(col)*a,a);}`, { uAlto: UALTO }, { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
        const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; W.add(o); vivos.push(o); let nd = 0;
        GOTAS = (p, k) => { const n = Math.min(200, Math.round(46 + 40 * k)); for (let j = 0; j < n; j++) { const i = nd = (nd + 1) % ND, a = Math.random() * 6.2832, tipo = j % 5, sh = tipo === 0 ? Math.random() * .9 : tipo < 3 ? (1.2 + Math.random() * 2.2) : (2.8 + Math.random() * 3.4), vy = tipo === 0 ? 6.5 + Math.random() * 5 : tipo < 3 ? 4 + Math.random() * 5 : 1.6 + Math.random() * 3;
            dp[i * 3] = p.x + Math.cos(a) * .3 * k; dp[i * 3 + 1] = p.y + .1; dp[i * 3 + 2] = p.z + Math.sin(a) * .3 * k; dv[i * 3] = Math.cos(a) * sh * Math.min(k, 1.8); dv[i * 3 + 1] = vy * Math.min(k, 1.7) ** .6; dv[i * 3 + 2] = Math.sin(a) * sh * Math.min(k, 1.8); dk[i * 2] = 1; dk[i * 2 + 1] = (.05 + Math.random() * .11) * Math.min(k, 1.8) ** .5; dr[i] = 1 / (1.1 + Math.random() * .9); } };
        GUPD = dt => { let vivo = 0; for (let i = 0; i < ND; i++) { if (dk[i * 2] <= 0) continue; vivo = 1; dv[i * 3 + 1] -= 9.8 * dt; dp[i * 3] += dv[i * 3] * dt; dp[i * 3 + 1] += dv[i * 3 + 1] * dt; dp[i * 3 + 2] += dv[i * 3 + 2] * dt; dk[i * 2] -= dt * dr[i] * .55; if (dp[i * 3 + 1] < MAR - .05 && dv[i * 3 + 1] < 0) dk[i * 2] = 0; if (dk[i * 2] <= 0) dp[i * 3 + 1] = -999; }
          if (vivo) { g.attributes.position.needsUpdate = true; g.attributes.aK.needsUpdate = true; } }; }
      const chof = (p, k, gotas) => { if (gotas) { GOTAS(p, k); const kp = Math.min(k, 1.6); for (let j = 0; j < 3; j++) { pA.copy(p); pA.x += rr(-.3, .3) * kp; pA.z += rr(-.3, .3) * kp; SALP(pA, (.45 + j * .3) * kp, .6 + j * .12, .25 + j * .1); } } else for (let j = 0; j < 3; j++) { pA.copy(p); pA.x += rr(-.3, .3) * k; pA.z += rr(-.3, .3) * k; SALP(pA, (.9 + j * .5) * k, .55 + j * .18, 1.1 + j * .5); } const sn = FX.sn && FX.sn(); if (sn && sn.toca && sn.toca('chof', { p: [p.x, p.y, p.z], vol: .8 * Math.min(1.6, k), ref: 6, rev: 0, rate: .85 + Math.random() * .3 })) return;   /* v43.1 · chapuzón grabado (si aún no ha cargado, el sintético) */
        if (sn) { sn.golpe({ p: [p.x, p.y, p.z], vol: .55 * Math.min(2, k), f: 2400, f2: 700, dur: .32, ref: 5, rev: 0 }); sn.golpe({ p: [p.x, p.y, p.z], vol: .5 * Math.min(2, k), f: 420, f2: 160, dur: .22, ref: 5, tipo: 'lowpass', rev: 0 }); } };
      window.ORVULKAN_CHOF = (p, k) => chof(p, k, 1);   /* v52.41 · chapuzón pequeño con gotas (humuhumu) */
      window.ORVULKAN_SPLASH = (p, k) => { chof(p, k, 1); chof(p, k * .6, 0); const sn = FX.sn && FX.sn(); if (sn && sn.toca) { sn.toca('chof', { p: [p.x, p.y, p.z], vol: 1.5, ref: 14, rev: .1, rate: .55 }); sn.toca('chof', { p: [p.x, p.y, p.z], vol: 1.1, ref: 14, rev: 0, rate: .75, en: .12 }); } };   /* v52.36 · chapuzón grande (ballena) */
      /* tramos de agua: el puente de la laguna y el pantalán del mar */
      const aguas = []; { let a = -1; for (let i = 0; i <= R.N; i++) { const z6 = i < R.N && R.zona[i] === 6; if (z6 && a < 0) a = i; if (!z6 && a >= 0) { aguas.push([a * paso, i * paso]); a = -1; } } }
      /* v52 · pilotes, cabezales, riostras y largueros bajo el pantalán (antes las traviesas flotaban sobre el agua sin soporte): una pareja de postes cada 4 m hasta el fondo, el cabezal que sostiene las traviesas y el larguero de cada lado */
      if (aguas[1] && I.fin && I.fin.postes && I.fin.postes.length) { const mPil = c.atrezo(c.tMad, { tinte: [.52, .41, .32], rep: 1 }), AP = c.Acum(), M = new T.Matrix4(), M2 = new T.Matrix4(), Tm = new T.Matrix4(), ux = new T.Vector3(0, 1, 0), bx = new T.Vector3(), bz = new T.Vector3(), Rz = new T.Matrix4();
        const loc = (x, y, z, rz) => { Tm.makeTranslation(x, y, z); M2.multiplyMatrices(M, Tm); if (rz) { Rz.makeRotationZ(rz); M2.multiply(Rz); } return M2; };
        I.fin.postes.forEach(pt => { const i = cl((R.ext.n1 || 0) + pt.i, 0, R.N - 1), p = R.P[i], f = R.F[i];   /* pt.i cuenta desde el principio del tramo final (ruta_fin): en la ruta unida se suma donde empieza */ bz.set(f.x, 0, f.z).normalize(); bx.crossVectors(ux, bz).normalize(); M.makeBasis(bx, ux, bz); M.setPosition(p.x, 0, p.z); const ty = p.y - .27, H = ty - pt.y, dy = Math.min(2.4, H * .4), th = Math.atan2(1.9, dy);
          [-.95, .95].forEach(x => { AP.cajaM(.26, H, .26, loc(x, (ty + pt.y) / 2, 0), 1); AP.cajaM(.2, .3, 4.2, loc(x, ty - .14, 2), 1); });
          AP.cajaM(2.5, .22, .3, loc(0, ty - .11, 0), 1); if (H > 3.2) [-1, 1].forEach(sg => AP.cajaM(.1, Math.hypot(1.9, dy), .1, loc(0, ty - .6 - dy / 2, 0, sg * th), 1)); });
        add(AP.malla(mPil), [aguas[1][0] - 60, aguas[1][1] + 60]); }
      const PCOL = [[.30, .42, .62], [.72, .50, .10], [.80, .26, .08], [.16, .52, .50], [.50, .54, .60]], peces = [], pez = (s_, sd, tam, yA, alto, lat, ret, colr) => { peces.push({ k: ePez.nuevo(colr || PCOL[Math.floor(rnd() * 5)], [rnd() * 6, 24, .5, 1]), s: s_, sd, tam, yA, alto, lat, av: rr(.4, 3), ret: ret || 0, dur: 1.15 + tam * .22, t0: -1, hecho: 0 }); };
      /* v44.7 · los peces saltan solo de vez en cuando y nunca más de dos a la vez: cada uno por su lado, con su altura, su largo de salto y su tamaño
         (el de lejos se ve más pequeño), siempre de cabeza hacia donde va */
      const pareja = (s_, yA, dos) => { const sd = rnd() < .5 ? 1 : -1; pez(s_, sd, rr(.95, 1.3), yA, rr(2.6, 3.1), rr(4.6, 5.4), 0); if (dos) pez(s_ + rr(2.5, 4), -sd, rr(.55, .8), yA, rr(3.2, 3.9), rr(6.8, 8.2), rr(.35, .6)); };
      if (aguas[0]) { const [a, b] = aguas[0], yA = I.laguna.y - .5; pareja(a + (b - a) * .3, yA, false); pareja(a + (b - a) * .72, yA, true); }
      if (aguas[1]) { const [a, b] = aguas[1]; [.1, .3, .74, .92].forEach((f, k) => pareja(a + (b - a) * f, MAR, k % 2 === 1)); pez(a + (b - a) * .56, 1, 5.8, MAR, 2.9, 3.6, 0, [.12, .24, .60]); peces[peces.length - 1].fr = 1; peces[peces.length - 1].dur = 1.75; }   /* v52 · el tiburón es grande (5 m), sale de frente a 3,7 m del eje y salta hacia el coche: aterriza junto a la vía justo cuando pasas */   /* v50.5 · el tiburón sale de frente en diagonal (viene de delante y de lejos y pasa rozando a 3,5 m): el susto del pantalán, sin cruzar el gálibo */
      /* v46.5 · el pez grande del pantalán es un tiburón articulado (el mismo modelo que ya usa otro viaje, CC BY 4.0: ver CREDITOS.md); si no carga, sigue el pez de antes */
      const mLk = new T.Matrix4(); let TIB = null; if (peces.length) { const pg = peces[peces.length - 1]; if (pg.tam > 3) c.glb('../cybertrip/modelos/tiburon.glb').then(g => { const G = new T.Group(), caja = new T.Box3().setFromObject(g.scene), tm = caja.getSize(new T.Vector3()), ce = caja.getCenter(new T.Vector3()); g.scene.position.sub(ce); const pv = new T.Group(); pv.rotation.y = 0;   /* v52 · el modelo ya mira a +Z (con el giro de 90° de antes salía de lado) */ pv.add(g.scene); g.scene.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; c.geos.push(o.geometry); c.mats.push(o.material); if (o.material.map) c.texs.push(o.material.map); });
          G.add(pv); G.scale.setScalar(pg.tam * .95 / Math.max(tm.x, tm.y, tm.z)); G.visible = false; W.add(G); const mx = new T.AnimationMixer(g.scene); if (g.animations[0]) mx.clipAction(g.animations[0]).play(); pg.tib = 1; TIB = { G, mx }; }).catch(e => console.warn('VULKAN · tiburón', e)); }
      /* gaviotas: dan vueltas sobre la playa, la laguna y el pantalán */
      const gav = [], gaviota = (cx, cy, cz, r, w) => { gav.push({ k: eAve.nuevo([.78, .78, .80], [rnd() * 6, 5.5, .2, 0]), c: new T.Vector3(cx, cy, cz), r, w, f: rnd() * 6.28, s: sDe(cx, cz), on: 0 }); };
      for (let j = 0; j < 7; j++) gaviota(EP.x + rr(-30, 30), EP.y + rr(8, 17), EP.z + rr(-10, 40), rr(10, 26), rr(.25, .5) * (j % 2 ? 1 : -1));
      if (aguas[1]) for (let j = 0; j < 12; j++) { const p = R.P[ixs(aguas[1][0] + (j + .5) / 12 * (aguas[1][1] - aguas[1][0]))]; gaviota(p.x + rr(-14, 14), p.y + rr(4.5, 11), p.z + rr(-6, 22), rr(7, 20), rr(.3, .6) * (j % 2 ? 1 : -1)); }
      for (let j = 0; j < 4; j++) gaviota(I.laguna.c[0] + rr(-10, 25), I.laguna.y + rr(7, 14), I.laguna.c[1] + rr(-10, 10), rr(9, 20), rr(.3, .5) * (j % 2 ? 1 : -1));
      /* guacamayos: cruzan en diagonal por delante y por encima, de un lado a otro de la selva */
      const loros = [], LCOL = [[.85, .06, .04], [.05, .20, .85], [.08, .62, .08], [.85, .58, .04]], S1v = R.ext.s1 || 0;
      /* v43.1 · menos guacamayos y cada vez de otra manera (antes, 15 cruces iguales): tp 0 = una pareja cruza por delante; 1 = te acompañan volando al lado unos segundos y se van hacia arriba; 2 = bandada lejana y alta */
      [[118, 0, 2, -1], [292, 1, 2, 1]].concat(S1v ? [[S1v + 100, 2, 4, -1], [S1v + 300, 1, 1, -1]] : []).forEach(([s_, tp, n, sd], q_) => { if (R.zona[ixs(s_)] !== 5) return;
        for (let j = 0; j < n; j++) loros.push({ k: eAve.nuevo(LCOL[(q_ + j) % 4], [rnd() * 6, tp === 2 ? 9 : 13, .34, 0]), s: s_, sd, tp, dur: [1.7, 6.2, 5.2][tp], ret: j * (tp === 2 ? .35 : .16), dl: j * 1.1 - .5, dy: j * .45, t0: -1, hecho: 0 }); });
      /* mariposas: revolotean junto a la vía en la selva */
      const libM = []; for (let k = 27; k >= 0; k--) libM.push(k);
      const marip = [], MCOL = [[1.15, .38, .04], [.10, .42, 1.15], [1.15, .95, .10], [1.05, .14, .58], [.16, .92, .78], [.62, .22, 1.1], [1.1, 1.05, .98], [.25, 1.0, .2]];
      const mar1 = (s_, pr) => { const i = ixs(s_); if (R.zona[i] !== 5) return; const sd = rnd() < .5 ? -1 : 1, b = R.P[i].clone().addScaledVector(Lr[i], sd * rr(2.6, 5.5)); b.y += rr(.7, 1.7); marip.push({ k: -1, col: MCOL[marip.length % 8], fa: [rnd() * 6, 11 + rnd() * 5, .17, 2], b, s: s_, f: rnd() * 6.28, e: rr(1.0, 1.5), on: 0 }); if (pr && rnd() < .2) { const b2 = b.clone(); b2.x += rr(-1, 1); b2.z += rr(-1, 1); b2.y += rr(-.3, .5); marip.push({ k: -1, col: MCOL[(marip.length + 3) % 8], fa: [rnd() * 6, 11 + rnd() * 5, .17, 2], b: b2, s: s_, f: rnd() * 6.28, e: rr(.9, 1.3), on: 0 }); } };
      /* v52.16 · «demasiadas mariposas»: antes eran 132 (una cada 3 m); ahora una cada 16 m a trechos (con huecos), solo alguna pareja, y más lejos de la vía */
      for (let s0 = 40; s0 < 400; s0 += 16) if (rnd() < .7) mar1(s0 + rr(0, 16), 1);
      if (S1v) for (let s0 = S1v + 20; s0 < (aguas[1] ? aguas[1][0] : LTv) - 25; s0 += 24) if (rnd() < .55) mar1(s0 + rr(0, 24), 0);
      /* cangrejos: en la arena, se apartan de lado al pasar */
      const cang = [];   /* v52.16 · los cangrejos buenos viven en onride-vulkan-fauna.js (fauna.glb); los de instancias de antes se quitaron */
      /* murciélagos: salen en desbandada por la galería de entrada, de cara y por encima */
      const murc = [], sMur = SF + 14; for (let j = 0; j < 18; j++) murc.push({ k: eAve.nuevo([.15, .115, .11], [rnd() * 6, 19 + rnd() * 5, .5, 0]), ret: rr(0, 1.3), ox: rr(-1.25, 1.25), oy: rr(2.0, 2.9), f: rnd() * 6.28, e: rr(.55, .8) });
      let tMur = -1, murHecho = 0;
      /* las tallas de la explanada escupen fuego al pasar, y las bombas de lava de la erupción caen al mar junto al pantalán */
      const soplos = []; I.tikis.forEach(o => { const s_ = sDe(o[0], o[2]); if (s_ > I.sBoca - 42 && s_ < I.sBoca) soplos.push({ s: s_ - 15, p: new T.Vector3(o[0], o[1] + o[4] * .74, o[2]), e: o[4] / 4, hecho: 0 }); });
      const bombas = []; if (aguas[1]) { const [a, b] = aguas[1]; for (let s_ = a + 26, k = 0; s_ < b - 6; s_ += rr(21, 30), k++) { const i = ixs(s_), sd = k % 2 ? 1 : -1, q_ = R.P[i].clone().addScaledVector(Lr[i], sd * rr(8, 15)); q_.y = MAR; bombas.push({ s: s_ - 26, p: q_, t0: -1, hecho: 0, imp: 0, tf: 0 }); } }
      [eAve, ePez, eCan].forEach(e => e.cierra());   /* v47.7 · solo se dibujan los huecos que se usan */
      const reinicia = () => { peces.concat(loros, soplos, bombas).forEach(a => { a.hecho = 0; a.t0 = -1; a.imp = 0; }); murHecho = 0; tMur = -1; if (TIB) TIB.G.visible = false; };
      function vida(st, dt, t, quieto) { const sn = FX.sn && FX.sn(), vel = st.v || 8; GUPD(dt);
        /* v52.36 · crepitar de la hoguera de la playa = el audio de fogata de Josep (amb-antorchas), colocado en la hoguera; en la estación suena el mismo desde la música */
        if (HOG && sn && sn.capa && !quieto) { const cp = R.P[ixs(st.s)], dh = Math.hypot(cp.x - HOG.p[0], cp.z - HOG.p[2]), kh = dh < 90 ? Math.max(0, 1 - dh / 90) : 0;
          if (!HOGc && sn.buf && sn.buf('antor')) { HOGp = sn.pan(6, .9); sn.pon(HOGp, HOG.p[0], HOG.p[1], HOG.p[2]); HOGc = sn.capa(sn.buf('antor'), 'allpass', 1000, .5, HOGp, .1); }
          if (HOGc) sn.vol(HOGc, kh * .9, .25); }
        /* peces */
        for (let n = 0; n < peces.length; n++) { const a = peces[n], d = sRel(a.s, st.s); if (a.hecho && (d > 50 || d < -200) && a.t0 < 0) a.hecho = 0;
          if (!a.hecho && !quieto && d < (a.fr ? 14 : a.tam > 3 ? 14 + vel * 1.5 : 5.5 + vel * .8) && d > -3) { a.hecho = 1; if (peces.reduce((c_, o) => c_ + (o.t0 >= 0 ? 1 : 0), 0) < 2) { a.t0 = t + a.ret; a.sal = 0; } }
          if (a.t0 < 0 || t < a.t0) continue; const u = (t - a.t0) / a.dur, i = ixs(a.fr ? st.s + 18 - 14 * u : a.s), b = R.P[i], H = b.y + a.alto - a.yA;   /* el tiburón va anclado al coche: desde 18 m delante hasta 4 m, siempre de cara a ti */
          if (a.fr) pA.copy(b).addScaledVector(Lr[i], a.sd * (3.5 - .8 * u)); else pA.copy(b).addScaledVector(Lr[i], a.sd * a.lat * (2 * u - 1)).addScaledVector(R.F[i], u * a.av); pA.y = a.yA + H * 4 * u * (1 - u);
          if (!a.sal) { a.sal = 1; pB.copy(pA); pB.y = a.yA + .1; chof(pB, a.tam, 1); }
          if (u >= 1) { pB.copy(pA); pB.y = a.yA + .1; chof(pB, a.tam * 1.2, 1); quita1(ePez, a.k); if (a.tib && TIB) TIB.G.visible = false; a.t0 = -1; continue; }
          if (a.fr) { const cp = R.P[ixs(st.s)]; pD.set(cp.x - pA.x, 0, cp.z - pA.z).normalize().multiplyScalar(7); }   /* de cara al coche */ else pD.copy(Lr[i]).multiplyScalar(a.sd * a.lat * 2).addScaledVector(R.F[i], a.av); pD.y = H * 4 * (1 - 2 * u); if (a.tib && TIB) { quita1(ePez, a.k); TIB.G.visible = true; TIB.G.position.copy(pA); pB.copy(pA).add(pD); mLk.lookAt(pB, pA, UP); TIB.G.quaternion.setFromRotationMatrix(mLk);   /* v52 · orientación en el espacio del mundo del viaje (lookAt usaba el mundo de la escena y torcía el rumbo) */ TIB.mx.update(dt * 1.8); } else pon(ePez, a.k, pA, pD, a.tam, a.sd * .5 * (1 - u)); }
        /* gaviotas */
        for (let n = 0; n < gav.length; n++) { const a = gav[n], on = Math.abs(sRel(a.s, st.s)) < 190 && (st.s < SF || st.s > S1v); if (!on) { if (a.on) { quita1(eAve, a.k); a.on = 0; } continue; } a.on = 1; const an = a.f + t * a.w; pA.set(a.c.x + Math.cos(an) * a.r, a.c.y + Math.sin(an * 2 + a.f) * 1.2, a.c.z + Math.sin(an) * a.r); pD.set(-Math.sin(an) * a.w, 0, Math.cos(an) * a.w); pon(eAve, a.k, pA, pD, 1.15, (a.w > 0 ? -1 : 1) * .38); }
        /* guacamayos */
        for (let n = 0; n < loros.length; n++) { const a = loros[n], d = sRel(a.s, st.s); if (a.hecho && (d > 60 || d < -200) && a.t0 < 0) a.hecho = 0;
          if (!a.hecho && !quieto && d < (a.tp === 1 ? 4 : a.tp === 2 ? 45 : 15 + vel * .55) && d > 0) { a.hecho = 1; a.t0 = t + a.ret; if (sn && !a.ret && sn.toca && sn.toca('loros', { p: a.tp === 2 ? [R.P[ixs(a.s + 18)].x, R.P[ixs(a.s + 18)].y + 16, R.P[ixs(a.s + 18)].z] : [R.P[ixs(a.s + 6)].x + Lr[ixs(a.s + 6)].x * a.sd * 4, R.P[ixs(a.s + 6)].y + 3, R.P[ixs(a.s + 6)].z + Lr[ixs(a.s + 6)].z * a.sd * 4], vol: a.tp === 2 ? 1.2 : 1.0, ref: a.tp === 2 ? 18 : 7, rev: 0 })) { /* v43.1 · guacamayos grabados */ }
            else if (sn && !a.ret && a.tp !== 2) { const p = R.P[ixs(a.s)]; [0, .2, .46].forEach((en, j) => setTimeout(() => { const s2 = FX.sn && FX.sn(); if (s2) s2.tono({ p: [p.x + a.sd * 5, p.y + 4, p.z], f: 1500 + j * 260, f2: 2500 - j * 200, dur: .2, vol: .45, ref: 8, rev: 0 }); }, en * 1000)); } }
          if (a.t0 < 0 || t < a.t0) continue; const u = (t - a.t0) / a.dur; if (u >= 1) { quita1(eAve, a.k); a.t0 = -1; continue; }
          if (a.tp === 1) { const va = u < .82 ? 0 : (u - .82) / .18, sf = cl((st.s - 5 + 12 * Math.min(1, u * 2.4) + a.dl * 1.3 + va * va * 9) / paso, 0, R.N - 1.001), i0 = Math.floor(sf), wf = sf - i0, i1 = i0 + 1;
            /* v52.26 · el guacamayo que te acompaña se colocaba en la muestra de ruta más cercana (saltos de un metro y parpadeo): ahora se interpola entre muestras */
            pA.copy(R.P[i0]).lerp(R.P[i1], wf); v2.copy(Lr[i0]).lerp(Lr[i1], wf); pA.addScaledVector(v2, a.sd * (3.3 + a.dl * .7 + va * va * 7)); pA.y += .75 + a.dy * .8 + Math.sin(u * 11 + a.k) * .16 + va * va * 6;
            pD.copy(R.F[i0]).lerp(R.F[i1], wf).addScaledVector(v2, a.sd * va * .8); pD.y += va * .7 + Math.cos(u * 11 + a.k) * .05; pon(eAve, a.k, pA, pD, 1.3, a.sd * (.12 * Math.sin(u * 5) - va * .5)); continue; }
          if (a.tp === 2) { const i0 = ixs(a.s + 30), i1 = ixs(a.s + 5); pA.copy(R.P[i0]).addScaledVector(Lr[i0], a.sd * (38 + a.dl * 2)); pA.y += 15 + a.dy * 1.5; pB.copy(R.P[i1]).addScaledVector(Lr[i1], -a.sd * (34 + a.dl * 2)); pB.y += 19 + a.dy * 1.5; pD.copy(pB).sub(pA); pA.addScaledVector(pD, u); pA.y += Math.sin(u * 9 + a.k) * .4; pon(eAve, a.k, pA, pD, 1.7, 0); continue; }
          const i0 = ixs(a.s + 13), i1 = ixs(a.s - 7); pA.copy(R.P[i0]).addScaledVector(Lr[i0], a.sd * (9 + a.dl)); pA.y += 4.6 + a.dy; pB.copy(R.P[i1]).addScaledVector(Lr[i1], -a.sd * (7.5 + a.dl)); pB.y += 3.1 + a.dy; pD.copy(pB).sub(pA); pA.addScaledVector(pD, u); pA.y -= Math.sin(u * Math.PI) * 1.1 - Math.sin(u * 14 + a.k) * .12; pon(eAve, a.k, pA, pD, 1.45, a.sd * .25 * Math.sin(u * 6)); }
        /* mariposas */
        for (let n = 0; n < marip.length; n++) { const a = marip[n], d = sRel(a.s, st.s), on = d > -8 && d < 70; if (!on) { if (a.on) { quita1(eMar, a.k); libM.push(a.k); a.k = -1; a.on = 0; } continue; } if (!a.on) { if (!libM.length) continue; a.k = libM.pop(); eMar.pinta(a.k, a.col, a.fa); a.on = 1; }   /* v47.7 · las mariposas comparten 28 huecos: solo existen las que tienes cerca */ const f = a.f; pA.set(a.b.x + Math.sin(t * .9 + f) * .45, a.b.y + Math.sin(t * 1.7 + f * 2) * .3 + Math.abs(Math.sin(t * 3.1 + f)) * .14, a.b.z + Math.cos(t * .7 + f) * .45); pD.set(Math.cos(t * .9 + f) * .9, Math.cos(t * 1.7 + f * 2) * .25 + .25, -Math.sin(t * .7 + f) * .7); pon(eMar, a.k, pA, pD, a.e, Math.sin(t * 2.3 + f) * .25); }   /* revolotean: vaivén, botecitos y el morro algo levantado */
        /* cangrejos */
        for (let n = 0; n < cang.length; n++) { const a = cang[n], d = sRel(a.s, st.s), on = d > -12 && d < 60; if (!on) { if (a.on) { quita1(eCan, a.k); a.on = 0; } continue; } a.on = 1; const hu = 1 - cl((d - 2) / 9, 0, 1), lat = a.lat + hu * hu * 1.7 + Math.sin(t * .5 + a.k) * .12; pA.copy(R.P[a.i]).addScaledVector(Lr[a.i], a.sd * lat); pA.y -= .62; pon(eCan, a.k, pA, R.F[a.i], a.e, 0); }
        /* murciélagos */
        { const d = sRel(sMur, st.s); if (murHecho && d > 60) { murHecho = 0; tMur = -1; } if (!murHecho && !quieto && d < 0 && d > -6) { murHecho = 1; tMur = t; if (sn && sn.toca) { const p = R.P[ixs(sMur + 14)]; sn.toca('murc', { p: [p.x, p.y + 2.2, p.z], vol: 1.5, ref: 8, rev: .6 }); } if (sn) for (let j = 0; j < 9; j++) { const p = R.P[ixs(sMur + 30 - j * 3)]; sn.tono({ p: [p.x, p.y + 2.4, p.z], f: 5200 + rnd() * 2500, f2: 7600, dur: .07, vol: .22, en: 0, ref: 4 }); } if (FX.mevi && FX.mevi()) FX.mevi().gesto('sorpresa'); }
          if (tMur >= 0) { let vivo = 0; for (let n = 0; n < murc.length; n++) { const a = murc[n], u = (t - tMur - a.ret) / 1.9; if (u < 0) { vivo = 1; continue; } if (u >= 1) { quita1(eAve, a.k); continue; } vivo = 1; const i = ixs(sMur + 52 - u * 62); pA.copy(R.P[i]).addScaledVector(Lr[i], a.ox + Math.sin(t * 5 + a.f) * .25); pA.y += a.oy + Math.sin(t * 7 + a.f) * .18; pD.copy(R.F[i]).negate(); pon(eAve, a.k, pA, pD, a.e, Math.sin(t * 4 + a.f) * .4); } if (!vivo) tMur = -1; } }
        /* soplos de fuego de las tallas */
        if (FX.FGO) for (let n = 0; n < soplos.length; n++) { const a = soplos[n], d = sRel(a.s, st.s); if (a.hecho && d > 40) a.hecho = 0; if (a.hecho || quieto || d > 0 || d < -8) continue; a.hecho = 1; for (let j = 0; j < 6; j++) { pA.copy(a.p); pA.y += j * .55 * a.e; pA.x += rr(-.15, .15); pA.z += rr(-.15, .15); FX.FGO(pA, (1.5 + j * .42) * a.e, .55 + j * .1, 1.5, 0); } if (sn) { sn.golpe({ p: [a.p.x, a.p.y, a.p.z], vol: 1.1, f: 300, f2: 900, dur: .9, ref: 7, tipo: 'lowpass', rev: 0 }); sn.golpe({ p: [a.p.x, a.p.y, a.p.z], vol: .5, f: 1800, f2: 500, dur: .7, ref: 7, rev: 0 }); if (sn.toca) sn.toca('vapor', { p: [a.p.x, a.p.y, a.p.z], vol: .9, ref: 8, rev: 0, rate: .85 }); } }
        /* bombas de lava al mar */
        if (FX.FGO) for (let n = 0; n < bombas.length; n++) { const a = bombas[n], d = sRel(a.s, st.s); if (a.hecho && d > 40 && a.t0 < 0) { a.hecho = 0; a.imp = 0; } if (!a.hecho && !quieto && d < 0 && d > -8) { a.hecho = 1; a.t0 = t; a.imp = 0; a.tf = 0; }
          if (a.t0 < 0) continue; const u = (t - a.t0) / .9; if (u < 1) { if ((a.tf -= dt) <= 0) { a.tf = .04; pA.set(a.p.x + (VC.x - a.p.x) * .09 * (1 - u), a.p.y + 46 * (1 - u) * (1 - u * .35), a.p.z + (VC.z - a.p.z) * .09 * (1 - u)); FX.FGO(pA, 3.0, .22, .05, 0);   /* v52 · bola de fuego redonda con cola corta (antes una cola larga de sprites que crecían y daban un cono de punta aguda) */ } }
          else if (!a.imp) { a.imp = 1; a.t0 = -1; GOTAS(a.p, 3.2); for (let j = 0; j < 3; j++) { pA.copy(a.p); pA.x += rr(-.8, .8); pA.z += rr(-.8, .8); pA.y += .1; SALP(pA, 1.5 + j * .6, .7 + j * .14, .3 + j * .08); }   /* v52 · el impacto levanta gotas y un vaho bajo, no una columna blanca (el «vapor fantasma» de la orilla) */ pA.copy(a.p); pA.y += 1; FX.FGO(pA, 4.5, .5, .4, 0); if (FX.tiembla) FX.tiembla(.3); if (sn) { sn.bum(1.3, [a.p.x, a.p.y, a.p.z], 80); sn.golpe({ p: [a.p.x, a.p.y, a.p.z], vol: 1.3, f: 2600, f2: 500, dur: 1.5, ref: 9, rev: 0 }); if (sn.toca) sn.toca('chof', { p: [a.p.x, a.p.y, a.p.z], vol: 1.3, ref: 10, rev: 0, rate: .6 }); } } }
        [eAve, eMar, ePez, eCan].forEach(e => { if (e.sucio) { e.im.instanceMatrix.needsUpdate = true; e.sucio = 0; } }); if (FAU) try { FAU.avanza(st, dt, t, quieto); } catch (e) { console.warn('VULKAN · fauna', e); FAU = null; } if (LUA) try { LUA.avanza(st, dt, t, quieto); } catch (e) { console.warn('VULKAN · luau', e); LUA = null; } }

      let FAU = null; if (window.ORVULKAN_FAUNA) try { FAU = await ORVULKAN_FAUNA.monta({ T, W, c, R, UG, cl, rr, rnd, ixs, Lr, sRel, altT: (x, z) => altT(x, z), MAR, SOLC, G_V, G_F, FX }); } catch (e) { console.warn('VULKAN · fauna', e); }   /* v52.16 · fauna de calidad */
      if (FAU && FAU.lista && window.ORQ && ORQ.gafas && ORQ.rebano) FAU.rq = ORQ.rebano(W, FAU.lista.map(a => a.g).filter(Boolean));   /* gafas (fase 3): cada pieza de la fauna (cuerpo, alas, aletas) en una sola llamada para todas las criaturas */
      let LUA = null; if (window.ORVULKAN_LUAU) try { LUA = await ORVULKAN_LUAU.monta({ T, W, c, R, UG, cl, rr, rnd, ixs, Lr, sRel, altT: (x, z) => altT(x, z), MAR, SOLC, G_V, G_F, FX }); } catch (e) { console.warn('VULKAN · luau', e); }   /* v52.17 · paneles tiki y luau de la estación */
      const camP = new T.Vector3(), camF = new T.Vector3(), tamB = new T.Vector2();
      const KA = window.ORQ && ORQ.gafas ? ORQ.K.alcance : 1;   /* gafas (fase 2): el alcance de la siembra por sectores ×0,65 (como WILD WATERS); en pantalla ×1, igual que siempre */
      let kQ = 0; const visI = (lj, si, sv) => lj ? (si > sv - 70 && si < sv + 290 * KA) : (si > sv - 30 && si < sv + 125 * KA);
      function eligeQ(sv, conC, CONO) { const AL = [45 * KA + 15, 130 * KA + 40];   /* alcance de cada copia (m): el de los sectores (su borde a 45 o 130 m × KA) y un margen */
        for (let q = 0; q < SIQ.length; q++) { const e = SIQ[q], A = e.A.instanceMatrix.array, B = e.B ? e.B.instanceMatrix.array : null, CA = e.A.instanceColor && e.A.instanceColor.array, CB = e.B && e.B.instanceColor && e.B.instanceColor.array, al = AL[e.lejos ? 1 : 0]; let a = 0, b = 0;
          for (let i = 0; i < e.N; i++) { const si = e.S0[i]; if (!(visI(e.lejos, si, sv) || (CIE && (visI(e.lejos, si, sv - LT) || visI(e.lejos, si, sv + LT))))) continue; let lj = false;
            if (conC) { const dx = e.P0[i * 3] - camP.x, dy = e.P0[i * 3 + 1] - camP.y, dz = e.P0[i * 3 + 2] - camP.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), r = e.R0[i];
              if (d - r > al) continue; if (d > r && Math.acos(cl((dx * camF.x + dy * camF.y + dz * camF.z) / d, -1, 1)) > CONO + Math.asin(Math.min(1, r / d))) continue; lj = d > 45; } if (e.F0[i]) lj = true;
            if (lj && B) { B.set(e.M0.subarray(i * 16, i * 16 + 16), b * 16); if (CB) CB.set(e.C0.subarray(i * 3, i * 3 + 3), b * 3); b++; } else { A.set(e.M0.subarray(i * 16, i * 16 + 16), a * 16); if (CA) CA.set(e.C0.subarray(i * 3, i * 3 + 3), a * 3); a++; } }
          e.A.count = a; e.A.visible = a > 0; e.A.instanceMatrix.needsUpdate = true; if (CA) e.A.instanceColor.needsUpdate = true; if (e.B) { e.B.count = b; e.B.visible = b > 0; e.B.instanceMatrix.needsUpdate = true; if (CB) e.B.instanceColor.needsUpdate = true; } } }
      const LT = R.largo, CIE = !!R.ext.cierra, visS = (z, sv) => z.lejos ? (z.b > sv - 70 && z.a < sv + 290 * KA) : (z.b > sv - 30 && z.a < sv + 125 * KA);
      return {
        altT: (x, z) => altT(x, z),
        reinicia,
        avanza(st, dt, t, zona, expo, fgK, quieto) { vida(st, dt, t, quieto);  const fueraV = st.s < SF + 30 || st.s > S1 - 45; UE.value += ((st.s > S1 - 190 ? 1 : .5) - UE.value) * Math.min(1, dt * .8);   /* v44.7 · el volcán está en erupción todo el viaje; al final, a lo grande */ const xr = c.rend && c.rend.xr && c.rend.xr.isPresenting, cm = xr ? c.rend.xr.getCamera() : c.cam; let conC = false; if (cm && fueraV) { cm.updateMatrixWorld(); camP.setFromMatrixPosition(cm.matrixWorld).applyMatrix4(UG.uCueva.value); camF.set(0, 0, -1).transformDirection(cm.matrixWorld).transformDirection(UG.uCueva.value); conC = true; UCAM.value.copy(camP); if (c.rend) { c.rend.getDrawingBufferSize(tamB); UALTO.value = tamB.y; } }
          const CONO = xr ? 1.08 : 1.22; sky.visible = fueraV; if (fueraV) { v1.set(0, 0, 0).applyMatrix4(UG.uCueva.value); sky.position.copy(v1); }
          for (let k = 0; k < sectores.length; k++) { const z = sectores[k]; let v = fueraV && (visS(z, st.s) || (CIE && (visS(z, st.s - LT) || visS(z, st.s + LT)))); if (v && conC && z.c) { v1.copy(z.c).sub(camP); const d = v1.length(); if (d > z.r) v = Math.acos(cl(v1.dot(camF) / d, -1, 1)) < CONO + Math.asin(z.r / d); if (v && d - z.r > (z.lejos ? 130 : 45) * KA) v = false; if (v && z.gL) { const g = d - z.r * .5 > 45 ? z.gL : z.gA; if (z.o.geometry !== g) z.o.geometry = g; } } z.o.visible = v; }
          for (let k = 0; k < propios.length; k++) if (!fueraV) propios[k].visible = false; else if (!sectores.some(z => z.o === propios[k])) propios[k].visible = true;
          if (SIQ.length || SIQR.length) { if (!fueraV) SIQ.forEach(e => { e.A.visible = false; if (e.B) e.B.visible = false; }); else if (++kQ % 4 === 1) { if (SIQR.length) armaQ(); eligeQ(st.s, conC, CONO); } else SIQ.forEach(e => { e.A.visible = e.A.count > 0; if (e.B) e.B.visible = e.B.count > 0; }); } },
        quita() { delete window.ORVULKAN_SPLASH; delete window.ORVULKAN_CHOF; try { if (HOGc && HOGc.s) HOGc.s.stop(); } catch (e) {} HOGc = null; if (FAU) { if (FAU.rq) FAU.rq.deshaz(); FAU.quita(); } if (LUA) LUA.quita(); vivos.forEach(o => { if (o.parent) o.parent.remove(o); if (o.isInstancedMesh) o.dispose(); }); propios.forEach(o => { if (o.parent) o.parent.remove(o); if (o.isInstancedMesh) o.dispose(); }); }
      };
    })();
  }
  window.ORVULKAN_ISLA = { monta };
})();
