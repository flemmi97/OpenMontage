import sys; sys.path.insert(0,'/tmp/claude-0/-home-user-OpenMontage/9b81838b-da31-5453-85e1-c44f351c61c2/scratchpad')
from sfxlib import *
import wave
OUT=78
m=Mix(OUT,seed=5)
x=tt(0.35); m.add(bp(m.rng.normal(0,1,len(x)),300,3000)*np.sin(np.pi*x/0.35)*0.25,0)  # whoosh
boing(m,13,0.35); pop(m,9,0.3)
voice(m,16,"part next follow",p=1.1)
jingle(m,20,[(72,0.5),(76,0.5),(79,0.5),(84,1.5)],bpm=170,g=0.09)
x=tt(0.08); m.add(lp(m.rng.normal(0,1,len(x)),1500)*np.exp(-x/0.02)*0.4,42)  # tap
ding(m,46,0.22,1760); ding(m,48,0.12,2637)
o=m.out
def rd(p):
    w=wave.open(p); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2)/32767; return a
o=o/(np.abs(o).max()*1.12)*0.7
for n in ['sfx','sfx_shower','sfx_exam']:
    a=rd(f'/home/user/OpenMontage/projects/brain/assets/{n}.wav')
    full=np.concatenate([a,o]); full=np.clip(full,-1,1)
    with wave.open(f'/home/user/OpenMontage/projects/brain/assets/{n}_full.wav','wb') as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((full*32767).astype(np.int16).tobytes())
    print(n, len(full)/SR)
