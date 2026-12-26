import sys, re, numpy as np
WD = sys.argv[1]; HERE = '/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/'; sys.path.insert(0, '/tmp/claude-0/s/440889570514/scratchpad/br')
from sfxlib import *
T = 1150; m = Mix(T, seed=51); lib = open(HERE + 'br_sfx.py').read(); fns = re.findall(r'^def .*?(?=^\S)', lib, re.S | re.M); PH = 1; exec('\n'.join(fns))
# opening: stampede + the night
herd(0, 100, .15); rumble(0, 5.2, .22); drone(0, 5, .07); wind(0, 4.9, .07); murmur(0, 3.2, .06); whoosh(94, .5, .3)
herd(100, 147, .26); creak(104, .8, .06); creak(126, .7, .06); whoosh(98, .6, .3, 200, 3000)
# kitchen (muffled), school
whoosh(145, .4, .2); steps(148, 197, 11, .16); rattle(148, 1.5, .1); creak(160, .6, .05); [ding(m, f, .04, 2100) for f in (152, 163, 174, 185)]
whoosh(195, .4, .25); herd(197, 249, .2); cheer(m, 199, 1.5, .16); ding(m, 200, .12, 1046); ding(m, 206, .1, 1318); [squeak(f, .035) for f in (205, 217, 229)]
# toast
herd(249, 290, .16); wind(249, 3, .07); boing(m, 272, .2); whoosh(274, 1.1, .25, 400, 5000); fall(280, 1.5, .05); suck(334, .6); lowhit(334, .7); grunt(338, .1)
hum(342, 2.9, .008); steps(344, 430, 11, .07); creak(356, .6, .03); creak(400, .6, .03)
# leg
whoosh(428, .4, .22); herd(430, 466, .24); creak(440, .7, .14); creak(454, .5, .2); snapS(465, 1.0); crash(466, .5); rattle(468, .8, .1); thud(m, 474, .7); lowhit(474, .6); creak(478, .7, .12)
herd(485, 560, .22); [whoosh(f, .7, .2, 150, 2500, p) for f, p in ((497, -.6), (508, .6), (519, -.6), (531, .6))]; wind(520, 3, .1); [squeak(f, .04) for f in (546, 555, 563)]; squish(568, .2); thud(m, 569, .3)
rumble(541, 2.2, .35); drone(541, 2.1, .12); tension(550, 1.6, .06); suck(598, .9); lowhit(600, .9)
# silence, bark
bark(634, 1.0); bark(638, .8); bark(649, 1.15); bark(653, .95); rustle(676, .4, .03)
# stars
whoosh(712, 1.0, .35, 200, 6000); sparkle(716, .09); harp(m, 718, .09); sparkle(734, .06); cheer(m, 720, 1.6, .1); [bark(f, .2) for f in (728, 734, 741)]; steps(720, 748, 4, .05)
murmur(757, 5.6, .05); rustle(757, 2.2, .07); [snapS(f, .06) for f in (762, 779, 795, 812)]; whoosh(757, .4, .1); splat(778, .1); splat(812, .1)
cheer(m, 830, 1.4, .12); bark(846, .16); bark(850, .14); creak(873, .8, .07); snore(884, 1.6, .16, 40); sparkle(900, .05); harp(m, 905, .05); murmur(872, 1.9, .05)
whoosh(930, .4, .18); rattle(940, .3, .08); click(941, .3); ding(m, 942, .16, 1760); cheer(m, 958, 1.9, .1); steps(957, 1018, 6, .13); bark(970, .2); bark(990, .2); whoosh(955, .5, .22)
steps(1018, 1067, 5, .12); drone(1018, 1.8, .06); whoosh(1016, .4, .2)
# scream + loop
whoosh(1065, .7, .4, 200, 5000); herd(1067, 1150, .2); rumble(1067, 2.76, .25); drone(1067, 2.7, .08); [squeak(f, .05) for f in (1070, 1076, 1083, 1092)]; siren(1072, 1.4, .02); wind(1090, 2, .08); murmur(1067, 2.7, .12); lowhit(1111, .5)
m.save(WD + '/sfx.wav')
