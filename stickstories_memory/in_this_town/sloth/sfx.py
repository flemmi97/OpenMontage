# giant sloth: jungle air, claws on wood, drums. writes sfx.wav and score.wav
import sys, re, numpy as np
WD = sys.argv[1]; HERE = '/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/'; sys.path.insert(0, '/tmp/claude-0/s/440889570514/scratchpad/br')
from sfxlib import *
T = 1806; m = Mix(T, seed=62); lib = open(HERE + 'br_sfx.py').read(); fns = re.findall(r'^def .*?(?=^\S)', lib, re.S | re.M); PH = 1; exec('\n'.join(fns))
def step(f, g=.2): thud(m, f, g); m.add(bp(noise(.09), 900, 6000) * np.exp(-tt(.09) * 45) * g * .4, f)
def crunch(f, g=.16): x = tt(.16); m.add(bp(noise(.16), 1800, 8000) * np.exp(-x * 26) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 70 * x))) * g, f); thud(m, f, g * .5)
def clack(f, g=.4): # a dice on wood
    x = tt(.16); m.add((np.sin(2 * np.pi * 820 * x) * np.exp(-x * 60) + .7 * np.sin(2 * np.pi * 1530 * x) * np.exp(-x * 85) + lp(noise(.16), 1800) * np.exp(-x * 50)) * g, f); thud(m, f, g * .6)
def hit(f, g=.5): lowhit(f, g); whoosh(max(0, f - 5), .3, g * .3, 200, 2600)
def pin(f, q, g=.12): x = tt(.7); m.add((np.sin(2 * np.pi * q * x) + .4 * np.sin(2 * np.pi * 2.01 * q * x)) * np.exp(-x * 7) * np.minimum(1, x / .003) * g, f)
def claw(f, g=.5): # a huge claw lets go of / grips the wood
    x = tt(.3); m.add((np.sin(2 * np.pi * (210 - 90 * x) * x) * np.exp(-x * 22) + lp(noise(.3), 1400) * np.exp(-x * 30)) * g, f); thud(m, f, g); creak(f, .35, g * .16)
def bell(f, d=1., g=.1): # alarm clock
    x = tt(d); m.add((np.sin(2 * np.pi * 2350 * x) + .7 * np.sin(2 * np.pi * 3120 * x) + .4 * np.sin(2 * np.pi * 4710 * x)) * (.35 + .65 * np.exp(-((x * 24) % 1) * 5)) * np.minimum(1, (d - x) / .05) * g, f)
def bigdrum(f, g=.7): x = tt(.5); m.add((np.sin(2 * np.pi * (74 * x + 7 * (1 - np.exp(-x * 20)))) * np.exp(-x * 9) + .25 * lp(noise(.5), 900) * np.exp(-x * 40)) * g, f)
def yawn(f, d, q, g): # voice-like slide, no words
    x = tt(d); u = x / d; fr = q * (1 + .55 * np.sin(np.pi * u ** .7)) * (1 - .25 * u); ph = 2 * np.pi * np.cumsum(fr) / SR; y = sum(np.sin(ph * h) / h ** 1.25 * (1 + .8 * np.exp(-((h * q - 700) / 350) ** 2)) for h in range(1, 9)); m.add((y * .5 + bp(noise(d), 500, 2400) * .25) * np.sin(np.pi * u) ** .7 * g, f)
def claps(f0, f1, st, g, n=5):
    for i, f in enumerate(np.arange(f0, f1, st)):
        for k in range(n): m.add(bp(noise(.05), 900, 4200) * np.exp(-tt(.05) * 90) * g * (.5 + .5 * ((i * 7 + k * 3) % 5) / 5), f + .5 * k * ((i + k) % 3) / 2)
wind(0, 12, .035); birds(0, 3, .035); creak(4, 1.2, .05); whoosh(52, 1.5, .28, 120, 1600); wind(80, 1.4, .1); drone(80, 1.2, .08, 44)
[pin(119 + i * 2.4, 420 + 38 * i, .07) for i in range(12)]; creak(120, 1.4, .06); birds(118, 1.5, .03)
drone(163, 1.1, .1, 46); [claw(f, .5) for f in (200, 204, 208)]; whoosh(206, .5, .2)
murmur_ok = [thud(m, f, .06) for f in range(262, 302, 9)]; whoosh(222, .5, .15)
[bigdrum(f, .55) for f in range(303, 345, 5)]; [bigdrum(f, .3) for f in range(306, 345, 10)]
[tick(f, .1, 1500) for f in range(346, 352, 3)]; bell(351, 1.1, .09); bell(354, 1., .05)
whoosh(385, 1.2, .2, 300, 2600); waves(386, 1.3, .2); [pin(f, 200 + 20 * (f % 3), .06) for f in range(396, 422, 4)]
whoosh(420, .5, .18); clack(446, .15); lowhit(484, .45); clack(484, .25)
whoosh(513, .4, .14); whoosh(520, .7, .24, 90, 900); whoosh(535, .4, .12); whoosh(546, .7, .24, 90, 900)
whoosh(567, .5, .16); claw(582, .28); [whoosh(f, .5, .2, 80, 700) for f in (588, 603)]
[bigdrum(f, .3) for f in range(612, 669, 9)]; [thud(m, f, .3) for f in range(637, 669, 9)]; creak(640, .9, .07)
wind(670, 24, .03); drone(670, 2.2, .05, 50); [tick(q, .03, 4200) for q in range(672, 960, 11)]
yawn(699, .95, 620, .1); yawn(746, .7, 210, .1); [yawn(770 + i * 7, .8, q, .05) for i, q in enumerate((300, 190, 250, 340, 170))]
yawn(816, 1.1, 62, .5); rumble(816, 1., .35); wind(816, .9, .2)
for f0 in (846, 881, 1046): [claw(f0 + 4 * i, .75) for i in range(3)]; lowhit(f0 + 9, 1.); rumble(f0 + 6, .9, .4); whoosh(f0 + 8, .9, .35, 70, 900); rustle(f0 + 4, .8, .08)
rumble(909, 1.7, .9); creak(914, 1.3, .16); [thud(m, f, .4) for f in (916, 922, 929, 935, 942, 950)]; creak(912, 1.2, .12); creak(938, .8, .1); [clack(f, .14) for f in (917, 924, 930, 936, 941, 947, 953)]; [rattle(f, .4, .07) for f in (914, 928, 944)]
wind(958, 1.5, .16); drone(958, 1.3, .14, 41); whoosh(994, .5, .25); yawn(996, 1.5, 58, .85); rumble(996, 1.5, .75); m.add(bp(noise(1.2), 300, 1800) * np.sin(np.pi * tt(1.2) / 1.2) * .22, 1002); lowhit(1012, .9); [clack(f, .1) for f in (1024, 1028, 1031)]; whoosh(1036, .3, .2)
[bigdrum(f, .42) for f in range(1065, 1094, 5)]; [pin(f, 300 - (f % 7) * 10, .12) for f in (1107, 1131 - 24 + 24)]
[claw(f, .6) for f in (1122, 1126)]; lowhit(1130, 1.1); creak(1132, 1.3, .16); rumble(1134, 1.2, .25); creak(1156, .7, .14)
[step(f, .24) for f in range(1178, 1226, 6)]; whoosh(1226, 1.6, .2, 200, 1500); wind(1228, 1.5, .1); thud(m, 1292, .6); lowhit(1292, .6); [pin(1318 + i * 3.1, 700 + 130 * ((i * 5) % 4), .05) for i in range(12)]; yawn(1342, .6, 80, .16)
lowhit(1364, 1.2); whoosh(1360, .5, .45, 100, 2600); [pin(1364, q, .12) for q in (523, 784, 1046)]; yawn(1368, .9, 105, .22); birds(1380, 2.5, .03)
[thud(m, f, .25) for f in (1458, 1461, 1464)]; creak(1462, .7, .07)
for f0 in (1500, 1512, 1524, 1534): whoosh(f0 - 9, .4, .3, 90, 1200); [claw(f0 + 2 * i, .7) for i in range(3)]; lowhit(f0 + 3, .9)
[pin(1542 + i, q, .1) for i, q in enumerate((523, 659, 784, 1046))]; claps(1566, 1606, 5, .1); birds(1566, 2.5, .04); claps(1607, 1668, 7, .5, 9)
[claw(1653 + 2 * i, .45) for i in range(3)]; [(lowhit(f, 1.9), claps(f, f + 1, 1, 1.1, 10), rumble(f, .6, .8), whoosh(f - 6, .3, .3, 100, 900)) for f in (1669, 1682, 1695, 1708)]; [m.add((np.sign(np.sin(2 * np.pi * 155 * tt(.28))) * .5 + np.sin(2 * np.pi * 232 * tt(.28))) * np.minimum(1, (.28 - tt(.28)) / .04) * .09, f) for f in (484, 494)]; drone(1684, 1.2, .1, 43)
whoosh(1722, 1.5, .8, 100, 2600); wind(1724, 1.5, .4); yawn(1724, 1.1, 150, .16); whoosh(1762, .9, .4, 200, 1400); [claw(f, .8) for f in (1784, 1787, 1790, 1793)]; lowhit(1788, 1.1); creak(1792, .5, .08); rustle(1786, .6, .09)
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
Dm, Bb, F, Cc, Gm, A, Am = [50, 57, 62, 65], [46, 58, 62, 65], [53, 57, 60, 65], [48, 55, 60, 64], [55, 58, 62, 67], [45, 57, 61, 64], [45, 57, 60, 64]
groove(0, 163, [F, Cc, Dm, Bb], 6, .13, .3, 41); pad(0, 50, [53, 60, 65, 69], .05, .08); pad(163, 219, [38, 50, 53, 56], .07, .1); bass(163, 26, .4, 1.6); tom(200, .4)
groove(219, 423, [F, Cc, Gm, Cc], 5, .13, .34, 40); pad(423, 511, [50, 53, 57, 62], .05, .2); [pluck(f, n, .12) for f, n in ((440, 69), (452, 72), (463, 74), (484, 62), (493, 61))]; bass(484, 26, .5, 1.6)
groove(511, 611, [F, Bb, Cc, F], 6, .13, .2, 25); groove(611, 670, [Dm, Cc], 4, .15, .46, 30)
pad(670, 815, [53, 60, 64, 69], .045, .8); [pluck(f, n, .09, 1.4) for f, n in ((672, 77), (684, 76), (696, 72), (708, 69), (735, 72), (747, 71), (760, 67), (772, 70), (786, 65), (800, 64))]; pad(800, 843, [38, 45, 50, 56], .08, .6)
for f in (846, 881, 1046, 1126): bass(f, 26, .6, 1.5); tom(f, .6); pad(f, f + 30, [50, 53, 56, 62], .07, .03)
groove(848, 1129, [Dm, Bb, Gm, A], 4, .12, .4, 32); pad(994, 1043, [38, 50, 51, 57], .08, .1); pad(1129, 1177, [50, 56, 62], .05, .3); [tom(f, .22) for f in (1136, 1139, 1154, 1157, 1170, 1173)]
groove(1177, 1280, [Dm, Gm, Bb, A], 3, .13, .44, 26); pad(1280, 1317, [57, 61, 64, 69], .06, .2); [pluck(1318 + i * 4, [72, 76, 79, 76][i % 4], .09) for i in range(10)]
pad(1359, 1404, [53, 60, 65, 69, 72], .1, .02); bass(1364, 29, .6, 2.); tom(1364, .6); groove(1404, 1524, [Dm, Bb, Gm, A], 3, .13, .46, 30)
groove(1524, 1660, [F, Bb, Cc, F], 5, .16, .44, 34); pad(1524, 1565, [53, 60, 65, 69], .07, .03); pad(1660, 1722, [38, 49, 50, 56], .07, .3); [tom(f, .5) for f in (1669, 1682, 1695)]
[pluck(1722 + int(i * 2.1), 84 - i, .12) for i in range(19)]; groove(1765, 1806, [F], 6, .12, .25, 41)
B = B[:N]; B[-500:] *= np.linspace(1, 0, 500)[:, None]; B *= .5 / np.abs(B).max(); sf.write(WD + '/score.wav', B, SR)
