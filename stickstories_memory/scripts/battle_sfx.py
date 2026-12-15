import sys; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from sfxlib import *
m=Mix(300)
x=tt(10); m.add(bp(rng.normal(0,1,len(x)),200,1200)*(0.5+0.3*np.sin(2*np.pi*0.2*x))*0.06,0)                 # wind
for k in range(0,300,15):                                                                               # march drum
    y=tt(0.3); m.add(lp(np.sin(2*np.pi*70*y)*np.exp(-y/0.08),300)*0.35*(1-0.4*(k>=150)),k)
for k in range(4,300,9):                                                                                # boots on the bridge
    y=tt(0.06); m.add(bp(rng.normal(0,1,len(y)),300,2500)*np.exp(-y/0.015)*0.05,k+rng.integers(0,3))
y=tt(4); m.add(bp(rng.normal(0,1,len(y)),300,2500)*np.minimum(1,y/2.5)*0.12,150)                        # crowd swell
y=tt(1.6); m.add(bp(rng.normal(0,1,len(y)),250,1800)*np.sin(np.pi*y/1.6)*0.35*(1+0.3*np.sin(2*np.pi*5*y)),228)  # battle cry
for k in range(240,300,3):                                                                              # clashes
    y=tt(0.12); m.add(bp(rng.normal(0,1,len(y)),2000,8000)*np.exp(-y/0.03)*rng.uniform(0.05,0.18)+np.sin(2*np.pi*rng.uniform(1800,3200)*y)*np.exp(-y/0.05)*0.04,k)
y=tt(1.5); m.add(lp(rng.normal(0,1,len(y)),150)*np.exp(-y/0.5)*0.5,232)                                  # impact
m.save('/tmp/claude-0/s/886431615016/scratchpad/battle_sfx.wav'); print("ok")
