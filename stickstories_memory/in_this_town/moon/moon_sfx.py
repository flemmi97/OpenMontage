import sys, json, re
# usage: python3 moon_sfx.py <workdir with words.json + sfxlib.py> <MoonEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
END0 = MW[-1][1] + 30; T = END0 + 36; m = Mix(T, seed=52)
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
# --- moon ---
wind(0, (cut['SUNSET']) / 30, 0.04); harp(m, 4, 0.05)
birds(cut['SUNSET'], (cut['SLEEP'] - cut['SUNSET']) / 30, 0.02)
steps(cut['SUNSET'] + 4, cut['PULLS'], WK, 0.05)
pulls(cut['PULLS'], cut['TIES'], 11, 0.06)
for q in range(3): grunt(cut['PULLS'] + 6 + q * 15, 0.04)
creak(cut['TIES'] + 10, 0.8, 0.07); pop(m, cut['TIES'] + int(0.6 * D('TIES')), 0.06)
snore(cut['SLEEP'] + 20, (D('SLEEP') - 20) / 30, 0.05, 40)
birds(cut['FINN'], (cut['SNAP'] - cut['FINN']) / 30, 0.015)
achoo(cut['SNEEZE'] + int(0.42 * D('SNEEZE')), 0.22); lowhit(cut['SNEEZE'] + int(0.47 * D('SNEEZE')), 0.12)
x = tt(0.2); m.add(bp(noise(0.2), 900, 4000) * np.exp(-x / 0.02) * 0.2, cut['BACK'] + 32); boing(m, cut['BACK'] + 34, 0.12)
pop(m, Wf(73), 0.08)
pulls(cut['PULL2'], cut['DIDIT'], 10, 0.06)
for q in range(4): grunt(cut['PULL2'] + 8 + q * 22, 0.045)
for q in range(4): boing(m, cut['NOODLE'] + 6 + q * 12, 0.05)
cheer(m, Wf(92), 2.2, 0.22); ding(m, cut['DIDIT'] + 34, 0.08, 1047)
creak(cut['KNOT'] + 6, 0.9, 0.07); creak(cut['KNOT'] + 40, 0.6, 0.06)
drone(cut['SNAP'], D('SNAP') / 30, 0.04, 49); creak(cut['SNAP'] + 20, 0.8, 0.09)
snapS(cut['SNAP'] + 46, 0.45); whoosh(cut['SNAP'] + 48, 0.6, 0.12, 300, 3000)
fall(cut['DROP'] + 8, 0.85, 0.06); lowhit(cut['DROP'] + 34, 0.55); thud(m, cut['DROP'] + 34, 0.3)
boing(m, cut['BOUNCE'] + 2, 0.12); lowhit(cut['BOUNCE'] + 22, 0.3)
rumble(cut['ROLL'], (cut['WE'] - cut['ROLL']) / 30, 0.09)
squeak(cut['SWINGS'] + 10, 0.05); squeak(cut['SWINGS'] + 24, 0.045); sparkle(Wf(132), 0.04)
meow(cut['CATS'] + 8, 0.06, 650); meow(cut['CATS'] + 20, 0.05, 820); sparkle(Wf(136), 0.04)
sparkle(Wf(141), 0.04)
whoosh(cut['GRAB'] + int(0.35 * D('GRAB')), 0.4, 0.12, 400, 3000)
for kk in ['GRAB', 'FAST', 'LAKE']: steps(cut[kk] + (int(0.45 * D('GRAB')) if kk == 'GRAB' else 0), nxt[kk], PH, 0.06, 1.5)
whoosh(cut['FAST'] + 2, 0.7, 0.12, 200, 2500); whoosh(Wf(159), 0.6, 0.12, 300, 3000)
waves(cut['LAKE'], (cut['UPHILL'] - cut['LAKE']) / 30, 0.04)
pop(m, Wf(172), 0.07)
steps(cut['KNOCK'], nxt['KNOCK'], PH, 0.06, 1.5)
for a in [74, 93]:
    for q in range(3): knock(cut['KNOCK'] + a - 6 + q * 5, 0.3)
creak(cut['BAKER'] + 4, 0.6, 0.06); creak(cut['MAYOR'] + 4, 0.6, 0.06); creak(cut['KID'] + 4, 0.6, 0.06)
for kk in ['BAKER', 'MAYOR', 'KID']: steps(cut[kk] + 6, nxt[kk], PH, 0.05, 1.5)
for q in range(int(D('WE') / 16)): grunt(cut['WE'] + 4 + q * 16, 0.05)
skid(cut['STOP'] + 2, 1.4, 0.12); lowhit(cut['STOP'] + 30, 0.15); cheer(m, cut['STOP'] + 46, 1.6, 0.14)
harp(m, cut['FACE'] + 6, 0.05)
pulls(cut['UPHILL'], cut['UP'], 12, 0.05); birds(cut['UPHILL'], (T - cut['UPHILL']) / 30, 0.025)
for q in range(int(D('UPHILL') / 20)): grunt(cut['UPHILL'] + 6 + q * 20, 0.04)
cheer(m, cut['UP'] + int(0.55 * D('UP')), 2.0, 0.2)
creak(cut['TEACH'] + 10, 0.8, 0.06); ding(m, cut['PULLER'] + 8, 0.09, 1319); pop(m, cut['TERR'] + 42, 0.06)
pop(m, Wf(285), 0.12); pop(m, Wf(292), 0.12)
m.save(WD + '/sfx.wav'); print('ok', T)
