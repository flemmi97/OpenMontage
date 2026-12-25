import json,re,difflib,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
m=WhisperModel("large-v3",compute_type="int8")
segs,_=m.transcribe("vo_lang.wav",word_timestamps=True,language="en")
hw=[w for s in segs for w in s.words]
ref=" ".join(open(f"t{i}.txt").read().strip() for i in range(14)).split()
n=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
hn=[n(w.word) for w in hw]; rn=[n(w) for w in ref]
# numbers in ref are words; map
sm=difflib.SequenceMatcher(None,rn,hn,autojunk=False)
out=[None]*len(ref)
for a,b,sz in sm.get_matching_blocks():
  for k in range(sz): out[a+k]=(hw[b+k].start,hw[b+k].end)
# interpolate gaps
for i in range(len(ref)):
  if out[i] is None:
    j=i
    while j<len(ref) and out[j] is None: j+=1
    s=out[i-1][1] if i>0 else 0; e=out[j][0] if j<len(ref) else s+0.4
    cnt=j-i
    for k in range(cnt): out[i+k]=(s+(e-s)*k/cnt, s+(e-s)*(k+1)/cnt)
# --- Wortanfang auf den echten Tonbeginn schieben (Whisper legt ihn oft an den Anfang der Pause davor)
a,sr=sf.read("vo_lang.wav"); h=int(0.01*sr); db=np.array([20*np.log10(np.sqrt((a[i:i+h]**2).mean())+1e-9) for i in range(0,len(a)-h,h)]); q=db<-38
runs=[];i=0
while i<len(q):
  if q[i]:
    j=i
    while j<len(q) and q[j]: j+=1
    if j-i>=12: runs.append((i*0.01,j*0.01))
    i=j
  else: i+=1
fix=[]
for k,(s0,e0) in enumerate(out):
  for r0,r1 in runs:
    if r0-0.12<=s0<r1-0.03 and r1<e0+0.05: fix.append((ref[k],round(s0,2),round(r1,2))); s0=r1-0.02
    elif s0<r0<e0<=r1+0.12: e0=min(e0,r0+0.02)
  out[k]=(s0,max(e0,s0+0.08))
print("onset fixes",len(fix),fix)
print("Pausen:",[(round(x,2),round(y,2)) for x,y in runs])
print("ASR:"," ".join(w.word.strip() for w in hw))
res=[dict(w=w,s=round(a,2),e=round(b,2)) for w,(a,b) in zip(ref,out)]
json.dump(res,open("words_lang.json","w"))
miss=sum(1 for x in sm.get_matching_blocks() for _ in [0])
print(len(ref),len(hw))
for x in res: print(f"{x['s']:6.2f} {x['w']}",end=" | ")

open("/dev/null","w").write("// whisper large-v3, Wortanfaenge auf Tonbeginn korrigiert, 30 fps\nexport const MW: [string, number, number][] = "+json.dumps([[x["w"],round(x["s"]*30),round(x["e"]*30)] for x in res],ensure_ascii=False)+";\n")
print(); print(" ".join(f"{x['w']}@{round(x['s']*30)}" for x in res))
