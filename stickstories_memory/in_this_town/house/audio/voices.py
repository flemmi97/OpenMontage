# EINE Erzaehlstimme (Max, G1). python3 voices.py <ordner> <take> [key ...]
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V='8JuLid2mXzvEilCdaW22'
L={'01':"[storytelling, intrigued] In this town, every house shows how many people are INSIDE.",
'02':"[casual] Grandma just went shopping. So ours should say... ONE.",
'03':"[worried, hushed] It says TWO.",
'04':"[nervous, fast] Closet? Nothing. Under my bed? Nothing.",
'05':"[scared] STILL two!",
'06':"[whispering, scared] Then the lights went out. And something... GIGGLED.",
'07':"[imitating a sweet old lady, sing-song] \"Dinner's ready, sweetie!\"",
'08':"[relieved, happy] Grandma was BACK! I hugged her SO hard.",
'09':"[uneasy] Then my phone rang. It was... Grandma.",
'10':"[imitating an old lady on the phone, cheerful] \"Honey, I'm STILL at the store!\"",
'11':"[terrified, slow] She smiled. Way. Too. WIDE.",
'12':"[creepy whisper, old lady] \"Who's on the phone?\"",
'13':"[panting, panicked] I ran OUTSIDE! So NOW it should say one.",
'14':"[horrified, hushed] It says... TWO."}
O,T=sys.argv[1:3]
def go(k):
    b={"text":L[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.12}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{O}/n{k}_{T}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
K=sys.argv[3:] or list(L); print('Schaetzung',sum(len(L[k]) for k in K)//2)
with cf.ThreadPoolExecutor(3) as e: print(T,'Credits',sum(e.map(go,K)))
