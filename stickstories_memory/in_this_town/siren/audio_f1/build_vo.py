# Takes trimmen, Pausen kappen, mit gezielten Stille-Laengen (Spannung) verketten; Woerter PRO TAKE ausrichten; Wortstart nach Pause auf Tonbeginn.
import json,re,subprocess,difflib,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
GAP=[.3,.35,.35,.35,.45,.55,.45,.4,.55,.7,.6,.45,.7,.45,.5,.35,.6,.45,.5,.45,.7,1.0]; KEEP={5:.72,7:.5,9:.4,17:.42,20:.6,4:.42}
sr=44100; h=441; m=WhisperModel("large-v3",compute_type="int8",cpu_threads=4); n=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
def rms(a): return 20*np.log10(np.array([np.sqrt((a[i:i+h]**2).mean()+1e-12) for i in range(0,len(a),h)]))
def mom(a):
  sf.write("m0.wav",a,sr); subprocess.run('ffmpeg -loglevel error -y -i m0.wav -af "apad=pad_dur=0.9,aecho=0.85:0.75:95|190|330:0.42|0.3|0.2,tremolo=f=5:d=0.25,highpass=f=180,lowpass=f=5200" m1.wav',shell=True); b,_=sf.read("m1.wav",dtype="float32"); subprocess.run("rm m0.wav m1.wav",shell=True); return b.copy()
out=[];W=[];t0=0.0;P=[]
for i in range(22):
  a=np.frombuffer(subprocess.run(["ffmpeg","-loglevel","error","-i",f"r_{i}.mp3","-ac","1","-ar",str(sr),"-f","f32le","-"],capture_output=True).stdout,np.float32).copy()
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
  a=a[mask]; f=220; a=mom(a) if i==16 else a; a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f); sf.write("tmp.wav",a,sr); d=rms(a)
  hw=[w for s in m.transcribe("tmp.wav",language="en",word_timestamps=True,beam_size=5,initial_prompt="Nico, the Watcher, siren, the mailman, the baker. Sixty. Fifty. Forty. Thirty. Twenty. Ten. Five. Four. Three.")[0] for w in s.words]
  ref=re.sub(r"<[^>]*>","",open(f"t{i}.txt").read()).split(); R=[None]*len(ref)
  for x,y,z in difflib.SequenceMatcher(None,[n(w) for w in ref],[n(w.word) for w in hw],autojunk=False).get_matching_blocks():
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
  out+= [a,np.zeros(int(GAP[i]*sr),np.float32)]; print(i,round(t0,2),round(len(a)/sr,2),"miss",miss); t0+=len(a)/sr+GAP[i]
sf.write("cat.wav",np.concatenate(out),sr)
subprocess.run("ffmpeg -loglevel error -y -i cat.wav -af highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5 -ar 48000 vo.wav && rm cat.wav tmp.wav",shell=True)
# Anzeige: Zahlen
NUM={"sixty":"60","fifty":"50","forty":"40","thirty":"30","twenty":"20","fifteen":"15","ten":"10","five":"5","four":"4","three":"3"}
D=[{**w,"w":NUM.get(n(w["w"]),w["w"]),"i":k} for k,w in enumerate(W)]
for a,b in zip(D,D[1:]):
  md=min(.3,.09+.025*len(n(a["w"])))
  if b["s"]<a["s"]+md: b["s"]=round(a["s"]+md,2)
  a["e"]=min(max(a["e"],a["s"]+.08),b["s"])
json.dump(D,open("words.json","w"),ensure_ascii=False)
open("/home/user/OpenMontage/remotion-composer/projects/phone/SirenWords.ts","w").write("export const SW: [string, number, number][] = "+json.dumps([[x["w"],round(x["s"]*30),round(x["e"]*30)] for x in D],ensure_ascii=False)+";\n")
print("dur",round(t0,2),"words",len(D)); print(" ".join(f"{k}:{x['w']}@{round(x['s']*30)}" for k,x in enumerate(D)))
# Handkorrektur (Tonbeginn gemessen): "Four." beginnt bei Frame 2733
p="/home/user/OpenMontage/remotion-composer/projects/phone/SirenWords.ts"; s=open(p).read(); s=re.sub(r'\["4", \d+, \d+\]','["4", 2733, 2747]',s); s=re.sub(r'\["5", (\d+), \d+\]',r'["5", \1, 2722]',s); open(p,"w").write(s)
for x in D:
  if x["w"]=="4": x["s"],x["e"]=91.1,91.57
  if x["w"]=="5": x["e"]=90.73
json.dump(D,open("words.json","w"),ensure_ascii=False)
