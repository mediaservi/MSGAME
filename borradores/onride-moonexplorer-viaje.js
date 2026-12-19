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
    cfa: ['FIN', 'THE END', 'FI'], cfb: ['Gracias por explorar', 'Thanks for exploring', 'Gràcies per explorar'],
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
    m_bat_coge: ['Llévate la batería del todoterreno: hace falta dentro.', 'Grab the rover’s battery: they need it inside.', 'Emporta’t la bateria del tot terreny: fa falta a dins.'],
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
    h_panel: ['PANEL', 'PANEL', 'PANELL'], h_riego: ['HUERTO', 'GARDEN', 'HORT'], h_bat: ['BATERÍA', 'BATTERY', 'BATERIA'], h_sube: ['Subiendo al todoterreno', 'Getting in the rover', 'Pujant al tot terreny'], h_limpia: ['Limpiando el panel', 'Cleaning the panel', 'Netejant el panell'], h_riega: ['Abriendo el riego', 'Turning the water on', 'Obrint el reg'], h_enchufa: ['Enchufando la batería', 'Plugging in the battery', 'Endollant la bateria'], h_guia: ['Mevi te guía', 'Mevi is guiding you', 'La Mevi et guia'] };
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
      if (rTareas) { let x = 512 - 472; cx.globalAlpha = rAten ? .5 : 1;   /* pasados unos segundos sin cambios, las tareas se atenúan para no tapar la vista */ rTareas.forEach(q => { caja(x, 5, 300, 60, 30); cx.fillStyle = q[1] ? 'rgba(14,74,52,.92)' : 'rgba(6,10,18,.84)'; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = q[1] ? '#5dffb0' : 'rgba(150,225,255,.8)'; cx.stroke(); cx.font = '700 33px system-ui, Arial, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = q[1] ? '#b8ffd9' : '#e4f4ff'; cx.fillText((q[1] ? '✓ ' : '○ ') + q[0], x + 150, 36); x += 322; }); cx.globalAlpha = 1; }   /* tres pastillas grandes: se leen también en el móvil */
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
  function telon(T) { const c = lienzo(2048, 1024), x = c.getContext('2d'), r = azar(7), g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#0a0a0a'); g.addColorStop(.42, '#1b1b1b'); g.addColorStop(.5, '#3a3a3a'); g.addColorStop(.52, '#151515'); g.addColorStop(1, '#0c0c0c'); x.fillStyle = g; x.fillRect(0, 0, 2048, 1024);
    /* estrellas de cinco puntas, como recortadas en cartón */
    for (let i = 0; i < 170; i++) { const px = r() * 2048, py = r() * 440, s = 3 + r() * 8; x.save(); x.translate(px, py); x.rotate(r() * TAU); x.fillStyle = 'rgba(235,235,225,' + (.5 + r() * .5) + ')'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k * TAU / 10, q = k % 2 ? s * .42 : s; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fill(); x.restore(); }
    /* la Luna del decorado, con su cara amable: hacia ella apunta el cañón (−z = u .75) */
    const mx = 1536, my = 512 - 24 / 180 * 1024, R = 88; let gl = x.createRadialGradient(mx, my, R * .6, mx, my, R * 2.4); gl.addColorStop(0, 'rgba(255,255,240,.34)'); gl.addColorStop(1, 'rgba(255,255,240,0)'); x.fillStyle = gl; x.fillRect(mx - 240, my - 240, 480, 480);
    gl = x.createRadialGradient(mx - 22, my - 26, 8, mx, my, R); gl.addColorStop(0, '#fbfbf0'); gl.addColorStop(1, '#c9c9bb'); x.fillStyle = gl; x.beginPath(); x.arc(mx, my, R, 0, TAU); x.fill();
    [[-38, -44, 15], [42, 34, 19], [-12, 52, 11], [50, -30, 9], [-58, 14, 8]].forEach(q => { x.fillStyle = 'rgba(120,120,110,.3)'; x.beginPath(); x.arc(mx + q[0], my + q[1], q[2], 0, TAU); x.fill(); });
    x.fillStyle = '#26261f'; [[-28, -14], [26, -14]].forEach(q => { x.beginPath(); x.ellipse(mx + q[0], my + q[1], 8, 11, 0, 0, TAU); x.fill(); }); x.strokeStyle = '#26261f'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.arc(mx, my + 8, 38, .18 * Math.PI, .82 * Math.PI); x.stroke();
    x.fillStyle = 'rgba(190,150,150,.3)'; [[-50, 16], [50, 16]].forEach(q => { x.beginPath(); x.arc(mx + q[0], my + q[1], 12, 0, TAU); x.fill(); });
    /* nubes de tramoya */
    for (let i = 0; i < 16; i++) { const px = r() * 2048, py = 330 + r() * 150; x.fillStyle = 'rgba(70,70,70,.5)'; for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(px + (k - 3) * 30, py + (r() - .5) * 14, 44, 17, 0, 0, TAU); x.fill(); } }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; }
  function montes(T) { const c = lienzo(2048, 256), x = c.getContext('2d'), r = azar(31); [['#151515', 150, 80], ['#242424', 190, 46], ['#0d0d0d', 222, 22]].forEach((q, n) => { x.fillStyle = q[0]; x.beginPath(); x.moveTo(0, 256); const f = [3 + n, 7 + n * 2, 13 + n * 3], ph = [r() * 6, r() * 6, r() * 6];
      for (let i = 0; i <= 2048; i += 8) { const a = i / 2048 * TAU; x.lineTo(i, q[1] - q[2] * (.5 + .3 * Math.sin(a * f[0] + ph[0]) + .15 * Math.sin(a * f[1] + ph[1]) + .08 * Math.sin(a * f[2] + ph[2]))); } x.lineTo(2048, 256); x.closePath(); x.fill(); });
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; }
  function adoquin(T) { const c = lienzo(512, 512), x = c.getContext('2d'), r = azar(5); x.fillStyle = '#4d4d4a'; x.fillRect(0, 0, 512, 512); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const v = 60 + r() * 40 | 0; x.fillStyle = 'rgb(' + v + ',' + v + ',' + (v - 4) + ')'; x.fillRect(i * 32 + (j % 2) * 16 + 2, j * 32 + 2, 28, 28); }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(90, 90); t.anisotropy = 4; return t; }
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
    return Promise.all([ctx.carga('viaje.glb'), fetch(raiz + 'packs/onride/moonexplorer/modelos/modelos.json' + v).then(r => r.json())]).then(q => { const gl = q[0], MOD = q[1]; if (!gl) throw new Error('viaje.glb'); ctx.MOD = MOD;
      const N = {}, luzBN = ctx.luzMat.clone(); tira.push(luzBN); bn(luzBN);
      gl.scene.traverse(o => { if (o.name) N[o.name] = o; if (!o.isMesh) return; const m = o.material, vis = /^visor/.test(o.name); o.castShadow = o.receiveShadow = !vis && !/^gag_|^capsula/.test(o.name);
        if (/__luz$/.test(o.name)) { o.material = vis ? ctx.luzMat : luzBN; o.castShadow = o.receiveShadow = false; return; }
        if (vis) { o.material = m.clone(); tira.push(o.material); if (o.material.transparent || o.material.opacity < 1) { o.material.transparent = true; o.material.depthWrite = false; o.material.side = T.DoubleSide; } return; }
        if (m.transparent || m.opacity < 1) { m.transparent = true; m.depthWrite = false; m.side = T.DoubleSide; o.renderOrder = 6; o.castShadow = false; m.envMapIntensity = 1.5; } else m.envMapIntensity = m.metalness > .5 ? 1.2 : .8;
        ['map', 'normalMap', 'roughnessMap', 'metalnessMap'].forEach(k => { if (m[k]) m[k].anisotropy = 4; }); bn(m); });
      const CAP = N.capsula, CAN = N.canon, VIS = N.visor, OJO = N.capsula_ojo.position.clone(), agujas = [0, 1, 2].map(i => N['capsula_aguja' + i]), palancas = [0, 1].map(i => N['capsula_palanca' + i]);

      /* ---- decorado del acto 1 (SET): el cañón sobre su explanada, monte de tramoya y telón pintado ---- */
      const SET = new T.Group(); SET.name = 'decorado'; SET.matrixAutoUpdate = false; S.add(SET); CAN.position.set(0, 0, 0); SET.add(CAN);
      const tAd = adoquin(T), tMo = montes(T), tTe = telon(T), tGl = globoLuna(T); tira.push(tAd, tMo, tTe, tGl);
      const suelo = new T.Mesh(new T.CircleGeometry(420, 48), new T.MeshStandardMaterial({ map: tAd, roughness: 1, metalness: 0, color: 0x9a9a9a })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -.32; suelo.receiveShadow = true; bn(suelo.material); SET.add(suelo);
      const mon = new T.Mesh(new T.CylinderGeometry(330, 330, 82, 72, 1, true), new T.MeshBasicMaterial({ map: tMo, transparent: true, side: T.BackSide, depthWrite: false })); mon.position.y = 40; SET.add(mon);
      const tel = new T.Mesh(new T.SphereGeometry(900, 48, 24), new T.MeshBasicMaterial({ map: tTe, side: T.BackSide, depthWrite: false, transparent: true, toneMapped: false })); tel.matrixAutoUpdate = false; tel.renderOrder = -30; tel.frustumCulled = false; S.add(tel);
      const lsol = new T.DirectionalLight(0xfff4e0, 2.3), lhem = new T.HemisphereLight(0x8a8a8a, 0x2b2b2b, .75); lsol.position.set(-26, 42, 34); lsol.target.position.set(0, 2, -6); lsol.castShadow = true; lsol.shadow.mapSize.set(1024, 1024); { const c = lsol.shadow.camera; c.left = c.bottom = -40; c.right = c.top = 40; c.near = 5; c.far = 130; } lsol.shadow.bias = -.0006; lsol.shadow.normalBias = .03; SET.add(lsol, lsol.target, lhem);
      [[-5.4, 4.6, 8], [5.4, 4.6, 20]].forEach(p => { const f = new T.PointLight(0xffd9a0, 1.4, 22, 1.6); f.position.set(p[0], p[1], p[2]); SET.add(f); });
      /* público animado en primera fila (la familia de MSGAME, la misma de otros viajes): aplauden y saludan al paso de la cápsula */
      const PUB = [];
      if (T.SkeletonUtils && ctx.carga) Promise.all([1, 2, 3, 4, 5].map(i => ctx.carga('gente-' + i + '.glb')).concat([ctx.carga('gente-clips.glb')])).then(L => { const CL = L[5]; if (fin || !CL || !CL.animations || !CL.animations.length) return;
        let sem = 1865; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647, v1 = new T.Vector3(), v2 = new T.Vector3(), MATS = [], CLIPS = {};
        const clipDe = nom => { if (CLIPS[nom]) return CLIPS[nom]; const c = (T.AnimationClip.findByName(CL.animations, nom) || CL.animations[0]).clone(); c.tracks = c.tracks.filter(tr => /\.quaternion$/.test(tr.name)); return (CLIPS[nom] = c); };   /* solo los giros: cada cuerpo conserva su altura */
        [-1, 1].forEach(s => { for (let i = 0; i < 26; i += 4) { const k = (i / 4 + (s > 0 ? 2 : 0)) % 5, g = L[k]; if (!g) continue;
          if (!MATS[k]) { let mp = null; g.scene.traverse(o => { if (o.isMesh) { if (!mp) mp = o.material.map; if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); } }); const m = new T.MeshStandardMaterial({ map: mp, roughness: .8, metalness: 0, color: new T.Color(1.1, 1.1, 1.1) }); bn(m); tira.push(m); MATS[k] = m; }
          const sc = T.SkeletonUtils.clone(g.scene), G = new T.Group(); sc.traverse(o => { if (o.isMesh) { o.material = MATS[k]; o.frustumCulled = false; o.castShadow = true; } }); G.add(sc); G.updateMatrixWorld(true);
          const B = n => sc.getObjectByName('mixamorig' + n), cab = B('HeadTop_End') || B('Head'), pie = B('LeftToeBase') || B('LeftFoot'); if (!cab || !pie) continue;
          cab.getWorldPosition(v1); pie.getWorldPosition(v2); const corto = !B('HeadTop_End'), alto = 1.5 + rnd() * .3, e = alto * (corto ? .83 : 1) / Math.max(.01, v1.y - v2.y); sc.scale.multiplyScalar(e); sc.position.y = -v2.y * e + (corto ? .09 : 0);
          G.position.set(s * (3.0 + rnd() * .15), 0, 34 - i * 1.3); G.rotation.y = -s * Math.PI / 2 + (rnd() - .5) * .6; CAN.add(G);
          const mx = new T.AnimationMixer(sc), ac = mx.clipAction(clipDe(['aplaude', 'saluda', 'feliz', 'emocion'][Math.floor(rnd() * 4)])); ac.play(); ac.time = rnd() * 3; PUB.push(mx); } });
      }).catch(e => console.warn('MOON EXPLORER · público', e));
      /* anillos del ánima: dan la medida de la velocidad dentro del tubo */
      const EL = 10 * G, eje = s => s < 0 ? [0, 1.95 + .45 * ss(-8, 0, s), -s] : [0, 2.4 + s * Math.sin(EL), -s * Math.cos(EL)];
      { const ga = new T.TorusGeometry(1.5, .035, 6, 40), ma = new T.MeshBasicMaterial({ color: 0x6a5a48 }); bn(ma); tira.push(ga, ma); for (let i = 0; i < 11; i++) { const a = new T.Mesh(ga, ma), e = eje(2.5 + i * 3); a.position.set(e[0], e[1], e[2]); a.rotation.x = EL; a.scale.setScalar(1.22 - i * .024); SET.add(a); } }

      /* ---- la cabina: la cápsula cuelga de C con los ojos en el origen ---- */
      C.add(CAP); CAP.position.copy(OJO).multiplyScalar(-1); CAP.rotation.set(0, 0, 0);
      const lamp = new T.PointLight(0xffdcae, .9, 7, 1.4); lamp.position.set(0, .7, -.2); CAP.add(lamp);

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
      const tierraE = new T.Mesh(new T.SphereGeometry(1, 48, 32), new T.MeshStandardMaterial({ roughness: .85, metalness: 0 })), lunaE = new T.Mesh(new T.SphereGeometry(1, 64, 40), new T.MeshStandardMaterial({ map: tGl, bumpMap: tGl, bumpScale: .02, roughness: 1, metalness: 0 })); ESP.add(tierraE, lunaE);
      new T.TextureLoader().load(raiz + 'packs/onride/moonexplorer/tierra/dia.jpg' + v, t => { t.encoding = T.sRGBEncoding; tierraE.material.map = t; tierraE.material.needsUpdate = true; tira.push(t); });
      /* los vecinos: [nodo, entra (s desde el inicio de la hipervelocidad), dura, lado, distancia, altura, giro propio, giro base, adelanta] */
      const GAGS = [['gag_satelite', 1.5, 9, 1, 7.5, -.3, .25, 0, 0, 'g_sat'], ['gag_marciano', 7, 11, -1, 4.4, -.9, 0, 0, 0, 'g_marciano'], ['gag_bus', 14.5, 8, 1, 6.2, -.6, 0, 0, 1, 'g_bus'], ['gag_pato', 20, 9, -1, 5.2, -1, .5, .6, 0, 'g_pato'],
        ['gag_locomotora', 25, 9.5, 1, 9.5, -1.2, 0, 0, 1, null /* ahora es un velero: la frase del tren (g_loco) no se dice hasta grabar la del barco */], ['gag_tostadora', 29.5, 8, -1, 4.6, -.5, .35, .4, 0, 'g_tosta'], ['gag_sofa', 31, 9, 1, 5.6, -.4, .22, -.5, 0, ''], ['gag_rosquilla', 30.5, 5.2, -1, 2.9, 1.3, 1.6, 0, 0, 'g_trastos'], ['gag_cono', 31.3, 5.6, 1, 3.3, 1.7, 1.1, 0, 0, '']]
        .map(g => { const o = N[g[0]]; if (o) { ESP.add(o); o.visible = false; } return { o, t0: g[1], d: g[2], l: g[3], x: g[4], y: g[5], w: g[6], r0: g[7], inv: g[8], tx: g[9] }; }).filter(g => g.o);
      const BOTA = N.gag_bota; if (BOTA) { ESP.add(BOTA); BOTA.visible = false; } const BRAZO = N.gag_marciano_brazo;

      /* ---- el casco (acto 2 en adelante): aro, cristal y cuatro pilotos que respiran, pegados a la cabeza ---- */
      const leds = [], casco = []; VIS.updateMatrixWorld(true); { const inv = new T.Matrix4().copy(VIS.matrixWorld).invert(), l = []; VIS.traverse(o => { if (o.isMesh) l.push(o); });
        l.forEach(o => { const loc = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld); if (/led/.test(o.name)) { o.material = new T.MeshBasicMaterial({ color: 0x38e6ff, toneMapped: false }); tira.push(o.material); leds.push(o); o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(new T.Vector3()); loc.multiply(new T.Matrix4().makeTranslation(c.x, c.y, c.z)).multiply(new T.Matrix4().makeScale(.3, .3, .3)).multiply(new T.Matrix4().makeTranslation(-c.x, -c.y, -c.z)); } U.pega(o, loc); o.renderOrder = /cristal/.test(o.name) ? 980 : 981; o.visible = false; casco.push(o); }); }
      let cascoOn = false; const ponCasco = b => { if (b === cascoOn) return; cascoOn = b; casco.forEach(o => { o.visible = b; }); if (ctx.SN) ctx.SN.casco(b); };

      /* ---- Mevi ---- */
      let MV = null, mvH = 1, mvY = 0, burb = null, casq = null, fin = false;
      const MEVI = { get lista() { return !!MV; },
        /* la coloca de pie en «padre», con los pies en (x, y, z), «alto» metros de alta y mirando hacia (dx, dz) */
        pon(padre, x, y, z, alto, dx, dz) { if (!MV) return; const p = MV.piv, k = alto / mvH; if (p.parent !== padre) padre.add(p); p.scale.set(-k, k, k); p.position.set(x, y - mvY * k, z); if (dx != null) MV.gira(Math.atan2(dx, dz)); p.visible = true; },
        gesto(n) { if (MV) MV.gesto(n); }, casco(b) { if (burb) burb.visible = b; if (casq) casq.visible = b; }, oculta() { if (MV) MV.piv.visible = false; }, get piv() { return MV ? MV.piv : null; } };
      if (op.mevi) Promise.resolve(op.mevi(C)).then(m => { if (!m) return; if (fin) { m.quita(); return; } const p = m.piv; p.scale.set(1, 1, 1); p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); const ry = C.rotation.y; C.rotation.y = 0; C.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(p); C.rotation.y = ry; mvH = Math.max(.2, bb.max.y - bb.min.y); mvY = bb.min.y;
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
      function capsulaAlSuelo(b) { if (b && CAP.parent !== W) { W.add(CAP); CAP.position.set(POSA[0], L.altura(POSA[0], POSA[1]) + 1.95, POSA[1]); CAP.rotation.set(0, -.5, 0); lamp.intensity = .5; } else if (!b && CAP.parent !== C) { C.add(CAP); CAP.position.copy(OJO).multiplyScalar(-1); CAP.rotation.set(0, 0, 0); lamp.intensity = .9; } }

      const D = { T: TM, mevi: MEVI, N, ponCasco, get casco() { return cascoOn; }, uBN, capsula: CAP, POSA,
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
            U.cartel('c1', ss(.2, .9, t) * (1 - ss(2.6, 3.4, t))); U.fundido(Math.max(1 - ss(0, 1.2, t), t > TM.bum ? (1 - ss(.05, .9, tb)) * .9 : 0, ss(TM.baja - .7, TM.baja - .05, t)), t > TM.bum - 1);
            /* la cápsula: rueda por la vía (s < 0), entra en la recámara y sale disparada por el ánima */
            let s = t < TM.breech ? -40 + 38.5 * ss(TM.rueda, TM.breech, t) : t < TM.bum ? -1.5 + 4.5 * ss(TM.breech, TM.bum - 1.5, t) : 3 + 13 * tb * tb + 30 * Math.max(0, tb - 1.5) * (tb - 1.5);
            const e = eje(s), th = EL * ss(-1, 4, s), tiembla = CALMA ? 0 : t > TM.bum ? Math.exp(-tb * 1.2) * .05 : (t > TM.bum - 3 ? .004 : 0);
            SET.visible = tb < 7; if (SET.visible && corre) PUB.forEach(mx => mx.update(dt)); tel.visible = tb < 6; tel.material.opacity = 1 - ss(1.6, 5.6, tb);
            mS1.makeRotationX(th); mS1.setPosition(e[0] + (Math.random() - .5) * tiembla, e[1] + (Math.random() - .5) * tiembla, e[2]); mS1.invert(); mS2.makeRotationY(yaw); mS3.makeTranslation(-OJO.x, -OJO.y, -OJO.z); SET.matrix.multiplyMatrices(mS2, mS3).multiply(mS1); SET.matrixWorldNeedsUpdate = true;
            mS1.extractRotation(SET.matrix); tel.matrix.copy(mS1); tel.matrixWorldNeedsUpdate = true;
            agujas.forEach((a, i) => { if (a) a.rotation.z = -1.1 + (t < TM.bum ? ss(TM.breech, TM.bum, t) * 1.5 : 2.1) + Math.sin(t * (7 + i * 3)) * (t < TM.bum ? .05 : .16); }); palancas.forEach((p, i) => { if (p) p.rotation.x = -.5 * ss(TM.bum - .5 - i * .3, TM.bum - .1, t); });
            if (MV) { MEVI.pon(CAP, -.52, -.78, -.55, .82, .5, .9); if (una(1.5)) MEVI.gesto('saluda'); if (una(TM.bum - 1)) MEVI.gesto('senala'); if (una(TM.bum + 2.5)) MEVI.gesto('feliz'); }
            if (una(4.2)) U.dice('a1_listos'); if (una(TM.breech + .6)) { son('puerta', 0, .9); son('metal', 0, .5, .6); } if (una(TM.breech + 1.6)) U.dice('a1_cuenta'); [3, 2, 1].forEach(k => { if (una(TM.bum - k)) son('tic', 0, 1.4); });
            if (una(TM.bum)) { son('canon'); U.calla(); } if (una(TM.bum + 3.2)) U.dice('a1_color');
            if (SN()) SN().cohete(t < TM.bum ? (t > TM.rueda && t < TM.breech ? .12 : 0) : .25 + .75 * Math.exp(-tb * .25), t > TM.bum ? ss(0, 3, tb) * .8 : 0);
            /* --- hipervelocidad --- */
            const th2 = t - TM.hiper; if (th2 > 0) U.cartel('c2', ss(.5, 1.2, th2) * (1 - ss(3.4, 4.2, th2))); const vel = t < TM.bum ? 0 : 6 + 230 * ss(1.5, 9, tb) - 200 * ss(TM.luna, TM.baja, t); ESP.visible = tb > 1.4; ESP.rotation.y = yaw + (ctx.giro || 0); if (corre) zS += vel * dt; mS.uniforms.uZ.value = zS; mS.uniforms.uL.value = .15 + vel * .11; mS.uniforms.uO.value = ss(1.6, 5, tb); ESP.userData.fijas.opacity = ss(1.6, 5, tb);
            const kt = cl((t - TM.bum - 2) / (TM.baja - TM.bum - 2), 0, 1); tierraE.position.set(-34 - 60 * kt, -14 - 30 * kt, 70 + 900 * kt); tierraE.scale.setScalar(46); tierraE.rotation.y = 2.2 + t * .01; tierraE.visible = tb > 1.4;
            const kl = cl(th2 / (TM.baja - TM.hiper), 0, 1), dl = mz(900, 150, kl * kl); lunaE.position.set(dl * .12, dl * .1, -dl); lunaE.scale.setScalar(mz(26, 150, Math.pow(kl, 3))); lunaE.rotation.y = 4.2;
            let mW = 0, mA = 0;
            GAGS.forEach(g => { const u = (th2 - g.t0) / g.d; g.o.visible = u > 0 && u < 1; if (!g.o.visible) return; const f = u + .13 * Math.sin(TAU * u), z = g.inv ? 49 - 105 * f : -56 + 105 * f; g.o.position.set(g.l * g.x * (1 + .3 * (1 - Math.sin(Math.PI * u))), g.y + .25 * Math.sin(t * 1.3 + g.t0), z); g.o.rotation.set(g.w ? Math.sin(t * g.w) * .3 : 0, g.r0 + (g.w ? t * g.w : 0) + (g.o.name === 'gag_marciano' ? Math.atan2(-g.o.position.x, -g.o.position.z) + Math.PI : 0), g.w ? Math.cos(t * g.w * .7) * .25 : 0);
              if (g.tx && una(TM.hiper + g.t0 + g.d * .3)) { U.dice(g.tx); if (g.o.name === 'gag_pato') son('pato', g.l * .6, .8); if (g.o.name === 'gag_marciano') { son('sorpresa', -.5, .5); MEVI.gesto('saluda'); } if (g.o.name === 'gag_bus') son('whoosh', .6, .7); if (g.o.name === 'gag_locomotora') son('whoosh', .7, .8, .6); } });
            /* en pantalla (sin gafas) la vista se vuelve sola hacia el vecino que pasa: si no, por las ventanas laterales nadie los ve */
            GAGS.forEach(g => { if (!g.o.visible || !g.tx) return; const u = (th2 - g.t0) / g.d, w = Math.pow(Math.sin(Math.PI * cl((u - .18) / .64, 0, 1)), 2), p = g.o.position; if (w > mW) { mW = w; mA = cl(Math.atan2(-p.x, -p.z), -.85, .85) * w; } });
            miraObj = (RR && RR.xr && RR.xr.isPresenting) ? 0 : mA;
            if (BRAZO) BRAZO.rotation.z = .5 + Math.sin(t * 7) * .55;
            /* la bota: viene de frente, da en el morro de cristal y sale rebotada */
            if (BOTA) { const ub = th2 - 33.2; BOTA.visible = ub > 0 && ub < 4.5; if (BOTA.visible) { if (ub < 1.2) BOTA.position.set(.5 - .2 * ub, .3 + .1 * ub, -46 + 36 * ub); else { const w = ub - 1.2; BOTA.position.set(.26 + 1.3 * w, .42 + 2.2 * w, -2.9 - 1.4 * w + 2.6 * w * w); } BOTA.rotation.set(ub * 5, ub * 2, ub * 3); if (una(TM.hiper + 33.2 + 1.2)) { son('cristal', 0, .6); son('bum', 0, .5); MEVI.gesto('feliz'); } } }
            if (una(TM.luna - .5)) U.dice('a2_frena');
          } else { SET.visible = tel.visible = ESP.visible = false; W.visible = true; uBN.value = 0; U.peli.material.uniforms.uA.value = 0; U.cartel('', 0); }
          /* ===== ALUNIZAJE (dentro de la cápsula, ya sobre el terreno real) ===== */
          if (modo === 'baja') { capsulaAlSuelo(false); ponCasco(false); MEVI.casco(false); const u = cl((t - TM.baja) / (TM.toca - TM.baja), 0, 1), f = (1 - Math.pow(1 - u, 2.3)) * (DESC.length - 1), p = cr(DESC, f), h = Math.max(1.95, cr(ALT, f)), tq = t - TM.toca;
            const bote = tq > 0 ? 1.15 * Math.exp(-tq * .85) * Math.abs(Math.sin(tq * 2.6)) : 0; P.x = p[0]; P.z = p[1]; P.rumbo = 0; P.alto = 1.95 + OJO.y; P.vuelo = (h - 1.95) + bote;
            U.fundido(Math.max(1 - ss(TM.baja, TM.baja + 1, t), ss(TM.sal, TM.sal + 1, t)), t < TM.baja + 1.2);
            if (MV) MEVI.pon(CAP, -.52, -.78, -.55, .82, .5, .9); if (SN()) SN().cohete(tq < 0 ? .35 + .5 * u : 0, tq < 0 ? .4 * (1 - u) : 0);
            const hs = h - 1.95, sx = POSA[0], sz = POSA[1], sy = L.altura(sx, sz); if (corre && tq < 0 && hs < 30 && Math.random() < .9) U.emite(sx, sy + .05, sz, 5, { v: 5 + (30 - hs) * .22, ab: 1, arr: .12, r: 1.4, tam: .5, vida: 2.4 });   /* el chorro barre el polvo en sábana, a ras de suelo */
            [0, 1, 2, 3].forEach(k => { if (una(TM.toca + k * Math.PI / 2.6 + .001)) { son('boing', 0, 1 - k * .22); son('bum', 0, .9 - k * .22); U.emite(sx, sy + .05, sz, 46 - k * 10, { v: 3.2 - k * .6, arr: .5, r: 1.6, tam: .42, vida: 2.6 }); } });
            if (una(TM.toca + 1.4)) { U.dice('a2_bum'); MEVI.gesto('feliz'); } if (una(TM.sal)) son('siseo', 0, 1, 1.6); }
          /* ===== ACTO 2: fuera, con el casco puesto ===== */
          if (modo === 'pie') capsulaAlSuelo(true);   /* también si se salta directo al paseo: la cápsula se queda posada */
          if (modo === 'pie' && t < TM.libre) { capsulaAlSuelo(true); ponCasco(true); MEVI.casco(true); const ta = t - TM.pie, ua = ss(TM.anda, TM.anda + 14, t) * 2, i = Math.min(1, Math.floor(ua)), k = ua - i;
            P.x = mz(A2[i][0], A2[i + 1][0], k); P.z = mz(A2[i][1], A2[i + 1][1], k); P.rumbo = mz(-20, -37, ss(TM.anda, TM.anda + 12, t)) * G; P.alto += (ME.CFG.ojo - P.alto) * Math.min(1, dt * 6); P.vuelo = 0;
            U.fundido(1 - ss(0, 1.4, ta)); U.cartel('c3', ss(.3, 1, ta) * (1 - ss(3, 3.8, ta)));
            const fx = Math.sin(P.rumbo), fz = -Math.cos(P.rumbo), mxx = P.x + Math.cos(P.rumbo) * 1.15 + fx * 2.3, mzz = P.z + Math.sin(P.rumbo) * 1.15 + fz * 2.3, lle = ss(0, 3.4, ta), ex = mz(POSA[0] - 1.6, mxx, lle), ez = mz(POSA[1] - 1.2, mzz, lle), salto = Math.abs(Math.sin(t * 1.9)) * (.16 + .5 * (1 - lle) + (t > TM.anda && t < TM.anda + 14 ? .2 : 0));
            if (MV) MEVI.pon(W, ex, L.altura(ex, ez) + salto, ez, 1.02, t > TM.pie + 5 && t < TM.pie + 10 ? -.2 : P.x - ex, t > TM.pie + 5 && t < TM.pie + 10 ? -1 : P.z - ez);
            if (una(TM.pie + 3.6)) { U.dice('a2_luna'); MEVI.gesto('feliz'); } if (una(TM.pie + 8)) { U.dice('a2_tierra'); MEVI.gesto('senala'); } if (una(TM.anda - .8)) { U.dice('a2_paso'); MEVI.gesto('invita'); } if (una(TM.anda + 14.6)) { U.dice('a2_modulo'); MEVI.gesto('senala'); }
            if (corre && t > TM.anda && t < TM.anda + 14) { tPaso -= dt; if (tPaso <= 0) { tPaso = .95; son('paso', 0, 1); U.emite(P.x + fx * .3, L.altura(P.x, P.z) + .03, P.z + fz * .3, 9, { v: .9, arr: .7, tam: .16, vida: 1.5 }); } } }
          /* los pilotos del casco respiran (despacio: es un detalle en la esquina, no una alarma) */
          if (cascoOn) { tEx += dt; const r = .55 + .45 * Math.sin(tEx * TAU / 4.2); leds.forEach((o, i) => { o.material.color.setRGB(.1 + .12 * r, .55 + .45 * r, .7 + .3 * r); }); }
          if (RR && t < TM.pie) RR.toneMappingExposure = exp; else if (RR) RR.toneMappingExposure = ME.CFG.exposicion;
          tAnt = t; },
        quita() { fin = true; PUB.forEach(mx => { try { mx.stopAllAction(); mx.uncacheRoot(mx.getRoot()); } catch (e) {} }); S.remove(SET, tel, ESP); [SET, tel, ESP].forEach(g => g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); })); if (lsol.shadow.map) lsol.shadow.map.dispose(); if (MV) { try { MV.quita(); } catch (e) {} } } };
      return D; });
  };
})();
