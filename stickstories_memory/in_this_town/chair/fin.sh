# join + two-pass encode + texts + cover
set -e
S=/tmp/claude-0/s/440889570514/scratchpad/ch; cd $S; O=/home/user/OpenMontage/ausgabe/chair; mkdir -p $O enc
ffmpeg -loglevel error -y -i full/final.mp4 -c:v libx264 -b:v 2550k -pass 1 -passlogfile enc/X -an -f null /dev/null
ffmpeg -loglevel error -y -i full/final.mp4 -i mix_music.wav -c:v libx264 -b:v 2550k -pass 2 -passlogfile enc/X -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart $O/chair_musik.mp4
cp /home/user/OpenMontage/stickstories_memory/in_this_town/chair/chair_texte.txt $O/; ls -la $O; ffprobe -v error -show_entries stream=codec_type,nb_frames,width,height:format=duration -of csv=p=0 $O/chair_musik.mp4
ffmpeg -hide_banner -nostats -i $O/chair_musik.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12 | grep -E "I:|Peak:"; echo ENCDONE
ffmpeg -loglevel error -y -i /tmp/claude-0/s/440889570514/scratchpad/ch/cover.png -q:v 2 /home/user/OpenMontage/ausgabe/chair/chair_cover.jpg
