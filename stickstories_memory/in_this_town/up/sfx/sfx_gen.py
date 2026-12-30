# Geraeusche (ElevenLabs Sound Effects): python3 sfx_gen.py <outdir> <take> key ...
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
P={'snip':(1.0,"Large metal garden shears cutting through a thick rope, one sharp clean snip, close, dry"),
'wind':(6.0,"High altitude wind, steady open air whoosh, lonely, soft, no music, no voices"),
'chain':(2.0,"Heavy iron chains creaking and pulling tight under load, deep metal groan, close"),
'winch':(2.0,"Fast mechanical winch reeling in a cable, whirring metal drum, close"),
'clip':(0.6,"Metal carabiner clip snapping shut, one crisp click, close, dry"),
'bark':(1.0,"Small happy dog, two short barks, outdoors, close"),
'whoosh':(1.5,"Fast rising whoosh of a person launched upward through the air, no voices"),
'boots':(1.5,"Two heavy iron boots stomping on asphalt, slow, close, metallic thud")}
if __name__=='__main__':
    out,tk=sys.argv[1:3]
    def go(k):
        d,t=P[k]; b={"text":t,"duration_seconds":d,"prompt_influence":0.5}
        r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
        try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
        except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:]): print(*r)
