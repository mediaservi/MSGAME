/* OnRide · MOON EXPLORER · lo construido: módulo de alunizaje, bandera, base lunar y vehículos (v53.76, BETA) · mediaservi.com · GPL-3.0
   ORMUNDOS.moonexplorer.base(ctx, luna) → Promise<{ grupo, nodo(nombre), ext, int, luz, avanza(dt, t, ojo), quita() }>
   · Los modelos salen de fuentes/onride-moonexplorer/moon_explorer.py (Blender por código) y ya vienen colocados en su sitio del terreno.
   · Luz: el mismo sol del terreno (una sola luz dura, como en la Luna), el rebote del suelo iluminando por debajo y un entorno de reflejos
     hecho a medida (suelo gris soleado, cielo negro) para que el oro y el aluminio reflejen lo que tienen delante.
   · Sombras: un mapa de sombras que sigue a quien mira; el terreno lo lee en su propio sombreador (uSom*), así los objetos se asientan en el suelo. */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.moonexplorer) return;
  const ME = ORMUNDOS.moonexplorer, RUTA = 'packs/onride/moonexplorer/modelos/';
  const guion = u => new Promise(ok => { const s = document.createElement('script'); s.src = u; s.onload = s.onerror = () => ok(); document.head.appendChild(s); });

  /* entorno de reflejos: media esfera de suelo iluminado (más claro hacia donde da el sol) bajo un cielo negro */
  function entorno(T, R, SOL, tira) { if (!R) return null; const sc = new T.Scene();
    const m = new T.ShaderMaterial({ side: T.BackSide, uniforms: { uSol: { value: SOL } }, vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec3 vD; uniform vec3 uSol; void main() { vec3 d = normalize(vD); float s = smoothstep(.02, -.06, d.y); vec3 az = normalize(vec3(uSol.x, 0., uSol.z)); float haz = dot(normalize(vec3(d.x, 0., d.z) + 1e-5), az);' +
        ' vec3 suelo = vec3(.36, .34, .31) * (.55 + .3 * haz) * (.6 + .4 * smoothstep(-1., -.1, d.y)); vec3 cielo = vec3(.006, .007, .012) + vec3(1.6, 1.5, 1.3) * pow(max(dot(d, uSol), 0.), 90.); gl_FragColor = vec4(mix(cielo, suelo, s), 1.); }' });
    const g = new T.SphereGeometry(10, 32, 16); sc.add(new T.Mesh(g, m)); const xr = R.xr.enabled; R.xr.enabled = false; const tm = R.toneMapping; R.toneMapping = T.NoToneMapping;
    const pm = new T.PMREMGenerator(R), rt = pm.fromScene(sc, 0, .1, 100); pm.dispose(); g.dispose(); m.dispose(); R.toneMapping = tm; R.xr.enabled = xr; tira.push(rt); return rt.texture; }

  ME.base = function (ctx, L) { const T = ctx.T, raiz = ctx.raiz, tira = ctx.tira, R = ctx.R, S = ctx.S, v = '?v=' + ME.VER, G = new T.Group(); G.name = 'base';
    const libs = (window.MeshoptDecoder ? Promise.resolve() : guion(raiz + 'lib/meshopt.js' + v)).then(() => T.GLTFLoader ? 0 : guion(raiz + 'lib/gltf.js' + v));
    const carga = f => libs.then(() => new Promise(ok => { const Ld = new T.GLTFLoader(); if (window.MeshoptDecoder && Ld.setMeshoptDecoder) Ld.setMeshoptDecoder(window.MeshoptDecoder); Ld.load(raiz + RUTA + f + v, ok, undefined, e => { console.warn('MOON EXPLORER ·', f, e); ok(null); }); }));
    const antes = { env: S.environment, som: R ? R.shadowMap.enabled : false, tipo: R ? R.shadowMap.type : 0 };
    const env = entorno(T, R, L.SOL, tira); if (env) S.environment = env;

    /* el sol y el rebote del suelo */
    const EXT = 34, MAPA = (R && R.xr && R.xr.isPresenting) ? 1024 : 2048,   /* en gafas, la mitad: el mapa de sombras se pinta dos veces menos caro */ sol = new T.DirectionalLight(0xfffbf2, 3.1), reb = new T.HemisphereLight(0x05060a, 0x6e6860, .62); sol.name = 'sol';
    sol.castShadow = true; sol.shadow.mapSize.set(MAPA, MAPA); { const c = sol.shadow.camera; c.left = c.bottom = -EXT; c.right = c.top = EXT; c.near = 40; c.far = 300; } sol.shadow.bias = -.0004; sol.shadow.normalBias = .02;
    G.add(sol, sol.target, reb); if (R) { R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; }
    const eR = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), L.SOL).normalize(), eU = new T.Vector3().crossVectors(L.SOL, eR).normalize(), px = 2 * EXT / MAPA, q = new T.Vector3();
    /* el terreno lee este mismo mapa de sombras */
    const uS = L.uni; uS.uSomPx.value = 1 / MAPA;
    L.anillos[0].onBeforeRender = () => { const mp = sol.shadow.map; if (mp) { uS.tSom.value = mp.texture; uS.uSomM.value.multiplyMatrices(sol.shadow.matrix, ctx.W.matrixWorld); uS.uSomOn.value = 1; } };

    const luzMat = new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(3.2, 3.2, 3.2) }); tira.push(luzMat);
    ctx.carga = carga; ctx.luzMat = luzMat;
    const DEN = []; let sondeado = false, nS = 0, aS = 0, bS = 0, cS = 0;
    const nodos = {}, prepara = (g, dentro) => { if (!g) return null; g.scene.traverse(o => { if (o.name) nodos[o.name] = o; if (!o.isMesh) return; let m = o.material; o.castShadow = o.receiveShadow = !dentro;
        if (/celdas/.test(o.name)) o.receiveShadow = false;   /* la sombra de la fila vecina sobre las células parecía un fallo de textura */
        if (/__luz$/.test(o.name)) { m = o.material = luzMat; o.castShadow = o.receiveShadow = false; return; }   /* lo que emite luz: su color va en el color de vértice */
        if (/__monitor$/.test(o.name)) { const b = new T.MeshBasicMaterial({ map: m.map, color: new T.Color(1.25, 1.25, 1.25) }); o.material = b; tira.push(b); if (b.map) b.map.anisotropy = 8; o.castShadow = false; return; }   /* pantallas: se ven siempre encendidas */
        if (dentro && !(m.transparent || m.opacity < 1)) { /* interior: la luz viene horneada en el color de vértice (×2: se guardó a la mitad) */
          /* la luz difusa es la horneada (como un material sin luces) y encima van los reflejos del propio interior: suelos y metales dejan de verse planos */
          const b = new T.MeshStandardMaterial({ map: m.map, normalMap: m.normalMap || null, roughnessMap: m.roughnessMap || null, metalnessMap: m.metalnessMap || null, roughness: m.roughness, metalness: m.metalness, vertexColors: true, color: m.color.clone(), side: m.side, envMapIntensity: 0 }); if (m.normalMap && m.normalScale) b.normalScale.copy(m.normalScale);
          b.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.directDiffuse = vec3(0.); reflectedLight.directSpecular = vec3(0.); vec3 meArr = normalize((viewMatrix * vec4(.3, 1., .2, 0.)).xyz); reflectedLight.indirectDiffuse = diffuseColor.rgb * 1.5 * clamp(1. + dot(normal - geometryNormal, meArr) * 1.8, .55, 1.5);'   /* el relieve del mapa de normales también modula la luz horneada (juntas, remaches, rejillas) */); };
          if (/__suelo$/.test(o.name)) b.color.multiply(new T.Color(1, .87, .775));   /* la chapa del suelo salía azulada: se lleva a gris neutro */
          o.material = b; tira.push(b); DEN.push(b); if (b.map) b.map.anisotropy = 4; if (b.normalMap) b.normalMap.anisotropy = 4; return; }
        if (m.transparent || m.opacity < 1) { m.transparent = true; m.depthWrite = false; o.castShadow = false; o.renderOrder = 5; m.envMapIntensity = 1.6; m.side = T.DoubleSide; }
        else m.envMapIntensity = m.metalness > .5 ? 1.25 : .8;
        if (/^(base_comun|cultivo_)/.test(o.name) && !m.transparent && m.metalness < .5) { m.emissive = new T.Color(.07, .05, .065); m.emissiveMap = m.map || null; }   /* luz de las lámparas de cultivo dentro de los invernaderos */
        if (/__hojas$/.test(o.name)) { o.castShadow = o.receiveShadow = false;   /* sin sombras duras de hoja sobre hoja (parecían de papel doblado) */ m.roughness = .85; m.envMapIntensity = .3; m.emissive = new T.Color(.07, .09, .045); m.emissiveMap = m.map || null; }   /* hojas mates y algo traslúcidas: sin brillos duros del sol */
        if (m.emissiveIntensity > 1 || (m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > .01)) { o.castShadow = false; }
        ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'].forEach(k => { if (m[k]) m[k].anisotropy = 4; }); });
      return g.scene; };

    const LN = ['modulo', 'bandera', 'antena', 'rover-lado', 'rover-atras', 'consola', 'armario', 'armario-lleno'], lamL = n => new Promise(ok => new T.TextureLoader().load(raiz + 'packs/onride/moonexplorer/luna/luna-' + n + '.webp' + v, t => { t.encoding = T.sRGBEncoding; t.anisotropy = 4; tira.push(t); ok(t); }, undefined, () => { console.warn('MOON EXPLORER · lámina', n); ok(null); }));
    return Promise.all([carga('exterior.glb')].concat(LN.map(lamL))).then(r => { const ext = prepara(r[0], false), int = new T.Group();   /* la base se visita solo por fuera: el interior ya no se carga (queda un grupo vacío para no tocar a quien lo nombra) */ if (!ext) throw new Error('faltan los modelos de la base');
      /* menos llamadas de dibujo: todo lo que no se mueve y comparte material se funde en una sola malla por material (en gafas cada llamada cuenta doble) */
      { const NO = /(^|\/)(rover|jet|antena_plato|modulo|bandera|instrumentos|consola_riego|hueco_bateria|rocas?\d*|roca_\d+)(\/|$)|__(cc0_celandine_01|hojas)$/, ruta = o => { let r = o.name || ''; for (let p = o.parent; p && p !== ext; p = p.parent) r = (p.name || '') + '/' + r; return r; }, G = {}; ext.updateMatrixWorld(true);
        const inv = new T.Matrix4().copy(ext.matrixWorld).invert(), m4 = new T.Matrix4(), n3 = new T.Matrix3(), v = new T.Vector3();
        ext.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || NO.test(ruta(o))) return; const g = o.geometry, k = [o.material.uuid, +o.castShadow, +o.receiveShadow, o.renderOrder, Object.keys(g.attributes).sort().map(n => n + g.attributes[n].itemSize).join()].join('|'); (G[k] = G[k] || []).push(o); });
        Object.keys(G).forEach(k => { const L = G[k]; if (L.length < 2) return; const A = {}, nom = Object.keys(L[0].geometry.attributes); let nv = 0, ni = 0; L.forEach(o => { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; });
          nom.forEach(n => { A[n] = new Float32Array(nv * L[0].geometry.attributes[n].itemSize); }); const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let bv = 0, bi = 0;
          L.forEach(o => { const g = o.geometry, np = g.attributes.position.count; m4.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(m4);
            nom.forEach(n => { const a = g.attributes[n], t = a.itemSize, d = A[n]; for (let i = 0; i < np; i++) { const q = (bv + i) * t;
              if (n === 'position') { v.fromBufferAttribute(a, i).applyMatrix4(m4); d[q] = v.x; d[q + 1] = v.y; d[q + 2] = v.z; }
              else if (n === 'normal') { v.fromBufferAttribute(a, i).applyMatrix3(n3).normalize(); d[q] = v.x; d[q + 1] = v.y; d[q + 2] = v.z; }
              else if (n === 'tangent') { v.fromBufferAttribute(a, i).transformDirection(m4); d[q] = v.x; d[q + 1] = v.y; d[q + 2] = v.z; d[q + 3] = a.getW(i); }
              else { d[q] = a.getX(i); if (t > 1) d[q + 1] = a.getY(i); if (t > 2) d[q + 2] = a.getZ(i); if (t > 3) d[q + 3] = a.getW(i); } } });
            if (g.index) for (let i = 0; i < g.index.count; i++) I[bi++] = g.index.getX(i) + bv; else for (let i = 0; i < np; i++) I[bi++] = bv + i; bv += np; });
          const gg = new T.BufferGeometry(); nom.forEach(n => gg.setAttribute(n, new T.BufferAttribute(A[n], L[0].geometry.attributes[n].itemSize))); gg.setIndex(new T.BufferAttribute(I, 1)); gg.computeBoundingSphere(); gg.computeBoundingBox();
          const M = new T.Mesh(gg, L[0].material); M.name = 'fundido__' + (L[0].name.split('__')[1] || ''); M.castShadow = L[0].castShadow; M.receiveShadow = L[0].receiveShadow; M.renderOrder = L[0].renderOrder; ext.add(M);
          L.forEach(o => { o.parent.remove(o); o.geometry.dispose(); }); }); }
      /* láminas pintadas de la Luna (Gemini, como la carátula): recortes de pie sobre el terreno que sustituyen a los modelos hechos por guion */
      const PLA = [], TL = {}; LN.forEach((n, i) => { TL[n] = r[i + 1]; });
      { const gq = new T.PlaneGeometry(1, 1), sc = document.createElement('canvas'); sc.width = sc.height = 64; { const x = sc.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
        const st = new T.CanvasTexture(sc); tira.push(gq, st); const lg0 = Object.assign({ modulo: [-12, -17], bandera: [-5.5, -12.5], instrumentos: [-21, -9] }, (ctx.MOD && ctx.MOD.lugares) || {}), sx = L.SOL.x, sz = L.SOL.z, sl = Math.hypot(sx, sz) || 1;
        const hideMeshes = (g, salvo) => { if (g) g.traverse(o => { if (!o.isMesh) return; for (let p = o; p && p !== g.parent; p = p.parent) if (salvo && salvo.test(p.name || '')) return; o.visible = false; }); };
        /* alto en metros; nodo = el grupo cuyo «visible» manda (el juego lo apaga cuando estás lejos); xz = sitio fijo o función */
        const pone = (tex, alto, nodo, xz, opt) => { const t = TL[tex]; if (!t || !t.image) return null; opt = opt || {}; const m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, toneMapped: false, color: new T.Color(.97, .97, .97) }), q = new T.Mesh(gq, m), bm = new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }), bl = new T.Mesh(gq, bm), gr = new T.Group();
          bl.rotation.x = -Math.PI / 2; bl.renderOrder = 3; q.renderOrder = 4; gr.add(bl, q); tira.push(m, bm); G.add(gr); const o = { gr, q, bl, m, t, alto, nodo, xz, opt, tex }; PLA.push(o); return o; };
        const mod = pone('modulo', 7.2, nodos.modulo, lg0.modulo), ban = pone('bandera', 3.6, nodos.bandera, lg0.bandera), ins = pone('antena', 2.7, nodos.instrumentos, lg0.instrumentos);
        const rov = pone('rover-lado', 2.5, nodos.rover, () => { const p = new T.Vector3(); nodos.rover.getWorldPosition(p); return [p.x, p.z, p.y]; }, { rover: true }), con = pone('consola', 1.5, nodos.consola_riego, () => { const p = new T.Vector3(); nodos.consola_riego.getWorldPosition(p); return [p.x, p.z, p.y]; }),
          arm = pone('armario', 2.1, nodos.hueco_bateria, () => { const p = new T.Vector3(); nodos.hueco_bateria.getWorldPosition(p); return [p.x, p.z, p.y]; });
        if (mod) hideMeshes(nodos.modulo); if (ban) hideMeshes(nodos.bandera); if (ins) hideMeshes(nodos.instrumentos); if (rov) hideMeshes(nodos.rover, /^rover_bateria|^rover_ojo|^rover_mevi/); if (con) hideMeshes(nodos.consola_riego); if (arm) hideMeshes(nodos.hueco_bateria, /^rover_bateria/);
        const vc = new T.Vector3(), f3 = new T.Vector3(), ax = new T.Vector3(0, 0, -1);
        B_pla = { rovVis: true, lleno: false, avanza(ojo) { PLA.forEach(o => { let vis = !o.nodo || o.nodo.visible; if (o.opt.rover && !B_pla.rovVis) vis = false; o.gr.visible = vis; if (!vis) return;
            let x, z, y; if (typeof o.xz === 'function') { const a = o.xz(); x = a[0]; z = a[1]; y = a[2]; } else { x = o.xz[0]; z = o.xz[1]; y = L.altura(x, z); }
            const dx = ojo.x - x, dz = ojo.z - z, yaw = Math.atan2(dx, dz); o.gr.position.set(x, y, z); o.gr.rotation.y = yaw; let tex = o.tex, fl = 1;
            if (o.opt.rover) { const h = o.nodo.rotation.y; f3.set(Math.sin(-h), 0, -Math.cos(-h)); const ln = Math.hypot(dx, dz) || 1, haz = (f3.x * dx + f3.z * dz) / ln, lado = f3.x * Math.cos(yaw) - f3.z * Math.sin(yaw); if (Math.abs(haz) > .6) tex = 'rover-atras'; else fl = lado > 0 ? -1 : 1; }
            if (o.tex === 'armario') tex = B_pla.lleno ? 'armario-lleno' : 'armario';
            const t = TL[tex] || o.t; if (o.m.map !== t) { o.m.map = t; o.m.needsUpdate = true; } const asp = t.image.width / t.image.height, h = tex === 'rover-atras' ? o.alto : o.alto;
            o.q.scale.set(h * asp * fl, h, 1); o.q.position.y = h / 2; const kw = h * asp * .2, wx = -sx / sl * kw, wz = -sz / sl * kw; o.bl.scale.set(h * asp * 1.05, h * asp * .42, 1); o.bl.position.set(wx * Math.cos(yaw) - wz * Math.sin(yaw), .05, wx * Math.sin(yaw) + wz * Math.cos(yaw)); o.bl.rotation.set(-Math.PI / 2, 0, 0); }); } }; }
      var B_pla;
      /* piedras lunares reales (escaneadas) repartidas por el llano: tres mallas y muchas copias pequeñas (no estorban al andar ni al rodar) */
      try { let sem = 7919; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647, m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), p4 = new T.Vector3(), s4 = new T.Vector3(), lg = Object.assign({ alunizaje: [0, 0], modulo: [-12, -17], bandera: [-5.5, -12.5], instrumentos: [-21, -9], base: [0, -178], rover: [7.5, -119.5] }, (ctx.MOD && ctx.MOD.lugares) || {}), bs = lg.base;   /* los mismos sitios que usa el generador de modelos */
        const libre = (x, z) => Math.hypot(x - bs[0], z - bs[1]) > 70 && !(Math.abs(x + 2) < 5 && z < 6 && z > bs[1] + 40) && !['modulo', 'bandera', 'instrumentos', 'rover', 'alunizaje'].some(k => lg[k] && Math.hypot(x - lg[k][0], z - lg[k][1]) < (k === 'modulo' ? 8 : 3.5));
        [0, 1, 2].forEach(i => { let src = null; const n = nodos['roca_' + i]; if (n) n.traverse(o => { if (o.isMesh && !src) src = o; }); if (!src) return; const N = 72, im = new T.InstancedMesh(src.geometry, src.material, N); im.name = 'rocas' + i; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false;   /* piedras de un palmo: su sombra no compensa repintar 216 copias en el mapa de sombras */ src.material.roughness = 1; src.material.metalness = 0; src.material.envMapIntensity = .2; src.material.color.setRGB(.82, .8, .78);
          let k = 0, tope = 0; while (k < N && tope++ < 6000) { const a = rnd() * Math.PI * 2, d = 5 + 135 * Math.pow(rnd(), 1.6), x = Math.cos(a) * d + (rnd() < .5 ? -4 : 2), z = Math.sin(a) * d - 55 * rnd(); if (!libre(x, z)) continue; const h = .07 + .5 * Math.pow(rnd(), 3.2);
            p4.set(x, L.altura(x, z) - h * .18, z); e4.set(rnd() * .5 - .25, rnd() * 6.28, rnd() * .5 - .25); q4.setFromEuler(e4); s4.set(h * (.9 + rnd() * .5), h, h * (.9 + rnd() * .5)); im.setMatrixAt(k++, m4.compose(p4, q4, s4)); }
          im.count = k; im.instanceMatrix.needsUpdate = true; ext.add(im); }); if (nodos.rocas) nodos.rocas.visible = false; } catch (e) { console.warn('MOON EXPLORER · piedras', e); }
      /* interior: lo que el horneado dejó casi negro (marcos y rincones donde no llegaban los rayos) sube a penumbra */
      const yaC = new Set(); if (int) int.traverse(o => { const c = o.isMesh && !/__luz$/.test(o.name) && o.geometry.attributes.color; if (!c || yaC.has(c)) return; yaC.add(c); const a = c.array, k = c.normalized ? (a instanceof Uint16Array ? 65535 : 255) : 1; for (let i = 0; i < a.length; i++) { if (c.itemSize === 4 && i % 4 === 3) continue; const v = Math.pow(a[i] / k, 1.35); a[i] = (v + .1 * Math.pow(1 - Math.min(1, v), 3)) * k;   /* un poco más de contraste: se leen las juntas y los rincones */ } c.needsUpdate = true; }); if (ext) G.add(ext); if (int) { int.visible = false; G.add(int); }
      const B = { grupo: G, nodos, nodo: n => nodos[n] || null, get pla() { return B_pla; }, ext, int, sol, reb, rocas: ext.children.filter(o => /^rocas\d/.test(o.name)),
        /* una foto en cubo del interior (una vez, al empezar) da los reflejos de dentro */
        sonda() { sondeado = true; if (!R || !int || !DEN.length) return; try { const lg = ctx.MOD && ctx.MOD.lugares && ctx.MOD.lugares.base, pl = ctx.MOD && ctx.MOD.plano; if (!lg) return;
            const rt = new T.WebGLCubeRenderTarget(128), cc = new T.CubeCamera(.3, 90, rt), vi = int.visible; cc.position.set(lg[0] - 6.2, L.altura(lg[0], lg[1]) + ((pl && pl.suelo) || 0) + 1.7, lg[1] + 2.5); G.add(cc); int.visible = true; G.updateMatrixWorld(true);
            const vis = S.children.map(o => o.visible); S.children.forEach(o => { o.visible = o === ctx.W; });   /* solo el mundo lunar: ni la cabina ni el decorado del acto 1 */
            const xr0 = R.xr.enabled; R.xr.enabled = false; cc.update(R, S); R.xr.enabled = xr0; S.children.forEach((o, i) => { o.visible = vis[i]; }); const pm = new T.PMREMGenerator(R), e = pm.fromCubemap(rt.texture); pm.dispose(); rt.dispose(); G.remove(cc); int.visible = vi; tira.push(e);
            DEN.forEach(m => { m.envMap = e.texture; m.envMapIntensity = m.metalness > .5 ? 1. : .22; m.needsUpdate = true; }); } catch (e) { console.warn('MOON EXPLORER · sonda', e); } },
        avanza(dt, t, ojo) { if (!sondeado) B.sonda(); if (B_pla) B_pla.avanza(ojo); /* el mapa de sombras sigue a quien mira, a saltos de un píxel suyo (si no, los bordes bailan al andar) */
          const a = Math.round(ojo.dot(eR) / px) * px, b = Math.round(ojo.dot(eU) / px) * px, c = Math.round(ojo.dot(L.SOL));
          q.copy(eR).multiplyScalar(a).addScaledVector(eU, b).addScaledVector(L.SOL, c); sol.target.position.copy(q); sol.position.copy(q).addScaledVector(L.SOL, 170);
          /* el mapa de sombras no se repinta en cada fotograma: solo al moverse su encuadre o cada 3 (lo que se mueve va despacio), y nunca en las salas sin ventanas; en gafas, a mitad de tamaño aunque se entre después */
          const xr = !!(R && R.xr && R.xr.isPresenting), quiero = xr ? 1024 : MAPA; if (sol.shadow.mapSize.x !== quiero && sol.shadow.map) { sol.shadow.mapSize.set(quiero, quiero); sol.shadow.map.dispose(); sol.shadow.map = null; uS.uSomPx.value = 1 / quiero; }
          nS++; const mov = a !== aS || b !== bS || c !== cS; aS = a; bS = b; cS = c; sol.shadow.autoUpdate = false; if (!B.sinSombra && ((mov && (!xr || nS % 2 === 0)) || nS % 3 === 0 || !sol.shadow.map)) sol.shadow.needsUpdate = true;   /* en gafas, al moverse, uno de cada dos fotogramas */ },
        quita() { S.environment = antes.env || null; if (R) { R.shadowMap.enabled = antes.som; R.shadowMap.type = antes.tipo; } L.anillos[0].onBeforeRender = () => {}; if (sol.shadow.map) sol.shadow.map.dispose(); } };
      return B; });
  };
})();
