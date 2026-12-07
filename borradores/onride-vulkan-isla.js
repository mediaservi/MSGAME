/* OnRide · VULKAN — el exterior: la isla tiki (v41.7)
   Lo carga onride-volcan.js cuando ruta.json trae «isla». Todo cuelga del mismo grupo W (coordenadas de la caverna) y usa su sombreado común
   (sol, cielo, niebla y curva de cine). Recursos en packs/onride/volcan/: isla.glb (relieve con sombra del sol, cielo visible y mezcla de
   materiales por vértice), tikis.glb (tres tallas y la gran cara de la boca), isla-atrezo.glb (plantas, árbol y rocas CC0 aligerados),
   cielo.jpg (HDRI CC0 con curva de tonos) y tex/*.ktx2. Generadores en fuentes/onride-volcan/ (isla.py, tikis.py, isla-atrezo.mjs, texturas_isla.py, une.py).
   ORVULKAN_ISLA.monta(ctx) → Promise<{ avanza(st, dt, t, zona, expo), quita() }> */
(function () {
  'use strict';
  const CIELO_F = `uniform sampler2D tCielo;uniform float uOff;
vec3 cieloDe(vec3 d){float e=asin(clamp(d.y,-1.,1.));float u=atan(d.x,d.z)/6.2831853+uOff;float v=1.-(1.5708-e)/1.7279;
vec3 c=texture2D(tCielo,vec2(u,clamp(v,.006,.996))).rgb;c=pow(c,vec3(2.2));return mix(vec3(.50,.66,.80),c,smoothstep(-.02,.03,v));}`;
  const SKY_V = `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`;
  const SKY_F = `varying vec3 vD;uniform float uExp;` + CIELO_F + `
void main(){vec3 c=cieloDe(normalize(vD))*(uExp/.42);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);}`;
  const SOLC = 'vec3(3.4,3.05,2.5)', AMB = 'mix(vec3(.34,.30,.22),vec3(.60,.78,1.02),';

  function monta(c) {
    const T = c.T, W = c.W, R = c.R, I = R.isla, UG = c.UG, B = c.B, q = c.q, G_V = c.G_V, G_F = c.G_F, MAR = I.mar, N0 = R.ext.n, N1 = R.ext.n1 || 1e9, S1 = R.ext.s1 || 1e9, paso = R.paso;
    const cl = (v, a, b) => Math.max(a, Math.min(b, v)), propios = [], sectores = [];
    let s = 20260712; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
    const add = (o, sec, lejos) => { W.add(o); o.frustumCulled = false; if (sec !== undefined) sectores.push({ o, a: sec[0], b: sec[1], lejos: !!lejos }); propios.push(o); return o; };
    /* el tramo de vía más cercano a un punto (en metros de recorrido), para ocultar lo que queda lejos */
    const sDe = (x, z) => { let m = 1e9, k = 0; for (let i = 0; i < R.N; i += 6) { if (i >= N0 && i < N1) { i = N1 - 6; continue; } const p = R.P[i], d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z); if (d < m) { m = d; k = i; } } return k * paso; };
    const SEC = 60, secDe = (x, z) => Math.floor(sDe(x, z) / SEC);

    return (async () => {
      const [gi, gt, ga, cielo, tAr, tHo, tMu, tPal, tBam, tPaj, tRoc, tCos, tAtr, tAra, tHel, tCal, tAnt, tPaH, tPaT, tArH] = await Promise.all([c.glb('isla.glb'), c.glb('tikis.glb'), c.glb('isla-atrezo.glb'),
        new Promise((ok, ko) => new T.TextureLoader().load(B + 'cielo.jpg' + q, ok, undefined, ko)), c.par('arena'), c.par('hojas'), c.par('musgo'), c.par('palma'), c.par('bambu'), c.par('paja'), c.par('roca'), c.par('costa'), c.par('arbol_tronco'),
        c.ktx('arbol_ramas_1'), c.ktx('helecho_1'), c.ktx('calatea_1'), c.ktx('anturio_1'), c.ktx('pachira_hojas_1'), c.ktx('pachira_tronco_1'), c.ktx('arbol_hojas_1')]);
      cielo.wrapS = T.RepeatWrapping; cielo.wrapT = T.ClampToEdgeWrapping; cielo.minFilter = cielo.magFilter = T.LinearFilter; cielo.generateMipmaps = false; cielo.encoding = T.LinearEncoding; c.texs.push(cielo);
      const sol = new T.Vector3().fromArray(I.sol); UG.uSol.value.copy(sol);
      const UC = { tCielo: { value: cielo }, uOff: { value: .595 - Math.atan2(sol.x, sol.z) / (2 * Math.PI) }, uMar: { value: MAR } };

      /* ---------- cielo: una cúpula que acompaña al viajero ---------- */
      const mSky = c.mat(SKY_V, SKY_F, UC, { side: T.BackSide, depthWrite: false, depthTest: true }); const sky = add(new T.Mesh(new T.SphereGeometry(900, 40, 20), mSky)); sky.renderOrder = -5; c.geos.push(sky.geometry);

      /* ---------- relieve ---------- */
      const TER_V = G_V + `attribute vec4 color;attribute vec4 aMix;varying vec3 vP;varying vec3 vN;varying vec4 vC;varying vec4 vMx;varying vec4 vF;varying vec3 vCam;
void main(){vec4 wp=modelMatrix*vec4(position,1.);vP=(uCueva*wp).xyz;vN=normal;vC=color;vMx=aMix;vCam=(uCueva*vec4(cameraPosition,1.)).xyz;vF=niebla(vP,vCam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
      const TER_F = `uniform sampler2D tAr1;uniform sampler2D tAr2;uniform sampler2D tHo1;uniform sampler2D tHo2;uniform sampler2D tMu1;uniform sampler2D tMu2;uniform sampler2D tVo1;uniform float uMar;uniform vec3 uSol;
varying vec3 vP;varying vec3 vN;varying vec4 vC;varying vec4 vMx;varying vec4 vF;varying vec3 vCam;
` + G_F + `
void main(){vec3 n0=normalize(vN);vec2 uv=vP.xz;vec2 ur=abs(n0.x)>abs(n0.z)?vP.zy:vP.xy;float lejos=smoothstep(40.,160.,length(vP-vCam));
vec2 uh=n0.y>.84?uv:ur;vec4 ar=texture2D(tAr1,uv*.33),ho=texture2D(tHo1,uh*.21),mu=texture2D(tMu1,ur*.15);vec3 vo=texture2D(tVo1,ur*.085).rgb;
vec4 ar2=texture2D(tAr2,uv*.33),ho2=texture2D(tHo2,uh*.21),mu2=texture2D(tMu2,ur*.15);float mac=texture2D(tHo2,uv*.013).a;
float wA=smoothstep(.3,.7,vMx.r+(.5-ho2.a)*.5*(1.-lejos));float wR=max(smoothstep(.32,.68,vMx.g+(mu2.a-.5)*.6),smoothstep(.80,.60,n0.y))*(1.-wA);
vec3 alb=pow(ho.rgb,vec3(2.2))*mix(vec3(.17,.50,.09),vec3(.40,.68,.16),smoothstep(.35,.75,mac))*1.15*mix(.5,1.08,smoothstep(.30,.62,texture2D(tMu2,uv*.0061).a));
alb=mix(alb,vec3(.16,.115,.075)*(.6+ho2.a),vC.b*.75);alb=mix(alb,pow(mu.rgb,vec3(2.2))*vec3(.60,.70,.46),wR);alb=mix(alb,pow(vo,vec3(2.2))*1.5,vMx.b*(.35+.65*wR));alb=mix(alb,pow(ar.rgb,vec3(2.2))*vec3(1.75,1.6,1.3),wA);
vec2 g=(mix(ho2.xy,ar2.xy,wA)*2.-1.)*(1.-wR)*(1.-lejos*.8);vec2 g2=(mu2.xy*2.-1.)*wR;vec3 n=normalize(n0+vec3(g.x,0.,-g.y)*.9+vec3(g2.x,g2.y,0.)*.8);
float ao=mix(mix(ho2.b,ar2.b,wA),mu2.b,wR);float moj=smoothstep(uMar+1.0,uMar+.15,vP.y);alb*=mix(1.,.5,moj);
vec3 E=${SOLC}*max(dot(n,uSol),0.)*vC.r+${AMB}n.y*.5+.5)*1.2*vC.g*mix(1.,ao,.8);vec3 v=normalize(vCam-vP);
vec3 col=alb*E+${SOLC}*pow(max(dot(reflect(-uSol,n),v),0.),70.)*moj*.5*vC.r;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
      const mTer = c.mat(TER_V, TER_F, Object.assign({ tAr1: { value: tAr[0] }, tAr2: { value: tAr[1] }, tHo1: { value: tHo[0] }, tHo2: { value: tHo[1] }, tMu1: { value: tMu[0] }, tMu2: { value: tMu[1] }, tVo1: { value: c.tRA[0] } }, UC));
      gi.scene.traverse(o => { if (!o.isMesh) return; const g = o.geometry; g.setAttribute('aMix', g.attributes._mix); g.deleteAttribute('_mix'); o.material = mTer; c.geos.push(g); }); add(gi.scene); gi.scene.traverse(o => { o.frustumCulled = true; });

      /* ---------- mar, laguna y desagüe ---------- */
      const MAR_V = G_V + `varying vec3 vP;varying vec4 vF;varying vec3 vCam;void main(){vec4 wp=modelMatrix*vec4(position,1.);vP=(uCueva*wp).xyz;vCam=(uCueva*vec4(cameraPosition,1.)).xyz;vF=niebla(vP,vCam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
      const MAR_F = `uniform sampler2D tAr2;uniform vec3 uSol;uniform float uQuieta;varying vec3 vP;varying vec4 vF;varying vec3 vCam;
` + G_F + CIELO_F + `
void main(){vec2 p=vP.xz;float dist=length(vP-vCam);vec2 n1=texture2D(tAr2,p*.045+uT*vec2(.014,.009)).xy,n2=texture2D(tAr2,p*.115-uT*vec2(.011,.017)).xy,n3=texture2D(tAr2,p*.011+uT*vec2(.004,-.003)).xy;
vec2 g=((n1+n2)-1.)*.30/(1.+dist*.006)+(n3-.5)*.22;g*=mix(1.,.45,uQuieta);vec3 n=normalize(vec3(g.x,1.,g.y));vec3 v=normalize(vCam-vP);float fr=min(.03+.97*pow(1.-max(dot(n,v),0.),5.),.58);
vec3 r=reflect(-v,n);r.y=abs(r.y)+.14;vec3 refl=cieloDe(normalize(r));
float qi=length((p-vec2(30.,150.))/vec2(285.,205.));float bajo=mix(smoothstep(1.62,1.03,qi),.9,uQuieta);
vec3 agua=mix(vec3(.006,.07,.16),vec3(.05,.52,.47),bajo*bajo)*1.9;agua=mix(agua,vec3(.55,.62,.42)*1.2,pow(bajo,6.)*.55);
vec3 col=mix(agua,refl,fr)+${SOLC}*pow(max(dot(normalize(r),uSol),0.),420.)*14.;
float ol=sin(qi*95.-uT*.55+n3.x*9.)*.5+.5;float esp=smoothstep(.55,1.,ol+n1.x*.5)*smoothstep(1.13,1.045,qi)*smoothstep(.97,1.03,qi)*(1.-uQuieta);col=mix(col,vec3(2.6),clamp(esp,0.,1.)*.8);
col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
      const agua = (quieta) => c.mat(MAR_V, MAR_F, Object.assign({ tAr2: { value: tAr[1] }, uQuieta: { value: quieta } }, UC));
      { const g = new T.PlaneGeometry(4200, 4200, 1, 1); g.rotateX(-Math.PI / 2); const m = add(new T.Mesh(g, agua(0))); m.position.set(30, MAR, 150); c.geos.push(g);
        const L = I.laguna, g2 = new T.CircleGeometry(1, 40); g2.rotateX(-Math.PI / 2); const lg = add(new T.Mesh(g2, agua(1))); lg.position.set(L.c[0], L.y, L.c[1]); lg.scale.set(L.r[0] * 1.5, 1, L.r[1] * 1.5); c.geos.push(g2);
        const g3 = new T.PlaneGeometry(96, 18); g3.rotateX(-Math.PI / 2); const rio = add(new T.Mesh(g3, lg.material)); rio.position.set(34, L.y - .5, 216); c.geos.push(g3); }

      /* ---------- la cascada de la laguna ---------- */
      let mCas = null;
      { const C2 = I.cascada, L = I.laguna, pos = [], uv = [], idx = [], NS = 14, x1 = L.c[0] - L.r[0] * .93, y0 = L.y - .1; let x0 = C2.x, yt = C2.y1;
        /* arranca donde la roca del escalón queda justo por debajo del labio */
        for (let k = 0; k <= NS; k++) { const t = k / NS, x = x0 + (x1 - x0) * Math.min(1, t * 1.25) * (.35 + .65 * t), y = yt + (y0 - yt) * t * t; [-1, 1].forEach(sd => { pos.push(x, y, C2.z + sd * (3.6 + t * 2.2)); uv.push(sd * .5 + .5, t); }); if (k) { const a = (k - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); c.geos.push(g);
        const CAS_V = G_V + `varying vec2 vUv;varying vec3 vP;varying vec4 vF;void main(){vUv=uv;vec4 wp=modelMatrix*vec4(position,1.);vP=(uCueva*wp).xyz;vF=niebla(vP,(uCueva*vec4(cameraPosition,1.)).xyz);gl_Position=projectionMatrix*viewMatrix*wp;}`;
        const CAS_F = `uniform sampler2D tAr2;varying vec2 vUv;varying vec3 vP;varying vec4 vF;` + G_F + `
void main(){float a=texture2D(tAr2,vec2(vUv.x*1.3,vUv.y*.5-uT*.55)).a,b=texture2D(tAr2,vec2(vUv.x*3.1+.3,vUv.y*1.1-uT*.9)).a;float h=a*b*2.6;float borde=smoothstep(0.,.18,vUv.x)*smoothstep(1.,.82,vUv.x);
vec3 col=mix(vec3(.25,.55,.60),vec3(1.9,2.0,2.05),smoothstep(.25,.9,h+vUv.y*.25))*1.25;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),borde*clamp(.5+h*.8+vUv.y*.3,0.,1.)*smoothstep(0.,.04,vUv.y));}`;
        mCas = c.mat(CAS_V, CAS_F, { tAr2: { value: tAr[1] } }, { transparent: true, side: T.DoubleSide, depthWrite: false }); const m = add(new T.Mesh(g, mCas), [120, 320]); m.renderOrder = 3; }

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
vec3 col=alb*vE+alb*vec3(1.5,1.9,.5)*vTr*.7;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
      const hoja = (tx, o) => { o = o || {}; const d = {}; if (!tx) d.SINTEX = 1; if (o.recorte) d.RECORTE = 1; if (o.decolor) d.DECOLOR = 1;
        return c.mat(FOL_V, FOL_F, { t1: { value: tx || null }, uTinte: { value: new T.Vector3().fromArray(o.tinte || [1.5, 1.5, 1.5]) }, uT2: UG.uT, uViento: { value: o.viento === undefined ? .05 : o.viento }, uAlto: { value: o.alto || 1 } }, { side: T.DoubleSide, defines: d }); };
      const piezas = {}; ga.scene.traverse(o => { if (o.isMesh) { piezas[o.name] = o.geometry; o.geometry.name = o.name; c.geos.push(o.geometry); } });
      const m4 = new T.Matrix4(), qq = new T.Quaternion(), eu = new T.Euler(), v1 = new T.Vector3(), v2 = new T.Vector3(), col = new T.Color();
      /* reparte una lista de [x, y, z, giro, azar] en mallas instanciadas por sector de vía */
      function siembra(lista, geo, mate, fn, lejos, color) { const por = new Map(); lista.forEach(o => { const k = secDe(o[0], o[2]); if (!por.has(k)) por.set(k, []); por.get(k).push(o); });
        por.forEach((ls, k) => { const im = new T.InstancedMesh(geo, mate, ls.length); im.name = geo.name; ls.forEach((o, i) => { const r = fn(o); eu.set(r.rx || 0, o[3], r.rz || 0); qq.setFromEuler(eu); m4.compose(v1.set(o[0], o[1] + (r.dy || 0), o[2]), qq, v2.set(r.e, r.ey || r.e, r.e)); im.setMatrixAt(i, m4);
            if (color) { const cc = color(o); im.setColorAt(i, col.setRGB(cc[0], cc[1], cc[2])); } }); im.instanceMatrix.needsUpdate = true; add(im, [k * SEC, k * SEC + SEC], lejos); const cx = ls.reduce((a, o) => a + o[0], 0) / ls.length, cy = ls.reduce((a, o) => a + o[1], 0) / ls.length, cz = ls.reduce((a, o) => a + o[2], 0) / ls.length; let rad = 0; ls.forEach(o => { rad = Math.max(rad, Math.hypot(o[0] - cx, o[1] - cy, o[2] - cz)); }); const z = sectores[sectores.length - 1]; z.c = new T.Vector3(cx, cy + 4, cz); z.r = rad + 16; }); }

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
        const VAR = [[9.5, .16, 15, 8, 3], [11.5, -.10, 16, 8, 3], [8, .24, 14, 8, 3]].map(([alto, curva, nh, seg, ps]) => ({ alto, t: tronco(alto, curva, 10, 8), tl: tronco(alto, curva, 4, 6), p: penacho(alto, curva, nh, seg, ps), pl: penacho(alto, curva, 9, 4, 2) }));
        const cerca = [[], [], []], lejos = [[], [], []]; I.palmeras.forEach((o, i) => { const p = R.P[cl(Math.round(sDe(o[0], o[2]) / paso), 0, R.N - 1)], d = Math.hypot(p.x - o[0], p.z - o[2]); (d < 34 ? cerca : lejos)[i % 3].push(o); });
        const fn = o => ({ e: .82 + o[4] * .38, rx: (o[4] - .5) * .14, rz: (((o[4] * 7) % 1) - .5) * .14, dy: -.25 });
        VAR.forEach((v, k) => { siembra(cerca[k], v.t, mTro, fn, true); siembra(cerca[k], v.p, mPen, fn, true); siembra(lejos[k], v.tl, mTro, fn, true); siembra(lejos[k], v.pl, mPen, fn, true); }); }

      /* ---------- árboles de la selva, plantas y rocas (modelos CC0) ---------- */
      { const mTr = c.atrezo(tAtr, { tinte: [1.3, 1.25, 1.15] }), mRa = c.atrezo([tAra, tAtr[1]], { tinte: [1.2, 1.15, 1.05] }), mHo = hoja(tArH, { recorte: 1, tinte: [1.25, 1.9, .85], viento: .05, alto: 3.4 });
        const fa = o => ({ e: 3.0 + o[4] * 2.4, dy: -.4 }), aC = [], aL = []; I.arboles.forEach(o => { const p = R.P[cl(Math.round(sDe(o[0], o[2]) / paso), 0, R.N - 1)]; (Math.hypot(p.x - o[0], p.z - o[2]) < 42 ? aC : aL).push(o); });
        siembra(aC, piezas.arbol_tronco, mTr, fa, true); siembra(aC, piezas.arbol_ramas, mRa, fa, true); siembra(aC, piezas.arbol_hojas, mHo, fa, true); siembra(aL, piezas.arbol_tronco_l, mTr, fa, true); siembra(aL, piezas.arbol_ramas_l, mRa, fa, true); siembra(aL, piezas.arbol_hojas_l, mHo, fa, true);
        const tipos = [['helecho1', tHel, 2.3, .4], ['helecho2', tHel, 2.0, .4], ['calatea1', tCal, 2.4, .42], ['calatea2', tCal, 2.2, .3], ['anturio1', tAnt, 2.2, .49], ['anturio2', tAnt, 2.0, .46], ['pachira_hojas', tPaH, 1.9, 1.9]];
        const mats = tipos.map(tp => hoja(tp[1], { tinte: [1.9, 2.0, 1.6], viento: .035, alto: tp[3] })), listas = tipos.map(() => []), pt = [];
        I.plantas.forEach((o, i) => { const k = Math.floor(o[4] * 6.999); listas[k].push(o); if (k === 6) pt.push(o); });
        tipos.forEach((tp, k) => siembra(listas[k], piezas[tp[0]], mats[k], o => ({ e: tp[2] * (.7 + ((o[4] * 13) % 1) * .7), dy: -.04 }), false, o => { const v = .75 + ((o[4] * 31) % 1) * .4; return [v, v, v * .95]; }));
        siembra(pt, piezas.pachira_tronco, hoja(tPaT, { tinte: [1.6, 1.5, 1.3], viento: .0, alto: 9 }), o => ({ e: 1.9 * (.7 + ((o[4] * 13) % 1) * .7), dy: -.04 }));
        const mRo = c.atrezo(tRoc, { tinte: [1.7, 1.65, 1.5], metal: 0 }); const lr = [[], [], [], []]; I.rocas.forEach((o, i) => lr[i % 4].push(o));
        lr.forEach((ls, k) => siembra(ls, piezas['roca' + (k + 1)], mRo, o => ({ e: .7 + o[4] * 1.5, ey: .6 + ((o[4] * 5) % 1) * .9, dy: -.15, rx: (o[4] - .5) * .5 })));
        /* rocas de costa: al pie de la cascada, en la orilla de la laguna y a los lados de la boca */
        const mCo = c.atrezo(tCos, { tinte: [1.5, 1.45, 1.3] }), Lg = I.laguna, Cs = I.cascada; [[Cs.x + 4, Lg.y - .4, Cs.z, .3, .42, 1.7], [Lg.c[0] + 4, Lg.y - .9, Lg.c[1] + Lg.r[1] + 4, 2.2, .34, 1.2], [-17, 1.2, 33, 1.2, .26, 1.6], [18, 1.6, 34, 4.1, .26, 1.6]].forEach(([x, y, z, ry, e, ey]) => {
          const m = add(new T.Mesh(piezas.costa, mCo), [0, 1e9]); m.position.set(x, y, z); m.rotation.y = ry; m.scale.set(e, e * ey, e); sectores[sectores.length - 1].a = sDe(x, z) - 60; sectores[sectores.length - 1].b = sDe(x, z) + 60; }); }

      /* ---------- tallas tiki y la gran cara de la boca ---------- */
      const llamas = [];
      { const tk = {}; gt.scene.traverse(o => { if (o.isMesh) tk[o.name] = o.geometry; });
        const conUV = (g, modo, k) => { const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
              if (modo === 'cil') { uv[i * 2] = Math.atan2(x, z) / (2 * Math.PI) * k * 1.6; uv[i * 2 + 1] = y * k; }
              else { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (az >= ax && az >= ay) { uv[i * 2] = x * k; uv[i * 2 + 1] = y * k; } else if (ax >= ay) { uv[i * 2] = z * k; uv[i * 2 + 1] = y * k; } else { uv[i * 2] = x * k; uv[i * 2 + 1] = z * k; } } }
            g.setAttribute('uv', new T.BufferAttribute(uv, 2)); c.geos.push(g); return g; };
        const mTk = [0, 1, 2].map(k => c.atrezo(c.tMad, { tinte: [[1.5, .98, .62], [1.3, .92, .68], [1.6, 1.12, .72]][k], rep: 1, ex: { defines: { AOV: 1 }, side: T.DoubleSide } }));
        [1, 2, 3].forEach(k => conUV(tk['tiki' + k], 'cil', 1.6));
        I.tikis.forEach(o => { const v = o[5] % 3, m = add(new T.Mesh(tk['tiki' + (v + 1)], mTk[v]), [sDe(o[0], o[2]) - 30, sDe(o[0], o[2]) + 10]); m.position.set(o[0], o[1] - .2 - .09 * o[4], o[2]); m.rotation.y = o[3]; m.scale.setScalar(o[4]); m.frustumCulled = true; });
        const mBo = c.atrezo(tMu, { tinte: [1.5, 1.55, 1.3], rep: 1, ex: { defines: { AOV: 1, FAUCES: 1 }, side: T.DoubleSide } }); add(new T.Mesh(conUV(tk.boca, 'caja', .15), mBo), [I.sBoca - 110, I.sBoca + 60]).frustumCulled = true;
        I.ojos.forEach(o => llamas.push([o[0], o[1] - .9, o[2] + .5, 3.4, 2.6])); }

      /* ---------- antorchas, cabañas, andén ---------- */
      { const mBam = c.atrezo(tBam, { tinte: [1.5, 1.4, 1.15], rep: 1 }), mPaj = c.atrezo(tPaj, { tinte: [1.7, 1.55, 1.2], rep: 1, ex: { side: T.DoubleSide } }), mMadO = c.atrezo(c.tMad, { tinte: [.8, .62, .48], rep: 1 }), A = c.Acum();
        const palo = new T.CylinderGeometry(.045, .06, 1, 7); palo.translate(0, .5, 0); const up = palo.attributes.uv; for (let i = 0; i < up.count; i++) up.setXY(i, up.getX(i) * .25, up.getY(i) * 1.5); c.geos.push(palo);
        const copa = new T.CylinderGeometry(.16, .06, .22, 8); c.geos.push(copa);
        const imP = new T.InstancedMesh(palo, mBam, I.antorchas.length), imC = new T.InstancedMesh(copa, mMadO, I.antorchas.length);
        I.antorchas.forEach((o, i) => { m4.compose(v1.set(o[0], o[1] - .2, o[2]), qq.identity(), v2.set(1, o[4] + .2, 1)); imP.setMatrixAt(i, m4); m4.compose(v1.set(o[0], o[1] + o[4] + .08, o[2]), qq, v2.set(1, 1, 1)); imC.setMatrixAt(i, m4); llamas.push([o[0], o[1] + o[4] + .2, o[2], .55, .95]); });
        add(imP); add(imC);
        const gPared = new T.CylinderGeometry(2.3, 2.3, 2.5, 14, 1, true); gPared.translate(0, 1.25, 0); { const u = gPared.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 6, u.getY(i) * 1.1); } const gTecho = new T.ConeGeometry(3.5, 2.9, 14, 3, true); gTecho.translate(0, 3.8, 0); { const u = gTecho.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 7, u.getY(i) * 1.6); } c.geos.push(gPared, gTecho);
        const imW = new T.InstancedMesh(gPared, mBam, I.cabanas.length), imT = new T.InstancedMesh(gTecho, mPaj, I.cabanas.length); I.cabanas.forEach((o, i) => { eu.set(0, o[3], 0); qq.setFromEuler(eu); m4.compose(v1.set(o[0], o[1] - .2, o[2]), qq, v2.setScalar(o[4])); imW.setMatrixAt(i, m4); imT.setMatrixAt(i, m4); }); add(imW, [0, 230]); add(imT, [0, 230]);
        /* el andén de la playa: tarima, cuatro postes de bambú y techo de paja a dos aguas sobre la vía */
        const anden = (i0, sec) => { const p0 = R.P[i0], f0 = R.F[i0], ry = Math.atan2(-f0.x, -f0.z), G = new T.Group(); G.position.copy(p0); G.rotation.y = ry; add(G, sec); const A = c.Acum();
        A.caja(2.4, .12, 9, -2.6, -.42, 0, 0, 0, 0, 1.2); A.caja(2.4, .12, 9, 2.6, -.42, 0, 0, 0, 0, 1.2); const tar = A.malla(mMadO); G.add(tar);
        const B2 = c.Acum(); [[-3.6, -4], [3.6, -4], [-3.6, 4], [3.6, 4]].forEach(([x, z]) => B2.caja(.2, 3.6, .2, x, 1.3, z, 0, 0, 0, 1)); B2.caja(.16, .16, 9.6, 0, 4.55, 0, 0, 0, 0, 1); G.add(B2.malla(mBam));
        const C3 = c.Acum(); [-1, 1].forEach(sd => C3.caja(4.7, .16, 10.4, sd * 2.1, 3.75, 0, 0, 0, -sd * .42, .35)); G.add(C3.malla(mPaj)); };
        anden(20, [0, 160]); if (I.fin) { anden(R.N - 16, [S1, 1e9]);
          /* rocas alrededor de la salida del tubo de lava */
          const mCo2 = c.atrezo(tCos, { tinte: [1.1, 1.0, .9] }), e = I.fin.sale; [[-6.2, -1.5, -1, .4, .22, 1.5], [6.2, -1.2, -1, 2.6, .22, 1.5], [0, 6.6, -3.5, 1.3, .30, .8]].forEach(([dx, dy, dz, ry2, es, ey]) => { const m = add(new T.Mesh(piezas.costa, mCo2), [S1 - 40, 1e9]); m.position.set(e[0] + dx, e[1] + dy, e[2] + dz); m.rotation.y = ry2; m.scale.set(es, es * ey, es); m.frustumCulled = true; }); } }

      /* ---------- llamas: antorchas y los ojos de la cara ---------- */
      let mLl = null;
      { const pos = [], uv = [], cen = [], idx = []; llamas.forEach(([x, y, z, w, h], k) => { for (let j = 0; j < 4; j++) { const b0 = pos.length / 3; [[-.5, 0], [.5, 0], [-.5, 1], [.5, 1]].forEach(([u, v]) => { pos.push(x, y, z); cen.push(u * w, v * h, k * 1.7 + j * 2.1); uv.push(u + .5, v); }); idx.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2); } });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aCen', new T.Float32BufferAttribute(cen, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); c.geos.push(g);
        mLl = c.mat(`attribute vec3 aCen;varying vec2 vUv;varying float vFa;uniform float uT;void main(){vUv=uv;vFa=aCen.z;vec4 mv=modelViewMatrix*vec4(position,1.);mv.xy+=aCen.xy*vec2(1.,1.);gl_Position=projectionMatrix*mv;}`,
          `varying vec2 vUv;varying float vFa;uniform float uT;uniform float uExp;void main(){float y=vUv.y,x=(vUv.x-.5)*2.;float t=uT*1.0+vFa;x+=.22*sin(t*7.+y*6.)*y+.1*sin(t*13.+y*11.);float w=(1.-y)*(.55+.2*sin(t*9.+y*5.))+.04;
float f=smoothstep(w,w*.25,abs(x))*smoothstep(0.,.1,y)*smoothstep(1.,.45,y);vec3 c=mix(vec3(1.,.22,.02),vec3(1.,.82,.36),f*f)*f*1.5*min(1.4,uExp/.42);gl_FragColor=vec4(c*.5,1.);}`, {}, { transparent: true, blending: T.AdditiveBlending, depthWrite: false });
        const m = add(new T.Mesh(g, mLl)); m.renderOrder = 4; }

      /* ---------- la erupción: bombas de lava que salen del cráter en parábola ---------- */
      const UE = { value: 0 }, VC = new T.Vector3(I.volcan ? I.volcan[0] : 34, I.volcan ? I.volcan[1] : 118, I.volcan ? I.volcan[2] : -122);
      { const NB = 90, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(NB * 4); for (let i = 0; i < NB; i++) a.set([rnd() * 6.283, .35 + rnd() * .65, rnd(), 2.2 + rnd() * 3.6], i * 4);
        g.setAttribute('aB', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = NB; c.geos.push(g);
        const m = c.mat(`attribute vec4 aB;uniform float uT;uniform float uErup;uniform vec3 uBase;uniform mat4 uCueva;varying vec2 vQ;varying float vK;
void main(){float dur=7.+aB.z*5.;float t=fract(uT/dur+aB.z*7.31);float tt=t*dur;float v=(34.+aB.y*30.);vec3 d=vec3(cos(aB.x)*(.25+.5*aB.z),1.,sin(aB.x)*(.25+.5*aB.z));vec3 p=uBase+d*v*tt+vec3(0.,-4.9*tt*tt,0.);
vK=uErup*smoothstep(0.,.03,t)*(1.-smoothstep(.75,1.,t))*step(uBase.y-95.,p.y);vec4 mv=modelViewMatrix*vec4(p,1.);mv.xy+=position.xy*aB.w*(1.2-.5*t)*step(.001,vK);vQ=position.xy;gl_Position=projectionMatrix*mv;}`,
          `varying vec2 vQ;varying float vK;uniform float uExp;void main(){float d=length(vQ);float a=pow(max(0.,1.-d),2.2);gl_FragColor=vec4(vec3(1.,.42,.08)*a*3.*vK*min(1.,uExp/.42)+vec3(1.,.9,.6)*pow(a,5.)*2.*vK,1.);}`, { uErup: UE, uBase: { value: VC } }, { transparent: true, blending: T.AdditiveBlending, depthWrite: false });
        const o = add(new T.Mesh(g, m)); o.renderOrder = 5; }
      /* ---------- el volcán humea: un penacho que mira siempre al viajero ---------- */
      { const g = new T.PlaneGeometry(1, 1, 1, 12); c.geos.push(g);
        const m = c.mat(G_V + `varying vec2 vUv;varying vec4 vF;uniform vec3 uBase;uniform float uErup;void main(){vUv=uv;vec3 cl=(uCueva*vec4(cameraPosition,1.)).xyz;vec3 a=normalize(vec3(cl.x-uBase.x,0.,cl.z-uBase.z));vec3 r=vec3(a.z,0.,-a.x);float y=uv.y;
vec3 p=uBase+r*(uv.x-.5)*150.*(.3+y*1.1)*(1.+uErup*.7)+vec3(0.,y*250.*(1.+uErup*.35),0.)+vec3(.9,0.,.35)*y*y*130.;vF=niebla(p,cl);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,
          `uniform sampler2D tN;uniform float uErup;varying vec2 vUv;varying vec4 vF;` + G_F + `
void main(){float y=vUv.y,x=vUv.x-.5;float vt=uT*(1.+uErup*5.);float n1=texture2D(tN,vec2(vUv.x*.9+y*.3,y*1.3-vt*.016)).a,n2=texture2D(tN,vec2(vUv.x*2.3-y*.2,y*3.1-vt*.03)+.37).a;float d=n1*.62+n2*.38;
float forma=smoothstep(.5,.05,abs(x)*(1.+.5*sin(y*9.+uT*.1)));float a=smoothstep(.30-uErup*.12,.62-uErup*.1,d*forma*1.75)*smoothstep(0.,.05,y)*smoothstep(1.,.5,y);
vec3 col=mix(vec3(.30,.27,.26),vec3(1.9,1.8,1.72),smoothstep(.3,.8,n2+x*.9+.25))+vec3(3.2,.9,.16)*smoothstep(.16,0.,y)*(.6+.4*n1);col=mix(col,col*vec3(.30,.26,.25)+vec3(4.,1.1,.15)*smoothstep(.55,0.,y)*n1*n2*2.6,uErup*.9);col=mix(col,vF.rgb,.42-uErup*.3);gl_FragColor=vec4(cine(col),a*.9);}`,
          { tN: { value: tMu[1] }, uErup: UE, uBase: { value: new T.Vector3(I.volcan ? I.volcan[0] : 34, I.volcan ? I.volcan[1] : 118, I.volcan ? I.volcan[2] : -122) } }, { transparent: true, depthWrite: false, side: T.DoubleSide });
        const o = add(new T.Mesh(g, m)); o.renderOrder = -3; }

      const SF = R.ext.s0, camP = new T.Vector3(), camF = new T.Vector3();
      return {
        avanza(st, dt, t, zona, expo) { const fueraV = st.s < SF + 30 || st.s > S1 - 45; UE.value += ((st.s > S1 - 190 ? 1 : 0) - UE.value) * Math.min(1, dt * .8); const xr = c.rend && c.rend.xr && c.rend.xr.isPresenting, cm = xr ? c.rend.xr.getCamera() : c.cam; let conC = false; if (cm && fueraV) { cm.updateMatrixWorld(); camP.setFromMatrixPosition(cm.matrixWorld).applyMatrix4(UG.uCueva.value); camF.set(0, 0, -1).transformDirection(cm.matrixWorld).transformDirection(UG.uCueva.value); conC = true; }
          const CONO = xr ? 1.08 : 1.22; sky.visible = fueraV; if (fueraV) { v1.set(0, 0, 0).applyMatrix4(UG.uCueva.value); sky.position.copy(v1); }
          for (let k = 0; k < sectores.length; k++) { const z = sectores[k]; let v = fueraV && (z.lejos ? (z.b > st.s - 70 && z.a < st.s + 290) : (z.b > st.s - 30 && z.a < st.s + 125)); if (v && conC && z.c) { v1.copy(z.c).sub(camP); const d = v1.length(); if (d > z.r) v = Math.acos(cl(v1.dot(camF) / d, -1, 1)) < CONO + Math.asin(z.r / d); } z.o.visible = v; }
          for (let k = 0; k < propios.length; k++) if (!fueraV) propios[k].visible = false; else if (!sectores.some(z => z.o === propios[k])) propios[k].visible = true; },
        quita() { propios.forEach(o => { if (o.parent) o.parent.remove(o); if (o.isInstancedMesh) o.dispose(); }); }
      };
    })();
  }
  window.ORVULKAN_ISLA = { monta };
})();
