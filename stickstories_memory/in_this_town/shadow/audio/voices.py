# "Your shadow can TALK": python3 voices.py <outdir> <take> [key ...]   (eleven_v3)
import json,sys,urllib.request,urllib.error,concurrent.futures as cf
V={'max':'8JuLid2mXzvEilCdaW22','gma':'0rEo3eAjssGDUCXHYENf','pet':'V1ThYH2bR7pWHIpXpKPj','sha':'N2lVS1w4EtoT3dr4eOWO','horn':'orASQhpwBqekbsFnmI9m'}
L=[('01','max',"[excited] In this town, your shadow can TALK!"),
('02','gma',"[gossiping, quickly] She CHEATS at bingo!"),
('03','pet',"[laughing] The mustache is FAKE!"),
('04','max',"[nervous] Wait. Mine's... whispering?"),
('05','sha',"[whispers] Max. Count the shadows."),
('06','max',"[nervous] One... [panicked] TWO?!"),
('07','sha',"[whispers] That one's not me."),
('08','horn',"[awkward] Uh... hi!"),
('09','max',"[shouting] RUN! It's ATTACHED! Hit the LIGHTS!"),
('10','horn',"[calm] Still here."),
('11','max',"[screaming] What do you WANT?!"),
('12','horn',"[sad] My kid moved away. Can I stay?"),
('13','max',"[sighs] Fine! TWO shadows."),
('14','sha',"[nervous] Uh, Max? Who's the THIRD one?"),
('15','max',"[panicked, fast] Quick! Count YOURS! Because...")]
D={k:(v,t) for k,v,t in L}; out,tk=(sys.argv+['',''])[1:3]
def go(k):
    v,t=D[k]; b={"text":t,"model_id":"eleven_v3","voice_settings":{"stability":0.0,"similarity_boost":0.8,"speed":1.15}}
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V[v]}?output_format=mp3_44100_192",data=json.dumps(b).encode(),headers={"xi-api-key":"proxy-placeholder","Content-Type":"application/json"})
    try: x=urllib.request.urlopen(r,timeout=120); open(f'{out}/{k}_{tk}.mp3','wb').write(x.read()); return int(x.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as e: print(k,e.code,e.read()[:200]); return 0
if __name__=='__main__':
    with cf.ThreadPoolExecutor(4) as e: print(tk,'Credits',sum(e.map(go,sys.argv[3:] or list(D))))
