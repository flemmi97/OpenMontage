# EINE Erzaehlstimme (Max, G1). python3 voices.py <ordner> <take> [key ...]
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V='8JuLid2mXzvEilCdaW22'
L={'01':"[whispering, scared, urgent] Never hug your mom... when she hits ONE!",
'02':"[storytelling, mysterious] This morning, everyone in town got a number. [uneasy] We all thought: that's how many hugs you have left.",
'03':"[sad, quiet] So the whole town... stopped touching.",
'04':"[casual, relieved] My dad had plenty. One thousand, four hundred and sixty. [worried, slower] My mom... had one.",
'05':"[out of breath, tense] So I ran. [determined, emotional] I was not going to use up my last one!",
'06':"[whispering, tense] I hid at old Mister Reed's. [creeped out, slow] And above his mom's empty chair... there was still a number.",
'07':"[soft, sad] Forty years. [gentle] That's when he hugged her for the last time.",
'08':"[realizing, whispering] It's not how many hugs are left... [emotional, amazed] It's how many days since the last one.",
'09':"[tender, voice breaking] Mom's one... was just yesterday.",
'10':"[relieved, exhaling softly] Zero.",
'11':"[quiet, thoughtful] Then... I looked at my dad."}
O,T=sys.argv[1:3]
def go(k):
    b={"text":L[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.05}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{O}/n{k}_{T}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
K=sys.argv[3:] or list(L); print('Schaetzung',sum(len(L[k]) for k in K)//2)
with cf.ThreadPoolExecutor(3) as e: print(T,'Credits',sum(e.map(go,K)))
