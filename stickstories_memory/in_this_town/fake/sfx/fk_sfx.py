# Toene "One of us is fake" (alles selbst erzeugt). Szenen siehe SH in FK.tsx
from sfxlib import *
T=2980; m=Mix(T)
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
birds(4,250); wind(0,253,0.6); crickets(256,2684); wind(256,2684,0.5); birds(2690,2980,0.022); wind(2684,2980,0.8)
# Anfang
harp(m,0,0.05); cheer(m,2,0.8,0.08); whoosh(26,0.08,0.4); drone(50,76,55,0.07); sting(56,98,0.10)
for i,f in enumerate((84,87,90,93,106,109)): whoosh(f,0.04,0.2,700,3500,(-1)**i*0.4)
pop(m,132,0.12); pop(m,147,0.12)
for f in range(166,192,6): sweep(f,300+20*(f%5),420,0.09,0.03,(-1)**(f//6)*0.4)
for f in (205,220,235,248): crunch(f,0.10)
powerdown(252,0.7,0.09)
for i in range(8): whoosh(259+i*2.2,0.05,0.2,700,3500,(i-4)/5)
murmur(256,300,0.05); drone(300,340,52,0.10)
# Nacht 1-3
for f in (412,798,1100): bell(f+1,392,0.07,3); bell(f+9,311,0.05,3)
murmur(414,456,0.03); harp(m,462,0.03)
for f in (496,520,545): thud(m,f,0.4); bell(f,1568 if f<545 else 1976,0.05,0.8)
sting(563,98,0.12); drone(565,600,52,0.07)
for a in (603,2437):
    for k in range(3): thud(m,a+(0,14,27)[k] if a==603 else (2437,2454,2471)[k],0.5); beep(a+(0,14,27)[k] if a==603 else (2437,2454,2471)[k],700+k*0,0.12,0.05)
drone(600,646,52,0.10); drone(2434,2490,46,0.16)
for f,o in ((341,17),(648,16),(988,14),(1261,14),(2491,29)):
    launch(f); base={341:368,648:678,988:1021,1261:1286,2491:2520}[f]; whoosh(base,0.12,0.6,400,2500); chute(base+o); flap(base+o+4,base+o+22)
    cheer(m,f+8,0.8,0.10)
for a,b in ((752,768),(1066,1080),(1343,1362)): rat(a,b)
for f in (740,1064): creak(f,70,0.6,0.08)
wah(m,769,0.05)
# Mr. Peters
for f in (846,853,861): click(f,0.08)
beep(871); beep(877,1950,0.18,0.10); gasp(880,0.12); drone(884,918,50,0.08)
thud(m,919,0.4); rattle(919,5,0.05); beep(935,2100,0.1,0.05); beep(941,2100,0.1,0.05); beep(947,2100,0.1,0.05)
thud(m,960,0.1); murmur(966,986,0.04)
# Buergermeister
for f,q in ((1131,523),(1135,659),(1139,784)): x=tt(0.25); m.add(lp(ss.sawtooth(2*np.pi*q*x),2400)*np.exp(-x/0.12)*0.06,f)
whoosh(1147,0.1,0.35,600,3500); pop(m,1158,0.2); cheer(m,1186,0.9,0.05); boing(m,1192,0.08); drone(1222,1260,52,0.08)
for f in (1322,1342,1359): thud(m,f,0.55); sting(f,82,0.10)
# Alle schauen
whoosh(1396,0.06,1.2,200,900); drone(1404,1500,49,0.11)
for i in range(10): sweep(1445+i*3.2,240,330,0.12,0.02,(-1)**i*0.4)
sting(1480,82,0.14); heart(1450,0.35); heart(1474,0.4); heart(1494,0.45)
sweep(1504,500,900,0.2,0.05); thud(m,1512,0.15)
for f in (1621,1628): sweep(f,420,1150,0.11,0.13); thud(m,f+7,0.35)
sweep(1642,300,200,0.35,0.04)
crickets(1677,1728,0.03); whoosh(1690,0.05,1.0,200,900)
thud(m,1731,0.2); whoosh(1763,0.08,0.3); steps((1801,1808,1815),0.2); drone(1800,1844,49,0.12); heart(1822,0.4); heart(1838,0.5)
gasp(1845,0.4); gasp(1846.5,0.3); gasp(1844,0.3); thud(m,1855,0.5); boom(1846,0.3); drone(1856,1992,46,0.08)
heart(1890,0.3); heart(1960,0.35); boing(m,2019,0.08)
for f in (2060,2076,2088,2100,2108,2112,2116,2120,2124,2128): thud(m,f+5,0.14); whoosh(f,0.05,0.4,400,2500,rng.uniform(-.5,.5))
drone(2048,2152,49,0.14)
for i,f in enumerate((2151,2186,2224)): zipp(f,0.35,0.28); thud(m,f,0.5); sting(f,87-4*i,0.13)
zipp(2264,0.6,0.42); boom(2264,0.7); sting(2264,65,0.22)
drone(2320,2434,44,0.10); heart(2336,0.35); heart(2362,0.35); heart(2388,0.4); whoosh(2366,0.05,1.8,200,900)
pant(2440,2486,0.04); bark(2494,1.2,0.3,0.25); bark(2530,1.2,0.4,0.18)
# Null
rat(2632,2640); click(2642,0.5); thud(m,2646,0.5); ding(m,2647,0.14,1568); cheer(m,2648,1.1,0.22); harp(m,2648,0.05)
for i in range(6): thud(m,2654+i*4.5,0.12)
# Wiese
pant(2700,2745,0.03); pant(2750,2812,0.04); bark(2800,1.25,0.3,0.22)
for f in (2820,2825,2830,2835): thud(m,f,0.08)
click(2841,0.15); zipp(2842,1.0,0.55); thud(m,2873,0.35); gasp(2850,0.1); boing(m,2876,0.10)
whoosh(2898,0.08,0.3); wah(m,2938,0.09)
m.out=np.tanh(m.out*1.5)
m.save('/tmp/claude-0/s/756142612128/scratchpad/fk/sfx.wav')
