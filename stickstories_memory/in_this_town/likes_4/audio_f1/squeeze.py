import sys,numpy as np,soundfile as sf
inp,out,th,keep=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4])
a,sr=sf.read(inp); h=int(0.01*sr)
rms=np.array([np.sqrt((a[i:i+h]**2).mean()+1e-12) for i in range(0,len(a),h)])
db=20*np.log10(rms); q=db<th
runs=[];i=0
while i<len(q):
  if q[i]:
    j=i
    while j<len(q) and q[j]: j+=1
    if (j-i)*0.01>keep+0.05: runs.append((i*h,j*h))
    i=j
  else: i+=1
segs=[];p=0;f=int(0.01*sr);saved=0
for s,e in runs:
  half=int(keep*sr/2); segs.append(a[p:s+half]); p=e-half; saved+=(e-s)/sr-keep
segs.append(a[p:])
o=segs[0]
for s in segs[1:]:
  r=np.linspace(1,0,f); o=np.concatenate([o[:-f],o[-f:]*r+s[:f]*(1-r),s[f:]])
sf.write(out,o,sr); print(len(runs),"pauses, saved",round(saved,1),"s ->",round(len(o)/sr,1))
