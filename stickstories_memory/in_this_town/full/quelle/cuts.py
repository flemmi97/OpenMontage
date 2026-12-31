import re,subprocess,numpy as np
from PIL import Image,ImageDraw
t=open('/home/user/OpenMontage/remotion-composer/projects/phone/NF.tsx').read(); C=[int(x) for x in re.findall(r'\["[A-Z]+", (\d+)\]',t[t.index('export const SH'):t.index('const shotAt')])]
w,h=180,320; r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','/tmp/claude-0/s/756142612128/scratchpad/full/raw.mp4','-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,w,3); T=len(r); print(T)
s=Image.new('RGB',(w*10,h*5)); d=ImageDraw.Draw(s)
for i,c in enumerate(C):
    for q,f in enumerate((c-1 if c else T-1,c)): x=(i%5)*2*w+q*w; y=(i//5)*h; s.paste(Image.fromarray(r[f]),(x,y)); d.text((x+3,y+3),str(f),fill='yellow',stroke_width=1,stroke_fill='black')
s.save('/tmp/claude-0/s/756142612128/scratchpad/full/cuts.jpg',quality=88)
