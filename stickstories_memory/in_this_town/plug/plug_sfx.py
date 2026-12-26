import sys, json, re
# usage: python3 plug_sfx.py <workdir with words.json + sfxlib.py> <PlugEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
T = 1304; m = Mix(T, seed=91)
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
# --- the plug of the ocean
C = cut
def murmur(f0, d, g=0.05): x = tt(d); m.add(bp(noise(d), 250, 1400) * (0.55 + 0.3 * np.sin(2 * np.pi * 2.3 * x) + 0.2 * np.sin(2 * np.pi * 3.7 * x)) * np.minimum(1, x / 0.1) * np.minimum(1, (d - x) / 0.2) * g, f0)
def surge(f0, d, g=0.12): x = tt(d); m.add(bp(noise(d), 120, 2600) * (0.65 + 0.35 * np.sin(2 * np.pi * 1.1 * x)) * np.minimum(1, x / 0.15) * np.minimum(1, (d - x) / 0.25) * g, f0); rumble(f0, d, g * 0.7)
def gurgle(f0, d, g=0.09):
    for k in range(int(d * 13)): x = tt(0.11); q = m.rng.uniform(170, 520); m.add(np.sin(2 * np.pi * (q * x + 900 * x * x)) * np.sin(np.pi * x / 0.11) ** 2 * g * m.rng.uniform(0.4, 1), f0 + k * 30 / 13 + m.rng.uniform(-1, 1), 1, m.rng.uniform(-0.5, 0.5))
def whaleS(f0, d=1.1, g=0.09, q0=190): x = tt(d); q = q0 + 240 * np.sin(np.pi * x / d) ** 2 + 5 * np.sin(2 * np.pi * 6 * x); s = np.sin(2 * np.pi * np.cumsum(q) / SR) + 0.35 * np.sin(4 * np.pi * np.cumsum(q) / SR); m.add(s * np.sin(np.pi * x / d) ** 0.8 * g, f0)
def horn(f0, d=0.8, g=0.09): x = tt(d); s = lp(ss.sawtooth(2 * np.pi * 98 * x) + ss.sawtooth(2 * np.pi * 123.5 * x), 900); m.add(s * np.minimum(1, x / 0.05) * np.minimum(1, (d - x) / 0.2) * g, f0)
def chain(f0, n=8, every=2.2, g=0.07):
    for k in range(n): x = tt(0.12); s = sum(np.sin(2 * np.pi * q * x) for q in (1870, 2930, 4210)) * np.exp(-x / 0.025); m.add((s * 0.4 + bp(noise(0.12), 2000, 7000) * np.exp(-x / 0.012)) * g * m.rng.uniform(0.6, 1), f0 + k * every, 1, m.rng.uniform(-0.3, 0.3))
def squish(f0, g=0.14, d=0.35): x = tt(d); q = 260 - 380 * x; m.add((np.sin(2 * np.pi * np.cumsum(np.maximum(q, 60)) / SR) * 0.6 + bp(noise(d), 300, 1400) * 0.7) * np.sin(np.pi * x / d) * g, f0)
def suck(f0, g=0.5):
    x = tt(0.22); q = 180 + 2600 * (x / 0.22) ** 2; m.add(np.sin(2 * np.pi * np.cumsum(q) / SR) * np.exp(-x / 0.09) * g, f0); m.add(lp(noise(0.5), 1200) * np.exp(-tt(0.5) / 0.1) * g * 0.8, f0)
suck(0, 0.6); thud(m, 0, 0.9); splash(0, 0.35); chain(3, 6, 2, 0.09)
surge(0, 7.6, 0.075); gurgle(0, 7.6, 0.05); lowhit(0, 0.22); chain(0, 5, 3, 0.06); chain(26, 6, 3, 0.05); lowhit(38, 0.3)
whoosh(C['SHIP'], 0.5, 0.18); horn(C['SHIP'] + 2, 0.75, 0.1); creak(C['SHIP'] + 4, 0.6, 0.08)
whoosh(C['WHALE'], 0.4, 0.14); whaleS(C['WHALE'] + 1, 1.0, 0.11); splash(118, 0.14)
whoosh(C['SCHOOL'], 0.4, 0.14); ring(C['SCHOOL'] + 5, 1.1, 0.05); creak(C['SCHOOL'] + 10, 0.8, 0.09); rattle(C['SCHOOL'] + 8, 1.1, 0.05)
whoosh(C['DRAIN'], 1.8, 0.2, 300, 3000); surge(C['DRAIN'], 2.0, 0.08); chain(C['DRAIN'], 20, 3, 0.05)
bed0 = lambda f0, d: (drone(f0, d, 0.035, 49), wind(f0, d, 0.02))
bed0(C['LOOK'], 5.4); gurgle(C['LOOK'], 0.6, 0.06); rumble(238, 0.7, 0.12); squish(252, 0.17); squish(272, 0.13, 0.2); squish(277, 0.13, 0.2); lowhit(284, 0.3); heart(292, 392, 14, 0.13)
whoosh(C['NOHOLE'], 0.3, 0.1); lowhit(C['EYE'] + 2, 0.45); lowhit(368, 0.4); steps(367, 383, 4, 0.05); squish(368, 0.08, 0.6)
whoosh(395, 0.4, 0.14); waves(C['SLEEP'], 3.6, 0.07); whaleS(406, 1.2, 0.05, 160); snore(452, 1.7, 0.16, 48); [pop(m, 455 + 6 * q, 0.03) for q in range(8)]
whoosh(501, 0.3, 0.12); bed0(501, 3.0); squish(517, 0.22); lowhit(518, 0.6); tick(528, 0.05); tension(536, 1.75, 0.045); rumble(533, 1.9, 0.14); skid(541, 1.5, 0.1); rustle(541, 1.6, 0.06)
steps(590, 606, 4, 0.13); chain(603, 5, 2, 0.1); snapS(606, 0.16); whoosh(620, 0.25, 0.16); snapS(628, 0.2); tension(630, 0.85, 0.035)
boing(m, 657, 0.18); whoosh(657, 1.1, 0.26, 300, 3500); squish(672, 0.07); chain(660, 12, 2.4, 0.05); thud(m, 690, 0.6); lowhit(690, 0.4); creak(692, 0.4, 0.07)
[grunt(q, 0.06) for q in (704, 716, 729, 741)]; pulls(702, 748, 12, 0.07); skid(703, 1.3, 0.05)
rumble(745, 3.5, 0.2); herd(752, 806, 0.09); rattle(752, 1.8, 0.07); murmur(752, 1.8, 0.07); splash(796, 0.05); [boing(m, q, 0.06) for q in (764, 778, 792)]
murmur(806, 2.7, 0.07); pulls(808, 850, 10, 0.08); [grunt(q, 0.05) for q in (812, 822, 832, 842)]; skid(812, 1.2, 0.08)
whaleS(849, 0.75, 0.13); whoosh(854, 0.5, 0.2); thud(m, 868, 0.8); lowhit(868, 0.75); skid(869, 0.7, 0.16); murmur(870, 0.7, 0.1)
squish(897, 0.24, 0.4); rumble(903, 1.2, 0.13); [pop(m, 910 + 4 * q, 0.05) for q in range(6)]; tension(908, 1.05, 0.04)
splash(941, 0.42); whoosh(941, 0.9, 0.3, 500, 6000); fall(946, 0.7, 0.03); skid(953, 0.85, 0.16); rumble(953, 0.9, 0.16)
thud(m, 982, 1.0); lowhit(982, 1.0); snapS(982, 0.3); rattle(984, 0.7, 0.09); murmur(986, 0.9, 0.12); thud(m, 998, 0.25)
fall(1009, 0.42, 0.09); splash(1021, 0.6); lowhit(1021, 0.6); surge(1021, 1.9, 0.12); whaleS(1040, 0.9, 0.07); splash(1070, 0.12)
waves(C['SALT'], 7.1, 0.07); squish(1084, 0.05); splash(1101, 0.1); birds(1086, 6.5, 0.022); whaleS(1132, 0.8, 0.035)
chain(1160, 4, 3, 0.05); sparkle(1172, 0.03); whoosh(1204, 1.1, 0.13, 500, 5000); spaceout(1222, 0.07); whoosh(1238, 0.35, 0.12); steps(1259, 1282, 4, 0.06); chain(1275, 3, 2, 0.06)
click(1280, 0.6); snapS(1280, 0.5); lowhit(1281, 0.5); surge(1282, 0.75, 0.2); fall(1283, 0.45, 0.07); chain(1285, 9, 2, 0.08); splash(1298, 0.45)
[snore(446 + 24 * q, 1.0, 0.0) for q in range(0)]
m.save(WD + '/sfx.wav'); print('ok', T, T / 30)
