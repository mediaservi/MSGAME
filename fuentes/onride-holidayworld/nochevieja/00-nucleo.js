  /* =====================================================================================================
     NOCHEVIEJA · VUELO DEL DRAGÓN · v54 (se genera uniendo fuentes/onride-holidayworld/nochevieja/*.js con empalma-dragon.py)
     Tras los fuegos de Nochevieja la olla sube por un elevador oculto, se acopla al lomo de un dragón holográfico de jade
     y oro y vuela por 9 fines de año: Hong Kong, Sídney, Tokio, Dubái, Londres, Río, Nueva York, Madrid y Barcelona.
     Cada ciudad vive en su propio espacio (solo se dibuja una) y se cambia dentro de un portal pirotécnico.
     Interfaz con el motor: Z.dragon.ruta = { T, pon(FASE, t) } · z.ani · z.oculta · z.dbg.
     ===================================================================================================== */
  ES.dragon = X => {
    const { T, Z, rnd, V3, chispa, TAU, cl, ss, mz, FASE, C, tira } = X, z = Z.dragon, PI = Math.PI;
    if (!z) return;
    z.sinFusion = true;   /* sombreadores propios e instancias: no pasan por la fusión de gafas */
    const GLX = X.GLX || {}, SN = () => X.SN, IDI = () => (X.PERG && X.PERG.L) || 'es';
    const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const semilla = n => {
      let s = (n * 7919) % 2147483647 + 11;
      return (a, b) => { s = s * 16807 % 2147483647; const r = s / 2147483647; return a === undefined ? r : a + r * (b - a); };
    };
    const hex = (h, k) => { k = k === undefined ? 1 : k; return [((h >> 16) & 255) / 255 * k, ((h >> 8) & 255) / 255 * k, (h & 255) / 255 * k]; };
    /* color de pantalla (sRGB) → lineal: los sombreadores trabajan en lineal y convierten al final */
    const lin = c => c.map(v => Math.pow(v, 2.2)), hexL = (h, k) => lin(hex(h)).map(v => v * (k === undefined ? 1 : k));

    const tonoJS = (h, k) => { const f = o => Math.pow(cl(Math.abs(((h + o) % 1 + 1) % 1 * 6 - 3) - 1, 0, 1), 2.2) * (k === undefined ? 1 : k); return [f(0), f(.667), f(.333)]; };

    /* El vuelo ocurre lejos del resto del viaje (fuera del alcance de la cámara): OFS es ese desplazamiento.
       LOC = posición y rumbo del viajero en coordenadas de la ciudad activa; FASE (motor) = LOC + OFS. */
    const OFS = V3(6000, 400, 6000), LOC = { x: 0, y: 0, z: 0, h: 0, p: 0, v: 0, u: 0, ciu: 0, _ci: -1 };
    z.g.position.copy(OFS); z.g.updateMatrix();

    /* ---------- estado compartido por todos los sombreadores ---------- */
    const NLUZ = 6;
    const UNI = {
      uT: { value: 0 },                                   /* segundos de vuelo */
      uCam: { value: new T.Vector3() },                   /* ojo del viajero en coordenadas de la ciudad */
      uInv: { value: new T.Matrix4() },                   /* mundo → coordenadas de la ciudad */
      uDir: { value: new T.Matrix4() },                   /* coordenadas de la ciudad → mundo */
      uNie: { value: new T.Vector4(.02, .03, .07, .0016) },   /* color de la bruma y densidad */
      uHor: { value: new T.Vector3(.2, .12, .1) },        /* resplandor de la ciudad en el horizonte */
      uTop: { value: new T.Vector3(.004, .006, .02) },    /* cenit */
      uLuz: { value: Array.from({ length: NLUZ }, () => new T.Vector4(0, -999, 0, 0)) },   /* destellos: xyz y fuerza */
      uLuzC: { value: Array.from({ length: NLUZ }, () => new T.Vector3()) },
      uPx: { value: 600 },                                /* píxeles por radián (tamaño de los puntos) */
      uFar: { value: new T.Vector3(1, .62, .28) },        /* color de las farolas */
      uAgua: { value: new T.Vector3(.004, .012, .03) },
      uCen: { value: new T.Vector3(0, 0, 0) }                /* luz cenital (luna) sobre las caras que miran arriba */
    };
    const GL_COMUN = `
      uniform float uT; uniform vec3 uCam; uniform mat4 uInv; uniform mat4 uDir; uniform vec4 uNie; uniform vec3 uHor; uniform vec3 uTop;
      uniform vec4 uLuz[${NLUZ}]; uniform vec3 uLuzC[${NLUZ}]; uniform vec3 uFar; uniform vec3 uAgua; uniform vec3 uCen;
      float sst(float a,float b,float x){ return a<b?smoothstep(a,b,x):1.-smoothstep(b,a,x); }
      float h11(float n){ return fract(sin(n*127.1)*43758.5453); }
      float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      vec2 h22(vec2 p){ float n=h21(p); return vec2(n,h21(p+n*37.)); }
      float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*ruido(p); p=p*2.03+17.; a*=.5; } return s; }
      /* luz de los fuegos sobre un punto con normal n */
      vec3 destellos(vec3 P, vec3 n){ vec3 c=vec3(0.);
        for(int i=0;i<${NLUZ};i++){ vec3 d=uLuz[i].xyz-P; float r2=dot(d,d);
          c+=uLuzC[i]*uLuz[i].w*(.25+.75*max(dot(n,d)*inversesqrt(r2+1.),0.))*.05/(1.+r2*.0003); }
        return c; }
      /* bruma: más densa a ras de suelo y teñida por el resplandor de la ciudad y por los fuegos */
      vec3 bruma(vec3 col, vec3 P){ vec3 v=P-uCam; float d=length(v);
        float alt=exp(-max(.5*(P.y+uCam.y),0.)*.006), f=1.-exp(-d*uNie.w*(.35+.65*alt));
        vec3 nb=uNie.rgb+uHor*.06*alt; vec3 dir=v/max(d,1.);
        for(int i=0;i<${NLUZ};i++){ vec3 l=uLuz[i].xyz-uCam; float ld=length(l);
          nb+=uLuzC[i]*uLuz[i].w*.02*pow(max(dot(dir,l/max(ld,1.)),0.),6.)/(1.+ld*.004); }
        return mix(col,nb,f); }
      vec3 tono(float h){ return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.); }
      vec3 aPantalla(vec3 c){ c=c/(1.+c*.22); return pow(max(c,0.),vec3(1./2.2)); }
    `;
    const hazMat = (vs, fs, o) => {
      o = o || {};
      const m = new T.ShaderMaterial(Object.assign({
        uniforms: Object.assign({}, UNI, o.uni || {}), vertexShader: GL_COMUN + vs, fragmentShader: GL_COMUN + fs, fog: false
      }, o.op || {}));
      tira.push(m); return m;
    };

    /* ---------- destellos dinámicos: los fuegos más recientes iluminan fachadas, agua, humo y cielo ---------- */
    const LUCES = Array.from({ length: NLUZ }, () => ({ t: -99, dur: 1, f: 0 }));
    let iLuz = 0;
    const destello = (x, y, zz, col, fuerza, dur) => {
      let k = 0, peor = 1e9;
      for (let i = 0; i < NLUZ; i++) { const L = LUCES[i], q = L.f * Math.max(0, 1 - (UNI.uT.value - L.t) / L.dur); if (q < peor) { peor = q; k = i; } }
      if (fuerza < peor) return;
      const L = LUCES[k]; L.t = UNI.uT.value; L.dur = dur || 1.6; L.f = fuerza;
      UNI.uLuz.value[k].set(x, y, zz, fuerza); UNI.uLuzC.value[k].set(col[0], col[1], col[2]);
    };
    const ticLuces = () => {
      for (let i = 0; i < NLUZ; i++) { const L = LUCES[i], a = cl((UNI.uT.value - L.t) / L.dur, 0, 1); UNI.uLuz.value[i].w = L.f * Math.pow(1 - a, 2.2) * (a < .04 ? 1.8 : 1); }
    };
    const apagaLuces = () => { LUCES.forEach((L, i) => { L.f = 0; L.t = -99; UNI.uLuz.value[i].w = 0; }); };

    /* ---------- constructor de geometría: se fusiona todo en pocas mallas con color y datos de luz por vértice ---------- */
    const M4 = new T.Matrix4(), QT = new T.Quaternion(), EU = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), N3 = new T.Matrix3();
    const Geo = () => {
      const P = [], N = [], K = [], L = [];
      const G = {
        n: 0,
        /* g: geometría three; m: {p:[x,y,z], r:[rx,ry,rz], s:[sx,sy,sz]|n}; c: color lineal [r,g,b]; l: [emisión, patrón, escala, foco] */
        pon(g, m, c, l) {
          m = m || {}; const s = m.s === undefined ? [1, 1, 1] : typeof m.s === 'number' ? [m.s, m.s, m.s] : m.s, r = m.r || [0, 0, 0], p = m.p || [0, 0, 0];
          M4.compose(V1.set(p[0], p[1], p[2]), QT.setFromEuler(EU.set(r[0], r[1], r[2], 'YXZ')), V2.set(s[0], s[1], s[2]));
          if (m.m) M4.premultiply(m.m);
          N3.getNormalMatrix(M4);
          const q = g.index ? g.toNonIndexed() : g, a = q.attributes.position, b = q.attributes.normal, cv = typeof c === 'function';
          l = l || [0, 0, 1, 1];
          for (let i = 0; i < a.count; i++) {
            V1.fromBufferAttribute(a, i); const y0 = V1.y; V1.applyMatrix4(M4); P.push(V1.x, V1.y, V1.z);
            V2.fromBufferAttribute(b, i).applyMatrix3(N3).normalize(); N.push(V2.x, V2.y, V2.z);
            const cc = cv ? c(V1, y0) : c; K.push(cc[0], cc[1], cc[2]); L.push(l[0], l[1], l[2], l[3]);
          }
          if (q !== g) q.dispose(); g.dispose(); G.n += a.count / 3; return G;
        },
        caja(w, h, d, m, c, l) { return G.pon(new T.BoxGeometry(w, h, d), m, c, l); },
        cil(r1, r2, h, n, m, c, l, abierto) { return G.pon(new T.CylinderGeometry(r1, r2, h, n || 16, 1, !!abierto), m, c, l); },
        esf(r, m, c, l, a, b) { return G.pon(new T.SphereGeometry(r, a || 20, b || 14), m, c, l); },
        cono(r, h, n, m, c, l) { return G.pon(new T.ConeGeometry(r, h, n || 16), m, c, l); },
        torno(perfil, n, m, c, l, ang) { return G.pon(new T.LatheGeometry(perfil.map(q => new T.Vector2(q[0], q[1])), n || 32, 0, ang || TAU), m, c, l); },
        tubo(pts, r, seg, n, m, c, l, cerrado) {
          const v = pts.map(q => new T.Vector3(q[0], q[1], q[2])), cu = v.length === 2 ? new T.LineCurve3(v[0], v[1]) : new T.CatmullRomCurve3(v, !!cerrado, 'centripetal');
          return G.pon(new T.TubeGeometry(cu, v.length === 2 ? 1 : seg || 24, r, n || 6, !!cerrado), m, c, l);
        },
        toro(R, r, m, c, l, a, b, arco) { return G.pon(new T.TorusGeometry(R, r, a || 8, b || 48, arco || TAU), m, c, l); },
        /* polígono 2D [[x,z]…] extruido en altura h (tapa incluida) */
        prisma(pol, h, m, c, l, bisel) {
          const sh = new T.Shape(pol.map(q => new T.Vector2(q[0], -q[1])));
          const g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: !!bisel, bevelSize: bisel || 0, bevelThickness: bisel || 0, bevelSegments: 1, steps: 1 });
          g.rotateX(-PI / 2); return G.pon(g, m, c, l);
        },
        malla(mat, sombra) {
          const g = new T.BufferGeometry();
          g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
          g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setAttribute('aL', new T.Float32BufferAttribute(L, 4));
          g.computeBoundingSphere(); tira.push(g);
          const me = new T.Mesh(g, mat); me.matrixAutoUpdate = false; return me;
        }
      };
      return G;
    };
