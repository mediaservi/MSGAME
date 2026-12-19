
    /* =====================================================================================================
       CAJA DE CONSTRUCCIÓN DE CIUDADES · cada ciudad se monta en su propio grupo con: edificios instanciados (5 tipos),
       una malla de monumentos, una de luz, puntos de luz lejanos, suelo/agua pintados en una máscara y su reflejo.
       ===================================================================================================== */
    const TIPOS = (() => {
      const haz = f => { const G = Geo(); f(G); const g = G.malla(null).geometry; g.deleteAttribute('color'); g.deleteAttribute('aL'); g.computeVertexNormals(); return g; };
      const c = [0, 0, 0];
      return {
        caja: haz(G => G.caja(1, 1, 1, { p: [0, .5, 0] }, c)),
        esc: haz(G => { G.caja(1, .6, 1, { p: [0, .3, 0] }, c); G.caja(.74, .26, .74, { p: [0, .73, 0] }, c); G.caja(.48, .12, .48, { p: [0, .92, 0] }, c); G.caja(.03, .02, .03, { p: [0, .99, 0] }, c); }),
        oct: haz(G => G.cil(.54, .54, 1, 8, { p: [0, .5, 0], r: [0, PI / 8, 0] }, c)),
        man: haz(G => { G.caja(1, .8, 1, { p: [0, .4, 0] }, c); G.cil(.62, .7071, .2, 4, { p: [0, .9, 0], r: [0, PI / 4, 0] }, c); }),
        pico: haz(G => { G.caja(1, .76, 1, { p: [0, .38, 0] }, c); G.caja(.72, .1, .72, { p: [0, .81, 0] }, c); G.cil(.02, .36, .12, 4, { p: [0, .92, 0], r: [0, PI / 4, 0] }, c); G.caja(.02, .02, .02, { p: [0, .99, 0] }, c); }),
        losa: haz(G => { G.caja(1, .95, 1, { p: [0, .475, 0] }, c); G.caja(.55, .05, .45, { p: [0, .975, 0] }, c); })
      };
    })();
    const enPol = (pol, x, zz) => { let d = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const a = pol[i], b = pol[j]; if ((a[1] > zz) !== (b[1] > zz) && x < (b[0] - a[0]) * (zz - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } return d; };

    const nuevaCiudad = def => {
      const g = new T.Group(); g.visible = false; g.matrixAutoUpdate = false; z.g.add(g);
      const R = def.R || 1400, S = def.resMas || 1024, r = semilla(def.sem || 7), ESP = !!def.espejo;
      const cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d');
      const px = v => (v / (2 * R) + .5) * S;
      cx.fillStyle = def.todoTierra ? '#f00' : '#000'; cx.fillRect(0, 0, S, S); cx.lineJoin = cx.lineCap = 'round';
      const traza = pol => { cx.beginPath(); pol.forEach((p, i) => i ? cx.lineTo(px(p[0]), px(p[1])) : cx.moveTo(px(p[0]), px(p[1]))); };
      const TIERRA = [], AGUA = [];
      const inst = {}, MON = Geo(), SECO = Geo(), MON2 = Geo(), LUZ = Geo(), BR = [], VIVOS = [];   /* MON se refleja en el agua; SECO no */
      const pas = def.pasillo || [];   /* muestras [x,y,z] del vuelo: no se construye dentro */
      const K = {
        def, g, R, r, MON, SECO, MON2, LUZ, VIVOS,
        mas: {
          tierra(pol) { TIERRA.push(pol); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#f00'; traza(pol); cx.closePath(); cx.fill(); },
          agua(pol) { AGUA.push(pol); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#000'; traza(pol); cx.closePath(); cx.fill(); },
          rio(pts, ancho) { AGUA.push({ pts, ancho }); cx.globalCompositeOperation = 'source-over'; cx.strokeStyle = '#000'; cx.lineWidth = ancho / (2 * R) * S; traza(pts); cx.stroke(); },
          via(pts, ancho, k) { cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = `rgb(0,${Math.round(255 * (k === undefined ? 1 : k))},0)`; cx.lineWidth = Math.max(1.2, ancho / (2 * R) * S); traza(pts); cx.stroke(); },
          esp(pol, k) { cx.globalCompositeOperation = 'lighter'; cx.fillStyle = `rgb(0,0,${Math.round(255 * (k === undefined ? 1 : k))})`; traza(pol); cx.closePath(); cx.fill(); },
          disco(x, zz, rad, canal, k) { cx.globalCompositeOperation = canal === 'r0' ? 'source-over' : 'lighter'; cx.fillStyle = canal === 'r0' ? '#000' : canal === 'r' ? '#f00' : canal === 'g' ? `rgb(0,${Math.round(255 * (k || 1))},0)` : `rgb(0,0,${Math.round(255 * (k || 1))})`; cx.beginPath(); cx.arc(px(x), px(zz), rad / (2 * R) * S, 0, TAU); cx.fill(); }
        },
        /* ¿hay tierra firme en (x, z)? */
        tierra(x, zz) {
          let t = !!def.todoTierra;
          for (let i = 0; i < TIERRA.length; i++) if (enPol(TIERRA[i], x, zz)) { t = true; break; }
          if (!t) return false;
          for (let i = 0; i < AGUA.length; i++) { const a = AGUA[i];
            if (a.pts) { for (let j = 0; j < a.pts.length - 1; j++) { const p = a.pts[j], q = a.pts[j + 1], dx = q[0] - p[0], dz = q[1] - p[1], u = cl(((x - p[0]) * dx + (zz - p[1]) * dz) / (dx * dx + dz * dz), 0, 1); if (Math.hypot(x - p[0] - dx * u, zz - p[1] - dz * u) < a.ancho / 2 + 4) return false; } }
            else if (enPol(a, x, zz)) return false; }
          return true;
        },
        /* ¿queda fuera del pasillo de vuelo un volumen de radio w y altura h? */
        libre(x, zz, w, h, y0) {
          for (let i = 0; i < pas.length; i++) { const p = pas[i]; if (p[1] - 16 < h && p[1] + 10 > (y0 || 0) && Math.hypot(p[0] - x, p[2] - zz) < w + (def.margen || 20)) return false; }
          return true;
        },
        /* edificio instanciado: tipo, centro, tamaño, giro, estilo (0 vivienda, 1 vidrio, 2 histórico, 3 neón), tinte, encendido, escala de ventana */
        edif(tipo, x, zz, w, h, d, ry, est, tinte, enc, ev, y0) {
          (inst[tipo] || (inst[tipo] = [])).push([x, y0 || 0, zz, w, h, d, ry || 0, r(), est || 0, enc === undefined ? .5 : enc, ev || 1, tinte || [.5, .5, .55]]);
        },
        /* barrio: rejilla de manzanas dentro de un rectángulo girado; o.h(x,z,r) altura, o.tipos, o.est, o.tintes, o.enc, o.veta(x,z) */
        barrio(o) {
          const rot = o.rot || 0, co = Math.cos(rot), si = Math.sin(rot), mw = o.manzana[0], md = o.manzana[1], ca = o.calle || 14;
          const nx = Math.floor(o.w / (mw + ca)), nz = Math.floor(o.d / (md + ca)), W0 = nx * (mw + ca), D0 = nz * (md + ca);
          const aM = (lx, lz) => [o.x + lx * co - lz * si, o.z + lx * si + lz * co];
          if (o.calles !== false) {
            for (let i = 0; i <= nx; i++) { const lx = -W0 / 2 + i * (mw + ca) - ca / 2; K.mas.via([aM(lx, -D0 / 2 - ca / 2), aM(lx, D0 / 2 - ca / 2)], ca * .8, o.brillo); }
            for (let j = 0; j <= nz; j++) { const lz = -D0 / 2 + j * (md + ca) - ca / 2; K.mas.via([aM(-W0 / 2 - ca / 2, lz), aM(W0 / 2 - ca / 2, lz)], ca * .8, o.brillo); }
          }
          const pick = a => a[Math.floor(r() * a.length) % a.length];
          for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
            const lx = -W0 / 2 + i * (mw + ca) + mw / 2, lz = -D0 / 2 + j * (md + ca) + md / 2, c = aM(lx, lz);
            if (o.veta && o.veta(c[0], c[1])) continue;
            if (!K.tierra(c[0], c[1]) || !K.tierra(c[0] + mw * .45 * co, c[1] + mw * .45 * si) || !K.tierra(c[0] - mw * .45 * co, c[1] - mw * .45 * si) || !K.tierra(c[0] + md * .45 * si, c[1] - md * .45 * co) || !K.tierra(c[0] - md * .45 * si, c[1] + md * .45 * co)) continue;
            const hb = o.h(c[0], c[1], r); if (hb <= 0) continue;
            const div = o.div ? o.div(hb, r) : (hb > 70 ? 1 : r() < .5 ? 2 : 4), sx = div === 4 ? 2 : div === 2 ? 2 : 1, sz = div === 4 ? 2 : 1;
            for (let a = 0; a < sx; a++) for (let b = 0; b < sz; b++) {
              const w = mw / sx - (sx > 1 ? 1.5 : 0), d = md / sz - (sz > 1 ? 1.5 : 0), ox = (a - (sx - 1) / 2) * (mw / sx), oz = (b - (sz - 1) / 2) * (md / sz), p = aM(lx + ox, lz + oz);
              let h = hb * (div === 1 ? 1 : r(.55, 1.15)); const est = typeof o.est === 'function' ? o.est(h, r) : o.est || 0, tipo = typeof o.tipos === 'function' ? o.tipos(h, r) : pick(o.tipos || ['caja']);
              let ww = w * r(.78, .98), dd = d * r(.78, .98);
              if (h > (o.torreDesde || 1e9)) { /* zócalo + torre */
                if (K.libre(p[0], p[1], Math.max(w, d) * .6, 14)) K.edif('caja', p[0], p[1], w * .96, r(9, 16), d * .96, rot, est === 1 ? 0 : est, pick(o.tintes), .7, 1);
                ww *= r(.5, .72); dd *= r(.5, .72);
              }
              if (!K.libre(p[0], p[1], Math.max(ww, dd) * .6, h)) { h = Math.min(h, 12); if (!K.libre(p[0], p[1], Math.max(ww, dd) * .6, h)) continue; }
              const yb = o.y0 ? o.y0(p[0], p[1]) - 8 : 0;
              K.edif(tipo, p[0], p[1], ww, h + (o.y0 ? 8 : 0), dd, rot, est, pick(o.tintes || [[.5, .5, .55]]), (o.enc === undefined ? .5 : o.enc) * r(.6, 1.3), o.ev || 1, yb);
            }
          }
        },
        /* punto de luz (farola lejana, baliza, ventana en la ladera): x, y, z, color, tamaño en metros, parpadeo 0..1 */
        brillo(x, y, zz, c, tam, parp) { BR.push(x, y, zz, c[0], c[1], c[2], tam, parp || 0); },
        /* haz de luz: cono fino desde p hacia dir */
        haz(p, dir, largo, r1, c, fuerza, vivo) {
          const d = new T.Vector3(dir[0], dir[1], dir[2]).normalize(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d);
          const m = new T.Matrix4().compose(new T.Vector3(p[0] + d.x * largo / 2, p[1] + d.y * largo / 2, p[2] + d.z * largo / 2), q, new T.Vector3(1, 1, 1));
          LUZ.pon(new T.CylinderGeometry(r1, r1 * .06, largo, 10, 1, true), { m }, (v, y0) => { const k = .5 - y0 / largo; return [c[0] * k * k, c[1] * k * k, c[2] * k * k]; }, [(fuerza || .25) * .7, vivo ? 1 : 0, vivo || 0, 1]);
        },
        /* gentío: alfombra de motas sobre un polígono a ras de suelo */
        gentio(pol, y, c, esc, color) { const G2 = new T.ShapeGeometry(new T.Shape(pol.map(q => new T.Vector2(q[0], -q[1])))); G2.rotateX(-PI / 2); MON.pon(G2, { p: [0, y, 0] }, c, [0, 7, esc || .9, color ? 1 : 0]); },
        /* monte: malla de alturas f(x,z) con casas encendidas en la ladera */
        monte(x0, z0, x1, z1, nx, nz, f, c, luces, cl2) {
          const gg = new T.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); gg.rotateX(-PI / 2); const a = gg.attributes.position;
          for (let i = 0; i < a.count; i++) { const xx = a.getX(i) + (x0 + x1) / 2, zz = a.getZ(i) + (z0 + z1) / 2; a.setXYZ(i, xx, f(xx, zz), zz); }
          gg.computeVertexNormals(); MON.pon(gg, null, c, [0, 0, 1, .03]);
          for (let i = 0; i < (luces || 0); i++) { const xx = r(x0, x1), zz = r(z0, z1), y = f(xx, zz); if (y > 3 && (!cl2 || cl2(xx, zz, y))) K.brillo(xx, y + 1.5, zz, r() < .8 ? [1, .72, .36] : [.8, .9, 1], r(1.2, 2.4), r() < .1 ? .5 : 0); }
        },
        vivo(f) { VIVOS.push(f); },
        /* malla suelta con transformación propia (norias, barcos): geo de Geo().malla */
        suelta(G2, doble) { const m = G2.malla(doble ? MAT_MON_2 : MAT_MON); m.matrixAutoUpdate = true; m.frustumCulled = false; g.add(m); return m; },
        cierra() {
          /* máscara → textura */
          const tx = new T.CanvasTexture(cv); tx.flipY = false; tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping; tx.anisotropy = 4; tira.push(tx);
          const su = hazSuelo(tx, R, def.suelo); if (!def.decorado) g.add(su.tierra); if (!def.todoTierra) g.add(su.agua);
          K.tris = 4;
          /* edificios */
          Object.keys(inst).forEach(tipo => {
            const L = inst[tipo], n = L.length, geo = TIPOS[tipo].clone(); tira.push(geo);
            const aA = new Float32Array(n * 4), aC = new Float32Array(n * 3), me = new T.InstancedMesh(geo, MAT_EDIF, n);
            L.forEach((e, i) => { M4.compose(V1.set(e[0], e[1], e[2]), QT.setFromEuler(EU.set(0, -e[6], 0)), V2.set(e[3], e[4], e[5])); me.setMatrixAt(i, M4);
              aA.set([e[7], e[8], e[9], e[10]], i * 4); aC.set(e[11], i * 3); });
            geo.setAttribute('aA', new T.InstancedBufferAttribute(aA, 4)); geo.setAttribute('aC', new T.InstancedBufferAttribute(aC, 3));
            me.frustumCulled = false; me.matrixAutoUpdate = false; g.add(me); K.tris += geo.attributes.position.count / 3 * n;
            if (ESP) { const e2 = new T.InstancedMesh(geo, MAT_EDIF_E, n); e2.instanceMatrix = me.instanceMatrix; e2.frustumCulled = false; e2.matrixAutoUpdate = false; e2.renderOrder = -2; g.add(e2); K.tris += geo.attributes.position.count / 3 * n; }
          });
          /* monumentos, su reflejo y la luz */
          if (MON.n) { const m = MON.malla(MAT_MON); m.frustumCulled = false; g.add(m); K.tris += MON.n; if (ESP) { const e = new T.Mesh(m.geometry, MAT_MON_E); e.frustumCulled = false; e.matrixAutoUpdate = false; e.renderOrder = -2; g.add(e); K.tris += MON.n; } }
          if (SECO.n) { const m = SECO.malla(MAT_MON); m.frustumCulled = false; g.add(m); K.tris += SECO.n; }
          if (MON2.n) { const m = MON2.malla(MAT_MON_2); m.frustumCulled = false; g.add(m); K.tris += MON2.n; if (ESP) { const e = new T.Mesh(m.geometry, MAT_MON_2E); e.frustumCulled = false; e.matrixAutoUpdate = false; e.renderOrder = -2; g.add(e); K.tris += MON2.n; } }
          if (LUZ.n) { const m = LUZ.malla(MAT_LUZ); m.frustumCulled = false; m.renderOrder = 6; g.add(m); K.tris += LUZ.n; }
          /* puntos de luz */
          if (BR.length) {
            const n = BR.length / 8, bg = new T.BufferGeometry(), ibb = new T.InterleavedBuffer(new Float32Array(BR), 8);
            bg.setAttribute('position', new T.InterleavedBufferAttribute(ibb, 3, 0)); bg.setAttribute('aK', new T.InterleavedBufferAttribute(ibb, 4, 3)); bg.setAttribute('aP', new T.InterleavedBufferAttribute(ibb, 1, 7));
            bg.boundingSphere = new T.Sphere(new T.Vector3(), 1e5); tira.push(bg);
            const p = new T.Points(bg, MAT_BRILLO); p.frustumCulled = false; p.renderOrder = 5; g.add(p);
            if (ESP) { const e = new T.Points(bg, MAT_BRILLO_E); e.frustumCulled = false; e.renderOrder = 1; g.add(e); }
          }
          g.updateMatrixWorld(true);
          K.calls = g.children.length;
          return K;
        }
      };
      return K;
    };
    const mkBrillo = e => hazMat(`
      attribute vec4 aK; attribute float aP; uniform float uPx; uniform float uEsp; varying vec3 vK;
      void main(){ vec3 p=position; if(uEsp<0.) p.y=-p.y*1.45;
        vec4 w=uDir*vec4(p,1.); vec4 mv=viewMatrix*w; gl_Position=projectionMatrix*mv; float d=max(-mv.z,.5);
        float px=aK.w*uPx/d, pm=max(px,1.5); float tw=1.-aP*(.5+.5*sin(uT*(2.+aP*5.)+position.x*.7+position.z*1.3));
        vK=aK.rgb*tw*(px/pm)*(px/pm)*exp(-d*uNie.w*.6)*(uEsp<0.?.35:1.); gl_PointSize=min(pm,uPx*.2)*(uEsp<0.?1.5:1.); }`, `
      varying vec3 vK; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(aPantalla(vK*(pow(max(1.-r,0.),2.5)*1.3+pow(max(1.-r,0.),10.)*2.)),1.); }`,
    { uni: { uEsp: { value: e } }, op: { transparent: true, blending: T.AdditiveBlending, depthWrite: false } });
    const MAT_BRILLO = mkBrillo(1), MAT_BRILLO_E = mkBrillo(-1);

    /* registro de ciudades, en el orden oficial del viaje */
    const DEFS = [], CIUDAD = d => { DEFS.push(d); };
    const cada = (K, clave, periodo, f) => { const q = K.reloj || (K.reloj = {}); const t = UNI.uT.value; if (q[clave] === undefined || t < q[clave] - 30) q[clave] = t; let n = 0; while (t >= q[clave] && n++ < 4) { q[clave] += typeof periodo === 'function' ? periodo() : periodo; f(); } };
    const elige = a => a[Math.floor(rnd() * a.length) % a.length];
