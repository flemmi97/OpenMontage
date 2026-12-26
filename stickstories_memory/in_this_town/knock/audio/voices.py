# EINE Erzaehlstimme (Max, G1). python3 voices.py <ordner> <take> [key ...]
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V='8JuLid2mXzvEilCdaW22'
L={'01':"[storytelling, intrigued] In this town, every door tells you when someone will KNOCK.",
'02':"[casual] Grandma's? Three days.",
'03':"[amused] Mr. Peters'? Nine... YEARS.",
'04':"[shocked] MINE? TEN SECONDS?!",
'05':"[panicked, shouting] Chair!",
'06':"[panicked, shouting, straining] COUCH!",
'07':"[straining, shouting] FRIDGE!!",
'08':"[holding breath, whispering] Zero.",
'09':"[relieved, triumphant] Nothing. [laughs] HA!",
'10':"[nervous, hushed] Wait. That's... my CLOSET.",
'11':"[scared, fast] I just peeked inside. And it pulled me IN!",
'12':"[whispering, confused] Then outside, somebody laughed.",
'13':"[whispering, creeped out] Wait. That's MY laugh.",
'14':"[whispering, scared] I looked through the keyhole. My fridge. And... ME.",
'15':"[panicked, breathless] So I KNOCKED."}
O,T=sys.argv[1:3]
def go(k):
    b={"text":L[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.12}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{O}/n{k}_{T}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
K=sys.argv[3:] or list(L); print('Schaetzung',sum(len(L[k]) for k in K)//2)
with cf.ThreadPoolExecutor(3) as e: print(T,'Credits',sum(e.map(go,K)))
