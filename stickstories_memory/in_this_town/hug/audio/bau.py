# Zeilen setzen -> vo.wav, HGWords.ts  (30 fps)
import json,subprocess,re,os,numpy as np,soundfile as sf
from scipy import signal as ss
H=os.path.dirname(os.path.abspath(__file__)); SR=48000; fr=1600; T=0
# Datei, Startbild, Sprecher, Woerter
TX=[("NEVER hug your mom... when she hits ONE!",5),("This morning, everyone in town got a NUMBER. We all thought: that's how many hugs you have LEFT.",12),("So the whole town... stopped TOUCHING.",16),("My dad had PLENTY. 1,460. My mom... had ONE.",26),("So I RAN. I was NOT going to use up my LAST one!",18),("I hid at old Mister Reed's. And above his mom's empty chair... there was still a NUMBER.",18),("FORTY years. That's when he hugged her for the LAST time.",24),("It's not how many hugs are LEFT... It's how many DAYS since the LAST one.",24),("Mom's ONE... was just YESTERDAY.",22),("ZERO.",66),("Then... I looked at my DAD.",54)]
# Datei, Pause davor (Bilder), Text
MAXP={'n01_a':8,'n02_a':14,'n03_a':9,'n04_a':22,'n05_a':14,'n06_a':16,'n07_a':14,'n08_a':18,'n09_a':14,'n11_a':16}
from faster_whisper import WhisperModel
M=WhisperModel('small.en',compute_type='int8',cpu_threads=4); FIX=json.load(open(H+'/fix.json')) if os.path.exists(H+'/fix.json') else {}
def load(n): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{H}/../raw/{n}.mp3','-af','atempo=1.0','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
T=2400; out=np.zeros(T*fr); W=[]; cur=0; who=''; TB=[]
for q0,(txt,gap) in enumerate(TX):
    n=f'n{q0+1:02d}_a'; at=cur+gap
    x=load(n); e=np.array([np.sqrt(np.mean(x[i:i+480]**2)) for i in range(0,len(x)-480,480)]); on=np.where(e>.03)[0]; s=max(0,on[0]*480-480); t=min(len(x),(on[-1]+5)*480); y=x[s:t].copy(); y[-960:]*=np.linspace(1,0,len(y[-960:]))
    # Pausen kuerzen: stille Strecken laenger als mp Bilder werden auf mp gekuerzt
    mp=MAXP.get(n,5); lv=np.array([np.sqrt(np.mean(y[k*fr:(k+1)*fr]**2)) for k in range(len(y)//fr)]); keep=np.ones(len(y),bool); k=0
    while k<len(lv):
        if lv[k]<0.030:
            z=k
            while z<len(lv) and lv[z]<0.030: z+=1
            if z-k>mp and z<len(lv): keep[(k+mp//2)*fr:(z-(mp-mp//2))*fr]=False
            k=z
        else: k+=1
    y=y[keep]; sf.write('/tmp/claude-0/s/756142612128/scratchpad/hg/_t.wav',y,SR)
    y*=(0.12 if n=='11_B' else 0.13 if n=='08_c' else 0.17)/np.sqrt(np.mean(y[np.abs(y)>.02]**2))
    if who=='r':  # Schatten: leichter Hall/Verdopplung, damit sie anders klingen als Menschen
        z=np.concatenate([y,np.zeros(int(.12*SR))]); w=z.copy()
        for d,g in((.028,.35),(.061,.22),(.097,.12)): k=int(d*SR); w[k:]+=g*z[:-k]
        y=w*0.9
    i=at*fr; assert i+len(y)<=len(out)+4000,(n,i+len(y)-len(out)); y=y[:len(out)-i]; out[i:i+len(y)]+=y; q9=len(y)//fr
    while q9>1 and np.sqrt(np.mean(y[(q9-1)*fr:q9*fr]**2))<0.02: q9-=1
    cur=at+q9; cur=int(np.ceil(cur))
    if txt=='-': print(n,at,'Ende',round(at+(t-s)/fr)); continue
    ws=txt.split(); g,_=M.transcribe('/tmp/claude-0/s/756142612128/scratchpad/hg/_t.wav',word_timestamps=True,beam_size=3); A=[w for q in g for w in q.words]; A=[a for a in A if re.search(r'\w',a.word)]
    A=[a for a in A if not a.word.strip().startswith(',') and a.word.strip().lower()!='ah,']
    st=FIX.get(n) or [max(0,round(a.start*30)) for a in A]
    en=len(y)/fr; print(n,at,'Ende',round(at+en),len(ws),len(st),[a.word for a in A],st,'E',[int(100*np.sqrt(np.mean(y[k*fr:(k+1)*fr]**2))) for k in range(int(en))])
    if len(st)!=len(ws): st=[round(k*en/len(ws)) for k in range(len(ws))]; print('   !! Woerter gleichmaessig verteilt')
    for k,w in enumerate(ws): b=at+st[k]; c=at+(st[k+1] if k+1<len(ws) else round(en)); L=[int(100*np.sqrt(np.mean(y[q*fr:(q+1)*fr]**2))) if (q+1)*fr<=len(y) else 0 for q in range(b-at,c-at)]; c=next((b+q for q in range(3,len(L)-5) if max(L[q:q+6])<4),c); W.append([w,b,max(b+2,c-1),(who[k] if len(who)>1 else who)])
T=cur+190; out=out[:T*fr]; print('T',T); sf.write(H+'/vo_roh.wav',np.clip(out,-1,1),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i',H+'/vo_roh.wav','-af','acompressor=threshold=-22dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5','-ar','48000','-ac','1',H+'/vo.wav'],check=True)
open('/home/user/OpenMontage/remotion-composer/projects/phone/HGWords.ts','w').write(f'// Umarmung: Wortzeiten (Bilder), leer = Max\nexport const HG_T = {T};\nexport const KW: [string, number, number, string][] = {json.dumps(W)};\n')
