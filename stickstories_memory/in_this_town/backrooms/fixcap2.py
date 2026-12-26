# captions that start inside a pause: move to the frame where the voice really starts (needs >= 3 silent frames before)
import re,subprocess,numpy as np
P='/home/user/OpenMontage/remotion-composer/projects/phone/BackWords.ts'; s=open(P).read()
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/vo.wav','-ac','1','-ar','30000','-f','s16le','-'],capture_output=True).stdout,np.int16).astype(float)
e=np.array([np.sqrt((v[i*1000:(i+1)*1000]**2).mean()) for i in range(len(v)//1000)]); q=e<350
W=[(m.start(),m.end(),m.group(1),int(m.group(2)),int(m.group(3))) for m in re.finditer(r'\["((?:[^"\\]|\\.)*)", (\d+), (\d+)\]',s)]
out=s; ch=[]
for k,(a,b,w,st,en) in reversed(list(enumerate(W))):
    lim=min(st+22,(W[k+1][3] if k+1<len(W) else len(e))-1); new=None
    for f in range(st+2,min(lim,len(e))):
        if not q[f] and q[max(0,f-3):f].all(): new=f
    if new and new-st>=4: ch.append((w,st,new)); out=out[:a]+f'["{w}", {new}, {max(en,new+4)}]'+out[b:]
open(P,'w').write(out); print(len(W),ch[::-1])
