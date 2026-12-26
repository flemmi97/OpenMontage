import sys, json, re
# usage: python3 br_sfx.py <workdir with words.json + sfxlib.py> <BackEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
T = 1322; m = Mix(T, seed=97)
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
# --- backrooms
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
def hum(f0, d, g=0.018): x = tt(d); m.add((np.sin(2 * np.pi * 120 * x) + 0.5 * np.sin(2 * np.pi * 240 * x) + 0.25 * np.sin(2 * np.pi * 360 * x)) * np.minimum(1, x / 0.1) * np.minimum(1, (d - x) / 0.1) * g, f0)
def clonk(f0, g=0.5):
    x = tt(0.9); m.add(sum(a * np.sin(2 * np.pi * q * x) * np.exp(-x / t) for q, a, t in ((212, 1, 0.16), (387, 0.7, 0.13), (633, 0.5, 0.1), (1040, 0.35, 0.07), (1710, 0.2, 0.04))) * g * 0.5, f0); m.add(bp(noise(0.2), 500, 3500) * np.exp(-tt(0.2) / 0.02) * g, f0); thud(m, f0, g * 0.6)
def crash(f0, g=0.6): thud(m, f0, g); lowhit(f0, g); x = tt(1.1); m.add(bp(noise(1.1), 250, 3500) * np.exp(-x / 0.25) * g * 0.8, f0); [knock(f0 + m.rng.uniform(1, 26), g * m.rng.uniform(0.1, 0.35)) for q in range(16)]
def relay(f0, g=0.2): click(f0, g); x = tt(0.4); m.add(np.sin(2 * np.pi * (95 - 60 * x) * x) * np.exp(-x / 0.09) * g * 1.3, f0)
def sob(f0, g=0.05, q0=520):
    for k in range(3): x = tt(0.16); q = q0 + 160 * np.sin(np.pi * x / 0.16) - 30 * k; s = ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) + 0.3 * noise(0.16); m.add(bp(s, 450, 2200) * np.sin(np.pi * x / 0.16) * g, f0 + 6 * k)
def drag(f0, d=0.55, g=0.08): x = tt(d); m.add(bp(noise(d), 300, 1800) * np.sin(np.pi * x / d) * (0.7 + 0.3 * np.sin(2 * np.pi * 31 * x)) * g, f0)
def wood(f0, g=0.18): knock(f0, g); tick(f0, g * 0.25, 900)
# open: ceiling crash straight on frame 0
crash(0, 0.75); fall(0, 0.3, 0.06); thud(m, 9, 0.9); clonk(10, 0.5); hum(0, 5.4, 0.014); murmur(12, 1.8, 0.08); rattle(14, 1.0, 0.07); rustle(18, 1.4, 0.05)
whoosh(C['REACT'], 0.3, 0.1); [tick(70 + 5 * q, 0.03, 1700) for q in range(6)]; drone(C['RISE'], 2.0, 0.05, 49); rustle(112, 1.0, 0.07); clonk(141, 0.22); tension(104, 1.8, 0.03)
[relay(163 + 2.6 * q, 0.10 + 0.022 * q) for q in range(8)]; lowhit(183, 0.7); drone(C['LIGHTS'] + 20, 17.0, 0.035, 46); steps(196, 226, 4, 0.16); rustle(196, 0.9, 0.07); murmur(194, 0.6, 0.06); [wood(q, 0.13) for q in (203, 208, 216)]
heart(236, 316, 15, 0.13); clonk(290, 0.07); clonk(311, 0.08); whoosh(C['DRAG'], 0.3, 0.09); drag(318, 0.35); clonk(332, 0.15); drag(338, 0.45, 0.1); clonk(353, 0.24); drag(359, 0.45, 0.13); clonk(374, 0.85); drag(380, 0.4, 0.14); clonk(395, 0.95); lowhit(395, 0.5)
[sob(q, 0.05) for q in (414, 436, 474, 492)]; whoosh(440, 0.6, 0.09, 200, 1500); sparkle(455, 0.018); heart(506, 560, 17, 0.08); rustle(513, 0.25, 0.06); rustle(547, 0.25, 0.05)
clonk(574, 0.3); clonk(584, 0.45); thud(m, 584, 0.3); tension(584, 0.95, 0.045); [rattle(q, 0.2, 0.08) for q in (584, 598)]; heart(586, 612, 9, 0.2); snapS(599, 0.1); creak(612, 0.75, 0.16); whoosh(728, 0.3, 0.14); lowhit(613, 0.5); [sob(q, 0.07, 560) for q in (640, 674)]
whoosh(C['STACK'], 0.4, 0.2); steps(688, 764, 5, 0.09); murmur(688, 4.0, 0.07); [wood(676 + 1.055 * q + 13, 0.13 * m.rng.uniform(0.6, 1.2)) for q in range(91)]; [whoosh(690 + 12 * q, 0.3, 0.07) for q in range(7)]; whoosh(C['TOWER'], 1.2, 0.16, 300, 3000); thud(m, 782, 0.6); wood(782, 0.4); murmur(782, 3.8, 0.05)
rustle(816, 0.5, 0.09); sparkle(832, 0.03); rustle(846, 0.3, 0.09); grunt(853, 0.07); grunt(864, 0.09); creak(852, 0.5, 0.07); boing(m, 870, 0.16); whoosh(870, 0.6, 0.28, 400, 4500)
pop(m, 895, 0.25); birds(C['LOOK'], 6.0, 0.035); wind(C['LOOK'], 6.0, 0.05); steps(898, 940, 4, 0.05); whoosh(C['SKY'], 0.9, 0.18, 300, 5000); [whoosh(q, 0.45, 0.12, 300, 3000, p) for q, p in ((986, 0.6), (995, -0.6), (1003, 0.5), (1011, -0.4))]; wind(978, 1.6, 0.14); spaceout(1012, 0.09); lowhit(1022, 0.25); whoosh(1034, 1.4, 0.12, 200, 1800)
hum(C['LONG'], 2.2, 0.014); [creak(1080 + 8 * q, 0.35, 0.08 + 0.02 * q) for q in range(3)]; rattle(1084, 0.8, 0.09); fall(1099, 0.45, 0.09); [wood(1099 + q, 0.25) for q in range(0, 9, 2)]
crash(1108, 0.8); thud(m, 1117, 1.0); clonk(1118, 0.95); [wood(1112 + 1.3 * q, 0.35 * (1 - q / 26)) for q in range(24)]; murmur(1118, 1.0, 0.09); rustle(1124, 0.8, 0.05)
[relay(1150 + 2.6 * q, 0.10 + 0.022 * q) for q in range(8)]; lowhit(1170, 0.7); drone(1168, 5.1, 0.035, 46); steps(1184, 1216, 4, 0.16); rustle(1184, 0.8, 0.07); [wood(q, 0.13) for q in (1192, 1199, 1207)]
clonk(1228, 0.35); drag(1234, 0.4, 0.09); clonk(1249, 0.8); [tick(1252 + 6 * q, 0.02, 1700) for q in range(5)]; tension(1272, 1.55, 0.05); heart(1274, 1318, 11, 0.18); whoosh(1289, 0.25, 0.18); clonk(1303, 0.12); pop(m, 848, 0.3); lowhit(1291, 0.5); whoosh(1312, 0.33, 0.2)
m.save(WD + '/sfx.wav'); print('ok', T, T / 30)
