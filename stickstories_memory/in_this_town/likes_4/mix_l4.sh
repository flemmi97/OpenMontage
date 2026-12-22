# Aufruf: bash mix_l4.sh <arbeitsordner mit sfx.wav> ; Video-Laenge 3010 Frames = 100.33 s
set -e; S=$1; H=$(dirname $(realpath $0)); L=100.333
ffmpeg -loglevel error -y -i $H/audio_f1/vo.wav -i $S/sfx.wav -filter_complex "[0:a]aresample=48000,apad=whole_dur=$L,pan=stereo|c0=c0|c1=c0,asplit=2[v][sc];[1:a]volume=0.32[s];[s][sc]sidechaincompress=threshold=0.03:ratio=4[sd];[v][sd]amix=inputs=2:normalize=0:duration=shortest,loudnorm=I=-16:TP=-1.5" -ar 48000 $S/mix.wav
ffmpeg -loglevel error -y -i $S/mix.wav -i $H/../assets/in_this_town_music_full.m4a -filter_complex "[1:a]atrim=0:$L,afade=t=out:st=98.3:d=2,volume=0.24[m];[0:a]asplit=2[v][sc];[m][sc]sidechaincompress=threshold=0.02:ratio=5[md];[v][md]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5" -ar 48000 $S/mix_music.wav
