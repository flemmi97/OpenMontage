# findet Einzelbild-Blitzer (helle Flecken nur in EINEM Bild, z. B. Glanz-Ausreisser): python3 blitz.py <video>
import subprocess,sys,numpy as np
from scipy import ndimage as nd
w,h=540,960; p=subprocess.Popen(['ffmpeg','-v','error','-i',sys.argv[1],'-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','gray','-'],stdout=subprocess.PIPE); B=[]; n=0
while True:
    d=p.stdout.read(w*h)
    if len(d)<w*h: break
    B.append(np.frombuffer(d,np.uint8).reshape(h,w).astype(np.int16)); n+=1
    if len(B)==3:
        a,b,c=B; x=nd.uniform_filter((b-np.maximum(nd.maximum_filter(a,9),nd.maximum_filter(c,9))).astype(float),5)
        x=np.where(nd.uniform_filter(np.abs(a-c).astype(float),31)<5,x,0)  # Umgebung muss davor und danach gleich sein
        L,k=nd.label(x>25); g=nd.sum(x>25,L,range(1,k+1)) if k else [0]
        if max(g)>150: y,q=np.unravel_index(x.argmax(),x.shape); print('Bild',n-2,'Staerke',round(x.max()),'bei',q*2,y*2,'Pixel',int((x>25).sum()))
        B.pop(0)
print(n,'Bilder')
