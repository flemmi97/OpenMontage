# Stimme + Effekte + Musik; Musik nur in den ruhigen Szenen, beim Einfrieren still
set -e
cd /tmp/claude-0/s/440889570514/scratchpad/sir
A=/home/user/OpenMontage/stickstories_memory/in_this_town/siren/audio_f1; T=119.1
ffmpeg -loglevel error -y -i $A/vo.wav -i $A/sfx.wav -filter_complex "[0:a]aresample=48000,apad=whole_dur=$T,pan=stereo|c0=c0|c1=c0,asplit=2[v][sc];[1:a]volume=1.2[s];[s][sc]sidechaincompress=threshold=0.05:ratio=2.5:release=180[sd];[v][sd]amix=inputs=2:normalize=0:duration=shortest,loudnorm=I=-16:TP=-1.5" -ar 48000 mix.wav
ffmpeg -loglevel error -y -i mix.wav -i /tmp/claude-0/s/440889570514/scratchpad/music_full.wav -filter_complex "[1:a]atrim=0:$T,volume='0.26*(clip((t-12.36)/0.5,0,1)*clip((17.38-t)/0.25,0,1)+clip((t-102.51)/1.2,0,1)*clip((108.66-t)/0.35,0,1))':eval=frame[m];[0:a]asplit=2[v][sc];[m][sc]sidechaincompress=threshold=0.02:ratio=5[md];[v][md]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5" -ar 48000 mix_music.wav
