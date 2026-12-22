import sys, json, re
# usage: python3 dino_sfx.py <workdir with words.json + sfxlib.py> <DinoEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
END0 = MW[-1][1] + 30; T = END0 + 36; m = Mix(T, seed=77)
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
# --- dino "The fence" ---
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
# chase layout mirrored from DinoEp.tsx
RUNV = 0.13; F_RUN = W0(142) + 4; F_CAN = cut['CANYON'] + 6
milX = lambda f: 1 + RUNV * (max(F_RUN, min(F_CAN, f)) - F_RUN)
def smf(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
rexX = lambda f: milX(f) - (16 + (11 - 16) * smf(W0(161), W0(167), f))
bt = round((W0(132) - W0(129)) / 3)
# town
birds(0, cut['RULE'] / 30, 0.025); wind(0, cut['JUNGLE'] / 30, 0.03)
for f in range(0, cut['JUNGLE'], 10): tick(f + 3, 0.04, 900)
steps(4, cut['JUNGLE'], 10, 0.03)
whoosh(cut['JUNGLE'] - 4, 0.4, 0.12); drone(cut['JUNGLE'], (cut['MILO'] - cut['JUNGLE']) / 30, 0.04, 52)
birds(cut['JUNGLE'], (cut['RULE'] - cut['JUNGLE']) / 30, 0.03); grunt(cut['DINOS'] + 20, 0.07); grunt(cut['DINOS'] + 50, 0.05)
lowhit(W0(28), 0.12)
birds(cut['MILO'], (cut['CLIMB'] - cut['MILO']) / 30, 0.02); pop(m, cut['MILO'] + 6, 0.08)
hit = W0(40) + 4; stomp(hit, 0.25); whoosh(hit + 1, 0.5, 0.16, 500, 5000); whoosh(cut['OVER'] + 4, 0.8, 0.1, 300, 3000)
harp(m, cut['GRANDPA'] + 6, 0.04)
rattle(cut['CLIMB'] + 2, (cut['ONCE'] - cut['CLIMB']) / 30, 0.05); thud(m, cut['ONCE'] + 4, 0.1)
# jungle walk
birds(cut['HUGE'], (cut['QUIET'] - cut['HUGE']) / 30, 0.035); wind(cut['HUGE'], (cut['BUSHES'] - cut['HUGE']) / 30, 0.04)
whoosh(cut['HUGE'] - 4, 0.4, 0.12); steps(cut['HUGE'], cut['QUIET'], 10, 0.035)
drone(cut['QUIET'], (cut['SHAKE'] - cut['QUIET']) / 30, 0.05, 46)
rustle(cut['BUSHES'], (cut['RAPTORS'] - cut['BUSHES']) / 30 + 0.3, 0.08)
lowhit(cut['RAPTORS'] + 2, 0.18); [grunt(cut['RAPTORS'] + 10 + q * 9, 0.03) for q in range(4)]
tick(cut['TILT'] + 14, 0.06, 1800); tick(cut['TILT'] + 22, 0.05, 1600)
heart(cut['BREATHE'], cut['BALL'], 13, 0.1)
sparkle(cut['BALL'] + 16, 0.04)
# T-Rex
rumble(cut['SHAKE'], (cut['BOOM'] - cut['SHAKE']) / 30 + 0.3, 0.09)
for q in range(3): stomp(cut['BOOM'] + q * bt + 3, 0.4); lowhit(cut['BOOM'] + q * bt + 3, 0.35 + 0.1 * q)
roar(cut['REX'] + 8, 1.8, 0.24); drone(cut['LOOK'], (cut['RUN'] - cut['LOOK']) / 30, 0.05, 41)
# chase: rex footfalls where its gait phase crosses pi/2 + k*pi, Milo steps every pi of his gait
pr = None; pm = None
for f in range(cut['RUN'], cut['CANYON'] + 6):
    kr = math.floor((rexX(f) / 1.8 - math.pi / 2) / math.pi); km = math.floor(milX(f) / 0.24 / math.pi)
    if pr is not None and kr != pr: stomp(f, 0.32); lowhit(f, 0.14)
    if pm is not None and km != pm and f > cut['RUN'] + 8: stomp(f, 0.05)
    pr, pm = kr, km
for kk in ['RUN', 'FERNS', 'TREE', 'RIVER', 'BEHIND', 'STEP', 'HEART', 'CANYON']: whoosh(cut[kk] - 3, 0.35, 0.1)
rustle(cut['FERNS'], D('FERNS') / 30, 0.09);
midT = (cut['TREE'] + nxt['TREE']) / 2; LOGX = milX(midT); fk = next(f for f in range(cut['RUN'], T) if rexX(f) >= LOGX - 5.5); lowhit(fk, 0.3); thud(m, fk, 0.35); snapS(fk + 1, 0.3); whoosh(fk + 2, 0.7, 0.12, 200, 2500); thud(m, fk + 26, 0.2)
whoosh(cut['TREE'] + D('TREE') // 2 - 4, 0.4, 0.12, 300, 2500)
waves(cut['RIVER'], D('RIVER') / 30, 0.05); [splash(cut['RIVER'] + 14 + q * 12, 0.08) for q in range(3)]
roar(cut['BEHIND'] + 6, 1.2, 0.15); heart(cut['HEART'], cut['CANYON'], 11, 0.16)
skid(cut['CANYON'] + 2, 1.0, 0.12); wind(cut['CANYON'], (cut['JUMP'] - cut['CANYON']) / 30, 0.06)
creak(cut['VINE'] + 10, 0.6, 0.07); inhale(cut['BREATH'] + 4, 0.9, 0.07)
whoosh(W0(199) - 2, 1.0, 0.2, 200, 3000); creak(W0(199) + 6, 0.8, 0.06); thud(m, W0(204), 0.3); skid(W0(204) + 2, 0.5, 0.06)
whoosh(cut['STEPOVER'] + 10, 1.0, 0.12, 150, 1500); stomp(cut['STEPOVER'] + 40, 0.5); lowhit(cut['STEPOVER'] + 40, 0.5)
# fetch
birds(cut['THINK'], (cut['MORNING'] - cut['THINK']) / 30, 0.025); tick(cut['THINK'] + 20, 0.04, 2200)
rel = W0(227) + 4; whoosh(rel, 0.6, 0.16, 400, 4000); chomp(cut['CATCH'] + 10, 0.3)
steps(cut['WALKBACK'] + 4, cut['DROP'], 20, 0.2)
boing(m, cut['DROP'] + 32, 0.08); boing(m, cut['DROP'] + 42, 0.04)
for q in range(int(D('WAG') / 9)): whoosh(cut['WAG'] + q * 9, 0.25, 0.05, 300, 2000)
harp(m, cut['NOTEAT'] + 4, 0.05); sparkle(W0(265), 0.05)
whoosh(cut['FETCH'] + 8, 0.6, 0.16, 400, 4000); steps(cut['FETCH'] + 14, cut['MORNING'], 9, 0.22)
# morning
birds(cut['MORNING'], (T - cut['MORNING']) / 30, 0.03); harp(m, cut['MORNING'] + 4, 0.05)
whoosh(cut['THROW2'] + 10, 0.5, 0.14, 400, 4000); chomp(cut['THROW2'] + 26, 0.25)
creak(cut['CAR'] + 4, 0.8, 0.08); pop(m, cut['CAR'] + 6, 0.08); alarm(cut['NEIGHBOR'] + 2, D('NEIGHBOR') / 30 - 0.2, 0.035)
ding(m, cut['ASK'] + 4, 0.08, 1319); pop(m, W0(303), 0.1)
m.save(WD + '/sfx.wav'); print('ok', T)
