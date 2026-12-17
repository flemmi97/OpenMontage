import sys, json, re, os
# usage: python3 dog_sfx.py <workdir with words.json + sfxlib.py> <Dog.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0] if i >= 0 else MW[0][0]
END0 = MW[-1][1] + 30; T = END0 + 36; m = Mix(T, seed=11)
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
def bark(f0, g=0.18, p=1.0):
    x = tt(0.16); q = (420 - 900 * x) * p; s = bp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) + noise(0.16) * 0.5, 300, 3000) * np.exp(-x / 0.06) * np.minimum(1, x / 0.005); m.add(s * g, f0)
def yip(f0, g=0.12): bark(f0, g, 1.8)
def rain(f0, d, g=0.05): x = tt(d); m.add(bp(noise(d), 1500, 8000) * np.minimum(1, x / 1.0) * np.minimum(1, (d - x) / 0.8) * g, f0)
def thunder(f0, g=0.35): x = tt(2.5); m.add(lp(noise(2.5), 180) * np.exp(-x / 0.8) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * x)) * g, f0)
def lick(f0, g=0.1):
    for k in range(3): x = tt(0.12); m.add(bp(noise(0.12), 600, 3000) * np.sin(np.pi * x / 0.12) * g, f0 + k * 5)
def crowdlaugh(f0, d=1.6, g=0.08):
    for k in range(14): laugh(f0 + m.rng.uniform(0, max(1, d * 30 - 20)), g * m.rng.uniform(0.5, 1))
    murmur(f0, d, g * 0.6)
def mic(f0, g=0.05): x = tt(0.6); m.add(np.sin(2 * np.pi * 2400 * x) * np.minimum(1, x / 0.2) * np.exp(-x / 0.3) * g, f0)
# cuts
for k, s in list(cut.items())[1:]: whoosh(s - 5, 0.28, 0.05, 300, 2500)
# street: chatty dogs
murmur(0, cut['BISC'] / 30, 0.03)
for i in range(5): bark(cut['OPEN'] + 6 + i * 7, 0.08 * (1 - i * 0.12), 1 + 0.15 * (i % 3))
sting(Wf(7), 0.08)
for i in range(4): yip(Wf(36) + i * 5, 0.1)
pop(m, Wf(40), 0.2); mic(cut['MAYOR'], 0.04); sparkle(Wf(55), 0.07)
# morning tries
ding(m, cut['TRY1'], 0.08, 1047); boing(m, Wf(71), 0.2); lick(Wf(75)); thud(m, Wf(79), 0.3); pop(m, Wf(85), 0.25); wah(m, Wf(85) + 6, 0.08)
murmur(cut['GOSSIP'], (cut['POSTER'] - cut['GOSSIP']) / 30, 0.04)
sparkle(Wf(105), 0.07); ching(Wf(116), 0.2)
for i in range(4): bark(Wf(118) + i * 6, 0.07, 1 + 0.2 * i)
yip(Wf(126), 0.1); boing(m, Wf(133), 0.2); crowdlaugh(Wf(137), 1.4, 0.08)
# show
cheer(m, cut['SHOW'], 1.8, 0.12); mic(cut['SMAIL'], 0.05); harp(m, Wf(147), 0.05); cheer(m, Wf(157), 1.6, 0.16); mic(cut['SMAYOR'], 0.05)
murmur(Wf(168), 1.2, 0.03)
drone(cut['US'], (cut['PORCH'] - cut['US']) / 30, 0.04, 49)
lowhit(Wf(187), 0.3); crowdlaugh(Wf(188), 0.6, 0.06); crowdlaugh(Wf(190), 1.8, 0.1); wah(m, Wf(191), 0.08)
# rainy porch
rain(cut['PORCH'], (cut['FB1'] - cut['PORCH']) / 30, 0.05); thunder(cut['PORCH'] + 4, 0.25)
lowhit(Wf(213), 0.3); sting(Wf(215), 0.15); thud(m, Wf(221), 0.35)
drone(cut['FB1'], (cut['NEVER'] - cut['FB1']) / 30, 0.03, 55)
rain(cut['NEVER'], (cut['SQUARE'] - cut['NEVER']) / 30, 0.04); 
for k in range(3): heart(Wf(276) + k * 18, 0.2)
# next morning
for k in range(5): pop(m, cut['SQUARE'] + 4 + k * 9, 0.05)
lowhit(Wf(289), 0.25); sparkle(Wf(298), 0.1); lowhit(Wf(306), 0.3)
for i in (312, 321): sparkle(Wf(i), 0.07)
for k in range(8): heart(cut['ALL'] + k * 12, 0.18)
cheer(m, cut['NOW'], 1.6, 0.1)
for i in range(4): bark(cut['NOW'] + 4 + i * 9, 0.07, 1 + 0.2 * (i % 2))
sting(Wf(348), 0.06); boing(m, Wf(353), 0.2); pop(m, Wf(357), 0.2); ding(m, Wf(361), 0.14, 1568)
m.save(WD + '/sfx.wav'); print('ok', T)
