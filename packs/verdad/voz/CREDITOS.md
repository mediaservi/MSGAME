# Voz de Mevi en TV SHOW (VERDAD o MENTIRA)

Desde la v41.6, Mevi lee las preguntas de fábrica y sus dos respuestas con una voz sintética propia, la misma en español, inglés y catalán. Los audios se generan una sola vez y van guardados en esta carpeta (`<idioma>/<huella>.mp3`, con `<idioma>.json` = huella → duración en ms), así que suenan igual en cualquier aparato.

## Herramientas y licencias

| Parte | Herramienta | Autor | Licencia |
|---|---|---|---|
| Voz base en español e inglés | Kokoro-82M (voces ef_dora y af_heart) | hexgrad | Apache 2.0 |
| Timbre de Mevi (los tres idiomas) | OpenVoice V2, conversor de timbre | MyShell (MIT y MyShell.ai) | MIT |
| Voz base en catalán | Piper «ca_ES-upc_ona-medium» | proyecto Piper (Rhasspy), entrenada con el corpus FestCat de la Universitat Politècnica de Catalunya (distribuido por Col·lectivat) | CC BY-SA 3.0 ES |

Atribución: «Voces sintéticas generadas con Kokoro-82M (hexgrad, licencia Apache 2.0) y OpenVoice V2 (MyShell, licencia MIT). Voz catalana basada en Piper ca_ES-upc_ona, entrenada con el corpus FestCat de la Universitat Politècnica de Catalunya (CC BY-SA 3.0 ES).»

Por la licencia CC BY-SA 3.0 ES, los audios en catalán (`ca/`) se distribuyen con esa misma licencia.

## Cómo se generan

- Huella = FNV-1a de 32 bits (la misma `vzHuella` de `borradores/verdad.html`) del texto de la afirmación, o de `pregunta\nrespuesta izquierda\nrespuesta derecha` en las de dos respuestas (un audio por cada orden, porque las respuestas cambian de lado).
- Antes de sintetizar, las cifras, unidades y siglas se escriben como se dicen; el texto del juego no cambia.
- Formato: MP3 mono, 24 kHz, 64 kbps, −16 LUFS, pico ≤ −1 dBTP.
- Las preguntas propias y las del banco OpenTDB siguen con la voz del navegador.
