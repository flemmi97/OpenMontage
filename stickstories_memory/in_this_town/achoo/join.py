# setzt Abschnitte + nachgerenderte Bereiche zu raw.mp4 zusammen
import subprocess
W='/tmp/claude-0/s/756142612128/scratchpad/by/'; T=3070
S=[(0,748),(749,1533),(1534,2211),(2212,3069)]; F=[('b',660,777),('b',1264,1270),('b',1602,1620),('b',1714,1809),('b',1922,1959),('c',2130,2353),('d',1650,1680),('d',1810,1890),('d',1922,1959),('d',2040,2129)]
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
