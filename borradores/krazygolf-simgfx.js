/* MSGAME · KRAZYGOLF · imagen del SIMULADOR (v38.0) · mediaservi.com · GPL-3.0
   Todo propio sobre Three r149 (sin complementos):
   · Calidad automática 0/1/2 según el aparato (renderizador, memoria, núcleos, pantalla); &cal=0|1|2 la fuerza.
     Además, resolución dinámica: si los fotogramas no llegan, baja la resolución por pasos; si sobran, la sube.
   · Cielo HDR con sol, halo, bruma y nubes; de él sale el mapa de entorno (PMREM) para los reflejos de los materiales PBR.
   · Agua con fresnel, reflejo del cielo, ondas y brillo del sol.
   · Hierba densa por instancias, mecida por el viento en el propio shader.
   · Posprocesado (nivel 2): render HDR con antialias → desenfoque a media resolución → profundidad de campo, bloom suave,
     tone mapping ACES, viñeta y un punto de gradación.
   · Trazado de la bola en cinta luminosa que mira siempre a la cámara. */
(function () {
  'use strict';
  const KGX = window.KGX = { n: 1, pr: 1, prMax: 1, post: null };
  /* ---------- calidad ---------- */
  KGX.decide = r => {
    const q = (location.search.match(/[?&]cal=([012])/) || [])[1]; let gpu = '';
    try { const gl = r.getContext(), ex = gl.getExtension('WEBGL_debug_renderer_info'); gpu = String(ex ? gl.getParameter(ex.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); } catch (e) {}
    const soft = /swiftshader|llvmpipe|software|basic render|mali-[4t][0-9]{2}\b|adreno \(tm\) [3-5][0-9]{2}\b|powervr|videocore/i.test(gpu), tactil = matchMedia('(pointer: coarse)').matches, mem = navigator.deviceMemory || 8, cpu = navigator.hardwareConcurrency || 4,
      grande = /nvidia|geforce|rtx|radeon|amd|apple m[1-9]|apple gpu|arc\b|iris xe/i.test(gpu), webgl2 = !!r.capabilities.isWebGL2;
    let n = soft ? 0 : (tactil || mem < 4 || cpu < 4) ? 1 : grande && webgl2 ? 2 : 1; if (tactil && (mem < 3 || cpu < 6)) n = 0; if (/[?&]sala=1/.test(location.search) && n > 1) n = 1;
    if (q !== undefined) n = +q; KGX.n = n; KGX.gpu = gpu; KGX.prMax = Math.min(devicePixelRatio || 1, n === 2 ? 2 : n === 1 ? 1.5 : 1); KGX.pr = KGX.prMax; return n; };
  /* resolución dinámica: media de los últimos fotogramas */
  let acu = 0, nf = 0, cambio = 0;
  KGX.gobierna = (r, dt, t) => {
    if (!dt || /[?&]prueba=1/.test(location.search)) return; acu += dt; nf++; if (acu < 2) return; const fps = nf / acu; acu = 0; nf = 0; if (t - cambio < 3) return;
    let p = KGX.pr; if (fps < 42 && p > .6) p = Math.max(.6, p - .2); else if (fps > 57 && p < KGX.prMax) p = Math.min(KGX.prMax, p + .1);
    if (p !== KGX.pr) { KGX.pr = p; cambio = t; r.setPixelRatio(p); if (KGX.post) KGX.post.talla(r); } KGX.fps = fps; };
  /* ---------- cielo ---------- */
  const NOISE = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}`;
  const CIELO_F = `uniform vec3 uSol,uZen,uHor,uBaj;uniform float uT,uNub,uHdr;varying vec3 vDir;${NOISE}
    vec3 cielo(vec3 d){float h=d.y;vec3 c=mix(uHor,uZen,pow(clamp(h,0.,1.),.42));c=mix(c,uBaj,clamp(-h*5.,0.,1.));
      float s=max(dot(d,uSol),0.);c+=vec3(1.,.86,.62)*(pow(s,6.)*.22+pow(s,32.)*.35)*uHdr+vec3(1.,.95,.85)*pow(s,1400.)*40.*uHdr;
      c+=vec3(.9,.92,1.)*pow(1.-abs(h),12.)*.12;return c;}
    void main(){vec3 d=normalize(vDir);vec3 c=cielo(d);
      if(uNub>0.&&d.y>0.){vec2 p=d.xz/(d.y+.12)*.9+vec2(uT*.006,uT*.002);float n=fbm(p*1.3);float cov=smoothstep(.5,.78,n)*uNub;
        float sol=pow(max(dot(d,uSol),0.),4.);vec3 nc=mix(vec3(.78,.81,.88),vec3(1.06,1.03,1.),smoothstep(.5,.9,n))+vec3(1.,.9,.7)*sol*.6;c=mix(c,nc*uHdr*1.05,cov*smoothstep(0.,.18,d.y));}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`;
  KGX.cielo = (T, o) => {
    const u = { uSol: { value: o.sol.clone() }, uZen: { value: new T.Color(o.zen) }, uHor: { value: new T.Color(o.hor) }, uBaj: { value: new T.Color(o.baj) }, uT: { value: 0 }, uNub: { value: o.nub === undefined ? .8 : o.nub }, uHdr: { value: 1 } };
    const m = new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vDir;void main(){vDir=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: CIELO_F });
    const me = new T.Mesh(new T.SphereGeometry(1, 48, 24), m); me.scale.setScalar(2000); me.frustumCulled = false; me.renderOrder = -10; me.userData.u = u; return me; };
  /* mapa de entorno a partir del cielo (sin nubes) para los reflejos PBR */
  KGX.entorno = (r, T, cielo) => {
    try { const sc = new T.Scene(), c2 = cielo.clone(); c2.material = cielo.material.clone(); c2.material.uniforms = T.UniformsUtils.clone(cielo.material.uniforms); c2.material.uniforms.uNub.value = 0; c2.material.uniforms.uHdr.value = .7; c2.scale.setScalar(100); sc.add(c2);
      const tm = r.toneMapping, oe = r.outputEncoding; r.toneMapping = T.NoToneMapping; r.outputEncoding = T.LinearEncoding; const pm = new T.PMREMGenerator(r), rt = pm.fromScene(sc, 0, .1, 300); pm.dispose(); r.toneMapping = tm; r.outputEncoding = oe; c2.geometry.dispose(); c2.material.dispose(); return rt.texture; } catch (e) { return null; } };
  /* ---------- agua ---------- */
  KGX.agua = (T, o) => {
    const u = T.UniformsUtils.merge([T.UniformsLib.fog, { uT: { value: 0 }, uSol: { value: o.sol.clone() }, uZen: { value: new T.Color(o.zen) }, uHor: { value: new T.Color(o.hor) }, uHondo: { value: new T.Color(o.hondo) }, uClaro: { value: new T.Color(o.claro) } }]);
    const m = new T.ShaderMaterial({ uniforms: u, fog: true, transparent: true,
      vertexShader: `varying vec3 vW;
        #include <fog_pars_vertex>
        void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
        }`,
      fragmentShader: `uniform float uT;uniform vec3 uSol,uZen,uHor,uHondo,uClaro;varying vec3 vW;
        #include <fog_pars_fragment>
        void main(){vec2 p=vW.xz;float t=uT;
          vec2 g=vec2(0.);g+=vec2(.8,.3)*cos(dot(p,vec2(.8,.3))*.9+t*1.3)*.18;g+=vec2(-.4,.9)*cos(dot(p,vec2(-.4,.9))*1.7+t*1.9)*.11;g+=vec2(.6,-.7)*cos(dot(p,vec2(.6,-.7))*3.1+t*2.6)*.06;g+=vec2(.2,.95)*cos(dot(p,vec2(.2,.95))*6.3+t*3.7)*.035;
          vec3 n=normalize(vec3(-g.x,1.,-g.y));vec3 v=normalize(cameraPosition-vW);float fr=.02+.98*pow(1.-max(dot(n,v),0.),5.);
          vec3 r=reflect(-v,n);float h=max(r.y,0.);vec3 sky=mix(uHor,uZen,pow(h,.45));float s=pow(max(dot(r,uSol),0.),320.)*14.+pow(max(dot(r,uSol),0.),18.)*.25;
          vec3 c=mix(mix(uHondo,uClaro,.35),sky,fr)+vec3(1.,.93,.8)*s;
          gl_FragColor=vec4(c,.94);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
          #include <fog_fragment>
        }` });
    const me = new T.Mesh(new T.PlaneGeometry(o.tam || 5000, o.tam || 5000, 1, 1), m); me.rotation.x = -Math.PI / 2; me.userData.u = u; return me; };
  /* ---------- hierba por instancias ---------- */
  KGX.hierba = (T, n, sitio, o) => {
    if (n <= 0) return null; const P = [], C = [], N = [], hojas = 5;
    for (let i = 0; i < hojas; i++) { const a = i / hojas * Math.PI * 2 + .4 * i, r = .05 + (i % 2) * .05, cx = Math.cos(a) * r, cz = Math.sin(a) * r, w = .035, al = .32 + (i % 3) * .1, ox = Math.cos(a + 1.57) * w, oz = Math.sin(a + 1.57) * w, ix = Math.cos(a) * .09, iz = Math.sin(a) * .09;
      P.push(cx - ox, 0, cz - oz, cx + ox, 0, cz + oz, cx + ix, al, cz + iz); C.push(.42, .55, .3, .42, .55, .3, 1.15, 1.2, .72); for (let k = 0; k < 3; k++) N.push(0, 1, 0); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    const mat = o.pbr ? new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .9, metalness: 0 }) : new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
    const U = { uT: { value: 0 }, uW: { value: new T.Vector2(o.viento[0], o.viento[1]) } }; mat.userData.U = U;
    mat.onBeforeCompile = sh => { sh.uniforms.uT = U.uT; sh.uniforms.uW = U.uW; sh.vertexShader = 'uniform float uT;uniform vec2 uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      vec2 ip=vec2(instanceMatrix[3][0],instanceMatrix[3][2]);float k=position.y*position.y*3.;float o=sin(uT*1.9+ip.x*.21+ip.y*.17)*.5+sin(uT*3.1+ip.x*.5)*.25;
      transformed.x+=(o*.09+uW.x*.012)*k;transformed.z+=(o*.05+uW.y*.012)*k;
      #endif`); };
    const im = new T.InstancedMesh(g, mat, n), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3(), col = new T.Color(); let k = 0, intentos = 0;
    while (k < n && intentos < n * 4) { intentos++; const r = sitio(); if (!r) continue; e.set((Math.random() - .5) * .25, Math.random() * 6.3, (Math.random() - .5) * .25); q.setFromEuler(e); const sc = r.s * (.7 + Math.random() * .6); M.compose(p.set(r.x, r.y, r.z), q, s.set(sc, sc * (.8 + Math.random() * .5), sc)); im.setMatrixAt(k, M); col.set(r.c); col.offsetHSL((Math.random() - .5) * .03, 0, (Math.random() - .5) * .08); im.setColorAt(k, col); k++; }
    im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false; im.userData.U = U; return im; };
  /* ---------- trazado: cinta que mira a la cámara ---------- */
  KGX.traza = (T, N, color) => {
    const g = new T.BufferGeometry(), pos = new Float32Array(N * 2 * 3), al = new Float32Array(N * 2), idx = [];
    for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('al', new T.BufferAttribute(al, 1)); g.setIndex(idx); g.setDrawRange(0, 0);
    const m = new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(color) }, uK: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, blending: T.AdditiveBlending,
      vertexShader: 'attribute float al;varying float vA;void main(){vA=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 uC;uniform float uK;varying float vA;void main(){gl_FragColor=vec4(uC*uK,vA);\n#include <encodings_fragment>\n}' });
    const me = new T.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 8; const P = []; const v = new T.Vector3(), tg = new T.Vector3(), sd = new T.Vector3();
    me.userData = { P, limpia() { P.length = 0; g.setDrawRange(0, 0); }, pon(x, y, z) { if (P.length < N) P.push([x, y, z]); },
      actualiza(cam) { const n = P.length; if (n < 2) { g.setDrawRange(0, 0); return; } for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; tg.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); v.set(cam.position.x - P[i][0], cam.position.y - P[i][1], cam.position.z - P[i][2]); const d = v.length(); sd.crossVectors(tg, v).normalize().multiplyScalar(Math.max(.03, d * .0042)); const f = Math.min(1, i / 6) * (.35 + .65 * i / n);
          pos[i * 6] = P[i][0] + sd.x; pos[i * 6 + 1] = P[i][1] + sd.y; pos[i * 6 + 2] = P[i][2] + sd.z; pos[i * 6 + 3] = P[i][0] - sd.x; pos[i * 6 + 4] = P[i][1] - sd.y; pos[i * 6 + 5] = P[i][2] - sd.z; al[i * 2] = al[i * 2 + 1] = f; }
        g.attributes.position.needsUpdate = true; g.attributes.al.needsUpdate = true; g.setDrawRange(0, (n - 1) * 6); } };
    return me; };
  /* ---------- posprocesado (nivel 2) ---------- */
  KGX.posInicia = (r, T) => {
    if (!r.capabilities.isWebGL2) return null; const P = { T };
    const rtOpt = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true };
    P.rt = new T.WebGLRenderTarget(4, 4, Object.assign({ samples: 4 }, rtOpt)); P.rt.depthTexture = new T.DepthTexture(4, 4); P.rt.depthTexture.type = T.UnsignedIntType;
    P.a = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }); P.b = P.a.clone();
    const VS = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
    P.blur = new T.ShaderMaterial({ uniforms: { tA: { value: null }, uD: { value: new T.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: 'uniform sampler2D tA;uniform vec2 uD;varying vec2 vU;void main(){vec3 c=texture2D(tA,vU).rgb*.227;c+=(texture2D(tA,vU+uD*1.385).rgb+texture2D(tA,vU-uD*1.385).rgb)*.316;c+=(texture2D(tA,vU+uD*3.231).rgb+texture2D(tA,vU-uD*3.231).rgb)*.07;gl_FragColor=vec4(min(c,vec3(40.)),1.);}' });
    P.fin = new T.ShaderMaterial({ uniforms: { tC: { value: null }, tB: { value: null }, tD: { value: null }, uN: { value: .3 }, uF: { value: 3000 }, uFoco: { value: 10 }, uDof: { value: 0 }, uBloom: { value: .5 }, uVin: { value: .32 } },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tC,tB,tD;uniform float uN,uF,uFoco,uDof,uBloom,uVin;varying vec2 vU;
        float lin(float z){return uN*uF/(uF-z*(uF-uN));}
        void main(){vec3 c=texture2D(tC,vU).rgb,b=texture2D(tB,vU).rgb;float d=lin(texture2D(tD,vU).r);
          float coc=clamp(abs(d-uFoco)/max(d,.001)*1.6,0.,1.)*uDof;c=mix(c,b,smoothstep(0.,1.,coc));
          c+=max(b-vec3(1.),vec3(0.))*uBloom;
          vec2 q=vU-.5;c*=1.-dot(q,q)*uVin*1.6;c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.16);c=c*(1.+.08*(c-.18));
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <encodings_fragment>
        }` });
    P.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); P.quad = new T.Mesh(new T.PlaneGeometry(2, 2), P.fin); P.quad.frustumCulled = false; P.sc = new T.Scene(); P.sc.add(P.quad);
    P.talla = r2 => { const s = new T.Vector2(); r2.getDrawingBufferSize(s); const w = Math.max(2, s.x | 0), h = Math.max(2, s.y | 0); P.rt.setSize(w, h); P.rt.depthTexture.image.width = w; P.rt.depthTexture.image.height = h; P.a.setSize(w >> 1, h >> 1); P.b.setSize(w >> 1, h >> 1); P.w = w; P.h = h; };
    P.pinta = (r2, sc, cam, o) => {
      if (!P.w) P.talla(r2); r2.setRenderTarget(P.rt); r2.render(sc, cam);
      P.quad.material = P.blur; P.blur.uniforms.tA.value = P.rt.texture; P.blur.uniforms.uD.value.set(1.6 / P.a.width, 0); r2.setRenderTarget(P.a); r2.render(P.sc, P.cam);
      P.blur.uniforms.tA.value = P.a.texture; P.blur.uniforms.uD.value.set(0, 1.6 / P.a.height); r2.setRenderTarget(P.b); r2.render(P.sc, P.cam);
      P.blur.uniforms.tA.value = P.b.texture; P.blur.uniforms.uD.value.set(2.8 / P.a.width, 0); r2.setRenderTarget(P.a); r2.render(P.sc, P.cam);
      P.blur.uniforms.tA.value = P.a.texture; P.blur.uniforms.uD.value.set(0, 2.8 / P.a.height); r2.setRenderTarget(P.b); r2.render(P.sc, P.cam);
      const U = P.fin.uniforms; U.tC.value = P.rt.texture; U.tB.value = P.b.texture; U.tD.value = P.rt.depthTexture; U.uN.value = cam.near; U.uF.value = cam.far; U.uFoco.value = o.foco; U.uDof.value = o.dof; U.uBloom.value = o.bloom === undefined ? .5 : o.bloom;
      P.quad.material = P.fin; r2.setRenderTarget(null); r2.render(P.sc, P.cam); };
    return P; };
  /* ---------- textura de detalle del césped (procedural) ---------- */
  KGX.detalle = (T, tam) => {
    const c = document.createElement('canvas'); c.width = c.height = tam; const q = c.getContext('2d'); q.fillStyle = '#ededed'; q.fillRect(0, 0, tam, tam); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < tam * tam / 6; i++) { const v = 175 + r() * 80 | 0; q.fillStyle = `rgba(${v},${v},${v},${.25 + r() * .3})`; const x = r() * tam, y = r() * tam; q.fillRect(x, y, 1 + r() * 1.5, 2 + r() * 3); }
    for (let i = 0; i < 40; i++) { q.fillStyle = `rgba(${r() < .5 ? 255 : 120},${r() < .5 ? 255 : 120},${r() < .5 ? 255 : 120},.05)`; q.beginPath(); q.arc(r() * tam, r() * tam, 10 + r() * tam * .15, 0, 6.3); q.fill(); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; };
})();
