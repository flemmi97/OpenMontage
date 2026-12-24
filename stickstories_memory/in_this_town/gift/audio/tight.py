# Pausen setzen (kuerzen ODER verlaengern) + leicht schneller; Wortzeiten exakt mitrechnen. Aufruf im Ordner audio: vo_lang.wav, words_lang.json -> vo.wav, words.json, WGWords.ts
import json,subprocess,numpy as np,soundfile as sf
TEMPO=1.03; TAIL=5.2
a,sr=sf.read('vo_lang.wav'); w=json.load(open('words_lang.json')); h=int(.01*sr)
db=np.array([20*np.log10(np.sqrt((a[i:i+h]**2).mean())+1e-9) for i in range(0,len(a)-h,h)]); q=db<-38
K={3.86:.35,5.0:.3,9.0:.3,9.7:.3,11.1:1.0,14.0:.2,14.8:.2,16.2:.2,17.7:.3,18.9:.25,19.7:.3,22.5:.25,25:.25,25.7:.3,27.3:.95,28.7:.45,29.5:.2,30.4:.2,32.4:.25,33.3:.4,34:.2,34.9:.4,35.6:.2,36.7:1.8,38:.35,39.2:.25,40.5:.35,41.9:.45,42.9:.5,43.7:.6,45.7:.6,46.6:.3,47:.25,48.1:.35,49.2:2.4,50.8:.35,51.6:.35,52.5:.35,53.7:.9,55.5:.4,57.3:.35,58.5:.9,65:.7,67.2:.4,68:.55}
used=set(); E=[]; i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]: j+=1
        s,e=i*.01,j*.01; k=.15
        for t,v in K.items():
            if s-.03<=t<=e+.03: k=v; used.add(t)
        if i>0 and j<len(q) and e-s>=.1: E.append((s,e,k if (e-s>k or k>.2) else e-s))
        i=j
    else: i+=1
print('ohne Pause:',set(K)-used)
f=int(.008*sr); out=[]; p=0
def fade(x): x=x.copy(); r=np.linspace(0,1,f); x[:f]*=r; x[-f:]*=r[::-1]; return x
for s,e,k in E:
    m=min(.06,(e-s)*.4); out+=[fade(a[int(p*sr):int((s+m)*sr)]),np.zeros(int(max(0,k-2*m)*sr))]; p=e-m
out.append(fade(a[int(p*sr):])); o=np.concatenate(out); sf.write('/tmp/claude-0/s/756142612128/scratchpad/wg/sq.wav',o,sr)
def mp(t):
    off=0
    for s,e,k in E:
        m=min(.06,(e-s)*.4); d=(e-s)-2*m-max(0,k-2*m)
        if t>=e-m: off+=d
        elif t>s+m: return (s+m-off)/TEMPO
    return (t-off)/TEMPO
subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/claude-0/s/756142612128/scratchpad/wg/sq.wav','-af',f'atempo={TEMPO},acompressor=threshold=-22dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5','-ar','48000','-ac','1','vo.wav'],check=True)
for x in w: x['s']=round(mp(x['s']),3); x['e']=round(mp(x['e']),3)
json.dump(w,open('words.json','w')); print(len(o)/sr/TEMPO,'s')
