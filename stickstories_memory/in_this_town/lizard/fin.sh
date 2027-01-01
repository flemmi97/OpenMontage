# joins the pieces, two-pass encode with music: fin.sh <segdir>
set -e
S=/tmp/claude-0/s/440889570514/scratchpad/lizard; R=$1; O=/home/user/OpenMontage/ausgabe/lizard; mkdir -p $O; cd $S
[ $(ls $R/s*.mp4 | wc -l) -eq 56 ] || { echo "parts missing"; exit 1; }
IN=""; FC=""; T=""; k=0; for f in $(ls $R/s*.mp4 | sort); do IN="$IN -i $f"; FC="$FC[$k:v]setpts=PTS-STARTPTS,format=yuv420p[v$k];"; T="$T[v$k]"; k=$((k+1)); done
ffmpeg -loglevel error -y $IN -filter_complex "$FC${T}concat=n=$k:v=1:a=0[o]" -map "[o]" -r 30 -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p final.mp4
ffmpeg -loglevel error -y -i final.mp4 -r 30 -c:v libx264 -b:v 5500k -pass 1 -passlogfile X -an -f null /dev/null
ffmpeg -loglevel error -y -i final.mp4 -i mix_music.wav -map 0:v -map 1:a -r 30 -c:v libx264 -b:v 5500k -pass 2 -passlogfile X -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $O/lizard_musik.mp4
ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $O/lizard_musik.mp4; ls -la $O
