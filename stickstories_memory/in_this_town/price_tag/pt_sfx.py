import sys, json, re, os
# usage: python3 pt_sfx.py <workdir with words.json + sfxlib.py> <PriceTag.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0] if i >= 0 else MW[0][0]
END0 = MW[-1][1] + 24; T = END0 + 40; m = Mix(T, seed=11)
src = open(SRC).read()
SH = [(k, int(v)) for k, v in re.findall(r'\["(\w+)", (-?\d+)\]', re.search(r'const SHOTS[^=]*=\s*\[(.*?)\];', src, re.S).group(1))]
cut = {k: (0 if i == 0 else Wf(i) - 3) for k, i in SH}
def noise(d): return m.rng.normal(0, 1, int(SR * d))
def whoosh(f0, d=0.35, g=0.25, a=400, b=4000, pan=0): x = tt(d); m.add(bp(noise(d), a, b) * np.sin(np.pi * x / d) ** 2 * g, f0, 1, pan)
def lowhit(f0, g=0.5): x = tt(1.4); m.add(np.sin(2 * np.pi * 45 * x) * np.exp(-x / 0.45) * g, f0); m.add(lp(noise(1.4), 250) * np.exp(-x / 0.25) * g * 0.5, f0)
def drone(f0, d, g=0.06, q=55): x = tt(d); s = (np.sin(2 * np.pi * q * x) + 0.5 * np.sin(2 * np.pi * q * 1.5 * x * 1.003) + 0.3 * np.sin(2 * np.pi * q * 2.01 * x)) * np.minimum(1, x / 1.5) * np.minimum(1, (d - x) / 0.8); m.add(s * g, f0)
def sting(f0, g=0.3): x = tt(2.2); s = sum(np.sin(2 * np.pi * q * x) * a for q, a in ((146.8, 0.5), (155.6, 0.45), (207.7, 0.35), (311.1, 0.25))); m.add(s * np.minimum(1, x / 0.01) * np.exp(-x / 0.8) * g, f0)
def heart(f0, g=0.35):
    for o in (0, 7): x = tt(0.18); m.add(np.sin(2 * np.pi * 48 * x) * np.exp(-x / 0.06) * g * (1 if o == 0 else 0.7), f0 + o)
def sparkle(f0, g=0.08):
    for k in range(7): x = tt(0.5); q = 1800 + k * 260; m.add(np.sin(2 * np.pi * q * x) * np.exp(-x / 0.12) * g, f0 + k * 1.5, 1, (k - 3) / 4)
def beep(f0, q=1900, d=0.22, g=0.22): x = tt(d); m.add(np.sign(np.sin(2 * np.pi * q * x)) * 0.5 * np.minimum(1, x / 0.005) * np.minimum(1, (d - x) / 0.01) * g, f0)
def ching(f0, g=0.25):
    x = tt(0.08); m.add(bp(noise(0.08), 2000, 7000) * np.exp(-x / 0.02) * g, f0); ding(m, f0 + 2, g * 0.9, 2637); ding(m, f0 + 4, g * 0.7, 3136)
def printer(f0, d=0.9, g=0.12): x = tt(d); m.add(bp(noise(d), 800, 3000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * x))) * g, f0)
def murmur(f0, d, g=0.05): x = tt(d); m.add(bp(noise(d), 300, 1500) * (0.7 + 0.3 * np.sin(2 * np.pi * 1.3 * x)) * np.minimum(1, x / 0.6) * np.minimum(1, (d - x) / 0.6) * g, f0)
def sniff(f0, g=0.12): x = tt(0.25); m.add(bp(noise(0.25), 1500, 5000) * np.sin(np.pi * x / 0.25) * g, f0)
def engine(f0, d, g=0.07): x = tt(d); m.add(lp(ss.sawtooth(2 * np.pi * 42 * x) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * x)), 400) * np.minimum(1, x / 0.3) * np.minimum(1, (d - x) / 0.3) * g, f0)
def laugh(f0, g=0.08):
    for k in range(6): x = tt(0.11); q = 520 + 60 * (k % 2); m.add(bp(ss.sawtooth(2 * np.pi * q * x) + noise(0.11) * 0.3, 400, 2500) * np.sin(np.pi * x / 0.11) * g, f0 + k * 4)
def squeak(f0, g=0.08): x = tt(0.3); m.add(bp(noise(0.3), 3000, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 40 * x)) * np.sin(np.pi * x / 0.3) * g, f0)
def drip(f0, g=0.12): x = tt(0.15); m.add(np.sin(2 * np.pi * (900 - 2500 * x) * x) * np.exp(-x / 0.04) * g, f0)
def meow(f0, g=0.1): x = tt(0.5); q = 700 + 250 * np.sin(np.pi * x / 0.5); m.add(bp(np.sin(2 * np.pi * np.cumsum(q) / SR), 400, 3000) * np.sin(np.pi * x / 0.5) * g, f0)
# cuts
for k, s in list(cut.items())[1:]: whoosh(s - 5, 0.28, 0.05, 300, 2500)
# day bed: light town murmur until the supermarket, then dusk drone
murmur(0, cut['MART'] / 30, 0.03)
for i, s0 in enumerate([Wf(6), Wf(12)]): sparkle(s0, 0.07)
lowhit(Wf(14), 0.3); sting(Wf(14), 0.12)
for i in range(6): pop(m, cut['MORN'] + 8 + i * 3 + 3, 0.18)
sparkle(Wf(27), 0.08); ching(Wf(34), 0.2); sniff(Wf(37)); sniff(Wf(37) + 12)
ching(Wf(46), 0.2); boing(m, Wf(49), 0.25); ching(Wf(55), 0.25); ching(Wf(68), 0.18)
lowhit(Wf(86), 0.25); murmur(Wf(84), 1.5, 0.04)
for i in (87, 88, 89): lowhit(Wf(i), 0.35); ching(Wf(89) + 6, 0.3)
ching(Wf(101), 0.18); engine(cut['BUS'], (cut['ME'] - cut['BUS']) / 30, 0.06)
wah(m, Wf(115), 0.12); laugh(Wf(127)); laugh(Wf(128) + 4)
ding(m, Wf(134), 0.15, 1568); meow(Wf(140)); ding(m, Wf(144), 0.12, 523); cheer(m, Wf(152), 1.2, 0.12); wah(m, Wf(157), 0.1)
squeak(Wf(160)); squeak(Wf(160) + 10)
for k in range(4): drip(Wf(172) + k * 5)
# supermarket at dusk
drone(cut['MART'], (cut['TURNED'] - cut['MART']) / 30, 0.04, 49); cheer(m, cut['MART'], 1.6, 0.1)
beep(Wf(191), 1900); beep(Wf(206) - 4, 1900); printer(Wf(206), 0.8); beep(Wf(215) - 4, 1900); printer(Wf(215), 0.8)
sting(Wf(219), 0.25); lowhit(Wf(220), 0.4)
lowhit(Wf(222), 0.45); drone(Wf(222), (Wf(259) - Wf(222)) / 30, 0.05, 41)
for k in range(8): heart(cut['BUYING'] + k * 22, 0.22)
sting(Wf(256), 0.2)
whoosh(Wf(261), 0.6, 0.12, 200, 1500)
for k in range(6): heart(Wf(266) + k * 22, 0.25)
for k in range(6): pop(m, cut['WALK'] + 6 + k * 14, 0.06)
beep(Wf(290), 1250, 0.45, 0.3); lowhit(Wf(290), 0.3); sparkle(Wf(298), 0.12); lowhit(Wf(300), 0.45)
whoosh(Wf(311), 0.8, 0.14, 150, 1200); lowhit(Wf(312), 0.35)
for i in (314, 316, 318, 320): lowhit(Wf(i), 0.15)
sparkle(Wf(333), 0.14); ching(Wf(333) + 3, 0.2)
drone(Wf(339), (T - Wf(339)) / 30, 0.05, 37); sting(Wf(345), 0.25); lowhit(Wf(353), 0.5); sting(END0 - 6, 0.3)
m.save(WD + '/sfx.wav'); print(T)
