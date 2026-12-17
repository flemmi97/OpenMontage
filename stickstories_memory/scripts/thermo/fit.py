import sys, numpy as np, soundfile as sf, subprocess
from faster_whisper import WhisperModel
m=WhisperModel('small.en',compute_type='int8')
KEEP={'enough.':0.9,'time.':0.8,'stay.':0.7,'shade.':0.7,'sun.':0.6,'greeks.':0.6,'fall.':0.6,'fall,':0.6}
for f in sys.argv[1:]:
    b=f.rsplit('.',1)[0]; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-ac','1','-ar','24000',b+'_m.wav'])
    x,sr=sf.read(b+'_m.wav'); s,_=m.transcribe(b+'_m.wav',word_timestamps=True)
    ws=[w for seg in s for w in seg.words]; out=[]; pos=0
    for k in range(len(ws)-1):
        g=ws[k+1].start-ws[k].end; tgt=KEEP.get(ws[k].word.strip().lower(),0.45)
        if g>tgt+0.05: c=(ws[k].end+ws[k+1].start)/2; r=g-tgt; a,bb=int((c-r/2)*sr),int((c+r/2)*sr); out.append(x[pos:a]); pos=bb
    out.append(x[pos:int((ws[-1].end+0.4)*sr)]); y=np.concatenate(out); sf.write(b+'_fit.wav',y,sr)
    d=len(y)/sr; print(f,round(len(x)/sr,1),'->',round(d,2),'atempo needed',round(max(1,d/56.9),3)); print('  ',' '.join(w.word for w in ws))
