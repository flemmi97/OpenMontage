# clockwork sounds + own music-box score. writes sfx.wav and score.wav
import sys, re, numpy as np
WD = sys.argv[1]; HERE = '/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/'; sys.path.insert(0, '/tmp/claude-0/s/440889570514/scratchpad/br')
from sfxlib import *
T = 2081; m = Mix(T, seed=77); lib = open(HERE + 'br_sfx.py').read(); fns = re.findall(r'^def .*?(?=^\S)', lib, re.S | re.M); PH = 1; exec('\n'.join(fns))
def step(f, g=.25): thud(m, f, g); m.add(bp(noise(.09), 900, 6000) * np.exp(-tt(.09) * 45) * g * .35, f)
def crick(f, g=.1, q=1500): x = tt(.05); m.add((np.sin(2 * np.pi * q * x) * np.exp(-x * 170) + bp(noise(.05), 1500, 7000) * np.exp(-x * 220) * .8) * g, f)
def ratchet(f0, f1, every=2.6, g=.1, up=0): [crick(f, g, 1100 + up * (f - f0) + 160 * (i % 2)) for i, f in enumerate(np.arange(f0, f1, every))]
def tock(f0, f1, every=15, g=.05): [crick(f, g * (1 if i % 2 else .7), 900 if i % 2 else 1250) for i, f in enumerate(np.arange(f0, f1, every))]
def inh(f, g=.07, d=.5): x = tt(d); m.add(bp(noise(d), 500, 3800) * np.sin(np.pi * np.minimum(1, x / d)) ** 1.5 * g, f)
murmur(0, 3.4, .035); tock(0, 178, 8, .06); whoosh(4, 1.6, .1, 150, 1600); [step(f, .06) for f in range(0, 95, 7)]; whoosh(62, .5, .12)
murmur(99, 2.6, .025); [step(f, .16) for f in range(100, 180, 16)]; [ding(m, f, .05, 700) for f in (118, 140)]; lowhit(178, .7); crick(178, .3, 600); [ding(m, 178, .08, 330)]
wind(180, 2, .03); [step(f, .14) for f in (236, 243)]; ratchet(254, 283, 2.4, .13, 12); [step(f, .15) for f in (272, 280)]
murmur(283, 2.9, .015); tock(283, 370, 15, .04)
wind(370, 3.4, .035)
for a, b in ((372, 395), (406, 429), (440, 463)): ratchet(a, b, 2.4, .12, 14); ding(m, b, .05, 1175)
[step(f, .13) for f in (398, 403, 432, 437, 466, 471)]
tock(476, 549, 15, .06); [ding(m, f, .035, 1568) for f in (506, 524, 539)]
for f, g in ((549, .6), (576, .8), (599, 1.)): crick(f, .25, 700); lowhit(f, g)
tock(600, 616, 5, .08); ratchet(618, 676, 4.2, .13, 4); clonk(678, .6); [crick(f, .12 * np.exp(-(f - 678) / 24), 1900) for f in np.arange(679, 704, 1.5)]
tock(706, 799, 15, .045); inh(748, .05, .4)
wind(799, 1.7, .04); creak(803, 1.0, .1); [step(f, .16) for f in (816, 827, 838, 848)]; click(808, .15)
hum(851, 14, .012); wind(851, 6, .02); inh(858, .06); [whoosh(f, .22, .08) for f in (925, 948, 976, 1008)]; lowhit(1041, .6); [step(f, .1) for f in (870, 1016)]
rustle(1109, .4, .06); whoosh(1159, .7, .1, 200, 2200); [m.add(bp(noise(5.9), 900, 5000) * .006, 1161)]; [crick(f, .02, 2500) for f in m.rng.uniform(1161, 1338, 26)]
rustle(1340, .5, .12); click(1427, .2); hum(1427, 3.2, .02); whoosh(1430, 1.4, .1, 120, 1400); inh(1500, .07, .4); lowhit(1427, .5)
[step(f, .32) for f in range(1527, 1563, 6)]; [inh(f, .08, .28) for f in (1530, 1543, 1555)]; [crick(f, .05, 1000) for f in range(1527, 1563, 4)]
step(1566, .3); step(1573, .22); inh(1578, .08, .4)
[crick(f, .11, 800) for f in (1566, 1584, 1604, 1628, 1656, 1688, 1724)]; crick(1738, .3, 520); lowhit(1739, .8)
for i in range(1, 25): crick(1764 + 26 * i / 24, .1 * (1 - .5 * i / 24), 1100 - 20 * i)
lowhit(1792, .9); wind(1790, 1.4, .025)
clonk(1846, .25); ding(m, 1847, .06, 880); [step(f, .1) for f in (1856, 1864)]
murmur(1890, 3, .016); ratchet(1886, 1914, 2.4, .12, 14); ding(m, 1915, .05, 1175); [step(f, .13) for f in (1919, 1925)]; ratchet(1932, 1960, 2.4, .12, 14); ding(m, 1961, .05, 1319); [step(f, .12) for f in (1964, 1970)]
ratchet(1990, 2006, 3, .15, 6); ratchet(2010, 2026, 3, .15, 10); crick(2027, .3, 900); ding(m, 2028, .09, 1175); tock(2038, 2078, 8, .06); inh(2046, .07, .5); rustle(2050, .4, .05)
m.save(WD + '/sfx.wav')
import soundfile as sf
N = int(T / 30 * SR); B = np.zeros((N + SR * 5, 2)); hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def put(x, f, pan=0.): a = int(f / 30 * SR); e = min(len(B), a + len(x)); B[a:e, 0] += x[:e - a] * (1 - pan); B[a:e, 1] += x[:e - a] * (1 + pan)
def pad(f0, f1, notes, g=.035, at=.8, bright=.75):
    d = (f1 - f0) / 30 + .8; x = np.arange(int(d * SR)) / SR; env = np.minimum(1, x / at) * np.minimum(1, (d - x) / .8)
    for k, n in enumerate(notes):
        for s in (-1, 1): y = sum(np.sin(2 * np.pi * hz(n) * h * (1 + s * .0014 * h) * x + k + s) * bright ** h / h ** 1.6 for h in (1, 2, 3, 4)); put(y * env * g, f0, s * .45)
def box(f, n, g=.14, d=2.2):   # music box tine
    x = np.arange(int(d * SR)) / SR; h = hz(n); y = np.sin(2 * np.pi * h * x) * np.exp(-x * 2.6) + .35 * np.sin(2 * np.pi * h * 2.01 * x) * np.exp(-x * 5) + .22 * np.sin(2 * np.pi * h * 5.4 * x) * np.exp(-x * 16); y *= np.minimum(1, x / .002); p = .3 * np.sin(n); put(y * g, f, p); put(y * g * .2, f + 6, -p)
def bass(f, n, g=.14): x = np.arange(int(1.2 * SR)) / SR; put((np.sin(2 * np.pi * hz(n) * x) + .3 * np.sin(4 * np.pi * hz(n) * x)) * np.exp(-x * 3) * np.minimum(1, x / .008) * g, f)
# theme in D minor / F major, 3/4 feel
TH = [74, 77, 81, 79, 77, 76, 74, 72, 77, 76, 74, 69, 70, 74, 77, 76, 72, 69, 74, 81, 79, 77, 76, 74]
def theme(f0, f1, step=10, tr=0, g=.13, i0=0, slow=0.):
    f, i, s = f0, i0, step
    while f < f1: box(f, TH[i % 24] + tr, g); (box(f, TH[i % 24] + tr - 12, g * .5) if i % 3 == 0 else None); f += s; s *= 1 + slow; i += 1
def ch(f0, L, seq, g=.035): [(pad(f0 + i * L, f0 + (i + 1) * L, c, g), bass(f0 + i * L, c[0] - 12)) for i, c in enumerate(seq)]
Dm, Bb, F, C, Gm, A = [50, 57, 62, 65], [46, 53, 62, 65], [53, 57, 60, 69], [48, 55, 60, 64], [43, 50, 58, 62], [45, 52, 57, 61]
theme(0, 176, 10); ch(0, 60, [Dm, F, Bb]); pad(180, 234, [50, 51], .03)
theme(256, 366, 10, 0, .11, 3); ch(256, 57, [Gm, Dm])
theme(372, 545, 10, 0, .12); ch(372, 58, [F, C, Dm]); pad(549, 614, [45, 51, 57, 60], .045, .1); [bass(f, 33, .3) for f in (549, 576, 599)]
theme(616, 676, 15, 0, .09, 12, .12); pad(616, 704, Gm, .035); pad(706, 799, A, .03); [box(f, n, .07) for f, n in ((712, 81), (735, 79), (758, 76), (780, 73))]
pad(799, 925, [38, 50, 57, 64], .045, 1.5); pad(925, 1041, [43, 50, 58, 65], .045, .6); [bass(f, 31, .25) for f in (927, 950, 978, 1010)]; [box(f, n, .1) for f, n in ((927, 74), (950, 77), (978, 81), (1010, 86))]; pad(1041, 1161, [41, 53, 60, 64], .045, .5); box(1052, 77, .12); box(1090, 76, .1)
theme(1163, 1338, 17, -12, .13); ch(1161, 60, [F, C, Bb], .045)
pad(1340, 1427, [48, 55, 64, 67], .05, .8); [box(f, n, .12) for f, n in ((1350, 72), (1378, 76), (1392, 79), (1408, 84))]
theme(1430, 1524, 10, 0, .12); ch(1430, 48, [F, C], .055)
[bass(f, 38 if i % 4 else 33, .26) for i, f in enumerate(range(1526, 1563, 6))]; pad(1526, 1566, [50, 53, 57, 62], .045, .2)
theme(1570, 1738, 13, 0, .11, 0, .07); ch(1570, 56, [Bb, F, Gm], .04)
x = int(1738 / 30 * SR); fd = int(.25 * SR); B[x:x + fd] *= np.linspace(1, 0, fd)[:, None]; B[x + fd:] = 0   # zero: the music stops with her
[box(f, n, .1) for f, n in ((1834, 74), (1850, 77), (1866, 81))]; pad(1840, 1886, Bb, .035)
theme(1886, 1974, 10, 0, .13); ch(1886, 44, [F, C], .05); pad(1974, 2027, [46, 53, 58, 65], .03, .4)
[box(f, n, .15) for f, n in ((2028, 74), (2036, 77), (2044, 81), (2054, 86))]; pad(2028, 2100, [53, 60, 65, 69], .05, .3)
B = B[:N]; B[-900:] *= np.linspace(1, 0, 900)[:, None]; B *= .5 / np.abs(B).max(); sf.write(WD + '/score.wav', B, SR)
