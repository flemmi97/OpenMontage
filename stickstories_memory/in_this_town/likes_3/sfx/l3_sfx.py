import sys,re; sys.path.insert(0,'.')
from sfxlib import *
m=Mix(2865)
src=open('/home/user/OpenMontage/remotion-composer/projects/phone/L3.tsx').read()
cuts=[int(x) for x in re.findall(r'\["[A-Z_0-9]+", (\d+)\]',src[src.index('const SH:'):src.index('const CUTS')]) if int(x)>0]
def whoosh(f0,g=0.07,d=0.3):
    x=tt(d); m.add(bp(rng.normal(0,1,len(x)),300,3000)*np.sin(np.pi*x/d)**2*g,f0-4)
def boom(f0,g=0.6):
    x=tt(0.9); m.add((np.sin(2*np.pi*(55+40*np.exp(-x/0.08))*x)*np.exp(-x/0.3)+lp(rng.normal(0,1,len(x)),900)*np.exp(-x/0.12)*0.6)*g,f0)
def rumble(f0,d,g=0.25):
    x=tt(d); m.add(lp(rng.normal(0,1,len(x)),120)*np.sin(np.pi*x/d)*g*3,f0)
def buzz(f0,d=0.5,g=0.06):
    x=tt(d); m.add(lp(ss.sawtooth(2*np.pi*120*x),2500)*np.sin(np.pi*x/d)*g,f0)
def drone(f0,d,g=0.12):
    x=tt(d); m.add((np.sin(2*np.pi*55*x)+0.5*np.sin(2*np.pi*82.5*x))*np.sin(np.pi*x/d)*g,f0)
def knock(f0,g=0.5):
    x=tt(0.12); m.add(bp(rng.normal(0,1,len(x)),150,900)*np.exp(-x/0.02)*g,f0)
def bubbles(f0,d,g=0.06):
    for k in range(int(d*12)):
        x=tt(0.06); q=rng.uniform(600,1400); m.add(np.sin(2*np.pi*q*(1+3*x)*x)*np.exp(-x/0.02)*g,f0+k*2.5+rng.uniform(0,2))
def sparkle(f0,g=0.05):
    for k in range(6): ding(m,f0+k*1.5,g,q=1800+k*260)
for c in cuts: whoosh(c)
boom(48); thud(m,48,0.5); cheer(m,52,1.4,0.1)
for f in range(64,104,4): pop(m,f,0.1)
for g0 in [118,126,134]: boing(m,g0,0.26)
for g0 in [181,190,200]: thud(m,g0,0.45); pop(m,g0+2,0.08)
drone(212,1.6,0.1); buzz(232,0.4,0.04)
cheer(m,389,1.2,0.14); pop(m,391,0.15)
for h0 in [420,430]: ding(m,h0,0.12,q=1320)
whoosh(446,0.2,0.3); boom(455); thud(m,455,0.5)
for kk in [517,522,531,536]: knock(kk)
boing(m,CJ:=566,0.35); cheer(m,568,1.3,0.16); thud(m,584,0.5)
for j in [670,683]: boing(m,j,0.15)
wah(m,878,0.12); thud(m,906,0.35)
pop(m,1012,0.3); harp(m,1014,0.05)
sparkle(1095); bubbles(1121,0.8); ding(m,1150,0.12,q=2093); sparkle(1160,0.03)
rumble(1198,1.7,0.3)
for e0 in [1262,1276,1290]: ding(m,e0,0.12,q=1568)
for e0 in [1318,1336,1354]: boing(m,e0,0.26); thud(m,e0,0.2)
drone(1510,1.8,0.08); buzz(1830,1.3,0.05); thud(m,1876,0.3); buzz(1876,0.3,0.06)
for h0 in [1985,2000]: ding(m,h0+12,0.13,q=1320)
sparkle(2030,0.04); rumble(2043,2.0,0.35); boom(2100,0.6)
ding(m,2234,0.08,q=880)
for w0 in [2252,2270,2288]: pop(m,w0,0.12); ding(m,w0+1,0.1,q=1175)
for k in range(5): pop(m,2314+k*8,0.06)
harp(m,2388,0.045); sparkle(2700,0.05); harp(m,2772,0.04)
m.save('sfx.wav')
