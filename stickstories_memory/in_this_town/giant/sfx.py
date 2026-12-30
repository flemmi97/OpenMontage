# breathing giant, bell, lullaby score. writes sfx.wav and score.wav
import sys, re, numpy as np
WD = sys.argv[1]; HERE = '/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/'; sys.path.insert(0, '/tmp/claude-0/s/440889570514/scratchpad/br')
from sfxlib import *
T = 1999; m = Mix(T, seed=88); lib = open(HERE + 'br_sfx.py').read(); fns = re.findall(r'^def .*?(?=^\S)', lib, re.S | re.M); PH = 1; exec('\n'.join(fns))
def step(f, g=.25): thud(m, f, g); m.add(bp(noise(.09), 900, 6000) * np.exp(-tt(.09) * 45) * g * .35, f)

def giantB(f, d=2., g=.16, out=0): # huge soft breath: in rises, out falls
    x = tt(d); e = np.sin(np.pi * np.clip(x / d, 0, 1) ** (.65 if out else 1.3)) ** 1.4; m.add((lp(noise(d), 260) * 1.6 + bp(noise(d), 260, 1100) * .55 + np.sin(2 * np.pi * (38 + (-6 if out else 6) * x / d) * x) * .5) * e * g, f)
def bigbell(f, g=.16, q=196): # deep town bell
    x = tt(3.2); m.add(sum(a * np.sin(2 * np.pi * q * r * x) * np.exp(-x * k) for r, a, k in ((.5, .6, .9), (1, 1, 1.2), (1.19, .5, 1.7), (1.5, .4, 2), (2.02, .5, 2.6), (2.74, .25, 4), (4.1, .12, 7))) * np.minimum(1, x / .003) * g, f); m.add(bp(noise(.05), 1500, 6000) * np.exp(-tt(.05) * 90) * g * .4, f)
def cry(f, d=.8, g=.05, q0=430): # soft far baby cry
    x = tt(d); q = q0 + 90 * np.sin(np.pi * x / d) + 9 * np.sin(2 * np.pi * 6.5 * x); s = ss.sawtooth(2 * np.pi * np.cumsum(q) / SR); y = bp(s, 800, 1500) + .7 * bp(s, 2500, 3600) + .4 * lp(s, 700); m.add(y * np.sin(np.pi * np.minimum(1, x / d)) ** .6 * g, f)
wind(0, 2.8, .03); birds(0, 9, .02); giantB(2, 2.2, .2); whoosh(0, 1.2, .08, 150, 1600)
murmur(78, 2.1, .02); giantB(138, 1.95, .26); giantB(200, 2., .24, 1)
for f in (272, 292, 314, 335): bigbell(f, .12)
wind(344, 3, .025); giantB(352, 2.4, .1); lowhit(412, .3)
for i in range(12): thud(m, 443 + i * 5, .2); wood(445 + i * 5, .07)
murmur(436, 5, .02); [cry(f, .35, .012, 560) for f in (516, 531)]
bigbell(552, .16); bigbell(570, .16); bigbell(588, .18); lowhit(600, .8)
murmur(630, 2.4, .014)
for i in range(6): thud(m, 703 + i * 5, .26); wood(705 + i * 5, .1)
bigbell(738, .17, 174); lowhit(740, .8); wind(737, 1, .03)
wind(763, 2.5, .015); creak(766, .9, .03)
wind(835, 6, .03); [step(f, .13) for f in range(838, 921, 13)]; [rustle(f, .3, .08) for f in range(923, 950, 9)]; [step(f, .16) for f in range(952, 1010, 13)]; creak(900, .5, .03)
lowhit(1016, .9); hum(1013, 3.6, .01); whoosh(1066, .7, .07, 120, 700); lowhit(1072, .6); squish(1107, .035)
giantB(1129, 1.75, .42); rumble(1132, 1.4, .07); wind(1130, 1.5, .05)
[creak(f, .5, .05) for f in (1174, 1190)]; cry(1204, .75, .07); cry(1226, .25, .035)
whoosh(1230, .25, .22, 200, 1800); lowhit(1232, .8)      # and then nothing: no breath, no wind
cry(1286, .7, .013); cry(1308, .5, .007); [bell for bell in ()]
[step(f, .035) for f in range(1420, 1466, 9)]
rumble(1470, 1.3, .035); [creak(f, .6, .025) for f in (1564, 1592)]
birds(1628, 7, .03); wind(1628, 2, .03); [wood(f, .08) for f in range(1634, 1688, 6)]; [thud(m, f, .14) for f in range(1637, 1690, 9)]
rumble(1692, 2.3, .035); [creak(f, .4, .045) for f in range(1696, 1760, 17)]; [step(f, .12) for f in range(1695, 1762, 8)]; murmur(1692, 2.3, .02)
rumble(1768, 2., .13); [lowhit(f, .5) for f in (1774, 1794)]; whoosh(1772, 1.8, .12, 100, 900); lowhit(1826, .9); cheer(m, 1814, 1.5, .06)
wind(1834, 5, .018); giantB(1889, 1.55, .3); giantB(1936, 1.9, .34, 1)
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

# lullaby in G, 3/4; the pads swell and sink like a breath
TH = [67, 71, 74, 72, 71, 69, 71, 67, 64, 66, 67, 69, 71, 74, 79, 78, 76, 74, 72, 71, 69, 67, 66, 67]
def theme(f0, f1, step=12, tr=0, g=.12, i0=0):
    f, i = f0, i0
    while f < f1: box(f, TH[i % 24] + tr, g); (box(f, TH[i % 24] + tr - 12, g * .5) if i % 3 == 0 else None); f += step; i += 1
def ch(f0, L, seq, g=.045): [(pad(f0 + i * L, f0 + (i + 1) * L, c, g, .7), bass(f0 + i * L, c[0] - 12)) for i, c in enumerate(seq)]
G, Em, C, D, Am = [43, 50, 59, 62], [40, 52, 59, 67], [48, 55, 60, 64], [50, 57, 62, 66], [45, 52, 60, 64]
pad(0, 76, [43, 50, 55, 59, 62], .07, .25); theme(0, 260, 12, 0, .14); ch(78, 60, [Em, C, G])
theme(264, 342, 13, 0, .1, 6); ch(262, 80, [Am]); pad(344, 434, [40, 47, 55, 58], .045, .5); bass(412, 28, .3)
theme(438, 590, 9, 0, .12); ch(436, 53, [G, C, D]); pad(598, 630, [42, 48, 54, 57], .06, .08); bass(600, 30, .35)
theme(632, 698, 11, 0, .09, 4); ch(632, 50, [C, D]); pad(737, 834, [40, 47, 55, 58], .05, .3); bass(740, 28, .4); [box(f, n, .07) for f, n in ((768, 79), (790, 78), (812, 74))]
pad(836, 950, [40, 52, 55, 59], .05, 1.); [bass(f, 28, .2) for f in range(838, 1010, 24)]; [box(f, n, .09) for f, n in ((850, 76), (880, 79), (910, 83), (938, 81), (958, 78), (978, 76), (998, 74))]; pad(950, 1012, [42, 54, 57, 60], .055, .6)
pad(1014, 1128, [40, 47, 54, 58, 66], .06, .15); bass(1016, 28, .4); bass(1070, 28, .35)
pad(1130, 1226, [38, 50, 57, 60], .05, .8)
[box(f, n, .1) for f, n in ((1300, 79), (1318, 78), (1336, 74), (1352, 71))]; pad(1290, 1368, [48, 55, 64], .03, 1.)
theme(1370, 1560, 13, 0, .12); ch(1368, 48, [G, Em, C, D], .055); ch(1560, 68, [C], .055); [box(f, n, .13) for f, n in ((1563, 71), (1580, 74), (1595, 79), (1610, 78))]
theme(1630, 1764, 9, 0, .15); ch(1630, 45, [G, C, D], .06); pad(1766, 1834, [50, 57, 62, 66, 69], .07, 1.2); [bass(f, 38, .25) for f in range(1768, 1812, 9)]; pad(1808, 1846, [43, 55, 59, 62, 67], .08, .1); bass(1808, 31, .4)
theme(1838, 1888, 14, 0, .12, 12); ch(1838, 50, [C], .05); pad(1889, 1938, [48, 55, 64, 67, 71], .07, 1.1); pad(1938, 2060, [43, 55, 59, 62, 67], .07, .9); [box(f, n, .13) for f, n in ((1908, 79), (1926, 78), (1944, 74), (1964, 71), (1984, 67))]; bass(1938, 31, .3)
B = B[:N]; B[-900:] *= np.linspace(1, 0, 900)[:, None]; B *= .5 / np.abs(B).max(); sf.write(WD + '/score.wav', B, SR)
