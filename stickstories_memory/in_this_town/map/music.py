# own quiet score (music box + soft pad) for the calm scenes; the channel track only plays in the loud parts
import sys, numpy as np, scipy.signal as ss
from scipy.io import wavfile
SR = 48000; F = SR / 30; T = 7429; N = int(T * F) + SR * 4; B = np.zeros((N, 2)); rng = np.random.default_rng(5)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def put(s, t0, pan=0.0):
    i = int(t0 * SR); s = s[:max(0, N - i)]; B[i:i + len(s), 0] += s * (1 - max(0, pan)); B[i:i + len(s), 1] += s * (1 + min(0, pan))
def box(t0, n, g, d=1.5): x = np.arange(int(SR * d * 1.6)) / SR; q = hz(n); put((np.sin(2 * np.pi * q * x) + .35 * np.sin(2 * np.pi * q * 3.0 * x) * np.exp(-x / .12) + .18 * np.sin(2 * np.pi * q * 5.4 * x) * np.exp(-x / .05)) * np.exp(-x / (d * .42)) * np.minimum(1, x / .004) * g, t0, rng.uniform(-.35, .35))
def pad(t0, ch, d, g):
    x = np.arange(int(SR * (d + .9))) / SR; e = np.minimum(1, x / .6) * np.minimum(1, (d + .9 - x) / .9)
    for n in ch:
        for det, p in ((.9985, -.5), (1.0015, .5)): s = ss.sawtooth(2 * np.pi * hz(n) * det * x + rng.uniform(0, 6)); s = ss.lfilter(*ss.butter(2, 750 / (SR / 2)), s); put(s * e * g, t0, p)
def bass(t0, n, d, g): x = np.arange(int(SR * d)) / SR; put(np.sin(2 * np.pi * hz(n) * x) * np.minimum(1, x / .02) * np.exp(-x / (d * .7)) * g, t0)
def pizz(t0, n, g): x = np.arange(int(SR * .35)) / SR; put(ss.lfilter(*ss.butter(2, 1800 / (SR / 2)), ss.sawtooth(2 * np.pi * hz(n) * x)) * np.exp(-x / .07) * g, t0, .2)
MIN = [(57, 60, 64), (53, 57, 60), (48, 55, 64), (55, 59, 62)]; MAJ = [(60, 64, 67), (55, 59, 62), (57, 60, 64), (53, 57, 60)]; SAD = [(57, 60, 64), (52, 55, 59), (53, 57, 60), (48, 55, 64)]
# one theme for the whole story: "somebody left the light on"
TH = [[76, None, 81, 83], [84, None, 83, 81], [79, None, 76, 79], [74, None, None, None]]; TH2 = [[84, None, 83, 79], [79, None, 74, 79], [76, None, 81, 84], [81, None, 79, None]]
def cue(f0, f1, ch, th, bpm, gb=.10, gp=.02, gz=0.0, gs=.10, up=0):
    b = 60 / bpm; t = f0 / 30; e = f1 / 30; k = 0
    while t < e - .3:
        c = ch[k % 4]; d = min(4 * b, e - t); pad(t, c, d, gp); bass(t, c[0] - 12, min(d, 3 * b), gs)
        for j, n in enumerate(th[k % 4]):
            if n and t + j * b < e - .2: box(t + j * b, n + up, gb)
        if gz: [pizz(t + j * b / 2, c[(0, 1, 2, 1)[j % 4]] + (12 if j % 2 else 0), gz) for j in range(8) if t + j * b / 2 < e - .15]
        t += 4 * b; k += 1
cue(96, 400, MIN, TH, 84, .09, .014)
cue(800, 1160, MIN, TH, 92, .06, .012, .035); cue(1166, 1590, MIN, TH, 100, .035, .009, .05, .08); cue(1590, 1945, SAD, TH, 80, .08, .015); cue(2020, 2400, SAD, TH, 80, .07, .015)
cue(2402, 2826, [(45, 52, 57), (45, 53, 57), (45, 52, 57), (44, 52, 56)], [[None] * 4] * 4, 150, 0, .02, .075, .16)
cue(3230, 3720, MAJ, TH2, 88, .11, .022, .02, .14); cue(3730, 4155, MAJ, TH2, 76, .075, .014); cue(4164, 4588, SAD, TH, 80, .07, .017)
cue(4592, 4824, MAJ, TH2, 100, .09, .018, .045, .12)
cue(5398, 5735, SAD, TH, 66, .09, .016); cue(5742, 5865, MIN, TH, 80, .05, .018); cue(5925, 6100, MAJ, TH2, 80, .09, .02, 0, .12); cue(6110, 6345, SAD, TH, 76, .08, .017); cue(6345, 6480, [(53, 57, 60), (55, 59, 62), (57, 60, 64), (59, 62, 67)], TH2, 132, .06, .022, .06, .14)
cue(7156, 7420, MAJ, TH, 72, .12, .015)
# soft room
ir = np.zeros(int(SR * 1.6)); n = len(ir); ir = rng.normal(0, 1, (n, 2)) * np.exp(-np.arange(n) / SR / .42)[:, None]; ir = ss.lfilter(*ss.butter(1, 3500 / (SR / 2)), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0)); W = np.stack([ss.fftconvolve(B[:, i], ir[:, i])[:N] for i in (0, 1)], 1); out = B + .32 * W; out = out[:int(T * F)]
print('peak', abs(out).max()); wavfile.write(sys.argv[1] + '/score.wav', SR, (out / abs(out).max() * .8 * 32767).astype(np.int16))
