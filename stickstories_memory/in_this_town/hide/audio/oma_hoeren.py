# baut je Stimme eine Hoerprobe im Dialog mit Max; Pausen in den Zeilen auf 0,3 s gekuerzt
import subprocess,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
W='/tmp/claude-0/s/756142612128/scratchpad/hi/oma/'; R='/home/user/OpenMontage/stickstories_memory/in_this_town/hide/raw/'; SR=48000
def ld(p,cut=True):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float); x=x*0.17/np.sqrt(np.mean(x[np.abs(x)>.02]**2))
    n=480; e=np.array([np.abs(x[i:i+n]).max() for i in range(0,len(x)-n,n)]); on=np.where(e>.035)[0]; keep=[]; 
    for a in range(on[0],on[-1]+8):
        d=np.abs(on-a); prev=on[on<=a]; nxt=on[on>=a]; g=(nxt[0]-prev[-1]) if len(prev) and len(nxt) else 0
        if cut and g>30 and prev[-1]+15<a<nxt[0]-15: continue
        keep.append(a)
    out=[];
    for a in keep: out.append(x[a*n:(a+1)*n])
    return np.concatenate(out)
if __name__=='__main__':
    M=WhisperModel('small.en',compute_type='int8',cpu_threads=4)
    for v in 'ABCD':
        P=[]
        for k in ('02','m03_b','07','m08_b','09','m10_b','11'):
            x=ld(R+k[1:]+'.mp3' if k[0]=='m' else f'{W}{v}_{k}.mp3'); P+=[x,np.zeros(int(.3*SR))]
            if k[0]!='m': print(v,k,round(len(x)/SR,2),'s',end=' | ')
        sf.write(W+'t.wav',np.clip(np.concatenate(P),-1,1),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',W+'t.wav','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-b:a','192k',f'{W}Oma_{v}.mp3'],check=True)
        print('\n  ',' '.join(s.text for s in M.transcribe(f'{W}Oma_{v}.mp3',beam_size=3)[0]))
