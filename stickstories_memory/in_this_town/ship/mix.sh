# Voice + sfx + music; music only in happy/action parts
set -e
R=/home/user/OpenMontage; S=/tmp/claude-0/s/440889570514/scratchpad; cd $S/sp
A=$R/stickstories_memory/in_this_town/ship/audio; T=107.8; MD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $S/music_full.wav)
echo "music $MD"
ffmpeg -loglevel error -y -i $A/vo.wav -i sfx.wav -filter_complex "[0:a]aresample=48000,apad=whole_dur=$T,pan=stereo|c0=c0|c1=c0,asplit=2[v][sc];[1:a]volume=1.0[s];[s][sc]sidechaincompress=threshold=0.05:ratio=2.5:release=180[sd];[v][sd]amix=inputs=2:normalize=0:duration=longest,atrim=0:$T,loudnorm=I=-16:TP=-1.5" -ar 48000 mix.wav
# happy: 0-39, 57.4-59.2 / action: 76.5-86.4 / safe: 90-92.3, 95-97.8
ffmpeg -loglevel error -y -i mix.wav -stream_loop 3 -i $S/music_full.wav -filter_complex "[1:a]atrim=0:$T,volume='0.26*(clip(t/0.3,0,1)*clip((39.3-t)/0.8,0,1)+clip((t-57.4)/0.2,0,1)*clip((61.0-t)/0.5,0,1)+clip((t-77.2)/0.2,0,1)*clip((86.4-t)/0.15,0,1)+clip((t-90.1)/0.2,0,1)*clip((92.6-t)/0.6,0,1)+clip((t-95.3)/0.3,0,1)*clip((98.2-t)/0.6,0,1))':eval=frame[m];[0:a]asplit=2[v][sc];[m][sc]sidechaincompress=threshold=0.02:ratio=5[md];[v][md]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5" -ar 48000 mix_music.wav
ffmpeg -hide_banner -i mix_music.wav -af ebur128=peak=true -f null - 2>&1 | grep -A14 "Integrated" | grep "I:\|Peak:"; ffprobe -v error -show_entries format=duration -of csv=p=0 mix_music.wav
