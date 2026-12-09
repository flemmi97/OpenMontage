import numpy as np, wave, scipy.signal as ss
INS=[(30,30),(100,20),(194,45),(270,15),(340,15),(370,15),(555,25),(760,30)]
fwd=lambda o: o+sum(d for q,d in INS if q<o)
SR=48000; TOTAL=fwd(810); N=int(TOTAL/30*SR); out=np.zeros((N,2)); t=np.arange(N)/SR; fr=t*30; rng=np.random.default_rng(5)
def add(sig,f0,g=1.0,pan=0.0,real=False):
    i=int((f0 if real else fwd(f0))/30*SR)
    if i>=N or i<0: return
    j=min(N,i+len(sig)); out[i:j,0]+=sig[:j-i]*g*(1-pan*0.6); out[i:j,1]+=sig[:j-i]*g*(1+pan*0.6)
def lp(x,a): return ss.lfilter(*ss.butter(2,a/(SR/2)),x,axis=0)
def bp(x,a,b): return ss.lfilter(*ss.butter(2,[a/(SR/2),b/(SR/2)],'band'),x,axis=0)
def tt(d): return np.arange(int(SR*d))/SR
ALARM=665
# room tone + crickets (night) until alarm
nite=np.clip(1-(fr-fwd(ALARM))/6,0,1)
out+=lp(rng.normal(0,1,(N,2)),300)*0.05*nite[:,None]
cr=np.sin(2*np.pi*4500*t)*(np.sin(2*np.pi*30*t)>0.2)*(np.sin(2*np.pi*0.9*t)>0.1)*0.008*nite
out+=np.stack([cr,np.roll(cr,1500)],1)
for f in range(0,ALARM,30):
    x=tt(0.025); add(bp(rng.normal(0,1,len(x)),3000,7000)*np.exp(-x/0.004)*0.05,f,1,-0.3)
# brain voice blips
def blip(fq,g=0.12,d=0.05):
    x=tt(d); return np.sign(np.sin(2*np.pi*fq*x))*0.4*np.exp(-x/0.02)*g+np.sin(2*np.pi*fq*2*x)*np.exp(-x/0.015)*g*0.5
B=[(6,"psst… you awake?",1),(80,"remember 2014? xx",1),(166,"she was waving at the guy behind you.",1),(258,"and 2019…",1),(540,"yawn ok. goodnight.",0.8),(ALARM+40,"shhh… 5 more minutes",0.6)]
for a,txt,p in B:
    n=len(txt)
    for k in range(int(n/2.5)):
        add(lp(blip(rng.uniform(520,820)*p),3000),fwd(a)+k*2.5,1,0.1,real=True)
# pop out of head
x=tt(0.25); add(np.sin(2*np.pi*(250+900*x)*x)*np.exp(-x/0.07)*0.35,0)
# dreamy shimmer into memories, out
def harp(f0,up=True,g=0.08):
    notes=[523,659,784,988,1175,1319]
    for k,q in enumerate(notes if up else notes[::-1]):
        x=tt(1.2); add(np.sin(2*np.pi*q*x)*np.exp(-x/0.4)*g,f0+k*2,1,(k-3)/4)
harp(96); harp(276)
x=tt(0.3)
for fa in [102,282]: add(np.sin(2*np.pi*880*x)*np.exp(-x/0.08)*0.12,fa)
# awkward "wah wah" stings
def wah(f0,g=0.18):
    for k,q in enumerate([233,220,208,196]):
        x=tt(0.45 if k<3 else 0.9); s=ss.sawtooth(2*np.pi*q*x*(1+0.01*np.sin(2*np.pi*6*x)))*np.minimum(1,x/0.03)*np.exp(-x/0.5)
        add(lp(s,1400)*g,f0+k*12)
wah(158); wah(354)
# blanket rustles, muffled scream, kicks
for f in [205,248]:
    x=tt(0.35); add(bp(rng.normal(0,1,len(x)),1500,6000)*np.sin(np.pi*x/0.35)*0.25,f)
x=tt(1.25); sc=ss.sawtooth(2*np.pi*(200+15*np.sin(2*np.pi*7*x))*x)+0.4*rng.normal(0,1,len(x))
add(lp(sc,700)*np.minimum(1,x/0.05)*np.minimum(1,(1.25-x)/0.2)*0.35,212)
for f in range(214,246,5):
    x=tt(0.1); add(lp(rng.normal(0,1,len(x)),400)*np.exp(-x/0.02)*0.5,f,1,0.4)
# facepalm slap
x=tt(0.15); add(bp(rng.normal(0,1,len(x)),800,5000)*np.exp(-x/0.015)*0.6,378)
# ears covered: cover thump
x=tt(0.1); add(lp(rng.normal(0,1,len(x)),600)*np.exp(-x/0.02)*0.4,442)
# the cheesy 2009 jingle (original), bright square lead + bass, 430-526
bpm=150; beat=60/bpm
mel=[(72,1),(72,0.5),(74,0.5),(76,1),(72,1),(79,1.5),(77,0.5),(76,1),(74,1),(72,0.5),(74,0.5),(76,1),(77,1),(76,2)]
m=lambda n:440*2**((n-69)/12)
pos=0.0; j0=432
mask=lambda f: 1.0
for n,d in mel:
    x=tt(d*beat*0.95); s=(np.sign(np.sin(2*np.pi*m(n)*x))*0.5+0.5*np.sin(2*np.pi*m(n)*2*x))*np.minimum(1,x/0.01)*np.exp(-x/0.4)
    add(lp(s,4000)*0.11,j0+pos*beat*30,1,0.15); pos+=d
for k in range(int(pos)):
    x=tt(beat*0.9); q=m([48,48,53,55][(k//2)%4]); add(lp(ss.sawtooth(2*np.pi*q*x),900)*np.exp(-x/0.25)*0.12,j0+k*beat*30,1,-0.15)
    y=tt(0.08); add(lp(rng.normal(0,1,len(y)),200)*np.exp(-y/0.03)*0.4+np.sin(2*np.pi*60*y)*np.exp(-y/0.05)*0.5,j0+k*beat*30)
# yawn
x=tt(1.0); add(lp(np.sin(2*np.pi*(700-400*x)*x)*0.5+bp(rng.normal(0,1,len(x)),400,2000)*0.5,2500)*np.sin(np.pi*x)*0.18,542)
# jump boing + soft landing
x=tt(0.45); add(np.sin(2*np.pi*(180+120*np.sin(2*np.pi*12*x)*np.exp(-x/0.2))*x)*np.exp(-x/0.18)*0.3,578)
x=tt(0.2); add(lp(rng.normal(0,1,len(x)),500)*np.exp(-x/0.05)*0.4,596)
# calm: soft pad + brain snore
for q in [196,247,294]:
    x=tt(2.4); add(np.sin(2*np.pi*q*x)*np.sin(np.pi*x/2.4)**2*0.05,598)
for f in range(fwd(604),TOTAL,46):
    x=tt(0.9); add(lp(rng.normal(0,1,len(x)),350)*np.sin(np.pi*x/0.9)**2*0.25*(0.6 if f>fwd(ALARM) else 1),f,1,-0.4,real=True)
# ALARM: beep-beep-beep-beep pattern + hit
x=tt(0.3); add(lp(rng.normal(0,1,len(x)),180)*np.exp(-x/0.08)*0.9+np.sin(2*np.pi*55*x)*np.exp(-x/0.15)*0.6,ALARM)
f=fwd(ALARM); k=0
while f<TOTAL:
    for b in range(4):
        x=tt(0.09); add(np.sign(np.sin(2*np.pi*1950*x))*0.5*np.minimum(1,x/0.002)*0.2*(1-0.35*min(1,(f-fwd(ALARM))/120)),f+b*3.6,1,0.4,real=True)
    f+=30
# end tag hit
x=tt(1.5); add(np.sin(2*np.pi*65*x)*np.exp(-x/0.5)*0.35,730)
out/=np.abs(out).max()*1.12
with wave.open("/home/user/OpenMontage/projects/brain/assets/sfx.wav","wb") as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((out*32767).astype(np.int16).tobytes())
print("ok")
