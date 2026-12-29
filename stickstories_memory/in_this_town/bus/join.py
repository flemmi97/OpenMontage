# setzt Abschnitte + nachgerenderte Bereiche zu raw.mp4 zusammen
import subprocess
W='/tmp/claude-0/s/756142612128/scratchpad/sb/'; T=1834
S=[(0, 130), (131, 261), (262, 392), (393, 523), (524, 654), (655, 785), (786, 916), (917, 1047), (1048, 1178), (1179, 1309), (1310, 1440), (1441, 1571), (1572, 1702), (1703, 1833)]; F=[('v2',126,189),('v2',306,445),('v2',446,577),('v2',578,639),('v2',744,823),('v2',924,1049),('v2',1050,1161),('v2',1162,1226),('v2',1280,1363),('v2',1364,1477),('v2',1478,1542),('v2',1720,1833),('v3',700,743),('v3',884,923),('v3',990,1097),('v3',1227,1279),('v3',1364,1477),('v3',1543,1612)]
from cut import CUT
own=[None]*T; 
for a,b in S:
    for f in range(a,min(b+1,T)): own[f]=(f'seg_v1_{a}-{b}',a)
for t,a,b in F:
    for f in range(a,b+1): own[f]=(f'seg_{t}_{a}-{b}',a)
parts=[];s=0
for f in range(1,T+1):
    if f==T or own[f]!=own[s]:
        n,a=own[s]; k=[g for g in range(s,f) if not any(c<=g<d for c,d in CUT)]; i=0
        for j in range(1,len(k)+1):
            if j==len(k) or k[j]!=k[j-1]+1: parts.append((n,k[i]-a,k[j-1]+1-a)); i=j
        s=f
assert sum(e-s for _,s,e in parts)==T-sum(b-a for a,b in CUT)
inp=[];fl=[]
for i,(n,s,e) in enumerate(parts): inp+=['-i',W+n+'.mp4']; fl.append(f'[{i}:v]trim=start_frame={s}:end_frame={e},setpts=PTS-STARTPTS[v{i}]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fl)+';'+''.join(f'[v{i}]' for i in range(len(parts)))+f'concat=n={len(parts)}:v=1,fps=30[v]','-map','[v]','-c:v','libx264','-crf','10','-preset','veryfast','-pix_fmt','yuv420p',W+'raw.mp4'],check=True)
print(len(parts),'Teile'); print(subprocess.run(['ffprobe','-v','error','-count_frames','-select_streams','v','-show_entries','stream=nb_read_frames,width,height','-of','csv=p=0',W+'raw.mp4'],capture_output=True,text=True).stdout)
