# Geraeusche (ElevenLabs Sound Effects): python3 sfx_gen.py <outdir> <take> key ...
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
P={'rain':(7.0,"Steady gentle night rain on a quiet street, soft drops on asphalt, no thunder, no music, no voices"),
'umb':(1.0,"Umbrella popping open, one quick fabric whoomp with a small metal click, close, dry"),
'blow':(1.0,"Candle blown out by a puff of air, flame fluttering off, soft sizzle of the wick, close, quiet room"),
'ignite':(1.0,"Candle flame catching from another candle, small soft warm whoosh of fire, close"),
'shadow':(3.0,"Dark ghostly presence appearing, low breathy airy swell, ominous, no music, no voices")}
if __name__=='__main__':
    out,tk=sys.argv[1:3]
    def go(k):
        d,t=P[k]; b={"text":t,"duration_seconds":d,"prompt_influence":0.5}
        r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
        try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
        except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:]): print(*r)
