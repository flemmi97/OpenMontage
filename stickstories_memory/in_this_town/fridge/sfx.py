import sys, re, numpy as np
WD = sys.argv[1]; HERE = '/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/'; sys.path.insert(0, '/tmp/claude-0/s/440889570514/scratchpad/br')
from sfxlib import *
T = 1545; m = Mix(T, seed=61); lib = open(HERE + 'br_sfx.py').read(); fns = re.findall(r'^def .*?(?=^\S)', lib, re.S | re.M); PH = 1; exec('\n'.join(fns))
# town rolls
beep = lambda f, up=1, g=.14: (ding(m, f, g, 880), ding(m, f + 4, g, 1318 if up else 554))
gulp = lambda f, g=.3: (squish(f, g), thud(m, f + 3, g * .8), boing(m, f + 6, g * .5))
# hook
roar(0, 1.4, .3); lowhit(0, .7); hum(0, 3, .03); [ding(m, f, .13, 700 - 90 * i) for i, f in enumerate((16, 32, 48, 64))]; heart(20, 88, 16, .16); tension(30, 1.9, .05)
# town
whoosh(86, .5, .3); murmur(88, 2, .1); rattle(90, 1.9, .06); wind(88, 2, .06); lowhit(124, .4)
# rumor
hum(148, 3.6, .035); drone(148, 4, .1); creak(152, .7, .12); beep(168, 0, .18); grunt(200, .16); [(stomp(f, .7), rattle(f, .3, .12)) for f in (210, 225, 240)]; whoosh(240, .7, .5, 100, 3000); roar(240, .95, .4); snapS(264, .7)
# feeding
whoosh(266, .3, .2); murmur(268, 2.8, .1); rattle(268, 2.7, .1); [gulp(f, .13) for f in (282, 305, 328)]; ding(m, 312, .08); ding(m, 334, .08)
# Oscar
[tick(f, .16, 3000) for f in range(350, 399, 7)]; [thud(m, f, .16) for f in range(350, 399, 14)]; ding(m, 372, .13, 620); ding(m, 388, .13, 520); whoosh(399, .4, .3); grunt(401, .25); gurgle(404, 1.0, .2); lowhit(417, .5); beep(417, 0, .16)
for r, h, n in ((453, 466, 485), (511, 525, 534)): whoosh(r - 2, .4, .3); creak(h - 12, .3, .1); snapS(h + 2, .5); gulp(h + 4, .35); [snapS(h + q, .15) for q in (9, 14, 18)]; beep(n, 1, .2); sparkle(n, .06)
whoosh(567, .4, .3); creak(571, .3, .1); snapS(585, .5); squish(588, .3)
gurgle(592, .5, .25); beep(595, 0, .24); wah(m, 597, .12); splat(607, .6); whoosh(607, .3, .3); squish(617, .4); boing(m, 617, .15)
# dark
[relay(f, .3) for f in (637, 643, 646, 648)]; hum(622, .8, .04); fall(648, .6, .05); drone(648, 1.8, .14); heart(652, 700, 12, .2); beep(671, 0, .26); lowhit(671, .9); rumble(671, 1, .4); rattle(673, .8, .12)
# grab
creak(700, .4, .2); snapS(711, .8); crash(712, .4); whoosh(710, .5, .4); suck(738, .5); whoosh(738, .35, .4); squish(745, .4); [squeak(f, .05) for f in (756, 766)]; whoosh(772, .8, .55, 150, 3500); suck(776, .5); creak(806, .4, .2); crash(819, .6); lowhit(819, 1.0); rattle(820, .5, .12)
# inside
hum(836, 3.4, .05); wind(836, 3.4, .04); rattle(838, 1.1, .05); [thud(m, f, .14) for f in (861, 873, 886)]; sparkle(904, .06); drone(890, 1.6, .06)
# hole
rumble(938, 1.8, .4); [snapS(f, .35) for f in (944, 953, 961, 970, 978)]; creak(944, 1.3, .2); tension(950, 1.3, .07); crash(988, .9); lowhit(988, 1.2); whoosh(988, .8, .5, 80, 2500); [knock(f, .25) for f in (998, 1003, 1009, 1012, 1018, 1023)]
drone(1006, 3.7, .15); [snapS(f, .3) for f in (1013, 1020)]; grunt(1016, .2); whoosh(1016, .7, .3); roar(1034, 1.0, .75); rumble(1034, .9, .5)
# strength
hum(1058, 2, .05); creak(1062, .9, .16); creak(1092, .8, .16); grunt(1070, .15); grunt(1100, .15); heart(1060, 1206, 15, .18); roar(1120, 1.3, .22); drag(1118, 1.0, .25); drag(1150, .8, .2); creak(1140, 1.0, .18); crash(1185, .7); lowhit(1185, .9); roar(1190, .5, .25)
# broccoli
whoosh(1216, .3, .2); stomp(1228, .5); creak(1206, .4, .16); drone(1206, 1.8, .1); squeak(1236, .06); pop(m, 1249, .4); sparkle(1251, .08); roar(1264, .7, .3); whoosh(1273, .65, .5, 300, 4500); harp(m, 1274, .07); snapS(1297, .9); squish(1298, .4)
[snapS(f, .22) for f in (1304, 1310, 1316, 1321)]; tick(1332, .2, 1200); tick(1340, .2, 1200); gurgle(1344, .75, .35); wah(m, 1350, .14); rumble(1350, .5, .2)
splat(1371, .8); roar(1371, .5, .6); gurgle(1372, .5, .35); suck(1377, .6); whoosh(1377, .6, .6, 100, 3000); fall(1377, .5, .06); crash(1392, .6); lowhit(1392, .7); beep(1394, 1, .26); cheer(m, 1394, 1.7, .25); harp(m, 1396, .08)
# end
hum(1446, 3.3, .05); wind(1446, 3.3, .07); [tick(f, .1, 2600) for f in range(1480, 1538, 4)]; creak(1484, .7, .16); snapS(1494, .2); snapS(1501, .2); grunt(1500, .12); drone(1484, 1.7, .16); tension(1486, 1.7, .08); lowhit(1532, .6); whoosh(1530, .5, .35)
m.save(WD + '/sfx.wav')
