cd /tmp/claude-0/s/756142612128/scratchpad/ft; O=/home/user/OpenMontage/ausgabe/feet; mkdir -p $O
ffmpeg -v error -y -i raw_x.mp4 -c:v libx264 -b:v 2600k -preset medium -pix_fmt yuv420p -pass 1 -passlogfile px -an -f null /dev/null
ffmpeg -v error -y -i raw_x.mp4 -i el/mix_music.wav -c:v libx264 -b:v 2600k -preset medium -pix_fmt yuv420p -pass 2 -passlogfile px -c:a aac -b:a 128k -movflags +faststart -shortest $O/your_monster_stimmen_musik.mp4
