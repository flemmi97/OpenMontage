# setzt Abschnitte + nachgerenderte Bereiche zu raw.mp4 zusammen
import subprocess
W='/tmp/claude-0/s/756142612128/scratchpad/full/'; T=1537
S=[(0,191),(192,383),(384,575),(576,767),(768,959),(960,1151),(1152,1343),(1344,1536)]; F=[("v3",139,212),("v3",213,286),("v3",559,562),("v3",800,851),("v3",896,932),("v3",1002,1040)]
CUT=[]
own=[None]*T; 
for a,b in S:
    for f in range(a,min(b+1,T)): own[f]=(f'seg_v2_{a}-{b}',a)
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
for i,(n,s,e) in enumerate(parts): inp+=['-i',W+n+'.mp4']; fl.append(f'[{i}:v]trim=start_frame={s}:end_frame={e},tpad=stop_mode=clone:stop=2,setpts=N/30/TB,trim=end_frame={e-s}[v{i}]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fl)+';'+''.join(f'[v{i}]' for i in range(len(parts)))+f'concat=n={len(parts)}:v=1,setpts=N/30/TB[v]','-map','[v]','-r','30','-c:v','libx264','-crf','10','-preset','veryfast','-pix_fmt','yuv420p',W+'raw.mp4'],check=True)
print(parts); print(len(parts),'Teile'); print(subprocess.run(['ffprobe','-v','error','-count_frames','-select_streams','v','-show_entries','stream=nb_read_frames,width,height','-of','csv=p=0',W+'raw.mp4'],capture_output=True,text=True).stdout)
