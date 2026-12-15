/* MSGAME · DUSTY RUN · el motor del juego: dibujo, cámara, mandos, sonido, partículas, marcadores y flujo (GPL-3.0 · mediaservi.com) */
(function () {
  "use strict";
  const T = THREE,
    J = DR_JUEGO,
    PS = DR_PISTA,
    U = PS.u,
    cl = U.cl,
    mix = U.mix,
    sm = U.sm,
    $ = (id) => document.getElementById(id);
  const logErr = (donde, e) => console.warn("DUSTY RUN · " + donde, e);
  const Q = new URLSearchParams(location.search),
    EMB = Q.get("emb") === "1",
    LITE = Q.get("cal") === "0",
    VER = encodeURIComponent(Q.get("v") || "0");
  const manda = (m) => {
    if (EMB)
      try {
        parent.postMessage(m, location.origin);
      } catch (e) { logErr("catch", e); }
  };
  const cvTex = (w, h, fn) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const q = c.getContext("2d");
    fn(q, w, h);
    const t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = 4;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  };

  /* ---------- textos ---------- */
  const TX = {
    es: {
      jugar: "EMPEZAR RALLY",
      etapa: "ETAPA",
      rally: "RALLY · 4 ETAPAS",
      tiempo: "TIEMPO",
      km: "km/h",
      turbo: "TURBO",
      retos: "RETOS",
      ya: "¡YA!",
      puerta: "¡PUERTA!",
      segs: "s",
      salto: "¡SALTO!",
      derrape: "DERRAPE",
      choque: "¡CHOQUE!",
      vaca: "¡UNA VACA!",
      rayo: "¡TURBO!",
      billete: "¡BILLETE!",
      copa: "¡COPA!",
      cinta: "¡TURBO!",
      fin: "¡META!",
      agotado: "¡TIEMPO AGOTADO!",
      otra: "Otra vez",
      sig: "SIGUIENTE ETAPA",
      salir: "Salir",
      pausa: "PAUSA",
      cont: "Seguir",
      total: "TOTAL",
      pts: "puntos",
      estrellas: "RETOS",
      tiempoF: "Tiempo",
      mejor: "Récord",
      t_tiempo: "Termina en menos de {v} s",
      t_derrape: "Suma {v} puntos de derrape",
      t_saltos: "Salta {v} rampas",
      t_sinchoque: "Como mucho {v} choques",
      t_billetes: "Recoge {v} billetes",
      t_vacas: "No choques con las vacas",
      gTit: "GARAJE",
      gMotor: "MOTOR",
      gNeum: "NEUMÁTICOS",
      gNitro: "NITRO",
      gMotorD: "Más aceleración y velocidad punta",
      gNeumD: "Más agarre en las curvas",
      gNitroD: "El turbo dura más",
      gVolver: "VOLVER",
      gBanco: "Billetes",
      gMejora: "Mejorar",
      gMax: "MÁX",
      gFalta: "Te faltan {v} billetes",
      t_racha: "Cruza {v} puertas seguidas",
      foto: "Foto del podio",
      t_turbos: "Usa el turbo {v} veces",
      freno: "FRENO",
      pos: "POS",
      skinT: "COCHE",
      skins: ["NARANJA", "AZUL", "VERDE", "ROJO"],
      rPos: "Posición",
      errCarga: "No se pudo cargar la etapa. Inténtalo de nuevo.",
      rBono: "Bonus de tiempo",
      rBill: "Billetes",
      rPuer: "Puertas",
      rChoq: "Choques",
      rDer: "Derrape",
      rCopa: "Copa",
      rRetos: "Retos",
      repetir: "REPETIR ETAPA",
      volver: "MENÚ",
      terminar: "TERMINAR RALLY",
      intentos: "Intentos",
      lock: "Necesitas {v} ★",
      faltan: "te faltan {v}",
      mejorR: "Mejor rally",
      ayuda1: "Dirige con ← →, el dedo o el mando. El acelerador es automático.",
      ayuda2: "Turbo: toca o pulsa espacio · Freno: ↓ · Derrape: Mayús",
      c1: "Cruza las PUERTAS para ganar tiempo",
      c2: "Rayos ⚡ y cintas amarillas dan turbo",
      c3: "Derrapa y salta rampas para sumar",
      gana: "Mejor etapa",
      cargando: "Preparando la etapa…",
      total2: "RESULTADO FINAL",
      rec: "Nuevo récord",
      bono: "bonus",
    },
    en: {
      jugar: "START RALLY",
      etapa: "STAGE",
      rally: "RALLY · 4 STAGES",
      tiempo: "TIME",
      km: "km/h",
      turbo: "NITRO",
      retos: "GOALS",
      ya: "GO!",
      puerta: "GATE!",
      segs: "s",
      salto: "JUMP!",
      derrape: "DRIFT",
      choque: "CRASH!",
      vaca: "A COW!",
      rayo: "NITRO!",
      billete: "CASH!",
      copa: "TROPHY!",
      cinta: "BOOST!",
      fin: "FINISH!",
      agotado: "TIME UP!",
      otra: "Again",
      sig: "NEXT STAGE",
      salir: "Exit",
      pausa: "PAUSED",
      cont: "Resume",
      total: "TOTAL",
      pts: "points",
      estrellas: "GOALS",
      tiempoF: "Time",
      mejor: "Best",
      t_tiempo: "Finish in under {v} s",
      t_derrape: "Score {v} drift points",
      t_saltos: "Jump {v} ramps",
      t_sinchoque: "At most {v} crashes",
      t_billetes: "Collect {v} bills",
      t_vacas: "Do not hit the cows",
      gTit: "GARAGE",
      gMotor: "ENGINE",
      gNeum: "TYRES",
      gNitro: "NITRO",
      gMotorD: "More acceleration and top speed",
      gNeumD: "More grip in the corners",
      gNitroD: "Nitro lasts longer",
      gVolver: "BACK",
      gBanco: "Bills",
      gMejora: "Upgrade",
      gMax: "MAX",
      gFalta: "You need {v} more bills",
      t_racha: "Clear {v} gates in a row",
      foto: "Podium photo",
      t_turbos: "Use nitro {v} times",
      freno: "BRAKE",
      pos: "POS",
      skinT: "CAR",
      skins: ["ORANGE", "BLUE", "GREEN", "RED"],
      rPos: "Position",
      errCarga: "The stage could not load. Please try again.",
      rBono: "Time bonus",
      rBill: "Cash",
      rPuer: "Gates",
      rChoq: "Crashes",
      rDer: "Drift",
      rCopa: "Cup",
      rRetos: "Challenges",
      repetir: "RETRY STAGE",
      volver: "MENU",
      terminar: "END RALLY",
      intentos: "Retries",
      lock: "Need {v} ★",
      faltan: "{v} to go",
      mejorR: "Best rally",
      ayuda1: "Steer with ← →, your finger or the pad. Throttle is automatic.",
      ayuda2: "Nitro: tap or press space · Brake: ↓ · Drift: Shift",
      c1: "Cross the GATES to gain time",
      c2: "Bolts ⚡ and yellow strips give nitro",
      c3: "Drift and jump ramps to score",
      gana: "Best stage",
      cargando: "Getting the stage ready…",
      total2: "FINAL RESULT",
      rec: "New record",
      bono: "bonus",
    },
    ca: {
      jugar: "COMENÇAR RALLY",
      etapa: "ETAPA",
      rally: "RALLY · 4 ETAPES",
      tiempo: "TEMPS",
      km: "km/h",
      turbo: "TURBO",
      retos: "REPTES",
      ya: "JA!",
      puerta: "PORTA!",
      segs: "s",
      salto: "SALT!",
      derrape: "DERRAPATGE",
      choque: "XOC!",
      vaca: "UNA VACA!",
      rayo: "TURBO!",
      billete: "BITLLET!",
      copa: "COPA!",
      cinta: "TURBO!",
      fin: "META!",
      agotado: "TEMPS ESGOTAT!",
      otra: "Una altra",
      sig: "SEGÜENT ETAPA",
      salir: "Sortir",
      pausa: "PAUSA",
      cont: "Continuar",
      total: "TOTAL",
      pts: "punts",
      estrellas: "REPTES",
      tiempoF: "Temps",
      mejor: "Rècord",
      t_tiempo: "Acaba en menys de {v} s",
      t_derrape: "Suma {v} punts de derrapatge",
      t_saltos: "Salta {v} rampes",
      t_sinchoque: "Com a molt {v} xocs",
      t_billetes: "Recull {v} bitllets",
      t_vacas: "No xoquis amb les vaques",
      gTit: "GARATGE",
      gMotor: "MOTOR",
      gNeum: "PNEUMÀTICS",
      gNitro: "NITRO",
      gMotorD: "Més acceleració i velocitat punta",
      gNeumD: "Més adherència a les corbes",
      gNitroD: "El turbo dura més",
      gVolver: "TORNAR",
      gBanco: "Bitllets",
      gMejora: "Millorar",
      gMax: "MÀX",
      gFalta: "Et falten {v} bitllets",
      t_racha: "Creua {v} portes seguides",
      foto: "Foto del podi",
      t_turbos: "Fes servir el turbo {v} cops",
      freno: "FRE",
      pos: "POS",
      skinT: "COTXE",
      skins: ["TARONJA", "BLAU", "VERD", "VERMELL"],
      rPos: "Posició",
      errCarga: "No s'ha pogut carregar l'etapa. Torna-ho a provar.",
      rBono: "Bonus de temps",
      rBill: "Bitllets",
      rPuer: "Portes",
      rChoq: "Xocs",
      rDer: "Derrapatge",
      rCopa: "Copa",
      rRetos: "Reptes",
      repetir: "REPETEIX ETAPA",
      volver: "MENÚ",
      terminar: "ACABA EL RALLY",
      intentos: "Intents",
      lock: "Necessites {v} ★",
      faltan: "et falten {v}",
      mejorR: "Millor rally",
      ayuda1: "Dirigeix amb ← →, el dit o el comandament. L'accelerador és automàtic.",
      ayuda2: "Turbo: toca o prem espai · Fre: ↓ · Derrapatge: Majús",
      c1: "Creua les PORTES per guanyar temps",
      c2: "Els llamps ⚡ i les cintes grogues donen turbo",
      c3: "Derrapa i salta rampes per sumar",
      gana: "Millor etapa",
      cargando: "Preparant l'etapa…",
      total2: "RESULTAT FINAL",
      rec: "Nou rècord",
      bono: "bonus",
    },
  };
  const JI = MSIDIOMA.juego({
    repinta: () => repintaIdioma(),
    cambia: () => {
      LG = JI.LG;
      repintaIdioma();
    },
  });
  let LG = JI.LG;
  JI.pide(Object.values(TX[LG] || {}).filter((v) => !/\{/.test(v)));
  const Tt = (k, o) => {
    let s = (TX[LG] && TX[LG][k]) || TX.es[k] || k;
    if (o) for (const p in o) s = s.replace("{" + p + "}", o[p]);
    return String(JI.U(s)).replace(/[<>]/g, "");
  };
  document.documentElement.lang = JI.UL;
  const ord = (n) =>
    LG === "en" ? n + (["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0]) : LG === "ca" ? n + (n === 1 ? "r" : n === 2 ? "n" : n === 3 ? "r" : "t") : n + "º";
  const nomE = (e) => e.nom[LG] || e.nom.es,
    subE = (e) => e.sub[LG] || e.sub.es;
  function repintaIdioma() {
    document.querySelectorAll("[data-t]").forEach((e) => {
      e.textContent = Tt(e.dataset.t);
    });
    document.querySelectorAll("[data-al]").forEach((e) => e.setAttribute("aria-label", Tt(e.dataset.al)));
    try {
      if (S.fase === "menu") menu();
      retosHUD();
    } catch (e) { logErr("catch", e); }
  }

  /* ---------- estado general ---------- */
  const TACTIL = !!(window.matchMedia && matchMedia("(pointer:coarse)").matches),
    DPRMAX = TACTIL ? 1.25 : 1.75;
  const RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const SKINS = [
    { c: [188, 78, 28], un: 0 },
    { c: [34, 96, 196], un: 3 },
    { c: [40, 130, 74], un: 6 },
    { c: [186, 36, 40], un: 9 },
  ];
  let rivales = [];
  const S = {
    fase: "carga",
    ei: 0,
    modo: "rally",
    total: 0,
    resultados: [],
    pausa: false,
    jug: { n: "JUGADOR 1", c: "#ffd23f" },
    rec: {},
  };
  try {
    const crudo = JSON.parse(localStorage.getItem("MSGAME_DUSTYRUN") || "{}");
    S.rec = {};
    for (const k of ["bosque", "pueblo", "granja", "montana", "rally"]) {
      const r = crudo && crudo[k];
      if (r && typeof r === "object")
        S.rec[k] = {
          est: Math.min(3, Math.max(0, +r.est | 0)),
          pts: Math.min(1e6, Math.max(0, Math.round(+r.pts) || 0)),
          p: Math.round(+r.p) || 0,
          t: Number.isFinite(+r.t) ? +r.t : 0,
        };
    }
  } catch (e) {
    S.rec = {};
  }
  let fovBase = 62,
    R = null,
    esc = null,
    cam = null,
    W = null,
    OB = null,
    coche = null,
    P = null,
    def = null,
    O = null,
    c = null,
    ev = [],
    CO = null,
    ENV = null,
    tReloj = 0;
  const cv = $("cv");

  /* ---------- renderizador ---------- */
  function iniciaRender() {
    R = new T.WebGLRenderer({ canvas: cv, antialias: !LITE, powerPreference: "high-performance" });
    R.outputEncoding = T.sRGBEncoding;
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = !LITE;
    R.shadowMap.type = T.PCFSoftShadowMap;
    S.dpr = Math.min(LITE ? 1 : DPRMAX, devicePixelRatio || 1);
    tam();
    addEventListener("resize", tam);
  }
  function tam() {
    const w = innerWidth,
      h = innerHeight;
    R.setPixelRatio(S.dpr);
    R.setSize(w, h, false);
    if (cam) {
      cam.aspect = w / h;
      fovBase =
        cam.aspect >= 1.7
          ? 62
          : Math.min(96, (2 * Math.atan(Math.tan((43.4 * Math.PI) / 180) / cam.aspect) * 180) / Math.PI);
      cam.updateProjectionMatrix();
    }
  }
  function entorno(r) {
    const es = new T.Scene(),
      geo = new T.SphereGeometry(50, 32, 16),
      mat = new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        vertexShader:
          "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
        fragmentShader:
          "varying vec3 vP; void main(){ float y = vP.y; vec3 c = mix(vec3(1., .66, .38), vec3(.3, .4, .72), smoothstep(0., .6, y)); c = mix(c, vec3(.2, .15, .1), smoothstep(0., -.3, y)); float s = pow(max(0., dot(vP, normalize(vec3(-.4, .25, .85)))), 20.); c += vec3(3.5, 2.4, 1.3) * s; gl_FragColor = vec4(c, 1.); }",
      });
    es.add(new T.Mesh(geo, mat));
    const pm = new T.PMREMGenerator(r);
    const t = pm.fromScene(es, 0.02).texture;
    pm.dispose();
    return t;
  }

  /* ---------- partículas (polvo, barro, chispas, llamas, nieve) ---------- */
  function Particulas(cap) {
    const pos = new Float32Array(cap * 3),
      tam = new Float32Array(cap),
      al = new Float32Array(cap),
      co = new Float32Array(cap * 3),
      g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setAttribute("tam", new T.BufferAttribute(tam, 1));
    g.setAttribute("al", new T.BufferAttribute(al, 1));
    g.setAttribute("co", new T.BufferAttribute(co, 3));
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { px: { value: 1 } },
      vertexShader:
        "attribute float tam; attribute float al; attribute vec3 co; varying float vA; varying vec3 vC; uniform float px; void main(){ vA = al; vC = co; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = tam * px * 300. / -mv.z; gl_Position = projectionMatrix * mv; }",
      fragmentShader:
        "varying float vA; varying vec3 vC; void main(){ vec2 p = gl_PointCoord - .5; float d = length(p) * 2.; float a = smoothstep(1., .2, d) * vA; if (a < .01) discard; gl_FragColor = vec4(vC, a); }",
    });
    const pts = new T.Points(g, m);
    pts.frustumCulled = false;
    const L = [];
    for (let i = 0; i < cap; i++) L.push({ v: 0 });
    let n = 0;
    return {
      pts,
      m,
      emite(x, y, z, vx, vy, vz, r, g2, b, t0, t1, vida, a0, grav) {
        const p = L[n];
        n = (n + 1) % cap;
        p.x = x;
        p.y = y;
        p.z = z;
        p.vx = vx;
        p.vy = vy;
        p.vz = vz;
        p.c = [r, g2, b];
        p.t0 = t0;
        p.t1 = t1;
        p.vida = vida;
        p.t = 0;
        p.a0 = a0;
        p.g = grav || 0;
        p.v = 1;
      },
      actualiza(dt) {
        for (let i = 0; i < cap; i++) {
          const p = L[i];
          if (!p.v) {
            al[i] = 0;
            continue;
          }
          p.t += dt;
          if (p.t >= p.vida) {
            p.v = 0;
            al[i] = 0;
            continue;
          }
          const k = p.t / p.vida;
          p.vy -= p.g * dt;
          p.vx *= 1 - dt * 0.9;
          p.vz *= 1 - dt * 0.9;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          pos[i * 3] = p.x;
          pos[i * 3 + 1] = p.y;
          pos[i * 3 + 2] = p.z;
          tam[i] = mix(p.t0, p.t1, k);
          al[i] = p.a0 * (1 - k) * Math.min(1, p.t * 12);
          co[i * 3] = p.c[0];
          co[i * 3 + 1] = p.c[1];
          co[i * 3 + 2] = p.c[2];
        }
        g.attributes.position.needsUpdate =
          g.attributes.tam.needsUpdate =
          g.attributes.al.needsUpdate =
          g.attributes.co.needsUpdate =
            true;
      },
    };
  }
  /* huellas de neumático */
  function Huellas(escena, cap) {
    const pos = new Float32Array(cap * 4 * 3),
      idx = [];
    for (let i = 0; i < cap; i++) {
      const a = i * 4;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setIndex(idx);
    const col = new Float32Array(cap * 4);
    g.setAttribute("al", new T.BufferAttribute(col, 1));
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      uniforms: { fog: { value: 0 } },
      vertexShader:
        "attribute float al; varying float vA; void main(){ vA = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "varying float vA; void main(){ gl_FragColor = vec4(.1, .06, .03, vA * .5); }",
    });
    const me = new T.Mesh(g, m);
    me.frustumCulled = false;
    me.renderOrder = 2;
    escena.add(me);
    let n = 0;
    const ult = [null, null];
    return {
      corta() {
        ult[0] = ult[1] = null;
      },
      marca(k, x, y, z, rx, rz, a) {
        const p = ult[k];
        if (p && Math.hypot(x - p.x, z - p.z) < 6) {
          const i = n;
          n = (n + 1) % cap;
          const w = 0.12;
          pos.set(
            [
              p.x - p.rx * w,
              p.y + 0.06,
              p.z - p.rz * w,
              p.x + p.rx * w,
              p.y + 0.06,
              p.z + p.rz * w,
              x - rx * w,
              y + 0.06,
              z - rz * w,
              x + rx * w,
              y + 0.06,
              z + rz * w,
            ],
            i * 12,
          );
          col[i * 4] = col[i * 4 + 1] = p.a;
          col[i * 4 + 2] = col[i * 4 + 3] = a;
          g.attributes.position.needsUpdate = true;
          g.attributes.al.needsUpdate = true;
        }
        ult[k] = { x, y, z, rx, rz, a };
      },
    };
  }

  /* ---------- sonido ---------- */
  const AU = { ctx: null, bufs: {}, v: {}, on: false };
  function audioInicia() {
    if (AU.ctx) {
      if (AU.ctx.state === "suspended") AU.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    AU.ctx = new AC();
    AU.out = AU.ctx.createGain();
    AU.out.gain.value = 0.85;
    const lim = AU.ctx.createDynamicsCompressor();
    lim.threshold.value = -8;
    lim.ratio.value = 6;
    AU.out.connect(lim);
    lim.connect(AU.ctx.destination);
    const cargar = (k, u) =>
      fetch("../packs/comun/fx/" + u + "?v=" + VER)
        .then((r) => r.arrayBuffer())
        .then((b) => new Promise((ok, ko) => AU.ctx.decodeAudioData(b, ok, ko)))
        .then((b) => {
          AU.bufs[k] = b;
          if (k === "motor") arrancaMotor();
          if (k === "derr") arrancaDerrape();
        })
        .catch(() => {});
    [
      ["motor", "motor-interior.mp3"],
      ["derr", "derrape-1.mp3"],
      ["derr2", "derrape-2.mp3"],
      ["frena", "frenazo.mp3"],
      ["choque", "choque-coche.mp3"],
      ["ruge", "motor-ruge.mp3"],
      ["acel", "motor-acelera.mp3"],
      ["cristal", "ventana-rompe.mp3"],
      ["moneda", "moneda.mp3"],
    ].forEach(([k, u]) => cargar(k, u));
    // ruido de grava y viento
    const n = AU.ctx.sampleRate * 2,
      nb = AU.ctx.createBuffer(1, n, AU.ctx.sampleRate),
      d = nb.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    AU.ruido = nb;
    const mk = (fc, q, tipo) => {
      const s = AU.ctx.createBufferSource();
      s.buffer = nb;
      s.loop = true;
      const f = AU.ctx.createBiquadFilter();
      f.type = tipo;
      f.frequency.value = fc;
      f.Q.value = q;
      const g = AU.ctx.createGain();
      g.gain.value = 0;
      s.connect(f);
      f.connect(g);
      g.connect(AU.out);
      s.start();
      return { g, f };
    };
    AU.grava = mk(1400, 0.8, "bandpass");
    AU.viento = mk(500, 0.6, "lowpass");
    AU.turboN = mk(2600, 1.1, "bandpass");
  }
  function bucle(k, base) {
    const s = AU.ctx.createBufferSource();
    s.buffer = AU.bufs[k];
    s.loop = true;
    const g = AU.ctx.createGain();
    g.gain.value = 0;
    s.connect(g);
    g.connect(AU.out);
    s.start();
    return { s, g };
  }
  function arrancaMotor() {
    if (!AU.v.motor && AU.bufs.motor) AU.v.motor = bucle("motor");
  }
  function arrancaDerrape() {
    if (!AU.v.derr && AU.bufs.derr) AU.v.derr = bucle("derr");
  }
  function una(k, vol, rate) {
    if (!AU.ctx || !AU.bufs[k]) return;
    const s = AU.ctx.createBufferSource();
    s.buffer = AU.bufs[k];
    if (rate) s.playbackRate.value = rate;
    const g = AU.ctx.createGain();
    g.gain.value = vol == null ? 1 : vol;
    s.connect(g);
    g.connect(AU.out);
    s.start();
  }
  function audioActualiza(dt) {
    if (!AU.ctx) return;
    const t = AU.ctx.currentTime,
      v = c ? c.spd : 0,
      k = v / 38,
      juega = S.fase === "carrera" || S.fase === "cuenta" || S.fase === "meta",
      mute = S.pausa;
    if (AU.v.motor) {
      const mar = Math.min(4, Math.floor(v / 9)),
        rpm = (v - mar * 9) / 9,
        tono = 0.55 + mar * 0.06 + rpm * 0.35 + (c && c.turbo ? 0.12 : 0);
      AU.v.motor.s.playbackRate.setTargetAtTime(tono, t, 0.06);
      AU.v.motor.g.gain.setTargetAtTime(mute || !juega ? 0 : 0.34 + k * 0.22, t, 0.08);
    }
    if (AU.v.derr)
      AU.v.derr.g.gain.setTargetAtTime(
        !mute && juega && c && !c.air && c.slip > 0.2 && v > 8 ? Math.min(0.55, (c.slip - 0.12) * 1.4) : 0,
        t,
        0.05,
      );
    const sup = c ? c.sup : "carretera";
    AU.grava.g.gain.setTargetAtTime(
      !mute && juega && c && !c.air ? Math.min(0.2, k * 0.22) * (sup === "hierba" ? 1.4 : 1) : 0,
      t,
      0.08,
    );
    AU.grava.f.frequency.setTargetAtTime(900 + k * 1400, t, 0.1);
    AU.viento.g.gain.setTargetAtTime(mute || !juega ? 0 : k * k * 0.13, t, 0.1);
    AU.viento.f.frequency.setTargetAtTime(300 + k * 900, t, 0.1);
    AU.turboN.g.gain.setTargetAtTime(!mute && juega && c && c.turbo ? 0.1 : 0, t, 0.05);
  }

  /* ---------- carga de recursos ---------- */
  function cargaCoches() {
    return new Promise((ok) => {
      try {
        const L = new T.GLTFLoader();
        L.load(
          "../packs/racer/coches.glb?v=" + VER,
          (g) => ok(g),
          undefined,
          () => ok(null),
        );
      } catch (e) {
        ok(null);
      }
    });
  }

  /* decorado modelado en Blender (pinos con agujas, rocas, enebros, troncos, helechos): .glb + textura de rama */
  let DECO;
  function cargaDeco() {
    const carga = (glb) =>
      new Promise((ok) => {
        try {
          new T.GLTFLoader().load(
            "../juegos/dustyrun/" + glb + "?v=" + VER,
            (g) => {
              const geos = {};
              g.scene.traverse((o) => {
                if (o.isMesh) {
                  geos[o.name] = o.geometry;
                  o.geometry.userData.pos = o.position.toArray();
                }
              });
              ok(geos);
            },
            undefined,
            () => {
              console.warn("DUSTY RUN: no carga " + glb + "; se usa la geometría procedural");
              ok(null);
            },
          );
        } catch (e) {
          ok(null);
        }
      }),
      textura = (f) =>
        new Promise((ok) => {
          try {
            new T.TextureLoader().load(
              "../juegos/dustyrun/" + f + "?v=" + VER,
              (tex) => {
                tex.encoding = T.sRGBEncoding;
                tex.anisotropy = 4;
                ok(tex);
              },
              undefined,
              () => ok(null),
            );
          } catch (e) {
            ok(null);
          }
        });
    return Promise.all([carga("decorado.glb"), carga("granja.glb"), carga("objetos.glb"), carga("casas.glb"), textura("pino_rama.webp"), textura("hojas.webp")]).then(
      ([a, b, ob, ca, t1, t2]) => (a && t1 ? { g: Object.assign({}, a, b || {}, ob || {}, ca || {}), tex: t1, hoja: t2 } : null),
    );
  }

  /* ---------- etapa ---------- */
  let cuerpo = null,
    ruedas = [],
    polvo = null,
    huellas = null,
    nieve = null,
    particulasNieve = null,
    caminoDe = 0,
    camY = 0,
    camHd = 0,
    shake = 0,
    fovAct = 62,
    cuentaT = 0,
    rojoFreno = 0;
  function cargaEtapa(i) {
    return cargaEtapa0(i).catch((err) => {
      console.error("DUSTY RUN · no se pudo cargar la etapa", err);
      S.cargando = false;
      try {
        menu();
        const av = $("menuAviso");
        if (av) av.textContent = Tt("errCarga");
      } catch (e) { logErr("catch", e); }
    });
  }
  cv.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    S.ctxPerdido = true;
    if (S.fase === "carrera") pausa(true);
  });
  cv.addEventListener("webglcontextrestored", () => {
    if (!S.ctxPerdido) return;
    S.ctxPerdido = false;
    S.cargando = false;
    cargaEtapa(S.ei);
  });
  async function cargaEtapa0(i) {
    if (S.cargando) return;
    S.cargando = true;
    S.agot = false;
    S.pausa = false;
    S.fase = "carga";
    def = PS.ETAPAS[i];
    $("rayos").className = def.id;
    panel("carga");
    $("cargaNom").textContent = nomE(def);
    await recursos;
    await new Promise((r) => setTimeout(r, 40));
    if (esc) {
      esc.traverse((o) => {
        if (o.isLight && o.shadow) o.shadow.dispose();
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry) o.geometry.dispose();
        if (o.material)
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
            for (const k in m) {
              const t = m[k];
              if (t && t.isTexture) t.dispose();
            }
            m.dispose();
          });
      });
      try {
        R.renderLists.dispose();
      } catch (e) { logErr("catch", e); }
    }
    esc = new T.Scene();
    cam = new T.PerspectiveCamera(62, innerWidth / innerHeight, 0.3, 700);
    tam();
    if (!ENV) ENV = entorno(R);
    esc.environment = null;
    P = PS.construye(def);
    O = J.coloca(P, def);
    await new Promise((r) => setTimeout(r, 20));
    const cal = LITE ? "baja" : S.cal || (TACTIL ? "media" : "alta");
    if (DECO === undefined) DECO = await cargaDeco();
    W = DR_MUNDO.crea({ escena: esc, P, def, O, cvTex, calidad: cal, deco: DECO, progreso: () => {} });
    await new Promise((r) => setTimeout(r, 20));
    if (CO === undefined || CO === null) CO = await cargaCoches();
    DR_PIEZAS.setCoches(CO);
    OB = DR_OBJETOS.crea({ escena: esc, P, def, O, W, cv: cvTex, coches: CO, env: ENV, deco: DECO });
    R.shadowMap.enabled = !LITE && S.sombra !== false;
    // coche
    coche = new T.Group();
    const ca = DR_PIEZAS.todoterreno({ nar: SKINS[S.skin].c });
    coche.add(ca);
    cuerpo = ca;
    ruedas = ca.userData.ruedas || [];
    ruedas.forEach((w) => {
      w.rotation.order = "YXZ";
    });
    try {
      fusionaCoche(ca); // ~190 mallas -> ~20: menos llamadas de dibujo y de sombra
    } catch (e) {
      logErr("fusionaCoche jugador", e);
    }
    ca.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = true;
        if (m.material && m.material.envMap !== undefined) {
          m.material.envMap = ENV;
          m.material.envMapIntensity = 0.9;
        }
      }
    });
    const sombraBase = new T.Mesh(
      new T.PlaneGeometry(2.6, 5.2),
      new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.0, depthWrite: false }),
    );
    sombraBase.rotation.x = -Math.PI / 2;
    sombraBase.position.y = 0.04;
    coche.add(sombraBase);
    // dorsal y matrícula
    const dor = cvTex(128, 128, (q, w, h) => {
      q.fillStyle = "#fff";
      q.beginPath();
      q.arc(w / 2, h / 2, 56, 0, 6.3);
      q.fill();
      q.fillStyle = "#111";
      q.font = '400 76px RS,"Arial Black",sans-serif';
      q.textAlign = "center";
      q.textBaseline = "middle";
      q.fillText("30", w / 2, h / 2 + 4);
    });
    [-1, 1].forEach((sg) => {
      const d = new T.Mesh(
        new T.PlaneGeometry(0.62, 0.62),
        new T.MeshBasicMaterial({ map: dor, transparent: true, polygonOffset: true, polygonOffsetFactor: -4 }),
      );
      d.position.set(sg * 0.93, 1.03, -0.1);
      d.rotation.y = (sg * Math.PI) / 2;
      coche.add(d);
    });
    {
      const rm = new T.MeshBasicMaterial({ color: 0x2b2b2e, polygonOffset: true, polygonOffsetFactor: -3 });
      [-1, 1].forEach((sg) => {
        const l = new T.Mesh(new T.PlaneGeometry(3.5, 0.16), rm);
        l.position.set(sg * 0.935, 0.74, 0.05);
        l.rotation.y = (sg * Math.PI) / 2;
        coche.add(l);
        const h = new T.Mesh(new T.PlaneGeometry(0.15, 1.7), rm);
        h.rotation.x = -Math.PI / 2;
        h.position.set(sg * 0.26, 1.1, 1.35);
        coche.add(h);
      });
    }
    const pl = cvTex(256, 64, (q, w, h) => {
      q.fillStyle = "#f4f4f0";
      q.fillRect(0, 0, w, h);
      q.fillStyle = "#1b3f9a";
      q.fillRect(0, 0, 26, h);
      q.fillStyle = "#111";
      q.font = '700 30px "Barlow Semi Condensed",Arial,sans-serif';
      q.textAlign = "center";
      q.textBaseline = "middle";
      q.fillText(
        String(S.jug.n || "JUGADOR 1")
          .toUpperCase()
          .slice(0, 10),
        w / 2 + 12,
        h / 2 + 2,
      );
    });
    const mp = new T.Mesh(new T.PlaneGeometry(0.52, 0.13), new T.MeshBasicMaterial({ map: pl }));
    mp.position.set(0, 0.56, -2.2);
    mp.rotation.y = Math.PI;
    coche.add(mp);
    ghM = null;
    S.fRec = [];
    S.gf = 0;
    if (S.gh[def.id]) {
      const gm = new T.MeshBasicMaterial({ color: 0x8fdcff, transparent: true, opacity: 0.34, depthWrite: false });
      ghM = ca.clone(true);
      ghM.traverse((m) => {
        if (m.isMesh) {
          m.material = gm;
          m.castShadow = false;
        }
      });
      ghM.visible = false;
      esc.add(ghM);
    }
    esc.add(coche);
    rivales = [];
    {
      const otros = [0, 1, 2, 3].filter((k) => k !== S.skin).slice(0, 2),
        niv = [0.8, 0.62];
      otros.forEach((k, i) => {
        const g = new T.Group(),
          m = DR_PIEZAS.todoterreno({ nar: SKINS[k].c });
        g.add(m);
        try {
          fusionaCoche(m);
        } catch (e) {
          logErr("fusionaCoche", e);
        }
        m.traverse((q) => {
          if (q.isMesh) {
            q.castShadow = !TACTIL;
            if (q.material && q.material.envMap !== undefined) {
              q.material.envMap = ENV;
              q.material.envMapIntensity = 0.9;
            }
          }
        });
        esc.add(g);
        const rc = J.nuevo(P),
          pp = P.mundo(6, i ? 3 : -3);
        rc.x = pp.x;
        rc.z = pp.z;
        rivales.push({
          g,
          c: rc,
          niv: niv[i],
          ruedas: m.userData.ruedas || [],
          O: { obst: [], picks: [], puertas: [], pads: [], dyn: [], curvas: [] },
          ev: [],
        });
      });
    }
    try {
      R.compile(esc, cam);
    } catch (e) {
      logErr("compile", e);
    }
    polvo = Particulas(LITE ? 260 : 700);
    esc.add(polvo.pts);
    huellas = Huellas(esc, 700);
    nieve = def.id === "montana" ? Particulas(280) : null;
    if (nieve) esc.add(nieve.pts);
    c = J.nuevo(P);
    c.mj = S.upg.slice();
    c.reloj = 0;
    ev = [];
    S.posAnt = 0;
    $("hPos").textContent = "";
    shake = 0;
    camHd = c.hd;
    camY = c.y + 3;
    huellas.corta();
    O.dyn.forEach((o) => {
      o.s = o.s0 === undefined ? (o.s0 = o.s) : o.s0;
    });
    W.disp.forEach((d) => d.actualiza(c.s, 70, 330, true));
    S.cargando = false;
    S.fase = "cuenta";
    cuentaT = 0;
    try {
      // primera partida: mini tutorial con las dos líneas de ayuda
      if (!localStorage.getItem("MSGAME_DUSTYRUN_T")) {
        localStorage.setItem("MSGAME_DUSTYRUN_T", "1");
        setTimeout(() => msg(Tt("ayuda1"), "", 4500), 3400);
        setTimeout(() => msg(Tt("ayuda2"), "", 4500), 8200);
      }
    } catch (e) { logErr("catch", e); }
    S.tCarrera = 0;
    IN.rafaga = false;
    panel("hud");
    retosHUD();
    $("hEtapa").textContent = nomE(def) + (S.modo === "rally" ? " · " + (i + 1) + "/4" : "");
    pts();
    una("ruge", 0.9);
    mapaDibuja(true);
    montaMapa();
  }

  /* ---------- panel / HUD ---------- */
  const panelesIds = ["carga", "hud", "menu", "garaje", "resultado", "pausa", "final"];
  function panel(k) {
    panelesIds.forEach((p) => {
      const e = $(p);
      if (e) e.classList.toggle("on", p === k || (p === "hud" && (k === "hud" || k === "pausa") && p === "hud"));
    });
    $("pausa").classList.toggle("on", k === "pausa");
    document.body.dataset.f = k;
  }
  const fmt = (t) => {
    t = Math.max(0, t);
    return (t | 0) + "." + String(((t % 1) * 10) | 0);
  };
  const fmt2 = (t) => {
    const m = (t / 60) | 0,
      s = t - m * 60;
    return m + ":" + (s < 10 ? "0" : "") + s.toFixed(1);
  };
  function msg(txt, tipo, ms) {
    const e = document.createElement("div");
    e.className = "msg " + (tipo || "");
    e.textContent = txt;
    $("msgs").appendChild(e);
    setTimeout(() => e.remove(), ms || 1600);
    while ($("msgs").children.length > 3) $("msgs").firstChild.remove();
  }
  function retosHUD() {
    if (!def) return;
    const el = $("hRetos");
    el.innerHTML = "";
    def.retos.forEach((r, i) => {
      const d = document.createElement("div");
      d.className = "reto";
      d.dataset.i = i;
      d.innerHTML = "<i>★</i><span>" + Tt("t_" + r.k, { v: r.v }) + "</span>";
      el.appendChild(d);
    });
  }
  function retosVivos() {
    if (!def || !c) return;
    const rs = J.retos(def, c);
    document.querySelectorAll("#hRetos .reto").forEach((d, i) => {
      const r = rs[i],
        bien =
          r.k === "tiempo" ? false : r.k === "sinchoque" || r.k === "vacas" ? r.valor <= r.meta : r.valor >= r.meta,
        mal = (r.k === "sinchoque" || r.k === "vacas") && r.valor > r.meta;
      d.classList.toggle("ok", bien && r.k !== "tiempo");
      d.classList.toggle("mal", mal);
      d.firstChild.textContent = mal ? "✗" : bien && r.k !== "tiempo" ? "✓" : "★";
    });
  }
  let mapaC = null,
    mapaPts = null;
  function montaMapa() {
    const m = $("mapa"),
      q = m.getContext("2d");
    mapaC = { m, q };
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9;
    for (let i = 0; i < P.N; i += 2) {
      x0 = Math.min(x0, P.X[i]);
      x1 = Math.max(x1, P.X[i]);
      z0 = Math.min(z0, P.Z[i]);
      z1 = Math.max(z1, P.Z[i]);
    }
    const w = m.width,
      h = m.height,
      k = Math.min((w - 16) / (x1 - x0 + 1), (h - 16) / (z1 - z0 + 1));
    mapaPts = { x0, z0, k, ox: (w - (x1 - x0) * k) / 2, oz: (h - (z1 - z0) * k) / 2, w, h, x1 };
    mapaDibuja(true);
  }
  function mapaDibuja(base) {
    if (!mapaC || !mapaPts) return;
    const { q, m } = mapaC,
      a = mapaPts,
      px = (x) => a.ox + (x - a.x0) * a.k,
      pz = (z) => a.h - (a.oz + (z - a.z0) * a.k);
    q.clearRect(0, 0, m.width, m.height);
    q.lineCap = q.lineJoin = "round";
    q.beginPath();
    for (let i = 0; i < P.N; i += 3) {
      const x = px(-P.X[i]),
        z = pz(P.Z[i]);
      i ? q.lineTo(x, z) : q.moveTo(x, z);
    }
    /* el eje x del mundo se invierte para que la derecha sea la derecha */ q.strokeStyle = "rgba(0,0,0,.6)";
    q.lineWidth = 8;
    q.stroke();
    q.strokeStyle = "#ffd23f";
    q.lineWidth = 4;
    q.stroke();
    if (c) {
      const x = px(-c.x),
        z = pz(c.z);
      q.fillStyle = "#fff";
      q.strokeStyle = "#ff3b1f";
      q.lineWidth = 3;
      q.beginPath();
      q.arc(x, z, 6.5, 0, 6.3);
      q.fill();
      q.stroke();
    }
    const pf = P.at(P.L - 62);
    q.fillStyle = "#fff";
    q.fillRect(px(-pf.x) - 4, pz(pf.z) - 4, 8, 8);
  }
  /* en el minimapa x se refleja: guardamos las coordenadas ya reflejadas */

  function pts() {
    if (!c || !def) return;
    S.pts = Math.round(c.driftPts + c.billetes * 100 + c.puertas * 150 + c.trofeo * 500);
    $("hPts").textContent = S.pts;
  }

  /* ---------- mandos ---------- */
  S.gh = {};
  try {
    const g = JSON.parse(localStorage.getItem("MSGAME_DUSTYRUN_G") || "{}");
    for (const k of ["bosque", "pueblo", "granja", "montana"]) {
      const q = g[k];
      if (
        q &&
        Array.isArray(q.d) &&
        q.d.length >= 8 &&
        q.d.length < 12000 &&
        q.d.every(Number.isFinite) &&
        Number.isFinite(q.t)
      )
        S.gh[k] = { t: q.t, d: q.d.map(Math.round) };
    }
  } catch (e) {
    S.gh = {};
  }
  S.banco = 0;
  S.upg = [0, 0, 0];
  try {
    const gq = JSON.parse(localStorage.getItem("MSGAME_DUSTYRUN_B") || "{}");
    S.banco = Math.min(1e5, Math.max(0, gq.b | 0));
    if (Array.isArray(gq.u)) S.upg = [0, 1, 2].map((i) => Math.min(3, Math.max(0, gq.u[i] | 0)));
  } catch (e) {
    logErr("garaje", e);
  }
  S.skin = 0;
  try {
    S.skin = Math.min(3, Math.max(0, +localStorage.getItem("MSGAME_DUSTYRUN_K") | 0));
  } catch (e) {
    logErr("skin", e);
  }
  const estTotal = () => ["bosque", "pueblo", "granja", "montana"].reduce((a, k) => a + ((S.rec[k] || {}).est || 0), 0);
  const skinNom = (i) => ((TX[LG] && TX[LG].skins) || TX.es.skins)[i];
  function skinUI() {
    const b = $("btnSkin"),
      bloq = estTotal() < SKINS[S.skin].un;
    if (bloq) S.skin = 0;
    b.textContent = Tt("skinT") + ": " + skinNom(S.skin);
    b.style.borderColor = "rgb(" + SKINS[S.skin].c.join(",") + ")";
    b.onclick = () => {
      let n = S.skin;
      for (let q = 0; q < 4; q++) {
        n = (n + 1) % 4;
        if (estTotal() >= SKINS[n].un) break;
      }
      S.skin = n;
      try {
        localStorage.setItem("MSGAME_DUSTYRUN_K", String(n));
      } catch (e) {
        logErr("skin", e);
      }
      skinUI();
      const sig = SKINS.find((k, i) => i > n && estTotal() < k.un);
      $("menuAviso").textContent = sig ? Tt("lock", { v: sig.un }) + " · " + skinNom(SKINS.indexOf(sig)) : "";
    };
  }
  let ghM = null;
  const IN = {
    steer: 0,
    kS: 0,
    pad: null,
    nitro: false,
    brake: false,
    mano: false,
    rafaga: false,
    t: 0,
    teclas: {},
    tPad: -1e9,
    pointer: null,
  };
  const tecla = (e, v) => {
    const k = e.key;
    if (["ArrowLeft", "a", "A", "q", "Q"].includes(k)) IN.teclas.izq = v;
    else if (["ArrowRight", "d", "D"].includes(k)) IN.teclas.der = v;
    else if ([" ", "ArrowUp", "w", "W", "Enter"].includes(k)) {
      IN.teclas.nitro = v;
      if (v && !e.repeat && S.fase !== "carrera") {
        audioInicia();
        const enBoton = e.target && e.target.closest && e.target.closest("button");
        if ((k === " " || k === "Enter") && !enBoton) menuTecla();
      }
    } else if (["ArrowDown", "s", "S"].includes(k)) IN.teclas.freno = v;
    else if (["Shift", "x", "X", "z", "Z"].includes(k)) IN.teclas.mano = v;
    else if ((k === "p" || k === "P" || k === "Escape") && v) {
      if (S.fase === "carrera" || S.fase === "cuenta" || S.pausa) pausa(!S.pausa);
      else if (S.fase === "garaje" && k === "Escape") menu();
    } else return;
    const enBtn = e.target && e.target.closest && e.target.closest("button");
    if (enBtn && k === " " && (S.fase !== "carrera" || S.pausa)) return; // Espacio activa el botón enfocado
    if (["ArrowLeft", "ArrowRight", " ", "ArrowUp", "ArrowDown"].includes(k)) e.preventDefault();
  };
  addEventListener("keydown", (e) => tecla(e, true));
  addEventListener("keyup", (e) => tecla(e, false));
  addEventListener("keydown", (e) => {
    if (e.key === "Tab" && S.pausa) {
      e.preventDefault();
      ($("bCont") === document.activeElement ? $("bSalir") : $("bCont")).focus();
    }
  });
  const sinFoco = () => {
    IN.teclas = {};
    IN.kS = 0;
    IN.pointer = null;
    if (S.fase === "carrera" && !S.pausa) pausa(true);
  };
  addEventListener("blur", sinFoco);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) sinFoco();
  });
  addEventListener("message", (e) => {
    const m = e.data;
    if (!m || typeof m !== "object" || e.source !== parent || e.origin !== location.origin) return;
    if (m.t === "pad") {
      IN.pad = { x: +m.x, y: +m.y, d: !!m.d };
      IN.tPad = performance.now();
    } else if (m.t === "fire") {
      IN.rafaga = true;
      audioInicia();
      if (S.fase === "menu" || S.fase === "resultado") menuTecla();
    } else if (m.t === "raton") IN.pad = null;
    else if (m.t === "pausa") pausa(!!m.v);
    else if (m.t === "jug") {
      if (typeof m.n === "string") S.jug.n = m.n.replace(/[^\p{L}\p{N} _.-]/gu, "").slice(0, 16) || "JUGADOR 1";
      if (typeof m.c === "string" && /^#[0-9a-f]{6}$/i.test(m.c)) S.jug.c = m.c;
    } else if (m.t === "calla") audioPara();
  });
  function audioPara() {
    try {
      AU.ctx && AU.ctx.suspend();
    } catch (e) { logErr("catch", e); }
  }
  cv.addEventListener("pointerdown", (e) => {
    audioInicia();
    IN.pointer = { x: e.clientX / innerWidth, id: e.pointerId };
  });
  addEventListener("pointermove", (e) => {
    if (IN.pointer && e.pointerId === IN.pointer.id) IN.pointer.x = e.clientX / innerWidth;
  });
  const sueltaP = (e) => {
    if (IN.pointer && e.pointerId === IN.pointer.id) IN.pointer = null;
  };
  addEventListener("pointerup", sueltaP);
  addEventListener("pointercancel", sueltaP);
  const b14 = (g) => g.buttons[14] && g.buttons[14].pressed,
    b15 = (g) => g.buttons[15] && g.buttons[15].pressed;
  function entrada(dt) {
    if (Q.get("auto") === "1" && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && c && P) {
      const i = J.piloto(c, P, O, def, 0.8);
      return { steer: i.steer, gas: 1, brake: false, nitro: !!i.nitro, mano: !!i.mano, rafaga: false };
    }
    let s = 0;
    const k = IN.teclas;
    if (k.izq) s -= 1;
    if (k.der) s += 1;
    const ahora = performance.now();
    if (s !== 0) IN.kS += (s - IN.kS) * Math.min(1, dt * 7);
    else IN.kS += (0 - IN.kS) * Math.min(1, dt * 9);
    let st = IN.kS,
      nitro = !!k.nitro,
      brake = !!k.freno,
      mano = !!k.mano;
    if (IN.pad && ahora - IN.tPad < 2500) {
      const x = cl((IN.pad.x - 0.5) * 2.7, -1, 1);
      if (Math.abs(x) > 0.03) st = x;
      if (IN.pad.d) nitro = true;
      if (IN.pad.y > 0.88) brake = true;
      IN.padVisto = true;
    } else if (IN.padVisto && IN.pad && S.fase === "carrera" && !S.pausa) {
      IN.padVisto = false;
      pausa(true);
    } else if (IN.pointer && !EMB) {
      st = cl((IN.pointer.x - 0.5) * 3, -1, 1);
    }
    // mando de consola
    try {
      const gp = [...((navigator.getGamepads && navigator.getGamepads()) || [])].find((g) => g && g.connected);
      if (gp) {
        const ax = gp.axes[0] || 0;
        if (Math.abs(ax) > 0.12) st = cl((Math.abs(ax) - 0.12) / 0.88, 0, 1) * Math.sign(ax);
        else if (S.fase === "carrera" && !S.pausa && (b14(gp) || b15(gp))) st = b15(gp) ? 1 : -1;
        const b = (i) => gp.buttons[i] && gp.buttons[i].pressed;
        if (b(0)) nitro = true;
        if (b(1) || b(2)) mano = true;
        if ((gp.buttons[6] && gp.buttons[6].value > 0.3) || b(13)) brake = true;
        if (gp.buttons[7] && gp.buttons[7].value > 0.3) nitro = true;
        const st9 = b(9) || b(8);
        if (st9 && !IN.gpStart) pausa(S.fase === "carrera" || S.fase === "cuenta" ? !S.pausa : false);
        IN.gpStart = st9;
        const bA = b(0);
        if (S.fase !== "carrera" || S.pausa) {
          if (bA && !IN.gpA) {
            audioInicia();
            gpAccion();
          }
          const dx = (b(15) ? 1 : 0) - (b(14) ? 1 : 0) + (Math.abs(ax) > 0.6 ? Math.sign(ax) : 0),
            dy = (b(13) ? 1 : 0) - (b(12) ? 1 : 0) + (Math.abs(gp.axes[1] || 0) > 0.6 ? Math.sign(gp.axes[1]) : 0),
            dir = dx * 3 + dy;
          if (dir && dir !== IN.gpDir) moverFoco(dx, dy);
          IN.gpDir = dir;
          if (b(1) && !IN.gpB && S.pausa) pausa(false);
          else if (b(1) && !IN.gpB && S.fase === "garaje") menu();
          IN.gpB = b(1);
        }
        IN.gpA = bA;
      }
    } catch (e) { logErr("catch", e); }
    if (IN.btnNitro) nitro = true;
    if (IN.btnFreno) brake = true;
    const rafaga = IN.rafaga;
    IN.rafaga = false;
    return { steer: st, gas: 1, brake, nitro, mano, rafaga };
  }
  /* funde las mallas fijas de un coche por material (las ruedas siguen sueltas para girar): ~190 draw calls -> ~15 */
  function fusionaCoche(raiz, sub) {
    if (!sub) (raiz.userData.ruedas || []).forEach((w) => fusionaCoche(w, true));
    raiz.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(raiz.matrixWorld).invert(),
      rue = new Set();
    (raiz.userData.ruedas || []).forEach((w) => w.traverse((o) => rue.add(o)));
    const grupos = new Map(),
      quitar = [];
    raiz.traverse((o) => {
      if (!o.isMesh || (!sub && rue.has(o)) || o.isSkinnedMesh || !o.geometry || !o.geometry.attributes.position) return;
      const g = o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)),
        sig = (Array.isArray(o.material) ? "m" : o.material.uuid) + Object.keys(g.attributes).sort().join(",");
      if (Array.isArray(o.material)) return;
      if (!grupos.has(sig)) grupos.set(sig, { mat: o.material, gs: [] });
      grupos.get(sig).gs.push(g);
      quitar.push(o);
    });
    quitar.forEach((o) => o.parent && o.parent.remove(o));
    grupos.forEach((v) => {
      const gs = v.gs.map((g) => (g.index ? g.toNonIndexed() : g)),
        out = new T.BufferGeometry();
      Object.keys(gs[0].attributes).forEach((k) => {
        const n = gs[0].attributes[k].itemSize,
          a = new Float32Array(gs.reduce((q, g) => q + g.attributes[k].count, 0) * n);
        let o = 0;
        gs.forEach((g) => {
          a.set(g.attributes[k].array, o);
          o += g.attributes[k].count * n;
        });
        out.setAttribute(k, new T.BufferAttribute(a, n));
      });
      const m = new T.Mesh(out, v.mat);
      m.castShadow = true;
      raiz.add(m);
    });
  }
  function moverFoco(dx, dy) {
    const lista = [...document.querySelectorAll(S.pausa ? "#pausa button" : S.fase === "cuenta" ? "#nada" : ".pan.on .tv-focusable, .pan.on button")].filter((e) => e.offsetParent);
    if (!lista.length) return;
    const act = document.activeElement,
      a = act && lista.includes(act) ? act.getBoundingClientRect() : null;
    if (!a) return lista[0].focus();
    let mejor = null,
      md = 1e9;
    for (const e of lista) {
      if (e === act) continue;
      const r = e.getBoundingClientRect(),
        ex = r.left + r.width / 2 - (a.left + a.width / 2),
        ey = r.top + r.height / 2 - (a.top + a.height / 2),
        prim = dx ? ex * dx : ey * dy,
        cruz = dx ? Math.abs(ey) : Math.abs(ex);
      if (prim <= 1) continue;
      const d = prim + cruz * 2;
      if (d < md) {
        md = d;
        mejor = e;
      }
    }
    if (mejor) mejor.focus();
  }
  function gpAccion() {
    const act = document.activeElement;
    if (S.fase === "cuenta" && !S.pausa) return;
    if (S.pausa) return act && act.id === "bSalir" ? $("bSalir").click() : $("bCont").click();
    if (act && act.classList && act.classList.contains("tv-focusable") && act.offsetParent) act.click();
    else menuTecla();
  }
  function menuTecla() {
    if (S.fase === "menu") {
      audioInicia();
      empezar("rally", 0);
    } else if (S.fase === "resultado" && S.espera <= 0) sigueResultado();
  }

  /* ---------- flujo ---------- */
  function empezar(modoOpc, ei) {
    S.modo = modoOpc || S.modo;
    S.ei = ei == null ? 0 : ei;
    S.total = 0;
    S.resultados = [];
    S.vidas = 2;
    cargaEtapa(S.ei);
  }
  /* garaje: los billetes de cada carrera se acumulan y compran mejoras (motor, neumáticos, nitro), 3 niveles cada una */
  const COSTE = [100, 200, 350];
  function guardaBanco() {
    try {
      localStorage.setItem("MSGAME_DUSTYRUN_B", JSON.stringify({ b: S.banco, u: S.upg }));
    } catch (e) {
      logErr("garaje", e);
    }
  }
  function garajeUI() {
    S.fase = "garaje";
    panel("garaje");
    $("gBanco").textContent = "💸 " + Tt("gBanco") + ": " + S.banco;
    const f = $("gFilas");
    f.innerHTML = "";
    [
      ["gMotor", "gMotorD"],
      ["gNeum", "gNeumD"],
      ["gNitro", "gNitroD"],
    ].forEach(([n, d], i) => {
      const lv = S.upg[i],
        b = document.createElement("button");
      b.type = "button";
      b.className = "g tv-focusable";
      const coste = COSTE[lv];
      b.setAttribute("aria-disabled", lv >= 3 || S.banco < coste ? "true" : "false");
      const e1 = document.createElement("span"),
        e2 = document.createElement("span");
      e1.append(Tt(n) + " " + "●".repeat(lv) + "○".repeat(3 - lv));
      const sm = document.createElement("small");
      sm.textContent = Tt(d);
      e1.appendChild(sm);
      e2.className = "n";
      e2.textContent = lv >= 3 ? Tt("gMax") : Tt("gMejora") + " · " + coste + " 💸";
      b.append(e1, e2);
      b.onclick = () => {
        if (lv >= 3) return;
        if (S.banco < coste) {
          $("gAviso").textContent = Tt("gFalta", { v: coste - S.banco });
          return;
        }
        S.banco -= coste;
        S.upg[i] = lv + 1;
        guardaBanco();
        garajeUI();
        const n2 = $("gFilas").children[i];
        if (n2) n2.focus();
        una("moneda", 0.5, 1.1);
      };
      f.appendChild(b);
    });
    $("gAviso").textContent = "";
    $("gVolver").onclick = () => menu();
    setTimeout(() => {
      try {
        const p = $("gFilas").querySelector('[aria-disabled="false"]') || $("gVolver");
        p.focus();
      } catch (e) {
        logErr("foco", e);
      }
    }, 60);
  }
  function menu() {
    S.fase = "menu";
    panel("menu");
    const g = $("menuEtapas");
    g.innerHTML = "";
    const UN = [0, 1, 3, 5],
      estT = PS.ETAPAS.reduce((a, e) => a + ((S.rec[e.id] || {}).est || 0), 0);
    PS.ETAPAS.forEach((e, i) => {
      const d = document.createElement("button");
      d.type = "button";
      d.className = "card tv-focusable e-" + e.id;
      const r = S.rec[e.id],
        bloq = estT < UN[i];
      if (bloq) {
        d.classList.add("bloq");
        d.setAttribute("aria-disabled", "true");
      }
      d.innerHTML =
        "<b>" +
        nomE(e) +
        "</b><i>" +
        subE(e) +
        '</i><span class="est">' +
        (bloq
          ? "🔒 " + Tt("lock", { v: UN[i] }) + " · " + Tt("faltan", { v: Math.max(1, UN[i] - estTotal()) })
          : r
            ? "★".repeat(r.est || 0) + "☆".repeat(3 - (r.est || 0)) + " · " + r.pts
            : "☆☆☆") +
        "</span>";
      d.onclick = () => {
        if (bloq) {
          $("menuAviso").textContent = Tt("lock", { v: UN[i] }) + " · " + Tt("faltan", { v: Math.max(1, UN[i] - estTotal()) });
          return;
        }
        audioInicia();
        empezar("etapa", i);
      };
      g.appendChild(d);
    });
    $("btnRally").onclick = () => {
      audioInicia();
      empezar("rally", 0);
    };
    skinUI();
    $("btnGaraje").textContent = "🔧 " + Tt("gTit") + " · 💸 " + S.banco;
    $("btnGaraje").onclick = () => {
      audioInicia();
      garajeUI();
    };
    setTimeout(() => {
      try {
        $("btnRally").focus();
      } catch (e) {
        logErr("foco", e);
      }
    }, 60);
  }
  function posicion() {
    let p = 1;
    for (const r of rivales) {
      const q = r.c;
      if (q.fin && c.fin ? q.tFin < c.tFin : q.fin ? true : !c.fin && q.s > c.s + 1) p++;
    }
    return p;
  }
  function pausa(v) {
    if (S.fase !== "carrera" && S.fase !== "cuenta" && !S.pausa) return;
    S.pausa = v;
    $("pausa").classList.toggle("on", v);
    if (v) setTimeout(() => $("bCont").focus(), 30);
    else if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (AU.ctx) {
      if (v) AU.ctx.suspend();
      else AU.ctx.resume();
    }
  }
  function terminaEtapa(ok) {
    S.fase = "resultado";
    S.espera = 1.2;
    const r = ok
      ? J.puntos(def, c)
      : {
          retos: J.retos(def, c).map((x) => ({ ...x, ok: false })),
          estrellas: 0,
          resto: 0,
          total: Math.max(0, Math.round(c.driftPts + c.billetes * 100 + c.puertas * 150 + c.trofeo * 500)),
        };
    r.ok = ok;
    r.t = c.tFin || c.t;
    r.pos = posicion();
    r.bonoPos = ok ? [500, 250][r.pos - 1] || 0 : 0;
    r.total += r.bonoPos;
    if (ok && S.fRec && S.fRec.length >= 8 && (!S.gh[def.id] || r.t < S.gh[def.id].t)) {
      S.gh[def.id] = { t: r.t, d: S.fRec.map(Math.round) };
      try {
        localStorage.setItem("MSGAME_DUSTYRUN_G", JSON.stringify(S.gh));
      } catch (e) { logErr("catch", e); }
    }
    S.resultados.push(r);
    S.total += r.total;
    if (c.billetes > 0) {
      S.banco = Math.min(1e5, S.banco + c.billetes * 10);
      guardaBanco();
    }
    const rec = S.rec[def.id];
    if (ok && (!rec || r.total > rec.pts || r.estrellas > (rec.est || 0))) {
      const mejor = !rec || r.total > rec.pts;
      S.rec[def.id] = {
        pts: mejor ? r.total : rec.pts,
        est: Math.max(r.estrellas, (rec && rec.est) || 0),
        t: mejor ? r.t : rec.t,
      };
      try {
        localStorage.setItem("MSGAME_DUSTYRUN", JSON.stringify(S.rec));
      } catch (e) { logErr("catch", e); }
      r.nuevo = true;
    }
    const R2 = $("resultado");
    R2.innerHTML =
      '<div class="rcaja"><h2>' +
      (ok ? Tt("fin") : Tt("agotado")) +
      '</h2><p class="rn">' +
      nomE(def) +
      '</p><div class="rst">' +
      [0, 1, 2].map((i) => '<i class="' + (r.retos[i] && r.retos[i].ok ? "on" : "") + '">★</i>').join("") +
      "</div>" +
      (ok
        ? '<ul class="rl dos"><li><span>' +
          Tt("tiempoF") +
          "</span><b>" +
          fmt2(r.t) +
          "</b></li><li><span>" +
          Tt("rBono") +
          "</span><b>+" +
          Math.round(r.resto * 40) +
          "</b></li><li><span>" +
          Tt("rDer") +
          "</span><b>+" +
          Math.round(c.driftPts) +
          "</b></li><li><span>" +
          Tt("rBill") +
          " ×" +
          c.billetes +
          "</span><b>+" +
          c.billetes * 100 +
          "</b></li><li><span>" +
          Tt("rPuer") +
          " ×" +
          c.puertas +
          "</span><b>+" +
          c.puertas * 150 +
          "</b></li>" +
          (c.trofeo ? "<li><span>" + Tt("rCopa") + "</span><b>+500</b></li>" : "") +
          "<li><span>" + Tt("rPos") + "</span><b>" + ord(r.pos) + (r.bonoPos ? " +" + r.bonoPos : "") + "</b></li>" +
          "<li><span>" +
          Tt("rRetos") +
          " ×" +
          r.estrellas +
          "</span><b>+" +
          r.estrellas * 600 +
          '</b></li><li class="mal"><span>' +
          Tt("rChoq") +
          " ×" +
          c.hits +
          "</span><b>−" +
          c.hits * 40 +
          "</b></li></ul>"
        : "") +
      '<div class="rtot">' +
      r.total +
      " <small>" +
      Tt("pts") +
      "</small></div>" +
      (r.nuevo ? '<p class="rec">' + Tt("rec") + "</p>" : "") +
      '<ul class="rr">' +
      r.retos
        .map(
          (x) =>
            '<li class="' +
            (x.ok ? "ok" : "") +
            '">' +
            (x.ok ? "✓ " : "✗ ") +
            Tt("t_" + x.k, { v: def.retos.find((q) => q.k === x.k).v }) +
            "</li>",
        )
        .join("") +
      '</ul><div class="rbts"><button id="btnSig" type="button" class="boton tv-focusable"></button>' +
      (S.modo !== "rally" || S.vidas > 0
        ? '<button id="btnRep" type="button" class="boton sec tv-focusable"></button>'
        : "") +
      "</div></div>";
    panel("resultado");
    resBotones(ok);
    manda({ t: "pts", v: Math.round(S.total) });
    setTimeout(() => {
      try {
        $("btnSig").focus();
      } catch (e) { logErr("catch", e); }
    }, 80);
  }
  function resBotones(ok) {
    const rally = S.modo === "rally",
      sig = $("btnSig"),
      rep = $("btnRep");
    if (rally && !ok) sig.textContent = Tt("terminar");
    else if (rally && S.ei < 3) sig.textContent = Tt("sig");
    else if (rally) sig.textContent = Tt("total2");
    else sig.textContent = Tt("volver");
    sig.onclick = () => {
      audioInicia();
      sigueResultado();
    };
    if (rep) {
      rep.textContent = Tt("repetir") + (rally ? " (" + Tt("intentos") + " " + S.vidas + ")" : "");
      rep.onclick = () => {
        audioInicia();
        repiteEtapa();
      };
    }
  }
  function repiteEtapa() {
    if (S.fase !== "resultado" || (S.modo === "rally" && S.vidas <= 0)) return;
    if (S.modo === "rally") S.vidas--;
    const r = S.resultados.pop();
    if (r) S.total -= r.total;
    cargaEtapa(S.ei);
  }
  function sigueResultado() {
    if (S.fase !== "resultado") return;
    const ult = S.resultados[S.resultados.length - 1];
    if (S.modo === "rally" && ult && !ult.ok) finalRally();
    else if (S.modo === "rally" && S.ei < 3) {
      S.ei++;
      cargaEtapa(S.ei);
    } else if (S.modo === "rally") finalRally();
    else {
      manda({ t: "fin", v: Math.round(S.total) });
      menu();
    }
  }
  function podioHTML() {
    const ult = S.resultados[S.resultados.length - 1],
      mia = Math.min(3, Math.max(1, (ult && ult.pos) || 1)),
      col = (k) => "rgb(" + SKINS[k].c.join(",") + ")",
      otros = [0, 1, 2, 3].filter((k) => k !== S.skin).slice(0, 2),
      orden = [];
    let j = 0;
    for (let r = 1; r <= 3; r++) orden[r] = r === mia ? { k: S.skin, yo: true } : { k: otros[j++] };
    const paso = (r) =>
      '<div class="pd p' + r + (orden[r].yo ? " yo" : "") + '"><i style="background:' + col(orden[r].k) + '">' + (orden[r].yo ? "30" : "") + "</i><b>" + ord(r) + "</b></div>";
    return '<div class="podio" aria-hidden="true">' + paso(2) + paso(1) + paso(3) + "</div>";
  }
  /* foto de podio: tarjeta PNG 1200x675 dibujada en canvas 2D (sin red, sin datos personales) */
  function fotoPodio() {
    const W = 1200, H = 675, cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    const f = g.createLinearGradient(0, 0, 0, H);
    f.addColorStop(0, "#2a1740"); f.addColorStop(1, "#d98a3a");
    g.fillStyle = f; g.fillRect(0, 0, W, H);
    g.textAlign = "center"; g.fillStyle = "#fff";
    g.font = "900 64px system-ui,sans-serif"; g.fillText("DUSTY RUN", W / 2, 90);
    g.font = "700 30px system-ui,sans-serif"; g.fillStyle = "#ffd36a";
    g.fillText(Tt("total2") + ": " + Math.round(S.total) + " " + Tt("pts"), W / 2, 140);
    const ult = S.resultados[S.resultados.length - 1],
      mia = Math.min(3, Math.max(1, (ult && ult.pos) || 1)),
      otros = [0, 1, 2, 3].filter((k) => k !== S.skin).slice(0, 2),
      ord3 = [], hs = { 1: 230, 2: 170, 3: 120 }, xs = { 2: 330, 1: 600, 3: 870 };
    let j = 0;
    for (let r = 1; r <= 3; r++) ord3[r] = r === mia ? { k: S.skin, yo: true } : { k: otros[j++] };
    for (let r = 1; r <= 3; r++) {
      const h = hs[r], x = xs[r], y = 600 - h, o = ord3[r];
      g.fillStyle = "rgba(20,10,30,.85)"; g.fillRect(x - 110, y, 220, h);
      g.fillStyle = "rgb(" + SKINS[o.k].c.join(",") + ")";
      g.fillRect(x - 70, y - 90, 140, 80);
      g.fillStyle = "#111"; g.fillRect(x - 55, y - 80, 110, 28);
      g.fillStyle = "#fff"; g.font = "900 54px system-ui,sans-serif"; g.fillText(ord(r), x, y + 70);
      if (o.yo) { g.font = "800 28px system-ui,sans-serif"; g.fillStyle = "#ffd36a"; g.fillText("30", x, y - 58); g.lineWidth = 6; g.strokeStyle = "#ffd36a"; g.strokeRect(x - 110, y, 220, h); }
    }
    g.fillStyle = "rgba(255,255,255,.8)"; g.font = "600 22px system-ui,sans-serif";
    g.fillText("msgame · " + new Date().toISOString().slice(0, 10), W / 2, 650);
    return cv;
  }
  function guardaFoto() {
    try {
      fotoPodio().toBlob((b) => {
        if (!b) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(b); a.download = "dustyrun-podio.png";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }, "image/png");
    } catch (e) { logErr("foto", e); }
  }
  function finalRally() {
    S.fase = "final";
    {
      const tot = Math.round(S.total),
        pr = S.rec.rally;
      if (tot > 0 && (!pr || tot > pr.pts)) {
        S.rec.rally = { pts: tot, est: 0, p: 0 };
        try {
          localStorage.setItem("MSGAME_DUSTYRUN", JSON.stringify(S.rec));
        } catch (e) { logErr("catch", e); }
      }
    }
    const e = S.resultados.reduce((a, r) => a + r.estrellas, 0);
    $("final").innerHTML =
      '<div class="rcaja"><h2>' +
      Tt("total2") +
      '</h2><div class="rtot">' +
      Math.round(S.total) +
      " <small>" +
      Tt("pts") +
      '</small></div><div class="rst big">' +
      Array.from({ length: 12 }, (_, i) => '<i class="' + (i < e ? "on" : "") + '">★</i>').join("") +
      '</div><ul class="rl">' +
      S.resultados
        .map(
          (r, i) =>
            "<li><span>" + nomE(PS.ETAPAS[i]) + "</span><b>" + r.total + " · " + "★".repeat(r.estrellas) + "</b></li>",
        )
        .join("") +
      "</ul>" +
      podioHTML() +
      (S.rec.rally && S.rec.rally.pts ? '<p class="rn">' + Tt("mejorR") + ": " + S.rec.rally.pts + "</p>" : "") +
      '<div class="rbts"><button id="btnOtra" type="button" class="boton tv-focusable">' +
      Tt("otra") +
      '</button><button id="btnFoto" type="button" class="boton sec tv-focusable">📷 ' +
      Tt("foto") +
      '</button><button id="btnMenu" type="button" class="boton sec tv-focusable">' +
      Tt("volver") +
      "</button></div></div>";
    panel("final");
    $("btnOtra").onclick = () => {
      empezar("rally", 0);
    };
    $("btnFoto").onclick = guardaFoto;
    $("btnMenu").onclick = () => {
      if (EMB) manda({ t: "fin", v: Math.round(S.total) });
      menu();
    };
    setTimeout(() => {
      try {
        $("btnOtra").focus();
      } catch (e) { logErr("catch", e); }
    }, 80);
    manda({ t: "fin", v: Math.round(S.total) });
  }

  /* ---------- bucle ---------- */
  let RAF = 0;
  function destruye() {
    cancelAnimationFrame(RAF);
    try {
      R.dispose();
      R.forceContextLoss();
    } catch (e) {
      logErr("destruye", e);
    }
  }
  addEventListener("pagehide", destruye);
  let ant = performance.now(),
    acc = 0,
    fpsE = 1 / 60,
    fpsT = 0;
  function bucleP(ahora) {
    RAF = requestAnimationFrame(bucleP);
    let dt = Math.min(0.05, (ahora - ant) / 1000);
    ant = ahora;
    if (!R) return;
    fpsE = fpsE * 0.95 + dt * 0.05;
    fpsT += dt;
    if (fpsT > 2.5 && !LITE) {
      fpsT = 0;
      if (S.sombra === false && (S.reOn || 0) < 2) {
        // histéresis: si va sobrado de fps un buen rato, las sombras vuelven (máx. 2 veces)
        S.buenFps = fpsE < 0.017 ? (S.buenFps || 0) + 1 : 0;
        if (S.buenFps >= 6) {
          S.sombra = true;
          S.malFps = 0;
          S.buenFps = 0;
          S.reOn = (S.reOn || 0) + 1;
          R.shadowMap.enabled = true;
          esc.traverse((o) => {
            if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => (m.needsUpdate = true));
          });
        }
      }
      if (fpsE > 0.03 && S.dpr > 0.8) {
        S.dpr = Math.max(0.75, S.dpr - 0.25);
        tam();
      } else if (fpsE > 0.03 && S.dpr <= 0.8 && S.sombra !== false) {
        if ((S.malFps = (S.malFps || 0) + 1) >= 3) {
          S.sombra = false;
          R.shadowMap.enabled = false;
          esc.traverse((o) => {
            if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => (m.needsUpdate = true));
          });
        }
      } else if (fpsE < 0.0195 && S.dpr < Math.min(DPRMAX, devicePixelRatio || 1)) {
        S.malFps = 0;
        S.dpr = Math.min(DPRMAX, S.dpr + 0.25);
        tam();
      }
    }
    if (S.fase !== "carrera" || S.pausa) entrada(dt); // mando en menú, resultados y pausa
    if (S.fase === "carga" || S.fase === "menu" || !c) {
      if (esc && cam && S.fase !== "carga") R.render(esc, cam);
      audioActualiza(dt);
      return;
    }
    if (S.pausa) {
      R.render(esc, cam);
      return;
    }
    if (S.fase === "cuenta") {
      cuentaT += dt;
      const n = 3 - Math.floor(cuentaT / 0.9);
      const e = $("cuenta");
      const txt = cuentaT < 2.7 ? String(Math.max(1, n)) : Tt("ya");
      if (e.textContent !== txt) {
        e.textContent = txt;
        e.className = "on " + (cuentaT < 2.7 ? "" : "go");
        if (cuentaT >= 2.7) una("acel", 0.8);
        else una("moneda", 0.6, 0.8);
      }
      if (cuentaT > 3.5) {
        e.className = "";
        S.fase = "carrera";
      }
      camaraFija(dt);
      dibuja(dt, true);
      return;
    }
    acc += dt;
    while (acc >= 1 / 60) {
      acc -= 1 / 60;
      const i = entrada(1 / 60);
      J.mueveDin(O, c, P, def, 1 / 60);
      const dato = S.fase === "carrera" || S.fase === "meta" ? i : { steer: 0, gas: 0, brake: true };
      J.paso(c, dato, P, def, O, 1 / 60, ev);
      for (const r of rivales) {
        const q = r.c,
          corre = S.fase === "carrera" || S.fase === "meta";
        r.ev.length = 0;
        J.paso(q, corre && !q.fin ? J.piloto(q, P, O, def, cl(r.niv + cl((c.s - q.s) / 140, -0.12, 0.12), 0.5, 0.95)) : { steer: 0, gas: 0, brake: true }, P, def, r.O, 1 / 60, r.ev);
      }
      if (S.fase === "carrera" && c.t > 0) contactoRivales();
      if (S.fase === "carrera" && c.t > 0) {
        S.tCarrera += 1 / 60;
        if ((S.gf = (S.gf || 0) + 1) % 3 === 0 && S.fRec.length < 11000)
          S.fRec.push(c.x * 10, c.z * 10, c.y * 10, c.hd * 1000);
      }
    }
    procesaEventos();
    const resto = def.limite + c.reloj - S.tCarrera;
    $("hReloj").textContent = fmt(resto);
    $("hReloj").classList.toggle("bajo", resto < 10);
    $("hKmh").textContent = Math.round(c.spd * 3.6);
    $("hNitro").style.width = Math.round(c.nit * 100) + "%";
    $("hNitro").classList.toggle("on", !!c.turbo);
    $("hProg").style.width = Math.min(100, (c.s / (P.L - 62)) * 100) + "%";
    pts();
    if ((S.fcount = (S.fcount || 0) + 1) % 6 === 0) {
      retosVivos();
      mapaDibuja();
    }
    if (S.fase === "carrera") {
      if (c.fin) {
        S.fase = "meta";
        S.tMeta = 0;
        msg(Tt("fin"), "gran");
        una("moneda", 1, 1.3);
        manda({ t: "pts", v: Math.round(S.total) });
      } else if (resto <= 0) {
        S.fase = "meta";
        S.tMeta = 0;
        S.agot = true;
        msg(Tt("agotado"), "gran");
        c.fin = true;
        c.tFin = S.tCarrera;
      }
    }
    if (S.fase === "meta") {
      S.tMeta += dt;
      if (S.tMeta > 3.2) terminaEtapa(!S.agot);
    }
    if (S.fase === "resultado") S.espera -= dt;
    camara(dt);
    dibuja(dt, false);
    audioActualiza(dt);
  }
  function camaraFija(dt) {
    const f = [Math.sin(c.hd), Math.cos(c.hd)];
    cam.position.set(c.x - f[0] * 8 + Math.cos(c.hd) * 2.4, c.y + 3.1, c.z - f[1] * 8 - Math.sin(c.hd) * 2.4);
    cam.lookAt(c.x + f[0] * 3, c.y + 1.2, c.z + f[1] * 3);
    cam.fov = 58;
    cam.updateProjectionMatrix();
  }
  function angd(a, b) {
    return Math.atan2(Math.sin(a - b), Math.cos(a - b));
  }
  function camara(dt) {
    const v = c.spd,
      f = [Math.sin(c.hd), Math.cos(c.hd)],
      vang = v > 3 ? Math.atan2(c.vx, c.vz) : c.hd;
    camHd += angd(c.hd + angd(vang, c.hd) * 0.4, camHd) * Math.min(1, dt * 5.5);
    const atras = 7.4 + cl(v / 38, 0, 1) * 1.6 + (c.turbo ? 0.9 : 0),
      alto = 2.85 + cl(v / 38, 0, 1) * 0.4,
      tx0 = c.x - Math.sin(camHd) * atras,
      tz0 = c.z - Math.cos(camHd) * atras;
    // la cámara no entra en las casas: en el pueblo se queda dentro de la calle (calzada + acera)
    let tx = tx0,
      tz = tz0;
    if (def && def.id === "pueblo") {
      const pr = P.proy(tx0, tz0, c.s),
        lim = P.mitad + 1.0;
      if (Math.abs(pr.d) > lim) {
        const q = P.mundo(pr.s, pr.d > 0 ? lim : -lim);
        tx = q.x;
        tz = q.z;
      }
    }
    camY += (c.y + alto - camY) * Math.min(1, dt * (c.air ? 2.2 : 6));
    const sh = shake > 0.01 && !RM ? shake : 0;
    cam.position.set(
      tx + (Math.random() - 0.5) * sh,
      camY + (Math.random() - 0.5) * sh * 0.7,
      tz + (Math.random() - 0.5) * sh,
    );
    cam.lookAt(c.x + Math.sin(camHd) * 11, Math.max(camY - 1.7, c.y + 1.0), c.z + Math.cos(camHd) * 11);
    cam.rotation.z += -(c.yaw || 0) * 0.045 * cl(v / 30, 0, 1);
    shake *= Math.pow(0.02, dt);
    const tf = fovBase + cl(v / 38, 0, 1.3) * 9 + (c.turbo ? 9 : 0);
    fovAct += (tf - fovAct) * Math.min(1, dt * 4);
    if (Math.abs(cam.fov - fovAct) > 0.05) {
      cam.fov = fovAct;
      cam.updateProjectionMatrix();
    }
  }

  /* contacto con los rivales: se separan, intercambian velocidad a lo largo de la normal y suena un golpe suave (sin perder puntos) */
  function contactoRivales() {
    for (const r of rivales) {
      const q = r.c;
      let dx = c.x - q.x,
        dz = c.z - q.z;
      const fx = Math.sin(c.hd),
        fz = Math.cos(c.hd),
        along = -(dx * fx + dz * fz),
        lat = -(dx * fz - dz * fx) * -1;
      const e = Math.hypot(along / 4.3, lat / 1.95);
      if (e >= 1) continue;
      const dist = Math.hypot(dx, dz) || 1e-3;
      dx /= dist;
      dz /= dist;
      const prof = (1 - e) * 1.2;
      c.x += dx * prof * 0.5;
      c.z += dz * prof * 0.5;
      q.x -= dx * prof * 0.5;
      q.z -= dz * prof * 0.5;
      const vn = (c.vx - q.vx) * dx + (c.vz - q.vz) * dz;
      if (vn < 0) {
        const j = -vn * 0.55,
          imp = (k, sg) => {
            const sn = Math.sin(k.hd),
              cs = Math.cos(k.hd);
            k.vf = (k.vf || 0) + sg * j * (dx * sn + dz * cs);
            k.vr = (k.vr || 0) + sg * j * (-dx * cs + dz * sn);
          };
        imp(c, 1);
        imp(q, -1);
        c.vf *= 0.99;
        if (-vn > 2.2 && (S.tContacto || 0) < S.tCarrera - 0.6) {
          S.tContacto = S.tCarrera;
          shake = Math.max(shake, Math.min(0.5, -vn * 0.06));
          una("choque", Math.min(0.45, -vn * 0.05), 1.3 + Math.random() * 0.3);
          IN.vib = 0.5;
        }
      }
    }
  }
  function procesaEventos() {
    for (const e of ev) {
      if (e.t === "choque") {
        shake = Math.max(shake, 0.25 + e.f * 0.8);
        una("choque", 0.5 + e.f * 0.6, 0.85 + Math.random() * 0.3);
        chispas(e);
        if (e.k === "vaca") msg(Tt("vaca"), "mal");
        else msg(Tt("choque"), "mal");
        IN.vib = 1;
        try {
          navigator.vibrate && navigator.vibrate(60);
        } catch (x) { logErr("vibrate", x); }
        if (e.k === "policia") una("cristal", 0.35);
      } else if (e.t === "aterriza") {
        shake = Math.max(shake, Math.min(1, e.f / 12));
        if (e.salto) {
          msg(Tt("salto"), "bien");
          polvoSalto();
        }
        una("frena", Math.min(0.7, e.f / 14), 1.6);
      } else if (e.t === "puerta") {
        msg(Tt("puerta") + " +" + e.bonus + " " + Tt("segs"), "bien");
        una("moneda", 0.9, 1.2);
        $("hReloj").classList.add("plus");
        setTimeout(() => $("hReloj").classList.remove("plus"), 700);
      } else if (e.t === "pick") {
        if (e.k === "rayo") {
          msg(Tt("rayo"), "bien");
          una("acel", 0.5, 1.5);
        } else if (e.k === "billete") una("moneda", 0.5, 1 + Math.random() * 0.3);
        else if (e.k === "copa") {
          msg(Tt("copa") + " +500", "bien");
          una("moneda", 1, 0.9);
        }
      } else if (e.t === "pad") {
        msg(Tt("cinta"), "bien");
        una("acel", 0.7, 1.2);
      } else if (e.t === "turbo") una("acel", 0.5, 1.35);
      else if (e.t === "despega") {
        una("acel", 0.2, 2);
      }
    }
    ev.length = 0;
    if (c.drift && c.driftT > 1.0 && S.fase === "carrera") {
      const t = "x" + c.driftCombo.toFixed(1);
      if ($("hDer").dataset.v !== t) {
        $("hDer").dataset.v = t;
      }
      $("hDer").textContent = Tt("derrape") + " " + Math.round(c.driftPts) + " " + t;
      $("hDer").classList.add("on");
    } else $("hDer").classList.remove("on");
  }
  function chispas(e) {
    const p = polvo;
    for (let i = 0; i < 14; i++)
      p.emite(
        c.x + Math.sin(c.hd) * 2,
        c.y + 0.8,
        c.z + Math.cos(c.hd) * 2,
        (Math.random() - 0.5) * 9,
        2 + Math.random() * 6,
        (Math.random() - 0.5) * 9,
        1,
        0.85,
        0.45,
        0.25,
        0.05,
        0.5 + Math.random() * 0.4,
        1,
        12,
      );
    for (let i = 0; i < 8; i++)
      p.emite(
        c.x + Math.sin(c.hd) * 2,
        c.y + 0.6,
        c.z + Math.cos(c.hd) * 2,
        (Math.random() - 0.5) * 5,
        1 + Math.random() * 2,
        (Math.random() - 0.5) * 5,
        0.62,
        0.52,
        0.4,
        1.4,
        3,
        1.2,
        0.55,
        0,
      );
  }
  function polvoSalto() {
    for (let i = 0; i < 22; i++)
      polvo.emite(
        c.x + (Math.random() - 0.5) * 2,
        c.y + 0.25,
        c.z + (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 8,
        0.6 + Math.random() * 1.5,
        (Math.random() - 0.5) * 8,
        ...polvoC(),
        1.2,
        4,
        1.4 + Math.random(),
        0.7,
        0,
      );
  }
  const polvoC = () => {
    const k = W.A.polvo,
      cc = new T.Color(k).lerp(new T.Color(0xfff0d0), 0.38);
    return [cc.r, cc.g, cc.b];
  };

  function dibuja(dt, quieto) {
    const t = performance.now() / 1000; // coche
    for (const r of rivales) {
      const q = r.c;
      r.g.position.set(q.x, q.y, q.z);
      r.g.rotation.order = "YXZ";
      r.g.rotation.y = q.hd;
      r.g.rotation.z += (cl(-(q.yaw || 0) * q.spd * 0.0105, -0.14, 0.14) - r.g.rotation.z) * Math.min(1, dt * 8);
      r.ruedas.forEach((w) => (w.rotation.x += ((q.vf || 0) * dt) / 0.34));
      // sin colisión entre coches: el rival se oculta al cruzarse con el jugador o la cámara
      let solapa = false;
      if (c) {
        const ddx = q.x - c.x,
          ddz = q.z - c.z,
          along = ddx * Math.sin(c.hd) + ddz * Math.cos(c.hd),
          lat = ddx * Math.cos(c.hd) - ddz * Math.sin(c.hd);
        solapa = Math.hypot(along / 4.6, lat / 2.2) < 0.5;
      }
      const dc = cam ? Math.hypot(q.x - cam.position.x, q.z - cam.position.z) : 99;
      r.g.visible = !solapa && dc > 5.5;
    }
    if (S.fase === "carrera") {
      const pos = posicion();
      if (S.posAnt !== pos) {
        S.posAnt = pos;
        $("hPos").innerHTML = ord(pos) + "<small>" + Tt("pos") + " " + pos + "/" + (rivales.length + 1) + "</small>";
      }
    }
    if (ghM) {
      const d = S.gh[def.id].d,
        u = S.tCarrera * 20,
        i0 = Math.floor(u),
        n = d.length / 4 - 1;
      if (S.fase !== "carrera" || i0 >= n || i0 < 0) ghM.visible = false;
      else {
        const f = u - i0,
          a = i0 * 4,
          b = a + 4;
        ghM.visible = true;
        ghM.position.set(
          (d[a] + (d[b] - d[a]) * f) / 10,
          (d[a + 2] + (d[b + 2] - d[a + 2]) * f) / 10,
          (d[a + 1] + (d[b + 1] - d[a + 1]) * f) / 10,
        );
        let dh = d[b + 3] - d[a + 3];
        ghM.rotation.y = (d[a + 3] + dh * f) / 1000;
      }
    }
    coche.position.set(c.x, c.y, c.z);
    const pa = P.at(c.s - 2.2),
      pb = P.at(c.s + 2.2);
    let pitch = c.air ? -Math.atan2(c.vy, Math.max(8, c.vf || 8)) * 0.7 : -Math.atan2(pb.y - pa.y, 4.4);
    const acc = c.fin ? 0 : ((c.vf || 0) - (S.vfAnt || 0)) / Math.max(dt, 0.001);
    S.vfAnt = c.vf || 0;
    pitch += cl(-acc * 0.0016, -0.045, 0.06);
    const roll = -(c.yaw || 0) * c.spd * 0.0105 - (c.vr || 0) * 0.012;
    coche.rotation.order = "YXZ";
    coche.rotation.y = c.hd;
    coche.rotation.x += (pitch - coche.rotation.x) * Math.min(1, dt * 10);
    coche.rotation.z += (cl(roll, -0.14, 0.14) - coche.rotation.z) * Math.min(1, dt * 8);
    const rot = ((c.vf || 0) * dt) / 0.34;
    ruedas.forEach((w, i) => {
      w.rotation.x += rot;
      if (i < 2) w.rotation.y = -cl(IN.kS * 0.35 + (c.yaw || 0) * 0.1, -0.5, 0.5) * 1;
    });
    // luces de freno
    // partículas
    const sn = Math.sin(c.hd),
      cs = Math.cos(c.hd),
      rx = -cs,
      rz = sn;
    if (!quieto) {
      const grande = c.spd > 8 && !c.air,
        tasa = (c.spd / 38) * (c.sup === "hierba" ? 1.5 : 1) + c.slip * 1.5;
      const col = polvoC();
      for (const sg of [-1, 1]) {
        const wx = c.x + rx * sg * 0.9 - sn * 1.4,
          wz = c.z + rz * sg * 0.9 - cs * 1.4;
        // con pocos fps (dt grande) se emiten varias a la vez: el polvo no depende de la tasa de cuadros
        const nP = grande ? Math.min(14, tasa * 210 * dt) : 0;
        for (let q = 0, nq = Math.floor(nP) + (Math.random() < nP - Math.floor(nP) ? 1 : 0); q < nq; q++)
          polvo.emite(
            wx,
            c.y + 0.15,
            wz,
            (Math.random() - 0.5) * 1.6 - c.vx * 0.08,
            0.5 + Math.random() * 1.2,
            (Math.random() - 0.5) * 1.6 - c.vz * 0.08,
            col[0],
            col[1],
            col[2],
            1.5,
            8 + c.slip * 6,
            1.2 + Math.random() * 1.1,
            0.88 + Math.min(0.1, c.slip),
            0,
          );
        if (grande && c.slip > 0.22) {
          for (let k = 0; k < 2; k++)
            if (Math.random() < 70 * dt)
              polvo.emite(
                wx,
                c.y + 0.2,
                wz,
                (Math.random() - 0.5) * 7,
                2.5 + Math.random() * 4.5,
                (Math.random() - 0.5) * 7 - sn * 3,
                0.2,
                0.13,
                0.07,
                0.16,
                0.06,
                0.9,
                1,
                16,
              );
        }
        if (grande && c.slip > 0.22 && Math.random() < 50 * dt)
          polvo.emite(
            wx,
            c.y + 0.1,
            wz,
            (Math.random() - 0.5) * 3,
            1.5 + Math.random() * 2,
            (Math.random() - 0.5) * 3,
            0.16,
            0.1,
            0.06,
            0.25,
            0.12,
            0.6,
            0.9,
            9,
          );
        if (!c.air && c.slip > 0.2 && c.spd > 8 && c.sup !== "hierba")
          huellas.marca(sg > 0 ? 1 : 0, wx, c.y, wz, rx, rz, Math.min(1, (c.slip - 0.1) * 2.5));
        else huellas.corta();
      }
      if (c.turbo)
        for (const sg of [-1, 1])
          polvo.emite(
            c.x + rx * sg * 0.5 - sn * 2.25,
            c.y + 0.5,
            c.z + rz * sg * 0.5 - cs * 2.25,
            -c.vx * 0.1 + (Math.random() - 0.5),
            0.2,
            -c.vz * 0.1 + (Math.random() - 0.5),
            1,
            0.55 + Math.random() * 0.25,
            0.1,
            1.2,
            0.2,
            0.22 + Math.random() * 0.12,
            0.95,
            0,
          );
    }
    polvo.actualiza(dt);
    if (nieve) {
      nieve.actualiza(dt);
      if (Math.random() < 90 * dt)
        nieve.emite(
          cam.position.x + (Math.random() - 0.5) * 40,
          cam.position.y + 12 + Math.random() * 6,
          cam.position.z + (Math.random() - 0.5) * 40,
          (Math.random() - 0.5) * 1.5 + 1.5,
          -4 - Math.random() * 2,
          (Math.random() - 0.5) * 1.5,
          1,
          1,
          1,
          0.5,
          0.5,
          4,
          0.85,
          0,
        );
    }
    // mundo
    const s = c.s;
    W.disp.forEach((d) => d.actualiza(s, 70, 330));
    OB.actualiza(c, dt, t, cam);
    if (W.molino) W.molino.rotation.z += dt * 0.4;
    W.nubes.forEach((n, i) => {
      n.position.x += Math.sin(i) * dt * 2;
    });
    // sol y sombra siguen al coche
    W.dl.position.set(c.x + W.solDir.x * 80, c.y + W.solDir.y * 80, c.z + W.solDir.z * 80);
    W.dl.target.position.set(c.x, c.y, c.z);
    W.cielo.position.copy(cam.position);
    if (W.faldon) W.faldon.position.set(c.x, c.y - 5, c.z);
    polvo.m.uniforms.px.value = (innerHeight / 900) * S.dpr;
    if (nieve) nieve.m.uniforms.px.value = (innerHeight / 900) * S.dpr;
    R.render(esc, cam);
  }

  /* ---------- arranque ---------- */
  window.MSBOT = () => {
    if (!c || S.fase === "menu" || S.fase === "resultado") return { x: 0.5, y: 0.5, f: 1, cada: 900 };
    const i = J.piloto(c, P, O, def, 0.85);
    return { x: 0.5 + i.steer / 2.7, y: 0.5, d: !!i.nitro, f: i.rafaga ? 1 : 0, cada: 900 };
  };
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname))
    window.DUSTY = {
      get R() {
        return R;
      },
      get rivales() {
        return rivales;
      },
      finalRally,
      S,
      J,
      PS,
      get c() {
        return c;
      },
      get P() {
        return P;
      },
      get O() {
        return O;
      },
      get W() {
        return W;
      },
      empezar,
      cargaEtapa,
      menu,
      get cam() {
        return cam;
      },
      get coche() {
        return coche;
      },
      bot: true,
    };
  window.DR_LOGO = new Image();
  window.DR_LOGO.src = "../juegos/dustyrun/titulo.webp?v=19.4";
  const recursos = Promise.all([
    document.fonts && document.fonts.load("40px RS").catch(() => 0),
    new Promise((ok) => {
      const l = window.DR_LOGO;
      if (l.complete) ok();
      else {
        l.onload = l.onerror = () => ok();
      }
    }),
  ]);
  function arranca() {
    iniciaRender();
    document.querySelectorAll("[data-t]").forEach((e) => {
      e.textContent = Tt(e.dataset.t);
    });
    menu();
    const e = Q.get("etapa"),
      qi = PS.ETAPAS.findIndex((x) => x.id === e);
    if (qi >= 0 && (estTotal() >= [0, 1, 3, 5][qi] || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) empezar("etapa", qi);
    RAF = requestAnimationFrame(bucleP);
    $("bPausa").onclick = () => pausa(true);
    $("bCont").onclick = () => pausa(false);
    $("bSalir").onclick = () => {
      manda({ t: "fin", v: Math.round(S.total + (S.pts || 0)) });
      S.pausa = false;
      $("pausa").classList.remove("on");
      if (!EMB) menu();
      else S.fase = "salida";
    };
    const hold = (id, k) => {
      const e = $(id);
      const on = (ev2) => {
          ev2.preventDefault();
          audioInicia();
          IN[k] = true;
          e.classList.add("on");
        },
        off = () => {
          IN[k] = false;
          e.classList.remove("on");
        };
      e.addEventListener("pointerdown", on);
      e.addEventListener("pointerup", off);
      e.addEventListener("pointerleave", off);
      e.addEventListener("pointercancel", off);
    };
    hold("bNitro", "btnNitro");
    hold("bFreno", "btnFreno");
  }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", arranca);
  else arranca();
})();
