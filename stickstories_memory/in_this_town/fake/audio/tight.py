# Pausen setzen (kuerzen ODER verlaengern) + leicht schneller; Wortzeiten exakt mitrechnen. Aufruf im Ordner audio: vo_lang.wav, words_lang.json -> vo.wav, words.json, FKWords.ts
import json,subprocess,numpy as np,soundfile as sf
TEMPO=1.03; TAIL=5.2
a,sr=sf.read('vo_lang.wav'); w=json.load(open('words_lang.json')); h=int(.01*sr)
db=np.array([20*np.log10(np.sqrt((a[i:i+h]**2).mean())+1e-9) for i in range(0,len(a)-h,h)]); q=db<-38
K={9.1:.3,14.0:1.1,20.65:.5,23.3:1.6,25.9:.5,34.1:1.2,35.6:.4,39.9:.35,42.3:1.3,44.3:.9,47.75:.5,48.6:.8,53.3:.5,54.9:.7,57.1:.3,58.5:.9,62.0:.4,63.4:.6,64.05:.45,64.9:.5,66.95:.3,68.2:.55,69.05:.6,69.9:.6,70.7:.7,71.7:1.2,73.15:.4,75.0:.9,79.3:2.0,81.6:.5,82.5:.8,84.85:.3,87.2:3.0}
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
out.append(fade(a[int(p*sr):])); o=np.concatenate(out); sf.write('/tmp/claude-0/s/756142612128/scratchpad/fk/sq.wav',o,sr)
def mp(t):
    off=0
    for s,e,k in E:
        m=min(.06,(e-s)*.4); d=(e-s)-2*m-max(0,k-2*m)
        if t>=e-m: off+=d
        elif t>s+m: return (s+m-off)/TEMPO
    return (t-off)/TEMPO
subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/claude-0/s/756142612128/scratchpad/fk/sq.wav','-af',f'atempo={TEMPO},acompressor=threshold=-22dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5','-ar','48000','-ac','1','vo.wav'],check=True)
for x in w: x['s']=round(mp(x['s']),3); x['e']=round(mp(x['e']),3)
json.dump(w,open('words.json','w')); print(len(o)/sr/TEMPO,'s')
