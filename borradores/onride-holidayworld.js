/* OnRide · HOLIDAY WORLD — la mansión encantada y las puertas de las fiestas, en un caldero encantado SIN VÍA (se desliza libre, gira solo hacia cada escena, sube y cae) con Mevi a tu lado (v45.7) · mediaservi.com · GPL-3.0
   Un tren de la bruja de calidad: sales de la estación (el vestíbulo de una mansión encantada), recorres la galería de retratos y el salón de baile de los
   fantasmas, cruzas el cementerio y el huerto de calabazas y llegas a la SALA DE LAS PUERTAS, una rotonda de ocho lados con una puerta para cada fiesta.
   Detrás de cada puerta hay un mundo: NAVIDAD (pueblo nevado), PASCUA (pradera de huevos pintados), SAN VALENTÍN (el lago de los corazones),
   SAN PATRICIO (colinas verdes, arcoíris y la olla de oro), la COSECHA (el gran banquete de otoño) y la NOCHE DE FUEGOS (la plaza en fiestas),
   y de ahí se vuelve a la mansión por la verja principal. Circuito cerrado: el final es el principio.
   Se cuelga de ORMUNDOS (onride-mundos.js): ORMUNDOS.monta('holidayworld', escena, { raiz, R, cam, mevi }) → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }
   Cómo se mueve: el mundo entero (W) se coloca con la inversa del asiento; el caldero y Mevi (C) van pegados a la cabeza.
   RECORRIDO: tabla RUTA (x, altura de los ojos, z) con etiquetas (KP) y velocidades (VEL). Todo se coloca «en la etiqueta»: R.sK('lago+12') (metros),
   R.tK(…) (segundo) y R.en(s, lateral, altura sobre el suelo). ZONAS: cada mundo es un grupo que solo se enseña cuando toca; entre dos mundos hay un portal
   (túnel con puertas que se abren) donde la niebla se cierra en negro y cambian el cielo y las luces.
   El decorado y la vida están en onride-holidayworld-escenas.js (lo carga este archivo). Recursos en packs/onride/holidayworld/ (personajes con esqueleto,
   atrezo y texturas, todo de licencia libre: ver CREDITOS.md). VEHÍCULO: ORMUNDOS.vehiculo(T, 'holidayworld'). Pruebas: fuentes/onride-holidayworld/LEEME.md. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const VER = '53.61', ID = 'holidayworld', TAU = Math.PI * 2, RAD = Math.PI / 180;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mz = (a, b, t) => a + (b - a) * t;
  const semilla = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const CFG = { vehiculo: ID, espera: 5, OJO: 1.45, GALIBO: { lado: 1.25, alto: 2.3 } };

  /* ---------- el recorrido: [x, altura de los ojos, z] con etiquetas ---------- */
  const RUTA = [], KP = {}, E = CFG.OJO;
  const pon = (x, y, z, et) => { if (et) KP[et] = RUTA.length; RUTA.push([x, y, z]); };
  const arco = (cx, cz, r, a0, a1, n, y0, y1, et) => { for (let i = 1; i <= n; i++) { const f = i / n, a = (a0 + (a1 - a0) * f) * RAD; pon(cx + r * Math.cos(a), y0 + (y1 - y0) * f, cz + r * Math.sin(a), i === n ? et : null); } };
  const SALA = { x: 206, z: -82, r: 10, R: 15.5 };
  /* la mansión: estación, galería de retratos y salón de baile */
  pon(0, E, 0, 'est'); pon(0, E, -15, 'sale'); pon(0, E, -32, 'galeria'); pon(0, E, -48); pon(0, E, -62, 'baile'); arco(20, -62, 20, 180, 270, 3, E, E); pon(35, E, -82, 'jardin');
  /* el cementerio y el huerto de calabazas */
  pon(50, E + .5, -84); pon(68, E + 2, -92, 'tumbas'); pon(88, E + .8, -84); pon(106, E + 2.4, -74, 'arbol'); pon(124, E + .7, -80); pon(142, E, -84, 'calabazas'); pon(160, E, -82); pon(172, E, -82); pon(184, E, -82, 'cripta');
  /* la sala de las puertas: tres cuartos de vuelta y salida por la puerta de la Navidad */
  arco(SALA.x, SALA.z, SALA.r, 196, 400, 7, E, E, 'ronda'); pon(211.6, E, -68.5); pon(210.4, E, -58.6, 'pNavidad');
  /* Navidad */
  pon(209.6, E, -48); pon(206, E + .4, -32, 'pueblo'); pon(213, E + 1.5, -14); pon(220, E + 4, 8, 'tren'); pon(222, E + 7, 30, 'colina'); pon(215, E + 8, 46); pon(207, E + 4.2, 62, 'trineo'); pon(208, E + .6, 80); pon(212, E, 100);
  arco(192, 100, 20, 0, 90, 3, E, E); pon(182, E, 120, 'pPascua');
  /* Pascua */
  pon(166, E + .6, 123); pon(148, E + 1.8, 116, 'huevos'); pon(130, E + .5, 123); pon(113, E, 120); pon(98, E, 120, 'pValentin');
  /* San Valentín */
  pon(82, E, 118); pon(62, E, 124, 'lago'); pon(42, E, 116); pon(22, E, 120, 'cenador'); pon(6, E, 120); pon(-8, E, 120, 'pPatricio');
  /* San Patricio */
  pon(-24, E + .8, 122); pon(-44, E + 4.2, 114, 'arcoiris'); pon(-64, E + 1.4, 122); pon(-84, E + .4, 126, 'olla'); pon(-100, E, 123); pon(-110, E, 120); arco(-110, 100, 20, 90, 180, 3, E, E); pon(-130, E, 87, 'pCosecha');
  /* la cosecha */
  pon(-130, E, 73); pon(-125, E + .4, 58, 'banquete'); pon(-134, E, 42); pon(-130, E, 28); arco(-110, 28, 20, 180, 270, 3, E, E); pon(-95, E, 8, 'pFuegos');
  /* la noche de fuegos y la vuelta a la mansión */
  pon(-80, E + .4, 6); pon(-62, E + .8, 13, 'plaza'); pon(-44, E + 1.2, 29, 'cumbre'); pon(-25, E + 1, 45); pon(-10, E + .6, 49); pon(0, E + .2, 41); pon(0, E, 27, 'verja'); pon(0, E, 13, 'freno');
  /* velocidad deseada (m/s) en cada etiqueta; entre medias, lineal */
  const VEL = [['est', 2.4], ['galeria', 3], ['baile', 3.2], ['baile+6', 2], ['baile+15', 2], ['jardin-17', 3], ['jardin', 3.8], ['tumbas', 5.2], ['arbol', 5.6], ['calabazas', 4.4], ['cripta', 3.6], ['ronda', 3.3], ['pNavidad', 3.6], ['pueblo', 4.6], ['tren', 4.6], ['colina', 3.8], ['colina+14', 4.2], ['trineo', 11],
    ['trineo+22', 8], ['pPascua', 4.6], ['huevos', 5], ['pValentin', 3.9], ['lago', 3.4], ['cenador', 3.2], ['pPatricio', 4.2], ['arcoiris', 6.4], ['olla', 4.2], ['pCosecha', 4.4], ['banquete', 3.4], ['pFuegos', 4.6], ['plaza-8', 4.4], ['plaza+1.5', .7], ['plaza+5', .6], ['plaza+8', 3], ['cumbre', 3.2], ['cumbre+8', 4], ['cumbre+12', 9], ['cumbre+19', 5.5], ['verja', 5.4], ['freno', 3.4], ['fin', .3]];
  /* TRACKLESS · hacia dónde mira el caldero respecto a su rumbo (grados, + = a la derecha) en cada punto; entre medias gira suave */
  const GIRO = [['est', 0], ['est+6', 35], ['sale-3', -40], ['sale+6', 0], ['galeria-10', -55], ['galeria-4', -55], ['galeria+1', 300], ['galeria+7', 395], ['galeria+12', 360], ['baile-4', 360], ['baile+4', 395], ['baile+16', 440], ['jardin-18', 420], ['jardin-9', 360], ['jardin+8', 360],
    ['tumbas-20', 335], ['tumbas-6', 395], ['tumbas+6', 300], ['tumbas+18', 390], ['tumbas+30', 360], ['arbol-12', 410], ['arbol+6', 400], ['calabazas-20', 320], ['calabazas-6', 395], ['calabazas+8', 360], ['cripta+8', 360], ['cripta+16', 290], ['ronda-8', 285], ['ronda', 330], ['pNavidad-8', 360], ['pNavidad+8', 360],
    ['pueblo-10', 320], ['pueblo+8', 400], ['tren-8', 330], ['tren+10', 395], ['colina', 360], ['trineo+30', 360], ['pPascua-8', 360], ['pPascua+8', 360], ['huevos-16', 405], ['huevos', 320], ['huevos+16', 380], ['pValentin-8', 360], ['pValentin+8', 360], ['lago-18', 300], ['lago+4', 285], ['lago+16', 420], ['cenador-4', 435], ['cenador+10', 360], ['pPatricio+8', 360],
    ['arcoiris-16', 400], ['arcoiris+4', 330], ['olla-12', 300], ['olla+4', 410], ['olla+14', 720], ['pCosecha-8', 720], ['pCosecha+8', 720], ['banquete-12', 770], ['banquete+6', 790], ['banquete+16', 690], ['pFuegos-12', 720], ['pFuegos+8', 720], ['plaza-12', 680], ['plaza+3', 720], ['plaza+5', 1080], ['cumbre', 1050], ['cumbre+16', 1080], ['fin', 1080]];
  /* ascensores y caídas: metros de más sobre el suelo en cada punto */
  const ALZA = [['est', 0], ['baile+6', 0], ['baile+15', 3.2], ['jardin-17', 3.2], ['jardin-8', 0], ['plaza+2', 0], ['plaza+5', 10], ['cumbre+8', 10], ['cumbre+17', 0], ['fin', 0]];
  /* los mundos: [id, etiqueta donde empieza]. El último tramo (desde la verja) vuelve a ser la mansión */
  const ZONAS = [['mansion', 'est'], ['cementerio', 'jardin'], ['puertas', 'cripta'], ['navidad', 'pNavidad'], ['pascua', 'pPascua'], ['valentin', 'pValentin'], ['patricio', 'pPatricio'], ['cosecha', 'pCosecha'], ['fuegos', 'pFuegos'], ['mansion', 'verja']];
  /* EL HALL · cambio maestro (12-12): tras la mansión llegas al hall y te quedas en el CENTRO con una puerta por fiesta alrededor. Eliges mirando una puerta (o
     tocándola); si no haces nada, a los HALL.espera segundos el sistema elige una que no hayas visitado. Cada puerta es un túnel con portal (como el de MEVILAND, con
     los colores de la fiesta) que te deja en su mundo; al acabar, otro túnel común te devuelve al hall. Con las 6 visitadas el viaje acaba. Cada mundo sigue siendo un
     tramo de la RUTA de arriba, pero ya no se recorre de corrido: se recorre por tramos y el salto de uno a otro ocurre en el centro de un túnel, bajo un destello que lo
     oculta. En el hall la posición es libre (fase 'libre' / 'espera'), no de la ruta. Para probar un mundo suelto: ?lineal=1 (el viaje de siempre, sin hall).
     PARA AÑADIR UNA FIESTA: su línea en MUNDOS (y las de ZONAS/AMB/FIESTAS más abajo); las puertas del hall se reparten solas (HALL.ang). */
  /* ÚNICO sitio de las voces de las narraciones: <idioma>/<id>.m4a. Para cambiar de voz basta con sustituir los archivos (o esta ruta) */
  const VOZ_DIR = 'packs/onride/holidayworld/voz/';
  const MUNDOS = [{ id: 'navidad', en: 'pNavidad', fin: 'pPascua', tema: 0xcfe4ff }, { id: 'pascua', en: 'pPascua', fin: 'pValentin', tema: 0xfff2a0 }, { id: 'valentin', en: 'pValentin', fin: 'pPatricio', tema: 0xff8fc0 },
    { id: 'patricio', en: 'pPatricio', fin: 'pCosecha', tema: 0x7dff7a }, { id: 'cosecha', en: 'pCosecha', fin: 'pFuegos', tema: 0xffa040 }, { id: 'fuegos', en: 'pFuegos', fin: 'verja', tema: 0x7090ff }];
  const HALL = { x: SALA.x, z: SALA.z, R: SALA.R, rp: 22, espera: 12, mira: 1.8, neutro: 0xd8c8ff, ang: k => Math.PI + (k + 1) * TAU / (MUNDOS.length + 1) };   /* rp = distancia del centro al plano del portal; la llegada (y la vuelta) es por el oeste */
  /* LAS FIESTAS · al entrar en cada una el caldero casi se para y se desenrolla un pergamino que la explica (título y texto en es/en/ca; la voz está en
     packs/onride/holidayworld/voz/<idioma>/<id>.m4a). «en» = etiqueta de la puerta de entrada. PARA AÑADIR UNA FIESTA: su tramo en RUTA con etiqueta de puerta,
     su línea en ZONAS y AMB, su escena (fuentes/onride-holidayworld/escenas/), una línea aquí, su voz y su tema en musica/musica.json (los tiempos salen de tiempos.py) */
  const FIESTAS = [
    {"id": "halloween", "en": "jardin", "tit": {"es": "HALLOWEEN", "en": "HALLOWEEN", "ca": "HALLOWEEN"}, "txt": {"es": "Hace dos mil años, los celtas despedían el verano con hogueras y disfraces para despistar a los espíritus. Sus farolillos eran nabos tallados; en América se cambiaron por calabazas.", "en": "Two thousand years ago, the Celts said goodbye to summer with bonfires and costumes to trick the spirits. Their lanterns were carved turnips; in America they became pumpkins.", "ca": "Fa dos mil anys, els celtes acomiadaven l'estiu amb fogueres i disfresses per despistar els esperits. Els seus fanalets eren naps buidats; a Amèrica es van canviar per carbasses."}},
    {"id": "navidad", "en": "pNavidad", "tit": {"es": "NAVIDAD", "en": "CHRISTMAS", "ca": "NADAL"}, "txt": {"es": "La Navidad celebra el nacimiento de Jesús, en pleno invierno. El árbol adornado nació en Alemania hace quinientos años, y los regalos recuerdan a San Nicolás, un obispo muy generoso.", "en": "Christmas celebrates the birth of Jesus, in the middle of winter. The decorated tree began in Germany five hundred years ago, and the presents remember Saint Nicholas, a very generous bishop.", "ca": "El Nadal celebra el naixement de Jesús, en ple hivern. L'arbre guarnit va néixer a Alemanya fa cinc-cents anys, i els regals recorden sant Nicolau, un bisbe molt generós."}},
    {"id": "pascua", "en": "pPascua", "tit": {"es": "PASCUA", "en": "EASTER", "ca": "PASQUA"}, "txt": {"es": "La Pascua llega con la primavera y celebra la vida nueva. El huevo es su símbolo desde hace siglos, y la liebre que los esconde viene de un viejo cuento alemán.", "en": "Easter arrives with spring and celebrates new life. The egg has been its symbol for centuries, and the hare that hides them comes from an old German tale.", "ca": "La Pasqua arriba amb la primavera i celebra la vida nova. L'ou n'és el símbol des de fa segles, i la llebre que els amaga ve d'un vell conte alemany."}},
    {"id": "valentin", "en": "pValentin", "tit": {"es": "SAN VALENTÍN", "en": "VALENTINE'S DAY", "ca": "SANT VALENTÍ"}, "txt": {"es": "San Valentín fue un sacerdote romano que, según la leyenda, casaba en secreto a los enamorados. Desde la Edad Media, el catorce de febrero se regalan cartas, flores y corazones.", "en": "Saint Valentine was a Roman priest who, legend says, secretly married couples in love. Since the Middle Ages, people give letters, flowers and hearts on the fourteenth of February.", "ca": "Sant Valentí va ser un sacerdot romà que, segons la llegenda, casava en secret els enamorats. Des de l'edat mitjana, el catorze de febrer es regalen cartes, flors i cors."}},
    {"id": "patricio", "en": "pPatricio", "tit": {"es": "SAN PATRICIO", "en": "SAINT PATRICK'S DAY", "ca": "SANT PATRICI"}, "txt": {"es": "San Patricio es el patrón de Irlanda. Cuentan que explicaba sus enseñanzas con un trébol de tres hojas. Cada diecisiete de marzo, todo se viste de verde y suenan gaitas y violines.", "en": "Saint Patrick is the patron saint of Ireland. They say he used a three-leaf shamrock to explain his teachings. Every seventeenth of March, everything turns green and fiddles and pipes play.", "ca": "Sant Patrici és el patró d'Irlanda. Diuen que explicava els seus ensenyaments amb un trèvol de tres fulles. Cada disset de març, tot es vesteix de verd i sonen gaites i violins."}},
    {"id": "cosecha", "en": "pCosecha", "tit": {"es": "LA COSECHA", "en": "HARVEST FESTIVAL", "ca": "LA COLLITA"}, "txt": {"es": "Desde siempre, los pueblos dan las gracias cuando termina la cosecha. Toda la familia se reúne ante una gran mesa para compartir lo que ha dado la tierra: maíz, calabazas y manzanas.", "en": "People have always given thanks when the harvest is over. The whole family gathers around a big table to share what the land has given: corn, pumpkins and apples.", "ca": "Des de sempre, els pobles donen les gràcies quan s'acaba la collita. Tota la família es reuneix al voltant d'una gran taula per compartir el que ha donat la terra: blat de moro, carbasses i pomes."}},
    {"id": "fuegos", "en": "pFuegos", "tit": {"es": "NOCHEVIEJA", "en": "NEW YEAR'S EVE", "ca": "CAP D'ANY"}, "txt": {"es": "La última noche del año despedimos lo viejo y damos la bienvenida a lo nuevo. Los fuegos artificiales nacieron en China hace más de mil años para ahuyentar la mala suerte con su estruendo.", "en": "On the last night of the year we say goodbye to the old and welcome the new. Fireworks were born in China over a thousand years ago to scare bad luck away with their noise.", "ca": "L'última nit de l'any acomiadem el que és vell i donem la benvinguda al que és nou. Els focs artificials van néixer a la Xina fa més de mil anys per espantar la mala sort amb el seu soroll."}}];
  const PAR = { a: 15, m: 1.4, v: .2 };   /* la parada del pergamino: a «a» metros de la puerta, «m» metros a cada lado a «v» m/s (unos 14 s) */
  /* ambiente de cada mundo: cielo (arriba, horizonte), niebla [color, cerca, lejos], luz de ambiente [cielo, suelo, fuerza], sol o luna [color, fuerza, x, y, z], estrellas y luna (0–1) */
  const AMB = {
    mansion: { cielo: [0x05040c, 0x120a1e], nb: [0x0a0612, 9, 62], he: [0x6a5a9a, 0x2a1a12, .34], so: [0xb9a8ff, .12, -.3, 1, .4], es: 0, lu: 0, far: [0xffb060, 1.0] },
    cementerio: { cielo: [0x070a1e, 0x2a1f4a], nb: [0x1a1634, 14, 105], he: [0x6f7fd0, 0x1a2418, .6], so: [0xa9c4ff, .75, .5, .8, -.35], es: 1, lu: 1, far: [0xff9a3c, .9] },
    puertas: { cielo: [0x04030a, 0x0e0818], nb: [0x0b0714, 10, 70], he: [0x8a7ac0, 0x2a1c14, .4], so: [0xd0c0ff, .12, 0, 1, 0], es: 0, lu: 0, far: [0xffc070, 1.0] },
    navidad: { cielo: [0x0a1436, 0x35508f], nb: [0x2c4274, 22, 170], he: [0x9fc0ff, 0x5a6c96, .78], so: [0xcfe0ff, .7, -.5, .9, .2], es: 1, lu: .7, far: [0xffd9a0, .8] },
    pascua: { cielo: [0x4f9fe8, 0xd9f0ff], nb: [0xcfeaff, 40, 230], he: [0xffffff, 0x8fc070, .95], so: [0xfff4d6, 1.05, .5, 1, .3], es: 0, lu: 0, far: [0xfff2c0, .35] },
    valentin: { cielo: [0x3a1a5c, 0xff8fb0], nb: [0xc8689a, 20, 150], he: [0xffb0d0, 0x5a2a5a, .8], so: [0xffc0a0, .7, -.6, .5, -.3], es: .5, lu: 0, far: [0xff9ac0, .9] },
    patricio: { cielo: [0x3f93d8, 0xc8f2d0], nb: [0xbfe8c8, 36, 220], he: [0xf0ffe8, 0x4f9040, .95], so: [0xfff6c8, 1.0, -.4, 1, -.3], es: 0, lu: 0, far: [0xffe070, .5] },
    cosecha: { cielo: [0x8a4a2a, 0xffc070], nb: [0xe8a060, 24, 160], he: [0xffd9a0, 0x6a4020, .85], so: [0xffb060, 1.0, .7, .45, .2], es: 0, lu: 0, far: [0xffb050, .8] },
    fuegos: { cielo: [0x02030f, 0x101a3c], nb: [0x0c1230, 26, 190], he: [0x7080c8, 0x241c30, .6], so: [0x9fb0ff, .45, .3, 1, .5], es: 1, lu: .4, far: [0xffb060, 1.0] },
    dragon: { cielo: [0x01020c, 0x1a2458], nb: [0x0b1236, 90, 560], he: [0x8090d8, 0x20182c, .75], so: [0xb4c4ff, .55, .3, 1, .5], es: 1, lu: .55, far: [0xffb060, .8] }
  };

  function recorrido(T) { const cur = new T.CatmullRomCurve3(RUTA.map(p => new T.Vector3(p[0], p[1], p[2])), true, 'centripetal'); cur.arcLengthDivisions = 6000; const L = cur.getLength(), N = Math.round(L * 2), ds = L / N, P = [], F = [];
    for (let i = 0; i < N; i++) P.push(cur.getPointAt(i / N));
    for (let i = 0; i < N; i++) F.push(P[(i + 2) % N].clone().sub(P[(i - 2 + N) % N]).normalize());
    const iPt = RUTA.map((q, k) => { if (k === 0) return 0; let b = 0, bd = 1e9; for (let i = 0; i < N; i++) { const d = (P[i].x - q[0]) ** 2 + (P[i].z - q[2]) ** 2 + (P[i].y - q[1]) ** 2 * 9; if (d < bd) { bd = d; b = i; } } return b; });
    /* 'lago' → metros; admite 'lago+12', 'fin' y números */
    const sK = e => { if (typeof e === 'number') return e; if (e === 'fin') return L; const m = /^([a-zA-Z0-9]+)([+-][\d.]+)?$/.exec(e); if (!m || KP[m[1]] === undefined) throw new Error('etiqueta ' + e); return iPt[KP[m[1]]] * ds + (m[2] ? parseFloat(m[2]) : 0); };
    const tab = VEL.map(v => [sK(v[0]), v[1]]), vDes = s => { for (let k = 1; k < tab.length; k++) if (s <= tab[k][0]) return mz(tab[k - 1][1], tab[k][1], cl((s - tab[k - 1][0]) / Math.max(.01, tab[k][0] - tab[k - 1][0]), 0, 1)); return tab[tab.length - 1][1]; };
    const V = new Float32Array(N + 1); for (let i = 0; i <= N; i++) V[i] = vDes(i * ds);
    FIESTAS.forEach(f => { const c = sK(f.en) + PAR.a; for (let i = 0; i <= N; i++) if (Math.abs(i * ds - c) <= PAR.m) V[i] = Math.min(V[i], PAR.v); });
    V[0] = .3; for (let i = 1; i <= N; i++) V[i] = Math.min(V[i], Math.sqrt(V[i - 1] * V[i - 1] + 2 * 1.6 * ds));
    V[N] = .25; for (let i = N - 1; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[i + 1] * V[i + 1] + 2 * 2 * ds));
    const tAc = new Float32Array(N + 1); tAc[0] = CFG.espera; for (let i = 0; i < N; i++) tAc[i + 1] = tAc[i] + ds / ((V[i] + V[i + 1]) / 2);
    /* marcos: derecha horizontal y arriba perpendicular a la vía; peralte suave en las curvas */
    const UPW = new T.Vector3(0, 1, 0), SD = [], b0 = new Float32Array(N), ban = new Float32Array(N);
    for (let i = 0; i < N; i++) SD.push(new T.Vector3().crossVectors(F[i], UPW).normalize());
    for (let i = 0; i < N; i++) { const fa = F[(i - 8 + N) % N], fb = F[(i + 8) % N], k = fb.clone().sub(fa).dot(SD[i]) / (16 * ds); b0[i] = cl(Math.atan(V[i] * V[i] * k / 9.81), -.3, .3); }
    for (let i = 0; i < N; i++) { let s = 0; for (let j = -24; j <= 24; j++) s += b0[(i + j + N) % N]; ban[i] = s / 49; }
    const sd = new T.Vector3(), pt = new T.Vector3();
    const tramo = tb => { const q = tb.map(v => [sK(v[0]), v[1]]); return s => { if (s <= q[0][0]) return q[0][1]; for (let k = 1; k < q.length; k++) if (s <= q[k][0]) { const t = cl((s - q[k - 1][0]) / Math.max(.01, q[k][0] - q[k - 1][0]), 0, 1); return mz(q[k - 1][1], q[k][1], t * t * (3 - 2 * t)); } return q[q.length - 1][1]; }; };
    const R = { L, N, ds, P, F, SD, V, tAc, ban, sK, giro: tramo(GIRO), alza: tramo(ALZA), dur: tAc[N] + 1.5,
      tDe(s) { const f = cl(s / ds, 0, N - .001), i = Math.floor(f); return mz(tAc[i], tAc[i + 1], f - i); }, tK(e) { return R.tDe(sK(e)); },
      sDe(t) { if (t <= tAc[0]) return 0; if (t >= tAc[N]) return L; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tAc[m] <= t) lo = m; else hi = m; } return (lo + (t - tAc[lo]) / Math.max(1e-6, tAc[lo + 1] - tAc[lo])) * ds; },
      /* punto junto al recorrido: s metros (o etiqueta), «lat» metros a la derecha (negativo = izquierda) y «h» metros sobre el SUELO de la vía */
      en(s, lat, h, sal) { s = sK(s); const f = (((s / ds) % N) + N) % N, i = Math.floor(f), j = (i + 1) % N, k = f - i, o = sal || new T.Vector3(); o.copy(P[i]).lerp(P[j], k); sd.copy(SD[i]).lerp(SD[j], k).normalize(); o.addScaledVector(sd, lat || 0); o.y += (h || 0) - E; return o; },
      suelo(s) { return R.en(s, 0, 0, pt).y; },
      rumbo(s) { const i = Math.floor((((sK(s) / ds) % N) + N) % N); return Math.atan2(-F[i].x, -F[i].z); },
      /* distancia en planta al recorrido, altura del suelo de la vía y metro más cercanos (entre s0 y s1 si se dan) */
      cerca(x, z, s0, s1) { let d = 1e9, b = 0; const i0 = s0 === undefined ? 0 : Math.max(0, Math.floor(s0 / ds)), i1 = s1 === undefined ? N : Math.min(N, Math.ceil(s1 / ds)); for (let i = i0; i < i1; i += 2) { const q = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (q < d) { d = q; b = i; } } return [Math.sqrt(d), P[b].y - E, b * ds]; } };
    return R; }

  /* ---------- geometría: unir piezas con color por vértice, coordenadas de textura en metros ---------- */
  function utiles(T) {
    const V3 = (x, y, z) => new T.Vector3(x, y, z), o3 = new T.Object3D(), cT = new T.Color();
    const B = (w, h, d) => new T.BoxGeometry(w, h, d), CI = (r1, r2, h, n, ab) => new T.CylinderGeometry(r1, r2, h, n || 16, 1, !!ab), ES = (r, a, b) => new T.SphereGeometry(r, a || 20, b || 14), CO = (r, h, n) => new T.ConeGeometry(r, h, n || 16);
    const TO = (r, t, a, b, arc) => new T.TorusGeometry(r, t, a || 10, b || 32, arc === undefined ? TAU : arc), LA = (pts, n) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n || 24);
    const tubo = (pts, r, n, seg, cerr) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(p[0], p[1], p[2])), !!cerr), seg || pts.length * 6, r, n || 8, !!cerr);
    const forma = (pts, hondo, bisel) => { const sh = new T.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); return new T.ExtrudeGeometry(sh, { depth: hondo, bevelEnabled: !!bisel, bevelSize: bisel || 0, bevelThickness: bisel || 0, bevelSegments: 3, curveSegments: 16 }); };
    /* une([[geometría, color, colocar(o3)?, { uv: metros por baldosa }], …]) → una sola geometría con color por vértice */
    function une(piezas) { let n = 0; const gs = piezas.map(p => { let g = p[0].index ? p[0].toNonIndexed() : p[0].clone(); o3.position.set(0, 0, 0); o3.rotation.set(0, 0, 0); o3.scale.set(1, 1, 1); if (p[2]) p[2](o3); o3.updateMatrix(); g.applyMatrix4(o3.matrix); if (o3.matrix.determinant() < 0) { const a = g.attributes.position.array, nn = g.attributes.normal.array, u = g.attributes.uv && g.attributes.uv.array; for (let i = 0; i < a.length; i += 9) { for (let k = 0; k < 3; k++) { let t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; t = nn[i + 3 + k]; nn[i + 3 + k] = nn[i + 6 + k]; nn[i + 6 + k] = t; } if (u) { const j = i / 9 * 6; for (let k = 0; k < 2; k++) { const t = u[j + 2 + k]; u[j + 2 + k] = u[j + 4 + k]; u[j + 4 + k] = t; } } } }
        if (p[3] && p[3].uv) uvCaja(g, p[3].uv); n += g.attributes.position.count; return g; });
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3); let k = 0;
      gs.forEach((g, i) => { const c = piezas[i][1]; if (c && c.isColor) cT.copy(c); else cT.set(c === undefined || c === null ? 0xffffff : c).convertSRGBToLinear(); const m = g.attributes.position.count; pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, k * 2);
        for (let j = 0; j < m; j++) { col[(k + j) * 3] = cT.r; col[(k + j) * 3 + 1] = cT.g; col[(k + j) * 3 + 2] = cT.b; } k += m; g.dispose(); });
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('uv', new T.BufferAttribute(uv, 2)); G.setAttribute('color', new T.BufferAttribute(col, 3)); return G; }
    /* textura en metros: proyecta por la cara dominante de cada triángulo */
    function uvCaja(g, m) { const p = g.attributes.position, nn = g.attributes.normal, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const ax = Math.abs(nn.getX(i)), ay = Math.abs(nn.getY(i)), az = Math.abs(nn.getZ(i)); let a, b; if (ay >= ax && ay >= az) { a = p.getX(i); b = p.getZ(i); } else if (ax >= az) { a = p.getZ(i); b = p.getY(i); } else { a = p.getX(i); b = p.getY(i); } u[i * 2] = a / m; u[i * 2 + 1] = b / m; } g.setAttribute('uv', new T.BufferAttribute(u, 2)); return g; }
    const suave = g => { g.computeVertexNormals(); return g; };
    return { V3, o3, B, CI, ES, CO, TO, LA, tubo, forma, une, uvCaja, suave }; }

  const carga = (raiz, src, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });

  /* póster de reserva (el cartel oficial lo pone onride.html) */
  function poster() { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#0a0620'); g.addColorStop(.6, '#3a1f6a'); g.addColorStop(1, '#ff8a2a'); x.fillStyle = g; x.fillRect(0, 0, 480, 280);
    x.fillStyle = '#fff3c0'; x.beginPath(); x.arc(380, 70, 34, 0, TAU); x.fill(); x.fillStyle = '#0b0714'; x.beginPath(); x.moveTo(0, 280); x.lineTo(0, 200); x.lineTo(90, 200); x.lineTo(90, 120); x.lineTo(120, 70); x.lineTo(150, 120); x.lineTo(150, 170); x.lineTo(230, 170); x.lineTo(230, 100); x.lineTo(255, 60); x.lineTo(280, 100); x.lineTo(280, 190); x.lineTo(480, 215); x.lineTo(480, 280); x.fill();
    x.fillStyle = '#ffb23a'; [[105, 150], [245, 130], [190, 200]].forEach(p => x.fillRect(p[0], p[1], 14, 20)); x.fillStyle = '#ff8a1c'; x.beginPath(); x.ellipse(360, 236, 40, 30, 0, 0, TAU); x.fill(); x.fillStyle = '#ffe680'; x.beginPath(); x.moveTo(342, 226); x.lineTo(354, 226); x.lineTo(348, 216); x.fill(); x.beginPath(); x.moveTo(366, 226); x.lineTo(378, 226); x.lineTo(372, 216); x.fill(); x.fillRect(344, 240, 32, 6);
    x.font = '900 40px "Arial Black", sans-serif'; x.textAlign = 'center'; x.fillStyle = '#ffe7b0'; x.fillText('HOLIDAY WORLD', 240, 44); return cv; }

  /* ================================================================================================================== */
  function monta(S, op) { op = op || {}; const T = THREE, raiz = op.raiz || '../', PK = raiz + 'packs/onride/' + ID + '/', q = '?v=' + VER, U = utiles(T), { V3, o3, B, CI, ES, LA, TO, une, uvCaja } = U;
    const R = recorrido(T), DUR = R.dur, rnd = semilla(20261208), tira = [];
    const W = new T.Group(), C = new T.Group(); W.matrixAutoUpdate = false; S.add(W, C); W.visible = false; C.visible = false;
    const fondoAntes = S.background, nieblaAntes = S.fog; S.background = new T.Color(0x000000); S.fog = new T.Fog(0x000000, 8, 60);
    let fin = false, listo = false, pausa = true, quiere = false, acabado = false, tt = 0, tReloj = 0, tVivo = 0, yaw = 0, OX = .27, VEH = null, MV = null, MS = null, SN = null;

    /* ---------- zonas ---------- */
    const Z = {}, ZL = []; ZONAS.forEach((z, k) => { const s0 = R.sK(z[1]), s1 = k + 1 < ZONAS.length ? R.sK(ZONAS[k + 1][1]) : R.L; if (!Z[z[0]]) { const g = new T.Group(); g.name = z[0]; g.visible = false; W.add(g); Z[z[0]] = { id: z[0], g, tramos: [], ani: [], luces: [], halos: [], act: [], amb: AMB[z[0]], vis: false }; } Z[z[0]].tramos.push([s0, s1]); ZL.push({ z: Z[z[0]], s0, s1 }); });
    const PORT = ZL.slice(1).map(t => t.s0);   /* metros de cada portal */
    const zonaDe = s => { for (let k = ZL.length - 1; k >= 0; k--) if (s >= ZL[k].s0) return ZL[k]; return ZL[0]; };
    const ZLH = ZL.filter(q => q.z.id === 'puertas')[0];
    /* v53.22 · el dragón de Fin de Año vuela por su propio mundo (sin ruta): zona aparte, solo visible durante el vuelo */
    { const g = new T.Group(); g.name = 'dragon'; g.visible = false; W.add(g); Z.dragon = { id: 'dragon', g, tramos: [], ani: [], luces: [], halos: [], act: [], amb: AMB.dragon, vis: false }; }
    const ZLD = { z: Z.dragon, s0: 0, s1: 0 };
    /* centros de todos los portales (el niebla se cierra en negro al acercarse): los de la ruta y los del hall */
    const PLANOS = PORT.map(s => R.en(s, 0, 0).clone());
    const HM = !op.lineal;   /* con hall (viaje de verdad) o lineal (pruebas de un mundo suelto) */
    const FASE = { m: 'ruta', tb: 0, sFin: R.sK('cripta'), x: 0, z: 0, h: 0, v: 0, t: 0 };
    const HUB = { vistas: [], elegida: -1, dentro: false, hover: -1, dwell: 0, resta: 0, demo: !!(op.demo || /[?&]demo=1/.test(location.search)), confirma: false, ver: 0,
      puertas: MUNDOS.map((m, k) => { const a = HALL.ang(k); return { k, id: m.id, a, x: HALL.x + Math.cos(a) * HALL.rp, z: HALL.z + Math.sin(a) * HALL.rp }; }), cripta: V3(HALL.x - HALL.rp, 0, HALL.z) };
    if (HM) HUB.puertas.forEach(p => PLANOS.push(V3(p.x, 0, p.z)));
    const tIntro = R.tDe(R.sK('cripta')), DURV = tIntro + MUNDOS.reduce((a, m) => a + R.tDe(R.sK(m.fin) - .3) - R.tDe(R.sK(m.en)) + 11 + HALL.espera + 9, 0) + 6 + 15;

    /* ---------- texturas y materiales ---------- */
    const TL = new T.TextureLoader(), TX = {}, MATS = {}, pend = [];
    const tx = (n, srgb) => { if (TX[n]) return TX[n]; const t = TL.load(PK + 'tex/' + n + '.jpg' + q); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (srgb) t.encoding = T.sRGBEncoding; TX[n] = t; tira.push(t); return t; };
    const lienzo = (w, h, f, o) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (o && o.rep) t.wrapS = t.wrapT = T.RepeatWrapping; tira.push(t); return t; };
    /* mat('piedra') o mat({ tex, color, rough, metal, emis, emisInt, vcol, lado, transp, opac, map, emisMap, plano, suma }) */
    const TEXS = { piedra: 1, muro: 1, losas: 1, parquet: 1, papel: 1, tablas: 1, nieve: 1, hierba: 1, hojas: 1, adoquin: 1, tierra: 1, pizarra: 1, corteza: 1, terciopelo: 1, paja: 1, yeso: 1 };
    function mat(o) { if (typeof o === 'string') o = { tex: o }; const k = JSON.stringify(o, (a, b) => b && b.isTexture ? 'tx' + b.id : b); if (MATS[k]) return MATS[k];
      const p = { color: o.color === undefined ? 0xffffff : o.color, roughness: o.rough === undefined ? .85 : o.rough, metalness: o.metal || 0, vertexColors: o.vcol !== false, side: o.lado === 2 ? T.DoubleSide : o.lado === 1 ? T.BackSide : T.FrontSide };
      if (o.tex) { p.map = tx(o.tex + '_c', true); if (!o.sinNormal) { p.normalMap = tx(o.tex + '_n'); p.normalScale = new T.Vector2(o.rel || 1, o.rel || 1); } } if (o.map) p.map = o.map;
      if (o.emis !== undefined) { p.emissive = o.emis; p.emissiveIntensity = o.emisInt === undefined ? 1 : o.emisInt; } if (o.emisMap) { p.emissiveMap = o.emisMap; if (o.emis === undefined) p.emissive = 0xffffff; }
      if (o.transp) { p.transparent = true; p.opacity = o.opac === undefined ? .5 : o.opac; p.depthWrite = !!o.zEscribe; } if (o.corte) p.alphaTest = o.corte; if (o.plano) p.flatShading = true;
      const m = o.basico ? new T.MeshBasicMaterial({ color: p.color, map: p.map || null, vertexColors: p.vertexColors, side: p.side, transparent: !!o.transp, opacity: p.opacity === undefined ? 1 : p.opacity, depthWrite: !o.transp, fog: o.niebla !== false, blending: o.suma ? T.AdditiveBlending : T.NormalBlending }) : new T.MeshStandardMaterial(p);
      if (o.suma && !o.basico) { m.blending = T.AdditiveBlending; } MATS[k] = m; return m; }
    const malla = (zona, geo, m, f) => { const o = new T.Mesh(geo, typeof m === 'string' || !m.isMaterial ? mat(m) : m); if (f) f(o); (zona && zona.g ? zona.g : zona || W).add(o); return o; };
    const inst = (zona, geo, m, lista, f) => { const I = new T.InstancedMesh(geo, typeof m === 'string' || !m.isMaterial ? mat(m) : m, lista.length); lista.forEach((p, k) => { o3.position.set(p[0], p[1], p[2]); o3.rotation.set(p[5] || 0, p[3] || 0, p[6] || 0); const e = p[4] === undefined ? 1 : p[4]; if (e.length) o3.scale.set(e[0], e[1], e[2]); else o3.scale.setScalar(e); o3.updateMatrix(); I.setMatrixAt(k, o3.matrix); if (p[7] !== undefined) I.setColorAt(k, new T.Color(p[7]).convertSRGBToLinear()); });
      I.frustumCulled = false; o3.rotation.set(0, 0, 0); o3.scale.set(1, 1, 1); if (f) f(I); (zona && zona.g ? zona.g : zona || W).add(I); return I; };

    /* ---------- cielo: una esfera que va contigo; colores, estrellas y luna cambian con el mundo ---------- */
    const uCie = { uTop: { value: new T.Color(0) }, uHor: { value: new T.Color(0) }, uEst: { value: 0 }, uLun: { value: 0 }, uLd: { value: V3(.45, .42, -.78).normalize() }, uT: { value: 0 }, uOsc: { value: 1 } };
    const cielo = new T.Mesh(new T.SphereGeometry(900, 32, 20), new T.ShaderMaterial({ uniforms: uCie, side: T.BackSide, depthWrite: false, fog: false, vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; }`,
      fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform float uEst; uniform float uLun; uniform vec3 uLd; uniform float uT; uniform float uOsc; varying vec3 vD;
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec3 c=mix(uHor,uTop,pow(y,.55)); if(d.y<0.) c=mix(uHor,uHor*.6,min(1.,-d.y*3.));
  if(uEst>0.){ vec3 q=floor(d*210.); float s=h31(q); float tw=.6+.4*sin(uT*2.+s*90.); c+=vec3(1.,.96,.88)*step(.9965,s)*tw*uEst*smoothstep(-.02,.2,d.y); }
  if(uLun>0.){ float m=dot(d,uLd); float disco=smoothstep(.9972,.9979,m); vec3 lc=vec3(1.,.95,.78); float cr=h31(floor(d*90.))*.12; c=mix(c,lc*(1.-cr),disco*uLun); c+=lc*pow(max(m,0.),90.)*.35*uLun+lc*pow(max(m,0.),12.)*.12*uLun; }
  gl_FragColor=vec4(c*uOsc,1.); }` })); cielo.frustumCulled = false; cielo.renderOrder = -10; W.add(cielo);
    const HEMI = new T.HemisphereLight(0xffffff, 0x222222, .6), SOL = new T.DirectionalLight(0xffffff, .6); W.add(HEMI, SOL, SOL.target);
    /* luces de punto: un grupo fijo que salta a los puntos de luz más cercanos del mundo en que estás (así el sombreado no cambia nunca de número de luces) */
    const NPL = 1, PL = [];   /* una sola luz de punto móvil (más el farol del caldero): en gafas cada luz cuenta */ for (let k = 0; k < NPL; k++) { const l = new T.PointLight(0xffffff, 0, 16, 1.6); W.add(l); PL.push(l); }
    const FAROL = new T.PointLight(0xffb060, 1, 13, 1.5); FAROL.position.set(0, .35, -.9); C.add(FAROL);

    /* ---------- halos (llamas, bombillas, ojos) y chispas ---------- */
    const uPx = { value: 800 }, uTh = { value: 0 }, uNb = { value: new T.Vector3(8, 60, 0) };
    const VS_H = `attribute float aT; attribute vec3 aCo; attribute float aPp; uniform float uPx; uniform float uTh; uniform vec3 uNb; varying vec3 vCo;
void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; float d=-mv.z; float pp=aPp>0.?(aPp<50.?.72+.28*sin(uTh*(7.+fract(aPp)*9.)+aPp*40.)*sin(uTh*3.1+aPp*13.):step(.5,fract(uTh*.6+aPp))):1.; vCo=aCo*pp*(1.-smoothstep(uNb.y*.7,uNb.y*1.25,d)); gl_PointSize=min(aT*uPx/max(d,.5),uPx*.3); }`,
      FS_H = `varying vec3 vCo; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=pow(max(1.-r,0.),2.2); gl_FragColor=vec4(vCo*a,1.); }`;
    const mHalo = new T.ShaderMaterial({ uniforms: { uPx, uTh, uNb }, vertexShader: VS_H, fragmentShader: FS_H, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false }); tira.push(mHalo);
    /* halo(zona, x, y, z, tamaño, [r, g, b], parpadeo): parpadeo 0 fijo, 0–1 llama, > 50 intermitente */
    const halo = (zona, x, y, z, tam, c, pp) => { zona.halos.push(x, y, z, tam, c[0], c[1], c[2], pp === undefined ? 0 : pp === true ? rnd() * .98 + .01 : pp); };
    /* luz(zona, x, y, z, color, fuerza, alcance, parpadeo): punto de luz candidato al grupo de luces */
    const luz = (zona, x, y, z, color, f, alc, pp) => { const l = { p: V3(x, y, z), c: new T.Color(color), f: f === undefined ? 1 : f, a: alc || 14, pp: pp ? rnd() * 9 + 1 : 0, on: 1 }; zona.luces.push(l); return l; };
    const cierraHalos = zona => { const n = zona.halos.length / 8; if (!n) return; const g = new T.BufferGeometry(), p = new Float32Array(n * 3), t = new Float32Array(n), c = new Float32Array(n * 3), pp = new Float32Array(n), h = zona.halos; for (let k = 0; k < n; k++) { p.set(h.slice(k * 8, k * 8 + 3), k * 3); t[k] = h[k * 8 + 3]; c.set(h.slice(k * 8 + 4, k * 8 + 7), k * 3); pp[k] = h[k * 8 + 7]; }
      g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aT', new T.BufferAttribute(t, 1)); g.setAttribute('aCo', new T.BufferAttribute(c, 3)); g.setAttribute('aPp', new T.BufferAttribute(pp, 1)); const m = new T.Points(g, mHalo); m.frustumCulled = false; m.renderOrder = 4; zona.g.add(m); zona.halos = []; };
    /* halos que se mueven (uno por cuadro): luzViva(x, y, z, tamaño, r, g, b) */
    const NLV = 160, LVg = new T.BufferGeometry(); LVg.setAttribute('position', new T.BufferAttribute(new Float32Array(NLV * 3), 3)); LVg.setAttribute('aT', new T.BufferAttribute(new Float32Array(NLV), 1)); LVg.setAttribute('aCo', new T.BufferAttribute(new Float32Array(NLV * 3), 3)); LVg.setAttribute('aPp', new T.BufferAttribute(new Float32Array(NLV), 1));
    const LV = new T.Points(LVg, mHalo); LV.frustumCulled = false; LV.renderOrder = 4; W.add(LV); let nLV = 0;
    const luzViva = (x, y, z, tam, r, g, b) => { if (nLV >= NLV) return; LVg.attributes.position.array.set([x, y, z], nLV * 3); LVg.attributes.aT.array[nLV] = tam; LVg.attributes.aCo.array.set([r, g, b], nLV * 3); nLV++; };
    /* chispas: cada una nace con su sitio, velocidad, color y vida; las mueve el sombreado (nieve, pétalos, monedas, confeti, fuegos, polvo de hada) */
    const NC = 5200, CHg = new T.BufferGeometry(), chO = new Float32Array(NC * 3), chV = new Float32Array(NC * 3), chT = new Float32Array(NC * 2), chC = new Float32Array(NC * 4), chG = new Float32Array(NC * 3); let iCh = 0;
    CHg.setAttribute('position', new T.BufferAttribute(chO, 3)); CHg.setAttribute('aV', new T.BufferAttribute(chV, 3)); CHg.setAttribute('aN', new T.BufferAttribute(chT, 2)); CHg.setAttribute('aK', new T.BufferAttribute(chC, 4)); CHg.setAttribute('aG', new T.BufferAttribute(chG, 3)); chT.fill(-99);
    const uTv = { value: 0 };
    const mkCh = suma => new T.ShaderMaterial({ uniforms: { uPx, uTv, uNb }, blending: suma ? T.AdditiveBlending : T.NormalBlending, transparent: true, depthWrite: false, fog: false, vertexShader: `attribute vec3 aV; attribute vec2 aN; attribute vec4 aK; attribute vec3 aG; uniform float uPx; uniform float uTv; uniform vec3 uNb; varying vec4 vK; varying float vS;
void main(){ float t=uTv-aN.x, a=t/aN.y; vS=aG.z; if(a<0.||a>1.||(aG.z>.5)!=(${suma ? 'false' : 'true'})){ gl_Position=vec4(3.,3.,3.,1.); gl_PointSize=0.; vK=vec4(0.); return; } float fr=1.-exp(-t*aG.y); vec3 p=position+aV*(aG.y>0.?fr/aG.y:t)+vec3(sin(t*2.3+aN.x*9.)*.25*aG.y*.3,-4.9*aG.x*t*t,cos(t*1.9+aN.x*7.)*.25*aG.y*.3);
  vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; float d=-mv.z; float f=1.-smoothstep(uNb.y*.8,uNb.y*1.3,d); vK=vec4(aK.rgb*(.75+.25*sin(t*23.+aN.x*7.)),min(1.,(1.-a)*4.)*min(1.,a*12.)*f); gl_PointSize=min(aK.w*uPx/max(d,.4),uPx*.16); }`,
      fragmentShader: `varying vec4 vK; varying float vS; void main(){ float r=length(gl_PointCoord-.5)*2.; ${suma ? 'gl_FragColor=vec4(vK.rgb*pow(max(1.-r,0.),1.7)*vK.a,1.);' : 'if(r>1.) discard; gl_FragColor=vec4(vK.rgb*(1.-r*r*.35),vK.a*smoothstep(1.,.75,r));'} }` });
    [1, 0].forEach(sm => { const m = new T.Points(CHg, mkCh(sm)); m.frustumCulled = false; m.renderOrder = sm ? 6 : 5; W.add(m); tira.push(m.material); });
    /* chispa(n, x, y, z, velocidad(k) → [vx, vy, vz], [r, g, b], tamaño, vida, gravedad, freno, opaca): opaca = 1 pinta copos, pétalos o monedas (no luz) */
    const chispa = (n, x, y, z, vel, col, tam, vida, grav, freno, opaca) => { for (let k = 0; k < n; k++) { const i = iCh; iCh = (iCh + 1) % NC; const v = vel(k); chO.set([x + (v[3] || 0), y + (v[4] || 0), z + (v[5] || 0)], i * 3); chV.set([v[0], v[1], v[2]], i * 3); chT.set([tVivo, vida * (.6 + rnd() * .6)], i * 2); const cc = typeof col === 'function' ? col(k) : col; chC.set([cc[0], cc[1], cc[2], tam * (.6 + rnd() * .8)], i * 4); chG.set([grav, freno || 0, opaca ? 1 : 0], i * 3); }
      ['position', 'aV', 'aN', 'aK', 'aG'].forEach(a => { CHg.attributes[a].needsUpdate = true; }); };
    const esfera = v => () => { const a = rnd() * TAU, c = rnd() * 2 - 1, s = Math.sqrt(1 - c * c), k = v * (.7 + rnd() * .4); return [Math.cos(a) * s * k, c * k, Math.sin(a) * s * k]; };
    const PALETA = [[1, .3, .25], [1, .75, .2], [.35, 1, .45], [.35, .7, 1], [1, .4, .85], [1, 1, .9], [.7, .45, 1]];
    const fuego = (x, y, z, c, tam) => { c = c || PALETA[Math.floor(rnd() * PALETA.length)]; const k = tam || 1; chispa(150, x, y, z, esfera(26 * k), c, 5.5 * k, 2.4, .25, 1.3); chispa(40, x, y, z, esfera(11 * k), [1, .95, .85], 1.6 * k, 1.1, .1, 2); chispa(1, x, y, z, () => [0, 0, 0], c, 70 * k, .4, 0, 0); if (SN) SN.petardo(x, y, z); };

    /* ---------- recursos: modelos con esqueleto y atrezo ---------- */
    const ATZ = {}, PERS = {}, CLIPS = {};
    /* PERSONAJES: los de MSGAME con el esqueleto común de 22 huesos (ligeros, 15 k triángulos), la familia y las animaciones compartidas (packs/wonderwalk/mixamo-clips.glb
       + las de Mevi). MODS = tipo → [archivo, altura en metros]. Los nombres antiguos (ALIAS) siguen valiendo; los «Skeleton_*» salen como espectros. */
    const MODS = { aldeana: ['packs/modelos/a3D-aldeana-lite.glb', 1.62], aldeano: ['packs/modelos/a3D-aldeano-lite.glb', 1.72], bufon: ['packs/modelos/a3D-bufon-lite.glb', 1.6], herrero: ['packs/modelos/a3D-herrero-lite.glb', 1.8], sirvienta: ['packs/modelos/a3D-sirvienta-lite.glb', 1.6],
      papa: ['juegos/diana/fam-1.glb', 1.66], mama: ['juegos/diana/fam-2.glb', 1.58], hijo: ['juegos/diana/fam-3.glb', 1.3], abuelo: ['juegos/diana/fam-4.glb', 1.58], abuela: ['juegos/diana/fam-5.glb', 1.48] }, TIPOS = Object.keys(MODS);
    const ALIAS = { Knight: 'herrero', Barbarian: 'herrero', Mage: 'aldeana', Rogue_Hooded: 'aldeano', Skeleton_Minion: 'bufon', Skeleton_Mage: 'sirvienta', Skeleton_Rogue: 'aldeano', Skeleton_Warrior: 'herrero' };
    const ALC = { Idle: 'Idle_A', Cheer: 'Cheering', Taunt: 'Waving', Taunt_Longer: 'baila', Spellcast_Raise: 'invita', Spellcast_Long: 'invita', Throw: 'Hit_A', Block: 'sorpresa', Spawn_Ground_Skeletons: 'Jump_Full_Short', Lie_Idle: 'Idle_B', Use_Item: 'Interact', Sit_Floor_Idle: 'Sit_Chair_Idle', Walking_D_Skeletons: 'Walking_A' };
    const prepMat = m => { if (m.map) m.map.anisotropy = 4; m.envMapIntensity = 0; if (m.transmission > 0) { m.transmission = 0; m.transparent = true; m.opacity = .35; m.depthWrite = false; } if (m.clearcoat) m.clearcoat = 0; return m; };
    /* los modelos vienen comprimidos (enteros + escala en el nodo): se pasan a metros para poder copiarlos e instanciarlos sin más */
    const flota = a => { const n = a.itemSize, f = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) { f[i * n] = a.getX(i); f[i * n + 1] = a.getY(i); if (n > 2) f[i * n + 2] = a.getZ(i); if (n > 3) f[i * n + 3] = a.getW(i); } return new T.BufferAttribute(f, n); };
    /* v53.58 · modelos de Blender del dragón y las 9 ciudades (packs/onride/holidayworld/dragon y ciudades): se cargan tras el motor de glTF; si faltan, las escenas usan el dibujo antiguo */
    const GLX = {}, GLX_LISTA = ["dragon/dragon-segmento.glb", "dragon/dragon-cabeza.glb", "dragon/dragon-cresta.glb", "ciudades/bc-fuente.glb", "ciudades/bc-noria.glb", "ciudades/bc-palau.glb", "ciudades/bc-sagrada.glb", "ciudades/bc-torre-veneciana.glb", "ciudades/db-burj-al-arab.glb", "ciudades/db-burj.glb", "ciudades/db-torres.glb", "ciudades/hk-bancochina.glb", "ciudades/hk-centralplaza.glb", "ciudades/hk-ifc.glb", "ciudades/hk-junco.glb", "ciudades/hk-pico.glb", "ciudades/ld-bigben.glb", "ciudades/ld-ojo.glb", "ciudades/ld-shard.glb", "ciudades/ld-towerbridge.glb", "ciudades/md-cibeles.glb", "ciudades/md-cuatro-torres.glb", "ciudades/md-metropolis.glb", "ciudades/md-puerta-alcala.glb", "ciudades/ny-brooklyn.glb", "ciudades/ny-chrysler.glb", "ciudades/ny-empire.glb", "ciudades/ny-libertad.glb", "ciudades/rj-corcovado.glb", "ciudades/rj-cristo.glb", "ciudades/rj-panazucar.glb", "ciudades/sy-opera.glb", "ciudades/sy-puente.glb", "ciudades/tk-fuji.glb", "ciudades/tk-pagoda.glb", "ciudades/tk-shibuya.glb", "ciudades/tk-torre.glb", "ciudades/gen-bajo.glb", "ciudades/gen-bloque.glb", "ciudades/gen-torre1.glb", "ciudades/gen-torre2.glb"];
    function cargaExtra() { const L = new T.GLTFLoader(); return Promise.all(GLX_LISTA.map(f => new Promise(ok => L.load(raiz + 'packs/onride/holidayworld/' + f + q, g => { GLX[f] = g; ok(); }, undefined, () => { console.warn('HOLIDAY WORLD · falta', f); ok(); })))); }
    function cargaTodo() { return cargaTodo0(); }
    function cargaTodo0() { return carga(raiz, 'lib/meshopt.js', () => window.MeshoptDecoder).catch(() => {}).then(() => carga(raiz, 'lib/gltf.js', () => T.GLTFLoader && T.SkeletonUtils)).then(() => { const L = new T.GLTFLoader(); if (window.MeshoptDecoder && L.setMeshoptDecoder) L.setMeshoptDecoder(window.MeshoptDecoder);
      const glb = f => new Promise((ok, ko) => L.load(PK + f + q, ok, undefined, ko));
      const gl2 = u => new Promise(ok => L.load(raiz + u + q, ok, undefined, () => { console.warn('HOLIDAY WORLD · falta', u); ok(null); }));
      return Promise.all([Promise.all([gl2('packs/wonderwalk/mixamo-clips.glb'), gl2('packs/comun/mevi/mevi.glb')].concat(TIPOS.map(n => gl2(MODS[n][0])))), glb('atrezo-mansion.glb'), glb('atrezo-fiestas.glb'), carga(raiz, 'borradores/' + (op.escenas || 'onride-holidayworld-escenas.js') + q, () => ORMUNDOS.holidayworld.escenas)]); }).then(r => { if (fin) return;
      const P0 = r[0]; [P0[0], P0[1]].forEach(g => { if (g) g.animations.forEach(c => { if (!CLIPS[c.name]) CLIPS[c.name] = c; }); });
      /* un molde por personaje: escala a su altura, pies en el suelo y las animaciones con la cadera a su medida */
      TIPOS.forEach((n, i) => { const gl = P0[2 + i]; if (!gl) return; const sc = gl.scene; sc.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(sc), k = MODS[n][1] / Math.max(.01, bx.max.y - bx.min.y), hue = {}; let hips = null, tri = 0;
        sc.traverse(o => { if (o.isBone) { hue[o.name] = 1; if (/Hips$/.test(o.name)) hips = o; } if (o.isMesh) { o.material = prepMat(o.material); tira.push(o.material); tira.push(o.geometry); } });
        const cl = {}, pon = (c, fijo) => { const c2 = c.clone(); c2.tracks = c2.tracks.filter(t => hue[t.name.split('.')[0]]); const tr = c2.tracks.find(t => /Hips\.position$/.test(t.name)); if (tr && hips && tr.values[1]) { const f = hips.position.y / tr.values[1], v = tr.values, x0 = v[0], z0 = v[2]; for (let j = 0; j < v.length; j += 3) { v[j] = fijo ? hips.position.x : hips.position.x + (v[j] - x0) * f; v[j + 1] *= f; v[j + 2] = fijo ? hips.position.z : hips.position.z + (v[j + 2] - z0) * f; } } cl[c.name] = c2; };
        Object.keys(CLIPS).forEach(c => pon(CLIPS[c], /Walking|Running|Sneaking|andar/.test(c))); gl.animations.forEach(c => { cl[c.name] = c; });
        PERS[n] = { gl, k, pie: -bx.min.y * k, clips: cl, alto: MODS[n][1] }; });
      [r[1], r[2]].forEach(g => { g.scene.updateMatrixWorld(true); g.scene.children.forEach(n => { const partes = []; n.traverse(o => { if (!o.isMesh) return; const m = prepMat(o.material); if (m.alphaTest > 0 || (m.transparent && m.map && m.opacity === 1)) { m.transparent = false; m.alphaTest = .45; m.side = T.DoubleSide; } tira.push(m);
            const ge = new T.BufferGeometry(); ge.setAttribute('position', flota(o.geometry.attributes.position)); if (o.geometry.attributes.normal) ge.setAttribute('normal', flota(o.geometry.attributes.normal)); if (o.geometry.attributes.uv) { ge.setAttribute('uv', flota(o.geometry.attributes.uv)); if (m.map && (m.map.repeat.x !== 1 || m.map.offset.x !== 0 || m.map.repeat.y !== 1 || m.map.offset.y !== 0)) { const u = ge.attributes.uv.array, t = m.map; for (let i = 0; i < u.length; i += 2) { u[i] = u[i] * t.repeat.x + t.offset.x; u[i + 1] = u[i + 1] * t.repeat.y + t.offset.y; } } }
            if (o.geometry.index) ge.setIndex(o.geometry.index); ge.applyMatrix4(o.matrixWorld); if (!ge.attributes.normal) ge.computeVertexNormals(); else ge.normalizeNormals(); ge.computeBoundingBox(); ge.computeBoundingSphere(); tira.push(ge); partes.push({ g: ge, m }); }); if (partes.length) ATZ[n.name] = partes; });
          /* las texturas llevaban la descompresión de las coordenadas: ya está en la geometría */
          g.scene.traverse(o => { if (o.isMesh) ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap'].forEach(k => { const t = o.material[k]; if (t) { t.repeat.set(1, 1); t.offset.set(0, 0); t.updateMatrix(); } }); }); }); }); }
    /* atrezo('Chandelier_03') → copia (comparte geometría y material); pone(zona, nombre u objeto, x, y, z, giro, escala) */
    const atrezo = n => { const o = ATZ[n]; if (!o) { console.warn('HOLIDAY WORLD · falta el atrezo', n); return new T.Group(); } let c; if (o.length === 1) c = new T.Mesh(o[0].g, o[0].m); else { c = new T.Group(); o.forEach(p => c.add(new T.Mesh(p.g, p.m))); } c.name = n; return c; };
    /* muchas copias de una pieza: siembra(zona, 'fern_02_0', [[x, y, z, giro, escala], …]) */
    const siembra = (zona, n, lista) => { const o = ATZ[n]; if (!o) { console.warn('HOLIDAY WORLD · falta el atrezo', n); return; } if (lista.length) o.forEach(p => inst(zona, p.g, p.m, lista)); };
    const pone = (zona, n, x, y, z, ry, e, f) => { const o = typeof n === 'string' ? atrezo(n) : n; o.position.set(x, y, z); o.rotation.y = ry || 0; if (e !== undefined) { if (e.length) o.scale.set(e[0], e[1], e[2]); else o.scale.setScalar(e); } if (f) f(o); (zona && zona.g ? zona.g : zona || W).add(o); return o; };
    /* actor(zona, 'Skeleton_Minion', x, y, z, giro, escala, 'Idle', { tinte, fantasma, vel, fase }) → { g, toca(nombre, { una, fundido, vel }), mira(x, z), ... } */
    function actor(zona, tipo, x, y, z, ry, esc, anim, o) { o = o || {}; let fan = o.fantasma, opac = o.opac; if (/^Skeleton_/.test(tipo) && !fan) { fan = 0xbfe8ff; opac = opac || .42; } const tp = PERS[tipo] ? tipo : PERS[ALIAS[tipo]] ? ALIAS[tipo] : TIPOS.filter(n => PERS[n])[0], M0 = PERS[tp];
      const g = new T.Group(); if (!M0) { zona.g.add(g); const N = { g, mx: { update() {} }, zona, vis: true, r2: 0, toca() { return N; }, mira() {} }; return N; }
      const c = T.SkeletonUtils.clone(M0.gl.scene); c.scale.multiplyScalar(M0.k); c.position.y = M0.pie; g.add(c);
      c.traverse(m => { if (!m.isMesh) return; m.frustumCulled = false; if (fan) { m.material = o.fantasma ? new T.MeshBasicMaterial({ color: fan === true ? 0x8fd8ff : fan, transparent: true, opacity: opac || .2, blending: T.AdditiveBlending, depthWrite: false, fog: true }) : new T.MeshBasicMaterial({ color: 0x86c4ee, map: m.material.map, transparent: true, opacity: .62, fog: true }); tira.push(m.material); m.renderOrder = 3; }
        else if (o.tinte !== undefined && m.material.isMeshStandardMaterial) { const k = tp + o.tinte; if (!MATS[k]) { MATS[k] = m.material.clone(); MATS[k].color.set(o.tinte); tira.push(MATS[k]); } m.material = MATS[k]; } });
      g.position.set(x, y, z); g.rotation.y = ry || 0; g.scale.setScalar(esc || 1); zona.g.add(g); const CL = M0.clips;
      const mx = new T.AnimationMixer(c), A = { g, mx, zona, tipo: tp, k: M0.k, alto: M0.alto, act: null, nom: null, vel: o.vel || 1, ryObj: null, vis: true, r2: (o.alcance || 30) ** 2,
        toca(n, p) { p = p || {}; const c = CL[n] || CL[ALC[n]] || CL.Idle_A; if (!c) return A; if (A.nom === n && !p.otra) return A; const a = mx.clipAction(c); a.reset(); a.setLoop(p.una ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = !!p.una; a.timeScale = p.vel || A.vel; if (p.fase !== undefined) a.time = p.fase * c.duration; a.play(); if (A.act && A.act !== a) A.act.crossFadeTo(a, p.fundido === undefined ? .25 : p.fundido, false); A.act = a; A.nom = n; if (p.luego) { const fn = e => { if (e.action === a) { mx.removeEventListener('finished', fn); A.toca(p.luego, { fundido: .3 }); } }; mx.addEventListener('finished', fn); } return A; },
        mira(px, pz, dt, k) { const ob = Math.atan2(px - g.position.x, pz - g.position.z); let d = ob - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, (dt || 0) * (k || 3) + (dt ? 0 : 1)); } };
      A.toca(anim || 'Idle', { fase: o.fase === undefined ? rnd() : o.fase }); mx.update(0); zona.act.push(A); return A; }

    /* ---------- sin vía: el caldero se desliza libre sobre un resplandor morado ---------- */
    const AURA = new T.Mesh(new T.CircleGeometry(1.5, 40), new T.MeshBasicMaterial({ map: lienzo(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(200,120,255,1)'); g.addColorStop(.45, 'rgba(140,60,255,.55)'); g.addColorStop(1, 'rgba(90,30,200,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); }), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); AURA.rotation.x = -Math.PI / 2; AURA.position.set(-.27, -1.4, -.05); AURA.renderOrder = 2; C.add(AURA);
    /* ---------- portales: túnel de piedra con una puerta de dos hojas a cada lado; las hojas se abren al acercarte y se cierran al pasar ---------- */
    const PUERTAS = [];
    /* portal(s, { largo, tema: color de la luz que se cuela, marcoA / marcoB: color del marco a cada lado }) */
    const uPor = { value: 0 };
    /* la superficie del portal (como la de MEVILAND: luz que ondula y gira, de los colores de su fiesta); tapa el hueco del todo, así el salto de un sitio a otro no se ve */
    const matSup = (a, b) => new T.ShaderMaterial({ uniforms: { uT: uPor, uA: { value: new T.Color(a).convertSRGBToLinear() }, uB: { value: new T.Color(b).convertSRGBToLinear() } }, side: T.DoubleSide, fog: false, transparent: false,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform float uT; uniform vec3 uA, uB; varying vec2 vU; void main(){ float qx = (vU.x - .5) * 5., qy = (vU.y - .5) * 4.2 + 1.95; if (qy > 1.85) { float e = qx * qx / 6.0 + (qy - 1.85) * (qy - 1.85) / 3.42; if (e > 1.) discard; }\n vec2 p = (vU - .5) * 2.; p.x *= .62; float r = length(p), a = atan(p.y, p.x); float sw = sin(a * 3. + uT * 1.3 - r * 8.) * .5 + .5; float g = sin(r * 13. - uT * 2.4 + sw * 3.2) * .5 + .5; float n = sin(p.x * 9. + uT) * sin(p.y * 7. - uT * .8) * .5 + .5;\n vec3 c = mix(uA, uB, clamp(g * .7 + n * .3, 0., 1.)); c += uB * pow(1. - smoothstep(0., .8, r), 2.) * 1.1; c *= .75 + .25 * sin(r * 20. - uT * 3.); c = mix(c, vec3(1.), smoothstep(.06, 0., r) * .8); gl_FragColor = vec4(c, 1.); }' });
    function portal(s, o) { o = o || {}; return portalXY(R.en(s, 0, 0), R.rumbo(s), o); }
    /* portalXY(punto, rumbo, { largo, tema, marcoA / marcoB, hoja, sup: [color, color] | false }): rumbo = giro Y con −z hacia donde se va (como R.rumbo). Se crea en el centro del túnel una superficie de portal */
    function portalXY(p0, ry, o) { o = o || {}; const L2 = (o.largo || 12) / 2, g = new T.Group(); W.add(g); g.position.copy(p0); g.rotation.y = ry;
      const an = 2.35, al = 3.9, pz = [];   /* medio ancho y alto libres */
      /* paredes, bóveda y suelo (en el marco local: −z hacia delante) */
      pz.push([B(.8, al + 1, L2 * 2), 0x8a8494, o3 => o3.position.set(-an - .4, (al + 1) / 2 - .3, 0), { uv: 2.2 }], [B(.8, al + 1, L2 * 2), 0x8a8494, o3 => o3.position.set(an + .4, (al + 1) / 2 - .3, 0), { uv: 2.2 }], [B(an * 2 + 1.6, .8, L2 * 2), 0x6a6474, o3 => o3.position.set(0, al + .4, 0), { uv: 2.2 }], [B(an * 2 + 1.6, .3, L2 * 2), 0x5a5562, o3 => o3.position.set(0, -.15, 0), { uv: 2.2 }]);
      for (let k = -1; k <= 1; k++) pz.push([TO(an + .05, .22, 8, 18, Math.PI), 0x9a94a6, o3 => { o3.position.set(0, al - an + .3, k * L2 * .62); o3.scale.set(1, .75, 1); }]);
      g.add(new T.Mesh(une(pz), mat({ tex: 'muro' })));
      [-1, 1].forEach(lado => { const zf = lado * L2, col = lado < 0 ? (o.marcoB || 0x8a8494) : (o.marcoA || 0x8a8494), mp = [];   /* lado −1 = por donde sales */
        /* fachada: un muro ancho con el hueco, pilastras y arco apuntado */
        mp.push([B(13, 9, .9), col, o3 => o3.position.set(-an - 6.9, 4.2, zf), { uv: 2.6 }], [B(13, 9, .9), col, o3 => o3.position.set(an + 6.9, 4.2, zf), { uv: 2.6 }], [B(an * 2 + .8, 9 - al - .2, .9), col, o3 => o3.position.set(0, al + .2 + (9 - al - .2) / 2 - .3, zf), { uv: 2.6 }]);
        [-1, 1].forEach(sx => mp.push([CI(.34, .4, al + .2, 14), 0xb8b2c4, o3 => o3.position.set(sx * (an + .36), al / 2, zf + lado * .5)], [B(.95, .3, .95), 0xc8c2d4, o3 => o3.position.set(sx * (an + .36), al + .25, zf + lado * .5)], [B(1, .35, 1), 0xa8a2b4, o3 => o3.position.set(sx * (an + .36), .17, zf + lado * .5)]));
        mp.push([TO(an + .42, .3, 8, 20, Math.PI), 0xc8c2d4, o3 => { o3.position.set(0, al + .1, zf + lado * .5); o3.scale.set(1, .62, 1); }]);
        g.add(new T.Mesh(une(mp), mat({ tex: 'piedra' })));
        /* hojas */
        const hojas = [-1, 1].map(sx => { const piv = new T.Group(); piv.position.set(sx * an, 0, zf - lado * .1); const h = new T.Mesh(une([[B(an, al, .14), o.hoja || 0x7a4a2a, o3 => o3.position.set(-sx * an / 2, al / 2, 0), { uv: 1.6 }], [B(an - .3, .12, .2), 0x2a2630, o3 => o3.position.set(-sx * an / 2, al * .25, 0)], [B(an - .3, .12, .2), 0x2a2630, o3 => o3.position.set(-sx * an / 2, al * .75, 0)], [TO(.16, .035, 6, 14), 0xc9a050, o3 => o3.position.set(-sx * (an - .35), al * .48, lado * .1)]]), mat({ tex: 'tablas' })); piv.add(h); g.add(piv); return { piv, sx }; });
        PUERTAS.push({ hojas, lado, ab: 0, sono: false, p: g.localToWorld(V3(0, 2, zf)) }); });
      if (o.sup !== false) { const sp = new T.Mesh(new T.PlaneGeometry(an * 2 + .3, al + .3), matSup((o.sup || [])[0] || 0x6a4ad0, (o.sup || [])[1] || HALL.neutro)); sp.position.set(0, al / 2, 0); sp.renderOrder = 1; g.add(sp); tira.push(sp.material, sp.geometry); g.userData.sup = sp; }
      if (o.tema) { const c = new T.Color(o.tema); [-1, 1].forEach(l => { const p = g.localToWorld(V3(0, al + 1.6, l * (L2 + .9))); luzGlobal.push({ p, c, tam: 9 }); }); }
      return g; }
    const luzGlobal = [];

    /* ---------- terreno de un mundo: una malla que sigue la altura de la vía y se ondula al alejarse ---------- */
    /* terreno(zona, s0, s1, { ancho, paso, tex, rep, color(x, z, d) → nº, alto(x, z, d, yVia) → y }) */
    function terreno(zona, s0, s1, o) { s0 = R.sK(s0); s1 = R.sK(s1); const an = o.ancho || 60, paso = o.paso || 2; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let s = s0; s <= s1; s += 2) { const p = R.en(s, 0, 0); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); } x0 -= an; x1 += an; z0 -= an; z1 += an;
      const nx = Math.ceil((x1 - x0) / paso), nz = Math.ceil((z1 - z0) / paso), pos = new Float32Array((nx + 1) * (nz + 1) * 3), uv = new Float32Array((nx + 1) * (nz + 1) * 2), col = new Float32Array((nx + 1) * (nz + 1) * 3), ok = new Uint8Array((nx + 1) * (nz + 1)), c = new T.Color(), rep = o.rep || 4;
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * paso, z = z0 + j * paso, k = j * (nx + 1) + i, cq = R.cerca(x, z, s0, s1), d = cq[0]; let y = cq[1] - .04; if (o.alto) y = o.alto(x, z, d, cq[1], cq[2]); pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; uv[k * 2] = x / rep; uv[k * 2 + 1] = z / rep; ok[k] = d < an + paso && (o.abierto || (cq[2] > s0 + 1.1 && cq[2] < s1 - 1.1)) ? 1 : 0; c.set(o.color ? o.color(x, z, d, y) : 0xffffff).convertSRGBToLinear(); col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; }
      const idx = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1; if (ok[a] || ok[b] || ok[d] || ok[e]) idx.push(a, d, b, b, d, e); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = malla(zona, g, o.mat || { tex: o.tex || 'hierba', rough: o.rough === undefined ? .95 : o.rough }); m.frustumCulled = false; m.userData.alto = (x, z) => { const cq = R.cerca(x, z, s0, s1); return o.alto ? o.alto(x, z, cq[0], cq[1], cq[2]) : cq[1] - .04; }; m.userData.s0 = s0; m.userData.s1 = s1; return m; }
    const ruido = (x, z) => Math.sin(x * .11 + 1.3) * Math.cos(z * .09 + .4) * .6 + Math.sin(x * .27 + z * .19) * .25 + Math.sin(x * .05 - z * .07 + 2) * .5;

    /* ---------- reloj, eventos y animaciones ---------- */
    const EV = []; let iEv = 0;
    const evento = (t, f) => { EV.push([typeof t === 'number' ? t : R.tK(t), f]); };
    /* al pasar por el metro s (una vez por viaje; se rearma al volver atrás) */
    const PASO = []; const alPasar = (s, f, antes) => { PASO.push({ s: R.sK(s) - (antes || 0), f, ya: false }); };
    const mira = (a, c, d) => { if (MS) { MS.miraObj = a; MS.cabObj = c || 0; MS.tMira = d || 3; } };

    /* ---------- el caldero de reserva (hasta que carga el modelo, o si no carga) y Mevi ---------- */
    C.add(new T.HemisphereLight(0xcfd8ff, 0x3a2a20, .16)); const LC = new T.DirectionalLight(0xffe2b8, .22); LC.position.set(-.4, .9, .5); C.add(LC, LC.target);
    let POD = new T.Mesh(une([[LA([[0, -1.22], [.5, -1.2], [.86, -1.02], [1.02, -.72], [1, -.46], [.9, -.32], [.96, -.26], [.96, -.2], [.84, -.24], [.86, -.44], [.84, -.7], [.7, -.96], [.4, -1.1], [0, -1.12]], 32), 0x1c1c22, o => o.position.set(-OX, 0, -.1)],
      [TO(.93, .06, 10, 40), 0x2a2a32, o => { o.position.set(-OX, -.23, -.1); o.rotation.x = Math.PI / 2; }], [CI(.025, .025, 1.2, 8), 0x8a8a96, o => { o.position.set(-OX, -.42, -.62); o.rotation.z = Math.PI / 2; }], [B(1.3, .12, .5), 0x6a3a22, o => o.position.set(-OX, -.74, .18)], [B(1.3, .5, .1), 0x6a3a22, o => o.position.set(-OX, -.5, .42)]]), mat({ rough: .5, metal: .5 })); C.add(POD);
    const sienta = () => { if (!MV || fin) return; if (VEH && !MS) { const u = VEH.userData; try { if (ORMUNDOS.sientaMevi) MS = ORMUNDOS.sientaMevi(T, C, MV, { x: u.mevi.x - OX, esc: .7, asiento: u.mevi.y, z: u.mevi.z, barra: { y: u.agarreMevi.y, z: u.agarreMevi.z } }); } catch (e) { MS = null; }
        if (MS && !MS.ok) MS = null; if (!MS) { MV.piv.position.set(u.mevi.x - OX, u.mevi.y - .1, u.mevi.z); MV.piv.scale.set(.7, .7, .7); MV.piv.rotation.y = Math.PI; MV.gira(Math.PI); } }
      else if (!VEH && !MS) { try { if (ORMUNDOS.sientaMevi) MS = ORMUNDOS.sientaMevi(T, C, MV, { x: -.27 - OX, esc: .7, asiento: -.5, z: .16, barra: { y: -.42, z: -.5 } }); } catch (e) { MS = null; } if (MS && !MS.ok) MS = null; if (!MS) { MV.piv.position.set(-.27 - OX, -.9, .1); MV.piv.scale.set(.7, .7, .7); MV.piv.rotation.y = Math.PI; MV.gira(Math.PI); } } };
    if (CFG.vehiculo && typeof ORMUNDOS.vehiculo === 'function' && (ORMUNDOS.vehiculos || []).indexOf(CFG.vehiculo) >= 0) { try { Promise.resolve(ORMUNDOS.vehiculo(T, CFG.vehiculo, { raiz, R: op.R, envInt: .35 })).then(g => { if (!g || !g.isObject3D) return; if (fin) { g.userData.quita(); return; } C.remove(POD); POD.geometry.dispose(); POD = null; VEH = g; OX = g.userData.ojo.x; /* sin vía: fuera ruedas */ g.traverse(o => { if (/^rueda/.test(o.name)) o.visible = false; }); g.position.x = -OX; C.add(g); MS = null; sienta(); }).catch(e => console.warn('HOLIDAY WORLD · vehículo', e)); } catch (e) {} }
    if (op.mevi) op.mevi(C).then(m => { MV = m; if (fin) { m.quita(); return; } sienta(); }).catch(() => {});
    /* la poción del caldero: un resplandor verde que late */

    /* ---------- sonido propio: rodadura, viento y los efectos de cada mundo (grabaciones de la biblioteca común + síntesis) ---------- */
    function sonido() { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; let A; try { A = new AC(); } catch (e) { return null; }
      const lim = A.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = .004; lim.release.value = .2; const sal = A.createGain(); sal.gain.value = 0; sal.connect(lim); lim.connect(A.destination); sal.gain.setTargetAtTime(.5, A.currentTime, .6);
      const rb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), rd = rb.getChannelData(0); for (let i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1;
      const pan = (p, dst) => { const n = A.createStereoPanner ? A.createStereoPanner() : A.createGain(); if (n.pan) n.pan.value = cl(p || 0, -1, 1); n.connect(dst || sal); return n; };
      const lazo = (tipo, f, Q) => { const s = A.createBufferSource(); s.buffer = rb; s.loop = true; const fl = A.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = Q || .7; const g = A.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(sal); s.start(); return { g, fl }; };
      const rod = lazo('bandpass', 180, .8), vie = lazo('bandpass', 600, .5), amb = lazo('lowpass', 300, .4);
      const BUF = {}, pide = {}; const baja = n => { if (BUF[n] || pide[n]) return; pide[n] = 1; fetch(raiz + 'packs/comun/fx/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { BUF[n] = b; }).catch(() => {}); };
      ['cuervo-1', 'cuervo-2', 'puerta-madera', 'piedra-puerta', 'magia-acierto', 'pop', 'pop-grave', 'tesoro-arpa', 'moneda', 'gentio', 'ooh', 'chapuzon', 'pato-cuac', 'ambiente-pajaros', 'hueso-cruje', 'sorpresa', 'portal', 'burbuja', 'victoria', 'runa-enciende', 'oveja-1', 'cristal-1', 'grito-caida', 'trampa'].forEach(baja);
      const nota = (f, v, d, tipo, p, at, f2) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime; o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (at || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(pan(p)); o.start(t); o.stop(t + d + .05); };
      const soplo = (v, f0, f1, d, p, Q, tipo) => { const s = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime; s.buffer = rb; s.loop = true; fl.type = tipo || 'bandpass'; fl.Q.value = Q || 1; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.05, d * .3)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl); fl.connect(g); g.connect(pan(p)); s.start(t, Math.random()); s.stop(t + d + .05); };
      /* música de caja de cada mundo: un arpegio sencillo y propio que cambia de escala, timbre y compás */
      const MUS = { mansion: { e: [0, 3, 7, 8, 7, 3, 10, 7], b: 110, t: 'triangle', c: .42, v: .05 }, cementerio: { e: [0, 3, 6, 7, 10, 7, 6, 3], b: 98, t: 'sawtooth', c: .36, v: .028 }, puertas: { e: [0, 7, 12, 14, 12, 7, 5, 7], b: 130.8, t: 'sine', c: .5, v: .06 },
        navidad: { e: [0, 4, 7, 12, 16, 12, 7, 4, 5, 9, 12, 17, 12, 9, 7, 2], b: 392, t: 'sine', c: .24, v: .05, camp: 1 }, pascua: { e: [0, 4, 7, 9, 12, 9, 7, 4, 2, 5, 9, 12], b: 293.7, t: 'triangle', c: .2, v: .05 }, valentin: { e: [0, 4, 7, 11, 12, 11, 7, 4, 5, 9, 12, 16], b: 261.6, t: 'sine', c: .46, v: .055 },
        patricio: { e: [0, 2, 4, 7, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 2], b: 293.7, t: 'square', c: .15, v: .022 }, cosecha: { e: [0, 3, 5, 7, 10, 7, 5, 3, 0, 5, 7, 12], b: 196, t: 'triangle', c: .3, v: .05 }, fuegos: { e: [0, 4, 7, 12, 7, 4, 5, 9, 12, 17, 12, 9, 7, 11, 14, 19], b: 261.6, t: 'square', c: .17, v: .022 } };
      /* v48 · grabaciones del Buzón FX (packs/onride/holidayworld/musica/): caldero, risa de bruja, órgano, puerta mágica y fuegos; mientras no llegan, suena la síntesis */
      const GB = {}, GD = raiz + 'packs/onride/holidayworld/musica/'; ['amb-caldero', 'fx-risa', 'fx-organo', 'fx-portal', 'fx-cohete-1', 'fx-cohete-2', 'fx-cohete-3', 'fx-cohete-4']
        .forEach(n => fetch(GD + n + '.m4a').then(r => r.ok ? r.arrayBuffer() : null).then(b => b && new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { if (!b) return; GB[n] = b; if (n === 'amb-caldero' && A.state !== 'closed') { const s = A.createBufferSource(); s.buffer = b; s.loop = true; s.connect(cal); s.start(); } }).catch(() => {}));
      const cal = A.createGain(); cal.gain.value = 0; cal.connect(sal);
      const gr = (n, vol, p, vel) => { const b = GB[n]; if (!b || A.state !== 'running') return false; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = vel || 1; g.gain.value = vol; s.connect(g); g.connect(pan(p)); s.start(); return true; };
      let tOrg = -99, narraba = false, vozS = null; const VOZ = {}, gVoz = A.createGain(); gVoz.gain.value = 2.2; gVoz.connect(sal);
      const DVOZ = {}, pideVoz = (id, L) => { const kk = L + '/' + id; if (!VOZ[kk]) VOZ[kk] = fetch(raiz + VOZ_DIR + kk + '.m4a').then(r => r.ok ? r.arrayBuffer() : null).then(b => b && new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { if (b) DVOZ[kk] = b.duration; return b; }).catch(() => null); return VOZ[kk]; };
      let mus = null, iMus = 0, tMus = 0, conMusica = !window.ORMUSICA;   /* con la emisora de OnRide sonando, la caja de música propia calla */
      const X = { A, nota, soplo, set musica(v) { conMusica = v; },
        fx(n, p, v, vel) { const b = BUF[n]; if (!b) return; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = vel || 1; g.gain.value = v === undefined ? .5 : v; s.connect(g); g.connect(pan(p)); s.start(); },
        fin: window.ORMUNDOS && ORMUNDOS.finSonido ? ORMUNDOS.finSonido(A, sal, .5) : null,   /* v52.3 · en la estación final solo suena la música */
        precargaVoz(L) { FIESTAS.forEach(f => pideVoz(f.id, L)); },
        voz(id, L) { this.callaVoz(); const mia = {}; vozS = mia; pideVoz(id, L).then(b => { if (!b || vozS !== mia || A.state !== 'running') return; const s = A.createBufferSource(); s.buffer = b; s.connect(gVoz); s.start(A.currentTime + .7); mia.s = s; }); },
        durVoz(id, L) { return DVOZ[L + '/' + id] || 0; },
        callaVoz() { if (vozS && vozS.s) try { vozS.s.stop(); } catch (e) {} vozS = null; },
        zona(id) { if (id === 'dragon') id = 'fuegos'; /* el dragón sigue con la música de los fuegos */ if (mus !== MUS[id]) { if (mus) gr('fx-portal', .35, 0); mus = MUS[id] || null; iMus = 0; } },
        tic(dt, v, enPortal, narra) { const k = cl(v / 11, 0, 1), gc = !!GB['amb-caldero']; rod.g.gain.setTargetAtTime(.012 + .05 * k, A.currentTime, .1); if (narra !== narraba) { narraba = narra; try { if (window.ORMUSICA && ORMUSICA.agacha) ORMUSICA.agacha(narra ? .32 : 1); } catch (e) {} } cal.gain.setTargetAtTime(gc && enPortal ? .3 : 0, A.currentTime, enPortal ? .25 : .5);   /* el burbujeo del caldero, solo al pasar de un mundo a otro */ rod.fl.frequency.setTargetAtTime(140 + 260 * k, A.currentTime, .1); vie.g.gain.setTargetAtTime(k * k * .1, A.currentTime, .15); vie.fl.frequency.setTargetAtTime(400 + 900 * k, A.currentTime, .15); amb.g.gain.setTargetAtTime(enPortal ? .07 : .015, A.currentTime, .3);
          if (mus && conMusica && (tMus -= dt) <= 0) { tMus += mus.c; const n = mus.e[iMus % mus.e.length], f = mus.b * Math.pow(2, n / 12), ac = iMus % 4 === 0; nota(f, mus.v * (ac ? 1.25 : .8) * (enPortal ? .3 : 1), mus.c * 2.6, mus.t, Math.sin(iMus * .7) * .4, .008); if (ac) nota(mus.b / 2 * Math.pow(2, mus.e[(iMus >> 2) * 4 % mus.e.length] > 6 ? 5 / 12 : 0), mus.v * .9, mus.c * 4, 'sine', 0, .02); if (mus.camp && iMus % 8 === 4) nota(f * 2, mus.v * .6, 1.2, 'sine', .5, .004); iMus++; } },
        petardo(x, y, z) { const d = Math.hypot(x - posV.x, y - posV.y, z - posV.z), v = cl(26 / (d + 12), .04, .5); const dx = x - posV.x, dz = z - posV.z; const p = cl((dx * sd.x + dz * sd.z) / (d + 1), -1, 1); setTimeout(() => { if (!fin && A.state === 'running' && gr('fx-cohete-' + (1 + Math.floor(Math.random() * 4)), Math.min(.4, v * .9), p, .92 + Math.random() * .16)) return; if (!fin && A.state === 'running') { soplo(v, 1200, 160, .7, p, .6, 'bandpass'); nota(150, v * .6, .3, 'sine', p, .004, 105); soplo(v * .35, 5000, 1800, 1.1, p, 1.2); } }, Math.min(900, d * 2.9)); },
        crujido(p, v) { const w = v === undefined ? .5 : v; nota(70 + Math.random() * 40, .05 * w, .5, 'sawtooth', p, .05, 48 + Math.random() * 20); soplo(.04 * w, 220 + Math.random() * 200, 90, .45, p, 6); if (Math.random() < .5) nota(310 + Math.random() * 120, .012 * w, .22, 'square', p, .02, 190); },
        campanaD(f, v, p) { const g = v === undefined ? .5 : v; [[1, 1], [2.01, .5], [2.76, .35], [5.4, .18]].forEach(q => nota(f * q[0], .06 * g * q[1], 3.4 / Math.pow(q[0], .4), 'sine', p || 0, .005)); },
        golpe() { nota(60, .16, .5, 'sine', 0, .01, 38); soplo(.08, 400, 70, .5, 0, 1.2, 'lowpass'); setTimeout(() => { if (!fin) this.crujido(0, .4); }, 260); },
        silbido(p) { nota(700, .05, .9, 'sine', p, .05, 2400); },
        campana(f, v, p) { [1, 2.76, 5.4, 8.9].forEach((h, k) => nota(f * h, (v || .1) / (k + 1), 2.2 / (k + 1) + .4, 'sine', p, .003)); },
        organo(notas, v, p) { if (GB['fx-organo']) { if (A.currentTime - tOrg > 17.5 && gr('fx-organo', .2, p)) tOrg = A.currentTime; return; } notas.forEach(f => { nota(f, v, 2.6, 'sawtooth', p, .08); nota(f * 2, v * .5, 2.6, 'square', p, .08); }); },
        risa(p) { if (gr('fx-risa', .35, p, .95 + Math.random() * .1)) return; for (let k = 0; k < 6; k++) setTimeout(() => { if (!fin) nota(520 - k * 38 + Math.random() * 30, .05, .16, 'sawtooth', p, .01, 300 - k * 20); }, k * 130); },
        aullido(p) { nota(180, .07, 2.4, 'sine', p, .5, 420); soplo(.05, 500, 900, 2.4, p, 4); },
        latido() { nota(130, .16, .2, 'sine', 0, .01, 110); setTimeout(() => { if (!fin) nota(120, .12, .24, 'sine', 0, .01, 104); }, 260); },
        pausa(p) { try { p ? A.suspend() : A.resume(); } catch (e) {} }, para() { try { sal.gain.setTargetAtTime(0, A.currentTime, .15); setTimeout(() => { try { A.close(); } catch (e) {} }, 500); } catch (e) {} } };
      return X; }

    /* ---------- reloj del viaje (se maneja como un vídeo) ---------- */
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => acabado }, duration: { get: () => HM ? DURV : DUR }, zona: { get: () => zonaM }, readyState: { get: () => listo ? 4 : 1 }, currentTime: { get: () => HM ? (acabado ? DURV - .01 : FASE.est ? DURV - (FASE.m === 'fin' ? .1 : Math.max(.1, FASE.T - FASE.t)) : Math.min(tt, DURV - 17)) : tt,   /* v50.8 · en el último tramo «queda» es lo que falta para parar en la estación */ set: v => { if (HM) { if (v < 1) iniViaje(); return; } tt = cl(v, 0, DUR); acabado = false; reinicia(); } } });
    let zonaM = 'mansion';
    ctrl.play = () => { quiere = true; if (!listo) return Promise.resolve(); pausa = false; if (SN) SN.pausa(false); else { SN = sonido(); if (SN) SN.precargaVoz(PERG.L); if (SN && CTX.alSonar) CTX.alSonar.forEach(f => f(SN)); } return Promise.resolve(); }; ctrl.pause = () => { quiere = false; pausa = true; if (SN) SN.pausa(true); };
    function reinicia() { const tb = HM ? FASE.tb : tt; EV.sort((a, b) => a[0] - b[0]); iEv = EV.findIndex(e => e[0] > tb); if (iEv < 0) iEv = EV.length; const s = R.sDe(tb); PASO.forEach(p => { p.ya = p.s < s; }); PUERTAS.forEach(p => { p.sono = false; }); if (CTX.alReiniciar) CTX.alReiniciar.forEach(f => f(tb, s)); }

    const mt = new T.Matrix4(), mr = new T.Matrix4(), ryM = new T.Matrix4(), rzM = new T.Matrix4(), pos = V3(0, 0, 0), posV = V3(0, 0, 0), fw = V3(0, 0, 0), sd = V3(1, 0, 0), up = V3(0, 1, 0), v3 = V3(0, 0, 0), UPW = V3(0, 1, 0), bandas = V3(0, 0, 0), uB = V3(0, 0, 0);
    const est = { s: 0, v: 0, ban: 0, i: 0, alza: 0, giro: 0 }, cA = new T.Color(), cB = new T.Color(), negro = new T.Color(0); let vAnt = 0, zAct = null, sAnt = 0, tJunta = 0;
    function dondeRuta(t) { const s = R.sDe(t), f = cl(s / R.ds, 0, R.N - .001), i = Math.floor(f), j = (i + 1) % R.N, k = f - i; est.s = s; est.i = i; est.v = t <= CFG.espera || t >= R.tAc[R.N] ? 0 : mz(R.V[i], R.V[i + 1], k); est.ban = mz(R.ban[i], R.ban[j], k);
      pos.copy(R.P[i]).lerp(R.P[j], k); est.alza = R.alza(s); pos.y += est.alza; fw.copy(R.F[i]).lerp(R.F[j], k); fw.y *= .35; fw.normalize(); est.giro = R.giro(s) * RAD; fw.applyAxisAngle(UPW, -est.giro); sd.crossVectors(fw, UPW).normalize(); up.crossVectors(sd, fw).normalize(); mt.makeBasis(sd, up, v3.copy(fw).negate()); posV.copy(pos).addScaledVector(sd, OX); mt.setPosition(posV); }
    /* en el hall la posición es libre: (x, z) y rumbo h (radianes; fw = (cos h, 0, sin h)) */
    function dondeLibre() { est.s = -1e5; est.i = 0; est.v = FASE.v; est.ban = 0; est.alza = 0; est.giro = 0; pos.set(FASE.x, E + (FASE.y || 0), FASE.z); { const xr = op.R && op.R.xr && op.R.xr.isPresenting, pi = xr ? 0 : FASE.m === 'espera' ? .12 * ss(0, 1.5, FASE.t) : FASE.m === 'libre' && FASE.tipo === 'llega' ? .12 * ss(0, 3, FASE.t) : FASE.m === 'libre' && FASE.tipo === 'dragon' ? (FASE.p || 0) : 0, cp = Math.cos(pi); fw.set(Math.cos(FASE.h) * cp, Math.sin(pi), Math.sin(FASE.h) * cp); }   /* v52.7 · en pantalla plana el salón se mira algo hacia arriba para leer los rótulos de las puertas (en gafas manda la cabeza) */
 sd.crossVectors(fw, UPW).normalize(); up.crossVectors(sd, fw).normalize(); mt.makeBasis(sd, up, v3.copy(fw).negate()); posV.copy(pos).addScaledVector(sd, OX); mt.setPosition(posV); }
    function donde(t) { if (HM && FASE.m !== 'ruta') return dondeLibre(); return dondeRuta(HM ? FASE.tb : t); }
    /* cuánto se cierra la niebla en el portal más cercano (0 lejos, 1 en el centro) */
    const cierre = () => { let d = 1e9; for (let k = 0; k < PLANOS.length; k++) d = Math.min(d, Math.hypot(PLANOS[k].x - posV.x, PLANOS[k].z - posV.z)); return 1 - ss(HM && FASE.m === 'libre' && FASE.tipo === 'llega' ? 1.5 : 1.8, HM && FASE.m === 'libre' && FASE.tipo === 'llega' ? 4.5 : 6.5, d); };   /* v51.6 · al volver al hall la niebla negra se abre en ~1 s (antes 2,5: paredes y cúpula tardaban en aparecer) */

    /* ---------- el pergamino de cada fiesta: un pliego que se desenrolla delante del caldero (se ve igual en pantalla y en gafas) ---------- */
    const PERG = (() => { const idiP = ((/[?&]lang=(\w\w)/.exec(location.search) || [])[1] || document.documentElement.lang || idi).slice(0, 2).toLowerCase(), L = FIESTAS[0].txt[idiP] ? idiP : 'es';
      const cv = document.createElement('canvas'), tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4; tira.push(tex);
      const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = 999; m.visible = false; m.frustumCulled = false; C.add(m);
      let act = null, k = 0, an = 1, al = 1; const CEN = FIESTAS.map(f => R.sK(f.en) + PAR.a);   /* centro de cada parada; el pliego sale 5 m antes y se recoge al arrancar */
      const pinta = f => { const el = op.R && op.R.domElement, asp = el && el.height ? el.width / el.height : 1.7, vert = asp < .8 && !(op.R && op.R.xr && op.R.xr.isPresenting); cv.width = vert ? 720 : 960; cv.height = vert ? 960 : 640; an = vert ? .9 : 1.72; if (!vert && el && el.height && el.height < 520) an = Math.min(2.5, 1.72 * 1.5, 2 * 1.7 * Math.tan(Math.atan(Math.tan(35 * RAD) * asp)) * .8); al = an * cv.height / cv.width; if (vert) { const hf = Math.atan(Math.tan(35 * RAD) * asp); an = Math.min(an, 2 * 1.7 * Math.tan(hf) * .92); al = an * cv.height / cv.width; }
        const x = cv.getContext('2d'), Wc = cv.width, Hc = cv.height, r = semilla(977), mg = 34, rol = 58; x.clearRect(0, 0, Wc, Hc);
        /* el pliego, con el borde mordido */ x.save(); x.beginPath(); const pts = []; for (let i = 0; i <= 40; i++) pts.push([mg + (r() - .5) * 9, rol + (Hc - 2 * rol) * i / 40]); for (let i = 40; i >= 0; i--) pts.push([Wc - mg + (r() - .5) * 9, rol + (Hc - 2 * rol) * i / 40]); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 26; x.shadowOffsetY = 8; x.fillStyle = '#ecd9a6'; x.fill(); x.shadowColor = 'transparent'; x.clip();
        const g = x.createRadialGradient(Wc / 2, Hc / 2, Hc * .2, Wc / 2, Hc / 2, Wc * .62); g.addColorStop(0, '#f6e8bf'); g.addColorStop(.7, '#e8d09a'); g.addColorStop(1, '#b98f52'); x.fillStyle = g; x.fillRect(0, 0, Wc, Hc);
        for (let i = 0; i < 900; i++) { x.fillStyle = 'rgba(' + (r() < .5 ? '120,84,40' : '255,246,214') + ',' + (.03 + r() * .05) + ')'; const q = 1 + r() * 3; x.fillRect(r() * Wc, r() * Hc, q * (1 + r() * 5), q); }
        for (let i = 0; i < 5; i++) { const gx = r() * Wc, gy = r() * Hc, gr2 = 30 + r() * 80, gg = x.createRadialGradient(gx, gy, 0, gx, gy, gr2); gg.addColorStop(0, 'rgba(140,96,44,.13)'); gg.addColorStop(1, 'rgba(140,96,44,0)'); x.fillStyle = gg; x.fillRect(gx - gr2, gy - gr2, gr2 * 2, gr2 * 2); } x.restore();
        /* los dos rodillos */ [0, Hc - rol].forEach(y0 => { const gr3 = x.createLinearGradient(0, y0, 0, y0 + rol); gr3.addColorStop(0, '#8a6030'); gr3.addColorStop(.3, '#f0dcab'); gr3.addColorStop(.62, '#d2b27a'); gr3.addColorStop(1, '#6e4a22'); x.fillStyle = gr3; x.beginPath(); const a = 12, w = Wc - 2 * a, h = rol - 6, rr = h / 2, yy = y0 + 3; x.moveTo(a + rr, yy); x.arcTo(a + w, yy, a + w, yy + h, rr); x.arcTo(a + w, yy + h, a, yy + h, rr); x.arcTo(a, yy + h, a, yy, rr); x.arcTo(a, yy, a + w, yy, rr); x.fill(); x.fillStyle = '#5a3a18'; [a + 4, a + w - 16].forEach(px => { x.beginPath(); x.ellipse(px + 6, yy + rr, 9, rr - 3, 0, 0, TAU); x.fill(); }); });
        /* título, filete y texto */ const tinta = '#3a2412', cx = Wc / 2, ancho = Wc - 2 * mg - (vert ? 64 : 84); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#7a1f14';
        let ft = vert ? 62 : 70; const fam = 'Georgia, "Times New Roman", serif', tit = f.tit[L]; x.font = '700 ' + ft + 'px ' + fam; while (x.measureText(tit).width > ancho - 120 && ft > 30) { ft -= 2; x.font = '700 ' + ft + 'px ' + fam; }
        const yT = rol + (vert ? 104 : 96); x.fillText(tit, cx, yT); const wt = x.measureText(tit).width; x.font = '400 ' + Math.round(ft * .6) + 'px ' + fam; x.fillStyle = '#a8742a'; x.fillText('✦', cx - wt / 2 - 44, yT - ft * .12); x.fillText('✦', cx + wt / 2 + 44, yT - ft * .12);
        x.strokeStyle = '#a8742a'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - ancho * .36, yT + 26); x.lineTo(cx + ancho * .36, yT + 26); x.stroke(); x.beginPath(); x.arc(cx, yT + 26, 7, 0, TAU); x.fillStyle = '#a8742a'; x.fill();
        x.fillStyle = tinta; let fs = vert ? 54 : 48, lin = []; const y0 = yT + 60, hueco = Hc - rol - 34 - y0; for (; fs > 20; fs -= 1) { x.font = '400 ' + fs + 'px ' + fam; lin = []; let l = ''; f.txt[L].split(' ').forEach(p => { const t2 = l ? l + ' ' + p : p; if (x.measureText(t2).width > ancho && l) { lin.push(l); l = p; } else l = t2; }); if (l) lin.push(l); if (lin.length * fs * 1.36 <= hueco) break; }
        const il = fs * 1.36, yi = y0 + (hueco - lin.length * il) / 2 + fs; lin.forEach((l, i) => x.fillText(l, cx, yi + i * il)); tex.needsUpdate = true; };
      return { get activo() { return act; }, get k() { return k; }, L,
        abre(f) { if (act === f) return; act = f; pinta(f); if (SN) SN.voz(f.id, L); },
        cierra(ya) { act = null; if (ya) { k = 0; m.visible = false; } if (SN) SN.callaVoz(); },
        tic(dt, s) { let f = null; if (HM) f = FASE.m === 'libre' && FASE.tipo === 'lee' ? FASE.fi : null; else for (let i = 0; i < CEN.length; i++) if (s > CEN[i] - 5 && s < CEN[i] + PAR.m + 1.2) f = FIESTAS[i]; if (f !== act) { if (f) this.abre(f); else { act = null; if (HM && SN) SN.callaVoz(); } } k = cl(k + (act ? dt / .7 : -dt / .5), 0, 1); if (k <= 0) { m.visible = false; return; } m.visible = true; const e = ss(0, 1, k); m.scale.set(an * (.96 + .04 * e), al * Math.max(.02, e), 1); m.position.set(0, .2 + Math.sin(tReloj * 1.3) * .008, -1.7); m.rotation.z = Math.sin(tReloj * .9) * .006; m.material.opacity = cl(k * 3, 0, 1); } }; })();
    /* ---------- el hall: tramos, elección por mirada, destello del salto y cartel de cuenta atrás ---------- */
    const angd = a => Math.atan2(Math.sin(a), Math.cos(a)), gz = V3(0, 0, 0), gp = V3(0, 0, 0), gw = V3(0, 0, 0);
    const FL = { k: 0 }, flash = new T.Mesh(new T.SphereGeometry(1.25, 16, 12), new T.MeshBasicMaterial({ color: 0xffffff, side: T.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); flash.renderOrder = 998; flash.visible = false; flash.frustumCulled = false; C.add(flash); tira.push(flash.geometry, flash.material);
    function aRuta(sa, sb) { FASE.est = false; FASE.m = 'ruta'; FASE.tb = R.tDe(sa); FASE.sFin = sb; reinicia(); }
    function aLibre(tipo, x0, z0, x1, z1, v0, v1, h0, h1, th) { FASE.est = false; const d = Math.hypot(x1 - x0, z1 - z0); Object.assign(FASE, { m: 'libre', tipo, x0, z0, x1, z1, d, v0, v1, T: 2 * d / Math.max(.1, v0 + v1), t: 0, h0, h1, th: th || 2, x: x0, z: z0, h: h0, v: v0, y: 0 }); reinicia(); }
    /* v52.5 · ASCENSOR DE LEONARDO: el viaje empieza (y cada vuelta termina) bajando por un hueco del fondo del salón; luego el caldero avanza al centro */
    const ASC = { x: HALL.x + 11.5, z: HALL.z, alto: 9, T: 8 };
    function aBaja() { aLibre('baja', ASC.x, ASC.z, ASC.x, ASC.z, 0, 0, Math.PI, Math.PI, 1); FASE.T = ASC.T; FASE.y = ASC.alto; FASE.crujT = 0; }
    /* v53.22 · el vuelo del dragón: Z.dragon.ruta.pon(FASE, t) pone x, y, z, rumbo y cabeceo en cada instante */
    function aDragon() { const d = Z.dragon.ruta; if (!d) { llegada(4); return; } FASE.est = false; Object.assign(FASE, { m: 'libre', tipo: 'dragon', t: 0, T: d.T, x0: 0, z0: 0, x1: 0, z1: 0, d: 0, v0: 0, v1: 0, th: 1, h0: 0, h1: 0, x: 0, z: 0, y: 40, h: 0, p: 0, v: 0, u: 0, ciu: 0 }); flash.material.color.set(0xfff2d0); d.pon(FASE, 0); reinicia(); }
    function aEspera() { FASE.est = false; FASE.m = 'espera'; FASE.tipo = 'espera'; FASE.x = HALL.x; FASE.z = HALL.z; FASE.v = 0; FASE.t = 0; HUB.resta = HUB.demo ? 6 : HALL.espera; if (HUB.vistas.length >= MUNDOS.length - 1) HUB.resta = Math.min(HUB.resta, 5); HUB.vuelta = HUB.demo || HUB.vistas.length >= MUNDOS.length - 1 ? 0 : 18; HUB.resta += HUB.vuelta;   /* una vuelta lenta para ver las puertas, y luego la cuenta atrás */ HUB.dwell = 0; HUB.hover = -1; HUB.elegida = -1; HUB.confirma = false; reinicia(); }
    function iniViaje() { tt = 0; acabado = false; HUB.vistas = []; HUB.dentro = false; HUB.elegida = -1; FL.k = 0; if (op.estacion || /[?&]estacion=1/.test(location.search)) { aRuta(0, R.sK('cripta')); FASE.tb = 0; } else aBaja(); FASE.resto = null; reinicia(); }
    function finViaje() { tt = DURV; acabado = true; pausa = true; ctrl.dispatchEvent(new Event('ended')); }
    /* punto de la puerta p a «d» metros del centro del salón, camino del portal */
    const pT = (p, d) => ({ x: HALL.x + (p.x - HALL.x) * d / HALL.rp, z: HALL.z + (p.z - HALL.z) * d / HALL.rp });
    function elegir(k) { const p = HUB.puertas[k]; if (!p || HUB.vistas.indexOf(k) >= 0) return; HUB.elegida = k; HUB.vistas.push(k); flash.material.color.set(MUNDOS[k].tema); { const q = pT(p, 18); aLibre('camina', HALL.x, HALL.z, q.x, q.z, 3.6, .3, FASE.h, p.a, 2.6); } if (SN) { SN.fx('puerta-madera', 0, .4); SN.fx('portal', 0, .35); } }
    const azar = () => { const l = []; MUNDOS.forEach((m, k) => { if (HUB.vistas.indexOf(k) < 0) l.push(k); }); return l.length ? l[Math.floor(Math.random() * l.length)] : 0; };
    /* hacia dónde mira el viajero (cámara o cabeza), en el sistema de coordenadas del mundo */
    function mirada() { const c = op.R && op.R.xr && op.R.xr.isPresenting ? op.R.xr.getCamera() : op.cam; if (!c) return false; c.updateMatrixWorld(true); gz.set(0, 0, -1).transformDirection(c.matrixWorld); c.getWorldPosition(gp); return true; }
    function hover() { if (!mirada()) return -1; gw.copy(gz).transformDirection(mr); const az = Math.atan2(gw.z, gw.x); let b = -1; for (let k = 0; k < MUNDOS.length; k++) if (HUB.vistas.indexOf(k) < 0 && Math.abs(angd(az - HALL.ang(k))) < .2 && gw.y > -.5 && gw.y < .8) b = k; return b; }
    /* v50.8 · al visitar la última fiesta el caldero no vuelve al hall: llega a la ESTACIÓN (donde empezó el viaje: x = 0, z = 0, mirando a −z) para que el operador ayude a bajar a Mevi */
    function llegada(v0) { HUB.elegida = -1; if (HUB.vistas.length < MUNDOS.length) { aBaja(); return; } if (HUB.vistas.length >= MUNDOS.length) { aLibre('llega', 0, 10, 0, 0, 3.6, 0, -Math.PI / 2, -Math.PI / 2, 1); FASE.est = true; } else aLibre('llega', HUB.cripta.x, HUB.cripta.z, HALL.x, HALL.z, v0, 0, 0, 0, 1); }
    function avanzaHub(dv) { const f = FASE; f.resto = null;
      if (f.m === 'ruta') { f.tb += dv; const sN = R.sDe(f.tb); if (HUB.dentro) f.resto = (f.sFin - sN) / Math.max(.8, est.v || 2);
        if (sN >= f.sFin - .001) { if (!HUB.dentro) aLibre('llega', HUB.cripta.x, HUB.cripta.z, HALL.x, HALL.z, 3.6, 0, 0, 0, 1); else if (HUB.elegida >= 0 && MUNDOS[HUB.elegida] && MUNDOS[HUB.elegida].id === 'fuegos' && Z.dragon.ruta && !op.sinDragon) { HUB.dentro = false; aDragon(); } else { HUB.dentro = false; flash.material.color.set(HALL.neutro); llegada(4); } } }
      else if (f.m === 'libre' && f.tipo === 'dragon') { f.t += dv; Z.dragon.ruta.pon(f, f.t); if (f.t >= f.T) { flash.material.color.set(HALL.neutro); llegada(4); } }
      else if (f.m === 'libre' && f.tipo === 'baja') { f.t += dv; const u = ss(0, f.T, f.t); f.y = ASC.alto * (1 - u); f.h = Math.PI + Math.sin(f.t * .9) * .05 * (1 - u); f.v = ASC.alto / f.T * (u > 0 && u < 1 ? 1 : 0); if (SN && (f.crujT -= dv) <= 0 && f.t < f.T) { f.crujT = .55 + rnd() * .5; SN.crujido(0, .5 + .4 * Math.sin(u * 3.14)); }
        if (f.t >= f.T) { f.y = 0; if (SN) SN.golpe(); aLibre('llega', ASC.x, ASC.z, HALL.x, HALL.z, 2.6, 0, Math.PI, Math.PI, 3); } }
      else if (f.m === 'libre') { f.t += dv; const T2 = f.T, u0 = Math.min(f.t, T2), sg = f.v0 * u0 + (f.v1 - f.v0) * u0 * u0 / (2 * T2), u = f.d ? sg / f.d : 1; f.x = mz(f.x0, f.x1, u); f.z = mz(f.z0, f.z1, u); f.v = f.v0 + (f.v1 - f.v0) * u0 / T2; f.h = f.h0 + angd(f.h1 - f.h0) * ss(0, f.th, f.t);
        if (f.tipo === 'sale') f.resto = Math.max(0, T2 - f.t);
        if (f.t >= T2 && f.tipo === 'camina') { const p = HUB.puertas[HUB.elegida], fi = FIESTAS.filter(q => q.id === MUNDOS[HUB.elegida].id)[0], q = pT(p, 18), Ld = PERG.L, dv0 = SN && fi ? SN.durVoz(fi.id, Ld) : 0; aLibre('lee', q.x, q.z, q.x, q.z, 0, 0, p.a, p.a, 1); FASE.T = Math.min(40, Math.max(9, (dv0 || 12) + 1.6)); FASE.fi = fi; if (fi) PERG.abre(fi); }
        else if (f.t >= T2 && f.tipo === 'lee') { PERG.cierra(false); const p = HUB.puertas[HUB.elegida], a = pT(p, 18); aLibre('sale', a.x, a.z, p.x, p.z, .3, 5, p.a, p.a, 1); }
        else if (f.t >= T2) { if (f.tipo === 'sale') { HUB.dentro = true; const m = MUNDOS[HUB.elegida]; aRuta(R.sK(m.en), R.sK(m.fin) - .3); } else if (HUB.vistas.length >= MUNDOS.length) { f.m = 'fin'; f.t = 0; } else aEspera(); } }
      else if (f.m === 'espera') { f.t += dv; HUB.resta -= dv; if (HUB.resta > HALL.espera && !HUB.demo) f.h += dv * TAU / 18; const nv = HUB.demo ? -1 : hover(); if (nv >= 0 && nv === HUB.hover) HUB.dwell += dv; else { HUB.dwell = 0; HUB.hover = nv; }
        const pick = HUB.hover >= 0 && (HUB.dwell >= HALL.mira || HUB.confirma) ? HUB.hover : HUB.resta <= 0 ? azar() : -1; HUB.confirma = false; if (pick >= 0) elegir(pick); }
      else if (f.m === 'fin') { f.t += dv; if (f.t > (f.est ? .3 : 6)) finViaje(); } }
    function flashTic(dt) { const r = FASE.resto, kIn = r == null ? 0 : 1 - cl(r / .6, 0, 1); FL.k = Math.max(kIn, FL.k - dt * 1.4); flash.visible = FL.k > .01; flash.material.opacity = ss(0, 1, FL.k); }
    const TXH = { es: ['ELIGE UNA PUERTA', 'Mírala un momento o tócala', 'Sigue mirando…', 'El destino elige en'], en: ['CHOOSE A DOOR', 'Look at it for a moment, or tap it', 'Keep looking…', 'Fate chooses in'], ca: ['TRIA UNA PORTA', 'Mira-la un moment o toca-la', 'Continua mirant…', 'El destí tria en'] };
    const HUD = (() => { const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tira.push(tx); const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = 997; m.visible = false; m.frustumCulled = false; C.add(m); return { cv, tx, m }; };
      const A = mk(768, 256), B2 = mk(128, 128); A.m.scale.set(1.5, .5, 1); B2.m.scale.set(.2, .2, 1); let k1 = '', k2 = '';
      const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
      return { tic() { const on = HM && FASE.m === 'espera' && FASE.t > 1; A.m.visible = B2.m.visible = on; if (!on) { k1 = k2 = ''; return; } const L = PERG.L, T0 = TXH[L] || TXH.es, fi = HUB.hover >= 0 ? FIESTAS.filter(q => q.id === MUNDOS[HUB.hover].id)[0] : null, nom = fi ? fi.tit[L] : '', n = Math.ceil(Math.max(0, Math.min(HALL.espera, HUB.resta))), c1 = nom + '|' + n;
        if (c1 !== k1) { k1 = c1; const x = A.cv.getContext('2d'); x.clearRect(0, 0, 768, 256); x.fillStyle = 'rgba(18,10,32,.74)'; rr(x, 8, 8, 752, 240, 34); x.fill(); x.strokeStyle = '#d9b25a'; x.lineWidth = 5; x.stroke();
          x.strokeStyle = 'rgba(255,231,176,.25)'; x.lineWidth = 12; x.beginPath(); x.arc(108, 128, 62, 0, TAU); x.stroke(); x.strokeStyle = '#ffd36a'; x.lineCap = 'round'; x.beginPath(); x.arc(108, 128, 62, -Math.PI / 2, -Math.PI / 2 + TAU * cl(HUB.resta / HALL.espera, 0, 1)); x.stroke();
          x.fillStyle = '#ffe7b0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 60px Georgia, serif'; x.fillText(String(n), 108, 134); const fs = nom ? 64 : 54; x.font = '700 ' + fs + 'px Georgia, serif'; x.fillStyle = nom ? '#ffd36a' : '#ffe7b0'; x.fillText(nom || T0[0], 440, 100, 520); x.font = '400 32px Georgia, serif'; x.fillStyle = '#d9c9a0'; x.fillText(nom ? T0[2] : T0[1], 440, 168, 520); x.font = '400 24px Georgia, serif'; x.fillStyle = '#a89870'; x.fillText(T0[3] + ' ' + n + ' s', 440, 214, 520); A.tx.needsUpdate = true; }
        const dw = HUB.hover >= 0 ? Math.round(cl(HUB.dwell / HALL.mira, 0, 1) * 24) : -1, c2 = String(dw);
        if (c2 !== k2) { k2 = c2; const x = B2.cv.getContext('2d'); x.clearRect(0, 0, 128, 128); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 6; x.beginPath(); x.arc(64, 64, 40, 0, TAU); x.stroke(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(64, 64, 5, 0, TAU); x.fill(); if (dw > 0) { x.strokeStyle = '#ffd36a'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.arc(64, 64, 40, -Math.PI / 2, -Math.PI / 2 + TAU * dw / 24); x.stroke(); } B2.tx.needsUpdate = true; }
        A.m.position.set(0, -.62, -1.7); if (mirada()) { gw.copy(gp).addScaledVector(gz, 1.6); C.worldToLocal(gw); B2.m.position.copy(gw); } else B2.m.position.set(0, 0, -1.6); },
        quita() { } }; })();
    /* tocar una puerta (o Intro / Espacio) la confirma */
    let pdX = 0, pdY = 0, pdT = 0; const elPd = e => { pdX = e.clientX; pdY = e.clientY; pdT = performance.now(); }, elPu = e => { if (performance.now() - pdT < 350 && Math.hypot(e.clientX - pdX, e.clientY - pdY) < 10) HUB.confirma = true; }, elKd = e => { if (e.key === 'Enter' || e.key === ' ') HUB.confirma = true; };
    const elCv = op.R && op.R.domElement; if (HM) { if (elCv) { elCv.addEventListener('pointerdown', elPd); elCv.addEventListener('pointerup', elPu); } addEventListener('keydown', elKd); }
    const CTX = { GLX, HM, HALL, HUB, FASE, MUNDOS, PLANOS, portalXY, T, R, W, C, Z, U, CFG, KP, E, rnd, V3, mat, malla, inst, tx, lienzo, halo, luz, luzViva, chispa, esfera, fuego, PALETA, atrezo, siembra, ATZ, CLIPS, PORT, ZL, pone, actor, terreno, ruido, portal, evento, alPasar, mira, est, posV, sd, fw, cl, ss, mz, TAU, RAD, SALA, alSonar: [], alReiniciar: [], get SN() { return SN; }, get MS() { return MS; }, get tt() { return tt; }, uB, FIESTAS, PERG, tira };

    const M = { ctrl, dur: HM ? DURV : DUR, cfg: CFG, est, R, Z, CTX, HUB, FASE, get listo() { return listo; }, elige(k) { if (FASE.m === 'espera') elegir(k); },
      /* pruebas: irHall([vistas]) te deja parado en el centro del hall como si ya hubieras visitado esas fiestas; irLlega() te pone a la entrada del hall viniendo del túnel de la mansión */
      irHall(v) { HUB.vistas = v || []; HUB.dentro = false; FASE.h = 0; aEspera(); donde(tt); }, dragonListo() { return !!Z.dragon.ruta; }, irDragon(v) { HUB.vistas = v || [0, 1, 2, 3, 4]; HUB.dentro = false; HUB.elegida = MUNDOS.length - 1; aDragon(); donde(tt); }, irLlega(v) { HUB.vistas = v || []; HUB.dentro = false; llegada(3.6); donde(tt); },
      avanza(dt, Bm) { if (fin) return; if (!listo) return; tReloj += dt; const corre = !pausa && !acabado, dv = corre ? dt : 0; if (corre) { tt += dt; tVivo += dt; if (!HM && tt >= DUR) { tt = DUR; acabado = true; pausa = true; ctrl.dispatchEvent(new Event('ended')); } if (HM) avanzaHub(dv); }
        flashTic(dt); donde(tt); const s = est.s, t = tReloj; HUD.tic();
        ryM.makeRotationY(-yaw); rzM.makeRotationZ(0); mr.copy(mt).multiply(rzM).multiply(ryM); W.matrix.copy(mr).invert(); W.matrixWorldNeedsUpdate = true; C.rotation.y = yaw;
        uCie.uT.value = t; uTh.value = t; uTv.value = tVivo; cielo.position.copy(posV); if (op.R) uPx.value = (op.R.xr && op.R.xr.isPresenting ? 1900 : op.R.domElement.height) * .62;
        if (Bm) bandas.set(Bm[0] || 0, Bm[1] || 0, Bm[2] || 0); else { const p = Math.exp(-((tt * 1.6) % 1) * 4); bandas.set(p * .7, .35 + .3 * Math.sin(tt * 3.1), .3 + .3 * Math.sin(tt * 5.3 + 1)); } uB.lerp(bandas, Math.min(1, dt * 12 + (dt ? 0 : 1)));
        /* mundo actual, niebla, cielo y luces */
        const zl = HM && FASE.m === 'libre' && FASE.tipo === 'dragon' ? ZLD : HM && FASE.m !== 'ruta' ? (FASE.est ? ZL[0] : ZLH) : zonaDe(s), za = zl.z, a = za.amb, ci = cierre(); if (za !== zAct) { zAct = za; if (SN) SN.zona(za.id); } zonaM = za.id === 'dragon' ? 'fuegos' : za.id === 'cementerio' ? 'mansion' : za.id === 'puertas' ? (HM && FASE.m === 'libre' && (FASE.tipo === 'sale' || FASE.tipo === 'camina' || FASE.tipo === 'lee') ? 'tunel' : 'hall') : za.id;
        ZL.forEach(q => { q.z._v = false; }); Z.dragon._v = false; if (HM && FASE.m !== 'ruta') { if (FASE.est) ZL[0].z._v = true; else if (FASE.tipo === 'dragon') Z.dragon._v = true; else Z.puertas._v = true; } else { ZL.forEach(q => { if (s > q.s0 - 15 && s < q.s1 + 24) q.z._v = true; }); if (s > R.L - 26) ZL[0].z._v = true; } Object.keys(Z).forEach(k => { const z = Z[k]; if (z.vis !== z._v) { z.vis = z._v; z.g.visible = z._v; if (!z._v && z.oculta) z.oculta(); } });
        const k = 1 - ci; cA.set(a.nb[0]).lerp(negro, ci * .92); S.fog.color.copy(cA).convertSRGBToLinear(); S.fog.near = mz(1.5, a.nb[1], k); S.fog.far = mz(9, a.nb[2], k); uNb.value.set(S.fog.near, S.fog.far, 0);
        uCie.uTop.value.set(a.cielo[0]).convertSRGBToLinear(); uCie.uHor.value.set(a.cielo[1]).convertSRGBToLinear(); uCie.uEst.value = a.es * k; uCie.uLun.value = a.lu * k; uCie.uOsc.value = k * k;
        HEMI.color.set(a.he[0]); HEMI.groundColor.set(a.he[1]); HEMI.intensity = a.he[2] * mz(.25, 1, k); SOL.color.set(a.so[0]); SOL.intensity = a.so[1] * k; SOL.position.copy(posV).add(v3.set(a.so[2], a.so[3], a.so[4]).multiplyScalar(40)); SOL.target.position.copy(posV); SOL.target.updateMatrixWorld();
        FAROL.color.set(a.far[0]); FAROL.intensity = a.far[1] * (.9 + .1 * Math.sin(t * 9) * Math.sin(t * 5.3)) + ci * .5; AURA.material.opacity = .55 + .2 * Math.sin(t * 3.3) + uB.x * .25; AURA.scale.setScalar(1 + .06 * Math.sin(t * 5.1) + cl(est.v / 12, 0, .4));
        /* las luces de punto saltan a los focos más cercanos (por delante cuentan más) */
        { const cand = []; Object.keys(Z).forEach(kz => { const z = Z[kz]; if (!z.vis) return; for (let i = 0; i < z.luces.length; i++) { const l = z.luces[i]; if (!l.on) continue; const dx = l.p.x - posV.x, dz = l.p.z - posV.z, dd = dx * dx + dz * dz + (dx * fw.x + dz * fw.z < 0 ? 180 : 0); if (dd < 2200) cand.push([dd, l]); } }); cand.sort((p, q2) => p[0] - q2[0]);
          for (let i = 0; i < NPL; i++) { const l = cand[i], pl = PL[i]; if (!l) { pl.intensity = 0; continue; } const L0 = l[1]; pl.position.copy(L0.p); pl.color.copy(L0.c); pl.distance = L0.a; pl.intensity = L0.f * (L0.pp ? .82 + .18 * Math.sin(t * (9 + L0.pp)) * Math.sin(t * 4.1 + L0.pp) : 1) * (1 - ss(1500, 2200, l[0])) * k; } }
        /* eventos por tiempo y por metro */
        const enRuta = !HM || FASE.m === 'ruta', tEv = HM ? FASE.tb : tt;
        while (corre && enRuta && iEv < EV.length && tEv >= EV[iEv][0]) { try { EV[iEv][1](); } catch (e) { console.warn(e); } iEv++; }
        if (corre && enRuta) for (let i = 0; i < PASO.length; i++) { const p = PASO[i]; if (!p.ya && s >= p.s) { p.ya = true; try { p.f(); } catch (e) { console.warn(e); } } }
        /* puertas de los portales */
        for (let i = 0; i < PUERTAS.length; i++) { const p = PUERTAS[i], d = Math.hypot(p.p.x - posV.x, p.p.z - posV.z), ob = d < 14 ? 1 : 0; if (!ob && p.ab === 0) p.sono = false; if (d > 60 && p.ab === ob) continue; p.ab += cl(ob - p.ab, -dt * .8, dt * .55); if (dt === 0) p.ab = ob; const an = ss(0, 1, p.ab) * 1.75; p.hojas.forEach(h => { h.piv.rotation.y = -h.sx * an * p.lado; });
          if (corre && ob && !p.sono && d < 13) { p.sono = true; if (SN) SN.fx(p.lado > 0 ? 'puerta-madera' : 'piedra-puerta', 0, .35); } }
        uPor.value = tReloj;
        nLV = 0; for (let i = 0; i < luzGlobal.length; i++) { const l = luzGlobal[i]; if ((l.p.x - posV.x) ** 2 + (l.p.z - posV.z) ** 2 < 3600) luzViva(l.p.x, l.p.y, l.p.z, l.tam, l.c.r, l.c.g, l.c.b); }
        /* vida de los mundos visibles */
        Object.keys(Z).forEach(kz => { const z = Z[kz]; if (!z.vis) return; for (let i = 0; i < z.ani.length; i++) { try { z.ani[i](t, dv, s, corre); } catch (e) { if (!z._err) { z._err = 1; console.error('HOLIDAY WORLD · ' + kz, e); } } }
          for (let i = 0; i < z.act.length; i++) { const A = z.act[i], dx = A.g.position.x - posV.x, dz = A.g.position.z - posV.z, v = dx * dx + dz * dz < A.r2; if (v !== A.vis) { A.vis = v; A.g.visible = v; } if (v && (dv > 0 || dt === 0)) A.mx.update(dv); } });
        LVg.setDrawRange(0, nLV); LVg.attributes.position.needsUpdate = true; LVg.attributes.aT.needsUpdate = true; LVg.attributes.aCo.needsUpdate = true;
        /* el caldero, Mevi y el sonido */
        const ac = dt > 0 ? cl((est.v - vAnt) / dt, -12, 12) : 0; vAnt = est.v;
        if (VEH) { const u = VEH.userData; u.avanza(dv, est.v); if (u.mat) u.mat.emissiveIntensity = 1 + uB.x * .6; }
        if (MS) { MS.bote = 0; MS.inclina = cl(-ac * .05, -.4, .45); } if (MV) { MV.avanza(dt); if (MS) MS.posa(dt); }
        PERG.tic(dt === 0 ? 1 : dv || 0, s); if (SN) { if (SN.fin) SN.fin(acabado); SN.tic(dv, corre ? est.v : 0, ci > .5, !!PERG.activo); } sAnt = s; },
      recentra(a) { yaw = a; },
      quita() { fin = true; if (elCv) { elCv.removeEventListener('pointerdown', elPd); elCv.removeEventListener('pointerup', elPu); } removeEventListener('keydown', elKd); if (MV) MV.quita(); if (SN) SN.para(); SN = null; if (VEH) try { VEH.userData.quita(); } catch (e) {}
        S.remove(W, C); S.background = fondoAntes || null; S.fog = nieblaAntes || null; const ya = new Set(); [W, C].forEach(G0 => G0.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !ya.has(o.geometry)) { ya.add(o.geometry); o.geometry.dispose(); } if (o.material) [].concat(o.material).forEach(m => { if (!ya.has(m)) { ya.add(m); if (m.map) m.map.dispose(); if (m.normalMap) m.normalMap.dispose(); if (m.emissiveMap) m.emissiveMap.dispose(); m.dispose(); } }); })); tira.forEach(x => { try { x.dispose(); } catch (e) {} }); } };

    /* ---------- carga: modelos y escenas; mientras llegan no se enseña el mundo ni corre el reloj ---------- */
    cargaTodo().then(() => { if (fin) return; const ES2 = ORMUNDOS.holidayworld.escenas; ['base', 'mansion', 'cementerio', 'puertas', 'ascensor', 'navidad', 'pascua', 'valentin', 'patricio', 'cosecha', 'fuegos'].forEach(n => { if (op.solo && n !== 'base' && op.solo.indexOf(n) < 0) return; try { if (ES2[n]) ES2[n](CTX); } catch (e) { console.error('HOLIDAY WORLD · escena ' + n, e); } }); try { if (ES2.fin) ES2.fin(CTX); } catch (e) { console.error('HOLIDAY WORLD · fin', e); }
      CTX.alReiniciar.push(() => PERG.cierra(true)); Object.keys(Z).forEach(k => cierraHalos(Z[k])); W.visible = true; C.visible = true; listo = true; if (HM) iniViaje(); else reinicia(); if (quiere) ctrl.play(); M.avanza(0, null); ctrl.dispatchEvent(new Event('canplay')); ctrl.dispatchEvent(new Event('durationchange'));
      /* GLB de Blender (dragón y ciudades): se cargan tras empezar; el dragón no se necesita hasta el final del viaje */
      cargaExtra().catch(e => { console.warn('HOLIDAY WORLD · GLB', e); }).then(() => { if (fin) return; try { if (ES2.dragon && (!op.solo || op.solo.indexOf('dragon') >= 0)) ES2.dragon(CTX); } catch (e) { console.error('HOLIDAY WORLD · escena dragon', e); } if (Z.dragon) cierraHalos(Z.dragon); }); }).catch(e => { console.error('HOLIDAY WORLD · carga', e); });
    return M; }

  /* se cuelga de ORMUNDOS; ocupa en el menú el sitio del antiguo viaje del desierto, que desaparece */
  const montaAntes = ORMUNDOS.monta, dur0 = (() => { try { return recorrido(THREE).dur; } catch (e) { return 0; } });
  ORMUNDOS.monta = (id, S, op) => id === ID ? monta(S, op) : montaAntes(id, S, op);
  const idi = ((/[?&]lang=(\w\w)/.exec(location.search) || [])[1] || document.documentElement.lang || navigator.language || 'es').slice(0, 2).toLowerCase(), ficha = { id: ID, titulo: 'HOLIDAY WORLD', sub: idi === 'en' ? 'THE HOLIDAY MANSION' : idi === 'ca' ? 'LA MANSIÓ DE LES FESTES' : 'LA MANSIÓN DE LAS FIESTAS', poster: poster() }, k1 = ORMUNDOS.lista.findIndex(m => m.id === ID);
  if (k1 >= 0) ORMUNDOS.lista[k1] = ficha; else ORMUNDOS.lista.push(ficha);
  ORMUNDOS.holidayworld = { monta, CFG, RUTA, KP, VEL, ZONAS, GIRO, ALZA, AMB, recorrido, utiles, get dur() { return dur0(); }, escenas: null };
})();
