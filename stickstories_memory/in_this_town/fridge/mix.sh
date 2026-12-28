set -e
S=/tmp/claude-0/s/440889570514/scratchpad; N=/home/user/OpenMontage/stickstories_memory/in_this_town/fridge; cd $S/fr; T=51.5
python3 $N/sfx.py .
ffmpeg -loglevel error -y -i $N/audio/vo.wav -i sfx.wav -filter_complex "[0:a]pan=stereo|c0=c0|c1=c0,apad=pad_dur=6,asplit=2[v][sc];[1:a]volume=1.15[s];[s][sc]sidechaincompress=threshold=0.05:ratio=2.5:release=180[sd];[v][sd]amix=inputs=2:normalize=0:duration=longest,atrim=0:$T,loudnorm=I=-16:TP=-1.5" -ar 48000 mix.wav
ffmpeg -loglevel error -y -i mix.wav -stream_loop 3 -i $S/music_full.wav -filter_complex "[1:a]atrim=0:$T,volume='0.27*(1-0.8*between(t,21.65,22.35))*(1-0.75*between(t,44.1,45.6))':eval=frame[m];[0:a]apad=pad_dur=6,asplit=2[v][sc];[m][sc]sidechaincompress=threshold=0.02:ratio=5[md];[v][md]amix=inputs=2:normalize=0:duration=first,atrim=0:51.5,loudnorm=I=-15:TP=-1.5,apad=whole_dur=51.5,atrim=0:51.5" -ar 48000 mix_music.wav
ffmpeg -hide_banner -i mix_music.wav -af ebur128=peak=true -f null - 2>&1 | grep -A14 "Integrated" | grep "I:\|Peak:"; ffprobe -v error -show_entries format=duration -of csv=p=0 mix_music.wav
