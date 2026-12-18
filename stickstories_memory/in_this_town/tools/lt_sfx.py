import sys; sys.path.insert(0,'.')
from sfxlib import *
m=Mix(366)
def whoosh(f0,g=0.18,d=0.35):
    x=tt(d); n=rng.normal(0,1,len(x)); env=np.sin(np.pi*x/d)**2
    m.add(bp(n,300,3000)*env*g,f0-4)
def boom(f0,g=0.6):
    x=tt(0.9); m.add((np.sin(2*np.pi*(55+40*np.exp(-x/0.08))*x)*np.exp(-x/0.3)+lp(rng.normal(0,1,len(x)),900)*np.exp(-x/0.12)*0.6)*g,f0)
def buzz(f0,d=0.5,g=0.08):
    x=tt(d); s=lp(ss.sawtooth(2*np.pi*120*x),2500)*(0.5+0.5*(np.sin(2*np.pi*23*x)>0))*np.exp(-x/0.4)
    m.add(s*g,f0)
def sparkle(f0,g=0.07):
    for k in range(8): ding(m,f0+k*1.5,g,q=1800+k*260)
for c in [21,63,103,131,156,220,293,330]: whoosh(c)
whoosh(43,0.25,0.3)          # Haus fällt
boom(48); thud(m,48,0.5); cheer(m,52,1.6,0.12)
for k,f in enumerate(range(66,100,4)): pop(m,f,0.12)
for i,g in enumerate([106,113,120]): boing(m,g,0.28); thud(m,g,0.25)
harp(m,140,0.05)
buzz(252,0.5); buzz(335,0.4,0.07); sparkle(336)
pop(m,265,0.15)
m.save('sfx.wav')
