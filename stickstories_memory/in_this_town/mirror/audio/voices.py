# "Your mirror is five seconds AHEAD": python3 voices.py <outdir> <take> [key ...]   (eleven_v3)
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V={'max':'8JuLid2mXzvEilCdaW22','gma':'0rEo3eAjssGDUCXHYENf','pet':'V1ThYH2bR7pWHIpXpKPj','sha':'N2lVS1w4EtoT3dr4eOWO','horn':'orASQhpwBqekbsFnmI9m'}
L=[('01','max',"[excited] In this town, your mirror is five seconds AHEAD!"),
('02','gma',"[deadpan, annoyed] Every. Morning."),
('03','max',"[casual] My mirror? Boring. Just brushing my..."),
('04','max',"[confused, alarmed] Why am I DUCKING?!"),
('05','horn',"[disappointed] Aw, man. Missed!"),
('06','max',"[laughs, triumphant] HA! I can see EVERYTHING you do!"),
('07','max',"[disgusted] Ew. NO!"),
('08','horn',"[disgusted] Ew! No!"),
('09','horn',"[terrified] What is THAT?!"),
('10','max',"[nervous] Uh... why are we GONE?!"),
('11','max',"[screams] AAAAAH!"),
('12','horn',"[screams] AAAAAH!"),
('13','max',"[calm, mysterious] In this town...")]
D={k:(v,t) for k,v,t in L}; out,tk=(sys.argv+['',''])[1:3]
def go(k):
    v,t=D[k]; b={"text":t,"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.15}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[v]}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
if __name__=='__main__':
    with cf.ThreadPoolExecutor(4) as e: print(tk,'Credits',sum(e.map(go,sys.argv[3:] or list(D))))
