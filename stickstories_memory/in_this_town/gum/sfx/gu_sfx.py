# Toene "We Live Inside A GUMBALL Machine!": ElevenLabs-Geraeusche (raw/) + eigene Synthese. Zeiten = Bilder in GU.tsx
H0=open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../../up/sfx/up_sfx.py')).read()
A=H0.index('def ld('); B=H0.index("loop('wind',0,74")
import sys,os,subprocess
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from sfxlib import *
T=1717; m=Mix(T); exec(H0[A:B])
def tick(f,q=880,g=.07): bell(f,[q,q*1.5],g,.25)
def pop2(f,q=700,g=.12): glide(f,.09,q*.6,q*1.3,g)
def crowd(a,g=.3,st=0,b=None): m.add(ld('cheer',st,b,g),a)
def squee(f,g=.35,st=0,b=22): st=min(st,44-b); m.add(ld('squee',st,st+b,g),f)
def snore(f,g=.35): m.add(ld('snore',0,None,g),f)
# 1 Flug in den Automaten
swish(8,.10,1.2); swish(30,.22,1.5); glide(20,1.9,220,700,.03); bell(66,[1319,1760,2093],.035,1.0); crowd(66,.20,10,40)
# 2 Rundgang
pop2(92,520,.12); tick(111,784,.05); pop2(131,620,.12); bell(133,[988,784],.06,.8); [step(f,.1) for f in np.arange(134,156,5.1)]
swish(159,.06,.4); hit('sling',176,1.0); swish(177,.25,.9); glide(178,.8,420,1100,.04); boom(202,.4,70); pop2(203,500,.12); pop2(214,420,.12); tick(233,660,.06); snore(232,.18)
# 3 Der Job
squee(253,.34,0,24); squee(277,.34,20,24); swish(302,.14,1.2); bell(322,[1760],.03,.8)
squee(343,.4,0,20); squee(362,.36,18,20); boom(376,.5,44); drone(372,424,42,.13); [heart(f,.35) for f in (384,398,412)]; pop2(366,300,.05); swish(397,.14,.3)
# 4 Kind mit Muenze
hit('giant',428,1.0,0,24); m.add(ld('siren',0,58,.42),436); bell(450,[1976,2637],.07,1.0); swish(443,.12,.3); [step(f,.16) for f in np.arange(470,524,2.6)]; [step(f,.12) for f in np.arange(472,524,3.7)]; boom(480,.35,55); m.add(ld('siren',20,55,.2),470)
# 5 Kurbel
m.add(ld('coin',0,None,1.1),536); bell(538,[1568],.08,.7); [tick(f,300,.07) for f in (545,549,553,557,561)]; boom(564,.9,46); hit('fall',568,.8); glide(578,1.2,520,90,.09); swish(580,.28,1.1); m.add(ld('roll',0,40,.45),572); boom(612,.5,40)
pop2(648,300,.06); [rubber(f,.10) for f in (655,662)]; glide(656,1.0,180,520,.05); hit('pop',690,1.2); boom(690,.35,90); swish(690,.14,.3)
# 6 Rot rollt
m.add(ld('roll',0,None,.9),704); drone(704,742,38,.14); boom(742,1.0,40); bell(743,[196,185],.07,.9); [heart(f,.35) for f in (752,764)]
def horn(f,g=.13):
    x=tt(.34); e=np.clip(x/.02,0,1)*np.clip((.34-x)/.08,0,1); q=466*(1+.006*np.sin(2*np.pi*6*x)); p=2*np.pi*np.cumsum(q)/SR; m.add(sum(np.sin(p*k)/k**.8 for k in range(1,9))*e*g,f)
snore(776,.3); [horn(f,g) for f,g in((780,.10),(796,.12),(811,.14))]; snore(806,.4)
hit('giant',832,.7,0,20); swish(844,.14,.3); bell(853,[1976,2637],.08,1.0); boom(853,.4,48)
# 7 Schild
swish(886,.18,.9); swish(908,.14,.7); drone(928,1010,55,.05); [squee(f,.3,(i*7)%24,11) for i,f in enumerate(range(930,962,11))]; [squee(f,.3,4,8) for f in (971,979)]; [squee(f,.28,(i*5)%24,5) for i,f in enumerate((989,993,997,1001,1005))]; [bell(f,[523+130*i],.05,.5) for i,f in enumerate((964,985,1009))]; crowd(1009,.14,20,34)
pop2(1030,330,.07); pop2(1048,280,.07); swish(1050,.12,.4); bell(1064,[1568],.05,.7); drone(1030,1087,46,.10)
boom(1087,.45,50); swish(1108,.2,1.0); boom(1138,.8,42); bell(1138,[330,311,294],.07,.9)
# 8 Rueckwaerts
[tick(f,1200,.07) for f in range(1167,1262,8)]; drone(1167,1268,52,.10); squee(1170,.45,0,22); [squee(f,.32,(i*6)%24,6) for i,f in enumerate(range(1192,1231,6))]; swish(1232,.2,.4); boom(1232,.5,60); boom(1247,.55,64); [squee(f,.36,4*i,5) for i,f in enumerate((1247,1252,1257))]; boom(1262,.7,70); swish(1262,.14,.2)
[tick(f,2400,.025) for f in range(1268,1286,2)]; [heart(f,.45) for f in (1270,1282,1294)]; swish(1284,.08,.5); pop2(1320,260,.07); glide(1322,.5,420,250,.03)
hit('giant',1344,.9,0,24); m.add(ld('giant',0,24,.5),1362)
# 9 Feier
crowd(1355,.28,0,30); crowd(1376,.46); hit('cannon',1378,1.0); [pop2(f,500+80*(i%4),.06) for i,f in enumerate(range(1386,1430,9))]; crowd(1431,.14,20,50); snore(1434,.45)
# 10 Reparatur
pop2(1488,400,.07); boom(1506,.6,38); drone(1504,1600,36,.15); hit('giant',1516,1.1); m.add(ld('giant',0,30,.9),1540); hit('fall',1556,.5); pop2(1561,420,.06)
swish(1612,.16,.6); boom(1630,.5,55); [bell(1626+i*2.3,[1568+260*(i%5)],.05,.35) for i in range(13)]; hit('coin',1632,.5,0,20)
swish(1664,.24,1.5); glide(1664,1.6,700,230,.03)
m.out=np.tanh(m.out*1.3); m.save('/tmp/claude-0/s/756142612128/scratchpad/gum/sfx.wav')
