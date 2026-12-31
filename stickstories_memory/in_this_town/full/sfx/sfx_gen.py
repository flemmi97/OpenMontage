# Geraeusche (ElevenLabs Sound Effects): python3 sfx_gen.py <outdir> <take> key ...
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
P={'growl':(2.5,"Gigantic friendly monster low rumbling growl, mountain sized, deep chest, slow, close"),
'gulp':(1.0,"Gigantic cartoon creature swallowing something huge, one deep wet gulp, close, no music"),
'sneeze':(3.0,"Gigantic monster inhales sharply then one enormous explosive sneeze with hurricane wind blast"),
'fall':(2.0,"Gigantic creature collapses onto the ground, one massive earth shaking impact with rumble and rattling windows"),
'cheer':(3.0,"Small town crowd cheering and clapping happily outdoors, joyful, no music"),
'cannon':(1.0,"Confetti cannon pop, one loud festive bang with paper flutter"),
'sling':(1.2,"Giant rubber slingshot stretched and released, big elastic twang and whoosh"),
'snore':(2.5,"Gigantic creature snoring once, very deep slow rumble, peaceful"),
'inhale':(2.5,"Gigantic monster sucking in air like a vacuum storm, roaring wind being pulled in, rising")}
if __name__=='__main__':
    out,tk=sys.argv[1:3]
    def go(k):
        d,t=P[k]; b={"text":t,"duration_seconds":d,"prompt_influence":0.5}
        r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
        try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
        except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:]): print(*r)
