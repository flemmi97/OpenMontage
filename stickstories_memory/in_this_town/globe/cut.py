# schneidet Leerlauf aus Stimme und Toenen (Zeiten = Original-Bilder in SG.tsx, Schnitte liegen immer direkt vor einem Szenenschnitt)
import numpy as np,soundfile as sf
CUT=[(262,278),(406,416),(624,632)]; W='/tmp/claude-0/s/756142612128/scratchpad/sg/'
def new(f): return f-sum(max(0,min(f,b)-a) for a,b in CUT)
def cut(i,o):
    x,sr=sf.read(i); x=x if x.ndim>1 else x[:,None]; n=int(748*sr/30); x=np.vstack([x,np.zeros((max(0,n-len(x)),x.shape[1]))])[:n]; k=int(0.03*sr); out=None; p=0
    for a,b in CUT+[(748,748)]:
        s=x[max(0,int(p*sr/30)-(k if out is not None else 0)):int(a*sr/30)].copy()
        if out is None: out=s
        else: r=np.linspace(0,1,k)[:,None]; out[-k:]=out[-k:]*(1-r)+s[:k]*r; out=np.vstack([out,s[k:]])
        print(o[-12:],a,'Pegel im Schnitt',round(float(np.abs(x[int(a*sr/30):int(b*sr/30)+1]).max(initial=0)),3)); p=b
    sf.write(o,out,sr); print(len(out)/sr*30)
if __name__=='__main__':
    import os; cut(os.path.dirname(os.path.abspath(__file__))+'/audio/vo.wav',W+'vo_cut.wav'); cut(W+'sfx.wav',W+'sfx_cut.wav')
