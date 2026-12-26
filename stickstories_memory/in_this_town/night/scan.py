import subprocess,numpy as np,re,json
L='/tmp/claude-0/s/440889570514/scratchpad/br/'
W,H=90,160
raw=subprocess.run(['ffmpeg','-v','error','-i',__import__('sys').argv[1],'-vf',f'scale={W}:{H}','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
v=np.frombuffer(raw,np.uint8).reshape(-1,H,W).astype(np.float32)
cuts=[int(b) for a,b in re.findall(r'\["(\w+)", (\d+)\]',re.search(r'const SH[^=]*=(.*?);',open('/home/user/OpenMontage/remotion-composer/projects/phone/NightEp.tsx').read(),re.S).group(1))]+[612,664]
d=np.abs(v[1:]-v[:-1]).mean((1,2)); n=len(v); out=[]
for i in range(1,n-1):
    if i in cuts or i+1 in cuts: continue
    # single-frame pop: differs from both neighbours while they agree
    s=np.abs(v[i+1]-v[i-1]).mean()
    if min(d[i-1],d[i])>1.6*s+1.2: out.append((i,round(float(d[i-1]),1),round(float(d[i]),1),round(float(s),1)))
print('blitz',len(out),out[:40])
j=[]
for i in range(3,n-3):
    if any(abs(i-c)<1 for c in cuts): continue
    nb=[d[k-1] for k in range(i-3,i+4) if k!=i and k not in cuts]
    if d[i-1]>3.2*np.median(nb)+4: j.append((i,round(float(d[i-1]),1),round(float(np.median(nb)),1)))
print('sprung',len(j),j)
low={}
for m in re.finditer(r'GROUND (\d+) (\w+) (\{.*?\}) FLOAT',''.join(open(f,errors='ignore').read() for f in __import__('glob').glob(__import__('sys').argv[2]+'/s*.log'))):
    for k,x in json.loads(m[3]).items():
        if x<-0.03: low.setdefault((m[2],k),[]).append((int(m[1]),x))
print('eingesunken',{str(k):(len(a),min(a,key=lambda q:q[1])) for k,a in low.items()})
