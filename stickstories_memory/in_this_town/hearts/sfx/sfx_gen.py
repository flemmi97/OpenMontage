# Geraeusche (ElevenLabs Sound Effects): python3 sfx_gen.py <outdir> <take> key ...
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
P={'heart':(1.0,"One single huge deep heartbeat, lub-dub, very loud and close, heavy bass"),
'burp':(1.4,"Giant cartoon monster burp, deep, funny, clean"),
'spring':(1.0,"Mattress bed springs bouncing hard once, squeaky metal springs, cartoon"),
'bedroar':(1.6,"Big wooden monster waking up, deep growl mixed with creaking wood"),
'chomp':(0.8,"Huge cartoon mouth snapping shut, chomp with a gulp")}
if __name__=='__main__':
    out,tk=sys.argv[1:3]
    def go(k):
        d,t=P[k]; b={"text":t,"duration_seconds":d,"prompt_influence":0.5}
        r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
        try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
        except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:]): print(*r)
