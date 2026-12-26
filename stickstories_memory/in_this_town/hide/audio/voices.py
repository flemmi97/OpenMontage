# "When you hide something it GROWS": python3 voices.py <outdir> <take> [key ...]   (eleven_v3)
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V={'max':'8JuLid2mXzvEilCdaW22','gma':'0rEo3eAjssGDUCXHYENf','pet':'V1ThYH2bR7pWHIpXpKPj','sha':'N2lVS1w4EtoT3dr4eOWO','horn':'orASQhpwBqekbsFnmI9m'}
L=[('01','max',"[excited] In this town, when you hide something... it GROWS!"),
('02','gma',"[calling from downstairs, suspicious] Max? What was that?"),
('03','max',"[panicked, too loud] NOTHING!"),
('04','max',"[straining] Get... IN there!"),
('05','max',"[panicked whisper] If I hide... she can't see me!"),
('06','max',"[nervous] Oh no."),
('07','gma',"[stern] Max. What are you hiding?"),
('08','max',"[nervous, innocent] ...Nothing?"),
('09','gma',"[sweet, calm] We don't hide things in this house."),
('10','max',"[suspicious] Grandma... what's in the BASEMENT?"),
('11','gma',"[panicked, too fast] NOTHING!")]
D={k:(v,t) for k,v,t in L}; out,tk=(sys.argv+['',''])[1:3]
def go(k):
    v,t=D[k]; b={"text":t,"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.15}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[v]}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
if __name__=='__main__':
    with cf.ThreadPoolExecutor(4) as e: print(tk,'Credits',sum(e.map(go,sys.argv[3:] or list(D))))
