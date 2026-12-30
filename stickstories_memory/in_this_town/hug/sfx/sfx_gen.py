# Geraeusche (ElevenLabs Sound Effects): python3 sfx_gen.py <outdir> <take> key ...
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
P={'night':(7.0,"Quiet foggy suburban street at night, soft low wind, distant faint hum, no music, no insects"),
'room':(6.0,"Old quiet living room at night, slow grandfather clock ticking, soft candle flame, no music"),
'clank':(1.0,"Steel wrench dropped on concrete floor, one metallic clank with short bounce, garage echo"),
'cloth':(1.0,"Two people hugging tightly, soft fabric rustle, close, gentle"),
'chime':(2.2,"Warm magical glow, soft golden shimmer chime swelling and fading, gentle and emotional")}
if __name__=='__main__':
    out,tk=sys.argv[1:3]
    def go(k):
        d,t=P[k]; b={"text":t,"duration_seconds":d,"prompt_influence":0.5}
        r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
        try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
        except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:]): print(*r)
