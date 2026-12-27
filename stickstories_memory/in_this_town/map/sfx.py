import sys, re, numpy as np
WD = sys.argv[1]; HERE = '/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/'; sys.path.insert(0, '/tmp/claude-0/s/440889570514/scratchpad/br')
from sfxlib import *
T = 7429; m = Mix(T, seed=77); lib = open(HERE + 'br_sfx.py').read(); fns = re.findall(r'^def .*?(?=^\S)', lib, re.S | re.M); PH = 1; exec('\n'.join(fns))
def flap(f0, g=.05): x = tt(.16); m.add(bp(noise(.16), 1500, 7000) * np.sin(np.pi * x / .16) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * x)) * g, f0, 1, m.rng.uniform(-.6, .6))
def page(f0, g=.16): x = tt(.32); m.add(bp(noise(.32), 1100, 6500) * np.sin(np.pi * x / .32) ** 2 * g, f0)
def bell(f0, g=.3, q=196): x = tt(3.0); m.add(sum(a * np.sin(2 * np.pi * q * k * x) * np.exp(-x / d) for k, a, d in ((1, 1, 1.4), (2.0, .6, .9), (2.76, .45, .6), (5.4, .25, .3))) * g, f0)
def crick(f0, f1, g=.018):
    f = f0
    while f < f1: x = tt(.22); m.add(np.sin(2 * np.pi * 4300 * x) * (np.sin(2 * np.pi * 26 * x) > 0) * np.sin(np.pi * x / .22) * g, f, 1, m.rng.uniform(-.7, .7)); f += m.rng.uniform(14, 34)
def land(f, g=.8): lowhit(f, g); crash(f, g * .55); rumble(f, .9, g * .5); whoosh(f - 13, .45, g * .5, 120, 3000)
# 1 town
wind(0, 2.6, .07); [tick(6 + 46 * r, .05, 1900) for r in np.random.default_rng(4).uniform(0, 1, 16)]; crick(40, 226); whoosh(74, .7, .35, 250, 5000); squeak(76, .04); steps(228, 315, 9, .07); birds(228, 2.8, .035); murmur(228, 2.8, .035)
# 2 notebook
[rustle(f, .35, .035) for f in range(318, 402, 11)]; page(430); page(434, .1); birds(476, 4.6, .03); sparkle(480, .04); murmur(476, 2.4, .03); steps(552, 617, 4, .12); steps(554, 617, 4.4, .1); whoosh(616, .6, .2); [tick(f, .05, 2600) for f in range(622, 650, 2)]; ding(m, 651, .16, 1318); [page(f, .12) for f in (694, 720, 746, 772)]; birds(680, 3.6, .02)
crick(793, 905, .01); [rustle(f, .2, .06) for f in (822, 832, 842)]; rustle(858, .8, .08); snapS(884, .22); page(886, .2); heart(1008, 1070, 16, .12)
# 3 dinner
clonk(1170, .1); [tick(f, .05, 3000) for f in (1180, 1186)]; steps(1184, 1208, 8, .1); heart(1431, 1495, 18, .07); crick(1655, 1764, .025); wind(1655, 3.6, .05)
# 4 rule
page(1788, .2); lowhit(1960, .3); murmur(2012, 2.2, .06); wind(2080, 4.6, .05); crick(2080, 2256, .02); [tick(f, .05, 1500) for f in range(2190, 2256, 15)]; [clonk(f, .05) for f in (2214, 2244)]; steps(2258, 2270, 5, .16)
[tick(f, .12, 1700 if i % 2 else 2100) for i, f in enumerate(range(2402, 2462, 10))]; lowhit(2404, .25)
# 5 nine
steps(2462, 2531, 5, .22); wind(2462, 4, .07); steps(2532, 2590, 5, .24); creak(2569, .4, .12); thud(m, 2570, .3); crash(2593, .3); knock(2592, .5); steps(2594, 2604, 5, .16); heart(2712, 2815, 12, .1)
[bell(f, .26) for f in (2831, 2847)]; bell(2863, .12); drone(2850, 5, .1); [gurgle(f, 1.0, .09) for f in (2872, 2900)]; sparkle(2880, .05); spaceout(2868, .05); [tick(f, .06, 2800) for f in (2912, 2918, 2925)]
rumble(2940, 2.0, .45); rattle(2943, 1.6, .2); [creak(f, .5, .16) for f in (2946, 2964, 2980)]; tension(2945, 1.5, .05); crash(2990, .6); lowhit(2990, 1.0); whoosh(2990, 1.4, .7, 90, 3500); surge(3000, 2.6, .2); wind(3000, 6, .16); [thud(m, f, .12) for f in (3002, 3008, 3015)]; whoosh(3032, .5, .4); whoosh(3078, .7, .5, 200, 5000); whoosh(3113, 1.2, .35, 100, 2500); sparkle(3130, .05); whoosh(3226, 1.0, .4, 150, 4000); sparkle(3252, .06)
# 6 sky
wind(3172, 16, .05); harp(m, 3286, .08); whoosh(3400, 1.5, .4, 90, 2200); harp(m, 3440, .06); [meow(f, .03, q) for f, q in ((3478, 800), (3496, 700), (3512, 860))]; [squeak(f, .04) for f in range(3540, 3610, 9)]; creak(3650, .8, .07); rustle(3690, .8, .07); creak(3700, .6, .06); thud(m, 3722, .14)
wind(3724, 9, .035); [creak(f, .7, .035) for f in (3780, 3900, 4210, 4480, 4640)]; ding(m, 3900, .07, 1760); sparkle(3985, .05); crick(4012, 4158, .02); sparkle(4090, .06); ding(m, 4096, .09, 1568)
# 7 problem
spaceout(4238, .07); drone(4238, 3.1, .07); [ding(m, f, .04, q) for f, q in ((4244, 1244), (4262, 1108), (4282, 932))]; steps(4336, 4390, 13, .14); wood(4406, .3); creak(4340, .7, .06); [page(f, .16) for f in range(4642, 4738, 10)]; wind(4428, 12, .04)
# 8 rain
rustle(4762, .5, .14); snapS(4770, .12); whoosh(4800, .8, .2, 700, 6000); [flap(f, .05 * min(1, (f - 4825) / 25 + .3)) for f in np.arange(4826, 5134, 2.6)]; wind(4826, 6, .07); harp(m, 4832, .06); [creak(f, .3, .05) for f in (4918, 4926, 4938)]; steps(4918, 4970, 5, .1); murmur(4930, 6, .05)
fall(5128, .4, .06); land(5141, .85); [boing(m, f, .05) for f in range(5172, 5210, 5)]; [meow(f, .03, q) for f, q in ((5180, 800), (5196, 900), (5212, 720))]; cheer(m, 5172, 2.4, .12); land(5269, .7); steps(5276, 5294, 3, .14); land(5307, .7)
[land(f, .32) for f in (5331, 5337, 5342, 5348, 5353, 5359, 5364, 5370, 5376, 5382, 5387)]; cheer(m, 5330, 2.0, .1)
[flap(f, .035) for f in np.arange(5136, 5394, 4)]; wind(5396, 11, .035); [page(f, .1) for f in (5583, 5597, 5611)]; creak(5480, .7, .03); whoosh(5700, 1.0, .14, 700, 6000)
# 9 names
crick(5740, 5834, .02); [flap(f, .025) for f in (5750, 5768, 5790)]; whoosh(5868, .9, .5, 120, 3500); fall(5892, .5, .06); land(5907, .75); rustle(5908, 1.4, .25); [knock(f, .12) for f in (5914, 5919, 5927)]; cheer(m, 5914, .9, .07); steps(5959, 5971, 4, .16); thud(m, 5971, .18); heart(5975, 6038, 18, .06)
wind(6151, 2.7, .08); drone(6151, 2.7, .08); [tick(f, .07, 900) for f in range(6196, 6231, 6)]; [hum(f, .15, .03) for f in range(6196, 6231, 9)]; steps(6234, 6282, 8, .13); heart(6341, 6480, 14, .09); tension(6424, 1.9, .03); wood(6446, .15)
cheer(m, 6486, 1.4, .06); surge(6546, 1.6, .22); fall(6546, 1.9, .06); whoosh(6546, 1.5, .5, 120, 3800); land(6606, .75); [knock(f, .16) for f in (6610, 6614, 6619, 6626)]; whoosh(6632, .4, .3); land(6644, .5); boing(m, 6646, .12); creak(6652, .5, .08); cheer(m, 6656, 1.1, .06); steps(6702, 6732, 6, .12); steps(6744, 6776, 5, .18)
# 10 end
wind(6785, 5, .035); fall(6930, .4, .06); land(6943, .95); rattle(6944, .8, .12); steps(6958, 6974, 8, .12); splash(6983, .22); squish(6983, .15); sparkle(6988, .05); cheer(m, 7024, 4.2, .16); murmur(7024, 4.2, .1); steps(7024, 7088, 4, .1); bells(7024, 7150, 9, .02); [clonk(f, .05) for f in (7100, 7112, 7126, 7138)]
crick(7156, 7276, .025); wind(7226, 6.7, .05); ding(m, 7262, .06, 1760); whoosh(7296, 1.6, .16, 100, 1800); [ding(m, f, .05, q) for f, q in ((7352, 1568), (7360, 1318))]
m.save(WD + '/sfx.wav')
