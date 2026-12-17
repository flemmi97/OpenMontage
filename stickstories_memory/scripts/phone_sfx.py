import sys; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from sfxlib import *
O1=24; P0=226; PD=250
HOLDS=[(200,30),(P0,PD),(590,12),(616,22),(640,24),(725,16),(760,40)]
rawOf=lambda st: st+sum(d for s0,d in HOLDS if s0<st)
PR0=rawOf(P0); T=924+sum(d for _,d in HOLDS)+45
m=Mix(T,seed=31)
_add=Mix.add
def _radd(self,sig,f0,g=1.0,pan=0.0,_raw=False):
    if not _raw: f0=rawOf(f0)
    _add(self,sig,f0,g,pan)
Mix.add=_radd
def noise(d): return m.rng.normal(0,1,int(SR*d))
def knock(f0,g=0.5,pan=0):
    x=tt(0.18); body=np.sin(2*np.pi*(190+60*np.exp(-x/0.01))*x)*np.exp(-x/0.05)
    tick=bp(noise(0.18),1800,6000)*np.exp(-x/0.006); glass=np.sin(2*np.pi*2600*x)*np.exp(-x/0.04)*0.25
    m.add((body+tick*0.8+glass)*g,f0,1,pan)
def step(f0,g=0.16,pan=0): x=tt(0.07); m.add(bp(noise(0.07),150,1800)*np.exp(-x/0.018)*g,f0,1,pan)
def scrape(f0,g=0.2): x=tt(0.22); m.add(bp(noise(0.22),700,4000)*np.sin(np.pi*x/0.22)*g,f0)
def whoosh(f0,d=0.35,g=0.25): x=tt(d); m.add(bp(noise(d),400,4000)*np.sin(np.pi*x/d)**2*g,f0)
def click(f0,g=0.35): x=tt(0.03); m.add(bp(noise(0.03),1500,7000)*np.exp(-x/0.004)*g,f0)
def rattle(f0,g=0.25):
    for k in range(5):
        x=tt(0.06); m.add((bp(noise(0.06),2500,8000)+0.5*np.sin(2*np.pi*3100*x))*np.exp(-x/0.015)*g,f0+k*2.2+m.rng.uniform(0,0.6),1,0.3)
def twinkle(f0,g=0.05):
    for k,q in enumerate([2637,3136,3951]): x=tt(0.3); m.add(np.sin(2*np.pi*q*x)*np.exp(-x/0.08)*g,f0+k*3,1,(k-1)*0.5)
hum=lambda x:(np.sin(2*np.pi*60*x)+0.4*np.sin(2*np.pi*120*x))
m.out+=lp(m.rng.normal(0,1,(m.N,2)),300)*0.025
m.out+=(hum(m.t)*np.where(m.fr<rawOf(448),0.012,0.03))[:,None]
# hook
for i,f0 in enumerate([6,18,30,62,72,82]): knock(f0,0.55,-0.2 if i%2 else 0.2)
x=tt(0.5)
for f0 in [44,100]: m.add(bp(noise(0.5),600,3000)*np.sin(np.pi*x/0.5)*0.05,f0)
voice(m,8,"help",p=0.95,g=1.0)
voice(m,146,"i've been in here since you opened this app",p=0.95,g=0.9)
x=tt(0.3); m.add(np.sin(2*np.pi*(300+200*x)*x)*np.exp(-x/0.1)*0.08,178)  # shrug
# attempt 1: run-up, scuff, sprint
for f0 in [242,251,260]: step(f0,0.15)
scrape(268,0.22); scrape(274,0.22); lowvoice(m,270,"hmm",g=0.8)
whoosh(280,0.9,0.32)
XR=700; GLX=440+(32-540)/1.5; XH=GLX+71
D=XR-XH; prev=0
for fr in range(280,308):
    u=(fr-280)/28; d=D*(0.35*u*u+0.65*u)
    if int(d/124)>prev: prev=int(d/124); step(fr,0.22,-0.2)
# BONK
HIT=308; x=tt(0.6)
m.add(np.sin(2*np.pi*(110+220*np.exp(-x/0.02))*x)*np.exp(-x/0.12)*0.8,HIT,1,-0.5)
m.add((np.sin(2*np.pi*1900*x)+0.6*np.sin(2*np.pi*3150*x))*np.exp(-x/0.3)*0.14,HIT,1,-0.5)
x=tt(0.25); m.add(bp(noise(0.25),2500,9000)*np.exp(-x/0.05)*0.35,HIT+1,1,-0.5)  # crack
click(HIT,0.6); boing(m,HIT+4,0.25)
# timber fall whistle + thud + bounce
x=tt(0.6); fq=1400-900*(x/0.6)**1.5; m.add(np.sin(2*np.pi*np.cumsum(fq)/SR)*np.sin(np.pi*x/0.6)*0.07,313)
thud(m,330,0.8); thud(m,331,0.4); thud(m,337,0.25)
x=tt(0.3); m.add(lp(noise(0.3),300)*np.exp(-x/0.08)*0.4,330)
wah(m,338,0.11)
for f0 in range(340,430,22): twinkle(f0)
lowvoice(m,388,"ow ow ow",g=0.9)
x=tt(0.4); m.add(lp(noise(0.4),600)*np.sin(np.pi*x/0.4)*0.06,424)  # getting up rustle
# light
for f0 in [448,452,455,460]: click(f0,0.4)
x=tt(0.5); m.add(np.sin(2*np.pi*120*x)*np.sign(np.sin(2*np.pi*13*x)).clip(0)*0.06,448)
ding(m,452,0.06,1046); pop(m,454,0.25); voice(m,456,"oh",p=1.2,g=0.8)
for f0 in [476,489,501,514]: step(f0,0.17)
pop(m,530,0.22)
# lock pulls
for f0 in [538,552,565]: rattle(f0,0.3); lowvoice(m,f0,"nngh",g=0.9)
thud(m,576,0.2)
voice(m,604,"wait",p=1.05,g=1.0)
voice(m,630,"YOU can open it",p=1.15,g=1.1)
pop(m,636,0.3)
for f0 in [638,646,654,662]: click(f0,0.12)   # finger jabs
# follower +1 & celebration
ding(m,676,0.25,1568); ding(m,679,0.18,2093); pop(m,676,0.3)
x=tt(1.1); fq=140+40*np.sin(2*np.pi*1.7*x); m.add(lp(ss.sawtooth(2*np.pi*np.cumsum(fq)/SR),900)*np.sin(np.pi*x/1.1)*0.05,678,1,0.4)
whoosh(680,0.4,0.22); thud(m,698,0.45); whoosh(706,0.3,0.15); thud(m,718,0.3)
cheer(m,680,1.6,0.18); voice(m,702,"it worked",p=1.25,g=1.1)
harp(m,728,0.05)
ding(m,794,0.22,1319); ding(m,799,0.2,1760); x=tt(0.3); m.add(np.sin(2*np.pi*180*x)*np.exp(-x/0.08)*0.15,794)
voice(m,800,"oh",p=1.3,g=0.7)
pop(m,830,0.22); pop(m,860,0.18)
# the plan (raw frames, not shifted)
def raw(sig,f0,g=1.0,pan=0.0): _radd(m,sig,f0,g,pan,_raw=True)
import sfxlib
def rvoice(a,text,p=1.0,g=1.0,step=2.5):
    for k in range(int(len(text)/2.5)): raw(sfxlib.blip(sfxlib.rng.uniform(520,820)*p,0.12*g),a+k*step,1,0.1)
x=tt(0.25); raw(np.sin(2*np.pi*(250+900*x)*x)*np.exp(-x/0.07)*0.25,PR0+4)  # title pop
x=tt(0.6); raw(np.sin(2*np.pi*(1800+300*np.sin(2*np.pi*3*x))*x)*np.sin(np.pi*x/0.6)*0.05,PR0+8)   # glass shimmer
rvoice(PR0+12,"this glass is all that's between me and you",p=0.95,g=0.9,step=4.5)
x=tt(0.5); raw(bp(noise(0.5),600,5000)*np.sin(np.pi*x/0.5)*0.12,PR0+116)  # path whoosh
x=tt(0.15); raw(np.sin(2*np.pi*(200+800*x)*x)*np.exp(-x/0.05)*0.2,PR0+134)  # pop of the 💥
rvoice(PR0+120,"if i hit it fast enough",p=1.0,g=0.9,step=5)
rvoice(PR0+202,"im OUT",p=1.2,g=1.1,step=4)
x=tt(0.25); raw(np.sin(2*np.pi*(300+500*x)*x)*np.exp(-x/0.08)*0.18,PR0+204)  # hop
# talking during the reading holds
rvoice(200,"in here since you opened",p=0.95,g=0.8,step=3)
rvoice(rawOf(616),"wait",p=1.05,g=0.7,step=6)
rvoice(rawOf(640),"you can open it",p=1.15,g=0.8,step=4)
m.save('/tmp/claude-0/s/886431615016/scratchpad/phone_sfx.wav'); print('ok')
