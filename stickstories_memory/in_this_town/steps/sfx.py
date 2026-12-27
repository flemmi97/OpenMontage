import sys, re, numpy as np
WD = sys.argv[1]; HERE = '/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/'; sys.path.insert(0, '/tmp/claude-0/s/440889570514/scratchpad/br')
from sfxlib import *
T = 1526; m = Mix(T, seed=61); lib = open(HERE + 'br_sfx.py').read(); fns = re.findall(r'^def .*?(?=^\S)', lib, re.S | re.M); PH = 1; exec('\n'.join(fns))
# town rolls
wind(0, 2, .06); murmur(0, 3.8, .07); rattle(4, 3.4, .05); whoosh(24, .8, .22, 200, 4000); [squeak(f, .03) for f in (30, 47, 66, 88)]; ding(m, 95, .16, 1318); ding(m, 99, .12, 1760)
# lock
steps(118, 128, 6, .12); ding(m, 129, .2, 520); ding(m, 134, .18, 390); snapS(158, 1.0); thud(m, 159, .5); lowhit(158, .5); rattle(160, .4, .12)
whoosh(184, .4, .2); steps(186, 226, 8, .16); murmur(186, 4.6, .09)
# cave, eye, mouth
wind(226, 3.4, .13); drone(226, 3.4, .1); steps(226, 326, 9, .1); creak(296, .8, .16); rustle(294, .7, .12); squish(300, .25); suck(318, .3)
rumble(328, 1.5, .5); lowhit(329, 1.0); crash(329, .3); squish(330, .35); whoosh(328, .8, .4, 80, 1800)
# tongue
herd(370, 575, .2); drone(370, 6.8, .09); rumble(370, 6.8, .14); [squish(f, .16) for f in (374, 392, 408, 431, 452, 479, 497, 512, 531, 553)]; murmur(370, 5, .1); [squeak(f, .04) for f in (486, 494, 503)]; rattle(526, 1.5, .05)
# rolling town, shower
whoosh(573, .4, .22); rattle(575, 1.9, .1); wind(575, 1.9, .06); bark(596, .3); bark(616, .25); squeak(622, .05); whoosh(630, .35, .2); hiss = wind(632, 2.4, .2); sparkle(640, .05); squeak(660, .1); squeak(684, .1); rattle(632, 2.4, .05)
# ball
whoosh(703, .35, .2); [boing(m, f, .14) for f in (705, 717, 729, 741, 753, 765)]; steps(705, 768, 4, .1); boing(m, 780, .12); drone(768, 4.5, .14); tension(768, 4, .07); squish(784, .22)
# three steps
[whoosh(e - 13, .4, .3, 200, 3500) for e in (830, 854, 889)]; [thud(m, e, .5) for e in (830, 854, 889)]; rattle(808, 1.7, .08); cheer(m, 893, .6, .12)
ding(m, 911, .2, 390); snapS(919, 1.0); lowhit(919, .8); steps(940, 964, 6, .2); whoosh(936, .6, .3); suck(942, .5); thud(m, 946, .3); rattle(946, .6, .12)
# brother rolls, grandma
rattle(964, 1.2, .14); whoosh(964, .9, .25); snore(1000, 1.1, .16, 40); snore(1036, 1.0, .14, 40); rattle(1062, .9, .1); creak(1096, .5, .1); creak(1130, .5, .1); ding(m, 1138, .14, 1046); ding(m, 1146, .14, 1318); ding(m, 1152, .16, 1760); harp(m, 1152, .1); tension(1160, .9, .08)
crash(1186, .45); whoosh(1190, .8, .6, 120, 5000); herd(1190, 1207, .4); rumble(1188, .7, .4)
# on the tongue
herd(1207, 1278, .15); drone(1207, 2.3, .08); [squish(f, .14) for f in (1210, 1228)]; whoosh(1228, .7, .35, 200, 4000); squish(1250, .5); thud(m, 1250, .7); lowhit(1250, .7)
herd(1262, 1332, .32); rumble(1278, 1.8, .3); wind(1282, 1.7, .22); fall(1278, 1.7, .03); [squish(f, .16) for f in (1284, 1296, 1308, 1320)]
rumble(1332, .6, .3); suck(1334, .55); wind(1332, .6, .2); lowhit(1350, 1.0); crash(1350, .4); whoosh(1350, 1.1, .7, 80, 3000); rumble(1350, .8, .5); cheer(m, 1356, .9, .12)
fall(1376, .5, .04); thud(m, 1390, .6); thud(m, 1394, .5); [thud(m, f, .14) for f in (1386, 1397, 1402, 1407)]; cheer(m, 1396, 1.6, .16); sparkle(1412, .07); harp(m, 1414, .07); boing(m, 1403, .08)
# morning
sparkle(1446, .04); rattle(1446, 1.2, .05); wind(1446, 1.2, .05); ding(m, 1452, .1, 1318); squish(1486, .3); drone(1486, 1.3, .14); rumble(1486, 1.3, .3); whoosh(1488, 1.0, .4, 100, 2500); lowhit(1506, .8); snapS(1506, .4); creak(1494, .5, .1)
m.save(WD + '/sfx.wav')
