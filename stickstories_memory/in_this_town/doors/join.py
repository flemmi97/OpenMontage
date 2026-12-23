import subprocess
W='/tmp/claude-0/s/756142612128/scratchpad/dr/'
S=[(0,465),(466,887),(888,1411),(1412,1956),(1957,2408),(2409,2795)]; F=[(846,864),(1338,1356)]
parts=[]
for a,b in S:
    p=a
    for x,y in F:
        if a<=x<=b: parts+=[(f'seg/{a}-{b}',p-a,x-a),(f'fix/{x}-{y}',0,y-x+1)]; p=y+1
    parts.append((f'seg/{a}-{b}',p-a,b-a+1))
assert sum(e-s for _,s,e in parts)==2796
inp=[];fl=[]
for i,(n,s,e) in enumerate(parts): inp+=['-i',W+n+'.mp4']; fl.append(f'[{i}:v]trim=start_frame={s}:end_frame={e},setpts=PTS-STARTPTS[v{i}]')
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(fl)+';'+''.join(f'[v{i}]' for i in range(len(parts)))+f'concat=n={len(parts)}:v=1,fps=30[v]','-map','[v]','-c:v','libx264','-crf','10','-preset','veryfast','-pix_fmt','yuv420p',W+'raw.mp4'],check=True)
