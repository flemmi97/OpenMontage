# opening (new) + old middle with the sign on top + new ending
set -e
S=/tmp/claude-0/s/440889570514/scratchpad/map; O=/home/user/OpenMontage/ausgabe/map; cd $S; IN=""; k=0; A=""; for f in $(ls tz2/p00*.mp4 | sort); do IN="$IN -i $f"; A="$A[$k:v]"; k=$((k+1)); done; m=$k; E=""; for f in $(ls tz2/p01*.mp4 | sort); do k=$((k+1)); IN2="$IN2 -i $f"; E="$E[$k:v]"; done
ffmpeg -loglevel error -y $IN -i t_final.mp4 $IN2 -loop 1 -i pill.png -i t2_mix.wav -filter_complex "[$m:v]trim=end_frame=966,setpts=PTS-STARTPTS[mid];[mid][$((k+1)):v]overlay=0:0:shortest=1,format=yuv420p[mp];${A}[mp]${E}concat=n=$((k+1)):v=1:a=0,fps=30,format=yuv420p[o]" -map "[o]" -map $((k+2)):a -c:v libx264 -preset medium -crf 18 -maxrate 8000k -bufsize 16000k -c:a aac -b:a 192k -movflags +faststart $O/teaser_v2_musik.mp4
ffprobe -v error -count_packets -show_entries stream=codec_name,nb_read_packets,duration -of csv=p=0 $O/teaser_v2_musik.mp4; ls -la $O/teaser_v2_musik.mp4
