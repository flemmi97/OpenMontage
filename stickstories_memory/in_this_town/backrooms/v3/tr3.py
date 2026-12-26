import subprocess,re,json,difflib,numpy as np
from faster_whisper import WhisperModel
V='/home/user/OpenMontage/ausgabe/backrooms_v3/backrooms_v3_musik.mp4'
x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',V,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
C=json.loads(re.search(r'= (\[\[.*\]\]);',open('/home/user/OpenMontage/remotion-composer/projects/phone/Back3Words.ts').read(),re.S).group(1))
n=lambda s:re.sub('[^a-z0-9]','',s.lower()); m=WhisperModel('medium',compute_type='int8',cpu_threads=4)
H=[(w.word.strip(),round(w.start*30)) for s in m.transcribe(x,language='en',word_timestamps=True,initial_prompt='In this town, we live in the backrooms. Ten thousand rooms. Clonk. Clonk.')[0] for w in s.words]
ok=0
for a,b,k in difflib.SequenceMatcher(None,[n(c[0]) for c in C],[n(h[0]) for h in H],autojunk=False).get_matching_blocks():
    for q in range(k):
        ok+=1; d=C[a+q][1]-H[b+q][1]
        if abs(d)>9: print(C[a+q],'whisper',H[b+q][1])
print(ok,len(C)); print(' '.join(h[0] for h in H))
