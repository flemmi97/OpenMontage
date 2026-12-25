# Sprech-Abschnitte (Tonenergie) neben den Untertitelwörtern ausgeben. Endet ein Abschnitt mit einem Wort,
# das zum nächsten Satz gehört, hat Whisper die Pause falsch zugeordnet. usage: wort_check.py vo.wav Words.ts
import subprocess,numpy as np,re,sys
r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
n=len(r)//1600; on=np.array([20*np.log10(np.sqrt((r[f*1600:(f+1)*1600]**2).mean())+1e-5) for f in range(n)])>-42
M=[(a,int(b),int(c)) for a,b,c in re.findall(r'\["(.*?)", (\d+), (\d+)\]',open(sys.argv[2]).read())]
seg=[]; s=None
for f in range(n):
    if on[f] and s is None: s=f
    if s is not None and not on[f:f+4].any(): seg.append((s,f)); s=None
for a,b in seg: print(a,b,' '.join(w for w,x,_ in M if a-3<=x<b) or '--- KEIN WORT')
