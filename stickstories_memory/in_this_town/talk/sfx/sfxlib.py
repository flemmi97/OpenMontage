import numpy as np, wave, scipy.signal as ss
SR=48000
class Mix:
    def __init__(s,total,seed=3):
        s.N=int(total/30*SR); s.out=np.zeros((s.N,2)); s.t=np.arange(s.N)/SR; s.fr=s.t*30; s.rng=np.random.default_rng(seed)
    def add(s,sig,f0,g=1.0,pan=0.0):
        i=int(f0/30*SR)
        if i>=s.N or i<0: return
        j=min(s.N,i+len(sig)); s.out[i:j,0]+=sig[:j-i]*g*(1-pan*0.6); s.out[i:j,1]+=sig[:j-i]*g*(1+pan*0.6)
    def save(s,path):
        o=s.out/(np.abs(s.out).max()*1.12)
        with wave.open(path,"wb") as wf:
            wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((o*32767).astype(np.int16).tobytes())
def tt(d): return np.arange(int(SR*d))/SR
def lp(x,a): return ss.lfilter(*ss.butter(2,a/(SR/2)),x,axis=0)
def bp(x,a,b): return ss.lfilter(*ss.butter(2,[a/(SR/2),b/(SR/2)],'band'),x,axis=0)
rng=np.random.default_rng(9)
def blip(fq,g=0.12):
    x=tt(0.05); return lp(np.sign(np.sin(2*np.pi*fq*x))*0.4*np.exp(-x/0.02)*g+np.sin(2*np.pi*fq*2*x)*np.exp(-x/0.015)*g*0.5,3000)
def voice(m,a,text,p=1.0,rate=1.0,g=1.0):
    for k in range(int(len(text)/rate/2.5)): m.add(blip(rng.uniform(520,820)*p,0.12*g),a+k*2.5,1,0.1)
def lowvoice(m,a,text,rate=1.0,g=1.0):
    for k in range(int(len(text)/rate/3)):
        x=tt(0.09); fq=rng.uniform(140,220); m.add(lp(ss.sawtooth(2*np.pi*fq*x)*np.exp(-x/0.05)*0.12*g,1200),a+k*3,1,-0.1)
def harp(m,f0,g=0.08):
    for k,q in enumerate([523,659,784,988,1175,1319]):
        x=tt(1.2); m.add(np.sin(2*np.pi*q*x)*np.exp(-x/0.4)*g,f0+k*2,1,(k-3)/4)
def wah(m,f0,g=0.18):
    for k,q in enumerate([233,220,208,196]):
        x=tt(0.45 if k<3 else 0.9); s=ss.sawtooth(2*np.pi*q*x*(1+0.01*np.sin(2*np.pi*6*x)))*np.minimum(1,x/0.03)*np.exp(-x/0.5)
        m.add(lp(s,1400)*g,f0+k*12)
def pop(m,f0,g=0.35):
    x=tt(0.25); m.add(np.sin(2*np.pi*(250+900*x)*x)*np.exp(-x/0.07)*g,f0)
def boing(m,f0,g=0.3):
    x=tt(0.45); m.add(np.sin(2*np.pi*(180+120*np.sin(2*np.pi*12*x)*np.exp(-x/0.2))*x)*np.exp(-x/0.18)*g,f0)
def thud(m,f0,g=0.4):
    x=tt(0.2); m.add(lp(rng.normal(0,1,len(x)),500)*np.exp(-x/0.05)*g,f0)
def ding(m,f0,g=0.2,q=1568):
    x=tt(1.2); m.add((np.sin(2*np.pi*q*x)+0.4*np.sin(2*np.pi*q*2.7*x))*np.exp(-x/0.35)*g,f0)
def cheer(m,f0,dur=2.0,g=0.3):
    x=tt(dur); m.add(bp(rng.normal(0,1,len(x)),500,4000)*np.sin(np.pi*x/dur)**0.5*g*(1+0.3*np.sin(2*np.pi*7*x)),f0)
    for k in range(10):
        y=tt(0.05); m.add(bp(rng.normal(0,1,len(y)),1000,5000)*np.exp(-y/0.01)*0.3,f0+rng.uniform(0,dur*30))
def jingle(m,f0,mel,bpm=150,g=0.11):
    beat=60/bpm; mm=lambda n:440*2**((n-69)/12); pos=0
    for n,d in mel:
        x=tt(d*beat*0.95); s=(np.sign(np.sin(2*np.pi*mm(n)*x))*0.5+0.5*np.sin(2*np.pi*mm(n)*2*x))*np.minimum(1,x/0.01)*np.exp(-x/0.4)
        m.add(lp(s,4000)*g,f0+pos*beat*30,1,0.15); pos+=d
    for k in range(int(pos)):
        x=tt(beat*0.9); q=mm([48,48,53,55][(k//2)%4]); m.add(lp(ss.sawtooth(2*np.pi*q*x),900)*np.exp(-x/0.25)*0.12,f0+k*beat*30,1,-0.15)
