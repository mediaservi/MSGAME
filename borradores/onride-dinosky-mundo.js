/* MSGAME · OnRide · DINO SKY · la selva del valle · mediaservi.com · GPL-3.0
   Parte «mundo» de onride-dinosky.js: materiales comunes (roca triplanar, corteza, hoja con viento), el sembrado por celdas con dos niveles de detalle
   y recorte por distancia y por campo de visión, los árboles, palmeras, plantas y rocas del valle, las copas lejanas de fuera del anillo y el Árbol Milenario.
   Modelos de plantas y rocas: packs/onride/volcan/isla-atrezo.glb (CC0, compartidos con VULKAN). Todo lo demás es geometría propia. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const P = ORMUNDOS.dinoskyPartes = ORMUNDOS.dinoskyPartes || {};
  P.mundo = async function (c) {
    const T = c.T, W = c.W, GL = c.GL, cl = c.cl, mz = c.mz, ss = c.ss, fbm = c.fbm, alto = c.alto, LUG = c.LUG, NIVEL = c.NIVEL, R = c.R, TAU = Math.PI * 2;
    const rnd = c.semilla(20261219), rr = (a, b) => a + (b - a) * rnd(), V3 = (x, y, z) => new T.Vector3(x, y, z);
    const uno = c.carga.uno, par = c.carga.par;
    const [ga, tHoj, tRam, tTro, tHel, tCal, tAnt, tPaH, tPaT, tRoca, tPal, tMad, tPaj, tBam] = await Promise.all([c.carga.glb(c.BV + 'isla-atrezo.glb'), uno('arbol_hojas'), uno('arbol_ramas'), par('arbol_tronco'), uno('helecho'), uno('calatea'), uno('anturio'),
      uno('pachira_hojas'), uno('pachira_tronco'), par('roca'), par('palma'), par('madera'), par('paja'), par('bambu')]);
    const tRac = await new T.TextureLoader().loadAsync(c.B + 'tex/hojas.webp' + c.q); tRac.encoding = T.sRGBEncoding; tRac.anisotropy = 4; tRac.generateMipmaps = true; tRac.minFilter = T.LinearMipmapLinearFilter; c.tira.push(tRac);
    /* árboles, rocas y troncos de la selva: modelos de dominio público reducidos a varios niveles de detalle (fuentes/onride-dinosky/cc0) */
    const CC = c.B + 'cc0/', kx = c.carga.ktx, selva = await Promise.all([1, 2, 3].map(async i => { const [g, th, tt, tn, tr] = await Promise.all([c.carga.glb(CC + 'arbol' + i + '.glb'), kx(CC + 'arbol' + i + '_hojas/color.ktx2', true), kx(CC + 'arbol' + i + '_tronco/color.ktx2', true), kx(CC + 'arbol' + i + '_tronco/normal.ktx2', false), kx(CC + 'arbol' + i + '_ramas/color.ktx2', true)]);
      const m = {}; g.scene.traverse(o => { if (o.isMesh) m[o.name.replace('arbol' + i + '_', '')] = o.geometry; }); return { m, th, tt, tn, tr, copa: g.parser.json.extras.copa }; }));
    /* rocas, tronco caído, raíz y paredes de roca escaneados: dos niveles cada uno, con su color y su relieve */
    const cc0 = {}; await Promise.all(['roca2', 'roca3', 'tronco1', 'raiz1', 'pared1', 'pared2'].map(async n => { const [g, tc, tn] = await Promise.all([c.carga.glb(CC + n + '.glb'), kx(CC + n + '/color.ktx2', true), kx(CC + n + '/normal.ktx2', false)]); const m = []; g.scene.traverse(o => { if (o.isMesh) m[+o.name.slice(-1)] = o.geometry; }); cc0[n] = { m, tc, tn }; }));
    const piezas = {}; ga.scene.traverse(o => { if (o.isMesh) piezas[o.name] = o.geometry; });

    /* ================= materiales ================= */
    const VERT = `varying vec3 vP,vN,vK,vL;varying vec2 vU;varying vec4 vLz;uniform float uViento,uAlto,uT;uniform vec3 uEsf;
#ifdef LUZV
attribute vec4 aL;
#endif
#ifdef ARBOL
attribute vec2 aT;varying vec2 vTa;
#endif
void main(){vec4 p=vec4(position,1.);vec3 n=normal;vK=vec3(1.);vLz=vec4(0.,0.,0.,1.);
#ifdef ARBOL
 vTa=aT;
#endif
#ifdef ESFERA
 n=normalize(position-uEsf);
#endif
#ifdef USE_INSTANCING
 p=instanceMatrix*p;n=normalize(mat3(instanceMatrix)*n);
#endif
#ifdef USE_INSTANCING_COLOR
 vK=instanceColor;
#endif
#ifdef USE_COLOR
 vK*=color;
#endif
#ifdef LUZV
 vLz=aL;
#endif
#ifdef VIENTO
 float k=clamp(position.y/uAlto,0.,1.);
#ifdef COLGANTE
 k=clamp(-position.y/uAlto,0.,1.);k*=k;
#endif
 p.x+=sin(uT*1.1+p.x*.21+p.z*.17)*uViento*k;p.z+=cos(uT*.9+p.x*.13+p.z*.23)*uViento*k*.7;
#endif
 vP=p.xyz;vN=n;vU=uv;vL=position;gl_Position=projectionMatrix*modelViewMatrix*p;}`;
    const mat = (def, frag, o) => { o = o || {}; const m = c.sm({ defines: def, uniforms: Object.assign({ uViento: { value: o.viento || 0 }, uAlto: { value: o.alto || 1 }, uEsf: { value: o.esf || V3(0, 0, 0) } }, o.uniforms || {}), vertexShader: VERT, fragmentShader: GL + 'varying vec3 vP,vN,vK,vL;varying vec2 vU;varying vec4 vLz;\n' + frag, side: o.lado === undefined ? T.FrontSide : o.lado, extensions: { derivatives: true } });
      if (o.color) m.vertexColors = true; return m; };
    /* hoja: recorte por alfa, luz envolvente y algo de luz que la atraviesa */
    const F_HOJA = `uniform sampler2D tMap;uniform vec3 uTinte;uniform vec3 uAo;
void main(){
#ifdef MAPA
 vec4 t=texture2D(tMap,vU);if(t.a<.42)discard;vec3 alb=t.rgb*uTinte*vK;
#else
 vec3 alb=uTinte*vK;
#endif
 vec3 n=normalize(vN);
#ifndef ESFERA
 if(!gl_FrontFacing)n=-n;
#endif
 float nl=dot(n,uSol);float dif=max(nl,0.)*.72+.28*smoothstep(-.7,1.,nl);float tr=pow(max(-nl,0.),1.5)*.45;
 float ao=mix(uAo.x,1.,smoothstep(0.,1.,(vL.y-uAo.y)/uAo.z));
 vec3 amb=mix(uSueloC,uCieloC,n.y*.5+.5);
 vec3 c=alb*(uSolC*(dif+tr*vec3(.9,1.,.35))*mix(.55,1.,ao)+amb*ao);
 gl_FragColor=vec4(dsSal(dsNiebla(c,vP)),1.);}`;
    const hoja = (tx, o) => { o = o || {}; const d = {}; if (tx) d.MAPA = 1; if (o.esf) d.ESFERA = 1; if (o.viento) d.VIENTO = 1; if (o.colgante) d.COLGANTE = 1;
      return mat(d, F_HOJA, { uniforms: { tMap: { value: tx }, uTinte: { value: V3.apply(null, o.tinte || [1, 1, 1]) }, uAo: { value: V3.apply(null, o.ao || [1, 0, 1]) } }, viento: o.viento, alto: o.alto, esf: o.esf, lado: T.DoubleSide, color: o.color }); };
    /* con UV: color en _1 y normal + oclusión en _2 */
    const F_UV = `uniform sampler2D t1,t2;uniform vec3 uTinte;uniform float uNor,uRep;
void main(){vec2 u=vU*uRep;vec4 a=texture2D(t1,u);vec3 alb=a.rgb*uTinte;
#ifndef SINK
 alb*=vK;
#endif
 vec3 n=normalize(vN);float ao=1.;
#ifdef NORMAL
 vec4 b=texture2D(t2,u);vec3 dp1=dFdx(vP),dp2=dFdy(vP);vec2 du1=dFdx(u),du2=dFdy(u);vec3 dp2p=cross(dp2,n),dp1p=cross(n,dp1);vec3 Tg=dp2p*du1.x+dp1p*du2.x,Bg=dp2p*du1.y+dp1p*du2.y;float im=inversesqrt(max(dot(Tg,Tg),dot(Bg,Bg))+1e-12);vec2 m=(b.xy*2.-1.)*uNor;n=normalize(Tg*im*m.x+Bg*im*m.y+n);ao=mix(1.,b.z,.8);
#endif
 vec3 c=dsLuz(n,alb,ao*vLz.a,1.)+alb*vLz.rgb;
 gl_FragColor=vec4(dsSal(dsNiebla(c,vP)),1.);}`;
    const conUV = (t, o) => { o = o || {}; const d = {}, t1 = Array.isArray(t) ? t[0] : t, t2 = Array.isArray(t) ? t[1] : null; if (t2) d.NORMAL = 1; if (o.luzv) d.LUZV = 1; if (o.sink) d.SINK = 1;
      return mat(d, F_UV, { uniforms: { t1: { value: t1 }, t2: { value: t2 }, uTinte: { value: V3.apply(null, o.tinte || [1, 1, 1]) }, uNor: { value: o.nor === undefined ? 1 : o.nor }, uRep: { value: o.rep || 1 } }, lado: o.lado, color: o.color }); };
    /* triplanar: para lo que no tiene UV (troncos propios, la gruta, postes); el color de la textura solo da el detalle */
    const F_TRI = `uniform sampler2D t1,t2;uniform vec3 uTinte,uEmis;uniform float uEsc,uNor,uMusgo;
void main(){
#ifdef CORTE
 if(vU.x>0.)discard;
#endif
 vec3 n=normalize(vN);vec3 w=pow(abs(n),vec3(5.));w/=(w.x+w.y+w.z);
 vec3 rm=texture2D(t1,vP.xz*uEsc,8.).rgb+.012;
 vec3 d=clamp((texture2D(t1,vP.zy*uEsc).rgb*w.x+texture2D(t1,vP.xz*uEsc).rgb*w.y+texture2D(t1,vP.xy*uEsc).rgb*w.z)/rm,.4,2.1);
 vec3 alb=uTinte*vK*mix(vec3(1.),d,.85);float ao=1.;
#ifdef NORMAL
 vec4 a=texture2D(t2,vP.zy*uEsc),b=texture2D(t2,vP.xz*uEsc),cc=texture2D(t2,vP.xy*uEsc);
 n=normalize(n+(vec3(0.,a.y*2.-1.,a.x*2.-1.)*w.x+vec3(b.x*2.-1.,0.,b.y*2.-1.)*w.y+vec3(cc.x*2.-1.,cc.y*2.-1.,0.)*w.z)*uNor);ao=mix(1.,a.z*w.x+b.z*w.y+cc.z*w.z,.75);
#else
 float lu=dot(d,vec3(.33));vec3 g=vec3(dFdx(lu),dFdy(lu),0.);n=normalize(n-(dFdx(vP)*g.x+dFdy(vP)*g.y)*uNor*14.);
#endif
 alb=mix(alb,vec3(.13,.30,.06)*(.7+.6*dsN(vP.xz*.9)),uMusgo*smoothstep(.35,.85,n.y)*(.45+.55*dsN(vP.xz*.35+vP.y*.2)));
 vec3 c=dsLuz(n,alb,ao*vLz.a,smoothstep(0.,.6,vLz.a))+alb*vLz.rgb+uEmis;
 gl_FragColor=vec4(dsSal(dsNiebla(c,vP)),1.);}`;
    const tri = (t, o) => { o = o || {}; const d = {}, t1 = Array.isArray(t) ? t[0] : t, t2 = Array.isArray(t) ? t[1] : null; if (t2) d.NORMAL = 1; if (o.luzv) d.LUZV = 1; if (o.corte) d.CORTE = 1;
      return mat(d, F_TRI, { uniforms: { t1: { value: t1 }, t2: { value: t2 }, uTinte: { value: V3.apply(null, o.tinte || [.5, .4, .3]) }, uEmis: { value: V3(0, 0, 0) }, uEsc: { value: o.esc || .1 }, uNor: { value: o.nor === undefined ? 1 : o.nor }, uMusgo: { value: o.musgo || 0 } }, lado: o.lado, color: o.color }); };
    /* copa lejana: un bulto con moteado de hojas */
    const F_COPA = `void main(){float m=dsF(vP.xz*.33+vP.y*.21),m2=dsN(vP.xz*1.5+vP.y*1.1);vec3 alb=vK*mix(.55,1.3,m)*mix(.78,1.12,m2);
 vec3 n=normalize(vN+(vec3(dsN(vP.yz*.7),dsN(vP.xz*.7+3.),dsN(vP.xy*.7+7.))-.5)*1.1);float nl=dot(n,uSol);float dif=max(nl,0.)*.72+.28*smoothstep(-.7,1.,nl);
 float ao=mix(.4,1.,smoothstep(-.5,.7,vL.y));vec3 amb=mix(uSueloC,uCieloC,n.y*.5+.5);vec3 c=alb*(uSolC*dif*mix(.5,1.,ao)+amb*ao);gl_FragColor=vec4(dsSal(dsNiebla(c,vP)),1.);}`;
    const mCopa = mat({}, F_COPA, {});

    /* ================= por dónde pasa el vuelo ================= */
    const RU = [], HR = new Map(), CR = 24; for (let i = 0; i <= R.N; i += 3) { const p = R.P[i]; RU.push(p); const k = Math.floor(p.x / CR) * 4096 + Math.floor(p.z / CR); if (!HR.has(k)) HR.set(k, []); HR.get(k).push(p); }
    /* ¿cabe algo de `altura` metros en (x, z) sin meterse en el paso del Pteranodon? */
    /* las coladas del volcán (las mismas que pinta «lugares»): nada crece sobre la lava ni pegado a ella */
    const COLADAS = [[2.22, 23, 124, 4.2, 1], [2.56, 24, 132, 5, 4], [2.92, 23, 118, 3.8, 7], [1.62, 24, 126, 4.5, 9]], enLava = (x, z, m) => { const dx = x - LUG.volcan[0], dz = z - LUG.volcan[1], r = Math.hypot(dx, dz); if (r > 140) return false; const a0 = Math.atan2(dz, dx); for (let i = 0; i < 4; i++) { const q = COLADAS[i]; if (r < q[1] - 3 || r > q[2] + 6) continue; const az = q[0] + .2 * Math.sin(r * .055 + q[4]) * (r - q[1]) / (q[2] - q[1]) + .08 * Math.sin(r * .17 + q[4] * 2); let d = a0 - az; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) * r < q[3] + 5 + (m || 0)) return true; } return false; };
    const asienta = (x, z, e) => { const q = 1.2 * e; return Math.min(alto(x, z), alto(x + q, z), alto(x - q, z), alto(x, z + q), alto(x, z - q)) - e * .42; };   /* altura a la que una roca de tamaño e queda apoyada en toda su huella */
    const libre = (x, z, altura, margen) => { margen = margen || 10; const y0 = alto(x, z) + altura + 3.5, ix = Math.floor(x / CR), iz = Math.floor(z / CR); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = HR.get((ix + a) * 4096 + iz + b); if (!l) continue; for (let i = 0; i < l.length; i++) { const p = l[i]; if (p.y < y0 && Math.hypot(p.x - x, p.z - z) < margen) return false; } } return true; };
    const dRuta = (x, z) => { let m = 1e9; for (let i = 0; i < RU.length; i += 4) { const p = RU[i], d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z); if (d < m) m = d; } return Math.sqrt(m); };
    const dCanon = (x, z) => Math.min(c.dSeg(x, z, c.CAN[0][0], c.CAN[0][1], c.CAN[1][0], c.CAN[1][1]), c.dSeg(x, z, c.CAN[1][0], c.CAN[1][1], c.CAN[2][0], c.CAN[2][1]), Math.hypot(x - LUG.trex[0], z - LUG.trex[1]) - 4);
    const pend = (x, z, h) => Math.max(Math.abs(alto(x + 2, z) - h), Math.abs(alto(x, z + 2) - h));

    /* ================= sembrado por celdas ================= */
    const celdas = new Map(), especies = [];
    const especie = (niveles, cel) => { const e = { niveles, cel: (cel || 64) * (window.ORQ && ORQ.gafas ? 1.5 : 1), id: especies.length }; especies.push(e); return e; };
    const pon = (e, x, y, z, esc, ry, col, rx, rz, ey) => { const k = e.cel + ':' + Math.floor(x / e.cel) + ':' + Math.floor(z / e.cel); let q = celdas.get(k); if (!q) celdas.set(k, q = { cel: e.cel, por: new Map(), y0: 1e9, y1: -1e9, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 });
      let l = q.por.get(e); if (!l) q.por.set(e, l = []); l.push([x, y, z, esc, ry || 0, col || null, rx || 0, rz || 0, ey || esc]); q.y0 = Math.min(q.y0, y); q.y1 = Math.max(q.y1, y + esc * 4); q.x0 = Math.min(q.x0, x); q.x1 = Math.max(q.x1, x); q.z0 = Math.min(q.z0, z); q.z1 = Math.max(q.z1, z); };
    const QK = window.ORQ && ORQ.gafas ? .34 : 1;   /* en gafas el detalle fino llega menos lejos (tope: 500 000 triángulos por ojo) */
    const grupos = [], o3 = new T.Object3D(), kol = new T.Color();
    function construye() { celdas.forEach(q => { q.c = V3((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2, (q.z0 + q.z1) / 2); q.r = Math.hypot(q.x1 - q.x0, q.y1 - q.y0, q.z1 - q.z0) / 2 + 14; q.gr = [];
        q.por.forEach((l, e) => e.niveles.forEach(nv => { const ms = nv.partes.map(([geo, mate]) => { const im = new T.InstancedMesh(geo, mate, l.length); im.frustumCulled = false; im.name = 'e' + e.id + '.' + e.niveles.indexOf(nv);
              l.forEach((o, i) => { o3.position.set(o[0], o[1], o[2]); o3.rotation.set(o[6], o[4], o[7], 'YXZ'); o3.scale.set(o[3], o[8], o[3]); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); if (o[5]) im.setColorAt(i, kol.setRGB(o[5][0], o[5][1], o[5][2])); });
              im.instanceMatrix.needsUpdate = true; im.visible = false; W.add(im); return im; }); const g = { ms, d0: (nv.d0 || 0) * QK, d1: nv.d1 === undefined || nv.d1 > 800 ? 1e9 : nv.d1 * QK, q, on: false }; q.gr.push(g); grupos.push(g); })); q.por = null; }); }
    const frus = new T.Frustum(), pm = new T.Matrix4(), esf = new T.Sphere(); let nTic = 0;
    function recorta(pos) { const cam = c.op.cam; let conF = false; if (cam && cam.projectionMatrix) { const cs = cam.isArrayCamera && cam.cameras && cam.cameras.length ? null : cam; if (cs) { cs.updateMatrixWorld(); pm.multiplyMatrices(cs.projectionMatrix, cs.matrixWorldInverse).multiply(W.matrix); frus.setFromProjectionMatrix(pm); conF = true; } }
      celdas.forEach(q => { const d = Math.hypot(pos.x - q.c.x, pos.y - q.c.y, pos.z - q.c.z); let v = true; if (conF) { esf.center.copy(q.c); esf.radius = q.r; v = frus.intersectsSphere(esf); }
        for (let i = 0; i < q.gr.length; i++) { const g = q.gr[i], on = v && d >= g.d0 && d < g.d1; if (on !== g.on) { g.on = on; for (let k = 0; k < g.ms.length; k++) g.ms[k].visible = on; } } }); }

    /* ================= especies ================= */
    /* árboles de la selva (geometría propia): tronco curvo con ramas y copa de varios bultos frondosos, en tres niveles de detalle */
    const F_ARBOL = `varying vec2 vTa;uniform sampler2D tMap;
float dsCel(vec2 p){vec2 i=floor(p),f=fract(p);float d=1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=vec2(dsH(i+g),dsH(i+g+7.7));d=min(d,length(g+o-f));}return d;}
void main(){vec3 n=normalize(vN);vec3 c;
 if(vTa.x<.5){float s=dsN(vec2(atan(n.z,n.x)*2.5,vP.y*.55))*.55+dsN(vP.xz*2.6+vP.y)*.45;vec3 alb=mix(vec3(.10,.075,.055),vec3(.27,.21,.15),s);c=dsLuz(n,alb,mix(.55,1.,s)*mix(.45,1.,vTa.y),mix(.4,1.,vTa.y));}
 else{vec3 alb;float hueco=1.;
  if(vTa.x>1.5){vec4 t=texture2D(tMap,vU,-.8);if(t.a<.36)discard;float l=dot(t.rgb,vec3(.3,.5,.2));alb=vK*clamp(l/.27,.3,2.1)*mix(vec3(1.),t.rgb/max(l,.02)*vec3(.95,.62,1.5),.45);}
  else{vec3 an=abs(n);vec2 q=an.y>an.x&&an.y>an.z?vP.xz:(an.x>an.z?vP.zy:vP.xy);vec2 qa=fract(q*.62)*.46+.02,qb=fract(q.yx*.41+.37)*.46+vec2(.52,.52);vec4 ta=texture2D(tMap,qa),tb=texture2D(tMap,qb);float la=dot(ta.rgb,vec3(.3,.5,.2)),lb=dot(tb.rgb,vec3(.3,.5,.2));float ho=max(ta.a*clamp(la/.27,.5,1.7),tb.a*clamp(lb/.27,.5,1.7)*.85);alb=vK*mix(.5,1.,clamp(ho,0.,1.4));hueco=mix(.7,1.,clamp(ho,0.,1.));}
  alb=mix(alb,alb*vec3(1.2,1.2,.74),smoothstep(.1,.95,n.y)*.45);
  float nl=dot(n,uSol);float dif=max(nl,0.)*.78+.22*smoothstep(-.7,1.,nl);float ao=mix(.30,1.,smoothstep(0.,.85,vTa.y))*hueco;
  vec3 amb=mix(uSueloC,uCieloC,n.y*.5+.5);vec3 v=normalize(uCam-vP);float tras=pow(max(dot(-v,uSol),0.),3.)*.35;
  c=alb*(uSolC*(dif*mix(.4,1.,ao)+tras*vec3(.9,1.,.4))+amb*ao);}
 gl_FragColor=vec4(dsSal(dsNiebla(c,vP)),1.);}`;
    const mArbol = c.sm({ defines: { ARBOL: 1 }, uniforms: { uViento: { value: 0 }, uAlto: { value: 1 }, uEsf: { value: V3(0, 0, 0) }, tMap: { value: tRac } }, vertexShader: VERT, fragmentShader: GL + 'varying vec3 vP,vN,vK,vL;varying vec2 vU;varying vec4 vLz;\n' + F_ARBOL, side: T.DoubleSide });
    const ico = [0, 1, 2].map(d => { const g = new T.IcosahedronGeometry(1, d), p = g.attributes.position, m = new Map(), vs = [], ix = []; for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 1e4) + ',' + Math.round(p.getY(i) * 1e4) + ',' + Math.round(p.getZ(i) * 1e4); let j = m.get(k); if (j === undefined) { j = vs.length / 3; m.set(k, j); vs.push(p.getX(i), p.getY(i), p.getZ(i)); } ix.push(j); } g.dispose(); return { vs, ix }; });
    const n3 = (x, y, z) => (c.vn(x + y * .71 + 3.1, z - y * .53 + 1.7) + c.vn(y + z * .61 + 9.2, x - z * .47 + 4.3)) * .5;
    /* un árbol: tronco con raíces y ramas, bultos interiores oscuros y, encima, cartas de hojas con normal esférica (copa mullida, silueta de hojas de verdad) */
    /* un bulto de copa: núcleo oscuro y, encima, cartas de racimos de hojas con la normal de una esfera */
    function bulto(A, b, k, det, nC, tam, rn, y0, y1) { const pos = A.pos, nor = A.nor, uv = A.uv, ta = A.ta, idx = A.idx, I = ico[det - 1], b0 = pos.length / 3, ri = b[3] * (nC ? 1.02 : 1);
      /* copa mullida: cada bulto es una bola con lóbulos (como un brócoli pintado), no una esfera lisa */
      const lob = []; { const nl = 0; for (let i = 0; i < nl; i++) { let dx, dy, dz, l; do { dx = rn() * 2 - 1; dy = rn() * 2 - 1; dz = rn() * 2 - 1; l = dx * dx + dy * dy + dz * dz; } while (l > 1 || l < .05); l = Math.sqrt(l); lob.push([dx / l, dy / l * .8 + .2, dz / l, .75 + rn() * .5]); } }
      for (let i = 0; i < I.vs.length; i += 3) { const x = I.vs[i], y = I.vs[i + 1], z = I.vs[i + 2]; let m = 0, mj = -1; for (let j = 0; j < lob.length; j++) { const L = lob[j], d = x * L[0] + y * L[1] + z * L[2], w = d > 0 ? Math.pow(d, 7) * L[3] : 0; if (w > m) { m = w; mj = j; } }
        const kk = (lob.length ? .8 + .3 * m : 1) + .22 * (n3(x * 2.3 + k * 7, y * 2.3, z * 2.3) - .5), py = b[1] + (y < -.35 ? -.35 + (y + .35) * .5 : y) * ri * 1.0 * kk;
        pos.push(b[0] + x * ri * kk, py, b[2] + z * ri * kk); nor.push(x, y * .9 + .12, z); uv.push(0, 0); ta.push(1, cl((py - y0) / (y1 - y0), 0, 1)); }
      for (let i = 0; i < I.ix.length; i++) idx.push(b0 + I.ix[i]);
      if (lob.length) { const nv = I.vs.length / 3, ac = new Float32Array(nv * 3); for (let i = 0; i < I.ix.length; i += 3) { const ia = b0 + I.ix[i], ib = b0 + I.ix[i + 1], ic = b0 + I.ix[i + 2], ux = pos[ib * 3] - pos[ia * 3], uy = pos[ib * 3 + 1] - pos[ia * 3 + 1], uz = pos[ib * 3 + 2] - pos[ia * 3 + 2], wx = pos[ic * 3] - pos[ia * 3], wy = pos[ic * 3 + 1] - pos[ia * 3 + 1], wz = pos[ic * 3 + 2] - pos[ia * 3 + 2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; for (let j = 0; j < 3; j++) { const q = I.ix[i + j] * 3; ac[q] += nx; ac[q + 1] += ny; ac[q + 2] += nz; } }
        for (let i = 0; i < nv; i++) { const l = Math.hypot(ac[i * 3], ac[i * 3 + 1], ac[i * 3 + 2]) || 1, q = (b0 + i) * 3; nor[q] = nor[q] * .45 + ac[i * 3] / l * .55; nor[q + 1] = nor[q + 1] * .45 + ac[i * 3 + 1] / l * .55; nor[q + 2] = nor[q + 2] * .45 + ac[i * 3 + 2] / l * .55; } }
      for (let i = 0; i < nC; i++) { let dx, dy, dz, l; do { dx = rn() * 2 - 1; dy = rn() * 2 - 1; dz = rn() * 2 - 1; l = dx * dx + dy * dy + dz * dz; } while (l > 1 || l < .05 || dy / Math.sqrt(l) < -.55); l = Math.sqrt(l); dx /= l; dy /= l; dz /= l;
        const rad = b[3] * (.84 + rn() * .3), cx = b[0] + dx * rad, cy = b[1] + dy * rad * .82, cz = b[2] + dz * rad, n = V3(dx + (rn() - .5) * 1.1, dy + (rn() - .5) * 1.1 + .25, dz + (rn() - .5) * 1.1).normalize(), t = V3(rn() - .5, rn() - .5, rn() - .5).cross(n).normalize(), bt = n.clone().cross(t), sz = tam * (.8 + rn() * .5), c0 = pos.length / 3, fu = rn() < .5, fv = rn() < .5, qx = rn() < .5 ? 0 : .5, qy = rn() < .5 ? 0 : .5, hy = cl((cy - y0) / (y1 - y0), 0, 1);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, e]) => { pos.push(cx + (t.x * a + bt.x * e) * sz, cy + (t.y * a + bt.y * e) * sz, cz + (t.z * a + bt.z * e) * sz); nor.push(dx * .85 + n.x * .15, dy * .85 + n.y * .15 + .1, dz * .85 + n.z * .15); uv.push(qx + ((a > 0) !== fu ? .5 : 0), qy + ((e > 0) !== fv ? .5 : 0)); ta.push(2, hy); });
        idx.push(c0, c0 + 1, c0 + 2, c0 + 1, c0 + 3, c0 + 2); } }
    const geoDe = A => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(A.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(A.nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(A.uv, 2)); g.setAttribute('aT', new T.Float32BufferAttribute(A.ta, 2)); g.setIndex(A.idx); return g; };
    function arbolGeo(v, o) { const pos = [], nor = [], ta = [], uv = [], idx = [], A = { pos, nor, uv, ta, idx }, lados = o.lados, segs = o.segs, rn = c.semilla(991 + v.bultos.length * 17 + o.cartas);
      const tubo = (p0, p1, p2, r0, r1, sg) => { const b0 = pos.length / 3; for (let i = 0; i <= sg; i++) { const u = i / sg, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u, x = a * p0[0] + b * p1[0] + d * p2[0], y = a * p0[1] + b * p1[1] + d * p2[1], z = a * p0[2] + b * p1[2] + d * p2[2], r = mz(r0, r1, u);
          const tx = 2 * (1 - u) * (p1[0] - p0[0]) + 2 * u * (p2[0] - p1[0]), ty = 2 * (1 - u) * (p1[1] - p0[1]) + 2 * u * (p2[1] - p1[1]), tz = 2 * (1 - u) * (p1[2] - p0[2]) + 2 * u * (p2[2] - p1[2]), t = V3(tx, ty, tz).normalize(), n1 = V3(1, 0, .01).cross(t).normalize(), n2 = t.clone().cross(n1).normalize();
          for (let j = 0; j < lados; j++) { const an = j / lados * TAU, nx = n1.x * Math.cos(an) + n2.x * Math.sin(an), ny = n1.y * Math.cos(an) + n2.y * Math.sin(an), nz = n1.z * Math.cos(an) + n2.z * Math.sin(an); pos.push(x + nx * r, y + ny * r, z + nz * r); nor.push(nx, ny, nz); uv.push(0, 0); ta.push(0, cl(1.15 - y / v.copaY, .1, 1)); } }
        for (let i = 0; i < sg; i++) for (let j = 0; j < lados; j++) { const a = b0 + i * lados + j, b = b0 + i * lados + (j + 1) % lados, d = a + lados, e = b + lados; idx.push(a, b, d, b, e, d); } };
      const top = [v.inclina, v.copaY * .78, 0]; tubo([0, -.03, 0], [v.inclina * .2, v.copaY * .4, 0], top, v.r * 1.25, v.r * .6, segs);
      if (segs > 2) for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + .4; tubo([Math.cos(a) * v.r * .5, v.copaY * .2, Math.sin(a) * v.r * .5], [Math.cos(a) * v.r * 1.6, v.copaY * .05, Math.sin(a) * v.r * 1.6], [Math.cos(a) * v.r * 3.2, -.03, Math.sin(a) * v.r * 3.2], v.r * .5, v.r * .16, 3); }
      const bs = v.bultos.slice(0, o.bultos || 99); let y0 = 9, y1 = -9; bs.forEach(b => { y0 = Math.min(y0, b[1] - b[3] * .7); y1 = Math.max(y1, b[1] + b[3] * .9); });
      bs.forEach((b, k) => { if (segs > 1) tubo(top, [mz(top[0], b[0], .5), mz(top[1], b[1], .3), mz(top[2], b[2], .5)], [b[0], b[1] - b[3] * .2, b[2]], v.r * .5, v.r * .14, Math.max(2, segs - 2));
        bulto(A, b, k, o.det, o.cartas ? Math.round(o.cartas * (.6 + b[3] / .27 * .6)) : 0, b[3] * o.tam, rn, y0, y1);
        /* bultos hijos: bolas más pequeñas asomando por fuera, que dan la copa redonda y frondosa */
        for (let h = 0; h < (o.hijos || 0); h++) { const a = (h + rn() * .7) / o.hijos * TAU, e = -.15 + rn() * .95, ce = Math.cos(e), rr = b[3] * (.62 + rn() * .2), hb = [b[0] + Math.cos(a) * ce * rr, b[1] + Math.sin(e) * rr * .9, b[2] + Math.sin(a) * ce * rr, b[3] * (.46 + rn() * .2)];
          bulto(A, hb, k * 9 + h + 3, o.detH || 2, o.cartasH || 0, hb[3] * o.tam * 1.3, rn, y0, y1); } });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aT', new T.Float32BufferAttribute(ta, 2)); g.setIndex(idx); return g; }
    const VAR = [{ copaY: .74, inclina: .05, r: .043, bultos: [[.02, .80, 0, .27], [.25, .71, .06, .2], [-.24, .73, .1, .2], [.05, .70, -.26, .19], [-.06, .92, .03, .17], [.02, .72, .27, .17]] },
      { copaY: .58, inclina: -.06, r: .038, bultos: [[-.04, .62, 0, .2], [.12, .76, .05, .19], [-.12, .88, -.03, .16], [0, 1.0, 0, .115], [-.17, .68, .12, .14], [.14, .60, -.12, .13]] }];
    const eArb = selva.map(a => { const mh = hoja(a.th, { tinte: [6.0, 4.5, 12.5], viento: .1, alto: 1, esf: V3(a.copa[0], a.copa[1] - .12, a.copa[2]), ao: [.42, a.copa[1] - .3, .5] }), mt = conUV([a.tt, a.tn], { tinte: [1.25, 1.12, 1.0], sink: true }), mr = conUV(a.tr, { tinte: [1.1, 1.05, .95], sink: true, lado: T.DoubleSide });
      const n0 = { partes: [[a.m.tronco0, mt], [a.m.hojas0, mh], [a.m.ramas0, mr]], d0: 0, d1: 40 }, n1 = { partes: [[a.m.tronco1, mt], [a.m.hojas3, mh]], d0: 40, d1: 120 }, n2 = { partes: [[a.m.tronco2, mt], [a.m.hojas2, mh]], d0: 120, d1: 900 };
      /* en gafas (las distancias se multiplican por QK): cerca el nivel medio, luego el ligero y, de lejos, solo la copa */
      return especie(QK < 1 ? [{ partes: [[a.m.tronco1, n1.partes[0][1]], [a.m.hojas1, mh]], d0: 0, d1: 38 }, { partes: n1.partes, d0: 38, d1: 90 }, { partes: n2.partes, d0: 90, d1: 165 }, { partes: [[a.m.hojas4, mh]], d0: 165, d1: 270 }, { partes: [[a.m.hojas5, mh]], d0: 270, d1: 900 }] : [n0, n1, n2], QK < 1 ? 64 : 96); });
    if (QK < 1) eArb[2] = eArb[1] = eArb[0];   /* una especie menos: menos llamadas de dibujo */
    const VB = [{ copaY: .05, inclina: 0, r: .004, bultos: [[0, .5, 0, .5], [.42, .4, .1, .36], [-.36, .42, -.16, .38], [.05, .38, .42, .3]] }];
    /* sotobosque: matas con la hoja de los árboles, sin tronco, asentadas en el suelo */
    const mata = (a, n) => { const g = a.m['mata' + n].clone(); g.computeBoundingBox(); const b = g.boundingBox, al = b.max.y - b.min.y; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y - al * .2, -(b.min.z + b.max.z) / 2); g.scale(1.25 / al, .95 / al, 1.25 / al); return g; };
    const mMata = [selva[0], selva[2]].map(a => hoja(a.th, { tinte: [5.6, 4.3, 11.5], viento: .04, alto: 1, esf: V3(0, .1, 0), ao: [.38, 0, .6] }));
    const eArbu = especie(QK < 1 ? [{ partes: [[mata(selva[0], 1), mMata[0]]], d0: 0, d1: 36 }, { partes: [[mata(selva[0], 2), mMata[0]]], d0: 36, d1: 140 }] : [{ partes: [[mata(selva[0], 0), mMata[0]]], d0: 0, d1: 32 }, { partes: [[mata(selva[0], 1), mMata[0]]], d0: 32, d1: 150 }], 96);
    const mHel = hoja(tHel, { tinte: [1.3, 1.9, .8], viento: .02, alto: .4, ao: [.55, 0, .3] }), mCal = hoja(tCal, { tinte: [1.4, 1.8, .9], viento: .015, alto: .4, ao: [.55, 0, .3] }), mAnt = hoja(tAnt, { tinte: [1.4, 1.7, 1.0], viento: .015, alto: .5, ao: [.55, 0, .3] });
    const eHel = especie([{ partes: [[piezas.helecho1, mHel]], d0: 0, d1: 50 }]), eCal = especie([{ partes: [[piezas.calatea1, mCal]], d0: 0, d1: 55 }]), eAnt = especie([{ partes: [[piezas.anturio1, mAnt]], d0: 0, d1: 55 }]);
    const mRoca = tri(c.tRoca, { tinte: [.56, .47, .37], esc: .13, nor: 1.2, musgo: .55 });
    const pz = (n, k, tinte, d1, d2, dy) => { const a = cc0[n], mt = conUV([a.tc, a.tn], { tinte }), g = a.m.map(x => { const y = x.clone(); y.scale(k, k, k); if (dy) y.translate(0, dy, 0); return y; }); return especie([{ partes: [[g[0], mt]], d0: 0, d1 }, { partes: [[g[1], mt]], d0: d1, d1: d2 }], 96); };
    const eRoca = [pz('roca2', 2.5, [1.05, 1, .95], 46, 240, .3), pz('roca3', 2.2, [1.05, 1, .95], 46, 240, .3)], eTronco = pz('tronco1', 1, [1.1, 1.05, 1], 40, 170), eRaiz = pz('raiz1', 1, [1.1, 1.05, 1], 14, 170);
    /* copas lejanas, fuera del anillo */
    const gCopa = (() => { const I = ico[0], pos = [], nor = [], ta = [], uvc = [], ixc = I.ix.slice(); for (let i = 0; i < I.vs.length; i += 3) { uvc.push(0, 0); const x = I.vs[i], y = I.vs[i + 1], z = I.vs[i + 2], k = 1 + .36 * (n3(x * 2.1, y * 2.1, z * 2.1) - .5); pos.push(x * k, Math.max(y, -.35) * k * .78, z * k); nor.push(x, y * .9 + .12, z); ta.push(1, cl(y * .6 + .5, 0, 1)); }
      { const rn = c.semilla(4242); for (let i = 0; i < 9; i++) { let dx = rn() * 2 - 1, dy = rn() * .9 + .05, dz = rn() * 2 - 1, l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l; const n = V3(dx + (rn() - .5), dy + (rn() - .5) + .3, dz + (rn() - .5)).normalize(), t = V3(rn() - .5, rn() - .5, rn() - .5).cross(n).normalize(), bt = n.clone().cross(t), sz = .6, c0 = pos.length / 3; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, e]) => { pos.push(dx * 1.02 + (t.x * a + bt.x * e) * sz, dy * .8 + (t.y * a + bt.y * e) * sz, dz * 1.02 + (t.z * a + bt.z * e) * sz); nor.push(dx, dy + .1, dz); uvc.push((i % 2) * .5 + (a > 0 ? .5 : 0), (i % 3 ? .5 : 0) + (e > 0 ? .5 : 0)); ta.push(2, cl(dy * .6 + .5, 0, 1)); }); ixc.push(c0, c0 + 1, c0 + 2, c0 + 1, c0 + 3, c0 + 2); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(ta, 2)); g.setAttribute('uv', new T.Float32BufferAttribute(uvc, 2)); g.setIndex(ixc); return g; })();
    const eCopa = especie([{ partes: [[gCopa, mArbol]], d0: 0, d1: 1e9 }], 256);

    /* ---------- palmeras: tronco curvo y penacho de hojas (geometría propia) ---------- */
    const palma = (() => { const tronco = (alt, curva, NA, NL) => { const pos = [], nor = [], uv = [], idx = []; for (let k = 0; k <= NA; k++) { const t = k / NA, r = .30 - .13 * t + .09 * Math.exp(-t * 9) + .02 * Math.sin(t * 46), x = curva * t * t * alt, y = alt * t - .3;
            for (let j = 0; j <= NL; j++) { const a = j / NL * TAU; pos.push(x + Math.cos(a) * r, y, Math.sin(a) * r); nor.push(Math.cos(a), .1, Math.sin(a)); uv.push(j / NL * 2, t * alt * .45); } if (k) for (let j = 0; j < NL; j++) { const a = (k - 1) * (NL + 1) + j, b = a + NL + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; };
        const penacho = (alt, curva, nh, seg, porSeg, r0) => { const pos = [], nor = [], colr = [], idx = [], O = V3(curva * alt, alt - .3, 0), d = V3(0, 0, 0), lado = V3(0, 0, 0), up = V3(0, 1, 0), p = V3(0, 0, 0), nrm = V3(0, 0, 0), a_ = V3(0, 0, 0), b_ = V3(0, 0, 0), rn = c.semilla(77 + nh * 13 + seg);
            const quad = (A, B, C, D, c1, c2) => { const b0 = pos.length / 3; nrm.copy(B).sub(A).cross(a_.copy(C).sub(A)).normalize(); if (nrm.y < 0) nrm.negate(); [A, B, C, D].forEach((v, i) => { pos.push(v.x, v.y, v.z); nor.push(nrm.x, nrm.y, nrm.z); const cc = i < 2 ? c1 : c2; colr.push(cc[0], cc[1], cc[2]); }); idx.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2); };
            for (let h = 0; h < nh; h++) { const az = h * 2.399 + rn() * .5, viejo = h / nh, el0 = 1.25 - viejo * 1.3 + (rn() - .5) * .2, largo = (3.3 + rn()) * (.8 + .2 * Math.sin(viejo * 3.1)), cae = .9 + viejo * 1.1; let el = el0; p.copy(O); const pts = [p.clone()];
              for (let k = 1; k <= seg; k++) { el -= cae / seg * (.5 + k / seg); d.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)); p.addScaledVector(d, largo / seg); pts.push(p.clone()); }
              for (let k = 0; k < seg; k++) { const A = pts[k], Bp = pts[k + 1]; d.copy(Bp).sub(A).normalize(); lado.copy(d).cross(up).normalize();
                quad(A.clone().addScaledVector(lado, -.04), A.clone().addScaledVector(lado, .04), Bp.clone().addScaledVector(lado, -.03), Bp.clone().addScaledVector(lado, .03), [.36, .42, .12], [.36, .44, .12]);
                for (let j = 0; j < porSeg; j++) { const t = (k + (j + .5) / porSeg) / seg, base = b_.copy(A).lerp(Bp, (j + .5) / porSeg).clone(), ll = (.25 + 1.05 * Math.sin(Math.PI * Math.min(1, t * .92 + .1))) * (.85 + rn() * .25), an = largo / seg / porSeg * .66;
                  [-1, 1].forEach(sdo => { const pt = base.clone().addScaledVector(lado, sdo * ll * .93).addScaledVector(d, ll * .34); pt.y -= ll * (.38 + viejo * .3) + rn() * .08; const g1 = [.10, .30, .05], g2 = [.20, .46, .08];
                    quad(base.clone().addScaledVector(d, -an), base.clone().addScaledVector(d, an), pt.clone().addScaledVector(d, -an * .25), pt.clone().addScaledVector(d, an * .25), g1, g2); }); } } }
            /* cocos */
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); g.setIndex(idx); return g; };
        const mTro = conUV(tPal, { tinte: [1.25, 1.05, .85] }), mPen = hoja(null, { tinte: [.72, .8, .62], viento: .16, alto: 11, color: true, ao: [.8, 0, 1] });
        return [[9.5, .16, 13], [11.5, -.10, 14]].map(([alt, curva, nh]) => especie([{ partes: [[tronco(alt, curva, 10, 8), mTro], [penacho(alt, curva, nh, 7, 2), mPen]], d0: 0, d1: 95 }, { partes: [[tronco(alt, curva, 4, 6), mTro], [penacho(alt, curva, 9, 4, 1), mPen]], d0: 95, d1: 900 }], 96)); })();

    /* ================= siembra ================= */
    const CLAROS = P.claros || [], enClaro = (x, z) => { for (let i = 0; i < CLAROS.length; i++) if (Math.hypot(x - CLAROS[i][0], z - CLAROS[i][1]) < CLAROS[i][2]) return true; return false; };
    const zonaLibre = (x, z, h) => { if (h < NIVEL + .9 || enClaro(x, z)) return false; if (Math.hypot(x - LUG.volcan[0], z - LUG.volcan[1]) < 76) return false; if (enLava(x, z)) return false; if (Math.hypot(x - LUG.arbol[0], z - LUG.arbol[1]) < 37) return false; if (Math.hypot(x - LUG.est[0], z - LUG.est[1]) < 21) return false; if (dCanon(x, z) < 13) return false; if (c.rio(x, z) < 3.5) return false; if (x > 146 && Math.abs(z + 25) < 22 && x < 168) return false; return true; };
    let nArb = 0, nCopa = 0, nPal = 0, nPla = 0, nRoc = 0;
    const TONO = [[.105, .235, .05], [.08, .20, .055], [.14, .26, .05], [.07, .19, .075], [.165, .265, .05], [.095, .22, .085]], SOLX = .52 / .74, SOLZ = -.36 / .74, FLOR = [[.62, .20, .34], [.70, .40, .10]];
    for (let gx = -480; gx <= 480; gx += 12.5) for (let gz = -480; gz <= 480; gz += 12.5) { const x = gx + rr(-5, 5), z = gz + rr(-5, 5), r = Math.hypot(x, z); if (r > 480) continue; const h = alto(x, z); if (!zonaLibre(x, z, h)) continue;
      const dR = dRuta(x, z), lejos = dR > 150 && r > 215, k = rr(.8, 1.15);
      if (lejos) { if (rnd() > .42 || pend(x, z, h) > 3.6) continue; const e = rr(7, 12), v = TONO[Math.floor(rnd() * TONO.length)]; pon(eCopa, x, h + e * .4, z, e, rr(0, TAU), [v[0] * k, v[1] * k, v[2] * k], 0, 0, e * rr(.8, 1.15)); nCopa++; continue; }
      const bosque = fbm(x * .013 + 70, z * .013 + 20, 3), dens = r < 152 ? (bosque > .5 ? .9 : bosque > .43 ? .45 : .1) : .8; if (rnd() > dens) continue; if (pend(x, z, h) > 2.6) continue; if (enLava(x, z, 9)) continue;
      const e = rr(13, 25) * (r < 152 ? 1 : .9); if (!libre(x, z, e * 1.02, 6 + e * .3)) continue; const fl = rnd() < .012, v = fl ? FLOR[Math.floor(rnd() * 2)] : TONO[Math.floor(rnd() * TONO.length)];
      pon(eArb[Math.floor(rnd() * 3)], x, h - Math.min(3, pend(x, z, h) * 1.25), z, e, rr(0, TAU), [v[0] * k, v[1] * k, v[2] * k], 0, 0, e * rr(.85, 1.1)); c.sombra(x, z, e * .42, .4); c.sombra(x + SOLX * e * .7, z + SOLZ * e * .7, e * .5, .55); nArb++; }
    /* sotobosque: arbustos en los bordes del bosque, al pie de los farallones y junto al vuelo */
    let nArbu = 0; for (let gx = -230; gx <= 230; gx += 6.5) for (let gz = -230; gz <= 230; gz += 6.5) { const x = gx + rr(-3, 3), z = gz + rr(-3, 3), r = Math.hypot(x, z); if (r > 232) continue; const h = alto(x, z); if (!zonaLibre(x, z, h)) continue; const bosque = fbm(x * .013 + 70, z * .013 + 20, 3), s = pend(x, z, h); if (s > 3) continue;
      const pr = (bosque > .43 ? .34 : bosque > .38 ? .2 : .03) + (s > 1 ? .2 : 0); if (rnd() > pr) continue; const e = rr(2.2, 5.2); if (!libre(x, z, e, 5)) continue; const v = TONO[Math.floor(rnd() * TONO.length)], k = rr(.8, 1.2);
      const ry = rr(0, TAU), ey = e * rr(.7, 1.05); if (s > 1.25) continue;   /* en las laderas de roca no hay arbustos: quedaban colgando */
      pon(eArbu, x, h - e * (.1 + s * .09), z, e, ry, [v[0] * k, v[1] * k, v[2] * k], 0, 0, ey); c.sombra(x + SOLX * e * .3, z + SOLZ * e * .3, e * .7, .4); nArbu++; }
    /* el cañón de la salida de la gruta: matas, helechos y piedras al pie de las paredes (antes era un pasillo de tierra pelada) */
    c.vestirCanon = () => { for (let k = 0; k < 2; k++) { const a = c.CAN[k], b = c.CAN[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
        for (let d = 0; d < L; d += 2.2) for (let lado = -1; lado <= 1; lado += 2) { const u = d + rr(-1, 1), w = lado * rr(9, 14.5), x = mz(a[0], b[0], u / L) + nx * w, z = mz(a[1], b[1], u / L) + nz * w; if (Math.abs(x - LUG.trex[0]) < 23 && z > 164) continue; if (enClaro(x, z)) continue; const h = alto(x, z), sl = pend(x, z, h), t = rnd();
          if (t < .34) { if (sl < 1.5 && libre(x, z, 3, 5.5)) { const e = rr(1.4, 2.6), v = TONO[Math.floor(rnd() * TONO.length)], kk = rr(.85, 1.2); pon(eArbu, x, h - e * (.1 + sl * .09), z, e, rr(0, TAU), [v[0] * kk, v[1] * kk, v[2] * kk], 0, 0, e * rr(.75, 1.05)); c.sombra(x, z, e * .7, .4); } }
          else if (t < .62) { if (libre(x, z, 1.5, 4)) ponPlanta(x, z); }
          else if (t < .78) ponRoca(x, z, rr(.6, 1.5)); } } };
    /* palmeras junto al agua y alrededor de la estación */
    const ponPalma = (x, z, prob) => { if (enClaro(x, z)) return; const h = alto(x, z); if (h < NIVEL + .35 || h > 7 && prob < 2) return; if (rnd() > prob) return; if (pend(x, z, h) > 2.2) return; const e = rr(.85, 1.3); if (!libre(x, z, 12.5 * e, 11)) return; const k = rr(.85, 1.15); pon(palma[Math.floor(rnd() * 2)], x, h, z, e, rr(0, TAU), [k, k, k], rr(-.07, .07), rr(-.07, .07)); c.sombra(x, z, 4.5 * e, .22); nPal++; };
    for (let gx = -80; gx <= 165; gx += 7) for (let gz = -60; gz <= 125; gz += 7) { const x = gx + rr(-3, 3), z = gz + rr(-3, 3), d = c.rio(x, z); if (d > 1.2 && d < 17) ponPalma(x, z, .34 * ss(17, 4, d) + .08); }
    for (let i = 0; i < 26; i++) { const a = rr(0, TAU), d = rr(17, 34); ponPalma(LUG.est[0] + Math.cos(a) * d, LUG.est[1] + Math.sin(a) * d, 3); }
    /* plantas del suelo: donde el vuelo pasa bajo y en los lugares */
    const ponPlanta = (x, z) => { if (enClaro(x, z) && rnd() < .8) return; const h = alto(x, z); if (h < NIVEL + .15 || pend(x, z, h) > 2.6) return; if (Math.hypot(x - LUG.volcan[0], z - LUG.volcan[1]) < 76) return; if (enLava(x, z)) return; const t = rnd(), k = rr(.8, 1.2), col = [k * rr(.85, 1.1), k, k * rr(.8, 1.1)];
      if (t < .55) pon(eHel, x, h, z, rr(1.7, 3.4), rr(0, TAU), col); else if (t < .8) pon(eCal, x, h, z, rr(1.6, 3.0), rr(0, TAU), col); else pon(eAnt, x, h, z, rr(1.5, 2.6), rr(0, TAU), col); nPla++; };
    for (let i = 0; i <= R.N; i += 2) { const p = R.P[i], f = R.F[i], l = Math.hypot(f.x, f.z) || 1, s = i * R.ds; if (s > R.sBoca - 2 && s < R.sB - 4) continue; for (let k = 0; k < 2; k++) { const lat = rr(3, 34) * (rnd() < .5 ? -1 : 1), x = p.x - f.z / l * lat, z = p.z + f.x / l * lat, h = alto(x, z); if (p.y - h > 17) continue; if (rnd() < .62) ponPlanta(x, z); } }
    [[LUG.arbol, 9, 30, 70], [LUG.trex, 12, 22, 46], [LUG.est, 14, 24, 40], [[140, -25], 13, 26, 46], [LUG.lago, 25, 36, 50]].forEach(([o, r0, r1, n]) => { for (let i = 0; i < n; i++) { const a = rr(0, TAU), d = rr(r0, r1); ponPlanta(o[0] + Math.cos(a) * d, o[1] + Math.sin(a) * d); } });
    /* rocas: al pie de los farallones, en las orillas y en el cañón */
    const ponRoca = (x, z, e, hundida) => { if (enClaro(x, z)) return; const q = Math.max(1.3, .85 * e), h = Math.min(alto(x, z), alto(x + q, z), alto(x - q, z), alto(x, z + q), alto(x, z - q)); const pe = pend(x, z, alto(x, z)); if (pe > 1.5 || (pe > 1 && e > 2) || !libre(x, z, 1.2 * e, 6 + e)) return; const k = rr(.8, 1.15); pon(eRoca[Math.floor(rnd() * 2)], x, h - e * (hundida === undefined ? .4 : hundida + .12) - e * pe * .22, z, e, rr(0, TAU), [k, k * rr(.95, 1.02), k * rr(.9, 1)], rr(-.12, .12), rr(-.12, .12), e * rr(.7, 1.1)); c.sombra(x, z, 1.6 * e, .3); nRoc++; };
    c.vestirCanon();
    /* la falda del volcán junto al vuelo: peñascos, troncos quemados y matas ralas sobre la ceniza (antes era una ladera pelada) */
    { const v = V3(0, 0, 0), w = V3(0, 0, 0); for (let sd = 1070; sd < 1275; sd += 2.1) for (let lado = -1; lado <= 1; lado += 2) for (let banda = 0; banda < 3; banda++) { const lat = lado * (banda === 0 ? rr(6, 13) : banda === 1 ? rr(13, 26) : rr(26, 48)); R.en(sd + rr(-1, 1), 0, 0, v); R.en(sd + 1.5, 0, 0, w); const tx = w.x - v.x, tz = w.z - v.z, tl = Math.hypot(tx, tz) || 1, x = v.x - tz / tl * lat, z = v.z + tx / tl * lat, h = alto(x, z), sl = pend(x, z, h), t = rnd();
        if (Math.hypot(x - LUG.volcan[0], z - LUG.volcan[1]) > 112 || h < NIVEL + .5 || sl > 2.2 || enLava(x, z)) continue;
        if (t < .3 && libre(x, z, 3, 7)) { const e = rr(.9, 2.6), k = rr(.5, .75); pon(eRoca[Math.floor(rnd() * 2)], x, asienta(x, z, e), z, e, rr(0, TAU), [k, k * .95, k * .92], rr(-.1, .1), rr(-.1, .1), e * rr(.8, 1.2)); c.sombra(x, z, 1.5 * e, .3); }
        else if (t < .4 && sl < .5 && libre(x, z, 3, 7)) { const e = rr(3, 5), k = rr(.4, .6); pon(rnd() < .6 ? eTronco : eRaiz, x, asienta(x, z, 1.2) + .35, z, e, rr(0, TAU), [k, k * .9, k * .85], 0, 0, e); }
        else if (t < .62 && libre(x, z, 3, 6)) { const e = rr(1.4, 3), k = rr(.8, 1.1); pon(eArbu, x, h - e * (.12 + sl * .1), z, e, rr(0, TAU), [.16 * k, .19 * k, .05 * k], 0, 0, e * rr(.7, 1)); c.sombra(x, z, e * .7, .35); } } }
    /* el desfiladero que cruza el cerro: selva colgada de las paredes, matas y helechos en el fondo y peñascos caídos */
    if (R.desfiladero) { const v = V3(0, 0, 0), w = V3(0, 0, 0); for (let sd = R.sIn - 22; sd < R.sOut + 12; sd += 1.7) for (let lado = -1; lado <= 1; lado += 2) for (let banda = 0; banda < 3; banda++) { const lat = lado * (banda === 0 ? rr(4.5, 8.5) : banda === 1 ? rr(9, 16) : rr(16, 30)); R.en(sd + rr(-.8, .8), 0, 0, v); R.en(sd + 1.5, 0, 0, w); const tx = w.x - v.x, tz = w.z - v.z, tl = Math.hypot(tx, tz) || 1, x = v.x - tz / tl * lat, z = v.z + tx / tl * lat, h = alto(x, z), sl = pend(x, z, h), t = rnd(), tn = TONO[Math.floor(rnd() * TONO.length)], kk = rr(.85, 1.2), col = [tn[0] * kk, tn[1] * kk, tn[2] * kk];
        if (banda === 0) { if (t < .45) ponPlanta(x, z); else if (t < .7 && libre(x, z, 2.5, 5.5)) { const e = rr(1.3, 2.3); pon(eArbu, x, h - e * .15, z, e, rr(0, TAU), col, 0, 0, e * rr(.75, 1)); c.sombra(x, z, e * .7, .4); } else if (t < .82 && libre(x, z, 2, 6)) { const e = rr(.7, 1.5), k = rr(.8, 1.1); pon(eRoca[Math.floor(rnd() * 2)], x, asienta(x, z, e), z, e, rr(0, TAU), [k, k, k * .95], rr(-.1, .1), rr(-.1, .1), e * rr(.8, 1.1)); c.sombra(x, z, 1.5 * e, .3); } }
        else if (banda === 1) { if (t < .55 && libre(x, z, 4, 6.5)) { const e = rr(2.2, 4.2); pon(eArbu, x, h - e * (.12 + sl * .1), z, e, rr(0, TAU), col, 0, 0, e * rr(.8, 1.05)); } else if (t < .9 && libre(x, z, 9, 8)) { const e = rr(7, 11); pon(eArb[Math.floor(rnd() * 3)], x, h - Math.min(3.5, sl * 1.6), z, e, rr(0, TAU), col, 0, 0, e * rr(.85, 1.1)); } }
        else { if (t < .5 && libre(x, z, 12, 9)) { const e = rr(10, 17); pon(eArb[Math.floor(rnd() * 3)], x, h - Math.min(3.5, sl * 1.5), z, e, rr(0, TAU), col, 0, 0, e * rr(.85, 1.1)); c.sombra(x, z, e * .42, .4); } else if (t < .85) { const e = rr(2.5, 5); pon(eArbu, x, h - e * (.12 + sl * .1), z, e, rr(0, TAU), col, 0, 0, e * rr(.8, 1.05)); } } } }
    for (let gx = -250; gx <= 250; gx += 9) for (let gz = -250; gz <= 250; gz += 9) { const x = gx + rr(-4, 4), z = gz + rr(-4, 4), h = alto(x, z); if (h < NIVEL + .2 || Math.hypot(x - LUG.est[0], z - LUG.est[1]) < 20) continue; const s = pend(x, z, h), dr = c.rio(x, z), dc = dCanon(x, z);
      if (s > .9 && s < 2.4 && h < 34 && rnd() < .2) ponRoca(x, z, rr(1.6, 4.2), .3); else if (dr > .5 && dr < 5 && rnd() < .16) ponRoca(x, z, rr(.7, 1.9), .35); else if (dc > 7 && dc < 15 && rnd() < .5) ponRoca(x, z, rr(1.2, 3.4)); else if (s < 1 && rnd() < .012 && dRuta(x, z) < 90) ponRoca(x, z, rr(1, 2.6), .4);
      /* troncos caídos y raíces viejas en el suelo de la selva, cerca del recorrido */
      else if (s < .45 && h > NIVEL + .6 && rnd() < .05 && dRuta(x, z) > 5 && dRuta(x, z) < 45 && !enClaro(x, z) && libre(x, z, 3.5, 7)) { const lg = rnd() < .6, e = lg ? rr(3.2, 5.6) : rr(2.6, 4.4), k = rr(.85, 1.1); pon(lg ? eTronco : eRaiz, x, Math.min(h, alto(x + 1.5, z), alto(x - 1.5, z), alto(x, z + 1.5), alto(x, z - 1.5)) - e * .03, z, e, rr(0, TAU), [k, k, k], 0, 0, e); c.sombra(x, z, e * .6, .3); } }

    /* ================= el Árbol Milenario ================= */
    const ARBOL = (() => { const cx = LUG.arbol[0], cz = LUG.arbol[1], y0 = alto(cx, cz) - 2.2, ALT = 27, NA = 34, NS = 44, pos = [], idx = [];
      const eje = yy => [cx + Math.sin(yy * .09) * 1.3, cz + Math.cos(yy * .07 + 1) * 1.0];
      for (let i = 0; i <= NA + 4; i++) { const t = Math.min(1, i / NA), yy = t * ALT, [ex, ez] = eje(yy), cup = i > NA ? (i - NA) / 4 : 0; const r0 = (2.7 + 5.8 * Math.exp(-yy / 3.1) + .35 * Math.sin(yy * .45)) * Math.sqrt(1 - cup * cup * .97);
        for (let j = 0; j < NS; j++) { const a = j / NS * TAU, raiz = Math.pow(.5 + .5 * Math.cos(7 * a + yy * .12 + 1.3), 1.6), rad = r0 * (1 + .5 * Math.exp(-yy / 4.2) * raiz + .16 * (fbm(Math.cos(a) * 2.2 + 9, Math.sin(a) * 2.2 + yy * .16, 3) - .5) + .05 * Math.cos(13 * a + yy * .5));
          pos.push(ex + Math.cos(a) * rad, y0 + yy + cup * 1.6, ez + Math.sin(a) * rad); } }
      for (let i = 0; i < NA + 4; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS, d = a + NS, e = b + NS; idx.push(a, d, b, b, d, e); }
      /* ramas: tubos sobre una curva */
      const rama = (p0, p1, p2, p3, r0, r1, seg, lados) => { const b0 = pos.length / 3, cur = new T.CubicBezierCurve3(p0, p1, p2, p3), up = V3(0, 1, 0), t = V3(0, 0, 0), n = V3(0, 0, 0), bn = V3(0, 0, 0);
        for (let i = 0; i <= seg; i++) { const u = i / seg, p = cur.getPoint(u); cur.getTangent(u, t); n.crossVectors(t, Math.abs(t.y) > .95 ? V3(1, 0, 0) : up).normalize(); bn.crossVectors(t, n).normalize(); const r = mz(r0, r1, Math.pow(u, .8)) * (1 + .12 * Math.sin(u * 9 + p.x));
          for (let j = 0; j < lados; j++) { const a = j / lados * TAU; pos.push(p.x + (n.x * Math.cos(a) + bn.x * Math.sin(a)) * r, p.y + (n.y * Math.cos(a) + bn.y * Math.sin(a)) * r, p.z + (n.z * Math.cos(a) + bn.z * Math.sin(a)) * r); } }
        for (let i = 0; i < seg; i++) for (let j = 0; j < lados; j++) { const a = b0 + i * lados + j, b = b0 + i * lados + (j + 1) % lados, d = a + lados, e = b + lados; idx.push(a, b, d, b, e, d); }
        { const c0 = pos.length / 3, p = cur.getPoint(1); pos.push(p.x, p.y, p.z); for (let j = 0; j < lados; j++) idx.push(b0 + seg * lados + j, b0 + seg * lados + (j + 1) % lados, c0); } return cur; };
      const racimos = [], lianas = [], NR = 8;
      for (let k = 0; k < NR; k++) { const a = k / NR * TAU + rr(-.2, .2), yb = rr(19, 24.5), [ex, ez] = eje(yb), Rf = rr(15, 21), sube = rr(5, 11), p0 = V3(ex + Math.cos(a) * 1.2, y0 + yb, ez + Math.sin(a) * 1.2), p3 = V3(cx + Math.cos(a) * Rf, y0 + yb + sube, cz + Math.sin(a) * Rf);
        const p1 = V3(ex + Math.cos(a) * Rf * .35, y0 + yb + sube * .15 + 3, ez + Math.sin(a) * Rf * .35), p2 = V3(cx + Math.cos(a + .25) * Rf * .75, y0 + yb + sube * 1.05, cz + Math.sin(a + .25) * Rf * .75), cur = rama(p0, p1, p2, p3, 1.55, .32, 12, 10);
        racimos.push([cur.getPoint(.55), rr(4.4, 5.4)], [cur.getPoint(.82), rr(4.6, 5.8)], [p3, rr(4.2, 5.2)]);
        [-1, 1].forEach(sg => { const q0 = cur.getPoint(.5), a2 = a + sg * rr(.6, 1.0), l = rr(7, 11), q3 = V3(q0.x + Math.cos(a2) * l, q0.y + rr(2, 6), q0.z + Math.sin(a2) * l), cu2 = rama(q0, V3(mz(q0.x, q3.x, .4), q0.y + 2.5, mz(q0.z, q3.z, .4)), V3(mz(q0.x, q3.x, .8), q3.y + 1, mz(q0.z, q3.z, .8)), q3, .7, .18, 8, 7); racimos.push([q3, rr(3.8, 5)], [cu2.getPoint(.6), rr(3.4, 4.4)]); });
        for (let j = 0; j < 4; j++) { const u = rr(.35, .98), p = cur.getPoint(u); lianas.push([p.x + rr(-.4, .4), p.y - .4, p.z + rr(-.4, .4), rr(5, 13)]); } }
      { const [ex, ez] = eje(ALT), p0 = V3(ex, y0 + ALT - 2, ez), p3 = V3(ex + 2, y0 + ALT + 9, ez - 1.5); rama(p0, V3(ex - 1.5, y0 + ALT + 2, ez + 1), V3(ex + 2.5, y0 + ALT + 6, ez), p3, 1.7, .4, 8, 10); racimos.push([p3, 5.6], [V3(ex - 3, y0 + ALT + 5, ez + 4), 5.4], [V3(ex + 5, y0 + ALT + 4, ez + 3), 5.2], [V3(ex - 2, y0 + ALT + 4, ez - 6), 5.2]); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new T.Mesh(g, tri(tRam, { tinte: [.24, .175, .12], esc: .085, nor: 1.4, musgo: .8 })); m.frustumCulled = false; W.add(m);
      /* la copa: bultos de hojas como los de la selva, a lo grande */
      { const A = { pos: [], nor: [], uv: [], ta: [], idx: [] }, rn = c.semilla(5150), todos = []; racimos.forEach(([p, e]) => { todos.push([p.x, p.y + e * .25, p.z, e * 1.12]); const q2 = [p.x + rr(-3.5, 3.5), p.y + rr(-1.5, 2.2), p.z + rr(-3.5, 3.5), e * .85]; if (QK === 1 || todos.length % 6 < 2) todos.push(q2); /* en gafas, un tercio de los racimos menores */ });
        /* cada racimo es una copa de hoja real (la de los árboles de la selva), a lo grande */
        const a = selva[0], g = a.m[QK < 1 ? 'hojas4' : 'hojas1'].clone(); g.translate(-a.copa[0], -a.copa[1], -a.copa[2]); g.computeBoundingBox(); const kr = 1 / Math.max(g.boundingBox.max.x, g.boundingBox.max.z, -g.boundingBox.min.x, -g.boundingBox.min.z); g.scale(kr, kr * .8, kr);
        const mc = hoja(a.th, { tinte: [6.0, 4.5, 12.5], viento: .02, alto: 1, esf: V3(0, -.35, 0), ao: [.4, -.7, 1.1] }), im = new T.InstancedMesh(g, mc, todos.length), o = new T.Object3D(); todos.forEach((b, k) => { o.position.set(b[0], b[1], b[2]); o.rotation.set(0, rn() * TAU, 0); o.scale.setScalar(b[3] * 1.25); o.updateMatrix(); im.setMatrixAt(k, o.matrix); const q = .85 + rn() * .3; im.setColorAt(k, kol.setRGB(.105 * q, .225 * q, .05 * q)); }); im.frustumCulled = false; W.add(im); }
      /* lianas que cuelgan de las ramas */
      { const pos2 = [], nor2 = [], col2 = [], idx2 = [], q = (A, B, C, D, c1) => { const b0 = pos2.length / 3; [A, B, C, D].forEach(v => { pos2.push(v[0], v[1], v[2]); nor2.push(0, .4, 1); col2.push(c1[0], c1[1], c1[2]); }); idx2.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2); };
        for (let i = 0; i < 14; i++) { const y = -i / 14, y1 = -(i + 1) / 14, sx = Math.sin(i * 1.3) * .012; q([sx - .006, y, 0], [sx + .006, y, 0], [sx - .006, y1, 0], [sx + .006, y1, 0], [.20, .30, .08]); const s = i % 2 ? 1 : -1, w = .05; q([sx, y - .01, 0], [sx + s * w, y - .035, .012], [sx, y - .045, 0], [sx + s * w * .8, y - .075, .012], [.13, .40, .07]); q([sx, y - .03, 0], [sx - s * w * .6, y - .05, -.02], [sx, y - .06, 0], [sx - s * w * .5, y - .085, -.02], [.18, .47, .09]); }
        const gl2 = new T.BufferGeometry(); gl2.setAttribute('position', new T.Float32BufferAttribute(pos2, 3)); gl2.setAttribute('normal', new T.Float32BufferAttribute(nor2, 3)); gl2.setAttribute('color', new T.Float32BufferAttribute(col2, 3)); gl2.setIndex(idx2);
        const ml = hoja(null, { tinte: [1.5, 1.5, 1.4], viento: .5, alto: 1, colgante: true, color: true }), il = new T.InstancedMesh(gl2, ml, lianas.length * 2); il.frustumCulled = false; let k = 0;
        lianas.forEach(l => { for (let j = 0; j < 2; j++) { o3.position.set(l[0], l[1], l[2]); o3.rotation.set(0, rr(0, TAU), 0); o3.scale.set(l[3] * 1.6, l[3], l[3] * 1.6); o3.updateMatrix(); il.setMatrixAt(k++, o3.matrix); } }); il.instanceMatrix.needsUpdate = true; W.add(il); }
      c.sombra(cx, cz, 30, .5); c.sombra(cx + SOLX * 22, cz + SOLZ * 22, 36, .6); c.pinta(cx, cz, 16, 1);
      for (let i = 0; i < 16; i++) { const a = rr(0, TAU), d = rr(8.5, 13); ponRoca(cx + Math.cos(a) * d, cz + Math.sin(a) * d, rr(.8, 1.8), .3); }
      return { y0, ALT, racimos }; })();

    c.mat = { hoja, conUV, tri, mat, VERT }; c.piezas = piezas; c.tex = { tHoj, tRam, tTro, tHel, tRoca, tPal, tMad, tPaj, tBam }; c.siembra = { asienta, especie, pon, eRoca, eTronco, eRaiz, eHel, eCal, eAnt, palma, eArb, ponRoca, ponPlanta }; c.libre = libre; c.dRuta = dRuta; c.dCanon = dCanon; c.pend = pend; c.arbol = ARBOL; c.rr = rr; c.rnd = rnd;
    c.alFinal = c.alFinal || []; c.alFinal.push(() => { construye(); c.cuenta = { arboles: nArb, arbustos: nArbu, copas: nCopa, palmeras: nPal, plantas: nPla, rocas: nRoc, celdas: celdas.size, grupos: grupos.length }; });
    return { avanza(dt, t, pos) { if ((nTic++ & 3) === 0 || dt === 0) recorta(pos); }, quita() {} };
  };
})();
