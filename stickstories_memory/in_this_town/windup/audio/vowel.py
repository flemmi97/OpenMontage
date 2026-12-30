# F1 (Hz) every 20 ms: aʊ/aɪ start with F1 > 600, uː/ɪ stay below 480
import subprocess,numpy as np
from scipy.linalg import solve_toeplitz
def F(f,a,b):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',f,'-ac','1','-ar','10000','-f','f32le','-'],capture_output=True).stdout,np.float32); x=np.append(x[0],x[1:]-.95*x[:-1]); o=[]
    for k in range(0,len(x)-300,200):
        w=x[k:k+300]*np.hamming(300)
        if np.sqrt((w**2).mean())<.004: o.append('-'); continue
        r=np.correlate(w,w,'full')[299:310]; c=solve_toeplitz(r[:10]*np.r_[1.0001,np.ones(9)],r[1:11]); z=np.roots(np.r_[1,-c]); z=z[z.imag>.01]; q=sorted((np.angle(s)*5000/np.pi,-np.log(abs(s))*10000/np.pi) for s in z); q=[int(h) for h,bw in q if h>200 and bw<500]; o.append('/'.join(map(str,q[:2])))
    return ' '.join(o)
for n,a,b in(('02',5.3,5.68),('03',2.0,2.42),('04',2.2,2.5),('06',.66,.9),('18',1.5,1.85)): print(n,F(f'raw/{n}_a.mp3',a,b))
