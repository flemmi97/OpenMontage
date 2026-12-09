import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-OpenMontage/9b81838b-da31-5453-85e1-c44f351c61c2/scratchpad')
from sfxlib import *
import wave
T=666; m=Mix(T,seed=21)
mm=lambda n:440*2**((n-69)/12)
def noise(d): return m.rng.normal(0,1,int(SR*d))
def step(f0,g=0.18,pan=0): x=tt(0.07); m.add(bp(noise(0.07),150,1800)*np.exp(-x/0.018)*g,f0,1,pan)
def scuff(f0,g=0.22): x=tt(0.16); m.add(bp(noise(0.16),900,5000)*np.sin(np.pi*x/0.16)*g,f0)
def whoosh(f0,d=0.35,g=0.25): x=tt(d); m.add(bp(noise(d),400,4000)*np.sin(np.pi*x/d)**2*g,f0)
def stab(f0,notes,d=0.16,g=0.05,pan=0):
    for q in notes:
        x=tt(d); s=ss.sawtooth(2*np.pi*mm(q)*x*(1+0.004*np.sin(2*np.pi*5.5*x)))+0.5*ss.square(2*np.pi*mm(q)*x)
        m.add(lp(s,2200)*np.minimum(1,x/0.01)*np.exp(-x/0.09)*g,f0,1,pan)
def bass(f0,n,d=0.22,g=0.22): x=tt(d); m.add(lp(ss.sawtooth(2*np.pi*mm(n)*x),500)*np.exp(-x/0.12)*g,f0)
def lead(f0,n,d,g=0.05): x=tt(d); s=ss.sawtooth(2*np.pi*mm(n)*x*(1+0.006*np.sin(2*np.pi*6*x))); m.add(lp(s,2600)*np.minimum(1,x/0.04)*np.minimum(1,(d-x)/0.06)*g,f0,1,0.2)
def kick(f0,g=0.5): x=tt(0.25); m.add(np.sin(2*np.pi*(50+90*np.exp(-x/0.03))*x)*np.exp(-x/0.12)*g,f0)
def hat(f0,g=0.06): x=tt(0.05); m.add(bp(noise(0.05),7000,14000)*np.exp(-x/0.012)*g,f0,1,0.3)
def clap(f0,g=0.18): x=tt(0.12); m.add(bp(noise(0.12),1200,5000)*np.exp(-x/0.03)*g,f0)
def coo(f0,g=0.14): x=tt(0.5); fq=330+40*np.sin(2*np.pi*3*x); m.add(lp(np.sin(2*np.pi*np.cumsum(fq)/SR)*(0.6+0.4*np.sin(2*np.pi*9*x)),900)*np.sin(np.pi*x/0.5)*g,f0)
def chirp(f0,g=0.05): x=tt(0.08); m.add(np.sin(2*np.pi*(3000+2000*x/0.08)*x)*np.sin(np.pi*x/0.08)*g,f0)
# day ambience
amb=lp(m.rng.normal(0,1,(m.N,2)),400)*0.03; m.out+=amb*np.clip(1-np.maximum(0,(m.fr-346))/20,0.4,1)[:,None]
for k in range(8): chirp(4+k*16,0.03)
# walk in
for k in range(5): step(2+k*9,0.16,-0.3); step(6+k*9,0.16,0.3)
for f0 in [46,66,84,99,104]: scuff(f0); step(f0+6,0.2)
voice(m,48,"oh sorry",p=0.85,g=1.2); lowvoice(m,60,"sorry",g=1.6); voice(m,96,"haha",p=1.1,g=1.0); lowvoice(m,100,"hehe",g=1.3)
x=tt(0.06); 
for k in range(3): m.add(np.sin(2*np.pi*4200*x)*np.exp(-x/0.03)*0.05,120+k*5,1,0.5)  # awkward cricket
# spotlight clunk + rose
thud(m,133,0.6); x=tt(0.05); m.add(bp(noise(0.05),2000,8000)*np.exp(-x/0.008)*0.5,133); ding(m,141,0.15,2093); ding(m,144,0.1,2637)
# tango 146..258 at 120bpm (15 frames/beat)
B=15; t0=146
for bar in range(8):
    b0=t0+bar*4*B
    if b0>=258: break
    ch=[57,60,64] if bar%2==0 else [56,59,62,64]; root=45 if bar%2==0 else 40
    for k in range(4):
        if b0+k*B<258: stab(b0+k*B,ch,g=0.06 if k in (0,2) else 0.04)
    bass(b0,root); bass(b0+1.5*B,root+7,0.15,0.16); bass(b0+2*B,root+12,0.2,0.18)
    mel=[(76,1),(74,0.5),(72,0.5),(71,1),(69,1)] if bar%2==0 else [(71,1.5),(72,0.5),(74,1),(76,1)]
    p=0
    for n,d in mel:
        if b0+p*B<222: lead(b0+p*B,n,d*0.5*0.95)
        p+=d
stab(228,[45,57,60,64,69],0.6,0.07); x=tt(1.2); m.add(bp(noise(1.2),5000,12000)*np.exp(-x/0.4)*0.12,228)   # dip sting
whoosh(222,0.4,0.2)
# disco 262..346
whoosh(256,0.4,0.3)
for k in range(6): kick(262+k*15); clap(262+k*15+15 if k%2==0 else 0,0) 
for k in range(6):
    if k%2==1: clap(262+k*15)
    hat(262+k*15+7.5)
    for j in range(2): bass(262+k*15+j*7.5,40+12*j,0.1,0.2)
    if k%2==0: stab(262+k*15+7.5,[64,67,71],0.1,0.035)
# record scratch into 6 hours later
x=tt(0.4); m.add(bp(noise(0.4),300,3000)*np.sin(2*np.pi*(8-15*x)*x)*np.exp(-x/0.15)*0.5,343)
# night: crickets
for f0 in range(352,T,7):
    if (f0//7)%5<3: x=tt(0.05); m.add(np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*55*x)>0)*np.exp(-x/0.03)*0.035,f0,1,0.6)
for f0 in [370,382,398,410,426]: scuff(f0,0.16)
lowvoice(m,372,"please",rate=0.7,g=1.2); lowvoice(m,386,"i beg you",rate=0.7,g=1.4)
# pigeon
for f0 in range(448,546,4): x=tt(0.03); m.add(bp(noise(0.03),2500,7000)*np.exp(-x/0.006)*0.05,f0,1,(f0-500)/60)
coo(476); coo(490,0.1)
ding(m,498,0.16,1568); ding(m,500,0.16,2093)
for k in range(4): step(526+k*4,0.15,-0.4); step(528+k*4,0.15,0.4)
whoosh(548,0.4,0.3)
thud(m,560,1.0); x=tt(0.15); m.add(lp(noise(0.15),3000)*np.exp(-x/0.03)*0.6,560); boing(m,562,0.35)
for k in range(10): chirp(570+k*3.5,0.04)
thud(m,572,0.4)
# tango ending "da-dum"
stab(586,[45,57,60,64],0.12,0.08); stab(598,[45,52,57,64,69],0.25,0.09); bass(598,33,0.4,0.3)
o=m.out/(np.abs(m.out).max()*1.12)
fade=np.clip((T-m.fr)/14,0,1)[:,None]**0.5; o=o*np.maximum(fade,0.2)
with wave.open('/home/user/OpenMontage/projects/brain/assets/sfx_walk.wav','wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((np.clip(o,-1,1)*32767).astype(np.int16).tobytes())
print(len(o)/SR)
