# Toene "In This World, You Fall UP!": ElevenLabs-Geraeusche (raw/) + eigene Synthese. Zeiten = Bilder in UP.tsx
import sys,os,subprocess
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from sfxlib import *
T=1374; m=Mix(T)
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
def hit(k,f,g=.5,a=0,b=None):  # lauteste Stelle des Geraeuschs genau auf Bild f
    x=ld(k,a,b,g); e=np.convolve(np.abs(x),np.ones(480)/480,'same'); i=int(np.argmax(e))-int(f*1600); m.add(x[max(0,i):],max(0,-i/1600))
def heavy(f,g=.4,pan=0):  # Eisenstiefel
    x=tt(.3); m.add(lp(ns(.3),380)*np.exp(-x/.04)*g*1.6+np.sin(2*np.pi*70*x)*np.exp(-x/.06)*g+(np.sin(2*np.pi*611*x)+.6*np.sin(2*np.pi*947*x))*np.exp(-x/.05)*g*.1,f,1,pan)
def rubber(f,g=.3):  # Ballon plumpst auf
    x=tt(.35); m.add(np.sin(2*np.pi*np.cumsum(150*np.exp(-x/.08)+70)/SR)*np.exp(-x/.09)*g+bp(ns(.35),900,2400)*np.exp(-x/.02)*g*.15,f)
def glide(f,d,q0,q1,g=.05): x=tt(d); m.add(np.sin(2*np.pi*np.cumsum(q0*(q1/q0)**(x/d))/SR)*np.sin(np.pi*x/d)*g,f)
def pad(a,b,L,g=.03): seg(a,b,lambda x,d:sum(np.sin(2*np.pi*q*x+i)*(1+.3*np.sin(2*np.pi*.23*x+i)) for i,q in enumerate(L))*np.clip(np.minimum(x/.8,(d-x)/.8),0,1)*g)
loop('wind',0,74,.2); loop('night',74,320,.2); loop('wind',312,456,.2); loop('wind',491,652,.2); loop('wind',652,968,.6); loop('wind',1216,1374,.2)
# 1 Dach
drone(0,74,46,.06); hit('snip',9,1.6); swish(10,.08,.3); rubber(14,.5); swish(36,.07,.9); bell(38,[196,185],.05,.8)
# 2 Welt
glide(118,.5,330,880,.07); rubber(123,.45); hit('chain',166,.7); hit('boots',193,.5); [heavy(f,.4,.1*(-1)**i) for i,f in enumerate((192,207,222))]
glide(236,.4,440,700,.03); hit('bark',297,.55)
# 3 Beruf
[heavy(f,.26,.1*(-1)**i) for i,f in enumerate(np.arange(319,364,6.83))]; hit('whoosh',376,.5); swish(384,.14,.5); boom(399,.5,62); hit('clip',399,.5); bell(401,[523,784],.045,.5)
drone(412,491,49,.05); [m.add(bp(ns(.02),2500,6000)*np.exp(-tt(.02)/.004)*.1,f) for f in (416,424,432,440,448)]; bell(458,[262,311,392],.05,1.4)
# 4 Seile
drone(491,560,41,.08); hit('chain',497,.18); swish(520,.05,1.0); boom(527,.35,44)
for f in (573,585,603): hit('snip',f,2.2); rubber(f+7,.4); swish(f+1,.08,.4)
swish(594,.12,.25)
# 5 Stiefel
hit('clip',617,2.0); bell(617,[1175],.03,.3); hit('whoosh',630,.6); [heavy(f,.2) for f in (628,638)]; boom(652,.6,58); hit('whoosh',662,.7); swish(652,.18,1.4)
for f,q in ((659,392),(671,494),(683,587)): boom(f,.3,70); bell(f,[q,q*1.5],.05,.4)
boom(704,.75,50); bell(705,[523,659,784],.05,.6); drone(712,776,52,.04); hit('clip',756,1.8); bell(757,[880,1175],.04,.6)
hit('winch',786,.8); boom(777,.6,54); swish(777,.16,.8); boom(798,.7,42); [heart(f,.42) for f in (806,820,834)]; drone(797,851,38,.13); hit('chain',815,.3)
hit('snip',851,3.2); boom(852,.3,70); swish(853,.1,.9); [heart(f,.3) for f in (872,894)]; boom(908,.8,40); drone(905,966,43,.12); hit('whoosh',938,.5); hit('whoosh',528,.6); boom(533,.25,70); hit('whoosh',752,.6); [swish(x,.07,.5) for x in (764,767,770)]; hit('clip',771,.5); swish(925,.2,1.6)
for i,f in enumerate((934,940,947)): bell(f,[587*1.06**i],.08,.25); boom(f,.3,64)
boom(955,.8,40); bell(955,[294,277],.08,1.0)
# 7 Wolken: erst Stille, dann warm
pad(1004,1216,[196,247,294,392],.02); m.add(ld('chime',0,None,.55),1000); swish(998,.05,1.2)
[bell(f,L,.035,1.0) for f,L in ((1070,[494]),(1080,[587]),(1092,[659]),(1100,[784]))]; swish(1110,.05,.3); bell(1137,[392,494,587],.045,1.4)
hit('clip',1172,.25); swish(1184,.05,.8); bell(1186,[587,784],.045,1.3)
# 8 Dach
glide(1218,.8,520,300,.03); drone(1262,1374,46,.05); m.add(bp(ns(.06),3000,7000)*np.exp(-tt(.06)/.02)*.12,1300); [heart(f,.3) for f in (1304,1328,1352)]
m.out=np.tanh(m.out*1.3); m.save('/tmp/claude-0/s/756142612128/scratchpad/up/sfx.wav')
