cd /tmp/claude-0/s/756142612128/scratchpad/ks; O=/home/user/OpenMontage/ausgabe/stairs; mkdir -p $O
ffmpeg -v error -y -i raw.mp4 -c:v libx264 -b:v 2600k -preset medium -pix_fmt yuv420p -pass 1 -passlogfile px -an -f null /dev/null
ffmpeg -v error -y -i raw.mp4 -i mix_music.wav -c:v libx264 -b:v 2600k -preset medium -pix_fmt yuv420p -pass 2 -passlogfile px -c:a aac -b:a 128k -movflags +faststart -shortest $O/never_count_your_basement_stairs_musik.mp4
