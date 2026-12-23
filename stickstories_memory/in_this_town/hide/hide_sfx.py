import sys, json, re
# usage: python3 hide_sfx.py <workdir with words.json + sfxlib.py> <HideEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
END0 = MW[-1][1] + 24; T = END0 + 22; m = Mix(T, seed=91)
src = open(SRC).read()
SH = [(k, int(v)) for k, v in re.findall(r'\["(\w+)", (-?\d+)\]', re.search(r'const BEATS[^=]*=\s*\[(.*?)\];', src, re.S).group(1))]
cut = {k: (0 if i == 0 else Wf(i) - 3) for k, i in SH}
keys = [k for k, _ in SH]; nxt = {k: (cut[keys[j + 1]] if j + 1 < len(keys) else T) for j, k in enumerate(keys)}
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
# hook
jingle(0, c['BREAD'] / 30, 0.02); crunches(0, c['BREAD'], 6.5, 0.07); cheer(m, 0, 2.0, 0.09); lowhit(Wf(6), 0.18)
whoosh(c['BREAD'] - 4, 0.35, 0.14); pop(m, c['BREAD'] + 4, 0.14); whoosh(c['SNOWM'] - 4, 0.35, 0.14); boing(m, c['SNOWM'] + 5, 0.06); whoosh(c['ROOF'] - 4, 0.4, 0.14); wind(c['ROOF'], (c['THING'] - c['ROOF']) / 30, 0.05); drone(c['THING'], (c['CALL'] - c['THING']) / 30, 0.09, 46); giant(c['THING'] + 22, 0.7); lowhit(Wf(43), 0.6); growl(Wf(43), 1.0, 0.05)
# the counter
ticks(c['COVER'], Wf(55), 0.07); [tick(Wf(56) + q * 2, 0.06, 1500 + 14 * q) for q in range(22)]; ding(m, Wf(59), 0.08); lowhit(c['RULE'], 0.3); riser(c['FINDS'], D('FINDS') / 30, 0.09); breath(c['FINDS'], 1.0, 0.07); [giant(c['AWAY'] + q, 0.45) for q in (12, 46)]; rustle(c['AWAY'], D('AWAY') / 30, 0.03)
# Toby, board, home
jingle(c['TOBY'], D('TOBY') / 30, 0.014); pop(m, c['TOBY'] + 5, 0.13); ding(m, Wf(93), 0.05); shimmer(Wf(94), 1.2, 0.02); [knock(c['PLATES'] + q, 0.07) for q in (-1, 5)]; ding(m, Wf(103) + 9, 0.09); squeak(Wf(117), 0.02); whoosh(c['BACK'] - 4, 0.4, 0.16); crunches(c['BACK'], c['C98'], 7, 0.1)
[lowhit(Wf(q), g) for q, g in ((124, 0.4), (125, 0.5), (126, 0.65))]; riser(c['C98'], (Wf(126) - c['C98']) / 30, 0.07); breath(c['READY'], 1.2, 0.09); drone(c['READY'], D('READY') / 30, 0.07, 48)
# finds
giant(c['FB'] + 2, 0.5); pop(m, Wf(133) + 2, 0.22); whoosh(Wf(133) - 3, 0.3, 0.2); giggle(Wf(139), 7, 0.08); rattle(c['GIG'], D('GIG') / 30, 0.02); giant(c['MAY'] + 2, 0.4); squeak(Wf(146), 0.04); [(whoosh(Wf(q) - 8, 0.3, 0.16), thud(m, Wf(q) + 5, 0.22), boing(m, Wf(q) + 6, 0.04)) for q in (148, 150, 152)]; [tick(Wf(156) + q * 9, 0.03, 1800) for q in range(int((c['FOOT'] - Wf(156)) / 9))]
whoosh(c['SPOT'] - 4, 0.35, 0.14); crunches(c['SPOT'], c['BOX'], 7, 0.12); creak(Wf(168), 0.5, 0.06); thud(m, Wf(169) + 9, 0.35); wood(Wf(173) + 12, 0.25)
# hiding: steps, heart, silence
heart(c['FOOT'], c['CAT'], 15, 0.15); drone(c['FOOT'], (c['CAT'] - c['FOOT']) / 30, 0.08, 44); giant(Wf(174), 0.6, 0.6); giant(Wf(174) + 22, 0.7, 0.4); giant(Wf(175), 0.9, 0.2); giant(Wf(176), 1.1); creak(Wf(178) - 4, 0.7, 0.13); wood(Wf(178) + 9, 0.3); breath(c['OPEN'] + 24, 1.3, 0.08); creak(c['EYE'] + 14, 0.8, 0.09); riser(c['EYE'], (Wf(186) - c['EYE']) / 30, 0.08); lowhit(Wf(187), 0.6); breath(Wf(189), 1.4, 0.1); lowhit(Wf(193), 0.4); breath(c['RIGHT'] + 6, 0.8, 0.08)
wood(Wf(200) - 2, 0.35); meow(Wf(200), 0.16, 760); whoosh(Wf(200), 0.5, 0.2); thud(m, Wf(200) + 23, 0.18); meow(Wf(205), 0.08, 620); hum(c['TOOK'], [392, 466], 0.02); lowhit(Wf(210), 0.25)
[bong(c['MID'] + q, 0.17) for q in (3, 24, 45)]; wind(c['GONE'], (c['STRG'] - c['GONE']) / 30, 0.08); wind(c['STRG'], (c['RUN'] - c['STRG']) / 30, 0.04); hum(c['STRG'] + 4, [311, 294, 262], 0.035); [tick(c['COUNT'] + q * 8, 0.05, 1300) for q in range(int(D('COUNT') / 8))]; lowhit(Wf(226), 0.25); lowhit(Wf(227), 0.3); lowhit(Wf(230), 0.55); inhale(Wf(230) - 2, 0.9, 0.1)
[giant(c['RUN'] + q, 0.65) for q in (4, 20)]; creak(c['HOUSE'], 0.8, 0.13); snapS(c['HOUSE'] + 2, 0.2); rustle(c['TREE'], D('TREE') / 30, 0.13); wind(c['CALLN'], D('CALLN') / 30, 0.09); hum(c['CALLN'] + 6, [349, 294], 0.06); wind(c['TOBYQ'], D('TOBYQ') / 30, 0.05); giggle(c['NICE'] + 2, 4, 0.03)
# morning
whoosh(c['SUN'] - 4, 0.45, 0.14); birds(c['SUN'], (c['KICK'] - c['SUN']) / 30, 0.03); [bong(Wf(258) + q, 0.16) for q in (0, 21, 42)]; wood(c['IWON'] + 1, 0.3); pop(m, c['IWON'] + 6, 0.15); cheer(m, c['IWON'] + 6, 1.4, 0.08); sparkle(Wf(261), 0.04); crunches(c['RAN'], c['KICK'], 6.5, 0.14); slam(Wf(271), 0.5); cheer(m, c['EVERY'], 2.2, 0.12); whoosh(c['MAY2'] - 4, 0.35, 0.12); meow(Wf(283), 0.06, 800); [chomp(c[k] + 12, 0.09) for k in ('BAK2', 'MAY2', 'CATC')]
steps(c['MOM1'], c['MOM1'] + 24, 7.5, 0.1); drone(c['LOOK'], (c['HUNT'] - c['LOOK']) / 30, 0.05, 50); lowhit(Wf(308), 0.55); shimmer(Wf(308) + 2, 1.6, 0.09); heart(Wf(308), c['HUNT'], 16, 0.14); hum(c['HUNT'] + 4, [294, 262, 233], 0.05); wind(c['HUNT'], (c['BEC'] - c['HUNT']) / 30, 0.05); drone(c['BEC'], (c['NIGHT'] - c['BEC']) / 30, 0.09, 44); shimmer(Wf(328), 1.2, 0.04); lowhit(Wf(329), 0.7)
# that night
ticks(c['NIGHT'], c['PULL'], 0.04); knock(Wf(333) + 9, 0.12); ding(m, Wf(333) + 10, 0.08); [ding(m, Wf(336) + q * 4, 0.05) for q in range(4)]; heart(c['PULL'], c['EYES'], 14, 0.17); creak(Wf(347) - 4, 1.2, 0.2); lowhit(Wf(347), 0.35); shimmer(c['BOY'], 1.2, 0.06); lowhit(Wf(355), 0.4); drone(c['EYES'], (T - c['EYES']) / 30, 0.06, 49); sparkle(Wf(359), 0.03); lowhit(Wf(367), 0.35); lowhit(Wf(370), 0.7); ding(m, Wf(370), 0.09); shimmer(Wf(370), 1.4, 0.05)
m.save(WD + '/sfx.wav'); print('ok', T, T / 30)
