import glob,concurrent.futures as cf
from faster_whisper import WhisperModel
m=WhisperModel('small.en',compute_type='int8',cpu_threads=4)
for p in sorted(glob.glob('raw/*.mp3')):
    s,i=m.transcribe(p,word_timestamps=True); w=[x for g in s for x in g.words]; print(p[4:8],round(i.duration,1),' '.join(f"{x.word.strip()}({x.start:.1f})" for x in w))
