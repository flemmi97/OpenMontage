import sys, json, re, os
# usage: python3 lies_sfx.py <workdir with LiesWords.ts + sfxlib.py> <Lies.tsx> -> <workdir>/sfx.wav
WD, SRC = sys.argv[1], sys.argv[2]
sys.path.insert(0, WD)
from sfxlib import *
wt = open(WD + '/LiesWords.ts').read(); MW = [(int(a), int(b)) for a, b in re.findall(r'\["[^\]]*?", (\d+), (\d+)\]', wt)]
Wf = lambda i: MW[i][0] if i >= 0 else MW[0][0]
END0 = MW[-1][1] + 30; T = END0 + 36; m = Mix(T, seed=11)
src = open(SRC).read()
SH = [(k, int(v)) for k, v in re.findall(r'\["(\w+)", (-?\d+)\]', re.search(r'const SHOTS[^=]*=\s*\[(.*?)\];', src, re.S).group(1))]
cut = {k: (0 if i == 0 else Wf(i) - 3) for k, i in SH}
def noise(d): return m.rng.normal(0, 1, int(SR * d))
def whoosh(f0, d=0.35, g=0.25, a=400, b=4000, pan=0): x = tt(d); m.add(bp(noise(d), a, b) * np.sin(np.pi * x / d) ** 2 * g, f0, 1, pan)
def lowhit(f0, g=0.5): x = tt(1.4); m.add(np.sin(2 * np.pi * 45 * x) * np.exp(-x / 0.45) * g, f0); m.add(lp(noise(1.4), 250) * np.exp(-x / 0.25) * g * 0.5, f0)
def drone(f0, d, g=0.06, q=55): x = tt(d); s = (np.sin(2 * np.pi * q * x) + 0.5 * np.sin(2 * np.pi * q * 1.5 * x * 1.003) + 0.3 * np.sin(2 * np.pi * q * 2.01 * x)) * np.minimum(1, x / 1.5) * np.minimum(1, (d - x) / 0.8); m.add(s * g, f0)
def sting(f0, g=0.3): x = tt(2.2); s = sum(np.sin(2 * np.pi * q * x) * a for q, a in ((146.8, 0.5), (155.6, 0.45), (207.7, 0.35), (311.1, 0.25))); m.add(s * np.minimum(1, x / 0.01) * np.exp(-x / 0.8) * g, f0)
def heart(f0, g=0.35):
    for o in (0, 7): x = tt(0.18); m.add(np.sin(2 * np.pi * 48 * x) * np.exp(-x / 0.06) * g * (1 if o == 0 else 0.7), f0 + o)
def sparkle(f0, g=0.08):
    for k in range(7): x = tt(0.5); q = 1800 + k * 260; m.add(np.sin(2 * np.pi * q * x) * np.exp(-x / 0.12) * g, f0 + k * 1.5, 1, (k - 3) / 4)
def beep(f0, q=1900, d=0.22, g=0.22): x = tt(d); m.add(np.sign(np.sin(2 * np.pi * q * x)) * 0.5 * np.minimum(1, x / 0.005) * np.minimum(1, (d - x) / 0.01) * g, f0)
def ching(f0, g=0.25):
    x = tt(0.08); m.add(bp(noise(0.08), 2000, 7000) * np.exp(-x / 0.02) * g, f0); ding(m, f0 + 2, g * 0.9, 2637); ding(m, f0 + 4, g * 0.7, 3136)
def printer(f0, d=0.9, g=0.12): x = tt(d); m.add(bp(noise(d), 800, 3000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * x))) * g, f0)
def murmur(f0, d, g=0.05): x = tt(d); m.add(bp(noise(d), 300, 1500) * (0.7 + 0.3 * np.sin(2 * np.pi * 1.3 * x)) * np.minimum(1, x / 0.6) * np.minimum(1, (d - x) / 0.6) * g, f0)
def sniff(f0, g=0.12): x = tt(0.25); m.add(bp(noise(0.25), 1500, 5000) * np.sin(np.pi * x / 0.25) * g, f0)
def engine(f0, d, g=0.07): x = tt(d); m.add(lp(ss.sawtooth(2 * np.pi * 42 * x) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * x)), 400) * np.minimum(1, x / 0.3) * np.minimum(1, (d - x) / 0.3) * g, f0)
def laugh(f0, g=0.08):
    for k in range(6): x = tt(0.11); q = 520 + 60 * (k % 2); m.add(bp(ss.sawtooth(2 * np.pi * q * x) + noise(0.11) * 0.3, 400, 2500) * np.sin(np.pi * x / 0.11) * g, f0 + k * 4)
def squeak(f0, g=0.08): x = tt(0.3); m.add(bp(noise(0.3), 3000, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 40 * x)) * np.sin(np.pi * x / 0.3) * g, f0)
def drip(f0, g=0.12): x = tt(0.15); m.add(np.sin(2 * np.pi * (900 - 2500 * x) * x) * np.exp(-x / 0.04) * g, f0)
def meow(f0, g=0.1): x = tt(0.5); q = 700 + 250 * np.sin(np.pi * x / 0.5); m.add(bp(np.sin(2 * np.pi * np.cumsum(q) / SR), 400, 3000) * np.sin(np.pi * x / 0.5) * g, f0)
def bark(f0, g=0.18, p=1.0):
    x = tt(0.16); q = (420 - 900 * x) * p; s = bp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) + noise(0.16) * 0.5, 300, 3000) * np.exp(-x / 0.06) * np.minimum(1, x / 0.005); m.add(s * g, f0)
def yip(f0, g=0.12): bark(f0, g, 1.8)
def rain(f0, d, g=0.05): x = tt(d); m.add(bp(noise(d), 1500, 8000) * np.minimum(1, x / 1.0) * np.minimum(1, (d - x) / 0.8) * g, f0)
def thunder(f0, g=0.35): x = tt(2.5); m.add(lp(noise(2.5), 180) * np.exp(-x / 0.8) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * x)) * g, f0)
def lick(f0, g=0.1):
    for k in range(3): x = tt(0.12); m.add(bp(noise(0.12), 600, 3000) * np.sin(np.pi * x / 0.12) * g, f0 + k * 5)
def crowdlaugh(f0, d=1.6, g=0.08):
    for k in range(14): laugh(f0 + m.rng.uniform(0, max(1, d * 30 - 20)), g * m.rng.uniform(0.5, 1))
    murmur(f0, d, g * 0.6)
def mic(f0, g=0.05): x = tt(0.6); m.add(np.sin(2 * np.pi * 2400 * x) * np.minimum(1, x / 0.2) * np.exp(-x / 0.3) * g, f0)

def rumble(f0, d, g=0.25): x = tt(d); m.add(lp(noise(d), 120) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * x)) * np.minimum(1, x / 0.4) * np.minimum(1, (d - x) / 0.5) * g, f0)
def stomp(f0, g=0.5): lowhit(f0, g); thud(m, f0, g * 0.6)
def roar(f0, d=1.4, g=0.22): x = tt(d); q = 70 + 25 * np.sin(2 * np.pi * 2.5 * x); m.add(lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR) + noise(d) * 0.6, 900) * np.minimum(1, x / 0.15) * np.minimum(1, (d - x) / 0.4) * g, f0)
def grow(f0, g=0.2): x = tt(0.6); q = 60 + 140 * x; m.add(lp(ss.sawtooth(2 * np.pi * np.cumsum(q) / SR), 700) * np.sin(np.pi * x / 0.6) * g, f0); lowhit(f0 + 12, g)
def shrink(f0, g=0.15): x = tt(0.5); q = 900 - 1300 * x; m.add(np.sin(2 * np.pi * np.cumsum(q) / SR) * np.sin(np.pi * x / 0.5) * g, f0)
def crunch(f0, g=0.4): x = tt(0.5); m.add(bp(noise(0.5), 300, 4000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 30 * x))) * np.exp(-x / 0.15) * g, f0); lowhit(f0, g * 0.8)
def chomp(f0, g=0.15):
    for k in range(3): x = tt(0.09); m.add(bp(noise(0.09), 500, 2500) * np.exp(-x / 0.03) * g, f0 + k * 6)
def paper(f0, d, g=0.05): x = tt(d); m.add(bp(noise(d), 2500, 7000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 5 * x))) * np.minimum(1, x / 0.2) * np.minimum(1, (d - x) / 0.2) * g, f0)
def offkey(f0, n=6, g=0.08):
    for k in range(n): x = tt(0.22); q = [440, 470, 415, 495, 400, 520][k % 6]; m.add(ss.sawtooth(2 * np.pi * q * x) * 0.4 * np.sin(np.pi * x / 0.22) * g, f0 + k * 7)
def screams(f0, d, g=0.08):
    for k in range(int(d * 5)): x = tt(0.4); q = 900 + m.rng.uniform(-200, 300); m.add(bp(np.sin(2 * np.pi * np.cumsum(q + 200 * np.sin(2 * np.pi * 6 * x)) / SR) + noise(0.4) * 0.3, 500, 3500) * np.sin(np.pi * x / 0.4) * g * m.rng.uniform(0.5, 1), f0 + m.rng.uniform(0, d * 30 - 12), 1, m.rng.uniform(-0.6, 0.6))
def clockbell(f0, n=3, g=0.18):
    for k in range(n): ding(m, f0 + k * 14, g, 523); ding(m, f0 + k * 14 + 1, g * 0.6, 784)
def sneeze(f0, g=0.18): x = tt(0.45); m.add(bp(noise(0.45), 600, 5000) * np.exp(-((x - 0.12) / 0.06) ** 2) * g, f0)
# cuts
for k, s in list(cut.items())[1:]: whoosh(s - 5, 0.28, 0.045, 300, 2500)
# hook
murmur(0, cut['NEIGH'] / 30, 0.025); sparkle(Wf(4), 0.06)
pop(m, Wf(13), 0.3); sparkle(Wf(13) + 2, 0.1); ching(Wf(15), 0.12); boing(m, Wf(18), 0.12); engine(cut['STILL'], 1.0, 0.05)
paper(cut['DOGEAT'], (cut['GRAN'] - cut['DOGEAT']) / 30, 0.06); chomp(Wf(34), 0.15); chomp(Wf(40), 0.2); thud(m, Wf(39), 0.25)
cheer(m, Wf(43), 1.2, 0.07); sparkle(Wf(50), 0.07); pop(m, Wf(55), 0.2); ching(Wf(55) + 4, 0.15)
ding(m, Wf(60), 0.1, 1319); cheer(m, cut['FANS'], 2.0, 0.16); offkey(Wf(74), 6, 0.08); wah(m, Wf(76), 0.08)
mic(cut['MAYOR'], 0.04); sparkle(Wf(88), 0.06); cheer(m, cut['ITIS'], 1.0, 0.08)
# me + fails
sting(Wf(108), 0.08); sparkle(Wf(115), 0.08)
ding(m, cut['TEACH'], 0.08, 1047); boing(m, Wf(135), 0.18); crowdlaugh(Wf(137), 2.0, 0.08); pop(m, Wf(142), 0.15)
harp(m, cut['SWEAT'], 0.04); ding(m, Wf(151), 0.12, 1568); wah(m, Wf(164), 0.08)
cheer(m, cut['SHOW'], 1.4, 0.1); mic(cut['WANT3'], 0.04); wah(m, Wf(187), 0.08)
for k in range(6): thud(m, cut['PROVE'] + k * 5, 0.12)
murmur(Wf(197), 0.8, 0.04); sparkle(cut['MANS'], 0.06); ching(cut['MANS2'], 0.12); boing(m, Wf(207), 0.12)
# the crack
drone(cut['NIGHT'], (cut['MORN'] - cut['NIGHT']) / 30, 0.03, 49); sneeze(Wf(219), 0.25); sneeze(Wf(219) + 26, 0.2)
murmur(cut['MORN'], (cut['EIGHT'] - cut['MORN']) / 30 * 0.4, 0.03); lowhit(Wf(236), 0.25)
clockbell(cut['EIGHT'], 2, 0.15); rumble(Wf(245), (cut['HUGE'] - Wf(245)) / 30, 0.3); screams(Wf(246), 1.4, 0.06)
roar(Wf(252), 1.6, 0.2); stomp(Wf(256), 0.45); lowhit(Wf(257), 0.3); crunch(Wf(260), 0.2)
drone(cut['MADE'], (cut['ONLY'] - cut['MADE']) / 30, 0.05, 44)
grow(Wf(283) - 6, 0.25); grow(Wf(287) - 6, 0.25); crunch(Wf(291), 0.45); shrink(Wf(295), 0.08)
screams(cut['SCREAM'], 2.0, 0.09); grow(Wf(299), 0.25); roar(Wf(303), 1.6, 0.22); stomp(Wf(306), 0.45)
# the turn
for k in range(4): stomp(cut['WALK'] + k * 9, 0.08)
heart(Wf(321), 0.2); heart(Wf(321) + 18, 0.2)
shrink(Wf(332), 0.12); shrink(Wf(349), 0.12); shrink(Wf(359), 0.12); shrink(Wf(364), 0.12)
for k in range(5): shrink(Wf(374) + k * 9, 0.08 - k * 0.01)
squeak(Wf(382), 0.1); pop(m, Wf(382) + 6, 0.15)
mic(cut['VOICE'], 0.04); murmur(Wf(398), 1.0, 0.03); cheer(m, Wf(402) + 8, 1.0, 0.1); sparkle(Wf(402), 0.07)
# home
harp(m, cut['HOME'], 0.04); squeak(Wf(409), 0.08); chomp(Wf(412), 0.12); ding(m, cut['MORNING'], 0.08, 1047)
roar(Wf(430) + 4, 1.0, 0.18); boing(m, Wf(432), 0.15)
m.save(WD + '/sfx.wav'); print('ok', T)
