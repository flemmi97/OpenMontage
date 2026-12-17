import sys; sys.path.insert(0,'/tmp/claude-0/s/886431615016/scratchpad')
from sfxlib import *
m=Mix(300)
x=tt(0.6); m.add(bp(rng.normal(0,1,len(x)),800,6000)*np.sin(np.pi*x/0.6)*0.25,0)                       # paper rustle
y=tt(7.2); m.add(bp(rng.normal(0,1,len(y)),2500,7000)*(0.6+0.4*np.abs(np.sin(2*np.pi*3.1*y)))*np.minimum(1,y/0.3)*np.minimum(1,(7.2-y)/0.3)*0.07,16)  # pen scratching
x=tt(10); m.add(lp(rng.normal(0,1,len(x)),300)*0.05,0)                                                    # room tone
def prog(f):
    u=max(0,min(1,(f-16)/214)); return 2*u*u if u<0.5 else 1-(-2*u+2)**2/2
done=set()
for f in range(300):
    mi=380*prog(f)
    for name,mile in (("k",138),("p",271),("e",380)):
        if mile-1<=mi and name not in done: done.add(name); ding(m,f,0.14 if name!="e" else 0.2,q=1175 if name!="e" else 1568)
x=tt(0.8); m.add(bp(rng.normal(0,1,len(x)),300,3000)*np.sin(np.pi*x/0.8)**2*0.22,232)                      # pull-back whoosh
harp(m,250,0.06)
m.save('/tmp/claude-0/s/886431615016/scratchpad/map_sfx.wav'); print("ok")
