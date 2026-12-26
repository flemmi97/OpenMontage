import json,re,numpy as np,subprocess
A='/home/user/OpenMontage/stickstories_memory/in_this_town/backrooms/audio/vo.wav'
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',A,'-ac','1','-ar','24000','-f','f32le','-'],capture_output=True).stdout,np.float32)
n=len(x)//800; r=20*np.log10(np.sqrt((x[:n*800].reshape(n,800)**2).mean(1))+1e-6)
t=open('/home/user/OpenMontage/remotion-composer/projects/phone/BackWords.ts').read()
W=[(a,int(b),int(c)) for a,b,c in re.findall(r'\["((?:[^"\\]|\\.)*)", ?(\d+), ?(\d+)\]',t)]; print(len(W))
for i,(w,a,b) in enumerate(W):
    q=r[a:min(a+4,n)]
    if q.max()<-38:
        k=a
        while k<n and r[k]<-34: k+=1
        print('early',i,w,a,'-> voice at',k)
print('--- word starts in the tail of the word before')
for i,(w,a,b) in enumerate(W):
    k=a
    while k<min(a+6,n) and r[k]>=-40: k+=1
    if k<a+6:
        j=k
        while j<n and r[j]<-34: j+=1
        if j-k>=3 and j-a>4: print(w,a,'-> voice at',j)
