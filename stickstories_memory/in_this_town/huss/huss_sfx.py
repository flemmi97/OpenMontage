import sys, json, re, os
# usage: python3 huss_sfx.py <workdir with words.json + sfxlib.py> <Huss.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0] if i >= 0 else MW[0][0]
END0 = MW[-1][1] + 30; T = END0 + 36; m = Mix(T, seed=23)
src = open(SRC).read()
SH = [(k, int(v)) for k, v in re.findall(r'\["(\w+)", (-?\d+)\]', re.search(r'const BEATS[^=]*=\s*\[(.*?)\];', src, re.S).group(1))]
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

def rumble(f0, d, g=0.2): x = tt(d); m.add(lp(noise(d), 120) * np.minimum(1, x / 0.4) * np.minimum(1, (d - x) / 0.5) * g, f0)
def crumble(f0, g=0.4):
    lowhit(f0, g)
    for k in range(18): thud(m, f0 + 3 + k * 2.2 + m.rng.uniform(0, 2), g * m.rng.uniform(0.15, 0.4))
def click(f0, g=0.12): x = tt(0.03); m.add(bp(noise(0.03), 2000, 6000) * np.exp(-x / 0.006) * g, f0)
def likepop(f0, g=0.18): pop(m, f0, g); ding(m, f0 + 2, g * 0.5, 1760)
def tick(f0, n, g=0.08):
    for k in range(n): click(f0 + k * 15, g)
def powerdown(f0, g=0.15): x = tt(0.6); m.add(np.sin(2 * np.pi * np.cumsum(220 - 300 * x) / SR) * np.exp(-x / 0.25) * g, f0)
def counter(f0, d, g=0.05):
    for k in range(int(d * 30 / 2)): click(f0 + k * 2, g * (0.6 + 0.4 * (k % 2)))

def moo(f0, g=0.16): x = tt(0.9); q = 140 - 40 * x; s = bp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR), 150, 1200) * np.sin(np.pi * x / 0.9) ** 0.6; m.add(s * g, f0)
def huss(f0, g=0.1, big=False): sparkle(f0, g); ding(m, f0 + 1, g * 1.2, 1568); ding(m, f0 + 4, g, 2093)
for k, s in list(cut.items())[1:]: whoosh(s - 5, 0.28, 0.05, 300, 2500)
# hook: every huss sparkles
murmur(0, cut['BAKER'] / 30, 0.025); huss(Wf(5), 0.1); [huss(Wf(5) + 3 + q * 2, 0.04) for q in range(5)]
huss(Wf(9)); boing(m, Wf(12), 0.12); ding(m, Wf(14), 0.12, 1319)
huss(Wf(19)); boing(m, Wf(22), 0.18); huss(Wf(31))
for q in range(9): squeak(Wf(34) + q * 3.2, 0.035)
rain(cut['MAYOR'], (Wf(44) + 12 - cut['MAYOR']) / 30, 0.05); huss(Wf(41)); ding(m, Wf(44), 0.1, 1047)
ding(m, cut['SIGN'] + 4, 0.08, 880); counter(Wf(57), 1.2, 0.04); cheer(m, cut['HAPPY'], 1.6, 0.06)
# Max = bad luck
sting(Wf(71), 0.08); wah(m, Wf(82), 0.05); pop(m, Wf(90) + 6, 0.2)
for q in range(3): sniff(Wf(91) + q * 6, 0.05)
engine(cut['BUS'], (cut['LACE'] - cut['BUS']) / 30, 0.08)
click(Wf(104), 0.25); thud(m, Wf(104) + 6, 0.35); rain(cut['BADDAY'], (cut['ASKWALK'] - cut['BADDAY']) / 30, 0.03); wah(m, Wf(112), 0.06)
# asking
blip(1); [thud(m, Wf(i), 0.22) for i in (140, 141, 142)]; wah(m, Wf(144), 0.05)
# three tests
for k in ('TEST1', 'TEST2', 'TEST3'): ding(m, cut[k] + 2, 0.12, 659); ding(m, cut[k] + 6, 0.1, 988)
thud(m, Wf(163), 0.12); engine(Wf(164), 1.0, 0.04); wah(m, Wf(171), 0.12); thud(m, Wf(171), 0.25); wah(m, Wf(177), 0.06)
squeak(Wf(186), 0.06); thud(m, Wf(188), 0.18); tick(Wf(194), 4, 0.1); counter(Wf(195), 0.8, 0.04)
rain(Wf(208) - 4, (cut['STOPPED'] - Wf(208) + 4 + 30) / 30, 0.06); thunder(Wf(209), 0.3)
for q in range(60): click(Wf(211) + q * 0.9 + m.rng.uniform(0, 1), 0.05)
moo(Wf(215), 0.14); whoosh(Wf(215), 1.0, 0.08, 200, 2000)
sting(Wf(227), 0.1); murmur(cut['CROWD'], (cut['HUSS'] - cut['CROWD']) / 30, 0.035); lowhit(Wf(241), 0.2)
drone(cut['ONLY'], (cut['HUSS'] - cut['ONLY']) / 30, 0.03, 52); squeak(Wf(251), 0.07)
# the huss
huss(Wf(265), 0.18); sparkle(Wf(265) + 5, 0.1); cheer(m, Wf(266), 2.0, 0.09); ding(m, Wf(270), 0.12, 1319)
engine(cut['BUSBACK'], 1.2, 0.07); squeak(Wf(275), 0.06); ding(m, Wf(281), 0.1, 1568)
pop(m, Wf(285), 0.25); ching(Wf(290), 0.15); sparkle(Wf(291), 0.07)
ching(Wf(295), 0.12); huss(Wf(301), 0.12); pop(m, Wf(310), 0.15); pop(m, Wf(315), 0.15)
m.save(WD + '/sfx.wav'); print('ok', T)
