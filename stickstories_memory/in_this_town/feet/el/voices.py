# Stimmen der Nebenfiguren (ElevenLabs-Bibliothek, eleven_v3): python3 voices.py <outdir> <take> [key ...]
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V={'carol':'5u41aNhyCU6hXOcjPPv0','oxley':'vFLqXa8bgbofGarf6fZh','gma':'0rEo3eAjssGDUCXHYENf','pet':'V1ThYH2bR7pWHIpXpKPj','ph':'weA4Q36twV5kwSaTEL0Q','mon':'orASQhpwBqekbsFnmI9m'}
L={'gma1':('gma','[cheerful] Four thousand MILES!'),'pet1':('pet','[proud] Nine HUNDRED!'),'ph_scan':('ph','Scanning.'),'ph6':('ph','Six feet.'),'ph3':('ph','Three... feet.'),'ph3x':('ph','[clearly] THREE feet.'),
 'mon_hi':('mon','[awkward] Uhh... hi!'),'mon_no':('mon','[innocent] Not me!'),
 'gma2':('gma','[quickly, excited] Four thousand miles!'),'gma3':('carol','Four thousand miles!'),'gma4':('oxley','[laughs] Four thousand miles!'),'mon_uh':('mon','Uh, hi!'),'mon_hey':('mon','[cheerful] Hi there!')}
out,tk=sys.argv[1:3]
def go(k):
    v,t=L[k]; b={"text":t,"model_id":"eleven_v3","voice_settings":{"stability":0.5 if v=='ph' else 0.0,"similarity_boost":0.8,"speed":1.2}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[v]}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return k,'ok',x.headers.get('character-cost')
    except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
if __name__=='__main__':
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[3:] or list(L)): print(*r)
