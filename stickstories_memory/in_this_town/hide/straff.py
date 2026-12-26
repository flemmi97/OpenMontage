# Strafft das fertige Video ohne Neurender: Bilder weglassen (Pausen doppelt so schnell), Ton passend. nf(f) = altes -> neues Bild
import subprocess,os,sys,numpy as np
DROP=sorted([*range(125,148,2),*range(240,246),*range(271,300,2),*range(557,580,2)]); KEEP=[f for f in range(930) if f not in set(DROP)]; N=len(KEEP)
def nf(f): return f-sum(1 for d in DROP if d<f)
CUT=[(134,12),(238,6),(276,15),(566,12)]   # Stille in der Sprachspur (Beginn, Bilder)
if __name__=='__main__':
    import soundfile as sf
    W='/tmp/claude-0/s/756142612128/scratchpad/hi/'; H=os.path.dirname(os.path.abspath(__file__)); x,sr=sf.read(H+'/audio/vo.wav'); fr=sr//30
    for a,n in CUT: print(a,n,'Pegel im Schnitt',round(float(np.abs(x[a*fr:(a+n)*fr]).max()),4))
    for a,n in CUT[::-1]: x=np.concatenate([x[:a*fr],x[(a+n)*fr:]])
    sf.write(W+'vo_s.wav',x[:N*fr],sr); print(N,'Bilder',N/30)
    if len(sys.argv)>1:
        sel='+'.join(f'eq(n,{d})' for d in DROP); subprocess.run(['ffmpeg','-v','error','-y','-i',W+'raw_voll.mp4','-vf',f"select='not({sel})',setpts=N/30/TB",'-r','30','-c:v','libx264','-crf','10','-preset','veryfast','-pix_fmt','yuv420p',W+'raw.mp4'],check=True)
        print(subprocess.run(['ffprobe','-v','error','-count_frames','-select_streams','v','-show_entries','stream=nb_read_frames','-of','csv=p=0',W+'raw.mp4'],capture_output=True,text=True).stdout)
