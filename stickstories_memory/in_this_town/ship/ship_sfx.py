import sys, json, re
# usage: python3 ship_sfx.py <workdir with words.json + sfxlib.py> <ShipEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
T = 3234; m = Mix(T, seed=77)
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
# --- the town in the spaceship
C = cut
spaceout(0, 0.06); engine(0, 2.0, 0.05); whoosh(12, 1.4, 0.28, 200, 3000); cheer(m, 48, 1.4, 0.05); birds(50, 1.2)
whoosh(C['SIDE'], 0.5, 0.16); engine(C['WHOLE'], 0.9, 0.12); lowhit(C['WHOLE'], 0.35); steps(C['TEN'], C['GRID'], 5, 0.05); cheer(m, C['TEN'], 1.4, 0.07)
whoosh(C['GRID'], 0.5, 0.18); sparkle(281, 0.05); whoosh(C['VOID'], 1.6, 0.2, 150, 1400); spaceout(C['VOID'] + 4, 0.08)
creak(441, 0.5, 0.12); click(457, 0.4); thud(m, 457, 0.4); lowhit(458, 0.25); sparkle(459, 0.07); drone(459, 0.5, 0.05, 110)
splash(C['GARDEN'] + 2, 0.05); wind(C['GARDEN'], 2.8, 0.03); birds(C['GARDEN'], 2.6, 0.03); whoosh(526, 0.85, 0.3, 200, 2500); ding(m, 551, 0.1)
click(598, 0.4); thud(m, 598, 0.35); x = tt(1.0); m.add(np.sin(2 * np.pi * np.cumsum(420 - 340 * x) / SR) * np.exp(-x / 0.5) * 0.12, 599); boing(m, 602, 0.15)
rattle(617, 0.6, 0.08); [pop(m, 622 + 6 * q, 0.1) for q in range(7)]; whoosh(630, 1.3, 0.14); fall(640, 0.9, 0.03); wah(m, 655, 0.07)
whoosh(C['KAI'], 0.25, 0.13); ding(m, 688, 0.12); [wipe(704 + 10.5 * q, 0.035) for q in range(4)]; whoosh(746, 1.7, 0.26, 250, 3000)
engine(C['YEARS'], 3.2, 0.16); whoosh(C['YEARS'], 1.2, 0.25); lowhit(816, 0.3); whoosh(860, 1.2, 0.2)
spaceout(C['BLUE'], 0.08); sparkle(932, 0.07); ding(m, 973, 0.1, 1174)
pop(m, 995, 0.4); cheer(m, 995, 2.0, 0.2); [pop(m, 1010 + 13 * q, 0.12) for q in range(4)]; cheer(m, C['DANCE'], 1.8, 0.2); steps(C['DANCE'], C['GMA'], 15, 0.12)
for q in range(4): boing(m, 1112 + 9.2 * q, 0.1)
squeak(1140, 0.05); thud(m, 1151, 0.35); ding(m, 1155, 0.1)
wipe(1181, 0.04); wipe(1190, 0.04); drone(1196, 2.2, 0.08, 52); whoosh(1206, 0.3, 0.12); lowhit(1237, 0.3)
drone(C['TWIN'], 2.7, 0.09, 49); engine(C['TWIN'], 2.4, 0.05); creak(C['OLD'], 0.9, 0.07); lowhit(1365, 0.3); wind(C['OLD'], 3.4, 0.07); creak(1395, 1.0, 0.08); lowhit(1420, 0.4)
whoosh(C['BOY'], 1.7, 0.12, 150, 1200); drone(C['BOY'], 4.4, 0.06, 55); wind(C['BOY'], 4.4, 0.04); rustle(1540, 0.5, 0.06)
[wipe(1579 + 9 * q, 0.05) for q in range(4)]; tension(C['LOOK'], 1.95, 0.04); heart(C['LOOK'], 1674, 14, 0.18); lowhit(1674, 0.7); drone(1674, 1.5, 0.09, 46)
whoosh(C['RUN'], 0.3, 0.2); steps(C['RUN'], 1762, 2 * np.pi / 0.5 / 2, 0.15); cheer(m, C['RUN'], 1.3, 0.07); thud(m, 1762, 0.35)
[boing(m, 1808 + 9 * q, 0.05) for q in range(3)]; ding(m, 1865, 0.09, 1319); wind(C['CLOUDS'], 2.6, 0.08); waves(C['OCEAN'], 1.3, 0.12)
drone(1925, 4.2, 0.07, 41); rumble(2001, 2.2, 0.14); tension(2005, 1.65, 0.035); lowhit(2056, 0.9); creak(2054, 0.8, 0.12); roar(2060, 1.4, 0.12); whoosh(2054, 0.7, 0.25, 100, 1200)
heart(2108, 2136, 12, 0.2); lowhit(2149, 0.9); roar(2149, 0.8, 0.22)
whoosh(2174, 0.7, 0.4, 100, 1500); roar(2176, 1.2, 0.26); lowhit(2189, 0.6); engine(C['ENGINE'], 1.6, 0.16); rattle(C['ENGINE'], 1.4, 0.05); wind(C['ENGINE'], 1.6, 0.12); roar(2206, 1.4, 0.1)
siren(C['MIC'], 2.9, 0.022); creak(2261, 0.2, 0.05); click(2263, 0.3); ding(m, 2272, 0.06, 2600); siren(2340, 5.0, 0.014)
cheer(m, 2342, 0.9, 0.15); herd(2348, 2528, 0.13); rumble(2369, 5.2, 0.12); whoosh(C['CROWD'], 0.5, 0.2); rattle(C['GRUN'], 1.1, 0.06); skid(C['CRUN'], 0.5, 0.05); creak(C['LEAN'], 1.0, 0.16); creak(2528, 1.6, 0.16)
engine(C['TIP'], 2.2, 0.14); roar(2532, 1.9, 0.14); whoosh(2548, 1.4, 0.4, 150, 2200); tension(2550, 1.45, 0.05)
lowhit(2597, 1.0); snapS(2597, 0.8); thud(m, 2597, 0.8); rumble(2598, 1.2, 0.25); [knock(2602 + 5 * q, 0.2 / (q + 1)) for q in range(3)]
engine(C['METER'], 3.0, 0.14); whoosh(2616, 1.0, 0.3); roar(2640, 1.2, 0.07); ding(m, 2671, 0.12)
whoosh(C['SAFE'], 0.3, 0.1); [pop(m, C['CHEER'] + 8 * q, 0.14) for q in range(4)]; cheer(m, C['CHEER'], 1.6, 0.28); steps(C['CHEER'], C['FAR'], 13.6, 0.12)
drone(C['FAR'], 2.8, 0.05, 55); spaceout(2839, 0.1); engine(C['THIRD'], 1.4, 0.1); cheer(m, C['DANCE3'], 1.7, 0.18); steps(C['DANCE3'], C['TOIT'], 15, 0.1)
drone(C['TOIT'], 2.6, 0.1, 46); lowhit(2984, 0.6); creak(2984, 0.6, 0.08); roar(2988, 0.9, 0.08)
rustle(3020, 0.5, 0.1); steps(C['RUNW'], C['WRITE'], 2 * np.pi / 0.55 / 2, 0.14); rustle(3050, 0.9, 0.05)
for q in range(9): x = tt(0.09); m.add(bp(noise(0.09), 2000, 6500) * np.sin(np.pi * x / 0.09) * 0.07, 3085 + 4.6 * q)
whoosh(3127, 0.25, 0.14); lowhit(3134, 0.4); drone(3134, 3.2, 0.08, 46); spaceout(3150, 0.05); whoosh(3162, 2.0, 0.16, 120, 1200); lowhit(3205, 0.4)
m.save(WD + '/sfx.wav'); print('ok', T, T / 30)
