
    /* =====================================================================================================
       PIROTECNIA · todas las estrellas viven en la tarjeta gráfica: cada una lleva origen, velocidad, freno y gravedad,
       y varias copias retrasadas que dibujan su estela. Una sola llamada de dibujo (más su reflejo en el agua).
       ===================================================================================================== */
    const PIRO = (() => {
      const NP = RM ? 30000 : 60000, PASO = 16, buf = new Float32Array(NP * PASO), ib = new T.InterleavedBuffer(buf, PASO);
      ib.setUsage(T.DynamicDrawUsage);
      for (let i = 0; i < NP; i++) buf[i * PASO + 6] = -1e4;
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.InterleavedBufferAttribute(ib, 3, 0));   /* origen */
      g.setAttribute('aV', new T.InterleavedBufferAttribute(ib, 3, 3));         /* velocidad */
      g.setAttribute('aN', new T.InterleavedBufferAttribute(ib, 4, 6));         /* nacimiento, vida, freno, gravedad */
      g.setAttribute('aK', new T.InterleavedBufferAttribute(ib, 4, 10));        /* color y tamaño */
      g.setAttribute('aS', new T.InterleavedBufferAttribute(ib, 2, 14));        /* modo (0 fijo, 1 destello, 2 chisporroteo) y semilla */
      g.boundingSphere = new T.Sphere(new T.Vector3(), 1e5); tira.push(g);
      const VS = `
        attribute vec3 aV; attribute vec4 aN; attribute vec4 aK; attribute vec2 aS; uniform float uPx; uniform float uEsp; varying vec4 vK;
        void main(){
          float a=uT-aN.x, k=a/aN.y;
          if(a<0.||k>1.){ gl_Position=vec4(3.,3.,3.,1.); gl_PointSize=0.; vK=vec4(0.); return; }
          float fr=aN.z, e=fr>0.?(1.-exp(-fr*a))/fr:a;
          vec3 p=position+aV*e; p.y-=aN.w*(fr>0.?(a-e)/fr:.5*a*a);
          if(uEsp<0.){ if(p.y<0.){ gl_Position=vec4(3.,3.,3.,1.); gl_PointSize=0.; vK=vec4(0.); return; } p.y=-p.y*1.35; }
          vec4 w=uDir*vec4(p,1.); vec4 mv=viewMatrix*w; gl_Position=projectionMatrix*mv; float d=max(-mv.z,.5);
          float luz=sst(1.,.55,k)*min(1.,a*30.+.3);
          if(aS.x>.5&&aS.x<1.5) luz*=step(.45,fract(a*9.+aS.y*7.));
          if(aS.x>1.5) luz*=.25+.75*step(.6,fract(sin(floor(a*22.)+aS.y*91.)*437.5));
          float px=aK.w*uPx/d; float pm=max(px,1.6);
          vec3 kc=max(mix(vec3(dot(aK.rgb,vec3(.333))),aK.rgb,1.4),0.); vK=vec4(kc*luz*(px/pm)*(px/pm)*exp(-d*uNie.w*.45)*(uEsp<0.?.3:1.),aS.x>2.5?1.:0.);
          gl_PointSize=min(pm,uPx*(aS.x>2.5?.5:.045))*(uEsp<0.?1.6:1.);
        }`;
      const FS = `varying vec4 vK; void main(){ float r=length(gl_PointCoord-.5)*2.; float c=pow(max(1.-r,0.),2.2);
        gl_FragColor=vec4(aPantalla(vK.a>.5?vK.rgb*c*.11:vK.rgb*(c*.42+pow(max(1.-r,0.),9.)*.7)),1.); }`;
      const mk = e => hazMat(VS, FS, { uni: { uEsp: { value: e } }, op: { transparent: true, blending: T.AdditiveBlending, depthWrite: false } });
      const pts = new T.Points(g, mk(1)), esp = new T.Points(g, mk(-1));
      pts.frustumCulled = esp.frustumCulled = false; pts.renderOrder = 8; esp.renderOrder = 2; z.g.add(pts, esp);
      let cur = 0, lo = NP, hi = 0;
      /* una estrella con estela de n copias */
      const pon = (x, y, zz, vx, vy, vz, t0, vida, freno, grav, c, tam, modo, n, dt) => {
        n = n || 1; if (cur + n > NP) cur = 0;
        const sm = rnd();
        for (let j = 0; j < n; j++) {
          const o = (cur + j) * PASO, q = 1 - j / n;
          buf[o] = x; buf[o + 1] = y; buf[o + 2] = zz; buf[o + 3] = vx; buf[o + 4] = vy; buf[o + 5] = vz;
          buf[o + 6] = t0 + j * dt; buf[o + 7] = vida; buf[o + 8] = freno; buf[o + 9] = grav;
          buf[o + 10] = c[0] * q * q; buf[o + 11] = c[1] * q * q; buf[o + 12] = c[2] * q * q; buf[o + 13] = tam * (.45 + .55 * q);
          buf[o + 14] = j && modo !== 3 ? 0 : modo || 0; buf[o + 15] = sm;
        }
        lo = Math.min(lo, cur); hi = Math.max(hi, cur + n); cur += n;
      };
      const sube = () => { if (hi > lo) { ib.updateRange.offset = lo * PASO; ib.updateRange.count = (hi - lo) * PASO; ib.needsUpdate = true; lo = NP; hi = 0; } };
      const limpia = () => { for (let i = 0; i < NP; i++) buf[i * PASO + 6] = -1e4; lo = 0; hi = NP; cur = 0; cola.length = 0; };
      const dirEsf = o => { const u = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - u * u); o[0] = s * Math.cos(a); o[1] = u; o[2] = s * Math.sin(a); return o; };
      const D = [0, 0, 0], cola = [];
      const blanco = [1, .95, .85];
      const mezcla = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
      let tSon = 0;
      /* carcasa(tipo, x, y, z, color, tamaño, {c2, t0, mudo}) · tipos: peonia, crisantemo, sauce, palma, anillo, corazon, destellos, cometas, doble */
      const carcasa = (tipo, x, y, zz, c, k, op) => {
        op = op || {}; k = k || 1; const t0 = op.t0 === undefined ? UNI.uT.value : op.t0, c2 = op.c2 || c, B = k * (RM ? .6 : 1);
        const est = (n, vel, vida, freno, grav, col, tam, modo, tr, dt, forma) => {
          for (let i = 0; i < n; i++) {
            forma ? forma(D, i, n) : dirEsf(D); const v = vel * (.92 + .16 * rnd());
            pon(x, y, zz, D[0] * v, D[1] * v, D[2] * v, t0, vida * (.8 + .4 * rnd()), freno, grav, typeof col === 'function' ? col(i) : col, tam, modo, tr, dt);
          }
        };
        const R = 34 * k;
        if (tipo === 'peonia') { est(Math.round(150 * B), R * 1.5, 2.2, 1.5, 3.2, i => i % 5 ? c : c2, 3.4 * k, 0, 5, .035); }
        else if (tipo === 'crisantemo') { est(Math.round(120 * B), R * 1.7, 2.9, 1.5, 3.6, c, 3 * k, 0, 10, .04); est(Math.round(30 * B), R * .7, 1.5, 2, 2, c2, 2.2 * k, 2, 2, .03); }
        else if (tipo === 'sauce') { est(Math.round(90 * B), R * 1.2, 5.2, 1.1, 7.5, mezcla(c, [1, .7, .3], .5), 2.7 * k, 0, 16, .06); }
        else if (tipo === 'palma') { est(Math.round(14 * B), R * 1.5, 3.2, 1.2, 6, c, 3.2 * k, 0, 18, .035, (o) => { dirEsf(o); o[1] = Math.abs(o[1]) * .6 + .35; }); est(20, R * .3, 1.2, 2, 1, c2, 2 * k, 2, 1, 0); }
        else if (tipo === 'anillo' || tipo === 'corazon') {
          const ax = dirEsf([0, 0, 0]), ux = [ax[1], -ax[0], 0], ul = Math.hypot(ux[0], ux[1]) || 1; ux[0] /= ul; ux[1] /= ul;
          const vx = [ax[1] * ux[2] - ax[2] * ux[1], ax[2] * ux[0] - ax[0] * ux[2], ax[0] * ux[1] - ax[1] * ux[0]];
          est(Math.round(80 * B), R * 1.3, 2.4, 1.6, 2.5, c, 3.4 * k, 0, 4, .035, (o, i, n) => {
            const a = i / n * TAU; let px = Math.cos(a), py = Math.sin(a);
            if (tipo === 'corazon') { px = Math.pow(Math.sin(a), 3); py = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; }
            o[0] = ux[0] * px + vx[0] * py; o[1] = ux[1] * px + vx[1] * py; o[2] = ux[2] * px + vx[2] * py;
          });
          est(Math.round(40 * B), R * .6, 1.6, 2, 2, c2, 2 * k, 0, 3, .03);
        }
        else if (tipo === 'destellos') { est(Math.round(170 * B), R * 1.25, 3.4, 1.8, 2.2, c, 3 * k, 2, 1, 0); }
        else if (tipo === 'cometas') { est(Math.round(26 * B), R * 1.8, 2.6, 1.1, 4, c, 3 * k, 0, 22, .028); }
        else { est(Math.round(100 * B), R * 1.6, 2.4, 1.5, 3.2, c, 3.2 * k, 0, 6, .035); est(Math.round(70 * B), R * .85, 2, 1.7, 2.6, c2, 3 * k, 0, 4, .03); }
        pon(x, y, zz, 0, 0, 0, t0, .28, 0, 0, mezcla(c, blanco, .6), 26 * k, 0, 1, 0);   /* fogonazo */
        pon(x, y, zz, 0, -2, 0, t0, 1.5, 0, 0, mezcla(c, blanco, .2), 150 * k, 3, 1, 0);   /* halo del humo iluminado */
        const tard = Math.max(0, t0 - UNI.uT.value);
        cola.push({ t: t0, f: () => { destello(x, y, zz, mezcla(c, blanco, .25), 9 * k, 1.7); HUMO.pon(x, y, zz, 26 * k);
          if (!op.mudo && SN() && UNI.uT.value - tSon > .09) { tSon = UNI.uT.value; try { SN().petardo(x + OFS.x, y + OFS.y, zz + OFS.z); } catch (e) {} } } });
        return tard;
      };
      /* cohete: estela que sube desde (x0,y0,z0) y revienta arriba */
      const cohete = (tipo, x0, y0, z0, x1, y1, z1, c, k, op) => {
        op = op || {}; const t0 = UNI.uT.value + (op.t0 || 0), tv = op.tv || (.9 + (y1 - y0) / 190);
        pon(x0, y0, z0, (x1 - x0) / tv, (y1 - y0) / tv, (z1 - z0) / tv, t0, tv, 0, 0, [1, .75, .4], 1.5 * (k || 1), 2, 14, .03);
        carcasa(tipo, x1, y1, z1, c, k, Object.assign({}, op, { t0: t0 + tv }));
      };
      /* surtidor: chorro continuo (fuentes, cascadas del puente, minas, bengalas). Devuelve cuántas estrellas pone por llamada */
      const chorro = (x, y, zz, dx, dy, dz, vel, abre, c, tam, vida, n, grav, freno, modo, tr) => {
        for (let i = 0; i < n; i++) {
          dirEsf(D); const v = vel * (.75 + .5 * rnd());
          pon(x, y, zz, (dx + D[0] * abre) * v, (dy + D[1] * abre) * v, (dz + D[2] * abre) * v, UNI.uT.value + rnd() * .05, vida * (.7 + .6 * rnd()), freno === undefined ? .8 : freno, grav === undefined ? 9 : grav, c, tam, modo || 0, tr || 3, .03);
        }
      };
      const tic = () => { const t = UNI.uT.value; for (let i = cola.length - 1; i >= 0; i--) if (cola[i].t <= t) { cola[i].f(); cola.splice(i, 1); } sube(); };
      return { pon, carcasa, cohete, chorro, tic, limpia, pts, esp, despues(dt, f) { cola.push({ t: UNI.uT.value + dt, f }); } };
    })();

    /* ---------- humo: bocanadas que quedan flotando y se tiñen con los fuegos siguientes ---------- */
    const HUMO = (() => {
      const NH = 90, g = new T.BufferGeometry(), po = new Float32Array(NH * 3), da = new Float32Array(NH * 3);
      for (let i = 0; i < NH; i++) da[i * 3] = -1e4;
      g.setAttribute('position', new T.BufferAttribute(po, 3)); g.setAttribute('aD', new T.BufferAttribute(da, 3));
      g.boundingSphere = new T.Sphere(new T.Vector3(), 1e5); tira.push(g);
      const m = hazMat(`
        attribute vec3 aD; uniform float uPx; uniform vec3 uViento; varying vec4 vK; varying float vS;
        void main(){ float a=uT-aD.x, k=a/14.; if(a<0.||k>1.){ gl_Position=vec4(3.,3.,3.,1.); gl_PointSize=0.; vK=vec4(0.); return; }
          vec3 p=position+uViento*a+vec3(0.,a*.6,0.); vec4 w=uDir*vec4(p,1.); vec4 mv=viewMatrix*w; gl_Position=projectionMatrix*mv; float d=max(-mv.z,1.);
          vec3 c=uHor*.35+vec3(.02,.022,.03); for(int i=0;i<${NLUZ};i++){ vec3 l=uLuz[i].xyz-p; c+=uLuzC[i]*uLuz[i].w*.16/(1.+dot(l,l)*.0006); }
          vK=vec4(c,sst(0.,.08,k)*sst(1.,.3,k)*.13*exp(-d*uNie.w*.5)*sst(8.,40.,d)); vS=aD.z;
          gl_PointSize=min(aD.y*(1.+k*2.2)*uPx/d,uPx*1.2); }`, `
        varying vec4 vK; varying float vS;
        void main(){ vec2 q=gl_PointCoord-.5; float r=length(q)*2.; float n=fbm(q*3.+vS*9.);
          gl_FragColor=vec4(aPantalla(vK.rgb),vK.a*sst(1.,.2,r+n*.5-.25)); }`,
      { uni: { uViento: { value: new T.Vector3(1.2, 0, .6) } }, op: { transparent: true, depthWrite: false } });
      const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 7; z.g.add(p);
      let c = 0, sucio = false;
      return {
        pon(x, y, zz, tam) { po[c * 3] = x; po[c * 3 + 1] = y; po[c * 3 + 2] = zz; da[c * 3] = UNI.uT.value; da[c * 3 + 1] = tam; da[c * 3 + 2] = rnd(); c = (c + 1) % NH; sucio = true; },
        tic() { if (sucio) { g.attributes.position.needsUpdate = true; g.attributes.aD.needsUpdate = true; sucio = false; } },
        limpia() { for (let i = 0; i < NH; i++) da[i * 3] = -1e4; sucio = true; }
      };
    })();
