import numpy as np,subprocess,sys,glob
from faster_whisper import WhisperModel
m=WhisperModel('medium',compute_type='int8',cpu_threads=2)
for i in [int(q) for q in sys.argv[2].split(',')]:
    f=f'raw/t{i}_{sys.argv[1]}.mp3'
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    d=np.array([20*np.log10(np.sqrt((x[k*160:(k+1)*160]**2).mean()+1e-9)) for k in range(len(x)//160)]); q=d<-38; g=[];k=0
    while k<len(q):
        if q[k]:
            j=k
            while j<len(q) and q[j]: j+=1
            if j-k>=9: g.append((k/100,j/100))
            k=j
        else: k+=1
    w=[(a.word.strip(),round(float(a.start),2),round(float(a.end),2)) for s in m.transcribe(x,language='en',word_timestamps=True)[0] for a in s.words]
    print(f't{i} {len(x)/16000:.2f} gaps',g,'\n   ',w)
