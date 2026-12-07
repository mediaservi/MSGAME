# KRAZYGOLF · SIMULADOR · puente para monitores de lanzamiento

El modo SIMULADOR de KRAZYGOLF puede recibir los golpes de un monitor de lanzamiento real (radar o cámara). El navegador no puede abrir conexiones TCP, así que un **puente local** hace de intermediario:

```
monitor ──(su software)──► TCP 921 ─┐
curl / integración propia ─► HTTP 9210 POST /golpe ─┼─► puente-golf.mjs ──WebSocket 9210──► KRAZYGOLF (SIMULADOR)
                                                    ┘
```

## Arrancar

```bash
node tools/puente-golf.mjs                 # TCP 921 y WebSocket/HTTP 9210, solo en este equipo (127.0.0.1)
```

Node 18 o posterior, sin dependencias. Al arrancar, el puente escribe su **token** y el enlace para abrir el juego con él:

```
token: Xk3…
en el juego, una vez: https://msgame.mediaservi.com/borradores/krazygolf.html?modo=sim&sensor=ws%3A%2F%2F127.0.0.1%3A9210&token=Xk3…
```

Abre ese enlace **una vez** en el navegador del simulador: el juego guarda el token (y la dirección del puente) y desde entonces el botón **MONITOR: SÍ** del menú del SIMULADOR, también dentro de MSGAME, se conecta con él. Otras formas: `&sensor=1&token=…` (puente en `ws://127.0.0.1:9210`) o `&sensor=ws://equipo:9210/?token=…`. La tarjeta del hoyo muestra el estado: BUSCANDO PUENTE, SIN PUENTE (también si el token no es el bueno), MONITOR CONECTADO, MONITOR LISTO o MONITOR: BOLA.

Desde la página publicada (https), el navegador deja conectar con `ws://127.0.0.1` y `ws://localhost`; Chrome y Edge piden antes permiso para «acceder a dispositivos de la red local»: hay que aceptarlo (se recuerda para ese sitio).

## Seguridad (v38.2)

- **Solo en este equipo por defecto**: el puente escucha en `127.0.0.1`. Nadie de la red puede mandarle golpes ni leer su estado.
- **Token obligatorio** en HTTP y WebSocket: `?token=…` en la URL (o la cabecera `x-token`). Sin él, o con uno equivocado, contesta 401. El token sale de `--token CLAVE`, de la variable `KG_PUENTE_TOKEN` o, si no hay ninguno, se genera uno aleatorio que se guarda en `~/.krazygolf-puente-token` (solo lo lee tu usuario) para que no cambie en cada arranque. Para cambiarlo, borra ese archivo.
- **Lista blanca de orígenes**: solo se aceptan páginas de `https://msgame.mediaservi.com`, `https://mediaservi.github.io`, `https://raw.githack.com` (revisión de la beta) y `localhost` / `127.0.0.1`. Otra web abierta en el mismo navegador recibe 403. Para añadir una: `--origen https://otro.sitio` (varias, separadas por comas). Ya no se responde con `Access-Control-Allow-Origin: *`.
- **Mensajes de 64 KB como máximo** (HTTP, WebSocket y TCP); los más grandes se cortan. Un mensaje que no es un objeto JSON (`null`, un número, una lista, JSON roto) se descarta y el puente sigue funcionando.

**Puente en otro equipo de la red** (el monitor en un PC y el juego en otro): arranca el puente en la dirección de red de ese equipo, nunca en `0.0.0.0` a secas, y siempre con el token:

```bash
node tools/puente-golf.mjs --host 192.168.1.20 --token "una-clave-larga-y-tuya"
```

y en el juego `&sensor=ws://192.168.1.20:9210&token=una-clave-larga-y-tuya`. Hazlo solo en una red de confianza: el TCP del monitor (921) no puede llevar token (el software del monitor no lo envía), así que cualquiera de esa red podría mandarle golpes. Si el monitor está en el mismo equipo que el puente, lo más seguro es dejar el puente en `127.0.0.1`.

El puerto 921 es el que usa el software de muchos monitores; en Linux, los puertos por debajo de 1024 piden permisos de administrador: si no los tienes, usa `--tcp 9211` y configura ese puerto en el software del monitor.

## Mensaje de golpe (formato propio, en español)

```json
{
  "tipo": "golpe",
  "unidades": "metrico",
  "n": 12,
  "bola": { "velocidad": 74.6, "vla": 10.9, "hla": -1.2, "spin": 2450, "eje": 3.5 },
  "palo": { "velocidad": 50.1, "cara": -0.8, "camino": 2.1, "ataque": 1.5 }
}
```

| Campo | Qué es | Unidad |
|---|---|---|
| `unidades` | `metrico` (m/s), `kmh` (km/h) o `imperial` (mph) | — |
| `bola.velocidad` | velocidad de la bola al salir | m/s (o la de `unidades`) |
| `bola.vla` | ángulo de salida vertical | grados |
| `bola.hla` | dirección de salida (positivo: a la derecha) | grados |
| `bola.spin` | spin total | rpm |
| `bola.eje` | eje del spin (positivo: curva a la derecha) | grados |
| `palo.velocidad` | velocidad de la cabeza del palo (opcional) | como `unidades` |
| `palo.cara`, `palo.camino`, `palo.ataque` | cara al objetivo, camino del palo y ángulo de ataque (opcionales) | grados |

Si la bola sale a menos de 12 m/s y con menos de 4° de salida, se trata como un putt (rueda desde el principio).

## Formato habitual de los monitores (en inglés, mph)

El puente y el juego entienden también los mensajes JSON que envía por TCP el software de la mayoría de monitores:

```json
{
  "DeviceID": "monitor", "Units": "Yards", "ShotNumber": 13, "APIversion": "1",
  "BallData": { "Speed": 167.0, "SpinAxis": -2.5, "TotalSpin": 2686, "BackSpin": 2680, "SideSpin": -117, "HLA": 1.1, "VLA": 10.9 },
  "ClubData": { "Speed": 113.0, "AngleOfAttack": 1.2, "FaceToTarget": 0.4, "Path": 1.8 },
  "ShotDataOptions": { "ContainsBallData": true, "ContainsClubData": true, "LaunchMonitorIsReady": true, "LaunchMonitorBallDetected": true, "IsHeartBeat": false }
}
```

- `Units`: `Yards` → velocidades en mph; `Meters` → velocidades en km/h.
- Si falta `TotalSpin`, se calcula con `BackSpin` y `SideSpin`; si falta `SpinAxis`, también.
- Los latidos (`IsHeartBeat: true`) y los cambios de `LaunchMonitorIsReady` / `LaunchMonitorBallDetected` solo actualizan el estado.
- A cada mensaje el puente contesta por TCP `{"Code":200,"Message":"Shot received successfully"}`; cuando el jugador cambia de palo, `{"Code":201,"Message":"Player information","Player":{"Handed":"RH","Club":"7H","DistanceToTarget":150}}`.

## Mensajes del juego al puente

- `{"tipo":"hola","app":"KRAZYGOLF","version":"38.2"}` al conectar.
- `{"tipo":"jugador","palo":"DR","diestro":true,"distancia":239}` al conectar y al cambiar de palo.
- `{"tipo":"respuesta","codigo":200,"golpe":13}` tras cada golpe (409 si el simulador no esperaba golpe: bola en vuelo, menú…).

## Mensajes del puente al juego

- `{"tipo":"estado","conectado":true,"listo":true,"bola":false}`
- `{"tipo":"golpe", ...}` con el mensaje original del monitor o de `POST /golpe`.

## Prueba rápida sin monitor

```bash
curl -X POST "http://127.0.0.1:9210/golpe?token=TU_TOKEN" -H 'content-type: application/json' \
  -d '{"tipo":"golpe","unidades":"metrico","bola":{"velocidad":75,"vla":10.9,"hla":0,"spin":2450,"eje":0}}'
```

En la consola del navegador, sin puente: `KGSENSOR.prueba({tipo:'golpe',bola:{velocidad:53,vla:16,hla:0,spin:7000,eje:-4}})`.

## El móvil como palo (dentro de MSGAME)

Con el móvil vinculado como mando: mantén **GOLPEAR** y quédate quieto en la posición de salida; cuando vibra corto, está calibrado. Haz el swing: el giróscopo mide la subida, la bajada y el impacto (pico de giro) y el acelerómetro afina la velocidad. Se manda un único evento `swing` con la fuerza (`v`), el desvío (`l`) y los datos (`d`): `vc` (velocidad estimada de la cabeza del palo, m/s), `cara` (grados) y `tempo` (relación subida/bajada). Vibra al impactar.
