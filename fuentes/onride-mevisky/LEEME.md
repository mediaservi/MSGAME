# OnRide · MEVI SKY — cómo se generan `pista.json` y `avion.png`

El vídeo 360 está grabado bajo el ala de una avioneta, pero su encuadre gira despacio respecto a ella. Para poder sentar a alguien en una cabina colgada del ala hay que saber, en cada instante, cómo está girada la avioneta dentro del fotograma, cuánto se inclina y hacia dónde va.

Hace falta Python 3 con numpy, scipy y opencv-python-headless, y ffmpeg. Las rutas de los scripts apuntan a `/tmp/msky/`; cámbialas si trabajas en otro sitio.

1. Copia de análisis del vídeo: `ffmpeg -i alaska-1440p.webm -an -vf scale=1280:640,fps=6 -c:v libx264 -crf 24 proxy.mp4`.
2. `a2_plano.py` (usa `a_plano.py` y `plano.py`) → `plano.npy`: giro de la avioneta respecto al segundo 180, cada 0,5 s. Empareja puntos del propio avión entre fotogramas seguidos y afina con la silueta roja.
3. `b_mascara.py` y `b2.py` → vídeo con la avioneta quieta (`der.npy`) y su silueta (`mask.npy`): lo que no cambia en todo el vuelo es avión.
4. `d_rumbo.py` → `yawrate.npy`: cuánto gira el paisaje lejano junto al horizonte (grados por segundo).
5. `e_pista.py 50 -1.5` → alabeo (el de un viraje coordinado a 50 m/s) y rumbo; dibuja el horizonte previsto sobre una hoja de fotogramas para comprobarlo a ojo.
6. `f_exporta.py` → `packs/onride/mevisky/pista.json` (cuaterniones suavizados, alabeo y rumbo de 50 s a 256,5 s; `azf` es el acimut del morro) y `avion.png` (1024×512).

Para ver un instante sin gafas: copia `_pv.html` a `borradores/_pvsky.html`, sirve el repositorio desde la raíz y ábrelo con `?t=<segundo del viaje>&yaw=<grados>&pit=<grados>`; con `?v=<dirección>` usa otro vídeo y con `?v=no`, el cielo de reserva.

MÚSICA: cuando lleguen las pistas, cópialas a `packs/onride/mevisky/musica/` y pon sus nombres en `CFG.musica` (`intro`, `durante`, `outro`) de `borradores/onride-mevisky.js`.
