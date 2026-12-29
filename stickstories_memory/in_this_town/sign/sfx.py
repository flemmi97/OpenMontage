# sounds + own dark score (no cartoon sounds). writes sfx.wav and score.wav
import sys, re, numpy as np
WD = sys.argv[1]; HERE = '/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/'; sys.path.insert(0, '/tmp/claude-0/s/440889570514/scratchpad/br')
from sfxlib import *
T = 1320; m = Mix(T, seed=91); lib = open(HERE + 'br_sfx.py').read(); fns = re.findall(r'^def .*?(?=^\S)', lib, re.S | re.M); PH = 1; exec('\n'.join(fns))
def flip(f, g=1.): relay(f, .9 * g); clonk(f, .75 * g); lowhit(f, .8 * g); thud(m, f + 1, .5 * g); ding(m, f, .05 * g, 196)
def inh(f, g=.07, d=.55): x = tt(d); m.add(bp(noise(d), 500, 3800) * np.sin(np.pi * np.minimum(1, x / d)) ** 1.5 * g, f)
def step(f, g=.3): thud(m, f, g); m.add(bp(noise(.09), 900, 6000) * np.exp(-tt(.09) * 45) * g * .35, f)
def swish(f0, f1, g=.02):   # hundreds of sleeves moving at the same time
    for f in range(f0, f1, 15): d = .42; x = tt(d); m.add(bp(noise(d), 700, 5200) * np.sin(np.pi * x / d) ** 2 * g, f)
lowhit(0, .7); wind(0, 3.1, .05); hum(0, 3.1, .03); swish(0, 90, .03)
wind(92, 1.5, .03); [m.add(bp(noise(1.5), 250, 1500) * (.6 + .4 * np.sin(2 * np.pi * 3.1 * tt(1.5))) * .035, 92)]; lowhit(138, .9); [tick(f, .16, 1500 - 20 * (f - 138)) for f in range(139, 160)]; flip(160, .7)
wind(138, 4.6, .05); hum(138, 8, .03); swish(165, 277, .03); [step(f, .12) for f in (182, 192, 203, 213)]; [inh(f) for f in (186, 212)]; drone(215, 2.1, .14)
hum(277, 9.2, .03); wind(277, 9, .035); [inh(f, .09) for f in (296, 336)]; flip(361); drone(362, 1.6, .13); swish(384, 407, .04)
inh(412, .09); flip(466, 1.05); swish(470, 477, .03); [inh(f, .1) for f in (482, 500)]; flip(537, 1.15); drone(538, 1.2, .16)
for i, f in enumerate(f for f in range(572, 650) if f % (3 if f < 600 else 2 if f < 630 else 1) == 0): tick(f, .1 + .0012 * (f - 572), 900 + 8 * (f - 572)); (relay(f, .12) if i % 3 == 0 else None)
rumble(575, 2.5, .2); inh(560, .1); flip(650, 1.2); inh(655, .12, .3)
[step(f, .42) for f in range(664, 701, 5)]; [inh(f, .1, .28) for f in range(668, 701, 14)]; whoosh(660, .5, .25, 80, 1500)
swish(701, 824, .055); wind(701, 4.1, .06); [inh(f, .1, .35) for f in (706, 722, 738, 754)]; drone(701, 2.2, .1)
def lamp(f0, f1, g=.14): [m.add(bp(noise(.03), 1500, 9000) * np.exp(-tt(.03) * 70) * g, f) for f in range(f0, f1, 2)]; hum(f0, (f1 - f0) / 30, .09)
lamp(757, 768); lowhit(766, .9); lamp(781, 790); lowhit(788, 1.1); drone(770, 1.8, .2); tension(792, 1.0, .08); lowhit(822, .8)
crash(824, .3); thud(m, 824, .9); [step(f, .26) for f in (828, 833, 838)]; [inh(f, .11, .4) for f in (842, 856)]; hum(826, 14, .015); flip(870, .8)
[tick(f, .035, 1900) for f in range(885, 1264, 30)]; rustle(945, .4, .08); inh(966, .07, .35); inh(985, .07, .3); rustle(1032, .5, .14); rustle(1178, .4, .07); inh(1232, .08, .4)
flip(1266, 1.35); drone(1267, 1.75, .2); swish(1282, 1320, .05); wind(1270, 1.6, .05)
m.save(WD + '/sfx.wav')
# ---------------- score
import soundfile as sf
N = int(T / 30 * SR); B = np.zeros((N + SR * 4, 2)); hz = lambda n: 440 * 2 ** ((n - 69) / 12); rg = np.random.default_rng(5)
def put(x, f, pan=0.): a = int(f / 30 * SR); e = min(len(B), a + len(x)); B[a:e, 0] += x[:e - a] * (1 - pan) ; B[a:e, 1] += x[:e - a] * (1 + pan)
def pad(f0, f1, notes, g=.05, at=1.2, bright=1.):
    d = (f1 - f0) / 30 + .8; x = np.arange(int(d * SR)) / SR; env = np.minimum(1, x / at) * np.minimum(1, (d - x) / .8)
    for k, n in enumerate(notes):
        for s in (-1, 1): y = sum(np.sin(2 * np.pi * hz(n) * h * (1 + s * .0016 * h) * x + k + s) * bright ** h / h ** 1.6 for h in (1, 2, 3, 4)); put(y * env * g * (1 + .15 * np.sin(2 * np.pi * .23 * x + k)), f0, s * .45)
def pno(f, n, g=.2, d=2.6): x = np.arange(int(d * SR)) / SR; h = hz(n); y = sum(np.sin(2 * np.pi * h * q * (1 + .0004 * q * q) * x) * np.exp(-x * (1.3 + .75 * q)) / q ** 1.3 for q in range(1, 7)); y *= np.minimum(1, x / .004); put(y * g, f, .15); put(y * g * .22, f + 7, -.5); put(y * g * .12, f + 14, .5)
def puls(f, n, g=.2, d=.3): x = np.arange(int(d * SR)) / SR; put((np.sin(2 * np.pi * hz(n) * x) + .5 * np.sin(4 * np.pi * hz(n) * x) + .25 * np.sin(6 * np.pi * hz(n) * x)) * np.exp(-x * 9) * np.minimum(1, x / .006) * g, f)
def tom(f, g=.5): x = np.arange(int(.5 * SR)) / SR; put(np.sin(2 * np.pi * (48 * x + 5 * (1 - np.exp(-x * 22)))) * np.exp(-x * 8) * g, f)
pad(0, 92, [45, 52, 57, 60], .05, .1, .8); [pno(f, n, .16) for f, n in ((2, 76), (32, 75), (62, 76), (77, 72))]
pad(92, 138, [48, 55, 64, 67, 72], .05, .2, .9); [pno(f, n, .13) for f, n in ((94, 72), (105, 76), (116, 79), (127, 84))]
pad(138, 277, [45, 51, 57], .055, .3, .8); [puls(f, 33, .2) for f in range(165, 277, 15)]; [pno(f, n, .14) for f, n in ((180, 76), (210, 75), (240, 76), (258, 72))]
pad(277, 410, [41, 48, 53, 56], .05, .5, .8); pad(410, 553, [40, 47, 52, 56], .055, .5, .85); [puls(f, 29 if f < 410 else 28, .22) for f in range(277, 553, 15)]; [pno(f, n, .13) for f, n in ((290, 72), (330, 71), (420, 71), (450, 68), (490, 71), (505, 68))]
pad(553, 660, [45, 51, 57, 63], .06, .5, 1.); [puls(f, 33 + (i % 2) * 6, .2 + .1 * i / 14) for i, f in enumerate(range(557, 650, 7))]
[tom(f, .42) for f in range(660, 766, 10)]; [puls(f, 33 + [0, 0, 3, 0, 6, 0, 3, 1][i % 8], .24) for i, f in enumerate(range(660, 764, 5))]; pad(660, 768, [45, 52, 57, 63], .05, .2, 1.); pad(768, 822, [45, 46, 51, 58, 64], .07, .1, 1.1); [tom(f, .55) for f in (768, 778, 790, 796, 802, 808, 813, 818)]
pad(832, 941, [45, 52, 60], .03, .8, .7); [pno(f, n, .17) for f, n in ((836, 69), (872, 64), (890, 72), (915, 71))]
pad(941, 1033, [41, 48, 57, 60], .035, .8, .75); [pno(f, n, .19) for f, n in ((945, 69), (963, 72), (990, 76), (1008, 74), (1022, 72))]
pad(1033, 1103, [48, 55, 64, 67], .045, .6, .8); [pno(f, n, .19) for f, n in ((1035, 76), (1050, 79), (1065, 84), (1080, 83), (1092, 79))]
pad(1103, 1176, [43, 50, 59, 62], .035, .6, .75); [pno(f, n, .16) for f, n in ((1105, 74), (1135, 71), (1158, 67))]
[pno(f, n, .15) for f, n in ((1178, 76), (1205, 75), (1232, 76))]; x = int(1262 / 30 * SR); fd = int(.12 * SR); B[x:x + fd] *= np.linspace(1, 0, fd)[:, None]; B[x + fd:] = 0
pad(1267, 1330, [45, 46, 57], .06, .05, .9); pno(1284, 76, .16); pno(1305, 75, .16)
B = B[:N]; B[-600:] *= np.linspace(1, 0, 600)[:, None]; B *= .5 / np.abs(B).max(); sf.write(WD + '/score.wav', B, SR)
