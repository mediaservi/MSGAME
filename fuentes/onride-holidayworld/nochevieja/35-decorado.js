    /* =====================================================================================================
       DECORADO DE CINE · la imagen de cada ciudad se proyecta, desde la cámara con que está encuadrada, sobre un
       suelo, un telón de fondo y unos pocos volúmenes (torres, edificios, recortes). Al moverse el viajero hay
       paralaje real entre ellos. Lo que la imagen no ve (detrás de una torre) sale de una segunda imagen rellenada;
       los fuegos de la imagen se encienden y se apagan por zonas, el agua riela y entre la gente saltan destellos.
       ===================================================================================================== */
    const NFG = 18;
    /* las imágenes de las nueve ciudades se piden al empezar: cuando llega cada ciudad ya están en memoria */
    let NV_PRE = 0; const NV_PRECARGA = X => { if (NV_PRE) return; NV_PRE = 1; Object.keys(DEC).forEach(id => ['.jpg', '-b.jpg', '-m.png'].forEach(s => { const i = new Image(); i.src = X.PK + 'nochevieja/' + id + s + (X.QV || ''); })); };
    const DECORADO = (K, id) => {
      NV_PRECARGA(X); const d = DEC[id], W = d.W, H = d.H, g = K.g, DMAX = 4000;
      const P = new T.PerspectiveCamera(2 * Math.atan(Math.tan(d.hf * PI / 360) * H / W) * 180 / PI, W / H, 1, 9000);
      const FOC = W / 2 / Math.tan(d.hf * PI / 360), PIT = d.pit !== undefined ? d.pit * PI / 180 : -Math.atan((H / 2 - d.hor) / FOC);
      P.position.set(0, d.h, 0); P.rotation.set(PIT, -PI / 2, 0, 'YXZ'); P.updateMatrixWorld(true); P.updateProjectionMatrix();
      const VP = new T.Matrix4().multiplyMatrices(P.projectionMatrix, P.matrixWorldInverse);
      const rayo = (px, py) => new T.Vector3(px / W * 2 - 1, 1 - py / H * 2, .5).unproject(P).sub(P.position).normalize();
      const suelo = (px, py) => { const r = rayo(px, py), k = -d.h / r.y; return new T.Vector3(r.x * k, 0, r.z * k); };
      const enPlanoX = (px, py, x) => { const r = rayo(px, py), k = x / r.x; return new T.Vector3(x, d.h + r.y * k, r.z * k); };
      const altoEn = (px, py, dist) => { const r = rayo(px, py); return d.h + r.y * dist / Math.hypot(r.x, r.z); };
      /* geometría: todo en una malla (aK: 0 suelo, 2 volumen) más el telón aparte, que se funde con el cielo por arriba */
      const pos = [], tip = [];
      const mete = (geo, k) => { const q = geo.index ? geo.toNonIndexed() : geo, a = q.attributes.position.array; for (let i = 0; i < a.length; i++) pos.push(a[i]); for (let i = 0; i < a.length / 3; i++) tip.push(k); geo.dispose(); if (q !== geo) q.dispose(); };
      const caja = (x, y, zz, sx, sy, sz, ry) => { const q = new T.BoxGeometry(sx, sy, sz); if (ry) q.rotateY(ry); q.translate(x, y, zz); mete(q, 2); };
      const D = suelo(W / 2, d.tel).x;
      { const q = new T.CircleGeometry(D + 2, 72); q.rotateX(-PI / 2); mete(q, 0); }
      (d.cajas || []).forEach(c => { const b = suelo(c.b[0], c.b[1]), dist = Math.hypot(b.x, b.z), an = Math.abs(suelo(c.b[0] + c.an / 2, c.b[1]).z - suelo(c.b[0] - c.an / 2, c.b[1]).z), hT = altoEn(c.b[0], c.top, dist);
        caja(b.x + an / 2, hT / 2, b.z, an, hT, an);
        if (c.ap) { const hA = altoEn(c.b[0], c.ap, dist), q = new T.ConeGeometry(an * .8, hA - hT, 4, 1); q.rotateY(PI / 4); q.translate(b.x + an / 2, hT + (hA - hT) / 2, b.z); mete(q, 2); } });
      (d.muros || []).forEach(c => { const a = suelo(c.a[0], c.a[1]), b = suelo(c.b[0], c.b[1]), h = altoEn(c.b[0], c.top, Math.hypot(b.x, b.z)), s = Math.sign(b.z) || 1, L = Math.hypot(b.x - a.x, b.z - a.z) + 40, ry = -Math.atan2(b.z - a.z, b.x - a.x);
        const ux = (b.x - a.x) / (L - 40), uz = (b.z - a.z) / (L - 40), cx = b.x - ux * L / 2, cz = b.z - uz * L / 2, nx = -uz * s * Math.sign(ux || 1), nz = ux * s * Math.sign(ux || 1), f = c.fondo || 60;
        caja(cx + nx * f / 2, h / 2, cz + nz * f / 2, L, h, f, ry); });
      (d.cartas || []).forEach(c => { const x = suelo(c.b[0], c.b[1]).x, sh = new T.Shape(); c.pol.forEach((p, i) => { const v = enPlanoX(p[0], p[1], x); i ? sh.lineTo(v.z, v.y) : sh.moveTo(v.z, v.y); });
        const q = new T.ShapeGeometry(sh); q.rotateY(-PI / 2); q.translate(x, 0, 0); mete(q, 2); });
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('aK', new T.Float32BufferAttribute(tip, 1));
      const ALT = D * 1.1, gt = new T.CylinderGeometry(D, D, ALT, 96, 1, true); gt.translate(0, ALT / 2 - D * .04, 0); gt.setAttribute('aK', new T.Float32BufferAttribute(new Float32Array(gt.attributes.position.count).fill(1), 1));
      /* profundidad vista desde la cámara de la imagen: dice qué ve la imagen y qué queda tapado */
      const RT = new T.WebGLRenderTarget(1024, 576, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: true });
      { const mp = new T.ShaderMaterial({ uniforms: { uPP: { value: P.position } }, side: T.DoubleSide,
          vertexShader: 'varying vec3 vL; void main(){ vL=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
          fragmentShader: 'uniform vec3 uPP; varying vec3 vL; void main(){ float v=min(distance(vL,uPP)/' + DMAX + '.,.9999)*255.; gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.); }' });
        const sc = new T.Scene(), m1 = new T.Mesh(geo, mp), m2 = new T.Mesh(gt, mp); m1.frustumCulled = m2.frustumCulled = false; sc.add(m1); sc.add(m2);
        const R = X.GLR; if (R) { const rt0 = R.getRenderTarget(), xe = R.xr.enabled, c0 = new T.Color(), a0 = R.getClearAlpha(); R.getClearColor(c0);
        R.xr.enabled = false; R.setRenderTarget(RT); R.setClearColor(0xffff00, 1); R.clear(); R.render(sc, P); R.setRenderTarget(rt0); R.setClearColor(c0, a0); R.xr.enabled = xe; } mp.dispose(); }
      const carga = (f, srgb, lista) => { const t = new T.TextureLoader().load(X.PK + 'nochevieja/' + f + (X.QV || ''), lista); if (srgb) t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.anisotropy = srgb ? 4 : 1; return t; };
      let uni; const tA = carga(id + '.jpg', 1, t => { if (uni) uni.uA.value = t; else tA.lista = 1; }), tB = carga(id + '-b.jpg', 1), tM = carga(id + '-m.png', 0);
      const fg = []; for (let i = 0; i < NFG; i++) { const f = (d.fuegos || [])[i]; fg.push(f ? new T.Vector4(f[0] / W, 1 - f[1] / H, f[2] / H, f[3]) : new T.Vector4(0, 0, 0, 0)); }
      uni = { uA: { value: tA.lista ? tA : tB }   /* mientras llega la imagen grande se ve la pequeña */, uB: { value: tB }, uM: { value: tM }, uD: { value: RT.texture }, uVP: { value: VP }, uPP: { value: P.position }, uFg: { value: fg }, uWH: { value: new T.Vector2(W, H) }, uVivo: { value: 1 }, uFi: { value: d.hf * PI / 360 }, uOp: { value: new T.Vector3(d.amb === undefined ? .16 : d.amb, d.plano ? 1 : 0, d.plano === 'agua' ? 2 : d.agua ? 1 : 0) }, uRD: { value: D }, uTelV: { value: .8 * (1 - d.tel / H) } };
      const VS = `attribute float aK; varying vec3 vL; varying float vK; void main(){ vL=position; vK=aK; gl_Position=projectionMatrix*viewMatrix*uDir*vec4(position,1.); }`;
      const FS = `
        uniform sampler2D uA,uB,uM,uD; uniform mat4 uVP; uniform vec3 uPP; uniform vec4 uFg[${NFG}]; uniform vec2 uWH; uniform float uVivo; uniform float uFi; uniform vec3 uOp; uniform float uRD; uniform float uTelV; varying vec3 vL; varying float vK;
        vec2 nvUV(vec3 p, out float f){ float az=atan(p.z,p.x); f=max(abs(az)-uFi,0.); if(f>0.){ float a2=uFi-abs(mod(az+uFi,4.*uFi)-2.*uFi), r=length(p.xz); p=vec3(cos(a2)*r,p.y,sin(a2)*r); } vec4 q=uVP*vec4(p,1.); return q.xy/max(q.w,.001)*.5+.5; }
        void main(){
          float tel=step(.5,vK)*step(vK,1.5), sue=step(vK,.5), vol=step(1.5,vK);
          /* fuera del abanico de la imagen, el telón (y el agua) siguen con la imagen en espejo: panorama completo alrededor */
          vec3 pl=vL; float az=atan(vL.z,vL.x), fx=max(abs(az)-uFi,0.), plg=max(tel,sue*uOp.y);
          if(plg>.5&&fx>0.){ float a2=uFi-abs(mod(az+uFi,4.*uFi)-2.*uFi), r=length(vL.xz); pl=vec3(cos(a2)*r,vL.y,sin(a2)*r); }
          vec4 q=uVP*vec4(pl,1.); vec2 uv=q.xy/max(q.w,.001)*.5+.5;
          if(plg<.5) fx=max(max(-uv.x,uv.x-1.),0.);
          vec2 u=vec2(mix(clamp(uv.x,.003,.997),uv.x,vol),mix(clamp(uv.y,.003,.997),clamp(uv.y,-uTelV,.997),sue));
          float fy=max(-uv.y,0.)*sue;   /* bajo el borde inferior, el suelo sigue en espejo (la calle o el agua continúan bajo el viajero) */
          if(sue>.5&&uOp.y<.5&&fx>.045) discard;   /* en tierra, a los lados del encuadre manda la ciudad de alrededor */
          vec3 m=texture2D(uM,u).rgb;
          u+=m.g*uVivo*(1.-vol)*vec2(sin(u.y*520.+uT*4.6)+sin(u.x*310.-uT*3.1),sin(u.x*440.+uT*3.9))*.0011;
          float lado=step(.5,plg)*step(1e-4,fx); vec3 a=lado>.5?texture2D(uB,u,sue*2.2).rgb*(1.-.55*sue)*sst(3.1416,2.8,abs(az)):texture2D(uA,u).rgb;   /* a los lados, la imagen en espejo y sin sus monumentos (no se repiten) */
          float dm=dot(texture2D(uD,u).rg,vec2(1.,1./255.))*${DMAX}., dist=distance(vL,uPP), oc=step(dm*1.06+3.,dist)*step(fx,0.)*step(fy,0.);
          vec3 b=vol>.5?texture2D(uA,u,4.5).rgb*.42:texture2D(uB,u).rgb;
          a=mix(a,b,oc);
          /* los fuegos de la imagen nacen, se abren y se apagan, cada uno a su ritmo */
          float e=uOp.x, luz=0.;
          if(m.r>.01||lado>.5)
          for(int i=0;i<${NFG};i++){ vec4 f=uFg[i]; if(f.z<=0.) continue; float tt=mod(uT+float(i)*1.93,f.w), dd=length((u-f.xy)*vec2(uWH.x/uWH.y,1.))/f.z;
            float ab=1.-exp(-tt*3.2), br=exp(-tt*1.25)*sst(0.,.07,tt);
            e+=sst(ab*1.06,ab*1.06-.14,dd)*br*sst(1.12,.82,dd)*1.75; luz+=br; }
          a*=mix(1.+.05*luz*uVivo,mix(1.,min(e,1.9),uVivo),lado>.5?max(m.r,sst(.5,.58,u.y)):m.r);
          /* destellos de cámaras y móviles entre la gente */
          vec2 ce=floor(u*uWH/3.); float hh=h21(ce+floor(uT*5.)*7.31);
          a+=m.b*uVivo*step(.9994,hh)*vec3(1.,.97,.9)*1.4;
          /* el agua es un espejo vivo: refleja el telón desde donde esté el viajero, con su oleaje (cerca no se estira la imagen) */
          float mg=max(m.g,step(1e-4,fy)*step(1.5,uOp.z));   /* bajo el borde de la imagen de una ciudad de agua, todo es agua */
          if(sue>.5&&uOp.z>.5&&mg>.2){ vec3 V=normalize(vL-uCam); float dc=distance(vL,uCam); vec2 o=vL.xz-uPP.xz;
            vec2 w1=vL.xz*.29+uT*vec2(.7,.4), w2=vL.xz*.83-uT*vec2(.6,.9), w3=vL.xz*.07+uT*vec2(.15,-.12);
            vec2 rn=(vec2(sin(w1.x+sin(w1.y*1.3)),sin(w1.y+sin(w1.x*1.7)))+.6*vec2(sin(w2.x+sin(w2.y)),sin(w2.y*1.2+sin(w2.x)))+.35*vec2(sin(w3.x+sin(w3.y)),sin(w3.y)))*vec2(.05,.05)/(1.+dc*.003);
            vec3 R=reflect(V,normalize(vec3(rn.x,1.,rn.y))); R.y=max(R.y,.012); R=normalize(R);
            float ra=dot(R.xz,R.xz), rb=dot(o,R.xz), tt=(-rb+sqrt(max(rb*rb-ra*(dot(o,o)-uRD*uRD),0.)))/max(ra,1e-5); float fr; vec2 ur=nvUV(vL+R*tt,fr);
            vec2 uc=vec2(clamp(ur.x,.003,.997),clamp(ur.y,.003,.997)); vec3 rc=(fr>0.?texture2D(uB,uc).rgb:texture2D(uA,uc,1.).rgb)*sst(1.03,.9,ur.y)*(.55+.45*exp(-fr*1.6));
            float fre=.62+.38*pow(1.-abs(V.y),3.); vec3 ag=vec3(.004,.008,.014)+rc*fre*1.15;
            a=mix(a,ag,sst(.2,.6,mg)*(1.-.75*sst(.3*uRD,.7*uRD,length(o)))); }
          /* lo que la imagen no cubre: penumbra con sus mismos colores */
          if(plg<.5){ float bd=min(min(uv.x,1.-uv.x),uv.y), den=sst(0.,.035,mix(min(uv.x,1.-uv.x),bd,1.-sue))*step(.01,q.w);
            vec3 fu=texture2D(uB,clamp(u,.003,.997),5.).rgb*.3; a=mix(fu,a,mix(den,1.,vol*.75)); a*=1.-.4*vol*sst(0.,.3,fx); }
          a*=1.-.45*sst(0.,.5,fy); a*=mix(1.,.5+.5*exp(-fx*1.6),plg);
          a*=mix(sst(1.3,1.,uv.y),.03+.97*sst(1.45,1.,uv.y),vol);   /* por encima del borde de la imagen, a oscuras */
          a=a/(1.-.22*min(a,vec3(.97)));
          float al=1.; if(tel>.5) al=sst(0.,.16,1.-uv.y);
          gl_FragColor=vec4(aPantalla(a),al);
        }`;
      const mat = hazMat(VS, FS, { uni, op: { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 } }), matT = hazMat(VS, FS, { uni, op: { side: T.DoubleSide, transparent: true, depthWrite: false } });
      const m1 = new T.Mesh(geo, mat), m2 = new T.Mesh(gt, matT); m1.frustumCulled = m2.frustumCulled = false; m1.matrixAutoUpdate = m2.matrixAutoUpdate = false; m2.renderOrder = -1; g.add(m1); g.add(m2);
      g.updateMatrixWorld(true); K.calls = g.children.length; K.tris = (K.tris || 0) + pos.length / 9 + 2;
      K.dec = { P, D, suelo, enPlanoX, altoEn, uni };
      K.alSoltar = () => { tA.dispose(); tB.dispose(); tM.dispose(); RT.dispose(); mat.dispose(); matT.dispose(); [mat, matT].forEach(m => { const i = tira.indexOf(m); if (i >= 0) tira.splice(i, 1); }); };
      return K;
    };
