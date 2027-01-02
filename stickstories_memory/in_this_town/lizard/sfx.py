# giant lizard: jungle air, heavy steps, snake, ovens, drums. writes sfx.wav and score.wav
import sys, re, numpy as np
WD = sys.argv[1]; HERE = '/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/'; sys.path.insert(0, '/tmp/claude-0/s/440889570514/scratchpad/br')
from sfxlib import *
T = 1851; m = Mix(T, seed=71); lib = open(HERE + 'br_sfx.py').read(); fns = re.findall(r'^def .*?(?=^\S)', lib, re.S | re.M); PH = 1; exec('\n'.join(fns))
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
def paw(f, g=.5): thud(m, f, g); x = tt(.25); m.add(lp(noise(.25), 700) * np.exp(-x * 22) * g * .8, f); rustle(f, .25, g * .07)
def run(a, b, st, g=.45):
    for i, f in enumerate(np.arange(a, b, st)): paw(f, g * (1 if i % 2 else .8))
def hiss(f, d=.7, g=.16): x = tt(d); m.add(bp(noise(d), 3800, 11000) * np.sin(np.pi * np.minimum(1, x / d)) ** .6 * (.8 + .2 * np.sin(2 * np.pi * 27 * x)) * g, f)
def fire(f, d, g=.14): x = tt(d); m.add((lp(noise(d), 500) * 1.2 + bp(noise(d), 900, 3500) * .35 * (np.random.RandomState(int(f)).rand(len(x)) > .6)) * np.minimum(1, x / .15) * np.minimum(1, (d - x) / .2) * g, f)
def water(f, d, g=.2): x = tt(d); m.add(bp(noise(d), 350, 5500) * np.minimum(1, x / .12) * np.minimum(1, (d - x) / .2) * g, f)
def cork(f, g=.6): x = tt(.2); m.add(np.sin(2 * np.pi * np.cumsum(260 + 900 * np.minimum(1, x / .06)) / SR) * np.exp(-x * 26) * g, f); thud(m, f, g * .7)
def boing(f, d=.5, q=190, g=.2): x = tt(d); m.add(np.sin(2 * np.pi * np.cumsum(q * (1 + .35 * np.sin(2 * np.pi * 9 * x) * np.exp(-x * 4))) / SR) * np.exp(-x * 5) * g, f)
def gulp(f, g=.5): x = tt(.28); m.add(np.sin(2 * np.pi * np.cumsum(230 - 420 * x) / SR) * np.exp(-((x - .1) / .07) ** 2) * g, f); thud(m, f + 3, g * .8)
def schoolbell(f, d, g=.07): x = tt(d); m.add(sum(np.sin(2 * np.pi * q * x) for q in (1180, 1770, 2490)) * np.exp(-((x * 3.2) % 1) * 4) * g, f)
m.add(bp(noise(T / 30), 300, 1500) * .012, 0); birds(0, 3, .04); run(0, 83, 8, .4); whoosh(38, 1.3, .25, 120, 1500)
whoosh(84, .7, .2, 70, 700); rustle(86, 1.1, .1); hiss(118, .8, .2); drone(84, 2., .1, 41); lowhit(128, .6)
whoosh(147, .5, .4, 70, 900); lowhit(159, 1.2); gulp(161, .5); [thud(m, f, .18) for f in range(172, 183, 4)]
run(184, 226, 7.5, .5); hiss(212, .5, .09); wind(228, 1.3, .2); [tick(f, .1, 2600) for f in np.arange(228, 268, 1.6)]; yawn(232, .8, 120, .12)
fire(266, 1.2, .24); [pin(268 + i * 3, 392 + 44 * i, .07) for i in range(8)]; run(284, 298, 7, .5); [step(f, .2) for f in range(299, 341, 4)]
fire(342, 1.6, .22); creak(350, .5, .06); [crunch(f, .1) for f in (347, 364, 381)]; [whoosh(f, .5, .2, 200, 2000) for f in (394, 404, 413, 423)]; [crunch(f, .28) for f in (402, 412, 421)]; boing(403, .3, 150, .1)
[m.add(bp(noise(.22), 1500, 6500) * np.sin(np.pi * tt(.22) / .22) * .14, f) for f in np.arange(430, 462, 5.7)]; [pin(f, 900 + 90 * (f % 5), .03) for f in range(432, 462, 4)]; [(claw(f, .3), boing(f, .2, 260, .06)) for f in range(464, 500, 12)]
m.add(bp(noise(.3), 700, 2600) * np.sin(np.pi * tt(.3) / .3) * .06, 511); birds(503, 2.2, .04); [tick(f, .05, 1900) for f in range(564, 608, 11)]; yawn(584, .8, 260, .1)
m.add(np.sin(2 * np.pi * np.cumsum(540 + 60 * np.sin(2 * np.pi * 1.7 * tt(1.45))) / SR) * (1 + .6 * np.sin(2 * np.pi * 210 * tt(1.45))) * np.minimum(1, tt(1.45) / .3) * .05, 611); whoosh(648, .25, .25); m.add(bp(noise(.06), 900, 5000) * np.exp(-tt(.06) * 60) * .5, 653); boing(655, .4, 420, .07); creak(664, .5, .06)
wind(682, 2.2, .08); drone(684, 2.2, .14, 39); whoosh(706, 1., .25, 60, 600); hiss(738, .6, .22); lowhit(736, .8)
[bell(f, .8, .05) for f in (752, 764)]; fire(752, 1., .34); rumble(756, .8, .4); whoosh(786, .5, .5, 100, 2200); lowhit(790, 1.1)
run(790, 822, 6, .7); yawn(812, .7, 90, .25); whoosh(824, .6, .3, 120, 1800); lowhit(844, .9); rustle(824, .6, .12); water(849, 1., .2); run(850, 878, 6, .5); [water(f, .2, .2) for f in range(850, 878, 6)]; [claw(f, .5) for f in range(880, 907, 5)]; whoosh(879, .8, .3)
run(908, 960, 6, .35); yawn(920, .8, 75, .5); m.add(bp(noise(.07), 500, 4000) * np.exp(-tt(.07) * 50) * 1.1, 934); lowhit(934, 1.3); hiss(944, .5, .18)
water(962, 1.9, .2); whoosh(961, .8, .3, 120, 1500); m.add(bp(noise(1.), 250, 6000) * np.exp(-tt(1.) * 3.5) * .7, 981); lowhit(982, 1.1)
[m.add(bp(noise(1.1), 2500, 9000) * np.exp(-tt(1.1) * 3) * .3, f) for f in (1019, 1027, 1034)]; water(1017, 1., .08); yawn(1038, .6, 200, .07)
[bigdrum(f, .8) for f in (1062, 1090, 1102)]; [pin(f, q, .14) for f, q in ((1062, 440), (1090, 330), (1102, 220))]; run(1060, 1090, 8, .4); run(1092, 1116, 12, .35); [tick(f, .07, 2600) for f in np.arange(1102, 1150, 2)]
[paw(f, .45) for f in (1122, 1138, 1157, 1180)]; yawn(1140, 1.3, 95, .14); hiss(1160, .7, .14); drone(1120, 4.5, .12, 40); drone(1186, 2.4, .2, 37); creak(1194, .9, .12); hiss(1190, 1.2, .2); rumble(1196, .9, .3); [pin(f, 1300 - 9 * (f % 30), .05) for f in (1232, 1249)]
[bigdrum(f, .3) for f in range(1224, 1256, 9)]; pin(1282, 1046, .12); pin(1286, 1318, .1); [tick(f, .07, 1500) for f in range(1292, 1330, 6)]; whoosh(1334, .4, .2); m.add(bp(noise(.08), 700, 4500) * np.exp(-tt(.08) * 45) * .8, 1346); [creak(f, .16, .07) for f in range(1349, 1366, 5)]
cork(1368, 1.); boing(1370, .6, 300, .2); [pin(1370 + i * 2, 800 + 180 * i, .07) for i in range(7)]; whoosh(1370, 1., .35, 200, 2200); [boing(f, .25, 330 + 40 * (i % 3), .09) for i, f in enumerate(range(1388, 1466, 7))]; schoolbell(1396, 2.3, .05); whoosh(1430, 1.2, .2, 200, 1400)
whoosh(1467, .5, .35, 100, 1200); m.add(bp(noise(.07), 400, 3500) * np.exp(-tt(.07) * 45) * 1., 1482); lowhit(1482, 1.); [crunch(f, .14) for f in (1486, 1490)]; gulp(1495, .8); schoolbell(1500, .5, .018); yawn(1505, .5, 105, .2)
[tick(f, .12, 2100) for f in (1524, 1527, 1530)]; fire(1536, 1., .34); whoosh(1536, .6, .35, 100, 1500); [pin(1538 + i * 2, 392 * 2 ** (i / 6), .08) for i in range(9)]; whoosh(1560, .5, .4); run(1562, 1594, 6, .7)
claps(1596, 1680, 5, .16, 7); birds(1596, 3, .05); [yawn(1598 + i * 9, .6, q, .05) for i, q in enumerate((330, 420, 290, 510, 380))]; [whoosh(f, .35, .1, 500, 3500) for f in (1631, 1640, 1652, 1664)]; [thud(m, f, .12) for f in (1660, 1668, 1676)]
[rumble(f, .8, g) for f, g in ((1698, .4), (1714, .7), (1730, .9))]; [lowhit(f, g) for f, g in ((1703, .6), (1718, .8), (1733, 1.))]; [rattle(f, .6, .08) for f in (1704, 1722, 1736)]
rustle(1749, .6, .2); whoosh(1750, .5, .5, 80, 1200); lowhit(1763, 1.3); yawn(1764, .7, 72, .5); run(1752, 1851, 7, .4); hiss(1786, .9, .18); [m.add(bp(noise(.12), 500, 2500) * np.sin(np.pi * tt(.12) / .12) * .14, f) for f in (1788, 1800)]; whoosh(1812, 1., .2, 200, 1500)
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
groove(0, 83, [F, Cc], 6, .13, .3, 42); pad(83, 146, [38, 50, 53, 56], .07, .1); bass(84, 26, .4, 1.6); tom(160, .6); pad(146, 184, [38, 49, 53], .06, .1)
groove(184, 227, [Dm], 5, .13, .4, 43); pad(227, 264, [57, 61, 64, 68], .06, .1); groove(264, 501, [F, Cc, Bb, Cc], 5, .13, .34, 40)
groove(501, 609, [F, Bb], 9, .1, 0, 54); groove(609, 681, [Dm, Gm], 6, .1, .16, 36); pad(681, 751, [38, 45, 50, 56], .09, .5); [tom(f, .3) for f in (700, 714, 726, 736, 743, 748)]
groove(751, 1017, [Dm, Bb, Gm, A], 3, .14, .52, 30); pad(961, 1017, [50, 57, 62, 65, 69], .06, .2)
pad(1017, 1057, [50, 53, 56], .08, .05); groove(1057, 1116, [Gm, A], 5, .13, .36, 30); groove(1116, 1186, [Dm], 10, .1, .25, 35); pad(1186, 1257, [37, 44, 49, 50], .1, .4); [tom(f, .3) for f in (1190, 1200, 1210, 1218)]
[pluck(1262 + i * 8, [62, 65, 69, 74, 69, 65, 69, 76][i], .1) for i in range(8)]; pad(1257, 1331, [50, 57, 62], .04, .3); [tom(f, .28) for f in range(1334, 1366, 4)]
[pluck(1368 + int(i * 2), 65 + i, .13) for i in range(12)]; groove(1392, 1467, [F, Bb, Cc], 4, .14, .3, 25); pad(1467, 1519, [41, 48, 53, 57], .05, .1); [pluck(f, n, .12) for f, n in ((1496, 60), (1503, 57), (1510, 53))]
groove(1519, 1681, [F, Cc, Dm, Bb], 4, .16, .46, 28); pad(1559, 1629, [53, 60, 65, 69, 72], .07, .05); pad(1681, 1749, [38, 49, 50, 56], .08, .3); [tom(f, .5) for f in (1703, 1718, 1733, 1741)]
groove(1749, 1812, [Dm, A], 3, .14, .5, 31); groove(1812, 1851, [Cc], 6, .13, .3, 39)
B = B[:N]; B[-500:] *= np.linspace(1, 0, 500)[:, None]; B *= .5 / np.abs(B).max(); sf.write(WD + '/score.wav', B, SR)
