# EINE Erzaehlstimme (Max, G1). python3 voices.py <ordner> <take> [key ...]
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V='8JuLid2mXzvEilCdaW22'
L={'01':"[excited, amazed storytelling] In this world, we all live inside a GUMBALL machine.",
'02':"[fast, playful] The bakery's on blue. School's on green. The mailman flies by slingshot! And we live on RED.",
'03':"[proud, fast] My job? I clean the glass. On ONE rope.",
'04':"[whispering, scared] So we can see THEM coming.",
'05':"[shouting, alarmed] KID! With a COIN! Blue's on the HOLE! Everybody RUN!",
'06':"[panting, sarcastic] One coin, one ball. [sighs] Bye, bakery.",
'07':"[worried, speeding up] And now RED rolls in. OUR ball! And NOBODY can wake Grandma.",
'08':"[panicked] And the kid has ANOTHER coin!",
'09':"[determined, shouting] So I wrote the biggest sign EVER. OUT! OF! ORDER!",
'10':"[confused, nervous] Why is the coin STILL coming?",
'11':"[horrified] Oh no. From outside, it's BACKWARDS!",
'12':"[shouting, frantic, out of breath] Five seconds! Wipe it! Flip EVERY letter! Three! Two! ONE!",
'13':"[holding breath, then relieved] And the kid... walked AWAY!",
'14':"[cheering, laughing] We did it! And Grandma slept through ALL of it.",
'15':"[dry, then nervous] One problem. A broken machine gets a REPAIR guy. And he tests it... with a BUCKET of coins.",
'16':"[quick, pleading] So please, remember..."}
O,T=sys.argv[1:3]
def go(k):
    b={"text":L[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.05}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{O}/g{k}_{T}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
K=sys.argv[3:] or list(L); print('Schaetzung',sum(len(L[k]) for k in K)//2)
with cf.ThreadPoolExecutor(3) as e: print(T,'Credits',sum(e.map(go,K)))
