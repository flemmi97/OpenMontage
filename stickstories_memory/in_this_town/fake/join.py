# setzt Abschnitte + nachgerenderte Bereiche zu raw.mp4 zusammen
import subprocess
W='/tmp/claude-0/s/756142612128/scratchpad/fk/'; T=2980
S=[(0,411),(412,797),(798,1141),(1142,1499),(1500,1905),(1906,2319),(2320,2683),(2684,2979)]; F=[('b',2434,2463),('b',2464,2493),('c',194,252),('c',563,599),('c',871,884),('c',885,888),('c',918,984),('c',1221,1256),('c',1542,1609),('c',1610,1676),('c',1728,1788),('c',1944,1991),('c',1992,2045),('c',2894,2936)]
own=[None]*T
for a,b in S:
    for f in range(a,b+1): own[f]=(f'seg_a_{a}-{b}',a)
for t,a,b in F:
    for f in range(a,b+1): own[f]=(f'seg_{t}_{a}-{b}',a)
parts=[];s=0
for f in range(1,T+1):
    if f==T or own[f]!=own[s]: n,a=own[s]; parts.append((n,s-a,f-a)); s=f
assert sum(e-s for _,s,e in parts)==T
inp=[];fl=[]
for i,(n,s,e) in enumerate(parts): inp+=['-i',W+n+'.mp4']; fl.append(f'[{i}:v]trim=start_frame={s}:end_frame={e},setpts=PTS-STARTPTS[v{i}]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fl)+';'+''.join(f'[v{i}]' for i in range(len(parts)))+f'concat=n={len(parts)}:v=1,fps=30[v]','-map','[v]','-c:v','libx264','-crf','10','-preset','veryfast','-pix_fmt','yuv420p',W+'raw.mp4'],check=True)
print(len(parts),'Teile'); print(subprocess.run(['ffprobe','-v','error','-count_frames','-select_streams','v','-show_entries','stream=nb_read_frames,width,height','-of','csv=p=0',W+'raw.mp4'],capture_output=True,text=True).stdout)
