# Toene "Never count your basement stairs": ElevenLabs-Geraeusche (raw/) + eigene Synthese. Zeiten = Bilder in KS.tsx
import sys,os,subprocess
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from sfxlib import *
T=1289; m=Mix(T)
def ld(k,a=0,b=None,peak=0.5):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{H}/../raw/{k}_a.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float); x=x[int(a*1600):int(b*1600) if b else None]; n=min(480,len(x)//4); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n); return x/np.abs(x).max()*peak
def ns(d): return rng.normal(0,1,int(SR*d))
def seg(a,b,sig): d=(b-a)/30; x=tt(d); e=np.clip(np.minimum(x/0.12,(d-x)/0.12),0,1); m.add(sig(x,d)*e,a)
def drone(a,b,q=48,g=0.05): seg(a,b,lambda x,d:(np.sin(2*np.pi*q*x)+0.6*np.sin(2*np.pi*q*1.06*x)+0.3*np.sin(2*np.pi*q*2.99*x))*(0.25+0.75*x/d)*g)
def heart(f,g=0.3):
    for k,h in((0,1),(6,.7)): x=tt(0.22); m.add(np.sin(2*np.pi*np.cumsum(62*np.exp(-x/0.12)+34)/SR)*np.exp(-x/0.07)*g*h,f+k)
def step(f,g=0.16,pan=0):
    for e,(d,h) in enumerate(((0,1),(4,.22),(8.5,.1))): _st(f+d,g*h,pan)
def _st(f,g,pan): x=tt(0.14); m.add(lp(ns(0.14),420)*np.exp(-x/0.03)*g*2+np.sin(2*np.pi*88*x)*np.exp(-x/0.035)*g,f,1,pan)
def swish(f,g=0.05,d=0.3): x=tt(d); m.add(bp(ns(d),500,2600)*np.sin(np.pi*x/d)**2*g,f)
def sclick(f,g=0.25): x=tt(0.03); m.add(bp(ns(0.03),1500,5000)*np.exp(-x/0.005)*g,f); m.add(bp(ns(0.03),900,2500)*np.exp(-x/0.006)*g*0.7,f+1.3)
def rise(a,b,g=0.09,q0=90,q1=260): seg(a,b,lambda x,d:np.sin(2*np.pi*np.cumsum(q0*(q1/q0)**(x/d))/SR)*(x/d)**2*g+bp(ns(d),300,1400)*(x/d)**3*g*0.8)
# Raum: Keller-Atmosphaere durchgehend, oben leiser (gleich am Anfang und Ende -> Schleife)
amb=ld('amb',0,None,0.5); L=len(amb); fade=int(0.8*SR); n=int(T*1600); base=np.zeros(n+L); p=0; w=np.ones(L); w[:fade]=np.linspace(0,1,fade); w[-fade:]=np.linspace(1,0,fade)
while p<n: base[p:p+L]+=amb*w; p+=L-fade
ev=np.interp(np.arange(n)/1600,[0,215,245,1228,1234,1250,1256,1289],[.10,.10,.30,.34,.12,.12,.36,.12]); m.add(base[:n]*ev,0)
clk=ld('click',2,13,0.85)
for f in (74,1238): m.add(clk,f-2); x=tt(0.5); m.add(np.sin(2*np.pi*64*x)*np.exp(-x/0.12)*0.35,f)
drone(74,222,46,0.05); m.add(ld('door',4,22,0.30),219); sclick(239); drone(245,330,40,0.05)
def walk(f0,f1,K,g):
    N=K+1
    for j in range(N): step(f0+(f1-f0)*(j+0.98)/N,g,0.2*(-1)**j)
walk(258,338,4,0.42); walk(580,650,4,0.36); walk(640,672,1,0.5); walk(758,812,4,0.40)
cr=ld('creak',0,16,0.32); m.add(cr*0.7,290); m.add(cr,647); m.add(ld('creak',0,12,0.2),801)
for f in (336,368,400,668,710): swish(f,0.06); step(f+3,0.12)
# Schattenspiel: ein warmer, leiser Klang
for i,f in enumerate((446,470,496,522)):
    for q,a in ((220*[1,1.122,1.26,1.5][i],0.030),(330*[1,1.122,1.26,1.5][i],0.018)): x=tt(1.6); m.add(np.sin(2*np.pi*q*x)*np.exp(-x/0.5)*np.clip(x/0.05,0,1)*a,f)
drone(586,764,38,0.07)
for f in (700,705): m.add(bp(ns(0.05),2000,7000)*np.exp(-tt(0.05)/0.01)*0.12,f)
x=tt(0.25); m.add(bp(ns(0.25),500,1500)*np.sin(np.pi*x/0.25)*0.05,744); rise(738,762,0.05)
for f in (770,790,810,826,846,872,890): heart(f,0.22)
rise(842,866,0.08,70,190); x=tt(1.4); m.add((np.sin(2*np.pi*55*x)+0.5*np.sin(2*np.pi*58.3*x))*np.exp(-x/0.5)*0.35,866)
swish(935,0.07,0.4); drone(940,1040,44,0.07)
kn=ld('knock',4,None,0.95); m.add(kn[:int(12*1600)],1046-1); m.add(kn[int(9*1600):int(19*1600)],1055-1); m.add(kn[int(19*1600):],1065-1)
for f,g in ((1046,.7),(1055,.8),(1065,1)): x=tt(0.7); m.add(np.sin(2*np.pi*np.cumsum(58*np.exp(-x/0.2)+36)/SR)*np.exp(-x/0.18)*g,f)
for k in range(3): sclick(1057+3*k,0.12); 
m.add(ld('door',0,3,0.05),1061)
for f in (1082,1091): seg(f,f+8,lambda x,d:bp(ns(d),300,1300)*0.10)
for f in (1100,1118): heart(f,0.2)
drone(1121,1232,52,0.09); m.add(ld('door',0,34,0.20),1198); rise(1206,1233,0.07)
m.add(ld('sink',0,24,0.75)*np.interp(np.arange(int(24*1600))/1600,[0,16,24],[1,.8,.0]),1253); m.add(ld('door',18,36,0.22),1255); step(1264,0.3); heart(1272,0.3); heart(1282,0.2)
rise(8,60,0.03,70,110); m.add(ld('door',4,30,0.10),10)
for k in range(3): x=tt(0.9); m.add(bp(ns(0.9),350,1400)*np.sin(np.pi*x/0.9)**2*0.05*(1+k*.2),1258+k*11)
m.out=np.tanh(m.out*1.3); m.save('/tmp/claude-0/s/756142612128/scratchpad/ks/sfx.wav')
