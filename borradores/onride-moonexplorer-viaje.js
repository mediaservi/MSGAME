/* OnRide · MOON EXPLORER · el viaje: acto 1 (cañón, hipervelocidad y alunizaje) y acto 2 (el casco y el primer paso) (v53.76, BETA) · mediaservi.com · GPL-3.0
   ORMUNDOS.moonexplorer.util(ctx)   → lo que va pegado a la cabeza (velo de fundidos, película antigua, viñeta de confort, rótulo de subtítulos, cartel de acto) y el polvo
   ORMUNDOS.moonexplorer.viaje(ctx)  → Promise<{ avanza(dt, t, corre), salta(), mevi, T, quita() }>: el director. Todo lo anterior al paseo libre es función del reloj del viaje (t),
                                        así «otra vez» y las capturas de prueba caen siempre en el mismo fotograma.
   · Acto 1 en blanco y negro: los materiales del decorado llevan un paso final que los desatura (uBN); con el disparo, el color va entrando.
   · Confort en gafas: la cabina nunca se inclina (la inclinación del cañón la hace el decorado, a oscuras), sin balanceo, giros solo del mundo y suaves.
   · Voces y textos: TXT (ES/EN/CA). Solo habla Mevi; su voz sale de packs/onride/moonexplorer/voz/<idioma>/<id>.m4a. */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.moonexplorer) return;
  const ME = ORMUNDOS.moonexplorer, cl = ME.cl, ss = ME.ss, mz = ME.mz, TAU = Math.PI * 2, G = Math.PI / 180;
  const CALMA = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;   /* el sistema pide menos movimiento */
  /* el reloj del viaje (s) */
  const TM = ME.TM = { rueda: 3.4, breech: 14.5, bum: 20, hiper: 27, luna: 63, baja: 68, toca: 84, sal: 90.5, pie: 92.5, anda: 106, libre: 125 };
  const TXT = ME.TXT = {
    c1a: ['ACTO I', 'ACT I', 'ACTE I'], c1b: ['El cañón', 'The cannon', 'El canó'], c2a: ['ACTO II', 'ACT II', 'ACTE II'], c2b: ['El gran salto', 'The great leap', 'El gran salt'], c3a: ['ACTO III', 'ACT III', 'ACTE III'], c3b: ['El primer paso', 'The first step', 'El primer pas'],
    cfa: ['FIN', 'THE END', 'FI'], cfb: ['Tres de tres · Gracias por explorar', 'Three out of three · Thanks for exploring', 'Tres de tres · Gràcies per explorar'],
    a1_listos: ['¡Todo listo! Hoy viajamos a la Luna… como en las películas de antes.', 'All set! Today we travel to the Moon… just like in the old films.', 'Tot a punt! Avui viatgem a la Lluna… com a les pel·lícules d’abans.'],
    a1_cuenta: ['Cinturones abrochados… Tres, dos, uno…', 'Seat belts on… Three, two, one…', 'Cinturons cordats… Tres, dos, u…'],
    a1_color: ['¡Hala, el color! Ahora sí: rumbo a la Luna.', 'Wow, colour! Now we’re talking: next stop, the Moon.', 'Apa, el color! Ara sí: rumb a la Lluna.'],
    g_sat: ['Un satélite. Sonríe, que sales en la foto.', 'A satellite. Smile, you’re in the picture.', 'Un satèl·lit. Somriu, que surts a la foto.'],
    g_marciano: ['¡Mira, un vecino! ¡Holaaa!', 'Look, a neighbour! Hellooo!', 'Mira, un veí! Holaaa!'],
    g_bus: ['El autobús de las excursiones. Siempre con prisas.', 'The school-trip bus. Always in a hurry.', 'L’autobús de les excursions. Sempre amb presses.'],
    g_pato: ['¿Eso es… un pato de goma?', 'Is that… a rubber duck?', 'Això és… un ànec de goma?'],
    g_loco: ['¡Ese tren se ha equivocado de vía!', 'That train took the wrong track!', 'Aquest tren s’ha equivocat de via!'],
    g_tosta: ['A alguien se le ha escapado el desayuno. Y el sofá.', 'Somebody’s breakfast got away. And their sofa.', 'A algú se li ha escapat l’esmorzar. I el sofà.'],
    g_trastos: ['Cuánto trasto suelto… ¡Cuidado con la bota!', 'So much stuff floating about… Watch out for the boot!', 'Quants trastos… Compte amb la bota!'],
    a2_frena: ['Ahí está la Luna. Agárrate: alunizamos… con muelles.', 'There’s the Moon. Hold tight: we land… on springs.', 'Allà hi ha la Lluna. Agafa’t: allunem… amb molles.'],
    a2_bum: ['¡Boing! Alunizaje perfecto. Bueno, casi.', 'Boing! A perfect landing. Well, almost.', 'Boing! Allunatge perfecte. Bé, gairebé.'],
    a2_luna: ['Casco puesto y aire de sobra. ¡Estamos en la Luna!', 'Helmet on and plenty of air. We’re on the Moon!', 'Casc posat i aire de sobres. Som a la Lluna!'],
    a2_tierra: ['Mira arriba: esa canica azul es nuestra casa.', 'Look up: that blue marble is our home.', 'Mira amunt: aquella bala blava és casa nostra.'],
    a2_paso: ['Aquí todo pesa seis veces menos. Tus primeros pasos, despacito.', 'Everything weighs six times less here. Your first steps, nice and slow.', 'Aquí tot pesa sis vegades menys. Els teus primers passos, a poc a poc.'],
    a2_modulo: ['Un módulo como los de quienes llegaron primero. Y una bandera blanca: la Luna es de todos.', 'A lander like the ones the first visitors flew. And a white flag: the Moon belongs to everyone.', 'Un mòdul com els dels primers que hi van arribar. I una bandera blanca: la Lluna és de tothom.'],
    a3_mandas: ['¡Ahora mandas tú! Explora a tu aire; si te paras, te guío yo.', 'Now you’re in charge! Explore freely; if you stop, I’ll guide you.', 'Ara manes tu! Explora al teu aire; si t’atures, et guio jo.'],
    ct_vr: ['Palanca izquierda: andar · Palanca derecha: girar · Derecha arriba: propulsor · B o Y: subir y bajar del vehículo', 'Left stick: walk · Right stick: turn · Right stick up: jetpack · B or Y: get in and out of the rover', 'Palanca esquerra: caminar · Palanca dreta: girar · Dreta amunt: propulsor · B o Y: pujar i baixar del vehicle'],
    ct_pc: ['W A S D: andar · Espacio: propulsor · F: subir y bajar del vehículo · Arrastra para mirar', 'W A S D: walk · Space: jetpack · F: get in and out of the rover · Drag to look', 'W A S D: caminar · Espai: propulsor · F: pujar i baixar del vehicle · Arrossega per mirar'],
    ct_tactil: ['Mando de la izquierda: andar · ▲ propulsor · ● vehículo · Arrastra para mirar', 'Left pad: walk · ▲ jetpack · ● rover · Drag to look', 'Comandament de l’esquerra: caminar · ▲ propulsor · ● vehicle · Arrossega per mirar'],
    m_lista: ['Tres tareas en la base: limpiar un panel solar, regar el huerto y enchufar una batería.', 'Three jobs at the base: clean a solar panel, water the garden and plug in a battery.', 'Tres feines a la base: netejar un panell solar, regar l’hort i endollar una bateria.'],
    m_salto: ['Con tan poca gravedad, el propulsor te lleva volando. ¡Salta!', 'With so little gravity, the jetpack sends you flying. Jump!', 'Amb tan poca gravetat, el propulsor et fa volar. Salta!'],
    m_rover: ['¡El todoterreno! Sube: vamos a los paneles solares.', 'The rover! Hop in: off to the solar panels.', 'El tot terreny! Puja: anem als panells solars.'],
    m_panel: ['Este panel está lleno de polvo lunar. Quédate cerca y lo limpiamos.', 'This panel is covered in moon dust. Stay close and we’ll clean it.', 'Aquest panell és ple de pols lunar. Queda’t a prop i el netegem.'],
    m_panel_ok: ['¡Reluciente! La base vuelve a tener toda su energía.', 'Sparkling! The base is back to full power.', 'Lluent! La base torna a tenir tota l’energia.'],
    m_bat_coge: ['Llévate la batería del todoterreno: hace falta en la base.', 'Grab the rover’s battery: they need it at the base.', 'Emporta’t la bateria del tot terreny: fa falta a la base.'],
    m_esclusa: ['La esclusa. Entramos, se cierra… y llega el aire.', 'The airlock. In we go, it closes… and here comes the air.', 'L’esclusa. Entrem, es tanca… i arriba l’aire.'],
    m_casco: ['Ya puedes quitarte el casco. ¡Huele a tomatera!', 'You can take your helmet off. It smells of tomato plants!', 'Ja et pots treure el casc. Fa olor de tomaquera!'],
    m_riego: ['El huerto tiene sed. Acércate a la consola de riego.', 'The garden is thirsty. Step up to the watering console.', 'L’hort té set. Acosta’t a la consola de reg.'],
    m_riego_ok: ['¡Lluvia en la Luna! Mira qué contentas se ponen las plantas.', 'Rain on the Moon! Look how happy the plants are.', 'Pluja a la Lluna! Mira que contentes es posen les plantes.'],
    m_bat: ['La sala de energía. Lleva la batería a su hueco.', 'The power room. Take the battery to its slot.', 'La sala d’energia. Porta la bateria al seu lloc.'],
    m_bat_ok: ['¡Enchufada! Luces a tope.', 'Plugged in! Lights at full blast.', 'Endollada! Llums a tope.'],
    m_mirador: ['¡Tres de tres! Te has ganado las mejores vistas: vamos al mirador.', 'Three out of three! You’ve earned the best view: off to the lookout.', 'Tres de tres! T’has guanyat les millors vistes: anem al mirador.'],
    fin1: ['La Tierra entera, de un vistazo. Desde aquí no se ve ni una frontera.', 'The whole Earth at a glance. From here you can’t see a single border.', 'La Terra sencera, d’un cop d’ull. Des d’aquí no es veu cap frontera.'],
    fin2: ['¡Anda, han venido a despedirse!', 'Oh look, they’ve come to say goodbye!', 'Mira, han vingut a acomiadar-se!'],
    fin3: ['Gracias por explorar conmigo. ¡Hasta el próximo viaje!', 'Thanks for exploring with me. See you on the next trip!', 'Gràcies per explorar amb mi. Fins al pròxim viatge!'],
    h_tareas: ['TAREAS', 'JOBS', 'FEINES'], h_panel: ['PANEL', 'PANEL', 'PANELL'], h_riego: ['HUERTO', 'GARDEN', 'HORT'], h_bat: ['BATERÍA', 'BATTERY', 'BATERIA'], h_sube: ['Subiendo al todoterreno', 'Getting in the rover', 'Pujant al tot terreny'], h_limpia: ['Limpiando el panel', 'Cleaning the panel', 'Netejant el panell'], h_riega: ['Abriendo el riego', 'Turning the water on', 'Obrint el reg'], h_enchufa: ['Enchufando la batería', 'Plugging in the battery', 'Endollant la bateria'], h_guia: ['Mevi te guía', 'Mevi is guiding you', 'La Mevi et guia'] };
  const idioma = ME.idioma = () => { const i = ((/[?&]lang=(\w\w)/.exec(location.search) || [])[1] || document.documentElement.lang || navigator.language || 'es').slice(0, 2).toLowerCase(); return i === 'es' ? 0 : i === 'ca' ? 2 : 1; };   /* cualquier otro idioma: inglés */
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const azar = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

  /* ================= lo que va pegado a la cabeza, y el polvo ================= */
  ME.util = function (ctx) { const T = ctx.T, S = ctx.S, W = ctx.W, RR = ctx.R, tira = ctx.tira, IDI = idioma(), tx = id => (TXT[id] || [id])[IDI] || (TXT[id] || [id])[0];
    const CAB = new T.Group(); CAB.name = 'cabeza'; S.add(CAB);
    const mh = new T.Matrix4(), pa = new T.Vector3(), pb = new T.Vector3();
    /* la cabeza de quien mira en este fotograma: en gafas, el punto medio de los dos ojos */
    const cabeza = (r, cam) => { const x = r && r.xr; if (x && x.isPresenting) { const cs = x.getCamera().cameras; if (cs && cs.length > 1) { mh.copy(cs[0].matrixWorld); pa.setFromMatrixPosition(cs[0].matrixWorld); pb.setFromMatrixPosition(cs[1].matrixWorld); return mh.setPosition(pa.add(pb).multiplyScalar(.5)); } if (cs && cs[0]) return mh.copy(cs[0].matrixWorld); } return mh.copy(cam.matrixWorld); };
    const esc3 = new T.Vector3();
    const pega = (o, loc) => { o.matrixAutoUpdate = false; o.frustumCulled = false; o.castShadow = o.receiveShadow = false; o.userData.loc = loc || new T.Matrix4(); o.onBeforeRender = function (r, s, cam) { this.matrixWorld.multiplyMatrices(cabeza(r, cam), this.userData.loc); }; CAB.add(o); return o; };
    const en = (x, y, z, rx) => { const m = new T.Matrix4(); if (rx) m.makeRotationX(rx); return m.setPosition(x, y, z); };
    /* velo: fundidos a negro y fogonazos */
    const velo = pega(new T.Mesh(new T.PlaneGeometry(5, 5), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })), en(0, 0, -.32)); velo.renderOrder = 1000; velo.visible = false;
    /* película antigua: viñeta, grano, rayas y parpadeo */
    const peli = pega(new T.Mesh(new T.PlaneGeometry(3, 3), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uA: { value: 0 }, uT: { value: 0 } },
      vertexShader: 'varying vec2 vU; void main() { vU = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 vU; uniform float uA, uT; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nvoid main() { float r = length(vU) * 3.; float f = floor(uT * 16.); float a = smoothstep(.5, 1.15, r) * .8; a += (h(floor(gl_FragCoord.xy * .7) + f) - .5) * .11; float x = h(vec2(f, 3.)) - .5; a += smoothstep(.0016, .0, abs(vU.x - x * .7)) * step(.72, h(vec2(f, 9.))) * .28; vec2 mo = vU * 150.; a += step(.9965, h(floor(mo) + f * 1.7)) * smoothstep(.5, .2, length(fract(mo) - .5)) * .5; gl_FragColor = vec4(vec3(.02, .018, .012), clamp(a, 0., 1.) * uA); }' })), en(0, 0, -.5)); peli.renderOrder = 990; peli.visible = false;
    /* viñeta de confort: se cierra cuando el mundo gira o acelera */
    const vin = pega(new T.Mesh(new T.PlaneGeometry(3, 3), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uA: { value: 0 } },
      vertexShader: 'varying vec2 vU; void main() { vU = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 vU; uniform float uA; void main() { float r = length(vU) * 3.; gl_FragColor = vec4(0., 0., 0., smoothstep(mix(1.3, .42, uA), mix(1.6, .8, uA), r) * uA); }' })), en(0, 0, -.5)); vin.renderOrder = 989; vin.visible = false;
    /* rótulo: lo que dice Mevi, los avisos y, en el paseo, las tres tareas */
    const cv = lienzo(1024, 320), cx = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4; tira.push(tex);
    const rot = pega(new T.Mesh(new T.PlaneGeometry(1.3, .406), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })), en(0, -.43, -1.2, -.2)); rot.renderOrder = 995; rot.visible = false;
    let rTxt = '', rHasta = 0, rOp = 0, rBarra = -1, rTareas = null, rQuien = 1, rSucio = false, tU = 0, rTT = 0, rAten = false;
    const caja = (x, y, w, h, r) => { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); };
    function pinta() { rSucio = false; cx.clearRect(0, 0, 1024, 320);
      if (rTareas && rAten) { /* pasados unos segundos sin cambios, las tres pastillas se pliegan en una sola, pequeña y opaca: «TAREAS 1/3» */ const n = rTareas.filter(q => q[1]).length; caja(40, 9, 250, 52, 26); cx.fillStyle = 'rgba(6,10,18,.92)'; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = 'rgba(150,225,255,.85)'; cx.stroke(); cx.font = '700 29px system-ui, Arial, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#ffffff'; cx.fillText(tx('h_tareas') + ' ' + n + '/' + rTareas.length, 165, 36); }
      else if (rTareas) { let x = 512 - 472; rTareas.forEach(q => { caja(x, 5, 300, 60, 30); cx.fillStyle = q[1] ? 'rgba(14,74,52,.92)' : 'rgba(6,10,18,.84)'; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = q[1] ? '#5dffb0' : 'rgba(150,225,255,.8)'; cx.stroke(); cx.font = '700 33px system-ui, Arial, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = q[1] ? '#b8ffd9' : '#e4f4ff'; cx.fillText((q[1] ? '✓ ' : '○ ') + q[0], x + 150, 36); x += 322; }); cx.globalAlpha = 1; }   /* tres pastillas grandes: se leen también en el móvil */
      if (rTxt) { cx.font = '600 37px system-ui, Arial, sans-serif'; const pal = rTxt.split(' '), lin = []; let l = ''; pal.forEach(p => { const n = l ? l + ' ' + p : p; if (cx.measureText(n).width > 900 && l) { lin.push(l); l = p; } else l = n; }); if (l) lin.push(l); const n = Math.min(4, lin.length), alto = 46 * n + (rBarra >= 0 ? 60 : 44), y0 = 78 + (238 - alto) / 2;
        caja(22, y0, 980, alto, 26); cx.fillStyle = 'rgba(5,9,16,.8)'; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = rQuien ? 'rgba(90,220,255,.85)' : 'rgba(255,220,130,.8)'; cx.stroke();
        cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff'; for (let i = 0; i < n; i++) cx.fillText(lin[i], 512, y0 + 44 + i * 46 - 10);
        if (rQuien) { cx.font = '800 20px system-ui, Arial, sans-serif'; const w = cx.measureText('MEVI').width + 28; caja(52, y0 - 15, w, 30, 15); cx.fillStyle = '#19c9f0'; cx.fill(); cx.fillStyle = '#021018'; cx.fillText('MEVI', 52 + w / 2, y0 + 1); }
        if (rBarra >= 0) { caja(262, y0 + alto - 32, 500, 14, 7); cx.fillStyle = 'rgba(255,255,255,.18)'; cx.fill(); caja(262, y0 + alto - 32, Math.max(14, 500 * cl(rBarra, 0, 1)), 14, 7); cx.fillStyle = '#5dffb0'; cx.fill(); } }
      tex.needsUpdate = true; }
    /* cartel de acto: tarjeta de cine mudo */
    const cv2 = lienzo(1024, 640), c2 = cv2.getContext('2d'), tex2 = new T.CanvasTexture(cv2); tex2.encoding = T.sRGBEncoding; tira.push(tex2);
    const car = pega(new T.Mesh(new T.PlaneGeometry(1.5, .94), new T.MeshBasicMaterial({ map: tex2, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })), en(0, .02, -1.75)); car.renderOrder = 996; car.visible = false; let cId = '';
    function cartel(a, b) { c2.fillStyle = '#0b0a09'; c2.fillRect(0, 0, 1024, 640); c2.strokeStyle = '#e9e2cf'; c2.lineWidth = 5; c2.strokeRect(34, 34, 956, 572); c2.lineWidth = 2; c2.strokeRect(50, 50, 924, 540);
      [[70, 70], [954, 70], [70, 570], [954, 570]].forEach(p => { c2.beginPath(); c2.arc(p[0], p[1], 15, 0, TAU); c2.stroke(); c2.beginPath(); c2.arc(p[0], p[1], 5, 0, TAU); c2.fillStyle = '#e9e2cf'; c2.fill(); });
      c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillStyle = '#e9e2cf'; c2.font = '700 34px Georgia, "Times New Roman", serif'; c2.fillText('M O O N   E X P L O R E R', 512, 150); c2.fillRect(392, 186, 240, 2);
      c2.font = '700 92px Georgia, "Times New Roman", serif'; c2.fillText(a, 512, 300); c2.font = 'italic 400 56px Georgia, "Times New Roman", serif'; c2.fillText(b, 512, 420); c2.fillRect(432, 492, 160, 2); tex2.needsUpdate = true; }

    /* polvo: una bolsa de partículas balísticas (en la Luna no hay aire: suben y caen en parábola, sin frenarse) */
    const NP = 700, pp = new Float32Array(NP * 3), pv = new Float32Array(NP * 3), pd = new Float32Array(NP * 4), pc = new Float32Array(NP * 3), gp = new T.BufferGeometry(); let np = 0, pViva = 0;   /* pd: edad, vida, tamaño, gravedad */
    for (let i = 0; i < NP; i++) { pp[i * 3 + 1] = -9999; pd[i * 4] = 1; pd[i * 4 + 1] = 1; }
    gp.setAttribute('position', new T.BufferAttribute(pp, 3)); gp.setAttribute('aD', new T.BufferAttribute(pd, 4)); gp.setAttribute('aC', new T.BufferAttribute(pc, 3));
    const mp = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uE: { value: 800 } },
      vertexShader: 'attribute vec4 aD; attribute vec3 aC; varying float vA; varying vec3 vC; uniform float uE; void main() { float u = clamp(aD.x / aD.y, 0., 1.); vA = (1. - u) * smoothstep(0., .08, u); vC = aC; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = aD.z * (1. + 1.6 * u) * uE / max(.2, -mv.z); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying float vA; varying vec3 vC; void main() { vec2 q = gl_PointCoord - .5; float r = length(q) * 2.; if (r > 1.) discard; gl_FragColor = vec4(vC, (1. - r * r) * vA * .55); }' });
    const pol = new T.Points(gp, mp); pol.frustumCulled = false; pol.renderOrder = 8; W.add(pol); tira.push(gp, mp);
    /* emite n motas en (x, y, z): v = velocidad, ab = cuánto se abren en horizontal (0 = chorro vertical), arr = empuje hacia arriba */
    function emite(x, y, z, n, o) { o = o || {}; const v = o.v == null ? 1.2 : o.v, col = o.col || [.62, .6, .57];
      for (let k = 0; k < n; k++) { const i = np; np = (np + 1) % NP; const a = Math.random() * TAU, h = (o.ab == null ? 1 : o.ab) * (.35 + Math.random() * .65), e = o.r ? Math.random() * o.r : 0;
        pp[i * 3] = x + Math.cos(a) * e; pp[i * 3 + 1] = y + (o.dy || 0) * Math.random(); pp[i * 3 + 2] = z + Math.sin(a) * e; pv[i * 3] = Math.cos(a) * v * h + (o.vx || 0); pv[i * 3 + 1] = v * (o.arr == null ? .8 : o.arr) * (.4 + Math.random() * .6); pv[i * 3 + 2] = Math.sin(a) * v * h + (o.vz || 0);
        pd[i * 4] = 0; pd[i * 4 + 1] = (o.vida || 1.8) * (.6 + Math.random() * .4); pd[i * 4 + 2] = (o.tam || .22) * (.6 + Math.random() * .8); pd[i * 4 + 3] = o.g == null ? 1.62 : o.g; pc[i * 3] = col[0]; pc[i * 3 + 1] = col[1]; pc[i * 3 + 2] = col[2]; }
      pViva = Math.max(pViva, (o.vida || 1.8) + .2); gp.attributes.aC.needsUpdate = true; }
    const tam = new T.Vector2();
    const U = { CAB, IDI, tx, pega, en, cabeza, emite, velo, peli, vin,
      /* subtítulo: id de TXT (o texto), quién (1 = Mevi, 0 = aviso), segundos (0 = según lo largo) */
      dice(id, quien, seg) { const s = TXT[id] ? tx(id) : id; rTxt = s; rQuien = quien == null ? 1 : quien; rBarra = -1; rHasta = tU + (seg || 2.4 + s.length * .062); rSucio = true; if (rQuien && ctx.SN && TXT[id]) ctx.SN.voz(id); },
      aviso(s, barra) { if (rTxt && rQuien === 1 && tU < rHasta) { const b = barra == null ? -1 : barra; if (Math.abs(b - rBarra) >= .03) { rBarra = b; rSucio = true; } return; }   /* mientras Mevi habla, su frase no se pisa: solo se añade la barra */
        if (s === rTxt && Math.abs((barra == null ? -1 : barra) - rBarra) < .03) { rHasta = tU + .4; return; } rTxt = s; rQuien = 0; rBarra = barra == null ? -1 : barra; rHasta = tU + .4; rSucio = true; },
      tareas(l) { const k = l ? l.map(q => q[0] + (q[1] ? 1 : 0)).join() : ''; if (k !== (rot.userData.k || '')) { rot.userData.k = k; rTareas = l; rSucio = true; rTT = tU; rAten = false; } },
      calla() { rTxt = ''; rHasta = 0; rSucio = true; }, get hablando() { return !!rTxt && rQuien === 1 && tU < rHasta; },
      cartel(id, op) { if (id && id !== cId) { cId = id; cartel(tx(id + 'a'), tx(id + 'b')); } car.material.opacity = op; car.visible = op > .004; },
      fundido(op, blanco) { velo.material.color.setRGB(blanco ? 1 : 0, blanco ? 1 : 0, blanco ? 1 : 0); velo.material.opacity = cl(op, 0, 1); velo.visible = op > .004; },
      avanza(dt, cam) { tU += dt; if (rTxt && tU > rHasta) { rTxt = ''; rSucio = true; } if (rTareas && !rAten && tU - rTT > 6) { rAten = true; rSucio = true; } if (rSucio) pinta(); const quiere = (rTxt || rTareas) ? 1 : 0; rOp += (quiere - rOp) * Math.min(1, dt * 7); rot.material.opacity = rOp; rot.visible = rOp > .01;
        /* en pantallas estrechas (móvil en vertical) el rótulo y el cartel encogen para caber enteros */
        if (cam && !(RR && RR.xr && RR.xr.isPresenting)) { const e0 = cam.projectionMatrix.elements[0] || 1; [[rot, 1.2, 1.3], [car, 1.75, 1.5]].forEach(q => { const k = Math.min(q[0] === rot && innerHeight < 520 ? 1.35 : 1, 2 * q[1] / e0 * .93 / q[2]), o = q[0]; if (!o.userData.loc0) o.userData.loc0 = o.userData.loc.clone(); if (o.userData.kE !== k) { o.userData.kE = k; o.userData.loc.copy(o.userData.loc0).scale(esc3.set(k, k, k)); } }); }
        peli.material.uniforms.uT.value = CALMA ? 0 : tU; peli.visible = peli.material.uniforms.uA.value > .004; vin.visible = vin.material.uniforms.uA.value > .004;
        if (RR) { RR.getSize(tam); const pr = RR.xr && RR.xr.isPresenting ? 1.6 : RR.getPixelRatio(); mp.uniforms.uE.value = tam.y * pr * .5 * (cam ? cam.projectionMatrix.elements[5] : 1.3); }
        if (pViva > 0) { pViva -= dt; for (let i = 0; i < NP; i++) { const e = pd[i * 4]; if (e >= pd[i * 4 + 1]) continue; pd[i * 4] = e + dt; pv[i * 3 + 1] -= pd[i * 4 + 3] * dt; pp[i * 3] += pv[i * 3] * dt; pp[i * 3 + 1] += pv[i * 3 + 1] * dt; pp[i * 3 + 2] += pv[i * 3 + 2] * dt; } gp.attributes.position.needsUpdate = true; gp.attributes.aD.needsUpdate = true; } },
      quita() { S.remove(CAB); CAB.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } };
    return U; };

  /* ================= texturas pintadas a mano (lienzo) ================= */
  /* el cielo del teatro de papel: papel claro con el rayado del grabado, más gris bajo el horizonte */
  function cieloPapel(T) { const c = lienzo(1024, 512), x = c.getContext('2d'), r = azar(7), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#d9d7cf'); g.addColorStop(.38, '#eceae3'); g.addColorStop(.5, '#e4e2da'); g.addColorStop(.56, '#aaa79e'); g.addColorStop(1, '#8b8880'); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    x.strokeStyle = 'rgba(60,60,58,.10)'; x.lineWidth = 1; for (let i = 0; i < 150; i++) { const py = r() * 250, px = r() * 1024, l = 30 + r() * 120; x.beginPath(); x.moveTo(px, py); x.lineTo(px + l, py + (r() - .5) * 3); x.stroke(); }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; }
  function globoLuna(T) { const c = lienzo(1024, 512), x = c.getContext('2d'), r = azar(11); x.fillStyle = '#9d9a94'; x.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 46; i++) { const px = 300 + r() * 520, py = 90 + r() * 300, s = 24 + r() * 74; const g = x.createRadialGradient(px, py, 0, px, py, s); g.addColorStop(0, 'rgba(72,72,78,.5)'); g.addColorStop(1, 'rgba(72,72,78,0)'); x.fillStyle = g; x.fillRect(px - s, py - s, s * 2, s * 2); }
    for (let i = 0; i < 620; i++) { const px = r() * 1024, py = r() * 512, s = 1 + Math.pow(r(), 4) * 20; x.fillStyle = 'rgba(62,60,58,.34)'; x.beginPath(); x.arc(px, py, s, 0, TAU); x.fill(); x.strokeStyle = 'rgba(232,230,222,.5)'; x.lineWidth = Math.max(1, s * .18); x.beginPath(); x.arc(px - s * .1, py - s * .1, s, 0, TAU); x.stroke();
      if (s > 13) { x.strokeStyle = 'rgba(236,234,228,.16)'; x.lineWidth = 2; for (let k = 0; k < 14; k++) { const a = r() * TAU, l = s * (2 + r() * 5); x.beginPath(); x.moveTo(px + Math.cos(a) * s, py + Math.sin(a) * s); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } } }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; }

  /* ================= el director ================= */
  ME.viaje = function (ctx) { const T = ctx.T, S = ctx.S, W = ctx.W, C = ctx.C, RR = ctx.R, L = ctx.L, B = ctx.B, P = ctx.P, U = ctx.U, tira = ctx.tira, op = ctx.op, raiz = ctx.raiz, v = '?v=' + ME.VER;
    const uBN = { value: 1 };
    /* paso final que quita el color (y lo entinta un poco, como una copia vieja) mientras uBN > 0 */
    const bn = m => { if (!m || m.userData.bn) return; m.userData.bn = 1; const o = m.onBeforeCompile, k = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; m.onBeforeCompile = function (sh, r) { if (o) o.call(this, sh, r); sh.uniforms.uBN = uBN;
        sh.fragmentShader = 'uniform float uBN;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  { float gBN = dot(gl_FragColor.rgb, vec3(.299, .587, .114)); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(gBN) * vec3(1.05, 1., .9), uBN); }'); }; m.customProgramCacheKey = () => k + '|bn'; m.needsUpdate = true; };
    const NLAM = ['frente', 'izq', 'der', 'publico-frente', 'publico-izq', 'publico-der'].concat(['frente', 'atras', 'izq', 'der', 'techo', 'suelo', 'liston'].map(n => 'cabina/' + n), ['satelite', 'marciano-1', 'marciano-2', 'autobus', 'pato', 'tostadora', 'sofa', 'gnomo', 'bota'].map(n => 'gags/' + n), ['de-pie', 'saluda', 'senala', 'feliz', 'anda-1', 'anda-2', 'espalda'].map(n => 'luna/luna-mevi-' + n)), LAM = {};
    const lamina = n => new Promise(ok => new T.TextureLoader().load(raiz + 'packs/onride/moonexplorer/' + (n.indexOf('/') < 0 ? 'feria/' : '') + n + '.webp' + v, t => { t.encoding = T.sRGBEncoding; t.anisotropy = 4; LAM[n] = t; tira.push(t); ok(); }, undefined, () => { console.warn('MOON EXPLORER · lámina', n); ok(); }));
    return Promise.all([ctx.carga('viaje.glb'), fetch(raiz + 'packs/onride/moonexplorer/modelos/modelos.json' + v).then(r => r.json())].concat(NLAM.map(lamina))).then(q => { const gl = q[0], MOD = q[1]; if (!gl) throw new Error('viaje.glb'); ctx.MOD = MOD;
      const N = {}, luzBN = ctx.luzMat.clone(); tira.push(luzBN); bn(luzBN);
      gl.scene.traverse(o => { if (o.name) N[o.name] = o; if (!o.isMesh) return; const m = o.material, vis = /^visor/.test(o.name); o.castShadow = o.receiveShadow = !vis && !/^gag_|^capsula/.test(o.name);
        if (/__luz$/.test(o.name)) { o.material = vis ? ctx.luzMat : luzBN; o.castShadow = o.receiveShadow = false; return; }
        if (vis) { o.material = m.clone(); tira.push(o.material); if (o.material.transparent || o.material.opacity < 1) { o.material.transparent = true; o.material.depthWrite = false; o.material.side = T.DoubleSide; } return; }
        if (m.transparent || m.opacity < 1) { m.transparent = true; m.depthWrite = false; m.side = T.DoubleSide; o.renderOrder = 6; o.castShadow = false; m.envMapIntensity = 1.5; } else m.envMapIntensity = m.metalness > .5 ? 1.2 : .8;
        ['map', 'normalMap', 'roughnessMap', 'metalnessMap'].forEach(k => { if (m[k]) m[k].anisotropy = 4; }); bn(m); });
      const CAP = N.capsula, CAN = N.canon, VIS = N.visor, OJO = N.capsula_ojo.position.clone(), agujas = [0, 1, 2].map(i => N['capsula_aguja' + i]), palancas = [0, 1].map(i => N['capsula_palanca' + i]);

      /* ---- decorado del acto 1 (SET): un teatro de papel. Las láminas de la feria (grabados) hacen de bastidores, el público va recortado
              en primer término y se mueve con paralaje al paso de la cápsula; detrás de la boca pintada del cañón está el ánima de verdad ---- */
      const SET = new T.Group(); SET.name = 'decorado'; SET.matrixAutoUpdate = false; S.add(SET); CAN.scale.setScalar(1.6); CAN.position.set(0, -1.44, 0); SET.add(CAN);   /* 1,6 veces desde la recámara: el ánima (radio 2,3) queda por fuera del cuarto pintado de la cabina */
       CAN.traverse(o => { if (o.isMesh && o.material.color && !/__luz$/.test(o.name)) o.material.color.multiplyScalar(.42); });   /* el ánima, en penumbra */
      const tTe = cieloPapel(T), tGl = globoLuna(T); tira.push(tTe, tGl);
      const FER = new T.Group(); FER.name = 'feria'; SET.add(FER); const BAILA = [], gLam = new T.PlaneGeometry(1, 1); tira.push(gLam);
      const lam = (n, an, al, x, y, z, ry, ord, esp) => { const t = LAM[n]; if (!t) return null; const m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, side: esp ? T.BackSide : T.FrontSide }); bn(m); tira.push(m);
        const q = new T.Mesh(gLam, m); q.scale.set(esp ? -an : an, al, 1); q.position.set(x, y, z); q.rotation.y = ry; q.renderOrder = ord; FER.add(q); return q; };
      /* bastidores: el gran cañón al frente (con la boca abierta), la feria a los lados y detrás */
      lam('frente', 60, 33.75, .04, 4.09, 3, 0, -24); lam('izq', 55, 30.9, -24, 5.6, 30.5, Math.PI / 2, -22); lam('der', 55, 30.9, 24, 5.6, 30.5, -Math.PI / 2, -22); lam('izq', 55, 30.9, 0, 5.6, 58, Math.PI, -24, 1);
      /* el público: dos grupos tras el cordón, junto a la boca, y una fila a cada lado de la vía; cada lámina salta y se mece a su aire */
      { const pon = (q, f, a) => { if (q) BAILA.push({ o: q, y: q.position.y, f, a, p: BAILA.length * 1.7 }); };
        pon(lam('publico-frente', 11, 3.2, 0, 1.5, 13, 0, -19), 5.2, .07);
        [-1, 1].forEach(s => [21, 29.5, 38, 46.5, 55].forEach((z, i) => { const k = (i + (s > 0 ? 1 : 0)) % 2, w = k ? 8.05 : 8.65; pon(lam(k ? 'publico-der' : 'publico-izq', w, 3, s * (7.6 + (i % 2) * 1.3), 1.35, z, -s * Math.PI / 2, -20, (i >> 1) % 2), 4.3 + i * .37, .06 + (i % 3) * .02); })); }
      /* la recámara: un embudo oscuro entre la boca pintada y el ánima */
      { const g = new T.CylinderGeometry(6.6, 3.1, 3.4, 40, 1, true), m = new T.MeshBasicMaterial({ color: 0x060606, side: T.BackSide }), o = new T.Mesh(g, m); o.rotation.x = Math.PI / 2; o.position.set(0, 2.4, 1.25); SET.add(o); tira.push(g, m); }
      const tel = new T.Mesh(new T.SphereGeometry(900, 48, 24), new T.MeshBasicMaterial({ map: tTe, side: T.BackSide, depthWrite: false, transparent: true, toneMapped: false })); bn(tel.material); tel.matrixAutoUpdate = false; tel.renderOrder = -30; tel.frustumCulled = false; S.add(tel);
      const lsol = new T.DirectionalLight(0xfff4e0, 2.3), lhem = new T.HemisphereLight(0x8a8a8a, 0x2b2b2b, .75); lsol.position.set(-26, 42, 34); lsol.target.position.set(0, 2, -6); SET.add(lsol, lsol.target, lhem);
      [[-5.4, 4.6, 8], [5.4, 4.6, 20]].forEach(p => { const f = new T.PointLight(0xffd9a0, 1.4, 22, 1.6); f.position.set(p[0], p[1], p[2]); SET.add(f); });
      /* anillos del ánima: dan la medida de la velocidad dentro del tubo */
      const EL = 10 * G, eje = s => s < 0 ? [0, 1.95 + .45 * ss(-8, 0, s), -s] : [0, 2.4 + s * Math.sin(EL), -s * Math.cos(EL)];
      { const ga = new T.TorusGeometry(2.26, .07, 8, 48), ma = new T.MeshBasicMaterial({ color: 0x8a7452 }); bn(ma); tira.push(ga, ma); for (let i = 0; i < 11; i++) { const a = new T.Mesh(ga, ma), e = eje(3 + i * 4.8); a.position.set(e[0], e[1], e[2]); a.rotation.x = EL; SET.add(a); } }

      /* ---- la cabina: la cápsula cuelga de C con los ojos en el origen ---- */
      C.add(CAP); CAP.position.copy(OJO).multiplyScalar(-1); CAP.rotation.set(0, 0, 0);
      const lamp = new T.PointLight(0xffdcae, .9, 7, 1.4); lamp.position.set(0, .7, -.2); CAP.add(lamp);
      /* por dentro la cabina es un decorado pintado (PIN): seis láminas que cierran un cuarto alrededor de los ojos, con los cristales recortados
         para que el espacio de verdad se vea por ellos. La cápsula modelada (CAP) solo se enseña por fuera, posada en la Luna. */
      const PIN = new T.Group(); PIN.name = 'cabina_pintada'; C.add(PIN); const capMallas = []; CAP.traverse(o => { if (o.isMesh) capMallas.push(o); });
      const CX = 2, CY = 2, CZ = 2.714, cF = -1, cS = -1.1, cY = cS + CY / 2, cZ = cF + CZ / 2;
      const pared = (n, an, al, x, y, z, rx, ry, rz, opaca) => { const t = LAM['cabina/' + n]; if (!t) return; const m = new T.MeshBasicMaterial({ map: t, transparent: !opaca, depthWrite: !!opaca, toneMapped: false }); bn(m); tira.push(m);
        const q = new T.Mesh(gLam, m); q.scale.set(an, al, 1); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.renderOrder = 900; PIN.add(q); };
      pared('frente', CX, CY, 0, cY, cF, 0, 0, 0); pared('atras', CX, CY, 0, cY, cF + CZ, 0, Math.PI, 0, 1); pared('izq', CZ, CY, -CX / 2, cY, cZ, 0, Math.PI / 2, 0); pared('der', CZ, CY, CX / 2, cY, cZ, 0, -Math.PI / 2, 0);
      pared('techo', CZ, CX, 0, cS + CY, cZ, Math.PI / 2, 0, Math.PI / 2); pared('suelo', CX, CZ, 0, cS, cZ, -Math.PI / 2, 0, 0, 1);
      /* listones de latón en las doce aristas: tapan el encuentro entre láminas */
      { const t = LAM['cabina/liston']; if (t) { const m = new T.MeshBasicMaterial({ map: t, toneMapped: false, side: T.DoubleSide }); bn(m); tira.push(m); const A = .1, e = .03, x1 = CX / 2 - e, y0 = cS + e, y1 = cS + CY - e, z0 = cF + e, z1 = cF + CZ - e, R4 = Math.PI / 4;
          const lis = (lar, x, y, z, rx, ry, rz) => { const q = new T.Mesh(gLam, m); q.scale.set(lar, A, 1); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.rotation.order = 'YXZ'; q.renderOrder = 901; PIN.add(q); };
          [-1, 1].forEach(sx => { lis(CY, sx * x1, cY, z0, 0, -sx * R4, Math.PI / 2); lis(CY, sx * x1, cY, z1, 0, Math.PI + sx * R4, Math.PI / 2);   /* verticales */
            lis(CZ, sx * x1, y1, cZ, sx * R4 * 0, -sx * Math.PI / 2, 0); lis(CZ, sx * x1, y0, cZ, 0, -sx * Math.PI / 2, 0); });   /* largueros de techo y suelo */
          [z0, z1].forEach((z, i) => { lis(CX, 0, y1, z, 0, i ? Math.PI : 0, 0); lis(CX, 0, y0, z, 0, i ? Math.PI : 0, 0); }); } }
      { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
        const t = new T.CanvasTexture(c), m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }), q = new T.Mesh(gLam, m); q.scale.set(.32, .3, 1); q.rotation.x = -Math.PI / 2; q.position.set(-.7, cS + .472, -.7); q.renderOrder = 1; PIN.add(q); tira.push(t, m);
        /* Mevi viaja subida a un cajón de la misma madera: así su cara queda a la altura de los ojos de buey y no tapa la vista */
        const ts = LAM['cabina/suelo']; if (ts) { const gb = new T.BoxGeometry(.36, .46, .36), mb = new T.MeshBasicMaterial({ map: ts, toneMapped: false, color: 0xb0a59a }); bn(mb); tira.push(gb, mb); const b = new T.Mesh(gb, mb); b.position.set(-.7, cS + .23, -.7); b.rotation.y = .5; PIN.add(b); } }
      const dentro = b => { PIN.visible = b; capMallas.forEach(o => { o.visible = !b; }); }; dentro(true);

      /* ---- el espacio (ESP): estrellas que se estiran con la velocidad, la Tierra que queda atrás, la Luna que crece y los vecinos ---- */
      const ESP = new T.Group(); ESP.name = 'espacio'; S.add(ESP); ESP.visible = false;
      const NS = 1500, ps = new Float32Array(NS * 6), pe = new Float32Array(NS * 2), pk = new Float32Array(NS * 6), rs = azar(99);
      for (let i = 0; i < NS; i++) { const a = rs() * TAU, r = 7 + Math.pow(rs(), 1.6) * 150, z = rs() * 400, b = .45 + rs() * .55, k = rs(); for (let e = 0; e < 2; e++) { ps[i * 6 + e * 3] = Math.cos(a) * r; ps[i * 6 + e * 3 + 1] = Math.sin(a) * r; ps[i * 6 + e * 3 + 2] = z; pe[i * 2 + e] = e; pk[i * 6 + e * 3] = b * (k < .2 ? 1 : .86); pk[i * 6 + e * 3 + 1] = b * .93; pk[i * 6 + e * 3 + 2] = b * (k > .8 ? .8 : 1); } }
      const gS = new T.BufferGeometry(); gS.setAttribute('position', new T.BufferAttribute(ps, 3)); gS.setAttribute('aE', new T.BufferAttribute(pe, 1)); gS.setAttribute('color', new T.BufferAttribute(pk, 3));
      const mS = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uZ: { value: 0 }, uL: { value: .1 }, uO: { value: 1 } },
        vertexShader: 'attribute float aE; attribute vec3 color; varying vec3 vC; uniform float uZ, uL; void main() { vec3 p = position; p.z = mod(p.z + uZ, 400.) - 340. - aE * uL; vC = color * smoothstep(-340., -280., p.z) * (1. - aE * .75); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
        fragmentShader: 'varying vec3 vC; uniform float uO; void main() { gl_FragColor = vec4(vC * uO, 1.); }' });
      const rayas = new T.LineSegments(gS, mS); rayas.frustumCulled = false; rayas.renderOrder = -10; ESP.add(rayas); tira.push(gS, mS);
      { const n = 1400, p = new Float32Array(n * 3), r2 = azar(5); for (let i = 0; i < n; i++) { const u = r2() * 2 - 1, a = r2() * TAU, s = Math.sqrt(1 - u * u); p[i * 3] = Math.cos(a) * s * 850; p[i * 3 + 1] = u * 850; p[i * 3 + 2] = Math.sin(a) * s * 850; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.PointsMaterial({ color: 0xdfe6ff, size: 1.6, sizeAttenuation: false, transparent: true, depthWrite: false }); const o = new T.Points(g, m); o.renderOrder = -20; o.frustumCulled = false; ESP.add(o); ESP.userData.fijas = m; tira.push(g, m); }
      const solE = new T.DirectionalLight(0xfffaf0, 2.8), hemE = new T.HemisphereLight(0x1a2030, 0x06070a, .55); solE.position.set(6, 5, 3); ESP.add(solE, solE.target, hemE);
      const tierraE = new T.Mesh(new T.SphereGeometry(1, 48, 32), new T.MeshStandardMaterial({ roughness: .85, metalness: 0 })), lunaE = new T.Mesh(new T.SphereGeometry(1, 64, 40), new T.MeshStandardMaterial({ map: tGl, bumpMap: tGl, bumpScale: .02, roughness: 1, metalness: 0 })); [tierraE, lunaE].forEach(o => { o.material.transparent = true; o.renderOrder = -5; });   /* se pintan después de las estelas y las tapan */ ESP.add(tierraE, lunaE);
      new T.TextureLoader().load(raiz + 'packs/onride/moonexplorer/tierra/dia.jpg' + v, t => { t.encoding = T.sRGBEncoding; tierraE.material.map = t; tierraE.material.needsUpdate = true; tira.push(t); });
      /* los vecinos: láminas pintadas que miran siempre a quien viaja. [lámina, entra (s desde el inicio de la hipervelocidad), dura, lado, distancia, altura, ancho (m), vaivén, adelanta, frase] */
      const gagL = (n, an) => { const t = LAM['gags/' + n]; if (!t) return null; const m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide }); tira.push(m);
        const q = new T.Mesh(gLam, m); q.userData.an = an; q.userData.al = an * t.image.height / t.image.width; q.scale.set(an, q.userData.al, 1); q.renderOrder = 5; q.visible = false; q.frustumCulled = false; ESP.add(q); return q; };
      const GAGS = [['satelite', 1.5, 9, 1, 3.3, .25, 7, .1, 0, 'g_sat'], ['marciano-1', 7, 11, -1, 2.5, -.15, 5.2, .05, 0, 'g_marciano'], ['autobus', 14.5, 8, 1, 3.6, -.2, 10, .02, 1, 'g_loco'], ['pato', 19.5, 8, -1, 2.7, -.3, 3.6, .12, 0, 'g_pato'],
        ['tostadora', 26.5, 7, -1, 2.7, .1, 3.8, .1, 0, 'g_tosta'], ['sofa', 28.5, 6.5, 1, 3.3, -.3, 5.6, .16, 0, ''], ['gnomo', 33.5, 4.5, -1, 1.9, .5, 1.3, .5, 0, 'g_trastos']]
        .map(g => ({ n: g[0], o: gagL(g[0], g[6]), t0: g[1], d: g[2], l: g[3], x: g[4], y: g[5], w: g[7], inv: g[8], tx: g[9] })).filter(g => g.o);
      const BOTA = gagL('bota', .5), GMAR = (GAGS.find(g => g.n === 'marciano-1') || {}).o, saluda = t => { if (GMAR) GMAR.material.map = LAM['gags/marciano-' + (1 + (Math.floor(t * 3.2) & 1))] || GMAR.material.map; };

      /* ---- el casco (acto 2 en adelante): aro, cristal y cuatro pilotos que respiran, pegados a la cabeza ---- */
      const leds = [], casco = []; VIS.updateMatrixWorld(true); { const inv = new T.Matrix4().copy(VIS.matrixWorld).invert(), l = []; VIS.traverse(o => { if (o.isMesh) l.push(o); });
        l.forEach(o => { const loc = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld); if (/led/.test(o.name)) { o.material = new T.MeshBasicMaterial({ color: 0x38e6ff, toneMapped: false }); tira.push(o.material); leds.push(o); o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(new T.Vector3()); loc.multiply(new T.Matrix4().makeTranslation(c.x, c.y, c.z)).multiply(new T.Matrix4().makeScale(.3, .3, .3)).multiply(new T.Matrix4().makeTranslation(-c.x, -c.y, -c.z)); } U.pega(o, loc); o.renderOrder = /cristal/.test(o.name) ? 980 : 981; o.visible = false; casco.push(o); }); }
      let cascoOn = false; const ponCasco = b => { if (b === cascoOn) return; cascoOn = b; casco.forEach(o => { o.visible = b; }); if (ctx.SN) ctx.SN.casco(b); };

      /* ---- Mevi ---- */
      let MV = null, mvH = 1, mvY = 0, burb = null, casq = null, fin = false;
      /* Mevi pintada (láminas de Gemini, como la carátula): un cartón que mira siempre a quien la ve y cambia de pose según lo que hace (parada, andando, de espaldas, saluda, señala, salta de alegría) */
      const PMT = n => LAM['luna/luna-mevi-' + n]; let PM = null;
      if (['de-pie', 'saluda', 'senala', 'feliz', 'anda-1', 'anda-2', 'espalda'].every(PMT)) {
        const g = new T.Group(), m = new T.MeshBasicMaterial({ map: PMT('de-pie'), transparent: true, alphaTest: .04, toneMapped: false }), q = new T.Mesh(gLam, m), cv = document.createElement('canvas'); cv.width = cv.height = 64; { const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
        const tb = new T.CanvasTexture(cv), mb = new T.MeshBasicMaterial({ map: tb, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }), bl = new T.Mesh(gLam, mb); bn(m); bn(mb); tira.push(m, tb, mb); q.renderOrder = 8; bl.renderOrder = 7; bl.rotation.x = -Math.PI / 2; g.add(bl, q); g.name = 'mevi_pintada';
        const vc = new T.Vector3(), pq = new T.Quaternion(), yq = new T.Quaternion(), YA = new T.Vector3(0, 1, 0), f3 = new T.Vector3(), c3 = new T.Vector3();
        PM = { g, ges: '', hasta: 0, t0: 0, x: 0, z: 0, v: 0, fase: 0,
          pon(padre, x, y, z, alto, dx, dz) { if (g.parent !== padre) padre.add(g); const ahora = performance.now() / 1000, dt = Math.min(.25, Math.max(.001, ahora - this.t0)), sp = this.t0 ? Math.hypot(x - this.x, z - this.z) / dt : 0; this.t0 = ahora; this.x = x; this.z = z; this.v += (Math.min(sp, 8) - this.v) * Math.min(1, dt * 5); this.fase += dt * (3 + this.v * .9);
            const ph = alto * 700 / 688, pw = ph * 534 / 700; g.position.set(x, y + ph * (.5 - 6 / 700), z); g.visible = true; g.updateMatrixWorld(true); padre.getWorldQuaternion(pq); const cam = op.cam; if (cam) cam.getWorldPosition(vc); const wp = g.getWorldPosition(c3.set(0, 0, 0)); const cx = vc.x - wp.x, cz = vc.z - wp.z, yaw = Math.atan2(cx, cz);
            yq.setFromAxisAngle(YA, yaw); g.quaternion.copy(pq).invert().multiply(yq);
            f3.set(dx == null ? 0 : dx, 0, dz == null ? 1 : dz).applyQuaternion(pq).normalize(); const lado = f3.x * Math.cos(yaw) - f3.z * Math.sin(yaw), haz = f3.x * Math.sin(yaw) + f3.z * Math.cos(yaw);   /* lado: + hacia la derecha de la imagen; haz: + hacia quien mira */
            let pose = 'de-pie', fl = 1, salto = 0;
            if (ahora < this.hasta) pose = this.ges; else if (this.v > .35) { if (haz < -.5) { pose = 'espalda'; salto = Math.abs(Math.sin(this.fase)) * .04; } else { pose = (Math.floor(this.fase / Math.PI) & 1) ? 'anda-2' : 'anda-1'; fl = lado < 0 ? -1 : 1; salto = Math.abs(Math.sin(this.fase)) * .03; } }
            if (m.map !== PMT(pose)) { m.map = PMT(pose); m.needsUpdate = true; }
            q.scale.set(pw * fl, ph, 1); q.position.y = salto; q.position.x = 0; bl.scale.set(alto * .8, alto * .5, 1); bl.position.set(0, -ph * (.5 - 6 / 700) + .03, 0); }, gesto(n) { if (n === 'saluda' || n === 'senala' || n === 'feliz') { this.ges = n; this.hasta = performance.now() / 1000 + 2.6; } } };
      }
      const MEVI = { get lista() { return !!PM || !!MV; },
        /* la coloca de pie en «padre», con los pies en (x, y, z), «alto» metros de alta y mirando hacia (dx, dz) */
        pon(padre, x, y, z, alto, dx, dz) { if (PM) return PM.pon(padre, x, y, z, alto, dx, dz); if (!MV) return; const p = MV.piv, k = alto / mvH; if (p.parent !== padre) padre.add(p); p.scale.set(-k, k, k); p.position.set(x, y - mvY * k, z); if (dx != null) MV.gira(Math.atan2(dx, dz)); p.visible = true; },
        gesto(n) { if (PM) PM.gesto(n); else if (MV) MV.gesto(n); }, casco(b) { if (burb) burb.visible = b; if (casq) casq.visible = b; }, oculta() { if (PM) PM.g.visible = false; else if (MV) MV.piv.visible = false; }, get piv() { return PM ? PM.g : MV ? MV.piv : null; } };
      if (op.mevi && !PM) Promise.resolve(op.mevi(C)).then(m => { if (!m) return; if (fin) { m.quita(); return; } const p = m.piv; p.scale.set(1, 1, 1); p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); const ry = C.rotation.y; C.rotation.y = 0; C.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(p); C.rotation.y = ry; mvH = Math.max(.2, bb.max.y - bb.min.y); mvY = bb.min.y;
        p.traverse(o => { if (o.isMesh) { bn(o.material); o.castShadow = true; } });
        /* traje espacial blanco como en la carátula: lo lila de su ropa pasa a blanco (copia propia de la malla; el ribete lima se queda) */
        p.traverse(o => { const g0 = o.isMesh && o.geometry, c0 = g0 && g0.attributes.aMC; if (!c0) return; const g = g0.clone(), c = g.attributes.aMC, q = c.array; tira.push(g); o.geometry = g;
          for (let i = 0; i < q.length; i += 3) { const r = q[i], v = q[i + 1], b = q[i + 2]; if (r > .08 && b > .12 && r > v * 3 && b > v * 3) { const k = .8 + .5 * (r + b); q[i] = .8 * k; q[i + 1] = .83 * k; q[i + 2] = .87 * k; } }
          /* guantes y botas grises y franjas lima en muñecas y tobillos, como en la carátula: se pinta según el hueso que manda en cada vértice */
          const sk = o.isSkinnedMesh && o.skeleton, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, ps = g.attributes.position;
          if (sk && si && sw && ps && c.itemSize === 3) { const nom = sk.bones.map(b => b.name), pos = sk.boneInverses.map(m => new T.Vector3().setFromMatrixPosition(new T.Matrix4().copy(m).invert())), v = new T.Vector3(), ab = new T.Vector3(), GR = [.085, .095, .115], LI = [.32, .85, .06], XYZW = ['getX', 'getY', 'getZ', 'getW'];
            const hijo = (i, re) => { const b = sk.bones[i].children.find(h => h.isBone && re.test(h.name)), j = b ? sk.bones.indexOf(b) : -1; return j >= 0 ? pos[j] : null; };
            for (let i = 0; i < ps.count; i++) { let bi = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw[XYZW[k]](i); if (w > bw) { bw = w; bi = si[XYZW[k]](i); } } const n = nom[bi] || ''; let col = null;
              if (/Hand|Thumb|Index|Middle|Ring|Pinky|Foot|Toe/.test(n)) col = GR;
              else if (/ForeArm$|(Left|Right)Leg$/.test(n)) { const A = pos[bi], B = hijo(bi, /Hand$|Foot$/); if (B) { v.fromBufferAttribute(ps, i).applyMatrix4(o.bindMatrix); const u = v.sub(A).dot(ab.copy(B).sub(A)) / ab.lengthSq(), pierna = /Leg$/.test(n); if (u > (pierna ? .74 : .8)) col = GR; else if (u > (pierna ? .5 : .56)) col = LI; } }
              if (col) { q[i * 3] = col[0]; q[i * 3 + 1] = col[1]; q[i * 3 + 2] = col[2]; } } }
          c.needsUpdate = true; });
        let nb = null; p.traverse(o => { if (o.isBone && /Neck$/.test(o.name)) nb = o; }); const vq = new T.Vector3(); let yN = mvY + mvH * .5; if (nb) { p.updateMatrixWorld(true); nb.getWorldPosition(vq); p.worldToLocal(vq); yN = vq.y; }
        const hC = (bb.max.y - yN) * .5, rB = hC * 1.22;
        /* su casco: una burbuja que solo se ve por el borde y por el brillo del sol, con su collar */
        burb = new T.Group(); const mb = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uS: { value: new T.Vector3(.5, .7, .5) } },
          vertexShader: 'varying vec3 vN, vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
          fragmentShader: 'varying vec3 vN, vV; uniform vec3 uS; void main() { vec3 n = normalize(vN); float f = pow(1. - abs(dot(n, normalize(vV))), 2.6); float b = pow(max(dot(reflect(-normalize(vV), n), normalize(uS)), 0.), 60.); gl_FragColor = vec4(vec3(.82, .93, 1.) + b, .05 + f * .62 + b * .9); }' });
        const e = new T.Mesh(new T.SphereGeometry(rB, 32, 20), mb), a = new T.Mesh(new T.TorusGeometry(rB * .6, rB * .09, 10, 32), new T.MeshStandardMaterial({ color: 0xe9edf2, roughness: .45, metalness: .2 })); a.rotation.x = Math.PI / 2; a.position.y = -hC * .96; e.renderOrder = 9; burb.add(e, a); burb.position.set(0, yN + hC, 0); burb.visible = false; p.add(burb);
        /* el casco sigue al cuello (va con un fotograma de retraso, no se nota) */
        if (nb) e.onBeforeRender = () => { nb.getWorldPosition(vq); p.worldToLocal(vq); burb.position.set(vq.x, vq.y + hC, vq.z); };
        /* mochila de soporte vital, caja de mandos en el pecho y casco blanco abierto por delante, como en la carátula: van cogidos a sus huesos */
        try { const hs = {}; p.traverse(o => { if (o.isBone) { const k = o.name.replace(/^mixamorig:?/, ''); if (!hs[k]) hs[k] = o; } }); const lp = b => { const w = new T.Vector3(); b.getWorldPosition(w); return p.worldToLocal(w); };
          if (hs.Spine2 && hs.Hips && hs.Head) { p.updateMatrixWorld(true); const f = new T.Vector3(0, 0, 1); if (hs.LeftFoot && hs.LeftToeBase) { f.copy(lp(hs.LeftToeBase)).sub(lp(hs.LeftFoot)).setY(0); if (f.lengthSq() < 1e-8) f.set(0, 0, 1); f.normalize(); }
            const hip = lp(hs.Hips), cue = new T.Vector3(0, yN, 0), esp = lp(hs.Spine2), alt = Math.max(.05, (yN - hip.y)), ry = Math.atan2(f.x, f.z), u = mvH;
            const mB = new T.MeshStandardMaterial({ color: 0xe4e8ee, roughness: .55, metalness: .05 }), mG = new T.MeshStandardMaterial({ color: 0x6d747e, roughness: .45, metalness: .35 }), mL = new T.MeshStandardMaterial({ color: 0x9dff3a, emissive: 0x3c7a10, roughness: .5 }), mC = new T.MeshStandardMaterial({ color: 0x38e6ff, emissive: 0x1a7f96, roughness: .4 }); [mB, mG, mL, mC].forEach(x => { bn(x); tira.push(x); });
            const pon = (geo, mat, x, y, z, sx, sy, sz, padre) => { const me = new T.Mesh(geo, mat); me.position.set(x, y, z); me.scale.set(sx, sy, sz); me.castShadow = true; padre.add(me); tira.push(geo); return me; }, esf = new T.SphereGeometry(1, 20, 14), cil = new T.CylinderGeometry(1, 1, 1, 14);
            const tor = new T.Group(); tor.position.set(esp.x, hip.y + alt * .56, esp.z); tor.rotation.y = ry; p.add(tor);
            pon(esf, mB, 0, 0, -u * .085, u * .105, alt * .46, u * .06, tor); pon(esf, mG, 0, alt * .34, -u * .1, u * .075, alt * .13, u * .04, tor);   /* mochila y su tapa */
            [-1, 1].forEach(k => pon(cil, mG, k * u * .05, alt * .02, -u * .135, u * .022, alt * .5, u * .022, tor));   /* dos botellas */
            pon(esf, mL, 0, -alt * .3, -u * .14, u * .02, u * .02, u * .012, tor);
            pon(esf, mG, 0, alt * .02, u * .075, u * .06, alt * .16, u * .028, tor); pon(esf, mL, -u * .025, alt * .05, u * .1, u * .012, u * .012, u * .008, tor); pon(esf, mC, u * .025, alt * .05, u * .1, u * .012, u * .012, u * .008, tor);   /* caja de mandos del pecho con sus dos pilotos */
            p.updateMatrixWorld(true); hs.Spine2.attach(tor);
            /* casco: media esfera blanca por detrás y un aro alrededor de la cara; se quita con la burbuja */
            const cab = new T.Group(); cab.position.set(0, yN + hC, 0); cab.rotation.y = ry; p.add(cab);
            const gC = new T.SphereGeometry(rB * 1.03, 28, 18, 0, Math.PI); tira.push(gC); const mB2 = new T.MeshStandardMaterial({ color: 0xe4e8ee, roughness: .55, metalness: .05, side: T.DoubleSide }); bn(mB2); tira.push(mB2); const c1 = new T.Mesh(gC, mB2); c1.rotation.y = Math.PI; c1.castShadow = true; cab.add(c1);   /* la mitad de atrás */
            const gA = new T.TorusGeometry(rB * 1.03, rB * .07, 10, 36); tira.push(gA); cab.add(new T.Mesh(gA, mB)); [-1, 1].forEach(k => pon(cil, mG, k * rB * 1.04, 0, 0, rB * .2, rB * .12, rB * .2, cab).rotation.z = Math.PI / 2);   /* aro y los dos discos de las orejas */
            p.updateMatrixWorld(true); hs.Head.attach(cab); cab.visible = false; casq = cab; } } catch (e2) { console.warn('MOON EXPLORER · traje', e2); }
        MV = m; }).catch(e => console.warn('MOON EXPLORER · Mevi', e));

      /* ---- el reloj: lo que pasa una sola vez al cruzar su instante ---- */
      let mira = 0, miraObj = 0, tAnt = -1, tPaso = 0, zS = 0, tEx = 0, modoAnt = ''; const DESC = MOD.rutas.acto2_descenso, ALT = MOD.rutas.acto2_alturas, POSA = [3.5, 2];
      const cr = (a, f) => { const n = a.length - 1, i = cl(Math.floor(f), 0, n - 1), u = cl(f - i, 0, 1), p0 = a[Math.max(0, i - 1)], p1 = a[i], p2 = a[i + 1], p3 = a[Math.min(n, i + 2)], h = (q0, q1, q2, q3) => .5 * ((2 * q1) + (-q0 + q2) * u + (2 * q0 - 5 * q1 + 4 * q2 - q3) * u * u + (-q0 + 3 * q1 - 3 * q2 + q3) * u * u * u); return typeof p1 === 'number' ? h(p0, p1, p2, p3) : [h(p0[0], p1[0], p2[0], p3[0]), h(p0[1], p1[1], p2[1], p3[1])]; };
      const SN = () => ctx.SN, son = (n, p, vol, vel) => { if (ctx.SN) ctx.SN.fx(n, p, vol, vel); };
      const mS1 = new T.Matrix4(), mS2 = new T.Matrix4(), mS3 = new T.Matrix4(), A2 = [[0, 0], [-2.4, -4.8], [-4.2, -8.6]];
      function capsulaAlSuelo(b) { if (b && CAP.parent !== W) { W.add(CAP); CAP.position.set(POSA[0], L.altura(POSA[0], POSA[1]) + 1.95, POSA[1]); CAP.rotation.set(0, -.5, 0); lamp.intensity = .5; dentro(false); } else if (!b && CAP.parent !== C) { C.add(CAP); CAP.position.copy(OJO).multiplyScalar(-1); CAP.rotation.set(0, 0, 0); lamp.intensity = .9; dentro(true); } }

      const D = { T: TM, mevi: MEVI, N, saluda, visitas: [GMAR, (GAGS.find(g => g.n === 'pato') || {}).o].filter(Boolean), ponCasco, get casco() { return cascoOn; }, uBN, capsula: CAP, POSA,
        salta() { tAnt = -1; U.calla(); },
        /* modo foto libre (pruebas): el mundo lunar a la vista y nada del viaje por medio */
        pose() { SET.visible = tel.visible = ESP.visible = false; W.visible = true; capsulaAlSuelo(true); U.fundido(0); U.cartel('', 0); U.peli.material.uniforms.uA.value = 0; uBN.value = 0; },
        avanza(dt, t, corre) { if (t < TM.hiper || t >= TM.luna) miraObj = 0; mira += (miraObj - mira) * Math.min(1, dt * 1.6); ctx.giro = -mira;
          const yaw = ctx.yaw(), una = te => corre && tAnt >= 0 && tAnt < te && t >= te, s1 = t < TM.baja, modo = t < TM.hiper ? 'canon' : t < TM.baja ? 'hiper' : t < TM.pie ? 'baja' : 'pie';
          if (MV) MV.avanza(dt); C.rotation.y = yaw; let exp = ME.CFG.exposicion;
          if (modo !== modoAnt) { modoAnt = modo; if (SN()) { SN().musica(modo === 'canon' ? 'cine' : 'espacio', modo === 'canon' ? .42 : .5); SN().casco(false); } }
          /* ===== ACTO 1 ===== */
          if (s1) { W.visible = false; ponCasco(false); capsulaAlSuelo(false); MEVI.casco(false);
            const tb = t - TM.bum, bnv = 1 - ss(.4, 5.5, tb); uBN.value = bnv; U.peli.material.uniforms.uA.value = bnv; exp *= 1 + bnv * .07 * Math.sin(t * 31) * Math.sin(t * 7.3);
            U.cartel('c1', ss(.2, .9, t) * (1 - ss(3.6, 4.2, t))); U.fundido(Math.max(1 - ss(0, 1.2, t), t > TM.bum ? (1 - ss(.05, .9, tb)) * .9 : 0, ss(TM.baja - .7, TM.baja - .05, t)), t > TM.bum - 1);
            /* la cápsula: rueda por la vía (s < 0), entra en la recámara y sale disparada por el ánima */
            let s = t < TM.breech ? -40 + 38.5 * ss(TM.rueda, TM.breech, t) : t < TM.bum ? -1.5 + 4.5 * ss(TM.breech, TM.bum - 1.5, t) : 3 + 13 * tb * tb + 30 * Math.max(0, tb - 1.5) * (tb - 1.5);
            const e = eje(s), th = EL * ss(-1, 4, s), tiembla = CALMA ? 0 : t > TM.bum ? Math.exp(-tb * 1.2) * .05 : (t > TM.bum - 3 ? .004 : 0);
            SET.visible = s < 37; FER.visible = s < 8; if (FER.visible) BAILA.forEach(b => { const w = t * b.f + b.p; b.o.position.y = b.y + Math.abs(Math.sin(w)) * b.a; b.o.rotation.z = Math.sin(w * .5) * .014; }); tel.visible = tb < 3.4; tel.material.opacity = 1 - ss(1.3, 3.3, tb);
            mS1.makeRotationX(th); mS1.setPosition(e[0] + (Math.random() - .5) * tiembla, e[1] + (Math.random() - .5) * tiembla, e[2]); mS1.invert(); mS2.makeRotationY(yaw); mS3.makeTranslation(-OJO.x, -OJO.y, -OJO.z); SET.matrix.multiplyMatrices(mS2, mS3).multiply(mS1); SET.matrixWorldNeedsUpdate = true;
            mS1.extractRotation(SET.matrix); tel.matrix.copy(mS1); tel.matrixWorldNeedsUpdate = true;
            agujas.forEach((a, i) => { if (a) a.rotation.z = -1.1 + (t < TM.bum ? ss(TM.breech, TM.bum, t) * 1.5 : 2.1) + Math.sin(t * (7 + i * 3)) * (t < TM.bum ? .05 : .16); }); palancas.forEach((p, i) => { if (p) p.rotation.x = -.5 * ss(TM.bum - .5 - i * .3, TM.bum - .1, t); });
            if (MV || PM) { MEVI.pon(PIN, -.7, cS + .46, -.7, .62, .7, .7); if (una(1.5)) MEVI.gesto('saluda'); if (una(TM.bum - 1)) MEVI.gesto('senala'); if (una(TM.bum + 2.5)) MEVI.gesto('feliz'); }
            if (una(4.2)) U.dice('a1_listos'); if (una(TM.breech + .6)) { son('puerta', 0, .9); son('metal', 0, .5, .6); } if (una(TM.breech + 1.6)) U.dice('a1_cuenta'); [3, 2, 1].forEach(k => { if (una(TM.bum - k)) son('tic', 0, 1.4); });
            if (una(TM.bum)) { son('canon'); U.calla(); } if (una(TM.bum + 3.2)) U.dice('a1_color');
            if (SN()) SN().cohete(t < TM.bum ? (t > TM.rueda && t < TM.breech ? .12 : 0) : .25 + .75 * Math.exp(-tb * .25), t > TM.bum ? ss(0, 3, tb) * .8 : 0);
            /* --- hipervelocidad --- */
            const th2 = t - TM.hiper; if (th2 > 0) U.cartel('c2', ss(.5, 1.2, th2) * (1 - ss(3.4, 4.2, th2))); const vel = t < TM.bum ? 0 : 6 + 230 * ss(1.5, 9, tb) - 200 * ss(TM.luna, TM.baja, t); ESP.visible = tb > 1.4; ESP.rotation.y = yaw + (ctx.giro || 0); if (corre) zS += vel * dt; mS.uniforms.uZ.value = zS; mS.uniforms.uL.value = .15 + vel * .11; mS.uniforms.uO.value = ss(1.6, 5, tb); ESP.userData.fijas.opacity = ss(1.6, 5, tb);
            const kt = cl((t - TM.bum - 2) / (TM.baja - TM.bum - 2), 0, 1); tierraE.position.set(-34 - 60 * kt, -14 - 30 * kt, 70 + 900 * kt); tierraE.scale.setScalar(46); tierraE.rotation.y = 2.2 + t * .01; tierraE.visible = tb > 2.7;
            const kl = cl(th2 / (TM.baja - TM.hiper), 0, 1), dl = mz(900, 150, kl * kl); lunaE.position.set(dl * .12, dl * .1, -dl); lunaE.scale.setScalar(mz(26, 150, Math.pow(kl, 3))); lunaE.rotation.y = 4.2;
            let mW = 0, mA = 0;
            /* cada vecino llega de lejos por el ojo de buey, se queda un rato grande delante y se va por la ventana de su lado */
            GAGS.forEach(g => { const u = (th2 - g.t0) / g.d, o = g.o; o.visible = u > 0 && u < 1; if (!o.visible) return; const f = u + .13 * Math.sin(TAU * u), z = g.inv ? 42 - 102 * f : -60 + 102 * f; o.position.set(g.l * g.x * (1 + .3 * (1 - Math.sin(Math.PI * u))), g.y + .25 * Math.sin(t * 1.3 + g.t0), z);
              o.rotation.set(0, Math.atan2(-o.position.x, -o.position.z), Math.sin(t * (1 + g.w * 3) + g.t0) * g.w); o.scale.x = (g.l < 0 ? -1 : 1) * o.userData.an;
              if (g.tx && una(TM.hiper + g.t0 + g.d * .3)) { U.dice(g.tx); if (g.n === 'pato') son('pato', g.l * .6, .8); if (g.n === 'marciano-1') { son('sorpresa', -.5, .5); MEVI.gesto('saluda'); } if (g.n === 'autobus') son('whoosh', .6, .7); }
              if (g.n === 'velero' && una(TM.hiper + g.t0 + g.d * .3)) son('whoosh', .7, .8, .6); });
            saluda(t);
            /* en pantalla (sin gafas) la vista se vuelve sola hacia el vecino que pasa: si no, por las ventanas laterales nadie los ve */
            GAGS.forEach(g => { if (!g.o.visible || !g.tx) return; const u = (th2 - g.t0) / g.d, w = Math.pow(Math.sin(Math.PI * cl((u - .18) / .64, 0, 1)), 2), p = g.o.position; if (w > mW) { mW = w; mA = cl(Math.atan2(-p.x, -p.z), -.85, .85) * w; } });
            miraObj = (RR && RR.xr && RR.xr.isPresenting) ? 0 : mA;
            /* la bota: viene de frente, da en el morro de cristal y sale rebotada */
            if (BOTA) { const ub = th2 - 34.8; BOTA.visible = ub > 0 && ub < 4.5; if (BOTA.visible) { if (ub < 1.2) BOTA.position.set(.5 - .32 * ub, .3 - .1 * ub, -46 + 37.4 * ub); else { const w = ub - 1.2; BOTA.position.set(.12 + 1.1 * w, .18 + 1.6 * w, -1.12 - 2.5 * w - 5 * w * w); } BOTA.rotation.set(0, 0, ub * 5); if (una(TM.hiper + 34.8 + 1.2)) { son('cristal', 0, .6); son('bum', 0, .5); MEVI.gesto('feliz'); } } }
            if (una(TM.luna - .5)) U.dice('a2_frena');
          } else { SET.visible = tel.visible = ESP.visible = false; W.visible = true; uBN.value = 0; U.peli.material.uniforms.uA.value = 0; if (t < TM.libre) U.cartel('', 0);   /* en el paseo el cartel es suyo (el del final no debe apagarse en pausa) */ }
          /* ===== ALUNIZAJE (dentro de la cápsula, ya sobre el terreno real) ===== */
          if (modo === 'baja') { capsulaAlSuelo(false); ponCasco(false); MEVI.casco(false); const u = cl((t - TM.baja) / (TM.toca - TM.baja), 0, 1), f = (1 - Math.pow(1 - u, 2.3)) * (DESC.length - 1), p = cr(DESC, f), h = Math.max(1.95, cr(ALT, f)), tq = t - TM.toca;
            const bote = tq > 0 ? 1.15 * Math.exp(-tq * .85) * Math.abs(Math.sin(tq * 2.6)) : 0; P.x = p[0]; P.z = p[1]; P.rumbo = 0; P.alto = 1.95 + OJO.y; P.vuelo = (h - 1.95) + bote;
            U.fundido(Math.max(1 - ss(TM.baja, TM.baja + 1, t), ss(TM.sal, TM.sal + 1, t)), t < TM.baja + 1.2);
            if (MV || PM) MEVI.pon(PIN, -.7, cS + .46, -.7, .62, .7, .7); if (SN()) SN().cohete(tq < 0 ? .35 + .5 * u : 0, tq < 0 ? .4 * (1 - u) : 0);
            const hs = h - 1.95, sx = POSA[0], sz = POSA[1], sy = L.altura(sx, sz); if (corre && tq < 0 && hs < 30 && Math.random() < .9) U.emite(sx, sy + .05, sz, 5, { v: 5 + (30 - hs) * .22, ab: 1, arr: .12, r: 1.4, tam: .5, vida: 2.4 });   /* el chorro barre el polvo en sábana, a ras de suelo */
            [0, 1, 2, 3].forEach(k => { if (una(TM.toca + k * Math.PI / 2.6 + .001)) { son('boing', 0, 1 - k * .22); son('bum', 0, .9 - k * .22); U.emite(sx, sy + .05, sz, 46 - k * 10, { v: 3.2 - k * .6, arr: .5, r: 1.6, tam: .42, vida: 2.6 }); } });
            if (una(TM.toca + 1.4)) { U.dice('a2_bum'); MEVI.gesto('feliz'); } if (una(TM.sal)) son('siseo', 0, 1, 1.6); }
          /* ===== ACTO 2: fuera, con el casco puesto ===== */
          if (modo === 'pie') capsulaAlSuelo(true);   /* también si se salta directo al paseo: la cápsula se queda posada */
          if (modo === 'pie' && t < TM.libre) { capsulaAlSuelo(true); ponCasco(true); MEVI.casco(true); const ta = t - TM.pie, ua = ss(TM.anda, TM.anda + 14, t) * 2, i = Math.min(1, Math.floor(ua)), k = ua - i;
            P.x = mz(A2[i][0], A2[i + 1][0], k); P.z = mz(A2[i][1], A2[i + 1][1], k); P.rumbo = mz(-20, -37, ss(TM.anda, TM.anda + 12, t)) * G; P.alto += (ME.CFG.ojo - P.alto) * Math.min(1, dt * 6); P.vuelo = 0;
            U.fundido(1 - ss(0, 1.4, ta)); U.cartel('c3', ss(.3, 1, ta) * (1 - ss(3, 3.8, ta)));
            const fx = Math.sin(P.rumbo), fz = -Math.cos(P.rumbo), mxx = P.x + Math.cos(P.rumbo) * 1.15 + fx * 2.3, mzz = P.z + Math.sin(P.rumbo) * 1.15 + fz * 2.3, lle = ss(0, 3.4, ta), ex = mz(POSA[0] - 1.6, mxx, lle), ez = mz(POSA[1] - 1.2, mzz, lle), salto = Math.abs(Math.sin(t * 1.9)) * (.16 + .5 * (1 - lle) + (t > TM.anda && t < TM.anda + 14 ? .2 : 0));
            if (MV || PM) MEVI.pon(W, ex, L.altura(ex, ez) + salto, ez, 1.02, t > TM.pie + 5 && t < TM.pie + 10 ? -.2 : P.x - ex, t > TM.pie + 5 && t < TM.pie + 10 ? -1 : P.z - ez);
            if (una(TM.pie + 3.6)) { U.dice('a2_luna'); MEVI.gesto('feliz'); } if (una(TM.pie + 8)) { U.dice('a2_tierra'); MEVI.gesto('senala'); } if (una(TM.anda - .8)) { U.dice('a2_paso'); MEVI.gesto('invita'); } if (una(TM.anda + 14.6)) { U.dice('a2_modulo'); MEVI.gesto('senala'); }
            if (corre && t > TM.anda && t < TM.anda + 14) { tPaso -= dt; if (tPaso <= 0) { tPaso = .95; son('paso', 0, 1); U.emite(P.x + fx * .3, L.altura(P.x, P.z) + .03, P.z + fz * .3, 9, { v: .9, arr: .7, tam: .16, vida: 1.5 }); } } }
          /* los pilotos del casco respiran (despacio: es un detalle en la esquina, no una alarma) */
          if (cascoOn) { tEx += dt; const r = .55 + .45 * Math.sin(tEx * TAU / 4.2); leds.forEach((o, i) => { o.material.color.setRGB(.1 + .12 * r, .55 + .45 * r, .7 + .3 * r); }); }
          if (RR && t < TM.pie) RR.toneMappingExposure = exp; else if (RR) RR.toneMappingExposure = ME.CFG.exposicion;
          tAnt = t; },
        quita() { fin = true; S.remove(SET, tel, ESP); [SET, tel, ESP].forEach(g => g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); })); if (MV) { try { MV.quita(); } catch (e) {} } } };
      return D; });
  };
})();
