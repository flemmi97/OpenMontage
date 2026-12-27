# Geraeusche (ElevenLabs Sound Effects): python3 sfx_gen.py <outdir> <take> key ...
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
P={'tap':(1.5,"Gigantic finger knocks on a huge glass dome, deep resonant glass boom, long ring"),
'ting':(1.0,"Fingernail tapping once on a small glass ball, clear tiny ting"),
'shake':(3.0,"Whole toy town violently shaken inside a glass globe, houses and cars rattling and tumbling, cartoon"),
'storm':(3.0,"Strong snow storm wind whoosh, swirling"),
'sniff':(1.5,"Gigantic dog sniffing and snorting, huge deep nose, very close")}
if __name__=='__main__':
    out,tk=sys.argv[1:3]
    def go(k):
        d,t=P[k]; b={"text":t,"duration_seconds":d,"prompt_influence":0.5}
        r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
        try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
        except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:]): print(*r)
