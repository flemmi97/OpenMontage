# joins the pieces, encodes with music: fin.sh <segdir> [kbit]
set -e
S=/tmp/claude-0/s/440889570514/scratchpad/map; R=$1; BR=${2:-3000}; O=/home/user/OpenMontage/ausgabe/map; mkdir -p $O; cd $S
[ $(ls $R/s*.mp4 | wc -l) -eq 83 ] || { echo "parts missing"; exit 1; }
ls $R/s*.mp4 | sort | sed "s#^#file '#; s#\$#'#" > list.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i list.txt -map 0:v -c copy final.mp4
ffmpeg -loglevel error -y -i final.mp4 -r 30 -c:v libx264 -preset medium -b:v ${BR}k -pass 1 -passlogfile X -an -f null /dev/null
ffmpeg -loglevel error -y -i final.mp4 -i mix_music.wav -map 0:v -map 1:a -r 30 -c:v libx264 -preset medium -b:v ${BR}k -pass 2 -passlogfile X -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $O/map_musik.mp4
ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,width,height -of csv=p=0 $O/map_musik.mp4; ls -la $O
