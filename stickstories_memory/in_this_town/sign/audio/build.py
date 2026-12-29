# joins takes with fixed gaps, caps long silent gaps inside a take (only silence is cut), writes SignWords.ts: TK (start,end per take) + HW (word,start,end,speaker)
import subprocess,json,re,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
G=dict(zip(range(1,14),[4,10,6,8,8,10,6,6,8,10,10,10,10])); TAIL=54
USE={'03':'b','04':'b','06':'b','08':'b','09':'b','10':'b','11':'b','13':'b'}; sr=48000; L=[l.split(' ',2) for l in open('../tts.txt').read().strip().split('\n')]
m=WhisperModel('small.en',compute_type='int8',cpu_threads=4); o=np.zeros(sr*330,np.float32); H=[]; TK={}; t=0; rep=[]
FX=json.load(open('fix.json')) if __import__('os').path.exists('fix.json') else {}
for i,s,txt in L:
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f"raw/{i}_{USE.get(i,'a')}.mp3",'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    lv=lambda a:np.array([20*np.log10(np.sqrt((a[k*480:(k+1)*480]**2).mean()+1e-9)) for k in range(len(a)//480)])
    d=lv(a); on=np.where(d>-38)[0]; r=np.where(d[on[-1]:on[-1]+30]>-60)[0]; a=a[max(0,on[0]-2)*480:min(len(d),on[-1]+r[-1]+4)*480].copy()
    d=lv(a); q=d<-40; k=0; keep=[]; p0=0
    while k<len(q):
        if q[k]:
            j=k
            while j<len(q) and q[j]: j+=1
            if j-k>(44 if i in('10','13') else 28) and k>5 and j<len(q)-5: h=21 if i in('10','13') else 13; c0=k+h; c1=j-h+1; keep.append(a[p0*480:c0*480]); p0=c1
            k=j
        else: k+=1
    keep.append(a[p0*480:]); keep=[x.copy() for x in keep]
    for n in range(len(keep)-1): keep[n][-240:]*=np.linspace(1,0,240); keep[n+1][:240]*=np.linspace(0,1,240)
    a=np.concatenate(keep); rms=np.sqrt((a[np.abs(a)>0.01]**2).mean()); a*=min(2.2,0.13/rms); a[-1500:]*=np.linspace(1,0,1500)
    d=lv(a); q=d<-36; g=[]; k=0
    while k<len(q):
        if q[k]:
            j=k
            while j<len(q) and q[j]: j+=1
            if j-k>=8: g.append((k/100,j/100))
            k=j
        else: k+=1
    t+=G[int(i)]; W=re.sub(r'\[.*?\]','',txt).replace('...','').split(); W=[w for w in W if w.strip()]
    x=np.interp(np.arange(0,len(a),3),np.arange(len(a)),a).astype(np.float32); w=[z for sg in m.transcribe(x,language='en',word_timestamps=True,initial_prompt=' '.join(W))[0] for z in sg.words]
    # align by text, interpolate the missing words
    import difflib; n=lambda s:re.sub('[^a-z0-9]','',s.lower()); st=[None]*len(W)
    for A,B,k in difflib.SequenceMatcher(None,[n(z) for z in W],[n(z.word) for z in w],autojunk=False).get_matching_blocks():
        for c in range(k): st[A+c]=w[B+c].start
    miss=[W[c] for c in range(len(W)) if st[c] is None]; st[0]=0.02; e=len(a)/sr
    for c in range(len(W)):
        if st[c] is None:
            j=next((z for z in range(c,len(W)) if st[z] is not None),None); hi=st[j] if j else e; n2=(j or len(W))-c+1; st[c]=st[c-1]+(hi-st[c-1])/n2
    st=[next((E for b,E in g if b-0.12<=z<E and E-b<0.6),z) for z in st]; F=[int(round(t+z*30)) for z in st]
    for k,v in FX.get(i,{}).items(): F[int(k)]=t+v
    p=int(t/30*sr); o[p:p+len(a)]+=a; end=t+int(e*30); TK[i]=[t,end]
    for k,z in enumerate(W): H.append([z,F[k],F[k+1] if k+1<len(F) else end,s])
    rep.append((i,s,t,end,'missing '+str(miss) if miss else '')); t=end
T=t+TAIL; o=o[:int(T/30*sr)]; sf.write('cat.wav',o,sr); subprocess.run('ffmpeg -loglevel error -y -i cat.wav -af highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5 -ar 48000 vo.wav && rm cat.wav',shell=True)
open('/home/user/OpenMontage/remotion-composer/projects/phone/SignWords.ts','w').write(f'export const SG_T = {T};\nexport const TK: Record<string, [number, number]> = {json.dumps(TK)};\nexport const HW: [string, number, number, string][] = {json.dumps(H)};\n')
json.dump(dict(T=T,TK=TK,H=H),open('words.json','w')); print('T',T,round(T/30,1),'s'); print('\n'.join(' '.join(map(str,r)) for r in rep))
bad=[(a[0],a[1],b[1]) for a,b in zip(H,H[1:]) if b[1]<=a[1]]; print('order problems',bad)
