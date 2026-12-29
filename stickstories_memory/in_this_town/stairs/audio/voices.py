# EINE Erzaehlstimme (Max, G1). python3 voices.py <ordner> <take> [key ...]
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V='8JuLid2mXzvEilCdaW22'
L={'01':"[quiet, serious, storytelling] In this town, every lie adds one step to your basement.",
'02':"[tense, hushed] Ours just hit two hundred and thirteen. [worried] And I didn't lie. [determined] So I went down.",
'03':"[curious, quiet] Every step has the lie carved into it. [tired, soft] I'm not tired. [gentle] I already ate. [casual] It didn't cost much.",
'04':"[surprised, softly] They were my parents' lies. [touched, emotional] And they were all... for me.",
'05':"[uneasy, whispering] But deeper down... the lies got older. [soothing] It was just a dream. [nervous] There's no one down there.",
'06':"[scared, slow] And the very last step said... [shaken] You are our FIRST Max.",
'07':"[scared whisper] At the bottom, there was a door. [horrified] With MY name on it.",
'08':"[whispering, terrified] Then someone knocked. [very quiet] From the inside.",
'09':"[tense, fast] And dad called from upstairs: [calling out, too cheerful] Max? There's nothing down there!"}
O,T=sys.argv[1:3]
def go(k):
    b={"text":L[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.05}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{O}/n{k}_{T}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
K=sys.argv[3:] or list(L); print('Schaetzung',sum(len(L[k]) for k in K)//2)
with cf.ThreadPoolExecutor(3) as e: print(T,'Credits',sum(e.map(go,K)))
