# joins takes at fixed frames, trims head/tail, writes captions: Whisper start, moved to the end of a pause when the pause lies inside the word start
import subprocess,json,re,sys,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
S=[0,118,226,328,370,525,575,705,805,913,962,1130,1207,1278,1384,1446]; T=1526; TK=dict(enumerate('bbbabaaaaaaaaabb')); FX=json.load(open('fix.json'))
W=[re.sub(r'\[.*?\]','',l.split(' ',1)[1]).replace('...','').split() for l in open('../tts.txt').read().strip().split('\n')]; W[10][-2:]=['1987.']
sr=48000; o=np.zeros(int(T/30*sr),np.float32); H=[]; m=WhisperModel('small.en',compute_type='int8',cpu_threads=4)
for i,s in enumerate(S):
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f'raw/t{i}_{TK[i]}.mp3','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    d=np.array([20*np.log10(np.sqrt((a[k*480:(k+1)*480]**2).mean()+1e-9)) for k in range(len(a)//480)]); q=d<-38; on=np.where(~q)[0]; t0=max(0,on[0]-2)/100; t1=min(len(d),on[-1]+6)/100
    r=np.where(d[on[-1]:on[-1]+35]>-60)[0]; nx=(S+[T])[i+1]; tE=max(t1,min(len(d)/100,(on[-1]+r[-1]+5)/100,t0+(nx-s)/30-0.03))  # soft end sounds (th, s, f) fade out, never into the next take
    print('tail',i,round(tE-t1,2),[int(v) for v in d[on[-1]:on[-1]+35:3]])
    g=[];k=0
    while k<len(q):
        if q[k]:
            j=k
            while j<len(q) and q[j]: j+=1
            if j-k>=8: g.append((k/100,j/100))
            k=j
        else: k+=1
    x=np.interp(np.arange(0,len(a),3),np.arange(len(a)),a).astype(np.float32); w=[z.start for sg in m.transcribe(x,language='en',word_timestamps=True,initial_prompt=' '.join(W[i]))[0] for z in sg.words]
    if len(w)!=len(W[i]): print('COUNT',i,len(w),len(W[i])); w=(w+[w[-1]]*9)[:len(W[i])]
    w=[next((e for b,e in g if b-0.12<=z<e and e-b<0.6),z) for z in w]; w[0]=t0
    a=a[int(t0*sr):int(tE*sr)].copy(); a[-1500:]*=np.linspace(1,0,1500)
    if i==7: k=int((len(d)/100-0.14-t0)*sr); a[k:k+240]*=np.linspace(1,6,240); a[k+240:]*=6  # soft 'th' of TEETH was masked
    p=int(s/30*sr); a=a[:len(o)-p]; o[p:p+len(a)]+=a; e=s+(t1-t0)*30-1
    F=[int(round(s+(z-t0)*30)) for z in w]
    for k,v in FX.get(str(i),{}).items(): F[int(k)]=s+v
    for k,t in enumerate(W[i]): H.append([t,F[k],F[k+1] if k+1<len(F) else int(e)])
    print(i,s,'end',int(e),[(t,F[k]) for k,t in enumerate(W[i])])
sf.write('cat.wav',o,sr); subprocess.run('ffmpeg -loglevel error -y -i cat.wav -af highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5 -ar 48000 vo.wav && rm cat.wav',shell=True)
json.dump(H,open('words.json','w')); open('/home/user/OpenMontage/remotion-composer/projects/phone/StepWords.ts','w').write('export const HW: [string, number, number][] = '+json.dumps(H)+';\n')
