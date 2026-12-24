# Toene "The Wrong Gift" (alles selbst erzeugt). Szenen siehe SH in WG.tsx
from sfxlib import *
T=2400; m=Mix(T)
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
# Raumton
for a,b in ((0,24),(340,422),(446,884)): wind(a,b)
fire(24,340); fire(422,446); fire(884,1550); fire(1552,1626,0.8); wind(1690,1768,1.6)
seg(1634,1690,lambda x,d: lp(ns(d),160)*0.03); seg(1768,2388,lambda x,d: lp(ns(d),160)*0.035)
# Anfang
for k,q in enumerate((1568,1319,1047)): bell(1+k*6,q,0.05,1.6,(k-1)*0.4)
whoosh(24,0.1,0.8); breathin(30,48,0.10); breathout(50,70,0.12)
for f in range(73,96,4): thud(m,f,0.12)
sweep(73,150,90,0.8,0.05); drone(88,148,55,0.08); creak(113,120,0.6,0.22); breathout(118,140,0.2); thud(m,146,0.35)
for f in (148,162,174,188): whoosh(f-3,0.05,0.3,600,4000)
bell(162,1568,0.03); bell(176,1760,0.03); bell(190,2093,0.03); drone(196,228,49,0.08)
def snore(f): x=tt(0.7); m.add(lp(ss.sawtooth(2*np.pi*62*x),420)*np.sin(np.pi*x/0.7)*(0.6+0.4*np.sin(2*np.pi*24*x))*0.12,f)
snore(229); breathin(292,312,0.34); breathout(315,338,0.42); whoosh(315,0.12,0.8)
for i in range(10): bell(317+i*2,rng.uniform(2200,3800),0.018,0.5,rng.uniform(-.8,.2))
sweep(322,700,1100,0.18,0.05)
# Heiligabend draussen
crunches(341,421,7.85,0.10); crunches(344.5,421,7.85,0.07); bell(368,784,0.05,2.5); bell(392,784,0.04,2.5)
gasp(427,0.14); sweep(427,500,900,0.2,0.05); thud(m,430,0.12)
crunches(447,484,6.5,0.15); breathin(486,498,0.12); breathout(500,516,0.14); crunches(490,529,15.7,0.2); sweep(486,260,220,1.3,0.02)
for i,(f) in enumerate(566+np.array([3,1,4,0,2])*3.2): pop(m,f,0.3); whoosh(f,0.08,0.3,800,5000,(i-2)/3)
harp(m,540,0.035)
for i in range(8): crunch(572+i*2.2,0.05,(-1)**i*0.4)
# Mrs. Lee: Spieluhr-Schlaflied (gemeinfrei: Brahms)
mm=lambda n:440*2**((n-69)/12)
for n,p in ((64,0),(64,1),(67,2),(64,4),(64,5),(67,6)): bell(600+p*9,mm(n+12),0.06,1.3,-0.2)
for f in (600,624,648): creak(f,60,0.4,0.05)
# Mr. Peters
rattle(676,16,0.06); rattle(692,6,0.05); click(697,0.3)
for q in (700,713,727): boing(m,q,0.12); rattle(q,6,0.08); thud(m,q+8,0.6); rattle(q+8,8,0.1); gasp(q+2,0.07)
# Buergermeister
for f,q in ((746,523),(750,659),(754,784)): x=tt(0.25); m.add(lp(ss.sawtooth(2*np.pi*q*x),2400)*np.exp(-x/0.12)*0.07,f)
creak(784,140,0.35,0.25); breathin(788,804,0.42); sweep(788,200,1500,0.55,0.12); boom(804,0.6); thud(m,806,0.6)
sweep(808,900,320,0.35,0.04); thud(m,819,0.5); thud(m,826,0.22); breathout(830,838,0.08); pop(m,832,0.14)
for f in (846,853,858,866,872,878): y=tt(0.04); m.add(bp(ns(0.04),900,4500)*np.exp(-y/0.009)*0.2,f,1,rng.uniform(-.6,.6))
sweep(841,300,180,0.4,0.04)
# Max
bell(887,1319,0.04); sweep(908,700,1100,0.15,0.04)
for f in (932,942,953,964,975): thud(m,f,0.16)
for f in (993,1000): knock(f,210)
for f in (1044,1051): knock(f,250)
for f in (1098,1106): knock(f,170)
drone(1112,1136,49,0.12)
for f in (1136,1145): knock(f,95,1.0); boom(f,0.35); creak(f,160,0.2,0.1)
gasp(1138,0.16); boing(m,1139,0.1)
for i in range(6): bell(1138+i*2,rng.uniform(2200,3800),0.02,0.5,-0.5)
breathin(1150,1168,0.12); breathout(1170,1194,0.14); drone(1160,1204,52,0.07)
# Tragen
def heart(f,g): 
    for k in (0,5): x=tt(0.2); m.add(np.sin(2*np.pi*np.cumsum(75*np.exp(-x/0.08)+38)/SR)*np.exp(-x/0.06)*g,f+k)
sweep(1212,180,260,0.4,0.05); thud(m,1222,0.15)
P=np.pi
for a,b,r in ((1224,1276,0.17),(1276,1320,0.16),(1320,1360,0.13)):
    for k in range(200):
        f=k*P/r
        if a<=f<b: thud(m,f,0.14 if b<1320 else 0.22); creak(f+1,95+15*(k%3),0.45,0.05 if b<1320 else 0.17)
for i,f in enumerate((1280,1303,1325,1343,1360,1374,1386)): heart(f,0.16+0.04*i)
breathin(1326,1340,0.1); breathout(1343,1358,0.12); drone(1320,1392,55,0.10); gasp(1364,0.09)
# Hund
for f in np.arange(1394,1450,7): thud(m,f,0.07)
def pant(a,b,g=0.05):
    for i,f in enumerate(np.arange(a,b,5)): x=tt(0.13); m.add(bp(ns(0.13),900,3500)*np.sin(np.pi*x/0.13)*g*(1 if i%2 else 0.6),f)
pant(1396,1450); bark(1437,1.25); gasp(1453,0.08); pant(1478,1492,0.07); sweep(1486,700,1000,0.2,0.04); boing(m,1508,0.07); pant(1512,1524,0.06); bark(1516,1.3,0,0.3); drone(1492,1548,58,0.12); heart(1494,0.35); heart(1518,0.4)
whoosh(1538,0.3,0.45); bark(1540,1.1,0.3)
x=tt(0.85); m.add(bp(ns(0.85),900,7500)*(0.55+0.45*np.sign(np.sin(2*np.pi*38*x)))*np.minimum(1,x/0.02)*np.exp(-x/0.32)*0.62,1550)
x=tt(0.3); m.add(bp(ns(0.3),1500,9000)*np.exp(-x/0.09)*0.5,1549.5); boom(1557,0.65); thud(m,1557,0.7); thud(m,1564,0.25)
for i in range(16): y=tt(0.04); m.add(bp(ns(0.04),2500,8000)*np.exp(-y/0.01)*0.05,1570+i*1.7,1,rng.uniform(-.7,.7))
thud(m,1562,0.2); thud(m,1576,0.3); pant(1590,1614,0.05); drone(1590,1624,50,0.08)
# Lichter aus
for f in (1612,1616,1620): seg(f,f+4,lambda x,d: bp(ss.sawtooth(2*np.pi*120*x),900,5000)*0.14)
powerdown(1624); boom(1624,0.35); sweep(1630,300,90,0.4,0.05); whoosh(1629,0.12,0.4,200,1200); powerdown(1668,0.8,0.16); boom(1670,0.35)
for i in range(12): click(1693+i*1.25,0.22)
sweep(1693,260,70,0.8,0.08)
for i in range(6): click(1722+i*2.6,0.12)
powerdown(1720,1.1,0.2); boom(1722,0.6); bell(1738,196,0.10,3.5); gasp(1764,0.08)
for f in (1770,1777): click(f,0.08)
click(1788,0.5); sweep(1788,1800,2400,0.08,0.03)
for f in (1828,1838): creak(f,110,0.5,0.1); 
heart(1830,0.35); heart(1852,0.4); heart(1874,0.45); heart(1894,0.5); drone(1826,1922,49,0.16); breathin(1884,1902,0.08); gasp(1903,0.1)
sweep(1926,500,250,0.5,0.07); boing(m,1927,0.09)
pant(1984,2028,0.045); bark(1990,1.3,-0.5,0.2); pant(2030,2096,0.04)
for f in (2034,2046,2058,2070,2082): whoosh(f,0.05,0.2,900,4000,0.3)
bell(2110,1760,0.035,1.6); drone(2112,2164,49,0.10); whoosh(2104,0.06,0.6)
for i in range(3): y=tt(0.06); m.add(bp(ns(0.06),2000,8000)*np.exp(-y/0.02)*0.1,2164+i*2)
drone(2176,2240,46,0.14)
for i,f in enumerate((2198,2206,2211,2218,2223)): x=tt(0.3); m.add(np.sin(2*np.pi*(98-4*i)*x)*np.exp(-x/0.1)*0.3,f)
boom(2224,0.5)
# Schluss: der Baum
breathin(2256,2272,0.34); breathout(2272,2290,0.42)
for i in range(12): bell(2257+i*2.6,rng.uniform(2000,3600),0.022,0.6,-0.6)
growl(2280,1.3,0.32,58); creak(2297,55,0.9,0.22); boom(2300,0.55); drone(2300,2386,41,0.30)
for i,q in enumerate((622,659)): x=tt(2.2); m.add(np.sin(2*np.pi*q*x*(1+0.003*np.sin(2*np.pi*5*x)))*np.minimum(1,x/0.05)*np.exp(-x/0.9)*0.05,2300)
heart(2312,0.5); heart(2330,0.55); heart(2347,0.6); breathin(2326,2350,0.42); breathout(2351,2378,0.48)
for f in (2366,2368,2370): click(f,0.2)
powerdown(2371,0.5,0.1); boom(2387,0.9); thud(m,2387,0.7)
m.out=np.tanh(m.out*1.5)
m.save('/tmp/claude-0/s/756142612128/scratchpad/wg/sfx.wav')
