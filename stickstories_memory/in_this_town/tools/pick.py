import sys,json,re,difflib,soundfile as sf
from faster_whisper import WhisperModel
m=WhisperModel("small.en",compute_type="int8")
n=lambda s:re.sub(r"[^a-z0-9 ]","",s.lower().replace("-"," ")).split()
res={}
for i in range(9):
  ref=n(open(f"t{i}.txt").read())
  for k in "ab":
    f=f"p_{i}_{k}.wav"; segs,_=m.transcribe(f,word_timestamps=True,language="en")
    words=[w for s in segs for w in s.words]; hyp=n(" ".join(w.word for w in words))
    r=difflib.SequenceMatcher(None,ref,hyp).ratio(); d=sf.info(f).duration
    res[f]=dict(r=r,d=d,wps=len(ref)/d,txt=" ".join(hyp))
    print(f,round(r,3),round(d,1),round(len(ref)/d,2),flush=True)
json.dump(res,open("pick.json","w"),indent=1)
