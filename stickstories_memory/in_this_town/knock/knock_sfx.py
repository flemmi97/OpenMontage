import sys, json, re
# usage: python3 knock_sfx.py <workdir with words.json + sfxlib.py> <KnockEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
END0 = MW[-1][1] + 26; T = END0 + 34; m = Mix(T, seed=77)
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
KA = [3, 16, 29, 42, 55, 68]  # knock contact frames of knockA (13-frame cycle)
def kn(k, g):
    for q in KA:
        if q < D(k) - 2: knock(cut[k] + q, g)
c = cut
drone(0, T / 30 - 1, 0.03, 49)
crickets(0, c['SALT'] / 30); crickets(c['DOGS'], (c['THEO'] - c['DOGS']) / 30)
kn('HOOK', 0.28); ticks(c['CLOCK0'], c['FIST'], 0.09); bong(c['CLOCK0'] + 2, 0.08); kn('FIST', 0.36); lowhit(Wf(18), 0.25)
whoosh(c['STREET'] - 4, 0.4, 0.14); wind(c['STREET'], 2.5, 0.05); [pop(m, c[k] + 3, 0.07) for k in ['FACE', 'VOICE', 'HOODIE']]
creak(c['LETIN'] + 2, 0.7, 0.12); steps(c['PLACE'], c['PLACE'] + 16, 8, 0.06); slam(c['PLACE'] + round(0.62 * D('PLACE')), 0.4); [knock(c['PLACE'] + round(0.7 * D('PLACE')) + q * 8, 0.16) for q in range(3)]
whoosh(c['BAKER'] - 4, 0.4, 0.13); creak(c['BAKER'] + 4, 0.6, 0.1); rattle(c['SALT'] + 3, D('SALT') / 30 - 0.2, 0.06); creak(c['TEACH'] + 4, 0.6, 0.1)
sparkle(c['SMILE'] + 3, 0.02); ticks(c['ALLDAY'], c['BLINK'], 0.07); drone(c['BLINK'], D('BLINK') / 30, 0.08, 62); lowhit(Wf(63), 0.2)
whoosh(c['THREE'] - 4, 0.4, 0.13); [pop(m, c[k] + 4, 0.12) for k in ['DOGS', 'FORGET', 'SHADOW']]; [bark(c['DOGS'] + 8 + q * 8.4, 0.14) for q in range(6)]; growl(c['DOGS'], D('DOGS') / 30, 0.05); boing(m, c['FORGET'] + 20, 0.06); lowhit(Wf(88), 0.18)
whoosh(c['THEO'] - 4, 0.4, 0.13); pop(m, c['THEO'] + 5, 0.12); ticks(c['ALONE'], c['LOCKD'], 0.05); [snapS(f, 0.16) for f in (c['LOCKD'] + round(.55 * D('LOCKD')), c['LOCKW'] + round(.55 * D('LOCKW')))]; rattle(c['FLAP'] + 14, 0.5, 0.08); boing(m, c['NOCAT'] + 12, 0.07)
ticks(c['NOCAT'], c['NINE'], 0.05); [bong(c['NINE'] + q * 9, 0.15) for q in range(2)]; [(knock(Wf(q), 0.6), lowhit(Wf(q), 0.22)) for q in (122, 123, 124)]
steps(c['TIPTOE'], c['PEEP'], 9.5, 0.025); heart(c['TIPTOE'], c['MUDDY'], 14, 0.12); lowhit(Wf(133), 0.35); wind(c['PEEP'], (c['NICE'] - c['PEEP']) / 30, 0.05); lowhit(Wf(148), 0.2)
whoosh(c['NICE'] - 4, 0.4, 0.13); ding(m, Wf(159), 0.06); [tick(c['LUCKY'] + q * 5.7, 0.03, 500) for q in range(9)]; sparkle(c['CARD'] + 4, 0.025); drone(c['QUIET'], (c['NOBODY'] - c['QUIET']) / 30, 0.04, 73)
lowhit(Wf(190), 0.28); thud(m, c['HAND'] + round(.4 * D('HAND')), 0.16); heart(c['HAND'], c['EASY'], 16, 0.1); pop(m, c['EASY'] + 3, 0.09); heart(c['IWROTE'], c['GROWL'], 12, 0.14); whoosh(c['FORGOT'] + 3, 0.4, 0.09); riser(c['IWROTE'], (Wf(214) - c['IWROTE']) / 30, 0.07); lowhit(Wf(215), 0.2)
whoosh(c['GROWL'] - 4, 0.4, 0.13); growl(c['GROWL'] + 2, (c['LIGHT'] - c['GROWL']) / 30, 0.12); lowhit(Wf(239), 0.35); [bark(c['ATME'] + round(.78 * D('ATME')) + q * 8, 0.2) for q in range(2)]
snapS(c['LIGHT'] + 12, 0.3); [ding(m, Wf(q), 0.05, 900 - 80 * j) for j, q in enumerate((249, 254, 258))]; growl(c['DOGSH'], 1.0, 0.06); riser(c['DOWN'], (c['OH'] - c['DOWN']) / 30, 0.09); lowhit(c['OH'] + 2, 0.5)
heart(c['OH'], c['NIGHTB'], 13, 0.16); whoosh(c['NIGHTB'] - 4, 0.5, 0.2); wind(c['NIGHTB'], (c['ME'] - c['NIGHTB']) / 30, 0.08); steps(c['NIGHTB'], c['NINE2'], 9, 0.06); bong(c['NINE2'] + 2, 0.14); creak(c['COLD'], 0.5, 0.1); splash(c['MUDP'] + 3, 0.22); slam(c['SLAM'] + round(.72 * D('SLAM')), 0.6)
kn('ME', 0.4); lowhit(Wf(282), 0.4); kn('BOY', 0.22); pop(m, Wf(299), 0.12); lowhit(Wf(303), 0.2); riser(c['DONT'], (Wf(307) - c['DONT']) / 30, 0.06); drone(c['TELL'], D('TELL') / 30, 0.09, 58); lowhit(Wf(307), 0.4)
whoosh(c['CLUES'] - 4, 0.4, 0.13); pop(m, Wf(317), 0.14); pop(m, Wf(322), 0.1); [knock(END0 + q * 9, 0.35) for q in range(3)]
m.save(WD + '/sfx.wav'); print('ok', T, T / 30)
