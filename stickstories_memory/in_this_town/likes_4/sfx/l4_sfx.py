import sys,re; sys.path.insert(0,'.')
from sfxlib import *
m=Mix(3010)
src=open('/home/user/OpenMontage/remotion-composer/projects/phone/L4.tsx').read()
cuts=[int(x) for x in re.findall(r'\["[A-Z_0-9]+", (\d+)\]',src[src.index('const SH:'):src.index('const CUTS')]) if int(x)>0]
whips=[321,752,1196,1492,1898,2405,2671]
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
for f in range(14): pop(m,73+f*3+4,0.05)
boing(m,126,0.3); cheer(m,128,1.0,0.08)
for h in range(10): pop(m,290+h*3,0.06)
for r in [321,359,406]: ding(m,r+2,0.08,q=1175)
for h in range(6): pop(m,452+h*5,0.07)
rumble(440,1.2,0.12); cheer(m,478,1.6,0.16); harp(m,478,0.06)
for l in [537,550,561,568,584]: ding(m,l,0.09,q=1568)
wah(m,648,0.06); sparkle(712,0.05); harp(m,704,0.04)
pop(m,750,0.1); pop(m,1192,0.1); pop(m,1488,0.1); pop(m,1652,0.08); pop(m,2400,0.1)
boing(m,855,0.2); cheer(m,857,0.8,0.08)
for h in range(4): ding(m,940+h*5,0.08,q=1320)
whoosh(950,0.2,0.3); boom(958); thud(m,958,0.5); cheer(m,962,1.2,0.12)
sparkle(1010,0.04); sparkle(1044,0.04); knock(1082,0.2)
for h in range(4): ding(m,1287+h*5,0.08,q=1320)
whoosh(1288,0.2,0.3); boom(1296); thud(m,1296,0.5)
boing(m,1360,0.15)
for k in range(3): thud(m,1395+k*12,0.12)
rooster(1452,0.1); cricket(1446,0.6,0.02)
wah(m,1570,0.05); ding(m,1595,0.08,q=1320)
pop(m,1622,0.3); boing(m,1630,0.12)
for e0 in [1740,1774,1802,1833]: boing(m,e0,0.24); thud(m,e0,0.18)
harp(m,1862,0.04)
boing(m,1901,0.25); cheer(m,1903,0.9,0.1)
for k in range(10): ding(m,2045+k*3,0.05,q=1400+k*60)
rumble(2100,1.8,0.3)
for g0 in [2150,2160,2176,2196,2214]: boing(m,g0,0.2); thud(m,g0,0.25)
harp(m,2250,0.04)
for kk in [2347,2351,2357]: knock(m,kk) if False else knock(kk)
boing(m,2358,0.3); rumble(2360,0.8,0.18)
for kk in [2381,2385]: knock(kk,0.15)
pop(m,2572,0.2); cheer(m,2574,0.8,0.08)
cricket(2600,2.4,0.025); wah(m,2700,0.05)
pop(m,2819,0.25); cheer(m,2820,1.4,0.18); harp(m,2820,0.05)
cricket(2866,3.0,0.02); harp(m,2945,0.035)
m.save('sfx.wav')
