import sys; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from sfxlib import *
S1,S2,S3,S4,OUT,T=0,210,420,630,900,1110
m=Mix(T)
def beep(f0,g=0.08,q=2093):
    x=tt(0.07); m.add(np.sign(np.sin(2*np.pi*q*x))*np.exp(-x/0.05)*g*0.6+np.sin(2*np.pi*q*x)*g*0.4,f0,1,0.0)
def alarm(a,b,g=0.08):
    for k in range(a,b,9):
        if ((k-a)//9)%4!=3: beep(k,g)
def step(f0,g=0.10):
    x=tt(0.08); m.add(lp(rng.normal(0,1,len(x)),900)*np.exp(-x/0.02)*g,f0,1,0.0)
def whoosh(f0,g=0.18,d=0.35):
    x=tt(d); m.add(bp(rng.normal(0,1,len(x)),400,3000)*np.sin(np.pi*x/d)**2*g,f0)
def noise_bed(a,b,lo,hi,g):
    x=tt((b-a)/30); env=np.minimum(1,np.minimum(x/0.3,(x[-1]-x)/0.3+1e-3)); m.add(bp(rng.normal(0,1,len(x)),lo,hi)*env*g,a)
def snap(f0,g=0.3):
    x=tt(0.12); m.add(bp(rng.normal(0,1,len(x)),1500,6000)*np.exp(-x/0.02)*g,f0)
def thunder(f0,g=0.5):
    x=tt(2.0); m.add(lp(rng.normal(0,1,len(x)),180)*np.exp(-x/0.7)*(1+0.5*np.sin(2*np.pi*3*x))*g,f0)
# scene 1
alarm(0,44); alarm(0,24,0.06)
thud(m,44,0.35); thud(m,24,0.2)
voice(m,40,"ok.",p=0.8); lowvoice(m,52,"5 more minutes.",rate=0.8)
voice(m,102,"i've been up since 4.",p=1.15,rate=1.3)
noise_bed(100,205,80,400,0.05)  # snore
for k in range(0,630+190,8): step(k,0.07)                     # obsessed running (per 15 -> ~7.5)
for k in range(112,200,11): step(k,0.08)                       # disciplined walks out
for k in range(S2,S4+140,10): step(k,0.07)                     # disciplined running
# scene cuts
for c in (S2,S3,S4): whoosh(c-4,0.2); pop(m,c+2,0.2)
# scene 2: rain
noise_bed(S2,S3,1500,7000,0.09); thunder(S2+90,0.6)
lowvoice(m,S2+32,"not today.",rate=0.8)
voice(m,S2+72,"ok.",p=0.8)
voice(m,S2+112,"PERFECT weather.",p=1.25,rate=1.2,g=1.2)
# scene 3
for k in range(S3+10,S3+200,14): m.add(blip(1400,0.05),k)
noise_bed(S3,S4,60,300,0.06)   # tire drag rumble
lowvoice(m,S3+22,"one more motivation video, then i start.",rate=1.3)
voice(m,S3+62,"i stopped counting.",p=1.1,rate=1.2)
# scene 4
alarm(S4+4,S4+132)
voice(m,S4+22,"this time for real.",p=0.95)
thud(m,S4+132,0.35); lowvoice(m,S4+148,"5 more minutes.",rate=0.8); noise_bed(S4+176,OUT,80,400,0.05)
snap(S4+62); whoosh(S4+120,0.2); pop(m,S4+140,0.2)
snap(S4+92,0.25); ding(m,S4+152,0.18); voice(m,S4+170,"nice.",p=0.85)
whoosh(S4+196,0.25,0.5); pop(m,S4+214,0.2)
# outro
for k in (OUT+6,OUT+30,OUT+54): pop(m,k,0.25)
harp(m,OUT+90,0.07)
m.save('/tmp/claude-0/s/886431615016/scratchpad/mdo_sfx.wav')
print("ok")
