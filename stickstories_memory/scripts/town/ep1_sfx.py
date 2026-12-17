import sys; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from sfxlib import *
T=3050; m=Mix(T,seed=91)
def noise(d): return m.rng.normal(0,1,int(SR*d))
def step(f0,g=0.12,pan=0,lo=150,hi=1800): x=tt(0.07); m.add(bp(noise(0.07),lo,hi)*np.exp(-x/0.018)*g,f0,1,pan)
def whoosh(f0,d=0.35,g=0.25,a=400,b=4000,pan=0): x=tt(d); m.add(bp(noise(d),a,b)*np.sin(np.pi*x/d)**2*g,f0,1,pan)
def chirp(f0,g=0.03,pan=0):
    x=tt(0.09); fq=3800+1500*np.sin(np.pi*x/0.09); m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*np.sin(np.pi*x/0.09)*g,f0,1,pan)
def beep(f0,g=0.12,q=1046): x=tt(0.12); m.add(np.sign(np.sin(2*np.pi*q*x))*0.5*np.exp(-x/0.06)*g,f0)
def plugin(f0,g=0.25): x=tt(0.05); m.add(bp(noise(0.05),1500,7000)*np.exp(-x/0.006)*g,f0); 
def chargeup(f0,g=0.07):
    for k,q in enumerate([660,880,1320]): x=tt(0.14); m.add(np.sin(2*np.pi*q*x)*np.exp(-x/0.07)*g,f0+k*3)
def deadsnd(f0,g=0.18): x=tt(0.5); fq=300*np.exp(-x*3); m.add(np.sign(np.sin(2*np.cumsum(fq)*np.pi/SR))*0.4*np.exp(-x/0.25)*g,f0)
def buzz(f0,g=0.2): x=tt(0.35); m.add(np.sign(np.sin(2*np.pi*110*x))*0.4*np.exp(-x/0.2)*g,f0)
def cashreg(f0,g=0.12): ding(m,f0,g,q=2093); ding(m,f0+4,g*0.8,q=2637)
def sting(f0,g=0.3):
    x=tt(1.8); s=sum(np.sin(2*np.pi*q*x)*a for q,a in ((146.8,0.5),(174.6,0.4),(207.7,0.35),(293.7,0.25))); m.add(s*np.minimum(1,x/0.01)*np.exp(-x/0.7)*g,f0)
def lowhit(f0,g=0.5):
    x=tt(1.0); m.add(np.sin(2*np.pi*55*x)*np.exp(-x/0.35)*g,f0); m.add(lp(noise(1.0),300)*np.exp(-x/0.2)*g*0.5,f0)
def drone(f0,d,g=0.06,q=55):
    x=tt(d); s=(np.sin(2*np.pi*q*x)+0.5*np.sin(2*np.pi*q*1.5*x)+0.3*np.sin(2*np.pi*q*2.01*x))*np.minimum(1,x/1.0)*np.minimum(1,(d-x)/0.5); m.add(s*g,f0)
fr=lambda f: f/30
# ambience bed by location
t=m.t; out=lp(m.rng.normal(0,1,(m.N,2)),500)
env=np.zeros(m.N)
def seg(a,b,v): env[(t>=a/30)&(t<b/30)]=v
seg(0,247,0.02); seg(247,338,0.006); seg(338,677,0.02); seg(677,966,0.01); seg(966,1130,0.02); seg(1130,1252,0.008); seg(1252,1710,0.02); seg(1761,1938,0.016); seg(1938,2035,0.01); seg(2035,2227,0.016); seg(2227,2412,0.008); seg(2412,2985,0.004)
m.out+=out*env[:,None]
for k in range(40):
    f=int(m.rng.uniform(2,1700))
    if 247<f<338 or 677<f<1005 or 1130<f<1252: continue
    chirp(f,0.022,m.rng.uniform(-0.7,0.7))
# hook / run / slow / gray (same as test, shifted)
for f in range(4,104,9): step(f,0.06,m.rng.uniform(-0.6,0.6))
x=tt(0.25); m.add(np.sin(2*np.pi*(600+900*x)*x)*np.exp(-x/0.1)*0.05,46); pop(m,82,0.18)
cuts=[108,165,247,338,465,536,572,607,677,757,815,902,966,1005,1130,1176,1212,1252,1377,1450,1461,1479,1513,1643,1710,1761,1875,1938,1984,2035,2100,2156,2227,2285,2412,2497,2548,2612,2673,2833,2896]
for c in cuts: whoosh(c-5,0.3,0.12,300,3000)
for f in range(110,160,4): step(f,0.16,-0.2,200,2500)
whoosh(128,0.5,0.3,500,5000,0.3); whoosh(135,0.35,0.2,300,2500); boing(m,135,0.12); thud(m,148,0.3)
for f in range(170,247,17): step(f,0.2,0,80,700)
x=tt(0.6); m.add(lp(noise(0.6),220)*np.sin(np.pi*x/0.6)*0.18,226)
for f in (256,270,284): beep(f,0.13)
x=tt(1.6); fq=440*np.exp(-x*1.1); m.add((np.sin(2*np.cumsum(fq)*np.pi/SR)+0.3*np.sin(4*np.cumsum(fq)*np.pi/SR))*np.minimum(1,x/0.05)*np.minimum(1,(1.6-x)/0.3)*0.16,278)
# zero: crowd murmur + question
lowvoice(m,350,"hmm what",rate=0.9,g=0.25); voice(m,372,"huh",p=1.1,g=0.25); voice(m,420,"shrug",p=1.0,g=0.3)
# chargers everywhere
for f in (475,492,509): chargeup(f,0.06)
plugin(545,0.25); chargeup(548,0.08)
plugin(580,0.2); plugin(590,0.2)
for f in range(612,676,14): step(f,0.08,0.2)
x=tt(0.4); m.add(bp(noise(0.4),2000,7000)*np.sin(np.pi*x/0.4)*0.05,640)   # purse rustle
# school
x=tt(0.6); m.add(np.sin(2*np.pi*1800*x)*(0.5+0.5*np.sign(np.sin(2*np.pi*12*x)))*np.minimum(1,x/0.02)*np.exp(-x/0.4)*0.06,700)   # scanner
beep(718,0.1,1568); plugin(765,0.2); chargeup(770,0.06)
# pizza
cashreg(878,0.12); whoosh(930,0.3,0.15,500,3000); cashreg(940,0.1); voice(m,945,"yay",p=1.3,g=0.3)
# plant
x=tt(5.5); m.add(lp(noise(5.5),180)*np.minimum(1,x/0.5)*np.minimum(1,(5.5-x)/0.5)*0.12,968)   # plant hum
x=tt(5.5); m.add(np.sin(2*np.pi*100*x)*np.minimum(1,x/0.5)*np.minimum(1,(5.5-x)/0.5)*0.03,968)
voice(m,1040,"yeah",p=0.75,g=0.3)
# monday room (as test)
ding(m,1134,0.07,q=1318)
for f in (1138,1150,1162,1174): x=tt(0.03); m.add(bp(noise(0.03),2000,6000)*np.exp(-x/0.006)*0.05,f)
lowhit(1191,0.5); whoosh(1213,0.25,0.25,600,6000); sting(1232,0.32)
# walk + shops
for f in range(1256,1377,10): step(f,0.1,0.1)
for f in (1381,1453,1464,1482): lowhit(f,0.25 if f>1381 else 0.15)
buzz(1418,0.12)
# lunch, bricks
for f in range(1517,1643,22): step(f,0.2,0,60,500)
thud(m,1610,0.35); thud(m,1632,0.35)
# leo + fit
whoosh(1668,0.3,0.12); 
for f in (1731,1737,1743): x=tt(0.06); m.add(bp(noise(0.06),600,3000)*np.exp(-x/0.015)*0.3,f)
buzz(1744,0.25)
# notice / drop
drone(1790,3.6,0.05,55)
for k in range(10): beep(1885+k*5,0.05,880-k*40)
x=tt(1.8); fq=330*np.exp(-x*0.8); m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*np.minimum(1,x/0.05)*np.minimum(1,(1.8-x)/0.3)*0.1,1890)
# bus driver
x=tt(1.5); m.add(lp(noise(1.5),250)*np.minimum(1,x/0.2)*np.minimum(1,(1.5-x)/0.2)*0.15,1940)
beep(1975,0.12)
beep(2017,0.1)
# dead chargers
deadsnd(2085,0.2); deadsnd(2138,0.2)
# run to the plant
for f in range(2160,2227,6): step(f,0.14,0,150,2000)
x=tt(1.0); m.add(lp(noise(1.0),900)*np.sin(np.pi*x)*0.05,2175)    # wind
# gate + dark plant: silence-ish, creak, drone
x=tt(1.2); fq=180+60*np.sin(2*np.pi*1.5*x); m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*(0.5+0.5*np.sin(2*np.pi*9*x))*np.minimum(1,x/0.1)*np.minimum(1,(1.2-x)/0.3)*0.06,2248)
drone(2285,4.3,0.05,49)
for f in range(2300,2412,20): step(f,0.07,0,100,900)
# control room
drone(2412,19.0,0.045,41)
x=tt(0.2); m.add(np.sin(2*np.pi*60*x)*np.exp(-x/0.1)*0.2,2510)       # screen on thunk
x=tt(1.0); m.add(np.sin(2*np.pi*15600*x)*0*x,2510)
for f in range(2510,2833,12):
    if f>=2661: beep(f,0.06,700)
lowhit(2623,0.3); sting(2661,0.3)
for f in (2742,2775): x=tt(0.3); m.add(bp(noise(0.3),300,3000)*np.exp(-x/0.08)*0.12,f)   # pile rattle
ding(m,2804,0.06,q=1760)
# footsteps behind
for k,f in enumerate([2850,2866,2882,2898]): step(f,0.22+0.05*k,0.3,80,900)
# 1%
for f in (2905,2920,2935): beep(f,0.08,660)
lowhit(2941,0.6); x=tt(2.2); fq=300*np.exp(-x*1.4); m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*np.minimum(1,x/0.03)*np.exp(-x/0.9)*0.2,2941)
# end card
x=tt(0.15); m.add(bp(noise(0.15),200,2000)*np.exp(-x/0.04)*0.2,2985)
sting(2990,0.18)
m.save('/tmp/claude-0/s/886431615016/scratchpad/ep1/ep1_sfx.wav')
