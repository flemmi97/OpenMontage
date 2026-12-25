# Pausen >=70 ms, an deren Ende kein Wort anfaengt -> Verdacht auf falsche Whisper-Zuordnung. usage: pausen.py wav words.json
import sys,json,numpy as np,soundfile as sf
a,sr=sf.read(sys.argv[1]); w=json.load(open(sys.argv[2])); h=int(.01*sr)
q=np.array([20*np.log10(np.sqrt((a[i:i+h]**2).mean())+1e-9) for i in range(0,len(a)-h,h)])<-38
i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]: j+=1
        if j-i>=7 and j<len(q):
            e=j*.01; n=min(w,key=lambda x:abs(x['s']-e))
            if abs(n['s']-e)>.07: print(f'{i*.01:.2f}-{e:.2f}', ' '.join(f"{x['w']}@{x['s']:.2f}" for x in w if e-1.0<x['s']<e+.8))
        i=j
    else: i+=1
