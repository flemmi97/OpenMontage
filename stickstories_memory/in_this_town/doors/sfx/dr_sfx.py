import sys,re; sys.path.insert(0,'.')
from sfxlib import *
m=Mix(2796)
src=open('/home/user/OpenMontage/remotion-composer/projects/phone/DR.tsx').read()
cuts=[int(x) for x in re.findall(r'\["[A-Z_0-9]+", (\d+)\]',src[src.index('const SH:'):src.index('const CUTS')]) if int(x)>0]
whips=[175,274,364,888,1023,1169,1682,2142]
def whoosh(f0,g=0.07,d=0.3):
    x=tt(d); m.add(bp(rng.normal(0,1,len(x)),300,3000)*np.sin(np.pi*x/d)**2*g,f0-4)
def boom(f0,g=0.6):
    x=tt(0.9); m.add((np.sin(2*np.pi*(55+40*np.exp(-x/0.08))*x)*np.exp(-x/0.3)+lp(rng.normal(0,1,len(x)),900)*np.exp(-x/0.12)*0.6)*g,f0)
def rumble(f0,d,g=0.25):
    x=tt(d); m.add(lp(rng.normal(0,1,len(x)),120)*np.sin(np.pi*x/d)*g*3,f0)
def knock(f0,g=0.5):
    x=tt(0.12); m.add(bp(rng.normal(0,1,len(x)),150,900)*np.exp(-x/0.02)*g,f0)
def sparkle(f0,g=0.05):
    for k in range(6): ding(m,f0+k*1.5,g,q=1800+k*260)
def cricket(f0,d,g=0.03):
    for k in range(int(d*2)):
        x=tt(0.18); m.add(np.sin(2*np.pi*4200*x)*(0.5+0.5*np.sign(np.sin(2*np.pi*30*x)))*np.sin(np.pi*x/0.18)*g,f0+k*15)
def rooster(f0,g=0.12):
    for k,(q,d) in enumerate([(600,0.15),(800,0.15),(900,0.5),(700,0.4)]):
        x=tt(d); m.add(lp(ss.sawtooth(2*np.pi*q*(1+0.05*np.sin(2*np.pi*7*x))*x),2500)*np.sin(np.pi*x/d)*g,f0+sum(dd for _,dd in [(600,0.15),(800,0.15),(900,0.5),(700,0.4)][:k])*30)
for c in cuts: whoosh(c,0.05 if c not in whips else 0.11, 0.3)
def splash(f0,g=0.3,d=0.8):
    x=tt(d); m.add(bp(rng.normal(0,1,len(x)),500,5000)*np.exp(-x/(d*0.28))*np.minimum(1,x/0.015)*g,f0); m.add(np.sin(2*np.pi*(260*np.exp(-x/0.12)+70)*x)*np.exp(-x/0.12)*g*0.7,f0)
def quack(f0,g=0.16):
    for k in range(2):
        x=tt(0.2); q=430-110*x/0.2; m.add(bp(ss.sawtooth(2*np.pi*np.cumsum(q)/48000),500,2600)*np.sin(np.pi*x/0.2)**0.6*g,f0+k*8)
def bubbles(f0,d,g=0.07):
    for k in range(int(d*12)):
        x=tt(0.07); q=240+rng.random()*420; m.add(np.sin(2*np.pi*(q+2600*x)*x)*np.sin(np.pi*x/0.07)*g,f0+k*2.5+rng.random()*2)
def creak(f0,d=0.8,g=0.06):
    x=tt(d); m.add(bp(ss.sawtooth(2*np.pi*np.cumsum(70+30*np.sin(2*np.pi*1.4*x))/48000),250,1400)*np.sin(np.pi*x/d)*g,f0)

def portal(f0,g=0.08,d=0.7):
    x=tt(d); m.add(np.sin(2*np.pi*np.cumsum(220+700*(x/d)**2)/48000+3*np.sin(2*np.pi*9*x))*np.sin(np.pi*x/d)*g+bp(rng.normal(0,1,len(x)),800,5000)*np.sin(np.pi*x/d)**2*g*0.6,f0)
def drop(f0,g=0.12):
    x=tt(0.12); m.add(np.sin(2*np.pi*(500+2200*x)*x)*np.exp(-x/0.03)*g,f0)
def honk(f0,g=0.12):
    for k in (0,7):
        x=tt(0.16); m.add(lp(ss.sawtooth(2*np.pi*392*x)+ss.sawtooth(2*np.pi*494*x),2500)*np.sin(np.pi*x/0.16)**0.4*g,f0+k)
def bark(f0,g=0.2,p=1.0):
    for k in (0,7):
        x=tt(0.13); q=(520-2400*x)*p; m.add(bp(ss.sawtooth(2*np.pi*np.cumsum(q)/48000)+0.5*rng.normal(0,1,len(x)),350,2600)*np.sin(np.pi*x/0.13)**0.6*g,f0+k)
def moo(f0,g=0.14,d=0.9):
    x=tt(d); q=170+30*np.sin(np.pi*x/d); m.add(lp(ss.sawtooth(2*np.pi*np.cumsum(q)/48000),900)*np.sin(np.pi*x/d)**0.6*g,f0)
def noot(f0,g=0.1,p=1.0):
    for k in (0,6):
        x=tt(0.14); m.add(bp(ss.square(2*np.pi*(620*p+60*np.sin(2*np.pi*20*x))*x),400,2800)*np.sin(np.pi*x/0.14)*g,f0+k,1,rng.uniform(-.8,.8))
def heart(f0,g=0.35):
    for k in (0,6):
        x=tt(0.25); m.add(np.sin(2*np.pi*(48+30*np.exp(-x/0.03))*x)*np.exp(-x/0.08)*g,f0+k)
def steps(a,b,every=5.5,g=0.06):
    f=a
    while f<b: thud(m,f,g); f+=every
def flush(f0,g=0.16,d=1.4):
    x=tt(d); m.add(bp(rng.normal(0,1,len(x)),250,2600)*(0.6+0.4*np.sin(2*np.pi*(4+5*x)*x))*np.minimum(1,x/0.1)*np.exp(-x/0.7)*g,f0)
def growl(f0,g=0.3,d=1.0):
    x=tt(d); m.add(lp(ss.sawtooth(2*np.pi*(62+8*np.sin(2*np.pi*13*x))*x),600)*np.sin(np.pi*x/d)**0.5*g,f0)
def giggle(f0,g=0.1,p=1.0):
    for k in range(5):
        x=tt(0.09); m.add(bp(ss.sawtooth(2*np.pi*(430-25*k)*p*x),500,2600)*np.sin(np.pi*x/0.09)*g,f0+k*4)
# --- Stadt
for q in range(4): portal(1+q*8,0.05)
portal(46,0.11,1.0); creak(102,0.4,0.08); portal(106,0.07)
for k in range(9): noot(120+k*5.5,0.06+0.03*(k==0),0.9+0.07*(k%4))
for k in range(8): pop(m,118+k*3,0.06)
creak(197,0.4,0.08); portal(201,0.08); whoosh(212,0.18,0.35); boom(223,0.25); splash(226,0.12,0.9)
creak(290,0.35,0.07); portal(296,0.08); whoosh(304,0.2,0.35); pop(m,312,0.2); thud(m,318,0.12); wah(m,340,0.035)
for k in range(3): knock(367+k*6,0.3)
for a in (406,416): whoosh(a+4,0.1,0.25)
thud(m,417,0.14); thud(m,428,0.14)
x=tt(0.5); [m.add(np.sin(2*np.pi*q*x)*np.exp(-x/0.09)*0.05,438+k*1.3) for k,q in enumerate([3200,4100,2700,5200,3700,4600])]; boom(438,0.25); whoosh(444,0.14,0.4); thud(m,453,0.25); boing(m,453,0.15); cheer(m,455,0.35,0.05)
# --- Max
pop(m,480,0.12); drop(516); drop(530)
for k in range(8): drop(541+k*6,0.09)
pop(m,545,0.12); wah(m,623,0.03); heart(655); heart(677); creak(699,0.5,0.09); portal(703,0.1,0.8)
# --- Suess
harp(m,725,0.06); sparkle(727,0.03); ding(m,755,0.06,q=1568); bubbles(768,1.1,0.05); moo(812,0.12); splash(844,0.13,0.35); boing(m,846,0.12)
def door(a,b,g=1.0):
    creak(a+3,0.3,0.07*g); portal(a+6,0.09*g,0.6); steps(a+1,b-5); whoosh(b-6,0.16*g,0.3)
door(865,888)
# --- Riese
boom(889,0.4); rumble(890,0.9,0.12); giggle(904,0.13,0.55); rumble(920,0.6,0.12); whoosh(936,0.16,0.4); giggle(946,0.12,0.55); whoosh(964,0.12,0.4); boom(990,0.25); door(1000,1023)
# --- Kopfueber
x=tt(0.9); m.add(np.sin(2*np.pi*np.cumsum(900-600*x/0.9)/48000)*np.sin(np.pi*x/0.9)*0.07,1024); boing(m,1036,0.14); splash(1102,0.22,0.9); bubbles(1104,0.8,0.05)
for k in range(4): drop(1131+k*3.3,0.1)
door(1144,1169)
# --- Hunde
bark(1172,0.16); bark(1188,0.1,1.3); honk(1204,0.09); rumble(1204,1.2,0.07); steps(1243,1272,7,0.06); bark(1262,0.1,0.8); boing(m,1286,0.08); steps(1301,1321,7,0.05); whoosh(1336,0.2,0.4); bark(1326,0.08,1.4); steps(1360,1370,4,0.08); wah(m,1376,0.03); door(1389,1412)
# --- Dunkel
creak(1420,0.5,0.08); thud(m,1436,0.35); rumble(1440,2.8,0.12); heart(1458); heart(1476); heart(1500); heart(1520); x=tt(1.0); m.add(np.sin(2*np.pi*1760*x)*np.exp(-x/0.4)*0.04,1488)
heart(1540); drop(1557,0.1); drop(1569,0.12); boom(1579,0.75); growl(1580,0.3,1.0)
for a,b in ((1608,1633),(1633,1657)): steps(a,b,4.5,0.12); growl(a+2,0.2,0.7)
growl(1658,0.2,0.6); door(1657,1682,1.1); thud(m,1712,0.25)
# --- Toiletten
harp(m,1719,0.09); sparkle(1722,0.05); [ding(m,1748+k*4,0.07,q=1320+120*k) for k in range(5)]
for k in range(9): whoosh(1780+k*3.7,0.05,0.16)
for k in range(12): pop(m,1814+k*3,0.045)
steps(1855,1888,5,0.07); cheer(m,1888,0.4,0.04); thud(m,1902,0.45); boom(1902,0.3)
for k in range(14): thud(m,1904+k*3.6,0.12)
wah(m,1932,0.07); splash(1958,0.07,0.8); splash(1987,0.06,0.8); wah(m,1988,0.035)
# --- letzte Tuer
ding(m,2027,0.05,q=988); sparkle(2050,0.02); heart(2080); heart(2098); heart(2112,0.45); creak(2128,0.45,0.1); portal(2130,0.07,0.4); harp(m,2143,0.1); sparkle(2146,0.05); cheer(m,2172,1.0,0.12); boing(m,2172,0.1)
harp(m,2210,0.04); sparkle(2222,0.03); ding(m,2246,0.1,q=1568); flush(2244,0.12,1.2); harp(m,2258,0.04); bubbles(2297,1.6,0.06); splash(2298,0.06,1.2); sparkle(2331,0.03); ding(m,2377,0.05,q=1175)
# --- Zuhause?
steps(2409,2448,4.5,0.1); ding(m,2451,0.05,q=988); ding(m,2475,0.05,q=988); ding(m,2498,0.05,q=988)
x=tt(1.0); m.add(np.sin(2*np.pi*np.cumsum(300-120*x)/48000)*np.exp(-x/0.4)*0.09,2523); whoosh(2548,0.12,0.4); boom(2573,0.45); boing(m,2574,0.14); boom(2601,0.35)
for k in range(4): pop(m,2600+k*2.5,0.14)
heart(2636); heart(2652); wah(m,2645,0.04); boing(m,2677,0.08); flush(2700,0.08,0.9); giggle(2714,0.04,1.2); cheer(m,2732,1.4,0.13); harp(m,2730,0.06); ding(m,2742,0.06,q=1568)
m.save('sfx.wav')
