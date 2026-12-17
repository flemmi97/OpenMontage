import sys; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from sfxlib import *
T=1200; m=Mix(T,seed=51)
def noise(d): return m.rng.normal(0,1,int(SR*d))
def step(f0,g=0.16,pan=0): x=tt(0.07); m.add(bp(noise(0.07),150,1800)*np.exp(-x/0.018)*g,f0,1,pan)
def scrape(f0,g=0.2): x=tt(0.22); m.add(bp(noise(0.22),700,4000)*np.sin(np.pi*x/0.22)*g,f0)
def whoosh(f0,d=0.35,g=0.25,a=400,b=4000,pan=0): x=tt(d); m.add(bp(noise(d),a,b)*np.sin(np.pi*x/d)**2*g,f0,1,pan)
def click(f0,g=0.35): x=tt(0.03); m.add(bp(noise(0.03),1500,7000)*np.exp(-x/0.004)*g,f0)
def twinkle(f0,g=0.05):
    for k,q in enumerate([2637,3136,3951]): x=tt(0.3); m.add(np.sin(2*np.pi*q*x)*np.exp(-x/0.08)*g,f0+k*3,1,(k-1)*0.5)
def splat(f0,g=0.5,pan=0.6):
    x=tt(0.35); m.add(lp(noise(0.35),1800)*np.exp(-x/0.05)*g,f0,1,pan); m.add(bp(noise(0.35),300,1200)*np.exp(-x/0.09)*g*0.6,f0+1,1,pan)
def squeak(f0,d,g=0.07,pan=0.6):
    x=tt(d); fq=1350+250*np.sin(2*np.pi*3*x)+180*np.sin(2*np.pi*11*x); ph=2*np.cumsum(fq)*np.pi/SR
    s=(np.sin(ph)+0.35*np.sin(2*ph)+0.2*np.sin(3*ph))*(0.55+0.45*np.abs(np.sin(2*np.pi*7*x)))*np.minimum(1,x/0.05)*np.minimum(1,(d-x)/0.1)
    m.add(s*g,f0,1,pan)

m.out+=lp(m.rng.normal(0,1,(m.N,2)),300)*0.02
def creak(f0,d=0.5,g=0.06):
    x=tt(d); fq=180+60*np.sin(2*np.pi*2.5*x); ph=2*np.pi*np.cumsum(fq)/SR
    m.add(np.sign(np.sin(ph))*0.4*np.abs(np.sin(2*np.pi*9*x))*np.sin(np.pi*x/d)*g,f0)
def tap(f0,g=0.3): x=tt(0.06); m.add((bp(noise(0.06),200,1500)*np.exp(-x/0.012)+np.sin(2*np.pi*180*x)*np.exp(-x/0.02))*g,f0)
def heartbeat(f0,g=0.5):
    for k,o in enumerate([0,5]): x=tt(0.2); m.add(np.sin(2*np.pi*(55-15*x)*x)*np.exp(-x/0.06)*g*(1 if k==0 else 0.7),f0+o)
# 1 hook wobble
for f0 in range(0,92,16): whoosh(f0,0.3,0.08,300,2500,(-1)**(f0//16)*0.3)
creak(2,0.6); creak(40,0.5); voice(m,20,"whoa whoa",p=1.2,g=0.6)
for f0 in [98,108]: step(f0,0.14)
voice(m,124,"please dont",p=0.9,g=0.9)
# 3 thumb
whoosh(188,0.5,0.2,200,1500); tap(205,0.45); squeak(207,0.7,0.07,0.5)
scrape(208,0.25); scrape(216,0.2); voice(m,212,"no no no no",p=1.3,g=1.1)
whoosh(222,0.3,0.25); thud(m,232,0.35)
for f0 in range(240,300,12): whoosh(f0,0.15,0.05,600,3000)
whoosh(300,0.35,0.12,200,1200); boing(m,312,0.1)
thud(m,346,0.3); step(350,0.14)
voice(m,358,"wait i can be entertaining",p=1.05,g=0.9)
# 4 juggling
for i in range(410,486,11): pop(m,i,0.12)
harp(m,412,0.03)
for t0 in [430,446,462,478]: tap(t0,0.35)
whoosh(486,0.5,0.15,800,4000); thud(m,506,0.5); boing(m,507,0.16); twinkle(508,0.06); twinkle(530,0.04)
for f0 in [516,522,527]: click(f0,0.25)
voice(m,536,"that was part of it",p=0.95,g=0.9)
# 5 cookie
pop(m,604,0.2); voice(m,616,"cookie",p=1.3,g=0.9)
whoosh(640,0.4,0.15,200,1500); tap(664,0.5); splat(664,0.3,0.3)
for f0 in range(666,690,3): click(f0,0.12)
lowvoice(m,686,"ok no cookie",g=1.0); wah(m,700,0.05)
# 6 second scroll + hang
whoosh(734,0.3,0.15,200,1500); tap(740,0.45); squeak(742,0.7,0.07,0.5); scrape(744,0.3)
voice(m,748,"waaah",p=1.4,g=0.9); whoosh(758,0.4,0.3); thud(m,770,0.3)
x=tt(4.0); m.add(bp(noise(4.0),200,900)*np.sin(np.pi*x/4.0)*0.06,772)
voice(m,816,"youre still here right",p=0.85,g=0.6)
for f0 in range(826,884,16): heartbeat(f0,0.55)
whoosh(880,1.0,0.1,150,900)
# 7 climb, stayed
thud(m,926,0.2); whoosh(926,0.35,0.2); thud(m,940,0.5)
for f0 in range(944,976,8): whoosh(f0,0.2,0.06,300,1500)
step(990,0.12); step(996,0.12)
voice(m,1008,"you stayed",p=0.9,g=0.9); harp(m,1010,0.04)
pop(m,1092,0.22); harp(m,1094,0.06); twinkle(1100,0.05); twinkle(1120,0.04)
x=tt(0.8); m.add(bp(noise(0.8),300,1500)*np.sin(np.pi*x/0.8)*0.06,1146)
for f0 in [1152,1162]: step(f0,0.13)
creak(1172,0.6); whoosh(1176,0.3,0.08,300,2500); voice(m,1176,"oh no",p=1.2,g=0.9)
m.save('/tmp/claude-0/s/886431615016/scratchpad/ds_sfx.wav'); print('ok')
