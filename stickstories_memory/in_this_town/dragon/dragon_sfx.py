import sys, json, re
# usage: python3 dragon_sfx.py <workdir with words.json + sfxlib.py> <Dragon.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
END0 = MW[-1][1] + 30; T = END0 + 36; m = Mix(T, seed=31)
src = open(SRC).read()
SH = [(k, int(v)) for k, v in re.findall(r'\["(\w+)", (-?\d+)\]', re.search(r'const BEATS[^=]*=\s*\[(.*?)\];', src, re.S).group(1))]
cut = {k: (0 if i == 0 else Wf(i) - 3) for k, i in SH}
keys = [k for k, _ in SH]; nxt = {k: (cut[keys[j + 1]] if j + 1 < len(keys) else T) for j, k in enumerate(keys)}
dur = lambda k: (nxt[k] - cut[k]) / 30
def noise(d): return m.rng.normal(0, 1, int(SR * d))
def whoosh(f0, d=0.35, g=0.25, a=400, b=4000, pan=0): x = tt(d); m.add(bp(noise(d), a, b) * np.sin(np.pi * x / d) ** 2 * g, f0, 1, pan)
def lowhit(f0, g=0.5): x = tt(1.4); m.add(np.sin(2 * np.pi * 45 * x) * np.exp(-x / 0.45) * g, f0); m.add(lp(noise(1.4), 250) * np.exp(-x / 0.25) * g * 0.5, f0)
def sparkle(f0, g=0.08):
    for k in range(7): x = tt(0.5); q = 1800 + k * 260; m.add(np.sin(2 * np.pi * q * x) * np.exp(-x / 0.12) * g, f0 + k * 1.5, 1, (k - 3) / 4)
def flaps(f0, d, rate=0.32, g=0.06):  # one flap per wing cycle (phase speed rate per frame)
    n = int(d * 30 * rate / (2 * np.pi))
    for k in range(n): whoosh(f0 + k * 2 * np.pi / rate, 0.22, g, 120, 900)
def roar(f0, g=0.18, p=1.0, d=0.9):
    x = tt(d); q = (110 + 60 * np.sin(np.pi * x / d)) * p; s = lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) + 0.6 * noise(d), 1400) * np.minimum(1, x / 0.05) * np.minimum(1, (d - x) / 0.3); m.add(s * g, f0)
def firewhoosh(f0, d=0.8, g=0.2):
    x = tt(d); s = bp(noise(d), 200, 3000) * np.minimum(1, x / 0.08) * np.minimum(1, (d - x) / 0.25); m.add(s * g, f0)
    for k in range(int(d * 18)): x2 = tt(0.03); m.add(bp(noise(0.03), 2000, 7000) * np.exp(-x2 / 0.008) * g * 0.6, f0 + m.rng.uniform(0, d * 30))
def crack(f0, g=0.2):
    for k in range(3): x = tt(0.04); m.add(bp(noise(0.04), 1500, 6000) * np.exp(-x / 0.008) * g, f0 + k * 2.5)
def cluck(f0, g=0.1, n=3, p=1.0):
    for k in range(n): x = tt(0.09); q = (620 + 180 * (k % 2)) * p; m.add(bp(ss.sawtooth(2 * np.pi * q * x) + 0.3 * noise(0.09), 500, 3500) * np.sin(np.pi * x / 0.09) * g, f0 + k * 4)
def snore(f0, d, g=0.06, every=40):
    for k in range(int(d * 30 / every)):
        x = tt(0.9); s = lp(noise(0.9) * (1 + 0.8 * ss.square(2 * np.pi * 28 * x)), 300) * np.sin(np.pi * x / 0.9) ** 2; m.add(s * g, f0 + k * every)
def song(f0, d, g=0.05):
    mel = [76, 79, 83, 81, 79, 76, 74, 76]; step = 0.45
    for k in range(int(d / step)):
        x = tt(step * 1.3); q = 440 * 2 ** ((mel[k % len(mel)] - 69) / 12) * (1 + 0.01 * np.sin(2 * np.pi * 5 * x))
        m.add((np.sin(2 * np.pi * q * x) + 0.3 * np.sin(2 * np.pi * q * 2 * x)) * np.minimum(1, x / 0.08) * np.exp(-x / 0.5) * g, f0 + k * step * 30, 1, 0.2 * np.sin(k))
    x = tt(d); m.add(np.sin(2 * np.pi * 110 * x) * 0.4 * np.minimum(1, x / 1) * np.minimum(1, (d - x) / 1) * g, f0)
def splash(f0, g=0.3): x = tt(0.9); m.add(bp(noise(0.9), 300, 5000) * np.exp(-x / 0.25) * g, f0); thud(m, f0, g * 0.6)
def clang(f0, g=0.15):
    x = tt(0.7); s = sum(np.sin(2 * np.pi * q * x) * a for q, a in ((523, 0.6), (1397, 0.5), (2205, 0.4), (3100, 0.3))); m.add(s * np.exp(-x / 0.18) * g, f0)
def crunch(f0, g=0.3):
    lowhit(f0, g * 0.7)
    for k in range(14): x = tt(0.05); m.add(bp(noise(0.05), 800, 5000) * np.exp(-x / 0.015) * g * m.rng.uniform(0.2, 0.6), f0 + m.rng.uniform(0, 18))
def drone(f0, d, g=0.05, q=55): x = tt(d); m.add((np.sin(2 * np.pi * q * x) + 0.5 * np.sin(2 * np.pi * q * 1.5 * x * 1.003)) * np.minimum(1, x / 1.2) * np.minimum(1, (d - x) / 0.8) * g, f0)
def laugh(f0, g=0.08):
    for k in range(6): x = tt(0.11); q = 520 + 60 * (k % 2); m.add(bp(ss.sawtooth(2 * np.pi * q * x) + noise(0.11) * 0.3, 400, 2500) * np.sin(np.pi * x / 0.11) * g, f0 + k * 4)
def crowdlaugh(f0, d=1.4, g=0.08):
    for k in range(12): laugh(f0 + m.rng.uniform(0, max(1, d * 30 - 20)), g * m.rng.uniform(0.5, 1))
def shock(f0, g=0.4):
    lowhit(f0, g); whoosh(f0, 1.2, g * 0.5, 200, 6000)
    for k in range(4): x = tt(0.6); m.add(np.sin(2 * np.pi * 70 * x) * np.exp(-x / 0.2) * g * 0.4 * 0.7 ** k, f0 + 6 + k * 7)

for k in keys[1:]: whoosh(cut[k] - 5, 0.28, 0.045, 300, 2500)
# day: dragon town
flaps(0, dur('OPEN') + dur('MAIL'), 0.33, 0.05); roar(Wf(4), 0.08, 1.3, 0.7)
for q in range(6): whoosh(cut['MAIL'] + q * 12 + 4, 0.3, 0.03, 1500, 6000)
flaps(cut['GRANNY'], dur('GRANNY') * 0.7, 0.35, 0.06); thud(m, cut['GRANNY'] + int(dur('GRANNY') * 30 * 0.92), 0.25)
firewhoosh(Wf(28), 1.0, 0.2); sparkle(Wf(30), 0.07)
cluck(Wf(33), 0.05, 2, 1.5); firewhoosh(Wf(39), 0.15, 0.05); firewhoosh(Wf(41), 0.4, 0.1); laugh(Wf(41) + 4, 0.06)
sparkle(Wf(51), 0.09); drone(Wf(51), 1.4, 0.03, 220)
for q in range(4): crack(Wf(58) + q * 6, 0.12)
lowhit(cut['BOOM'] + 2, 0.45); pop(m, cut['BOOM'] + 2, 0.3); sparkle(cut['BOOM'] + 4, 0.1); roar(cut['NEWD'] + 2, 0.08, 2.2, 0.5)
# Max + Nugget
wah(m, Wf(64), 0.05); ding(m, Wf(74), 0.06, 784)
for q in range(4): crack(Wf(78) + q * 5, 0.1)
pop(m, cut['CHICK'] + 2, 0.25); cluck(Wf(82), 0.12, 3)
cluck(Wf(84), 0.1, 2); for_q = [whoosh(Wf(87) + q * 7, 0.15, 0.05, 800, 3000) for q in range(4)]; thud(m, Wf(89), 0.2)
pop(m, Wf(92), 0.08); wah(m, Wf(92) + 6, 0.05)
whoosh(cut['STREET'] + 10, 1.0, 0.07, 150, 1500); cluck(cut['STREET'] + 6, 0.07, 3)
crowdlaugh(cut['LAUGH'], 1.3, 0.09)
for q in range(int(dur('WALK') * 30 / 13)): thud(m, cut['WALK'] + q * 13, 0.06)
# night
drone(cut['NIGHT'], (cut['NOBODY'] - cut['NIGHT']) / 30, 0.04, 49)
whoosh(cut['BIRD'], 1.2, 0.12, 80, 800); lowhit(cut['BIRD'] + 18, 0.4); roar(Wf(121), 0.1, 0.5, 1.2)
song(Wf(129), (cut['NOBODY'] - Wf(129)) / 30, 0.05)
for q in range(4): whoosh(Wf(139) + q * 6, 0.4, 0.03, 200, 1200)
snore(cut['AIR'], dur('AIR'), 0.05, 30)
crunch(cut['CRASH'] + int(dur('CRASH') * 30 * 0.38), 0.35); thud(m, cut['CRASH'] + int(dur('CRASH') * 30 * 0.75), 0.3)
splash(cut['FOUNTAIN'] + int(dur('FOUNTAIN') * 30 * 0.52), 0.4)
snore(cut['NOBODY'], (cut['LOOKED'] - cut['NOBODY']) / 30, 0.05, 44)
song(cut['KEPT'], dur('KEPT'), 0.04)
whoosh(Wf(196), 0.5, 0.1, 300, 2000); splash(Wf(198), 0.3)
snore(Wf(203), 1.2, 0.16, 18)
for q in range(int(dur('POTS') * 30 / 10.5)): clang(cut['POTS'] + 4 + q * 10.5, 0.1)
lowhit(cut['LOOKED'] + 6, 0.25); roar(Wf(214), 0.1, 0.45, 1.0)
for q in range(8): thud(m, cut['RAN'] + q * 6, 0.08)
cluck(cut['CHICKEN2'] + 2, 0.08, 2); sparkle(Wf(234), 0.08); ding(m, Wf(235), 0.08, 1319)
for q in range(int(dur('TOWER') * 30 / 9)): thud(m, cut['TOWER'] + q * 9, 0.06)
whoosh(cut['ARM'], 1.2, 0.04, 200, 1500)
lowhit(cut['SAW'] + 4, 0.2); roar(cut['FLEW'], 0.18, 0.4, 1.4); flaps(cut['FLEW'], dur('FLEW') + dur('MIC') + dur('HOLD') + dur('SCREAM'), 0.3, 0.07)
whoosh(Wf(258), 0.2, 0.05, 1000, 4000); m.add(np.sin(2 * np.pi * 2400 * tt(0.6)) * np.exp(-tt(0.6) / 0.25) * 0.03, Wf(263))
x = tt(1.4); m.add(bp(noise(1.4), 300, 2500) * (x / 1.4) ** 2 * 0.08, cut['SCREAM'] + 8)  # inhale
shock(Wf(274), 0.45); sparkle(Wf(274) + 2, 0.08)
for q in range(5): whoosh(Wf(275) + q * 6, 0.5, 0.05, 400, 5000)
flaps(cut['HEARD'], dur('HEARD'), 0.5, 0.06)
for q in range(6): roar(Wf(281) + q * 3, 0.06, 0.8 + 0.15 * q, 0.6)
roar(Wf(285), 0.14, 1.0, 0.8)
for q in range(4): firewhoosh(cut['ANGRY'] + q * 3, 1.2, 0.08)
whoosh(cut['GONE'] + 10, 1.4, 0.07, 80, 900); sparkle(Wf(295), 0.05)
# morning
cluck(Wf(298), 0.1, 3); x = tt(1.2); m.add(bp(ss.sawtooth(2 * np.pi * np.cumsum(700 + 300 * np.sin(np.pi * x / 1.2)) / SR), 500, 3500) * np.sin(np.pi * x / 1.2) * 0.06, Wf(299))
crowdlaugh(cut['LAUGHS'], 1.0, 0.05); cheer(m, cut['LAUGHS'] + 4, 1.4, 0.07)
pop(m, Wf(307), 0.12); pop(m, Wf(315), 0.12)
m.save(WD + '/sfx.wav'); print('ok', T)
