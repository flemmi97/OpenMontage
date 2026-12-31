# Toene "The Monster Is 97% FULL!": ElevenLabs-Geraeusche (raw/) + eigene Synthese. Zeiten = Bilder in NF.tsx
import re
H0=open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../../up/sfx/up_sfx.py')).read()
A=H0.index('def ld('); B=H0.index("loop('wind',0,74")
import sys,os,subprocess
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from sfxlib import *
T=1537; m=Mix(T); exec(H0[A:B])
def stomp(f,g=.5): boom(f,g,38); x=tt(.4); m.add(lp(ns(.4),260)*np.exp(-x/.07)*g*1.4,f)
def chomp(f,g=.5): x=tt(.12); m.add(bp(ns(.12),700,3200)*np.exp(-x/.02)*g*.5,f); boom(f,g*.8,80)
def gulp(f,g=.6): hit('gulp',f,g)
def tick(f,q=880,g=.07): bell(f,[q,q*1.5],g,.25)
def pop2(f,q=700,g=.12): glide(f,.09,q*.6,q*1.3,g)
def crowd(a,g=.3,st=0,b=None): m.add(ld('cheer',st,b,g),a)
def breath(f,g=.25,st=0,b=None): m.add(ld('growl',st,b,g),f)
# 1 Einstieg
breath(0,.4,0,60); drone(0,224,40,.05); [chomp(f,.14) for f in (30,40,50)]; [chomp(f,.12) for f in (84,94,104)]; swish(70,.06,.4); bell(77,[392,523],.03,.8)
pop2(185,700,.16); boom(187,.5,44); breath(196,.45,10,60); swish(184,.08,.5)
# 2 Zahlen
[pop2(f,600+60*i,.12) for i,f in enumerate((243,247,252,258,263,268))]
boom(287,.22,60); [swish(f,.09,.25) for f in (318,322,326,330)]; tick(300,520,.06); swish(334,.12,.5); tick(351,620,.06); [swish(f,.09,.25) for f in (366,370,374,378)]; swish(382,.12,.5); tick(399,780,.06); drone(394,429,44,.12); boom(407,.55,42); breath(409,.6,0,30); bell(409,[587,740,880],.05,.6)
# 3 Bus
[m.add(bp(ns(.12),300,900)*np.hanning(int(SR*.12))*.12,f) for f in range(434,470,6)]; hit('sling',474,.9); swish(476,.18,.9); crowd(476,.2,5,40)
chomp(502,.8); gulp(507,.7); tick(504,988,.08); [chomp(f,.18) for f in (514,522,530)]
# 4 Torte
[step(f,.22) for f in np.arange(538,560,5.07)]; m.add(bp(ns(.8),120,500)*np.hanning(int(SR*.8))*.35,536); hit('whoosh2' if 0 else 'sling',553,.35)
chomp(567,.8); gulp(572,.7); tick(569,1108,.08); [chomp(f,.18) for f in (580,588,596)]
# 5 Jagd
[step(f,.2) for f in np.arange(599,704,5.07)]; [stomp(f,.6) for f in (606,630,654,678,702)]; stomp(624,1.0); swish(612,.2,.5); breath(640,.45,0,50); swish(652,.2,.5); chomp(668,1.0); breath(684,.35,20,60)
# 6 Wohnzimmer
crowd(712,.18,10,60); [swish(736+i*3.1,.09,.35) for i in range(13)]; [chomp(761+i*3.1,.3) for i in range(12)]; [tick(f,1000+60*i,.05) for i,f in enumerate((752,758,763,768,773))]; hit('inhale',765,.3); gulp(792,.6)
swish(822,.08,.4); drone(816,896,50,.05); [pop2(f,320,.05) for f in (862,866)]
stomp(906,1.0); breath(910,.7,0,75); drone(896,1041,37,.13); [heart(f,.4) for f in (916,934,952,970)]
pop2(957,1100,.14); bell(957,[1319,1760],.04,.9); boom(979,.3,70)
# 7 Erbse
swish(1009,.16,.3); glide(1013,.95,1500,520,.05); [heart(f,.4) for f in (1016,1030)]; pop2(1041,420,.35); x=tt(.3); m.add(np.sin(2*np.pi*np.cumsum(500*np.exp(-x/.05)+120)/SR)*np.exp(-x/.07)*.4,1041); bell(1043,[523,659,784,1047],.09,1.2); tick(1043,1319,.08)
swish(1068,.1,.7); hit('fall',1087,1.3); stomp(1086,1.2); [rubber(f,.12) for f in (1095,1096,1097)]; m.add(ld('snore',0,None,.4),1100)
# 8 Feier
crowd(1100,.42); crowd(1150,.3,20); hit('cannon',1177,1.1); swish(1178,.12,.8); swish(1198,.05,.7); glide(1200,.8,900,1400,.03); pop2(1220,900,.12)
[pop2(f,260,.09) for f in (1229,1233,1237,1241)]; drone(1223,1290,46,.1); hit('inhale',1276,.75)
# 9 Niesen: lauteste Stelle auf Bild 1294
hit('sneeze',1295,1.6); stomp(1294,1.1); swish(1294,.35,1.3); [rubber(1300+i*3,.16) for i in range(11)]; glide(1296,1.2,900,160,.06); rubber(1336,.3)
bell(1358,[294,277],.08,.8); boom(1358,.45,48); breath(1364,.5,0,50)
# 10 Hunger
hit('inhale',1401,1.0); chomp(1407,1.0); gulp(1412,.6); tick(1420,880,.09); swish(1438,.3,.4); chomp(1450.5,1.0); gulp(1455,.5); tick(1451,988,.09); swish(1467,.35,.5); chomp(1481,1.1); gulp(1487,.7); tick(1481,1319,.1)
breath(1500,.5,0,40); drone(1500,1537,42,.12)
m.out=np.tanh(m.out*1.3); m.save('/tmp/claude-0/s/756142612128/scratchpad/full/sfx.wav')
