# Geraeusche (ElevenLabs Sound Effects): python3 sfx_gen.py <outdir> <take> key ...
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
P={'ding':(0.9,"Old elevator arrival bell, one clear loud ding"),
'lift':(3.0,"Heavy old elevator machinery rising fast in a shaft, metal cables, deep rumble getting closer"),
'dent':(0.7,"Huge fist punching a metal door from the inside, one deep metallic bang"),
'doors':(1.1,"Heavy metal elevator doors slide open"),
'monwhimper':(1.6,"Huge furry monster whimpering, scared and trembling, deep cute voice"),
'button':(0.5,"Plastic elevator button smashed once, loud click")}
if __name__=='__main__':
    out,tk=sys.argv[1:3]
    def go(k):
        d,t=P[k]; b={"text":t,"duration_seconds":d,"prompt_influence":0.5}
        r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
        try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
        except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:]): print(*r)
