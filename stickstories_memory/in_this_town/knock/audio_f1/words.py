import json,re,difflib
from faster_whisper import WhisperModel
m=WhisperModel("large-v3",compute_type="int8")
segs,_=m.transcribe("vo.wav",word_timestamps=True,language="en")
hw=[w for s in segs for w in s.words]
ref=" ".join(open(f"t{i}.txt").read().strip() for i in range(22)).split()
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
res=[dict(w=w,s=round(a,2),e=round(b,2)) for w,(a,b) in zip(ref,out)]
json.dump(res,open("words.json","w"))
miss=sum(1 for x in sm.get_matching_blocks() for _ in [0])
print(len(ref),len(hw))
for x in res: print(f"{x['s']:6.2f} {x['w']}",end=" | ")
