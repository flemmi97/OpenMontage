import sys,glob
from faster_whisper import WhisperModel
m=WhisperModel('small.en',compute_type='int8',cpu_threads=4)
for f in sorted(sys.argv[1:]):
    s,i=m.transcribe(f,beam_size=3); print(f.split('/')[-1],round(i.duration,1),' '.join(x.text.strip() for x in s))
