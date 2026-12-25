# setzt Fassung X zusammen: neue Abschnitte + unveraenderte Bilder aus raw.mp4 (alte Fassung)
import subprocess
W='/tmp/claude-0/s/756142612128/scratchpad/ft/'; T=1295
X=[('x',103,150),('x',151,198),('x',199,247),('x',276,327),('x',352,378),('x',408,436),('y',513,528),('y',529,543),('x',855,917),('x',918,980),('x',981,1042)]
old=lambda F: F if F<170 else F-19 if 248<=F<855 else F-55 if F>=1043 else None
own=[('raw',old(F)) for F in range(T)]
for t,a,b in X:
    for F in range(a,b+1): own[F]=(f'seg_{t}_{a}-{b}',F-a)
assert all(q[1] is not None for q in own); parts=[]; s=0
for F in range(1,T+1):
    if F==T or own[F][0]!=own[F-1][0] or own[F][1]!=own[F-1][1]+1: parts.append((own[s][0],own[s][1],own[F-1][1]+1)); s=F
inp=[];fl=[]
for i,(n,a,b) in enumerate(parts): inp+=['-i',W+n+'.mp4']; fl.append(f'[{i}:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fl)+';'+''.join(f'[v{i}]' for i in range(len(parts)))+f'concat=n={len(parts)}:v=1,fps=30[v]','-map','[v]','-c:v','libx264','-crf','10','-preset','veryfast','-pix_fmt','yuv420p',W+'raw_x.mp4'],check=True)
print(parts); print(subprocess.run(['ffprobe','-v','error','-count_frames','-select_streams','v','-show_entries','stream=nb_read_frames,width,height','-of','csv=p=0',W+'raw_x.mp4'],capture_output=True,text=True).stdout)
