import sys, json, re, os
# usage: python3 l2_sfx.py <workdir with L2Words.ts + sfxlib.py> <L2.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
wt = open(WD + '/L2Words.ts').read(); MW = [(int(a), int(b)) for a, b in re.findall(r'\["[^\]]*?", (\d+), (\d+)\]', wt)]
Wf = lambda i: MW[i][0] if i >= 0 else MW[0][0]
END0 = MW[-1][1] + 36; T = END0 + 36; m = Mix(T, seed=11)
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
cut['ENDX'] = T
def hum(f0, d, g=0.03, q=120): x = tt(d); m.add(np.sin(2 * np.pi * q * x) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.5 * x)) * np.minimum(1, x / 0.3) * np.minimum(1, (d - x) / 0.3) * g, f0)
def clunk(f0, g=0.25): thud(m, f0, g); x = tt(0.12); m.add(bp(noise(0.12), 1500, 6000) * np.exp(-x / 0.02) * g * 0.6, f0)
def hinge(f0, g=0.05): x = tt(0.35); m.add(bp(np.sin(2 * np.pi * (700 + 500 * x / 0.35) * x) + noise(0.35) * 0.2, 500, 3000) * np.sin(np.pi * x / 0.35) * g, f0)
for k, s in list(cut.items())[1:]:
    if k != 'ENDX': whoosh(s - 5, 0.28, 0.04, 300, 2500)
# hook (day)
birds(0, 4, 0.035); _ = [heart(cut['OPEN'] + 4 + q * 5, 0.12) for q in range(3)]
grow(cut['MORE'] + 6, 0.14); sparkle(cut['MORE'] + 26, 0.05)
crickets(cut['NIGHTW'], D('NIGHTW', 'RIP1'), 0.02)
grow(cut['MOVE'] + 4, 0.15); sparkle(cut['MOVE'] + 14, 0.06); grow(cut['MOVE'] + 32, 0.2); sparkle(cut['MOVE'] + 44, 0.06)
# RIP_WE1RD
pop(m, cut['RIP1'] + 4, 0.18); ding(m, W(37), 0.07, 1568)
boing(m, cut['OLDHI'] + 6, 0.08); wah(m, cut['MADEUP'] + 4, 0.07)
heart(W(51), 0.25); heart(W(51) + 5, 0.22)
for k in range(5): hinge(cut['DOOR'] + k * 21, 0.05)
for k in range(3): hinge(cut['WALK'] + 4 + k * 21, 0.04)
steps(cut['WALK'], 6, 6, 0.04); pop(m, W(71), 0.1); ding(m, W(80), 0.08, 2093)
birds(cut['MORN'], 5, 0.04); sparkle(W(84), 0.06); harp(m, cut['SMILE'] + 2, 0.04)
# Luka
pop(m, cut['LUKA1'] + 4, 0.16); ding(m, W(103), 0.06, 988)
for k in range(4): heart(cut['FOUR'] + 4 + k * 4, 0.22)
ching(cut['MOST'] + 4, 0.1); rumble(cut['BIG'], D('BIG', 'TOWER'), 0.08)
clunk(cut['SPOT'] + int(0.3 * (cut['NIGHTS'] - cut['SPOT'])), 0.3); hum(cut['SPOT'] + int(0.3 * (cut['NIGHTS'] - cut['SPOT'])), D('SPOT', 'LAUGH'), 0.03)
crickets(cut['NIGHTS'], D('NIGHTS', 'LAUGH'), 0.02); wind(cut['NIGHTS'], D('NIGHTS', 'LAUGH'), 0.03)
# mystery
laugh(cut['LAUGH'] + 4, 0.06); boing(m, cut['WHOIS'] + 6, 0.06)
crickets(cut['THREE'], D('THREE', 'DEAL'), 0.018); drone(cut['THREE'], D('THREE', 'DEAL'), 0.05, 49)
clunk(cut['STOP'] + 2, 0.35); hum(cut['STOP'], D('STOP', 'DEAL'), 0.025)
lowhit(W(174), 0.4); sting(W(174), 0.12)
for k in ('NOH', 'NON', 'NOC'): lowhit(cut[k] + 2, 0.18)
drone(cut['WATCH'], D('WATCH', 'NIGHT2'), 0.05, 41)
steps(cut['NIGHT2'] + 6, 2, 12, 0.05); lowhit(W(195), 0.25)
steps(cut['NIGHT3'] + 4, 3, 10, 0.05); creak(cut['DOOR3'] + 4, 0.1); sting(W(204), 0.12)
for k in range(8): clunk(cut['SHOOK'] + k * 4, 0.08)
hinge(cut['RIPDOOR'] + 4, 0.06); clunk(W(212), 0.12)
murmur(cut['TOWN'], D('TOWN', 'WHOQ'), 0.05); lowhit(W(221), 0.4); sting(W(221), 0.16)
# twist
steps(cut['WALKUP'], 7, 7, 0.05); lowhit(W(237), 0.25); whoosh(W(237), 0.4, 0.08)
lowhit(W(241), 0.55); sting(W(241), 0.18)
for k in range(10): pop(m, cut['EVERY'] + 4 + k * 5, 0.06)
drone(cut['EVERY'], D('EVERY', 'DEAL'), 0.06, 44); heart(W(270), 0.1)
# end (day)
birds(cut['DEAL'], 4, 0.035); ding(m, W(280), 0.07, 1319); pop(m, cut['WRITE'] + 4, 0.12); ching(W(292), 0.1)
crickets(cut['MAYBE'], (T - cut['MAYBE']) / 30, 0.02); clunk(cut['MAYBE'] + 6, 0.2); hum(cut['MAYBE'], (T - cut['MAYBE']) / 30, 0.025)
drone(cut['MAYBE'], (T - cut['MAYBE']) / 30 - 0.2, 0.05, 41); lowhit(W(305), 0.3)
m.save(WD + '/sfx.wav'); print('ok', T)
