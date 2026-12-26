import sys,glob,subprocess,numpy as np,os
from faster_whisper import WhisperModel
M=WhisperModel('small.en',compute_type='int8',cpu_threads=4)
for f in sorted(glob.glob(sys.argv[1]+'/*.mp3')):
    if len(sys.argv)>2 and not any(os.path.basename(f).startswith(k) for k in sys.argv[2:]): continue
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32); e=np.array([np.sqrt(np.mean(x[i:i+160]**2)) for i in range(0,len(x)-160,160)]); on=np.where(e>.03)[0]
    s,_=M.transcribe(f,beam_size=2); print(os.path.basename(f)[:-4],f'{on[0]/100:.2f}-{on[-1]/100:.2f}',f'{(on[-1]-on[0])/100:.2f}s',''.join(g.text for g in s))
