import sys,re; sys.path.insert(0,'.')
from sfxlib import *
m=Mix(2880)
src=open('/home/user/OpenMontage/remotion-composer/projects/phone/LY.tsx').read()
cuts=[int(x) for x in re.findall(r'\["[A-Z_0-9]+", (\d+)\]',src[src.index('const SH:'):src.index('const CUTS')]) if int(x)>0]
whips=[394,1203,1769,2423,2616]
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
for f in range(14): pop(m,85+f*3+4,0.05)
boing(m,135,0.3); cheer(m,137,1.0,0.08)
for h in range(6): pop(m,340+h*5,0.08)
for v,c in [(409,1),(453,1),(492,2),(528,3),(583,3),(638,3)]:
    for q in range(c): ding(m,v-2+q*3,0.08,q=1175+120*q)
wah(m,661,0.05); cricket(700,1.2,0.035); ding(m,740,0.1,q=1568)
boing(m,812,0.15); rumble(836,1.0,0.12); boom(867,0.3); cheer(m,868,1.4,0.16); harp(m,868,0.06)
for l in [942,954,965,979]: ding(m,l,0.1,q=1568)
wah(m,1050,0.04); cheer(m,1168,1.1,0.14); harp(m,1168,0.05); boing(m,1174,0.12)
pop(m,1208,0.1); pop(m,1243,0.12); boing(m,1347,0.22); pop(m,1369,0.12)
whoosh(1455,0.2,0.3); boom(1463); thud(m,1463,0.5); boom(1476); thud(m,1476,0.5); cheer(m,1482,0.7,0.07)
pop(m,1572,0.14); pop(m,1648,0.14); whoosh(1722,0.1,0.25)
for k in range(5): thud(m,1728+k*4,0.1)
whoosh(1734,0.16,0.4); pop(m,1750,0.16)
for k in range(4): thud(m,1771+k*9,0.07)
pop(m,1798,0.1); pop(m,1822,0.1)
splash(1925,0.45,1.2); boom(1925,0.35); cheer(m,1928,0.7,0.09); splash(1950,0.32); boing(m,1952,0.1); splash(1984,0.16,0.5); quack(1988); quack(2038,0.12); sparkle(2036,0.04)
pop(m,2094,0.1); wah(m,2146,0.05); rumble(2170,1.4,0.1)
ding(m,2240,0.1,q=1320); boing(m,2244,0.3); splash(2246,0.2); ding(m,2296,0.1,q=1320); boing(m,2300,0.25); creak(2302,1.1,0.09); splash(2306,0.35,1.1); bubbles(2308,1.6)
bubbles(2330,1.0,0.03); quack(2406,0.13); bubbles(2370,1.4,0.03)
whoosh(2431,0.2,0.3); boom(2440); thud(m,2440,0.5); harp(m,2474,0.04); pop(m,2520,0.08)
cricket(2544,2.4,0.03); bubbles(2580,0.8,0.025); ding(m,2650,0.07,q=1175); wah(m,2700,0.04); harp(m,2765,0.045); quack(2826,0.07)
m.save('sfx.wav')
