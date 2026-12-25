# Fassung X: Stimmen der Nebenfiguren einsetzen, Zeit einfuegen -> vo_x.wav + FXWords.ts
import json,subprocess,numpy as np,soundfile as sf,re,os
H=os.path.dirname(os.path.abspath(__file__)); SR=48000; fr=SR//30
a,_=sf.read(H+'/../audio/vo.wav')
# (f-Start, f-Ende, F-Start): Einstellungen, verlaengert um 11/8/10/26 Bilder
SEG=[(0,170,0),(170,229,181),(229,908,248),(908,988,937),(988,1240,1043)]; T=1295
def F(f):
    for s,e,q in SEG:
        if s<=f<e: return q+f-s
    return T
out=np.zeros(T*fr); MUTE=[(127,170),(199,229),(278,303),(333,356),(389,414),(494,521)]
b=a.copy()
for s,e in MUTE: b[s*fr:e*fr]=0
for s,e,q in SEG: out[q*fr:(q+e-s)*fr]=b[s*fr:e*fr]
ref=np.sqrt(np.mean(a[np.abs(a)>0.02]**2))
def load(n):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{H}/raw/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def trim(x):
    e=np.array([np.sqrt(np.mean(x[i:i+480]**2)) for i in range(0,len(x)-480,480)]); on=np.where(e>0.035*1.0)[0]; s,t=max(0,on[0]*480-480),min(len(x),(on[-1]+4)*480); y=x[s:t].copy(); n=480; y[-n:]*=np.linspace(1,0,n); return y,s/SR
from scipy import signal as ss
from faster_whisper import WhisperModel
M=WhisperModel('small.en',compute_type='int8',cpu_threads=3)
# Datei, Startbild (F), Sprecher, Woerter
V=[('gma2_f',127,'g',['Four','thousand','miles!']),('pet1_b',211,'p',['Nine','hundred!']),('ph_scan_b',276,'h',['Scanning.']),('ph6_b',300,'h',['Six','feet.']),('ph6_b',354,'h',['Six','feet.']),('ph6_b',410,'h',['Six','feet.']),('ph3_i',515,'h',['Three','feet.']),('mon_uh_g',911,'m',['Uh,','hi!']),('mon_no_f',1013,'m',['Not','me!'])]
W=[]
for n,at,who,ws in V:
    y,off=trim(load(n)); y=y*ref/np.sqrt(np.mean(y[np.abs(y)>0.02]**2))
    if who=='h': y=ss.sosfilt(ss.butter(2,[190,10000],'band',fs=SR,output='sos'),y)*1.15; d=int(.045*SR); z=np.pad(y,(0,d)); z[d:]+=0.18*y; y=z
    y=np.clip(y,-.95,.95); i=at*fr; assert i+len(y)<=len(out); out[i:i+len(y)]+=y; end=at+len(y)/fr
    s,_=M.transcribe(f'{H}/raw/{n}.mp3',word_timestamps=True,beam_size=3); A=[(w.word.strip(),w.start-off,w.end-off) for g in s for w in g.words]; print(n,at,round(end,1),A)
    # Wortanfaenge: Energieminima zwischen den Woertern werden von Hand geprueft (TW)
    TW=json.load(open(H+'/tw.json')) if os.path.exists(H+'/tw.json') else {}
    t=TW.get(n) or [k*(end-at)/len(ws)/30 for k in range(len(ws))]
    st=[at+round(q*30) for q in t]+[round(end)]
    W+=[[w,st[k],max(st[k]+2,st[k+1]-1),who] for k,w in enumerate(ws)]
src=open('/home/user/OpenMontage/remotion-composer/projects/phone/FTWords.ts').read(); MW=json.loads(re.search(r'\[\]\s*= (\[.*\]);',src)[1])
for w,s,e in MW:
    if any(x<=s<y for x,y in MUTE): continue
    W.append([w,F(s),F(s)+e-s,''])
W.sort(key=lambda q:q[1]); print(' '.join(f'{w}@{s}{c}' for w,s,e,c in W))
sf.write(H+'/vo_x.wav',np.clip(out,-1,1),SR)
open('/home/user/OpenMontage/remotion-composer/projects/phone/FXWords.ts','w').write(f'// Fassung X (eigene Stimmen): Wortzeiten in Bildern, Sprecher g/p/h/m, leer = Max\nexport const FX_T = {T};\nexport const XW: [string, number, number, string][] = {json.dumps(W)};\n')
