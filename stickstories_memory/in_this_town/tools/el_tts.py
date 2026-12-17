# Kanalstimme „BitStories Narrator F1“ (ElevenLabs, Voice Design). Nutzung:
# Tempo: Standard ab Huss-Folge speed 1.05 (Nutzer 17.12.); ältere Folgen 1.2 → SPEED=1.2 setzen.
#   python3 el_tts.py <i> <out.mp3>   (liest t0.txt … tN.txt im aktuellen Ordner; N automatisch)
# Proxy injiziert den Key: Header-Wert ist nur ein Platzhalter.
import json,sys,glob,os,urllib.request
i=int(sys.argv[1]); out=sys.argv[2]
N=len(glob.glob("t[0-9]*.txt")); T=[open(f"t{k}.txt").read().strip() for k in range(N)]
body={"text":T[i],"model_id":"eleven_multilingual_v2",
      "voice_settings":{"stability":0.5,"similarity_boost":0.8,"style":0.0,"use_speaker_boost":True,"speed":float(os.environ.get("SPEED","1.05"))}}
if i>0: body["previous_text"]=T[i-1]
if i<N-1: body["next_text"]=T[i+1]
r=urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/IhTlASVT3TOQ9vhIjCLs?output_format=mp3_44100_192",
    data=json.dumps(body).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
try: open(out,"wb").write(urllib.request.urlopen(r,timeout=180).read()); print("ok",out)
except urllib.error.HTTPError as e: print(e.code,e.read()[:400]); sys.exit(1)
