# Takes trimmen, Pausen kappen, mit gezielten Stille-Laengen (Spannung) verketten; Woerter PRO TAKE ausrichten; Wortstart nach Pause auf Tonbeginn.
import json,re,subprocess,difflib,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
GAP=[.4,.45,.45,.4,.35,.45,.35,.6,.6,1.6]; KEEP={3:.5,4:.5,5:.45,7:.45,8:.5,9:.6}; NM={"3":"three","2":"two","1":"one","100":"hundred"}
T=dict(re.match(r't(\d+)\s+(.*)',l).groups() for l in open('../wall_tts.txt') if re.match(r't\d',l)); TK=json.load(open('takes.json'))
sr=44100; h=441; m=WhisperModel("large-v3",compute_type="int8",cpu_threads=4); n=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
def rms(a): return 20*np.log10(np.array([np.sqrt((a[i:i+h]**2).mean()+1e-12) for i in range(0,len(a),h)]))
out=[];W=[];t0=0.0;P=[]
for i in range(10):
  a=np.frombuffer(subprocess.run(["ffmpeg","-loglevel","error","-i",f"raw/t{i}_{TK[i]}.mp3","-ac","1","-ar",str(sr),"-f","f32le","-"],capture_output=True).stdout,np.float32).copy()
  d=rms(a); on=np.where(d>-42)[0]; a=a[max(0,on[0]-2)*h:min(len(d),on[-1]+8)*h]; d=rms(a); keep=KEEP.get(i,.42)
  q=d<-42; cut=[];k=0
  while k<len(q):
    if q[k]:
      j=k
      while j<len(q) and q[j]: j+=1
      if (j-k)*.01>keep+.04 and j<len(q): c=int(((j-k)*.01-keep)*100); mid=(k+j)//2; cut.append((mid-c//2,mid-c//2+c))
      k=j
    else: k+=1
  mask=np.ones(len(a),bool)
  for x,y in cut: mask[x*h:y*h]=False
  a=a[mask]; f=220; a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f); sf.write("tmp.wav",a,sr); d=rms(a)
  hw=[w for s in m.transcribe("tmp.wav",language="en",word_timestamps=True,beam_size=5,initial_prompt="Sam, the Sun People, the Moon People, the wall, the baker, the teacher, my grandma, the ball, the note. Nice kick. Aaah! Oops. Three. Two. One. Boom!")[0] for w in s.words]
  ref=re.sub(r"\[.*?\]","",T[str(i)]).split(); R=[None]*len(ref)
  for x,y,z in difflib.SequenceMatcher(None,[n(w) for w in ref],[NM.get(n(w.word),n(w.word)) for w in hw],autojunk=False).get_matching_blocks():
    for k in range(z): R[x+k]=[hw[y+k].start,hw[y+k].end]
  miss=[w for w,r in zip(ref,R) if r is None]; k=0
  while k<len(ref):
    if R[k] is None:
      j=k
      while j<len(ref) and R[j] is None: j+=1
      s=R[k-1][1] if k else 0; e=R[j][0] if j<len(ref) else len(a)/sr
      for z in range(j-k): R[k+z]=[s+(e-s)*z/(j-k),s+(e-s)*(z+1)/(j-k)]
      k=j
    else: k+=1
  P.append(len(W))
  for k,(w,(s,e)) in enumerate(zip(ref,R)):
    f0=int(s*100); f1=min(len(d)-1,int(e*100)+5); lo=np.where(d[f0:f1]>-36)[0]
    if len(lo) and lo[0]>4: s=(f0+lo[0]-1)/100
    W.append(dict(w=w,s=round(t0+s,2),e=round(t0+max(e,s+.1),2)))
  out+= [a,np.zeros(int(GAP[i]*sr),np.float32)]; print(i,round(t0,2),round(len(a)/sr,2),"miss",miss,"\n   ASR:"," ".join(w.word.strip() for w in hw)); t0+=len(a)/sr+GAP[i]
sf.write("cat.wav",np.concatenate(out),sr)
subprocess.run("ffmpeg -loglevel error -y -i cat.wav -af highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5 -ar 48000 vo.wav && rm cat.wav tmp.wav",shell=True)
# Anzeige: Zahlen
NUM={}
D=[{**w,"w":NUM.get(n(w["w"]),w["w"]),"i":k} for k,w in enumerate(W)]
for a,b in zip(D,D[1:]):
  md=min(.3,.09+.025*len(n(a["w"])))
  if b["s"]<a["s"]+md: b["s"]=round(a["s"]+md,2)
  a["e"]=min(max(a["e"],a["s"]+.08),b["s"])
json.dump(D,open("words.json","w"),ensure_ascii=False)
open("/home/user/OpenMontage/remotion-composer/projects/phone/WallWords.ts","w").write("export const HW: [string, number, number][] = "+json.dumps([[x["w"],round(x["s"]*30),round(x["e"]*30)] for x in D],ensure_ascii=False)+";\n")
print("dur",round(t0,2),"words",len(D)); print(" ".join(f"{k}:{x['w']}@{round(x['s']*30)}" for k,x in enumerate(D)))
