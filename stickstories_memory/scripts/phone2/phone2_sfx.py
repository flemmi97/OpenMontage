import sys; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from sfxlib import *
ver=sys.argv[1]  # tt | yt
T=1300; m=Mix(T,seed=41)
def noise(d): return m.rng.normal(0,1,int(SR*d))
def step(f0,g=0.16,pan=0): x=tt(0.07); m.add(bp(noise(0.07),150,1800)*np.exp(-x/0.018)*g,f0,1,pan)
def scrape(f0,g=0.2): x=tt(0.22); m.add(bp(noise(0.22),700,4000)*np.sin(np.pi*x/0.22)*g,f0)
def whoosh(f0,d=0.35,g=0.25,a=400,b=4000,pan=0): x=tt(d); m.add(bp(noise(d),a,b)*np.sin(np.pi*x/d)**2*g,f0,1,pan)
def click(f0,g=0.35): x=tt(0.03); m.add(bp(noise(0.03),1500,7000)*np.exp(-x/0.004)*g,f0)
def twinkle(f0,g=0.05):
    for k,q in enumerate([2637,3136,3951]): x=tt(0.3); m.add(np.sin(2*np.pi*q*x)*np.exp(-x/0.08)*g,f0+k*3,1,(k-1)*0.5)
def notif(f0,q1,q2,g=0.22):  # two-tone phone notification
    for k,q in enumerate([q1,q2]): x=tt(0.5); m.add((np.sin(2*np.pi*q*x)+0.3*np.sin(2*np.pi*2*q*x))*np.exp(-x/0.18)*np.minimum(1,x/0.004)*g,f0+k*4)
def bonk(f0,g=0.8,pan=0.5):
    x=tt(0.6); m.add(np.sin(2*np.pi*(110+220*np.exp(-x/0.02))*x)*np.exp(-x/0.12)*g,f0,1,pan)
    m.add((np.sin(2*np.pi*1900*x)+0.6*np.sin(2*np.pi*3150*x))*np.exp(-x/0.3)*0.14,f0,1,pan)
def splat(f0,g=0.5,pan=0.6):
    x=tt(0.35); m.add(lp(noise(0.35),1800)*np.exp(-x/0.05)*g,f0,1,pan); m.add(bp(noise(0.35),300,1200)*np.exp(-x/0.09)*g*0.6,f0+1,1,pan)
def squeak(f0,d,g=0.07,pan=0.6):
    x=tt(d); fq=1350+250*np.sin(2*np.pi*3*x)+180*np.sin(2*np.pi*11*x); ph=2*np.cumsum(fq)*np.pi/SR
    s=(np.sin(ph)+0.35*np.sin(2*ph)+0.2*np.sin(3*ph))*(0.55+0.45*np.abs(np.sin(2*np.pi*7*x)))*np.minimum(1,x/0.05)*np.minimum(1,(d-x)/0.1)
    m.add(s*g,f0,1,pan)
hum=lambda x:(np.sin(2*np.pi*60*x)+0.4*np.sin(2*np.pi*120*x))
m.out+=lp(m.rng.normal(0,1,(m.N,2)),300)*0.025
m.out+=(hum(m.t)*0.026)[:,None]
# hook + plan
voice(m,6,"hmm",p=1.0,g=0.6)
x=tt(0.4); m.add(np.sin(2*np.pi*(500+700*x)*x)*np.exp(-x/0.15)*0.05,112)   # point
voice(m,130,"notifications come from outside",p=0.95,g=0.9)
twinkle(206,0.06); voice(m,208,"when the next one drops",p=0.95,g=0.9)
pop(m,298,0.22); harp(m,300,0.04); voice(m,298,"i grab it and im out",p=1.1,g=1.0)
for f0 in [300,312]: step(f0,0.12)
for f0 in range(386,440,8): click(f0,0.08)   # toe taps
voice(m,388,"any second",p=1.0,g=0.8)
# notification 1 + jump 1
whoosh(445,0.25,0.12,800,5000); notif(446,1318,1760)
whoosh(458,0.35,0.22); thud(m,482,0.45); x=tt(0.3); m.add(lp(noise(0.3),300)*np.exp(-x/0.08)*0.25,482)
lowvoice(m,496,"too high",g=0.9); whoosh(545,0.3,0.12,800,5000)
for f0 in [558,569,579,590]: step(f0,0.15)
scrape(598,0.22); scrape(604,0.22); lowvoice(m,600,"hmm",g=0.8)
# notification 2 + sprint + leap + grab
whoosh(612,0.25,0.12,800,5000); notif(613,1046,1568)
whoosh(616,0.8,0.3)
for f0 in [620,626,631,636]: step(f0,0.22)
whoosh(640,0.5,0.3,300,3000); click(662,0.5); thud(m,662,0.3); x=tt(0.4); m.add(np.sin(2*np.pi*(320+120*x)*x)*np.exp(-x/0.12)*0.08,662)
voice(m,668,"got it",p=1.3,g=1.2); cheer(m,668,1.2,0.10)
for f0 in [676,690,704]: x=tt(0.25); m.add(np.sin(2*np.pi*(180+40*np.sin(2*np.pi*4*x))*x)*np.exp(-x/0.1)*0.04,f0)   # creaky swing
# YOUR thumb
x=tt(0.7); m.add(lp(noise(0.7),250)*np.sin(np.pi*x/0.7)*0.22,716,1,0.6)   # big presence
thud(m,738,0.35); click(739,0.3)
voice(m,736,"uh oh",p=1.2,g=0.9)
whoosh(742,0.45,0.45,250,3500,0.5)
IMP=int(open('/tmp/claude-0/s/886431615016/scratchpad/p2_imp.txt').read())
bonk(IMP,0.75); splat(IMP,0.5); click(IMP,0.6); boing(m,IMP+4,0.18)
squeak(IMP+6,46/30,0.08)
SL1=IMP+52
x=tt(0.6); fq=1400-900*(x/0.6)**1.5; m.add(np.sin(2*np.pi*np.cumsum(fq)/SR)*np.sin(np.pi*x/0.6)*0.06,SL1)
thud(m,SL1+18,0.8); thud(m,SL1+19,0.4); thud(m,SL1+25,0.25); x=tt(0.3); m.add(lp(noise(0.3),300)*np.exp(-x/0.08)*0.4,SL1+18)
wah(m,SL1+26,0.10)
for f0 in range(SL1+28,900,22): twinkle(f0)
lowvoice(m,SL1+60,"ow ow",g=0.9); x=tt(0.5); m.add(np.sin(2*np.pi*(260-90*x)*x)*0.0,882)
lowvoice(m,884,"seriously",g=1.1)
x=tt(0.4); m.add(lp(noise(0.4),600)*np.sin(np.pi*x/0.4)*0.06,936)
for f0 in [978,989,1000]: step(f0,0.16)
pop(m,1002,0.2)
if ver=='tt':
    voice(m,1008,"eight it was nine yesterday",p=1.15,g=1.1); x=tt(0.4); m.add(np.sin(2*np.pi*(700-400*x)*x)*np.exp(-x/0.2)*0.08,1004)
    for f0 in [1097,1103,1109,1115,1121]: thud(m,f0,0.4); step(f0,0.2)
    lowvoice(m,1094,"who unfollowed",g=1.2)
else:
    voice(m,1008,"you guys actually came",p=1.15,g=1.1); ding(m,1004,0.12,1568); ding(m,1008,0.1,2093)
    voice(m,1094,"more then freedom",p=1.1,g=1.0); harp(m,1100,0.05)
# end
pop(m,1172,0.2); pop(m,1180,0.24); harp(m,1206,0.05)
for f0 in range(1186,1240,8): click(f0,0.08)
m.save(f'/tmp/claude-0/s/886431615016/scratchpad/phone2_sfx_{ver}.wav'); print('ok',ver)
