set -e
S=/tmp/claude-0/s/440889570514/scratchpad/lizard; N=/home/user/OpenMontage/stickstories_memory/in_this_town/lizard; cd $S; T=61.7
python3 $N/sfx.py .
ffmpeg -loglevel error -y -i $N/audio/vo.wav -i sfx.wav -i score.wav -filter_complex "[0:a]pan=stereo|c0=c0|c1=c0,apad=pad_dur=6,asplit=3[v][s1][s2];[1:a]volume=1.0[s];[s][s1]sidechaincompress=threshold=0.05:ratio=2.5:release=180[sd];[2:a]volume=0.62[m];[m][s2]sidechaincompress=threshold=0.03:ratio=3:release=260[md];[v][sd][md]amix=inputs=3:normalize=0:duration=longest,atrim=0:$T,loudnorm=I=-15:TP=-1.5,aresample=48000,asetpts=N/SR/TB,apad=pad_dur=2,atrim=0:$T" -ar 48000 -t $T mix_music.wav
ffmpeg -hide_banner -i mix_music.wav -af ebur128=peak=true -f null - 2>&1 | grep -A14 "Integrated" | grep "I:\|Peak:"; ffprobe -v error -show_entries format=duration -of csv=p=0 mix_music.wav
