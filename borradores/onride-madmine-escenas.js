/* OnRide · MADMINE — decorado, personajes e historias del viaje. Lo carga onride-madmine.js, que le pasa su `ctx`
   (vía, luz, materiales, sonido, gálibo). Todo se coloca respecto a la vía: s (metros recorridos), a la derecha (+x) o
   izquierda (−x), por encima del raíl (y) y hacia atrás (+z) o hacia delante (−z).
   NORMA: nada entra en la caja que barre la vagoneta. `choca()` lo comprueba al colocar cada pieza y la descarta si la invade. */
(function () {
  const TAU = Math.PI * 2, cl = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  window.MADMINE_ESCENAS = async function (ctx) {
    const { T, W, R, E, K, GEMA } = ctx, P = R.P, UP = new T.Vector3(0, 1, 0), CERO = new T.Vector3();
    let sem = 20261207; const rnd = () => { sem = (sem + 0x6D2B79F5) | 0; let t = Math.imul(sem ^ (sem >>> 15), 1 | sem); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, ra = (a, b) => a + (b - a) * rnd(), elige = a => a[Math.floor(rnd() * a.length)];
    const AT = {}; if (ctx.atrezo) ctx.atrezo.scene.traverse(o => { if (o.isMesh) { AT[o.name] = o; o.geometry.computeBoundingBox(); } });
    const SN = () => ctx.SN, v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3();
    const GAF = !!(window.ORQ && ORQ.gafas), LEJOS_Q = 38;   /* v53.19 · modo gafas: los topos (y sus armas) a más de 38 m no se dibujan; los pistoleros de cartón, a más de 60 m */
    let malos = 0;

    /* ---------- sitios: el marco de la vía en s, con la vertical del mundo ---------- */
    const marco = s => { const i = ctx.idx(s), f = R.F[i].clone().setY(0); if (f.lengthSq() < .04) f.fromArray(R.asc.f); f.normalize(); const l = new T.Vector3().crossVectors(f, UP).normalize(); return { i, s, p: P[i], f, l, m: new T.Matrix4().makeBasis(l, UP, f.clone().negate()).setPosition(P[i]) }; };
    const pt = (s, x, y, z) => { const k = typeof s === 'number' ? marco(s) : s; return k.p.clone().addScaledVector(k.l, x || 0).addScaledVector(UP, y || 0).addScaledVector(k.f, -(z || 0)); };
    const lzS = s => ctx.lzDe(ctx.idx(s));
    /* suelo bajo un punto (altura del mundo) y rayo contra la roca */
    const suelo = (p, lejos) => { const y = ctx.suelo(p.x, p.y, p.z, lejos || 40); return y === null ? null : y; };
    const rayo = (o, d, lejos) => { const h = ctx.rayo(o, d, lejos || 40); if (!h) return null; const n = h.face.normal.clone(); if (n.dot(d) > 0) n.negate(); return { p: h.point, n, d: h.distance }; };
    /* ¿algún punto de la caja (transformada) invade el gálibo? */
    const choca = (caja, m4, margen) => { const a = caja.min, b = caja.max, e = m4.elements, sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[9], e[10]), n = d => cl(Math.ceil(d / .6) + 1, 3, 20), nx = n((b.x - a.x) * sx), ny = n((b.y - a.y) * sy), nz = n((b.z - a.z) * sz);
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) { v1.set(lerp(a.x, b.x, i / (nx - 1)), lerp(a.y, b.y, j / (ny - 1)), lerp(a.z, b.z, k / (nz - 1))).applyMatrix4(m4); if (R.galibo(v1, margen === undefined ? .1 : margen)) return true; } return false; };
    const libre = (p, r) => !R.galibo(p, r || .1);
    const segLibre = (a, b, r) => { const n = Math.max(2, Math.ceil(a.distanceTo(b) / .25)); for (let k = 0; k <= n; k++) { v1.lerpVectors(a, b, k / n); if (R.galibo(v1, (r || .1) + .06)) return false; } return true; };

    /* ---------- grupos que solo se dibujan cuando toca ---------- */
    const vis = []; const grupo = fn => { const g = new T.Group(); W.add(g); vis.push([g, fn]); return g; }, tramo = (a, b) => grupo(st => st.s >= a && st.s <= b);
    const vivos = []; const vive = (g, fn) => vivos.push([g, fn]);          /* fn(dt, st, t) solo si su grupo se ve */

    /* ---------- materiales ---------- */
    const MC = {}; const mat = (n, lz, o) => { const k = n + '|' + lz.map(v => v.toFixed(2)).join() + (o ? JSON.stringify(o) : ''); return MC[k] || (MC[k] = ctx.std(n, Object.assign({ luz: lz }, o || {}))); };
    const HIERRO = lz => mat(null, lz, { color: K(0x4d4844), rug: .5, metal: .85 }), LATON = lz => mat(null, lz, { color: K(0xc9973a), rug: .35, metal: .9 }), LONA = lz => mat(null, lz, { color: K(0xcbb78c), rug: .95, doble: 1 });
    const MA = {}; const matA = nom => MA[nom] || (MA[nom] = ctx.std('a_' + nom));
    /* piezas de carpintería en una sola malla: A = obra(grupo, lz) → A.tabla / A.viga / A.hierro / A.chapa son acumuladores; A.cierra() */
    const obra = (g, lz) => { const a = { tabla: ctx.hazAcum(), viga: ctx.hazAcum(), hierro: ctx.hazAcum(), chapa: ctx.hazAcum(), laton: ctx.hazAcum() };
      a.cierra = () => { [['tabla', mat('tabla', lz)], ['viga', mat('viga', lz)], ['chapa', mat('chapa', lz)], ['hierro', HIERRO(lz)], ['laton', LATON(lz)]].forEach(([n, m]) => { if (!a[n].n) return; const x = a[n].malla(m); x.geometry.computeBoundingSphere(); g.add(x); }); return a; };
      /* viga entre dos puntos solo si no invade el gálibo */
      a.v = (p0, p1, sec, cual) => { if (!segLibre(p0, p1, sec / 2)) { malos++; return false; } a[cual || 'viga'].viga(p0, p1, sec, sec, 1); return true; };
      return a; };

    /* ---------- atrezo por lotes: cada modelo, una sola llamada de dibujo por grupo ---------- */
    const Lote = g => { const L = {}, q = new T.Quaternion(), e = new T.Euler(), sc = new T.Vector3();
      return { pon(nom, p, ry, esc, lz, rx, rz) { const src = AT[nom]; if (!src) return false; e.set(rx || 0, ry || 0, rz || 0, 'YXZ'); const m = new T.Matrix4().compose(p, q.setFromEuler(e), typeof esc === 'number' ? sc.setScalar(esc) : sc.fromArray(esc || [1, 1, 1]));
          if (choca(src.geometry.boundingBox, m)) { malos++; return false; } (L[nom] || (L[nom] = [])).push({ m, lz: lz || [0, 0, 0] }); return true; },
        cierra() { for (const nom in L) { const src = AT[nom].geometry, a = L[nom], g2 = new T.BufferGeometry(); for (const k in src.attributes) g2.setAttribute(k, src.attributes[k]); g2.setIndex(src.index);
            const lz = new Float32Array(a.length * 3), im = new T.InstancedMesh(g2, matA(nom), a.length), caja = new T.Box3(), b = new T.Box3();
            a.forEach((o, i) => { im.setMatrixAt(i, o.m); lz.set(o.lz, i * 3); caja.union(b.copy(src.boundingBox).applyMatrix4(o.m)); });
            g2.setAttribute('aLuz', new T.InstancedBufferAttribute(lz, 3)); g2.boundingBox = caja; g2.boundingSphere = caja.getBoundingSphere(new T.Sphere()); g.add(im); } } }; };
    /* una pieza suelta del atrezo (para llevarla en la mano o moverla) */
    const suelto = (nom, lz) => { const s = AT[nom]; if (!s) return new T.Group(); return new T.Mesh(s.geometry, mat('a_' + nom, lz)); };

    /* ---------- puntos de luz, llamas, humo y vapor ---------- */
    const texB = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); ctx.tira.push(t); return t; })();
    const matP = {}; const matPuntos = adit => matP[adit] || (matP[adit] = (() => { const m = new T.PointsMaterial({ map: texB, size: 1, sizeAttenuation: true, transparent: true, depthWrite: false, vertexColors: true, blending: adit ? T.AdditiveBlending : T.NormalBlending, fog: true });
      m.onBeforeCompile = sh => { sh.uniforms.uT = ctx.UL.uT;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTam;attribute vec3 aVel;attribute vec3 aVid;uniform float uT;varying float vA;float u_;')
          .replace('#include <begin_vertex>', 'vec3 transformed=position;u_=0.;if(aVid.x>0.){u_=fract(uT/aVid.x+aVid.y);transformed+=aVel*(u_*aVid.x);transformed.y-=aVid.z<0.?4.9*u_*u_*aVid.x*aVid.x:0.;vA=sin(3.1416*sqrt(u_));}else{vA=1.-aVid.z*(.5+.5*sin(uT*11.+aVid.y*40.)*sin(uT*7.3+aVid.y*17.));}')
          .replace('gl_PointSize = size;', 'gl_PointSize=size*aTam*(aVid.x>0.?1.+max(aVid.z,0.)*u_:1.);');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA;')
          .replace('#include <fog_fragment>', adit ? 'gl_FragColor.rgb*=vA;\n#ifdef USE_FOG\ngl_FragColor.rgb*=exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);\n#endif' : 'gl_FragColor.a*=vA;\n#include <fog_fragment>'); };
      m.customProgramCacheKey = () => 'mmp' + (adit ? 1 : 0); ctx.mats.push(m); return m; })());
    /* Puntos(g, aditivo).pon(p, tamaño m, [r,g,b], velocidad, vida s, k) — vida 0: fijo y k = parpadeo · vida > 0: sube con `vel`, k = cuánto crece (k < 0: cae con la gravedad) */
    const Puntos = (g, adit) => { const po = [], co = [], ta = [], ve = [], vi = []; return { n: 0, pon(p, tam, c, vel, vida, k, fase) { po.push(p.x, p.y, p.z); co.push(c[0], c[1], c[2]); ta.push(tam); ve.push(vel ? vel.x : 0, vel ? vel.y : 0, vel ? vel.z : 0); vi.push(vida || 0, fase === undefined ? rnd() : fase, k || 0); this.n++; return this; },
      cierra() { if (!po.length) return null; const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(po, 3)); ge.setAttribute('color', new T.Float32BufferAttribute(co, 3)); ge.setAttribute('aTam', new T.Float32BufferAttribute(ta, 1)); ge.setAttribute('aVel', new T.Float32BufferAttribute(ve, 3)); ge.setAttribute('aVid', new T.Float32BufferAttribute(vi, 3));
        const o = new T.Points(ge, matPuntos(adit)); o.frustumCulled = false; o.renderOrder = adit ? 6 : 5; g.add(o); return o; } }; };
    const FUEGO = [1, .55, .18], AMBAR = [1, .72, .38];
    /* hoguera o llama: lenguas que suben y parpadean + su luz */
    const llama = (pu, p, tam, luz, s) => { for (let k = 0; k < 9; k++) pu.pon(v1.copy(p).add(v2.set(ra(-.12, .12) * tam, ra(0, .15) * tam, ra(-.12, .12) * tam)), ra(.5, .9) * tam, k % 3 ? FUEGO : [1, .8, .3], v3.set(ra(-.1, .1), ra(.7, 1.3) * tam, ra(-.1, .1)), ra(.5, .9), .4);
      pu.pon(p, tam * 1.6, [.9, .4, .1], null, 0, .35); if (luz) ctx.farol(v1.copy(p).setY(p.y + .5 * tam), luz, [1, .55, .22], s); };
    const humo = (pu, p, n, tam, col, vel, vida, disp, crece) => { for (let k = 0; k < n; k++) pu.pon(v1.copy(p).add(v2.set(ra(-1, 1), ra(-.3, .3), ra(-1, 1)).multiplyScalar(disp || .2)), tam * ra(.7, 1.2), col, v3.copy(vel).add(v2.set(ra(-.15, .15), ra(-.1, .1), ra(-.15, .15))), vida * ra(.8, 1.2), crece === undefined ? 1.6 : crece); };

    /* ---------- rótulos pintados (sin texto que traducir: nombre de la mina y pictogramas) ---------- */
    const rotulo = (w, h, pinta, lz, emi) => { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext('2d'); pinta(x, c.width, c.height); const t = new T.CanvasTexture(c); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; t.anisotropy = 4; ctx.tira.push(t);
      const m = ctx.std(null, { luz: lz, rug: .9 }); m.map = t; if (emi) { m.emissiveMap = t; m.emissive = new T.Color(emi, emi, emi); } const o = new T.Mesh(new T.PlaneGeometry(w, h), m); return o; };
    const madera = (x, w, h, c) => { x.fillStyle = c || '#6b4a2c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${i % 2 ? 40 : 140},${i % 2 ? 25 : 100},${i % 2 ? 10 : 60},.12)`; x.fillRect(0, Math.random() * h, w, 1 + Math.random() * 3); } x.strokeStyle = 'rgba(30,18,8,.8)'; x.lineWidth = 6; x.strokeRect(5, 5, w - 10, h - 10); };
    const gemaIco = (x, cx, cy, r, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r * .7, cy - r * .2); x.lineTo(cx, cy + r); x.lineTo(cx - r * .7, cy - r * .2); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r * .7, cy - r * .2); x.lineTo(cx, cy - r * .2); x.closePath(); x.fill(); };
    const picoIco = (x, cx, cy, r) => { x.save(); x.translate(cx, cy); x.strokeStyle = '#2a1a0c'; x.lineCap = 'round'; [-1, 1].forEach(s => { x.save(); x.rotate(s * .7); x.lineWidth = r * .16; x.beginPath(); x.moveTo(0, r); x.lineTo(0, -r * .8); x.stroke(); x.lineWidth = r * .2; x.beginPath(); x.moveTo(-r * .6, -r * .55); x.quadraticCurveTo(0, -r * 1.1, r * .6, -r * .55); x.stroke(); x.restore(); }); x.restore(); };
    const hex = c => '#' + c.toString(16).padStart(6, '0');
    const fondoMina = (x, cw, ch) => { madera(x, cw, ch, '#7a5430'); GEMA.forEach((c, i) => gemaIco(x, cw * (.06 + (i > 1 ? .82 : 0) + (i % 2) * .06), ch * (.34 + (i % 2) * .3), ch * .14, hex(c))); };
    const cartelMina = (w, h, lz) => { const o = rotulo(w, h, (x, cw, ch) => { madera(x, cw, ch, '#7a5430'); x.fillStyle = '#f4e3c0'; x.strokeStyle = '#2a1608'; x.lineWidth = ch * .05; x.font = `900 ${Math.round(ch * .56)}px Russo, "Arial Black", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText('MADMINE', cw / 2, ch * .52); x.fillText('MADMINE', cw / 2, ch * .52);
      GEMA.forEach((c, i) => gemaIco(x, cw * (.06 + (i > 1 ? .82 : 0) + (i % 2) * .06), ch * (.34 + (i % 2) * .3), ch * .14, hex(c))); }, lz);
      if (window.ORMUNDOS && ORMUNDOS.rotuloLogo) ORMUNDOS.rotuloLogo(o.material.map, 'madmine', fondoMina, [.16, .05, .84, .95]);   /* v45.5 · el logo de MADMINE en los rótulos */
      return o; };

    /* ---------- gemas y cristales: racimos de prismas que brillan con su propio color ---------- */
    const geoGema = (() => { /* v52.94 · cristales al estilo suave del cartel: prismas hexagonales ahusados con punta achaflanada y normales a medio camino entre la cara y el eje (brillan como pulidos, sin el aspecto de papel doblado), sobre un terrón de roca cristalina liso */
      const P = [], N = [], C = [], V = (x, y, z) => new T.Vector3(x, y, z);
      const tri = (a, b, c, na, nb, nc) => { [[a, na], [b, nb], [c, nc]].forEach(([p, n]) => { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); }); };
      const prisma = (x, z, inc, giro, h, r) => { e0.set(inc, giro, 0, 'YXZ'); q0.setFromEuler(e0); const M0 = new T.Matrix4().compose(V(x, 0, z), q0, V(1, 1, 1)), NQ = q0, LADOS = 6, rb = r, rt = r * .78, yc = h, yt = h + r * .5, rc = r * .5, ya = h + r * 1.35;
        const anillo = (y, rad, ph) => { const o = []; for (let i = 0; i < LADOS; i++) { const a = i / LADOS * TAU + ph; o.push(V(Math.cos(a) * rad, y, Math.sin(a) * rad)); } return o; };
        const A0 = anillo(0, rb, 0), A1 = anillo(yc, rt, 0), A2 = anillo(yt, rc, 0), tip = V(0, ya, 0), W = (p, rad) => p.clone().applyMatrix4(M0), nrm = (p, cara, k) => { const rad = V(p.x, 0, p.z).normalize(); return cara.clone().multiplyScalar(k).addScaledVector(rad, 1 - k).normalize().applyQuaternion(NQ); };
        const cuerpo = (L0, L1) => { for (let i = 0; i < LADOS; i++) { const j = (i + 1) % LADOS, a = L0[i], b = L0[j], c = L1[j], d = L1[i], f = new T.Vector3().crossVectors(b.clone().sub(a), d.clone().sub(a)).normalize(); const n = p => nrm(p, f, .55); tri(W(a), W(b), W(c), n(a), n(b), n(c)); tri(W(a), W(c), W(d), n(a), n(c), n(d)); } };
        cuerpo(A0, A1); cuerpo(A1, A2);
        for (let i = 0; i < LADOS; i++) { const j = (i + 1) % LADOS, a = A2[i], b = A2[j], f = new T.Vector3().crossVectors(b.clone().sub(a), tip.clone().sub(a)).normalize(), n = p => nrm(p, f, .7); tri(W(a), W(b), W(tip), n(a), n(b), V(0, 1, 0).applyQuaternion(NQ)); } };
      const e0 = new T.Euler(), q0 = new T.Quaternion();
      /* terrón de roca cristalina: icosaedro aplastado y abollado, normales radiales (liso) */
      const ico = new T.IcosahedronGeometry(.5, 2), ip = ico.attributes.position; for (let i = 0; i < ip.count; i++) { const x = ip.getX(i), y = ip.getY(i), z = ip.getZ(i), k = 1 + .14 * Math.sin(x * 9 + z * 5) + .08 * Math.sin(y * 11 + x * 3); ip.setXYZ(i, x * k * 1.08, y * k * .74, z * k * 1.08); } ico.computeVertexNormals();
      const nB = ip.count; for (let i = 0; i < nB; i++) { P.push(ip.getX(i), ip.getY(i) + .02, ip.getZ(i)); const nn = ico.attributes.normal; N.push(nn.getX(i), nn.getY(i), nn.getZ(i)); } ico.dispose();
      [[0, 0, .05, 0, .98, .19], [.14, .02, .36, .2, .66, .14], [-.13, .06, -.34, .9, .72, .15], [.04, -.14, .4, -1.2, .54, .12], [-.07, .14, -.38, 2.4, .5, .115], [.16, .11, .5, 1.9, .38, .1], [-.16, -.09, .46, 3.6, .42, .105], [.02, .2, -.52, 5.1, .3, .085], [-.2, -.02, .3, 4.4, .34, .09]].forEach(a => prisma(...a));
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.computeBoundingBox();
      const po = g.attributes.position, co = new Float32Array(po.count * 3); for (let i = 0; i < po.count; i++) { const v = i < nB * 1 && false ? .24 : .16 + .84 * Math.pow(cl(Math.hypot(po.getY(i), po.getX(i) * .6, po.getZ(i) * .6) / 1.05, 0, 1), 1.3); co[i * 3] = co[i * 3 + 1] = co[i * 3 + 2] = i < nB ? .42 : Math.max(v, .3); } g.setAttribute('color', new T.BufferAttribute(co, 3)); return g; })();
    /* luz propia suave que late + destello en las aristas que miran de canto: se ven talladas, no planas */
    const matGema = ctx.ilum(new T.MeshStandardMaterial({ roughness: .1, metalness: .3, vertexColors: true }), { emi: 'diffuseColor.rgb*(.78+.28*sin(uT*2.3+vWPm.x*2.1+vWPm.y*3.3+vWPm.z*1.7))*(.8+.2*sin(dot(vWPm,vec3(2.3,3.7,1.9))+2.*sin(vWPm.y*1.3+vWPm.x*.9)))+(diffuseColor.rgb*.6+vec3(.45))*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.)*vColor.r' });
    const COLG = GEMA.map(c => K(c));
    const geoSombraG = (() => { const g = new T.CircleGeometry(1, 16); g.rotateX(-Math.PI / 2); g.translate(0, .13, 0); ctx.geos.push(g); return g; })();
    const matSombraG = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 4, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.45, '#aaa'); gr.addColorStop(1, '#000'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
      const t = new T.CanvasTexture(c); ctx.tira.push(t); const m = new T.MeshBasicMaterial({ color: 0x000000, alphaMap: t, transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); ctx.geos.push(m); return m; })();
    /* Gemas(g).pon(p, normal, escala, color) */
    const Gemas = g => { const a = []; return { n: 0, pon(p, n, esc, col, giro) { p = p.clone().addScaledVector(n, -.06 * esc); const q = new T.Quaternion().setFromUnitVectors(UP, n).multiply(new T.Quaternion().setFromAxisAngle(UP, giro === undefined ? rnd() * TAU : giro)), m = new T.Matrix4().compose(p, q, new T.Vector3(esc, esc * ra(.8, 1.3), esc));
          if (choca(geoGema.boundingBox, m, esc > 1.8 ? .8 : .1)) { malos++; return false; } a.push([m, col === undefined ? Math.floor(rnd() * 4) : col]); this.n++; return true; },
        cierra() { if (!a.length) return; const g2 = new T.BufferGeometry(); for (const k in geoGema.attributes) g2.setAttribute(k, geoGema.attributes[k]); const im = new T.InstancedMesh(g2, matGema, a.length), caja = new T.Box3(), b = new T.Box3();
          a.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, COLG[c]); caja.union(b.copy(geoGema.boundingBox).applyMatrix4(m)); }); g2.setAttribute('aLuz', new T.InstancedBufferAttribute(new Float32Array(a.length * 3), 3)); g2.boundingBox = caja; g2.boundingSphere = caja.getBoundingSphere(new T.Sphere()); g.add(im);
          /* mancha oscura de contacto en la roca alrededor de la base (oclusión): la gema se lee clavada, no pegada */
          const ds = new T.InstancedMesh(geoSombraG, matSombraG, a.length), sc = new T.Matrix4().makeScale(1.25, 1, 1.25), mm = new T.Matrix4(); a.forEach(([m], i) => ds.setMatrixAt(i, mm.copy(m).multiply(sc))); ds.boundingBox = null; ds.frustumCulled = false; ds.renderOrder = 3; g.add(ds); } }; };
    const LUZG = [[.72, .38, 1], [.25, 1, .48], [1, .26, .3], [.5, .44, 1]];

    /* ---------- los topos mineros ---------- */
    const CASCOS = [0xf7c21a, 0xe23b22, 0xf2efe6, 0x2f7fe0, 0x3fb950, 0xff8a1e, 0x9b4fd6, 0x19b7b0], PANU = [0xd8452e, 0x3a78c9, 0xf2c230, 0x4caf50, 0x9b4fd6];
    const MT = {}, mTopo = (lz, col, emi) => { const k = lz.join() + '|' + col + '|' + (emi || ''); return MT[k] || (MT[k] = ctx.ilum(new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, color: col === undefined ? 0xffffff : K(col) }), { luz: lz, emi })); };   /* un material por luz y color: los topos iguales lo comparten */
    const TOPOS = [], OBJ = [];
    /* v52.52 · armas de los topos (indios contra vaqueros): arco con flecha y hacha arrojadiza; vuelan de verdad hacia los pistoleros */
    const matAr = {}, mAr = (lz, c, r, m) => { const k = lz.join() + c; return matAr[k] || (matAr[k] = ctx.ilum(new T.MeshStandardMaterial({ color: K(c), roughness: r, metalness: m }), { luz: lz })); };
    const flechaMalla = lz => { const g = new T.Group(), eje = new T.Mesh(new T.CylinderGeometry(.008, .008, .56, 5), mAr(lz, 0xb98f5a, .8, 0)), pun = new T.Mesh(new T.ConeGeometry(.026, .08, 5), mAr(lz, 0x9aa0a8, .4, .8)), p1 = new T.Mesh(new T.BoxGeometry(.002, .07, .05), mAr(lz, 0xd8452e, .9, 0)), p2 = p1.clone(); eje.position.y = -.28; pun.position.y = -.6; pun.rotation.x = Math.PI; p1.position.y = -.05; p2.position.y = -.05; p2.rotation.y = Math.PI / 2; g.add(eje, pun, p1, p2); return g; };
    const hachaMalla = lz => { const g = new T.Group(), m = new T.Mesh(new T.CylinderGeometry(.016, .02, .42, 6), mAr(lz, 0x7a4824, .8, 0)), h = new T.Mesh(new T.BoxGeometry(.03, .13, .2), mAr(lz, 0x9aa0a8, .35, .8)); m.position.y = -.21; h.position.set(0, -.4, .08); g.add(m, h); return g; };
    /* topo({ lz, esc, casco, panuelo, pico, sinCasco }) → grupo mirando a +z; modo: 'quieto' | 'saluda' | 'salta' | 'pica' | 'toca' | 'palanca' | 'bandera' | 'bombea' */
    /* el modelo: piel de una pieza con esqueleto (topo.glb) + accesorios rígidos que cuelgan de sus huesos */
    const TP = {}; if (ctx.topo) ctx.topo.scene.traverse(o => { if (o.isSkinnedMesh) TP.piel = o; else if (o.isMesh) TP[o.name] = o; }); const ABRE = 62 * Math.PI / 180;
    /* menos piezas por topo: la cara va dentro de la piel (pegada al hueso de la cabeza) y la lámpara dentro del casco (alfa 0 = cristal que da luz) */
    const junta = (ga, gb, m4, fijo) => { const na = ga.attributes.position.count, gt = gb.clone(), nb = gt.attributes.position.count, g2 = new T.BufferGeometry(); if (m4) gt.applyMatrix4(m4);
      for (const k in ga.attributes) { const A = ga.attributes[k], B = gt.attributes[k], it = A.itemSize, arr = new A.array.constructor((na + nb) * it); arr.set(A.array.subarray(0, na * it)); if (B && B.itemSize === it && B.array.constructor === A.array.constructor) arr.set(B.array.subarray(0, nb * it), na * it); else if (B) for (let i = 0; i < nb; i++) for (let j = 0; j < it; j++) arr[(na + i) * it + j] = j < B.itemSize ? B.array[i * B.itemSize + j] * (A.normalized && !B.normalized ? 65535 : 1) : (A.normalized ? 65535 : 1); else if (fijo && fijo[k]) for (let i = 0; i < nb; i++) arr.set(fijo[k], (na + i) * it); g2.setAttribute(k, new T.BufferAttribute(arr, it, A.normalized)); }
      const ia = ga.index.array, ib = gt.index.array, idx = new (na + nb > 65535 ? Uint32Array : Uint16Array)(ia.length + ib.length); idx.set(ia); for (let i = 0; i < ib.length; i++) idx[ia.length + i] = ib[i] + na; g2.setIndex(new T.BufferAttribute(idx, 1)); g2.userData.na = na; return g2; };
    if (TP.piel && TP.topo_cara) { const sk = TP.piel.skeleton, ih = sk.bones.findIndex(b => b.name === 'cabeza'); TP.pielG = junta(TP.piel.geometry, TP.topo_cara.geometry, sk.boneInverses[ih].clone().invert().premultiply(TP.piel.bindMatrixInverse), { skinIndex: [ih, 0, 0, 0], skinWeight: [1, 0, 0, 0] }); TP.pielG.boundingSphere = new T.Sphere(new T.Vector3(0, .3, 0), .8); }
    if (TP.topo_casco && TP.topo_lampara) { const g2 = TP.cascoG = junta(TP.topo_casco.geometry, TP.topo_lampara.geometry), c = g2.attributes.color; if (c && c.itemSize === 4) for (let i = g2.userData.na; i < c.count; i++) c.setW(i, 0); }
    function topo(o) { o = o || {}; const g = new T.Group(); if (!TP.piel) return g; const lz = o.lz || [0, 0, 0], mb = mTopo(lz), sk = TP.piel.skeleton, H = {}, hs = [];
      /* copia del esqueleto: cada topo mueve sus propios huesos */
      sk.bones.forEach(b => { const c = new T.Bone(); c.name = b.name; c.position.copy(b.position); c.quaternion.copy(b.quaternion); c.scale.copy(b.scale); H[b.name] = c; hs.push(c); });
      sk.bones.forEach(b => { if (b.parent && b.parent.isBone) H[b.parent.name].add(H[b.name]); else g.add(H[b.name]); });
      /* hombros: un pivote con los ejes del modelo (brazo colgando) y, dentro, el hueso girado desde la pose de brazos abiertos */
      const hombro = (n, sg) => { const b = H[n], pv = new T.Object3D(); pv.position.copy(b.position); b.parent.add(pv); pv.add(b); b.position.set(0, 0, 0); b.rotation.set(0, 0, -sg * ABRE); return pv; };
      const cu = H.cuerpo, ca = H.cabeza, bd = hombro('brazoD', -1), bi = hombro('brazoI', 1);
      const piel = new T.SkinnedMesh(TP.pielG || TP.piel.geometry, mTopo(lz, 0xffffff, 'diffuseColor.rgb*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2)*.32'));   /* pelusa: el pelo se aclara de canto */ piel.bind(new T.Skeleton(hs, sk.boneInverses), TP.piel.bindMatrix); g.add(piel);
      const mk = (n, m, en) => { const x = new T.Mesh(TP['topo_' + n].geometry, m); en.add(x); return x; };
      if (!TP.pielG) mk('cara', mb, ca);
      if (!o.sinCasco) { const col = o.casco === undefined ? elige(CASCOS) : o.casco; if (TP.cascoG) ca.add(new T.Mesh(TP.cascoG, mTopo(lz, col, 'vColor.rgb*1.7*(1.-vColor.a)'))); else { mk('casco', mTopo(lz, col), ca); mk('lampara', mTopo(lz, 0xffffff, 'diffuseColor.rgb*1.6'), ca); } }
      g.scale.setScalar(o.esc || 1.5);
      const d = g.userData; d.cu = cu; d.ca = ca; d.bi = bi; d.bd = bd; d.md = H.manoD; d.mi = H.manoI; d.piel = piel; d.f = rnd() * 10; d.vz = vozDe(TOPOS.length); d.modo = o.modo || 'quieto'; d.mira = o.mira !== false; d.y0 = null; d.u = 0;
      if (o.pico && TP.pico) { const pk = new T.Mesh(TP.pico.geometry, mb); pk.position.set(-.05, -.17, .05); pk.rotation.set(1.25, 0, 0); pk.scale.setScalar(1.15); bd.add(pk); d.pico = pk; }
      if (o.arma) { d.tipo = o.arma === 'hacha' ? 'hacha' : 'arco'; d.ph = 0; d.sale = 0; d.tNext = .6 + Math.random() * 2.2; d.ac = 0; d.lzp = lz;
        if (d.tipo === 'arco') { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 5 - 1; pts.push(new T.Vector3(0, -.13 * (1 - u * u), u * .42)); }
          const ar = new T.Group(), arc = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 18, .017, 6), mAr(lz, 0x6b4a2c, .8, 0)), cuer = new T.Mesh(new T.CylinderGeometry(.004, .004, .84, 4), mAr(lz, 0xe8e0c8, .9, 0)); cuer.rotation.x = Math.PI / 2; cuer.position.y = .01; const fl = flechaMalla(lz); fl.position.set(0, .03, 0); ar.add(arc, cuer, fl); ar.position.set(0, -.2, .04); bi.add(ar); d.arma = ar; d.flecha = fl; }
        else { const ar = hachaMalla(lz); ar.position.set(0, -.2, .04); bd.add(ar); d.arma = ar; } }
      TOPOS.push(g); return g; }
    /* v52.3 · VOCES DE LOS TOPOS: cada topo tiene su sonidito (seis timbres × tono, formantes y ritmo propios según su número) y lo suelta al pasar junto a él.
       Se sintetiza en el AudioContext del viaje (sale por ORBUS, grupo «viaje»): fuente en diente de sierra con vibrato → dos formantes en paralelo + un soplo de aire. Todo entre 300 Hz y 6 kHz (el paso alto de 100 Hz no se come nada).
       sílaba: [inicio s, duración s, f0 inicial Hz, f0 final Hz, F1, F2, amplitud] */
    /*VOZ-INI*/
    const VOZ = [{ n: 'chillido', s: [[0, .26, 1500, 2700, 2300, 4000, 1]], vb: [38, .035], aire: .07 },
      { n: 'risita', s: [[0, .075, 950, 900, 900, 2400, .9], [.115, .075, 900, 850, 900, 2400, .85], [.23, .075, 860, 800, 900, 2400, .8], [.345, .075, 820, 740, 900, 2400, .7], [.46, .09, 780, 650, 900, 2400, .6]], vb: [0, 0], aire: .35 },
      { n: 'uh-oh', s: [[0, .16, 560, 470, 620, 1150, 1], [.24, .26, 430, 290, 480, 900, .9]], vb: [5, .03], aire: .1 },
      { n: 'wiii', s: [[0, .55, 750, 2300, 850, 2900, 1]], vb: [6.5, .05], aire: .08 },
      { n: 'hup-hup', s: [[0, .085, 330, 240, 520, 1500, 1], [.15, .1, 300, 200, 480, 1400, .9]], vb: [0, 0], aire: .5 },
      { n: 'yiha', s: [[0, .13, 800, 1400, 750, 2400, .9], [.17, .13, 1450, 1000, 1500, 2700, 1], [.36, .24, 1000, 1900, 800, 2800, 1]], vb: [9, .025], aire: .12 }];
    const frac = x => x - Math.floor(x);
    const NV = [0.72, 1.22, 0.7, 1.17, 0.95, 0.64, 0.31, 0.5, 0.86, 1.17, 0.68, 0.97, 0.32, 0.55, 0.34, 0.39, 0.97, 0.83, 0.73, 0.87, 0.33, 0.4, 0.49, 0.68, 0.41, 0.79, 0.43, 0.88, 0.98, 0.52, 0.4, 0.7];   /* nivelación medida con OfflineAudioContext: todas las voces a −17 dBFS RMS con vol .5 */
    const vozDe = i => ({ g: NV[i % 32], t: VOZ[i % 6], k: .72 + .95 * frac(i * .618034 + .13), fk: .86 + .3 * frac(i * .7548777 + .4), r: .85 + .38 * frac(i * .5698403 + .7) });   /* tono, formantes y ritmo propios de cada topo */
    const RUIDO_V = new WeakMap();
    function vozSuena(S, v, vol, pan, t0) { const A = S.A; if (!A || A.state === 'closed') return 0; let nb = RUIDO_V.get(A); if (!nb) { nb = A.createBuffer(1, A.sampleRate >> 1, A.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; RUIDO_V.set(A, nb); }
      const t00 = t0 === undefined ? A.currentTime + .01 : t0, pn = A.createStereoPanner(); pn.pan.value = cl(pan || 0, -1, 1); pn.connect(A.destination); let fin = 0;
      v.t.s.forEach(([dt, du, fa, fb, F1, F2, am]) => { const t = t00 + dt / v.r, d = du / v.r, o = A.createOscillator(), g = A.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(fa * v.k, t); o.frequency.exponentialRampToValueAtTime(fb * v.k, t + d);
        if (v.t.vb[0]) { const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = v.t.vb[0] * (.9 + .2 * v.k); lg.gain.value = fa * v.k * v.t.vb[1]; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + .05); }
        [[F1, 5, 1], [F2, 7, .55]].forEach(([F, Q, k2]) => { const b = A.createBiquadFilter(), gg = A.createGain(); b.type = 'bandpass'; b.frequency.value = cl(F * v.fk * (.92 + .1 * v.k), 300, 6000); b.Q.value = Q; gg.gain.value = 5.5 * k2; o.connect(b); b.connect(gg); gg.connect(g); });
        const ns = A.createBufferSource(), hb = A.createBiquadFilter(), ng = A.createGain(); ns.buffer = nb; hb.type = 'bandpass'; hb.frequency.value = cl(F2 * v.fk, 1500, 5500); hb.Q.value = 1.2; ng.gain.value = v.t.aire * 2.2; ns.connect(hb); hb.connect(ng); ng.connect(g);
        g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(am * vol * v.g, t + Math.min(.012, d * .25)); g.gain.setValueAtTime(am * vol * v.g, t + d * .55); g.gain.exponentialRampToValueAtTime(.0005, t + d); g.connect(pn);
        o.start(t); o.stop(t + d + .05); ns.start(t, 0); ns.stop(t + d + .05); fin = Math.max(fin, t + d - t00); });
      return fin; }
    /*VOZ-FIN*/
    const VR = 15;   /* m: radio en el que un topo reacciona a la vagoneta */
    function vozProx(g, dt, st) { const d = g.userData, S = SN(); if (!S || !S.A || st.pausa || d.vz === undefined) return; const p = v1.setFromMatrixPosition(g.matrixWorld), dw = p.length();
      if (d.dm === undefined || dw > VR + 3) { d.dm = 99; d.vf = 0; d.tc = 0; if (dw > VR + 3) return; }
      if (d.vf) return; d.tc += dt; if (dw < d.dm) d.dm = dw;
      if ((dw > d.dm + .35 && d.dm < VR) || (d.tc > 2.2 && dw < VR)) { d.vf = 1; vozSuena(S, d.vz, cl(1.2 - d.dm / VR, .2, 1) * .5, cl(p.x / 6, -1, 1)); } }   /* suena cuando la vagoneta lo deja atrás (su punto más cercano) o, si va parada, a los 2 s */
    /* v52.7 · los topos con arma disparan de vez en cuando (destello, retroceso y estampido); cada uno a su ritmo */
    const PRY = [], YN = new T.Vector3(0, -1, 0);
    const panDe = (pW, st) => { const kk = marco(st.s); v3.copy(pW).sub(st.pos); return cl(v3.dot(kk.l) / Math.max(3, v3.length()) * 1.4, -1, 1); };
    function lanza(g, st) { const d = g.userData, S = SN(); if (!d.obj || !d.arma) return; d.arma.getWorldPosition(v1); W.worldToLocal(v1); let p = PRY.find(q => !q.on && q.tipo === d.tipo);
      if (!p) { if (PRY.length > 16) return; const o = d.tipo === 'arco' ? flechaMalla(d.lzp) : hachaMalla(d.lzp); o.frustumCulled = false; W.add(o); p = { o, tipo: d.tipo, a: new T.Vector3(), b: new T.Vector3(), on: 0, t: 0, dur: 1, ap: 1 }; PRY.push(p); }
      p.a.copy(v1); p.b.copy(d.obj); p.b.y += (Math.random() - .5) * .5; const dist = p.a.distanceTo(p.b); p.dur = dist / (d.tipo === 'arco' ? 24 : 13); p.ap = 1.1 + dist * (d.tipo === 'arco' ? .035 : .08); p.t = 0; p.on = 1; p.tg = d.obj.tg; p.o.visible = true;
      if (S) { const dw = v1.setFromMatrixPosition(g.matrixWorld).length(), vol = cl(1.2 - dw / 55, .25, 1), pn = panDe(p.a, st); if (d.tipo === 'arco') { S.arcoSuelta && S.arcoSuelta(vol * .9, pn); } else S.hachaVuela && S.hachaVuela(vol * .9, pn); } }
    function pryAnim(dt, st) { const S = SN(); PRY.forEach(p => { if (!p.on) return; p.t += dt; const u = Math.min(1, p.t / p.dur); p.o.position.lerpVectors(p.a, p.b, u); p.o.position.y += p.ap * 4 * u * (1 - u);
        v3.copy(p.b).sub(p.a); v3.y += p.ap * 4 * (1 - 2 * u); v3.normalize(); p.o.quaternion.setFromUnitVectors(YN, v3); if (p.tipo === 'hacha') p.o.rotateZ(p.t * 17);
        if (u >= 1) { p.on = 0; p.o.visible = false; if (p.tg) p.tg.hitT = .5; if (S && S.clava) S.clava(p.tipo, .9, panDe(p.b, st)); } }); }
    /* los topos armados: cada uno a su ritmo tensa el arco o levanta el hacha y lo lanza al pistolero más cercano */
    function tiraTopo(g, dt, st) { const d = g.userData; if (!d.tipo || st.pausa) return; d.ac += dt;
      if (d.ph > 0) { d.ph += dt / (d.tipo === 'arco' ? 1.1 : .95); if (!d.sale && d.ph >= .62) { d.sale = 1; lanza(g, st); } if (d.ph >= 1) { d.ph = 0; d.sale = 0; } }
      const dw = v1.setFromMatrixPosition(g.matrixWorld).length();
      if (d.ph === 0 && d.ac >= d.tNext && d.obj && dw < 50) { d.tNext = d.ac + 1.5 + Math.random() * 2.6; d.ph = .001; d.sale = 0; }
      if (d.flecha) d.flecha.visible = d.ph < .62; else if (d.arma) d.arma.visible = !(d.ph > .6 && d.ph < .96); }
    const qh = new T.Quaternion();
    function mueveTopo(g, dt, t) { const d = g.userData, f = d.f, cu = d.cu, bi = d.bi, bd = d.bd; if (!cu) return; if (d.y0 === null) d.y0 = g.position.y; let salto = 0, bx = 0, bz = 0, yLo = -1.35, yHi = 1.35;   /* yLo/yHi: cuánto puede girar la cabeza hacia cada lado sin que el hocico roce el brazo levantado */
      let modo = d.modo; if (modo === 'pica') { const cerca = v1.setFromMatrixPosition(g.matrixWorld).length() < 9; d.vit = (d.vit || 0) + ((cerca ? 1 : 0) - (d.vit || 0)) * Math.min(1, dt * 6); if (d.vit > .5) modo = 'vitorea'; }   /* al pasar la vagoneta dejan de picar y vitorean con el pico en alto */
      if (modo !== 'pica' && modo !== 'toca' && modo !== 'palanca' && modo !== 'bombea' && g.parent) { if (d.r0 === undefined) d.r0 = g.rotation.y; let tx = 0, tz = 0, ver = 1;
        if (d.tipo) { if (!d.obj && OBJ.length) { let bb = 1e9; OBJ.forEach(q => { const dd = q.distanceToSquared(g.position); if (dd < bb) { bb = dd; d.obj = q; } }); } if (d.obj) { tx = d.obj.x - g.position.x; tz = d.obj.z - g.position.z; } else ver = 0; }
        else { g.parent.worldToLocal(v1.copy(CERO)); tx = v1.x - g.position.x; tz = v1.z - g.position.z; ver = Math.hypot(tx, tz) < 40 ? 1 : 0; }
        if (!ver) { tx = Math.sin(d.r0); tz = Math.cos(d.r0); } const ob = Math.atan2(tx, tz); g.rotation.y += Math.atan2(Math.sin(ob - g.rotation.y), Math.cos(ob - g.rotation.y)) * Math.min(1, dt * 4); }
      switch (modo) {
        case 'saluda': yLo = -.12; bd.rotation.set(.3, 0, -1.85 - .12 * Math.sin(t * 9 + f)); bi.rotation.set(.1 * Math.sin(t * 2 + f), 0, 0); bz = .05 * Math.sin(t * 4.5 + f); break;
        case 'salta': { yLo = -.12; yHi = .12; const u = Math.abs(Math.sin(t * 5.2 + f)); salto = u * .28; bd.rotation.set(.25, 0, -1.9 - .15 * Math.sin(t * 10.4 + f)); bi.rotation.set(.25, 0, 1.9 + .15 * Math.sin(t * 10.4 + f)); bx = -.1 * u; break; }
        case 'pica': { yLo = -.25; yHi = .25; const u = (t / 1.15 + f * .1) % 1, a = u < .55 ? lerp(-.9, -2.35, ss(0, .55, u)) : u < .68 ? lerp(-2.35, -.75, ss(.55, .68, u)) : lerp(-.75, -.9, ss(.68, 1, u)); bd.rotation.set(a, 0, -.65); bi.rotation.set(a, 0, .65); bx = (a + 1.9) * -.13;
          if (d.u < .68 && u >= .68 && d.golpe) d.golpe(g); d.u = u; break; }
        case 'vitorea': { yLo = -.12; yHi = .12; const u = Math.abs(Math.sin(t * 6 + f)); salto = u * .16; bd.rotation.set(.25, 0, -1.9 - .15 * Math.sin(t * 12 + f)); bi.rotation.set(.25, 0, 1.9 + .15 * Math.sin(t * 11 + f)); bz = .07 * Math.sin(t * 6 + f); break; }
        case 'dispara': { yLo = -.5; yHi = .5; const ph = d.ph || 0;
          if (d.tipo === 'hacha') { const w = ss(0, .5, ph), tr = ss(.5, .62, ph), rec = ss(.7, 1, ph), a2 = ph === 0 ? -.55 : ph < .5 ? lerp(-.55, -2.75, w) : ph < .62 ? lerp(-2.75, -1.0, tr) : lerp(-1.0, -.55, rec); bd.rotation.set(a2, 0, -.35); bi.rotation.set(-.35, 0, .55); bx = ph === 0 ? 0 : ph < .5 ? -.14 * w : ph < .62 ? lerp(-.14, .16, tr) : lerp(.16, 0, rec); }
          else { const pull = ph === 0 ? 0 : ph < .62 ? ss(0, .6, ph) : 1 - ss(.62, .85, ph); bi.rotation.set(-1.5, 0, .1); bd.rotation.set(-1.4 + .75 * pull, 0, -.3 - .45 * pull); bx = .05 + .05 * pull; }
          break; }
        case 'toca': bi.rotation.set(-1.25, 0, -.5); bd.rotation.set(-.95 + .22 * Math.sin(t * 11 + f), 0, .55); bz = .06 * Math.sin(t * 2.2 + f); break;
        case 'palanca': { const k = d.tira || 0; bd.rotation.set(-1.7 + k * .9, 0, -.25); bi.rotation.set(-1.7 + k * .9, 0, .25); bx = .15 - k * .4; break; }
        case 'bandera': yLo = -.12; yHi = .12; bd.rotation.set(.2, 0, -1.9 - .22 * Math.sin(t * 13 + f)); bi.rotation.set(.2, 0, 1.9 + .22 * Math.sin(t * 13 + f + 1)); salto = .06 * Math.abs(Math.sin(t * 9 + f)); break;
        case 'bombea': { const k = Math.sin(t * 6 + (d.fb || 0)); bd.rotation.set(-1.5 - k * .55, 0, -.4); bi.rotation.set(-1.5 - k * .55, 0, .4); bx = .12 - k * .16; break; }
        default: bd.rotation.set(.12 * Math.sin(t * 1.7 + f), 0, 0); bi.rotation.set(-.12 * Math.sin(t * 1.7 + f), 0, 0); }
      if (d.md) { const w = d.modo === 'saluda' ? .6 * Math.sin(t * 9 + f + .8) : d.modo === 'salta' || d.modo === 'bandera' ? .3 * Math.sin(t * 10.4 + f) : .08 * Math.sin(t * 2.1 + f); d.md.rotation.set(0, 0, w); d.mi.rotation.set(0, 0, d.modo === 'saluda' ? .05 : -w); }
      cu.rotation.set(bx, 0, bz); cu.scale.y = 1 + .02 * Math.sin(t * 2.6 + f); g.position.y = d.y0 + salto * g.scale.y;
      /* la cabeza sigue a la vagoneta (quien viaja está en el origen de la escena) */
      if (d.mira) { if (d.tipo && d.obj) { v1.copy(d.obj); g.parent.localToWorld(v1); g.worldToLocal(v1); } else g.worldToLocal(v1.copy(CERO)); const dist = v1.length(), yaw = cl(Math.atan2(v1.x, v1.z), yLo, yHi), cab = cl(Math.atan2(v1.y - .5, Math.hypot(v1.x, v1.z)), -.5, .6), k = dist < 40 / g.scale.y ? 1 : 0;
        d.cy = (d.cy || 0) + (yaw * k - (d.cy || 0)) * Math.min(1, dt * 5); d.cx = (d.cx || 0) + (-cab * k * .7 - (d.cx || 0)) * Math.min(1, dt * 5); d.ca.rotation.set(d.cx - bx, d.cy, .06 * Math.sin(t * 3 + f)); } }

    /* tarima de madera a la altura del raíl, con sus pies hasta el suelo: devuelve el centro (mundo) o null */
    const tarima = (A, k, x0, x1, z0, z1, y) => { y = y || 0; const c = pt(k, (x0 + x1) / 2, y, (z0 + z1) / 2), m = new T.Matrix4().copy(k.m).setPosition(c); const caja = new T.Box3(new T.Vector3(-(x1 - x0) / 2, -.3, -(z1 - z0) / 2), new T.Vector3((x1 - x0) / 2, .1, (z1 - z0) / 2));
      if (choca(caja, m, .12)) { malos++; return null; } A.tabla.caja(Math.abs(x1 - x0), .07, Math.abs(z1 - z0), 0, 0, 0, 0, 0, 0, 1, m);
      [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].forEach(([x, z]) => { const a = pt(k, x + (x < (x0 + x1) / 2 ? .1 : -.1), y - .03, z + (z < (z0 + z1) / 2 ? .1 : -.1)), gy = suelo(a, 14); if (gy !== null) A.v(a, a.clone().setY(gy - .2), .16); });
      A.v(pt(k, x0, y - .12, z0), pt(k, x1, y - .12, z0), .12); A.v(pt(k, x0, y - .12, z1), pt(k, x1, y - .12, z1), .12); return c; };
    /* repisa de roca a la altura del raíl: bloque irregular de arriba plana que baja hasta el suelo; devuelve el centro (mundo) o null */
    const repisa = (R_, k, x0, x1, z0, z1) => { const c = pt(k, (x0 + x1) / 2, 0, (z0 + z1) / 2), w = Math.abs(x1 - x0), d = Math.abs(z1 - z0), gy = suelo(c.clone().setY(c.y + .5), 12), h = cl(gy === null ? 2.2 : c.y - gy + .5, .8, 6), m = new T.Matrix4().copy(k.m).setPosition(c);
      if (choca(new T.Box3(new T.Vector3(-w / 2 - .12, -h, -d / 2 - .12), new T.Vector3(w / 2 + .12, .12, d / 2 + .12)), m, .12)) { malos++; return null; }
      const g = new T.BoxGeometry(w, h, d, 5, Math.max(2, Math.round(h / .5)), 5), p = g.attributes.position, u = g.attributes.uv, f0 = rnd() * 50, rz = (x, y, z) => Math.sin(x * 5.3 + f0) * Math.sin(y * 4.1 + f0 * 1.7) * Math.sin(z * 4.7 + f0 * .6);
      for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i) - h / 2, z = p.getZ(i); const baja = cl(-y / h, 0, 1), arriba = y > -.01, r = rz(x, y, z), r2 = rz(z + 3, x - 2, y + 5);
        x += (arriba ? .03 : .1) * r + (x > 0 ? 1 : -1) * (Math.abs(x) > w / 2 - .01 ? .1 * Math.sin(baja * 3.1) * (.6 + .4 * r2) : 0); z += (arriba ? .03 : .1) * r2 + (z > 0 ? 1 : -1) * (Math.abs(z) > d / 2 - .01 ? .1 * Math.sin(baja * 3.1) * (.6 + .4 * r) : 0);
        if (arriba) y += .025 * r; else if (Math.abs(p.getX(i)) > w / 2 - .01 || Math.abs(p.getZ(i)) > d / 2 - .01) y += .06 * r2; p.setXYZ(i, x, y, z); }
      const g2 = g.toNonIndexed(); g.dispose(); g2.computeVertexNormals(); { const q = g2.attributes.position, n = g2.attributes.normal, uu = g2.attributes.uv; for (let i = 0; i < q.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay > ax && ay > az) uu.setXY(i, q.getX(i) * .5, q.getZ(i) * .5); else if (ax > az) uu.setXY(i, q.getZ(i) * .5, q.getY(i) * .5); else uu.setXY(i, q.getX(i) * .5, q.getY(i) * .5); } }
      R_.geo(g2, m); g2.dispose(); return c; };
    /* cuerda: vueltas de amarre alrededor de un poste y cuerda con comba entre dos puntos (solo si no invade el gálibo) */
    const CUERDA = lz => mat(null, lz, { color: K(0xb08d58), rug: .95 });
    const amarre = (Cu, p, radio, vueltas) => { for (let i = 0; i < (vueltas || 3); i++) { const g = new T.TorusGeometry(radio, .026, 5, 12); g.rotateX(Math.PI / 2); g.rotateZ(ra(-.12, .12)); Cu.geo(g, new T.Matrix4().makeTranslation(p.x, p.y - i * .05, p.z)); g.dispose(); } };
    const comba = (Cu, a, b, cae) => { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(a.clone().lerp(b, u).setY(lerp(a.y, b.y, u) - cae * 4 * u * (1 - u))); } for (let i = 0; i < 8; i++) if (!segLibre(pts[i], pts[i + 1], .05)) { malos++; return false; }
      const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, .022, 5, false); Cu.geo(g, null); g.dispose(); return true; };
    /* cartuchos de dinamita atados, con su mecha y la chispa en la punta */
    const ROJO_D = lz => mat(null, lz, { color: K(0xc8281c), rug: .8 }), NEGRO_D = lz => mat(null, lz, { color: K(0x2a221c), rug: .9 });
    const dinamita = (Dr, Dn, pu, p, ry, tumbada) => { const m = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(tumbada ? Math.PI / 2 : 0, ry, tumbada ? 0 : ra(-.08, .08), 'YXZ')), base = new T.Matrix4().compose(p.clone().setY(p.y + (tumbada ? .06 : .16)), q, new T.Vector3(1, 1, 1));
      [[0, 0], [.066, 0], [.033, .057]].forEach(([x, z]) => { const g = new T.CylinderGeometry(.033, .033, .3, 8); Dr.geo(g, m.makeTranslation(x - .033, 0, z - .02).premultiply(base)); g.dispose(); });
      [-.09, .09].forEach(y => { const g = new T.CylinderGeometry(.075, .075, .03, 10); Dn.geo(g, m.makeTranslation(0, y, 0).premultiply(base)); g.dispose(); });
      const pts = [new T.Vector3(0, .15, 0), new T.Vector3(.03, .24, .02), new T.Vector3(.1, .28, -.02), new T.Vector3(.17, .24, .03)].map(v => v.applyMatrix4(base)), g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 8, .007, 4, false); Dn.geo(g, null); g.dispose();
      if (pu) { pu.pon(pts[3], .42, [1, .78, .3], null, 0, 1); pu.pon(pts[3], .16, [1, 1, .85], null, 0, .6); } return pts[3]; };
    const giroY = (k, extra) => Math.atan2(-k.f.x, -k.f.z) + (extra || 0);      /* giro Y que deja el +z local mirando hacia atrás por la vía (de cara a quien llega) */
    const cuelga = (g, o, k, x, y, z, ry) => { o.position.copy(pt(k, x, y, z)); o.rotation.y = giroY(k, ry || 0); if (o.isMesh && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); o.updateMatrix(); if (choca(o.geometry.boundingBox, o.matrix, .08)) { malos++; return o; } } g.add(o); return o; };

    /* ---------- fauna con alas: cuerpo con volumen y ala de dos tramos (el hombro y la muñeca baten desfasados) ---------- */
    /* volador(g, 'murcielago' | 'buitre' | 'cuervo', n, lz) → InstancedMesh mirando a -z; envergadura 2 con escala 1 */
    const VOL = { murcielago: { x1: .42, bate: 'float f_=uT*15.+aF*6.283,s1_=sin(f_),s2_=sin(f_-1.2);transformed.y+=.62*s1_*min(ax_,X1)+(.62*s1_+1.25*s2_)*max(ax_-X1,0.);transformed.x*=1.-.16*s1_*s1_*step(.001,ax_);' },
      buitre: { x1: .5, bate: 'float f_=uT*1.5+aF*6.283,s1_=.5+.5*sin(f_),s2_=sin(f_-.9);transformed.y+=(.1+.13*s1_)*min(ax_,X1)+(.34+.2*s2_)*max(ax_-X1,0.);' },
      cuervo: { x1: .45, bate: 'float f_=uT*8.5+aF*6.283,s1_=sin(f_),s2_=sin(f_-1.1);transformed.y+=.5*s1_*min(ax_,X1)+(.5*s1_+.9*s2_)*max(ax_-X1,0.);transformed.x*=1.-.12*s1_*s1_*step(.001,ax_);' } };
    const geoVol = {}; function geoVolador(tipo) { if (geoVol[tipo]) return geoVol[tipo]; const P_ = [], C_ = [];
      const tri = (a, b, c) => { [a, b, c].forEach(p => { P_.push(p[0], p[1], p[2]); const k = K(p[3]); C_.push(k.r, k.g, k.b); }); };
      const elip = (rx, ry, rz, x, y, z, col, col2) => { const s = new T.SphereGeometry(1, 8, 6).toNonIndexed(), a = s.attributes.position.array, k = K(col), k2 = K(col2 === undefined ? col : col2); for (let i = 0; i < a.length; i += 3) { P_.push(a[i] * rx + x, a[i + 1] * ry + y, a[i + 2] * rz + z); const q = a[i + 1] < -.3 ? k2 : k; C_.push(q.r, q.g, q.b); } s.dispose(); };
      const cono = (r, h, x, y, z, rx, col) => { const s = new T.ConeGeometry(r, h, 5).toNonIndexed(); s.rotateX(rx); const a = s.attributes.position.array, k = K(col); for (let i = 0; i < a.length; i += 3) { P_.push(a[i] + x, a[i + 1] + y, a[i + 2] + z); C_.push(k.r, k.g, k.b); } s.dispose(); };
      /* ala: abanico desde un centro por el contorno [x, z, color]; las dos, en espejo */
      const ala = (cen, pts) => { for (const sg of [1, -1]) for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], A_ = [cen[0] * sg, 0, cen[1], cen[2]], B_ = [a[0] * sg, 0, a[1], a[2]], D_ = [b[0] * sg, 0, b[1], b[2]]; if (sg > 0) tri(A_, B_, D_); else tri(A_, D_, B_); } };
      if (tipo === 'murcielago') { const H = 0x1c1512, M = 0x4a3328, M2 = 0x38261e;      /* hueso oscuro, membrana algo más clara: los dedos se leen */
        elip(.11, .1, .27, 0, 0, 0, 0x2a1f1a, 0x3a2b24); elip(.085, .08, .09, 0, .03, -.3, 0x2a1f1a); cono(.035, .12, -.05, .13, -.3, -.15, 0x33251f); cono(.035, .12, .05, .13, -.3, -.15, 0x33251f); cono(.03, .06, 0, .01, -.4, -Math.PI / 2, 0x4a362c);
        ala([.42, -.3, H], [[.09, -.16, H], [.42, -.36, H], [1, -.06, H], [.9, .1, M], [.84, .3, H], [.7, .22, M], [.56, .4, H], [.42, .25, M2], [.28, .34, H], [.16, .2, M2], [.09, .2, H], [.09, -.16, H]]); }
      else if (tipo === 'buitre') { const O = 0x1d1713, P1 = 0x2c231c, P2 = 0x5a4a3c;      /* plumas de vuelo más claras por debajo y dedos en la punta */
        elip(.15, .13, .4, 0, 0, 0, O, 0x2a211b); elip(.075, .07, .1, 0, -.03, -.47, 0xa8584a); cono(.035, .12, 0, -.06, -.58, -Math.PI / 2 - .4, 0xd8c8a0); elip(.13, .09, .1, 0, 0, -.33, 0xd9d2c4);
        ala([.5, 0, P1], [[.13, -.24, O], [.55, -.33, O], [.96, -.26, O], [1.05, -.2, P1], [.95, -.1, P1], [1.07, -.04, P2], [.94, .03, P1], [1.04, .12, P2], [.9, .15, P1], [.96, .27, P2], [.8, .25, P1], [.78, .38, P2], [.5, .4, P2], [.13, .34, P2], [.13, -.24, O]]);
        tri([-.1, 0, .32, O], [.1, 0, .32, O], [.24, 0, .8, P1]); tri([-.1, 0, .32, O], [.24, 0, .8, P1], [-.24, 0, .8, P1]); }
      else { const O = 0x0e0d10, P1 = 0x1b1a22;
        elip(.11, .1, .3, 0, 0, 0, O, 0x15141a); elip(.075, .075, .09, 0, .03, -.33, O); cono(.03, .16, 0, .02, -.46, -Math.PI / 2, 0x2a2a2e);
        ala([.45, 0, O], [[.1, -.2, O], [.5, -.3, O], [.92, -.2, O], [1.02, -.08, P1], [.9, 0, O], [.98, .1, P1], [.84, .14, O], [.86, .28, P1], [.5, .3, P1], [.1, .26, P1], [.1, -.2, O]]);
        tri([-.07, 0, .26, O], [.07, 0, .26, O], [.15, 0, .62, P1]); tri([-.07, 0, .26, O], [.15, 0, .62, P1], [-.15, 0, .62, P1]); }
      const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(P_, 3)); ge.setAttribute('color', new T.Float32BufferAttribute(C_, 3)); ge.computeVertexNormals(); return geoVol[tipo] = ge; }
    const matVol = {}; function volador(g, tipo, n, lz) { const V = VOL[tipo], base = geoVolador(tipo), ge = new T.BufferGeometry(); for (const k in base.attributes) ge.setAttribute(k, base.attributes[k]);
      const fa = new Float32Array(n); for (let i = 0; i < n; i++) fa[i] = rnd(); ge.setAttribute('aF', new T.InstancedBufferAttribute(fa, 1));
      const km = tipo + lz.join(); let m = matVol[km]; if (!m) { m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: T.DoubleSide });
        m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;attribute float aF;\n#define X1 ' + V.x1.toFixed(2)).replace('#include <begin_vertex>', 'vec3 transformed=position;{float ax_=max(abs(position.x)-.1,0.);' + V.bate + '}'); };
        ctx.ilum(m, { luz: lz, emi: 'diffuseColor.rgb*.5*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.)' }); const k0 = m.customProgramCacheKey; m.customProgramCacheKey = () => k0() + 'vol' + tipo; matVol[km] = m; }
      const im = new T.InstancedMesh(ge, m, n); im.frustumCulled = false; const z0 = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) im.setMatrixAt(i, z0); g.add(im); return im; }
    /* bandada(tipo, n, s0, s1, lz, o): una bandada que viene de frente por la vía y pasa rozando la vagoneta por fuera del gálibo (por los lados y por encima).
       Su sitio depende de por dónde vas tú, así que el cruce ocurre siempre, una vez. Con k negativo salen espantados por delante y los adelantas. */
    const oV = new T.Object3D();
    /* v52.5 · sonido de los murciélagos: aleteo (ráfaga de aire de 0,4 s de periodo) y chillido agudo, con el pan según su posición respecto a la vista y el volumen según la distancia */
    let bBud = 0, bBudT = -1; const sonaBat = (b, pos, st, kc, dt) => { const S = SN(); if (!S || st.pausa || !dt) return; if (bBudT !== st.t) { bBudT = st.t; bBud = 0; } const d = pos.distanceTo(st.pos); if (d > 12) { b.ch = 0; return; }
      v2.copy(pos).sub(st.pos); const pan = cl(v2.dot(kc.l) / Math.max(1.2, d) * 1.3, -1, 1), gn = 1 / (1 + d * d * .08);
      b.tf = (b.tf || rnd() * .4) - dt; if (b.tf <= 0 && bBud < 3) { bBud++; b.tf = .4 + rnd() * .06; S.aleteo(gn, pan, 700 + rnd() * 700); }
      if (d < 6.5 && !b.ch) b.ch = rnd() < .65 ? 1 : 3; if (b.ch === 1) { b.ch = 3; S.chillido(gn, pan); } if (d > 9.5) b.ch = 0; };
    function bandada(tipo, n, s0, s1, lz, o) { o = o || {}; const g = tramo(s0 - 12, s1 + 6), im = volador(g, tipo, n, lz), B = [], esc = o.esc || .36, largo = o.largo || 16, k = o.k || 2.4;
      for (let i = 0; i < n; i++) { const arriba = rnd() < (o.arriba === undefined ? .35 : o.arriba), x = arriba ? ra(-1.3, 1.3) : (rnd() < .5 ? -1 : 1) * ra(o.x0 || 1.9, o.x1 || 2.5), y = arriba ? ra(o.y2 || 3.6, o.y3 || 4.1) : ra(o.y0 || 1.3, o.y1 || 2.8); B.push({ x, y, d: rnd() * largo, f: rnd() * 9, e: esc * ra(.8, 1.25), ok: null }); }
      /* dentro de la mina: el carril de cada uno no puede meterse en la roca */
      if (o.roca) { const N = Math.ceil((s1 - s0) / 3) + 1; for (const b of B) { b.ok = new Uint8Array(N); for (let j = 0; j < N; j++) { const km = marco(s0 + j * 3), c = pt(km, 0, 1.7, 0), q = pt(km, b.x, b.y, 0), d = q.clone().sub(c), L_ = d.length(); b.ok[j] = rayo(c, d.normalize(), L_ + .55) ? 0 : 1; } } }
      vive(g, (dt, st, t) => { const kc = SN() && !st.pausa ? marco(st.s) : null, sc = k < 0 ? s0 + 4 - (st.s - (s0 - 12)) * k : s1 + largo * .5 - (st.s - (s0 - 12)) * k;   /* k < 0: huyen por delante y los adelantas */
        for (let i = 0; i < n; i++) { const b = B[i], s = sc + b.d; let e = b.e; if (s < s0 || s > s1 || (b.ok && !b.ok[Math.round((s - s0) / 3)])) e = 0;
          if (e) { const j = ctx.idx(s), p = P[j], f = R.F[j], fl = Math.hypot(f.x, f.z) || 1, fx = f.x / fl, fz = f.z / fl, x = b.x + .13 * Math.sin(t * 3.1 + b.f), y = b.y + .14 * Math.sin(t * 4.3 + b.f * 2);
            oV.position.set(p.x - fz * x, p.y + y, p.z + fx * x); if (R.galibo(oV.position, e + .12)) e = 0; oV.rotation.set(.1 * Math.sin(t * 5 + b.f), Math.atan2(fx, fz) + (k < 0 ? Math.PI : 0), .35 * Math.sin(t * 2.3 + b.f)); }
          oV.scale.setScalar(e); if (e && kc) sonaBat(b, oV.position, st, kc, dt); oV.updateMatrix(); im.setMatrixAt(i, oV.matrix); } im.instanceMatrix.needsUpdate = true; }); return im; }

    const ESC = { malos: () => malos, topos: TOPOS }; ctx.esc = ESC;
    /* ══════════ 1 · LA ESTACIÓN (salida y llegada: el circuito se cierra aquí) ══════════ */
    {
      const k = marco(0), lz = [1, 1, 0], g = grupo(st => st.s < 90 || st.s > 1040), A = obra(g, lz), L = Lote(g), pu = Puntos(g, true), M4 = k.m;
      const gy = (x, z) => { const p = pt(k, x, 4, z), y = suelo(p, 20); return y === null ? -1.2 : y - k.p.y; };
      /* andén de tablones a la derecha, sobre pilotes */
      A.tabla.caja(4.7, .08, 28, 3.85, 0, 1, 0, 0, 0, 1, M4); A.viga.caja(.2, .26, 28, 1.62, -.17, 1, 0, 0, 0, 1, M4); A.viga.caja(.2, .26, 28, 6.1, -.17, 1, 0, 0, 0, 1, M4);
      for (let z = -12.5; z <= 14.6; z += 4) [1.72, 3.85, 6.0].forEach(x => { const y = gy(x, z); A.viga.caja(.2, -y, .2, x, y / 2 - .04, z, 0, 0, 0, 1, M4); });
      for (let z = -11; z <= 14; z += 4) A.viga.caja(4.6, .16, .14, 3.85, -.14, z, 0, 0, 0, 1, M4);
      /* escalones al final del andén */
      for (let i = 0; i < 4; i++) A.tabla.caja(1.6, .07, .34, 3.4, -.08 - i * .26, -13.2 - i * .34, 0, 0, 0, 1, M4);
      /* apeadero: pared de tablas al fondo, cuatro postes y tejado de chapa */
      A.tabla.caja(.08, 2.9, 12.4, 6.12, 1.49, 5, 0, 0, 0, 1, M4); [-1, 3, 7, 11].forEach(z => { A.viga.caja(.2, 3.1, .2, 2.75, 1.59, z, 0, 0, 0, 1, M4); A.viga.caja(.2, 3.0, .2, 6.0, 1.5, z, 0, 0, 0, 1, M4); A.viga.caja(3.6, .16, .16, 4.4, 3.02, z, 0, 0, -.12, 1, M4); A.viga.caja(.1, 1.0, .1, 3.1, 2.75, z, 0, 0, .75, 1, M4); });
      A.viga.caja(.18, .2, 12.6, 2.75, 3.2, 5, 0, 0, 0, 1, M4); A.chapa.caja(5.0, .05, 13.4, 4.25, 3.2, 5, 0, 0, -.12, .5, M4);
      A.tabla.caja(1.3, .06, .45, 5.6, .5, 8.2, 0, 0, 0, 1, M4); [7.7, 8.7].forEach(z => A.viga.caja(.08, .5, .4, 5.6, .25, z, 0, 0, 0, 1, M4)); A.tabla.caja(.06, .5, 1.3, 6.02, .95, 8.2, 0, 0, 0, 1, M4);        /* banco */
      /* pórtico de salida con el rótulo de la mina */
      [-2.25, 2.25].forEach(x => { const y = gy(x, -17); A.viga.caja(.3, 4.5 - y, .3, x, (4.5 + y) / 2, -17, 0, 0, 0, 1, M4); A.viga.caja(.16, 1.5, .16, x * .78, 3.85, -17, 0, 0, x > 0 ? .75 : -.75, 1, M4); }); A.viga.caja(5.6, .3, .3, 0, 4.5, -17, 0, 0, 0, 1, M4);
      const car = cartelMina(4.2, 1.05, lz); cuelga(g, car, k, 0, 3.72, -16.8); A.hierro.caja(.03, .3, .03, -1.8, 4.3, -16.8, 0, 0, 0, 1, M4); A.hierro.caja(.03, .3, .03, 1.8, 4.3, -16.8, 0, 0, 0, 1, M4);
      const car2 = cartelMina(3.0, .75, lz); cuelga(g, car2, k, 4.3, 3.9, -1.75); A.viga.caja(3.3, .12, .12, 4.3, 4.32, -1.8, 0, 0, 0, 1, M4); [3, 5.6].forEach(x => A.viga.caja(.1, 1.2, .1, x, 3.75, -1.85, 0, 0, 0, 1, M4));
      /* depósito de agua a la izquierda */
      { const x = -7.6, z = -7, y0 = gy(x, z), r = 1.75; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { A.v(pt(k, x + a * 1.5, y0, z + b * 1.5), pt(k, x + a * 1.15, 4.2, z + b * 1.15), .24); A.v(pt(k, x + a * 1.45, y0 + .8, z + b * 1.45), pt(k, x - a * 1.2 * (b ? 0 : 1) + (b ? a * 1.2 : 0), 3.6, z - b * 1.2), .1); });
        A.tabla.caja(3.3, .12, 3.3, x, 4.26, z, 0, 0, 0, 1, M4); const c = new T.CylinderGeometry(r, r * .94, 2.7, 20, 1), te = new T.ConeGeometry(r * 1.12, .9, 20), m = new T.Matrix4();
        for (let i = 0; i < c.attributes.uv.count; i++) c.attributes.uv.setXY(i, c.attributes.uv.getX(i) * 9, c.attributes.uv.getY(i) * 2.2);
        A.tabla.geo(c, m.copy(M4).multiply(new T.Matrix4().makeTranslation(x, 5.67, z))); A.chapa.geo(te, m.copy(M4).multiply(new T.Matrix4().makeTranslation(x, 7.47, z))); [4.9, 5.7, 6.5].forEach(y => { const a = new T.TorusGeometry(r * .975 + (6.5 - y) * -.02 + .03, .025, 5, 24); a.rotateX(Math.PI / 2); A.hierro.geo(a, m.copy(M4).multiply(new T.Matrix4().makeTranslation(x, y, z))); });
        A.hierro.tubo(pt(k, x + 1.6, 4.6, z), pt(k, x + 3.6, 3.9, z), .09, 8); }
      /* molino de viento */
      const aspas = new T.Group();
      { const x = -10.5, z = 13, y0 = gy(x, z), H = 9.5; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], n, q) => { const pie = pt(k, x + a * 1.3, y0, z + b * 1.3), top = pt(k, x + a * .28, H, z + b * .28); A.v(pie, top, .14);
          const [c, d] = q[(n + 1) % 4]; for (let i = 0; i < 4; i++) { const u0 = i / 4, u1 = (i + 1) / 4; A.v(pie.clone().lerp(top, u0), pt(k, x + c * lerp(1.3, .28, u1), lerp(y0, H, u1), z + d * lerp(1.3, .28, u1)), .06); A.v(pie.clone().lerp(top, u1), pt(k, x + c * lerp(1.3, .28, u1), lerp(y0, H, u1), z + d * lerp(1.3, .28, u1)), .07); } });
        const R0 = ctx.hazAcum(), R1 = ctx.hazAcum(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, m = new T.Matrix4().makeRotationZ(a).multiply(new T.Matrix4().makeTranslation(0, 1.05, 0)).multiply(new T.Matrix4().makeRotationY(.45)); R0.caja(.36, 1.3, .02, 0, 0, 0, 0, 0, 0, 1, m); }
        const ar = new T.TorusGeometry(1.7, .03, 5, 28), ar2 = new T.TorusGeometry(.45, .03, 5, 16); R1.geo(ar); R1.geo(ar2); aspas.add(R0.malla(mat('chapa', lz, { doble: 1 })), R1.malla(HIERRO(lz))); cuelga(g, aspas, k, x, H + .25, z - .55, 0);
        A.chapa.caja(.03, .8, 1.5, x, H + .3, z + 1.3, 0, 0, 0, 1, M4); A.hierro.caja(.06, .06, 2.0, x, H + .25, z + .3, 0, 0, 0, 1, M4); }
      /* v52.67 · candil de exterior como el del cartel: poste oscuro con brazo y riostra, cuerda y candil de aceite con su llama (sustituye a la campana, MM-25) */
      { A.viga.caja(.14, 2.8, .14, 2.75, 1.4, -2.2, 0, 0, 0, 1, M4); A.viga.caja(.75, .1, .1, 2.45, 2.62, -2.2, 0, 0, 0, 1, M4); A.viga.caja(.5, .07, .07, 2.5, 2.3, -2.2, 0, 0, .7, 1, M4);
        const pc = pt(k, 2.2, 2.55, -2.2); A.v(pt(k, 2.2, 2.62, -2.2), pc, .012, 'hierro');
        if (L.pon('farol', pc.clone().setY(pc.y - .1), 0, 1.3, lz)) { pu.pon(pc.clone().setY(pc.y - .05), .7, AMBAR, null, 0, .3); ctx.farol(pc.clone().setY(pc.y - .05), 8, null, 0); } }
      /* banderines de fiesta entre postes */
      { const po = [], co = [], COL = [0xd8452e, 0xf2c230, 0x3a78c9, 0x4caf50, 0xe8e4da, 0xff8a1e].map(c => K(c));
        const tira = (a, b, comba) => { const n = Math.round(a.distanceTo(b) / .55); for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + .8) / n, p0 = a.clone().lerp(b, u0), p1 = a.clone().lerp(b, u1); p0.y -= comba * 4 * u0 * (1 - u0); p1.y -= comba * 4 * u1 * (1 - u1); const pm = p0.clone().lerp(p1, .5); pm.y -= .42; const c = COL[i % 6]; po.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, pm.x, pm.y, pm.z); for (let j = 0; j < 3; j++) co.push(c.r, c.g, c.b); } A.hierro.tubo(a, a.clone().lerp(b, .5).setY(Math.min(a.y, b.y) - comba), .008, 4); A.hierro.tubo(a.clone().lerp(b, .5).setY(Math.min(a.y, b.y) - comba), b, .008, 4); };
        [-9, 6].forEach(z => { [-2.7, 2.7].forEach(x => { const y = gy(x, z); if (x < 0 || z < -2) A.viga.caja(.16, 5.4 - y, .16, x, (5.4 + y) / 2, z, 0, 0, 0, 1, M4); }); tira(pt(k, -2.7, 5.35, z), pt(k, 2.75, z < -2 ? 5.35 : 5.0, z < -2 ? z : 7), .55); }); A.viga.caja(.14, 2.0, .14, 2.75, 4.1, 7, 0, 0, 0, 1, M4);
        tira(pt(k, 2.25, 4.6, -17), pt(k, 2.7, 5.35, -9), .4); tira(pt(k, -2.25, 4.6, -17), pt(k, -2.7, 5.35, -9), .4); tira(pt(k, -2.7, 5.35, -9), pt(k, -2.7, 5.35, 6), 1.0);
        const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(po, 3)); ge.setAttribute('color', new T.Float32BufferAttribute(co, 3)); ge.computeVertexNormals(); const m = ctx.ilum(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .9 }), { luz: lz }); g.add(new T.Mesh(ge, m)); }
      /* bultos del andén */
      const en = (n, x, z, ry, esc, y) => L.pon(n, pt(k, x, (y || 0) + .04, z), giroY(k, ry || 0), esc || 1, lz);
      en('barril', 5.5, -2.6, .3); en('barril', 5.55, -3.6, 1.2); en('barril', 4.75, -3.1, 2); en('barril', 5.2, -3.1, .7, 1, .9); en('cajas', 5.2, 1.2, 1.57, 1.2); en('cajon', 5.3, 3.4, 1.4, 1.1); en('caja', 5.4, 3.4, 1.7, 1, .5); en('cofre', 5.3, 10.2, -1.2); en('lechera', 4.7, 10.6, 0, 1.5); en('lechera', 4.9, 11.1, 1, 1.5);
      en('escalera', 5.75, 5.6, -1.57, 1.7); en('cubo', 3.1, 11.6, 0); en('taburete', 5.3, 6.6, .3); en('mesa', 5.5, 13.5, 1.57); en('olla', 5.5, 13.4, 0, 1.3, .8); en('farol', 5.5, 13.9, 0, 1, .8); en('cajon', 3.6, 13.6, 1.5, 1.2); en('barril', 4.4, 12.2, 0); en('barril', 3.6, 12.3, 1); en('carretilla', 5.7, 12.2, -1.57, 1);
      en('farol', 2.75, 0, 0, 1, 2.3); en('farol', 2.75, 7, 0, 1, 2.3); pu.pon(pt(k, 2.75, 2.62, 0), .5, AMBAR, null, 0, .3); pu.pon(pt(k, 2.75, 2.62, 7), .5, AMBAR, null, 0, .3);
      /* los topos de la estación: despiden al salir y hacen fiesta al llegar */
      const ts = [[3.2, -3.6, 0xd8452e, 1.5], [3.9, -5.4, 0xf2c230, 1.4], [3.1, -7.2, 0x3a78c9, 1.5], [3.9, -9.3, 0x4caf50, 1.3], [3.2, -11, 0xff8a1e, 1.45]].map(([x, z, c, e]) => { const t = topo({ lz, casco: c, esc: e }); cuelga(g, t, k, x, .04, z, .5); return t; });
      const tJefe = topo({ lz, casco: 0x3a78c9, panuelo: 0xd8452e, esc: 1.6 }); cuelga(g, tJefe, k, 3.3, .04, -1.2, .7);   /* apartado de la vagoneta: antes quedaba pegado a la cámara */
      L.cierra(); A.cierra(); pu.cierra();
      let tCamp = 0, fiesta = 0;
      vive(g, (dt, st, t) => { aspas.rotation.z -= dt * 1.7; const sale = st.s < 40 && st.t > .2, llega = st.s > 1105; ts.forEach((o, i) => { o.userData.modo = llega ? 'salta' : sale ? (i % 2 ? 'saluda' : 'salta') : 'quieto'; }); tJefe.userData.modo = llega || sale ? 'saluda' : 'quieto';
        /* v52.63 · sin campana en la estación */
        if (llega && !st.pausa && (fiesta -= dt) < 0) { fiesta = .45 + Math.random() * .4; const s = SN(); if (s) s.nota([660, 784, 880, 988, 1175][Math.floor(Math.random() * 5)], .035, .35, Math.random() * 1.2 - .2, 'square'); } });
    }
    /* ══════════ 2 · EL CAÑÓN: rocas, troncos y matas sobre el terreno; postes de telégrafo; buitres ══════════ */
    {
      const zonas = [[14, 232, 0], [904, 1128, 1]], TIPOS = [['roca4', 30, .7, 1.8], ['roca2', 10, .5, 1.3], ['roca3', 10, .5, 1.2], ['roca1', 9, .6, 1.5], ['ramas', 14, 1, 2], ['tronco', 0, 1.2, 2.2], ['caido', 8, .8, 1.4], ['arbol', 4, 2.2, 3.6]], TOT = TIPOS.reduce((a, t) => a + t[1], 0);
      zonas.forEach(([a, b, vuelta]) => { for (let s0 = a; s0 < b; s0 += 56) { const s1 = Math.min(b, s0 + 56), g = grupo(vuelta ? (st => st.s > s0 - 260 && st.s < s1 + 30) : (st => st.s > s0 - 230 && st.s < s1 + 30 || (st.s > 1040 && s0 < 120))), L = Lote(g);
          for (let n = 0; n < 30; n++) { const s = ra(s0, s1), k = marco(s), lado = (rnd() < .5 ? -1 : 1) * ra(2.4, 15), p = pt(k, lado, 3, 0), h = rayo(p, v2.set(0, -1, 0), 30); if (!h) continue;
            let r = rnd() * TOT, tp = TIPOS[0]; for (const t of TIPOS) { if ((r -= t[1]) < 0) { tp = t; break; } } const planta = tp[0] === 'arbol' || tp[0] === 'tronco' || tp[0] === 'caido' || tp[0] === 'ramas'; if (planta && h.n.y < .8) continue; if (h.n.y < .35) continue;
            if ((s < 30 || s > 1118) && lado > 1 && lado < 7.5) continue;           /* el andén */
            const esc = ra(tp[2], tp[3]), lz = lzS(s); L.pon(tp[0], h.p.clone().addScaledVector(UP, planta ? -.03 : -.12 * esc), rnd() * TAU, esc, [lz[0], lz[1], 0], planta ? 0 : ra(-.15, .15), planta ? 0 : ra(-.15, .15)); }
          L.cierra(); } });
      /* telégrafo a la izquierda en la vuelta y en la salida */
      { const g = grupo(st => st.s < 240 || st.s > 880), A = obra(g, [1, 1, 0]); let ant = null;
        const poste = s => { const k = marco(s), x = -3.4, pie = pt(k, x, 3, 0), gy = suelo(pie, 14); if (gy === null) { ant = null; return; } const base = pie.clone().setY(gy - .3), top = pt(k, x, 5.6, 0); if (!A.v(base, top, .2)) { ant = null; return; }
          const a = pt(k, x - .8, 5.2, 0), b = pt(k, x + .8, 5.2, 0); A.v(a, b, .12); [a, b].forEach(q => A.laton.caja(.07, .14, .07, q.x, q.y + .12, q.z));
          if (ant) [0, 1].forEach(j => { const p0 = ant[j], p1 = [a, b][j], n = 4; for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, q0 = p0.clone().lerp(p1, u0), q1 = p0.clone().lerp(p1, u1); q0.y += .2 - 2.2 * u0 * (1 - u0); q1.y += .2 - 2.2 * u1 * (1 - u1); A.hierro.tubo(q0, q1, .012, 4); } }); ant = [a, b]; };
        for (let s = 936; s < 1126; s += 27) poste(s); ant = null; for (let s = 96; s < 228; s += 27) poste(s); A.cierra(); }
      /* buitres dando vueltas sobre el cañón */
      { const g = grupo(st => st.wExt > .02), N = 9, im = volador(g, 'buitre', N, [1, 1, 0]); const cs = [[20, 46, -90], [10, 52, -60], [-40, 60, -20], [-30, 44, 20]], o = new T.Object3D();
        vive(g, (dt, st, t) => { for (let i = 0; i < N; i++) { const c = cs[i % 4], r = 14 + (i * 7) % 16, a = t * (.22 + (i % 3) * .05) * (i % 2 ? 1 : -1) + i * 1.9; o.position.set(c[0] + Math.cos(a) * r, c[1] + (i % 5) * 3 + Math.sin(t * .3 + i) * 2, c[2] + Math.sin(a) * r); o.rotation.set(0, -a + (i % 2 ? Math.PI : 0), (i % 2 ? -.3 : .3) + .06 * Math.sin(t * .7 + i)); o.scale.setScalar(1.9 + (i % 3) * .45); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; }); }
    }
    /* ══════════ 2b · v52.67 · EL OESTE QUE FALTABA (MM-26): cactus, una caravana de toldo, un carro viejo y una cabria; todo a un lado y comprobado contra el gálibo ══════════ */
    const semW = sem;   /* la sección 2b no debe cambiar las semillas de las siguientes (la disposición de todo lo demás queda como estaba) */
    try {
      /* v52.86 · CACTUS de verdad (Josep: «un pegote»): mallas orgánicas con costillas, espinas, flores y color por vértice; 4 especies × variantes de tamaño y tinte; una llamada de dibujo por especie y zona */
      const hsh = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
      const Bld = () => ({ pos: [], nor: [], col: [], idx: [] });
      const bV = (B, p, n, c) => { B.pos.push(p.x, p.y, p.z); B.nor.push(n.x, n.y, n.z); B.col.push(Math.pow(c[0], 2.2), Math.pow(c[1], 2.2), Math.pow(c[2], 2.2)); return B.pos.length / 3 - 1; };   /* los colores van escritos en sRGB: a lineal */
      const piel = (u, valle, sd) => { const t = cl(u, 0, 1), k = .8 + .2 * valle, r = (.2 + .1 * t) * k * (.92 + .16 * sd), g = (.38 + .13 * t) * k * (.92 + .16 * sd), b = (.2 + .07 * t) * k; return [r, g, b]; };
      /* tubo con costillas siguiendo una trayectoria (pts) en el plano XY; r(u) = radio; punta redondeada */
      const tubo = (B, pts, r, costillas, prof, sd, anillos) => { const N = pts.length, A = new T.Vector3(0, 0, 1), anillosV = [], seg = costillas * 2;
        for (let j = 0; j < anillos; j++) { const u = j / (anillos - 1), f = u * (N - 1), i0 = Math.min(N - 2, Math.floor(f)), c = pts[i0].clone().lerp(pts[i0 + 1], f - i0), tg = pts[i0 + 1].clone().sub(pts[i0]).normalize(), bn = new T.Vector3().crossVectors(tg, A).normalize();
          const ru = r(u) * (u > .9 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - .9) / .1, 2))) * .97 + .03 : 1), ring = [];
          for (let s = 0; s < seg; s++) { const th = s / seg * TAU, vl = .5 + .5 * Math.cos(th * costillas), rr = ru * (1 - prof * (1 - vl)), d = A.clone().multiplyScalar(Math.cos(th)).addScaledVector(bn, Math.sin(th)), p = c.clone().addScaledVector(d, rr); ring.push(bV(B, p, d.clone().addScaledVector(tg, u > .9 ? (u - .9) * 6 : 0).normalize(), piel(u + (hsh(s, j) - .5) * .05, 1 - vl, sd))); }
          anillosV.push(ring); }
        for (let j = 0; j < anillos - 1; j++) for (let s = 0; s < seg; s++) { const a = anillosV[j][s], b = anillosV[j][(s + 1) % seg], c = anillosV[j + 1][s], d = anillosV[j + 1][(s + 1) % seg]; B.idx.push(a, b, c, b, d, c); }
        return { pts, r, costillas, prof, N, A }; };
      /* penacho de espinas: 3 agujas finas que salen de un punto hacia fuera */
      const espina = (B, p, d, largo, col, n) => { n = n || 3; const up = Math.abs(d.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0), s1 = new T.Vector3().crossVectors(d, up).normalize(), s2 = new T.Vector3().crossVectors(d, s1).normalize();
        for (let i = 0; i < n; i++) { const a = i / n * TAU + hsh(p.x, p.y + i) * 2, dir = d.clone().addScaledVector(s1, Math.cos(a) * .45).addScaledVector(s2, Math.sin(a) * .45).normalize(), tip = p.clone().addScaledVector(dir, largo * (.8 + .4 * hsh(i, p.z))), w = s1.clone().multiplyScalar(.006), nn = d.clone(); bV(B, p.clone().add(w), nn, col); bV(B, p.clone().sub(w), nn, col); bV(B, tip, nn, [col[0] * 1.05, col[1] * 1.05, col[2] * 1.05]); const k = B.pos.length / 3; B.idx.push(k - 3, k - 2, k - 1, k - 3, k - 1, k - 2); } };
      /* flor de cactus: corola de pétalos sobre la punta */
      const flor = (B, c, up, tam, col) => { const s1 = new T.Vector3(1, 0, 0).cross(up).normalize(), s2 = new T.Vector3().crossVectors(up, s1).normalize(), ce = bV(B, c.clone().addScaledVector(up, tam * .12), up, [.98, .8, .2]);
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, o = s1.clone().multiplyScalar(Math.cos(a)).addScaledVector(s2, Math.sin(a)), a1 = s1.clone().multiplyScalar(Math.cos(a - .32)).addScaledVector(s2, Math.sin(a - .32)), a2 = s1.clone().multiplyScalar(Math.cos(a + .32)).addScaledVector(s2, Math.sin(a + .32)); const p0 = bV(B, c.clone().addScaledVector(a1, tam * .25), up, col), p1 = bV(B, c.clone().addScaledVector(o, tam).addScaledVector(up, tam * .38), up, [col[0], col[1] * .96, col[2] * .98]), p2 = bV(B, c.clone().addScaledVector(a2, tam * .25), up, col); B.idx.push(p0, p1, p2, ce, p0, p2); B.idx.push(p0, p2, p1); } };
      const lineas = (B, T0, costillas, prof, N, A, r, a0, a1, paso, col, sd) => { /* espinas en las crestas de cada costilla */ for (let u = a0; u < a1; u += paso) { const f = u * (T0.length - 1), i0 = Math.min(T0.length - 2, Math.floor(f)), c = T0[i0].clone().lerp(T0[i0 + 1], f - i0), tg = T0[i0 + 1].clone().sub(T0[i0]).normalize(), bn = new T.Vector3().crossVectors(tg, A).normalize(); for (let s = 0; s < costillas; s++) { const th = (s + (Math.floor(u / paso) % 2) * .0) / costillas * TAU, d = A.clone().multiplyScalar(Math.cos(th)).addScaledVector(bn, Math.sin(th)); espina(B, c.clone().addScaledVector(d, r(u) * .99), d.clone().addScaledVector(tg, .2).normalize(), .09, col, 2); } } };
      const fin = B => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(B.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(B.nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(B.col, 3)); g.setIndex(B.idx); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
      const V3 = (x, y, z) => new T.Vector3(x, y, z), CREMA = [.93, .88, .7];
      const curva = (ps, n) => { const o = []; for (let i = 0; i < n; i++) { const t = i / (n - 1), q = ps.map(p => p.clone()); for (let k = q.length - 1; k > 0; k--) for (let j = 0; j < k; j++) q[j].lerp(q[j + 1], t); o.push(q[0]); } return o; };
      /* saguaro: tronco con brazos en codo (nb: nº de brazos; alto: altura) */
      const saguaro = (semilla, alto, arms) => { const B = Bld(), h = alto, tr = curva([V3(0, 0, 0), V3(.05, h * .4, 0), V3(-.04, h * .75, 0), V3(.02, h, 0)], 14), rt = u => (.26 + .04 * (1 - u)) * (u < .06 ? 1 + (.06 - u) * 3 : 1), tt = tubo(B, tr, rt, 12, .22, semilla, 18);
        lineas(B, tr, 12, .22, tt.N, tt.A, rt, .04, .93, .12, CREMA, semilla);
        flor(B, tr[13].clone().add(V3(.05, .02, 0)), V3(0, 1, 0), .16, [1, .97, .9]); flor(B, tr[13].clone().add(V3(-.1, -.02, .06)), V3(.1, 1, 0).normalize(), .12, [1, .9, .92]);
        arms.forEach(([y, lado, largo, sube]) => { const fy = y * h, f = fy / h, i0 = Math.min(12, Math.floor(f * 13)), base = tr[i0].clone(), ap = curva([base.clone().add(V3(0, 0, 0)), base.clone().add(V3(lado * largo * .55, .0, 0)), base.clone().add(V3(lado * largo, .05, 0)), base.clone().add(V3(lado * largo, sube * .5, 0)), base.clone().add(V3(lado * largo * 1.02, sube, 0))], 12), ra2 = u => .17 + .02 * (1 - u), ta = tubo(B, ap, ra2, 10, .2, semilla + 1, 12);
          lineas(B, ap, 10, .2, ta.N, ta.A, ra2, .1, .92, .14, CREMA, semilla); flor(B, ap[11].clone().add(V3(0, .03, 0)), V3(0, 1, 0), .11, [1, .97, .88]); });
        return fin(B); };
      /* nopal: palas anchas y espinosas con tunas rojas */
      const nopal = semilla => { const B = Bld(), pala = (c, ry, rz, esc, nivel) => { const R0 = .42 * esc, R1 = .5 * esc, ro = 12, rr = 7, M0 = new T.Matrix4().compose(c, new T.Quaternion().setFromEuler(new T.Euler(0, ry, rz)), V3(1, 1, 1)), rows = []; for (let j = 0; j <= rr; j++) { const v = j / rr * Math.PI, row = []; for (let s = 0; s < ro; s++) { const th = s / ro * TAU, x = Math.sin(v) * Math.cos(th) * R0, y = Math.cos(v) * R1 * 1.0, z = Math.sin(v) * Math.sin(th) * .075 * esc * (1 + .0), p = V3(x, y + R1, z).applyMatrix4(M0), nrm = V3(x / (R0 * R0), (Math.cos(v) * R1) / (R1 * R1), z / Math.pow(.075 * esc, 2)).normalize().transformDirection(M0), mix = .5 + .5 * Math.sin(v * 2 + semilla), col = [.22 + .12 * mix * (1 - nivel * .3), .42 + .12 * mix, .24 + .1 * mix]; row.push(bV(B, p, nrm, col)); } rows.push(row); }
            for (let j = 0; j < rr; j++) for (let s = 0; s < ro; s++) { const a = rows[j][s], b = rows[j][(s + 1) % ro], c2 = rows[j + 1][s], d = rows[j + 1][(s + 1) % ro]; B.idx.push(a, b, c2, b, d, c2); }
            for (let i = 0; i < 6; i++) for (const sg of [-1, 1]) { const ang = hsh(i, semilla + sg) * TAU, rad = .8 * Math.sqrt(hsh(semilla, i + sg * 7)), pl = V3(Math.cos(ang) * rad * R0, R1 + Math.sin(ang) * rad * R1, sg * .08 * esc).applyMatrix4(M0), nn = V3(0, 0, sg).transformDirection(M0); espina(B, pl, nn, .09, CREMA, 3); }
            for (let i = 0; i < 3; i++) { const ang = (.15 + .22 * i + hsh(i, semilla) * .1) * Math.PI, fp = V3(Math.cos(ang) * R0 * .95, R1 + Math.sin(ang) * R1 * .98, 0).applyMatrix4(M0); const rows2 = [], fr = .06 * esc; for (let j = 0; j <= 5; j++) { const v = j / 5 * Math.PI, row = []; for (let s = 0; s < 7; s++) { const th = s / 7 * TAU, p = fp.clone().add(V3(Math.sin(v) * Math.cos(th) * fr, Math.cos(v) * fr * 1.4, Math.sin(v) * Math.sin(th) * fr)), nn = p.clone().sub(fp).normalize(); row.push(bV(B, p, nn, [.78, .1, .22])); } rows2.push(row); } for (let j = 0; j < 5; j++) for (let s = 0; s < 7; s++) { const a = rows2[j][s], b = rows2[j][(s + 1) % 7], c2 = rows2[j + 1][s], d = rows2[j + 1][(s + 1) % 7]; B.idx.push(a, b, c2, b, d, c2); } } };
        pala(V3(0, 0, 0), 0, .05, 1, 0); pala(V3(-.12, .62, 0), .3, .55, .8, 1); pala(V3(.14, .6, 0), -.25, -.6, .85, 1); pala(V3(-.42, 1.18, 0), .2, .95, .6, 2); pala(V3(.5, 1.12, 0), .1, -.75, .62, 2); return fin(B); };
      /* biznaga / cactus barril: esfera achatada con costillas, areolas con espinas rojizas y corona de flores */
      const barrilC = semilla => { const B = Bld(), R0 = .4, H0 = .55, co = 14, rr = 9, rows = []; for (let j = 0; j <= rr; j++) { const v = j / rr * Math.PI * .5, row = []; for (let s = 0; s < co * 2; s++) { const th = s / (co * 2) * TAU, vl = .5 + .5 * Math.cos(th * co), rad = Math.cos(v) * R0 * (1 - .2 * (1 - vl) * Math.cos(v)), y = Math.sin(v) * H0 + .0, p = V3(Math.cos(th) * rad, y, Math.sin(th) * rad), nn = V3(Math.cos(th) * Math.cos(v), Math.sin(v) * .8, Math.sin(th) * Math.cos(v)).normalize(), col = piel(.2 + .3 * Math.sin(v), 1 - vl, semilla); row.push(bV(B, p, nn, col)); } rows.push(row); }
        const ns = co * 2; for (let j = 0; j < rr; j++) for (let s = 0; s < ns; s++) { const a = rows[j][s], b = rows[j][(s + 1) % ns], c2 = rows[j + 1][s], d = rows[j + 1][(s + 1) % ns]; B.idx.push(a, c2, b, b, c2, d); }
        for (let s = 0; s < co; s++) for (let j = 1; j < 5; j++) { const th = s / co * TAU, v = j / 5 * Math.PI * .46, rad = Math.cos(v) * R0 * .99, p = V3(Math.cos(th) * rad, Math.sin(v) * H0, Math.sin(th) * rad), d = V3(Math.cos(th) * Math.cos(v), Math.sin(v) * .8, Math.sin(th) * Math.cos(v)).normalize(); espina(B, p, d, .11, j % 2 ? [.9, .55, .3] : [.95, .8, .6], 3); }
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; flor(B, V3(Math.cos(a) * .12, H0 * .97, Math.sin(a) * .12), V3(Math.cos(a) * .25, 1, Math.sin(a) * .25).normalize(), .1, i % 2 ? [1, .78, .15] : [1, .55, .2]); } return fin(B); };
      const ESPECIES = [[saguaro(1, 3.1, [[.35, 1, .85, .95], [.5, -1, .7, .75]]), 34, 1.1], [saguaro(2, 3.7, [[.45, 1, .75, 1.1]]), 20, 1.0], [nopal(3), 26, 1.1], [barrilC(4), 20, 1.2]];
      const SPT = ESPECIES.reduce((a, e) => a + e[1], 0); ESPECIES.forEach(e => ctx.geos.push(e[0]));
      const zonasW = [[16, 230, st => st.s < 270], [906, 1125, st => st.s > 840]];
      zonasW.forEach(([a0, b0, vf], zi) => { const g = grupo(vf), lzc = [1, 1, 0], mc = mat(null, lzc, { color: K(0xffffff), rug: .78, vc: 1 }); mc.vertexColors = true; mc.needsUpdate = true; const pl = ESPECIES.map(() => []);
        for (let n = 0; n < 22; n++) { const s = ra(a0, b0), k = marco(s), lado = (rnd() < .5 ? -1 : 1) * ra(3.6, 15), p = pt(k, lado, 3, 0), h = rayo(p, v2.set(0, -1, 0), 30); if (!h || h.n.y < .75) continue; if ((s < 30 || s > 1118) && Math.abs(lado) > 1 && Math.abs(lado) < 8) continue; let r = rnd() * SPT, t = 0; for (; t < ESPECIES.length - 1; t++) { if ((r -= ESPECIES[t][1]) < 0) break; } const e = ESPECIES[t][2] * ra(.8, 1.3), m = new T.Matrix4().compose(h.p.clone().addScaledVector(UP, -.05), new T.Quaternion().setFromEuler(new T.Euler(0, rnd() * TAU, 0)), new T.Vector3(e, e, e)); const gg = ESPECIES[t][0]; if (choca(gg.boundingBox, m, .1)) { malos++; continue; } pl[t].push(m); }
        ESPECIES.forEach(([gg], t) => { const ms = pl[t]; if (!ms.length) return; const im = new T.InstancedMesh(gg, mc, ms.length); ms.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, K(0xffffff).multiplyScalar(.86 + .28 * hsh(i, t + zi))); }); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; g.add(im); }); });
      /* caravana de toldo, carro viejo y cabria: a la izquierda y a la derecha del cañón de salida */
      { const g = grupo(st => st.s > -200 && st.s < 270), A = obra(g, [1, 1, 0]), cub = mat(null, [1, 1, 0], { color: K(0xe6d9b8), rug: .95, doble: 1 });
        const PUESTAS = []; const pon = (s, lado, ry, fn) => { PUESTAS.push(s); const k = marco(s), p = pt(k, lado, 3, 0), h = rayo(p, v2.set(0, -1, 0), 30); if (!h || h.n.y < .8) { PUESTAS.push('NO'); return false; } ry += Math.atan2(k.f.x, k.f.z) - (lado > 0 ? 0 : 0);   /* paralelo a la vía: la lanza y el cuerpo quedan fuera del gálibo */ const o = h.p.clone(); const ox = Math.sin(ry), oz = Math.cos(ry), R = (x, y, z) => new T.Vector3(o.x + x * oz + z * ox, o.y + y, o.z - x * ox + z * oz); fn(R, o, ry); return true; };
        const rueda = (R, x, y, z, r) => { const c = R(x, y, z), n = 10; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU; A.viga.tubo(R(x, y + Math.sin(a0) * r, z + Math.cos(a0) * r), R(x, y + Math.sin(a1) * r, z + Math.cos(a1) * r), .05, 4); if (i % 2 === 0) A.viga.tubo(c, R(x, y + Math.sin(a0) * r, z + Math.cos(a0) * r), .025, 4); } A.hierro.tubo(R(x - .05, y, z), R(x + .05, y, z), .06, 6); };
        pon(132, 4.4, .12, (R, o, ry) => { A.tabla.caja(1.5, .1, 3.0, 0, .95, 0, 0, 0, 0, 1, new T.Matrix4().makeRotationY(ry).setPosition(R(0, 0, 0))); [[-.74], [.74]].forEach(([x]) => A.tabla.caja(.06, .6, 3.0, 0, 0, 0, 0, 0, 0, 1, new T.Matrix4().makeRotationY(ry).setPosition(R(x, 1.3, 0)))); rueda(R, -.85, .62, -.9, .62); rueda(R, .85, .62, -.9, .62); rueda(R, -.85, .5, 1.0, .5); rueda(R, .85, .5, 1.0, .5);
          for (let i = 0; i < 5; i++) { const z = -1.2 + i * .6; A.viga.tubo(R(-.72, 1.55, z), R(0, 2.35, z), .03, 4); A.viga.tubo(R(0, 2.35, z), R(.72, 1.55, z), .03, 4); }
          const toldo = new T.Mesh(new T.CylinderGeometry(.82, .82, 3.0, 12, 1, true, Math.PI / 2, Math.PI), cub); toldo.rotation.x = Math.PI / 2; toldo.scale.set(1, 1, .6); const q = new T.Group(); q.add(toldo); q.position.copy(R(0, 1.55, 0)); q.rotation.y = ry; g.add(q); ctx.geos.push(toldo.geometry); A.viga.tubo(R(0, .5, 2.2), R(0, .6, 3.6), .06, 5); });
        pon(216, -4.3, -.1, (R, o, ry) => { const m = new T.Matrix4().makeRotationY(ry).setPosition(R(0, 0, 0)); A.tabla.caja(1.2, .08, 1.9, 0, 0, 0, 0, 0, 0, 1, new T.Matrix4().makeRotationY(ry).setPosition(R(0, .62, 0))); [-.6, .6].forEach(x => A.tabla.caja(.06, .45, 1.9, 0, 0, 0, 0, 0, 0, 1, new T.Matrix4().makeRotationY(ry).setPosition(R(x, .88, 0)))); [-.95, .95].forEach(z => A.tabla.caja(1.2, .45, .06, 0, 0, 0, 0, 0, 0, 1, new T.Matrix4().makeRotationY(ry).setPosition(R(0, .88, z)))); rueda(R, -.68, .42, 0, .42); rueda(R, .68, .42, 0, .42); A.viga.tubo(R(0, .5, -.9), R(0, .4, -2.4), .05, 5); });
        pon(176, -8, 1.57, (R) => { A.viga.tubo(R(-1.4, 0, 0), R(0, 4.8, 0), .12, 5); A.viga.tubo(R(1.4, 0, 0), R(0, 4.8, 0), .12, 5); A.viga.tubo(R(0, 0, -1.2), R(0, 4.8, 0), .1, 5); A.viga.tubo(R(-1.4, 2.0, 0), R(1.4, 2.0, 0), .07, 4); A.hierro.tubo(R(-.3, 4.8, 0), R(.3, 4.8, 0), .26, 10); A.viga.tubo(R(0, 4.8, 0), R(0, 1.2, 0), .02, 4); A.tabla.caja(.5, .3, .5, 0, 0, 0, 0, 0, 0, 1, new T.Matrix4().setPosition(R(0, 1.05, 0))); });
        A.cierra(); console.info('madmine · oeste · caravana, carro y cabria en s:', PUESTAS.join(',')); }
    } catch (e) { console.warn('madmine · oeste', e); } sem = semW;
    /* ══════════ 3 · EL CAMPAMENTO DEL BUSCADOR DE GEMAS (un topo toca el ukelele junto al fuego) ══════════ */
    {
      const S0 = 182, k = marco(S0), g = tramo(40, 250), lz0 = lzS(S0), lz = [lz0[0], lz0[1], 0], L = Lote(g), pu = Puntos(g, true), ph = Puntos(g, false), A = obra(g, lz);
      /* a la derecha, por fuera de la curva: queda de frente al acercarse y Mevi (que va a la izquierda) no lo tapa */
      let c = null; for (const x of [8.5, 10, 7, 11.5, 6, 13]) { const h = rayo(pt(k, x, 3, 0), v2.set(0, -1, 0), 30); if (h && h.n.y > .9) { c = { x, y: h.p.y - k.p.y }; break; } } if (!c) c = { x: -8, y: -4 };
      ESC.campamento = c; const en = (n, dx, dz, ry, esc, dy, rx, rz) => { const p = pt(k, c.x + dx, 3, dz), y = suelo(p, 30); return L.pon(n, p.setY((y === null ? k.p.y + c.y : y) + (dy || 0)), giroY(k, ry || 0), esc || 1, lz, rx, rz); };
      const base = (dx, dz) => { const p = pt(k, c.x + dx, 3, dz), y = suelo(p, 30); return p.setY(y === null ? k.p.y + c.y : y); };
      en('hoguera', 0, 0, 0, 1.1, .12); llama(pu, base(0, 0).add(v3.set(0, .25, 0)), 1.5, 16, S0); humo(ph, base(0, 0).add(v3.set(0, 1.2, 0)), 14, 1.6, [.5, .46, .42], new T.Vector3(.5, 1.5, .2), 6, .25, 2.5);
      en('mecedora', -1.9, .6, 1.9, 1.5); en('olla', .5, -.55, 0, 2.2, .1); en('sarten', -.4, -1.0, 1, 1.6, .05); en('cajon', 1.8, 1.6, .4, 1.2); en('barril', 2.6, .3, 0, 1.1); en('cubo', 1.2, -1.6, 0, 1.2); en('lechera', 2.2, 1.0, 0, 1.6, .55); en('cofre', -.6, 2.6, 2.9, 1.2);
      en('tronco', -2.6, -2.2, 0, 1.2, 0, 1.45, .3); en('hacha', -2.4, -2.0, 0, 1.6, .5, .4); en('pala', 3.0, -1.2, 0, 1.6, .8, .2, .15); en('farol', 1.8, 1.6, 0, 1.2, .55); pu.pon(base(1.8, 1.6).add(v3.set(0, .92, 0)), .5, AMBAR, null, 0, .3);
      /* tienda de lona */
      { const a = base(-1.2, 3.6), b = base(1.6, 4.6), d = v3.subVectors(b, a).setY(0).normalize().clone(), n = new T.Vector3(-d.z, 0, d.x), top0 = a.clone().setY(a.y + 2.0), top1 = b.clone().setY(b.y + 2.0); A.v(top0.clone().addScaledVector(d, -.2), top1.clone().addScaledVector(d, .2), .08); [a, b].forEach(q => A.v(q, q.clone().setY(q.y + 2.05), .09));
        const po = []; [-1, 1].forEach(sg => { const p0 = a.clone().addScaledVector(n, sg * 1.5), p1 = b.clone().addScaledVector(n, sg * 1.5); po.push(...top0.toArray(), ...p0.toArray(), ...p1.toArray(), ...top0.toArray(), ...p1.toArray(), ...top1.toArray()); });
        const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(po, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 0, 0, 1.5, 0, 0, 1, 1.5, 0, 1.5, 1, 0, 1, 0, 0, 1.5, 0, 0, 1, 1.5, 0, 1.5, 1], 2)); ge.computeVertexNormals(); g.add(new T.Mesh(ge, mat('tierra', lz, { color: K(0xe6d6ae), doble: 1 }))); const fo = [...top1.toArray(), ...b.clone().addScaledVector(n, 1.5).toArray(), ...b.clone().addScaledVector(n, -1.5).toArray()], g3 = new T.BufferGeometry(); g3.setAttribute('position', new T.Float32BufferAttribute(fo, 3)); g3.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(6), 2)); g3.computeVertexNormals(); g.add(new T.Mesh(g3, mat(null, lz, { color: K(0x6f6046), rug: 1, doble: 1 }))); }
      const tp = topo({ lz, casco: 0xe8e4da, panuelo: 0x3a78c9, esc: 1.5, modo: 'toca' }); { const p = base(-1.9, .6); tp.position.copy(p).setY(p.y + .62); tp.rotation.y = giroY(k, 1.9); g.add(tp); const u = suelto('ukelele', lz); u.scale.setScalar(1.1); u.position.set(.02, .13, .2); u.rotation.set(.2, 0, -1.15); tp.userData.cu.add(u); }
      { const p = base(-.6, 2.6); const gm = Gemas(g); gm.pon(p.clone().setY(p.y + .7), UP, .7); gm.pon(base(.9, 2.4), UP, .9, 2); gm.cierra(); }
      L.cierra(); A.cierra(); pu.cierra(); ph.cierra();
      let tn = 0, nn = 0; const ESCALA = [392, 440, 523, 587, 659, 784, 659, 587, 523, 440];
      vive(g, (dt, st) => { const d = Math.abs(st.s - S0 + 20); if (d < 70 && !st.pausa && (tn -= dt) < 0) { tn = .24; const s = SN(); if (s) s.nota(ESCALA[nn++ % 10], .05 * (1 - d / 70), .5, c.x < 0 ? -.5 : .5, 'triangle'); } });
    }
    /* ══════════ 4 · LA BOCAMINA ══════════ */
    {
      const S0 = E.portal.a + 1.5, k = marco(S0), lz0 = lzS(S0 - 4), lz = [Math.max(.5, lz0[0]), lz0[1], 0], g = tramo(60, 300), A = obra(g, lz), L = Lote(g), pu = Puntos(g, true);
      const dR = rayo(pt(k, 0, 1.3, 0), k.l.clone(), 12), dL = rayo(pt(k, 0, 1.3, 0), k.l.clone().negate(), 12), xr = cl((dR ? dR.d : 4) - .3, 1.9, 3.0), xl = -cl((dL ? dL.d : 4) - .3, 1.9, 3.0);
      const pie = x => { const p = pt(k, x, 2, 0), y = suelo(p, 12); return p.setY(y === null ? k.p.y - 2 : y - .2); };
      [xl, xr].forEach(x => { A.v(pie(x), pt(k, x, 4.5, 0), .34); A.v(pt(k, x, 3.2, 0), pt(k, x - Math.sign(x) * 1.0, 4.4, 0), .2); A.v(pie(x + Math.sign(x) * .1).add(v3.copy(k.f).multiplyScalar(-1.6)), pt(k, x, 3.4, 0), .2); });
      A.v(pt(k, xl - .5, 4.55, 0), pt(k, xr + .5, 4.55, 0), .36); A.v(pt(k, xl - .2, 4.95, 0), pt(k, xr + .2, 4.95, 0), .2);
      const car = cartelMina(3.6, .9, lz); cuelga(g, car, k, (xl + xr) / 2, 5.55, .2); [-1.4, 1.4].forEach(x => A.v(pt(k, (xl + xr) / 2 + x, 4.9, .25), pt(k, (xl + xr) / 2 + x, 5.9, .25), .1));
      [xl, xr].forEach(x => { const p = pt(k, x - Math.sign(x) * .42, 3.05, .1); if (L.pon('farol', p, 0, 1.2, lz)) { pu.pon(p.clone().setY(p.y + .36), .6, AMBAR, null, 0, .3); ctx.farol(p.clone().setY(p.y + .3), 8, null, S0); A.v(pt(k, x, 3.72, .1), pt(k, x - Math.sign(x) * .5, 3.72, .1), .06, 'hierro'); } });
      /* bultos junto a la boca, una tarima con el capataz y su farol */
      const bulto = (n, s, x, ry, esc) => { const kk = marco(s), h = rayo(pt(kk, x, 2.5, 0), v2.set(0, -1, 0), 14); if (h && h.n.y > .6) L.pon(n, h.p, giroY(kk, ry), esc || 1, lz); };
      bulto('barril', S0 - 7, xr + .9, 0, 1.1); bulto('barril', S0 - 8, xr + 1.6, 1, 1.1); bulto('cajon', S0 - 10, xr + 1.3, .5, 1.3); bulto('cajas', S0 - 9, xl - 1.4, 1.2, 1.3); bulto('carretilla', S0 - 5, xl - .9, 1.57, 1.1); bulto('roca4', S0 - 12, xl - 2, 0, 1.4); bulto('escalera', S0 - 3, xr + .7, -1.2, 1.6);
      const kt = marco(S0 - 13), c = tarima(A, kt, 1.75, 3.3, -.9, .9); if (c) { const tp = topo({ lz, casco: 0xf2c230, panuelo: 0xd8452e, esc: 1.5, modo: 'saluda' }); tp.position.copy(c).setY(c.y + .04); tp.rotation.y = giroY(kt, .6); g.add(tp); const f = suelto('farol', lz); f.scale.setScalar(.75); f.position.set(.3, -.62, .05); tp.userData.bi.add(f); tp.userData.bi.rotation.z = .2; }
      L.cierra(); A.cierra(); pu.cierra();
    }
    /* ══════════ 5 · LA MINA: entibado, faroles, vetas de gemas y los topos picando ══════════ */
    {
      const S_A = E.portal.b + 4, S_B = E.salto.a - 2, DER = E.derrumbe.a, NEG = [0, 0, 0];
      const secc = [[S_A, 300], [300, 360], [360, S_B + 14]].map(([a, b]) => { const g = tramo(a - 85, b + 25); return { a, b, g, A: obra(g, NEG), L: Lote(g), pu: Puntos(g, true), ph: Puntos(g, false), gm: Gemas(g), Rk: ctx.hazAcum(), Cu: ctx.hazAcum(), Dr: ctx.hazAcum(), Dn: ctx.hazAcum() }; }), de = s => secc.find(x => s < x.b) || secc[2];
      const paredes = (k, y) => { const o = pt(k, 0, y || 1.3, 0); return { o, r: rayo(o, k.l.clone(), 14), l: rayo(o, k.l.clone().negate(), 14), u: rayo(o, UP.clone(), 14) }; };
      /* --- entibado: dos postes y un cabezal cada pocos metros; cada dos, un farol colgado --- */
      let n = 0; for (let s = S_A + 2; s < S_B - 3; s += ra(6.5, 8.5), n++) { const k = marco(s), w = paredes(k), X = de(s), A = X.A, roto = s > DER + 22, xr = cl((w.r ? w.r.d : 3) - .32, 1.62, 2.4), xl = -cl((w.l ? w.l.d : 3) - .32, 1.62, 2.4), yc = cl(1.3 + (w.u ? w.u.d : 3) - .25, 3.25, 4.0);
        const pie = x => { const p = pt(k, x, 1, 0), y = suelo(p, 9); return p.setY(y === null ? k.p.y - 2 : y - .2); }, dz = roto ? ra(-.7, .7) : 0, dz2 = roto ? ra(-.7, .7) : 0, cae = roto && rnd() < .3;
        A.v(pie(xl), pt(k, xl + (roto ? -.15 : 0), yc, dz), .26); A.v(pie(xr), pt(k, xr + (roto ? .15 : 0), yc, dz2), .26);
        if (!cae) { A.v(pt(k, xl - .4, yc + .13, dz), pt(k, xr + .4, yc + .13 + (roto ? ra(0, .25) : 0), dz2), .28); if (!roto) { A.v(pt(k, xl, yc - .85, 0), pt(k, xl + .75, yc - .02, 0), .14); A.v(pt(k, xr, yc - .85, 0), pt(k, xr - .75, yc - .02, 0), .14); amarre(X.Cu, pt(k, xl, yc - .08, 0), .2); amarre(X.Cu, pt(k, xr, yc - .08, 0), .2); if (n % 2) comba(X.Cu, pt(k, xl + .22, yc - .05, .16), pt(k, xr - .22, yc - .05, .16), cl(yc - 3.12, .06, .3)); } else { amarre(X.Cu, pt(k, xl - .15, yc - .1, dz), .2, 2); } }
        else { const sg = rnd() < .5 ? -1 : 1, x = sg > 0 ? xr : xl; if (Math.abs(x) > 2.0) A.v(pie(x - sg * .1).add(v3.copy(k.f).multiplyScalar(1.2)), pt(k, x - sg * .15, 1.9, -1.4), .26); }
        if (n % 2 === 0 || roto) { const sg = (n / 2) % 2 ? -1 : 1, x = (sg > 0 ? xr : xl) - sg * .4, p = pt(k, x, yc - .7, dz * .5); if (X.L.pon('farol', p, rnd() * 6, 1.15, NEG, roto ? ra(-.3, .3) : 0, roto ? ra(-.3, .3) : 0)) { X.pu.pon(p.clone().setY(p.y + .34), .55, AMBAR, null, 0, roto ? .8 : .3); ctx.farol(p.clone().setY(p.y + .25), roto ? 3 : 3.4, null, s); A.v(p.clone().setY(p.y + .58), p.clone().setY(yc), .03, 'hierro'); } }
        if (roto) { for (let j = 0; j < 3; j++) { const sg = rnd() < .5 ? -1 : 1, d = sg > 0 ? w.r : w.l, x = sg * ra(2.0, Math.max(2.05, (d ? d.d : 2.5) - .5)), p = pt(k, x, 1, ra(-3, 3)), y = suelo(p, 9); if (y !== null) X.L.pon(elige(['roca4', 'roca4', 'roca2']), p.setY(y - .1), rnd() * 6, ra(.5, 1.1), NEG, ra(-.4, .4), ra(-.4, .4)); }
          humo(X.ph, pt(k, ra(-1.5, 1.5), yc + .2, ra(-3, 3)), 5, .9, [.33, .27, .2], new T.Vector3(0, -2.2, 0), 1.6, .5, 1.2); } }
      /* --- vetas de gemas: racimos clavados en la roca, muchos en la galería y sueltos en el resto --- */
      const siembra = (a, b, cuantos, e0, e1) => { for (let i = 0; i < cuantos; i++) { const s = ra(a, b), k = marco(s), an = ra(-.45, Math.PI + .45), d = k.l.clone().multiplyScalar(Math.cos(an)).addScaledVector(UP, Math.sin(an)).addScaledVector(k.f, ra(-.5, .5)).normalize(), h = rayo(pt(k, 0, 1.5, 0), d, 12); if (!h || h.d < 1.75) continue; const c = rnd() < .45 ? 0 : 1 + Math.floor(rnd() * 3), e = ra(e0, e1); de(s).gm.pon(h.p.clone().addScaledVector(h.n, -.05), h.n, e, c); for (let j = 0; j < 2; j++) { const d2 = d.clone().add(v3.set(ra(-.12, .12), ra(-.12, .12), ra(-.12, .12))).normalize(), h2 = rayo(pt(k, 0, 1.5, 0), d2, 12); if (h2 && h2.d > 1.75) de(s).gm.pon(h2.p.clone().addScaledVector(h2.n, -.05), h2.n.lerp(h.n, .5).normalize(), e * ra(.45, .8), rnd() < .8 ? c : undefined); } } };
      siembra(E.gemas.a - 6, E.gemas.b + 4, 80, .45, 1.25); siembra(S_A, E.gemas.a - 6, 10, .35, .7); siembra(E.gemas.b + 4, S_B, 26, .35, .9);
      for (let s = E.gemas.a - 2, j = 0; s < E.gemas.b + 6; s += 6.5, j++) { const k = marco(s), sg = j % 2 ? 1 : -1, an = ra(-.25, .9), d = k.l.clone().multiplyScalar(sg * Math.cos(an)).addScaledVector(UP, Math.sin(an)).normalize(), h = rayo(pt(k, 0, 1.5, 0), d, 12); if (!h || h.d < 2) continue; const c = j % 2 ? [1, 2, 3][(j >> 1) % 3] : 0; if (de(s).gm.pon(h.p, h.n, ra(1.9, 2.5), c)) { ctx.farol(h.p.clone().addScaledVector(h.n, .9), 4.4, LUZG[c], s); de(s).pu.pon(h.p.clone().addScaledVector(h.n, .8), 2.6, LUZG[c].map(v => v * .5), null, 0, .25); } }
      /* --- los topos mineros: cada uno en su repisa de roca, picando una gema grande; a su lado, un mazo de dinamita con la mecha encendida --- */
      const mineros = [];
      [[E.gemas.a + 9, 1], [E.gemas.a + 20, -1], [E.gemas.a + 31, 1], [E.gemas.a + 41, -1], [E.gemas.a + 52, 1]].forEach(([s, sg0], i) => { let k = marco(s), w = paredes(k), sg = sg0, d = sg > 0 ? w.r : w.l; if (!d || d.d < 3.1) { sg = -sg; d = sg > 0 ? w.r : w.l; } if (!d || d.d < 3.1) return; const X = de(s), x0 = sg * 1.72, x1 = sg * Math.min(d.d - .45, 3.5), c = repisa(X.Rk, k, Math.min(x0, x1), Math.max(x0, x1), -1.0, 1.0); if (!c) return;
        const tp = topo({ lz: NEG, esc: 1.45, pico: true, modo: 'pica' }); tp.position.copy(c).setY(c.y + .04).addScaledVector(k.l, sg * .15); tp.rotation.y = giroY(k, sg * (Math.PI / 2 - .55)); X.g.add(tp);
        const dir = k.l.clone().multiplyScalar(sg).addScaledVector(k.f, .45).normalize(), h = rayo(c.clone().setY(c.y + .9), dir, 8), col = i % 4; let luz = null; if (h && X.gm.pon(h.p, h.n, 1.6, col)) luz = ctx.farol(h.p.clone().addScaledVector(h.n, .5), 2, LUZG[col], s);
        X.L.pon('cubo', c.clone().addScaledVector(k.l, -sg * .45).addScaledVector(k.f, .5).setY(c.y + .04), 0, 1.1, NEG); X.gm.pon(c.clone().addScaledVector(k.l, -sg * .45).addScaledVector(k.f, .5).setY(c.y + .5), UP, .45, col);
        rnd(); if (i % 2 !== 1) rnd();      /* (v52.5: sin el cartucho junto al topo; se gasta lo mismo del azar para que el resto del decorado no cambie de sitio) */
        tp.userData.golpe = () => { const S = SN(); v1.copy(CERO); tp.worldToLocal(v1); const dist = v1.length() * 1.45; if (S && dist < 30) S.pico(.16 * (1 - dist / 30), sg * .7); if (luz) luz.k = 7; }; mineros.push({ luz, s, tp, sg }); });
      for (let s = E.gemas.b + 6, j = 0; s < DER + 14; s += 7, j++) { const k = marco(s), w = paredes(k), sg = j % 2 ? 1 : -1, d = sg > 0 ? w.r : w.l; if (!d || d.d < 2.3) continue; const p = pt(k, sg * Math.min(d.d - .35, 2.4), 1, ra(-1, 1)), y = suelo(p, 9); if (y === null || R.galibo(p.setY(y + .2), .3)) continue; dinamita(de(s).Dr, de(s).Dn, null, p.setY(y), rnd() * 6, j % 3 === 0); }
      /* un cartel con el pictograma de las gemas a la entrada de la galería */
      { const s = E.gemas.a - 10, k = marco(s), w = paredes(k), X = de(s); if (w.r && w.r.d > 2.6) { const c = rotulo(1.1, 1.1, (x, a, b) => { madera(x, a, b, '#70502e'); gemaIco(x, a * .5, b * .5, a * .3, hex(GEMA[0])); gemaIco(x, a * .24, b * .68, a * .14, hex(GEMA[1])); gemaIco(x, a * .76, b * .68, a * .14, hex(GEMA[2])); }, NEG); cuelga(X.g, c, k, Math.min(w.r.d - .3, 2.3), 1.9, 0, -.5); X.A.v(pt(k, Math.min(w.r.d - .3, 2.3), 2.4, .06), pt(k, Math.min(w.r.d - .3, 2.3), -1, .06), .1); } }

      /* ══════════ 6 · LA DINAMITA Y EL DERRUMBE ══════════ */
      const SD = DER - 7, kd = marco(SD), wd = paredes(kd), sgD = wd.r && wd.r.d > 3.2 ? 1 : -1, dD = sgD > 0 ? wd.r : wd.l, XD = de(SD); let dina = null, luzBum = null; const BOOM_S = E.empuje ? E.empuje.a : DER + 3.3, BUM_S = BOOM_S + 5;   /* v52.5 · BOOM_S: donde estalla el barreno y la explosión empuja la vagoneta (evento `empuje`); BUM_S: los barriles, 5 m más allá */
      { const x0 = sgD * 1.72, x1 = sgD * Math.min((dD ? dD.d : 3.2) - .4, 3.4), c = tarima(XD.A, kd, Math.min(x0, x1), Math.max(x0, x1), -.8, .8);
        if (c) { dina = topo({ lz: NEG, casco: 0xd8452e, panuelo: 0xf2c230, esc: 1.5, modo: 'palanca' }); dina.position.copy(c).setY(c.y + .04).addScaledVector(k_(kd), 0); dina.rotation.y = giroY(kd, -sgD * .5 + Math.PI); XD.g.add(dina);
          /* el detonador: caja roja con su émbolo en T */
          const caja = new T.Group(), m = mat(null, NEG, { color: K(0xb5301e), rug: .7 }), cj = new T.Mesh(new T.BoxGeometry(.42, .36, .32), m), em = new T.Group(), vg = new T.Mesh(new T.CylinderGeometry(.022, .022, .4, 8), HIERRO(NEG)), as = new T.Mesh(new T.CylinderGeometry(.03, .03, .36, 8), mat('viga', NEG)); as.rotation.z = Math.PI / 2; as.position.y = .2; em.add(vg, as); em.position.y = .34; cj.position.y = .18; caja.add(cj, em);
          caja.position.copy(dina.position).addScaledVector(kd.f, .55); caja.rotation.y = giroY(kd, 0); XD.g.add(caja); dina.userData.embolo = em; }
        const pb = pt(BUM_S, sgD * 2.5, 1, 0); luzBum = ctx.farol(pb, 0, [1, .7, .35], BUM_S); luzBum.fijo = true;
        /* barriles de pólvora junto al barreno */
        const kb = marco(BUM_S), X = de(BUM_S); [0, .8, -.7].forEach((dz, i) => { const p = pt(kb, sgD * (2.3 + i * .25), 1, dz), y = suelo(p, 8); if (y !== null) X.L.pon('barril', p.setY(y), i, .9, NEG); }); }
      function k_(k) { return k.f; }
      /* rocas que se desprenden del techo por delante de la vagoneta (siempre fuera del gálibo) */
      const caen = []; { const src = AT.roca4; if (src) { const N = 22, im = new T.InstancedMesh((() => { const g2 = new T.BufferGeometry(); for (const a in src.geometry.attributes) g2.setAttribute(a, src.geometry.attributes[a]); g2.setIndex(src.geometry.index); g2.setAttribute('aLuz', new T.InstancedBufferAttribute(new Float32Array(N * 3), 3)); return g2; })(), matA('roca4'), N); im.frustumCulled = false; const gC = tramo(DER - 40, S_B + 30); gC.add(im);
          for (let i = 0; i < N; i++) { const s = BUM_S + 2 + i * (S_B - BUM_S - 8) / N + ra(-1, 1), k = marco(s), w = paredes(k), sg = i % 2 ? 1 : -1, d = sg > 0 ? w.r : w.l; if (!d || d.d < 2.95 || !w.u) { caen.push(null); continue; } const x = sg * ra(2.15, Math.min(d.d - .7, 3.2)), top = pt(k, x, 1.3 + w.u.d + .5, 0), y = suelo(pt(k, x, 1.3, 0), 9), esc = ra(.7, 1.15);
            let ok = y !== null; for (let yy = (y || 0); ok && yy < top.y; yy += .3) if (R.galibo(v1.copy(top).setY(yy), .8 * esc)) ok = false; caen.push(ok ? { s, top, y0: y + .2, esc, y: top.y, v: 0, rx: rnd() * 6, rz: rnd() * 6, w: ra(-3, 3), ya: false } : null); }
          const o = new T.Object3D(); vive(gC, (dt, st) => { caen.forEach((c, i) => { if (!c) { o.scale.setScalar(0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); return; } if (st.s < BUM_S - 4) { c.y = c.top.y; c.v = 0; c.ya = false; } else if (st.s > c.s - 26 && c.y > c.y0) { c.v += 14 * dt; c.y -= c.v * dt; c.rx += c.w * dt; if (c.y <= c.y0) { c.y = c.y0; if (!c.ya) { c.ya = true; const S = SN(); if (S && Math.abs(c.s - st.s) < 30) S.bum(.25); } } }
              o.position.set(c.top.x, c.y, c.top.z); o.rotation.set(c.rx, 0, c.rz); o.scale.setScalar(st.s < BUM_S - 4 ? 0 : c.esc); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; }); } }
      /* aviso de vía rota: cartel y un topo con banderas rojas justo antes del salto */
      { const s = E.salto.a - 16, k = marco(s), w = paredes(k), X = de(s), sg = w.r && w.r.d > 3.1 ? 1 : (w.l && w.l.d > 3.1 ? -1 : 0);
        if (sg) { const d = sg > 0 ? w.r : w.l, x0 = sg * 1.72, x1 = sg * Math.min(d.d - .4, 3.3), c = tarima(X.A, k, Math.min(x0, x1), Math.max(x0, x1), -.8, .8); if (c) { const tp = topo({ lz: NEG, casco: 0xff8a1e, esc: 1.5, modo: 'bandera' }); tp.position.copy(c).setY(c.y + .04); tp.rotation.y = giroY(k, sg * .7); X.g.add(tp);
            const mb = mat(null, NEG, { color: K(0xe02a1a), rug: .9, doble: 1, emisivo: 0x4a0a05 }); [tp.userData.bd, tp.userData.bi].forEach(b => { const f = new T.Mesh(new T.PlaneGeometry(.3, .22), mb); f.position.set(0, -.42, .06); b.add(f); const p = new T.Mesh(new T.CylinderGeometry(.008, .008, .3, 5), HIERRO(NEG)); p.position.set(0, -.3, .05); b.add(p); }); ctx.farol(c.clone().setY(c.y + 1.6), 5, [1, .25, .15], s); } }
        const ks = marco(E.salto.a - 5), ws = paredes(ks), X2 = de(E.salto.a - 5); [1, -1].forEach(sg2 => { const d = sg2 > 0 ? ws.r : ws.l; if (!d || d.d < 2.4) return; const x = sg2 * Math.min(d.d - .3, 2.2), c = rotulo(.9, .9, (x2, a, b) => { x2.fillStyle = '#e8c21a'; x2.fillRect(0, 0, a, b); x2.strokeStyle = '#111'; x2.lineWidth = a * .06; x2.strokeRect(a * .05, b * .05, a * .9, b * .9); x2.lineWidth = a * .07; x2.beginPath(); x2.moveTo(a * .15, b * .62); x2.lineTo(a * .45, b * .62); x2.moveTo(a * .15, b * .78); x2.lineTo(a * .45, b * .78); x2.stroke(); x2.beginPath(); x2.moveTo(a * .55, b * .5); x2.lineTo(a * .85, b * .3); x2.moveTo(a * .55, b * .66); x2.lineTo(a * .85, b * .46); x2.stroke(); x2.fillStyle = '#c21'; x2.font = `900 ${a * .34}px sans-serif`; x2.textAlign = 'center'; x2.fillText('!', a * .5, b * .36); }, NEG, .35); cuelga(X2.g, c, ks, x, 2.0, 0, -sg2 * .5); X2.A.v(pt(ks, x, 2.45, .05), pt(ks, x, -1, .05), .1); }); }
      /* raíles retorcidos donde la vía se corta */
      { const X = de(S_B), sv = R.sinvia[0], h = ctx.hazAcum(); [[sv[0], 1], [sv[1], -1]].forEach(([s, dir]) => { const hr = dir > 0 && E.vuelo ? E.vuelo.hr : 0;   /* v52.2 · el raíl del despegue está sobre la rampa */
        [-.55, .55].forEach((x, j) => { let a = ctx.en(s, x, .07 + hr, 0); const nn = dir < 0 ? 3 : 5;   /* v52.6 · en el lado del aterrizaje la vagoneta aún tiene su cola sobre el hueco: el raíl roto se dobla enseguida hacia abajo y no llega a su suelo */
          for (let i = 1; i <= nn; i++) { const b = ctx.en(s + dir * i * .42, x + (j ? .09 : -.12) * i * i * .2, .07 + hr - i * i * (hr ? .05 : dir < 0 ? .3 : .04), 0); h.tubo(a, b, .07, 6); a = b; } }); }); const m = h.malla(HIERRO(NEG)); m.userData.via = 1; X.g.add(m); }
      secc.forEach(X => { [[X.Rk, mat('roca', NEG, { color: K(0xb89a8c) })], [X.Cu, CUERDA(NEG)], [X.Dr, ROJO_D(NEG)], [X.Dn, NEGRO_D(NEG)]].forEach(([a, mt]) => { if (!a.n) return; const x = a.malla(mt); x.geometry.computeBoundingSphere(); X.g.add(x); }); X.L.cierra(); X.A.cierra(); X.pu.cierra(); X.ph.cierra(); X.gm.cierra(); });
      /* v52.5 · LA DINAMITA EN CADENA: UN solo cartucho viaja de topo en topo. El primero lo tiene con la mecha recién encendida y se lo lanza al siguiente POR ENCIMA de tu cabeza (parábola que pasa a un palmo de la cara, delante del asiento);
         el siguiente lo atrapa en la mano y se lo pasa al otro, y así por la galería de las gemas (los topos están a ambos lados). La mecha se acorta y la chispa crece con el avance. El último topo lo lanza hacia los barriles, donde se pierde de vista,
         y un instante después estalla el barreno (evento `empuje`): golpe grave con armónicos, luz naranja, polvo, sacudida y el empujón que acelera la vagoneta (la V de ruta.json). Todo va por la posición en la vía (st.s): sigue al reloj, a la pausa y al «otra vez». */
      let flash = 0, boom = false; const gT = tramo(S_A - 60, S_B + 40), kb2 = marco(BUM_S);
      const nodos = mineros.filter(m => m.tp).sort((a, b) => a.s - b.s).map(m => ({ tp: m.tp, s: m.s })); if (dina) nodos.push({ tp: dina, s: SD });
      const BARRIL = pt(kb2, sgD * 2.3, 1.05, 0), tmpM = new T.Matrix4(), tmpV = new T.Vector3();
      /* la mano libre (izquierda) del topo en el espacio del mundo; si el esqueleto aún no se ha dibujado, a la altura del pecho */
      const manoW = (n, out) => { const tp = n.tp, d = tp.userData; if (d.mi && d.mi.matrixWorld) { tmpM.copy(tp.matrixWorld).invert().multiply(d.mi.matrixWorld); out.setFromMatrixPosition(tmpM).applyMatrix4(tp.matrix); } else out.copy(tp.position); if (out.distanceTo(tp.position) > 1.6 || out.distanceTo(tp.position) < .02) out.copy(tp.position).y += .75 * tp.scale.y; return out; };
      const legs = []; for (let i = 0; i + 1 < nodos.length; i++) { const sA = nodos[i].s - 2, sB = Math.min(nodos[i + 1].s - 4, sA + 14); legs.push({ a: nodos[i], b: nodos[i + 1], sA, sB, M: pt(marco((sA + sB) / 2), ctx.OX + (i % 2 ? .75 : -.75), ctx.OJO + .75, -1.7) }); }
      if (nodos.length) legs.push({ a: nodos[nodos.length - 1], b: { fijo: BARRIL }, sA: SD + 1, sB: SD + 7.5, M: null });
      const S_LIT = nodos.length ? nodos[0].s - 17 : SD - 20, S_VIS = SD + 7.5;
      /* el cartucho: barra roja con tapas negras, mecha (se acorta) y chispa con su luz; una estela de chispitas */
      const cart = new T.Group(), cuerpo = new T.Mesh(new T.CylinderGeometry(.045, .045, .3, 10), ROJO_D(NEG)), tp1 = new T.Mesh(new T.CylinderGeometry(.049, .049, .03, 10), NEGRO_D(NEG)), tp2 = tp1.clone(), mecha = new T.Mesh(new T.CylinderGeometry(.011, .011, 1, 5), CUERDA(NEG)),
        chisp = new T.Sprite(new T.SpriteMaterial({ map: texB, color: 0xffc060, blending: T.AdditiveBlending, depthWrite: false, fog: false })), estela = [];
      tp1.position.y = .135; tp2.position.y = -.135; cart.add(cuerpo, tp1, tp2, mecha, chisp); cart.scale.setScalar(1.35); cart.visible = false; cart.frustumCulled = false; W.add(cart); ctx.mats.push(chisp.material);
      for (let i = 0; i < 6; i++) { const e = new T.Sprite(new T.SpriteMaterial({ map: texB, color: 0xff9a40, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); e.visible = false; W.add(e); estela.push({ e, p: new T.Vector3(), t: -9 }); ctx.mats.push(e.material); }
      const luzC = ctx.farol(new T.Vector3(), 0, [1, .62, .3], SD), pa = new T.Vector3(), pb2 = new T.Vector3(), pm = new T.Vector3(), cp = new T.Vector3(), cpAnt = new T.Vector3();
      let dAnt = 0, tEst = 0, sonando = false;
      /* v52.7 · EXPLOSIÓN que se ve: fogonazo blanco, bola de fuego, humo oscuro que sube, onda de choque y brasas */
      const texAn = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 34, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.7, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t2 = new T.CanvasTexture(c); ctx.tira.push(t2); return t2; })();
      const mkS = (mez, col, tx) => { const e = new T.Sprite(new T.SpriteMaterial({ map: tx || texB, color: col, blending: mez, depthWrite: false, fog: false, transparent: true })); e.visible = false; e.frustumCulled = false; W.add(e); ctx.mats.push(e.material); return e; };
      const semE = sem; const exP = pt(BUM_S + 2, sgD * 1.5, .9, 0), ex = { on: false, t: 0, flash: mkS(T.AdditiveBlending, 0xfff4d8), onda: mkS(T.AdditiveBlending, 0xffc880, texAn), bola: [], humo: [], brasa: [] };
      for (let i = 0; i < 9; i++) { const v = new T.Vector3(ra(-1, 1), ra(-.2, 1), ra(-1, 1)).normalize().multiplyScalar(ra(2, 5.5)); ex.bola.push({ e: mkS(T.AdditiveBlending, 0xff8a28), v, r: ra(1, 2), d: ra(.7, 1.2) }); }
      for (let i = 0; i < 16; i++) { const v = new T.Vector3(ra(-1, 1), ra(.3, 1.3), ra(-1, 1)).multiplyScalar(ra(.8, 2.4)); ex.humo.push({ e: mkS(T.NormalBlending, 0x2c2825), v, r: ra(1.1, 1.9), d: ra(2.8, 4.8), w: ra(.05, .55) }); }
      for (let i = 0; i < 14; i++) { const v = new T.Vector3(ra(-1, 1), ra(.4, 1.6), ra(-1, 1)).normalize().multiplyScalar(ra(4, 9)); ex.brasa.push({ e: mkS(T.AdditiveBlending, 0xffb040), v, d: ra(.9, 1.7) }); }
      sem = semE; const exCol = new T.Color();
      const exAnim = dt => { if (!ex.on) return; ex.t += dt; const a = ex.t; let vivo = a < 5.4;
        ex.flash.visible = a < .16; if (ex.flash.visible) { ex.flash.position.copy(exP); ex.flash.scale.setScalar(2.6 + a * 26); ex.flash.material.opacity = .8 * Math.pow(1 - a / .16, 1.5); }
        ex.onda.visible = a < .75; if (ex.onda.visible) { ex.onda.position.copy(exP); ex.onda.scale.setScalar(1.5 + a * 24); ex.onda.material.opacity = .85 * Math.pow(1 - a / .75, 1.6); }
        ex.bola.forEach(b => { const u = a / b.d; b.e.visible = u < 1; if (!b.e.visible) return; b.e.position.copy(exP).addScaledVector(b.v, a * (1 - .35 * u)); b.e.position.y += a * .8; b.e.scale.setScalar(b.r * (1 + 2.2 * Math.sqrt(u))); exCol.setRGB(1, .52 - .42 * u, .1 - .09 * u); b.e.material.color.copy(exCol); b.e.material.opacity = Math.pow(1 - u, 1.15) * .9; });
        ex.humo.forEach(h => { const g = a - h.w, u = g / h.d; h.e.visible = u > 0 && u < 1; if (!h.e.visible) return; h.e.position.copy(exP).addScaledVector(h.v, g * (1 - .45 * u)); h.e.position.y += g * .65; h.e.scale.setScalar(h.r * (.5 + 1.8 * Math.sqrt(u))); h.e.material.opacity = (u < .12 ? u / .12 : 1) * Math.pow(1 - u, 1.1) * .88; });
        ex.brasa.forEach(b => { const u = a / b.d; b.e.visible = u < 1; if (!b.e.visible) return; b.e.position.copy(exP).addScaledVector(b.v, a); b.e.position.y -= 3.2 * a * a; b.e.scale.setScalar(.16 * (1 - u) + .03); b.e.material.opacity = 1 - u; });
        if (!vivo) { ex.on = false; exOculta(); } };
      const exOculta = () => { ex.flash.visible = ex.onda.visible = false; [ex.bola, ex.humo, ex.brasa].forEach(l => l.forEach(o => { o.e.visible = false; })); };
      const lag = (u, A_, M_, B_, o) => { const k0 = (1 - u) * (1 - 2 * u), k1 = 4 * u * (1 - u), k2 = u * (2 * u - 1); return o.set(0, 0, 0).addScaledVector(A_, k0).addScaledVector(M_, k1).addScaledVector(B_, k2); };
      vive(gT, (dt, st, t) => { const S = SN(), s = st.s; flash = Math.max(0, flash - dt * 1.1); if (!st.pausa) exAnim(dt);
        if (S) S.pon(S.derr, s > BOOM_S - 6 && s < S_B + 6 && boom ? .5 : 0);
        if (s < S_LIT - 4) { boom = false; flash = 0; if (ex.on) { ex.on = false; exOculta(); } if (dina) { dina.userData.tira = 0; dina.userData.embolo.position.y = .34; dina.userData.clic = 0; } if (luzBum) luzBum.k = 0; }
        nodos.forEach(n => { n.tp.userData.cartucho = 0; });
        const ve = s > S_LIT && s < S_VIS && !boom; let pos = null, rot = 0;
        if (ve && nodos.length) {
          const leg = legs.find(l => s >= l.sA && s <= l.sB);
          if (leg) { const u = (s - leg.sA) / (leg.sB - leg.sA); manoW(leg.a, pa); if (leg.b.fijo) pb2.copy(leg.b.fijo); else manoW(leg.b, pb2); if (leg.M) pm.copy(leg.M); else pm.lerpVectors(pa, pb2, .5).y += 1.5;
            lag(u, pa, pm, pb2, cp); pos = cp; rot = u * 11; leg.a.tp.userData.cartucho = u < .4 ? 'lanza' : 0; if (!leg.b.fijo) leg.b.tp.userData.cartucho = u > .6 ? 'recibe' : 0; }
          else { let h = nodos[0]; for (let i = 0; i < legs.length; i++) if (s > legs[i].sB && legs[i].b.tp) h = legs[i].b; manoW(h, cp); pos = cp; h.tp.userData.cartucho = 'tiene'; rot = .25 * Math.sin(t * 2); } }
        if (pos) {
          const p = cl((s - S_LIT) / (BOOM_S - S_LIT), 0, 1), L = lerp(.3, .03, p), fl = .75 + .25 * Math.sin(t * 47) * Math.sin(t * 31 + 1);
          cart.position.copy(pos); cart.rotation.set(rot * .6, rot, .35 * Math.sin(rot * .5) + .3); cart.visible = true; mecha.scale.y = L; mecha.position.y = .15 + L / 2; chisp.position.y = .15 + L; chisp.scale.setScalar((.2 + .3 * p) * (.7 + .6 * fl) / 1.35);
          luzC.p.copy(cart.position).y += (.15 + L) * 1.35; luzC.k = 1.4 + 5 * p + 1.6 * fl; luzC.s = s;
          /* estela de chispitas */
          if (!st.pausa) tEst -= dt; if (tEst <= 0) { tEst = .035; const e = estela.reduce((a, b) => a.t < b.t ? a : b); e.p.copy(luzC.p).add(tmpV.set(ra(-.05, .05), ra(-.03, .05), ra(-.05, .05))); e.t = t; }
          estela.forEach(e => { const ed = t - e.t; e.e.visible = ed >= 0 && ed < .3; if (e.e.visible) { e.e.position.copy(e.p).y -= ed * .5; e.e.scale.setScalar(.07 * (1 - ed / .3) * (.6 + .8 * p)); e.e.material.opacity = 1 - ed / .3; } });
          /* sonido: crepitar espacial con Doppler */
          if (S && !st.pausa) { const d = luzC.p.distanceTo(st.pos), vr = dt > 1e-4 ? (dAnt - d) / dt : 0; dAnt = d; v2.copy(luzC.p).sub(st.pos); const kc = marco(s), pan = cl(v2.dot(kc.l) / Math.max(.5, d) * 1.5, -1, 1), g = Math.min(2.2, 3.6 * (.35 + .7 * p) / (1 + d * d * .05)); S.mecha(g, pan, cl(1 + vr * .02, .7, 1.45), cl(3600 + 2600 * p + cl(vr, -12, 12) * 90, 600, 9000)); sonando = true; }
          else if (S && sonando) { S.mecha(0, 0, 1, 4000); sonando = false; }
        } else { cart.visible = false; estela.forEach(e => { e.e.visible = false; }); luzC.k = 0; if (S && sonando) { S.mecha(0, 0, 1, 4000); sonando = false; } }
        /* el estallido */
        if (!boom && s >= BOOM_S && s < BOOM_S + 4) { boom = true; flash = 1; if (dina) { dina.userData.tira = 1; dina.userData.embolo.position.y = .14; }
          if (S && !st.pausa) { S.explosion(2.4); S.golpe(.6, 300, .9, sgD * .4); try { window.ORBUS && ORBUS.duck && ORBUS.duck(9, .5, 2.2); } catch (e) {} } ctx.chispa(160, 0, -3, 1.4, true); ctx.chispa(80, sgD * 1.5, -4, 2.4); ctx.chispa(110, 0, -2, 2.8, true); ctx.sacude(3.4); ex.on = true; ex.t = 0; if (luzBum) luzBum.p.copy(exP); }
        if (boom && s < BOOM_S - .5) { boom = false; }
        if (boom) { if (luzBum) luzBum.k = 160 * flash * flash; if (!st.pausa && s < S_B && Math.random() < dt * 5) ctx.chispa(8, 0, -2, 1, true); }
        if (dina && s < SD - 13) dina.userData.clic = 0; });
    }
    /* instancias de una geometría cualquiera, con color por pieza y comprobación de gálibo */
    const Insta = (g, geo, m, lzFija) => { const a = []; if (!geo.boundingBox) geo.computeBoundingBox(); return { n: 0, pon(p, q, esc, col, margen) { const mm = new T.Matrix4().compose(p, q, typeof esc === 'number' ? new T.Vector3(esc, esc, esc) : esc); if (choca(geo.boundingBox, mm, margen)) { malos++; return false; } a.push([mm, col]); this.n++; return true; },
      cierra() { if (!a.length) return null; const g2 = new T.BufferGeometry(); for (const k in geo.attributes) g2.setAttribute(k, geo.attributes[k]); if (geo.index) g2.setIndex(geo.index); const im = new T.InstancedMesh(g2, m, a.length), caja = new T.Box3(), b = new T.Box3(), lz = new Float32Array(a.length * 3);
        a.forEach(([mm, c], i) => { im.setMatrixAt(i, mm); if (c) im.setColorAt(i, c); lz.set(lzFija || [0, 0, 0], i * 3); caja.union(b.copy(geo.boundingBox).applyMatrix4(mm)); }); g2.setAttribute('aLuz', new T.InstancedBufferAttribute(lz, 3)); g2.boundingBox = caja; g2.boundingSphere = caja.getBoundingSphere(new T.Sphere()); g.add(im); return im; } }; };
    const qDe = (n, giro) => new T.Quaternion().setFromUnitVectors(UP, n).multiply(new T.Quaternion().setFromAxisAngle(UP, giro === undefined ? rnd() * TAU : giro));
    const ABAJO = new T.Vector3(0, -1, 0);

    /* ══════════ 7 · EL POZO: bajada en espiral alrededor de una cascada, con murciélagos ══════════ */
    {
      const PZ = ctx.props.pozo, cx = PZ[0], cz = PZ[1], yb = PZ[2], yt = PZ[3], g = tramo(E.salto.a - 50, E.caverna.a + 70), L = Lote(g), pu = Puntos(g, true), ph = Puntos(g, false), gm = Gemas(g), A = obra(g, [0, 0, 0]);
      /* la cascada: una columna de agua que cae por el centre del pozo (se estrecha si la vía pasa cerca) */
      let rc = 0; for (const r of [2.6, 2.0, 1.4, .9]) { let ok = true; for (let y = yb - 4; y < yt + 6 && ok; y += 1.5) for (let a = 0; a < 8; a++) if (R.galibo(v1.set(cx + Math.cos(a * .785) * r, y, cz + Math.sin(a * .785) * r), .5)) { ok = false; break; } if (ok) { rc = r; break; } }
      let texA = null; if (rc) { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.clearRect(0, 0, 128, 256); x.fillStyle = 'rgba(96,142,178,.16)'; x.fillRect(0, 0, 128, 256); for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(${130 + Math.random() * 70},${185 + Math.random() * 40},245,${.12 + Math.random() * .3})`;   /* v52.3 · agua translúcida de verdad (fondo transparente): antes, mezcla aditiva sobre negro = columna blanca de foco */ const w = .6 + Math.random() * 1.8; x.fillRect(Math.random() * 128, Math.random() * 256, w, 20 + Math.random() * 90); x.fillRect(Math.random() * 128, -40, w, 60 + Math.random() * 60); }
        texA = new T.CanvasTexture(c); texA.wrapS = texA.wrapT = T.RepeatWrapping; texA.repeat.set(4, 3); if (T.sRGBEncoding) texA.encoding = T.sRGBEncoding; ctx.tira.push(texA);
        /* el origen: el techo REAL de la roca sobre el eje (no una cota fija) y, en él, una tubería de desagüe de hierro oxidado con brida; el agua nace de su boca, no de la roca */
        const th = rayo(new T.Vector3(cx, yb + 3, cz), UP.clone(), 140), yTe = th ? th.p.y : yt, yBoca = yTe - 1.25, H = yBoca - (yb - 6), rBoca = Math.min(.5, rc * .6);
        const m = ctx.ilum(new T.MeshStandardMaterial({ map: texA, transparent: true, opacity: .4, roughness: .3, depthWrite: false, side: T.DoubleSide, color: 0x9fc4e6 }), { luz: [0, 0, .4], emi: 'diffuseColor.rgb*.12' });
        [1, .55].forEach((k, i) => { const w = new T.Mesh(new T.CylinderGeometry(rBoca * (i ? .6 : 1), rc * k * 1.15, H, 20, 1, true), m); w.position.set(cx, (yBoca + yb - 6) / 2, cz); w.rotation.y = i; g.add(w); });
        const tb = (y0, y1, r) => A.chapa.tubo(new T.Vector3(cx, y0, cz), new T.Vector3(cx, y1, cz), r, 14, 1);
        tb(yTe + .6, yBoca, rBoca + .1); tb(yTe - .22, yTe - .4, rBoca + .3); tb(yBoca + .5, yBoca + .34, rBoca + .22); tb(yBoca + .08, yBoca - .02, rBoca + .16);
        for (let a = 0; a < 6; a++) A.hierro.caja(.1, .1, .1, cx + Math.cos(a * 1.047) * (rBoca + .3), yTe - .38, cz + Math.sin(a * 1.047) * (rBoca + .3), 0, a, 0, 1);
        const fl = suelo(new T.Vector3(cx, yb + 4, cz), 14), yf = fl === null ? yb : fl, yf0 = yf;
        { const sv = sem; humo(ph, new T.Vector3(cx, yBoca - .3, cz), 12, 1.5, [.7, .8, .88], new T.Vector3(0, -2.4, 0), 1.4, rBoca * 1.4, .8); humo(ph, new T.Vector3(cx, yf0 + .3, cz), 18, 1.1, [.85, .93, 1], new T.Vector3(0, 3.2, 0), 1.1, rc * 1.3, .6); sem = sv; }
        /* la caída: el chorro nace en la boca; al pie, un remanso con espuma que se abre en anillo y bruma */
        const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const xs = cv.getContext('2d'); const gr = xs.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.35, 'rgba(235,248,255,.95)'); gr.addColorStop(.6, 'rgba(190,225,245,.45)'); gr.addColorStop(1, 'rgba(160,210,240,0)'); xs.fillStyle = gr; xs.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 150; i++) { xs.fillStyle = `rgba(255,255,255,${.2 + Math.random() * .5})`; const a = Math.random() * TAU, r = 50 + Math.random() * 60; xs.beginPath(); xs.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 1 + Math.random() * 3, 0, TAU); xs.fill(); }
        const tE = new T.CanvasTexture(cv); if (T.sRGBEncoding) tE.encoding = T.sRGBEncoding; ctx.tira.push(tE); const mE = ctx.ilum(new T.MeshStandardMaterial({ map: tE, transparent: true, opacity: .9, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), { luz: [0, 0, .5], emi: 'diffuseColor.rgb*.5' });
        const esp = [0, 1].map(i => { const e = new T.Mesh(new T.PlaneGeometry(rc * 4.2, rc * 4.2), mE); e.rotation.x = -Math.PI / 2; e.position.set(cx, yf + .12 + i * .05, cz); g.add(e); return e; });
        vive(g, (dt, st, t) => { esp.forEach((e, i) => { const k = 1 + .08 * Math.sin(t * 3 + i * 2); e.scale.set(k, k, 1); e.rotation.z += dt * (i ? -.4 : .3); }); });
        humo(ph, new T.Vector3(cx, yf + .5, cz), 26, 4.5, [.62, .72, .8], new T.Vector3(0, 1.3, 0), 4, rc * 1.6, 1.5); ctx.farol(new T.Vector3(cx, (yb + yt) / 2, cz), 5, [.35, .6, .8], (E.pozo.a + E.pozo.b) / 2).fijo = true; }
      /* faroles en la pared, con su ménsula, y gemas cada vez más grandes al bajar */
      for (let s = E.pozo.a + 6, n = 0; s < E.pozo.b - 4; s += 13, n++) { const k = marco(s), o = pt(k, 0, 1.6, 0), d = v2.set(o.x - cx, 0, o.z - cz).normalize().clone(), h = rayo(o, d, 14); if (!h || h.d < 2.2) continue; const p = h.p.clone().addScaledVector(h.n, .45); p.y += .3;
        if (L.pon('farol', p, rnd() * 6, 1.3)) { pu.pon(p.clone().setY(p.y + .4), .65, AMBAR, null, 0, .3); ctx.farol(p.clone().setY(p.y + .3), 5, null, s); A.v(h.p.clone().setY(p.y + .75), p.clone().setY(p.y + .75), .07, 'hierro'); } }
      for (let i = 0; i < 70; i++) { const s = ra(E.pozo.a + 4, E.pozo.b), k = marco(s), o = pt(k, 0, 1.5, 0), d = v2.set(o.x - cx, 0, o.z - cz).normalize().multiplyScalar(rnd() < .7 ? 1 : -1).add(v3.set(ra(-.6, .6), ra(-.5, .9), ra(-.6, .6))).normalize().clone(), h = rayo(o, d, 30); if (!h || h.d < 2) continue; const e = lerp(.5, 2.4, (s - E.pozo.a) / (E.pozo.b - E.pozo.a)) * ra(.6, 1.2), c = Math.floor(rnd() * 4);
        if (gm.pon(h.p.clone().addScaledVector(h.n, -.08), h.n, e, c) && e > 1.7) { ctx.farol(h.p.clone().addScaledVector(h.n, 1), 4, LUZG[c], s); pu.pon(h.p.clone().addScaledVector(h.n, 1), 3.5, LUZG[c].map(v => v * .45), null, 0, .2); } }
      L.cierra(); A.cierra(); pu.cierra(); ph.cierra(); gm.cierra();
      /* murciélagos: dan vueltas a la cascada a tu altura; el que fuera a rozar la vía, se esconde */
      const NB = 34, bats = volador(g, 'murcielago', NB, [0, 0, 0]), o = new T.Object3D(), bst = Array.from({ length: NB }, () => ({}));
      vive(g, (dt, st, t) => { const kc = SN() && !st.pausa ? marco(st.s) : null; if (texA) texA.offset.y += dt * 1.6; const S = SN(), d = Math.hypot(st.pos.x - cx, st.pos.z - cz); if (S) S.pon(S.cascada, rc && st.s > E.salto.a && st.s < E.caverna.a + 40 ? cl(1.2 - d / 30, .08, .6) : 0);
        for (let i = 0; i < NB; i++) { const r = 3.6 + (i * 37 % 10) * .62, w = (.9 + (i % 5) * .22) * (i % 2 ? 1 : -1), a = t * w + i * 2.4, y = cl(st.pos.y + ((i * 53) % 17) - 8 + Math.sin(t * 1.3 + i) * 1.2, yb + 2, yt + 4); o.position.set(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r); o.rotation.set(.12 * Math.sin(t * 6 + i), -a + (w > 0 ? Math.PI : 0), (w > 0 ? -.45 : .45)); o.scale.setScalar(R.galibo(o.position, .9) ? 0 : .42 + (i % 3) * .1); o.updateMatrix(); if (o.scale.x && kc) sonaBat(bst[i], o.position, st, kc, dt); bats.setMatrixAt(i, o.matrix); } bats.instanceMatrix.needsUpdate = true; });
    }

    /* ══════════ 8 · EL MUNDO SUBTERRÁNEO: mar, cristales gigantes, bosque de setas, luciérnagas, el poblado de los topos y la criatura ══════════ */
    {
      const H = R.cav, C0 = new T.Vector3().fromArray(H.c), RH = H.r, MAR = R.mar, CAV = [0, 0, 1], g = tramo(E.pozo.a + 40, E.tunel.b), pu = Puntos(g, true), gm = Gemas(g);
      /* el mar: agua oscura y lisa que deja ver lo que nada debajo */
      const tn = ctx.tex('gruta_2'), mAgua = ctx.ilum(new T.MeshStandardMaterial({ color: K(0x0b3144), roughness: .16, metalness: .2, normalMap: tn, normalScale: new T.Vector2(.5, .5), transparent: true, opacity: .84, depthWrite: false }), { pack: 1, luz: [0, 0, .8], emi: 'vec3(.01,.07,.1)*(.7+.3*sin(vWPm.x*.5+uT*.8)*sin(vWPm.z*.43-uT*.6))' });
      const gA = new T.CircleGeometry(Math.max(RH[0], RH[2]) * 1.35, 40); gA.rotateX(-Math.PI / 2); { const u = gA.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 14, u.getY(i) * 14); } const mar = new T.Mesh(gA, mAgua); mar.position.set(C0.x, MAR, C0.z); mar.renderOrder = 2; g.add(mar);
      /* setas: pie curvo y sombrero, con el color y el brillo por pieza */
      const geoSeta = (() => { /* v52.94 · seta suave como el cartel: pie panzudo con base acampanada, sombrero redondo de borde caído, 28 lados */
        const pts = [[0, -.14], [.3, -.14], [.34, -.1], [.27, 0], [.2, .12], [.17, .3], [.16, .5], [.18, .68], [.24, .76], [.42, .73], [.58, .74], [.66, .8], [.68, .86]];
        for (let k = 1; k <= 10; k++) { const a = k / 10 * Math.PI / 2; pts.push([.68 * Math.cos(a) * .99, .86 + .36 * Math.sin(a)]); }
        const ge = new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 28), p = ge.attributes.position, co = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), cap = y > .85 ? 1 : 0, an = Math.atan2(z, x), mota = cap && Math.sin(an * 7 + y * 11) * Math.sin(an * 3 - y * 6) > .62 && r > .12 && r < .6 ? 1.45 : 1, bajo = !cap && y > .7 ? .72 : (y > .7 ? 1 : .36), v = cap ? mota : bajo; co[i * 3] = v; co[i * 3 + 1] = v; co[i * 3 + 2] = v; p.setX(i, x + .06 * Math.sin(y * 2.4)); }
        ge.setAttribute('color', new T.BufferAttribute(co, 3)); ge.computeVertexNormals(); ge.computeBoundingBox(); return ge; })();
      const mSeta = ctx.ilum(new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), { emi: 'diffuseColor.rgb*(.42+.2*sin(uT*1.3+vWPm.x*.8+vWPm.z*.6))*smoothstep(.3,.9,vColor.r)' }), setas = Insta(g, geoSeta, mSeta, CAV);
      const COLS = [0x35d6c8, 0x8a5cff, 0xff6fb0, 0x49b6ff, 0xffa53a, 0x7dff9a].map(c => K(c));
      /* estalactitas */
      const geoEst = (() => { const ge = new T.ConeGeometry(.5, 3, 7, 3), p = ge.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 + .25 * Math.sin(y * 3 + p.getZ(i) * 5))); } ge.rotateX(Math.PI); ge.translate(0, -1.5, 0); const u = ge.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * 2); ge.computeVertexNormals(); ge.computeBoundingBox(); return ge; })(), est = Insta(g, geoEst, ctx.std('gruta'), CAV);
      /* sondeo del suelo y del techo de la sala */
      const tierra = [];
      for (let i = 0; i < 520; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 1.05, x = C0.x + Math.cos(a) * RH[0] * r, z = C0.z + Math.sin(a) * RH[2] * r, h = rayo(v1.set(x, C0.y + 6, z).clone(), ABAJO, 60); if (!h) continue;
        const seco = h.p.y > MAR + .25, k = i % 5;
        if (k === 0) { const t = rayo(h.p.clone().setY(Math.max(h.p.y, MAR) + 1.5), UP, 80); if (t && t.p.y > MAR + 12) { if (rnd() < .75) est.pon(t.p.clone().setY(t.p.y + .3), new T.Quaternion().setFromAxisAngle(UP, rnd() * 6), new T.Vector3(ra(.8, 2.2), ra(.8, 3.2), ra(.8, 2.2))); else { const c = Math.floor(rnd() * 4); if (gm.pon(t.p, t.n, ra(2, 4.5), c)) pu.pon(t.p.clone().setY(t.p.y - 2), 7, LUZG[c].map(v => v * .35), null, 0, .2); } } }
        if (seco && h.n.y > .7) { tierra.push(h.p.clone()); if (k < 4) { const e = Math.pow(rnd(), 2.2) * 6 + .7; setas.pon(h.p.clone().setY(h.p.y - .1), qDe(v2.set(ra(-.12, .12), 1, ra(-.12, .12)).normalize().clone()), new T.Vector3(e * ra(.8, 1.3), e, e * ra(.8, 1.3)), COLS[Math.floor(rnd() * 6)], e > 2 ? .8 : .15); } else { gm.pon(h.p, h.n.clone().lerp(UP, .5).normalize(), ra(1, 3.2)); } }
        else if (k === 1 || k === 3) { const prof = MAR - h.p.y; if (prof < 9) { const c = Math.floor(rnd() * 4), e = Math.max(3.5, prof * 1.25 + ra(2.5, 7)); if (gm.pon(h.p, v2.set(ra(-.25, .25), 1, ra(-.25, .25)).normalize().clone(), e, c) && e > 6) { const lp = h.p.clone().setY(MAR + 2.5); ctx.farol(lp, 14, LUZG[c]); pu.pon(lp, 9, LUZG[c].map(v => v * .3), null, 0, .15); } } } }
      /* cristales en las paredes, a la vista desde la vía */
      for (let s = E.caverna.a + 6; s < E.caverna.b - 4; s += 7) { const k = marco(s), sg = rnd() < .5 ? -1 : 1, d = k.l.clone().multiplyScalar(sg).addScaledVector(UP, ra(-.5, .8)).addScaledVector(k.f, ra(-.4, .4)).normalize(), h = rayo(pt(k, 0, 1.5, 0), d, 45); if (!h || h.d < 3) continue; const c = Math.floor(rnd() * 4), e = cl(h.d * .22, 1.2, 6);
        if (gm.pon(h.p, h.n, e, c) && e > 3.5) { ctx.farol(h.p.clone().addScaledVector(h.n, e * .5), 9, LUZG[c], s); pu.pon(h.p.clone().addScaledVector(h.n, e * .6), e * 1.6, LUZG[c].map(v => v * .3), null, 0, .15); } }
      /* luciérnagas por toda la sala */
      for (let i = 0; i < 380; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * .95; v1.set(C0.x + Math.cos(a) * RH[0] * r, MAR + ra(.6, 26), C0.z + Math.sin(a) * RH[2] * r); if (!libre(v1, .6)) continue; pu.pon(v1, ra(.22, .5), elige([[.5, 1, .6], [.4, .9, 1], [1, .9, .5]]), v3.set(ra(-.25, .25), ra(-.1, .2), ra(-.25, .25)), ra(5, 11), 0); }
      /* el poblado de los topos: casas-seta con la ventana encendida, en la orilla que quede más cerca de la vía y a su derecha */
      { let mejor = null; tierra.forEach(p => { const s = ctx.sDe(p); if (s < E.caverna.a + 30 || s > E.caverna.b - 30) return; const k = marco(s), d = v2.subVectors(p, k.p), lat = d.dot(k.l), dist = d.length(), nota = dist + (lat < 0 ? 14 : 0) + Math.abs(p.y - MAR - 2) * 2; if (dist > 7 && (!mejor || nota < mejor.nota)) mejor = { p, s, nota, k }; });
        if (mejor) { const c0 = mejor.p, gp = tramo(mejor.s - 110, mejor.s + 50), A = obra(gp, CAV), casas = Insta(gp, geoSeta, mSeta, CAV), pv = Puntos(gp, true), sitios = tierra.filter(p => p.distanceTo(c0) < 13 && Math.abs(p.y - c0.y) < 3).slice(0, 7); ESC.poblado = { s: mejor.s, n: sitios.length };
          const mPared = mat('tierra', CAV, { color: K(0xd8c6a4) }), geoP = new T.CylinderGeometry(1.05, 1.2, 1.5, 14), paredes = Insta(gp, geoP, ctx.std('tierra', { color: K(0xd8c6a4) }), CAV);
          sitios.forEach((p, i) => { const e = ra(.9, 1.35), hacia = v2.subVectors(mejor.k.p, p).setY(0).normalize().clone(), q = new T.Quaternion().setFromAxisAngle(UP, Math.atan2(hacia.x, hacia.z));
            if (!paredes.pon(p.clone().setY(p.y + .7 * e), q, e)) return; casas.pon(p.clone().setY(p.y - .9 * e), q, new T.Vector3(2.7 * e, 2.3 * e, 2.7 * e), COLS[(i * 2 + 2) % 6]);
            const v = p.clone().addScaledVector(hacia, 1.17 * e).setY(p.y + .95 * e); pv.pon(v, .9 * e, [1, .75, .35], null, 0, .25); pv.pon(v.clone().addScaledVector(new T.Vector3(-hacia.z, 0, hacia.x), .55 * e).setY(v.y - .25 * e), .5 * e, [1, .8, .4], null, 0, .25); ctx.farol(v.clone().addScaledVector(hacia, .8), 5, [1, .7, .35], mejor.s);
            if (i < 4) { const tp = topo({ lz: CAV, esc: 1.3, modo: i % 2 ? 'saluda' : 'salta' }); tp.position.copy(p).addScaledVector(hacia, 2.3 * e).addScaledVector(new T.Vector3(-hacia.z, 0, hacia.x), ra(-1, 1)); const y = suelo(tp.position.clone().setY(tp.position.y + 3), 8); if (y !== null) tp.position.y = y; tp.rotation.y = Math.atan2(hacia.x, hacia.z); if (libre(tp.position.clone().setY(tp.position.y + .8), 1)) gp.add(tp); } });
          /* la plaza: una hoguera, topos bailando alrededor y farolas */
          { const pl = sitios.reduce((a, p) => a.add(p), new T.Vector3()).multiplyScalar(1 / Math.max(1, sitios.length)), hacia = v2.subVectors(mejor.k.p, pl).setY(0).normalize().clone(); pl.addScaledVector(hacia, 3.5); const y = suelo(pl.clone().setY(pl.y + 4), 12); if (y !== null && y > MAR + .2) { pl.y = y; const Lp = Lote(gp); Lp.pon('hoguera', pl.clone().setY(y + .1), 0, 1.2, CAV); llama(pv, pl.clone().setY(y + .3), 1.7, 14, mejor.s);
              for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, p = pl.clone().add(v3.set(Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4)), yy = suelo(p.clone().setY(p.y + 3), 8); if (yy === null || yy < MAR + .1) continue; p.y = yy; const tp = topo({ lz: CAV, esc: 1.25, modo: i % 3 ? 'salta' : 'saluda' }); tp.position.copy(p); tp.rotation.y = Math.atan2(pl.x - p.x, pl.z - p.z); if (libre(p.clone().setY(p.y + .8), 1)) gp.add(tp); }
              for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .5, p = pl.clone().add(v3.set(Math.cos(a) * 5.5, 0, Math.sin(a) * 5.5)), yy = suelo(p.clone().setY(p.y + 4), 10); if (yy === null || yy < MAR + .1) continue; p.y = yy; if (A.v(p, p.clone().setY(yy + 2.4), .12) && Lp.pon('farol', p.clone().setY(yy + 2.4), 0, 1.4, CAV)) { pv.pon(p.clone().setY(yy + 2.85), 1.1, AMBAR, null, 0, .3); } } Lp.cierra(); } }
          paredes.cierra(); casas.cierra(); A.cierra(); pv.cierra(); } }
      /* una barca con un topo pescador y su farol */
      const barca = new T.Group(); { const ks = marco(E.caverna.a + 105), bp = pt(ks, 9, 0, -6).setY(MAR + .12); if (libre(bp, 3)) { const a = ctx.hazAcum(); a.caja(1.1, .1, 2.6, 0, 0, 0); a.caja(.08, .4, 2.6, -.55, .2, 0, 0, 0, .25); a.caja(.08, .4, 2.6, .55, .2, 0, 0, 0, -.25); a.caja(1.0, .4, .08, 0, .2, 1.3, .3); a.caja(1.0, .4, .08, 0, .2, -1.3, -.3); a.caja(1.0, .06, .3, 0, .28, .3); barca.add(a.malla(mat('tabla', CAV)));
          const tp = topo({ lz: CAV, esc: 1.2, modo: 'saluda', casco: 0xf2c230 }); tp.position.set(0, .3, .3); barca.add(tp); const f = suelto('farol', CAV); f.position.set(0, .1, -1.0); barca.add(f); const ca = new T.Mesh(new T.CylinderGeometry(.012, .012, 2.6, 5), mat('viga', CAV)); ca.position.set(.35, .9, 1.2); ca.rotation.x = .9; barca.add(ca);
          barca.position.copy(bp); barca.rotation.y = giroY(ks, 1.2); g.add(barca); pu.pon(bp.clone().setY(bp.y + .5).addScaledVector(v2.set(Math.sin(barca.rotation.y), 0, Math.cos(barca.rotation.y)), -1.0), .7, AMBAR, null, 0, .3); ctx.farol(bp.clone().setY(bp.y + 1), 6, null, E.caverna.a + 105); } }
      /* v52.7 · LA CRIATURA: un dragón marino de luz (caballito de mar abisal) con malla suave (76 anillos × 20 lados), piel con puntitos luminosos y manchas, cresta de filamentos con la punta encendida, ojos y aletas de hilo.
         Asoma desde el lado IZQUIERDO, de cara a la vagoneta, y se mece mientras pasas. */
      const semC = sem; const NS = 76, NR = 20, NC = NR + 1, nv = NS * NC, pC = new Float32Array(nv * 3), nC = new Float32Array(nv * 3), uvC = new Float32Array(nv * 2), iC = [], SCc = 4.2;
      for (let j = 0; j < NS; j++) for (let q = 0; q < NC; q++) { uvC[(j * NC + q) * 2] = j / (NS - 1) * 3; uvC[(j * NC + q) * 2 + 1] = q / NR; }
      for (let j = 0; j < NS - 1; j++) for (let q = 0; q < NR; q++) { const a = j * NC + q, b = a + 1, c = a + NC, d = c + 1; iC.push(a, c, b, b, c, d); }
      const geoS = new T.BufferGeometry(); geoS.setAttribute('position', new T.BufferAttribute(pC, 3)); geoS.setAttribute('normal', new T.BufferAttribute(nC, 3)); geoS.setAttribute('uv', new T.BufferAttribute(uvC, 2)); geoS.setIndex(iC);
      /* piel: azul profundo en el lomo, celeste en el vientre, puntitos luminosos, manchas rosadas y motas naranjas */
      const pielT = (() => { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0c2380'); gr.addColorStop(.25, '#1a52c8'); gr.addColorStop(.5, '#4fa6ee'); gr.addColorStop(.75, '#1a52c8'); gr.addColorStop(1, '#0c2380'); x.fillStyle = gr; x.fillRect(0, 0, 1024, 256);
        for (let i = 0; i < 18; i++) { const px = rnd() * 1024, py = 70 + rnd() * 120, r = 16 + rnd() * 26, g2 = x.createRadialGradient(px, py, 0, px, py, r); g2.addColorStop(0, 'rgba(255,170,120,.55)'); g2.addColorStop(1, 'rgba(255,170,120,0)'); x.fillStyle = g2; x.fillRect(px - r, py - r, r * 2, r * 2); }
        for (let i = 0; i < 1500; i++) { const px = rnd() * 1024, py = rnd() * 256, r = .9 + rnd() * 2.4; x.fillStyle = rnd() < .8 ? 'rgba(215,250,255,' + (.5 + rnd() * .5) + ')' : 'rgba(255,150,70,.95)'; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
        for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(10,30,90,.18)'; x.lineWidth = 3; const px = i * 25.6; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, 256); x.stroke(); }
        const tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding; tx.anisotropy = 4; ctx.tira.push(tx); return tx; })();
      const mS = ctx.ilum(new T.MeshStandardMaterial({ map: pielT, roughness: .38, metalness: .05, side: T.DoubleSide }), { luz: CAV, emi: 'diffuseColor.rgb*(.82+.25*sin(uT*2.2+vWPm.y*1.1+vWPm.x*.4))+vec3(.1,.4,1.)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.5)*.55' });
      const cri = new T.Mesh(geoS, mS); cri.frustumCulled = false; cri.renderOrder = 1; g.add(cri);
      /* el eje del cuerpo: curva en S de caballito de mar (a = hacia donde mira, h = altura) */
      const eje = new T.CatmullRomCurve3([[2.1, 5.25], [1.4, 5.15], [.7, 4.97], [.2, 4.55], [0, 3.9], [-.2, 3.0], [-.3, 2.2], [-.15, 1.4], [.2, .7], [.6, .1], [.95, -.6], [1.05, -1.4], [.8, -2.1], [.4, -2.3], [.15, -2.0]].map(([a, h]) => new T.Vector3(a, h, 0)), false, 'centripetal');
      const eP = [], rad = u => (u < .06 ? lerp(.07, .12, u / .06) : u < .12 ? lerp(.12, .42, ss(.06, .12, u)) : u < .22 ? lerp(.42, .3, ss(.12, .22, u)) : u < .42 ? lerp(.3, .82, ss(.22, .42, u)) : u < .6 ? lerp(.82, .62, ss(.42, .6, u)) : lerp(.62, .05, Math.pow(ss(.6, 1, u), .8))) * (1 + (u > .2 ? .045 * Math.sin(u * 150) : 0));
      for (let j = 0; j < NS; j++) eP.push(eje.getPointAt(j / (NS - 1)));
      const cP = eP.map(() => new T.Vector3()), cT = new T.Vector3(), cS = new T.Vector3(), cU = new T.Vector3(), cS0 = new T.Vector3(), cF = new T.Vector3(), cA = new T.Vector3(), cRam = new T.Vector3();
      /* filamentos: cintas finas que parten del cuerpo, con la punta brillante (cresta de la cabeza, lomo y cola) */
      const FIL = []; for (let i = 0; i < 16; i++) FIL.push({ u: .06 + i * .0045, ang: 1.57 + (i % 2 ? 1 : -1) * (.2 + (i >> 1) * .11), len: ra(2.1, 3.6), w: .05, ph: rnd() * 6, col: 1.1 });
      for (let u = .14; u < .78; u += .02) { const sg = FIL.length % 2 ? 1 : -1; FIL.push({ u, ang: 1.57 + sg * (.2 + rnd() * .5), len: ra(.9, 1.9) * (1 - Math.abs(u - .4) * .5), w: .04, ph: rnd() * 6, col: .85 }); }
      for (let u = .7; u < .98; u += .05) FIL.push({ u, ang: 1.57 + ra(-.9, .9), len: ra(.6, 1.2), w: .026, ph: rnd() * 6, col: .4 });
      const NP = 8, NF = FIL.length, fP = new Float32Array(NF * NP * 2 * 3), fC = new Float32Array(NF * NP * 2 * 3), fI = [];
      FIL.forEach((f, i) => { for (let p2 = 0; p2 < NP; p2++) { const w = p2 / (NP - 1), c = new T.Color().setRGB(.15 + .85 * w * w * f.col, .75 - .25 * w, 1 - .85 * w * f.col); for (let e = 0; e < 2; e++) fC.set([c.r * (1.2 - .5 * w), c.g * (1.2 - .5 * w), c.b * (1.2 - .5 * w)], ((i * NP + p2) * 2 + e) * 3); if (p2 < NP - 1) { const a = (i * NP + p2) * 2; fI.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } });
      const geoF = new T.BufferGeometry(); geoF.setAttribute('position', new T.BufferAttribute(fP, 3)); geoF.setAttribute('color', new T.BufferAttribute(fC, 3)); geoF.setIndex(fI);
      const mF = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false, fog: false }); ctx.mats.push(mF);
      const fil = new T.Mesh(geoF, mF); fil.frustumCulled = false; fil.renderOrder = 3; g.add(fil);
      const brillos = FIL.map(() => { const s2 = new T.Sprite(new T.SpriteMaterial({ map: texB, color: 0xff7a2a, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: .95 })); s2.scale.setScalar(.7); s2.frustumCulled = false; g.add(s2); ctx.mats.push(s2.material); return s2; });
      /* ojos: dorados con pupila */
      const ojos = [0, 1].map(() => { const o = new T.Group(), m1 = new T.Mesh(new T.SphereGeometry(.15 * SCc, 14, 10), new T.MeshBasicMaterial({ color: 0xffc23a, fog: false })), m2 = new T.Mesh(new T.SphereGeometry(.08 * SCc, 10, 8), new T.MeshBasicMaterial({ color: 0x120a02, fog: false })); m2.position.z = .1 * SCc; o.add(m1, m2); o.frustumCulled = false; g.add(o); return o; });
      const luzC = ctx.farol(C0.clone().setY(MAR + 1), 10, [.3, .8, 1], (E.caverna.a + E.caverna.b) / 2); luzC.fijo = true; sem = semC;
      setas.cierra(); est.cierra(); gm.cierra(); pu.cierra();
      /* v52.52 · el monstruo hace DOS apariciones: en la primera curva a la izquierda sube desde el fondo, asoma la cabeza y avanza hacia ti; en la primera curva a la derecha cruza POR DEBAJO de la vía y sale por el otro lado */
      let sL = E.caverna.a + 90, sR = E.caverna.a + 200; { let hL = 0, hR = 0; for (let s0 = E.caverna.a + 40; s0 < E.caverna.b - 60; s0 += 5) { const i = ctx.idx(s0), j = ctx.idx(s0 + 30), d_ = R.F[j].dot(R.L[i]); if (!hL && d_ < -.12) { sL = s0 + 24; hL = 1; } else if (hL && !hR && s0 > sL + 90 && d_ > .12) { sR = s0 + 24; hR = 1; } } if (sR < sL + 100) sR = sL + 100; sR = Math.min(sR, E.caverna.b - 45); console.info('madmine · monstruo en s =', sL | 0, sR | 0); }
      const texR = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 40, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.75, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const tx = new T.CanvasTexture(c); ctx.tira.push(tx); return tx; })();
      const ondas = [8, 8, 8, 22, 38].map((j, k) => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: texR, color: 0xbfeaff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.frustumCulled = false; m.renderOrder = 4; g.add(m); ctx.mats.push(m.material); return { m, j, k }; });
      const gotas = []; for (let i = 0; i < 22; i++) { const e = new T.Sprite(new T.SpriteMaterial({ map: texB, color: 0xdff6ff, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); e.visible = false; e.frustumCulled = false; g.add(e); ctx.mats.push(e.material); gotas.push({ e, v: new T.Vector3(), t: 9 }); } let emAnt = 0;
      const mons = [cri, fil, ...brillos, ...ojos], FP = (s_, lat) => { const fi = cl(s_ / R.paso, 0, R.P.length - 2), k0 = Math.floor(fi), kf = fi - k0; return { x: lerp(R.P[k0].x, R.P[k0 + 1].x, kf) + R.L[k0].x * lat, z: lerp(R.P[k0].z, R.P[k0 + 1].z, kf) + R.L[k0].z * lat, k0 }; };
      vive(g, (dt, st, t) => { if (mAgua.normalMap) mAgua.normalMap.offset.x = t * .01; const seg2 = st.s > (sL + sR) / 2, sc0 = seg2 ? sR : sL, pD = sc0 - st.s, ea = ss(0, 1, cl(pD / 100, 0, 1)), sm = sc0 + 52 * ea;
        const lat = seg2 ? lerp(7.5, -10, ss(0, 1, cl(pD / 70, 0, 1))) : -(6 + 6 * ea), fp = FP(sm, lat), km = fp.k0, ax = fp.x, az = fp.z;
        let em = ss(0, 1, cl(1 - (pD - 40) / 55, 0, 1)) * (1 - ss(0, 1, cl((-pD - 45) / 30, 0, 1))); if (seg2) em *= ss(0, 1, cl(Math.abs(lat) / 4.5, 0, 1));
        const vis = em > .02; mons.forEach(o => { o.visible = vis; }); if (!vis) { ondas.forEach(o => { o.m.visible = false; }); emAnt = em; luzC.k = 0; barca.position.y = MAR + .12 + .05 * Math.sin(t * 1.3); barca.rotation.z = .04 * Math.sin(t * 1.1); return; }
        luzC.k = 10 * em;
        cF.set(st.pos.x - ax, 0, st.pos.z - az).normalize().multiplyScalar(.5 + .5 * ea).addScaledVector(R.F[km], .85 * (1 - ea) + .2); if (seg2) cF.addScaledVector(R.L[km], .9 * (pD > 30 ? 1 : -.2) * Math.sin(Math.min(1, Math.abs(lat) / 6) * 1.5)); cF.y = 0; cF.normalize(); cS0.crossVectors(UP, cF); const SC = SCc, hund = -(5.25 * SC - 4.8) - (1 - em) * 4.5 * SC + .3 * Math.sin(t * .8);   /* sumergido: solo asoma la cabeza (≈2 m sobre el agua) */
        for (let j = 0; j < NS; j++) { const e = eP[j], u = j / (NS - 1), mec = Math.sin(t * 1.1 - u * 5), lado = .55 * Math.sin(t * .9 - u * 6.5) * (.25 + u) + .25 * mec * u, ad = (u > .3 ? .12 * mec : 0) + .12 * Math.sin(t * .7);
          cP[j].set(ax, MAR - .2 * SC + hund + .1 * Math.sin(t * 1.3), az).addScaledVector(cF, (e.x + ad) * SC).addScaledVector(cS0, lado * SC).addScaledVector(UP, e.y * SC); }
        for (let j = 0; j < NS; j++) { const u = j / (NS - 1), p = cP[j]; cT.subVectors(cP[Math.min(NS - 1, j + 1)], cP[Math.max(0, j - 1)]).normalize(); cU.crossVectors(cT, cS0).normalize(); cS.crossVectors(cU, cT).normalize(); const r = rad(u) * SC;
          for (let q = 0; q < NC; q++) { const f = q / NR * TAU, c = Math.cos(f), sn = Math.sin(f), k = (j * NC + q) * 3, nx = cS.x * c + cU.x * sn, ny = cS.y * c + cU.y * sn, nz = cS.z * c + cU.z * sn; pC[k] = p.x + nx * r * .88; pC[k + 1] = p.y + ny * r * (sn < 0 ? .95 : 1.02); pC[k + 2] = p.z + nz * r * .88; nC[k] = nx; nC[k + 1] = ny; nC[k + 2] = nz; } }
        geoS.attributes.position.needsUpdate = true; geoS.attributes.normal.needsUpdate = true;
        /* ondas en el agua alrededor de la cabeza y de la estela, y salpicadura al asomar */
        ondas.forEach(o => { const ph = (t * .42 + o.k / 3) % 1, p = cP[o.j]; o.m.visible = true; o.m.position.set(p.x, MAR + .05, p.z); const sc2 = (o.k < 3 ? .8 + ph * SC * 2.6 : 1 + ph * SC * 1.4); o.m.scale.setScalar(sc2); o.m.material.opacity = (1 - ph) * (o.k < 3 ? .5 : .25) * em; });
        if (emAnt < .2 && em >= .2) { const p = cP[8]; gotas.forEach(q => { q.t = 0; q.e.position.set(p.x, MAR, p.z); q.v.set((Math.random() - .5) * 5, 3 + Math.random() * 4, (Math.random() - .5) * 5); }); } emAnt = em;
        gotas.forEach(q => { if (q.t > 1.1) { q.e.visible = false; return; } q.t += dt; q.v.y -= 9 * dt; q.e.position.addScaledVector(q.v, dt); q.e.visible = q.e.position.y > MAR - .1; q.e.scale.setScalar(.22 * (1 - q.t / 1.2)); q.e.material.opacity = 1 - q.t / 1.1; });
        /* filamentos y brillos de las puntas */
        FIL.forEach((f, i) => { const jf = f.u * (NS - 1), j0 = Math.min(NS - 2, Math.floor(jf)), fr = jf - j0, p = cA.lerpVectors(cP[j0], cP[j0 + 1], fr); cT.subVectors(cP[Math.min(NS - 1, j0 + 2)], cP[Math.max(0, j0 - 1)]).normalize(); cU.crossVectors(cT, cS0).normalize(); cS.crossVectors(cU, cT).normalize();
          const rr = rad(f.u) * SC, nx = cS.x * Math.cos(f.ang) + cU.x * Math.sin(f.ang), ny = cS.y * Math.cos(f.ang) + cU.y * Math.sin(f.ang), nz = cS.z * Math.cos(f.ang) + cU.z * Math.sin(f.ang), bx0 = p.x + nx * rr * .9, by0 = p.y + ny * rr * .9, bz0 = p.z + nz * rr * .9;
          for (let p2 = 0; p2 < NP; p2++) { const w = p2 / (NP - 1), L2 = f.len * SC, o = L2 * w, ond = Math.sin(t * 3 - w * 5 + f.ph) * L2 * .1 * w, cx = bx0 + (nx + cT.x * .8) * o + cS.x * ond, cy = by0 + (ny + cT.y * .8) * o - .05 * L2 * w * w + cS.y * ond, cz = bz0 + (nz + cT.z * .8) * o + cS.z * ond, wd = f.w * SC * (1 - .7 * w), k = ((i * NP + p2) * 2) * 3;
            fP[k] = cx - cS0.x * wd; fP[k + 1] = cy; fP[k + 2] = cz - cS0.z * wd; fP[k + 3] = cx + cS0.x * wd; fP[k + 4] = cy; fP[k + 5] = cz + cS0.z * wd; if (p2 === NP - 1) brillos[i].position.set(cx, cy, cz); } });
        geoF.attributes.position.needsUpdate = true;
        /* ojos a los lados de la cabeza */
        { const j = 7, p = cP[j]; cT.subVectors(cP[j + 1], cP[j - 1]).normalize(); cU.crossVectors(cT, cS0).normalize(); cS.crossVectors(cU, cT).normalize(); const r = rad(j / (NS - 1)) * SC;
          ojos.forEach((o, i) => { const sg = i ? 1 : -1; o.position.set(p.x + cS.x * sg * r * .8 + cU.x * r * .3, p.y + cS.y * sg * r * .8 + cU.y * r * .3, p.z + cS.z * sg * r * .8 + cU.z * r * .3); o.lookAt(cRam.copy(o.position).addScaledVector(cS, sg).addScaledVector(cF, .8)); }); luzC.p.set(cP[NS >> 2].x, MAR + 1.4, cP[NS >> 2].z); }
        luzC.s = st.s; barca.position.y = MAR + .12 + .05 * Math.sin(t * 1.3); barca.rotation.z = .04 * Math.sin(t * 1.1); });
    }
    /* ══════════ 9 · LA SALA DE MÁQUINAS Y EL ASCENSOR DE LA MINA ══════════ */
    {
      const S0 = E.ascensor.a, S1 = E.ascensor.b, AS = R.asc, k = marco(S0), M4 = k.m, NEG = [0, 0, 0], g = tramo(S0 - 75, S0 + 26), A = obra(g, NEG), L = Lote(g), pu = Puntos(g, true), ph = Puntos(g, false), gm = Gemas(g);
      const fy = (x, z) => { const p = pt(k, x, 2.5, z), y = suelo(p, 12); return y === null ? -1.9 : y - k.p.y; }, wR = rayo(pt(k, 0, 1.5, -2), k.l.clone(), 14), wL = rayo(pt(k, 0, 1.5, -2), k.l.clone().negate(), 14), wF = rayo(pt(k, 0, 1.5, 0), k.f.clone(), 14), dR = wR ? wR.d : 7, dL = wL ? wL.d : 7, dF = wF ? wF.d : 5;
      /* v52.86 · el terreno tiene un hueco a la derecha de la vía, 5-7 m por delante del arranque de la sala (se veía negro: Josep ya lo había señalado, MM-R48): una losa de roca de 5 × 4 m justo bajo el suelo lo tapa */
      { const ys = [[2.6, -4.2], [2.6, -8.4], [7.6, -4.2], [7.6, -8.4], [3, -3.6], [7, -3.6]].map(([x, z]) => suelo(pt(k, x, 2.5, z), 12)).filter(y => y !== null);
        if (ys.length) { const y = Math.min(...ys) - .05, c = [[3.0, -4.7], [7.4, -4.7], [7.4, -8.6], [3.0, -8.6]].map(([x, z]) => pt(k, x, 0, z).setY(y)), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(c.flatMap(v => [v.x, v.y, v.z]), 3)); geo.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 2, 2, 0, 2], 2)); geo.setIndex([0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]); ctx.geos.push(geo); const lo = new T.Mesh(geo, mat('roca', NEG, { doble: 1 })); lo.frustumCulled = false; g.add(lo); } }
      /* la máquina de vapor, a la derecha y un poco por delante: caldera, chimenea, volante y tambor del cable */
      const xm = cl(dR - 2.6, 3.4, 5.2), zm = -Math.min(2.2, dF - 2.5), y0 = fy(xm, zm), volante = new T.Group(), biela = new T.Group();
      { const ml = new T.Matrix4(), cil = (r, l, x, y, z, eje, ac, seg) => { const c = new T.CylinderGeometry(r, r, l, seg || 18); if (eje === 'z') c.rotateX(Math.PI / 2); else if (eje === 'x') c.rotateZ(Math.PI / 2); const u = c.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * r * 5, u.getY(i) * l * .6); ac.geo(c, ml.copy(M4).multiply(new T.Matrix4().makeTranslation(x, y, z))); c.dispose(); };
        A.tabla.caja(3.4, .3, 4.6, xm + .6, y0 + .15, zm, 0, 0, 0, 1, M4); cil(.85, 3.4, xm + 1.1, y0 + 1.55, zm, 'z', A.chapa); [-1.2, 1.2].forEach(z => A.viga.caja(1.6, .7, .3, xm + 1.1, y0 + .6, zm + z, 0, 0, 0, 1, M4)); cil(.24, 5.5, xm + 1.1, y0 + 4.9, zm - 1.1, 'y', A.hierro, 10); cil(.3, .5, xm + 1.1, y0 + 2.5, zm + .9, 'y', A.laton, 12); cil(.05, .5, xm + 1.1, y0 + 2.9, zm + .9, 'y', A.laton, 8);
        [0, 1, 2].forEach(i => { const a = new T.TorusGeometry(.87, .035, 6, 22); A.hierro.geo(a, ml.copy(M4).multiply(new T.Matrix4().makeTranslation(xm + 1.1, y0 + 1.55, zm - 1.3 + i * 1.3))); });
        /* la puerta del hogar, encendida */
        pu.pon(pt(k, xm + 1.1, y0 + 1.25, zm + 1.75), 1.5, FUEGO, null, 0, .5); pu.pon(pt(k, xm + 1.1, y0 + 1.25, zm + 1.75), .7, [1, .85, .5], null, 0, .5); ctx.farol(pt(k, xm + .9, y0 + 1.4, zm + 2.3), 9, [1, .5, .2], S0);
        /* volante de inercia (eje hacia la vía) y tambor */
        const R0 = ctx.hazAcum(); { const a = new T.TorusGeometry(1.45, .11, 8, 32); a.rotateY(Math.PI / 2); R0.geo(a); const b = new T.TorusGeometry(.2, .1, 6, 12); b.rotateY(Math.PI / 2); R0.geo(b); for (let i = 0; i < 6; i++) { const mm = new T.Matrix4().makeRotationX(i / 6 * TAU); R0.caja(.07, 1.4, .1, 0, .72, 0, 0, 0, 0, 1, mm); } R0.caja(.12, .16, .16, .1, 1.0, 0); }
        volante.add(R0.malla(HIERRO(NEG))); cuelga(g, volante, k, xm - .55, y0 + 1.95, zm - .2); cil(.07, 1.9, xm + .2, y0 + 1.95, zm - .2, 'x', A.hierro, 8); [-.2].forEach(() => { A.viga.caja(.3, 1.9, .3, xm - .25, y0 + .95, zm - .2, 0, 0, 0, 1, M4); });
        cil(.5, .9, xm + .2, y0 + 1.95, zm - .2, 'x', A.tabla, 14);
        const bg = new T.Mesh(new T.BoxGeometry(.07, .07, 2.2), HIERRO(NEG)); bg.position.z = 1.1; biela.add(bg); cuelga(g, biela, k, xm - .68, y0 + 1.95, zm - .2);
        /* manómetro y tuberías de latón */
        cil(.16, .06, xm + .2, y0 + 2.3, zm + 1.2, 'x', A.laton, 14); A.laton.tubo(pt(k, xm + .3, y0 + 2.3, zm + 1.2), pt(k, xm + 1.1, y0 + 2.3, zm + 1.2), .03, 6); A.laton.tubo(pt(k, xm + 1.1, y0 + 2.4, zm - .4), pt(k, xm + .3, y0 + 2.4, zm - .4), .04, 6); A.laton.tubo(pt(k, xm + .3, y0 + 2.4, zm - .4), pt(k, xm + .3, y0 + 2.0, zm - .4), .04, 6);
        humo(ph, pt(k, xm + 1.1, y0 + 3.0, zm + .9), 8, .9, [.85, .88, .9], new T.Vector3(0, 2.2, 0), 1.6, .12, 2.4); humo(ph, pt(k, xm - .3, y0 + .5, zm + 1.0), 6, 1.1, [.8, .82, .85], k.l.clone().multiplyScalar(-1.2).setY(.5), 1.8, .15, 2.2); }
      /* el maquinista en su palanca, y dos topos más que jalean desde las cajas */
      const xp = Math.max(1.9, xm - 2.1), cT = tarima(A, k, xp - .1, xp + 1.3, zm - .6, zm + 1.4), maq = topo({ lz: NEG, casco: 0x3a78c9, panuelo: 0xd8452e, esc: 1.5, modo: 'palanca' }), palanca = new T.Group();
      if (cT) { maq.position.copy(pt(k, xp + .75, .04, zm + .7)); maq.rotation.y = giroY(k, .55); g.add(maq); const st0 = new T.Mesh(new T.BoxGeometry(.2, .5, .3), HIERRO(NEG)); st0.position.copy(pt(k, xp + .35, .29, zm - .15)); st0.rotation.y = giroY(k); g.add(st0); const pl = new T.Mesh(new T.CylinderGeometry(.025, .025, 1.1, 8), HIERRO(NEG)); pl.position.y = .55; const pm = new T.Mesh(new T.SphereGeometry(.07, 10, 8), mat(null, NEG, { color: K(0xd8452e), rug: .5 })); pm.position.y = 1.1; palanca.add(pl, pm); cuelga(g, palanca, k, xp + .35, .45, zm - .15); }
      const jalean = [[-1, -2.2], [-1, .8]].map(([sg, z]) => { const x = sg * cl((sg > 0 ? dR : dL) - 2.4, 2.2, 4.2), y = fy(x, z); L.pon('cajon', pt(k, x, y, z), giroY(k, .3), 1.5, NEG); L.pon('cajon', pt(k, x - sg * 1.1, y, z + .4), giroY(k, 1.2), 1.2, NEG); L.pon('barril', pt(k, x + sg * 1.0, y, z - .5), 0, 1.1, NEG); gm.pon(pt(k, x - sg * 1.1, y + .55, z + .4), UP, .8);
        const tp = topo({ lz: NEG, esc: 1.4, modo: 'saluda' }); tp.position.copy(pt(k, x, y + .7, z)); tp.rotation.y = giroY(k, sg * 1.1 + .0); if (libre(tp.position.clone().setY(tp.position.y + .8), 1)) g.add(tp); return tp; });
      /* faroles de la sala y del túnel de entrada */
      [[dR - .5, 3], [-(dL - .5), -1], [dR - .5, -4], [-(dL - .5), 5]].forEach(([x, z]) => { const h = rayo(pt(k, 0, 2.6, z), k.l.clone().multiplyScalar(Math.sign(x)), 14); if (!h) return; const p = h.p.clone().addScaledVector(h.n, .4); if (L.pon('farol', p, 0, 1.4, NEG)) { pu.pon(p.clone().setY(p.y + .45), .8, AMBAR, null, 0, .3); ctx.farol(p.clone().setY(p.y + .3), 7, null, S0); } });
      for (let s = E.tunel.a + 4; s < S0 - 9; s += 9) { const kk = marco(s), sg = Math.round(s) % 2 ? 1 : -1, h = rayo(pt(kk, 0, 2.3, 0), kk.l.clone().multiplyScalar(sg), 9); if (!h || h.d < 1.9) continue; const p = h.p.clone().addScaledVector(h.n, .35); if (L.pon('farol', p, 0, 1.2, NEG)) { pu.pon(p.clone().setY(p.y + .38), .6, AMBAR, null, 0, .3); ctx.farol(p.clone().setY(p.y + .3), 5, null, s); } }
      /* v52.5 · el suelo de la sala a la derecha de la vía quedaba a oscuras (la luz de los faroles no llega y la cocida de la roca allí es casi nula): dos luces cálidas de relleno sobre él, a la altura del pecho, fuera del gálibo */
      [3.2, -1.4].forEach(z => { const x = Math.min(dR - 1.3, 3.6), p = pt(k, x, 1.0, z); if (libre(p, .3)) ctx.farol(p, 6.5, [1, .72, .45], S0 - 2 + z); });
      L.cierra(); A.cierra(); pu.cierra(); ph.cierra(); gm.cierra();

      /* la jaula: sube con la vagoneta. Plataforma con su tramo de vía, cuatro montantes, techo de rejilla, farol y cable */
      const jaula = new T.Group(), gj = tramo(S0 - 75, S1 + 60); gj.add(jaula); jaula.position.set(AS.x, AS.y0, AS.z); jaula.rotation.y = giroY(k);
      { const a = ctx.hazAcum(), h = ctx.hazAcum(); a.caja(2.9, .1, 3.6, 0, -.37, 0); [-1, 1].forEach(sx => { [-1, 1].forEach(sz => a.caja(.14, 3.5, .14, sx * 1.42, 1.35, sz * 1.78)); a.caja(.12, .12, 3.6, sx * 1.42, 3.08, 0); a.caja(.1, .1, 3.5, sx * 1.42, .9, 0); { const X_ = sx * 1.42, Z_ = 1.78, Y0_ = .9, Y1_ = 3.08, V_ = (y, z) => new T.Vector3(X_, y, z);       /* v52.5 · las aspas llegan al eje de los montantes (y de los travesaños) y se atornillan con placas */
          h.viga(V_(Y0_, -Z_), V_(Y1_, Z_), .06, .05); h.viga(V_(Y0_, Z_), V_(Y1_, -Z_), .06, .05);
          [[Y0_, -Z_], [Y0_, Z_], [Y1_, -Z_], [Y1_, Z_]].forEach(([y, z]) => { const ys = y < 2 ? 1 : -1, zs = z < 0 ? 1 : -1; h.caja(.05, .3, .3, X_, y + ys * .12, z + zs * .12, 0, 0, 0); [[.06, .06], [.2, .2]].forEach(([a, b]) => h.caja(.07, .05, .05, X_, y + ys * a, z + zs * b)); });
          h.caja(.05, .3, .3, X_, (Y0_ + Y1_) / 2, 0, .9, 0, 0); h.caja(.07, .06, .06, X_, (Y0_ + Y1_) / 2, 0); } h.caja(.1, .14, 3.5, sx * .55, .07, 0); });
        [-1.78, 1.78].forEach(z => a.caja(2.9, .12, .12, 0, 3.08, z)); for (let i = -3; i <= 3; i++) h.caja(.03, .03, 3.6, i * .45, 3.16, 0); for (let i = -4; i <= 4; i++) h.caja(2.9, .03, .03, 0, 3.16, i * .44); for (let z = -1.6; z <= 1.6; z += .8) a.caja(1.62, .12, .2, 0, -.07, z);
        h.caja(.3, .5, .3, 0, 3.4, 0); h.tubo(new T.Vector3(0, 3.6, 0), new T.Vector3(0, 130, 0), .028, 6);
        const m1 = a.malla(mat('viga', [.15, 0, 0])), m2 = h.malla(HIERRO([.15, 0, 0])); m1.frustumCulled = m2.frustumCulled = false; m1.userData.via = m2.userData.via = 1; jaula.add(m1, m2); const f = suelto('farol', NEG); f.position.set(1.42, 2.3, -1.5); f.scale.setScalar(1.2); jaula.add(f); }
      const pj = Puntos(jaula, true); pj.pon(new T.Vector3(1.42, 2.7, -1.5), .7, AMBAR, null, 0, .3); pj.cierra(); const luzJ = ctx.farol(new T.Vector3(AS.x, AS.y0 + 2.6, AS.z), 6, null, S0);

      /* el pozo: guías, cercos de madera, faroles que pasan volando, vetas de gemas y el contrapeso que baja */
      const gp = tramo(S0 - 30, S1 + 50), Ap = obra(gp, NEG), Lp = Lote(gp), pp = Puntos(gp, true), gmp = Gemas(gp), eje = y => new T.Vector3(AS.x, y, AS.z), en = (x, y, z) => eje(y).addScaledVector(k.l, x).addScaledVector(k.f, -z);
      [-1.85, 1.85].forEach(x => Ap.v(en(x, AS.y0 + 3.5, 0), en(x, AS.y1 + 7.5, 0), .2));
      for (let y = AS.y0 + 9, n = 0; y < AS.y1 - 2; y += 7.8, n++) { [[-2.05, -2.5, 2.05, -2.5], [-2.05, 2.5, 2.05, 2.5], [-2.05, -2.5, -2.05, 2.5], [2.05, -2.5, 2.05, 2.5]].forEach(([x0, z0, x1, z1]) => Ap.v(en(x0, y, z0), en(x1, y, z1), .16));
        const sg = n % 2 ? 1 : -1, p = en(sg * 1.85, y + 2.2, -1.7); if (Lp.pon('farol', p, 0, 1.3, NEG)) { pp.pon(p.clone().setY(p.y + .4), .9, AMBAR, null, 0, .2); ctx.farol(p.clone().setY(p.y + .3), 6, null, S0 + (y - AS.y0)); }
        for (let j = 0; j < 5; j++) { const a = rnd() * TAU, d = v2.set(Math.cos(a), ra(-.3, .3), Math.sin(a)).normalize().clone(), h = rayo(eje(y + ra(-3, 3)), d, 12); if (!h || h.d < 2.3) continue; const c = (n + j) % 4; if (gmp.pon(h.p, h.n, ra(.6, 1.6), c) && j === 0) ctx.farol(h.p.clone().addScaledVector(h.n, .6), 4, LUZG[c], S0 + (y - AS.y0)); } }
      const contra = new T.Group(); { const zc = -cl(dF - .9, 2.5, 3.2), m = new T.Mesh(new T.BoxGeometry(1.5, 2.2, .45), mat('chapa', NEG)); contra.add(m); const cb = new T.Mesh(new T.CylinderGeometry(.025, .025, 130, 5), HIERRO(NEG)); cb.position.y = 66; contra.add(cb); contra.userData.z = zc; const p = en(0, AS.y0, zc); contra.position.copy(p); contra.rotation.y = giroY(k); if (segLibre(en(0, AS.y0, zc), en(0, AS.y1, zc), .95)) gp.add(contra); }
      /* el castillete de arriba: cuatro patas, polea que gira y tejadillo */
      const polea = new T.Group(); { const yt = AS.y1; [[-2.7, -3.2], [2.7, -3.2], [-2.7, 3.2], [2.7, 3.2]].forEach(([x, z]) => { const p0 = en(x * 1.25, yt, z * 1.2), gy = suelo(p0.clone().setY(yt + 3), 12); Ap.v(p0.setY(gy === null ? yt - 1 : gy - .3), en(x * .7, yt + 9.5, z * .6), .34); });
        [[-1, -1, 1, -1], [-1, 1, 1, 1], [-1, -1, -1, 1], [1, -1, 1, 1]].forEach(([a, b, c, d]) => { Ap.v(en(a * 2.25, yt + 5.2, b * 2.55), en(c * 2.25, yt + 5.2, d * 2.55), .22); Ap.v(en(a * 1.9, yt + 9.4, b * 1.95), en(c * 1.9, yt + 9.4, d * 1.95), .26); }); [-1, 1].forEach(sx => { Ap.v(en(sx * 2.25, yt + 5.2, -2.55), en(sx * 1.9, yt + 9.4, 1.95), .14); Ap.v(en(sx * 2.25, yt + 5.2, 2.55), en(sx * 1.9, yt + 9.4, -1.95), .14); });
        const a = ctx.hazAcum(); { const t1 = new T.TorusGeometry(1.25, .09, 6, 28); t1.rotateY(Math.PI / 2); a.geo(t1); for (let i = 0; i < 6; i++) a.caja(.06, 1.25, .08, 0, .62, 0, 0, 0, 0, 1, new T.Matrix4().makeRotationX(i / 6 * TAU)); } polea.add(a.malla(HIERRO([1, 1, 0]))); polea.position.copy(en(0, yt + 9.3, 1.25)); polea.rotation.y = giroY(k); gp.add(polea);
        Ap.chapa.caja(5.4, .06, 5.6, 0, 0, 0, .0, 0, .16, .5, new T.Matrix4().copy(M4).setPosition(en(0, yt + 10.4, 0))); }
      /* arriba, un topo con bandera verde da la salida */
      { const ks = marco(S1 + 9), c = tarima(Ap, ks, 1.8, 3.4, -.9, .9); if (c) { const lz = [1, 1, 0], tp = topo({ lz, casco: 0x4caf50, esc: 1.5, modo: 'bandera' }); tp.position.copy(c).setY(c.y + .04); tp.rotation.y = giroY(ks, .6); gp.add(tp); const mb = mat(null, lz, { color: K(0x2fb84a), rug: .9, doble: 1 }); [tp.userData.bd, tp.userData.bi].forEach(b => { const f = new T.Mesh(new T.PlaneGeometry(.3, .22), mb); f.position.set(0, -.42, .06); b.add(f); }); } }
      Ap.cierra(); Lp.cierra(); pp.cierra(); gmp.cierra();
      /* la secuencia de la subida */
      let tPar = 0, w = 0, pito = false, llego = false;
      vive(gj, (dt, st, t) => { const S = SN(), y = st.s <= S0 ? AS.y0 : st.s >= S1 ? AS.y1 : st.rail.y; jaula.position.y = y; luzJ.p.set(AS.x, y + 2.6, AS.z); luzJ.s = st.s; contra.position.y = AS.y0 + AS.y1 - y + 1.2; polea.rotation.x += dt * (st.enAsc ? st.v : 0) / 1.25;
        const parado = st.s > S0 - .8 && st.s <= S0 + .3; if (st.s < S0 - 20) { tPar = 0; pito = false; llego = false; } if (parado && !st.pausa) tPar += dt; const tira = cl((tPar - 1.3) / .4, 0, 1) * (st.s > S1 - 4 ? 0 : 1); maq.userData.tira = tira; palanca.rotation.x = .5 - tira * 1.0;
        if (tira > .5 && !pito) { pito = true; if (S) { S.silbato(.22, .9); S.golpe(.3, 700, .12, .5); } }
        w += ((st.enAsc || tira >= 1 ? 9 : parado ? .6 : 2.2) - w) * Math.min(1, dt * 1.5); volante.rotation.x += w * dt; biela.position.y = volante.position.y + Math.cos(volante.rotation.x) * 1.0; biela.rotation.x = Math.sin(volante.rotation.x) * .2;
        jalean.forEach(tp => { tp.userData.modo = tira > 0 ? 'salta' : 'saluda'; });
        if (S) { S.pon(S.vapor, st.s > S0 - 40 && st.s < S1 + 4 ? (st.enAsc ? .22 : .08 + .06 * Math.max(0, Math.sin(volante.rotation.x * 2))) : 0); if (st.enAsc && !st.pausa && Math.floor(st.rail.y / 7.8) !== Math.floor((st.rail.y - st.v * dt) / 7.8)) S.golpe(.2, 1400, .06, 0); }
        if (st.s >= S1 && !llego) { llego = true; if (S) { S.bum(.35); } } });
    }
    /* ══════════ 10 · LA VUELTA: topos que saludan al paso ══════════ */
    {
      const g = tramo(900, 1160), A = obra(g, [1, 1, 0]);
      [[972, 1, 0xf2c230, 'dispara', 'hacha'], [1022, 1, 0xd8452e, 'dispara', 'arco'], [1066, 1, 0x3a78c9, 'dispara', 'hacha'], [1104, -1, 0xe8e4da, 'bandera'], [930, 1, 0x7a4fb0, 'dispara', 'arco'], [946, 1, 0x2f9e6a, 'dispara', 'hacha'], [960, 1, 0xd8452e, 'dispara', 'arco'], [990, 1, 0xe8e4da, 'dispara', 'hacha'], [1006, 1, 0x3a78c9, 'dispara', 'arco'], [1040, 1, 0xf2c230, 'dispara', 'hacha'], [1052, 1, 0x7a4fb0, 'dispara', 'arco'], [1090, 1, 0x2f9e6a, 'dispara', 'hacha'], [1116, 1, 0xd8452e, 'dispara', 'arco']].forEach(([s, sg, col, modo, arma]) => { const k = marco(s), c = tarima(A, k, sg > 0 ? 1.9 : -3.5, sg > 0 ? 3.5 : -1.9, -.9, .9); if (!c) return; const lz0 = lzS(s), lz = [lz0[0], lz0[1], 0], tp = topo({ lz, casco: col, esc: 1.5, modo, arma }); tp.position.copy(c).setY(c.y + .04); tp.rotation.y = giroY(k, sg * .6); g.add(tp); });
      A.cierra();
    }
    /* ══════════ 10b · VIDA EN LA SUBIDA (cadena) Y EN EL GIRO FINAL: postes de altura, barriles, topos al borde, faroles encendidos y buitres cerca ══════════ */
    {
      const semV = sem, alt0 = marco(0).p.y, DECO = ['barril', 'cubo', 'barril', 'caja'];
      const tramoVida = (a, b, pasos, topos, postes) => { const g = tramo(a - 120, b + 60), A = obra(g, [1, 1, 0]), L = Lote(g), pu = Puntos(g, true);
        for (let s = a, j = 0; s <= b; s += pasos, j++) { const k = marco(s), sg = j % 2 ? 1 : -1, x = sg * ra(3.4, 4.6), p0 = pt(k, x, 3, ra(-1.5, 1.5)), gy = suelo(p0, 18); if (gy === null) continue; const lz0 = lzS(s), lz = [lz0[0], lz0[1], 0];
          const base = p0.clone().setY(gy - .1); if (j % 3 !== 2) L.pon(elige(DECO), base, rnd() * TAU, ra(1, 1.35), lz, 0, 0); if (j % 4 === 1) L.pon('barril', pt(k, x - sg * 1.0, 3, ra(-2, 2)).setY(gy - .1), rnd() * TAU, ra(1, 1.2), lz, 0, 0);
          if (postes && j % 2 === 0) { const q = pt(k, -sg * ra(3.3, 4.2), 3, 0), g2 = suelo(q, 18); if (g2 !== null) { const pie = q.clone().setY(g2 - .3), top = q.clone().setY(g2 + 2.7);
              if (A.v(pie, top, .16)) { const cartel = postes === 'alt'; if (cartel) { const c = rotulo(1.25, .6, (x, cw, ch) => { madera(x, cw, ch, '#8a5e34'); x.fillStyle = '#f4e3c0'; x.strokeStyle = '#2a1608'; x.lineWidth = ch * .05; x.font = `900 ${Math.round(ch * .5)}px Russo, "Arial Black", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const t = '+' + Math.round(k.p.y - alt0) + ' m'; x.strokeText(t, cw / 2, ch * .54); x.fillText(t, cw / 2, ch * .54); }, lz);
                    c.position.copy(top).addScaledVector(UP, -.4).addScaledVector(k.f, -.12).addScaledVector(k.l, sg * .0); c.rotation.y = giroY(k); g.add(c); }
                  else { const p = top.clone().addScaledVector(k.l, sg * .35).setY(top.y - .32); if (L.pon('farol', p, rnd() * 6, 1.15, [0, 0, 0], 0, 0)) { pu.pon(p.clone().setY(p.y + .34), .7, AMBAR, null, 0, .3); A.v(top, p.clone().setY(p.y + .6), .05, 'hierro'); } } } } } }
        [[topos[0], topos[0] > 1000 ? 'dispara' : 'saluda', 0x3a78c9, 1], [topos[1], 'bandera', 0xf2c230, -1], [topos[2], topos[2] > 1000 ? 'dispara' : 'salta', 0xd8452e, 1]].forEach(([s, modo, col, sg]) => { if (!s) return; const arma = modo === 'dispara' ? (s > 1100 ? 'hacha' : 'arco') : undefined; const k = marco(s), c = tarima(A, k, sg > 0 ? 1.9 : -3.5, sg > 0 ? 3.5 : -1.9, -.9, .9); if (!c) return; const lz0 = lzS(s), tp = topo({ lz: [lz0[0], lz0[1], 0], casco: col, esc: 1.5, modo, arma }); tp.position.copy(c).setY(c.y + .04); tp.rotation.y = giroY(k, sg * .6); g.add(tp); });
        A.cierra(); L.cierra(); pu.cierra(); return g; };
      tramoVida(E.cadena.a + 14, E.cadena.b - 3, 7.5, [E.cadena.a + 18, E.cadena.a + 40, 0], 'alt');
      tramoVida(1080, 1124, 6.5, [1086, 0, 1116], 'farol');
      /* buitres que bajan a mirar la subida, por el lado más despejado (a más de 7 m de la vía) */
      { const k = marco((E.cadena.a + E.cadena.b) / 2), hD = rayo(pt(k, 0, 2, 0), k.l.clone(), 40), hI = rayo(pt(k, 0, 2, 0), k.l.clone().negate(), 40), sg = (hD ? hD.d : 40) > (hI ? hI.d : 40) ? 1 : -1, C = pt(k, sg * 17, 7, 0), g = grupo(st => st.s < E.cadena.b + 60), N = 4, im = volador(g, 'buitre', N, [1, 1, 0]), o = new T.Object3D();
        vive(g, (dt, st, t) => { for (let i = 0; i < N; i++) { const r = 8 + i * 2.2, a = t * (.28 + (i % 2) * .06) * (i % 2 ? 1 : -1) + i * 1.7; o.position.set(C.x + Math.cos(a) * r, C.y + i * 2.2 + Math.sin(t * .4 + i) * 1.5, C.z + Math.sin(a) * r); o.rotation.set(0, -a + (i % 2 ? Math.PI : 0), (i % 2 ? -.3 : .3) + .06 * Math.sin(t * .7 + i)); o.scale.setScalar(1.5 + (i % 3) * .3); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; }); }
      sem = semV;
    }
    /* ══════════ 12 · EL SALTO (v52.2): rampa de lanzamiento, foso de lava, estalactitas y escombros que giran ══════════ */
    if (E.vuelo && R.vuelo) {
      const VU = E.vuelo, V1 = R.vuelo, a = VU.a, b = VU.b, NEG = [0, 0, 0], g = tramo(a - VU.rampa - 70, b + 45), pu = Puntos(g, true), en = ctx.en;
      /* --- la rampa: travesaños, pies hasta el suelo y largueros bajo el raíl que sube; la vía misma (no cuenta para el gálibo) --- */
      { const Rp = ctx.hazAcum(), p0 = VU.a - VU.rampa;
        for (let s = p0 + .4; s <= a + .01; s += .875) { const yv = R.hRampa(s) - .36; Rp.viga(en(s, -.82, yv, 0), en(s, .82, yv, 0), .2, .2, 1);
          [-.74, .74].forEach(x => { const top = en(s, x, yv, 0), y = suelo(top, 14); if (y !== null && top.y - y > .3) Rp.viga(top, top.clone().setY(y - .2), .26, .26, 1); }); }
        [-.62, .62].forEach(x => { let q0 = en(p0, x, -.34, 0); for (let s = p0 + .875; s <= a + .01; s += .875) { const q1 = en(s, x, R.hRampa(s) - .34, 0); Rp.viga(q0, q1, .22, .22, 1); q0 = q1; } Rp.viga(q0, en(a + .75, x * 1.15, VU.hr - .78, 0), .2, .2, 1); });   /* astillas más allá del labio */
        for (let s = p0 + 1.2; s < a - .5; s += 1.55) [-1, 1].forEach(sg => Rp.viga(en(s, sg * .74, R.hRampa(s) - .4, 0), en(s + 1.5, sg * .74, R.hRampa(s + 1.5) - 1.55, 0), .13, .13, 1));   /* riostras */
        const m = Rp.malla(mat('viga', NEG)); m.userData.via = 1; m.geometry.computeBoundingSphere(); g.add(m); }
      /* --- el foso: lava sobre el suelo del hueco (dos metros y pico bajo la vía), con luz propia y brasas --- */
      const tL = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#ff8a1a'); gr.addColorStop(.5, '#e04a08'); gr.addColorStop(1, '#ff9a24'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 64; i++) { const cx = rnd() * 256, cy = rnd() * 256, r = 16 + rnd() * 30, n = 8, an = rnd() * 6, col = `rgb(${22 + rnd() * 26 | 0},${8 + rnd() * 8 | 0},${5 + rnd() * 4 | 0})`; for (let dx = -256; dx <= 256; dx += 256) for (let dy = -256; dy <= 256; dy += 256) { x.fillStyle = col; x.strokeStyle = 'rgba(255,150,40,.85)'; x.lineWidth = 2.5; x.beginPath(); for (let k = 0; k < n; k++) { const aa = an + k / n * TAU, rr = r * (.75 + .4 * Math.sin(k * 2.3 + i)); x.lineTo(cx + dx + Math.cos(aa) * rr, cy + dy + Math.sin(aa) * rr * .85); } x.closePath(); x.fill(); x.stroke(); } }
        const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; t.anisotropy = 4; ctx.tira.push(t); return t; })();
      const mL = ctx.std(null, { luz: NEG, rug: .8 }); mL.map = tL; mL.emissiveMap = tL; mL.emissive = new T.Color(2.9, 1.4, .62); mL.vertexColors = true; mL.transparent = true; mL.depthWrite = false; mL.polygonOffset = true; mL.polygonOffsetFactor = -2; mL.polygonOffsetUnits = -2;   /* el borde de cada charco se funde con la roca (alfa por vértice) */
      { const FI = 34, CO = 21, vp = [], vu = [], vok = [], vy = [], ix = [], rutaLejos = []; for (let i = 0; i < R.N; i += 4) { const s = i * R.paso; if (s > a + 16 && s < a + 400) rutaLejos.push(P[i]); }
        for (let i = 0; i < FI; i++) for (let j = 0; j < CO; j++) { const s = a - 1.5 + i * 1, x = (j - (CO - 1) / 2) * 1.25, q = en(s, x, 1.5, 0), y = suelo(q, 70), d = y === null ? 99 : R.P[ctx.idx(s)].y - y;
          let ok = d > 2.0 && d < 60; if (ok && d > 6) { const p = new T.Vector3(q.x, y, q.z); for (let r = 0; r < rutaLejos.length && ok; r++) if (rutaLejos[r].distanceToSquared(p) < 12) ok = false; }   /* nada de lava bajo otro tramo de vía */
          vok.push(ok); vy.push(y === null ? 0 : y); vp.push(q.x, (y === null ? 0 : y) + .12, q.z); vu.push(x / 6, s / 6); }
        const ll = (A0, B0, C0) => vok[A0] && vok[B0] && vok[C0] && Math.max(vy[A0], vy[B0], vy[C0]) - Math.min(vy[A0], vy[B0], vy[C0]) < 1.6;   /* solo suelo llano: nada de láminas sobre los cortados */
        for (let i = 0; i < FI - 1; i++) for (let j = 0; j < CO - 1; j++) { const A0 = i * CO + j, B0 = A0 + 1, C0 = A0 + CO, D0 = C0 + 1; if (ll(A0, B0, C0)) ix.push(A0, B0, C0); if (ll(B0, C0, D0)) ix.push(B0, D0, C0); }
        const cuenta = new Float32Array(FI * CO); for (let k = 0; k < ix.length; k++) cuenta[ix[k]]++;   /* cuántos triángulos usan cada vértice: en el borde, pocos */
        const col = new Float32Array(FI * CO * 4); for (let k = 0; k < FI * CO; k++) { col[k * 4] = col[k * 4 + 1] = col[k * 4 + 2] = 1; col[k * 4 + 3] = Math.min(1, cuenta[k] / 6) * .95; }
        if (ix.length) { const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(vp, 3)); ge.setAttribute('color', new T.BufferAttribute(col, 4)); ge.setAttribute('uv', new T.Float32BufferAttribute(vu, 2)); ge.setIndex(ix); ge.computeVertexNormals(); ctx.geos.push(ge); const ml = new T.Mesh(ge, mL); ml.frustumCulled = false; ml.userData.lava = ix.length / 3; g.add(ml); } }
      /* v52.6 · y la lava del fondo del pozo: un lago sobre el suelo llano de lo hondo (45 m bajo la vía), el brillo naranja que se ve al caer */
      if (ctx.props.pozo) { const [cx, cz, yb] = ctx.props.pozo, N2 = 21, ST = 2.6, vp = [], vu = [], vok = [], vy = [], ix = [];
        for (let i = 0; i < N2; i++) for (let j = 0; j < N2; j++) { const x = cx + (j - (N2 - 1) / 2) * ST, z = cz + (i - (N2 - 1) / 2) * ST, d = Math.hypot(x - cx, z - cz), y = suelo(v1.set(x, yb + 7, z), 20); vok.push(y !== null && d < 25 && Math.abs(y - yb) < 3.5); vy.push(y === null ? 0 : y); vp.push(x, (y === null ? 0 : y) + .09, z); vu.push(x / 6, z / 6); }
        const ll = (A0, B0, C0) => vok[A0] && vok[B0] && vok[C0] && Math.max(vy[A0], vy[B0], vy[C0]) - Math.min(vy[A0], vy[B0], vy[C0]) < 1.4;
        for (let i = 0; i < N2 - 1; i++) for (let j = 0; j < N2 - 1; j++) { const A0 = i * N2 + j, B0 = A0 + 1, C0 = A0 + N2, D0 = C0 + 1; if (ll(A0, B0, C0)) ix.push(A0, B0, C0); if (ll(B0, C0, D0)) ix.push(B0, D0, C0); }
        const cuenta = new Float32Array(N2 * N2); for (let k = 0; k < ix.length; k++) cuenta[ix[k]]++; const col = new Float32Array(N2 * N2 * 4); for (let k = 0; k < N2 * N2; k++) { col[k * 4] = col[k * 4 + 1] = col[k * 4 + 2] = 1; col[k * 4 + 3] = Math.min(1, cuenta[k] / 6) * .95; }
        if (ix.length) { const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(vp, 3)); ge.setAttribute('color', new T.BufferAttribute(col, 4)); ge.setAttribute('uv', new T.Float32BufferAttribute(vu, 2)); ge.setIndex(ix); ge.computeVertexNormals(); ctx.geos.push(ge); const ml = new T.Mesh(ge, mL); ml.frustumCulled = false; ml.userData.lava = ix.length / 3; ml.renderOrder = 3; g.add(ml); } }
      vive(g, (dt, st, t) => { tL.offset.y += dt * .035; tL.offset.x += dt * .012; mL.emissiveIntensity = 1.8 + .3 * Math.sin(t * 2.3) + .12 * Math.sin(t * 5.7); });
      { const y0 = R.P[ctx.idx(a + 4)].y, y1 = R.P[ctx.idx(b - 3)].y; ctx.farol(en(a + 2, 0, -3.2, 0), 26, [1, .42, .14], a + 2); ctx.farol(en(a + 6, 1.2, -4.5, 0), 24, [1, .38, .12], a + 6); ctx.farol(en(a + 10, -1.2, -5, 0), 22, [1, .36, .12], a + 10); ctx.farol(en(b - 3, 1.5, -6, 0), 24, [1, .33, .1], b - 3); ctx.farol(en(b + 2, -1, -10, 0), 26, [1, .33, .1], b + 2);   /* v52.6 · la lava ilumina de abajo: las paredes del hueco se leen desde el asiento */
        [[a + 3, 0, -2.8, 9, .5], [a + 7, -1, -3.2, 9, .5], [b - 3, 1, -9, 12, .55], [b + 1, 0, -22, 22, .55], [a + 1, 0, -5, 15, .6], [a + 5, 2, -8, 19, .62], [a + 9, -2, -7, 17, .6], [b - 6, 0, -6, 17, .6], [b - 1, -2, -13, 26, .62], [b + 4, 2, -17, 30, .62], [b + 7, 0, -26, 36, .6]].forEach(([s, x, y, tam, k]) => pu.pon(en(s, x, y, 0), tam, [.95 * k, .34 * k, .06 * k], null, 0, .2));   /* resplandor que sube del abismo */
        for (let n = 0; n < 150; n++) { const s = ra(a - 2, b + 8), x = (rnd() < .5 ? -1 : 1) * ra(1.7, 6), yy = ra(-12, -2.6); pu.pon(en(s, x, yy, 0), ra(.11, .3), rnd() < .6 ? FUEGO : [1, .82, .35], v3.set(ra(-.2, .2), ra(1.4, 3.6), ra(-.2, .2)), ra(2.6, 5), .15); } }
      /* --- estalactitas: cuelgan del techo a los lados del arco (nunca dentro del gálibo) --- */
      { const Ro = ctx.hazAcum(), cono = new T.ConeGeometry(1, 1, 7, 1, true), m4 = new T.Matrix4(), q = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI); let n = 0;
        for (let k = 0; k < 150 && n < 46; k++) { const s = ra(a - 14, b + 12), x = (rnd() < .5 ? -1 : 1) * ra(1.6, 5), o = en(s, x, 1.2, 0), h = rayo(o, UP, 16); if (!h || h.d > 14) continue;
          const len = ra(1.2, 3.4) * (h.d > 5 ? 1.2 : .7), r = ra(.2, .5), tip = h.p.clone().setY(h.p.y - len); if (!segLibre(h.p.clone().setY(h.p.y - .1), tip, r + .1)) continue;
          m4.compose(new T.Vector3(h.p.x, h.p.y - len / 2 + .15, h.p.z), q, new T.Vector3(r, len + .3, r)); Ro.geo(cono, m4); n++; }
        cono.dispose(); if (Ro.n) { const m = Ro.malla(mat('roca', NEG, { color: K(0xb89a8c) })); m.geometry.computeBoundingSphere(); g.add(m); } }
      /* --- escombros: tablones y raíl roto que se sueltan del labio al despegar y de la vía de abajo al acercarte; giran y caen al abismo (trayectorias analíticas) --- */
      { const gB = new T.BoxGeometry(1, 1, 1); ctx.geos.push(gB); const NB = 16, NI = 8, imM = new T.InstancedMesh(gB, mat('tabla', NEG), NB), imH = new T.InstancedMesh(gB, HIERRO(NEG), NI); [imM, imH].forEach(m => { m.frustumCulled = false; g.add(m); });
        const pz = [], e = new T.Euler(), q = new T.Quaternion(), sc = new T.Vector3(), o = new T.Matrix4();   /* nacen por debajo de la vía (fuera de la caja) y solo caen */
        for (let i = 0; i < NB + NI; i++) { const hierro = i >= NB, lip = true, k = marco(a), sg = i % 2 ? -1 : 1, p0 = en(a - .3, sg * ra(.3, .6), -1.7, 0), vv = new T.Vector3();
          if (lip) vv.copy(k.f).multiplyScalar(ra(.8, 3.2)).addScaledVector(k.l, sg * ra(.3, 1.5)).addScaledVector(UP, ra(.1, .6)); else vv.copy(k.f).multiplyScalar(-ra(.3, 2)).addScaledVector(k.l, sg * ra(.3, 1.4)).addScaledVector(UP, ra(.1, .5));
          const d0 = ra(.24, .75), dim = hierro ? [ra(1.3, 2.1), .1, .1] : [ra(1, 1.8), ra(.08, .14), ra(.18, .3)];
          const tau = (vv.y + Math.sqrt(vv.y * vv.y + 19.6 * 3)) / 9.8, xh = p0.clone().addScaledVector(vv, tau), yf = suelo(xh.clone().setY(xh.y + 3), 30), th = yf === null ? 3.2 : Math.min(3.2, (vv.y + Math.sqrt(vv.y * vv.y + 19.6 * Math.max(.2, p0.y - (yf + .2)))) / 9.8);   /* cuándo toca el suelo (o la lava) */
          pz.push({ hierro, p0, v: vv, d0, dim, th, r0: [rnd() * 6, rnd() * 6, rnd() * 6], w: [ra(-7, 7), ra(-7, 7), ra(-7, 7)], i: hierro ? i - NB : i - Math.floor(i / 2) * 0 }); }
        let cM = 0, cH = 0; pz.forEach(p => { p.i = p.hierro ? cH++ : cM++; });
        vive(g, (dt, st) => { const tt = st.t - V1.tA; pz.forEach(p => { const tau = tt - p.d0, im = p.hierro ? imH : imM; if (tau < 0 || tau > p.th + .2) { sc.setScalar(0); q.identity(); o.compose(p.p0, q, sc); im.setMatrixAt(p.i, o); return; }
            const k = Math.min(1, tau / .12) * (tau > p.th ? 1 - (tau - p.th) / .2 : 1); e.set(p.r0[0] + p.w[0] * tau, p.r0[1] + p.w[1] * tau, p.r0[2] + p.w[2] * tau); q.setFromEuler(e); v1.copy(p.p0).addScaledVector(p.v, tau); v1.y -= 4.9 * tau * tau; o.compose(v1, q, sc.set(p.dim[0] * k, p.dim[1] * k, p.dim[2] * k)); im.setMatrixAt(p.i, o); });
          imM.instanceMatrix.needsUpdate = true; imH.instanceMatrix.needsUpdate = true; }); }
      /* --- rocas que se sueltan del techo a los lados mientras vuelas (fuera del gálibo), con su sombra de polvo --- */
      const techo = [];
      { for (let k = 0; k < 40 && techo.length < 10; k++) { const s = ra(a + 1, b - 1), x = -ra(2.9, 4), o = en(s, x, 1.2, 0), h = rayo(o, UP, 14); if (!h || h.d > 12) continue; techo.push({ p0: h.p.clone().setY(h.p.y - .35), d0: ra(.05, V1.TF * .85), esc: ra(.3, .55), v: new T.Vector3(ra(-.3, .3), ra(-.5, 0), ra(-.3, .3)), r0: [rnd() * 6, rnd() * 6, rnd() * 6], w: [ra(-4, 4), ra(-4, 4), ra(-4, 4)] }); } }
      /* --- rocas del impacto: saltan hacia los lados al aterrizar (siempre fuera del gálibo) y caen al pozo --- */
      { const NR = 12 + techo.length, srcs = ['roca4', 'roca2'].filter(n => AT[n]); if (srcs.length) { const ims = srcs.map(nm => { const src = AT[nm], g2 = new T.BufferGeometry(); for (const k in src.geometry.attributes) g2.setAttribute(k, src.geometry.attributes[k]); g2.setIndex(src.geometry.index); g2.setAttribute('aLuz', new T.InstancedBufferAttribute(new Float32Array(NR * 3), 3)); const im = new T.InstancedMesh(g2, matA(nm), NR); im.frustumCulled = false; g.add(im); return im; });
          const pr = [], e = new T.Euler(), q = new T.Quaternion(), o = new T.Matrix4(), sc = new T.Vector3(); for (let i = 0; i < NR * srcs.length; i++) { const sg = i % 2 ? 1 : -1, k = marco(b + ra(-.4, 1.2)), j = Math.floor(i / srcs.length) - 12; if (j >= 0) { const tp = techo[j]; pr.push({ m: i % srcs.length, n: Math.floor(i / srcs.length), ref: V1.tA, dur: 1.6, p0: tp.p0, v: tp.v, esc: tp.esc, r0: tp.r0, w: tp.w, d0: tp.d0 }); continue; } pr.push({ m: i % srcs.length, n: Math.floor(i / srcs.length), ref: V1.tB, dur: 1.5, p0: en(b + ra(-.4, 1.2), sg * ra(2.1, 3.3), ra(.1, .5), 0), v: new T.Vector3().copy(k.l).multiplyScalar(sg * ra(1.5, 4.5)).addScaledVector(k.f, ra(-.5, 3.5)).addScaledVector(UP, ra(3, 7)), esc: ra(.3, .65), r0: [rnd() * 6, rnd() * 6, rnd() * 6], w: [ra(-5, 5), ra(-5, 5), ra(-5, 5)], d0: ra(0, .12) }); }
          vive(g, (dt, st) => { pr.forEach(p => { const tau = st.t - p.ref - p.d0, im = ims[p.m]; if (tau < 0 || tau > p.dur) { sc.setScalar(0); q.identity(); o.compose(p.p0, q, sc); im.setMatrixAt(p.n, o); return; }
              e.set(p.r0[0] + p.w[0] * tau, p.r0[1] + p.w[1] * tau, p.r0[2] + p.w[2] * tau); q.setFromEuler(e); v1.copy(p.p0).addScaledVector(p.v, tau); v1.y -= 4.9 * tau * tau; o.compose(v1, q, sc.setScalar(p.esc * Math.min(1, tau / .15) * (tau > p.dur - .4 ? (p.dur - tau) / .4 : 1))); im.setMatrixAt(p.n, o); }); ims.forEach(im => { im.instanceMatrix.needsUpdate = true; }); }); } }
      /* v52.6 · el fondo del pozo arde: resplandor de lava en lo hondo, brasas que suben de él y una luz naranja que sube por las paredes (el abismo se lee desde el asiento) */
      if (ctx.props.pozo) { const [cx, cz, yb, yt] = ctx.props.pozo; for (let n = 0; n < 12; n++) pu.pon(v1.set(cx + ra(-6, 6), yb + ra(1, 14), cz + ra(-6, 6)).clone(), ra(30, 56), [.62, .24, .045], null, 0, .2);   /* v52.3 · más resplandor del lago de lava (se ve en periferia desde el vuelo) */
        for (let n = 0; n < 18; n++) pu.pon(v1.set(cx + ra(-8, 8), ra(yb + 14, yt - 6), cz + ra(-8, 8)).clone(), ra(18, 34), [.42, .15, .03], null, 0, .2);   /* bruma naranja a media altura */
        for (let n = 0; n < 190; n++) pu.pon(v1.set(cx + ra(-12, 12), yb + ra(1, 10), cz + ra(-12, 12)).clone(), ra(.16, .42), rnd() < .6 ? FUEGO : [1, .82, .35], v3.set(ra(-.3, .3), ra(3, 6), ra(-.3, .3)).clone(), ra(8, 12), .15);   /* brasas que suben por el pozo hasta el nivel de la vía */
        ctx.farol(new T.Vector3(cx, yb + 12, cz), 80, [1, .34, .1], b + 12); ctx.farol(new T.Vector3(cx, yb + 30, cz), 60, [1, .36, .12], b + 12); ctx.farol(new T.Vector3(cx, yb + 40, cz), 44, [1, .38, .12], b + 12); }
      /* v52.95 · INGRAVIDEZ: en lo alto del arco flotan, fuera del gálibo, cristales que giran despacio y motas de polvo de oro casi quietas; al caer vuelven a bajar con el viaje (ventana del vuelo) */
      { const semI = sem, NG = 16, g2 = new T.BufferGeometry(); for (const kk in geoGema.attributes) g2.setAttribute(kk, geoGema.attributes[kk]); const im = new T.InstancedMesh(g2, matGema, NG), z0 = [], e = new T.Euler(), q = new T.Quaternion(), o = new T.Matrix4(), sc = new T.Vector3(), cp = new T.Vector3(); g2.setAttribute('aLuz', new T.InstancedBufferAttribute(new Float32Array(NG * 3), 3)); g2.boundingBox = new T.Box3(new T.Vector3(-1e4, -1e4, -1e4), new T.Vector3(1e4, 1e4, 1e4)); g2.boundingSphere = new T.Sphere(new T.Vector3(), 1e5); im.frustumCulled = false;
        for (let i = 0; i < NG; i++) { const sg = i % 2 ? 1 : -1, u = .22 + .56 * (i + rnd() * .6) / NG, s = a + u * (b - a), p = en(s, sg * ra(1.9, 3.4), ra(.1, 2.4), 0); z0.push({ p, esc: ra(.1, .26), r0: [rnd() * 6, rnd() * 6, rnd() * 6], w: [ra(-.9, .9), ra(-.9, .9), ra(-.9, .9)], d: ra(.08, .2), u }); im.setColorAt(i, COLG[i % COLG.length]); im.setMatrixAt(i, o.compose(z0[i].p, q, sc.setScalar(0))); }
        g.add(im);
        for (let n = 0; n < 90; n++) { const s = ra(a + 3, b - 2), x = ra(-3.2, 3.2); if (Math.abs(x) < 2) continue; pu.pon(en(s, x, ra(-.4, 3), 0), ra(.05, .13), rnd() < .5 ? [.9, .72, .35] : [.85, .6, .9], v3.set(ra(-.05, .05), ra(.04, .14), ra(-.05, .05)).clone(), ra(6, 10), .2); }
        vive(g, (dt, st) => { const tt = st.t - V1.tA, k = tt > -.3 && tt < V1.TF + .4 ? Math.min(1, (tt + .3) / .4) * Math.min(1, (V1.TF + .4 - tt) / .4) : 0;
          z0.forEach((c, i) => { const ts = Math.max(0, tt) + c.d; e.set(c.r0[0] + c.w[0] * ts, c.r0[1] + c.w[1] * ts, c.r0[2] + c.w[2] * ts); q.setFromEuler(e); cp.copy(c.p); cp.y += .12 * ts; o.compose(cp, q, sc.setScalar(c.esc * k)); im.setMatrixAt(i, o); }); im.instanceMatrix.needsUpdate = true; }); sem = semI; }
      pu.cierra();   /* v52.6 · faltaba: sin esto ni el resplandor ni las brasas del abismo llegaban a dibujarse */
      g.userData.salto = 1;
    }
    /* ══════════ 13 · v52.7 EL TIROTEO: a la salida de la mina, pistoleros del Oeste (los de WESTERN) disparan desde la izquierda; los topos de la derecha nos cubren, y alguna bala furtiva rebota en el metal de la vagoneta ══════════ */
    {
      const semT = sem, S0 = 912, S1 = 1128, g = tramo(S0 - 25, S1 + 12), L = Lote(g), TL = new T.TextureLoader(), BASE_T = {}, OX_ = ctx.OX, tiros = [], golpes = [];
      const TIPOS = { bandido: { n: 7, asp: 4480 / 7 / 520, h: 2.7, cel: { espera: [0, 1], apunta: [1, 1], dispara: [2], hit: [5] } }, badguy: { n: 7, asp: 3759 / 7 / 520, h: 2.1, cel: { espera: [0, 1], apunta: [1], dispara: [2], hit: [3] } }, annie: { n: 7, asp: 3297 / 7 / 520, h: 2.2, cel: { espera: [0], apunta: [1], dispara: [4], hit: [5] } } };
      const TINTES = [0xd8cfc4, 0xb9c6dc, 0xdcb8a4, 0xaed2b0, 0xe2d49a, 0xc4aedc, 0xdca0a0, 0xa0c8d4];
      const PUESTOS = []; const LOOKS = []; ['bandido', 'badguy', 'annie'].forEach(id => [0, 125, 245].forEach(h => LOOKS.push({ id, h })));
      /* v52.52 · variedad: 9 aspectos (3 personajes × 3 colores de ropa; la piel y el cuero se quedan) y 14 puestos, ordenados para que nunca se repita el vecino */
      const TXL = {}, TXC = {}, textura = (id, h) => { const k = id + h; if (TXL[k]) return TXL[k]; const tp = TIPOS[id], cw = Math.round(tp.asp * 520 * tp.n / 2), cv = document.createElement('canvas'); cv.width = cw; cv.height = 260; const t = new T.CanvasTexture(cv); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; else if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; ctx.tira.push(t); TXL[k] = t;
        const im = new Image(); im.onload = () => { try { const x = cv.getContext('2d'); x.drawImage(im, 0, 0, cv.width, cv.height);
          if (h) { const dt_ = x.getImageData(0, 0, cv.width, cv.height), a = dt_.data; for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 20) continue; const r = a[i] / 255, g2 = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, g2, b), mn = Math.min(r, g2, b), d2 = mx - mn; if (d2 < .16 || mx < .12) continue;
              let hh = mx === r ? ((g2 - b) / d2 + 6) % 6 : mx === g2 ? (b - r) / d2 + 2 : (r - g2) / d2 + 4; hh *= 60; if (hh > 8 && hh < 52) continue;   /* naranja/marrón (piel, cuero, madera) intactos */
              hh = (hh + h) % 360; const l = (mx + mn) / 2, sa = d2 / (1 - Math.abs(2 * l - 1) + 1e-6), c = (1 - Math.abs(2 * l - 1)) * sa, xx = c * (1 - Math.abs((hh / 60) % 2 - 1)), m0 = l - c / 2; let rr = 0, gg = 0, bb = 0; const q = Math.floor(hh / 60);
              if (q === 0) { rr = c; gg = xx; } else if (q === 1) { rr = xx; gg = c; } else if (q === 2) { gg = c; bb = xx; } else if (q === 3) { gg = xx; bb = c; } else if (q === 4) { rr = xx; bb = c; } else { rr = c; bb = xx; }
              a[i] = (rr + m0) * 255; a[i + 1] = (gg + m0) * 255; a[i + 2] = (bb + m0) * 255; } x.putImageData(dt_, 0, 0); }
          } catch (e) { console.warn('madmine · pistoleros', e); } t.needsUpdate = true; (TXC[k] || []).forEach(c => { c.needsUpdate = true; }); }; im.src = ctx.raiz + 'packs/western/' + id + '.webp'; return t; };
      for (let sp = 916, j = 0; sp <= 1124; sp += 15, j++) PUESTOS.push([sp + ra(-2, 2), LOOKS[(j * 4) % 9], ra(3.9, 5.9)]);
      PUESTOS.forEach(([sPos, lk, x0], j) => { const k = marco(sPos), hI = rayo(pt(k, 0, 1.4, 0), k.l.clone().negate(), 14), x = Math.min(x0, (hI ? hI.d : 14) - .9); if (x < 3.4) return; const p = pt(k, -x, 3, ra(-1.2, 1.2)), gy = suelo(p, 22); if (gy === null) return;
        const id = lk.id, tp = TIPOS[id], t = textura(id, lk.h).clone(); t.needsUpdate = true; (TXC[id + lk.h] = TXC[id + lk.h] || []).push(t); ctx.tira.push(t); t.repeat.set(1 / tp.n, 1); t.offset.set(tp.cel.espera[0] / tp.n, 0);
        const m = new T.SpriteMaterial({ map: t, color: TINTES[(j * 5) % TINTES.length], fog: false, transparent: true, alphaTest: .25 }), sp = new T.Sprite(m), esc_ = .9 + .22 * frac(j * .618), fl_ = (j >> 1) % 2 ? -1 : 1; sp.center.set(.5, 0); sp.scale.set(tp.h * tp.asp * esc_ * fl_, tp.h * esc_, 1); sp.position.copy(p).setY(gy - .05); sp.frustumCulled = false; g.add(sp); ctx.mats.push(m);
        const cover = j % 3 === 0 ? 'barril' : j % 3 === 1 ? 'caja' : 'barril', lz0 = lzS(sPos); L.pon(cover, p.clone().addScaledVector(k.l, 1.1).setY(gy - .05), rnd() * 6, ra(1, 1.3), [lz0[0], lz0[1], 0], 0, 0);
        { const en = { sp, t, tp, p: p.clone().setY(gy + tp.h * .55), ac: rnd() * 2, sig: 1.2 + rnd() * 2.2, fl: 0, id, sx: tp.cel, hitT: 0 }; tiros.push(en); const pc = en.p.clone(); pc.tg = en; OBJ.push(pc); } });
      L.cierra(); sem = semT;
            let reloj = 0, tHit = 3 + Math.random() * 2;
      vive(g, (dt, st, t) => { if (st.pausa) return; reloj += dt; const S = SN();
        if (GAF) tiros.forEach(o => { o.sp.visible = v1.copy(o.p).applyMatrix4(W.matrixWorld).length() < 60; });
        tiros.forEach(o => { if (o.hitT > 0) { o.hitT -= dt; o.t.offset.x = (o.hitT > 0 ? o.tp.cel.hit[0] : o.tp.cel.espera[0]) / o.tp.n; if (o.hitT > 0) return; } o.ac += dt; const dw = v1.copy(o.p).applyMatrix4(W.matrixWorld).length(), cerca = dw < 46;
          if (o.fl > 0) { o.fl -= dt; if (o.fl <= 0) { const c = o.tp.cel.apunta[0]; o.t.offset.x = c / o.tp.n; } }
          if (cerca && o.ac >= o.sig) { o.ac = 0; o.sig = 1.3 + Math.random() * 2.6; o.fl = .13; o.t.offset.x = o.tp.cel.dispara[0] / o.tp.n; const px = v1.x;
            if (S && S.disparo) S.disparo(cl(1.25 - dw / 55, .25, 1), panDe(o.p, st), dw);
            if (reloj > tHit && dw < 34 && dw > 5) { golpes.push(reloj + .1 + dw / 220); tHit = reloj + 2.4 + Math.random() * 3.2; }
            else if (S && S.silbido && Math.random() < .45) setTimeout(() => { try { S.silbido(.7, panDe(o.p, st)); } catch (e) {} }, 60 + dw * 2); }
          else if (!o.fl && !cerca) o.t.offset.x = o.tp.cel.espera[0] / o.tp.n; });
        for (let i = golpes.length - 1; i >= 0; i--) if (reloj >= golpes[i]) { golpes.splice(i, 1); const hx = -OX_ - .6 + Math.random() * .8, hz = -1.2 - Math.random() * .15; ctx.chispaEn(26, hx, -.52 + Math.random() * .06, hz, 1.1); ctx.chispaEn(10, hx, -.52, hz, 2); ctx.sacude(.55); if (S && S.rebote) S.rebote(.95, cl(hx * .6, -1, 1)); } });
    }
    /* ══════════ 11 · LO QUE SE TE CRUZA: bandadas que vienen de frente y pasan rozando la vagoneta, siempre por fuera del gálibo ══════════ */
    {
      const D = E.derrumbe.a, SB = E.salto.a - 3, NEG = [0, 0, 0];
      ESC.bandadas = [bandada('murcielago', 30, D + 6, SB, NEG, { roca: 1, k: -.55, largo: 20, esc: .5 }), bandada('murcielago', 20, D + 40, SB, NEG, { roca: 1, k: .5, largo: 30, esc: .55 }),
        bandada('murcielago', 14, E.tunel.a + 2, E.tunel.b - 3, NEG, { roca: 1, k: -.4, largo: 6, esc: .5 }),
        bandada('cuervo', 16, E.vuelta.a + 24, E.vuelta.b - 20, [1, 1, 0], { esc: .6, k: 1.1, largo: 40, arriba: .5, x0: 2.3, x1: 4.6, y0: 1.6, y1: 3.6, y2: 3.8, y3: 5.4 })];
    }
    let reloj = 0;
    ctx.anima((dt, st) => { reloj += dt; if (!st.pausa) pryAnim(dt, st); for (let i = 0; i < vis.length; i++) vis[i][0].visible = vis[i][1](st);
      for (let i = 0; i < vivos.length; i++) if (vivos[i][0].visible) vivos[i][1](dt, st, reloj);
      if (GAF) { const u = v1; for (let i = 0; i < TOPOS.length; i++) { const g = TOPOS[i], d = u.setFromMatrixPosition(g.matrixWorld).length(), lj = d > LEJOS_Q, ud = g.userData; if (lj !== !!ud.lejosQ) { ud.lejosQ = lj; if (lj) { ud.visQ = g.visible; g.visible = false; } else g.visible = ud.visQ !== false; } } }
      for (let i = 0; i < TOPOS.length; i++) { const g = TOPOS[i]; let o = g, v = true; while (o && o !== W) { if (!o.visible) { v = false; break; } o = o.parent; } if (v) { mueveTopo(g, dt, reloj); vozProx(g, dt, st); tiraTopo(g, dt, st); } } });
    if (malos) console.info('madmine · piezas descartadas por gálibo:', malos);
    return ESC; };
})();
