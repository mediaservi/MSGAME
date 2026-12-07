# Licencia del banco de preguntas OpenTDB (MSGAME · TV SHOW)

## Origen

Las preguntas de `opentdb.js` proceden de **Open Trivia Database (OpenTDB)**, <https://opentdb.com>,
base de datos de preguntas de trivial creada por PIXELTAIL GAMES LLC y mantenida por su comunidad.
OpenTDB publica su contenido bajo la licencia **Creative Commons Reconocimiento-CompartirIgual 4.0
Internacional (CC BY-SA 4.0)**:

- Resumen: <https://creativecommons.org/licenses/by-sa/4.0/deed.es>
- Texto legal: <https://creativecommons.org/licenses/by-sa/4.0/legalcode.es>

Descarga: 6 de diciembre de 2026, con la API pública (`api.php`, token de sesión y `encode=base64`).
La API solo sirve preguntas que ya han aprobado los moderadores de OpenTDB.

## Cambios hechos (obra derivada)

- Selección de unas 1.600 de las 5.248 preguntas descargadas: fuera lo que depende del inglés, lo muy
  de Estados Unidos, lo adulto o delicado, lo caducado, lo dudoso y lo repetido.
- Traducción al castellano de España y al catalán; el inglés se conserva como en OpenTDB.
- Adaptación de unidades y de algunos enunciados para que se entiendan en España o no delaten la respuesta.
- Nuevo formato (JavaScript) con identificador estable, categoría y dificultad.

OpenTDB no ha revisado ni respalda esta selección ni sus traducciones.

## Licencia de estos datos

Por la cláusula «CompartirIgual», `opentdb.js` (y cualquier copia o versión modificada de sus preguntas)
se distribuye bajo **CC BY-SA 4.0**, aunque el resto de MSGAME use GPL-3.0. El código de las funciones
de ayuda del final del archivo puede tratarse como parte de MSGAME (GPL-3.0); los datos, no.

## Cómo cumplirla en MSGAME

1. **Reconocimiento**: en los juegos que usen estas preguntas, mostrar el crédito
   (`OPENTDB.credito[idioma]`), por ejemplo en la pantalla de reglas, en AJUSTES o en los créditos:
   > Preguntas: Open Trivia Database (opentdb.com), CC BY-SA 4.0
2. **Indicar los cambios**: basta con enlazar este archivo o decir «seleccionadas y traducidas por mediaservi».
3. **CompartirIgual**: si se reparte el banco o una versión modificada, que siga bajo CC BY-SA 4.0
   y con este aviso.
4. Mantener la cabecera de `opentdb.js` y el campo `fuente: 'OpenTDB'` de cada pregunta.
