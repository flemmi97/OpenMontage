# zieht CHOO an den Knall im Bild (nur Schnitte + Stille, kein Dehnen). Eingang vo_roh.wav -> vo.wav
import wave,numpy as np
r=48000; w=wave.open('audio/vo_roh.wav'); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float); n0=len(a); X=int(.012*r)
S=lambda f:int(f/30*r)
def zero(i): # naechster Nulldurchgang
    for d in range(400):
        for k in (i+d,i-d):
            if a[k]<=0<a[k+1]: return k+1
    return i
def cut(a,p,q): p,q=zero(p),zero(q); t=np.linspace(0,1,X); m=a[p-X//2:p-X//2+X]*(1-t)+a[q-X//2:q-X//2+X]*t; return np.concatenate([a[:p-X//2],m,a[q-X//2+X:]])
def pad(a,at,n): return np.concatenate([a[:at],np.zeros(n),a[at:]])
# spaeter Teil zuerst (Positionen davor bleiben gueltig)
for cuts,at in (([(2328.2,2331.2),(2319,2323)],2349),([(749.3,758.4)],782.3)):
    L=len(a); p=S(at)
    for x,y in cuts: a=cut(a,S(x),S(y))
    k=L-len(a); a=pad(a,p-k,k)
assert len(a)==n0
w=wave.open('audio/vo.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(r); w.writeframes(np.clip(a,-32768,32767).astype(np.int16).tobytes())
