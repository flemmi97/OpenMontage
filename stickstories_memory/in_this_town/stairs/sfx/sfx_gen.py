# Geraeusche (ElevenLabs Sound Effects): python3 sfx_gen.py <outdir> <take> key ...
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
P={'click':(0.7,"Heavy old brass mechanical counter, one single loud clunk click, number wheel turning over, dry"),
'creak':(1.6,"Old wooden stair step creaking slowly under a footstep, close, dark cellar"),
'knock':(1.8,"Three slow heavy knocks on a thick old wooden door from the other side, deep, echo in stone cellar"),
'sink':(2.6,"Huge wooden staircase dropping one level down, deep stone rumble, wood groaning, dust falling"),
'amb':(9.0,"Dark deep cellar ambience, very low drone, distant water drips, faint cold air, no music"),
'door':(1.6,"Old heavy cellar door slowly creaking open, long eerie hinge squeak")}
if __name__=='__main__':
    out,tk=sys.argv[1:3]
    def go(k):
        d,t=P[k]; b={"text":t,"duration_seconds":d,"prompt_influence":0.5}
        r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
        try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
        except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:]): print(*r)
