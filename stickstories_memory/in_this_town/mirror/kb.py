import subprocess,numpy as np,sys
from PIL import Image,ImageDraw
w,h=200,356
for q in sys.argv[1:]:
    n=q.split('/'); a=int(n[-1].split('_')[2].split('-')[0]); r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',q,'-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,w,3)
    s=Image.new('RGB',(w*10,h*5)); d=ImageDraw.Draw(s)
    for k,j in enumerate(range(0,len(r),3)):
        if k<50: s.paste(Image.fromarray(r[j]),((k%10)*w,k//10*h)); d.text(((k%10)*w+3,k//10*h+3),str(a+j),fill='yellow',stroke_width=1,stroke_fill='black')
    s.save(f'k_{a:04d}.jpg',quality=85)
