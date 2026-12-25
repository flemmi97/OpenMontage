# Geraeusche (ElevenLabs Sound Effects): python3 sfx_gen.py <outdir> <take> key ...
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
P={'alert':(1.0,"Smartphone danger alert, two quick sharp digital warning beeps, clean, close"),
'scan':(1.5,"Futuristic phone radar scanning, three soft sonar pings speeding up, clean UI sound"),
'bus':(2.2,"Inside a city bus driving, low diesel engine hum, light rattle of handles, no voices"),
'door':(1.3,"Bathroom door slams shut hard, then metal lock clicks twice, close, tiled room echo"),
'curtain':(0.8,"Shower curtain ripped open fast, metal rings sliding on a rail, close"),
'drip':(2.0,"Shower head dripping water drops into a bathtub, tiled bathroom echo, quiet"),
'run':(1.8,"Sneakers running fast on stone pavement, steady cartoon footsteps, close, no music"),
'stomp':(1.4,"One single giant monster footstep, deep heavy impact, ground shaking, debris rattling"),
'roar':(2.6,"Huge monster growl in the distance slowly rising into a roar, deep, cinematic"),
'town':(4.0,"Sunny town square ambience, birds chirping, fountain splashing, distant children playing, no music"),
'gasp':(1.0,"Small crowd of people gasping in shock together, cartoon style"),
'tension':(6.0,"Suspense horror drone with slow muffled heartbeat, quietly rising tension, no melody"),
'sting':(1.4,"Horror jump scare stinger, orchestral string stab with low boom"),
'paws':(0.8,"Two big fluffy paws popping up, soft furry flap with a cute cartoon squeak"),
'whoosh':(0.6,"Fast clean air whoosh, quick swipe past the camera")}
if __name__=='__main__':
    out,tk=sys.argv[1:3]
    def go(k):
        d,t=P[k]; b={"text":t,"duration_seconds":d,"prompt_influence":0.5}
        r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
        try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
        except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:]): print(*r)
