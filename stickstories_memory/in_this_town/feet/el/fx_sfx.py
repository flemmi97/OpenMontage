# Toene "Your phone shows how close your monster is" (alles selbst erzeugt). Szenen siehe SH in FT.tsx
import sys,os,subprocess
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+"/../sfx")
from sfxlib import *
T=1295; m=Mix(T)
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
# Echte Geraeusche (ElevenLabs) + eigene Tiefen/UI-Toene. f = alte Bildzeit, X() rechnet in die neue um
def X(f): return f if f<170 else f+11 if f<229 else f+19 if f<908 else f+29 if f<988 else f+55
RAW={}
def smp(n):
    if n not in RAW:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{H}/raw/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float); RAW[n]=x/np.abs(x).max()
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
# Platz
for a,b_ in ((0,375),(X(1073),X(1130)),(X(1200),1295)): loop('town_a',a,b_,0.10)
S('alert_a',0,0.35); heart(14,0.16); heart(44,0.18); heart(74,0.2)
S('whoosh_a',98,0.25,lo=150); ding(m,X(131),0.08); S('whoosh_a',178,0.25,lo=150); ding(m,X(203),0.08); S('whoosh_a',X(224),0.25,lo=150)
for f in (252,): S('scan_a',X(f)-4,0.26)
S('alert_a',X(278),0.45,0,0.35); boom(X(280),0.35); heart(X(290),0.3)
S('whoosh_a',X(300),0.35,lo=150)
# Schritte: einzelne Tritte aus der Aufnahme, genau auf die Bilder gesetzt
x=smp('run_a'); e=np.array([np.abs(x[i:i+480]).max() for i in range(0,len(x),480)]); on=[]
for i,v in enumerate(e):
    if v>0.25 and (not on or i-on[-1]>12): on.append(i)
print('Tritte',len(on)); 
for i,f in enumerate(np.arange(304,356,5.07)): S('run_a',X(f),0.85,max(0,on[i%len(on)]*480/SR-0.01),0.16,2.0,pan=0.2*(-1)**i); thud(m,X(f),0.12)
S('alert_a',X(333),0.35,0,0.3); S('whoosh_a',X(353),0.35,lo=150)
loop('bus_a',X(354),X(414),0.5); seg(X(354),X(414),lambda x,d: lp(ss.sawtooth(2*np.pi*58*x),260)*0.05); ding(m,X(358),0.07); S('alert_a',X(389),0.35,0,0.3)
steps((X(414),X(418)),0.2); S('door_b',X(424)-1,1.0,drive=2.2); boom(X(424),0.4); click(X(431),0.35); click(X(437),0.35); rattle(X(425),5,0.03)
sweep(X(455),500,260,0.5,0.03); S('scan_a',X(484),0.3); S('alert_a',X(486),0.5,0,0.3); boom(X(495),0.25); heart(X(506),0.35)
# Bad: Spannung (Tiefen angezerrt, damit man sie am Handy hoert), Tropfen
for a in (484,640,680,836): S('tension_a',X(a),0.30,0.4,min(5.4,(X({484:640,640:680,680:836,836:869}[a])-X(a))/30),5.0,0.3,0.3,lo=70)
drone(X(484),X(640),52,0.03); drone(X(680),X(869),49,0.07)
for f,g in ((521,1.0),(548,0.9),(566,0.7),(590,0.5),(622,0.6),(700,0.6),(822,0.7),(850,0.7)): S('drip_a',X(f),0.5*g,0,1.0)
S('curtain_a',X(533),0.75); rattle(X(534),10,0.06)
S('whoosh_a',X(586),0.35,lo=150); S('whoosh_a',X(609),0.35,lo=150); S('whoosh_a',X(638),0.3,lo=150)
S('alert_a',X(645),0.55); boom(X(647),0.55); heart(X(655),0.4); heart(X(668),0.45)
for f in (661,664,667): click(X(f),0.12)
for i,f in enumerate(range(690,866,14)): heart(X(f),0.22+0.012*i)
for f in (752,757,762,767,772): click(X(f),0.08)
S('whoosh_a',X(786),0.3,lo=150); S('sting_a',X(869),0.85); boom(X(869),0.6); S('paws_b',X(874),0.6)
for f in (924,935,946,957,968,979,990,1001): S('whoosh_a',f+29,0.22,lo=300,pan=0.3*(-1)**f)
steps((X(918),X(935),X(952)),0.10)
seg(X(990),X(1068),lambda x,d: bp(ns(d),300,1600)*np.sin(np.pi*x/d)*0.04)
for f in (1016,1021,1026,1032): S('alert_a',X(f),0.10,0,0.08)
steps([X(f) for f in (1027,1035,1043,1051,1059)],0.16)
for f in (1030,1042,1054): S('whoosh_a',X(f),0.14,lo=300)
for f in (1070,1080,1095,1110): S('whoosh_a',X(f),0.4,lo=150)
drone(X(1126),X(1200),43,0.12)
for i in range(4): f=X(1140+16*i); S('stomp_a',f,0.7,drive=5.0); boom(f,0.6+0.08*i); thud(m,f,0.5); rattle(f+1,4,0.02)
S('gasp_a',X(1141),0.40); S('roar_b',X(1148),0.55,0,1.35,drive=2.0,fo=0.5)
for f in (1186,1211): S('scan_a',X(f),0.28)
m.out=np.tanh(m.out*1.5)
m.save('/tmp/claude-0/s/756142612128/scratchpad/ft/el/sfx.wav')
