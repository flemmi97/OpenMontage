import re,subprocess
from faster_whisper import WhisperModel
from concurrent.futures import ThreadPoolExecutor
m=WhisperModel('small.en',compute_type='int8',cpu_threads=4)
M=[(a,int(b)) for a,b in re.findall(r'\["(.*?)", (\d+), \d+\]',open('/home/user/OpenMontage/remotion-composer/projects/phone/FTWords.ts').read())]
W='/tmp/claude-0/s/756142612128/scratchpad/ft/'
for s in range(0,40,4):
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(max(0,s-.5)),'-t','5','-i','vo.wav',W+'c.wav']); g,_=m.transcribe(W+'c.wav',word_timestamps=True); o=max(0,s-.5)
    print('ASR',s,' '.join(f'{x.word.strip()}@{round((o+x.start)*30)}' for q in g for x in q.words)); print('  UT',' '.join(f'{a}@{b}' for a,b in M if o*30<=b<(o+5)*30))
