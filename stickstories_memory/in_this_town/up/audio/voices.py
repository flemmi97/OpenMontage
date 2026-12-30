# EINE Erzaehlstimme (Max, G1). python3 voices.py <ordner> <take> [key ...]
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V='8JuLid2mXzvEilCdaW22'
L={'01':"[whispering, urgent, warning] Never touch a rope from the sky!",
'02':"[storytelling, playful] In this world, you fall UP. [fast, amused] So houses get chains, everybody wears heavy boots, and this is me, walking the dog. [laughs]",
'03':"[proud, cool] My job? Catcher. You slip, I jump. [ominous, quieter] But past a thousand feet? Nobody comes back.",
'04':"[suspicious, whispering] Something up there is fishing for us. [determined] So I cut every rope.",
'05':"[shouting, alarmed] Her BOOT!",
'06':"[out of breath, relieved] Gotcha! [quick, brave] Only one clip. It's yours!",
'07':"[panicked, shouting] No! Let GO of me!",
'08':"[confused, slow, realizing] Wait... that was holding me DOWN.",
'09':"[stunned, very soft] They weren't fishing. [voice breaking, whispering] They were trying to come home.",
'10':"[pleading, whispering, almost crying] Please... don't cut it."}
O,T=sys.argv[1:3]
def go(k):
    b={"text":L[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.05}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{O}/n{k}_{T}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
K=sys.argv[3:] or list(L); print('Schaetzung',sum(len(L[k]) for k in K)//2)
with cf.ThreadPoolExecutor(3) as e: print(T,'Credits',sum(e.map(go,K)))
