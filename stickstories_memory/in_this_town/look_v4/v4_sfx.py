from sfxlib import *
m=Mix(300); SR=48000
def ns(d): return rng.normal(0,1,int(SR*d))
def whoosh(a,g,d):
    x=tt(d); m.add(bp(ns(d),300,3500)*np.sin(np.pi*x/d)**2*g,a)
# crowd + birds + fountain bed until the sneeze
x=tt(5.4); m.add(bp(ns(5.4),250,1200)*0.02*(1+0.4*np.sin(2*np.pi*3*x)),0); m.add(bp(ns(5.4),2500,7000)*0.012,0)
for f in (6,14,31,49,70,95,118):
    for k in range(3): y=tt(0.09); m.add(np.sin(2*np.pi*np.cumsum(3200+900*np.sin(2*np.pi*14*y))/SR)*np.exp(-y/0.04)*0.035,f+k*4,1,0.5-(f%3)*0.5)
whoosh(4,0.12,1.7); ding(m,3,0.03,q=988)
for f in range(38,112,9): thud(m,f,0.13)
for f in (91,97,103): pop(m,f,0.07)
ding(m,126,0.05,q=2093); boing(m,127,0.05)
# breath in x3 rising
for a,d,g in ((131,0.35,0.10),(141,0.4,0.14),(151,0.42,0.2)):
    x=tt(d); m.add(bp(ns(d),700+a*4,3800)*(x/d)**1.5*g,a)
# ACHOO
x=tt(0.16); m.add(bp(ns(0.16),2500,9000)*np.exp(-x/0.05)*0.55,163.5); x=tt(1.6); m.add(lp(ns(1.6),700)*np.exp(-x/0.35)*0.9,164); m.add(np.sin(2*np.pi*np.cumsum(90*np.exp(-x/0.5)+32)/SR)*np.exp(-x/0.5)*0.8,164)
x=tt(2.4); m.add(bp(ns(2.4),300,2500)*np.exp(-x/0.8)*0.22,166)
for i,f in enumerate((170,173,177,180,184,187,190)):
    x=tt(0.7); q=(700-i*45); m.add(np.sin(2*np.pi*np.cumsum(q+q*0.9*np.sin(np.pi*x/0.7))/SR)*np.sin(np.pi*x/0.7)*0.055,f,1,(-1)**i*0.6)
for f in (172,176,181,186): boing(m,f,0.09)
for f in (188,193): x=tt(1.2); m.add(lp(ss.sawtooth(2*np.pi*(75+20*np.sin(2*np.pi*2.2*x))*x),500)*np.exp(-x/0.6)*0.14,f)  # tower creak
x=tt(0.6); m.add(np.sin(2*np.pi*np.cumsum(1500-1900*x)/SR)*np.sin(np.pi*x/0.6)*0.07,243)
thud(m,262,0.7); pop(m,262,0.3); x=tt(0.25); m.add(lp(ns(0.25),1500)*np.exp(-x/0.06)*0.3,262)
x=tt(0.34); m.add(np.sin(2*np.pi*np.cumsum(1700-2600*x)/SR)*0.06,271); thud(m,281,0.9); x=tt(0.4); m.add(lp(ns(0.4),900)*np.exp(-x/0.1)*0.4,281); boing(m,283,0.12); 
for k,q in enumerate((392,370)): x=tt(0.3); m.add(lp(ss.sawtooth(2*np.pi*q*x),1500)*np.exp(-x/0.15)*0.09,287+k*6)
# bunting catches the resident: twang + rope creaks while swinging; flower bed rattles
x=tt(0.9); m.add(np.sin(2*np.pi*np.cumsum(150+70*np.sin(2*np.pi*6.4*x)*np.exp(-x/0.3))/SR)*np.exp(-x/0.3)*0.3,244,1,0.3); whoosh(243,0.12,0.25)
for f in (253,267,277,289): x=tt(0.3); m.add(bp(ss.sawtooth(2*np.pi*(210+60*np.sin(np.pi*x/0.3))*x),500,2200)*np.sin(np.pi*x/0.3)*0.05,f,1,0.3)
for k in range(9): y=tt(0.05); m.add(bp(ns(0.05),800,4000)*np.exp(-y/0.012)*0.1,288+k*1.1,1,0.3)

# landings: thud + small bounce, louder when near/hard, panned by position
HITS=[[211, 0.39, 4.6, -0.5], [232, 0.24, 4.6, -0.7], [212, 0.37, -1.9, -1.8], [234, 0.27, -1.8, -1.4], [217, 0.43, 3.2, -4.9], [241, 0.28, 4.4, -6.8], [217, 0.38, 2.8, -10.5], [237, 0.22, 2, -11.1], [213, 0.45, -8, 3.8], [237, 0.27, -9.2, 3.2], [212, 0.36, 9.9, 2.7], [230, 0.19, 10.9, 2.8], [222, 0.36, -0.3, -17.8], [242, 0.23, -0.3, -18.6], [229, 0.46, 10.3, -13.5], [252, 0.25, 10.6, -14.2], [216, 0.36, -7.9, -9], [237, 0.25, -8.3, -9.4]]
for f,v,px,pz in HITS:
    near=max(0.35,1-(8-pz)/40); pan=max(-1,min(1,px/9)); g=v*near*(1.0 if f<236 else 0.6)
    x=tt(0.28); m.add(lp(ns(0.28),420)*np.exp(-x/0.06)*1.5*g+np.sin(2*np.pi*np.cumsum(110*np.exp(-x/0.08)+45)/SR)*np.exp(-x/0.08)*0.9*g,f,1,pan)
    if v>0.3: y=tt(0.3); m.add(np.sin(2*np.pi*(170+90*np.sin(2*np.pi*11*y)*np.exp(-y/0.12))*y)*np.exp(-y/0.12)*0.16*g/0.4,f+1,1,pan)
m.save('sfx.wav')
