import sys, json, re
# usage: python3 santa_sfx.py <workdir with words.json + sfxlib.py> <SantaEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
T = 1650; m = Mix(T, seed=77)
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
# --- Christmas morning
sparkle(0, 0.05); whoosh(5, 0.4, 0.1); thud(m, 25, 0.25); wind(44, 2.2, 0.04); bells(48, 108, 15, 0.012)
whoosh(108, 0.3, 0.18); thud(m, 112, 0.3); knock(143, 0.18); knock(164, 0.18); sparkle(126, 0.06); boing(m, 170, 0.12)
whoosh(192, 0.22, 0.12); wind(226, 2.2, 0.05); ding(m, 252, 0.14, 1174); [tick(262 + 10 * q, 0.06, 1900 if q % 2 else 2400) for q in range(3)]
whoosh(290, 0.25, 0.15); rustle(299, 0.9, 0.08); creak(300, 0.8, 0.07); grunt(300, 0.05)
whoosh(330, 0.25, 0.15); whoosh(343, 0.4, 0.25); thud(m, 352, 0.45); stomp(353, 0.3)
whoosh(357, 0.25, 0.14); bark(361); whoosh(362, 0.3, 0.15); pop(m, 370, 0.15); bark(383, 0.1)
whoosh(392, 0.5, 0.25); bark(399); bark(405, 0.1); bells(400, 603, 8, 0.03); steps(400, 455, 6.6, 0.05); steps(478, 603, 6.6, 0.05); skid(399, 0.8, 0.06); wind(400, 6.6, 0.04)
whoosh(445, 0.6, 0.28); whoosh(456, 0.3, 0.2); thud(m, 464, 0.4); rattle(465, 0.5, 0.06); ding(m, 470, 0.13)
whoosh(476, 0.2, 0.12); whoosh(503, 0.5, 0.28); knock(519, 0.3); pop(m, 519, 0.2); ding(m, 523, 0.13, 1760)
whoosh(531, 0.2, 0.12); whoosh(547, 0.5, 0.28); splat(562, 0.5); wah(m, 584, 0.1)
[tick(603 + 3.5 * q, 0.07) for q in range(2)]; ring(610, 1.15, 0.085); boing(m, 624, 0.14)
whoosh(644, 0.25, 0.14); click(661, 0.25); ding(m, 661, 0.12, 880); drone(662, 3.0, 0.05, 55); bark(672, 0.07)
[click(701 + 5.2 * q, 0.14 + 0.012 * q) for q in range(11)]; [ding(m, 701 + 5.2 * q, 0.05, 660 * 2 ** (q / 12)) for q in range(11)]; lowhit(738, 0.4)
whoosh(757, 0.25, 0.14); heart(764, 899, 15, 0.2); [tick(782 + 15 * q, 0.08, 1900 if q % 2 else 2400) for q in range(8)]; tension(815, 2.8, 0.045)
creak(818, 0.4, 0.05); whoosh(843, 0.9, 0.35, 250, 3000); whoosh(866, 1.0, 0.14, 200, 1500); fall(880, 0.65, 0.04)
knock(904, 0.4); knock(910, 0.3); thud(m, 914, 0.35); cheer(m, 906, 1.6, 0.26); jingle_ok = [ding(m, 906 + 4 * q, 0.13, [1047, 1319, 1568, 2093][q]) for q in range(4)]; bark(922); bark(930, 0.1)
[stomp(916 + 13 * q, 0.12) for q in range(1, 3)]; cheer(m, 942, 1.7, 0.2); sparkle(946, 0.06); [pop(m, 948 + 9 * q, 0.07) for q in range(4)]
wah(m, 1015, 0.12); wind(1012, 1.5, 0.04); wind(1036, 0.6, 0.04)
thud(m, 1053, 0.12); heart(1070, 1120, 26, 0.06)
rustle(1143, 0.5, 0.07); rumble(1143, 0.9, 0.12); rustle(1171, 0.9, 0.12); rumble(1171, 1.0, 0.22); bark(1181, 0.06)
achoo(1206, 0.4); lowhit(1206, 0.75); whoosh(1206, 0.8, 0.4, 150, 2500); rustle(1214, 1.2, 0.08); thud(m, 1217, 0.3)
rattle(1241, 1.7, 0.07); lowhit(1241, 0.3); boing(m, 1262, 0.08); creak(1280, 0.4, 0.06)
whoosh(1292, 0.3, 0.15); wah(m, 1306, 0.1); creak(1300, 0.6, 0.06); rattle(1296, 0.9, 0.05)
for a in (1356, 1378): creak(a, 0.6, 0.12); grunt(a, 0.06); whoosh(a, 0.4, 0.08)
creak(1394, 0.5, 0.14); tension(1390, 0.62, 0.05)
pop(m, 1409, 0.6); lowhit(1409, 0.5); whoosh(1409, 0.6, 0.35); thud(m, 1422, 0.3); stomp(1426, 0.45); thud(m, 1426, 0.5); boing(m, 1428, 0.2); cheer(m, 1430, 0.9, 0.14); bark(1438, 0.1)
whoosh(1453, 0.3, 0.15); pop(m, 1462, 0.25); sparkle(1464, 0.09)
bells(1536, 1566, 8, 0.02); whoosh(1566, 0.25, 0.12); ding(m, 1573, 0.14); bark(1606, 0.12); bark(1613, 0.1); bells(1604, 1648, 8, 0.03); sparkle(1610, 0.08)
m.save(WD + '/sfx.wav'); print('ok', T, T / 30)
