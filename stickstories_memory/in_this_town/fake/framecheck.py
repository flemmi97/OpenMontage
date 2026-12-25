# usage: framecheck.py video.mp4 outdir shots.txt  -> metrics + contact sheets of every frame
import sys, os, subprocess, numpy as np
from PIL import Image, ImageDraw
vid, out, shots = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
W, H = 135, 240
cuts = [int(l.split()[1]) for l in open(shots)]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); n = len(fr); print("frames", n)
flags = []; prev = None
for i, f in enumerate(fr):
    g = f.astype(float).mean(2); m = g.mean()
    # flat area: share of 8x8 blocks with tiny std
    b = g[:H//8*8, :W//8*8].reshape(H//8, 8, W//8, 8).std((1, 3)); flat = (b < 2.0).mean()
    d = np.abs(f.astype(float) - prev).mean() if prev is not None else 0; prev = f.astype(float)
    near = any(abs(i - c) <= 2 for c in cuts)
    if m < 12 and i < n - 40: flags.append((i, "dunkel", round(m)))
    if flat > 0.55: flags.append((i, "flach", round(flat, 2)))
    if d > 40 and not near: flags.append((i, "sprung", round(d)))
open(out + "/flags.txt", "w").write("\n".join(f"{a} {b} {c}" for a, b, c in flags))
print("flags", len(flags))
for s in range(0, n, 48):
    sh = Image.new("RGB", (W * 8, H * 6), "black"); d = ImageDraw.Draw(sh)
    for k in range(48):
        if s + k >= n: break
        sh.paste(Image.fromarray(fr[s + k]), ((k % 8) * W, (k // 8) * H)); d.text(((k % 8) * W + 2, (k // 8) * H + 2), str(s + k), fill="yellow")
    sh.save(f"{out}/sheet_{s:05d}.jpg", quality=80)
