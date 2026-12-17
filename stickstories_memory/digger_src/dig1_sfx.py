import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-OpenMontage/9b81838b-da31-5453-85e1-c44f351c61c2/scratchpad')
from sfxlib import *
T=640; m=Mix(T,seed=71)
# outdoor ambience: wind + birds (fade down when dark)
env=np.ones(m.N); env[int(SR*10.5):]=np.linspace(1,0.35,m.N-int(SR*10.5))
m.out+=lp(m.rng.normal(0,1,(m.N,2)),400)*0.03*env[:,None]
for f in [20,70,130,190,240]:
    for k in range(3):
        x=tt(0.09); m.add(np.sin(2*np.pi*(3200+800*np.sin(2*np.pi*12*x))*x)*np.sin(np.pi*x/0.09)*0.03,f+k*4,1,0.6)
# pick impacts
n=1
while True:
    f=int(round(24*(n-0.55)))
    if f>=299: break
    x=tt(0.35); m.add(lp(m.rng.normal(0,1,len(x)),900)*np.exp(-x/0.06)*0.5,f)
    x=tt(0.12); m.add(bp(m.rng.normal(0,1,len(x)),2000,6000)*np.exp(-x/0.02)*0.12,f+1)
    x=tt(0.3); m.add(bp(m.rng.normal(0,1,len(x)),300,2500)*np.sin(np.pi*x/0.3)*0.08,f-8)  # swoosh
    n+=1
voice(m,162,"theres no gold here man",p=0.85,g=0.8)
# clink!
ding(m,299,0.3,2093); ding(m,300,0.18,3136)
x=tt(0.35); m.add(lp(m.rng.normal(0,1,len(x)),900)*np.exp(-x/0.06)*0.5,299)
# paper rustle
for f in (330,338):
    x=tt(0.3); m.add(bp(m.rng.normal(0,1,len(x)),1500,7000)*np.sin(np.pi*x/0.3)*0.18,f)
# ominous drone for the note
x=tt(4.0); env2=np.minimum(1,x/0.6)*np.minimum(1,(4.0-x)/0.8)
m.add((np.sin(2*np.pi*55*x)+0.6*np.sin(2*np.pi*82.5*x)+0.3*np.sin(2*np.pi*110.7*x))*env2*0.12,370)
x=tt(1.5); m.add(np.sin(2*np.pi*65*x)*np.exp(-x/0.5)*0.35,372)
# choice pops, follow
pop(m,500,0.3); pop(m,510,0.25); pop(m,518,0.25)
ding(m,560,0.18,1568); ding(m,563,0.12,2349)
m.save('/home/user/OpenMontage/projects/digger/assets/sfx_day1.wav'); print('ok')
