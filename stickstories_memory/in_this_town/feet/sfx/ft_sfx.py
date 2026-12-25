# Toene "Your phone shows how close your monster is" (alles selbst erzeugt). Szenen siehe SH in FT.tsx
from sfxlib import *
T=1240; m=Mix(T)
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
# Raum
for a,b_ in ((0,356),(1073,1130),(1200,1240)): wind(a,b_,0.3); birds(a+6,b_-8,0.012); murmur(a,b_,0.010)
wind(1126,1200,0.8)
def radar(f,g=0.06,q=1320): bell(f,q,g,0.7); bell(f+4,q*1.5,g*0.4,0.5)
def alarm(f,g=0.09,q=880):
    for k in range(3): beep(f+k*4.5,q*(1+0.12*(k%2)),0.1,g)
def swish(f,g=0.14): whoosh(f,g,0.3,900,5000)
alarm(0,0.07); heart(14,0.16); heart(44,0.18); heart(74,0.2)
swish(100,0.08); ding(m,131,0.10); harp(m,140,0.03); swish(167,0.08); ding(m,206,0.10); harp(m,210,0.03); swish(226,0.08)
for f in (236,246,256,266): radar(f,0.05)
wah(m,264,0.05); alarm(280,0.11,980); boom(280,0.4); heart(290,0.3)
swish(301,0.12); steps(np.arange(304,356,5.07),0.24); gasp(312,0.07); alarm(338,0.06)
for i in range(6): squeak(308+i*7,0.8+0.1*i,0.02,0.4*(-1)**i)
swish(353,0.12); seg(354,414,lambda x,d: (lp(ss.sawtooth(2*np.pi*58*x),240)*0.10+lp(ns(d),300)*0.05)*(1+0.2*np.sin(2*np.pi*3*x)))
for f in range(362,412,17): creak(f,150,0.35,0.03)
ding(m,358,0.07); alarm(394,0.06); squeak(383,0.7,0.03,-0.4)
steps((414,418),0.22); boom(424,0.55); thud(m,424,0.8); rattle(425,6,0.03); click(431,0.35); click(437,0.35); sweep(455,500,260,0.5,0.035)
radar(484,0.05); alarm(495,0.12,1100); boom(495,0.5); heart(506,0.35)
drone(484,640,52,0.045)
for f in range(521,578,19): bell(f,2500,0.02,0.3); 
rattle(534,12,0.10); whoosh(533,0.28,0.35,900,6500); wah(m,563,0.05)
whoosh(586,0.12,0.25); whoosh(609,0.12,0.25); wah(m,620,0.05)
whoosh(638,0.10,0.3); alarm(647,0.13,1250); boom(647,0.55); heart(655,0.4); heart(668,0.45)
for f in (661,664,667): click(f,0.12)
drone(680,869,49,0.10)
for i,f in enumerate(range(690,866,14)): heart(f,0.22+0.012*i)
for f in (752,757,762,767,772): click(f,0.08)
growl(790,1.2,0.05,46); boom(869,0.8); sting(869,104,0.16)
whoosh(873,0.10,0.35); growl(884,0.5,0.14,95); squeak(886,0.7,0.07)
boing(m,888,0.06); steps((918,935,952),0.10)
for i,f in enumerate(range(924,984,11)): whoosh(f,0.05,0.25,500,2500,0.3*(-1)**i)
growl(930,0.5,0.10,90); growl(960,0.6,0.10,82); wah(m,968,0.05)
seg(990,1068,lambda x,d: bp(ns(d),300,1600)*np.sin(np.pi*x/d)*0.06)
for f in (995,1004,1010,1016,1021,1026,1032): radar(f,0.03,900)
steps((1027,1035,1043,1051,1059),0.16)
for i,f in enumerate(range(1030,1062,12)): whoosh(f,0.05,0.25,500,2500,0.3)
swish(1070,0.12)
for f in (1080,1095,1110): whoosh(f,0.14,0.28,900,5500)
drone(1126,1200,43,0.16)
for i in range(4): f=1140+16*i; boom(f,0.6+0.1*(i<3)*i); thud(m,f,0.55); rattle(f+1,4,0.02)
growl(1146,1.0,0.22,40)
for f in (1186,1196,1206,1216,1226): radar(f,0.055)
m.out=np.tanh(m.out*1.5)
m.save('/tmp/claude-0/s/756142612128/scratchpad/ft/sfx.wav')
