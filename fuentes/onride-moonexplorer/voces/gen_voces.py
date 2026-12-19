#!/usr/bin/env python3
"""Voces de Mevi para MOON EXPLORER con Azure Speech (nivel de pago S0). Solo librería estándar; pensado para macOS (afconvert, afinfo).
La clave se lee de AZURE_SPEECH_KEY o de ~/.config/avhub/azure.env y NUNCA se imprime ni se guarda.
Uso:  python3 gen_voces.py muestra   -> a2_tierra en es/en/ca en ./muestra/ + transcripción de comprobación (es-ES, es-MX, en-US, ca-ES)
      python3 gen_voces.py todo      -> ./voz/<es|en|ca>/<id>.m4a (AAC mono 64 kbps) + ./voz/duraciones.json
Voz: zh-CN-XiaoyouMultilingualNeural, tono +18Hz y SIEMPRE <lang xml:lang> (sin ella el castellano sale con acento americano)."""
import os, sys, json, pathlib, subprocess, time, urllib.request, urllib.error
from xml.sax.saxutils import escape
AQUI = pathlib.Path(__file__).resolve().parent
CFG = {}
f = pathlib.Path.home() / ".config/avhub/azure.env"
if f.exists():
    for ln in f.read_text().splitlines():
        if "=" in ln and not ln.strip().startswith("#"):
            k, v = ln.split("=", 1); CFG[k.strip().replace("export ", "")] = v.strip().strip("'\"")
KEY = os.environ.get("AZURE_SPEECH_KEY") or CFG.get("AZURE_SPEECH_KEY", "")
REGION = os.environ.get("AZURE_SPEECH_REGION") or CFG.get("AZURE_SPEECH_REGION", "northeurope")
if not KEY: sys.exit("Falta AZURE_SPEECH_KEY")
VOZ = "zh-CN-XiaoyouMultilingualNeural"; LOC = {"es": "es-ES", "en": "en-US", "ca": "ca-ES"}; TONO = "+18Hz"
TXT = json.load(open(AQUI / "textos.json", encoding="utf-8"))

def pide(url, datos, cab):
    r = urllib.request.Request(url, datos, dict(cab, **{"Ocp-Apim-Subscription-Key": KEY, "User-Agent": "avhub-voces"}))
    for i in range(5):
        try: return urllib.request.urlopen(r, timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503): time.sleep(2 * (i + 1)); continue
            sys.exit("HTTP %d" % e.code)
        except urllib.error.URLError: time.sleep(2 * (i + 1))
    sys.exit("reintentos agotados")

def tts(txt, loc):
    ssml = ("<speak version='1.0' xml:lang='%s' xmlns='http://www.w3.org/2001/10/synthesis'><voice name='%s'><lang xml:lang='%s'>"
            "<prosody pitch='%s'>%s</prosody></lang></voice></speak>") % (loc, VOZ, loc, TONO, escape(txt))
    return pide("https://%s.tts.speech.microsoft.com/cognitiveservices/v1" % REGION, ssml.encode("utf-8"),
                {"Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3"})

def stt(mp3, loc):
    wav = mp3.with_suffix(".wav"); subprocess.run(["afconvert", "-f", "WAVE", "-d", "LEI16@16000", "-c", "1", str(mp3), str(wav)], check=True)
    r = pide("https://%s.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=%s&format=detailed" % (REGION, loc),
             wav.read_bytes(), {"Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000", "Accept": "application/json"})
    wav.unlink(); j = json.loads(r); b = (j.get("NBest") or [{}])[0]; return b.get("Display", j.get("DisplayText", "")), b.get("Confidence")

def m4a(mp3, sal):
    subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "64000", "-c", "1", str(mp3), str(sal)], check=True)
    o = subprocess.run(["afinfo", str(sal)], capture_output=True, text=True).stdout
    for ln in o.splitlines():
        if "estimated duration" in ln: return round(float(ln.split(":")[1].split()[0]), 2)
    return None

if len(sys.argv) < 2: sys.exit(__doc__)
if sys.argv[1] == "muestra":
    d = AQUI / "muestra"; d.mkdir(exist_ok=True)
    for l, loc in LOC.items():
        t = TXT["a2_tierra"][l]; p = d / ("a2_tierra_%s.mp3" % l); p.write_bytes(tts(t, loc)); print(l, "| escrito    :", t)
        for lc in ([loc, "es-MX"] if l == "es" else [loc]):
            r, c = stt(p, lc); print(l, "| oído", lc, ":", r, "| confianza", c)
elif sys.argv[1] == "todo":
    dur = {}; n = ch = 0; tmp = AQUI / "_mp3"; tmp.mkdir(exist_ok=True)
    for l, loc in LOC.items():
        d = AQUI / "voz" / l; d.mkdir(parents=True, exist_ok=True); dur[l] = {}
        for k, v in TXT.items():
            p = tmp / ("%s_%s.mp3" % (l, k)); p.write_bytes(tts(v[l], loc)); dur[l][k] = m4a(p, d / (k + ".m4a")); p.unlink(); n += 1; ch += len(v[l])
    tmp.rmdir(); (AQUI / "voz" / "duraciones.json").write_text(json.dumps(dur, indent=1), encoding="utf-8")
    vacios = [str(x) for x in (AQUI / "voz").rglob("*.m4a") if x.stat().st_size < 2000]
    print("OK", n, "clips,", ch, "caracteres; vacíos:", vacios)
