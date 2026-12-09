import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-OpenMontage/9b81838b-da31-5453-85e1-c44f351c61c2/scratchpad')
from sfxlib import *
m=Mix(930)
m.out+=lp(m.rng.normal(0,1,(m.N,2)),300)*0.04
for f in range(0,650,15):
    x=tt(0.025); m.add(bp(m.rng.normal(0,1,len(x)),3000,7000)*np.exp(-x/0.004)*(0.06 if f<530 else 0.12),f,1,0.5)
# pencil scratches
def scratch(a,b,g=0.06,sp=6):
    for f in range(a,b,sp):
        x=tt(0.12); m.add(bp(m.rng.normal(0,1,len(x)),2500,8000)*np.sin(np.pi*x/0.12)*g,f,1,0.2)
scratch(40,110,0.04,9); scratch(530,664,0.08,3)
pop(m,0); boing(m,14); thud(m,32,0.3)
x=tt(0.4); m.add(bp(m.rng.normal(0,1,len(x)),1500,7000)*np.sin(np.pi*x/0.4)*0.2,20)  # paper flip
voice(m,124,"ooh! i know this!"); harp(m,190)
jingle(m,200,[(72,0.5),(72,0.5),(76,0.5),(79,1),(77,0.5),(76,0.5),(74,1),(72,0.5),(74,0.5),(76,0.5),(72,1.5)],bpm=160)
wah(m,300); voice(m,334,"no wait. this one!"); harp(m,394)
x=tt(0.5); m.add(np.sin(2*np.pi*(700+300*np.sin(2*np.pi*3*x))*x)*np.sin(np.pi*x/0.5)*0.12,420)  # meow-ish
x=tt(0.4); m.add(bp(m.rng.normal(0,1,len(x)),2000,9000)*np.exp(-x/0.08)*0.6,472)  # crash
for k in range(5): ding(m,476+k*2,0.05,2500+k*400)
# loading beeps, error buzz
for f in range(534,600,10):
    x=tt(0.05); m.add(np.sin(2*np.pi*880*x)*np.exp(-x/0.02)*0.1,f)
x=tt(0.6); m.add(lp(np.sign(np.sin(2*np.pi*110*x)),2000)*np.exp(-x/0.3)*0.15,600); voice(m,600,"error 404 answer not found")
# school bell, teacher, head thud
x=tt(1.6); m.add((np.sign(np.sin(2*np.pi*900*x))*0.3+np.sin(2*np.pi*1350*x)*0.3)*(np.sin(2*np.pi*25*x)>0)*np.exp(-x/0.8)*0.15,650)
lowvoice(m,664,"pencils down."); thud(m,680,0.6)
x=tt(0.5); m.add(bp(m.rng.normal(0,1,len(x)),1500,7000)*np.sin(np.pi*x/0.5)*0.2,720)
# eureka
ding(m,746,0.25,1568); cheer(m,748,1.8,0.2)
for k,q in enumerate([523,659,784,1047]):
    x=tt(2.0); m.add(np.sin(2*np.pi*q*x)*np.minimum(1,x/0.2)*np.exp(-x/1)*0.06,748+k*2)
voice(m,750,"oh!! mitochondria!!",p=1.2,g=1.3); wah(m,800,0.12)
x=tt(1.5); m.add(np.sin(2*np.pi*65*x)*np.exp(-x/0.5)*0.35,830)
m.save("/home/user/OpenMontage/projects/brain/assets/sfx_exam.wav"); print("ok")
