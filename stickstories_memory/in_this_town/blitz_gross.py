import subprocess,numpy as np,sys
w,h=54,96; p=subprocess.Popen(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE); F=np.frombuffer(p.stdout.read(),np.uint8).reshape(-1,h,w).astype(int); o=[]
for i in range(1,len(F)-1):
    a,b,c=F[i-1],F[i],F[i+1]; q=((np.minimum(b-a,b-c)>35)&(b>225)).sum()
    if q>6: o.append((i,int(q)))
print(sys.argv[1],o)
