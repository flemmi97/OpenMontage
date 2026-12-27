# joins the teaser pieces and encodes with music
set -e
S=/tmp/claude-0/s/440889570514/scratchpad/map; O=/home/user/OpenMontage/ausgabe/map; cd $S; ls $1/p*.mp4 | sort | sed "s#.*#file '&'#" > t_list.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i t_list.txt -c copy t_final.mp4
ffmpeg -loglevel error -y -i t_final.mp4 -r 30 -c:v libx264 -b:v 6000k -pass 1 -passlogfile XT -an -f null /dev/null
ffmpeg -loglevel error -y -i t_final.mp4 -i t_mix.wav -map 0:v -map 1:a -r 30 -c:v libx264 -b:v 6000k -pass 2 -passlogfile XT -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $O/teaser_short_musik.mp4
ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,width,height -of csv=p=0 $O/teaser_short_musik.mp4; ls -la $O/teaser_short_musik.mp4
