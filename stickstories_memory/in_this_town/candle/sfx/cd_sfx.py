# Toene "I Blew Out Everyone's Candle": ElevenLabs-Geraeusche (raw/) + eigene Synthese. Zeiten = Bilder in CD.tsx
import sys,os,subprocess
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from sfxlib import *
T=1448; m=Mix(T)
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
def puff(f,g=.6): m.add(ld('blow',0,None,g),f)
def ign(f,g=.6): m.add(ld('ignite',0,None,g),f)
def tick(f,v,g=.05): boom(f,.28,60); bell(f,[330+30*v],g,.35)
loop('rain',0,192,.34); loop('rain',192,334,.2); loop('rain',334,726,.32); loop('rain',726,852,.16); loop('rain',852,930,.14); loop('rain',930,1062,.75); loop('rain',1062,1232,.3); loop('rain',1232,1258,.75); loop('rain',1258,1336,.42); loop('rain',1336,1448,.2); loop('night',0,1448,.16)
# Einstieg: Hand schliesst sich
drone(0,108,41,.08); [heart(f,.26) for f in (4,26,48,68,86)]; boom(78,.55,46); swish(70,.06,.4)
[step(f,.26,.08*(-1)**i) for i,f in enumerate((114,130,146,162,178))]
# die Gestalten erscheinen
bell(196,[523,659,784],.03,.9); m.add(ld('shadow',0,None,.75),268); boom(286,.6,44); drone(286,452,45,.06)
m.add(ld('shadow',0,None,.3),340); swish(404,.09,1.0); boom(434,.6,50); heart(444,.25)
swish(488,.05,.7); puff(515,.8); swish(518,.07,.4); boom(534,.5,55); bell(534,[494,392],.05,.6)
for f,v in ((549,5),(563,3),(578,1)): puff(f-1,.6); swish(f-1,.09,.25); tick(f+3,v)
bell(596,[784,988],.025,.3)
[step(f,.13) for f in (621,630,639)]; drone(620,726,47,.05); [heart(f,.2) for f in (630,650,668,684)]; swish(664,.07,.8)
drone(726,796,50,.03); bell(766,[659,831],.035,.6)
bell(806,[440],.03,.9); m.add(ld('chime',0,None,.6),862); bell(872,[392,494,587,784],.06,1.5)
# Mr. Crane im Regen / mit Schirm
[m.add(bp(ns(.03),2200,5200)*np.exp(-tt(.03)/.006)*.05,f) for f in (944,958)]
m.add(ld('umb',0,None,1.5),1001); bell(1004,[523,659,784],.05,.9); puff(1035,.85); swish(1034,.08,.4); boom(1040,.45,46); drone(1040,1062,46,.05)
[step(f,.45,.1*(-1)**i) for i,f in enumerate(np.arange(1064,1097,6.28))]; ign(1118,1.1); bell(1121,[587,784],.04,.7)
for f,v in ((1150,3),(1175,6),(1199,9)): step(f-7,.3); ign(f-2,1.1); boom(f+2,.3,66); bell(f+2,[392+44*v,494+55*v],.05,.7)
m.add(ld('chime',0,None,.5),1200)
m.add(ld('umb',0,None,1.5),1255); bell(1259,[523,659,784],.045,.9)
m.add(ld('chime',0,None,.6),1338); bell(1340,[392,494,587,784],.05,1.6)
m.out=np.tanh(m.out*1.3); m.save('/tmp/claude-0/s/756142612128/scratchpad/cd/sfx.wav')
