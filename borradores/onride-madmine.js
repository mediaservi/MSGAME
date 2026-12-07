/* OnRide · MADMINE — tren minero de aventura: cañón del Oeste, mina de gemas con derrumbe, pozo en espiral y mundo subterráneo
   Se cuelga de ORMUNDOS (onride-mundos.js): ORMUNDOS.monta('madmine', escena, { mevi, raiz, R, cam }) → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }
   Recursos en packs/onride/madmine/: mina.glb (terreno + galerías + caverna; color de vértice r = oclusión, g = cielo abierto, b = caverna),
   ruta.json (muestras cada 0,5 m con marco, velocidad, zona 0 cañón · 1 mina · 2 pozo · 3 caverna, y eventos), props.json (atrezo colocado sobre la roca),
   tex/*.jpg (arenisca, roca de mina, roca de caverna con vetas). Generado con fuentes/onride-madmine/. La vagoneta es la de VULKAN (ORMUNDOS.vagoneta), con una propia de reserva. */
(function () {
  if (!window.ORMUNDOS) return;
  const TAU = Math.PI * 2, cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const VER = '41.2';
  const GEMA = [0x34e8ff, 0xff4fd8, 0xffb42a, 0x5dff8a];

  function poster() { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d');
    let g = x.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#2c5f9e'); g.addColorStop(.5, '#f2a96a'); g.addColorStop(1, '#7a3018'); x.fillStyle = g; x.fillRect(0, 0, 480, 280);
    x.fillStyle = '#a8492a'; x.beginPath(); x.moveTo(0, 280); x.lineTo(0, 120); x.lineTo(70, 118); x.lineTo(80, 150); x.lineTo(150, 150); x.lineTo(160, 96); x.lineTo(260, 92); x.lineTo(270, 130); x.lineTo(480, 128); x.lineTo(480, 280); x.fill();
    x.fillStyle = '#6e2a16'; for (let i = 0; i < 6; i++) x.fillRect(0, 160 + i * 18, 480, 4);
    x.fillStyle = '#1a0d08'; x.beginPath(); x.arc(330, 230, 52, Math.PI, 0); x.lineTo(382, 280); x.lineTo(278, 280); x.fill();
    x.fillStyle = '#6b4424'; x.fillRect(272, 172, 12, 108); x.fillRect(376, 172, 12, 108); x.fillRect(266, 168, 128, 12);
    GEMA.forEach((c, i) => { x.fillStyle = '#' + c.toString(16).padStart(6, '0'); x.shadowColor = x.fillStyle; x.shadowBlur = 14; x.beginPath(); const cx = 300 + i * 18, cy = 258 - (i % 2) * 10; x.moveTo(cx, cy - 14); x.lineTo(cx + 6, cy); x.lineTo(cx, cy + 8); x.lineTo(cx - 6, cy); x.fill(); });
    x.shadowBlur = 0; x.strokeStyle = '#3a2a20'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 262); x.quadraticCurveTo(150, 200, 300, 268); x.stroke();
    x.fillStyle = '#fff'; x.font = '900 50px Russo, sans-serif'; x.textAlign = 'center'; x.shadowColor = '#ff7a1a'; x.shadowBlur = 16; x.fillText('MADMINE', 200, 70);
    x.shadowBlur = 0; x.font = '400 19px "Share Tech Mono", monospace'; x.fillStyle = '#ffe2c0'; x.fillText('TREN MINERO · 3D', 200, 96); return cv.toDataURL('image/jpeg', .86); }

  function prepara(T, r) { const N = r.V.length, v3 = (a, i) => new T.Vector3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]);
    const P = [], F = [], U = [], Lt = [], tAc = new Float32Array(N); for (let i = 0; i < N; i++) { P.push(v3(r.P, i)); F.push(v3(r.F, i).normalize()); U.push(v3(r.U, i).normalize()); Lt.push(new T.Vector3().crossVectors(F[i], U[i]).normalize()); }
    for (let i = 1; i < N; i++) tAc[i] = tAc[i - 1] + r.paso / Math.max(.4, (r.V[i] + r.V[i - 1]) / 2);
    const ev = r.ev, E = {}; ev.forEach(e => { E[e.t] = e; });
    return { N, P, F, U, L: Lt, V: r.V, zona: r.zona, paso: r.paso, tAc, dur: tAc[N - 1], ev, E, cav: r.hall, mar: r.mar, mesa: r.mesa, largo: r.L }; }
  function cajaUV(g, k) { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      if (ax >= ay && ax >= az) uv.setXY(i, p.getZ(i) * k, p.getY(i) * k); else if (ay >= az) uv.setXY(i, p.getX(i) * k, p.getZ(i) * k); else uv.setXY(i, p.getX(i) * k, p.getY(i) * k); } uv.needsUpdate = true; return g; }

  /* ---------- sonido procedural ---------- */
  function sonido() { let A; try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } try { A.resume(); } catch (e) {}
    const M = A.createGain(); M.gain.value = .9; M.connect(A.destination);
    const nb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const br = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), e = br.getChannelData(0); let b = 0; for (let i = 0; i < e.length; i++) { b = (b + .02 * (Math.random() * 2 - 1)) / 1.02; e[i] = b * 3.5; }
    const capa = (buf, tipo, f, q) => { const s = A.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); const fl = A.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q || .7; const g = A.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(M); return { g, fl }; };
    const retumbo = capa(br, 'lowpass', 110), viento = capa(nb, 'bandpass', 700, .4), chirrido = capa(nb, 'bandpass', 3100, 9), derr = capa(br, 'lowpass', 420), agua = capa(nb, 'lowpass', 520), eco = capa(nb, 'bandpass', 240, .8);
    const golpe = (vol, f0, dur, pan) => { const t = A.currentTime, s = A.createBufferSource(); s.buffer = nb; const fl = A.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = f0; fl.Q.value = 1.4; const g = A.createGain(), p = A.createStereoPanner(); p.pan.value = pan || 0;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(fl); fl.connect(g); g.connect(p); p.connect(M); s.start(t, Math.random()); s.stop(t + dur + .05); };
    const bum = vol => { const t = A.currentTime, o = A.createOscillator(), g = A.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(30, t + .45); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .6); o.connect(g); g.connect(M); o.start(t); o.stop(t + .65); golpe(vol * .9, 380, .4); golpe(vol * .4, 2200, .15); };
    const campana = (vol, pan) => { const t = A.currentTime, f = [880, 1175, 1318, 1568, 1760, 2093][Math.floor(Math.random() * 6)], p = A.createStereoPanner(); p.pan.value = pan; p.connect(M);
      [1, 2.76, 5.4].forEach((k, j) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(vol / (j + 1), t); g.gain.exponentialRampToValueAtTime(.0008, t + 2.2 / (j + 1)); o.connect(g); g.connect(p); o.start(t); o.stop(t + 2.3); }); };
    const gota = (vol, pan) => { const t = A.currentTime, o = A.createOscillator(), g = A.createGain(), p = A.createStereoPanner(); p.pan.value = pan; const f = 900 + Math.random() * 900; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.2, t + .05);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .09); o.connect(g); g.connect(p); p.connect(M); o.start(t); o.stop(t + .1); };
    const pon = (c, v) => c.g.gain.setTargetAtTime(v, A.currentTime, .1);
    return { A, retumbo, viento, chirrido, derr, agua, eco, golpe, bum, campana, gota, pon, para() { try { M.gain.setTargetAtTime(0, A.currentTime, .1); setTimeout(() => A.close(), 400); } catch (e) {} } }; }

  function monta(S, op) { op = op || {}; const T = THREE, raiz = op.raiz || '../', B = raiz + 'packs/onride/madmine/', q = '?v=' + VER, BV = raiz + 'packs/onride/madmine/tex/';
    const K = h => { const c = new T.Color(h); return T.sRGBEncoding ? c.convertSRGBToLinear() : c; };
    const W = new T.Group(); W.matrixAutoUpdate = false; S.add(W); const C = new T.Group(); S.add(C);
    const NIEB = { ext: K(0xe9b98e), mina: K(0x140d08), cav: K(0x0b1830) }, colF = new T.Color();
    S.background = NIEB.ext.clone(); S.fog = new T.FogExp2(NIEB.ext.clone(), .004);
    const TL = new T.TextureLoader(), texs = [], tira = [];
    const tex = (url, srgb) => { const t = TL.load(url + q); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb && T.sRGBEncoding) t.encoding = T.sRGBEncoding; texs.push(t); return t; };
    const U0 = { uT: { value: 0 }, uLamp: { value: Array.from({ length: 12 }, () => new T.Vector4(0, -999, 0, 0)) } };
    let R = null, PR = null, listo = false, fin = false, t = 0, pausa = true, yaw = 0, cuenta = 0, MV = null, SN = null, volMus = null;
    let wExt = 1, wCav = 0; const lamparas = [], rocas = [], marcosCaen = [];

    /* ---------- la vagoneta: tablones con flejes de hierro remachados, ruedas y farol delantero ---------- */
    const madera = new T.MeshStandardMaterial({ map: tex(BV + 'madera_alb.jpg', 1), normalMap: tex(BV + 'madera_nor.jpg'), roughnessMap: tex(BV + 'madera_rug.jpg'), roughness: 1, metalness: 0 });
    const hierro = new T.MeshStandardMaterial({ map: tex(BV + 'hierro_alb.jpg', 1), normalMap: tex(BV + 'hierro_nor.jpg'), roughnessMap: tex(BV + 'hierro_rug.jpg'), roughness: 1, metalness: .55 });
    let foco, ruedas = [], vagon = null;
    const vagonPropio = () => { const G0 = new T.Group(); C.add(G0); vagon = G0;
    { const C = G0; const caja = (w, h, d, m, x, y, z, rx, rz, k) => { const g = cajaUV(new T.BoxGeometry(w, h, d), k || 1.6), o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx || 0, 0, rz || 0); C.add(o); return o; };
      const Y0 = -1.0, H = .52, Z0 = -1.45, Z1 = .55, LZ = Z1 - Z0, ZC = (Z0 + Z1) / 2, AN = .62, AB = .55;
      caja(AB * 2, .06, LZ, madera, 0, Y0, ZC);
      [-1, 1].forEach(s => { caja(.06, H, LZ, madera, s * (AB + .04), Y0 + H / 2, ZC, 0, -s * .12); caja(.07, .07, LZ + .1, hierro, s * (AN + .02), Y0 + H + .01, ZC);
        [Z0 + .05, ZC, Z1 - .05].forEach(z => caja(.075, H + .04, .09, hierro, s * (AB + .08), Y0 + H / 2, z, 0, -s * .12)); });
      [Z0, Z1].forEach(z => { caja(AB * 2 + .14, H, .06, madera, 0, Y0 + H / 2, z); caja(AN * 2 + .1, .07, .07, hierro, 0, Y0 + H + .01, z); caja(.09, H + .04, .075, hierro, 0, Y0 + H / 2, z + (z < 0 ? -.035 : .035)); });
      const rem = new T.InstancedMesh(new T.SphereGeometry(.018, 6, 4), hierro, 120), o = new T.Object3D(); let k = 0;
      [-1, 1].forEach(s => [Z0 + .05, ZC, Z1 - .05].forEach(z => { for (let j = 0; j < 4; j++) { o.position.set(s * (AB + .13 + (j / 3) * H * .12), Y0 + .07 + j * (H - .1) / 3, z); o.updateMatrix(); rem.setMatrixAt(k++, o.matrix); } }));
      for (let i = 0; i < 14; i++) [-1, 1].forEach(s => { o.position.set(s * (AN + .06), Y0 + H + .01, Z0 + i / 13 * LZ); o.updateMatrix(); rem.setMatrixAt(k++, o.matrix); }); rem.count = k; C.add(rem);
      const rg = new T.CylinderGeometry(.2, .2, .09, 20); rg.rotateZ(Math.PI / 2);
      [[-1, Z0 + .3], [1, Z0 + .3], [-1, Z1 - .3], [1, Z1 - .3]].forEach(([s, z]) => { const r = new T.Mesh(rg, hierro); r.position.set(s * .55, -1.05, z); r.userData.rueda = 1; C.add(r); });
      const farol = new T.Mesh(new T.CylinderGeometry(.07, .08, .16, 12), new T.MeshBasicMaterial({ color: K(0xffd9a0) })); farol.position.set(.42, Y0 + H + .14, Z0 - .02); C.add(farol);
      foco.position.copy(farol.position); C.children.forEach(o => { if (o.userData.rueda) ruedas.push(o); }); } };
    foco = new T.SpotLight(K(0xffd2a0), 0, 55, .55, .65, 1.3); foco.position.set(.42, -.3, -1.45); foco.target.position.set(.2, -1.4, -14); C.add(foco, foco.target);
    /* la misma vagoneta que VULKAN (ORMUNDOS.vagoneta); si no está o falla, una propia */
    let ySuelo = -.98;
    if (ORMUNDOS.vagoneta) ORMUNDOS.vagoneta(T, { raiz, R: op.R, lampara: true }).then(G => { if (fin) { G.userData.quita && G.userData.quita(); return; } C.add(G); vagon = G; ruedas = G.userData.ruedas || []; if (G.userData.foco) foco.position.copy(G.userData.foco); ySuelo = -.82; if (MV) MV.piv.position.y = ySuelo; }).catch(e => { console.warn('vagoneta común', e); if (!fin) vagonPropio(); });
    else vagonPropio();
    const hemiC = new T.HemisphereLight(K(0x7a5a48), K(0x161010), .3); C.add(hemiC);
    if (op.mevi) op.mevi(C).then(m => { MV = m; if (fin) m.quita(); else { m.piv.position.set(0, ySuelo, -1.15); m.piv.scale.set(-.72, .72, .72); m.gira(0); m.gesto('emocion'); } }).catch(() => {});

    /* ---------- partículas en el espacio de la vagoneta: chispas y polvo ---------- */
    const NCH = 300, chP = new Float32Array(NCH * 3), chV = new Float32Array(NCH * 3), chVi = new Float32Array(NCH), chT = new Float32Array(NCH); let chI = 0;
    const chG = new T.BufferGeometry(); chG.setAttribute('position', new T.BufferAttribute(chP, 3)); chG.setAttribute('vida', new T.BufferAttribute(chVi, 1)); chG.setAttribute('tipo', new T.BufferAttribute(chT, 1));
    const chM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float vida;attribute float tipo;varying float vV;varying float vT;void main(){vV=vida;vT=tipo;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp((tipo>.5?90.:22.)*vida/-mv.z,1.,tipo>.5?60.:14.);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'varying float vV;varying float vT;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vV<=0.)discard;vec3 c=vT>.5?vec3(.42,.34,.26)*vV*.35:mix(vec3(1.,.3,.05),vec3(1.,.9,.6),vV)*1.6;gl_FragColor=vec4(c*(1.-d*2.),1.);}' });
    const chPts = new T.Points(chG, chM); chPts.frustumCulled = false; C.add(chPts);
    const chispa = (n, x, z, fuerza, polvo) => { for (let k = 0; k < n; k++) { const i = chI = (chI + 1) % NCH; chP.set([x + (Math.random() - .5) * (polvo ? 2 : .1), polvo ? Math.random() * 2 - .5 : -1.2, z], i * 3);
      chV.set(polvo ? [(Math.random() - .5) * 2, (Math.random() - .2) * 1.2, 2 + Math.random() * 4] : [(Math.random() - .5) * 2.2 * fuerza, Math.random() * 2.2 * fuerza, 3 + Math.random() * 5 * fuerza], i * 3); chVi[i] = 1; chT[i] = polvo ? 1 : 0; } };

    /* ---------- carga del mundo ---------- */
    const carga = (async () => {
      if (!T.GLTFLoader) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + 'lib/gltf.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
      const [ruta, props, gl] = await Promise.all([fetch(B + 'ruta.json' + q).then(r => r.json()), fetch(B + 'props.json' + q).then(r => r.json()), new Promise((ok, ko) => new T.GLTFLoader().load(B + 'mina.glb' + q, ok, undefined, ko))]);
      if (fin) return; R = prepara(T, ruta); PR = props; const P = R.P, N = R.N, E = R.E, MAR = R.mar, CC = R.cav.c, CR = R.cav.r;
      /* cielo del Oeste (solo se ve fuera) */
      { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 512; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#1f4f8f'); g.addColorStop(.42, '#6ea0d0'); g.addColorStop(.5, '#f3c493'); g.addColorStop(.56, '#e9b98e'); g.addColorStop(1, '#5a2c18'); x.fillStyle = g; x.fillRect(0, 0, 8, 512);
        const tx = new T.CanvasTexture(cv); if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding; tira.push(tx); const cielo = new T.Mesh(new T.SphereGeometry(1400, 32, 16), new T.MeshBasicMaterial({ map: tx, side: T.BackSide, fog: false, depthWrite: false })); cielo.renderOrder = -2; cielo.position.y = 60; W.add(cielo);
        const sv = document.createElement('canvas'); sv.width = sv.height = 128; const y = sv.getContext('2d'), sg = y.createRadialGradient(64, 64, 4, 64, 64, 64); sg.addColorStop(0, 'rgba(255,250,230,1)'); sg.addColorStop(.25, 'rgba(255,220,150,.9)'); sg.addColorStop(1, 'rgba(255,180,90,0)'); y.fillStyle = sg; y.fillRect(0, 0, 128, 128);
        const st = new T.CanvasTexture(sv); tira.push(st); const sol = new T.Mesh(new T.PlaneGeometry(260, 260), new T.MeshBasicMaterial({ map: st, transparent: true, fog: false, depthWrite: false, blending: T.AdditiveBlending })); sol.position.set(-520, 360, -900); sol.lookAt(0, 0, 0); sol.renderOrder = -1; W.add(sol);
        /* cerros lejanos en anillo */
        const g2 = new T.CylinderGeometry(1, 1.15, 1, 7); const mm = new T.InstancedMesh(g2, new T.MeshLambertMaterial({ color: K(0xa65532) }), 26), o = new T.Object3D();
        for (let k = 0; k < 26; k++) { const a = k / 26 * TAU + Math.sin(k * 3.1) * .1, r = 420 + (k * 97 % 260), h = 40 + (k * 53 % 70), w = 50 + (k * 71 % 90); o.position.set(Math.cos(a) * r, h / 2 - 2, -150 + Math.sin(a) * r); o.scale.set(w, h, w * .8); o.rotation.y = a; o.updateMatrix(); mm.setMatrixAt(k, o.matrix); } W.add(mm); }
      const sol = new T.DirectionalLight(K(0xffe2b8), 2.1); sol.position.set(-.5, .75, -.45); const hemi = new T.HemisphereLight(K(0x9cc4ff), K(0x8a5030), .75); W.add(sol, hemi); W.userData.sol = sol; W.userData.hemi = hemi;
      /* terreno y mina: triplanar con tres juegos de texturas según la zona (cañón al aire, galería, caverna) */
      const tAa = tex(B + 'tex/arenisca_alb.jpg', 1), tAn = tex(B + 'tex/arenisca_nor.jpg'), tAr = tex(B + 'tex/arenisca_rug.jpg'), tMa = tex(B + 'tex/mina_alb.jpg', 1), tMn = tex(B + 'tex/mina_nor.jpg'), tMr = tex(B + 'tex/mina_rug.jpg');
      const tGa = tex(B + 'tex/geoda_alb.jpg', 1), tGn = tex(B + 'tex/geoda_nor.jpg'), tGe = tex(B + 'tex/geoda_emi.jpg');
      gl.scene.traverse(o => { if (!o.isMesh) return; const g = o.geometry; if (g.attributes.color) { g.setAttribute('aoc', g.attributes.color); g.deleteAttribute('color'); }
        const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
        m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U0, { tAa: { value: tAa }, tAn: { value: tAn }, tAr: { value: tAr }, tMa: { value: tMa }, tMn: { value: tMn }, tMr: { value: tMr }, tGa: { value: tGa }, tGn: { value: tGn }, tGe: { value: tGe }, uMesa: { value: R.mesa }, uMar: { value: MAR } });
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aoc;varying vec3 vOP;varying vec3 vON;varying vec4 vAO;varying vec3 vNx;varying vec3 vNy;varying vec3 vNz;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;vON=normal;vAO=aoc;vNx=normalMatrix*vec3(1.,0.,0.);vNy=normalMatrix*vec3(0.,1.,0.);vNz=normalMatrix*vec3(0.,0.,1.);');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tAa,tAn,tAr,tMa,tMn,tMr,tGa,tGn,tGe;uniform float uT,uMesa,uMar;uniform vec4 uLamp[12];varying vec3 vOP;varying vec3 vON;varying vec4 vAO;varying vec3 vNx;varying vec3 vNy;varying vec3 vNz;
vec3 BW;vec3 P3;
vec4 tri(sampler2D s){return texture2D(s,P3.zy)*BW.x+texture2D(s,P3.xz)*BW.y+texture2D(s,P3.xy)*BW.z;}
vec3 triN(sampler2D s,vec3 n0){vec3 nx=texture2D(s,P3.zy).xyz*2.-1.,ny=texture2D(s,P3.xz).xyz*2.-1.,nz=texture2D(s,P3.xy).xyz*2.-1.;
nx=vec3(nx.xy+n0.zy,abs(nx.z)*n0.x);ny=vec3(ny.xy+n0.xz,abs(ny.z)*n0.y);nz=vec3(nz.xy+n0.xy,abs(nz.z)*n0.z);return nx.zyx*BW.x+ny.xzy*BW.y+nz.xyz*BW.z;}`)
            .replace('#include <map_fragment>', `vec3 n0=normalize(vON);BW=pow(abs(n0),vec3(4.));BW/=BW.x+BW.y+BW.z;P3=vOP*.15;
float wE=max(smoothstep(.3,.8,vAO.g),step(uMesa+2.,vOP.z)*step(-3.,vOP.y));float wC=vAO.b*(1.-wE);float wM=max(0.,1.-wE-wC);
vec3 alb=vec3(0.);float rg=0.;vec3 nn=vec3(0.);vec3 emiC=vec3(0.);
if(wE>.01){P3=vec3(vOP.x,vOP.y*1.8,vOP.z)*.11;vec3 a=tri(tAa).rgb;float st=fract(vOP.y*.17+.12*sin(vOP.x*.045)+.1*sin(vOP.z*.06));
vec3 band=mix(vec3(1.06,.8,.62),vec3(.78,.42,.28),smoothstep(.15,.45,st));band=mix(band,vec3(1.18,.98,.78),smoothstep(.72,.92,st));band=mix(band,vec3(.62,.34,.24),smoothstep(.95,1.,st));
alb+=a*band*wE;rg+=tri(tAr).g*wE;nn+=triN(tAn,n0)*wE;P3=vOP*.15;}
if(wM>.01){P3=vOP*.09;alb+=tri(tMa).rgb*wM;rg+=tri(tMr).g*wM;nn+=triN(tMn,n0)*wM;P3=vOP*.15;}
if(wC>.01){alb+=tri(tGa).rgb*wC;rg+=.6*wC;nn+=triN(tGn,n0)*wC;float e=tri(tGe).r;vec3 hue=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+vOP.x*.013+vOP.z*.011));emiC=e*hue*wC*(1.6+.7*sin(uT*1.3+vOP.y*.4))+alb*hue*wC*.18;}
rg*=mix(1.,.45,smoothstep(uMar+7.,uMar,vOP.y)*wC);
diffuseColor.rgb*=alb*mix(.14,1.,vAO.r);`)
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rg,.25,1.);')
            .replace('#include <normal_fragment_maps>', `{vec3 on=normalize(nn);normal=normalize(mat3(vNx,vNy,vNz)*on);
vec3 lm=vec3(0.);for(int i=0;i<12;i++){vec3 L=uLamp[i].xyz-vOP;float d2=dot(L,L);lm+=uLamp[i].w*max(dot(on,L*inversesqrt(d2)),0.)/(1.+d2*.09);}
totalEmissiveRadiance+=lm*alb*vec3(1.,.62,.3)*mix(.35,1.,vAO.r)+emiC;}`)
            .replace('#include <emissivemap_fragment>', ''); };
        o.material = m; o.frustumCulled = false; });
      W.add(gl.scene);
      /* vía: perfil en «T»; hueco del salto */
      const sal = E.salto, hueco = [sal.a + 3, sal.b - 3], s_ = i => i * R.paso, enHueco = i => s_(i) > hueco[0] && s_(i) < hueco[1];
      const railGeo = lado => { const pos = [], uv = [], idx = [], prof = [[-.035, 0], [.035, 0], [.035, .1], [.06, .1], [.06, .14], [-.06, .14], [-.06, .1], [-.035, .1]]; let tramo = 0;
        for (let i = 0; i < N; i++) { if (enHueco(i)) { tramo = 0; continue; } const c = P[i].clone().addScaledVector(R.L[i], lado * .55), base = pos.length / 3;
          prof.forEach(([x, y], k) => { const p = c.clone().addScaledVector(R.L[i], x).addScaledVector(R.U[i], y); pos.push(p.x, p.y, p.z); uv.push(k / 8, s_(i) * .5); });
          if (tramo) for (let k = 0; k < 8; k++) { const a = base - 8 + k, b2 = base - 8 + (k + 1) % 8, c2 = base + k, d2 = base + (k + 1) % 8; idx.push(a, c2, b2, b2, c2, d2); } tramo = 1; }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
      const acero = new T.MeshStandardMaterial({ map: hierro.map, roughnessMap: hierro.roughnessMap, color: K(0x9a8a80), metalness: .8, roughness: .55 });
      [-1, 1].forEach(l => W.add(new T.Mesh(railGeo(l), acero)));
      const o = new T.Object3D(), mb = new T.Matrix4(), ntr = Math.floor(N * R.paso / .85), up = new T.Vector3(0, 1, 0);
      const trav = new T.InstancedMesh(cajaUV(new T.BoxGeometry(1.6, .13, .24), 1.2), madera, ntr); let k = 0;
      for (let j = 0; j < ntr; j++) { const i = Math.min(N - 1, Math.round(j * .85 / R.paso)); if (enHueco(i)) continue; mb.makeBasis(R.L[i], R.U[i], R.F[i].clone().negate()); o.quaternion.setFromRotationMatrix(mb); o.position.copy(P[i]).addScaledVector(R.U[i], -.07); o.scale.set(1, 1, 1); o.updateMatrix(); trav.setMatrixAt(k++, o.matrix); }
      trav.count = k; W.add(trav);
      /* cadena de la subida: tira animada entre los raíles */
      { const cv = document.createElement('canvas'); cv.width = 32; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#222'; x.fillRect(0, 0, 32, 128); x.strokeStyle = '#9a9aa0'; x.lineWidth = 5; for (let y = 0; y < 128; y += 32) { x.strokeRect(9, y + 3, 14, 26); }
        const tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tira.push(tx); const a = Math.round(E.cadena.a / R.paso), b = Math.round(E.cadena.b / R.paso), pos = [], uv = [], idx = [];
        for (let i = a; i <= b; i++) { const c = P[i].clone().addScaledVector(R.U[i], .03); [-.09, .09].forEach((x, k2) => { const p = c.clone().addScaledVector(R.L[i], x); pos.push(p.x, p.y, p.z); uv.push(k2, (i - a) * R.paso / .6); }); if (i > a) { const n = (i - a) * 2; idx.push(n - 2, n - 1, n, n - 1, n + 1, n); } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
        const cad = new T.Mesh(g, new T.MeshStandardMaterial({ map: tx, metalness: .6, roughness: .5 })); W.add(cad); W.userData.cadena = tx; }
      /* caballetes de madera hasta el suelo (subida, pozo, puente sobre el mar) */
      const viga = new T.InstancedMesh(cajaUV(new T.BoxGeometry(.24, 1, .24), 1), madera, 1400), trv = new T.InstancedMesh(cajaUV(new T.BoxGeometry(1, .16, .16), 1), madera, 1400); let kv = 0, kh = 0;
      props.suelo.forEach((gy, j) => { const i = j * 6; if (gy === null || i >= N || enHueco(i)) return; const p = P[i]; let suelo = Math.max(gy, R.zona[i] === 3 ? MAR - 3 : -999); const h = p.y - .2 - suelo; if (h < 1.3) return; const ld = R.L[i].clone().setY(0).normalize();
        [-1, 1].forEach(s => { if (kv >= 1400) return; o.quaternion.setFromAxisAngle(up, Math.atan2(ld.x, ld.z)); o.position.set(p.x + ld.x * s * .9, p.y - .2 - h / 2, p.z + ld.z * s * .9); o.scale.set(1, h, 1); o.updateMatrix(); viga.setMatrixAt(kv++, o.matrix); });
        for (let y = p.y - 1.1; y > suelo + .8; y -= 4) { if (kh >= 1400) break; o.quaternion.setFromAxisAngle(up, Math.atan2(ld.z, -ld.x)); o.position.set(p.x, y, p.z); o.scale.set(2.1, 1, 1); o.updateMatrix(); trv.setMatrixAt(kh++, o.matrix); } });
      viga.count = kv; trv.count = kh; W.add(viga, trv);
      /* estación de salida: andén de tablones con tejado y cartel */
      { const est = new T.Group(), p0 = P[16], a0 = Math.atan2(-R.F[16].x, -R.F[16].z); est.position.copy(p0); est.rotation.y = a0;
        const tab = new T.Mesh(cajaUV(new T.BoxGeometry(3.2, .3, 22), 1), madera); tab.position.set(2.6, -.2, 0); est.add(tab);
        for (let z = -10; z <= 10; z += 5) { const po = new T.Mesh(cajaUV(new T.BoxGeometry(.22, 4, .22), 1), madera); po.position.set(4, 1.8, z); est.add(po); }
        const tej = new T.Mesh(cajaUV(new T.BoxGeometry(4.4, .15, 23), 1), madera); tej.position.set(2.8, 3.9, 0); tej.rotation.z = .12; est.add(tej);
        const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#3a2412'; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#c9a36a'; x.lineWidth = 6; x.strokeRect(6, 6, 500, 116);
        x.fillStyle = '#ffd89a'; x.font = '900 72px Russo, sans-serif'; x.textAlign = 'center'; x.fillText('MADMINE', 256, 88); const ct = new T.CanvasTexture(cv); if (T.sRGBEncoding) ct.encoding = T.sRGBEncoding; tira.push(ct);
        const cart = new T.Mesh(new T.PlaneGeometry(4, 1), new T.MeshStandardMaterial({ map: ct, roughness: .8 })); cart.position.set(-1.2, 3.6, -14); est.add(cart);
        const pc = new T.Mesh(cajaUV(new T.BoxGeometry(.2, 4.2, .2), 1), madera); pc.position.set(-1.2, 1.6, -13.9); est.add(pc); W.add(est); }
      /* boca de la mina: marco grueso de vigas */
      const marcoG = (() => { const g1 = cajaUV(new T.BoxGeometry(.3, 4.6, .3), 1), g2 = cajaUV(new T.BoxGeometry(4.8, .34, .34), 1); return [g1, g2]; })();
      const NM = props.marcos.length + 1, poste = new T.InstancedMesh(marcoG[0], madera, NM * 2), dintel = new T.InstancedMesh(marcoG[1], madera, NM); let kp = 0, kd = 0;
      const ponMarco = (i, esc, cae) => { const p = P[i], fw = R.F[i].clone().setY(0).normalize(), ld = new T.Vector3(-fw.z, 0, fw.x), base = new T.Group(); base.position.copy(p); base.rotation.y = Math.atan2(-fw.x, -fw.z); base.updateMatrixWorld();
        const mats = []; [-1, 1].forEach(s => { o.position.set(s * 2.15 * esc, 2.1, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(esc); o.updateMatrix(); mats.push({ im: poste, k: kp++, m: base.matrixWorld.clone().multiply(o.matrix.clone()) }); });
        o.position.set(0, 4.4 * esc, 0); o.scale.setScalar(esc); o.updateMatrix(); mats.push({ im: dintel, k: kd++, m: base.matrixWorld.clone().multiply(o.matrix.clone()) });
        mats.forEach(x => x.im.setMatrixAt(x.k, x.m)); if (cae) marcosCaen.push({ s: i * R.paso, base: base.matrixWorld.clone(), mats, esc, lado: Math.random() < .5 ? -1 : 1, t: 0 }); };
      ponMarco(Math.round(E.portal.a / R.paso), 1.25, false); props.marcos.forEach(([i, c]) => ponMarco(i, 1, !!c)); poste.count = kp; dintel.count = kd; W.add(poste, dintel); W.userData.poste = poste; W.userData.dintel = dintel;
      /* faroles (luz barata en la roca) */
      const fg = new T.SphereGeometry(.12, 10, 8), fcr = new T.InstancedMesh(fg, new T.MeshBasicMaterial({ color: K(0xffc27a) }), props.faroles.length); props.faroles.forEach((f, j) => { o.position.set(f[0], f[1], f[2]); o.scale.setScalar(1); o.rotation.set(0, 0, 0); o.updateMatrix(); fcr.setMatrixAt(j, o.matrix);
        let best = 0, bd = 1e9; for (let i = 0; i < N; i += 4) { const d = P[i].distanceToSquared(o.position); if (d < bd) { bd = d; best = i; } } lamparas.push({ s: best * R.paso, p: new T.Vector3(f[0], f[1], f[2]), f: Math.random() * 10 }); }); W.add(fcr);
      /* cristales: gemas pequeñas de la mina y cristales gigantes de la caverna (prismas hexagonales con punta) */
      const crisG = new T.LatheGeometry([new T.Vector2(0, -.15), new T.Vector2(1, 0), new T.Vector2(1, .72), new T.Vector2(0, 1)], 6); crisG.computeVertexNormals();
      const crisM = GEMA.map(c => new T.MeshStandardMaterial({ color: K(c), emissive: K(c), emissiveIntensity: 1.3, roughness: .15, metalness: .1, transparent: true, opacity: .92 }));
      const grupos = GEMA.map((c, j) => new T.InstancedMesh(crisG, crisM[j], props.gemas.filter(g => g[8] === j).length + props.cristales.filter(g => g[8] === j).length)); const kg = [0, 0, 0, 0], qq = new T.Quaternion();
      [...props.gemas, ...props.cristales].forEach(g => { const col = g[8]; qq.setFromUnitVectors(up, new T.Vector3(g[3], g[4], g[5])); o.quaternion.copy(qq); o.position.set(g[0], g[1], g[2]); o.scale.set(g[7], g[6], g[7]); o.updateMatrix(); grupos[col].setMatrixAt(kg[col]++, o.matrix); });
      grupos.forEach(gm => W.add(gm)); W.userData.crisM = crisM;
      /* setas gigantes con puntos que brillan */
      { const pie = new T.LatheGeometry([new T.Vector2(.16, 0), new T.Vector2(.11, .5), new T.Vector2(.1, .85), new T.Vector2(.14, .9)], 14), som = new T.SphereGeometry(1, 24, 12, 0, TAU, 0, Math.PI * .5); som.scale(.62, .34, .62); som.translate(0, .86, 0);
        const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { x.fillStyle = '#fff'; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 12, 0, TAU); x.fill(); } const pt = new T.CanvasTexture(cv); tira.push(pt);
        const cols = [[0x7a2fb0, 0x6dff9a], [0x2a6fd0, 0x7af0ff], [0xc0306a, 0xffd36a]];
        cols.forEach(([cc, ce], j) => { const lis = props.setas.filter(s => s[5] === j); if (!lis.length) return; const mp = new T.InstancedMesh(pie, new T.MeshStandardMaterial({ color: K(0xe8dcc8), roughness: .7 }), lis.length), ms = new T.InstancedMesh(som, new T.MeshStandardMaterial({ color: K(cc), emissive: K(ce), emissiveMap: pt, emissiveIntensity: 1.6, roughness: .5 }), lis.length);
          lis.forEach((s, k2) => { o.position.set(s[0], s[1] - .3, s[2]); o.quaternion.identity(); o.rotation.set((Math.random() - .5) * .2, Math.random() * TAU, (Math.random() - .5) * .2); o.scale.set(s[3] * s[4], s[3], s[3] * s[4]); o.updateMatrix(); mp.setMatrixAt(k2, o.matrix); ms.setMatrixAt(k2, o.matrix); }); W.add(mp, ms); }); }
      /* estalactitas */
      { const eg = new T.ConeGeometry(1, 1, 7); eg.translate(0, -.5, 0); const em = new T.InstancedMesh(eg, new T.MeshStandardMaterial({ map: tGa, color: K(0x8a90a8), roughness: .6 }), props.estalactitas.length);
        props.estalactitas.forEach((s, k2) => { o.position.set(s[0], s[1], s[2]); o.quaternion.identity(); o.rotation.set(0, Math.random() * TAU, 0); o.scale.set(s[4], s[3], s[4]); o.updateMatrix(); em.setMatrixAt(k2, o.matrix); }); W.add(em); }
      /* mar subterráneo: olas, fresnel y reflejos de colores de los cristales */
      { const mm = new T.MeshStandardMaterial({ color: K(0x0b3a4a), roughness: .08, metalness: .2 });
        mm.onBeforeCompile = sh => { sh.uniforms.uT = U0.uT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT;varying vec3 vWP;')
            .replace('#include <normal_fragment_maps>', `{vec2 p=vWP.xy;float a=sin(p.x*.35+uT*.9)*.5+sin(p.y*.41-uT*.7)*.5+sin((p.x+p.y)*.9+uT*1.6)*.25;vec2 g=vec2(cos(p.x*.35+uT*.9)*.35*.5+cos((p.x+p.y)*.9+uT*1.6)*.9*.25,-cos(p.y*.41-uT*.7)*.41*.5+cos((p.x+p.y)*.9+uT*1.6)*.9*.25);
normal=normalize(normal+vec3(g.x,g.y,0.)*.35);}`)
            .replace('#include <emissivemap_fragment>', `float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);vec3 hue=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+vWP.x*.02+vWP.y*.015+uT*.03));
totalEmissiveRadiance+=hue*fr*.14+vec3(.1,.5,.6)*pow(max(0.,sin(vWP.x*1.3+uT*2.)*sin(vWP.y*1.1-uT*1.7)),24.)*.8;`); };
        const mar = new T.Mesh(new T.PlaneGeometry(CR[0] * 2.4, CR[2] * 2.4, 1, 1), mm); mar.rotation.x = -Math.PI / 2; mar.position.set(CC[0], MAR, CC[2]); W.add(mar); }
      /* luces de la caverna (colores de los cristales) y esporas que flotan */
      const luzCav = [[0, -8, 0, 0], [30, -4, -25, 1], [-30, -6, 20, 2], [10, 6, 35, 3], [-25, 0, -30, 1]].map(([x, y, z, c]) => { const l = new T.PointLight(K(GEMA[c]), 0, 120, 1.1); l.position.set(CC[0] + x, CC[1] + y, CC[2] + z); W.add(l); return l; }); W.userData.luzCav = luzCav;
      { const NB = 900, bp = new Float32Array(NB * 3), bs = new Float32Array(NB); for (let i = 0; i < NB; i++) { bp.set([CC[0] + (Math.random() - .5) * CR[0] * 1.6, MAR + Math.random() * 34, CC[2] + (Math.random() - .5) * CR[2] * 1.6], i * 3); bs[i] = Math.random(); }
        const bG = new T.BufferGeometry(); bG.setAttribute('position', new T.BufferAttribute(bp, 3)); bG.setAttribute('semilla', new T.BufferAttribute(bs, 1));
        const bM = new T.ShaderMaterial({ uniforms: { uT: U0.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
          vertexShader: 'uniform float uT;attribute float semilla;varying float vA;varying vec3 vC;void main(){vec3 p=position;p.x+=sin(uT*.21+semilla*40.)*3.;p.y+=sin(uT*.17+semilla*23.)*2.;p.z+=cos(uT*.19+semilla*31.)*3.;vA=.5+.5*sin(uT*1.7+semilla*60.);vC=.5+.5*cos(6.2831*(vec3(0.,.33,.67)+semilla));vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(40.*(.4+semilla)/-mv.z,1.,7.);gl_Position=projectionMatrix*mv;}',
          fragmentShader: 'varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vC*vA*(1.-d*2.)*1.3,1.);}' });
        const pts = new T.Points(bG, bM); pts.frustumCulled = false; W.add(pts); }
      /* rocas del derrumbe (se reciclan) */
      { const rg = new T.IcosahedronGeometry(1, 1); const pp = rg.attributes.position; for (let i = 0; i < pp.count; i++) { const v = new T.Vector3().fromBufferAttribute(pp, i); v.multiplyScalar(.75 + Math.abs(Math.sin(v.x * 5 + v.y * 3) * Math.cos(v.z * 4)) * .45); pp.setXYZ(i, v.x, v.y, v.z); } rg.computeVertexNormals();
        const rm = new T.MeshStandardMaterial({ map: tMa, normalMap: tMn, roughness: .95 }); for (let i = 0; i < 26; i++) { const r = new T.Mesh(rg, rm); r.visible = false; W.add(r); rocas.push({ m: r, v: new T.Vector3(), w: new T.Vector3(), vivo: false, suelo: 0 }); } }
      listo = true; ctrl.dispatchEvent(new Event('canplay'));
    })().catch(e => { console.warn('madmine', e); ctrl.dispatchEvent(new Event('error')); });

    /* ---------- reloj (como un <video>) ---------- */
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => !!R && t >= R.dur }, duration: { get: () => R ? R.dur : 98 }, currentTime: { get: () => t, set: v => { t = Math.max(0, Math.min(R ? R.dur : 98, v)); } }, readyState: { get: () => listo ? 4 : 0 } });
    const arranca = () => { if (!SN) { SN = sonido(); try { if (typeof menuAud !== 'undefined' && volMus === null) { volMus = menuAud.volume; menuAud.volume = Math.min(volMus, .22); } } catch (e) {} } else try { SN.A.resume(); } catch (e) {} };
    ctrl.play = () => { pausa = false; arranca(); return carga; }; ctrl.pause = () => { pausa = true; try { SN && SN.A.suspend(); } catch (e) {} };
    pausa = false; arranca();

    const mt = new T.Matrix4(), mr = new T.Matrix4(), ry = new T.Matrix4(), pos = new T.Vector3(), fw = new T.Vector3(), up = new T.Vector3(), sd = new T.Vector3(), qx = new T.Quaternion(), qz = new T.Quaternion();
    let hAnt = 0, vAnt = 0, sAnt = 0, aire = false, sacude = 0, tRoca = 0, tCad = 0, tCamp = 0;
    function donde(tt) { let lo = 0, hi = R.N - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R.tAc[m] <= tt) lo = m; else hi = m; }
      const f = cl((tt - R.tAc[lo]) / Math.max(1e-6, R.tAc[lo + 1] - R.tAc[lo]), 0, 1), j = lo + 1, s = (lo + f) * R.paso;
      pos.copy(R.P[lo]).lerp(R.P[j], f); fw.copy(R.F[lo]).lerp(R.F[j], f).normalize(); up.copy(R.U[lo]).lerp(R.U[j], f).normalize(); sd.crossVectors(fw, up).normalize(); up.crossVectors(sd, fw).normalize();
      let h = 0, cab = 0, bal = 0; aire = false; const E = R.E;
      if (s > E.salto.a && s < E.salto.b) { const u = (s - E.salto.a) / (E.salto.b - E.salto.a); h += E.salto.h * 4 * u * (1 - u); cab += .2 * (1 - 2 * u); bal += .05 * Math.sin(u * TAU); aire = u > .08 && u < .97; }
      if (s > E.botes.a && s < E.botes.b) { const u = (s - E.botes.a) / (E.botes.b - E.botes.a); h += E.botes.h * Math.abs(Math.sin(u * Math.PI * 3)) * Math.pow(1 - u, 1.6); }
      if (s > E.derrumbe.a && s < E.derrumbe.b) sacude = Math.max(sacude, .45);
      if (s > E.freno.a && s < E.freno.b) sacude = Math.max(sacude, .4 * (1 - (s - E.freno.a) / (E.freno.b - E.freno.a)));
      const v = R.V[lo]; h += .008 * Math.sin(s * 11) * v / 12 + sacude * .012 * Math.sin(tt * 61); bal += sacude * .012 * Math.sin(tt * 47);
      pos.addScaledVector(up, 1.25 + h);
      qx.setFromAxisAngle(sd, cab); qz.setFromAxisAngle(fw, -bal); fw.applyQuaternion(qx).applyQuaternion(qz); up.applyQuaternion(qx).applyQuaternion(qz); sd.crossVectors(fw, up).normalize();
      mt.makeBasis(sd, up, fw.clone().negate()); mt.setPosition(pos); return { lo, s, h, v, z: R.zona[lo] }; }

    const tmpM = new T.Matrix4(), rotM = new T.Matrix4(), vtmp = new T.Vector3();
    const M = { ctrl, get dur() { return R ? R.dur : 98; },
      avanza(dt, B) { if (fin) return; U0.uT.value += dt; C.rotation.y = yaw;
        if (MV) { MV.avanza(dt); if ((cuenta += dt) > 6) { cuenta = 0; MV.gesto(['emocion', 'feliz', 'rie', 'aplaude', 'emocion'][Math.floor(Math.random() * 5)]); } }
        if (!listo || !R) return;
        if (!pausa) { t += dt; if (t >= R.dur) { t = R.dur; pausa = true; ctrl.dispatchEvent(new Event('ended')); } }
        const st = donde(t); ry.makeRotationY(-yaw); mr.copy(mt).multiply(ry); W.matrix.copy(mr).invert(); W.matrixWorldNeedsUpdate = true; const E = R.E;
        /* zona: niebla, luces, foco */
        wExt += ((st.z === 0 ? 1 : 0) - wExt) * Math.min(1, dt * 1.6); wCav += ((st.z === 3 ? 1 : 0) - wCav) * Math.min(1, dt * .9);
        colF.copy(NIEB.mina).lerp(NIEB.cav, wCav).lerp(NIEB.ext, wExt); S.fog.color.copy(colF); S.background.copy(colF); S.fog.density = .004 * wExt + (1 - wExt) * (.028 * (1 - wCav) + .011 * wCav);
        W.userData.sol.intensity = 2.1 * wExt; W.userData.hemi.intensity = .75 * wExt + .12; foco.intensity = 2.6 * (1 - wExt); hemiC.intensity = .3 + .5 * wExt;
        (W.userData.luzCav || []).forEach((l, i) => { l.intensity = wCav * 4 * (.85 + .15 * Math.sin(U0.uT.value * (.9 + i * .2) + i)); });
        if (W.userData.crisM) W.userData.crisM.forEach((m, i) => { m.emissiveIntensity = 1.1 + .5 * Math.sin(U0.uT.value * 1.3 + i * 1.7) + (B ? (B[i * 3] || 0) * .8 : 0); });
        if (W.userData.cadena && st.s > E.cadena.a - 2 && st.s < E.cadena.b) W.userData.cadena.offset.y -= dt * 3.2 / .6;
        /* impactos */
        const vh = (st.h - hAnt) / Math.max(dt, 1e-3); if (vAnt < -1.2 && vh >= -.2 && st.h < .25) { const i = cl(-vAnt / 9, .2, 1); if (SN) SN.bum(i); chispa(Math.round(40 * i), 0, -.4, 1 + i); sacude = Math.max(sacude, i); if (MV) MV.gesto('rie'); } vAnt = vh; hAnt = st.h; sacude = Math.max(0, sacude - dt * 1.2);
        /* derrumbe: caen rocas detrás (y alguna justo delante, a un lado) y los marcos se vienen abajo */
        const enDerr = st.s > E.derrumbe.a - 4 && st.s < E.derrumbe.b + 6;
        if (enDerr && !pausa && (tRoca -= dt) < 0) { tRoca = .22 + Math.random() * .25; const r = rocas.find(x => !x.vivo); if (r) { const delante = Math.random() < .25, ds = delante ? 12 + Math.random() * 8 : -(3 + Math.random() * 9), i = cl(Math.round((st.s + ds) / R.paso), 0, R.N - 1);
            const lat = delante ? (Math.random() < .5 ? -1 : 1) * (1.7 + Math.random()) : (Math.random() - .5) * 2.4; r.m.position.copy(R.P[i]).addScaledVector(R.U[i], 5.2).addScaledVector(R.L[i], lat); r.suelo = R.P[i].y + .4; r.v.set((Math.random() - .5), -1 - Math.random() * 2, (Math.random() - .5)); r.w.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
            r.m.scale.setScalar(.35 + Math.random() * .6); r.vivo = true; r.m.visible = true; r.t = 0; if (SN) SN.golpe(.35, 160 + Math.random() * 200, .5, Math.random() - .5); if (!delante) chispa(10, (Math.random() - .5) * 1.5, 1.5, 1, true); } }
        rocas.forEach(r => { if (!r.vivo) return; r.t += dt; r.v.y -= 14 * dt; r.m.position.addScaledVector(r.v, dt); r.m.rotation.x += r.w.x * dt; r.m.rotation.y += r.w.y * dt; if (r.m.position.y < r.suelo) { r.m.position.y = r.suelo; r.v.set(0, 0, 0); r.w.multiplyScalar(.9); } if (r.t > 6 || !enDerr && r.t > 2) { r.vivo = false; r.m.visible = false; } });
        if (W.userData.poste) { let tocado = false; marcosCaen.forEach(mc => { if (st.s > mc.s + 2.5 && mc.t < 1) { if (mc.t === 0 && SN) SN.golpe(.4, 220, .6, mc.lado * .5); mc.t = Math.min(1, mc.t + dt * 1.4); const a = ss(0, 1, mc.t) * 1.25 * mc.lado;
            rotM.makeRotationZ(a); mc.mats.forEach(x => { tmpM.copy(mc.base).multiply(rotM).multiply(new T.Matrix4().copy(mc.base).invert().multiply(x.m)); x.im.setMatrixAt(x.k, tmpM); }); tocado = true; } });
          if (tocado) { W.userData.poste.instanceMatrix.needsUpdate = true; W.userData.dintel.instanceMatrix.needsUpdate = true; } }
        /* sonido */
        if (SN) { const sp = st.v / 16.5, A = SN.A.currentTime; SN.pon(SN.retumbo, aire ? .05 : .22 + sp * .45); SN.pon(SN.viento, (.04 + sp * sp * .3) * (.6 + .4 * wExt)); SN.pon(SN.derr, enDerr ? .9 : 0); SN.pon(SN.agua, wCav * .35); SN.pon(SN.eco, (1 - wExt) * (1 - wCav) * .12 + (st.z === 2 ? .2 : 0));
          SN.pon(SN.chirrido, aire ? 0 : cl((1 - Math.abs(R.U[st.lo].y)) * 2.2, 0, 1) * .12 * sp);
          if (st.s > E.cadena.a && st.s < E.cadena.b && (tCad -= dt) < 0) { tCad = .19; SN.golpe(.22, 2600, .04, 0); SN.golpe(.12, 900, .05, 0); }
          if (!aire && Math.floor(st.s / 1.8) !== Math.floor(sAnt / 1.8)) { SN.golpe(.22 + sp * .25, 1700, .05, -.2); setTimeout(() => SN && SN.golpe(.18 + sp * .2, 1500, .05, .2), 1.4 / Math.max(st.v, 1) * 1000); }
          if (((st.s > E.gemas.a && st.s < E.gemas.b) || wCav > .5) && (tCamp -= dt) < 0) { tCamp = .35 + Math.random() * 1.1; SN.campana(.06 + Math.random() * .06, Math.random() * 2 - 1); }
          if (wExt < .5 && Math.random() < dt * 1.5) SN.gota(.08, Math.random() * 2 - 1); }
        if (st.s > E.freno.a && st.s < E.freno.b - 4 && Math.random() < dt * 30) { chispa(4, (Math.random() < .5 ? -1 : 1) * .55, (Math.random() < .5 ? -1.15 : .25), .9); if (SN && Math.random() < dt * 12) SN.golpe(.12, 3500, .25, 0); }
        sAnt = st.s;
        /* faroles cercanos */
        const L = U0.uLamp.value; let n = 0; lamparas.filter(l => Math.abs(l.s - st.s) < 60).slice(0, 12).forEach(l => { const fl = .8 + .2 * Math.sin(U0.uT.value * 13 + l.f) * Math.sin(U0.uT.value * 7.3 + l.f * 2); L[n++].set(l.p.x, l.p.y, l.p.z, 9 * fl); }); for (; n < 12; n++) L[n].set(0, -999, 0, 0);
        for (let i = 0; i < NCH; i++) { if (chVi[i] <= 0) continue; chVi[i] -= dt * (chT[i] ? .8 : 1.6); if (!chT[i]) chV[i * 3 + 1] -= 9.8 * dt; chP[i * 3] += chV[i * 3] * dt; chP[i * 3 + 1] += chV[i * 3 + 1] * dt; chP[i * 3 + 2] += chV[i * 3 + 2] * dt; }
        chG.attributes.position.needsUpdate = true; chG.attributes.vida.needsUpdate = true; chG.attributes.tipo.needsUpdate = true;
        ruedas.forEach(o => { o.rotation.x -= st.v * dt / .2; }); },
      recentra(a) { yaw = a; },
      quita() { fin = true; if (MV) MV.quita(); if (SN) SN.para(); SN = null; try { if (volMus !== null && typeof menuAud !== 'undefined') menuAud.volume = volMus; } catch (e) {}
        if (vagon && vagon.userData.quita) vagon.userData.quita(); S.remove(W, C); S.fog = null; const ya = new Set(); [W, C].forEach(G0 => G0.traverse(o => { if (o.geometry && !ya.has(o.geometry)) { ya.add(o.geometry); o.geometry.dispose(); } if (o.material) [].concat(o.material).forEach(m => m.dispose()); })); texs.forEach(x => x.dispose()); tira.forEach(x => x.dispose()); } };
    return M; }

  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => id === 'madmine' ? monta(S, op) : montaAntes(id, S, op);
  const pos = ORMUNDOS.lista.findIndex(m => m.id === 'volcan'); const item = { id: 'madmine', titulo: 'MADMINE', sub: 'Tren minero: cañón, mina de gemas y mundo subterráneo', poster: poster() };
  ORMUNDOS.lista.splice(pos >= 0 ? pos + 1 : 0, 0, item);
  ORMUNDOS.madmine = { monta, prepara };
})();
