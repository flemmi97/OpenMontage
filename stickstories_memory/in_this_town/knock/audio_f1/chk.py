import re,difflib,sys
from faster_whisper import WhisperModel
m=WhisperModel("large-v3",compute_type="int8")
n=lambda s:re.sub(r"[^a-z0-9 ]","",s.lower().replace("-"," ")).split()
for i in [int(x) for x in sys.argv[1:]] or range(22):
    ref=open(f"t{i}.txt").read(); segs,_=m.transcribe(f"r_{i}.mp3",language="en",beam_size=5)
    hyp=" ".join(s.text for s in segs); r=difflib.SequenceMatcher(None,n(ref),n(hyp)).ratio()
    print(f"{i:2d} {r:.2f} {'OK ' if r>0.93 else 'CHK'} {hyp.strip()}")
