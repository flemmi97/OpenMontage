# EINE Erzaehlstimme (Max, G1). python3 voices.py <ordner> <take> [key ...]
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V='8JuLid2mXzvEilCdaW22'
L={'01':"[whispering, scared, urgent] I have to blow out Mom's candle... before that thing GRABS her!",
'02':"[smug, casual] Relax. I already saved everybody else.",
'03':"[storytelling, mysterious] An hour ago, the whole town lit candles. [scared, whispering] Then... THOSE showed up.",
'04':"[annoyed, whispering] Grown-ups never look behind them.",
'05':"[alarmed] Mr. Crane's had a CLUB! [sly] So I fake-sneezed. [sneezes loudly] ACHOO!",
'06':"[fast, proud] Five! Three! One! [smug] You're welcome.",
'07':"[determined, whispering] Now Mom's. [inhales deeply] Deep breath...",
'08':"[confused, quiet] Wait. Are those... bunny slippers?",
'09':"[stunned, soft] Those are Grandpa's. [voice breaking, whispering] But Grandpa died last spring.",
'10':"[horrified, quiet] Oh no. [realizing, sad] That wasn't a club.",
'11':"[shouting, desperate] Mom! I need your flame!",
'12':"[out of breath, running] Sorry! Sorry! SORRY!",
'13':"[tender, smiling softly] Mr. Crane just said: [puzzled, mumbling] Huh. Rain stopped."}
O,T=sys.argv[1:3]
def go(k):
    b={"text":L[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.05}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{O}/n{k}_{T}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
K=sys.argv[3:] or list(L); print('Schaetzung',sum(len(L[k]) for k in K)//2)
with cf.ThreadPoolExecutor(3) as e: print(T,'Credits',sum(e.map(go,K)))
