/* OnRide · VOLCÁN — viaje en vagoneta de mina por dentro de un volcán (base del piloto de calidad alta)
   Se cuelga de ORMUNDOS (onride-mundos.js): ORMUNDOS.monta('volcan', escena, { mevi, raiz }) → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }
   Recursos en packs/onride/volcan/: cueva.glb (caverna con AO horneada en el color: r = oclusión, g = calor de la lava, b = altura),
   ruta.json (muestras cada 0,5 m con su marco, velocidad y eventos: salto, botes, descarrila, freno), tex/*.jpg (texturas propias 2K).
   Coreografía: el raíl se corta sobre el lago de lava (salto con parábola), botes amortiguados al caer, la vagoneta se sale de la vía
   y rueda por la roca, vuelve a la vía y frena con chispas. Sonido 3D procedural con WebAudio; TRONIK FM baja mientras dura el viaje. */
(function () {
  if (!window.ORMUNDOS) return;
  const TAU = Math.PI * 2, cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const VER = '40.7';

  function poster() { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d');
    let g = x.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#1a0604'); g.addColorStop(.55, '#3a0d06'); g.addColorStop(1, '#ff6a1a'); x.fillStyle = g; x.fillRect(0, 0, 480, 280);
    x.fillStyle = '#0c0403'; x.beginPath(); x.moveTo(0, 280); x.lineTo(0, 120); for (let i = 0; i <= 24; i++) x.lineTo(i * 20, 60 + Math.sin(i * 1.7) * 18 + Math.sin(i * .6) * 26); x.lineTo(480, 280); x.fill();
    g = x.createRadialGradient(240, 260, 10, 240, 260, 220); g.addColorStop(0, 'rgba(255,190,80,.95)'); g.addColorStop(.35, 'rgba(255,80,20,.6)'); g.addColorStop(1, 'rgba(255,40,0,0)'); x.fillStyle = g; x.fillRect(0, 120, 480, 160);
    x.strokeStyle = '#2b1a12'; x.lineWidth = 5; x.beginPath(); x.moveTo(40, 230); x.quadraticCurveTo(240, 150, 440, 210); x.stroke();
    x.fillStyle = '#5a3a22'; x.fillRect(205, 158, 70, 34); x.fillStyle = '#2a2a2e'; x.fillRect(200, 156, 80, 6); x.fillRect(200, 186, 80, 6);
    x.fillStyle = '#fff'; x.font = '900 54px Russo, sans-serif'; x.textAlign = 'center'; x.shadowColor = '#ff5a1a'; x.shadowBlur = 18; x.fillText('VOLCÁN', 240, 112);
    x.shadowBlur = 0; x.font = '400 20px "Share Tech Mono", monospace'; x.fillStyle = '#ffd2a0'; x.fillText('VAGONETA DE MINA · 3D', 240, 140); return cv; }

  /* recorrido: muestras de ruta.json → vectores, tiempos acumulados y eventos */
  function prepara(T, r) { const N = r.V.length, v3 = (a, i) => new T.Vector3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]);
    const P = [], F = [], U = [], Lt = [], tAc = new Float32Array(N); for (let i = 0; i < N; i++) { P.push(v3(r.P, i)); F.push(v3(r.F, i).normalize()); U.push(v3(r.U, i).normalize()); Lt.push(new T.Vector3().crossVectors(F[i], U[i]).normalize()); }
    for (let i = 1; i < N; i++) tAc[i] = tAc[i - 1] + r.paso / Math.max(.4, (r.V[i] + r.V[i - 1]) / 2);
    const ev = r.ev.map(e => Object.assign({}, e)); const de = t => ev.filter(e => e.t === t);
    return { N, P, F, U, L: Lt, V: r.V, sala: r.sala, paso: r.paso, tAc, dur: tAc[N - 1], ev, de, hall: r.hall, lava: r.lava, largo: r.L }; }

  /* UV de caja: cada cara toma las dos coordenadas que no son su normal (texturas sin estirar) */
  function cajaUV(g, k) { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      if (ax >= ay && ax >= az) uv.setXY(i, p.getZ(i) * k, p.getY(i) * k); else if (ay >= az) uv.setXY(i, p.getX(i) * k, p.getZ(i) * k); else uv.setXY(i, p.getX(i) * k, p.getY(i) * k); } uv.needsUpdate = true; return g; }

  /* ---------- sonido procedural ---------- */
  function sonido() { let A; try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } try { A.resume(); } catch (e) {}
    const M = A.createGain(); M.gain.value = .9; M.connect(A.destination);
    const nb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = nb.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; d[i] = w; }
    const br = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), e = br.getChannelData(0); for (let i = 0; i < e.length; i++) { b = (b + .02 * (Math.random() * 2 - 1)) / 1.02; e[i] = b * 3.5; }
    const ruido = (buf) => { const s = A.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; };
    const capa = (buf, tipo, f, q) => { const s = ruido(buf), fl = A.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q || .7; const g = A.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(M); return { g, fl, s }; };
    const retumbo = capa(br, 'lowpass', 110), viento = capa(nb, 'bandpass', 700, .4), chirrido = capa(nb, 'bandpass', 3100, 9), roca = capa(br, 'lowpass', 700), lava = capa(br, 'lowpass', 160);
    const golpe = (vol, f0, dur, pan) => { const t = A.currentTime, s = A.createBufferSource(); s.buffer = nb; const fl = A.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = f0; fl.Q.value = 1.4; const g = A.createGain(), p = A.createStereoPanner(); p.pan.value = pan || 0;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(fl); fl.connect(g); g.connect(p); p.connect(M); s.start(t, Math.random()); s.stop(t + dur + .05); };
    const bum = (vol) => { const t = A.currentTime, o = A.createOscillator(), g = A.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(32, t + .4); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .55); o.connect(g); g.connect(M); o.start(t); o.stop(t + .6); golpe(vol * .9, 420, .35); golpe(vol * .5, 2400, .18); };
    const blup = (vol, pan) => { const t = A.currentTime, o = A.createOscillator(), g = A.createGain(), p = A.createStereoPanner(); p.pan.value = pan; const f = 50 + Math.random() * 70; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.6, t + .12);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g); g.connect(p); p.connect(M); o.start(t); o.stop(t + .2); };
    const pon = (c, v) => c.g.gain.setTargetAtTime(v, A.currentTime, .08);
    return { A, retumbo, viento, chirrido, roca, lava, golpe, bum, blup, pon, para() { try { M.gain.setTargetAtTime(0, A.currentTime, .1); setTimeout(() => A.close(), 400); } catch (e) {} } }; }

  function monta(S, op) { op = op || {}; const T = THREE, raiz = op.raiz || '../', B = raiz + 'packs/onride/volcan/', q = '?v=' + VER;
    const K = h => { const c = new T.Color(h); return T.sRGBEncoding ? c.convertSRGBToLinear() : c; };
    const W = new T.Group(); W.matrixAutoUpdate = false; S.add(W); const C = new T.Group(); S.add(C);
    S.background = K(0x070302); S.fog = new T.FogExp2(K(0x1c0904), .02);
    const TL = new T.TextureLoader(), texs = [];
    const tex = (n, srgb, rep) => { const t = TL.load(B + 'tex/' + n + '.jpg' + q); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb && T.sRGBEncoding) t.encoding = T.sRGBEncoding; if (rep) t.repeat.set(rep, rep); texs.push(t); return t; };
    const U0 = { uT: { value: 0 }, uLamp: { value: Array.from({ length: 12 }, () => new T.Vector4(0, -999, 0, 0)) } };
    let R = null, listo = false, fin = false, t = 0, pausa = true, yaw = 0, cuenta = 0, MV = null, SN = null, volMus = null;
    const lamparas = [], chispas = [];

    /* ---------- la vagoneta: tablones con flejes de hierro remachados, ruedas y farol delantero ---------- */
    const madera = new T.MeshStandardMaterial({ map: tex('madera_alb', 1), normalMap: tex('madera_nor'), roughnessMap: tex('madera_rug'), roughness: 1, metalness: 0 });
    const hierro = new T.MeshStandardMaterial({ map: tex('hierro_alb', 1), normalMap: tex('hierro_nor'), roughnessMap: tex('hierro_rug'), roughness: 1, metalness: .55 });
    { const caja = (w, h, d, m, x, y, z, rx, rz, k) => { const g = cajaUV(new T.BoxGeometry(w, h, d), k || 1.6), o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx || 0, 0, rz || 0); C.add(o); return o; };
      const Y0 = -1.0, H = .58, Z0 = -1.45, Z1 = .55, LZ = Z1 - Z0, ZC = (Z0 + Z1) / 2, AN = .62, AB = .55;
      caja(AB * 2, .06, LZ, madera, 0, Y0, ZC);                                       /* suelo */
      [-1, 1].forEach(s => { caja(.06, H, LZ, madera, s * (AB + .04), Y0 + H / 2, ZC, 0, -s * .12);   /* costados, algo abiertos */
        caja(.07, .07, LZ + .1, hierro, s * (AN + .02), Y0 + H + .01, ZC);                              /* fleje del borde */
        [Z0 + .05, ZC, Z1 - .05].forEach(z => caja(.075, H + .04, .09, hierro, s * (AB + .08), Y0 + H / 2, z, 0, -s * .12)); });
      [Z0, Z1].forEach(z => { caja(AB * 2 + .14, H, .06, madera, 0, Y0 + H / 2, z); caja(AN * 2 + .1, .07, .07, hierro, 0, Y0 + H + .01, z); caja(.09, H + .04, .075, hierro, 0, Y0 + H / 2, z + (z < 0 ? -.035 : .035)); });
      const rem = new T.InstancedMesh(new T.SphereGeometry(.018, 6, 4), hierro, 120), o = new T.Object3D(); let k = 0;
      [-1, 1].forEach(s => [Z0 + .05, ZC, Z1 - .05].forEach(z => { for (let j = 0; j < 4; j++) { o.position.set(s * (AB + .13 + (j / 3) * H * .12), Y0 + .07 + j * (H - .1) / 3, z); o.updateMatrix(); rem.setMatrixAt(k++, o.matrix); } }));
      for (let i = 0; i < 14; i++) [-1, 1].forEach(s => { o.position.set(s * (AN + .06), Y0 + H + .01, Z0 + i / 13 * LZ); o.updateMatrix(); rem.setMatrixAt(k++, o.matrix); }); rem.count = k; C.add(rem);
      const rg = new T.CylinderGeometry(.2, .2, .09, 20); rg.rotateZ(Math.PI / 2);
      [[-1, Z0 + .3], [1, Z0 + .3], [-1, Z1 - .3], [1, Z1 - .3]].forEach(([s, z]) => { const r = new T.Mesh(rg, hierro); r.position.set(s * .55, -1.05, z); r.userData.rueda = 1; C.add(r); });
      /* el farol delantero: cristal encendido y un foco que alumbra la galería */
      const farol = new T.Mesh(new T.CylinderGeometry(.07, .08, .16, 12), new T.MeshBasicMaterial({ color: K(0xffd9a0) })); farol.position.set(.42, Y0 + H + .14, Z0 - .02); C.add(farol);
      const foco = new T.SpotLight(K(0xffd2a0), 2.4, 55, .55, .65, 1.3); foco.position.copy(farol.position); foco.target.position.set(.2, -1.4, -14); C.add(foco, foco.target); }
    C.add(new T.HemisphereLight(K(0x6a3a28), K(0x120806), .35));
    if (op.mevi) op.mevi(C).then(m => { MV = m; if (fin) m.quita(); else { m.piv.position.set(0, -.98, -1.15); m.piv.scale.set(-.72, .72, .72); m.gira(0); m.gesto('emocion'); } }).catch(() => {});

    /* ---------- chispas (frenos, descarrile, aterrizajes): partículas en el espacio de la vagoneta ---------- */
    const NCH = 260, chP = new Float32Array(NCH * 3), chV = new Float32Array(NCH * 3), chV2 = new Float32Array(NCH); let chI = 0;
    const chG = new T.BufferGeometry(); chG.setAttribute('position', new T.BufferAttribute(chP, 3)); chG.setAttribute('vida', new T.BufferAttribute(chV2, 1));
    const chM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float vida;varying float vV;void main(){vV=vida;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(22.*vida/-mv.z,1.,14.);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'varying float vV;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vV<=0.)discard;gl_FragColor=vec4(mix(vec3(1.,.3,.05),vec3(1.,.9,.6),vV)*(1.-d*2.)*1.6,1.);}' });
    const chPts = new T.Points(chG, chM); chPts.frustumCulled = false; C.add(chPts);
    const chispa = (n, x, z, fuerza) => { for (let k = 0; k < n; k++) { const i = chI = (chI + 1) % NCH; chP.set([x + (Math.random() - .5) * .1, -1.2, z], i * 3); chV.set([(Math.random() - .5) * 2.2 * fuerza, Math.random() * 2.2 * fuerza, 3 + Math.random() * 5 * fuerza], i * 3); chV2[i] = 1; } };

    /* ---------- carga de la caverna, la vía, el lago de lava y las brasas ---------- */
    const carga = (async () => {
      if (!T.GLTFLoader) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + 'lib/gltf.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
      const [ruta, gl] = await Promise.all([fetch(B + 'ruta.json' + q).then(r => r.json()), new Promise((ok, ko) => new T.GLTFLoader().load(B + 'cueva.glb' + q, ok, undefined, ko))]);
      if (fin) return; R = prepara(T, ruta);
      /* caverna: textura triplanar en espacio del objeto (no hay UV), normal triplanar, AO y calor del color de vértice, faroles como luces baratas */
      const cueva = []; gl.scene.traverse(o => { if (o.isMesh) cueva.push(o); });
      const tA = tex('roca_alb', 1), tN = tex('roca_nor'), tR = tex('roca_rug'), tE = tex('roca_emi', 1);
      cueva.forEach(o => { const g = o.geometry; if (g.attributes.color) { g.setAttribute('aoc', g.attributes.color); g.deleteAttribute('color'); }
        const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, emissive: 0x000000 });
        m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U0, { tA: { value: tA }, tN: { value: tN }, tR: { value: tR }, tE: { value: tE } });
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aoc;varying vec3 vOP;varying vec3 vON;varying vec4 vAO;varying vec3 vNx;varying vec3 vNy;varying vec3 vNz;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;vON=normal;vAO=aoc;vNx=normalMatrix*vec3(1.,0.,0.);vNy=normalMatrix*vec3(0.,1.,0.);vNz=normalMatrix*vec3(0.,0.,1.);');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tA,tN,tR,tE;uniform float uT;uniform vec4 uLamp[12];varying vec3 vOP;varying vec3 vON;varying vec4 vAO;varying vec3 vNx;varying vec3 vNy;varying vec3 vNz;
vec3 BW;vec3 P3;
vec4 tri(sampler2D s){return texture2D(s,P3.zy)*BW.x+texture2D(s,P3.xz)*BW.y+texture2D(s,P3.xy)*BW.z;}`)
            .replace('#include <map_fragment>', `vec3 n0=normalize(vON);BW=pow(abs(n0),vec3(4.));BW/=BW.x+BW.y+BW.z;P3=vOP*.19;
vec3 alb=tri(tA).rgb;float hot=vAO.g;alb=mix(alb,alb*vec3(1.25,.8,.65),hot);diffuseColor.rgb*=alb*mix(.18,1.,vAO.r)*mix(1.,.55,smoothstep(.75,1.,vAO.b));`)
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(tri(tR).g*1.1,.35,1.);')
            .replace('#include <normal_fragment_maps>', `{vec3 nx=texture2D(tN,P3.zy).xyz*2.-1.,ny=texture2D(tN,P3.xz).xyz*2.-1.,nz=texture2D(tN,P3.xy).xyz*2.-1.;
nx=vec3(nx.xy+n0.zy,abs(nx.z)*n0.x);ny=vec3(ny.xy+n0.xz,abs(ny.z)*n0.y);nz=vec3(nz.xy+n0.xy,abs(nz.z)*n0.z);
vec3 on=normalize(nx.zyx*BW.x+ny.xzy*BW.y+nz.xyz*BW.z);normal=normalize(mat3(vNx,vNy,vNz)*on);
vec3 lm=vec3(0.);for(int i=0;i<12;i++){vec3 L=uLamp[i].xyz-vOP;float d2=dot(L,L);lm+=uLamp[i].w*max(dot(on,L*inversesqrt(d2)),0.)/(1.+d2*.09);}
lm*=alb*vec3(1.,.6,.28)*mix(.35,1.,vAO.r);
float pul=.7+.3*sin(uT*1.4+vOP.x*.21+vOP.z*.17);
totalEmissiveRadiance+=tri(tE).rgb*(.25+hot*3.)*pul*1.6+vec3(1.,.25,.05)*hot*hot*.22*alb*pul+lm;}`)
            .replace('#include <emissivemap_fragment>', ''); };
        o.material = m; o.frustumCulled = false; });
      W.add(gl.scene);
      const P = R.P, N = R.N, Lv = R.lava, HC = R.hall.c;
      /* hueco del salto: sin raíl entre el despegue y la caída */
      const sal = R.de('salto')[0], hueco = sal ? [sal.a + 4, sal.b - 4] : [1e9, 1e9], s_ = i => i * R.paso, enHueco = i => s_(i) > hueco[0] && s_(i) < hueco[1];
      /* raíles: perfil en «T» barrido a lo largo de la vía */
      const railGeo = (lado) => { const pos = [], nor = [], uv = [], idx = []; const prof = [[-.035, 0], [.035, 0], [.035, .1], [.06, .1], [.06, .14], [-.06, .14], [-.06, .1], [-.035, .1]];
        let tramo = 0; for (let i = 0; i < N; i++) { if (enHueco(i)) { tramo = 0; continue; }
          const c = P[i].clone().addScaledVector(R.L[i], lado * .55), base = pos.length / 3;
          prof.forEach(([x, y], k) => { const p = c.clone().addScaledVector(R.L[i], x).addScaledVector(R.U[i], y); pos.push(p.x, p.y, p.z); const nn = R.L[i].clone().multiplyScalar(x).addScaledVector(R.U[i], y - .07).normalize(); nor.push(nn.x, nn.y, nn.z); uv.push(k / 8, s_(i) * .5); });
          if (tramo) for (let k = 0; k < 8; k++) { const a = base - 8 + k, b2 = base - 8 + (k + 1) % 8, c2 = base + k, d2 = base + (k + 1) % 8; idx.push(a, c2, b2, b2, c2, d2); } tramo = 1; }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
      const acero = new T.MeshStandardMaterial({ map: hierro.map, roughnessMap: hierro.roughnessMap, color: K(0x9a8a80), metalness: .8, roughness: .55 });
      [-1, 1].forEach(l => W.add(new T.Mesh(railGeo(l), acero)));
      /* traviesas, y en la sala caballetes de madera hasta la lava */
      const o = new T.Object3D(), mb = new T.Matrix4(), ntr = Math.floor(N * R.paso / .85);
      const tg = cajaUV(new T.BoxGeometry(1.6, .13, .24), 1.2), trav = new T.InstancedMesh(tg, madera, ntr); let k = 0;
      for (let j = 0; j < ntr; j++) { const i = Math.min(N - 1, Math.round(j * .85 / R.paso)); if (enHueco(i)) continue; mb.makeBasis(R.L[i], R.U[i], R.F[i].clone().negate()); o.quaternion.setFromRotationMatrix(mb); o.position.copy(P[i]).addScaledVector(R.U[i], -.07); o.scale.set(1, 1, 1); o.updateMatrix(); trav.setMatrixAt(k++, o.matrix); }
      trav.count = k; W.add(trav);
      const vg = cajaUV(new T.BoxGeometry(.24, 1, .24), 1), viga = new T.InstancedMesh(vg, madera, 2400), hg = cajaUV(new T.BoxGeometry(1, .16, .16), 1), trv = new T.InstancedMesh(hg, madera, 2400); let kv = 0, kh = 0;
      for (let i = 0; i < N; i += 8) { if (!R.sala[i] || enHueco(i) || enHueco(Math.min(N - 1, i + 4)) || enHueco(Math.max(0, i - 4))) continue; const p = P[i], h = p.y - .2 - Lv + 2; if (h < 2) continue; const ld = R.L[i].clone().setY(0).normalize();
        [-1, 1].forEach(s => { if (kv >= 2400) return; o.quaternion.setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(ld.x, ld.z)); o.position.set(p.x + ld.x * s * .9, p.y - .2 - h / 2, p.z + ld.z * s * .9); o.scale.set(1, h, 1); o.updateMatrix(); viga.setMatrixAt(kv++, o.matrix); });
        for (let y = p.y - 1.2; y > Lv + 1; y -= 4.5) { if (kh >= 2400) break; o.quaternion.setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(ld.z, -ld.x)); o.position.set(p.x, y, p.z); o.scale.set(2.1, 1, 1); o.updateMatrix(); trv.setMatrixAt(kh++, o.matrix); } }
      viga.count = kv; trv.count = kh; W.add(viga, trv);
      /* lago de lava: dos capas de la textura que fluyen; luces naranjas que respiran */
      const lE = tex('lava_emi', 1), lA = tex('lava_alb', 1); const lm = new T.MeshBasicMaterial({ map: lE });
      lm.onBeforeCompile = sh => { sh.uniforms.uT = U0.uT; sh.uniforms.tB = { value: lA }; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT;uniform sampler2D tB;')
        .replace('#include <map_fragment>', `vec2 u=vUv*9.;u+=.05*vec2(sin(uT*.35+u.y*1.7),cos(uT*.3+u.x*1.3));vec3 a=texture2D(map,u+uT*vec2(.012,.006)).rgb,b=texture2D(map,u*.61-uT*vec2(.007,.011)).rgb,c=texture2D(tB,u*.8+uT*.004).rgb;
float k=max(a.r,b.r);diffuseColor.rgb=c*.35+vec3(1.,.32,.06)*k*2.4+vec3(1.,.8,.4)*pow(k,6.)*3.;`); };
      const lago = new T.Mesh(new T.PlaneGeometry(150, 130), lm); lago.geometry.attributes.uv.needsUpdate = true; lago.rotation.x = -Math.PI / 2; lago.position.set(HC[0], Lv, HC[2]); W.add(lago);
      const luzLava = [[-20, -10], [20, 15], [0, -30], [30, -20]].map(([x, z]) => { const l = new T.PointLight(K(0xff5a1e), 2.2, 95, 1.1); l.position.set(HC[0] + x, Lv + 7, HC[2] + z); W.add(l); return l; });
      /* brasas que suben del lago */
      const NB = 700, bp = new Float32Array(NB * 3), bs = new Float32Array(NB); for (let i = 0; i < NB; i++) { bp.set([HC[0] + (Math.random() - .5) * 110, Lv, HC[2] + (Math.random() - .5) * 95], i * 3); bs[i] = Math.random(); }
      const bG = new T.BufferGeometry(); bG.setAttribute('position', new T.BufferAttribute(bp, 3)); bG.setAttribute('semilla', new T.BufferAttribute(bs, 1));
      const bM = new T.ShaderMaterial({ uniforms: { uT: U0.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: 'uniform float uT;attribute float semilla;varying float vA;void main(){vec3 p=position;float c=fract(semilla*7.3+uT*(.025+semilla*.03));p.y+=c*48.;p.x+=sin(uT*.7+semilla*40.)*2.5*c;p.z+=cos(uT*.6+semilla*31.)*2.5*c;vA=(1.-c)*smoothstep(0.,.08,c);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(60.*(.4+semilla)/-mv.z,1.,9.);gl_Position=projectionMatrix*mv;}',
        fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vec3(1.,.45,.1)*vA*(1.-d*2.)*1.5,1.);}' });
      const brasas = new T.Points(bG, bM); brasas.frustumCulled = false; W.add(brasas);
      /* faroles de mina en los túneles: poste de madera, brazo y cristal encendido; luz barata en el sombreado de la roca */
      const pg = cajaUV(new T.BoxGeometry(.18, 3, .18), 1), postes = new T.InstancedMesh(pg, madera, 60), cg = new T.SphereGeometry(.13, 10, 8), cris = new T.InstancedMesh(cg, new T.MeshBasicMaterial({ color: K(0xffc27a) }), 60); let kp = 0;
      for (let s = 14, lado = 1; s < R.largo - 8 && kp < 60; s += 21, lado = -lado) { const i = Math.round(s / R.paso); if (R.sala[i]) continue; const p = P[i].clone().addScaledVector(R.L[i], lado * 1.55);
        o.quaternion.identity(); o.scale.set(1, 1, 1); o.position.copy(p).add(new T.Vector3(0, 1.3, 0)); o.updateMatrix(); postes.setMatrixAt(kp, o.matrix);
        const lp = p.clone().add(new T.Vector3(0, 2.75, 0)).addScaledVector(R.L[i], -lado * .35); o.position.copy(lp); o.updateMatrix(); cris.setMatrixAt(kp, o.matrix); lamparas.push({ s, p: lp, f: Math.random() * 10 }); kp++; }
      postes.count = cris.count = kp; W.add(postes, cris);
      W.userData.luzLava = luzLava;
      listo = true; ctrl.dispatchEvent(new Event('canplay'));
    })().catch(e => { console.warn('volcán', e); ctrl.dispatchEvent(new Event('error')); });

    /* ---------- reloj del viaje (se maneja como un <video>) ---------- */
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => !!R && t >= R.dur }, duration: { get: () => R ? R.dur : 63 }, currentTime: { get: () => t, set: v => { t = Math.max(0, Math.min(R ? R.dur : 63, v)); } }, readyState: { get: () => listo ? 4 : 0 } });
    const arranca = () => { if (!SN) { SN = sonido(); try { if (typeof menuAud !== 'undefined' && volMus === null) { volMus = menuAud.volume; menuAud.volume = Math.min(volMus, .22); } } catch (e) {} } else try { SN.A.resume(); } catch (e) {} };
    ctrl.play = () => { pausa = false; arranca(); return carga; };
    ctrl.pause = () => { pausa = true; try { SN && SN.A.suspend(); } catch (e) {} };
    pausa = false; arranca();   /* se monta dentro del gesto de elegir: el audio puede arrancar ya */

    /* coreografía: dónde está el viajero en el instante tt (marco del raíl + desvíos del salto, botes y descarrile) */
    const mt = new T.Matrix4(), mr = new T.Matrix4(), ry = new T.Matrix4(), pos = new T.Vector3(), fw = new T.Vector3(), up = new T.Vector3(), sd = new T.Vector3(), qx = new T.Quaternion(), qz = new T.Quaternion();
    let hAnt = 0, vAnt = 0, sAnt = 0, golpeT = 0, aire = false, fuera = 0, sacude = 0;
    function donde(tt) { let lo = 0, hi = R.N - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R.tAc[m] <= tt) lo = m; else hi = m; }
      const f = cl((tt - R.tAc[lo]) / Math.max(1e-6, R.tAc[lo + 1] - R.tAc[lo]), 0, 1), j = lo + 1, s = (lo + f) * R.paso;
      pos.copy(R.P[lo]).lerp(R.P[j], f); fw.copy(R.F[lo]).lerp(R.F[j], f).normalize(); up.copy(R.U[lo]).lerp(R.U[j], f).normalize(); sd.crossVectors(fw, up).normalize(); up.crossVectors(sd, fw).normalize();
      let h = 0, x = 0, cab = 0, bal = 0; aire = false; fuera = 0;
      R.ev.forEach(e => { if (s < e.a || s > e.b) return; const u = (s - e.a) / (e.b - e.a);
        if (e.t === 'salto') { h += e.h * 4 * u * (1 - u); cab += .22 * (1 - 2 * u); bal += .06 * Math.sin(u * TAU); aire = u > .08 && u < .97; }
        else if (e.t === 'botes') { const w = Math.abs(Math.sin(u * Math.PI * 3)) * Math.pow(1 - u, 1.6); h += e.h * w; cab += .05 * Math.sin(u * Math.PI * 6) * (1 - u); }
        else if (e.t === 'descarrila') { const a = ss(0, .14, u) * (1 - ss(.86, 1, u)); fuera = a; x += e.x * a; const sr = s * 1.9; h += a * (.09 * Math.abs(Math.sin(sr)) + .05 * Math.abs(Math.sin(sr * 2.7 + 1))); bal += a * (.16 + .07 * Math.sin(sr * 1.3)); cab += a * .04 * Math.sin(sr * 3.1); }
        else if (e.t === 'freno') { sacude = Math.max(sacude, .5 * (1 - u)); } });
      const v = R.V[lo]; h += .008 * Math.sin(s * 11) * v / 12 + sacude * .01 * Math.sin(tt * 61);
      pos.addScaledVector(up, 1.25 + h).addScaledVector(sd, x);
      qx.setFromAxisAngle(sd, cab); qz.setFromAxisAngle(fw, -bal); fw.applyQuaternion(qx).applyQuaternion(qz); up.applyQuaternion(qx).applyQuaternion(qz); sd.crossVectors(fw, up).normalize();
      mt.makeBasis(sd, up, fw.clone().negate()); mt.setPosition(pos); return { lo, s, h, v }; }

    const M = { ctrl, get dur() { return R ? R.dur : 63; },
      avanza(dt, B) { if (fin) return; U0.uT.value += dt; C.rotation.y = yaw;
        if (MV) { MV.avanza(dt); if ((cuenta += dt) > 6) { cuenta = 0; MV.gesto(['emocion', 'feliz', 'rie', 'aplaude', 'emocion'][Math.floor(Math.random() * 5)]); } }
        if (!listo || !R) return;
        if (!pausa) { t += dt; if (t >= R.dur) { t = R.dur; pausa = true; ctrl.dispatchEvent(new Event('ended')); } }
        const st = donde(t); ry.makeRotationY(-yaw); mr.copy(mt).multiply(ry); W.matrix.copy(mr).invert(); W.matrixWorldNeedsUpdate = true;
        /* impactos: el final de una caída (la altura deja de bajar) */
        const vh = (st.h - hAnt) / Math.max(dt, 1e-3); if (vAnt < -1.2 && vh >= -.2 && st.h < .25) { const i = cl(-vAnt / 9, .2, 1); if (SN) SN.bum(i); chispa(Math.round(40 * i), 0, -.4, 1 + i); sacude = Math.max(sacude, i); if (MV) MV.gesto('rie'); } vAnt = vh; hAnt = st.h; sacude = Math.max(0, sacude - dt * 1.5);
        /* golpes de las juntas del raíl (dos ejes), chirrido en las curvas, roca al ir fuera de la vía, chispas al frenar */
        if (SN) { const sp = st.v / 17, A = SN.A.currentTime; SN.pon(SN.retumbo, aire ? .05 : .25 + sp * .5 + fuera * .4); SN.pon(SN.viento, .04 + sp * sp * .32); SN.pon(SN.roca, fuera * .7);
          SN.pon(SN.chirrido, aire || fuera > .2 ? 0 : cl((1 - Math.abs(R.U[st.lo].y)) * 2.2, 0, 1) * .12 * sp);
          SN.pon(SN.lava, R.sala[st.lo] ? .35 : .04);
          if (!aire && fuera < .2 && Math.floor(st.s / 1.8) !== Math.floor(sAnt / 1.8)) { SN.golpe(.25 + sp * .25, 1700, .05, -.2); setTimeout(() => SN && SN.golpe(.2 + sp * .2, 1500, .05, .2), 1.4 / Math.max(st.v, 1) * 1000); }
          if (R.sala[st.lo] && Math.random() < dt * 4) SN.blup(.12 + Math.random() * .15, Math.random() * 2 - 1);
          if (fuera > .3 && Math.random() < dt * 6) SN.golpe(.3, 300 + Math.random() * 300, .12, Math.random() - .5); }
        if (fuera > .3 && Math.random() < dt * 8) chispa(3, (Math.random() < .5 ? -1 : 1) * .55, -.4, .6);
        if (R.de('freno').some(e => st.s > e.a && st.s < e.b - 4) && Math.random() < dt * 30) { chispa(4, (Math.random() < .5 ? -1 : 1) * .55, (Math.random() < .5 ? -1.15 : .25), .9); if (SN && Math.random() < dt * 12) SN.golpe(.12, 3500, .25, 0); }
        sAnt = st.s;
        /* faroles: los 12 más cercanos, con parpadeo de llama */
        const L = U0.uLamp.value; let n = 0; const cerca = lamparas.filter(l => Math.abs(l.s - st.s) < 70).slice(0, 12);
        cerca.forEach(l => { const fl = .8 + .2 * Math.sin(U0.uT.value * 13 + l.f) * Math.sin(U0.uT.value * 7.3 + l.f * 2); L[n++].set(l.p.x, l.p.y, l.p.z, 9 * fl); }); for (; n < 12; n++) L[n].set(0, -999, 0, 0);
        (W.userData.luzLava || []).forEach((l, i) => { l.intensity = 2.2 * (.8 + .2 * Math.sin(U0.uT.value * (1.1 + i * .3) + i)); });
        /* chispas */
        for (let i = 0; i < NCH; i++) { if (chV2[i] <= 0) continue; chV2[i] -= dt * 1.6; chV[i * 3 + 1] -= 9.8 * dt; chP[i * 3] += chV[i * 3] * dt; chP[i * 3 + 1] += chV[i * 3 + 1] * dt; chP[i * 3 + 2] += chV[i * 3 + 2] * dt; }
        chG.attributes.position.needsUpdate = true; chG.attributes.vida.needsUpdate = true;
        C.children.forEach(o => { if (o.userData.rueda) o.rotation.x -= st.v * dt / .2; });
        if (B && S.fog) { const g = (B[0] + B[1] + B[2]) / 3; S.fog.density = .02 - g * .002; } },
      recentra(a) { yaw = a; },
      quita() { fin = true; if (MV) MV.quita(); if (SN) SN.para(); SN = null; try { if (volMus !== null && typeof menuAud !== 'undefined') menuAud.volume = volMus; } catch (e) {}
        S.remove(W, C); S.fog = null; const ya = new Set(); [W, C].forEach(G0 => G0.traverse(o => { if (o.geometry && !ya.has(o.geometry)) { ya.add(o.geometry); o.geometry.dispose(); } if (o.material) [].concat(o.material).forEach(m => m.dispose()); })); texs.forEach(x => x.dispose()); } };
    return M; }

  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => id === 'volcan' ? monta(S, op) : montaAntes(id, S, op);
  ORMUNDOS.lista.unshift({ id: 'volcan', titulo: 'VOLCÁN', sub: 'Vagoneta de mina por dentro de un volcán', poster: poster() });
  ORMUNDOS.volcan = { monta, prepara };
})();
