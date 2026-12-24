# Pausen straffen + leicht schneller; Wortzeiten exakt mitrechnen. Eingabe: vo_lang.wav, words_lang.json (nach words.py/spread.py)
import sys,json,re,subprocess,numpy as np,soundfile as sf
W=sys.argv[1]; TEMPO=1.07
a,sr=sf.read(W+'/vo_lang.wav'); w=json.load(open(W+'/words_lang.json')); h=int(.01*sr)
db=np.array([20*np.log10(np.sqrt((a[i:i+h]**2).mean())+1e-9) for i in range(0,len(a)-h,h)]); q=db<-31
# dramatische Pausen (Originalzeit): laenger lassen
DR=[(27,29,.17),(34,34.4,.22),(66,69,.3),(76.5,77.2,.25),(78,81.5,.24),(84,88,.24),(97.2,98,.32),(100,101,.3),(102,110,.24)]
cuts=[];i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]: j+=1
        s,e=i*.01,j*.01; k=next((k for x,y,k in DR if x<=s<=y),.13)
        if e-s>k+.03 and i>0: m=k*.45; cuts.append((s+m,e-(k-m)))
        i=j
    else: i+=1
f=int(.012*sr); o=None; p=0
for s,e in cuts+[(len(a)/sr,)*2]:
    seg=a[int(p*sr):int(s*sr)]
    if o is None: o=seg
    else: r=np.linspace(1,0,f); o=np.concatenate([o[:-f],o[-f:]*r+seg[:f]*(1-r),seg[f:]])
    p=e
sf.write(W+'/sq.wav',o,sr); subprocess.run(['ffmpeg','-v','error','-y','-i',W+'/sq.wav','-af',f'atempo={TEMPO},loudnorm=I=-16:TP=-1.5','-ar','48000','-ac','1','vo.wav'],check=True)
def mp(t):
    off=0
    for n,(s,e) in enumerate(cuts):
        if t>=e: off+=e-s+.012
        elif t>s: return (s-off)/TEMPO
    return (t-off)/TEMPO
for x in w: x['s']=round(mp(x['s']),3); x['e']=round(mp(x['e']),3)
json.dump(w,open('words.json','w')); print(len(cuts),'Schnitte',len(o)/sr/TEMPO,'s',round(len(w)/(len(o)/sr/TEMPO),2),'W/s')
