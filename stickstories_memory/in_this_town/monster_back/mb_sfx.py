import sys, json, re, os
# usage: python3 mb_sfx.py <workdir with MBWords.ts + sfxlib.py> <MB.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
wt = open(WD + '/MBWords.ts').read(); MW = [(int(a), int(b)) for a, b in re.findall(r'\["[^\]]*?", (\d+), (\d+)\]', wt)]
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

def rumble(f0, d, g=0.25): x = tt(d); m.add(lp(noise(d), 120) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * x)) * np.minimum(1, x / 0.4) * np.minimum(1, (d - x) / 0.5) * g, f0)
def stomp(f0, g=0.5): lowhit(f0, g); thud(m, f0, g * 0.6)
def roar(f0, d=1.4, g=0.22): x = tt(d); q = 70 + 25 * np.sin(2 * np.pi * 2.5 * x); m.add(lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) + noise(d) * 0.6, 900) * np.minimum(1, x / 0.15) * np.minimum(1, (d - x) / 0.4) * g, f0)
def grow(f0, g=0.2): x = tt(0.6); q = 60 + 140 * x; m.add(lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR), 700) * np.sin(np.pi * x / 0.6) * g, f0); lowhit(f0 + 12, g)
def shrink(f0, g=0.15): x = tt(0.5); q = 900 - 1300 * x; m.add(np.sin(2 * np.pi * np.cumsum(q) / SR) * np.sin(np.pi * x / 0.5) * g, f0)
def crunch(f0, g=0.4): x = tt(0.5); m.add(bp(noise(0.5), 300, 4000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 30 * x))) * np.exp(-x / 0.15) * g, f0); lowhit(f0, g * 0.8)
def chomp(f0, g=0.15):
    for k in range(3): x = tt(0.09); m.add(bp(noise(0.09), 500, 2500) * np.exp(-x / 0.03) * g, f0 + k * 6)
def paper(f0, d, g=0.05): x = tt(d); m.add(bp(noise(d), 2500, 7000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 5 * x))) * np.minimum(1, x / 0.2) * np.minimum(1, (d - x) / 0.2) * g, f0)
def offkey(f0, n=6, g=0.08):
    for k in range(n): x = tt(0.22); q = [440, 470, 415, 495, 400, 520][k % 6]; m.add(ss.sawtooth(2 * np.pi * q * x) * 0.4 * np.sin(np.pi * x / 0.22) * g, f0 + k * 7)
def screams(f0, d, g=0.08):
    for k in range(int(d * 5)): x = tt(0.4); q = 900 + m.rng.uniform(-200, 300); m.add(bp(np.sin(2 * np.pi * np.cumsum(q + 200 * np.sin(2 * np.pi * 6 * x)) / SR) + noise(0.4) * 0.3, 500, 3500) * np.sin(np.pi * x / 0.4) * g * m.rng.uniform(0.5, 1), f0 + m.rng.uniform(0, d * 30 - 12), 1, m.rng.uniform(-0.6, 0.6))
def clockbell(f0, n=3, g=0.18):
    for k in range(n): ding(m, f0 + k * 14, g, 523); ding(m, f0 + k * 14 + 1, g * 0.6, 784)
def sneeze(f0, g=0.18): x = tt(0.45); m.add(bp(noise(0.45), 600, 5000) * np.exp(-((x - 0.12) / 0.06) ** 2) * g, f0)

W = Wf
def snore(f0, d, g=0.12, per=3.2):
    x = tt(d); env = np.clip(np.sin(2 * np.pi * x / per), 0, 1) ** 2
    q = 55 + 8 * np.sin(2 * np.pi * 23 * x)
    m.add(lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) + noise(d) * 0.8, 500) * env * np.minimum(1, x / 0.5) * np.minimum(1, (d - x) / 0.5) * g, f0)
def yawn(f0, d=1.2, g=0.08, base=420):
    x = tt(d); q = base * (1.25 - 0.5 * x / d)
    m.add(bp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) * 0.6 + noise(d) * 0.4, 250, 2200) * np.sin(np.pi * x / d) ** 1.5 * g, f0)
def bigyawn(f0, d=2.2, g=0.3): yawn(f0, d, g * 0.5, 90); rumble(f0, d, g * 0.6)
def splash(f0, g=0.35):
    x = tt(1.2); m.add(bp(noise(1.2), 400, 6000) * np.exp(-x / 0.35) * np.minimum(1, x / 0.01) * g, f0); lowhit(f0, g * 0.5)
    for k in range(8): drip(f0 + 8 + k * 3, g * 0.25)
def scratch(f0, d, g=0.12):
    x = tt(d); m.add(bp(noise(d), 900, 4000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 3.5 * x))) * np.minimum(1, x / 0.1) * np.minimum(1, (d - x) / 0.2) * g, f0)
def tick(f0, g=0.08): x = tt(0.04); m.add(bp(noise(0.04), 2500, 7000) * np.exp(-x / 0.008) * g, f0)
def steps(f0, n, every=8, g=0.06):
    for k in range(n): x = tt(0.07); m.add(bp(noise(0.07), 200, 1500) * np.exp(-x / 0.02) * g, f0 + k * every)
def screech(f0, g=0.1): x = tt(0.9); m.add(bp(np.sin(2 * np.pi * (2200 + 300 * np.sin(2 * np.pi * 11 * x)) * x) + noise(0.9) * 0.3, 1500, 4500) * np.sin(np.pi * x / 0.9) * g, f0)
def wind(f0, d, g=0.05): x = tt(d); m.add(bp(noise(d), 300, 1800) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * x)) * np.minimum(1, x / 0.6) * np.minimum(1, (d - x) / 0.6) * g, f0)
def crickets(f0, d, g=0.03):
    for k in range(int(d * 3)): x = tt(0.12); m.add(np.sin(2 * np.pi * 4300 * x) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 60 * x))) * np.sin(np.pi * x / 0.12) * g, f0 + k * 10 + (k % 3) * 2, 1, (k % 5 - 2) / 3)
def birds(f0, n=4, g=0.04):
    for k in range(n): x = tt(0.15); q = 2600 + 900 * np.sin(np.pi * x / 0.15); m.add(np.sin(2 * np.pi * np.cumsum(q) / SR) * np.sin(np.pi * x / 0.15) * g, f0 + k * 11, 1, (k % 3 - 1) / 2)
def creak(f0, g=0.08): x = tt(0.7); m.add(bp(ss.sawtooth(2 * np.pi * (90 + 40 * x) * x) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 35 * x))), 300, 2500) * np.sin(np.pi * x / 0.7) * g, f0)
def fall(f0, g=0.08): x = tt(1.0); q = 1200 - 900 * x; m.add(np.sin(2 * np.pi * np.cumsum(q) / SR) * np.sin(np.pi * x / 1.0) * g, f0); whoosh(f0, 0.8, g * 0.8, 300, 3000)
D = lambda a, b: (cut[b] - cut[a]) / 30
LASTF = MW[-1][1]
cut['END'] = MW[-1][1] + 4
# cuts
for k, s in list(cut.items())[1:]: whoosh(s - 5, 0.28, 0.04, 300, 2500)
# hook
snore(0, D('OPEN', 'RULE') + 0.2, 0.11, 2.4); ding(m, W(15), 0.08, 1319); sting(W(16), 0.07)
birds(cut['MORN'], 4, 0.035); yawn(cut['MORN'] + 4, 1.0, 0.05)
creak(cut['DID'] + 2, 0.12); lowhit(W(24), 0.35); sting(W(24), 0.12)
snore(cut['SNORE'], D('SNORE', 'BAKER'), 0.16, 1.9)
for k in range(4): whoosh(cut['UPDOWN'] + k * 30, 0.5, 0.05, 150, 900)
pop(m, W(49), 0.2); boing(m, W(49) + 4, 0.12)
scratch(cut['SCRATCH'], D('SCRATCH', 'QUAKE'), 0.13); rumble(cut['SCRATCH'], D('SCRATCH', 'QUAKE'), 0.12)
rumble(cut['QUAKE'], D('QUAKE', 'UPSIDE'), 0.3); screams(cut['QUAKE'] + 6, 1.0, 0.04)
boing(m, W(65), 0.12); harp(m, cut['GRANUP'], 0.04)
engine(cut['TRUCK'], D('TRUCK', 'TRUCKFAST'), 0.05); engine(cut['TRUCKFAST'], D('TRUCKFAST', 'SIGN'), 0.09); whoosh(cut['TRUCKFAST'] + 10, 0.6, 0.12, 200, 2500); ding(m, W(91), 0.08, 1568)
steps(cut['MAIL'], 8, 7, 0.03); _ = [thud(m, cut['PE'] + k * 8, 0.04) for k in range(5)]
wind(cut['LAKE'], D('LAKE', 'MAX'), 0.025); ding(m, cut['NOSWIM'] + 4, 0.06, 1047)
# max
sparkle(cut['MAX'] + 4, 0.06); yawn(W(131), 1.1, 0.08); yawn(W(136) + 8, 0.9, 0.06, 360)
yawn(W(142), 1.0, 0.08)
for k in range(5): yawn(cut['CLASSY'] + 2 + k * 5, 0.8, 0.035, 300 + k * 40)
yawn(W(151), 1.0, 0.07, 300); snore(cut['ASLEEP'], D('ASLEEP', 'HOME42'), 0.05, 1.0)
wah(m, W(160), 0.08); pop(m, W(164), 0.12)
# new kid
engine(cut['NEWKID'], D('NEWKID', 'RULES') * 0.7, 0.05); steps(cut['RULES'], 6, 9, 0.03)
steps(cut['RUN'], 16, 5, 0.05); splash(W(189), 0.4); drip(cut['NOTLAKE'] + 10, 0.08)
lowhit(W(196), 0.35); sting(W(197), 0.14); creak(cut['EAR'] + 6, 0.1)
# wake up
crunch(W(201), 0.45); rumble(cut['CRACK'], D('CRACK', 'STOOD'), 0.22); screams(cut['TILT'], 1.4, 0.05)
screech(cut['CARS'] + 4, 0.08); screech(cut['CARS'] + 20, 0.07); thud(m, cut['CARS'] + 40, 0.2)
clockbell(cut['BELL'] + 6, 3, 0.16)
whoosh(cut['FLIP'] + 4, 0.6, 0.12, 200, 2000); thud(m, cut['FLIP'] + 26, 0.4); lowhit(cut['FLIP'] + 26, 0.2)
roar(W(231), 1.8, 0.24); rumble(cut['STOOD'], D('STOOD', 'EDGE') + 0.5, 0.3); stomp(W(234), 0.5)
creak(cut['EDGE'] + 18, 0.12); fall(cut['EDGE'] + 40, 0.07)
fall(cut['BED'], 0.06); fall(cut['ROOM'], 0.06); fall(cut['CAGE'], 0.05); squeak(W(250), 0.09); squeak(W(250) + 10, 0.07)
wind(cut['CLOUDS'], D('CLOUDS', 'WALK'), 0.05)
# walk to the ocean
t0, t1 = W(267), W(352)
f = t0
while f < t1: stomp(f, 0.22); f += 20
roar(W(272), 1.2, 0.14); screams(cut['UNDER'], 1.4, 0.06); mic(cut['MAYOR'], 0.04)
for f in range(W(286), W(368), 30): tick(f, 0.09)
# climb
steps(cut['CLIMB'], 20, 9, 0.05); whoosh(W(307), 0.7, 0.1, 300, 3000); pop(m, cut['ROPE'] + 22, 0.12)
steps(cut['HEAD'], 10, 5, 0.05); splash(W(322), 0.12); heart(cut['T10'] + 4, 0.25); heart(cut['NOPLAN'] + 4, 0.25)
yawn(W(345), 2.4, 0.12, 380)
drone(cut['HEAVY'], D('HEAVY', 'YAWNBACK'), 0.06, 46); bigyawn(W(360), 2.4, 0.32)
rumble(cut['SHOOK'], D('SHOOK', 'LAY'), 0.35); screams(cut['SHOOK'], 1.0, 0.04)
lowhit(W(369), 0.5); rumble(W(369), 1.6, 0.25); splash(W(373), 0.3)
# ending
cheer(m, cut['HERO'], 1.4, 0.04); ching(W(385), 0.12); sparkle(W(386), 0.05)
harp(m, cut['GRANHOUSE'], 0.05); birds(cut['NEXTEAR'], 3, 0.03)
crickets(cut['NIGHT'], (T - cut['NIGHT']) / 30, 0.02); creak(cut['NIGHT'] + 10, 0.07)
drone(cut['WAITS'], D('WAITS', 'FIRST'), 0.04, 49); yawn(W(424) - 4, 1.2, 0.07)
snore(cut['END'] + 4, (T - cut['END'] - 4) / 30, 0.08, 2.0)
m.save(WD + '/sfx.wav'); print('ok', T)
