import sys, json, re
# usage: python3 chair_sfx.py <workdir with words.json + sfxlib.py> <ChairEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
T = 1904; m = Mix(T, seed=77)
src = open(SRC).read()
SH = [(k, int(v)) for k, v in re.findall(r'\["(\w+)", (\d+)\]', re.search(r'const SH[^=]*=\s*\[(.*?)\];', src, re.S).group(1))]
cut = dict(SH); keys = [k for k, _ in SH]; nxt = {k: (cut[keys[j + 1]] if j + 1 < len(keys) else T) for j, k in enumerate(keys)}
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
def rustle(f0, d, g=0.06):
    for k in range(int(d * 18)): x = tt(0.06); m.add(bp(noise(0.06), 1500, 6000) * np.exp(-x / 0.02) * g * m.rng.uniform(0.4, 1), f0 + k * 30 / 18 + m.rng.uniform(-0.5, 0.5), 1, m.rng.uniform(-0.6, 0.2))
def heart(f0, f1, every=14, g=0.14):
    k = 0
    while f0 + k * every < f1: x = tt(0.25); s = np.sin(2 * np.pi * 50 * x) * np.exp(-x / 0.06); m.add(s * g, f0 + k * every); m.add(s * g * 0.7, f0 + k * every + 5); k += 1
def bark(f0, g=0.13): x = tt(0.16); q = 520 - 1500 * x; m.add(bp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) + 0.5 * noise(0.16), 350, 2600) * np.sin(np.pi * x / 0.16) * g, f0)
def bells(f0, f1, every=8, g=0.022):
    k = 0
    while f0 + k * every < f1:
        x = tt(0.18); s = sum(np.sin(2 * np.pi * q * x) for q in (3120, 4270, 5650)) * np.exp(-x / 0.05); m.add(s * g * (1 if k % 2 == 0 else 0.6), f0 + k * every, 1, m.rng.uniform(-0.3, 0.3)); k += 1
def ring(f0, d, g=0.09):
    x = tt(d); s = (np.sin(2 * np.pi * 2350 * x) + 0.7 * np.sin(2 * np.pi * 3130 * x)) * (0.5 + 0.5 * ss.square(2 * np.pi * 17 * x)) * np.minimum(1, x / 0.02) * np.minimum(1, (d - x) / 0.05); m.add(lp(s, 7000) * g, f0)
def click(f0, g=0.12): x = tt(0.05); m.add(bp(noise(0.05), 1200, 5000) * np.exp(-x / 0.006) * g, f0)
def splat(f0, g=0.4): x = tt(0.35); m.add(lp(noise(0.35), 1500) * np.exp(-x / 0.07) * g, f0); thud(m, f0, g * 0.6)
def tension(f0, d, g=0.05): x = tt(d); q = 220 * 2 ** (x / d * 0.7); m.add((np.sin(2 * np.pi * np.cumsum(q) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(q * 1.5) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * x)) * np.minimum(1, x / 0.6) * np.minimum(1, (d - x) / 0.1) * g, f0)
def engine(f0, d, g=0.05): x = tt(d); e = np.minimum(1, x / 0.3) * np.minimum(1, (d - x) / 0.3); m.add((lp(noise(d), 220) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * x)) + 0.35 * np.sin(2 * np.pi * 62 * x) + 0.2 * np.sin(2 * np.pi * 93.5 * x)) * e * g, f0)
def roar(f0, d, g=0.2): x = tt(d); q = 70 + 30 * np.sin(np.pi * x / d) + 6 * np.sin(2 * np.pi * 11 * x); s = lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) + 0.6 * noise(d), 700); m.add(s * np.minimum(1, x / 0.12) * np.minimum(1, (d - x) / 0.4) * (0.75 + 0.25 * np.sin(2 * np.pi * 23 * x)) * g, f0)
def siren(f0, d, g=0.03): x = tt(d); q = 620 + 180 * np.sin(2 * np.pi * 1.6 * x); m.add(lp(ss.square(2 * np.pi * np.cumsum(q) / SR), 1800) * np.minimum(1, x / 0.1) * np.minimum(1, (d - x) / 0.1) * g, f0)
def herd(f0, f1, g=0.1):
    for q in range(int((f1 - f0) / 2.2)): stomp(f0 + 2.2 * q + m.rng.uniform(-1, 1), g * m.rng.uniform(0.5, 1.1))
def wipe(f0, g=0.05): squeak(f0, g)
def spaceout(f0, g=0.05): x = tt(2.4); m.add((np.sin(2 * np.pi * 220 * x) + np.sin(2 * np.pi * 331 * x) * 0.6 + np.sin(2 * np.pi * 440.9 * x) * 0.4) * np.exp(-x / 0.9) * np.minimum(1, x / 0.05) * g, f0)
# --- the empty chair
C = cut
def murmur(f0, d, g=0.05): x = tt(d); m.add(bp(noise(d), 250, 1400) * (0.55 + 0.3 * np.sin(2 * np.pi * 2.3 * x) + 0.2 * np.sin(2 * np.pi * 3.7 * x)) * np.minimum(1, x / 0.1) * np.minimum(1, (d - x) / 0.2) * g, f0)
def whisper(f0, d, g=0.06): x = tt(d); m.add(bp(noise(d), 2200, 7000) * np.clip(np.sin(2 * np.pi * 1.6 * x), 0, 1) * np.sin(np.pi * x / d) * g, f0, 1, 0.4)
def bed(f0, d): drone(f0, d, 0.035, 49); wind(f0, d, 0.022)
def portalS(f0, d, g=0.05): engine(f0, d, g); spaceout(f0, g)
whoosh(0, 0.3, 0.16); lowhit(0, 0.2); murmur(0, 5.5, 0.045)
whoosh(C['ROWS'], 0.45, 0.16); [pop(m, C['ROWS'] + 8 + 3.5 * q, 0.09) for q in range(8)]
whoosh(C['NEVER'], 0.3, 0.12); tension(97, 1.1, 0.03)
boing(m, 131, 0.16); creak(130, 0.3, 0.08); lowhit(143, 0.45); thud(m, 143, 0.5); rattle(144, 0.6, 0.08); [pop(m, 147 + 3 * q, 0.07) for q in range(5)]
rustle(C['PAN'], 1.6, 0.035); whoosh(188, 0.4, 0.13); splat(207, 0.16); ding(m, 210, 0.07)
[tick(C['DOG'] + 4 * q, 0.03, 900) for q in range(10)]; bark(246, 0.13); bark(270, 0.12); bark(276, 0.1)
creak(C['BUNK'] + 4, 0.4, 0.06); ding(m, 352, 0.05, 1174)
[tick(q, 0.05, 2400 if j % 2 else 2000) for j, q in enumerate(range(378, 488, 15))]; drone(C['NIGHT'], 3.7, 0.05, 52)
[stomp(q, 0.05) for q in (384, 395, 406)]; creak(420, 0.7, 0.12); whisper(419, 1.4, 0.09); spaceout(436, 0.04)
creak(478, 0.4, 0.1); thud(m, 480, 0.18); lowhit(497, 0.7); whoosh(496, 1.0, 0.3, 120, 1600); spaceout(500, 0.08); wind(545, 0.9, 0.03)
drone(526, 1.2, 0.02, 41); lowhit(566, 0.5); heart(566, 610, 15, 0.16); bed(C['BOY'], 6.0); whoosh(C['BOY'], 0.3, 0.12); ding(m, 697, 0.07, 1319); pop(m, 727, 0.1)
sparkle(768, 0.06); spaceout(766, 0.07); sparkle(798, 0.08); ding(m, 806, 0.09, 1319); whoosh(C['BROS'], 0.6, 0.14); cheer(m, 826, 1.0, 0.08); [boing(m, 826 + 12 * q, 0.05) for q in range(3)]; bark(840, 0.08)
bed(C['GRAB'], 9.8); thud(m, 874, 0.2); portalS(886, 1.3, 0.09); whoosh(888, 0.9, 0.2, 200, 2500); lowhit(941, 0.3)
whoosh(970, 1.6, 0.16, 120, 1200); lowhit(1001, 0.5); whisper(985, 1.3, 0.04); lowhit(1050, 0.4); drone(1019, 1.9, 0.05, 46); wind(C['WHY'], 2.9, 0.02)
ding(m, 1139, 0.06, 1319); whoosh(1156, 0.6, 0.25); portalS(C['FB1'], 3.0, 0.07); steps(C['FB1'], 1202, 8, 0.12); whoosh(1210, 0.5, 0.28); whoosh(1222, 0.8, 0.28, 200, 3000); sparkle(1236, 0.05); thud(m, 1231, 0.25); whoosh(1250, 0.4, 0.14)
bed(C['WALL'], 3.6); lowhit(1262, 0.4); rustle(1300, 1.6, 0.03); tension(1292, 2.3, 0.04); heart(1292, 1360, 13, 0.18)
rumble(C['SCREAM'], 5.0, 0.16); portalS(C['SCREAM'], 4.8, 0.08); lowhit(1362, 0.5); [knock(1368 + 13 * q, 0.14) for q in range(9)]; lowhit(1408, 0.6); lowhit(1446, 0.4)
whoosh(1473, 0.8, 0.45, 150, 2800); thud(m, 1473, 0.5); lowhit(1473, 0.6); snapS(1500, 0.3); whoosh(1500, 0.6, 0.3); sparkle(1503, 0.05)
steps(1514, 1537, 7, 0.14); rustle(1544, 0.4, 0.08); thud(m, 1546, 0.14)
drone(1586, 1.9, 0.07, 46); lowhit(1611, 0.45); spaceout(1605, 0.05); snore(1645, 1.4, 0.04)
[tick(1696 + 1.6 * q, 0.05, 1500 + 90 * (q % 5)) for q in range(14)]; bark(1722, 0.09); creak(1735, 0.35, 0.05)
[tick(q, 0.05, 2400 if j % 2 else 2000) for j, q in enumerate(range(1771, 1858, 15))]; drone(1771, 2.9, 0.045, 52); lowhit(1815, 0.3); ding(m, 1846, 0.03, 988)
murmur(1858, 1.6, 0.05); spaceout(1859, 0.06); lowhit(1861, 0.4); whoosh(1880, 0.75, 0.25, 200, 3000)
m.save(WD + '/sfx.wav'); print('ok', T, T / 30)
