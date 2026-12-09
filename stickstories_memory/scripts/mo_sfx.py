import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-OpenMontage/9b81838b-da31-5453-85e1-c44f351c61c2/scratchpad')
from sfxlib import *
import wave
m=Mix(900,seed=11)
# night room tone (A + C), quieter in B
m.out+=lp(m.rng.normal(0,1,(m.N,2)),250)*0.035
def crackle(a,b,g=0.05,dens=0.5):
    for f in range(a,b):
        if m.rng.random()<dens:
            x=tt(0.02); m.add(bp(m.rng.normal(0,1,len(x)),1500,7000)*np.exp(-x/0.004)*g*m.rng.uniform(0.3,1),f+m.rng.random(),1,m.rng.uniform(-0.5,0.5))
def whoosh(f0,d=0.45,g=0.3):
    x=tt(d); m.add(bp(m.rng.normal(0,1,len(x)),400,4000)*np.sin(np.pi*x/d)**2*g,f0)
def fireup(f0,g=0.35):
    x=tt(0.6); m.add(lp(m.rng.normal(0,1,len(x)),900)*np.minimum(1,x/0.05)*np.exp(-x/0.25)*g,f0); crackle(f0,f0+20,0.12,0.9)
# scene A
fireup(0); boing(m,13,0.3); crackle(14,395,0.04,0.35)
voice(m,8,"bro",p=0.85,g=1.6); voice(m,44,"tomorrow we change our life",p=0.9,g=1.4)
x=tt(0.35); m.add(bp(m.rng.normal(0,1,len(x)),1500,7000)*np.sin(np.pi*x/0.35)*0.2,112)  # paper
for i in range(7): ding(m,128+i*22,0.12,1047*2**(i/12*2))
for i in range(7): pop(m,124+i*22,0.12)
# alarm set
for k in range(4):
    x=tt(0.03); m.add(np.sin(2*np.pi*2200*x)*np.exp(-x/0.008)*0.15,312+k*4)
x=tt(0.12); m.add(np.sin(2*np.pi*(600+800*x/0.12)*x)*np.exp(-x/0.06)*0.2,326)
ding(m,334,0.14,1568)
# unstoppable: epic chords + drums
def chord(f0,ns,d=1.2,g=0.05):
    for q in ns:
        x=tt(d); m.add(ss.sawtooth(2*np.pi*q*x)*np.minimum(1,x/0.03)*np.exp(-x/0.8)*g,f0)
for i,(f0,ns) in enumerate([(360,[131,165,196]),(372,[147,185,220]),(384,[175,220,262,349])]): chord(f0,ns)
for k in range(8):
    x=tt(0.1); m.add(lp(m.rng.normal(0,1,len(x)),200)*np.exp(-x/0.03)*0.5+np.sin(2*np.pi*55*x)*np.exp(-x/0.06)*0.4,360+k*4.5)
voice(m,362,"were gonna be unstoppable",p=0.9,g=1.6); cheer(m,378,1.0,0.15)
# lamp click
x=tt(0.04); m.add(bp(m.rng.normal(0,1,len(x)),2000,8000)*np.exp(-x/0.006)*0.6,394)
# scene B: alarm beeps
for f in range(410,566,8):
    if (f-410)//8%4<3:
        x=tt(0.09); m.add(np.sign(np.sin(2*np.pi*1046*x))*np.exp(-x/0.05)*0.12,f,1,-0.6)
voice(m,444,"ok motivation lets go",p=0.75,g=0.7)
# crickets at the note
for f in range(510,560,6):
    x=tt(0.05); m.add(np.sin(2*np.pi*4200*x)*(np.sin(2*np.pi*60*x)>0)*np.exp(-x/0.03)*0.05,f,1,0.6)
thud(m,566,0.6)  # slap the alarm
for f0 in [568,588,606]: thud(m,f0,0.35); x=tt(0.05); m.add(bp(m.rng.normal(0,1,len(x)),800,3000)*np.exp(-x/0.02)*0.3,f0)
whoosh(592,0.4,0.2); whoosh(612,0.4,0.2)
# birds in the morning
for k in range(6):
    x=tt(0.12); fq=2600+400*np.sin(2*np.pi*14*x); m.add(np.sin(2*np.pi*fq*x)*np.sin(np.pi*x/0.12)*0.05,616+k*6+(k%2)*3,1,0.5)
# scene C
whoosh(656,0.4,0.35); fireup(672); crackle(672,900,0.04,0.35)
voice(m,674,"bro",p=0.85,g=1.6); voice(m,704,"tomorrow we change our life",p=0.9,g=1.4)
wah(m,792,0.14)
o=m.out/(np.abs(m.out).max()*1.12)
# outro (same as the brain outro)
OUT=78; mo=Mix(OUT,seed=5)
x=tt(0.35); mo.add(bp(mo.rng.normal(0,1,len(x)),300,3000)*np.sin(np.pi*x/0.35)*0.25,0)
boing(mo,13,0.35); pop(mo,9,0.3); voice(mo,16,"part next follow",p=1.1)
jingle(mo,20,[(72,0.5),(76,0.5),(79,0.5),(84,1.5)],bpm=170,g=0.09)
x=tt(0.08); mo.add(lp(mo.rng.normal(0,1,len(x)),1500)*np.exp(-x/0.02)*0.4,42); ding(mo,46,0.22,1760); ding(mo,48,0.12,2637)
oo=mo.out/(np.abs(mo.out).max()*1.12)*0.7
full=np.clip(np.concatenate([o,oo]),-1,1)
with wave.open('/home/user/OpenMontage/projects/brain/assets/sfx_moti_full.wav','wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((full*32767).astype(np.int16).tobytes())
print(len(full)/SR)
