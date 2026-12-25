import sys, json, re
# usage: python3 wall_sfx.py <workdir with words.json + sfxlib.py> <WallEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
T = 3490; m = Mix(T, seed=101)
src = open(SRC).read()
SH = [(k, int(v)) for k, v in re.findall(r'\["(\w+)", (\d+)\]', re.search(r'const SH[^=]*=\s*\[(.*?)\];', src, re.S).group(1))]
cut = dict(SH); keys = [k for k, _ in SH]; nxt = {k: (cut[keys[j + 1]] if j + 1 < len(keys) else T) for j, k in enumerate(keys)}
D = lambda k: nxt[k] - cut[k]
def noise(d): return m.rng.normal(0, 1, int(SR * d))
def whoosh(f0, d=0.35, g=0.25, a=400, b=4000, pan=0): x = tt(d); m.add(bp(noise(d), a, b) * np.sin(np.pi * x / d) ** 2 * g, f0, 1, pan)
def lowhit(f0, g=0.5): x = tt(1.2); m.add(np.sin(2 * np.pi * 45 * x) * np.exp(-x / 0.4) * g, f0); m.add(lp(noise(1.2), 250) * np.exp(-x / 0.2) * g * 0.5, f0)
def stomp(f0, g=0.2): x = tt(0.35); m.add((np.sin(2 * np.pi * 60 * x) * 0.8 + lp(noise(0.35), 400)) * np.exp(-x / 0.08) * g, f0); x2 = tt(0.12); m.add(bp(noise(0.12), 600, 2500) * np.exp(-x2 / 0.03) * g * 0.25, f0)
def steps(f0, f1, every, g=0.1, jitter=0):
    k = 0
    while f0 + k * every < f1: stomp(f0 + k * every + (m.rng.uniform(-jitter, jitter) if jitter else 0), g * m.rng.uniform(0.8, 1.1)); k += 1
def creak(f0, d=0.8, g=0.08): x = tt(d); q = 180 + 60 * np.sin(2 * np.pi * 0.7 * x); s = bp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 23 * x))), 300, 2000) * np.sin(np.pi * x / d); m.add(s * g, f0)
def knock(f0, g=0.35): x = tt(0.18); m.add((lp(noise(0.18), 900) + np.sin(2 * np.pi * 150 * x)) * np.exp(-x / 0.03) * g, f0)
def tick(f0, g=0.05, q=2400): x = tt(0.04); m.add(np.sin(2 * np.pi * q * x) * np.exp(-x / 0.006) * g, f0)
def snore(f0, d, g=0.06, every=45):
    for k in range(int(d * 30 / every)): x = tt(1.0); s = lp(noise(1.0) * (1 + 0.8 * ss.square(2 * np.pi * 26 * x)), 300) * np.sin(np.pi * x / 1.0) ** 2; m.add(s * g, f0 + k * every)
def birds(f0, d, g=0.03):
    for k in range(int(d * 2.2)):
        x = tt(0.12); q = m.rng.uniform(2600, 4200); s = np.sin(2 * np.pi * (q + 900 * np.sin(2 * np.pi * 18 * x)) * x) * np.sin(np.pi * x / 0.12); m.add(s * g, f0 + m.rng.uniform(0, d * 30), 1, m.rng.uniform(-0.8, 0.8))
def wind(f0, d, g=0.06): x = tt(d); m.add(bp(noise(d), 200, 1500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * x)) * np.minimum(1, x / 0.5) * np.minimum(1, (d - x) / 0.5) * g, f0)
def waves(f0, d, g=0.06): x = tt(d); m.add(lp(noise(d), 700) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.18 * x) ** 2) * np.minimum(1, x / 1) * np.minimum(1, (d - x) / 1) * g, f0)
def skid(f0, d=1.0, g=0.12): x = tt(d); m.add(bp(noise(d), 800, 3000) * np.exp(-x / (d * 0.5)) * g, f0); creak(f0, d, g * 0.5)
def splash(f0, g=0.25): x = tt(1.0); m.add(bp(noise(1.0), 300, 5000) * np.exp(-x / 0.3) * g, f0); thud(m, f0, g * 0.5)
def fall(f0, d=1.2, g=0.08): x = tt(d); q = 1400 - 900 * x / d; m.add(np.sin(2 * np.pi * np.cumsum(q) / SR) * np.minimum(1, x / 0.1) * g, f0)
def rattle(f0, d, g=0.06):
    for k in range(int(d * 14)): x = tt(0.03); m.add(bp(noise(0.03), 700, 3000) * np.exp(-x / 0.01) * g * m.rng.uniform(0.5, 1), f0 + k * 30 / 14)
def drone(f0, d, g=0.05, q=55): x = tt(d); m.add((np.sin(2 * np.pi * q * x) + 0.5 * np.sin(2 * np.pi * q * 1.5 * x * 1.003)) * np.minimum(1, x / 1.2) * np.minimum(1, (d - x) / 0.8) * g, f0)
PH = 2 * np.pi / 0.42 / 2  # frames per half stride when running
WK = 2 * np.pi / 0.2 / 2
def rumble(f0, d, g=0.08): x = tt(d); m.add(lp(noise(d), 160) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * x)) * np.minimum(1, x / 0.3) * np.minimum(1, (d - x) / 0.4) * g, f0); m.add(np.sin(2 * np.pi * 38 * x) * np.minimum(1, x / 0.3) * np.minimum(1, (d - x) / 0.4) * g * 0.6, f0)
def snapS(f0, g=0.4): x = tt(0.25); m.add(bp(noise(0.25), 1500, 7000) * np.exp(-x / 0.025) * g, f0); m.add(np.sin(2 * np.pi * 120 * x) * np.exp(-x / 0.05) * g * 0.5, f0)
def grunt(f0, g=0.05): x = tt(0.25); q = 140 + 40 * np.sin(np.pi * x / 0.25); m.add(lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR), 900) * np.sin(np.pi * x / 0.25) * g, f0)
def squeak(f0, g=0.05): x = tt(0.45); q = 1300 + 500 * np.sin(np.pi * x / 0.45); m.add(np.sin(2 * np.pi * np.cumsum(q) / SR) * np.sin(np.pi * x / 0.45) ** 2 * g, f0)
def meow(f0, g=0.06, q0=700): x = tt(0.6); q = q0 + 350 * np.sin(np.pi * x / 0.6); s = ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) * np.sin(np.pi * x / 0.6) ** 1.5; m.add(bp(s, 600, 3000) * g, f0)
def achoo(f0, g=0.2): x = tt(0.6); m.add(bp(noise(0.6), 700, 5000) * np.exp(-((x - 0.12) / 0.08) ** 2) * g, f0); x2 = tt(0.4); m.add(bp(noise(0.4), 300, 2000) * (x2 / 0.4) * g * 0.3, f0 - 12)
def sparkle(f0, g=0.04):
    for q in range(6): ding(m, f0 + q * 2.5, g * (1 - q / 8), 1568 * (1 + 0.12 * q))
def pulls(f0, f1, every=11, g=0.06):
    k = 0
    while f0 + k * every < f1: creak(f0 + k * every, 0.3, g); k += 1
# --- Knockers ---
import math
W0 = lambda i: MW[i][0]
B0 = lambda k: cut[k]
def roar(f0, d=1.7, g=0.22):
    x = tt(d); env = np.minimum(1, x / 0.15) * np.exp(-np.maximum(0, x - 0.5) / 0.6); q = 85 + 25 * np.sin(2 * np.pi * 5 * x)
    s = lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR), 1400) * 0.6 + bp(noise(d), 150, 1600) * 0.8; m.add(s * env * g, f0); lowhit(f0, g * 0.6)
def rustle(f0, d, g=0.06):
    for k in range(int(d * 18)): x = tt(0.06); m.add(bp(noise(0.06), 1500, 6000) * np.exp(-x / 0.02) * g * m.rng.uniform(0.4, 1), f0 + k * 30 / 18 + m.rng.uniform(-0.5, 0.5), 1, m.rng.uniform(-0.6, 0.2))
def heart(f0, f1, every=14, g=0.14):
    k = 0
    while f0 + k * every < f1: x = tt(0.25); s = np.sin(2 * np.pi * 50 * x) * np.exp(-x / 0.06); m.add(s * g, f0 + k * every); m.add(s * g * 0.7, f0 + k * every + 5); k += 1
def chomp(f0, g=0.3): snapS(f0, g); thud(m, f0, g * 0.4)
def inhale(f0, d=0.8, g=0.06): x = tt(d); m.add(bp(noise(d), 800, 4000) * (x / d) ** 1.5 * g, f0)
def alarm(f0, d, g=0.05):
    for k in range(int(d * 4)): x = tt(0.22); m.add(np.sign(np.sin(2 * np.pi * (880 if k % 2 else 660) * x)) * np.sin(np.pi * x / 0.22) * g, f0 + k * 7.5, 1, -0.5)

def growl(f0, d, g=0.12): x = tt(d); q = 95 + 12 * np.sin(2 * np.pi * 3 * x); s = lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * x)), 900) + bp(noise(d), 200, 900) * 0.3; m.add(s * np.minimum(1, x / 0.25) * np.minimum(1, (d - x) / 0.2) * g, f0)
def bark(f0, g=0.2): x = tt(0.2); q = 420 - 700 * x; m.add((bp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR), 300, 2600) + bp(noise(0.2), 500, 2500) * 0.4) * np.sin(np.pi * np.minimum(1, x / 0.2)) ** 0.7 * g, f0)
def bong(f0, g=0.14):
    x = tt(2.2); m.add(sum(a * np.sin(2 * np.pi * q * x) * np.exp(-x / t) for q, a, t in [(196, 1, .9), (392, .5, .6), (529, .35, .4), (784, .2, .25)]) * g, f0)
def slam(f0, g=0.45): lowhit(f0, g * 0.6); knock(f0, g)
def riser(f0, d, g=0.06): x = tt(d); q = 180 + 520 * (x / d) ** 2; m.add((np.sin(2 * np.pi * np.cumsum(q) / SR) * 0.4 + bp(noise(d), 400, 3000) * 0.5) * (x / d) ** 2 * g, f0)
def crickets(f0, d, g=0.012):
    for k in range(int(d * 2)): x = tt(0.3); m.add(np.sin(2 * np.pi * 4300 * x) * (0.5 + 0.5 * ss.square(2 * np.pi * 32 * x)) * np.sin(np.pi * x / 0.3) * g, f0 + k * 15 + m.rng.uniform(-3, 3), 1, m.rng.uniform(-0.7, 0.7))
def ticks(a, b, g=0.05):
    k = 0
    while a + k * 15 < b: tick(a + k * 15, g, 1900 if k % 2 else 2400); k += 1
c = cut
def siren(f0, d, g=0.09, fake=False):  # wailing town siren; the fake one is lower, wobbly and breathy
    x = tt(d); q = 520 + 230 * np.sin(2 * np.pi * (0.42 if not fake else 0.5) * x - np.pi / 2)
    if fake: q = q * (0.86 + 0.03 * np.sin(2 * np.pi * 6.5 * x))
    ph = 2 * np.pi * np.cumsum(q) / SR; s = lp(ss.sawtooth(ph) * 0.55 + np.sin(ph) * 0.6 + 0.3 * np.sin(2.005 * ph), 2600)
    if fake: s = s * 0.8 + bp(noise(d), 500, 2200) * 0.25 * (0.5 + 0.5 * np.sin(2 * np.pi * 6.5 * x))
    m.add(s * np.minimum(1, x / 0.35) * np.minimum(1, (d - x) / 0.5) * g, f0)
def giant(f0, g=0.8, pan=0.0):  # giant footstep: sub drop, thump, gravel, rattling windows
    x = tt(1.4); m.add((np.sin(2 * np.pi * (38 * x + 22 * 0.12 * (1 - np.exp(-x / 0.12)))) * np.exp(-x / 0.34)) * g, f0, 1, pan); m.add(lp(noise(0.5), 320) * np.exp(-tt(0.5) / 0.08) * g * 1.0, f0, 1, pan); y = tt(0.5); m.add(bp(noise(0.5), 900, 4200) * np.exp(-y / 0.09) * g * 0.12, f0 + 1, 1, pan); rattle(f0 + 3, 0.5, g * 0.05)
def stone(f0, d=0.6, g=0.16):  # petrify: rising crackle + low grind
    for k in range(int(d * 46)): x = tt(0.04); m.add(bp(noise(0.04), 1200 + 1800 * k / (d * 46), 7000) * np.exp(-x / 0.008) * g * m.rng.uniform(0.3, 1), f0 + k * 30 / 46 + m.rng.uniform(0, 1), 1, m.rng.uniform(-0.5, 0.5))
    x = tt(d); m.add(lp(noise(d), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * x)) * np.sin(np.pi * x / d) * g * 0.8, f0); thud(m, f0 + d * 30, g * 1.1)
def buzz(f0, d, g=0.03): x = tt(d); q = 185 + 25 * np.sin(2 * np.pi * 1.7 * x); m.add(lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR), 2600) * (0.4 + 0.6 * np.sin(np.pi * x / d)) * g, f0, 1, 0.3)
def drip(f0, g=0.2): x = tt(0.22); q = 700 + 900 * np.exp(-((x - 0.03) / 0.03) ** 2); m.add(np.sin(2 * np.pi * np.cumsum(q) / SR) * np.exp(-x / 0.05) * g, f0); splash(f0, g * 0.25)
def breath(f0, d, g=0.05): x = tt(d); m.add(bp(noise(d), 180, 900) * np.sin(np.pi * np.minimum(1, x / d)) ** 2 * g, f0)
def bones(f0, d, g=0.09):
    for k in range(int(d * 6)): creak(f0 + k * 5 + m.rng.uniform(0, 2), 0.25, g * m.rng.uniform(0.4, 1))

def jingle(f0, d, g=0.02):  # sleigh bells
    for k in range(int(d * 7)):
        for q in (5200, 6400, 7900): x = tt(0.09); m.add(np.sin(2 * np.pi * q * x) * np.exp(-x / 0.02) * g * (1 if k % 2 == 0 else 0.5), f0 + k * 30 / 7, 1, 0.3)
def crunch(f0, g=0.12): x = tt(0.16); m.add(bp(noise(0.16), 700, 3800) * np.exp(-x / 0.045) * g, f0)
def crunches(a, b, every=7.5, g=0.1):
    k = 0
    while a + k * every < b: crunch(a + k * every, g * m.rng.uniform(0.7, 1.1)); k += 1
def giggle(f0, n=6, g=0.06):
    for k in range(n): x = tt(0.09); q = 620 + 60 * (k % 2) - 300 * x; m.add(bp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR), 500, 2600) * np.sin(np.pi * x / 0.09) * g, f0 + k * 3.6)
def hum(f0, notes, g=0.05):  # sad little hum of the Counter
    for i, q0 in enumerate(notes): x = tt(0.7); q = q0 * (1 + 0.012 * np.sin(2 * np.pi * 5 * x)); p = 2 * np.pi * np.cumsum(q) / SR; m.add((np.sin(p) + 0.3 * np.sin(2 * p)) * np.sin(np.pi * x / 0.7) * g, f0 + i * 17)
def shimmer(f0, d=1.4, g=0.05):  # turning see-through
    for i, q in enumerate((1046, 1318, 1568, 2093)): x = tt(d); m.add(np.sin(2 * np.pi * q * x + 3 * np.sin(2 * np.pi * 4 * x)) * np.sin(np.pi * x / d) ** 2 * g / (1 + i * 0.4), f0 + i * 2, 1, (-1) ** i * 0.5)
def wood(f0, g=0.3): knock(f0, g); creak(f0 - 6, 0.3, g * 0.15)

def grind(f0, d, g=0.2):  # the giant rock slides
    x = tt(d); m.add(lp(noise(d), 420) * (0.55 + 0.45 * np.sin(2 * np.pi * 9 * x + 2 * np.sin(2 * np.pi * 1.3 * x))) * np.minimum(1, x / 0.15) * np.minimum(1, (d - x) / 0.25) * g, f0); rattle(f0, d, g * 0.12)
def bigwave(f0, f1, every, g=0.12):  # air moved by a house-sized hand
    k = 0
    while f0 + k * every < f1: whoosh(f0 + k * every, 0.55, g, 120, 900, 0.5 if k % 2 else -0.5); k += 1
def coo(f0, qs, g=0.09):  # soft voice of the giant
    for i, q0 in enumerate(qs): x = tt(0.55); q = q0 * (1 + 0.02 * np.sin(2 * np.pi * 4.5 * x) + 0.10 * np.sin(np.pi * x / 0.55)); p = 2 * np.pi * np.cumsum(q) / SR; m.add(lp(np.sin(p) + 0.45 * np.sin(2 * p) + 0.2 * np.sin(3 * p), 900) * np.sin(np.pi * x / 0.55) ** 0.8 * g, f0 + i * 14)
W = Wf; c = cut
def town(a, b, g=0.022): birds(a, (b - a) / 30, g)
# hook
wind(0, 2.0, 0.07); town(0, 58, 0.018); riser(8, 1.1, 0.06); lowhit(W(5), 0.7); stone(W(6), 0.4, 0.1); drone(30, 2.6, 0.07, 46)
def shove(a, b, every=24, g=0.09):  # rhythmic pushing: grunts, feet, stone
    k = 0
    while a + k * every < b: grunt(a + k * every, g * m.rng.uniform(0.7, 1.1)); grind(a + k * every + 2, 0.5, g * 1.3); steps(a + k * every + 5, a + k * every + 14, 9, g * 0.6); k += 1
shove(c['BASEL'], c['DAY'], 24, 0.08); whoosh(c['BASER'] - 3, 0.25, 0.14)
town(c['DAY'], c['NIGHT'], 0.03); steps(c['DAY'], c['SUNP'], 10, 0.05); cheer(m, 172, 1.1, 0.09)
whoosh(c['NIGHT'] - 4, 0.4, 0.18, 200, 1800); crickets(c['NIGHT'], 4.2, 0.022); drone(c['NIGHT'], 4.2, 0.07, 52); [(tick(270 + q * 4, 0.09, 900), pop(m, 271 + q * 4, 0.05)) for q in range(7)]; lowhit(270, 0.3)
whoosh(c['TEACH'] - 3, 0.25, 0.1); [knock(341 + q * 21, 0.16) for q in range(3)]; town(c['TEACH'], c['TEETH'], 0.014)
[(whoosh(c[k] - 4, 0.25, 0.22), lowhit(c[k], 0.45)) for k in ('TEETH', 'SOCK', 'EYES')]; [chomp(W(i), 0.28) for i in (46, 47, 49)]; growl(W(44), 1.3, 0.12); chomp(W(51), 0.4); growl(W(50), 0.8, 0.1); drone(485, 1.5, 0.1, 60); tick(W(56), 0.1, 700); tick(W(57), 0.1, 700); rattle(524, 1.2, 0.07); squeak(526, 0.05)
# a hundred years of pushing
shove(562, 824, 24, 0.13); ticks(588, 632, 0.0); [tick(590 + q * 2, 0.05, 1400 + 25 * q) for q in range(20)]; ding(m, 631, 0.12); [whoosh(c[k] - 3, 0.22, 0.14) for k in ('PUSHL', 'PBAK', 'PTEA', 'PGMA', 'PMON')]; rumble(779, 2.2, 0.16); lowhit(W(85), 0.4)
# ball
town(847, 922, 0.022); ding(m, W(92), 0.07); squeak(850, 0.03); steps(881, 902, 5, 0.12); slam(904, 0.5); boing(m, 904, 0.16); whoosh(905, 0.7, 0.3, 300, 4000); fall(912, 1.2, 0.05); wind(922, 1.2, 0.12); whoosh(926, 0.5, 0.2)
lowhit(W(102), 0.4); thud(m, 950, 0.2); inhale(980, 0.5, 0.12); wind(979, 2.4, 0.05); drone(979, 3.4, 0.06, 58); tick(1002, 0.05, 1500); heart(1005, 1050, 14, 0.18); fall(1050, 0.95, 0.1)
[(thud(m, f, g), boing(m, f, g * 0.45)) for f, g in ((1078, 0.55), (1093, 0.34), (1103, 0.2), (1110, 0.1))]; squeak(1079, 0.05); sparkle(1108, 0.08); whoosh(1129, 0.25, 0.1); rustle(1146, 0.5, 0.08); ding(m, W(123), 0.13); ding(m, W(124), 0.13, 2093); tick(W(125), 0.05, 1200); pop(m, W(128), 0.08)
# night joke + climb
crickets(1262, 1.0, 0.04); [stomp(1264 + 13 * q, 0.05) for q in range(3)]; drone(1262, 1.1, 0.07, 55); x_ = tt(0.45); m.add(bp(noise(0.45), 700, 5000) * np.sin(2 * np.pi * 14 * x_ * (1 - x_)) * 0.35, 1292); town(1300, 1331, 0.03)
[knock(1340 + q * 10, 0.16) for q in range(13)]; [grunt(1345 + q * 20, 0.05) for q in range(6)]; wind(1388, 5.8, 0.14); [whoosh(c[k] - 3, 0.3, 0.13) for k in ('CL1', 'CL2', 'CL3')]; breath(1431, 1.2, 0.08); knock(1476, 0.2); squeak(1494, 0.03); riser(1500, 1.7, 0.07); heart(1519, 1580, 13, 0.18); knock(1536, 0.2); lowhit(W(161), 0.6)
[(lowhit(f, 0.7), whoosh(f - 3, 0.3, 0.3), squeak(f + 2, 0.09)) for f in (1586, 1606)]; pop(m, 1636, 0.12); ding(m, W(167), 0.06); wind(1631, 11.6, 0.045); whoosh(1682, 0.5, 0.12); rustle(1690, 0.4, 0.07); rustle(1728, 0.6, 0.1); whoosh(1738, 0.4, 0.1)
[(rustle(c[k] - 5, 0.3, 0.12), lowhit(c[k], 0.4)) for k in ('PG1', 'PG2', 'PG3')]; chomp(W(182), 0.25); chomp(W(183), 0.25); tick(W(186), 0.1, 700); riser(1846, 1.0, 0.1); ding(m, W(193), 0.12, 880); lowhit(W(193), 0.5); drone(1900, 2.9, 0.1, 44); lowhit(W(197), 1.0)
# down, stop, crack
whoosh(1988, 0.5, 0.18, 200, 1500); crickets(2016, 2.4, 0.016); shove(2016, 2092, 24, 0.13); whoosh(2090, 0.25, 0.25); lowhit(2092, 0.5); [rustle(2124 + q * 2, 0.15, 0.05) for q in range(6)]; steps(2152, 2180, 4.5, 0.09); wind(2172, 0.8, 0.06)
snapS(2195, 0.8); stone(2195, 0.6, 0.4); lowhit(2195, 0.8); snapS(2209, 0.4); snapS(2223, 0.4); rattle(2198, 1.0, 0.1); grind(2214, 3.6, 0.45); rumble(2214, 3.6, 0.42); creak(2230, 1.6, 0.22); creak(2262, 1.5, 0.24); riser(2240, 2.3, 0.14); steps(2280, 2312, 4, 0.13); slam(2312, 0.8); lowhit(2312, 0.8); [grunt(2312 + q * 3, 0.1) for q in range(4)]
rumble(2316, 12.6, 0.16); [grind(2320 + q * 46, 1.0, 0.16) for q in range(8)]; [creak(2336 + q * 61, 0.9, 0.12) for q in range(6)]; rattle(2316, 12.4, 0.035); whoosh(2426, 0.4, 0.16); shove(2430, 2560, 26, 0.09); heart(2491, 2562, 15, 0.12)
[whoosh(c[k] - 3, 0.25, 0.16) for k in ('YELLM', 'READY', 'C3', 'C2', 'C1')]; lowhit(2591, 0.4); riser(2620, 2.6, 0.2); [lowhit(W(i), 0.6) for i in (265, 266, 267)]; [bong(W(i), 0.16) for i in (265, 266, 267)]
# boom
whoosh(2699, 0.6, 0.35, 150, 2000); fall(2700, 0.55, 0.05); giant(2716, 1.3); slam(2716, 1.0); lowhit(2716, 1.1); rumble(2716, 4.6, 0.5); grind(2716, 2.6, 0.4); [thud(m, 2719 + q * 3.1 + m.rng.uniform(0, 2), 0.34 * (1 - q / 42)) for q in range(34)]; rattle(2720, 4.0, 0.12); wind(2730, 4.2, 0.14); [boing(m, 2716, 0.05)]
[giant(2768 + q * 11, 0.55 - 0.07 * q) for q in range(6)]; breath(2826, 0.8, 0.07); [grunt(2826 + 6 * q, 0.04) for q in range(2)]
# sunset
shimmer(2866, 1.8, 0.06); sparkle(2884, 0.09); bong(W(284), 0.16); shimmer(2916, 2.0, 0.07); whoosh(2912, 0.9, 0.16, 200, 1500); cheer(m, 2930, 1.6, 0.08); town(2912, 3234, 0.014); breath(2972, 1.0, 0.05); sparkle(3044, 0.06)
whoosh(3085, 0.25, 0.1); pop(m, 3098, 0.12); [(whoosh(f - 3, 0.22, 0.2), thud(m, f, 0.35), cheer(m, f + 1, 0.75, 0.16)) for f in (3133, 3155)]; ding(m, 3133, 0.12); ding(m, 3157, 0.12, 1174); pop(m, 3183, 0.25); pop(m, 3187, 0.25); cheer(m, 3190, 1.5, 0.14); ding(m, W(310), 0.09)
# the tiny room
whoosh(3232, 0.4, 0.14, 200, 1600); drone(3234, 7.2, 0.075, 49); knock(3240, 0.14); crunch(3246, 0.1); crunch(3254, 0.1); crickets(3262, 6.0, 0.01); lowhit(W(327), 0.45); whoosh(3280, 1.6, 0.12, 150, 1200); creak(3342, 0.5, 0.06); ding(m, 3376, 0.05, 2637); [tick(3427 + 3.3 * q, 0.07 * (1 - q / 6), 3100) for q in range(5)]; lowhit(W(339), 0.8); breath(3440, 0.6, 0.06); tick(3453, 0.2, 900); lowhit(3454, 0.6)
m.save(WD + '/sfx.wav'); print('ok', T, T / 30)
