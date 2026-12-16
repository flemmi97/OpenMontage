import sys,json,re; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from sfxlib import *
S0='/tmp/claude-0/s/886431615016/scratchpad'
W=json.load(open(S0+'/mo/words.json')); MW=[(round(x['s']*30),round(x['e']*30)) for x in W]
Wf=lambda i: MW[i][0]
END0=MW[-1][1]+14; T=END0+75; m=Mix(T,seed=9)
src=open('/home/user/OpenMontage/remotion-composer/projects/phone/Monster.tsx').read()
SH=[(k,int(v)) for k,v in re.findall(r'\["(\w+)", (-?\d+)\]',re.search(r'const SHOTS[^=]*=\s*\[(.*?)\];',src,re.S).group(1))]
def noise(d): return m.rng.normal(0,1,int(SR*d))
def whoosh(f0,d=0.35,g=0.25,a=400,b=4000,pan=0): x=tt(d); m.add(bp(noise(d),a,b)*np.sin(np.pi*x/d)**2*g,f0,1,pan)
def lowhit(f0,g=0.5): x=tt(1.4); m.add(np.sin(2*np.pi*45*x)*np.exp(-x/0.45)*g,f0); m.add(lp(noise(1.4),250)*np.exp(-x/0.25)*g*0.5,f0)
def drone(f0,d,g=0.06,q=55): x=tt(d); s=(np.sin(2*np.pi*q*x)+0.5*np.sin(2*np.pi*q*1.5*x*1.003)+0.3*np.sin(2*np.pi*q*2.01*x))*np.minimum(1,x/1.5)*np.minimum(1,(d-x)/0.8); m.add(s*g,f0)
def knock(f0,g=0.6): x=tt(0.25); m.add((np.sin(2*np.pi*110*x)*np.exp(-x/0.05)+lp(noise(0.25),1200)*np.exp(-x/0.02)*0.8)*g,f0)
def stomp(f0,g=0.5): x=tt(0.9); m.add((np.sin(2*np.pi*38*x)*np.exp(-x/0.25)+lp(noise(0.9),180)*np.exp(-x/0.12)*0.6)*g,f0)
def sting(f0,g=0.3): x=tt(2.2); s=sum(np.sin(2*np.pi*q*x)*a for q,a in ((146.8,0.5),(155.6,0.45),(207.7,0.35),(311.1,0.25))); m.add(s*np.minimum(1,x/0.01)*np.exp(-x/0.8)*g,f0)
def creak(f0,d,g=0.12): x=tt(d); fq=70+25*np.sin(2*np.pi*0.8*x); s=ss.sawtooth(2*np.cumsum(fq)*np.pi/SR)*(0.6+0.4*np.sin(2*np.pi*13*x))*np.minimum(1,x/0.2)*np.minimum(1,(d-x)/0.3); m.add(lp(s,900)*g,f0)
def wind(f0,d,g=0.05): x=tt(d); m.add(bp(noise(d),200,1200)*np.minimum(1,x/1.0)*np.minimum(1,(d-x)/1.0)*(1+0.3*np.sin(2*np.pi*0.2*x))*g,f0)
def tick(f0,g=0.1): x=tt(0.03); m.add(bp(noise(0.03),2000,6000)*np.exp(-x/0.004)*g,f0)
def clunk(f0,g=0.25): x=tt(0.3); m.add((bp(noise(0.3),300,2500)*np.exp(-x/0.03)+np.sin(2*np.pi*90*x)*np.exp(-x/0.08))*g,f0)
def breath(f0,d=1.4,g=0.12): x=tt(d); m.add(bp(noise(d),150,700)*np.sin(np.pi*x/d)**1.5*g,f0)
def scrape(f0,d=0.6,g=0.2): x=tt(d); m.add(bp(noise(d),600,3000)*(0.6+0.4*np.sin(2*np.pi*31*x))*np.sin(np.pi*x/d)*g,f0)
def heart(f0,g=0.35):
    for o in (0,7): x=tt(0.18); m.add(np.sin(2*np.pi*48*x)*np.exp(-x/0.06)*g*(1 if o==0 else 0.7),f0+o)
def boxtone(f0,d,q,g=0.04): x=tt(d); m.add(np.sin(2*np.pi*q*x)*np.exp(-x/0.6)*g*(1+0.3*np.sin(2*np.pi*5*x)),f0)
cut={k:(0 if i==0 else END0 if i<0 else Wf(i)-3) for k,i in SH}
for k,s in list(cut.items())[1:]:
    if k!='END': whoosh(s-5,0.28,0.06,300,2500)
wind(0,END0/30,0.04); drone(0,END0/30,0.035,41)
for k in range(5): tick(k*15,0.08)
clunk(Wf(5),0.3); sting(Wf(5),0.15)
lowhit(Wf(13),0.5); sting(Wf(15),0.28)
# lights out
for k in range(10): clunk(Wf(24)+k*4,0.12)
for k in range(10): stomp(cut['WALK']+round(k*31.43),0.45)
for k in range(3): knock(Wf(38)+4+k*9,0.5)
creak(cut['NOBODY']+6,1.6,0.1)
boxtone(cut['PETERS'],1.5,523,0.05); boxtone(cut['LEE'],1.5,659,0.05); clunk(cut['MAYOR']+20,0.35)
def _smw(x): x=max(0,min(1,x)); return x*x*(3-2*x)
for kk in range(1,6):
    tgt=2.2*kk; fr=next(q for q in range(0,106) if 11.22*_smw(q/105)>=tgt); stomp(cut['WIN']+fr,0.35)
for i in (130,131,132): knock(Wf(i),0.9); lowhit(Wf(i),0.15)
for k in range(10): heart(cut['RULE1']+k*22,0.25)
lowhit(Wf(156),0.3); creak(Wf(156)+6,1.3,0.13)
sting(Wf(160),0.35); lowhit(Wf(160),0.55); breath(Wf(163),1.6,0.14); breath(Wf(176),1.6,0.1)
breath(cut['WHISPER'],2.4,0.08); sting(Wf(192),0.3)
whoosh(Wf(197),0.5,0.15); sting(Wf(200),0.35); lowhit(Wf(200),0.4)
for k in range(6): heart(cut['SMILE']+k*20,0.3)
drone(Wf(220),12,0.05,49)
lowhit(Wf(268),0.45); sting(Wf(270),0.25)
breath(Wf(278),1.8,0.12); scrape(Wf(289)+2,0.6,0.35); lowhit(Wf(294),0.3)
creak(Wf(305),1.5,0.12); m.add(np.zeros(1),0)
x=tt(0.4); m.add((lp(noise(0.4),900)*np.exp(-x/0.06)+np.sin(2*np.pi*70*x)*np.exp(-x/0.15))*0.9,Wf(307)+12)
clunk(END0+26,0.3); sting(END0+27,0.3); lowhit(END0+48,0.35)
m.save(S0+'/mo/sfx/sfx.wav'); print(T)
