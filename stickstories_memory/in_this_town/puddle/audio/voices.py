# EINE Erzaehlstimme (Max, G1). python3 voices.py <ordner> <take> [key ...]
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V='8JuLid2mXzvEilCdaW22'
L={'01':"[storytelling, intrigued] In this town, every puddle shows how DEEP it is.",
'02':"[cheerful, playful] This one? Two inches. That one? Four.",
'03':"[awestruck] And THIS one? Thirty-six THOUSAND feet. Deeper than the OCEAN.",
'04':"[deadpan] So of course... I dropped my BALL in it.",
'05':"[confused, nervous] Then the number went DOWN. Fast.",
'06':"[horrified, hushed] The BOTTOM... was coming UP.",
'07':"[panicked, fast, shouting] Five hundred! Fifty! TEN!",
'08':"[terrified, whispering] And the bottom... had TEETH.",
'09':"[baffled, relieved] It gave me my ball back. [laughs] Then it hid... behind ME.",
'10':"[suspicious, slowly realizing] Wait. If it's running away... [scared] what's coming NEXT?"}
O,T=sys.argv[1:3]
def go(k):
    b={"text":L[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.12}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{O}/n{k}_{T}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
K=sys.argv[3:] or list(L); print('Schaetzung',sum(len(L[k]) for k in K)//2)
with cf.ThreadPoolExecutor(3) as e: print(T,'Credits',sum(e.map(go,K)))
