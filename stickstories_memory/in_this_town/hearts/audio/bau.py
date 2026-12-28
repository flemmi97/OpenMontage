# Zeilen setzen -> vo.wav, BHWords.ts  (30 fps)
import json,subprocess,re,os,numpy as np,soundfile as sf
from scipy import signal as ss
H=os.path.dirname(os.path.abspath(__file__)); SR=48000; fr=1600; T=576
# Datei, Startbild, Sprecher, Woerter
P=[('n01_a', 3, '', 'In this town, your clock counts every HEART in your room.'), ('n02_a', 101, '', "Mine says TWO... and I'm ALONE!"), ('n03_b', 200, '', "Oh! It's just my dog."), ('n04_a', 286, '', '...Or not.'), ('n05_a', 346, '', 'Nobody UNDER my bed...'), ('n06_a', 398, '', "It's not UNDER my bed... It IS my bed!")]
from faster_whisper import WhisperModel
M=WhisperModel('small.en',compute_type='int8',cpu_threads=4); FIX=json.load(open(H+'/fix.json')) if os.path.exists(H+'/fix.json') else {}
def load(n): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{H}/../raw/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
out=np.zeros(T*fr); W=[]
for n,at,who,txt in P:
    x=load(n); e=np.array([np.sqrt(np.mean(x[i:i+480]**2)) for i in range(0,len(x)-480,480)]); on=np.where(e>.03)[0]; s=max(0,on[0]*480-480); t=min(len(x),(on[-1]+5)*480); y=x[s:t].copy(); y[-960:]*=np.linspace(1,0,len(y[-960:]))
    if n=='n03_b': y=np.concatenate([y[:int(12*SR/30)],y[int(27*SR/30):]])
    y*=(0.12 if n=='11_B' else 0.13 if n=='08_c' else 0.17)/np.sqrt(np.mean(y[np.abs(y)>.02]**2))
    if who=='r':  # Schatten: leichter Hall/Verdopplung, damit sie anders klingen als Menschen
        z=np.concatenate([y,np.zeros(int(.12*SR))]); w=z.copy()
        for d,g in((.028,.35),(.061,.22),(.097,.12)): k=int(d*SR); w[k:]+=g*z[:-k]
        y=w*0.9
    i=at*fr; assert i+len(y)<=len(out)+4000,(n,i+len(y)-len(out)); y=y[:len(out)-i]; out[i:i+len(y)]+=y
    if txt=='-': print(n,at,'Ende',round(at+(t-s)/fr)); continue
    ws=txt.split(); g,_=M.transcribe(f'{H}/../raw/{n}.mp3',word_timestamps=True,beam_size=3); A=[w for q in g for w in q.words]; A=[a for a in A if re.search(r'\w',a.word)]
    if n=='xx': A=[a for a in A if 'ugh' not in a.word.lower()]
    st=FIX.get(n) or [max(0,round((a.start-s/SR)*30)) for a in A]
    en=len(y)/fr; print(n,at,'Ende',round(at+en),len(ws),len(st),[a.word for a in A],st,'E',[int(100*np.sqrt(np.mean(x[s+k*fr:s+(k+1)*fr]**2))) for k in range(int(en))])
    if len(st)!=len(ws): st=[round(k*en/len(ws)) for k in range(len(ws))]; print('   !! Woerter gleichmaessig verteilt')
    for k,w in enumerate(ws): b=at+st[k]; c=at+(st[k+1] if k+1<len(ws) else round(en)); L=[int(100*np.sqrt(np.mean(y[q*fr:(q+1)*fr]**2))) if (q+1)*fr<=len(y) else 0 for q in range(b-at,c-at)]; c=next((b+q for q in range(3,len(L)-5) if max(L[q:q+6])<4),c); W.append([w,b,max(b+2,c-1),(who[k] if len(who)>1 else who)])
sf.write(H+'/vo_roh.wav',np.clip(out,-1,1),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i',H+'/vo_roh.wav','-af','acompressor=threshold=-22dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5','-ar','48000','-ac','1',H+'/vo.wav'],check=True)
open('/home/user/OpenMontage/remotion-composer/projects/phone/BHWords.ts','w').write(f'// Zwei Herzen: Wortzeiten (Bilder), leer = Max\nexport const BH_T = {T};\nexport const HW: [string, number, number, string][] = {json.dumps(W)};\n')
