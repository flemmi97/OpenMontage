# Toene "Every door tells you when someone will knock" (alles selbst erzeugt). Szenen siehe SH in KN.tsx
import sys,os,subprocess
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from sfxlib import *
T=1112; m=Mix(T)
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

def flip(f,g=0.5): click(f-2,g*0.6); click(f,g); knock(f,520,0.25*g); bell(f+2,1320,0.05*g*2,0.5)
def alarm(f,g=1.0): [beep(f+k*4,q,0.11,0.10*g) for k,q in enumerate((880,660))]; boom(f,0.45*g); sting(f,98,0.10*g)
def right(f,g=0.05): bell(f,1320,g,0.6); bell(f+3,1760,g,0.8)
def patter(fs,g=0.12): [(thud(m,f,g),squeak(f,1.2+0.1*(i%3),0.018)) for i,f in enumerate(fs)]
def W(f,g=0.2): S('whoosh_a',f,g,lo=150)
def K(f,g=1.0,lo=None): S('knock_a',f,g,0.045,0.3,1.6,lo=lo); knock(f,150,0.35*g); boom(f,0.16*g)
def tick(f,g): click(f,0.10*g); bell(f,1050,0.02*g,0.25)
seg(34,222,lambda x,d: lp(ns(d),500)*0.006); birds(40,214,0.012)
# Countdown: ein Ticken je Sekunde, ab 5 lauter und mit tiefem Schlag
for i in range(1,21):
    f=25*i-2
    if f<34 or f>220: tick(f,1.0 if i<15 else 1.7)
    if i>=15 and i<20: heart(f,0.30)
W(4,0.2); W(33,0.2); steps(np.arange(38,74,6.28),0.13); right(62,0.02); right(86,0.03); K(88,0.7); K(95,0.7)
W(103,0.18); right(128,0.05); W(142,0.18); sweep(200,520,210,0.6,0.07); squeak(208,0.5,0.03)
W(221,0.2); alarm(250,0.8); S('gasp_a',246,0.2)
W(275,0.2); S('drag_a',282,0.6,0.1,0.8,1.5); thud(m,306,0.6); S('slam_a',306,0.25,0,0.3)
W(321,0.2); S('drag_a',330,0.8,0.15,1.05,1.8); thud(m,362,0.8); boom(362,0.25)
W(375,0.2); S('fridge_a',386,0.9,0,1.3,1.6); thud(m,434,0.9); boom(434,0.4); rattle(434,8,0.05)
W(449,0.15); S('tension_a',455,0.28,0.4,1.4,3.0,0.3,0.05,lo=70); alarm(498,1.1)
W(521,0.12); right(549,0.05)
K(588,1.25); K(599,1.25); S('sting_a',601,0.25,0,0.9,fo=0.4); drone(605,690,55,0.05); heart(645,0.35); heart(657,0.4); S('sting_a',663,0.35,0,0.8,fo=0.3)
W(639,0.15); W(689,0.15); S('closet_a',694,0.7); patter([708,713],0.10)
S('suck_a',728,0.9,0,1.05,1.5,0.1,0.05); sweep(733,160,900,0.8,0.06); squeak(745,1.4,0.03); squeak(751,1.7,0.03); S('slam_a',760,1.0,drive=2.2); boom(760,0.5)
# im Schrank
drone(768,912,52,0.08); heart(776,0.35); heart(845,0.3); heart(858,0.4); heart(870,0.45); S('sting_a',893,0.35,0,0.6,fo=0.3); drone(912,1000,55,0.06); W(913,0.12); W(955,0.18); right(969,0.02)
S('tension_a',975,0.3,0.4,1.1,4.0,0.2,0.05,lo=70); boom(1010,0.45); S('sting_a',1010,0.5,0,0.7,fo=0.3)
W(1029,0.12); heart(1036,0.35); heart(1048,0.45); K(1063,1.1); K(1074,1.25)
flip(1094,0.5); W(1091,0.25)
m.out=np.tanh(m.out*1.5)
m.save('/tmp/claude-0/s/756142612128/scratchpad/kn/sfx.wav')
