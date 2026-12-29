# Geraeusche (ElevenLabs Sound Effects): python3 sfx_gen.py <outdir> <take> key ...
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
P={'busroar':(2.0,"School bus engine revving that sounds like a growling monster, deep and throaty"),
'horn':(1.0,"Monstrous deep school bus horn, two notes, angry honk"),
'beep':(0.7,"Cute happy bus horn, short beep beep"),
'hiss':(1.0,"Bus door folding open with loud air brake hiss"),
'belts':(0.8,"Seat belts whipping out and clicking shut, several fast clicks"),
'stretch':(1.4,"Rubber and metal stretching to the limit, squeaky balloon tension rising"),
'kids':(1.8,"Group of kids flying through the air screaming with joy, wheee"),
'megaburp':(1.8,"Gigantic monster burp, extremely loud, deep, funny, long")}
if __name__=='__main__':
    out,tk=sys.argv[1:3]
    def go(k):
        d,t=P[k]; b={"text":t,"duration_seconds":d,"prompt_influence":0.5}
        r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
        try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
        except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:]): print(*r)
