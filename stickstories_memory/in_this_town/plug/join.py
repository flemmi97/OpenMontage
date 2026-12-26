import subprocess
S='/tmp/claude-0/s/440889570514/scratchpad/pl/'
R=[(168,198),(199,228),(1078,1118),(1119,1159)]
inp=["-i",S+"full2/full.mp4"]; o=[]; f=""; segs=[]; p=0
for a,b in R:
    n=int(subprocess.check_output(["ffprobe","-v","error","-count_packets","-select_streams","v","-show_entries","stream=nb_read_packets","-of","csv=p=0",f"{S}patch/{a}-{b}.mp4"]).decode().strip().strip(',')); assert n==b-a+1,(a,b,n)
    if a>p: segs.append((p,a))
    p=b+1
segs.append((p,1304)); f=f"[0:v]split={len(segs)}"+"".join(f"[s{i}]" for i in range(len(segs)))+";"
for i,(a,b) in enumerate(segs): f+=f"[s{i}]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[k{i}];"; o.append((a,f"[k{i}]"))
for i,(a,b) in enumerate(R): inp+=["-i",f"{S}patch/{a}-{b}.mp4"]; f+=f"[{i+1}:v]setpts=PTS-STARTPTS[q{i}];"; o.append((a,f"[q{i}]"))
o.sort(); f+="".join(x for _,x in o)+f"concat=n={len(o)}:v=1[v]"
subprocess.check_call(["ffmpeg","-loglevel","error","-y",*inp,"-filter_complex",f,"-map","[v]","-c:v","libx264","-crf","14","-preset","fast","-pix_fmt","yuv420p","-r","30",S+"full2/final.mp4"])
