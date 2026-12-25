import soundfile as sf,numpy as np
W='/tmp/claude-0/s/756142612128/scratchpad/ft/'; a,_=sf.read(W+'sfx.wav'); b,_=sf.read(W+'el/sfx.wav')
from scipy import signal as ss
hp=ss.butter(2,200/24000,'high',output='sos'); ah=ss.sosfilt(hp,a,axis=0); bh=ss.sosfilt(hp,b,axis=0)
r=lambda x,s,e:round(float(20*np.log10(np.sqrt(np.mean(x[s*1600:e*1600]**2))+1e-6)),1)
sh=lambda f:f if f<170 else f+11 if f<229 else f+19 if f<908 else f+29 if f<988 else f+55
print('Stelle alt neu | ab 200 Hz (Handy) alt neu')
for n,s,e in [('O1',0,100),('GMA',105,168),('MINE',235,276),('RUN',306,354),('BUS',358,412),('BATH',415,440),('THREE',495,520),('SHW',524,570),('WAIT',690,830),('YOU',866,885),('ACC',910,985),('SWIPE',1075,1120),('NEXT',1138,1172),('END',1180,1239)]: print(n,r(a,s,e),r(b,sh(s),sh(e)),'|',r(ah,s,e),r(bh,sh(s),sh(e)))
