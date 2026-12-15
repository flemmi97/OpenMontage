import sys; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from sfxlib import *
import soundfile as sf
S='/tmp/claude-0/s/886431615016/scratchpad'
T=5275; m=Mix(T,seed=17)
old,_=sf.read(S+'/ep1/ep1_sfx.wav'); OLDG=1.0
SH=[l.strip() for l in open('/home/user/OpenMontage/remotion-composer/projects/phone/TownFull.tsx')]
import re
src=open('/home/user/OpenMontage/remotion-composer/projects/phone/TownFull.tsx').read()
sh=re.search(r'const SH[^=]*=\s*\[(.*?)\];',src,re.S).group(1)
SHL=[(a,int(b)) for a,b in re.findall(r'\["(\w+)", (\d+)\]',sh)]
idx={k:i for i,(k,_) in enumerate(SHL)}
runs=[(["RUN","SLOW","GRAY","ZERO"],168),(["CHG","LAMP","BUS","GMA","CLASS","OUTLET","BANK","PIZZA","PLANT","DAD"],167),
 (["ROOM","PLUG","FACE","WALK","SHOP1","SHOP2","SHOP3","SHOP4","LUNCH","LEO","FIT"],232),(["NOTICE","DROP","DRIVER","TEACH","LAMPD","BUSD","RUNP"],232),
 (["GATE","DARK","CTRL","SCREEN","SCREENB","SCREENC","PILE","STEPS","ONE"],234)]
segs=[("OPEN1",0,None,None),("OPEN2",105,None,None),("OPEN3",140,None,None),("REW",215,None,None)]
for ks,off in runs:
    for k in ks:
        i=idx[k]; os_=SHL[i][1]; oe=2971 if k=="ONE" else SHL[i+1][1]; segs.append((k,os_+off,os_,oe))
NEW=[("WRONG",1297),("TURN",3205),("DADREV",3243),("TOOK",3296),("BROKE",3386),("NIGHTS",3472),("EVERY",3612),("STILL",3778),("MINE",3884),("IFI",3922),("IFI2",3978),("CHOICE",4062),
 ("PLUGT",4133),("THREE",4218),("STEPS2",4248),("GMA2",4308),("LINE",4402),("ALL",4470),("RISE",4532),("LIGHTS",4609),("HITZERO",4673),("BLACK",4776),("BED",4886),("NAP",5004),("TOAST",5155)]
segs+= [(k,s,None,None) for k,s in NEW]; segs.sort(key=lambda x:x[1])
SPF=SR/30; fade=int(0.03*SR)
prev_oe=None
for n,(k,s,os_,oe) in enumerate(segs):
    e=segs[n+1][1] if n+1<len(segs) else T
    if os_ is None: prev_oe=None; continue
    L=min(oe-os_,e-s); a=int(os_*SPF); b=int((os_+L)*SPF); x=old[a:b].copy()*OLDG
    if prev_oe!=os_: x[:fade]*=np.linspace(0,1,fade)[:,None]
    nxt=segs[n+1] if n+1<len(segs) else None
    if not(nxt and nxt[2]==os_+L): x[-fade:]*=np.linspace(1,0,fade)[:,None]
    i=int(s*SPF); m.out[i:i+len(x)]+=x[:m.N-i]
    prev_oe=os_+L
cuts=[s for (k,s,os_,oe) in segs if s>0 and os_ is None]+[s for n,(k,s,os_,oe) in enumerate(segs) if s>0 and os_ is not None and segs[n-1][2] is None]
# ---- helpers (same as ep1)
def noise(d): return m.rng.normal(0,1,int(SR*d))
def step(f0,g=0.12,pan=0,lo=150,hi=1800): x=tt(0.07); m.add(bp(noise(0.07),lo,hi)*np.exp(-x/0.018)*g,f0,1,pan)
def whoosh(f0,d=0.35,g=0.25,a=400,b=4000,pan=0): x=tt(d); m.add(bp(noise(d),a,b)*np.sin(np.pi*x/d)**2*g,f0,1,pan)
def chirp(f0,g=0.03,pan=0):
    x=tt(0.09); fq=3800+1500*np.sin(np.pi*x/0.09); m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*np.sin(np.pi*x/0.09)*g,f0,1,pan)
def beep(f0,g=0.12,q=1046): x=tt(0.12); m.add(np.sign(np.sin(2*np.pi*q*x))*0.5*np.exp(-x/0.06)*g,f0)
def plugin(f0,g=0.25): x=tt(0.05); m.add(bp(noise(0.05),1500,7000)*np.exp(-x/0.006)*g,f0)
def chargeup(f0,g=0.07,base=1.0):
    for k,q in enumerate([660,880,1320]): x=tt(0.14); m.add(np.sin(2*np.pi*q*base*x)*np.exp(-x/0.07)*g,f0+k*3)
def deadsnd(f0,g=0.18): x=tt(0.5); fq=300*np.exp(-x*3); m.add(np.sign(np.sin(2*np.cumsum(fq)*np.pi/SR))*0.4*np.exp(-x/0.25)*g,f0)
def sting(f0,g=0.3):
    x=tt(1.8); s=sum(np.sin(2*np.pi*q*x)*a for q,a in ((146.8,0.5),(174.6,0.4),(207.7,0.35),(293.7,0.25))); m.add(s*np.minimum(1,x/0.01)*np.exp(-x/0.7)*g,f0)
def warmsting(f0,g=0.25):
    x=tt(2.5); s=sum(np.sin(2*np.pi*q*x)*a for q,a in ((261.6,0.5),(329.6,0.4),(392,0.35),(523.3,0.25))); m.add(s*np.minimum(1,x/0.03)*np.exp(-x/1.0)*g,f0)
def lowhit(f0,g=0.5):
    x=tt(1.0); m.add(np.sin(2*np.pi*55*x)*np.exp(-x/0.35)*g,f0); m.add(lp(noise(1.0),300)*np.exp(-x/0.2)*g*0.5,f0)
def drone(f0,d,g=0.06,q=55):
    x=tt(d); s=(np.sin(2*np.pi*q*x)+0.5*np.sin(2*np.pi*q*1.5*x)+0.3*np.sin(2*np.pi*q*2.01*x))*np.minimum(1,x/1.0)*np.minimum(1,(d-x)/0.5); m.add(s*g,f0)
def powerdown(f0,g=0.15,d=1.6):
    x=tt(d); fq=440*np.exp(-x*1.6); m.add((np.sin(2*np.cumsum(fq)*np.pi/SR)+0.3*np.sin(4*np.cumsum(fq)*np.pi/SR))*np.minimum(1,x/0.05)*np.minimum(1,(d-x)/0.3)*g,f0)
def powerup(f0,g=0.12,d=1.4):
    x=tt(d); fq=110*np.exp(x*1.6); m.add((np.sin(2*np.cumsum(fq)*np.pi/SR)+0.3*np.sin(4*np.cumsum(fq)*np.pi/SR))*np.minimum(1,x/0.2)*np.minimum(1,(d-x)/0.1)*g,f0)
def heart(f0,g=0.35):
    for o in (0,7): x=tt(0.18); m.add(np.sin(2*np.pi*48*x)*np.exp(-x/0.06)*g*(1 if o==0 else 0.7),f0+o)
def hum(f0,d,g=0.03):
    x=tt(d); m.add((np.sin(2*np.pi*120*x)+0.4*np.sin(2*np.pi*240*x))*np.minimum(1,x/0.3)*np.minimum(1,(d-x)/0.3)*g,f0)
fr=lambda s: int(s*30)
for c in cuts: whoosh(c-5,0.3,0.12,300,3000)
# ---- COLD OPEN (old ONE/STEPS stretched)
drone(0,7.2,0.05,41)
for f in (21,57,93): beep(f,0.08,660)
lowhit(105,0.6); x=tt(2.2); fq=300*np.exp(-x*1.4); m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*np.minimum(1,x/0.03)*np.exp(-x/0.9)*0.2,105)
for k,f in enumerate([161,180,200]): step(f,0.22+0.07*k,0.3,80,900)
sting(204,0.25)
# rewind: tape-rewind chatter + reverse sweep
x=tt(1.15); fq=900+2500*x; m.add(bp(noise(1.15),800,6000)*(0.5+0.5*np.sign(np.sin(2*np.pi*(14+20*x)*x)))*np.minimum(1,x/0.05)*np.minimum(1,(1.15-x)/0.1)*0.18,215)
x=tt(1.15); m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*np.minimum(1,x/0.05)*np.minimum(1,(1.15-x)/0.1)*0.05,215)
pop(m,250,0.15)
# ---- WRONG (plant, power dies at 1318)
x=tt(2.2); m.add(lp(noise(2.2),180)*np.minimum(1,x/0.2)*(1-np.clip((x-0.7)/0.15,0,1))*0.12,1297)
powerdown(1318,0.16,1.4); lowhit(1322,0.35)
# ---- control room bed for new interior shots
for a,b in ((3205,3386),(3472,4609),(4673,4776)): drone(a,(b-a)/30,0.035,41)
# TURN / DAD reveal
whoosh(3205,0.4,0.3,300,4000); sting(3243,0.3)
step(3215,0.3,0.2,80,900); step(3230,0.3,0.1,80,900)
lowhit(3300,0.35)
# BROKE: plant hum dies again (memory)
powerdown(3400,0.12,1.8)
# NIGHTS: crickets + plugins per night
for nb in (3474,3519,3566):
    for k in range(4): chirp(nb+4+k*9,0.02,m.rng.uniform(-0.6,0.6))
    for k in range(3): plugin(nb+12+k*8,0.2); chargeup(nb+14+k*8,0.04)
# EVERY: zero = red hit
heart(3640,0.3); heart(3660,0.3); lowhit(3681,0.6); sting(3681,0.28)
# STILL: 2% beep
for f in (3790,3802): beep(f,0.09,660)
# MINE..CHOICE: soft heartbeat
for f in range(3890,4130,26): heart(f,0.15)
ding(m,4100,0.05,q=1318)
# PLUGT
for f in range(4140,4168,8): step(f,0.12,0.1)
plugin(4178,0.35); chargeup(4180,0.08); warmsting(4178,0.18)
beep(4222,0.09,880)
# STEPS2: door + many steps
x=tt(1.0); fq=170+50*np.sin(2*np.pi*1.4*x); m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*(0.5+0.5*np.sin(2*np.pi*8*x))*np.minimum(1,x/0.1)*np.minimum(1,(1-x)/0.3)*0.05,4250)
for f in range(4262,4306,11): step(f,0.2,-0.2,80,900)
for f in range(4278,4306,9): step(f,0.12,0.3,100,1200)
# GMA2: purse rustle + plugs
x=tt(0.5); m.add(bp(noise(0.5),2000,7000)*np.sin(np.pi*x/0.5)*0.06,4340)
plugin(4378,0.28); chargeup(4380,0.06); plugin(4384,0.25); chargeup(4386,0.06,1.12)
# crowd walking in + plugging
for f in range(4300,4450,5): step(f,0.07,m.rng.uniform(-0.7,0.7),100,1500)
for t0 in (4300,4310,4320,4330,4336,4344,4350,4380,4384,4388,4392,4396,4400):
    plugin(t0+46,0.16); chargeup(t0+48,0.03,1+0.05*((t0//10)%5))
# RISE: count-up
for k,(a,b) in enumerate(((4532,4542),(4552,4566),(4579,4595))):
    for f in range(a,b,2): beep(f,0.03+0.01*k,700+k*250+(f-a)*15)
powerup(4552,0.1,1.4); lowhit(4579,0.4); warmsting(4579,0.28); cheer(m,4583,2.6,0.28)
# LIGHTS
x=tt(0.25); m.add(np.sin(2*np.pi*60*x)*np.exp(-x/0.1)*0.3,4612); hum(4612,2.0,0.03)
for k in range(6): chirp(4625+k*7,0.02,m.rng.uniform(-0.6,0.6))
# HITZERO
x=tt(1.0); m.add(np.sin(2*np.pi*880*x)*np.exp(-x/0.4)*0.0,4700)
for f in (4700,4712,4724,4736): beep(f,0.06,520)
deadsnd(4742,0.25); lowhit(4742,0.55)
x=tt(1.2); fq=200*np.exp(-x*1.2); m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*np.exp(-x/0.5)*0.14,4752)
# BLACK: silence, single far heartbeat
heart(4820,0.15)
# BED: morning
for k in range(14): chirp(int(4912+k*12+m.rng.uniform(-3,3)),0.03,m.rng.uniform(-0.7,0.7))
ding(m,4981,0.12,q=1568); chargeup(4983,0.08); harp(m,4986,0.07)
# NAP: street
x=tt((5155-5004)/30); m.add(lp(m.rng.normal(0,1,len(x)),500)*0.02,5004)
for k in range(10): chirp(int(m.rng.uniform(5010,5150)),0.022,m.rng.uniform(-0.7,0.7))
for f in range(5010,5150,10): step(f,0.08,0.1)
# TOAST
x=tt(0.3); m.add(np.sign(np.sin(2*np.pi*3*x))*0*x,5160)
x=tt(2.0); m.add(bp(noise(2.0),300,1200)*0.01,5170)   # toaster tick bed
for f in range(5170,5220,6): x=tt(0.02); m.add(bp(noise(0.02),3000,7000)*np.exp(-x/0.004)*0.05,f)
x=tt(0.04); m.add(bp(noise(0.04),800,5000)*np.exp(-x/0.008)*0.5,5221)  # spring clack
pop(m,5221,0.3); boing(m,5223,0.15); ding(m,5232,0.1,q=2093)
m.out=np.clip(m.out,-1.5,1.5)
m.save(S+'/full/full_sfx.wav')
print('ok',len(cuts))
