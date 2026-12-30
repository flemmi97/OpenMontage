# Toene "Never hug your mom at 1": ElevenLabs-Geraeusche (raw/) + eigene Synthese. Zeiten = Bilder in HG.tsx
import sys,os,subprocess
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from sfxlib import *
T=1556; m=Mix(T)
def ld(k,a=0,b=None,peak=0.5):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{H}/../raw/{k}_a.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float); x=x[int(a*1600):int(b*1600) if b else None]; n=min(480,len(x)//4); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n); return x/np.abs(x).max()*peak
def ns(d): return rng.normal(0,1,int(SR*d))
def seg(a,b,sig): d=(b-a)/30; x=tt(d); e=np.clip(np.minimum(x/0.12,(d-x)/0.12),0,1); m.add(sig(x,d)*e,a)
def drone(a,b,q=48,g=0.05): seg(a,b,lambda x,d:(np.sin(2*np.pi*q*x)+0.6*np.sin(2*np.pi*q*1.06*x)+0.3*np.sin(2*np.pi*q*2.99*x))*(0.3+0.7*x/d)*g)
def heart(f,g=0.3):
    for k,h in((0,1),(6,.7)): x=tt(0.22); m.add(np.sin(2*np.pi*np.cumsum(62*np.exp(-x/0.12)+34)/SR)*np.exp(-x/0.07)*g*h,f+k)
def step(f,g=0.16,pan=0): x=tt(0.14); m.add(lp(ns(0.14),480)*np.exp(-x/0.03)*g*2+np.sin(2*np.pi*88*x)*np.exp(-x/0.035)*g,f,1,pan)
def swish(f,g=0.05,d=0.3): x=tt(d); m.add(bp(ns(d),500,2600)*np.sin(np.pi*x/d)**2*g,f)
def boom(f,g=0.4,q=55): x=tt(1.1); m.add((np.sin(2*np.pi*np.cumsum(q*(1+.5*np.exp(-x/.05)))/SR)+0.4*np.sin(2*np.pi*q*1.06*x))*np.exp(-x/0.32)*g,f)
def bell(f,L,g=0.05,d=0.6):
    for i,q in enumerate(L): x=tt(1.8); m.add((np.sin(2*np.pi*q*x)+0.35*np.sin(2*np.pi*q*2.01*x)*np.exp(-x/0.2))*np.exp(-x/d)*np.clip(x/0.01,0,1)*g,f+i*2.2)
def loop(k,a,b,g):  # Raumton, weich ein- und ausgeblendet
    s=ld(k,0,None,0.5); L=len(s); fd=int(0.6*SR); n=int((b-a)*1600); o=np.zeros(n+L); w=np.ones(L); w[:fd]=np.linspace(0,1,fd); w[-fd:]=np.linspace(1,0,fd); p=0
    while p<n: o[p:p+L]+=s*w; p+=L-fd
    o=o[:n]; e=int(0.08*SR); o[:e]*=np.linspace(0,1,e); o[-e:]*=np.linspace(1,0,e); m.add(o*g,a)
loop('night',0,88,.5); loop('night',88,328,.22); loop('night',512,634,.5); loop('room',634,1060,.45); loop('night',1060,1112,.5); loop('night',1152,1556,.4)
# Einstieg: Schritte, Herz, roter Schlag auf ONE
drone(0,88,41,.07); [heart(f,.26) for f in (3,24,45,66)]; [step(f,.30,.1*(-1)**i) for i,f in enumerate((6,22,38,54,70))]; boom(61,.55,48)
# Zahlen erscheinen
for i in range(12): bell(141+(i*5)%9+i*.4,[620+70*(i%5)],.018,.25)
boom(145,.22,70); swish(140,.06,.35)
swish(172,.05); swish(214,.07); [step(f,.22,p) for f,p in ((221,-.4),(223,.4),(228,-.4),(230,.4))]; boom(220,.25,60)
swish(298,.05,.5); drone(240,326,55,.03)
# Garage: Schraubenschluessel ratscht, 1,460
for k in range(3): 
    for q in range(5): x=tt(.02); m.add(bp(ns(.02),2500,6000)*np.exp(-x/.004)*.10,336+k*19+q*2.2)
boom(390,.35,65); bell(390,[880,660],.03,.4)
drone(446,512,44,.07); [step(f,.24) for f in (456,466)]; boom(490,.55,48); heart(500,.3)
swish(513,.09,.4); [step(f,.34,.15*(-1)**i) for i,f in enumerate(np.arange(516,632,6.28))]; drone(556,634,50,.06); [heart(f,.2) for f in range(560,630,14)]
for f in (640,658,676): seg(f,f+9,lambda x,d:bp(ns(d),400,1500)*.07)
boom(636,.45,70); swish(652,.05,.5); drone(700,800,46,.05); boom(770,.45,45); bell(770,[440,415],.04,.8)
swish(803,.05,.6); m.add(ld('cloth',0,None,.10),806)
for i,(f,q) in enumerate(((852,392),(868,466),(884,440),(900,349))): bell(f,[q],.035,.7)
drone(914,985,52,.05); swish(980,.06,.6); seg(984,1012,lambda x,d:bp(ns(d),900,3000)*(x/d)*.05); boom(1001,.45,50); bell(1002,[523,622,784],.03,.8)
boom(1085,.35,48); bell(1112,[523,659,784],.035,.9); m.add(ld('cloth',0,None,.12),1114)
[step(f,.55,.1*(-1)**i) for i,f in enumerate(np.arange(1154,1194,6.28))]; [heart(f,.24) for f in (1160,1174,1188,1212,1228)]
step(1190,.25); m.add(ld('cloth',0,None,.45),1201); swish(1200,.06)
m.add(ld('chime',0,None,.8),1234); bell(1236,[523,659,784,1047],.09,1.2); boom(1236,.25,65)
drone(1346,1400,58,.03); m.add(ld('clank',0,None,.75),1412)
step(1433,.25); [step(f,.32) for f in (1426,1432,1438)]; m.add(ld('cloth',0,None,.45),1442)
for i,f in enumerate(np.linspace(1458,1483,14)): bell(f,[500+45*i],.022,.12)
m.add(ld('chime',0,None,.85),1482); bell(1484,[523,659,784,1047,1319],.095,1.4); boom(1484,.3,65)
m.out=np.tanh(m.out*1.3); m.save('/tmp/claude-0/s/756142612128/scratchpad/hg/sfx.wav')
