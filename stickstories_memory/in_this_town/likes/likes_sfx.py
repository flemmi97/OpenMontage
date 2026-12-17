import sys, json, re, os
# usage: python3 likes_sfx.py <workdir with words.json + sfxlib.py> <Likes.tsx> -> <workdir>/sfx.wav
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
for k, s in list(cut.items())[1:]: whoosh(s - 5, 0.28, 0.05, 300, 2500)
# hook + examples
murmur(0, cut['RULE'] / 30, 0.025); sparkle(4, 0.07)
for k in range(6): likepop(10 + k * 9, 0.08)
counter(cut['GROW'] + 6, (cut['FIRST'] - cut['GROW'] - 10) / 30, 0.035); boing(m, cut['GROW'] + 20, 0.12)
click(Wf(21), 0.15); counter(Wf(23), 0.6, 0.04); ching(Wf(26), 0.18)
click(Wf(30), 0.15); boing(m, Wf(33), 0.15)
click(Wf(41), 0.15); tick(cut['CLOCK'], 4, 0.1); ding(m, Wf(51), 0.12, 1047)
wah(m, Wf(61), 0.07)
click(Wf(67), 0.15); for_ = [pop(m, Wf(70) + k * 6, 0.08) for k in range(3)]; thud(m, Wf(76), 0.15)
# rule / unfollow
drone(cut['RULE'], (cut['NEWC'] - cut['RULE']) / 30, 0.035, 52); sting(Wf(92), 0.1)
powerdown(Wf(97), 0.2); lowhit(Wf(107), 0.25); sting(Wf(110), 0.08)
# the comment + tower
click(Wf(119), 0.18); counter(cut['LIKES50'] + 4, (cut['TOWER'] - cut['LIKES50'] - 8) / 30, 0.05)
rumble(cut['TOWER'], (cut['SHADOW'] - cut['TOWER']) / 30, 0.3); lowhit(Wf(139), 0.4)
drone(cut['SHADOW'], (cut['TIME'] - cut['SHADOW']) / 30, 0.05, 46); whoosh(cut['SHADOW'] + 4, 1.4, 0.08, 150, 1200)
for i in (163, 168): powerdown(Wf(i), 0.18)
lowhit(Wf(166), 0.2); lowhit(Wf(170), 0.2); tick(cut['CLOCKSTOP'], 2, 0.1); thud(m, Wf(175), 0.15)
for k in range(8): click(cut['COUNT'] + 3 + k * 4, 0.07)
lowhit(Wf(201), 0.3); sting(Wf(204), 0.1); wah(m, Wf(213), 0.06)
# fight back with likes
sparkle(Wf(223), 0.1)
for k in range(10): likepop(Wf(235) + k * 5, 0.12)
likepop(Wf(242), 0.22); cheer(m, Wf(242) + 3, 1.0, 0.07); likepop(Wf(254), 0.2); likepop(Wf(261), 0.2)
for k in range(16): likepop(cut['BACK'] + k * 4, 0.08)
for k in range(8): ding(m, cut['LIGHTS'] + 4 + k * 5, 0.07, 880 + 110 * k)
cheer(m, cut['LIGHTS'], 2.0, 0.1); rumble(cut['SMALL'], 1.0, 0.15); crumble(Wf(291), 0.4)
# kid
drone(cut['RUBBLE'], (cut['GAVE'] - cut['RUBBLE']) / 30, 0.03, 58); likepop(cut['GAVE'] + 18, 0.2); sparkle(cut['GAVE'] + 20, 0.08); boing(m, Wf(331), 0.12)
# outro
cheer(m, cut['OUTRO'], 1.6, 0.08); for__ = [likepop(cut['OUTRO'] + 6 + k * 10, 0.07) for k in range(8)]
ding(m, Wf(358), 0.12, 1568); likepop(Wf(362), 0.25); pop(m, Wf(365), 0.15); sparkle(Wf(374), 0.08)
m.save(WD + '/sfx.wav'); print('ok', T)
