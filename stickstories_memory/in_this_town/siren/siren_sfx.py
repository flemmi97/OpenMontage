import sys, json, re
# usage: python3 siren_sfx.py <workdir with words.json + sfxlib.py> <SirenEp.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
W = json.load(open(WD + '/words.json')); MW = [(round(x['s'] * 30), round(x['e'] * 30)) for x in W]
Wf = lambda i: MW[i][0]
END0 = MW[-1][1] + 34; T = END0 + 30; m = Mix(T, seed=91)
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
# --- Knockers ---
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

def growl(f0, d, g=0.12): x = tt(d); q = 95 + 12 * np.sin(2 * np.pi * 3 * x); s = lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * x)), 900) + bp(noise(d), 200, 900) * 0.3; m.add(s * np.minimum(1, x / 0.25) * np.minimum(1, (d - x) / 0.2) * g, f0)
def bark(f0, g=0.2): x = tt(0.2); q = 420 - 700 * x; m.add((bp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR), 300, 2600) + bp(noise(0.2), 500, 2500) * 0.4) * np.sin(np.pi * np.minimum(1, x / 0.2)) ** 0.7 * g, f0)
def bong(f0, g=0.14):
    x = tt(2.2); m.add(sum(a * np.sin(2 * np.pi * q * x) * np.exp(-x / t) for q, a, t in [(196, 1, .9), (392, .5, .6), (529, .35, .4), (784, .2, .25)]) * g, f0)
def slam(f0, g=0.45): lowhit(f0, g * 0.6); knock(f0, g)
def riser(f0, d, g=0.06): x = tt(d); q = 180 + 520 * (x / d) ** 2; m.add((np.sin(2 * np.pi * np.cumsum(q) / SR) * 0.4 + bp(noise(d), 400, 3000) * 0.5) * (x / d) ** 2 * g, f0)
def crickets(f0, d, g=0.012):
    for k in range(int(d * 2)): x = tt(0.3); m.add(np.sin(2 * np.pi * 4300 * x) * (0.5 + 0.5 * ss.square(2 * np.pi * 32 * x)) * np.sin(np.pi * x / 0.3) * g, f0 + k * 15 + m.rng.uniform(-3, 3), 1, m.rng.uniform(-0.7, 0.7))
def ticks(a, b, g=0.05):
    k = 0
    while a + k * 15 < b: tick(a + k * 15, g, 1900 if k % 2 else 2400); k += 1
c = cut
def siren(f0, d, g=0.09, fake=False):  # wailing town siren; the fake one is lower, wobbly and breathy
    x = tt(d); q = 520 + 230 * np.sin(2 * np.pi * (0.42 if not fake else 0.5) * x - np.pi / 2)
    if fake: q = q * (0.86 + 0.03 * np.sin(2 * np.pi * 6.5 * x))
    ph = 2 * np.pi * np.cumsum(q) / SR; s = lp(ss.sawtooth(ph) * 0.55 + np.sin(ph) * 0.6 + 0.3 * np.sin(2.005 * ph), 2600)
    if fake: s = s * 0.8 + bp(noise(d), 500, 2200) * 0.25 * (0.5 + 0.5 * np.sin(2 * np.pi * 6.5 * x))
    m.add(s * np.minimum(1, x / 0.35) * np.minimum(1, (d - x) / 0.5) * g, f0)
def giant(f0, g=0.8, pan=0.0):  # giant footstep: sub drop, thump, gravel, rattling windows
    x = tt(1.4); m.add((np.sin(2 * np.pi * (38 * x + 22 * 0.12 * (1 - np.exp(-x / 0.12)))) * np.exp(-x / 0.34)) * g, f0, 1, pan); m.add(lp(noise(0.5), 320) * np.exp(-tt(0.5) / 0.08) * g * 1.0, f0, 1, pan); y = tt(0.5); m.add(bp(noise(0.5), 900, 4200) * np.exp(-y / 0.09) * g * 0.12, f0 + 1, 1, pan); rattle(f0 + 3, 0.5, g * 0.05)
def stone(f0, d=0.6, g=0.16):  # petrify: rising crackle + low grind
    for k in range(int(d * 46)): x = tt(0.04); m.add(bp(noise(0.04), 1200 + 1800 * k / (d * 46), 7000) * np.exp(-x / 0.008) * g * m.rng.uniform(0.3, 1), f0 + k * 30 / 46 + m.rng.uniform(0, 1), 1, m.rng.uniform(-0.5, 0.5))
    x = tt(d); m.add(lp(noise(d), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * x)) * np.sin(np.pi * x / d) * g * 0.8, f0); thud(m, f0 + d * 30, g * 1.1)
def buzz(f0, d, g=0.03): x = tt(d); q = 185 + 25 * np.sin(2 * np.pi * 1.7 * x); m.add(lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR), 2600) * (0.4 + 0.6 * np.sin(np.pi * x / d)) * g, f0, 1, 0.3)
def drip(f0, g=0.2): x = tt(0.22); q = 700 + 900 * np.exp(-((x - 0.03) / 0.03) ** 2); m.add(np.sin(2 * np.pi * np.cumsum(q) / SR) * np.exp(-x / 0.05) * g, f0); splash(f0, g * 0.25)
def breath(f0, d, g=0.05): x = tt(d); m.add(bp(noise(d), 180, 900) * np.sin(np.pi * np.minimum(1, x / d)) ** 2 * g, f0)
def bones(f0, d, g=0.09):
    for k in range(int(d * 6)): creak(f0 + k * 5 + m.rng.uniform(0, 2), 0.25, g * m.rng.uniform(0.4, 1))
CL = [63, 88, 119, 135, 156, 194, 226, 244, 245, 246]
# hook
siren(0, c['SIXTY'] / 30 + 0.3, 0.13); lowhit(Wf(8), 0.4); [tick(c['SIXTY'] + q * 12, 0.12, 1700) for q in range(3)]; drone(c['SIXTY'], (c['STATUES'] - c['SIXTY']) / 30, 0.07, 46)
gf = 0.082 / 9.2; [giant(c['FEET'] + q, 0.75) for q in (17, 45)]; heart(c['FEET'], c['STATUES'], 18, 0.12); lowhit(Wf(23), 0.35); growl(c['REVEAL'], 1.2, 0.10); lowhit(Wf(30), 0.45); squeak(Wf(34), 0.03); stone(Wf(36), 0.75, 0.2)
# calm yesterday
birds(c['STATUES'], (Wf(55) - c['STATUES']) / 30, 0.03); whoosh(c['STATUES'] - 4, 0.4, 0.13); whoosh(c['NICO'] - 4, 0.4, 0.13); pop(m, c['NICO'] + 5, 0.12); ding(m, c['ICE'] + 6, 0.05)
# siren, freeze: only wind, clock, steps, heart, drop
siren(Wf(55), (c['MAIL'] - Wf(55)) / 30, 0.12); lowhit(Wf(65), 0.3); [bong(Wf(q), 0.12) for q in CL[:5]]; wind(c['EF'], (c['SIR2'] - c['EF']) / 30, 0.045)
[whoosh(c[k] - 4, 0.35, 0.1) for k in ('MAIL', 'BAK', 'FLY')]; ticks(c['MAIL'], c['F50'], 0.035); heart(c['F50'], c['TALL'], 17, 0.15)
giant(Wf(93) + 2, 0.55, 0.4); giant(Wf(94) + 2, 0.8, 0.2); giant(Wf(95) + 2, 1.0); splash(Wf(94) + 2, 0.2); [giant(c['TALL'] + q, 0.35) for q in (18,)]
bones(c['BEND'], D('BEND') / 30, 0.09); breath(c['EYES'], 1.1, 0.09); heart(c['EYES'], c['FLY'], 15, 0.16); growl(c['BREATHE'], 1.0, 0.05)
buzz(c['FLY'], (Wf(122) + 2 - c['FLY']) / 30, 0.06); [buzz(c[k] + 8, 0.35, 0.025) for k in ('SNZ1', 'SNZ2')]; heart(c['SNZ1'], c['NOT'], 13, 0.13); inhale(c['SNZ2'] + 4, 0.9, 0.05); buzz(c['NOT'] + 14, 1.0, 0.04)
heart(c['MELT'], c['TURN'], 16, 0.12); fall(Wf(151) - 8, 0.3, 0.05); drip(Wf(151) + 1, 0.42); bones(c['TURN'] + 6, 1.0, 0.13); lowhit(c['TURN'] + 40, 0.4)
breath(c['FACE'], 1.6, 0.10); growl(c['FACE'] + 20, 1.2, 0.05); heart(c['FACE'], c['SIR2'], 11, 0.2); rattle(c['LEGS'], D('LEGS') / 30, 0.035)
# fake all clear
siren(Wf(171), (c['LOOK'] - Wf(171)) / 30, 0.085, True); cheer(m, Wf(174), 2.2, 0.16); thud(m, c['FOOT'] + round(.7 * D('FOOT')), 0.25); inhale(Wf(187) - 22, 0.7, 0.10); achoo(Wf(187) + 1, 0.4); boing(m, Wf(187) + 8, 0.08)
drone(c['LOOK'], (c['CRACK'] - c['LOOK']) / 30, 0.06, 44); lowhit(Wf(194), 0.45); ticks(c['LOOK'], c['NOTS'], 0.09); riser(c['NOTS'], (Wf(204) - c['NOTS']) / 30, 0.07); lowhit(Wf(204), 0.5); siren(c['REV'], (c['STONE1'] - c['REV']) / 30, 0.075, True)
stone(Wf(212) + 2, 0.45, 0.18); stone(Wf(214), 0.45, 0.18); stone(Wf(216), 0.45, 0.18); stone(c['SM'] + 3, 0.5, 0.22); stone(c['SB'], 0.4, 0.22); lowhit(Wf(223), 0.35); heart(c['EX'], c['VOICE'], 12, 0.18)
bones(c['LEAN'], 1.3, 0.09); breath(c['VOICE'], 1.0, 0.09); breath(Wf(243) + 14, 1.4, 0.09); heart(c['MOM'] + 40, c['JUMP'], 9, 0.24); [bong(Wf(q), 0.17) for q in CL[7:]]
whoosh(Wf(249) - 2, 0.6, 0.32); thud(m, Wf(253) + 4, 0.35); riser(c['SAW'], (c['SELF'] - c['SAW']) / 30, 0.13); lowhit(Wf(258), 0.4); growl(c['INM'], 1.2, 0.09); roar(Wf(267), 1.2, 0.2)
snapS(Wf(268) - 1, 0.7); lowhit(Wf(268) - 1, 0.7); stone(Wf(269), 1.0, 0.3); giant(Wf(271), 0.6); [stone(c['WAKE'] + 4 + i * 4, 0.35, 0.09) for i in range(5)]; sparkle(c['WAKE'] + 12, 0.035); cheer(m, Wf(277), 1.3, 0.09)
whoosh(c['PED'] - 4, 0.4, 0.13); birds(c['PED'], (c['AGAIN'] - c['PED']) / 30, 0.03); cheer(m, c['PED'], 1.6, 0.07); sparkle(c['OVER'] + 4, 0.02)
# this morning
siren(c['AGAIN'], (c['LSQ'] - c['AGAIN']) / 30 + 0.4, 0.12); lowhit(Wf(301), 0.35); wind(c['LSQ'], (T - c['LSQ']) / 30, 0.06); heart(c['LSQ'], c['HON'], 15, 0.15); riser(c['LSQ'], (Wf(311) - c['LSQ']) / 30, 0.08); lowhit(Wf(311), 0.6)
drone(c['HON'], (T - c['HON']) / 30, 0.08, 46); breath(c['HON'], 1.2, 0.08); giant(Wf(314), 0.35); heart(c['MOVE'], END0, 10, 0.22); lowhit(Wf(317), 0.6); growl(Wf(317) + 6, 1.3, 0.09); snapS(END0 - 8, 0.25)
m.save(WD + '/sfx.wav'); print('ok', T, T / 30)
