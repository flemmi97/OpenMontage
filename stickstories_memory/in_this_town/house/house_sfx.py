import sys, json, re
# usage: python3 house_sfx.py <workdir with words.json + sfxlib.py> <HouseEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
END0 = MW[-1][1] + 30; T = END0 + 36; m = Mix(T, seed=51)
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
# intro: strolling houses
steps(0, cut['REAL'], WK, 0.08); steps(cut['REAL'] + 3, cut['MIDNIGHT'], WK * 0.95, 0.22)
ding(m, cut['MIDNIGHT'] + 18, 0.14, 784); ding(m, cut['MIDNIGHT'] + 30, 0.12, 784)
creak(cut['LEGS'] + 6, 0.9, 0.1); boing(m, cut['LEGS'] + 22, 0.25); stomp(cut['LEGS'] + 22, 0.25)
steps(cut['WALK'], cut['MORNING'], WK, 0.09)
birds(cut['MORNING'], D('MORNING') / 30 + D('BAKERY') / 30 + D('SCHOOL') / 30 + D('MAYOR') / 30 + D('SLEEPS') / 30, 0.025)
pop(m, cut['SCHOOL'] + 14, 0.08); snore(cut['MAYOR'] + 6, (D('MAYOR') + D('SLEEPS')) / 30, 0.07)
for q in range(3): stomp(Wf(60 + q), 0.16)
harp(m, cut['LEO'] + 4, 0.05)
tick(cut['ONLY'] + 10, 0.05); tick(cut['ONLY'] + 40, 0.05)
creak(cut['HOLD'], 1.5, 0.09); steps(cut['HOLD'], cut['WOKE'], 20, 0.1)
pop(m, cut['WOKE'] + 12, 0.06)
for k in range(3): pop(m, cut['BLINK'] + 1 + k * 12, 0.07)
rattle(cut['DOOR'], D('DOOR') / 30, 0.07)
lowhit(cut['RAN'] + 2, 0.25); whoosh(cut['RAN'] + 12, 0.6, 0.15, 200, 2500)
for k in ['RAN', 'NOTW', 'GRAB', 'ROOF', 'WHICH', 'OKAY', 'JUMP', 'BAKERY2', 'SCHOOL2', 'WHOLE', 'CLIFF']: steps(cut[k] + (12 if k == 'RAN' else 0), nxt[k], PH, 0.07 if k != 'WHOLE' else 0.1, 1.5)
tick(Wf(108) + 4, 0.08, 1500); whoosh(cut['GRAB'] + int(0.45 * D('GRAB')), 0.5, 0.15, 300, 3500)
lowhit(cut['ROOF'] + 1, 0.3); thud(m, cut['ROOF'] + 1, 0.2)
for q in range(3): whoosh(cut['JUMP'] + int(q * D('JUMP') / 3), 0.4, 0.12, 400, 3500); stomp(cut['JUMP'] + int((q + 0.8) * D('JUMP') / 3), 0.1)
whoosh(cut['SCHOOL2'] + 4, 0.7, 0.14, 300, 3000); ding(m, cut['SCHOOL2'] + 14, 0.06, 1175)
wind(cut['WHOLE'], (D('WHOLE') + D('CLIFF')) / 30, 0.05); drone(cut['CLIFF'], D('CLIFF') / 30, 0.05)
splash(cut['SWIM'] + 2, 0.2); waves(cut['SWIM'], D('SWIM') / 30, 0.06)
whoosh(cut['FLY'] + 2, 0.5, 0.12); fall(cut['FLY'] + int(0.35 * D('FLY')), 1.0, 0.07)
snore(cut['MOMDAD'] + 4, D('MOMDAD') / 30, 0.07, 36); creak(cut['MOMDAD'] + 10, 1.2, 0.06)
# countdown ticks from SIXTY to STOP
k = 0
while cut['SIXTY'] + 4 + k * 15 < Wf(246): tick(cut['SIXTY'] + 4 + k * 15, 0.035 + 0.02 * (k % 2), 2400 if k % 2 else 1900); k += 1
for kk in ['SIXTY', 'SO', 'HOSE', 'SPIN', 'THREW', 'CAUGHT', 'KITE', 'CLIMB', 'THREE', 'SAID']: steps(cut[kk], nxt[kk], PH, 0.06, 1.5)
whoosh(cut['HOSE'] + int(0.3 * D('HOSE')), 0.3, 0.1, 500, 3000)
for q in range(int(D('SPIN') / 11)): whoosh(cut['SPIN'] + q * 11, 0.3, 0.09, 300, 2500, 0.4 * np.sin(q))
whoosh(cut['THREW'] + 2, 0.7, 0.16, 300, 3500); boing(m, cut['CAUGHT'] + 3, 0.25); pop(m, cut['CAUGHT'] + 3, 0.12)
wind(cut['KITE'], D('KITE') / 30, 0.1); whoosh(cut['KITE'] + 2, 0.8, 0.12, 200, 2000)
for q in range(3): knock(cut['THREE'] + 3 + q * 12, 0.3)
skid(cut['STOP'] + 2, 1.2, 0.14); lowhit(cut['STOP'] + int(0.45 * D('STOP')), 0.18)
for q in range(5): x = tt(0.05); m.add(bp(noise(0.05), 1500, 5000) * np.exp(-x / 0.012) * 0.05, cut['FOOT'] + q * 5)
for q in range(2): pop(m, cut['BLINK2'] + 2 + q * 22, 0.06)
creak(cut['SAT'] + 2, 1.0, 0.08); lowhit(cut['SAT'] + int(0.7 * D('SAT')), 0.15)
waves(cut['FOOT'], (cut['MAPLE'] - cut['FOOT']) / 30, 0.05); harp(m, cut['SEA'] + 6, 0.04)
birds(cut['MAPLE'], D('MAPLE') / 30, 0.025)
pop(m, Wf(286), 0.12); pop(m, Wf(293), 0.12)
m.save(WD + '/sfx.wav'); print('ok', T)
