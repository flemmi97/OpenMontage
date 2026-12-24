# Stimme + Effekte + Musik; Musik: froehlicher Anfang, Drachen, Freundschaft, Dank. Sonst Spannung ohne Musik.
set -e
cd /tmp/claude-0/s/440889570514/scratchpad/lu
A=/home/user/OpenMontage/stickstories_memory/in_this_town/lookup/audio; T=117.0
ffmpeg -loglevel error -y -i $A/vo.wav -i sfx.wav -filter_complex "[0:a]aresample=48000,apad=whole_dur=$T,pan=stereo|c0=c0|c1=c0,asplit=2[v][sc];[1:a]volume=1.0[s];[s][sc]sidechaincompress=threshold=0.05:ratio=2.5:release=180[sd];[v][sd]amix=inputs=2:normalize=0:duration=longest,atrim=0:$T,loudnorm=I=-16:TP=-1.5" -ar 48000 mix.wav
ffmpeg -loglevel error -y -i mix.wav -i /tmp/claude-0/s/440889570514/scratchpad/music_full.wav -filter_complex "[1:a]atrim=0:$T,volume='0.26*(clip(t/0.3,0,1)*clip((19.4-t)/0.6,0,1)+clip((t-23.9)/0.4,0,1)*clip((29.4-t)/0.8,0,1)+clip((t-39.6)/0.8,0,1)*clip((45.1-t)/0.3,0,1)+clip((t-98.6)/0.8,0,1)*clip((106.0-t)/0.6,0,1))':eval=frame[m];[0:a]asplit=2[v][sc];[m][sc]sidechaincompress=threshold=0.02:ratio=5[md];[v][md]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5" -ar 48000 mix_music.wav
ffmpeg -hide_banner -i mix_music.wav -af ebur128 -f null - 2>&1 | grep -A3 "Integrated" ; ffprobe -v error -show_entries format=duration -of csv=p=0 mix_music.wav
