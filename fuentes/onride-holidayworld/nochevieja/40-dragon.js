
    /* =====================================================================================================
       EL DRAGÓN HOLOGRÁFICO · las piezas modeladas (cabeza, escamas, cresta, garras y cola) se pintan como un holograma
       de jade translúcido con cuernos, melena, bigotes y cresta de oro. Vuela con la cabeza baja para dejar libre la vista.
       ===================================================================================================== */
    const DRAGON = (() => {
      const nodo = (g, n) => { let r = null; g.scene.traverse(o => { if (o.name === n) r = o; }); return r; };
      const OK = !!(GLX['dragon/dragon-segmento.glb'] && GLX['dragon/dragon-cabeza.glb'] && GLX['dragon/dragon-cresta.glb']);
      const uH = { uVis: { value: 1 }, uOro: { value: 0 } };
      const VS = `
        varying vec3 vN; varying vec3 vV; varying vec3 vC; varying vec3 vO;
        void main(){
          #ifdef USE_INSTANCING
            mat4 mm=modelMatrix*instanceMatrix;
          #else
            mat4 mm=modelMatrix;
          #endif
          vec4 w=mm*vec4(position,1.); vN=normalize(mat3(mm)*normal); vV=normalize(cameraPosition-w.xyz); vO=(uInv*w).xyz;
          #ifdef USE_COLOR
            vC=color.rgb;
          #else
            vC=vec3(1.,.1,.1);
          #endif
          vec4 mv=vec4(position,1.);
          #ifdef USE_INSTANCING
            mv=instanceMatrix*mv;
          #endif
          mv=modelViewMatrix*mv; gl_Position=projectionMatrix*mv;   /* mismo cálculo que la pasada de profundidad */
        }`;
      const FS = `
        uniform float uVis; uniform float uOro; varying vec3 vN; varying vec3 vV; varying vec3 vC; varying vec3 vO;
        void main(){
          vec3 n=normalize(vN); float nv=abs(dot(n,normalize(vV))), fr=pow(1.-nv,2.2);
          float oro=uOro<0.?0.:max(uOro,sst(.3,.55,vC.g/(vC.r+.02)));
          float barr=.72+.28*sin(vO.y*26.-uT*5.), onda=sst(.86,1.,sin(vO.y*.9-uT*2.2+vO.x*.15))*.6, lat=.9+.1*sin(uT*1.9+vO.x*.21+vO.z*.17);
          float chis=step(.992,h21(floor(vO.xz*3.)+floor(uT*7.)))*2.;
          float esc=.5+.5*dot(vC,vec3(.33));   /* el relieve pintado de las escamas modula la luz */
          vec3 jade=mix(vec3(.0,.3,.13),vec3(.03,.7,.3),fr)*(.035+.07*esc+.62*fr+onda*.16+chis*fr)*barr;
          vec3 dor=mix(vec3(.8,.4,.04),vec3(1.,.8,.3),fr)*(.14+.8*fr+onda*.2)*mix(1.,barr,.5);
          vec3 col=mix(jade,dor,max(oro,.3*sst(.55,.95,esc)))*lat*uVis;   /* el canto de cada escama, en oro */
          gl_FragColor=vec4(aPantalla(col+destellos(vO,n)*.006*uVis),1.);
        }`;
      /* una sola pasada: suma de luz que además escribe profundidad (no se ve el interior y cuesta la mitad de triángulos) */
      const mk = (oro, inst) => hazMat(VS, FS, { uni: { uVis: uH.uVis, uOro: { value: oro } }, op: { vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: true } });
      const HOLO = mk(0), HJADE = mk(-1), HORO = mk(1);
      const grupo = new T.Group(); grupo.visible = false; z.g.add(grupo);
      const doble = (m, mat) => { m.material = mat; m.renderOrder = 10; m.frustumCulled = false; return m; };
      /* normales suaves: se promedian las de los vértices que comparten sitio (el holograma no debe verse facetado) */
      const suaviza = g => { if (!g || g._suave) return g; g._suave = 1; const P = g.attributes.position, N = g.attributes.normal; if (!P || !N) return g; const M = new Map();
        for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * 400) + '_' + Math.round(P.getY(i) * 400) + '_' + Math.round(P.getZ(i) * 400); let a = M.get(k); if (!a) M.set(k, a = [0, 0, 0]); a[0] += N.getX(i); a[1] += N.getY(i); a[2] += N.getZ(i); }
        for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * 400) + '_' + Math.round(P.getY(i) * 400) + '_' + Math.round(P.getZ(i) * 400), a = M.get(k), l = Math.hypot(a[0], a[1], a[2]) || 1; N.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
        N.needsUpdate = true; return g; };
      if (OK) Object.keys(GLX).forEach(k => { if (/^dragon\//.test(k) && GLX[k] && GLX[k].scene) GLX[k].scene.traverse(o => { if (o.isMesh) suaviza(o.geometry); }); });
      const NS = 60, SP = 1.5, KR = 9, ADV = 13.5, DY = 2.95;
      const radio = k => { const q = k / (NS - 1); return q < .07 ? mz(1.2, 1.65, q / .07) : q < .5 ? mz(1.65, 2.1, (q - .07) / .43) : mz(2.1, .22, ss(.5, 1, q)); };
      let cuerpo, puas, cabeza, mandi = null, bigote = [], garras = [], cola = null;
      if (OK) {
        cuerpo = new T.InstancedMesh(nodo(GLX['dragon/dragon-segmento.glb'], 'segmento').geometry, HJADE, NS); grupo.add(cuerpo); doble(cuerpo, HJADE);
        puas = new T.InstancedMesh(nodo(GLX['dragon/dragon-cresta.glb'], 'cresta').geometry, HORO, NS); grupo.add(puas); doble(puas, HORO);
        cabeza = GLX['dragon/dragon-cabeza.glb'].scene; const ms = []; cabeza.traverse(o => { if (o.isMesh) ms.push(o); if (o.name === 'mandibula') mandi = o; });
        ms.forEach(o => doble(o, /^ojo/.test(o.name) ? HORO : HOLO)); grupo.add(cabeza);
        bigote = ['bigote_i', 'bigote_d'].map(n => { const e = nodo(GLX['dragon/dragon-cabeza.glb'], n), sg = e && e.position.x < 0 ? -1 : 1, g = new T.Group(); if (e) g.position.copy(e.position); g.scale.setScalar(1.25);
          const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V3(0, 0, 0), V3(sg * 1.6, .2, 1.8), V3(sg * 3.4, -.9, 2.6), V3(sg * 5.4, -2.2, 1.6), V3(sg * 6.6, -2.0, -.4)]), 32, .09, 7), HORO);
          tb.renderOrder = 10; tb.frustumCulled = false; g.add(tb); cabeza.add(g); tira.push(tb.geometry); return g; });
        if (GLX['dragon/dragon-garra.glb']) for (let i = 0; i < 4; i++) { const g = GLX['dragon/dragon-garra.glb'].scene.clone(true); g.traverse(o => { if (o.isMesh) doble(o, HOLO); }); grupo.add(g); garras.push(g); }
        if (GLX['dragon/dragon-cola.glb']) { cola = GLX['dragon/dragon-cola.glb'].scene; cola.traverse(o => { if (o.isMesh) doble(o, HORO); }); grupo.add(cola); }
      }
      /* montura magnética: plato de anclaje sobre el lomo y anillos de campo bajo la olla */
      const montura = new T.Group(); grupo.add(montura);
      { const G = Geo(); G.torno([[0, -.3], [1.0, -.3], [1.18, -.2], [1.24, -.04], [1.14, .1], [.9, .16], [0, .16]], 64, null, hexL(0x1a1c22), [0, 0, 1, .4]);
        G.toro(1.2, .05, { r: [PI / 2, 0, 0], p: [0, -.02, 0] }, hexL(0xffc850), [1.4, 0, 1, 0], 10, 72);
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; G.esf(.06, { p: [Math.cos(a) * 1.02, .15, Math.sin(a) * 1.02] }, hexL(0x7fe8ff), [2.2, 0, 1, 0], 10, 8); }
        const m = G.malla(MAT_MON); m.frustumCulled = false; montura.add(m); }
      const anillos = [0, 1, 2].map(i => { const G = Geo(); G.toro(1.35 + i * .22, .03, { r: [PI / 2, 0, 0] }, i % 2 ? hexL(0xc060ff) : hexL(0x60e8ff), [1, 0, 1, 0], 6, 64); const m = G.malla(MAT_LUZ); m.matrixAutoUpdate = true; m.frustumCulled = false; m.renderOrder = 11; montura.add(m); return m; });
      const ps = Array.from({ length: NS }, () => V3(0, 0, 0)), hist = [], pool = [], Mx = new T.Matrix4(), Vf = V3(0, 0, 0), Vs = V3(0, 0, 0), Vu = V3(0, 0, 0), UP = V3(0, 1, 0), Pq = V3(0, 0, 0), hd = V3(0, 0, 0), A1 = V3(0, 0, 0), A2 = V3(0, 0, 0), A3 = V3(0, 0, 0), A4 = V3(0, 0, 0), OFF = V3(0, 0, 0);
      const empuja = p => { const n = hist.length; if (n && hist[n - 1].distanceToSquared(p) <= .09) hist[n - 1].copy(p); else { const v = pool.pop() || V3(0, 0, 0); hist.push(v.copy(p)); if (hist.length > 1200) pool.push(...hist.splice(0, 100)); } };
      /* siembra el rastro con una lista de puntos (de la cola a la cabeza) */
      const siembra = pts => { pool.push(...hist.splice(0, hist.length)); pts.forEach(p => { const v = pool.pop() || V3(0, 0, 0); hist.push(v.copy(p)); }); };
      let pendiente = true, acople = 1, vis = 1;
      const api = {
        OK, NS, SP, KR, ADV, DY, OFF, grupo, siembra, hist, empuja,
        salta() { pendiente = true; },
        acopla(k) { acople = k; }, visible(k) { vis = k; },
        /* cabeza: por delante del viajero sobre la curva de la ciudad, hundida para no tapar la vista */
        cabezaEn(f, o) {
          const i = FASE.ciu || 0, d = DEFS[i], u = FASE.u || 0, s = u * d.largo + ADV;
          if (s <= d.largo) d.curva.getPointAt(s / d.largo, o); else { d.curva.getPointAt(1, o); d.curva.getTangentAt(1, Pq); o.addScaledVector(Pq, s - d.largo); }
          o.y -= DY + .55; return o;
        },
        tic(f, dv, t) {
          if (!OK) return; const enVuelo = f >= T_EMB; if (enVuelo) vis = 1;
          grupo.visible = true; uH.uVis.value = vis * (.92 + .08 * Math.sin(t * 13) * Math.sin(t * 2.3));
          if (enVuelo) {
            api.cabezaEn(f, hd);
            if (pendiente) { pendiente = false; const d = DEFS[FASE.ciu || 0], tg = d.curva.getTangentAt(cl(FASE.u || 0, 0, 1), V3(0, 0, 0)), L = []; for (let q = 118; q >= 0; q -= .6) L.push(hd.clone().addScaledVector(tg, -q)); siembra(L); OFF.set(0, 0, 0); }
            empuja(hd);
          }
          /* reparte el cuerpo por el rastro */
          const last = hist.length - 1; if (last < 2) return; ps[0].copy(hist[last]); let kk = 1, d0 = 0;
          for (let i = last; i > 0 && kk < NS; i--) { const a = hist[i], b = hist[i - 1], d = a.distanceTo(b); while (kk < NS && d0 + d >= kk * SP) { ps[kk].lerpVectors(a, b, (kk * SP - d0) / d); kk++; } d0 += d; }
          for (; kk < NS; kk++) ps[kk].copy(ps[kk - 1]);
          if (enVuelo) for (let k = 0; k < KR; k++) { const q = (KR - k) / KR; ps[k].y -= 2.8 * q * Math.sqrt(q); }   /* el cuello se hunde por delante: la vista queda libre */
          const w0 = t * 2.6, amp = enVuelo ? (RM ? .8 : 2.6) : .25;
          for (let k = 0; k < NS; k++) {
            const kp = ps[Math.max(0, k - 1)], kn = ps[Math.min(NS - 1, k + 1)];
            Vf.subVectors(kp, kn); if (Vf.lengthSq() < 1e-4) Vf.set(1, 0, 0); Vf.normalize();
            Vs.crossVectors(UP, Vf); if (Vs.lengthSq() < 1e-4) Vs.set(0, 0, 1); Vs.normalize(); Vu.crossVectors(Vf, Vs);
            const am = amp * ss(0, 7, Math.abs(k - KR)) * (k < KR ? .45 : 1), lat = Math.sin(w0 - k * .42) * am, alt = Math.sin(w0 * .8 - k * .33 + 1) * am * .45;
            Pq.copy(ps[k]).addScaledVector(Vs, lat).addScaledVector(Vu, alt).add(OFF); ps[k].copy(Pq);
            const r = radio(k);
            const est = Math.max(1, kp.distanceTo(kn) / (2 * SP)); Mx.makeBasis(A1.copy(Vs).multiplyScalar(r), A2.copy(Vu).multiplyScalar(r), A3.copy(Vf).multiplyScalar(SP * 1.25 * est)); Mx.setPosition(Pq); cuerpo.setMatrixAt(k, Mx);
            Mx.makeBasis(A1.copy(Vs).multiplyScalar(r * .45), A2.copy(Vu).multiplyScalar(r * (k % 2 ? .85 : .65)), A3.copy(Vf).multiplyScalar(SP * 1.05)); Mx.setPosition(A4.copy(Pq).addScaledVector(Vu, r * .88)); puas.setMatrixAt(k, Mx);
            if (k === 14 || k === 44) [-1, 1].forEach((sg, j) => { const g = garras[(k === 14 ? 0 : 2) + j]; if (!g) return; Mx.makeBasis(A1.copy(Vs).multiplyScalar(sg), Vu, A3.copy(Vf).multiplyScalar(1)); g.quaternion.setFromRotationMatrix(Mx.makeBasis(Vs, Vu, Vf));
              g.scale.set(sg * 1.5, 1.5, 1.5); g.position.copy(Pq).addScaledVector(Vs, sg * r * .8).addScaledVector(Vu, -r * .55); g.rotation.z += sg * (.5 + .2 * Math.sin(t * 2 + k)); });
            if (k === NS - 1 && cola) { cola.quaternion.setFromRotationMatrix(Mx.makeBasis(Vs, Vu, Vf)); cola.position.copy(Pq); cola.scale.setScalar(.9); }
          }
          cuerpo.instanceMatrix.needsUpdate = true; puas.instanceMatrix.needsUpdate = true;
          /* cabeza: delante, mirando a donde vuela; mandíbula y bigotes vivos */
          Vf.subVectors(ps[0], ps[3]).normalize(); Vs.crossVectors(UP, Vf).normalize(); Vu.crossVectors(Vf, Vs); Mx.makeBasis(Vs, Vu, Vf); cabeza.quaternion.setFromRotationMatrix(Mx);
          cabeza.scale.setScalar(1.05); cabeza.position.copy(ps[0]).addScaledVector(Vf, 1.2);
          if (mandi) mandi.rotation.x = .08 + .07 * Math.sin(t * 2.1);
          const bb = Math.sin(t * 2.4); bigote.forEach((g, i) => { g.rotation.y = bb * .2 * (i ? 1 : -1); g.rotation.z = Math.sin(t * 3 + i) * .12; });
          /* montura bajo la olla */
          const k9 = ps[KR]; montura.position.set(k9.x, k9.y + radio(KR) * .92, k9.z); montura.rotation.y = -LOC.h + PI / 2;
          anillos.forEach((a, i) => { a.position.y = .5 + i * .22 + (1 - acople) * (1.2 + i * .5); a.rotation.y = t * (1.5 + i) * (i % 2 ? -1 : 1); a.scale.setScalar(1 + .06 * Math.sin(t * 5 + i * 2)); a.visible = acople > .02; });
          /* estela de chispas de jade */
          if (enVuelo && !RM && rnd() < .5) { const q = ps[2 + Math.floor(rnd() * 40)]; PIRO.pon(q.x + (rnd() - .5) * 3, q.y + (rnd() - .5) * 3, q.z + (rnd() - .5) * 3, (rnd() - .5) * 2, rnd() * 2, (rnd() - .5) * 2, UNI.uT.value, 1.2, 1, -1, rnd() < .7 ? [.2, 1, .6] : [1, .8, .3], .5, 2, 1, 0); }
        }
      };
      return api;
    })();
