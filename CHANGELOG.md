# MSGAME · historial de cambios

Versiones anteriores a la actual (la actual está en el README).

## Cambios de la v35.2
- **Modo DEMO automático y con todos los juegos:** el DEMO SHOW ya no tiene una lista fija. Sale del catálogo de la estantería, con cada juego y cada escena o modalidad (PALOTERAPIA y PUNTERÍA por escenas, CITY RUNNER y DUSTY RUN, ENCESTA en BALLHOP, BASKET y CALLE, TV SHOW, TRACA, LA PARED, BURBUJAS…). Un juego nuevo con su carátula entra solo en la demo. LA FORTUNA no sale nunca, porque repartiría premios.
- **Juegos de la demo:** en AJUSTES → Modo demo hay una casilla por juego o modalidad, todas marcadas de serie. Se puede desmarcar lo que no se quiera ver; los juegos nuevos entran marcados. MARCAR TODOS y RESTABLECER las vuelven a marcar todas.
- **Se pone sola:** viene activada y empieza a los 6 minutos sin que nadie toque nada en la sala (se puede cambiar: de 30 segundos a 10 minutos). Cada demo baraja el orden y evita dos seguidos del mismo juego.
- **Se corta con cualquier cosa:** una tecla (también Escape), un toque, el ratón, un móvil enlazado o un mando de juego. Si alguien sale del juego, la demo se acaba en vez de pasar al siguiente.

## Cambios de la v35.1
- **TV SHOW · EL GRAN SHOW ya se juega** (THE BIG SHOW · EL GRAN SHOW): el concurso por bloques del plató de Mevi, unos 6 minutos.
  - **Bloque 1 · LA CADENA:** Mevi da un tema (cosas de una feria, animales de la granja, instrumentos, la playa…) y cada concursante dice cosas de ese tema contra el reloj (50 s en FÁCIL, 40 en MEDIO, 30 en DIFÍCIL). Cada respuesta válida vale 10 más que la anterior (10, 20, 30…); repetir una ya dicha devuelve la cadena a 10. Vale el singular y el plural. Se escribe en el móvil o con el teclado; en FÁCIL se elige entre tres palabras. Doce temas por idioma (`packs/gran/cadena.js`).
  - **Bloque 2 · LA PRUEBA:** 30 segundos de otro juego de MSGAME dentro del concurso, uno detrás de otro: BURBUJAS o LA PARED, al azar en cada partida. El móvil pasa a ser el mando de ese juego mientras dura la prueba. Lo que se gana se suma (hasta 300 puntos).
  - **Bloque 3 · LA SUBASTA DE MEVI:** quien va primero elige una de tres cajas, cada una con una pista en verso. Dentro hay un buen premio (150), el premio estrella (400) o el patito de PATOPESCA (0). Antes de abrir, Mevi ofrece puntos por plantarse o la opción de cambiar de caja. El segundo y el tercero eligen después entre las que quedan.
  - **Modo presentador:** en LA CADENA se contesta de viva voz y quien presenta marca VALE, REPETIDA o NO VALE, desde la pantalla o desde su móvil (y no concursa).
  - Podio con los puntos de cada bloque y créditos.
- **La sala:** el juego que va dentro de un concurso también sale en las paredes de la sala inmersiva.

## Cambios de la v35.0
- **TV SHOW · LETRA A LETRA, ronda previa de VERDAD o MENTIRA:** antes del camino de estrellas, cada concursante contesta por turnos seis frases de VERDAD o MENTIRA (5 segundos cada una) y cada acierto suma 5 segundos a su reloj. Con la ronda puesta, el reloj de partida es 30 s más corto (120 en FÁCIL, 90 en MEDIO y 60 en DIFÍCIL), así que acertarlas todas deja el tiempo de siempre. Se contesta en el móvil, tocando la pantalla, con las teclas 1 y 2 o con las flechas del mando. Viene puesta; se quita en EXTRAS.
- **Modo presentador:** el concursante contesta de viva voz y quien presenta marca BIEN, MAL o SALTO (y el comodín de Mevi). Puede presentar la pantalla (tres botones grandes, también con las teclas 1, 2 y 3 o el mando de la tele) o el móvil de un jugador, que deja de concursar: su móvil ve la definición y la respuesta, y en la ronda previa marca lo que dice cada concursante. Los móviles de los concursantes enseñan «Contesta en voz alta». Quien presenta no sale en el podio.
- Las dos opciones están en el apartado EXTRAS del menú de LETRA A LETRA y valen para el modo por turnos.
- Arreglo: si la sala reenvía la lista de jugadores a mitad de partida, el turno sigue con el mismo jugador.

## Cambios de la v34.9
- **TV SHOW · LETRA A LETRA ya se juega** (LETTER BY LETTER · LLETRA A LLETRA): un camino de estrellas, cada una con su letra, sube hasta el castillo de Mevi. Cada letra trae una definición («Empieza por…» o «Contiene la…»): si aciertas, la estrella se enciende en tu color; si fallas, se apaga; con SALTO, la letra vuelve al final de la cola. 100 puntos por estrella y 500 más por llegar al castillo sin fallos. Rondas de 8, 12 o 16 letras.
- **Dos modos:** por turnos (cada jugador con su reloj, que solo corre mientras piensa: 150 s en FÁCIL, 120 en MEDIO y 90 en DIFÍCIL; cada uno con sus propias definiciones) o todos a la vez (la misma definición para todos, 20 segundos, y la estrella es del primero que acierta).
- **Cómo se contesta:** en el móvil, con la definición y un teclado de letras (Ñ en español, Ç en catalán); con el teclado del ordenador o el de la pantalla. En FÁCIL se elige entre tres palabras (también con las flechas del mando o las teclas 1, 2 y 3). Comodín de Mevi, una vez por partida: enseña la segunda letra.
- **Definiciones de fábrica** en español, inglés y catalán: tres por letra (`packs/letra/definiciones.js`).

## Cambios de la v34.8
- **TV SHOW · LA CLAVE ya se juega** (THE KEY WORD · LA CLAU): la puerta del castillo de Mevi tiene un candado de letras y la palabra es la contraseña. Se sabe cuántas letras tiene y la primera; tras cada intento, llave de oro (letra en su sitio), llave de plata (está, en otro sitio) o nada. FÁCIL: 4 letras y 6 intentos; MEDIO: 5 y 5; DIFÍCIL: 6 y 5. De 500 puntos al primer intento a 100, y hasta 100 más por rapidez. A mitad de tiempo, Mevi regala una letra a quien va por detrás.
- **Todos a la vez y en privado:** cada móvil tiene su tablero y un teclado de letras (con Ñ en español y Ç en catalán); la pantalla grande solo enseña cuántas llaves de oro lleva cada uno. Quien juega sin móvil escribe con el teclado del ordenador, tocando el teclado de la pantalla o moviéndose por él con las flechas del mando; si son varios, se turnan y cada uno tiene su propia palabra.
- **Palabras y diccionario:** listas de fábrica en español, inglés y catalán, y diccionario por idioma para que el intento sea una palabra de verdad (`packs/clave/`).
- Se entra desde el menú de concursos de TV SHOW; desde LA CLAVE se vuelve con el botón TV SHOW.

## Cambios de la v34.7
- **Catalán e inglés sin traductor automático:** en los tres idiomas propios de la app (español, inglés y catalán) ya no se usa nunca la traducción automática. Hasta ahora, lo que no tenía traducción propia pasaba por el traductor, que metía errores y además volvía a traducir textos que ya estaban en catalán (por eso el LED salía mal escrito). El traductor automático queda solo para el resto de idiomas.
- **Traducciones propias que faltaban:** las descripciones de PUNTERÍA · Osaka, WONDERWALK, KRAZYGOLF, EK CHUAH y DIANA, los premios reales de feria, «Avisar de un fallo», «Instalar» y otros avisos tienen ya su texto en inglés y en catalán.

## Cambios de la v34.6
- **Mevi tiene 16 gestos nuevos:** asiente, tímida, aburrida, aplaude, emoción, contenta, ríe, mira alrededor, triste, niega, duda, baila, sorpresa, habla (dos distintos) y se balancea. Son animaciones de Mixamo revisadas una a una sobre su cuerpo: solo han entrado las que no le meten las manos en la cabeza ni en el tronco (se han descartado once, entre ellas Arm Stretching, Cheering, Hip Hop Dancing y Blow A Kiss). Van dentro de `packs/comun/mevi/mevi.glb` (23 animaciones en total).
- **TV SHOW · Mevi ya no repite siempre lo mismo:** cada fase tiene su bolsa de gestos (espera, explicar, pregunta, anuncio, acierto y fallo) y no sale dos veces el mismo hasta agotarla; entre gesto y gesto vuelve al reposo.
- **Sala · Mevi varía mientras espera:** cada postura de la sala rota ahora entre cuatro gestos distintos.
- **Juego nuevo · BURBUJAS** (sección «Juegos», junto a LA PARED): revienta burbujas con el cuerpo delante de la cámara, con el móvil, con el dedo en la pantalla o con el mando. Burbujas normales (10 puntos), doradas y rápidas (50), globos con confeti (20) y la gigante que regala Mevi (100, con lluvia de burbujas); lluvia al ritmo de la música y aviso de los últimos segundos. 1–4 jugadores a la vez, tres niveles, modo fácil (basta pasar por encima), modo libre para showroom y logo propio en las burbujas. Dirección directa `/burbujas/` y `?juego=burbujas`. Está en beta para revisión de Josep.

## Cambios de la v34.5
- **TV SHOW · los tres concursos que vienen:** el menú anuncia ahora LETRA A LETRA (una definición por letra: acierta o salta, contra el reloj), LA CLAVE (deducir la palabra oculta con pistas de letras) y EL GRAN SHOW (respuestas en cadena, una prueba de habilidad y la subasta de Mevi), elegidos por Josep. Sustituyen a los tres provisionales de la v34.4.

## Cambios de la v34.4
- **VERDAD O MENTIRA pasa a llamarse TV SHOW:** el cartucho, la carátula, el rótulo, los menús, los récords y el mando del móvil. Rótulo nuevo de aire de tele musical de los 80: «TV» en bloque con estampados y «show» pintado a rotulador encima (`juegos/verdad/titulo.webp`), y carátula nueva con él (`juegos/verdad.webp`).
- **TV SHOW · menú de concursos:** dentro del juego se elige concurso. VERDAD o MENTIRA es el que se juega y su nombre sale en el idioma de la interfaz (TRUE or FALSE, VERITAT o MENTIDA); otros tres aparecen anunciados como PRONTO, con su descripción al tocarlos.
- **Dirección directa nueva:** `/tvshow/` y `?juego=tvshow`; `/verdad/` y `?juego=verdad` siguen funcionando.

## Cambios de la v34.3
- **VERDAD O MENTIRA en catalán, sin voz:** las preguntas grabadas en catalán se pronunciaban mal, así que en catalán el concurso ya no las lee (ni con la voz grabada ni con la del navegador) hasta regrabarlas y repasarlas una a una. En español e inglés sigue igual.

## Cambios de la v34.2
- **WONDERWALK · pantalla de la lista:** Mevi sale ahora en 3D de cuerpo entero (antes era el busto 2D cortado), saluda y dice la frase con su voz grabada en catalán, castellano e inglés, moviendo la boca mientras habla. Se calla al pulsar para empezar el paseo.
- **WONDERWALK · texto del nivel Difícil en castellano:** «Apréndetela» pasa a «Toma buena nota: por el camino no la verás.».
- **Panel LCD:** al cambiar de idioma con un mensaje a medias, el panel lo vuelve a escribir en el idioma nuevo; ya no mezcla idiomas («PRUEBA TAMBIÉ…» en catalán).

## Cambios de la v34.1
- **Vista previa al compartir:** msgame.mediaservi.com tiene por fin imagen al pegar el enlace en LinkedIn, WhatsApp y otras redes (`juegos/msgame_og.jpg`, 1200×630: la sala con Mevi delante de la consola). Antes apuntaba al icono con una ruta relativa, que las redes no leen.

## Cambios de la v34.0
- **WONDERWALK · la varita en la mano:** cuando la hechicera le da la varita y Mevi la alza, la mano ya no salta entre la varita recta y la varita inclinada a 45°. Mevi la alza un poco más separada de la cabeza, el gesto ya no se suelta de un fotograma a otro y el giro de la varita se suaviza. El agarre de los dedos no cambia.

## Cambios de la v33.9
- **Voces de Mevi en catalán:** regrabadas las 2 últimas frases de la sala (PUNTERÍA HAUNTED y el saludo «Cucut! Soc la Mevi»). Repaso completo: todas las voces de la sala en catalán dadas por buenas.

## Cambios de la v33.8
- **Voces de Mevi en catalán:** 9 frases más de la sala regrabadas con la pronunciación corregida.
- **Fuera en catalán:** el chiste del cero y el ocho y el comentario «Saps què? Avui em sento amb sort».
- **Saludo en catalán:** el bocadillo dice ahora «Cucut! Soc la Mevi.».

## Cambios de la v33.7
- **Voces de Mevi en catalán:** 22 frases de la sala regrabadas con la pronunciación corregida.
- **MEVILAND en catalán:** Mevi ya dice bien «Benvinguts» y «benvinguda» en el saludo, en la porta sorpresa y en el pergamino.
- **Fuera en catalán:** los chistes del pez y de la escoba y el comentario de la estantería y las recetas de la abuela.

## Cambios de la v33.6
- **MEVILAND · Mevi ya no se pisa:** si todavía está diciendo una frase, la siguiente espera a que acabe en lugar de cortarla o hablar encima.

## Cambios de la v33.5
- **Mevi en catalán:** en la sala ya no cuenta cinco chistes cuyo juego de palabras no funciona en catalán (el perro con el taladro, el seis y el siete, los patos empatados, los átomos y el joystick). En español e inglés siguen igual.

## Cambios de la v33.4
- **WONDERWALK · banquete:** los invitados que bailan o saltan ya no se trasladan de golpe a otra posición al repetir su animación; cada uno se queda en su sitio.

## Cambios de la v33.3
- **WONDERWALK sin voz en los avisos:** el narrador ya no lee en voz alta lo que pasa por el camino (lo que se coge, lo que no, el ladrón, la zarza…). Los avisos vuelven a ser solo texto, como antes; el narrador sigue contando el cuento.

## Cambios de la v33.2
- **MEVILAND · El Riu de Xocolata:** Mevi ya no se queda metida dentro del muro de galleta de la orilla; ahora está de pie encima de la orilla, a la derecha (en el móvil de pie, más al centro).

## Cambios de la v33.1
- **LA PARED, juego nuevo:** una pared con un hueco en forma de postura avanza desde el fondo del plató y hay que ponerse en esa postura antes de que llegue.
  - **Puntos:** si encajas, pasas y sumas de 100 a 300 puntos según el encaje. Si no, «¡ZAS!»: golpe de cómic, temblor y estrellas, y la pared te arrastra. A los tres arrastrones se acaba.
  - **Velocidad:** cada pared llega un 4 % antes (FÁCIL 7 s, MEDIO 5,5 s, DIFÍCIL 4,5 s; nunca menos de 2,2 s).
  - **Posturas por nivel:** en FÁCIL solo los brazos; en MEDIO también las piernas abiertas; en DIFÍCIL, brazos en diagonal y rodillas arriba. Entre ellas salen posturas de baile conocidas, sin nombrarlas. En FÁCIL y MEDIO, una sombra de la postura ayuda a colocarse.
  - **Controles:** con la cámara, tu cuerpo es la silueta. Con el móvil, se mantiene el botón y se apunta para cada brazo, y un toque corto cambia las piernas. Con el teclado o el mando, ←/→ eligen brazo o piernas y ↑/↓ los mueven. También se juega tocando la silueta en la pantalla.
  - **Jugadores:** 1 o 2 a la vez, con huecos dobles; con más, por turnos y podio final.
  - **Modo libre:** sin puntos ni vidas, en bucle para showroom.
  - **Final:** un ticket con la postura más absurda de la partida, dibujada (nunca la imagen de la cámara).
  - **Pendiente de Josep:** fondo del plató, música propia, carátula, rótulo y voces de Mevi. Mientras tanto, el plató, la carátula y el rótulo están dibujados por código, y suena el tema SPORTS de PALOTERAPIA.

## Cambios de la v33.0
- **VERDAD O MENTIRA, la voz de Mevi completa en los tres idiomas:** las 240 preguntas suenan con su voz grabada en español, inglés y catalán. Ya no se usa la voz del navegador.

## Cambios de la v32.9
- **VERDAD O MENTIRA en catalán con la voz de Mevi:** las primeras 60 frases (de 240) ya suenan con su voz grabada. El resto sigue con la voz del navegador hasta que estén los otros tres bloques.

## Cambios de la v32.8
- **VERDAD O MENTIRA con música de programa de televisión** (temas elegidos por Josep):
  - **Menú:** una sintonía de presentación que suena en bucle. Es también la música de su cartucho.
  - **Partida:** música propia con entrada y bucle.
  - **Podio:** sintonía de cierre.
  - Los tres temas están nivelados con el resto de las músicas de MSGAME.
- **Rótulo del cartucho:** el cartucho de VERDAD O MENTIRA lleva el mismo rótulo que la carátula y el juego, con la «O» en el disco de oro (antes era texto normal).

## Cambios de la v32.7
- **VERDAD O MENTIRA, haces de luz bien visibles:** los haces de las cabezas móviles del plató son más anchos y luminosos y barren el estudio despacio, cada uno a su ritmo, como en la primera versión del juego. Adornan el fondo sin tapar la pregunta ni las respuestas.

## Cambios de la v32.6
- **VERDAD O MENTIRA, reacciones claras:** al resolver, el concursante del lado de la respuesta correcta celebra con los brazos arriba y da dos saltitos; el del otro lado baja la cabeza, encoge los hombros y dice que no con la cabeza.
- **Sombras:** los concursantes y Mevi tienen sombra de contacto difuminada bajo los pies.
- **Focos con vida:** los focos del techo titilan y lanzan destellos en estrella, las cabezas móviles dibujan haces de luz que barren el estudio y dejan su charco de luz en el suelo, y las luces de suelo junto a los atriles respiran. En la cuenta atrás los haces se agitan; al resolver, destellan todos y los haces apuntan al lado de la respuesta correcta.
- **Pantalla del fondo integrada:** ocupa el hueco real de la pantalla del plató (esquinas de arriba redondeadas) con un fondo translúcido que deja ver el panel, en lugar de un rectángulo negro encima. El punto de píxel es más fino, para que la letra se lea bien de lejos.

## Cambios de la v32.5
- **VERDAD O MENTIRA, todo mezclado por defecto:** el juego empieza con las preguntas de todos los temas mezcladas. Si tenías guardado el tema de fábrica anterior (Ciencia), pasa a mezcla una sola vez. Si eliges otro tema, se respeta. RESTABLECER también vuelve a todo mezclado.

## Cambios de la v32.4
- **VERDAD O MENTIRA, reacciones en su sitio:** al resolver, celebra con los brazos arriba el concursante del lado de la respuesta correcta, y el del otro lado hace un «¡ay!». Antes la celebración salía en el lado contrario.
- **Mevi sin manchas en el plató:** su textura se carga igual que en la sala, y desaparecen las rayas y manchas del cuello, la ingle y las piernas. Los concursantes de la familia también salen más limpios.

## Cambios de la v32.3
- **VERDAD O MENTIRA, concursantes con vida:** los dos personajes de la familia ya no están quietos. Alternan tres reposos distintos y, de vez en cuando, saludan o hacen un gesto de explicar, sin girar el cuerpo ni moverse del sitio. Nunca hacen la misma animación a la vez, y cada uno va a su ritmo.
- **Reacciones:** al empezar saludan, uno detrás del otro. Al resolver, el del lado correcto baila contento y el otro se lleva las manos a la cabeza. Mientras se piensa la pregunta, solo reposos, sin distraer.

## Cambios de la v32.2
- **VERDAD O MENTIRA, Mevi en primer plano:** baja hasta el borde de la pantalla, entre las dos respuestas, y sale casi el doble de grande; la familia sigue al fondo, a escala del plató.
- **Pantalla LED:** si el nombre del jugador no cabe, la letra se ajusta antes de recortarlo.

## Cambios de la v32.1
- **VERDAD O MENTIRA, la pantalla del plató es una pantalla LED:** con su rejilla de puntos, muestra la pregunta en curso, la cuenta atrás en grande (verde, amarilla y roja al final) con su barra, y los jugadores con su puntuación y la marca de quien ya ha respondido. Al resolver, la respuesta correcta y los puntos ganados.
- **Respuestas más grandes:** las tarjetas llegan hasta abajo y el texto se ve mucho mayor; la pregunta sube arriba del todo. La información de los jugadores pasa a la pantalla LED.
- **Concursantes en su sitio:** ya no giran el cuerpo ni dan pasos; solo mueven la cabeza y las manos, cada uno a su ritmo y desfasados.
- **Carátula:** Josep mira hacia el centro del plató, hacia Mevi.

## Cambios de la v32.0
- **VERDAD O MENTIRA estrena imagen de programa de televisión:**
  - **Rótulo nuevo** con volumen: VERDAD en cian, MENTIRA en magenta y la O en un medallón dorado con bombillas de concurso. Sale en la portada del juego, en el menú y en la pantalla del plató.
  - **Carátula y cartucho nuevos:** Mevi presentando en el plató, con dos de la familia como concursantes y el rótulo arriba.
- **Personajes a la escala del plató:** una persona mide como 1,6 veces el atril y Mevi algo menos, cada miembro de la familia con su estatura.

## Cambios de la v31.9
- **VERDAD O MENTIRA en un plató de televisión:**
  - El fondo es un plató con un lado azul (VERDAD) y otro rojo (MENTIRA); en la pantalla grande del fondo sale el rótulo del programa y, durante la pregunta, la cuenta atrás.
  - **Mevi presenta:** pasea por el centro del plató, saluda, señala la pregunta y se alegra con los aciertos. Parpadea y mueve la boca cuando habla.
  - **Dos de la familia concursan**, uno en cada lado y elegidos al azar en cada partida: el del lado de la respuesta buena da saltitos y el otro se lleva un susto.
  - La pregunta va arriba, sobre la pantalla, y cada respuesta a los pies de su concursante. En móvil de pie se mantiene el reparto de siempre.
- **240 preguntas** (antes 120): 24 por tema, en español, inglés y catalán.
- **Las preguntas, con la voz de Mevi** en español y en inglés. El catalán sigue con la voz del navegador hasta que esté grabado. Las preguntas propias (AJUSTES) usan la voz del navegador.

## Cambios de la v31.8
- **Mevi, sin los chistes que no convencían:** fuera 8 chistes (el tomate, el dino-ronquido, el mando sin pilas, el mar salado, el café ex-preso, el píxel aburrido, el balón y los árboles) y el comentario del ¡GOL!, en los tres idiomas y con sus voces. Quedan 22 chistes y 18 comentarios, todos con voz.

## Cambios de la v31.7
- **Juego nuevo: VERDAD O MENTIRA** *(estreno)*. Concurso de preguntas para grupos en showrooms y eventos: sale una frase y dos respuestas, una a cada lado de la pantalla.
  - **Todos a la vez:** cada jugador contesta con dos pulsadores grandes en su móvil (que enseñan las dos respuestas), con las flechas del teclado o del mando de la tele, o tocando un lado de la pantalla. Con la cámara, la sala entera vota poniéndose en el lado de su respuesta y se ve el recuento en vivo a cada lado.
  - **Puntos:** acertar suma 100 y la rapidez hasta 50 más; una pregunta comodín por ronda vale el triple. 10 preguntas por ronda (ajustable). Al final, podio con los tres mejores, con su nombre y su color, y los créditos.
  - **Nivel por jugador:** FÁCIL, MEDIO o DIFÍCIL cambian el tiempo que tiene cada uno para contestar.
  - **Modo equipos:** izquierda contra derecha; gana la media más alta.
  - **Preguntas:** 10 packs de fábrica en español, inglés y catalán (ciencia, cine, geografía, música, deporte, cuerpo humano, animales, historia, tecnología y curiosidades) y TODO MEZCLADO. En AJUSTES, dentro del juego: editor de preguntas, plantillas propias para cada evento (marca, producto, cumpleaños) e importación desde Excel (pegar las filas o abrir un CSV); también se descarga la lista en CSV.
  - En la balda de arriba de la estantería, con carátula propia, y en la dirección directa [msgame.mediaservi.com/verdad/](https://msgame.mediaservi.com/verdad/).

## Cambios de la v31.6
- **Mevi dice en voz alta los chistes y comentarios nuevos:** las 58 frases nuevas (24 chistes con su remate y 10 comentarios) ya tienen voz en español, inglés y catalán, con la misma voz y al mismo volumen que el resto. La caché de voces se renueva para que se oigan.

## Cambios de la v31.5
- **Mevi con mucho más humor y sin repetirse:** 30 chistes (antes 6) y 19 comentarios (antes 9), en español, inglés y catalán, para todas las edades. Cada sesión los baraja y no vuelve a uno hasta haberlos contado todos; los últimos que contó van al final de la baraja de la sesión siguiente, así que ya no empieza siempre por el mismo.

## Cambios de la v31.4
- **Carga ligera: la consola de la foto ya se puede tocar.** Como en la sala 3D: la pantalla del monitor lleva a las carátulas, JUGAR abre uno de los juegos destacados, EXPULSAR suena, y JUGADORES y RÉCORDS abren su pantalla. También con el teclado o el mando de la tele (se marcan en amarillo al pasar).
- **Menú del cartucho en el móvil de pie:** revisado en 390 × 844 y en 360 × 640 con PALOTERAPIA, PUNTERÍA y WONDERWALK; no queda nada cortado ni fuera de la pantalla.

## Cambios de la v31.3
- **WONDERWALK, más reto y más claro:**
  - **Por turnos, cada jugador con su nivel:** antes el segundo jugador heredaba el nivel que había elegido el primero. En la portada sale «Turno de …» con el nombre y el color del jugador, y su nivel ya marcado.
  - **El narrador lee los avisos** (el ladrón, la zarza, la niebla, el cruce…) con la voz que toca por idioma, si las voces están encendidas y no está contando el cuento.
  - **Letra legible:** los avisos ya no bajan de 16 px (si no caben, se parten en dos líneas) y ningún texto del juego baja de 14 px. La ayuda de la portada ya no pisa los botones de nivel.
  - **Más reto en NORMAL y DIFÍCIL:** el paso es algo más vivo, hay más objetos parecidos a los de la lista y un ladrón más; en DIFÍCIL, también una zarza más. FÁCIL no cambia.
  - **Perfil ligero en la tele:** en el navegador de una tele (o en un aparato con muy poca memoria) empieza directamente en la calidad más baja, sin esperar a ir a tirones.

## Cambios de la v31.2
- **EL MISTERIO DE EK CHUAH, más claro y más justo:**
  - **Instrucción fija en cada prueba:** mientras se puede disparar, arriba queda la orden con un dibujo (el cetro lanzando el rayo a la diana del color del blanco), y se lee en voz alta una vez con la voz que toca por idioma. Si se apagan las voces en la consola o el juego está en silencio, no habla.
  - **Reintentar cuesta 100 puntos** (nunca baja de cero) y el cartel lo avisa: perder las tres antorchas ya no sale gratis.
  - **Los puntos no se borran:** «Jugar de nuevo» empieza otra expedición, pero a la consola y a los récords llega la mejor de las que hayas hecho.
  - **Relevo de turno:** con varios jugadores, la portada dice de quién es el turno, con su nombre y su color, y el marcador lleva el nombre. Cada jugador juega con su nivel, que se ve en el marcador (FÁCIL, NORMAL o DIFÍCIL).
  - **Pausa y silencio a la vista:** dos botones redondos arriba a la derecha mientras se juega (también la tecla M para el silencio). La pausa del juego pausa la sala, y la de la sala, el juego.
  - **Portada limpia:** dentro de la consola ya no salen los botones de idioma ni de pantalla completa (los pone la consola), ni avisos de la partida anterior.
  - **Letra:** carga su tipografía (Barlow Semi Condensed) y ningún texto baja de 13 a 16 px en pantallas pequeñas.
  - **Móvil de pie:** pide girarlo para jugar a pantalla completa, con la opción de seguir en vertical.
  - El final dice **«¡AVENTURA COMPLETADA!»** (en inglés y catalán, igual).

## Cambios de la v31.1
- **PUNTERÍA, los jefes a su tamaño y pisando el suelo:**
  - ALPINE: el oso de pie mide unas dos veces y media un jabalí y algo más que el cazador (antes era tan alto como la cabaña).
  - ZOMBIELAND: el zombi gigante sigue siendo un gigante, pero ya no dobla la altura de las criptas.
  - GALAXY: la nave nodriza es algo más pequeña y vuela por encima de la base; antes parecía apoyar las patas en la cúpula.
  - Los jefes que andan (SHERIFF, GRAN FANTASMA, OSO y ZOMBI GIGANTE) llevan una sombra en los pies, sobre la misma línea de suelo que el resto de personajes.

## Cambios de la v31.0
- **Contador de visitas anónimo y sin cookies**, el mismo de la portada de AVHUB: al abrir MSGAME en su dirección publicada manda al panel solo el sitio, la página, las etiquetas utm del enlace y el dominio de procedencia. Sin cookies, sin identificadores, sin guardar nada en el navegador; respeta «Do Not Track» y «Global Privacy Control»; no cuenta en beta, en local ni dentro de un marco. Va en `credito.js`, común a todas las apps.
- **Aviso legal y PRIVACY.md al día:** ya no dicen «sin analítica», sino que solo se cuentan las visitas de forma anónima (es/en/ca).

## Cambios de la v30.9

- **Código QR del móvil:** salía en blanco si, después de elegir Móvil, se cambiaba la variante o el nivel en «¿Cómo jugáis?». Ahora se vuelve a dibujar cada vez.
- **Música doble:** al cambiar de juego o de variante sin volver al menú (por ejemplo, de BALLHOP a STREET desde «¿Cómo jugáis?», o a BASKET desde las máquinas de los lados), la música del juego anterior seguía sonando debajo de la nueva. Ahora se apaga.

## Cambios de la v30.8

- **Menú del juego en móviles pequeños:** con muchos jugadores, se compacta más para que quepa. Se quitan las descripciones cortas de las variantes y los avisos de mando ya listo, y las bolas de la BOLERA van al lado de su nombre. Solo en un móvil muy pequeño de pie con 4 jugadores hay que desplazar un poco.

## Cambios de la v30.7

- **Menú del juego en un solo paso, como en DIANA:** al pulsar JUGAR se abre a pantalla completa «¿Cómo jugáis?» con todo junto:
  - arriba, las variantes del cartucho con su imagen: arma y temática en PALOTERAPIA, escenario en PUNTERÍA, modo en ENCESTA, bola en la BOLERA, personaje en las carreras y modo en GRAFFER;
  - en cada jugador, su mando y su nivel (fácil, medio o difícil);
  - el monitor ya no pide las variantes y JUGAR empieza siempre, sin el paso SIGUIENTE (la pestaña de opciones queda solo para ajustes extra).
- **Enlazar el móvil en el momento:** si alguien elige Móvil y aún no lo tiene enlazado, no se empieza. Su código QR se hace grande, se avisa de que falta enlazarlo, y lo mismo pasa con «Otra vez» o en el turno siguiente.
- **BALLHOP:**
  - se cambia a BASKET o MUERTE SÚBITA tocando o pulsando la máquina de al lado o su rótulo, sin que cuente como tiro;
  - la bola que se cuela suena (golpe en el agujero y puntos);
  - las bolas de la bandeja descansan en un canal de verdad, y la que vuelve se ve salir por la boca del fondo y rodar hasta la fila.
- **Más nitidez en ordenadores normales:**
  - los niveles de calidad bajan menos (1600, 1280 y 1024 puntos);
  - el 3D, si va justo, primero quita sombras y como mucho baja un 25 % de resolución;
  - se escala con suavizado.

## Cambios de la v30.6

- **Volúmenes equilibrados:** se ha medido la sonoridad de cada música y de cada frase de Mevi, y cada archivo se ajusta a la misma referencia.
  - Ya no hay que tocar el volumen al pasar de la sala a un juego: todas las músicas (sala, cartucho, juegos, TRONIK FM y la que suena cuando Mevi enseña un juego) suenan igual de fuertes.
  - La voz de Mevi queda un poco por encima de la música, en vez de muy por encima.
  - Los juegos que se abren dentro de MSGAME (TRACA, RUNAS, KRAZY GOLF) también se ajustan.
- **SALIR y PAUSA siempre a mano:** los botones de arriba a la derecha aparecen con cualquier toque o movimiento en toda la pantalla, también en pantallas táctiles de ordenador y en los juegos 3D. Antes solo salían al mover el ratón sobre los juegos 2D y, sin teclado, no había forma de salir.

## Cambios de la v30.5
- **ENCESTA · portadas al día:** la carátula del cartucho, la imagen apaisada de las tarjetas para compartir, la imagen de enlace y la portada del modo BALLHOP enseñan ya la máquina nueva (aros de chapa, copas con luz, arco con red y marcador) en lugar de los aros de neón.
- **BALLHOP · en una fila de la feria:** a los lados de la máquina hay dos recreativas de BASKET (BASKET a la izquierda y MUERTE SÚBITA a la derecha), con su nombre encima. Para cambiar de juego: con ◀ ▶ del mando o del teclado, al pasar el borde del pasillo se ilumina la máquina de al lado y OK entra; con el ratón o el dedo, se toca la máquina en el borde de la pantalla. La tecla contraria vuelve al pasillo.

## Cambios de la v30.4
- **ENCESTA · BALLHOP con aspecto de recreativa de verdad:** una sola máquina grande. Aros altos de chapa blanca con remaches y los números impresos delante (el del 10 en forma de U, con los brazos hasta arriba, y el del 20 dentro). Las copas del 30, 40, 50 y 100 son cilindros con su número y una luz de color dentro (verde, rosa, azul y amarilla), con un foco de luz sobre el 50. Arco tubular amarillo con red en los lados y el techo, tablero de baldosas azules y marcador LED arriba con los puntos, el multiplicador (1X o 2X) y las bolas que quedan.
- **BALLHOP · mueble:** barandillas acolchadas con cantos cromados y tornillos; las bolas de madera esperan en fila en la bandeja de la barandilla derecha y a la izquierda hay una consola con el rótulo. Pasillo de 2 m.
- **BALLHOP · física ajustada a la nueva diana:** en las copas solo se entra si la bola cae dentro por arriba; lo que no entra baja por la U hasta el 10. Flojo, 10; medio, 20 o 30; bien medido, 40 o 50; los rebotes en el fondo a veces entran en el 50 o el 100.
- **BALLHOP · cámara:** encuadre de recreativa detrás de la bola, que se acerca a la diana mientras la bola vuela.

## Cambios de la v30.3
- **ENCESTA · BALLHOP rehecho:** una máquina de bolas de feria como las de verdad. Pasillo de madera de 2,4 m inclinado 10° con su joroba de salto, bolas de 7,6 cm y diana inclinada con tres aros en relieve (10, 20 y 30), las copas del 40 y el 50 en el centro y las dos de 100 en las esquinas de arriba, con su red y su mampara al fondo. Mueble rojo con cubierta blanca, barandillas cromadas, bombillas de feria y rótulo; a los lados, otras dos máquinas iguales, como en una fila de la feria. Ya no hay aros de neón sueltos ni las máquinas de los lados de antes.
- **BALLHOP · física de verdad:** la bola rueda por la pendiente, salta en la joroba, bota en el tablero, choca con los labios de los aros, las copas, las paredes y el fondo, y solo entra en un agujero si pasa por encima con la velocidad justa; si no, baja rodando hasta el 10 o se sale. Los tiros flojos caen en el 10, los buenos suben a los aros de dentro y a las copas, y el 100 se puede fallar. Las bolas chocan entre sí y se puede tirar a banda contra las barandillas deslizando en diagonal.
- **BALLHOP · cámara y sonido:** al lanzar, la cámara acompaña a la bola hasta la diana y vuelve para la siguiente. Se oye la bola rodar por la madera.
- **BALLHOP · se mantiene:** FÁCIL con un toque, medidor de fuerza en MEDIO y DIFÍCIL, deslizar en el móvil, bola de fuego, agujero caliente, tapas en los 100, bola extra, ticket al final y la música dinámica.
- **Créditos de BALLHOP** al día (máquina, música y efectos) y avisos traducidos («¡BOLA DE FUEGO!», «¡NO LLEGÓ!»).

## Cambios de la v30.2
- **TRACA · cómo se juega, al día:** la ficha del cartucho (es/en/ca) y el mando del móvil explican el control real: tocar el cielo donde quieres que estalle el cohete (en el móvil, apuntar y soltar), en lugar del antiguo «desliza hacia arriba».

## Cambios de la v30.1
- **TRACA · fondo vivo rehecho:** las ventanas se avivan con un brillo suave y continuo (sin cuadros), el farol del centro titila como una vela y, de vez en cuando, alguien pasa por delante de una ventana; el mar ondula con la propia imagen del agua, solo dentro del agua (los tejados quedan quietos), con destellos de luna y un reguero del color de cada estallido.
- **TRACA:** el aviso «Toca el cielo…» sale cuando empieza la partida y las reglas de la cuenta atrás suben para no tapar a Bluffy.

## Cambios de la v30.0
- **TRACA · Bluffy en el centro:** se sienta en medio del pretil, sin decantarse por ningún jugador; los morteros se reparten a los dos lados y el aviso «Toca el cielo…» sale por encima de él. En vertical con muchos jugadores, los marcadores se encogen para no pisarse.
- **TRACA · la música no se corta al acabar:** la canción (también la de Nochevieja) sigue sonando en la pantalla final y mientras se apunta el nombre del récord; se funde al salir de esa pantalla.

## Cambios de la v29.9
- **TRACA · Bluffy en su sitio:** pisa la albardilla del pretil (ya no flota sobre el filo) y, mientras se juega, se queda sentado mirando los fuegos. Lleva sombra bajo los pies y, con cada estallido, una sombra alargada sobre el pretil hacia el lado contrario de la explosión.

## Cambios de la v29.8
- **TRACA suena a pirotecnia de verdad:** la salida de los cohetes y los estallidos son grabaciones (cuatro estallidos distintos, con chisporroteo) en lugar del sonido sintetizado.

## Cambios de la v29.7
- **Caja del cartucho:** al abrirla, la tapa y la base quedan unidas por el lomo; ya no se ve el fondo por la rendija de la bisagra.

## Cambios de la v29.6
- **TRACA · modo Nochevieja con música propia:** la partida suena con «A New Year» (starlight_music) y, en los últimos 10 segundos, la cuenta atrás y la traca de las 12 pasan a «New Year» (artmylife). El golpe de cada tema marca cuándo vale el doble.

## Cambios de la v29.5
- **TRACA, más música:** suenan los cinco temas disco de PALOTERAPIA, uno al azar en cada partida, y el golpe de cada uno marca cuándo vale el doble.

## Cambios de la v29.4
- **TRACA, más fácil de entender:** se apunta tocando el cielo (o haciendo clic): el cohete sale del mortero más cercano y estalla justo ahí; un arco punteado enseña la trayectoria. Al empezar, un aviso explica cómo se juega y señala la primera silueta.
- **Morteros nuevos:** tubo vertical del color del jugador, con brillo en la boca; el marcador pone «0 pts».
- **Fondo nuevo y vivo:** sin las chispas fijas sobre los tejados; las velas del centro titilan, en otras ventanas parece que pasa gente por delante, el mar brilla con reflejos y pasan nubes muy suaves.
- **Luz de los estallidos:** más visible en Bluffy y también sobre el filo del pretil y en el mar.

## Cambios de la v29.3
- **Mevi y TRACA:** la tercera recomendación cambia a «¿Fuegos al ritmo de la música? ¡Te espero en TRACA!» (en los tres idiomas) y, en inglés, Mevi pronuncia bien «TRACA».

## Cambios de la v29.2
- **Voces de Mevi sobre TRACA:** sin el eco que tenían en la v29.1 y al mismo volumen que el resto de sus frases.

## Cambios de la v29.1
- **Mevi recomienda TRACA con su voz:** las tres frases nuevas de la sala («¿Encendemos el cielo?», «¡Noche de fuegos!» y «¿Una traca al ritmo?») ya suenan en español, inglés y catalán, con la misma voz que el resto.

## Cambios de la v29.0
- **TRACA:**
  - Bluffy, recortado de nuevo: sin el borde rojo del fondo original.
  - Luz de contra: cada estallido ilumina a Bluffy por la espalda con el color del cohete, por el lado de donde viene la luz.
  - Traca final con la grabación de pirotecnia de la biblioteca: fondo de cohetes y estallidos sueltos.

## Cambios de la v28.9
- **TRACA, juego nuevo:** fuegos artificiales sobre una azotea mediterránea de noche, para 1 a 4 jugadores, cada uno con su mortero y su color.
  - Se lanza deslizando hacia arriba (con el dedo, el ratón o el móvil) y se hace estallar con un toque; con el teclado o el mando, se apunta con las flechas y se mantiene Espacio o A.
  - Puntos al estallar dentro de una silueta (estrella, corazón, círculo, rombo o luna); el doble si coincide con el golpe de la música y combo si se encadenan aciertos. De vez en cuando sale un cohete especial (palmera, crisantemo o estrellas fugaces) que vale más.
  - En los últimos 15 segundos, la figura gigante (corazón, estrella o logo) se enciende entre todos: si se completa, traca final, +300 para cada uno y una foto para guardar.
  - FÁCIL, MEDIO o DIFÍCIL por jugador; modo Nochevieja con cuenta atrás de 10 segundos; modo reclamo con fuegos solos y un QR grande cuando nadie juega.
  - Antes de cada partida, un aviso de seguridad: los menores nunca deben manejar fuego ni pirotecnia sin la supervisión de un adulto.
  - Presenta Bluffy, el gato del antifaz, que reacciona a los aciertos. Carátula, rótulo y fondo nuevos. Dirección directa: `/traca/`.
  - En la estantería, en la balda de arriba, y entre las recomendaciones de Mevi.

## Cambios de la v28.8
- **GRAFFER, el agente a pie dibujado:** el policía que cruza andando ya no es un emoji. Ahora es un agente dibujado, de uniforme azul marino, con gorra, placa y cinturón, que mueve brazos y piernas al andar. El recibo de la multa pagada también está dibujado.

## Cambios de la v28.7
- **DIANA:** mientras carga el cuervo 3D, se ve un cuervo dibujado en lugar del emoji.

## Cambios de la v28.6
- **MEVILAND:** los botones de idioma y de la voz de Mevi, y el título del selector de idioma, llevan iconos dibujados (globo y altavoz, con ondas o tachado) en lugar de emojis.

## Cambios de la v28.5
- **WONDERWALK:** el botón del sonido lleva un altavoz dibujado (con ondas o tachado) en lugar del emoji.

## Cambios de la v28.4
- **MEVILAND:** en el aviso de girar el móvil, Mevi sostiene un móvil dibujado que gira, en lugar del emoji.

## Cambios de la v28.3
- **EK CHUAH:** con el teclado o el mando de la tele, Intro también salta el vídeo cuando sale el botón «Saltar».

## Cambios de la v28.2
- **ENCESTA en el modo ligero con el móvil de pie:** la instrucción «desliza hacia arriba para lanzar» sale por encima de los botones táctiles; antes el botón LANZAR la tapaba.

## Cambios de la v28.1
- **EK CHUAH, pausa con la tecla P** cuando se juega suelto: se para el juego, el vídeo y el sonido, y sale el símbolo de pausa. P o Intro siguen la partida.

## Cambios de la v28.0
- **WONDERWALK con teclado y mando de la tele:** las flechas mueven el puntero, que se ve en pantalla, e Intro (u OK) toca donde apunta. En las pantallas de menú, Intro pulsa el botón que hay debajo del puntero o, si no hay ninguno, el primero. P o la barra espaciadora pausan.

## Cambios de la v27.9
- **WONDERWALK en DIFÍCIL:** la cuenta de la mochila arriba a la izquierda lleva una mochila dibujada en lugar del emoji.

## Cambios de la v27.8
- **EK CHUAH con teclado y mando de la tele:** en las pruebas, las flechas mueven el puntero e Intro (u OK) dispara. En las pantallas de menú, Intro pulsa el botón principal y Tab elige otro.
- **EK CHUAH, «Elige a tu guía» legible:** el título lleva sombra y ya se lee sobre la piedra del templo.

## Cambios de la v27.7
- **RUNAS:** en la portada, los tres mandos (mano, móvil y ratón) llevan iconos dibujados con el mismo brillo neón que las runas, en lugar de emojis.

## Cambios de la v27.6
- **WONDERWALK, ayuda ante la zarza:** mientras una zarza corta el paso, un aro amarillo late sobre ella y el aviso «tócala» se queda a la vista.
- **WONDERWALK en FÁCIL, de un toque:** si una zarza corta el paso, cualquier toque la aparta, y la chispa no se acaba nunca. En MEDIO y DIFÍCIL, el aviso «Sin chispa» ya no se repite en bucle: sale una vez cada tres segundos.

## Cambios de la v27.5
- **ENCESTA · MUERTE SÚBITA con el móvil de pie:** el aviso «un balón cada vez · un fallo y fuera» sale por encima de la recreativa; antes tapaba su marcador.

## Cambios de la v27.4
- **KRAZYGOLF SIMULATOR, swing con el móvil:** con el botón Golpear pulsado, el giroscopio del móvil mide el swing. En el momento de más giro manda un único golpe con su fuerza y su desvío, y el móvil vibra. Ya no depende de cómo se coja el móvil ni de la puntería en pantalla.

## Cambios de la v27.3
- **KRAZYGOLF SIMULATOR, mandos nuevos:**
  - Con ratón o dedo: tiras hacia abajo para cargar la fuerza, que se ve en la barra, y empujas hacia arriba para golpear. Si empujas torcido, la bola se curva.
  - Con teclado o con el mando de la tele, golpe de tres pulsaciones: la primera empieza, la segunda fija la fuerza y la tercera, en la zona verde, saca la bola recta. Si llegas pronto se va a la derecha y si llegas tarde, a la izquierda. La zona verde es más ancha en FÁCIL y más estrecha en DIFÍCIL.
  - El OK del mando de la tele ya golpea.

## Cambios de la v27.2
- **PALOTERAPIA:** los zombis, las calabazas y los esqueletos que vienen andando se ven a su tamaño junto al fondo, con los pies donde estaban. Darles sigue igual de difícil.
- **CITY RUNNER:** el pastel, la botella y la caca pasan a medir lo que tocan junto a la corredora.
- **SHATEKI:** el rifle 3D sale siempre en primer plano, también en el modo ligero; antes ahí se veía un rifle de recambio que parecía apoyado entre las baldas.
- **PUNTERÍA WESTERN:** la vaca y el perro son los nuevos de Josep, animados, y caen al darles.
- **PUNTERÍA WARFRONT:** la avioneta de Josep, con su ametrallador, sustituye al helicóptero oscuro.
- **PUNTERÍA:** el oso de siempre vuelve a ALPINE y a WESTERN. El oso de pie es el del jefe de ALPINE y no se repite.

## Cambios de la v27.1
- **KRAZYGOLF SIMULATOR, vuelo de verdad:** la bola ya no hace una parábola en el vacío. Tiene aire, sustentación por el efecto y un efecto que se va perdiendo. Cada palo sale con su ángulo y sus revoluciones: el driver sube unos 32 m y cae a unos 40°, y los hierros cortos caen más verticales. El efecto lateral curva la bola sola, más con las maderas, y el viento empuja de verdad.
- **Bote y rodado con efecto:** el primer bote frena según el efecto y la firmeza del suelo. El driver rueda unos 15-20 m, el hierro 8 se para en 2-3 m y el wedge casi en seco. El green rueda como uno de verdad (velocidad de torneo) y la calle, el rough y la arena frenan cada uno a su medida.
- **Hoyo reglamentario:** la bola entra si pasa lo bastante despacio por encima de la copa, sin imán. En FÁCIL sigue la ayuda de siempre.
- **A paso fijo:** en una tele lenta la bola vuela a su velocidad real, no a cámara lenta.

## Cambios de la v27.0
- **DUSTY RUN, ruedas que se ven girar:** el todoterreno lleva tacos en la banda de rodadura, así que desde atrás se ve rodar la rueda. En la versión 2D, la goma lleva un dibujo en V bien marcado que corre con la velocidad.

## Cambios de la v26.9
- **PUNTERÍA, animales nuevos de Josep:** el gato negro, el perro, la rata, el murciélago, la lata, el águila, el lobo, el jabalí, el oso y el hombre lobo son ahora los dibujos de Josep, animados: andan, corren o vuelan y, al darles, caen. La lata salta y rueda con el impacto. 
- **ALPINE, el armiño:** un animal nuevo, pequeño y rápido.
- **Créditos de PUNTERÍA al día:** los personajes y animales son de mediaservi; Quaternius queda para el fusil y los animales de reserva, y Robert Pinero para los personajes de reserva de ZOMBIELAND.

## Cambios de la v26.8
- **DUSTY RUN:** en la vista 2D la pista era más ancha que el camino de tierra del fondo y las vallas caían sobre los arbustos; ahora la pista se ciñe al camino.
- **PATOPESCA:** los patos ya no asoman fuera de la pila por los extremos.
- **PALOTERAPIA:** la araña cuelga de su hilo en vez de flotar en el aire.
- **BEAT RACER:** obstáculos y premios nacen del tamaño que toca a lo lejos (antes aparecían algo grandes).

## Cambios de la v26.7
- **WONDERWALK, créditos al día:** los títulos de crédito del final decían cosas que ya no eran verdad. Ahora reflejan lo que el juego usa hoy: todos los personajes son propios; de terceros quedan la naturaleza y los objetos (Quaternius), el mobiliario del gran salón (KayKit) y las partículas (Kenney). La música que figura es la que suena («Medieval Folk Music», «Medieval Happy Music» y la del banquete; «Journey Preparation» dejó de sonar hace tiempo) y se añaden los autores de los efectos y de los fuegos. `packs/wonderwalk/CREDITOS.md`, puesto al día con lo mismo.

## Cambios de la v26.6
- **PUNTERÍA, todo a su tamaño:** repaso de proporciones en los seis escenarios. En WESTERN la lata y la botella dejan de ser tan altas como una puerta, la gallina mide lo que una gallina y la vaca crece; en ALPINE el pato, la oca y el gallo ya no son como lobos; en ZOMBIELAND los zombis encajan con las criptas y la rata y el perro bajan de talla; en HAUNTED, el gato, la araña y la calabaza; en GALAXY, el robot; en WARFRONT, la oca.
- **Asomados a su escala:** quien asoma por una ventana sale al mismo tamaño que quien sale por la puerta de al lado (antes, casi el doble).
- **Bien apoyados:** las figuras 3D de una sola imagen (botella, lata, gallina, pato, oca, araña, calabaza) apoyan en su propio borde: ya no se hunden en el barril ni flotan sobre el suelo, y las que andan dan saltitos en vez de balancearse en el aire. Posaderos de WESTERN y HAUNTED recolocados sobre barriles, bancos y almenas.
- **Cada cosa por su camino:** en WARFRONT la oca y el médico van por la calle, con su perspectiva, en lugar de cruzar la pantalla a cualquier altura; en GALAXY ya no asoman cabezas gigantes por los paneles de la cúpula y el robot no pisa las rocas del primer plano.
- **El sheriff, persona y no gigante;** el fantasma jefe, algo más contenido. Revisados en pantalla los seis jefes.

## Cambios de la v26.5
- **WONDERWALK, la puerta secreta ya no se atraviesa:** la hechicera esperaba junto a la bisagra y entraba en diagonal a través de la hoja abierta. Ahora espera fuera del barrido de la puerta, da un paso de lado hasta ponerse frente al hueco y entra por el centro; Mevi la sigue por el mismo sitio. Los dos pasan andando, a su paso, en lugar de cruzar como una exhalación.
- **WONDERWALK, el banquete se llena de gente:** veinte invitados más en el gran salón, sentados en las sillas que quedaban vacías, junto a los muros, al lado de los tronos y bailando en la alfombra. Son los vecinos del castillo con otra ropa y otros tonos de piel cada uno. Van en una versión ligera de los modelos para que el salón siga yendo fluido; en equipos lentos salen diez.

## Cambios de la v26.4
- **WONDERWALK, Mevi echa a andar de verdad al final del cuento:** tras recibir la varita, Mevi se deslizaba un tramo sin mover las piernas y después daba pasos casi sin avanzar. Ahora espera quieta mientras le hablan y luego camina por el camino hacia el castillo, con el paso al ritmo de lo que avanza; la cámara se queda en su sitio para que se la vea alejarse.
- **WONDERWALK, sin bulto en la axila:** el brazo de la varita va cerca de su postura natural (abierto y hacia abajo) y es el codo el que sube la varita, tanto en el paseo como al alzarla en el cuento.

## Cambios de la v26.3
- **WONDERWALK, la mano de Mevi rehecha:** el esqueleto de dedos tenía el pulgar enganchado al meñique y el pulgar de verdad pegado a los otros dedos, por eso el puño salía deforme. Modelo nuevo con el pulgar en su sitio y los pesos suavizados: los cuatro dedos se cierran sobre la varita por un lado y el pulgar la rodea por el otro, sin picos ni desgarros en el guante.

## Cambios de la v26.2
- **WONDERWALK, la mano y la varita ya no se meten en la cabeza de Mevi:** Mevi es cabezona y de brazo corto, y con la varita delante del pecho la mano quedaba bajo la barbilla y la varita cruzaba la cara. Ahora lleva el brazo de la varita abierto hacia su derecha, con la varita de pie al lado de la cabeza y a la vista desde la cámara del paseo; al recibirla de la hechicera la alza por fuera, junto a la cabeza, y al lanzar un rayo la inclina al frente.
- **Seguro contra atravesar la cabeza:** el juego mide el volumen de la cabeza de Mevi y, en cualquier postura (paseo, rayo, cuento, fiesta), aparta el brazo y vence la varita lo justo para que ni la mano ni la varita entren en ella.

## Cambios de la v26.1
- **WONDERWALK, Mevi empuña la varita con su propia mano:** el guante se cierra en un puño de verdad (dedos hacia la palma, pulgar arriba) y la varita pasa por dentro. La muñeca se coloca sola para llevarla de pie, algo vencida hacia fuera y hacia delante, y la inclina al frente al lanzar un rayo: ya no se le mete en la cara ni sale atravesada. Sin varita, la mano vuelve a estar abierta.
- **WONDERWALK, pirotecnia:** la grabación de los fuegos se descarga al abrir el juego, así que suena desde los primeros cohetes del cuento. Ya no se cuela la pirotecnia sintetizada antigua mientras carga; esa queda solo de reserva por si la grabación falla.

## Cambios de la v26.0
- **PUNTERÍA, jefes nuevos en los seis escenarios** (muñecos 3D de Josep, sin fondo): EL SHERIFF con dos revólveres (WESTERN), la nave nodriza con su piloto y sus láseres (GALAXY), el fantasma de gelatina (HAUNTED), el oso rugiendo (ALPINE) y el helicóptero que dispara (WARFRONT). El sheriff y el fantasma caminan; los demás van cambiando de pose.
- **Hombre lobo y avión nuevos:** el hombre lobo de ZOMBIELAND y el avión de WARFRONT (biplaza con artillero) sustituyen a los dibujos anteriores.
- **ZOMBIELAND, jefe nuevo (prueba):** EL ZOMBI GIGANTE deja de ser un emoji: es el muñeco 3D de Josep (bata de laboratorio y piel radiactiva), sin fondo, que pasa de pose en pose (amenaza, ruge, puñetazos) con un pequeño golpe en cada cambio con fundido, respira y avanza por el suelo a pasos pesados.
- **PUNTERÍA, los que andan pisan el suelo:** zombis, esqueleto, rata, perro y demás personajes animados que caminan apoyan en cada paso el pie más bajo justo sobre su sombra. Antes flotaban un palmo por encima.

## Cambios de la v25.9
- **REGLAS y CÓMO SE JUEGA dicen la modalidad:** debajo del título sale el juego con la variante elegida, por ejemplo «PUNTERÍA · ZOMBIELAND» o «PALOTERAPIA · HALLOWEEN».
- **PUNTERÍA y PALOTERAPIA, menú del monitor al día:** a la izquierda sale su carátula global, la nueva que las agrupa, y no la de la variante que estuviera elegida por defecto.
- **Tarjetas de variante nuevas:** cada escenario o temática es un banner con la captura real de fondo, un héroe del propio juego a la izquierda y el rótulo de la variante con su letra y sus colores de siempre (WESTERN, ZOMBIELAND, HALLOWEEN…). Fuera los emojis.
- **Hay que elegir la variante:** si pulsas JUGAR sin haber elegido escenario o temática, el juego no arranca con la de por defecto: se queda en el paso 2 con todas las variantes a la vista y el aviso «Elige el escenario para jugar». Al tocar una, arranca con ella.

## Cambios de la v25.8
- **Los ladrones ya no van a saltos:** su animación de andar sigiloso traía el avance dentro; la cadera iba hacia delante y, al repetirse, volvía de golpe atrás. Ahora andan en el sitio y el juego los mueve al ritmo de su paso, así que no patinan.
- **WONDERWALK, un solo rótulo en todas partes:** el blanco caligráfico del juego (Berkshire Swash con volumen) pasa a la carátula, al monitor y al menú de MSGAME y al póster del juego en MSP-KLUB. Sustituye al rótulo dorado de piedra. El dibujo de la carátula no cambia.
- **Mevi lleva la varita bien cogida:** los dedos se cierran hacia la palma (antes se doblaban hacia el dorso y la mano quedaba al revés) y la muñeca gira para que la varita quede de pie y no se le meta en la cabeza.
- **Mevi cierra la mano alrededor de la varita:** los dedos de su propio guante se curvan hasta hacer un puño y la rama pasa en diagonal por dentro, sin piezas añadidas. Antes la varita le salía de la mano abierta como un dedo más. Sin la varita, la mano vuelve a estar abierta.
- **El altavoz silencia todo:** música, efectos y voz, en todas las pantallas del juego. Antes solo callaba la voz del cuento. También obedece al silencio de la consola MSGAME.
- **Los ladrones del cuento andan seguidos:** siguen un recorrido suave y giran poco a poco al meterse en el bosque. Antes avanzaban a tramos y giraban de golpe.
- **Los ladrones encapuchados ya pisan el suelo:** en el cuento andaban unos 65 cm por el aire, porque su altura se medía con el modelo en reposo. Ahora se mide con los pies ya animados.
- **En el cuento, los ladrones llegan de frente:** vienen andando desde el fondo del camino hacia la cámara y se meten en el bosque. Antes lo cruzaban de lado.
- **Carga la versión nueva:** dentro de MSGAME, WONDERWALK se pedía con la misma dirección que en la v25.7 y el navegador podía seguir enseñando la copia guardada. Ahora se pide con la dirección de la v25.8 y se carga de nuevo.

## Cambios de la v25.7
- **WONDERWALK, la varita de la carátula también en el juego:** la varita 3D pasa a ser la de la carátula, una rama de dos hebras trenzadas con una horquilla arriba que sujeta un cristal violeta con su brillo. Antes era una varita recta de madera con anillas de oro y punta blanca. La hechicera entrega esa misma varita en el cuento, así que el primer plano, la entrega y el paseo la enseñan igual que la carátula.

## Cambios de la v25.6
- **WONDERWALK estrena rótulo** (Nano Banana, aprobado por Josep): letras de piedra dorada de castillo con un remolino de magia verde y violeta que sale de la varita, y la cinta «EL CAMINO AL CASTILLO». En la carátula va arriba, sobre la luna, y ya no tapa la cara de Mevi. El mismo rótulo sale en el monitor y en la cabecera del menú. El cartel apaisado sigue en las pantallas de la BOLERA.

## Cambios de la v25.5
- **Carteles en todas partes:** WONDERWALK, MEVILAND, EK CHUAH, DIANA, RUNAS, LA FORTUNA y KRAZYGOLF muestran su cartel en los menús, las tablas de récords y las tarjetas para compartir. Antes salía un dibujo genérico (WONDERWALK enseñaba calabazas y un sable).
- **RUNAS, más a la vista:**
  - En la estantería pasa a la balda de arriba de la derecha, la que se ve entera.
  - En las listas de juegos va justo después de MEVILAND, EK CHUAH y WONDERWALK.
  - Mevi lo recomienda entre los juegos estrella («¿Te atreves con las runas?», «¡Magia nórdica!»), en español, inglés y catalán.

## Cambios de la v25.4
- **PUNTERÍA, un solo cartucho con carátula definitiva** (Nano Banana, aprobada por Josep):
  - Rótulo PUNTERÍA en chapa de feria con bordes dorados, remaches y agujeros de bala; los aros de una sola diana, en melocotón pastel, cruzan las letras como arcos suaves. El acento de la Í es un punto de mira de neón. Debajo, la placa «6 ESCENARIOS».
  - Escena: feria nocturna con nuestros personajes: el bandido del oeste con su revólver, la chica zombi, el soldado, el platillo con el marcianito y el abuelo, que no va armado: lleva su cayado de pastor, porque es a quien hay que defender.
  - Los seis escenarios (WESTERN, GALAXY, ZOMBIELAND, HAUNTED, ALPINE y WARFRONT) se eligen en el menú del juego.
- **Estantería:** PUNTERÍA va junto a PALOTERAPIA en la balda estrella. Los huecos que dejan sus variantes pasan a BOLERA, PATOPESCA, GRAFFER, SHATEKI, CITY RUNNER, EK CHUAH y WONDERWALK.
- **Accesos directos, recomendaciones y arte:** /western/, ?juego=galaxy… abren el cartucho con ese escenario elegido. El rótulo sale en el monitor y en el menú, y el arte de la carátula en los récords, las tarjetas para compartir y las vistas previas de los enlaces.

## Cambios de la v25.3
- **PALOTERAPIA, un solo cartucho con carátula definitiva** (Nano Banana, aprobada por Josep). El rótulo PALOTERAPIA tiene letras de madera de bate con cinta de agarre y la T es un bate entero. Debajo, la espada láser y la espada medieval chocan en duelo sobre el zombi, el espantapájaros y el alienígena, con un degradado circular violeta y cian detrás. Al pie, la placa «5 TEMÁTICAS». Las cinco temáticas (HALLOWEEN, ZOMBIES, ALIENS, SPORTS y DISCO) se eligen en el menú del juego.
- **Estantería:** PALOTERAPIA ocupa el hueco estrella de la balda de arriba. Los huecos que dejan sus variantes pasan a ENCESTA, DIANA, RUNAS, DUSTY RUN y LA FORTUNA.
- **Accesos directos y recomendaciones:** ?juego=zombies (o /halloween/, /aliens/…) abre el cartucho de PALOTERAPIA con esa temática elegida, y lo mismo para ENCESTA con /basket/. Cuando Mevi recomienda una temática, el aura sale en el cartucho único y la tele pone el avance de esa temática.
- **El mismo arte en todas partes:** el rótulo sale en el monitor y en la cabecera del menú, y el arte de la carátula, en los récords y en las tarjetas para compartir. Los enlaces directos lo muestran como imagen de vista previa.

## Cambios de la v25.2
- **ENCESTA estrena carátula definitiva**, hecha con Nano Banana y aprobada por Josep. Arriba, una canasta de neón con el balón entrando. En el centro, el rótulo ENCESTA en 3D con las letras hechas de piel de balón de baloncesto, con la placa «6 MODOS». Abajo, la diana de BALLHOP con sus aros de neón y la bola subiendo por la rampa. El fondo lleva un degradado violeta, cian y magenta con luces desenfocadas. Se pinta tal cual, sin el realce de color de las demás carátulas.
- **El mismo arte en todas partes:** el rótulo de balón sale en el monitor y en la cabecera del menú del juego, sea cual sea el modo; el arte de la carátula, en los menús, en las tablas de récords y en las tarjetas para compartir de ENCESTA (y de sus modos BALLHOP y BASKET). Los enlaces directos /encesta/, /ballhop/ y /basket/ lo muestran como imagen de vista previa al compartirlos.

## Cambios de la v25.1
- **ENCESTA, un solo cartucho:** en la estantería ya no hay un cartucho de BALLHOP y otro de BASKET, sino uno de ENCESTA con su carátula partida en diagonal (BALLHOP arriba y BASKET abajo, con el título ENCESTA y la cinta «6 MODOS DE JUEGO»). Al abrirlo, en Opciones se elige el modo entre los seis: BALLHOP, BASKET, STREET, MUERTE SÚBITA, TRIPLES y 4 EN RAYA. Los accesos directos de siempre (/encesta/, ?juego=ballhop y ?juego=basket) siguen funcionando.

## Cambios de la v25.0
- **ENCESTA · nuevo modo 4 EN RAYA:** partida por turnos contra la máquina. La canasta recorre siete columnas; al lanzar se queda quieta y, si encestas, tu ficha roja cae en esa columna de un tablero de 7 × 6 que se ve en pantalla (a la izquierda en horizontal y arriba en vertical), con la caída animada y una flecha que marca la columna. La máquina elige columna (si puede, gana; si no, suele taparte), espera a que la canasta llegue y tira con su propio pulso, más fino en DIFÍCIL; su balón es dorado. Tienes un reloj de tiro (15 s en FÁCIL, 12 en NORMAL y 9 en DIFÍCIL). Gana quien haga cuatro en línea; si el tablero se llena, empate. Puntos: 10 por cada ficha tuya, 100 por ganar y 30 por empatar, con tabla de récords propia. Textos en español, inglés y catalán.

## Cambios de la v24.9
- **ENCESTA · nuevo modo TRIPLES:** concurso de triples desde cinco posiciones alrededor del arco (esquina izquierda, ala izquierda, frente, ala derecha y esquina derecha), con cinco balones en cada una. Cada canasta vale 1 y el balón dorado, el último de cada posición, vale 2: máximo 30 puntos. La canasta se desplaza sola a cada posición y el rótulo grande anuncia cuál es. Hay 60 segundos (75 en FÁCIL, 50 en DIFÍCIL); si completas las cinco posiciones antes, termina. El fondo se convierte en un videowall LED de pabellón con un ecualizador que late con la música y dos cintas LED que corren con la posición, el balón y el marcador, y que se encienden en dorado al encestar. Tabla de récords propia. Textos en español, inglés y catalán.

## Cambios de la v24.8
- **ENCESTA · nuevo modo MUERTE SÚBITA:** un balón cada vez y un fallo te deja fuera. En cada ronda el aro se mueve más rápido y más lejos; desde la ronda 11 también se acerca y se aleja. Hay reloj de tiro (15 s en FÁCIL, 11 en NORMAL y 8 en DIFÍCIL), con cuenta atrás en grande los últimos segundos. El marcador LED muestra la ronda, el reloj y el récord. Cuenta la racha más larga, con su propia tabla de récords, separada de la de BASKET. En grupo, cada jugador tira hasta que falla y gana la racha más larga. Se juega en la canasta de recreativa, con la luz en rojo. Disponible en español, inglés y catalán.

## Cambios de la v24.7
- **Carátulas nuevas de WONDERWALK y MEVILAND:** WONDERWALK estrena cartel con Mevi lanzando el remolino mágico, el castillo de Cardona, la luna, la hechicera y el ladrón; en 16:9, con los lados desenfocados para las pantallas de la BOLERA. MEVILAND, con Mevi y el Maestro ante la fuente con la estatua de bronce de Mevi coronada y el castillo al atardecer.

## Cambios de la v24.6
- **Icono de la app instalada:** ficha oscura a sangre con el isotipo todo lo grande que cabe sin que el móvil lo recorte (del 80 al 85 % del lado; en la versión recortable de Android, lo que cabe en su círculo seguro).

## Cambios de la v24.5
- **Icono de pestaña:** el isotipo solo, sin placa de fondo, con su color y ocupando toda la extensión (un píxel de margen a 32 px).

## Cambios de la v24.4
- **Icono de pestaña y de app:** vuelve el isotipo original de MSGAME con su color. Se retira el icono en estilo de placa de noviembre.

## Cambios de la v24.3
- **DIANA y RUNAS · aviso «Gira el móvil»:** con la pantalla de pie quedaban en una franja pequeña; ahora sale un aviso a pantalla completa (español, inglés y catalán) que desaparece al poner el móvil en horizontal.

## Cambios de la v24.2
- **ENCESTA (BALLHOP y BASKET) en el móvil de pie:** la línea de ayuda del principio («Desliza hacia arriba para lanzar») sale por encima de los botones táctiles; antes quedaba detrás de ◀ ▶ y de LANZAR y no se leía entera.

## Cambios de la v24.1
- **PUNTERÍA · WESTERN en FÁCIL, con menos gente a la vez:** dos figuras a la vista durante el primer minuto largo y tres como mucho (antes, tres a los 40 segundos y cuatro a los 80), y cada figura nueva tarda la mitad más en asomar. El resto de escenas y niveles no cambia.

## Cambios de la v24.0
- **LA FORTUNA · la lista de premios, en los tres puestos:** el panel «PREMIOS DISPONIBLES» (lo que queda de cada premio) sale también en la carpa de la adivina y en la tragaperras, a la izquierda, igual que en la ruleta. En vertical no se muestra, como en la ruleta.
- **LA FORTUNA · ruleta:** el QR sube un poco y ya no queda pisado por el botón de volver a la feria.
- **WONDERWALK · pantalla de la lista en el móvil de pie:** el rótulo, los objetos, el bocadillo de Mevi y el botón van agrupados en el centro y más grandes, sin el hueco de en medio. En pantallas pequeñas, los botones morados tienen el alto de un dedo y la letra más grande (título, lista, repesca y final).
- **MODO DEMO en los juegos que faltaban:** WONDERWALK, RUNAS, KRAZYGOLF, EL MISTERIO DE EK CHUAH y DIANA entran en el DEMO SHOW, cada uno con su jugador automático:
  - WONDERWALK pasa el cuento, descubre los escondites, guarda solo lo de la lista y espanta ladrones, zarzas y niebla.
  - RUNAS traza la runa del espectro que va más abajo.
  - KRAZYGOLF elige KRAZY, apunta al hoyo, carga la flecha y golpea.
  - EL MISTERIO DE EK CHUAH elige guía, salta los vídeos tras unos segundos y apunta a la zona buena de cada prueba.
  - DIANA elige DARDOS y tira al centro con algo de pulso.
  - MEVILAND, con su cartucho puesto, empieza sola y barre la escena con el puntero (jugador básico).
  - Con la demo en marcha, cualquier toque sobre el juego la corta (antes, en estos juegos, el toque se quedaba dentro del juego).

## Cambios de la v23.9
- **WONDERWALK, repaso general:** la hechicera espera a un lado del camino y ya no tapa a Mevi mientras revisa la mochila; las etiquetas del marcador (chispa y camino al castillo) son más grandes; en catalán, el aviso del objeto encontrado concuerda con el objeto («toca-la per agafar-la», «toca’l per agafar-lo»); en los créditos finales figuran el coworker y los personajes propios.

## Cambios de la v23.8
- **WONDERWALK · ladrones encapuchados nuevos:** el modelo rehecho (pies separados), con su propio esqueleto y sus animaciones: se acercan con paso sigiloso y huyen corriendo. La cara ya no se deforma al moverse: la cabeza entera (cara, pañuelo y capucha) va rígida con su hueso.

## Cambios de la v23.7
- **LA FORTUNA · pantalla de gestión de premios rehecha para usarla con prisas:** a la izquierda la lista de premios, una línea por premio, con botones − y + para la cantidad y lo que queda bien grande; a la derecha, por orden de uso, «En la feria» (un botón grande para empezar tanda, jugadas por jugador, un premio por persona y el QR), «Plantillas», «Aspecto» y, aparte y en rojo, la «Zona de peligro». Fuera los párrafos largos y los ajustes de jugadores y música, que ya están en el menú del juego.

## Cambios de la v23.6
- **Títulos de crédito finales en RUNAS, EL MISTERIO DE EK CHUAH, MEVILAND y KRAZYGOLF:** al acabar la partida suben por una columna lateral, sin tapar los botones: puntuación, personajes, idea, coworker, referencias e inspiración y los recursos con su autor y licencia. En español, inglés y catalán (`lib/creditos.js`).
- **KRAZYGOLF SIMULATOR:** la bola suena al caer al agua.

## Cambios de la v23.5
- **RUNAS:** carátula nueva: el círculo del suelo lleva solo runas, sin la estrella.

## Cambios de la v23.4
- **LA FORTUNA:** la paloma posada, mejor recortada (quedaban restos de las alas abiertas en los hombros).

## Cambios de la v23.3
- **ENCESTA:** el tema nuevo suena en la cancha cubierta y el que había antes pasa a la cancha de la calle (STREET).

## Cambios de la v23.2
- **El gato negro, rabón en todos los juegos:** la cola larga parecía una pata rota arrastrada. En LA FORTUNA se ha vuelto a renderizar el modelo con la cola reducida a un muñón; en PALOTERAPIA y PUNTERÍA (misma tira, andar y caída) se ha recortado fotograma a fotograma.

## Cambios de la v23.1
- **LA FORTUNA:** el código QR de la plaza sube a la esquina superior derecha y se hace algo más pequeño; a media altura tapaba el rótulo de LA TRAGAPERRAS. La paloma se posa con las alas plegadas (antes se quedaba con ellas abiertas).

## Cambios de la v23.0
- **Música propia para los que seguían con la pista antigua** (15 temas, música dinámica con entrada, bucle y final): PUNTERÍA GALAXY, ALPINE, WARFRONT y ZOMBIELAND, ENCESTA BASKET, BOLERA (5 temas, uno al azar por partida) y PALOTERAPIA DISCO (5 temas). Los cortes de estos temas son automáticos.
- **Sonidos grabados en lugar de sintetizados** (34 en `packs/comun/fx/`): GRAFFER (bote), PATOPESCA (cuac, caña, chapuzón), BALLHOP (aro, pared), SHATEKI (corcho, premio que cae), ENCESTA (bote, aro y red), BOLERA (canal, máquina, retorno), CITY RUNNER (aterrizaje, resbalón, caca, hipo), PUNTERÍA (águila, puerta), KRAZYGOLF (banda), RUNAS (runa, acierto, fallo), EK CHUAH (tesoro, trampa, piedra) y MEVILAND (portal, gentío del desfile).

## Cambios de la v22.9
- **PUNTERÍA suena a cada cosa** (24 sonidos nuevos en `packs/punteria/`). Cada escena dispara y recarga con su arma: revólver en WESTERN, rifle de cerrojo en ALPINE y HAUNTED, láser en GALAXY y fusil de asalto con cargador en WARFRONT (ZOMBIELAND conserva los suyos).
- **Cada figura cae con su sonido**: la lata, la vaca, el oso (gruñe a cada disparo), el jabalí, la nave, el alien, el robot, la baba, el murciélago, la rata, el esqueleto, el fantasma, la araña, la calabaza y el avión tocado; tras las explosiones de WARFRONT caen cascotes.
- **Y con su efecto**: el esqueleto se desmonta en huesos, la calabaza revienta en trozos, el robot suelta chispazos y tornillos, la lata sale volando dando vueltas y las naves estallan.

## Cambios de la v22.8
- **CITY RUNNER: la caca ya mancha de verdad.** No se veía: las suelas manchadas estaban puestas en el modelo 3D, que va oculto tras el sprite de la corredora, y la calle corre tan deprisa que una huella por zancada salía de pantalla al instante. Ahora las zapatillas del sprite se tiñen de marrón y deja un reguero de huellas (una cada 42 cm, a pie cambiado) que se va aclarando en 7 segundos.

## Cambios de la v22.7
- **PUNTERÍA · WARFRONT: explosiones de verdad.** La bomba, el jeep, el avión y el helicóptero revientan con destello, bola de fuego, onda expansiva, humo y brasas, y sacuden la pantalla. La bomba, además, se lleva por delante a los enemigos cercanos (nunca a los amigos) y los suma: «¡EXPLOSIÓN! ×n».

## Cambios de la v22.6
- **LA FORTUNA · el QR en todos los puestos:** si está activado en los ajustes, el QR para unirse con el móvil sale también en la plaza, en la carpa de la adivina y en la tragaperras (antes solo en la ruleta).

## Cambios de la v22.5
- **LA FORTUNA · los premios ya no salen en el monitor:** en el menú del juego queda solo el botón «⚙ Ajustes de premios», que abre su pantalla propia (en la v22.4 el monitor seguía desplegando la lista).
- **LA FORTUNA · plaza:** el perro pasea por la capa frontal y el gato va por la línea del presentador, escondiéndose tras las casetas: asoma cuando el perro ya ha pasado, como si se persiguieran, y a ratos da media vuelta; nunca se cruzan. A lo lejos, una paloma se posa en la farola, en la punta de la carpa grande y en la carpa pequeña, y vuela de una a otra.

## Cambios de la v22.4
- **LA FORTUNA · ajustes de premios en pantalla propia:** ya no van dentro de la pantalla del monitor. En el menú del juego, «⚙ Ajustes de premios» abre una pantalla completa con la lista de premios y existencias, las plantillas, las jugadas por jugador, el premio único y los logos. «Cerrar» o Escape vuelven al menú.

## Cambios de la v22.3
- **MODO DEMO** (AJUSTES → Modo demo): con la sala quieta un rato (30 s, 1, 2 o 5 minutos), juega sola un jugador automático que apunta y dispara de verdad. Desde la sala, **DEMO SHOW**: un pase por los mejores juegos (PUNTERÍA, CITY RUNNER, PALOTERAPIA, PATOPESCA, DUSTY RUN, SHATEKI, ENCESTA, BOLERA, WONDERWALK, RUNAS, KRAZYGOLF, EL MISTERIO DE EK CHUAH y DIANA), unos 24 segundos de cada uno (50 en los cinco últimos, que tienen portada propia) con su título de presentación. Con un cartucho puesto, la demo es solo de ese juego. Cualquier tecla, toque o movimiento (también de un móvil enlazado) la corta. La partida se para antes de acabar y no entra en los récords. LA FORTUNA no se enseña en demo: repartiría premios.
- **CITY RUNNER · la caca deja rastro:** al pisarla, durante unos segundos lleva las suelas manchadas de marrón y va dejando huellas en la calle, cada vez más flojas.

## Cambios de la v22.2
- **Siempre la última versión, sin caché vieja:** el enlace de revisión de beta pregunta a GitHub cuál es el último commit y salta solo a su dirección fija (nunca sale una copia antigua); la web publicada compara su fecha con la del servidor y, si hay una versión más nueva, se recarga una vez con ella.

## Cambios de la v22.1
- **LA FORTUNA · un solo premio por persona (ferias):** opción nueva en ⚙ Opciones. Cada jugador prueba suerte en los puestos mientras le queden jugadas (3 por defecto, una por puesto si quiere), pero en cuanto se lleva un premio con existencias ya no puede tirar más: «YA TIENES TU PREMIO · DEJA PASO». «Poner jugadas a cero» lo reinicia.

## Cambios de la v22.0
- **LA FORTUNA · plaza:** las luces de la noria ya no giran: están fijas en el aro y parpadean un poco, y ninguna cae sobre el poste ni sobre el cartel que hay delante.

## Cambios de la v21.9
- **LA FORTUNA · tope de jugadas por jugador** (para ferias): en ⚙ Opciones, «Jugadas por jugador» (0 = sin límite). Quien gasta las suyas ya no puede tirar en ninguno de los tres puestos hasta que se pulse «👥 Poner jugadas a cero» (o «Borrar premios entregados»). Se cuenta por el nombre del jugador; «vuelve a tirar» no cuenta. En pantalla se ve «JUGADAS n / tope».
- **LA FORTUNA · carátula** con la letra de cartel de circo en lugar de la de bombillas, más legible en la estantería.
- **LA FORTUNA · plaza:** el perro y el gato, a escala con los puestos; el presentador solo respira y saluda, y el saludo se funde con el reposo sin saltos.

## Cambios de la v21.8
- **CITY RUNNER · tres cosas que esquivar** en lugar de la bomba y el plátano: el **pastel** (si lo pisa, patina de lado), la **botella** (va más lenta y la imagen se ve torcida y doble unos segundos) y la **caca de perro** (patina, se cae rodando y pierde energía). Los tres se saltan. Reglas y textos de ayuda actualizados (es/en/ca).

## Cambios de la v21.7
- **LA FORTUNA · letra de cartel de circo** (Rye, OFL) en los títulos y en los rótulos de los puestos. Los menús y los textos de uso siguen con su letra de siempre.

## Cambios de la v21.6
- **LA FORTUNA · plaza:** en primer plano pasean el perro y el gato, cada uno a su hora y sin coincidir nunca, siempre andando de cara.

## Cambios de la v21.5
- **LA TRAGAPERRAS · tres tiradas por persona y premio más difícil:** cada jugador tiene tres monedas, a la vista junto a la máquina; cada tirada gasta una y tiene una probabilidad de premio de 1 entre 4. Si toca, se entrega el premio y pasa el turno; si se acaban las tres sin premio, «¡otra vez será!» y pasa el turno. El nombre de quien juega sale grabado en la chapa de latón de la máquina.
- **LA ADIVINA · ojos vivos:** la hechicera parpadea, mira a quien juega, baja la vista a las cartas y a la bola, abre los ojos de asombro al ver el premio y sonríe con ellos al darlo.

## Cambios de la v21.4
- **LA FORTUNA · plaza:** los dos focos salen ahora de detrás de la gran carpa. Todo lo del cielo (focos, estrellas, fuegos lejanos y el globo) queda por detrás de las carpas, la noria, las guirnaldas y los cortinajes.

## Cambios de la v21.3
- **LA FORTUNA · el presentador, con gestos pequeños:** casi siempre quieto, respirando; a ratos habla abriendo las manos y a ratos saluda. Se quitan los giros de cuerpo, que deformaban el modelo.

## Cambios de la v21.2
- **LA FORTUNA · la plaza, viva por capas** (sin seguir la música): estrellas que titilan y alguna fugaz, dos focos de circo que barren el cielo, la noria y el tiovivo con sus luces en marcha, fuegos artificiales lejanos tras la feria, luciérnagas sobre los adoquines y, de vez en cuando, un globo que se escapa.

## Cambios de la v21.1
- **LA FORTUNA · el presentador en la plaza:** el maestro de ceremonias del circo está de pie junto a la entrada de la carpa grande, apoyado en el suelo con su sombra; espera mirando a su alrededor y saluda con la mano.

## Cambios de la v21.0
- **LA FORTUNA · cohetes al celebrar:** cuando toca premio, unos tres segundos de cohetes con sus estallidos grabados (los de WONDERWALK) en los tres puestos. Sin premio no hay cohetes.

## Cambios de la v20.9
- **LA FORTUNA · la ruleta:** ahora también reacciona el público y suenan el premio pequeño, la segunda fanfarria y la frenada grabada (la ruleta entregaba el premio por un camino aparte y se los saltaba).

## Cambios de la v20.8
- **LA FORTUNA · la adivina:** las lámparas colgantes son de gas: luz fija y más pálida, con una fluctuación muy ligera. La llama que tiembla queda solo en las velas.

## Cambios de la v20.7
- **LA FORTUNA · tres sonidos más en la ruleta y la tragaperras:** el «giro» suena al lanzar la ruleta y al arrancar los rodillos; «otra tirada» suena con el premio pequeño; y los premios de verdad alternan dos fanfarrias.
- **LA FORTUNA · la adivina:** la hechicera, de cuerpo entero tras la mesa y con los brazos relajados (las manos quedaban en una postura rara).

## Cambios de la v20.6
- **LA FORTUNA · fondo fijo y público:** el fondo ya no late con la música en ninguna de sus pantallas (las bombillas solo titilan a su aire) y el público reacciona al resultado: ovación con premio, «oooh» o risas sin él.
- **LA FORTUNA · efectos que no se oían:** el giro de los rodillos, la palanca, la baraja, las cartas y la frenada estaban grabados muy bajos y la música los tapaba; nivelados con el resto, y la música de los puestos algo más baja. El giro de los rodillos dura ahora lo que la tirada.
- **LA FORTUNA · la adivina:** al entrar en la carpa (y en la tragaperras) calla la música de la plaza y suena solo la del puesto. Las lámparas de gas y las velas tienen llama viva. La mesa, la bola y las velas son ahora una capa recortada por delante de la hechicera, que es más pequeña y cabe entre las cortinas sin llegar a las velas: ya no se ve un recuadro pegado ni asoma por encima de la mesa.

## Cambios de la v20.5
- **LA FORTUNA · plaza:** los rótulos de los tres puestos quedan centrados dentro de su tabla de madera y pintados en claro con filete oscuro, para que se lean. Las farolas ya no laten con la música: tiemblan como una llama; y en la entrada de la carpa grande solo se intuye movimiento dentro. Las guirnaldas y las bombillas de los puestos siguen al ritmo.

## Cambios de la v20.4
- **ACCESOS DIRECTOS en la información:** al final de la ventana de información aparece la dirección general de MSGAME y la de cada juego, escrita entera y con botón COPIAR; la del juego que está abierto sale la primera y resaltada (es/en/ca).

## Cambios de la v20.3
- **Créditos finales en siete juegos más:** PALOTERAPIA, PUNTERÍA, PATOPESCA, BOLERA, GRAFFER, SHATEKI y las carreras muestran al acabar la partida quién lo ha ideado, el coworker, sus referencias e inspiración y los autores de modelos, música y efectos (es/en/ca).
- **README · fichas de juego** de PALOTERAPIA, PUNTERÍA, PATOPESCA, LA FORTUNA, BOLERA, GRAFFER, SHATEKI y CITY RUNNER, con su dirección directa y sus créditos.

## Cambios de la v20.2
- **LA FORTUNA · la plaza de la feria y tres puestos:** el juego abre ahora en una plaza de feria circense con tres puestos para elegir (apuntando, con las flechas o tocando): **LA ADIVINA**, **LA RULETA** y **LA TRAGAPERRAS**. Los tres reparten la misma lista de premios, con el mismo sorteo seguro y las mismas existencias. Las guirnaldas y las bombillas de los puestos laten con la música; un botón «◀ FERIA» (o Escape) vuelve a la plaza.
- **LA TRAGAPERRAS:** máquina antigua vista de frente, con tres rodillos de figuras medievales (corona, gorro de bufón, escudo, cáliz, dragón, yelmo, herradura y bolsa de monedas) y palanca. Tres figuras iguales cuando toca premio; tres tiradas por persona.
- **LA ADIVINA:** la hechicera, en su carpa, baraja, descubre tres cartas de tarot y la bola de cristal se enciende hasta mostrar el premio.
- Cada puesto con su música y sus efectos grabados (palanca, rodillos, monedas, baraja, cartas, bola).
- Interfaz de los tres puestos en español, inglés y catalán.

## Cambios de la v20.1
- **PUNTERÍA · figuras enteras:** el pato, la oca, la gallina, el murciélago, el pulpo y la paloma salían con la cabeza cortada, en las reglas y en la partida (el render medía mal la caja de los modelos con esqueleto). Rehechas desde el modelo 3D, completas y al doble de resolución.

## Cambios de la v20.0
- **DIANA · carátula definitiva:** ilustración nueva a la medida exacta de la caja (768 × 980), con el título ya integrado; se quita el logo superpuesto para que no salga doble.

## Cambios de la v19.9
- **PATOPESCA · los patitos ya no tiemblan:** el saltito al compás de la música duraba un solo fotograma y se veía como un tirón; ahora suben y bajan con suavidad en cada golpe.

## Cambios de la v19.8
- **DIANA · carátula nueva:** la ilustración ya no lleva el título pintado (salía doble con el logo del juego); el logo de DIANA va ahora arriba, sobre un dintel de madera.
- LA FORTUNA · guardada la caseta nueva de la tragaperras (antigua y de frente), todavía sin usar.

## Cambios de la v19.7
- **LA FORTUNA · el QR ya no sale por defecto:** el código para unirse desde el móvil solo aparece si se activa en las opciones del juego («Mostrar en pantalla el QR para unirse desde el móvil»). Quien ya lo tuviera activado o desactivado a mano conserva su elección.

## Cambios de la v19.6
- **DIANA · ya no queda ningún sonido sintético a la vista:** grabados el hacha y el dardo en el aire, el pleno en la diana, el tiro fallado, el cuervo y la ardilla del barreño, el asiento que se suelta, las burbujas, la explosión, el chispazo y el fuego apagado de BOMBEROS, y el clic de los botones.
- **LA FORTUNA · la ruleta con sonidos grabados:** redoble mientras la rueda frena (acaba justo al pararse), fanfarria al tocar premio, trombón triste cuando no toca y aviso de premios agotados.
- Guardados en `packs/fortuna/` las músicas y efectos de la plaza y de las dos modalidades nuevas (la adivina y la tragaperras), y en `juegos/fortuna/` la plaza y los tres puestos: todavía no se usan.

## Cambios de la v19.5
- **LA FORTUNA · el fondo late con la música:** las luces y el fondo iban a su aire. Ahora siguen el compás exacto del tema que suena (el golpe se saca del reloj de audio y de la rejilla del tema, no de lo que mide el espectro). Vale para todos los juegos con música dinámica.

## Cambios de la v19.4
- **Cada juego conserva el logo de su título:** las carátulas de DIANA y EL MISTERIO DE EK CHUAH llevan ya su propio logo (el de su cartel), no un rótulo de letra genérica encima; va algo más grande y con un filo oscuro alrededor para que se lea en pequeño. El monitor de la sala y el menú del cartucho enseñan ese mismo logo.
- **RUNAS:** su carátula conserva el título del cartel, con un realce de contraste en esa franja.
- **DIANA · créditos finales:** encabezados por el logo del juego.

## Cambios de la v19.3
- **DIANA · TARTAZOS · el tablero por delante:** los personajes ya no se recortan con un círculo; se pintan detrás del tablero, que tiene los cinco agujeros recortados a su forma real, así que asoman tapados por el propio marco.
- **Las hachas se clavan con el filo dentro:** render nuevo del modelo 3D tal como queda de verdad: el filo hundido en la madera, el lomo de la cabeza hacia quien lanza y el mango saliendo hacia abajo; recta o un poco girada a cada lado.
- **El hacha (y el arco) en la mano desde el primer lanzamiento:** en la segunda ronda no aparecían hasta lanzar una vez.
- **Dardos clavados a escala:** más pequeños, con la punta en el sitio exacto y la cola algo caída; cada uno con su inclinación y su largo.
- **Truenos grabados** en HACHAS Y ARCO, a juego con el cielo de tormenta.

## Cambios de la v19.2
- **DIANA · TARTAZOS:** el rey refunfuña con su propia voz cuando recibe.
- **DIANA · BOMBEROS:** con tres fuegos o más, de vez en cuando un vecino pide socorro a lo lejos.

## Cambios de la v19.1
- **DIANA · TARTAZOS:** cada personaje se queja con su voz: de mujer la reina, la aldeana y la sirvienta; de hombre los demás.
- **DIANA · DARDOS:** segunda toma del dardo al clavarse y sonido de rebote cuando el dardo falla.

## Cambios de la v19.0
- **DIANA · música en la sala de inicio:** antes de elegir modalidad suena «Ancient Wind» (harumachimusic, Pixabay), suave y en bucle.
- **TARTAZOS · Bonifacio, con los brazos en su sitio:** el personaje que asomaba en cruz es Bonifacio, el mismo del barreño, ahora con su modelo con esqueleto. En los créditos y textos se llama Bonifacio.

## Cambios de la v18.99
- **DIANA · sonidos grabados** en lugar de los sintéticos: la tarta al estamparse (tres tomas), el saco de harina, el dardo en el corcho, el arco al soltar y al volver a tensar, las risas y el «oooh» del público, la ovación del final, el aviso de «¡te pasaste!», las quejas de quien recibe un tartazo, el cristal de la ventana que revienta y el camión de bomberos que llega.
- Las reacciones del público no se pisan: como mucho una cada 2,5 segundos.
- Créditos de los sonidos en `packs/diana/fx/CREDITOS.md` y en los títulos finales.

## Cambios de la v18.98
- **DIANA · TARTAZOS · personajes enteros asomándose:** por los agujeros ya no salen caras recortadas en círculo, sino los personajes 3D de la casa de cintura para arriba (rey, reina, bufón, aldeano, aldeana, Bonifacio, herrero y sirvienta): suben desde abajo o se inclinan desde un lado, se balancean y, si les das, se echan atrás. No se repite el mismo personaje en dos agujeros a la vez.
- **La criada ya no tuerce el cuello:** se vuelve con todo el cuerpo: llega de perfil, queda de frente al dejar la tarta y se va de perfil.
- **El hacha, empuñada:** en primera persona se ve el brazo derecho con guante, brazal y piel sujetando el hacha (ilustración pintada, a juego con el brazo del arco).
- **Viento a la vista:** con el arco, bajo el marcador, un indicador discreto dice hacia dónde sopla y cuánto.
- **Créditos finales:** al acabar cada ronda suben junto a la puntuación, sin tapar los botones: personajes, idea, coworker, referencias e inspiración, música, sonidos y fuentes, y «FIN». En español, inglés y catalán.
- **Detalle:** el rótulo «Elige tu arma en el banco» ya no se queda detrás de la pantalla final.

## Cambios de la v18.97
- **DIANA · el arco va con la mirilla:** al mover el punto de mira, el arco entero lo acompaña y la línea de la flecha, prolongada, pasa siempre por el centro de la mirilla.
- **Las hachas se clavan de canto:** como las ve quien las lanza, con el filo dentro de la madera y el mango hacia fuera; rectas o apenas torcidas en los dos ángulos, nunca tumbadas de perfil.
- **Hachas con el color de la escena:** mango de madera curtida, cuero oscuro y hierro forjado, en lugar del naranja y el gris claro de juguete.

## Cambios de la v18.96
- **DIANA · el arco apunta al centro:** la flecha nace en la esquina de abajo a la derecha, junto a la cara, y apunta al centro de la diana; la pala del arco queda justo a la derecha de la diana y el brazo entra por abajo, así que el perro se ve también con el arco en la mano.
- **Recorte limpio:** fuera el borde verde que quedaba pegado a las plumas, la cuerda y la mano.
- **La flecha sale de la punta:** al soltar, la flecha vuela desde la punta que se ve, no desde otro sitio.

## Cambios de la v18.95
- **DIANA · el arco, visto por los ojos del arquero:** una sola ilustración pintada, sin piezas sueltas: el brazo izquierdo estirado hacia delante empuña el arco y la flecha, entera, se aleja en escorzo desde las plumas (junto a la cara) hasta la punta, que queda debajo de la diana. Acompaña a la mira, respira, se acerca al tensar y, al soltar, baja y vuelve con otra flecha.
- **El perro y el herrero, con el color de la escena:** más cálidos, menos saturados y algo más oscuros, como el atardecer del campamento.

## Cambios de la v18.94
- **DIANA · HACHAS Y ARCO · el arco en primera persona:** ahora se ve lo que ve el arquero, con ilustraciones pintadas: la mano izquierda con guante y brazal empuña el arco, cuya pala entra y sale por arriba y por abajo; la mano derecha sujeta la flecha por el emplumado abajo a la derecha, y la flecha va en escorzo hasta la empuñadura. Sigue a la mira con un poco de retraso, respira, se tensa al mantener pulsado y, al soltar, la cuerda vibra y se monta otra flecha.
- **El perro ya no pasea:** está quieto en primera fila, abajo a la izquierda, con las patas en el suelo. Es el modelo 3D de la casa: mueve la cola a ratos y mira a los lados. Si le das, gime, se esconde y vuelve al rato.
- **El herrero, en proporción:** al estar en primera fila es más grande que el sabio del fondo.
- Ilustraciones del arco generadas con Gemini (Nano Banana) para mediaservi.com; el perro, de Meshy (`juegos/hit3d/perro.glb`, `lib/perro3d.js`).

## Cambios de la v18.93
- **Arreglado el cuelgue al abrir MSGAME (desde la v18.90):** al escribir la dirección, Chrome (ordenador y móvil) empieza a cargar la página por adelantado y oculta. El silencio de la v18.90 contestaba «audio reanudado» sin reanudarlo y la consola lo reintentaba sin fin: la pestaña se quedaba en blanco dando vueltas. Ahora, mientras la página no se ve, esa respuesta espera de verdad a que se vea. Probado con la página oculta al cargar: antes se colgaba, ahora responde y suena al verse.

## Cambios de la v18.92
- **La página no espera a ningún archivo para pintarse:** el silencio al dejar de verse (v18.90) iba en un archivo aparte (`lib/silencio.js`) cargado al principio de la página; si esa petición se quedaba colgada, la pestaña se quedaba en blanco dando vueltas. Ahora va escrito dentro de cada página (consola y juegos), sin pedir nada.

## Cambios de la v18.91
- **Efectos nuevos en la biblioteca común** (`packs/comun/fx/`, recortados y nivelados, con sus créditos de Pixabay en `packs/comun/CREDITOS.md`): motor del coche (bucle, arranque y acelerón), botella, plato, ventana y cristal que se rompen, tres tintineos de cristal, seis gruñidos de esfuerzo, un crujido y un grito (estos dos, reservados: no van en juegos para todos los públicos).
- **DUSTY RUN suena a todoterreno:** el motor ruge en la salida, se oye durante toda la carrera y sube de vueltas cuanto más corres (baja un poco en los saltos); el turbo ⚡ da un acelerón y chocar con el coche patrulla rompe un cristal.
- **CITY RUNNER:** la corredora suelta un «¡hup!» de esfuerzo en algunos saltos y al chocar.
- **PUNTERÍA:** la botella del WESTERN y el plato de tiro de ALPINE se rompen de verdad al darles, y el platillo de GALAXY revienta su cúpula de cristal.
- Nuevo en el motor de sonido: **bucles de efectos** que siguen la partida y se apagan solos en la pausa, al acabar o al salir.

## Cambios de la v18.90
- **Silencio al apagar:** cuando la pantalla deja de verse (tele o proyector en reposo, pestaña en segundo plano, app de la tele cerrada) se calla toda la música y los sonidos al momento, en la consola y en todos los juegos; al volver, suena otra vez lo que sonaba.
- **Aviso en las teles:** abierta en el navegador de una tele o un proyector con sistema propio, MSGAME explica que ahí no puede ir fluida, da los requisitos mínimos y cómo jugar (ordenador por HDMI y el móvil de mando). «Probar igualmente» la abre en su carga ligera. En español, inglés y catalán.
- **Requisitos mínimos** en este README.
- **Fuera las referencias a Google TV y webOS** en la ayuda: las teclas del mando se explican sin atarlas a un sistema de tele.

### v18.89
- **Carátula de RUNAS sin título encima:** su cartel ya trae el título, como los de DIANA y EK CHUAH; cada juego conserva el suyo.
- **RUNAS suena desde la pantalla de inicio:** el arranque tranquilo del tema celta, en bucle y bajito.
- **RUNAS cierra con su música:** al acabar la partida suena entero el final del tema, con el marcador en pantalla, antes de pasar a la clasificación.
- **El sabio, más sereno:** parado ya no gira la cabeza ni se va volviendo hacia cada runa; se queda de tres cuartos mirando al claro (RUNAS y DIANA).
- **Los animales andan hacia delante:** el lobo y el oso de RUNAS y el perro de DIANA iban marcha atrás; en RUNAS cruzan ahora por las losas del claro, no por la orilla.

### v18.88
- **Versión nueva, copia limpia:** la primera vez que arranca una versión distinta, MSGAME vacía lo que tenía guardado en ese equipo y se recarga una vez; así las carátulas, sonidos y fondos nuevos se ven a la primera (antes hacía falta una segunda carga).

### v18.87
- **DIANA · HACHAS Y ARCO, de frente:** el hacha se queda clavada con el filo dentro de la madera, justo donde deja la muesca; el arco se lleva delante, la flecha apunta a la mira y va y se clava recta.
- **Suena a lo que es:** hacha y flecha en madera, golpe de madera si das en la empalizada, los postes o los bancos (y el arma se queda clavada), lona que se rasga si das en una tienda (y queda la raja), tierra si das en el suelo.
- **A ellos no:** si le das al vikingo sabio, su alma sube en un remolino pixelado de aurora y vuelve en una luz cegadora (−500); el herrero cae de lado y vuelve al rato (−300); al perro que cruza por delante de la diana, −200.
- **RUNAS, carátula nueva:** ilustrada, con el vikingo sabio de frente alzando el báculo.

### v18.86
- **RUNAS, escenario nuevo por capas:** un claro de bosque nórdico ancestral junto a un fiordo, montado como un decorado de dibujos animados (cielo, montañas con el agua y primer plano), con falso 3D: lo de detrás se desliza según por dónde anda la varita.
- **Efectos vivos entre las capas:** aurora boreal y nubes por detrás de las montañas, el agua refleja la aurora y ondea, el fuego de los braseros arde, los glifos de los menhires laten y se encienden con cada hechizo, cae nieve, y de vez en cuando un lobo o un oso cruzan por el fondo del claro.
- **Sin Mevi en RUNAS:** los avisos salen como subtítulos, con letra de aire antiguo pero legible.
- **Carátula nueva**, hecha con el escenario y el vikingo del juego.
- **El báculo ya no atraviesa al vikingo:** lo lleva con el brazo abierto, por fuera de la capa y de las piernas.

### v18.85
- **RUNAS, música propia y dinámica:** un tema celta lleva la partida (entrada, bucle y un tramo más intenso cuando llega la primera tormenta) y un tema nórdico épico entra con la última tormenta y cierra con su final. Antes sonaba una música prestada de otro juego.

### v18.84
- **PUNTERÍA · GALAXY:** el astronauta al que no hay que disparar es ahora el modelo 3D de la casa, con esqueleto: flota moviendo brazos y piernas y sale dando vueltas si le das. Va sin insignias en el traje.
- **El vikingo sabio empuña el báculo:** antes el palo le atravesaba la muñeca; ahora lo agarra con el puño cerrado, antebrazo al frente, y lo levanta de verdad con cada hechizo (RUNAS y DIANA).

### v18.83
- **PUNTERÍA · WARFRONT:** fuera la bandera blanca y la paloma; a quien no se dispara es al médico de la cruz roja y a la oca que se ha colado en el frente.
- **PUNTERÍA · GALAXY:** fuera el cometa y la gema; el pulpo ahora está vivo, mueve los tentáculos y se encoge al caer.
- **PUNTERÍA · ZOMBIELAND:** fuera el cerebro.

### v18.82
- **RUNAS, paisaje nuevo:** noche nórdica con cordilleras nevadas, fiordo, abetos y piedras rúnicas, bajo una aurora boreal viva que se mueve por todo el cielo y se refleja en el agua.
- **RUNAS, sin fantasmas:** las runas ya no las trae nadie; caen de la aurora envueltas en su luz, con un reguero de polvo mágico que baja del cielo. El jefe final es ahora la TORMENTA DE RUNAS.
- **El vikingo sabio, vivo:** modelo 3D con esqueleto en RUNAS y en DIANA · HACHAS Y ARCO. Respira, habla con las manos y, en RUNAS, camina hasta ponerse bajo la runa que más aprieta y alza el báculo con cada hechizo. El báculo es una pieza aparte sujeta a la mano.

### v18.81
- **Carteles de reglas:** Zombiella y el zombi del móvil salen también en el cartel de puntos de PALOTERAPIA · ZOMBIES y PUNTERÍA · ZOMBIELAND: cada personaje aparece con su cara, aunque comparta diana con otro.

### v18.80
- **PALOTERAPIA:** los personajes que andan (zombis, espantapájaros, esqueleto, marciano) llegan pisando el suelo, con su sombra; ya no vienen flotando. Lo que se lanza o vuela sigue por el aire.
- **El zombi del móvil, rehecho:** camina con el móvil agarrado con las dos manos y la cabeza gacha, con la pantalla iluminándole la cara; el móvil es una pieza aparte que va sujeta a las manos. Sale en PUNTERÍA · ZOMBIELAND y ahora también en PALOTERAPIA · ZOMBIES.
- **Zombiella, nueva:** la zombi rockera de la chaqueta roja ya tiene esqueleto y anda y cae como los demás; sale en PALOTERAPIA · ZOMBIES y en PUNTERÍA · ZOMBIELAND.

### v18.79
- **MEVILAND · El Carrusel Encantado:** al parar, los caballos quedan siempre al tresbolillo y las cajas del fondo suben por encima de las de delante: la caja de la llave ya no puede quedar tapada.
- **MEVILAND · La Cueva de Cristales, en FÁCIL:** hay que acertar 8 cristales en vez de 12, se encienden de uno en uno, duran más del triple y tocar uno apagado no resta.

### v18.78
- **Sello CLAUDE + MEDIASERVI:** los juegos hechos entre los dos llevan su sello de coautoría: en la carátula, junto al de edad; en el bocadillo que describe cada juego al señalarlo, donde ahora salen también la edad recomendada y los jugadores; y en las fichas de este README.
- **Bocadillo descriptivo para todos:** EL MISTERIO DE EK CHUAH, DIANA, RUNAS y MEVILAND no tenían descripción al señalarlos; ya la tienen, en español, inglés y catalán.
- **Carteles de reglas:** las figuras salen enteras (algunas perdían los pies) y las etiquetas de puntos ya no tocan el borde.
- **BOLERA:** partida corta de 5 turnos por defecto; la de 10, en las opciones del cartucho.
- **MEVILAND · FÁCIL:** dos salas por mundo en vez de tres: la partida de los peques dura un tercio menos.
- **DIANA · FÁCIL:** menos temblor de pulso y, en DARDOS, ya no existe «te has pasado»: el dardo que sobra cierra la partida.
- **PALOTERAPIA y CITY RUNNER / DUSTY RUN:** con temas de más de 124 BPM el juego cuenta a mitad de tempo y suelta como mucho un objeto por pulso, para que el ritmo no se dispare ahora que sigue a la música de verdad.
- **DUSTY RUN:** el arco de salida ya dice DUSTY RUN.

### v18.77
- **DUSTY RUN · todoterreno nuevo, hecho en casa:** el coche se modela por código, sin modelos de fuera: carrocería de superficies lisas en naranja teja, techo, pilares y bajos negros, pilotos traseros en flecha que se encienden, lunas tintadas, alerón, barras de techo, retrovisores, pasos de rueda con aleta y llantas negras de doce radios que giran. Pesa 1 MB menos que el anterior.

### v18.76
- **PALOTERAPIA · globo de tinta:** si lo revientas a tiempo, estalla en gotas que caen y dejan su mancha en el suelo, y el arma queda teñida y goteando unos segundos.
- **Suelos y luces que laten con la música de verdad:** sin micrófono ni fuente en vivo, el juego analiza su propia música (graves, medios, agudos y golpes) en vez de seguir un pulso fijo. Se nota en el suelo de malla de PALOTERAPIA y en todo lo que reacciona al ritmo. En navegadores que no dejan escuchar el reproductor, sigue el pulso de antes.

### v18.75
- **Los juegos estrella, a la vista:** MEVILAND sube a la balda de arriba del videoclub, junto a EL MISTERIO DE EK CHUAH y frente a WONDERWALK; los tres van los primeros en la lista de todos los juegos, en la tira del móvil y en la portada ligera, y Mevi empieza recomendando MEVILAND.
- **Arreglo · accesos directos:** `?juego=wonderwalk`, `krazygolf`, `shateki`, `ekchuah`, `diana`, `runas` y `meviland` abrían el juego de al lado.

### v18.74
- **Arreglo · reglas antes de jugar en WONDERWALK, KRAZYGOLF, EK CHUAH, DIANA, RUNAS y MEVILAND:** tocar el cartel de reglas sacaba del juego en vez de empezar. Ahora el cartel se cierra al tocarlo, con cualquier tecla, con su botón «Jugar» o solo a los 10 segundos (con su barra de tiempo), y el botón de salir vuelve a funcionar.

### v18.73
- **ENCESTA · títulos de crédito al acabar:** en apaisado suben despacio por una columna a la izquierda de la pantalla final; en vertical pasan de uno en uno bajo la línea de «otra partida». No tapan la clasificación, las iniciales ni el QR. En español, inglés y catalán.
- **ENCESTA · STREET:** el balón tiene piel de granos y hay guirnaldas de bombillas también en el muro, a la vista en apaisado.

### v18.72
- **ENCESTA · STREET, de noche:** luz de anochecer con la pista iluminada, asfalto mojado con charcos, rótulo de neón en el muro, guirnaldas de bombillas que siguen el ritmo y se encienden todas al encestar, carteles pegados, bajante, cielo con estrellas y altavoces con aro luminoso. El marcador ya dice STREET.
- **ENCESTA · BALLHOP:** mueble rojo, torres azules y llamas de neón tras el marcador, de la misma familia que la máquina de BASKET.
- **ENCESTA · BASKET:** rejilla lateral más discreta.

### v18.71
- **ENCESTA · modo nuevo STREET:** la canasta sale a una cancha de barrio al anochecer, entre vallas de malla, con muro de ladrillo, zona pintada en el asfalto, farola, neumáticos y un radiocasete cuyos altavoces laten con la música. En el muro salen tus dos últimos murales del modo libre de GRAFFER (se guardan solos en el aparato mientras pintas); si aún no has pintado ninguno, lleva dos grafitis de la casa.
- **ENCESTA · BASKET, máquina nueva:** rampa de goma, mueble rojo, jaula de rejilla con marcos azules y tubos de neón, tablero en arco y cabecera con llamas de neón.
- **ENCESTA · carátula nueva** partida en diagonal: la canasta a un lado y el tablero de aros al otro. El modo se elige en el menú del cartucho: BALLHOP, BASKET o STREET.

### v18.70
- **BASKET · máquina nueva:** balón negro con circuitos de neón, llamas de neón alrededor del tablero, tablero con contorno luminoso y mueble rojo a los lados de la rampa.
- **BALLHOP · la feria alrededor:** a los lados de tu máquina hay ahora dos máquinas de bolas clásicas en 3D. En FÁCIL se lanza con un solo toque: apuntar y lanzar, sin medidor de fuerza.

### v18.69
- **Norma de dificultad · FÁCIL más fácil:** en la BOLERA se lanza con dos pulsaciones (sin el paso del efecto); en KRAZYGOLF el hoyo tira un poco de la bola que pasa cerca; en DIANA · TARTAZOS las caras aguantan más tiempo asomadas.

### v18.68
- **DUSTY RUN · el pinar, a la altura del coche nuevo:** pinos con las ramas marcadas y caídas y troncos redondos, sombras alargadas de los árboles sobre el suelo, matas de hierba, helechos y piedras junto al camino, matorrales con volumen, suelo del bosque con claros de sol y una sierra con bruma al fondo.

### v18.67
- **DUSTY RUN · todoterreno nuevo:** el coche es ahora el modelo 3D propio, en polígonos planos y repintado en naranja teja, con su matrícula y sus luces de freno.

### v18.66
- **El vikingo sabio:** personaje 3D nuevo, con su báculo de runas, que guarda el cristal en RUNAS (gesticula cuando Mevi avisa) y acompaña en DIANA · hachas y arco, junto a las tiendas.
- **Norma de dificultad, segunda tanda:**
  - **PUNTERÍA ALPINE:** ya se puede perder: el lobo o el oso que cruzan el prado sin caer quitan energía.
  - **PUNTERÍA:** si dos blancos se solapan, cuenta el que queda más centrado bajo la mira; los animales de cuatro patas cuentan a todo lo ancho; en ZOMBIELAND DIFÍCIL los zombis llegan antes.
  - **PATOPESCA:** el patito que brilla al lanzar es el que se pesca.
  - **EL MISTERIO DE EK CHUAH** y el **SIMULATOR de KRAZYGOLF** ya siguen el nivel del jugador (tiempo de cada prueba y fuerza del viento).

### v18.65
- **Norma de dificultad · DIFÍCIL justo:** en PUNTERÍA, los que asoman para disparar salen de uno en uno (dos en MEDIO) y en DIFÍCIL se ven al menos 1 s, con la aceleración limitada: ya no hay daños imposibles de evitar. En PALOTERAPIA DIFÍCIL cada acierto devuelve menos energía.

### v18.64
- **Reglas antes de jugar, en todos los juegos:** antes de la partida sale una tarjeta de REGLAS con los dibujos del propio juego: en verde, a qué se dispara (o se golpea, se pesca, se coge) con sus puntos; en rojo, lo que no se toca y lo que resta; y debajo, dos o tres normas cortas (qué quita energía, el oso aguanta tres disparos, al final llega el jefe…). Después, como siempre, la tarjeta de los mandos. En WONDERWALK, KRAZYGOLF, EK CHUAH, DIANA, RUNAS y MEVILAND, tres frases antes de empezar. Se salta con un toque.
- **Norma de dificultad (FÁCIL, MEDIO y DIFÍCIL de verdad distintos):**
  - **PUNTERÍA:** cada nivel fija su tiempo mínimo a la vista, lo que tarda en acelerarse, cuántos blancos caben a la vez, lo que cura cada acierto y la ayuda de puntería (antes eran iguales en los tres y a los dos minutos FÁCIL era como MEDIO). En FÁCIL los que disparan se ven entre 2,5 y 4,5 s, hay 2 a 4 blancos a la vez, cada daño quita 3, no se gasta munición, dar a un amigo resta solo 100 y, entre un amigo y un enemigo pegados, cuenta el enemigo.
  - **PALOTERAPIA:** en FÁCIL los objetos tardan el doble en llegar, hay más margen para golpear y cada fallo quita 2; MEDIO, algo más amable.
  - **CITY RUNNER y DUSTY RUN:** en FÁCIL salen menos muros, más estrechos y más despacio; en MEDIO y DIFÍCIL los premios curan menos, para que la energía baje de verdad.
  - **PATOPESCA:** en FÁCIL basta con apuntar al patito y el pirata resta 50; MEDIO y DIFÍCIL, algo más vivos.
  - **BASKET:** en FÁCIL la meta es menor y casi cualquier fuerza del medidor vale. **SHATEKI:** 9, 7 o 6 corchos según el nivel y, en FÁCIL, los premios caen con menos golpe.
  - **RUNAS:** el ritmo ya no crece sin tope; en MEDIO, 5 vidas; en FÁCIL solo salen las runas básicas y las rayas se reconocen con más holgura.
  - DIANA, RUNAS y MEVILAND enseñan ya el nivel de cada jugador en la consola.
- **Arreglos:** con el dedo, el disparo o el anzuelo salen donde se toca (salían donde se había tocado la vez anterior); en PATOPESCA, apuntar al aro de un patito de delante ya no manda el anzuelo a la fila de atrás.
- **Voces:** interruptor nuevo en los ajustes de sonido, «Voces de los juegos y de Mevi», aparte de la música y los efectos. Calla a Mevi en la portada y a los narradores de MEVILAND y WONDERWALK.
- **PUNTERÍA con los modelos 3D de la casa en lugar de emojis:** botella, lata y gallina en WESTERN; lobo, jabalí, perro, pato, oca, gallina y plato en ALPINE; gema, meteorito y pulpo en GALAXY; cerebro, rata, perro y murciélago en ZOMBIELAND; gato negro, araña y murciélago en HAUNTED; bomba, bandera blanca, paloma y, nuevo, el médico de la cruz roja (no se le dispara) en WARFRONT. El jabalí sustituye al zorro en ALPINE.
- **DIANA · hachas y arco:** arco y flechas nuevos, realistas (madera, cuerda y plumas de verdad), en lugar de los de dibujo.

### v18.63
- **PUNTERÍA ALPINE y WESTERN · el oso de los montes:** un oso pardo en 3D, feroz, que avanza gruñendo con la cabeza baja. Aguanta dos disparos (se frena y destella) y cae al tercero, desplomándose de lado. Por el oso, ALPINE y WESTERN pasan a **+12**.
- **MEVILAND · Montaña Rusa Estelar:** ahora vamos en el asiento de atrás y se ve el primer coche del tren delante, sobre la vía. Sonido de verdad: rodadura que crece con la velocidad, el ta-tac de las ruedas en las juntas, el trinquete de la cadena en las subidas, el siseo del raíl y el viento en las bajadas.
- **MEVILAND · portón del castillo:** al abrirse, los paseantes se apartan a un lado; ya no asoma ninguna cabeza al pie de la vista.
- **KRAZYGOLF · SIMULATOR:** la tarjeta numera bien los hoyos (salía «NaN»); `?modo=sim` abre la elección de recorrido; en la sala inmersiva, el SIMULATOR va solo en la pared frontal, porque su cámara sigue a la bola.

### v18.62
- **KRAZYGOLF · SIMULATOR sin música:** en el campo solo suena el ambiente de pájaros (la música del modo se cambiará). KRAZY y CLÁSICO siguen con su música.

### v18.61
- **Sala inmersiva y todos los controles (primeros arreglos de la norma):**
  - con pantallas de salida abiertas, WONDERWALK, KRAZYGOLF, EK CHUAH, DIANA, RUNAS y MEVILAND ya se ven en las paredes (antes salían en negro);
  - el teclado y el mando de la tele funcionan aunque la ventana activa sea una pantalla de salida, y en la pared frontal también el ratón o el dedo;
  - en los juegos con la cámara en movimiento (CITY RUNNER, DUSTY RUN, WONDERWALK, MEVILAND, SHATEKI y EK CHUAH), el juego sale solo en la pared frontal; si otra pared lo tenía puesto, enseña los turnos y el QR, para no marear.
- **DIANA:** las modalidades y los niveles se eligen con el mando de la tele o las flechas (saltan de tarjeta en tarjeta y OK elige) y con el móvil (la mira señala la tarjeta y el gatillo la elige).
- **CITY RUNNER y DUSTY RUN:** con el teclado o el mando de la tele, ◀ ▶ cambian de carril y ▲ salta.

### v18.60
- **Norma de idiomas en WONDERWALK, KRAZYGOLF, EL MISTERIO DE EK CHUAH, DIANA y RUNAS:** los textos, menús y subtítulos salen en el idioma elegido en la consola, sea cual sea (francés, alemán, gallego, japonés…), con traducción automática que se guarda en el aparato; si se cambia el idioma con el juego abierto, el juego lo sigue al momento. Las voces siguen la norma: catalán con la voz catalana; español y las demás lenguas de España, con la española; el resto, con la inglesa.
- **KRAZYGOLF en inglés y en catalán:** hasta ahora solo hablaba español. Menús, narrador, nombres de los hoyos y de las pelotas, tarjeta y el SIMULATOR entero (palos, campo y avisos), traducidos a mano.
- **Traducción automática más rápida en todos los juegos:** en los juegos que repintan la pantalla sin parar, los textos pendientes de traducir no salían nunca de la cola. MEVILAND también se beneficia.

### v18.59
- **MEVILAND, más fácil para los peques y para jugar con el dedo:**
  - con el dedo, las puertas solo se abren al tocarlas (antes la mirilla se quedaba donde se levantó el dedo y abría sola las puertas nuevas); con ratón, mando o móvil sigue funcionando apuntando y manteniendo;
  - los PUNTOS pasan arriba a la izquierda, más grandes (los tapaban los botones), y cada «+50» vuela hasta el marcador;
  - en un móvil o tableta en vertical, Mevi pide girarlo y el juego espera en pausa;
  - botones 🌐 🔊 ❚❚ de 48 px como mínimo con el dedo;
  - pausa: «▶ Seguir» grande y verde; «🏠 Salir» más pequeño, aparte, y pregunta «¿Seguro?» antes de perder la partida;
  - la cámara rodea la fuente camino del portón (antes la cruzaba por dentro);
  - Sopa de Letras: las letras van repartidas en tres anillos y se ven desde más arriba, sin montarse;
  - Lavadora: apoyada en sus patas con la puerta a media altura (antes se clavaba en el suelo) y, en FÁCIL, calcetines más grandes, más lentos y fáciles de tocar;
  - pergamino de bienvenida: un toque basta para entrar; al acabar de leerlo, Mevi dice «¡Toca el pergamino!» y, si nadie lo toca, sigue sola;
  - el selector de idioma lleva la bandera de cada idioma;
  - Mevi ya no tapa al Señor Brócoli ni el pedestal morado, sale entera en el túnel y el gusano de Caramelos asoma entre los caramelos.

### v18.58
- **Voz de Mevi en español:** «¿Otra música? Cámbiala con el casete» con el acento bien puesto en «CÁMbiala».

### v18.57
- **Voz de Mevi en español, repasada frase a frase:** 7 frases regrabadas (KRAZYGOLF, DUSTY RUN, BALLHOP, WARFRONT, «¡Zum-ba!», «¡Cucú!») y «¡Tachán!» pasa a «¡Hey!», también en el bocadillo.

### v18.56
- **Voz de Mevi en catalán:** tercera pasada a GRAFFER, «Perquè té molts problemes» y «Genial! En provem un altre?» (antes «Que bo!», también en el bocadillo).

### v18.55
- **Voz de Mevi en catalán:** segunda pasada a 8 frases de la sala (GRAFFER, WONDERWALK, SHATEKI, «Zum-ba!», «Perquè té molts problemes», «Que bé que encaixem!» y «Que bo!»).

### v18.54
- **Voz de Mevi en catalán, repasada frase a frase:** 27 frases de la sala regrabadas para que suenen bien (nombres de los juegos como PUNTERÍA HAUNTED, PALOTERAPIA, PATOPESCA, KRAZYGOLF, DUSTY RUN, GRAFFER, WONDERWALK, SHATEKI y WARFRONT; palabras como «bitlles», «millor» o «píxels»; y la entonación de las preguntas y respuestas).
- En catalán, Mevi dice «vinga!» en lugar de «a tope!» y «Epa!» en lugar de «Tatxan!», también en el bocadillo.
- Fuera la frase del nombre del monitor.
- Los bocadillos de Mevi ya no se vuelven a pasar por el traductor (llegaban traducidos).

### v18.53
- **CITY RUNNER y DUSTY RUN, cada uno con lo suyo en la estantería:**
  - al pasar por encima, el globo describe cada juego por separado y lleva su icono (🏃 CITY RUNNER, 🚙 DUSTY RUN);
  - cada caja tiene su etiqueta en la balda con su nombre (antes las dos compartían una con el nombre antiguo).
- La recomendación de Mevi «¿Te va la velocidad? Pisa a fondo en DUSTY RUN» ilumina ya la caja de DUSTY RUN.

### v18.52
- **Mevi habla en la sala:** dice en voz alta sus saludos, consejos, chistes y recomendaciones en español, inglés y catalán (la misma voz que en MEVILAND). Con los idiomas de España (gallego, euskera…) habla en español y con el resto en inglés; los bocadillos siguen saliendo siempre, en el idioma de la consola, para quien no oye bien. En los chistes, el remate llega tras la pausa, a la vez que en el bocadillo. Con el sonido apagado no habla, y si se apaga mientras habla, calla al momento.
- **El trío estrella:** una de cada dos recomendaciones de Mevi es para EL MISTERIO DE EK CHUAH, MEVILAND o WONDERWALK, con frases propias (y empieza por ellos), y la caja de la que habla se ilumina.
- **Recomendaciones con su caja:** desde la de WARFRONT, la caja que se iluminaba no era la del juego recomendado; ahora cada una ilumina la suya. Nueva recomendación para RUNAS.
- **Sin conexión:** el modo feria guarda también la voz de Mevi.

### v18.51
- **MEVILAND:**
  - **Selector de idioma 🌐** en el menú, junto a la voz y la pausa (también en la pausa): todos los idiomas de la consola. Dentro de MSGAME cambia también el idioma de la consola.
  - **Rótulos traducidos aunque la traducción llegue tarde:** los nombres de las puertas y los demás letreros se repintan en cuanto llega.
  - **Nadie atraviesa nada:** la ardilla salta solo por caminos despejados; los paseantes bordean la fuente, las farolas, los árboles y a los demás (se apartan a su derecha si alguien les corta el paso); Mevi tampoco se mete en la fuente ni en nadie.
  - **Salida de los túneles:** un portal en pie con una superficie de luz que ondula como el agua y se agita al acercarse; se cruza andando y su luz llena la vista (ya no hay destello blanco). Cada tierra tiene el suyo: aro de plata con cristales (Fantasía), aro de dos colores con relojes (Absurdo), aro de caramelo con golosinas (Golosinas) y aro rojo con bombillas que corren (Feria).

### v18.50
- **Norma de idiomas (para todos los juegos):**
  - **Textos y subtítulos en el idioma de la consola**, sea cual sea. Español, inglés y catalán van traducidos a mano; el resto, con traducción automática que se guarda en el aparato y, sin conexión, deja el texto en inglés (o en español para las lenguas de España).
  - **Voces:** catalán con la voz catalana; español, gallego, euskera y demás lenguas de España, con la española; el resto del mundo, con la inglesa.
  - Pieza común `lib/idioma.js` para que cada juego lo aplique.
- **Consola:**
  - lo que salía en inglés con los idiomas traducidos (PLAYERS, 1 PLAYER, TURNS, «CAR») ya sale traducido;
  - lo que se ve se traduce antes que el resto, y las lenguas cercanas al español se traducen desde el español;
  - los nombres por defecto («Jugador 1») van en el idioma elegido.
- **MEVILAND:**
  - todo traducido (menús, pergamino, subtítulos de Mevi y pie) y Mevi habla con la voz que toca;
  - cada idioma trae su bandera (gallega, ikurriña, francesa, alemana, japonesa…); en catalán ondean dos senyeras;
  - **el portón del castillo se abre de verdad:** al abrirse las hojas se ve la plaza interior, con la fachada de la sala gótica, el balcón con los reyes saludando, pendones, antorchas y el pueblo esperando, y se entra andando.

### v18.49
- **MEVILAND · banderas por idioma.** En catalán ondean dos senyeras; en inglés, la mixta británica y estadounidense; en español, la española. Si se cambia el idioma en la consola o en AJUSTES con el juego abierto, las banderas cambian al momento.

### v18.48
- **MEVILAND · la bandera sigue al idioma también dentro de MSGAME.** El idioma elegido en la consola ahora cambia la bandera de la izquierda del castillo: la española en español, la británica y estadounidense en inglés y la del reino de Mevi en catalán. Antes, dentro de MSGAME salía siempre la del país del aparato.

### v18.47
- **MEVILAND · Mevi estrena voz.**
  - **La misma voz en los tres idiomas:** Mevi habla en español, inglés y catalán con una voz nueva, más natural y con el mismo tono en todos.
  - **Catalán revisado frase a frase:** «Hey! Com esteu?» para saludar, «Una porta condueix a l'última sala», «La Copa Daurada» y «Espereu! I si tot el parc fos… una bola de neu?»; y se han corregido las palabras que se pronunciaban mal.
  - **Llaves:** «¡Llave Estelar del Absurdo!» y «Clau Estel·lar de l'Absurd!» (antes «de Absurdo»).

### v18.46
- **MEVILAND · la bandera sigue al idioma.** Al cambiar de idioma en el menú, la bandera de la izquierda del castillo cambia con él: española (o la del país hispanohablante del visitante) en español, la mitad británica y mitad estadounidense en inglés y, en catalán, la del reino de Mevi junto a la senyera, que ondea siempre a la derecha. Antes mandaba el idioma con el que se había abierto el juego.

### v18.45
- **MEVILAND · repaso sala a sala.**
  - **Sopa de Letras:** la cámara mira dentro de la olla, así que se ven todas las letras (antes el borde tapaba las de delante); el vapor ya no deslumbra.
  - **Nevera Gigante:** azules más hondos, sin blancos que deslumbren; el hielo es más transparente y lleva las aristas marcadas, y lo que hay dentro es más grande y se ve.
  - **Montaña Rusa Estelar:** se ve el morro de la vagoneta, con sus bombillas, y Mevi va dentro a tu lado (antes parecía flotar junto a la vía).
  - **Carrusel:** los regalos que tapan la llave, a su tamaño.
  - **Finales de Guardianes y Copa de Oro:** el reino llena las gradas del patio del castillo.

### v18.44
- **MEVILAND · se entiende a Mevi.**
  - **Mezcla:** mientras Mevi habla, la música y el ambiente bajan a un tercio y vuelven al acabar (también en el desfile y en los menús). La música de los menús y la del desfile suenan algo más bajas, y los cohetes, menos fuertes.
  - **Voz más clara y con más cuerpo:** todas las frases regrabadas con más presencia y más volumen.
  - **Catalán:** Mevi habla ahora con una voz catalana nativa.
  - **Carrusel:** la llave es más grande, brilla más y late mientras se enseña; y se enseña un poco más de tiempo.

### v18.43
- **MEVILAND · voz, música, logo y carátula.**
  - **Mevi tiene voz propia, grabada:** una voz de niña en español, inglés y catalán para todas sus frases y para leer el pergamino de bienvenida (la pluma escribe a su paso). La voz del navegador queda solo de respaldo. La música baja un poco mientras habla.
  - **Música:** un tema de metales en los menús y un tema de circo para el Gran Desfile, que dura lo que su música y termina con su último golpe.
  - **Logo de MEVILAND:** letras de piedra en arco, con filete de oro y volumen, en los colores del reino. Es el mismo en la carátula, en el menú y en el pergamino.
  - **Carátula nueva**, con la gran plaza de la muralla al atardecer; el título va arriba y ya no tapa a Mevi.
  - La plaza se llama ahora **Gran Plaza de la Muralla**.
  - **Personajes:** solo los de la casa, todos del mismo estilo. Los paseantes siguen circuitos despejados y andan sin tirones. Nadie se queda en pose de T.
  - **Gran Desfile:** pirotecnia de verdad (estela, palmera, fogonazo y estallido). El palco real es una logia gótica que da a una sala con fondo (tapiz, vidrieras, lámpara de velas y tronos): los reyes salen por el arco, se asoman a la balaustrada y saludan. Bonifacio aplaude desde el público y el pretendiente mira el desfile a un lado, entre la gente.
  - **Público del mismo estilo que los personajes:** el relleno de las gradas son ahora los personajes 3D de la casa retratados con otra ropa, otros tonos de piel, otro pelo y otros tocados (sombreros de paja, boinas, velos, tocas, coronas de flores), con niños entre los mayores. Ya no hay salto entre la primera fila y el fondo.

### v18.42
- **MEVILAND pasa de parque a reino: «el reino de fantasía de Mevi».**
  - **Pergamino de bienvenida** al empezar, escrito a pluma, con firma de Mevi y sello de lacre.
  - **La gran plaza de la muralla, al atardecer.** La plaza es ahora la de una fortaleza: muralla de sillería, portón del castillo en el centro con sus dos torres, y las cuatro puertas de los mundos abiertas en la propia muralla, de madera con herrajes y un detalle de cada mundo, con su rótulo de tablón encima. Cada puerta tiene su magia de polvo de luz, distinta en cada mundo. Tras el portón se alza el Castillo de las Estrellas en lo alto de su cerro, inspirado libremente en el Castell de Montsoriu (Montseny): tres recintos amurallados y la torre del homenaje redonda.
  - **Hora dorada y luces que se encienden.** Los exteriores van en hora dorada o al atardecer, con colores de valor medio (nada de blancos que deslumbren en proyección). Faroles de aceite, antorchas y ventanas se encienden uno tras otro al llegar a cada sitio, y la tarde avanza con cada Llave Estelar hasta la noche del final.
  - **Detalles del reino:** estatua de bronce de Mevi, coronada, en la fuente; farolas de forja con llama y un pendón con la M gótica dorada; ventanas geminadas con vidriera; banderas que ondean (la catalana y la del visitante, según la región o el idioma del dispositivo, sin consultar ningún servicio externo); nubes, una bandada de aves, la ardilla de WONDERWALK, dos soldados de guardia y paseantes de las historias de Mevi.
  - **Mevi es un personaje más del mundo:** camina a vuestro lado, pisa el suelo y da sombra. Todos los personajes con esqueleto se asientan en el suelo midiendo sus pies ya animados.
  - **Mundos con tres salas encadenadas, también en Fácil.** Se entra por un túnel corto que se recorre andando en primera persona, decorado según el mundo, y al salir se desvela el mundo. Al superar una sala no se vuelve al patio: se pasa a un muro decorado con dos o tres puertas donde elegir (cada muro es distinto), con puertas trampa en Medio y Difícil y una puerta sorpresa en Fácil.
  - **Dos salas nuevas:** Las Galletas Gemelas (parejas, en Golosinas) y La Caseta de Tiro (dianas doradas sí, moradas no, en la Feria).
  - **Las Mevis del espejo están dentro del espejo:** se ven tras el cristal, recortadas por el marco.
  - **Gran Desfile de verdad:** al abrir el portón se entra al patio del castillo, de noche y en fiestas. Los reyes saludan desde el palco, el público llena las gradas y la comitiva pasa por la calle con sus carrozas, todos pisando el suelo. Preparado el hueco para la música del desfile.
  - Probado con partidas completas en Fácil y Difícil. Pendiente: la voz grabada de Mevi (sigue la del navegador).

### v18.41
- **Juego nuevo: MEVILAND · el parque mágico de Mevi.** Un parque temático en 3D que se recorre en primera persona con Mevi de anfitriona: habla con subtítulos y voz, señala, salta y celebra cada acierto.
  - **Plaza de Mevi:** fuente con estatua, cuatro arcos (uno por tierra) y el Gran Portal con sus cerraduras de estrella. Se elige apuntando: mantener la mirilla sobre un arco o una puerta (o tocar).
  - **Cuatro tierras y diez pruebas:**
    - Fantasía: la Biblioteca Voladora (atrapar libros con alas), la Cueva de los Cristales (tocar cada cristal cuando brilla) y la Sala de los Espejos (encontrar a la Mevi impostora).
    - Absurdo: la Nevera Gigante (derretir bloques de hielo apuntando), la Lavadora Cósmica (calcetines del color pedido) y la Sopa de Letras (letras en orden).
    - Golosinas: el Campo de Caramelos (repetir la melodía) y el Río de Chocolate (pescar los caramelos del color pedido).
    - Feria: la Montaña Rusa Estelar (en vagoneta, tocando estrellas) y el Carrusel Encantado (seguir la llave entre los caballitos).
  - Cada tierra tiene su guardián (Profesor Búho, Señor Brócoli, Gusano de Gominola, Chef Fantasma y el Maestro de Ceremonias), su cielo, su decorado y su música, que se hace en el momento y marca el ritmo de las luces.
  - **Fácil:** 2 Llaves Estelares. **Medio:** 3 llaves y puertas trampa. **Difícil:** 4 llaves, dos pruebas por tierra, menos tiempo y una mutación a mitad de cada prueba que lo acelera todo.
  - **Cuatro finales:** el Gran Desfile, los Guardianes de las Estrellas, la Copa de Oro y uno secreto (en Difícil, encontrando los cuatro patitos astronautas escondidos).
  - Se juega con el ratón, tocando la pantalla o con el móvil como mando (mirilla y botón «Toca»), de 1 a 4 jugadores, en español, inglés y catalán. Para todas las edades (+3).
  - Su carátula está en la estantería del videoclub y se abre también con /meviland/ o ?juego=meviland.

### v18.40
- **El Misterio de Ek Chuah (borrador) · subtítulos y textos nuevos.**
  - Cada vídeo lleva su diálogo subtitulado, sincronizado con el segundo exacto de la escena, en una caja oscura con filete dorado abajo en el centro y el nombre de quien habla. Solo se ve mientras alguien habla y se retira cuando toca apuntar, para no tapar el blanco. Con el móvil de pie va debajo del vídeo.
  - Textos de la aventura revisados (título, elección de guía, instrucciones de cada prueba, reintento y final), en español, inglés y catalán.
  - Los dos arcos llevan su nombre mientras se elige camino, cada vasija equivocada dice cuál es (la del agua o la de la luna) y el rango final depende de la ruta seguida.
  - Corregido: al pasar de una prueba a la siguiente, el vídeo anterior podía dejar el blanco activo antes de tiempo.

### v18.39
- **Juego nuevo: RUNAS · la magia de Mevi.** Las sombras bajan a por el cristal de Mevi, cada una con sus runas (raya, palo, uve, tejado, círculo y rayo). Se dibuja la runa en el aire y todas las sombras que la llevan se deshacen a la vez; las combinaciones suman combo. Dos veces por partida llega el Señor de las Sombras, con una fila de runas que hay que dibujar en orden. Al llenar la barra, la supermagia: los dos brazos arriba delante de la cámara (o el botón del móvil, o la barra espaciadora) limpian la pantalla.
  - Se juega con la mano (juntar pulgar e índice y dibujar), con el móvil (mantener el botón y moverlo) o con el ratón o el dedo. Con la cámara juegan hasta 4 a la vez, cada mano con su color.
  - Los jugadores se ven dentro de la pantalla como espíritus de luz (su esqueleto en neón), nunca su imagen.
  - Tres niveles (fácil, normal y difícil), Mevi explica qué hacer en cada momento, música de PUNTERÍA HAUNTED y textos en español, inglés y catalán.
- **Cámara nueva para todos los juegos:** el reconocimiento de manos y cuerpo pasa a MediaPipe Tasks Vision 1.2.3 (el de 2023 ya no se mantenía), alojado en la propia app: funciona sin internet, también con el «modo feria», y usa la tarjeta gráfica si la hay.
  - Sigue hasta **4 manos** (antes 2): cuatro jugadores con la mano a la vez.
  - **GRAFFER y la BOLERA ya se juegan con la mano:** el pellizco es «mantener» (pintar mientras juntas los dedos; coger la bola, balancear y soltarla al abrirlos).
  - El modo feria guarda también la cámara y RUNAS.

### v18.38
- WONDERWALK: los dos ladrones del cuento (página 1, escabulléndose por el bosque) ya no van agachados ni llevan los sacos que flotaban separados de ellos: andan normal mirando a los lados. El ladrón de reserva (si el modelo 3D no llega a cargar) tampoco lleva saco.

### v18.37
- **Mevi nueva, en alta calidad:** regenerada de cero (Meshy 7.1, a partir de su imagen oficial) con la cara lisa y vuelta a riggear en Mixamo; conserva todas sus animaciones. Los ojos y la boca ya no vienen pintados en el modelo: los pone el juego desde una hoja de expresiones (ojos de estrella, raya de parpadeo, ojos felices y sorpresa; boca cerrada, entreabierta, abierta y en O), dentro del propio sombreado, con su misma luz y sin pegatinas. Pelo azul marino, como en la imagen original.
- Sala: Mevi parpadea (la estrella se cambia por una raya un instante) y mueve la boca mientras escribe sus bocadillos. Lo mismo en la cinemática del cartucho.
- WONDERWALK: la Mevi de los bocadillos, la de la portada y la del paseo son la nueva; parpadea, habla con la boca y en la fiesta pone ojos felices.
- Sala: el teléfono rojo suena con un timbre de teléfono antiguo de verdad (Freesound 245445, CC0); si no carga, el timbre sintético de siempre.
- DIANA: el hacha se ve en primera persona agarrada de frente, apuntando a la diana, y el dardo en la mano también apunta a la diana. Los dardos y las flechas, en el aire y clavados, se ven desde detrás y rectos, con las plumas en cruz (imágenes sacadas de los modelos 3D).
- WONDERWALK: los ladrones encapuchados ya no se quedan en el sitio moviendo los pies: caminan de verdad por el sendero hacia Mevi, mirando a un lado y a otro. Fuera el objeto robado que se pintaba flotando suelto a su lado.
- WONDERWALK: de la puerta del castillo a la puerta secreta suena la parte central de la música del paseo (del 1:26 al 3:04), que no se usaba; antes ese tramo se quedaba casi en silencio.

### v18.36
- Vuelven las dos marcas de las carátulas: cuántos juegan abajo a la izquierda y el sello de edad por colores abajo a la derecha (verde +3, lima +7, ámbar +12 y rojo +18). La pegatina única de la v18.35 se retira porque se entendía peor.
- Los títulos, variantes y lemas se quedan por encima de las dos marcas: ninguna pisa ya un rótulo o un cartel. El sello de la carátula es algo más pequeño y va más pegado a la esquina.
- BEAT RACER se separa en dos juegos con nombre propio: **CITY RUNNER** (la corredora, con la letra de BEAT RACER) y **DUSTY RUN** (el todoterreno, con letra de rally, colores de tierra y nubes de polvo). Nuevos nombres en carátulas, cartuchos, menús, consola, récords, mando del móvil y textos.
- PALOTERAPIA COLECCIÓN lleva el logo de la saga (el del bate) con la palabra COLECCIÓN en una cinta, como las demás carátulas de PALOTERAPIA.
- WONDERWALK: en los bocadillos de diálogo habla la Mevi 3D, que parpadea y abre y cierra la boca mientras dura el texto.
- WONDERWALK: Mevi ya pisa el suelo (flotaba medio cuerpo por encima), lleva la varita siempre a media altura apuntando al frente, y en la portada sale también la Mevi 3D, que saluda, en lugar de la imagen fija. El ladrón encapuchado tiene algo de luz propia para que se distinga de noche.

### v18.35
- Pegatina nueva de juego (diseño de Josep): una sola placa morada con cuántos juegan y la edad recomendada, abajo a la derecha de cada carátula y de la etiqueta de cada cartucho. Sustituye al «1–4» de la esquina izquierda y al sello cuadrado de edad. Iconos «display_group» y «child_care» de Material Symbols (Apache-2.0).
- Carátulas y etiquetas: los títulos, variantes y lemas de la parte de abajo suben para que la pegatina no los pise.
Icono de pestaña y de app: el isotipo original de la app, con su color. El icono en estilo de placa de noviembre de 2026 se retiró el 29-11-2026 por decisión de Josep.

### v18.34
- WONDERWALK · Mevi en 3D: la protagonista es ahora el modelo 3D con esqueleto (el mismo de mediaservi.com) en todo el juego: camina, espera, apunta con la varita al frente, levanta el brazo con cada rayo y baila en el banquete. Conserva la varita en la mano y la mochila a la espalda.
- WONDERWALK · camino a la puerta secreta: Mevi y la hechicera ya no se deslizan a toda velocidad; van andando a ritmo normal y la escena se ve a vista de dron, por encima de sus cabezas, con el castillo de fondo. Se han quitado los dos pinos que crecían justo en ese paso.
- WONDERWALK · Adalés y su pretendiente, como Romeo y Julieta: él la llama desde el pie de la muralla, se hablan por gestos y se lanzan corazones y besos que vuelan de uno a otro. El balcón de Adalés tiene ahora suelo y baranda de piedra.
- WONDERWALK · soldado rubio de la puerta: cara limpia (fuera las púas negras junto a los ojos y las grietas; ojos ovalados, piel lisa con su rubor) y sombreado suave.

### v18.33
- DIANA · AL BARREÑO: la ardilla ladrona se dibuja ahora desde su modelo 3D, animada (salta con la cola ondeando) y a buen tamaño; se lleva la bola abrazada.

### v18.32
- PUNTERÍA ZOMBIELAND: el zombi del móvil ahora es el chiste que tocaba: el adolescente que anda con la cabeza gacha, mirando fijamente el móvil encendido que sujeta delante de la cara. Ni al caer lo suelta.

### v18.31
- PUNTERÍA ALPINE: si le disparas al abuelo suena la sirena de la policía y pierdes 500 puntos. El águila de emoji pasa a ser el cuervo 3D que vuela y grazna. El jabalí (una cabeza suelta) se sustituye por un zorro en 3D, y el lobo también pasa a 3D (modelos CC0 de Quaternius).
- DIANA · AL BARREÑO: la ardilla ladrona es más grande, claramente mayor que la bola.

### v18.30
- DIANA · AL BARREÑO: la ardilla pasa ahora en primera línea, del tamaño de la bola: si tardas en tirar, viene a por ella y se la lleva (−1 bola); si tiras antes de que llegue, se asusta y huye. El cuervo ya no vuela hacia la cámara: se aparta revoloteando y vuelve a posarse. El chapuzón suena mucho más fuerte. La vuelta de Bonifacio al asiento queda tapada por un destello del sol de la tarde.

### v18.29
- PUNTERÍA: perro nuevo en 3D animado (modelos CC0 de Quaternius) en lugar de los dibujos anteriores: un shiba en WESTERN y un husky en ZOMBIELAND y ALPINE (donde antes era un emoji). Corre, se asusta y cae como antes.

### v18.28
- DIANA · AL BARREÑO: fuera el perro, que se veía gigante. En su lugar, una ardilla a su tamaño real junto a la familia: cruza la feria a saltitos y se para a mirar erguida.

### v18.27
- Sala: la cinemática de la primera elección queda así: zoom al juego en la estantería; corte a primer plano, donde las manos de Mevi cogen la caja, la abren y sacan el cartucho; corte a las manos delante de la consola, que meten el cartucho (¡clac!); y la tele. El cartucho ya no vuela solo y nada se estira ni atraviesa la caja.
- PUNTERÍA ZOMBIELAND: nuevo zombi adolescente que no suelta el móvil (3D animado, anda y cae), en el lugar del tercer zombi.

### v18.26
- Sala: la primera vez que eliges un juego, la cinemática ya no estira el brazo de Mevi hasta el estante ni sostiene la caja en el aire. Ahora son tres viñetas tipo cómic, con corte seco y un destello breve: la caja sale sola de su hueco, se abre en la mesa y el cartucho sube en primer plano. Después la mano lo mete en la consola y la cámara va a la tele, como antes.
- PUNTERÍA ALPINE: el abuelo sale de casa, pasea por el prado entre sus ocas, se para a mirar y se vuelve (comprobado en partida).

### v18.25
- Sala: PUNTERÍA COLECCIÓN y PALOTERAPIA COLECCIÓN (COLLECTION / COL·LECCIÓ según el idioma), un cartucho por juego que reúne todas sus variantes (se elige en Opciones), con carátula de cartel de película con un protagonista por variante; ocupan dos huecos de repetidos. Sello de edad también en las carátulas. Mevi mueve la boca al hablar y parpadea a ratos. El teléfono rojo suena como uno de los 80 al pasar por encima. El brazo de Mevi en las baldas bajas se ve corto.
- DIANA · AL BARREÑO: caseta y tonel con la luz del fondo, sin huecos en el borde, sin el Bonifacio recortado al cargar; el cuervo vuela hacia la cámara y tapa la vuelta de Bonifacio; pajarillos al fondo y un perro que pasea y ladra.
- DIANA · HACHAS Y ARCO: armas tumbadas en el banco con sombra, muesca al clavar y el arma se desvanece, hacha de frente, el herrero lleva las armas en la mano y las deja en el suelo. Primera persona en todos los modos (mango del hacha, arco, dardo, tarta, bola y la manguera que apunta a las ventanas). TARTAZOS: la sirvienta anda de verdad y te mira.
- KRAZYGOLF: nueva flecha de tiro, nueva portada y la foto de familia en sepia en el marco del despacho.
- PUNTERÍA: el enemigo que te dispara hace fogonazo y suena su disparo; los hombres sueltan un «¡agh!» corto al recibir. ALPINE: se cazan lobos y jabalíes; patos, ocas, gallinas, el perro y el granjero restan.
- SHATEKI: por defecto se juega a puntos; los premios reales con existencias se activan en Opciones. Arreglado el emoji doble del premio.

### v18.24
- DIANA: las armas ya son 3D (modelos de Meshy): hacha, arco y flecha en el banco y en vuelo, dardo, tarta, huevo y saco de harina, y la manguera de BOMBEROS abajo, de donde sale el chorro. Si no han cargado aún, se ven los dibujos de antes.

### v18.23
- DIANA · TARTAZOS: la sirvienta ya es 3D. Entra andando por la derecha con la tarta en las manos, la deja en la punta de la mesa y se vuelve, sin tapar las caras.

### v18.22
- DIANA · AL BARREÑO: toda la familia regenerada en alta definición como Sonia (Josep, Jaume, Roser y Héctor, textura 2K). Héctor lleva en la camiseta la carita de mediaservi en gris en lugar del logo de One Piece.

### v18.21
- DIANA · AL BARREÑO: Sonia de la familia, regenerada en alta definición (modelo nuevo con textura 2K en lugar de 512): cara, gafas y blusa nítidas, con su paseo y su mirada alrededor.

### v18.20
- PUNTERÍA con capas de ambiente: WESTERN con polvo que arrastra el viento y plantas rodadoras, ALPINE con vilanos al aire y bandadas lejanas, GALAXY con estrellas que titilan y estrellas fugaces, HAUNTED con niebla baja que se arrastra (WARFRONT y ZOMBIELAND ya tenían humo).
- Sala: al coger un juego de cualquier balda, el brazo de Mevi entra por el borde junto a la mano y nunca cruza la pantalla.
- DIANA · AL BARREÑO: el cuervo en vuelo, del mismo tamaño que posado (antes encogía a la mitad). Bonifacio y el cuervo apoyados justo sobre la tabla, y el herrero recortado por el canto inclinado del mostrador.
- DIANA · HACHAS Y ARCO: el herrero, en primer plano abajo a la derecha; al elegir arma recorre el banco y retira la que no se usa, y con «OTRA VEZ» las vuelve a colocar. La diana se limpia con una ráfaga de viento y un halo dorado de los dioses que tapa la vista; al pasar, ya no queda nada clavado.

### v18.19
- Sala: Mevi ya no se teletransporta de un lado al otro: se va andando por el borde de la pantalla y, al cabo de unos segundos, se asoma detrás de la mesa por ese mismo lado (y al revés); para cambiar de lado cruza andando. Mevi asomada detrás de la mesa ya no sale más grande que delante (la perspectiva manda); al coger un juego de las baldas bajas ya no se ve un brazo larguísimo cruzando la pantalla; el cubo de Rubik abre AVHUB en una pestaña nueva.
- DIANA · AL BARREÑO: el herrero del puesto, a escala: la cabeza queda por debajo del toldo. Bonifacio, bien sentado sobre la tabla (antes parecía flotar). El cuervo se posa en la tabla, a la izquierda de Bonifacio, y sale volando un momento cuando el asiento cae. Si le das un pelotazo al herrero, te grita «¡EH, TÚ!» y te devuelve la bola: viene hacia ti hasta llenar casi toda la pantalla, con golpe y temblor.
- DIANA · DARDOS: las pizarras nunca se salen: cuando se llenan, se borra la línea de arriba y las demás suben.
- DIANA · HACHAS Y ARCO: el herrero espera junto a la tienda de la derecha mientras se tira, de pie en el suelo con su sombra y con movimiento propio (mira alrededor, anda); fuera el indicador del viento (ya lo dicen las hojas).

### v18.18
- DIANA · HACHAS Y ARCO: con «OTRA VEZ» entra el herrero, arranca de la diana una a una las hachas y flechas clavadas y se va; mientras limpia no se lanza. Clima: hojas y polvo que vuelan con el viento (la misma dirección y fuerza que desvía la flecha) y relámpagos lejanos en la zona clara del cielo, con truenos que suenan más fuertes cuanto más se acerca la tormenta.
- DIANA · DARDOS: cada ronda se apunta con tiza en las dos pizarras de la pared (ronda y tanto a la izquierda, lo que queda a la derecha tachando lo anterior), con el chirrido de la tiza.
- Arreglado: al pasar de HACHAS a DARDOS, las hachas y flechas ya no se quedan clavadas en la diana nueva.

### v18.17
- Sonidos reales en lugar de los sintéticos en todos los juegos: fallo cómico, campanita de acierto, pop, golpe de aire, choque, público, quejido, mordisco, alarma, montar el arma, plaf, esposas y caja registradora (Freesound, CC0), y monedas, premio y explosión (bundle GDC 2026 de Sonniss, libre de derechos).
- PUNTERÍA: los animales y la gente suenan al darles (gallo, águila, pato, oca, perro, gato, paloma, grito de hombre y de mujer). WARFRONT: ráfagas de ametralladora del helicóptero jefe, fusil cuando te disparan, explosiones al volar el jeep, el avión o el helicóptero y sirena de ataque aéreo al llegar el jefe.
- DIANA: la flecha y el hacha se clavan con su sonido, el huevo se rompe, el chapuzón del barreño suena a agua de verdad, y en BOMBEROS el fuego crepita, la manguera suena y la sirena es la de un camión de bomberos.
- DIANA · AL BARREÑO: la familia ya no se cruza ni se funde (cada uno guarda su distancia, elige sitios libres y, si va a chocar, se para y busca otro camino); fuera los feriantes dibujados: atiende el puesto de la derecha el herrero en 3D de WONDERWALK.

### v18.16
- BOLERA con sonidos de verdad: la bola rodando (dura lo que su tirada y suena más aguda cuanto más rápida), el golpe de cada bolo (cada uno un poco distinto) y el strike. Grabaciones de Pixabay (freesound_community).
- BOLERA suena con TRONIK FM: temas al azar, uno tras otro y sin fin.
- Las pantallas de la BOLERA son como teles: cada una cambia a su ritmo con un chispazo de estática, nunca hay dos iguales a la vez, la de al lado procura ser de otro tipo y alternan vídeos de partidas de MSGAME (sin sonido) con carátulas, récords y Mevi. En la carga ligera, sin vídeos.
- DIANA · AL BARREÑO: el cuervo, a escala con la escena; el fondo cobra vida: farolillos que respiran, el tiovivo con su corona de bombillas que corren, la noria girando sus luces, ventanas encendidas, algún destello y feriantes atendiendo los puestos.
- DIANA · AL BARREÑO: si le das al cuervo, grazna, da un salto soltando plumas y pierdes una bola (te lo dice). El ambiente de fondo es ahora el paseo del parque que eligió Josep (freesound_community, Pixabay), en bucle sin corte.
- Arreglado: con «OTRA VEZ» a media caída, Bonifacio empezaba en la postura de caer; ahora vuelve a estar sentado.

### v18.15
- El cuervo que vuela es ahora el mismo cuervo realista del barreño (generado en Meshy con las alas abiertas) con un aleteo por código de 12 posturas (las alas suben y bajan doblando las puntas y el cuerpo acompaña), visto de tres cuartos y con luz de atardecer; en DIANA y en PUNTERÍA WESTERN.

### v18.14
- DIANA · AL BARREÑO: el cuervo se lleva en el pico la misma bola amarilla que has lanzado (antes, una roja).
- Si la bola le da a alguien de la familia: «¡ay!» (el sonido de Josep), se para y se gira hacia ti, y resta 50 puntos (¡AY! / OUCH! / AI!).

### v18.13
- DIANA · AL BARREÑO, todo en 3D: la familia es ahora 3D de verdad (`juegos/diana/fam-*.glb`, andar y mirar de Mixamo) en una escena con la cámara a la altura de los ojos y el horizonte del fondo, así la perspectiva cuadra sola (los de lejos, pequeños; los de cerca, grandes) y cada uno gira hacia donde camina.
- Bonifacio: piel del cuello y la cara alisada y el cuello gira la mitad (sin pliegues). La caída, rehecha: el «twiiing» del muelle al soltar el asiento, cae por su peso agitando los brazos, al tocar el agua el chapuzón (golpe sordo, chapoteo y gotas que vuelven a caer) con gotas de agua con brillo, ondas y burbujas que revientan; sale secándose la cara y trepa otra vez al asiento.
- El cuervo grazna: en el barreño al lanzarse a por la bola y, posado, de vez en cuando; en PUNTERÍA WESTERN al entrar y al acertarle.
- Ambiente de feria de fondo en el barreño (gente y puestos, el sonido que dejó Josep), en bucle por debajo de la música.

### v18.12
- El cuervo 3D sustituye al águila provisional: en DIANA · AL BARREÑO está posado en el tejado de la caseta (mira alrededor y picotea, con luz de atardecer) y, si apuntas a Bonifacio, baja aleteando, se lleva la bola en el pico y vuelve; en PUNTERÍA WESTERN cruza volando con aleteo y, si le das, cae dando vueltas. El cuervo posado lo generó Meshy (imagen de Nano Banana Pro → 3D) y el que vuela es el de `comunes` con aleteo por código.

### v18.11
- DIANA · AL BARREÑO: Bonifacio es ahora el modelo 3D de verdad (three.js con su esqueleto de Mixamo, `juegos/diana/bonifacio.glb`): animaciones fluidas a la velocidad de la pantalla con fundidos (charla, aplauso burlón cada rato y caída), luz de golden hour, y al acertar cae de espaldas con gravedad dentro del agua y luego vuelve a subir al asiento. Si el 3D no carga, sale la imagen de antes.
- La familia pisa solo por las dos zonas de suelo que marcó Josep (`diana-fondo-sunk-path.jpg`): delante de los puestos de la izquierda y entre el tiovivo y los puestos de la derecha, sin salirse al caminar, con el tamaño ajustado a la profundidad.

### v18.10
- DIANA · AL BARREÑO: Bonifacio ya no es una pegatina recortada: es el personaje 3D entero animado con Mixamo, sentado charlando (con fundido entre gestos), aplaudiendo burlón cada rato y cayendo de espaldas al agua cuando aciertas; con la misma luz de atardecer.
- La familia ya no camina hacia atrás: mira siempre hacia donde va.
- Para abrir directamente un modo: `borradores/diana.html?juega=barreno` (también hachas, dardos, tartazos y bomberos).

### v18.9
- DIANA · AL BARREÑO: la familia y Bonifacio con luz de golden hour (tono cálido de atardecer, más oscuro hacia los pies y brillo dorado arriba) en lugar de la piel blanquita; cada fotograma apoya los pies en el suelo y nadie se queda en la plataforma del tiovivo.

### v18.8
- DIANA · AL BARREÑO: la familia de Josep en versión juguete (Josep, Sonia, Héctor, Jaume y Roser), animada con Mixamo, pasea por la plaza de la feria: camina hasta los puestos, el tiovivo o las casas, se para a mirar alrededor y sigue. Tamaño según la profundidad, sombra en el suelo y un toque de luz de atardecer; quedan detrás del barreño. Héctor lleva en la camiseta la carita de mediaservi en gris.

### v18.7
- Edades recomendadas: cada cartucho lleva en su etiqueta un sello propio (+3, +7, +12 o +18; no es el de PEGI) y el aviso legal de MSGAME (y `LEGAL.md`) añade las edades de cada juego, que los menores juegan con la supervisión de un adulto, que no hay compras ni cajas de recompensa, que LA FORTUNA es +18 y sus premios dependen del organizador, y que nombres, récords y cámara no salen del dispositivo.
- La palabra «publicidad» desaparece de toda la app y de los documentos: el apartado de AJUSTES y su título son «AVISOS EN LAS PANTALLAS», y el aviso legal ya no la nombra (MSGAME no tiene ingresos de ningún tipo).
- AJUSTES · SONIDO: la música de los menús (y la radio TRONIK FM) tiene su propio interruptor, separado del de teclas, clics y efectos; los dos se recuerdan y RESTABLECER los vuelve a encender.

### v18.6
- Mevi con personalidad propia: no para quieta. Cambia de sitio (las dos esquinas de delante y asomada detrás de la mesa, a los lados de la tele, recortada por el tablero), se agacha y reaparece en otro lado («¡Cucú!»), pasea, comenta cosas y, si no te decides, cuenta chistes para todas las edades. En castellano, inglés y catalán (en inglés, chistes propios que funcionan en ese idioma).

### v18.5
- Pantalla de carga: suena el zumbido de la cinta del Spectrum (tono guía con las franjas anchas, ráfagas de datos con las finas) y se funde al aparecer la sala. Respeta SONIDO OFF; si el navegador no deja sonar sin un gesto, arranca con el primer toque.

### v18.4
- Caja del cartucho: los anclajes laterales son un triángulo de punta redondeada a cada lado, cuyo vértice entra y bloquea la muesca alta del cartucho.

### v18.3
- Caja del cartucho, con el diseño de Josep: un bolsillo de plástico abajo que tapa y protege los pines de la placa (con estrías para el dedo) y, a los lados, dos anclajes con espiga que encajan en las muescas del cartucho.
- DIANA · AL BARREÑO: fondo nuevo de Josep (la plaza vacía al atardecer) y el escenario dibujado encima: caseta de madera con su cartel y banderolas, asiento, tonel en dos capas con aros de hierro (Bonifacio cae dentro, tapado por el borde) y agua que se mueve y se agita al caer; la diana en su poste con el cable del asiento. El ave provisional es un águila (ya no la paloma).

### v18.2
- Caja del cartucho: las pinzas laterales abrazan la parte ancha del cartucho nuevo.
- SHATEKI: una sola mira, la del propio rifle (fuera la doble que se despegaba al disparar); el corcho va adonde apunta su punto de mira. «¡Pop!» del corcho más sonoro.
- DIANA:
  - Atrás (✕ o Esc) dentro de una modalidad vuelve al menú de modalidades; desde ahí, fuera. Al acabar ya no te saca sola de la partida.
  - Cada modalidad explica qué hay que hacer, en tu idioma.
  - AL BARREÑO: el ave vive posada en el tejadillo; si apuntas a Bonifacio, baja, se lleva la bola y vuelve a posarse.
  - HACHAS Y ARCO: el hacha y el arco están en el banco central; eliges uno y esa partida es solo con ese.
  - TARTAZOS: munición contada en una mesa en primer plano: 3 tartas (la sirvienta trae más de una en una), cesta de huevos y sacos de harina que se reponen poco a poco.
  - BOMBEROS: cada fuego tiene su origen (columna de humo, cigarrillo olvidado en una ventana, chispazos en el cuadro eléctrico o explosión); si lo atajas a tiempo, menos puntos pero sin fuego. Al apagarlo queda la carbonilla en la fachada. El nombre del jugador, grabado en la piedra de la entrada.
- Menos espera para jugar: la cinemática de la caja y el cartucho solo sale la primera vez; después el cartucho entra directo en la consola.
- BEAT RACER: ya no se personalizan dorsal ni matrícula. RUNNER sin dorsal; en DIRTY la matrícula lleva el nombre del jugador en grande y MEDIASERVI en pequeño.

### v18.1
- AJUSTES: pestañas nuevas MANDO MÓVIL (QR para enlazar y calibrar), JUGADORES y RÉCORDS; la pestaña de mensajes de las pantallas se llama AVISOS («avisos en las pantallas»).
- Cuando Mevi enseña un juego en el monitor suena la música de ese juego: la radio TRONIK FM baja con un fundido, se queda en pausa y vuelve por donde iba. Mevi también recomienda EK CHUAH, DIANA y WARFRONT.
- PUNTERÍA WARFRONT: sin aviones; helicópteros oscuros que cruzan de lado (con su rotor) y, de jefe final, el helicóptero verde grande de frente que dispara ráfagas con trazadoras desde el morro.
- EL MISTERIO DE EK CHUAH: la música de la portada suena en bucle desde la pantalla del rótulo.
- DIANA · AL BARREÑO: fondo nuevo de Josep (tonel de madera). A Bonifacio no se le puede dar: si le apuntas, pasa un ave y se lleva la bola en el pico. Solo cuenta la diana: el asiento se abate con su resorte y cae al tonel con un «¡CHOFF!» y salpicaduras. De momento sale el busto de Bonifacio; cuando esté riggeado irá sentado entero.
- PATOPESCA: el cartel del patito pescado es una etiqueta de feria que se balancea, con su número grande (dorada en los de oro, roja con calavera en los que restan).
- Caja del cartucho: el soporte interior se ajusta al cartucho nuevo.
- Vídeos de muestra del monitor regrabados con los personajes 3D: PATOPESCA, PALOTERAPIA ZOMBIES y BOLERA.

### v18.0
- Pantalla de carga nueva al estilo de los ZX Spectrum: rayas en el borde con los colores de MSGAME, y la calavera y el logo que se van construyendo por líneas (primero en blanco y negro, luego en color) mientras carga, con «CARGANDO / LOADING / CARREGANT» parpadeando en el idioma de cada uno. Sale en cuanto llega el principio de la página, también con el móvil en GSM, y no pesa nada (sin imágenes que descargar).
- Arreglado: en el móvil en vertical, el fondo de AJUSTES tapaba la sala (v17.9).

### v17.9
- Al tocar la pantalla del monitor sale la lista de todos los juegos: gira en bucle, con la carátula de cada uno y filas del tamaño de un dedo; se maneja también con las flechas del teclado o del mando y OK. Si nadie la toca en 8 s, se cierra y el monitor sigue con sus avances.
- Las estanterías son solo para juegos: fuera las carátulas de MEDIASERVI y AVHUB. 24 juegos en los 25 huecos que se ven enteros. El casete BitClaud de la mesa lleva a mediaservi.com (AVHUB sigue en el cubo).
- Cabecera con menos botones: JUEGOS, AJUSTES, sonido, avisar de un fallo y pantalla completa. El idioma, instalar la app, el modo feria, las teclas y el aviso legal pasan a AJUSTES → General.
- AJUSTES con estética propia de MSGAME (consola morada y verde, rótulos grabados) y sin textos cortados.

### v17.8
- PUNTERÍA WARFRONT rehecho sobre las zonas que marcó Josep en el fondo: el soldado sale de cuerpo entero en las aperturas de las fachadas, los aviones y el helicóptero vuelan por el cielo y el jeep va por su carril.
- El helicóptero se acerca desde el fondo, se queda en el aire, te ametralla, gira y se va de lado, con el sonido del rotor.
- El jeep viene de frente haciendo eses para esquivar tus tiros y atropellarte; a veces entra por la calle de la izquierda y gira hacia ti. Lleva conductor (soldado enemigo con camuflaje urbano y la cinta roja) y su camuflaje es una mezcla del verde y el urbano. Suena el motor.
- Estanterías de la sala: los títulos fuertes arriba y a la vista (EK CHUAH, DIANA, WONDERWALK, KRAZYGOLF, BOLERA, SHATEKI…); los repetidos, donde tapan la mesa, el teléfono o Mevi.
- Mevi ya no tapa siempre los mismos cartuchos: cada 30 s sale a pasear hasta el centro y da un consejo («Cámbiala con el casete», «Pulsa el teléfono rojo y escanea el QR») y vuelve a su esquina. Su bocadillo ya no se corta por el borde.
- WONDERWALK: la pirotecnia suena con una grabación real de cohetes y estallidos (y los que revientan cerca, con su propio estallido), en lugar del sonido sintético.

### v17.6
- EL MISTERIO DE EK CHUAH con música propia repartida por la aventura: «The Jungle Citadel» en la portada y la entrada al templo, su parte rítmica en el acertijo de los Aluxes, su tramo épico en las galerías del cacao y del jade, y «Temple of the Sun» en el santuario, el final y el cierre, con fundidos entre tramos. Al perder las antorchas la música suena apagada y lejana hasta que vuelves a encenderlas.
- Los guías se llaman Eduardo y Naomi (en pantalla y cuando te animan). Al elegir guía, las dos tarjetas son iguales y van a los lados, con la puerta del templo a la vista en el centro.
- Juego preparado para ampliarse con escenas nuevas (vídeo, prueba y tramo de música).

### v17.5
- PUNTERÍA WARFRONT: los soldados son el modelo 3D de 3Dworks, animados: asoman por ventanas y ruinas y caen de espaldas al acertarles.

### v17.4
- WONDERWALK: Adalés, en la ventana de la Torre de la Minyona, es ya la de Josep (Meshy, animada con Mixamo) y saluda desde la torre.

### v17.3
- PUNTERÍA ALPINE: el granjero (al que no hay que disparar) es el modelo 3D de 3Dworks, animado: anda y, si le das, cae de espaldas.
- WONDERWALK: la sirvienta de Josep se suma al público del banquete.

### v17.2
- Enlaces directos en el idioma que quieras: `?lang=ca` (o `es`, `en`) abre la sala y el juego en ese idioma, por ejemplo `msgame.mediaservi.com/wonderwalk/?lang=ca`.

### v17.1
- DIANA · DARDOS es una partida de 301: 8 rondas de 3 dardos para dejarlo en 0 justo (+500). Si te pasas, la ronda no cuenta y vuelves a lo que tenías.

### v17.0
- PUNTERÍA: el escenario va anclado al suelo. Si la pantalla no tiene la forma de la imagen (móvil en vertical u horizontal), se recorta el cielo y nunca el suelo; los personajes siguen saliendo por sus puertas y ventanas.
- DIANA: en TARTAZOS, cada tercer lanzamiento es un huevo (yema amarilla, +50); en BOMBEROS suena la sirena al empezar y cuando hay 6 fuegos o más.

### v16.9
- WONDERWALK: la hechicera del camino y la del banquete es la de Josep (Meshy, animada con Mixamo), con sus gestos de siempre.

### v16.8
- Carátulas de DIANA y EL MISTERIO DE EK CHUAH: el título se lee también en pequeño. Encima del cartel va el rótulo oficial con filete blanco, contorno oscuro y volumen 3D, en el mismo sitio.
- WONDERWALK: el público del banquete son ya los personajes de Josep (aldeano, aldeana, bufón y herrero, de Meshy, animados con Mixamo): saltan, aplauden, saludan y se sientan a la mesa. Si no cargan, salen los de antes.

### v16.7
- GRAFFER: la policía llega en el coche patrulla 3D de 3Dworks (blanco y negro, con su estrella), de perfil, con la sirena roja y azul destellando encima y los faros encendidos.

### v16.6
- PUNTERÍA, repaso de 3Dworks: ZOMBIELAND con los zombis (él y ella) y el esqueleto 3D animados, que andan y caen; WARFRONT con el helicóptero y el jeep de camuflaje de Meshy; HAUNTED con la calabaza 3D.

### v16.5
- BOLERA: los bolos ya no son siluetas planas. Tienen la forma reglamentaria con curvas suaves (base, vientre, cuello y cabeza redonda), sombreado de torno con brillo especular, reflejo en los bordes y oscurecido en la base, y las dos franjas rojas rodean el cuello siguiendo su volumen. Se ven igual de pie, cayendo y en la repetición.

### v16.4
- **DIANA ya se juega** (primera versión): cinco modos con los fondos, la música y la carátula de Josep.
  - **HACHAS Y ARCO:** hacha y flecha por turnos contra la diana de madera; la flecha se desvía con el viento. 10 lanzamientos.
  - **DARDOS:** diana de pub con sus 20 sectores, dobles, triples, 25 y el centro (50). 4 rondas de 3 dardos.
  - **AL BARREÑO:** la corredora sentada en la tabla; si das cerca del centro de la diana del poste, cae al agua (+200).
  - **TARTAZOS:** las caras (rey, reina, bufón, aldeanos…) asoman por los agujeros; pastel de nata a la cara antes de que se escondan. 45 s.
  - **BOMBEROS:** se prenden fuegos en las ventanas; mantén pulsado para echar agua con la manguera. Si llegan a 8, el edificio arde. 60 s.
  - El punto de mira tiembla como el pulso (más en Difícil). Ratón, pantalla táctil, teclado o el móvil como mando. Español, inglés y catalán.
  - Cartucho jugable en la sala (sin la cinta PRÓXIMO ESTRENO), dirección directa `/diana/` y `?juego=diana`.

### v16.3
- Juego nuevo anunciado: **DIANA** (lanzar flechas, hachas y dardos a la diana, y un modo KRAZY con huevos, pasteles de nata, el barreño de agua y la manguera de bombero). Carátula en la estantería con la cinta PRÓXIMO ESTRENO; todavía no se juega.

### v16.2
- SHATEKI ya tiene música: «An Emperor’s Demand» (percusión japonesa) y «Night Osaka», una al azar en cada partida, con su entrada, bucle medido y final (`packs/musica/shateki-*`).
- WONDERWALK: golpes épicos («Medieval Hero – Epic Cinematic Trailer», tres cortes) al elegir nivel, al empezar el paseo y al volver al título; y la música del paseo entra clara desde el principio (antes salía muy apagada y se abría poco a poco).

### v16.1
- SHATEKI: el rifle de corchos es el modelo 3D (packs/modelos/a3D-rifle.glb), con su culata de madera; las miras para apuntar siguen siendo las de siempre.

### v16.0
- Monitor de la sala: antes de cada juego enseña el rótulo oficial del cartucho (el mismo de la carátula, con su letra y su cinta) en vez de un título genérico.
- BEAT RACER RUNNER: la corredora vuelve a llevar el dorsal a la espalda (los mismos textos que la matrícula).

### v15.9
- Sala: al expulsar, el polvo de píxeles ya no se junta en una nube para que la caja aparezca de golpe: cada píxel vuela a su sitio en el hueco del estante y la carátula se va rellenando de abajo arriba, como un vaso que se llena. Toda la vuelta dura 1,8 s (antes 2,5).

### v15.8
- BEAT RACER RUNNER: la corredora es la de la imagen de Josep (su modelo 3D, animado en Mixamo con «Running»): corre de espaldas en la carrera y sale de frente en la carátula.
- RUNNER vuelve a ser cyberpunk, como la carátula original: noche morada, fachadas oscuras con ventanas frías y tiras de neón cian, magenta y violeta, torres con neones en el horizonte y asfalto mojado que refleja las luces.

### v15.7
- PATOPESCA con los patitos 3D (render de sus modelos de Meshy, `juegos/patos/`): amarillo, rosa, azul, verde, dorado (con su brillo) y el pirata con su sombrero y su parche. Si las imágenes no cargan, sale el dibujo de antes.

### v15.6
- Carátulas de PALOTERAPIA ZOMBIES y ALIENS: el personaje ya no sale en pose T. El zombi, con los brazos por delante andando; el marciano, a media zancada. La calabaza-espantapájaros de HALLOWEEN se queda con los brazos abiertos.

### v15.5
- Cada personaje anda y cae a su manera (antes todos con el andar y la muerte de zombi): el marciano anda sigiloso y cae de espaldas; el alien, con el andar y la muerte de mutante; el esqueleto, la calabaza y la zombia caen de espaldas. El zombi conserva su andar y su muerte de zombi.

### v15.4
- PUNTERÍA GALAXY: el robot vuelve, ya animado con Mixamo: anda con un paso normal (no de zombi) y cae de espaldas al recibir el disparo (`juegos/hit3d/robot-anim.webp`).

### v15.3
**PUNTERÍA con las tres ideas aprobadas en su ficha.**

- Diana de precisión: acertar en el centro del blanco vale el doble («¡DIANA!»).
- Escopeta de bonus: cada 10 aciertos seguidos, tres disparos que abren en abanico y se llevan hasta tres blancos de golpe (se ve «ESCOPETA ×3» junto a las balas).
- Jefe final en los últimos 25 s de cada escenario, con su barra de vida (6 / 8 / 12 impactos según el nivel) y +500 al abatirlo: el sheriff (WESTERN), la nave nodriza (GALAXY), el zombi gigante (ZOMBIELAND), el gran fantasma (HAUNTED), el oso (ALPINE) y el helicóptero (WARFRONT). De momento se dibujan con su emoji grande; se cambian por su modelo 3D cuando lo haya.

### v15.2
- Carátula-enlace de AVHUB nueva: la portada de avhub.mediaservi.com con su logo y el rack de las apps apilado, sin el contador, y sin título pintado encima (como la de mediaservi).

### v15.1
- Sala: al expulsar, la caja y el cartucho se deshacen en píxeles que suben, viajan hasta el hueco de su estante y allí se recompone la caja (la vuelta dura 2,5 s en vez de 1,75).

### v15.0
- Mevi recomienda con vídeo también BALLHOP, BASKET, SHATEKI, WONDERWALK y EL MISTERIO DE EK CHUAH: partidas de verdad grabadas en la propia app (7 s, 512 × 384, en `juegos/demo/`). La de BOLERA, regrabada con las pantallas y las bolas nuevas.

### v14.9
- KRAZYGOLF: «Trumpet Tumbles» (los metales cómicos de BALLHOP) suena en los golpes raros —bola que choca con el robot, se la lleva el viento, rebota cinco veces o se queda corta— y en la burla final cuando se acaban los golpes. Tres compases distintos al azar (`packs/krazygolf/sfx/trompeta-1…3`). Con esto queda hecho todo el post-it de BALLHOP salvo los varios jugadores a la vez, que Josep descartó.

### v14.8
- BALLHOP: cada bola jugada baja rodando por el canal de retorno, junto a la pista, hasta la bandeja (propuesta 5). La partida acaba cuando ha vuelto la última.

### v14.7
**Dirección directa por juego**, para compartir y entrar directo al cartucho: `msgame.mediaservi.com/<juego>/`.

- Una por cartucho: halloween, zombies, aliens, sports, disco, western, galaxy, zombieland, haunted, alpine, warfront, runner, dirty, graffer, fortuna, bolera, patopesca, ballhop, basket, wonderwalk, krazygolf, shateki y ekchuah; y las de saga: paloterapia, punteria, beatracer y encesta.
- Cada una abre la sala y mete su cartucho (por dentro es `?juego=<nombre>`); también sin conexión.
- Pendiente: editarlas desde el panel ADMIN.

### v14.6
**BALLHOP y BASKET con las mejoras que marcó Josep** (post-it «BALLHOP: pruébalo y elige mejoras»).

- BALLHOP: la bola sale del color del jugador y deja una estela más larga cuanto más fuerte se lanza; gira según su velocidad.
- Agujero caliente: cada 4 tiros se enciende uno en rojo y vale el doble durante 2 bolas.
- Cada aro suena distinto (agudo el de dentro, grave el de fuera) y las paredes, con un golpe sordo; la bola frena un poco en cada aro.
- Bola extra al meter 3 seguidas de 40 o más; las luces de la máquina corren al encestar y suena la sirena en los 100.
- Desde el nivel MEDIO, las tapas de los agujeros de 100 se abren y se cierran (más rápido en DIFÍCIL).
- Al acabar BALLHOP y BASKET, la expendedora saca un ticket con los puntos y cuántos tickets valen, con su sonido de feria.
- Música de circo («Bienvenue au cirque») también en LA FORTUNA y, una partida sí y otra al azar, en PATOPESCA (`packs/circo/`).

### v14.5
- BOLERA: la bola suena más fuerte y más aguda cuanto más rápido va, y el golpe contra los bolos suena más grande si llega con fuerza (propuesta 6).
- BOLERA: brillo del aceite en la pista, con reflejos suaves de los focos en la zona aceitada (propuesta 5). Con esto queda hecho todo el post-it «Mejorar BOLERA» salvo el retorno por el canal, que Josep descartó.

### v14.4
**BOLERA más realista** (propuestas 1, 2, 3, 4, 8 y 9 del post-it «Mejorar BOLERA»).

- Bola con efecto de verdad: la curva se cierra al final de la pista (zona seca) y la bola frena un poco.
- Los bolos saltan al recibir el golpe, rebotan en el suelo y caen girando.
- Repetición a cámara lenta de cada STRIKE en la pantalla central, con un plano cerca de los bolos.
- La pantalla central es el marcador oficial del jugador (10 frames con X y /, frame y puntos).
- Bolas lisas, perladas o marmoladas en sus colores, sin dibujos ni logotipos.
- Las pantallas de encima de las pistas ya no enseñan visuales de VJSHOW: carátulas de los cartuchos de MSGAME, los récords de la BOLERA y Mevi saludando con frases. La opción se llama ahora «Pantallas con carátulas, récords y Mevi».

### v14.3
- EK CHUAH: llega el vídeo del final del jade (`3b_final_jade.mp4`, 720p). La ruta del jade ya tiene su propio final; el tono esmeralda sobre el final dorado queda solo como respaldo si el vídeo no carga.

### v14.2
**EL MISTERIO DE EK CHUAH ya se juega** (guion y material de Josep, 22-11-2026).

- Aventura de vídeo interactivo para toda la familia, en su propio cartucho (`borradores/ekchuah.html`, vídeos e imágenes en `juegos/ekchuah/`): inicio ante el templo con el logotipo, elección de guía (el explorador o la exploradora), entrada al templo y tres pruebas con el cetro solar.
- La bifurcación del guardián (arco del cacao o del jade), las tres vasijas, el medallón del Jaguar de jade y el cristal del santuario; zonas activas en los últimos 3 segundos y pausa final con barra de tiempo (10 s y 8 s).
- 3 antorchas: cada fallo apaga una; con las tres apagadas, el guía anima a reintentar la misma prueba. Pantalla final con puntos, antorchas, título de explorador y «Volver a jugar».
- Rayo de luz y partículas por código y sonidos sintetizados; español, inglés y catalán; se juega con ratón, táctil o el móvil como mando. Tecla D: modo calibración con las zonas en %.

### v14.1
**WONDERWALK: música nueva y cuento en inglés fuera de España y Latinoamérica** (22-11-2026).

- El paseo suena con «Medieval Folk Music» (entrada, bucle y final) y las cuevas de sal con «Medieval Happy Music», que entra al cruzar la puerta secreta y vuelve al final del paseo al salir.
- Con un idioma del aparato que no se habla en España ni en Latinoamérica (francés, alemán, italiano…), el cuento sale en inglés; con euskera, gallego, portugués y demás, en español.

### v14.0
**PUNTERÍA · HAUNTED y GALAXY con personajes 3D** (22-11-2026).

- HAUNTED: el esqueleto anda en las puertas y asoma por las ventanas, y al acertarle cae al suelo; el fantasma es el del modelo 3D.
- GALAXY: el marciano o el alien gris (al azar) asoman por las cúpulas y caen al acertarles; el platillo y el pulpo, con su modelo 3D, se balancean.
- En las puertas, los personajes 3D quedan de pie en el umbral y en las ventanas se les ve de cintura para arriba.
- PALOTERAPIA: el espantapájaros ya no anda como un zombi (solo los zombis andan así).

### v13.9
**PALOTERAPIA con personajes 3D, su rótulo también al empezar la partida y cinco temas más de música** (Josep, 22-11-2026).

- **Personajes 3D animados en la partida** (esqueleto de Mixamo): el zombi, la zombia, el esqueleto, el espantapájaros-calabaza, el marciano y el alien gris andan hacia ti y, al golpearlos, caen de verdad; en ALIENS sale al azar el marciano o el alien gris. Cada uno es una tira de fotogramas (`juegos/hit3d/<personaje>-anim.webp`), así funciona igual en la sala 3D y en la versión ligera de las teles.
- Los que no tienen forma humana se mueven por código: el fantasma flota, el pulpo se estira, el platillo se ladea y el cóctel se tambalea; el balón sigue girando.
- Los que aún no tienen modelo (murciélago, araña, cerebro, hueso, bidón, meteorito, planeta, el resto de pelotas y de objetos de DISCO) siguen con su emoji hasta que lo tengan.
- **«¿Cómo juegas?»** lleva el mismo rótulo que la carátula del cartucho, en todos los juegos.
- **Cinco temas más de música dinámica** (los que quedaron fuera de la v13.7):

  - afinados a mano buscando dónde se repite de verdad el audio de cada tema, en vez de fiarlo al compás;
  - PALOTERAPIA · ALIENS (ya son 3 temas), HALLOWEEN (3) y ZOMBIES (2);
  - PUNTERÍA · HAUNTED (2) y WESTERN (5).
- Sigue fuera un tema de HAUNTED (orquestal, sin batería): no tiene ninguna repetición que cierre un bucle limpio.

### v13.8
**Logo propio de PALOTERAPIA** (opción A, elegida por Josep; 22-11-2026).

- Las cinco carátulas (HALLOWEEN, ZOMBIES, ALIENS, SPORTS y DISCO) llevan el logo de la saga: PALO y TERAPIA apilados, el bate haciendo de «I», el golpe de cómic en la O y el sable láser y la espada cruzados (`juegos/logo_paloterapia.svg`).
- Sin el aspa de armas del centro: en su sitio va el personaje principal de cada temática, sacado de su modelo 3D (`juegos/fig_hit_<temática>.webp`). Cuando cambie el personaje de un juego, se rehace su imagen.
- El mismo logo sale en la etiqueta de los cartuchos, en la cabecera del menú, en el monitor y en las fotos de cartucho de la portada ligera.

### v13.7
**Música nueva en los juegos, desde las carpetas de Drive** (Josep, 21-11-2026).

- Cada juego y variante suena con los temas de su carpeta, con entrada, bucle y final; si hay varios, uno distinto al azar en cada partida:
  - PUNTERÍA · WESTERN (4 temas) y HAUNTED (1);
  - PALOTERAPIA · HALLOWEEN (2), ZOMBIES (1), ALIENS (2) y SPORTS (1);
  - BEAT RACER · RUNNER (1) y DIRTY (1);
  - GRAFFER (4).
- Los temas están en `packs/musica/<carpeta>-<n.º de Pixabay>/` (`musica.mp3` y `musica.json`), con sus créditos en `packs/musica/CREDITOS.md`, y entran en la copia sin conexión.
- Seis temas de las carpetas se han quedado fuera porque su compás no se deja medir con seguridad (tempo que deriva o bucle que no casa); esas variantes conservan también su música anterior como reserva.

### v13.6
**Nivel en JUGADORES, RÉCORDS con podio y música nueva en PATOPESCA** (Josep, 21-11-2026).

- **JUGADORES**: cada fila lleva su botón de nivel (FÁCIL · MEDIO · DIFÍCIL), el mismo dato que el botón NIVEL del menú del cartucho. En menús estrechos el botón enseña solo las tres barras.
- **RÉCORDS**: una tira que se desplaza de lado, con un podio por juego (2.º, 1.º y 3.º; del 4.º en adelante, debajo). Primero salen los juegos que ya tienen récords. Con el mando, el foco pasa de podio en podio.
- **PATOPESCA** con música dinámica: «Comedy Cartoon» (la de su carpeta de Drive), con entrada, bucle de juego, tensión en los últimos 20 segundos y final. Archivos en `packs/patopesca/`.

### v13.5

- **TRONIK FM en antena:** la radio de la sala ya suena con emisora propia. Doce temas (unos 30 minutos) nivelados a −14 LUFS, en MP3 de 128 kbps y sin silencios al principio ni al final; suenan uno tras otro, en orden aleatorio y sin repetir hasta acabar la lista. El rótulo de la consola muestra el título y el autor.
- Los temas y sus créditos están en `packs/radio/` (`tronik.json`, `temas/` y `CREDITOS.md`).

### v13.4
**Racord de la consola nueva en la portada ligera y con «reducir movimiento»** (Josep, 21-11-2026).

- **Portada ligera**: las seis fotos de la sala (horizontal y vertical, en español, inglés y catalán) están rehechas con la consola actual (ranura a ras con su marco-guía, logo MSGAME hundido, sin la carita de Mevi). Antes enseñaban la consola antigua.
- **«Reducir movimiento»**: al elegir un juego no hay cinemática, pero el cartucho queda igualmente metido en la consola, con el piloto en verde y el nombre del juego en el LCD (antes no se veía ningún cartucho), y se retira al expulsar.

### v13.3
**El menú del cartucho ya no tiembla** (Josep, 21-11-2026).

- El bloque de jugadores daba un salto, como un temblor, cada vez que el menú reajustaba su tamaño (al abrirlo, al cambiar un nivel o un jugador, al cargar las letras…): al cambiar el zoom, los botones animaban durante una décima de segundo el grosor de su borde y la posición de sus interruptores. Ahora, mientras se mide y se ajusta, las transiciones quedan anuladas, también en la botonera de abajo.
- Repasados los 22 cartuchos en los 6 formatos, en los dos pasos: tras cada acción ya no se mueve nada por su cuenta (solo lo que debe: el interruptor que se pulsa y la flecha de «hay más»).

### v13.2
**Juego anunciado: EL MISTERIO DE EK CHUAH** (Josep, 21-11-2026).

- Nueva carátula en la estantería y en la portada ligera, con el cartel del juego (`juegos/ekchuah.webp`) y la cinta **PRÓXIMO ESTRENO**. Ocupa el hueco donde se repetía PUNTERÍA · WESTERN.
- Todavía no se juega: al elegirla, la caja da un salto, el monitor dice PRÓXIMO ESTRENO y el rótulo luminoso pone el título. En español, inglés y catalán («Coming soon», «Pròxima estrena»).
- El juego será una aventura en primera persona por las ruinas mayas de Copán, con narrativa ramificada.
- **Arreglo**: el interruptor POWER de la consola basculaba al revés (encendida, se hundía el lado de OFF); ahora, encendida, queda hundido ON.

### v13.1
**Menú del cartucho en dos pasos, cartucho nuevo y consola retocada** (Josep, 21-11-2026).

- **Menú en dos pasos**: primero «1 Jugadores» (quién juega, su nivel y el modo) y después «2 Opciones» (las del juego), cada paso a pantalla completa y con la letra lo más grande que cabe, sin desplazar ni paginar. JUGAR se llama SIGUIENTE en el primer paso; VOLVER y la tecla atrás regresan del segundo al primero; RESTABLECER en el primer paso pone los niveles en MEDIO y el modo en Auto. Los cartuchos sin opciones siguen en un solo paso.
- **En vertical (móvil y tableta de pie)**: el menú ocupa la pantalla entera, sin dibujar el monitor ni la consola, con el rótulo del juego arriba; si todo cabe con letra legible va en una sola página y, si no, en los dos pasos.
- **Cartucho nuevo**: el modelo generado en Meshy (`packs/modelos/a3D-cartucho.glb`), de unos 9,5 cm, del color de su juego y con los contactos dorados. Lleva la etiqueta en las dos caras: el rótulo del juego sobre el fondo de **su propia carátula** (la de su variante). Es el mismo en la sala, en la cinemática y en el menú; si el modelo no carga, sale el cartucho de antes.
- **Consola**: la ranura ya no abulta (antes sobresalía 3 cm): queda a ras de la tapa, con un marco bajo que ciñe la boca a la forma del cuello del cartucho y una guía a cada extremo. La consola se traga el cartucho hasta sus topes laterales, así que con el menú abierto se ve entero bajo la pantalla, con su etiqueta. La marca MSGAME va **hundida en el plástico** con su logo (antes, un rótulo de letras) y desaparece la carita de Mevi de la tapa.
- **Arreglo**: la cabecera del menú de KRAZYGOLF, WONDERWALK y SHATEKI salía con el fondo de PALOTERAPIA (calabazas); ahora cada cabecera lleva el fondo de su carátula.
- **Versión ligera**: enseña el mismo equipo que la sala 3D (una foto suya, `juegos/lite/equipo.webp`, con el cartucho de cada juego encima, `juegos/lite/cart-<juego>_<variante>.webp`).
- **Botonera del menú**: los rótulos largos («RESTABLECER», «El mòbil com a comandament») ya no se cortan.

### v13.0
**Un impacto ya no quita una vida entera y las figuras van hacia donde miran** (Josep, reglas para todos los juegos).

- **Energía en vez de vidas** en BEAT RACER y PUNTERÍA: desaparecen los tres corazones y entra la misma barra de energía (HP) de PALOTERAPIA. Cada choque, mordisco, disparo o invasión quita una parte (8, 11 o 16 puntos de 100 según el nivel FÁCIL · MEDIO · DIFÍCIL del jugador), y cada premio recogido o diana acertada devuelve 1. Antes, tres golpes acababan la partida.
- **PALOTERAPIA**: un fallo quita 4, 6 o 9 de energía (antes 8, 10 o 14).
- **Partidas de 2 minutos**: la duración por defecto pasa de 90 a 120 s (se siguen pudiendo elegir 60 y 90).
- **PUNTERÍA, figuras con lógica**: la vaca, el perro y el bandido dibujados andaban hacia atrás (su dibujo mira a la derecha y el juego lo trataba como si mirase a la izquierda); la avioneta también volaba de cola. Lo que va por el suelo o se posa (botellas, latas, calabazas) ya no sale volando cuando no tiene sitio en la escena: simplemente no sale.

### v12.99
**Texto de ayuda de ENCESTA.** BALLHOP ya no dice «con 9 bolas» (son 11, 9 o 7 según el nivel del jugador): ahora «con bolas contadas», en español, inglés y catalán.

### v12.98
**El botón de nivel se ve, KRAZYGOLF tiene nivel y el rótulo de la BOLERA se lee** (Josep, 21-11-2026).

- **Botón de nivel más visible**: bajo cada jugador activo ahora dice «NIVEL · FÁCIL / MEDIO / DIFÍCIL», con letra mayor y el fondo del color del jugador (antes solo ponía «MEDIO» en pequeño y pasaba desapercibido). Un toque u OK cambia al siguiente nivel.
- **KRAZYGOLF** (opción A de Josep): en FÁCIL la flecha de tiro se alarga con una guía de puntos que marca hacia dónde irá la bola; en MEDIO queda como estaba; en DIFÍCIL no hay flecha, solo la goma de la fuerza (en 3D, el palo). No cambia en los modos de simulador.
- **BOLERA**: el rótulo luminoso pasa de 9 a 16 filas de puntos, con los puntos enteros (sin medias tintas), así que el texto se lee; corre algo más rápido para pasar las mismas letras por segundo.

### v12.97
**WONDERWALK abre con el nivel del jugador** (cierra el reparto del nivel por jugador, paso 2 del plan de MSGAME).

- WONDERWALK ya tenía sus tres niveles en la portada del cuento; ahora llega marcado el del jugador (FÁCIL · MEDIO · DIFÍCIL) y se puede cambiar allí mismo como antes. El botón de nivel aparece en el menú de su cartucho.
- Con esto el nivel por jugador está en PALOTERAPIA, PUNTERÍA, PATOPESCA, BEAT RACER, BOLERA, BALLHOP, ENCESTA, SHATEKI y WONDERWALK.
- Sin nivel: GRAFFER y LA FORTUNA (no tienen dificultad) y KRAZYGOLF (en desarrollo; pendiente de decidir qué cambia en cada nivel).

### v12.96
**El nivel por jugador llega a BALLHOP, ENCESTA y SHATEKI** (paso 2 del plan de MSGAME).

- **BALLHOP**: 11 bolas en FÁCIL, 9 en MEDIO y 7 en DIFÍCIL; el medidor de fuerza va más lento en FÁCIL y más rápido en DIFÍCIL.
- **ENCESTA**: la meta de cada fase baja un 25 % en FÁCIL y sube un 25 % en DIFÍCIL; el medidor, igual que en BALLHOP.
- **SHATEKI**: el pulso del rifle tiembla mucho menos en FÁCIL y el doble en DIFÍCIL; por turnos, cada uno dispara con su nivel.
- El botón de nivel aparece ya en el menú de estos cartuchos.

### v12.95
**El nivel por jugador llega a BEAT RACER y a la BOLERA** (paso 2 del plan de MSGAME: FÁCIL · MEDIO · DIFÍCIL en todos los juegos).

- **BEAT RACER**: en FÁCIL la pista va más despacio y salen menos bombas, plátanos, conos y patrullas; en DIFÍCIL va más rápida y salen más. MEDIO queda como estaba.
- **BOLERA**: cada turno se juega al nivel de quien tira. En FÁCIL la pista lleva **barreras** (la bola rebota en vez de irse al canal) y los medidores de fuerza y efecto van más lentos; en DIFÍCIL los medidores van más rápidos. MEDIO queda como estaba.
- El botón de nivel aparece ya bajo cada jugador en el menú de estos dos cartuchos.

### v12.94
**Nivel por jugador** (paso 1 del plan de MSGAME, ajustes globales; Josep, 21-11-2026: «uno por jugador»).

- Cada jugador tiene su nivel, **FÁCIL · MEDIO · DIFÍCIL**, y lo lleva a todos los juegos: un niño y un adulto pueden jugar la misma partida cada uno al suyo. Se guarda con el jugador.
- Se cambia en el menú del cartucho, en el botón que hay debajo de cada jugador activo (un toque o OK pasa al siguiente nivel; las tres barritas dicen cuál es). Funciona con ratón, dedo, flechas y OK.
- Por turnos, cada turno se juega al nivel de quien tira. Cuando varios comparten la misma partida a la vez (PUNTERÍA en simultáneo), manda el nivel más fácil de los que juegan.
- De momento lo aplican los juegos que ya tenían dificultad: **PALOTERAPIA, PUNTERÍA y PATOPESCA**; en el resto el botón no aparece hasta que el juego lo use (paso 2). Sus selectores «Dificultad» desaparecen: antes PUNTERÍA tomaba, sin decirlo, la dificultad elegida en PALOTERAPIA.
- `GAMES.nivel()` devuelve el nivel de la partida en curso.

### v12.93
**Arranque sin peticiones de sonido fallidas.** `sonidos/lista.json` dice qué archivos de `sonidos/` existen, y la app ya no pide los efectos opcionales que todavía no están grabados (eran unas 30 peticiones fallidas al sonar el primer efecto, que en una tele se notan). Sin la lista, o sin conexión, se prueba todo como antes.

> **Al añadir o quitar un archivo de `sonidos/` hay que regenerar `sonidos/lista.json`** (nombres sin `.mp3`, en orden alfabético); un efecto que no esté en la lista no se carga.

### v12.92
**Eslogan corporativo al día.** La carátula-enlace de AVHUB dice «TOOLS FOR AV PEOPLE» (antes «TOOLS FOR PROFESSIONALS»).

### v12.91
**El foco ya no se pierde al activar un jugador con el mando.** En el menú del cartucho, al pulsar OK sobre el conmutador de un jugador se repintaban los botones y el foco desaparecía hasta pulsar otra flecha; ahora se queda en el mismo botón (también con la cruceta del móvil).

### v12.90
**`?diag` enseña la zona segura.** Con `?diag` se dibujan tres marcos (el borde de la pantalla, al 2,5 % y al 5 %): en una foto de la tele se ve si recorta la imagen (sobrebarrido) y cuánto margen hay que dejar. Sin `?diag` no cambia nada.

### v12.89

**Tele con mando de flechas: se juega con el móvil** (paso 1 del plan de MSGAME, entrada).

- En «¿Cómo juegas?», una tele en la que no se ha movido ningún puntero (mando de flechas, como en Android TV) propone ya el **móvil**, con su código QR a la vista; antes proponía el ratón y la partida empezaba sin forma de apuntar. Con un mando con puntero (webOS) o un ratón, en cuanto se mueve vuelve a proponer el ratón, también con el diálogo abierto. Lo que el jugador elija a mano se respeta. En ordenador, tableta y móvil no cambia nada.
- `MSCAP.puntero()` dice si se ha movido de verdad un puntero.
- Repasado con solo flechas, OK y Atrás: el inicio ligero, el menú del juego, «¿Cómo juegas?», la guía, la partida y el final se recorren enteros.

### v12.88

**Base técnica y versión ligera, primera parte** (paso 1 del plan de MSGAME, Josep, 21-11-2026).

- **Arranca en teles con navegador antiguo.** La app usaba ocho construcciones modernas (`?.`, `??`) y tres expresiones regulares con `\p{Extended_Pictographic}` que en un Chrome anterior al 80 (webOS de 2021 y anteriores, Android TV sin actualizar) son un error de sintaxis: el navegador descartaba el programa entero y la pantalla se quedaba parada en el arranque. Ahora todo el código es válido en ES2018, y lo que le falta a esos navegadores (`flat`, `flatMap`, `replaceChildren`) se añade al cargar.
- **Si aun así no puede arrancar, lo dice.** A los 12 s sin arrancar aparece un aviso en pantalla (es, en, ca) con el motivo, en vez de quedarse en negro.
- **Detector de capacidad único, `MSCAP`** (al principio de la página, en ES5): tele o no, memoria, núcleos, gráfica, 3D, navegador y tipo de entrada, calculado una sola vez. `MSCAP.nivel()` da `LITE` o `FULL`; la carga ligera de la v12.57 decide ahora con él (mismas reglas).
- **Calidad adaptable del lienzo de juego** (`GAMES.cal`). Los juegos 2D se pintaban siempre a la resolución completa de la pantalla (en una tele 4K, 3840 × 2160) y con sombras difusas, que es lo que más frena a una tele. Hay cuatro niveles: el 0 es el de siempre; el 1, 2 y 3 pintan con 1280, 960 o 720 puntos de lado largo y sin sombras difusas. En la carga ligera se empieza en el 1, y en cualquier aparato un juego que va a tirones (menos de 22 imágenes por segundo durante 6 s) baja solo un nivel. Los juegos no cambian: siguen pintando en medidas de ventana.
- **BOLERA en la carga ligera:** sus pantallas enseñan la carta de ajuste en vez de los visuales en vivo (era el juego que se quedaba clavado).
- **WONDERWALK** se abre en su calidad más baja en la carga ligera, y **SHATEKI** avisa de que sin 3D se juega la galería en 2D.
- **Inicio ligero:** las carátulas tienen medida de reserva para los navegadores sin `aspect-ratio` ni `clamp()` (antes no se veían).
- **`?diag`** enseña también la capacidad (LITE / FULL) y el nivel de calidad del juego.

Medido sin gráfica (peor caso), en imágenes por segundo, antes → ahora: BOLERA 4 → 29, BALLHOP 8 → 59, LA FORTUNA 27 → 52, PALOTERAPIA 39 → 55. Sigue pendiente del paso 1: zonas seguras, entrada unificada, ajustes globales y máquina de estados.

### v12.87

- **Sin caché** (pedido por Josep, 18-11-2026): las páginas llevan las etiquetas equivalentes a `Cache-Control: no-cache, no-store, must-revalidate` y el service worker pide siempre al servidor lo de la propia app, revalidando, sin pasar por la copia del navegador. Sin conexión sigue funcionando con la copia guardada.

### v12.86

**Racord de Mevi en la cinemática del cartucho.**

- Fuera la Mevi pequeña que asomaba por la esquina con el ¡clac!: salía a la vez que su propia mano metiendo el cartucho (la cinemática se ve con los ojos de Mevi, así que no puede verse a sí misma).
- Las manos de la cinemática tienen ahora los colores de la Mevi del modelo 3D de la sala: mono morado oscuro y guantes lima del mismo tono. Antes la manga era rosa fucsia y no casaba con la Mevi que acababa de saludar.

### v12.85

**TRONIK FM: la radio propia de la sala, lista para recibir temas.**

- La radio de la sala (el walkman de la mesa) pasa a ser **TRONIK FM**, con música propia guardada en la app: `packs/radio/tronik.json` (lista de temas) y `packs/radio/temas/` (los MP3). No depende de emisoras de internet y funciona sin conexión.
- Los temas los sube Josep en el Memo (TALLER MSGAME → TRONIK FM) con su título, autor y enlace; con la palabra **TRONIK FM**, Claude los nivela, los mete aquí y los créditos van a `packs/radio/CREDITOS.md`.
- Cómo suena: después de una vuelta de la música de la sala, entra con el ruido de sintonizar y va pasando los temas al azar, sin repetir hasta que suenan todos; al acabar uno, empieza el siguiente sin ruido. El LCD dice qué suena («📻 TRONIK FM · tema — autor»). El casete del walkman la enciende y la apaga. Solo suena en la sala.
- El «modo feria» guarda también la lista y los temas.
- Mientras la lista esté vacía, la sala suena como hasta ahora.

### v12.84

**Mevi es la misma en la web y en MSGAME: la del modelo 3D de mediaservi.com, en la sala y en la cinemática del cartucho.**

- **El modelo:** `packs/comun/mevi/mevi.glb` es el mismo archivo que usa mediaservi.com: Mevi con esqueleto de Mixamo y siete animaciones (reposo, andar, señala, invita, saluda, feliz y salta). Se pinta con el mismo acabado de dibujo animado que el resto de la sala.
- **En la sala:** la Mevi que salta, saluda, cruza hasta la esquina y recomienda juegos es ahora la del modelo. Sus posturas pasan a las animaciones del modelo: saluda al llegar, anda al cruzar, se pone contenta, se queda en reposo en la esquina y señala al recomendar. El bocadillo, los sonidos y las recomendaciones no cambian.
- **En la cinemática del cartucho:** las manos que cogen la caja, la abren y meten el cartucho siguen siendo las suyas, en primera persona (en la v12.86 se quitó el salto de Mevi en la esquina, que rompía el racord).
- **Si el modelo no llega** (red lenta, aparato sin soporte), sale la Mevi de piezas de siempre. La sala espera a Mevi como mucho 3,5 s y nunca se cambia una Mevi por otra mientras está en pantalla. El «modo feria» también guarda el modelo para jugar sin internet.

### v12.83

**Letra nueva en los marcadores y textos de los juegos: Jersey 20.**

- Josep eligió la opción E (Jersey 20, licencia libre OFL) entre las tres propuestas del estilo de la B. Sustituye a Audiowide en los marcadores (SCORE, HI, COMBO), los nombres de los juegos, los avisos y la pantalla de fin de partida.
- Va un 30 % más grande que la anterior: así sus mayúsculas quedan algo más altas, y el texto sigue siendo más estrecho, de modo que nada se sale (si algo no cabe, el texto se encoge como antes). Audiowide queda de respaldo mientras se carga.
- Comprobado: los rótulos de zona de WONDERWALK en inglés y catalán caben en una línea en todos los formatos.

### v12.82

**WONDERWALK: en DIFÍCIL no hay auras.**

- En el nivel DIFÍCIL la lista está oculta y las auras delataban qué había que coger: ahí los objetos salen sin aura. En FÁCIL y NORMAL siguen el verde fluorescente y el halo rojo.

### v12.81

**La tele de la sala ya no se queda clavada en la estática; el menú del cartucho, dentro del marco del monitor; WONDERWALK con auras, texto sin pergamino y prisa al final.**

- **La tele de la sala (enlace de la beta):** cuando Mevi recomendaba un juego, la tele se quedaba para siempre con la estática. En ese enlace los vídeos de avance llegan reenviados desde otro dominio y, al pintar el primero, el navegador bloqueaba el lienzo de la tele: ya no se podía actualizar y se quedaba el último fotograma bueno. Ahora los avances se piden con permiso de copia y, además, un vídeo solo se pinta si se puede copiar (si no, sale la carátula en movimiento). En la web publicada no pasaba.
- **Menú del cartucho sobre el monitor:** el menú es algo más pequeño que el cristal (que además es curvo) y lo que hubiera en la tele asomaba por los bordes como una doble imagen. En la foto de la sala que hace de fondo, el cristal sale ahora apagado y sin reflejo: el menú queda dentro del marco negro del monitor, sin nada detrás.
- **WONDERWALK · auras:** cada objeto destapado lleva un aura: **verde fluorescente** si hay que guardarlo en la mochila (está en la lista y aún no lo llevas) y un **halo rojo suave** si no. Al guardar uno, los iguales que queden pasan a rojo.
- **WONDERWALK · sin pergamino:** el cuento y el rótulo de cada zona se escriben directamente sobre la imagen, en letra clara con borde y sombra oscuros; el resto queda transparente.
- **WONDERWALK · prisa:** con todo lo de la lista en la mochila, Mevi aprieta el paso hasta la hechicera. Si un ladrón le quita algo, vuelve al paso normal.

### v12.80

**KRAZYGOLF: el modo CLÁSICO ya no habla de la casa; BITCLAUD, tumbada sobre la mesa.**

- **KRAZYGOLF, modo CLÁSICO:** el minigolf de jardín usaba los nombres de los hoyos del modo KRAZY («La encimera», «El despacho», «El salón») y las bromas del narrador sobre la harina, el ventilador y el aspirador. Ahora sus tres hoyos se llaman **El búnker, El molino y El tronco** (en la cabecera, en la frase de salida y en la tarjeta) y el narrador habla de arena, aspas y tronco. El modo KRAZY sigue igual.
- **BITCLAUD:** la carátula de la mesa de la sala ya no está de pie; queda tumbada sobre la mesa, con la tapa hacia arriba, delante del walkman.

### v12.79

**WONDERWALK: la cámara llega limpia a la puerta lateral y los créditos nombran a quien juega.**

- **El pino que se cruzaba:** cuando la hechicera lleva a Mevi a la puerta secreta, la cámara rodea el baluarte izquierdo y tenía en medio un pino que crecía sobre su terraza. Ese pino pasa al grupo de la derecha de la entrada: el recorrido se ve entero y la llegada al castillo queda igual de arbolada.
- **Tu nombre en los créditos:** al terminar, los créditos de cine añaden «CON LA VARITA» y el nombre de quien ha jugado, en su color. Si la partida es de varios, debajo salen los demás («TAMBIÉN JUEGAN»). MSGAME le pasa los nombres al cartucho al abrirlo; abierto suelto, sin consola, los créditos salen como antes.
- **Repaso de las escenas nuevas en los seis formatos** (tele, ordenador, tableta en horizontal y de pie, móvil de pie y tumbado): cuento en cinemática, bajada de dron, puerta lateral, cuevas, banquete y vuelo final. De ese repaso salen tres arreglos para las pantallas de pie:
  - **Portada:** en la tableta de pie el castillo subía hasta tapar el tercer nivel y la línea de ayuda, y el nombre y el detalle de cada nivel se montaban dentro del botón; en el móvil, la ayuda en dos líneas pisaba el botón de DIFÍCIL y, en los más pequeños, el lema quedaba bajo el primero. Ahora título, lema, niveles, ayuda y castillo se reparten el alto sin pisarse, del móvil más corto a la tableta.
  - **La lista:** los objetos van algo más grandes en el móvil de pie y su nombre ya no pisa al de al lado (si no cabe, el artículo va arriba y el nombre debajo).
  - **El bocadillo de Mevi** (también en KRAZYGOLF): el texto ya no se sale por la derecha; cuando no cabe en una línea se reparte en dos o tres, con la letra más grande que quepa.
- En español, inglés y catalán.

### v12.78

**WONDERWALK: el cuento con voces grabadas.**

- El cuento ya no lo lee la voz del navegador (sonaba distinta en cada aparato): ahora tiene **dos voces grabadas**, un narrador y la hechicera, en **español, inglés y catalán**. Son 15 frases (`packs/wonderwalk/voz/`), que suenan igual en todos los equipos y también sin conexión.
- Cada página dice sus frases seguidas (narrador y hechicera se alternan) y el texto se escribe al paso de la voz. La **música baja** mientras hablan y vuelve al terminar.
- El botón del altavoz del cuento sigue encendiendo y apagando las voces; si la consola está en silencio, no suenan.
- El cuento dice «el castillo» (Cardona queda en los créditos, como inspiración).

### v12.77

**WONDERWALK: las flores nacen de la hierba.**

- Los modelos de la biblioteca de flora traen un disco de tierra en la base y se notaba que estaban colocados encima. Ahora se hunden lo justo para que el disco quede bajo el césped y la planta parezca nacer del suelo.

### v12.76

**La cámara ya no se enciende sola al arrancar; narrador y música de portada en WONDERWALK.**

- **Cámara (privacidad):** si alguna vez se había dejado marcado el interruptor de GESTOS, la consola lo restauraba al arrancar junto con el resto de ajustes y eso encendía la cámara sin pedirlo. Ese interruptor ya no se restaura nunca: la cámara solo se enciende cuando se pulsa expresamente en esa sesión. Reproducido y comprobado: con el ajuste guardado, la versión anterior pedía la cámara al cargar y esta no.
- **Narrador del cuento (WONDERWALK):** cada página del cuento se lee en voz alta con la voz del propio dispositivo, en español, catalán o inglés según el idioma del juego, para quien no ve bien el texto. Botón de altavoz arriba a la derecha para apagarlo o encenderlo (se recuerda). Si el equipo no tiene voz en catalán, en catalán no habla.
- **Música en la portada (WONDERWALK):** dentro de MSGAME la música del paseo suena ya desde la portada y el cuento, suave. Abierto suelto, el navegador no deja sonar nada hasta el primer toque.

### v12.75

**WONDERWALK: carátula reajustada para la estantería.**

- La carátula ya no lleva el rótulo pintado, porque la estantería pone encima el logo «WonderWalk · El camino al castillo» y salía dos veces. Se recompone pensando en el recorte vertical de la estantería: Mevi con su magia en el centro, el castillo detrás y la parte de abajo libre para el logo.

### v12.74

**WONDERWALK: carátula con título y magia en verde y lila.**

- **Carátula:** lleva el rótulo «WonderWalk» con la letra del juego, y Mevi ya no flota: pisa una loma de hierba en la parte de abajo, con la estela de magia por detrás de ella hacia el castillo.
- **Magia de la varita:** el rayo, las chispas del impacto y el destello de la punta pasan a los mismos **verde y lila fluorescentes** de la carátula, también en la varita del cuento.

### v12.73

**WONDERWALK: carátula nueva.**

- La carátula de la estantería (`juegos/wonderwalk.webp`) usa la imagen de Mevi lanzando su magia que aportó Josep, recortada y colocada delante del castillo del juego de noche (con la luna, los pendones de Cardona, Adalés en la torre y los soldados), y una estela de polvo mágico que va de su mano al castillo.

### v12.72

**WONDERWALK: la puerta secreta se abre de verdad y transiciones sin cortes.**

- **Puerta secreta:** al abrirse ya no se ve la muralla detrás. Las dos hojas se abren hacia fuera y dejan un vano oscuro con la luz de la cueva al fondo; la hechicera y Mevi entran por él y desaparecen dentro, en vez de atravesar el muro.
- **Transiciones revisadas:** el portal que se abre desde el centro cubre también el paso del banquete al vuelo de dron, la repesca, la vuelta a la portada con OTRA VEZ y SALIR; ya no queda ningún cambio de escena a corte seco.
- **Cuevas sin cartel:** se quita el rótulo «Las Cuevas de Sal»; el paso por la cueva es solo la transición tras conseguir la misión.

### v12.71

**Biblioteca común de flores y WONDERWALK con ellas.**

- **Nueva biblioteca `packs/comun/flora/`**, pensada para todos los juegos: dedalera, rosal, amapola, cardo, arbusto de bayas y hortensia. Son modelos CC0 de [grab3d.com](https://grab3d.com/) aportados por Josep, aligerados para el juego (de unos 14.000 triángulos a entre 1.800 y 4.000, una sola textura de color de 256 px, entre 150 y 270 KB cada uno).
- **WONDERWALK:** la Pradera de las Flores mezcla estas seis especies con las flores del kit de naturaleza, y al pie del castillo de Cardona crecen **cardos**, la planta de su escudo. Las flores se cargan después que el resto del paisaje, para no retrasar el arranque.

### v12.70

**WONDERWALK: ardillas de verdad.**

- Las ardillas hechas con esferas se sustituyen por una **ardilla roja** sacada de un modelo 3D con licencia CC0 que aportó Josep. El modelo original pesa 16 MB y 400.000 triángulos, así que no se carga en el juego: se usan cuatro vistas suyas (frente, espalda y los dos perfiles) en una sola imagen de 41 KB (`packs/wonderwalk/ardilla.webp`), y se muestra la que toca según hacia dónde corre o cuando se para a mirar.

### v12.69

**WONDERWALK: flores de la pradera con los modelos del kit.**

- Se retiran las flores poligonales añadidas en la v12.67. La Pradera de las Flores se llena ahora con las flores y arbustos floridos del mismo kit de naturaleza que los árboles (Stylized Nature MegaKit, Quaternius, CC0), en ramos y sueltas, de tamaños distintos y con un tinte suave de color, para que todo tenga el mismo estilo.

### v12.68

**WONDERWALK: el cuento de entrada, en cine.**

- **Cinemática en 3D:** el cuento ya no son dos figuras pegadas sobre un fondo. Se rueda en el propio mundo del juego, con Mevi y la hechicera en el mismo plano y el pergamino escrito a pluma arriba. Página 1: el castillo en fiestas con sus fuegos y los ladrones escabulléndose por el bosque con el botín. Página 2: la entrega de la varita en cuatro tomas (plano general, sobre el hombro de Mevi, primer plano de la varita volando entre chispas y Mevi alzándola). Página 3: las dos miran el camino y Mevi echa a andar.
- **Portal entre planos:** cada cambio de toma o de escena se abre desde el centro como un portal mágico, con anillo de luz y chispas, en vez de un corte o un fundido.
- **Llegada a vista de dron:** al empezar el paseo la cámara baja del cielo en un plano secuencia hasta colocarse detrás de Mevi.
- Sin 3D (equipos muy limitados) se mantiene el cuento ilustrado anterior.

### v12.67

**WONDERWALK: las tres sendas con nombre propio, más vida y la leyenda de Adalés.**

- **Nombres de las sendas** (escritos a pluma, en los tres idiomas): **La Pradera de las Flores** (del inicio al paso 34), **Bosque de los Secretos** (del 34 al 78) y **Senda de Adalés** (del 78 al castillo, con el río y el puente).
- **Pradera de las Flores:** cientos de flores nuevas de formas y colores distintos (tulipanes, margaritas, espigas y pompones) y más del doble de mariposas revoloteando.
- **Bosque de los Secretos:** aullidos de lobo y búhos de fondo; cuando sale un ladrón suena un golpe de tensión, **se ríe si te roba** y **grita al huir** si lo espantas. Son sonidos sintetizados en el propio juego, sin archivos.
- **Senda de Adalés:** recoge la leyenda de la Torre de la Minyona. Según la tradición local, el duque de Cardona encerró a su hija Adalés en esta torre cilíndrica por enamorarse de un príncipe musulmán, y su espíritu aún vaga de noche por la fortaleza. En el juego, una dama de luz ronda la torre al anochecer y Mevi lo comenta al acercarse.
- **Vegetación halófila de Cardona:** al pie de las murallas crecen matas de **salado blanco** (*Atriplex halimus*), de hoja plateada, propias de los suelos salinos que rodean la Montaña de Sal ([Viles Florides · Cardona](https://vilesflorides.cat/vila/cardona/)).
- Los créditos finales citan también la leyenda de Adalés y la Torre de la Minyona.

### v12.66

**WONDERWALK, segunda tanda (indicaciones de Josep del 15-11 por la tarde).**

- **Portada de entrada:** ya no se ve el camino al abrir. Fondo morado como el cartel, la silueta del castillo de Cardona con las ventanas encendidas sobre la luna, Mevi con el pulgar arriba, una estela ondulada de polvo mágico que marca el camino y destellos de varita (polvo de estrellas, chispas sobre el título y un trazo dorado que cruza la pantalla).
- **Carátula nueva** en la estantería (`juegos/wonderwalk.webp`): el castillo real del juego de noche, Mevi y la estela mágica.
- **PAUSA y SALIR** siempre a mano arriba a la derecha (dedo, ratón o mando de la tele); también P y Escape con teclado.
- **Velocidad según el nivel:** la de antes queda para DIFÍCIL; NORMAL camina a un 78 % y FÁCIL a un 60 %. Los ladrones también se acercan más despacio.
- **Mevi algo más pequeña** que los demás personajes: es la joven del grupo.
- **Cuento de entrada:** tras elegir nivel, un pergamino en el que el cuento se va escribiendo a pluma, con letra manuscrita en tinta rojiza (Dancing Script, OFL), en tres páginas: la fiesta del castillo, los ladrones que lo han escondido todo y la **hechicera del camino**, que entrega a Mevi su varita mágica (se ve cómo vuela de una a otra entre chispas). Así tiene sentido que Mevi empiece el paseo con la varita en la mano.
- **La hechicera sustituye al guardián:** es la maga quien pide la lista, revisa la mochila y tiene la llave. Los caballeros pasan a ser **dos soldados que custodian siempre la puerta principal**, uno a cada lado.
- **Varita nueva:** madera tallada con pomo y anillas de oro, punta de cristal y un destello en cruz que va cambiando de color.
- **Rótulos de tramo a pluma:** el nombre de cada tramo se escribe sobre una cinta de pergamino en vez de salir como un rótulo moderno.
- **Puerta secreta de verdad:** ya no está en la fachada ni en una loma. Está en el **muro del costado izquierdo del castillo**, que no se ve llegando por el camino, tapada por matorrales. La hechicera lleva a Mevi rodeando el baluarte, aparta los matorrales, saca su llave, abre el candado, levanta la tranca de hierro y abre una puerta de madera con herrajes; la cámara las acompaña. Alrededor del castillo el terreno es ahora una explanada llana.
- **Banquete con más público:** al fondo del salón, sobre una tarima con alfombra roja, los **tronos del rey y la reina** (el explorador y la pícara, con corona); a los lados la hechicera y los soldados, y más aldeanos saltando, aplaudiendo y sentados a las mesas. Las antorchas y las velas tienen **llama de verdad**.
- **Pirotecnia solo fuera:** ya no hay fuegos dentro del salón. Al salir, el **dron gira despacio sin parar** alrededor del castillo y sube entre palmeras de fuegos en 3D que iluminan las murallas, cada una con su silbido y su estallido.
- **Créditos de cine y fanfarria** al ganar: trompetas, redoble y platillo, y durante el vuelo suben el título, la puntuación, el nivel, el reparto y los créditos hasta el «FIN».
- **Luna kawaii:** tiene cara y carácter; sonríe, se sorprende, pone cara de «ups» al fallar y está feliz al ganar y durante el vuelo.
- **Vida en el paisaje:** pájaros en formación, mariposas y ardillas que corretean; la **senyera ondea** como tela.
- **Puerta de la casamata y cuevas de sal:** la puerta secreta reproduce la de la casamata del castillo de Cardona (arco rebajado de sillares, dos hojas de madera vieja con ventanillo enrejado). Ya no da al salón: lleva a unas **cuevas de sal** inspiradas en la Montaña de Sal de Cardona (galería en arco con vetas plegadas ocres y rojizas, costras blancas, cortinas de estalactitas, montones de sal y focos cálidos), y al fondo la hechicera abre una segunda puerta que entra al banquete.
- **Inspiración:** el escenario está inspirado en el castillo de Cardona, su casamata y la Montaña de Sal (Cardona, Barcelona, Cataluña); se dice también en los créditos finales.
- **Tres idiomas** dentro del juego (español, inglés y catalán): textos, frases de Mevi, cuento y créditos.
- **Castillo con más calidad:** piedra de sillería (hiladas, juntas, desgaste y musgo) en vez de bloques de color, sin los cuadros temblorosos de la fachada (profundidad logarítmica, ventanas con desplazamiento y sombras ancladas). Suelo con más textura (briznas y manchas) y nubes que cruzan el cielo sin parar.
- **Efectos:** se acaban los pitidos; aciertos, fallos y avisos usan la biblioteca común de MSGAME y la **pirotecnia** suena a cohete de verdad (silbido de subida, estallido grave y chisporroteo, repartidos a izquierda y derecha) sincronizada con cada palmera.

### v12.65

**WONDERWALK: música dinámica del paseo.**

- La música del camino («Journey Preparation») va troceada a compás en `packs/wonderwalk/sfx/musica.json` (136 BPM): la **entrada** suena una vez, el **bucle central** (de 0:27 a 2:20) se repite sin costuras todo lo que dure el paseo y, al llegar al guardián, entra el **final** del tema.
- **Intensidad según el punto de la aventura:** suena tapada al empezar y se abre poco a poco al acercarse al castillo; cuando viene un ladrón sube la tensión (más brillo y volumen). En el banquete la sustituye su propia música.
- Se toca con WebAudio, así que el bucle no tiene cortes; en pausa se silencia.

### v12.64

**WONDERWALK: título animado, vuelo de dron final y cartucho con su letra.**

- **Título animado:** las letras de «WonderWalk» caen una a una con rebote y un destello; después ondean suaves y un brillo las recorre cada pocos segundos.
- **Cierre a vista de dron:** tras unos segundos de banquete, la cámara sale del salón, asciende y vuela alrededor del castillo iluminado de noche, sobre el río y el sendero, atravesando capas de nubes, con fuegos en el cielo.
- **El cartucho de WONDERWALK** lleva la misma letra que el título (Berkshire Swash) y el nombre como en el logo, «WonderWalk».

### v12.63

**WONDERWALK: el banquete en el gran salón del castillo.**

- Tras la puerta secreta, la fiesta ya no son fuegos sobre el camino: es un **gran salón 3D** a doble altura (KayKit Dungeon, CC0) con suelo de baldosas, columnas, estandartes rojos, antorchas que titilan, mesas largas con mantel, platos con comida, velas, barriles y un cofre del tesoro.
- **Señores** tras la mesa del fondo (el mago y el guardián), **aldeanos** que aplauden, saludan y comen sentados, y un **bufón** amarillo que salta; Mevi baila en medio. La cámara gira despacio alrededor de la escena.
- **Música del banquete** con sus bucles: entra y luego se repite sin cortes mientras dura la celebración (la del paseo se para).
- Todo se carga cuando Mevi ya está cerca del castillo, para no alargar el arranque del juego.

### v12.62

**WONDERWALK: el guardián del camino y la puerta secreta.**

- Al final del sendero espera un **guardián** (el caballero de KayKit Adventurers, CC0) con sus animaciones: revisa la mochila objeto por objeto («El guardián revisa tu mochila…»).
- Con la lista completa dice «¡Todo correcto! Sígueme» y lleva a Mevi andando hasta una **puerta secreta** en el baluarte izquierdo: la losa se desliza, sale la luz cálida del gran salón y los dos entran; la cámara los sigue y funde hacia la fiesta.
- Los textos hablan del guardián en lugar de la puerta («El guardián del camino te va a pedir», «El guardián no te deja pasar»).

### v12.61

**WONDERWALK: objetos 3D reales que giran al recogerlos** (primer paso del «estandarte»).

- Los objetos son modelos 3D del *Fantasy Props MegaKit* de Quaternius (CC0): la llave, el candelero con su vela, el pergamino, la moneda, el cáliz y la poción; los parecidos son la llave plateada, el candelero y el cáliz dorados, el pergamino rojo, la moneda de cobre y la poción morada; y los señuelos, una zanahoria, una jarra, un libro y una botella.
- Al descubrirlo, el objeto flota y gira sobre su escondite; al cogerlo, vuela girando hasta la mochila de Mevi (ahora un morral de cuero 3D) y se guarda con un destello.
- Las fichas de la lista, de la mochila y del cartel del cruce llevan una foto del propio modelo 3D.

### v12.60

**WONDERWALK: niveles, cruce, niebla, y la mochila y la varita como pidió Josep.**

- **Tres niveles** en la portada: FÁCIL (3 objetos y camino tranquilo), NORMAL (4 objetos, señuelos parecidos y niebla) y DIFÍCIL (5 objetos, la lista solo se enseña al principio, más niebla y ladrones, y un cruce). El nivel elegido se recuerda para el siguiente jugador.
- **Señuelos parecidos:** el mismo objeto en otro color (la llave plateada, el farol azul, la moneda de cobre…), para fijarse bien.
- **Cruce con dos ramales** (difícil): el camino se abre alrededor de una isla de rocas y matas con un poste de dos flechas. Un cartel enseña lo que asoma por cada lado y se elige tocando a la izquierda o a la derecha. Mevi y la cámara siguen el ramal elegido.
- **Niebla que tapa los escondites:** bancos de niebla (humo de Kenney, CC0) que no dejan descubrir lo que hay detrás hasta que el rayo los disipa.
- **Mochila y varita:** la mochila solo carga lo que hace falta y no hay huecos que gestionar. Lo que no se necesita da un fallo corto y se deshace en humo; lo que sí se necesita brilla, vuela girando hasta la mochila y se guarda solo, con un destello. Mevi lleva la mochila 3D a la espalda. Abajo, un hueco por objeto de la lista (en difícil, con interrogantes).

### v12.59

Correcciones de la auditoría en el móvil en vertical (412 × 839, 390 × 844 y 360 × 740):

- **Idiomas:** en el móvil el menú del globo va a lo ancho de la pantalla; ya no se corta por la izquierda y se pueden elegir Español y Català.
- **Mando del móvil:**
  - El botón grande dice la acción de cada juego: SALTAR (BEAT RACER), PESCAR (PATOPESCA), LANZAR (ENCESTA) y TOCAR (WONDERWALK), en vez de DISPARAR.
  - La página del mando ya no carga lo de la pantalla grande: de unas 335 peticiones y 7 MB a 23 y 2 MB, sin los 275 errores 404, y no se da de alta como tele.
  - Un aviso viejo (récord, reconectando…) se borra de la ventanilla al cambiar de fase.
  - La línea del juego y el marcador pasan a dos líneas antes de encoger la letra (mínimo 9–12 px en vez de 7).
  - Los errores de enlace salen en palabras («Sin conexión: revisa internet…») y no como código técnico; la dirección bajo el QR, más grande.
  - En la pestaña JUEGOS sin portadas están también SHATEKI, WONDERWALK y KRAZYGOLF.
- **Menú del juego en vertical:** la carátula ocupa menos y el menú gana ancho; teclas de servicio con letra mayor; en JUGADORES el nombre de cada jugador va en su propia fila y se lee entero; los nombres por defecto siguen el idioma.
- **Partidas con el dedo en vertical:** la tarjeta «Cómo se juega» deja libres arriba el marcador y SALIR y abajo los botones táctiles; en PUNTERÍA las balas quedan por encima de RECARGA; en GRAFFER «PAGAR MULTA» cabe en su botón y la ayuda ya no pisa el dinero; en PATOPESCA el letrero se ensancha y el rótulo cabe dentro.
- **WONDERWALK:** la frase de cómo se juega se parte en líneas en vez de salirse de la pantalla.
- **AJUSTES:** en pantallas táctiles las explicaciones largas se ven enteras.
- **Textos:** boquilla «Media» bien traducida (Medium/Mitjana), «Fin» traducido, «Con el dedo solo puede jugar uno a la vez», la tecla catalana «El mòbil com a comandament» cabe, y el botón de fallos dice su nombre en el idioma elegido.
- **`media-manifest.json`** lista las imágenes de `fondos/`, `gente/` y `objetos/`: la app ya no las busca a ciegas.

### v12.58

- **El modo ligero tiene la misma sala:**
  - Una foto fija sacada de la propia sala 3D (`juegos/lite/`, una por idioma y orientación), sin estanterías ni Mevi: la tele SONIA, la consola nueva, el radiocasete, el mando, el cubo, la lámpara de lava, la lata y el teléfono.
  - Arriba, en fila, las 24 carátulas de las estanterías, dibujadas en 2D. Elegir una abre el menú del juego en la tele, igual que en la sala.
  - Ya no salen la consola antigua ni la torre de cartuchos.
  - En el móvil, las carátulas van en una tira que se desliza.
- **`?diag`:** enseña en pantalla qué tiene el aparato (navegador, memoria, núcleos, pantalla, 3D y gráfica) y en qué paso del arranque está, con los errores. Sirve para saber por qué una tele o un proyector no carga.

### v12.57

- **Carga ligera automática para aparatos con poca capacidad:**
  - **Cuándo se activa:** en teles y proyectores con Google TV y poca memoria, en aparatos sin 3D (WebGL) o con una gráfica floja, MSGAME arranca sin la sala 3D. Sale la consola 2D con la estantería de cartuchos y los juegos van en su versión 2D, con un aviso en el letrero.
  - **Si la sala 3D tarda demasiado** (35 s; 45 s en teles y móviles), pasa sola a la ligera y la recuerda 14 días en ese aparato, para que no vuelva a quedarse la pantalla en negro.
  - **Elegirla a mano:** `?lite` fuerza la carga ligera; `?full`, la normal (y borra lo recordado).
  - **El resto de aparatos** (ordenadores, móviles y teles potentes) siguen con la sala 3D de siempre.

### v12.56

- **Línea de crédito nueva**, la misma que en SCREENS, SYSTEMS y ADPOSTER: «MSGAME v12.56 2026 forma parte del proyecto AVHUB ideado por el fundador de mediaservi.com», en español, inglés y catalán. Si el navegador o el panel guardaban la frase anterior, se cambia sola por la nueva; la dirección «…/#aviso» abre el aviso legal.

### v12.55

- **PUNTERÍA · WESTERN con los sonidos de Josep** (los que dejó en la carpeta western, en `packs/western/`):
  - Si casi le das a un pistolero, la bala rebota en el metal.
  - El bandido cruza la calle corriendo con sus pasos.
  - La dama carraspea al asomarse y se sobresalta si le apuntas. Si casi le das, se le corta la respiración; si le das, grita; si se retira a salvo, suspira.
  - Annie se ríe al asomarse y se queja cuando le das (cuatro quejidos distintos, al azar).

### v12.54

- **El vídeo de la tele ya no se congela:** en algunos navegadores, el avance que pone la tele cuando Mevi recomienda un juego se quedaba parado en un fotograma (por ejemplo, la niebla de HAUNTED HOUSE). El vídeo iba fuera de la página y el navegador dejaba de avanzar sus fotogramas; además, se rebobinaba en cada fotograma y no llegaba a arrancar. Ahora el vídeo va dentro de la página (invisible), se rebobina una sola vez y solo se pinta en la tele mientras avanza de verdad; si se para, sale la carátula en movimiento. La estática cambia en cada dibujo, así que nunca se ve quieta.

### v12.53

- **La tele ya no se queda con la carátula quieta:** cuando Mevi recomienda un juego, el vídeo de la partida no siempre llegaba a tiempo y la tele se quedaba con la carátula fija. Ahora ese vídeo se empieza a cargar unos segundos antes; mientras llega, la tele muestra estática (como buscando canal) y, si tarda mucho, la carátula se mueve.

### v12.52

- **Arranque sin cámaras:** si alguna vez se dejó encendida la entrada de cámara (la capa DIRECTO heredada de VJSHOW), al abrir MSGAME la volvía a encender: buscaba y probaba todas las cámaras, una tras otra, y la app se atascaba. Ahora esa entrada nunca se enciende sola al arrancar; la cámara solo se abre cuando eliges jugar con gestos.

### v12.51

- **BITCLAUD, junto a la carátula de Josep:** la cinta de Claude está ahora de pie al fondo de la mesa, justo debajo de la carátula de MEDIASERVI (autor y coautor juntos, como en la firma), y el cable de los auriculares del walkman ya no la cruza.
- **Su funda, como la de los cartuchos:** la marca MSGAME arriba con la franja de color, el monitor sonriente grande con rayos de portada de juego y el título BITCLAUD con la letra y el relieve de los títulos de los juegos (sin el cielo de estrellas).

### v12.50

- **PUNTERÍA · WESTERN con personajes dibujados** (los que dibuja Josep, recortados del fondo verde, en `packs/western/`):
  - **Enemigos:** el bandido (asoma por puertas, ventanas y esquinas o cruza corriendo la calle), el pistolero de negro (dispara de rodillas) y Annie con su escopeta. Se preparan, apuntan y, si no les das a tiempo, disparan (se ve el fogonazo justo antes).
  - **No disparar:** la dama (se asusta), la vaca y el perro. Si les apuntas, se asustan y huyen corriendo.
  - **Cada acción con su dibujo:** quieto, apunta, dispara, anda, se asusta, le dan y cae al suelo antes de desvanecerse.
  - **Sombras:** cada personaje proyecta su sombra hacia delante, como las casas con el sol del atardecer al fondo, y lleva su sombra de contacto bajo los pies.
  - **Acierto más justo:** cuenta lo dibujado de cada personaje, no un círculo.
  - La gallina, la botella y la lata siguen de momento como emojis.

### v12.49

- **Más pasos con sonido:**
  - **BOLERA:** al cargar el tiro y fijar la fuerza, el barrido de la máquina, los bolos que se colocan y la bola que vuelve por el retorno.
  - **LA FORTUNA:** el impulso al girar la ruleta y el frenazo justo antes del premio.
  - **GRAFFER:** el bote que se agita al cambiar de color y un aviso cuando aparece una forma nueva en la pared.

### v12.48

- **Un sonido para cada paso de la sala:** al elegir un juego suenan la caja al salir del estante, la carátula al abrirse, el cartucho al salir de la caja, el ¡clac! al meterlo y la tele al encenderse. Al volver, suenan los píxeles al evaporarse y la caja al volver a su sitio. Si un fotograma lento se salta un paso, su sonido suena igual.
- **PUNTERÍA:** chirría la puerta cuando alguien aparece en ella, se oye la tierra cuando un zombi sale de su tumba y suena el hierro cuando salta la valla.

### v12.47

- **PUNTERÍA: cada personaje entra por donde tiene lógica.** Cada uno de los 6 escenarios pintados tiene su mapa: puertas, ventanas, tumbas, valla, abertura del muro, suelo, cielo y sitios donde posar objetos.
  - **Fundido:** los que asoman aparecen poco a poco en ventanas y puertas (en las puertas, de cuerpo entero). En Zombieland también asoman por detrás de las lápidas.
  - **Zombis:** salen de la tierra delante de una tumba o por la puerta de una cripta. Para llegar a ti, o entran andando por la abertura de la valla o la saltan; nunca la atraviesan. Solo el fantasma cruza muros y vallas.
  - **Detrás de la valla se ve detrás:** los barrotes, los pilares y los bidones tapan a quien va por detrás. En Western, los cactus de delante tapan a quien pasa por detrás.
  - **A ras de suelo:** los que andan pisan el suelo con su sombra y se hacen más grandes cuanto más cerca están. Salen por una puerta o una abertura y se van por la calle o entran por otra puerta. En Western y Alpine también cruzan la calle de lado a lado.
  - **Objetos posados:** botellas, latas, calabazas y cerebros vuelven a estar encima de barriles, barandas, almenas, pilares y lápidas, en vez de volar.
  - **Warfront:** los coches vienen desde el fondo de la carretera y los soldados se asoman por detrás de los restos y del tanque.

### v12.46

- **BITCLAUD, del tamaño de una cinta:** ahora es la funda de un casete, como la cinta del walkman, apoyada detrás de él con la carátula apaisada (el monitor sonriente a la izquierda y el título a la derecha).
- **Cada cosa con su zona para tocar:** la carátula de mediaservi que queda detrás solo abre tu página desde su mitad de arriba. Abajo, BITCLAUD tiene su propia zona (da un saltito con su sonido) y el walkman la suya, la de las emisoras. Tocar el walkman o la cinta ya no abre la página.

### v12.45

- **La cámara ya no se enciende sola.** Si en una sesión anterior alguien jugó con la mano o con el cuerpo, al volver a abrir MSGAME todos empiezan con ratón o móvil. La cámara y el detector de manos solo se encienden cuando alguien elige «mano» o «cuerpo» en «¿Cómo jugáis?» o la activas en AJUSTES.
- **Al arrancar no se buscan cámaras:** la lista de cámaras se busca al abrir su pestaña de AJUSTES, y la de entradas de vídeo, al tocar su lista.

### v12.44

- **BITCLAUD en la sala:** encima de la mesa, al lado y detrás del walkman, hay una carátula tumbada con la tapa hacia arriba. Es la «cinta» BITCLAUD: el monitor de carita sonriente de Claude (el mismo del Memo AVHUB) sobre un fondo de neón con lluvia de ceros y unos, y el título BITCLAUD. Es de adorno: no abre ningún juego.

### v12.43

- **BEAT RACER, ahora en 3D, en sus dos modos.** La partida es la misma (carriles, saltos, premios, obstáculos y puntos). Mientras llegan los modelos se juega en 2D y la imagen pasa sola a 3D.
- **RUNNER:**
  - la corredora lleva ropa de correr de tu color de jugador y, a la espalda, un dorsal con el texto de la matrícula;
  - corre, salta, rueda al patinar, encaja los golpes y baila al acabar;
  - la calle es de ciudad al atardecer, con edificios, aceras, bolardos, farolas y arcos de neón que laten con la música;
  - refrescos, zumos, medallas, copas, bombas, plátanos y barreras, todo en 3D.
- **DIRTY:**
  - el coche es un todoterreno tipo SUV, naranja como el de 2D y con los cristales oscuros;
  - lleva tu matrícula en el portón, luces de freno, ruedas que giran y giran al virar, y suspensión que rebota al aterrizar;
  - se va ensuciando y levanta polvo;
  - corre por un camino de tierra en un pinar al atardecer, con postes de rally y arcos de control con bombillas que laten con la música;
  - en el camino hay rayos, banderas de cuadros que ondean, copas y billetes con alas (estos, saltando), conos con larguero, coches de policía de frente con las luces encendidas, fardos de paja y vallas de rally.
- Los modelos se cargan solo al jugar y, al acabar la partida, se libera lo que ya no hace falta.
- Créditos de los recursos (Quaternius y Kenney, CC0) en `packs/racer/CREDITOS.md`.

### v12.42

- **La cámara ya no se abre sola al arrancar.** Solo cuando la pides: con «Probar la cámara» en AJUSTES › Cámara, con su interruptor o al elegir ✋ Mano o 🧍 Cuerpo en «¿Cómo jugáis?»; ahí, si aún está cerrada, se abre al pulsar JUGAR.
- **Al salir de la partida la cámara se cierra** (salvo que estés mirando la pestaña Cámara).
- **Gasta mucho menos y el juego ya no va a saltos:**
  - la profundidad de la RealSense solo se abre en «lo más cercano» o al probarla en AJUSTES (en el Mac no llega y era lo que más cargaba);
  - vuelve el detector de manos ligero;
  - el detector mira la imagen 30 veces por segundo como mucho y, si el equipo va justo, más espaciado; en AJUSTES › Cámara se ve cuánto tarda y cuántas veces por segundo mira.
- Sin elegir mando, nadie juega con la cámara: el móvil si está enlazado y, si no, el ratón.

### v12.41

- **«¿Cómo jugáis?» antes de cada partida.** Cada jugador elige su mando:
  - 🖱 ratón (el dedo, en una pantalla táctil), 📱 móvil, ✋ mano o 🧍 cuerpo (solo en BEAT RACER); se pueden mezclar, uno con cada cosa;
  - al lado de cada uno se ve al momento si su mando está listo: el móvil enlazado (o su código QR para enlazarlo ahí mismo), la cámara abriéndose, la mano o el cuerpo a la vista;
  - se maneja con el ratón, el dedo o las flechas y OK del mando de la tele; se empieza con JUGAR, con el botón del móvil o juntando los dedos; con un solo jugador, volver a pulsar lo elegido también empieza;
  - después sale la carta de cómo se juega con esos mandos, se calibran solo los móviles que lo necesitan y empieza la cuenta atrás;
  - con «Otra vez» y en el turno siguiente no se vuelve a preguntar.
- **La mano es el mando de un jugador**, con su nombre y su color, en vez de entrar como un jugador nuevo («Mano 1»). Los puestos que ocupaban las manos vuelven a ser jugadores normales.
- **La mano en PALOTERAPIA, mucho más fiable:**
  - en un golpe rápido la cámara pierde la mano un instante; antes, al volver a verla lejos, el juego creía que era otra mano y el golpe no contaba; ahora sigue siendo la misma;
  - el sable, la espada o el bate siguen la inclinación de la mano, y en un golpe rápido se ponen de través para cortar todo lo que barren;
  - detector de manos más fino (modelo completo; si el equipo no llega a tiempo, pasa solo al ligero), cámara a 60 imágenes por segundo para que la mano salga menos movida y, si el detector se queda colgado, se le vuelve a pedir;
  - solo se siguen tantas manos como jugadores juegan con la mano.
- **La carta de cómo se juega, también con el ratón, el dedo y el teclado:** apuntar, hacer clic, el golpe rápido, el clic derecho o la R para recargar, las flechas y el espacio de la BOLERA, y en pantallas táctiles arrastrar, tocar y los botones ◀ ▶ ● ⟳.
- En los jugadores del cartucho, cada uno lleva el icono de su mando (el móvil, apagado si aún no está enlazado).
- AJUSTES › Cámara: «Usar la cámara para jugar» abre la cámara sola al arrancar; la información dice qué modelo usa el detector y cuánto tarda.

### v12.40

- **Guía de mandos antes de cada partida**, como la tarjeta de seguridad de un avión: tarjetas con dibujos que se mueven explican cómo se juega **con el móvil**, **con la mano** o **con el cuerpo**, según los mandos que haya en la partida:
  - con el móvil: apuntar, pulsar el botón del juego (DISPARAR, SALTAR, PESCAR, LANZAR o GOLPEAR), agitar para recargar en PUNTERÍA, el golpe rápido en PALOTERAPIA y el balanceo de la BOLERA;
  - con la mano: enseñar la palma a la cámara, moverla y juntar pulgar e índice; en «Lo más cercano», empujar hacia la pantalla;
  - sale la primera vez que un grupo de mandos juega a cada juego (y otra vez si entra alguien nuevo), dura 11 segundos y se salta disparando, tocando la pantalla o con OK.
- **Jugar con el cuerpo entero (BEAT RACER).** Tercer modo en AJUSTES › Cámara: con MediaPipe Pose, en el propio equipo, un paso al lado mueve el coche o el corredor por la pista y un salto de verdad salta los muros. Mueve al jugador que tiene el turno, como el ratón. Funciona con la imagen de color, también en el Mac.
- **AJUSTES dentro del menú del cartucho**, para cambiarlos sin sacar el cartucho. Al cerrarlos se vuelve al mismo menú. JUGAR pasa a ocupar las dos filas.
- En la lista de jugadores, quien juega con la mano lleva el icono de una mano, no el de un móvil.

### v12.39

- **AJUSTES se cierra a la vista.** Un botón **CERRAR** a la derecha de las pestañas de AJUSTES vuelve a los juegos; en el móvil se queda en la ✕. Escape, o el botón «atrás» del mando de la tele, también los cierra, aunque la sala esté detrás.
- **RealSense en un Mac.** macOS no le pasa al navegador la profundidad de la RealSense, porque no maneja su formato de 16 bits; solo llega la imagen de color. En un Mac, la vista de profundidad de la pestaña Cámara ya no se queda vacía: dice «En Mac no hay profundidad» y propone jugar con «La mano» o conectar la cámara a un PC con Windows o Linux. Lo mismo sale en la línea de información si se elige la profundidad o el modo «Lo más cercano».

### v12.38

- **Jugar con gestos, sin móvil.** Nueva pestaña **Cámara** en AJUSTES, pensada para la Intel RealSense D435 y válida con cualquier webcam:
  - eliges la cámara de color y, con una RealSense, también su entrada de profundidad;
  - «▶ Probar la cámara» enseña lo que ve cada una: la imagen con el esqueleto de las manos detectadas y la profundidad en colores, con su resolución, sus fps y si el navegador entrega la profundidad completa (16 bits) o recortada (8 bits);
  - con **«Jugar con gestos»** cada mano es un jugador (hasta dos): la mano mueve la mira o el cursor igual que el móvil al apuntar, y juntar el pulgar y el índice es el botón de disparo. Sirve en los juegos que se juegan apuntando y pulsando, como PUNTERÍA o SHATEKI;
  - en el modo **«Lo más cercano»** se sigue, con la profundidad, lo que esté más cerca de la cámara, también a oscuras, y se dispara empujando la mano hacia la pantalla;
  - si se deja activado, la cámara arranca sola al abrir MSGAME (instalaciones y showrooms).
- La detección de manos es MediaPipe Hands (Google, licencia Apache 2.0) y se hace en el propio equipo: la imagen no sale de él. La primera vez se descarga de jsDelivr; la política de privacidad lo recoge.

### v12.37

- **La radio de la sala, en pausa y sin emisoras.** Las emisoras de internet de la v12.36 se quitan: SomaFM pide expresamente que sus enlaces directos sean solo para escucha personal, y las demás no dan permiso para sonar en locales. Mientras no haya emisoras con permiso, en la sala suena la música de siempre y el walkman no hace nada. El mecanismo de la radio (ruido de sintonizar, turnos de 6 minutos, el casete que cambia de emisora) se queda listo para cuando las haya.

### v12.36

- **Radio en la sala:** cuando la música de la sala ha sonado una vez (la entrada y una vuelta del bucle, poco más de un minuto), se funde con el ruido de sintonizar un dial y empieza una emisora al azar. Cada 6 minutos, ruido otra vez y la siguiente. Son 14 emisoras sin anuncios, de música sola: synthpop de los 80, synthwave, chill y lounge. El nombre de la que suena sale en el LCD.
- **El casete del walkman cambia de emisora:** cada pulsación pone la siguiente de la lista y la deja fija, sin cambios cada 6 minutos, hasta que vuelvas a pulsar. Después de la última, la radio se apaga y vuelve la música de siempre; otra pulsación la enciende de nuevo.
- La radio solo suena en la sala. En los juegos, el menú del juego y AJUSTES suena la música de siempre, y al volver sigue la misma emisora. Respeta el silencio (F10, N o SONIDO) y la salida de audio elegida.
- Si una emisora no responde, se prueba su otro servidor y después otra emisora. Sin conexión, sigue la música del menú y lo vuelve a intentar a los 5 minutos.
- Emisoras (cada una, de su web): SomaFM (Underground 80s, Vaporwaves, Groove Salad, Groove Salad Classic, Space Station Soma, Lush, Beat Blender, Secret Agent, Illinois Street Lounge y PopTron · somafm.com), Nightride FM, Chillsynth FM y Spacesynth FM (nightride.fm) y Radio Paradise Mellow Mix (radioparadise.com). MSGAME solo las escucha en directo desde sus servidores: no guarda ni retransmite nada.

### v12.35

- **El cartucho dice qué variante es:** con un juego de saga (PALOTERAPIA, PUNTERÍA, BEAT RACER, ENCESTA), la pegatina del cartucho enseña el nombre de la saga arriba y debajo el trozo de la carátula con el de la variante (HAUNTED, ALIENS, RUNNER, BALLHOP…), en vez de repetir la saga.
- **Carátula de MEDIASERVI con tu material:** tu cara en el aro de neón y el rótulo MEDIASERVI.com, sobre los haces de luz verdes, azules y morados; como el rótulo ya va en la imagen, no se pinta otro título encima.

### v12.34

- **Rótulos DYMO de verdad en las baldas:** el nombre de cada juego va en una cinta negra con las letras blancas en relieve de la letra Dymo, un poco torcidas como cuando se graban a mano. Las letras van ya dibujadas en `juegos/dymo.webp`; la fuente no está en el repositorio.

### v12.33

- **Logo nuevo de MSGAME:** el que aprobaste. «MS» en Staatliches (la letra de GAME), blanca y gruesa, sobre dos fichas rectas moradas con el degradado del MS de siempre y sombra verde; se pisan entre ellas y la S pisa a la G. «GAME» y la calavera no cambian. Está en todas partes: cabecera, mando del móvil, rótulos de las estanterías, cajas, cartuchos, tele y versión con lema.
- **Aura de Mevi que se ve:** la carátula que recomienda Mevi brilla ahora en verde lima y cian, que contrasta con las carátulas moradas y con la madera, y late como un destello para que se note de lejos.
- **SONIDO OFF en el LCD:** el aviso de que no hay sonido ya no es una burbuja. Sale en rojo en el LCD de puntos de arriba al quitar el sonido y, mientras siga quitado, un mensaje sí y otro no. Pulsando el LCD con el aviso rojo vuelve el sonido.
- **Dos carátulas que son webs:** en los dos huecos que estaban detrás del radiocasete y de la lámpara hay dos carátulas con aspecto de juego: MEDIASERVI (tu cara sobre un sol retro con rejilla de neón, «ESTUDIO AUDIOVISUAL») abre mediaservi.com, y AVHUB (la carta de ajuste 4K con la luna, «TOOLS FOR AV PEOPLE») abre avhub.mediaservi.com, cada una en otra pestaña. Al pasar por encima, la tele enseña la web. No salen como cartuchos en el móvil.
- **Tele SONIA:** el logo, un par de tonos más visible, sin dejar de ser discreto.
- **Avances de partida en la tele:** cuando Mevi recomienda un juego, la tele enseña un vídeo corto de una partida de verdad de ese juego (PUNTERÍA Haunted y Western, PALOTERAPIA Aliens y Zombies, PATOPESCA, BEAT RACER, GRAFFER, LA FORTUNA, BOLERA y KRAZYGOLF). ENCESTA, SHATEKI y WONDERWALK enseñan de momento su carátula en movimiento.

### v12.32

- **Mevi recomienda con magia:** cuando Mevi te sugiere un juego, su carátula desprende un aura morada en degradado (rosa, morado y violeta), con destellos de cuatro puntas que la rodean y un sonido de campanillas. Así sabes de qué juego habla. Si recomienda ENCESTA, brillan BALLHOP y BASKET.
- **Avance en la tele:** a la vez, la tele pasa por un fundido de ruido estático (con su chisporroteo) y enseña el avance de ese juego, con el cartel de «ELIGE UN JUEGO» arriba. Al acabar, ruido otra vez y vuelve el menú. De momento el avance es la carátula del juego en movimiento; los vídeos de partida se añadirán juego a juego.

### v12.31

- **Usa tu móvil como mando:** si no hay ningún móvil enlazado, en el menú del cartucho aparece junto a JUGAR la tecla «Usa tu móvil como mando». Abre una pantalla con un código QR por cada jugador activo, con su color y su nombre: cada móvil que lo escanea entra en ese puesto y conserva su color. Al enlazarse, su código cambia por un móvil verde y «Conectado», y cuando están todos la tele vuelve sola al cartucho. Los códigos se ajustan para que quepa todo sin desplazar en cualquier pantalla.
- **Móvil verde en el menú:** el jugador que ya tiene el móvil enlazado lleva un icono de móvil verde junto a su puesto. Al pulsar JUGAR se juega con el móvil.
- **Mando del móvil:** la cruceta va centrada y más arriba, con el botón de acción debajo. En los huecos de abajo de la cruceta hay un botón ATRÁS (izquierda) y otro de SILENCIO (derecha), que se tacha en rojo cuando el sonido está apagado. En un móvil bajo, la cruceta encoge lo justo, y si en GRAFFER no cabe ni así, el botón de acción se pone a su lado.
- **PALOTERAPIA:** el botón de acción del mando ya no cambia de arma; ahora golpea (corta o batea lo que esté a tiro junto a la hoja). El arma solo se cambia con sus botones: láser, espada y bate.
- **Estanterías:** hay 32 huecos y 22 carátulas distintas. Cada carátula distinta ocupa un hueco que se ve entero desde la cámara de la sala; las 10 repetidas van solo donde tapan Mevi, el radiocasete, la lámpara, la lata o la mesa. KRAZYGOLF, WONDERWALK y SHATEKI ya no quedan escondidos.
- **Consola:** el icono de JUGADORES ya no lleva micro. Los iconos de JUGADORES y RÉCORDS van serigrafiados en gris oscuro (el trofeo ya no es dorado) y el texto de JUGAR y EXPULSAR va en negro. El rojo de EXPULSAR es más claro para que se lea bien.
- **Tele SONIA:** el logo de la carcasa es mucho más discreto: más pequeño, del color del plástico y con un relieve muy suave.

### v12.30

- **KRAZYGOLF con su título nuevo:** el que elegiste (C1), con cielo y césped, letras hinchadas de colores, la O como pelota de minigolf con hoyuelos y la banderita del hoyo pegada al lado izquierdo de la K, apuntando a la izquierda. «MINIGOLF GAMBERRO» va escrito como con tiza, pero legible. Sale en la portada del juego, en horizontal y en vertical.

### v12.29

- **KRAZYGOLF con hoyo de verdad:** el campo tiene un agujero real con su copa (forro blanco arriba, paredes y fondo oscuros), borde metálico y la bandera clavada en su casquillo. La bola cae dentro por gravedad, bota en el fondo y se queda contra la pared, y la bandera sale del hoyo como cuando la quitas.
- **Física del borde:** fuera el imán que arrastraba la bola. Ahora el borde inclina la bola hacia dentro: si llega lenta y centrada, cae; si va rápida o rozando, ronda el borde («clinc») o pasa por encima y sigue.
- **Flecha de tiro nueva:** en 3D, pegada al césped, con chevrones que corren, punta y una estela de puntos que marca la dirección. Va de verde a rojo con la fuerza.

### v12.28

- **Teléfono rojo con QR en el monitor:** al pasar por encima del teléfono rojo de la mesa, o al seleccionarlo con el mando de la tele, el monitor enseña el código QR para unirse con el móvil y el rótulo «ÚNETE CON EL MÓVIL». Si el QR aún se está preparando, lo dice y aparece en cuanto está listo.

### v12.27

- **Cinemática del cartucho más natural:** la cámara se mueve como llevada en mano, con un vaivén muy suave. La mano llega a la caja en arco y, antes de sacarla, la empuja un pelín, como cuando algo pesa. El cartucho baja hacia la consola en arco y se encaja en la ranura con un pequeño vaivén. Al acabar, la mano se retira acelerando con suavidad.

### v12.26

- **Mevi en la sala, con más sentido:** al aparecer solo dice «¡Hola! Soy Mevi. ¿Jugamos?». Al llegar a la esquina señala las estanterías: «Elige un juego de la estantería». Si no eliges, cada 20 segundos te recomienda un juego según su temática (miedo, bolos, espacio, feria, golf, velocidad, arte, paseo mágico, vaqueros, suerte, tiro japonés, canastas y zombis), señalando las estanterías. En español, inglés y catalán.
- **Sonidos de Mevi:** un «¡tachán!» brillante al aparecer (en lugar del boing), un «tup» al aterrizar del salto y pasitos de dibujo animado mientras cruza hasta la esquina.

### v12.25

- **SHATEKI sin premios tapados:** cuando sale el panel de premios y el QR para unirse con el móvil, la galería se aparta a la derecha y se encoge un poco, así que ningún premio queda debajo del panel (antes los de la izquierda de cada balda no se veían). La mira sigue apuntando bien.

### v12.24

- **BALLHOP sin rótulos metidos en las torres:** el rótulo de cada máquina estaba en el mismo sitio que las torres laterales y, en las máquinas de los lados, quedaba cortado («BALLHO», «ALLHOP»). Ahora va delante y por encima de las torres, un poco más ancho, y las máquinas de los lados están más separadas.

### v12.23

- **KRAZYGOLF sin objetos que se mezclan:** auditados los seis campos (CLÁSICO y KRAZY) con una prueba de cajas. El ventilador del despacho y el molino del CLÁSICO ya no meten la base dentro del campo ni del borde. El ratón, los libros y la estantería ya no se hunden en la mesa o el suelo; todas las piezas de los packs se apoyan solas en el suelo. Se han recolocado el cactus de la encimera (pisaba la cuchara de palo), los libros del despacho (pisaban el ventilador y el ratón) y, en el salón, el sillón, la estantería, la planta y el cactus, que se metían unos en otros y en el sofá y la mesita.
- **Mevi burlón en KRAZYGOLF:** mientras suelta sus ironías tiene un ojo entornado y habla con la boca torcida; al acabar la frase sonríe con cinismo y saca la lengua.

### v12.22

- **BALLHOP sin bolas enganchadas:** si una bola se mete entre el aro de fuera y el lateral, rebota por encima del aro y sigue rodando donde le toque; ninguna bola se queda parada en el tablero.
- **BALLHOP con música larga y dinámica** (`packs/ballhop/`): entrada y bucle de 72 s con metales cómicos, galop de circo en las dos últimas bolas de la partida y cierre de circo al acabar.
- **Fuera el «fondo propio»** de PUNTERÍA y las notas de fondos propios de otros juegos: venían de VJSHOW y los escenarios los diseñamos nosotros.
- **Mevi señala con la palma abierta**, los dedos juntos y estirados.
- **WONDERWALK (en desarrollo):** solo sale el ladrón encapuchado y camina pegado al terreno, también en las colinas.

### v12.21

- **Música propia para el cartucho:** desde que Mevi coge el cartucho hasta que empieza el juego suena un tema arcade (`packs/cartucho/`), con su entrada durante la animación y un bucle de 16 compases en el menú del juego. Al volver a la sala sigue la música de los menús, sin repetir la entrada.
- **Iconos nuevos en la consola:** JUGADORES con dos personas y un micro, y RÉCORDS con un trofeo.

### v12.20

- **Mevi señala con dos dedos**, como en los dibujos animados: índice y corazón juntos y extendidos, el meñique recogido y el pulgar doblado sobre la palma. Comprobado con la prueba de choques: ningún dedo se mete en el cuerpo.
- **Rótulos de las estanterías en cinta DYMO:** cada juego lleva su nombre en una cinta de plástico de su color, con las puntas cortadas en pico y letras blancas en relieve, grandes y fáciles de leer.
- **WONDERWALK (en desarrollo):** los ladrones son personajes 3D animados de KayKit que se acercan a escondidas, golpean o roban un objeto y salen corriendo.

### v12.19

- **Mevi sin dedos dentro del cuerpo:** el pulgar va hacia fuera y se han recolocado los brazos de todas las posturas (saludo, pulgar arriba, visera, manos en la cintura, balanceo, señalar y andar) comprobándolas con una prueba de choques; ningún dedo, pulgar ni palma se mete en el cuerpo, la cabeza o las piernas.
- **Teclas de la consola con iconos dibujados, grandes y claros:** JUGAR es la tecla más grande (triángulo y rótulo), EXPULSAR es cuadrada (su símbolo de expulsar), y JUGADORES y RÉCORDS llevan dos siluetas y un trofeo dorado en vez de emojis.
- **El cubo de la tele lleva a la portada de AVHUB** (al pulsarlo, o con el mando de la tele; al pasar por encima, el monitor dice «AVHUB»).
- **Cubo más realista:** cada piececita tiene un solo color, así que las pegatinas que se tocan en una arista o una esquina son del mismo color.

### v12.18

- **Fuera los visuales de VJSHOW:** MSGAME ya no los pinta ni los enseña. Entre turnos, al calibrar o al acabar una partida (por ejemplo, después de KRAZYGOLF) se ve un fondo azul noche como el de los menús, no los efectos de VJSHOW. Sin juego, las pantallas de la sala muestran la sala de juegos. El motor solo trabaja para las pantallas de BOLERA, y ahorra GPU el resto del tiempo.

### v12.17

- **Pegatinas de los cartuchos:** cada cartucho lleva la carátula de su propio juego. Antes, los juegos sin foto de fondo (KRAZYGOLF, WONDERWALK, SHATEKI y los demás) salían con el dibujo de PALOTERAPIA, y los otros con un dibujo genérico en vez de su carátula. Revisados los 22.

### v12.16

- **Calavera nueva:** el ojo derecho ya no es una estrella sino una cruceta de mando, como si guiñara. Cambia en todos los sitios: logo e isotipo, iconos de la app (192 y 512), cabecera, mando del móvil, monitor y consola de la sala, estanterías y cartuchos.
- **Botón JUEGOS:** lleva la calavera como icono.

### v12.15

- **BOLERA:** fuera el aro de color del jugador que rodeaba la bola en las partidas de varios jugadores; le quitaba realismo. El turno se sigue viendo en el marcador.

### v12.14

- **Mevi en la sala de juegos:**
  - guantes de verdad, como la mano que coge el cartucho: puño, palma, tres dedos con falanges y pulgar;
  - entra saltando y saludando con la mano abierta; después cruza la sala andando (piernas, brazos y balanceo) hasta la esquina;
  - en la esquina va cambiando de postura: pulgar arriba, mirando las estanterías con la mano de visera, manos en la cintura, balanceándose y marcando el ritmo con el pie;
  - si tardas en elegir, te saluda y señala las estanterías con el bocadillo «¡Mira las estanterías! Elige un cartucho.».

### v12.13

- **Interruptor POWER en la consola** (a la derecha de JUGADORES y RÉCORDS): un basculante negro con OFF arriba, ON abajo y luz roja.
  - Al arrancar MSGAME se oye el «clack» al encenderlo, mientras la sala se enciende como una tele de tubo (si el navegador deja sonar audio antes de tocar nada).
  - En OFF: «clack», la tele de tubo se apaga en una línea y un punto, sube una niebla digital de interferencia con su siseo y se vuelve a la portada de AVHUB.
  - Al pasar por encima, el monitor muestra «APAGAR».

### v12.12

- **Colores de los jugadores:** nunca se repiten. Si un móvil trae el color de otro jugador, se queda con el suyo; si en la lista eliges un color que ya tiene otro, os lo intercambiáis. Un móvil que llega con el nombre por defecto de otro puesto («Jugador 2» en el puesto 1) toma el de su puesto.
- **Ambiente en todos los juegos:** cada juego lleva dos capas sutiles de movimiento según su fondo y su temática (niebla, nubes, humo, polvo en la luz, ascuas, nieve, vapor, pétalos, destellos, haces de focos, sombras de nubes…), por encima del escenario y por debajo de los marcadores, sin tapar la jugada (`lib/ambiente.js`).
- **Música de los menús dinámica:** la de siempre, cortada en entrada, bucles y final (`packs/menu/`). Cambia de bucle en la siguiente barra según dónde estés: la sala o AJUSTES, jugadores y récords (más tranquila). Al elegir un cartucho suena su propio tema arcade (`packs/cartucho/`) hasta que empieza el juego.
- **AJUSTES más limpios, con la estética de los menús de los juegos:** solo queda lo que usan los juegos, en tres apartados: PANTALLAS (cuántas, salidas y qué muestra cada una), AVISOS y SONIDO. Fuera lo heredado de VJSHOW: mezcla, edge blending, corrección, mapeo, salida avanzada, formato, fuente de audio y ritmo (lo quitado queda siempre en sus valores de fábrica).

### v12.11

- **Arranque:** al cargar MSGAME ya no asoma la portada antigua con el portacartuchos vertical. La pantalla queda en negro (con un puntito de espera) hasta que la sala está lista y entonces **se enciende como una tele de tubo**: una línea blanca que se abre de lado a lado, se despliega de arriba abajo y la sala aparece con un destello que se asienta. El mando del móvil no lo lleva.

### v12.10

- **Consola de la sala:**
  - JUGADORES y RÉCORDS son ahora teclas **redondas y más pequeñas**, solo con su icono en grande, en su propio hueco, separadas de JUGAR y EXPULSAR;
  - al pasar el ratón (o el foco del mando de la tele) por cualquier tecla, el **monitor muestra su nombre en grande**;
  - el logo de la carcasa es solo «MSGAME», **grabado en el plástico** (ya no a color);
  - la **calavera, también grabada**, en el centro de la consola, entre los dos grupos de teclas.

### v12.9

- **Mando del móvil:**
  - la **cruceta con OK** queda fija en el mismo sitio en todos los juegos y más pequeña, para que quepan más botones;
  - al lado, un **botón de acción fijo** (redondo, como el de ¡GIRA!) que cambia de icono y texto según el juego: JUGAR, DISPARAR, ¡GIRA!, LANZAR, GOLPEAR, SPRAY o ARMA;
  - en vertical van debajo de los botones del juego; en horizontal, en una columna a la derecha;
  - en **GRAFFER** la cruceta mueve los botes por una barra horizontal, con el elegido en el centro y más grande; OK lo escoge.

### v12.8

- **Mando del móvil rediseñado:**
  - cabecera con el logo de MSGAME, un botón de **inicio** en el centro (deja el juego y vuelve a la sala) y el jugador;
  - pie en morado con CONTROL, JUEGOS y AJUSTES;
  - la **cruceta siempre en el centro** en todos los juegos, con los botones de cada juego en su sitio y con su color;
  - **JUEGOS** enseña los 22 cartuchos con su pegatina (la portada de cada uno, que manda la pantalla y el móvil guarda); al tocar uno, Mevi lo mete en la consola;
  - **CALIBRAR** solo en AJUSTES.
- **Vincular desde el teléfono rojo:** en cuanto el móvil se enlaza, la pantalla vuelve sola a la sala para elegir juego.

### v12.7

- **Ranura de la consola a la medida del cartucho:** la boca era casi el doble de ancha y de honda que el cartucho; ahora le deja solo la holgura justa, con su luz también ajustada.

### v12.6

- **Mevi habla con ondas:** el texto va en un bocadillo cerrado, sin pico; entre la cara de Mevi y el bocadillo, por encima de los dos, tres ondas magenta semitransparentes parpadean mientras habla, como las de un megáfono.

### v12.5

- **Brazos de Mevi proporcionados al meter el cartucho:** las manos quedan a la distancia de un brazo de verdad (antes, al doble), los hombros salen más abajo y, al final, la mano se retira hacia el hombro en lugar de subir estirando el brazo.

### v12.4

- **Mevi habla en los juegos:** donde había un círculo con la M, ahora sale la cabeza de Mevi (melena, ojos de estrella y mofletes) que entra con un saltito, mueve la cabeza y abre y cierra la boca mientras habla, con el texto en un bocadillo que le sale de la boca. En KRAZYGOLF (el narrador) y en WONDERWALK (las explicaciones). Dibujo común en `lib/mevi2d.js`.

### v12.3

- **Calibrar cuando tú quieras:** el mando ya no se calibra solo al conectarse. En la esquina de arriba del móvil hay siempre un botón **CALIBRAR**: al pulsarlo, apunta al centro de la pantalla y mantenlo quieto. Al conectar, la pantalla solo lo recuerda con un aviso.
- **Lámpara de lava con física:** la cera se calienta abajo y sube despacio, se enfría arriba y baja; las gotas chocan, se aplastan al tocarse como si se fundieran, rozan el cristal y derivan de lado.

### v12.2

- **KRAZYGOLF con sonido de verdad:** música dinámica (entrada, juego, tensión en el último hoyo o cuando el hoyo se complica, y final en la tarjeta), golpe, barrido del palo, bola dentro del hoyo, rebotes según la pelota, harina o arena, fanfarria en el hoyo en uno y pájaros en CLÁSICO y SIMULATOR. Todo con el motor común `lib/msaudio.js`.
- **KRAZYGOLF más vivo:** palo de golf que se ve apuntar, coger impulso según la fuerza y golpear; polvo al golpear, harina o arena al entrar y confeti al embocar.
- **Modelos de packs:** en CLÁSICO, molino de viento con las aspas girando, banderines y un castillo (Kenney Minigolf Kit); en KRAZY, muebles y objetos de casa (KayKit Furniture Bits). Ambos CC0.
- **Ajustes de MSGAME:** fuera el interruptor «Apagar las demás capas al jugar», que venía de VJSHOW y ya no tenía sentido: al jugar queda siempre solo el fondo del juego.

### v12.1

- **Mando del móvil estable, se coja como se coja.** El puntero ya no da golpetazos de lado a lado. Antes solo contaba el borde superior del móvil: con el móvil de pie (como una cámara o una espada) ese borde mira al techo y el giro quedaba indefinido, así que el puntero saltaba. Ahora se mezclan el borde superior y la espalda del móvil, cada uno con más peso cuanto más horizontal está: funciona igual tumbado como un mando a distancia, de pie o en medio.
- **Calibrado más fiable:** al no temblar el giro, el calibrado automático encuentra el móvil quieto enseguida y toma el centro bueno.
- **Sin tirones:** un dato suelto que salta lejos y vuelve en el siguiente (ruido del sensor o de la red) se descarta; si los datos se retrasan, el puntero se queda donde estaba en vez de saltar al centro de la pantalla.
- Biblioteca común de efectos y motor común de sonido (`lib/msaudio.js`) preparados para la música dinámica de los juegos.

### v12.0

- **MSGAME es una app independiente.** Hasta la v11.8 su `index.html` se generaba a partir del de VJSHOW; desde esta versión el código fuente de MSGAME vive en este repositorio y se desarrolla aquí. Los juegos, sus imágenes, sonidos, paquetes y borradores están solo en MSGAME; VJSHOW ya no los lleva y su botón de juegos abre esta web.
- **WONDERWALK, borrador 3:**
  - **Mevi es la única caminante** (ya no se elige personaje): melena negra, ojos de estrella, mono morado, cinturón con la «M», guantes y botas lima, y la varita en la mano derecha. Camina, mueve los brazos, levanta la varita al disparar y salta en la fiesta.
  - **Rayo mágico:** al tocar, de la punta de la varita sale un rayo hasta el punto exacto donde se apuntó, con destello, anillo de impacto y chispas; Mevi gira la cabeza y el brazo hacia ese lado y la escena se ilumina un instante.
  - **El castillo es una réplica del de Cardona**, modelada por código a partir de las fotos de Josep: baluartes en talud con la puerta al final del sendero, segundo recinto con la rampa en diagonal y la escalinata, torre de la Minyona (tronco de cono con su antepecho y la torrecilla de chapitel), el cuerpo de la entrada con el gran arco de celosía, el bloque alto del parador con sus ventanas, la colegiata de Sant Vicenç con el campanario de tejado a cuatro aguas, tejados de teja, cipreses, pinos y la bandera. Sillares con tono variable, ventanas que se encienden al anochecer y focos cálidos que lo iluminan de noche. Al llegar, la cámara levanta la vista para enseñarlo.
  - **Gráficos y sombras:** árboles, pinos, arbustos, hierba, helechos, flores, setas y rocas de verdad (modelos de Quaternius, CC0); sombras más finas y largas (mapa de 2048), suelo con grano, río con reflejos que corren, sol bajo con resplandor, nubes, luciérnagas, charcos de luz bajo las farolas y cielo en tres franjas. Los escondites de piedra y arbusto usan también esos modelos.
  - **Calidad automática:** si el equipo no llega a unos 22 fotogramas por segundo, el juego baja solo un escalón (menos sombras, menos distancia de plantas y menos resolución). Se puede fijar con `?cal=0`, `1` o `2`.
  - **Sonido:** banda sonora («Journey Preparation») durante el paseo, sonido mágico al disparar la varita mezclado con un impacto de rayo, y sonidos propios al apartar la zarza, espantar al ladrón y en la fiesta. Respeta el silencio de MSGAME.
  - **Título con la letra de la carátula** (Berkshire Swash), blanca y con volumen.
  - Créditos y licencias de los recursos en `packs/wonderwalk/CREDITOS.md`.

### v11.8

- **KRAZYGOLF · modo KRAZY en 3D**, a la altura del clásico: cada hoyo es un rincón de casa modelado entero. La encimera (mantel de cuadros, terrones de azúcar, tostadora con sus tostadas, harina derramada, taza, aceitera, frutero, salero), el despacho (vade, libros, teclado con teclas, ventilador de sobremesa que gira, monitor, flexo, lápices) y el salón (alfombra con flecos, piezas de construcción, puf, robot aspirador, sofá, lámpara y planta). Las pelotas absurdas también son 3D: huevo, cubito de hielo translúcido, albóndiga, saltarina que bota y pelota de playa.
- **KRAZYGOLF · modo nuevo SIMULATOR**: simulador de golf como los de sala, visto desde detrás de la bola. Campo propio e inventado, **AVHUB Golf Links & Park**, de 9 hoyos con trazado de ida y vuelta: sale de la casa club por el parque (arbolado, lagos, un río con puente), llega a la costa (dunas, búnkeres de olla, hierba alta, viento, faro y mar) y vuelve a la casa club. Recorrido corto de 3 hoyos o completo de 9 (par 36).
  - Terreno con relieve, calles segadas a franjas, greens, antegreens, rough, arena y agua; cada suelo frena y penaliza distinto. Nueve palos (del driver al putter) con recomendación automática, viento, efecto, bote y rodadura, agua y fuera de límites con penalización, putt dado a menos de un metro.
  - Pantalla de simulador: panel de datos (distancia al hoyo, palo, alcance, lie, viento), plano del hoyo, marca de caída, traza del vuelo y datos del golpe (vuelo, total, velocidad de bola, altura, desvío).
  - **Logo de AVHUB** en la casa club, las banderas, las vallas de detrás de cada green, el cartel de cada salida, la caseta y el faro.
- **WONDERWALK en 3D**: el paseo ya no es un dibujo plano. Sendero con relieve, árboles, flores, farolas, río con puente de madera y castillo; luz que pasa del atardecer a la noche con estrellas, luna y la punta de la varita iluminando; bosque con niebla; sombras. Piedras, arbustos, troncos, zarzas, ladrones y caminantes son modelos 3D. La lista, la mochila y las fichas siguen encima, más grandes en móvil vertical.
- **Funciones de móvil en los dos juegos**: ya son juegos de MSGAME como los demás (turnos, marcador final y récords).
  - WONDERWALK: el móvil es la varita; se apunta y se pulsa «Tocar».
  - KRAZYGOLF (KRAZY y CLÁSICO): se mantiene el botón, se apunta hacia donde se quiere tirar (más lejos, más fuerte) y se suelta.
  - SIMULATOR: el móvil es el palo. Se apunta, se mantiene el botón, se balancea y se suelta; el giro de muñeca da efecto y ◀ ▶ cambian de palo. Sin móvil: mantener pulsado y soltar en la marca, o deslizar hacia arriba.
- Dejan de llevar el rótulo de «borrador».

### v11.7

- **Continuidad del equipo**: el menú del juego ya no usa una tele, una consola y un cartucho dibujados. Se muestra sobre **los mismos de la sala 3D** (la cámara solo se acerca), con la lámpara de lava, la caja del juego en la mesa y el cartucho metido en la consola. En móvil se ve la tele en primer plano para que la letra no quede pequeña.
- **Menú nuevo dentro de la pantalla**: la carátula original a la izquierda; a la derecha el logo de MSGAME y las opciones en lista; y al pie **dos filas fijas de botones de servicio**: JUGAR, EXPULSAR, RESTABLECER, VOLVER / JUGADORES, RÉCORDS, MÚSICA, SONIDOS (los dos últimos con piloto de encendido).
- **La caja se abre en primer plano**: Mevi la sostiene delante, centrada y de frente, con una mano a cada lado, simétricas; la abre como un libro y saca el cartucho. Manos, caja y cartucho se pintan en una capa por delante de la sala, así que los brazos no pueden mezclarse con la tele ni con nada de la mesa. El cartucho se mete en la consola en un plano de frente.
- **La caja queda en la mesa de una forma distinta cada vez** (cerrada, entreabierta, de par en par, de lado…), siempre en el hueco libre.
- **Al expulsar, el cartucho y la caja se evaporan en píxeles** con los colores de su carátula, de arriba abajo.
- **SHATEKI con premios de verdad**, como LA FORTUNA: en la ficha del juego se escriben los premios y cuántos hay de cada uno (0 = sin límite); cada unidad sale en las gradas como una **caja dorada con lazo** y quien la tira del estante se la lleva (se descuenta de las existencias y queda apuntado a su nombre). En pantalla: lista de premios, entregados y QR para unirse con el móvil. Varios jugadores juegan por turnos de 7 corchos.
  - Las cajas de los productos de AVHUB van todas en **gris antracita**; los dulces de colores, las latas y los gatos son relleno.
  - Miras a tamaño real: alza con muesca y punto de mira en cuña del mismo metal.
- Si el aparato va lento y se salta planos de la secuencia, el final es siempre el mismo: cartucho en la ranura y caja en la mesa.
- El logo de MSGAME se pide con una dirección nueva para que nadie siga viendo el antiguo desde la copia guardada.

### v11.6

- **Juego nuevo: SHATEKI · galería de tiro de Osaka**, con su cartucho y su carátula. Caseta de feria japonesa en 3D: gradas rojas llenas de premios (cajas con las marcas de mediaservi, dulces, latas, gatos de la suerte y los tres dorados del altarcillo), rótulos de caligrafía y bombillas.
  - Se dispara con un **rifle de corchos visto por sus miras, sin cruceta**: el alza es una pletina con muesca y el punto de mira se ve dentro. El pulso tiembla un poco y, si el punto de mira se va a un lado de la muesca, el corcho se va hacia ese lado.
  - **7 corchos por ronda. El premio solo cuenta si cae del estante**: las cajas pequeñas vuelcan con un corcho bien dado arriba; las grandes, las latas y los gatos hay que empujarlos a base de impactos hasta el borde. El corcho cae un poco por el camino.
  - Se juega con el **móvil como rifle** (igual que PUNTERÍA), con el ratón, o con el dedo (un toque apunta y otro dispara). `?juego=shateki` lo abre directamente.

### v11.5

- **Dos cartuchos nuevos en la estantería, con su carátula**: **WONDERWALK** (el camino al castillo) y **KRAZYGOLF** (minigolf gamberro). Siguen en desarrollo: se abren a pantalla completa desde su cartucho y se juegan con el dedo o el ratón; aún no usan el móvil como mando. `?juego=wonderwalk` y `?juego=krazygolf` los abren directamente.
- **WONDERWALK**: el camino ya no es recto, serpentea por prado, bosque y colinas con río y puente; los objetos de la lista están escondidos detrás de piedras, arbustos y troncos (hay que tocar el escondite para mirar), hay zarzas que cortan el paso y ladrones que te roban un objeto si no los espantas.
- **KRAZYGOLF**: la línea de apuntado es gruesa, a rayas en movimiento y acaba en punta de flecha hacia donde saldrá la bola; el modo CLÁSICO se juega en un campo de minigolf en 3D con su jardín (pinos, setos, estanque, valla, farolas y molino).

### v11.4

- **La caja del juego, de pie y con dos manos**: una mano la sujeta y la otra abre la carátula como un libro y saca el cartucho. La caja queda de pie en la mesa, entreabierta y con la carátula a la vista, sin tocar el teléfono ni la consola.
- **Logo nuevo a color** en la consola (sala y menú) y en la etiqueta del cartucho, donde antes iba grabado a una tinta y no se reconocía.
- **ZOMBIELAND**: vuelve a sonar su música de siempre (la del paquete nuevo se ha quitado), los gruñidos suenan solo de vez en cuando y el fondo lleva bancos de humo verde y lila a la deriva.

### v11.3

- **Continuidad de marca**: la cabecera del menú de cada juego lleva el mismo rótulo que su carátula (misma letra, mismos colores, título y variante), en grande, en lugar del texto genérico.
- **Borradores de los juegos nuevos** en `borradores/`: WONDERWALK (paseo hasta el castillo con la lista de objetos) y KRAZYGOLF (tres hoyos, modos KRAZY y CLÁSICO, narrador). Se juegan con el ratón o con el dedo; aún no usan el móvil como mando ni están en la consola.
- `?juego=<variante>` abre directamente cualquier cartucho (zombieland, halloween, fortuna, basket…).
- **Continuidad de la sala**: el fondo de la pantalla del cartucho es una foto de la propia sala tomada en ese momento, con la misma mesa y lo que hay encima (casete, mando, lata, teléfono, caja del juego), en lugar de una imagen aparte.
- **La tapa de la caja** queda levantada al abrirla (antes se tumbaba y se metía en la consola y en la tele).
- **Un cartucho, una variante**: al abrir un cartucho la pantalla ya no ofrece las demás variantes del juego, se abra como se abra.
- ZOMBIELAND alterna su música nueva con la de siempre, una partida con cada una.

### v11.1

- **PUNTERÍA · ZOMBIELAND con recursos propios (piloto)**: los emojis dejan paso a personajes dibujados y animados (dos zombis, hombre lobo, esqueleto, murciélago, rata y un pastor alemán al que no hay que disparar); disparos, recarga, gruñidos y muertes grabados, con varias tomas al azar; y banda sonora propia que entra con su introducción, enlaza con el bucle y cierra con un final (o con el tema de récord). Todo en `packs/zombieland/` (2,2 MB), con sus autores en `CREDITOS.md`. Si un archivo falta, el juego usa lo de antes.
- **Enlace directo**: `?juego=zombieland` carga ese cartucho al abrir.

### v11.0

- **Logo definitivo de MSGAME**: la calavera-cartucho magenta de siempre; «MS» dibujada a mano, angulosa y en 3D, con degradado morado y filete verde; y «GAME» con cada letra calada en su ficha magenta con proporción de carátula, inclinada, con filete verde debajo y la «A» y la «E» un poco más altas. La «S» pisa ligeramente la ficha de la «G». Sustituye al anterior en cabecera, sala, monitor, consola, carátulas y móvil.

### v10.9

- **Logo nuevo de MSGAME**: el cartucho-calavera sigue en magenta y la palabra «msgame» pasa a leerse como una sola, con un degradado vertical de magenta (arriba) a azul (abajo). Aplicado en todos los sitios donde sale el logo: cabecera, sala, consola, carátulas y móvil.

### v10.8

- **MSGAME · carátula de LA FORTUNA**: rótulo en rojo terciopelo (canto granate con filete dorado fino) para que las bombillas amarillas contrasten y se vean mejor.

### v10.7

- **MSGAME · carátula de LA FORTUNA**: las bombillas del rótulo, más marcadas y con más brillo amarillo, de feria (casquillo oscuro, resplandor y filamento claro), sin tapar el rojo de la letra.

### v10.6

- **Las 19 carátulas, cerradas** tras la revisión una a una:
  - **PALOTERAPIA:** en el centro, las tres armas cruzadas (el bate en medio y, en aspa, la espada y el sable de luz).
  - **PUNTERÍA:** dos puntos de mira de distinto tamaño y color, y un ¡BANG! en uno de ellos.
  - **BEAT RACER:** las dos palabras con la misma letra de carreras, ancha y tumbada; BEAT va delante y pisa un poco a RACER, que conserva sus estelas.
  - **GRAFFER:** el muro de ladrillo con las tres manchas y la letra de grafiti.
  - **LA FORTUNA:** rótulo de bombillas arriba y la ruleta del juego, con sus premios.
  - **BOLERA:** el momento del pleno: bolos grandes saltando, la bola a la vista y líneas de golpe; sin las luces de arriba.
  - **PATOPESCA:** la caña con su sedal y su anzuelo entra por arriba.
  - **ENCESTA:** BALLHOP (con su pista y sus anillas) y BASKET (con una cancha de fondo y la canasta a la vista) llevan el nombre en arco e inclinado; ENCESTA queda en una placa abajo.
- **Continuidad:** la consola de la pantalla del juego es la misma que la de la sala (cuatro teclas, sin tecla de mando ni emblema), y el rótulo de cada juego en el monitor lleva la letra y el color de su carátula.

### Sigue de la v10.5

- **Carátulas nuevas**, elegidas una a una entre tres propuestas:
  - **PALOTERAPIA:** el título, inclinado, arriba a la izquierda; abajo, la variante (Halloween, Zombies, Aliens, Sports, Disco) con su propia letra y los colores de su tema.
  - **PUNTERÍA:** título en naranja fuego, inclinado y pegado a la derecha; abajo a la izquierda, cada escenario con sus colores y un filete claro (Western en amarillos y rojos, Galaxy en azules, Zombieland en verdes y en dos líneas, Haunted en violetas, Alpine en verde montaña y Warfront en camuflaje de nieve).
  - **BEAT RACER:** la corredora (Runner) y el todoterreno (Dirty) salen en la carátula; RACER lleva estelas de velocidad, y la variante va sin cinta, con su propia letra y color.
  - **BOLERA** y **PATOPESCA:** escena dibujada propia, con el título en diagonal y su lema.
  - **ENCESTA:** BALLHOP ya no lleva una carátula de baloncesto: enseña sus pistas y sus anillas; BASKET, el tablero y la canasta.
- **Fotos con más vida:** todas las carátulas con foto llevan un tratamiento de contraste, color y resplandor para que no queden oscuras.
- **La marca «msgame» de las carátulas**, a su color (antes salía grabada en oscuro y casi no se veía).

### Sigue de la v10.4

- **Teléfono rojo en la mesa.** Para configurar el móvil como mando ya no hay una tecla en la consola: se pulsa el teléfono rojo de la mesa (delante, a la derecha). En pantallas estrechas, donde el teléfono queda fuera de la imagen, hay un botón rojo con un teléfono en el borde derecho. La consola se queda con cuatro teclas mejor repartidas: JUGAR, EXPULSAR, JUGADORES y RÉCORDS.
- **El brazo ya no tapa el cartucho.** Al sacarlo de la caja y al meterlo en la consola, el brazo entra por un lado y el cartucho se ve entero todo el rato.
- **Moqueta en los planos de la mesa.** Al mirar hacia abajo durante la secuencia ya no se ve negro fuera de la alfombra.
- **Espadas, sables y bates más finos (PALOTERAPIA).** La hoja sigue al móvil con menos de la mitad de retraso y responde igual en una tele lenta que en un ordenador rápido. Ahora cuenta la velocidad de la hoja y no solo la del puño: un giro de muñeca también corta (antes no cortaba nada). El barrido entre una imagen y la siguiente ya no se salta objetos, y el margen de corte es algo más generoso. Quieto, sigue sin cortar.
- **Sin latigazos al girar la muñeca.** Si el móvil se tumbaba más de 90°, la espada saltaba de golpe al lado contrario; ahora se queda tumbada de ese lado.

### Sigue de la v10.3

- **Calibrar el mando, sin pulsar nada.** Se apunta el borde superior del móvil al centro de la pantalla; sale una cuenta atrás de 3 segundos y el mando se calibra solo en cuanto el móvil está quieto. Después, la bola verde sigue al móvil unos segundos para comprobar que ha quedado bien. Antes había que pulsar un botón, y al pulsarlo (y al mirar el móvil para encontrarlo) se movía justo lo que se estaba midiendo; además, durante el calibrado se veía una bola con el ajuste anterior, que despistaba.
- **El calibrado sale solo** cada vez que un móvil se conecta, si no hay una partida en marcha. Durante el juego, ⊙ Centrar corrige el centro al momento.
- **El mando del móvil, en una pantalla fija.** Ya no se desplaza: arriba, el estado; en el centro, solo los botones del momento; abajo, tres páginas (MANDO, JUEGOS y AJUSTES). Cabe en cualquier móvil, de pie o tumbado, y ningún texto se corta.
- **Cruceta con OK.** Sin partida, el móvil es el mando a distancia de la pantalla: las flechas mueven la selección y OK la pulsa (cartuchos, menús, las iniciales del récord). Con partida, solo salen los mandos de ese juego, más Pausa, Centrar y Salir.
- **Teclas con relieve y clic.** Los botones del móvil se hunden al tocarlos y suenan en el propio móvil (se puede quitar en AJUSTES).
- **Corregido:** al calibrar ya no se hereda un eje invertido de un calibrado fino anterior.

### Sigue de la v10.2

- **Botón «Instalar».** En la cabecera, junto al aviso de fallos, hay un botón nuevo para instalar MSGAME en el dispositivo como una aplicación más: se abre en su propia ventana, con su icono, y funciona sin conexión con lo que ya se haya usado. Es el mismo botón en toda la familia AVHUB. Donde el navegador no ofrece la instalación directa, el botón explica cómo hacerlo a mano («Añadir a pantalla de inicio»).
- **«Guardar todo para usarla sin internet»**, en esa misma ventana: guarda de una vez toda la app (es el «modo feria» de siempre, ahora más a mano). Y desde la primera visita se guarda ya todo lo que se ha cargado.
- La ventana de instalar se maneja también con el teclado y con el mando de la tele (flechas, OK y atrás), sin que se muevan los controles de debajo.
- La copia sin conexión es la de siempre: la app, las imágenes, los sonidos, los tipos y las librerías. El enlace entre el móvil y la pantalla sigue necesitando internet.
- No cambia nada más del aspecto ni del funcionamiento.

### Sigue de la v10.1

- **Calibrar el mando, en un solo paso:** se apunta al centro de la pantalla y se pulsa Calibrar. Vale igual para un portátil que para una pantalla gigante. El calibrado fino de tres pasos (centro y dos esquinas) sigue disponible con Mayús+C en el teclado de la pantalla.
- **Corregido:** la segunda pulsación seguida de un mismo botón del mando (Calibrar, Centrar, Play, Stop) se descartaba como repetida. Era la causa de que calibrar pareciera errático.

### Sigue de la v10.0

- Se acompasa con VJSHOW v10.0: los tipos de letra del módulo de textos también se sirven desde `fuentes/txt/`. La app ya no pide nada a Google Fonts en ningún momento.
- No cambia nada del aspecto ni del funcionamiento.

### Sigue de la v9.9

- **Librerías y tipos de letra en casa.** three.js, PeerJS y QRCode.js se sirven desde `lib/`, y los tipos de letra de la interfaz y de los juegos desde `fuentes/` (todos con licencia libre: ver `lib/LICENCIAS.md` y `fuentes/LICENCIAS.md`). Al abrir la app, también en el móvil que hace de mando, ya no se pide nada a Google Fonts, unpkg ni cdnjs.
- El enlace del mando sigue necesitando sus servidores (PeerJS y repetidores), como hasta ahora.
- No cambia nada del aspecto ni del funcionamiento.

### Sigue de la v9.8

- **Aviso legal:** se añade que es un proyecto personal del autor, ajeno a su empleador, que no lo encarga, financia ni respalda.

Sigue de la v9.7:

- **Cada juego, su logo.** Los títulos de las carátulas, los cartuchos y la pantalla ya no usan todos la misma letra: cada juego tiene su tipo de letra, sus colores y su inclinación, con contorno oscuro y filete claro para que se lean en el móvil. Las sagas (PALOTERAPIA, PUNTERÍA) repiten el título y cambian el subtítulo, en otra letra y otro color. Los tipos de letra son libres (OFL) y van en la carpeta `fuentes/`.
- **El cartucho tiene la forma del isotipo de MSGAME:** cuerpo de esquinas redondeadas y pestaña estrecha abajo con sus tres muescas.
- **Edad recomendada** en la ayuda: nota propia sobre el contenido (a partir de 7 años), sin sellos de terceros.

Sigue de la v9.6:

- **PALOTERAPIA** es el nombre definitivo del juego de cortar y golpear al ritmo (antes HIT HERO).

Sigue de la v9.5:

- **Nombres propios para tres juegos:** **PALOTERAPIA** (antes HIT HERO), **PUNTERÍA** (antes SHOOT HERO) y **GRAFFER** (antes GRAFFITI). Cambian en las cajas, los cartuchos, el menú, el mando y los textos; los juegos son los mismos.

Sigue de la v9.4:

- **Sin nombres ni marcas de otros.** La descripción del juego de cortar al ritmo ya no menciona otro juego; el mensaje de compartir de LA FORTUNA habla de «prize wheel» en inglés; el efecto de texto de VJSHOW se llama «Créditos en perspectiva».
- **Rótulo SONIA con letra propia** (palo seco en cursiva, muy espaciada), grabado y hundido en el plástico del monitor.
- **Tipografía:** los títulos usan solo Audiowide, de licencia libre.
- **Música y efectos:** proceden de Pixabay (bajo su licencia de contenido), de Freesound (solo sonidos CC0, sin obligación de citar; la lista con autor y número está en `packs/comun/CREDITOS.md`) y del GDC 2026 Game Audio Bundle de Sonniss (libres de derechos y de uso comercial, sin obligación de citar).

Sigue de la v9.3:

- **Documentación legal completa:** `LEGAL.md`, `DISCLAIMER.md`, `PRIVACY.md` y `COOKIES.md` en el repositorio, enlazados desde el «Aviso legal» de la app. El aviso de la app añade que no es un proyecto técnico ni asesoramiento profesional, que la limitación de responsabilidad no alcanza a lo que la ley no permite excluir, y un apartado de privacidad y contacto.

Sigue de la v9.2:

- **Aviso legal.** Al final de la ventana de ayuda, y enlazado detrás de la línea de crédito, hay un aviso en lenguaje llano (es/en/ca): software gratuito hecho por afición, sin garantías y de uso bajo la responsabilidad de cada cual.

Sigue de la v9.1:

- **Menú del cartucho sin botones en pantalla.** JUGAR, EXPULSAR, MANDO, JUGADORES y RÉCORDS son solo las teclas físicas de la consola; la de JUGAR lleva un halo verde para que se vea qué hay que pulsar. En el monitor queda más sitio: casi todo cabe en una sola página y, si hace falta pasar página, hay dos flechas pequeñas abajo. RESTABLECER sigue, en pequeño.
- **Solo el juego que has cogido.** Si eliges la caja de HIT HERO · ZOMBIES, el menú ya no vuelve a preguntar el escenario: su tarjeta sube a la cabecera, junto al título, y la cabecera enseña el fondo de ese juego. Las armas (o lo que tenga cada juego) se siguen eligiendo.
- **Móvil vertical: el monitor no se deforma.** Conserva su forma y la explicación del juego sale fuera, encima del monitor.
- **Mesa en caoba oscuro**, para que contraste con los expositores; el mismo tono en la sala y en la pantalla de juego.
- **Cajas de las baldas bajas:** al cogerlas, la cámara las mira de cerca y desde arriba, sin que la mesa ni la lata las tapen.
- **Mando:** el calibrado vale ahora para cualquier tamaño de pantalla, del portátil a la pantalla gigante (antes ignoraba las pantallas pequeñas y el puntero casi no se movía), y el puntero tiembla menos; en el móvil ya no suena la música (solo los efectos), aparece el logo oficial y, al hacer récord, el recuadro para escribir tus tres letras sale arriba y bien visible.
- **Seta roja de aviso de fallos** en la barra de botones: al pasar el cursor explica para qué es; al pulsarla puedes contarnos el fallo y adjuntar capturas.

Sigue de la v9.0:

- **El mando conecta también en wifis de hotel, de invitados o de eventos.** Hasta ahora el móvil solo hablaba con la pantalla de forma directa, y en las redes que aíslan los aparatos entre sí se quedaba en «Conectando…». Ahora, si en unos segundos no hay conexión directa, el mando pasa solo a un enlace de reserva por internet y sigue funcionando igual (nombre, color, calibración, botones y puntuación). El móvil avisa con «Sin conexión directa: conectando por internet…» y, la siguiente vez, cambia antes.
- **El código QR aparece aunque falle el servidor de enlace**, y el mando ya no depende de él para conectar.
- **Mevi ya no se presenta dos veces.** Al volver de un juego sale directamente a un lado y pregunta otra cosa, distinta cada vez («¿Te gustó? ¿Ahora cuál?», «¿Probamos otro?»…).
- **Sin mancha amarilla al cargar.** La primera imagen (la desenfocada) ya no muestra la bola amarilla que dejaban las gotas de la lámpara de lava.
- **La mano coge la caja por un lado**, por el canto que le queda más cerca, y al sacarla la baja hacia la mesa girándola: se ve en perspectiva, no de frente, y el brazo ya no se estira hacia lo alto.
- **Línea de crédito común** a todas las apps de la familia, con su icono; el texto se cambia desde el panel de administración.
- **ADPOSTER sustituye a NEWS** en el selector de la familia, en el letrero y en el cubo.

Sigue de la v8.9:

- **Un brazo de verdad.** En la secuencia de coger el juego, el brazo es rígido y sale siempre del mismo hombro, abajo a la derecha de la imagen: la mano llega a la caja, a la carátula, al cartucho y a la consola desde donde alcanza, sin bajar del cielo ni estirarse.
- **Sin choques con la lámpara.** La lámpara de lava y la lata se retiran un poco hacia el monitor y la caja se abre en la mesa sin tocarlas.

Sigue de la v8.8:

- **Fondo: el videoclub de verdad.** La capa de fondo es ahora la foto real del videoclub, difuminada, en la escena y en la pantalla de juego. Sustituye a la cafetería dibujada de la v8.7.
- **La música arranca al primer toque.** Al abrir MSGAME desde otra web, el navegador no deja sonar nada hasta que tocas la pantalla; ahora la música de los menús empieza en ese mismo instante, sin esperar.

Sigue de la v8.7:

- **Fondo nuevo:** una cafetería de los 50 dibujada para MSGAME, con suelo de damero turquesa y blanco, reservados rosa y menta y una gramola al fondo. Va difuminada y sombreada, y hace a la vez de pared del fondo y de suelo, antes y después de meter el cartucho. La alfombra arcade sigue bajo la mesa.
- **La misma mesa antes y después:** la mesa de madera de la pantalla de juego es ahora la de la escena, con el mismo tono, las mismas vetas y las mismas tablas.

Sigue de la v8.6:

- **Lámpara de lava luminiscente,** en la mesa, pegada al monitor sin tocarlo: va pasando despacio por todos los colores corporativos, con gotas de tres tamaños que suben, se estiran y se funden arriba.
- **Walkman tumbado** sobre la mesa y en ángulo, con la cinta «favoritas» hacia arriba.
- **Cubo de Rubik revuelto:** los seis colores, con el logo de cada app, en las caras que se ven. Sigue encima del monitor.
- **Lata «6GO»:** un refresco de lima-limón inventado, verde y con su 6 bien grande.

Sigue de la v8.5:

- **Vuelve la alfombra arcade,** debajo de la mesa.
- **Todos los juegos, a la vista.** Las dos baldas de arriba de cada estantería llevan todos los juegos, y las estanterías, de pie sobre un zócalo, caben enteras en pantalla. En pantallas más estrechas la cámara se aleja lo justo para que sigan entrando.
- **Las cajas tapadas son decoración.** Las que quedan detrás de la mesa, de un objeto o de Mevi, o fuera de la pantalla, no se pueden elegir (ni con el ratón, ni con el dedo, ni con el mando): son juegos repetidos de relleno. Se calcula en cada tamaño de pantalla y ningún juego se queda sin caja.
- **Objetos pegados al monitor,** sin tapar ningún juego elegible.
- **El bocadillo de Mevi se retira** a los 12 segundos, para no tapar las cajas de detrás. Mevi se queda.

Sigue de la v8.4:

- **Un solo fondo.** La sala es la foto entera, como pared del fondo: ya no hay suelo, techo, paredes ni esquinas, y desaparecen los rótulos redondos colgados (ARCADE, PARTY…), el neón y los pósters.
- **Estanterías más grandes y más cerca.** Se salen de la pantalla por los lados y van llenas de cajas de arriba abajo, con cuatro por balda.
- **El logo oficial, en todas partes.** A color en el rótulo de cada estantería y en el monitor (la calavera arriba y el nombre debajo, con su efecto de tubo). Grabado, sin tinta y solo con el relieve hundido, en la consola, en los cartuchos y en las cajas. El nombre «MSGAME» escrito deja de salir en el resto.
- **Monitor y consola iguales antes y después de meter el cartucho:** el mismo monitor gris «SONIA» y la misma consola, con el frontal inclinado, la pantalla, el piloto y las cinco teclas.
- **La consola ya no se corta por abajo.** En la pantalla de juego, el monitor y la consola se ajustan solos a la ventana y dejan margen por abajo.
- **Cosas de los 80 en la mesa:** una lámpara de lava que se mueve y da luz, un walkman con la cinta «favoritas» escrita a mano y un cubo de Rubik con el logo de cada app en las pegatinas de su color.
- **El rótulo de arriba, en reposo,** alterna la firma del pie con una invitación a las otras apps de AVHUB («Prueba también VJSHOW: …») y su resumen. Los avisos y la ayuda de cada momento siguen teniendo prioridad.

Sigue de la v8.0 (las versiones v8.1 a v8.3 solo cambiaron VJSHOW, que comparte código):

- Esa versión añadió a VJSHOW los logos de las otras apps de AVHUB (MSGAME entre ellas, enlazado a esta web).

Sigue de la v7.9:

- **MSGAME estrena logo:** un cartucho con dos estrellas que hacen de ojos y los contactos de dientes, como una calavera, en magenta; y el nombre en la letra común de la familia AVHUB, con «ms» en magenta. Va en la cabecera y en el icono de la app y de la pestaña.

Sigue de la v7.8:

- **Mevi se queda en pantalla hasta que se elige un juego.** Saluda en el centro y, a los cinco segundos, da un saltito a un lado para no tapar la consola; de vez en cuando vuelve a saludar. Al volver de un juego, sale otra vez.
- **La mano de Mevi agarra de verdad:** al coger, la manopla se cierra en un puño y lo que sujeta queda dentro (la caja por un canto, la carátula por su borde libre y el cartucho por su extremo). Ya no hay dedos atravesando la carátula ni el cartucho. Al final abre la mano y termina de meter el cartucho empujando con la palma: ¡clac!
- **Sin parpadeos al cargar:** los rótulos pegados a la consola y al monitor ya no tiemblan, y el paso de la imagen desenfocada a la nítida se hace con una copia fija de la sala.
- **En el móvil a pantalla completa**, los menús de arriba bajan un poco para que no los tapen la barra de estado ni los avisos del teléfono.
- **El monitor SONIA ya no lleva antenas** (v7.7): es un monitor, no una tele.

Sigue de la v7.6:

- **Llega Mevi, la mascota de MSGAME.** Es quien guía al jugador: un muñeco de melena negra, ojos de estrella, mono morado y guantes y botas verde lima.
- **Nueva entrada:** al cargar, la sala aparece primero desenfocada y después nítida, con la mesa, la consola y las estanterías. Entonces Mevi salta desde abajo, en el centro, con un «boing», y saluda en un bocadillo: «¡Hola! Soy Mevi. ¿Elegimos a qué jugamos?». Un toque en la pantalla la despide.
- **El juego se elige con la mano de Mevi:** en la escena de cine, su guante verde coge la caja por arriba, la deja en la mesa, abre la carátula, saca el cartucho y lo mete en la consola. ¡Clac!
- **Estilo de dibujos animados, no de cómic:** desaparecen el contorno de tinta y la trama de puntos; las luces y las sombras son suaves.
- Mientras carga ya no se ve la home antigua: se ve el fondo desenfocado.

Sigue de la v7.5:

- **El videoclub 3D sale completo en el enlace de pruebas:** las carátulas y el fondo se cargan de forma que funcionan también cuando el servidor entrega las imágenes desde otra dirección.
- **Si el dispositivo no puede con el 3D, el motivo se queda 15 segundos a la vista** en la propia pantalla, además de pasar por el LED.

Sigue de la v7.4:

- **El motor 3D va incluido en la propia web** (antes se descargaba de fuera) y, si una descarga se cuelga, prueba con otra.
- **Aviso «Cargando el videoclub…»** mientras se monta la sala.
- **Sin botón de micrófono:** los juegos usan su propia música y no lo necesitan.

Sigue de la v7.3:

- **La home es un videoclub en 3D**, inspirado en un videoclub real de los 80 y dibujado como un cómic: luz por bandas, trama de puntos en las sombras y contorno de tinta.
  - A cada lado, un expositor de madera con las carátulas de frente: una balda por juego, con sus variantes.
  - Al fondo, la sala retro pasada a viñeta, con el neón de MSGAME y los rótulos colgados.
  - En el centro, la mesa con la consola, el mando con su cable rizado y la tele SONIA.
- **Elegir un juego es una escena de cine con varios planos:**
  - la mano coge la caja del expositor, la deja en la mesa y la abre;
  - saca el cartucho y lo mete en la consola («¡CLAC!»);
  - la tele se enciende y abre el menú del juego, ya con la variante elegida.
- **Saltar la intro:** con el botón, con Esc, OK o la barra espaciadora se va directo al juego.
- **Volver:** EXPULSAR en la tele devuelve la cámara a la sala y la caja vuelve a su sitio.
- **Cómo se elige:** con el ratón, con el dedo, con el teclado o con el mando de la tele, que salta de caja en caja. Las teclas de la consola (JUGAR, EXPULSAR, MANDO, JUGADORES y RÉCORDS) también funcionan.
- **En el móvil**, abajo hay una tira con las 8 carátulas para elegir con el dedo.
- **Si el navegador no tiene 3D**, se queda la home de siempre.
