# Toene "Presents run away... except mine" (alles selbst erzeugt). Szenen siehe SH in RA.tsx
from sfxlib import *
T=1226; m=Mix(T)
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
# Raum
wind(0,1226,0.4)
for f in range(12,1220,96): bell(f,2093,0.008,1.2,0.5); bell(f+9,2637,0.007,1.2,-0.5)
def chomps(a,b,g=0.25):  # Maul klappt zu: Periode 2*pi/0.42 = 15 Bilder
    for k in range(int(a/14.96),int(b/14.96)+2):
        f=k*14.96+7.5
        if a<=f<b: x=tt(0.09); m.add((bp(ns(0.09),300,2200)*0.7+np.sin(2*np.pi*150*x))*np.exp(-x/0.02)*g,f)
def stomp(a,b,st=7.48,g=0.4):
    for i,f in enumerate(np.arange(a,b,st)): boom(f,g*0.35); thud(m,f,g)
def patter(a,b,g=0.05,pan=0.3):
    for i,f in enumerate(np.arange(a,b,2.6)): x=tt(0.04); m.add(bp(ns(0.04),700,2600)*np.exp(-x/0.01)*g,f,1,pan*(-1)**i)
def squeak(f,p=1,g=0.05,pan=0): sweep(f,900*p,1500*p,0.09,g,pan)
def chase(a,b,g=1): stomp(a,b,7.48,0.34*g); chomps(a,b,0.22*g); crunches(a+2,b,5.07,0.08*g)
chase(0,170); patter(0,78); growl(80,0.9,0.14); growl(118,1.0,0.16)
for f,p in ((8,1),(24,1.3),(47,1.1),(63,1.4)): squeak(f,p,0.04,0.4 if p>1.2 else -0.4)
whoosh(74,0.10,0.3); whoosh(103,0.08,0.3); whoosh(149,0.10,0.3)
patter(171,217,0.08); crunches(171,212,3.4,0.07); boing(m,200,0.12); squeak(203,1.3,0.08); cheer(m,204,0.5,0.06)
for i in range(11): pop(m,218+i*1.7,0.07)
for f in (222,230,240,248): squeak(f,1+0.1*(f%4),0.04)
ding(m,236,0.12); harp(m,254,0.03); squeak(262,1.2,0.05); squeak(280,1.4,0.05); drone(306,326,60,0.06)
boing(m,325,0.12); stomp(327,366,4.5,0.16); patter(327,366,0.05); wah(m,346,0.06)
creak(376,95,0.6,0.08); patter(372,412,0.06,0.5); click(410,0.2)
whoosh(410,0.22,0.25,400,3000); boom(418,0.55); thud(m,418,0.7); rattle(418,14,0.12); squeak(428,1.5,0.06); wah(m,450,0.07)
for f in (440,449,458): squeak(f,1.4,0.04,0.4)
chase(466,582); whoosh(463,0.12,0.3); gasp(478,0.09)
thud(m,532,0.5); creak(533,140,0.5,0.10)
for i in range(10): pop(m,534+i*1.4,0.06)
for f in (563,566,570): whoosh(f-1,0.2,0.3,300,2600); thud(m,f,0.4); crunch(f,0.22); crunch(f+3,0.16)
chase(582,590); sweep(591,380,900,0.35,0.07); thud(m,608,0.35); crunch(608,0.2); sweep(610,200,420,0.4,0.08); boom(626,0.4); thud(m,626,0.5)
chase(628,670,0.9); crunches(670,683,3,0.12); whoosh(676,0.16,0.4,900,4500); thud(m,684,0.3); sting(686,98,0.12)
for i in range(3): f=698+7+i*13.6; boom(f,0.6); thud(m,f,0.6); crunch(f,0.14)
for i in range(3): f=739+7+i*13; boom(f,0.75); thud(m,f,0.7); crunch(f,0.14)
drone(698,804,49,0.10); heart(752,0.3); heart(765,0.35); creak(782,70,0.8,0.14); growl(785,0.7,0.10)
pop(m,806,0.4); harp(m,807,0.07); bark(811,1.15,0,0.42); bark(822,1.2,0,0.40)
whoosh(842,0.12,0.5); thud(m,861,0.35); crunch(861,0.14); pant(862,930,0.035); bark(866,1.3,0.3,0.16)
harp(m,920,0.05); pant(930,970,0.04)
for f in np.arange(973,1030,14.96): thud(m,f+12,0.16)
cheer(m,973,1.2,0.07); bark(1022,1.25,0.4,0.2)
for f in np.arange(1036,1112,2.7): click(f,0.022)
for i in range(3): f=1072+7+i*14; boom(f,0.45+0.2*i); thud(m,f,0.4+0.15*i); rattle(f+1,4,0.02)
drone(1072,1176,46,0.13); growl(1094,0.7,0.16,44); creak(1126,60,0.6,0.12); growl(1140,1.0,0.2,42); heart(1160,0.35)
whoosh(1173,0.14,0.3); chase(1176,1226); patter(1190,1226); bark(1186,1.25,-0.3,0.2); pant(1192,1212,0.03)
m.out=np.tanh(m.out*1.5)
m.save('/tmp/claude-0/s/756142612128/scratchpad/ra/sfx.wav')
