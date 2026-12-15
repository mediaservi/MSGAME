/* MSGAME · MSXR · todos los juegos en gafas de realidad virtual (WebXR: Meta Quest, Pico, Vision Pro, Android XR, PC VR) · v52.3 · GPL-3.0 · mediaservi.com

   Capa común, igual para todos los juegos (fase 1 del plan «MSGAME en gafas»):
   · Dentro de las gafas, el juego sale en una PANTALLA GIGANTE delante (curva, como un cine) o ENVOLVENTE de 180°, en el escenario de MSGAME
     (cielo morado, sol, rejilla y montañas) con Mevi al lado, igual que el menú de OnRide.
   · Se juega apuntando con el mando o con la mano: el rayo hace de ratón (gatillo o pellizco = clic, mantener = arrastrar).
     El joystick son las flechas, A/X es Enter y B/Y es Escape (pausa). Bajo la pantalla, una consola con PAUSA, PANTALLA y SALIR.
   · Lo que se ve en la pantalla es la imagen del juego: sus lienzos y vídeos, también los de los borradores que van en un iframe.
     Los textos y botones hechos con HTML encima del juego no se ven dentro de las gafas (fase 2, juego a juego).

   Por qué hay un parche de requestAnimationFrame: dentro de una sesión de gafas el navegador deja de dar fotogramas a la página
   (en las Quest, window.requestAnimationFrame se para) y los juegos se congelarían. Cada página (la sala y cada borrador) carga este
   archivo lo primero; el parche guarda cada petición y la sirve quien llegue antes: el navegador o el bucle de las gafas. Fuera de las
   gafas se comporta exactamente igual que el original.

   MSXR.soporta()  → Promise<bool>
   MSXR.entra()    → abre las gafas (llamar dentro de un toque o clic: la sesión se pide en el mismo gesto)
   MSXR.activo     → la sesión en curso o null */
(function () {
  'use strict';
  const W = window;
  if (W.MSXR) return;

  /* ---------- 1. requestAnimationFrame que también corre dentro de las gafas ---------- */
  function parchea(w) {
    try {
      if (!w || w.__msxrRAF || typeof w.requestAnimationFrame !== 'function') return;
      const orig = w.requestAnimationFrame.bind(w), canc = w.cancelAnimationFrame.bind(w), pend = new Map(); let n = 0;
      w.requestAnimationFrame = cb => { const id = ++n, p = { cb, oid: 0 }; p.oid = orig(t => { if (pend.get(id) !== p) return; pend.delete(id); cb(t); }); pend.set(id, p); return id; };
      w.cancelAnimationFrame = id => { const p = pend.get(id); if (!p) return; pend.delete(id); try { canc(p.oid); } catch (e) {} };
      w.__msxrRAF = { tick() { if (!pend.size) return; const t = w.performance.now(), L = [...pend]; L.forEach(([id, p]) => { if (pend.get(id) !== p) return; pend.delete(id); try { canc(p.oid); } catch (e) {} try { p.cb(t); } catch (e) { try { w.console.error(e); } catch (x) {} } }); } };
    } catch (e) {}
  }
  parchea(W);
  /* En unas gafas, los lienzos WebGL guardan su último fotograma: los menús 3D que solo se repintan al cambiar algo (la sala) saldrían en negro en la pantalla de las gafas */
  let gafasUA = false; try { gafasUA = /OculusBrowser|Quest|Pico|Wolvic|VRBrowser|Android XR|Galaxy XR/i.test(navigator.userAgent) || W.localStorage.getItem('MSXR_PRESERVA') === '1'; } catch (e) {}
  /* y cada lienzo apunta qué contexto tiene (2d o WebGL), para no tener que leerlo después */
  try { const P = W.HTMLCanvasElement.prototype, gc = P.getContext; if (!gc.__msxr) { P.getContext = function (t, o) { if (gafasUA && /^(webgl2?|experimental-webgl)$/.test(t)) o = Object.assign({}, o || {}, { preserveDrawingBuffer: true }); const c = gc.call(this, t, o); if (c && !this.__msxrCtx) this.__msxrCtx = t; return c; }; P.getContext.__msxr = 1; } } catch (e) {}
  const MSXR = W.MSXR = { parchea, activo: null };
  let soportaP = null;
  /* v52.3 · «hay gafas» solo en gafas o PC VR de verdad: un móvil o tableta normal (Chrome con ARCore o WebXR emulado dicen que sí a immersive-vr) NO cuenta.
     Gafas = navegador de Quest, Pico, Wolvic, Vive, Lynx o Android XR, o un ordenador que no sea táctil de bolsillo. ?gafas=1 lo fuerza (también desde la página madre); ?gafas=0 lo apaga. */
  const UA = navigator.userAgent || '';
  const navGafas = /OculusBrowser|Quest|Pico|Wolvic|VRBrowser|Android XR|Galaxy XR|VIVE|Lynx|Mobile VR/i.test(UA);
  const movilNormal = !navGafas && (/Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle/i.test(UA) || (navigator.userAgentData && navigator.userAgentData.mobile === true));
  const forzado = () => { let v = ''; try { v = (location.search.match(/[?&]gafas=(\d)/) || [])[1] || (W.parent !== W && (W.parent.location.search.match(/[?&]gafas=(\d)/) || [])[1]) || ''; } catch (e) {} return v; };
  MSXR.esMovilNormal = movilNormal;
  MSXR.soporta = () => soportaP || (soportaP = (() => { const f = forzado(); if (f === '0') return Promise.resolve(false); if (f === '1') return Promise.resolve(true);
    if (movilNormal || !(navigator.xr && navigator.xr.isSessionSupported)) return Promise.resolve(false);
    return navigator.xr.isSessionSupported('immersive-vr').catch(() => false); })());

  /* (arriba, para que también la tengan los borradores dentro de un iframe) */
  let arriba = false; try { arriba = W.top === W; } catch (e) {}
  if (!arriba) return;   /* en un iframe (borradores) solo hace falta el parche */

  /* ---------- 2. utilidades ---------- */
  const yo = (document.currentScript && document.currentScript.src) || new URL('lib/msxr.js', location.href).href;
  const URLDE = r => new URL(r, yo).href, RAIZ = URLDE('../');
  const sc = (u, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = () => ko(new Error(u)); document.head.appendChild(e); });
  const LANG = () => { let l = ''; try { l = (localStorage.getItem('LANG') || '').replace(/"/g, ''); } catch (e) {} l = (l || document.documentElement.lang || 'es').slice(0, 2).toLowerCase(); return /^(es|en|ca)$/.test(l) ? l : 'es'; };
  const TXT = {
    es: { boton: 'GAFAS VR', invita: 'Pulsa aquí para jugar dentro de las gafas', pausa: 'PAUSA', cine: 'PANTALLA: CINE', env: 'PANTALLA: 180°', salir: 'SALIR', ayuda: 'Apunta y pulsa el gatillo (o pellizca) · joystick = flechas · A = OK · B = pausa', no: 'No se han podido abrir las gafas' },
    en: { boton: 'VR HEADSET', invita: 'Tap here to play inside the headset', pausa: 'PAUSE', cine: 'SCREEN: CINEMA', env: 'SCREEN: 180°', salir: 'EXIT', ayuda: 'Point and pull the trigger (or pinch) · stick = arrows · A = OK · B = pause', no: 'The headset could not be opened' },
    ca: { boton: 'ULLERES VR', invita: 'Prem aquí per jugar dins de les ulleres', pausa: 'PAUSA', cine: 'PANTALLA: CINEMA', env: 'PANTALLA: 180°', salir: 'SORTIR', ayuda: 'Apunta i prem el gallet (o pessiga) · joystick = fletxes · A = OK · B = pausa', no: "No s'han pogut obrir les ulleres" } };
  const tx = k => (TXT[LANG()] || TXT.es)[k];

  /* ventanas de la página: la sala y sus iframes del mismo origen (borradores y juegos dentro de juegos) */
  function ventanas() { const L = [W]; const mira = (d, p) => { if (p > 3) return; d.querySelectorAll('iframe').forEach(f => { try { const w = f.contentWindow, d2 = f.contentDocument; if (!w || !d2) return; parchea(w); L.push(w); mira(d2, p + 1); } catch (e) {} }); }; mira(document, 0); return L; }

  /* ---------- 3. la imagen del juego: lienzos y vídeos visibles, en su orden de capas ---------- */
  const zDe = (el, w) => { let z = 0; for (let e = el; e && e.nodeType === 1 && e !== e.ownerDocument.body; e = e.parentElement) { const cs = w.getComputedStyle(e); if (cs.position !== 'static' && cs.zIndex !== 'auto') z = +cs.zIndex || 0; } return z; };
  const sucio = new WeakMap();   /* lienzos o vídeos de otro dominio sin permiso: no se pueden pintar en la textura */
  function limpio(el) { const v = sucio.get(el), ahora = performance.now(); if (v && (v.gl || ahora - v.t < (v.ok ? 10000 : 15000))) return v.ok; let ok = true;
    /* un lienzo WebGL nunca se mancha (WebGL no acepta texturas de otro dominio sin permiso) y leerlo para comprobarlo frena la GPU de las gafas */
    if (el.tagName === 'CANVAS') { const tc = el.__msxrCtx; if (!tc) return false; /* sin contexto todavía: en blanco */ if (tc !== '2d') { sucio.set(el, { ok: true, gl: true, t: ahora }); return true; } }
    try { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(el, 0, 0, 1, 1); x.getImageData(0, 0, 1, 1); } catch (e) { ok = !(e && e.name === 'SecurityError'); }
    sucio.set(el, { ok, t: ahora }); return ok; }
  /* medios (lienzos y vídeos) de un elemento y sus descendientes; los iframes del mismo origen, con todo su contenido */
  function medios(x, raiz, w, ox, oy, k, prof, cuales) {   /* cuales: 'grandes' (fondo de la capa, antes del HTML), 'peques' (miniaturas dentro de menús, después) o todos */
    const L = []; let i = 0; const lista = /^(CANVAS|VIDEO|IFRAME)$/.test(raiz.tagName) ? [raiz] : raiz.querySelectorAll('canvas,video,iframe');
    lista.forEach(el => { i++; if (el.__msxr) return; let cs; try { cs = w.getComputedStyle(el); } catch (e) { return; } if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return;
      const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.right < 0 || r.bottom < 0 || r.left > w.innerWidth || r.top > w.innerHeight) return; if (cuales) { const g = r.width * r.height >= .2 * w.innerWidth * w.innerHeight; if ((cuales === 'grandes') !== g) return; } L.push({ el, r, cs, z: zDe(el, w), i }); });
    L.sort((a, b) => a.z - b.z || a.i - b.i);
    for (const o of L) { const el = o.el, r = o.r;
      if (el.tagName === 'IFRAME') { if (prof < 3) try { const d2 = el.contentDocument; if (d2) capa(x, d2, el.contentWindow, ox + r.left + el.clientLeft, oy + r.top + el.clientTop, k, prof + 1); } catch (e) {} continue; }
      if (el.tagName === 'VIDEO' && (el.readyState < 2 || !el.videoWidth)) continue;
      if (!limpio(el)) continue;
      const b = encaja(el, o.cs, (ox + r.left) * k, (oy + r.top) * k, r.width * k, r.height * k);
      try { x.globalAlpha = +o.cs.opacity || 1; x.drawImage(el, b[0], b[1], b[2], b[3]); } catch (e) {} }
    x.globalAlpha = 1; }
  function encaja(el, cs, dx, dy, dw, dh) { const nw = el.videoWidth || el.naturalWidth, nh = el.videoHeight || el.naturalHeight;
    if (nw && nh && /contain|cover/.test(cs.objectFit)) { const a = nw / nh, b = dw / dh, cub = cs.objectFit === 'cover';
      if ((a > b) !== cub) { const h2 = dw / a; dy += (dh - h2) / 2; dh = h2; } else { const w2 = dh * a; dx += (dw - w2) / 2; dw = w2; } }
    return [dx, dy, dw, dh]; }
  /* cada documento por capas (los hijos de <body> en su orden de z): primero sus lienzos y vídeos y encima su HTML pintado (menús, reglas, botones) */
  function capa(x, d, w, ox, oy, k, prof) {
    const b = d.body; if (!b) return; const R = []; let i = 0;
    for (const el of b.children) { i++; if (el.__msxr || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|LINK|META)$/.test(el.tagName)) continue; let cs; try { cs = w.getComputedStyle(el); } catch (e) { continue; }
      if (cs.display === 'none' || +cs.opacity === 0) continue; R.push({ el, z: cs.position !== 'static' && cs.zIndex !== 'auto' ? +cs.zIndex || 0 : 0, i }); }
    R.sort((a, c) => a.z - c.z || a.i - c.i);
    for (const o of R) { if (/^(CANVAS|VIDEO|IFRAME)$/.test(o.el.tagName)) { medios(x, o.el, w, ox, oy, k, prof); continue; } medios(x, o.el, w, ox, oy, k, prof, 'grandes'); htmlDe(x, o.el, w, ox, oy, k); medios(x, o.el, w, ox, oy, k, prof, 'peques'); } }

  /* ---------- 3 bis. el HTML pintado a mano en un lienzo (sin clonar la página: solo lo que se ve) ----------
     Fondos de color y degradados, bordes redondeados, imágenes, iconos SVG, textos y campos. Sin sombras ni pseudo-elementos.
     Cada capa se repinta como mucho 5 veces por segundo; entre medias se usa la copia. */
  const cacheHTML = new WeakMap(), imgs = new Map();
  function htmlDe(x, raiz, w, ox, oy, k) {
    let c = cacheHTML.get(raiz); const ahora = performance.now();
    if (!c || ahora - c.t > 200 || c.k !== k) { const r = raiz.getBoundingClientRect(), vx = Math.max(0, r.left), vy = Math.max(0, r.top), vw = Math.min(w.innerWidth, r.right) - vx, vh = Math.min(w.innerHeight, r.bottom) - vy;
      if (!c) { c = { cv: document.createElement('canvas') }; c.cv.__msxr = 1; cacheHTML.set(raiz, c); } c.t = ahora; c.k = k; c.x0 = vx; c.y0 = vy; c.vacio = true;
      if (vw > 2 && vh > 2) { const cw = Math.max(1, Math.round(vw * k)), ch = Math.max(1, Math.round(vh * k)); if (c.cv.width !== cw || c.cv.height !== ch) { c.cv.width = cw; c.cv.height = ch; }
        const cx = c.cv.getContext('2d'); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cw, ch); cx.setTransform(k, 0, 0, k, -vx * k, -vy * k); cx.globalAlpha = 1;
        const est = { n: 0, w, vw: w.innerWidth, vh: w.innerHeight }; try { nodo(cx, raiz, est, null); } catch (e) {} c.vacio = !est.n; } }
    if (!c.vacio) try { x.drawImage(c.cv, (ox + c.x0) * k, (oy + c.y0) * k); } catch (e) {} }
  const alfa = col => { const m = /rgba?\(([^)]+)\)/.exec(col || ''); if (!m) return col && col !== 'transparent' ? 1 : 0; const p = m[1].split(/[\s,\/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };
  const partes = s => { const L = []; let n = 0, a = 0; for (let i = 0; i < s.length; i++) { const ch = s[i]; if (ch === '(') n++; else if (ch === ')') n--; else if (ch === ',' && !n) { L.push(s.slice(a, i).trim()); a = i + 1; } } L.push(s.slice(a).trim()); return L.filter(Boolean); };
  function degradado(x, capaCss, r) {
    const m = /^(repeating-)?(linear|radial)-gradient\((.*)\)$/.exec(capaCss.trim()); if (!m) return null; const P = partes(m[3]); let ang = Math.PI, i0 = 0;
    if (m[2] === 'linear') { const d0 = P[0]; if (/deg|turn|rad$/.test(d0)) { ang = /turn$/.test(d0) ? parseFloat(d0) * 2 * Math.PI : /rad$/.test(d0) ? parseFloat(d0) : parseFloat(d0) * Math.PI / 180; i0 = 1; }
      else if (/^to /.test(d0)) { const t = d0.slice(3); ang = (/top/.test(t) ? (/left/.test(t) ? 315 : /right/.test(t) ? 45 : 0) : /bottom/.test(t) ? (/left/.test(t) ? 225 : /right/.test(t) ? 135 : 180) : /left/.test(t) ? 270 : 90) * Math.PI / 180; i0 = 1; } }
    else if (!/^(rgb|#|[a-z]+$)/i.test(P[0]) || /circle|ellipse|at /.test(P[0])) i0 = 1;
    const st = P.slice(i0).map(t => { const q = /^(rgba?\([^)]*\)|#[0-9a-f]+|[a-z]+)\s*(-?[\d.]+)?(%|px)?/i.exec(t); return q ? { c: q[1], p: q[2] === undefined ? null : q[3] === 'px' ? { px: +q[2] } : +q[2] / 100 } : null; }).filter(Boolean); if (!st.length) return null;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2; let g, L;
    if (m[2] === 'linear') { L = Math.abs(r.width * Math.sin(ang)) + Math.abs(r.height * Math.cos(ang)); const dx = Math.sin(ang) * L / 2, dy = -Math.cos(ang) * L / 2; g = x.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy); }
    else { L = Math.hypot(r.width, r.height) / 2; g = x.createRadialGradient(cx, cy, 0, cx, cy, L); }
    st.forEach((s, i) => { let p = s.p; if (p && typeof p === 'object') p = p.px / L; if (p === null) p = st.length > 1 ? i / (st.length - 1) : 0; try { g.addColorStop(Math.max(0, Math.min(1, p)), s.c); } catch (e) {} });
    g.primero = st[0].c; return g; }
  function imagen(u) { let o = imgs.get(u); if (!o) { o = new Image(); o.crossOrigin = 'anonymous'; o.decoding = 'async'; o.src = u; imgs.set(u, o); if (imgs.size > 300) imgs.delete(imgs.keys().next().value); } return o.complete && o.naturalWidth ? o : null; }
  function caja(x, r, cs) { const rad = v => { const n = parseFloat(v) || 0; return /%$/.test(v) ? n / 100 * Math.min(r.width, r.height) : n; };
    const R4 = [rad(cs.borderTopLeftRadius), rad(cs.borderTopRightRadius), rad(cs.borderBottomRightRadius), rad(cs.borderBottomLeftRadius)].map(v => Math.min(v, r.width / 2, r.height / 2));
    x.beginPath(); if (x.roundRect && R4.some(v => v > 0)) x.roundRect(r.left, r.top, r.width, r.height, R4); else x.rect(r.left, r.top, r.width, r.height); return R4; }
  function nodo(x, el, E, padre) {
    if (el.__msxr || el.id === 'msxrBtn') return; const tag = el.tagName; if (/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|CANVAS|VIDEO|IFRAME|AUDIO|LINK|META|HEAD|TITLE)$/i.test(tag)) return;
    const w = E.w, cs = w.getComputedStyle(el); if (cs.display === 'none') return; const op = +cs.opacity; if (op === 0) return;
    const r = el.getBoundingClientRect(), vis = cs.visibility !== 'hidden', dentro = r.right > 0 && r.bottom > 0 && r.left < E.vw && r.top < E.vh;
    if (cs.position === 'fixed' && padre && (r.width === 0 || !dentro) && !el.children.length) return;
    x.save(); if (op < 1) x.globalAlpha *= op; let txtCol = null;
    if (vis && dentro && r.width > 0 && r.height > 0) {
      const conMedios = [...el.querySelectorAll('canvas,video,iframe')].some(m => { const q = m.getBoundingClientRect(); return q.width * q.height >= .2 * E.vw * E.vh; }),   /* solo los medios grandes (el juego) dejan el fondo sin pintar; las miniaturas van encima */
        clipTexto = /text/.test(cs.webkitBackgroundClip || '') || /text/.test(cs.backgroundClip || '');
      if (!conMedios && !clipTexto) { if (alfa(cs.backgroundColor) > 0) { caja(x, r, cs); x.fillStyle = cs.backgroundColor; x.fill(); E.n++; }
        if (cs.backgroundImage && cs.backgroundImage !== 'none') { const capas = partes(cs.backgroundImage).reverse();
          for (const cp of capas) { const g = degradado(x, cp, r); if (g) { caja(x, r, cs); x.fillStyle = g; x.fill(); E.n++; continue; }
            const u = /url\(["']?([^"')]+)["']?\)/.exec(cp); if (u) { const im = imagen(u[1]); if (im && limpio(im)) { x.save(); caja(x, r, cs); x.clip(); const fit = /contain/.test(cs.backgroundSize) ? 'contain' : 'cover', b = encaja(im, { objectFit: fit }, r.left, r.top, r.width, r.height); x.drawImage(im, b[0], b[1], b[2], b[3]); x.restore(); E.n++; } } } } }
      if (clipTexto) { const g = degradado(x, partes(cs.backgroundImage)[0] || '', r); txtCol = g ? g.primero : null; }
      const bw = parseFloat(cs.borderTopWidth) || 0; if (bw > 0 && cs.borderTopStyle !== 'none' && alfa(cs.borderTopColor) > 0) { const rr2 = { left: r.left + bw / 2, top: r.top + bw / 2, width: r.width - bw, height: r.height - bw }; caja(x, rr2, cs); x.lineWidth = bw; x.strokeStyle = cs.borderTopColor; x.stroke(); E.n++; }
      if (tag === 'IMG' && el.complete && el.naturalWidth && limpio(el)) { const b = encaja(el, cs, r.left, r.top, r.width, r.height); x.save(); caja(x, r, cs); x.clip(); try { x.drawImage(el, b[0], b[1], b[2], b[3]); } catch (e) {} x.restore(); E.n++; }
      if (/^svg$/i.test(tag)) { try { const k2 = 'svg|' + cs.color + '|' + el.outerHTML.length + '|' + el.outerHTML.slice(0, 400); let im = imgs.get(k2);
          if (!im) { const cl = el.cloneNode(true); cl.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); cl.setAttribute('width', r.width); cl.setAttribute('height', r.height); cl.style.color = cs.color; if (!cl.getAttribute('fill') && cs.fill) cl.setAttribute('fill', cs.fill); if (cs.stroke && cs.stroke !== 'none' && !cl.getAttribute('stroke')) cl.setAttribute('stroke', cs.stroke);
            im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(cl).replace(/currentColor/g, cs.color)); imgs.set(k2, im); }
          if (im.complete && im.naturalWidth) { x.drawImage(im, r.left, r.top, r.width, r.height); E.n++; } } catch (e) {} }
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) && !/^(checkbox|radio|range|hidden|file|color)$/.test(el.type)) { const v = tag === 'SELECT' ? (el.options[el.selectedIndex] || {}).text || '' : el.value || el.placeholder || '';
        if (v) { x.save(); x.beginPath(); x.rect(r.left, r.top, r.width, r.height); x.clip(); x.font = fuente(cs); x.fillStyle = el.value ? cs.color : 'rgba(150,160,175,.9)'; x.textBaseline = 'middle'; x.fillText(v, r.left + (parseFloat(cs.paddingLeft) || 4) + (parseFloat(cs.borderLeftWidth) || 0), r.top + r.height / 2); x.restore(); E.n++; } }
      if (tag === 'INPUT' && /^(checkbox|radio)$/.test(el.type) && cs.appearance !== 'none' && !/hidden/.test(cs.visibility)) { x.beginPath(); x.rect(r.left + 1, r.top + 1, r.width - 2, r.height - 2); x.lineWidth = 2; x.strokeStyle = '#9fb5cc'; x.stroke(); if (el.checked) { x.fillStyle = '#38e6ff'; x.fillRect(r.left + 4, r.top + 4, r.width - 8, r.height - 8); } E.n++; } }
    if (/^svg$/i.test(tag) || /^(INPUT|TEXTAREA|SELECT|IMG)$/.test(tag)) { x.restore(); return; }
    if (vis && cs.overflow !== 'visible' && r.width > 0) { caja(x, r, cs); x.clip(); }
    for (const n of el.childNodes) { if (n.nodeType === 1) nodo(x, n, E, el); else if (n.nodeType === 3 && vis) texto(x, n, cs, E, txtCol); }
    x.restore(); }
  const fuente = cs => (cs.fontStyle === 'italic' ? 'italic ' : '') + (cs.fontWeight || 400) + ' ' + cs.fontSize + ' ' + cs.fontFamily;
  function texto(x, n, cs, E, col) {
    let t = n.nodeValue; if (!t || !t.trim()) return; const pre = /^pre/.test(cs.whiteSpace); if (!pre) t = t.replace(/\s+/g, ' ');
    const tt = cs.textTransform, may = s => tt === 'uppercase' ? s.toUpperCase() : tt === 'lowercase' ? s.toLowerCase() : tt === 'capitalize' ? s.replace(/\b\p{L}/gu, c => c.toUpperCase()) : s;
    const rg = n.ownerDocument.createRange(); rg.selectNodeContents(n); const rs = [...rg.getClientRects()].filter(q => q.width > 0 && q.height > 0); if (!rs.length) return;
    const c = col || cs.color; if (!alfa(c) && !col) return; x.font = fuente(cs); x.fillStyle = c; x.textBaseline = 'middle'; try { x.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing; } catch (e) {}
    const pinta = (s, q) => { s = may(s.trim() ? (pre ? s : s.trim()) : ''); if (!s) return; if (q.bottom < 0 || q.top > E.vh) return; x.fillText(s, q.left, q.top + q.height / 2 + 1, q.width + 4); E.n++; };
    if (rs.length === 1) { pinta(t, rs[0]); return; }
    /* texto en varias líneas: palabra a palabra, cada una en su sitio */
    const re = /\S+/g, src = n.nodeValue; let m; while ((m = re.exec(src))) { rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const q = rg.getClientRects()[0]; if (q && q.width) pinta(m[0], q); } }

  /* ---------- 4. el puntero y las teclas que llegan al juego ---------- */
  function enPunto(X, Y) { let D = document, V = W, el = D.elementFromPoint(X, Y), x = X, y = Y;
    for (let i = 0; i < 4 && el && el.tagName === 'IFRAME'; i++) { let d2 = null; try { d2 = el.contentDocument; } catch (e) {} if (!d2) break; const r = el.getBoundingClientRect(); x -= r.left + el.clientLeft; y -= r.top + el.clientTop; D = d2; V = el.contentWindow; el = D.elementFromPoint(x, y); }
    return el ? { el, x, y, V } : null; }
  function manda(p, tipo, abajo) { const o = { clientX: p.x, clientY: p.y, screenX: p.x, screenY: p.y, bubbles: true, cancelable: true, composed: true, view: p.V, pointerId: 1, pointerType: 'mouse', isPrimary: true, width: 1, height: 1, pressure: abajo ? .5 : 0, button: 0, buttons: abajo ? 1 : 0 };
    try { p.el.dispatchEvent(new p.V.PointerEvent(tipo, o)); } catch (e) {} try { p.el.dispatchEvent(new p.V.MouseEvent(tipo.replace('pointer', 'mouse'), o)); } catch (e) {} }
  function tecla(tipo, key, code) { let d = document, V = W; const fr = document.querySelector('#gmBorr iframe'); if (fr) try { if (fr.contentDocument) { d = fr.contentDocument; V = fr.contentWindow; } } catch (e) {}
    const t = d.activeElement && d.activeElement !== d.body ? d.activeElement : d; try { t.dispatchEvent(new V.KeyboardEvent(tipo, { key, code: code || key, bubbles: true, cancelable: true })); } catch (e) {} }

  /* imagen del juego tal cual se pinta en las gafas (sirve también para el futuro espejo en otro aparato) y toque en un punto de la imagen (u, v de 0 a 1) */
  MSXR.foto = (c, ancho) => { c = c || document.createElement('canvas'); const w = innerWidth, h = innerHeight, k = (ancho || 1280) / Math.max(1, w); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d'); x.fillStyle = '#05060b'; x.fillRect(0, 0, c.width, c.height); capa(x, document, W, 0, 0, k, 0); return c; };
  MSXR.toca = (u, v, tipo) => { const q = enPunto(u * innerWidth, v * innerHeight); if (!q) return null; tipo = tipo || 'click';
    if (tipo === 'click') { manda(q, 'pointerdown', true); manda(q, 'pointerup', false); try { q.el.dispatchEvent(new q.V.MouseEvent('click', { clientX: q.x, clientY: q.y, bubbles: true, cancelable: true, view: q.V, button: 0 })); } catch (e) {} } else manda(q, tipo, tipo === 'pointerdown'); return q.el; };
  MSXR.tecla = (key, tipo) => { if (tipo) tecla(tipo, key, key); else { tecla('keydown', key, key); tecla('keyup', key, key); } };

  /* ---------- 5. el botón GAFAS VR (solo si el aparato tiene gafas) ---------- */
  function boton() {
    if (document.getElementById('msxrBtn')) return;
    const st = document.createElement('style'); st.textContent = '#msxrBtn{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:.5em;padding:.6em 1.25em;border-radius:999px;border:3px solid #38e6ff;background:rgba(7,11,18,.88);color:#e9f3ff;font:800 20px/1 system-ui,sans-serif;letter-spacing:.05em;cursor:pointer;box-shadow:0 0 22px rgba(56,230,255,.55);animation:msxrLate 2.4s ease-in-out infinite;transition:all .5s}'
      + '#msxrBtn.mini{padding:.5em .6em;font-size:20px}#msxrBtn.mini span span{display:none}#msxrBtn.no{display:none!important}#msxrBtn b{font-size:1.5em;line-height:1}#msxrBtn:hover,#msxrBtn:focus-visible{background:#38e6ff;color:#04141a;outline:none}'
      + '#msxrBtn.grande{left:50%;bottom:auto;top:max(18px,env(safe-area-inset-top));transform:translateX(-50%);font-size:30px;padding:.7em 1.6em;border-width:4px;flex-direction:column;gap:.25em;text-align:center}#msxrBtn small{display:none;font:600 15px/1.25 system-ui,sans-serif;letter-spacing:0;opacity:.9}#msxrBtn.grande small{display:block}'
      + '@keyframes msxrLate{0%,100%{box-shadow:0 0 14px rgba(56,230,255,.45)}50%{box-shadow:0 0 34px rgba(56,230,255,.95)}}';
    document.head.appendChild(st);
    const b = document.createElement('button'); b.id = 'msxrBtn'; b.type = 'button'; b.className = 'no'; b.setAttribute('data-noi18n', ''); b.__msxr = 1;
    b.innerHTML = '<span style="display:flex;align-items:center;gap:.45em"><b aria-hidden="true">🥽</b><span></span></span><small></small>';
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); MSXR.entra(); });
    document.body.appendChild(b);
    /* cada vez que empieza un juego, el botón sale grande arriba unos segundos con una frase, y luego se queda pequeño abajo a la izquierda */
    let antes = '', hasta = 0;
    const pinta = () => { if (b.parentNode !== document.body) document.body.appendChild(b);
      b.querySelector('span span').textContent = tx('boton'); b.querySelector('small').textContent = tx('invita');
      let fr = null; try { fr = document.querySelector('#gmBorr iframe'); } catch (e) {} const onride = !!(fr && /onride/.test(fr.getAttribute('src') || ''));
      const g = document.getElementById('gameCv'), juego = fr ? (fr.getAttribute('src') || 'b') : g && g.classList.contains('on') ? 'g' : '';
      if (juego && juego !== antes) hasta = Date.now() + 9000; antes = juego;
      b.classList.toggle('no', !!MSXR.activo || document.body.classList.contains('padmode') || onride);   /* OnRide ya tiene sus propias gafas */
      b.classList.toggle('grande', Date.now() < hasta); sitio(b); };
    /* v52.3 · el botón pequeño nunca tapa nada: prueba esquinas (abajo-izq., abajo-der., arriba-der., arriba-izq.) y se queda en la primera donde no pisa ningún botón, enlace o selector; si ninguna está libre, se esconde */
    const ESQ = [['left', 'bottom'], ['right', 'bottom'], ['right', 'top'], ['left', 'top']];
    const pisa = b => { const r = b.getBoundingClientRect(); if (!r.width) return false; const pts = []; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) pts.push([r.left + (r.width - 2) * i / 4 + 1, r.top + (r.height - 2) * j / 2 + 1]);
      return pts.some(([x, y]) => document.elementsFromPoint(x, y).some(e => e !== b && !b.contains(e) && e.closest && e.closest('button,a,select,input,textarea,[role=button],.btn,.tv-focusable') && !e.closest('#msxrBtn'))); };
    const sitio = b => { if (b.classList.contains('no') || b.classList.contains('grande')) { b.style.left = b.style.right = b.style.top = b.style.bottom = ''; b.style.visibility = ''; return; }
      const sv = b.dataset.esq | 0; const orden = [sv].concat([0, 1, 2, 3].filter(i => i !== sv)); const m = 'max(14px,env(safe-area-inset-'; let ok = -1;
      for (const mini of [false, true]) { b.classList.toggle('mini', mini);
        for (const i of orden) { const [h, v] = ESQ[i]; b.style.left = b.style.right = b.style.top = b.style.bottom = 'auto'; b.style[h] = m + h + '))'; b.style[v] = m + v + '))'; if (!pisa(b)) { ok = i; break; } } if (ok >= 0) break; }
      if (ok < 0) { b.style.visibility = 'hidden'; b.dataset.esq = '0'; } else { b.style.visibility = ''; b.dataset.esq = String(ok); } };
    pinta(); setInterval(pinta, 500);
  }
  /* aparece si el navegador dice que hay gafas; en el navegador de unas gafas (Quest, Pico…) aparece siempre, aunque la comprobación tarde o falle */
  const ponBoton = () => { if (document.body) boton(); else document.addEventListener('DOMContentLoaded', boton, { once: true }); };
  if (navigator.xr && navGafas && forzado() !== '0') ponBoton();
  MSXR.soporta().then(ok => { if (ok) ponBoton(); });

  /* ---------- 6. dentro de las gafas ---------- */
  MSXR.entra = () => {
    if (MSXR.activo || MSXR.pide || !navigator.xr) return Promise.resolve(null);   /* v50.6 · un segundo toque mientras la sesión se abre no pide otra */
    const pide = navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] });   /* en el mismo toque, antes de cualquier espera */
    MSXR.pide = true; pide.then(() => { MSXR.pide = false; }, () => { MSXR.pide = false; });
    return pide.then(ses => sesion(ses)).catch(e => { try { W.showToast && W.showToast(tx('no')); } catch (x) {} try { console.warn('MSXR', e); } catch (x) {} return null; });
  };

  async function sesion(ses) {
    MSXR.activo = { ses, fin: () => ses.end().catch(() => {}) };
    try { await sc(URLDE('three.min.js'), () => W.THREE && W.THREE.WebGLRenderer); } catch (e) { ses.end().catch(() => {}); MSXR.activo = null; throw e; }
    try { await sc(URLDE('../borradores/onride-xr.js?v=40.5'), () => W.ORXR); } catch (e) {}   /* el escenario de MSGAME y Mevi, los mismos del menú de OnRide */
    const T = W.THREE, quitar = [];
    const R = new T.WebGLRenderer({ antialias: true }); if (T.sRGBEncoding) R.outputEncoding = T.sRGBEncoding; R.xr.enabled = true; R.xr.setReferenceSpaceType('local');
    R.domElement.__msxr = 1; R.domElement.style.display = 'none'; document.body.appendChild(R.domElement);
    const S = new T.Scene(), cam = new T.PerspectiveCamera(75, 1, .05, 300); S.add(cam);
    let FON = null; try { if (W.ORXR && ORXR.fondo) FON = ORXR.fondo(S, -1.5); } catch (e) {}
    if (!FON) { S.background = new T.Color(0x05000f); }

    /* la pantalla: un lienzo propio donde se compone la imagen del juego cada fotograma */
    let PC = document.createElement('canvas'); PC.__msxr = 1; let px = PC.getContext('2d');
    const tex = new T.CanvasTexture(PC); tex.minFilter = T.LinearFilter; tex.magFilter = T.LinearFilter; tex.generateMipmaps = false; if (T.sRGBEncoding) tex.encoding = T.sRGBEncoding; tex.anisotropy = 4; quitar.push(tex);
    const matP = new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide, toneMapped: false }); quitar.push(matP);
    let modo = 'cine'; try { modo = localStorage.getItem('MSXR_MODO') === 'env' ? 'env' : 'cine'; } catch (e) {}
    const scr = new T.Group(); S.add(scr); let pant = null, marco = null, asp = 0;
    function montaPantalla() { const a = Math.max(.5, Math.min(4, innerWidth / Math.max(1, innerHeight))); if (pant && a === asp && pant.userData.modo === modo) return; asp = a;
      [pant, marco].forEach(m => { if (m) { scr.remove(m); m.geometry.dispose(); if (m !== pant) m.material.dispose(); } });
      const env = modo === 'env', r = env ? 2.6 : 3.6, th = env ? Math.PI : 1.55, alto = Math.min(env ? 4.2 : 3.4, r * th / a), cy = env ? .15 : .25;
      const g = new T.CylinderGeometry(r, r, alto, 96, 1, true, Math.PI - th / 2, th); g.scale(-1, 1, 1);
      pant = new T.Mesh(g, matP); pant.position.y = cy; pant.userData.modo = modo; scr.add(pant);
      const gm = new T.CylinderGeometry(r + .04, r + .04, alto + .12, 96, 1, true, Math.PI - th / 2 - .02, th + .04); gm.scale(-1, 1, 1);
      marco = new T.Mesh(gm, new T.MeshBasicMaterial({ color: 0x0a0f18, side: T.DoubleSide })); marco.position.y = cy; scr.add(marco);
    }
    montaPantalla();
    let tz = 0;
    function compone() { const w = innerWidth, h = innerHeight, k = Math.min(2, 2048 / Math.max(1, w), 2048 / Math.max(1, h)), cw = Math.round(w * k), ch = Math.round(h * k);
      if (PC.width !== cw || PC.height !== ch) { PC.width = cw; PC.height = ch; }
      px.fillStyle = '#05060b'; px.fillRect(0, 0, cw, ch); capa(px, document, W, 0, 0, k, 0);
      if (++tz % 300 === 0) { try { px.getImageData(0, 0, 1, 1); } catch (e) { /* algo de otro dominio se coló: un lienzo manchado no se limpia nunca, así que se cambia por otro */ PC.width = 0; PC = document.createElement('canvas'); PC.__msxr = 1; PC.width = cw; PC.height = ch; px = PC.getContext('2d'); tex.image = PC; } }
      tex.needsUpdate = true; }

    /* la consola: botones bajo la pantalla, a la altura de las manos */
    const C = { cian: '#38e6ff', oro: '#ffa63a', texto: '#e9f3ff', panel: '#101824', borde: '#22344a' };
    const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
    function panel(w, h, pw, ph, pinta) { const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph; const x = cv.getContext('2d'), t = new T.CanvasTexture(cv); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); quitar.push(t, m.geometry, m.material);
      m.userData.pinta = hv => { x.clearRect(0, 0, pw, ph); pinta(x, pw, ph, hv); t.needsUpdate = true; }; m.userData.pinta(false); return m; }
    const boton = (txt, tipo) => panel(.42, .12, 504, 144, (x, w, h, hv) => { rr(x, 4, 4, w - 8, h - 8, h * .28); const g = x.createLinearGradient(0, 0, 0, h), on = tipo === 'oro', rojo = tipo === 'rojo';
      g.addColorStop(0, hv ? '#5ff0ff' : on ? '#ffb04d' : rojo ? '#7a1d1d' : '#1b2a3f'); g.addColorStop(1, hv ? '#1fb8d6' : on ? '#e5791a' : rojo ? '#4a0f12' : '#101824'); x.fillStyle = g; x.fill();
      x.lineWidth = hv ? 8 : 4; x.strokeStyle = hv ? '#c9fbff' : on ? '#ffc27a' : rojo ? '#ffb3aa' : C.borde; x.stroke();
      x.fillStyle = hv || on ? '#04141a' : '#fff'; x.font = '700 ' + Math.round(h * .34) + 'px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(typeof txt === 'function' ? txt() : txt, w / 2, h / 2 + 2); });
    const bPausa = boton(() => '⏸ ' + tx('pausa')), bModo = boton(() => tx(modo === 'env' ? 'env' : 'cine'), 'oro'), bSal = boton(() => '✕ ' + tx('salir'), 'rojo');
    const ayuda = panel(1.5, .07, 1500, 70, (x, w, h) => { x.fillStyle = 'rgba(233,243,255,.8)'; x.font = '500 30px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(tx('ayuda'), w / 2, h / 2); });
    const consola = new T.Group(); [bPausa, bModo, bSal].forEach((b, i) => { b.position.set((i - 1) * .48, 0, 0); consola.add(b); }); ayuda.position.set(0, -.11, 0); consola.add(ayuda);
    consola.position.set(0, -.62, -1.25); consola.rotation.x = -.5; S.add(consola);
    bPausa.userData.accion = () => { tecla('keydown', 'Escape', 'Escape'); tecla('keyup', 'Escape', 'Escape'); };
    bModo.userData.accion = () => { modo = modo === 'env' ? 'cine' : 'env'; try { localStorage.setItem('MSXR_MODO', modo); } catch (e) {} montaPantalla(); if (MV) MV.piv.visible = modo === 'cine'; bModo.userData.pinta(true); };
    bSal.userData.accion = () => ses.end().catch(() => {});
    const botones = [bPausa, bModo, bSal];

    /* Mevi, a la izquierda de la consola (si llega el modelo) */
    let MV = null; try { if (W.ORXR && ORXR.mevi) ORXR.mevi(S, { raiz: RAIZ, suelo: -1.5, pos: [-1.9, -.55], alto: 1.05 }).then(m => { if (MSXR.activo && MSXR.activo.ses === ses) { MV = m; MV.piv.visible = modo === 'cine'; } else m.quita(); }).catch(() => {}); } catch (e) {}

    /* rayos (mando o mano), punto de mira y entrada */
    const ray = new T.Raycaster(), mt = new T.Matrix4(), lineas = [];
    for (let i = 0; i < 2; i++) { const g = new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(0, 0, -1)]), l = new T.Line(g, new T.LineBasicMaterial({ color: 0x38e6ff, transparent: true, opacity: .85 }));
      const pto = new T.Mesh(new T.RingGeometry(.018, .03, 24), new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })); pto.renderOrder = 9; l.matrixAutoUpdate = false; l.visible = pto.visible = false; S.add(l, pto); lineas.push({ l, pto }); quitar.push(g, l.material, pto.geometry, pto.material); }
    const ref = () => R.xr.getReferenceSpace();
    function apunta(pose) { mt.fromArray(pose.transform.matrix); const o = new T.Vector3().setFromMatrixPosition(mt), d = new T.Vector3(0, 0, -1).transformDirection(mt); ray.set(o, d);
      const hb = ray.intersectObjects(botones, false)[0]; if (hb) return { o, d, h: hb, boton: hb.object };
      const hp = pant ? ray.intersectObject(pant, false)[0] : null; return { o, d, h: hp, uv: hp && hp.uv ? hp.uv : null }; }
    const aPx = uv => ({ X: Math.max(0, Math.min(innerWidth - 1, uv.x * innerWidth)), Y: Math.max(0, Math.min(innerHeight - 1, (1 - uv.y) * innerHeight)) });
    let prin = null, abajo = null, ult = null, hover = null;   /* prin = el mando que mueve el puntero; abajo = el objetivo del pulsado (como la captura del puntero) */
    const fuenteDe = e => e.inputSource;
    ses.addEventListener('selectstart', e => { prin = fuenteDe(e); let p = null; try { p = e.frame.getPose(prin.targetRaySpace, ref()); } catch (x) {} if (!p) return; const a = apunta(p);
      if (a.boton) { abajo = { boton: a.boton }; return; }
      if (a.uv) { const { X, Y } = aPx(a.uv), q = enPunto(X, Y); if (q) { manda(q, 'pointerdown', true); abajo = { q }; ult = q; } } });
    ses.addEventListener('selectend', e => { const b = abajo; abajo = null; if (!b) return; if (b.boton) { let p = null; try { p = e.frame.getPose(fuenteDe(e).targetRaySpace, ref()); } catch (x) {} const a = p ? apunta(p) : null; if (a && a.boton === b.boton && b.boton.userData.accion) b.boton.userData.accion(); return; }
      const q = ult || b.q, sobre = q && (q.el === b.q.el || (b.q.el.contains && b.q.el.contains(q.el))); const fin = Object.assign({}, b.q, q ? { x: q.x, y: q.y } : {}); manda(fin, 'pointerup', false);
      if (sobre) try { fin.el.dispatchEvent(new fin.V.MouseEvent('click', { clientX: fin.x, clientY: fin.y, bubbles: true, cancelable: true, view: fin.V, button: 0 })); } catch (x) {} });

    /* joystick y botones del mando → teclas */
    const teclas = {};   /* mantener el joystick repite la tecla, como un teclado: la primera a los 400 ms y luego cada 150 ms */
    const pon = (k, on) => { const ahora = performance.now(), t = teclas[k] || 0;
      if (on && !t) { teclas[k] = ahora; tecla('keydown', k, k); } else if (on && ahora - t > 400) { teclas[k] = ahora - 250; tecla('keydown', k, k); } else if (!on && t) { teclas[k] = 0; tecla('keyup', k, k); } };
    function mandos() { let ax = 0, ay = 0, ok = false, esc = false;
      for (const s of ses.inputSources) { const g = s.gamepad; if (!g) continue; const a = g.axes || [], b = g.buttons || [];
        const x = Math.abs(a[2] || 0) > Math.abs(a[0] || 0) ? a[2] || 0 : a[0] || 0, y = Math.abs(a[3] || 0) > Math.abs(a[1] || 0) ? a[3] || 0 : a[1] || 0; if (Math.abs(x) > Math.abs(ax)) ax = x; if (Math.abs(y) > Math.abs(ay)) ay = y;
        if (b[4] && b[4].pressed) ok = true; if (b[5] && b[5].pressed) esc = true; }
      pon('ArrowLeft', ax < -.6); pon('ArrowRight', ax > .6); pon('ArrowUp', ay < -.6); pon('ArrowDown', ay > .6); pon('Enter', ok); pon('Escape', esc); }

    function correJuegos() { ventanas().forEach(w => { try { w.__msxrRAF && w.__msxrRAF.tick(); } catch (e) {} }); }

    let tAnt = 0;
    R.setAnimationLoop((t, frame) => {
      const dt = tAnt ? Math.min(.1, (t - tAnt) / 1000) : 0; tAnt = t;
      correJuegos(); montaPantalla(); compone();
      if (FON) try { FON.avanza(dt, null); } catch (e) {} if (MV) try { MV.avanza(dt); } catch (e) {}
      let hv = null; const fuentes = [...ses.inputSources].filter(s => s.targetRayMode !== 'screen'); if (!prin || !fuentes.includes(prin)) prin = fuentes.find(s => s.handedness === 'right') || fuentes[0] || null;
      lineas.forEach((L, i) => { const src = fuentes[i]; let p = null; if (src && frame) try { p = frame.getPose(src.targetRaySpace, ref()); } catch (x) {}
        if (!p) { L.l.visible = L.pto.visible = false; return; } const a = apunta(p); L.l.matrix.copy(mt); L.l.matrix.scale(new T.Vector3(1, 1, a.h ? a.h.distance : 3)); L.l.visible = src.targetRayMode === 'tracked-pointer';
        L.pto.visible = !!a.h; if (a.h) { L.pto.position.copy(a.h.point).addScaledVector(a.d, -.01); L.pto.lookAt(a.o); }
        if (src === prin) { if (a.boton) hv = a.boton; else if (a.uv) { const { X, Y } = aPx(a.uv), q = enPunto(X, Y);
          if (q) { const arr = abajo && abajo.q;   /* arrastrando: el movimiento va al elemento donde se pulsó, como con la captura del puntero */
            manda(arr && q.V === arr.V ? Object.assign({}, arr, { x: q.x, y: q.y }) : q, 'pointermove', !!arr); ult = q; } } } });
      if (hv !== hover) { if (hover) hover.userData.pinta(false); hover = hv; if (hover) hover.userData.pinta(true); }
      mandos();
      R.render(S, cam);
    });

    await R.xr.setSession(ses);
    document.documentElement.classList.add('msxr-on');
    ses.addEventListener('end', () => { R.setAnimationLoop(null); Object.keys(teclas).forEach(k => { if (teclas[k]) tecla('keyup', k, k); });
      if (MV) try { MV.quita(); } catch (e) {} if (FON) try { FON.quita(); } catch (e) {}
      [pant, marco].forEach(m => { if (m) { m.geometry.dispose(); if (m !== pant) m.material.dispose(); } }); quitar.forEach(o => { try { o.dispose(); } catch (e) {} });
      try { R.dispose(); } catch (e) {} R.domElement.remove(); PC.width = 0; MSXR.activo = null; document.documentElement.classList.remove('msxr-on'); });
    return MSXR.activo;
  }
})();
