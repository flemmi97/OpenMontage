# Geraeusche (ElevenLabs Sound Effects): python3 sfx_gen.py <outdir> <take> key ...
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
P={'switch':(0.5,"One loud wall light switch click, plastic, close, dry"),
'cards':(0.8,"A few paper cards sliding and slapping onto a tile floor, close"),
'pluck':(0.6,"Funny cartoon pop with sticky peel, something small ripped off a face"),
'sad':(3.6,"Short sad gentle music box melody, lonely and cute, soft"),
'rise':(2.4,"Huge dark creature rising slowly, deep rumble growing louder, creaking, horror cartoon"),
'glint':(0.7,"Two eyes opening in the dark, tiny magical shimmer pop, cartoon")}
if __name__=='__main__':
    out,tk=sys.argv[1:3]
    def go(k):
        d,t=P[k]; b={"text":t,"duration_seconds":d,"prompt_influence":0.5}
        r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
        try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
        except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:]): print(*r)
