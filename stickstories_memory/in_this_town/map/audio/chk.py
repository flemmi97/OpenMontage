import subprocess,re,sys,difflib,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small.en',compute_type='int8',cpu_threads=4); sfx=sys.argv[1]; ids=sys.argv[2:]; tot=0
n=lambda s:re.sub('[^a-z0-9 ]','',s.lower())
for l in open('../tts.txt').read().strip().split('\n'):
    i,s,t=l.split(' ',2)
    if ids and i not in ids: continue
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f'raw/{i}_{sfx}.mp3','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    d=np.array([20*np.log10(np.sqrt((x[k:k+160]**2).mean()+1e-9)) for k in range(0,len(x)-160,160)]); on=np.where(d>-38)[0]; dur=(on[-1]-on[0])/100; tot+=dur
    # longest inner pause
    p=np.diff(on).max()/100 if len(on)>1 else 0
    h=''.join(z.text for z in m.transcribe(x,language='en')[0]).strip(); r=difflib.SequenceMatcher(None,n(re.sub(r'\[.*?\]','',t)).split(),n(h).split()).ratio()
    print(i,s,f'{dur:.2f}s pause {p:.2f} end {int(d[-3:].mean())} r{r:.2f}', '' if r>.93 and p<.8 else '<<< '+h)
print('total speech',tot)
