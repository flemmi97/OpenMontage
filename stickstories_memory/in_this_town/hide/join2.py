# Schlussfassung 1032 Bilder: alter Render raw_d (1086) + neu gerenderter Anfang 100-317
import subprocess
W='/tmp/claude-0/s/756142612128/scratchpad/hi/'
P=[('raw_d',0,100)]+[(f'seg_e_{a}-{b}',0,b-a+1) for a,b in((100,154),(155,209),(210,263),(264,317))]+[('raw_d',354,1052),('raw_d',1070,1086)]
assert sum(e-s for _,s,e in P)==1032
i=[];f=[]
for k,(n,s,e) in enumerate(P): i+=['-i',W+n+'.mp4']; f.append(f'[{k}:v]trim=start_frame={s}:end_frame={e},setpts=PTS-STARTPTS[v{k}]')
subprocess.run(['ffmpeg','-v','error','-y',*i,'-filter_complex',';'.join(f)+';'+''.join(f'[v{k}]' for k in range(len(P)))+f'concat=n={len(P)}:v=1,fps=30[v]','-map','[v]','-c:v','libx264','-crf','10','-preset','veryfast','-pix_fmt','yuv420p',W+'raw.mp4'],check=True)
print(subprocess.run(['ffprobe','-v','error','-count_frames','-select_streams','v','-show_entries','stream=nb_read_frames','-of','csv=p=0',W+'raw.mp4'],capture_output=True,text=True).stdout)
