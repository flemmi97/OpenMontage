# Toene "When you hide something it GROWS" (alles selbst erzeugt). Szenen siehe SH in HI.tsx
import sys,os,subprocess
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from sfxlib import *
T=1086; m=Mix(T)
sys.path.insert(0,H+"/.."); from zeit import nf
_add=m.add
def add(x,f,*a,**k): _add(x,nf(f),*a,**k)
m.add=add
def ns(d): return rng.normal(0,1,int(SR*d))
def sweep(a,f0,f1,d,g,pan=0): x=tt(d); m.add(np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(x/d))/SR)*np.sin(np.pi*x/d)**0.6*g,a,1,pan)
def whoosh(a,g,d,lo=300,hi=3500,pan=0): x=tt(d); m.add(bp(ns(d),lo,hi)*np.sin(np.pi*x/d)**2*g,a,1,pan)
def seg(a,b,sig): d=(b-a)/30; x=tt(d); e=np.clip(np.minimum(x/0.12,(d-x)/0.12),0,1); m.add(sig(x,d)*e,a)
def wind(a,b,g=1): seg(a,b,lambda x,d: bp(ns(d),250,900)*0.02*g*(1+0.5*np.sin(2*np.pi*0.35*x)))
def fire(a,b,g=1):
    seg(a,b,lambda x,d: lp(ns(d),260)*0.03*g)
    for f in np.arange(a,b,3.1): 
        if rng.uniform()<0.6: y=tt(0.02); m.add(bp(ns(0.02),1500,7000)*np.exp(-y/0.004)*0.06*g*rng.uniform(.3,1),f+rng.uniform(0,3),1,0.4)
def crunch(f,g=0.12,pan=0):
    for k in range(4): y=tt(0.05); m.add(bp(ns(0.05),900,4500)*np.exp(-y/0.015)*g*(1-k*0.18),f+k*0.7,1,pan)
def crunches(a,b,st,g=0.12):
    for i,f in enumerate(np.arange(a,b,st)): crunch(f,g,0.3*(-1)**i)
def creak(f,q=80,d=0.8,g=0.14): x=tt(d); m.add(lp(ss.sawtooth(2*np.pi*(q+q*0.27*np.sin(2*np.pi*2.2*x))*x),700)*np.sin(np.pi*x/d)*g,f)
def boom(f,g=1.0): x=tt(1.6); m.add(np.sin(2*np.pi*np.cumsum(70*np.exp(-x/0.25)+30)/SR)*np.exp(-x/0.45)*g,f); m.add(lp(ns(1.6),350)*np.exp(-x/0.3)*0.7*g,f)
def gasp(f,g=0.1): x=tt(0.3); m.add(bp(ns(0.3),900,3200)*np.sin(np.pi*x/0.3)*g,f)
def breathin(a,b,g): seg(a,b,lambda x,d: (bp(ns(d),350,1500)*0.9+lp(ss.sawtooth(2*np.pi*48*x),300)*0.35)*(x/d)**1.2*g)
def breathout(a,b,g): seg(a,b,lambda x,d: (lp(ns(d),800)+lp(ss.sawtooth(2*np.pi*42*x),260)*0.5)*np.sin(np.pi*x/d)**0.8*g)
def knock(f,q=190,g=0.6): x=tt(0.16); m.add((np.sin(2*np.pi*q*x)+0.6*np.sin(2*np.pi*q*2.3*x))*np.exp(-x/0.025)*g+bp(ns(0.16),600,3000)*np.exp(-x/0.008)*g*0.5,f)
def bark(f,p=1,pan=0,g=0.4): x=tt(0.13); m.add(bp(ss.sawtooth(2*np.pi*np.cumsum((330+260*np.exp(-x/0.03))*p)/SR),350,2400)*np.exp(-x/0.05)*g,f,1,pan)
def growl(f,d,g=0.22,q=52): x=tt(d); m.add(lp(ss.sawtooth(2*np.pi*(q+8*np.sin(2*np.pi*1.3*x))*x)*(0.7+0.3*np.sin(2*np.pi*27*x)),700)*np.sin(np.pi*x/d)**0.7*g,f)
def bell(f,q,g=0.05,d=1.6,pan=0): x=tt(d); m.add((np.sin(2*np.pi*q*x)+0.45*np.sin(2*np.pi*q*2.76*x)+0.2*np.sin(2*np.pi*q*5.4*x))*np.exp(-x/(d/4))*g,f,1,pan)
def drone(a,b,q=55,g=0.06): seg(a,b,lambda x,d: (np.sin(2*np.pi*q*x)+0.6*np.sin(2*np.pi*q*1.06*x)+0.3*np.sin(2*np.pi*q*2.99*x))*(x/d)*g)
def click(f,g=0.3): 
    for k,q in ((0,2400),(1.2,1500)): x=tt(0.03); m.add(bp(ns(0.03),q*0.7,q*2)*np.exp(-x/0.005)*g,f+k)
def rattle(f,n=10,g=0.1):
    for k in range(n): bell(f+k*0.9,rng.uniform(1800,3600),g*rng.uniform(.3,1),0.25,rng.uniform(-.4,.6))
def powerdown(f,d=0.9,g=0.14): sweep(f,420,60,d,g); click(f,0.15)

mm=lambda n:440*2**((n-69)/12)
def crickets(a,b,g=0.012):
    for f in np.arange(a,b,17):
        for k in range(3): x=tt(0.04); m.add(np.sin(2*np.pi*4300*x)*np.sin(np.pi*x/0.04)*g,f+k*1.6,1,0.5*(-1)**int(f/17))
def birds(a,b,g=0.02):
    for f in np.arange(a,b,41): sweep(f,2600,3600,0.09,g,-0.4); sweep(f+4,3300,2500,0.08,g,-0.3)
def murmur(a,b,g=0.03): seg(a,b,lambda x,d: bp(ns(d),250,1100)*g*(0.7+0.3*np.sin(2*np.pi*3.1*x)))
def launch(f,g=1.0):
    creak(f-26,120,0.8,0.12); m_=tt(0.7); m.add(np.sin(2*np.pi*np.cumsum(150+260*np.sin(2*np.pi*9*m_)*np.exp(-m_/0.2))/SR)*np.exp(-m_/0.22)*0.5*g,f); boom(f,0.55*g); thud(m,f,0.6*g); whoosh(f,0.35*g,0.7,500,5000); sweep(f+2,500,1700,0.8,0.05*g)
def chute(f): whoosh(f-2,0.14,0.25,300,2500); thud(m,f,0.45); x=tt(0.5); m.add(lp(ns(0.5),900)*np.exp(-x/0.12)*0.3,f)
def flap(a,b,g=0.04):
    for f in np.arange(a,b,4.5): x=tt(0.07); m.add(bp(ns(0.07),200,1400)*np.sin(np.pi*x/0.07)*g,f)
def rat(a,b):
    for f in np.arange(a,b,1.7): click(f,0.14)
def steps(fs,g=0.16):
    for f in fs: thud(m,f,g)
def heart(f,g):
    for k in (0,5): x=tt(0.2); m.add(np.sin(2*np.pi*np.cumsum(75*np.exp(-x/0.08)+38)/SR)*np.exp(-x/0.06)*g,f+k)
def pant(a,b,g=0.05):
    for i,f in enumerate(np.arange(a,b,5)): x=tt(0.13); m.add(bp(ns(0.13),900,3500)*np.sin(np.pi*x/0.13)*g*(1 if i%2 else 0.6),f)
def zipp(f,d,g=0.35): x=tt(d); m.add(bp(ns(d),1200,7500)*(0.5+0.5*np.sign(np.sin(2*np.pi*np.cumsum(38+42*x/d)/SR)))*np.minimum(1,x/0.03)*np.minimum(1,(d-x)/0.03)*g,f)
def beep(f,q=1950,d=0.28,g=0.13): x=tt(d); m.add(np.sign(np.sin(2*np.pi*q*x))*np.minimum(1,np.minimum(x,d-x)/0.006)*g*0.6,f)
def sting(f,q=110,g=0.14): x=tt(0.9); m.add(lp(ss.sawtooth(2*np.pi*q*x)+ss.sawtooth(2*np.pi*q*1.06*x),900)*np.exp(-x/0.3)*g,f)
def squeak(f,p=1,g=0.05,pan=0): sweep(f,900*p,1500*p,0.09,g,pan)
# Echte Geraeusche (ElevenLabs) + eigene Tiefen/UI-Toene. 
RAW={}
def smp(n):
    if n not in RAW:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{H}/../raw/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float); RAW[n]=x/np.abs(x).max()
    return RAW[n].copy()
def S(n,F,g,a=0,d=None,drive=0,fi=0.004,fo=0.05,pan=0,lo=None):
    x=smp(n)[int(a*SR):]; x=x if d is None else x[:int(d*SR)]
    if drive: x=np.tanh(x*drive)
    if lo: x=ss.sosfilt(ss.butter(2,lo/(SR/2),'high',output='sos'),x)
    if len(x)<64: return
    i=min(len(x)//2,int(fi*SR)); o=min(len(x)//2,int(fo*SR)); x[:i]*=np.linspace(0,1,i); x[-o:]*=np.linspace(1,0,o); m.add(x*g,F,1,pan)
def loop(n,a,b_,g,cut=0.15):
    L=len(smp(n))/SR-cut; F=a
    while F<b_: d=min(L,(b_-F)/30); S(n,F,g,cut/2,d,0,0.12,0.12); F+=(L-0.12)*30

def tread(fs,g=0.7):
    x=smp('run_a'); e=np.array([np.abs(x[i:i+480]).max() for i in range(0,len(x),480)]); on=[]
    for i,v in enumerate(e):
        if v>0.25 and (not on or i-on[-1]>12): on.append(i)
    for i,f in enumerate(fs): S('run_a',f,g,max(0,on[i%len(on)]*480/SR-0.01),0.16,2.0,pan=0.2*(-1)**i); thud(m,f,0.12)
def slide(f,q0,q1,d=0.35,g=0.06): sweep(f,q0,q1,d,g)   # Schatten bewegt sich
seg(0,930,lambda x,d: lp(ns(d),500)*0.006); birds(455,890,0.012)
VON={'vase':0,'burst':0,'roof':0.66}
def grow(f,g=1.0,d=0.5): sweep(f,140,620,d,0.12*g); creak(f,95,d,0.16*g); S('swing_a',f,0.5*g,0.1); thud(m,f+3,0.4*g)
# Vase, Tritt, Bett
S('swing_a',2,0.25,0.1); S('vase_a',12,1.0,VON['vase']); thud(m,12,0.35); S('whoosh_a',30,0.35,lo=150); thud(m,33,0.45); slide(34,700,1500,0.5,0.04); rattle(35,8,0.03); boing(m,47,0.10); thud(m,57,0.35)
grow(76,1.2,0.6); boom(77,0.45); knock(83,120,0.6); rattle(84,6,0.04); grow(184,1.0,0.35); boom(186,0.35); knock(188,120,0.4)
# Schrank
for f in (208,232,236): thud(m,f,0.3); slide(f,220,330,0.3,0.05)
S('strain_a',210,0.35,0,1.1,fo=0.2); S('whoosh_a',236,0.3,lo=150); knock(246,150,0.9); thud(m,246,0.6)
for f,g in ((262,0.4),(276,0.55),(289,0.75)): thud(m,f,g); creak(f,110,0.5,0.16)
S('strain_a',262,0.55,0,1.25,fo=0.1); S('burst_a',300,1.0,VON['burst']); boom(300,0.7); S('whoosh_a',302,0.4,lo=150)
# Oma kommt, Truhe
for i,f in enumerate((330,343,356,369,382)): S('stomp_a',f,0.22+0.07*i,drive=3.0); boom(f,0.10+0.03*i)
boing(m,390,0.10); S('whoosh_a',389,0.3,lo=150); thud(m,401,0.4); knock(403,170,0.7)
S('tension_a',404,0.25,0.4,1.4,4.0,0.2,0.1,lo=70); creak(410,180,0.25,0.12); pop(m,415,0.12); pop(m,418,0.12); knock(426,170,0.5)
for f,g in ((426,0.5),(436,0.8)): thud(m,f,g); creak(f,130,0.35,0.2)
S('burst_a',446,0.9,VON['burst'],1.0); boom(446,0.5)
S('roof_a',455,1.0,VON['roof']); boom(455,1.0); S('sting_a',457,0.35); rattle(468,14,0.05); [thud(m,f,0.2) for f in (478,487,493,502)]
steps((508,515,523,530),0.12); S('whoosh_a',538,0.2,lo=150); S('whoosh_a',620,0.2,lo=150)
grow(646,1.2,0.5); boom(647,0.7); S('roof_a',647,0.45,VON['roof'],1.2,fo=0.4)
# Keller
S('whoosh_a',672,0.2,lo=150)
for f in (748,757): knock(f,95,1.3); boom(f,0.45); rattle(f,3,0.03)
for F_ in (845,856,889): f=760+(F_-826)/8; knock(f,95,1.3); boom(f,0.45); rattle(f,3,0.03)
S('tension_a',760,0.28,0.4,2.7,5.0,0.3,0.2,lo=70); S('whoosh_a',842,0.2,lo=150)
grow(858,1.4,0.5); boom(858,0.6); S('growl_a',858,1.0,0,1.3,drive=2.6,fo=0.2); growl(858,1.2,0.3,70); S('growl_a',880,0.9,0.4,0.9,drive=2.6,fo=0.3); S('sting_a',880,0.4,fo=0.4); S('burst_a',880,0.6,VON['burst'],0.9,fo=0.5); boom(880,1.0)
[thud(m,f,0.25*0.8**i) for i,f in enumerate((899,904,909,914))]; [bell(f,1500,0.03+0.004*i,0.3,-0.3) for i,f in enumerate((902,908,914,919,923,926))]
m.out=np.tanh(m.out*1.5)
m.save('/tmp/claude-0/s/756142612128/scratchpad/hi/sfx.wav')
