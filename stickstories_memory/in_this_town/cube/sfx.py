# cube planet: space, edge, board game score. writes sfx.wav and score.wav
import sys, re, numpy as np
WD = sys.argv[1]; HERE = '/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/'; sys.path.insert(0, '/tmp/claude-0/s/440889570514/scratchpad/br')
from sfxlib import *
T = 1639; m = Mix(T, seed=61); lib = open(HERE + 'br_sfx.py').read(); fns = re.findall(r'^def .*?(?=^\S)', lib, re.S | re.M); PH = 1; exec('\n'.join(fns))
def step(f, g=.2): thud(m, f, g); m.add(bp(noise(.09), 900, 6000) * np.exp(-tt(.09) * 45) * g * .4, f)
def crunch(f, g=.16): x = tt(.16); m.add(bp(noise(.16), 1800, 8000) * np.exp(-x * 26) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 70 * x))) * g, f); thud(m, f, g * .5)
def clack(f, g=.4): # a dice on wood
    x = tt(.16); m.add((np.sin(2 * np.pi * 820 * x) * np.exp(-x * 60) + .7 * np.sin(2 * np.pi * 1530 * x) * np.exp(-x * 85) + lp(noise(.16), 1800) * np.exp(-x * 50)) * g, f); thud(m, f, g * .6)
def hit(f, g=.5): lowhit(f, g); whoosh(max(0, f - 5), .3, g * .3, 200, 2600)
def pin(f, q, g=.12): x = tt(.7); m.add((np.sin(2 * np.pi * q * x) + .4 * np.sin(2 * np.pi * 2.01 * q * x)) * np.exp(-x * 7) * np.minimum(1, x / .003) * g, f)
drone(0, 3.2, .05); whoosh(0, 1.6, .12, 120, 1400)
wind(79, 4.2, .05); birds(79, 1.5, .02); [step(f, .17) for f in range(82, 193, 9)]; whoosh(108, 2.2, .1, 120, 900); birds(150, 1.6, .03)
for f in (195, 239, 280, 305, 331): whoosh(f - 5, .45, .3, 250, 3200)
[thud(m, f, .05) for f in range(200, 236, 9)]; birds(241, 1.5, .05); wind(281, 1., .1); wind(305, 1.1, .06); rustle(306, .8, .04); waves(328, 1.6, .16)
[tick(int(363 + 42 * (1 - (1 - i / 16) ** .5)), .08, 1500) for i in range(17)]; creak(366, .8, .03); whoosh(430, .45, .16, 300, 2200); wood_f = 444; clack(444, .16); lowhit(446, .5)
wind(460, 1.5, .05); drone(460, 1.5, .06, 48); [step(f, .17) for f in range(503, 546, 9)]; rustle(514, .7, .06)
wind(546, 7.2, .035); [crunch(f, .15) for f in range(550, 672, 12)]; whoosh(640, 2.6, .14, 60, 500); drone(676, 2.8, .1, 41); lowhit(692, .7)
rustle(762, .4, .07); whoosh(780, .5, .2, 250, 2600)
[pin(f, q) for f, q in zip((812, 817, 822, 828), (523, 587, 659, 784))]; whoosh(850, .35, .24); [pin(862 + i * 5, q) for i, q in enumerate((523, 587, 659, 784, 880))]; whoosh(898, .35, .24); [pin(908 + i * 9, q) for i, q in enumerate((523, 587))]; whoosh(938, .35, .24); [pin(949 + i * 8, q) for i, q in enumerate((523, 587, 659))]
hit(986, .9)
for i, f in enumerate((1006, 1027, 1052, 1073, 1099)): hit(f, .55 + .07 * i); [pin(f + 1 + j * 2, 392 * 2 ** (i / 6), .08) for j in range(i + 1)]
[crunch(f, .22) for f in range(1125, 1162, 6)]; whoosh(1158, .5, .25); waves(1160, 2., .12); [pin(1172 + i * 7, q, .1) for i, q in enumerate((523, 587, 659, 784, 880, 988))]; hit(1208, .8)
whoosh(1236, 1.6, .16, 100, 900); hit(1316, 1.1); clack(1316, .5); clack(1320, .25)
murmur_ok = [thud(m, f, .04) for f in (1350, 1362)]; rumble(1366, 2.6, .5); lowhit(1396, .9); drone(1370, 2.2, .12, 44); wind(1380, 1., .08)
whoosh(1404, .9, .7, 60, 900); hit(1428, 1.1); thud(m, 1431, .6); creak(1430, .7, .08); whoosh(1440, .9, .3, 100, 1200); rumble(1424, 1.7, .6); lowhit(1429, 1.4); [creak(q, .5, .07) for q in (1436, 1450)]
wind(1464, 1.7, .24); rumble(1464, 1.7, .35); [rattle(f, .4, .07) for f in (1470, 1484, 1498)]; [clack(f, .1) for f in (1474, 1489, 1503)]; creak(1466, 1.2, .07)
whoosh(1513, 1.2, .5, 120, 1800); [whoosh(f, .22, .25, 200, 1200) for f in (1522, 1531, 1540)]
wind(1549, 1.3, .13); creak(1552, .6, .04)
whoosh(1580, 1.9, .35, 100, 1400); [whoosh(f, .22, g, 200, 1200) for f, g in ((1589, .22), (1598, .18), (1609, .13), (1622, .08))]; drone(1600, 1.3, .05)
m.save(WD + '/sfx.wav')
import soundfile as sf
N = int(T / 30 * SR); B = np.zeros((N + SR * 5, 2)); hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def put(x, f, pan=0.): a = int(f / 30 * SR); e = min(len(B), a + len(x)); B[a:e, 0] += x[:e - a] * (1 - pan); B[a:e, 1] += x[:e - a] * (1 + pan)
def pad(f0, f1, notes, g=.035, at=.5, bright=.75):
    d = (f1 - f0) / 30 + .6; x = np.arange(int(d * SR)) / SR; env = np.minimum(1, x / at) * np.minimum(1, (d - x) / .6)
    for k, n in enumerate(notes):
        for s in (-1, 1): put(sum(np.sin(2 * np.pi * hz(n) * h * (1 + s * .0014 * h) * x + k + s) * bright ** h / h ** 1.6 for h in (1, 2, 3, 4)) * env * g, f0, s * .45)
def pluck(f, n, g=.12, d=.8): # marimba-like, wooden as a board game
    x = np.arange(int(d * SR)) / SR; h = hz(n); y = (np.sin(2 * np.pi * h * x) * np.exp(-x * 7) + .35 * np.sin(2 * np.pi * h * 3.93 * x) * np.exp(-x * 22) + .1 * np.sin(2 * np.pi * h * 9.2 * x) * np.exp(-x * 50)) * np.minimum(1, x / .002); p = .35 * np.sin(n * 1.7); put(y * g, f, p); put(y * g * .22, f + 5, -p)
def bass(f, n, g=.16, d=.9): x = np.arange(int(d * SR)) / SR; put((np.sin(2 * np.pi * hz(n) * x) + .35 * np.sin(4 * np.pi * hz(n) * x)) * np.exp(-x * 4) * np.minimum(1, x / .006) * g, f)
def tom(f, g=.3): x = np.arange(int(.5 * SR)) / SR; put(np.sin(2 * np.pi * (62 * x + 9 * (1 - np.exp(-x * 14)))) * np.exp(-x * 8) * g, f)
def groove(f0, f1, ch, st=6, g=.1, dr=0, L=48):
    f = f0; i = 0
    while f < f1:
        c = ch[int((f - f0) // L) % len(ch)]; pluck(f, c[[0, 2, 1, 3, 2, 3, 1, 2][i % 8]] + 12, g * (1.2 if i % 4 == 0 else .8))
        if i % 4 == 0: bass(f, c[0] - 12, .15)
        if dr and i % 4 in (0, 3): tom(f, dr)
        f += st; i += 1
    for q in range(int(np.ceil((f1 - f0) / L))): pad(f0 + q * L, min(f1, f0 + (q + 1) * L), ch[q % len(ch)], .032, .25)
Dm, Bb, F, Cc, Gm, A = [50, 57, 62, 65], [46, 58, 62, 65], [53, 57, 60, 65], [48, 55, 60, 64], [55, 58, 62, 67], [45, 57, 61, 64]
pad(0, 78, [38, 50, 57, 62, 64], .07, .12); bass(0, 26, .4, 1.6); [pluck(f, n, .15) for f, n in ((3, 74), (19, 77), (41, 81), (63, 86))]
groove(79, 195, [F, Cc], 6, .1, .1, 58); groove(195, 363, [Dm, Bb, F, Cc], 6, .13, .26, 42); groove(363, 430, [F, Cc], 6, .1, .14, 34)
pad(430, 498, [38, 50, 53, 56], .07, .2); bass(430, 26, .35, 1.6); bass(464, 26, .3, 1.6); groove(499, 545, [Gm, A], 6, .11, .2, 24)
pad(546, 760, [50, 57, 64, 69], .05, 1.6); [pluck(f, n, .08, 1.4) for f, n in ((556, 81), (586, 76), (616, 74), (646, 69), (676, 68), (716, 69), (740, 65))]; bass(692, 26, .5, 2.)
groove(760, 984, [Dm, Bb, Gm, A], 5, .1, .16, 50)
for i, f in enumerate((1006, 1027, 1052, 1073, 1099)): bass(f, 26 + i, .5, 1.2); tom(f, .5); pad(f, f + 20, [50 + i, 57 + i, 62 + i, 65 + i], .06, .03)
groove(1123, 1206, [Gm, A], 4, .11, .24, 40); bass(1208, 26, .5, 1.4); tom(1208, .5); pad(1208, 1290, [50, 57, 62, 65, 69], .05, .3)
pad(1290, 1316, [49, 57, 61, 64, 67], .06, .5); pad(1316, 1346, [46, 58, 62, 65, 70], .1, .02); bass(1316, 22, .7, 2.); tom(1316, .6)
pad(1346, 1404, [38, 45, 50, 51], .07, 1.2); [tom(f, .15 + .012 * i) for i, f in enumerate(range(1370, 1404, 7))]
groove(1404, 1549, [Dm, Bb, Gm, A], 4, .13, .34, 36); pad(1549, 1584, [57, 61, 64, 69], .05, .1); [pluck(f, n, .12) for f, n in ((1551, 81), (1559, 80), (1567, 81))]
[pluck(1584 + int(i * 2.2 + i * i * .13), 62 + [0, 3, 7, 12, 15, 19][i % 6], .12) for i in range(15)]; pad(1590, 1650, [38, 50, 57, 62, 64], .07, 1.0)
B = B[:N]; B[-500:] *= np.linspace(1, 0, 500)[:, None]; B *= .5 / np.abs(B).max(); sf.write(WD + '/score.wav', B, SR)
