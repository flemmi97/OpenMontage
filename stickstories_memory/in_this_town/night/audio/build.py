# joins takes at fixed frame positions and writes captions (times: Whisper + pauses, checked by hand)
import subprocess,json,numpy as np,soundfile as sf
S=[0,147,249,340,430,497,664,757,826,930,1018]; T=1150
W=["In0 this10 world,18 the40 night44 eats50 EVERYTHING.66 So99 our107 houses112 RUN.122","We0 have10 breakfast16 running.30 We50 have54 SCHOOL62 running!78","And0 whatever10 falls19 behind...29 is58 gone.68","Last0 winter,12 it20 took27 Grandpa.32 And54 my62 dog.68","Then0 today,10 our31 leg35 BROKE.40","Everybody0 ran20 past28 us.40 And56 the62 night...70 ate103 us.110","Wait.0 That's20 MY33 dog!40","You're0 late11 for15 dinner,22 says37 Grandpa.46","Nobody0 got16 eaten.27 They42 just...49 stopped66 running.81","So0 I8 grab14 a20 lantern,25 and36 I43 run48 to54 tell59 the65 others!70","But0 they7 don't14 see23 ME.31 They51 just57 see63 the69 night...75 coming.93"]
import re
sr=48000; o=np.zeros(int(T/30*sr),np.float32); H=[]
for i,s in enumerate(S):
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f'raw/t{i}_a.mp3','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy(); a[-400:]*=np.linspace(1,0,400); p=int(s/30*sr); a=a[:len(o)-p]; o[p:p+len(a)]+=a
    w=[re.match(r'(.*?)(\d+)$',q).groups() for q in W[i].split()]
    for k,(t,b) in enumerate(w): H.append([t,s+int(b),s+int(w[k+1][1]) if k+1<len(w) else s+int(len(a)/sr*30)])
sf.write('cat.wav',o,sr); subprocess.run('ffmpeg -loglevel error -y -i cat.wav -af highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5 -ar 48000 vo.wav && rm cat.wav',shell=True)
json.dump(H,open('words.json','w')); open('/home/user/OpenMontage/remotion-composer/projects/phone/NightWords.ts','w').write('export const HW: [string, number, number][] = '+json.dumps(H)+';\n'); print(len(H),H[-1])
