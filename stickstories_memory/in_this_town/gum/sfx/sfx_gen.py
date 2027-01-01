# Geraeusche (ElevenLabs Sound Effects): python3 sfx_gen.py <outdir> <take> key ...
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
P={'coin':(2.0,"Coin dropped into a vintage gumball machine slot, then the metal crank handle turns with heavy ratchet clunks, huge and close"),
'pop':(1.0,"Giant bubble gum bubble inflating with a stretchy squeak and popping loudly, comic, close"),
'siren':(2.0,"Old hand crank town alarm siren rising quickly, urgent, outdoor small town"),
'giant':(2.0,"Two gigantic footsteps of a huge kid in sneakers on a shop floor, heavy thuds, heard from inside a glass jar"),
'squee':(1.5,"Rubber squeegee wiping wet glass fast, several squeaky strokes, close"),
'roll':(2.0,"A giant heavy ball rolling in a wooden bowl, deep rumble, then clonk into place")}
if __name__=='__main__':
    out,tk=sys.argv[1:3]
    def go(k):
        d,t=P[k]; b={"text":t,"duration_seconds":d,"prompt_influence":0.5}
        r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
        try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
        except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:]): print(*r)
