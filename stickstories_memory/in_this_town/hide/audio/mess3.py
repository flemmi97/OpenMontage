import subprocess,numpy as np,librosa,glob,sys,os
from faster_whisper import WhisperModel
W=sys.argv[1]; M=WhisperModel('small.en',compute_type='int8',cpu_threads=4)
for p in sorted(glob.glob(W+'/n*.mp3')):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32); e=np.array([np.abs(x[i:i+533]).max() for i in range(0,len(x)-533,533)]); on=np.where(e>.04)[0]
    f,_,_=librosa.pyin(x,fmin=80,fmax=700,sr=16000,frame_length=1024); f=f[~np.isnan(f)]; g=np.diff(on)
    print(os.path.basename(p)[:-4],'Bilder',on[-1]-on[0],'Pausen',[int(v) for v in g if v>5],'Umfang',round(12*np.log2(np.percentile(f,95)/np.percentile(f,5)),1),int(np.median(f)),'|',' '.join(f'{w.word.strip()}@{round(w.start*30)-on[0]}' for s in M.transcribe(p,word_timestamps=True,beam_size=3)[0] for w in s.words))
