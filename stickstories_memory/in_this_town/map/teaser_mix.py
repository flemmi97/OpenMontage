# upright teaser: cuts voice and sounds of the episode to the used ranges, channel music underneath
import re,subprocess,numpy as np
from scipy.io import wavfile
S='/tmp/claude-0/s/440889570514/scratchpad/'; M=S+'map/'; SR=48000; F=SR//30
seg=eval(re.search(r'TSEG: \[number, number\]\[\] = (\[\[.*?\]\]);',open('/home/user/OpenMontage/remotion-composer/projects/phone/MapEp.tsx').read())[1])
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
def cut(x,fi,fo):
    o=[]
    for a,b in seg:
        y=x[a*F:b*F].copy(); y=np.pad(y,((0,(b-a)*F-len(y)),(0,0))); e=np.minimum(1,np.arange(len(y))/fi)*np.minimum(1,(len(y)-np.arange(len(y)))/fo); o.append(y*e[:,None])
    return np.concatenate(o)
def wr(n,x): wavfile.write(M+n,SR,(np.clip(x,-1,1)*32767).astype(np.int16))
wr('t_vo.wav',cut(rd('/home/user/OpenMontage/stickstories_memory/in_this_town/map/audio/vo.wav'),240,240)); wr('t_sfx.wav',cut(rd(M+'sfx.wav'),1200,4000))
T=sum(b-a for a,b in seg)/30; print('T',T)
fc=f"[0:a]apad=pad_dur=6,loudnorm=I=-16:TP=-2,asplit=3[v][s1][s2];[1:a]volume=0.9[s];[s][s1]sidechaincompress=threshold=0.05:ratio=2.5:release=180[sd];[2:a]atrim=0:{T},volume=0.28[m];[m][s2]sidechaincompress=threshold=0.02:ratio=4:release=250[md];[v][sd][md]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur={T},atrim=0:{T},afade=t=out:st={T-0.25}:d=0.25,loudnorm=I=-15:TP=-1.5"
subprocess.run(['ffmpeg','-v','error','-y','-i',M+'t_vo.wav','-i',M+'t_sfx.wav','-i',S+'music_full.wav','-filter_complex',fc,'-ar','48000',M+'t_mix.wav'],check=True)
