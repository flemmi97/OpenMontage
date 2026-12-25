# Stimme mit gezielten Pausen bauen + Wortzeiten verschieben -> vo.wav, words_f.json, RAWords.ts
import json,numpy as np,soundfile as sf
a,sr=sf.read("vo_lang.wav"); w=json.load(open("words.json"))
W=[]
for q in w:
    if isinstance(q,dict): W.append([q.get("w") or q.get("word"),q.get("s",q.get("start")),q.get("e",q.get("end"))])
    else: W.append(list(q[:3]))
INS=[(13.80,.70),(14.60,.15),(26.12,.90),(32.30,.20),(34.32,.70)]  # (Schnitt in s, zusaetzliche Stille)
END=38.20; out=[]; p=0
for c,d in INS:
    out+=[a[int(p*sr):int(c*sr)],np.zeros(int(d*sr))]; p=c
out.append(a[int(p*sr):int(END*sr)]); x=np.concatenate(out); T=int(np.ceil(len(x)/sr*30)); x=np.pad(x,(0,max(0,int(T/30*sr)-len(x)))); sf.write("vo_roh.wav",x,sr)
sh=lambda t:t+sum(d for c,d in INS if t>=c)
R=[[k,round(sh(s)*30),round(sh(e)*30)] for k,s,e in W]
for i in range(len(R)-2,-1,-1):
    if R[i+1][1]-R[i][1]<4: R[i][1]=R[i+1][1]-4
R[0][1]=max(0,R[0][1])
for i in range(1,len(R)): R[i][1]=max(R[i][1],R[i-1][1]+3)
for q in R:
    if q[0].startswith("Because"): q[1:]=[1202,1221]  # Tonbeginn gemessen
F={254: 271, 279: 277, 839: 859, 843: 862, 876: 888, 889: 891, 903: 904, 910: 912, 919: 932, 934: 940, 949: 951}  # an Lautstaerke + kleinen Ausschnitten nachgemessen
for q in R:
    if q[1] in F: q[1]=F[q[1]]; q[2]=max(q[2],q[1]+3)
open("/home/user/OpenMontage/remotion-composer/projects/phone/RAWords.ts","w").write("// Wortzeiten in Bildern, 30 fps\nexport const RA_T = %d;\nexport const MW: [string, number, number][] = %s;\n"%(T,json.dumps(R)))
print(T," ".join(f"{k}@{s}" for k,s,e in R))
