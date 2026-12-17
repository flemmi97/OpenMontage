import sys; sys.path.insert(0, sys.argv[1])
from sfxlib import *
T=390; m=Mix(T,5)
mm=lambda n:440*2**((n-69)/12)
beat=13/24  # 24 beats over 13 s -> seamless loop
def bell(n,d=1.0,g=0.07):
    x=tt(d); q=mm(n); return (np.sin(2*np.pi*q*x)+0.35*np.sin(2*np.pi*q*3.01*x)*np.exp(-x/0.15)+0.2*np.sin(2*np.pi*q*2*x))*np.minimum(1,x/0.004)*np.exp(-x/0.45)*g
def pad(ch,d,g=0.035):
    x=tt(d); s=sum(np.sin(2*np.pi*mm(n)*x*(1+0.002*np.sin(2*np.pi*0.7*x+k))) for k,n in enumerate(ch))
    return lp(s,2000)*np.minimum(1,x/0.3)*np.minimum(1,(d-x)/0.3)*g
prog=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59],[53,57,60,64],[55,59,62,65]]
mel=[76,79,81,79, 74,76,79,76, 72,74,77,74, 71,72,76,79, 81,79,76,74, 79,77,74,71]
def music_gain(fr):
    if 176<=fr<206: return 0.0
    return 1.0
for b in range(24):
    fr=b*beat*30
    g=music_gain(fr)
    if g==0: continue
    m.add(bell(mel[b],0.9,0.06),fr,1,0.25*((b%2)*2-1))
    if b%2==0: m.add(bell(mel[b]-12,0.8,0.035),fr+beat*15,1,-0.2)
    x=tt(0.3); m.add(lp(np.sin(2*np.pi*mm(prog[b//4][0]-12)*x)*np.exp(-x/0.18)*0.16,600),fr)
for i,ch in enumerate(prog):
    fr=i*4*beat*30
    if 140<=fr<206: 
        m.add(pad(ch,(176-fr)/30 if fr<176 else 0.1),fr); continue
    m.add(pad(ch,4*beat),fr)
def boop(f0,q=520,g=0.5):
    x=tt(0.18); m.add(np.sin(2*np.pi*np.cumsum(q*(1-0.45*x/0.18))/SR)*np.exp(-x/0.06)*g,f0)
def squish(f0,g=0.4,dur=0.8,q=110):
    x=tt(dur); s=np.sin(2*np.pi*np.cumsum(q*(1+0.25*np.sin(2*np.pi*7*x)*np.exp(-x/0.25)))/SR)*np.exp(-x/0.25)
    s+=lp(rng.normal(0,1,len(x)),700)*np.exp(-x/0.08)*0.3; m.add(s*g,f0)
boop(12); squish(12,0.4)
boop(92,560,0.6); squish(92,0.55,1.0,95)
boop(180,480,0.6)
x=tt(0.75); m.add(lp(rng.normal(0,1,len(x)),180)*np.minimum(1,x/0.6)*0.6,180)  # rumble build
x=tt(0.7); m.add(np.sin(2*np.pi*np.cumsum(200+700*x/0.7)/SR)*np.minimum(1,x/0.5)*0.12,180)  # rising squeak
boing(m,202,0.6); squish(202,0.5,0.6,140)
x=tt(0.7); m.add(bp(rng.normal(0,1,len(x)),600,5000)*np.sin(np.pi*x/0.7)*0.45,203,1,0.6)  # whoosh
thud(m,232,0.25); ding(m,236,0.12,2093)
cheer(m,214,1.6,0.12)
for k,q in enumerate([660,880,990,880]): m.add(blip(q,0.25),216+k*4,1,-0.4); m.add(blip(q*1.12,0.25),218+k*4,1,0.4)
x=tt(0.12); m.add(lp(ss.sawtooth(2*np.pi*170*x)*np.exp(-x/0.05),1200)*0.18,240)  # hmph
x=tt(0.5); m.add(lp(ss.sawtooth(2*np.pi*160*x)*np.exp(-x/0.15),900)*0.15,250)
for f0 in (340,356):  # dun dun
    x=tt(0.5); m.add(lp(ss.sawtooth(2*np.pi*mm(38 if f0==340 else 37)*x),500)*np.exp(-x/0.3)*0.35,f0)
m.save(sys.argv[2])
