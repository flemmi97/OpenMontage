import sys, json, re
# usage: python3 lava_sfx.py <workdir with words.json + sfxlib.py> <Lava.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
END0 = MW[-1][1] + 30; T = END0 + 36; m = Mix(T, seed=47)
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


def siren(f0, d, g=0.07):
    x = tt(d); q = 620 + 220 * np.sin(2 * np.pi * 0.55 * x); s = ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) * 0.5 + np.sin(2 * np.pi * np.cumsum(q) / SR)
    m.add(lp(s, 2600) * np.minimum(1, x / 0.3) * np.minimum(1, (d - x) / 0.4) * g, f0)
def bubbles(f0, d, g=0.05, rate=6):
    for k in range(int(d * rate)):
        x = tt(0.12); q = m.rng.uniform(140, 420); m.add(np.sin(2 * np.pi * np.cumsum(q * (1 + 2 * x / 0.12)) / SR) * np.exp(-x / 0.04) * g * m.rng.uniform(0.4, 1), f0 + m.rng.uniform(0, d * 30))
    x = tt(d); m.add(lp(noise(d), 160) * np.minimum(1, x / 0.6) * np.minimum(1, (d - x) / 0.6) * g * 1.6, f0)
def screech(f0, d=0.7, g=0.06):
    x = tt(d); q = 2400 + 500 * np.sin(2 * np.pi * 7 * x); m.add(bp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) + noise(d), 1500, 5000) * np.sin(np.pi * x / d) * g, f0)
def hiss(f0, d, g=0.08): x = tt(d); m.add(bp(noise(d), 2500, 9000) * np.minimum(1, x / 0.1) * np.exp(-x / (d * 0.5)) * g, f0)
def beep(f0, g=0.06, q=1760): x = tt(0.14); m.add(np.sin(2 * np.pi * q * x) * np.minimum(1, (0.14 - x) / 0.02) * g, f0)
def giggle(f0, g=0.06):
    for k in range(5): x = tt(0.09); q = 900 + 120 * (k % 2); m.add(bp(np.sin(2 * np.pi * q * x) + 0.2 * noise(0.09), 600, 4000) * np.sin(np.pi * x / 0.09) * g, f0 + k * 3.5)
def roll(f0, d, g=0.04): x = tt(d); m.add(lp(noise(d), 500) * (1 + 0.5 * np.sin(2 * np.pi * 9 * x)) * np.minimum(1, x / 0.3) * np.minimum(1, (d - x) / 0.3) * g, f0)
def scream(f0, g=0.06):
    for k in range(6): x = tt(0.8); q = m.rng.uniform(500, 900); m.add(bp(ss.sawtooth(2 * np.pi * np.cumsum(q * (1 + 0.1 * np.sin(2 * np.pi * 6 * x))) / SR), 500, 3000) * np.sin(np.pi * x / 0.8) * g * m.rng.uniform(0.4, 1), f0 + m.rng.uniform(0, 8))

for k in keys[1:]: whoosh(cut[k] - 5, 0.28, 0.045, 300, 2500)
# act 1
bubbles(0, (cut['NOON']) / 30, 0.05); pop(m, Wf(8), 0.18); lowhit(Wf(8), 0.2)
ding(m, Wf(12), 0.07, 988)
siren(cut['SIREN'], (cut['KNOWS'] - cut['SIREN']) / 30, 0.07); lowhit(cut['SIREN'] + 2, 0.3)
bubbles(cut['SIXTY'], (cut['MAX'] - cut['SIXTY']) / 30, 0.04)
for q in range(6): whoosh(cut['SIXTY'] + 6 + q * 7, 0.3, 0.05, 600, 4000); thud(m, cut['SIXTY'] + 16 + q * 7, 0.08)
whoosh(cut['BAKER'] + 4, 0.35, 0.08, 500, 3000); thud(m, cut['BAKER'] + 14, 0.15)
for q in range(4): thud(m, cut['MAIL'] + q * 9, 0.06)
for q in range(int(dur('GRANNY') * 30 / 35) + 2): whoosh(cut['GRANNY'] + q * 35, 0.6, 0.05, 200, 1500)
giggle(Wf(51), 0.03); ding(m, Wf(51), 0.06, 1319)
bubbles(cut['MAX'], (cut['BUT'] - cut['MAX']) / 30, 0.035)
whoosh(cut['BEST'] + 4, 0.6, 0.1, 300, 4000); thud(m, cut['BEST'] + 30, 0.2); sparkle(cut['BEST'] + 20, 0.06)
wah(m, Wf(75), 0.06); thud(m, Wf(76), 0.15)
roll(cut['CHAIR'], 1.0, 0.04); ding(m, Wf(85), 0.06, 784)
# act 2
siren(cut['SIREN2'], (cut['STOP'] - cut['SIREN2']) / 30, 0.035); lowhit(cut['SIREN2'] + 2, 0.3)
for q in range(6): whoosh(cut['JUMPED'] + q * 4, 0.3, 0.05, 600, 4000)
wah(m, cut['COULDNT'] + 4, 0.05)
for q in range(5): crack(cut['CRACKS'] + 6 + q * 8, 0.1)
lowhit(cut['CAME'] + 2, 0.4); bubbles(cut['CAME'], (cut['BUS'] - cut['CAME']) / 30, 0.06, 9)
roll(cut['ROLL'], (cut['BUMP'] - cut['ROLL']) / 30, 0.06); whoosh(cut['FASTER'], 1.0, 0.08, 300, 3000)
bubbles(cut['FOUNTAIN'] + 6, 1.6, 0.06, 14); hiss(cut['FOUNTAIN'] + 8, 1.5, 0.05)
screech(cut['SMOKE'] + 4, 1.2, 0.06); hiss(cut['SMOKE'] + 6, 1.2, 0.06)
thud(m, cut['BUMP'] + 8, 0.3); whoosh(cut['BUMP'] + 9, 1.0, 0.14, 200, 4000)
lowhit(cut['BUS'] + 2, 0.5); thud(m, cut['BUS'] + 2, 0.35); sparkle(cut['BUS'] + 4, 0.06)
bubbles(cut['BUS'], (cut['STOP'] - cut['BUS']) / 30, 0.035)
cheer(m, cut['FORTY'] + 8, 2.2, 0.09); scream(Wf(166), 0.06)
roll(cut['SCREAM'], (cut['HOOK'] - cut['SCREAM']) / 30, 0.04)
giggle(cut['LAUGH'] + 6, 0.07); giggle(cut['LAUGH'] + 40, 0.06); giggle(cut['LAUGH'] + 70, 0.05)
whoosh(cut['CRUTCH'] + 4, 0.4, 0.08, 400, 3000)
for i in (217, 218, 219): beep(Wf(i), 0.06)
clang(cut['HOOK'] + 6, 0.12); lowhit(cut['HOOK'] + 6, 0.2)
whoosh(cut['PULL'] + 2, 0.9, 0.12, 200, 3000); thud(m, cut['PULL'] + 26, 0.12)
giggle(cut['NOSE'] + 8, 0.07); pop(m, cut['NOSE'] + 6, 0.1)
for i in (243, 244, 245): beep(Wf(i), 0.08, 1760)
beep(Wf(246), 0.1, 2637); hiss(cut['STOP'] + 4, 2.4, 0.12); lowhit(cut['STOP'] + 2, 0.25)
hiss(cut['COOL'], 2.0, 0.07)
cheer(m, cut['TOWN'] + 10, 3.0, 0.1); giggle(cut['NOW'] + 20, 0.06); laugh(cut['GRANDMA'] + 10, 0.03)
pop(m, Wf(290), 0.12); pop(m, Wf(300), 0.12)
m.save(WD + '/sfx.wav'); print('ok', T)
