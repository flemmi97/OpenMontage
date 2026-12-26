# Zeilen setzen -> vo.wav, KNWords.ts  (30 fps)
import json,subprocess,re,os,numpy as np,soundfile as sf
from scipy import signal as ss
H=os.path.dirname(os.path.abspath(__file__)); SR=48000; fr=1600; T=1112
# Datei, Startbild, Sprecher, Woerter
P=[('n01_a', 2, 'n', 'In this town, every door tells you when someone will KNOCK.'), ('n02_a', 106, 'n', "Grandma's? Three days."), ('n03_a', 144, 'n', "Mr. Peters'? Nine YEARS."), ('n04_a', 224, '', 'MINE? TEN SECONDS?!'), ('n05_a', 284, '', 'CHAIR!'), ('n06_a', 338, '', 'COUCH!'), ('n07_a', 382, '', 'Ugh... FRIDGE!'), ('n08_a', 501, '', 'Zero.'), ('n09_a', 528, '', 'Nothing. HA!'), ('n10_a', 616, '', "Wait. That's my CLOSET."), ('n11_a', 692, '', 'I just peeked inside. And it pulled me IN!'), ('n12_a', 784, '', 'Then outside, somebody laughed.'), ('n13_a', 860, '', "Wait. That's MY laugh."), ('n14_a', 916, 'n', 'I looked through the keyhole. My fridge. And... ME.'), ('n15_a', 1032, '', 'So I KNOCKED.')]
from faster_whisper import WhisperModel
M=WhisperModel('small.en',compute_type='int8',cpu_threads=4); FIX=json.load(open(H+'/fix.json')) if os.path.exists(H+'/fix.json') else {}
def load(n): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{H}/../raw/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
out=np.zeros(T*fr); W=[]
for n,at,who,txt in P:
    x=load(n); e=np.array([np.sqrt(np.mean(x[i:i+480]**2)) for i in range(0,len(x)-480,480)]); on=np.where(e>.03)[0]; s=max(0,on[0]*480-480); t=min(len(x),(on[-1]+5)*480); t=min(t,s+31*1600) if n=='06_a' else t; y=x[s:t].copy(); y=np.concatenate([y[:35*fr],y[39*fr:57*fr],y[62*fr:83*fr]]) if n=='n03_a' else y; y[-960:]*=np.linspace(1,0,len(y[-960:]))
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
y=load('n09_a'); y=y[int(23*fr):50*fr]; y=ss.sosfilt(ss.butter(4,750/(SR/2),'low',output='sos'),y); y*=0.13/np.sqrt(np.mean(y[np.abs(y)>.01]**2)); y[-800:]*=np.linspace(1,0,800); out[832*fr:832*fr+len(y)]+=y
sf.write(H+'/vo_roh.wav',np.clip(out,-1,1),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i',H+'/vo_roh.wav','-af','acompressor=threshold=-22dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5','-ar','48000','-ac','1',H+'/vo.wav'],check=True)
open('/home/user/OpenMontage/remotion-composer/projects/phone/KNWords.ts','w').write(f'// Es klopft: Wortzeiten (Bilder), leer = Max, g = Oma, x = falsche Oma, n = nur Erzaehler\nexport const KN_T = {T};\nexport const SW: [string, number, number, string][] = {json.dumps(W)};\n')
