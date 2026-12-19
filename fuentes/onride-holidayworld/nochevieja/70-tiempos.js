
    /* =====================================================================================================
       LÍNEA DE TIEMPO · embarque + una curva propia por ciudad (en coordenadas de esa ciudad).
       ===================================================================================================== */
    const T_EMB = EMBARQUE.dur, T_PORTAL = .62, PA0 = new T.Vector3();
    let tAc = T_EMB;
    DEFS.forEach((d, i) => {
      d.i = i; d.curva = new T.CatmullRomCurve3(d.camino.map(p => new T.Vector3(p[0], p[1], p[2])), false, 'centripetal');
      d.largo = d.curva.getLength(); d.t0 = tAc; tAc += d.dur;
      d.pasillo = []; for (let k = 0; k <= 90; k++) { const p = d.curva.getPointAt(k / 90); d.pasillo.push([p.x, p.y, p.z]); }
    });
    /* paradas: tramo de la curva (entre dos puntos del camino) que se recorre muy despacio durante una parte del tiempo */
    DEFS.forEach(d => { const q = d.paradas; if (!q) return;
      const uDePunto = idx => { const c = d.camino[idx]; let mu = 0, md = 1e9; for (let k = 0; k <= 600; k++) { d.curva.getPointAt(k / 600, PA0); const dd = Math.hypot(PA0.x - c[0], PA0.y - c[1], PA0.z - c[2]); if (dd < md) { md = dd; mu = k / 600; } } return mu; };
      const uA = uDePunto(q.i0), uB = uDePunto(q.i1), N = 400, cruda = k => k < q.k0 ? uA * k / q.k0 : k < q.k1 ? uA + (uB - uA) * (k - q.k0) / (q.k1 - q.k0) : uB + (1 - uB) * (k - q.k1) / (1 - q.k1), tab = [];
      for (let i = 0; i <= N; i++) { let s = 0, n = 0; for (let j = -24; j <= 24; j++) { s += cruda(cl((i + j) / N, 0, 1)); n++; } tab.push(s / n); }
      tab[0] = 0; tab[N] = 1; d.ritmo = k => { const x = cl(k, 0, 1) * N, i = Math.min(N - 1, Math.floor(x)); return tab[i] + (tab[i + 1] - tab[i]) * (x - i); }; });
    const DUR = tAc, ULT = DEFS.length - 1;
    const PA = new T.Vector3(), PB = new T.Vector3();
    /* avance por la curva: velocidad casi constante con arranque y llegada suaves (la última ciudad frena hasta posarse) */
    const uDe = (d, tl) => { const k = cl(tl / d.dur, 0, 1); return d.ritmo ? d.ritmo(k) : d.i === ULT ? 1 - Math.pow(1 - k, 1.7) : k; };
    const cualEs = t => { let i = 0; for (let k = 0; k < DEFS.length; k++) if (t >= DEFS[k].t0) i = k; return i; };
