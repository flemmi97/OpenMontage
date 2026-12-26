import numpy as np,subprocess,json
from faster_whisper import WhisperModel
x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i','vo.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
d=np.array([20*np.log10(np.sqrt((x[int(i*533.33):int((i+1)*533.33)]**2).mean()+1e-9)) for i in range(int(len(x)/533.33))])
q=d<-36; i=0; g=[]
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]: j+=1
        if j-i>=2: g.append((i,j))
        i=j
    else: i+=1
print('gaps',g)
m=WhisperModel('medium',compute_type='int8',cpu_threads=2)
for s in m.transcribe(x,language='en',word_timestamps=True,initial_prompt='In this town we live in the backrooms. Ten thousand rooms.')[0]:
    print([(w.word.strip(),round(w.start*30),round(w.end*30)) for w in s.words])
