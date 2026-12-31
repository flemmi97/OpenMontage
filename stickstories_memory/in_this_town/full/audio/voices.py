# EINE Erzaehlstimme (Max, G1). python3 voices.py <ordner> <take> [key ...]
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V='8JuLid2mXzvEilCdaW22'
L={'01':"[whispering, scared, urgent] The monster is ninety-seven percent full. At a hundred, it sleeps for a whole YEAR. [gulps] And I'm... exactly three percent.",
'02':"[fast, playful storytelling] In this world, everything has a number. My dad's a five? Too big. The dog's a one? Too small. [nervous laugh] Me? Perfect.",
'03':"[shouting, excited] So we feed it anything else! The school bus! Ninety-eight!",
'04':"[shouting, out of breath] Grandma's wedding cake! Ninety-nine!",
'05':"[sarcastic, panting] One percent left. So now it only wants a BITE of me. Great.",
'06':"[shouting to everyone, urgent] Everybody! Throw your living rooms! Ninety-nine point nine!",
'07':"[breathless, sinking hope] So close! But there's nothing left... except me.",
'08':"[sudden idea, whispering] Wait. The pea I hid from Mom!",
'09':"[holding breath, slow, amazed] One... HUNDRED.",
'10':"[cheering, laughing, overjoyed] We did it! A whole YEAR! Fire the confetti!",
'11':"[horrified, quiet] Oh no. Not the NOSE.",
'12':"[flat, deadpan] And we're back to zero.",
'13':"[fast, panicked, building up] Now it's STARVING. The mountain, forty! The castle, twenty! The MOON, thirty-seven! And that makes..."}
O,T=sys.argv[1:3]
def go(k):
    b={"text":L[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.05}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{O}/n{k}_{T}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
K=sys.argv[3:] or list(L); print('Schaetzung',sum(len(L[k]) for k in K)//2)
with cf.ThreadPoolExecutor(3) as e: print(T,'Credits',sum(e.map(go,K)))
