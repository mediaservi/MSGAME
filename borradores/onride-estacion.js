/* MSGAME · OnRide · ESTACIONES VIVAS (v46.1) · mediaservi.com · GPL-3.0
   Un módulo común para la estación de todos los viajes 3D (VULKAN, MADMINE, WILD WATERS, CYBERTRIP, MEVI SKY y HOLIDAY WORLD).
   No toca el código de los viajes: envuelve ORMUNDOS.monta (se carga después de onride-musica.js) y cuelga la estación del mundo (W)
   en el punto donde el viajero espera sentado (t = 0), con el lado, la altura del andén y el hueco libre de cada viaje (TEMA).
     · La FAMILIA (juegos/diana/fam-1…5.glb, con esqueleto): dos esperan su turno junto a las puertas del andén y tres hacen cola;
       saludan, charlan, señalan, hacen fotos, vitorean al salir, dicen adiós y aplauden al volver.
     · BARRERAS: puertas del andén (se abren al llegar), torniquete de ENTRADA a la cabeza de la cola y puerta de SALIDA, con luces.
     · El OPERADOR: el golfista de KRAZYGOLF (packs/modelos/krazygolf-golfista.glb) con polo negro liso, el logo ONRIDE LAB bordado y gorra negra con el isotipo de AVHUB;
       saluda, revisa la consola, pulsa el botón y da la salida con el brazo.
     · SEMÁFORO de salida con el estilo de cada viaje (tótem tiki, faroles de mina, farolas de barco, neón, globos, calabazas):
       PREPARADOS (rojo) · LISTOS (ámbar) · ¡YA! (verde), cada luz con su pitido; confeti y fotos al salir, aplausos y confeti al llegar.
     · Más vida: guirnaldas que ondean, arco de entrada con el logo del viaje, globo del pequeño, flashes, rumor de gente.
   Antes de salir hay una PRE-ESTACIÓN de PRE segundos: el viaje queda parado en t = 0 (su reloj y su sonido en pausa) mientras pasa todo eso;
   el ¡YA! cae justo cuando el vehículo arranca (los viajes con «espera» propia empiezan a correr esos segundos antes). El control que ve
   la página (ctrl) es uno nuevo que se comporta como el del viaje: pausa, «otra vez» (vuelve a la pre-estación), 'ended'…
   Gálibo: todo queda a más de GALIBO m del eje de la vía en planta y nada pasa por encima de ella (lo comprueba fuentes/onride-estacion/galibo.mjs).
   Si algo falla al cargar (modelos, logo), la estación sigue con lo que tenga; si la estación entera falla, el viaje sale como siempre.
   ORMUNDOS.estacion = { TEMA, PRE, VER, GALIBO } · opción de monta { sinEstacion: true } para no ponerla. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const VER = '53.85', TAU = Math.PI * 2, PRE = 7, GALIBO = 1.45;
  /* v52.30 · cuenta atrás de Josep (packs/onride/fx/cuenta-atras.m4a): golpes 3 · 2 · 1 a CTA s del primer y ¡YA! largo a DUR s; arranca en T0 */
  const CTA = [0, 1.33, 2.67], DUR = 4.0, T0 = PRE - DUR;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let HIJO = null;   /* v52.3 · Héctor (el niño de la cola) */
  let MEVI = null;   /* v50.7 · la Mevi sentada del viaje (la captura el envoltorio de ORMUNDOS.sientaMevi, abajo) */
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  /* ---------- cada viaje: lado del andén (+1 derecha), ojos del viajero respecto al eje (ox), suelo del andén respecto a los ojos,
     hueco libre (distancia al eje: xMin…xMax; a lo largo: zA delante … zB detrás), segundos de espera propios del viaje y estilo ---------- */
  const TEMA = {
    volcan: { logo: 'vulkan', estilo: 'tiki', puertasSeguras: 1, opDz: -2.1, opDd: .45,  gente: ['packs/modelos/a3D-aldeano-lite.glb', 'packs/modelos/a3D-aldeana-lite.glb', 'packs/modelos/a3D-sirvienta-lite.glb', 'packs/modelos/a3D-herrero-lite.glb'], lado: 1, ox: .27, suelo: -1.62, xMin: 1.75, xMax: 4.05, zA: -8.5, zB: 5, techo: 2.6, espera: 0,
      luz: [0xffd6a0, 0x7a4a7a], guirnalda: [0xff5a3c, 0xffc23a, 0x2fc4a8, 0xff7ac0, 0x8fe04a], confeti: [0xff5a3c, 0xffc23a, 0x2fc4a8, 0xff7ac0, 0xffffff], globo: 0xff5a3c },
    madmine: { logo: 'madmine', estilo: 'mina', puertasSeguras: 1, gente: ['packs/modelos/a3D-herrero-lite.glb', 'packs/modelos/a3D-aldeano-lite.glb', 'packs/modelos/a3D-aldeana-lite.glb', 'packs/modelos/a3D-sirvienta-lite.glb'], lado: 1, ox: .27, suelo: -1.21, xMin: 1.75, xMax: 5.4, zA: -9, zB: 5.5, techo: 2.45, espera: 0,
      luz: [0xffe2b8, 0x6a4a3a], guirnalda: [0xe63b2e, 0xffc23a, 0x2f8fd8, 0x3fbf5a, 0xffffff], confeti: [0xe63b2e, 0xffc23a, 0x9a5cff, 0x2fd08a, 0xffffff], globo: 0x9a5cff },
    wildwaters: { logo: 'wildwaters', estilo: 'barco', puertasSeguras: 1, gente: ['packs/modelos/a3D-aldeano-lite.glb', 'packs/modelos/a3D-sirvienta-lite.glb', 'packs/modelos/a3D-herrero-lite.glb', 'packs/modelos/a3D-aldeana-lite.glb'], lado: 1, ox: .27, suelo: -.9, xMin: 1.75, xMax: 4.6, zA: -9, zB: 2.5, techo: 2.5, espera: 3,
      luz: [0xfff2d8, 0x2a5a4a], guirnalda: [0x1fb5c0, 0xffd23a, 0xff6a3a, 0xffffff, 0x7a4ad8], confeti: [0x1fb5c0, 0xffd23a, 0xff6a3a, 0xffffff, 0x3fdf8a], globo: 0x1fb5c0 },
    cybertrip: { logo: 'cybertrip', estilo: 'neon', puertasSeguras: 1, gente: ['packs/modelos/a3D-aldeano-lite.glb', 'packs/modelos/a3D-robot-lite.glb', 'packs/modelos/a3D-aldeana-lite.glb', 'packs/onride/cybertrip/modelos/robot-rig.glb'], lado: 1, ox: .27, suelo: -1.0, xMin: 2.1, xMax: 7.5, zA: -9, zB: 6, techo: 3.2, espera: 4.2,
      luz: [0xd8c8ff, 0x2a1050], guirnalda: [0x38e6ff, 0xff2d95, 0xb02ae0, 0xfff176], confeti: [0x38e6ff, 0xff2d95, 0xfff176, 0xb02ae0, 0xffffff], globo: 0xff2d95 },
    mevisky: { logo: 'mevisky', estilo: 'cielo', puertasSeguras: 1, opDz: -3.2, opDd: -1.7,  gente: ['packs/modelos/a3D-aldeano-lite.glb', 'packs/modelos/a3D-bufon-lite.glb', 'packs/modelos/a3D-aldeana-lite.glb', 'packs/modelos/a3D-sirvienta-lite.glb'], lado: 1, ox: .27, suelo: -1.35, xMin: 5.2, xMax: 9.2, zA: -9, zB: 6, techo: 3.2, espera: 2.5,
      luz: [0xfff0e8, 0xb89ad8], guirnalda: [0xff8fb1, 0xffd36b, 0x8fd6ff, 0xb9f28f, 0xc8a8ff], confeti: [0xff8fb1, 0xffd36b, 0x8fd6ff, 0xb9f28f, 0xffffff], globo: 0xff8fb1 },
    holidayworld: { logo: 'holidayworld', deck: true, opLuz: 2.1, opDz: -1.8, opDd: .3, estilo: 'fiesta', puertasSeguras: 1, gente: ['packs/modelos/a3D-bufon-lite.glb', 'packs/modelos/a3D-sirvienta-lite.glb', 'packs/modelos/a3D-aldeano-lite.glb', 'packs/modelos/a3D-aldeana-lite.glb'], lado: 1, ox: .27, suelo: -.95, xMin: 1.75, xMax: 5, zA: -9, zB: 5, techo: 2.6, espera: 0,
      luz: [0xffd8b0, 0x3a2a5a], guirnalda: [0xff7a1a, 0x7a3ad8, 0x3fbf5a, 0xe63b2e, 0xffffff], confeti: [0xff7a1a, 0x7a3ad8, 0x3fdf6a, 0xe63b2e, 0xffffff], globo: 0xff7a1a },
    /* v52.1 · MICROCOASTER: andén en el lado de Mevi (sobre la mesa del desayuno); al volver, el pequeño (Héctor) le da su globo sin que ella baje (el viaje lo recoge en G.userData.hijo; daGlobo salta la bajada con el operador) */
    microcoaster: { logo: 'microcoaster', estilo: 'cielo', puertasSeguras: 1, lado: -1, ox: .27, xMin: 1.75, xMax: 6, zA: -9, zB: 5, techo: 2.6, espera: 0, daGlobo: true,
      luz: [0xfff0dc, 0x8a6a4a], guirnalda: [0xe8322e, 0xffc23a, 0x2fa0e0, 0x4fc05a, 0xffffff], confeti: [0xe8322e, 0xffc23a, 0x2fa0e0, 0x4fc05a, 0xffffff], globo: 0xe8322e }
  };
  /* textos del panel del semáforo */
  const TX = {
    es: { prox: 'PRÓXIMA SALIDA', prep: 'PREPARADOS', listos: 'LISTOS', ya: '¡YA!', viaje: '¡BUEN VIAJE!', llega: '¡BIENVENIDOS!', ent: 'ENTRADA', sal: 'SALIDA' },
    en: { prox: 'NEXT DEPARTURE', prep: 'READY', listos: 'SET', ya: 'GO!', viaje: 'ENJOY THE RIDE!', llega: 'WELCOME BACK!', ent: 'ENTRANCE', sal: 'EXIT' },
    ca: { prox: 'PROPERA SORTIDA', prep: 'PREPARATS', listos: 'LLESTOS', ya: 'JA!', viaje: 'BON VIATGE!', llega: 'BENVINGUTS!', ent: 'ENTRADA', sal: 'SORTIDA' }
  };

  /* ---------- carga de recursos (una sola vez por página) ---------- */
  const sc = u => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
  let PROM = null, PROMG = null;   /* v53.18 · modo gafas (onride-gafas.js): las personas en su versión ligera (≤ 4 000 triángulos, mismo esqueleto y clips); se guardan aparte */
  /* fase 3 (norma de calidad 15-12): también en gafas se cargan las personas COMPLETAS (15 000 triángulos, su textura y sus normales); el coste se baja con ORQ.lodDist según la distancia
     (completas de cerca, la mitad a media distancia, un cuarto de lejos: mismas uv, piel y textura), no con un modelo ligero para todos que de cerca se veía facetado */
  const MOD = u => u, GAF = () => !!(window.ORQ && ORQ.gafas);
  function recursos(raiz) {
    if (GAF() !== (PROMG === true)) { PROM = null; } PROMG = GAF();
    if (PROM) return PROM;
    const T = THREE, img = u => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
    const libs = (window.MeshoptDecoder ? Promise.resolve() : sc(raiz + 'lib/meshopt.js')).then(() => T.GLTFLoader ? 0 : sc(raiz + 'lib/gltf.js'));
    const fu = (document.fonts && window.FontFace && ![...document.fonts].some(f => f.family.replace(/['"]/g, '') === 'Russo')) ? new FontFace('Russo', 'url(' + raiz + 'fuentes/russo-one.woff2)').load().then(f => { document.fonts.add(f); }).catch(() => {}) : Promise.resolve();
    PROM = Promise.all([libs, fu]).then(() => { const L = new T.GLTFLoader(); if (window.MeshoptDecoder) L.setMeshoptDecoder(window.MeshoptDecoder);
      const gl = u => new Promise(ok => L.load(u, ok, null, e => { console.warn('OnRide estación', u, e); ok(null); }));
      return Promise.all([1, 2, 3, 4, 5].map(i => gl(MOD(raiz + 'juegos/diana/fam-' + i + '.glb'))).concat([gl(MOD(raiz + 'packs/modelos/krazygolf-golfista.glb?v=36.3')), img(raiz + 'packs/onride/logo-onride.webp?v=49.1'), img(raiz + 'packs/onride/avhub-isotipo.webp?v=48.6')])); })
      .then(r => ({ fam: r.slice(0, 5), golf: r[5], logo: r[6], iso: r[7] }))
      .catch(e => { console.warn('OnRide estación', e); PROM = null; return { fam: [], golf: null, logo: null, iso: null }; });
    return PROM;
  }
  /* v52.67 · modelos riggeados extra para variar la gente de la cola (uno por personaje, con caché) */
  const GXC = {}, cargaX = (raiz, u0) => { const u = MOD(u0); return GXC[u] || (GXC[u] = new Promise(ok => { const L = new THREE.GLTFLoader(); if (window.MeshoptDecoder) L.setMeshoptDecoder(window.MeshoptDecoder); L.load(raiz + u, ok, null, e => { console.warn('OnRide estación', u, e); ok(null); }); })); };
  const logos = {};
  const logoViaje = (raiz, n) => logos[n] || (logos[n] = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = raiz + 'packs/onride/logos/hd/' + n + '.webp?v=52.3'; }));
  const AUD = {};
  const audio = (A, u) => AUD[u] || (AUD[u] = fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(ab => new Promise((ok, ko) => { const p = A.decodeAudioData(ab, ok, ko); if (p && p.then) p.then(ok, ko); })).catch(() => { delete AUD[u]; return null; }));

  /* ---------- la estación de un viaje ---------- */
  function monta(id, S, W, tm, op) {
    const T = THREE, raiz = op.raiz || '../', s = tm.lado, lang = ((document.documentElement.lang || 'es').slice(0, 2)), tx = TX[lang] || TX.es;
    const K = h => { const c = new T.Color(h); return T.sRGBEncoding ? c.convertSRGBToLinear() : c; };
    const geos = [], mats = [], texs = [];
    const G = new T.Group(); G.name = 'estacion'; G.visible = false; G.userData.noAligeraQ = 1; W.add(G);   /* gafas (fase 3): la estación no se simplifica a ciegas (pocos triángulos y se ve de cerca) */
    const E = new T.Group(); G.add(E);   /* marco del andén: x = distancia al eje (con su lado), y = suelo del andén, z = a lo largo */
    const P = (d, y, z) => new T.Vector3(s * d, y, z);

    /* materiales: matcap pintado (no dependen de las luces de cada viaje) */
    function matcapTex(cLuz, cSom) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
      const a = new T.Color(cLuz), b = new T.Color(cSom), m = (k) => '#' + b.clone().lerp(a, k).getHexString();
      x.fillStyle = m(.18); x.fillRect(0, 0, 128, 128);
      let g = x.createRadialGradient(46, 40, 4, 64, 64, 64); g.addColorStop(0, '#ffffff'); g.addColorStop(.18, m(1)); g.addColorStop(.62, m(.62)); g.addColorStop(.92, m(.3)); g.addColorStop(1, m(.42));
      x.fillStyle = g; x.beginPath(); x.arc(64, 64, 64, 0, TAU); x.fill();
      g = x.createRadialGradient(64, 64, 52, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.22)'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 64, 0, TAU); x.fill();
      const t = new T.CanvasTexture(cv); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; texs.push(t); return t; }
    const MC = matcapTex(tm.luz[0], new THREE.Color(tm.luz[1]).lerp(new THREE.Color(0x4a4650), .55).getHex());
    const mm = (c, o) => { const m = new T.MeshMatcapMaterial(Object.assign({ color: K(c), matcap: MC }, o || {})); mats.push(m); return m; };
    const mb = (c, o) => { const m = new T.MeshBasicMaterial(Object.assign({ color: K(c) }, o || {})); mats.push(m); return m; };
    const halo = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      const t = new T.CanvasTexture(cv); texs.push(t); return t; })();
    const brillo = (c, tam) => { const m = new T.SpriteMaterial({ map: halo, color: K(c), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }); mats.push(m); const sp = new T.Sprite(m); sp.scale.setScalar(tam); return sp; };
    const geo = g => { geos.push(g); return g; };
    const caja = (w, h, d, mat, x, y, z, padre) => { const o = new T.Mesh(geo(new T.BoxGeometry(w, h, d)), mat); o.position.set(x, y, z); (padre || E).add(o); return o; };
    const cil = (r1, r2, h, mat, x, y, z, padre, n) => { const o = new T.Mesh(geo(new T.CylinderGeometry(r1, r2, h, n || 10)), mat); o.position.set(x, y, z); (padre || E).add(o); return o; };
    const esf = (r, mat, x, y, z, padre, n) => { const o = new T.Mesh(geo(new T.SphereGeometry(r, n || 14, Math.max(6, (n || 14) >> 1))), mat); o.position.set(x, y, z); (padre || E).add(o); return o; };
    const tor = (R, r, mat, x, y, z, padre, rx, seg) => { const o = new T.Mesh(geo(new T.TorusGeometry(R, r, 8, seg || 18)), mat); o.position.set(x, y, z); o.rotation.x = rx || 0; (padre || E).add(o); return o; };
    const cono = (r, h, mat, x, y, z, padre, rx, rz) => { const o = new T.Mesh(geo(new T.ConeGeometry(r, h, 8)), mat); o.position.set(x, y, z); o.rotation.set(rx || 0, 0, rz || 0); (padre || E).add(o); return o; };
    const tubo = (a, b, r, mat, padre) => { const d = b.clone().sub(a), o = new T.Mesh(geo(new T.CylinderGeometry(r, r, d.length(), 8)), mat); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); (padre || E).add(o); return o; };
    const lienzo = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new T.CanvasTexture(cv); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; t.anisotropy = 4; texs.push(t); return { cv, x: cv.getContext('2d'), t }; };
    const cartel = (w, h, lz, padre, x, y, z, ry) => { const m = mb(0xffffff, { map: lz.t, transparent: true, side: T.DoubleSide }); const o = new T.Mesh(geo(new T.PlaneGeometry(w, h)), m); o.position.set(x, y, z); o.rotation.y = ry || 0; (padre || E).add(o); return o; };
    const fuente = "'Russo One','Russo',Impact,'Arial Black',sans-serif";

    /* ---------- estilo de cada viaje: postes, barandillas y piezas del semáforo ---------- */
    const ST = {
      tiki: { poste: mm(0x9a6a3a), tubo: mm(0xd9b877), r: .035, cuerda: true, base: mm(0x6a4424), metal: mm(0xc9a060) },
      mina: { poste: mm(0x7a5634), tubo: mm(0xc8a878), r: .028, cuerda: true, base: mm(0x4a3220), metal: mm(0x6a6a70) },
      barco: { poste: mm(0x8a5a32), tubo: mm(0xe8d8b0), r: .04, cuerda: true, base: mm(0x5a3a22), metal: mm(0xc8a048) },
      neon: { poste: mm(0x22243a), tubo: mb(0x38e6ff), r: .022, cuerda: false, base: mm(0x16182a), metal: mm(0x8a8ca8) },
      cielo: { poste: mm(0xffffff), tubo: mm(0xff9fc0), r: .035, cuerda: false, base: mm(0xffe9d6), metal: mm(0xd8d8e8) },
      fiesta: { poste: mm(0x2a2238), tubo: mm(0xff7a1a), r: .03, cuerda: false, base: mm(0x1c1626), metal: mm(0x6a5a7a) }
    }[tm.estilo] || null;
    const sty = ST || { poste: mm(0x888888), tubo: mm(0xcccccc), r: .03, cuerda: false, base: mm(0x555555), metal: mm(0x999999) };

    /* ---------- plano del andén (distancias al eje) ---------- */
    const a = tm.xMin, b = tm.xMax, ancho = b - a;
    const d1 = a + (ancho > 3 ? 1.45 : 1.25), d2 = Math.min(b - .15, d1 + (ancho > 3 ? 1.15 : .95)), dm = (d1 + d2) / 2;
    const PL = {
      puertas: [-1.85, -.55, .75],          /* z de los postes de las puertas del andén (dos hojas) */
      embarque: tm.puertasSeguras ? [[a + 1.75, -1.25], [a + 1.75, .2]] : [[a + .95, -1.25], [a + .95, .2]],   /* v53.22 · MM-76 · con puertasSeguras el público espera TRAS la franja de peligro (a+1,75), fuera del barrido de las hojas (1,18 m) */
      cola: [[dm, .75], [dm, 1.85], [dm, 2.95]], colaZ: [-.6, Math.min(tm.zB - .4, 4.6)],
      torno: [dm, -.75], consola: [a + .5 + (tm.opDd || 0), -4.7 + (tm.opDz || 0)], operador: [a + .7 + (tm.opDd || 0), -3.25 + (tm.opDz || 0)],   /* v53.19 · P8 · opDd/opDz: desplazan operador y consola (lateral / a lo largo) en los viajes donde se perdía de vista */   /* v53.5 · P7 · el operador ya no se esconde tras la caseta: la caseta pasa 1,2 m hacia delante y él se queda de pie en el andén, 1,45 m por detrás de ella (a ~34° de la mirada de frente y a 3,9 m), mirando al viajero */
      salida: [-5.9, a + .55, Math.min(b - .1, a + 2.3)], semaforo: [a + .15, -7.4], arco: Math.min(tm.zB - .3, 4.4)
    };
    /* v53.58 · tm.deck: andén de tablones propio para los viajes cuyo mundo no trae suelo bajo la estación (HOLIDAY WORLD: el operador y la consola colgaban en el aire más allá de la jaula del ascensor).
       Cubre de xMin−.3 a xMax y de zA a zB, con su canto y sus vigas por debajo; la cara superior queda justo en y = 0 (el suelo del andén). */
    if (tm.deck) {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const x = cv.getContext('2d');
      for (let i = 0; i < 8; i++) { const v = 78 + ((i * 37) % 24); x.fillStyle = 'rgb(' + (v + 40) + ',' + (v + 8) + ',' + (v - 24) + ')'; x.fillRect(0, i * 32, 256, 32); x.fillStyle = 'rgba(30,18,8,.75)'; x.fillRect(0, i * 32, 256, 2);
        for (let k = 0; k < 14; k++) { x.strokeStyle = 'rgba(40,24,10,' + (.12 + (k % 3) * .06) + ')'; x.beginPath(); const yy = i * 32 + 3 + k * 2; x.moveTo(0, yy); x.lineTo(256, yy + ((k * 7 + i) % 3) - 1); x.stroke(); }
        x.fillStyle = 'rgba(20,12,6,.8)'; x.fillRect(((i * 97) % 200) + 10, i * 32, 2, 32); x.fillStyle = '#2a1e12'; for (const px of [14, 242]) { x.beginPath(); x.arc(px, i * 32 + 16, 2.2, 0, TAU); x.fill(); } }
      const tt = new T.CanvasTexture(cv); tt.wrapS = tt.wrapT = T.RepeatWrapping; tt.repeat.set(Math.max(1, Math.round((tm.xMax - tm.xMin + .3) / 1.6)), Math.max(1, Math.round((tm.zB - tm.zA) / 1.6))); if (T.sRGBEncoding) tt.encoding = T.sRGBEncoding; tt.anisotropy = 4; texs.push(tt);
      const mT = mm(0xffffff, { map: tt }), mV = mm(0x3a2a1a), x0 = tm.xMin - .3, x1 = tm.xMax, ww = x1 - x0, zz0 = tm.zA, zz1 = tm.zB, zl = zz1 - zz0;
      caja(ww, .14, zl, mT, s * (x0 + x1) / 2, -.07, (zz0 + zz1) / 2);
      for (let k = 0; k <= Math.round(zl / 1.5); k++) caja(ww + .1, .22, .14, mV, s * (x0 + x1) / 2, -.25, zz0 + .1 + k * (zl - .2) / Math.max(1, Math.round(zl / 1.5)));
      [x0 + .05, x1 - .05].forEach(dx => caja(.12, .3, zl, mV, s * dx, -.2, (zz0 + zz1) / 2));
    }

  /* CUERDA TRENZADA (WILD WATERS pasada 3): tres cordones bien marcados. Un tubo de sección trilobulada (suave, 3 crestas) cuyo giro sigue el paso de torsión, con UV (U = vuelta, V = longitud / 3 pasos) y una textura de cáñamo
     (cordones diagonales con hendiduras oscuras y fibras; el relieve va en el canal azul del segundo mapa) cuya diagonal coincide con las crestas: se lee trenzada a 2 m. Normales radiales (sin costura), muestreo ≥ 5 anillos por paso de torsión.
     cuerdaAnade(acc, pts, r, nr, paso, giro, claro, oscuro) suma una cuerda siguiendo la poligonal pts; cuerdaVueltas ata un cabo alrededor de un poste (vueltas + cabo suelto + nudo); cuerdaNudo hace un nudo grueso;
     cuerdaMalla(T, acc) la vuelve geometría; cuerdaTexDib(x, N, alto) pinta la textura (alto = true: mapa de relieve/oclusión). */
  function cuerdaTexDib(x, N, alto) { const L = 16, G = []; let s = 7331; for (let i = 0; i < L * L; i++) { s = (s * 16807) % 2147483647; G.push(s / 2147483647); }
    const vnt = (u, v, P) => { const px = u * P, py = v * P, i = Math.floor(px), j = Math.floor(py), fx = px - i, fy = py - j, a = (p, q) => G[(((p % P) + P) % P) % L + ((((q % P) + P) % P) % L) * L], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return (a(i, j) * (1 - sx) + a(i + 1, j) * sx) * (1 - sy) + (a(i, j + 1) * (1 - sx) + a(i + 1, j + 1) * sx) * sy; };
    const im = x.createImageData(N, N), d = im.data;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N, v = j / N, f = ((3 * (u - v) + .5) % 1 + 1) % 1, body = Math.pow(Math.sin(Math.PI * f), .5), fib = .5 + .5 * Math.sin(f * 62.8 + vnt(u, v, 8) * 9 + vnt(u, v, 16) * 4), n = vnt(u, v, 16),
        h = Math.max(0, Math.min(1, body * (.7 + .3 * fib) * (.88 + .24 * n))), k = (j * N + i) * 4;
      if (alto) { d[k] = 128; d[k + 1] = 128; d[k + 2] = 255 * (.28 + .72 * h) | 0; d[k + 3] = 255; }
      else { const lum = .26 + .74 * h; d[k] = 255 * lum | 0; d[k + 1] = 255 * lum * .97 | 0; d[k + 2] = 255 * lum * .92 | 0; d[k + 3] = 255; } }
    x.putImageData(im, 0, 0); }
  function cuerdaAnade(acc, pts, r, nr, paso, giro, cA, cB) { const n0 = pts.length, S = [0]; for (let i = 1; i < n0; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])); const Lg = S[n0 - 1]; if (Lg < 1e-3) return;
    nr = Math.max(7, nr); acc.N = acc.N || []; acc.U = acc.U || [];
    const n = Math.max(3, Math.round(Lg / Math.min(paso, giro / 5)) + 1), at = s => { let i = 1; while (i < n0 - 1 && S[i] < s) i++; const t = Math.min(1, Math.max(0, (s - S[i - 1]) / Math.max(1e-6, S[i] - S[i - 1]))); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t, pts[i - 1][2] + (pts[i][2] - pts[i - 1][2]) * t]; };
    const base = acc.P.length / 3, NR = nr + 1; let u = [0, 0, 0], dt = Math.min(paso, giro / 5);
    for (let j = 0; j < n; j++) { const s = j / (n - 1) * Lg, p = at(s), a = at(Math.max(0, s - dt * .6)), b = at(Math.min(Lg, s + dt * .6)); let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const lt = Math.hypot(t[0], t[1], t[2]) || 1; t = [t[0] / lt, t[1] / lt, t[2] / lt];
      if (j === 0) { const ref = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; u = [t[1] * ref[2] - t[2] * ref[1], t[2] * ref[0] - t[0] * ref[2], t[0] * ref[1] - t[1] * ref[0]]; } else { const d = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = [u[0] - t[0] * d, u[1] - t[1] * d, u[2] - t[2] * d]; }
      const lu = Math.hypot(u[0], u[1], u[2]) || 1; u = [u[0] / lu, u[1] / lu, u[2] / lu]; const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], tp = j === 0 || j === n - 1 ? .5 : 1, tw = 6.2832 * s / giro;
      for (let k = 0; k <= nr; k++) { const kk = k % nr, an = k / nr * 6.2832, lo = Math.cos(3 * an - tw), rho = r * (1 + .17 * lo) * tp, cs_ = Math.cos(an), sn_ = Math.sin(an), ca = cs_ * rho, sa = sn_ * rho, sh = .82 + .18 * (lo * .5 + .5), fb = .94 + .06 * Math.sin(s * 70 + kk * 5.1);
        acc.P.push(p[0] + u[0] * ca + v[0] * sa, p[1] + u[1] * ca + v[1] * sa, p[2] + u[2] * ca + v[2] * sa); acc.N.push(u[0] * cs_ + v[0] * sn_, u[1] * cs_ + v[1] * sn_, u[2] * cs_ + v[2] * sn_); acc.U.push(k / nr, s / (3 * giro));
        acc.C.push((cB[0] + (cA[0] - cB[0]) * sh) * fb, (cB[1] + (cA[1] - cB[1]) * sh) * fb, (cB[2] + (cA[2] - cB[2]) * sh) * fb); }
      if (j) { const a0 = base + (j - 1) * NR, b0 = base + j * NR; for (let k = 0; k < nr; k++) { const k2 = k + 1; acc.I.push(a0 + k, b0 + k, a0 + k2, a0 + k2, b0 + k, b0 + k2); } } } }
  function cuerdaNudo(acc, cx, cy, cz, r, cA, cB) { acc.N = acc.N || []; acc.U = acc.U || []; const LO = 10, LA = 6, base = acc.P.length / 3;
    for (let q = 0; q <= LA; q++) for (let k = 0; k <= LO; k++) { const la = q / LA * Math.PI, lo = k / LO * 6.2832, bu = 1 + .2 * Math.sin(3 * lo + la * 2) + .12 * Math.cos(2 * la * 2), nx = Math.sin(la) * Math.cos(lo), ny = Math.cos(la), nz = Math.sin(la) * Math.sin(lo);
      acc.P.push(cx + nx * r * 1.55 * bu, cy + ny * r * 1.05 * bu, cz + nz * r * 1.55 * bu); acc.N.push(nx, ny, nz); acc.U.push(k / LO, q / LA * 1.2); const sh = .7 + .3 * (ny * .5 + .5); acc.C.push(cB[0] + (cA[0] - cB[0]) * sh, cB[1] + (cA[1] - cB[1]) * sh, cB[2] + (cA[2] - cB[2]) * sh); }
    for (let q = 0; q < LA; q++) for (let k = 0; k < LO; k++) { const a0 = base + q * (LO + 1) + k, b0 = a0 + LO + 1; acc.I.push(a0, a0 + 1, b0, a0 + 1, b0 + 1, b0); } }
  function cuerdaVueltas(acc, cx, cy, cz, R, r, vueltas, nr, paso, giro, cA, cB) { const pts = [], m = 12; for (let q = 0; q <= vueltas * m; q++) { const an = q / m * 6.2832 + .5; pts.push([cx + Math.cos(an) * (R + r * .9), cy + q / m * r * 2.1, cz + Math.sin(an) * (R + r * .9)]); }
    const l = pts[pts.length - 1]; pts.push([l[0] + (l[0] - cx) * .35, l[1] - r * 1.5, l[2] + (l[2] - cz) * .35], [l[0] + (l[0] - cx) * .6, l[1] - r * 5.5, l[2] + (l[2] - cz) * .6], [l[0] + (l[0] - cx) * .75, l[1] - r * 9, l[2] + (l[2] - cz) * .75]); cuerdaAnade(acc, pts, r * .85, nr, paso, giro, cA, cB);
    cuerdaNudo(acc, l[0] + (l[0] - cx) * .08, l[1] + r * .6, l[2] + (l[2] - cz) * .08, r * 1.15, cA, cB); }
  function cuerdaMalla(T, acc) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(acc.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(acc.N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(acc.U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(acc.C, 3)); g.setIndex(acc.I); return g; }
    const ROPE = { P: [], C: [], I: [] };   /* v52.31 · todas las cuerdas de las barreras, en una sola malla */
    /* ---------- barandillas de la cola y del andén ---------- */
    const barandilla = (pts, h) => { for (let i = 0; i < pts.length; i++) { const p = pts[i]; cil(sty.r * 1.5, sty.r * 1.8, h, sty.poste, p.x, h / 2, p.z, null, 8);
        if (tm.estilo === 'tiki' || tm.estilo === 'mina' || tm.estilo === 'barco') esf(sty.r * 2.2, sty.poste, p.x, h + .02, p.z, null, 8);
        if (tm.estilo === 'neon') cil(sty.r * 1.6, sty.r * 1.6, .06, sty.neon || (sty.neon = mb(0xff2d95)), p.x, h - .02, p.z, null, 8);
        if (sty.cuerda) { const hc = K({ tiki: 0xc8a060, mina: 0xb8985f, barco: 0xc4a468 }[tm.estilo] || 0xc4a468), cA = [hc.r, hc.g, hc.b], cB = cA.map(v => v * .5), rp = sty.r * .78, Rp = sty.r * 1.7, yy = h * .95;
          cuerdaVueltas(ROPE, p.x, yy - rp * 1.2, p.z, Rp, rp, 2, 8, .035, .13, cA, cB);   /* tres cordones; dos vueltas de cabo atadas a cada poste */
          if (i) { const q = pts[i - 1], L = Math.hypot(p.x - q.x, p.z - q.z), sag = Math.min(.16, L * .09), ln = []; for (let j = 0; j <= 16; j++) { const t = j / 16; ln.push([q.x + (p.x - q.x) * t, yy - sag * (1 - (2 * t - 1) * (2 * t - 1)), q.z + (p.z - q.z) * t]); } cuerdaAnade(ROPE, ln, rp, 8, .035, .13, cA, cB); } }   /* cuerda con caída (catenaria) entre postes */
        else if (i) { const q = pts[i - 1]; [h * .52, h * .95].forEach(yy => tubo(new T.Vector3(q.x, yy, q.z), new T.Vector3(p.x, yy, p.z), sty.r * .55, sty.tubo)); } } };
    /* v50.6 · PANELES DE TEXTO LED DE PUNTOS: se dibuja el texto/logo en una rejilla pequeña (cols × filas, sin suavizado) y cada celda pasa a ser un LED redondo
       encendido (con su color y un halo) o apagado (gris oscuro), sobre fondo negro. paso = lado de cada LED en píxeles del lienzo. */
    const ledMats = [];
    const led = (lz, paso, dibuja, fondo) => { const cols = Math.floor(lz.cv.width / paso), filas = Math.floor(lz.cv.height / paso), sm = led.sm || (led.sm = document.createElement('canvas')); sm.width = cols; sm.height = filas;
      const sx = sm.getContext('2d', { willReadFrequently: true }); sx.clearRect(0, 0, cols, filas); sx.imageSmoothingEnabled = true; dibuja(sx, cols, filas);
      const d = sx.getImageData(0, 0, cols, filas).data, x = lz.x, r = paso * .37, w = lz.cv.width, h = lz.cv.height;
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = fondo || '#05060b'; x.fillRect(0, 0, w, h);
      const on = [];
      for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) { const k = (j * cols + i) * 4, a = d[k + 3], cx = (i + .5) * paso, cy = (j + .5) * paso;
        if (a < 80) { x.fillStyle = 'rgba(74,80,100,.30)'; x.beginPath(); x.arc(cx, cy, r * .78, 0, TAU); x.fill(); }
        else on.push([cx, cy, Math.min(255, d[k] * 1.12 + 22) | 0, Math.min(255, d[k + 1] * 1.12 + 22) | 0, Math.min(255, d[k + 2] * 1.12 + 22) | 0]); }
      x.globalCompositeOperation = 'lighter'; on.forEach(q => { x.fillStyle = 'rgba(' + q[2] + ',' + q[3] + ',' + q[4] + ',.20)'; x.beginPath(); x.arc(q[0], q[1], r * 1.9, 0, TAU); x.fill(); });
      x.globalCompositeOperation = 'source-over'; on.forEach(q => { x.fillStyle = 'rgb(' + q[2] + ',' + q[3] + ',' + q[4] + ')'; x.beginPath(); x.arc(q[0], q[1], r, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(q[0] - r * .25, q[1] - r * .25, r * .38, 0, TAU); x.fill(); });
      x.restore(); lz.t.needsUpdate = true; };
    /* texto en una rejilla: se ajusta el cuerpo para que quepa; marco de puntos opcional */
    const ledTexto = (x, cols, filas, t, y, px, col) => { x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; let sz = px; x.font = '700 ' + sz + 'px ' + fuente; while (sz > 6 && x.measureText(t).width > cols - 6) { sz--; x.font = '700 ' + sz + 'px ' + fuente; } x.fillText(t, cols / 2, y); };
    const ledMarco = (x, cols, filas, col) => { x.fillStyle = col; x.fillRect(1, 1, cols - 2, 1); x.fillRect(1, filas - 2, cols - 2, 1); x.fillRect(1, 1, 1, filas - 2); x.fillRect(cols - 2, 1, 1, filas - 2); };
    const linea = (d, z0, z1, paso) => { const n = Math.max(1, Math.round(Math.abs(z1 - z0) / paso)), r = []; for (let i = 0; i <= n; i++) r.push(P(d, 0, z0 + (z1 - z0) * i / n)); return r; };
    barandilla(linea(d1, PL.colaZ[0] + .35, PL.colaZ[1], 1.3), 1.0);
    if (d2 < b - .05) barandilla(linea(d2, PL.colaZ[0], PL.colaZ[1], 1.3), 1.0);
    /* al final de la cola, la barandilla dobla hacia fuera (la gente llega por detrás, bajo el arco) */
    barandilla([P(d1, 0, PL.colaZ[0] + .35), P(a + .35, 0, PL.colaZ[0] + .35)], 1.0);
    barandilla([P(a + .35, 0, -2.25), P(a + .35, 0, -4.6)], 1.0);
    if (ROPE.P.length) { const gr = geo(cuerdaMalla(T, ROPE)), tC = lienzo(256, 256), tR = lienzo(256, 256); cuerdaTexDib(tC.x, 256, false); cuerdaTexDib(tR.x, 256, true); [tC.t, tR.t].forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; }); tR.t.encoding = T.LinearEncoding;
      const mr = mm(0xffffff, { vertexColors: true, map: tC.t, bumpMap: tR.t, bumpScale: 3 }); const mc = new T.Mesh(gr, mr); E.add(mc); }   /* pasada 3 · cuerda con textura de cáñamo trenzado y relieve */

    /* v53.22 · MM-76 · FRANJA DE PELIGRO negra/amarilla (solo viajes con puertasSeguras, hoy MADMINE): banda en el suelo a a+1,22…a+1,46, z −2,05…0,95 — el barrido de las hojas (1,18 m desde a) queda DELANTE de ella y el público espera detrás (embarque a a+1,75) */
    if (tm.puertasSeguras) { const lzF = lienzo(128, 128), xf = lzF.x; xf.fillStyle = '#f7c948'; xf.fillRect(0, 0, 128, 128); xf.fillStyle = '#151310'; for (let i = -2; i < 6; i++) { xf.save(); xf.translate(i * 32, 0); xf.rotate(Math.PI / 4); xf.fillRect(0, -40, 16, 220); xf.restore(); } lzF.t.wrapS = lzF.t.wrapT = T.RepeatWrapping; lzF.t.repeat.set(1, 6); lzF.t.needsUpdate = true; caja(.24, .012, 3.0, mm(0xffffff, { map: lzF.t }), s * (a + 1.34), .012, -.55, null); }
    /* ---------- puertas del andén: dos hojas que se abren hacia dentro (nunca hacia la vía) ---------- */
    const hojas = [], luces = [];
    const vidrio = mm(tm.estilo === 'neon' ? 0x5a6aa8 : 0xbfd8e8, { transparent: true, opacity: .38, depthWrite: false });
    for (let i = 0; i < 2; i++) { const z0 = PL.puertas[i], z1 = PL.puertas[i + 1], L = z1 - z0 - .12;
      [z0, z1].forEach(z => { cil(.045, .05, 1.12, sty.poste, s * a, .56, z, null, 10); });
      const hj = new T.Group(); hj.position.set(s * a, 0, z0 + .06); E.add(hj);
      caja(.04, .9, L, vidrio, 0, .55, L / 2, hj); caja(.05, .05, L, sty.metal, 0, 1.0, L / 2, hj); caja(.05, .05, L, sty.metal, 0, .1, L / 2, hj); caja(.05, .9, .05, sty.metal, 0, .55, L - .02, hj);
      hojas.push({ g: hj, abre: 0 });
      const lz = esf(.05, mb(0xff3322), s * a, 1.17, z1, null, 10); const gl = brillo(0xff3322, .35); gl.position.copy(lz.position); E.add(gl); luces.push({ m: lz, g: gl }); }

    /* ---------- torniquete de ENTRADA (cabeza de la cola) ---------- */
    const torno = new T.Group(); torno.position.copy(P(PL.torno[0] + (d2 - d1) * .32, 0, PL.torno[1])); E.add(torno);
    caja(.22, .95, .32, sty.base, 0, .475, 0, torno); const aspas = new T.Group(); aspas.position.set(-s * .14, .85, 0); torno.add(aspas);
    for (let k = 0; k < 3; k++) { const br = new T.Mesh(geo(new T.CylinderGeometry(.018, .018, .5, 6)), sty.metal); br.rotation.z = Math.PI / 2; br.position.x = -s * .25; const pv = new T.Group(); pv.rotation.x = k * TAU / 3; pv.add(br); aspas.add(pv); }
    const lzEnt = esf(.04, mb(0x33ff66), 0, 1.0, .1, torno, 8);
    const cartelTxt = (txt, col, flecha) => { const lz = lienzo(512, 128); led(lz, 4, (x, c, f) => { const cc = col === '#1f9d4a' ? '#3dff7a' : col === '#d23a2a' ? '#ff4a3a' : '#ffd23f'; ledMarco(x, c, f, cc); ledTexto(x, c, f, (flecha === -1 ? '◀ ' : '') + txt + (flecha === 1 ? ' ▶' : ''), f * .54, 21, cc); }); return lz; };
    { const p = P(d1 - .02, 0, PL.colaZ[0] - .25); cil(.035, .035, 2.05, sty.poste, p.x, 1.02, p.z, null, 8); cartel(.9, .225, cartelTxt(tx.ent, '#1f9d4a', 0), null, p.x + s * .45, 1.92, p.z, 0); }

    /* ---------- puerta de SALIDA (delante, de lado a lado del andén) ---------- */
    const salida = []; { const z = PL.salida[0], e0 = PL.salida[1], e1 = PL.salida[2], mid = (e0 + e1) / 2, L = (e1 - e0) / 2 - .06;
      [e0, e1].forEach(d => { const p = P(d, 0, z); cil(.05, .055, 2.2, sty.poste, p.x, 1.1, p.z, null, 10); });
      { const pa = P(e0, 2.15, z), pb = P(e1, 2.15, z); tubo(pa, pb, .05, sty.poste); }
      const lz = cartelTxt(tx.sal, '#d23a2a', 0); cartel(Math.min(1.5, (e1 - e0) * .9), .32, lz, null, s * mid, 1.88, z + .03, 0); cartel(Math.min(1.5, (e1 - e0) * .9), .32, lz, null, s * mid, 1.88, z - .03, Math.PI);
      [[e0, 1], [e1, -1]].forEach(([d, k]) => { const hj = new T.Group(); hj.position.copy(P(d, 0, z)); E.add(hj); const sx = s * k;
        caja(L, .05, .04, sty.metal, sx * L / 2, 1.0, 0, hj); caja(L, .05, .04, sty.metal, sx * L / 2, .15, 0, hj); caja(L, .82, .03, vidrio, sx * L / 2, .58, 0, hj); caja(.05, .9, .05, sty.metal, sx * (L - .02), .58, 0, hj);
        salida.push({ g: hj, k: sx }); });
      var lzSal = esf(.05, mb(0xff3322), s * mid, 2.15 + .1, z, null, 10); }

    /* ---------- consola del operador ---------- */
    const con = new T.Group(); con.position.copy(P(PL.consola[0], 0, PL.consola[1])); con.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; E.add(con);
    if (tm.estilo === 'barco') {   /* v53.3 · P5 (WILD WATERS): la consola ya no es un cubo liso: caseta de tablones clavados con listones, tejadillo a dos aguas y tapa de mostrador */
      const tp = lienzo(256, 256), xq = tp.x; xq.fillStyle = '#6a4426'; xq.fillRect(0, 0, 256, 256); let sd = 91; const rd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      for (let i = 0; i < 8; i++) { const x0 = i * 32, g = 92 + rd() * 44 | 0; xq.fillStyle = 'rgb(' + g + ',' + (g * .64 | 0) + ',' + (g * .38 | 0) + ')'; xq.fillRect(x0 + 1, 0, 30, 256); for (let k = 0; k < 26; k++) { xq.strokeStyle = 'rgba(30,14,4,' + (.08 + rd() * .18) + ')'; xq.lineWidth = 1; const gx = x0 + 3 + rd() * 26; xq.beginPath(); xq.moveTo(gx, 0); xq.bezierCurveTo(gx + (rd() - .5) * 5, 80, gx + (rd() - .5) * 5, 170, gx + (rd() - .5) * 3, 256); xq.stroke(); }
        xq.fillStyle = 'rgba(20,8,2,.75)'; xq.fillRect(x0, 0, 2, 256); xq.fillStyle = 'rgba(200,170,120,.35)'; xq.fillRect(x0 + 2, 0, 1, 256); [28, 228].forEach(y => { xq.fillStyle = '#1a0e06'; xq.beginPath(); xq.arc(x0 + 16, y, 2.2, 0, 6.3); xq.fill(); }); }
      xq.fillStyle = 'rgba(40,20,8,.55)'; xq.fillRect(0, 22, 256, 12); xq.fillRect(0, 222, 256, 12); tp.t.wrapS = tp.t.wrapT = T.RepeatWrapping; tp.t.needsUpdate = true;
      const mT = mm(0xffffff, { map: tp.t }), mT2 = mm(0x8a5a32, { map: tp.t }), mTj = mm(0xb89a58);
      caja(.9, .95, .5, mT, 0, .475, 0, con); [-1, 1].forEach(sx => caja(.07, 1.0, .56, mT2, sx * .47, .5, 0, con)); caja(1.0, .06, .6, mT2, 0, .02, 0, con);
      { const tapa = caja(1.02, .06, .66, mT2, 0, .98, .02, con); tapa.rotation.x = -.18; }
      [-1, 1].forEach(sx => [-1, 1].forEach(sz => caja(.05, .78, .05, mT2, sx * .46, 1.36, sz * .26, con)));   /* cuatro postes del tejadillo */
      [-1, 1].forEach(sz => { const r = caja(1.14, .04, .52, mTj, 0, 1.86 + .11, sz * .2, con); r.rotation.x = sz * -.45; r.position.y = 1.78 + .0; r.position.z = sz * .2; caja(1.1, .03, .03, mT2, 0, 1.86, sz * .01, con); });   /* dos tablas de tejado a dos aguas */
    } else { caja(.9, .95, .5, sty.base, 0, .475, 0, con); { const tapa = caja(.95, .06, .58, sty.metal, 0, .98, .02, con); tapa.rotation.x = -.35; } }
    const botonV = cil(.06, .06, .05, mb(0x2ad05a), .22, 1.02, .02, con, 16), botonR = cil(.05, .05, .07, mb(0xe02a2a), -.25, 1.03, .05, con, 16);
    const pant = lienzo(256, 128), pantM = cartel(.42, .21, pant, con, 0, 1.18, -.18, 0); pantM.rotation.x = -.35; pantM.material.side = T.FrontSide;
    { const mic = tubo(new T.Vector3(-.12, 1.0, -.1), new T.Vector3(-.05, 1.3, .08), .012, sty.metal, con); esf(.03, mm(0x222222), -.05, 1.31, .09, con, 8); }
    let logoOR = null;   /* v49.1 · en la pantalla de la consola, el logo ONRIDE en vez de las letras cuando ya ha llegado */
    const pintaPant = (l1, l2, col) => { const x = pant.x; x.fillStyle = '#081018'; x.fillRect(0, 0, 256, 128); x.fillStyle = col || '#39ff8a'; x.textAlign = 'center'; x.textBaseline = 'middle';
      if (logoOR && l1 === 'ONRIDE LAB') { const k = Math.min(228 / logoOR.width, 50 / logoOR.height); x.drawImage(logoOR, 128 - logoOR.width * k / 2, 44 - logoOR.height * k / 2, logoOR.width * k, logoOR.height * k); } else { x.font = '700 30px ' + fuente; x.fillText(l1, 128, 44); } x.font = '700 40px ' + fuente; x.fillText(l2 || '', 128, 92); x.strokeStyle = 'rgba(57,255,138,.3)'; x.lineWidth = 3; x.strokeRect(6, 6, 244, 116); pant.t.needsUpdate = true; };
    pintaPant('ONRIDE LAB', 'OK');

    /* ---------- semáforo: tres luces con el estilo del viaje y un panel encima ---------- */
    const sem = new T.Group(); sem.position.copy(P(PL.semaforo[0], 0, PL.semaforo[1])); E.add(sem);
    const LUZ = [0xff2a1a, 0xffb21a, 0x2aff5a], lamp = [];
    let fuegos = [], campana = null, banderin = null, aros = [], pnl = null, holo = null, globos = null; const GORQ = [];
    const hy = [2.19, 1.9, 1.61];   /* v52.3 · alturas de los tres focos (rojo, ámbar, verde) dentro de la caja, 0,29 m entre centros */
    (function semaforo() { const e = tm.estilo, cara = new T.Group(); cara.position.set(s * .05, 0, 0); sem.add(cara);
      const lente = (i, r, x, y, z, padre) => { const m = esf(r, mb(LUZ[i], { transparent: true, opacity: 1 }), x, y, z, padre || cara, 16); m.scale.z = .6; m.material.color.copy(K(LUZ[i])).multiplyScalar(.2); const g = brillo(LUZ[i], r * 8); g.position.set(x, y, z + .12); g.visible = false; (padre || cara).add(g); lamp.push({ m, g, c: K(LUZ[i]) }); };
      /* v52.3 · CUERPO COMÚN de semáforo (Josep: «mal construido»): peana, poste, caja de 0,36 × 1,04 m con TRES focos alineados (rojo arriba, ámbar en medio, verde abajo),
         cada uno con su aro, su fondo negro y su visera propia (media caña encima), y dos abrazaderas que sujetan la caja al poste. Los focos no los tapa nada: lo demás va por encima o a los lados. */
      const CY = 1.9, BW = .36, BH = 1.04, BD = .2, BZ = .115, FZ = BZ + BD / 2, TOP = CY + BH / 2, negro = mb(0x07070a);
      const cuerpo = o => {
        cil(.3, .34, .1, o.mBase, 0, .05, 0, cara, o.nb || 16); cil(.2, .27, .14, o.mBase2 || o.mBase, 0, .17, 0, cara, o.nb || 16); cil(.1, .15, .1, o.mBase, 0, .29, 0, cara, o.nb || 16);   /* peana escalonada */
        cil(.05, .06, TOP - .34, o.mP, 0, .34 + (TOP - .34) / 2, 0, cara, o.np || 10);   /* poste hasta lo alto de la caja */
        caja(BW, BH, BD, o.mC, 0, CY, BZ, cara);
        [CY - .5, CY + .47].forEach(y => { caja(BW + .03, .045, .3, o.mBand, 0, y, .08, cara); if (o.rem) [-1, 1].forEach(k => esf(.014, o.rem, k * .13, y, .232, cara, 6)); });   /* abrazaderas: rodean la caja y el poste */
        hy.forEach((y, i) => { const fd = cil(.115, .115, .012, negro, 0, y, FZ + .004, cara, 20); fd.rotation.x = Math.PI / 2;
          const ar = o.neon ? new T.Mesh(geo(new T.TorusGeometry(.125, .02, 8, 28)), mb(LUZ[i])) : new T.Mesh(geo(new T.TorusGeometry(.115, .02, 8, 24)), o.mBis); ar.position.set(0, y, FZ + .008); cara.add(ar); if (o.neon) aros.push(ar);
          lente(i, .095, 0, y, FZ + .002);
          const vi = new T.Mesh(geo(new T.CylinderGeometry(.13, .13, .17, 16, 1, true, Math.PI / 2, Math.PI)), o.mV); vi.rotation.x = Math.PI / 2; vi.position.set(0, y + .004, FZ + .075); cara.add(vi); });   /* viseras: media caña sobre cada foco */
      };
      const D = { side: T.DoubleSide };
      if (e === 'tiki') { /* poste de madera tallada con bandas de ratán, cabezal con tiki, plumas y puntas a los lados */
        const rat = mm(0xd9b877), tal = mm(0x6e4424), osc = mm(0x2a1608), pin = [mm(0x2fc4a8), mm(0xff7a2a), mm(0xffc23a), mm(0xc8402a)];
        cuerpo({ mBase: mm(0x5a3418), mBase2: mm(0x4a2a14), mP: mm(0x4a2a14), mC: mm(0x3a2010), mBand: rat, mBis: mm(0x1c0e06), mV: mm(0x7a4a26, D), nb: 12, np: 8 });
        tor(.27, .025, rat, 0, .2, 0, cara, Math.PI / 2, 14); [.55, .8, 1.05, 1.25].forEach((y, k) => tor(.062, .014, k % 2 ? osc : rat, 0, y, 0, cara, Math.PI / 2, 10));   /* anillos tallados y cuerda en el poste */
        caja(.4, .3, .26, tal, 0, TOP + .15, BZ, cara); caja(.34, .05, .04, mm(0xc8402a), 0, TOP + .22, FZ + .04, cara);   /* cabezal con frente roja */
        [-1, 1].forEach(k => { caja(.07, .06, .03, mb(0xfff1c0), k * .09, TOP + .175, FZ + .035, cara); caja(.03, .03, .03, mb(0x140a04), k * .09, TOP + .175, FZ + .05, cara); caja(.04, .12, .08, tal, k * .22, TOP + .15, BZ, cara); cono(.045, .34, pin[k > 0 ? 0 : 1], k * .27, TOP + .2, BZ, cara, 0, -k * 1.1); });   /* ojos, orejas y puntas laterales */
        caja(.05, .09, .06, tal, 0, TOP + .13, FZ + .05, cara); caja(.2, .06, .03, mb(0x140a04), 0, TOP + .065, FZ + .04, cara); [-.06, 0, .06].forEach(x => caja(.03, .035, .03, mb(0xf4ecd0), x, TOP + .07, FZ + .05, cara));   /* nariz, boca y dientes */
        caja(.46, .04, .3, pin[0], 0, TOP + .32, BZ, cara); for (let k = -2; k <= 2; k++) cono(.04, .3 - Math.abs(k) * .04, pin[(k + 2) % 4], k * .09, TOP + .49 - Math.abs(k) * .02, BZ, cara, 0, -k * .2); }   /* diadema de plumas, por encima de todo */
      else if (e === 'mina') { /* hierro oxidado y madera de mina: remaches, franjas de peligro, picos cruzados, farol y campana */
        const fe = mm(0x7a4a2a), fe2 = mm(0x2a2a2e), mad = mm(0x6a4a2c), lat = mm(0xb88a3a);
        cuerpo({ mBase: mad, mBase2: mm(0x5a3a22), mP: fe, mC: mm(0x4a3426), mBand: fe2, mBis: lat, mV: mm(0x8a4a24, D), rem: lat, nb: 8, np: 8 });
        for (let q = 0; q < 6; q++) cil(.066, .066, .1, q % 2 ? mm(0xffd23a) : fe2, 0, .45 + q * .1, 0, cara, 8);   /* franjas de peligro */
        caja(.5, .06, .1, mad, 0, TOP + .03, BZ, cara); [-1, 1].forEach(k => { tubo(new T.Vector3(-k * .2, TOP + .08, BZ), new T.Vector3(k * .22, TOP + .5, BZ), .018, mad, cara); caja(.2, .04, .04, mm(0x8a8a90), k * .22, TOP + .5, BZ, cara).rotation.z = k * .5; });   /* picos cruzados */
        tubo(new T.Vector3(BW / 2, 2.25, BZ), new T.Vector3(.3, 2.25, BZ), .014, fe2, cara); tubo(new T.Vector3(.3, 2.25, BZ), new T.Vector3(.3, 2.12, BZ), .008, fe2, cara);   /* farol de minero colgado de un brazo, a la derecha */
        cil(.07, .05, .02, lat, .3, 2.11, BZ, cara, 8); cil(.045, .045, .12, mb(0xffc060), .3, 2.04, BZ, cara, 8); cil(.07, .07, .02, lat, .3, 1.97, BZ, cara, 8); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([u, v]) => cil(.006, .006, .14, fe2, .3 + u * .05, 2.04, BZ + v * .05, cara, 4));
        { const f = brillo(0xff9a3a, .45); f.position.set(.3, 2.04, BZ); cara.add(f); fuegos.push(f); }
        tubo(new T.Vector3(-BW / 2, 2.25, BZ), new T.Vector3(-.3, 2.25, BZ), .014, fe2, cara);
        }   /* v52.63 · sin campana (Josep: en MADMINE no) */
      else if (e === 'barco') { /* mástil de bambú y madera con vueltas de cuerda, salvavidas y banderín */
        const mad = mm(0x8a5a32), cue = mm(0xd8c08a), lat = mm(0x8a6a28);
        cuerpo({ mBase: mm(0x6a4424), mBase2: mad, mP: mm(0xcfae62), mC: mad, mBand: cue, mBis: lat, mV: mm(0x1fb5c0, D), nb: 12 });
        [.55, .85, 1.15].forEach(y => tor(.058, .012, mm(0x9a7a32), 0, y, 0, cara, Math.PI / 2, 10)); tor(.2, .05, cue, .1, .43, .12, cara, Math.PI / 2, 14); tor(.15, .05, cue, .1, .5, .13, cara, Math.PI / 2, 14);   /* nudos de bambú y rollo de cabo */
        tor(.14, .045, mm(0xe8322e), 0, .95, .1, cara, 0, 16); for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2; caja(.06, .09, .1, mm(0xffffff), Math.cos(an) * .14, .95 + Math.sin(an) * .14, .1, cara); }   /* salvavidas */
        cil(.02, .02, .5, mad, 0, TOP + .25, BZ, cara, 6); const ban = new T.Mesh(geo(new T.PlaneGeometry(.45, .26)), mm(0x1fb5c0, { side: T.DoubleSide })); ban.position.set(s * .25, TOP + .4, BZ); cara.add(ban); banderin = ban; }
      else if (e === 'neon') { /* caja negra con filos de neón y aros que se encienden; holograma encima */
        const nc = mb(0x38e6ff), nm = mb(0xff2d95);
        cuerpo({ mBase: mm(0x15162a), mBase2: mm(0x1e1f3a), mP: mm(0x15162a), mC: mm(0x15162a), mBand: mm(0x2a2a50), mBis: null, mV: mm(0x1e1f3a, D), neon: true, nb: 6, np: 8 });
        tor(.3, .012, nm, 0, .1, 0, cara, Math.PI / 2, 6); caja(.01, TOP - .4, .01, nc, 0, .4 + (TOP - .4) / 2, .06, cara);   /* aro de neón en la peana y filo en el poste */
        [-1, 1].forEach(k => { caja(.012, BH, .012, k > 0 ? nm : nc, k * BW / 2, CY, FZ, cara); caja(.4, .018, .02, k > 0 ? nm : nc, 0, k > 0 ? CY - BH / 2 : TOP, FZ, cara); });
        holo = new T.Group(); holo.position.set(0, TOP + .3, BZ); cara.add(holo); const oct = new T.Mesh(geo(new T.OctahedronGeometry(.16)), mb(0x38e6ff, { wireframe: true })); holo.add(oct); const oc2 = new T.Mesh(geo(new T.OctahedronGeometry(.1)), mb(0xff2d95, { wireframe: true })); holo.add(oc2); const hg = brillo(0x38e6ff, .8); hg.position.set(0, TOP + .3, BZ); cara.add(hg); }
      else if (e === 'cielo') { /* poste de caramelo, caja blanca con viseras rosas, nubes en la peana y arriba, y un racimo de globos atado al cabezal */
        const bl = mm(0xffffff), ro = mm(0xff8fb1);
        cuerpo({ mBase: ro, mBase2: mm(0xfff7fb), mP: bl, mC: mm(0xfff7fb), mBand: mm(0xffd36b), mBis: mm(0x8fd6ff), mV: mm(0xff8fb1, D), nb: 14, np: 12 });
        for (let k = 0; k < 6; k++) cil(.056, .056, .16, ro, 0, .5 + k * .32, 0, cara, 12);   /* franjas de caramelo */
        [[-.2, .3, .16], [.2, .3, .15], [0, .36, .18]].forEach(q => esf(q[2], bl, q[0], q[1] - .1, .12, cara, 12));   /* nubecitas al pie */
        [[0, 0, .17], [.17, -.03, .13], [-.17, -.03, .13]].forEach(q => esf(q[2], bl, q[0], TOP + .15 + q[1], BZ, cara, 12));   /* nube sobre la caja */
        globos = new T.Group(); cara.add(globos); [[.0, 3.35, 0xff8fb1], [.28, 3.2, 0x8fd6ff], [-.28, 3.25, 0xffd36b], [.1, 3.55, 0xb9f28f]].forEach(q => { tubo(new T.Vector3(0, TOP + .3, BZ), new T.Vector3(q[0] * 1.2 - s * .85, q[1] - .17, 0), .006, bl, globos); const gb = esf(.17, mm(q[2]), q[0] * 1.2 - s * .85, q[1], 0, globos, 14);   /* el racimo se ata al cabezal pero flota a un lado: no tapa el panel */ gb.scale.set(1, 1.18, 1); }); }
      else { /* fiesta: hierro negro, caja morada con aros naranjas, calabaza tallada de remate y velas en los brazos */
        const fe = mm(0x15101c), nar = mm(0xff7a1a), cre = mm(0xf4ecd0);
        cuerpo({ mBase: mm(0x3a3048), mBase2: mm(0x2a2238), mP: mm(0x2a2238), mC: mm(0x241c32), mBand: fe, mBis: nar, mV: mm(0x3a2a5a, D), rem: nar, nb: 8, np: 8 });
        const cal = esf(.2, nar, 0, TOP + .22, BZ, cara, 14); cal.scale.set(1.15, .85, 1); cil(.025, .035, .08, mm(0x3f8a3a), 0, TOP + .4, BZ, cara, 6);   /* calabaza de remate */
        [-1, 1].forEach(k => { const oj = caja(.07, .07, .02, mb(0x120a1a), k * .08, TOP + .26, BZ + .19, cara); oj.rotation.z = Math.PI / 4; }); caja(.16, .03, .02, mb(0x120a1a), 0, TOP + .15, BZ + .19, cara);
        [-1, 1].forEach(k => { tubo(new T.Vector3(k * BW / 2, 2.3, BZ), new T.Vector3(k * .42, 2.55, BZ), .02, fe, cara); cil(.06, .045, .04, fe, k * .42, 2.56, BZ, cara, 8); cil(.03, .03, .2, cre, k * .42, 2.68, BZ, cara, 8); const f = brillo(0xff9a3a, .4); f.position.set(k * .42, 2.88, BZ); cara.add(f); fuegos.push(f); }); }   /* velas en los brazos de hierro */
      /* panel con el texto encima */
      const pz = lienzo(512, 192); pnl = pz; const pm = cartel(1.45, .54, pz, sem, s * .4, 3.4, .02, 0); pm.material.side = T.FrontSide; pz.m = pm.material;
      caja(1.52, .61, .06, sty.base, s * .4, 3.4, -.03, sem); })();
    let panelTxt = '';
    const pintaPanel = (t1, t2, col) => { const k = t1 + '|' + t2 + '|' + col; if (k === panelTxt || !pnl) return; panelTxt = k; const cc = col || '#ffd23f';
      led(pnl, 5, (x, c, f) => { ledMarco(x, c, f, cc); if (t2) { ledTexto(x, c, f, t1, f * .27, 12, cc); ledTexto(x, c, f, t2, f * .70, 21, cc); } else ledTexto(x, c, f, t1, f * .53, 24, cc); }); };
    if (pnl) { ledMats.push(pnl.m); pintaPanel('ONRIDE', '', '#ffd23f'); }

    /* ---------- arco de entrada con el logo del viaje y del parque, y guirnaldas ---------- */
    const arco = new T.Group(); arco.position.set(0, 0, PL.arco); E.add(arco); { const h = Math.min(2.55, tm.techo - .05);
      [d1 - .25, d2 + .2].forEach(d => cil(.07, .08, h, sty.poste, s * Math.min(d, b - .05), h / 2, 0, arco, 10));
      const w = Math.abs(Math.min(d2 + .2, b - .05) - (d1 - .25)) + .2, mid = s * ((d1 - .25) + Math.min(d2 + .2, b - .05)) / 2;
      caja(w, .5, .08, sty.base, mid, h - .15, 0, arco);
      const lz = lienzo(1024, 256); arcoLz = lz; const m = cartel(w - .1, (w - .1) / 4, lz, arco, mid, h - .15, .05, 0); m.material.side = T.FrontSide; const m2 = cartel(w - .1, (w - .1) / 4, lz, arco, mid, h - .15, -.05, Math.PI); m2.material.side = T.FrontSide; lz.m = m.material; lz.m2 = m2.material; }
    var arcoLz;
    const pintaArco = (lv, lo) => led(arcoLz, 5, (x, c, f) => { const W5 = c * 5, k5 = 5;   /* el logo se dibuja en la rejilla de LEDs (c × f puntos): cada punto toma el color del logo */
      if (lv) { const k = Math.min(.6 * c / lv.width, .9 * f / lv.height); x.drawImage(lv, c * .02 + (.6 * c - lv.width * k) / 2, (f - lv.height * k) / 2, lv.width * k, lv.height * k); }
      if (lo) { const k = Math.min(.32 * c / lo.width, .56 * f / lo.height); x.drawImage(lo, c * .66 + (.32 * c - lo.width * k) / 2, f * .1, lo.width * k, lo.height * k); }
      x.fillStyle = '#ffe9b0'; x.font = '700 ' + Math.round(f * .27) + 'px ' + fuente; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LAB', c * .82, f * .84); ledMarco(x, c, f, '#ffb62a'); });
    ledMats.push(arcoLz.m, arcoLz.m2);
    /* guirnaldas de banderines a lo largo del andén (fuera del gálibo) */
    const band = (() => { const n = 64, g = geo(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute([-.09, 0, 0, .09, 0, 0, 0, -.22, 0], 3)); g.computeVertexNormals();
      const m = mm(0xffffff, { side: T.DoubleSide }), I = new T.InstancedMesh(g, m, n); E.add(I); const L = [], o = new T.Object3D(), h0 = Math.min(tm.techo - .1, 2.75);
      const tramos = [[P(a + .2, h0, tm.zA + .5), P(a + .2, h0, PL.arco - .3)], [P(b - .1, h0 - .1, tm.zA + 1.5), P(b - .1, h0 - .1, PL.arco - .3)]];
      let k = 0; tramos.forEach((tr, ti) => { const nn = ti ? n - k : n >> 1; for (let i = 0; i < nn; i++, k++) { const f = (i + .5) / nn, p = tr[0].clone().lerp(tr[1], f); p.y -= Math.sin(f * Math.PI * 3 % Math.PI) * .25; L.push(p); I.setColorAt(k, K(tm.guirnalda[k % tm.guirnalda.length])); } });
      I.count = k; I.instanceColor.needsUpdate = true; tramos.forEach(tr => tubo(tr[0], tr[1], .006, mm(0xeeeeee)));
      return { I, L, o, avanza(t) { for (let i = 0; i < L.length; i++) { o.position.copy(L[i]); o.rotation.set(Math.sin(t * 3.1 + i * .7) * .35, Math.PI / 2, 0); o.updateMatrix(); I.setMatrixAt(i, o.matrix); } I.instanceMatrix.needsUpdate = true; } }; })();

    /* ---------- confeti y flashes ---------- */
    const conf = (() => { const n = 360, g = geo(new T.BufferGeometry()), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), V = new Float32Array(n * 3), vida = new Float32Array(n);
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
      const m = new T.PointsMaterial({ size: .07, vertexColors: true, transparent: true, depthWrite: false }); mats.push(m); const Pt = new T.Points(g, m); Pt.frustumCulled = false; E.add(Pt); let i0 = 0;
      for (let i = 0; i < n; i++) pos[i * 3 + 1] = -999;
      return { lanza(p, cuantos, fuerza) { for (let j = 0; j < cuantos; j++) { const i = i0++ % n, c = K(tm.confeti[j % tm.confeti.length]); pos.set([p.x, p.y, p.z], i * 3); col.set([c.r, c.g, c.b], i * 3);
          const an = Math.random() * TAU, up = .5 + Math.random(); V.set([Math.cos(an) * fuerza * (.3 + Math.random() * .7), up * fuerza * 1.4, Math.sin(an) * fuerza * (.3 + Math.random() * .7)], i * 3); vida[i] = 3 + Math.random() * 2; } g.attributes.color.needsUpdate = true; },
        avanza(dt, t) { let vivo = false; for (let i = 0; i < n; i++) { if (vida[i] <= 0) continue; vivo = true; vida[i] -= dt; const j = i * 3; V[j + 1] = Math.max(-.9, V[j + 1] - 4.5 * dt); V[j] *= 1 - 1.2 * dt; V[j + 2] *= 1 - 1.2 * dt;
            pos[j] += (V[j] + Math.sin(t * 5 + i) * .25) * dt; pos[j + 1] += V[j + 1] * dt; pos[j + 2] += (V[j + 2] + Math.cos(t * 4 + i) * .25) * dt;
            /* nunca cruza la vía: se queda en su lado */ if (s * pos[j] < GALIBO) { pos[j] = s * GALIBO; V[j] = Math.abs(V[j]) * s; } if (pos[j + 1] < .02) { pos[j + 1] = .02; V[j] = V[j + 2] = 0; } if (vida[i] <= 0) pos[j + 1] = -999; }
          if (vivo) g.attributes.position.needsUpdate = true; } }; })();
    const flashes = [];
    const flash = p => { const f = brillo(0xffffff, .05); f.position.copy(p); E.add(f); flashes.push({ f, t: 0 }); };

    /* ---------- personas ---------- */
    const GENTE = [];
    const V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3(), Q1 = new T.Quaternion(), Q2 = new T.Quaternion(), Q3 = new T.Quaternion(), UP = new T.Vector3(0, 1, 0);
    /* apunta el hueso b para que su hijo quede en la dirección dir (mundo), mezclando con lo que ya tenga (w) */
    function apunta(bo, hijo, dir, w) { if (!bo || !hijo || w <= 0) return; const pa = bo.getWorldPosition(V1), pc = hijo.getWorldPosition(V2), cur = pc.sub(pa); if (cur.lengthSq() < 1e-10) return; cur.normalize();
      Q1.setFromUnitVectors(cur, V3.copy(dir).normalize()); bo.getWorldQuaternion(Q2); Q1.multiply(Q2); bo.parent.getWorldQuaternion(Q3).invert(); Q3.multiply(Q1);
      bo.quaternion.slerp(Q3, cl(w, 0, 1)); bo.updateMatrixWorld(true); }
    function gira(bo, eje, ang) { if (!bo || !ang) return; bo.getWorldQuaternion(Q2); bo.parent.getWorldQuaternion(Q3).invert(); Q1.setFromAxisAngle(eje, ang).multiply(Q2); bo.quaternion.copy(Q3.multiply(Q1)); bo.updateMatrixWorld(true); }

    /* ---------- v52.3 · RIG DE LOS BRAZOS (hombro → codo → muñeca → mano) ----------
       Causa de las manos deformes: apunta() sólo resolvía la DIRECCIÓN de cada hueso (arco más corto), así que el giro del brazo sobre su eje (roll) salía de donde caía:
       el codo se doblaba en un plano cualquiera (torsión en el codo), la palma quedaba mirando a cualquier sitio (de canto o plana) y la mano (hueso hoja, sin dedos propios)
       no se orientaba nunca: heredaba el roll del antebrazo. Ahora: (1) rigBrazos() mide en el reposo el eje de bisagra del codo y la normal de la palma de cada mano (cada modelo tiene
       los ejes locales distintos); (2) brazoR() resuelve el brazo entero: el húmero gira para que el codo sea una bisagra pura en el plano hombro-codo-muñeca (sin torsión), el antebrazo
       y la mano se reparten el giro para que la palma mire donde toca (pronación/supinación) y la muñeca se flexiona un ángulo acotado (±55°). */
    const qBase = (a, b, out) => { const c = new T.Vector3().crossVectors(a, b), m = new T.Matrix4().makeBasis(a, b, c); return out.setFromRotationMatrix(m); };
    const dirHueso = (a, b) => b.getWorldPosition(new T.Vector3()).sub(a.getWorldPosition(new T.Vector3())).normalize();
    function rigBrazos(p) { p.rg = {}; const B = p.B; p.raiz.updateMatrixWorld(true); const fw = cuerpo(p, 0, 0, 1, new T.Vector3());
      [[1, 'Left'], [-1, 'Right']].forEach(([sg, n]) => { const A = B[n + 'Arm'], F = B[n + 'ForeArm'], H = B[n + 'Hand']; if (!A || !F || !H) return;
        const q0 = F.quaternion.clone(), d0 = dirHueso(F, H); let h = null, sc = -9;
        [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].forEach(e => { const ax = new T.Vector3(...e); F.quaternion.copy(new T.Quaternion().setFromAxisAngle(ax, 1).multiply(q0)); F.updateMatrixWorld(true); const v = dirHueso(F, H).dot(fw) - d0.dot(fw); if (v > sc) { sc = v; h = ax; } });
        F.quaternion.copy(q0); F.updateMatrixWorld(true);   /* h: eje (en el sistema del brazo) cuyo giro positivo dobla el codo hacia delante */
        const qh = H.getWorldQuaternion(new T.Quaternion()), tg = cuerpo(p, -sg * .5, -.85, 0, new T.Vector3()); let pl = null, sp = -9;
        [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].forEach(e => { const ax = new T.Vector3(...e), v = ax.clone().applyQuaternion(qh).dot(tg); if (v > sp) { sp = v; pl = ax; } });   /* palma: el eje de la mano que en reposo mira al muslo/suelo */
        /* eje de los dedos de la malla (centroide de la mitad de los dedos): la malla de la mano no está alineada con el hueso, vienen curvadas ~15°; se compensa para que la mano quede recta con el antebrazo */
        const ax = new T.Vector3(0, 1, 0), acc = new T.Vector3(); let nn = 0;
        try { p.mdl.traverse(o => { if (!o.isSkinnedMesh) return; const sk = o.skeleton, hi = sk.bones.indexOf(H); if (hi < 0) return; const ga = o.geometry.attributes, pa = ga.position, si = ga.skinIndex, sw = ga.skinWeight, m = new T.Matrix4().multiplyMatrices(sk.boneInverses[hi], o.bindMatrix), pts = []; let ym = 0;
            for (let i = 0; i < pa.count; i++) { const I = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)], Wt = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)]; let wsum = 0; for (let j = 0; j < 4; j++) if (I[j] === hi) wsum += Wt[j]; if (wsum < .5) continue; const q = new T.Vector3().fromBufferAttribute(pa, i).applyMatrix4(m); pts.push(q); ym = Math.max(ym, q.y); }
            pts.forEach(q => { if (q.y > ym * .55) { acc.add(q); nn++; } }); });
          if (nn) { acc.divideScalar(nn); if (acc.length() > 1e-6) { acc.normalize(); if (acc.y > .8) ax.copy(acc); } } } catch (e) { console.warn('OnRide estación · mano', e); }
        p.rg[n] = { h, q0, pl, ax }; }); }
    /* gira el hueso bo (mundo) con el cuaternión q, sin tocar sus hijos locales */
    function rota(bo, q) { const a = new T.Quaternion(), b = new T.Quaternion(); bo.getWorldQuaternion(a); a.premultiply(q); bo.parent.getWorldQuaternion(b).invert(); bo.quaternion.copy(b.multiply(a)); bo.updateMatrixWorld(true); }
    const palmaW = (p, n) => p.rg[n].pl.clone().applyQuaternion(p.B[n + 'Hand'].getWorldQuaternion(new T.Quaternion()));
    /* roll necesario (rad, mundo, alrededor de eje) para que la palma mire a pal */
    function rollPalma(p, n, eje, pal) { const pc = palmaW(p, n), pt = pal.clone(); pc.addScaledVector(eje, -pc.dot(eje)); pt.addScaledVector(eje, -pt.dot(eje)); if (pc.lengthSq() < 1e-6 || pt.lengthSq() < 1e-6) return 0; pc.normalize(); pt.normalize(); return Math.atan2(new T.Vector3().crossVectors(pc, pt).dot(eje), pc.dot(pt)); }
    /* u: dirección hombro→codo, f: codo→muñeca, pal: adonde mira la palma, mu: adonde apunta la mano (por defecto f), w: peso. Todo en el MUNDO */
    function brazoR(p, n, u, f, pal, w, mu) { const g = p.rg && p.rg[n]; if (!g || w <= .01) return; const A = p.B[n + 'Arm'], F = p.B[n + 'ForeArm'], H = p.B[n + 'Hand']; if (!A || !F || !H) return;
      const cA = A.quaternion.clone(), cF = F.quaternion.clone(), cH = H.quaternion.clone();
      u = u.clone().normalize(); f = f.clone().normalize(); const th = Math.acos(cl(u.dot(f), -1, 1));
      /* plano del codo: normal = u×f; casi estirado se queda con el plano «el codo se dobla hacia delante» (sin saltos) */
      const nr = new T.Vector3().crossVectors(u, f), sn = nr.length(), fb = new T.Vector3().crossVectors(u, cuerpo(p, 0, 0, 1, new T.Vector3())); if (fb.lengthSq() < 1e-3) fb.crossVectors(u, cuerpo(p, 0, 1, 0, new T.Vector3())); fb.normalize();
      if (sn > 1e-5) nr.divideScalar(sn); else nr.copy(fb); if (nr.dot(fb) < 0 && sn < .3) nr.negate(); const kk = ss(.02, .3, sn); nr.multiplyScalar(kk).addScaledVector(fb, 1 - kk).normalize();
      const yl = F.position.clone().normalize(), hl = g.h.clone().addScaledVector(yl, -g.h.dot(yl)).normalize();
      const qW = qBase(nr, u, new T.Quaternion()).multiply(qBase(hl, yl, new T.Quaternion()).invert()), qP = A.parent.getWorldQuaternion(new T.Quaternion()).invert();
      A.quaternion.copy(qP.multiply(qW)); A.updateMatrixWorld(true);
      F.quaternion.copy(new T.Quaternion().setFromAxisAngle(g.h, th).multiply(g.q0)); H.quaternion.copy(p.rest.find(r => r[0] === H)[1]); F.updateMatrixWorld(true);
      apunta(F, H, f, 1);                                                    /* corrige la pequeña inclinación del reposo del antebrazo */
      const pr = pal.clone().normalize(); F.updateMatrixWorld(true);
      gira(F, f, rollPalma(p, n, f, pr) * .5);                               /* el antebrazo se lleva la mitad del giro de la palma... */
      const m = (mu || f).clone().normalize(), dedos = () => g.ax.clone().applyQuaternion(H.getWorldQuaternion(new T.Quaternion())), ya = dedos(), an = ya.angleTo(m);
      if (an > 1e-4) rota(H, new T.Quaternion().setFromUnitVectors(ya, ya.clone().lerp(m, Math.min(1, .96 / an)).normalize()));   /* la mano apunta a m (flexión de la muñeca acotada a ~55°) */
      { const ej = dedos(); gira(H, ej, rollPalma(p, n, ej, pr)); }   /* ...y la mano se lleva el resto del giro de la palma */
      if (w < .999) { [[A, cA], [F, cF], [H, cH]].forEach(([b, c]) => { const t = b.quaternion.clone(); b.quaternion.copy(c).slerp(t, cl(w, 0, 1)); }); A.updateMatrixWorld(true); } }
    /* mano continuando a f, doblada ang rad hacia la palma (+) o el dorso (−) y desviada lado (rad, hacia el dedo meñique +) */
    const muneca = (f, pal, ang, lado, side) => { const e = f.clone().normalize(), pp = pal.clone().addScaledVector(e, -pal.dot(e)).normalize(), sd = new T.Vector3().crossVectors(e, pp).normalize(); return e.clone().multiplyScalar(Math.cos(ang) * Math.cos(lado)).addScaledVector(pp, Math.sin(ang)).addScaledVector(sd, Math.sin(lado) * (side || 1)).normalize(); };

    /* v50.8 · el pelo y la ropa negros de la familia salían en negro liso (negro × matcap = negro): se levantan los oscuros de la textura para que se vea el sombreado */
    const claras = new Map();
    function aclara(mp) { if (!mp) return null; if (claras.has(mp)) return claras.get(mp); let r = mp;
      try { const im = mp.image; if (im && im.width) { const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, cv.width, cv.height), d = D.data;
          for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]); if (mx < 110) { const k = (1 - mx / 110) * .72; d[i] += (98 - d[i]) * k; d[i + 1] += (90 - d[i + 1]) * k; d[i + 2] += (104 - d[i + 2]) * k; } }
          x.putImageData(D, 0, 0); r = new T.CanvasTexture(cv); r.flipY = mp.flipY; r.wrapS = mp.wrapS; r.wrapT = mp.wrapT; if (T.sRGBEncoding) r.encoding = T.sRGBEncoding; r.anisotropy = 4; texs.push(r); } } catch (e) { console.warn('OnRide estación · pelo', e); }
      claras.set(mp, r); return r; }
    function persona(gl, op2) { if (!gl) return null; const su = T.SkeletonUtils || window.SkeletonUtils; const raizP = new T.Group(), mdl = su && su.clone ? su.clone(gl.scene) : gl.scene; raizP.add(mdl);
      mdl.traverse(o => { if (o.isMesh) { o.frustumCulled = false; const m0 = o.material; o.material = new T.MeshMatcapMaterial({ map: op2.nombre === 'operador' ? (m0.map || null) : aclara(m0.map), color: m0.color ? m0.color.clone() : new T.Color(1, 1, 1), matcap: MC, side: m0.side, vertexColors: !!(o.geometry && o.geometry.attributes.color) });   /* v52.67 · los modelos «lite» llevan el color en los vértices */ mats.push(o.material); } });
      const B = {}; mdl.traverse(o => { if (o.isBone) { const n = o.name.replace(/^mixamorig:?/, ''); if (!B[n]) B[n] = o; } });
      /* tamaño: de los pies a la cabeza */
      raizP.updateMatrixWorld(true); let alto, pieY; if (B.HeadTop_End) { const cab = B.HeadTop_End.getWorldPosition(new T.Vector3()), pie = (B.LeftToe_End || B.LeftToeBase || B.LeftFoot).getWorldPosition(new T.Vector3()); alto = cab.y - pie.y; pieY = pie.y; }
      else { const bx = new T.Box3().setFromObject(mdl); alto = bx.max.y - bx.min.y; pieY = bx.min.y; }
      const k = op2.alto / Math.max(.01, alto); mdl.scale.multiplyScalar(k); mdl.position.y = -pieY * k;
      const p = { raiz: raizP, mdl, B, k, mixer: null, ac: {}, nombre: op2.nombre, alto: op2.alto, t: Math.random() * 10, w: {}, est: 'quieto', tEst: 0, yaw: 0, salto: 0, pasos: null, seed: Math.random() * 100 };
      if (gl.animations && gl.animations.length) { p.mixer = new T.AnimationMixer(mdl); gl.animations.forEach(c => { p.ac[c.name] = p.mixer.clipAction(c); }); if (p.ac.mira) { p.ac.mira.play(); p.ac.mira.paused = true; p.ac.mira.time = 0; } }
      /* sin clip, los huesos vuelven a su reposo en cada fotograma (si no, los giros se acumularían) */
      p.rest = []; mdl.traverse(o => { if (o.isBone) p.rest.push([o, o.quaternion.clone()]); }); p.hip = B.Hips ? B.Hips.position.clone() : null;
      rigBrazos(p);
      E.add(raizP); GENTE.push(p); return p; }
    const pon = (p, d, z, ry) => { if (!p) return; p.raiz.position.copy(P(d, 0, z)); p.yaw = ry; p.raiz.rotation.y = ry; };
    const haciaVia = Math.atan2(-s, 0);   /* mirando a la vía */
    const miraCam = (d, z) => Math.atan2(tm.ox - s * d, -z), OPDZ = PL.operador[1] - PL.consola[1];   /* v53.5 · rumbo hacia el viajero desde (d, z) del andén; distancia del operador a su caseta */
    /* direcciones en el cuerpo de p: x = su izquierda, y = arriba, z = delante */
    const cuerpo = (p, x, y, z, out) => { const q = p.raiz.getWorldQuaternion(Q2); out = out || new T.Vector3(); return out.set(x, y, z).applyQuaternion(q); };
    const D = new T.Vector3(), D2 = new T.Vector3();
    /* gestos: pesos de cada uno (0..1) que van hacia su objetivo poco a poco */
    function brazos(p, dt) { const B = p.B, t = p.t, w = p.w, C = (x, y, z) => cuerpo(p, x, y, z, new T.Vector3());
      /* br(lado, hombro→codo, codo→muñeca, adónde mira la palma, peso, mano): todo en el cuerpo de p (x = su izquierda, y = arriba, z = delante) */
      const br = (n, u, f, pa, k, mu) => { const fv = C(f[0], f[1], f[2]), pv = C(pa[0], pa[1], pa[2]); brazoR(p, n, C(u[0], u[1], u[2]), fv, pv, k, mu ? C(mu[0], mu[1], mu[2]) : null); };
      const brW = (n, u, f, pa, k, ang, lado) => { const fv = f.clone().normalize(), pv = C(pa[0], pa[1], pa[2]); brazoR(p, n, u.clone().normalize(), fv, pv, k, muneca(fv, pv, ang || 0, lado || 0, n === 'Left' ? 1 : -1)); };
      const base = p.base || 0;   /* el golfista no tiene clip de reposo: sus brazos van siempre por aquí (está en T) */
      if (base) [[1, 'Left'], [-1, 'Right']].forEach(([sg, n]) => br(n, [sg * .14, -1, .04], [sg * .08, -1, .16], [-sg, 0, .12], 1));
      /* aplauso: manos juntas a la altura del pecho, palmas enfrentadas */
      if (w.aplaude > .01) { const ab = .5 + .5 * Math.sin(t * 22 + p.seed); [[1, 'Left'], [-1, 'Right']].forEach(([sg, n]) => br(n, [sg * .32, -.5, .8], [-sg * (.5 - .5 * ab), .55, .62], [-sg, .1, 0], w.aplaude)); }
      /* vitoreo: los dos brazos arriba, palmas hacia delante-dentro, puños sueltos (la mano sin dedos propios se deja abierta y relajada) */
      if (w.vitorea > .01) { const os = Math.sin(t * 9 + p.seed); [[1, 'Left'], [-1, 'Right']].forEach(([sg, n], i) => br(n, [sg * .42, .9, .1], [sg * (.2 + .14 * (i ? os : -os)), .97, .08], [-sg * .35, 0, .9], w.vitorea)); }
      /* saludo: codo bajo y hacia fuera, antebrazo vertical, palma abierta hacia delante; el vaivén sale del codo (el antebrazo oscila) y la muñeca lo sigue con retraso */
      if (w.saluda > .01) { const sw = Math.sin(t * 8.5 + p.seed), la = Math.sin(t * 8.5 + p.seed - 1);
        brW('Right', C(-.62, -.4, .38), C(-.2 + .5 * sw, 1, .22), [0, 0, 1], w.saluda, -.05, .15 * la); }
      if (w.adios > .01) { [[1, 'Left'], [-1, 'Right']].forEach(([sg, n]) => { const sw = Math.sin(t * 8 + sg + p.seed), la = Math.sin(t * 8 + sg + p.seed - 1); brW(n, C(sg * .62, -.4, .38), C(sg * (.2 + .5 * sw), 1, .22), [0, 0, 1], w.adios, -.05, .15 * la); }); }
      if (w.cuenta > .01) { const pu = Math.max(0, Math.sin(t * 6.3 + p.seed)); [[1, 'Left'], [-1, 'Right']].forEach(([sg, n]) => br(n, [sg * .4, -.3 + .4 * pu, .7], [sg * .05, .9, .35], [-sg * .25, .1, .95], w.cuenta)); }
      /* señalar: brazo estirado hacia el objetivo, palma hacia abajo-dentro (sin dedos propios, no se puede cerrar el puño con el índice fuera) */
      if (w.senala > .01 && p.objetivo) { const o = p.objetivo, h = B.RightArm.getWorldPosition(new T.Vector3()), dd = o.clone().sub(h).normalize(); brW('Right', dd, dd, [.5, -.8, 0], w.senala, 0, 0); }
      /* v52.3 · tiende el brazo izquierdo con el globo hacia Mevi, palma arriba */
      if (w.daI > .01) br('Left', [.45, -.12, .75], [.32, .08, .93], [0, 1, .25], w.daI);
      if (w.foto > .01) { br('Right', [-.28, -.15, .95], [.25, .85, .45], [.15, .3, -.95], w.foto); br('Left', [.28, -.2, .95], [-.3, .8, .5], [-.15, .3, -.95], w.foto * .8); }
      if (w.boton > .01) { const pr = Math.max(0, Math.sin(p.tEst * 5)); br('Right', [-.18, -.62, .78], [-.05, -.55 - .3 * pr, .8], [.15, -1, .15], w.boton); }
      /* dar la mano: antebrazo hacia delante, palma de canto (pulgar arriba) */
      if (w.da > .01) { const k = ss(0, .7, p.tEst); br('Right', [-.6 * (1 - k) - .08, .15 + .35 * (1 - k), .2 + .8 * k], [-.1 * (1 - k), .2 + .5 * (1 - k), .95 * k + .2], [1, .25 * (1 - k) , .15], w.da); }
      if (w.ok > .01) brW('Right', C(-.62, -.4, .38), C(-.15, 1, .2), [0, 0, 1], w.ok, -.12, 0);
      if (w.cintura > .01) [[1, 'Left'], [-1, 'Right']].forEach(([sg, n]) => br(n, [sg * .55, -.8, -.05], [-sg * .7, .1, .35], [-sg, -.15, -.2], w.cintura)); }
    /* la cabeza mira a un punto (mundo) sin pasarse de giro */
    function mira(p, o, k) { if (!o || k <= 0) return; const B = p.B, h = (B.Head || B.Neck); if (!h) return; const ph = h.getWorldPosition(V1), d = D.copy(o).sub(ph); const f = cuerpo(p, 0, 0, 1, D2);
      const a1 = Math.atan2(f.x, f.z), a2 = Math.atan2(d.x, d.z); let da = a2 - a1; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; da = cl(da, -1.1, 1.1) * k;
      const dy = Math.atan2(d.y, Math.hypot(d.x, d.z)), iz = cuerpo(p, 1, 0, 0, V2);
      gira(B.Neck, UP, da * .45); gira(h, UP, da * .55); gira(h, iz, -cl(dy, -.5, .4) * .6 * k); }

    /* ---------- bordado: puntada en diagonal, canto marcado y sombra (relieve sin brillo) sobre un lienzo ya pintado ---------- */
    function borda(lz) { const cv = lz.cv, w = cv.width, h = cv.height, x = lz.x;
      const A = document.createElement('canvas'); A.width = w; A.height = h; const a = A.getContext('2d'); a.drawImage(cv, 0, 0);
      const st = document.createElement('canvas'); st.width = 8; st.height = 8; const sx = st.getContext('2d'); sx.strokeStyle = 'rgba(255,255,255,.22)'; sx.lineWidth = 2; sx.beginPath(); sx.moveTo(-2, 10); sx.lineTo(10, -2); sx.stroke(); sx.strokeStyle = 'rgba(0,0,0,.28)'; sx.beginPath(); sx.moveTo(2, 10); sx.lineTo(10, 2); sx.stroke();
      a.globalCompositeOperation = 'source-atop'; a.fillStyle = a.createPattern(st, 'repeat'); a.fillRect(0, 0, w, h);
      const E = document.createElement('canvas'); E.width = w; E.height = h; const e = E.getContext('2d'); e.drawImage(cv, 0, 0); e.globalCompositeOperation = 'source-in'; e.fillStyle = '#000'; e.fillRect(0, 0, w, h);
      x.clearRect(0, 0, w, h); x.save(); x.filter = 'blur(2px)'; x.globalAlpha = .6; x.drawImage(E, w * .006, h * .01); x.restore();
      x.globalAlpha = .5; for (const [dx, dy] of [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5]]) x.drawImage(E, dx, dy); x.globalAlpha = 1; x.drawImage(A, 0, 0);
      x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = .18; x.filter = 'blur(1px)'; x.drawImage(E, 1.5, 2); x.restore(); }
    /* ---------- gorra negra con el isotipo de AVHUB bordado, colgada del hueso de la cabeza ---------- */
    function gorra(p, iso) { const H = p.B.Head; if (!H) return; try {
        if (p.mixer) p.mixer.update(0);   /* la pose con la que se verá (si no, la gorra queda ladeada) */
        p.raiz.updateMatrixWorld(true); const inv = new T.Matrix4().copy(p.raiz.matrixWorld).invert(), yH = H.getWorldPosition(new T.Vector3()).applyMatrix4(inv).y;
        const top = p.B.HeadTop_End ? p.B.HeadTop_End.getWorldPosition(new T.Vector3()).applyMatrix4(inv).y : yH + .2 * p.alto / 1.8;
        /* puntos de la cabeza (pelo incluido) en la pose de reposo; la cinta va por encima de las gafas y de las orejas */
        const PT = [], v = new T.Vector3(), yMin = yH + (top - yH) * .3; p.mdl.traverse(o => { if (!o.isSkinnedMesh || o.renderOrder === 2) return; const pa = o.geometry.attributes.position, W0 = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
          for (let i = 0; i < pa.count; i++) { (o.boneTransform ? o.boneTransform(i, v.fromBufferAttribute(pa, i)) : v.fromBufferAttribute(pa, i)).applyMatrix4(W0); if (v.y > yMin) PT.push(v.clone()); } });
        if (PT.length < 20) return; const yTop = PT.reduce((a, q) => Math.max(a, q.y), -9), yB = yTop - (yTop - yH) * .36;
        const bx = new T.Box3(); PT.forEach(q => { if (q.y > yB - .015) bx.expandByPoint(q); }); const hx = H.getWorldPosition(new T.Vector3()).applyMatrix4(inv).x;
        const c = bx.getCenter(new T.Vector3()); c.x = hx; let rx = Math.max(bx.max.x - hx, hx - bx.min.x, .04), rz = Math.max((bx.max.z - bx.min.z) / 2, .04), ry = Math.max((yTop - yB) * 1.1, .03);
        
        const sc = p.alto / 1.8, G = new T.Group(); G.name = 'gorra'; G.position.set(c.x, yB - .01 * sc, c.z); G.rotation.x = -.08; p.raiz.add(G); G.updateMatrix();
        const mN = new T.MeshMatcapMaterial({ color: 0x0d0d0f, matcap: MC }); mats.push(mN);
        /* costuras de los seis gajos y ojetes, pintados en la copa */
        const lzC = lienzo(1024, 256); { const x = lzC.x; x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 256); x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 3; for (let k = 0; k < 6; k++) { const xx = (k + .5) / 6 * 1024; x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, 256); x.stroke(); x.fillStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.arc(xx + 85, 70, 6, 0, TAU); x.fill(); } x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 244, 1024, 12); lzC.t.needsUpdate = true; }
        const mC = new T.MeshMatcapMaterial({ color: 0x0d0d0f, matcap: MC, map: lzC.t }); mats.push(mC);
        /* copa ceñida a la cabeza: una cúpula que parte de un elipsoide y se ensancha, dirección a dirección, hasta tapar todo el pelo */
        const iG = new T.Matrix4().copy(G.matrix).invert(), QL = PT.map(q => q.clone().applyMatrix4(iG)).filter(q => q.y > -.01 * sc && q.lengthSq() > 1e-8), M8 = .009 * sc;
        const QN = new Float32Array(QL.length * 4); QL.forEach((q, n) => { const l = q.length(); QN[n * 4] = q.x / l; QN[n * 4 + 1] = q.y / l; QN[n * 4 + 2] = q.z / l; QN[n * 4 + 3] = l; });
        const NW = 48, NH = 16, rad = [], dir = new T.Vector3(), qd = new T.Vector3();
        for (let j = 0; j <= NH; j++) { const th = Math.PI / 2 * j / NH; for (let i = 0; i <= NW; i++) { const ph = TAU * i / NW; dir.set(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
            const e = 1 / Math.hypot(dir.x / rx, dir.y / ry, dir.z / rz); let r = e; const mg = M8 * (dir.z < 0 ? 1.6 : 1); for (let n = 0; n < QN.length; n += 4) { const ca = QN[n] * dir.x + QN[n + 1] * dir.y + QN[n + 2] * dir.z; if (ca > .93) { const rr = QN[n + 3] * (.55 + .45 * ca) + mg; if (rr > r) r = rr; } }
            rad.push(r); } }
        const id = (i, j) => j * (NW + 1) + i; for (let it = 0; it < 3; it++) { const r2 = rad.slice(); for (let j = 0; j <= NH; j++) for (let i = 0; i <= NW; i++) { const ii = (i + NW) % NW, i1 = (i + 1) % NW, i0 = (ii - 1 + NW) % NW; let m = r2[id(ii, j)] * 2 + r2[id(i0, j)] + r2[id(i1, j)], n = 4; if (j > 0) { m += r2[id(ii, j - 1)]; n++; } if (j < NH) { m += r2[id(ii, j + 1)]; n++; } rad[id(i, j)] = Math.max(r2[id(i, j)], m / n); } }
        { let m0 = 0; for (let i = 0; i < NW; i++) m0 += rad[id(i, 0)]; for (let i = 0; i <= NW; i++) rad[id(i, 0)] = m0 / NW; for (let j = 0; j <= NH; j++) rad[id(NW, j)] = rad[id(0, j)]; }
        const cop = new T.SphereGeometry(1, NW, NH, 0, TAU, 0, Math.PI / 2), cp = cop.attributes.position; for (let k = 0; k < cp.count; k++) { dir.fromBufferAttribute(cp, k).normalize().multiplyScalar(rad[k]); cp.setXYZ(k, dir.x, dir.y, dir.z); }   /* mismo orden que la rejilla: k = id(i, j) */
        cop.computeVertexNormals(); geos.push(cop); const C = new T.Mesh(cop, mC); G.add(C);
        const rB = ph => rad[id(Math.round(((ph + TAU) % TAU) / TAU * NW) % NW, NH)];
        /* botón */
        const bot = new T.SphereGeometry(1, 12, 6); geos.push(bot); const Bo = new T.Mesh(bot, mN); Bo.scale.set(.012, .006, .012).multiplyScalar(sc); Bo.position.y = rad[0]; G.add(Bo);
        /* visera: arranca de la cinta por delante y baja un poco por los lados */
        const vs = 24, vg = new T.BufferGeometry(), pos = [], ix = [], L = .125 * sc, dV = .008 * sc;
        for (let i = 0; i <= vs; i++) { const a = Math.PI * (.08 + .84 * i / vs), ca = Math.cos(a), sa = Math.sin(a), ph = Math.atan2(sa, -ca), r = rB(ph) * .93; const xi = ca * r, zi = sa * r, f = Math.pow(sa, 1.6), xo = ca * r * (1 - .1 * f), zo = zi + L * f, lado = Math.abs(ca), yo = -.004 * sc * f - lado * lado * .012 * sc;
          pos.push(xi, .012 * sc, zi, xo, yo, zo, xi, .012 * sc - dV, zi, xo, yo - dV * .6, zo); }
        for (let i = 0; i < vs; i++) { const a = i * 4, b = a + 4; ix.push(a, a + 1, b, b, a + 1, b + 1, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3, a + 1, a + 3, b + 1, b + 1, a + 3, b + 3); }
        vg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); vg.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); vg.setIndex(ix); vg.computeVertexNormals(); geos.push(vg); const Vi = new T.Mesh(vg, mN); G.add(Vi);
        /* isotipo bordado en el panel frontal: el mismo trozo de copa, un pelo por fuera, con la imagen */
        if (iso) { const lz = lienzo(512, 420); const x = lz.x; x.clearRect(0, 0, 512, 420); const k = Math.min(440 / iso.width, 360 / iso.height); x.drawImage(iso, (512 - iso.width * k) / 2, (420 - iso.height * k) / 2, iso.width * k, iso.height * k); borda(lz); lz.t.needsUpdate = true;
          const aW = .62, t0 = .9, t1 = 1.47, fp = [], fu = [], fi = [], nI = 14, nJ = 10;
          for (let j = 0; j <= nJ; j++) for (let i = 0; i <= nI; i++) { const ph = Math.PI / 2 - aW / 2 + aW * i / nI, th = t0 + (t1 - t0) * j / nJ; const jj = th / (Math.PI / 2) * NH, j0 = Math.floor(jj), fj = jj - j0, ii = ((ph + TAU) % TAU) / TAU * NW, i0 = Math.floor(ii), fi2 = ii - i0;
            const rr = (rad[id(i0, j0)] * (1 - fi2) + rad[id(i0 + 1, j0)] * fi2) * (1 - fj) + (rad[id(i0, Math.min(NH, j0 + 1))] * (1 - fi2) + rad[id(i0 + 1, Math.min(NH, j0 + 1))] * fi2) * fj + .0015 * sc;
            fp.push(-Math.cos(ph) * Math.sin(th) * rr, Math.cos(th) * rr, Math.sin(ph) * Math.sin(th) * rr); fu.push(i / nI, 1 - j / nJ); }
          for (let j = 0; j < nJ; j++) for (let i = 0; i < nI; i++) { const a = j * (nI + 1) + i, b = a + nI + 1; fi.push(a, b, a + 1, a + 1, b, b + 1); }
          const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); fg.setAttribute('uv', new T.Float32BufferAttribute(fu, 2)); fg.setIndex(fi); fg.computeVertexNormals(); geos.push(fg);
          const fm = new T.MeshMatcapMaterial({ map: lz.t, matcap: MC, transparent: true, alphaTest: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: T.DoubleSide }); mats.push(fm);
          const F = new T.Mesh(fg, fm); F.renderOrder = 2; G.add(F); }
        G.traverse(o => { o.frustumCulled = false; }); H.attach(G);
        if (GAF() && ORQ.funde) try { GORQ.push(ORQ.funde([G], { color: true, auto: true })); } catch (e) {}   /* fase 3: copa, visera y botón de la gorra en una malla (se mueve entera con la cabeza) */
      } catch (e) { console.warn('OnRide estación · gorra', e); } }
    /* ---------- el polo del operador: color y logo ---------- */
    function vistePolo(p, logo) { const sk = []; p.mdl.traverse(o => { if (o.isSkinnedMesh) sk.push(o); }); if (!sk.length) return;
      const m = sk[0], mp = m.material.map; const POLO = [30, 30, 34]; let blanco = null, esRopa = null;
      /* 1) el jersey azul marino de punto pasa a polo negro liso: color de la textura, con el sombreado suavizado para que no se vea el punto */
      try { const im = mp && mp.image; if (im && im.width) { const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
          const D0 = x.getImageData(0, 0, cv.width, cv.height), d = D0.data;
          const cb = document.createElement('canvas'); cb.width = cv.width; cb.height = cv.height; const xb = cb.getContext('2d'); xb.filter = 'blur(' + Math.max(3, cv.width / 170) + 'px)'; xb.drawImage(im, 0, 0); const db = xb.getImageData(0, 0, cb.width, cb.height).data;
          const nW = cv.width, nH = cv.height, MK = document.createElement('canvas'); MK.width = nW; MK.height = nH; const xm = MK.getContext('2d'), MD = xm.createImageData(nW, nH), md = MD.data;
          for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], bb = d[i + 2], mx = Math.max(r, g, bb), mn = Math.min(r, g, bb); if (bb === mx && mx - mn > 30 && bb > r * 1.35 && bb > g * 1.05 && mx < 200) md[i + 3] = 255; }
          /* las vetas claras del punto (pliegues pintados) caen fuera del azul: se cogen las que quedan rodeadas de jersey */
          xm.putImageData(MD, 0, 0); const MB = document.createElement('canvas'); MB.width = nW; MB.height = nH; const xmb = MB.getContext('2d'); xmb.filter = 'blur(' + Math.max(3, nW / 250) + 'px)'; xmb.drawImage(MK, 0, 0); const mb = xmb.getImageData(0, 0, nW, nH).data;
          for (let i = 0; i < d.length; i += 4) { if (md[i + 3] || (mb[i + 3] > 55 && !(d[i] > d[i + 2] * 1.25 && d[i] > 70))) { const l = .9 + .1 * cl((db[i] * .3 + db[i + 1] * .59 + db[i + 2] * .11) / 70, .3, 1.7); d[i] = POLO[0] * l; d[i + 1] = POLO[1] * l; d[i + 2] = POLO[2] * l; } }
          /* el punto del jersey está esculpido en la malla: se alisan las normales de la ropa para que el polo se vea liso */
          try { const gm = m.geometry = m.geometry.clone(), pa = gm.attributes.position, uvA = gm.attributes.uv, ixA = gm.index; geos.push(gm); if (uvA && ixA) {
              const nA = gm.attributes.normal, N = [], key = new Map(), grp = new Int32Array(pa.count), v = new T.Vector3(); let nG = 0;
              for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const k = Math.round(v.x * 32767) + ',' + Math.round(v.y * 32767) + ',' + Math.round(v.z * 32767); let g = key.get(k); if (g === undefined) { g = nG++; key.set(k, g); } grp[i] = g; }
              const ropa = new Uint8Array(nG), gn = new Float32Array(nG * 3); for (let i = 0; i < pa.count; i++) { let u = uvA.getX(i), w = uvA.getY(i); u -= Math.floor(u); w -= Math.floor(w); const px = Math.min(nW - 1, u * nW | 0), py = Math.min(nH - 1, (mp.flipY ? 1 - w : w) * nH | 0), o = (py * nW + px) * 4; if (md[o + 3] || mb[o + 3] > 105) ropa[grp[i]] = 1;
                v.fromBufferAttribute(nA, i); gn[grp[i] * 3] += v.x; gn[grp[i] * 3 + 1] += v.y; gn[grp[i] * 3 + 2] += v.z; }
              const vec = []; for (let g = 0; g < nG; g++) vec.push([]); for (let f = 0; f < ixA.count; f += 3) { const a = grp[ixA.getX(f)], b = grp[ixA.getX(f + 1)], c2 = grp[ixA.getX(f + 2)]; vec[a].push(b, c2); vec[b].push(a, c2); vec[c2].push(a, b); }
              for (let g = 0; g < nG; g++) { const l = Math.hypot(gn[g * 3], gn[g * 3 + 1], gn[g * 3 + 2]); if (l > 1e-6) { gn[g * 3] /= l; gn[g * 3 + 1] /= l; gn[g * 3 + 2] /= l; } }
              let cur = gn; for (let it = 0; it < 10; it++) { const nx = cur.slice(); for (let g = 0; g < nG; g++) { if (!ropa[g]) continue; const L = vec[g]; for (const h of L) { nx[g * 3] += cur[h * 3] * .5; nx[g * 3 + 1] += cur[h * 3 + 1] * .5; nx[g * 3 + 2] += cur[h * 3 + 2] * .5; } const l = Math.hypot(nx[g * 3], nx[g * 3 + 1], nx[g * 3 + 2]); if (l < 1e-6) { nx[g * 3] = cur[g * 3]; nx[g * 3 + 1] = cur[g * 3 + 1]; nx[g * 3 + 2] = cur[g * 3 + 2]; continue; } nx[g * 3] /= l; nx[g * 3 + 1] /= l; nx[g * 3 + 2] /= l; } cur = nx; }
              const out = new Float32Array(pa.count * 3); for (let i = 0; i < pa.count; i++) { const g = grp[i]; if (ropa[g]) { out[i * 3] = cur[g * 3]; out[i * 3 + 1] = cur[g * 3 + 1]; out[i * 3 + 2] = cur[g * 3 + 2]; } else { v.fromBufferAttribute(nA, i); out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z; } }
              gm.setAttribute('normal', new T.BufferAttribute(out, 3)); } } catch (e) { console.warn('OnRide estación · normales del polo', e); }
          esRopa = (u, w) => { u -= Math.floor(u); w -= Math.floor(w); const o = ((Math.min(nH - 1, (mp.flipY ? 1 - w : w) * nH | 0)) * nW + Math.min(nW - 1, u * nW | 0)) * 4; return md[o + 3] > 0 || mb[o + 3] > 105; };
          blanco = (u, w) => { u -= Math.floor(u); w -= Math.floor(w); const o = ((Math.min(nH - 1, (mp.flipY ? 1 - w : w) * nH | 0)) * nW + Math.min(nW - 1, u * nW | 0)) * 4; return d[o] > 150 && d[o + 1] > 150 && d[o + 2] > 140 && Math.max(d[o], d[o + 1], d[o + 2]) - Math.min(d[o], d[o + 1], d[o + 2]) < 45; };
          x.putImageData(D0, 0, 0); const t = new T.CanvasTexture(cv); t.flipY = mp.flipY; t.wrapS = mp.wrapS; t.wrapT = mp.wrapT; if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; texs.push(t); m.material.map = t; m.material.needsUpdate = true; } } catch (e) { console.warn('OnRide estación · polo', e); }
      /* 2) logo en el pecho y ONRIDE LAB en la espalda: calcas que siguen al esqueleto */
      try { const gm = m.geometry, pa = gm.attributes.position, idx = gm.index, nT = idx ? idx.count / 3 : pa.count / 3; m.updateMatrixWorld(true); p.raiz.updateMatrixWorld(true);
        const B = p.B, inv = new T.Matrix4().copy(p.raiz.matrixWorld).invert(), W0 = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld);
        const loc = i => (m.boneTransform ? m.boneTransform(i, new T.Vector3().fromBufferAttribute(pa, i)) : new T.Vector3().fromBufferAttribute(pa, i)).applyMatrix4(W0), yb = o => o.getWorldPosition(new T.Vector3()).applyMatrix4(inv).y;
        const yCuello = yb(B.Neck), yPecho = yb(B.Spine2), yCint = yb(B.Spine);
        const calca = (dentro, uv, lz, pol) => { const sel = [], uvA = new Float32Array(pa.count * 2), a0 = new T.Vector3(), b0 = new T.Vector3(), c0 = new T.Vector3(), nn = new T.Vector3();
          for (let f = 0; f < nT; f++) { const i0 = idx ? idx.getX(f * 3) : f * 3, i1 = idx ? idx.getX(f * 3 + 1) : f * 3 + 1, i2 = idx ? idx.getX(f * 3 + 2) : f * 3 + 2; a0.copy(loc(i0)); b0.copy(loc(i1)); c0.copy(loc(i2));
            nn.subVectors(b0, a0).cross(c0.clone().sub(a0)).normalize(); const cen = a0.clone().add(b0).add(c0).multiplyScalar(1 / 3); if (!dentro(cen, nn, i0, i1, i2)) continue; sel.push(i0, i1, i2);
            [[i0, a0], [i1, b0], [i2, c0]].forEach(([i, v]) => { const u = uv(v); uvA[i * 2] = u[0]; uvA[i * 2 + 1] = u[1]; }); }
          if (sel.length < 9) return; if (GAF()) { decQ.push({ sel, uvA, lz }); return; }   /* gafas (fase 3): pecho y espalda en una sola calca (abajo) */ const g2 = new T.BufferGeometry(); for (const k in gm.attributes) if (k !== 'uv' && k !== 'uv2') g2.setAttribute(k, gm.attributes[k]); g2.setAttribute('uv', new T.BufferAttribute(uvA, 2)); g2.setIndex(sel); geos.push(g2);
          const mt = new T.MeshMatcapMaterial({ map: lz.t, matcap: MC, transparent: true, alphaTest: .35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: T.FrontSide }); mats.push(mt);
          const dm2 = new T.SkinnedMesh(g2, mt); dm2.bind(m.skeleton, m.bindMatrix); dm2.position.copy(m.position); dm2.quaternion.copy(m.quaternion); dm2.scale.copy(m.scale); dm2.frustumCulled = false; dm2.renderOrder = 2; m.parent.add(dm2); };
        /* pecho (a su izquierda, que mira hacia +x del modelo; delante = +z) */
        const cx = .115 * p.alto / 1.8, wL = .14 * p.alto / 1.8, hL = wL * .72, cy = yPecho + (yCuello - yPecho) * .15 - .012 * p.alto / 1.8;
        const lzP = lienzo(512, 368); { const x = lzP.x; x.clearRect(0, 0, 512, 368); if (logo) { const k = Math.min(500 / logo.width, 220 / logo.height); x.drawImage(logo, (512 - logo.width * k) / 2, 18 + (220 - logo.height * k) * .8, logo.width * k, logo.height * k); }
          x.fillStyle = '#f4f1ea'; x.font = '700 120px ' + fuente; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LAB', 256, 290); borda(lzP); lzP.t.flipY = true; lzP.t.needsUpdate = true; }
        calca((c, n) => n.z > .35 && Math.abs(c.x - cx) < wL * .62 && Math.abs(c.y - cy) < hL * .62 && c.z > 0, v => [.5 + (v.x - cx) / wL, .5 + (v.y - cy) / hL], lzP, 1);
        /* de jersey de pico a polo: la camiseta blanca del pico se tapa con la pechera negra y su tapeta de dos botones */
        const s8 = p.alto / 1.8, uO = gm.attributes.uv;
        if (blanco && uO) { const yV0 = yPecho - .09 * s8, yV1 = yCuello + .05 * s8, wT = .3 * s8; const lzT = lienzo(256, 512); { const x = lzT.x; x.fillStyle = 'rgb(30,30,34)'; x.fillRect(0, 0, 256, 512);
            x.fillStyle = 'rgb(24,24,28)'; x.fillRect(110, 0, 36, 330); x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 2; x.strokeRect(110, -2, 36, 332); x.fillStyle = '#0c0c0e'; [120, 230].forEach(yy => { x.beginPath(); x.arc(128, yy, 9, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.arc(126, yy - 2, 3, 0, TAU); x.fill(); x.fillStyle = '#0c0c0e'; }); lzT.t.needsUpdate = true; }
          const bl = i => blanco(uO.getX(i), uO.getY(i));
          calca((c, n, i0, i1, i2) => n.z > .05 && c.z > 0 && Math.abs(c.x) < wT * .5 && c.y > yV0 && c.y < yV1 && (bl(i0) || bl(i1) || bl(i2)), v => [.5 + v.x / wT, (v.y - yV0) / (yV1 - yV0)], lzT, 1); }
        /* cuello de polo: sigue el borde del escote del jersey (por sectores, el punto de ropa más cercano al cuello), con tira que sube y solapa doblada hacia fuera; abierto por delante y colgado del pecho */
        try { if (esRopa && uO) { const NS = 40, nk = B.Neck.getWorldPosition(new T.Vector3()).applyMatrix4(inv), Rin = new Float32Array(NS).fill(9), Yin = new Float32Array(NS);
            for (let i = 0; i < pa.count; i += 2) { if (!esRopa(uO.getX(i), uO.getY(i))) continue; const q = loc(i); if (q.y < yCuello - .09 * s8 || q.y > yCuello + .03 * s8) continue; const dx = q.x - nk.x, dz = q.z - nk.z, r = Math.hypot(dx, dz); if (r > .16 * s8) continue;
              const k = ((Math.round(Math.atan2(dx, dz) / TAU * NS) % NS) + NS) % NS; if (r < Rin[k]) { Rin[k] = r; Yin[k] = q.y; } }
            let ok = 0; for (let k = 0; k < NS; k++) if (Rin[k] < 9) ok++;
            if (ok > NS * .6) { for (let it = 0; it < 2; it++) for (let k = 0; k < NS; k++) if (Rin[k] >= 9) { const a2 = Rin[(k + NS - 1) % NS], b2 = Rin[(k + 1) % NS]; if (a2 < 9 && b2 < 9) { Rin[k] = (a2 + b2) / 2; Yin[k] = (Yin[(k + NS - 1) % NS] + Yin[(k + 1) % NS]) / 2; } }
              const gap = .9, cp2 = [], ci = [], add = (x, y, z) => { cp2.push(x, y, z); return cp2.length / 3 - 1; }; let prev = null; const NA = 44;
              for (let j = 0; j <= NA; j++) { const an = gap / 2 + (TAU - gap) * j / NA, sx = Math.sin(an), cz = Math.cos(an), fk = an / TAU * NS, k0 = Math.floor(fk) % NS, k1 = (k0 + 1) % NS, f = fk - Math.floor(fk);
                const ri = (Rin[k0] < 9 ? Rin[k0] : Rin[k1]) * (1 - f) + (Rin[k1] < 9 ? Rin[k1] : Rin[k0]) * f, yi = Yin[k0] * (1 - f) + Yin[k1] * f, punta = Math.max(0, 1 - Math.min(j, NA - j) / 5);
                const h = .032 * s8, v0 = add(sx * (ri + .004 * s8), yi - .004 * s8, cz * (ri + .004 * s8)), v1 = add(sx * (ri * .97 + .004 * s8), yi + h, cz * (ri * .97 + .004 * s8)), v2 = add(sx * (ri + .01 * s8), yi + h + .003 * s8, cz * (ri + .01 * s8)), v3 = add(sx * (ri + (.026 + .014 * punta) * s8), yi - (.002 + .012 * punta) * s8, cz * (ri + (.026 + .014 * punta) * s8));
                if (prev) { const [a0, a1, a2, a3] = prev; ci.push(a0, a1, v0, v0, a1, v1, a2, a3, v2, v2, a3, v3, a1, a2, v1, v1, a2, v2); } prev = [v0, v1, v2, v3]; }
              const gk = new T.BufferGeometry(); gk.setAttribute('position', new T.Float32BufferAttribute(cp2, 3)); gk.setIndex(ci); gk.computeVertexNormals(); geos.push(gk);
              const mK = new T.MeshMatcapMaterial({ color: 0x070708, matcap: MC, side: T.DoubleSide }); mats.push(mK); const K = new T.Mesh(gk, mK); K.position.set(nk.x, 0, nk.z); K.frustumCulled = false; p.raiz.add(K); (B.Spine2 || B.Spine1 || B.Spine).attach(K);
              } } } catch (e) { console.warn('OnRide estación · cuello', e); }
        /* espalda */
        const lzE = lienzo(1024, 400); { const x = lzE.x; x.clearRect(0, 0, 1024, 400); x.fillStyle = '#f4f1ea'; x.textAlign = 'center'; x.textBaseline = 'middle'; if (logo) { const k = Math.min(1000 / logo.width, 210 / logo.height); x.drawImage(logo, 512 - logo.width * k / 2, 120 - logo.height * k / 2, logo.width * k, logo.height * k); } else { x.font = '700 150px ' + fuente; x.fillText('ONRIDE', 512, 120); } x.font = '700 120px ' + fuente; x.fillText('LAB · STAFF', 512, 290); borda(lzE); lzE.t.needsUpdate = true; }
        const ey = (yCuello + yCint) / 2 + .02, eW = .36 * p.alto / 1.8, eH = eW * .4;
        calca((c, n) => n.z < -.35 && Math.abs(c.x) < eW * .6 && Math.abs(c.y - ey) < eH * .62 && c.z < 0, v => [.5 - v.x / eW, .5 + (v.y - ey) / eH], lzE, 0);
      } catch (e) { console.warn('OnRide estación · logo del polo', e); } }

    /* v52.67 · ENCARGADO nuevo (Josep 13-12, concepto B de NanoBanana): el cuerpo de fam-4 (barba blanca, gafas redondas; camisa → polo negro, pantalón → gris), la cabeza un poco más pequeña, gorra negra con el isotipo de AVHUB y el logo ONRIDE LAB bordado grande en pecho y espalda */
    function visteEncargado(p, logo, iso) { try {
        const sk = []; p.mdl.traverse(o => { if (o.isSkinnedMesh && !o.userData.dec) sk.push(o); }); const m = sk[0]; if (!m) return; p.esEnc = true;
        const sc = p.alto / 1.8; p.rest.forEach(r => r[0].quaternion.copy(r[1])); if (p.hip) p.B.Hips.position.copy(p.hip); p.raiz.updateMatrixWorld(true); m.updateMatrixWorld(true);   /* v53.5 · P7 · se mide en la postura de reposo (la de cada fotograma), no con el clip «mira» aplicado: ese clip subía la cadera ~0,9 m y el encargado quedaba hundido en el suelo */ p.raiz.updateMatrixWorld(true);
        const B = p.B; let inv = new T.Matrix4().copy(p.raiz.matrixWorld).invert(), W0 = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld);
        let gm = m.geometry; const pa = gm.attributes.position, uv = gm.attributes.uv, idx = gm.index; if (!idx || !uv) return;
        const loc = i => (m.boneTransform ? m.boneTransform(i, new T.Vector3().fromBufferAttribute(pa, i)) : new T.Vector3().fromBufferAttribute(pa, i)).applyMatrix4(W0);
        /* altura real: persona() mide la caja de la malla sin piel y en este modelo sale corta; aquí se mide con los vértices ya posados y se reescala a p.alto */
        { let y0 = 9, y1 = -9; for (let i = 0; i < pa.count; i += 3) { const v = loc(i); if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y; } const k2 = p.alto / Math.max(.1, y1 - y0); 
          if (Math.abs(k2 - 1) > .03) { p.mdl.scale.multiplyScalar(k2); p.mdl.position.y = k2 * (p.mdl.position.y - y0); p.raiz.updateMatrixWorld(true); m.updateMatrixWorld(true); inv = new T.Matrix4().copy(p.raiz.matrixWorld).invert(); W0 = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld); } }
        const yb = o => o.getWorldPosition(new T.Vector3()).applyMatrix4(inv).y;
        const yH = yb(B.Head), top = B.HeadTop_End ? yb(B.HeadTop_End) : yH + .2 * sc, yCuello = yb(B.Neck), yPecho = yb(B.Spine2), yCint = yb(B.Spine), hx = B.Head.getWorldPosition(new T.Vector3()).applyMatrix4(inv).x;
        /* 1) la camisa azul claro pasa a polo negro y el pantalón azul marino a gris oscuro (color de la textura, conservando el sombreado) */
        try { const mp = m.material.map, im = mp && mp.image; if (im && im.width) { const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0); const ID = x.getImageData(0, 0, cv.width, cv.height), d = ID.data; let nC = 0, nP = 0;
            for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b2 = d[i + 2], l = r * .3 + g * .59 + b2 * .11;
              if (b2 > r * 1.18 && b2 > g * 1.02 && l > 105 && b2 - r > 22) { const k = cl(l / 215, .25, 1.1); d[i] = 24 * k + 6; d[i + 1] = 24 * k + 6; d[i + 2] = 28 * k + 6; nC++; }
              else if (b2 > r * 1.35 && l < 100 && l > 18 && b2 - r > 14) { const k = cl(l / 55, .4, 1.3); d[i] = 58 * k; d[i + 1] = 60 * k; d[i + 2] = 64 * k; nP++; } }
            
            x.putImageData(ID, 0, 0); const t = new T.CanvasTexture(cv); t.flipY = mp.flipY; t.wrapS = mp.wrapS; t.wrapT = mp.wrapT; if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; texs.push(t); m.material.map = t; m.material.needsUpdate = true; } } catch (e) { console.warn('OnRide estación · polo del encargado', e); }
        /* 2) logo ONRIDE LAB bordado: pecho (su izquierda) y espalda; calcas que siguen al esqueleto */
        const decQ = [];
        const calca = (dentro, uvf, lz) => { const sel = [], uvA = new Float32Array(pa.count * 2), a0 = new T.Vector3(), b0 = new T.Vector3(), c0 = new T.Vector3(), nn = new T.Vector3();
          for (let f = 0; f < idx.count; f += 3) { const i0 = idx.getX(f), i1 = idx.getX(f + 1), i2 = idx.getX(f + 2); a0.copy(loc(i0)); b0.copy(loc(i1)); c0.copy(loc(i2)); nn.subVectors(b0, a0).cross(c0.clone().sub(a0)).normalize(); const cen = a0.clone().add(b0).add(c0).multiplyScalar(1 / 3);
            if (!dentro(cen, nn)) continue; sel.push(i0, i1, i2); [[i0, a0], [i1, b0], [i2, c0]].forEach(([i, v]) => { const u = uvf(v); uvA[i * 2] = u[0]; uvA[i * 2 + 1] = u[1]; }); }
          if (sel.length < 9) return; const g2 = new T.BufferGeometry(); for (const k in gm.attributes) if (k !== 'uv' && k !== 'uv2') g2.setAttribute(k, gm.attributes[k]); g2.setAttribute('uv', new T.BufferAttribute(uvA, 2)); g2.setIndex(sel); geos.push(g2);
          const mt = new T.MeshMatcapMaterial({ map: lz.t, matcap: MC, transparent: true, alphaTest: .35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); mats.push(mt);
          const d2 = new T.SkinnedMesh(g2, mt); d2.userData.dec = 1; d2.bind(m.skeleton, m.bindMatrix); d2.position.copy(m.position); d2.quaternion.copy(m.quaternion); d2.scale.copy(m.scale); d2.frustumCulled = false; d2.renderOrder = 2; m.parent.add(d2); };
        const rotulo = (w, h, k0) => { const lz = lienzo(w, h), x = lz.x; x.clearRect(0, 0, w, h);
          if (logo) { const k = Math.min((w - 16) / logo.width, h * .56 / logo.height); x.drawImage(logo, (w - logo.width * k) / 2, h * .06 + (h * .56 - logo.height * k) * .8, logo.width * k, logo.height * k); }
          x.fillStyle = '#f4f1ea'; x.font = '700 ' + Math.round(h * .33) + 'px ' + fuente; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LAB', w / 2, h * .81); borda(lz); lz.t.flipY = true; lz.t.needsUpdate = true; return lz; };
        { const cx = .118 * sc, wL = .24 * sc, hL = wL * .72, cy = yPecho + (yCuello - yPecho) * .12 - .012 * sc;
          calca((c, n) => n.z > .35 && Math.abs(c.x - cx) < wL * .62 && Math.abs(c.y - cy) < hL * .62 && c.z > 0, v => [.5 + (v.x - cx) / wL, .5 + (v.y - cy) / hL], rotulo(1024, 737)); }
        { const wE = .36 * sc, hE = wE * .72, ey = (yCuello + yCint) / 2 + .01;
          calca((c, n) => n.z < -.35 && Math.abs(c.x) < wE * .62 && Math.abs(c.y - ey) < hE * .62 && c.z < 0, v => [.5 - v.x / wE, .5 + (v.y - ey) / hE], rotulo(1024, 737)); }
        /* 3) la gorra con el isotipo (se calcula sobre la cabeza a tamaño normal) y después la cabeza entera se reduce un poco: proporciones menos «cabezonas» */
        if (decQ.length) { const uvA = new Float32Array(pa.count * 2), sel = []; decQ.forEach(d => { for (let k = 0; k < d.sel.length; k++) { const i = d.sel[k]; sel.push(i); uvA[i * 2] = d.uvA[i * 2]; uvA[i * 2 + 1] = d.uvA[i * 2 + 1]; } });   /* las dos calcas usan el mismo rótulo */
          const g2 = new T.BufferGeometry(); for (const k in gm.attributes) if (k !== 'uv' && k !== 'uv2') g2.setAttribute(k, gm.attributes[k]); g2.setAttribute('uv', new T.BufferAttribute(uvA, 2)); g2.setIndex(sel); geos.push(g2);
          const mt = new T.MeshMatcapMaterial({ map: decQ[0].lz.t, matcap: MC, transparent: true, alphaTest: .35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); mats.push(mt);
          const d2 = new T.SkinnedMesh(g2, mt); d2.userData.dec = 1; d2.bind(m.skeleton, m.bindMatrix); d2.position.copy(m.position); d2.quaternion.copy(m.quaternion); d2.scale.copy(m.scale); d2.frustumCulled = false; d2.renderOrder = 2; m.parent.add(d2); }
        gorra(p, iso); B.Head.scale.multiplyScalar(.84);
        /* v53.5 · P7 · BUG: el encargado quedaba hundido ~0,9 m en el suelo (solo se le veía de cintura para arriba): la medición de arriba se hace con la malla aún sin posar y la corrección de altura solo corría si cambiaba la escala.
           Se le pisa el suelo con los vértices ya posados: el punto más bajo de la malla (en el espacio de su raíz) vuelve a y = 0 */
        plantaPies(p);
      } catch (e) { console.warn('OnRide estación · encargado', e); } }
    function plantaPies(p) { const m = (() => { let r = null; p.mdl.traverse(o => { if (o.isSkinnedMesh && !o.userData.dec && !r) r = o; }); return r; })(); if (!m || !m.boneTransform) return;
      for (let it = 0; it < 2; it++) { p.raiz.updateMatrixWorld(true); m.updateMatrixWorld(true); m.skeleton.update(); const inv = new T.Matrix4().copy(p.raiz.matrixWorld).invert(), W = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld), pa = m.geometry.attributes.position, v = new T.Vector3(); let y0 = 9;
        for (let i = 0; i < pa.count; i += 3) { v.fromBufferAttribute(pa, i); m.boneTransform(i, v); v.applyMatrix4(W); if (v.y < y0) y0 = v.y; }
        if (Math.abs(y0) < .004) break; p.mdl.position.y -= y0; } }

    /* ---------- sonido propio de la estación ---------- */
    const SN = (() => { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; let A; try { A = new C(); } catch (e) { return null; }
      const sal = A.createGain(); sal.gain.value = .9; const lim = A.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; sal.connect(lim); lim.connect(A.destination);
      const pan = A.createStereoPanner ? A.createStereoPanner() : null; const bus = A.createGain(); bus.gain.value = 1; if (pan) { pan.pan.value = .35 * s; bus.connect(pan); pan.connect(sal); } else bus.connect(sal);
      const ruido = (() => { const b = A.createBuffer(1, A.sampleRate * 1, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
      const nota = (f, t0, dur, tipo, vol, fFin, dest) => { const o = A.createOscillator(), g = A.createGain(); o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t0); if (fFin) o.frequency.exponentialRampToValueAtTime(fFin, t0 + dur);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .008); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur); o.connect(g); g.connect(dest || bus); o.start(t0); o.stop(t0 + dur + .05); };
      const campana = (f, t0, dur, vol) => { [1, 2.76, 5.4, 8.93].forEach((m, i) => nota(f * m, t0, dur / (1 + i * .8), 'sine', vol / (1 + i * 1.4))); };
      const soplo = (t0, dur, f, vol) => { const s0 = A.createBufferSource(), bp = A.createBiquadFilter(), g = A.createGain(); s0.buffer = ruido; s0.loop = true; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = .8;
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .04); g.gain.exponentialRampToValueAtTime(.001, t0 + dur); s0.connect(bp); bp.connect(g); g.connect(bus); s0.start(t0); s0.stop(t0 + dur + .05); };
      /* pitido de cada estilo: corto (k = 0, 1) y largo (k = 2, el ¡YA!) */
      const pita = k => { const t0 = A.currentTime + .01, lar = k === 2, e = tm.estilo;
        if (e === 'tiki') { nota(lar ? 196 : 147, t0, lar ? 1.1 : .35, 'sine', .55, lar ? 98 : 110); nota(lar ? 392 : 294, t0, lar ? .9 : .25, 'triangle', .18); if (lar) nota(262, t0 + .05, 1.2, 'sawtooth', .07, 330); }
        else if (e === 'mina') { /* sin campana */ }
        else if (e === 'barco') { campana(lar ? 520 : 780, t0, lar ? 2 : .8, .26); if (lar) { nota(110, t0 + .05, 1.4, 'sawtooth', .07); nota(165, t0 + .05, 1.4, 'sawtooth', .05); } }
        else if (e === 'neon') { nota(lar ? 1320 : 880, t0, lar ? .7 : .16, 'square', .1, lar ? 1760 : 0); if (lar) nota(440, t0, .6, 'sawtooth', .08, 1760); }
        else if (e === 'cielo') { const f = lar ? [784, 988, 1175, 1568] : [988]; f.forEach((q, i) => nota(q, t0 + i * .07, lar ? 1 : .5, 'sine', .22)); }
        else { nota(lar ? 523 : 392, t0, lar ? 1.2 : .45, 'triangle', .25); if (lar) [659, 784, 1047].forEach((q, i) => nota(q, t0 + .08 * (i + 1), .9, 'triangle', .14)); } };
      const neum = (abre) => soplo(A.currentTime + .01, abre ? .45 : .3, abre ? 2600 : 1800, .12);
      const clic = () => { const t0 = A.currentTime + .01; for (let i = 0; i < 3; i++) nota(2200, t0 + i * .09, .03, 'square', .05); };
      /* aplausos y rumor de gente (grabaciones de la biblioteca común) */
      let rumor = null, gR = A.createGain(); gR.gain.value = 0; const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; gR.connect(lp); lp.connect(bus);
      audio(A, raiz + 'packs/comun/fx/gentio.mp3').then(bf => { if (!bf || cerrado) return; rumor = A.createBufferSource(); rumor.buffer = bf; rumor.loop = true; rumor.connect(gR); rumor.start(); });
      const aplauso = (vol, dur) => audio(A, raiz + 'packs/onride/fx/fx-llegada.m4a').then(bf => { if (!bf || cerrado) return; const s0 = A.createBufferSource(), g = A.createGain(); s0.buffer = bf; s0.connect(g); g.connect(bus); const t0 = A.currentTime + .02;
        g.gain.setValueAtTime(vol, t0); if (dur) g.gain.setTargetAtTime(0, t0 + dur, .5); s0.start(t0); });
      /* v52.30 · la cuenta atrás de Josep: tres golpes (3·2·1) y el ¡YA! largo en un solo audio, y los golpes de la llegada; con graves (paso alto del bus a 30 Hz) */
      if (window.ORBUS) ORBUS.graves(A, 30);
      let bS = null, bL = null; audio(A, raiz + 'packs/onride/fx/cuenta-atras.m4a').then(b => { bS = b; }); audio(A, raiz + 'packs/onride/fx/llegada-golpes.m4a').then(b => { bL = b; });
      const toca = (b, vol) => { if (!b || cerrado) return false; const s0 = A.createBufferSource(), g = A.createGain(); s0.buffer = b; g.gain.value = vol; s0.connect(g); g.connect(bus); s0.start(A.currentTime + .01); return true; };
      const salida = () => toca(bS, .42), llegada = () => toca(bL, .4);
      let cerrado = false;
      return { A, pita, salida, llegada, neum, clic, aplauso, rumor(v) { gR.gain.setTargetAtTime(v, A.currentTime, .6); },
        pausa(p) { try { p ? A.suspend() : A.resume(); } catch (e) {} }, para() { cerrado = true; try { sal.gain.setTargetAtTime(0, A.currentTime, .1); setTimeout(() => { try { A.close(); } catch (e) {} }, 400); } catch (e) {} } }; })();
    const despierta = () => { if (SN && SN.A.state === 'suspended' && !estado.pausa) SN.A.resume().catch(() => {}); };
    ['pointerdown', 'keydown', 'touchend'].forEach(e => addEventListener(e, despierta, { capture: true, passive: true }));

    /* ---------- carga de la familia, el operador y los logos ---------- */
    let FAM = [], OP = null, listo = false;
    const estado = { pausa: false };
    const objetivoVia = new T.Vector3();
    recursos(raiz).then(R0 => Promise.all((tm.gente || []).map(u => cargaX(raiz, u))).then(GX => { R0.gx = GX.filter(Boolean); return R0; })).then(R0 => { if (estado.fin) return; const nom = ['papa', 'mama', 'hijo', 'abuelo', 'abuela'], alto = [1.5, 1.42, 1.46, 1.45, 1.34];
      /* v52.67 · fam-4 (el abuelo) pasa a ser el ENCARGADO; en su sitio de la cola va otro cuerpo (con los mismos clips de fam-4) y la cola gana 3 personas más */
      const gx = R0.gx || [], gP = gx[0] && R0.fam[3] ? { scene: gx[0].scene, animations: R0.fam[3].animations } : R0.fam[3];
      FAM = R0.fam.map((g, i) => persona(i === 3 ? gP : g, { nombre: nom[i], alto: alto[i] }));
      const [papa, mama, hijo, abuelo, abuela] = FAM;
      if (gx[0] && FAM[3]) FAM[3].base = 1;   /* los modelos «lite» vienen en T: brazos caídos por el rig de brazos */
      const dX = b - d2 >= .6 ? d2 + .35 : d2 - .32, EXT = [[dm, 4.05, 1.62], [dX, 1.3, 1.55], [dX, 2.6, 1.68]]   /* fase 3: los dos de fuera ya no quedan atravesados por la barandilla (estaban justo en su línea, d2): a 35 cm por fuera o, si no cabe, a 32 cm por dentro */.filter((q, i) => gx[i + 1] && (i === 0 ? q[1] <= PL.colaZ[1] + .2 : d2 < b - .05));
      EXT.forEach((q, i) => { const e = persona(R0.fam[1] ? { scene: gx[i + 1].scene, animations: R0.fam[1].animations } : gx[i + 1], { nombre: 'extra' + (i + 1), alto: q[2] }); if (!e) return; e.base = 1; e.ext = 5 + i * 1.3; pon(e, q[0], q[1], Math.PI + s * (.25 + .12 * i)); FAM.push(e); });
      if (window.ORDEBUG) window.ESFAM = FAM;
      pon(mama, PL.embarque[0][0], PL.embarque[0][1], haciaVia + s * .35); pon(hijo, PL.embarque[1][0], PL.embarque[1][1], haciaVia - s * .25);
      pon(abuela, PL.cola[0][0], PL.cola[0][1], Math.PI + s * .5); pon(abuelo, PL.cola[1][0], PL.cola[1][1], Math.PI + s * .3); pon(papa, PL.cola[2][0], PL.cola[2][1], Math.PI);
      /* el pequeño lleva un globo del color del viaje */
      HIJO = hijo;   /* v52.3 · su globo es el que le da a Mevi en la llegada */
      if (hijo && hijo.B.LeftHand) { const gb = new T.Group(); hijo.raiz.add(gb); const gm = mm(tm.daGlobo ? tm.globo : (tm.guirnalda.find(c => c !== tm.globo && c !== 0xffffff) || 0xffd23a)); const gl = esf(.17, gm, 0, 0, 0, gb, 16);   /* v50.8 · distinto del globo del operador/Mevi: un globo por personaje */ gl.scale.set(1, 1.18, 1); hijo.globo = { g: gb, f: new T.Vector3(), h: new T.Vector3(), libre: false, hilo: new T.Line(geo(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()])), new T.LineBasicMaterial({ color: 0xffffff })) }; mats.push(hijo.globo.hilo.material); hijo.raiz.add(hijo.globo.hilo); if (tm.daGlobo) G.userData.hijo = hijo; }
      if (papa && papa.B.RightHand) { papa.raiz.updateMatrixWorld(true); const ws = papa.B.RightHand.getWorldScale(new T.Vector3()); const mov = caja(.075, .14, .012, mm(0x1a1a22), 0, 0, 0, papa.B.RightHand); mov.scale.setScalar(1 / Math.max(1e-4, ws.x)); papa.movil = mov; }
      if (R0.logo) { logoOR = R0.logo; pintaPant('ONRIDE LAB', 'OK'); } if (R0.fam[3] || R0.golf) { const enc = !!R0.fam[3]; OP = persona(enc ? R0.fam[3] : R0.golf, { nombre: 'operador', alto: 1.72 }); if (OP) { if (!enc) OP.base = 1; pon(OP, PL.operador[0], PL.operador[1], miraCam(PL.operador[0], PL.operador[1])); if (enc) visteEncargado(OP, R0.logo, R0.iso); else { vistePolo(OP, R0.logo); gorra(OP, R0.iso); } preparaOP(R0); if (tm.opLuz) OP.raiz.traverse(o => { if (o.isMesh && o.material && o.material.color) o.material.color.multiplyScalar(tm.opLuz); });   /* v53.19 · P8 · estación a contraluz (HOLIDAY WORLD): el operador se aclara para que se lea */ if (window.ORDEBUG) { window.ESTOP = OP; window.ESTGENTE = GENTE; } } }
      Promise.all([logoViaje(raiz, tm.logo), Promise.resolve(R0.logo)]).then(([lv, lo]) => { if (!estado.fin) pintaArco(lv, lo); });
      if (GAF() && ORQ.lodDist) LQ = ORQ.lodDist(E, { fijo: null, raiz, piel: [[2.5, 1], [8, .5], [1e9, .25]], excluye: o => !!(OP && o === OP.raiz) });   /* fase 3: gente por distancia; el encargado, siempre completo */
      setTimeout(() => { if (!estado.fin) FAM.forEach(p => { if (p && p.est === 'quieto') try { plantaPies(p); } catch (e) {} }); }, 1500);   /* fase 3: los de la cola flotaban ~3,5 cm (su pie se medía sin posar): ya posados, el punto más bajo vuelve al suelo, como el encargado */
      listo = true; }).catch(e => { console.warn('OnRide estación', e); listo = true; });
    setTimeout(() => { listo = true; }, 9000);

    /* ---------- estados ---------- */
    let entra = true, fase = 'pre', fPrev = '', tFase = 0, tG = 0, verde = -1, luzOn = -1, ultCuenta = -1, fxSal = false;
    const pesos = (p, obj, dt, vel) => { const w = p.w, k = 1 - Math.exp(-(vel || 6) * dt); ['aplaude', 'vitorea', 'saluda', 'adios', 'cuenta', 'senala', 'foto', 'boton', 'da', 'daI', 'ok', 'cintura'].forEach(n => { w[n] = (w[n] || 0) + ((obj[n] || 0) - (w[n] || 0)) * k; }); };
    const ponLuz = i => { if (luzOn === i) return; luzOn = i; lamp.forEach((l, j) => { const on = j === i; l.m.material.color.copy(l.c).multiplyScalar(on ? 1.6 : .2); l.g.visible = on; }); if (aros) aros.forEach((r, j) => { r.material.color.copy(K(LUZ[j])).multiplyScalar(j === i ? 1.4 : .25); }); };
    const ponPuertas = (abre, dt) => { hojas.forEach((h, i) => { h.abre += ((abre ? 1 : 0) - h.abre) * (1 - Math.exp(-3 * dt)); h.g.rotation.y = s * h.abre * 1.45; }); luces.forEach(l => { const c = abre ? 0x33ff66 : 0xff3322; l.m.material.color.copy(K(c)); l.g.material.color.copy(K(c)); }); };
    let salAbre = 0;
    const ponSalida = (abre, dt) => { salAbre += ((abre ? 1 : 0) - salAbre) * (1 - Math.exp(-2.5 * dt)); salida.forEach(h => { h.g.rotation.y = h.k * s * salAbre * 1.4; }); if (lzSal) lzSal.material.color.copy(K(abre ? 0x33ff66 : 0xff3322)); };

    /* qué hace cada uno según la fase */
    function coreo(p, dt, tt, info) { const n = p.nombre, o = {}, tf = tFase, sd = p.seed, cam = info.cam; let ver = null, vk = 0;
      if (n === 'operador') {
        if (fase === 'pre') { if (tf < 2.6) { o.saluda = tf > .5 && tf < 2.4 ? 1 : 0; ver = cam; vk = 1; } else if (tf < 5.2) { o.boton = tf > 3.6 ? 1 : .2; ver = info.consola; vk = .8; } else if (tf < PRE - .5) { o.ok = 1; ver = info.sem; vk = 1; } else { o.da = 1; ver = cam; vk = .7; } }
        else if (fase === 'sale') { o.saluda = tf < 4 ? 1 : 0; ver = cam; vk = .8; }
        else if (fase === 'llega') { const espera = AY.on && AY.plan && AY.u < AY.plan.uOp0 - .2; o.saluda = !AY.on || espera ? 1 : 0; ver = AY.on && AY.ver && !espera ? AY.ver : cam; vk = 1; }   /* v53.5 · mientras el vehículo llega, el operador saluda de cara a él y solo después va a recibir a Mevi */
        else if (fase === 'fin') { const lib = !AY.on || AY.libre; o.aplaude = lib && (tf % 6) < 3 ? 1 : 0; o.saluda = lib && (tf % 6) >= 3 ? 1 : 0; ver = !lib && AY.ver ? AY.ver : cam; vk = 1; }
        else { ver = info.consola; vk = .5; }
      } else {
        const ord = { mama: 0, hijo: 1, abuela: 2, abuelo: 3, papa: 4 }[n] || p.ext || 0, fase2 = (tf + ord * .7) % 7;
        if (fase === 'pre') { if (tf < 1) p.yaMiro = 0;
          if (tf < 3) { if (n === 'mama' || n === 'hijo') o.saluda = tf > .4 + ord * .3 ? 1 : 0; else if (n === 'abuelo') { o.senala = 1; p.objetivo = info.via; } ver = cam; vk = 1; }
          else if (n === 'abuelo' && tf < 3.2 + dt && p.ac.mira && !p.yaMiro) { p.yaMiro = 1; p.vuelta = p.ac.mira.getClip().duration; }
          else if (tf < T0) { if (n === 'papa') { o.foto = tf > 4 ? 1 : 0; ver = cam; vk = .6; } else if (n === 'abuela') { o.aplaude = tf < 5 ? 1 : 0; ver = info.vecino(p); vk = .8; } else if (n === 'hijo') { o.senala = tf > 5 ? 1 : 0; p.objetivo = info.sem; ver = info.sem; vk = 1; } else { ver = (tf + ord) % 4 < 2 ? info.vecino(p) : cam; vk = .8; } }
          else { o.cuenta = n === 'papa' ? 0 : 1; if (n === 'papa') o.foto = 1; ver = info.sem; vk = 1; }
        } else if (fase === 'sale') { if (tf < 1.6) { o.vitorea = n === 'papa' ? 0 : 1; o.foto = n === 'papa' ? 1 : 0; } else if (tf < 6) o.adios = 1; else if (tf < 8) o.saluda = 1; ver = cam; vk = 1; }
        else if (fase === 'llega') { if (tf > 2) { o.aplaude = 1; } ver = cam; vk = 1; if (n === 'hijo' && tf < 3) { o.senala = 1; p.objetivo = cam; }
          if (n === 'hijo' && tm.daGlobo && info.resta < 6.4 && info.resta > 2.4) { o.aplaude = 0; o.senala = 0; o.da = 1; ver = G.userData.mevi || cam; vk = 1; } }   /* MICROCOASTER: Héctor le da el globo a Mevi */
        else if (fase === 'fin') { if (fase2 < 3.4) o.aplaude = 1; else if (fase2 < 4.8) o.vitorea = 1; else o.saluda = 1; if (n === 'papa' && fase2 > 5.5) { o.saluda = 0; o.foto = 1; } ver = cam; vk = 1; }
        else { ver = info.vecino(p); vk = .5; } }
      if (n === 'hijo' && AY.da) { o.aplaude = o.vitorea = o.saluda = o.senala = o.foto = o.cuenta = o.adios = o.da = 0; o.daI = 1; ver = AY.ver || cam; vk = 1; }   /* v52.3 · le da su globo a Mevi (todos los viajes con bajada) */
      if (p.vuelta > 0) { vk = 0; } pesos(p, o, dt, 7); p.ver = ver; p.vk = (p.vk || 0) + (vk - (p.vk || 0)) * (1 - Math.exp(-4 * dt));
      /* saltitos al vitorear */
      const sal = (p.w.vitorea || 0) * Math.abs(Math.sin(p.t * 7 + sd)) * .09 + (p.w.cuenta || 0) * Math.max(0, Math.sin(p.t * 6.3 + sd)) * .03; p.raiz.position.y = sal; }

    /* fotograma: tt = tiempo global, info = fase y puntos de interés */
    /* v53.19 · rendimiento: las mallas de la gente van con frustumCulled = false (se animan a mano), así que se pintaban aunque quedaran a la espalda del visor (hasta 15 000 triángulos cada una).
       Aquí se ocultan (solo el dibujo; la animación sigue) las que están fuera del cono de visión (en pantalla) o, dentro de las gafas, tras el plano de los ojos (no se conoce el campo de cada ojo: ese plano nunca falla). */
    const frG = new T.Frustum(), pmG = new T.Matrix4(), spG = new T.Sphere(), fwG = new T.Vector3(), eyG = new T.Vector3(), ppG = new T.Vector3(); let cuG = 0;
    function recortaGente() { const cm = op.cam; if (!cm || !cm.matrixWorld || !cm.projectionMatrix || ++cuG < 4) return; const xr = !!(op.R && op.R.xr && op.R.xr.isPresenting);
      if (xr || GAFQ) { fwG.set(0, 0, -1).transformDirection(cm.matrixWorld); eyG.setFromMatrixPosition(cm.matrixWorld); } if (!xr) { pmG.multiplyMatrices(cm.projectionMatrix, cm.matrixWorldInverse); frG.setFromProjectionMatrix(pmG); }
      for (let i = 0; i < GENTE.length; i++) { const p = GENTE[i]; if (!p) continue; p.raiz.getWorldPosition(ppG); ppG.y += p.alto * .5; const r = p.alto * .75 + .3;
        if (GAFQ && ppG.distanceToSquared(eyG) > 35 * 35) { p.mdl.visible = false; continue; }   /* gafas: la gente del andén solo de cerca (a más de 35 m es un puñado de píxeles y cuesta una llamada cada uno) */
        if (xr) { ppG.sub(eyG); const d = ppG.length(); p.mdl.visible = d < r || Math.acos(Math.max(-1, Math.min(1, ppG.dot(fwG) / d))) < CONOQ + Math.asin(Math.min(1, r / d)); }   /* fase 3: el cono de visión de las gafas (Quest 3: 110° × 96°; aquí 62° de semiángulo más el tamaño de la persona), no el semiespacio de delante */
        else p.mdl.visible = frG.intersectsSphere(spG.set(ppG, r)); } }
    const CONOQ = 62 * Math.PI / 180;
    const cam0 = new T.Vector3(), mInv = new T.Matrix4(), semW = new T.Vector3(), conW = new T.Vector3(), viaW = new T.Vector3();
    let iniciado = false, colocado = false, LQ = null;
    /* lo que ya hay en el andén de cada viaje (topos, barriles, loros…): la gente y la consola buscan un hueco libre cerca de su sitio */
    function huecos() { colocado = true; const t0 = performance.now(), rc = new T.Raycaster(), objs = [], dn = new T.Vector3(0, -1, 0);
      W.updateMatrixWorld(true); W.traverse(o => { if (o === G) return; if ((o.isMesh || o.isInstancedMesh) && o.visible && !o.isPoints) { let p = o, mio = false; while (p) { if (p === G) { mio = true; break; } p = p.parent; } if (!mio) objs.push(o); } });
      const cE = E.getWorldPosition(new T.Vector3()), sph = new T.Sphere(); for (let i = objs.length - 1; i >= 0; i--) { const o = objs[i], g = o.geometry; if (!g) { objs.splice(i, 1); continue; } if (!g.boundingSphere) g.computeBoundingSphere(); sph.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (o.isInstancedMesh || sph.radius > 70 || sph.center.distanceTo(cE) - sph.radius > 16) objs.splice(i, 1); }
      const qE = E.getWorldQuaternion(new T.Quaternion()), dW = dn.clone().applyQuaternion(qE), o1 = new T.Vector3();
      const ocupado = (d, z, r) => { for (const [u, v] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { o1.copy(P(d + u, 1.75, z + v)); E.localToWorld(o1); rc.set(o1, dW); rc.far = 1.62; const h = rc.intersectObjects(objs, false); if (h.length) return true; } return false; };
      const mueve = (p, d0, z0, zs, ds, r) => { if (!p) return; for (const dz of zs) for (const dd of ds) { if (performance.now() - t0 > 400) return; const d = cl(d0 + dd, a + .45, b - .3), z = z0 + dz; if (!ocupado(d, z, r)) { const ry = p.raiz.rotation.y; pon(p, d, z, ry); return; } } };
      const zs = [0, .35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4], ds = [0, .3, -.3, .6];
      FAM.forEach(p => { if (!p) return; const q = p.raiz.position, d = Math.abs(q.x), z = q.z, enCola = d > d1 - .1; mueve(p, d, z, zs, enCola ? [0] : ds, .22); });
      /* la consola y el operador se mueven juntos a lo largo del andén */
      for (const dz of [0, -.5, .5, -1, 1, -1.5, 1.5, -2]) { if (performance.now() - t0 > 400) break; const zc = PL.consola[1] + dz; if (!ocupado(PL.consola[0], zc, .42) && !ocupado(PL.operador[0], zc + OPDZ, .24) && !ocupado(PL.operador[0] - .3, zc + OPDZ, .24)) { con.position.z = zc; if (OP) pon(OP, PL.operador[0], zc + OPDZ, miraCam(PL.operador[0], zc + OPDZ)); PL.consola[1] = zc; PL.operador[1] = zc + OPDZ; break; } }
      apoyos();
      }
    /* fase 3 (Josep 15-12: «el encargado aparece flotando en el aire» en HOLIDAY WORLD): el andén de tablones propio (tm.deck) quedaba colgado en el vacío del salón en cuanto
       el ascensor bajaba: tablones, consola y encargado flotando sin nada debajo. Aquí se busca el suelo real bajo el andén (raycast hacia abajo desde sus dos cantos, cada ≤ 2,6 m)
       y, donde hay más de 30 cm de vacío, se planta un pie derecho de madera redondo (16 lados, sin facetas) con su zapata de piedra y cruces de San Andrés entre pies vecinos.
       Todo en UNA malla de madera y otra de piedra (2 llamadas). Los pies no entran en la jaula del ascensor (fila interior a ≥ 2,75 m del eje). */
    function apoyos() { if (!tm.deck || apoyos.hecho) return; apoyos.hecho = true; try {
      const rc = new T.Raycaster(), objs = [], cE = E.getWorldPosition(new T.Vector3()), sph = new T.Sphere(); E.updateMatrixWorld(true);
      W.traverse(o => { if (!(o.isMesh || o.isInstancedMesh) || o.isSkinnedMesh || o.isPoints) return; for (let p = o; p; p = p.parent) { if (p === G || !p.visible) return; } const m = o.material, g = o.geometry; if (!g || !m || Array.isArray(m) || (m.transparent && m.opacity < .6)) return;
        if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingSphere) return; sph.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (sph.radius > 400 || sph.center.distanceTo(cE) - sph.radius > 60) return; objs.push(o); });
      const dW = new T.Vector3(0, -1, 0).applyQuaternion(E.getWorldQuaternion(new T.Quaternion())).normalize(), Y0 = -.36, x0 = tm.xMin - .3, filas = [Math.max(x0 + .22, 2.75), tm.xMax - .2], zl = tm.zB - tm.zA, nz = Math.max(1, Math.ceil((zl - .6) / 2.6));
      const largo = (d, z) => { const o = E.localToWorld(P(d, Y0, z)); rc.set(o, dW); rc.far = 60; const h = rc.intersectObjects(objs, false)[0]; return h && h.distance > .3 ? h.distance : 0; };
      const pies = filas.map(d => { const L = []; for (let k = 0; k <= nz; k++) { const z = tm.zA + .3 + k * (zl - .6) / nz; L.push({ d, z, h: largo(d, z) }); } return L; });
      const mad = [], pie = [], M4 = new T.Matrix4(), Qn = new T.Quaternion(), V1 = new T.Vector3(), Vs = new T.Vector3(1, 1, 1);
      pies.forEach(L => L.forEach(q => { if (!q.h) return; const c = P(q.d, Y0 - q.h / 2, q.z); mad.push([new T.CylinderGeometry(.11, .13, q.h, 16, 1), M4.clone().compose(c, Qn.identity(), Vs)]);
        pie.push([new T.BoxGeometry(.46, .22, .46, 1, 1, 1), M4.clone().compose(P(q.d, Y0 - q.h + .09, q.z), Qn.identity(), Vs)]);
        mad.push([new T.CylinderGeometry(.16, .16, .1, 16, 1), M4.clone().compose(P(q.d, Y0 - .02, q.z), Qn.identity(), Vs)]); }));
      /* cruces entre pies vecinos de la misma fila (desde el canto hasta 3 m más abajo como mucho) y entre las dos filas */
      const cruz = (A, B) => { if (!A.h || !B.h) return; const hh = Math.min(A.h, B.h, 3.2) - .25; if (hh < .8) return; [[0, 1], [1, 0]].forEach(([u, v]) => { const a = P(A.d, Y0 - .15 - u * hh, A.z), b = P(B.d, Y0 - .15 - v * hh, B.z), dd = b.clone().sub(a), l = dd.length();
          mad.push([new T.BoxGeometry(.07, .13, l, 1, 1, 1), M4.clone().compose(a.clone().add(b).multiplyScalar(.5), Qn.setFromUnitVectors(new T.Vector3(0, 0, 1), dd.normalize()), Vs)]); }); };
      pies.forEach(L => { for (let k = 1; k < L.length; k++) cruz(L[k - 1], L[k]); }); if (pies.length === 2) for (let k = 0; k < pies[0].length; k += 2) cruz(pies[0][k], pies[1][k]);
      const une = (lista, mat, nom) => { if (!lista.length) return; let nv = 0, ni = 0; lista.forEach(([g]) => { nv += g.attributes.position.count; ni += g.index.count; });
        const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), nm = new T.Matrix3(), v = new T.Vector3(); let v0 = 0, i0 = 0;
        lista.forEach(([g, m]) => { nm.getNormalMatrix(m); const a = g.attributes, n = a.position.count; for (let i = 0; i < n; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(m); pos.set([v.x, v.y, v.z], (v0 + i) * 3); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); nor.set([v.x, v.y, v.z], (v0 + i) * 3); uv[(v0 + i) * 2] = a.uv.getX(i); uv[(v0 + i) * 2 + 1] = a.uv.getY(i); }
          for (let i = 0; i < g.index.count; i++) idx[i0 + i] = g.index.getX(i) + v0; v0 += n; i0 += g.index.count; g.dispose(); });
        const gm = geo(new T.BufferGeometry()); gm.setAttribute('position', new T.BufferAttribute(pos, 3)); gm.setAttribute('normal', new T.BufferAttribute(nor, 3)); gm.setAttribute('uv', new T.BufferAttribute(uv, 2)); gm.setIndex(new T.BufferAttribute(idx, 1)); gm.computeBoundingSphere();
        const o = new T.Mesh(gm, mat); o.name = nom; E.add(o); };
      une(mad, mm(0x5a3f26), 'est-apoyos'); une(pie, mm(0x77716a), 'est-zapatas');
      if (window.ORDEBUG) console.log('OnRide estación · apoyos del andén', pies.map(L => L.map(q => q.h.toFixed(1)).join(' ')).join(' | '));
    } catch (e) { console.warn('OnRide estación · apoyos', e); } }
    /* v47.9 · menos llamadas de dibujo: dentro de cada grupo, las piezas fijas de matcap opaco con el mismo color se funden en una sola malla
       (barandillas, postes, consola, semáforo, arco, hojas de las puertas…). Lo que se mueve sigue moviéndose: se funde dentro de su propio grupo. Mismo aspecto. */
    (function fusiona() { const mueve = new Set([campana, banderin].filter(Boolean)), mI = new T.Matrix4(), nM = new T.Matrix3();
      const grupos = []; E.traverse(o => { if (o.isGroup || o === E) grupos.push(o); });
      grupos.forEach(g => { const por = new Map();
        g.children.forEach(o => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || mueve.has(o) || !o.visible) return; const m = o.material, ge = o.geometry;
          if (!m || (m.type !== 'MeshMatcapMaterial' && m.type !== 'MeshBasicMaterial') || m.transparent || m.map || !ge.index || !ge.attributes.normal || !ge.attributes.uv) return;
          const k = m.type === 'MeshBasicMaterial' ? m.uuid : m.color.getHexString() + '|' + m.side + '|' + (m.matcap && m.matcap.uuid);   /* el básico solo con su mismo material (algunos cambian de color: luces) */ if (!por.has(k)) por.set(k, []); por.get(k).push(o); });
        por.forEach(L => { if (L.length < 2) return; let nv = 0, ni = 0; L.forEach(o => { nv += o.geometry.attributes.position.count; ni += o.geometry.index.count; });
          const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v0 = 0, i0 = 0; const v = new T.Vector3();
          L.forEach(o => { o.updateMatrix(); mI.copy(o.matrix); nM.getNormalMatrix(mI); const ga = o.geometry.attributes, n = ga.position.count;
            for (let i = 0; i < n; i++) { v.fromBufferAttribute(ga.position, i).applyMatrix4(mI); pos.set([v.x, v.y, v.z], (v0 + i) * 3); v.fromBufferAttribute(ga.normal, i).applyMatrix3(nM).normalize(); nor.set([v.x, v.y, v.z], (v0 + i) * 3); uv[(v0 + i) * 2] = ga.uv.getX(i); uv[(v0 + i) * 2 + 1] = ga.uv.getY(i); }
            const ix = o.geometry.index; for (let i = 0; i < ix.count; i++) idx[i0 + i] = ix.getX(i) + v0; v0 += n; i0 += ix.count; g.remove(o); o.geometry.dispose(); });
          const gm = geo(new T.BufferGeometry()); gm.setAttribute('position', new T.BufferAttribute(pos, 3)); gm.setAttribute('normal', new T.BufferAttribute(nor, 3)); gm.setAttribute('uv', new T.BufferAttribute(uv, 2)); gm.setIndex(new T.BufferAttribute(idx, 1)); gm.computeBoundingSphere();
          const fm = new T.Mesh(gm, L[0].material); fm.name = 'est-fundida'; g.add(fm); }); }); })();
    /* v53.18 · MODO GAFAS (onride-gafas.js): además, en toda la estación, todas las piezas fijas de matcap con la misma textura de matcap se funden en UNA malla aunque tengan
       colores distintos (el color pasa al color de vértice: mismo aspecto) y las de básico opaco que comparten material, también las que llevan mapa. Con guardia: si algo de lo fundido
       se mueve, se enciende/apaga o cambia de color, sale sola de la fundida. Toda la estación (E) es una unidad. En pantalla no se aplica (dibujo idéntico al de siempre). */
    const GAFQ = !!(window.ORQ && ORQ.gafas); let FQ = null, GQ = null, fqHecho = false;
    function hazFQ() { fqHecho = true; const mueve = new Set([campana, banderin, aspas, holo, globos].concat(fuegos || []).filter(Boolean));   /* se hace tras colocar la consola y la gente (huecos): lo que se mueve después sale solo de la fundida */
      try { FQ = ORQ.funde([E], { color: true, excluye: n => mueve.has(n) || n.type === 'AuxScene', elegible: o => !mueve.has(o) && (o.material.type === 'MeshMatcapMaterial' || o.material.type === 'MeshBasicMaterial') });   /* las transparentes solo con su mismo material */ } catch (e) { console.warn('OnRide estación · fusión gafas', e); FQ = null; }
      if (globos) try { GQ = ORQ.funde([globos], { color: true, auto: true }); } catch (e) { GQ = null; }   /* fase 3: el racimo se mece entero: sus globos y cuerdas, fundidos dentro de él */
      if (FQ && window.ORDEBUG) window.EST_FQ = FQ; }
    /* ---------- v50.7 · LLEGADA: el operador ayuda a bajar a Mevi y le da el globo ----------
       Todo es función del tiempo u (0 = el vehículo ya está parado: fase «fin»; antes, −segundos que faltan). Mevi se captura con ORMUNDOS.sientaMevi (abajo):
       al parar se levanta (mezcla de su pose sentada con su clip), anda hasta las puertas del andén (que se abren), el operador le da la mano, la recibe en el andén,
       le pasa el globo (una sola cuerda atada a una mano y luego a la otra) y ella salta de alegría y se queda con él. Si no hay Mevi, todo sigue como antes. */
    const AY = { on: false, act: false, libre: false, ver: null, mando: null, ges: '', tg: 0, home: null, plan: null, mp: null, wk: 0, hg: null, da: false, myaw: 0, pm: null, p0: null };
    if (window.ORDEBUG) window.ESTAY = AY;
    const ZD = .2, V_OP = 1.1, V_MV = .95, U_S = .6, U_W0 = 1.5;
    const yawA = (a0, b0, k) => { let d = b0 - a0; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a0 + d * k; };
    const mkLens = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; };
    const alo = (pts, L, sd) => { sd = cl(sd, 0, L[L.length - 1]); let i = 1; while (i < L.length - 1 && L[i] < sd) i++; const f = cl((sd - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]), 0, 1), A = pts[i - 1], B = pts[i];
      return { d: A[0] + (B[0] - A[0]) * f, z: A[1] + (B[1] - A[1]) * f, y: (A[2] || 0) + ((B[2] || 0) - (A[2] || 0)) * f, hd: Math.atan2(s * (B[0] - A[0]), B[1] - A[1]) }; };
    /* v52.3 · el globo de Mevi es el de Héctor (el mismo objeto que lleva en la mano desde la salida): sale de su mano, sube en arco y se ata a la mano derecha de Mevi; no hay globo del operador.
       Cuerda corta: el globo flota sobre la mano y la cuerda nunca pasa de .7 m. Todo se calcula en el espacio de la estación (E) y se pasa a las coordenadas del niño (el globo sigue siendo hijo suyo: mismo tamaño, sin duplicar) */
    const vB = new T.Vector3(), vC = new T.Vector3();
    function globoHector(u, dt) { const p = HIJO, G0 = p && p.globo; if (!G0) return; const R = p.raiz, H = AY.mando && AY.mando.H;
      if (!AY.on || u < AY.uG0 - .5 || !H || !H.RightHand) { if (G0.libre) { G0.libre = false; AY.hg = null; } return; }
      R.updateMatrixWorld(true); E.updateMatrixWorld(true);
      const aR = v => R.worldToLocal(E.localToWorld(v.clone())), aE = v => E.worldToLocal(R.localToWorld(v.clone())), tt = tG, uR = AY.uG0 - .5, uA = AY.uG0 + .8;
      const hE = aE(G0.h), fE = aE(G0.f), mE = E.worldToLocal(H.RightHand.getWorldPosition(new T.Vector3()));
      vB.set(mE.x + Math.sin(tt * 1.3) * .05, mE.y + .6 + Math.sin(tt * 1.9) * .03, mE.z + Math.cos(tt * 1.1) * .05);
      let b = AY.hg; if (!b) { b = AY.hg = { pos: new T.Vector3(), ini: false }; } G0.libre = true;
      const k = ss(uR, uA, u);
      if (k < 1) { b.pos.copy(fE).lerp(vB, k); b.pos.y += Math.sin(k * Math.PI) * .5; b.ini = true; }
      else { if (!b.ini) { b.pos.copy(vB); b.ini = true; } else b.pos.lerp(vB, 1 - Math.exp(-12 * dt)); vC.copy(b.pos).sub(mE); const l = vC.length(); if (l > .7) b.pos.copy(mE).addScaledVector(vC, .7 / l); }
      /* la cuerda va de la mano (la de Héctor y luego la de Mevi) al globo */
      const q0 = aR(hE.lerp(mE, k)), q1 = aR(new T.Vector3(b.pos.x, b.pos.y - .2, b.pos.z)), pa = G0.hilo.geometry.attributes.position;
      G0.g.position.copy(aR(b.pos)); pa.setXYZ(0, q0.x, q0.y, q0.z); pa.setXYZ(1, q1.x, q1.y, q1.z); pa.needsUpdate = true; G0.g.visible = G0.hilo.visible = true; }
    /* dos huesos hasta un punto (mundo): codo hacia «polo» */
    function ik(A, F, Hn, tgt, polo, w) { if (!A || !F || !Hn || w <= .01) return; const a0 = A.getWorldPosition(new T.Vector3()), f0 = F.getWorldPosition(new T.Vector3()), h0 = Hn.getWorldPosition(new T.Vector3()), l1 = a0.distanceTo(f0), l2 = f0.distanceTo(h0);
      const d0 = tgt.clone().sub(a0), d = cl(d0.length(), .05, (l1 + l2) * .995), dn = d0.normalize(), x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, l1 * l1 - x * x));
      const pl = polo.clone(); pl.addScaledVector(dn, -pl.dot(dn)).normalize(); const codo = a0.clone().addScaledVector(dn, x).addScaledVector(pl, hh);
      apunta(A, F, codo.clone().sub(a0), w); F.getWorldPosition(f0); apunta(F, Hn, a0.clone().addScaledVector(dn, d).sub(f0), w); }
    /* igual que ik() pero con el rig nuevo (codo-bisagra, palma orientada) para las personas con p.rg: el operador */
    function ikO(p, n, tgt, polo, pal, w) { const A = p.B[n + 'Arm'], F = p.B[n + 'ForeArm'], Hn = p.B[n + 'Hand']; if (!A || !F || !Hn || w <= .01) return; if (!p.rg || !p.rg[n]) return ik(A, F, Hn, tgt, polo, w);
      const a0 = A.getWorldPosition(new T.Vector3()), l1 = a0.distanceTo(F.getWorldPosition(new T.Vector3())), l2 = F.getWorldPosition(new T.Vector3()).distanceTo(Hn.getWorldPosition(new T.Vector3()));
      const d0 = tgt.clone().sub(a0), d = cl(d0.length(), .05, (l1 + l2) * .995), dn = d0.normalize(), x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, l1 * l1 - x * x));
      const pl = polo.clone(); pl.addScaledVector(dn, -pl.dot(dn)).normalize(); const codo = a0.clone().addScaledVector(dn, x).addScaledVector(pl, hh), mano = a0.clone().addScaledVector(dn, d);
      brazoR(p, n, codo.clone().sub(a0), mano.clone().sub(codo), pal, w); }
    function preparaOP(R0) { if (!OP) return; const ca = ((R0.fam[0] && R0.fam[0].animations) || []).find(c => c.name === 'anda');
      if (ca && OP.mixer) { const c2 = ca.clone(); c2.tracks = c2.tracks.filter(t => !/Hips\.(position|quaternion)/.test(t.name));   /* v50.8 · sin el giro de la cadera del clip: el esqueleto del golfista tiene otra cadera en reposo y lo dejaba tumbado al andar */ OP.ac.anda = OP.mixer.clipAction(c2); OP.ac.anda.play(); OP.ac.anda.setEffectiveWeight(0); } }
    function planea() { const H = AY.home, dT = a + .4, zT = ZD + (tm.opZ != null ? tm.opZ : .55), pts = [[H.d, H.z]]; if (H.z < -2.7) pts.push([H.d, -2.7]);
      if (tm.puertasSeguras) { if (H.d < a + .35) pts.push([a + .18, -2.05], [a + 1.55, -2.05]); else pts.push([a + 1.55, -2.95]); if (dm < a + 2) pts.push([a + 1.55, -.1], [dT, zT]); else pts.push([a + 1.55, .75], [dT, zT]); }   /* v53.22 · MM-76 · corredor seguro a a+1,55: fuera del barrido de las hojas abiertas Y cerradas en todo momento; el operador ya no atraviesa las puertas como un fantasma (Josep 27-12) · v53.92 · extensión a los demás viajes: si el operador vive al otro lado de la barandilla de a+,35 (MEVI SKY, opDd), entra por el hueco entre el poste de la puerta (z -1,85) y el fin de la barandilla (z -2,25); y en los andenes estrechos (dm < a+2: VOLCÁN, WILD WATERS) el corredor gira en z -,1 directo a T para no rozar la cabeza de la cola en (dm, ,75) */
      else { const q = pts[pts.length - 1]; pts.push([dT, Math.min(zT - .3, q[1] + .5)]); pts.push([dT, zT]); }
      const L = mkLens(pts), tW = L[L.length - 1] / V_OP, uArr = -.45, Q = P(a - .1, 0, ZD), Tp = P(dT, 0, zT);
      return { pts, L, uOp0: uArr - tW, uArr, yawQ: Math.atan2(Q.x - Tp.x, Q.z - Tp.z), T: [dT, zT] }; }
    /* v50.8 · altura del vehículo bajo el camino de Mevi (rayos hacia abajo contra sus mallas): pisa la borda en vez de atravesarla y baja siguiendo su costado */
    function sondea(K, pts, y0) { const h = pts.map(() => 0); try { const rc = new T.Raycaster(), objs = [], mia = new Set(); K.m.piv.traverse(o => mia.add(o)); K.C.updateMatrixWorld(true); E.updateMatrixWorld(true);
        K.C.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isPoints && o.visible && o.geometry && !mia.has(o)) { let q = o, mio = false; while (q) { if (q === G) { mio = true; break; } q = q.parent; } if (!mio) objs.push(o); } });
        const cE = E.getWorldPosition(new T.Vector3()), sph = new T.Sphere(); W.updateMatrixWorld(true);
        W.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isPoints && o.visible && o.geometry && o !== G) { let q = o, mio = false; while (q) { if (q === G) { mio = true; break; } q = q.parent; } if (mio) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sph.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (sph.radius < 60 && sph.center.distanceTo(cE) - sph.radius < 8) objs.push(o); } });
        const dW = new T.Vector3(0, -1, 0).applyQuaternion(E.getWorldQuaternion(new T.Quaternion())), o1 = new T.Vector3(), top = y0 + .6; rc.far = top + .1;
        pts.forEach((q, i) => { o1.copy(P(q[0], top, q[1])); E.localToWorld(o1); rc.set(o1, dW); const hit = rc.intersectObjects(objs, false)[0]; h[i] = hit ? cl(top - hit.distance, 0, y0 + .4) : 0; }); } catch (e) { console.warn('OnRide estación · sonda', e); }
      return h; }
    function trayecto() { const p0 = AY.p0, d0 = s * p0.x, y0 = p0.y, z0 = p0.z, dL = a + .3, N = 48, g = d => Math.exp(-Math.pow((d - .27) / .5, 2)), g0 = g(d0), pts = [];
      for (let i = 0; i <= N; i++) { const d = d0 + (dL - d0) * i / N, bump = .55 * Math.max(0, (g(d) - g0) / (1 - g0)); pts.push([d, z0 + (ZD - z0) * ss(a - 1.6, a - .4, d) + bump, y0 * (1 - ss(.6, 1.0, d))]); }
      if (AY.mando) { const h = sondea(AY.mando, pts, y0), dd = (dL - d0) / N; let y = h.map((v, i) => { let m = 0; for (let j = Math.max(0, i - 1); j <= Math.min(N, i + 4); j++) m = Math.max(m, h[j]); return i < 3 ? Math.max(m, y0 * (1 - i / 6)) : m; });
        for (let i = 1; i <= N; i++) y[i] = Math.max(y[i], y[i - 1] - 3.2 * dd);   /* baja a pasos, no de golpe */
        for (let k = 0; k < 1; k++) y = y.map((v, i) => (y[Math.max(0, i - 1)] + v * 2 + y[Math.min(N, i + 1)]) / 4);
        pts.forEach((q, i) => { q[2] = Math.max(0, y[i]) * (1 - ss(a - .15, a + .25, q[0])); }); }
      const L = mkLens(pts); return { pts, L, tW: L[L.length - 1] / V_MV }; }
    function toma(K) { const piv = K.m.piv; E.updateMatrixWorld(true); piv.updateMatrixWorld(true);
      K.H = {}; piv.traverse(b => { if (b.isBone) K.H[b.name.replace(/^mixamorig:?/, '')] = b; }); K.seat = K.rest.map(r => [r[0], r[0].quaternion.clone(), r[0].position.clone()]);
      E.attach(piv); K.mando = true; AY.mando = K; AY.ges = ''; AY.tg = 0; AY.p0 = piv.position.clone(); K.sv = { p: piv.position.clone(), q: piv.quaternion.clone(), s: piv.scale.clone() }; AY.pm = { raiz: piv };
      const f = new T.Vector3(0, 0, 1).applyQuaternion(piv.quaternion); AY.myaw = Math.atan2(f.x, f.z); AY.mp = trayecto();
      }
    function suelta() { const K = AY.mando; if (K) { K.mando = false; if (K.m.piv.parent === E && K.C.parent) { K.C.add(K.m.piv); if (K.sv) { K.m.piv.position.copy(K.sv.p); K.m.piv.quaternion.copy(K.sv.q); K.m.piv.scale.copy(K.sv.s); } } if (K.seat) K.seat.forEach(r => { r[0].quaternion.copy(r[1]); r[0].position.copy(r[2]); }); } if (HIJO && HIJO.globo) HIJO.globo.libre = false; AY.hg = null; AY.mando = null;   /* v52.3 · el globo vuelve a la mano de Héctor */
      AY.mp = null; AY.cph = null; AY.ges = ''; }
    const gest = (n, dt) => { const K = AY.mando; if (!K) return; if (AY.ges !== n) { K.m.gesto(n); AY.ges = n; AY.tg = 0; } else { AY.tg += dt; if (n === 'andar' && AY.tg >= 1) { K.m.gesto('andar'); AY.tg = 0; } } };
    const OFR = () => P(a - .05, .95, ZD + .15);
    const tiempos = () => { const mp = AY.mp, uL = U_W0 + (mp ? mp.tW : 4), uG0 = uL + .6, uG1 = uG0 + 1.6; return { uL, uG0, uG1 }; };
    /* operador: sitio, rumbo y piernas según u (antes de animar a la gente) */
    function ayudaPre(dt, info) { const u = fase === 'fin' ? tFase : fase === 'llega' ? -info.resta : -99;
      const K = MEVI && MEVI.m.piv.parent && MEVI.C.parent ? MEVI : null; AY.on = !!(OP && HIJO && K && u > -16 && !tm.daGlobo); AY.u = u;
      if (!AY.on) { if (AY.act) { suelta(); AY.act = false; AY.plan = null; AY.libre = false; AY.ver = null; AY.da = false; AY.wk = 0; if (OP && AY.home) { OP.raiz.position.copy(P(AY.home.d, 0, AY.home.z)); OP.raiz.rotation.y = AY.home.yaw; if (OP.ac.anda) OP.ac.anda.setEffectiveWeight(0); } }
        else if (AY.mando) suelta();
        if (OP && !AY.act) AY.home = { d: s * OP.raiz.position.x, z: OP.raiz.position.z, yaw: OP.raiz.rotation.y }; return; }
      AY.act = true; AY.K = K; if (!AY.plan) AY.plan = planea(); const pl = AY.plan, sd = (u - pl.uOp0) * V_OP, q = alo(pl.pts, pl.L, sd), mov = u > pl.uOp0 && sd < pl.L[pl.L.length - 1] - .02, { uL, uG0, uG1 } = tiempos();
      AY.libre = u > uG1 + .3; AY.uL = uL; AY.uG0 = uG0; AY.uG1 = uG1; AY.da = u > uG0 - 1.7 && u < uG0 + 1;   /* Héctor tiende el globo */
      OP.raiz.position.copy(P(q.d, 0, q.z));
      const Tp = P(pl.T[0], 0, pl.T[1]), mv = AY.mando && AY.mp ? OP.raiz.position : null; let yT = mov ? q.hd : (u < pl.uOp0 ? miraCam(q.d, q.z) : pl.yawQ);
      if (!mov && AY.mando) { const mp = K.m.piv.position; if (u > uG0 - .3 && u < uG1 + .6) yT = Math.atan2(mp.x - OP.raiz.position.x, mp.z - OP.raiz.position.z); else if (AY.libre) yT = Math.atan2(-OP.raiz.position.x, -OP.raiz.position.z + .0); }
      OP.raiz.rotation.y = yawA(OP.raiz.rotation.y, yT, 1 - Math.exp(-(mov ? 14 : 7) * dt)); OP.yaw = OP.raiz.rotation.y;
      AY.wk += ((mov ? 1 : 0) - AY.wk) * (1 - Math.exp(-9 * dt)); if (OP.ac.anda) OP.ac.anda.setEffectiveWeight(AY.wk);
      AY.ver = AY.mando && K.H && K.H.Head ? K.H.Head.getWorldPosition(new T.Vector3()) : K.m.piv.getWorldPosition(new T.Vector3()).add(V3.set(0, .6, 0)); }
    /* Mevi (se levanta, anda, baja, recibe el globo y salta), manos del operador y globo (después de animar a la gente) */
    function ayudaPost(dt) { if (!AY.on) return; const u = AY.u, K = AY.K, pl = AY.plan, { uL, uG0, uG1 } = tiempos();
      if (u < U_S) { if (AY.mando) suelta(); } else { if (!AY.mando) toma(K); const mp = AY.mp, piv = K.m.piv, H = K.H, sd = cl((u - U_W0) / mp.tW, 0, 1) * mp.L[mp.L.length - 1], q = alo(mp.pts, mp.L, sd), cam = E.worldToLocal(cam0.clone());
        const Tp = P(pl.T[0], 0, pl.T[1]);
        let yT; if (u < uL) yT = q.hd; else if (u < uG1 - .2) { const hp = HIJO ? E.worldToLocal(HIJO.raiz.getWorldPosition(new T.Vector3())) : Tp; yT = Math.atan2(hp.x - piv.position.x, hp.z - piv.position.z); } else yT = Math.atan2(cam.x - piv.position.x, cam.z - piv.position.z);
        AY.myaw = yawA(AY.myaw, yT, 1 - Math.exp(-(u < uL ? 6 : 8) * dt));
        piv.position.copy(P(q.d, q.y, q.z)); piv.rotation.set(0, AY.myaw, 0); piv.updateMatrixWorld(true);
        gest(u < U_W0 ? 'reposo' : u < uL ? 'andar' : u < uG1 ? 'reposo' : u < uG1 + 2.5 ? 'salta' : 'feliz', dt);
        const kk = ss(U_S, U_S + .8, u); if (kk < 1) K.seat.forEach(r => { const b = r[0]; Q1.copy(r[1]).slerp(b.quaternion, kk); b.quaternion.copy(Q1); b.position.copy(r[2]).lerp(b.position, kk); }); piv.updateMatrixWorld(true);
        const ofr = OFR(), seg = ss(a - .6, a - .1, q.d), cpM = P(q.d + .35, q.y + .8, q.z + .15), cph = E.localToWorld(ofr.clone().lerp(cpM, seg)), wH = ss(a - .85, a - .55, q.d) * (1 - ss(uL + .2, uL + .7, u));
        AY.cph = cph; AY.wH = wH;
        ik(H.LeftArm, H.LeftForeArm, H.LeftHand, cph, cuerpo(AY.pm, .55, -1, .1, V3.clone()), wH);
        const hp = HIJO ? E.worldToLocal(HIJO.raiz.getWorldPosition(new T.Vector3())) : P(pl.T[0], 0, pl.T[1]), dx = hp.x - piv.position.x, dz = hp.z - piv.position.z, dl = Math.hypot(dx, dz) || 1,
          m2 = new T.Vector3(piv.position.x + dx / dl * .4, piv.position.y + .95, piv.position.z + dz / dl * .4), w2 = ss(uG0 - .6, uG0 + .2, u) * (1 - ss(uG1 - .4, uG1, u)); AY.cp2 = E.localToWorld(m2.clone()); AY.w2 = w2;   /* v52.3 · tiende la mano derecha hacia el globo que le llega de Héctor */
        ik(H.RightArm, H.RightForeArm, H.RightHand, AY.cp2, cuerpo(AY.pm, -.55, -1, .1, V3.clone()), w2); }
      const B = OP.B, wR = ss(pl.uArr - .35, pl.uArr + .25, u) * (1 - ss(uL + .2, uL + .7, u));
      OP.raiz.updateMatrixWorld(true);
      ikO(OP, 'Right', AY.cph || E.localToWorld(OFR()), cuerpo(OP, -.55, -1, .1, V3.clone()), cuerpo(OP, 1, .25, .15, new T.Vector3()), wR);
      globoHector(u, dt); }
    const M = {
      G, E,
      coloca(seat) { G.matrix.copy(seat); G.matrix.decompose(G.position, G.quaternion, G.scale); G.matrixAutoUpdate = true; E.position.set(-tm.ox, tm.suelo, 0); G.visible = true; iniciado = true; colocado = false; },
      fase(f) { if (f !== fase) { fPrev = fase; fase = f; tFase = 0; entra = true; } },
      get fas() { return fase; }, get listo() { return listo; }, get finSec() { return fase === 'fin' && (AY.act ? AY.u > AY.uG1 + 4.5 : tFase > 4); },
      pausa(p) { estado.pausa = p; if (SN) SN.pausa(p); },
      /* k: segundo de la pre-estación (0…PRE) o del viaje; cerca: si el viajero está a la vista */
      avanza(dt, info) { if (!iniciado || estado.fin) return; const cerca = info.cerca; G.visible = cerca; tG += dt; tFase += estado.pausa ? 0 : dt; if (fase === 'pre') tFase = info.k;
        if (SN) SN.rumor(cerca && !estado.pausa ? (fase === 'fin' || fase === 'llega' ? .2 : .13) : 0);
        if (!cerca) return; const ent = entra; entra = false; if (listo && !colocado) huecos();
        G.updateMatrixWorld(true); mInv.copy(E.matrixWorld);
        /* puntos en el mundo: la cámara (el viajero) es el origen de la escena */
        cam0.set(0, 0, 0); semW.copy(P(PL.semaforo[0], 2.2, PL.semaforo[1])).applyMatrix4(mInv); conW.copy(P(PL.consola[0], .9, PL.consola[1])).applyMatrix4(mInv); viaW.copy(P(0, .8, -12)).applyMatrix4(mInv);
        const inf = { resta: info.resta, cam: cam0, sem: semW, consola: conW, via: viaW, vecino: p => { const i = GENTE.indexOf(p), q = GENTE[(i + 1) % GENTE.length]; return q && q !== OP ? q.raiz.getWorldPosition(new T.Vector3()).add(V3.set(0, 1.25, 0)) : cam0; } };
        const dtA = estado.pausa ? 0 : dt;
        /* semáforo y panel */
        if (fase === 'pre') { const k = info.k, quedan = Math.ceil(PRE - k);
          const h = k < T0 ? -1 : k < T0 + CTA[1] ? 0 : k < T0 + CTA[2] ? 1 : 2;   /* golpe 3 · 2 · 1 */
          if (h < 0) { ponLuz(-1); pintaPanel(tx.prox, quedan > 0 ? String(quedan) : '', '#ffd23f'); pintaPant('ONRIDE LAB', k < 3.6 ? 'OK' : '» ' + quedan, '#39ff8a'); }
          else { ponLuz(h < 2 ? 0 : 1); pintaPanel(h < 2 ? tx.prep : tx.listos, String(3 - h), h < 2 ? '#ff4a3a' : '#ffb21a'); pintaPant('ONRIDE LAB', String(3 - h), h < 2 ? '#ff4a3a' : '#ffb21a'); }
          if (h !== ultCuenta) { if (h < 0) fxSal = false; else if (h === 0) { fxSal = SN ? SN.salida() : false; } if (h >= 0 && SN && !fxSal) SN.pita(h < 2 ? 0 : 1); ultCuenta = h; }
          /* v52.37 · sin «ding dong» de timbre (Josep 13-12) */
          ponPuertas(false, dtA); ponSalida(false, dtA); }
        else if (fase === 'sale') { if (ent && SN) { if (!fxSal) SN.pita(2); fxSal = false; SN.aplauso(.45, 2.2); } ponLuz(tFase < 2.5 ? 2 : tFase < 5 && Math.floor(tFase * 3) % 2 ? 2 : -1); pintaPanel(tFase < 4 ? tx.ya : tx.viaje, '', tFase < 4 ? '#3aff6a' : '#ffd23f'); pintaPant('ONRIDE LAB', '• • •', '#39ff8a');
          if (ent) { conf.lanza(P(PL.semaforo[0] + .3, 3.1, PL.semaforo[1]), 90, 2.4); conf.lanza(P(a + 1, 1.6, 0), 60, 1.8); }
          ponPuertas(false, dtA); ponSalida(false, dtA); }
        else if (fase === 'llega') { if (ent && SN) SN.llegada(); ponLuz(-1); pintaPanel(tx.llega, '', '#ffd23f'); pintaPant('ONRIDE LAB', '» 0', '#ffd23f'); if (tFase > 3 && tFase - dtA <= 3 && SN) SN.aplauso(.55); ponPuertas(info.resta < 2.4, dtA); ponSalida(info.resta < 2.4, dtA); }
        else if (fase === 'fin') { ponLuz(-1); pintaPanel(tx.llega, '', '#ffd23f'); if (ent) { conf.lanza(P(a + 1.2, 2.4, -1), 120, 2.2); conf.lanza(P(a + 1.2, 2.4, 2), 80, 2); if (SN) { SN.neum(true); SN.aplauso(.4, 4); } } ponPuertas(true, dtA); ponSalida(true, dtA); }   /* v50.8 · abiertas desde antes de parar y sin volver a cerrarse */
        else { ponLuz(-1); ponPuertas(false, dtA); ponSalida(false, dtA); }
        /* torniquete: gira un tercio de vez en cuando */
        aspas.rotation.x += dtA * (Math.sin(tG * .7) > .93 ? 4 : 0); if (Math.sin(tG * .7) > .93 && Math.sin((tG - dt) * .7) <= .93 && false) SN.clic();   /* v52.37 · sin «tiqui» del torniquete (Josep 13-12): el giro de las aspas sigue, sin sonido */
        lzEnt.material.color.copy(K(fase === 'pre' || fase === 'sale' ? 0x33ff66 : 0xff3322));
        /* estilo: antorchas, campana, banderín */
        if (fuegos) fuegos.forEach((f, i) => { const g = fase === 'sale' && tFase < 2 ? 2.2 : 1; f.scale.setScalar((.45 + .08 * Math.sin(tG * 13 + i * 2) + .05 * Math.sin(tG * 23 + i)) * g); });
        if (campana) campana.rotation.z = (fase === 'sale' && tFase < 2.5 ? Math.sin(tFase * 16) * .5 * (1 - tFase / 2.5) : 0);
        if (banderin) banderin.rotation.y = Math.sin(tG * 3) * .25;
        if (holo) { holo.rotation.y = tG * 1.6; holo.rotation.x = Math.sin(tG * .9) * .4; }
        if (globos) { globos.position.y = Math.sin(tG * 1.3) * .05; globos.rotation.z = Math.sin(tG * .8) * .04; }
        band.avanza(tG); conf.avanza(dtA, tG);
        ledMats.forEach((m, i) => { m.color.setScalar(.93 + .07 * Math.sin(tG * 3.1 + i * 1.7) + (Math.sin(tG * 41 + i) > .985 ? -.12 : 0)); });   /* v50.6 · el brillo de los paneles LED respira y parpadea leve */
        for (let i = flashes.length - 1; i >= 0; i--) { const f = flashes[i]; f.t += dt; const k = f.t < .06 ? f.t / .06 : Math.max(0, 1 - (f.t - .06) / .25); f.f.scale.setScalar(.05 + k * .9); f.f.material.opacity = k; if (f.t > .35) { E.remove(f.f); f.f.material.dispose(); flashes.splice(i, 1); } }
        /* gente */
        ayudaPre(dtA, info);
        GENTE.forEach(p => { if (!p) return; p.t += dtA; p.tEst += dtA; p.rest.forEach(r => r[0].quaternion.copy(r[1])); if (p.hip) p.B.Hips.position.copy(p.hip);
          if (p.mixer) { const m = p.ac.mira; if (m) { const va = p.vuelta && p.vuelta > 0; if (va) { m.paused = false; p.vuelta -= dtA; if (p.vuelta <= 0) { m.paused = true; m.time = 0; } } } p.mixer.update(dtA); }
          if (p.esEnc && (p.calib = (p.calib || 0) + 1) < 6 && p.calib > 1) { p.raiz.updateMatrixWorld(true); plantaPies(p); }   /* v53.5 · P7 · el encargado se planta con la pose real (mixer incluido) */
          p.raiz.updateMatrixWorld(true); coreo(p, dtA, tG, inf); brazos(p, dtA); mira(p, p.ver, p.vk);
          if (p.B.Spine1 && !(p.vuelta > 0)) { gira(p.B.Spine1, cuerpo(p, 1, 0, 0, V2), .025 * Math.sin(p.t * 2.1 + p.seed)); gira(p.B.Spine, cuerpo(p, 0, 0, 1, V2), .035 * Math.sin(p.t * .55 + p.seed)); }
          if (p.globo) { const gl = p.globo, h = p.B.LeftHand.getWorldPosition(V1); const loc = p.raiz.worldToLocal(h.clone()); gl.h.copy(loc); gl.f.set(loc.x + Math.sin(p.t * 1.3) * .06, loc.y + 1.2 + Math.sin(p.t * 1.9) * .03,   /* por encima de las cabezas: desde un asiento bajo tapaba la cara de la familia */ loc.z + Math.cos(p.t * 1.1) * .05);
            if (!gl.libre) { gl.g.position.copy(gl.f);   /* v52.3 · libre: lo lleva la llegada (de su mano a la de Mevi) */
              const pa2 = gl.hilo.geometry.attributes.position; pa2.setXYZ(0, loc.x, loc.y, loc.z); pa2.setXYZ(1, gl.g.position.x, gl.g.position.y - .2, gl.g.position.z); pa2.needsUpdate = true; } }
          if (p.movil) { p.movil.visible = (p.w.foto || 0) > .3; if ((p.w.foto || 0) > .8 && Math.random() < dtA * (fase === 'sale' && tFase < 2 ? 5 : .5)) flash(E.worldToLocal(p.movil.getWorldPosition(new T.Vector3()))); } });
        ayudaPost(dtA); recortaGente(); if (GAFQ && !fqHecho && (colocado || tG > 2)) hazFQ();   /* gafas (parte b): si la gente tarda en cargar, la estación se funde igual a los 2 s a la vista; lo que se coloque luego sale solo de la fundida */ if (FQ) FQ.guarda();
      },
      quita() { estado.fin = true; try { suelta(); } catch (e) {} try { if (FQ) FQ.deshaz(); if (GQ) GQ.deshaz(); GORQ.forEach(q => q && q.deshaz()); if (LQ) LQ.deshaz(); } catch (e) {} if (SN) SN.para(); ['pointerdown', 'keydown', 'touchend'].forEach(e => removeEventListener(e, despierta, { capture: true })); W.remove(G); geos.forEach(g => { try { g.dispose(); } catch (e) {} }); mats.forEach(m => { try { m.dispose(); } catch (e) {} }); texs.forEach(t => { try { t.dispose(); } catch (e) {} }); }
    };
    return M;
  }

  /* ---------- envoltura de ORMUNDOS.monta: pre-estación y control nuevo ---------- */
  function envuelve(id, M, S, op, nuevos) {
    const T = THREE, tm = TEMA[id], ic = M.ctrl, espera = (ORMUNDOS[id] && ORMUNDOS[id].CFG && ORMUNDOS[id].CFG.espera != null) ? +ORMUNDOS[id].CFG.espera : (tm.espera || 0);
    let W = nuevos.find(o => o.matrixAutoUpdate === false) || null, EST = null, k = 0, pre = true, pausa = false, yaw = 0, fin = false, err = false, pegado = false;
    const ctrl = new EventTarget();
    let soltar = false; setTimeout(() => { soltar = true; }, 14000);   /* reserva: nunca se retiene la carga más de 14 s */
    /* v50.9 · 'ended' espera a que acabe la secuencia de llegada (Mevi baja, el operador le da el globo): el botón «otra vez» y el crédito la tapaban a los 0,3 s */
    let retiene = false, tRet = 0, tmRet = 0;   /* v52.0 · tmRet: temporizador de reserva por si el anfitrión deja de llamar a avanza tras el 'ended' nativo */
    ['error', 'canplay', 'playing', 'play', 'pause', 'timeupdate'].forEach(ev => ic.addEventListener(ev, () => ctrl.dispatchEvent(new Event(ev))));
    ic.addEventListener('ended', () => { if (EST && !err && !pre) { retiene = true; tRet = 0; clearTimeout(tmRet); tmRet = setTimeout(() => { if (retiene && !fin) { retiene = false; ctrl.dispatchEvent(new Event('ended')); } }, 26500); } else ctrl.dispatchEvent(new Event('ended')); });
    const relevo = () => { pre = false; if (EST) EST.fase('sale'); if (!pausa && ic.paused) ic.play(); };
    Object.defineProperties(ctrl, {
      paused: { get: () => pre ? pausa : ic.paused }, ended: { get: () => !pre && ic.ended && !retiene }, duration: { get: () => ic.duration }, readyState: { get: () => { const r = ic.readyState; return r >= 4 && pre && !err && !fin && !soltar && (!EST || !EST.listo) ? 3 : r; } },   /* v53.19 · P8 · la cubierta de carga del anfitrión no se quita hasta que la estación (y el operador) existen: CYBERTRIP declara readyState 4 al instante y se veía una estación vacía los primeros segundos */
      currentTime: { get: () => pre ? 0 : ic.currentTime, set: v => { retiene = false; clearTimeout(tmRet); if (v <= .05) { pre = !err; k = 0; ic.currentTime = 0; if (pre) { ic.pause(); if (EST) EST.fase('pre'); } } else { const eraPre = pre; pre = false; ic.currentTime = v; if (EST) EST.fase('fuera'); if (eraPre && !pausa && ic.paused) ic.play(); } } }   /* v47 · saltar fuera de la pre-estación deja el viaje andando (antes se quedaba en pausa) */
    });
    ctrl.play = () => { pausa = false; if (EST) EST.pausa(false); if (!pre || k >= PRE - espera) return ic.play(); return Promise.resolve(); };
    ctrl.pause = () => { pausa = true; if (EST) EST.pausa(true); ic.pause(); };
    try { ic.pause(); } catch (e) {}
    const seat = new T.Matrix4(), mi = new T.Matrix4(), ry = new T.Matrix4(), pS = new T.Vector3(), pE = new T.Vector3();
    const O = Object.create(M);
    O.ctrl = ctrl;
    O.recentra = a => { yaw = a; return M.recentra(a); };
    O.avanza = function (dt, B) { if (fin) return;
      /* durante la pre-estación el viaje se queda en t = 0 (su reloj y su sonido parados) hasta los últimos «espera» segundos */
      if (pre && !err) { const vivo = ic.readyState >= 4 && (!EST || EST.listo);
        if (vivo && !pausa) k += dt;
        if (k < PRE - espera) { if (!ic.paused) ic.pause(); if (ic.currentTime > .01) ic.currentTime = 0; } else if (!pausa && ic.paused) ic.play();
        if (k >= PRE) relevo(); }
      const r = M.avanza(dt, B);
      if (!W) W = S.children.find(o => o.matrixAutoUpdate === false && o.isGroup) || null;
      try {
        if (!EST && W && !err) { EST = monta(id, S, W, tm, op); if (!pre) EST.fase('fuera'); }
        if (EST && !pegado && ic.readyState >= 4 && (ic.currentTime || 0) < .05) { /* el asiento en t = 0, en coordenadas del mundo: inversa de W por el giro de centrado */
          mi.copy(W.matrix).invert(); ry.makeRotationY(yaw); seat.copy(mi).multiply(ry);
          if (tm.suelo == null) tm.suelo = sueloAuto(S, W, tm) ?? -1.25;
          EST.coloca(seat); pegado = true; }
        if (EST && pegado) { mi.copy(W.matrix).invert(); pS.setFromMatrixPosition(mi); pE.setFromMatrixPosition(EST.G.matrix); const dist = pS.distanceTo(pE);
          const t = ic.currentTime || 0, du = ic.duration || 1, resta = du - t;
          if (!pre) { const f = ic.ended || resta < .05 ? 'fin' : resta < 16 ? 'llega' : t < espera + 14 ? 'sale' : 'fuera'; if (f !== EST.fas && !(f === 'sale' && EST.fas !== 'pre' && EST.fas !== 'sale')) EST.fase(f); }
          EST.avanza(dt, { k, cerca: dist < 110 || pre, resta });
          if (retiene) { tRet += dt; if (EST.finSec || tRet > 26) { retiene = false; ctrl.dispatchEvent(new Event('ended')); } } }
        else if (retiene) { retiene = false; ctrl.dispatchEvent(new Event('ended')); }
      } catch (e) { console.warn('OnRide estación', e); err = true; pre = false; try { if (EST) EST.quita(); } catch (e2) {} EST = null; if (!pausa && ic.paused) ic.play(); }
      return r; };
    O.quita = function () { fin = true; clearTimeout(tmRet); MEVI = null; try { if (EST) EST.quita(); } catch (e) {} return M.quita.apply(M, arguments); };
    return O;
  }
  /* altura del andén cuando el viaje no la da: rayo hacia abajo a xMin+1 m del eje */
  function sueloAuto(S, W, tm) { const T = THREE, rc = new T.Raycaster(), objs = []; W.updateMatrixWorld(true); W.traverse(o => { if ((o.isMesh || o.isInstancedMesh) && o.visible && !o.isSkinnedMesh) objs.push(o); });
    const hs = []; [-1, 1, 3].forEach(z => { rc.set(new T.Vector3(tm.lado * (tm.xMin + 1) - tm.ox, .3, z), new T.Vector3(0, -1, 0)); rc.far = 4; const h = rc.intersectObjects(objs, false)[0]; if (h) hs.push(.3 - h.distance); });
    hs.sort((x, y) => x - y); return hs.length ? hs[hs.length >> 1] : null; }

  /* música: el pitido de salida de 8 bits y el aplauso de llegada ya los pone la estación (con el estilo de cada viaje) */
  if (window.ORMUSICA) ORMUSICA.filtro = (id, cfg) => { if (!TEMA[id] || !cfg || !Array.isArray(cfg.fx)) return cfg; cfg.fx = cfg.fx.filter(f => !/fx-(salida|llegada)\./.test(f.f || '')); return cfg; };

  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => { op = op || {}; MEVI = null; const antes = new Set(S.children); const M = montaAntes(id, S, op);
    if (!M || !TEMA[id] || op.sinEstacion || !M.ctrl) return M;
    try { return envuelve(id, M, S, op, S.children.filter(o => !antes.has(o))); } catch (e) { console.warn('OnRide estación', e); return M; } };
  /* v50.7 · captura de la Mevi sentada de cada viaje: ORMUNDOS.sientaMevi sigue igual, pero guarda su reposo y deja que la estación la tome al parar (K.mando) */
  if (ORMUNDOS.sientaMevi) { const sm0 = ORMUNDOS.sientaMevi;
    ORMUNDOS.sientaMevi = function (T, C, m, o) { const rest = []; try { m.piv.traverse(b => { if (b.isBone) rest.push([b, b.quaternion.clone(), b.position.clone()]); }); } catch (e) {}
      const r = sm0.apply(this, arguments);
      if (r && r.ok && typeof r.posa === 'function') { const K = { C, m, r, rest, mando: false, H: null, seat: null }, p0 = r.posa; r.posa = dt => { if (!K.mando) p0(dt); }; MEVI = K; }
      return r; }; }
  ORMUNDOS.estacion = { TEMA, PRE, VER, GALIBO, PL: null };
})();
