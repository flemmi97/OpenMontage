# Zeilen setzen -> vo.wav, SDWords.ts  (30 fps)
import json,subprocess,re,os,numpy as np,soundfile as sf
from scipy import signal as ss
H=os.path.dirname(os.path.abspath(__file__)); SR=48000; fr=1600; T=1088
# Datei, Startbild, Sprecher, Woerter
P=[('01_b',0,'','In this town, your shadow can TALK!'),('02_a',72,'g','She cheats at BINGO!'),('03_a',138,'p','The mustache is FAKE!'),('04_a',208,'','Wait. Mine\'s... whispering?'),('05_a',285,'s','Max. Count the SHADOWS.'),('06_c',357,'','One... TWO?!'),('07_b',416,'s','That one\'s not ME.'),('08_b',462,'h','Uh, hi!'),('09_b',511,'','RUN! It\'s ATTACHED! Hit the LIGHTS!'),('10_a',612,'h','Still here.'),('11_a',652,'','What do you WANT?!'),('12_a',697,'h','My kid moved away. Can I stay?'),('13_b',794,'','Fine. TWO shadows.'),('14_c',874,'s','Uh, Max? Who\'s the THIRD one?'),('15_a',1025,'','Quick! Count YOURS! Because...')]
from faster_whisper import WhisperModel
M=WhisperModel('small.en',compute_type='int8',cpu_threads=4); FIX=json.load(open(H+'/fix.json')) if os.path.exists(H+'/fix.json') else {}
def load(n): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{H}/../raw/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
out=np.zeros(T*fr); W=[]
for n,at,who,txt in P:
    x=load(n); e=np.array([np.sqrt(np.mean(x[i:i+480]**2)) for i in range(0,len(x)-480,480)]); on=np.where(e>.03)[0]; s=max(0,on[0]*480-480); t=min(len(x),(on[-1]+5)*480); y=x[s:t].copy(); y[-960:]*=np.linspace(1,0,len(y[-960:]))
    y*=0.17/np.sqrt(np.mean(y[np.abs(y)>.02]**2))
    if who in('s','h','g','p'):  # Schatten: leichter Hall/Verdopplung, damit sie anders klingen als Menschen
        z=np.concatenate([y,np.zeros(int(.12*SR))]); w=z.copy()
        for d,g in((.028,.35),(.061,.22),(.097,.12)): k=int(d*SR); w[k:]+=g*z[:-k]
        y=w*0.9
    i=at*fr; assert i+len(y)<=len(out)+4000,(n,i+len(y)-len(out)); y=y[:len(out)-i]; out[i:i+len(y)]+=y
    ws=txt.split(); g,_=M.transcribe(f'{H}/../raw/{n}.mp3',word_timestamps=True,beam_size=3); A=[w for q in g for w in q.words]; A=[a for a in A if re.search(r'\w',a.word)]
    if n=='13_b': A=[a for a in A if 'ugh' not in a.word.lower()]
    st=FIX.get(n) or [max(0,round((a.start-s/SR)*30)) for a in A]
    en=(t-s)/fr; print(n,at,'Ende',round(at+en),len(ws),len(st),[a.word for a in A],st,'E',[int(100*np.sqrt(np.mean(x[s+k*fr:s+(k+1)*fr]**2))) for k in range(int(en))])
    if len(st)!=len(ws): st=[round(k*en/len(ws)) for k in range(len(ws))]; print('   !! Woerter gleichmaessig verteilt')
    for k,w in enumerate(ws): b=at+st[k]; c=at+(st[k+1] if k+1<len(ws) else round(en)); W.append([w,b,max(b+2,c-1),who])
sf.write(H+'/vo_roh.wav',np.clip(out,-1,1),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i',H+'/vo_roh.wav','-af','acompressor=threshold=-22dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5','-ar','48000','-ac','1',H+'/vo.wav'],check=True)
open('/home/user/OpenMontage/remotion-composer/projects/phone/SDWords.ts','w').write(f'// Your shadow can TALK: Wortzeiten (Bilder), Sprecher leer=Max, g/p/s/h = Schatten von Oma/Peters/Max, gehoernter\nexport const SD_T = {T};\nexport const SW: [string, number, number, string][] = {json.dumps(W)};\n')
