import re,subprocess
from straff import nf
from faster_whisper import WhisperModel
O='/tmp/claude-0/s/756142612128/scratchpad/hi/mix_music.wav'
m=WhisperModel('small.en',compute_type='int8',cpu_threads=3); s,_=m.transcribe(O,word_timestamps=True,beam_size=3)
A=[(w.word,w.start*30) for g in s for w in g.words]; n=lambda x:re.sub(r'[^a-z0-9]','',x.lower())
T=open('/home/user/OpenMontage/remotion-composer/projects/phone/HIWords.ts').read(); M=[(a,nf(int(b))) for a,b in re.findall(r'\["(.*?)", (\d+), \d+, "',T)]
import difflib
q=difflib.SequenceMatcher(None,[n(a) for a,_ in M],[n(a) for a,_ in A],autojunk=False)
d=[]
for t,i,j,k,l in q.get_opcodes():
    if t=='equal': d+=[(A[k+z][1]-M[i+z][1],M[i+z]) for z in range(j-i)]
    else: print(t,[x[0] for x in M[i:j]],M[i][1],'|',[x[0] for x in A[k:l]])
print(len(M),len(d),'grosse Abweichung',[(round(a),b) for a,b in d if abs(a)>12])
