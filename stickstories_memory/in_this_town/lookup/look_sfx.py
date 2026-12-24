import sys, json, re
# usage: python3 look_sfx.py <workdir with words.json + sfxlib.py> <LUEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
T = 3510; m = Mix(T, seed=77)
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
town(0, 78); riser(12, 1.7, 0.06); whoosh(60, 0.25, 0.22); thud(m, 66, 0.4); pop(m, 67, 0.14); squeak(69, 0.05); whoosh(76, 0.35, 0.16, 200, 2000); lowhit(W(9), 0.4)
steps(c['HATS'], c['BAK'], 9.5, 0.09); town(c['HATS'], c['ELI'], 0.018); [knock(155 + q, 0.07) for q in (2, 20, 39)]; breath(c['BAK'], 1.7, 0.05); m.add(bp(noise(1.7), 3500, 9000) * 0.018, c['BAK'])
whoosh(c['MAY'] - 4, 0.3, 0.12); pop(m, c['MAY'] + 4, 0.16); whoosh(c['INS'] - 3, 0.25, 0.1); tick(W(26) + 10, 0.06, 1500); tick(W(26) + 17, 0.05, 1300)
steps(c['CAT'], 309, 7, 0.03); meow(326, 0.09, 720); whoosh(c['SIGN'] - 4, 0.4, 0.12); steps(c['SIGN'], c['S1'], 11, 0.06)
[(knock(c[k] , 0.3), lowhit(c[k], 0.22 + 0.08 * i)) for i, k in enumerate(('S1', 'S2', 'S3'))]
squeak(466, 0.08); pop(m, 468, 0.12); fall(470, 1.1, 0.0); x_ = tt(1.2); m.add(np.sin(2 * np.pi * np.cumsum(500 + 700 * x_) / SR) * np.exp(-x_ / 0.6) * 0.035, 470)
steps(c['GMA'], c['GMA'] + 60, 12, 0.03); drone(c['GMA2'], 2.4, 0.07, 65); shimmer(W(59), 1.3, 0.035); lowhit(W(63), 0.35)
# kite
steps(c['ELI'], c['KITE'], 2 * np.pi / 0.5 / 2, 0.12); wind(c['ELI'], 5.0, 0.08); ding(m, W(65), 0.07); whoosh(758, 0.8, 0.16, 300, 3000); thud(m, 783, 0.3); boing(m, 784, 0.07); rustle(c['TREE'], 0.7, 0.05); whoosh(c['SKY'] - 3, 0.5, 0.14); drone(c['SKY'], 2.0, 0.07, 48)
[(creak(856 + q, 0.35, 0.12), grunt(858 + q, 0.05)) for q in (2, 17)]; whoosh(891, 0.55, 0.4); squeak(893, 0.06); thud(m, 912, 0.55); [knock(912 + q, 0.1) for q in (6, 11)]; skid(913, 0.3, 0.05)
heart(923, 974, 13, 0.2); riser(934, 1.25, 0.12)
# it
lowhit(976, 0.75); wind(974, 2.0, 0.1); shimmer(980, 1.6, 0.05); drone(976, 5.4, 0.1, 44); squeak(1012, 0.015); lowhit(c['STARE'], 0.6); heart(c['FRZ'], c['TILT'], 15, 0.16); creak(1121, 0.3, 0.03); [creak(1153 + q, 0.6, 0.12) for q in (0, 6)]; coo(1160, [150], 0.1)
ding(m, 1195, 0.09); [ding(m, 1218 + q * 3, 0.07, 1046 * (1 + 0.25 * q)) for q in range(3)]; coo(1219, [165, 208], 0.12); whoosh(1246, 0.3, 0.1); whoosh(1258, 0.3, 0.1)
bigwave(1262, 1357, 13, 0.34); wind(1266, 3.0, 0.14); rustle(1270, 2.9, 0.05); coo(1284, [196, 247, 220], 0.13); sparkle(1306, 0.05); giggle(1326, 6, 0.06)
# the rock
rumble(1355, 3.4, 0.4); rattle(1360, 2.8, 0.09); lowhit(c['DARK'], 0.7); fall(1402, 1.3, 0.05); drone(1401, 5.2, 0.12, 41); bigwave(1444, 1470, 13, 0.2); grind(1462, 1.3, 0.22); lowhit(W(141), 0.95); drone(c['ROCK'], 2.4, 0.13, 36)
ticks(1572, 1645, 0.0); [tick(1572 + q * 2.5, 0.06, 1500 + 22 * q) for q in range(26)]; whoosh(1570, 0.5, 0.18); [whoosh(1570 + q * 25.6, 0.7, 0.12, 200, 1500) for q in range(1, 3)]; ding(m, 1636, 0.14); creak(1650, 0.9, 0.1); grind(1712, 1.3, 0.34); creak(1718, 0.7, 0.14); lowhit(1716, 0.4)
[cheer(m, a, 1.7, 0.10) for a in (1760,)]; [squeak(1764 + 9 * q, 0.03) for q in range(5)]; whoosh(1822, 0.4, 0.12); ding(m, 1851, 0.05); riser(1826, 1.4, 0.06); sparkle(1874, 0.09); coo(1878, [220, 277, 330], 0.15); coo(1930, [247, 294, 330], 0.09); drone(1916, 2.0, 0.03, 98)
bigwave(1996, 2107, 11, 0.36); wind(1996, 3.6, 0.12); coo(2004, [262, 330, 294], 0.12); grind(2010, 3.2, 0.2); lowhit(2076, 0.6); heart(2078, 2107, 11, 0.2)
# the fall
fall(2107, 2.0, 0.09); rumble(2107, 5.8, 0.34); grind(2107, 1.2, 0.26)
[(pop(m, 2148 + q * 4.5, 0.42), whoosh(2147 + q * 4.5, 0.22, 0.16)) for q in range(6)]; creak(2196, 1.5, 0.3); creak(2204, 1.2, 0.24); bones(2196, 1.4, 0.1); slam(2198, 0.3); rattle(2200, 1.4, 0.07)
cheer(m, 2238, 1.5, 0.13); bigwave(2284, 2372, 10, 0.32); rumble(2284, 11, 0.15); coo(2292, [294, 349, 330], 0.13); coo(2342, [330, 392], 0.13); grind(2300, 1.8, 0.16)
ding(m, 2374, 0.1); [ding(m, 2404 + q * 4, 0.1, 1046 * (1 + 0.25 * q)) for q in range(3)]; whoosh(2437, 0.25, 0.25); lowhit(2440, 0.35); whoosh(2494, 0.3, 0.2); [whoosh(2496 + 3 * q, 0.2, 0.08) for q in range(6)]
whoosh(2548, 0.2, 0.2); knock(2566, 0.18); whoosh(2590, 0.2, 0.2); boing(m, 2592, 0.05); whoosh(2618, 0.2, 0.18); meow(2621, 0.1, 820); riser(2634, 1.9, 0.18); whoosh(2648, 1.2, 0.4, 100, 900)
giant(2692, 1.25); slam(2692, 0.9); lowhit(2692, 1.0); rattle(2696, 1.6, 0.16); rumble(2692, 1.8, 0.3); tick(2752, 0.12, 2600); squeak(2760, 0.05); ding(m, 2764, 0.05, 2093)
# push + throw
[(whoosh(q - 6, 0.4, 0.26, 150, 1800), grunt(q - 1, 0.09), grind(q, 0.5, 0.2)) for q in (2798, 2822, 2846)]; riser(2836, 1.05, 0.12)
whoosh(2866, 1.4, 0.8, 120, 2600); lowhit(2868, 1.0); wind(2868, 1.6, 0.2); x_ = tt(1.9); m.add(np.sin(2 * np.pi * np.cumsum(420 + 760 * x_ / 1.9) / SR) * np.sin(np.pi * x_ / 1.9) * 0.05, 2874); cheer(m, 2874, 1.3, 0.2)
thud(m, 2934, 0.8); boing(m, 2935, 0.2); bong(2934, 0.14); rattle(2937, 0.5, 0.05)
# thanks
town(2955, 3184, 0.022); coo(2958, [196, 165], 0.12); breath(2956, 1.3, 0.08); cheer(m, 3012, 1.2, 0.14); sparkle(3018, 0.06); coo(3026, [262, 330, 392], 0.13); bong(3070, 0.32); bong(3092, 0.24); cheer(m, 3098, 2.9, 0.16); bigwave(3102, 3184, 11, 0.24); wind(3102, 2.6, 0.07); meow(3150, 0.05, 780)
# night
crickets(3184, 9.0, 0.02); whoosh(3182, 0.5, 0.1); drone(3216, 6.6, 0.07, 52); ding(m, 3218, 0.05, 1174); creak(3262, 0.7, 0.05); whoosh(3300, 0.9, 0.22, 150, 1500); lowhit(W(329), 0.6); whoosh(3336, 1.0, 0.2, 150, 1500); lowhit(W(333), 0.45)
riser(3414, 1.1, 0.16); lowhit(3448, 1.1); drone(3446, 2.1, 0.22, 34); squeak(3448, 0.03); [creak(3426 + q, 0.4, 0.05) for q in (0, 12)]; whoosh(3476, 0.25, 0.14, 150, 1200); coo(3426, [147, 131], 0.09)
m.save(WD + '/sfx.wav'); print('ok', T, T / 30)
