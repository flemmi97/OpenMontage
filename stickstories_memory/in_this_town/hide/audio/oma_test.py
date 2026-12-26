# Oma-Stimmen im Vergleich (eleven_v3), viel mehr Schauspiel. python3 oma_test.py <ordner>
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V={'A':'0rEo3eAjssGDUCXHYENf','B':'xIzR6egd3S3LJZbVW0c1','C':'aAsWcN5jdLdiYG7Hq0YL','D':'nyQ6Ftl3gFwx4EgtQvN1'}  # Rachel, Nana Margaret, Harriet, Dolly
L={'02':"[shouting from downstairs, bossy] MAAAX?! [suspicious] What was THAT?",
'07':"[shocked gasp] MAX! [slow, very suspicious] What are you... HIDING?",
'09':"[overly sweet, fake innocent, chuckling] Ohoho, we don't HIDE things in THIS house!",
'11':"[caught, panicking, high-pitched] NOTHING!!"}
O=sys.argv[1]
def go(a):
    v,k=a; b={"text":L[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.75,"speed":1.12}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[v]}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{O}/{v}_{k}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(a,e.code,e.read()[:200]); return 0
with cf.ThreadPoolExecutor(4) as e: print('Credits',sum(e.map(go,[tuple(a.split('_')) for a in sys.argv[2:]] or [(v,k) for v in V for k in L])))
