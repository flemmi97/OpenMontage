# Prüft JEDEN Frame eines Videos automatisch + baut Kontaktbögen (48 Frames/Bogen).
# python3 framecheck.py <video.mp4> <outdir> [cuts.txt]
#  - schwarz/leer (Mittelwert < 10), flach (Std < 8), große einfarbige Fläche (>55 % in einem Farbtopf = Kamera in Objekt?)
#  - Sprung innerhalb eines Shots (Differenz zum Vorframe > 3× Median und kein Schnitt ±2)
import sys, subprocess, numpy as np, os
from PIL import Image, ImageDraw
v, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
cuts = set(int(x) for x in open(sys.argv[3]).read().split(",")) if len(sys.argv) > 3 else set()
W, H = 90, 160
p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", v, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
frames = []; n = 0
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    frames.append(np.frombuffer(b, np.uint8).reshape(H, W, 3)); n += 1
F = np.stack(frames).astype(np.float32); print("frames", n)
flag = {}
for i, f in enumerate(F):
    g = f.mean(2); q = (f // 32).astype(int); key = q[..., 0] * 64 + q[..., 1] * 8 + q[..., 2]
    dom = np.bincount(key.ravel()).max() / key.size
    if g.mean() < 10: flag.setdefault(i, []).append("schwarz")
    elif g.std() < 8: flag.setdefault(i, []).append("flach")
    if dom > 0.55: flag.setdefault(i, []).append(f"einfarbig{dom:.2f}")
d = np.abs(np.diff(F, axis=0)).mean((1, 2, 3)); med = np.median(d)
for i, x in enumerate(d, 1):
    if x > max(3 * med, 12) and not any(abs(i - c) <= 2 for c in cuts): flag.setdefault(i, []).append(f"sprung{x:.0f}")
for i in sorted(flag): print(i, ",".join(flag[i]))
per = 48
for s in range(0, n, per):
    S = Image.new("RGB", (W * 8, H * 6)); dr = ImageDraw.Draw(S)
    for j, i in enumerate(range(s, min(n, s + per))):
        x, y = (j % 8) * W, (j // 8) * H; S.paste(Image.fromarray(frames[i]), (x, y)); dr.text((x + 2, y + 2), str(i), fill=(255, 255, 0) if i not in flag else (255, 0, 0))
    S.save(f"{out}/cs{s // per:03d}.jpg", quality=80)
print("sheets", (n + per - 1) // per)
