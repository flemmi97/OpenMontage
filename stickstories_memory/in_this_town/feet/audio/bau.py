# Pausen einfuegen + Wortanfaenge (an Pausenenden gemessen) -> vo_roh.wav, vo.wav, FTWords.ts
import json,subprocess,numpy as np,soundfile as sf
a,sr=sf.read("vo_lang.wav"); w=[[x["w"],x["s"],x["e"]] for x in json.load(open("words.json"))]
FIX={7:3.51,8:3.51}
def st(k,n,t):
    c=0
    for q in w:
        if q[0].strip(".,?!").lower()==k:
            c+=1
            if c==n: q[1]=t; return
    raise SystemExit((k,n))
for k,n,t in [("grandma's",1,3.51),("four",1,4.36),("thousand",1,4.6),("mr",1,5.75),("peters",1,6.0),("nine",1,6.76),("mine",1,7.73),("six",1,9.32),("feet",1,9.6),("i",1,10.27),("ran",1,10.45),("six",2,11.15),("feet",2,11.42),("i",2,11.96),("took",1,12.06),("the",1,12.22),("bus",1,12.36),("six",3,13.0),("feet",3,13.27),("i",3,13.91),("locked",1,14.02),("bathroom",1,15.08),("three",1,16.21),("feet",4,16.5),
 ("i",4,17.16),("checked",1,17.28),("nothing",1,18.41),("i",5,19.08),("checked",2,19.2),("nothing",2,20.21),("two",1,20.97),("feet",5,21.25),("wait",1,22.05),("every",1,22.75),("behind",2,23.91),("me",2,24.4),("it's",1,25.07),("it's",2,26.4),("you",2,27.01),("you've",1,27.98),("been",1,28.12),("following",1,28.3),("please",1,32.07),("don't",1,32.3),("because",1,33.26),("the",4,35.04),("and",1,36.37)]: st(k,n,t)
INS=json.load(open("ins.json")); END=38.02; TAIL=0.45; out=[]; p=0
for c,d in INS: out+=[a[int(p*sr):int(c*sr)],np.zeros(int(d*sr))]; p=c
out+=[a[int(p*sr):int(END*sr)],np.zeros(int(TAIL*sr))]; x=np.concatenate(out); T=int(np.ceil(len(x)/sr*30)); x=np.pad(x,(0,max(0,int(T/30*sr)-len(x)))); sf.write("vo_roh.wav",x,sr)
subprocess.run(['ffmpeg','-v','error','-y','-i','vo_roh.wav','-af','acompressor=threshold=-22dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5','-ar','48000','-ac','1','vo.wav'],check=True)
sh=lambda t:t+sum(d for c,d in INS if t>=c)
R=[[k,round(sh(s)*30),round(sh(e)*30)] for k,s,e in w]
for i in range(1,len(R)): R[i][1]=max(R[i][1],R[i-1][1]+3); R[i][2]=max(R[i][2],R[i][1]+3)
for q in R: q[0]=q[0].replace("!...","!")
open("/home/user/OpenMontage/remotion-composer/projects/phone/FTWords.ts","w").write("// Wortzeiten in Bildern, 30 fps\nexport const FT_T = %d;\nexport const MW: [string, number, number][] = %s;\n"%(T,json.dumps(R)))
print(T," ".join(f"{k}@{s}" for k,s,e in R))
