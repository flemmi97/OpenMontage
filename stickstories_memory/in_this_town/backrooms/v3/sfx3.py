# v3 sound: v2 sfx cut and shifted (same map as SEG in Back3Ep.tsx) + new opening and ending. python3 sfx3.py <workdir with sfxlib.py, sfx.wav (v2)>
import sys, re, numpy as np, soundfile as sf
WD = sys.argv[1]; HERE = '/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/'
sys.path.insert(0, WD)
from sfxlib import *
T = 1812; m = Mix(T, seed=41); lib = open(HERE + 'br_sfx.py').read(); fns = re.findall(r'^def .*?(?=^\S)', lib, re.S | re.M); PH = 1; exec('\n'.join(fns))
whoosh(0, 1.2, .3, 200, 3000); murmur(0, 5.6, .1); hum(0, 5.6, .02); cheer(m, 4, 2.0, .1); sparkle(46, .05); wind(60, 3.4, .06); whoosh(104, 1.9, .4, 200, 5000); rattle(20, 4.4, .02)
engine(168, 2.5, .05); rattle(168, 2.45, .16); skid(172, .8, .1); squeak(181, .05); skid(206, .6, .08); cheer(m, 190, 1.6, .16); ding(m, 216, .14, 1046); ding(m, 220, .12, 1318); whoosh(212, .5, .22)
whoosh(240, .9, .3, 300, 4000); murmur(242, 2.6, .12); splash(264, .5); gurgle(262, 1.8, .08); boing(m, 266, .14); splash(293, .45); cheer(m, 270, 1.6, .2); waves(250, 2.4, .05)
hum(320, 5.6, .045); murmur(320, 4.4, .07); whoosh(320, .8, .18); sparkle(350, .05); steps(322, 405, 12, .03)
murmur(409, 1.4, .06); hum(409, 2.6, .03); tick(430, .06); tick(436, .07, 1900); tick(441, .06); rustle(436, 1.4, .05); creak(440, .7, .1)
snapS(458, .7); lowhit(458, .5); creak(460, .6, .16); snapS(470, .9); lowhit(470, .7); rustle(460, 1.1, .1); rumble(460, 1.35, .3); creak(476, .5, .18)
suck(1746, .25); whoosh(1748, 1.3, .55, 150, 3500); wind(1752, 1.6, .1); drone(1750, 1.4, .1); lowhit(1780, .5)
for i in range(9): click(1781 + i * 2.6, .3 - .02 * i); thud(m, 1781 + i * 2.6, .22 - .02 * i)
hum(1781, 1.0, .05); murmur(1786, .9, .1); cheer(m, 1786, .8, .1)
m.save(WD + '/sfx3new.wav'); a, sr = sf.read(WD + '/sfx3new.wav', always_2d=True); o, s2 = sf.read(WD + '/sfx.wav', always_2d=True); assert sr == s2; n = int(T / 30 * sr); a = np.resize(np.pad(a, ((0, max(0, n - len(a))), (0, 0)))[:n], (n, a.shape[1])); o = o if o.shape[1] == a.shape[1] else np.repeat(o[:, :1], a.shape[1], 1)
for x, y, z in [(496, 534, 0), (534, 554, 67), (554, 596, 118), (596, 1748, 160)]:
    p, q, r = int(x / 30 * sr), int(y / 30 * sr), int(z / 30 * sr); c = o[r:r + q - p].copy(); f = int(.02 * sr); w = np.linspace(0, 1, f)[:, None]; c[:f] *= w; c[-f:] *= w[::-1]; a[p:p + len(c)] += c
sf.write(WD + '/sfx3.wav', np.clip(a, -1, 1), sr); print('sfx3', len(a) / sr, np.abs(a).max())
