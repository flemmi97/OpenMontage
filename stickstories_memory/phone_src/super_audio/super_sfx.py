import sys,json,re; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from sfxlib import *
S0='/tmp/claude-0/s/886431615016/scratchpad'
W=json.load(open(S0+'/sp2/words.json')); O=json.load(open(S0+'/sp/words.json'))
OW=[x['s'] for x in O]; NW=[x['s'] for x in W]
def remap(s):
    if s<=OW[0]: return s
    for i in range(len(OW)-1):
        if s<OW[i+1]: a,b=OW[i],OW[i+1]; return NW[i]+(NW[i+1]-NW[i])*(s-a)/max(1e-3,b-a)
    return NW[-1]+(s-OW[-1])
F=lambda s: round(remap(s)*30)
T=F(116.0); m=Mix(T,seed=5)
src=open('/home/user/OpenMontage/remotion-composer/projects/phone/Super.tsx').read()
SH=[(k,float(v)) for k,v in re.findall(r'\["(\w+)", ([\d.]+)\]',re.search(r'const SHOTS[^=]*=\s*\[(.*?)\];',src,re.S).group(1))]
def noise(d): return m.rng.normal(0,1,int(SR*d))
def whoosh(f0,d=0.35,g=0.25,a=400,b=4000,pan=0): x=tt(d); m.add(bp(noise(d),a,b)*np.sin(np.pi*x/d)**2*g,f0,1,pan)
def step(f0,g=0.12,lo=150,hi=1800): x=tt(0.07); m.add(bp(noise(0.07),lo,hi)*np.exp(-x/0.018)*g,f0)
def chirp(f0,g=0.03,pan=0): x=tt(0.09); fq=3800+1500*np.sin(np.pi*x/0.09); m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*np.sin(np.pi*x/0.09)*g,f0,1,pan)
def lowhit(f0,g=0.5): x=tt(1.0); m.add(np.sin(2*np.pi*55*x)*np.exp(-x/0.35)*g,f0); m.add(lp(noise(1.0),300)*np.exp(-x/0.2)*g*0.5,f0)
def drone(f0,d,g=0.06,q=55): x=tt(d); s=(np.sin(2*np.pi*q*x)+0.5*np.sin(2*np.pi*q*1.5*x)+0.3*np.sin(2*np.pi*q*2.01*x))*np.minimum(1,x/1.0)*np.minimum(1,(d-x)/0.5); m.add(s*g,f0)
def powerdown(f0,g=0.15,d=1.2): x=tt(d); fq=440*np.exp(-x*1.6); m.add((np.sin(2*np.cumsum(fq)*np.pi/SR)+0.3*np.sin(4*np.cumsum(fq)*np.pi/SR))*np.minimum(1,x/0.05)*np.minimum(1,(d-x)/0.3)*g,f0)
def powerup(f0,g=0.12,d=1.2): x=tt(d); fq=110*np.exp(x*1.6); m.add((np.sin(2*np.cumsum(fq)*np.pi/SR)+0.3*np.sin(4*np.cumsum(fq)*np.pi/SR))*np.minimum(1,x/0.2)*np.minimum(1,(d-x)/0.1)*g,f0)
def heart(f0,g=0.35):
    for o in (0,7): x=tt(0.18); m.add(np.sin(2*np.pi*48*x)*np.exp(-x/0.06)*g*(1 if o==0 else 0.7),f0+o)
def sting(f0,g=0.3): x=tt(1.8); s=sum(np.sin(2*np.pi*q*x)*a for q,a in ((146.8,0.5),(174.6,0.4),(207.7,0.35),(293.7,0.25))); m.add(s*np.minimum(1,x/0.01)*np.exp(-x/0.7)*g,f0)
def warmsting(f0,g=0.25): x=tt(2.5); s=sum(np.sin(2*np.pi*q*x)*a for q,a in ((261.6,0.5),(329.6,0.4),(392,0.35),(523.3,0.25))); m.add(s*np.minimum(1,x/0.03)*np.exp(-x/1.0)*g,f0)
def zap(f0,g=0.14): x=tt(0.35); fq=2400*np.exp(-x*6)+300; m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*np.exp(-x/0.15)*g,f0); m.add(bp(noise(0.35),3000,9000)*np.exp(-x/0.08)*g*0.6,f0)
def laser(f0,d,g=0.07): x=tt(d); s=ss.sawtooth(2*np.pi*(190+15*np.sin(2*np.pi*9*x))*x)*np.minimum(1,x/0.04)*np.minimum(1,(d-x)/0.08); m.add(lp(s,2500)*g,f0); m.add(bp(noise(d),4000,9000)*np.minimum(1,x/0.04)*np.minimum(1,(d-x)/0.08)*g*0.25,f0)
def crowd(f0,d,g=0.06,lo=300,hi=2500):
    x=tt(d); env=np.minimum(1,x/0.6)*np.minimum(1,(d-x)/0.6)*(1+0.25*np.sin(2*np.pi*0.7*x)); m.add(bp(noise(d),lo,hi)*env*g,f0)
def creak(f0,d,g=0.12): x=tt(d); fq=70+25*np.sin(2*np.pi*0.8*x); s=ss.sawtooth(2*np.cumsum(fq)*np.pi/SR)*(0.6+0.4*np.sin(2*np.pi*13*x))*np.minimum(1,x/0.2)*np.minimum(1,(d-x)/0.3); m.add(lp(s,900)*g,f0)
def wind(f0,d,g=0.12): x=tt(d); m.add(bp(noise(d),250,1800)*np.minimum(1,x/0.3)*np.minimum(1,(d-x)/0.3)*g,f0)
def tick(f0,g=0.12): x=tt(0.03); m.add(bp(noise(0.03),2000,6000)*np.exp(-x/0.004)*g,f0)
def fallwh(f0,d=0.7,g=0.06): x=tt(d); fq=1400*np.exp(-x*1.5); m.add(np.sin(2*np.cumsum(fq)*np.pi/SR)*np.minimum(1,x/0.05)*g,f0)
# cut whooshes
for k,s in SH[1:]: whoosh(F(s)-5,0.28,0.09,300,3000)
# HOOK
crowd(0,2.8,0.05,500,3500); powerup(F(0.3),0.09,1.4); cheer(m,F(1.2),1.4,0.12)
# CANDLE / boom
whoosh(F(5.7),0.4,0.25,200,2500); lowhit(F(6.45),0.6); ding(m,F(6.45),0.15,1319); [pop(m,F(6.45)+k*3,0.12) for k in range(6)]; cheer(m,F(6.6),1.5,0.16)
wind(F(7.05),1.4,0.16)
zap(F(8.52)); pop(m,F(8.6),0.1)
laser(F(10.3),1.7,0.06); x=tt(1.6); m.add(bp(noise(1.6),3000,8000)*np.minimum(1,x/0.1)*0.04,F(10.5))
whoosh(F(12.3),0.6,0.15); whoosh(F(13.4),0.8,0.12); harp(m,F(13.9),0.05)
crowd(F(14.6),3.1,0.03,200,1200); [tick(F(16.0)+k*8,0.09) for k in range(6)]
# FINN bday + nothing
whoosh(F(20.8),0.45,0.22,200,2500); [chirp(F(22.0)+k*11,0.025,(-1)**k*0.4) for k in range(7)]
[tick(F(23.7)+k*15,0.1) for k in range(6)]; ding(m,F(25.25),0.18,1568)
cheer(m,F(26.9),1.6,0.1)
for k in range(4): whoosh(F(28.9)+k*12,0.5,0.12)
for k in range(8): step(F(31.5)+k*12,0.06)
# training
thud(m,F(40.35),0.4); drone(F(41.15),3.8,0.03,70); m.add(np.sign(np.sin(2*np.pi*392*tt(0.5)))*0.06,F(43.1)); m.add(np.sign(np.sin(2*np.pi*330*tt(0.4)))*0.06,F(43.3))
for k in range(14): step(F(41.3)+k*7,0.1)
for k in range(16): step(F(45.9)+k*4,0.09,300,3000)
ding(m,F(47.9),0.2,1760); whoosh(F(49.1),0.8,0.1)
# HERO GAMES
crowd(F(51.0),9.7,0.07,300,3000)
for k in range(3): pop(m,F(51.5)+k*30,0.15); ding(m,F(51.6)+k*30,0.05,2093)
laser(F(56.35),0.65,0.06); zap(F(57.0)); zap(F(57.3)); zap(F(57.6)); cheer(m,F(59.1),1.6,0.18)
# eclipse
drone(F(60.8),8.5,0.06,41); powerdown(F(61.0),0.06,3.0); lowhit(F(63.4),0.45); sting(F(64.36),0.28)
for k in range(5): powerdown(F(67.95)+k*2,0.07,0.8)
for k in range(5): fallwh(F(69.1)+k*3,0.7,0.05); thud(m,F(69.1)+k*3+22,0.4)
zap(F(71.0),0.08); zap(F(71.8),0.06)
crowd(F(72.8),3.6,0.02,200,1000)
creak(F(77.6),4.0,0.12); lowhit(F(78.2),0.4); crowd(F(80.6),2.4,0.09,600,4000)
for k in range(5): heart(F(85.5)+k*24,0.3)
for k in range(8): step(F(90.65)+k*5,0.14,100,1500)
thud(m,F(92.06),0.5); creak(F(92.3),4.4,0.08); drone(F(92.3),4.5,0.04,49)
warmsting(F(96.9),0.3); powerup(F(96.9),0.08,1.5)
warmsting(F(104.9),0.18)
for k in range(10): thud(m,F(107.6)+k*15,0.12)
whoosh(F(113.0),1.0,0.15); harp(m,F(113.2),0.05)
m.save(S0+'/sp2/sfx/sfx.wav'); print(T)
