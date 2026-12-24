# G1 (eleven_v3) fuer doors: python3 g1_tts.py <outdir> <take> [t0 t3 ...]
import json,sys,re,os,urllib.request,urllib.error,concurrent.futures as cf
D=os.path.dirname(os.path.abspath(__file__)); out,tk=sys.argv[1:3]
T=dict(re.match(r'(t\d+)\s+(.*)',l).groups() for l in open(D+'/../achoo_skript_v1.txt') if re.match(r't\d',l))
def go(k):
    b={"text":T[k],"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.15}}
    r=urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/8JuLid2mXzvEilCdaW22?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: open(f'{out}/{k}_{tk}.mp3','wb').write(urllib.request.urlopen(r,timeout=180).read()); return k,'ok'
    except urllib.error.HTTPError as e: return k,e.code,e.read()[:300]
with cf.ThreadPoolExecutor(3) as e:
    for r in e.map(go,sys.argv[3:] or list(T)): print(*r)
