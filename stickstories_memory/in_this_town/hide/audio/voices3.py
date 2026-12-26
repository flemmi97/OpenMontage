# Fassung 3: EINE Erzaehlstimme (Max, G1). python3 voices3.py <ordner> <take> [key ...]
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V='8JuLid2mXzvEilCdaW22'
L={'n2a':"[mischievous storytelling] I broke Grandma's vase. So I hid ONE tiny piece under my bed.",
'n2c':"[whiny, defensive] It was just ONE tiny piece of Grandma's vase!",
'n2b':"[strained, deadpan] Yeah... not so tiny anymore.",
'n3a':"[determined, straining] So I hid it in the CLOSET!",
'n3b':"[deadpan] That was worse.",
'n4a':"[nervous, fast] Then I heard Grandma coming.",
'n4b':"[excited, clever idea] So I hid... MYSELF!",
'n5':"[regretful] Yeah... BIG mistake.",
'n6a':"Grandma looked up: [imitating a suspicious old lady] \"WHAT are you hiding?\"",
'n6b':"I lied: [nervous, innocent] \"...Nothing?\"",
'n7a':"[imitating a sweet old lady, sing-song] \"We don't hide things in THIS house!\" [normal voice] she said.",
'n7b':"[scared, hushed] Then something KNOCKED... in the BASEMENT.",
'n8a':"[suspicious] I asked: \"Grandma... what's down there?\"",
'n8b':"She smiled: [imitating a panicked old lady] \"NOTHING!\""}
O,T=sys.argv[1:3]
def go(k):
    b={"text":L[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.15}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{O}/{k}_{T}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
with cf.ThreadPoolExecutor(4) as e: print(T,'Credits',sum(e.map(go,sys.argv[3:] or list(L))))
