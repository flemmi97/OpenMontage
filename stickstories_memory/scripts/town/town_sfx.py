import sys; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from sfxlib import *
T=450; m=Mix(T,seed=77)
def noise(d): return m.rng.normal(0,1,int(SR*d))
def step(f0,g=0.12,pan=0,lo=150,hi=1800): x=tt(0.07); m.add(bp(noise(0.07),lo,hi)*np.exp(-x/0.018)*g,f0,1,pan)
def whoosh(f0,d=0.35,g=0.25,a=400,b=4000,pan=0): x=tt(d); m.add(bp(noise(d),a,b)*np.sin(np.pi*x/d)**2*g,f0,1,pan)
def chirp(f0,g=0.03,pan=0):
    x=tt(0.09); fq=3800+1500*np.sin(np.pi*x/0.09); m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*np.sin(np.pi*x/0.09)*g,f0,1,pan)
def beep(f0,g=0.12): x=tt(0.12); m.add(np.sign(np.sin(2*np.pi*1046*x))*0.5*np.exp(-x/0.06)*g,f0)
# outdoor ambience (fades out in the gray shot), then room tone
amb=lp(m.rng.normal(0,1,(m.N,2)),500)*0.02
env=np.ones(m.N); t=m.t
env*= 1-np.clip((t-9.0)/1.0,0,1)*0.85; env[t>=318/30]=0.35
m.out+=amb*env[:,None]
for k in range(14): f=int(m.rng.uniform(0,300)); 
for k in range(16):
    f=int(m.rng.uniform(2,260)); chirp(f,0.025,m.rng.uniform(-0.7,0.7)); chirp(f+4,0.02,m.rng.uniform(-0.7,0.7))
for k in range(5): f=int(m.rng.uniform(320,355)); chirp(f,0.015,0.5)
# hook: people walking
for f in range(4,84,9): step(f,0.06,m.rng.uniform(-0.6,0.6))
x=tt(0.25); m.add(np.sin(2*np.pi*(600+900*x)*x)*np.exp(-x/0.1)*0.05,38)   # arm up
pop(m,62,0.18)                                                             # battery pops bigger
# cuts
for c in (86,160,232,318,360,392): whoosh(c-5,0.3,0.14,300,3000)
# sprint
for f in range(88,126,4): step(f,0.16,-0.2,200,2500)
whoosh(110,0.5,0.3,500,5000,0.3)
whoosh(127,0.35,0.2,300,2500); boing(m,127,0.12)
thud(m,140,0.3)
for f in range(142,160,4): step(f,0.16,0.2,200,2500)
# slow heavy steps
for f in range(166,232,17): step(f,0.2,0,80,700)
x=tt(0.6); m.add(lp(noise(0.6),220)*np.sin(np.pi*x/0.6)*0.18,206)          # grumble rumble
# 1% beeps + power-down sweep
for f in (241,256,271): beep(f,0.13)
x=tt(1.6); fq=440*np.exp(-x*1.1); m.add((np.sin(2*np.cumsum(fq)*np.pi/SR)+0.3*np.sin(4*np.cumsum(fq)*np.pi/SR))*np.minimum(1,x/0.05)*np.minimum(1,(1.6-x)/0.3)*0.16,269)
x=tt(1.4); m.add(lp(noise(1.4),900)*np.sin(np.pi*x/1.4)*0.08,272)
# room
ding(m,320,0.07,q=1318)                                                    # morning tone
for f in (322,333,344,355): x=tt(0.03); m.add(bp(noise(0.03),2000,6000)*np.exp(-x/0.006)*0.05,f)  # clock tick
# stole: low hit, charger: dramatic sting
x=tt(1.0); m.add(np.sin(2*np.pi*55*x)*np.exp(-x/0.35)*0.5,371)
m.add(lp(noise(1.0),300)*np.exp(-x/0.2)*0.25,371)
x=tt(1.8); s=sum(np.sin(2*np.pi*q*x)*a for q,a in ((146.8,0.5),(174.6,0.4),(207.7,0.35),(293.7,0.25)))
m.add(s*np.minimum(1,x/0.01)*np.exp(-x/0.7)*0.32,397)
whoosh(393,0.25,0.25,600,6000)
for f in (420,436): beep(f,0.08)
m.save('/tmp/claude-0/s/886431615016/scratchpad/town/town_sfx.wav')
