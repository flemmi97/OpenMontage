# jedes 2. Bild eines Abschnitts als Bogen (12x4)
import sys,subprocess,numpy as np
from PIL import Image,ImageDraw
v,a0=sys.argv[1],int(sys.argv[2]); w,h=170,302
r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',v,'-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,w,3)
print(a0,len(r)); n=60; c=12
for p,i in enumerate(range(0,len(r),n*3)):
    s=Image.new('RGB',(w*c,h*5)); d=ImageDraw.Draw(s)
    for k,j in enumerate(range(i,min(len(r),i+n*3),3)): s.paste(Image.fromarray(r[j]),((k%c)*w,(k//c)*h)); d.text(((k%c)*w+3,(k//c)*h+3),str(a0+j),fill='yellow',stroke_width=1,stroke_fill='black')
    s.save(f'/tmp/claude-0/s/756142612128/scratchpad/full/fs_{a0+i:04d}.jpg',quality=82)
