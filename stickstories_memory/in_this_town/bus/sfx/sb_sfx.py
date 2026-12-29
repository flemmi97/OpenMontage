# Toene "Never be the 50th kid (Bus)" (alles selbst erzeugt). Szenen siehe SH in SB.tsx
import sys,os,subprocess
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from sfxlib import *
T=1834; m=Mix(T)
def ns(d): return rng.normal(0,1,int(SR*d))
def sweep(a,f0,f1,d,g,pan=0): x=tt(d); m.add(np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(x/d))/SR)*np.sin(np.pi*x/d)**0.6*g,a,1,pan)
def whoosh(a,g,d,lo=300,hi=3500,pan=0): x=tt(d); m.add(bp(ns(d),lo,hi)*np.sin(np.pi*x/d)**2*g,a,1,pan)
def seg(a,b,sig): d=(b-a)/30; x=tt(d); e=np.clip(np.minimum(x/0.12,(d-x)/0.12),0,1); m.add(sig(x,d)*e,a)
def wind(a,b,g=1): seg(a,b,lambda x,d: bp(ns(d),250,900)*0.02*g*(1+0.5*np.sin(2*np.pi*0.35*x)))
def fire(a,b,g=1):
    seg(a,b,lambda x,d: lp(ns(d),260)*0.03*g)
    for f in np.arange(a,b,3.1): 
        if rng.uniform()<0.6: y=tt(0.02); m.add(bp(ns(0.02),1500,7000)*np.exp(-y/0.004)*0.06*g*rng.uniform(.3,1),f+rng.uniform(0,3),1,0.4)
def crunch(f,g=0.12,pan=0):
    for k in range(4): y=tt(0.05); m.add(bp(ns(0.05),900,4500)*np.exp(-y/0.015)*g*(1-k*0.18),f+k*0.7,1,pan)
def crunches(a,b,st,g=0.12):
    for i,f in enumerate(np.arange(a,b,st)): crunch(f,g,0.3*(-1)**i)
def creak(f,q=80,d=0.8,g=0.14): x=tt(d); m.add(lp(ss.sawtooth(2*np.pi*(q+q*0.27*np.sin(2*np.pi*2.2*x))*x),700)*np.sin(np.pi*x/d)*g,f)
def boom(f,g=1.0): x=tt(1.6); m.add(np.sin(2*np.pi*np.cumsum(70*np.exp(-x/0.25)+30)/SR)*np.exp(-x/0.45)*g,f); m.add(lp(ns(1.6),350)*np.exp(-x/0.3)*0.7*g,f)
def gasp(f,g=0.1): x=tt(0.3); m.add(bp(ns(0.3),900,3200)*np.sin(np.pi*x/0.3)*g,f)
def breathin(a,b,g): seg(a,b,lambda x,d: (bp(ns(d),350,1500)*0.9+lp(ss.sawtooth(2*np.pi*48*x),300)*0.35)*(x/d)**1.2*g)
def breathout(a,b,g): seg(a,b,lambda x,d: (lp(ns(d),800)+lp(ss.sawtooth(2*np.pi*42*x),260)*0.5)*np.sin(np.pi*x/d)**0.8*g)
def knock(f,q=190,g=0.6): x=tt(0.16); m.add((np.sin(2*np.pi*q*x)+0.6*np.sin(2*np.pi*q*2.3*x))*np.exp(-x/0.025)*g+bp(ns(0.16),600,3000)*np.exp(-x/0.008)*g*0.5,f)
def bark(f,p=1,pan=0,g=0.4): x=tt(0.13); m.add(bp(ss.sawtooth(2*np.pi*np.cumsum((330+260*np.exp(-x/0.03))*p)/SR),350,2400)*np.exp(-x/0.05)*g,f,1,pan)
def growl(f,d,g=0.22,q=52): x=tt(d); m.add(lp(ss.sawtooth(2*np.pi*(q+8*np.sin(2*np.pi*1.3*x))*x)*(0.7+0.3*np.sin(2*np.pi*27*x)),700)*np.sin(np.pi*x/d)**0.7*g,f)
def bell(f,q,g=0.05,d=1.6,pan=0): x=tt(d); m.add((np.sin(2*np.pi*q*x)+0.45*np.sin(2*np.pi*q*2.76*x)+0.2*np.sin(2*np.pi*q*5.4*x))*np.exp(-x/(d/4))*g,f,1,pan)
def drone(a,b,q=55,g=0.06): seg(a,b,lambda x,d: (np.sin(2*np.pi*q*x)+0.6*np.sin(2*np.pi*q*1.06*x)+0.3*np.sin(2*np.pi*q*2.99*x))*(x/d)*g)
def click(f,g=0.3): 
    for k,q in ((0,2400),(1.2,1500)): x=tt(0.03); m.add(bp(ns(0.03),q*0.7,q*2)*np.exp(-x/0.005)*g,f+k)
def rattle(f,n=10,g=0.1):
    for k in range(n): bell(f+k*0.9,rng.uniform(1800,3600),g*rng.uniform(.3,1),0.25,rng.uniform(-.4,.6))
def powerdown(f,d=0.9,g=0.14): sweep(f,420,60,d,g); click(f,0.15)

mm=lambda n:440*2**((n-69)/12)
def crickets(a,b,g=0.012):
    for f in np.arange(a,b,17):
        for k in range(3): x=tt(0.04); m.add(np.sin(2*np.pi*4300*x)*np.sin(np.pi*x/0.04)*g,f+k*1.6,1,0.5*(-1)**int(f/17))
def birds(a,b,g=0.02):
    for f in np.arange(a,b,41): sweep(f,2600,3600,0.09,g,-0.4); sweep(f+4,3300,2500,0.08,g,-0.3)
def murmur(a,b,g=0.03): seg(a,b,lambda x,d: bp(ns(d),250,1100)*g*(0.7+0.3*np.sin(2*np.pi*3.1*x)))
def launch(f,g=1.0):
    creak(f-26,120,0.8,0.12); m_=tt(0.7); m.add(np.sin(2*np.pi*np.cumsum(150+260*np.sin(2*np.pi*9*m_)*np.exp(-m_/0.2))/SR)*np.exp(-m_/0.22)*0.5*g,f); boom(f,0.55*g); thud(m,f,0.6*g); whoosh(f,0.35*g,0.7,500,5000); sweep(f+2,500,1700,0.8,0.05*g)
def chute(f): whoosh(f-2,0.14,0.25,300,2500); thud(m,f,0.45); x=tt(0.5); m.add(lp(ns(0.5),900)*np.exp(-x/0.12)*0.3,f)
def flap(a,b,g=0.04):
    for f in np.arange(a,b,4.5): x=tt(0.07); m.add(bp(ns(0.07),200,1400)*np.sin(np.pi*x/0.07)*g,f)
def rat(a,b):
    for f in np.arange(a,b,1.7): click(f,0.14)
def steps(fs,g=0.16):
    for f in fs: thud(m,f,g)
def heart(f,g):
    for k in (0,5): x=tt(0.2); m.add(np.sin(2*np.pi*np.cumsum(75*np.exp(-x/0.08)+38)/SR)*np.exp(-x/0.06)*g,f+k)
def pant(a,b,g=0.05):
    for i,f in enumerate(np.arange(a,b,5)): x=tt(0.13); m.add(bp(ns(0.13),900,3500)*np.sin(np.pi*x/0.13)*g*(1 if i%2 else 0.6),f)
def zipp(f,d,g=0.35): x=tt(d); m.add(bp(ns(d),1200,7500)*(0.5+0.5*np.sign(np.sin(2*np.pi*np.cumsum(38+42*x/d)/SR)))*np.minimum(1,x/0.03)*np.minimum(1,(d-x)/0.03)*g,f)
def beep(f,q=1950,d=0.28,g=0.13): x=tt(d); m.add(np.sign(np.sin(2*np.pi*q*x))*np.minimum(1,np.minimum(x,d-x)/0.006)*g*0.6,f)
def sting(f,q=110,g=0.14): x=tt(0.9); m.add(lp(ss.sawtooth(2*np.pi*q*x)+ss.sawtooth(2*np.pi*q*1.06*x),900)*np.exp(-x/0.3)*g,f)
def squeak(f,p=1,g=0.05,pan=0): sweep(f,900*p,1500*p,0.09,g,pan)
# Echte Geraeusche (ElevenLabs) + eigene Tiefen/UI-Toene. 
RAW={}
def smp(n):
    if n not in RAW:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{H}/../raw/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float); RAW[n]=x/np.abs(x).max()
    return RAW[n].copy()
def S(n,F,g,a=0,d=None,drive=0,fi=0.004,fo=0.05,pan=0,lo=None):
    x=smp(n)[int(a*SR):]; x=x if d is None else x[:int(d*SR)]
    if drive: x=np.tanh(x*drive)
    if lo: x=ss.sosfilt(ss.butter(2,lo/(SR/2),'high',output='sos'),x)
    if len(x)<64: return
    i=min(len(x)//2,int(fi*SR)); o=min(len(x)//2,int(fo*SR)); x[:i]*=np.linspace(0,1,i); x[-o:]*=np.linspace(1,0,o); m.add(x*g,F,1,pan)
def loop(n,a,b_,g,cut=0.15):
    L=len(smp(n))/SR-cut; F=a
    while F<b_: d=min(L,(b_-F)/30); S(n,F,g,cut/2,d,0,0.12,0.12); F+=(L-0.12)*30

def tread(fs,g=0.7):
    x=smp('run_a'); e=np.array([np.abs(x[i:i+480]).max() for i in range(0,len(x),480)]); on=[]
    for i,v in enumerate(e):
        if v>0.25 and (not on or i-on[-1]>12): on.append(i)
    for i,f in enumerate(fs): S('run_a',f,g,max(0,on[i%len(on)]*480/SR-0.01),0.16,2.0,pan=0.2*(-1)**i); thud(m,f,0.12)
def slide(f,q0,q1,d=0.35,g=0.06): sweep(f,q0,q1,d,g)   # Schatten bewegt sich


def rum(a,b,g0,g1): seg(a,b,lambda x,d: lp(ns(d),170)*(g0+(g1-g0)*(x/d))+np.sin(2*np.pi*(38+10*x/d)*x)*0.35*(g0+(g1-g0)*(x/d)))
# --- Bus (Zeiten = Bilder in SB.tsx) ---
def chime(f,q=880,g=0.10): beep(f,q,0.09,g); ding(m,f+3,0.07,q*1.5)
def alarm(a,b,g=0.09):
    for k,f in enumerate(np.arange(a,b,9)): beep(f,760 if k%2 else 580,0.22,g)
S('town_a',0,0.16,0,None,0,0.02,0.4); S('town_a',306,0.14,0,None,0,0.05,0.4); S('town_a',640,0.12,0,None,0,0.05,0.4); S('town_a',1613,0.14,0,None,0,0.05,0.4)
def mot(a,b,g=0.05): seg(a,b,lambda x,d: (lp(ns(d),220)+0.5*np.sin(2*np.pi*46*x)*(1+0.4*np.sin(2*np.pi*11*x)))*g)
mot(0,190,0.07); mot(306,744,0.045); mot(778,824,0.05); mot(1543,1720,0.07); mot(824,884,0.03); mot(950,990,0.03)
S('busroar_a',0,0.55,0,2.0,0,0.01,0.5); S('hiss_a',60,0.5); S('whoosh_a',73,0.2,0,0.3); chime(97,880,0.11); thud(m,97,0.35)
for f in (130,140,152,163,175): thud(m,f,0.14); S('tap_a',f,0.35,0,0.3)
S('kids_a',128,0.10,0,None,0,0.1,0.3); S('kids_a',955,0.14,0,None,0,0.1,0.3); S('kids_a',1284,0.22,0,None,0,0.1,0.3); S('slam_a',1799,0.8,0,0.5,1.4); S('whimper_a',150,0.35,0,1.0); S('whoosh_a',189,0.25,0,0.3); chime(201,980,0.09); chime(210,1180,0.12); S('sting_a',210,0.35,0,0.7); S('stomp_a',237,0.5,0,0.5); 
for f in range(258,290,4): S('tap_a',f,0.22,0,0.12)
whoosh(256,0.18,1.0,300,1800); powerdown(262,0.9,0.05); S('stomp_a',279,0.6,0,0.6); boom(279,0.4)
S('run_a',306,0.45,0,0.8); S('scared_a',306,0.25,0,0.6); whoosh(318,0.12,0.35); S('dent_a',338,0.5,0,0.5,1.2); S('drag_a',331,0.12,0,0.4)
tread([353,357,361,365],0.35); S('pop_a',370,0.5); S('horn_a',306,0.22,0,0.8)
tread([376,382,388,394,400],0.25); S('click_a',416,0.6); S('click_a',420,0.5); squeak(424,1.2,0.08); squeak(427,1.0,0.08); S('grr_a',432,0.25,0,0.4) ; S('gulp_a',434,0.35)
S('hiss_a',446,0.45); S('doors_a',446,0.4,0,0.4)
for f in (452,465,478,491): click(f,0.16); S('tap_a',f,0.3,0,0.2)
S('slam_a',538,0.8,0,0.6,1.2); boom(539,0.35); chime(536,300,0.14); chime(553,300,0.12); S('gasp_a',543,0.2,0,0.3)
for f in (591,606,621): whoosh(f-7,0.14,0.25,400,3000); S('dent_a',f,0.75,0,0.55,1.4); thud(m,f,0.4)
S('monwhimper_a',622,0.45,0,0.6)
for f in (676,685,694): squeak(f,1.1,0.06)
sweep(662,500,1100,0.3,0.05); S('hiss_a',700,0.3); S('beep_a',721,0.6); tread(list(range(701,729,4)),0.3); sweep(730,400,900,0.3,0.06); S('gulp_a',741,0.7)
S('ding_a',749,0.7,0,0.8); chime(750,520,0.12); boom(750,0.55); S('sting_a',752,0.35,0,0.7)
tread(list(range(779,798,4)),0.55); whoosh(798,0.22,0.4); S('stomp_a',811,0.5,0,0.5); S('hiss_a',806,0.3,0,0.6)
S('stomp_a',825,0.3,0,0.4); S('creak_a',850,0.35,0,0.8); S('tension_a',838,0.3,0.4,1.5,0,0.05,0.2)
S('ding_a',890,1.0,0,0.8,1.2); boom(891,0.9); S('horn_a',893,0.55,0,0.9,1.3); S('sting_a',891,0.6,0,0.9); S('busroar_a',893,0.5,0.2,1.0,1.3); alarm(892,1048,0.05)
S('slam_a',933,1.0,0,0.7,1.5); boom(934,0.6); S('click_a',937,0.9); S('click_a',941,0.8); S('doors_a',926,0.5,0,0.3)
S('belts_a',955,0.9,0,None,1.2); whoosh(955,0.2,0.3,700,5000); S('click_a',964,0.8); S('click_a',967,0.8); S('gasp_a',966,0.35,0,0.3)
S('stretch_a',1006,0.45,0,1.2); growl(1004,1.3,0.2,38); S('tension_a',1000,0.25,0,1.5,0,0.05,0.3); S('sting_a',1036,0.3,0,0.6)
tread([1051,1057,1063],0.2)
for f in (1074,1081): S('tap_a',f,1.0,0,0.25,1.6); thud(m,f,0.4)
squeak(1084,0.8,0.08); S('creak_a',1098,0.4,0,0.6); S('hiss_a',1098,0.35,0,0.5); alarm(1115,1160,0.04)
for f,g in ((1115,1.0),(1127,0.7),(1139,0.7),(1151,0.7)): S('dent_a',f,g,0,0.5,1.5); thud(m,f,0.45*g)
S('monwhimper_a',1163,0.35,0,0.7); tread([1202,1207,1212],0.2); S('stretch_a',1200,0.5,0,0.9); S('pop_a',1221,0.7)
for f in range(1244,1256,3): click(f,0.25)
S('ding_a',1255,1.0,0,0.8,1.2); boom(1256,0.8); S('monwhimper_a',1262,0.8,0,0.7,1.3); alarm(1258,1390,0.07)
S('stretch_a',1284,0.9,0,None,1.2); S('stretch_a',1320,0.6,0.2); sweep(1282,120,420,1.6,0.05); S('creak_a',1300,0.45,0,0.9)
for k,f in enumerate((1345,1346,1348,1349)): S('pop_a',f,0.9-0.1*k,0,0.4,1.2,pan=0.4*(-1)**k)
boom(1351,0.8); S('slam_a',1351,0.6,0,0.6); S('hiss_a',1352,0.5)
S('gulp_a',1366,0.7); S('stretch_a',1368,0.6,0,0.8); sweep(1368,90,300,0.7,0.08); S('megaburp_a',1390,1.7,0,None,1.8); S('burp_a',1391,0.6,0,None,1.5); boom(1390,0.9); rum(1390,1431,0.2,0.08); S('kids_a',1398,0.7,0,None,1.1)
for k in range(8): whoosh(1392+k*4,0.10,0.4,400,3500,0.5*(-1)**k)
S('kids_a',1434,0.6,0,1.6); sweep(1432,350,1100,1.3,0.05)
for f in (1484,1491): S('stomp_a',f,0.8,0,0.5,1.3); thud(m,f,0.35); S('spring_a',f+1,0.25,0,0.4)
for k,l in enumerate(range(1488,1523,7)): thud(m,l,0.15); squeak(l+1,1.2,0.04)
for k in range(6): f=1500+k*7; S('click_a',f,0.35); (thud(m,f,0.25) if k%2==0 else squeak(f,1.4,0.03))
S('horn_a',1545,0.6,0,0.9); S('horn_a',1590,0.45,0,0.8); S('busroar_a',1543,0.35,0,1.9,0,0.02,0.4); S('ding_a',1552,0.5,0,0.8); whoosh(1543,0.12,2.0,300,1500)
S('busroar_a',1622,0.55,0,2.0,0,0.2,0.4); S('hiss_a',1674,0.5); growl(1660,0.8,0.15,40); chime(1690,880,0.11); S('sting_a',1690,0.3,0,0.7)
S('whoosh_a',1719,0.2,0,0.3); S('creak_a',1735,0.3,0,0.7); S('tension_a',1752,0.4,0.4,1.8,0,0.1,0.1); heart(1762,0.35); heart(1776,0.4); heart(1789,0.45)
S('belts_a',1791,1.0,0,None,1.3); S('click_a',1799,1.0); S('ding_a',1800,0.8,0,0.8); boom(1800,0.8); S('busroar_a',1806,0.35,0,0.9,0,0.05,0.3); mot(1800,1834,0.06)
m.out=np.tanh(m.out*1.4)
m.save('/tmp/claude-0/s/756142612128/scratchpad/sb/sfx.wav')
