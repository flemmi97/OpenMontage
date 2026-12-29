import sys, re, numpy as np
WD = sys.argv[1]; HERE = '/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/'; sys.path.insert(0, '/tmp/claude-0/s/440889570514/scratchpad/br')
from sfxlib import *
T = 1191; m = Mix(T, seed=77); lib = open(HERE + 'br_sfx.py').read(); fns = re.findall(r'^def .*?(?=^\S)', lib, re.S | re.M); PH = 1; exec('\n'.join(fns))
beep = lambda f, up=1, g=.14: (ding(m, f, g, 880), ding(m, f + 4, g, 1318 if up else 554))
def stat(f0, d, g=.12): x = tt(d); m.add(bp(noise(d), 700, 9000) * np.minimum(1, x / .01) * np.minimum(1, (d - x) / .04) * (.8 + .2 * np.sin(2 * np.pi * 50 * x)) * g, f0)
def bell(f0, g=.3):
    for k, q in ((0, 740), (11, 587)): ding(m, f0 + k, g, q); ding(m, f0 + k, g * .5, q * 2)
def rew(f0, d, g=.12): x = tt(d); q = 500 + 1700 * x / d + 250 * np.sin(2 * np.pi * 17 * x); m.add(np.sin(2 * np.pi * np.cumsum(q) / SR) * np.minimum(1, (d - x) / .03) * g, f0); stat(f0, d, g * .7)
sw = lambda f, g=.2: (relay(f, g * 1.4), stat(f, .2, g))
# hook, town
lowhit(0, .9); roar(0, 1.2, .35); thud(m, 0, .4); stat(0, .5, .08); hum(0, 1.5, .04); [squeak(f, .05) for f in (14, 27)]; whoosh(44, .5, .35); hum(46, 1.8, .04); wind(46, 1.8, .05); [beep(f, 1, .05) for f in (56, 78)]; tension(60, 1.3, .04)
# rules
[(sw(f, .2), beep(f + 2, 1, .12)) for f in (100, 132, 165)]; hum(100, 3.6, .035); lowhit(208, .6); drone(208, 2.2, .14); heart(212, 274, 14, .16); tension(236, 1.2, .06)
# look, three
whoosh(276, .3, .2); [rustle(f, .2, .1) for f in (278, 288)]; click(309, .4); sw(322, .2); beep(324, 0, .14); hum(322, 3.4, .04); drone(346, 2.7, .12); sw(346, .15); wind(346, 2.6, .06); creak(372, .5, .1); lowhit(384, .4); [squeak(f, .045) for f in (404, 411, 418)]; grunt(400, .14)
# two
sw(427, .2); beep(429, 0, .16); bell(449, .34); drone(427, 1.4, .1); creak(447, .4, .12); lowhit(456, .5); bell(470, .5); pop(m, 470, .3); whoosh(470, .4, .3); boing(m, 470, .16); [tick(f, .1, 1500) for f in (486, 489, 493, 497)]; thud(m, 482, .3); whoosh(486, .3, .2)
# one
sw(517, .22); beep(519, 0, .2); lowhit(519, .8); hum(517, 3.8, .04); drone(517, 3.7, .13); roar(524, 1.0, .16); heart(530, 628, 13, .2); whoosh(572, .35, .3); creak(590, .5, .1); grunt(604, .1); snapS(634, .4); rustle(634, .3, .2); tension(640, 1.1, .08); click(672, .6); lowhit(673, .7)
# zero
stat(675, .3, .22); hum(675, 3, .05); drone(690, 2.4, .2); heart(680, 744, 10, .24); whoosh(696, .5, .25, 80, 1500); grunt(706, .16); creak(719, .4, .2); squish(720, .25); lowhit(745, 1.1); roar(745, 1.0, .75); suck(746, .4); rumble(745, .9, .4)
# up
[click(f, .4) for f in range(767, 804, 5)]; roar(768, 1.1, .3); stat(765, 1.35, .08); heart(766, 804, 7, .2)
for f, n in ((806, .7), (828, .55), (846, .7)): sw(f, .25); beep(f + 2, 1, .2); rew(f + 1, n * .8, .1); whoosh(f + 1, n, .5, 200, 4500)
drag(808, .6, .3); crash(828, .5); roar(810, .7, .3); fall(848, .6, .09); pop(m, 865, .2)
# gone, click
cheer(m, 868, 1.0, .3); harp(m, 869, .09); pop(m, 869, .3); [thud(m, f, .3) for f in (882, 899)]; boing(m, 869, .12); boing(m, 884, .1)
hum(905, 4, .05); relay(923, .9); clonk(923, .6); stat(923, 2.4, .1); drone(930, 3.2, .1); creak(955, .7, .08); beep(994, 0, .24); lowhit(994, 1.0); stat(990, .7, .08); drone(994, 3.6, .16)
# inside, end
snapS(994, .5); stat(994, .25, .25); wind(1024, 2.6, .07); hum(1024, 2.6, .05); [thud(m, f, .15) for f in (1033, 1040)]; grunt(1052, .16); creak(1050, .6, .14); snapS(1060, .4); knock(1060, .4); snapS(1066, .4); knock(1066, .5); lowhit(1066, .8); heart(1070, 1102, 12, .2); creak(1082, .7, .16)
hum(1104, 2.9, .05); drone(1104, 2.8, .13); creak(1112, .6, .12); tension(1112, .9, .07); whoosh(1136, .4, .4, 80, 2500); crash(1144, .55); lowhit(1144, 1.2); roar(1145, 1.3, .45); [squeak(f, .05) for f in (1160, 1172)]; stat(1145, 1.4, .06)
m.save(WD + '/sfx.wav')
