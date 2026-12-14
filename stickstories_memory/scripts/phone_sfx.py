import sys; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from sfxlib import *
T=900; m=Mix(T,seed=31)
def noise(d): return m.rng.normal(0,1,int(SR*d))
def knock(f0,g=0.5,pan=0):
    x=tt(0.18); body=np.sin(2*np.pi*(190+60*np.exp(-x/0.01))*x)*np.exp(-x/0.05)
    tick=bp(noise(0.18),1800,6000)*np.exp(-x/0.006); glass=np.sin(2*np.pi*2600*x)*np.exp(-x/0.04)*0.25
    m.add((body+tick*0.8+glass)*g,f0,1,pan)
def step(f0,g=0.16,pan=0): x=tt(0.07); m.add(bp(noise(0.07),150,1800)*np.exp(-x/0.018)*g,f0,1,pan)
def whoosh(f0,d=0.35,g=0.25): x=tt(d); m.add(bp(noise(d),400,4000)*np.sin(np.pi*x/d)**2*g,f0)
def click(f0,g=0.35): x=tt(0.03); m.add(bp(noise(0.03),1500,7000)*np.exp(-x/0.004)*g,f0)
def rattle(f0,g=0.25):
    for k in range(5):
        x=tt(0.06); m.add((bp(noise(0.06),2500,8000)+0.5*np.sin(2*np.pi*3100*x))*np.exp(-x/0.015)*g,f0+k*2.2+m.rng.uniform(0,0.6),1,0.3)
# room tone: low electric hum, louder after the light
hum=lambda x:(np.sin(2*np.pi*60*x)+0.4*np.sin(2*np.pi*120*x))
amb=lp(m.rng.normal(0,1,(m.N,2)),300)*0.025; m.out+=amb
lvl=np.where(m.fr<424,0.012,0.03); m.out+=(hum(m.t)*lvl)[:,None]
# hook knocks + scared breath
for i,f0 in enumerate([6,18,30,62,72,82]): knock(f0,0.55,-0.2 if i%2 else 0.2)
x=tt(0.5); 
for f0 in [44,100]: m.add(bp(noise(0.5),600,3000)*np.sin(np.pi*x/0.5)*0.05,f0)
voice(m,8,"help",p=0.95,g=1.0)
voice(m,146,"i've been in here since you opened this app",p=0.95,g=0.9)
# attempt 1
pop(m,236,0.25); x=tt(0.4); m.add(bp(noise(0.4),200,1200)*np.linspace(0,1,len(x))*0.08,240)  # crouch tension
for k,f0 in enumerate([258,262,266,270]): step(f0,0.14,0)
whoosh(256,0.6,0.3)
# BONK: glass thunk + ring + boing
x=tt(0.6); m.add(np.sin(2*np.pi*(110+200*np.exp(-x/0.02))*x)*np.exp(-x/0.12)*0.7,274,1,-0.4)
m.add((np.sin(2*np.pi*1900*x)+0.6*np.sin(2*np.pi*3150*x))*np.exp(-x/0.25)*0.12,274,1,-0.5)
boing(m,277,0.28); click(274,0.5)
# slide squeak down the glass
x=tt(0.85); fq=900-500*x/0.85; m.add(np.sin(2*np.pi*np.cumsum(fq)/SR)*(0.6+0.4*np.sin(2*np.pi*23*x))*np.sin(np.pi*x/0.85)*0.08,277,1,-0.4)
thud(m,303,0.5); thud(m,306,0.25)
wah(m,302,0.12)
# get up, rub head
lowvoice(m,375,"ow ow",g=0.9)
# light flicker on
for f0 in [424,428,431,436]: click(f0,0.4)
x=tt(0.5); m.add(np.sin(2*np.pi*120*x)*np.sign(np.sin(2*np.pi*13*x)).clip(0)*0.06,424)
ding(m,428,0.06,1046)
for f0 in [452,464,476,488]: step(f0,0.17)
pop(m,506,0.22)
# lock tug
for f0 in [512,522,532,542]: rattle(f0,0.28)
thud(m,550,0.2)
voice(m,580,"wait",p=1.05,g=1.0)
voice(m,606,"YOU can open it",p=1.15,g=1.1)
pop(m,612,0.3)
# follower +1
ding(m,652,0.25,1568); ding(m,655,0.18,2093); pop(m,652,0.3)
x=tt(1.1); fq=140+40*np.sin(2*np.pi*1.7*x); m.add(lp(ss.sawtooth(2*np.pi*np.cumsum(fq)/SR),900)*np.sin(np.pi*x/1.1)*0.05,654,1,0.4) # door creak
cheer(m,656,1.6,0.18); voice(m,658,"it worked",p=1.25,g=1.1)
harp(m,704,0.05)
ding(m,770,0.22,1319); ding(m,775,0.2,1760); x=tt(0.3); m.add(np.sin(2*np.pi*180*x)*np.exp(-x/0.08)*0.15,770)
pop(m,806,0.22); pop(m,836,0.18)
m.save('/tmp/claude-0/s/886431615016/scratchpad/phone_sfx.wav'); print('ok')
