# setzt Abschnitte + nachgerenderte Bereiche zu raw.mp4 zusammen
import subprocess
W='/tmp/claude-0/s/756142612128/scratchpad/hs/'; T=1054
S=[(0,263),(264,527),(528,791),(792,1053)]; F=[('v2',213,345),('v2',380,465),('v2',500,605),('v2',642,689),('v2',757,892),('v3',346,379),('v3',980,1016),('v3',1017,1053)]
own=[None]*T
for a,b in S:
    for f in range(a,b+1): own[f]=(f'seg_v1_{a}-{b}',a)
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
